// Bird-corner studies. The feet grip the perch at y=0. Breast, tail,
// shoulders, neck and bill move on their own pivots during an answer.
import { BIRD_BY_ID } from '../../data/songbirds.js';
import { rigid } from '../../preview-3d/models/figure.js';
import { pigment, shade, sides, ink, gold, pearl, brass, bead, stroke, badge, wood, teak, jute, jade } from '../field/details.js';

const white=0xfff9e8,black=0x211f2c,blue=0x4b90ac,red=0xd63349;
// Tail length from rump, pitch, fan, crest, head, cheek, outer covert, beak
const plumage={
  zebra_dove:[.46,-.29,.23,0,0xb3a8a0,0xb4cfd3,0x614c46,0x4b4457],
  white_eye:[.235,-.09,.137,0,0xafd448,0xfbec67,0x436736,black],
  red_whiskered_bulbul:[.469,-.212,.174,.202,black,white,0x9b8577,black],
  common_iora:[.304,.12,.173,0,0xead633,0xffe746,white,0x493b31],
  magpie_robin:[.497,.57,.21,0,0x1e2c48,0x253255,white,ink],
  white_rumped_shama:[.748,.194,.161,0,0x182335,black,0x395277,ink],
  hill_myna:[.23,-.23,.215,0,0x23203b,0xf7bd2f,white,0xff7824],
  leafbird:[.38,.05,.159,0,0x71c735,0x28b2be,0x1b8282,black],
  moonlit_shama:[.756,.22,.184,.075,0x41426f,0xb6cdf9,0x899eee,0x33304e],
  starsong_lark:[.336,-.26,.252,.113,0xb98d58,0xfce3ab,0xe1ae6f,0x936235],
  jade_warbler:[.39,.273,.169,.048,0x45b08b,0xcceadb,0x9be1c6,ink],
  rift_nightingale:[.527,-.017,.291,.141,0x58397c,0xe4bbee,0xf097be,0x462c61],
  eternal_songbird:[.668,.25,.308,.194,0xf4b453,0xfffbbc,0xe1722f,0xd97130],
};

function feathers(m,key,p,c,w,detail) {
  const [length,,fan]=p;
  m.ellipsoid(0,.017,-.033,.137,.082,.141,key.includes('shama')?white:c,9,5);
  const n=detail?3:1;
  for(let i=-n;i<=n;i++){
    const u=i/n,l=length*(1-.244*Math.abs(u));
    const edge=p[6],tip=key.includes('shama')||key==='magpie_robin'?white:edge;
    const colour=key==='hill_myna'?black:w;
    const x=u*fan*.713;
    m.sweep([[u*.067,0,0,.055,colour],[x*.711,-.012,-l*.7,.05,i%2?shade(colour,1.19):colour],
      [x,-.016,-l*.923,.035,Math.abs(u)>.63?tip:colour],[x,-.008,-l,.002]],6);
    if(detail&&i%2===0&&['moonlit_shama','eternal_songbird','rift_nightingale'].includes(key))
      m.ellipsoid(x*.934,.028,-l*.799,.022,.012,.044,key==='eternal_songbird'?white:gold,6,4);
  }
}

