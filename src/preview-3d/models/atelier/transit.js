import {piping,sheet,tint} from '../../modelling.js';
import {finish,surface} from '../../surfaces.js';
import {bead,gleam,gold,ink,pearl,sides,silver} from '../figure.js';
import {follow} from '../regalia.js';
import {buckle} from './trim.js';

const plum=0x832c5e,lime=0x9bd834,pine=0x056357,mint=0x8feac1,window=0x38768e;

function marker(m,r) {
  m.group(0,0,0,0,()=>{
    m.ellipsoid(0,.018,0,.067,.067,.017,0xffba2f,15,6);
    m.tri([-.061,-.008,.005],[0,-.096,.008],[.061,-.008,.005],0xffaa28);
    m.rod(0,.018,.009,0,.018,.023,.036,pine,12);
    m.ellipsoid(-.024,.066,.014,.014,.007,.004,gleam,7,4);
  },r);
}

// Open cabs need negative space round the face. Run the edge of the
// windscreen under the gloves, then turn it up around the side pillars.
function windscreen(m,bus){
  const shield=(u,v)=>{
    const a=2*u-1,w=Math.abs(a),wrap=w**5;
    return bus?[.556*a,.719+.072*v+.197*wrap*v,1.181-.088*wrap-.039*v]:
      [.559*a,.689+.074*v+.119*v*wrap,.538-.167*wrap-.092*v];
  };
  surface(m,finish.glazing,()=>{
    sheet(m,shield,27,3,(u,v)=>tint(window,.718+.388*v));
    piping(m,t=>shield(t,1),28,.012,0xbce3e0,6);
    piping(m,t=>shield(t,0),23,.014,ink,5);
    for(const d of sides){
      const u=d===1?1:0;
      const [x,y,z]=shield(u,1);
      m.curve([[x,y,z,.019,pearl],[x*.993,y+.084,z-(bus?.058:.093),.011,0x96f4f8],
        [x*.974,y+.143,z-(bus?.099:.16),.002,pearl]],7);
    }
  });
}

function route(m,d) {
  // Wrap a plum route stripe around the wheel cut-outs. A narrow line
  // climbs to the rear on the lower saloon, just under the side glass.
  m.group(d*.62,.56,0,d*Math.PI/2,()=>{
    const belt=(u,v)=>{
      const x=2*u-1,back=(1+x*d)*.5,k=back**4;
      return [x*1.082,-.128+.097*v+.126*k,.002-.026*x**10];
    };
    sheet(m,belt,25,3,(u,v)=>v===0?0x4e224b:plum);
    for(const v of [0,1])piping(m,t=>belt(t,v),26,.009,v?pearl:0xd64f83,5);
    for(const mark of [-1,1])m.group(mark*.832,-.007,0,0,()=>{
      m.rod(0,0,-.012,0,0,.023,.031,ink,8);
      m.rod(0,0,.022,0,0,.027,.025,0xffb53a,8);
    });
    // Cream side panels below the cab windows. The doors remain clear.
    const low=d>0?.906:.266;
    m.block(-d*low,.339,.005,.058,.137,.017,0xffeace,.007);
    for(const k of [-1,0,1])m.rod(d*(.17+.286*k),.152,.013,
      d*(.279+.286*k),.152,.013,.011,0xcbea90,5);
  });
}

function coach(m){
  for(const d of sides){
    route(m,d);
    m.curve([[d*.553,1.349,.849,.03,lime],[d*.524,1.458,.767,.034],
      [d*.448,1.531,.693,.023],[d*.409,1.536,.697,.01]],8);
    m.rod(d*.548,1.28,.92,d*.562,1.368,.825,.022,pearl,7);
    m.rod(d*.532,.723,.282,d*.53,1.308,.281,.019,0xffc84d,8);
    m.group(d*.607,1.375,-.55,d*Math.PI/2,()=>{
      const rail=(u,v)=>[(u-.5)*1.268,.014+.136*v,.005-.017*(u*2-1)**6];
      sheet(m,rail,15,3,plum);
      piping(m,t=>rail(t,1),15,.013,lime,5);
      for(const j of [-1,0,1])m.block(.338*j,.085,.017,.25,.026,.014,pearl,.008);
    });
    m.group(d*.282,.538,1.242,0,()=>{
      m.block(0,0,0,.247,.052,.027,plum,.017);
      m.rod(-.09,.016,.018,.09,.016,.018,.008,pearl,6);
    });
  }
  // A single continuous fairing catches the sky at the rear corners.
  m.curve([[-.517,1.532,-1.115,.054,plum],[-.412,1.551,-1.189,.061],
    [0,1.557,-1.206,.055],[.412,1.551,-1.189,.061],[.517,1.532,-1.115,.054]],10);
  m.block(0,.499,-1.246,.673,.083,.026,plum,.016);
  m.block(0,.529,-1.262,.656,.014,.01,pearl,.005);
}

