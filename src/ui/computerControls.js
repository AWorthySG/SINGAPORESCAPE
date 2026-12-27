// Input preferences stay on this computer. Keep touch layouts independent
// on convertibles, where the same player may use both input methods.
const KEY = 'singaporescape:computer-controls';

export function computerControls() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* use defaults */ }
  return {
    followCombat: saved?.followCombat !== false,
    lockBoss: saved?.lockBoss === true,
    tapToMove: saved?.tapToMove !== false,
    freeLook: saved?.freeLook !== false,
    doubleAction: saved?.doubleAction !== false,
  };
}

export function computerControlRows(game, row) {
  const prefs = game.computerControls;
  if (!prefs) return;
  for (const [name, label] of [
    ['followCombat', 'Frame enemies and danger zones'],
    ['lockBoss', 'Keep selected bosses locked while moving'],
    ['tapToMove', 'Click ground to run there'],
    ['freeLook', 'Drag empty ground to look around'],
    ['doubleAction', 'Double-click to attack or interact'],
  ]) {
    row(label, () => prefs[name], () => {
      prefs[name] = !prefs[name];
      try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* this visit only */ }
    });
  }
}
