import { wield, ease } from './classPoses.js';
export { releasePoint } from './classPoses.js';

// A-Worthlings face local +Z. The waist, clothing and expressions are built
// around the same oval so that the face reads from above as well as head-on.
const ink = 0x302438, honey = 0xeaa452, skin = 0xffd692, cream = 0xffe5b4;
const gold = 0xffbc3e, glint = 0xffed92, steel = 0x9cb9cf, silver = 0xe8f5ff;
const wine = 0x801e38, red = 0xcb3044, coral = 0xfa4c46;
const pine = 0x224c3d, leaf = 0x659d36, lime = 0xb7d44a;
const leather = 0x7a3b2c, sole = 0x39283a, brass = 0xbb6b2b;
const tau = 2 * Math.PI;
const sides = [-1, 1];

function panel(m, a, b, c, d, colour) {
  m.tri(a, b, c, colour);
  m.tri(a, c, d, colour);
}

// A row is height, half-width, half-depth, colour above, Z offset and
// optional dip at the front (a V-neck, a pointed helm or the brim of a hat).
function rings(m, rows, n = 12) {
  let previous;
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz, , z = 0, dip = 0] = rows[j];
    const ring = [];
    for (let i = 0; i <= n; i++) {
      const a = tau * i / n, u = Math.cos(a);
      const v = y - dip * Math.max(0, 1 - Math.min(i, n - i) * 5 / n);
      ring.push([rx * Math.sin(a), v, z + rz * u]);
      if (!previous || !i) continue;
      const colour = rows[j - 1][3];
      if (rows[j - 1][1]) m.tri(previous[i - 1], previous[i], ring[i], colour);
      if (rx) m.tri(previous[i - 1], ring[i], ring[i - 1], colour);
    }
    previous = ring;
  }
}

const body = [
  [.135, 0, 0, honey], [.18, .19, .16, honey], [.27, .29, .26, skin],
  [.47, .376, .33, skin], [.73, .407, .369, skin], [.96, .396, .356, cream],
  [1.1, .368, .336, cream], [1.26, .31, .293, cream],
  [1.385, .205, .185, skin], [1.46, 0, 0],
];

// Surface coordinates attach the smile and little cross to the rounded face.
function facePoint(x, y, depth = .007) {
  const row = y <= .96 ? 4 : y <= 1.1 ? 5 : y <= 1.26 ? 6 : 7;
  const [ay, ax, az] = body[row], [by, bx, bz] = body[row + 1];
  const t = (y - ay) / (by - ay), u = x / (ax + (bx - ax) * t);
  return [x, y, (az + (bz - az) * t) * Math.sqrt(1 - u * u) + depth];
}

function smile(m, hurt) {
  const line = (a, b, r) => m.rod(...facePoint(...a), ...facePoint(...b), r, ink, 5);
  rings(m, body, 16);
  line([0, 1.165], [0, 1.295], .018);
  line([-.06, 1.232], [.06, 1.232], .018);
  for (const d of sides) {
    const eye = d * .146;
    for (let i = -2; i < 2; i++) {
      const arc = j => [eye + j * .033, 1.112 - .014 * j * j];
      line(arc(i), arc(i + 1), .016);
    }
    const cheek = [d * .219, .98];
    const edge = a => facePoint(cheek[0] + Math.cos(a) * .063, cheek[1] + Math.sin(a) * .048);
    for (let i = 0; i < 8; i++) m.tri(facePoint(...cheek), edge(tau * i / 8), edge(tau * (i + 1) / 8),
      hurt > .1 ? 0xff6b57 : 0xfd9180);
  }
  // The tongue sits just inside the dark rim of the mouth.
  for (const tongue of [false, true]) {
    const p = (u, low) => facePoint(u * (tongue ? .053 : .083),
      (tongue ? .922 : 1.003) + (tongue ? -.012 : .014) * u * u
      - (low ? (tongue ? .030 : .129) * Math.sqrt(1 - u * u) : 0), tongue ? .019 : .01);
    for (let i = -4; i < 4; i++) {
      const a = i / 4, b = (i + 1) / 4;
      m.tri(p(a, true), p(b, true), p(a, false), tongue ? 0xff7175 : ink);
      m.tri(p(a, false), p(b, true), p(b, false), tongue ? 0xff7175 : ink);
    }
  }
}

