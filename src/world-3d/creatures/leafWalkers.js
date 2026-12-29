import {undyed} from '../paint/palette.js';
import {eye,dark,sides,shade} from './shapes.js';
import {vane,vaneTip} from './vanes.js';
import {limb} from './detail.js';
import {contour,marking,rosette} from './contour.js';

// The lamina folds down the centre. Smaller lobes and inset veins
// interrupt the margins so a leaf insect reads correctly from above.
function blade(m,d,x,y,z,length,width,lobes,c,fold=.18){
  const rows=[],n=lobes*2+2;
  for(let i=0;i<=n;i++){
    const t=i/n;
    const l=width*(.008+Math.sin(t*Math.PI)**.774)*(i%2?.93:.75);
    const mid=x+d*length*(.28*t+.117*Math.sin(Math.PI*t));
    const v=y+length*(fold*t+.066*Math.sin(t*3.1416));
    rows.push([[mid-d*l*.71,v-.126*l,z-t*length],[mid+d*l*1.09,v-.379*l,z-t*length+.22*l]]);
  }
  const ink=shade(c,.562),lit=shade(c,1.44);
  const at=vane(m,rows,c,ink,{axis:[0,1,0],camber:width*.26,vein:lit});
  const rib=[];
  for(let j=0;j<=n;j++)rib.push([...at(j/n,.397,.005),.01*(1-.79*j/n),lit]);
  m.sweep(rib,5);
  if(!m.coarse)for(let j=1;j<=lobes;j++)for(const side of sides){
    const t=(2*j-1)/n;
    m.sweep([[...at(t,.393,.005),.004,lit],[...at(t+.057,.399+.257*side,.005),.003],
      [...at(t+.125,side>0?.944:.045,.003),.001]],4);
  }
}
export function hopper(m,p){
  const {t,hit,step}=p,{stock=p.key,reach=1,fan=1,rays=3}=p.form||{};
  const leaf=stock==='jade_leaf_insect',dry=p.art==='wildform_jade_leaf_insect';
  const c=dry?0xbd6924:leaf?0x50872e:0x7da02a;
  const back=dry?0xf39824:leaf?0x8fbd35:0xb3d83b;
  const under=leaf?0xb9d361:0xffdf63,deep=shade(c,.55);
  const {stage,habitat}=p.form||{};
  const elder=stage==='elder',ancient=stage==='ancient';
  const spread=ancient?.246:elder?.142:habitat?.19:0;
  const dy=.28+.021*Math.sin(5*t)+.076*hit;
  m.group(0,dy,-.023,0,()=>{
    const skin=contour(m,[[-.52,0,.084,.084],[-.434,.081,.009,.139],
      [-.271,leaf?.172:.109,-.053,.131],[-.065,.107,-.076,.123],
      [.03,.104,-.087,.161,.13,back],[.15,.093,-.061,.162,.11,c],
      [.206,0,.065,.065]],c,{belly:under,side:back});
    for(const d of sides){
      for(let j=0;j<5;j++){
        const u=-.111-j*.072;
        marking(m,skin,[[u,d*.39,.006],[u-.02,d*1.48,.009],[u+.013,d*2.67,.003]],deep);
      }
      if(leaf){
        m.group(0,.044,.026,0,()=>blade(m,d,.019*d,.044,.004,.583,dry?.169:.25*fan,
          4+rays%3,back,dry?.631:.344),1,hit*.34,-d*((dry?.467:.22)+.156*hit));
      }else{
        if(stage||habitat){
          for(let i=0;i<Math.max(1,Math.min(rays-2,4));i++){
            const j=(.062+.051*i)*Math.min(1.21,fan)+spread*(i+1)*.167;
            vaneTip(m,[.049*d,.107,.096],[d*j,.194+.117*hit+spread*.419,-.146],
              [d*(j+.042*hit+spread*.52),.139+.044*i+.164*hit+spread*(habitat?1.042:.639),-.547*reach+.046*i],
              [.083*d,.036,-.021],i%2?back:c,under,[0,1,0]);
          }
        }
        vaneTip(m,[d*.054,.091,.14],[d*.085,.14,-.157],[d*.051,.104,-.51*reach],
          [d*.075,-.039,0],c,under,[0,1,0]);
      }
    }
    const lunge=.087*hit;
    m.group(0,.098,.178+lunge,.099*Math.sin(t*4),()=>{
      const head=contour(m,[[-.099,0,.027,.027],[-.041,.116,-.071,.166],
        [.037,.132,-.129,.196,.29,back],[.123,.1,-.148,.161,.39],
        [.156,.052,-.108,.044],[.177,0,-.061,-.061]],back,{belly:under,bib:-.337});
      for(const d of sides){
        const x=d*.093;
        rosette(m,head,.075,d*1.926,.029,.17,deep);
        m.group(x,.081,.076,d*.57,()=>{
          m.ellipsoid(0,0,0,.068,.078,.064,deep,9,6);
          eye(m,0,0,.041,.054,false,0x8f5521);
        });
        m.sweep([[x*.58,-.056,.113,.034,under],[x*.537,-.125,.166,.032,c],
          [x*.163,-.159,.144,.006,deep]],6,true);
        const end=[x*(leaf?2.37:1.91)+d*(.448*spread+(habitat?.086:0)),.197+.249*reach-(habitat?.121:0),.152+.024*d*Math.sin(t*3.67)];
        m.curve([[x*.47,.132,.051,.018,c],[x,.261,.118,.011,deep],
          [end[0]*.87,.87*end[1],.136,.01],[...end,.004]],6);
        if(leaf||ancient)for(let j=1;j<4;j++){
          const k=j/4;
          const bx=x+(end[0]*.87-x)*k,by=.261+(.87*end[1]-.261)*k;
          m.sweep([[bx,by,.13,.011,deep],[bx+d*.061,by+.036,.132,.023,c],
            [bx+d*.083,by+.091,.142,.001,under]],5,true);
        }
      }
    },leaf?.79:.989,.011+.241*hit);
  },1,-.122*hit);
  for(const d of sides){
    for(let i=-1;i<=1;i++){
      const a=d*(i?-1:1)*step,front=i===1;
      const x=.08*d,z=.109*i-.05;
      let k=[d*(.228+.036*fan),dy+.022,z+i*.162+.027*a];
      const foot=[d*(.34+.026*i),.019+.073*Math.max(0,a),z+i*.261+.118*a];
      if(!leaf&&i===-1){
        // Locust femur folds back past the wing cases. The tibia
        // straightens on the leap and stays planted between strides.
        k=[(.189+.319*spread)*d,dy+.197+(elder?.102:0)-.176*hit,-.327-.039*a];
        foot[0]=d*(.28+spread*.379);foot[2]=-.076+.119*a-.318*hit;
        m.sweep([[x,dy,z,.03,deep],[.162*d,dy+.067,-.142,.066,under],
          [k[0],k[1]-.042,k[2]+.058,.039,back],[...k,.023,deep]],9,true);
        m.sweep([[...k,.021,deep],[k[0]+d*.064,dy*.75,-.184-.153*hit,.025,c],
          [...foot,.009,deep],[foot[0],foot[1],foot[2]+.087,.001]],6,true);
      }else{
        if(front){foot[1]+=.141*hit;foot[2]+=.183*hit}
        limb(m,x,dy,z,k,...foot,.021*fan,c);
        if(leaf)vaneTip(m,[x,dy,z],k.map((v,j)=>v+(j===1?.007:0)),foot,[0,.062,.047],back,deep);
      }
    }
  }
}

