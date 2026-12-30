# Sofian Kandil website

Bilingual portfolio for Sofian Kandil, Marketing Manager: one main page and four case study pages. Plain HTML, CSS and JavaScript: no build step, no dependencies, no secrets.

**Status: live and open to search engines since 28 December 2026.**

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Arabic page (right to left) |
| `en/index.html` | English page |
| `sitemap.xml` | The ten public pages for search engines, each beside its twin in the other language |
| `cases/`, `en/cases/` | One page for each of the three featured case studies and the short strategy example, in both languages |
| `assets/css/style.css` | All styling. Colours and fonts are the variables at the top |
| `assets/js/main.js` | Menu and scroll motion. The page is complete without it |
| `assets/js/case.js` | The small-screen menu of the case study pages |
| `assets/fonts/` | Alexandria and IBM Plex Sans Arabic, with their open licences |
| `assets/img/work/` | One rendered still life per project (illustrations, not client campaign material) |
| `assets/img/logos/` | Client logos cut out from the supplied JPEGs and the client's portfolio in one white and grey treatment |
| `assets/img/sofian-hero.webp`, `sofian-chess.webp`, `sofian-seat.webp`, `sofian-suit.webp` | Sofian cut out from the supplied photos: first screen, From Objective to Impact, What I Bring, and the contact section, where the suit photo (jacket and trousers recoloured navy at the client's request, 29 Dec 2026) stands on a royal panel (`.greet`) and is mirrored on the English page so he faces the words. The seated photo is the client's supplied cut-out as delivered (face corrected by the client, 28 Dec 2026), with the hair brought to his real cut at the client's request (calm curls on top, short sides, 29 Dec 2026), placed on the page's canvas (1062×1597, 6 px in and 15 px down); it fades into the page black at the bottom through `--melt` on `.seat img` in `style.css`. The squares behind and in front of it are `<i>` elements inside `.seat`, placed with `--x`, `--y` and `--s` on a six-column grid; the others are tone matched, with floor and contact shadows inside the file; the first screen shows the client's approved cut-out exactly as supplied; the sweater photo carries its own quiet floor light; the chess photo, as the client supplied it with one patch on the forehead evened out, runs edge to edge behind From Objective to Impact, and turns with the other portraits on the Arabic page. The skin in the other portraits is brought to one tone, by colour and light only. Features are never changed; edits are light and colour only |
| `assets/img/sofian-plane.webp`, `-thumb`, `-shade`, `-hand` | Used only for the instant the hand lets go: the paper airplane of the hero photo, the thumb that lies over it, the shadows between them, and the hand once the airplane has left. The fingertip the airplane hid is the real one, from the client's first photo of the same pose. All four share one box on the photo |
| `assets/img/sofian-now.webp`, `sofian-now-640.webp` | The front-facing portrait on the current role in Career Path, graded to a cool navy. Colour and light only, the face is as photographed. The grid, the squares, the dark fade and the words are CSS and HTML, not part of the picture |
| `assets/campaigns/` | One real frame per campaign for Selected Campaigns, 4:5, in full size and 480 pixels wide. Taken from the public campaign films, cropped and lightly sharpened, nothing added or redrawn |
| `assets/reels/` | Covers for the videos under Selected Campaigns, 4:5, 640 and 320 pixels wide. One frame each from the brands' own public posts, cropped only; no child's photo or name in them |
| `assets/events/` | Real photos from Sofian's own LinkedIn posts, and two photos and one short video (`training-video.mp4`, 67 s, with its poster) of the training that he supplied, for Events & Professional Engagements, in full size, 960 and 480 pixels wide. Cropped, one light tone step for the whole frame, and phone-mirrored selfies turned back so badges read correctly. Faces are never edited |
| `assets/chess/` | Three real photos from Sofian's own LinkedIn posts. No longer shown: the page keeps one chess picture, the portrait in From Objective to Impact. Kept here so they can come back |
| `assets/chess/move/` | The knight's steps, rendered for this site from its own 3D model. To change them, render all the frames again with the same names |
| `assets/work/` | Client content samples (Edmonton Soccer Academy, Bosla Production, HEDEF, SMART-IT, Prinkhouse, Chef Ahmed Abdou, and Divisions Lab, whose pictures are the agency's own content and are credited that way), cut from the supplied captures and from the brands' public Facebook posts. Nothing redrawn, recoloured or enlarged. A page admin's name, a chat button and video stills of children are left out |
| `assets/img/logo.svg`, `favicon.svg` | Sofian's wordmark, traced from the supplied image, and its last letter as the tab icon. The header holds the same wordmark inline |
| `assets/img/share.jpg` | Preview image shown when the link is shared. Its address in both pages is absolute: change it with the domain |

## Smaller copies of pictures

Files ending in `-half`, `-480`, `-640`, `-720`, `-960` and `-1248` are smaller copies of the picture beside them. The pages offer both in `srcset` and the browser takes the one that fits the screen. When a picture is replaced, make its smaller copies again too, or phones keep showing the old one.

## After changing style.css, main.js or case.js

Every page asks for these files with a version taken from the file's content (`style.css?v=…`), so visitors never get a new page with an old stylesheet. After any change to one of them, run this from the repository root and commit the pages with it:

```sh
for f in css/style.css js/main.js js/case.js; do
  v=$(sha256sum "assets/$f" | cut -c1-10)
  sed -i -E "s#(assets/$f)(\?v=[0-9a-f]+)?\"#\1?v=$v\"#" index.html en/index.html cases/*.html en/cases/*.html
done
```

## Run locally

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. The English page is at `/en/`.

## Edit content

Text lives directly in the HTML files. Change both languages when a fact changes, and the featured case study both on the main page and on its own page.

Order of the main page since 30 December 2026, approved by the client: hero, What I Do (`#do`), How I Work (`#how`), projects (`#work`), About Me (`#about`), contact (`#contact`). What I Do stays right after the hero, because the paper airplane goes down between its title and the line beside it and then passes behind the four panels (`clear()` in `main.js`).

- **What I Do:** four `<li class="axis">`, each with a mark drawn from squares (a target, rows of tasks, two sides that meet, rising results).
- **How I Work:** five `<li>` in `.flow` on one line under the photo and the title. On wide screens the section is pinned and the scroll moves the pointer `.line>i` from the first point to the last and back (`trace()` in `main.js`); on upright screens the line runs downwards.
- **Projects:** three `<article class="proj">` with challenge, role, steps and documented results, each linked to its page in `cases/`: keep the figures the same in both places. The eight under them (`.more`) show a picture and Sofian's role only, since no challenge or result is documented; seven open their gallery in the viewer, Dr. Manal Khedr opens her case page.
- **About Me:** Sofian's own wording, Marketing Manager at Bosla Group. No other brand names here, at his request.

**Sections taken off the page, kept to come back:** numbers, logo wall, selected campaigns and videos, career path, strategy, chess, tools, training and events, promises, client words. Their pictures stay in `assets/`, their styles in `style.css` and their code in `main.js` (each part runs only where its section exists). Their HTML is in `index.html` and `en/index.html` of commit `4dcd5fd`. The notes below about those sections apply when one returns.

- **Portraits:** `sofian-hero`, `sofian-chess`, `sofian-suit` and `sofian-seat` in `assets/img/`. To replace one, export a cut-out WebP with a transparent background under the same name and update `width` and `height` in both pages. The hero photo also has its airplane layers, see Motion. In the hero photo the trousers were cut again along their true edge, and the papers were given depth on request: sharp under the foot, a touch soft and darker in front, blurred and dark at the back. Three loose sheets, taken from the client's own photos, join the piles into one scatter; the rest is the approved photo as supplied.
- **Contact details:** search for `CONTACT`. WhatsApp (one number only, `https://wa.me/201125979502`), LinkedIn and email are rows showing a one-colour mark (`MARK`, from Bootstrap Icons, MIT licence), the name and an arrow. The number and the addresses are never shown as text, at the client's request, and neither is a location. Change the links in both pages, and the main button with them.
- **Numbers:** search for `NUMBERS` for the numbers section, which holds real figures only: brands, years since 2019, the number of case studies, and three figures from the international student campaign (keep them the same as in that case study). Raise the years and the case study count by hand. A project card shows a large result only where one is documented: add it to `RESULT` in the generator (or, by hand, a `<p class="figure">` at the end of the card's `.label`). Without one there is no figure and no label, never a zero. Change a figure and the caption beside it in both pages. Letters and signs work too, such as `+20` or `250K`. The figures in the numbers section count up once when they are first seen; `main.js` reads each figure from the page, so there is nothing else to change. With reduced motion, or without JavaScript, the final figure shows at once.
- **Featured case studies:** search for `CASES`. Three `<article class="feat">` on the main page, each opening its page in `cases/`. The rows of a page are challenge, objective, decision, role, execution, deliverables or results, evidence and scope. Leave out a row the client has not confirmed: the student campaign has no period, budget or return for that reason, and Dr. Manal Khedr states deliverables only. Art Gate shows one figure per campaign row, never added together, and no budget; El Harefa shows one period of page results, not growth. The short strategy example under the three is `.feat-brief`. Two or three samples at most, with the line that the graphic design is not Sofian's work. No phone numbers of clients in the pictures.
- **Selected projects:** search for `PROJECTS`. Seven projects in the row; the counter's total is written by hand. Each one is an `<article class="case">`: a wall of work (`.hang`) with its label underneath. The order is set by hand (the chef, then Bosla, then the rest). Projects with real pictures carry `data-gallery`; the pieces hang at one height, whole, and open in the viewer. To give a project its pictures, put them in `assets/work/`, replace its `.cover` illustration with `<a class="pic">` links, and set `--rs` to the sum of their width/height ratios and `--gaps` to the pictures minus one. Strategy is left out where the source gives none.
- **Student campaign figures:** three panels (`.sums`) hold the figures, on the main page and on the study's page, and the squares under them count (720, 1 and 9), so redraw the squares if a figure changes. The client's name, the spend and the profit are left out on purpose.
- **HEDEF case study:** built from the three designs supplied for it. The aim and the messages are what the designs say, and the role is the one confirmed for its campaign. It has no `NUMBER` because no result was given.
- **Campaigns:** search for `CAMPAIGNS`. Each one is a card (`<li class="ad">`) and a `<dialog>` near the end of the page, joined by `data-ad`. To change a picture, replace both files in `assets/campaigns/` (4:5, for example 1080 x 1350 and 480 x 600). `data-film` holds the public Facebook address of the film; `tall` or `wide` beside `ad-shot` is its shape. The role row (Marketing Manager: strategy and media buying) is confirmed for all three. Add a result only once the client confirms it, as one more `<div><dt><dd>` row, in both pages.
- **Videos:** search for `REELS`. Each one is an `<li class="clip">` with a cover, the sector, Sofian's documented role and a plain link to the brand's own post in a new tab. Nothing plays or loads on the page. Add a video only when its public link and his role are both confirmed, and never credit him with filming, editing or design. Keep it to three at most. A video that shows a child waits for the family's consent.
- **Events:** search for `EVENTS`. Each one is an `<li class="event">` with its photos (`<a class="shot">`), words and LinkedIn link. To add one, copy a whole `<li>` in both pages and put its WebP files in `assets/events/`: the viewer picks up the photos by itself, and shows each one's `alt` as its caption. A video is a link to the `.mp4` with `data-film` holding its poster: it opens in the same viewer with controls, never starts by itself, and loads only when played. The badge on the cover (`.shots`) counts the other pieces (+2), with a play mark when one is a video. Only videos of the event itself, without music. The training (`lead`: Sofian teaching the use of Claude) takes two columns beside the TOT certificate (`paper`), which is a course he took himself: keep the two apart. Every card shows one cover; the rest carry `hidden` and open in the viewer. Describe attendance as attendance: no speaker, organiser or partner role unless the source says so.
- **Strategy in Action:** search for `STRATEGY`. One file with four pages: each title (`.tab`) opens the page after it (`.page`). On small screens the pages open in place, and without JavaScript all four show. The pages show the working method only. Keep client names, competitor names, figures and findings out unless the client confirms them in writing. In Arabic each stretched name is written twice: `.kash` is the drawn one (kashida, hidden from screen readers) and `.plain` the real word, so change both. The number of strokes is set so that the names on a page end on one line.
- **Career:** search for `CAREER`. The current role is a portrait card (`.now`) with the company under the title and the start date Sofian confirmed (June 2025, at the same time as Divisions Lab); the list `.path` opens with the same role (`.top`, hidden on phones, where the card stands right above it), then the earlier jobs from Sofian's CV, newest first, and the qualification closes the list.
- **Leadership:** search for `LEADERSHIP`. Documented responsibilities only, each with the job or project it comes from. No team size, budget or KPI until the client confirms them.
- **Tools:** search for `TOOLS`. Only tools proven by the work or by Sofian's own posts. Each name carries its maker's mark in the maker's own colour (the client's choice), from [Simple Icons](https://simpleicons.org) (CC0); Ads Manager and Business Suite share the Meta mark. The marks name the tools he uses and must never read as a partnership. Add another once the client confirms it.
- **What to expect:** search for `EXPECT`. Three promises in the first person along a line on a calm deep blue panel (`.vow`): the line fills with the scroll, each promise lights when it is reached (`walk` in `main.js`), and a small faint signature is written in the last corner (`.autograph`; designed for the site, not Sofian’s real signature; English on both pages; it uses outlines of Mrs Saint Delafield, SIL Open Font License). They are not client feedback, so no quote marks, client names or response times here. Client feedback goes in a section of its own, only as the client wrote or confirmed it.
- **Strategic mindset:** search for `MINDSET`. Label, headline, one paragraph and four capabilities under a rendered chessboard. The four blue squares stand over the four capabilities and lie a real knight's move apart, so keep four; each title is two `<span>` lines on purpose. The text claims no titles, rankings, certificates or results; add one only once the client confirms it.
- **Client words:** search for `SAID`. Real quotes only, copied letter by letter from where the person published or confirmed them. A published one carries a link to the original; a confirmed one has no link. A client who keeps name and picture private gets a card with a plain neutral figure (`.veil`), the label “Client — Name withheld” / «عميل — الاسم غير معلن» (`.withheld`) and, if known, the client’s field; never show a real or invented person there. A translation carries its label and the original beside it. Copy an `<li>` in both pages to add one: the cards tilt, change colour and overlap by themselves, straighten under the mouse (on touch screens: in the middle of the screen), and a card on its own gets a blue sheet behind it. The round picture goes in `assets/img/people/` (240 x 240; the chef's is the portrait from his own logo). Show stars only if the person gave a star rating at the source.
- **Content samples:** each group is a `data-gallery` block with its pictures (`<a class="pic">`) and a `.credit` line; the viewer picks them up by itself. `--r` is the picture's width divided by its height, so a row stands equal in height with nothing cropped. The credit line says that the role was not graphic design: keep it.
- **Capabilities:** each one is an `<li>` with a heading and one description in the `.ledger` list, in both pages. The numbers 01 to 06 come from the order of the list, so moving a row renumbers it.
- **Logos:** each one is an `<li>` in the `.wall` list, once. `--w` sets its width in the tile so all logos look equally strong. Use a transparent WebP in white and grey.
- **Brand names:** the running `.lane` line holds only the brands that have no logo file yet. When a logo arrives, add it to `.wall` and remove the name here.
- **CV:** `assets/cv/sofian-kandil-cv-ar.pdf` and `assets/cv/sofian-kandil-cv-en.pdf`. The links are under the hero buttons (`.cv-link`), in the contact section and at the foot of every case page, each in the language of its page. To update the CV, replace a file under the same name, always both languages.

All paths are relative, so the site works at a GitHub Pages project address and on a custom domain.

## Motion

- **Rings:** one family of thin concentric rounded rectangles behind the first screen and, fainter, behind the logos, drawn on canvas in `main.js`. They open outwards and turn with the scroll; they are drawn only while they are on screen; `ink` sets how strong they are, `flow` and `turn` how far they move. With reduced motion they stand still.
- **Paper airplane:** a folded 3D sheet, drawn on one small canvas, follows the approved reference: it leaves Sofian's hand with the scroll, swells towards the reader, turns over, passes behind the logos, then travels from section to section to the end of the page. It is one airplane on one curve, tied to the scroll, and it flies back the same way. `FLIGHT` in `main.js` holds the approved moments (time, place, size, roll, tilt) and `PAPER` the folds and their beige; change nothing there without a new approval. `layRoute()` fits the places to the page, so each language and screen gets the same flight at its own size. On phones and upright tablets (up to 860px) the same moments use a path of their own, `SLIM`, in shares of the screen: smaller, across the whole width, over a longer scroll, pinned to the screen and with a top speed (`chase()`), so a quick flick does not rush or shake it. At rest the approved photo shows untouched; `HELD` is the pose that covers the airplane of the photo during the exchange. With reduced motion or no JavaScript it stays in his hand. `journey()` lays the rest of the way: it crosses in the empty band above each section title and comes down in the margin, so it keeps off the words; once out from behind them the airplane eases to 40% strength (`CALM`), so it does not pull the eye off the figures; at the foot it shrinks into the blue dot of the noon in his name, which swells a little and closes (`landing()`); from the logos on, the layer lies under the content (`.flight.under`), except beside the photo of the five steps. A new section with an `h2` joins the route by itself. If the hero photo is replaced, the four `sofian-plane` files, `HELD` and the cut in `.aloft .whole` must be made again.
- **From Objective to Impact:** the photo stays still while the five stages change and a ring of words turns with the scroll. The current stage is blue on the ring and in the labels; the labels show progress and jump to a stage. One title leaves before the next arrives, so two are never on screen together. `.motion .method{height}` sets how long the section holds. The stage names stand in three places that must match: the `.steps` titles, the `.bars` labels and, in English on both pages, the `.orbit` words. The title and the ring sit side by side in `.mid`, centred on one line, and the stage is centred inside the ring (`.round`); its type is sized from the ring's width. On upright screens (phones, tablets held tall) the title stands right above the stage, under his face. With reduced motion the five stages are a plain list.
- **Logos:** neighbouring columns drift slightly against each other as the page scrolls.
- **Case studies:** the row scrolls sideways by touch, trackpad, keyboard or the two arrows. The page never locks.
- **Campaigns:** details open in the browser's own `<dialog>` with a short fade. Facebook's official player loads only after the play button is pressed, and closing removes it. Without JavaScript a card links straight to the original post.
- **Events:** the photos stay slightly dimmed, with every detail readable, and light up under the mouse or the keyboard; on touch screens the ones at the middle of the screen light up. `--dark` in `style.css` sets how dim they are. A photo or video opens in a full-screen viewer that moves by swipe, arrows or the keyboard, and closes with Escape; moving on or closing pauses the video. Nothing plays by itself. Without JavaScript the photo opens as a file. The content samples use the same viewer.
- **Strategic mindset:** the words rise in once, and a carved knight steps along the four blue squares as the board passes up the screen (`play` in `main.js`). It is a film of 99 pictures, `assets/chess/move/0.webp` to `98.webp`, loaded only when the board is near; the scroll says how far it may go, forwards or back. Only the few pictures around the current one are unpacked at a time, ahead of the move, which keeps scrolling smooth. On phones the picture follows the knight. With reduced motion or no JavaScript the last picture stands still.
- **Numbers:** the dotted lines draw as each row comes into view.
- **Menu:** the header links to the five sections after the hero, on the case pages too. On wide screens the round button stands for Contact, so the Contact link shows only in the small-screen menu. The title of Client words stays beside its cards while they scroll, so its link always lands on the title.
- **Capabilities:** the portrait stays beside the list while it scrolls on wide screens.
- **Name:** the name at the foot of the page is written by squares: two squares swap and part, then each letter starts as one square and stretches into its strokes. `LETTERS` in `main.js` holds the order.

Visitors who turn off motion on their device, whose screen is too short, or who have no JavaScript get a complete static version.

## Before launch

- [x] Portraits added
- [x] Contact details added
- [ ] Campaign frames approved by the client, or replaced with the original artwork
- [ ] Event photos approved, including the people who appear beside Sofian, and a clean scan of the training certificate in place of the screen photo
- [ ] Role and permission confirmed for the two videos (Prinkhouse, Orvibo)
- [ ] Client permission to show the content samples in `assets/work/`
- [ ] Role, results and client permission confirmed for the three featured case studies
- [x] CV added in both languages (check it whenever the current role changes)
- [ ] Better source files for the Hedef, VIP Football Club, UNIVAL, El-Matba3a, Yosr Fashion and Divisions Lab logos, if available
- [ ] Name behind `calligraphy.webp` confirmed and added to its `alt` text
- [ ] Spelling settled: Khotwa or Khutwa (Chef Ahmed Abdou is settled, as in his logo)
- [x] Arabic spelling of the client's name settled by the logo
- [ ] Brand names confirmed
- [x] Numbers section holds real figures
- [ ] Campaign figures (720, 19.99, 9) confirmed by the client
- [x] No project card shows a 0: the result row is left out until a documented figure exists
- [ ] Client approval of the content, including the three promises in What to Expect from Me
- [x] `noindex` removed from all ten pages, after the clients agreed to their figures and words being shown
- [x] Canonical and `hreflang` tags, structured data on the home pages and `sitemap.xml` added for the current address. If the domain changes, change it in all of them and in the share image
- [ ] `sitemap.xml` submitted in Google Search Console, from the owner's Google account

## Deploy to GitHub Pages

1. Merge the approved version into `main`.
2. In the repository, open Settings, then Pages.
3. Choose "Deploy from a branch", then `main` and `/ (root)`.