function boots(m, stride, walking, bare = false) {
  for (const d of sides) {
    const z = d * stride * .159, step = Math.max(0, d * walking) * .112;
    const x = d * .151;
    if (!bare) {
      m.frustum(x, .151 + step, z, .102, .084, .15, leather, 8);
      m.ellipsoid(x, .055 + step, z + .038, .12, .055, .166, sole, 8, 4);
    }
    m.ellipsoid(x, .088 + step, z + .04, .12, bare ? .088 : .077, .158, bare ? skin : 0xad5932, 8, 4);
    if (!bare) m.frustum(x, .186 + step, z, .108, .111, .03, brass, 8);
  }
}

// Dark cloth, main cloth and the contrasting edge. These also colour the
// sleeves and the back of the costume, which faces the camera when running.
const wardrobes = {
  swordsman: [wine, red, steel],
  rogue: [0x3a234c, 0x813976, 0xdd78ac],
  archer: [0x395031, 0x84a42c, lime],
  ranger: [0x183935, 0x236248, 0x80ad47],
  pistoler: [0x17374c, 0x176578, 0xe78338],
  sniper: [0x41432b, 0x767a40, 0xc5af53],
  wizard: [0x17265b, 0x325bc3, 0x6acbff],
  sorcerer: [0x3e205e, 0x7636a2, 0xd265ce],
};

function cloak(m, time, walk, dark, main) {
  const trail = -.43 - .07 * walk + .024 * Math.sin(5 * time);
  const cloth = (x, low) => [x * (low ? .43 : .315), low ? .225 + .067 * x * x : .74,
    (low ? trail : -.422) + x * x * .132 + .019 * Math.cos(4 * Math.PI * x)];
  for (let i = -4; i < 4; i++) {
    const a = i / 4, b = (i + 1) / 4;
    panel(m, cloth(a, true), cloth(a, false), cloth(b, false), cloth(b, true), i % 2 ? main : dark);
    m.rod(...cloth(a, true), ...cloth(b, true), .011, gold, 4);
  }
  const back = y => trail + (-.422 - trail) * (y - .225) / .515 - .047;
  m.rod(0, .37, back(.37), 0, .66, back(.66), .026, gold, 5);
  m.rod(-.095, .565, back(.565), .095, .565, back(.565), .026, glint, 5);
}

function hood(m, dark, main, edge) {
  // A peaked opening around the forehead leaves the cross and smile visible.
  rings(m, [[1.22, .396, .376, dark, 0, -.115], [1.27, .406, .387, edge, 0, -.11],
    [1.3, .399, .379, main, 0, -.113], [1.5, .252, .23, main, -.04],
    [1.62, 0, 0, main, -.115]]);
  for (const d of sides) {
    m.group(d * .361, 1.039, -.045, 0, () => {
      m.ellipsoid(0, 0, 0, .11, .333, .27, main, 8, 5);
      m.rod(.018*d, -.222, .19, -.033*d, .218, .197, .025, edge, 5);
    }, 1, 0, d * .23);
  }
  m.ellipsoid(0, 1.083, -.177, .427, .433, .281, dark, 12, 6);
}

function quiver(m, long) {
  m.group(0, .64, -.458, 0, () => {
    m.frustum(0, 0, 0, .095, .135, .66, leather, 8);
    for (const y of [-.31, .304]) m.frustum(0, y, 0, .125, .147, .04, gold, 8);
    for (let i = -1; i <= 1; i++) {
      const x = i * .056, tip = (long ? .74 : .626) - Math.abs(i) * .062;
      m.rod(x, .297, 0, x*1.38, tip, 0, .014, cream, 5);
      m.rod(x*1.25, tip-.139, 0, x*1.38, tip-.015, 0, .034, long ? lime : coral, 4);
    }
  }, 1, -.107, .723);
}

function star(m, x, y, z, size) {
  const tip = i => {
    const a = i*tau/10, r = (i%2 ? .475 : 1)*size;
    return [x+Math.sin(a)*r, y+Math.cos(a)*r, z];
  };
  for (let i = 0; i < 10; i++) {
    const a=tip(i), b=tip(i+1);
    m.tri(a, b, [x,y,z+size*.32], i%2 ? glint : gold);
    m.tri(a, b, [x,y,z-size*.32], i%2 ? gold : glint);
  }
}

