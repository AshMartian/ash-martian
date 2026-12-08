import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { buildJournal, repoRoot, writeJournal } from './build-journal.mjs';

const projectsDir = path.join(repoRoot, 'content', 'journal', 'projects');

test('example journal builds one completed project and one work in progress', () => {
  const built = buildJournal(projectsDir);
  assert.deepEqual(
    built.index.projects.map((project) => [project.slug, project.status, project.example]),
    [
      ['example-completed-build', 'completed', true],
      ['example-wip-build', 'wip', true],
    ]
  );
  for (const project of Object.values(built.projects)) {
    assert.match(project.bom, /TBD \(unverified\)/);
    assert.match(project.printFiles, /No release|No release files/);
    assert.equal(project.hero, null);
    assert.equal(project.firmware, null);
    assert.equal(project.license, 'TBD (unverified)');
    assert.match(project.agentMarkdown, /^---\n/);
    assert.match(project.agentMarkdown, new RegExp(`slug: ${project.slug}`));
    for (const entry of project.journal) {
      assert.match(entry.filename, /^\d{4}-\d{2}-\d{2}_[a-z0-9-]+_[a-z0-9-]+_v\d{2}\.md$/);
      assert.equal(entry.evidence, 'none');
    }
  }
  const completed = built.projects['example-completed-build'];
  assert.equal(
    completed.journal.some((entry) => entry.generated),
    true
  );
  assert.equal(built.projects['example-wip-build'].status, 'wip');
});

test('committed projects.json matches the generator', () => {
  const built = buildJournal(projectsDir);
  const committed = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'public', 'projects.json'), 'utf8')
  );
  assert.deepEqual(committed, built.index);
});

test('writer emits the index, detail json, and agent markdown', () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'journal-'));
  const tsOut = path.join(outDir, 'journal.ts');
  writeJournal({ outDir, tsOut, projectsDir });
  const index = JSON.parse(fs.readFileSync(path.join(outDir, 'projects.json'), 'utf8'));
  assert.equal(index.schemaVersion, 1);
  const detail = JSON.parse(
    fs.readFileSync(path.join(outDir, 'projects', 'example-wip-build.json'), 'utf8')
  );
  assert.equal(detail.status, 'wip');
  assert.match(
    fs.readFileSync(path.join(outDir, 'projects', 'example-wip-build', 'agent.md'), 'utf8'),
    /example: true/
  );
  assert.match(fs.readFileSync(tsOut, 'utf8'), /export const projectsIndex/);
});

test('writer removes projects and journal files that are no longer in the source', () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'journal-'));
  const tsOut = path.join(outDir, 'journal.ts');
  const staleProject = path.join(outDir, 'projects', 'removed-build.json');
  const staleEntry = path.join(
    outDir,
    'projects',
    'example-wip-build',
    'journal',
    '1999-01-01_example-wip-build_example-topic_v99.md'
  );
  fs.mkdirSync(path.dirname(staleEntry), { recursive: true });
  fs.writeFileSync(staleProject, '{}\n');
  fs.writeFileSync(staleEntry, 'stale\n');
  writeJournal({ outDir, tsOut, projectsDir });
  assert.equal(fs.existsSync(staleProject), false);
  assert.equal(fs.existsSync(staleEntry), false);
  assert.equal(fs.existsSync(path.join(outDir, 'projects', 'example-wip-build', 'agent.md')), true);
});
