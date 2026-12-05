// One sticker per race, loaded on first use so distant foes add no requests.
const pictures = new Map();

export function raceBadgeImage(race) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  let image = pictures.get(race);
  if (!image) {
    image = new Image();
    image.decoding = 'async';
    image.src = `assets/icons/race-${race}.webp`;
    pictures.set(race, image);
  }
  return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0 ? image : null;
}
