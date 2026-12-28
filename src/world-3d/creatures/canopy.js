import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {shade,pearl,sides,dark} from './shapes.js';
import {vaneTip} from './vanes.js';
import {marking,rosette} from './contour.js';
import {ruff} from './detail.js';

// The patagium spans the wrist, ankle, flank and tail. Its leading edge
// follows the wrist, and its trailing edge bellies under the glider.
export function glideWeb(m,p,d,arm,ankle,h,c){
  const rain=p.key==='rainveil_colugo',red=p.key==='lychee_glider',nut=p.key==='my_nutmeg_glider';
  const rim=shade(c,1.359),belly=red?0xffc0b3:rain?0xf7ac6a:nut?0xfad59b:0xeab776;
  const edge=v=>{
    const f=Math.sin(Math.PI*v);
    return arm.map((x,j)=>x+(ankle[j]-x)*v+f*(j===0?(red?.019:.052)*d:j===1?-.061:-.082));
  };
  const at=(u,v)=>{
    const root=[.085*d,h+.061-.132*v,.117-.364*v];
    const tuck=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    const drop=(.098-.027*Math.cos(p.t*5))*tuck;
    return edge(v).map((x,j)=>x*u+root[j]*(1-u)+(j===1?-drop:j===2?.029*tuck:0));
  };
  surface(m,finish.skin,()=>{
    const n=m.coarse?4:9;
    const color=(u,v)=>shade(v>.91||v<.14?c:u>.867?rim:belly,1+.086*Math.sin(14*v-1.7*u));
    sheet(m,at,n,n,color,d<0);
    piping(m,edge,n,.016,c,6);
    piping(m,u=>at(u,0),n,.034,c,7);
    for(let j=1;j<5;j++){
      const v=j*.189;
      piping(m,u=>at(.261+.722*u,v+.124*Math.sin(Math.PI*u)),n,
        u=>.002+.005*Math.sin(u*Math.PI),shade(belly,.736),4);
    }
    if(rain)for(let i=0;i<7;i++){
      const [x,y,z]=at(i%2?.642:.871,.13+i*.111);
      m.ellipsoid(x,y,z,.019,.014,.022,pearl,6,4);
    }
    const [x,y,z]=ankle;
    vaneTip(m,[x,y,z],[.156*d,h-.122,-.348],[0,h-.078,-.457],[.029,.026,.074],rim,c,[0,1,0]);
  });
}

