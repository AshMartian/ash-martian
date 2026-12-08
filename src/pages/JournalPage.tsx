import { useEffect } from 'react';

import { BuildList } from '~/components/BuildJournal';
import { Header } from '~/components/Header';

export function JournalPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Build journal · Ash Martian';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main className="min-h-screen bg-black text-white">
      <Header />
      <div className="container relative z-10 mx-auto px-6 pb-24 pt-28">
        <p className="mb-6 text-sm uppercase tracking-wide text-white/60">
          <a href="/" className="underline decoration-white/40 underline-offset-4">
            Home
          </a>
        </p>
        <h1 className="mb-4 text-5xl font-bold">Build journal</h1>
        <p className="mb-10 max-w-2xl text-lg text-white/80">
          Each project page is generated from curated journal files: the story, the bill of
          materials, print files, remix prompts, and agent-ready markdown. These two projects are
          placeholders so the template can render a completed build and a work in progress.
        </p>
        <BuildList />
      </div>
    </main>
  );
}
