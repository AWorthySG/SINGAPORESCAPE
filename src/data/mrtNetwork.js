// One physical stop per interchange. The codes also locate each stop on its
// line, so the map, directory and station signs share the same route order.
// Service snapshot for 15 December 2026. Preview sites are playable in the
// game. Some names on future lines are working titles. At four sites with
// no published name we use neighbourhood labels and set workingName.
//
// LTA network and extensions, including the new Circle Line codes.
// https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network.html
// https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/circle_line_6.html
// https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/downtown_line_2_and_3_extensions.html
// https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/jurong_region_line.html
// https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/cross_island_line.html
// https://www.lta.gov.sg/content/ltagov/en/newsroom/2026/11/news-releases/tel5-dtl3e-passenger-service-26-dec-2026.html
//
// Approximate WGS84 atlas points, rounded to five decimals, with CR20 and
// CR22 estimated from the LTA alignment. Other points via Wu Tingfeng's
// https://github.com/elliotwutingfeng/singapore_train_station_coordinates
// Contains information from the Urban Redevelopment Authority via data.gov.sg
// and the Land Transport Authority via DataMall, made available under the
// Singapore Open Data Licence version 1.0.
// https://data.gov.sg/open-data-licence
// https://datamall.lta.gov.sg/content/datamall/en/SingaporeOpenDataLicence.html

const upcoming = new Set(['NS3A', 'NS6', 'CC18', 'DT36', 'DT37', 'TE10', 'TE21', 'TE22A', 'TE30', 'TE31', 'TE32']);
const futureLines = new Set(['DE', 'JS', 'JE', 'JW', 'CR', 'CP']);

function stop(id, name, badges, lat, lon, details) {
  const codes = badges.split(' ');
  // An existing station can have a future interchange, e.g. Ang Mo Kio.
  const previewCodes = codes.filter(code => upcoming.has(code) || futureLines.has(code.slice(0, 2)));
  return { id, name, codes, lat, lon, preview: previewCodes.length === codes.length, previewCodes, ...details };
}

