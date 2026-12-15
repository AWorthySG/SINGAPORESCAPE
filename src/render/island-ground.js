import { TILE } from '../config.js';
import { MAX_LEVEL, RELIEF_STEP } from '../game/relief.js';
import { GROUND_CHUNK, ISLAND_OCEAN_RGB, buildGroundChunk } from './island-mesh.js';
import { GroundSpriteBatch } from './ground-sprites.js';
import { SpriteBatch } from './sprite-batch.js';
import { EffectBatch, GroundTimer } from './effectBatch.js';

const CHUNK_PX = GROUND_CHUNK * TILE;
const MAX_LIFT = (MAX_LEVEL + 1) * RELIEF_STEP;
const CHUNK_CACHE_CAP = 48;
const WARM_CHUNK_CAP = 24;
const WARM_CHUNK_RADIUS = 4;
const FLOATS_PER_VERTEX = 6;
// One opaque RGBA copy at most. Don't allocate for short stops or large
// displays, and leave the compact texture budget entirely to sprite atlases.
const GATHER_STILL_FRAMES = 16;
const GATHER_MAX_PIXELS = 2304 * 1024;

function groundChunkBounds(world, ox, oy, width, height, out) {
  out.x0 = Math.max(0, Math.floor((ox - TILE) / CHUNK_PX));
  out.y0 = Math.max(0, Math.floor((oy - TILE) / CHUNK_PX));
  out.x1 = Math.min(Math.ceil(world.width / GROUND_CHUNK) - 1, Math.floor((ox + width + TILE) / CHUNK_PX));
  out.y1 = Math.min(Math.ceil(world.height / GROUND_CHUNK) - 1, Math.floor((oy + height + MAX_LIFT + TILE) / CHUNK_PX));
  return out;
}

function arrivalOrigin(centre, flatCentre, view, span) {
  const origin = centre - flatCentre;
  return span > view ? Math.max(0, Math.min(span - view, origin)) : origin;
}

/** The first ground rectangle the snapped camera can see at a landing. */
export function arrivalGroundOrigin(world, tile, pj, out) {
  out.x = arrivalOrigin((tile.x + .5) * TILE, pj.fcx, pj.fw, world.width * TILE);
  out.y = arrivalOrigin((tile.y + .5) * TILE, pj.fcy, pj.fh, world.height * TILE);
  return out;
}

// projection.js works in screen pixels. Its scale is 1 / q, so give the GPU
// q as the clip-space w and undo the divide in x and y before clipping. Nearer
// tiles win at the same projected row, even when a cliff lifts them over the
// ground behind them. Use actual z for depth and lifted z for the picture.
const terrainVertex = `
  attribute vec3 aPosition, aColour;
  uniform vec2 uWorldCentre, uScreenCentre, uToClip;
  uniform vec2 uPerspective;
  uniform float uDepthRange;
  varying mediump vec3 vColour;
  void main() {
    vec2 world = aPosition.xy - uWorldCentre;
    float v = world.y - aPosition.z;
    float q = max(0.2, 1.0 - uPerspective.x * v);
    vec2 screen = uScreenCentre * q + vec2(world.x, uPerspective.y * v);
    gl_Position = vec4(screen * uToClip + vec2(-q, q), -world.y * q / uDepthRange, q);
    vColour = aColour;
  }
`;

const terrainFragment = `
  precision mediump float;
  varying mediump vec3 vColour;
  void main() { gl_FragColor = vec4(vColour, 1.0); }
`;

const overlayVertex = `
  attribute vec2 aCorner;
  void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }
`;

// Invert the same projection for the existing effects painted onto the flat
// canvas: water strokes, shadows, paths and combat telegraphs. The texture's
// first row is the top of that canvas; gl_FragCoord starts at the bottom.
const overlayFragment = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform vec2 uScreenCentre, uFlatCentre, uPerspective, uToUV, uToScreen;
  uniform float uHeight;
  uniform sampler2D uDecals;
  void main() {
    vec2 screen = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) * uToScreen;
    vec2 offset = screen - uScreenCentre;
    float v = offset.y / (uPerspective.y + uPerspective.x * offset.y);
    float q = max(0.2, 1.0 - uPerspective.x * v);
    vec2 uv = (uFlatCentre + vec2(offset.x * q, v)) * uToUV;
    if (min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) > 1.0) discard;
    gl_FragColor = texture2D(uDecals, uv);
  }
