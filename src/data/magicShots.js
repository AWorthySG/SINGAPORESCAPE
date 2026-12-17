// The item in hand determines what leaves it. The spell actually cast
// supplies the element, even when a different spell had to cover missing runes.
const tools = {
  thread_spool: 'sewing_needle', workbook: 'marking_pen', first_aid_kit: 'treatment_pack',
  flower_basket: 'flower_petals', calculator: 'pitch_slip', laser_pointer: 'laser_dot',
};

// These spellbooks share one pale critical highlight. Keep the original
// colour of the recipe or song so a stronger cast is still recognisable.
const forms = {
  kopitiam_barista: 'kopi', bubble_tea_barista: 'pearls',
  wedding_emcee: 'voice', karaoke_host: 'note',
};

export function magicShot(weapon, spell, ability, critical = false) {
  const kind = weapon === 'workbook' && ability ? 'quiz_paper' : tools[weapon] ?? 'bolt';
  const form = forms[spell.cls];
  const strong = !!(critical || ability);
  const color = strong && !form ? spell.critTint || spell.tint : spell.tint;
  return { kind, el: spell.element, form, color, ability, censer: weapon === 'censer',
    crit: kind === 'bolt' ? strong : critical };
}

// Time the tool remains on the target after its flight. A pen marks a
// cross and a pitch unfolds into a chart or contract before fading.
export function magicContact(kind) {
  if (kind === 'marking_pen') return 205;
  if (kind === 'pitch_slip') return 300;
  return kind === 'sewing_needle' || kind === 'quiz_paper' || kind === 'treatment_pack'
    || kind === 'flower_petals' || kind === 'laser_dot' ? 135 : 0;
}
