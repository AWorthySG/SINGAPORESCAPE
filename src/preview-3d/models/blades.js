// One grip coordinate system for the rack, off hand and both attack arcs.
// +Y leads from the pommel through the guard to the point. A two-handed
// weapon fits over the forward hand with the lower wrap in the other palm.
import {rigid,leather,brass,pearl,ink,gold,tau,sides,bead} from './figure.js';
import {tint} from '../modelling.js';
import {crest,binding,inlay,petal} from './etching.js';

const plain={c:0x91b9d9,shadow:0x44638b,shine:0xe8f5ff,edge:gold,gem:0x18cfd9,mark:'stars',rank:1};
const lengths={
  // Guard, pommel, point, blade half-width, bend.
  swordsman:[.171,-.141,1.067,.077,0],
  knight:[.151,-.235,1.307,.089,0],
  rogue:[.124,-.145,.559,.084,.041],
  samurai:[.158,-.314,1.291,.052,-.128],
  corsair:[.151,-.173,.879,.082,.18],
  gladiator:[.153,-.333,1.531,.131,0],
};
const direction=(dir,f)=>dir*(f*f*.737+Math.pow(f,4)*.263);
import {finish,piece} from '../surfaces.js';
export function bladePoint(id,d,p) {
  const section=lengths[id];
  if(section){
    const bend=p?.base==='tiger_kris'?-d*.032*.52:d*section[4];
    return [bend,section[2],0];
  }
  if(id==='lancer'||id==='halberdier')return [0,p?.base==='leviathan_trident'?1.709:1.749,0];
  if(id==='juggernaut')return [0,.991,.296];
  if(id==='berserker')return [0,1.082,.272];
  return [0,1.077,.028];
}
function steelwork(m,id,d,p){
  const [h,b,tip,width,curve]=lengths[id];
  const kris=p.base==='tiger_kris',ochre=p.base==='ochre_tooth_dagger';
  const katana=id==='samurai',cut=id==='corsair',small=id==='rogue';
  const fold=katana||cut,blade=tip-h;
  const bend=f=>kris?d*.032*Math.sin(f*Math.PI*5.5)*(1-f*.48):direction(fold||small?curve*d:0,f);
  const end=katana?.938:kris?.934:small?.717:cut?.852:.819;
  const segments=kris?31:fold?16:9;
  const fuller=!fold&&!small&&!kris;
  const section=(f,w=1)=>{
    const x=bend(f),y=h+blade*f;
    const taper=katana?.947:cut?.818+f*.386:small?1-f*.763:1-f*.261;
    const r=width*taper*w*(1+p.rank*.018);
    if(fuller){
      // A ground-in fuller with two raised shoulders and a bright cutting
      // bevel. Fade it out before the point so the spine regains its mass.
      const cut=Math.min(1,Math.max(0,Math.min((f-.035)*12,(end-f)*10)));
      const depth=.351-.222*cut;
      const pt=(u,v)=>[x+r*u,y,r*v];
      return [pt(-1,0),pt(-.797,.154),pt(-.244,.36),pt(-.179,.345),pt(-.111,depth),
        pt(.111,depth),pt(.179,.345),pt(.244,.36),pt(.797,.154),pt(1,0),
        pt(.797,-.154),pt(.244,-.36),pt(.179,-.345),pt(.111,-depth),pt(-.111,-depth),
        pt(-.179,-.345),pt(-.244,-.36),pt(-.797,-.154)];
    }
    return [[x-r,y,0],[x-r*.716,y,r*.177],[x+(fold?.166*d*r:0),y,r*.388],
      [x+r*.72,y,r*.174],[x+r,y,0],[x+r*.72,y,-r*.174],
      [x+(fold?.166*d*r:0),y,-r*.388],[x-r*.716,y,-r*.177]];
  };
  const bevels=[p.shine,p.c,tint(p.c,1.24),p.shadow,tint(p.c,.68),p.shine,tint(p.c,1.18),tint(p.c,.854),p.shine];
  const hues=fuller?[...bevels,...bevels]:[p.shine,p.c,p.shadow,fold?p.shadow:p.shine,fold?p.c:p.shine,p.c,p.shadow,p.shine];
  let prev=section(.018);
  for(let i=1;i<=segments;i++){
    const f=.018+(end-.018)*i/segments;
    const row=section(f);
    for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length;
      m.quad(prev[j],prev[k],row[k],row[j],hues[j]);
    }
    // Flute beside the spine runs along the real curvature on both faces.
    if(i<segments-1&&!small&&!kris&&!fuller)for(const side of [1,7]){
      const a=prev[side],b=row[side];
      m.rod(...a,...b,.0026,side===1?p.shine:p.edge,5);
    }
    if(p.rank>1&&i<segments-1&&!kris)for(const side of fuller?[4,13]:[2,6]){
      const a=prev[side],b=row[side];
      m.rod(...a,...b,small?.0038:.005,p.rank>3?p.gem:p.edge,4);
    }
    prev=row;
  }
  const point=[bend(1)+(katana?.024*d:0),tip,0];
  for(let j=0;j<prev.length;j++)m.tri(prev[j],prev[(j+1)%prev.length],point,fuller?hues[j]:j%2?hues[j]:p.shine);
  if(fuller)for(const side of sides){
    m.group(0,h+.101,side*.029,side<0?Math.PI:0,()=>{
      m.ellipsoid(0,0,0,.047,.058,.012,p.edge,14,5);
      m.ellipsoid(0,0,.007,.041,.049,.011,p.shadow,14,5);
      inlay(m,0,.001,.018,.031,p);
    });
  }

  // Tang, cord-wrapped grip, flared pommel, and complete hilt from both sides.
  const grip=h-b;
  m.frustum(0,b+grip*.5,0,.041,.038,grip,katana?ink:leather,9);
  const wraps=Math.ceil(grip/.054);
  for(let i=0;i<wraps;i++){
    const y=b+(i+.5)*grip/wraps;
    m.group(0,y,0,0,()=>{
      m.frustum(0,0,0,.043,.044,.019,katana?(p===plain?0xe03932:p.edge):p.rank>1?p.shadow:brass,8);
      if(katana)for(const f of sides)m.box(0,0,.044*f,.018,.016,.006,p.gem);
    },1,0,(katana&&i%2?1:-1)*.37);
  }
  m.frustum(0,b,0,.064,.045,.061,p.edge,8);
  m.ellipsoid(0,b-.023,0,.047,.039,.044,p.gem,8,4);
  if(katana){
    m.frustum(0,h,0,.127,.134,.031,p.edge,12);
    m.frustum(0,h+.019,0,.098,.096,.022,p.shadow,10);
    for(let i=0;i<6;i++)m.group(0,0,0,tau*i/6,()=>bead(m,0,h,.124,.017,p.gem));
    m.block(0,h+.054,0,.119,.064,.064,p.edge,.01);
    if(p.rank>=2)m.box(0,h+.059,0,.124,.021,.068,p.gem);
    return;
  }
  const w=small?.132:id==='gladiator'?.246:.195;
  const uplift=p.mark==='fang'||cut?-.093:p.rank>2?.095:.029;
  for(const side of sides){
    m.sweep([[0,h,0,.054,p.edge],[w*.6*side,h+.013,0,.036],
      [w*side,h+uplift*.615,0,.032],[w*1.139*side,h+uplift,0,.008]],7);
    if(fuller){
      m.group(side*w,h+uplift*.613,0,0,()=>{
        m.lathe([[-.034,.02,.022,p.shadow],[-.024,.036,.037,p.shine],
          [-.012,.038,.039,p.edge],[.016,.035,.034,p.c],[.031,.024,.022,p.edge],[.039,0,0]],10,true);
      },1,0,-side*1.07);
    }
    if(p.rank>=3||p.base==='seraph_blade'){
      for(let i=0;i<(p.mark==='wings'?4:2);i++){
        petal(m,w*.559*side+i*.022*side,h+.02,.003,.03,(.127-i*.02)*(small?.67:1),i%2?p.shine:p.edge,-side*.487);
      }
    }
  }
  m.block(0,h+.03,0,width*1.64,.105,.091,p.shadow,.02);
  for(const f of sides)m.group(0,h+.021,.044*f,f<0?Math.PI:0,()=>{
    inlay(m,0,0,.005,small?.053:.073,p);
    if(!small&&p.rank>2)crest(m,0,.119,-.018,.05,p);
  });
  if(cut){
    m.curve([[0,b+.011,0,.026,p.edge],[d*.124,b+.021,0,.025],[d*.184,-.045,0,.041],
      [d*.173,h-.039,0,.031],[d*.133,h,0,.031]],8);
    for(const f of sides)m.curve([[d*.072,b+.014,0,.014,p.edge],
      [d*.107,-.032,.069*f,.013],[d*.098,h,0,.017]],5);
  }
  if(ochre)for(const f of sides)for(let j=0;j<3;j++){
    const x=f*(.081-.013*j),y=h+.057+.041*j;
    m.tri([x*.715,y+.051,0],[x*.75,y,0],[x*1.335,y-.022,0],pearl);
  }
}
export function blade(m,id,d=-1,p) {
  const cfg=p||plain;
  rigid(m,'blade:'+id+':'+d+':'+cfg.id,part=>piece(part,cfg,finish.metal,()=>steelwork(part,id,d,cfg)));
}