function head(m,key,p,detail) {
  const [,,,crest,c,cheek,,bill]=p;
  const dove=key==='zebra_dove',bulbul=key==='red_whiskered_bulbul',myna=key==='hill_myna';
  const ring=key==='white_eye',leaf=key==='leafbird';
  m.ellipsoid(0,.019,0,.193,.19,.18,c,15,9);
  if(leaf)m.ellipsoid(0,-.038,.11,.139,.169,.089,black,10,6);
  if(crest){
    for(const d of [0,-1,1]){
      m.curve([[d*.045,.142,-.036,.069,c],[d*.063,.206,-.071,.057],
        [d*.082,.191+crest*(d?.54:.82),-.126,.022,d?c:shade(c,1.22)],
        [d*.084,.198+crest*(d?.663:1),-.103,.002]],6);
    }
  }
  for (const d of sides){
    m.ellipsoid(.112*d,-.03,.059,.077,.075,.093,cheek,10,6);
    if(bulbul) m.ellipsoid(.181*d,.018,.016,.029,.039,.046,red,8,5);
    if(myna) {
      m.curve([[.159*d,.02,.068,.023,gold],[.19*d,.047,-.051,.029],[.123*d,-.022,-.164,.036],[.106*d,-.071,-.15,.021]],6);
      m.ellipsoid(.149*d,-.069,.045,.037,.047,.035,0xff9834,8,5);
    }
    if (leaf||key==='jade_warbler'||key==='starsong_lark'||key==='moonlit_shama') {
      m.sweep([[.087*d,.098,.138,.01,leaf?gold:white],[.154*d,.107,.079,.019],
        [.178*d,.083,.012,.019],[.167*d,.057,-.096,.004]],6);
    }
    if(key==='rift_nightingale'||key==='eternal_songbird') {
      m.curve([[.135*d,.016,.082,.039,cheek],[.182*d,.012,-.064,.038,p[6]],[.138*d,.085,-.222,.001]],8);
    }
    // The species' orbital ring sits under a faceted glossy eye.
    if(ring||dove||myna||bulbul)
      m.ellipsoid(.124*d,.05,.124,.064,.064,.064,ring?white:dove?blue:myna?gold:0x695053,12,7);
    bead(m,.144*d,.05,.146,.047,black);
    if(detail){
      bead(m,.157*d,.069,.183,.014,white);
      bead(m,.181*d,.038,.17,.007,blue);
    }
  }
  const length=myna?.364:leaf?.347:dove?.285:.308;
  m.curve([[0,.027,.147,.055,bill],[0,.027,.207,myna?.057:.039],[0,.018,length*.88,.023,myna?gold:bill],
    [0,-.001,length,.002]],8);
  if(detail)for(const d of sides)bead(m,d*.027,.051,.218,.009,shade(bill,.58));
}

function wing(m,key,p,d,w,detail) {
  // Positive side is model right. The flight feathers overlap along the wrist.
  if(key==='hill_myna')w=0x282941;
  m.ellipsoid(0,0,-.06,.075,.146,.197,w,12,6);
  const n=detail?5:3;
  for(let i=0;i<n;i++){
    const u=i/(n-1),x=d*(.018+.029*Math.sin(u*3.14)),y=.082-.148*u;
    m.sweep([[x,y,-.093,.052,shade(w,.8+.073*i)],[x*.818,y-.007,-.234,.047],
      [-.063*d,y-.033,-.377+.092*u,.004,p[6]]],6);
    if(detail)m.ellipsoid(.07*d,y*.965,-.117-.05*u,.016,.025,.073,i%2?shade(p[6],.72):p[6],7,4);
  }
  if(key==='magpie_robin'||key==='common_iora'||key==='hill_myna')
    m.sweep([[.033*d,.082,.049,.021,white],[.073*d,.067,-.08,.033],[.033*d,.026,-.236,.021],[0,0,-.307,.003]],7);
  if(detail&&['rift_nightingale','eternal_songbird','moonlit_shama','starsong_lark'].includes(key)){
    m.group(.077*d,.041,-.013,1.571*d,()=>badge(m,0,0,0,.051,key==='eternal_songbird'?white:gold,4));
  }
  if(detail&&key==='zebra_dove')for(let i=0;i<3;i++)
    stroke(m,[[.065*d,.075,-.05*i],[.086*d,.022,-.025-.05*i],[.075*d,-.051,-.018-.05*i]],.009,p[6],5);
}

