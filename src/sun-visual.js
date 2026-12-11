// The photosphere and optional camera glare are visual only. The illumination
// solver continues to use the center of the Sun from the bundled ephemeris.
export const SOLAR_RADIUS_KM = 695_700;
export const SUN_PLANE_DISTANCE = 512;
export const SUN_GLARE_FACTOR = 4;

export function solarDiskPlaneRadius(distanceKm, planeDistance = SUN_PLANE_DISTANCE) {
  return planeDistance * Math.tan(Math.asin(SOLAR_RADIUS_KM / distanceKm));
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

  // Approximate visible-light limb darkening, not a scientific radiance map.
  float mu = sqrt(max(0.0, 1.0 - r * r));
  float limb = 0.60 + 0.40 * mu;
  vec3 white = vec3(1.0, 0.97, 0.89) * limb;
  float outside = max(0.0, r - 1.0);
  float glare = uGlare * (0.13 * exp(-outside * 4.8) + 0.037 * exp(-outside * 1.5));
  glare *= 1.0 - smoothstep(2.1, 3.9, r);
  float alpha = disc + glare * (1.0 - disc);
  if (alpha < 0.001) discard;
  vec3 warm = vec3(0.95, 0.78, 0.52);
  gl_FragColor = vec4(mix(warm, white, disc / alpha), alpha);
  #include <colorspace_fragment>
}
`;
