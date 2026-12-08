import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.resolve(scriptDir, '..');

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const JOURNAL_FILENAME = /^(\d{4}-\d{2}-\d{2})_([a-z0-9-]+)_([a-z0-9-]+)_v(\d{2})\.md$/;
const ROOT_FILES = new Set(['README.md', 'project.md', 'bom.md', 'remix-prompts.md']);
const STATUSES = new Set(['completed', 'wip']);

const INDEX_SCHEMA = 'https://ashmartian.com/projects.schema.json';
const DETAIL_SCHEMA = 'https://ashmartian.com/project-detail.schema.json';

export function parseScalar(raw) {
  const value = raw.trim();
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null' || value === '~' || value === '') return null;
  if (
    (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function parseSimpleYaml(yaml) {
  const data = {};
  const lines = yaml.split('\n');
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === '' || line.trim().startsWith('#')) {
      index += 1;
      continue;
    }
    const match = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
    if (!match) {
      throw new Error(`Cannot parse YAML line: ${line}`);
    }
    const key = match[1];
    const raw = match[2];
    if (raw === '') {
      const items = [];
      let cursor = index + 1;
      while (cursor < lines.length && /^ {2}- (.*)$/.test(lines[cursor])) {
        const item = /^ {2}- (.*)$/.exec(lines[cursor]);
        items.push(parseScalar(item[1]));
        cursor += 1;
      }
      data[key] = items.length > 0 ? items : null;
      index = items.length > 0 ? cursor : index + 1;
      continue;
    }
    data[key] = parseScalar(raw);
    index += 1;
  }
  return data;
}

export function splitFrontMatter(raw, filePath) {
  const text = raw.replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) {
    return { data: {}, body: text.trim() };
  }
  const end = text.indexOf('\n---\n', 4);
  if (end < 0) {
    throw new Error(`Unterminated front matter in ${filePath}`);
  }
  return {
    data: parseSimpleYaml(text.slice(4, end)),
    body: text.slice(end + 5).trim(),
  };
}

function readRequired(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${path.relative(repoRoot, filePath)}`);
  }
  return fs.readFileSync(filePath, 'utf8');
}

function assertSlug(value, label) {
  if (typeof value !== 'string' || !SLUG.test(value)) {
    throw new Error(`${label} must be kebab-case`);
  }
}

function optionalLink(value, label) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') {
    throw new Error(`${label} must be a string or empty`);
  }
  const allowed =
    value.startsWith('https://') || value.startsWith('http://') || value.startsWith('/');
  if (!allowed) {
    throw new Error(`${label} must be an http(s) URL or a site path starting with /`);
  }
  return value;
}

function requireString(data, key, filePath) {
  const value = data[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${filePath} is missing ${key}`);
  }
  return value.trim();
}

