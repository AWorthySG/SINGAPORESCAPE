// Encounter order is fixed. Each group of five includes all five armour
// families. Every collection includes at least one shared accessory.
const families = ['plate', 'hide', 'robes', 'leather', 'dancewear'];
const armour = [
  ['hands', 'head'], ['feet', 'legs'], ['head', 'body'],
  ['legs', 'hands'], ['body', 'feet'], ['head', 'hands'],
];
const ornaments = [['cape', 'ring'], ['amulet', 'cape'], ['ring', 'amulet']];
const shields = { plate: 'shield', hide: 'quiver', robes: 'tome' };

export function monsoonLooks(index) {
  const family = families[index % families.length];
  const round = Math.floor(index / families.length);
  const [light, heavy] = armour[(round + index % families.length) % armour.length];
  const [ornament, partner] = ornaments[index % ornaments.length];
  const offhand = shields[family] && round !== index % families.length && round !== index % families.length + 3;
  return { family, slots: [light, ornament, heavy, offhand ? shields[family] : partner] };
}

export const monsoonGearId = (bossId, slot) => `monsoon_${bossId}_${slot}`;
