import {vane,vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {blade} from '../creatures/foliage.js';
import {streamer} from '../creatures/vapours.js';
import {sides,red,cream,wood,brass,gold,ice,gleam,gem,bead,leaf} from './forms.js';
import {sculpture,ink} from './finish.js';
import {undyed} from '../paint/palette.js';

// Join the web to the knuckles and notch it between the long fingers.
function fellWing(m,d,p){
  const joint=[d*.489,.566,-.274];
  const swing=.14*p.beat+.259*p.prep-.393*p.drive;
  m.group(.114*d,.077,-.06,d*(.122-.13*p.drive),()=>{
    const [x,h,z]=joint;
    const end=[[x,h,z],[.771*d,.427,-.293],[.867*d,.174,-.301],[.808*d,-.078,-.347],
      [.593*d,-.202,-.377],[.371*d,-.21,-.346],[.136*d,-.11,-.177],[0,0,0]];
    const knuckle=[d*.316,.304,-.211];
    m.curve([[0,0,0,.068,ink],[.154*d,.197,-.207,.063,p.c],
      [...knuckle,.054,p.k],[...joint,.039,brass],[d*.526,.662,-.231,.017,gold],
      [d*.499,.731,-.166,.002,cream]],9);
    for(let j=1;j<end.length;j++){
      const a=end[j-1],b=end[j],rows=[];
      for(let i=0;i<=4;i++){
        const t=i*.25;
        const cut=Math.sin(Math.PI*t)*(j<2?.03:.216);
        const pt=a.map((v,k)=>(v*(1-t)+b[k]*t)*(1-cut)+cut*knuckle[k]);
        rows.push([knuckle,pt]);
      }
      vane(m,rows,p.k,0x512446,{camber:.027,vein:p.c});
      m.sweep([[...knuckle,.029,ink],[...b,.009,brass],[1.052*b[0],b[1]-.023,b[2],.002,cream]],7);
      m.sweep(rows.map(r=>[...r[1],.008,p.c]),5);
    }
  },1,-.086,d*swing);
}
function offering(m){
  // Tall folded paper fans grow out of the sash. Reverse the pleats
  // on alternate leaves to keep the folds clear in profile.
  for(const d of sides){
    let last;
    for(let i=0;i<=12;i++){
      const a=-.237+i*.139,r=.63-.013*i;
      const x=d*(.218+Math.sin(a)*r),y=.042+Math.cos(a)*r;
      const z=-.227+.04*(i%2),row=[[.221*d,.04,-.137],[x,y,z]];
      if(last)vane(m,[last,row],i%2?0xf0ce7c:0xef9976,red,{camber:.008});
      if(i%2===0)m.rod(.221*d,.041,-.137,x,y,z,.01,brass,5);
      if(i%4===2)bead(m,x,y,z,.024,gold);
      last=row;
    }
  }
}
export function hunger(m,p,chip){
  const h=.035+.031*p.drive;
  m.ellipsoid(0,.151,.277,.094,h,.029,ink,11,6);
  m.ellipsoid(0,.151-.55*h,.303,.053,h*.387,.01,red,9,5);
  if(chip)return;
  for(const d of sides)m.sweep([[.049*d,.152+h,.299,.013,cream],
    [.051*d,.133+h,.306,.011,gleam],[.04*d,.142,.306,.001,cream]],6);
}
function cutter(m,sail){
  m.lathe([[-.453,0,0,ink],[-.374,.198,.235,wood],[-.328,.244,.292,0x924430],
    [-.313,.272,.362,cream],[-.258,.315,.401,0x284675],[-.198,.356,.446,0x265b7a],
    [-.161,.364,.454,gold],[-.14,.357,.448,brass],[-.176,.317,.416,wood]],18,true);
  for(const d of sides){
    for(let i=0;i<3;i++){
      const a=d*(.301+.546*i);
      m.group(0,0,0,a,()=>{
        m.ellipsoid(0,-.243,.403,.034,.036,.056,brass,10,6);
        m.ellipsoid(0,-.238,.424,.024,.026,.043,ice,10,6);
      });
    }
    const x=d*.324;
    m.rod(x*.76,-.213,-.136,x,.539,-.176,.017,wood,7);
    m.group(x,.218,-.158,d*.079,()=>{
      const pairs=[];
      for(let j=0;j<=5;j++){
        const t=j/5;
        pairs.push([[-.037*d*(1-t),.273*t,0],
          [d*(.253-.219*t),-.112+.385*t,.044*Math.sin(4*t)]]);
      }
      vane(m,pairs,sail,0x417499,{camber:.038,vein:gold});
      m.rod(-.047*d,0,0,d*.271,-.125,0,.011,wood,6);
      vaneTip(m,[-.005*d,.282,0],[.103*d,.295,.036],[.199*d,.272,0],[0,.036,.012],red,gold);
    });
  }
  m.sweep([[0,-.389,.197,.016,brass],[0,-.269,.414,.021,gold],[0,-.052,.505,.019,wood],
    [0,.012,.534,.012,cream]],6);
}
function treasury(m){
  // A portable counting house. The open chest reveals its load from
  // behind while the two overflowing side trays read from the front.
  m.block(0,-.169,-.267,.791,.273,.404,wood,.039);
  m.group(0,-.022,-.455,0,()=>{
    m.block(0,.183,.026,.76,.391,.097,brass,.047);
    m.block(0,.184,.062,.705,.333,.056,red,.026);
    for(const d of sides)m.block(.227*d,.177,-.028,.056,.409,.019,gold,.007);
  },1,-.334);
  for(const d of sides){
    m.block(d*.349,-.23,-.094,.382,.196,.38,wood,.027);
    m.block(d*.349,-.166,-.091,.393,.046,.395,brass,.018);
    for(let j=0;j<4;j++){
      const x=d*(.349+.126*(j%2)),z=-.127+.157*(j>>1);
      const h=.081+.067*(3-j);
      m.frustum(x,-.149+.5*h,z,.068,.072,h,gold,10);
      for(let i=0;i<3&&i*.032<h;i++)m.frustum(x,-.15+h-.032*i,z,.073,.074,.009,cream,11);
    }
    gem(m,.389*d,-.215,.113,.061,0x21c8b2);
  }
}
function foothills(m){
  for(const d of sides){
    // An exposed basalt ridge, with a wind-pruned canopy on its ledges.
    for(let j=0;j<3;j++){
      const x=d*(.123+.128*j),h=.621-.107*j,z=-.198-.028*j;
      crag(m,x,h-.161,z,.132,.236,.157,0x683431,d*.196);
      crag(m,x+.025*d,h-.038,z,.123,.119,.123,0xa44b37,d*.271);
      m.curve([[x,h-.121,z,.053,wood],[x+.069*d,h+.079,z-.023,.039,wood],
        [x+.151*d,h+.112,z,.024,brass],[x+.195*d,h+.096,z+.079,.003,wood]],6);
      for(let k=-1;k<=1;k++){
        const tx=x+d*(.086+.079*k),ty=h+.101+.042*(1-k*k);
        const c=k?0x588032:0x91a32c;
        m.ellipsoid(tx,ty,z+.013,.113,.063,.118,c,7,5);
        for(let i=0;i<3;i++)m.group(tx,ty+.023,z+.011,d*(.226+.651*k+2.166*i),()=>{
          blade(m,.159+.023*i,.068,.381,i===2?c:0x91a521,.013);
        });
        leaf(m,tx,ty+.047,z+.028,d*(.544+.41*k),.137,0xb1bd3e,.533);
      }
    }
    for(let i=0;i<3;i++){
      const x=d*(.152+.157*i),h=.453-.119*i,z=-.194+.029*i;
      crag(m,x,h*.5-.051,z,.153,h*.736,.164,0x723937,d*.14);
      crag(m,x,h-.091,z,.143,.103,.136,0xce7541,-.16*d);
      for(let j=-1;j<=1;j++)leaf(m,x,h-.047,z+.044,d*(.747+j*.671),.27-.036*i,0x529a35,.32);
    }
    crag(m,.302*d,.107,.083,.172,.164,.124,0xc4643c,.352*d);
    m.curve([[.163*d,.094,.186,.043,wood],[.219*d,.189,.207,.024,0x883b26],
      [.378*d,.151,.201,.019,brass],[.447*d,.173,.106,.006,wood]],6);
  }
}
function haunt(m,d,p){
  const x=.369*d,h=.327+.035*p.beat;
  m.curve([[.196*d,.116,-.172,.06,wood],[x,.198,-.21,.042,wood],
    [x+.053*d,h,-.184,.03,wood],[x-.037*d,h+.139,-.087,.025,wood],
    [x+.113*d,h+.329,-.137,.006,brass]],8);
  m.sweep([[x+.037*d,h-.013,-.192,.031,wood],[x+.157*d,h+.036,-.126,.022,wood],
    [x+.191*d,h+.136,-.082,.003,brass]],6);
  for(let i=0;i<4;i++){
    const f=.037*Math.sin(4.014*p.t+i*1.47);
    const u=x+d*.046*i;
    m.curve([[x,h,-.188,.019,wood],[u,h+.019*i,-.166,.032,wood],
      [u,f,-.1+.017*i,.023,p.k],[u+.048*d,-.224-.038*i,-.197,.014,p.k],
      [u+.137*d,-.147-.061*i+f,-.242,.002,ice]],6);
  }
}
export function lairAspect(m,p,s){
  if(p.arm)return;
  if(s.toy&&!p.spent)m.group(0,.06*p.prep,0,0,()=>sculpture(m,'toyol/vault',treasury),1,.076*p.prep);
  if(s.earth)sculpture(m,'clay/stonecrop',foothills);
  if(s.hungry)undyed(m,()=>sculpture(m,'hunger/offerings',offering));
  if(s.sailor)sculpture(m,'changi/coaster',q=>cutter(q,cream));
  for(const d of sides){
    if(s.demon)fellWing(m,d,p);
    if(s.shroud)haunt(m,d,p);
    if(s.shade){
      const t=.064*Math.sin(p.t*4.184+d);
      streamer(m,p,[[.186*d,.094,-.121,.088],[.371*d,.126,-.224,.074],
        [.512*d,.289+t,-.218,.072],[.493*d,.492,-.123,.06],[.349*d,.658,-.127,.047],
        [.213*d,.771+t,-.073,.005]],0x472264,p.k,d);
      m.curve([[.257*d,.082,-.129,.014,brass],[.416*d,.182,-.11,.027,brass],
        [.44*d,.343+t,-.08,.013,gold],[.298*d,.526,-.049,.002,cream]],6);
    }
  }
}
