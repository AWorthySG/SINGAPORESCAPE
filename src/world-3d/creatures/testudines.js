import {sides,pearl,shade,gold} from './shapes.js';
import {vaneTip} from './vanes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {leaf,blossom} from '../field/details.js';

const edge=t=>[.884*Math.sin(Math.PI*t),-.884*Math.cos(Math.PI*t)];

// The vertebral column closes both ends. Each pair of costals shares an
// edge with one vertebra. Build the bevel inside the footprint of the
// plate, so the same colour break remains visible on a low detail actor.
export function scutes(m,p,w,l,h,c,rim){
  const {stock=p.key,stage,habitat}=p.form||{};
  const tile=stock==='my_tile_terrapin',moss=stock==='mangrove_terrapin',wave=stock==='tideline_terrapin';
  const hawk=stock==='hawksbill_turtle',sky=stock==='cloudstep_tortoise';
  const ancient=stage==='ancient',elder=stage==='elder';
  const taper=hawk?.203:wave?.117:moss?-.074:.026;
  const low=shade(c,.392),top=shade(c,1.287);
  const f=(x,z,r=0)=>{
    const u=Math.sqrt(Math.max(.012,1-.962*(x*x+z*z)));
    const rise=h*u*(1-.094*z);
    return [w*x*(1+taper*z),.012+rise+r,l*z-.023];
  };
  const paint=new Map();
  const pt=(x,z,r,tone)=>{
    if(!paint.has(tone))paint.set(tone,m.paint?.(tone)?.mid??tone);
    return [...f(x,z,r),x*h/w,Math.sqrt(Math.max(.012,1-.97*(x*x+z*z))),z*h/l+.067,paint.get(tone)];
  };
  const tri=(a,b,c)=>{m.vertex(...a);m.vertex(...b);m.vertex(...c);};
  function panel(loop,base,mid,height,outer=false){
    const n=loop.length;
    let x=0,z=0;
    for(const [u,v] of loop){x+=u;z+=v;}
    x/=n;z/=n;
    const centre=pt(x,z,height,mid);
    const band=outer?.644:tile?.761:.819;
    const series=(t,y,tone)=>loop.map(([u,v])=>pt(x*(1-t)+u*t,z*(1-t)+v*t,y,tone));
    const core=series(band,height*.481,base),wall=series(.96,.01,outer?base:rim);
    const seam=series(1,.001,low);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      tri(centre,core[i],core[j]);
      tri(core[i],wall[i],core[j]);tri(core[j],wall[i],wall[j]);
      tri(wall[i],seam[i],wall[j]);tri(wall[j],seam[i],seam[j]);
    }
    return [x,z,height];
  }
  const tip=hawk?.136:tile?.203:.177;
  const widths=[0,tip,.21,.262,.213,.281,.211,.239,.178,tip,0];
  const line=widths.map((r,i)=>[r,-.884*Math.cos(Math.PI*i/10)]);
  // A continuous dark shell underneath also closes the underside.
  m.lathe([[-.091,0,0,low],[-.066,w*.77,l*.77,rim,-.031],[-.006,w*.957,l*.961,rim,-.041],
    [.069,w*.938,l*.942,low,-.032],[h*.533,w*.721,l*.702,c,-.043],
    [h*.79,w*.416,l*.402,c,-.048],[h*.832,0,0,c]],18,true,true);
  for(let j=0;j<5;j++){
    const [a,b,e]=line.slice(2*j,2*j+3);
    const centre=[a,b,e];
    if(j!==4)centre.push([-e[0],e[1]]);
    centre.push([-b[0],b[1]]);
    if(j)centre.push([-a[0],a[1]]);
    const keel=tile?.039:(moss?.103:hawk?.051:.046)*(1.09-.12*Math.abs(2-j));
    const [,z]=panel(centre,j%2?shade(c,.859):c,tile?0x4ca2b0:top,keel);
    if(moss){
      const y=f(0,z,keel)[1];
      for(let i=-1;i<=1;i++)vaneTip(m,[.036*i,y-.064,z*l-.018],[.059*i,y+.027,z*l-.034],
        [.067*i,y+.091-.036*Math.abs(i),z*l-.092],[.029,.013,.014],0x54812a,0x92ba43);
    }
    for(const d of sides){
      const border=[e,b,a];
      if(j!==0)border.push(edge(.2*j));
      border.push(edge(.2*j+.1));
      if(j!==4)border.push(edge(.2*j+.2));
      const loop=border.map(([x,z])=>[d*x,z]);
      if(d<0)loop.reverse();
      const tone=tile?(j%2?0x356685:0x027568):shade(c,.921+.064*(j%3));
      const [u,v,y]=panel(loop,tone,tile?0x7fbfb4:shade(tone,1.22),tile?.046:.064);
      if(wave||tile||hawk){
        const q=f(u,v,y);
        m.group(...q,d*.636,()=>{
          if(tile)blossom(m,0,.006,0,.086,j%2?0xe86186:0xfae5a2,gold,6);
          else if(wave)for(let i=-1;i<=1;i++){
            bead(m,.031*i,.006,-.022*Math.abs(i),.024-.005*Math.abs(i),j%2?pearl:0xf9c64f);
          }
          else if(!m.coarse)m.ellipsoid(0,0,0,.06,.012,.033,0x713226,7,4);
        },1,-v*.546,-d*.368);
      }
    }
  }
  const count=tile?10:hawk?14:wave?12:11;
  for(const d of sides)for(let i=0;i<count;i++){
    const a=i/count,b=(i+1)/count;
    const x=t=>Math.sin(Math.PI*t)*d,z=t=>-Math.cos(Math.PI*t);
    const outside=t=>[x(t),z(t)],inside=t=>[x(t)*.87,z(t)*.87];
    const loop=[inside(b),inside(a),outside(a),outside((a+b)/2),outside(b)];
    if(d<0)loop.reverse();
    panel(loop,shade(rim,i%2?.801:.859),shade(c,i%2?1.001:1.131),.029,true);
    const t=(a+b)*.5,base=f(x(t)*.951,z(t)*.951,.026);
    if(hawk&&t<.669){
      const [x,y,z]=base,n=(ancient?.161:elder?.101:.058)+(habitat?.039:0);
      vaneTip(m,[x*.876,y+.021,z],[x+d*n*.4,y,z-n*.343],
        [x+d*n*.831,y-.052,z-n],[.016,.013,.061],i%2?0x84402a:c,rim);
    }
    if(!m.coarse)for(let j=0;j<2;j++){
      const s=a+.5*(b-a)*j,u=s+.5*(b-a);
      const left=f(x(s),z(s)),right=f(x(u),z(u));
      const l=[left[0]*.967,-.023,left[2]*.967],r=[right[0]*.967,-.023,right[2]*.967];
      m.quad(left,right,r,l,shade(c,i%2?.875:.784));
    }
  }
  if(moss||hawk||wave)for(const d of sides){
    // Mature mangrove shells carry a stand of epiphytes. Hawksbills
    // have ridged side scutes and pairs of exposed rear points.
    if(moss&&(habitat||elder||ancient)){
      const n=ancient?6:elder?4:2;
      if(ancient){
        const [x,y,z]=f(.233*d,-.136,.024);
        const x1=x+.09*d,y1=y+(habitat?.397:.358);
        m.curve([[x,y-.036,z,.056,0x623b24],[x+.043*d,y+.173,z-.056,.041,0x8c572c],
          [x-.016*d,y+.234,z-.083,.027,0x633521],[x1,y1,z-.091,.019,0xb07535]],7);
        for(let i=0;i<4;i++){
          const a=i*1.571+.38*d;
          leaf(m,x1,y1,z-.091,a,.171,i%2?0x77a836:0x458041,.367,.438);
        }
        if(d<0)blossom(m,x1,y1+.041,z-.079,.088,0xffdc62);
      }
      for(let j=0;j<n;j++){
        const u=d*(.378+.117*Math.sin(j*3.931)),v=-.393+j*.142;
        const [x,y,z]=f(u,v,.012),s=(habitat?.311:.213)*(.789+.187*Math.cos(6.786*j+d*1.277));
        m.curve([[x,y-.027,z,.037,0x435711],[x+.059*d,y+.074,z-.061,.033,0x827123],
          [x+d*s*.353,y+s*.829,z-.097,.015,0x9e963f]],6);
        leaf(m,x+d*s*.353,y+s*.791,z-.097,(1.521+.627*Math.sin(j*2.397))*d,s,habitat?0x9dbb41:0x639e3e,.413+.391*Math.cos(j),.513);
      }
    }
    if(hawk&&habitat){
      for(let i=0;i<3;i++){
        const [x,y,z]=f(.491*d,-.448+i*.291,.041);
        vaneTip(m,[x,y-.061,z+.073],[x+.064*d,y+.049,z],
          [x+.16*d,y+.092,z-.19],[d*.053,.027,.019],shade(c,1.2),rim);
      }
    }
  }
  if(hawk&&(elder||ancient)){
    const n=ancient?5:3;
    for(let i=0;i<n;i++){
      const [x,y,z]=f(0,.429-.277*i,.01);
      m.sweep([[x,y-.046,z,.063,c],[x,y+.054,z-.023,.071,rim],
        [x,y+(elder?.113:.211)-.014*i,z-.137,.005,c]],6,false);
    }
  }
  if(stock==='breakwater_shellback'&&habitat){
    for(const d of sides)for(let i=0;i<3;i++){
      const x=.28*d,y=.351-.06*i,z=-.196+.169*i;
      m.sweep([[x*.811,y-.059,z,.082,0x6e5e81],[x+.048*d,y+.043,z,.093,0xc589df],
        [x+d*(.191-.023*i),y+.249-.033*i,z-.047,.001,pearl]],5,false);
    }
  }
  if(wave){
    const n=habitat?5:4;
    const lip=[];
    for(let i=0;i<=n;i++){
      const u=i/n,v=u*2-1,bend=Math.sin(u*Math.PI),z=(habitat?-.211:.014)+.122*v;
      const [x,y,b]=f(v*.71,z,.011);
      const crest=(habitat?.32:.197)*bend+.121;
      const edge=[x+.064*bend,y+crest*.917,b+.09];
      lip.push([x+.071*bend,y+crest,b+.054,.025+.022*bend,pearl]);
      m.curve([[x,y-.038,b,.094,0x148791],[x+.048*bend,y+crest*.419,b-.134,.097,0x25a8a7],
        [x+.058*bend,y+crest*.852,b-.081,.078,0x56c9d0],[x+.071*bend,y+crest,b+.054,.056,0xabe2d5],
        [...edge,.037,pearl],[x+.058*bend,y+crest*.743,b+.047,.012,0x69bbe0]],8);
      if(i>0&&i<n)bead(m,x+.112*bend,y+crest+.053*i/n,b+.073,.031,pearl);
    }
    m.curve(lip,7);
  }
  if(stock==='watercress_terrapin')for(let i=0;i<6;i++){
    const a=1.0472*i;
    m.group(.211*Math.sin(a),.266,.219*Math.cos(a),a,()=>{
      const height=.206+.109*Math.cos(a*2.13);
      m.curve([[0,0,0,.029,c],[0,height*.42,.069,.025,0x5d937a],[0,height,.106,.012,0x8abd49]],6);
      for(let j=0;j<3;j++){
        const b=j*2.094;
        m.group(0,height,.106,b,()=>{
          m.ellipsoid(0,.012,.069,.084,.032,.109,shade(0x64ab36,1+.127*j),9,6);
          m.rod(0,.034,0,0,.047,.156,.007,0xb4e25e,5);
        },.829,-.128-.323*j);
      }
    });
  }
  if(stock==='blacktea_terrapin'){
    for(let i=-2;i<=2;i++){
      const x=.064*i;
      vaneTip(m,[x,.293,-.009],[x*1.5,.474,-.051],[x*2.837,.541+.07*Math.cos(1.573*i),-.218],
        [.109,.009,.044],i%2?0x436928:0x72a838,0xb0b93e);
      m.curve([[x,.303,-.009,.016,0x6b9038],[x*1.5,.467,-.034,.011,0xacc838],
        [x*2.837,.541+.07*Math.cos(1.573*i),-.218,.002,gold]],5);
    }
  }
  if(sky)for(let j=0;j<5;j++){
    const a=j*1.2566;
    const [x,y,z]=f(.496*Math.sin(a),.496*Math.cos(a),.021);
    m.group(x,y,z,a,()=>{
      m.curve([[-.121,-.062,0,.082,0x9dccff],[0,.04,0,.126,pearl],[.113,.076,0,.083,0xdaedff],
        [.138,.012,.065,.049,0xffffe3],[.082,.006,.081,.021,0xb5c8f8]],9);
    });
  }
}
