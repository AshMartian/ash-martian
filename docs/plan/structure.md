# Structure: canonical project tree

## Stages (hub: Martian Merch)

| Stage                  | Role for a project                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `01_Build_Journal`     | The story and the public page source: journal entries, `project.md`, `bom.md`, `remix-prompts.md`, release `print-files/` |
| `02_Media_Inbox`       | Raw photos/video exactly as captured. Never renamed or moved by bundle work                                               |
| `03_Project_Artifacts` | Working technical proof: CAD/STEP, slicer files, firmware/source, tests, build proof                                      |
| `04_Approved_Media`    | Reviewed photos, footage and renders with captions and provenance                                                         |
| `05_Social_Handoff`    | Social briefs and selected media for the separate social pipeline                                                         |
| `99_Archive`           | Superseded material. Not current until it has been checked                                                                |
| `to-review`            | Items whose project is unclear, each with a note. Ash decides                                                             |

Every stage uses the same `<Project Name>/<topic-slug>/` path, so one topic slug connects all stages.

## Project tree in 01_Build_Journal

```
<Project Name>/
  README.md            agent entry: what this is, status, where things live
  project.md           front matter for the public page
  bom.md               bill of materials
  remix-prompts.md     prompts for variants
  print-files/
    README.md          file list + print settings (release files sit here)
  <topic-slug>/        one per milestone/experiment, kebab-case
    Journal/           YYYY-MM-DD_project_topic_vNN.md + bundle manifest
    Source/            optional: small code/patches tied to the entry
```

## Matching trees in other stages

```
03_Project_Artifacts/<Project>/<topic>/  CAD/  Source/  Build_Proof/
04_Approved_Media/<Project>/<topic>/     Footage/  Renders/  Media_Manifest/
05_Social_Handoff/<Project>/<topic>/     Social_Brief/  Selected_Media/
```

Create type folders only when there is a file to put in them.

## Rules

- No date folders or version folders. Dates and versions go in file names.
- Reuse existing project and topic folders. Search first.
- Never move between projects or merge projects without Ash.
- The model project is Dancing Companion (`04_Approved_Media/Dancing Companion`).
- Start a new project page by copying `01_Build_Journal/project-template/`.
