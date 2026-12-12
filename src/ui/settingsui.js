// The Settings tab in the dock's new look (December 2026, after the Combat
// and Journal tabs): one section at a time behind cream pill tabs, a petrol
// summary banner, a painted picture on each section's card and a short note
// under a setting. ui.js _buildSettingsPanel still builds every row and its
// handler; this only adds the pieces around them. styles/settingspanel.css
// dresses the lot.
import { glyphArtHTML, tabIconSVG } from '../render/icons.js';
import { setText } from './uifx.js';

/** Each section's picture: painted art where there is some, else an emoji
 *  (the picture takes itself away if it can't load, and the emoji shows). */
export const SETTINGS_SECTION_ART = {
  Account: ['ui-account', '&#128100;'],
  Sound: ['skill-music', '&#127925;'],     // the Music skill's kompang drum
  Display: ['ui-photo', '&#128247;'],      // the postcard camera
  Gameplay: ['ui-gameplay', '&#127918;'],
  Help: ['ui-help', ''],
};

export const GRAPHICS_PRESET_NAMES = { high: 'High', performance: 'Performance 2.5D', low: 'Low' };

export function graphicsPreset(game) {
  if (game.lowFx) return 'low';
  return game.performanceDepth ? 'performance' : 'high';
}

/** A short line under a setting, by its label. Rows without one show just
 *  the label (Vibration keeps its own small print, .set-hint). */
export const SETTING_NOTES = {
  Sound: 'Every sound in the game',
  Music: 'Background music',
  Ambience: 'The sounds of the world around you',
  Graphics: 'Performance 2.5D uses lighter effects. Low also flattens the camera.',
  'Depth view': 'Tilt the camera to see further across the world',
  'Camera angle': 'How far the depth view leans back',
  'Minimal HUD': 'Panels tuck away while you explore',
  'XP display': 'How XP gains show on screen',
  'World labels': 'Smart shows only what matters now',
  'Bigger menu text': 'Larger words in the menus',
  'Colour-blind friendly': 'Colours and marks that are easier to tell apart',
  'Reduce motion': 'Fewer flashes, pulses and shakes',
  'Screen shake': 'On big hits and crits',
  'Immersive HUD': 'Some of the HUD fades while you explore; a touch brings it back',
  'Show performance': 'Frame times on screen, to show what is slow',
  'Tap outside a window to close it': 'Off: only the ✕ closes a window',
  Tips: 'Short hints as you play',
};

/** The picture at the start of a section's heading (aria-hidden). */
export function sectionArt(label) {
  const [name, glyph] = SETTINGS_SECTION_ART[label] || ['tab-settings', '&#9881;'];
  const ic = document.createElement('span');
  ic.className = 'set-sec-ic';
  ic.setAttribute('aria-hidden', 'true');
  ic.innerHTML = glyphArtHTML(name, glyph, 40);
  return ic;
}

/** The note under a setting's label, or nothing. */
export const noteHTML = (label) => (SETTING_NOTES[label] ? '<span class="set-desc"></span>' : '');
export function fillNote(row, label) {
  const note = SETTING_NOTES[label];
  if (note) row.querySelector('.set-desc').textContent = note;
}

/** Show one section: its card, and its pill lit. The other cards stay built
 *  (their switches keep working), just hidden. */
export function showSettingsPage(panel, page) {
  for (const c of panel.children) {
    if (c.classList.contains('set-group')) {
      const hide = c.dataset.page !== page;
      if (c.hidden !== hide) c.hidden = hide;
    } else if (c.classList.contains('set-jump')) {
      for (const b of c.children) {
        const on = b.dataset.page === page ? 'true' : 'false';
        if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
      }
    }
  }
}

/** The petrol banner under the pills: the tab's picture, a line on saving,
 *  and pills for sound and graphics. A tap anywhere in the panel redraws the
 *  pills (only what changed), as the switches that move them are all in it. */
export function settingsBanner(game, panel) {
  const el = document.createElement('div');
  el.className = 'set-banner';
  el.innerHTML = `<span class="sb-art" aria-hidden="true">${tabIconSVG('settings', 44)}</span>`
    + '<span class="sb-main"><b>Settings</b><span>Saves as you play</span></span>'
    + '<span class="sb-pills"><span class="sb-pill sb-sound"></span><span class="sb-pill sb-gfx"></span></span>';
  const sound = el.querySelector('.sb-sound'), gfx = el.querySelector('.sb-gfx');
  el.refresh = () => {
    const on = !(game.audio && game.audio.muted), preset = graphicsPreset(game);
    setText(sound, on ? 'Sound on' : 'Muted');
    sound.classList.toggle('on', on);
    setText(gfx, `Graphics: ${GRAPHICS_PRESET_NAMES[preset]}`);
    gfx.classList.toggle('on', preset !== 'low');
  };
  el.refresh();
  // The panel outlives its contents (rebuilt on an accessibility change), so
  // it listens once and asks whichever banner is current.
  panel.setBanner = el;
  if (!panel.setBannerWired) {
    panel.setBannerWired = true;
    panel.addEventListener('click', () => panel.setBanner?.refresh());
  }
  return el;
}
