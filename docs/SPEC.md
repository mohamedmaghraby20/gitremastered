# Spec: GitRemastered app — V1

Status: draft for review, 2026-11-24.

Related documents:
- `docs/course-map.md`: what the course teaches (62 lessons plus 11 checkpoints, two paths, outcomes)
- `docs/decisions/README.md` (decision 0001): why this tech stack
- `AGENTS.md`: project rules, how to write code, the workflow
- `docs/DESIGN.md` + `docs/design/tokens.json`: look and feel (approved 2026-11-24)

## 1. Objective

A free, open-source desktop app that turns Pro Git into an interactive course. Each lesson combines short text, a real terminal with real Git in a ready-made practice repository, a live visualizer of what Git is doing, challenges (easy to hard) with hints, and a quiz.

**Users:** developers who want to become professional with Git and GitHub. Smart, busy, little patience for long reading.

**V1 is done when** the whole app works end to end on the pilot lesson (`three-areas`), and any new lesson can be added by writing content files only, with no app code changes.

## 2. Tech stack

| Part | Choice |
|---|---|
| App shell | Tauri 2 (Rust core, system web view) |
| Screens | SvelteKit (static mode, `adapter-static`, no server rendering) + Svelte 5 + TypeScript |
| Terminal | xterm.js (screen) + Rust `portable-pty` (real shell) |
| Shell | Git Bash on Windows; system bash/zsh on macOS and Linux |
| Git | The student's own installed Git; course targets the latest Git at release |
| Visualizer | Svelte Flow, with our own lane layout (`lane-layout.ts`; ELK was replaced in phase 5) |
| Lesson text | Markdown with frontmatter |
| Challenges, quizzes, paths | YAML |
| Search | Own small in-memory index over the loaded content (approved 2026-11-26, replaces Pagefind: our content is already in memory) |
| Progress | Tauri store plugin (local JSON file) |
| Styling | Tailwind CSS + shadcn-svelte; repeated looks as named classes via `@apply` |
| Tests | Vitest (TypeScript), `cargo test` (Rust), challenge tests against real Git |
| Code quality | ESLint + Prettier + `svelte-check`; Clippy + rustfmt |
| Package manager | pnpm |
| Updates | Tauri updater plugin |
| Installers | Tauri bundler, built by GitHub Actions for Windows, macOS, Linux |
| Usage tracking | None |

## 3. System design

### 3.1 Layers

| Layer | Job | Language | Rule |
|---|---|---|---|
| Content | Lessons, challenges, quizzes, paths | Markdown + YAML | Holds no logic |
| Screens | Everything the student sees and clicks | Svelte + TypeScript | Never touches the file system or runs programs |
| Core | Shell, Git, practice folders, watching for changes | Rust | Never draws anything |

### 3.2 Modules

| # | Module id | Job | Depends on | Layer |
|---|---|---|---|---|
| 1 | `content` | Load and validate lessons, challenges, quizzes, paths, glossary | — | Screens (TS) |
| 2 | `git-runner` | Open the real shell; create, reset and delete practice folders | — | Core |
| 3 | `repo-inspector` | Watch the practice folder; build a `RepoSnapshot` with read-only Git commands | git-runner | Core |
| 4 | `challenges` | Run challenge setup; check goals against the snapshot; serve hints | content, git-runner, repo-inspector | Screens (TS) |
| 5 | `lesson-reader` | Lesson page: three layers, recap card, book link | content | Screens |
| 6 | `terminal-view` | xterm.js wired to the shell | git-runner | Screens |
| 7 | `visualizer` | Draw the snapshot; animate changes | repo-inspector | Screens |
| 8 | `quiz` | Ask, check, explain answers | content | Screens |
| 9 | `progress` | Remember finished lessons and quiz results | content | Screens + Tauri store |
| 10 | `search` | Search lessons and commands | content | Screens |
| 11 | `app-shell` | Window, layout, navigation, paths, book view, settings, updates | all screen modules | Screens + Tauri |

Dependencies only point one way. Modules talk through the contract (3.3) and shared stores (3.5), never by reaching into each other's files.

### 3.3 Contract between screens and core

Commands (screen asks, core answers):

