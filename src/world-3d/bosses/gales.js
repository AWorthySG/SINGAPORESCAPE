import {squall} from './lairSpirits.js';
import {relics} from './oldTales.js';
import {vane} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {scroll} from './brush.js';
import {joint,bead,sides,shade,gold,ice,cream,pearl,gleam,red,pink} from './forms.js';
import {gaze,blush,ink,sculpture,tau} from './finish.js';

export function billow(m,x,y,z,r,c,roll=0){
  m.group(x,y,z,0,()=>{
    contour(m,[[-1.067,0,.043,.043],[-.846,.77,-.493,.71,.151,c,.091],
      [-.48,1.039,-.773,.903,.187,c,-.063],[-.116,.877,-.932,1.026,-.222],
      [.217,.789,-.771,.824,.196,c,-.088],[.489,.426,-.511,.512],
      [.648,0,.074,.074]],c,{n:11,belly:shade(c,.782),back:shade(c,1.17)});
    if(m.coarse)return;
    const curl=[];
    for(let j=0;j<=12;j++){
      const u=j/12,a=u*7.827,r=.819-.759*u;
      curl.push([Math.cos(a)*r,Math.sin(a)*r,.171+.522*u,.269-.197*u,shade(c,1.094+.137*u)]);
    }
    m.curve(curl,6);
  },r,0,roll);
}
function cargo(m,j,t){
  const hue=[red,0x3aac76,0x3d5ed3][j];
  m.group(0,0,0,t,()=>{
    m.group(0,.044*Math.sin(t*2)+j*.058,.319,-.263,()=>{
      m.block(0,0,0,.159,.084,.071,hue,.008);
      if(!m.coarse)for(let i=-2;i<=2;i++)m.box(i*.026,0,.038,.008,.076,.009,shade(hue,.696));
    },1,.456,.471*Math.sin(t));
  });
}
function gale(m,p,c,chip){
  if(chip)return;
  const wide=p.key==='typhoon_mother',n=wide?4:3;
  const rows=m.coarse?14:25;
  for(let j=0;j<n;j++){
    // Re-enter the cloud at alternating heights. Width follows
    // the radius and all the bands share one wandering centre.
    const pts=[];
    for(let i=0;i<=rows;i++){
      const u=i/rows,t=u*u*(3-2*u);
      const a=tau*((wide?1.076:1.45)*u+j/n)+.39*p.beat*u;
      const r=.023+.314*t+.051*Math.sin(6*u+j*.887);
      const w=.002+.087*Math.pow(Math.sin(Math.PI*u),.59);
      const h=.037+u*.462+.024*Math.sin(11*u+j*1.337);
      const span=f=>[(.107-.152*t)*Math.cos(u*6.27)+Math.sin(a+f*.092)*(r+f*w*.542),h+f*w*.652,
        -.044*Math.sin(u*6.7)+Math.cos(a+f*.092)*(r+f*w*.542)];
      pts.push([span(-1),span(1)]);
    }
    const edge=wide?(j%2?ice:cream):j%2?0x86ecff:0x95b5f1;
    const body=j%2?shade(c,.69):c;
    const at=vane(m,pts,body,shade(body,.67),{camber:.017,axis:[0,1,0],vein:edge});
    if(!m.coarse)m.curve(pts.map((_,i)=>[...at(i/rows,.937,.006),.002+.011*Math.sin(i*Math.PI/rows),edge]),5);
    if(j===1||j===2){
      const q=Math.floor(rows*.36);
      const [x,y,z]=pts[q][0];
      m.curve([[x,y,z,.017,c],[x+.042,y+.039,z,.028,c],[x+.058,y+.056,z-.072,.009,edge],
        [x+.046,y+.068,z-.083,.001,cream]],6);
    }
  }
}
// Secondary funnels draw debris up the sides of the storm. The low
// ends lag behind the anvil head when it rushes forward.
function inflow(m,p){
  for(const d of sides){
    const t=p.t*4.1+1.472*d;
    const path=[];
    for(let j=0;j<=13;j++){
      const a=j/13,r=.087*Math.sin(a*3.142),s=t+a*14.89;
      path.push([d*(.312+.188*Math.sin(a*2.808))+.043*Math.sin(s),
        .502-.471*a,-.046+.072*Math.cos(s)-a*.108*p.drive,.126-.122*a,j%3?p.c:p.k]);
      if(j>5&&j%2){
        const [x,y,z]=path[j];
        bead(m,x+r*d,y,z,.031-j*.001,j%4===1?ice:0x728ac8);
      }
    }
    m.curve(path,9);
    for(const side of sides){
      const wind=path.map(([x,y,z,r],i)=>{
        const a=t+1.289*i;
        return [x+(r+.021)*Math.cos(a)*side,y+.019*Math.cos(a),
          z+(r+.024)*Math.sin(a)*side,.028*(1-i/14),side<0?0x638ad0:ice];
      });
      m.curve(wind,6);
    }
  }
}
function rumbles(m,p,mother,chip){
  const {c,k}=p;
  m.lathe([[-.213,0,0,k],[-.172,.283,.215,c],[-.07,.361,.27,c],
    [.07,.377,.268,c],[.183,.326,.243,k],[.306,.22,.121,k],[.345,0,0,k]],16,true,true);
  for(let j=0;j<10;j++){
    if(chip&&j>1&&j<6)continue;
    const a=tau*j/10;
    const r=.116+(j*53%9)*.006;
    billow(m,.311*Math.cos(a),.07+.213*Math.sin(a),-.011+.071*Math.cos(2*a),
      r,j%2?shade(c,1.28):k,a);
  }
  const sky=mother?0x9dccff:c;
  m.group(0,.008,.197,0,()=>contour(m,[[-.161,0,0,0],[-.072,.228,-.151,.181],
    [.016,.271,-.159,.191],[.079,.242,-.14,.136],[.121,.173,-.084,.071],
    [.14,0,-.006,-.006]],sky,{n:16,back:shade(sky,1.21)}));
  for(const d of sides){
    if(!mother) {
      billow(m,.286*d,-.072,.176,.112,k,d*.292);
      gaze(m,.123*d,.061,.316,.049,1.17,ink,.376);
    }else{
      blush(m,.126*d,-.047,.299,.052);
      m.curve([[d*.041,.018,.335,.008,ink],[d*.083,.073,.33,.017,ink],[d*.119,.071,.314,.014,ink],
        [d*.146,.022,.304,.008,ink]],7);
    }
    if(chip&&d<0)continue;
    m.group(.196*d,.104,.286,0,()=>{
      const mark=[[[0,0,0],[.014,.033,.012]],[[.118,.051,.016],[.154,.113,.031]],
        [[.066,.081,.02],[.097,.14,.019]],[[.229,.196,-.007],[.266,.241,-.029]]];
      vane(m,mark.map(row=>row.map(([x,y,z])=>[x*d,y,z])),gold,0xe07823,{vein:cream,band:.197});
    },1,0,(mother?.37:-.236)*d);
  }
}
export function typhoon(m,p){
  const {c,k,key,drive,prep,beat,t}=p;
  const mother=key==='typhoon_mother';
  const spin=t*(p.rage?4.117:2.211)+drive*3.216;
  const h=(mother?.584:.633)+.024*beat-.057*prep;
  for(let j=0;j<4;j++){
    const a=spin+j*1.57;
    const r=(mother?.069:.041)+j*.011;
    billow(m,Math.sin(a)*.174,.061,Math.cos(a)*.142,r,c,a);
  }
  m.group(0,0,0,spin,()=>{
    m.lathe([[.031,.005,.006,c,0,0,.111],[.127,.041,.046,k,-.047,0,.056],
      [.212,.087,.084,c,-.02,0,-.036],[.323,.119,.13,k,.037,0,-.022],
      [.479,.229,.22,c],[h+.033,0,0]],11,true,true);
    joint(m,p,1,.196,.251,.154,.124,chip=>gale(m,p,mother?0x91d7fb:0x5da6f2,chip));
  },1,.072*drive);
  if(!mother&&!p.form?.lair&&!p.maim)inflow(m,p);
  if(mother&&!p.maim)for(let i=0;i<3;i++)m.group(0,.162,0,0,()=>cargo(m,i,spin+i*2.094));
  m.group(0,h-.117,.032+.076*drive,0,()=>m.lathe([[-.181,0,0,c],[-.154,.156,.166,k],
    [-.106,.26,.207,c],[.062,.304,.299,c],[.091,0,0,c]],12,true,true));
  m.group(0,h,.038+.113*drive,beat*.19,()=>{
    relics(m,p);
    if(mother&&p.form?.lair)squall(m,p);
    joint(m,p,0,-.275,.161,.116,.137,chip=>sculpture(m,key+'/cloud/'+c+'/'+chip,q=>rumbles(q,p,mother,chip)));
    joint(m,p,2,0,-.042,.329,.112,chip=>{
      const w=mother?.069:.126;
      const y=mother?-.034:-.062;
      const open=chip?.23:1+.527*drive;
      m.ellipsoid(0,y,.326,w,w*.697*open,.021,ink,13,7);
      if(!chip){
        m.ellipsoid(0,y-w*.343*open,.342,w*.729,w*.317*open,.014,pink,10,6);
        if(!mother)for(const d of sides)for(const j of sides)m.frustum(d*.067,y+.054*j*open,.356,
          j>0?.001:.024,j>0?.024:.001,.063*open,cream,7);
      }
    });
    if(!p.arm)for(const d of sides) {
      for(let j=0;j<3;j++)scroll(m,.177*d,.13-j*.089,.137,d,.877-.077*j,
        mother?0x345da8:0x666084,mother?ice:0xc9b6e8,d*(.409-.359*j));
      if(!mother||d<0)m.sweep([[.206*d,.217,.186,.011,gold],[.297*d,.073,.251,.029,gleam],
        [.236*d,.067,.294,.018,0xffba15],[.321*d,-.083,.322,.004,gold]],5);
    }
    if(mother)for(const d of sides)m.group(.107*d,.251,.235,0,()=>{
      billow(m,0,0,0,.124,k,.028*d);
    });
  },1,-.214*prep+.324*drive,.161*beat);
}
