# Contributing to GitRemastered

How a change gets in, how to run the desktop app, where things live, and the checks every change must pass.

## How a change gets in

Every change follows the same path, from the first idea to a release:

**Issue → branch → pull request → checks → review → squash merge → release**

1. **Pick or open an issue.** Look for one labelled `good first issue` or `help wanted`, or open one with a form (bug, idea or lesson error). For a big change (a new feature, a new lesson, anything touching Rust), say what you plan in the issue first and wait for a reply, so no work is wasted.
2. **Fork the repository** (the **Fork** button on GitHub), then clone your fork.
3. **Make a branch** from `main`, named after the kind of change and the issue number:

   | Kind of change | Branch name | Example |
   | --- | --- | --- |
   | New feature | `feat/<issue>-<short-name>` | `feat/12-resources-page` |
   | Bug fix | `fix/<issue>-<short-name>` | `fix/31-terminal-resize` |
   | Lesson, command page or glossary | `content/<issue>-<short-name>` | `content/40-rebase-typo` |
   | Documentation | `docs/<issue>-<short-name>` | `docs/8-setup-on-linux` |
   | Code cleanup, same behavior | `refactor/<issue>-<short-name>` | `refactor/22-split-store` |
   | Tooling or upkeep | `chore/<short-name>` | `chore/update-vitest` |
   | CI workflows | `ci/<short-name>` | `ci/faster-rust-cache` |

