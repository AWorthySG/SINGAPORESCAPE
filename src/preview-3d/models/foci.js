// Elemental crowns retain the exact spell origin from the combat rig.
// Static seats and shafts can be batched while the stone turns independently.
import {rigid,leather,pearl,ink,gold,gleam,tau,sides,bead,loop} from './figure.js';
import {finish,piece,surface} from '../surfaces.js';
import {tint} from '../modelling.js';
import {crest,binding,inlay,petal} from './etching.js';
const wand={c:0x713aa2,edge:gold,gem:0xff99ed,shadow:0x392c51,shine:0xad8eee,rank:1,mark:'stars'};
const staff={...wand,c:0x476ab1,gem:0x49deeb,shadow:0x33346e,shine:0x9feaff,rank:2,mark:'moon'};
const lamp={...wand,c:0xc67327,gem:0xff5b21,shadow:0x773821,shine:0xe69c38,rank:2,mark:'sun'};
function spire(m,p,y,r){
  // Offset the crown facets from the pavilion. Highlights alternate as
  // the stone turns, while the girdle remains centred in the same seat.
  const n=8,top=[0,y+1.36*r,0],tip=[0,y-1.336*r,0];
  const ring=(w,h,turn)=>Array.from({length:n},(_,i)=>{
    const a=(i+turn)*tau/n;
    return [r*w*Math.sin(a),y+h*r,r*w*Math.cos(a)];
  });
  const lower=ring(.984,-.104,0),upper=ring(1,.021,0);
  const crown=ring(.672,.717,.5),base=ring(.62,-.684,.5);
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    m.tri(crown[i],crown[j],top,i%4===1?pearl:i%2?p.shine:p.gem);
    m.tri(upper[i],upper[j],crown[i],i%2?p.gem:tint(p.shine,.85));
    m.tri(upper[j],crown[j],crown[i],i%4===3?pearl:p.shine);
    m.quad(lower[i],lower[j],upper[j],upper[i],tint(p.gem,1.23));
    m.tri(lower[j],lower[i],base[i],i%3?tint(p.gem,.812):p.shine);
    m.tri(lower[j],base[i],base[j],i%2?p.gem:p.c);
    m.tri(base[j],base[i],tip,i%2?p.c:tint(p.gem,.69));
  }
}
function cradle(m,p){
  for(const d of sides){
    m.curve([[0,-.182,0,.027,p.edge],[.109*d,-.113,0,.022],
      [.144*d,-.011,0,.027],[.122*d,.089,0,.013],[.142*d,.129,0,0]],7);
    inlay(m,.14*d,-.019,.022,.029,p);
  }
}
function focusSeat(m,p,wizard){
  const tail=wizard?-.483:-.137,tip=wizard?.806:.662;
  const crystal=p.mark==='stars'||p.base==='mystic_staff';
  const weather=p.base==='air_staff'||p.base==='water_staff';
  const fire=p.base==='fire_staff';
  const bone=p.base==='death_staff';
  const leaves=p.mark==='leaf'||p.base==='damar_resin_wand';
  const sun=p.mark==='sun'||p.base==='imperial_staff';
  m.frustum(0,(tail+tip-.135)*.5,0,.036,.029,tip-.135-tail,p.rank>=2?p.shadow:leather,9);
  binding(m,0,.004,0,.042,.196,p);
  for(const y of [tail,tip-.249,tip-.172])m.frustum(0,y,0,.047,.051,.041,p.edge,9);
  m.frustum(0,tail-.054,0,.011,.057,.078,p.c,7);
  for(const d of sides)m.rod(.027*d,.108,.017,.026*d,tip-.253,.004,.011,p.c,6);
  if(p.rank>=2)for(let j=0;j<2;j++) {
    const points=Array.from({length:15},(_,i)=>{
      const a=i*.633+j*Math.PI;
      return [Math.cos(a)*.035,.114+(tip-.361)*i/14,Math.sin(a)*.035,.008,j?p.edge:p.shine];
    });
    m.sweep(points,5);
  }
  m.group(0,tip,0,0,()=>{
    if(weather){
      for(let j=0;j<2;j++)m.group(0,0,0,Math.PI*j,()=>{
        m.curve([[0,-.196,0,.034,p.c],[.113,-.154,.065,.026],[.149,-.049,.013,.027,p.shine],
          [.122,.056,-.036,.023],[.179,.107,.047,.017],[.23,.074,.067,0]],7);
        bead(m,.172,.151,.032,.026,p.gem);
      });
      if(p.base==='air_staff')loop(m,0,.006,0,.128,.151,.011,p.edge,16);
    }else if(p.base==='chaos_staff'){
      for(const f of sides)m.group(0,0,0,.947*f,()=>{
        loop(m,0,0,0,.196,.119,.015,f<0?p.c:p.edge,15);
        bead(m,.19*f,0,0,.032,p.gem);
      },1,.432,f*1.157);
      m.frustum(0,-.119,0,.059,.104,.064,p.shadow,7);
    }else if(p.base==='blood_staff'){
      for(const d of sides){
        m.curve([[0,-.15,0,.022,p.edge],[.121*d,-.099,0,.048,p.c],[.135*d,.037,0,.031],[.057*d,.227,0,0]],7);
        m.sweep([[.126*d,-.087,0,.033,p.shadow],[.186*d,-.076,0,.031],[.223*d,-.172,0,0]],6);
        inlay(m,.152*d,-.073,.034,.029,p);
      }
    }else if(p.base==='earth_staff'){
      for(let j=0;j<6;j++)m.group(0,0,0,j*tau/6,()=>{
        m.sweep([[0,-.178,0,.046,p.shadow],[0,-.131,.087,.061,p.c],[0,-.045,.154,.052,p.edge],
          [0,j%2?.033:.086,.194,0]],5);
      });
    }else if(fire){
      for(const d of sides)for(let i=0;i<3;i++)m.curve([[0,-.191,0,.022,p.shadow],
        [d*(.095+i*.034),-.101,.036*i-.032,.032,i%2?p.edge:p.c],
        [d*(.141+i*.036),.013,.043*i-.04,.022],[d*(.113+i*.041),.151-i*.045,.061*i-.067,0]],6);
    }else if(leaves){
      for(const d of sides){
        m.curve([[0,-.176,0,.032,p.shadow],[d*.084,-.101,0,.026],[d*.151,.079,0,.008]],7);
        for(let i=0;i<3;i++)petal(m,d*(.071+i*.033),-.112+i*.055,0,
          .046,.115,i%2?p.shine:p.c,-d*(.511+.315*i));
      }
    }else if(bone){
      m.ellipsoid(0,-.089,0,.133,.092,.085,0xe3d5b0,11,6);
      for(const d of sides){
        m.ellipsoid(.055*d,-.087,.072,.038,.043,.019,ink,7,5);
        m.curve([[.097*d,-.104,0,.041,0xe3d5b0],[.171*d,-.012,0,.023],[.143*d,.124,-.011,0]],7);
      }
    }else if(sun||crystal){
      loop(m,0,0,0,.143,.143,.015,p.edge,18);
      const count=sun?12:6;
      for(let i=0;i<count;i++){
        const a=tau*i/count;
        petal(m,Math.sin(a)*.139,Math.cos(a)*.139,0,.026,
          i%2?.048:.083,i%2?p.gem:p.edge,-a);
      }
    }else{
      cradle(m,p);
      if(p.rank>1)for(const d of sides)for(let i=0;i<3;i++)petal(m,.093*d,
        -.157+i*.031,0,.023,.082+.022*i,i%2?p.edge:p.shine,-1.201*d);
    }
    m.frustum(0,-.188,0,.033,.074,.091,p.c,8);
    inlay(m,0,-.165,.061,.041,p);
  });
}
export function focus(m,wizard,time,pattern,release=0) {
  const p=pattern||(wizard?staff:wand);
  piece(m,p,finish.wood,()=>rigid(m,'focus:'+wizard+':'+p.id,m=>focusSeat(m,p,wizard)));
  const y=wizard?.806:.662;
  m.group(0,y,0,time*2.397+release*1.376,()=>surface(m,finish.crystal,()=>{
    if(p.mark==='sun')m.ellipsoid(0,0,0,.1,.101,.1,p.gem,18,10);
    else rigid(m,'crystal/'+p.id+'/'+p.gem+'/'+p.shine+'/'+p.c+'/'+(p.base||''),
      b=>spire(b,p,p.base==='death_staff'?.048:0,p.base==='death_staff'?.072:.091));
  }),1+.066*release);
}
export function orb(m,time,active,pattern){
  const p=pattern||staff;
  m.group(0,.204+.069*active,0,0,()=>{
    rigid(m,'orb-seat:'+p.id,m=>{
      for(const d of sides){
        m.sweep([[0,-.149,0,.027,p.shadow],[d*.108,-.112,0,.018],[d*.162,.014,0,.021],
          [d*.134,.136,0,.003]],8);
        if(p.rank>1)for(let i=0;i<3;i++){
          petal(m,d*.129,-.097+.036*i,0,.026,.081+.011*i,i===1?p.edge:p.c,d*-.898);
        }
      }
      m.frustum(0,-.151,0,.047,.099,.067,p.edge,9);
      inlay(m,0,-.132,.084,.049,p);
      surface(m,finish.crystal,()=>m.ellipsoid(0,0,0,.128,.128,.128,p.gem,21,12));
      m.ellipsoid(-.053,.061,.099,.034,.017,.012,pearl,8,4);
      crest(m,0,-.009,.124,.071,p);
    });
    m.group(0,0,0,time*1.2,()=>{
      loop(m,0,0,0,.166,.166,.012,p.edge,16);
      bead(m,0,.166,0,.024,gleam);
    },1,.629+active*.45);
  });
}
export function censer(m,time,active,pattern){
  const p=pattern||lamp;
  rigid(m,'censer:'+p.id,m=>{
    for(const d of sides)for(let i=0;i<6;i++){
      m.group(d*i*.026,.018+i*.072,0,i%2?Math.PI/2:0,()=>{
        loop(m,0,0,0,.019,.045,.008,p.edge,7);
      },1,0,-.326*d);
    }
    m.frustum(0,0,0,.037,.041,.209,p.shadow,7);
    lampBowl(m,p);
  });
  for(let i=0;i<3;i++){
    const v=(time*.803+i/3)%1;
    m.ellipsoid(.04*Math.sin(time*4+i),.536+v*(.112+.193*active),.013,.017,.032*(1-v),.017,p.gem,6,4);
  }
}

