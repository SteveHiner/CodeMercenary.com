# CodeMercenary.com — Makeover Proposals

Three competing plans for a total makeover. The site stays static HTML with no build step in all
three. They differ on **how much survives** and **how much art direction gets applied**.

---

## Part 0 — What the survey actually found

Read every page before planning. This is the honest state of the site.

### Hard defects (broken, not merely dated)

| Where | Problem |
|---|---|
| `Bardy/index.html:156` | Loads `scripts.js` — the file does not exist. 404 on every visit. |
| `Bardy/WereOffToSeeTheWerewolf.html:7,12` | `<title>` and `<h1>` both say "The Lustery Kobold". Copy-paste bug; the song is "The Culty Bricks Road". |
| `Bardy/Covers.html` | Zero bytes. Not linked from anywhere. |
| `Bardy/styles.css` | Entire file is `img { width: 360px; height: 360px; }`. Forces every image to a square, distorting non-square art. No mobile handling — `<pre>` lyrics overflow horizontally on a phone. |
| `GiveCamp/LionsVision/index.htm` | The directory contains **only** `index.htm`. All five download links (`Vision_Quest_*.exe`, `SQL_Backups.zip`) are 404. Also has a stray `</li>li>` typo at line 63. |
| `index.htm:34` | Links to `/Maze/` — that directory does not exist in the repo. 404. |
| `SuperTimeline.html`, `TwitterTimeline.html` | Depend on `simile.mit.edu/timeline/api` (dead) and the Twitter v1 API (dead since 2013). Both pages are non-functional and cannot be repaired — the upstream services are gone. |
| `Kabosh.html` | Twitter feed widget (dead API), `html5shim.googlecode.com` (dead host), Windows Phone Marketplace link (platform discontinued 2019). |
| 4 pages | Load scripts over plain `http://` — browsers block these as mixed content on an HTTPS site, so they silently fail. |

### Money / privacy concern — needs a decision regardless of which proposal

`Reunion.html` still renders **live PayPal payment buttons** for a class reunion dinner held in
**2013**. Anyone landing on that URL today can still send $20 or $40 to the account, thirteen years
after the event, with no way to receive anything for it. The merchant ID `XPXM6V3CNMGRE` is in
plain HTML at lines 30 and 42.

This is not a styling issue. My recommendation in all three proposals is the same: **delete the
page** (or strip the buttons and leave a dated "this event has passed" stub). Do not carry working
payment buttons into a redesign.

### Content reality check

Ruthless read: the main site is a 2013 time capsule advertising things that no longer exist. Maze
is a 404. The CutRateGamer Windows 8 app never shipped and Windows 8 is EOL. Kabosh runs on a
phone platform that is dead. The footer says 2013. The tagline "die-hard Windows developer and
Microsoft fanboy" is a 2013 identity statement.

Meanwhile `Bardy/` was written in 2024–25, is tied to an **ongoing** campaign, and is the only
content on this domain anyone actually reads. Any plan that spends most of its effort on the
Kabosh page and treats Bardy as an afterthought has the priorities backwards.

### Bardy specifics worth knowing

- 5 song pages, each with a v3.5 and (except Werewolf) a v4 Suno recording, cover art, full lyrics
  in a `<pre>`, and an "obvious inspiration" YouTube link.
- `TearsOfArwan*.jpeg` — three images exist, no song page uses them. `index.html` uses
  `TearsOfArwan3.jpeg` as a story illustration.
