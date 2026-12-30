import { piping, sheet, tint } from '../../modelling.js';
import { finish, surface } from '../../surfaces.js';
import { mix } from '../../carpentry.js';
import { badge, bead, brass, gleam, gold, silver, sides } from '../figure.js';

// Mount a folded vane between two points in the hat's frame. Taper
// individual barbs back towards the shaft rather than serrating the
// whole edge. Keep a clean paired silhouette on a small screen.
function vane(m,root,tip,width,curve,base,high,thread,side=1,metal=false) {
  const [x,y,z]=root,dx=tip[0]-x,dy=tip[1]-y,dz=tip[2]-z;
  const len=Math.max(.01,Math.hypot(dx,dy));
  const ux=dy/len,uy=-dx/len;
  const n=m.coarse?8:16;
  const point=(v,t,offset=0)=>{
    const s=2*v-1;
    const belly=4*t*(1-t);
    const split=metal?0:Math.abs(s)*((Math.round(n*t)+(s>0?1:0))%4===1?.304:0);
    const w=width*belly*(1.13-.327*t)*(1-split)*(.91+.09*side*s);
    const u=curve*belly+s*w;
    return [x+t*dx+u*ux,y+t*dy+u*uy,
      z+t*dz+belly*width*(.394-.338*s*s+.131*s*side)+offset];
  };
  const glint=mix(high,thread,.406);
  const colour=(u,t)=>{
    const tone=u===.5?glint:u<.5?base:high;
    return tint(tone,.69+.344*Math.sin(2.67*t)+.189*t);
  };
  surface(m,metal?finish.metal:finish.feather,()=>{
    sheet(m,point,m.coarse?2:4,n,colour);
    piping(m,t=>point(.5,t,.002),n,t=>.009*(1-.936*t),thread,4);
    if(m.coarse)return;
    for(let i=2;i<13;i+=2){
      const t=i/n;
      for(const d of sides){
        const u=d*.417;
        const a=point(.5,t-.093,.003),b=point(.5,t-.057,.003),c=point(.5+u,t+.021,.003);
        m.tri(a,b,c,d>0?glint:base);
      }
    }
  });
}

// A bezel with a faceted stone is visible from either side of the helm.
// Its backing meets the original pivot or the turned hem of the hat.
function stud(m,x,y,z,angle,r,metal,gem){
  m.group(x,y,z,angle,()=>surface(m,finish.metal,()=>{
    m.ellipsoid(0,0,0,r,r,.031,brass,10,4);
    m.ellipsoid(0,0,.015,r*.901,r*.901,.026,metal,10,4);
    surface(m,finish.crystal,()=>{
      for(let j=0;j<8;j++){
        const corner=q=>[Math.sin(q*.785398)*r*.616,Math.cos(q*.785398)*r*.716,.037];
        m.tri(corner(j),corner(j+1),[-.014,.011,.061],tint(gem,[.801,.573,.762,1.126,1.18,.867,1.064,1.113][j]));
      }
      m.tri([-.016,.011,.062],[-.005,.028,.058],[.003,.018,.058],0xfffbe1);
    });
  }));
}

function knight(m){
  for(const d of sides){
    const root=[d*.427,1.339,.122];
    for(let j=2;j>=0;j--){
      const high=j===1?0xdceaf7:0x4586dd,base=j===1?0x5984ae:0x142c63;
      vane(m,root,[d*(.495+.059*j),1.81-.154*j,-.204-.028*j],
        .065-.005*j,.047*d,base,high,j===1?gleam:silver,d,true);
    }
    stud(m,.447*d,1.337,.154,d*1.106,.084,gold,0x2979dc);
  }
}
function hood(m,id){
  const long=id==='ranger',s=long?-1:1;
  const root=[s*.443,1.215,.152];
  const quills=long?3:2;
  for(let i=quills-1;i>=0;i--){
    const high=long?[0x86e7c5,0xffce66,0x5dc3c2][i]:i===0?0xffefac:0xc1dd38;
    const base=long?[0x10675b,0x9e4d22,0x062c53][i]:i===0?0xcd7925:0x498424;
    const tip=long?[s*(.588+.049*i),1.53-.113*i,-.648+.068*i]:[s*(.587+.07*i),1.761-.16*i,-.121-.186*i];
    vane(m,root,tip,long?.102:.092,(long?.053:-.034)*s,base,high,gleam,s);
  }
  stud(m,...root,s*1.196,.081,gold,long?0x21ceb4:0x72b833);
}

function field(m,id){
  const rifle=id==='sniper',s=rifle?-1:1;
  const root=[.349*s,1.419,.109];
  if(rifle){
    // Local foliage tucked through the boonie loops, above the brim.
    for(let j=0;j<5;j++){
      const a=.059*j;
      vane(m,root,[s*(.542-a),1.503+.042*j,-.319+.098*j],.048,.036*s,
        j%2?0x39432d:0x4b6224,j%2?0x808c49:0xb9bc51,0x9eae49,s);
    }
  }else{
    // A single bright-eyed tail feather above the tooled leather band.
    vane(m,root,[.541,1.754,-.208],.089,-.041,0x3c1732,0xad3427,0xffb14a);
    vane(m,root,[.528,1.562,-.309],.059,.037,0x2d2a43,0x2a8b97,0xdbd78c);
    stud(m,.334,1.431,.163,1.079,.071,gold,0x40c4cf);
  }
}

