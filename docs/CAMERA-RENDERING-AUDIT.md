# Lunar Atlas: camera, motion and rendering audit (2026-12-20)

Scope: the post-submission viewer at main d88975c (after #35). Static code
review and deterministic tests, not a reproduced hardware/browser bug report.
Roadmap: https://westonrosch.com/projects/lunar-atlas/roadmap/#engineering .
The original submission and the deployed viewer remain unchanged by this draft.

## Camera and input

| Priority | Existing behavior / code evidence | Proposed or implemented first pass |
| --- | --- | --- |
| P0 | `moon.js:flyTo / finishFlight` completes a transfer on canvas pointer-down or flight entry, so an attempted interruption snaps to the destination. | Cancel at the current position/target instead; accept manual input and prevent a late site load from taking ownership again. |
| P0 | `focusPlace / preloadSite` can re-seat the camera after orbit input; `preloadSite` previously reported success even when loading failed. | Invalidate the selection's navigation revision on orbit starts, pointer input and selection clear. Return actual DEM readiness. Smoothly retarget only while the original selection still owns navigation. |
| P0 | `stepFlight` keeps nearly the same radius during long site-to-site moves and linearly blends up vectors (which may cancel). Forced fast movement at eye level can hit terrain; pitch/roll behavior at opposite poles needs testing. | Raised spherical transfer arc, normalized quaternion interpolation of up, guarded target coincidence, max 100 ms transition advancement per frame. |
| P0 | `renderer.setAnimationLoop` applies full speed immediately on button down, stops immediately on release, scales speed steeply with altitude. Arrow keys are captured in flight but ignored; diagonals and mixed input can behave inconsistently. | Shared normalized keyboard/analog intent, exact time-integrated exponential acceleration/deceleration in the local control frame; bounded speed with ± scale; preserve Space/C radial vertical and Q/E yaw. |
| P0 | Free-flight key handlers capture Space/arrows even when operating inputs or UI buttons. | Let UI controls retain keyboard interaction and clear movement state when focus leaves the viewport. Blur, tab visibility, mode switches and collision reset residual velocity. |
| P1 | Look gain is hard-coded at 0.002 rad/pixel. No altitude/speed HUD. | Flight speed (0.25–4×) and look sensitivity (0.25–2.5×) in Layers; keyboard minus/plus changes speed; speed and AGL readout (5 Hz). AGL is above rendered terrain, not a certified elevation. |
| P1 | OrbitControls has a fixed damping factor 0.06 rather than frame-time damping. Its target and up semantics differ between orbit, stand, walk and free flight. | Next: isolate camera state into explicit orbit, surface-orbit, fly, walk and transfer controllers; frame-rate-correct damping and tests for state transition orientation. |
| P1 | Flight level helper re-levels on every turn and clamps pitch; no optional roll mode. Existing walk sway is rendered separately and jump uses 1.62 m/s². | Next: user-selectable horizon lock vs inertial free-look/roll; retain standard level flight. Verify existing running/jumping before adding more head motion; reduced-motion and mobile parity. |
| P1 | Motion time is capped at 50 ms: frame rates below 20 FPS slow locomotion. Terrain heights can change while loading; collision is a radial clamp at the endpoint. | Next: bounded fixed substeps and swept terrain checks; distinguish elevation caused by DEM refinement from player motion. No claim of full collision or FPS independence. |
| P2 | Manual input gain is shared desktop/touch with no keybind editing; orbit, free-flight and walk are different modes. | Next: test drag, pinch, second-finger controls, optional pointer-lock, customizable keys, persistent profiles, accessible speed controls and UI-hidden cinematic mode. |

### Expected controls for this draft

- Orbit: existing drag, scroll/pinch, site focus, globe and pole presets.
- Free flight: WASD/arrow keys, Space rise, C descend, Q/E yaw, Shift boost,
  minus/equal (plus) speed; mouse drag to look. On touch use joystick and
  rise/descend; Layers contains speed and sensitivity sliders.
- Walk: WASD/arrow keys, Shift run (4 m/s), walk (1.5 m/s), Space jump;
  touch Run and Jump; sway still respects reduced motion.
- Esc exits flight after closing active overlays. Click/tap the viewport to steer.
- Acceleration is a responsiveness filter, not an orbital/navigation physics model.
  Flight is still an explorer, not a spacecraft dynamics simulator.

## Render / terrain

- Integrate the normal stencil from #34 against main: weighted active DEM/
  void feather posting spacing, independent of tile level. Keep center
  heights in float64 and micro-relief's fixed 4 m stencil. The geometry and
  illumination-analysis data path stay unchanged.
- Carry the distance- and derivative-based grain fade from #33: suppress
  fine detail before it becomes subpixel at grazing angles. Keep measured
  height and procedural micro-relief clearly distinguished.
- Integrate solar disk and exposure from #33: observer-relative direction
  and apparent angular size (~0.53° at 1 AU), logarithmic depth support,
  antialiased limb with subtle limb darkening, additive-looking optical
  falloff with an explicit opt-out, and gradual surface star exposure.
  The halo is a camera effect, not a lunar atmosphere or scientific corona.
  The terrain visibility analysis still uses the existing ephemeris/model.
- "Look at Sun" aims from the current observer (leaves walk if needed);
  it does not place a spacecraft or change the JPL solar state.
- Existing relief ×1–×4 and WAC imagery mode remain. Existing photo catalog
  and drawer source links from #35 remain.
- Next rendering work: actual terrain self-shadowing (local directional
  shadow map / terrain horizon), consistent photometric material response
  and exposure, higher resolution WAC streaming and per-site measured
  imagery, and tile/DEM seam profiling. Do not add fake atmosphere, strong
  sunburst, invented geography or high-cost effects just for screenshots.

## Acceptance matrix (still requires a live browser, real GPU and mobile)

Record side-by-side screenshots, clips, and frame-time/FPS/tile/queue stats
from `window.__lunarStats` using identical date, FOV, relief and location.

1. Start globe -> Apollo 11. Interrupt halfway by dragging, then orbit.
   Check for snap, roll, duplicate follow-up fly-to after DEM loads. Repeat
   with network throttling / failed DEM fetch. Orbit and zoom after arrival.
2. Jump between Apollo 11, Apollo 16, Chang'e 4 and opposite poles; ensure
   transition endpoints target the selected location, no inverted/zero
   up vector, unexpected spin, collision through craters or horizon flash.
3. Walk Apollo 15 and Shackleton: run, moving jump, release both, enter
   free flight mid-walk and exit into orbit. Compare 20/30/60 Hz travel.
   Test blur, tab switch, UI focus, blocked pointer lock, reduced motion.
4. Mobile: simultaneous thumbstick + drag look + run/jump, tap Rise/
   Descend while steering, release/cancel fingers, adjust sliders and
   reclaim camera focus. Check iPhone portrait and landscape, panels and
   controls don't obscure the horizon; timeline controls stay operable.
5. Fixed low and high Sun at Apollo 11/15/16/17 and Shackleton. Verify
   solar direction, limb, core diameter with glare off/on, Earth/Moon
   occlusion and terminator. No artificial atmosphere. Verify exposure
   and WAC imagery-only mode. Compare normal seams at relief ×1 and ×4.
6. Terrain: pan slowly and fly across global->regional->site borders and
   cube-face borders; compare cold-start vs high-resolution DEM loaded,
   compare screenshots and tile builds. Test low-power GPU before more
   effects. Profile frame time (median, p95) instead of promising AAA FPS.
7. Re-open the newly completed image drawers, original-source links and
   existing compare and visibility panels. No live deployment until QA.

## Automated checks performed

`node --test --test-isolation=none tests/*.test.mjs` with the repo's
photo/dem/preview metadata: 26 tests passed (9 motion, 6 terrain-normal,
4 solar visual, 7 site-photo). JS syntax checks. These exercise math and
metadata; they do not compile the shaders, validate real DEM seams, or
prove that the app behaves on a physical device. The viewer was not
launched in this environment because full data/CDN/browser access was
not available. Keep this candidate a draft until browser review.
