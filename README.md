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
| `assets/fonts/` | Readex Pro and IBM Plex Sans Arabic, with their open licences |
| `assets/img/` | Favicon, and later the portrait and logos |

## Run locally

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. The English page is at `/en/`.

## Edit content

Text lives directly in the two HTML files. Change both when a fact changes.

- **Portrait:** search for `PORTRAIT` in each file and follow the comment. Use a transparent cut-out in WebP.
- **Contact details:** search for `CONTACT` and replace each `<dd>` with a real link.
- **Projects:** each one is an `<article class="brief">`.

All paths are relative, so the site works at a GitHub Pages project address and on a custom domain.

## Motion

One gold line starts tangled and straightens as the visitor scrolls, following Sofian's process from objective to report. Visitors who turn off motion on their device, or whose screen is too short, get a complete static version.

## Before launch

- [ ] Portrait, contact details and approved brand logos added
- [ ] Brand names and the Arabic spelling of the client's name confirmed
- [ ] Project outcomes added, only where the client can support them
- [ ] Client approval of the content
- [ ] `<meta name="robots" content="noindex">` removed from both pages
- [ ] Canonical, `hreflang` and social sharing tags added once the final address is known

## Deploy to GitHub Pages

1. Merge the approved version into `main`.
2. In the repository, open Settings, then Pages.
3. Choose "Deploy from a branch", then `main` and `/ (root)`.
