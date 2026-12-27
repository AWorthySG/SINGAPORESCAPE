import { sides, base, corners, stairs, roof, templeRoof, crate, plank, pillar, lantern, panes, badge, bead, loop,
  cream, sand, red, clay, brick, jade, ink, steel, sea, slate, stone, cedar, wood, teak, navy, gold, brass, glass, white } from './masonry.js';

import { canvasShade, courses, facing, mix } from '../../preview-3d/carpentry.js';
import { surface, finish as F } from '../../preview-3d/surfaces.js';

// Roof tile, awning, bark and regional cargo accent. Colours come from the
// port paintings, with a separate palette for the associated village.
const tiles={
  johor_bahru:[0xae4528,navy,wood,0xff9d25],village_johor_bahru:[jade,0xe69230,cedar,0xe99f28],
  melaka:[brick,red,0xa5512a,0xb9454f],village_melaka:[navy,0x3987ba,teak,0x4c7aad],
  george_town:[0x1f5369,red,wood,0xcc3f2b],village_george_town:[0xab6431,0xac4723,wood,0xc87028],
  batam:[navy,0xef7c28,0x78422b,0xff8932],village_batam:[0x21457f,0x316ca1,0x67453b,red],
  tanjung_pinang:[sea,0x228990,teak,red],village_tanjung_pinang:[0x20857e,brick,wood,0xc84338],
  pekanbaru:[0x962e2a,brick,0x843724,0x92ae42],village_pekanbaru:[brick,0xdf8236,0x863c23,0xff9658],
};
export const portPaint=town=>tiles[town];

// A hip roof and a gable read differently from above, even when the
// camera is just a few degrees away from vertical. Keep the regional
// profiles on both the inn and the smaller roofs below the watchtower.
function portRoof(m,p,y,w,d,h,special=false) {
  const {index,paint:[tile,flag,frame],lod}=p;
  const village=p.village;
  if(index===0) {
    roof(m,y,w,d,h,tile,brass,.578,lod);
    m.group(0,0,.191,0,()=>roof(m,y+h*.468,w*.547,d*.567,h*.718,village?jade:tile,frame,.72,lod));
  } else if(index===1) {
    roof(m,y,w,d,h,tile,frame,.472,lod);
    if(special||village){
      for(const a of sides) m.group(w*.26*a,0,.136,0,()=>{
        roof(m,y+.181,w*.388,d*.827,h*.839,tile,brass,.882,lod);
        bead(m,0,y+h+.278,0,.093,flag);
      });
    }else for(const a of sides) pillar(m,w*.381*a,d*.461,y-.346,.537,.067,sand,cream,false);
  } else if(index===2) {
    templeRoof(m,y,w,d,h,tile,village?gold:brass,lod);
    m.rod(-.326*w,y+h+.107,0,.326*w,y+h+.107,0,.038,gold,6);
  } else if(index===3) {
    roof(m,y,w,d,h*.814,tile,navy,.038,lod);
    // Ventilated ridge over Batam's maritime workshops.
    const top=y+h*.8;
    m.box(0,top+.032,0,w*.667,.143,.334,navy);
    if(!lod)for(const a of sides) {
      for(let j=-5;j<=5;j++){
        facing(m,j*.057*w,top+.031,a*.171,w*.046,.119,glass);
        facing(m,j*.057*w,top+.034,a*.178,w*.05,.019,flag);
      }
    }
    roof(m,top+.115,w*.735,.563,.114,tile,navy,.18,true);
    if(!lod) for(const a of sides)plank(m,-.43*w,y-.157,a*.476*d,.43*w,y-.157,a*.476*d,.118,.098,navy);
  } else if(index===4) {
    roof(m,y,w,d,h*.771,tile,wood,.929,lod);
    if(special||!village) roof(m,y+h*.571,w*.549,d*.557,h*.692,sea,brass,.813,lod);
    for(const a of sides)m.rod(a*.157*w,y+h*.856,0,-a*.125*w,y+h*1.306,0,.041,brass,6);
  } else {
    templeRoof(m,y,w,d,h,tile,frame,lod);
    for(const d of sides) {
      m.rod(0,y+h-.004,0,d*.328*w,y+h+.266,0,.044,gold,6);
      m.rod(d*.326*w,y+h+.001,0,d*.403*w,y+h+.381,0,.052,gold,6);
    }
  }
}
function freight(m,p,x,y,z) {
  const {index,village,paint:[tile,flag,frame,cargo],lod}=p;
  if(index===0&&village) {
    basket(m,x,y,z,.296,cargo,lod);
    for(const d of sides)m.ellipsoid(x+.126*d,y+.411,z,.117,.226,.119,gold,7,6);
  } else if(index===1&&village){
    m.group(x,y,z,0,()=>m.lathe([[0,0,0,white],[.061,.153,.173,white],[.293,.249,.237,sea],
      [.324,.245,.218,white],[.443,.11,.106,navy],[.523,.14,.13,navy],[.54,0,0]],10,true));
  } else if(index===3) {
    for(let j=0;j<2;j++) {
      m.box(x,y+.127+.242*j,z,.727,.241,.511,j?navy:flag);
      for(let i=-2;i<=2;i++)m.box(x+.113*i,y+.127+.242*j,z+.26,.023,.211,.026,steel);
    }
  } else if(index===4) {
    basket(m,x,y,z,.272,glass,lod);
    for(let j=-1;j<=1;j++)m.ellipsoid(x+.077*j,y+.247,z-.022*j,.043,.051,.188,cream,6,4);
  } else if(index===5) {
    for(let i=0;i<5;i++)m.block(x,y+.053+.083*i,z,.529,.082,.507,[tile,flag,frame,cream,cargo][i]);
  } else {
    crate(m,x,y,z,.503);
    if(!lod)basket(m,x-.061,y+.471,z,.191,cargo,lod);
  }
}
export function awning(m,x,y,z,w,d,col,lod) {
  canvasShade(m,x,y+.048,z-.034*d,w,d*.928,d*.437+.051,9,col,cream,lod);
  m.rod(x-w*.558,y+.052,z,x+w*.558,y+.052,z,.061,gold,7);
}

