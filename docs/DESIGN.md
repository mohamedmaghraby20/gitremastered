# GitRemastered — Design

> A well-made technical book from the terminal era: serif pages that are easy to read, monospace headings and commands, a retro terminal window, and a yellow highlighter for what matters.

**Theme:** light and dark (the terminal is dark in both).

This file is the design source of truth for the app. Exact values live in [`docs/design/tokens.json`](design/tokens.json); this file explains how to use them. When the two disagree, `tokens.json` wins for values and this file wins for rules.

Visual references (review copies, kept in sync with this file):
- Design system: https://claude.ai/artifact/CCVRsuqiKBegEA19Q2tzzJ
- App prototype (all screens, clickable): https://claude.ai/artifact/BrxAerVGG5q4BGB1DdtfZ5

## Principles

1. **Reading comes first.** Lessons read like a good book: serif text, short paragraphs, generous line height.
2. **Neutral interface, one highlighter.** No brand color on backgrounds. Yellow is a highlighter behind dark text; indigo ink is the primary action.
3. **Mono means technical.** Headings, commands, file names, commit IDs and the terminal use mono. Paragraphs never do.
4. **Color teaches Git.** The three areas follow one story everywhere: draft → highlighted → inked.
5. **Flat and sharp.** Hairline borders, small corners, no card shadows. Only the terminal window and floating menus cast a shadow.
6. **The student is in control.** Nothing folds, jumps or hides by itself. Back and forward work everywhere, and panels stay the way the student left them. One exception, caused directly by the student: dragging the terminal taller while History is at its minimum folds Files to make room; Files never reopens by itself.

## Color

### Interface

| Token | Light | Dark | Use |
|---|---|---|---|
| `canvas` | `#fafafa` | `#1c1c1e` | App background |
| `surface` | `#ffffff` | `#242426` | Lesson column, panels, cards |
| `surface-sunken` | `#f2f2f0` | `#161618` | Sidebar, code wells, visualizer board |
| `border` | `#e4e4e0` | `#333336` | 1px hairlines |
| `border-strong` | `#8f8f99` | `#77756f` | Secondary buttons, inputs, keycap edges |
| `ink` | `#303055` | `#d6d3cb` | Headings and body text |
| `ink-muted` | `#5a5a6e` | `#a19e96` | Secondary text, captions |
| `ink-faint` | `#6e6e80` | `#8f8c86` | Metadata, step numbers |
| `primary` | `#303055` | `#faff69` | Primary button, active tab, heading bar, focus ring |
| `primary-edge` | `#16162e` | `#b8bc2e` | Keycap bottom edge of the primary button |
| `on-primary` | `#ffffff` | `#1c1c1e` | Text on `primary` |
| `highlight` | `#faff69` | `#faff69` | Highlighter: staged files, the current lesson's station, the wordmark, small labels; never a text color |
| `on-highlight` | `#1a1a1a` | `#121212` | Text on `highlight` |
| `highlight-soft` | `#f2f58a` | `#4b4c1c` | Soft marker: under key terms, under finished goals, under the word HEAD and as the halo on HEAD's commit |
| `link` | `#3b61b0` | `#9fb4ff` | Links, Pro Git citations |
| `success` / `warning` / `danger` | `#2f8f3a` / `#9a6a00` / `#b42318` | `#5cc46a` / `#e0b84a` / `#f06a5f` | Borders and status dots only, always with a word; never ✓ ✗ glyphs |

**One meaning per yellow.** On a screen that shows the staging area, full `highlight` means "staged". HEAD therefore uses the paler `highlight-soft`, so a student never reads HEAD's commit as staged.

**Dark mode is tuned against halation.** Bright white text on near-black seems to glow and blur, so dark mode uses a warm off-white `ink` on a softer charcoal: about 11:1 instead of 17:1, still far above 4.5:1. Lesson text in dark mode also gets 32px line height and +0.01em letter spacing.

### Git's three areas: draft → highlighted → inked

