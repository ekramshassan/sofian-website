# Sofian Kandil website

Bilingual one-page portfolio for Sofian Kandil, Marketing Manager. Plain HTML, CSS and JavaScript: no build step, no dependencies, no secrets.

**Status: draft, not launched.** See "Before launch".

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Arabic page (right to left) |
| `en/index.html` | English page |
| `assets/css/style.css` | All styling. Colours and fonts are the variables at the top |
| `assets/js/main.js` | Menu and scroll motion. The page is complete without it |
| `assets/fonts/` | Alexandria and IBM Plex Sans Arabic, with their open licences |
| `assets/img/work/` | One rendered still life per project (illustrations, not client campaign material) |
| `assets/img/logos/` | Client logos cut out from the supplied JPEGs in one white and grey treatment |
| `assets/img/sofian-hero.webp`, `sofian-chess.webp`, `sofian-seat.webp`, `sofian-suit.webp` | Sofian cut out from the supplied photos: first screen, How I work, What I bring, and the logo section. Tone matched, with floor and contact shadows inside the file; in the first screen the papers run on to the outer edge of the screen, built from the photo's own papers; the sweater photo is a plain cut-out with its light in CSS; the chess photo runs edge to edge behind How I work with a dark blue grade, and turns with the other portraits on the Arabic page. Features are never changed; edits are light and colour only |
| `assets/img/logo.svg`, `favicon.svg` | Sofian's wordmark, traced from the supplied image, and its last letter as the tab icon. The header holds the same wordmark inline |
| `assets/img/share.jpg` | Preview image shown when the link is shared. Its address in both pages is absolute: change it with the domain |

## Run locally

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. The English page is at `/en/`.

## Edit content

Text lives directly in the two HTML files. Change both when a fact changes.

- **Portraits:** `sofian-hero`, `sofian-chess`, `sofian-suit` and `sofian-seat` in `assets/img/`. To replace one, export a cut-out WebP with a transparent background under the same name and update `width` and `height` in both pages.
- **Contact details:** search for `CONTACT`. WhatsApp, email and LinkedIn are live links, and the city is plain text. Change the link, its label and its text together, in both pages.
- **Numbers (all 0 for now):** search for `NUMBERS` for the numbers section, and for `NUMBER` for the large result on each project card. Change the 0 and the caption beside it, in both pages. Letters and signs work too, such as `+20` or `250K`.
- **Projects:** each one is an `<article class="case">`. To add a screenshot, put a WebP about 1200 pixels wide in `assets/img/work/` and change the file name under the `SCREENSHOT` comment.
- **Logos:** each one is an `<li>` in one of the two `.col` lists. Use a transparent WebP in white and grey.
- **Brand names:** the running names are the two `.lane` lists.

All paths are relative, so the site works at a GitHub Pages project address and on a custom domain.

## Motion

- **Rings:** one family of thin concentric rounded rectangles, drawn on canvas in `main.js`. They sit in the hero and faintly behind the logos. `ink` sets how strong they are in each place.
- **How I work:** the photo stays still while the five steps change and a ring of words turns with the scroll.
- **Logos:** two columns move in opposite directions as the visitor scrolls.
- **Selected work:** the section holds still while scrolling moves the project cards sideways.
- **Numbers:** the dotted lines draw as each row comes into view.
- **Name:** the name at the foot of the page is written by squares: two squares swap and part, then each letter starts as one square and stretches into its strokes. `LETTERS` in `main.js` holds the order.

Visitors who turn off motion on their device, whose screen is too short, or who have no JavaScript get a complete static version.

## Before launch

- [x] Portraits added
- [x] Contact details added
- [ ] Better source files for the Hedef and VIP Football Club logos, if available
- [ ] Name behind `calligraphy.webp` confirmed and added to its `alt` text
- [ ] Spelling settled: Chef Ahmed Abdo or Abdou, Khotwa or Khutwa
- [x] Arabic spelling of the client's name settled by the logo
- [ ] Brand names confirmed
- [ ] Every 0 in the numbers section and on the project cards replaced with a real figure the client can support, or the row removed
- [ ] Client approval of the content
- [ ] `<meta name="robots" content="noindex">` removed from both pages
- [ ] Canonical and `hreflang` tags added, and the share image address updated, once the final address is known

## Deploy to GitHub Pages

1. Merge the approved version into `main`.
2. In the repository, open Settings, then Pages.
3. Choose "Deploy from a branch", then `main` and `/ (root)`.
