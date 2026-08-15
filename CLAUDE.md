# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The personal website for codemercenary.com (Steve Hiner) — a static HTML/CSS/JS site, mostly authored 2012–2017. There is no build step, no test suite, no linter, and no package manager workflow. Pages are plain HTML files opened directly in a browser or served as static files; the `.sln`/`web.config` files exist only so Visual Studio can open the folder as an ASP.NET 4.0 "Web Site" project (nothing is compiled).

To preview a page, just open the `.html`/`.htm` file in a browser, or serve the folder statically, e.g.:

```powershell
npx http-server . -p 8080
```

## Structure

The repo is several independent mini-sites/pages sharing one folder:

- **`index.htm`** — the live homepage. Plain hand-written HTML styled by `Style/normalize.css` + `Style/Site.css`. Lists projects (brot cloud, Maze Game, CutRateGamer, Kabosh).
- **Standalone pages at root** — `Kabosh.html` (Windows Phone dice game product page), `Reunion.html`, `SuperTimeline.html` and `TwitterTimeline.html` (jQuery UI + Knockout + SIMILE Timeline experiments; their logic lives in `Scripts/SuperTimeline.js`, `Scripts/TwitterTimeline.js`, `Scripts/ThemedTimeline.js`, `Scripts/themoviedb.js`, with CSS in `content/`).
- **`NewIndex/`** — an abandoned homepage redesign with its own `CodeMercenaryIndex.sln`. `NewIndex/Site/index.html` is a Bootstrap 2 page whose content is data-driven: `NewIndex/Site/js/site.js` (Knockout view model, `GP.init()`) loads `NewIndex/Site/Index.json` and renders the project list from it. It was never promoted to replace `index.htm`.
- **`GiveCamp/LionsVision/`** — archived one-page site from a GiveCamp event.
- **`Bardy/`** — self-contained D&D campaign mini-site (Bardy McBardface): `index.html` is a session-by-session campaign journal, `Covers.html` plus per-song pages link the checked-in `.mp3`/`.jpeg` assets. Plain HTML with its own `styles.css`; shares nothing with the rest of the repo. Content is meant to be secret from the other players until the campaign ends — don't surface it elsewhere on the site.
- **`Scripts/`, `packages/`, `NewIndex/packages/`** — vendored libraries (jQuery, Knockout, toastr, jQuery UI) checked in via old NuGet content packages per `packages.config`. Don't try to restore or update these through NuGet; treat them as static assets.

## Gotchas

- Two parallel homepage implementations exist (`index.htm` and `NewIndex/Site/`). `index.htm` is the real one; editing `NewIndex` changes nothing user-visible.
- Several pages depend on dead or defunct external services: `http://simile.mit.edu/timeline/api/` (SIMILE Timeline), the Twitter v1 API (`TwitterTimeline.js`), and hard-coded `http://` CDN URLs. Expect those pages to be broken in a modern browser; don't assume a change you made caused the breakage.
- Asset paths are case-mixed (`Style/` vs `stylesheets/` vs `content/` vs `Content/`); the site has historically been hosted case-insensitively on Windows, so don't "fix" casing without checking every referencing page.