// The Juggernaut lifts the slotted brow over a locking spine. Each half
// rolls away from the face with its own hinge and a recessed backing.
function browPlate(m) {
  surface(m,finish.metal,()=>{
    for(const d of sides){
      const plate=(u,v,h=0)=>{
        const a=.153+1.247*u,r=.405+.037*(1-v)+h-.023*u;
        return [d*r*Math.sin(a),1.387-.1*u+.173*v+.032*Math.sin(u*3.14)-.057*u*v,r*Math.cos(a)];
      };
      const n=m.coarse?7:13;
      sheet(m,plate,n,3,(u,v)=>tint(0x415277,.71+.46*v),d<0);
      for(const a of [0,1]){
        piping(m,t=>plate(t,a,.001),n,.017,a===1?silver:0x232f51,5);
        sheet(m,(t,s)=>plate(t,a,-.145*s),n,2,0x34415d,a===1?d<0:d>0);
      }
      for(let j=0;j<5;j++){
        const slot=(u,v,b)=>plate(.049+.159*j+.099*u-.037*v,.158+.664*v,b);
        sheet(m,(u,v)=>slot(u,v,.004),2,2,0x141a30,d<0);
        if(!m.coarse)piping(m,t=>slot(t,0,.008),3,.005,silver,4);
      }
      stud(m,.429*d,1.346,.155,d*1.173,.073,silver,0x41c5d6);
    }
  });
}

function cord(m,id) {
  const monk=id==='monk',c=monk?0xa51e14:0x981d18;
  const y=monk?1.256:1.217;
  const band=(u,v)=>{
    const a=(u-.5)*3.22,r=.411+.016*Math.sin(3.14*v);
    return [r*Math.sin(a),y+.079*(v-.5)+.074*(1-Math.cos(a)),-r*Math.cos(a)];
  };
  surface(m,finish.cloth,()=>{
    sheet(m,band,18,3,c,true);
    piping(m,t=>band(t,.83),18,.01,monk?gold:0xff8b4d,5);
    m.ellipsoid(0,y,-.421,.088,.064,.052,c,10,5);
    for(const d of sides){
      m.sweep([[0,y,-.41,.024,c],[.137*d,y+.075,-.457,.037,0xf47826],
        [.178*d,y+.031,-.464,.036,c],[.118*d,y-.011,-.484,.026,c],
        [0,y,-.437,.021,c]],6,true);
    }
  });
  if(monk)stud(m,0,y,-.469,Math.PI,.057,gold,0x1bb486);
}

function countingCap(m){
  surface(m,finish.metal,()=>{
    for(const d of sides){
      const strand=t=>{
        const a=.146+1.524*t;
        return [d*.356*Math.sin(a),1.413+.016*t-.051*Math.sin(t*3.14),.348*Math.cos(a)];
      };
      piping(m,strand,13,.008,gold,5);
      if(!m.coarse)for(let j=0;j<8;j++)bead(m,...strand(.13*j),.013,j%2?gold:gleam);
      stud(m,d*.353,1.41,-.023,d*1.596,.053,gold,0x168884);
    }
  });
}

// The pointed visor and feather comb remain distinct. No headwear is
// changed on an equipped helm or when another costume owns the hat.
export function hatFittings(m,id){
  switch(id){
    case 'knight':return knight(m);
    case 'juggernaut':return browPlate(m);
    case 'merchant':return countingCap(m);
    case 'monk':case 'brawler':return cord(m,id);
    case 'halberdier':
      for(let j=0;j<3;j++){
        vane(m,[.019,1.656,-.137],[.159+.106*j,1.966-.099*j,-.429-.083*j],
          .092,.069,0x5d142b,j===1?0xffae42:0xd43835,0xffc380);
      }
      return stud(m,.037,1.67,-.135,1.182,.063,gold,0xe8322c);
    case 'rogue':
      for(const d of sides){
        // Folded bat-wing profile, swept back clear of the daggers.
        const root=[d*.383,1.275,-.092];
        for(let i=0;i<2;i++)vane(m,root,[d*(.562-.096*i),1.608-.194*i,-.434-.086*i],
          .087-.017*i,.086*d,0x281944,i===1?0x622366:0x953372,0xf28fa4,d,true);
        stud(m,d*.416,1.294,-.086,d*1.828,.063,silver,0xd3418c);
      }
      return;
    case 'archer':case 'ranger':return hood(m,id);
    case 'sniper':case 'pistoler':return field(m,id);
    case 'corsair':
      vane(m,[-.34,1.352,.031],[-.56,1.873,-.228],.118,-.059,0x682231,0xe73232,gleam,-1);
      return stud(m,-.365,1.39,.184,-.984,.081,gold,0xcb252a);
    case 'samurai':
      // A crescent on the brow between the two existing kuwagata.
      for(const d of sides){
        const arc=(u,v)=>{
          const a=u*1.748;
          const r=.107+.082*v*(1-u);
          return [d*r*Math.sin(a),1.725-r*Math.cos(a),.318+.026*Math.sin(v*Math.PI)-.052*u*u];
        };
        surface(m,finish.metal,()=>sheet(m,arc,12,4,(_,v)=>v<.2?brass:v<.55?gold:gleam,d>0));
      }
      m.rod(0,1.461,.324,0,1.561,.319,.018,gold,6);
      return badge(m,0,1.56,.333,.071,0xf97924);
  }
}
