import { MAX_DPR, PIXEL_BUDGET } from '../render/resolution.js';

// The preview keeps the game's tile axes. x and z run along the ground and y
// measures height. Drawing and pointer picking share this orthographic camera.
const yaw = 25 * Math.PI / 180;
const pitch = 49 * Math.PI / 180;
const sinPitch = Math.sin(pitch), cosPitch = Math.cos(pitch);
const towardCamera = [Math.sin(yaw), Math.cos(yaw)];
const right = [towardCamera[1], 0, -towardCamera[0]];
const up = [-sinPitch * towardCamera[0], cosPitch, -sinPitch * towardCamera[1]];
const eye = [cosPitch * towardCamera[0], sinPitch, cosPitch * towardCamera[1]];
const light = [-0.44, 0.82, 0.36];
const SPRITE_FLOOR = 0.08;
const colours = new Map();

function rgb(colour) {
  if (!colours.has(colour)) {
    let hex = colour.slice(1);
    if (hex.length === 3) hex = [...hex].map((digit) => digit + digit).join('');
    const code = Number.parseInt(hex, 16);
    colours.set(colour, [(code >> 16 & 255) / 255, (code >> 8 & 255) / 255, (code & 255) / 255]);
  }
  return colours.get(colour);
}

export class MeshBuilder {
  constructor() { this.vertices = []; }

  tri(a, b, c, colour) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
    const cx = c[0] - a[0], cy = c[1] - a[1], cz = c[2] - a[2];
    const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx;
    const length = Math.hypot(nx, ny, nz);
    if (length < 1e-7) return;
    const diffuse = Math.max(0, (nx * light[0] + ny * light[1] + nz * light[2]) / length);
    const brightness = 0.79 + diffuse * 0.23 + Math.max(0, ny / length) * 0.06;
    const shade = rgb(colour).map((channel) => Math.min(1, channel * brightness));
    for (const p of [a, b, c]) this.vertices.push(...p, ...shade);
  }

  quad(a, b, c, d, colour) {
    this.tri(a, b, c, colour);
    this.tri(a, c, d, colour);
  }

  box(x, y, z, w, h, d, colour) {
    const l = x - w / 2, r = x + w / 2, n = z - d / 2, s = z + d / 2, top = y + h;
    const a = [l, y, n], b = [r, y, n], c = [r, y, s], e = [l, y, s];
    const at = [l, top, n], bt = [r, top, n], ct = [r, top, s], et = [l, top, s];
    this.quad(at, et, ct, bt, colour);
    this.quad(e, c, ct, et, colour);
    this.quad(c, b, bt, ct, colour);
    this.quad(b, a, at, bt, colour);
    this.quad(a, e, et, at, colour);
    this.quad(a, b, c, e, colour);
  }

  cylinder(x, y, z, radius, height, colour, segments = 12) {
    const top = y + height;
    for (let i = 0; i < segments; i++) {
      const a = i * Math.PI * 2 / segments, b = (i + 1) * Math.PI * 2 / segments;
      const ax = x + Math.cos(a) * radius, az = z + Math.sin(a) * radius;
      const bx = x + Math.cos(b) * radius, bz = z + Math.sin(b) * radius;
      const start = [ax, y, az], end = [bx, y, bz];
      const startTop = [ax, top, az], endTop = [bx, top, bz];
      this.quad(start, startTop, endTop, end, colour);
      this.tri([x, top, z], endTop, startTop, colour);
      this.tri([x, y, z], start, end, colour);
    }
  }

  sphere(x, y, z, rx, ry, rz, colour, segments = 12, bands = 6) {
    const vertex = (band, segment) => {
      const lat = (band / bands - 0.5) * Math.PI;
      const lon = segment * Math.PI * 2 / segments;
      return [x + rx * Math.cos(lat) * Math.cos(lon), y + ry * Math.sin(lat), z + rz * Math.cos(lat) * Math.sin(lon)];
    };
    for (let band = 0; band < bands; band++) {
      for (let segment = 0; segment < segments; segment++) {
        this.quad(vertex(band, segment), vertex(band + 1, segment), vertex(band + 1, segment + 1), vertex(band, segment + 1), colour);
      }
    }
  }
}

const projection = `
  uniform vec3 u_camera, u_right, u_up, u_eye;
  uniform vec2 u_scale;
  vec4 project(vec3 p) {
    vec3 rel = p - u_camera;
    return vec4(dot(rel, u_right) * u_scale.x, dot(rel, u_up) * u_scale.y, -dot(rel, u_eye) / 80.0, 1.0);
  }
`;

