# Nissi Foundation website

Homepage for Nissi Foundation, the umbrella of Nissi Medical Outreach. Plain HTML, CSS and JavaScript, ready to move into Django templates and static files.

## View it

    python3 -m http.server 8000

Then open http://localhost:8000

## Files

- `index.html`: the page, including the village drawings as inline SVG
- `css/site.css`: design tokens at the top, then one block per section
- `js/site.js`: giving panel, phone menu, the walk through the village and scroll motion
- `img/`: logo, camp photographs, torn edges and brush strokes. `share.jpg` is the picture shown when the link is shared

## Giving

The form carries the cause, how often, the currency and the amount into the button and the WhatsApp message. Amounts and what each one does are at the top of `js/site.js`.

To take payments online, paste the foundation's own links into the form tag in `index.html`:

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
- Put the full web address in `og:image` in `index.html`, or WhatsApp may not show the picture

## Torn paper and reveals

The torn edges are the `img/paper-*.webp` images. A section with the class `under` waits beneath the one before it and is uncovered as that one scrolls away. In `css/site.css`, `--hold` sets how long it stays once it is fully open.

In `index.html`, `data-drift` and `data-rise` set how far a layer travels, as a share of the screen height: `0` holds it still, and a larger number moves it further. Visitors who ask their device for less motion see the sections one after another, with nothing held or moving.
