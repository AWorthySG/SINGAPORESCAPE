import {bamboo,palm,tiered} from './fronds.js';
import {specimen} from './species.js';
import {foliage,lance,polar,tau} from './foliage.js';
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
  veil:[.683,.074,.586,.433,.482,6]
};
function strands(m,t,i,r,angle,y,lod){
  const {shape,w,p,colour,ornament,spin}=t;
  const willow=shape==='veil',drop=ornament==='pearls';
  if(!willow&&!drop&&shape!=='banyan'&&shape!=='sacred')return;
  const n=lod?1:willow?6:drop?2:3;
  for(let j=0;j<n;j++){
    const a=angle+(j-(n-1)/2)*(willow?.151:.327);
    const reach=r*(.827+.128*Math.sin(7*a+spin));
    const u=(1+Math.cos((i+j*6)*7.63+spin))*.5;
    const vd=willow?.75+.175*u:drop?.26+.293*u:.54+.323*u;
    const length=y*vd,thick=willow?.104:drop?.015:.021,tip=willow?.002:drop?.01:.015;
    const c=willow?p[2]:drop?p[2]:t.id==='empyrean_fig'?w[2]:w[1];
    m.group(...polar(a,reach,y),a,()=>{
      const stem=[[0,.129,-.083,thick*.35,c],[0,0,.01,thick,c],[0,-.327*length,.065,thick*.817,willow?p[1]:c],
        [.051*u,-length*.714,.093,thick*.589,c],[.081*u,-length,.034,tip,c]];
      m.sweep(stem,lod?4:6);
      if(drop) {
        m.ellipsoid(.081*u,-length,.034,.074,.089,.074,colour,8,5);
        m.ellipsoid(.081*u-.014,.026-length,.097,.021,.027,.014,0xffffff,6,3);
      }else if(willow&&!lod){
        for(let k=0;k<6;k++){
          const side=k%2?1:-1;
          m.group(.045*u,-length*.135*k,.078,.634*side,()=>{
            lance(m,.052,.089,.137,-.254,p[2],p[3+k%2],true);
          },1,.096);
        }
      }
    });
  }
}
function cloud(m,t,lod){
  const {shape,h,r,spin}=t;
  const [level,varY,w,hb,spread,n]=outlines[shape]||outlines.round;
  const open=shape==='fork'||shape==='old'||shape==='bowl'||shape==='umbrella'||shape==='spiral';
  for(let i=0;i<n;i++){
    const a=tau*i/n+spin,fluctuation=Math.sin(i*8.193+spin);
    const ry=h*(level+varY*fluctuation+(open?.046:0));
    const rx=r*(spread+(open?.034:0))*(1+fluctuation*.092);
    bough(m,t,i,a,rx,ry,lod,shape==='stilts'?.531:open?.263:.338);
    strands(m,t,i,r,a,ry,lod);
    m.group(...polar(a,rx,ry),a,()=>foliage(m,t,i,r*w,h*hb*(open?.397:.47),lod));
  }
  const top=shape==='umbrella'?.291:shape==='column'?.412:hb;
  const height=h*top*.53;
  m.group(t.sway*.36,h-.924*height,0,spin,()=>foliage(m,t,n,r*(shape==='umbrella'?.706:.653),height,lod,true));
}
export function plant(m,id,lod=false) {
  const t=specimen(id);
  if(t.shape==='culms')return bamboo(m,t,lod);
  if(t.shape==='palm'||t.shape==='fan')return palm(m,t,lod);
  trunk(m,t,lod);
  if(t.shape==='tiers'||t.shape==='spire'||t.shape==='sprays')return tiered(m,t,lod);
  cloud(m,t,lod);
}