const meshVertex = `${projection}
  attribute vec3 a_position, a_colour;
  varying vec3 v_colour;
  void main() {
    v_colour = a_colour;
    gl_Position = project(a_position);
  }
`;
const meshFragment = `
  precision mediump float;
  varying vec3 v_colour;
  void main() { gl_FragColor = vec4(v_colour, 1.0); }
`;

const spriteVertex = `${projection}
  attribute vec2 a_corner;
  uniform vec3 u_position;
  uniform vec2 u_size;
  uniform float u_flip;
  varying vec2 v_uv;
  void main() {
    vec3 p = u_position + u_right * a_corner.x * u_size.x + u_up * a_corner.y * u_size.y;
    v_uv = vec2(0.5 + a_corner.x * u_flip, 1.0 - a_corner.y);
    gl_Position = project(p);
  }
`;
const spriteFragment = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_sprite;
  uniform float u_opacity;
  void main() {
    vec4 tint = texture2D(u_sprite, v_uv);
    if (tint.a < 0.025) discard;
    gl_FragColor = vec4(tint.rgb, tint.a * u_opacity);
  }
`;

const groundVertex = `${projection}
  attribute vec2 a_corner;
  uniform vec3 u_position;
  uniform vec2 u_size;
  varying vec2 v_local;
  void main() {
    vec2 corner = a_corner - vec2(0.0, 0.5);
    v_local = corner * 2.0;
    gl_Position = project(u_position + vec3(corner.x * u_size.x, 0.0, corner.y * u_size.y));
  }
`;
const groundFragment = `
  precision mediump float;
  varying vec2 v_local;
  uniform vec4 u_colour;
  uniform float u_ring;
  void main() {
    float d = length(v_local);
    float shadow = 1.0 - smoothstep(0.22, 1.0, d);
    float ring = smoothstep(0.55, 0.72, d) * (1.0 - smoothstep(0.77, 1.0, d));
    gl_FragColor = vec4(u_colour.rgb, u_colour.a * mix(shadow, ring, u_ring));
  }
`;

function compile(gl, source, type) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Could not compile the 2.5D shader: ${error}`);
  }
  return shader;
}

