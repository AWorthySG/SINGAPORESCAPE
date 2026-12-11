// Each class has a silhouette for its impact and a bright centre that keeps
// it visible over dark ground and warm town paving.
const profile = (motif, color, bright) => Object.freeze({ motif, color, bright });

const ATTACK_ART = {
  rogue: profile('blade', '#329b99', '#ccfff2'),
  swordsman: profile('blade', '#548fdd', '#def1ff'),
  corsair: profile('wave', '#39b9d4', '#d6fbff'),
  paladin: profile('ring', '#e5ac35', '#fff3af'),
  knight: profile('blade', '#7278dc', '#e7e6ff'),
  berserker: profile('burst', '#e06642', '#ffd59e'),
  juggernaut: profile('pulse', '#858db2', '#eff3ff'),
  gladiator: profile('blade', '#d99938', '#ffe5ac'),
  lancer: profile('bolt', '#71b1ee', '#e6f8ff'),
  brawler: profile('burst', '#e97768', '#ffddce'),
  samurai: profile('blade', '#c7527c', '#ffddea'),
  halberdier: profile('wave', '#b97f52', '#ffe4be'),
  monk: profile('pulse', '#67b994', '#d6ffe2'),
  merchant: profile('ring', '#dfac45', '#fff1bc'),
  archer: profile('bolt', '#9abb4d', '#f1ffbd'),
  ranger: profile('bolt', '#4aae70', '#d5ffd9'),
  pistoler: profile('burst', '#36b4ac', '#ddfff4'),
  sniper: profile('bolt', '#b4a85a', '#fff2b5'),
  ninja: profile('storm', '#8e64cf', '#e8d9ff'),
  wizard: profile('storm', '#7775e6', '#e0e8ff'),
  sorcerer: profile('bolt', '#c25dcf', '#feddff'),
  priest: profile('seal', '#e9bd67', '#fff9d8'),
  zealot: profile('storm', '#ef6e39', '#ffe0a1'),
  dancer: profile('ribbon', '#e77fb5', '#ffe4f4'),

  hawker: profile('burst', '#dc573d', '#ffd69a'),
  fisher: profile('wave', '#38aab9', '#cbfff6'),
  tailor: profile('ribbon', '#bd527a', '#ffd6e7'),
  delivery_rider: profile('burst', '#2faa9f', '#c4fff2'),
  tuition_teacher: profile('seal', '#8d70c5', '#f0e5ff'),
  civil_servant: profile('seal', '#578ac9', '#d9edff'),
  policeman: profile('pulse', '#517bc9', '#e5efff'),
  ns_regular: profile('bolt', '#869e42', '#edf6bb'),
  unemployed: profile('wave', '#b98d43', '#ffebbc'),
  firefighter: profile('wave', '#3cb8ed', '#d6faff'),
  staff_nurse: profile('pulse', '#3eb899', '#dcfff0'),
  estate_technician: profile('burst', '#97ab3f', '#f4ffc5'),
  bus_captain: profile('ring', '#ad5f8c', '#f8d9ed'),
  barber: profile('blade', '#b65f9b', '#fadcf2'),
  florist: profile('petal', '#d96ea3', '#ffe2f1'),
  wildlife_rescuer: profile('ring', '#6aab76', '#d8ffe0'),
  social_influencer: profile('ring', '#ed5ca3', '#ffe1f4'),
  financial_advisor: profile('seal', '#45a674', '#d0ffe4'),
  property_agent: profile('burst', '#dba331', '#fff2b4'),
  middle_manager: profile('bolt', '#e5657a', '#ffe4eb'),
  startup_founder: profile('seal', '#6995d2', '#dbf2ff'),
  personal_trainer: profile('pulse', '#ed7a36', '#ffe3b3'),

  kopitiam_barista: profile('wave', '#b9794f', '#ffe5c3'),
  mrt_controller: profile('bolt', '#35b28f', '#dbffe6'),
  queue_marshal: profile('ribbon', '#c35462', '#ffd9df'),
  durian_seller: profile('burst', '#a6b64d', '#faffc0'),
  wedding_emcee: profile('petal', '#de8e9c', '#fff0d5'),
  carpark_attendant: profile('seal', '#d8794d', '#ffe4c8'),
  karung_guni: profile('burst', '#a28b60', '#f8ebc7'),
  event_photographer: profile('burst', '#6e96db', '#f5f6ff'),
  bubble_tea_barista: profile('ring', '#bd76ba', '#fce0ff'),
  karaoke_host: profile('wave', '#876cdf', '#f0dfff'),
};

const DEFAULT_ART = profile('blade', '#6c94c5', '#eff6ff');

export function classAttackArt(classId) {
  return Object.hasOwn(ATTACK_ART, classId) ? ATTACK_ART[classId] : DEFAULT_ART;
}
