import { Component, type ReactNode } from 'react';

import {
  BuildJournal,
  Header,
  Hero,
  Hobbies,
  Mars,
  Projects,
  SocialLinks,
  SpaceEssay,
  WorkHistory,
} from '~/components';

// The globe needs WebGL. If that context cannot start, keep the rest of the page.
class MarsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export function Home() {
  return (
    <main className="min-h-screen bg-black text-white overflow-hidden">
      <MarsBoundary>
        <Mars />
      </MarsBoundary>
      <div className="relative z-10">
        <Header />
        <Hero />
        <Hobbies />
        <Projects />
        <BuildJournal />
        <WorkHistory />
        <SpaceEssay />
        <SocialLinks />
      </div>
    </main>
  );
}
