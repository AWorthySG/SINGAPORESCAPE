import {contour} from './contour.js';
import {ruff,haunch} from './detail.js';
import {sides,shade,pearl,lock} from './shapes.js';
import {rigid,bead,tau} from '../../preview-3d/models/figure.js';

function hawser(m){
  // Each twist climbs to the next coil at the back of the pile.
  for(let j=0;j<(m.coarse?1:2);j++){
    const steps=m.coarse?31:73,points=[];
    for(let i=0;i<=steps;i++) {
      const a=(i/steps)*tau*2.42-1.73;
      const roll=a*10+j*Math.PI;
      const r=.364+.042*Math.cos(a*.43)+.011*Math.cos(roll);
      points.push([Math.sin(a)*r,.041+.026*a/tau+.016*Math.sin(roll),Math.cos(a)*r*1.177,
        m.coarse?.04:.023,j?0xae5c24:0xe9973b]);
    }
    m.sweep(points,m.coarse?5:7);
  }
  m.curve([[.281,.074,.244,.042,0x90502b],[.285,.073,.372,.039,0xd38a3b],
    [.389,.031,.451,.035,0xe19745],[.481,.028,.442,.039,0xad5622]],7);
  for(let j=-1;j<=1;j++)m.rod(.476,.031,.44,.531,.017,.44+.038*j,.012,0xffb960,6);
}
// Paws close on the same point on both the reed panicle and the loose warp.
// Keeping the grip in hand space stops the bundle slipping on a lunge.
function glean(m,dock,elder,field){
  if(dock){
    const r=.029,b=field?0xc8d1bb:0xe6a752;
    m.curve([[-.228,-.156,.038,.012,0x70402c],[-.217,-.028,.055,r,b],
      [-.126,.016,0,r,b],[.003,-.01,.002,r,0x904827],[.143,.017,0,r,b],
      [.231,.157,-.039,r,b],[.279,.212,-.096,r,0x904827],
      [.329,.211,-.106,r,b],[.366,.132,-.073,r,b],[.271,.066,-.034,r,0xbe7e33],
      [.219,.131,.018,.022,b],[.188,.134,.102,.004,b]],8);
    for(let j=-1;j<=1;j++){
      m.rod(-.228,-.139,.039,-.216+.033*j,-.218,.074,.008,b,5);
      if(!m.coarse)m.rod(.193,.114+.025*j,-.005,.255,.126+.025*j,.018,.012,0x86472d,5);
    }
  }else{
    const s=field?-1:1;
    const h=elder?.282:field?.151:.102;
    m.curve([[-.245*s,-.122,0,.004,0x648039],[0,0,0,.011,0xb09c30],
      [.129*s,.061,-.006,.008,0xd3a13c],[.269*s,h,-.036,.009,0xc79631],
      [.39*s,h+.027,-.067,.005,0xfbbc48],[.478*s,h-.019,-.099,.001,0xfec858]],6);
    for(let i=0;i<7;i++){
      m.group(s*(.237+.029*i),h+.014-.003*(i-3)**2,-.029-.008*i,0,()=>{
        for(const d of sides)m.ellipsoid(.018*s,.024*d,0,.036,.016,.018,i%2?0xfab14c:0xffe583,8,4);
      },1,.098, s*(.637-i*.179));
    }
    lock(m,.074*s,.042,-.007,.109*s,h*.939+.087,-.052,.025,0x7d942d,0xd8dc5b);
  }
}
export function gather(m,p,c,k,h){
  const dock=p.key==='dock_rat',reach=.134*p.hit;
  const {stage,habitat}=p.form||{};
  const bundle=(stage==='elder'&&!habitat)||(stage==='ancient'&&habitat)||(!dock&&habitat&&!stage);
  const brace=dock&&!bundle;
  if(dock){
    if(stage==='ancient'){
      // A loose hawser end drapes over the shoulder of the old dock hand.
      for(let i=0;i<3;i++){
        const x=-.171-.043*i;
        m.curve([[x+.124,h+.112,-.14,.026,0xd59043],[x,h+.291,-.211,.029,0xffcb74],
          [x-.126,h+.257,-.156,.031,0xffda92],[x-.163,h+.061,-.223,.027,0xc0793d],
          [x-.08,h-.044,-.303,.025,0xefb369],[x+.016,h+.114,-.214,.024,0xab6934]],8);
      }
    }else m.group(0,0,0,habitat?-1.439:.018,()=>{
      if(m.coarse)hawser(m);else rigid(m,'dock/coil',hawser);
    });
  }
  contour(m,[[-.341,0,h-.106,h-.106],[-.276,.123,h-.161,h+.037],
    [-.168,.199,h-.208,h+.126],[-.073,.209,h-.219,h+.194],
    [.039,.197,h-.207,h+.246],[.137,.162,h-.172,h+.267],
    [.203,.107,h-.091,h+.217],[.257,0,h+.062,h+.062]],
    c,{n:18,back:shade(c,1.092),belly:k,bib:-.197});
  for(const d of sides){
    const z=.079*p.step*d;
    ruff(m,d*.135,h+.134,.111,d*.797,.342,.079,.109,c,k,7);
    ruff(m,d*.151,h+.061,-.15,d*1.989,.117,.076,.113,dock?shade(c,.877):c,shade(c,1.219),6);
    haunch(m,.156*d,h+.003,-.128,.171*d,h-.226+Math.max(0,z),z,.081,c,false,d,true);
    m.ellipsoid(.171*d,h-.228+Math.max(0,z),.052+z,.079,.048,.147,0xf8a392,10,5);
    const y=h+(brace?-.187:.059)+reach*.172+(bundle?d*(dock?.012:habitat?-.041:.041):0);
    const hand=[d*(dock?.13:bundle?.083:.062),y,.327+reach];
    m.curve([[.132*d,h+.118,.021,.067,c],[.18*d,h+.007,.108,.058,c],
      [d*.149,y,.257+reach,.043,shade(c,1.226)],hand.concat(.026,0xe28d78)],8);
    for(let i=-1;i<2;i++){
      m.ellipsoid(hand[0]+(dock?.02*i:0),y+(dock?0:.023*i),hand[2],.024,.019,.046,0xf99685,7,4);
      if(!m.coarse)bead(m,.173*d+.032*i,h-.233+Math.max(0,z),.178+z,.018,0xfca792);
      lock(m,.176*d,h+.054+i*.033,-.019,d*.039,-.09,-.097,.034,c,shade(c,1.208));
    }
  }
  if(bundle){
    m.group(0,h+.063+reach*.172,.335+reach,0,()=>glean(m,dock,stage==='elder',!!habitat));
  }else if(!dock){
    m.group(0,h+.07,.338+reach,0,()=>{
      m.ellipsoid(0,0,0,.049,.093,.041,0xf8b74c,10,6);
      m.ellipsoid(.003,0,.016,.039,.087,.039,pearl,10,6);
      m.curve([[.01,-.074,.029,.003,0xa7763e],[-.003,-.016,.056,.008,0xe3ab5a],
        [.017,.067,.039,.003,0xf5ce78]],5);
    },1,.19,.315);
  }
}
export function tailCurl(m,p,c,k){
  const sway=.048*Math.sin(p.t*4);
  if(p.key==='rat'){
    m.curve([[0,.237,-.27,.046,0xcc7452],[.179,.108,-.449,.044,0xee7a74],
      [.352+sway,.138,-.416,.046,0xf8848b],[.459+sway,.251,-.37,.041,0xf89891],
      [.421+sway,.382,-.329,.037,0xfa9799],[.306+sway,.381,-.34,.034,0xff9e8c],
      [.289+sway,.302,-.328,.024,0xfd8c89],[.327+sway,.303,-.289,.004,0xf78878]],8);
    return;
  }
  if(p.key==='field_rat'||p.key==='dock_rat') {
    const dock=p.key==='dock_rat';
    m.curve([[0,.233,-.18,.048,0xca666f],[.085,.081,-.359,.044,0xde7b7c],
      [.269,.037,-.369,.042,0xff9c8c],[.431,.046,-.21,.037,0xf78e7c],
      [.474+sway,.057,0,.029,0xfca090],[.457+sway,dock?.061:.084,.158,.023,0xf68b85],
      [.397+sway,dock?.063:.151,.263,.018,0xf68b85],[.338+sway,dock?.046:.2,.294,.011,0xffb092],
      [.298+sway,dock?.031:.211,.303,.002,0xffc699]],8);
    return;
  }
  const fox=p.key==='wild_dog';
  if(fox) {
    m.curve([[0,.298,-.226,.076,c],[.183,.296,-.437,.105,c],[.253+sway,.443,-.54,.13,c],
      [.262+sway,.623,-.466,.122,k],[.224+sway,.656,-.349,.091,k],
      [.181+sway,.578,-.264,.057,k],[.208+sway,.541,-.304,.003,c]],11);
  }else{
    m.curve([[0,.297,-.297,.076,c],[.128,.383,-.489,.086,c],[.237+sway,.476,-.506,.099,c],
      [.253+sway,.661,-.441,.129,k],[.211+sway,.749,-.314,.087,k],[.098+sway,.798,-.236,.004,pearl]],10);
    for(const d of sides)lock(m,.203+sway,.512,-.444,.16*d,.223,-.03,.071,c,k);
  }
}
export function mane(m,d,c,k,h){
  for(let j=0;j<4;j++){
    const y=h+.146-j*.044;
    lock(m,.137*d,y,.234,.057*d,-.121,-.097,.041,c,shade(c,1.112));
    lock(m,.038*d,y,.294,.059*d,-.116,.047,.064,k,pearl);
    if(!m.coarse)lock(m,.168*d,h+.096-.014*j,.128-.086*j,.039*d,-.102,-.114,
      .037,c,shade(c,.873));
  }
}