function yamlQuote(value) {
  if (/[:#]/.test(value) || value.startsWith(' ') || value.endsWith(' ')) {
    return JSON.stringify(value);
  }
  return value;
}

function buildAgentMarkdown(project) {
  const lines = [
    '---',
    `title: ${yamlQuote(project.title)}`,
    `slug: ${project.slug}`,
    `status: ${project.status}`,
    `example: ${project.example}`,
    `license: ${yamlQuote(project.license)}`,
    `updated: ${project.updated}`,
    'source: content/journal/projects/' + project.slug,
    '---',
    '',
    '# Overview',
    '',
    project.overview,
    '',
    '# Bill of materials',
    '',
    project.bom,
    '',
    '# Print files',
    '',
    project.printFiles,
    '',
    '# Firmware and source',
    '',
    project.firmware ?? 'None linked.',
    '',
    '# Remix prompts',
    '',
    project.remixPrompts,
    '',
    '# Journal',
    '',
  ];
  for (const entry of project.journal) {
    lines.push(`## ${entry.date} ${entry.title}`, '');
    lines.push(`- Topic: ${entry.topic}`);
    lines.push(`- Evidence: ${entry.evidence}`);
    lines.push(`- Generated: ${entry.generated ? 'yes. Not proof of a physical build.' : 'no'}`);
    lines.push(`- Unverified: ${entry.unverified}`, '');
    lines.push(entry.body, '');
  }
  return `${lines.join('\n').trim()}\n`;
}

function loadProject(projectDir) {
  const slug = path.basename(projectDir);
  assertSlug(slug, `Project folder ${slug}`);
  const entries = fs.readdirSync(projectDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isFile() && !ROOT_FILES.has(entry.name)) {
      throw new Error(`${slug} has unexpected file ${entry.name}`);
    }
    if (entry.isDirectory() && entry.name !== 'print-files' && !SLUG.test(entry.name)) {
      throw new Error(`${slug} topic folder ${entry.name} must be kebab-case`);
    }
  }

  const projectFile = path.join(projectDir, 'project.md');
  const projectRaw = readRequired(projectFile);
  if (!projectRaw.startsWith('---\n')) {
    throw new Error(`${slug}/project.md must start with front matter`);
  }
  const projectMatter = splitFrontMatter(projectRaw, projectFile);
  if (projectMatter.data.slug !== slug) {
    throw new Error(`${slug}/project.md slug must match the folder name`);
  }
  const status = projectMatter.data.status;
  if (!STATUSES.has(status)) {
    throw new Error(`${slug}/project.md status must be completed or wip`);
  }
  if (typeof projectMatter.data.example !== 'boolean') {
    throw new Error(`${slug}/project.md example must be true or false`);
  }
  if (!Array.isArray(projectMatter.data.tags) || projectMatter.data.tags.length === 0) {
    throw new Error(`${slug}/project.md tags must be a non-empty list`);
  }

  const printDir = path.join(projectDir, 'print-files');
  if (!fs.existsSync(printDir)) {
    throw new Error(`${slug} is missing print-files/`);
  }
  for (const name of fs.readdirSync(printDir)) {
    if (name.startsWith('.')) continue;
    if (name !== 'README.md') {
      throw new Error(
        `${slug}/print-files/${name} does not belong in git. Publish binaries to the private assets bucket.`
      );
    }
  }

  const journal = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === 'print-files' || entry.name.startsWith('.'))
      continue;
    const topic = entry.name;
    const journalDir = path.join(projectDir, topic, 'Journal');
    if (!fs.existsSync(journalDir)) {
      throw new Error(`${slug}/${topic} is missing Journal/`);
    }
    const files = fs.readdirSync(journalDir).filter((name) => !name.startsWith('.'));
    for (const name of files) {
      const match = JOURNAL_FILENAME.exec(name);
      if (!match) {
        throw new Error(
          `${slug}/${topic}/Journal/${name} must be named YYYY-MM-DD_${slug}_${topic}_vNN.md`
        );
      }
      const [, date, projectPart, topicPart] = match;
      if (projectPart !== slug || topicPart !== topic) {
        throw new Error(`${name} must use project ${slug} and topic ${topic}`);
      }
      const filePath = path.join(journalDir, name);
      const raw = readRequired(filePath);
      if (!raw.startsWith('---\n')) {
        throw new Error(`${name} must start with front matter`);
      }
      const parsed = splitFrontMatter(raw, filePath);
      if (parsed.data.date !== date) {
        throw new Error(`${name} front matter date must be ${date}`);
      }
      if (parsed.data.topic !== topic) {
        throw new Error(`${name} front matter topic must be ${topic}`);
      }
      if (typeof parsed.data.generated !== 'boolean') {
        throw new Error(`${name} generated must be true or false`);
      }
      journal.push({
        filename: name,
        date,
        title: requireString(parsed.data, 'title', name),
        topic,
        evidence: requireString(parsed.data, 'evidence', name),
        generated: parsed.data.generated,
        unverified: requireString(parsed.data, 'unverified', name),
        body: parsed.body,
      });
    }
  }

  if (journal.length === 0) {
    throw new Error(`${slug} needs at least one journal entry`);
  }
  journal.sort((a, b) => a.filename.localeCompare(b.filename));

  const summary = {
    slug,
    title: requireString(projectMatter.data, 'title', `${slug}/project.md`),
    status,
    summary: requireString(projectMatter.data, 'summary', `${slug}/project.md`),
    tags: projectMatter.data.tags.map(String),
    hero: optionalLink(projectMatter.data.hero, `${slug} hero`),
    license: requireString(projectMatter.data, 'license', `${slug}/project.md`),
    firmware: optionalLink(projectMatter.data.firmware, `${slug} firmware`),
    example: projectMatter.data.example,
    updated: journal[journal.length - 1].date,
    url: `/projects/${slug}`,
  };

  if (summary.example === false) {
    console.warn(
      `${slug} is marked example: false. Publish only after Ash approves the journal entry.`
    );
  }

  const detail = {
    $schema: DETAIL_SCHEMA,
    schemaVersion: 1,
    ...summary,
    overview: projectMatter.body,
    bom: readRequired(path.join(projectDir, 'bom.md')).trim(),
    remixPrompts: readRequired(path.join(projectDir, 'remix-prompts.md')).trim(),
    printFiles: readRequired(path.join(printDir, 'README.md')).trim(),
    agentEntry: readRequired(path.join(projectDir, 'README.md')).trim(),
    journal,
  };
  detail.agentMarkdown = buildAgentMarkdown(detail);
  return detail;
}

