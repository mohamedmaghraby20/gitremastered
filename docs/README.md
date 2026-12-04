# Docs

Every document about how GitRemastered is built, designed and planned. How to contribute is in [`CONTRIBUTING.md`](../CONTRIBUTING.md) at the root; the rules for everyone are in [`AGENTS.md`](../AGENTS.md).

## Start here

| Document | What it covers | Read it when |
|---|---|---|
| [setup.md](setup.md) | Tools to install, for each system | You want to run the app from source |
| [writing-lessons.md](writing-lessons.md) | How to write and check a lesson | You fix or add a lesson |
| [upcoming-features.md](upcoming-features.md) | Features not built yet, each linked to its issue | You want to know what's next |

## How the app is built

| Document | What it covers |
|---|---|
| [SPEC.md](SPEC.md) | Architecture: layers, the contract between screens and the Rust core, data shapes, content format, tests, releases |
| [DESIGN.md](DESIGN.md) | The design system: colors, type, spacing, every screen |
| [design/tokens.json](design/tokens.json) | The exact design values. `pnpm tokens` turns them into the app's CSS |
| [decisions/](decisions/README.md) | Why the big choices were made, all in one file |
| [course-map.md](course-map.md) | Learning outcomes, and how the lessons and paths follow Pro Git |
| [measurements.md](measurements.md) | Speed and memory, measured in the real app |

## Files

| Folder | What it holds |
|---|---|
| [assets/logo/](assets/logo) | The logo kit: app icons, browser icons, social images, and a guide to which file goes where |
| [assets/media/](assets/media) | Screen recordings: the demo GIF in the root README, and its MP4 |
| [archive/](archive) | Finished reports kept for the record. Nothing here needs updating |

## Where new documents go

- A new big choice: a new section at the bottom of [decisions/README.md](decisions/README.md).
- An idea for later: an issue on GitHub, plus a section in [upcoming-features.md](upcoming-features.md) if it needs long reasoning. Remove the section when the feature ships.
- Images and videos: `assets/`.
- A report that is done and won't change: `archive/`.
