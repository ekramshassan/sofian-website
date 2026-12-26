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
| `assets/img/sofian-hero.webp`, `sofian-chess.webp`, `sofian-seat.webp` | Sofian cut out from the supplied photos: first screen, How I work, and What I bring. Background removed and tone matched; face and body unedited |
| `assets/img/sofian-brands.webp` | Sofian's portrait beside the logos. Cut out from the supplied photo, with the original backdrop kept inside the file as a soft low-opacity layer. Face and clothes are unedited |
| `assets/img/name-*.webp` | The lit name at the foot of the page, wide and tall, in both languages |

## Run locally

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. The English page is at `/en/`.

## Edit content

Text lives directly in the two HTML files. Change both when a fact changes.

- **Portraits:** `sofian-hero`, `sofian-chess`, `sofian-brands` and `sofian-seat` in `assets/img/`. To replace one, export a cut-out WebP with a transparent background under the same name and update `width` and `height` in both pages.
- **Contact details:** search for `CONTACT` and replace each `<dd>` with a real link.
- **Projects:** each one is an `<article class="case">`.
- **Logos:** each one is an `<li>` in one of the two `.col` lists. Use a transparent WebP in white and grey.
- **Brand names:** the running names are the two `.lane` lists.

All paths are relative, so the site works at a GitHub Pages project address and on a custom domain.

## Motion

- **Rings:** one family of thin concentric rounded rectangles, drawn on canvas in `main.js`. They carry on from the hero into the five method steps and sit faintly behind the logos. `ink` sets how strong they are in each place.
- **Logos:** two columns move in opposite directions as the visitor scrolls.
- **Light:** the project images and the name at the foot of the page light up when they come into view.

Visitors who turn off motion on their device, whose screen is too short, or who have no JavaScript get a complete static version.

## Before launch

- [x] Portraits added
- [ ] Contact details added
- [ ] Better source files for the Hedef and VIP Football Club logos, if available
- [ ] Name behind `calligraphy.webp` confirmed and added to its `alt` text
- [ ] Spelling settled: Chef Ahmed Abdo or Abdou, Khotwa or Khutwa
- [ ] Brand names and the Arabic spelling of the client's name confirmed
- [ ] Project outcomes added, only where the client can support them
- [ ] Client approval of the content
- [ ] `<meta name="robots" content="noindex">` removed from both pages
- [ ] Canonical, `hreflang` and social sharing tags added once the final address is known

## Deploy to GitHub Pages

1. Merge the approved version into `main`.
2. In the repository, open Settings, then Pages.
3. Choose "Deploy from a branch", then `main` and `/ (root)`.
