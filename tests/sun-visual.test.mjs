import test from 'node:test';
import assert from 'node:assert/strict';
import { SOLAR_RADIUS_KM, SUN_PLANE_DISTANCE, solarDiskPlaneRadius } from '../src/sun-visual.js';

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
