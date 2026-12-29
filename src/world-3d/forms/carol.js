import {sides,iris,gold,dark,pearl,cheek} from '../creatures/shapes.js';
import {vane} from '../creatures/vanes.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {vapour} from './wraiths.js';
import {berries,bow,santa} from './trimmings.js';

const lilac=0xb496de,lavender=0xd8c5ff,ice=0xf4efff,rouge=0xdd2846,berry=0x921537,
  ivy=0x116348,brass=0xa15221,butter=0xffe391,lemon=0xffc736;

function song(m,p,c){
  for(const d of sides){
    m.group(.107*d,.018,.207,d*.474,()=>{
      m.ellipsoid(0,0,.007,.053,.067,.023,dark,10,6);
      iris(m,-.009*d,.002,.017,.048,c,ice,.78);
      for(let j=0;j<2;j++){
        const x=d*(.059+.02*j);
        m.curve([[.019*d,.036,.012,.009,dark],[x*.813,.047,.009,.008,dark],[x,.07-.012*j,0,.001,dark]],5);
      }
      cheek(m,.026*d,-.081,.017,.044);
    },1,.034,-d*.124);
  }
  const vowel=.049+.017*Math.sin(11.241*p.t)+.026*p.hit;
  m.group(0,-.063,.223,0,()=>{
    m.ellipsoid(0,0,0,.053,vowel,.026,dark,12,7);
    m.ellipsoid(0,-.487*vowel,.021,.037,.386*vowel,.011,0xff7e97,8,5);
  },1,.324);
}

function book(m){
  m.frustum(0,0,0,.026,.026,.263,ivy,9);
  for(const d of sides)m.group(0,0,0,.583*d,()=>{
    m.block(.119*d,0,-.013,.216,.244,.049,0xffedc4,.012);
    m.block(.118*d,0,.016,.246,.264,.021,ivy,.009);
    for(let j=-1;j<=1;j++)m.block(.118*d,j*.033,-.037,.136+j*.023,.008,.006,brass,.002);
    for(const s of sides){
      m.block(.124*d,.107*s,.029,.198,.013,.007,gold,.004);
      m.block((.124+.093*s)*d,0,.029,.01,.219,.007,gold,.004);
    }
    berries(m,.126*d,0,.037,.439);
    for(let j=0;j<2;j++){
      vane(m,[[[.009*d,-.11,-.04],[.009*d,.117,-.04]],
        [[.082*d,-.105,-.073-j*.014],[.081*d,.134,-.073-j*.014]],
        [[.211*d,-.109,-.045-j*.008],[.208*d,.111,-.052-j*.014]]],pearl,butter,
        {axis:[0,0,-1],camber:.008});
    }
  });
}

function scarf(m,p){
  for(const d of sides){
    const x=-.204,y=d*.044,z=-.096;
    const point=f=>[x-.441*f,y+.107*d*f+.051*f*Math.sin(f*6.1-p.t*5+d),z-.197*f*(1+p.hit)];
    for(let j=0;j<7;j++){
      m.sweep([[...point(j/7),.058,j%2?rouge:ice],
        [...point((j+1.04)/7),.058,j%2?rouge:ice]],8,true);
    }
    const a=point(1);
    for(let j=-2;j<=2;j++)m.curve([[...a,.023,berry],[a[0]-.044,a[1]+j*.021,a[2]-.031,.016,rouge],
      [a[0]-.089,a[1]+j*.034+.017*d,a[2]-.037,.012,berry]],6);
  }
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    const path=[a,a+.204,a+.404].map(u=>[.213*Math.sin(u),.013*Math.cos(u*2),.208*Math.cos(u),.061,j%2?rouge:ice]);
    m.sweep(path,8,true);
  }
}

export function choir(m,p){
  const {t,hit}=p;
  m.group(0,.571+.08*Math.sin(t*4.183)-.094*hit,.331*hit,.157*p.step,()=>{
    m.lathe([[-.286,.037,.047,lilac,-.136,0,-.093],[-.207,.176,.114,lilac,-.054,0,-.035],
      [-.103,.222,.161,lavender],[0,.19,.18,lavender],[.089,0,0,lilac]],16,true,true);
    vapour(m,p,[[0,-.153,-.046,.119,lavender],[-.141,-.234,-.145,.089,lilac],
      [-.29,-.269,-.238,.076,lavender],[-.322,-.359,-.29,.059,lilac],
      [-.249,-.443,-.311,.037,lavender],[-.173,-.409,-.327,.028,lilac],
      [-.167,-.352,-.322,.019,lavender],[-.223,-.342,-.299,.011,lavender],
      [-.224,-.379,-.28,0,ice]],1.316,.613);
    m.group(0,.219,-.011,0,()=>{
      m.lathe([[-.217,0,0,lilac],[-.173,.16,.134,lilac],[-.073,.242,.221,lavender],
        [.037,.279,.238,ice],[.131,.241,.204,lavender],[.193,.131,.141,lilac],
        [.229,0,0,lavender]],18,true,true);
      song(m,p,0x673781);
      santa(m,.143,-.026,.974);
    },1,-.201+.158*hit+.039*Math.cos(4.931*t),.091*Math.sin(t*4));
    scarf(m,p);
    const y=-.098+.017*Math.sin(t*4.2)+.076*hit,z=.372+.112*hit;
    m.group(0,y,z,0,()=>rigid(m,'carol book',book,m.coarse),1,.282-.217*hit);
    for(const d of sides){
      m.curve([[.139*d,-.064,-.033,.059,lilac],[.258*d,-.124,.076,.058,lavender],
        [.232*d,y-.036,z-.073,.063,lilac],[.189*d,y-.041,z-.034,.048,ice]],9);
    }
  },1,.13*hit,.052*p.step);
}

