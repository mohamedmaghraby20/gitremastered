# Landing page: outline and copy (draft 4, for review)

Status: draft 4, 2026-12-05. Every fact comes from `README.md`. Numbers must be updated if the course changes. The full copy lives in the artboard (`project/Landing.dc.html` on the prototype canvas); this file keeps the structure and the decisions.

Primary action: download the desktop app. Second action: the GitHub repository.

## Direction

| | |
|---|---|
| Idea | The page is a Git repository coming to life: a terminal in the hero types a short lesson on its own, and cards start as dashed drafts that ink in when you point at them |
| Look | Rounded and soft (cards 14 to 32 px corners), dark rounded bands between light sections, keycap buttons, the yellow highlighter on one word per heading |
| Motion | One easing curve. Buttons lift on hover and press down on click; dashed cards turn solid and lift; the challenge card straightens; nav links get a highlighter stroke; the closing prompt has a blinking cursor. All off with reduced motion |
| Inspiration (patterns only) | getdesign.md messaging template: nav with links in the middle and actions on the right, centered hero over one big visual of the idea, vertical tabs beside a card, table rows, numbered steps, a dark band with big numbers |

## Sections

| # | Section | Interactive |
|---|---|---|
| 1 | Nav: logo, links in the middle, Star on GitHub and Download on the right | Highlighter on hover |
| 2 | Hero: "Built on the Pro Git book" pill, headline with "properly" highlighted, line, Download for {system} and View on GitHub | Download button matches the visitor's system |
| 3 | Hero visual: dark panel with commit lines across it, a terminal and the three areas with a history map floating on it | Types a lesson on its own, loops; click to take over and type |
| 4 | Statement | Words ink in on scroll |
| 5 | Every lesson, in four moves: Read, Type, Prove, Keep | Rows highlight on hover |
| 6 | What's inside the app: dark band, 6 feature cards, 3 big numbers | Dashed cards turn yellow and lift |
| 7 | Start where you are: tabs for New to Git, Use Git every day, Run a team repository | Tabs switch the card; module rows ink in on hover |
| 8 | Read it once. Then go deeper: dark card with the three lesson layers | Tabs switch the text |
| 9 | Challenges that check themselves: ink band with the tilted checklist | Card straightens on hover |
| 10 | 73 lessons on one line: the course line with rounded turns like the app, and a module table | Point at a row to light its stations; Pro and Book path switch |
| 11 | Built in the open: repository card with Star on GitHub, How to contribute, and the clone commands | Card inks in on hover |
| 12 | What learners say | Hidden at launch |
| 13 | Questions: 8 questions, each opening to its answer | Opens and closes (native `<details>`) |
| 14 | Closing: ❯ git init your-git-skills, Download for {system}, Star on GitHub | Blinking cursor |
| 15 | Footer | |

Cut from draft 3, as asked: Fig. 1 slider, the stats strip, the lesson screenshot, the spec sheet, the FAQ and the release assets list. The FAQ came back on 2026-12-05 for AEO, with new words (below).

## Headlines

1. Learn Git and GitHub properly, from your first commit to running a team repository
2. Every lesson, in four moves
3. What's inside the app, in one window
4. Start where you are
5. Read it once. Then go deeper.
6. Challenges that check themselves
7. 73 lessons on one line, nothing locked
8. Built in the open. Read it, fork it, improve it.
9. ❯ git init your-git-skills

Statement: Most people learn Git by copying commands until something breaks. Here you learn the model underneath, so you know what each command did and can fix it when it goes wrong.

## Decided

1. Privacy: one line in the footer.
2. "What learners say" stays hidden until the user says to turn it on.
3. Download: detect the system and download straight from GitHub Releases (see the spec).
4. Questions (approved 2026-12-05): the words live in `frequentQuestions` in `apps/web/src/lib/site/landing-copy.ts`. The page, the FAQ structured data and `llms.txt` all read that list, so change answers there only, and only to facts the README backs.