function lampBowl(m,p){
  m.lathe([[.214,0,0,p.edge],[.237,.061,.061,p.shadow],[.264,.121,.121,p.c],
    [.333,.162,.162,p.edge],[.361,.168,.168,p.shadow],[.39,.146,.146,p.c],
    [.479,.068,.068,p.edge],[.502,.029,.029,p.shadow],[.507,0,0]],12);
  for(let i=0;i<8;i++)m.group(0,0,0,tau*i/8,()=>{
    inlay(m,0,.323,.159,.047,p);
    m.ellipsoid(0,.41,.135,.019,.031,.014,p.gem,6,4);
  });
  bead(m,0,.503,0,.037,p.edge);
}

// Hang the brazier between two strands. Each end of each strand
// belongs to the moving handle or the bowl. The lid stays uppermost,
// and the last few links roll as they pass through the low point.
export function hangingLamp(m,pattern,time,active,side,angle,tilt){
  const p=pattern||lamp;
  const reach=.417,dx=reach*Math.sin(side),dy=-reach*Math.cos(side)*Math.cos(angle);
  const dz=reach*Math.cos(side)*Math.sin(angle);
  m.rod(-.106,0,0,.106,0,0,.028,p.shadow,9);
  for(const d of sides){
    const x=dx+.057*d;
    const y=dy+.022*Math.cos(tilt),z=dz+.022*Math.sin(tilt);
    const length=Math.hypot(x,y,z);
    const pitch=Math.atan2(Math.hypot(x,z),y);
    m.group(.086*d,0,0,Math.atan2(x,z),()=>{
      m.group(0,0,0,0,()=>{
        rigid(m,'censer/links/'+p.id,part=>{
          for(let i=0;i<6;i++)part.group(0,(i+.5)/6,0,i%2?Math.PI*.5:0,()=>{
            loop(part,0,0,0,.049,.097,.019,p.edge,8);
          });
        });
      },length);
    },1,pitch);
  }
  m.group(dx,dy,dz,Math.sin(time*3.1)*.104,()=>{
    m.group(0,-.352,0,0,()=>rigid(m,'censer/bowl/'+p.id,b=>lampBowl(b,p)));
    for(let i=0;i<3;i++){
      const v=(time*.823+i/3)%1;
      m.ellipsoid(.039*Math.sin(time*4+i),.157+v*(.119+.194*active),.018-.141*v*Math.sin(angle),
        .018*(1-v),.046*(1-v),.017,p.gem,6,4);
    }
  },1,tilt);
  return [dx,dy,dz];
}
