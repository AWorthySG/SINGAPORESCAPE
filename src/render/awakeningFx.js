import { awakeningArt } from '../data/awakenings.js';
import { applyScreen, projectFlat } from './projection.js';
import { fxProgress } from './fxdepth.js';

// Awakenings run alongside the ordinary class pose. A crest announces the
// chosen path, a stroke connects the cast and impact, then a small class
// illustration plays out. Their clocks are all driven by the game's effect.
const INK = '#192646', LIGHT = '#fffce6', GOLD = '#ffd574';
const { sin, cos, PI } = Math, TAU = 2 * PI;
const clamp = t => Math.min(1, Math.max(0, t));
const out = t => 1 - (1 - clamp(t)) ** 3;

// Draw at actor scale. Dark rims keep pastel marks visible on light paving
// and the highlights stay bright against dense foliage and night scenes.
class Brush {
  constructor(ctx, colour, trim) {
    this.c = ctx;
    this.colour = colour;
    this.trim = trim;
  }
  trace(width, colour = this.colour) {
    const c = this.c;
    if (!this.trim) {
      c.strokeStyle = INK;
      c.lineWidth = width + 1.8;
      c.stroke();
    }
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
    if (width >= 3 && !this.trim) {
      c.strokeStyle = LIGHT;
      c.lineWidth = width * .28;
      c.stroke();
    }
  }
  fill(colour = this.colour) {
    const c = this.c;
    c.closePath();
    c.fillStyle = colour;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.stroke();
  }
  line(x, y, ex, ey, width = 3, colour) {
    const c = this.c;
    c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey);
    this.trace(width, colour);
  }
  bend(x, y, u, v, ex, ey, width = 3, colour) {
    const c = this.c;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(u, v, ex, ey);
    this.trace(width, colour);
  }
  // Polygon and polyline coordinates are consecutive x,y pairs.
  shape(xy, colour, width = 0) {
    const c = this.c;
    c.beginPath(); c.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    if (width) this.trace(width, colour);
    else this.fill(colour);
  }
  disc(x, y, r, colour, h = r, a = 0) {
    const c = this.c;
    c.beginPath(); c.ellipse(x, y, r, h, a, 0, TAU); this.fill(colour);
  }
  arc(x, y, r, start, sweep, width = 3, colour) {
    const c = this.c;
    c.beginPath(); c.arc(x, y, r, start, start + sweep); this.trace(width, colour);
  }
  spark(x, y, r, colour = LIGHT) {
    const d = .28 * r;
    this.shape([x, y-r*1.28, x+d, y-d, x+r, y, x+d, y+d, x, y+r*1.28, x-d, y+d, x-r, y, x-d, y-d], colour);
  }
  box(x, y, w, h, colour) {
    const c = this.c;
    c.beginPath(); c.rect(x, y, w, h); this.fill(colour);
  }
  ray(x, y, a, near, far, width, colour) {
    const u = cos(a), v = sin(a);
    this.line(x + u*near, y + v*near, x + u*far, y + v*far, width, colour);
  }
  // Radial cuts have a full curved leading edge and taper behind it.
  crescent(x, y, r, angle, sweep, colour) {
    const c = this.c;
    c.beginPath(); c.arc(x, y, r, angle, angle+sweep);
    c.quadraticCurveTo(x + cos(angle+sweep/2)*r*.55, y + sin(angle+sweep/2)*r*.55, x + cos(angle)*r, y + sin(angle)*r);
    this.fill(colour);
    if (!this.trim) this.arc(x, y, r - 1.6, angle+.16, sweep-.32, 1, LIGHT);
  }
}

const SIDES = [-1, 1];

