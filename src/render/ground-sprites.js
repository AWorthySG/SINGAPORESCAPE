import { TILE } from '../config.js';
import { GroundCompression } from './groundCompression.js';
import { TERRAIN } from '../data/world.js';
import { tileHash } from './terrainfx.js';
import { visitDistrictInlays } from './districtInlays.js';
import { paintDiveShoreInlay, visitDiveShoreTiles } from './diveart.js';
import { visitDryDistrictFloors } from './districtscenery.js';
import { heritageTiles, landmarkPhotoTiles, paintHeritageInlay, paintPhotoInlay } from './heritagewalk.js';
import { GROUND_CHUNK, ISLAND_WATER_DROP } from './island-mesh.js';
import { PORT_CELL, portCell, portPage } from './port-ground.js';

const ATLAS_SIZE = 512;
const STAMP_SCALE = 2;
const STAMP_SIZE = TILE * STAMP_SCALE;
const CELL = STAMP_SIZE + 2;
const CELLS_PER_ROW = Math.floor(ATLAS_SIZE / CELL);
// Hold neighbouring views when a short camera pan or a combat zoom crosses
// the same chunk boundary repeatedly. Each quad has six vec4 vertices.
const HISTORY_VIEWS = 3, HISTORY_BYTES = 2 * 1024 * 1024, QUAD_BYTES = 24 * 4;

const vertex = `
  attribute vec4 aSprite;
  uniform vec2 uWorldCentre, uScreenCentre, uToClip, uPerspective;
  uniform float uTide;
  varying mediump vec2 vUV;
  varying mediump float vOpacity;
  void main() {
    vec2 world = aSprite.xy - uWorldCentre;
    vOpacity = 1.0;
    // Negative U marks the ripple stamp. All corners stay inside the same
    // tile so a moving camera never changes the wave's phase.
    if (aSprite.z < 0.0) {
      vec2 tile = floor(aSprite.xy / ${TILE.toFixed(1)});
      float flow = uTide + dot(tile, vec2(.46, .37));
      float lift = sin(flow);
      world += vec2(cos(flow) * 1.8, lift * 2.2);
      vOpacity = .64 + .36 * lift;
    }
    float q = max(0.2, 1.0 - uPerspective.x * world.y);
    vec2 screen = uScreenCentre * q + vec2(world.x, uPerspective.y * world.y);
    gl_Position = vec4(screen * uToClip + vec2(-q, q), 0.0, q);
    vUV = abs(aSprite.zw);
  }
`;

const fragment = `
  precision mediump float;
  uniform sampler2D uAtlas;
  uniform bool uStraight;
  varying mediump vec2 vUV;
  varying mediump float vOpacity;
  void main() {
    vec4 ink = texture2D(uAtlas, vUV);
    if (uStraight) ink.rgb *= ink.a;
    gl_FragColor = ink * vOpacity;
  }
`;

// The same light and dark brushstrokes as the Canvas water. A narrow quad
// shades only eight pixels of each selected tile instead of the whole sea.
function paintRipple(g) {
  g.fillStyle = 'rgba(30,90,140,.11)';
  g.beginPath();
  g.moveTo(4, 6.2);
  g.quadraticCurveTo(13, 3.2, 29, 5.3);
  g.quadraticCurveTo(14, 4.9, 4, 6.2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.205)';
  g.beginPath();
  g.moveTo(2, 4);
  g.quadraticCurveTo(12, .3, 29, 3.2);
  g.quadraticCurveTo(15, 2.9, 2, 4);
  g.fill();
}

function viewStart(origin) {
  return Math.max(0, Math.floor((origin / TILE - 1) / GROUND_CHUNK) * GROUND_CHUNK);
}

function viewEnd(edge, limit) {
  return Math.min(limit, Math.ceil((edge / TILE + 3) / GROUND_CHUNK) * GROUND_CHUNK);
}

/** Static ground artwork in one shared texture and one draw. The atlas is
 * populated only as a stamp enters view. Geometry stays cached across frames
 * within the same terrain chunks, including sub-tile camera movement. */
export class GroundSpriteBatch {
  constructor(gl, makeProgram) {
    this.gl = gl;
    this.makeProgram = makeProgram;
    this.stamps = new Map();
    this.compression = new GroundCompression(gl);
    this.compressed = false;
    this.paving = [];
    this.pavingTiles = new Set();
    this.count = 0;
    this.history = new Map();
    this.historyBytes = 0;
  }

  _forgetViews() {
    for (const view of this.history.values()) if (view.buffer) this.gl.deleteBuffer(view.buffer);
    this.history.clear();
    this.historyBytes = 0;
  }

  _storeView() {
    const { count, buffer, paving, pavingTiles, x0, y0, x1, y1 } = this;
    this.history.set(`${x0},${y0},${x1},${y1}`, { count, buffer, paving, pavingTiles, x0, y0, x1, y1 });
    this.historyBytes += count * QUAD_BYTES;
    while (this.history.size > HISTORY_VIEWS || this.historyBytes > HISTORY_BYTES) {
      const key = this.history.keys().next().value, view = this.history.get(key);
      if (view.buffer) this.gl.deleteBuffer(view.buffer);
      this.historyBytes -= view.count * QUAD_BYTES;
      this.history.delete(key);
    }
  }

