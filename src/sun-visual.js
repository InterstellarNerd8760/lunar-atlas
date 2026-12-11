// The photosphere and optional camera glare are visual only. The illumination
// solver continues to use the center of the Sun from the bundled ephemeris.
export const SOLAR_RADIUS_KM = 695_700;
export const SUN_PLANE_DISTANCE = 512;
export const SUN_GLARE_FACTOR = 12;

export function solarDiskPlaneRadius(distanceKm, planeDistance = SUN_PLANE_DISTANCE) {
  return planeDistance * Math.tan(Math.asin(SOLAR_RADIUS_KM / distanceKm));
}

// Approximate exposure of a surface camera, not a lunar atmosphere model.
export function surfaceStarExposure(altitudeM, solarUp) {
  const smooth = (lo, hi, x) => {
    const t = Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
    return t * t * (3 - 2 * t);
  };
  const surface = 1 - smooth(500, 5000, altitudeM);
  const daylight = smooth(-0.025, 0.025, solarUp);
  return 1 - surface * daylight;
}

export const sunVertex = /* glsl */ `
varying vec2 vDisc;
void main() {
  vDisc = (uv * 2.0 - 1.0) * ${SUN_GLARE_FACTOR.toFixed(1)};
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const sunFragment = /* glsl */ `
varying vec2 vDisc;
uniform float uGlare;
void main() {
  float r = length(vDisc);
  float aa = max(fwidth(r), 0.001);
  float disc = 1.0 - smoothstep(1.0-aa*0.5, 1.0+aa*0.5, r);

  // An observer/camera pointed at the Sun sees a saturated white core.
  // The halo describes optical glare only and never resizes the disk.
  float outside = max(0.0, r - 1.0);
  float glare = uGlare * (0.91 * exp(-outside * 0.95)
    + 0.26 * exp(-outside * 0.29));
  glare = min(glare, 1.0) * (1.0 - smoothstep(8.0, 12.0, r));
  float alpha = disc + glare * (1.0 - disc);
  if (alpha < 0.001) discard;
  vec3 optical = vec3(0.89, 0.94, 1.0);
  gl_FragColor = vec4(mix(optical, vec3(1.0), disc / alpha), alpha);
  #include <colorspace_fragment>
}
`;
