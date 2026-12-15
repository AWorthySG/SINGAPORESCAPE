// A soft light, a raindrop and a spark are all small, oriented quads.
// Share one instance stream across WebGL and the optional WebGPU painter.
// Each pass has a Canvas alternative and can be abandoned before compositing.
import { ISLAND_OCEAN_RGB } from './island-mesh.js';

const LIMIT = 384, STRIDE = 12;
// Two source pixels cover the filter taps when a reduced layer is enlarged.
const FILTER_MARGIN = 2;
const vertex = `
  attribute vec2 aCorner;
  attribute vec4 aPosition, aShape, aColour;
  varying mediump vec3 vMark;
  varying mediump vec4 vColour;
  void main() {
    gl_Position = vec4(aPosition.xy + aPosition.zw * aCorner.x + aShape.xy * aCorner.y, 0., 1.);
    vMark = vec3(aCorner, aShape.z);
    vColour = aColour;
  }`;
const fragment = `
  precision mediump float;
  varying vec3 vMark;
  varying vec4 vColour;
  void main() {
    float d = length(vMark.xy);
    float k = 1. - smoothstep(.73, 1., d);
    if (vMark.z > 1.5) k = 1. - smoothstep(.0, 1., d);
    else if (vMark.z > .5) k = (1. - smoothstep(.5, 1., abs(vMark.x))) * (1. - smoothstep(.8, 1., abs(vMark.y)));
    gl_FragColor = vColour * k;
  }`;

// Poll a single terrain query occasionally. Never wait for in-flight work,
// and never treat a frequency change or a lost context as a valid sample.
export class GroundTimer {
  constructor(gl) {
    this.gl = gl;
    this.ms = null;
    this.frame = 0;
    try { this.ext = gl.getExtension('EXT_disjoint_timer_query'); } catch { this.ext = null; }
  }
  start() {
    const { gl, ext } = this;
    if (!ext || ++this.frame % 12) return;
    try {
      if (this.query) {
        const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT);
        if (!disjoint && !ext.getQueryObjectEXT(this.query, ext.QUERY_RESULT_AVAILABLE_EXT)) return;
        const ns = disjoint ? 0 : ext.getQueryObjectEXT(this.query, ext.QUERY_RESULT_EXT);
        this.ms = ns > 0 && Number.isFinite(ns) ? ns / 1e6 : null;
        ext.deleteQueryEXT(this.query);
        this.query = null;
      }
      if (this.frame % 96 !== 12) return;
      this.query = ext.createQueryEXT();
      if (!this.query) return;
      ext.beginQueryEXT(ext.TIME_ELAPSED_EXT, this.query);
      this.active = true;
    } catch { this.ext = this.ms = null; }
  }
  finish() {
    if (!this.active) return;
    this.active = false;
    try { this.ext.endQueryEXT(this.ext.TIME_ELAPSED_EXT); }
    catch { this.ext = this.ms = null; }
  }
}

export class EffectBatch {
  constructor(gl, compile) {
    this.gl = gl;
    this.compile = compile;
    this.data = new Float32Array(STRIDE * LIMIT);
    this.mode = 'Canvas';
    this.drawn = 0;
  }

  begin(experimental) {
    this.drawn = 0;
    if (this.experimental === experimental) return;
    this.experimental = experimental;
    this.retire();
    this.mode = this.failed ? 'Canvas' : 'WebGL';
    if (!experimental || !globalThis.navigator?.gpu) return;
    this.mode = 'WebGPU starting';
    const request = this.request = {};
    import('./webGpuEffects.js').then(m => {
      if (this.request !== request) return;
      return m.webGpuEffects(this.data.byteLength, () => this.abandon(request));
    }).then(backend => {
      if (request !== this.request) { backend?.dispose(); return; }
      if (!backend) return this.abandon(request);
      this.backend = backend;
      this.mode = 'WebGPU';
    }).catch(() => this.abandon(request));
  }

  abandon(request) {
    if (request !== this.request) return;
    this.retire();
    this.mode = this.failed ? 'Canvas' : 'WebGL fallback';
  }

  retire() {
    this.request = null;
    this.backend?.dispose();
    this.backend = null;
  }

  prepare(count, width, height) {
    if (count > LIMIT || !(width > 0 && height > 0) || (!this.backend && this.failed)) return false;
    this.n = 0;
    this.sx = 2 / width;
    this.sy = -2 / height;
    return true;
  }

