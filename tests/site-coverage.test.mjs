import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describeSiteCoverage } from '../src/site-coverage.js';

const index = JSON.parse(readFileSync(new URL('../public/data/site-dems/index.json', import.meta.url)));
const coverage = (id) => describeSiteCoverage(index.sites.find((entry) => entry.id === id));

test('site labels derive product and grid spacing from bundled metadata', () => {
  assert.match(coverage('apollo-11'), /LROC NAC · 2 m grid spacing/);
  assert.match(coverage('site04'), /PGDA LOLA · 5 m grid spacing/);
  assert.match(coverage('site01'), /PGDA LOLA · 5 m grid spacing/);
  assert.match(coverage('apollo-17'), /5 m grid spacing/);
});

test('catalog-only landing sites and invalid DEM metadata do not claim local terrain', () => {
  assert.match(coverage('change-4'), /^No dedicated site grid/);
  assert.match(describeSiteCoverage({ file: 'site.f32', resolutionM: 0, centerLatLon: [0, 0] }), /^No dedicated site grid/);
});