`;

function shader(gl, type, source) {
  const value = gl.createShader(type);
  gl.shaderSource(value, source);
  gl.compileShader(value);
  if (gl.getShaderParameter(value, gl.COMPILE_STATUS)) return value;
  gl.deleteShader(value);
  return null;
}

function program(gl, vertex, fragment, attributes, uniforms) {
  const vs = shader(gl, gl.VERTEX_SHADER, vertex), fs = shader(gl, gl.FRAGMENT_SHADER, fragment);
  const value = vs && fs ? gl.createProgram() : null;
  if (value) {
    gl.attachShader(value, vs);
    gl.attachShader(value, fs);
    gl.linkProgram(value);
  }
  if (vs) gl.deleteShader(vs);
  if (fs) gl.deleteShader(fs);
  if (!value) return null;
  if (!gl.getProgramParameter(value, gl.LINK_STATUS)) { gl.deleteProgram(value); return null; }
  const info = { program: value };
  for (const name of attributes) info[name] = gl.getAttribLocation(value, `a${name}`);
  for (const name of uniforms) info[name] = gl.getUniformLocation(value, `u${name}`);
  return info;
}

export class IslandGround {
  constructor(onContextChange) {
    this.canvas = null;
    this.gl = null;
    this.attempted = false;
    this.onContextChange = onContextChange;
    this.chunks = new Map();
    this._drawList = [];
    this._viewId = 0;
    this.world = this.terrain = this.relief = null;
    this._layers = [];
    this.groundSpriteCount = 0;
    // Settings > Show performance (ui/perfhud.js) sets `timing`: then the copy
    // of this canvas onto the screen and the ground-effects upload are timed
    // (ms, added up until the readout takes them). Off, no clock is read.
    this.timing = false;
    this.copyMs = this.uploadMs = 0;
    this.layerPx = 0;   // the ground-effects layer drawn this frame (0: none, a flat view)
  }

  get ready() {
    if (!this.attempted) this._open();
    return !!this.gl && !this.gl.isContextLost();
  }

  _open() {
    this.attempted = true;
    if (typeof document === 'undefined') return;
    try {
      if (!this.canvas) {
        const canvas = this.canvas = document.createElement('canvas');
        canvas.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          this._groundSprites?.compression.cancel();
          // After a lost context, restore with a smaller texture budget.
          this._lostContext = true;
          this._stillGround = null;
          this.effects?.retire();
          this.effects = this.timer = null;
          this.gl = null;
          this.chunks.clear();
          this._drawList.length = 0;
          this._groundSprites = null;
          this._sprites = null;
          this.groundSpriteCount = 0;
          this.onContextChange?.(false);
        });
        canvas.addEventListener('webglcontextrestored', () => {
          this._open();
          this.onContextChange?.(!!this.gl);
        });
      }
      // The island is opaque. A later pass reuses this buffer for transparent
      // sprite groups without another context or another full-size surface.
      const gl = this.canvas.getContext('webgl', { alpha: true, antialias: false, depth: true });
      if (!gl || gl.isContextLost()) return;
      const ground = program(gl, terrainVertex, terrainFragment, ['Position', 'Colour'], ['WorldCentre', 'ScreenCentre', 'ToClip', 'Perspective', 'DepthRange']);
      const overlay = program(gl, overlayVertex, overlayFragment, ['Corner'], ['ScreenCentre', 'FlatCentre', 'Perspective', 'ToUV', 'ToScreen', 'Height', 'Decals']);
      if (!ground || !overlay) {
        if (ground) gl.deleteProgram(ground.program);
        if (overlay) gl.deleteProgram(overlay.program);
        return;
      }
      const corners = gl.createBuffer();
      const texture = gl.createTexture();
      if (!corners || !texture) {
        if (corners) gl.deleteBuffer(corners);
        if (texture) gl.deleteTexture(texture);
        gl.deleteProgram(ground.program);
        gl.deleteProgram(overlay.program);
        return;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // Border water vertices use this same colour, so the sea continues
      // beyond the loaded map without building or caching extra chunks.
      gl.clearColor(...ISLAND_OCEAN_RGB, 1);
      this.ground = ground;
      this.overlay = overlay;
      this.corners = corners;
      this.texture = texture;
      // The first ground-effects layer to arrive takes this texture.
      this._layers = [{ canvas: null, texture, width: 0, height: 0, version: undefined }];
      this.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      this._groundSprites = null;
      this._groundSpritesUnavailable = false;
      this._sprites = null;
      this.timer = new GroundTimer(gl);
      this.effects = new EffectBatch(gl, program);
      this.gl = gl;
    } catch {
      this.gl = null;
    }
  }

  _chunk(world, cx, cy) {
    const { gl, chunks } = this;
    const key = `${cx},${cy}`;
    let chunk = chunks.get(key);
    if (chunk) {
      chunks.delete(key);
    } else {
      const mesh = buildGroundChunk(world, cx, cy);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
      chunk = { buffer, count: mesh.length / FLOATS_PER_VERTEX };
    }
    chunks.set(key, chunk);
    return chunk;
  }

  _drawGround(pj, D, W, H, world, ox, oy) {
    const { gl, ground, chunks } = this;
    if (this.world !== world || this.terrain !== world.terrain || this.relief !== world.relief) {
      for (const chunk of chunks.values()) gl.deleteBuffer(chunk.buffer);
      chunks.clear();
      this._drawList.length = 0;
      this.world = world;
      this.terrain = world.terrain;
      this.relief = world.relief;
      this._warmJob = null;
    }
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(ground.program);
    gl.uniform2f(ground.WorldCentre, ox + pj.fcx, oy + pj.fcy);
    gl.uniform2f(ground.ScreenCentre, pj.scx, pj.scy);
    gl.uniform2f(ground.ToClip, 2 * D / W, -2 * D / H);
    gl.uniform2f(ground.Perspective, pj.k, pj.c);
    gl.uniform1f(ground.DepthRange, pj.fh + MAX_LIFT + 2 * CHUNK_PX);
    gl.enableVertexAttribArray(ground.Position);
    gl.enableVertexAttribArray(ground.Colour);
    const { x0, y0, x1, y1 } = groundChunkBounds(world, ox, oy, pj.fw, pj.fh, this._groundBounds ||= {});
    // The camera moves continuously, but the visible mesh list only changes
    // at chunk boundaries. Reuse the VBOs in draw order between crossings.
    const list = this._drawList;
    if (!list.length || this._x0 !== x0 || this._y0 !== y0 || this._x1 !== x1 || this._y1 !== y1) {
      this._x0 = x0; this._x1 = x1; this._y0 = y0; this._y1 = y1;
      this._viewId++;
      list.length = 0;
      for (let cy = y0; cy <= y1; cy++) {
        for (let cx = x0; cx <= x1; cx++) {
          const chunk = this._chunk(world, cx, cy);
          chunk.visibleAt = this._viewId;
          list.push(chunk);
        }
      }
      this._visibleChunks = list.length;
      this._prune();
    }
    for (const chunk of list) {
      gl.bindBuffer(gl.ARRAY_BUFFER, chunk.buffer);
      gl.vertexAttribPointer(ground.Position, 3, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, 0);
      gl.vertexAttribPointer(ground.Colour, 3, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, 12);
      gl.drawArrays(gl.TRIANGLES, 0, chunk.count);
    }
    gl.disableVertexAttribArray(ground.Position);
    gl.disableVertexAttribArray(ground.Colour);
    gl.disable(gl.DEPTH_TEST);
  }

  _prune() {
    const { gl, chunks } = this;
    // An arrival preview cannot evict a buffer still in the active draw list.
    // If the whole view exceeds the usual cap, retain only visible buffers.
    const limit = Math.max(this._compact ? 24 : CHUNK_CACHE_CAP, this._drawList.length);
    if (chunks.size <= limit) return;
    for (const [key, chunk] of chunks) {
      if (chunks.size <= limit) break;
      if (chunk.visibleAt === this._viewId) continue;
      gl.deleteBuffer(chunk.buffer);
      chunks.delete(key);
    }
  }

  /** Spend one frame's spare time on the closest missing chunk of an arrival
   * view. Use the same projection, edge clamp and relief margin as the draw. */
  warm(world, tile, pj, warmDetail) {
    if (!tile || !pj?.fw || !pj.fh || !world.inBounds(tile.x, tile.y) || !this.gl || this.gl.isContextLost()
        || this.world !== world || this.terrain !== world.terrain || this.relief !== world.relief) return false;
    const limit = Math.min(WARM_CHUNK_CAP, (this._compact ? 24 : CHUNK_CACHE_CAP) - this._visibleChunks);
    if (limit <= 0) return false;
    const { x: ox, y: oy } = arrivalGroundOrigin(world, tile, pj, this._arrivalOrigin ||= {});
    const tx = Math.floor(tile.x / GROUND_CHUNK), ty = Math.floor(tile.y / GROUND_CHUNK);
    const { x0, y0, x1, y1 } = groundChunkBounds(world, ox, oy, pj.fw, pj.fh, this._warmBounds ||= {});
    let job = this._warmJob;
    if (!job || job.tx !== tx || job.ty !== ty || job.x0 !== x0 || job.y0 !== y0 || job.x1 !== x1 || job.y1 !== y1) {
      const candidates = [];
      for (let cy = Math.max(y0, ty - WARM_CHUNK_RADIUS); cy <= Math.min(y1, ty + WARM_CHUNK_RADIUS); cy++) {
        for (let cx = Math.max(x0, tx - WARM_CHUNK_RADIUS); cx <= Math.min(x1, tx + WARM_CHUNK_RADIUS); cx++) {
          candidates.push({ cx, cy, key: `${cx},${cy}`, distance: Math.abs(cx - tx) + Math.abs(cy - ty) });
        }
      }
      candidates.sort((a, b) => a.distance - b.distance);
      this._warmJob = job = { tx, ty, x0, y0, x1, y1, candidates };
    }
    const count = Math.min(limit, job.candidates.length);
    for (let i = 0; i < count; i++) {
      const next = job.candidates[i];
      if (!this.chunks.has(next.key)) {
        this._chunk(world, next.cx, next.cy);
        this._prune();
        return true;
      }
    }
    // The shore's reflection and foam plan is cached separately. Give it the
    // same spare turn only after the landing's terrain buffers are ready.
    if (warmDetail) for (let i = 0; i < count; i++) {
      const { cx, cy } = job.candidates[i];
      if (warmDetail(world, cx, cy, i)) return true;
    }
    return false;
  }

  // The ground-effects layer comes from one of DepthView's two canvases (full
  // detail, or capped for slow frames). Each has a texture of its own at its
  // own size, so switching between them uploads into a texture that already
  // fits instead of reallocating one. The latest used comes first.
  _layerFor(canvas) {
    const { gl } = this, layers = this._layers;
    let layer = layers[0];
    if (layer?.canvas !== canvas) {
      let i = 1;
      while (i < layers.length && layers[i].canvas !== canvas) i++;
      if (i < layers.length) layer = layers.splice(i, 1)[0];
      else if (layers.length && (layers.length >= 2 || !layers[layers.length - 1].canvas)) {
        // An unclaimed texture, or (a third canvas) the one used longest ago.
        layer = layers.pop();
        layer.canvas = canvas; layer.width = layer.height = 0; layer.version = undefined;
      } else layer = { canvas, texture: this._layerTexture(), width: 0, height: 0, version: undefined };
      layers.unshift(layer);
    }
    // A canvas DepthView has let go (sized to nothing, short of memory) gives
    // its texture's memory back too.
    const other = layers[1];
    if (other && other.width > 1 && other.canvas && !other.canvas.width) {
      gl.bindTexture(gl.TEXTURE_2D, other.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      other.width = other.height = 1;
    }
    return layer;
  }

  _layerTexture() {
    const gl = this.gl, texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return texture;
  }

  _drawOverlay(pj, D, W, H, canvas, G) {
    const { gl, overlay, canvas: output } = this;
    gl.activeTexture(gl.TEXTURE0);
    const layer = this._layerFor(canvas);
    gl.bindTexture(gl.TEXTURE_2D, layer.texture);
    // Upload the ground-effects layer only when it was painted again since the
    // last upload (DepthView.begin counts each painting in layerVersion). A
    // canvas without a version is uploaded every time, as before.
    const version = canvas.layerVersion;
    const t0 = this.timing ? performance.now() : 0;
    if (layer.width !== canvas.width || layer.height !== canvas.height) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      layer.width = canvas.width;
      layer.height = canvas.height;
      this.overlayUploads = (this.overlayUploads || 0) + 1;
    } else if (version === undefined || version !== layer.version) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      this.overlayUploads = (this.overlayUploads || 0) + 1;
    }
    if (this.timing) this.uploadMs += performance.now() - t0;
    layer.version = version;
    this.layerPx = canvas.width * canvas.height;
    gl.useProgram(overlay.program);
    gl.uniform1i(overlay.Decals, 0);
    gl.uniform2f(overlay.ToScreen, W / (D * output.width), H / (D * output.height));
    gl.uniform1f(overlay.Height, output.height);
    gl.uniform2f(overlay.ScreenCentre, pj.scx, pj.scy);
    gl.uniform2f(overlay.FlatCentre, pj.fcx, pj.fcy);
    gl.uniform2f(overlay.Perspective, pj.k, pj.c);
    gl.uniform2f(overlay.ToUV, G / canvas.width, G / canvas.height);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corners);
    gl.enableVertexAttribArray(overlay.Corner);
    gl.vertexAttribPointer(overlay.Corner, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(overlay.Corner);
  }

  prepareGroundSprites(world, pj, ox, oy) {
    if (!this.gl || this._groundSpritesUnavailable || !world.terrainAt) return null;
    const batch = this._groundSprites ||= new GroundSpriteBatch(this.gl, program);
    try {
      batch.prepare(world, pj, ox, oy);
      return batch;
    } catch {
      batch.dispose();
      this._groundSprites = null;
      this._groundSpritesUnavailable = true;
      return null;
    }
  }

  // At a frame boundary no sprite run is in flight. Keep the compact atlas
  // through short recoveries, avoiding repeated reallocations in one fight.
  textureBudget(time, pressure) {
    if (pressure) this._lastPressure = time;
    const compact = this._lostContext || pressure || time - (this._lastPressure ?? -Infinity) < 60000;
    if (this._compact === compact) return;
    this._compact = compact;
    if (compact) {
      this._dropStillGround();
      this._prune();
      this._groundSprites?._forgetViews();
    }
    if (this._sprites && !this._sprites.failed && !this._smallDevice && this.maxTextureSize > 1024) {
      this._sprites.dispose();
      this._sprites = null;
    }
  }

  get groundTextureMode() {
    const batch = this._groundSprites;
    return batch?.compressed ? batch.compression.format.name : batch?.atlasUploaded ? 'RGBA' : 'Idle';
  }

  beginSprites(ctx, crowded) {
    const gl = this.gl;
    if (!gl || !crowded || !ctx.getTransform || !ctx.imageSmoothingEnabled || this._sprites?.failed) return null;
    if (!this._sprites) {
      this._smallDevice ??= typeof navigator !== 'undefined' && navigator.deviceMemory <= 4;
      const compact = this._compact || this._smallDevice;
      const size = Math.min(this.maxTextureSize, compact ? 1024 : 2048);
      const sprites = this._sprites = new SpriteBatch(gl, size);
      try { sprites.open(program); } catch { sprites.dispose(); return null; }
    }
    return this._sprites.begin(ctx);
  }

  get batchedSprites() { return this._sprites?.drawn || 0; }
  get gpuMs() { return this.timer?.ms ?? null; }

  /** The graphics chip's name for the performance readout, or null. The
   *  unmasked name where the browser gives it (Chrome, Safari), else the
   *  plain RENDERER string (Firefox's is already a real one). Read once. */
  get gpuName() {
    if (this._gpuName !== undefined) return this._gpuName;
    const gl = this.gl;
    if (!gl) return null;   // not cached: WebGL may yet arrive
    let name = null;
    try {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      name = (info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER);
    } catch { name = null; }
    return this._gpuName = typeof name === 'string' && name ? name : null;
  }
  get effectMode() { return this.effects?.mode || 'Canvas'; }
  get effectCount() { return this.effects?.drawn || 0; }

  _dropStillGround() {
    if (this._stillGround?.texture) this.gl.deleteTexture(this._stillGround.texture);
    this._stillGround = null;
  }

  // Cache only the opaque colour mesh, before any animated water, paving,
  // shadows, actor or gameplay overlay. Both projection objects are mutable.
  _terrainPass(pj, D, W, H, world, ox, oy, width, height, gathering) {
    const { gl, overlay } = this;
    if (!gathering || this._compact || this._stillUnavailable || width * height > GATHER_MAX_PIXELS ||
        width > this.maxTextureSize || height > this.maxTextureSize || !gl.copyTexImage2D) {
      if (this._stillGround) this._dropStillGround();
      return this._drawGround(pj, D, W, H, world, ox, oy);
    }

    let view = this._stillGround;
    if (!view || this.world !== world || this.terrain !== world.terrain || this.relief !== world.relief ||
        view.ox !== ox || view.oy !== oy || view.D !== D || view.W !== W || view.H !== H ||
        view.width !== width || view.height !== height || view.fw !== pj.fw || view.fh !== pj.fh ||
        view.fcx !== pj.fcx || view.fcy !== pj.fcy || view.scx !== pj.scx || view.scy !== pj.scy ||
        view.k !== pj.k || view.c !== pj.c) {
      if (view?.texture) this._dropStillGround();
      view = this._stillGround = { ox, oy, D, W, H, width, height, frames: 0,
        fw: pj.fw, fh: pj.fh, fcx: pj.fcx, fcy: pj.fcy, scx: pj.scx, scy: pj.scy, k: pj.k, c: pj.c };
    }
    if (view.texture) {
      // Identity projection through the existing full-screen pass. The copy
      // has GL's bottom-left origin, so cancel the Canvas vertical flip.
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, view.texture);
      gl.useProgram(overlay.program);
      gl.uniform1i(overlay.Decals, 0);
      gl.uniform2f(overlay.ToScreen, 1, -1);
      gl.uniform1f(overlay.Height, 0);
      gl.uniform2f(overlay.ScreenCentre, 0, 0);
      gl.uniform2f(overlay.FlatCentre, 0, 0);
      gl.uniform2f(overlay.Perspective, 0, 1);
      gl.uniform2f(overlay.ToUV, 1 / width, 1 / height);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.corners);
      gl.enableVertexAttribArray(overlay.Corner);
      gl.vertexAttribPointer(overlay.Corner, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(overlay.Corner);
      return;
    }
    this._drawGround(pj, D, W, H, world, ox, oy);
    if (++view.frames < GATHER_STILL_FRAMES) return;
    try {
      // GPU-to-GPU. A device unable to allocate this optional texture keeps
      // its normal mesh path, including the frame already drawn above.
      if (!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) throw new Error('Low precision');
      view.texture = gl.createTexture();
      if (!view.texture) throw new Error('No texture');
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, view.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, width, height, 0);
      if (gl.getError() !== gl.NO_ERROR) throw new Error('No ground copy');
    } catch {
      this._dropStillGround();
      this._stillUnavailable = true;
    }
  }

  /** Draw visible terrain and flat decals into one offscreen frame. The
   * renderer can use the regular Canvas path when this returns false. */
  warp(ctx, pj, D, W, H, world, ox, oy, overlayCanvas, G, scale = 1, batch = null, gathering = false) {
    this.groundSpriteCount = 0;
    this.layerPx = 0;
    if (this._sprites) this._sprites.drawn = 0;
    if (!this.ready || !W || !H) return false;
    const { canvas, gl } = this;
    if (overlayCanvas && (overlayCanvas.width > this.maxTextureSize || overlayCanvas.height > this.maxTextureSize)) return false;
    try {
      const width = Math.max(1, Math.round(W * scale)), height = Math.max(1, Math.round(H * scale));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      if (gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) return false;
      gl.viewport(0, 0, width, height);
      this.timer?.start();
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Projection uses the displayed size. The viewport can shade fewer
      // pixels while sprites, ground cues and input keep their screen positions.
      this._terrainPass(pj, D, W, H, world, ox, oy, width, height, gathering);
      batch?.draw(pj, D, W, H, ox, oy);
      if (overlayCanvas?.width && overlayCanvas?.height) this._drawOverlay(pj, D, W, H, overlayCanvas, G || D);
      this.timer?.finish();
      if (gl.isContextLost()) return false;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // The copy of WebGL's picture into the 2D canvas: timed for the
      // performance readout, where a phone's browser may stall on it.
      if (this.timing) {
        const t0 = performance.now();
        ctx.drawImage(canvas, 0, 0, W, H);
        this.copyMs += performance.now() - t0;
      } else ctx.drawImage(canvas, 0, 0, W, H);
      this.groundSpriteCount = batch?.count || 0;
      return true;
    } catch {
      this.timer?.finish();
      this.effects?.retire();
      this.effects = this.timer = null;
      this._dropStillGround();
      for (const chunk of this.chunks.values()) gl.deleteBuffer(chunk.buffer);
      this.chunks.clear();
      this._drawList.length = 0;
      gl.deleteBuffer(this.corners);
      for (const layer of this._layers) gl.deleteTexture(layer.texture);
      this._layers = [];
      gl.deleteProgram(this.ground.program);
      gl.deleteProgram(this.overlay.program);
      this._groundSprites?.dispose();
      this._groundSprites = null;
      this._sprites?.dispose();
      this._sprites = null;
      this.gl = null;
      return false;
    }
  }
}
