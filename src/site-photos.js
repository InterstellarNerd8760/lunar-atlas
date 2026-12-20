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


// Local archive assets are preferred. Source-hosted imagery is accepted only
// over HTTPS from the known scientific image publishers in the manifest.
const IMAGE_HOSTS = new Set([
  'lroc.im-ldi.com', 'www.lroc.im-ldi.com', 'shadowcam.im-ldi.com',
  'science.nasa.gov',
]);

export function photoImageUrl(photo, dataDirectory) {
  if (photo.file && !photo.image_url && /^[a-z0-9_-]+\.(jpe?g|png|webp)$/i.test(photo.file)) {
    return new URL(`site-photos/${photo.file}`, dataDirectory).href;
  }
  if (!photo.file && photo.image_url) {
    try {
      const url = new URL(photo.image_url);
      if (url.protocol === 'https:' && IMAGE_HOSTS.has(url.hostname) && !url.username && !url.password && !url.port) {
        return url.href;
      }
    } catch { /* malformed image URL */ }
  }
  return null;
}