// The fringe follows the coils. Keep the golden tips short where the
// neck folds over the lower loop so there is room for the ribbon.
function tassel(m,x,y,z,a,length,i){
  const dx=Math.cos(a),dz=Math.sin(a);
  const h=.028+.057*Math.sin(5.783*i);
  const root=[x,y,z],bend=[x+dx*length*.77,y+h,z+dz*length*.77];
  const end=[x+dx*length,y+h+.042,z+dz*length];
  // Fold each foil strip along the middle. Three facets are enough
  // to catch the sun without the cost of a full quill on each tuft.
  const c=i%3?gold:butter,w=.037+.016*Math.sin(3*i);
  const l=[bend[0]-w*dz,bend[1]+.016,bend[2]+w*dx];
  const r=[bend[0]+w*dz,bend[1]-.016,bend[2]-w*dx];
  const b=[bend[0],bend[1]+.041,bend[2]];
  m.tri(root,l,b,c);
  m.tri(b,l,end,butter);
  m.tri(b,end,r,i%2?gold:c);
  m.tri(root,b,r,brass);
}

function lowerCoil(m){
  const line=[];
  const n=m.coarse?25:44;
  for(let j=0;j<=n;j++){
    const f=j/n,a=-1.941+8.613*f,x=Math.sin(a),z=Math.cos(a);
    const r=.359-.172*f*f,h=.109+.041*f+.121*f**4;
    line.push([x*r,h,z*r-.073,.038+.071*Math.min(f*4,1),j%3?gold:butter]);
    if(j>n*.111){
      tassel(m,x*r,h-.076,z*r-.073,1.571-a-.211,.139+.024*Math.sin(j*3.39),j*2);
      if(!m.coarse)tassel(m,x*r,h+.019,z*r-.073,1.571-a+.381,.176,j+5);
      tassel(m,x*r,h,z*r-.073,1.571-a+.166,.161+.019*(j%3),j);
      if(!m.coarse){
        tassel(m,x*r,h+.042,z*r-.073,1.571-a-.143,.161,j+4);
        tassel(m,x*r,h+.042,z*r-.073,4.712-a-.284,.131,j-2);
      }
    }
  }
  m.sweep(line,12);
}

export function tinsel(m,p){
  const {t,hit,step}=p;
  m.group(0,.019,.024,.123*step,()=>{
    rigid(m,'tinsel coil',lowerCoil,m.coarse);
    const x=.049*Math.sin(3.93*t),y=.724+.024*Math.sin(t*3.126)-.214*hit,z=.067+.398*hit;
    const neck=[[.084,.193,.107,.119,butter],[.066,.316,.052,.123,gold],
      [-.042,.457-.053*hit,-.059+.203*hit,.127,gold],[x,y-.119,z-.059,.166,butter],[x,y,z,.177,gold]];
    m.curve(neck,12);
    const rows=[[[.001,.216,.214],[.134,.216,.204]],[[-.023,.329,.141],[.121,.329,.147]],
      [[-.113,.454-.043*hit,.051+.217*hit],[.019,.454-.043*hit,.058+.217*hit]],
      [[x-.109,y-.153,z+.066],[x+.109,y-.153,z+.066]]];
    vane(m,rows,pearl,gold,{camber:.03});
    for(const [j,[a,b,c]] of neck.entries()){
      for(let k=0;k<9;k++){
        const u=.364+k*.294;
        tassel(m,a,b,c,-u,.163+.018*j,j+k);
        if(k%2&&!m.coarse)tassel(m,a,b+.049,c,-u+.227,.19+.014*j,j+k+2);
      }
    }
    m.group(x,y,z,.151*Math.sin(3.773*t),()=>{
      m.lathe([[-.161,0,0,gold],[-.107,.166,.17,pearl,.036],
        [-.041,.242,.241,butter],[.048,.244,.241,pearl],[.119,.202,.194,gold],
        [.173,.126,.129,butter],[.189,0,0,gold]],18,true,true);
      for(let j=0;j<21;j++){
        const a=j*6.283/21;
        const r=.177,z=.158*Math.cos(a)-.073;
        const u=Math.sin(a);
        tassel(m,r*u,.067,z,1.571-a,.128,j);
        if(Math.cos(a)<.562)tassel(m,r*u,.012,z,1.571-a-.066,.114,j+1);
        if(j%2===1)bead(m,.159*u,.129,z,.038,j%3?butter:lemon);
      }
      song(m,p,ivy);
      bow(m,0,-.168,.134,rouge,.934);
      m.group(0,-.291,.146,0,()=>{
        m.lathe([[-.047,.069,.069,brass],[-.033,.074,.073,gold],
          [.061,.036,.034,brass],[.076,0,0,gold]],12,true,true);
        bead(m,0,-.047,0,.028,brass);
      },1,-.361*hit,.279*step);
    },1,-.166+.211*hit,.084*step);
  });
}