function pointedHat(m, dark, main, edge, wizard, sway) {
  const d = wizard ? 1 : -1;
  m.group(0,1.364,0,0,()=>{
    rings(m,[[-.061,.336,.337,dark],[-.041,.55,.49,edge],[-.008,.566,.496,main],
      [.047,.356,.329,gold],[.101,.342,.308,main],[.221,.242,.228,main,-.021],
      [.317,.149,.144,main,-.031],[.356,0,0]],16);
    // Taper the hat into a bent point that sways as the player walks.
    m.group(.013*d,.264,-.03,0,()=>{
      m.ellipsoid(0,.104,0,.144,.217,.125,main,9,5);
      m.group(0,.211,0,0,()=>m.frustum(0,.115,0,.111,.02,.23,main,9),1,0,-d*.91);
    },1,0,-d*(1.03+sway));
    if (wizard) {
      star(m,.382,.241-sway*.28,.036,.119);
      star(m,0,-.676,.415,.119);
    } else {
      star(m,-.082,.196,.25,.086);
      // Both horns of a golden crescent curl in towards the throat.
      const moon=i=>[.091*Math.cos(i*.49),-.668+.091*Math.sin(i*.49),.411];
      for (let i=2;i<11;i++) m.rod(...moon(i),...moon(i+1),.012+.033*Math.sin((i-2)*Math.PI/8),gold,5);
    }
  },1,0,-.045*d);
}

function costume(m, id, time, walk) {
  const [dark,main,edge]=wardrobes[id];
  const guns = id==='pistoler' || id==='sniper';
  const mage = id==='wizard' || id==='sorcerer';
  const sway=.057*Math.sin(time*5)*walk;
  rings(m, [
    [mage ? .161 : .28, mage ? .404 : .327, mage ? .353 : .297, ink, 0, .044],
    [mage ? .193 : .318, mage ? .401 : .359, mage ? .359 : .32, dark, 0, .05],
    [.423, .389, .36, main, 0, .035], [.746, .424, .389, dark, 0, .094],
    [.784, .433, .398, guns ? edge : gold, 0, .095], [.799, .423, .389, ink, 0, .095],
    [.805, .39, .349, ink, 0, .095],
  ], 16);
  if (id==='swordsman' || id==='rogue' || mage) cloak(m,time,walk,dark,main);
  if (mage) {
    for (const side of sides) {
      m.rod(0,.698,.401,side*.091,.432,.381,.018,gold,5);
      m.rod(side*.091,.432,.381,side*.231,.18,.305,.018,gold,5);
    }
    pointedHat(m,dark,main,edge,id==='wizard',sway);
  } else if (id==='swordsman') {
    for (const y of [.445, .583]) m.ellipsoid(0, y, .383, .042, .046, .032, gold, 7, 4);
    // Red headband around the steel cap, with two trailing ends at the knot.
    rings(m, [[1.263, .321, .31, ink, 0, -.06], [1.276, .341, .336, red, 0, -.061],
      [1.354, .341, .332, coral, 0, -.055], [1.377, .334, .324, steel, 0, -.051],
      [1.472, .236, .238, silver], [1.545, 0, 0]], 16);
    m.ellipsoid(-.315, 1.311, -.126, .097, .097, .107, red, 7, 4);
    for (const d of sides) {
      const z = -.325 - .09 * walk, y = 1.25 + d * .129 + Math.sin(time * 6) * .023;
      panel(m, [-.29, 1.26, -.14], [-.346, 1.366, -.09], [-.55, y, z], [-.466, y - .1, z], d === 1 ? coral : red);
    }
  } else {
    rings(m, [[.42,.404,.383,leather], [.527,.425,.396]], 16);
    if (guns) {
      if (id==='pistoler') {
        m.group(0,1.342,0,0,()=>{
          rings(m, [[-.065,.324,.315,leather],[-.053,.516,.432,brass],
            [.015,.551,.458,0x99502b],[-.002,.345,.33,leather],
            [.097,.336,.305,0xb0592b],[.239,.272,.239,brass],[.218,0,0]],16);
          m.ellipsoid(0,.05,.328,.063,.063,.03,gold,7,4);
        },1,0,.109);
        for (const d of sides) {
          m.rod(d*.247,.705,.33,d*.282,.44,.287,.032,edge,5);
          m.rod(d*.274,.696,-.307,-d*.245,.425,-.304,.037,leather,5);
          m.ellipsoid(0,.524+d*.066,.396,.037,.037,.027,gold,6,4);
        }
      } else {
        rings(m, [[1.3,.334,.321,dark],[1.314,.496,.453,edge],[1.349,.491,.452,main],
          [1.396,.353,.336,dark],[1.452,.345,.317,main],[1.56,.223,.192,edge],[1.594,0,0]],16);
        for (const d of sides) {
          m.group(d*.194,.554,.346,.519*d,()=>{
            m.box(0,0,0,.194,.158,.062,dark);
            m.box(0,.036,.031,.197,.077,.024,edge);
            m.ellipsoid(0,.018,.049,.019,.02,.02,gold,5,3);
          });
          m.group(-.294,1.437,.209,0,()=>{
            m.ellipsoid(0,.048,0,.05,.136,.058,d>0 ? lime : leaf,6,4);
          },1,0,.625+d*.532);
          m.box(d*.125,.517,-.379,.189,.311,.128,dark);
          m.box(d*.125,.586,-.45,.193,.081,.033,edge);
        }
      }
    } else {
      rings(m, [[.70,.43,.405,dark,0,.079],[.785,.45,.405,main,0,.073],
        [.849,.437,.399,edge,0,.057],[.87,.409,.38,main,0,.057]],16);
      if (id==='archer') {
        // Rust-red field cap with a short brim and a feather.
        rings(m,[[1.274,.347,.337,wine,0,-.056],[1.314,.369,.347,0xab4527,0,-.056],
          [1.44,.346,.312,0xcf6038,-.056],[1.538,.217,.176,0xe37147,-.1],[1.573,0,0]],12);
        m.ellipsoid(0,1.336,.282,.318,.035,.196,0x8b3126,10,4);
        m.group(-.315,1.468,0,0,()=>m.ellipsoid(0,0,0,.06,.187,.032,gold,6,4),1,0,.519+sway);
      } else hood(m,dark,main,edge);
      if (id!=='rogue') quiver(m,id==='ranger');
      m.group(0,.482,.395,0,()=>{
        m.box(0,0,0,.169,.136,.05,gold);
        m.box(0,0,.027,.093,.074,.012,id==='rogue' ? edge : leather);
      },1,0,id==='rogue' ? .785 : -.19);
    }
  }
}

