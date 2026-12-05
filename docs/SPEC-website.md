# Spec: GitRemastered website — cycle 1, landing page

Status: done. Written 2026-12-04, launched 2026-12-05 at https://gitremastered.dpdns.org.

This spec covers one change to the project: a landing page for GitRemastered. It does not replace `docs/SPEC.md`, which still describes the desktop app. The full course website (roadmap F2) is cycle 2 and gets its own spec after the landing page is released.

## 1. Objective

One web page that shows what GitRemastered is and leads visitors to download the desktop app.

- **Users:** developers who want to become professional with Git and GitHub (same as the app).
- **Primary action:** download the desktop app from GitHub Releases.
- **Built so cycle 2 can grow from it:** the same app later gets lesson, quiz and search pages.

## 2. Decisions

| Topic | Decision |
|---|---|
| Framework | SvelteKit, every page prerendered to static HTML (`adapter-static`), Svelte 5 + TypeScript. Same stack as the desktop screens |
| Location | `apps/web/` in this repository (pnpm workspace already lists `apps/*`) |
| Design | `docs/DESIGN.md` and `tokens.json` win where they disagree with a skill. Otherwise the `landing-page-design` skill applies (page strategy, SEO, ship checklist, states, scroll reveals) and the `apple-design` skill guides motion and feel |
| Words on the page | Claude writes the copy (`docs/website/landing-copy.md`), in the humanizer style, from facts in the README. Nothing ships until the user approves it |
| Animations and interaction | Allowed: simple, light ones that show what the app does. Each respects reduced motion |
| Analytics | None for cycle 1. On the later to-do list |
| Download button | Detects the visitor's system in the browser (Windows, macOS, Linux) and starts the download straight from GitHub Releases with `releases/download/v<version>/GitRemastered_<version>_<ending>`. The build reads `<version>` from GitHub's "latest release" address (`apps/web/scripts/latest-release-version.ts`, which skips drafts), and falls back to the desktop app's version if GitHub can't be reached. So after a release is published, the site must be rebuilt for the buttons to offer the new version; `.github/workflows/website-redeploy.yml` does this on its own when a release is published, through a Cloudflare deploy hook. If that run fails, retry the latest Cloudflare deployment by hand. For Macs, the page tries to detect the chip (checked 2026-12-05): in Chrome, Edge and Opera, `navigator.userAgentData.getHighEntropyValues(['architecture'])` reports `arm` on Apple chips; in Firefox the page reads the WebGL renderer name, where "Apple M1", "M2"… means an Apple chip. Safari shows "Apple GPU" on every Mac, Intel ones too, so Safari gives no answer. This is a best guess, since privacy settings and extensions can hide it, so when the check gives no answer the button uses the Apple chip file (every Mac sold since 2023 has one). The "also on" line shows one "macOS" link, not two; clicking it opens a small chooser, "Apple chip (M1 or newer)" or "Intel", with the detected one marked |
| Social proof | A "what people say" section (GitHub stars, testimonials) is designed and built now, but hidden by one setting until there is real proof. Only real quotes |
| Screens review | Landing screens added as a new page in the app prototype artifact (linked in `docs/DESIGN.md`) before any code |
| Build | The whole page in one pass, after the screens are approved |
| Hosting | Cloudflare Pages, free plan (decided 2026-12-04), at the free DigitalPlat domain `gitremastered.dpdns.org` (2026-12-05), because Turkish ISPs block every `*.pages.dev` address. `siteUrl` in `apps/web/src/lib/site/links.ts` holds the address; change it when a paid domain or a VPS replaces this one |
| Cycle 2 | Not in this spec |

## 3. Known conflicts between the landing skill and DESIGN.md

DESIGN.md wins on each of these:

| Skill rule | What we do |
|---|---|
| One sans font (Geist and similar) | Our serif, mono and sans fonts from the tokens |
| No italics | Italic stays for Pro Git quotes |
| Font sizes only from Tailwind's scale | Our token sizes |
| Gray gradient on the hero heading | Flat color, the yellow highlighter where it helps |
| Write sample copy freely | Only user-approved words |

