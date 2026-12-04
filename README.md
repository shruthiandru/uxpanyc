# UXPA NYC website

The new site for UXPA NYC: Home, Mission, Events (with an event page), Join us and Donate.
Plain HTML, CSS and JavaScript with no framework. Every push to `main` deploys it to GitHub Pages.

Designs: the "Final" boards on the Claude design canvas set the layout, colour and type; tweaks made after December 4, 2026 live only in this code.

## Edit content

- Page content lives in `src/pages/`. One file per page; the comment at the top sets its title, address and description.
- The menu, footer and `<head>` are shared and live in `src/partials/`. Edit them once and every page updates.
- Styles: `assets/css/site.css` (tokens at the top: colours, edges, grid size). Behaviour: `assets/js/site.js`.
- Images: `assets/img/`. Use WebP around 1600px wide.

## Build and preview

```sh
python3 build.py                      # writes the site to _site/
python3 -m http.server -d _site 8000  # then open http://localhost:8000
```

`_site/` is generated; don't edit it.

## Deploy

GitHub Actions (`.github/workflows/pages.yml`) builds and publishes on every push to `main`.
One-time setup, if the first run fails at "Configure Pages": repository **Settings → Pages → Build and deployment → Source: GitHub Actions**, then re-run the workflow.

## What's on the page and how it moves

- **Intro**: the converging-squares clip plays once per visit, then white squares clear to reveal the hero. Any click, key or scroll skips it.
- **Hero**: gradient grid; squares light up in the logo colours under the pointer; UXPA NYC scrambles on hover.
- **Hero to punch card**: on scroll the hero folds into the punch card on the dark grid (GSAP ScrollTrigger).
- **Menu**: rounded glass bar that shrinks to a pill while scrolling. Open, it gets the punch-card corner and takes its colours from the page underneath (hero, dark or white).
- **Pixel bands**: between a black and a white section (Home: Donate to 'Where NYC's'; Events: Upcoming to Past; every page into the footer) the next colour takes over square by square as you scroll, with a few squares flashing the logo colours.
- **'Where NYC's'** darkens smoothly to black as Our Team scrolls in, and lightens again on the way back; Our Team stays white.
- **Photos**: blue-tinted everywhere; an event's photo turns full colour while you point at that event.
- **Events page**: the open event becomes the punch card. Hover on desktop, tap on phones.
- **Event page**: sticky date and Buy tickets on desktop; a ticket bar slides up on phones.
- **Reduced motion**: with the system setting on, there is no intro, no fold, no scramble and no smooth scrolling. Everything is still there, just still.

## Still to fill in before launch

Search the code for `[` and `#todo-` to find every placeholder.

- Links: tickets, donate, join, renew, volunteer, mentor and mentee forms, sponsor contact, directions (`#todo-…`).
- Copy in brackets: `[EMAIL]`, `[Time]`, `[PRICE]`, speaker, schedule, partner, past events, team names and roles, and Design Therapy's date, time and place.
- Team portraits and sponsor logos (placeholders now).
- Donate page: confirm the tax wording for a 501(c)(6).
- Photos come from the previous site's repository. Confirm the chapter has the rights to use them.

## Known accessibility gaps (design decisions to revisit)

- "NYC" in the hero is dark blue on the indigo end of the gradient (about 2.2:1).
- On the open event card, body text over the middle of the gradient is about 3:1.

## Libraries and licences

- GSAP 3.15 and ScrollTrigger (GreenSock standard no-charge licence): `assets/vendor/`
- Lenis 1.3 smooth scrolling (MIT): `assets/vendor/LICENSE-lenis.txt`
- Space Grotesk (text) and Space Mono (accents and dates), SIL Open Font License: `assets/fonts/`
- Titles and wordmarks use Helvetica Neue from the visitor's device (built into Apple devices; others see Helvetica or Arial). A Monotype web licence would make it the same everywhere.

## Added 4 December 2026
- Type: everything is lowercase (set on `body`), with full stops on headlines. Labels, menu, buttons and dates use Space Mono. The hero reads "uxpa NYC." and the footer wordmark "uxpanyc".
- Dates show 01.17.27; pointing at an event shows the month (jan 17 '27).
- Home: the events and Donate slide up over each other and dim when covered. Four dots on the left show where you are and jump to any slide. Try `?stack=still`, `?stack=shrink` or `?stack=off` on the home page to compare.
- Home: "where nyc's design, tech and research worlds collide." sits on the illustration (assets/img/collide-dim.webp). Its words light up as you scroll, squares light up under the pointer from assets/img/collide-bright.webp, and the section fades to white as Our team comes in. The two images are the supplied artwork with the words painted out: replace them with the clean originals when available.
- Phones: the punch card keeps 1.5 grid rows inside its edges; the Donate page button comes after both paragraphs; the menu sits 24px from the top.
- Reduced motion: transitions are off entirely (a tiny transition delayed measurements and broke the footer wordmark).