  prepare(world, pj, ox, oy) {
    const page = world.country ? portPage(world) : null;
    if (page !== (this.page || null) || page?.ready !== this.pageReady) {
      // Reuse the same GPU allocation, but discard old views, pending
      // compression and every stamp from the previous country's atlas.
      this.compression.cancel();
      this.world = null;
      this.page = page;
      this.pageReady = page?.ready;
      this.stamps.clear();
      if (this.atlas) {
        this.g.setTransform(1, 0, 0, 1, 0, 0);
        this.g.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
      }
      if (this.pageReady) {
        if (!this.atlas) this._open();
        // Row zero stays free for the animated ripple stamp.
        this.g.drawImage(page.image, 0, PORT_CELL);
        this.atlasDirty = true;
      }
    }
    const x0 = viewStart(ox), y0 = viewStart(oy);
    const x1 = viewEnd(ox + pj.fw, world.width), y1 = viewEnd(oy + pj.fh, world.height);
    if (this.world === world && this.terrain === world.terrain && this.revision === world._objRev) {
      if (this.x0 === x0 && this.x1 === x1 && this.y0 === y0 && this.y1 === y1) return;
      const key = `${x0},${y0},${x1},${y1}`, previous = this.history.get(key);
      if (previous) {
        this.historyBytes -= previous.count * QUAD_BYTES;
        this.history.delete(key);
      }
      this._storeView();
      if (previous) {
        Object.assign(this, previous);
        return;
      }
      this.buffer = null;
      this.paving = [];
      this.pavingTiles = new Set();
    } else this._forgetViews();

    this.paving.length = 0;
    this.pavingTiles.clear();
    const vertices = [];
    const add = (x, y, id, paint) => this._addQuad(vertices, x, y, id, paint);
    if (this.pageReady) this._portPaving(vertices, world, x0, y0, x1, y1);
    if (!page) this._districtPaving(add, world, x0, y0, x1, y1);

    this._ripples(vertices, world, x0, y0, x1, y1);
    this._upload(vertices);
    this.world = world;
    this.terrain = world.terrain;
    this.revision = world._objRev;
    this.x0 = x0; this.x1 = x1; this.y0 = y0; this.y1 = y1;
  }

  _districtPaving(add, world, x0, y0, x1, y1) {
    visitDistrictInlays(world, x0, y0, x1, y1, add);
    for (const { x, y, horizontal, kind } of heritageTiles(world, x0, y0, x1, y1)) {
      add(x, y, `heritage-${horizontal}-${kind || 'grout'}`, (g, px, py) => paintHeritageInlay(g, px, py, horizontal, kind));
    }
    for (const { x, y, id } of landmarkPhotoTiles(world, x0, y0, x1, y1)) {
      const dome = id === 'dome';
      add(x, y, `photo-${dome}`, (g, px, py) => paintPhotoInlay(g, px, py, dome));
    }
    visitDiveShoreTiles(world, x0, y0, x1, y1, (x, y) => add(x, y, 'dive', paintDiveShoreInlay));
    visitDryDistrictFloors(world, x0, y0, x1, y1, (x, y, id, paint) => {
      add(x, y, id, paint);
      this.paving.push({ x, y, id });
      this.pavingTiles.add(y * world.width + x);
    });
  }

