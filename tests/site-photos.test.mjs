import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findPhoto } from '../src/site-photos.js';

const root = new URL('../public/data/', import.meta.url);
const readJson = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8'));
const manifest = readJson('site-photos/index.json');
const photos = new Map(manifest.photos.map((photo) => [photo.id, photo]));
const dems = readJson('site-dems/index.json').sites;
const preview = readJson('site-previews/index.json').sites;

test('all six crewed and 22 existing robotic landing records resolve to their own credited primary image', () => {
  // The historical landed catalog has six Apollo and 22 robotic landing rows.
  const csv = readFileSync(new URL('landing-sites.csv', root), 'utf8').trim().split(/\r?\n/).slice(1);
  const landed = csv.filter(line => /,(crewed|robotic) landing,/.test(line)).map(line => line.split(',')[0]);
  assert.ok(landed.length >= 28, 'cannot silently lose historical landing rows');
  for (const id of landed) {
    const site = preview.find(entry => entry.id === id);
    assert.ok(site, id + ': landing missing from preview catalog');
    const photo = findPhoto(site, photos);
    assert.equal(photo?.id, id, id + ': photo missing or assigned to another mission');
    assert.ok(photo.file && photo.title && photo.caption && photo.credit && photo.source_page_url, id + ': incomplete provenance');
  }
});

test('the PGDA terrain aliases map to their documented region photos', () => {
  const aliases = {
    haworth: 'artemis3-haworth',
    site23: 'artemis3-malapert-massif',
    site20: 'artemis3-mons-mouton',
    site06: 'artemis3-nobile-rim-1',
    dm2: 'artemis3-nobile-rim-2',
  };
  for (const [id, expected] of Object.entries(aliases)) {
    const dem = dems.find(entry => entry.id === id);
    assert.ok(dem, id + ': missing terrain record');
    assert.equal(findPhoto(dem, photos)?.id, expected);
  }
});

test('a site-specific photo overrides a broader regional alias', () => {
  const exact = {id: 'site20', file: 'dedicated.jpg'};
  const regional = new Map(photos).set('site20', exact);
  assert.equal(findPhoto({ id: 'site20', name: 'Mons Mouton (Leibnitz beta plateau)' }, regional), exact);
});

test('does not infer a different Artemis region from an unrelated name', () => {
  const oneRegion = new Map([['artemis3-de-gerlache-rim-2', photos.get('artemis3-de-gerlache-rim-2')]]);
  assert.equal(findPhoto({ id: 'site11', name: 'de Gerlache rim' }, oneRegion), null);
  assert.equal(findPhoto({ id: 'unknown', name: 'Unknown terrain' }, photos), null);
});

test('every manifest row names a credited local primary image and a unique id', () => {
  assert.equal(photos.size, manifest.photos.length);
  for (const photo of manifest.photos) {
    assert.match(photo.file, /\.(jpg|jpeg|png|webp)$/i);
    assert.ok(photo.credit && photo.caption && photo.license && photo.source_page_url, photo.id);
  }
});
