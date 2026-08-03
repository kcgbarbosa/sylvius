# ADR 0001: CI on GitHub Actions, CD on Vercel

- **Status:** Accepted
- **Date:** 2026-08-02

## Context

Sylvius is a Vite + React single-page app that is already deployed through Vercel's Git integration, which auto-builds and ships every push to `main`.
That means continuous deployment already existed before this decision, but there was no automated check gating code before it reached `main`.
A broken lint or a build failure could land unnoticed until Vercel failed the production build.
The project has an ESLint flat config but no `lint` npm script and no automated test suite yet.

## Decision

Add continuous integration as a GitHub Actions workflow and keep continuous deployment on Vercel, rather than moving deployment into Actions as well.

Concretely:

- A `ci.yml` workflow runs on every push to `main` and every pull request targeting `main`.
- The workflow runs `npm ci`, then `npm run lint`, then `npm run build` on a clean Ubuntu runner with Node 22.
- A `lint` script (`eslint .`) was added to `package.json` so the same command runs locally and in CI.
- Two ESLint rules (`react-refresh/only-export-components` and `react-hooks/set-state-in-effect`) are scoped off for shadcn/ui generated files (`src/components/ui/**`, `src/hooks/use-mobile.js`), because those files are vendored output and are not hand-maintained.
- Three genuine `no-unused-vars` errors in the Zustand stores were fixed so the lint gate passes on a clean tree.

Deployment stays with Vercel because its Git integration already handles preview deployments per PR and production deploys on merge, and duplicating that in Actions would need Vercel tokens and would compete with the native integration for no gain.

## Consequences

- Every pull request now shows a lint-and-build check plus a Vercel preview deployment before merge, so regressions are caught as proposals rather than in production.
- The CI and CD responsibilities are cleanly split and easy to explain: Actions verifies, Vercel ships.
- There is no test step yet because there is no test suite; when tests are added (Vitest is the likely choice) a `test` step slots into the same workflow.
- shadcn/ui files are only partially linted; this is an accepted trade-off to avoid editing vendored code.