export function basket(m,x,y,z,r,c,lod) {
  m.group(x,y,z,0,()=>{
    surface(m,F.cane,()=>m.lathe([[0,0,0,teak],[0,.612,.612,wood],[.13,.779,.779,cedar],
      [.426,.908,.908,sand],[.493,.932,.932,cedar],[.77,.984,.984,sand],
      [.844,1.042,1.042,cream],[.92,.999,.999,wood],[.924,.856,.856,teak],
      [.794,.795,.795,teak],[.791,0,0]],lod?7:11,true));
    if(!lod)for(let i=0;i<10;i++){
      const a=i*.6283,u=Math.sin(a),v=Math.cos(a);
      m.quad([u*.723-v*.038,.108,v*.723+u*.038],[u*.723+v*.038,.108,v*.723-u*.038],
        [u*.997+v*.037,.793,v*.997-u*.037],[u*.997-v*.037,.793,v*.997+u*.037],sand);
    }
  },r);
  if(lod) m.ellipsoid(x,y+r*.918,z,r*.871,r*.47,r*.858,c,7,4);
  else {
    for(let i=0;i<6;i++)bead(m,x+Math.cos(i*1.047)*r*.563,y+r*.942,z+Math.sin(i*1.047)*r*.563,r*.304,c);
    for(let i=-1;i<=1;i++)bead(m,x+r*i*.319,y+r*1.22,z+r*(i%2)*.163,r*.311,i?c:gold);
  }
}
export function cask(m,x,y,z,r,c=wood) {
  m.group(x,y,z,0,()=>{
    surface(m,F.timber,()=>m.lathe([[0,0,0,teak],[0,.821,.821,c],[.214,.873,.873,c],[.806,.977,.977,c],
      [1.226,1,1,c],[1.755,.944,.944,c],[2.204,.824,.824,teak],[2.256,.825,.825,teak],
      [2.256,.704,.704,c],[2.183,.692,.692,c],[2.183,0,0]],12,true));
    for(const [v,r] of [[.226,.917],[.982,1.017],[1.948,.917]]){
      m.frustum(0,v,0,r,r,.113,slate,12);
      m.frustum(0,v+.059,0,r,r,.024,steel,12);
    }
    if(m.coarse===2)return;
    for(let i=-1;i<=1;i++)m.box(i*.368,2.192,0,.023,.021,i?1.142:1.349,teak);
    m.frustum(.294,2.209,.227,.115,.113,.05,brass,7);
  },r);
}

