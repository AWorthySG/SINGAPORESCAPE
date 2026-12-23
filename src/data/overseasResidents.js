// The first resident runs the local quest board. The other two keep the
// ordinary general-store and food-stall services, even after both quests.
const residents = {
  johor_bahru: [
    ['Auntie Mei', 'Mei turns a tray of banana cakes out of her wood-fired oven just before the morning buses arrive.'],
    ['Kumar', 'Kumar ties leaf-wrapped parcels for commuters crossing the Causeway.'],
    ['Kak Aina', 'Aina ladles thick mee rebus gravy over yellow noodles and adds half a lime.'],
  ],
  melaka: [
    ['Pak Idris', 'Idris tests his trishaw bell before picking up passengers near Dutch Square.'],
    ['Madam Tan', 'Madam Tan keeps her tiniest buttons in a blue and white porcelain jar.'],
    ['Devan', 'Devan pours teh tarik between two mugs until a thick cap of foam forms.'],
  ],
  george_town: [
    ['Uncle Boon', 'Boon mixes colours for his next mural of the clan jetties.'],
    ['Farah', 'Farah splits a fresh nutmeg to show the red lace of mace inside.'],
    ['Ah Seng', 'Seng waits for the wok to smoke before tossing in the flat rice noodles.'],
  ],
  batam: [
    ['Sari', 'Sari checks the wiring of the shipyard signal lamps before the next ferry comes in.'],
    ['Pak Hendro', 'Hendro can find the right spare part for any boat in Sekupang.'],
    ['Bayu', 'Bayu grills otak-otak over charcoal until the edges of the leaf wrappers curl.'],
  ],
  tanjung_pinang: [
    ['Ibu Rina', 'Rina checks her fishing nets for tears as the boats return from Penyengat.'],
    ['Lina', 'Lina arranges shells by the colour of their spirals in the shop window.'],
    ['Bu Yati', 'Yati serves fresh gonggong with a little bowl of chilli dip.'],
  ],
  pekanbaru: [
    ['Arif', 'Arif watches the currents on the Siak before steering his ferry out.'],
    ['Bu Nur', 'Nur unfolds a length of Riau songket to show the gold threads catching the light.'],
    ['Pak Agus', 'Agus dishes up bowls of tangy asam pedas with river fish at the landing.'],
  ],
};

const roles = ['guide', 'shop', 'hawker'];
export const OVERSEAS_RESIDENTS = Object.fromEntries(Object.entries(residents).flatMap(([town, group]) =>
  group.map(([name, examine], i) => [town + '_' + roles[i], {
    name, examine, level: 0, attackable: false, wander: 0,
    ...(i === 0 ? { role: 'dialogue', dialogue: 'villager' } : { role: 'shop', shop: i === 1 ? 'general' : 'hawker' }),
  }])));
