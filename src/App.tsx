import { parseRoute } from '~/lib/routes';
import { Home, JournalPage, ProjectPage } from '~/pages';

export function App() {
  const route = parseRoute(window.location.pathname);
  if (route.name === 'journal') return <JournalPage />;
  if (route.name === 'project') return <ProjectPage slug={route.slug} />;
  return <Home />;
}
