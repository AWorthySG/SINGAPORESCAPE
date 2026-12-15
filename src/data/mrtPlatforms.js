// Street-level view of the primary MRT service. See docs/rail-coverage.md
// for the LTA references and the distinction between open and preview sites.
const underground = new Set(['NE', 'CC', 'DT', 'TE', 'DE', 'CR', 'CP']);
const jurongRegion = new Set(['JS', 'JE', 'JW']);

export function platformType(station) {
  // Prefer a working platform at a mixed interchange. For a preview-only
  // station, use its published design, e.g. the NS6 viaduct over DE2.
  const codes = station?.codes || [];
  const code = codes.find(c => !station.previewCodes?.includes(c)) || codes[0];
  if (!code) return 'planned';
  const line = code.slice(0, 2);
  if (underground.has(line)) return 'underground';
  if (jurongRegion.has(line) || code === 'CG1') return 'elevated';
  if (code === 'CG2') return 'underground';
  // An infill station such as Brickland (NS3A) shares the preceding section.
  const n = parseInt(code.slice(2), 10);
  if (line === 'NS' && n >= 1 && n <= 28) {
    if (n === 17) return 'surface'; // Bishan sits in an open cutting.
    return n < 17 ? 'elevated' : 'underground';
  }
  if (line === 'EW' && n >= 1 && n <= 33) {
    return n >= 11 && n <= 17 ? 'underground' : 'elevated';
  }
  return 'planned';
}
