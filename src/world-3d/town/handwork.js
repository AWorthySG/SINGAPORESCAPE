// Small implements and the actions that identify their owners. Model
// space is shared with the hands so nothing drifts when the body turns.
import {badge,bead,brass,gleam,gold,ink,leather,loop,pearl,rigid,sides,silver,steel} from '../../preview-3d/models/figure.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {cargo} from './cargo.js';
import {tool} from './tools.js';

function palmFan(m){
  surface(m,finish.cane,()=>{
    m.rod(0,-.088,0,0,.294,0,.021,leather,7);
    const at=(u,v)=>{
      const w=(u-.5)*2,h=(v-.5)*2;
      return [.179*w*Math.sqrt(1-h*h*.489),.311+.171*h*Math.sqrt(1-w*w*.496),.029-.022*w*w+.007*Math.sin(23*u)];
    };
    sheet(m,at,12,12,(u,v)=>(Math.round(u*12)+Math.round(v*12))%2?0xf9bb53:0xd79430);
    for(let j=0;j<=8;j++){
      const c=j===0||j===8?leather:0xbc7135;
      piping(m,u=>at(u,j/8),12,.006,c,4);
      piping(m,v=>at(j/8,v),12,.006,c,4);
    }
  });
}
function book(m,colour){
  m.block(0,.086,0,.214,.292,.079,colour,.011);
  m.block(.011,.085,0,.198,.261,.069,pearl,.011);
  m.block(0,.089,.044,.214,.279,.021,colour,.007);
  for(let j=0;j<3;j++)m.rod(-.062,.17-.039*j,.057,.058,.17-.039*j,.057,.005,gleam,4);
  m.rod(.058,.215,.053,.058,-.074,.053,.011,0xd62a3e,4);
}
function floatLine(m) {
  m.curve([[0,-.012,0,.009,0xd0996a],[-.039,-.12,0,.009],[.013,-.227,0,.009]],6);
  m.lathe([[-.493,.014,.014,ink],[-.453,.014,.014,leather],[-.431,.036,.036,brass],
    [-.366,.059,.059,0xd53138],[-.314,.061,.061,pearl],[-.276,.059,.059,0xe43c32],
    [-.256,.044,.044,leather],[-.241,.031,.031,gold],[-.219,.016,.016,brass]],12,true);
}
export function meal(m){
  m.curve([[-.094,.088,0,.023,0x7b4d28],[.003,.034,0,.025],[.061,-.061,0,.013]],6);
  m.group(0,-.148,0,0,()=>{
    m.block(0,0,0,.259,.166,.171,0xd39249,.031);
    m.block(0,.016,0,.262,.029,.173,0x8b542d,.007);
    for(const d of sides)m.rod(.119*d,.067,.086,0,-.018,.088,.012,pearl,5);
    m.block(0,0,.091,.045,.152,.012,0x618636,.006);
  });
}
function chisel(m){
  m.frustum(0,.044,0,.025,.031,.239,brass,8);
  m.frustum(0,.151,0,.036,.036,.043,steel,7);
  m.rod(0,.161,0,0,.349,0,.017,silver,7);
  m.block(0,.354,0,.078,.074,.025,steel,.011);
}
function pencil(m){
  m.frustum(0,.061,0,.018,.018,.243,gold,7);
  m.frustum(0,.196,0,.019,.007,.044,0xffd395,7);
  m.frustum(0,.224,0,.007,.003,.018,ink,6);
  m.frustum(0,-.067,0,.017,.018,.039,0xdb6251,8);
}
function dustBrush(m){
  m.frustum(0,.04,0,.019,.024,.256,leather,7);
  m.frustum(0,.169,0,.024,.03,.049,steel,7);
  for(let j=-2;j<=2;j++)m.rod(j*.009,.197,0,j*.021,.271,.011,.014,j===1?gleam:0xc48741,6);
}

