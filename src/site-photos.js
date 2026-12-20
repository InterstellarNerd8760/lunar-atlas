// Explicit mappings from public/data/landing-sites.csv pgda_site to
// catalog region ids. DEM names can contain extra historical/terrain labels;
// do not guess a different mission's photo from a partial name match.
const REGION_PHOTO_IDS = Object.freeze({
  haworth: 'artemis3-haworth',
  site23: 'artemis3-malapert-massif',
  site20: 'artemis3-mons-mouton',
  site06: 'artemis3-nobile-rim-1',
  dm2: 'artemis3-nobile-rim-2',
});

export function photoKey(value) {
  return String(value || '').replace(/^artemis region:\s*/i, '').replace(/^(note|artemis3)-/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function findPhoto(place, photosById) {
  if (photosById.has(place.id)) return photosById.get(place.id);
  const alias = REGION_PHOTO_IDS[place.id];
  if (alias && photosById.has(alias)) return photosById.get(alias);
  const keys = new Set([photoKey(place.id), photoKey(place.name)].filter(Boolean));
  for (const photo of photosById.values()) {
    if (keys.has(photoKey(photo.id)) || keys.has(photoKey(photo.title))) return photo;
  }
  return null;
}