## 4. Project structure

```
apps/web/
  src/routes/+page.svelte      the landing page
  src/routes/+layout.ts        turns on prerendering for every page
  src/routes/+error.svelte     the 404 page
  src/routes/robots.txt/       robots.txt, built from links.ts
  src/routes/sitemap.xml/      sitemap.xml
  src/routes/llms.txt/         llms.txt, a summary for AI answer engines (llmstxt.org)
  src/lib/site/search-data.ts  title, description and schema.org structured data (JSON-LD)
  src/lib/components/landing/  one component per page section
  static/                      favicon, share image
```

Design tokens: the web app reads the same generated token CSS as the desktop app. If sharing the file needs more than a path change, a small shared package (`packages/design-tokens`) is the fallback. That choice is made during `/plan`.

## 5. Commands (added to the root `package.json`)

| Command | What it does |
|---|---|
| `pnpm web:dev` | Run the website locally |
| `pnpm web:build` | Build the static site into `apps/web/build/` |
| `pnpm web:preview` | Serve the built site to check it |

## 6. Code style

Same rules as `AGENTS.md`: readable names, file and function comments, one job per component, tokens instead of hard-coded values.

## 7. Quality bar

| Check | Target |
|---|---|
| Lighthouse (performance, accessibility, best practices, SEO) | 95 or more each, mobile |
| JavaScript sent to the browser | As little as possible; the page must read fine with JavaScript off |
| Accessibility | WCAG 2.2 AA; keyboard, screen reader, reduced motion |
| Mobile | No horizontal scroll at 390px wide; download button in the first screen |
| Ship checklist | Title, meta description, share image, favicon, 404, skip link, alt text |
| Reviews | `code-reviewer`, `accessibility-auditor`, `web-performance-auditor` |

## 8. Deployment

- Deploys on every merge to `main` that changes `apps/web/**`. Pull requests get a preview link if the host supports it.
- The host builds only `apps/web`; desktop CI ignores `apps/web/**` and website CI ignores the desktop paths.
- The built site is a folder of plain files, so moving later to a paid plan, a domain or a VPS (Caddy or nginx) needs no code change.

## 9. SDLC, cycle 1

| # | Phase | Output |
|---|---|---|
| 1 | Spec | This file, approved |
| 2 | Words | Page outline (sections and order) and the user's copy |
| 3 | Look | Landing page in the prototype artifact, approved |
| 4 | Plan | Small tasks in `tasks/` (local, not committed) |
| 5 | Build | Whole page in one pass |
| 6 | Check | The reviews in §7, every real finding fixed |
| 7 | CI and hosting | Website workflow, host connected, preview link working |
| 8 | Launch | Live on the site's domain (see Hosting); README links to it |

## 10. Boundaries

- **Always:** follow DESIGN.md and tokens; keep the site static; work on a branch, never on `main`.
- **Ask first:** any new dependency; any paid service; any word on the page; any change to the desktop app or its CI.
- **Never:** tracking or cookies without the user's decision; hard-coded colors, fonts or sizes; invented numbers, quotes or testimonials.

## 11. Later to-do

1. Analytics (privacy-friendly), after the landing page is live.
2. The course line's cursor: a bold, rounded down arrow (the index style), yellow with an ink outline and a little bigger than a normal cursor, pointing at the station under it. The prototype has a first version of it.

### For cycle 2 (course website), not decided now

1. **Lesson pages:** one template (`lessons/[id]`) for every lesson. Prerendered HTML (fast, good for search), Markdown rendered in the browser (less build output, weaker for search), or a mix.
2. **Where lessons live:** files in Git (as now, which the desktop app needs offline) or a database. Login, progress, comments and a blog will need a database and auth either way.
3. **Server:** server routes inside SvelteKit on Cloudflare (`adapter-cloudflare`), SvelteKit on a VPS (`adapter-node`), or a separate API. Pages can stay prerendered while only some routes use the server.
4. **Free plan limits:** check Cloudflare's per-deploy file cap and monthly build cap against the course size.