export function hull(m,x,y,z,r,c,lod) {
  m.group(x,y,z,0,()=>{
    m.lathe([[0,0,0,teak],[.046,.814,.206,c],[.208,1.034,.254,c],[.314,1.113,.361,gold],
      [.359,1.134,.367,teak],[.359,1.044,.283,wood],[.166,.846,.241,teak],[.141,0,0]],12);
    for(const d of sides) {
      m.box(d*.398,.329,0,.137,.046,.539,cedar);
      m.rod(.834*d,.303,0,1.16*d,.451,0,.057,c,7);
      if(!lod)m.curve([[d*1.102,.32,0,.049,c],[1.184*d,.436,0,.031,gold],[1.177*d,.537,0,.017,gold]],6);
    }
  },r);
}
export function rail(m,x,y,z,w,c,trim,open=false,lod=false) {
  const n=Math.ceil(w/.211);
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*w;
    if(open&&Math.abs(u)<.447)continue;
    if(!lod||i===0||i===n||i%3===1)m.box(x+u,y+.193,z,.043,.372,.048,c);
  }
  if(open)for(const d of sides)m.box(x+d*(w+.829)*.25,y+.406,z,(w-.829)*.5,.065,.068,trim);
  else m.box(x,y+.406,z,w+.074,.065,.068,trim);
}
export function market(m,p) {
  const {paint:[tile,flag,frame,cargo],lod}=p;
  corners(2.366,.996,(x,z)=>pillar(m,x,z,0,z>0?1.483:1.973,.067,frame,teak,false));
  courses(m,0,0,[[.017,2.394,1.117,.061,teak],[.125,2.472,1.226,.114,frame],
    [.52,2.521,1.272,.129,teak],[.588,2.681,1.352,.117,sand],
    [.675,2.644,1.315,.098,sand]],2);
  if(!lod){
    for(const s of sides){
      m.group(0,0,0,s===1?0:Math.PI,()=>{
        for(let j=-6;j<=6;j++){
          const x=.177*j;
          facing(m,x,.329,.637,.161,.302,j%3?frame:mix(frame,gold,.16));
          facing(m,x,.337,.641,.021,.287,mix(frame,teak,.46));
        }
      });
      m.curve([[1.193*s,.71,.493,.051,teak],[1.193*s,1.217,.492,.054,frame],
        [1.158*s,1.389,.372,.051,frame],[.997*s,1.628,.063,.039,teak]],6);
      m.rod(1.177*s,1.555,-.49,1.177*s,1.994,-.519,.066,frame,7);
    }
  }
  m.box(0,.146,.643,2.467,.071,.073,tile);
  for(let j=-1;j<=1;j++){
    basket(m,j*.751,.677,.211,.306,[cargo,0x9cc94d,red][j+1],lod);
    m.rod(j*.731,1.426,.141,j*.731,1.807,.141,.011,brass,4);
    lantern(m,j*.731,1.408,.141,.097,j%2?red:gold);
    if(!lod){
      m.box(j*.753,.797,.553,.311,.126,.048,cream);
      for(let i=-1;i<=1;i++)facing(m,j*.753+i*.081,.798,.582,.053,.021,teak);
    }
  }
  awning(m,0,2.018,-.604,2.783,1.439,flag,lod);
  if(!lod) {
    freight(m,p,-1.104,0,.751);
    cask(m,1.324,0,.63,.223);
  }
}
export function boathouse(m,p) {
  const {paint:[,flag,frame],lod}=p;
  surface(m,F.pool,()=>courses(m,0,0,[[0,2.943,2.041,.239,sea],
    [.041,2.975,2.074,.245,0x3b9aad],[.066,2.927,2.022,.227,0x58b2bf]],3));
  corners(2.161,1.157,(x,z)=>pillar(m,x,z,0,1.528,.083,frame,teak,false));
  m.box(0,.747,-.519,2.171,1.447,.104,teak);
  m.group(0,0,-.576,Math.PI,()=>{
    if(!lod)for(let i=0;i<8;i++)facing(m,0,.151+.167*i,.006,2.139,.151,mix(frame,teak,.268+i%2*.16));
    for(const d of sides) {
      panes(m,.523*d,.948,.033,.53,.409,glass,cedar,lod);
      plank(m,0,.163,.027,d*1.01,.615,.03,.062,.071,cedar);
    }
    pillar(m,0,.043,.074,1.434,.042,frame,brass,false);
  });
  for(const d of sides) {
    m.box(d*1.009,.775,-.136,.155,1.301,.884,frame);
    m.curve([[d*1.023,1.441,.611,.026,sand],[d*.531,1.092,.626,.03],
      [-.176*d,.816,.627,.028],[-.937*d,.619,.61,.029]],5);
    if(!lod){
      loop(m,d*.727,1.041,.616,.131,.176,.031,gold,10);
      m.rod(.728*d,1.203,.614,.728*d,1.479,.61,.017,sand,5);
      m.rod(d*1.224,1.454,.654,d*1.224,1.201,.654,.018,brass,5);
      // Planked siding, a ring of ripples around the pilings, bow wake.
      for(let j=0;j<6;j++)m.box(d*1.094,.29+j*.184,-.141,.027,.026,.856,wood);
      for(const z of [.58,-.58])m.group(d*1.079,.073,z,0,()=>{
        m.ellipsoid(0,0,0,.233,.009,.145,0x7ed9cf,9,3);
        m.ellipsoid(0,.009,0,.174,.009,.117,sea,9,3);
      });
      for(let j=0;j<3;j++)m.ellipsoid(d*(.178+.341*j),.069,.978-.052*j,.143,.01,.017,0xb9e5db,8,3);
    }
    lantern(m,d*1.224,1.107,.654,.096,gold);
  }
  portRoof(m,p,1.532,2.934,1.954,.716);
  hull(m,0,.084,.629,1.017,flag,lod);
}
function watchtower(m,p) {
  const {paint:[,flag,frame],lod}=p;
  corners(1.637,1.272,(x,z)=>{
    pillar(m,x,z,0,1.716,.083,frame,stone,false);
    plank(m,x,.136,z,0,1.501,z,.119,.117,cedar);
  });
  for(let i=1;i<=7;i++)m.box(0,.191*i,.911-.047*i,.983,.091,.136,wood);
  for(const s of sides){
    // Brace the open timber cage underneath the bell. The steps have
    // stringers and a hand rail running all the way to the landing.
    plank(m,s*.393,.047,.966,s*.393,1.446,.573,.104,.092,teak);
    m.rod(s*.503,.534,.921,s*.503,1.742,.542,.041,cedar,7);
    for(const j of [1,4,7])m.rod(s*.496,.188*j,.905-.047*j,s*.496,.186*j+.35,.905-.047*j,.031,teak,6);
    if(!lod){
      plank(m,s*.798,.184,-.544,s*.798,1.314,.565,.102,.091,wood);
      plank(m,s*.798,.184,.544,s*.798,1.314,-.565,.102,.091,wood);
      for(const z of sides){
        const x=s*.898;
        m.box(x,1.72,.641*z,.173,.129,.165,gold);
        plank(m,x,2.276,.623*z,x*.591,2.617,.623*z,.091,.074,cedar);
        m.box(x,2.559,.641*z,.173,.136,.174,brass);
      }
    }
  }
  m.box(0,1.517,0,2.161,.189,1.614,frame);
  m.box(0,1.654,0,2.218,.084,1.692,sand);
  if(!lod)for(let j=-4;j<=4;j++)m.box(0,1.699,.178*j,2.031,.014,.168,j%2?cedar:sand);
  corners(1.783,1.295,(x,z)=>m.box(x,2.176,z,.122,1.073,.115,teak));
  for(const d of sides) {
    rail(m,0,1.671,d*.741,2.088,frame,cedar,d>0,lod);
    m.group(d*1.044,0,0,d*1.571,()=>rail(m,0,1.671,0,1.486,frame,cedar,false,lod));
    lantern(m,d*.79,1.218,.744,.132,0xff9231);
  }
  surface(m,F.bronze,()=>m.lathe([[2.112,0,0,teak],[2.112,.316,.316,gold],
    [2.175,.304,.304,brass],[2.208,.238,.238],[2.401,.207,.207],
    [2.507,.179,.179,gold],[2.554,.046,.046],[2.651,.047,.047]],lod?8:15,true));
  bead(m,0,2.096,0,.074,ink);
  portRoof(m,p,2.689,2.734,1.912,.65);
  m.rod(0,3.291,0,0,3.989,0,.036,brass,6);
  const fly=(t,v)=>[.687*t-.128*v*t**5,3.965-.298*v-.051*t+.041*Math.sin(t*5),
    .084*Math.sin(t*7)*t-.07*v*t];
  surface(m,F.cloth,()=>{
    const n=lod?3:8;
    for(let i=0;i<n;i++){
      const t=i/n,u=(i+1)/n;
      m.quad(fly(t,0),fly(u,0),fly(u,.84),fly(t,.84),flag);
      m.quad(fly(t,.84),fly(u,.84),fly(u,1),fly(t,1),mix(flag,cream,.38));
    }
  });
  bead(m,0,4.008,0,.055,gold);
}

