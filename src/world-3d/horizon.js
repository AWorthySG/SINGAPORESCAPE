// Distant silhouettes have a separate depth pass. The playable floor, pick
// rays and map limits all remain local to the active country.
import { Painter, bindMesh } from '../preview-3d/paint.js';
import { Mesh } from '../preview-3d/mesh.js';
import { clamp } from '../preview-3d/camera.js';
import { flyer, cabins, supertree } from './city/bay.js';
import { sands } from './precincts/skyline.js';
import { malaya } from './ports/malaya.js';
import { riau } from './ports/riau.js';
import { CloudBank } from './atmosphere.js';

const tau=Math.PI*2;
const rgb=c=>'rgb('+c.map(n=>Math.round(clamp(n,0,1)*255)).join(',')+')';
const mix=(a,b,f)=>a.map((v,i)=>(1-f)*v+b[i]*f);
const noise=n=>{const k=4294.23*Math.sin(n*11.48+2);return k-Math.floor(k);};

function disk(g,x,y,r,c,glow){
  const a=g.createRadialGradient(x,y,r*.58,x,y,r*4.2);
  a.addColorStop(0,glow);a.addColorStop(1,'transparent');
  g.fillStyle=a;g.fillRect(x-r*4.2,y-r*4.2,r*8.4,r*8.4);
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();
}

function towards(view,bearing,h){
  const x=-Math.sin(bearing),z=-Math.cos(bearing);
  const d=view.forward[0]*x+view.forward[2]*z+view.forward[1]*h;
  if(d<=.1)return null;
  const k=view.focal/d;
  return {x:view.width*.5+k*(x*view.right[0]+z*view.right[2]),
    y:view.height*.5-k*(x*view.up[0]+z*view.up[2]+h*view.up[1])};
}

export function skyPaint(g,scene) {
  const {view,light,game}=scene;
  const {width:w,height:h,focal,pitch:tilt}=view;
  const horizon=h*.5-focal*Math.tan(tilt);
  const {night,mist,wet,clock}=light;
  const dusk=Math.sin(night*Math.PI);
  // The gradient follows the true vanishing line even on portrait displays.
  const start=Math.max(0,horizon-focal*.414);
  const sky=g.createLinearGradient(0,start,0,Math.max(h,start+1));
  const top=mix([.246,.68,.921],[.054,.098,.246],night);
  const air=mix(top,[.362,.491,.589],wet*.48);
  const line=clamp((horizon-start)/h,.01,.84);
  sky.addColorStop(0,rgb(horizon>0?air:mist));
  sky.addColorStop(line*.72,rgb(mix(mist,[1,.579,.371],dusk*.471)));
  sky.addColorStop(line,rgb(mist));
  sky.addColorStop(line+.147,rgb(mix(mist,[.156,.74,.71],.269)));
  sky.addColorStop(1,rgb(mix(mist,[.046,.531,.673],.67)));
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  if(horizon<0||scene.small&&game.lowFx)return;
  if(night>.594){
    g.fillStyle='white';
    for(let i=0;i<192;i++){
      const p=towards(view,noise(i+506)*tau,.024+noise(i+2)*.485);
      if(!p||p.x<0||p.x>w||p.y<0||p.y>horizon)continue;
      g.globalAlpha=(night-.594)*(1.5+.479*Math.cos(clock*1.512+i))*(1-wet*.79);
      const r=i%7===0?1.9:1.32;
      g.fillRect(p.x,p.y,r,r);
    }
    g.globalAlpha=1;
  }
  const {moon,sunRay:[x,y,z]}=light;
  const body=towards(view,Math.atan2(-x,-z),y/Math.hypot(x,z));
  if(body&&body.x>-96&&body.x<w+96&&body.y>-80) {
    g.globalAlpha=(1-.739*wet)*clamp(y*24,0,1);
    disk(g,body.x,body.y,Math.max(11,focal*.033),moon?'#fffadc':'#fff9cc',
      moon?'rgba(210,236,255,.55)':'rgba(255,203,111,.71)');
    g.globalAlpha=1;
  }
}

