import { inkPart } from '../src/render/rigink.js';

const canvas = (width, height) => new OffscreenCanvas(width, height);
self.onmessage = ({ data: { id, img, w, h, res, ink } }) => {
  try {
    const part = inkPart(img, w, h, res, ink, canvas);
    if (!part?.cv) throw new Error('Canvas unavailable');
    part.cv = part.cv.transferToImageBitmap();
    const transfer = [part.cv];
    if (part.art) {
      part.art = part.art.transferToImageBitmap();
      transfer.push(part.art);
    }
    self.postMessage({ id, part }, transfer);
  } catch { self.postMessage({ id }); }
  finally { img.close(); }
};
