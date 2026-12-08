# Goals: why this structure exists

The Martian Merch build journal is the source of truth for every build. It is also the feed for Ash's public, Instructables-style project site at **ashmartian.com**.

## The goal

Each project becomes one public page that someone can read, build and remix. Agents should be able to generate that page straight from Drive with no guesswork.

## What each project page needs

- **Overview**: title, status, one-paragraph summary, tags, hero image or video, license (from `project.md`).
- **Build story**: dated journal entries per topic, with honest evidence. Generated renders are labelled as generated.
- **3D print files**: release STL/3MF/STEP with print settings (`print-files/`).
- **Bill of materials**: part, qty, spec, source link and notes (`bom.md`). Only verified parts. Unknowns are marked TBD.
- **Firmware/source** links where relevant.
- **Remix prompts**: ready-to-paste prompts for making a variant (`remix-prompts.md`).
- **Agent-ready markdown**: plain `.md` with front matter, so an agent or static-site build can read it directly.

## Why project → topic → type

- One project per folder keeps media and claims from leaking between builds.
- Kebab-case topic folders shared across stages link a journal entry to its CAD, media and social brief.
- No date folders. Dates live in file names, so browsing stays by project and topic.
- The same template in every project lets agents fill pages without special cases.

## Big picture: journal to public site

- **Pipeline**: Drive journal → agent-curated static files → S3 + CloudFront → project pages on ashmartian.com, an Instructables-style build site.
- **This Drive journal is the landing area** for everything. Agents keep each project's static files current: `project.md` front matter, `bom.md`, `print-files/`, `remix-prompts.md` and agent-ready markdown. The public site grows from these files.
- **Large assets** (video, renders, print files) are published to S3. CloudFront plus a few Lambda functions serve the site.
- **Uploads**: agents upload to S3 only through short-lived pre-signed upload links from the API. Never use long-lived AWS keys.
- **Infra** belongs to the DevOps engineer bot. Pulumi is the single source of truth for infra code. GitHub Actions deploy from `AshMartian/ash-martian` (`main` is being branch-protected). Other agents don't change infra.

## Not goals

This folder does not publish. Ash reviews and approves anything that goes public.
