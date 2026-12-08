# Ash Martian

Personal site for [ashmartian.com](https://ashmartian.com). The existing Vite, React, TypeScript, and Tailwind portfolio stays in place. Build-journal project pages and the Pulumi program that will host them are scaffolded beside it.

The plan copied from the Drive build journal is in [`docs/plan/`](docs/plan/README.md). Real builds stay in Drive until Ash approves them. The two projects in this repo are example data.

## Site

```bash
npm ci
npm run dev
```

- `/` is the existing portfolio, plus a build-journal section
- `/projects` lists journal projects
- `/projects/example-completed-build` is the completed example
- `/projects/example-wip-build` is the work-in-progress example

`npm run journal` reads `content/journal/projects/` and writes `public/projects.json`, the detail JSON, the agent-ready markdown, and `src/generated/journal.ts`. `npm run dev` and `npm run build` run it first. The index schema is documented in [`docs/projects-index.md`](docs/projects-index.md).

```bash
npm test
npm run lint
npm run build
npm run preview
```

Start a new project page by copying `content/journal/project-template/` to `content/journal/projects/<slug>/`. Print-file binaries do not go in git.

## Infrastructure

Pulumi lives in [`infra/`](infra/README.md). Typecheck it with:

```bash
npm run infra:typecheck
```

GitHub Actions (`.github/workflows/deploy.yml`) builds and lints on pull requests, and typechecks the Pulumi program without AWS credentials. The deploy role trusts `main` only. `pulumi up` runs on a push to `main`, or a manual run of `main`. That apply is not part of this scaffold's local checks. Cloud `pulumi preview` stays a local command.

The workflow expects:

| Name                       | Role                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `AWS_REGION`               | Existing secret. Region for credentials and the stack.                                                |
| `AWS_ROLE_ARN`             | OIDC role to assume. Not created until the first apply. Preferred once `githubActionsRoleArn` exists. |
| `AWS_ACCESS_KEY_ID`        | Existing secret. Used only when `AWS_ROLE_ARN` is unset.                                              |
| `AWS_SECRET_ACCESS_KEY`    | Existing secret. Same fallback.                                                                       |
| `PULUMI_STATE_BUCKET`      | Existing private bucket for Pulumi state. This stack does not create it.                              |
| `PULUMI_CONFIG_PASSPHRASE` | Passphrase for the S3 state backend.                                                                  |

No new long-lived AWS keys are part of this repo. The legacy `S3_BUCKET` and `CLOUDFRONT_DISTRIBUTION_ID` secrets are not used by the workflow anymore.
