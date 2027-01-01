# Nissi Foundation website

Website for Nissi Foundation, the umbrella of Nissi Medical Outreach. Plain HTML, CSS and JavaScript, ready to move into Django templates and static files.

## View it

    python3 -m http.server 8000

Then open http://localhost:8000

## Files

- `index.html`: home. The opening, 6,000+, the photo dome, the way on to the other pages, and the evening invitation to give
- `work.html`: what we do. The three services, specialised care, and water, toilets and homes
- `camps.html`: how a camp day goes, and where camps have been held
- `about.html`: how it began, the team, the partners, and the name
- `give.html`: the giving form and where help is needed
- `volunteer.html`: the jobs, and the form that offers help
- `css/site.css`: design tokens at the top, then one block per section
- `js/site.js`: the giving and volunteer forms, phone menu, photo dome and scroll motion. One file for every page; each block runs only where its section is present
- `js/pages.js`: the move from one page to the next (the motion itself is in `css/site.css`, under "Going from page to page")
- `js/ribbon.js`: the satin heart
- `js/banner.js`: the cloth banner under "Why we are called Nissi"
- `img/`: logo, camp photographs, torn edges and brush strokes. `share.jpg` is the picture shown when the link is shared

## Pages

Each fact is written on one page only. Before adding something, decide which page it belongs to and link to it from the others. The contact details are in the footer, which every page shares.

The header, phone menu and footer are the same in all six files, so change them in all six; in Django they become one base template. `aria-current="page"` marks the page a visitor is on. Each page also has its own title, description and sharing address at the top.

- `open` is the photograph at the top of a page, and `over` is the sheet that laps its foot
- `torn` goes on the last section of a page. It tears that section away from the footer photograph, in the colour set by `--sheet`
- `give.html?cause=clinic` (or `medicine`, `school`, `camp`) opens the form with that cause chosen
- The jobs on the volunteer form are the `picks` list in `volunteer.html`. Each `value` is the wording used in the WhatsApp message
- Nothing scrolls sideways at any screen size. Keep it that way: stack on a phone

## Giving

The form carries the cause, how often, the currency and the amount into the button and the WhatsApp message. Amounts and what each one does are at the top of `js/site.js`.

To take payments online, paste the foundation's own links into the form tag in `give.html`:

    <form id="gift" data-pesapal="https://..." data-worldremit="https://...">

- `data-pesapal`: a Pesapal payment page. Single gifts then go there. The page cannot be told the amount, so the donor is asked to enter it
- `data-worldremit`: a WorldRemit link for people sending from abroad
- While a link is empty its option stays hidden and giving goes through WhatsApp. Monthly gifts always go through WhatsApp

## Before launch

- Confirm the figures, camp list, gift descriptions and contact details
- Mark which focus areas are running and which are planned
- Get written consent for every recognisable patient, and from a parent for each child
- Confirm the right to use the logo
- Add the Pesapal and WorldRemit links (giving opens WhatsApp until then)
- Add full names and roles for the team, and check the spelling of Slyvia
- Add the registration number in the footer
- Replace the Gmail address with one on the foundation's own domain
- Confirm the order of the camp day on `camps.html`

## Colours and fonts

All colours are named at the top of `css/site.css`, and each has one job: deep teal for the weighty moments; white, scrub blue, leaf green and pool teal are the papers; bright lime is only for giving; red is only the thread. Headings are Bricolage Grotesque and everything else is Figtree. The name beside the logo keeps its own lettering, Funnel Display. `share.jpg` has the headline and colours built in, so remake it if either changes.

## Torn paper and reveals

A tear is two halves cut along the same line, so when they are closed they fit exactly. The hero photograph parts from the white page, and the last sheet of every page parts from the footer photograph. The section between them has the class `under`: it waits there and is uncovered as the halves separate. In `css/site.css`, `--hold` sets how long it stays once it is fully open. The paper itself is the `img/paper-*.webp` images; the ones ending in 1 belong with `paper-white`, and the ones ending in 2 with `paper-deep`.

