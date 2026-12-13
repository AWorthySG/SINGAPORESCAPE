import { TERRAIN } from '../src/data/terrain.js';
import { paintMinimapArt, drawMinimapDecor } from '../src/render/mapPaint.js';

const kinds = ['building', 'tree', 'rock', 'fishing'];
let smallCanvas;

function paint({ x, y, w, h, scale, marks, left, top, stride, grid }) {
  const width = w * scale, height = h * scale;
  const small = width <= 256 && height <= 256;
  const canvas = small && smallCanvas?.width === width && smallCanvas.height === height
    ? smallCanvas : new OffscreenCanvas(width, height);
  if (small) smallCanvas = canvas;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Map rendering unavailable');
  const world = {
    terrainAt(tx, ty) {
      if (tx < left || ty < top || tx >= left + stride) return TERRAIN.WATER;
      return grid[(ty - top) * stride + tx - left] ?? TERRAIN.WATER;
    },
    objectsIn() {
      const list = [];
      for (let i = 0; i < marks.length; i += 6) {
        const footprint = marks[i + 3] ? [marks[i + 3], marks[i + 4]] : null;
        const def = { type: kinds[marks[i + 2]], footprint, backdrop: !!marks[i + 5] };
        list.push({ x: marks[i], y: marks[i + 1], def });
      }
      return list;
    },
  };
  // The map can be several million pixels. Paint in exact tile bands
  // so worker scratch space stays small even on a high-density phone.
  const rows = Math.max(1, Math.floor(131072 / (width * scale)));
  for (let row = 0; row < h; row += rows) {
    const count = Math.min(rows, h - row);
    const band = context.createImageData(width, count * scale);
    paintMinimapArt(world, band.data, x, y + row, w, count, scale);
    context.putImageData(band, 0, row * scale);
  }
  drawMinimapDecor(context, world, x, y, w, h, scale);
  const image = canvas.transferToImageBitmap();
  if (!small) canvas.width = 1;
  return image;
}

self.onmessage = ({ data }) => {
  try {
    const image = paint(data);
    self.postMessage({ id: data.id, image }, [image]);
  } catch {
    self.postMessage({ id: data.id, image: null });
  }
};
