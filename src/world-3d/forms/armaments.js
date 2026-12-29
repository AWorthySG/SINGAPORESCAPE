import {sides,gold,pearl} from '../creatures/shapes.js';
import {vane} from '../creatures/vanes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

const wood=0x874e27,iron=0x687189,brass=0xbf6b2d,bronze=0x8c4124,
  steel=0xbec8de,teal=0x126c62,green=0x82e5ba,light=0xffdd78,reddish=0xcf402c;

function handle(m,hilt,tip){
  m.rod(0,-.098,0,0,.119,0,.029,wood,8);
  bead(m,0,-.104,0,.038,hilt);
  m.frustum(0,.107,0,.053,.049,.063,hilt,10);
  m.rod(-.104,.111,0,.104,.111,0,.022,tip,8);
}

function keris(m,i){
  handle(m,gold,brass);
  m.curve([[0,-.087,0,.036,brass],[0,-.113,0,.044,gold],[.086,-.148,.007,.032,wood],
    [.112,-.114,.013,.019,gold],[.077,-.096,.021,.006,brass]],7);
  const waves=[3,5,7,4,3,6][i],len=[.494,.553,.694,.614,.67,.736][i];
  const n=waves*(m.coarse?3:5),rows=[];
  for(let j=0;j<=n;j++){
    const f=j/n,w=(.058+.046*Math.exp(-f*16))*(1-f**2.79);
    const x=.043*Math.sin(Math.PI*waves*f+.883)*(1-f*.242),y=.127+len*f;
    rows.push([[x-w,y,0],[x+w,y,0]]);
  }
  for(const d of sides){
    const at=vane(m,rows,iron,steel,{axis:[0,0,d],camber:.03,vein:pearl,band:.143});
    if(!m.coarse)m.sweep(rows.map((_,j)=>[...at(j/n,.51,.006),j===n?0:.006,pearl]),5);
    m.curve([[0,.117,0,.022,brass],[d*.111,.108,0,.021,gold],
      [.133*d,.119,0,.017,brass],[.132*d,.161,0,.01,gold],[.102*d,.161,0,.001,gold]],6);
  }
}

function kopis(m,i){
  handle(m,brass,gold);
  const len=[.533,.581,.681,.443,.648,.701][i],bend=[.129,.079,.155,.171,.087,.136][i];
  const rows=[];
  for(let j=0;j<=9;j++){
    const f=j/9;
    const w=(.039+(i===3||i===5?.057:.021)*Math.sin(Math.PI*f*.871))*Math.min(1,(1-f)*3.37);
    const x=bend*(f*f*f-.283*Math.sin(3.263*f)),y=.117+len*f;
    rows.push([[x-w,y,0],[x+w,y,0]]);
  }
  for(const d of sides){
    const at=vane(m,rows,steel,iron,{axis:[0,0,d],camber:.028,band:.087,vein:pearl});
    m.sweep(rows.map((_,j)=>[...at(j/9,0,.003),.008*(1-j/11),pearl]),5);
    if(i===2||i===4||i===5)bead(m,.093*d,.113,0,.034,reddish);
  }
}

function pike(m){
  m.rod(0,-.398,0,0,.512,0,.029,wood,9);
  for(const y of [-.359,.163,.443,.5])m.frustum(0,y,0,.043,.046,.043,brass,10);
  for(const d of sides){
    vane(m,[[[-.042,.511,0],[.042,.511,0]],[[-.112,.579,0],[.112,.579,0]],
      [[-.076,.648,0],[.076,.648,0]],[[0,.939,0],[0,.937,0]]],teal,bronze,
      {axis:[0,0,d],camber:.034,vein:green});
    m.sweep([[0,.447,0,.022,teal],[.157*d,.512,0,.039,green],
      [.213*d,.701,0,.005,brass]],7,true);
  }
}

export function weapon(m,kind,i){
  surface(m,finish.metal,()=>{
    if(kind==='oath')pike(m);
    else if(kind==='revenant')keris(m,i);
    else kopis(m,i);
  });
}

