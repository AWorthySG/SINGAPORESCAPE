import {sides,shade} from '../creatures/shapes.js';
import {plate} from '../creatures/contour.js';
import {vaneTip} from '../creatures/vanes.js';

// The raised portions of a tail are very different across species.
// Anchor at the sacrum, then grow a C, a question mark or a whip.
export function lizardTail(m,p,tail,c,k,a){
  const {stage,habitat}=p.form||{};
  const tile=p.key==='tessera_gecko',shelter=p.key==='shelter_gecko';
  const sun=p.key==='sunstone_agama',fern=p.key==='fern_sail_lizard',skink=p.key==='plankwalk_skink';
  const high=stage==='ancient',old=stage==='elder';
  const rows=tail.map(([x,y,z,r,h],i)=>{
    const f=i/(tail.length-1),w=Math.min(i/3,1);
    if(tile){
      const angle=f*4.86;
      x=.287*(1-Math.cos(angle))+.081*f;
      y+=f*f*.236;
      z=-.151-.414*Math.sin(Math.min(1,.88*f)*Math.PI)-.149*f;
      h=[0x267d7e,0x16afa2,0xf5c83d,0x167296][i%4];
      r*=1+w*(1.021+.283*Math.sin(i*2.2));
    }else if(shelter){
      x=-x*.713;y+=.202*f*f;z-=.126*f;
      r*=1+.241*w;
    }else if(fern){
      z-=.317*f;x*=1.114;y+=.093*Math.sin(f*4.776)*w;
    }else if(skink||sun){
      const th=f*(skink?3.697:5.664);
      x=(skink?-.437:.288)*(1-Math.cos(th));
      z=-.146-.437*Math.sin(f*Math.PI*.872)-.258*f;
      y=.019+f*f*(skink?.379:.494);
      r*=1-w*(skink?.251:.098);
    }else{
      x*=habitat?-1:1;
      y+=f*f*(high?.354:old?.038:.283)+(habitat?.152*f:0);
      z-=f*(old?.373:high?.206:.14);
      if(old)r*=1+.421*w;
    }
    return [x+a*f*f,y,z,r,h];
  });
  m.curve(rows,m.coarse?6:10);
  if(tile)for(let i=3;i<rows.length-1;i++){
    const [x,y,z,r]=rows[i];
    m.group(x,y,z,-.331*i,()=>{
      m.lathe([[r*.46,r*.56,r*.56,0x144467],[r*.87,r*.72,r*.72,0x154b72],
        [r*1.146,r*.446,r*.446,i%2?k:0x6ee4be],[r*1.29,0,0,k]],4,true,true);
    });
  }
  if(fern||high||sun)for(let i=3;i<9;i++){
    const [x,y,z,r]=rows[i];
    for(const d of sides)vaneTip(m,[x,y+r*.37,z],
      [x+.034*d,y+r*1.59,z-.013],[x+d*(.073+r),y+r*2.093,z-.067],
      [.015*d,.007,.041],sun?0xf38c15:k,shade(c,.684),[0,1,0]);
  }
}

export function mosaic(m,skin){
  for(const d of sides)for(let i=0;i<6;i++)for(let j=0;j<(m.coarse?1:2);j++){
    const z=-.247+.091*i+.039*j;
    const pigment=[0x147cbd,0xebc738,0x2bcbab][(i+j)%3];
    const a=(.291+.512*j)*d;
    plate(m,skin,z,a,.061,.316,0x16416c,.013);
    plate(m,skin,z,a,.048,.261,pigment,.024);
  }
}

// Resting angle of neck, axial extension, counterweight at tip, bend
// through the middle of the tail, distance between the forefeet.
const movement={
  young:[.087,-.089,.17,.19,-.032],wild:[.024,.057,.384,.056,0],
  feral:[-.037,.137,.079,.402,.073],elder:[.149,-.014,.149,-.127,.043],
  dire:[.071,.116,.497,.246,.067],ancient:[.219,.03,.54,.094,.021],
  mythic:[.201,.084,.356,.327,.046],primordial:[.033,-.041,.102,-.104,.081],
  eternal:[.151,.125,.573,.243,.008],celestial:[.251,.036,.173,.326,.034],
  divine:[.109,.115,.561,-.122,.092],
};
// Sweep, downstroke, asymmetric bank, shell rise and neck rotation.
const stroke={
  local:[.247,.053,.028,.272,-.128],young:[-.343,.286,.139,.234,.278],
  wild:[.458,.141,-.153,.218,-.187],feral:[.76,.307,.166,.253,.15],
  elder:[.11,.239,-.054,.321,.213],dire:[.494,.628,.162,.291,-.096],
};
const ocean={
  local:[.63,.083,-.267,.289,.289],young:[.314,.572,-.19,.263,-.33],
  wild:[-.306,.526,.074,.211,.264],feral:[.02,.062,.03,.259,-.276],
  elder:[.683,.277,.237,.28,-.215],dire:[-.106,.579,-.18,.351,.248],
};
// Reach of the free end, depth of the bend, turn at the hip, taper,
// throat clearance, foreleg spread and offset of the leading hand.
const trails={
  wildform_saltwater_crocodile:[.619,.964,1.951,1.112,.074,.063,.082],
  wildform_feral_saltwater_crocodile:[1.194,.804,2.317,1.108,.032,.067,-.077],
  wildform_komodo_dragon:[.947,.601,3.274,.913,.121,-.032,-.092],
  wildform_feral_komodo_dragon:[.756,.723,3.069,.867,.153,-.04,.063],
  celestial_saltwater_crocodile:[1.316,.991,2.214,1.126,.034,.037,.032],
  mythic_saltwater_crocodile:[.91,.653,3.067,1.076,.129,.089,-.073],
};
export function counterbalance(p){
  const {stage,habitat}=p.form||{};
  const [head,neck,tail,curl,splay]=movement[stage]||[0,0,0,0,0];
  const wet=p.key==='water_monitor',heavy=p.key==='komodo_dragon',turtle=p.key==='sea_turtle';
  if(turtle){
    const [sweep,bank,roll,dome,turn]=(habitat?ocean:stroke)[stage||'local']||stroke.local;
    return {head:(.091+head*.911+(habitat?.028:0))*(1-.746*p.hit),
      neck:neck+(habitat?.043:0),splay:splay+(stage==='wild'?(habitat?.116:.079):0),
      sweep,bank,roll,dome,turn:turn*(1-p.hit),rear:habitat?.931:stage==='wild'?.58:.771};
  }
  const [length=1,swing=.731,bend,girth=1,rise=0,width=0,pace=0]=trails[p.form?.id]||[];
  return {head:((heavy?.052:wet?.037:0)+head+(habitat?.049:0)+rise)*(1-.746*p.hit),
    neck:neck+(habitat?.043:0),tail:tail+(wet?.309:0)+(habitat?.126:0),
    curl,side:habitat?-1:1,splay:splay+(habitat?.032:0)+width,
    length,swing,bend,girth,pace:pace*(1-p.hit)*(1-(p.walk||0))};
}
