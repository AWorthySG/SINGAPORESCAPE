// Neck, step and wing carriage are offsets from each bird's own
// proportions. An attack stretches the neck forward and a walk brings
// the raised leg into the normal stride.
const wade=[
  // rise, forward, head turn, nod, wing spread, lift, planted foot, train
  [.028,.024,.106,-.083,.081,0,.016,-.04],
  [-.108,.147,-.328,.265,.378,.157,-.029,-.19],
  [.129,-.077,.29,-.146,.046,.039,-.022,.067],
  [-.193,.245,.083,.146,.68,.073,.075,.148],
  [.077,.063,.524,.163,.102,.221,.028,-.12],
  [-.043,-.007,-.167,-.207,.928,0,.019,-.273],
];
const land=[
  [.012,0,.073,0,0,0,0,.012],
  [.055,-.026,.296,-.086,.316,.056,-.011,.229],
  [-.062,.107,-.187,.176,.023,.008,.027,-.242],
  [-.027,.072,-.342,-.113,.621,.021,.046,.112],
  [.089,-.047,.472,.096,.043,0,-.025,-.206],
  [.006,.027,.127,-.254,.833,.089,.041,.319]
];
const hover=[
  [.01,.008,.098,.06,0,0,0,0],
  [.051,-.036,-.193,.259,.252,0,0,.216],
  [-.056,.047,.167,-.093,-.684,0,0,-.343],
  [-.018,.027,-.289,.071,-.393,0,0,-.096],
  [.084,-.053,.292,-.235,.155,0,0,-.352],
  [.007,.052,.087,.314,-.752,0,0,.419],
];

export function carriage(p,form,swift){
  const {stage,habitat,mane=1,reach:billReach=1,fan=1}=p.form||{};
  const profile=(stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
  const long=p.key==='grey_heron'||p.key==='milky_stork',heavy=p.key==='runaway_cassowary';
  const [rise,reach,turn,nod,spread,lift,step,sweep]=(long?wade:swift?hover:land)[profile];
  const idle=(1-p.hit)*(1-(p.walk||0)*.873);
  const facing=habitat?-1:1;
  const owl=/owl|screech/.test(p.key);
  if(heavy){
    // Cassowaries run with a low head and lead with one long stride.
    // Each posture closes on the same contact point at full extension.
    const [up,dz,yaw,tip,push,stride]=[
      [.071,.058,.234,-.147,.019,.069],[-.08,.234,-.131,.251,.047,.172],
      [.184,-.062,.391,-.233,.136,.069],[-.039,.258,.356,.114,.098,.183],
      [.101,.026,-.413,-.092,.152,-.183],[.151,.119,.037,.064,.086,.117],
    ][profile];
    return {...form,profile,mane,billReach,fan,side:facing,step:stride*idle,lift:push*idle,train:sweep,
      rise:up*idle,reach:dz*idle,turn:yaw*idle,nod:tip*idle,raise:spread*.17*(1-p.hit),
      extra:profile===2||profile===5};
  }
  return {...form,profile,mane,billReach,fan,side:facing,step:step*idle,lift:lift*idle,train:sweep,
    rise:rise*idle,reach:reach*idle*(owl?.48:1),
    turn:turn*idle*(owl?1.62:1),nod:nod*idle,
    raise:spread*(1-p.hit),
    extra:profile===2||profile===5,
  };
}
