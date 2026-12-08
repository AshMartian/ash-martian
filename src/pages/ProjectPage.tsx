import { useEffect, type ReactNode } from 'react';

import { StatusBadge } from '~/components/BuildJournal';
import { Header } from '~/components/Header';
import { Markdown } from '~/components/Markdown';
import { journalProjects } from '~/generated/journal';
import { lookupProject, type JournalProject } from '~/lib/journal-types';

const sections = [
  ['story', 'Build story'],
  ['bom', 'Bill of materials'],
  ['print-files', '3D print files'],
  ['firmware', 'Firmware and source'],
  ['remix', 'Remix prompts'],
  ['agent', 'Agent-ready markdown'],
] as const;

export function ProjectPage({ slug }: { slug: string }) {
  const project = lookupProject(journalProjects, slug);
  useEffect(() => {
    const previous = document.title;
    document.title = project ? `${project.title} · Ash Martian` : 'Project not found · Ash Martian';
    return () => {
      document.title = previous;
    };
  }, [project]);

  if (!project) {
    return (
      <Frame>
        <h1 className="mb-4 text-4xl font-bold">Project not found</h1>
        <p className="mb-6">
          No build journal project uses the slug <code>{slug}</code>.
        </p>
        <a className="underline decoration-white/40 underline-offset-4" href="/projects">
          Back to the build journal
        </a>
      </Frame>
    );
  }

  return (
    <Frame>
      <ProjectArticle project={project} />
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-black text-white">
      <Header />
      <article className="relative z-10 mx-auto max-w-4xl px-6 pb-24 pt-28">{children}</article>
    </main>
  );
}

function ProjectArticle({ project }: { project: JournalProject }) {
  return (
    <>
      <p className="mb-6 text-sm uppercase tracking-wide text-white/60">
        <a href="/" className="underline decoration-white/40 underline-offset-4">
          Home
        </a>
        <span className="px-2">/</span>
        <a href="/projects" className="underline decoration-white/40 underline-offset-4">
          Build journal
        </a>
      </p>
      {project.example && (
        <p className="mb-6 rounded-lg border border-dashed border-white/40 bg-white/5 px-4 py-3 text-sm">
          Example data. This is not a real Martian Merch build. Parts, files, and footage are
          unverified placeholders.
        </p>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusBadge status={project.status} />
        <span className="text-sm text-white/60">Updated {project.updated}</span>
      </div>
      <h1 className="mb-4 text-5xl font-bold">{project.title}</h1>
      <p className="mb-6 text-lg text-white/85">{project.summary}</p>
      <ul className="mb-6 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag} className="rounded-full bg-white/10 px-3 py-1 text-sm">
            {tag}
          </li>
        ))}
      </ul>
      {project.hero ? (
        <img
          src={project.hero}
          alt={project.title}
          className="mb-6 max-h-96 w-full rounded-lg object-cover"
        />
      ) : (
        <p className="mb-6 rounded-lg border border-white/15 px-4 py-8 text-center text-white/60">
          No hero image. Example projects do not use photos from other builds.
        </p>
      )}
      <dl className="mb-8 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-white/60">License</dt>
          <dd>{project.license}</dd>
        </div>
        <div>
          <dt className="text-sm text-white/60">Slug</dt>
          <dd>
            <code>{project.slug}</code>
          </dd>
        </div>
      </dl>
      <nav className="mb-10 flex flex-wrap gap-4 text-sm" aria-label="Project sections">
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="underline decoration-white/40 underline-offset-4">
            {label}
          </a>
        ))}
      </nav>
      <Section id="overview" title="Overview">
        <Markdown source={project.overview} />
      </Section>
      <Section id="story" title="Build story">
        <div className="space-y-8">
          {project.journal.map((entry) => (
            <article key={entry.filename} className="rounded-lg border border-white/10 p-5">
              <p className="mb-2 text-sm text-white/60">
                {entry.date} · {entry.topic}
              </p>
              <h3 className="mb-3 text-2xl font-bold">{entry.title}</h3>
              {entry.generated && (
                <p className="mb-3 rounded border border-sky-300/40 bg-sky-400/10 px-3 py-2 text-sm text-sky-50">
                  Generated. This is not proof of a physical build.
                </p>
              )}
              <Markdown source={entry.body} />
              <dl className="mt-4 space-y-1 text-sm text-white/70">
                <div>Evidence: {entry.evidence}</div>
                <div>Unverified: {entry.unverified}</div>
              </dl>
            </article>
          ))}
        </div>
      </Section>
      <Section id="bom" title="Bill of materials">
        <Markdown source={project.bom} />
      </Section>
      <Section id="print-files" title="3D print files">
        <Markdown source={project.printFiles} />
      </Section>
      <Section id="firmware" title="Firmware and source">
        {project.firmware ? (
          <a
            href={project.firmware}
            className="underline decoration-white/40 underline-offset-4"
            rel="noreferrer"
            target="_blank"
          >
            {project.firmware}
          </a>
        ) : (
          <p>No firmware or source link on this project.</p>
        )}
      </Section>
      <Section id="remix" title="Remix prompts">
        <Markdown source={project.remixPrompts} />
      </Section>
      <Section id="agent" title="Agent-ready markdown">
        <p className="mb-4 text-white/80">
          Plain markdown with front matter, generated from this project folder so an agent or a
          static build can read it without scraping the page.
        </p>
        <ul className="mb-4 list-disc space-y-2 pl-6">
          <li>
            <a
              className="underline decoration-white/40 underline-offset-4"
              href={`/projects/${project.slug}/agent.md`}
            >
              agent.md
            </a>
          </li>
          <li>
            <a
              className="underline decoration-white/40 underline-offset-4"
              href={`/projects/${project.slug}.json`}
            >
              {project.slug}.json
            </a>
          </li>
        </ul>
        <pre className="selectable overflow-x-auto whitespace-pre-wrap rounded-lg bg-white/5 p-4 text-sm">
          {project.agentMarkdown}
        </pre>
      </Section>
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-28">
      <h2 className="mb-4 text-3xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