function program(gl, vertex, fragment, attributes, uniforms = []) {
  const vs = compile(gl, vertex, gl.VERTEX_SHADER), fs = compile(gl, fragment, gl.FRAGMENT_SHADER);
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Could not link the 2.5D shader: ${gl.getProgramInfoLog(p)}`);
  const a = Object.fromEntries(attributes.map((name) => [name, gl.getAttribLocation(p, `a_${name}`)]));
  const u = Object.fromEntries(['camera', 'right', 'up', 'eye', 'scale', ...uniforms].map((name) => [name, gl.getUniformLocation(p, `u_${name}`)]));
  return { p, a, u };
}

export class PreviewRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (!gl) throw new Error('This browser could not open WebGL.');
    this.gl = gl;
    this.mesh = program(gl, meshVertex, meshFragment, ['position', 'colour']);
    this.sprite = program(gl, spriteVertex, spriteFragment, ['corner'], ['position', 'size', 'flip', 'sprite', 'opacity']);
    this.ground = program(gl, groundVertex, groundFragment, ['corner'], ['position', 'size', 'colour', 'ring']);
    this.meshBuffer = gl.createBuffer();
    this.cornerBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cornerBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, 0, 0.5, 0, -0.5, 1, 0.5, 1]), gl.STATIC_DRAW);
    gl.clearColor(0.74, 0.87, 0.85, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.textures = new Map();
    this.visible = [];
    this.count = 0;
    this.zoom = 1;
    this.setCamera(0, 0);
    this.resize();
  }

  resize() {
    const { canvas, gl } = this;
    this.width = Math.max(1, canvas.clientWidth);
    this.height = Math.max(1, canvas.clientHeight);
    const budget = Math.sqrt(PIXEL_BUDGET / (this.width * this.height));
    const density = Math.min(globalThis.devicePixelRatio || 1, MAX_DPR, budget);
    const w = Math.max(1, Math.floor(this.width * density));
    const h = Math.max(1, Math.floor(this.height * density));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, w, h);
    this.setZoom(this.zoom);
  }

  setZoom(zoom) {
    this.zoom = zoom;
    this.pixelsPerTile = Math.min(this.height / 15.5, this.width / 12.5) * zoom;
  }

  setCamera(x, z) { this.cameraX = x; this.cameraZ = z; }

  project(x, y, z) {
    const dx = x - this.cameraX, dz = z - this.cameraZ, scale = this.pixelsPerTile;
    return {
      x: this.width / 2 + (dx * right[0] + dz * right[2]) * scale,
      y: this.height / 2 - (dx * up[0] + y * up[1] + dz * up[2]) * scale,
    };
  }

  groundAt(cssX, cssY, y = 0) {
    const across = (cssX - this.width / 2) / this.pixelsPerTile;
    const toward = ((cssY - this.height / 2) / this.pixelsPerTile + y * cosPitch) / sinPitch;
    return {
      x: this.cameraX + across * right[0] + toward * towardCamera[0],
      z: this.cameraZ + across * right[2] + toward * towardCamera[1],
    };
  }

  setScene(builder) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.meshBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.vertices), gl.STATIC_DRAW);
    this.count = builder.vertices.length / 6;
  }

  _use(shader) {
    const { gl, pixelsPerTile: scale } = this;
    const { p, u } = shader;
    gl.useProgram(p);
    gl.uniform3f(u.camera, this.cameraX, 0, this.cameraZ);
    gl.uniform3fv(u.right, right);
    gl.uniform3fv(u.up, up);
    gl.uniform3fv(u.eye, eye);
    gl.uniform2f(u.scale, 2 * scale / this.width, 2 * scale / this.height);
  }

  _corners(attribute) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cornerBuffer);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  }

  _texture(url) {
    let entry = this.textures.get(url);
    if (!entry) {
      const image = new Image();
      entry = { image, texture: null };
      this.textures.set(url, entry);
      image.src = url;
    }
    const { image } = entry;
    if (!image?.complete || !image.naturalWidth) return entry.texture;
    // Upload during a draw, so a download finishing while asleep cannot wake the GPU.
    const { gl } = this, texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    entry.image = null;
    return entry.texture = texture;
  }

  _show(sprite) {
    const p = this.project(sprite.x, sprite.y ?? SPRITE_FLOOR, sprite.z);
    const w = sprite.width * this.pixelsPerTile, h = sprite.height * this.pixelsPerTile;
    return p.x + w >= 0 && p.x - w <= this.width && p.y >= -w && p.y - h <= this.height;
  }

  render(sprites, time = 0, markers = []) {
    const { gl, mesh, sprite, ground, visible } = this;
    if (gl.isContextLost()) return;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this._use(mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.meshBuffer);
    gl.enableVertexAttribArray(mesh.a.position);
    gl.enableVertexAttribArray(mesh.a.colour);
    gl.vertexAttribPointer(mesh.a.position, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(mesh.a.colour, 3, gl.FLOAT, false, 24, 12);
    gl.drawArrays(gl.TRIANGLES, 0, this.count);
    gl.disableVertexAttribArray(mesh.a.position);
    gl.disableVertexAttribArray(mesh.a.colour);

    visible.length = 0;
    for (const object of sprites) if (this._show(object)) visible.push(object);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    this._use(ground);
    this._corners(ground.a.corner);
    gl.uniform4f(ground.u.colour, 0.14, 0.20, 0.30, 0.24);
    gl.uniform1f(ground.u.ring, 0);
    for (const object of visible) {
      if (object.shadow === false) continue;
      gl.uniform3f(ground.u.position, object.x, object.shadowY ?? 0.055, object.z);
      gl.uniform2f(ground.u.size, object.width * 0.96, object.width * 0.58);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.uniform1f(ground.u.ring, 1);
    for (const marker of markers) {
      const size = marker.size ?? 0.9;
      const [r, g, b] = rgb(marker.colour ?? '#fff4ad');
      gl.uniform4f(ground.u.colour, r, g, b, marker.opacity ?? 0.8 + Math.sin(time / 110) * 0.12);
      gl.uniform3f(ground.u.position, marker.x, marker.y ?? 0.07, marker.z);
      gl.uniform2f(ground.u.size, size, size);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disableVertexAttribArray(ground.a.corner);

    // Parallel portrait planes sort by their distance along the camera axis.
    // Leave opaque geometry in the depth buffer to hide a sprite behind a wall.
    visible.sort((a, b) => (a.x - b.x) * eye[0] + ((a.y ?? SPRITE_FLOOR) - (b.y ?? SPRITE_FLOOR)) * eye[1] + (a.z - b.z) * eye[2]);
    this._use(sprite);
    this._corners(sprite.a.corner);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(sprite.u.sprite, 0);
    for (const object of visible) {
      const tex = object.image && this._texture(object.image);
      if (!tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform3f(sprite.u.position, object.x, object.y ?? SPRITE_FLOOR, object.z);
      gl.uniform2f(sprite.u.size, object.width, object.height);
      gl.uniform1f(sprite.u.flip, object.flip ? -1 : 1);
      gl.uniform1f(sprite.u.opacity, object.opacity ?? 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disableVertexAttribArray(sprite.a.corner);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}