// Each class has its own impact motion. p is the settling time, q is the
// outward impulse and s is the lift on that impulse's return to ground.
export const AWAKENING_MOTIONS = {
  rogue(b, p, q, s) {
    // Staggered inward cuts, leaving a flash at the crossing.
    for (const h of SIDES) {
      const t = h < 0 ? q : out((p-.16)*2);
      b.crescent(h*(22-34*t), 0, 22, (h > 0 ? PI : 0) - 1 + .4*t, 1.85);
    }
    b.spark(0, -3, 3 + 5*s);
  },
  swordsman(b, p, q) {
    b.crescent(-4, 5, 32, -2.7 + 2*q, 1.8);
    b.line(-8, -5, 3, -16, 3, GOLD);
    b.shape([-6,-9, 23*q,-30*q, 5,-5, -17,7], LIGHT);
    b.spark(-4, -10, 5);
  },
  corsair(b, p, q, s) {
    for (const h of SIDES) {
      const x = h*(5+17*q);
      b.bend(0, 8, x, 16, x, -7*s, 6);
      b.arc(x-6*h, -7*s, 6, h > 0 ? PI : -1, 4.1, 3.5, LIGHT);
      b.disc(x+4*h, -14*s, 2, LIGHT);
    }
  },
  paladin(b, p, q) {
    for (let i = 0; i < 8; i++) b.ray(0, -13, i*PI/4+.35*p, 10, 12 + 11*q, 3, i%2 ? GOLD : undefined);
    b.disc(0, -13, 10);
    b.line(0, -19, 0, -6, 3, LIGHT); b.line(-5, -14, 5, -14, 3, LIGHT);
  },
  knight(b, p, q) {
    for (const h of SIDES) {
      const x = h * (17-16*q);
      b.shape([x,-21, x+17*h,-15, x+14*h,3, x,16]);
      b.line(x+4*h, -14, x+11*h, -11, 1.8, LIGHT);
    }
    b.spark(0, -7, 8*q, GOLD);
  },
  berserker(b, p, q, s) {
    for (const h of SIDES) {
      b.shape([0,10, 24*h,2, h*(23+7*s),-17*q, 12*h,-7, 9*h,-25*s, 3*h,-9]);
      b.bend(0, 11, 16*h, 2, h*(13+5*s), -9*s, 3, GOLD);
    }
  },
  juggernaut(b, p, q, s) {
    for (const h of SIDES) {
      b.shape([0,8, h*12,2, h*15,8, h*30*q,1], undefined, 4);
      for (let i = 0; i < 3; i++) {
        const x = h*(6+q*(i*9+3)), y = -s*(29-i*7);
        b.shape([x-4,y, x-2,y-6, x+4,y-3, x+3,y+3], i === 1 ? GOLD : undefined);
      }
    }
  },
  gladiator(b, p, q, s) {
    const y = -8 - 12*q;
    b.shape([-16,y+7,-20,y-8,-8,y-1,0,y-13,8,y-1,20,y-8,16,y+7], GOLD);
    b.line(-14, y+4, 14, y+4, 4);
    b.spark(0, y, 4+s);
  },
  lancer(b, p, q) {
    for (let i = -1; i <= 1; i++) {
      const d = out((p-Math.abs(i)*.11)*2);
      const x = d*26-15+i*8, y = 16-d*31+i*7;
      b.line(x-12, y+14, x, y, 3);
      b.shape([x-5,y-1, x+9,y-11, x+1,y+5], i ? undefined : LIGHT);
    }
  },
  brawler(b, p, q) {
    for (let i = -1; i <= 1; i++) {
      const x = 10*i;
      b.shape([x-9,-19, x,-10, x+19*q,16*q, x-5,-3]);
      b.spark(x-9, -19, 3, GOLD);
    }
  },
  samurai(b, p, q, s) {
    b.disc(0, -12, 12*q, GOLD);
    b.shape([-33,2, -7,-7, 34*q,-11*q, 1,-2], LIGHT);
    for (let i = 0; i < 5; i++) b.disc((i-2)*12*q, -10-22*s+sin(i*3+p*9)*6, 2.5, undefined, 5, i+p*3);
  },
  halberdier(b, p, q) {
    const a = -2.7+q*2;
    b.crescent(0, 0, 26, a, 2);
    b.crescent(0, 0, 26, a+PI, 2);
    b.ray(0, 0, a+1, -28, 28, 2, GOLD);
    b.disc(0, 0, 4, LIGHT);
  },
  monk(b, p, q, s) {
    for (let i = -2; i <= 2; i++) {
      const a = i*.58*q;
      b.disc(13*sin(a), 3-13*cos(a), 5, i%2 ? LIGHT : undefined, 14, a);
    }
    b.disc(0, 4, 18, GOLD, 3);
    b.spark(0, -26, 4+s);
  },
  merchant(b, p, q) {
    for (let i = 0; i < 5; i++) {
      const a = i*TAU/5+p*3;
      const x = 20*cos(a)*q, y = 15*sin(a)-7;
      const w = 2+5*Math.abs(cos(i+p*8));
      b.disc(x, y, w, GOLD, 8);
      if (w > 4) b.line(x, y-4, x, y+4, 2);
    }
  },
  archer(b, p, q) {
    for (let i = -1; i <= 1; i++) {
      const x = i*(4+q*13), y = 35*out((p-(i+1)*.08)*2)-26;
      b.line(x + i*7, y - 17, x, y, 2, LIGHT);
      b.shape([x-5,y-5,x,y+6,x+5,y-5,x,y-3]);
    }
  },
  ranger(b, p, q, s) {
    // The eagle's pinions unfold outward, longest feathers last.
    for (const h of SIDES) for (let i = 2; i >= 0; i--) {
      const x = h*(16+(14-i*4)*q), y = -17+i*9-10*s;
      b.bend(0, -4, h*17, y+14, x, y, 5, i === 1 ? LIGHT : undefined);
    }
    b.spark(0, -4, 6, GOLD);
  },
  pistoler(b, p, q) {
    // Distinct beats for the two hands, then a joining streak.
    for (const h of SIDES) {
      const f = clamp((p-(h > 0 ? .22 : 0))*2);
      const x = 15*h, y = -6*h;
      b.arc(x, y, 2+11*out(f), f*PI, PI*1.62, 2.5);
      b.spark(x, y, 2+9*sin(f*PI), h > 0 ? GOLD : LIGHT);
    }
    if (p > .22) b.line(-10, 4, 26*q-11, -5, 2, LIGHT);
  },
  sniper(b, p, q) {
    for (let i = 0; i < 4; i++) {
      const a = i*PI/2;
      b.arc(0, -4, 25-11*q, a+.16, 1.25);
      b.ray(0, -4, a, 17-9*q, 31-9*q, 2, LIGHT);
    }
    b.spark(0, -4, 7*q);
  },
  ninja(b, p, q) {
    for (let i = 0; i < 4; i++) {
      const a = i*PI/2 + q*3.4;
      b.shape([0,0, 26*cos(a),26*sin(a), 10*cos(a+.85),10*sin(a+.85)]);
    }
    b.disc(0, 0, 4, LIGHT);
  },
  wizard(b, p, q) {
    const d = q*17;
    b.disc(0, -29, 7, GOLD);
    b.shape([0,-25, -d,-6, -3,-8, -11,15, d,-12, 2,-10, 7,-25], undefined);
    b.line(3,-26,-7,-9,2,LIGHT);
  },
  sorcerer(b, p, q, s) {
    const h = 3 + 11*s;
    for (const side of SIDES) b.bend(-24,-6,0,-6+side*h*2,24,-6,4);
    b.disc(10*sin(p*TAU), -6, 4, GOLD, h*.85);
    b.disc(0, -29*q, 2, LIGHT);
  },
  priest(b, p, q) {
    b.disc(0, -27, 6+11*q, GOLD, 4);
    b.disc(0, -27, 3+8*q, INK, 1.6);
    for (const h of SIDES) {
      b.bend(3*h, 8, 28*h, 7, (18+10*q)*h, -21, 6);
      b.bend(6*h, 0, 17*h, -2, 18*h, -14*q, 3, LIGHT);
    }
    b.spark(0, -9, 8);
  },
  zealot(b, p, q, s) {
    for (let i = -1; i <= 1; i++) {
      const x = 13*i, y = -20-11*s+8*Math.abs(i), a = sin(i*2+p*8)*6;
      b.shape([x,9, x-8,-2,x+a,y,x+4,-13,x+8,-2]);
      b.disc(x, 0, 3, GOLD, 6, .2);
    }
  },
  dancer(b, p, q, s) {
    for (const h of SIDES) {
      const d = h*(12+14*q);
      b.bend(0,-5,d,-31*s,d,-6,4);
      b.bend(d,-6,d,18*s,0,-5,4);
      b.spark(d,-6,3, GOLD);
    }
  },
  hawker(b, p, q, s) {
    // A toss of ingredients above a rocking wok.
    b.line(12,1,25,-2-12*s,4,GOLD);
    b.bend(-20, -2+6*s, 0, 24, 20,-2-6*s, 8);
    b.line(-18, -3+5*s, 18,-3-5*s,2,LIGHT);
    for (let i = 0; i < 6; i++) {
      const f = clamp(p*1.25-i*.05);
      b.disc(-14+29*f+5*cos(i), -6-sin(f*PI)*(12+i*3), 3, i%2 ? GOLD : '#93fbaa', 2, i+p*6);
    }
  },
  fisher(b, p, q, s) {
    const x = 40*p-20, y = 2-26*s;
    b.bend(-24,10,0,0,24,10,3,LIGHT);
    b.shape([x-5,y,x-16,y-7,x-16,y+7]);
    b.disc(x,y,11,undefined,7);
    b.disc(x+5,y-1,2,LIGHT);
    b.disc(x-8,y+11,2,LIGHT);
  },
  tailor(b, p, q) {
    const x = 46*q-23;
    for (let i = -17; i < x; i += 8) {
      b.line(i-3,-9, i+3,3,2);
      b.line(i+3,-9, i-3,3,2,LIGHT);
    }
    b.bend(x,-3, x-11,-25, x-20,-17,2,GOLD);
    b.line(x-6,-12, x+5,6,2,LIGHT);
  },
  delivery_rider(b, p, q, s) {
    const x = q*35-16, y = -20*s;
    b.line(x-29,y,x-14,y,3);
    b.line(x-34,y+6,x-20,y+6,2,GOLD);
    b.box(x-11,y-10,22,18);
    b.line(x,y-10,x,y+8,3,LIGHT);
    b.line(x-11,y-4,x+11,y-4,3,GOLD);
  },
  tuition_teacher(b, p, q) {
    for (const h of SIDES) {
      const x = h*(5+18*q);
      b.shape([0,-4,x,-10,x,8,0,15], LIGHT);
      b.line(x*.2,1,x*.8,-3,1.5);
    }
    b.shape([-8,-17,-2,-10,10,-18-10*q], undefined, 4);
  },
  civil_servant(b, p, q, s) {
    const y = 23*q-23-6*s;
    b.box(-19,5,38,8,LIGHT);
    b.box(-16,y-6,32,10);
    b.disc(0,y-14,9,GOLD);
    for (const h of SIDES) b.spark(h*(14+10*q), 2-12*s, 4);
  },
  policeman(b, p, q) {
    for (const h of SIDES) {
      const x = h*(20-9*q);
      b.arc(x,-2,10, .8*h+q*PI, PI*1.65,4);
      b.disc(x,-2,2,GOLD);
    }
    b.box(-4,-6,8,8,LIGHT);
  },
  ns_regular(b, p, q, s) {
    for (let i = 0; i < 3; i++) {
      const y = i*10 - 23 - s*6;
      b.shape([-17,y, 0,y+10*q, 17,y], i === 1 ? GOLD : undefined, 5);
    }
    b.spark(0, -28, 5);
  },
  unemployed(b, p, q, s) {
    const r = 5 + 19*q;
    b.line(0,-12,0,11,2,LIGHT);
    b.arc(4,11,4,0,PI,2,LIGHT);
    b.shape([-r,-6,-r*.7,-16,0,-21,r*.7,-16,r,-6,r*.5,-10,0,-6,-r*.5,-10]);
    for (const h of SIDES) b.disc((r+3)*h, 4-17*s, 2, LIGHT, 4, .38);
  },
  firefighter(b, p, q, s) {
    for (let i = -1; i <= 1; i++) {
      const x = i*(10+q*13);
      b.bend(0,12, x*.4,-37*s, x,-5, 5);
      b.disc(x,-6,4,LIGHT,6, i*.6);
      b.disc(x*1.35,-5-14*s,2);
    }
  },
  staff_nurse(b, p, q, s) {
    b.box(-7,-22,14,27,LIGHT); b.box(-14,-15,28,13,LIGHT);
    b.shape([-27,3,-13,3,-6,-2,1,-16*s,6,8,11,2, 12+14*q,2], undefined, 3);
  },
  estate_technician(b, p, q) {
    for (let i = 0; i < 8; i++) b.ray(0,-5,i*PI/4+q*1.7, 12,19,6);
    b.disc(0,-5,15);
    b.disc(0,-5,8,GOLD);
    b.ray(0,-5,q*PI,-5,5,2,INK);
  },
  bus_captain(b, p, q, s) {
    const y = -3-6*s, w = 9+8*q;
    b.box(-w,y-13,w*2,23); b.box(-w+3,y-8,w*2-6,10,LIGHT);
    for (const h of SIDES) {
      b.disc((w-4)*h,y+10,3,INK);
      b.disc((w-4)*h,y+5,2,GOLD);
    }
    b.line(0, y-8, 0,y+1,2);
  },
  barber(b, p, q) {
    const gap = .09+Math.abs(sin(p*TAU*1.5))*.56;
    for (const h of SIDES) {
      b.ray(0,-4, -PI/2 + h*gap, -9,19,3,LIGHT);
      b.arc(-h*(4+gap*9),8,5,0,TAU,4);
    }
    b.disc(0,-4,3,GOLD);
  },
  florist(b, p, q) {
    for (let i = 0; i < 7; i++) {
      const a = i*TAU/7;
      b.disc(13*cos(a)*q,-5+13*sin(a)*q, 4+7*q, i%2 ? undefined : LIGHT,5,a);
    }
    b.disc(0,-5,7,GOLD);
  },
  wildlife_rescuer(b, p, q) {
    const r = 8+14*q;
    b.arc(0,-4,r,0,TAU,3);
    for (const h of SIDES) {
      b.line(-r*.86, h*.45*r-4, r*.86, h*.45*r-4,1.5,LIGHT);
      b.line(h*.45*r,-r*.86-4,h*.45*r,r*.86-4,1.5,LIGHT);
    }
    b.spark(0,-4,4,GOLD);
  },
  social_influencer(b, p, q, s) {
    b.arc(0,-4,16+5*q,q*2,1.8*PI,4,LIGHT);
    const y = -5-8*s;
    b.shape([0,y+10,-11,y,-11,y-6,-6,y-9,0,y-5,6,y-9,11,y-6,11,y]);
    b.spark(18,-16,4+2*s,GOLD);
  },
  financial_advisor(b, p, q) {
    for (let i = 0; i < 3; i++) {
      const h = (i+1)*7*q;
      b.box(-17+12*i,12-h,8,h);
    }
    b.shape([-21,-4,-6,-15,2,-11,22*q,-27*q], GOLD, 3);
    b.shape([22*q-9,-27*q+1,22*q,-27*q,22*q-2,-27*q+9], GOLD);
  },
  property_agent(b, p, q) {
    for (let i = -1; i <= 1; i++) {
      const x = 16*i, y = 3-16*out((p-(i+1)*.09)*2);
      b.box(x-7,y+1,14,11-y,LIGHT);
      b.shape([x-9,y+2,x,y-7,x+9,y+2]);
      b.box(x-2,5,4,7,GOLD);
    }
  },
  middle_manager(b, p, q, s) {
    for (const h of SIDES) for (let i = 0; i < 3; i++) {
      b.bend(h*9,-1+i*4, h*(22+q*8),-10+i*6, h*22,-20+8*i-8*s, 3, i === 1 ? GOLD : undefined);
    }
    b.box(-12,-12,24,17,LIGHT);
    b.shape([-11,-11,0,-3,11,-11]);
  },
  startup_founder(b, p, q, s) {
    const y = 7-25*p;
    b.bend(-10, 13, 8, 9, 0,y, 5,GOLD);
    b.shape([-7,y+2,-12,y+10,12,y+10,7,y+2]);
    b.shape([-6,y+6,-6,y-5,0,y-14,6,y-5,6,y+6],LIGHT);
    b.disc(0,y-2,3);
    for (const h of SIDES) b.disc(h*(6+8*q),13,3+s,LIGHT);
  },
  personal_trainer(b, p, q, s) {
    const y = 4-14*q+2*sin(12*p);
    b.line(-25,y,25,y,4,GOLD);
    for (const h of SIDES) {
      b.box(15*h-4,y-11,8,22);
      b.box(22*h-2,y-7,4,14,LIGHT);
      b.shape([h*3,y+13,h*8,y+9,h*8,y+13,h*12,y+9],GOLD,2);
    }
  },
  kopitiam_barista(b, p, q, s) {
    const h = 16+14*s;
    b.bend(17,-h,-12,-14,0,3,4,GOLD);
    b.arc(10, 3, 6,-PI/2,PI,3,LIGHT);
    b.shape([-13,-2,13,-2,9,11,-9,11],LIGHT);
    b.disc(0,-2,13,'#854a33',3);
    b.line(-15,12,15,12,2);
    b.shape([13,-h,17,-h-6,26,-h,21,-h+7]);
  },
  mrt_controller(b, p, q) {
    for (const h of SIDES) b.line(h*5,-21,h*(8+15*q),14,3);
    for (let i = 0; i < 3; i++) {
      const y = -9+((i*8+p*32)%24), w = 10+y*.54;
      b.line(-w,y,w,y,2,LIGHT);
    }
    b.box(-13,-24,26,11,INK);
    for (let i = 0; i < 3; i++) b.disc(-8+8*i,-18,3, q*3>i ? '#a1ffad' : GOLD);
  },
  queue_marshal(b, p, q) {
    const w = 8+14*q;
    b.bend(-w,-9,0,22*(1-q),w,-9,5);
    for (const h of SIDES) {
      b.line(h*w,-10,h*w,10,3,LIGHT);
      b.disc(h*w,-12,5,GOLD);
      b.disc(h*w,10,7,INK,2);
    }
    b.bend(-w,-2,0,16,w,-2,3);
  },
  durian_seller(b, p, q, s) {
    for (const h of SIDES) {
      const x = h*10*q;
      b.shape([x,9,x+h*8,6,x+h*13,0,x+h*9,-4,x+h*12,-11,x+h*6,-10,x+h*4,-19,x,-17]);
      b.disc(x,-3,6,GOLD,10,-.2*h);
      b.spark(h*(5+11*q),-20-5*s,4);
    }
  },
  wedding_emcee(b, p, q, s) {
    const w = 21-12*q;
    for (const h of SIDES) {
      b.line(h*(w+5),10,w*h,-7,2,GOLD);
      b.line(h*(w+1),9,h*(w+10),11,2,GOLD);
      b.shape([w*h,-3,h*(w-9),-18,h*(w+5),-22,h*(w+4),-6]);
    }
    b.spark(0,-24,2+7*s);
  },
  carpark_attendant(b, p, q) {
    b.box(-17,-19,34,27,LIGHT);
    for (let i = -1; i <= 1; i++) for (let j = 0; j <= 1; j++) {
      b.disc(i*10,j*11-11,3,(i+2+j*3) <= q*6 ? undefined : INK);
    }
    b.line(-21,14, -21+42*q,14,4,GOLD);
  },
  karung_guni(b, p, q) {
    const x = 28-21*q;
    for (const h of SIDES) {
      b.box(h*x-7,-22*q,13,17,LIGHT);
      b.line(h*x-4,4-22*q,h*x+3,4-22*q,2);
    }
    b.shape([-13,-15,13,-15,8,-8,16,4,12,13,-12,13,-16,4,-8,-8]);
    b.line(-10,-9,10,-9,3,GOLD);
  },
  event_photographer(b, p, q, s) {
    for (const h of SIDES) for (const v of SIDES) {
      const x = (30-9*q)*h, y = (21-5*q)*v-4;
      b.shape([x-h*8,y,x,y,x,y-v*7],undefined,3);
    }
    for (let i = 0; i < 6; i++) {
      const a = i*PI/3+q*2;
      b.arc(0,-4,12-7*s,a,.87,4,LIGHT);
    }
    b.spark(0,-4,2+9*s,GOLD);
  },
  bubble_tea_barista(b, p, q, s) {
    b.line(4,0,8,-27,4,GOLD);
    b.shape([-12,-12,12,-12,8,14,-8,14]);
    b.line(-14,-12,14,-12,3,LIGHT);
    for (let i = -2; i <= 2; i++) {
      const f = clamp(p*1.45-(i+2)*.11);
      b.disc(i*(3+7*sin(f*PI)), 8-(21+5*i)*sin(f*PI),3,INK);
    }
  },
  karaoke_host(b, p, q, s) {
    for (let i = -3; i <= 3; i++) {
      const h = 3+9*Math.abs(sin(9*p+i));
      b.line(7*i,5-h,7*i,5+h,3,i%2 ? undefined : GOLD);
    }
    b.shape([-8,-12,-8,-21-8*s,10,-26-8*s,10,-17],LIGHT,2.6);
    b.disc(-11,-12,5,undefined,3,-.35);
    b.disc(7,-17,5,undefined,3,-.35);
  },
};

