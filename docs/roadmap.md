# Roadmap

Ideas for after the first release. Each one says the problem, the idea, open questions, a rough size and its status.

**Status:** `idea` (not decided) → `planned` (decided, not started) → `doing` → `done`.
**Size:** S (days), M (one to two weeks), L (several weeks).

Each idea has a GitHub issue; discuss it there. This page keeps the longer reasoning.

| # | Idea | Status | Size | Issue |
|---|---|---|---|---|
| F1 | Course content in a database | idea (leaning no) | M | [#2](https://github.com/mohamedmaghraby20/gitremastered/issues/2) |
| F2 | Website: read lessons and quizzes in the browser | planned | L | [#3](https://github.com/mohamedmaghraby20/gitremastered/issues/3) |
| F3 | "Ask AI" with the student's own AI account | idea | M | [#4](https://github.com/mohamedmaghraby20/gitremastered/issues/4) |
| F4 | Resources page for further study | planned | S | [#5](https://github.com/mohamedmaghraby20/gitremastered/issues/5) |
| F5 | Repository docs cleanup | planned | S | [#6](https://github.com/mohamedmaghraby20/gitremastered/issues/6) |
| F6 | First-run tour for new students | idea | S | [#7](https://github.com/mohamedmaghraby20/gitremastered/issues/7) |
| F7 | Branches, pull requests and a leaner CI | doing | S | [#8](https://github.com/mohamedmaghraby20/gitremastered/issues/8) |

---

## F1. Course content in a database (SQLite)

- **Problem:** none measured yet. The question was whether a database would make the app faster or lighter.
- **Idea:** store lessons, commands and glossary terms in SQLite instead of Markdown and YAML files.
- **First take:** probably not worth it.
  - Lessons are small text files, bundled into the app at build time. Speed and memory would not change: most memory is the browser engine, not the content (see `docs/measurements.md`).
  - Plain files keep contributions easy: a lesson fix is a normal pull request with a readable diff.
- **When it would pay off:** fast full-text search over a much larger course, or lessons written by users inside the app.
- **Open question:** does search get slow as the course grows? Measure before deciding.

## F2. Website

- **Problem:** people who can't or won't install a desktop app can't read the course.
- **Idea:** a website with a landing page, every lesson, quizzes, challenge briefs, and search over commands and glossary terms. No practice terminal (that needs the desktop app's real shell).
- **How:** a second SvelteKit app that reuses `packages/course-engine` (already split out for this). Shared screens move to a `packages/ui` package once it is clear which ones the website really needs.
- **Open questions:**
  - Where does it live: `apps/web/`, or a separate folder at the root?
  - Hosting (GitHub Pages works for a static site).
  - Progress without an account: browser storage only?
- **Order:** after the design pass (proposal P5), so the website starts from the final design.

## F3. "Ask AI" with the student's own AI account

- **Problem:** students get stuck and want to ask a question about the lesson in front of them.
- **Idea:** an "Ask AI" button that sends the question, with the lesson as context, to the student's own AI provider.
- **Options:**

| Option | How | Trade-off |
|---|---|---|
| API key in the app | Student pastes a key; the Rust core stores it in the system keychain | Works with most providers; the app holds a secret, so it needs the security review |
| Course MCP server | The app exposes the course (search, lessons, glossary) to the student's own AI tool | No keys in our app; only for students who already use such a tool |

- **Open questions:** provider terms for this use; whether the content license (CC BY-NC-SA) allows sending lessons to a provider; cost warnings for students.

## F4. Resources page

- **Problem:** students who finish the course ask "what next?"
- **Idea:** a page of trusted Git and GitHub resources: official docs, well-known articles, videos and courses, each with one line on why it is worth the time.
- **Note:** separate from the sources the lessons were written from (those are already linked on each lesson).
- **Open question:** who reviews new links, and how often dead links are checked (a link check in `packages/course-engine/scripts/` could cover it).

## F5. Repository docs cleanup

- **Problem:** some documents were written for building the app, not for contributors. The work notes in `tasks/` are already local only (git-ignored).
- **Why later:** the slash commands and helper agents still read them during development (`/plan` and `/build` use `tasks/`, `/spec` uses `docs/SPEC.md`). Rewriting them now would break that workflow.
- **Idea, once development settles:**
  - Fold the lesson rules from the phase briefs into `docs/writing-lessons.md` and the `lesson-writer` agent.
  - Rewrite `docs/SPEC.md` as `docs/architecture.md` (how the system works today), without the approval history.
  - Add the remaining community files: `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, issue and pull request templates.

## F6. First-run tour for new students

- **Problem:** a student who opens the app for the first time doesn't know how it works or how to get around.
- **Idea:** a short guided tour on first launch (an onboarding tour) that points out the side panel, search, course map, command index, the lesson screen (text, terminal, History, Files) and back/forward.
- **Open questions:**
  - Highlights on the real screens, or a few welcome slides?
  - Skippable, and replayable from Settings?
  - Wait for the design pass (proposal P5), so the tour shows the final screens.

## F7. Branches, pull requests and a leaner CI

- **Problem:** everything is pushed straight to `main`, and CI runs one long job for every change. Until 2026-12-03 it also ran on every tag and every doc edit (fixed then: CI now runs only on pull requests and `main`, skips doc-only changes and cancels older runs).
- **Idea:** GitHub flow, what most teams use today. `main` is always releasable; every change comes through a short-lived branch and a pull request that CI checks first; releases stay a tag on `main` with an approval.
  1. Protect `main`: no direct pushes, pull requests only, CI must pass before merging.
  2. Branch names: `feat/…`, `fix/…`, `content/…` (lessons), `docs/…`. Written in CONTRIBUTING.md.
  3. Squash merge, so each pull request is one commit on `main`.
  4. Split CI: a fast job (lint, types, unit tests) always; the Rust build and tests only when `src-tauri/` changes; the challenge runner only when `content/` or the course engine changes.
  5. Time limits: give the Linux `apt-get` step (CI and release) `timeout-minutes: 15`. During the v1.0.0 release a GitHub runner hung there for 2.5 hours; with a limit it fails fast and "Re-run failed jobs" retries it.
- **Open questions:**
  - A permanent `dev` branch (git flow) or feature branches straight into `main`? Your call.
  - Turn on step 1 only after v1.0.0 is published, since the release still needs pushes to `main`.
  - Step 4 when the web version (F2) starts, as it adds its own build.