function cab(m){
  // The low sign is part of the roof, inside the existing equipment rails.
  m.block(0,1.224,-.462,.512,.054,.243,pine,.022);
  m.block(0,1.317,-.462,.471,.189,.174,pearl,.041);
  m.block(0,1.25,-.462,.464,.029,.18,mint,.009);
  for(const d of sides){
    m.group(0,1.325,-.462+d*.088,d>0?0:Math.PI,()=>{
      marker(m,.824);
      for(const h of sides){
        m.rod(h*.082,.006,.004,h*.171,.006,.004,.01,pine,5);
        m.rod(h*.074,-.019,.004,h*.129,-.019,.004,.006,mint,5);
      }
    });
    // Roll the door skin up into each pillar. Two inset handles and
    // individual reveals distinguish the front and rear door.
    m.group(d*.62,.476,0,d*Math.PI/2,()=>{
      const flank=(u,v)=>{
        const t=u*2-1,h=t*d;
        return [t*.8,-.122+.057*v+.122*((h+.16)**2)+.036*h,.005-.019*t**6];
      };
      sheet(m,flank,22,3,(u,v)=>v>.4?mint:0x13b180);
      piping(m,t=>flank(t,1),22,.009,pearl,5);
      for(const k of [-.203,.25]){
        m.block(d*k,.099,.013,.119,.034,.021,pine,.009);
        m.block(d*k,.107,.029,.096,.018,.014,silver,.006);
      }
      m.group(d*.061,-.065,.033,0,()=>marker(m,1.056));
      m.curve([[-.108*d,-.193,.001,.007,pine],[-.105*d,-.056,.003,.007],
        [-.093*d,.068,.003,.009],[-.087*d,.183,.001,.007]],5);
    });
    m.curve([[d*.593,.631,.338,.019,mint],[d*.562,.832,.194,.026],
      [d*.54,1.014,-.045,.025,pearl],[d*.492,1.167,-.274,.041,pearl]],8);
    m.rod(d*.441,.461,1.001,d*.441,.462,1.041,.044,0xe88236,12);
    m.ellipsoid(d*.44,.467,1.038,.038,.033,.013,0xffbc51,11,6);
  }
}

export function fleetLivery(m,bus){
  windscreen(m,bus);
  if(bus)coach(m);
  else cab(m);
}

export function transitCoat(m,id){
  if(id==='grab_driver'||id==='bus_captain')for(const d of sides) {
    const bus=id==='bus_captain';
    const f=t=>follow(d*(.281+1.028*t),.686+.077*t,.061);
    piping(m,f,12,.017,bus?plum:pearl,6);
    if(!bus)piping(m,t=>follow(d*(.281+1.028*t),.643+.061*t,.047),12,.009,mint,5);
    else bead(m,...f(.724),.021,gold);
  }
}

export function transitCap(m,id){
  if(id==='bus_captain'){
    m.group(0,1.444,.415,0,()=>buckle(m,0,0,0,.115,.064,gold),.884);
    for(const d of sides)piping(m,t=>{
      const a=.277+1.15*t;
      return [d*.433*Math.sin(a),1.497-.062*t,.389*Math.cos(a)];
    },12,.012,gold,5);
  }
  if(id==='grab_driver'){
    m.group(0,1.49,.356,0,()=>marker(m,1.226),1,-.31);
    piping(m,t=>{
      const a=(t-.5)*3.022;
      return [Math.sin(a)*.317,1.337,.311+.23*Math.cos(a)];
    },22,.009,0x094747,6);
  }
}