// The crest is the actual path art from the skill picker. Keep its image
// with the effect, so avatars from old saves never fill a global cache.
function crest(b, e, dx, t, calm) {
  if (!e.crest && typeof Image !== 'undefined') {
    e.crest = new Image();
    e.crest.src = awakeningArt(e.cls, e.path);
  }
  const c = b.c, r = e.ultimate ? 16 : 13;
  const side = dx < 0 ? 1 : -1;
  c.save();
  c.translate(16*side, -42 - (calm ? 0 : 6*out(t*5)));
  c.globalAlpha *= 1-clamp((t-.58)*3);
  if (e.crest?.complete && e.crest.naturalWidth) {
    c.drawImage(e.crest, -r, -r, r*2, r*2);
  } else {
    b.spark(0,0,r*.62);
    b.disc(0,0,r*.27);
  }
  if (!b.trim) {
    for (const h of SIDES) {
      b.bend(h*(r+1), 0, h*r, r+4, h*3, r+4, 2, e.ultimate ? GOLD : undefined);
    }
    b.spark(0,r+4,3.5, e.ultimate ? GOLD : LIGHT);
  }
  c.restore();
}

// Connect the endpoints with the path's motion, from a single expanding
// streak to two independent curved trails.
function travel(b, dx, dy, path, t, ultimate) {
  const len = Math.hypot(dx, dy);
  if (t < .08 || t > .52 || len < 4 || path === 2) return;
  const c = b.c;
  c.save();
  c.rotate(Math.atan2(dy, dx));
  c.globalAlpha *= 1 - clamp((t-.38)/.14);
  const head = clamp((t-.08)/.32), tail = clamp((t-.21)/.30);
  if (path === 0) {
    const x = len*head, start = len*tail, width = (ultimate ? 9 : 6)*sin(head*PI);
    b.shape([start,0, x-6,-width, x+5,0, x-6,width]);
    b.line(start,0,x,0,2,LIGHT);
    b.spark(x,0,5, GOLD);
  } else {
    const arc = Math.min(32, .27*len);
    for (const h of SIDES) {
      const a = len*head, v = h*arc*sin(head*PI);
      const lift = h*arc*sin(tail*PI);
      const mid = (head+tail)*.5, control = h*2*arc*sin(mid*PI)-(lift+v)*.5;
      b.bend(len*tail,lift,mid*len,control,a,v,3,h === 1 ? LIGHT : undefined);
      b.disc(a,v,4,h === 1 ? undefined : GOLD);
    }
  }
  c.restore();
}