export function hero(m, p = {}) {
  const { time = 0, walk = 0, swing = 0, hurt = 0, dodge = 0, skillId } = p;
  const id = Object.hasOwn(wardrobes,p.classId) ? p.classId : p.tool==='bow' ? 'archer' : 'swordsman';
  const axe = p.tool==='axe', melee = axe || id==='rogue' || id==='swordsman';
  const pace = time * 13, stride = Math.sin(pace) * walk;
  const tuck = Math.sin(dodge * Math.PI);
  const ready = ease(swing,0,.28)-ease(swing,.28,.53);
  const release = ease(swing,.28,.53)-ease(swing,.58,1);
  const active = ready+release;
  const defence = skillId==='second_wind' || skillId==='parry' || skillId==='swordsman_technique';
  const power = skillId==='heroic_strike' || skillId==='assassinate';
  const side = p.hitIndex % 2 ? 1 : -1;
  const lunge = melee && !defence ? release * (power ? .16 : .087) : 0;
  // Keep the sight line fixed while the trigger breaks. A crouch translates
  // both the eye and stock, and the boots stay planted through the recoil.
  const dip = skillId==='ghillie' ? .11 : skillId==='dive_roll' ? .1 :
    skillId==='pistoler_technique' || skillId==='vanish' ? .135 :
    skillId==='camouflage' || defence ? .071 : 0;
  const bob = (.014 * Math.sin(time * 3.1) + .052 * Math.abs(stride)) * (1-active)
    - .44 * lunge - dip * active;
  const lean = .045 * walk * (1-active) + .72 * lunge - .102 * hurt;
  const slip = skillId==='shadow_step' ? .24*side*ready : skillId==='vanish' ? -.16*side*ready : 0;
  // Dive Roll turns once between its two releases. Both revolvers are level
  // at the shot beats, even as the swing clock wraps to the other hand.
  const dive = skillId==='dive_roll' ? ease((p.hitIndex||0)+swing,.53,1.53) : 0;
  const roll = skillId==='disengage' ? -.2*ready : dive*tau;
  // Roll about the middle of the body, keeping the boots on the ground
  // at both ends. The weapon and cape travel with their own hand and collar.
  m.group(slip, .785 + .14 * tuck + .189*Math.sin(dive*Math.PI), lunge - .066 * hurt, 0, () => {
    m.group(0, -.785, 0, 0, () => {
      boots(m, stride, Math.cos(pace) * walk);
      m.group(0, bob, 0, 0, () => {
        smile(m, hurt);
        costume(m, id, time, walk);
        wield(m, {id, time, skill:skillId, t:swing, ready, release, active, stride, tuck,
          side, axe, hit:p.hitIndex || 0, total:p.hitCount || 1, trim:wardrobes[id][2]});
      }, 1, lean, -.047 * stride * (1-active));
    });
  }, 1, tau * ease(dodge, 0, 1), roll);
}

