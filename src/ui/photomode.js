// Postcard mode: snap the world as a postcard to keep or share.
//
// A little camera button sits on the minimap (and the O key works too).
// Pressing it hides the HUD and shows a postcard-shaped viewfinder over the
// live world, so the player can walk into a nicer spot; the shutter then frames
// that view as a postcard (render/postcard.js: "Greetings from <region>", the
// stamp, the game's name and where to play it) and offers Save (a PNG
// download) and Share (the phone's own share sheet, with the picture where the
// browser can send files). Every shared postcard carries the website, so it
// doubles as an advert for the game.
//
// Browser only (main.js calls initPhotoMode); the pure helpers below are what
// the tests drive.
import { postcardCamera } from './postcardCamera.js';
import { gameNow, setGameTimeout } from '../core/loop-controller.js';
import { atIslandSite, islandSiteTile, recordIslandPhoto, RUSHED } from '../game/islandlife.js';
import { activePhotoWalk, photoDusk, recordPhotoStop, rememberPhotoThumbnail } from '../game/photowalk.js';
import { TILE } from '../config.js';
import { keyboardBlocked } from './keyboard.js';
import { typing } from './quickbar.js';
import { motionOff } from './motion.js';
import { composePostcard, photoPostcardSize, arrivalBadge } from '../render/postcard.js';
import { compactPhoto } from '../render/photothumb.js';
import { PHOTO_SHUTTER_MS } from '../render/skillMotions.js';
import { SITE_URL, TAGLINE } from '../data/postcards.js';
import { glyphArtHTML } from '../render/icons.js';

export function photoWalkHint(active, { near, framed, dusk } = {}) {
  if (!active) return 'Find a nice spot, then snap your postcard!';
  const { walk, progress, stop } = active;
  const title = `${progress.step + 1}/${walk.stops.length} · ${stop.name}`;
  if (!near) return `${title}. Walk to the stop, or use Go in Photo walks.`;
  const framing = framed ? 'Framing bonus ready.' : 'Centre the subject for a framing bonus.';
  const light = stop.dusk && !dusk ? ' Dusk (17:00–20:00) adds a light bonus.' : '';
  return `${title}. In range. ${framing}${light}`;
}

/** "a-worthy-postcard-kampong-glam.png" */
export const postcardFileName = (region) =>
  `a-worthy-postcard-${String(region || 'singapore').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`;

/** The words that go with a shared postcard. */
export const shareText = (region) => `Greetings from ${region || 'Singapore'}! ${TAGLINE} – play free at https://${SITE_URL}`;

/** A postcard date, the way a Singapore post office stamps it: "19 NOV 2026". */
export function postmarkDate(d = new Date()) {
  const m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getMonth()];
  return `${d.getDate()} ${m} ${d.getFullYear()}`;
}

/**
 * Paint the postcard for `game`'s current view onto a fresh canvas made by
 * `makeCanvas(w, h)`. Returns the canvas, or null when there is no 2D context.
 */
export function buildPostcard(game, photo, makeCanvas, { vw = 1600, vh = 1000, logo = null, date = postmarkDate() } = {}) {
  const { w, h } = photoPostcardSize(vw, vh);
  const cv = makeCanvas(w, h);
  const g = cv && cv.getContext && cv.getContext('2d');
  if (!g) return null;
  const region = game.currentZoneName || 'Singapore';
  composePostcard(g, w, h, {
    photo, region, badge: arrivalBadge(region), logo, date,
    name: game.player && game.player.name, url: SITE_URL, tagline: TAGLINE,
  });
  return cv;
}

const CAMERA_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.2-1.8h5.4L15.9 6h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" fill="#fff" stroke="#22304A" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12.4" r="3.6" fill="#7FC4D8" stroke="#22304A" stroke-width="1.8"/><circle cx="17" cy="9" r="1" fill="#E0533D"/></svg>';

// Copy the exact view before the shutter animation, without mat, stamp or text.
// Keep portrait and landscape ratios. Cap the extra canvas on HiDPI screens.
function photoPrint(source,make){
  if(!source.width||!source.height)return null;
  const s=Math.min(1,4096/Math.max(source.width,source.height),Math.sqrt(4800000/(source.width*source.height)));
  const cv=make(Math.max(1,Math.round(source.width*s)),Math.max(1,Math.round(source.height*s)));
  const g=cv.getContext('2d');
  if(!g)return null;
  g.drawImage(source,0,0,cv.width,cv.height);
  return cv;
}

export class PhotoMode {
  constructor(game, canvas) {
    this.game = game; this.canvas = canvas;
    this.state = 'off';   // off | framing | preview
    this.blob = null; this.url = null;
    this.capture = null;
    this.logo = null;   // the mascot for the postcard's corner: asked for when postcard mode first opens, not at start-up
    this.walkMode = false;
    this.poseProp = null;
    this.poseTarget = null;
    this._build();
  }

