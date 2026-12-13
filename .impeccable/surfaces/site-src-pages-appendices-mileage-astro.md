---
version: 1
slug: "site-src-pages-appendices-running-astro"
primary_target: "site/src/pages/appendices/mileage.astro"
related_targets: []
---

# Appendix D: Mileage

Scope: /appendices/running, an appendix sheet over the datasheet. Mode: experience.
Audience: recruiters, tech leads and curious visitors who opened the appendices; the page is a playful aside, never an obstacle.
Job: show the last twelve months of running (Strava, run and trail, weekly totals) converted into absurd units; switch the period (30, 60, 90 days, 12 months, year so far) with no JavaScript.
Content: four totals (distance, elevation, estimated calories, moving time) and their units (banana 18 cm, Strasbourg cathedral 142 m, pint of Météor Pils 220 kcal, Lord of the Rings extended trilogy 726 min); data date; Strava credit and profile link; empty state when the build had no data.
Constraints: CLAUDE.md sheet rules; no GPS data, the trace is drawn by hand; copy in English; WCAG 2.2 AA.

## Direction contract

THESIS: The sheet is an orienteering course: a hand-drawn magenta trace runs across it and the four totals are its controls. Refuses the stats dashboard of equal tiles.
OWN-WORLD: Orienteering map print: white runnable ground, flat yellow open-land patches, brown contour lines, the course overprinted in magenta (start triangle, numbered control circles, finish double circle). Dark: forest-night ground, muted ochre patches, brown-amber contours, bright magenta.
STORY: The visitor reads the start (title and period keys), follows the line from control 1 to 4, each one a count in its unit with the measured value under it, and ends at the finish with the data date and the Strava link.
FIRST VIEWPORT: Desktop: title and period keys at the start triangle top left; the trace snakes through four controls laid out in a zigzag across the sheet; each control's count set at display size beside its circle. Phones: the course runs straight down the left edge, controls stacked.
FORM: Orienteering course over a drawn trace, pinned by the user after two re-rolls: "Sur fond de trace Strava (ou similaire)", "Tracé dessiné", "Oui, ce parcours". seed: none (pinned)
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
