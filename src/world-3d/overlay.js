import { safeArea, fit, pointer, wrapped, numberAt, LabelBands } from './plates.js';
import { impactLabels } from './impact.js';
import { drawBreathBar } from '../render/diveart.js';
import { damageNumber } from '../core/utils.js';
import { CombatClarity } from '../render/combatClarity.js';
import { splatMotion } from '../render/juice.js';
import { clamp } from '../preview-3d/camera.js';
import { ModelCache } from '../preview-3d/modelCache.js';
import { position } from './characters.js';
import { drawOrders } from './city/queue.js';
import { drawParts } from './bossParts.js';

const ink='#1c2334', cream='#fffae8', gold='#ffdf77';
const styles={
  rare:['#113955','#ace8ff'],epic:['#412163','#e6c7ff'],
  legendary:['#572e1a','#ffdc71'],mythic:['#6a173c','#ffdce7'],
  select:['#ffda72',ink], danger:['#a82d3c',cream], resource:['#1c4143',cream],
  enemy:['#542338',cream], friend:['#194e55','#abffe5'], boss:['#582642',gold],
  quest:['#fff2ce','#3d2940'], sign:['#195548',cream], mrt:['#203447',cream],
};
const font=(px,w=900)=>w+' '+px+'px Nunito, "Trebuchet MS", sans-serif';
function panel(g,x,y,w,h,r,colour,stroke) {
  g.beginPath();
  if (g.roundRect) g.roundRect(x,y,w,h,r);
  else g.rect(x,y,w,h);
  g.fillStyle=colour; g.fill();
  if (stroke) { g.strokeStyle=stroke; g.lineWidth=1.75; g.stroke(); }
}
function fallsIn(pt,view) {
  return pt&&pt.x>=-12&&pt.x<=view.width+12&&pt.y<view.height+25&&pt.y>=-25;
}
export class Overlay {
  constructor() {
    this.clarity=new CombatClarity();
    this.names=new ModelCache();
    this.amounts=new ModelCache();
    this.bands=new LabelBands();
    this.orders=[]; this.labels=[]; this.taken=[]; this.illumination=[]; this.parts=[];
  }
  begin(scene) {
    this.scene=scene;
    // Drop measurements made with a fallback font once Nunito arrives.
    const fonts=globalThis.document?.fonts;
    if(this.fontReady!==fonts?.ready||this.fontStatus!==fonts?.status||this.labelWidth!==scene.view.width){
      this.names.clear();this.amounts.clear();
      this.fontReady=fonts?.ready;this.fontStatus=fonts?.status;this.labelWidth=scene.view.width;
    }
    this.orders.length=this.labels.length=this.illumination.length=this.taken.length=this.parts.length=0;
    this.bands.clear();
    this.size=(scene.view.width<590?14:scene.view.height>875?17:15)
      +(scene.game.ui?.panelSize?.bigText?2:0);
  }
  light(pt,r) {
    if (this.scene.light.night<.13||!fallsIn(pt,this.scene.view)) return;
    this.illumination.push({x:pt.x,y:pt.y,r:pt.scale*r});
  }
  actor(at,ref,row) {
    const {quest,champion,boss,target,enemy,status,ratio}=row;
    let name=row.name||'';
    if (quest&&name) name='◆ '+name;
    if (champion&&name) name='★ '+name;
    const style=target?'select':boss||champion?'boss':quest?'quest':enemy?'enemy':'friend';
    if (status) name=name?name+' · '+status:status;
    this.tag(at,name,row.priority,style,ratio,null,null,null,row.self);
  }
  route(ref,route,at,d) {
    if (d>15&&route.kind!=='mrt'&&route.kind!=='ferry') return;
    const rail=route.kind==='mrt';
    const badges=rail?route.station?.badges:null;
    const prefix=rail&&!badges?.length?'M ':route.kind==='ferry'?'⚓ ':'';
    this.tag(at,prefix+route.label,rail?6:4,route.warning?'danger':rail?'mrt':'sign',null,ref,badges);
  }
  tag(at,text,priority=0,style='resource',ratio=null,sign=null,badges=null,action=null,self=false) {
    if (!fallsIn(at,this.scene.view)||!text&&ratio==null) return;
    this.labels.push({at,text,priority,style,ratio,sign,badges,action,self});
  }
  measure(g,text,size,available) {
    const key=size+'/'+available+'/'+text;
    let entry=this.names.get(key);
    if(entry)return entry;
    g.font=font(size);
    const width=g.measureText(text).width;
    const rows=wrapped(g,text,width,available);
    const measured=rows.length>1?Math.max(...rows.map(t=>g.measureText(t).width)):width;
    entry={rows,measured};
    if(this.names.size>=384)this.names.shift();
    this.names.set(key,entry);
    return entry;
  }
  place(g,row) {
    const {at,text,priority,style,ratio,sign,badges}=row, {view}=this.scene;
    const [bg,fg]=styles[style]||styles.friend;
    const bar=Number.isFinite(ratio);
    const size=this.size+(priority>7?1:0);
    const maxW=Math.min(view.width*.88,396);
    const badgeW=badges?.length?Math.max(0,Math.min(size*3.04,(maxW-106)/badges.length)):0;
    const inset=badgeW>0?badgeW*badges.length:0;
    const metrics=text?this.measure(g,text,size,maxW-inset-17):null;
    const rows=metrics?.rows;
    const labelH=text?Math.max(row.action||sign?32:0,(size+2)*rows.length+8):0;
    const labelW=text?Math.min(metrics.measured+17+inset,maxW):0;
    const barW=clamp(at.scale*.98,row.self?64:48,93),barH=bar?row.self?10:8:0;
    const h=labelH+(bar?barH+3:0),w=Math.max(labelW,bar?barW:0);
    const box=fit(this,row,w,h);
    if(!box)return;
    const {x,y}=box;
    if(text&&!row.self&&(sign||row.action||priority>=8))pointer(g,box,at,this.safe);
    if (text) {
      g.globalAlpha=priority<5?.922:1;
      panel(g,x-labelW/2,y,labelW,labelH,sign?5:labelH/2,bg,style==='select'||style==='quest'?ink:'#ffedcc');
      if(inset){
        g.font=font(size-1);
        for(let i=0;i<badges.length;i++){
          const {code,colour,text:colourText,preview}=badges[i];
          const bx=x-labelW/2+4+i*badgeW;
          panel(g,bx,y+(labelH-size-5)*.5,badgeW-2,size+5,4,colour,preview?gold:null);
          g.fillStyle=colourText;
          g.fillText(code,bx+badgeW*.5-1,y+labelH*.5+.5,badgeW-6);
        }
      }
      g.font=font(size);
      g.fillStyle=fg;
      for(let j=0;j<rows.length;j++){
        g.fillText(rows[j],x+inset*.5,y+labelH/2+.56+(j-(rows.length-1)*.5)*(size+2),labelW-inset-11);
      }
      if (row.action) view.interactions.push({ref:row.action,x,y:y+labelH*.5,w:labelW,h:labelH});
      if (sign) view.signs.push({ref:sign,x,y:y+labelH*.5,w:labelW,h:labelH});
      g.globalAlpha=1;
    }
    if (bar) {
      const length=(barW-3)*clamp(ratio,0,1);
      const colour=style==='friend'?'#65eda3':style==='boss'?'#ffb045':'#f96655';
      panel(g,x-barW/2,y+labelH+2,barW,barH,4,ink,cream);
      if (length>.5) panel(g,x-barW/2+1.5,y+labelH+3.5,length,barH-3,2.5,colour);
    }
  }
  hits(g) {
    const {game,now,view,locations,calm}=this.scene;
    const busy=this.scene.crowd;
    const effects=busy?this.clarity.labels(game,now):game.effects;
    for (const e of effects) {
      if (e.type!=='hitsplat'||e._showAt>now||e.life<=0||!e.entity) continue;
      const row=locations.get(e.entity);
      const pos=row||position(e.entity);
      if (!Number.isFinite(pos.x+pos.z)) continue;
      const mine=e.entity===game.player;
      const top=e.below?view.project(pos.x,pos.z):row?.top||view.project(pos.x,pos.z,mine?1.54+(row?.life||0):1.06);
      if (!fallsIn(top,view)) continue;
      const damage=e.dmg-(e._heldDmg||0);
      if (e.dmg>0&&damage<=0) continue;
      const count=Math.round((e.hits||1)-(e._heldHits||0));
      const mega=e.critX>=4,other=e.aoe||e.secondary;
      const amount=e.text||(damage>0?(mega?'✦✦ ':e.critX?'✦ ':'')+damageNumber(damage)+(count>1?' ×'+count:''):'Miss');
      const motion=splatMotion(e,Math.max(0,e.maxLife-e.life),this.motion||={});
      const side=e.fan?Math.sign(e.fan):e.row?-1:1;
      const size=clamp(this.size+(other?0:mega?9:e.critX?6:2),14,27);
      const bump=now-(e._bumpAt??-1e6);
      const pop=calm||e.instant?1:clamp(motion.scale+(bump>=0&&bump<160?.244*Math.sin(bump*Math.PI/160):0),.887,1.24);
      const px=Math.round(size*pop);
      g.font=font(px,1000);
      const key=px+'/'+amount;
      let width=this.amounts.get(key);
      if(width==null){
        width=Math.min(g.measureText(amount).width+5,view.width*.77);
        if(this.amounts.size>=512)this.amounts.shift();
        this.amounts.set(key,width);
      }
      const dx=e.below?0:side*(Math.max(Math.abs(e.fan||0),1.25)*13+width*.28)+(calm?0:motion.dx);
      const dy=e.below?25:-(other?12:22)-(e.row||0)*18+(calm?0:motion.dy);
      const {x,y}=numberAt(this,top,width,px+4,dx,dy,e.below);
      g.globalAlpha=motion.alpha*(other?.91:1);
      g.lineWidth=4;g.strokeStyle=ink;
      g.strokeText(amount,x,y,width);
      g.fillStyle=e.tint||(mine&&damage>0?'#ff9787':mega?'#ffb556':e.critX?gold:e.text?'#c9ffef':other?'#c6edff':cream);
      g.fillText(amount,x,y,width);
      if(e.weak&&damage>0&&(e.entity._weakTag??=e)===e&&y>px+15){
        g.font=font(this.size);
        g.strokeText('Weak!',x,y-px*.5-10);
        g.fillStyle='#b9ffb4';g.fillText('Weak!',x,y-px*.5-10);
      }
    }
    if(busy)this.clarity.clear();
    g.globalAlpha=1;
  }
  draw(g) {
    const {game,light}=this.scene;
    for (const {x,y,r} of this.illumination) {
      const glow=g.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'rgba(255,209,97,'+light.night*.46+')');
      glow.addColorStop(1,'rgba(255,193,68,0)');
      g.fillStyle=glow; g.fillRect(x-r,y-r,r*2,r*2);
    }
    if (game.photoMode) return;
    for(const art of this.parts) drawParts(g,this.scene,art);
    g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
    this.safe=safeArea(this.scene);
    const hud=game.ui?.phoneField?.active?game.ui.phoneLabelBounds:game.ui?.worldLabelBounds;
    if(hud)this.taken.push(...hud);
    drawOrders(g,this);
    this.labels.sort((a,b)=>b.priority-a.priority||b.at.scale-a.at.scale);
    for (const row of this.labels) this.place(g,row);
    this.hits(g);
    impactLabels(g,this.scene);
    if (game.player.action?.type==='dive') {
      const p=this.scene.heroPos;
      const at=this.scene.view.onScreen(p.x,p.y+1.56+p.life,p.z);
      if (at) {
        g.save(); g.translate(at.x,at.y-19); g.scale(1.275,1.275);
        drawBreathBar(g,game,0,0,this.scene.now);
        g.restore();
      }
    }
  }
}
