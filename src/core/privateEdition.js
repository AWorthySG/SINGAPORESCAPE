// Only the dedicated static build includes a device-only session. A URL,
// storage value or DOM change cannot switch the hosted client into this mode.
export const browserEdition = typeof __AWA_BROWSER_3D__ !== 'undefined' && __AWA_BROWSER_3D__;
export const privateEdition = browserEdition || (globalThis.location?.hostname === '127.0.0.1'
  && globalThis.document?.querySelector?.('meta[name="aw-edition"]')?.content === 'private-3d');

// Presentation only. Session type and account access still come from the
// build and server, never from a user agent supplied by a client.
export const desktopApp = /\bAWorthyApp\/1 Desktop\b/.test(globalThis.navigator?.userAgent || '');
export const phoneSolo = browserEdition &&
  globalThis.document?.querySelector?.('meta[name="aw-offline-solo"]')?.content === 'iphone';
