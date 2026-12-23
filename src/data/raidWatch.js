// Each post has its own named defender and painted uniform. The three posts
// are independent of the quest givers, vendors and permanent monster roster.
export const WATCH_ROLES = [
  { key: 'warden', name: 'Shield warden', post: 'watchtower', life: 3.3, armour: .78, hit: .035, speed: 6, heavy: 3,
    tip: 'Holds the tower approach with a shield. Step back when the spear rises.' },
  { key: 'scout', name: 'Blade scout', post: 'market', life: 1.9, armour: .45, hit: .022, speed: 4, heavy: 0,
    tip: 'Patrols the market with a short blade. Hits quickly but wears light armour.' },
  { key: 'boat', name: 'Boat guard', post: 'boathouse', life: 2.6, armour: .58, hit: .043, speed: 7, heavy: 2,
    tip: 'Guards the boats. The iron-bound staff swings slowly and every second blow is heavy.' },
];

export const WATCH_NAMES = {
  johor_bahru: ['Azlan', 'Mei Ling', 'Vikram'],
  melaka: ['Hafiz', 'Alicia', 'Boon Teck'],
  george_town: ['Prakash', 'Suraya', 'Chee Seng'],
  batam: ['Dimas', 'Ratna', 'Yusuf'],
  tanjung_pinang: ['Iskandar', 'Lestari', 'Hasan'],
  pekanbaru: ['Fadli', 'Nadia', 'Budi'],
  village_johor_bahru: ['Khai', 'Nisha', 'Faizal'],
  village_melaka: ['Ravi', 'Alya', 'Adrian'],
  village_george_town: ['Hock Keat', 'Priya', 'Firdaus'],
  village_batam: ['Bagus', 'Dewi', 'Teguh'],
  village_tanjung_pinang: ['Zaini', 'Wulan', 'Iwan'],
  village_pekanbaru: ['Doni', 'Maya', 'Farid'],
};

export const watchId = (place, role) => 'watch_' + place + '_' + role.key;
export const WATCH_ART = Object.fromEntries(Object.keys(WATCH_NAMES).flatMap(place => WATCH_ROLES.map(role => {
  const id = watchId(place, role);
  return [id, 'assets/creatures/overseas/watch/' + id + '.webp'];
})));
