import { ISLAND_OCEAN_RGB } from './island-mesh.js';
import { actorStops, finishHeroLight, litActor } from './actorlight.js';

// Share IslandGround's context after its opaque frame has been composited.
// Only immutable, source-over images stay in the atlas. A composed hero can
// close a run using one refreshed slot. Other Canvas painters are barriers.
const LIMIT = 512, MIN_RUN = 18, MAX_PASSES = 2;
const STRIDE = 6;
const vertex = `
  attribute vec4 aQuad;
  attribute vec2 aEffects;
  uniform vec2 uOrigin, uScale;
  varying highp vec2 vUV;
  varying mediump vec2 vEffects;
  void main() {
    gl_Position = vec4((aQuad.xy - uOrigin) * uScale + vec2(-1., 1.), 0., 1.);
    vUV = aQuad.zw;
    vEffects = aEffects;
  }`;
const fragment = `
  precision mediump float;
  uniform sampler2D uAtlas;
  varying highp vec2 vUV;
  varying mediump vec2 vEffects;
  uniform vec4 uTop, uShade;
  void main() {
    vec4 ink = texture2D(uAtlas, vUV);
    if (vEffects.y > -15.5) {
      float t = clamp(vEffects.y, 0., 1.);
      vec4 clear = vec4(1., 1., 1., 0.);
      vec4 low = vec4(47. / 255., 60. / 255., 95. / 255., .045);
      vec4 light = t < .45 ? mix(uTop, clear, t / .45) :
                   t < .66 ? mix(clear, low, (t - .45) / .21) :
                   mix(low, uShade, (t - .66) / .34);
      ink.rgb = mix(ink.rgb, light.rgb * ink.a, light.a);
    }
    gl_FragColor = ink * vEffects.x;
  }`;

function corner(data, i, x, y, u, v, alpha, ray) {
  data[i] = x; data[i + 1] = y; data[i + 2] = u; data[i + 3] = v; data[i + 4] = alpha;
  data[i + 5] = ray;
}

export class SpriteBatch {
  constructor(gl, size) {
    this.gl = gl;
    this.size = size;
    this.vertices = new Float32Array(LIMIT * STRIDE * 4);
    this.commands = [];
    this.count = this.frame = this.lastReset = 0;
    this.reset();
  }

  open(program) {
    const { gl, size } = this;
    this.shader = program(gl, vertex, fragment, ['Quad', 'Effects'], ['Origin', 'Scale', 'Atlas', 'Top', 'Shade']);
    this.atlas = gl.createTexture();
    this.vbo = gl.createBuffer();
    this.index = gl.createBuffer();
    if (!this.shader || !this.atlas || !this.vbo || !this.index) throw new Error('Sprite batch unavailable');
    const indices = new Uint16Array(LIMIT * 6);
    for (let i = 0, j = 0; i < LIMIT; i++, j += 4) indices.set([j, j + 1, j + 2, j + 2, j + 1, j + 3], i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Sprite texture allocation failed');
  }

  dispose() {
    const gl = this.gl;
    if (this.shader) gl.deleteProgram(this.shader.program);
    if (this.atlas) gl.deleteTexture(this.atlas);
    if (this.vbo) gl.deleteBuffer(this.vbo);
    if (this.index) gl.deleteBuffer(this.index);
    this.failed = true;
  }

  reset() {
    this.images = new WeakMap();
    this.shelves = [];
    this.bottom = 0;
    this.full = false;
    this.lastReset = this.frame;
  }

  begin(ctx) {
    this.ctx = ctx;
    this.frame++;
    if (this.cooldown > 0) { this.cooldown--; return null; }
    // Sparse scenes with many interspersed Canvas effects are cheaper on
    // Canvas. Only retry periodically while there are no useful batches.
    if (this.skipped && !this.passes && !this.uploads) {
      this.cooldown = 24;
      this.skipped = 0;
      this.release();
      return null;
    }
    this.passes = this.drawn = this.uploads = this.skipped = 0;
    // Discard unfinished records if a caller aborted its frame.
    if (this.count) this.release();
    if (this.full && this.frame - this.lastReset > 600) this.reset();
    return this;
  }

  // A single bounded atlas with one spare texel on every side. Upload
  // gradually as art arrives, with no pixel readback or canvas copies.
  upload(img) {
    const { gl, size } = this;
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (this.uploads >= 3 || !w || !h || w > 512 || h > 512) return null;
    const height = Math.ceil((h + 2) / 32) * 32;
    let row = this.shelves.find(s => s.height === height && s.x + w + 2 <= size);
    if (!row) {
      if (this.bottom + height > size) { this.full = true; return null; }
      this.shelves.push(row = { x: 0, y: this.bottom, height });
      this.bottom += height;
    }
    this.uploads++;
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, row.x + 1, row.y + 1, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const entry = { x: row.x + 1, y: row.y + 1, w, h };
    row.x += w + 2;
    this.images.set(img, entry);
    return entry;
  }

  actor(img, x, y, w, h, light, face, matrix, at) {
    const added = this.draw(img, x, y, w, h, matrix, at, 0, 0, light, face);
    // Articulated monsters already supply every pose matrix. A short run
    // can still replace many transforms and CPU lighting lookups.
    if (added && matrix && this.count) this.posed = (this.posed || 0) + 1;
    return added;
  }

  crop(img, sx, sy, sw, sh, x, y, w, h) {
    return this.draw(img, x, y, w, h, null, 0, sy, sh, null, 1, sx, sw);
  }

  // Refresh the posed hero only when a long run is about to be composited
  // anyway. Reuse one region, never cache a previous weapon or pose, and
  // finish before either the scratch canvas or its texture can change.
  hero(img, bounds, body, light, face) {
    let submitted = false;
    if (!this.failed && this.size >= 2048 && !this.uploads && this.passes < MAX_PASSES &&
        this.count >= MIN_RUN && this.count < LIMIT && img.width <= 512 &&
        (!this.light || this.light === actorStops(light))) {
      const uv = this.images.get(img);
      if (uv) {
        try {
          const gl = this.gl;
          gl.bindTexture(gl.TEXTURE_2D, this.atlas);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, uv.x, uv.y, gl.RGBA, gl.UNSIGNED_BYTE, img);
          this.uploads++;
        } catch { this.dispose(); }
      }
      const { x, y, w, h } = bounds;
      submitted = this.draw(img, x, y, w, h, null, 0, 0, 0, light, face, 0, 0, body);
    }
    this.flush();
    return submitted;
  }

