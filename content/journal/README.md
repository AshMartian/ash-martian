# Curated build journal

This directory is the site's copy of the Drive build journal described in `docs/plan/`. Agents curate static files here. The public pages are generated from these files. There are no Drive credentials in this repo.

```
content/journal/projects/<slug>/
  README.md
  project.md
  bom.md
  remix-prompts.md
  print-files/README.md
  <topic-slug>/Journal/YYYY-MM-DD_<slug>_<topic-slug>_vNN.md
```

Copy `project-template/` to `projects/<slug>/` when starting a page. The generator only reads `projects/`.

Rules enforced by `scripts/build-journal.mjs`:

- The folder name, `project.md` slug, and journal filename project segment match.
- `status` is `completed` or `wip`.
- Journal filenames are `YYYY-MM-DD_<slug>_<topic>_vNN.md`. No date folders.
- `print-files/` may contain `README.md` only. STL, 3MF, STEP, video, and renders go to the private assets bucket.
- Part numbers, specs, and source links that are not verified stay `TBD (unverified)`.
- `example: true` marks fixture pages. The two projects shipped here are fixtures.

Generate:

```bash
npm run journal
```

`npm run dev` and `npm run build` run the generator first. Output:

- `public/projects.json` — read-only index
- `public/projects/<slug>.json` — page detail
- `public/projects/<slug>/agent.md` — agent-ready markdown bundle
- `src/generated/journal.ts` — data the React pages import

Schema: `docs/projects-index.md`.
