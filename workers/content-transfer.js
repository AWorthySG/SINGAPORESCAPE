// This worker has no write access in the install protocol. Cancellation can
// terminate it immediately without risking an incomplete published cache.
import { preparePart } from '../src/packTransfer.js';

self.onmessage = async ({ data: { id, request } }) => {
  let storage;
  try { storage = self.caches; } catch { /* Private mode can disable Cache Storage. */ }
  if (!storage || !self.crypto?.subtle) {
    self.postMessage({ id, unavailable: true });
    return;
  }
  try {
    const result = await preparePart(request, storage);
    self.postMessage({ id, result });
  } catch (error) {
    // A broken download must fail the install even if the worker is healthy.
    self.postMessage({ id, error: { name: error.name, message: error.message } });
  }
};
