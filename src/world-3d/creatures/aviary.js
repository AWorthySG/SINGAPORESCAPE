import {owlWings,earFans,flute,throat} from '../forms/nocturne.js';
import {streamers,hackles,crownFlames} from '../forms/streamers.js';
import {loftBill,collar,train,offering} from '../forms/loft.js';
import {carriage} from '../forms/bearing.js';
import {waderNeck,waderCrown,flightless} from '../forms/waders.js';
import {display} from '../forms/display.js';
import {vane,vaneTip} from './vanes.js';
import {plumageForm,nape} from './birdForms.js';
import {talons} from './primaries.js';
import {sheet} from '../../preview-3d/modelling.js';
import {contour,plate,rosette,marking} from './contour.js';
import {batikSunbird,koel} from './song.js';
import {feathers,wingSet,tailFan,headMark,quill} from './plumage.js';
// Tucked coverts, long primaries and the tail are separate from the breast.
// Walking species can raise their wings without lifting off the floor.
import { iris, shade, cheek, pearl, dark, gold, sides } from './shapes.js';
import { blossom, leaf } from '../field/details.js';
import { bead } from '../../preview-3d/models/figure.js';

const obsidian=0x40354f;
// Nested ovals follow the camber of the feather. This keeps the ocelli
// flush with the outer web when the train turns to face the player.
function ocellus(m,at,peacock) {
  const ring=peacock?[0x187354,0xfde162,0x078aae,0x192d78,0x64d1e7]:
    [0x68372a,0xffba2b,0xffe075,0x532a26,0xffefb6];
  const dot=(s,t,rx,ry,level,colour)=>{
    const n=m.coarse?8:13,mid=m.paint?.(colour)?.mid??colour;
    const p=(a,b)=>[...at(s+a,t+b,level),0,-.04,1,mid];
    const centre=p(0,0);
    let prev=p(0,rx);
    for(let j=1;j<=n;j++){
      const ang=Math.PI*2*j/n,a=Math.sin(ang),b=Math.cos(ang);
      const next=p(ry*a,rx*b*(1+a*.14));
      m.vertex(...prev);m.vertex(...next);m.vertex(...centre);
      prev=next;
    }
  };
  dot(.636,.5,.392,.205,.009,ring[0]);
  dot(.641,.5,.344,.181,.012,ring[1]);
  dot(.65,.5,.264,.14,.016,ring[2]);
  dot(.626,.5,.17,.091,.019,ring[3]);
  if(!m.coarse){
    dot(.653,.429,.054,.034,.022,ring[4]);
    if(!peacock)for(const v of [.32,.433]){
      dot(v,.533,.117,.048,.011,ring[0]);
      dot(v+.004,.533,.076,.031,.016,ring[2]);
    }
    for(const d of sides)for(let j=0;j<3;j++){
      const u=.203+j*.066;
      m.sweep([[...at(u,.5,.003),.004,ring[0]],[...at(u+.066,.5+d*.36,.005),.002,ring[1]]],3);
    }
  }
}
function plume(m,x,y,z,a,b,length,w,c,tip,eyeSpot) {
  m.group(x,y,z,0,()=>{
    const round=eyeSpot==='argus';
    const at=vane(m,[[[-.004,0,0],[.004,0,0]],
      [[-.384*w,length*.29,.011],[.472*w,length*.29,.011]],
      [[-.726*w,length*.564,.009],[.861*w,length*.564,.009]],
      [[-w,length*.81,-.022],[w,length*.81,-.022]],
      [[-(round?.817:.607)*w,length*.932,-.016],[(round?.812:.604)*w,length*.932,-.016]],
      [[-.002,length,-.036],[.002,length,-.036]]],c,tip,{camber:.023});
    m.sweep([0,.231,.484,.61,.85].map(t=>[...at(t,.5,.005),.009-.006*t,tip]),5,true);
    if(eyeSpot){
      ocellus(m,at,eyeSpot==='peacock');
      if(!m.coarse){
        const bright=round?0xb97338:0x17ac91;
        // On the back only the shaft and a few transverse bars show.
        m.sweep([0,.231,.42,.62,.881].map(t=>[...at(t,.5,-.006),.009-.007*t,bright]),5,true);
        for(const d of sides)for(const u of [.367,.536,.697]){
          m.sweep([[...at(u,.51,-.006),.005,bright],
            [...at(u+.047,.5+.278*d,-.006),.004,bright],
            [...at(u+.093,.5+.434*d,-.006),.001,tip]],4,true);
        }
      }
    }
  },1,b,a);
}