  // Rig animation already computed the part's complete matrix. Use it
  // directly, avoiding a setTransform/getTransform pair for each joint.
  draw(img, x, y, w, h, matrix, at = 0, top = 0, height = 0, light = null, face = 1, sourceX = 0, sourceWidth = 0, body = null) {
    if (this.failed || this.passes >= MAX_PASSES || this.skipped >= 64) return false;
    const stops = actorStops(light);
    if (this.count === LIMIT || (stops && this.light && this.light !== stops)) {
      this.flush();
      if (this.failed || this.passes >= MAX_PASSES) return false;
    }
    let uv = this.images.get(img);
    if (!uv) {
      try { uv = this.upload(img); } catch { this.dispose(); }
      if (!uv) { this.flush(); return false; }
    }
    const { ctx } = this;
    const t = matrix ? null : ctx.getTransform();
    const a = t ? t.a : matrix[at], b = t ? t.b : matrix[at + 1], c = t ? t.c : matrix[at + 2];
    const d = t ? t.d : matrix[at + 3], e = t ? t.e : matrix[at + 4], f = t ? t.f : matrix[at + 5];
    const X = a * x + c * y + e, Y = b * x + d * y + f;
    const ax = a * w, ay = b * w, bx = c * h, by = d * h;
    const left = Math.max(0, Math.floor(X + Math.min(0, ax) + Math.min(0, bx)));
    const right = Math.min(ctx.canvas.width, Math.ceil(X + Math.max(0, ax) + Math.max(0, bx)));
    const up = Math.max(0, Math.floor(Y + Math.min(0, ay) + Math.min(0, by)));
    const down = Math.min(ctx.canvas.height, Math.ceil(Y + Math.max(0, ay) + Math.max(0, by)));
    if (left >= right || up >= down) return true;
    this.left = this.count ? Math.min(this.left, left) : left;
    this.right = this.count ? Math.max(this.right, right) : right;
    this.up = this.count ? Math.min(this.up, up) : up;
    this.down = this.count ? Math.max(this.down, down) : down;
    const alpha = ctx.globalAlpha, cmd = this.commands[this.count] ||= {};
    // Keep the sources only until flush, so a context loss never drops a pose.
    cmd.img = img; cmd.x = x; cmd.y = y; cmd.w = w; cmd.h = h;
    cmd.a = a; cmd.b = b; cmd.c = c; cmd.d = d; cmd.e = e; cmd.f = f;
    cmd.alpha = alpha; cmd.top = top; cmd.height = height; cmd.left = sourceX; cmd.width = sourceWidth || uv.w;
    cmd.light = light; cmd.face = face; cmd.hero = !!body;
    let start = -16, rayX = 0, rayY = 0;
    if (stops) {
      this.light = stops;
      // Project each corner onto the same diagonal as paintLight. The GPU
      // interpolates the gradient across an unlit, reusable atlas entry.
      const from = .5 + stops.side * (face < 0 ? -.42 : .42);
      const dx = (1 - 2 * from) * (body ? body.w : uv.w), dy = body ? body.h : uv.h;
      const length2 = dx * dx + dy * dy;
      rayX = (body ? w : uv.w) * dx / length2;
      rayY = (body ? h : dy) * dy / length2;
      start = body ? ((x - body.x - from * body.w) * dx + (y - body.y) * dy) / length2 : -from * rayX;
    }
    const data = this.vertices, i = this.count++ * 4 * STRIDE, size = this.size;
    // Half-texel outer inset prevents neighbouring sprites bleeding into
    // one another. Interior foliage bands share the same UV at their join.
    const u0 = (uv.x + sourceX + .5) / size, u1 = (uv.x + sourceX + cmd.width - .5) / size;
    const v0 = (uv.y + top + (sourceWidth || !top ? .5 : 0)) / size;
    const v1 = (uv.y + top + (height || uv.h) - (sourceWidth || !height || top + height >= uv.h ? .5 : 0)) / size;
    corner(data, i, X, Y, u0, v0, alpha, start);
    corner(data, i + STRIDE, X + ax, Y + ay, u1, v0, alpha, start + rayX);
    corner(data, i + 2 * STRIDE, X + bx, Y + by, u0, v1, alpha, start + rayY);
    corner(data, i + 3 * STRIDE, X + ax + bx, Y + ay + by, u1, v1, alpha, start + rayX + rayY);
    return true;
  }

