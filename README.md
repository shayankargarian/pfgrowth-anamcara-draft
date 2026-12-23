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

After changing the CSS or JavaScript, raise the `?v=` number in the pages so browsers fetch the new file.

The font files hold weights 300 to 500 and western European letters only, to stay small. A name with other accents needs them cut again from the originals.

## Content rules

- Facts come from PFG's public website. Quotes are word for word from its published case studies, with its compensation note.
- The contact form sends and stores nothing. The finder's result is indicative and says so.
- The repayment chart is an illustration, not PFG terms.