export function tufts(m,p,h,c,coat){
  const {key}=p;
  const loris=key==='slow_loris',bear=key==='sun_bear',squirrel=key==='plantain_squirrel';
  const shrew=key==='nutmeg_treeshrew',glider=/colugo|glider/.test(key);
  const coast=key==='coastal_cottontail',moon=key==='jade_hare',star=key==='comet_hare';
  const green=key==='fernfoot_hare',fog=key==='cloud_dome_bunny';
  const wink=Math.sin(p.t*4);
  if(bear){
    for(const d of sides){
      ruff(m,.178*d,h+.163,.111,d*.703,.216,.072,.132,c,shade(c,1.166),7);
      if(p.form?.stage==='ancient'){
        const amber=p.form.habitat==='russet';
        const mantle=amber?0xc66728:0x603c32;
        for(let j=0;j<7;j++){
          const a=.446+.383*j,x=d*.196*Math.sin(a),z=.182*Math.cos(a);
          const b=.053*Math.sin(j*1.328),hue=j%2?mantle:shade(mantle,1.31);
          const y=h+.183+b;
          m.sweep([[x*.72,y+.044,z*.717,.049,c],[x*1.08,y,z,.067,hue],
            [x*1.399,y-.117,z*1.248,.06,hue],[x*1.494,y-.224,z*1.446,.001,amber?0xeaa348:0x9c6548]],7,true);
          if(amber||!m.coarse)vaneTip(m,[x*.914,y+.041,z*.889],
            [x*1.176,y+.073,z*1.339],[x*1.527,y+.183+b,z*1.772],[.058*Math.cos(a),.007,-.064*d*Math.sin(a)],
            amber?0xf59c37:0x995547,mantle,[d*Math.sin(a),.129,Math.cos(a)]);
        }
      }
      ruff(m,.166*d,h+.078,-.135,d*2.17,-.074,.094,.106,c,shade(c,1.193),6);
    }
    return;
  }
  if(loris||squirrel||shrew||glider)for(const d of sides){
    if(loris){
      marking(m,coat,[[-.354,d*.1,.004],[-.207,.13*d,.034],[-.054,.13*d,.041],
        [.017,.13*d,.034],[.104,.13*d,.024]],shade(c,.568));
      ruff(m,d*.134,h+.027,.139,d*.771,.397,.085,.121,c,pearl,6);
    }else if(!glider){
      const zs=[-.323,-.264,-.176,-.067,.017,.087];
      const a=squirrel?1.033:.844;
      for(let i=-1;i<2;i++){
        const pigment=i===0?0xffe1a2:i<0?0x713222:shade(c,.573);
        marking(m,coat,zs.map((z,j)=>[z,d*(a+i*.192+.061*Math.sin(1.177*j)),j===0||j===5?.002:.015]),pigment);
      }
    }else if(key!=='lychee_glider')for(let i=0;i<5;i++){
      rosette(m,coat,-.336+.067*i,d*(.367+.193*(i%2)),.019,.111,
        key==='colugo'?0xdaa060:pearl,shade(c,1.232));
    }
  }
  if(bear||loris||glider||squirrel||shrew)return;
  for(const d of sides){
    const tint=green?0x83ba23:moon?0x8cceaf:star?0x8894ec:coast?0xde9051:fog?0x97aeef:0xd45283;
    const col=shade(c,1.246);
    ruff(m,d*.132,h+.067,.079,d*.637,.397,.072,.148,c,col,5);
    if(star||fog||moon||green)for(let i=0;i<3;i++){
      const [x,y,z]=coat(-.227+i*.059,d*.944);
      vaneTip(m,[x,y,z],[x+d*.033,y+.021,z-.076],
        [x+d*(.075-.011*i),y+.078+.023*wink,z-(star?.219:.135)],
        [.011,-.029,.021],i%2?col:tint,pearl,[.641*d,.641,.122]);
    }
    if(coast||key==='dawn_mochi_hare')for(let j=0;j<3;j++){
      const x=.052*d,y=h-.011+j*.023;
      vaneTip(m,[x*.5,y,-.343],[x*1.38,y+.013,-.419],
        [x*1.571,y+.031*j,-.514],[.025,.032,0],pearl,j===0?tint:shade(pearl,.787));
    }
  }
}

export function whiskerPad(m,p,skin,c,trim,bear,hare,loris){
  const key=p.key,cat=key==='lychee_glider',squirrel=key==='plantain_squirrel';
  const shrew=key==='nutmeg_treeshrew',coast=key==='coastal_cottontail';
  const cheek=loris?.137:shrew?.123:hare?.141:.129;
  for(const d of sides){
    if(loris||squirrel||shrew||cat||bear){
      marking(m,skin,[[-.129,d*.433,.004],[-.057,d*.534,.019],
        [.019,d*.614,.024],[.079,d*.714,.02],[.106,d*.854,.002]],bear?shade(c,1.141):trim);
    }
    if(hare||squirrel||loris||cat){
      ruff(m,d*cheek,-.054,.101,d*.812,.623,.056,.096,trim,shade(trim,1.103),4);
      if(hare&&!coast)rosette(m,skin,.095,d*1.676,.032,.176,0xf3958f,0xf8b5a4);
    }
    if(squirrel||shrew) {
      for(let j=0;j<3;j++)vaneTip(m,[d*.143,.116,-.081],[d*(.166+j*.015),.159,-.119],
        [d*(.179+j*.021),.224-.017*j,-.164],[.014,.001,.031],c,j===0?dark:shade(c,.683));
    }
  }
}