| Area | Look | Tokens |
|---|---|---|
| Working tree (draft) | `surface` zone, dashed outline; edited files have dashed edges | `git-working` |
| Staging area (highlighted) | Pale yellow zone; staged files get a highlighter stripe | `git-staging`, `git-staging-wash`, `git-staging-edge` |
| Repository (inked) | Solid ink zone; commits as snapshot cards | `git-repository`, `on-git-repository` |
| History lines | Current branch solid; another branch dotted; remote-tracking dashed. A new branch bends off its commit and then runs parallel to main (a metro turn), never a straight vertical drop | `git-branch`, `git-branch-alt`, `git-remote` |
| Commits | Small stations (10px). A 7-character hash under each, the message on hover and focus. Labels only on branch tips | `git-branch`, `label-mono-small` |
| HEAD | `HEAD → main` as plain mono text above the commit, a soft marker stroke under "HEAD", a soft halo on the commit. No box, no pin, never "you" (the HEAD look gets another pass after the first release) | `highlight-soft`, `ink`, `label-mono-small` |

### Terminal (dark in both themes)

`terminal-chrome` frame and title bar, `terminal-bg` screen with faint scanlines, `terminal-ink` text, `terminal-prompt` for the `❯` prompt and block cursor with a `terminal-glow` halo, `terminal-green` / `terminal-red` for Git's colored output, `terminal-hash` for commit hashes in lesson output windows. Command strips and output windows inside lesson text sit on the softer `terminal-snippet` (a warm dark gray), so lesson pages are not broken up by pure black; the live terminal keeps `terminal-bg`.

## Typography

| Family | Font | Job |
|---|---|---|
| `serif` | Source Serif 4 | Reading: `lede`, `lesson`, `sidenote` |
| `mono` | JetBrains Mono | Headings `h1` `h2` `h3`, `code`, `terminal`, `label-mono`, `label-mono-small` |
| `sans` | IBM Plex Sans | Interface: `body`, `small`, `caption`, `button`, `label-small` |

All three are free and open source and are bundled inside the app.

| Style | Size / line height | Weight | Use |
|---|---|---|---|
| `h1` | 32 / 40 | 500, -0.02em | Page and lesson titles |
| `h2` | 22 / 30 | 500, -0.01em | Sections, with a 3px `primary` bar |
| `h3` | 16 / 24 | 500 | Card titles |
| `lede` | 21 / 32 | 400 | One opening sentence per lesson |
| `lesson` | 18 / 30 | 400 | Lesson text, max 64 characters wide |
| `sidenote` | 15 / 23 | 400 italic | Pro Git quotes, margin notes |
| `body` | 16 / 24 | 400 | Interface text |
| `small` | 14 / 20 | 400 | Sidebar, notes |
| `caption` | 13 / 16 | 500, +0.01em, sentence case | Labels and eyebrows, never uppercase |
| `button` | 14 / 20 | 600 | Buttons and tabs |
| `label-small` | 10 / 14 | 400 | Labels under the folded side panel's icons; the caption bar sentence |
| `code` | 14 / 22 | 400 | Code blocks; inline at ~0.8em with no vertical padding |
| `terminal` | 14 / 22 | 400 | Terminal output |
| `label-mono` | 12 / 16 | 500 | Branch labels, keycap letters, counts |
| `label-mono-small` | 10 / 14 | 400 | Commit hashes, Files card contents, arrow labels, course line module names |

Hierarchy comes from size and color, not from heavy weights: headings are 500, nothing goes above 600.

## Space, shape, depth, motion

| Group | Values |
|---|---|
| Spacing (4px base) | `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-6` 24 · `space-8` 32 · `space-12` 48 · `space-16` 64 · `reading-column-width` 680 (reading mode text column) · `reading-column-width-wide` 840 (reading mode "Wide text") |
| Radius | `radius-small` 3px (inline code, badges) · `radius-medium` 5px (buttons, cards) · `radius-large` 8px (terminal, visualizer board) |
| Shadow | `shadow-floating` (menus, dialogs) · `shadow-window` (terminal only) |
| Motion | `duration-fast` 120ms · `duration-base` 200ms · `duration-visual` 320ms, ease-out; instant with reduce motion on. Animate only `transform` and `opacity`, never width or height, with one exception: a folding panel's height slides over `duration-base` when it folds or opens, so the panels around it move together instead of jumping; its content fades in. No bounce; with reduce motion on it simply folds or opens |

