import {vaneTip} from '../creatures/vanes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {sides,shade,dark,gold,pearl} from '../creatures/shapes.js';

const steel=0x8696ae,brass=0xa55826,reed=0x86ad41;
function stud(m,x,y,z,d,r){
  m.group(x,y,z,d*.743,()=>{
    m.frustum(0,0,0,r,r*.86,r*.826,steel,6);
    m.frustum(0,r*.46,0,r*.48,r*.52,r*.322,gold,7);
  },1,1.04);
}
function rivets(m,c){
  for(const d of sides){
    m.group(.284*d,.298,0,-d*.14,()=>{
      m.block(0,0,0,.195,.204,.328,shade(c,1.071),.042);
      for(let i=-1;i<=1;i++){
        m.frustum(.021*d,.129,-i*.11,.05,.05,.073,brass,6);
        m.frustum(.021*d,.174,-i*.11,.062,.059,.029,steel,6);
        stud(m,d*.019,.012,i*.063+.106,d,.037);
      }
      m.rod(0,-.036,.181,0,.039,.181,.018,steel,7);
    },1,-.144,-d*.423);
  }
  m.curve([[-.21,.292,-.131,.046,dark],[-.151,.559,-.164,.049,steel],
    [.104,.566,-.133,.049,steel],[.191,.307,-.133,.038,dark]],7);
}
function sunburst(m){
  m.group(0,.381,-.04,0,()=>{
    m.ellipsoid(0,0,0,.188,.176,.167,0xfabb18,14,8);
    for(let j=0;j<11;j++){
      const a=j*.5712;
      m.group(0,0,0,0,()=>{
        m.sweep([[0,.144,0,.063,0xe6771d],[0,.209,0,.051,0xf1ae29],
          [.071,j%2?.311:.272,-.063,.002,0xfff398]],6,false);
      },1,0,a);
    }
    loop(m,0,0,.112,.148,.152,.016,0xffea61,18);
  },1,-.29);
}
function sherds(m){
  for(let i=-2;i<=2;i++){
    const x=.117*i,h=.351-.031*i*i;
    m.group(x,h+.016,-.036,0,()=>{
      m.block(0,.002,0,.142,.142,.054,0xffe9ac,.006);
      m.block(0,.002,.021,.121,.119,.046,0x224f9c,.006);
      for(let j=0;j<4;j++)m.group(0,0,.043,0,()=>{
        m.ellipsoid(0,.027,0,.011,.027,.008,pearl,7,4);
      },1,0,1.571*j);
      bead(m,0,0,.049,.017,gold);
    },1.38,-.286,.771-.274*i);
  }
}
function whorl(m,d){
  const path=[];
  for(let i=0;i<=12;i++){
    const a=-1.8+.535*i,r=.169-.009*i;
    path.push([(.29+r*Math.cos(a))*d,.216+r*Math.sin(a),.067+i*.011,.063-.004*i,
      i<3?0x2c8b95:i<8?0x8ddada:pearl]);
  }
  m.curve(path,8);
  for(let i=0;i<2;i++)bead(m,d*(.336+i*.051),.419-.041*i,.128,.026-i*.006,pearl);
}
function reedFrond(m,c,d){
  for(let i=0;i<3;i++){
    const start=[.133*d,.161,-.104],end=[(.408-.095*i)*d,.214+.096*i,-.28];
    vaneTip(m,start,[.188*d,.336,-.172],end,[d*.066,.069,.012],reed,c);
    m.curve([[...start,.017,0x364132],[.188*d,.351,-.148,.013,0xb2c55b],[...end,.003,0x5f7830]],6);
  }
}
function gunwale(m,d){
  const rail=[];
  for(let i=-4;i<=4;i++){
    const u=i/4,x=d*.198*(1-.881*u*u),y=.306+.184*u*u,z=-.149+u*.347;
    rail.push([x,y,z,.018,i%2?brass:gold]);
    if(i===4)continue;
    const w=u+.25,next=[d*.198*(1-.881*w*w),.306+.184*w*w,-.149+w*.347];
    m.quad([x,y,z],next,[.012*d,next[1]-.133,next[2]],[.012*d,y-.133,z],i%2?0x874524:0xb56927);
  }
  m.curve(rail,7);
  for(let i=-1;i<=1;i++)m.rod(0,.31,-.146+i*.12,d*.15,.31,-.146+i*.12,.021,brass,7);
}
function seaWall(m,d){
  m.rod(d*.235,.116,-.127,d*.235,.476,-.127,.05,0x794132,8);
  m.frustum(.235*d,.236,-.127,.044,.051,.253,0x835436,8);
  m.frustum(.235*d,.475,-.127,.057,.051,.031,0xc28d57,8);
  for(let i=0;i<3;i++)m.frustum(.235*d,.434-.034*i,-.127,.051,.052,.024,i%2?pearl:0xfa9928,9);
  for(let i=0;i<2;i++)m.rod(.231*d,.413-.073*i,-.127,0,.413-.073*i,-.127,.029,0x6a3a21,6);
}
function winch(m,d){
  m.group(-.221,.236,.066*d,0,()=>{
    m.rod(0,0,-.084,0,0,.084,.128,brass,13);
    for(let i=0;i<9;i++)m.group(0,0,0,0,()=>m.box(0,.125,0,.063,.052,.149,gold),1,0,.698*i);
    loop(m,0,0,d*.085,.091,.091,.016,dark,16);
    m.rod(0,0,0,0,0,.103*d,.047,steel,7);
  });
}

