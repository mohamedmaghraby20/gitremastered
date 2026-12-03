# Contributing to GitRemastered

How to run the desktop app, where things live, and the checks every change must pass.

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
| Rebuild `apps/desktop/src/lib/styles/tokens.css` after editing `docs/design/tokens.json` | `pnpm tokens` |
| Build the screens only (static files in `apps/desktop/build/`) | `pnpm build` |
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

GitHub runs all of these on every pull request and every push to `main`, except when only docs change (`.github/workflows/ci.yml`).

## Making a release

1. Set the new version in four files: `apps/desktop/src-tauri/tauri.conf.json`, `apps/desktop/src-tauri/Cargo.toml`, `apps/desktop/package.json` and the root `package.json`. `pnpm test` fails if they differ.
2. Add the version's entry to `CHANGELOG.md`.
3. Commit, push to `main`, and wait for CI to pass.
4. Tag and push the tag: `git tag v1.2.0` then `git push origin v1.2.0`. A tag with a dash (`v1.2.0-rc.1`) makes a pre-release.
5. `.github/workflows/release.yml` builds Windows, macOS (Apple chip and Intel) and Linux (AppImage and `.deb`) and puts them in a **draft** release with `.sig` files and `latest.json`.
6. Check the draft has every file, then publish it. Installed apps see the update the next time they open.

**The updater key.** Every update is signed with one private key. It lives in the repository secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, with a backup in the maintainer's password manager. Only the public half is in `tauri.conf.json`. If the private key is lost, installed apps can never update again: every student would have to download the new version by hand.

## License

App code is MIT ([`LICENSE`](LICENSE)). Course content in `content/` is CC BY-NC-SA 3.0, the same license as Pro Git.
