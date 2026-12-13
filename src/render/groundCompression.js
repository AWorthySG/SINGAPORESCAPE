// The terrain itself is coloured geometry. Only the reusable paving, inlay
// and ripple atlas has a long enough lifetime to justify block encoding.
// Native WebGL formats keep the shader path simple and need no transcoder.
import { workerUrl } from '../core/workerUrl.js';

function format(gl) {
  if (!gl.getExtension || !gl.compressedTexImage2D || typeof Worker !== 'function' ||
      typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function') return null;
  try {
    const etc = gl.getExtension('WEBGL_compressed_texture_etc');
    if (etc?.COMPRESSED_RGBA8_ETC2_EAC) return { name: 'ETC2', type: etc.COMPRESSED_RGBA8_ETC2_EAC };
    const s3tc = gl.getExtension('WEBGL_compressed_texture_s3tc');
    if (s3tc?.COMPRESSED_RGBA_S3TC_DXT5_EXT) return { name: 'BC3', type: s3tc.COMPRESSED_RGBA_S3TC_DXT5_EXT };
  } catch { /* Leave the original atlas in place. */ }
  return null;
}

export class GroundCompression {
  constructor(gl) {
    this.gl = gl;
    this.format = format(gl);
    this.generation = this.retryAt = 0;
  }

  cancel() {
    this.generation++;
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = this.pending = null;
  }

  schedule(atlas) {
    this.cancel();
    if (!this.format) return;
    // Wait for the first district's artwork to settle. Never read back
    // pixels on the game thread or repeatedly compress a changing atlas.
    const generation = this.generation;
    this.timer = setTimeout(() => this.prepare(atlas, generation), Math.max(3500, this.retryAt - Date.now()));
  }

  async prepare(atlas, generation) {
    if (generation !== this.generation || this.gl.isContextLost()) return;
    if (globalThis.document?.hidden) {
      this.timer = setTimeout(() => this.prepare(atlas, generation), 15000);
      return;
    }
    this.retryAt = Date.now() + 20000;
    let image;
    const failed = () => {
      if (generation !== this.generation) return;
      this.format = null;
      this.cancel();
    };
    try {
      image = await createImageBitmap(atlas);
      if (generation !== this.generation || this.gl.isContextLost()) { image.close(); return; }
      const worker = this.worker = new Worker(workerUrl('ground-blocks'), { type: 'module' });
      worker.onerror = worker.onmessageerror = failed;
      worker.onmessage = ({ data }) => {
        if (generation !== this.generation) return;
        clearTimeout(this.timer);
        worker.terminate();
        this.worker = null;
        if (!(data instanceof Uint8Array) || data.byteLength !== atlas.width * atlas.height) {
          failed();
          return;
        }
        this.pending = { width: atlas.width, height: atlas.height, data };
      };
      this.timer = setTimeout(failed, 12000);
      worker.postMessage({ image, codec: this.format.name }, [image]);
    } catch { image?.close(); failed(); }
  }

  // Swap only at a draw boundary. A failed allocation must never clobber
  // the original texture or leave a mixed compressed/uncompressed atlas.
  take() {
    const { gl, pending } = this;
    this.pending = null;
    if (!pending || !this.format || gl.isContextLost()) return null;
    let texture;
    try {
      texture = gl.createTexture();
      if (!texture) throw new Error('No texture');
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // All ordinary image uploads on this context request premultiplication.
      // Compressed bytes are already laid out, so opt out for this call.
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      try {
        gl.compressedTexImage2D(gl.TEXTURE_2D, 0, this.format.type, pending.width, pending.height, 0, pending.data);
      } finally { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); }
      if (gl.getError() === gl.NO_ERROR) return texture;
    } catch { /* Allocation and format support vary between devices. */ }
    if (texture) gl.deleteTexture(texture);
    this.format = null;
    return null;
  }
}
