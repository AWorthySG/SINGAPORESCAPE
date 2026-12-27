// Only the dedicated static build includes a device-only session. A URL,
// storage value or DOM change cannot switch the hosted client into this mode.
export const browserEdition = typeof __AWA_BROWSER_3D__ !== 'undefined' && __AWA_BROWSER_3D__;
export const privateEdition = browserEdition || (globalThis.location?.hostname === '127.0.0.1'
  && globalThis.document?.querySelector?.('meta[name="aw-edition"]')?.content === 'private-3d');