## Layout

- **Every screen:** a 56px top bar: the horizontal logo, 28px tall (`docs/assets/logo`: `gitremastered-horizontal.svg`, and `-horizontal-dark.svg` in the dark theme) → Home, Back and Forward arrows, the search box (30px tall, up to 560px wide, Search with Ctrl K), a sun / moon button that switches light and dark (the same saved setting as Settings), Settings. Below it, a 248px side panel: Home, Course map, Command index, Settings, path progress, and the current module's lessons drawn as a vertical commit line.
- **Back and forward:** the arrows work across the whole app, remember every step (not one level), restore the scroll position, and name their destination on hover.
- **Home:** title and the Pro / Book switch on one row; the course line (below) as the screen's one rich element; then one wide "continue" block (with the practice repo as one quiet line inside it) beside a narrow column with Up next and Quick review.
- **Lesson screen:** the side panel starts folded to a 56px rail with an icon and a `label-small` word under each icon (14px icons); the student can open it, and it never folds by itself. The control sits at the top of the panel and says what it does: a bordered "Panel" item above a hairline on the rail, a bordered "Hide panel" button on the full panel. When the panel changes shape its content slides in `space-3` and fades in (`duration-base`, transform and opacity only). Lesson column (max 640px) on the left. On the right, three folding panels: Files, History, Terminal. While History and Terminal are both open, a resize handle between them sets how they split the height (drag, or arrow keys; double-click resets). History starts at 260px and keeps at least 220px (the commit line, its labels and the zoom buttons, with no scrollbar inside the panel), and the terminal at least 200px, also on first load and when the window is resized; the terminal never covers History. History keeps its own height when Files folds; the freed space goes to the terminal. The handle is always on an open terminal, with one rule: pushing it up past where it can go folds Files, then History; pushing it down past where it can go opens History, then Files (arrow keys too). Between pushes the drag just resizes History and the terminal. The panel grows by exactly as much as the pointer moves, so nothing jumps when a panel folds or opens; the drag pauses while the panels slide, then goes on from there. A push needs 8px of movement, so a shaky click does nothing and one fold never runs straight into the next. A Reading mode button in the lesson header hides the rail and all three panels so the text has the whole window, in a centered `reading-column-width` (680px) column; the same button or Esc brings them back.
- **Reading mode tools:** a 2px `primary` progress line right under the top bar shows how far the lesson has been read (scaled with transform). The header adds "About N min left" (from the lesson's reading time and the scroll), A− / A+ for the lesson text size (the same setting as Settings), and a "Wide text" toggle that switches the column from `reading-column-width` (680px) to `reading-column-width-wide` (840px). When the window leaves room in the left margin, a section outline lists the layer's headings in `small` text, highlights the one being read and jumps to a section on click or Enter.
- **Try in terminal:** each "Try it" command strip has a "Try in terminal" button beside copy. It leaves Reading mode, unfolds the terminal, focuses it and types the command at the prompt without pressing Enter.
- **Reading spot:** each lesson remembers its layer and scroll position. Opening it again returns there; Back and Forward keep their own spot, and a link to a section goes to that section.
- **Remembered state:** which panels are folded, the History height, Reading mode and its text width, the reading spot per lesson, and the side panel's open or folded state are saved per student, like the lesson text size.
- **Next lesson:** at the very end of the lesson text, after the quiz; it scrolls with the text and is never sticky. One full-width card (`radius-medium`, hairline border, `space-4` / `space-6` padding, about 72px tall): "Next lesson" in `caption` `ink-muted` over "05 · Title" in `body` at 500, with a drawn chevron on the right. Under it (`space-3` gap), a quieter row about 44px tall with no border: a chevron on the left, "Previous" in `caption`, the title in `small`. No typed arrow characters. Hover: `border-strong` and the chevron nudges 2px; press: scale 0.99. Screen readers hear "Next lesson: 05, Title" / "Previous lesson: 03, Title".
- **Below 1100px window width:** the three panels stack in the right column with Files and History folded by default, and Reading mode is the default view; sidenotes flow under the text.
- **Navigation is never locked.** Any lesson opens from the course map, search or command index.

## Components

| Component | Rules |
|---|---|
| Buttons | Keycaps with a 3px bottom edge that press down 2px. Primary (`primary` face, `primary-edge`), secondary (`surface`, `border-strong`), ghost (text only). One primary per screen. |
| Segmented switch | Outlined group with a 3px bottom edge; the selected option is filled `primary`. Used for Pro / Book path and theme. |
| Layer tabs | "1 Must know / 2 Under the hood / 3 Advanced", 2px `primary` underline on the active tab. |
| Lesson text | Eyebrow (lesson number box + module + Pro Git section), `h1`, tabs, one `lede`, short `lesson` paragraphs, definition rows, "Try it" steps, "Use today / In the book" comparison, sidenotes. |
| "Try it" steps | Numbered steps with no outer box. Each step: one serif sentence, then the command as a dark terminal strip (`space-8` tall, `❯` prompt, a copy button that shows "Copied"), then "Git prints" with the output in plain mono. Picture labels (HEAD, branch names) are drawn as they look in the picture, never as code chips. Kept compact: 12px between steps; inside a step, `space-3` between a group of strips and the text around it, `space-2` between two strips. Inline code in lesson text is a `surface-sunken` chip with an edge of `border-strong` mixed at 55%, so it shows on white. |
| Output block | A small terminal window on `terminal-snippet`: title bar with the folder path, `❯` prompt line, dim output, commit hashes in Git's yellow. Never a plain grey box. |
| Progress marks | Commit stations, never ✓ or →: inked dot = done, `highlight` dot with an ink ring = current, hollow dot = not started. Finished challenge goals get the soft marker stroke plus the word "done". Quiz answers say "Correct" or "Not quite" in words. Lesson layers show as three short bars: inked = read, highlighter = next. |
| Course line (Home) | The whole path, one station per lesson, in rows that break only between modules. Rows zigzag with `radius-medium` rounded turns, about 50px apart. Done part of the track inked, the rest `border-strong`. Module names under each module's first station in `label-mono-small`, ending in "…" when longer than their stretch. HEAD in the same style as the history. A small chevron on each turn points the way the line continues, so a right-to-left row still reads in order. Drawn at real size (never scaled): a narrow window gets more rows, hit areas stay 24px. One tab stop; arrow keys, Home and End move between stations, Enter opens the lesson. No scrollbar at any width. |
| Challenges | One tab per challenge, labeled with its number and level ("1 · Easy"), styled like the layer tabs. Arrow keys move focus; Enter, Space or a click picks a tab and starts that challenge (it rebuilds the practice folder, so arrowing past a tab never does). The selected tab shows a highlight station with an ink ring ("in progress"), a finished one an ink station ("done"). The tab panel shows the challenge title (`h3`) and its challenge panel. No separate challenge cards. |
| Recap card | Sums up "Must know", so it shows only on the Must know tab. |
| Challenge panel | Worksheet ticket: dashed separator under the header, goal in serif, checklist marked with stations and the soft marker, Check / Reset / Hint actions. |
| Quiz | Scenario question in serif, answers lettered A–D on keycaps, feedback explaining why. |
| Folding panels | Files, History and Terminal share one look: a 32px header (chevron, name in `caption`, a short summary in `label-mono-small`, and on History and Terminal an "only this" button; Files has none). Clicking the header folds the panel. "Only this" is a toggle: it remembers the layout (folded panels and the History / Terminal split), opens only that panel and shows pressed with the label "Show all panels"; pressed again it brings back exactly that layout. It never changes the saved terminal height. Folding a panel by hand ends the expanded state. |
| Files panel | One fixed, comfortable height; it never stretches. Three cards (Working tree, Staging area, Repository), each 104px tall; the three cards and arrows span about 80% of the panel width, centered (the cards share it equally and grow with the panel, at least 6rem each; on a narrow panel they take the full width), with `space-6` between the panel header and the cards and between the cards and the caption bar below; joined by drawn arrows labeled "add" and "commit" (the full command on hover); the arrow lights up when its command runs. Each card: a small drawn icon, its name, a count. Files as small chips with long names ending in "…". Repository lists its total and the newest four commits. Under the cards, the caption bar explains the last command: a hairline above, `space-2` padding, "Last" in `label-mono-small` and the sentence in `label-small` `ink-muted` (no italic). |
| History panel | Drawn as described under Git's three areas: small stations, metro-turn branches, short hashes, HEAD as plain text. |
| Hover cards | Glossary, command and lesson links show a card after a 400ms pause every time, also when moving straight from one link to the next, and close 100ms after the pointer leaves. Keyboard focus opens them too, the pointer can move onto the card without it closing, and Esc closes it (without leaving Reading mode). The same holds for the course line and history station tooltips. A click opens the page; Back returns. |
| Command index | One row per group with a hairline between rows: the group name in a fixed 8rem left column (`caption`), its commands in `code` wrapping inside the right column, never under the group name. |
| Terminal | Retro-modern window as described under Color. |
| Notes | "Careful" with a 2px `warning` rule; "New vs. old" as two side-by-side cells. |

**Numbers.** Progress counts read "3 of 73" in sentences and headers; the short "3 / 73" form is only for tight spots such as the side panel's group labels. One format per screen.

## Accessibility

- Text at least 4.5:1, marks and borders at least 3:1, in both themes.
- 2px `primary` focus ring on every interactive element.
- Status never by color alone: file states, challenge and quiz results are always words too.
- Content that appears on hover also appears on focus, can be hovered, and closes with Esc.
- Full keyboard use; F6 moves focus out of the terminal. Esc goes to the shell, because programs like Vim need it.
- Reduce motion turns off visualizer animation and the cursor blink.

## Website

The website (`apps/web`) uses the same tokens, fonts and colors as the app. A landing page needs more air and larger type, so it adds a few website-only tokens and rules. Inside the app, nothing here applies.

All tokens stay in one `tokens.json`. Website-only tokens and text groups carry `"scope": "website"`: `pnpm tokens` writes them into the website's `tokens.css` and leaves them out of the app's. Shared tokens (colors, fonts, spacing, the app's type) reach both, so the web course pages later look like the app.

| Topic | Website rule |
|---|---|
| Type | Headings use the `display-*` styles: `display-hero` for the hero and the closing prompt, `display-section` for section headings, `display-number` for the big course numbers, `display-statement` (serif) for the one statement. They shrink on small screens to about 60% of their size |
| Corners | `radius-control` (12px) for buttons, tabs and small cards; `radius-card` (20px) for cards; `radius-band` (32px) for the dark bands and the hero scene |
| Buttons | The keycap: `radius-control`, the 3px `primary-edge` bottom edge, 16px `button` weight. Main action is `primary` (ink in light, yellow in dark and on dark bands); the second action is a 1px outline. Hover only deepens the color; pressing pushes the key down 2px. No lift, no shadow. A download button shows the visitor's system logo |
| Draft to inked | The website's motif: a card starts with a dashed `border-strong` outline (a draft) and turns solid `ink` when you point at it, the way a change goes into Git |
| Highlight | Light theme: the marker stroke under the word. Dark theme: a solid `highlight` block with `on-highlight` text, since light text on yellow is hard to read |
| Bands | Sections alternate between the page and dark bands (`terminal-bg`) or ink bands (`primary` in light), inset 12px from the window edge |
| Shadows | `shadow-card` for a card that lifts on hover and for the Mac chooser; `shadow-window` for the hero terminal and the challenge card |
| Motion | Same durations and ease-out. Scroll-linked effects (the statement's words inking in) only where the browser supports them; with reduce motion everything is shown finished |
| Plain px values | Spacing, widths, controls, type and corners always use tokens. Plain px is allowed only for: hairline and dashed borders (1px, 1.5px), the focus outline, keycap edges and press offsets, glows, screen-width breakpoints in `@media` (CSS variables don't work there), and the fixed size of one drawn part (window dots, checkboxes, station dots, a table's number column, the toy terminal's height). The app follows the same rule |

## Do and don't

| Do | Don't |
|---|---|
| Keep the interface neutral; let the visualizer carry meaning | Add orange, purple or any brand color to backgrounds or buttons |
| Use yellow only as a highlighter behind dark text | Put yellow text on white |
| Set headings and anything technical in mono | Set paragraphs in mono |
| Use serif for lesson reading | Use the serif for buttons or labels |
| Keep panels flat with hairlines and small radii | Add card shadows, pill buttons, gradients or colored left-border cards |
| Write labels in sentence case | Uppercase labels with wide letter spacing |
| Show status with stations, words and the soft marker | Use ✓, ✗ or → as status marks |
| Call HEAD just HEAD | Write "you" in labels |
| Let the student fold, open and hide things | Fold or hide anything automatically |

## Quick start: CSS custom properties

```css
:root {
  /* Interface */
  --canvas: #fafafa; --surface: #ffffff; --surface-sunken: #f2f2f0;
  --border: #e4e4e0; --border-strong: #8f8f99;
  --ink: #303055; --ink-muted: #5a5a6e; --ink-faint: #6e6e80;
  --primary: #303055; --primary-edge: #16162e; --on-primary: #ffffff;
  --highlight: #faff69; --on-highlight: #1a1a1a; --highlight-soft: #f2f58a; --link: #3b61b0;
  --success: #2f8f3a; --warning: #9a6a00; --danger: #b42318;
  /* Git areas */
  --git-working: #8f8f99; --git-staging: #faff69; --git-staging-wash: #fdffd6; --git-staging-edge: #6f7200;
  --git-repository: #303055; --on-git-repository: #ffffff;
  --git-branch: #303055; --git-branch-alt: #8f8f99; --git-remote: #6e6e80;
  /* Terminal */
  --terminal-bg: #141412; --terminal-chrome: #232320; --terminal-ink: #f1f0e4; --terminal-muted: #8f8e82;
  --terminal-prompt: #faff69; --terminal-glow: rgba(250, 255, 105, 0.28);
  --terminal-green: #7fdc8a; --terminal-red: #ff8a7a;
  --terminal-snippet: #262624; --terminal-hash: #d9d36a;
  /* Type */
  --font-mono: "JetBrains Mono", Consolas, monospace;
  --font-serif: "Source Serif 4", Georgia, serif;
  --font-sans: "IBM Plex Sans", system-ui, sans-serif;
  /* Shape and motion */
  --radius-small: 3px; --radius-medium: 5px; --radius-large: 8px;
  --duration-fast: 120ms; --duration-base: 200ms; --duration-visual: 320ms;
}

[data-theme="dark"] {
  --canvas: #1c1c1e; --surface: #242426; --surface-sunken: #161618;
  --border: #333336; --border-strong: #77756f;
  --ink: #d6d3cb; --ink-muted: #a19e96; --ink-faint: #8f8c86;
  --primary: #faff69; --primary-edge: #b8bc2e; --on-primary: #1c1c1e;
  --on-highlight: #121212; --highlight-soft: #4b4c1c; --link: #9fb4ff;
  --success: #5cc46a; --warning: #e0b84a; --danger: #f06a5f;
  --git-working: #7a7a7a; --git-staging-wash: #24250f; --git-staging-edge: #c9cc3f;
  --git-repository: #d6d3cb; --on-git-repository: #1c1c1e;
  --git-branch: #d6d3cb; --git-branch-alt: #7a7a7a; --git-remote: #a3a3a3;
  --terminal-bg: #0b0b0a; --terminal-chrome: #181816;
}
```
