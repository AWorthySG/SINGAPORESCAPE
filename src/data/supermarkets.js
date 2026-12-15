// Existing ingredients work at the range and hawker stall. Every branch
// carries enough for kaya toast, roti prata and teh tarik, plus local picks.
const staples = ['rice', 'egg', 'bread', 'pandan_leaves', 'flour', 'tea_leaves', 'condensed_milk'];
export const SUPERMARKETS = {
  shengsiong: ['Sheng Siong', ...staples, 'chilli', 'kway_teow', 'kangkong', 'raw_anchovy', 'raw_sardine', 'fresh_soya_milk'],
  fairprice: ['FairPrice', ...staples, 'chilli', 'kway_teow', 'lemongrass', 'raw_chicken', 'fresh_soya_milk', 'potato_curry_puff'],
  giant: ['Giant', ...staples, 'kangkong', 'sweet_potato', 'turmeric', 'galangal', 'raw_chicken', 'red_bean_pancake'],
  coldstorage: ['Cold Storage', ...staples, 'sweet_potato', 'lemongrass', 'raw_sardine', 'raw_chicken', 'meat_pie', 'fresh_soya_milk'],
};

// One local branch beside each selected stop. See docs/sheng-siong.md and
// docs/other-supermarkets.md for the real addresses behind these miniatures.
function branch(chain, site, name = SUPERMARKETS[chain][0]) {
  return { chain, site, name };
}

export const SUPERMARKET_BRANCHES = {
  mayflower: branch('shengsiong', 'Blk 161 Ang Mo Kio Ave 4'),
  bright_hill: branch('shengsiong', 'Blk 410A Sin Ming Ave'),
  marsiling: branch('shengsiong', 'Fuchun Neighbourhood Centre'),
  bishan: branch('shengsiong', 'Blk 512 Bishan St 13'),
  toa_payoh: branch('shengsiong', 'Blk 181 Lorong 4 Toa Payoh'),
  tampines: branch('shengsiong', 'Blk 506 Tampines Central 1'),
  bedok: branch('shengsiong', 'Blk 209 New Upper Changi Rd'),
  kallang: branch('shengsiong', 'Blk 11 Upper Boon Keng Rd'),
  commonwealth: branch('shengsiong', 'Blk 88 Tanglin Halt Rd'),
  clementi: branch('shengsiong', 'Blk 352 Clementi Ave 2'),
  potong_pasir: branch('shengsiong', 'Potong Pasir Community Club'),
  stadium: branch('shengsiong', 'Leisure Park Kallang'),
  dakota: branch('shengsiong', 'Dakota Breeze'),
  bartley: branch('shengsiong', 'Bartley Beacon'),
  bukit_panjang: branch('shengsiong', 'Junction 10'),
  jalan_besar: branch('shengsiong', 'New World Centre'),
  woodlands: branch('shengsiong', 'UrbanVille @ Woodlands'),
  woodlands_south: branch('shengsiong', 'Woodlands Glen'),
  bedok_north: branch('shengsiong', 'Bedok Reservoir Village'),
  punggol_mrt: branch('shengsiong', 'Coralinus'),

  ang_mo_kio: branch('fairprice', 'AMK Hub', 'FairPrice Xtra'),
  jurong_east: branch('fairprice', 'Jem', 'FairPrice Xtra'),
  harbourfront: branch('fairprice', 'VivoCity', 'FairPrice Xtra'),
  serangoon: branch('fairprice', 'NEX', 'FairPrice Xtra'),
  marine_parade: branch('fairprice', 'Parkway Parade', 'FairPrice Xtra'),
  expo: branch('fairprice', 'Changi Business Park', 'FairPrice Xtra'),
  boon_lay: branch('fairprice', 'Jurong Point', 'FairPrice Xtra'),
  changi_airport: branch('fairprice', 'Jewel Changi Airport', 'FairPrice Finest'),
  tanjong_pagar: branch('fairprice', '100 AM', 'FairPrice Finest'),

  pioneer: branch('giant', 'Pioneer Mall'),
  kranji_mrt: branch('giant', 'Kranji MRT'),
  simei: branch('giant', 'Simei MRT'),
  khatib: branch('giant', 'Khatib MRT'),
  paya_lebar: branch('giant', 'Paya Lebar Square'),
  beauty_world: branch('giant', 'Beauty World Centre'),
  marine_terrace: branch('giant', 'Blk 56 Marine Terrace'),
  admiralty: branch('giant', 'Admiralty MRT'),

  great_world: branch('coldstorage', 'Great World', 'CS Fresh'),
  city_hall: branch('coldstorage', 'Raffles City'),
  bugis: branch('coldstorage', 'Bugis Junction'),
  sengkang: branch('coldstorage', 'Compass One'),
  dhoby_ghaut: branch('coldstorage', 'Plaza Singapura'),
  lentor: branch('coldstorage', 'Lentor Modern'),
  holland_village: branch('coldstorage', 'One Holland Village'),
  one_north: branch('coldstorage', 'Fusionopolis'),
  bukit_batok: branch('coldstorage', 'West Mall'),
};
