# `projects.json` index

`public/projects.json` is a read-only index of build-journal projects. `scripts/build-journal.mjs` generates it from `content/journal/projects/` at build time. Do not edit the generated file.

The Drive journal is the source of truth for real builds. This repo holds curated static copies only. Nothing here talks to Drive, and nothing here is a real project until Ash approves it (`example: false` is a warning, not a publish switch).

## Pipeline

```
Drive 01_Build_Journal/<Project>/
  → curated copy in content/journal/projects/<slug>/
  → scripts/build-journal.mjs
  → public/projects.json
  → public/projects/<slug>.json
  → public/projects/<slug>/*.md
  → src/generated/journal.ts (imported by the site)
```

Large binaries (video, renders, STL/3MF/STEP) do not go in git. They belong in the private assets bucket and are served through CloudFront under `/media/`. `print-files/` in git may contain `README.md` only.

## Index schema

JSON Schema: `content/journal/projects.schema.json` (copied to `public/projects.schema.json`).

| Field           | Type   | Meaning                                       |
| --------------- | ------ | --------------------------------------------- |
| `$schema`       | string | Schema URL                                    |
| `schemaVersion` | `1`    | Document version                              |
| `generatedFrom` | string | Source directory (`content/journal/projects`) |
| `projects`      | array  | One summary per project, sorted by slug       |

Each `projects[]` item:

| Field      | Type                 | Meaning                                                  |
| ---------- | -------------------- | -------------------------------------------------------- |
| `slug`     | kebab-case string    | Folder name and URL slug                                 |
| `title`    | string               | Page title                                               |
| `status`   | `completed` or `wip` | Shown on the page                                        |
| `summary`  | string               | One-paragraph overview                                   |
| `tags`     | string array         | Free tags. Example pages use `example` and `placeholder` |
| `hero`     | string or null       | Site path or `https` URL. Null when there is no hero     |
| `license`  | string               | From `project.md`. Unknowns stay `TBD (unverified)`      |
| `firmware` | string or null       | `http(s)` link, or null                                  |
| `example`  | boolean              | `true` means the page is fixture data, not a real build  |
| `updated`  | `YYYY-MM-DD`         | Latest journal entry date                                |
| `url`      | string               | Site path, `/projects/<slug>`                            |

## Detail schema

`public/projects/<slug>.json` uses `content/journal/project-detail.schema.json`. It repeats the summary fields and adds:

| Field           | Type   | Meaning                                              |
| --------------- | ------ | ---------------------------------------------------- |
| `overview`      | string | Body of `project.md` (front matter removed)          |
| `bom`           | string | `bom.md`                                             |
| `remixPrompts`  | string | `remix-prompts.md`                                   |
| `printFiles`    | string | `print-files/README.md`                              |
| `agentEntry`    | string | Project `README.md`                                  |
| `agentMarkdown` | string | Single agent-ready markdown bundle with front matter |
| `journal`       | array  | Dated entries from `<topic>/Journal/`                |

Each journal entry:

| Field        | Type         | Meaning                                                              |
| ------------ | ------------ | -------------------------------------------------------------------- |
| `filename`   | string       | `YYYY-MM-DD_<slug>_<topic>_vNN.md`                                   |
| `date`       | `YYYY-MM-DD` | Must match the filename                                              |
| `title`      | string       | Entry title                                                          |
| `topic`      | string       | Topic slug, same folder in every stage                               |
| `evidence`   | string       | What the claim cites. Example entries use `none`                     |
| `generated`  | boolean      | `true` means the page must label it as generated, not physical proof |
| `unverified` | string       | What is not confirmed                                                |
| `body`       | string       | Entry markdown                                                       |

## Project folder

See `content/journal/README.md` and `docs/plan/structure.md`. Start a page by copying `content/journal/project-template/`.
