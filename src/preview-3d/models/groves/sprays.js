import {crown,frill,lance,pair,polar,tau} from './foliage.js';
import {bough} from './timber.js';

// In the willow painting the hanging foliage is grouped into separate
// arching locks. Leave a window under every other arch for the fork.
export function willow(m,t,lod) {
  const {h,r,p,spin}=t;
  const n=7;
  for(let i=0;i<n;i++){
    const a=tau*i/n+spin;
    const y=h*(.687+.054*Math.sin(a*5)),u=r*(.496+.063*Math.cos(a*3));
    bough(m,t,i,a,u,y,lod,.285);
    m.group(...polar(a,u,y),a,()=>{
      crown(m,p,r*.375,h*.163,i,lod);
      // The outermost strips are darker than the centre of a frond.
      const count=lod?3:5;
      for(let j=0;j<count;j++) {
        const k=(j-(count-1)*.5)*2/(count-1);
        const length=h*(.352+.111*Math.sin(a*3+.41)+.055*Math.cos(a*4+j*1.126));
        const width=r*(lod?.177:.131)*(1-.177*Math.abs(k));
        const reach=r*(.411-.071*k*k);
        const rows=[
          [0,.167*h,0,width*.79,p[3]],
          [.173*k,.14*h,reach*.691,width,p[4]],
          [.273*k,.044*h,reach*.924,width*1.013,p[3]],
          [.318*k,-.219*length,reach,width*.925,p[2]],
          [.327*k,-.604*length,reach*.994,width*.723,p[1]],
          [.357*k,-.874*length,reach*.899,width*.471,p[1]],
          [.381*k,-length,reach*.828,.007,p[0]]
        ];
        m.sweep(rows,lod?5:7,true);
        if(lod)continue;
        for(let v=1;v<6;v++){
          const [x,y,z,d]=rows[v];
          const drop=v===1?.146:.26;
          const tone=v===1?4:v<4?3:2;
          for(const side of pair)m.group(x+side*d*.264,y,z+d*.827,side*.891,()=>{
            lance(m,d*.504,.037,d*.872,-drop,p[tone-1],p[tone]);
          },1,.164,side*.118);
        }
      }
    });
  }
  m.group(t.sway*.46,h*.853,0,spin,()=>{
    crown(m,p,r*.514,h*.15,spin,lod);
    if(!lod)for(let i=0;i<12;i++)m.group(0,h*.114,0,i*tau/12,()=>{
      lance(m,.146,.088,.571,-.209,p[3],p[4],true);
    });
  });
}

function needles(m,p,length,lod){
  // A rhu limb slopes under the weight of fine hanging sprays.
  const line=[[0,0,0,.039,p[0]],[0,.045,length*.403,.031,p[2]],
    [0,.01,length*.74,.019,p[2]],[0,-.084,length,0,p[4]]];
  m.sweep(line,lod?4:6,true);
  const num=lod?4:9;
  for(let j=1;j<=num;j++) {
    const k=j/num,size=.8+.207*Math.sin(k*3.1416);
    for(const d of pair)m.group(0,.065*Math.sin(k*3.14)-k*k*.069,k*length*.86,d*(1.351-.861*k),()=>{
      lance(m,.077*size,.023,.204*size,-.237*size,p[1],p[2]);
      if(!lod)lance(m,.031*size,.034,.219*size,-.216*size,p[3],p[4]);
    });
  }
}
export function branches(m,t,lod) {
  const {p,h,r,spin,shape,w}=t;
  const fine=shape==='sprays',meranti=t.id==='port_meranti_tree';
  const n=fine?12:meranti?8:10;
  // The leader continues above the last fork. The branches alternate in
  // height, unlike the continuous skirts on a yew or sea almond.
  m.sweep([[t.sway*.756,h*.57,0,h*.035,w[2]],[0,h*.753,0,h*.028,w[2]],
    [-.018,h*.858,0,h*.014,w[1]],[0,h*.952,0,.005,w[1]]],lod?5:8,true);
  for(let i=0;i<n;i++){
    const u=i/(n-1),a=i*2.4+spin,y=h*((fine?.278:.376)+u*(fine?.634:.517));
    const reach=r*(.959-.568*u+.197*Math.sin(3.63*u));
    const lift=h*(fine?.057:.079);
    m.group(0,y,0,a,()=>{
      if(fine){
        needles(m,p,reach,lod);
        if(!lod)for(const d of pair)m.group(0,.007,reach*.114,d*.358,()=>needles(m,p,reach*.729,lod));
        return;
      }
      const x=reach*.681;
      const limb=[[0,-lift,0,h*.033,w[1]],[0,-lift*.272,x*.46,h*.031,w[2]],
        [.033,.003,x*.773,h*.019,w[3]],[0,.025,x,.027,w[1]]];
      if(lod)m.sweep(limb,5);
      else m.curve(limb,7);
      for(let j=-1;j<=1;j++){
        const dx=(meranti?.26:.213)*reach*j,dy=lift*(j===0?.372:.081);
        const z=(j===0?.684:.551)*reach;
        if(j)m.rod(.033,0,x*.702,dx,dy,z,.028,w[1],6);
        m.group(dx,dy,z,j*.739,()=>{
          const size=reach*(j===0?.356:.307);
          crown(m,p,size,h*(meranti?.042:.055),i+j,lod);
          if(!lod){
            frill(m,p,size*1.072,9,-.081,i*.341+j);
            m.group(0,h*.041,0,.4,()=>frill(m,[p[0],p[2],p[3],p[3],p[4]],size*.79,7,-.112,spin));
          }
        });
      }
    });
  }
  m.group(0,h*.934,0,spin,()=>{
    if(!fine)crown(m,p,r*.312,h*.059,spin,lod);
    frill(m,p,r*(fine?.244:.313),lod?6:11,-.107,spin);
  });
}