function bill(m,key,long,sun,eagle,owl,hit){
  const hook=eagle||owl,crow=key==='house_crow',duck=key==='ducks';
  const len=hook?.163:long?.384:sun?.247:duck?.194:crow?.215:.129;
  const width=crow?.052:duck?.086:sun?.016:long?key==='milky_stork'?.052:.034:eagle?.059:.041;
  const shadeC=sun||crow||key==='white_bellied_sea_eagle'||key==='rock_pigeon'?obsidian:
    owl?0xd68420:key==='grey_heron'?0xf39b25:gold;
  // Holding a little thickness up to the hook keeps raptor bills readable
  // from above. The lower mandible opens through the peck.
  if(hook||crow){
    if(crow)contour(m,[[-.046,0,0,0],[0,width,-.024,.058],[.074,.051,-.021,.041],
      [.149,.039,-.018,.023],[.198,.023,-.027,-.001],[.217,.012,-.049,-.021],[.222,0,-.056,-.056]],
      0x322739,{n:11,back:0x524b68,belly:dark});
    else contour(m,[[-.04,0,0,0],[0,width,-.02,.047],[.059,width*.79,-.021,.042],
      [.099,width*.602,-.033,.028],[.123,width*.409,-.051,.012],
      [.139,width*.278,-.081,-.014],[.142,0,-.106,-.106]],shadeC,{n:10,belly:dark});
    if(!m.coarse)for(const d of sides)m.ellipsoid(d*width*.827,.016,.034,.009,.006,.013,dark,7,4);
  }else{
    const mid=long?key==='milky_stork'?.041:.027:duck?.012:sun?.004:.027;
    contour(m,[[-.029,0,0,0],[0,width,-.019,mid*1.38],[.263*len,width*.968,-.013,mid],
      [.715*len,(duck?.978:.591)*width,sun?-.059:-.011,sun?-.039:mid*.47],
      [.953*len,width*(duck?.87:.158),sun?-.091:-.012,sun?-.079:0],
      [len,0,sun?-.104:-.009,sun?-.104:-.009]],shadeC,{belly:dark,n:10});
  }
  if(!sun)m.group(0,hook?-.022:-.015,0,0,()=>{
    const tip=hook?.111:len*.966,depth=hook?.037:long?.014:.025;
    contour(m,[[-.026,0,0,0],[0,width*.94,-depth,0],
      [.529*tip,width*.726,-depth,-.001],[.874*tip,width*.425,-depth*.713,0],
      [tip,0,-.006,-.006]],shade(shadeC,.875),{back:dark,n:8});
  },1,(hook?.077:0)+.388*hit);
}

function owlDisc(m,d,head,key){
  const bright=/screech|watchtower/.test(key),wood=key==='spotted_wood_owl';
  m.group(.078*d,-.012,.177,d*.337,()=>{
    // The facial disc is cupped around the eye. Feathers turn back into
    // the skull at the edge instead of projecting beyond it like spikes.
    const line=[[0,.009,head],[.037,.021,0x623121],[.061,.032,0xe8964d],
      [.073,.034,0xffebb8],[.099,.024,pearl],[.119,.005,0xffdfa7],
      [.129,-.02,shade(head,.736)],[.108,-.052,head]];
    sheet(m,(u,v)=>{
      const a=u*6.283185,s=Math.sin(a),c=Math.cos(a);
      const [r,z]=line[Math.round(v*7)];
      const ridge=.004*Math.sin(18*a+v*1.2);
      const w=r+v*ridge;
      return [s*w*(1-.207*Math.max(0,-s*d)),c*w*1.061,z+ridge-.018*(s*d)**2];
    },m.coarse?22:48,7,(u,v)=>shade(line[Math.round(v*7)][2],.978+.064*Math.cos(113.097*u+v)));
    if(key==='strawcap_owl'&&d<0){
      m.curve([[-.058,.004,.033,.004,dark],[-.005,.032,.044,.012,dark],[.059,-.011,.033,.003,dark]],7);
    }else{
      const r=key==='rainbarrel_owlet'?.063:bright?.044:.051;
      m.ellipsoid(0,.004,.02,r*1.182,r*1.25,.022,shade(head,.448),14,8);
      iris(m,0,.007,.032,r,wood?0x784132:0xd4922b,0xfff9e7,.978);
    }
    if(!bright)cheek(m,.047*d,-.066,.026,wood?.035:.041);
    m.curve([[-.067*d,.056,.03,.002,head],[-.018*d,.076,.035,.009,head],
      [.024*d,.084,.028,.012,head],[.094*d,bright?.131:.063,-.004,.001,head]],7);
  });
}