function guard(b, t) {
  const c = b.c;
  const d = out(t*3), w = 27*d, h = 20*d;
  c.save();
  c.globalAlpha *= .20;
  b.shape([0,-h-6,w,-h+4,w,5,w*.68,14,0,h+5,-w*.68,14,-w,5,-w,-h+4]);
  c.restore();
  for (const sign of SIDES) {
    b.bend(0,h+5, sign*w,17,sign*w,1,3);
    b.line(sign*w,1,sign*w,-h+4,3);
    if (!b.trim) b.bend(sign*w,-h+4,sign*w*.33,-h+1,0,-h-6,2,LIGHT);
  }
}

function afterglow(b, path, q, ultimate) {
  if (!ultimate && b.trim) return;
  const n = ultimate ? (b.trim ? 4 : 8) : 4;
  const r = 21 + (ultimate ? 19 : 12)*q;
  for (let i = 0; i < n; i++) {
    const a = i*TAU/n + (path === 1 ? .9*q : .46);
    if (ultimate) {
      b.ray(0,-3,a,r-4,r+4,2,GOLD);
      if (!b.trim) b.spark(cos(a)*(r+7),sin(a)*(r+7)-3,3.5);
    } else {
      b.spark(cos(a)*r,sin(a)*r-3,3, path === 2 ? GOLD : LIGHT);
    }
  }
}

