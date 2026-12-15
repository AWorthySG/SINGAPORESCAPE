// Pictures decoded off the main thread.
//
// A canvas decodes an <img> on the main thread the first time it draws it, and
// createImageBitmap(img) decodes it there too: 10 to 40 ms a picture on a slow
// phone, and img.decode() does not help a canvas (Chrome keeps that decode for
// the page's own <img> elements). Arriving in a new district, or a boss or a
// crowd of new monsters coming into view, draws dozens of pictures for the
// first time in one frame: a freeze of a quarter to half a second. Given the
// file's bytes (a Blob) instead, createImageBitmap decodes, and resizes, on a
// background thread, and the bitmap it hands back draws with nothing left to
// decode, the same pixels as the picture.
//
// Used for the scene's painted pictures (sprites.js scenePicture) and the
// monsters' moving parts (rigink.js shrinkRigPart). Headless, or in a browser
// without fetch or createImageBitmap, callers load an <img> as before.

/** Whether this browser can fetch a picture and decode it off the main thread. */
export const canDecodeOffThread = () => typeof fetch === 'function' && typeof createImageBitmap === 'function' &&
  typeof document !== 'undefined' && !!document.baseURI;

/**
 * The picture at `url` (page-relative) decoded off the main thread: a Promise
 * of an ImageBitmap, resized when `options` has createImageBitmap's resize
 * options, and premultiplied as an <img> is drawn (so the sprite batch's
 * WebGL atlas, which takes a bitmap as it is, gets the same pixels). It
 * rejects when the request or the decode fails; the caller then loads an <img>.
 */
export function decodeFile(url, options = null, priority = 'auto') {
  return fetch(new URL(url, document.baseURI).href, { priority })
    .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(`Could not fetch ${url} (${res.status})`))))
    .then((blob) => createImageBitmap(blob, { ...options, premultiplyAlpha: 'premultiply' }));
}

/**
 * A decoded bitmap dressed as a loaded <img>: naturalWidth, naturalHeight,
 * complete and its absolute src, so code written for pictures (the art
 * caches, cutouts, tints, fits) draws it unchanged. Once closed it reads as
 * not loaded (no width), so nothing tries to draw it.
 */
export function asPicture(bitmap, url) {
  const src = new URL(url, document.baseURI).href;
  return Object.defineProperties(bitmap, {
    naturalWidth: { get() { return this.width; } },
    naturalHeight: { get() { return this.height; } },
    complete: { value: true },
    src: { value: src },
  });
}