// Crescent axe with forged cheeks and a thinner silver cutting edge. The
// serrated jaw has an open centre and individually tapered teeth.
function cheek(m,d,p,jaw=false){
  if(jaw){
    m.curve([[0,1.127,d*.341,.018,pearl],[0,1.067,d*.152,.043],[0,.92,d*.04,.063],
      [0,.789,d*.046,.066],[0,.672,d*.158,.045],[0,.567,d*.361,.01]],9);
    for(const f of sides)for(let i=0;i<6;i++){
      const l=i/5,z=d*(.047+.254*l),y=.842+f*(.061+.218*Math.pow(l,.61));
      m.sweep([[0,y,z,.041,pearl],[0,y-.031*f,z+.014*d,.036],
        [0,y-f*(.069+.057*l),z+.049*d,.001]],5);
    }
    return;
  }
  const n=8;
  const row=i=>{
    const u=i/n,f=u*2-1;
    const y=.851+f*(.225+.045*p.rank/4),z=.311-.057*f*f;
    return [y,z];
  };
  for(const e of sides)for(let i=0;i<n;i++){
    const [y,z]=row(i),[v,w]=row(i+1);
    const inner=(value)=>[e*.061,.85+.445*(value-.85),d*.009];
    const arc=(value,r)=>[e*.029,value,d*r];
    const blade=(value,r)=>[0,.85+(value-.85)*1.152,d*(r+.057)];
    m.quad(inner(y),arc(y,z),arc(v,w),inner(v),p.c);
    m.quad(arc(y,z),blade(y,z),blade(v,w),arc(v,w),p.shine);
    if(i===0||i===n-1){
      const h=i===0?y:v,k=i===0?z:w,a=arc(h,k),b=inner(h);
      m.quad(a,b,[0,b[1],b[2]],[0,h,a[2]],p.shadow);
      m.tri(a,[0,h,a[2]],blade(h,k),p.shadow);
    }
    if(p.rank>1)m.rod(...arc(y,z),...arc(v,w),.007,p.edge,4);
  }
  for(const f of sides)m.group(.052*f,.851,d*.155,Math.PI/2*f,()=>{
    crest(m,0,0,0,.093,p);
    if(p.rank>=3)for(const t of sides)inlay(m,0,t*.119,0,.029,p);
  });
}
function point(m,x,y,z,p,scale=1){
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,.059,.125,.139,p.shadow,6);
    m.frustum(0,.215,0,.125,0,.291,p.shine,6);
    for(const d of sides){
      m.tri([0,.066,.114*d],[.058,.079,.081*d],[0,.361,0],p.c);
      m.tri([0,.066,.114*d],[0,.361,0],[-.058,.079,.081*d],p.c);
      inlay(m,0,.051,.11*d,.047,p);
    }
  },scale);
}
function hafted(m,id,p){
  const pole=id==='lancer'||id==='halberdier',axe=id==='berserker';
  const tail=pole?-.589:-.34,top=pole?1.37:.937;
  m.frustum(0,(tail+top)*.5,0,.043,.036,top-tail,p.rank<2?leather:p.shadow,9);
  for (const y of [tail,top-.24,top-.203,top])m.frustum(0,y,0,.059,.057,.041,p.edge,10);
  binding(m,0,-.031,0,.049,.46,p);
  m.frustum(0,tail-.051,0,.009,.053,.095,p.c,7);
  if(p.rank>1)for(const f of sides)m.rod(0,.191,f*.039,0,top-.24,f*.037,.009,p.c,5);
  if(pole){
    if(p.base==='leviathan_trident'){
      point(m,0,1.388,0,p,.89);
      for(const f of sides){
        m.curve([[0,1.224,0,.041,p.edge],[f*.151,1.293,0,.031],[f*.208,1.39,0,.023],[f*.211,1.475,0,.019]],8);
        point(m,f*.211,1.473,0,p,.557);
      }
      inlay(m,0,1.257,.051,.067,p);
      return;
    }
    point(m,0,1.388,0,p);
    if(id==='halberdier'){
      m.group(0,.481,0,0,()=>cheek(m,1,p),.866);
      m.sweep([[0,1.235,0,.067,p.edge],[0,1.243,-.091,.057],[0,1.321,-.217,0]],6);
    }else{
      for(const d of sides)petal(m,0,1.227,0,.046,.271,p.edge,d*1.036);
      for(let i=0;i<3;i++)m.curve([[0,1.223+i*.021,.012,.028,i%2?p.edge:p.gem],[.142,1.115+i*.043,.062,.029],
        [.333-i*.041,1.086+.06*i,.022,.009]],6);
    }
  }else if(axe){
    for(const d of sides)cheek(m,d,p,p.base==='megalodon_jaw');
    m.frustum(0,.854,0,.104,.104,.262,p.shadow,9);
    for(const f of sides)m.group(.104*f,.856,0,Math.PI*.5*f,()=>inlay(m,0,0,0,.091,p));
  }else if(id==='juggernaut'){
    m.block(0,.838,0,.338,.321,.479,p.c,.039);
    for(const d of sides){
      m.block(0,.838,d*.259,.374,.351,.092,p.shine,.026);
      m.block(0,.838,d*.316,.279,.253,.029,p.shadow,.013);
      m.group(0,.838,d*.334,d===1?0:Math.PI,()=>crest(m,0,0,0,.101,p));
      m.group(d*.171,.838,0,Math.PI*.5*d,()=>{
        m.block(0,0,0,.391,.266,.029,p.shadow,.011);
        for(const j of sides){
          m.box(j*.141,0,.014,.029,.277,.031,p.edge);
          for(const f of sides)bead(m,j*.141,.091*f,.034,.024,p.shine);
        }
        inlay(m,0,0,.027,.103,p);
      });
    }
    m.frustum(0,1.011,0,.138,.098,.073,p.edge,8);
  }else{
    m.ellipsoid(0,.801,0,.156,.194,.156,p.shadow,10,6);
    for(let i=0;i<6;i++)m.group(0,.793,0,i*Math.PI/3,()=>{
      m.lathe([[-.21,0,0,p.c,.09],[-.086,.034,.091,p.c,.14],
        [.057,.048,.103,p.shine,.133],[.214,0,0,p.edge,.089]],6);
      inlay(m,0,.028,.229,.047,p);
    });
    m.frustum(0,.986,0,.078,0,.184,p.edge,7);
  }
}
export function heavyWeapon(m,id,p){
  if(lengths[id])return blade(m,id,-1,p);
  rigid(m,'shaft:'+id+':'+p?.id,part=>piece(part,p||plain,finish.metal,()=>hafted(part,id,p||plain)));
}
