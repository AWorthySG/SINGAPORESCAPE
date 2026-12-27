import { smile } from '../../preview-3d/models/figure.js';
import { sides, tau, steel, navy, sea, gold, white, plaster, cream, stone, teak, wood, brass, red, jade, sand,
  lantern, badge, bead, loop, pillar, stairs, base, blossom, rosette, shade } from '../ports/masonry.js';

export function mascot(m,lod) {
  m.frustum(0,.134,0,.731,.671,.264,stone,12);
  m.frustum(0,.283,0,.649,.603,.108,sand,12);
  m.frustum(0,.366,0,.551,.546,.111,cream,12);
  m.group(0,.34,-.041,0,()=>{
    smile(m);
    m.frustum(0,1.435,0,.207,.295,.146,brass,9);
    m.frustum(0,1.46,0,.235,.308,.113,gold,9);
    for(let i=0;i<7;i++) {
      const a=tau*i/7,x=.267*Math.sin(a),z=.267*Math.cos(a);
      m.frustum(x,1.576,z,.109,.016,i%2?.136:.204,gold,6);
      bead(m,x,i%2?1.649:1.676,z,.043,i?plaster:red);
    }
    for(const s of sides){
      m.ellipsoid(.343*s,.584,.241,.11,.129,.142,cream,9,6);
      m.ellipsoid(.191*s,.148,.135,.165,.097,.176,plaster,10,6);
    }
    badge(m,.031,.561,.401,.321,gold,5);
  },.887);
  for(let j=0;j<7;j++){
    const a=tau*j/7;
    if(!lod)rosette(m,.621*Math.sin(a),.265,.621*Math.cos(a),.181,jade,6);
    blossom(m,.618*Math.sin(a),.33,.619*Math.cos(a),.103,j%2?white:gold);
  }
}

function ring(m,x,y,z,r,t,c,wash,heart) {
  m.group(x,y,z,0,()=>{
    const n=18;
    for(let j=0;j<3;j++){
      const u=1-j*.311;
      for(let i=0;i<n;i++){
        const a=i*tau/n-(heart?0:t);
        const p=(a,v)=>[Math.sin(a)*r*v,Math.cos(a)*r*v,r*(1-v)*.091];
        const inner=Math.max(.06,u-.331);
        m.quad(p(a,u),p(a+tau/n,u),p(a+tau/n,inner),p(a,inner),
          (i+j*3)%6===0?wash:shade(c,1+j*.145));
      }
    }
    if(heart){
      const pulse=.905+.104*Math.sin(t*4.721);
      m.group(0,0,.086,0,()=>{
        for(const d of sides){
          m.ellipsoid(.145*d,.152,0,.222,.202,.125,0xff5473,10,6);
          m.tri([.361*d,.119,.035],[0,.102,.127],[0,-.352,.047],0xff4464);
          m.tri([.319*d,.183,.079],[.024*d,.082,.148],[.193*d,.306,.118],0xffb1b7);
        }
        bead(m,-.201,.211,.128,.048,white);
      },pulse*r*1.61);
    } else {
      for(let i=0;i<3;i++){
        const path=[];
        for(let j=0;j<=8;j++){
          const v=j/8,a=t+i*tau/3+v*2.947;
          path.push([Math.sin(a)*r*v,Math.cos(a)*r*v,r*(1-v)*.093+.029,.013+.028*Math.sin(v*3.142),j<4?white:wash]);
        }
        m.curve(path,5);
      }
      bead(m,0,0,.056,.122,wash);
    }
  });
}

// The cutaway ring is finished on both sides, including its moving face.
// Health comes from the existing Waves simulation.
export function archway(id,game,lod,tier=1) {
  const home=id==='home_portal',exit=id==='wave_exit',heart=id==='gate_shrine';
  const hp=heart&&game?.waves?.active?game.waves.shrinePct():100;
  const chips=hp<=25?3:hp<=50?2:hp<=75?1:0;
  const rim=home?tier>=3?0x624475:wood:heart?0xc84a36:exit?0x6279b4:stone;
  const core=heart?0xb61948:exit?0x1166c4:home?0x572da4:0xff6c22;
  const glow=heart?0xf43d72:exit?0x6ef0ff:home?0x89c4ff:0xffdd38;
  const details=m=>{
    base(m,1.906,1.079);
    stairs(m,0,.471,.972,.321,home?wood:stone,3,.12);
    for(const d of sides){
      const x=.716*d;
      pillar(m,x,0,.093,.993,.141,rim,gold,false);
      m.box(.714*d,.363,0,.389,.413,.413,rim);
      m.box(x,.566,0,.453,.076,.488,home?teak:cream);
      m.box(x,1.038,0,.404,.147,.423,plaster);
      if(home)lantern(m,.758*d,1.043,.277,.152,tier>=2?red:0xf99835);
      else if(!lod){
        m.frustum(x,.664,.282,.139,.108,.478,brass,6);
        m.frustum(x,.939,.282,.171,.124,.174,gold,8);
        bead(m,x,1.051,.284,.096,glow);
        rosette(m,.761*d,.19,.386,.216,jade);
        blossom(m,.771*d,.279,.443,.112,white);
      }
    }
    for(let j=0;j<9;j++){
      const a=Math.PI*(j-4)/9;
      const damaged=chips>0&&(j===2||j===7&&chips>=2||j===4&&chips===3);
      const c=damaged?navy:j%2?shade(rim,1.271):rim;
      m.group(.714*Math.sin(a),1.038+.712*Math.cos(a),0,0,()=>{
        m.block(0,0,0,.285,damaged?.156:.264,damaged?.207:.413,c,.036);
        if(!damaged)m.block(0,-.094,0,.269,.05,.454,j%2?gold:cream,.02);
        if(!lod&&!damaged)badge(m,0,.049,.219,.084,j%2?white:glow,4);
      },1,0,-a);
    }
    for(const d of sides) {
      m.group(0,1.027,0,d<0?Math.PI:0,()=>{
        m.box(0,-.361,.149,1.26,.686,.152,core);
        m.group(0,0,.144,0,()=>m.frustum(0,0,0,.635,.624,.128,core,20),1,1.571);
        loop(m,0,0,.232,.622,.616,.052,brass,18);
        if(!heart||chips<3)badge(m,0,.719,.25,.265,gold,home?6:4);
      });
    }
    if(heart)for(let i=0;i<chips;i++) {
      const a=i===0?-1:i===1?1:0;
      m.curve([[.684*a,1.46,.261,.027,navy],[.582*a,1.329,.24,.029,navy],
        [.653*a,1.189,.24,.026,navy],[.558*a,.916,.251,.016,navy]],5);
      m.group(.457*a,.158,.526,i,()=>m.block(0,0,0,.201,.172,.216,stone),1,.237,.24);
    }
  };
  const motion=(m,t)=>{
    for(const d of sides)m.group(0,1.029,0,d<0?Math.PI:0,()=>ring(m,0,0,.241,.576,t*1.37,core,glow,heart));
    if(!lod)for(let i=0;i<7;i++) {
      const a=t*1.127+i*2.435,r=.614+.073*Math.sin(t*2.81+i);
      bead(m,r*Math.cos(a),1.041+r*Math.sin(a),.339,.029+.013*Math.cos(a),glow);
    }
  };
  const scale=home?.763:1.036;
  return [m=>{details(m);if(lod)motion(m,0);},1.91*scale,2.054*scale,scale,
    [id,tier,chips,Number(lod)].join('/'),lod?null:motion];
}
