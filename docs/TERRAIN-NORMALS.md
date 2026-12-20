# Terrain shading checkpoint (post-submission)

Roadmap: [P0 LOD-independent normals](https://westonrosch.com/projects/lunar-atlas/roadmap/#engineering).

The height blend is unchanged. When building each vertex, the renderer records the effective normal sampling distance: the global grid's nominal posting spacing, feathered toward the south-polar and loaded regional/site grids using exactly their height blend weights (including the no-data feather). The resulting finite-difference stencil is independent of the tile level and is never smaller than 1 m. It uses two forward height probes, as before, with the center macro height retained in float64. Procedural micro-relief keeps its separate fixed 4 m stencil.

This removes a particular cause of normal discontinuities at shared vertices, not all terrain seams. Different vertex densities still interpolate slopes differently; DEM load/eviction can legitimately change the normal field. The normal work does not modify horizon calculations, meshes' heights, or DEM coverage.

## Verification

- `node --test tests/terrain-normal.test.mjs` (synthetic posting blend, local slopes, poles, same-point LOD invariance, micro-relief and no-data).
- `node --check src/terrain.js` and `node --check src/terrain-normal.js`.
- Before merge, compare against the submission at Apollo 11, 15, 16, 17 and Shackleton rim; capture the same camera positions at ×1 and ×4, pan across DEM and LOD seams, and record FPS/tile/queue counts from `window.__lunarStats`. Check at both startup and after high-resolution grids load; compare low-altitude motion with PR #33's separate shader grain fix.
- No full browser or device validation is claimed by these tests. Do not merge on synthetic tests alone.

December 20 candidate carries the normal changes alongside distance- and
derivative-filtered grain. This is an integration of the original #34 and
render-specific portions of #33 against the photo-update main; it is not
an end-to-end GPU validation. See CAMERA-RENDERING-AUDIT.md.
