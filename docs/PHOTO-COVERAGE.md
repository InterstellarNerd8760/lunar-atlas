# Primary imagery coverage — December 19, 2026

The baseline selectable-place collector yielded 49 sites. 36 matched a
primary image before the photo fix. With the explicit Mons Mouton alias,
the two polar archive crops from PR #33, and the remaining new entries,
all 49/49 selectable places resolve to a primary image. A mapping is not
a guarantee of live image delivery or the precise photographic footprint.

## New coverage

| Entry | Primary imagery |
|---|---|
| Shackleton rim, Connecting Ridge | Two locally bundled LROC PDS archive crops; regional context |
| Luna 25, HAKUTO-R Mission 1 | LROC images of probable/observed impact areas; coordinates distinguished from approximate catalog pins |
| IM-3 / Reiner Gamma, Blue Ghost 3 / Gruithuisen Domes | LROC regional mosaics, not confirmed touchdown |
| Draper / Schrödinger | NASA LOLA basin elevation visualization, not a photograph |
| Connecting Ridge extension | LROC oblique regional context, exact SL3 footprint unverified |
| de Gerlache rim | Existing locally bundled LROC NAC region image, not necessarily centered on the pin |
| Peak near Shackleton, de Gerlache–Kocher massif | Broad LROC WAC polar mosaic — dedicated closeups remain desirable |
| Shackleton floor | ShadowCam image of part of the permanently shadowed crater interior |

There are 49 manifest entries, 39 distinct local JPEG files (37 prior
files plus the two new polar crops), and nine source-hosted assignments
to eight distinct original image URLs. Some sites share assignments.
The external URLs returned images at the time of source verification;
browser hotlink support and availability may vary. The drawer preserves
credits and a source link even if an image request fails.

## Validation and follow-up

Run `node --test tests/site-photos.test.mjs` (historical missions,
aliases, exact entries, source and image URL validation). The actual
collector and production photo matcher were run against bundled catalog
and terrain metadata, yielding 49/49. Browser drawer QA on desktop and
mobile is outstanding. For more robust offline use, prefer appropriately
licensed local PDS browse products and record geographic footprints;
dedicated Peak near Shackleton NAC mosaic:
https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_ROI_SHKLTNPKLO1 .
Do not conflate regional imagery with spacecraft photos or exact landing
locations. Previously existing additional illustrations have not been
re-audited.
