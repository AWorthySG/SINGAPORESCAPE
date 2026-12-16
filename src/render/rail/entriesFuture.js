// Station concepts, not as-built surveys. See docs/mrt-future-entrances.md
// for LTA alignment plans, engineering notes and construction photographs.
export const FUTURE_ENTRIES = {
  // Jurong Region Line. A shared family of light trusses and ventilated
  // screens sits on the elevated deck, with local accents at each stop.
  choa_chu_kang_west: ['viaduct', 'wing', '#5c849d', '#dce6df', 'glass', 'escalator',
    'Concept with glass along the concourse and an escalator atrium above Choa Chu Kang Avenue 3.'],
  forest_hill: ['viaduct', 'flat', '#568f79', '#dbe0ce', 'track', 'trees',
    'Infill concept with parallel tracks through the forest corridor between Choa Chu Kang West and Tengah.'],
  tengah: ['viaduct', 'stepped', '#418285', '#cfe1d8', 'twin', 'screen',
    'Concept showing the stacked decks and rain screens where the eastern branch leaves Tengah.'],
  hong_kah: ['viaduct', 'barrel', '#708d9e', '#f3d8ac', 'screen', 'track',
    'Concept with screened track edges beside the new homes along Tengah Garden Avenue.'],
  corporation: ['viaduct', 'slope', '#54718c', '#e4e0d2', 'louvers', 'screen',
    'Concept with a band of louvres above the noise screens beside Jurong West Avenue 2.'],
  jurong_west: ['viaduct', 'wing', '#518496', '#f3c78b', 'glass', 'linkway',
    'Concept with a glazed concourse and sheltered connections to the three exits.'],
  bahar_junction: ['viaduct', 'folded', '#476b87', '#efbd80', 'twin', 'bridge',
    'Junction concept with two platform structures joined by the long covered transfer bridge.'],
  enterprise: ['viaduct', 'gable', '#647e93', '#e5b48f', 'beams', 'steel',
    'Concept with a steel frame over Jalan Boon Lay, echoing the sheds along Enterprise Road.'],
  tukang: ['viaduct', 'flat', '#507b89', '#bcdad7', 'fins', 'glass',
    'Concept with an open glass frontage and slim fins facing the workshops near Jalan Tukang.'],
  jurong_hill: ['viaduct', 'slope', '#547d70', '#e1d7b5', 'columns', 'beams',
    'Concept emphasising the line of piers and crossbeams supporting the concourse by Jurong Hill.'],
  jurong_pier: ['viaduct', 'wing', '#4b6d8a', '#d2dfe3', 'lift', 'signs',
    'Interchange concept with a raised Jurong Region platform above the future underground Cross Island connection.'],

  // East branch. The angular roof frames draw on the diamond supports
  // photographed along the Tengah Plantation and Tengah Park section.
  tengah_plantation: ['viaduct', 'folded', '#51958b', '#e0dfbc', 'beams', 'glass',
    'Concept with an angular roof frame and glass at the concourse near Plantation Plaza.'],
  tengah_park: ['viaduct', 'folded', '#804d81', '#d96975', 'mosaic', 'bridge',
    'Concept based on the red and purple facade panels and the link across Bukit Batok Road.'],
  bukit_batok_west: ['viaduct', 'wing', '#698594', '#edc999', 'grid', 'towers',
    'Concept with a framed canopy against the sand-coloured blocks of Bukit Batok West.'],
  toh_guan: ['viaduct', 'slope', '#566c87', '#cfced9', 'towers', 'track',
    'Concept showing the narrow strip between the flats and the existing North–South viaduct.'],
  jurong_town_hall: ['viaduct', 'folded', '#647c8d', '#e4d7c8', 'bridge', 'columns',
    'Concept with a bridge on piers leading to the exits across Jurong Town Hall Road.'],
  pandan_reservoir: ['viaduct', 'wing', '#397e9b', '#c6e4e5', 'beams', 'track',
    'Terminus concept with a broad roof truss and the viaduct approaching from the expressway.'],

  // West branch into the university.
  gek_poh: ['viaduct', 'barrel', '#637c95', '#e7bda2', 'bridge', 'shops',
    'Concept linking the elevated concourse to street exits by the Gek Poh shops.'],
  tawas: ['viaduct', 'folded', '#437f83', '#dbe5cb', 'twin', 'canopy',
    'Concept pairing the two main covered exits beside the approach to CleanTech Park.'],
  nanyang_gateway: ['viaduct', 'wing', '#536f94', '#d7d9cd', 'lift', 'escalator',
    'Campus concept with a lift and escalator entrance on the Nanyang Grove side.'],
  nanyang_crescent: ['viaduct', 'slope', '#568974', '#dee5d0', 'bridge', 'escalator',
    'Campus concept with the North Spine footbridge and a sheltered descent towards Nanyang Drive.'],
  peng_kang_hill: ['viaduct', 'gable', '#5b7782', '#d9bb97', 'escalator', 'trees',
    'Hilltop terminus concept with the escalator entrance by the experimental medicine building.'],

  // Cross Island Line. All tracks run underground. The art shows only
  // the street entrance and the transport links that meet it.
  aviation_park: ['pavilion', 'wing', '#4c88aa', '#dce6ef', 'glass', 'fins',
    'Low entrance concept inspired by the airfield beside Aviation Park Road.'],
  loyang: ['portal', 'flat', '#50768b', '#d3d2bf', 'bridge', 'columns',
    'Concept showing the underground entrance beneath the road viaduct along Loyang Avenue.'],
  pasir_ris_east: ['pavilion', 'wave', '#428fa0', '#f0d4ae', 'louvers', 'palms',
    'Coastal concept with a wave canopy facing the flats along Pasir Ris Drive 1.'],
  tampines_north: ['pavilion', 'stepped', '#498c83', '#c8e4df', 'linkway', 'towers',
    'Concept with a covered approach in the blue and green colours of the new housing precincts.'],
  defu: ['portal', 'folded', '#486e8d', '#deae88', 'steel', 'vents',
    'Concept with a folded steel hood and vents inspired by the industrial estate along Tampines Road.'],
  serangoon_north: ['pavilion', 'slope', '#b65e46', '#f1d4a4', 'shops', 'canopy',
    'Concept with a deep projecting awning echoing the village shops near Ang Mo Kio Avenue 3.'],
  tavistock: ['pavilion', 'gable', '#a05b4c', '#eadabb', 'trees', 'brick',
    'Concept with low pitched eaves and a brick base inspired by the houses of Serangoon Gardens.'],
  teck_ghee: ['portal', 'flat', '#446e83', '#e4c59d', 'stair', 'louvers',
    'Concept marking the underground station where the North–South Corridor meets Ang Mo Kio Avenue 1.'],
  turf_city: ['pavilion', 'wing', '#627962', '#eedebe', 'columns', 'canopy',
    'Concept borrowing the long projecting canopy of the old Bukit Timah grandstand.'],
  maju: ['pavilion', 'slope', '#526e9b', '#ddd6c8', 'linkway', 'glass',
    'Concept with a sheltered campus walk and a glazed entrance along Clementi Road.'],
  west_coast: ['pavilion', 'sail', '#37899d', '#f1d49c', 'palms', 'steel',
    'Concept with a sail canopy on steel supports, inspired by the waterfront west of Clementi.'],
  jurong_lake_district: ['pavilion', 'stepped', '#376c91', '#bad8d9', 'skylight', 'garden',
    'Concept pairing a glass skylight with planting inspired by the lakeside district plan.'],
  taman_jurong: ['portal', 'stepped', '#a76040', '#f0ce94', 'ceramic', 'canopy',
    'CR20 concept near Jalan Terusan, with layered eaves inspired by Taman Jurong’s market.'],
  gul_circle_east: ['portal', 'folded', '#536679', '#c4d2da', 'grid', 'steel',
    'CR22 concept near Benoi Road with a folded canopy recalling the long factory sheds.'],

  // The Punggol extension plans include solar panels on the entrances.
  elias: ['pavilion', 'slope', '#396d96', '#ecd6b8', 'grid', 'linkway',
    'Concept with a solar panel grid above the sheltered approach from the Pasir Ris flats.'],
  riviera: ['portal', 'flat', '#425e8a', '#c6dbdc', 'grid', 'bridge',
    'Interchange concept with a solar canopy and a link to the elevated Punggol LRT.'],

  // Downtown northern extension. DE1 is underground, distinct from the
  // elevated North–South platforms planned at the next interchange.
  yew_tee_village: ['pavilion', 'arch', '#447e81', '#dbe0bb', 'trees', 'screen',
    'DE1 concept along Sungei Kadut Avenue with a screen inspired by the planted banks of Pang Sua Canal.'],
};