  _build() {
    const btn = document.createElement('button');
    btn.id = 'photo-btn';
    btn.type = 'button';
    btn.title = 'Postcard mode: snap and share this view (O)';
    btn.setAttribute('aria-label', 'Postcard mode');
    btn.innerHTML = glyphArtHTML('ui-photo', CAMERA_SVG, 22);
    btn.addEventListener('click', () => this.open());
    (document.getElementById('minimap-panel') || document.getElementById('game-root') || document.body).appendChild(btn);
    this.btn = btn;

    const el = document.createElement('div');
    el.id = 'photo-mode';
    el.className = 'hidden';
    el.innerHTML = `
      <div class="pm-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="pm-flash" aria-hidden="true"></div>
      <div class="pm-bar pm-framing">
        <p class="pm-hint" role="status">Find a nice spot, then snap your postcard!</p>
        <div class="pm-row">
          <button type="button" class="pm-btn pm-close">Back to game</button>
          <button type="button" class="pm-btn pm-shutter" aria-label="Take postcard">${glyphArtHTML('ui-photo', CAMERA_SVG, 22)} Snap!</button>
        </div>
      </div>
      <div class="pm-preview" role="dialog" aria-label="Your postcard">
        <img class="pm-img" alt="Your postcard" />
        <p class="pm-assignment hidden" role="status"></p>
        <div class="pm-row">
          <button type="button" class="pm-btn pm-retake">Retake</button>
          <button type="button" class="pm-btn pm-save">Save postcard</button>
          <button type="button" class="pm-btn pm-share hidden">Share</button>
        </div>
        <button type="button" class="pm-x close-x" aria-label="Close">${glyphArtHTML('ui-close', '&times;', 40, 'x-art')}</button>
      </div>`;
    document.body.appendChild(el);
    this.el = el;
    this.controls = postcardCamera(this);
    const on = (sel, fn) => el.querySelector(sel).addEventListener('click', fn);
    on('.pm-close', () => this.close());
    on('.pm-x', () => this.close());
    on('.pm-shutter', () => this.snap());
    on('.pm-retake', () => this.frame());
    on('.pm-save', () => this.save());
    on('.pm-share', () => this.share());
    this.game.bus?.on('tick', () => { if (this.walkMode && this.state === 'framing') this.updateHint(); });
    window.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (document.body.classList.contains('title-on')) return;
      if (e.key === 'Escape' && this.state !== 'off') { e.preventDefault(); e.stopPropagation(); this.close(); }
      else if (e.key.toLowerCase() === 'o' && !keyboardBlocked(this.game.ui, this.game)) {
        e.preventDefault();
        if (this.state === 'off') this.open();
        else if (this.state === 'framing') this.snap();
      }
    }, true);
  }

  open(options = {}) {
    const active = activePhotoWalk(this.game);
    this.walkMode = options.walk !== false && !!active && this.game.skills.level('photography') >= active.walk.level;
    this.frame();
  }

  framed(stop) {
    const tile = islandSiteTile(this.game.world, stop), camera = this.game.camera;
    if (!camera) return false;
    const point = camera.worldToScreen((tile.x + .5) * TILE, (tile.y + .5) * TILE);
    const canvas = this.canvas.getBoundingClientRect(), frame = this.el.querySelector('.pm-frame').getBoundingClientRect();
    const x = point.x + canvas.left, y = point.y + canvas.top;
    return frame.width > 0 && frame.height > 0
      && x >= frame.left + frame.width * .12 && x <= frame.right - frame.width * .12
      && y >= frame.top + frame.height * .12 && y <= frame.bottom - frame.height * .12;
  }

  updateHint() {
    const active = this.walkMode ? activePhotoWalk(this.game) : null;
    const near = active && atIslandSite(this.game, active.stop, active.stop.range);
    this.poseTarget = near ? islandSiteTile(this.game.world, active.stop) : null;
    const text = photoWalkHint(active, { near, framed: near && this.framed(active.stop), dusk: active && photoDusk(this.game) });
    const node = this.el.querySelector('.pm-hint');
    const hint = !active && this.game.camera?.view3d ?
      'Drag to turn. Pinch or scroll to zoom. Use Pose for portraits.' : text;
    if (node.textContent !== hint) node.textContent = hint;
  }

  frame() {
    // Start decoding the station sticker before the shutter is pressed.
    arrivalBadge(this.game.currentZoneName);
    if (!this.logo && typeof Image === 'function') { this.logo = new Image(); this.logo.src = 'assets/mascot-login.webp'; }
    this.capture = null;
    this.poseProp = this.game.tinkering?.gadgetFor?.('photography')?.id || 'basic_camera_rig';
    this.state = 'framing';
    this.game.photoMode = true;   // your own name shows over your head for the picture (renderer.js)
    document.body.classList.add('photo-on');
    this.el.classList.remove('hidden', 'previewing', 'flashing');
    this.el.classList.add('framing');
    this.controls.start();
    if (this.walkMode && !activePhotoWalk(this.game)) this.walkMode = false;
    this.updateHint();
  }

  close() {
    this.state = 'off';
    this.capture = null;
    this.game.photoMode = false;
    this.controls.stop();
    document.body.classList.remove('photo-on');
    this.el.classList.add('hidden');
    this.el.classList.remove('framing', 'previewing', 'flashing');
    if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
    this.blob = null;
  }

  snap() {
    if (this.state !== 'framing' || this.capture) return;
    const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const plain=!!this.game.camera?.view3d?.plainPhoto;
    const cv = plain ? photoPrint(this.canvas, make) : buildPostcard(this.game, this.canvas, make, { vw: window.innerWidth, vh: window.innerHeight, logo: this.logo && this.logo.complete && this.logo.naturalWidth ? this.logo : null });
    if (!cv) return;
    this.capture = cv;
    const name=postcardFileName(this.game.currentZoneName);
    this.filename=plain?name.replace('-postcard-','-photo-'):name;
    this.el.querySelector('.pm-save').textContent=plain?'Save photo':'Save postcard';
    const what=plain?'Your photo':'Your postcard';
    this.el.querySelector('.pm-preview').setAttribute('aria-label',what);
    this.el.querySelector('.pm-img').alt=what;
    const active = this.walkMode ? activePhotoWalk(this.game) : null;
    const walkShot = active ? recordPhotoStop(this.game, { framed: this.framed(active.stop) }) : null;
    const subject = active ? null : recordIslandPhoto(this.game);
    this.game.bus?.emit('skillpose', { id: 'photo_snap', prop: this.poseProp, target: this.poseTarget });
    const print = subject?.id ?? (walkShot?.complete ? walkShot.walk.id : null);
    if (print) rememberPhotoThumbnail(this.game, print, compactPhoto(this.canvas, make));
    // The postcard keeps the exact frame tapped. Let the sprite press the
    // shutter before covering the viewfinder with that already captured image.
    const { player } = this.game;
    const showPose = this.poseProp && player?.alive && !player.isMoving && !player.target && !player.action
      && !this.game.playerStun && !motionOff(this.game);
    const revealAt = showPose ? gameNow() + PHOTO_SHUTTER_MS + 75 : 0;
    const flash = () => {
      if (this.capture !== cv) return;
      this.el.classList.remove('flashing'); void this.el.offsetWidth; this.el.classList.add('flashing');
      this.game.audio?.play?.('pickup');   // a little shutter click
    };
    if (showPose) setGameTimeout(flash, PHOTO_SHUTTER_MS); else flash();
    const reveal = (blob) => {
      if (this.capture !== cv) return;
      this.capture = null;
      this.blob = blob;
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(blob);
      this.el.querySelector('.pm-img').src = this.url;
      const result = this.el.querySelector('.pm-assignment');
      // Each stop pays its part of the walk (photowalk.js recordPhotoStop).
      const paid = walkShot ? ` · +${Math.round(walkShot.xp).toLocaleString('en-GB')} XP.${walkShot.share < 1 ? ` ${RUSHED}` : ''}` : '';
      result.textContent = walkShot?.complete ? `${walkShot.walk.name} complete${paid}`
        : walkShot ? `Stop ${walkShot.step}/${walkShot.total} photographed${paid} Next: ${walkShot.next.name}.`
          : active ? 'Take the walk photo at its assigned stop.'
            : subject ? (subject.commission ? `Commission accepted: ${subject.name} · ${subject.coins} coins` : `Album print earned: ${subject.name}`) : '';
      result.classList.toggle('hidden', !result.textContent);
      this.state = 'preview';
      this.el.classList.remove('framing');
      this.el.classList.add('previewing');
      const share = this.el.querySelector('.pm-share');
      share.classList.toggle('hidden', !this._canShare());
    };
    const done = (blob) => {
      if (this.capture !== cv) return;
      if (!blob) { this.capture = null; return; }
      const wait = revealAt - gameNow();
      if (wait > 0 && !motionOff(this.game)) setGameTimeout(() => reveal(blob), wait);
      else reveal(blob);
    };
    if (cv.toBlob) cv.toBlob(done, 'image/png'); else done(null);
  }

  _file() {
    try { return new File([this.blob], this.filename, { type: 'image/png' }); } catch { return null; }
  }

  _canShare() {
    if (!navigator.share) return false;
    const f = this._file();
    try { return !!(f && navigator.canShare && navigator.canShare({ files: [f] })) || !navigator.canShare; } catch { return false; }
  }

  save() {
    if (!this.url) return;
    const a = document.createElement('a');
    a.href = this.url; a.download = this.filename;
    document.body.appendChild(a); a.click(); a.remove();
    this.game.msg?.('Picture saved! Share it with your kakis.');
  }

  async share() {
    const region = this.game.currentZoneName;
    const data = { title: 'A-Worthy Adventure', text: shareText(region), url: `https://${SITE_URL}` };
    const f = this._file();
    try {
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ ...data, files: [f] });
      else await navigator.share(data);
    } catch { /* the player closed the share sheet */ }
  }
}

/** Put the camera button on the HUD (browser only). */
export function initPhotoMode(game, canvas) {
  if (typeof document === 'undefined') return null;
  try { return game.photoCamera = new PhotoMode(game, canvas); } catch (e) { console.error(e); return null; }
}
