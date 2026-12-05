// One sticker per race, loaded on first use so distant foes add no requests.
const pictures = new Map();

export function raceBadgeImage(race) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  let image = pictures.get(race);
  if (!image) {
    image = new Image();
    image.decoding = 'async';
    // Returning players may still have the old spider badge in their art cache.
    const revision = race === 'bug' ? '?v=ant' : '';
    image.src = `assets/icons/race-${race}.webp${revision}`;
    pictures.set(race, image);
  }
  return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0 ? image : null;
}