function forge(m,p) {
  const {paint:[tile,flag,frame],lod}=p;
  base(m,2.941,1.925);
  const dir=(p.index+(p.village?1:0))%2===0?-1:1;
  m.group(-dir*.559,0,-.133,0,()=>{
    corners(1.238,1.121,(x,z)=>m.box(x,.818,z,.119,1.332,.119,frame));
    roof(m,1.44,1.793,1.527,.441,tile,teak,.133,lod);
    m.box(0,.598,-.583,1.353,.936,.176,cedar);
    m.box(0,1.241,.16,1.24,.083,.091,teak);
    for(let j=-1;j<=1;j++) {
      m.rod(j*.343,1.319,.217,j*.343,.883,.221,.033,frame,7);
      m.block(j*.343,.871,.215,.218,.101,.094,steel);
    }
    m.box(0,.419,.57,1.528,.45,.456,frame);
    m.box(0,.609,.57,1.618,.108,.482,steel);
    m.box(0,.341,.821,.483,.219,.076,flag);
  });
  m.group(.783*dir,0,0,0,()=>{
    m.lathe([[.157,0,0,stone],[.199,.629,.694,brick],[.893,.611,.641,clay],
      [1.246,.461,.518,clay],[1.582,.264,.302,brick],[2.414,.258,.269,brick],
      [2.439,.371,.376,slate],[2.604,.365,.377,ink],[2.609,0,0]],9);
    m.block(0,.553,.637,.823,.668,.144,ink,.137);
    m.block(0,.431,.722,.717,.392,.072,0xc2381c,.054);
    for(let j=-1;j<=1;j++) m.frustum(.19*j,.54-.044*j*j,.786,.118,.003,.48-.121*j*j,j?0xff932a:gold,6);
    if(!lod)for(let j=0;j<4;j++)m.box(0,1.678+j*.148,.242,.451,.023,.039,sand);
  });
}