| Command | Input | Output |
|---|---|---|
| `open_practice_repo` | `practiceId`, setup steps | practice folder path (kept as the student left it; rebuilt when the setup steps changed) |
| `find_practice_repo` | `practiceId` | practice folder path, or null if never built |
| `reset_practice_repo` | `practiceId` | practice folder path |
| `start_terminal_session` | practice folder path | session id |
| `send_terminal_input` | session id, text | nothing |
| `resize_terminal` | session id, columns, rows | nothing |
| `close_terminal_session` | session id | nothing (stops the shell; added in task 13) |
| `get_repo_snapshot` | practice folder path | `RepoSnapshot` |
| `open_practice_repo`, `reset_practice_repo` (phase 6) | also the challenge's `github` field, if any | as above; a GitHub challenge prepares its practice repository first, only with the consent Rust keeps |
| `find_github_challenge_start` | `practiceId` | when the GitHub attempt started (GitHub's clock), or null |
| `get_github_connection` | none | `GitHubConnection` (gh installed, signed in, login, delete permission) |
| `get_github_state` | practice repository name | `GitHubState` (branches, pull requests, issues, releases, rules, workflow runs) |
| `get_github_consent`, `grant_github_consent`, `revoke_github_consent` | none | the consent; only Rust's own native dialog can grant it |
| `list_practice_repositories`, `delete_practice_repositories` | the names the student chose (delete) | names; deleting asks again in a native dialog |
| `get_install_kind` (phase 7) | none | `self_updating` or `linux_deb` (see 13.3) |

Events (core announces, screens react):

| Event | Payload | Who listens |
|---|---|---|
| `terminal_output` | session id, text | terminal-view |
| `repo_changed` | `RepoSnapshot` | stores → visualizer, challenges |
| `terminal_exited` | session id, exit code | terminal-view |

Changing this contract needs the user's approval (see Boundaries). The GitHub commands were added in phase 6.

### 3.4 Shared data shapes

Defined once in TypeScript (`packages/course-engine/src/types/`) and mirrored in Rust (`apps/desktop/src-tauri/src/models/`, serialized with serde):

```ts
/** The state of the practice repository at one moment. */
type RepoSnapshot = {
  commits: Commit[];        // every reachable commit, newest first
  branches: Branch[];       // local and remote-tracking branches
  tags: Tag[];
  head: HeadState;          // which branch or commit HEAD points to
  stagedFiles: FileChange[];     // in the index, not yet committed
  modifiedFiles: FileChange[];   // changed in the working tree, not staged
  untrackedFiles: string[];
  committedFiles: string[];    // every file in the latest commit (HEAD); added after the pilot review
  // Version 2 (phase 5):
  conflictedFiles: string[];   // unresolved merge conflicts (also listed in modifiedFiles)
  operation: "merge" | "rebase" | "revert" | "cherry-pick" | "bisect" | null;  // waiting to be finished
  stashes: string[];           // the message of each stash entry, newest first
  remotes: Remote[];
  localConfig: { key: string; value: string }[];  // git config --local
  answer: string | null;       // first line of answer.txt, for "find out and write it down" challenges
  // Version 3 (phase 6):
  workingFileTexts: FileText[];    // small text files (up to 8 KB, at most 40) as they are on disk
  committedFileTexts: FileText[];  // the same, as they are in the latest commit
  worktrees: Worktree[];           // linked worktrees
  submodules: Submodule[];         // submodules listed in .gitmodules
};

/** One commit. isReachable is false for a commit only the reflog remembers (after amend or reset). */
type Commit = { id: string; message: string; parentIds: string[]; authorName: string; authoredAt: string; isReachable: boolean;
  isSigned: boolean; changedPaths: string[] };  // version 3: signature verified; files the commit changed

type FileText = { path: string; text: string };
type Worktree = { path: string; branch: string | null };
type Submodule = { path: string; isInitialized: boolean };

/** A local ("main") or remote-tracking ("origin/main") branch, with the branch it follows. */
type Branch = { name: string; commitId: string; isRemote: boolean; upstream: string | null; ahead: number; behind: number };

type Tag = { name: string; commitId: string; isAnnotated: boolean };

/** tagNames is only known for a remote that is a folder on this computer (the practice "origin"). */
type Remote = { name: string; url: string; tagNames: string[] };

/** HEAD follows a branch (commitId is null before the first commit) or points straight at a commit. */
type HeadState =
  | { kind: "branch"; branchName: string; commitId: string | null }
  | { kind: "detached"; commitId: string };

type FileChange = { path: string; changeKind: "added" | "modified" | "deleted" | "renamed"; oldPath: string | null };
```

Approved 2026-11-25 as version 1. Fields are added when a lesson needs them. Version 2 (2026-11-26, phase 5) added the fields for undo, branching and remote lessons in one step: lost commits, conflicts, an operation in progress, stashes, upstreams with ahead/behind, remotes, local settings and the answer file. Version 3 (2026-11-27, phase 6) added small file texts (on disk and in the latest commit), the files each commit changed, signed commits, linked worktrees and submodules.

### 3.5 Data flow (one command)

1. Student types in `terminal-view` → `send_terminal_input`.
2. `git-runner` passes it to the real shell; real Git runs; output returns as `terminal_output`.
3. `repo-inspector` sees the practice folder change (its files or `.git`), waits ~100 ms for it to settle, builds a `RepoSnapshot`, emits `repo_changed`.
4. The event handler writes the snapshot into the `currentRepoSnapshot` store.
5. `visualizer` redraws; `challenges` re-checks the goal.

### 3.6 Practice folders

- Location: the app's local data folder, `<app data>/practice/<practiceId>/project`. The folder above it is the lesson's workspace: a lesson about remotes builds a local "server" (`origin.git`) and a teammate's clone there, so it works offline. Reset deletes and rebuilds the whole workspace (phase 5).
- The app's own automatic Git commands only ever run inside a practice folder, never in the student's own projects.
- Reset = delete the folder and run the active challenge's setup again. Starting another challenge builds the folder from that challenge's setup.

## 4. Content format (final for V1, settled in the pilot review 2026-11-25)

The full guide for lesson writers, with every field and an example, is `docs/writing-lessons.md`.

```
content/
├── lessons/<lesson-id>/
│   ├── lesson.md      frontmatter + sections: Must know, Under the hood, Advanced, Recap
│   ├── challenges.yaml 3+ challenges, easy to hard: setup, goal checks, hints, solution
│   └── quiz.yaml      2–4 questions, each with an explanation
├── paths/
│   ├── pro-path.yaml  ordered lesson ids, grouped by module
│   └── book-path.yaml lesson ids in Pro Git order
├── commands/<command-id>.md one page per command, for the command index
├── reference/<page-id>.md short pages for Pro Git sections without a lesson
└── glossary.yaml          terms with a plain meaning, for the command index
```

`lesson.md` holds frontmatter, then the lede (one sentence), then four sections written as `## Must know`, `## Under the hood`, `## Advanced`, `## Recap`, in that order:

```yaml
id: three-areas
title: "Status, stage, commit: the three areas"
module: daily-loop
bookSection: "2.2 Recording Changes"   # shown in the lesson eyebrow
bookUrl: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository   # the citation link
bookSources:
  - vendor/progit2/book/02-git-basics/sections/recording-changes.asc
readFirst: [first-look-inside, start-a-repo]
```

Inside sections, special blocks open with a line `:::name` and close with `:::`. Markdown inside: `try-it`, `careful`, `sidenote`. YAML inside: `definitions` (list of `term`, `text`, optional `area`: working, staging or repository) and `compare` (`today`, `book`). `bookUrl` must start with `https://git-scm.com/` or `https://docs.github.com/`, the only sites the app may open.

`challenges.yaml` holds 3 or more challenges from easy to hard, each with `id`, `title`, `level` and the challenge details (brief, setup, goal, hints, solution); the content check fails with fewer than 3. Goal checks are declarative, read against the snapshot. Check kinds: `file-is-untracked`, `file-is-modified`, `file-is-staged`, `file-is-committed`, `file-is-not-committed` (each with `file`), `commit-count-at-least` (with `count`), `working-folder-clean`. Each goal has a `label` for the checklist.

```yaml
brief: "Save notes.txt in the repository."
setup:
  - git init
  - echo "draft" > notes.txt
goal:
  - check: file-is-committed
    file: notes.txt
    label: "notes.txt is committed"
hints:
  - "Which area does a file need to be in before you can commit it?"
  - "Use git add to move notes.txt into the staging area."
  - "Run: git add notes.txt, then git commit -m \"Add notes\""
solution:
  - git add notes.txt
  - git commit -m "Add notes"
```

`quiz.yaml`: 2–4 questions, each with 2–4 answers, exactly one `correct: true`, and an `explanation` on every answer.

```yaml
questions:
  - question: "You edited a file. Where is the change?"
    answers:
      - text: "In the working tree"
        correct: true
        explanation: "Edits stay in the working tree until you stage them."
      - text: "In the repository"
        explanation: "Only commits reach the repository."
```

Path files (`paths/<path-id>.yaml`):

```yaml
id: pro-path
title: Pro path
modules:
  - id: daily-loop
    title: Your daily loop
    lessons: [three-areas, ignoring-files]
```

The Book path (`paths/book-path.yaml`) follows Pro Git: chapters, then sections, then the lessons that teach each section. A section number must belong to its chapter ("2.2" in chapter 2).

```yaml
id: book-path
title: Book path
chapters:
  - number: 2
    title: Git Basics
    sections:
      - number: "2.2"
        title: Recording Changes to the Repository
        lessons: [three-areas, ignoring-files]
```

Lists show two facts per lesson, computed by `packages/course-engine/src/content/lesson-facts.ts`, never written by hand: reading time (words of "Must know" plus the first challenge's brief, at 200 words a minute, rounded, at least 1) and source label ("Pro Git 2.2" from `bookSection`, or "Beyond the book" when `bookUrl` is not a Pro Git link).

Command pages (`commands/<command-id>.md`): frontmatter, then the explanation in Markdown with the usual lesson blocks. The `id` must match the file name, and every lesson in `lessons` must exist.

```yaml
# frontmatter of content/commands/git-status.md
id: git-status
command: git status
group: Daily loop
summary: Shows which files changed, which are staged, and which Git does not track yet.
usage: ["git status", "git status -s"]
bookSection: "2.2 Recording Changes to the Repository"
bookUrl: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository#_checking_status
lessons: [three-areas]
```

The glossary (`glossary.yaml`): a list of terms, each with a unique `id` (used in links), the `term`, a plain `meaning` (one or two sentences, Markdown) and the `lessons` that teach it.

```yaml
terms:
  - id: staging-area
    term: staging area
    meaning: "The changes you picked for the next commit. Also called the index."
    lessons: [three-areas]
```

Lessons and command pages can link to a glossary term or a lesson with `[text](term:<term-id>)` or `[text](lesson:<lesson-id>)`; the content check rejects unknown IDs (`docs/writing-lessons.md`, "Links between lessons").

The loader (`packages/course-engine/src/content/`) rejects a broken file with `<file>: <problem>`. `pnpm build` runs `pnpm content:check` first, so a broken lesson stops the build.

## 5. Project structure

One repository, one pnpm workspace: programs people use live in `apps/`, code they share lives in `packages/`. Every command runs from the repository root.

```
apps/
└── desktop/                       the desktop app (Tauri + SvelteKit)
    ├── src/
    │   ├── routes/                pages: home, lessons/[lessonId], paths, glossary, search
    │   └── lib/
    │       ├── content/           the app's course loader (Vite reads content/ at build time)
    │       ├── practice/      the app's practice sessions (they call the Rust core)
    │       ├── components/        lesson-reader, terminal-view, visualizer, quiz, ui …
    │       ├── stores/            shared stores (snapshot, progress)
    │       ├── tauri/             typed wrappers around every contract command and event
    │       └── types/             app-only data shapes (design tokens)
    ├── src-tauri/
    │   ├── Cargo.toml  tauri.conf.json
    │   ├── capabilities/          what the screens are allowed to call
    │   └── src/
    │       ├── main.rs            starts the app, registers commands
    │       ├── commands/          one file per contract command group
    │       ├── git_runner/        module: git-runner
    │       ├── repo_inspector/    module: repo-inspector
    │       └── models/            Rust versions of the shared data shapes
    ├── scripts/
    │   ├── design-tokens/         builds src/lib/styles/tokens.css from docs/design/tokens.json
    │   └── review/                the review driver: plays the built app like a student
    └── tests/
        ├── challenges/              runs every challenge's setup + solution against real Git
        └── github/                runs every GitHub challenge against a real account
packages/
└── course-engine/                 no screens, no Tauri: shared by the apps
    ├── src/content/               module: content (parse and check lessons, paths, reference)
    ├── src/challenges/        module: challenges (goal checks)
    ├── src/types/                 shared data shapes
    ├── src/node/                  read content/ from disk (for scripts and tests)
    ├── scripts/                   content checks: content:check, lesson:check, lesson:link
    └── tests/fixtures/            a sample lesson for tests
content/  docs/  vendor/progit2/   (see README)
package.json                       root commands: each one runs in the right project
pnpm-workspace.yaml                lists apps/* and packages/*
```

Code imports the engine by package name, for example `@gitremastered/course-engine/content/load-lessons`.

Tests sit next to the code they test: `name.test.ts` beside `name.ts`; Rust unit tests in a `#[cfg(test)] mod tests` block in the same file.

## 6. Commands

Run from the repository root:

| Purpose | Command |
|---|---|
| Install | `pnpm install` |
| Run the app in development | `pnpm tauri dev` |
| Build installers | `pnpm tauri build` |
| TypeScript tests | `pnpm test` |
| Type check | `pnpm check` |
| Lint | `pnpm lint` |
| Format | `pnpm format` |
| Rust tests | `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` |
| Rust lint | `cargo clippy --manifest-path apps/desktop/src-tauri/Cargo.toml -- -D warnings` |
| Rust format | `cargo fmt --manifest-path apps/desktop/src-tauri/Cargo.toml` |
| Challenge tests | `pnpm test:challenges` |

## 7. Code style

`AGENTS.md` is the rule book. Example of the expected style:

```ts
/**
 * goal-checker.ts
 * Decides whether a challenge's goal is reached, by reading the current repo snapshot.
 */

import type { RepoSnapshot } from "@gitremastered/course-engine/types/repo-snapshot";
import type { GoalCheck } from "@gitremastered/course-engine/types/challenge";

/**
 * Checks one goal against the repo snapshot.
 * @param goalCheck - the goal from challenges.yaml, e.g. "file-is-committed"
 * @param repoSnapshot - the repo state right now
 * @returns true if the goal is met
 */
export function isGoalMet(goalCheck: GoalCheck, repoSnapshot: RepoSnapshot): boolean {
  if (goalCheck.check === "file-is-committed") {
    const fileIsStaged = repoSnapshot.stagedFiles.some((change) => change.path === goalCheck.file);
    const fileIsModified = repoSnapshot.modifiedFiles.some((change) => change.path === goalCheck.file);
    const repoHasCommits = repoSnapshot.commits.length > 0;
    return repoHasCommits && !fileIsStaged && !fileIsModified;
  }
  return false;
}
```

Naming: `kebab-case` file names (TypeScript, Svelte components in `PascalCase.svelte` per Svelte convention), `camelCase` variables and functions in TypeScript, `snake_case` in Rust, `PascalCase` types in both.

## 8. Testing strategy

| Level | What | Tool | Where |
|---|---|---|---|
| Unit | Pure logic: content parsing, goal checks, snapshot parsing | Vitest, `cargo test` | Next to the code |
| Integration | Rust core against a real temporary Git repo | `cargo test` | `apps/desktop/src-tauri/tests/` |
| Challenge | Every challenge: setup + reference solution reaches the goal with real Git | Vitest + real Git | `apps/desktop/tests/challenges/` |
| Manual | The pilot lesson played as a student | You | Checkpoint |

A task is done only when all tests, type checks and lints pass.

## 9. Boundaries

**Always**
- Follow `AGENTS.md` (code rules and workflow).
- Run tests, type check and lint before every commit.
- Keep modules talking only through the contract and stores.
- Cite the Pro Git section (or official doc) for every lesson.
- Run the app's own Git commands only inside practice folders.

**Ask first**
- Adding a dependency.
- Changing the contract (commands, events, data shapes).
- Changing the content format.
- Adding a top-level folder.

**Never**
- Touch the student's own repositories.
- Commit secrets.
- Copy long passages of Pro Git word for word.
- Delete or skip a failing test to make the build pass.

## 10. Success criteria (V1)

1. `pnpm tauri dev` opens the app on Windows, macOS and Linux.
2. The pilot lesson shows all three layers and the recap card.
3. The terminal runs real Git in a practice folder; typing feels instant.
4. After a Git command, the visualizer updates within 300 ms.
5. The pilot challenge sets up, detects the goal, and serves all hint levels; reset works.
6. The pilot quiz checks answers and explains them.
7. Progress survives an app restart.
8. A second lesson can be added with content files only, and it works with no app code changes.
9. Search finds lessons by title and by command.
10. App memory stays under ~250 MB with the pilot lesson open (to be measured).
11. All tests, type checks and lints pass in GitHub Actions.

## 11. Out of scope (deferred)

| Idea | Why deferred |
|---|---|
| Cloud version (browser + server) | Separate project; costs and security |
| Mobile apps | Phones can't run real Git |
| Accounts and sync | Needs a server |
| Usage tracking | Privacy; maybe opt-in later |
| AI tutor inside the app | Decide after the pilot |
| Translations | English first |
| Handling a missing Git install | Decide later |
| Writing all 62 lessons | Content work, planned per module after the pilot |

## 12. Open questions

1. ~~Design system~~ Approved: `docs/DESIGN.md` + `docs/design/tokens.json`.
2. ~~App prototype~~ Approved: linked in `docs/DESIGN.md` (home, course map, lesson, small-window lesson, search, command index, settings).
3. Component inventory: derived from the approved prototype during `/plan`, so the plan holds one task per reusable component; components are built after the plan.
4. ~~Final content format~~ Settled after the pilot review (2026-11-25): §4 as written, unchanged in shape. The review changed the engine, not the format: `file-is-committed` now needs the file in the latest commit.

## 13. Releases and updates (phase 7)

Decided by the user on 2026-11-29. v1.0 ships installers for Windows, macOS and Linux, built by GitHub Actions, and updates itself.

### 13.1 Installers

| System | Files | Updates |
|---|---|---|
| Windows | NSIS installer (`.exe`) | Automatic (Tauri updater) |
| macOS | `.dmg`, Apple Silicon and Intel | Automatic, from `GitRemastered.app.tar.gz` (the `app` bundle target; without it the updater has nothing to download on macOS) |
| Linux | AppImage | Automatic |
| Linux | `.deb` | Manual: the app shows "Version X is out" with a download link and the `sudo apt install ./<file>.deb` command |

No `.msi` or `.rpm`. v1.0 is unsigned: Windows SmartScreen and macOS Gatekeeper show a warning, and the README explains how to open the app anyway.

### 13.2 Update flow

1. Every time the app opens, it checks GitHub once for a newer version.
2. No newer version, no internet, or a failed check: nothing is shown. Update errors never bother the student.
3. A newer version: a banner asks first, "Version X is available · See what's new · Update now · Later".
   - **See what's new** opens the release page in the system browser.
   - **Later** hides the banner until the next launch. Nothing is saved.
   - **Update now** downloads with a progress bar while the student keeps working, then shows "Update ready · Restart to finish".
4. A failed download shows a short message with "Try again".
5. Linux `.deb`: the banner shows the version, a Download button and the `sudo apt install ./<file>.deb` command with a Copy button.
6. Nothing downloads before the student clicks **Update now**.
7. Progress and settings survive updates: they live in the app data folder, apart from the installed app.

### 13.3 Code

| Piece | Where | What |
|---|---|---|
| `tauri-plugin-updater` | Rust + `@tauri-apps/plugin-updater` | Checks, downloads and installs; verifies the update's signature with the public key |
| `tauri-plugin-process` | Rust + `@tauri-apps/plugin-process` | Restarts the app after an update |
| `get_install_kind` | new command (3.3) | Input: none. Output: `self_updating` (Windows, macOS, Linux AppImage) or `linux_deb` (Linux without the `APPIMAGE` environment variable) |
| Update store | `apps/desktop/src/lib/updates/` | Runs the flow in 13.2; the updater is passed in, so tests use a fake |
| `UpdateBanner` | `apps/desktop/src/lib/components/app-shell/` | Shows the store's state at the top of the app shell |

Store states: `checking` → `up_to_date` | `available` (version, notes) | `manual_download` (.deb) → `downloading` (percent) → `ready_to_restart`; plus `failed` (download only).

Permissions for the main window: the updater's check, download and install, the process restart, and the opener for `https://github.com/mohamedmaghraby20/gitremastered/releases/*`. Nothing wider.

### 13.4 Release workflow

- Pushing a tag `v*` starts `.github/workflows/release.yml`.
- `tauri-apps/tauri-action` builds on Windows, macOS (Apple Silicon and Intel) and Ubuntu, signs the update files and creates a **draft** release with the installers, `.sig` files and `latest.json`.
- A person checks the draft and publishes it. The updater reads `https://github.com/mohamedmaghraby20/gitremastered/releases/latest/download/latest.json`.
- The version lives in four files (`tauri.conf.json`, `src-tauri/Cargo.toml`, both `package.json`); a check fails when they differ.

### 13.5 The updater key

- One key signs every update. Its private half is in the GitHub secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, with a backup in the maintainer's password manager. It is never in a tracked file.
- Only the public half is in `tauri.conf.json`, so every install has it.
- Losing the private key means old installs can never update again.

### 13.6 Out of scope for v1.0

| Idea | Why |
|---|---|
| OS code signing (Windows certificate, Apple notarization) | Costs money; v1.0 ships unsigned with README help |
| An apt repository for `.deb` updates | Needs hosting; the banner gives the command instead |
| Silent updates | The student is always asked first |