// Each resting guard changes the angle of the paired raptorial limbs
// independently. The striking joint and tibial teeth follow that pose.
const guards={
  young:[-.049,-.063,.041],wild:[.063,.087,.16],feral:[.158,.043,-.104],
  elder:[.041,.086,-.159],dire:[.131,.163,.032],ancient:[.127,.09,.139],
};
export function flowerMantis(m,p){
  if(p.form?.stock==='bluecoat_mantis')return undyed(m,()=>arms(m,p));
  return arms(m,p);
}
function arms(m,p){
  const {t,step,hit}=p,{stock=p.key,fan=1,reach=1,mane=1,rays=3}=p.form||{};
  const blue=stock==='bluecoat_mantis',bud=stock!=='praying_mantis';
  const {habitat,stage}=p.form||{};
  const [wide,lift,offset]=blue?[.137,.096,.12]:guards[stage]||[0,0,0];
  const c=blue?0x1d60ae:bud?0xd96093:0x6c9729;
  const rim=blue?0x245185:bud?0x8e244f:0x2a4c23;
  const edge=blue?0x7fe7d8:bud?0xffc8d7:0xbae64b;
  const y=.273+.024*Math.sin(4.1*t),z=.137+.243*hit,v=.585+lift*(1-.701*hit)-.176*hit;
  m.group(0,y,-.064,0,()=>{
    const back=contour(m,[[-.437,0,.159,.159],[-.389,.081,.072,.193],[-.274,.144,-.019,.176],
      [-.17,.119,-.075,.122],[-.081,.076,-.053,.066],[.074,.059,-.037,.067],[.141,0,.048,.048]],
    c,{back:edge,belly:rim});
    for(const d of sides){
      for(let j=0;j<4;j++)rosette(m,back,-.146-.064*j,d*1.426,.021,.181,edge);
      vaneTip(m,[.056*d,.013,.043],[.139*d,.119,-.204],
        [d*.105,.192+(blue?.103:.031),-.481],[d*.063,.056,.006],edge,c,[0,1,0]);
      if(blue||habitat||stage==='dire'||stage==='elder'){
        const n=blue?5:stage==='dire'?4:3;
        for(let i=0;i<n;i++){
          const x=(.198+(blue?.069:.04)*i+wide)*d;
          const high=blue?.55:habitat?.131:stage==='dire'?.393:.293;
          const v=high-.077*i+.113*hit;
          vaneTip(m,[d*.052,.001,-.038],[.639*x,v*.694,-.237],
            [x,v,-.533+.071*i],[.066*d,.049,.018],i%2?c:edge,rim,[0,1,0]);
        }
      }
      if(bud&&!blue)for(let i=0;i<2;i++){
        vaneTip(m,[.04*d,.012,-.041],[.141*d,.146,-.103-.126*i],
          [d*(.22+.038*i),.166+.038*i,-.167-.118*i],[.04*d,-.048,.077],edge,c);
      }
    }
  });
  m.curve([[0,y,-.047,.061,rim],[0,y+.088,.033,.048,c],[0,v-.111,z-.029,.066],
    [0,v+.034,z,.054,edge]],10);
  for(const d of sides){
    for(let i=-1;i<=1;i+=2){
      const leg=[(.227+wide*.574)*d,y+.091,-.123+i*.177];
      const end=[(.324+wide*.691)*d,.016+.079*Math.max(0,step*i*d),-.142+i*.267+step*d*.076];
      limb(m,.077*d,y,-.116+i*.099,leg,...end,.025,c);
      if(bud)vaneTip(m,leg,[leg[0]*.34+end[0]*.66,y-.106,leg[2]*.34+end[2]*.66],[end[0]+.019*d,.089,end[2]-.058],
        [.054*d,.029,.022],edge,c);
    }
    const cock=p.windup?.18:0;
    const guard=(1-.85*hit)*(habitat?.117:-.042)*d;
    const spread=(wide+(habitat?.046:0))*(1-.81*hit);
    const tilt=(offset*d+guard)*(1-.641*hit);
    const elbow=[d*(.167+spread*.613),v-.187+tilt*.541,.196+hit*.214];
    const claw=[d*(.263+.109*cock+spread),v+.038+cock+tilt-.168*hit,.318+.357*hit];
    const end=[d*(.177+.017*reach+spread*.63),v-.18+cock+tilt+.059*hit,.449+.389*hit];
    m.sweep([[.04*d,v-.079,z,.026,c],[...elbow,.033,rim]],7,true);
    m.curve([[...elbow,.03,rim],[claw[0]*.911,claw[1]-.092,claw[2]-.061,.054,c],
      [...claw,.023,edge]],8);
    const at=u=>[claw[0]*(1-u)+end[0]*u+d*.023*Math.sin(u*3.14),
      claw[1]*(1-u)+end[1]*u,claw[2]*(1-u)+end[2]*u];
    m.curve([[...claw,.016,rim],[...at(.412),.038,edge],[...end,.021,c],
      [end[0]-d*.083,end[1]-(blue?.142:.058)*reach,end[2]-.037,.001,rim]],8);
    for(let j=0;j<Math.min(6,rays+1);j++){
      const [a,b,f]=at(.13+.69*j/Math.min(6,rays+1));
      m.sweep([[a,b,f,.014,c],[a-.062*d,b+.007,f-.022,.001,rim]],5,true);
    }
    if(blue) {
      vaneTip(m,claw,at(.427),[end[0]-.046*d,end[1]-.149,end[2]+.094],
        [.079*d,-.022,.036],edge,0x12448b);
    }else if(bud||habitat||stage==='feral')for(const j of sides)
      vaneTip(m,elbow,[claw[0]+d*(.028+.041*j),claw[1]-.095,claw[2]-.049],
        [claw[0]+d*(.034+.067*j),claw[1]+.034,claw[2]],[d*.055*fan,-.022,.021],edge,c);
  }
  m.group(0,v+.086,z+.019,.227*Math.sin(3.31*t),()=>{
    m.lathe([[-.134,0,0,rim,.074],[-.094,.086,.061,edge,.057],
      [.003,.151,.085,c,.011],[.076,.168,.095,edge],[.119,.101,.061,c],[.149,0,0]],12,true,true);
    for(const d of sides){
      m.group(d*.13,.043,.039,d*.51,()=>{
        m.ellipsoid(0,0,0,.062,.074,.057,rim,10,7);
        eye(m,0,.003,.032,.048,false,blue?0x316375:bud?0x923473:0x655020);
      });
      m.sweep([[.047*d,-.066,.088,.019,edge],[.033*d,-.104,.144,.017,c],
        [.006*d,-.128,.159,.002,dark]],6,true);
      if(blue||habitat&&!bud){
        vaneTip(m,[d*.046,.027,-.018],[d*.119,.166,-.096],
          [d*(blue?.225:.169),.293,-.266],[d*.062,.007,.016],edge,rim);
      }else if(bud)for(let i=0;i<4;i++){
        const x=d*(.071+.1*i);
        vaneTip(m,[d*.016,.006,-.044],[x*.58,.186-i*.077,-.073],
          [x*fan,(.315-i*.138)*mane,-.119],[d*.101,.067,.019],edge,c);
      }
      m.curve([[d*.047,.11,.051,.012,rim],[d*.087,.231,.016,.009],
        [d*.153,.144+.174*reach,-.012,.006],[d*.21,.17+.121*reach,.021,.001,edge]],5);
    }
  },1,.15*hit);
}
