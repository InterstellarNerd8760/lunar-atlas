import test from 'node:test';
import assert from 'node:assert/strict';
import { blendNormalSpacing, writeTerrainNormal } from '../src/terrain-normal.js';

const radiusM = 1737400;
const zero = () => 0;
const approx = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);

function normal(options = {}) {
  const result = new Float64Array(3);
  writeTerrainNormal({
    dx: 1, dy: 0, dz: 0, radiusM, spacingM: 125,
    macroHeight: 0, microWeight: 0,
    sampleMacro: zero, sampleMicro: zero, microStepM: 4,
    ...options,
  }, result, 0);
  return [...result];
}

test('feathered posting spacing follows the height blend including voids', () => {
  const global = 1900, regional = 125, local = 2;
  assert.equal(blendNormalSpacing(global, regional, 0), global);
  assert.equal(blendNormalSpacing(global, regional, 1), regional);
  assert.equal(blendNormalSpacing(global, regional, .5), 1012.5);
  assert.equal(blendNormalSpacing(regional, local, 1), local);
  assert.equal(blendNormalSpacing(regional, local, 0), regional);
  approx(blendNormalSpacing(regional, local, 1e-8), regional, 2e-6);
  approx(blendNormalSpacing(regional, local, 1 - 1e-8), local, 2e-6);
});

test('flat measured terrain points radially outward even at the poles', () => {
  for (const direction of [[1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]]) {
    assert.deepEqual(normal({ dx: direction[0], dy: direction[1], dz: direction[2] }).map(v => v || 0), direction);
  }
});

test('a local slopes test recovers the expected normal and normalization', () => {
  // Near +X: dh/dY = 0.25, dh/dZ = -0.5.
  const n = normal({ spacingM: 2, sampleMacro: (x, y, z) => radiusM * (.25 * y - .5 * z) });
  const length = Math.hypot(1, -.25, .5);
  approx(n[0], 1 / length);
  approx(n[1], -.25 / length);
  approx(n[2], .5 / length);
  approx(Math.hypot(...n), 1);
});

test('two tile levels sampling a shared vertex give the same normals', () => {
  const sampleMacro = (x, y, z) => 12 * Math.sin(radiusM * z / 120);
  // No tile-size information reaches the normal stencil.
  const coarse = normal({ spacingM: 125, sampleMacro, tileEdgeM: 32000 });
  const fine = normal({ spacingM: 125, sampleMacro, tileEdgeM: 1000 });
  assert.deepEqual(coarse, fine);
  assert.notDeepEqual(coarse, normal({ spacingM: 2, sampleMacro }));
});

test('synthetic relief keeps its own fixed stencil and disappears at zero weight', () => {
  const sampleMicro = (x, y, z) => radiusM * y * .1;
  const a = normal({ spacingM: 1900, microWeight: 1, sampleMicro });
  const b = normal({ spacingM: 2, microWeight: 1, sampleMicro });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, normal());
  assert.deepEqual(normal({ spacingM: 2, microWeight: 0, sampleMicro }), normal());
});

test('nonfinite measured samples fall back to radial rather than poison the mesh', () => {
  assert.deepEqual(normal({ sampleMacro: () => NaN }), normal());
});