function trunk(m,key,p,c,b,detail) {
  m.ellipsoid(0,0,-.017,.212,.231,.295,c,14,8);
  m.ellipsoid(0,-.018,.084,.185,.212,.226,b,14,8);
  if(key==='red_whiskered_bulbul')m.ellipsoid(0,-.081,-.199,.13,.101,.108,red,9,5);
  if(key==='leafbird'||key==='magpie_robin'||key.includes('shama')||key==='red_whiskered_bulbul')
    m.ellipsoid(0,.131,.119,.173,.126,.183,key==='leafbird'||key==='red_whiskered_bulbul'?black:p[4],12,6);
  if(key==='red_whiskered_bulbul')m.ellipsoid(0,.163,.206,.119,.093,.111,white,9,5);
  if(detail&&key==='zebra_dove')for(let i=0;i<4;i++){
    const y=.019+i*.029;
    m.curve([[-.179,y+.027,.117,.008,p[6]],[-.127,y,.246,.008],[0,y-.019,.309-.006*i,.009],
      [.127,y,.246,.008],[.179,y+.027,.117,.008]],5);
  }
  if(detail&&key==='starsong_lark')for(let i=-2;i<=2;i++)
    m.ellipsoid(.052*i,.025+.014*Math.abs(i),.3-.012*i*i,.013,.031,.013,p[6],6,4);
}

export function bird(m,id,t=0,state='idle',detail=true) {
  const key=plumage[id]?id:'zebra_dove',p=plumage[key];
  const [c,b,w]=BIRD_BY_ID[key].colours.map(s=>pigment(s));
  const listen=state==='pause',sing=state==='sing',reply=state==='answer';
  const wave=Math.sin(t*(7+p[0]*11)),breath=Math.sin(t*4.5);
  const note=sing||reply?Math.pow(.5+.5*wave,.62):0;
  const foot=key==='hill_myna'?gold:0xbc6945;
  for(const d of sides){
    m.rod(.086*d,.001,.026,.077*d,.167,-.047,.016,foot,6);
    for(const k of detail?sides:[1])
      stroke(m,[[.086*d,.023,0],[.086*d+.023*k,.006,.062],[.086*d+.03*k,-.033,.062]],.011,foot,5);
    m.rod(.086*d,.016,0,.092*d,-.019,-.066,.01,foot,5);
  }
  const cache=(name,draw)=>rigid(m,'corner-'+key+name+Number(detail),draw);
  m.group(0,.323+.009*breath+.023*note,.014,0,()=>{
    cache('chest',part=>trunk(part,key,p,c,b,detail));
    m.group(0,-.026,-.222,0,()=>cache('tail',part=>feathers(part,key,p,c,w,detail)),1,p[1]+.079*breath+.125*note);
    for(const d of sides){
      m.group(.18*d,.027,-.006,-d*(reply?.657:.073*note),()=>{
        cache('wing'+d,part=>wing(part,key,p,d,w,detail));
      },1,-.123*note,d*(.095+.074*note+(reply?.32:0)));
    }
    const tilt=listen?.225:breath*.047;
    m.group(0,.213,.172,.156*Math.sin(t*2)+(listen?.343:0),()=>{
      cache('head',part=>head(part,key,p,detail));
      m.group(0,-.003,.168,0,()=>{
        m.sweep([[0,0,0,.039,shade(p[7],.73)],[0,-.002,.069,.028],[0,.001,key==='hill_myna'?.182:.125,.003]],7);
        if(note>.3)m.ellipsoid(0,.022,.042,.026,.009,.049,red,7,4);
      },1,.017+.326*note);
    },1,-.099-.253*note+.035*breath,tilt);
  },1,-.036+.028*breath);
}

export function birdStand(m,s,t) {
  const span=.666;
  m.rod(-span,.296,0,span,.296,0,.055,wood,11);
  for(const d of sides) {
    m.rod(.545*d,.01,0,.545*d,.288,0,.041,teak,8);
    m.frustum(.545*d,.026,0,.14,.108,.06,jade,10);
    m.frustum(.545*d,.061,0,.087,.087,.019,gold,10);
    for(let i=0;i<4;i++)m.rod(d*(.478+i*.027),.296,0,d*(.502+i*.027),.296,0,.061,i%2?jute:brass,9);
    bead(m,span*d,.296,0,.073,gold);
  }
  m.group(0,.343,0,0,()=>bird(m,s.id,t,s.state),1.174);
  if(s.state==='answer'||s.state==='pause'){
    for(const d of sides){
      const h=.936+.095*Math.sin(6*t);
      badge(m,.643*d,h,0,.074,s.state==='answer'?gold:pearl,4);
    }
  }
  s.bounds={r:1.16,h:1.555,mid:.733};
}