// This effect spans two independently scaled rows. Project the ground under
// each actor, then raise the effect to chest height in that actor's frame.
function chest(pj, x, y) {
  if (!pj) return { x, y: y-6, s: 1 };
  const point = projectFlat(pj, x, y+12);
  point.y -= 18*point.s;
  return point;
}

export function drawAwakening(ctx, e, ox, oy, pj, trim, calm, caster) {
  const motion = AWAKENING_MOTIONS[e.cls];
  if (!motion) return;
  const source = chest(pj, (caster?.x ?? e.x)-ox, (caster?.y ?? e.y)-oy);
  const local = e.path === 2 || (e.x === e.ex && e.y === e.ey);
  const dest = local ? source : chest(pj, e.ex-ox, e.ey-oy);
  const age = fxProgress(e);
  const t = calm ? .62 : age;
  const impactAt = local ? .18 : .37;
  const p = clamp((t-impactAt)/(1-impactAt));
  const q = out(p*1.65), s = sin(p*PI);
  const b = new Brush(ctx, e.colour, trim);
  ctx.save();
  applyScreen(ctx, pj);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.globalAlpha *= Math.min(1, age*11, (1-age)*4.5);

  ctx.save();
  ctx.translate(source.x,source.y);
  ctx.scale(source.s,source.s);
  const dx = (dest.x-source.x)/source.s, dy = (dest.y-source.y)/source.s;
  if (e.path === 2) guard(b,t);
  if (!calm) travel(b,dx,dy,e.path,t,e.ultimate);
  crest(b,e,dx,t,calm);
  ctx.restore();

  if (p > 0) {
    ctx.translate(dest.x,dest.y);
    ctx.scale(dest.s,dest.s);
    ctx.globalAlpha *= clamp(p*6);
    const size = (e.ultimate ? 1.19 : 1)*(.73+.26*out(p*5));
    if (e.path === 0) {
      // Overshoot on contact, then settle into the class mark.
      const k = size + .19*sin(PI*clamp(p*3));
      ctx.scale(k,k);
      if (!trim) b.arc(0,-3,10+22*q, .15,PI-.3,3);
    } else if (e.path === 1) {
      // A pair of crescents overtakes the main mark on opposing sides.
      ctx.scale(size,size);
      for (const h of SIDES) b.crescent(0,-4,25+5*s, q*PI+h*PI/2,1.52,h > 0 ? LIGHT : undefined);
    } else {
      // Put the class emblem on the rim opposite the overhead crest.
      // The centre of the barrier stays clear of the mascot's face.
      ctx.translate(25,-4-5*q);
      ctx.scale(.64*size,.64*size);
    }
    afterglow(b,e.path,q,e.ultimate);
    motion(b,p,q,s);
  }
  ctx.restore();
}
