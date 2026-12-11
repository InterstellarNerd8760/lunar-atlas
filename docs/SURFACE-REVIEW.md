# Post-submission surface review

Keep the submitted build separate from post-event development. This checklist follows up on [issue #6](https://github.com/InterstellarNerd8760/lunar-atlas/issues/6) and the terrain handoff.

| Check | How to reproduce | Pass criterion |
| --- | --- | --- |
| Apollo 11 daylight horizon | Open `/?shot=apollo-11`, choose a sunlit time in the timeline, and fly in or use **Stand on surface** and **Walk**. | Horizon is readable at eye height. The camera stays put when a grid finishes loading after you start looking around. |
| Shackleton rim and Connecting ridge | Open `/?shot=site04` and `/?shot=site01`. Inspect at true scale, then compare ×4 relief. | Check for apparent terrain walls, LOD/patch-edge seams, or a camera seated inside the terrain. |
| Chang’e 4 | Open `/?shot=change-4`, expand the site panel and open **Terrain coverage**. | A sourced landing pin is not mistaken for a local elevation grid; the far-side label and coordinates remain visible. |
| Mobile Walk | Start from a site, tap **Walk**, use the thumbstick, drag to look, try Run and Jump, then exit. | Controls remain usable without scrolling the page or opening overlapping panels. Emulation does not replace an iPhone Safari pass. |
| Older Mac | Repeat the same route after a cold load and again after revisiting the sites. | Check startup time, sustained responsiveness, and whether looking around causes visible pauses. Do not use software-rendered browser FPS as a device benchmark. |

The 30-day visibility comparison (Nov. 14–Dec. 14, 2026 UTC) uses six-hour samples. It cannot resolve shorter transitions; the first and last darkness stretches may be cut off by the time window. The Sun and Earth are treated as point centers, and the grid smooths terrain smaller than its spacing. The cut between global and local terrain coverage is not a change in landing-coordinate accuracy.

## First desktop and phone-sized Chromium pass

- Apollo 11: the Nov. 22, 2026 00:00 UTC view showed a readable daylight horizon and the landing marker.
- Shackleton rim and Connecting ridge: the loaded 5 m views still showed geometric-looking dark bands or wedges at eye height. Keep the terrain-rendering check open; this pass did not establish whether those edges came from stitching, shading, or both.
- Chang’e 4: the site panel correctly distinguished the sourced position from the absence of a dedicated terrain grid. Phone-sized Chromium exercised entry to Walk and the Run and Jump controls. Physical iPhone Safari and Intel Mac performance remain unverified.
