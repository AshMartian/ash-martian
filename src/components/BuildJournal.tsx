import { projectsIndex } from '~/generated/journal';
import { statusLabel, type ProjectSummary } from '~/lib/journal-types';

export function StatusBadge({ status }: { status: ProjectSummary['status'] }) {
  const tone =
    status === 'completed'
      ? 'border-emerald-300/40 bg-emerald-400/15 text-emerald-100'
      : 'border-amber-200/40 bg-amber-300/15 text-amber-50';
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-sm ${tone}`}>
      {statusLabel(status)}
    </span>
  );
}

export function BuildCard({ project }: { project: ProjectSummary }) {
  return (
    <a
      href={project.url}
      className="block rounded-lg border border-white/10 bg-gray-800/50 p-6 backdrop-blur-lg transition hover:bg-gray-800/70 hover:shadow-[0_0_15px_rgba(255,255,255,0.3)]"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusBadge status={project.status} />
        {project.example && <span className="text-sm text-white/70">Example data</span>}
      </div>
      <h3 className="mb-3 text-2xl font-bold">{project.title}</h3>
      <p>{project.summary}</p>
    </a>
  );
}

export function BuildList() {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      {projectsIndex.projects.map((project) => (
        <BuildCard key={project.slug} project={project} />
      ))}
    </div>
  );
}

export function BuildJournal() {
  return (
    <section className="py-20" id="builds">
      <div className="container mx-auto px-6">
        <h2 className="mb-4 text-center text-4xl font-bold [text-shadow:_0_3px_5px_rgb(0_0_0_/_80%)]">
          Build journal
        </h2>
        <p className="mx-auto mb-8 max-w-2xl text-center text-white/80">
          Instructables-style project pages from the build journal. The cards below are example
          data, not real builds.
        </p>
        <BuildList />
      </div>
    </section>
  );
}
