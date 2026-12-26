import { eye, cheek, shade, swoop, wing, pearl, rose, dark, gold, sides } from './shapes.js';

export function slime(m,p) {
  const {c,k,t,hit,step}=p;
  const body=.59+.03*Math.sin(t*5)+.125*Math.abs(step)-.12*hit;
  const r=.473-.62*(body-.59);
  m.lathe([[.016,0,0,shade(c,.62)],[.078,r*.87,r*.87,c],[body*.34,r,r,c],
    [body*.82,r*.687,r*.65,k],[body,r*.28,r*.254,k],[body+.11,0,0,k,-.13,0,.068]],12,true);
  for (const d of sides) {
    eye(m,.158*d,body*.478,r*.784,.065);
    cheek(m,.249*d,body*.312,r*.768,.055);
    m.rod(0,body*.299,r*.998,d*.057,body*.35,r*.983,.014,dark,6);
  }
  m.ellipsoid(-.135,body*.776,r*.538,.055,.038,.034,pearl,7,4);
  m.ellipsoid(-.224,body*.691,r*.514,.021,.019,.016,pearl,5,3);
}

export function crab(m,p) {
  const {t,step,c,k,hit}=p;
  m.ellipsoid(0,.318,0,.441,.233,.282,c,11,6);
  m.ellipsoid(0,.24,.129,.295,.147,.18,k,9,6);
  for (const d of sides) {
    for (let j=-1;j<=1;j++) {
      const f=j*.193, y=(j+2)%2?step:-step;
      m.rod(d*.296,.247,f*.59,d*.503,.247+y*.043,f,.054,c,6);
      m.rod(d*.503,.247+y*.043,f,d*(.653-.064*j*j),.044+Math.max(0,y*d*.089),f*1.481,.042,c,5);
    }
    m.rod(d*.133,.451,.121,d*.15,.589,.138,.033,k,6);
    m.ellipsoid(d*.152,.587,.153,.086,.087,.085,pearl,7,5);
    eye(m,d*.149,.587,.216,.05,true);
    const x=d*(.533-.172*hit),y=.391+.068*Math.sin(t*4)*d+.114*hit,z=.259+.317*hit;
    m.rod(d*.279,.327,.108,x,y,z,.062,c,6);
    m.group(x,y,z,d*-.27,()=>{
      m.ellipsoid(0,0,0,.17,.138,.159,c,8,5);
      m.frustum(.069*d,.136,.02,.088,.015,.204,k,7);
      m.rod(-d*.052,.068,.074,-d*(.147-.094*hit),.207,.104,.049,c,6);
    },1,.433+hit*.848);
  }
  m.ellipsoid(0,.29,.302,.061,.018,.019,dark,7,4);
}
export function serpent(m,p) {
  const {t,c,k,hit,step,key}=p;
  for (let i=0;i<11;i++) {
    const a=i*.559;
    m.ellipsoid(Math.sin(a)*.317,.13+.042*(i%3),Math.cos(a)*.278-.066,.147,.137,.144,i%3===1?k:c,7,5);
  }
  const x=.096*Math.sin(t*3)+.073*step,z=.209+.325*hit,y=.81+.04*Math.cos(t*3)-.215*hit;
  m.rod(0,.2,0,-.104,.407,.062,.127,c,8);
  m.rod(-.104,.41,.068,x,y,z,.12,c,7);
  m.rod(-.104,.41,.133,x,y,z+.076,.083,k,7);
  if (key.includes('cobra')) {
    m.ellipsoid(x,y-.132,z-.012,.302,.289,.122,c,9,6);
    m.ellipsoid(x,y-.132,z+.04,.254,.21,.111,k,9,6);
  }
  m.ellipsoid(x,y,z+.075,.241,.182,.211,c,10,6);
  m.ellipsoid(x,y-.084,z+.151,.198,.081,.176,k,8,5);
  for (const d of sides) {
    eye(m,x+.132*d,y+.044,z+.226,.05,true);
    m.frustum(x+.083*d,y-.131,z+.283,0,.028,.116,pearl,5);
    m.rod(x,y-.103,z+.33,x+.052*d,y-.148,z+.405+hit*.081,.013,rose,5);
  }
}
export function reptile(m,p) {
  const {c,k,hit,step,t,key}=p;
  const croc=key.includes('crocodile'),turtle=key.includes('turtle');
  const y=(turtle?.33:.245)+.024*Math.sin(t*3);
  m.ellipsoid(0,y,0,.303,.205,.489,c,10,6);
  m.ellipsoid(0,y-.027,.116,.247,.164,.412,k,9,5);
  if (turtle) {
    m.ellipsoid(0,y+.104,0,.447,.268,.518,0x855531,10,6);
    for (let j=0;j<7;j++) {
      const a=j*1.047,r=j===6?0:.286;
      m.ellipsoid(Math.cos(a)*r,y+(j===6?.311:.226),Math.sin(a)*r,.151,.094,.152,0xba863e,6,4);
    }
  } else {
    swoop(m,[[0,y,-.246],[.054,y*.8,-.488],[.197,y*.52,-.698],[.284+.111*step,y*.53,-.911]],.128,c);
    for (let j=-2;j<=2;j++) m.frustum(0,y+.204,j*.14,.087,.004,.174,croc?gold:k,5);
  }
  const z=.482+hit*.209;
  m.ellipsoid(0,y+.071,z,.198,.165,.219,c,9,6);
  if (croc) {
    m.ellipsoid(0,y+.072+.091*hit,z+.178,.171,.091,.29,c,8,5);
    m.ellipsoid(0,y-.01,z+.173,.157,.064,.279,k,8,4);
  }
  for (const d of sides) {
    eye(m,.127*d,y+.15,z+.113,.054,croc);
    if (croc) for (let i=0;i<3;i++) m.frustum(.126*d,y+.023+hit*.029,z+.17+i*.09,0,.033,.11,pearl,4);
    for (const j of sides) {
      const x=.31*d,u=.267*j+d*j*.111*step;
      m.rod(.171*d,y,.237*j,x*1.16,y*.6,u,.068,c,6);
      m.ellipsoid(x*1.21,.084,u+.023,.088,.071,turtle?.208:.128,k,7,4);
    }
  }
}
export function swimmer(m,p) {
  const {c,k,t,hit,key}=p;
  const y=.443+.101*Math.sin(t*4)-.16*hit;
  const shark=key.includes('shark');
  m.ellipsoid(0,y,0,.27,.234,.541,c,11,6);
  m.ellipsoid(0,y-.099,.102,.254,.172,.396,shark?pearl:k,10,6);
  m.tri([0,y+.164,.113],[0,y+.473,-.153],[0,y+.134,-.183],c);
  for (const d of sides) {
    const a=.22*Math.sin(t*8);
    eye(m,.173*d,y+.029,.364,.043,shark);
    m.tri([.189*d,y,.2],[.536*d,y-.093,-.16],[.167*d,y,-.1],c);
    m.tri([0,y,-.381],[a,y+d*.286,-.717],[a,y+.034*d,-.681],c);
    if (shark) for (let j=0;j<3;j++) m.frustum(.061*(j+.41)*d,y-.073,.507-j*.02,0,.029,.094,pearl,5);
  }
}
export function jelly(m,p) {
  const {t,hit,c,k}=p;
  const y=.804+.073*Math.sin(t*4)-.194*hit;
  m.lathe([[y-.083,0,0,c],[y-.04,.403,.407,c],[y+.167,.307,.312,k],[y+.288,.144,.147,k],[y+.301,0,0]],11,true);
  for (let i=0;i<7;i++) {
    const x=(i-3)*.092,z=i%2?.048:-.054,d=Math.cos(t*6+i)*.068;
    m.ellipsoid(x,y-.041,z,.117,.091,.325,c,7,4);
    swoop(m,[[x,y-.023,z],[x+d,y-.213,z],[x-d,y-.35,z],[x*1.16,y-.463-.123*(i%2),z]],.045,i%2?k:0xa985e0,5);
  }
  for (const d of sides) eye(m,d*.132,y+.061,.328,.053);
}

