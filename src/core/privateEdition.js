// Set exclusively by the portable packager. This flag selects wording and
// hosted-only controls. Authentication and save checks stay on the service.
export const privateEdition=globalThis.location?.hostname==='127.0.0.1'
  &&globalThis.document?.querySelector?.('meta[name="aw-edition"]')?.content==='private-3d';
