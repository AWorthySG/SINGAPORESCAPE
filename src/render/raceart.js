// One sticker per race, loaded on first use so distant foes add no requests.
const pictures = new Map();

export const raceBadgeSrc = (race) => `assets/icons/race-${race}.webp${race === 'bug' ? '?v=black-ant' : ''}`;

export function raceBadgeImage(race) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  let image = pictures.get(race);
  if (!image) {
    image = new Image();
    image.decoding = 'async';
    // Returning players may have a previous Bug badge in their art cache.
    image.src = raceBadgeSrc(race);
    pictures.set(race, image);
  }
  return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0 ? image : null;
}