function heldFlask(m){
  surface(m,finish.glaze,()=>{
    m.lathe([[-.118,.061,.061,0x31546e],[-.109,.097,.097,0x46788c],[-.054,.117,.117,0x4770ac],
      [.012,.129,.129,0x73bbda],[.094,.104,.104,0x267a9f],[.13,.041,.041,pearl],
      [.168,.043,.043,steel],[.179,.052,.052,pearl],[.182,.034,.034,0x144168]],16,true);
    m.frustum(0,.203,0,.037,.044,.047,brass,9);
    badge(m,0,-.006,.123,.054,gleam);
    m.ellipsoid(-.058,.046,.111,.017,.023,.01,pearl,7,4);
  });
}
const offhand={
  fletcher:'arrow',museum_curator:'teacup',rq_madam_tan:'remedy',rq_mei_ling:'book',
  rq_wei_jie:'note',rq_lin:'book',town_temasek_farah:'book',town_kampong_hana:'pins',town_kampong_rahim:'case',
  town_kampong_rani:'paper',town_ubin_kenny:'spanner',town_punggol_samir:'note',town_rift_linette:'book',
  town_transit_arun:'case',town_changi_dev:'tides',town_changi_noreen:'shuttle',
  town_changi_jasmine:'bag',town_kampong_faris:'labels',town_ubin_lina:'float',town_changi_suresh:'fan',
  town_transit_mala:'pencil',town_rift_idris:'chisel',town_kranji_iman:'brush',town_rift_esme:'book'
};
export function carriesExtra(id){return offhand[id];}
export function extraHand(m,s,at,p,d){
  const item=offhand[s.id];
  if(!item)return;
  const swish=Math.sin(p.t*(item==='fan'?6.711:2.463));
  const h=item==='fan'?.053:.018;
  const roll=item==='fan'?-.24+.18*swish:item==='pencil'?-.65:item==='float'?.233:0;
  const shake=item==='float'?.181*Math.sin(p.t*3.617):0;
  at[1]+=swish*h+.028;
  if(['float','tides','spanner','bag','book','case'].includes(item))at[1]+=.107;
  if(item==='fan')at[0]=d*.574;
  if(item==='float'||item==='pencil'||item==='book')at[0]*=1.183;
  m.group(...at,-.091*d,()=>rigid(m,'town/free/'+s.id,b=>{
    switch(item){
      case 'teacup':
        b.lathe([[.023,.027,.027,0x284285],[.051,.084,.084,pearl],[.094,.116,.116,0x366493],
          [.156,.136,.136,pearl],[.173,.141,.141,0x375191],[.184,.129,.129,pearl],[.172,.112,.112,0x6e341e],[.169,0,0]],15,true);
        loop(b,-.135,.107,0,.054,.047,.011,pearl,11);
        badge(b,0,.113,.126,.043,0x294b76);
        break;
      case 'bag':tool(b,s);break;
      case 'note':case 'tides':case 'book':book(b,item==='tides'?0x20617a:s.trim);break;
      case 'pencil':pencil(b);break;
      case 'fan':palmFan(b);break;
      case 'arrow':
        b.rod(0,-.183,0,0,.401,0,.013,brass,6);
        b.frustum(0,.462,0,.062,.001,.14,steel,4);
        for(const f of sides)b.ellipsoid(.025*f,-.138,0,.031,.076,.013,0xcf311c,7,4);
        break;
      case 'float':floatLine(b);break;
      case 'case':
        loop(b,0,-.055,0,.077,.07,.013,ink,10);
        b.block(0,-.208,0,.33,.215,.128,s.id==='town_kampong_rahim'?0xda2d29:0x774721,.022);
        b.block(0,-.182,.06,.33,.039,.034,leather,.011);
        b.block(0,-.18,.079,.058,.069,.019,silver,.007);
        break;
      case 'pins':
        b.ellipsoid(0,.078,0,.125,.074,.115,0xdd2146,13,7);
        for(let j=-2;j<=2;j++){
          b.rod(.028*j,.108,0,.041*j,.221,0,.006,steel,5);
          bead(b,.041*j,.222,0,.019,j%2?gold:pearl);
        }
        break;
      case 'spanner':tool(b,{id:'spanner',trade:'wrench'});break;
      case 'shuttle':case 'chisel':chisel(b);break;
      case 'paper':
        b.frustum(0,-.091,0,.077,.077,.372,0xffd980,14);
        for(let j=-1;j<=1;j++)b.frustum(0,-.129+.101*j,0,.086,.086,.023,0xed7048,13);
        break;
      case 'labels':
        b.frustum(0,.059,0,.077,.091,.166,silver,12);
        for(const x of [-.053,0,.055]){
          b.rod(x,.087,0,x*1.27,.221,0,.011,leather,5);
          b.box(x*1.27,.215,0,.06,.061,.026,pearl);
        }
        break;
      case 'brush':dustBrush(b);break;
      case 'remedy':heldFlask(b);break;
    }
  },m.coarse),1,.097*swish,roll+shake);
}