function headland(m,k,wet,far) {
  const hue=far?0x869eb7:0x548f92;
  const r=3.33+noise(k)*4.62,h=(far?2:1)+4.16*noise(k+20);
  m.ellipsoid(0,-1.63,0,r,h,r*.421,hue,10,5);
  if(wet&&k%4===1) {
    m.frustum(0,.539,0,5.13,.31,h*1.534,0x649492,12);
    m.frustum(0,h*.729,0,1.106,.328,1.022,0x79899c,12);
  }
}
function lowRise(m,k,town,night) {
  const h=(town?3.612:1.263)+noise(17*k)*(town?4.891:2.193);
  const w=1.619+.57*noise(k-92);
  const col=[0x7287a1,0x578aab,0x5b8398,0x7f99b5,0x8faeae][k%5];
  m.box(0,h*.5-1,0,w,h,w*.879,col);
  if(k%2)m.box(0,h-1,0,w*.66,h*.187,w*.632,col);
  if(k%3===0)m.frustum(.338,h-.366,0,.037,.022,1.855,col,5);
  for(let j=0;j<5;j++) {
    if(!town&&j>2)break;
    const y=h-.881-j*.66;
    if(y<-.49)break;
    m.box(0,y,w*.442,w*.862,.226,.078,night&&(k*3+j)%4===1?0xffc75f:0x9ac8d0);
  }
}
function cumulus(m,i,time,rain){
  const n=2+i%4;
  const c=rain?0x91a6bf:0xfffbf5;
  for(let j=0;j<n;j++){
    const radius=2.901+noise(i*31+j)*2.55;
    m.ellipsoid((j-(n-1)/2)*3.152,Math.sin(j*1.6+i)*.72,-.29*j,
      radius,radius*(j===1?.571:.321),radius*.561,c,9,5);
  }
  m.ellipsoid(.315*Math.cos(time*.35+i),-.519,.512,3.381+n*1.33,.733,2.11,c,11,4);
}
function skylineTowns(view,world,visit) {
  const towns=world.country?world.towns:[world.station('marina_bay')];
  for(const town of towns) {
    if(!town||!Number.isFinite(town.x)||!Number.isFinite(town.y))continue;
    const dx=town.x-view.x,dz=town.y-view.z,d=Math.hypot(dx,dz);
    // Never duplicate the landmark behind its own foreground mesh.
    if(d<view.radius+3)continue;
    const a=Math.atan2(-dx,-dz);
    if(Math.cos(a-view.angle)<.037)continue;
    const size=Math.min(1,clamp((d-view.radius-3)/12,0,1))*(1.612+351/(d+211));
    visit(town.id,dx*48/d,dz*48/d,a,size);
  }
}

function landmark(m,country,id,time) {
  if(!country){
    sands(m,true);
    m.group(-3.693,0,0,0,()=>{
      flyer(m,true);
      if(time!=null)cabins(m,time);
    },.731);
    for(let i=0;i<3;i++)m.group(2.542+i*.813,0,.513*i,0,()=>supertree(m,true),i%2?.664:.518);
  }else{
    const local=(country==='Malaysia'?malaya:riau)[id];
    const p={town:id,lod:true,role:'centre'};
    if(local?.centre)local.centre[0](m,p);
    if(local?.hall)m.group(-4.404,0,-.264,0,()=>local.hall[0](m,{...p,role:'hall'}),.863);
  }
}

// Reuse the same local geometry while the camera moves. The GPU applies
// each town's current bearing and distance. Only the Flyer cabins and clouds
// need fresh vertices. Keep at most one country's silhouettes on the phone.
class MobileSkyline {
  constructor(gl) {
    this.gl=gl;
    this.models=new Map();
    this.placements=[];
    this.hills=gl.createBuffer();
  }
  prepare(m,view,world,detail) {
    const {models,placements,gl}=this;
    if(this.country!==world.country){
      for(const model of models.values())gl.deleteBuffer(model.buffer);
      models.clear();
      this.country=world.country;
      this.angle=null;
    }
    placements.length=0;
    if(!detail)return;
    skylineTowns(view,world,(id,x,z,a,size)=>{
      let model=models.get(id);
      if(!model){
        m.reset();
        landmark(m,world.country,id,null);
        model={buffer:gl.createBuffer(),count:m.count};
        gl.bindBuffer(gl.ARRAY_BUFFER,model.buffer);
        gl.bufferData(gl.ARRAY_BUFFER,m.buffer,gl.STATIC_DRAW);
        models.set(id,model);
      }
      if(model.count)placements.push({model,x,z,a,size});
    });
  }
  covers(angle,arc,night) {
    return this.angle!=null&&this.night===night&&this.arc>=arc&&
      Math.cos(angle-this.angle)>=Math.cos(Math.min(.22,this.arc-arc));
  }
  retain(m,angle,arc,night) {
    const {gl}=this;
    this.angle=angle;this.arc=arc;this.night=night;this.count=m.count;
    gl.bindBuffer(gl.ARRAY_BUFFER,this.hills);
    gl.bufferData(gl.ARRAY_BUFFER,m.buffer,gl.STATIC_DRAW);
  }
  draw(painter,cam,tint) {
    if(!this.placements.length)return;
    painter.begin(cam,tint);
    for(const {model,x,z,a,size} of this.placements){
      bindMesh(this.gl,model.buffer);
      painter.instance(cam,0,model.count,0,x,-1.61,z,a,size);
    }
  }
}