function lodging(m,p) {
  const {role,paint:[,flag,frame],lod}=p;
  const inn=role==='inn';
  base(m,3.879,2.556);
  const w=3.424;
  m.box(0,.316,-.114,3.568,.373,2.187,teak);
  m.box(0,1.046,-.231,w,1.276,1.731,frame);
  for(let i=0;i<11;i++){
    const x=(i-5)*.303;
    m.box(x,1.028,.681,.233,1.122,.119,i%2?wood:cedar);
  }
  m.box(0,1.049,.788,.886,1.146,.116,ink);
  for(const d of sides) {
    m.box(d*.986,1.113,.774,.052,1.161,.186,sand);
    m.box(d*.416,1.059,.847,.061,1.186,.147,sand);
    if(inn)panes(m,d*1.231,1.101,.771,.502,.631,sea,cream,lod);
    else for(let j=0;j<3;j++)m.box(d*(.623+.145*j),1.068,.828,.133,.949,.067,wood);
    m.group(d*1.729,0,-.184,d*1.571,()=>{
      for(const s of sides)panes(m,.368*s,1.182,.017,.487,.524,navy,sand,lod);
    });
    m.group(0,0,0,d>0?0:Math.PI,()=>{
      if(inn) {
        m.box(0,2.036,0,w,.748,1.992,teak);
        for(let j=-3;j<=3;j++)panes(m,.451*j,2.13,1.004,.334,.403,flag,sand,lod);
        rail(m,0,1.663,1.183,3.617,cedar,gold,false,lod);
        m.box(0,1.617,1.073,3.706,.157,.401,wood);
      }
    });
    if(inn)lantern(m,d*.677,1.273,1.031,.103);
  }
  m.box(0,1.531,.967,1.099,.297,.221,flag);
  for(let i=-1;i<=1;i++)badge(m,i*.289,1.547,1.093,.072,gold);
  stairs(m,0,.904,1.011,.461,cedar,4,.134);
  if(inn) portRoof(m,p,2.451,3.804,2.671,.741,true);
  else portRoof(m,p,1.712,3.833,2.503,.704);
  freight(m,p,-1.283,.155,1.084);
  cask(m,1.394,.156,.976,.27);
  if(!p.lod&&!inn) {
    m.rod(1.548,.167,.976,1.547,1.061,1.163,.023,brass,6);
    cask(m,.891,.153,1.057,.187);
  }
}
export const tradeModels={
  warehouse:[lodging,3.917,2.565],watchtower:[watchtower,2.655,3.601,.88],
  inn:[lodging,3.984,3.359],smithy:[forge,2.993,2.649],
  market:[market,2.956,2.113],boathouse:[boathouse,2.993,2.37],
};