// This surface is a shallow paraboloid. Lay both directions of the
// twill on its front and run the retaining hoop around the rim.
function wicker(m,i){
  const r=[.225,.261,.294,.203,.255,.324][i];
  const n=m.coarse?2:i===5?5:4;
  surface(m,finish.cane,()=>{
    m.rod(0,0,.019,0,0,.057,r,wood,19);
    m.ellipsoid(0,0,.042,r,.994*r,.039,brass,18,7);
    loop(m,0,0,.059,r,r,.021,gold,18);
    for(const d of sides)m.group(0,0,0,0,()=>{
      for(let j=-n;j<=n;j++){
        const x=r*j/(n+.671);
        const y=Math.sqrt(r*r-x*x);
        const path=[];
        for(let k=0;k<=8;k++){
          const f=(k-4)/4;
          const z=.063+.026*(1-(x*x+y*y*f*f)/(r*r));
          path.push([x,y*f,z+.006*d*(j%2?-1:1)*Math.cos(k*2.41),.011,d<0?gold:wood]);
        }
        m.sweep(path,5);
      }
    },1,0,.785*d);
    if(i===1||i===3||i===5){
      m.group(0,0,.096,0,()=>m.frustum(0,0,0,.106,.086,.043,bronze,8),1,1.571);
      m.ellipsoid(0,0,.121,.057,.056,.044,reddish,9,5);
    }
  });
}

function bronzeDisc(m,i){
  const r=[.241,.279,.311,.196,.263,.293][i];
  surface(m,finish.bronze,()=>{
    m.group(0,0,0,0,()=>{
      m.lathe([[-.019,0,0,bronze],[-.011,r*.92,r*.92,bronze],[.004,r,r,gold],
        [.048,r,r,brass],[.061,r*.947,r*.947,light],[.071,r*.869,r*.869,bronze],
        [.088,r*.763,r*.763,teal],[.102,r*.643,r*.643,brass],
        [.116,r*.461,r*.461,gold],[.126,r*.393,r*.393,bronze],
        [.168,r*.226,r*.226,brass],[.181,0,0,light]],i===3?8:18,true,true);
    },1,1.571);
    const n=6+i*2;
    for(let j=0;j<n;j++){
      const a=j*Math.PI*2/n;
      const x=Math.sin(a),y=Math.cos(a);
      bead(m,r*x*.776,r*y*.776,.086,.017,gold);
      if(i===2||i===5)m.sweep([[x*r*.811,y*r*.811,.072,.023,brass],
        [x*r,y*r,.093,.033,gold],[x*(r+.057),y*(r+.057),.138,0,pearl]],6,true);
    }
    if(i===1||i===4)loop(m,0,0,.119,.097,.097,.011,gold,12);
  });
}

function tower(m){
  surface(m,finish.bronze,()=>{
    const shape=[[0,.407],[.216,.246],[.187,-.264],[0,-.398],[-.187,-.264],[-.216,.246]];
    const line=shape.map(([x,y])=>[x,y,.021]);
    for(let j=0;j<6;j++){
      const a=line[j],b=line[(j+1)%6];
      m.tri(a,b,[0,0,.124],j%2?teal:0x194843);
      m.tri(a,b,[0,0,-.044],bronze);
      m.rod(...a,...b,.021,brass,7);
    }
    for(const d of sides){
      m.curve([[0,.317,.054,.016,gold],[d*.127,.019,.093,.023,green],
        [0,-.299,.056,.016,brass]],7);
      m.rod(0,d*.146,.098,.099*d,0,.117,.013,gold,6);
      m.rod(.099*d,0,.117,0,-d*.146,.098,.013,gold,6);
    }
    m.ellipsoid(0,0,.124,.063,.076,.069,green,9,5);
  });
}

export function shield(m,kind,i){
  m.rod(0,-.114,-.029,0,.119,-.029,.021,wood,7);
  if(kind==='oath')tower(m);
  else if(kind==='revenant')wicker(m,i);
  else bronzeDisc(m,i);
}
