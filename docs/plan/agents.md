# Agent rules: Martian Merch build journal

Read `goals.md` (why) and `structure.md` (canonical tree) first. Copy `project-template/` when starting a project page. The previous version is `agents_v1_2026-11-17.md`.

Pipeline (details in `goals.md`): this Drive journal → curated static files → S3 + CloudFront → ashmartian.com. Large assets go to S3 only via short-lived pre-signed upload links from the API, never long-lived AWS keys. Infra (Pulumi, GitHub Actions) belongs to the DevOps bot.

## Hard rules

1. Never delete, trash, overwrite or unshare anything without Ash's explicit OK. Moves keep Drive ids, so move rather than copy.
2. Never move content between projects, and never merge projects, without Ash. Never mix media from one project into another.
3. Unsure which project a file belongs to? Move it to `Martian Merch/to-review/` with a one-line note in the name or a README. Never guess.
4. A claim (caption, journal, BOM) must match the footage and the journal entry it cites. Label renders, CAD, simulations and generated images as generated. They are not proof of a physical build.
5. Keep hardware terms generic ("IMU", "LiPo cell", "servo") until the journal confirms the exact part. Never invent or guess a part number, spec or source link. Write `TBD (unverified)` instead.
6. Do not publish anything. This Drive feeds Ash's public site (ashmartian.com) only after Ash approves.

## Layout (stage → project → topic → type)

```
<stage>/<Project Name>/<topic-slug>/<Type>/<files>
```

- Stages: `01_Build_Journal`, `02_Media_Inbox` (raw, untouched), `03_Project_Artifacts`, `04_Approved_Media`, `05_Social_Handoff`, `99_Archive`.
- Project folder: the existing readable name (e.g. `RP2040 LCD Pet`). One per project per stage.
- Topic folder: kebab-case and descriptive (`sleep-clock`, `door-fit-trials`). The same slug is used in every stage.
- Never create date folders or version folders. Dates and versions go in file names only: `YYYY-MM-DD_project_topic_vNN.ext`.
- The project page files sit at the project root in `01_Build_Journal`: `README.md`, `project.md`, `bom.md`, `remix-prompts.md`, `print-files/`.

## Where each asset goes

| Asset                                                 | Place                                                                               |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Journal entry, bundle manifest                        | `01/<Project>/<topic>/Journal/`                                                     |
| Release print files (STL/3MF/STEP) and print settings | `01/<Project>/print-files/`                                                         |
| Working CAD, STEP exports, slicer files, test coupons | `03/<Project>/<topic>/CAD/` or `Build_Proof/`                                       |
| BOM                                                   | `01/<Project>/bom.md` (part, qty, spec, source link, notes)                         |
| Firmware/source, patches, tests                       | `03/<Project>/<topic>/Source/` (small snippets tied to one entry: `01/.../Source/`) |
| Raw photos/footage                                    | `02_Media_Inbox` (unchanged originals)                                              |
| Reviewed photos/footage, renders                      | `04/<Project>/<topic>/` (`Footage/`, `Renders/`, `Media_Manifest/`)                 |
| Remix prompts                                         | `01/<Project>/remix-prompts.md`                                                     |
| Social brief, selected media                          | `05/<Project>/<topic>/Social_Brief/`, `Selected_Media/`                             |

## Before creating anything

1. Search Drive for the project name and its variants (spaces, hyphens, CamelCase). Reuse the existing project folder.
2. List the project folder. Reuse a matching topic folder before you create one.
3. Create only the type folders you need.

## Writing a journal entry

State what changed, the evidence (link the Drive file ids), what is unverified, and the next step. Link the source commit or config for any CAD or firmware. A local MP4 or ZIP is not a published post.

## Open questions (do not resolve; ask Ash)

- Companion Mini vs Robert Mini Companion: are they the same project?
- ESP32-S3 Pet vs Robert's S3 board.
- `gaze-light-squash` entries dated 2026-09-27 exist in Dancing Companion, Desk Buddy and Robert Mini Companion. One or more may be misfiled.
