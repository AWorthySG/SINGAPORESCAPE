import {bamboo,palm,tiered} from './fronds.js';
import {specimen} from './species.js';
import {willow,branches} from './sprays.js';
import {foliage,polar,tau} from './foliage.js';
import {trunk,bough} from './timber.js';

// Fraction of height to the lower crown, height variation, radius and
// depth of each lobe, spread of the forks and number of main forks.
const outlines={
  round:[.662,.049,.541,.387,.504,6],old:[.633,.063,.551,.335,.511,7],
  bowl:[.637,.052,.564,.36,.51,7],vase:[.691,.044,.545,.322,.501,5],
  column:[.716,.082,.511,.372,.473,5],buttress:[.653,.043,.572,.445,.481,6],
  spiral:[.633,.069,.506,.411,.561,6],sacred:[.678,.036,.526,.327,.547,7],
  umbrella:[.641,.044,.536,.266,.547,7],banyan:[.693,.056,.528,.321,.548,6],
  fork:[.661,.091,.53,.339,.572,5],paper:[.672,.068,.632,.462,.479,5],
  rosette:[.653,.088,.636,.463,.462,6],stilts:[.714,.051,.489,.392,.566,6],
  balau_tree:[.712,.021,.421,.248,.597,5],chengal_tree:[.654,.048,.496,.291,.562,7],
  tree:[.714,.088,.44,.343,.557,5],riau_kempas:[.608,.126,.403,.293,.607,5],
  trumpet_tree:[.658,.059,.462,.316,.596,7],port_mangrove:[.693,.085,.483,.279,.52,5],
  port_tree:[.662,.031,.448,.261,.56,5],magic_tree:[.684,.086,.445,.318,.517,5],
  paper_mulberry:[.689,.073,.472,.365,.511,5],gelam_tree:[.708,.058,.471,.349,.52,5]
};
function strands(m,t,i,r,angle,y,lod){
  const {shape,w,colour,ornament,spin}=t;
  const drop=ornament==='pearls';
  if(!drop&&shape!=='banyan'&&shape!=='sacred')return;
  const n=lod?1:drop?2:3;
  for(let j=0;j<n;j++){
    const a=angle+(j-(n-1)/2)*.317;
    const reach=r*(.818+.128*Math.sin(7*a+spin));
    const u=(1+Math.cos((i+j*6)*7.63+spin))*.5;
    const vd=drop?.256+.194*u:shape==='sacred'?.162+.139*u:.371+.351*u;
    const length=y*vd,thick=drop?.015:.025,tip=drop?.01:.016;
    const c=drop?t.p[2]:t.id==='empyrean_fig'?w[2]:w[1];
    m.group(...polar(a,reach,y),a,()=>{
      const stem=[[0,.097,-.166,thick*.82,c],[0,0,.01,thick,c],[0,-.327*length,.065,thick*.817,c],
        [.051*u,-length*.714,.093,thick*.723,c],[.081*u,-length,.034,tip,c]];
      m.sweep(stem,lod?4:6);
      if(drop||t.id==='empyrean_fig'&&!lod){
        const s=drop?.076:.03;
        m.ellipsoid(.081*u,-length,.034,s,s*1.29,s,colour,8,5);
        m.ellipsoid(.081*u-.014,s*.41-length,.034+s*.875,s*.28,s*.38,s*.178,0xffffff,6,3);
      }
    });
  }
}
function cloud(m,t,lod){
  const {shape,h,r,spin}=t;
  const [level,varY,w,hb,spread,n]=outlines[t.id]||outlines[shape]||outlines.round;
  const open=shape==='fork'||shape==='old'||shape==='bowl'||shape==='umbrella'||shape==='spiral';
  const base=shape==='stilts'?.516:shape==='column'?.486:t.id==='tree'?.379:
    shape==='banyan'||shape==='sacred'?.331:open?.296:.352;
  for(let i=0;i<n;i++){
    const a=tau*i/n+spin+.127*Math.sin(i*7.414+spin),fluctuation=Math.sin(i*8.193+spin);
    const ry=h*(level+varY*fluctuation+(open?.046:0)+.019*Math.sin(1.5*i));
    const rx=r*(spread+(open?.034:0))*(.953+fluctuation*.08+.097*Math.cos(spin+i*3.67));
    bough(m,t,i,a,rx,ry,lod,base);
    strands(m,t,i,r,a,ry,lod);
    if(t.ornament==='pods')m.group(...polar(a,rx,ry-.361),a,()=>{
      for(let j=-1;j<=1;j++)m.group(j*.085,.028*Math.abs(j),.039,0,()=>{
        m.ellipsoid(0,.025,0,.071,.147,.076,j===0?0xfbc049:0xdc761b,8,4);
        if(!lod)m.ellipsoid(-.019,.064,.049,.019,.042,.016,0xffe796,5,3);
      },1,0,-j*.393);
    });
    m.group(...polar(a,rx,ry),a,()=>foliage(m,t,i,r*w,h*hb*(open?.397:.47),lod),1+.093*Math.sin(i*2.467+spin),fluctuation*.171,.079*Math.cos(i));
  }
  const top=shape==='umbrella'?.291:shape==='column'?.349:hb;
  const height=h*top*.53;
  m.group(t.sway*.453,h-.931*height,0,spin,()=>foliage(m,t,n,r*(shape==='umbrella'?.706:.653),height,lod,true));
}
export function plant(m,id,lod=false) {
  const t=specimen(id);
  if(t.shape==='culms')return bamboo(m,t,lod);
  if(t.shape==='palm'||t.shape==='fan')return palm(m,t,lod);
  trunk(m,t,lod);
  if(t.shape==='veil')return willow(m,t,lod);
  if(t.id==='damar_tree'||t.id==='port_meranti_tree'||t.shape==='sprays')return branches(m,t,lod);
  if(t.shape==='tiers'||t.shape==='spire')return tiered(m,t,lod);
  cloud(m,t,lod);
}
