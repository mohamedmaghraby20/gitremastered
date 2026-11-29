# GitRemastered

Learn Git and GitHub properly, from your first commit to running a team repository.

GitRemastered turns the Pro Git book into an interactive desktop course. Every lesson gives you a short explanation, a real terminal with a ready-made repository to practice in, and a live view of what Git is doing inside.

> **Status:** before the first release (version 0.1.0). The desktop app and its 73 lessons are built and tested. See [CHANGELOG.md](CHANGELOG.md).

## What you get

| Feature | What it does |
|---|---|
| Real terminal | Type real Git commands in a practice repository. Nothing touches your own projects |
| Live visualizer | Watch commits, branches and the staging area change as you type |
| Challenges | Each lesson ends with a task; the app checks your repository to see if you did it |
| Quizzes | Short questions to check you understood, before you move on |
| GitHub lessons | Practice pull requests, issues and reviews on your own GitHub account, through the `gh` command-line tool. The app never stores your token |
| Reference | A page for each command and a glossary of Git terms |

## Two ways to learn

| Path | Best for | How it's organized |
|---|---|---|
| **Pro path** | Getting productive fast | By everyday task: your daily loop, undo and fix, branching, working in a team, recovery, professional GitHub, and more, ending with capstone projects |
| **Book path** | Reading Pro Git from cover to cover | Chapter by chapter, in the book's order |

You can also jump straight to any lesson.

## Built on Pro Git

The course follows [Pro Git, 2nd edition](https://git-scm.com/book), by Scott Chacon and Ben Straub. Every lesson links to the book section it comes from, so you can always go back to the source. Topics the book doesn't cover come from the official [Git documentation](https://git-scm.com/docs) and [GitHub Docs](https://docs.github.com), and are marked as such.

## Download

When the first version is out, download the installer for Windows, macOS or Linux from the [Releases page](https://github.com/mohamedmaghraby20/gitremastered/releases). You don't need this repository to use the app: it holds the source code, for people who want to change or improve the course.

## Get the source code

The book is a submodule, so clone with `--recurse-submodules`:

```sh
git clone --recurse-submodules https://github.com/mohamedmaghraby20/gitremastered.git
```

Already cloned without it? Run `git submodule update --init` inside the repository.

## What's in this repository

| Folder | What it holds |
|---|---|
| `apps/desktop/` | The desktop app: lesson screens (SvelteKit + TypeScript) and the core (Rust + Tauri) |
| `packages/course-engine/` | Course logic the apps share: reads and checks lessons, checks challenge goals |
| `content/` | The course: lessons, learning paths, command pages, glossary |
| `docs/` | Spec, design, course map, lesson writing guide, decisions, roadmap |
| `vendor/progit2/` | The Pro Git source, pinned to one version (a Git submodule) |

## Contributing

Found a mistake in a lesson, or have an idea? [Open an issue](https://github.com/mohamedmaghraby20/gitremastered/issues/new/choose) and pick a form.

| To | Read |
|---|---|
| Run and change the app | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Write or fix a lesson | [docs/writing-lessons.md](docs/writing-lessons.md) |
| Follow the project rules (people and AI tools) | [AGENTS.md](AGENTS.md) |
| Know how we treat each other | [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) |
| Report a security problem privately | [SECURITY.md](SECURITY.md) |

## License

- Course content (`content/`): [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/), the same license as Pro Git.
- App code: MIT.

See [LICENSE](LICENSE) for details.
