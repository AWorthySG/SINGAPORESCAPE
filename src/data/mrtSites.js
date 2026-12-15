// Neighbourhood centres in playable Singapore tiles, north up. Interchanges
// need just one of their codes. Keep the short city blocks between the old
// districts and the western coast clear of existing towns and hunting grounds.
// Chinatown, Marina Bay and Gardens by the Bay use their original entrances.
export const MRT_SITES = {
  // North–South from Jurong East up to Woodlands, then down to the bay.
  NS1: [264, 338], // Jurong East
  NS2: [271, 313], // Bukit Batok
  NS3: [270, 254], // Bukit Gombak
  NS3A: [247, 233], // Brickland
  NS4: [245, 199], // Choa Chu Kang
  NS5: [256, 174], // Yew Tee
  NS6: [269, 148], // Sungei Kadut
  NS7: [290, 105], // Kranji
  NS8: [345, 30], // Marsiling
  NS9: [427, 34], // Woodlands
  NS10: [458, 49], // Admiralty
  NS11: [501, 55], // Sembawang
  NS12: [535, 77], // Canberra
  NS13: [531, 106], // Yishun
  NS14: [529, 141], // Khatib
  NS15: [538, 192], // Yio Chu Kang
  NS16: [546, 224], // Ang Mo Kio
  NS17: [529, 258], // Bishan
  NS18: [527, 278], // Braddell
  NS19: [510, 286], // Toa Payoh
  NS20: [497, 293], // Novena
  NS21: [478, 293], // Newton
  NS22: [456, 304], // Orchard
  NS23: [473, 304], // Somerset
  NS24: [499, 360], // Dhoby Ghaut
  NS25: [510, 360], // City Hall
  NS26: [510, 372], // Raffles Place
  NS28: [567, 464], // Marina South Pier

  // East–West and the Changi Airport spur.
  EW1: [719, 201], // Pasir Ris
  EW2: [751, 261], // Tampines
  EW3: [785, 281], // Simei
  EW4: [766, 306], // Tanah Merah
  EW5: [733, 313], // Bedok
  EW6: [694, 314], // Kembangan
  EW7: [664, 309], // Eunos
  EW8: [634, 303], // Paya Lebar
  EW9: [605, 308], // Aljunied
  EW10: [574, 315], // Kallang
  EW11: [550, 323], // Lavender
  EW12: [534, 329], // Bugis
  EW15: [510, 435], // Tanjong Pagar
  EW16: [491, 423], // Outram Park
  EW17: [396, 415], // Tiong Bahru
  EW18: [379, 415], // Redhill
  EW19: [363, 415], // Queenstown
  EW20: [347, 415], // Commonwealth
  EW21: [331, 415], // Buona Vista
  EW22: [315, 415], // Dover
  EW23: [293, 362], // Clementi
  EW25: [224, 335], // Chinese Garden
  EW26: [185, 333], // Lakeside
  EW27: [145, 319], // Boon Lay
  EW28: [119, 310], // Pioneer
  EW29: [94, 305], // Joo Koon
  EW30: [73, 310], // Gul Circle
  EW31: [53, 320], // Tuas Crescent
  EW32: [34, 316], // Tuas West Road
  EW33: [30, 289], // Tuas Link
  CG1: [814, 299], // Expo
  CG2: [865, 295], // Changi Airport

  // North East follows the western bank of Punggol Waterway.
  NE1: [429, 417], // HarbourFront
  NE5: [488, 372], // Clarke Quay
  NE7: [504, 305], // Little India
  NE8: [526, 299], // Farrer Park
  NE9: [549, 290], // Boon Keng
  NE10: [570, 279], // Potong Pasir
  NE11: [590, 265], // Woodleigh
  NE12: [588, 246], // Serangoon
  NE13: [604, 234], // Kovan
  NE14: [616, 215], // Hougang
  NE15: [605, 193], // Buangkok
  NE16: [586, 168], // Sengkang
  NE17: [586, 128], // Punggol
  NE18: [635, 79], // Punggol Coast

  // Circle and the Bayfront branch.
  CC2: [522, 347], // Bras Basah
  CC3: [543, 346], // Esplanade
  CC4: [566, 347], // Promenade
  CC5: [568, 332], // Nicoll Highway
  CC6: [590, 327], // Stadium
  CC7: [612, 324], // Mountbatten
  CC8: [630, 324], // Dakota
  CC10: [628, 283], // MacPherson
  CC11: [618, 268], // Tai Seng
  CC12: [605, 253], // Bartley
  CC14: [559, 251], // Lorong Chuan
  CC16: [510, 260], // Marymount
  CC17: [500, 274], // Caldecott
  CC18: [432, 271], // Bukit Brown
  CC19: [397, 293], // Botanic Gardens
  CC20: [375, 298], // Farrer Road
  CC21: [353, 301], // Holland Village
  CC23: [337, 428], // one-north
  CC24: [319, 438], // Kent Ridge
  CC25: [296, 421], // Haw Par Villa
  CC26: [355, 433], // Pasir Panjang
  CC27: [373, 428], // Labrador Park
  CC28: [413, 417], // Telok Blangah
  CC30: [477, 418], // Keppel
  CC31: [499, 435], // Cantonment
  CC32: [510, 447], // Prince Edward Road
  CC34: [591, 395], // Bayfront

  // Downtown runs around the eastern flank of the Bukit Timah reserve.
  DE1: [286, 170], // Yew Tee Village
  DT1: [291, 198], // Bukit Panjang
  DT2: [290, 218], // Cashew
  DT3: [290, 237], // Hillview
  DT4: [311, 245], // Hume
  DT5: [342, 254], // Beauty World
  DT6: [357, 270], // King Albert Park
  DT7: [382, 271], // Sixth Avenue
  DT8: [410, 273], // Tan Kah Kee
  DT10: [427, 292], // Stevens
  DT13: [520, 314], // Rochor
  DT17: [591, 421], // Downtown
  DT18: [499, 372], // Telok Ayer
  DT20: [488, 360], // Fort Canning
  DT21: [520, 333], // Bencoolen
  DT22: [540, 307], // Jalan Besar
  DT23: [563, 299], // Bendemeer
  DT24: [585, 298], // Geylang Bahru
  DT25: [606, 286], // Mattar
  DT27: [650, 284], // Ubi
  DT28: [673, 282], // Kaki Bukit
  DT29: [693, 290], // Bedok North
  DT30: [712, 285], // Bedok Reservoir
  DT31: [730, 278], // Tampines West
  DT33: [781, 249], // Tampines East
  DT34: [813, 267], // Upper Changi
  DT36: [825, 322], // Xilin
  DT37: [792, 334], // Sungei Bedok

  // Thomson–East Coast skirts Mandai and opens onto the coastal parkway.
  TE1: [392, 26], // Woodlands North
  TE3: [448, 78], // Woodlands South
  TE4: [485, 135], // Springleaf
  TE5: [524, 172], // Lentor
  TE6: [524, 219], // Mayflower
  TE7: [524, 241], // Bright Hill
  TE8: [500, 248], // Upper Thomson
  TE10: [445, 293], // Mount Pleasant
  TE12: [413, 300], // Napier
  TE13: [436, 304], // Orchard Boulevard
  TE15: [446, 415], // Great World
  TE16: [463, 415], // Havelock
  TE18: [504, 423], // Maxwell
  TE19: [536, 464], // Shenton Way
  TE21: [591, 448], // Marina South
  TE22A: [670, 367], // Founders’ Memorial
  TE23: [614, 363], // Tanjong Rhu
  TE24: [638, 361], // Katong Park
  TE25: [666, 345], // Tanjong Katong
  TE26: [691, 352], // Marine Parade
  TE27: [712, 356], // Marine Terrace
  TE28: [733, 350], // Siglap
  TE29: [753, 343], // Bayshore
  TE30: [773, 336], // Bedok South
  TE32: [858, 327], // Changi Terminal 5

  // Jurong Region and its campus and reservoir branches.
  JS2: [222, 209], // Choa Chu Kang West
  JS2A: [204, 207], // Forest Hill
  JS3: [207, 228], // Tengah
  JS4: [184, 231], // Hong Kah
  JS5: [149, 259], // Corporation
  JS6: [149, 278], // Jurong West
  JS7: [145, 298], // Bahar Junction
  JS9: [158, 332], // Enterprise
  JS10: [196, 348], // Tukang
  JS11: [197, 369], // Jurong Hill
  JS12: [199, 390], // Jurong Pier
  JW1: [128, 283], // Gek Poh
  JW2: [113, 270], // Tawas
  JW3: [92, 260], // Nanyang Gateway
  JW4: [68, 270], // Nanyang Crescent
  JW5: [54, 289], // Peng Kang Hill
  JE1: [229, 224], // Tengah Plantation
  JE2: [257, 220], // Tengah Park
  JE3: [265, 240], // Bukit Batok West
  JE4: [250, 312], // Toh Guan
  JE6: [241, 359], // Jurong Town Hall
  JE7: [225, 381], // Pandan Reservoir

  // Cross Island and its Punggol extension.
  CR2: [864, 238], // Aviation Park
  CR3: [827, 235], // Loyang
  CR4: [773, 225], // Pasir Ris East
  CR6: [711, 234], // Tampines North
  CR7: [663, 229], // Defu
  CR9: [588, 207], // Serangoon North
  CR10: [566, 216], // Tavistock
  CR12: [543, 241], // Teck Ghee
  CR14: [406, 254], // Turf City
  CR16: [349, 286], // Maju
  CR18: [286, 389], // West Coast
  CR19: [266, 362], // Jurong Lake District
  CR20: [216, 360], // Taman Jurong
  CR22: [98, 332], // Gul Circle East
  CP2: [679, 193], // Elias
  CP3: [640, 187], // Riviera
};
