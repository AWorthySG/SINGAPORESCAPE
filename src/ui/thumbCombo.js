import { TICK_MS } from '../config.js';
import { MANUAL_COMBO_MS } from '../game/manualCombos.js';

// Two lines fit even on a technique button. Keep the primary reward under
// the thumb, with duration and bonus SP in the spoken label and skill guide.
const names = {
  power: 'Dmg', pierce: 'Pierce', precision: 'Crit', haste: 'Speed',
  leech: 'Drain', thorns: 'Reflect', ward: 'Guard', evade: 'Dodge',
  mend: 'Life', focus: 'SP', recycle: 'Opener', special: 'Spec',
};

export function thumbPayoff(effect) {
  const { type, amount, sp } = effect;
  const value = type === 'focus' ? '+' + sp
    : type === 'recycle' ? '−' + amount * TICK_MS / 1000 + 's'
    : '+' + amount + '%';
  return value + '\n' + names[type];
}

// A paid release has to land inside the window. Keep an existing cooldown,
// queue or arm state readable and never cover a skill the player cannot use.
export function thumbChoice(game, option, ms) {
  if (!option || game.casting || game.playerStun > 0) return null;
  const ab = option.skill;
  if (game.queuedAbility?.id === ab.id || game.armedAbility === ab.id) return null;
  const waits = ab.kind === 'attack' || ab.strike;
  const delay = waits && game._attackMotion?.basic ? game._attackMotion.ms : 0;
  if (delay + game.abilityTiming(ab).castMs >= ms) return null;
  return option.effect;
}

// Reuse the HUD's 100 ms update. No independent timer runs through pauses,
// respawns or a switch to the duel board. Leave the pointer on the button.
export function paintThumbCombo(btn, parts, effect, ms, boosted) {
  if (!effect && !parts.payoff) return;
  if (parts.payoff !== effect) {
    parts.payoff = effect;
    btn.classList.toggle('thumb-next', !!effect);
    if (!effect) {
      parts.rim.hidden = true;
      return;
    }
    if (!parts.rim) {
      const rim = btn.ownerDocument.createElement('span');
      rim.className = 'thumb-rim';
      rim.setAttribute('aria-hidden', 'true');
      parts.badge = btn.ownerDocument.createElement('b');
      rim.append(parts.badge);
      btn.append(rim);
      parts.rim = rim;
    }
    parts.rim.hidden = false;
    parts.rim.classList.toggle('boosted', boosted);
    parts.badge.textContent = thumbPayoff(effect);
  }
  const tenth = Math.ceil(ms / 100);
  if (parts.rimTime !== tenth) {
    parts.rimTime = tenth;
    parts.rim.style.setProperty('--combo-left', Math.min(1, tenth * 100 / MANUAL_COMBO_MS) + 'turn');
  }
}
