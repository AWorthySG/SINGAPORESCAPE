import {scutes} from './testudines.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {shade} from './shapes.js';

// The vertebral plates meet two rows of costals and a separate bevel
// around the marginal scutes. Panels sit on the same dome as the rim.
const sizes={
  kusu_tortoise:[.443,.496,.311,10,.019],breakwater_terrapin:[.478,.49,.254,9,.046],
  lotus_ferryman:[.447,.499,.287,10,.029],saffron_reliquary:[.425,.479,.301,8,.009],
  glass_tide:[.453,.543,.242,13,.028],
  lair_kusu_tortoise:[.442,.512,.353,8,.03],lair_breakwater_terrapin:[.441,.535,.307,12,.046],
  mangrove_terrapin:[.449,.476,.342,11,.012],tideline_terrapin:[.453,.516,.226,12,.036],
  breakwater_shellback:[.419,.477,.236,10,.048],hawksbill_turtle:[.416,.537,.241,11,.039],
  watercress_terrapin:[.439,.481,.328,10,.012],sailcloth_turtle:[.417,.492,.277,12,.019],
  blacktea_terrapin:[.433,.479,.356,9,.016],rose_reef_turtle:[.444,.542,.285,11,.017],
  cloudstep_tortoise:[.444,.492,.379,10,.012],anchorback:[.443,.48,.321,8,.042],
  my_tile_terrapin:[.453,.479,.314,10,.012],sea_turtle:[.391,.465,.209,12,.025],
};
const scuteShells=new Set(['mangrove_terrapin','hawksbill_turtle','breakwater_shellback',
  'watercress_terrapin','tideline_terrapin','sailcloth_turtle','blacktea_terrapin',
  'rose_reef_turtle','cloudstep_tortoise','anchorback','my_tile_terrapin']);
const tau=Math.PI*2;
export function carapaceDome(m,p,c,k,broken=false){
  const {stock=p.key,mane=1,fan=1,rays=3}=p.form||{};
  const [width,length,rise,sides,notch]=sizes[stock]||sizes[p.key]||sizes.mangrove_terrapin;
  const w=width*(.868+.132*fan),h=rise*(.778+.222*mane);
  if(scuteShells.has(stock)){
    rigid(m,'shell/'+(p.form?.id||stock)+'/'+c+'/'+k,q=>scutes(q,p,w,length,h,c,k),m.coarse);
    return;
  }
  const count=sides+(p.form?.stage?Math.min(3,rays-2):0);
  const low=shade(c,.482),light=shade(k,.924);
  const dome=(a,r,lift)=>{
    const t=Math.cos(a),q=Math.sin(a);
    const l=r*(1+Math.pow(r,6)*notch*Math.cos(a*count*2)*(.637-.363*t));
    const u=Math.sqrt(Math.max(0,1-.962*r*r));
    const x=q*w*l*(1-.079*t);
    return [x,.009+h*u+lift,length*l*t-.023,q*r*h/w,u,t*r*h/length];
  };
  const tones=new Map();
  const point=(a,r,h,c)=>{
    if(!tones.has(c))tones.set(c,m.paint?.(c)?.mid??c);
    return [...dome(a,r,h),tones.get(c)];
  };
  const face=(a,b,c)=>{m.vertex(...a);m.vertex(...b);m.vertex(...c)};
  // The continuous underlayer keeps small seams dark at any angle.
  m.lathe([[-.118,0,0,low],[-.079,w*.816,length*.837,k,-.023],
    [-.011,w,length,k,-.023],[.013,w*1.004,length*1.004,low,-.023],[h*.254,w*.948,length*.948,c,-.023],
    [h*.637,w*.749,length*.749,c,-.023],[h*.843,w*.459,length*.459,c,-.023],[h*.891,0,0]],24,true,true);
  for(let j=0;j<3;j++){
    const n=count*(j===2?2:1),offset=j===1?.5:0;
    const inner=[.003,.439,.869][j],outer=[.446,.875,1.009][j];
    const cuts=m.coarse?2:4;
    for(let i=0;i<n;i++){
      const a=(i+offset)*tau/n;
      if(broken&&j&&a>4.127&&a<5.714)continue;
      const tint=shade(c,.911+.156*((i+2*j)%3)*.672);
      const rim=j===2?k:shade(light,.763);
      let last;
      for(let k=0;k<=cuts;k++){
        const u=k/cuts,phi=a+(.985*u-.49)*tau/n;
        const r=inner-(j===1?.001:0),s=outer+(j===0?.003:0);
        const mid=(!k||k===cuts)?0:1;
        const section=[point(phi,r,.002,low),point(phi,r+(s-r)*.104,.009,rim),
          point(phi,r+(s-r)*.461,.018+.023*mid,mid?tint:shade(c,.741)),
          point(phi,r+(s-r)*.89,.014,mid?shade(tint,1.069):low),
          point(phi,s,.002,rim)];
        if(last)for(let t=1;t<section.length;t++){
          face(last[t-1],last[t],section[t-1]);face(last[t],section[t],section[t-1]);
        }
        last=section;
      }
    }
  }
}