export const MRT_NETWORK = [
  // North–South
  stop('jurong_east', 'Jurong East', 'NS1 EW24 JE5', 1.33305, 103.74211),
  stop('bukit_batok', 'Bukit Batok', 'NS2', 1.34900, 103.74954),
  stop('bukit_gombak', 'Bukit Gombak', 'NS3', 1.35867, 103.75191),
  stop('brickland', 'Brickland', 'NS3A', 1.36840, 103.74968),
  stop('choa_chu_kang', 'Choa Chu Kang', 'NS4 JS1', 1.38513, 103.74434),
  stop('yew_tee', 'Yew Tee', 'NS5', 1.39755, 103.74740),
  stop('sungei_kadut', 'Sungei Kadut', 'NS6 DE2', 1.41339, 103.74892),
  stop('kranji_mrt', 'Kranji', 'NS7', 1.42519, 103.76206),
  stop('marsiling', 'Marsiling', 'NS8', 1.43258, 103.77404),
  stop('woodlands', 'Woodlands', 'NS9 TE2', 1.43645, 103.78706),
  stop('admiralty', 'Admiralty', 'NS10', 1.44059, 103.80098),
  stop('sembawang', 'Sembawang', 'NS11', 1.44907, 103.82019),
  stop('canberra', 'Canberra', 'NS12', 1.44323, 103.82954),
  stop('yishun', 'Yishun', 'NS13', 1.42957, 103.83497),
  stop('khatib', 'Khatib', 'NS14', 1.41758, 103.83304),
  stop('yio_chu_kang', 'Yio Chu Kang', 'NS15', 1.38175, 103.84481),
  stop('ang_mo_kio', 'Ang Mo Kio', 'NS16 CR11', 1.36967, 103.85025, { aliases: ['AMK'] }),
  stop('bishan', 'Bishan', 'NS17 CC15', 1.35105, 103.84868),
  stop('braddell', 'Braddell', 'NS18', 1.34036, 103.84680),
  stop('toa_payoh', 'Toa Payoh', 'NS19', 1.33267, 103.84745),
  stop('novena', 'Novena', 'NS20', 1.32043, 103.84382),
  stop('newton', 'Newton', 'NS21 DT11', 1.31291, 103.83803),
  stop('orchard', 'Orchard', 'NS22 TE14', 1.30344, 103.83187),
  stop('somerset', 'Somerset', 'NS23', 1.30026, 103.83908),
  stop('dhoby_ghaut', 'Dhoby Ghaut', 'NS24 NE6 CC1', 1.29915, 103.84581),
  stop('city_hall', 'City Hall', 'NS25 EW13', 1.29294, 103.85261),
  stop('raffles_place', 'Raffles Place', 'NS26 EW14', 1.28407, 103.85146),
  stop('marina_bay', 'Marina Bay', 'NS27 CC33 TE20', 1.27581, 103.85498, { aliases: ['CE2'] }),
  stop('marina_south_pier', 'Marina South Pier', 'NS28', 1.27138, 103.86291),

  // East–West
  stop('pasir_ris', 'Pasir Ris', 'EW1 CR5 CP1', 1.37201, 103.94933),
  stop('tampines', 'Tampines', 'EW2 DT32', 1.35422, 103.94409),
  stop('simei', 'Simei', 'EW3', 1.34320, 103.95338),
  stop('tanah_merah', 'Tanah Merah', 'EW4', 1.32725, 103.94655),
  stop('bedok', 'Bedok', 'EW5', 1.32401, 103.93017),
  stop('kembangan', 'Kembangan', 'EW6', 1.32104, 103.91295),
  stop('eunos', 'Eunos', 'EW7', 1.31976, 103.90326),
  stop('paya_lebar', 'Paya Lebar', 'EW8 CC9', 1.31774, 103.89267),
  stop('aljunied', 'Aljunied', 'EW9', 1.31643, 103.88290),
  stop('kallang', 'Kallang', 'EW10', 1.31141, 103.87131),
  stop('lavender', 'Lavender', 'EW11', 1.30737, 103.86284),
  stop('bugis', 'Bugis', 'EW12 DT14', 1.30000, 103.85627),
  stop('tanjong_pagar', 'Tanjong Pagar', 'EW15', 1.27663, 103.84601),
  stop('outram_park', 'Outram Park', 'EW16 NE3 TE17', 1.28084, 103.83925),
  stop('tiong_bahru', 'Tiong Bahru', 'EW17', 1.28622, 103.82703),
  stop('redhill', 'Redhill', 'EW18', 1.28963, 103.81677),
  stop('queenstown', 'Queenstown', 'EW19', 1.29461, 103.80605),
  stop('commonwealth', 'Commonwealth', 'EW20', 1.30245, 103.79829),
  stop('buona_vista', 'Buona Vista', 'EW21 CC22', 1.30687, 103.79029),
  stop('dover', 'Dover', 'EW22', 1.31139, 103.77865),
  stop('clementi', 'Clementi', 'EW23 CR17', 1.31593, 103.76560),
  stop('chinese_garden', 'Chinese Garden', 'EW25', 1.34214, 103.73281),
  stop('lakeside', 'Lakeside', 'EW26', 1.34426, 103.72097),
  stop('boon_lay', 'Boon Lay', 'EW27 JS8', 1.33836, 103.70532),
  stop('pioneer', 'Pioneer', 'EW28', 1.33760, 103.69742),
  stop('joo_koon', 'Joo Koon', 'EW29', 1.32774, 103.67829),
  stop('gul_circle', 'Gul Circle', 'EW30 CR23', 1.31970, 103.66074),
  stop('tuas_crescent', 'Tuas Crescent', 'EW31', 1.32114, 103.64897),
  stop('tuas_west_road', 'Tuas West Road', 'EW32', 1.33004, 103.63957),
  stop('tuas_link', 'Tuas Link', 'EW33', 1.34027, 103.63675),

  // Changi Airport branch
  stop('expo', 'Expo', 'CG1 DT35', 1.33490, 103.96196),
  stop('changi_airport', 'Changi Airport', 'CG2', 1.35732, 103.98835),

  // North East
  stop('harbourfront', 'HarbourFront', 'NE1 CC29', 1.26531, 103.82151),
  stop('chinatown', 'Chinatown', 'NE4 DT19', 1.28450, 103.84400),
  stop('clarke_quay', 'Clarke Quay', 'NE5', 1.28861, 103.84664),
  stop('little_india', 'Little India', 'NE7 DT12', 1.30716, 103.84928),
  stop('farrer_park', 'Farrer Park', 'NE8', 1.31245, 103.85427),
  stop('boon_keng', 'Boon Keng', 'NE9', 1.31945, 103.86168),
  stop('potong_pasir', 'Potong Pasir', 'NE10', 1.33139, 103.86907),
  stop('woodleigh', 'Woodleigh', 'NE11', 1.33916, 103.87079),
  stop('serangoon', 'Serangoon', 'NE12 CC13', 1.35007, 103.87305),
  stop('kovan', 'Kovan', 'NE13', 1.36018, 103.88509),
  stop('hougang', 'Hougang', 'NE14 CR8', 1.37122, 103.89175),
  stop('buangkok', 'Buangkok', 'NE15', 1.38277, 103.89309),
  stop('sengkang', 'Sengkang', 'NE16', 1.39155, 103.89543),
  stop('punggol_mrt', 'Punggol', 'NE17 CP4', 1.40517, 103.90240),
  stop('punggol_coast', 'Punggol Coast', 'NE18', 1.41494, 103.91021),

  // Circle
  stop('bras_basah', 'Bras Basah', 'CC2', 1.29683, 103.85066),
  stop('esplanade', 'Esplanade', 'CC3', 1.29327, 103.85561),
  stop('promenade', 'Promenade', 'CC4 DT15', 1.29314, 103.86095),
  stop('nicoll_highway', 'Nicoll Highway', 'CC5', 1.29980, 103.86363),
  stop('stadium', 'Stadium', 'CC6', 1.30285, 103.87535),
  stop('mountbatten', 'Mountbatten', 'CC7', 1.30619, 103.88255),
  stop('dakota', 'Dakota', 'CC8', 1.30838, 103.88867),
  stop('macpherson', 'MacPherson', 'CC10 DT26', 1.32623, 103.88982),
  stop('tai_seng', 'Tai Seng', 'CC11', 1.33545, 103.88816),
  stop('bartley', 'Bartley', 'CC12', 1.34285, 103.87973),
  stop('lorong_chuan', 'Lorong Chuan', 'CC14', 1.35162, 103.86414),
  stop('marymount', 'Marymount', 'CC16', 1.34878, 103.83941),
  stop('caldecott', 'Caldecott', 'CC17 TE9', 1.33754, 103.83987),
  stop('bukit_brown', 'Bukit Brown', 'CC18', 1.33373, 103.83071),
  stop('botanic_gardens', 'Botanic Gardens', 'CC19 DT9', 1.32226, 103.81562),
  stop('farrer_road', 'Farrer Road', 'CC20', 1.31745, 103.80749),
  stop('holland_village', 'Holland Village', 'CC21', 1.31195, 103.79623),
  stop('one_north', 'one-north', 'CC23', 1.29965, 103.78739),
  stop('kent_ridge', 'Kent Ridge', 'CC24', 1.29340, 103.78450),
  stop('haw_par_villa', 'Haw Par Villa', 'CC25', 1.28250, 103.78182),
  stop('pasir_panjang', 'Pasir Panjang', 'CC26', 1.27623, 103.79134),
  stop('labrador_park', 'Labrador Park', 'CC27', 1.27232, 103.80293),
  stop('telok_blangah', 'Telok Blangah', 'CC28', 1.27058, 103.80974),
  stop('keppel', 'Keppel', 'CC30', 1.27017, 103.83030),
  stop('cantonment', 'Cantonment', 'CC31', 1.27308, 103.83674),
  stop('prince_edward_road', 'Prince Edward Road', 'CC32', 1.27324, 103.84727),
  stop('bayfront', 'Bayfront', 'CC34 DT16', 1.28187, 103.85908, { aliases: ['CE1'] }),

  // Downtown
  stop('bukit_panjang', 'Bukit Panjang', 'DT1', 1.37849, 103.76235),
  stop('cashew', 'Cashew', 'DT2', 1.36937, 103.76470),
  stop('hillview', 'Hillview', 'DT3', 1.36234, 103.76742),
  stop('hume', 'Hume', 'DT4', 1.35451, 103.76910),
  stop('beauty_world', 'Beauty World', 'DT5', 1.34123, 103.77579),
  stop('king_albert_park', 'King Albert Park', 'DT6 CR15', 1.33474, 103.78308),
  stop('sixth_avenue', 'Sixth Avenue', 'DT7', 1.33080, 103.79726),
  stop('tan_kah_kee', 'Tan Kah Kee', 'DT8', 1.32587, 103.80733),
  stop('stevens', 'Stevens', 'DT10 TE11', 1.31990, 103.82583),
  stop('rochor', 'Rochor', 'DT13', 1.30393, 103.85244),
  stop('downtown', 'Downtown', 'DT17', 1.27944, 103.85284),
  stop('telok_ayer', 'Telok Ayer', 'DT18', 1.28228, 103.84832),
  stop('fort_canning', 'Fort Canning', 'DT20', 1.29240, 103.84429),
  stop('bencoolen', 'Bencoolen', 'DT21', 1.29874, 103.85026),
  stop('jalan_besar', 'Jalan Besar', 'DT22', 1.30538, 103.85543),
  stop('bendemeer', 'Bendemeer', 'DT23', 1.31366, 103.86297),
  stop('geylang_bahru', 'Geylang Bahru', 'DT24', 1.32151, 103.87190),
  stop('mattar', 'Mattar', 'DT25', 1.32687, 103.88325),
  stop('ubi', 'Ubi', 'DT27', 1.32996, 103.89925),
  stop('kaki_bukit', 'Kaki Bukit', 'DT28', 1.33496, 103.90846),
  stop('bedok_north', 'Bedok North', 'DT29', 1.33476, 103.91788),
  stop('bedok_reservoir', 'Bedok Reservoir', 'DT30', 1.33660, 103.93229),
  stop('tampines_west', 'Tampines West', 'DT31', 1.34551, 103.93843),
  stop('tampines_east', 'Tampines East', 'DT33', 1.35621, 103.95486),
  stop('upper_changi', 'Upper Changi', 'DT34', 1.34174, 103.96147),
  stop('xilin', 'Xilin', 'DT36', 1.32873, 103.96487),
  stop('sungei_bedok', 'Sungei Bedok', 'DT37 TE31', 1.32040, 103.95721),

  // Thomson–East Coast
  stop('woodlands_north', 'Woodlands North', 'TE1', 1.44839, 103.78597),
  stop('woodlands_south', 'Woodlands South', 'TE3', 1.42712, 103.79390),
  stop('springleaf', 'Springleaf', 'TE4', 1.39814, 103.81792),
  stop('lentor', 'Lentor', 'TE5', 1.38494, 103.83634),
  stop('mayflower', 'Mayflower', 'TE6', 1.37211, 103.83678),
  stop('bright_hill', 'Bright Hill', 'TE7 CR13', 1.36328, 103.83447),
  stop('upper_thomson', 'Upper Thomson', 'TE8', 1.35443, 103.83286),
  stop('mount_pleasant', 'Mount Pleasant', 'TE10', 1.32855, 103.83506),
  stop('napier', 'Napier', 'TE12', 1.30667, 103.81908),
  stop('orchard_boulevard', 'Orchard Boulevard', 'TE13', 1.30267, 103.82385),
  stop('great_world', 'Great World', 'TE15', 1.29447, 103.83343),
  stop('havelock', 'Havelock', 'TE16', 1.28844, 103.83359),
  stop('maxwell', 'Maxwell', 'TE18', 1.28060, 103.84392),
  stop('shenton_way', 'Shenton Way', 'TE19', 1.27759, 103.85068),
  stop('marina_south', 'Marina South', 'TE21', 1.27420, 103.86311),
  stop('gardens', 'Gardens by the Bay', 'TE22', 1.27920, 103.86795),
  stop('founders_memorial', 'Founders\' Memorial', 'TE22A', 1.29097, 103.86893),
  stop('tanjong_rhu', 'Tanjong Rhu', 'TE23', 1.29725, 103.87346),
  stop('katong_park', 'Katong Park', 'TE24', 1.29780, 103.88624),
  stop('tanjong_katong', 'Tanjong Katong', 'TE25', 1.29937, 103.89745),
  stop('marine_parade', 'Marine Parade', 'TE26', 1.30287, 103.90551),
  stop('marine_terrace', 'Marine Terrace', 'TE27', 1.30677, 103.91527),
  stop('siglap', 'Siglap', 'TE28', 1.30988, 103.92992),
  stop('bayshore', 'Bayshore', 'TE29', 1.31294, 103.94184),
  stop('bedok_south', 'Bedok South', 'TE30', 1.31665, 103.94923),
  stop('changi_terminal_5', 'Changi Terminal 5', 'TE32 CR1', 1.32440, 103.99197),

  // Jurong Region
  stop('choa_chu_kang_west', 'Choa Chu Kang West', 'JS2', 1.37922, 103.74001),
  stop('forest_hill', 'Forest Hill', 'JS2A', 1.37276, 103.73239, { workingName: true }),
  stop('tengah', 'Tengah', 'JS3', 1.36635, 103.73001),
  stop('hong_kah', 'Hong Kah', 'JS4', 1.35801, 103.72610),
  stop('corporation', 'Corporation', 'JS5', 1.35297, 103.71381),
  stop('jurong_west', 'Jurong West', 'JS6', 1.34919, 103.70826),
  stop('bahar_junction', 'Bahar Junction', 'JS7', 1.34619, 103.70303),
  stop('enterprise', 'Enterprise', 'JS9', 1.33273, 103.70858),
  stop('tukang', 'Tukang', 'JS10', 1.32541, 103.70925),
  stop('jurong_hill', 'Jurong Hill', 'JS11', 1.31862, 103.71013),
  stop('jurong_pier', 'Jurong Pier', 'JS12 CR21', 1.31313, 103.71040),

  // Jurong Region · East branch
  stop('tengah_plantation', 'Tengah Plantation', 'JE1', 1.35733, 103.73345),
  stop('tengah_park', 'Tengah Park', 'JE2', 1.35233, 103.73678),
  stop('bukit_batok_west', 'Bukit Batok West', 'JE3', 1.34567, 103.73950),
  stop('toh_guan', 'Toh Guan', 'JE4', 1.33991, 103.74249),
  stop('jurong_town_hall', 'Jurong Town Hall', 'JE6', 1.32638, 103.74521),
  stop('pandan_reservoir', 'Pandan Reservoir', 'JE7', 1.32046, 103.74480),

  // Jurong Region · West branch
  stop('gek_poh', 'Gek Poh', 'JW1', 1.34835, 103.69812),
  stop('tawas', 'Tawas', 'JW2', 1.35066, 103.69189),
  stop('nanyang_gateway', 'Nanyang Gateway', 'JW3', 1.35369, 103.68661),
  stop('nanyang_crescent', 'Nanyang Crescent', 'JW4', 1.34841, 103.68080),
  stop('peng_kang_hill', 'Peng Kang Hill', 'JW5', 1.34322, 103.67856),

  // Cross Island
  stop('aviation_park', 'Aviation Park', 'CR2', 1.37021, 104.00351),
  stop('loyang', 'Loyang', 'CR3', 1.37140, 103.97223),
  stop('pasir_ris_east', 'Pasir Ris East', 'CR4', 1.36705, 103.96055),
  stop('tampines_north', 'Tampines North', 'CR6', 1.36945, 103.93811),
  stop('defu', 'Defu', 'CR7', 1.36234, 103.89900),
  stop('serangoon_north', 'Serangoon North', 'CR9', 1.37057, 103.87393),
  stop('tavistock', 'Tavistock', 'CR10', 1.37020, 103.86328),
  stop('teck_ghee', 'Teck Ghee', 'CR12', 1.36554, 103.84360),
  stop('turf_city', 'Turf City', 'CR14', 1.34091, 103.79443),
  stop('maju', 'Maju', 'CR16', 1.32815, 103.77692),
  stop('west_coast', 'West Coast', 'CR18', 1.31056, 103.75827),
  stop('jurong_lake_district', 'Jurong Lake District', 'CR19', 1.32716, 103.73981),
  stop('taman_jurong', 'Taman Jurong', 'CR20', 1.32320, 103.72230, { workingName: true, aliases: ['Jalan Terusan'] }),
  stop('gul_circle_east', 'Gul Circle East', 'CR22', 1.31740, 103.68640, { workingName: true, aliases: ['Benoi'] }),

  // Cross Island · Punggol extension
  stop('elias', 'Elias', 'CP2', 1.38346, 103.93897),
  stop('riviera', 'Riviera', 'CP3', 1.39536, 103.91593),

  // Downtown · northern extension
  stop('yew_tee_village', 'Yew Tee Village', 'DE1', 1.40064, 103.75345, { workingName: true, aliases: ['Sungei Kadut Avenue'] }),
];