export function shield(m,p,c){
  const {stock=p.key}=p.form||{};
  if(stock==='rivet_claw')rivets(m,c);
  else if(stock==='sunbutton_crab')sunburst(m);
  else if(stock==='tilechip_crab')sherds(m);
  else for(const d of sides){
    if(stock==='coconut_crab')reedFrond(m,c,d);
    if(stock==='seafoam_box_crab')whorl(m,d);
    if(stock==='sampan_fiddler')gunwale(m,d);
    if(stock==='id_pier_fiddler')seaWall(m,d);
    if(stock==='brassclaw')winch(m,d);
  }
}

// Young soft shells have short paddle-like swimming legs. Adult spurs
// grow from the posterolateral margin and not the moving shoulder.
export function spurs(m,p,c,k){
  const {stock,stage,habitat,reach=1}=p.form||{};
  if(!stage&&!habitat)return;
  const mature=stage==='elder'||stage==='ancient',heavy=stage==='dire';
  const shore=stock==='kelong_crab'||stock==='hermit_crab'||stock==='coconut_crab';
  for(const d of sides){
    const at=[.213*d,.097,-.197];
    if(stock==='giant_crab'&&(mature||heavy||stage==='wild')){
      const span=stage==='wild'?.188:mature?.259:.277;
      for(let j=0;j<(heavy?4:2);j++){
        const a=j*.084,x=d*(.21-.018*j),z=.036-a;
        m.sweep([[x,.1,z,.067,c],[x+d*.07,.239-.021*j,z-.021,.051,c],
          [x+d*.142,.198+span-.051*j,z-.14,.003,k]],7,false);
      }
    }
    if(stock==='mud_crab'&&habitat){
      const h=stage==='young'?.219:stage==='dire'?.338:.289;
      for(let i=0;i<3;i++){
        const x=d*(.107+.061*i),z=-.084-.048*i;
        m.lathe([[.084,0,0,c,z,0,x],[.124,.087,.076,c,z,0,x],
          [h-.077,.074,.062,k,z,0,x],[h-.022*i,.043,.043,c,z-.026,0,x+.061*d],
          [h+.021-.022*i,0,0,k,z-.035,0,x+.062*d]],6,false);
      }
    }
    if(stage==='young'||habitat){
      for(let j=0;j<(habitat?3:1);j++){
        const high=habitat==='pale'?.273:habitat==='dusky'?.174:.113;
        const x=d*(.473+.051*j);
        vaneTip(m,at,[d*.326,.144,-.235-.043*j],[x,high-.011*j,-.28-j*.127],
          [d*.071,.011,.073],k,c,[0,1,0]);
      }
    }
    if(mature&&shore){
      for(let i=0;i<(stage==='elder'?2:3);i++){
        const x=(.263-.046*i)*d;
        m.group(x,.194,-.135-.04*i,0,()=>{
          m.lathe([[-.075,0,0,c],[.026,.072,.073,0xfad7b2],[.123,.048,.046,pearl],
            [.139,.044,.044,k],[.134,.03,.031,brass],[.099,0,0,dark]],7,false);
        },.864+i*.192,-i*.269,-d*(.071+.249*i));
      }
    }else if(!stage||stage==='young')continue;
    else{
      const n=stage==='feral'?1:stage==='wild'?2:stage==='dire'?4:stage==='ancient'?5:3;
      const rise=stage==='feral'?.161:heavy?.258:mature?.204:.093;
      for(let i=0;i<n;i++){
        const x=d*(.161+i*.043),y=.129-i*.016,z=-.175+i*.068;
        const end=[x+d*(stage==='feral'?.299:.151),y+rise*(1-.112*i)*reach,z-(mature?.134:.077)];
        m.curve([[x,y,z,.073,c],[x+.079*d,y+.093,z-.05,.052,c],
          [end[0]-.034*d,end[1]-.013,end[2],.023,k],[...end,.003,pearl]],7);
      }
    }
  }
}
// Direction of the major chela, extra lift, mass, spread of the elbow
// and roll at rest. At contact the fingers still close on the face of
// the same target. These adjustments apply to the shell's own growth.
const presentation={
  feral_mud_crab:               [1,.268,.234,.105,.513],
  feral_giant_crab:             [-1,.096,.128,.047,-.317],
  giant_crab:                  [-1,.197,.183,.108,-.182],
  mud_crab:                    [1,.112,.228,.168,.68],
  elder_giant_crab:             [-1,.039,.174,.108,.357],
  wildform_elder_giant_crab:    [1,.053,-.114,-.128,-.797],
  wildform_dire_giant_crab:     [-1,.302,.192,.151,.719],
  dire_mud_crab:                [1,.036,.211,.13,.987],
  elder_mud_crab:               [1,-.079,.088,-.047,-.601],
  ancient_fiddler_crab:         [1,-.017,.098,.17,-.85],
  elder_fiddler_crab:           [1,.063,-.094,-.063,.304],
  wildform_ancient_kelong_crab: [-1,.253,.299,.089,-1.014],
  ancient_kelong_crab:          [1,-.017,.129,.116,.316],
  ancient_ghost_crab:           [1,.176,-.09,.023,-.421],
  wildform_ancient_ghost_crab:  [-1,.262,.336,.116,.748],
  elder_ghost_crab:             [1,-.082,.132,.118,-.684],
  wildform_elder_ghost_crab:    [-1,.117,.077,-.051,.216],
  ancient_coconut_crab:         [1,.072,.242,.113,-.184],
  wildform_ancient_coconut_crab:[-1,.224,.383,.007,.138],
  elder_coconut_crab:           [1,-.019,.276,.176,-.681],
  wildform_elder_coconut_crab:  [1,.187,.362,.074,.372],
};
export function prongs(form,d){
  const {stage,habitat}=form||{};
  if(!stage&&!habitat&&!presentation[form?.id])return [0,0,0,0];
  const h=stage==='young'?.024:stage==='wild'?.109:stage==='feral'?.061:stage==='elder'?.131:
    stage==='ancient'?.206:stage==='dire'?.18:.019;
  const s=(habitat==='dusky'?-1:1)*d;
  const flex=presentation[form?.id];
  const lift=(s>0?1:-.42)*h+(habitat?.083:0);
  if(flex){
    const [side,up,mass,reach,yaw]=flex;
    return side===d?[lift+up,mass,reach,yaw]:[lift*.554+.022,.044,reach*.311,-.285*yaw];
  }
  return [lift,
    (stage==='elder'||stage==='dire'?.166:stage==='wild'?.064:stage==='young'?-.129:.026)*s+(habitat?.073:0),0,0];
}