export function guide(m, { time = 0, walk = 0, hurt = 0 } = {}) {
  boots(m, Math.sin(time * 10) * walk, Math.cos(time * 10) * walk, true);
  m.group(0, .018 * Math.sin(time * 2.9), 0, .068 * Math.sin(time * 1.7), () => {
    smile(m, hurt);
    rings(m, [[1.31, .322, .303, leather, 0, -.03], [1.326, .542, .494, gold, 0, -.03],
      [1.361, .541, .494, glint, 0, -.03], [1.412, .334, .321, pine],
      [1.466, .298, .277, gold], [1.538, .19, .179, glint], [1.562, 0, 0]], 16);
    rings(m, [[.701, .429, .4, leaf, 0, .104], [.8, .425, .401, lime, 0, .122],
      [.825, .405, .387, leaf, 0, .12]], 16);
    for (const d of sides) {
      m.group(.067 * d, .519, .377, 0, () => m.ellipsoid(0, 0, 0, .042, .159, .046, leaf, 6, 4), 1, 0, d * .51);
    }
    m.ellipsoid(0, .64, .408, .083, .083, .086, pine, 7, 4);
    const wave = .5 + .5 * Math.sin(time * 2.49);
    m.ellipsoid(-.461 - wave * .078, .67 + .172 * wave, .143, .11, .128, .114, skin, 8, 5);
    m.ellipsoid(.445, .628, .275, .11, .128, .114, skin, 8, 5);
    for (let i = 0; i < 3; i++) {
      m.group(.308 + .12 * i, .757, .394, i % 2 ? -.47 : .47, () => {
        m.box(0, 0, 0, .137, .301, .018, i % 2 ? gold : cream);
        m.box(0, .028 - .044 * (i % 2), .011, .125, .044, .009, leaf);
        m.box(0, .081, .011, .125, .022, .01, 0x53b4bf);
      });
    }
  });
}


function eye(m, x, y, z, radius) {
  m.ellipsoid(x, y, z, radius, radius * 1.12, radius * .77, ink, 7, 5);
  m.ellipsoid(x - radius * .22, y + radius * .385, z + radius * .59,
    radius * .35, radius * .35, radius * .29, 0xffffff, 5, 3);
}

export function chicken(m, { time = 0, walk = 0, swing = 0, hurt = 0 } = {}) {
  const phase = time * 18;
  const peck = ease(swing, .29, .53) - ease(swing, .57, .87);
  const stretch = ease(swing, 0, .27) - ease(swing, .27, .49);
  const plumage = hurt > .29 ? 0xffd0c2 : 0xfff4d7;
  const wing = Math.sin(time * 6.25) * .08 + peck * .925 + walk * .18;
  for (const d of sides) {
    const z = d * Math.sin(phase) * walk * .115;
    const y = .036 + Math.max(0, d * Math.cos(phase)) * walk * .087;
    m.rod(d * .092, .214, -.04, d * .092, y, z, .028, brass, 6);
    for (const s of sides) m.rod(d * .092, y, z, d * .092 + s * .049, y, z + .101, .024, gold, 5);
  }
  m.group(0, .311 + walk * Math.abs(Math.sin(phase)) * .044, peck * .163 - .069 * hurt, 0, () => {
    m.ellipsoid(0, 0, 0, .239, .207, .282, plumage, 10, 6);
    for (const d of sides) {
      m.group(.187 * d, .084, .04, 0, () => {
        m.ellipsoid(0, -.073, -.061, .089, .129, .202, 0xffd89a, 8, 4);
        m.ellipsoid(d * .041, -.038, -.072, .061, .093, .19, plumage, 7, 4);
      }, 1, -.22, wing * d);
      m.group(.067 * d, .147, -.222, 0, () =>
        m.ellipsoid(0, 0, 0, .065, .168, .066, 0xe9b67c, 7, 4), 1, -.72, -.317 * d);
    }
    m.ellipsoid(0, .194, -.269, .066, .189, .079, plumage, 7, 5);
    // Snap forward, then lift the head separately from the legs.
    m.group(0, .101, .139, .12 * Math.sin(time * 3.2), () => {
      m.ellipsoid(0, .109, .034, .143, .174, .141, plumage, 9, 5);
      m.ellipsoid(0, .248, .078, .175, .168, .176, plumage, 10, 6);
      for (const d of sides) {
        eye(m, d * .102, .267, .207, .039);
        m.ellipsoid(.032 * d, .129, .228, .042, .069, .04, red, 6, 4);
      }
      m.group(0, .21, .278, 0, () => m.frustum(0, 0, 0, .072, 0, .15, gold, 6), 1, 1.749);
      for (let i = -1; i <= 1; i++) {
        m.ellipsoid(0, .401 - .024 * i * i, .059 + .084 * i, .043, .094 - .013 * i * i,
          .063, i ? red : coral, 6, 4);
      }
    }, 1, .04 + peck * .984 - stretch * .24 + .076 * Math.sin(phase) * walk);
  }, 1, .133 * peck - .16 * hurt);
}