// Sort by code number with any infill station immediately after its parent
// number (NS3, NS3A, NS4). Branches depart from an existing main-line stop.
const byCode = new Intl.Collator('en', { numeric: true });
function route(line, start) {
  const stops = [];
  for (const { id, codes } of MRT_NETWORK) {
    const code = codes.find(code => code.startsWith(line));
    if (code) stops.push({ id, code });
  }
  const ids = stops.sort((a, b) => byCode.compare(a.code, b.code)).map(s => s.id);
  return start ? [start, ...ids] : ids;
}

export const MRT_ROUTES = {
  NS: route('NS'),
  EW: route('EW'),
  CG: route('CG', 'tanah_merah'),
  NE: route('NE'),
  CC: route('CC'),
  DT: route('DT'),
  DE: route('DE', 'bukit_panjang'),
  TE: route('TE'),
  JS: route('JS'),
  JE: route('JE', 'tengah'),
  JW: route('JW', 'bahar_junction'),
  CR: route('CR'),
  CP: route('CP'),
};

// The directory and the passport group the same extensions together.
export const MRT_BRANCHES = {
  NS: ['NS'], EW: ['EW', 'CG'], NE: ['NE'], CC: ['CC'], DT: ['DT', 'DE'],
  TE: ['TE'], JR: ['JS', 'JE', 'JW'], CR: ['CR', 'CP'],
};

// Keep the closing segment separate so the directory lists Promenade once.
export const MRT_CIRCLE_LINK = ['bayfront', 'promenade'];