export function avian(m,p) {
  const {key,t,hit,step}=p;
  if(key==='batik_sunbird')return batikSunbird(m,p);
  if(key==='asian_koel')return koel(m,p);
  const owl=/_owl|owlet|screech/.test(key),long=/stork|heron|crane|cassowary/.test(key);
  const fan=/peafowl|argus/.test(key),swift=/tern|petrel|eagle|kite|sunbird|firebird|garuda/.test(key);
  const domestic=key==='phoenix_chick'||key==='red_junglefowl';
  const hen=/junglefowl|phoenix|firebird|garuda/.test(key);
  const sun=key.includes('sunbird'),eagle=/eagle|garuda|kite/.test(key);
  const cassowary=key.includes("cassowary");
  const tuft=hen&&key!=='red_junglefowl'||fan||owl||cassowary;
  const color=p.art==='galecrest_tern'?[0x5666aa,0x9280d1,0xffecd9,0x9dabe3,0x219fbe,0xd47434]:feathers[key];
  const snow=/heron|stork|eagle|tern/.test(key);
  const mantle=color?color[0]:key==='great_argus'?0xac5630:key==='sentosa_peafowl'?0x1574af:
    key==='phoenix_chick'?0xf47a2b:key==='javan_myna'?0x4b425d:p.c;
  const head=color?color[1]:owl?shade(mantle,1.126):snow?0xfff3de:cassowary?0x308cd7:mantle;
  const belly=p.belly??color?.[2]??(sun?gold:fan?shade(mantle,1.31):pearl);
  const wing=p.plume??color?.[3]??(snow?0x475176:fan?0x148275:shade(mantle,.74));
  const form=carriage(p,plumageForm(p),swift);
  const h=(long?.528:swift?.561:owl?.334:.357)*form.h+Math.abs(step)*.046-.042*hit+(swift?.084*Math.sin(t*6):0);
  const reach=.134*hit;
  const stretch=p.windup?.058:0;
  const tip=color?color[4]:hen||fan?gold:snow?0x8ebef4:shade(wing,1.55);
  const width=(owl?.211:long?.179:swift?.164:.184)*form.w;
  const depth=(swift?.152:owl?.223:.184)*form.d,tail=long?.458:swift?.494:.394;
  if(fan)display(m,p,h,form,plume);
  else if(domestic)streamers(m,p,form,h);
  else if(!train(m,p,form,h,wing,tip)&&!tailFan(m,p,h))for(let j=-3;j<=3;j++){
    const c=hen?0xd3412a:wing;
    const fork=/kite|tern/.test(key);
    const reach=fork?.342+.079*Math.abs(j):(swift?.552:.447)-.022*Math.abs(j);
    quill(m,j*.019,h+.002,-.172,.049,form.tail*reach,
      hen?.183:swift?.029:-.094,j*.036*form.splay,c,tip);
  }
  const body=contour(m,[[-tail,0,h+.016,h+.016],[-.315,width*.549,h-.071,h+.096],
    [-.22,width*.751,h-.124,h+.127],[-.092,width*.921,h-depth*.913,h+depth*.843],
    [.028,width,h-depth,h+depth],[.139,width*.912,h-depth*.909,h+depth*.988],
    [.233,width*.644,h-depth*.612,h+depth*.857],[.298,0,h+.045,h+.045]],
    mantle,{n:16,back:shade(mantle,.914),belly,bib:owl?.165:swift?-.002:-.217});
  if(cassowary)flightless(m,p,body,form,mantle,wing);
  if(!m.coarse)for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
    const crest=i===4?shade(mantle,1.067):mantle;
    plate(m,body,-.254+.091*i,(j+.41*(i%2))*.42,.075,.247,crest,.013);
  }
  if(owl&&m.coarse!==2&&!throat(m,key,body)){
    // Staggered bars cross the soft breast. Surface coordinates keep
    // the feather borders attached as the chest tips into a dive.
    for(let i=0;i<(m.coarse?3:4);i++){
      const z=[.279,.26,.239,.186][i],arc=1.638-i*.173;
      const path=[];
      for(let j=-14;j<=14;j++){
        const f=j/14,scallop=.5+.5*Math.cos(Math.PI*3*f+.47*i);
        const y=z-(.096+.012*i)*f*f;
        const slope=y<.23?1.92:1;
        path.push([y-.0051*scallop*slope,Math.PI+arc*f,
          (.0039+.0012*i)*slope*(1-.726*f**6)]);
      }
      marking(m,body,path,shade(wing,1.244));
    }
  }
  if(domestic)hackles(m,p,form,h);
  collar(m,p,h,body,mantle,tip);
  if(key==='kingcup_sunbird')for(const d of sides){
    for(let j=0;j<3;j++){
      const tint=belly;
      rosette(m,body,.167+j*.034,d*.932+d*j*.231,.021,.173,tint);
    }
  }
  for (const d of sides) {
    const stride=d*step;
    const reed=key==='reedpipe_owl';
    const perch=reed||key==='crimson_sunbird'||key==='chinaberry_finch';
    const stepUp=d===form.side?form.lift:0;
    const foot=perch?h-(reed?.229:.21):.049+Math.max(0,stride)*.121+stepUp;
    const z=perch?.064:.022+stride*.106+form.step*d+stepUp*.858;
    const leg=color?color[5]:long&&!eagle?0xd25e58:gold;
    if(swift&&!perch){
      // Fold the tarsus against the body in flight. The claws uncurl on attack.
      const x=d*.068,claw=-.186+.178*hit;
      m.curve([[x,h-.059,.011,.04,belly],[x,h-.127,-.057,.027,leg],
        [x,h-.149-.058*hit,claw,.021,leg]],7);
      for(let j=-1;j<=1;j++){
        if(j===0&&m.coarse)continue;
        const a=x+.021*j,y=h-.149-.058*hit;
        m.curve([[x,y,claw,.012,leg],[a,y-.012,claw+.036,.011,leg],
          [a,y-.032,claw+.051,.007,dark],[a,y-.042,claw+.04,.001,dark]],5);
      }
      continue;
    }
    if(owl){
      const knee=(h+foot)*.5;
      m.curve([[.087*d,h-.106,.011,.052,belly],[.112*d,knee,-.041,.055,belly],
        [.101*d,knee*.56+foot*.44,(z-.041)*.5,.034,shade(belly,.941)],
        [.094*d,foot+.029,z,.021,shade(belly,.712)]],9);
      if(!m.coarse)for(const a of sides){
        m.curve([[.112*d+.029*a,knee+.039,-.009,.028,belly],
          [.11*d+.045*a,knee-.017,-.008,.015,belly],
          [.105*d+.049*a,knee-.043,-.019,.001,shade(belly,.779)]],6);
      }
    }
    if(cassowary){
      m.curve([[d*.102,h-.097,-.017,.075,mantle],[d*.106,h*.553,-.034,.069,wing],
        [d*.102,h*.431,-.048,.043,leg],[d*.094,foot+.029,z,.026,leg]],9);
    }
    if(!m.coarse||perch){
      talons(m,d,h,foot,z,leg,perch);
      continue;
    }
    m.rod(.094*d,h-.095,-.012,.094*d,foot,z,.027,leg,6);
    for (const n of sides) m.rod(.094*d,foot,z,.094*d+.031*n,foot-.014,z+.098,.026,leg,5);
  }
  if(owl){
    owlWings(m,p,h,wing,tip,form);
    if(key==='reedpipe_owl')flute(m,h-.253);
  }else wingSet(m,p,h,swift,wing,tip,form);
  if(key==='crimson_sunbird'||key==='chinaberry_finch'){
    m.group(0,h-.229,.094,0,()=>{
      m.rod(-.201,0,0,.198,.013,0,.018,0x7f5624,6);
      leaf(m,.039,0,0,1.23,.211,0x70ad27,.266);
      if(sun)blossom(m,-.094,.01,.056,.104,0xf25877,gold);
      else for(let i=0;i<3;i++)bead(m,-.082-.044*i,.022,.016,.048,i===1?gold:0xe4452b);
    });
  }
  const height=h+(long?.472:fan?.38:owl?.241:swift?.096:.204)*form.neck+stretch+form.rise-hit*(long?.218:.096);
  const z=(owl?.134:fan?.198:long?.298:swift?.312:.241)+reach+form.reach;
  const neck=key==='great_argus'?0x993d2a:head;
  if(long)waderNeck(m,p,form,h,height,z,mantle,neck);
  else if(fan){
    const a=.076;
    m.curve([[0,h-.028,.087,.104,mantle],[0,h+.106,.171,.108,neck],
      [0,h+.23-.076*hit,.186,a,neck],[0,height-.131,z-.136,a*.811,neck],
      [0,height-.026,z-.057,a,neck],[0,height,z,.065,neck]],11);

  }else m.curve([[0,h,.139,.094,mantle],[0,height-.071,z-.081,.127,neck],
    [0,height,z,.094,neck]],10);
  const r=owl?.212:long?.108:fan?.114:eagle?.127:sun?.126:.143;
  m.group(0,height,z,form.turn+.062*Math.sin(t*2.358),()=>{
    const skull=contour(m,[[-1.19*r,0,0,0],[-.932*r,.629*r,-r*.539,r*.633],
      [-.479*r,.931*r,-r*.841,r*.867],[0,r,-.852*r,.931*r],
      [.461*r,.888*r,-.753*r,.831*r],[.819*r,.602*r,-.566*r,.569*r],
      [r,0,0,0]],head,{n:16,belly:eagle?pearl:shade(head,.906)});
    if(long)waderCrown(m,p,form,skull);
    else if(owl)earFans(m,p,form,head);
    else if(domestic)crownFlames(m,p,form);
    else if(!loftBill(m,key,form,skull,head,tip))nape(m,p,r,head,tip);
    for(const d of sides){
      if(owl){
        owlDisc(m,d,head,key);
        if(key==='spotted_wood_owl')for(let j=0;j<5;j++){
          rosette(m,skull,.064-.023*(j%2),d*(.184+.319*j),.017,.091,pearl);
          if(!m.coarse)rosette(m,skull,-.046,d*(.313+.333*j),.014,.079,pearl);
          if(!m.coarse)rosette(m,skull,-.132,d*(.142+.342*j),.014,.093,pearl);
        }
        continue;
      }
      const radius=long?.018:eagle?.022:sun?.026:.024;
      const [x,y,w]=skull(.656*r,d*1.409,-.002);
      m.group(x,y,w,d*.934,()=>{
        m.ellipsoid(0,0,-.005,radius*1.492,radius*1.178,.013,
          snow||fan?0xc68f48:shade(head,.575),9,6);
        iris(m,0,0,.001,radius,eagle?0xdf9c29:sun?0x421749:0x96512f,0xfffef0,.969);
        if(eagle||hen)m.curve([[-.041*d,.003,.002,.002,obsidian],
          [-.007*d,.022,.009,.008,obsidian],[.047*d,.04,-.009,.002,obsidian]],6);
      });
      if(!m.coarse)for(let i=0;i<3;i++){
        const tint=eagle?0xe9e3d1:head;
        quill(m,d*r*.639,.038-i*.042,.002,.036,r*1.424,-.076-i*.017,
          d*.031,tint,shade(tint,.874),d*-1.11);
      }
    }
    if(fan){
      const bronze=key==='great_argus',tuft=bronze?0x603024:0x125ebf;
      for(const d of sides){
        m.curve([[d*.061,.046,.066,.014,pearl],[d*.099,.053,.019,.019,pearl],
          [d*.138,.061,-.078,.002,tuft]],6);
        if(bronze)m.curve([[.059*d,-.014,.063,.019,0xd83e32],[.084*d,-.06,.034,.032,0xcf302c],
          [.086*d,-.106,-.001,.021,0xef5934],[.103*d,-.11,-.024,.002,0xb3331e]],7);
      }
      for(let i=-2;i<=2;i++){
        const x=.043*i,j=Math.abs(i),z=bronze?-.223+.024*j:-.157+.012*j;
        const y=bronze?.216-j*.035:.246-j*.019;
        const start=[x*.21,r*.801,0],end=[x,y,z];
        const mid=[x*.812,y*.878,z*.674];
        if(!bronze)m.rod(...start,...mid,.006,dark,5);
        vaneTip(m,bronze?start:mid,bronze?mid:[x,y-.011,z+.026],end,
          [.027,-i*.006,.006],bronze?0xa56c47:0x45baca,tuft,[0,.69,.86]);
      }
    }
    if(!domestic)m.group(0,0,0,0,()=>headMark(m,key),owl?.86:r/.206);
    if(p.art==='galecrest_tern'||key==='garuda_fledgling')for(let j=-1;j<=1;j++){
      quill(m,j*.031,r*.721,.011,.042,.24,.078,j*.047,head,tip);
    }
    m.group(0,-.012,r*(owl?1.001:.808),0,()=>{
      bill(m,key,long&&!cassowary,sun,eagle,owl,hit);
      offering(m,key,form);
    },(owl?.78:1)*form.bill);
    if(tuft&&!owl&&!fan&&!cassowary&&!domestic)for(let i=-1;i<=1;i++){
      const end=[i*.062,r*(fan?1.92:1.362),-.087-i*.029];
      m.rod(0,r*.747,0,...end,fan?.006:.019,fan?dark:0xeb4930,6);
      bead(m,...end,.022,fan?tip:gold);
    }
  },1,hit*.222+form.nod,.051*Math.sin(t*3.274));
}