  release() {
    this.light = null;
    this.posed = 0;
    for (let i = 0; i < this.count; i++) this.commands[i].img = null;
    this.count = 0;
  }

  flush() {
    const { count, ctx, gl } = this;
    if (!count) return;
    const w = this.right - this.left, h = this.down - this.up;
    ctx.save();
    try {
      // A reduced terrain buffer can still host a smaller group at native
      // resolution. Never stretch the character layer to make it fit.
      const poses = this.posed >= 5 && count >= 10 && w * h < gl.canvas.width * gl.canvas.height * .3;
      if (!this.failed && (count >= MIN_RUN || poses) && w <= gl.canvas.width && h <= gl.canvas.height) {
        try {
          this.paint(w, h);
          if (!gl.isContextLost()) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;
            ctx.drawImage(gl.canvas, 0, 0, w, h, this.left, this.up, w, h);
            this.drawn += count;
            this.passes++;
            return;
          }
        } catch { this.dispose(); }
      }
      this.skipped += count;
      for (let i = 0; i < count; i++) {
        const r = this.commands[i];
        ctx.setTransform(r.a, r.b, r.c, r.d, r.e, r.f);
        ctx.globalAlpha = r.alpha;
        if (r.hero) finishHeroLight(ctx, r.light, r.face);
        else if (r.height) ctx.drawImage(r.img, r.left, r.top, r.width, r.height, r.x, r.y, r.w, r.h);
        else ctx.drawImage(litActor(r.img, r.light, r.face), r.x, r.y, r.w, r.h);
      }
    } finally {
      ctx.restore();
      this.release();
    }
  }

  paint(w, h) {
    const { gl, shader: p } = this;
    gl.enable(gl.SCISSOR_TEST);
    try {
      gl.scissor(0, gl.canvas.height - h, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(p.program);
      gl.uniform2f(p.Origin, this.left, this.up);
      gl.uniform2f(p.Scale, 2 / gl.canvas.width, -2 / gl.canvas.height);
      gl.uniform1i(p.Atlas, 0);
      if (this.light) {
        gl.uniform4fv(p.Top, this.light.top);
        gl.uniform4fv(p.Shade, this.light.shade);
      }
      gl.bindTexture(gl.TEXTURE_2D, this.atlas);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, this.vertices.subarray(0, this.count * 4 * STRIDE), gl.STREAM_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index);
      gl.enableVertexAttribArray(p.Quad);
      gl.enableVertexAttribArray(p.Effects);
      gl.vertexAttribPointer(p.Quad, 4, gl.FLOAT, false, STRIDE * 4, 0);
      gl.vertexAttribPointer(p.Effects, 2, gl.FLOAT, false, STRIDE * 4, 16);
      gl.enable(gl.BLEND);
      gl.drawElements(gl.TRIANGLES, this.count * 6, gl.UNSIGNED_SHORT, 0);
    } finally {
      gl.disableVertexAttribArray(p.Quad);
      gl.disableVertexAttribArray(p.Effects);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(...ISLAND_OCEAN_RGB, 1);
    }
  }
}