export function bug(m,p) {
  const {c,k,key,t,hit,step}=p;
  const fly=/mosquito|fly|bee|hornet/.test(key),scorp=key.includes('scorpion');
  const y=fly?.626+.11*Math.sin(t*7)-.256*hit:.238+.08*hit;
  m.ellipsoid(0,y,-.15,.248,.212,.289,c,9,5);
  m.ellipsoid(0,y,.138,.214,.198,.198,k,8,5);
  if (fly) wing(m,.112,y+.089,-.043,.382,.71*Math.sin(t*21),0xd7f9f3);
  if (scorp) {
    const end=[.142,.708-hit*.21,-.017+hit*.45];
    swoop(m,[[0,.186,-.329],[.024,.336,-.572],[.116,.606,-.521],[.16,.754,-.345],end],.09,c);
    m.frustum(end[0],end[1]-.04,end[2],0,.069,.19,dark,6);
  }
  for (const d of sides) {
    for (let i=0;i<(fly?3:4);i++) {
      const z=(i-1.5)*.15,u=i%2?step:-step;
      const knee=[d*(.344-.028*u),y+(fly?-.129:.13),z];
      m.rod(d*.103,y,z*.72,...knee,.027,c,5);
      m.rod(...knee,d*.486,(fly?y-.226:.031)+Math.max(0,d*u*.102),z*1.612,.022,dark,5);
    }
    eye(m,.104*d,y+.05,.281,fly?.086:.065);
    if (fly) m.rod(0,y,.31,0,y-.088,.532,.016,dark,5);
    else m.frustum(.066*d,y-.081,.305,0,.038,.123,pearl,5);
  }
}
