import {mineral} from './palette.js';
import {glint} from './matrix.js';

// Local +Z points away from the miner. A shallow cut shears off the near
// lip. When the vein is spent, the core comes apart in a wider arc.
export function fracture(m,id,age,spent,phase,low) {
  if(age<0||age>(spent?.893:.558))return;
  const {pigment,base,h,form}=mineral(id);
  const n=spent?(low?8:17):(low?4:8);
  const crystal=/prism|facet|cubes/.test(form);
  for(let i=0;i<n;i++){
    const t=age-(i%4)*.013;
    if(t<0)continue;
    const a=i*2.417+phase,s=Math.sin(a*3.94),v=Math.cos(3.217*i+phase);
    const radius=(spent?.162:.109)+t*((spent?1.24:.884)+s*.31);
    const x=Math.sin(a)*radius,z=Math.cos(a)*radius+(spent?.011:-.329)-t*.222;
    const lift=spent?2.136+.813*v:1.329+.543*v;
    const hit=h*(spent?.361+.286*s:.681);
    const floor=.027;
    const end=(lift+Math.sqrt(lift*lift+24*hit))/12;
    const fallen=t-end;
    if(fallen>.206)continue;
    const y=fallen>0?floor+Math.max(0,fallen*(1.207-7.61*fallen)):floor+hit+t*(lift-6*t);
    const r=(spent?.085:.044)*(1-.344*v)*Math.min(1,Math.max(0,1.55-7.482*fallen));
    const face=i%3===0?base:pigment;
    const spin=a+t*(6+3*s);
    m.group(x,y,z,spin,()=>{
      if(crystal&&i%2){
        m.frustum(0,0,0,.82*r,.733*r,r*1.52,face[2],5);
        m.frustum(0,1.04*r,0,.733*r,0,r*.76,face[4],5);
      } else {
        m.tri([r,0,0],[0,-r,0],[-r,0,r],face[1]);
        m.tri([r,0,0],[0,r,0],[-r,0,r],face[3]);
        m.tri([r,0,0],[0,r,0],[0,-r,0],face[2]);
        m.tri([-r,0,r],[0,r,0],[0,-r,0],face[4]);
      }
    },1,-spin*1.173,spin*.493);
  }
  if(age<.203)glint(m,0,h*.72,-.423,.112*(1-age/.203),pigment[4]);
}

export function exposed(m,id,f) {
  const {base,pigment,turn}=mineral(id);
  for(let i=0;i<5;i++){
    const a=i*2.4+turn;
    const r=.302-.046*i;
    const above=Math.max(0,f-.068*i);
    if(!above)continue;
    m.group(Math.sin(a)*r,.139,Math.cos(a)*r,a,()=>{
      m.frustum(0,.045*above,0,.109,.076,.161*above,base[1],6);
      m.frustum(0,.114*above,0,.086,.009,.154*above,pigment[2],5);
    },1,.43);
  }
}