4. **Commit as you work.** Small commits with plain titles that say what changed ("Fix the typo in the rebase quiz"). They are squashed into one commit when merged.
5. **Run the checks for your kind of change** (see [Checks before a pull request](#checks-before-a-pull-request)).
6. **Open a pull request** into `main`. Fill in the template and link the issue with `Closes #12`, so the issue closes when the pull request is merged.
   - Not finished yet? Open it as a **draft**. CI doesn't run on drafts; click **Ready for review** when it is.
   - **Title** in the [Conventional Commits](https://www.conventionalcommits.org) style, because it becomes the commit on `main`: `type: what changed`. Types: `feat`, `fix`, `content`, `docs`, `refactor`, `chore`, `ci`, `test`. Example: `content: fix the typo in the rebase quiz`.
7. **CI runs** only the checks your files need, then reports one result: **CI Required**. It must be green.
8. **Review.** The maintainer reads every pull request, may ask for changes, then **squash merges** it. Your branch is deleted after the merge.
9. **Release.** Merged changes ship in the next version (see [Making a release](#making-a-release)).

**AI coding tools** may write code, make branches, commit, push and open pull requests. The maintainer's own AI agent may also squash merge a pull request when the maintainer asks and **CI Required** is green. Version tags and releases stay with the maintainer.

### Writing lessons without coding

You don't need to know Svelte, TypeScript or Rust to fix or write a lesson. A lesson is plain text: Markdown and YAML files in `content/lessons/<lesson-id>/`.

- **Small fix (a typo, a wrong sentence):** open the file on GitHub, click the pencil icon, make the change, and choose **Propose changes**. GitHub makes the fork, the branch and the pull request for you. CI then checks the lesson and runs its challenges.
- **Bigger change or a new lesson:** follow [`docs/writing-lessons.md`](docs/writing-lessons.md). Before opening the pull request, run `pnpm lesson:check <lesson-id>`. It names the file and the problem if something is wrong.

### Checks before a pull request

CI runs these for you, but running them first saves a round trip. All run from the repository root.

| You changed | Run |
| --- | --- |
| A lesson, command page or glossary entry | `pnpm lesson:check <lesson-id>` |
| Screens (`apps/desktop/src/`) | `pnpm lint`, `pnpm check`, `pnpm test`; open the screen in the app in light and dark themes |
| The course engine or test runners | `pnpm lint`, `pnpm check`, `pnpm test`, `pnpm test:challenges` |
| Rust (`apps/desktop/src-tauri/`) | the three Rust commands in [Other commands](#other-commands), then `pnpm test:challenges` |
| Docs only | nothing |

## Where things live

| Folder | What it is | Language |
| --- | --- | --- |
| `apps/desktop/src/` | The screens (SvelteKit, built as static files) | Svelte + TypeScript |
| `apps/desktop/src-tauri/` | The core: window, real shell, Git, files (Tauri) | Rust |
| `apps/desktop/scripts/`, `tests/` | Design tokens, the review driver; challenge and GitHub runners (real Git, real GitHub) | TypeScript |
| `packages/course-engine/` | Course logic with no screens and no Tauri: reads and checks lessons, checks challenge goals, and the content checks. Shared by the apps | TypeScript |
| `content/` | The lessons, paths, command pages and glossary | Markdown + YAML |

Tech stack and folder layout: [`docs/SPEC.md`](docs/SPEC.md). How to write a lesson: [`docs/writing-lessons.md`](docs/writing-lessons.md). Design rules: [`docs/DESIGN.md`](docs/DESIGN.md).

## Run it

First install the tools once: see [`docs/setup.md`](docs/setup.md).

Then, from the repository root:

```sh
git submodule update --init   # the Pro Git source, in vendor/progit2 (lesson writers need it)
pnpm install                  # the JavaScript libraries, for the app and the course engine
pnpm tauri dev                # open the app in a desktop window; screens reload when you save
```

The first `pnpm tauri dev` compiles the Rust core and takes a few minutes. Later runs are fast.

## Other commands

All run from the repository root.

| Purpose | Command |
| --- | --- |
| Run all tests once (screens and course engine) | `pnpm test` |
| Re-run screen tests on every save | `pnpm test:watch` |
| Type-check everything | `pnpm check` |
| Lint and check formatting | `pnpm lint` |
| Fix formatting | `pnpm format` |
| Check every lesson file | `pnpm content:check` |
| Check one lesson while writing it | `pnpm lesson:check <lesson-id>` |
| Run every challenge with real Git | `pnpm test:challenges` |
| Rebuild both apps' `tokens.css` after editing `docs/design/tokens.json` | `pnpm tokens` |
| Build the screens only (static files in `apps/desktop/build/`) | `pnpm build` |
| Run the website locally (http://localhost:5180) | `pnpm web:dev` |
| Build the website (static files in `apps/web/build/`) and serve the build | `pnpm web:build`, then `pnpm web:preview` |
| Rust tests | `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` |
| Rust lint | `cargo clippy --manifest-path apps/desktop/src-tauri/Cargo.toml -- -D warnings` |
| Rust format | `cargo fmt --manifest-path apps/desktop/src-tauri/Cargo.toml` |
| Build an installer for your system | `pnpm installer` (`pnpm tauri build` also makes signed update files, which needs the release key, so on your PC it ends with an error) |

Every root command passes the work to the right project. To run one project only, filter it: `pnpm --filter @gitremastered/course-engine test` or `pnpm --filter @gitremastered/desktop test`.

## Tests

| Kind | File name | Runs in |
| --- | --- | --- |
| Logic | `name.test.ts` next to `name.ts` | Node.js (fast) |
| Svelte component | `Name.svelte.test.ts` next to `Name.svelte` | Headless Chromium (real browser) |
| Rust | `#[cfg(test)] mod tests` at the bottom of the same file | `cargo test` |

Before the first component test run on a new PC, download the test browser once: `pnpm --filter @gitremastered/desktop exec playwright install chromium`.

## How CI works

GitHub checks every pull request into `main` (`.github/workflows/ci.yml`). Drafts are skipped. A first job reads the changed files and picks only the jobs they need (`.github/scripts/detect-changes.sh`):

| Changed files | Screens and course engine (lint, types, tests, build) | Rust core and challenges |
| --- | --- | --- |
| Docs only (`docs/`, root `*.md`, issue templates) | skipped | skipped |
| Lessons (`content/`) | runs | content check and challenges |
| Screens (`apps/desktop/src/`, `static/`) | runs | skipped |
| Course engine, test runners, scripts | runs | content check and challenges |
| Rust (`apps/desktop/src-tauri/`) | runs | everything |
| Anything else (lockfile, configs, workflows, new folders) | runs | everything |

The last job, **CI Required**, passes only if every needed job passed. It fails on a draft. It is the one check `main` waits for.

- **Run everything by hand:** Actions tab → **CI** → **Run workflow**.
- **Never run by CI:** `pnpm test:github` (needs a GitHub account) and `pnpm review:*` (needs the built app). Run them on your PC.
- CI doesn't run again after a merge: the pull request was already checked against the latest `main`.
- **Rust cache:** compiling the Rust libraries from scratch takes about 10 minutes, so `.github/workflows/rust-cache.yml` keeps a compiled copy on `main` for pull requests to reuse. It rebuilds the copy when the Rust libraries change, and when a pull request finds it missing (GitHub deletes a cache nobody used for 7 days).

## Making a release

Only the maintainer makes releases. Versions follow [Semantic Versioning](https://semver.org): `1.0.1` for fixes, `1.1.0` for new features or lessons, `2.0.0` for a change that breaks saved progress or settings.

1. On a branch `chore/release-1.2.0`, set the new version in four files: `apps/desktop/src-tauri/tauri.conf.json`, `apps/desktop/src-tauri/Cargo.toml`, `apps/desktop/package.json` and the root `package.json`. `pnpm test` fails if they differ.
2. Add the version's entry to `CHANGELOG.md`.
3. Open a pull request titled `chore: release 1.2.0`, wait for **CI Required**, and squash merge it.
4. Update your `main`, then tag it and push the tag: `git switch main`, `git pull`, `git tag v1.2.0`, `git push origin v1.2.0`. A tag with a dash (`v1.2.0-rc.1`) makes a pre-release.
5. `.github/workflows/release.yml` first refuses a tag that isn't on `main` or doesn't match the app version, and runs every test. Then it builds Windows, macOS (Apple chip and Intel) and Linux (AppImage and `.deb`) and puts them in a **draft** release with `.sig` files and `latest.json`.
6. Check the draft has every file, then publish it. Installed apps see the update the next time they open. Pre-releases are never offered to installed apps: the updater only reads the latest full release.

**The updater key.** Every update is signed with one private key. It lives in the `release` environment's secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, with a backup in the maintainer's password manager. Only the public half is in `tauri.conf.json`. If the private key is lost, installed apps can never update again: every student would have to download the new version by hand.

## License

App code is MIT ([`LICENSE`](LICENSE)). Course content in `content/` is CC BY-NC-SA 3.0, the same license as Pro Git ([`content/LICENSE`](content/LICENSE)).

By opening a pull request you agree that your work is shared under the license of the files you changed: code under MIT, lessons and other course content under CC BY-NC-SA 3.0.