- The page opens with an in-character secrecy warning ("sworn to the deepest secrecy… full
  FrieNDA"). **This content is meant to be hidden from the other players until the campaign ends.**
  Every proposal below keeps it unlinked from the public site and adds `noindex`.

---

## Part 1 — Decisions shared by all three proposals

These are not up for debate between the options; they apply whichever you pick.

**No build step, no dependencies, no framework.** Every current dependency (jQuery, Knockout,
Bootstrap 2, jQuery UI, toastr, Skeleton, Modernizr, Respond.js) exists to solve a problem the
browser now solves natively. Grid and flexbox replace Bootstrap. CSS custom properties replace the
theming. `<details>` replaces the jQuery UI dialog. `<audio>` is already native. Nothing needs to
be installed to work on this site.

**Sharing layout without a build step.** Four options exist: duplicate the shell in each file; one
shared CSS file with hand-written per-page HTML; JS that fetches and injects a header; or add a
generator. JS injection breaks `file://` previews and flashes unstyled content. A generator
violates the static-HTML constraint. So: **one shared `site.css`, each page keeps its own small
hand-written HTML shell.** At ~10 pages, duplicating a 12-line header is cheaper than any
abstraction. Revisit only if the page count passes ~25.

**Baseline every surviving page gets**, regardless of proposal:

- Responsive from 320px up; no horizontal scroll on a phone.
- Light and dark themes via `prefers-color-scheme` — the CSS defines colors once as custom
  properties, so this costs a handful of lines.
- System font stack (`system-ui`), so nothing is fetched from a font CDN.
- `alt` text on every image; real heading order; visible focus rings; ≥4.5:1 contrast.
- Favicon and Open Graph tags so shared links have a title and image.
- All `http://` references removed or upgraded.
- Footer year fixed (or removed — a stale copyright year is worse than none).

**Delete outright in all three:** `packages/`, `NewIndex/packages/`, `*.suo`, `*.sln`, `web.config`,
`packages.config`. These are Visual Studio 2012 artifacts for a site that compiles nothing. Keeping
them implies a build system that does not exist.

---

## Proposal A — "Ruthless Shrink"

**Philosophy:** the best page is the one you delete. Ship a small, sharp, genuinely current site
plus the Bardy section. Stop maintaining fiction.

**Result:** 7 pages total, down from 14.

| Page | Fate |
|---|---|
| `index.htm` | Rewritten as a single-screen landing page. New tagline (the 2013 one goes). A short "things I've built" list where dead projects are stated in past tense with no links, and only live links stay. One CSS file, ~150 lines. |
| `Kabosh.html` | **Deleted.** Folded into one paragraph on the homepage. The download link goes to a platform that no longer exists; a whole product page for it is a museum exhibit. |
| `Reunion.html` | **Deleted.** Removes the live payment buttons. |
| `SuperTimeline.html` | **Deleted.** Unfixable — SIMILE is gone. |
| `TwitterTimeline.html` | **Deleted.** Unfixable — Twitter v1 API is gone. |
| `NewIndex/` | **Deleted.** An abandoned redesign that was never promoted. It has been dead for 14 years; a makeover is the moment to admit it. |
| `GiveCamp/LionsVision/` | **Deleted.** Every download it offers is already a 404. |
| `Bardy/index.html` | Rebuilt: campaign journal with sticky session navigation, the secrecy warning styled as a real callout, song links as cards with cover art. Fixes the `scripts.js` 404. |
| `Bardy/*.html` (5 songs) | Rebuilt on one shared template: cover art, both audio versions clearly labeled v3.5/v4, lyrics that wrap on mobile, prev/next song navigation, back-to-journal link. Fixes the Werewolf title bug. |
| `Bardy/Covers.html` | **Deleted** (it is empty) — or built out as a real index page if you intend one. |

**Effort:** ~6–9 hours. **Risk:** deletions are irreversible outside git history; if any of those
URLs are linked from elsewhere they become 404s (mitigate with a simple 404 page).

**Honest downside:** if you have sentimental attachment to the timeline experiments as portfolio
evidence, this throws them away. Counter-argument: a portfolio piece that errors on load is
negative evidence.

---

## Proposal B — "Shared Shell" *(the middle path)*

**Philosophy:** nothing is deleted for being old, only for being harmful or empty. Everything gets
rebuilt on one design system; dead pages become honest archive pages instead of broken ones.

**Result:** 12–13 pages, all working, all consistent.

The core move is a single `site.css` (~250 lines) defining one visual language — color tokens,
type scale, spacing scale, card, button, callout — and every page rebuilt against it. A shared
header with real navigation appears on all public pages, which the site has never had.

| Page | Fate |
|---|---|
| `index.htm` | Rebuilt as the hub. Project cards driven by hand-written HTML (not JSON — see note). Each project labeled with an honest status: *live*, *archived*, *never shipped*. Renamed to `index.html` with a redirect stub left at the old name if the host needs it. |
| `Kabosh.html` | Rebuilt, reframed from "download this app" to "a game I made". Screenshot gallery becomes a CSS grid (the 10 screenshots are all present and good). Dead Twitter widget and dead marketplace button removed; replaced with a dated note that the platform is gone. |
| `Reunion.html` | **PayPal buttons stripped.** Becomes a one-paragraph archived stub, or deleted — your call, but the buttons go. |
| `SuperTimeline.html` | Becomes a **write-up instead of an app**: what it did, a screenshot, why it no longer runs (SIMILE shut down), link to the source in `Scripts/SuperTimeline.js`. Turns a broken page into a legible portfolio artifact. |
| `TwitterTimeline.html` | Same treatment. |
| `NewIndex/` | **Deleted.** Two homepages is a trap for you and for anyone editing later; this one is unreachable and always was. Its `Index.json` content model is worth reading once, then dropping. |
| `GiveCamp/LionsVision/` | Rebuilt as a short archive page: what GiveCamp was, what Vision Quest did, downloads removed since the binaries are gone. |
| `Bardy/` (all 7) | Same rebuild as Proposal A — journal + 5 song pages on a shared template, all bugs fixed — but styled with the *same* design system as the main site, differentiated only by an accent color. |

**Note on the JSON approach:** `NewIndex` proved the data-driven idea and it was never worth it —
rendering 2 projects required jQuery, Knockout, and a JSON parse. Hand-written HTML for a handful
of projects is less code and works with JavaScript off. Not repeating that pattern.

**Effort:** ~12–16 hours. **Risk:** low. Nothing user-facing disappears except the payment buttons.

**Honest downside:** you will spend real hours polishing pages about a Windows Phone game and a
dead Twitter visualizer. Ask yourself who reads them.

---

## Proposal C — "Two Voices" *(most ambitious)*

**Philosophy:** the main site and Bardy are two different products for two different audiences and
should not share a look. Give each its own art direction and let Bardy be genuinely beautiful,
because that is the part people actually open.

Scope of *which pages survive* follows Proposal B. What changes is the design depth.

### Voice 1 — the professional site (`index.html`, project pages)

A sharp, restrained developer identity. Dark-first with a light mode. Monospace accents for
technical labels, generous whitespace, a real type scale, subtle motion on hover only.
The existing `CM_logo.png` gets rebuilt as inline SVG so it stays crisp and can be recolored per
theme. The tagline gets rewritten to something true in 2026 rather than 2013.

Structurally identical to B: hub page, honest project statuses, archived write-ups for the dead
experiments.

### Voice 2 — the Bardy grimoire (`Bardy/`)

Full in-world art direction, built entirely in CSS with no image dependencies beyond the art you
already have:

- **Journal (`index.html`)** — the secrecy oath becomes a full-bleed opening panel the reader
  scrolls past before the journal begins, treating it as the in-fiction warning it is. Sessions
  render on a vertical timeline with a sticky session index. `TearsOfArwan3.jpeg` becomes a proper
  hero image, and the two unused Arwan images finally have somewhere to live.
- **Song pages** — one shared layout. Cover art large at the top. A single clean player per
  version with the v3.5/v4 distinction made obvious rather than a trailing `<span>`. Lyrics
  typeset as *lyrics* — centered stanzas, comfortable line height, wrapping properly on a phone —
  rather than a raw `<pre>` block. Chorus lines can be visually distinguished. "Obvious
  inspiration" becomes a footer credit rather than a bare link.
- **A real `Covers.html`** — the currently-empty file becomes the album index: a grid of the five
  songs with their cover art, the thing the campaign journal links to. This is the page the
  directory is obviously missing.
- **Optional flourish:** a "play all" queue on the covers page — about 15 lines of vanilla JS
  advancing one `<audio>` element through the track list. Skippable.

**Effort:** ~20–28 hours. **Risk:** two design systems is genuinely twice the maintenance surface,
and the Bardy voice is the kind of thing that invites endless fiddling. Set a stopping point before
starting.

**Honest downside:** this is the most fun and the least necessary. If it stalls halfway you end up
with a half-restyled site, which is worse than either finished option.

---

## Part 2 — Recommendation

**Take Proposal A's deletion list with Proposal C's Bardy treatment.**

Reasoning: the two proposals are strongest at opposite ends. A is right that the main site's real
problem is that it advertises a 2013 developer who no longer exists — polishing those pages (B)
is effort spent making dead content look alive. C is right that Bardy is the only living thing on
this domain and deserves actual design attention.

Concretely that means:

1. Delete `Reunion.html`, `NewIndex/`, `GiveCamp/`, both timeline pages, and the VS cruft.
2. Rewrite `index.html` as one honest page — current tagline, projects in past tense where past
   tense is true, Kabosh folded in as a paragraph. ~3 hours.
3. Spend the remaining time on `Bardy/`: fix the three bugs, build the shared song template, build
   the real `Covers.html`, give it the grimoire treatment. ~12 hours.

Total ~15 hours, and every hour lands on something someone will read.

If you would rather not delete the portfolio history, take **Proposal B** and accept that the
timeline pages become write-ups rather than working demos — but do not try to make them work
again, the services are gone.

---

## Part 3 — Open questions

These need your answers before implementation starts:

1. **Reunion page** — delete entirely, or keep a dated stub? Either way the PayPal buttons go.
2. **Tagline** — "die-hard Windows developer and Microsoft fanboy" is a 2013 statement. What is
   true now?
3. **`brot.codemercenary.com`** — is that subdomain still live? It is the only externally-hosted
   project link and I cannot verify it from here.
4. **Maze** — gone for good, or does the source exist somewhere to restore?
5. **Kabosh** — is the app genuinely dead, or is there any port intention? Changes whether it is a
   paragraph or a page.
6. **Bardy secrecy** — has the campaign concluded? Determines whether Bardy stays unlinked and
   `noindex`, or becomes a linked part of the site.
7. **Tears of Arwan** — three images, no song. Is there a sixth song coming?
8. **Hosting** — is this on IIS (per `web.config`)? Determines whether `index.htm` → `index.html`
   needs a redirect and whether the case-insensitive asset paths can be safely normalized.
