# GitRemastered logo guide

## 1. The logo

**Idea:** a capital G drawn as a Git history line. The bar of the G ends in a commit.

- **Symbol:** an indigo G on a highlighter-yellow square. It is the same drawing in every place.
- **Name:** GitRemastered, capital G and capital R, set in Russo One and converted to shapes (no font needed).

## 2. Which file to use

| Where | File |
|---|---|
| README, website header, docs (light page) | `svg/gitremastered-horizontal.svg` |
| The same, on a dark page | `svg/gitremastered-horizontal-dark.svg` |
| Square or tall spaces (splash screen, sticker) | `svg/gitremastered-stacked.svg`, `-stacked-dark.svg` |
| Symbol alone, 48 px and larger | `svg/gitremastered-icon.svg` |
| Symbol alone, 32 px and smaller | `svg/gitremastered-icon-small.svg` |
| Desktop app icon (Windows) | `app/gitremastered.ico` |
| Desktop app icon (macOS, Linux) | `app/icon-macos-1024.png`, `app/icon-512.png` and smaller |
| Browser tab | `web/favicon.ico`, `web/favicon.svg` |
| Phone home screen, installed web app | `web/apple-touch-icon.png`, `web/icon-*.png`, `web/maskable-*.png` |
| GitHub avatar, any platform that crops to a circle | `social/avatar-512.png` |
| GitHub social preview, link previews | `social/social-preview-light.png`, `-dark.png`, `-yellow.png` |

Every SVG in `svg/` has a PNG copy in `png/` with a transparent background.

The small-size symbol is the same drawing with the G enlarged inside the square and a slightly bigger commit hole, so it stays sharp at 16 px.

## 3. One-colour kits

For places that allow only one colour, or where the yellow square is too loud. In these the G stands alone, with no square.

| Kit | Use on | Files |
|---|---|---|
| Indigo | white and light backgrounds | `*-ink.svg` |
| Black | white and light backgrounds, print, engraving | `*-black.svg` |
| White | black and dark backgrounds | `*-white.svg` |
| Yellow | black and dark backgrounds | `*-yellow.svg` |

Each kit has four files: `gitremastered-mark-…` (G only), `-horizontal-…`, `-stacked-…` and `-name-…` (the word only).

`gitremastered-badge-black.svg` and `-badge-white.svg` are a solid square with the G cut out of it, for stamps and stickers.

## 4. Contrast: what to use on each background

Tested with the WCAG 2 contrast ratio (1 to 21). Every recommended pairing below scores 8 or higher; 7 is the strictest standard level. Full numbers are in `tests/contrast.md` and `tests/contrast-sheet.png`.

| Background | Use | Never use |
|---|---|---|
| White, paper, light grey | Colour, Indigo, Black | White, Yellow, Colour-dark |
| Highlighter yellow | Indigo, Black | Colour (the square disappears), White |
| Indigo, dark grey | Colour-dark, White, Yellow | Colour, Indigo, Black |
| GitHub dark, terminal, black | Colour-dark, White, Yellow | Colour, Indigo, Black |

Inside the colour symbol, the indigo G on the yellow square is 11.7 : 1.

**One known weak spot:** on white and light backgrounds, the edge of the yellow square is faint (about 1.1 : 1), because yellow and white are both very light. The G and the name stay fully readable. Where the square itself must stand out on a light page, use the outlined files, which add an indigo edge: `svg/gitremastered-icon-outlined.svg`, `-horizontal-outlined.svg`, `-stacked-outlined.svg`. Use them at 32 px and larger only.

### README that follows GitHub's light and dark theme

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/gitremastered-horizontal-dark.svg">
  <img src="logo/gitremastered-horizontal.svg" alt="GitRemastered" width="360">
</picture>
```

## 5. Small sizes

Checked pixel by pixel at 16 and 32 px on white, a light tab, a dark tab and black: see `tests/small-size-sheet.png`.

| Version | Recommended minimum |
|---|---|
| Symbol | 16 px (use the small-size files at 32 px and below) |
| Horizontal logo | 120 px wide |
| Stacked logo | 80 px wide |

## 6. Clear space

Keep an empty zone around the logo equal to **one quarter of the square's width** on every side.

## 7. Colour

| Name | HEX | RGB |
|---|---|---|
| Indigo | `#303055` | 48, 48, 85 |
| Highlighter yellow | `#faff69` | 250, 255, 105 |
| Light (name on dark) | `#d6d3cb` | 214, 211, 203 |

CMYK and Pantone values are not set. The yellow is outside what CMYK prints cleanly, so choose a spot colour with a printer before any print job.

## 8. Typeface

Russo One Regular, by Jovanny Lemonad, SIL Open Font License 1.1: free for commercial use, including logos. The logo files do not need the font: the name is already shapes. The font file is not kept in this repository; get it from [Google Fonts](https://fonts.google.com/specimen/Russo+One) if you need it for other headlines.

## 9. Don'ts

- Don't change the capitals: GitRemastered, not gitremastered or GITREMASTERED.
- Don't recolour the symbol, or add shadows, gradients or outlines other than the supplied outlined files.
- Don't stretch, rotate or rearrange the logo.
- Don't put the white or yellow kit on a light background, or the indigo or black kit on a dark one.
- Don't retype the name in another font.

## 10. For developers

- `scripts/build.py` rebuilds every SVG. It needs only Python.
- `scripts/export.py` re-renders the PNG and ICO files. It needs Chrome and the logo-design skill's `render_png.py`.
- `scripts/tests.py` recalculates the contrast table and the two test sheets.
- `web/head-snippet.html` has the `<link>` tags for a website; `web/site.webmanifest` lists the installable icons.

## 11. Not done

- No `.icns` file for macOS: build it from `app/icon-macos-1024.png` with Xcode or `iconutil` on a Mac.
- No print files (PDF, CMYK).
- No trademark search.
- Tested by rendering in Chrome, not on physical phones or in the installed desktop app.
