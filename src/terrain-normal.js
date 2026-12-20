// The normal stencil depends on the blended DEM postings at the vertex, not
// the quadtree leaf size. The same point can then be shaded by either LOD.
// Only rendering uses this module; height/horizon sampling is unchanged.

export function blendNormalSpacing(coarseM, detailM, weight) {
  return coarseM + (detailM - coarseM) * weight;
}

export function writeTerrainNormal({
  dx, dy, dz, radiusM, spacingM, macroHeight, microWeight,
  sampleMacro, sampleMicro, microStepM,
}, target, offset) {
  // A geographic tangent basis is independent of the cube face. At the
  // exact poles there is no geographic east; choose the same axis on every LOD.
  const horizontal = Math.hypot(dx, dz);
  const ex = horizontal > 0 ? dz / horizontal : 1;
  const ez = horizontal > 0 ? -dx / horizontal : 0;
  const nx = dy * ez;
  const ny = dz * ex - dx * ez;
  const nz = -dy * ex;
  const stepM = Math.max(1, spacingM);
  const micro0 = microWeight > 0.001 ? sampleMicro(dx, dy, dz) : 0;

  function offsetHeight(sample, tx, ty, tz, distanceM) {
    const step = distanceM / radiusM;
    const px = dx + tx * step;
    const py = dy + ty * step;
    const pz = dz + tz * step;
    const len = Math.hypot(px, py, pz);
    return sample(px / len, py / len, pz / len);
  }

  function slope(tx, ty, tz) {
    const macro = offsetHeight(sampleMacro, tx, ty, tz, stepM);
    const measured = Number.isFinite(macro) ? (macro - macroHeight) / stepM : 0;
    const synthetic = microWeight > 0.001
      ? (offsetHeight(sampleMicro, tx, ty, tz, microStepM) - micro0) * microWeight / microStepM
      : 0;
    return measured + synthetic;
  }
  const slopeE = slope(ex, 0, ez);
  const slopeN = slope(nx, ny, nz);
  const x = dx - ex * slopeE - nx * slopeN;
  const y = dy - ny * slopeN;
  const z = dz - ez * slopeE - nz * slopeN;
  const len = Math.hypot(x, y, z) || 1;
  target[offset] = x / len;
  target[offset + 1] = y / len;
  target[offset + 2] = z / len;
}
