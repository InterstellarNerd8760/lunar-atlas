# Photo coverage checkpoint — December 19, 2026

The deployed photo JSON and `main` both list 37 primary photos. All 37 referenced JPG files on main were fetched from GitHub and had JPEG signatures. This checks existence/format, not whether every image visually matches its caption or loads in every browser. Six Apollo and 22 robotic landing entries in the current catalog have primary image assignments.

The atlas's actual selectable place collector yields 49 place entries (including repeated region/terrain representations). Before this change 36 entries matched a primary photo, leaving 13 unmatched. This change maps the Mons Mouton PGDA terrain ID `site20` to its already bundled image, for 37/49. Other explicit aliases preserve existing correct assignments. The 37 images are not the same count as matched entries: some pictures serve more than one entry, and four images describe candidate regions with no selectable coordinates.

## Missing on main after the alias fix

| Entry | Next step |
|---|---|
| Connecting ridge; Shackleton rim | Already credited and added as dedicated LROC image files in draft PR #33; neither is deployed. |
| Luna 25 (likely impact); HAKUTO-R Mission 1 (impact) | Source LROC/NASA images of the likely impact areas; preserve coordinate/outcome uncertainty. |
| IM-3 / Reiner Gamma; Draper / Schrödinger; Blue Ghost 3 / Gruithuisen Domes | Source context imagery of the named regions; do not show as final touchdown sites or landed hardware. |
| Connecting ridge extension; de Gerlache rim; de Gerlache-Kocher massif; Peak near Shackleton; Shackleton floor | Match an appropriate LROC/LOLA product to the actual terrain target; credit and label coverage, e.g. rim versus floor. Do not reuse a geographically related photo without checking its footprint. |

After #33, two of the twelve remaining entries should have photos; re-run the full viewer check before asserting the count.

The existing `additionalImage` records use external URLs (including concept illustrations); passing the local-file audit does not verify those URLs, embedded-image availability, or permission to redistribute. Prefer official-source imagery and display a clear attribution and provenance label.

## Regression test

Run `node --test tests/site-photos.test.mjs`. This checks historical catalog assignments, the explicit PGDA-to-region aliases, exact-match precedence, no speculative region matching, unique manifest IDs and primary-image metadata. For every changed/added image also open the actual site drawer and verify the image, caption, source, and its location on desktop and mobile.