In `index.html`, `data-drift` and `data-rise` set how far a layer travels, as a share of the screen height: `0` holds it still, and a larger number moves it further. Visitors who ask their device for less motion see the sections one after another, with nothing held or moving.

## Water, toilets and homes photos

The photos in `img/homes` are free library photos, not Nissi's own work, and the page says so. Their licences require the names and links under "Photo credits", so keep those for as long as the photos are used. When Nissi's own photo of something is ready, save it over the matching file (4:3), correct its `alt` text and remove its credit. Remove the note as well once every photo is Nissi's. The waste pit card is words on a coloured card because no suitable free photo was found.

### How the other sections change

Torn paper is only used under the home opening and above the footer. In between, each section has its own movement, described beside its rule under "How the other sections change hands" in `css/site.css`. `js/site.js` gives anything marked `data-move` two numbers, `--t` (0 to 1 as it arrives) and `--u` (0 to 1 as it leaves), and the CSS turns them into a shape. With motion off or no JavaScript, every section is simply in place.

### Light through the page

The home page ends at dusk. A `place` is a photograph that fills the screen and stays still while words and cards pass over it (`over-place` holds the words and carries the shade that keeps them readable). `data-through` gives a section `--p`, 0 to 1 as the visitor moves through it: it brings the dusk on and lights the marks beside 459.

`img/people-459.svg` has exactly 459 marks, one for each person at the Gingo Village camp. If that figure is ever corrected, the picture must be redrawn to match.

### Wall, heart and banner

`img/wall.webp` is the plaster behind the white sections. It passes at two thirds of the page's speed; change `.66` in `js/site.js` to make it slower or faster.

The heart is original artwork, drawn live by `js/ribbon.js`: a satin ribbon that curls up as the visitor scrolls. `img/heart.webp` marks where it comes to rest and is shown when a device cannot draw it.

The banner under "Why we are called Nissi" is drawn by `js/banner.js`. It is the red thread grown into a cloth: it unrolls with the scroll, sways, and settles within a few seconds. The verse is read from the page and printed into the cloth, so edit it in `about.html` as ordinary text. The two reds are in `mix(vec3(...` in the script. `img/banner.webp` is the plain cloth, shown when motion is off or the device cannot draw it; remake it if the colour changes.

### Footer

The schoolgirls' photograph is behind the whole footer. On `about.html` the red banner is the sheet that tears away from it: the cloth runs down into the torn strip and is cut by `img/paper-mask-2.webp`, with the white core showing along the edge. The photograph then rolls slowly from the tent down to their faces while the words come up over it. `23%` in the `.roll img` rule is how far it travels; the shade that keeps the words readable is `.foot-sheet::before`.

### Photographs

Photographs have no border and no tilt: softly rounded corners (`--soft`), or straight off the edge of the page. None is shown larger than its own pixels on a screen up to 1920 wide. Before replacing one, check the new file is at least as large as the `width` and `height` written beside it in the page.

### Giving

Each cause has its own photograph, `img/gift-camp.webp`, `gift-clinic`, `gift-medicine` and `gift-school`, each with a smaller `-900` copy for phones. They sit in the `view` block in the same order as the choices, and choosing a cause brings its photograph up. To add a cause, add a photograph, a choice, one more line to the `.giving:has(` rule in `css/site.css`, and its words under `CAUSES` in `js/site.js`. The clinic photograph shows a camp, because the Mukono clinic is not built yet.

## Photo dome

The dome's photos are in `img/dome`: a small one (480 by 360) for the dome, and a `-large` one that opens when it is tapped. Each photo is one line in the `prints` list in `index.html`. Its `alt` text is also the caption people read, so change it there. The first nine make the outer arch and the rest the inner one; if that split changes, update the numbers beside `wheel(` in `js/site.js`. Without JavaScript the photos show as a simple wall.

The four notes around the pile are the `notes` list in `index.html`. Keep each to a short bold fact and one line under it. Phones show only the first two, so put the strongest facts first.