export class Horizon {
  constructor(gl,shared=null) {
    // The character and equipment portrait views reuse this painter.
    this.painter=shared||new Painter(gl);
    this.stream=gl.createBuffer();
    this.mesh=new Mesh();
    this.mesh.coarse=1;
  }
  draw(scene){
    const {view,gl,game,light}=scene;
    const {angle}=view;
    this.layers=null;
    if(view.pitch>Math.atan(view.height*.5/view.focal)+.188)return;
    this.cloudLight=null;
    if(!scene.compact&&!game.lowFx&&!game.desktopEco&&!game.fxTrim&&!(game.autoRenderStep>=1)&&
      (!scene.small||game.photoMode)&&view.forward[1]+view.up[1]*view.height*.5/view.focal>.013){
      if(this.clouds===undefined){
        try{this.clouds=new CloudBank(gl);}catch{this.clouds=null;}
      }
      if(this.clouds)this.cloudLight=light;
    }
    const m=this.mesh;
    const home=!game.world.country,malay=game.world.country==='Malaysia';
    const time=light.clock;
    const detail=!scene.compact&&!game.lowFx&&!game.desktopEco;
    const arc=Math.atan(view.width/(2*view.focal))+.314;
    const face=(a,r,y,fn)=>{
      if(Math.cos(a-angle)<Math.cos(arc))return;
      m.group(-r*Math.sin(a),y,-r*Math.cos(a),a,fn);
    };
    const held=this.held=scene.small?(this.mobile??=new MobileSkyline(gl)):null;
    held?.prepare(m,view,game.world,detail);
    m.reset();
    const nightWindows=light.night>.543;
    // Cover an extra sliver on both sides of a phone screen. Small turns
    // can draw the stored skyline immediately without exposing its edges.
    if(!held?.covers(angle,arc,nightWindows)){
      const edge=held?arc+.225:arc;
      const past=Math.cos(Math.min(Math.PI,edge));
      const hill=(a,r,y,fn)=>{
        if(Math.cos(a-angle)<past)return;
        m.group(-r*Math.sin(a),y,-r*Math.cos(a),a,fn);
      };
      for(let i=0;i<56;i++){
        const a=tau*i/56;
        const regional=home?i<8||i>38:malay?i<14||i>44:i>9&&i<39;
        hill(a,74,-.127,()=>headland(m,i,!home&&!malay,true));
        if(regional)hill(a+.039,63,-.466,()=>headland(m,i+79,false,false));
        else for(let j=0;j<3;j++)hill(a+.033*j,60+.794*j,-.443,()=>
          lowRise(m,i*3+j,home||malay&&j===2,nightWindows));
      }
      if(held){
        held.retain(m,angle,edge,nightWindows);
        m.reset();
      }
    }
    const sky=m.count;
    if(!this.cloudLight)for(let i=0;i<(detail?22:11);i++){
      const a=i*2.40321+.0024*time;
      face(a,69,4.852+noise(86+i)*14.237,()=>cumulus(m,i,time,light.wet>.489));
    }
    const start=m.count;
    if(held){
      if(home)for(const {x,z,a,size} of held.placements) {
        m.group(x,-1.61,z,a,()=>m.group(-3.693,0,0,0,()=>cabins(m,time),.731),size);
      }
    }else if(detail)skylineTowns(view,game.world,(id,x,z,a,size)=>{
      m.group(x,-1.61,z,a,()=>landmark(m,game.world.country,id,time),size);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
    if(m.count)gl.bufferData(gl.ARRAY_BUFFER,m.buffer,gl.STREAM_DRAW);
    const {night}=light;
    const haze=mix([1,1.05,1.11],[.368,.468,.688],night);
    this.layers=[
      [0,sky,haze],
      [sky,start-sky,mix([.934,.974,1],[.227,.33,.538],night)],
      [start,m.count-start,mix(haze,[.53,.74,.826],.44)]
    ];
    this.paint(view);
  }
  paint(view){
    if(!this.layers)return;
    const gl=this.painter.gl;
    if(this.cloudLight)this.clouds.draw(view,this.cloudLight);
    const cam={width:view.width,height:view.height,eye:[0,0,0],
      right:view.right,forward:view.forward,up:view.up,focal:view.focal};
    if(this.held){
      bindMesh(gl,this.held.hills);
      this.painter.draw(cam,0,this.held.count,0,this.layers[0][2]);
    }
    bindMesh(gl,this.stream);
    for(const [first,count,tint] of this.layers)this.painter.draw(cam,first,count,0,tint);
    this.held?.draw(this.painter,cam,this.layers[2][2]);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }
}
