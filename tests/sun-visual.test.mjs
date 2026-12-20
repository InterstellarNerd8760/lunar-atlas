import test from 'node:test';
import assert from 'node:assert/strict';
import { SOLAR_RADIUS_KM, SUN_PLANE_DISTANCE, solarDiskPlaneRadius, surfaceStarExposure } from '../src/sun-visual.js';

test('at 1 AU the solar disk spans roughly half a degree', () => {
  const radius = solarDiskPlaneRadius(149_597_870.7);
  const diameterDeg = 2 * Math.atan(radius / SUN_PLANE_DISTANCE) * 180 / Math.PI;
  assert.ok(diameterDeg > 0.53 && diameterDeg < 0.54, diameterDeg);
});

test('the visual disk follows observer distance, not the decorative glare', () => {
  assert.ok(solarDiskPlaneRadius(146_000_000) > solarDiskPlaneRadius(152_000_000));
  const r = solarDiskPlaneRadius(150_000_000, 236);
  assert.ok(Math.abs(Math.sin(Math.atan(r / 236)) - SOLAR_RADIUS_KM / 150_000_000) < 1e-12);
});


test('surface daylight exposure hides stars without changing orbit or the lunar night sky', () => {
  assert.equal(surfaceStarExposure(2, 0.12), 0);
  assert.equal(surfaceStarExposure(2, -0.12), 1);
  assert.equal(surfaceStarExposure(10000, 0.12), 1);
  assert.equal(surfaceStarExposure(2, 0), 0.5);
  assert.ok(surfaceStarExposure(1800, 0.12) > 0);
});


test('glare is separate from the solar angular radius', async () => {
  const { SUN_GLARE_FACTOR, sunVertex, sunFragment } = await import('../src/sun-visual.js');
  assert.ok(SUN_GLARE_FACTOR > 1);
  assert.match(sunVertex, /logdepthbuf_vertex/);
  assert.match(sunFragment, /logdepthbuf_fragment/);
  assert.match(sunFragment, /uniform float uGlare/);
  assert.match(sunFragment, /sqrt\(max\(0.0, 1.0 - r \* r\)\)/);
});