export function craftPose(m,s,arm,p){
  const {id}=s;
  const work=Math.sin(p.t*3.65),breathe=Math.sin(p.t*2.91)*.019;
  if(id==='town_marina_imran'){
    const left=[.266,.534+breathe,.638];
    const along=.409+.139*work,spin=-1.877,pitch=-1.003,yaw=-.679;
    // Local +X is perpendicular to the strings. Place the horsehair on
    // the bridge and slide it on that axis. Derive the right grip from
    // the same transform, including the inclination of the violin.
    const point=(x,y,z)=>{
      const u=x*Math.cos(spin)-y*Math.sin(spin),v=y*Math.cos(spin)+x*Math.sin(spin);
      const w=v*Math.sin(pitch)+z*Math.cos(pitch);
      return [left[0]+u*Math.cos(yaw)+w*Math.sin(yaw),left[1]+v*Math.cos(pitch)-z*Math.sin(pitch),
        left[2]+w*Math.cos(yaw)-u*Math.sin(yaw)];
    };
    arm(1,left);arm(-1,point(along,-.239,.141));
    m.group(...left,yaw,()=>{
      m.group(0,0,0,0,()=>rigid(m,'prop/'+id,b=>tool(b,s)),1.319);
      m.rod(along+.087,-.239,.139,along-.715,-.239,.139,.012,leather,6);
      m.rod(along+.051,-.239,.102,along-.71,-.239,.102,.006,pearl,6);
      for(const x of [along+.021,along-.71])m.rod(x,-.239,.097,x,-.239,.148,.013,brass,6);
    },1,pitch,spin);
  }else if(id==='town_temasek_ming'){
    const center=[0,.57+breathe,.552];
    for(const d of sides)arm(d,[d*.171,center[1]-.027,center[2]]);
    m.group(...center,.617*work,()=>rigid(m,'load/'+id,g=>cargo(g,s)));
  }else if(id==='town_marina_celia'){
    const center=[.102,.563,.576],hand=[-.135+.174*Math.sin(p.t*2.61),.563+.026*work,.698];
    arm(1,[.357,.561,.534]);arm(-1,hand);
    m.group(...center,0,()=>rigid(m,'load/'+id,g=>cargo(g,s)),1.184);
    m.rod(...hand,hand[0]+.101,hand[1],.631,.019,pearl,7);
  }else if(id==='town_ubin_siew'){
    const hand=[.419,.72+.013*work,.329],free=[-.406,.626+breathe,.361];
    arm(1,hand);arm(-1,free);
    m.group(...hand,.09,()=>rigid(m,'siew/flask',heldFlask),1.147);
    sheet(m,(u,v)=>[-.544+u*.264,free[1]+.071-.444*v+.023*(u-.5),free[2]+.076-.021*v+.031*Math.sin(13*u+v)],12,5,
      (u,v)=>v>.714&&v<.884?0xa34886:pearl);
  }else return false;
  return true;
}