export function boar(m, { time = 0, walk = 0, swing = 0, hurt = 0 } = {}) {
  const phase = time * 13;
  const brace = ease(swing, 0, .29) - ease(swing, .29, .53);
  const rush = ease(swing, .29, .53) - ease(swing, .58, 1);
  const fur = hurt > .31 ? 0xef9c69 : 0xa65c3c;
  const mane = 0x633031;
  for (const d of sides) for (const f of sides) {
    const z = f * .296 + f * d * Math.sin(phase) * walk * .165;
    const y = .06 + Math.max(0, f * d * Math.cos(phase)) * walk * .104;
    m.frustum(d * .204, y + .208, z, .077, .109, .341, leather, 7);
    m.frustum(d * .204, y, z, .081, .075, .116, ink, 7);
  }
  const breath = .019 * Math.sin(time * 3.7);
  m.group(0, .516 + breath - .079 * brace + .029 * rush, .211 * rush - .093 * (brace + hurt), 0, () => {
    m.ellipsoid(0, .012, -.076, .36, .357, .513, fur, 11, 7);
    m.ellipsoid(0, -.121, -.023, .327, .226, .452, 0xdc965a, 9, 5);
    for (let i = -2; i <= 1; i++) {
      m.group(0, .312 - i * i * .016, i * .156, 0, () =>
        m.frustum(0, 0, 0, .146, 0, .334, mane, 6), 1, -.837);
    }
    const swish = Math.sin(7 * time);
    m.rod(0, .074, -.513, swish * .097, .174, -.683, .026, leather, 6);
    m.ellipsoid(swish * .097, .199, -.695, .046, .077, .052, mane, 6, 4);
    m.group(0, .072, .345, .042 * Math.sin(time * 3.7), () => {
      m.ellipsoid(0, 0, .051, .362, .351, .314, fur, 12, 7);
      m.ellipsoid(0, -.12, .204, .304, .224, .196, 0xe69862, 9, 5);
      for (const d of sides) {
        m.group(.262 * d, .227, .013, 0, () => {
          m.ellipsoid(0, 0, 0, .106, .194, .07, mane, 7, 4);
          m.ellipsoid(0, .018, .05, .071, .124, .038, 0xf49a79, 7, 4);
        }, 1, 0, -.734 * d);
        eye(m, .144 * d, .061, .334, .053);
        m.rod(d * .092, .126, .355, d * .222, .199, .253, .024, ink, 5);
        m.ellipsoid(.24 * d, -.018, .287, .056, .044, .034, 0xff907b, 6, 3);
        // Ivory tusks sweep outward from the jaw and narrow to points.
        m.rod(.16 * d, -.174, .329, d * .245, -.139, .398, .046, skin, 6);
        m.group(d * .25, -.064, .403, 0, () =>
          m.frustum(0, 0, 0, .048, 0, .192, cream, 7), 1, -.066, -.168 * d);
      }
      m.ellipsoid(0, -.078, .399, .178, .131, .089, 0xf88576, 10, 5);
      for (const d of sides) m.ellipsoid(.068 * d, -.076, .481, .031, .053, .016, 0x702932, 6, 4);
    }, 1, .417 * brace - .376 * rush + .063 * walk * Math.sin(phase));
  }, 1, -.125 * hurt, .04 * Math.sin(phase) * walk);
}

