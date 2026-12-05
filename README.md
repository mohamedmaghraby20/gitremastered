<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo/svg/gitremastered-horizontal-dark.svg">
    <img src="docs/assets/logo/svg/gitremastered-horizontal.svg" alt="GitRemastered" width="360">
  </picture>
</h1>

**Learn Git and GitHub properly, from your first commit to running a team repository.**

An interactive desktop course built on the *Pro Git* book. You read a short lesson, type real commands in a real terminal, and watch Git's insides change as you type.

[![CI](https://github.com/mohamedmaghraby20/gitremastered/actions/workflows/ci.yml/badge.svg)](https://github.com/mohamedmaghraby20/gitremastered/actions/workflows/ci.yml)
[![Release](https://github.com/mohamedmaghraby20/gitremastered/actions/workflows/release.yml/badge.svg)](https://github.com/mohamedmaghraby20/gitremastered/actions/workflows/release.yml)
[![Latest release](https://img.shields.io/github/v/release/mohamedmaghraby20/gitremastered?include_prereleases&label=download&color=success)](https://github.com/mohamedmaghraby20/gitremastered/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/mohamedmaghraby20/gitremastered/total?color=success)](https://github.com/mohamedmaghraby20/gitremastered/releases)
<br>
[![Rust](https://img.shields.io/badge/Rust-2024_edition-000000?logo=rust&logoColor=white)](https://www.rust-lang.org)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white)](https://tauri.app)
[![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-2-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev/docs/kit)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![pnpm](https://img.shields.io/badge/pnpm-workspace-F69220?logo=pnpm&logoColor=white)](https://pnpm.io)
<br>
[![Windows](https://img.shields.io/badge/Windows-0078D6?logo=windows&logoColor=white)](#download)
[![macOS](https://img.shields.io/badge/macOS-000000?logo=apple&logoColor=white)](#download)
[![Linux](https://img.shields.io/badge/Linux-FCC624?logo=linux&logoColor=black)](#download)
[![Lessons](https://img.shields.io/badge/lessons-73-blueviolet)](#the-course)
[![Challenges](https://img.shields.io/badge/challenges-229-blueviolet)](#the-course)
[![Tests](https://img.shields.io/badge/tests-690%2B-brightgreen)](#testing-strategy)
[![App code: MIT](https://img.shields.io/badge/app_code-MIT-blue)](LICENSE)
[![Content: CC BY-NC-SA 3.0](https://img.shields.io/badge/content-CC_BY--NC--SA_3.0-lightgrey)](content/LICENSE)

[Website](https://gitremastered.dpdns.org) · [Download](#download) · [Features](#features) · [Architecture](#architecture) · [Tech stack](#tech-stack) · [Performance](#performance) · [Contributing](#contributing)

<br>

<img src="docs/assets/media/gitremastered-demo.gif" alt="GitRemastered: a lesson on branching and merging, with the real terminal and the live history map" width="900">

</div>

---

## At a glance

| | |
|---|---|
| **What** | A desktop app that teaches Git and GitHub with lessons, a real terminal, a live visualizer, auto-checked challenges and quizzes |
| **Course** | 73 lessons in 13 modules · 229 challenges · 290 quiz questions · 56 command pages · 228 glossary terms |
| **Built with** | Rust + Tauri 2 core · SvelteKit + Svelte 5 + TypeScript screens · Tailwind CSS 4 · xterm.js · Svelte Flow |
| **Runs on** | Windows, macOS (Apple chip and Intel), Linux (AppImage and `.deb`) |
| **Speed** | ~240 ms from pressing Enter to a redrawn visualizer (target 300 ms) · Windows installer ~3 MB |
| **Quality** | 590 TypeScript tests + 100 Rust tests · every challenge replayed against real Git in CI · signed auto-updates |

## Contents

- [Why GitRemastered](#why-gitremastered)
- [Features](#features)
- [The course](#the-course)
- [Download](#download)
- [Architecture](#architecture)
- [Inside the Rust core](#inside-the-rust-core)
- [Inside the screens](#inside-the-screens)
- [Tech stack](#tech-stack)
- [Why Rust and Tauri](#why-rust-and-tauri)
- [Performance](#performance)
- [Security model](#security-model)
- [Testing strategy](#testing-strategy)
- [How the course is made](#how-the-course-is-made)
- [Design system and accessibility](#design-system-and-accessibility)
- [Engineering practices](#engineering-practices)
- [Repository layout](#repository-layout)
- [Run it from source](#run-it-from-source)
- [Releases and updates](#releases-and-updates)
- [Contributing](#contributing)
- [Upcoming features](#upcoming-features)
- [License and credits](#license-and-credits)

## Why GitRemastered

Most people learn Git by copying commands until something breaks. GitRemastered teaches the model underneath, so you know what each command did and can fix things when they go wrong.

| The usual way | GitRemastered |
|---|---|
| Tutorials explain commands, but you never see what changed | A live visualizer shows the working tree, the staging area and the commit graph after every command |
| Practice happens in a fake sandbox or in your real projects | Each lesson gets its own throwaway repository and a real shell running real Git |
| You can't tell if you got it right | Challenges read your repository and tick each goal as you meet it |
| GitHub skills are learned on the job | GitHub lessons have you open pull requests, review code and protect branches on practice repositories in your own account |
| The good book is long | Lessons follow *Pro Git* section by section, in three layers you can stop at |

## Features

### Learning

| Feature | What it does |
|---|---|
| **Three-layer lessons** | *Must know*, *Under the hood* and *Advanced* tabs. Read the first to get going; come back for depth |
| **Real terminal** | A real shell (Git Bash on Windows, bash on macOS and Linux) inside the app, opened in the lesson's practice repository |
| **Files view** | Working tree → staging area → repository as three cards, with `add` and `commit` arrows that light up when the command runs |
| **History map** | The commit graph drawn as a metro map. It follows `HEAD`, zooms, and keeps commits only the reflog remembers as faded stations, so you can *see* what `reset` or `--amend` left behind |
| **Try it** | Example commands with **Try in terminal**, which types the command for you but leaves Enter to you |
| **Challenges** | 3 or more per lesson, easy to hard. A checklist ticks itself from the live repository. Hints go step by step; the last one gives the exact commands. Module checkpoints have no hints |
| **Quizzes** | Situation questions with an explanation for every answer |
| **Quick review** | One question a day on the home screen, from a lesson you already did (spaced practice) |
| **Reading mode** | Hides the panels and gives the text the whole window, with time left, text size and a remembered place |

### Finding your way

| Feature | What it does |
|---|---|
| **Two paths** | *Pro path* by everyday task, or *Book path* in *Pro Git* chapter order. Nothing is locked |
| **Course map** | The whole course on one screen, by module or by book chapter |
| **Command index and glossary** | A page for each command and a glossary of Git terms, linked from the lessons with hover cards |
| **Search** | `Ctrl K` (`Cmd K` on Mac) from any screen, across lessons, commands, terms and *Pro Git* sections |

### Comfort

- Light, dark or system theme, text size and a reduce-motion switch
- Full keyboard use: `Alt ←/→` to go back and forward, `F6` to leave the terminal, `Ctrl +/−/0` for terminal text size
- Progress saved on your computer, kept across updates
- The app checks for a new version when it opens and asks before downloading

## The course

| | Count |
|---|---|
| Lessons | **73** in 13 modules: 59 lessons, 11 module checkpoints and 3 capstone projects |
| Challenges | **229**: 73 easy, 77 medium, 79 hard. 46 of them run on real GitHub |
| Challenge check kinds | **63** used in the course (a file is staged, a branch contains a commit, history is linear, a pull request is open, …) |
| Quiz questions | **290** |
| Command pages | **56** |
| Glossary terms | **228** |

### The Pro path

| # | Module | Lessons | You learn to |
|---|---|---|---|
| 1 | Orientation | 3 | Understand what Git is, install and set it up, look inside a repository |
| 2 | Your daily loop | 7 | Stage, commit, ignore, read diffs and history |
| 3 | Undo and fix | 5 | Restore, amend, revert and reset, and pick the right one |
| 4 | Branching | 6 | See branches as pointers, switch, merge, solve conflicts, stash and clean |
| 5 | Remotes | 7 | Connect to GitHub over SSH, fetch, push, track branches, use refspecs, tag releases |
| 6 | Working in a team | 9 | Team workflows, good commits, pull requests, code review, forks, rebasing, merge strategies |
| 7 | History mastery | 7 | Select revisions, rewrite history, force-push safely, stage parts of files, search, blame, bisect, advanced merges |
| 8 | Recovery and incidents | 4 | Recover lost work, follow an incident playbook, remove a leaked secret |
| 9 | Professional GitHub | 7 | Maintain a repository, organizations and permissions, branch protection, CODEOWNERS, Actions CI, the `gh` CLI and API, issues and security |
| 10 | Make Git yours | 6 | Config, Git in your editor and tools, hooks, attributes, signed commits |
| 11 | Large repos and modern Git | 4 | Worktrees, submodules, large repositories |
| 12 | Under the hood | 5 | Objects, refs, packfiles and garbage collection, plumbing commands |
| 13 | Capstones | 3 | Rescue a messy repo, ship a team release, contribute to open source |

The **Book path** covers the same lessons in the order of *Pro Git* chapters 1 to 8 and 10. Chapter 9 (Git and other systems) is not part of the course.

### Built on Pro Git

The course follows [*Pro Git*, 2nd edition](https://git-scm.com/book), by Scott Chacon and Ben Straub. The book's source is pinned in this repository as a submodule (`vendor/progit2`), and every lesson links to the section it comes from. Where today's Git differs from the book (`git switch`, `git restore`, `main` as the default branch) or the book doesn't cover a topic (most of today's GitHub), lessons use the official [Git documentation](https://git-scm.com/docs) and [GitHub Docs](https://docs.github.com) and say so.

## Download

Get the newest version from the [Releases page](https://github.com/mohamedmaghraby20/gitremastered/releases/latest). The app needs [Git](https://git-scm.com/downloads) installed. GitHub lessons also need the [GitHub CLI](https://cli.github.com) (`gh`), signed in with `gh auth login`.

| Your computer | Download | How to open it the first time |
| --- | --- | --- |
| Windows | `GitRemastered_<version>_x64-setup.exe` | Run it. If Windows says "Windows protected your PC", click **More info**, then **Run anyway**. |
| Mac with Apple chip (M1 or newer) | `GitRemastered_<version>_aarch64.dmg` | Open the `.dmg` and drag the app to Applications. The first time, right-click the app and choose **Open**. If macOS still blocks it, go to **System Settings → Privacy & Security** and click **Open Anyway**. |
| Mac with Intel chip | `GitRemastered_<version>_x64.dmg` | Same as above. |
| Linux (any) | `GitRemastered_<version>_amd64.AppImage` | `chmod +x GitRemastered_*.AppImage`, then run it. |
| Linux (Debian, Ubuntu) | `GitRemastered_<version>_amd64.deb` | `sudo apt install ./GitRemastered_<version>_amd64.deb` |

Why the warnings? The app isn't signed with a paid Windows or Apple certificate yet. The code is all here for you to check.

## Architecture

The app has three layers. Each does one job and never reaches into another's.

```mermaid
flowchart LR
    subgraph Content["content/ (Markdown + YAML)"]
        L[lessons, challenges,<br/>quizzes, paths,<br/>commands, glossary]
    end
    subgraph Engine["packages/course-engine (TypeScript)"]
        P[parse and check content]
        K[challenge goal checks]
    end
    subgraph UI["apps/desktop/src (SvelteKit + Svelte 5)"]
        S[lesson screen, terminal view,<br/>visualizer, challenges, search]
    end
    subgraph Core["apps/desktop/src-tauri (Rust + Tauri 2)"]
        T[terminal sessions<br/>PTY]
        I[repo inspector<br/>+ file watcher]
        H[GitHub guard<br/>via gh]
        F[practice folders]
    end
    Git[("practice repository<br/>+ real git")]

    L --> P --> S
    K --> S
    S <-- "invoke() commands<br/>emit() events" --> Core
    T <--> Git
    I --> Git
    F --> Git
    H <--> GH[(GitHub)]
```

| Layer | Job | Never does |
|---|---|---|
| **Content** | What the student reads and does: lessons, challenges, quizzes | Logic |
| **Course engine** (TypeScript, no UI, no Tauri) | Reads and validates content, checks challenge goals against a snapshot | Draw, or touch the system |
| **Screens** (Svelte 5, TypeScript) | Draw the lesson, terminal, visualizer and challenges | Touch the file system |
| **Core** (Rust) | Run the shell, build practice repositories, read Git state, talk to GitHub | Draw anything |

The screens talk to the core through typed Tauri **commands** (request and answer) and **events** (the core pushes updates). Every Rust data type crossing that line has a matching TypeScript type.

### What happens when you type a command

```mermaid
sequenceDiagram
    participant You
    participant Term as Terminal view (xterm.js)
    participant PTY as Shell in a PTY (Rust)
    participant W as File watcher (Rust)
    participant Insp as Repo inspector (Rust)
    participant UI as Visualizer + challenges (Svelte)

    You->>Term: git commit -m "Add README"
    Term->>PTY: send_terminal_input
    PTY-->>Term: terminal_output (streamed)
    PTY->>W: .git changes on disk
    W->>W: wait ~100 ms for quiet
    W->>Insp: build a snapshot
    Insp->>Insp: run read-only git commands in parallel
    Insp-->>UI: repo_changed (snapshot)
    UI->>UI: redraw files + history, re-check goals
```

1. Your keys go to a real shell running in a **pseudo-terminal** (PTY). On Windows that's ConPTY with Git Bash; on macOS and Linux, bash.
2. A **file watcher** notices the repository changed and waits ~100 ms until it's quiet, so one command gives one update.
3. The **repo inspector** runs read-only Git commands **in parallel** and builds a typed **snapshot**: commits, branches, tags, `HEAD`, staged and changed files, conflicts, an operation in progress, stashes, remotes, settings, worktrees, submodules.
4. The snapshot reaches the screens as a `repo_changed` event. The visualizer redraws, and each challenge goal is re-checked as a pure function of the snapshot.

### Practice repositories

Each lesson gets its own folder in the app's data folder, never in your projects:

```
<app data>/practice/<lesson>/
├── project/     the repository you work in
├── origin.git   a local bare "server" for remote lessons, so they work offline
└── teammate/    a second clone that pushes while you work
```

A challenge's `setup` steps (shell commands in `challenges.yaml`) build the folder. **Reset practice** deletes it and builds it again. A `.ready` marker is written only after setup finishes, so a half-built folder is never used.

## Inside the Rust core

About 5,300 lines of Rust in five modules, under `apps/desktop/src-tauri/src/`.

| Module | What it does | Notable details |
|---|---|---|
| `git_runner/` | Terminal sessions, shell choice, practice folders, challenge setup | Streams PTY output through a UTF-8 decoder that never splits a multi-byte character across chunks. Starts `git` and `bash` with `CREATE_NO_WINDOW` on Windows so no console window flashes. Setup steps take a `PracticeFolder` type, so they *can't* run outside one |
| `repo_inspector/` | Reads Git state into a snapshot | Parsers for `git status --porcelain=v2 -z` (NUL-separated, safe with any file name), `git log` and `for-each-ref`. Runs reads with `GIT_OPTIONAL_LOCKS=0` so looking never writes. Sorts commits into reachable, lost (reflog-only) and stash-internal |
| `github/` | Everything GitHub, through the student's `gh` | One entry point runs `gh` with a 15 s limit, no prompts, and strips anything that looks like a token from errors. Scripted "teammate" actions play out when a challenge starts |
| `commands/` | The Tauri commands the screens call | Thin: validate input, call a module, return a typed result |
| `models/` | Data shapes shared with TypeScript | `RepoSnapshot`, `Commit`, `Branch`, `FileChange`, `Operation`, `Worktree`, `Submodule`, `GitHubState`, … |

The 18 commands the screens can call:

| Area | Commands |
|---|---|
| Terminal | `start_terminal_session`, `send_terminal_input`, `resize_terminal`, `close_terminal_session` |
| Practice | `open_practice_repo`, `find_practice_repo`, `reset_practice_repo`, `find_github_challenge_start` |
| Git state | `get_repo_snapshot`, `get_git_version` |
| GitHub | `get_github_connection`, `get_github_state`, `list_practice_repositories`, `delete_practice_repositories`, `get_github_consent`, `grant_github_consent`, `revoke_github_consent` |
| App | `get_install_kind` |

Events pushed to the screens: `terminal_output`, `terminal_exited`, `repo_changed`.

## Inside the screens

About 10,000 lines of TypeScript and 110 Svelte components, under `apps/desktop/src/` and `packages/course-engine/`.

| Part | How it's built |
|---|---|
| **Routing** | SvelteKit with the static adapter: every page is prebuilt, there is no server. Routes for home, lessons, course map, commands, glossary, search and settings |
| **State** | Svelte 5 runes (`$state`, `$derived`, `$effect`) and small stores. Progress is saved through the Tauri store plugin as local JSON |
| **History map** | Svelte Flow draws it. Placement comes from our own **lane layout** (`lane-layout.ts`): pure functions that put each commit in a column by distance from the root and a lane per line of work. It replaced a general layout library (ELK) to give the same picture every time and load less code |
| **Terminal view** | xterm.js with the fit add-on, themed from the design tokens. Handles copy and paste, focus escape and text size without fighting the shell's own keys |
| **Search** | An in-memory index built once at start from the content already loaded. It replaced Pagefind, which needed a separate build step |
| **Course engine** | Parses Markdown (marked) and YAML, validates every lesson, and holds the goal checks. It has no UI and no Tauri, so it runs the same in the app, in tests and in content scripts |
| **Updates** | A small state machine (`checking → available → downloading → ready_to_restart`, plus `failed` and `manual_download`) kept apart from the banner that draws it, so the logic is tested without a window |

## Tech stack

| Area | Technology | Used for |
|---|---|---|
| **Language (core)** | [Rust](https://www.rust-lang.org), 2024 edition | Shell, file watching, Git reads, GitHub guard |
| **App framework** | [Tauri 2](https://tauri.app) | Native window with the system web view, typed IPC, installers, permissions |
| **Tauri plugins** | store, opener, dialog, updater, process | Saved progress, safe links, native consent dialogs, signed updates, restart |
| **Rust crates** | [`portable-pty`](https://crates.io/crates/portable-pty), [`notify-debouncer-mini`](https://crates.io/crates/notify-debouncer-mini), [`serde`](https://serde.rs) / `serde_json`, [`tempfile`](https://crates.io/crates/tempfile) (tests) | Pseudo-terminals, file watching, typed JSON, throwaway test repositories |
| **Language (screens)** | [TypeScript](https://www.typescriptlang.org) 6, strict | Everything on screen and in the course engine |
| **UI framework** | [Svelte 5](https://svelte.dev) + [SvelteKit 2](https://svelte.dev/docs/kit) (static adapter) | Components, routing, reactive state with runes |
| **Build** | [Vite 8](https://vite.dev) | Dev server with hot reload, production bundle |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com), [shadcn-svelte](https://shadcn-svelte.com), [tailwind-variants](https://www.tailwind-variants.org) | Utility styles from design tokens, accessible base components, component variants |
| **Terminal** | [xterm.js](https://xtermjs.org) 6 + fit add-on | The terminal on screen |
| **Graph** | [Svelte Flow](https://svelteflow.dev) (`@xyflow/svelte`) | The history map |
| **Content** | [marked](https://marked.js.org), [yaml](https://eemeli.org/yaml) | Lessons in Markdown, challenges and quizzes in YAML |
| **Fonts** | Source Serif 4, IBM Plex Sans, JetBrains Mono via [Fontsource](https://fontsource.org) | Reading, interface, code and terminal. Bundled, so no web requests |
| **Git and GitHub** | The real [`git`](https://git-scm.com) CLI and the student's [`gh`](https://cli.github.com) | No Git library: what you see is what Git does |
| **Unit tests** | [Vitest](https://vitest.dev) 5 | TypeScript logic and the course engine |
| **Component tests** | [Vitest browser mode](https://vitest.dev/guide/browser/) + [Playwright](https://playwright.dev) (headless Chromium) + `vitest-browser-svelte` | Svelte components in a real browser |
| **Rust tests** | `cargo test` | Parsers, practice folders, and integration tests on real temporary repositories |
| **End-to-end** | Our own driver over the Chrome DevTools Protocol | Plays the built app like a student |
| **Lint and format** | ESLint 10 + typescript-eslint + eslint-plugin-svelte, Prettier 3, svelte-check, rustfmt, Clippy | Code style and errors caught before review |
| **Package manager** | [pnpm](https://pnpm.io) workspace | `apps/desktop` and `packages/course-engine` in one repository |
| **CI/CD** | GitHub Actions, [tauri-action](https://github.com/tauri-apps/tauri-action) | Checks on pull requests and on `main` (skipped for doc-only changes), installers for four targets on every version tag |

## Why Rust and Tauri

The hardest part of this app is the terminal: the course needs **real** Git (rebase, reflog, hooks, worktrees, submodules), and a browser can't start programs on your computer. So it had to be a desktop app. The full comparison is in [decision 0001](docs/decisions/README.md).

| Option | Real Git? | Memory | Download | Verdict |
|---|---|---|---|---|
| **Tauri** (Rust core, system web view) | ✅ | ~50–100 MB core | ~10 MB | ✅ **Chosen** |
| Electron (Node core, bundled Chromium) | ✅ | ~150–300 MB | ~100 MB | Heavier |
| Browser + Git library (isomorphic-git, libgit2 in WebAssembly) | ⚠️ No full rebase, no hooks, no real shell | Low | None | Fails "real Git" |
| Browser + Linux in the browser (v86, WebVM) | ✅ | 200 MB+, slow start | None | Too slow |
| Browser + cloud containers | ✅ | Low locally | None | Server cost and abuse risk; maybe later |

What Rust brings here:

| Need | How Rust helps |
|---|---|
| **Run processes safely** | Spawning shells and Git, reading streams and handling exits with errors as values (`Result`), not crashes |
| **Speed** | Parallel Git reads on plain threads; the snapshot is built in about 70 ms on Windows |
| **Small and light** | No bundled browser or runtime. The Windows installer is about 3 MB, and release builds use LTO, a single codegen unit, `panic = "abort"` and stripped symbols |
| **Safety by type** | A setup step needs a `PracticeFolder` value, so running it elsewhere doesn't compile. Data crossing to the screens is typed with `serde` |
| **Errors caught early** | The compiler and Clippy (with warnings as errors in CI) catch whole classes of bugs before the app runs |

Because the screens are a normal web app that talks to Git through one small interface, a cloud back end can plug in later without rewriting them.

## Performance

Measured in the real release build on an Intel Core i5-12500H laptop with Windows 11 ([docs/measurements.md](docs/measurements.md)). The driver types 15 Git commands and times each from **pressing Enter** until the visualizer shows the result, so Git's own time is included.

### Visualizer delay (target: under 300 ms)

| Change | Median | Result |
|---|---|---|
| First build: four Git reads one after another | 313 ms | Over target |
| Reads run **in parallel** | 234 ms | ✅ |
| More data per snapshot (config, stash, reflog) | 281 ms | Slowest over target |
| Stash read only when a stash exists; settings cached until `.git/config` changes | 251–266 ms | ✅ |
| One `git log` call gives changed files and signatures too; file texts read from disk | **236–237 ms** | ✅ |

Where the time went before the fix: each Git process costs ~35 ms just to **start** on Windows, so four reads in a row (~155 ms) were the biggest cost. In parallel they take ~70 ms. The 100 ms debounce stays, because shorter risks several redraws for one command, and a test guards that.

### Memory (target: about 250 MB private)

| Stage | Private memory |
|---|---|
| Pilot lesson | 233 MB |
| 27 lessons, new map | 250–261 MB |
| 73 lessons, GitHub screens | 274–279 MB |

The app's own process is about 26 MB, and the JavaScript heap with a lesson open is about 31 MB. Most of the rest is WebView2, which every Tauri app on Windows shares with Edge. The measurement notes list what to trim next.

### Choices made for speed

- No layout library for the history map: a small lane layout of pure functions.
- No separate search build: an in-memory index built once.
- Fonts and content bundled. Only the update check and GitHub lessons go online.
- Read-only Git commands with `GIT_OPTIONAL_LOCKS=0`, so reading never fights your commands for the index lock.

## Security model

The app runs shell commands and can write to GitHub, so it is built to limit what can go wrong.

| Risk | Protection |
|---|---|
| Touching your real projects | Git runs only inside practice folders in the app's data folder. Setup code takes a `PracticeFolder` type and can't be pointed elsewhere |
| Leaking a GitHub token | The app never stores a token; it uses your `gh` login. Every `gh` call goes through one function that strips token-like text from errors |
| Writing to the wrong repository | Writes only to repositories named `gitremastered-practice-…` owned by the signed-in user |
| A script in the web view acting on GitHub | Consent is granted only by a **native dialog shown by Rust**; the screens can ask but can't grant. Deleting repositories needs the `delete_repo` scope and a second confirmation |
| Loading code from elsewhere | A strict Content Security Policy (`default-src 'self'`), no remote scripts, and Tauri capabilities that allow links only to git-scm.com, docs.github.com and this project's releases |
| A tampered update | Updates are signed with minisign. The app checks the signature against the public key built into it, and the signed version must match (`requireSignedVersion`) |
| Hanging on GitHub | Every `gh` call has a 15 s time limit and never waits for a prompt |

The repository history was scanned with [gitleaks](https://github.com/gitleaks/gitleaks) before release, and the release workflow pins every action to a commit SHA and signs only in a protected environment. Found a problem? Report it privately, as [SECURITY.md](SECURITY.md) explains.

## Testing strategy

| Level | Tool | What it covers | Size |
|---|---|---|---|
| **Unit** (TypeScript) | Vitest | Course engine, goal checks, content parsing, layout, search, update logic | 590 tests in 102 files (with component tests) |
| **Component** | Vitest browser mode + Playwright | Svelte components in headless Chromium: keyboard use, live regions, focus | included above |
| **Unit and integration** (Rust) | `cargo test` + `tempfile` | Parsers, practice folders, setup steps, the watcher ("a burst gives one update"), against real temporary Git repositories | 100 tests |
| **Content** | `pnpm content:check` | Every lesson's front matter, links, book sources, command and term references, challenge format | 73 lessons |
| **Challenges** | `pnpm test:challenges` | Runs every challenge's setup, then its solution, with real Git, and checks every goal passes | 229 challenges |
| **GitHub** | `pnpm test:github` | GitHub challenges against a real account | 46 challenges |
| **End-to-end** | `pnpm review:course` | Plays the **built app** like a student over the DevTools Protocol: opens the lesson, types the solution in the real terminal, waits for the checklist | per lesson |

Challenge solutions are tests too: if a lesson's setup or answer stops matching what Git does, CI fails.

## How the course is made

Every lesson goes through the same steps before it ships.

| Step | What happens | Where |
|---|---|---|
| 1. Map the book | Start from a *Pro Git* section. List what the lesson covers point by point, what it leaves to another lesson, and what goes beyond the book | `coverage.md` |
| 2. Write | Three layers, following the [lesson writing guide](docs/writing-lessons.md): plain words, a "when it goes wrong" part, predict-then-reveal questions, graph pictures | `lesson.md` |
| 3. Practice | 3+ challenges from easy to hard, each with setup, goals, hints and a solution | `challenges.yaml` |
| 4. Quiz | 2 to 4 situation questions with explanations | `quiz.yaml` |
| 5. Check content | Structure, links, sources and references | `pnpm content:check` |
| 6. Run every challenge | Setup and solution against real Git; every goal must pass | `pnpm test:challenges` |
| 7. Play it in the app | The driver plays the built app like a student | `pnpm review:course <lesson>` |
| 8. Audit | A 13-point checklist on accuracy, clarity and teaching | [writing-lessons.md](docs/writing-lessons.md#auditing-a-lesson) |

A lesson is one folder:

```
content/lessons/three-areas/
├── lesson.md         the text, in three layers
├── challenges.yaml   practice tasks with goals, hints and solutions
├── quiz.yaml         questions with explanations
└── coverage.md       what the lesson takes from Pro Git, for reviewers
```

A challenge's goals are data, not code:

```yaml
goal:
  - check: file-is-committed
    file: notes.txt
    label: "notes.txt is saved in a new commit"
  - check: file-is-modified
    file: README.md
    label: "README.md is still changed, not committed"
```

## Design system and accessibility

- **One source of truth.** [`docs/DESIGN.md`](docs/DESIGN.md) describes every screen; [`docs/design/tokens.json`](docs/design/tokens.json) holds every color, size and duration. `pnpm tokens` turns the tokens into CSS variables, and components may only use tokens, never a hard-coded value.
- **Light and dark** themes from the same tokens.
- **Accessibility built in, then audited.** Text contrast of at least 4.5:1, a visible focus ring, full keyboard use, status never shown by color alone, hover content also shown on focus, live regions for changes, and WAI-ARIA patterns for tabs and switches. Reduce motion turns off visualizer animation and the cursor blink. Every changed screen goes through an accessibility review.

## Engineering practices

| Practice | How |
|---|---|
| **Spec first** | Big changes start in [`docs/SPEC.md`](docs/SPEC.md): data shapes, commands, edge cases |
| **Decision records** | Big choices are written down with the options compared ([`docs/decisions/`](docs/decisions/README.md)) |
| **Test first for bugs** | A bug is shown with a failing test before it's fixed |
| **Measured, not guessed** | Speed and memory targets are measured in the release build and logged ([`docs/measurements.md`](docs/measurements.md)) |
| **Readable code** | Full names, one step per line, a comment on every file and function, one job per function. Written so a learner can read every line ([AGENTS.md](AGENTS.md)) |
| **Reviews after each phase** | Code, accessibility and security reviews, and a real-app playthrough of changed lessons |
| **Small, clear commits** | One change per commit, titles that say what changed |
| **AI-assisted, human-owned** | AI coding tools work under the written rules in [AGENTS.md](AGENTS.md), with helper agents in [`.claude/agents/`](.claude/agents) for lessons, routine screens and reviews. A person reviews and commits every change |

## Repository layout

```
.
├── apps/desktop/                 the desktop app
│   ├── src/routes/               pages: home, lessons, course map, commands, search, settings
│   ├── src/lib/                  components, stores, visualizer, search, updates, theme
│   ├── src-tauri/src/            Rust core: commands/, git_runner/, repo_inspector/, github/, models/
│   ├── src-tauri/tests/          Rust tests against real temporary repositories
│   ├── scripts/design-tokens/    tokens.json → CSS
│   ├── scripts/review/           driver that plays the built app like a student
│   └── tests/                    challenge runners for real Git and real GitHub
├── packages/course-engine/       course logic shared by the apps: no screens, no Tauri
│   ├── src/content/              read and check lessons
│   ├── src/challenges/           challenge goal checks
│   └── scripts/                  content:check, lesson:check, lesson:link
├── content/                      the course
│   ├── lessons/<id>/             one folder per lesson
│   ├── paths/                    pro-path.yaml and book-path.yaml
│   ├── commands/                 one page per command
│   └── glossary.yaml             Git terms
├── docs/                         spec, design, guides, decisions, upcoming features, assets
├── vendor/progit2/               the Pro Git source (Git submodule)
└── .github/                      CI, release workflow, issue and PR templates
```

| Document | What it covers |
|---|---|
| [docs/README.md](docs/README.md) | Index of every document, and where new ones go |
| [docs/SPEC.md](docs/SPEC.md) | Architecture, data shapes, Tauri commands, content format, releases |
| [docs/DESIGN.md](docs/DESIGN.md) | The design system: colors, type, spacing, every screen |
| [docs/assets/logo/](docs/assets/logo) | The logo kit: which file goes where, colors, contrast and small sizes |
| [docs/writing-lessons.md](docs/writing-lessons.md) | How to write and audit a lesson |
| [docs/course-map.md](docs/course-map.md) | Learning outcomes and how the paths are built |
| [docs/measurements.md](docs/measurements.md) | Speed and memory measurements |
| [docs/decisions/](docs/decisions/README.md) | Why the big choices were made |
| [docs/setup.md](docs/setup.md) | Tools to install for each system |
| [docs/upcoming-features.md](docs/upcoming-features.md) | Features planned after 1.0, each linked to its issue |

## Run it from source

You need Git, Node.js (LTS or newer), [pnpm](https://pnpm.io), Rust (through [rustup](https://rustup.rs)) and your system's build tools for Tauri. [docs/setup.md](docs/setup.md) lists them for each system.

```sh
git clone --recurse-submodules https://github.com/mohamedmaghraby20/gitremastered.git
cd gitremastered
pnpm install
pnpm tauri dev
```

Cloned without `--recurse-submodules`? Run `git submodule update --init` to get the book.

All commands run from the repository root:

| Command | What it does |
|---|---|
| `pnpm tauri dev` | Open the app with hot reload |
| `pnpm installer` | Build an installer for your system |
| `pnpm test` | All TypeScript and component tests |
| `pnpm check` | Type checks (svelte-check and tsc) |
| `pnpm lint` / `pnpm format` | Check / fix formatting and lint rules |
| `pnpm content:check` | Check every lesson, path, command page and term |
| `pnpm lesson:check <id>` | Check one lesson while you write it |
| `pnpm test:challenges` | Run every challenge against real Git |
| `pnpm tokens` | Rebuild the CSS from the design tokens |
| `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` | Rust tests |

The full list is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Releases and updates

```mermaid
flowchart LR
    A[push tag v1.2.0] --> B[create draft release]
    B --> C{protected<br/>release environment}
    C --> W[Windows<br/>NSIS]
    C --> M1[macOS<br/>Apple chip]
    C --> M2[macOS<br/>Intel]
    C --> LX[Linux<br/>AppImage + deb]
    W & M1 & M2 & LX --> D[signed installers<br/>+ latest.json<br/>in the draft]
    D --> E[maintainer checks<br/>and publishes]
    E --> F[installed apps<br/>find the update]
```

- **CI on every pull request and push to `main`** (skipped when only docs change): lint, types, tests, production build, `cargo fmt --check`, Clippy with warnings as errors, Rust tests, and every challenge against real Git.
- **Releases**: pushing a `v*` tag builds installers for four targets into a draft release. A tag with a dash (`v1.0.0-rc.1`) makes a pre-release. Signing keys live only in a protected environment that needs approval.
- **Updates**: when the app opens, it checks `latest.json` once and asks before downloading. It shows progress, then **Restart to finish**. The `.deb` can't replace itself, so the app shows the file and the `apt` command instead.

## Contributing

Contributions are welcome, from fixing a typo in a lesson to building a feature.

| You want to | Start here |
|---|---|
| Report a mistake in a lesson | [Open a "Lesson error" issue](https://github.com/mohamedmaghraby20/gitremastered/issues/new?template=lesson-error.yml) |
| Report a bug | [Open a "Bug" issue](https://github.com/mohamedmaghraby20/gitremastered/issues/new?template=bug.yml) |
| Suggest an idea | [Open an "Idea" issue](https://github.com/mohamedmaghraby20/gitremastered/issues/new?template=idea.yml) |
| Write or fix a lesson | [docs/writing-lessons.md](docs/writing-lessons.md) |
| Change the app | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Change how it looks | [docs/DESIGN.md](docs/DESIGN.md), then `pnpm tokens` |

Before you open a pull request:

1. Read [AGENTS.md](AGENTS.md): the rules for everyone, people and AI tools alike.
2. Run `pnpm lint`, `pnpm check` and `pnpm test`. For lesson changes, also `pnpm content:check` and `pnpm test:challenges`.
3. Write a commit title that says what changed.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Upcoming features

Ideas for after 1.0, from [docs/upcoming-features.md](docs/upcoming-features.md):

- A website where you can read the lessons and quizzes in the browser
- A resources page for further study
- A first-run tour for new students
- "Ask AI" using the student's own AI account

## License and credits

| Part | License |
|---|---|
| App code | [MIT](LICENSE) |
| Course content (`content/`) | [CC BY-NC-SA 3.0](content/LICENSE), the same license as *Pro Git* |
| *Pro Git* source (`vendor/progit2`) | CC BY-NC-SA 3.0, by its authors |

The course is adapted from [*Pro Git*, 2nd edition](https://git-scm.com/book), by Scott Chacon and Ben Straub, published by Apress. Thanks to them, to everyone who works on Git, and to the authors of the tools this app is built on.

<div align="center">

Built by [@mohamedmaghraby20](https://github.com/mohamedmaghraby20).

</div>