  // Ground is flat in both port worlds. Bake the atlas UVs on a chunk
  // change only, in the same vertex buffer and draw as water highlights.
  _portPaving(vertices, world, x0, y0, x1, y1) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const t = world.terrainAt(x, y);
      if (t !== TERRAIN.PATH && t !== TERRAIN.STONE && t !== TERRAIN.WOOD) continue;
      const cell = portCell(world, t, x, y);
      const u = (cell % 4) * PORT_CELL + (x * TILE) % PORT_CELL;
      const v = (1 + Math.floor(cell / 4)) * PORT_CELL + (y * TILE) % PORT_CELL;
      this._quad(vertices, x, y, (u + .5) / ATLAS_SIZE, (v + .5) / ATLAS_SIZE,
        (u + TILE - .5) / ATLAS_SIZE, (v + TILE - .5) / ATLAS_SIZE);
    }
  }

  _upload(vertices) {
    if (vertices.length) {
      const gl = this.gl;
      this.buffer ||= gl.createBuffer();
      if (!this.buffer) throw new Error('Ground sprite buffer unavailable');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      if (this.atlasDirty) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        // Newly painted stamps replace the entire compressed level first.
        // subImage updates are legal only on the ordinary RGBA texture.
        if (this.atlasUploaded && !this.compressed) {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.atlas);
        } else {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.atlas);
        }
        if (gl.getError() !== gl.NO_ERROR) throw new Error('Ground sprite atlas upload failed');
        this.compressed = false;
        this.compression.schedule(this.atlas);
        this.atlasUploaded = true;
        this.atlasDirty = false;
      }
    }
    // A world revision can turn a decorated area into a plain one.
    if (!vertices.length && this.buffer) {
      this.gl.deleteBuffer(this.buffer);
      this.buffer = null;
    }
    this.count = vertices.length / 24;
  }

  _open() {
    const gl = this.gl;
    this.atlas = document.createElement('canvas');
    this.atlas.width = this.atlas.height = ATLAS_SIZE;
    this.g = this.atlas.getContext('2d');
    this.shader = this.makeProgram(gl, vertex, fragment, ['Sprite'], ['WorldCentre', 'ScreenCentre', 'ToClip', 'Perspective', 'Atlas', 'Tide', 'Straight']);
    this.texture = gl.createTexture();
    if (!this.g || !this.shader || !this.texture) throw new Error('Ground sprite atlas unavailable');
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  _stamp(id, paint) {
    const cached = this.stamps.get(id);
    if (cached) return cached;
    if (!this.atlas) this._open();
    const n = this.stamps.size;
    if (n >= CELLS_PER_ROW ** 2) throw new Error('Ground sprite atlas is full');
    const x = n % CELLS_PER_ROW * CELL + 1, y = Math.floor(n / CELLS_PER_ROW) * CELL + 1;
    this.g.setTransform(STAMP_SCALE, 0, 0, STAMP_SCALE, x, y);
    paint(this.g, 0, 0);
    // Sample within the last texel of each cell so continuous grout and
    // pavement edges neither feather into their gutter nor bleed a neighbour.
    const stamp = { x, y, u0: (x + .5) / ATLAS_SIZE, v0: (y + .5) / ATLAS_SIZE,
      u1: (x + STAMP_SIZE - .5) / ATLAS_SIZE, v1: (y + STAMP_SIZE - .5) / ATLAS_SIZE };
    this.stamps.set(id, stamp);
    this.atlasDirty = true;
    return stamp;
  }

  _addQuad(vertices, tx, ty, id, paint) {
    const { u0, v0, u1, v1 } = this._stamp(id, paint);
    this._quad(vertices, tx, ty, u0, v0, u1, v1);
  }

  _quad(vertices, tx, ty, u0, v0, u1, v1) {
    const x = tx * TILE, y = ty * TILE, right = x + TILE, bottom = y + TILE;
    vertices.push(x, y, u0, v0, right, y, u1, v0, x, bottom, u0, v1,
      x, bottom, u0, v1, right, y, u1, v0, right, bottom, u1, v1);
  }

  _ripples(vertices, world, x0, y0, x1, y1) {
    let stamp;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (world.terrainAt(x, y) !== TERRAIN.WATER) continue;
      const seed = tileHash(x, y, 165);
      if (seed <= .58) continue;
      stamp ||= this._stamp('water-ripple', paintRipple);
      const l = x * TILE + .25, r = (x + 1) * TILE - .25;
      const t = y * TILE + ISLAND_WATER_DROP + 4 + seed * 13, b = t + 8;
      const u = -stamp.u0, v = stamp.v0, uu = -stamp.u1, vv = v + 8 * STAMP_SCALE / ATLAS_SIZE;
      vertices.push(l, t, u, v, r, t, uu, v, l, b, u, vv,
        l, b, u, vv, r, t, uu, v, r, b, uu, vv);
    }
  }

  draw(pj, D, W, H, ox, oy) {
    if (!this.count) return;
    const { gl, shader } = this;
    if (this.compression.pending) {
      const smaller = this.compression.take();
      if (smaller) {
        gl.deleteTexture(this.texture);
        this.texture = smaller;
        this.compressed = true;
      }
    }
    gl.useProgram(shader.program);
    gl.uniform1i(shader.Straight, this.compressed ? 1 : 0);
    gl.uniform2f(shader.WorldCentre, ox + pj.fcx, oy + pj.fcy);
    gl.uniform2f(shader.ScreenCentre, pj.scx, pj.scy);
    gl.uniform2f(shader.ToClip, 2 * D / W, -2 * D / H);
    gl.uniform2f(shader.Perspective, pj.k, pj.c);
    gl.uniform1f(shader.Tide, ((this.surfaceTime || 0) * .00115) % (2 * Math.PI));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform1i(shader.Atlas, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(shader.Sprite);
    gl.vertexAttribPointer(shader.Sprite, 4, gl.FLOAT, false, 16, 0);
    gl.enable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, this.count * 6);
    gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(shader.Sprite);
  }

  paintPavingFallback(ctx, ox, oy) {
    for (const { x, y, id } of this.paving) {
      const stamp = this.stamps.get(id);
      ctx.drawImage(this.atlas, stamp.x, stamp.y, STAMP_SIZE, STAMP_SIZE, x * TILE - ox, y * TILE - oy, TILE, TILE);
    }
  }

  dispose() {
    this.compression.cancel();
    this._forgetViews();
    if (this.texture) this.gl.deleteTexture(this.texture);
    if (this.buffer) this.gl.deleteBuffer(this.buffer);
    if (this.shader) this.gl.deleteProgram(this.shader.program);
  }
}
