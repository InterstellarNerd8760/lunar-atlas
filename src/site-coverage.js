// Describe the bundled grid, not the resolution of the photograph or the
// precision of the pin. Actual terrain can blend several grids or fall back.
export function describeSiteCoverage(site) {
  if (!site?.file || !Array.isArray(site.centerLatLon) || !Number.isFinite(site.resolutionM) || site.resolutionM <= 0) {
    return 'No dedicated site grid. The view uses the available wider-area elevation data.';
  }
  const spacing = Number(site.resolutionM.toPrecision(3));
  const product = {
    'lroc-nac-dtm': 'LROC NAC',
    'pgda-lola-5m': 'PGDA LOLA',
  }[site.group] || 'Local elevation';
  return `${product} · ${spacing} m grid spacing. Surroundings and gaps can use coarser data.`;
}
