# PFG in an Anam Cara-style vibe: draft mockup

Internal design mockup. Not affiliated with or approved by Partners for Growth. noindex, robots Disallow.

Plain HTML, CSS and JavaScript. There is no build step and nothing to install:

```bash
python3 -m http.server 8000
```

## Where things are

- `*.html`: seven pages. All copy lives in the pages, including the 254 companies in `portfolio.html`.
- `css/site.css`: colours, type scale and layout. Each section takes a colour with `field` plus `sand`, `coral`, `sage`, `plum` or `inkf`.
- `js/site.js`: menu, hero film, section menu on the long pages, repayment chart, office map, directory, team profiles, finder and contact form.
- `js/team-data.js`: profile details for the team dialog, the office map and the finder's suggestions. Names and titles are also in `team.html`, so change both.
- `404.html`: the page GitHub Pages shows for an address that does not exist. It works out the site's root, so its links work from any folder.
- `compare.html`: a review tool, not part of the site. It shows the previous version (`v7/`) or the original (`v1/`) beside the current pages, either side by side or under a divider you drag, at desktop, tablet or phone width, and keeps scrolling, links and filters in step. It needs to be opened through a web server (as above), not as a file.
- `v1/`: an earlier version, frozen with its own assets.
- `v7/`: the version from 23 December 2026 (commit `3689275`), frozen with its own assets so it can be compared with or restored over the pages at the root.
- `v9/`: the pages at the root with a different front page picture and film, of technology companies instead of an orchard. It has its own assets and its own `compare.html`. `v9/ART.md` has the prompts and settings.

After changing the CSS or JavaScript, raise the `?v=` number in the pages so browsers fetch the new file.

The font files hold weights 300 to 500 and western European letters only, to stay small. A name with other accents needs them cut again from the originals.

## House style

- Amounts in words: "$5 million", "$1 million to $50 million". "$2.1B" appears only as a display figure on the home page.
- Regions and sectors exactly as the directory writes them, with "&" only inside those labels and in company names.
- Product names: asset-backed facility, warehouse facility, royalty or revenue-based finance, loan book.
- Process, not promise: anything after a first call is written as "if", never as an outcome.
- Curly quotes and apostrophes, Australian spelling, no em dashes.

## Accessibility

Checked against WCAG 2.2 AA with axe at 390 and 1440 pixels wide, by keyboard, with text enlarged, in high-contrast themes and with reduced motion. When adding a control, give it a visible focus ring on every colour field and a 44 pixel target.

## Folding phones

Laid out for the page sizes WebKit publishes for iPhone Duo in Safari 27.1: 382 by 580 closed, 594 by 368 closed on its side, 669 by 867 open, 951 by 585 open in landscape, and 385 by 571 for each of two windows. The wide layouts start at 940 pixels for this reason. Two-column layouts start at 640 pixels, for the open phone held upright. Added to the Home Screen, `site.webmanifest` opens the site without Safari's controls.

## Content rules

- Facts come from PFG's public website. Quotes are word for word from its published case studies, with its compensation note.
- The contact form sends and stores nothing. The finder's result is indicative and says so.
- The repayment chart is an illustration, not PFG terms.