export function buildJournal(projectsDir) {
  const slugs = fs
    .readdirSync(projectsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  const projects = {};
  for (const slug of slugs) {
    projects[slug] = loadProject(path.join(projectsDir, slug));
  }
  const index = {
    $schema: INDEX_SCHEMA,
    schemaVersion: 1,
    generatedFrom: 'content/journal/projects',
    projects: slugs.map((slug) => {
      const project = projects[slug];
      return {
        slug: project.slug,
        title: project.title,
        status: project.status,
        summary: project.summary,
        tags: project.tags,
        hero: project.hero,
        license: project.license,
        firmware: project.firmware,
        example: project.example,
        updated: project.updated,
        url: project.url,
      };
    }),
  };
  return { index, projects };
}

function writeText(filePath, contents) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, contents.endsWith('\n') ? contents : `${contents}\n`);
}

export function writeJournal(options = {}) {
  const projectsDir = options.projectsDir ?? path.join(repoRoot, 'content', 'journal', 'projects');
  const outDir = options.outDir ?? path.join(repoRoot, 'public');
  const tsOut = options.tsOut ?? path.join(repoRoot, 'src', 'generated', 'journal.ts');
  const schemaDir = options.schemaDir ?? path.join(repoRoot, 'content', 'journal');
  const built = buildJournal(projectsDir);

  writeText(path.join(outDir, 'projects.json'), `${JSON.stringify(built.index, null, 2)}\n`);
  writeText(
    path.join(outDir, 'projects.schema.json'),
    fs.readFileSync(path.join(schemaDir, 'projects.schema.json'), 'utf8')
  );
  writeText(
    path.join(outDir, 'project-detail.schema.json'),
    fs.readFileSync(path.join(schemaDir, 'project-detail.schema.json'), 'utf8')
  );

  const publicProjects = path.join(outDir, 'projects');
  fs.rmSync(publicProjects, { recursive: true, force: true });
  fs.mkdirSync(publicProjects, { recursive: true });
  for (const project of Object.values(built.projects)) {
    writeText(
      path.join(publicProjects, `${project.slug}.json`),
      `${JSON.stringify(project, null, 2)}\n`
    );
    const slugDir = path.join(publicProjects, project.slug);
    writeText(path.join(slugDir, 'agent.md'), project.agentMarkdown);
    writeText(path.join(slugDir, 'project.md'), `# ${project.title}\n\n${project.overview}\n`);
    writeText(path.join(slugDir, 'bom.md'), project.bom);
    writeText(path.join(slugDir, 'remix-prompts.md'), project.remixPrompts);
    writeText(path.join(slugDir, 'print-files.md'), project.printFiles);
    for (const entry of project.journal) {
      const entryText = [
        '---',
        `date: ${entry.date}`,
        `title: ${yamlQuote(entry.title)}`,
        `topic: ${entry.topic}`,
        `evidence: ${yamlQuote(entry.evidence)}`,
        `generated: ${entry.generated}`,
        `unverified: ${yamlQuote(entry.unverified)}`,
        '---',
        '',
        entry.body,
        '',
      ].join('\n');
      writeText(path.join(slugDir, 'journal', entry.filename), entryText);
    }
  }

  const ts = `// Generated by scripts/build-journal.mjs. Do not edit.
import type { JournalProject, ProjectsIndex } from '~/lib/journal-types';

export const projectsIndex: ProjectsIndex = ${JSON.stringify(built.index, null, 2)};

export const journalProjects: Record<string, JournalProject> = ${JSON.stringify(built.projects, null, 2)};
`;
  writeText(tsOut, ts);
  return built;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const built = writeJournal();
  const slugs = built.index.projects.map((project) => `${project.slug} (${project.status})`);
  console.log(`Wrote projects.json for ${slugs.join(', ')}`);
}