  // Two half axes, in scene coordinates. Colours are premultiplied.
  mark(x, y, ax, ay, bx, by, kind, rgb, alpha) {
    const d = this.data, p = STRIDE * this.n++;
    d[p] = x * this.sx - 1; d[p + 1] = y * this.sy + 1;
    d[p + 2] = ax * this.sx; d[p + 3] = ay * this.sy;
    d[p + 4] = bx * this.sx; d[p + 5] = by * this.sy;
    d[p + 6] = kind;
    const a = alpha / 255;
    d[p + 8] = rgb[0] * a; d[p + 9] = rgb[1] * a; d[p + 10] = rgb[2] * a; d[p + 11] = alpha;
  }

  // The lighting surface is small. Do not clear the entire terrain canvas
  // for a layer whose destination may be only a few hundred pixels across.
  paint(ctx, width, height, additive = false, bounds = null) {
    if (!this.n || this.n > LIMIT || !ctx.canvas?.width || !ctx.canvas.height) return false;
    const { gl } = this;
    const w = Math.min(gl.canvas.width, ctx.canvas.width);
    const h = Math.min(gl.canvas.height, ctx.canvas.height);
    if (!w || !h) return false;
    // Include the soft ends of the sparks in the copy. The WebGL clear
    // extends beyond this rectangle so filtering at its edges is safe.
    const x = bounds ? Math.max(0, Math.floor(bounds.x0 * w / width) - 2) : 0;
    const y = bounds ? Math.max(0, Math.floor(bounds.y0 * h / height) - 2) : 0;
    const sw = bounds ? Math.min(w, Math.ceil(bounds.x1 * w / width) + 2) - x : w;
    const sh = bounds ? Math.min(h, Math.ceil(bounds.y1 * h / height) + 2) - y : h;
    if (!(sw > 0 && sh > 0)) return false;
    let source;
    if (this.backend) {
      try { source = this.backend.paint(this.data, this.n, w, h, additive); }
      catch { this.abandon(this.request); }
    }
    if (!source) {
      if (this.failed) return false;
      try {
        if (!this.shader) this.open();
        this.draw(w, h, additive, x, y, sw, sh);
        if (gl.isContextLost()) return false;
        source = gl.canvas;
      } catch {
        this.failed = true;
        this.mode = 'Canvas';
        return false;
      }
    }
    ctx.save();
    try {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over';
      ctx.drawImage(source, x, y, sw, sh, x * width / w, y * height / h, sw * width / w, sh * height / h);
      this.drawn += this.n;
      return true;
    } catch {
      if (source !== gl.canvas) this.abandon(this.request);
      return false;
    } finally { ctx.restore(); }
  }

  open() {
    const { gl } = this;
    this.instanced = gl.getExtension('ANGLE_instanced_arrays');
    if (!this.instanced) throw new Error('No instanced drawing');
    this.shader = this.compile(gl, vertex, fragment, ['Corner', 'Position', 'Shape', 'Colour'], []);
    this.quad = gl.createBuffer();
    this.buffer = gl.createBuffer();
    if (!this.shader || !this.quad || !this.buffer) throw new Error('No effects buffer');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    this.attributes = [this.shader.Position, this.shader.Shape, this.shader.Colour];
  }

  draw(w, h, additive, x, y, sw, sh) {
    const { gl, shader, instanced } = this;
    gl.enable(gl.SCISSOR_TEST);
    try {
      const { width, height } = gl.canvas;
      gl.viewport(0, height - h, w, h);
      // drawImage can sample just outside its source rectangle. Clear a
      // transparent border on the shared terrain canvas, then restrict
      // drawing to the original crop so the border stays transparent.
      // Use the full canvas bounds even when the viewport is smaller.
      const sy = height - y - sh;
      const left = Math.max(0, x - FILTER_MARGIN);
      const bottom = Math.max(0, sy - FILTER_MARGIN);
      const right = Math.min(width, x + sw + FILTER_MARGIN);
      const top = Math.min(height, sy + sh + FILTER_MARGIN);
      gl.scissor(left, bottom, right - left, top - bottom);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (sw < width || sh < height) gl.scissor(x, sy, sw, sh);
      gl.useProgram(shader.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
      gl.enableVertexAttribArray(shader.Corner);
      gl.vertexAttribPointer(shader.Corner, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.data.subarray(0, this.n * STRIDE), gl.STREAM_DRAW);
      for (let i = 0; i < 3; i++) {
        const at = this.attributes[i];
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, i * 16);
        instanced.vertexAttribDivisorANGLE(at, 1);
      }
      gl.enable(gl.BLEND);
      if (additive) gl.blendFunc(gl.ONE, gl.ONE);
      instanced.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 4, this.n);
    } finally {
      for (const at of this.attributes) {
        instanced.vertexAttribDivisorANGLE(at, 0);
        gl.disableVertexAttribArray(at);
      }
      gl.disableVertexAttribArray(shader.Corner);
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      if (additive) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(...ISLAND_OCEAN_RGB, 1);
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    }
  }
}
