// Combat, the Arena and skill previews all choose the shot by weapon.
// Crossbows and chakrams use the arrow and thrown-weapon painters with
// their own bolt and ring silhouettes.
const kinds = {
  shortbow: 'arrow', longbow: 'arrow', crossbow: 'arrow',
  pistol: 'bullet', rifle: 'bullet', service_carbine: 'bullet',
  cane: 'coin', shuriken: 'shuriken', chakram: 'shuriken',
  casting_rod: 'rod_hook', rescue_hose: 'water_jet', rescue_net: 'rescue_mesh',
  selfie_stick: 'ring_flash', laptop: 'pitch_deck', flash_camera: 'camera_flash',
  signal_paddle: 'platform_signal', parking_coupon_book: 'parking_coupon',
};

export function rangedKind(weaponType) {
  return Object.hasOwn(kinds, weaponType) ? kinds[weaponType] : null;
}

// A burst shares a hand marker, a single impact and a flight clock. Only
// count the skill's own rounds, never extra damage rolls from equipment.
export function burstSize(weapon, skill, dual = false, off = false) {
  const hits = skill?.hits ?? skill?.strike?.hits ?? 1;
  if (weapon === 'pistol' && dual) return Math.max(1, off ? Math.floor(hits / 2) : Math.ceil(hits / 2));
  if (weapon === 'pistol' || weapon === 'service_carbine' || weapon === 'cane') return hits;
  // Each shortbow wave already fans into three arrows.
  if (weapon === 'shortbow') return Math.min(2, hits);
  return 1;
}
