import {fruitCrown} from './fieldCrowns.js';
import {tails} from './shoreline.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {lobe} from './silkwork.js';
import {contour} from '../creatures/contour.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {joint,bead,gem,shade,loop,blossom,sides,brass,gleam,gold,teal,ice,red,cream,pink,pearl,rosette} from './forms.js';
import {ink,coronet,tuft,frown,gaze,blush,pad,sculpture,tau,snow} from './finish.js';
import {plume} from './flight.js';

function batWing(m,p,s,d){
  const fore=[0,.04,.021],wrist=[(s.fig?.225:.302)*d,s.fig?.237:.291,.021];
  const grove=s.fig&&s.local;
  const tip=[d*(grove?.721:s.fig?.687:.559),grove?.211:s.fig?.174:.541,-.082];
  const digits=grove?[tip,[d*.619,-.103,-.084],[d*.49,-.271,-.019],
    [d*.32,-.439,-.068],[d*.019,-.188,-.08]]:[tip,[d*.522,.132,-.063],[d*.453,-.073,-.071],
    [d*.299,s.fig?-.256:-.201,-.119],[d*.024,-.165,-.087]];
  if(s.fig&&!grove)digits.splice(1,3,[d*.536,-.034,-.091],[d*.395,-.219,-.101],[d*.196,-.317,-.143]);
  if(!s.fig)digits.splice(1,3,[.617*d,.207,-.073],[d*.526,-.014,-.027],[d*.267,-.229,-.101]);
  const vein=s.fig?0xdd9230:0x302538,web=s.fig?0xad3d7a:0x456f2a;
  m.curve([[...fore,.041,p.c],[d*.078,.173,.007,.047,p.c],[...wrist,.031,p.k],
    [d*.364,s.fig?.244:.373,-.022,.022,p.c],[...tip,.004,vein]],8);
  m.curve([[...wrist,.023,p.k],[d*.198,wrist[1]+.066,.021,.018,vein],
    [d*.216,wrist[1]+.099,.04,.002,cream]],6);
  for(let i=0;i<4;i++){
    const a=digits[i],b=digits[i+1],u=wrist;
    const rows=[];
    for(let j=0;j<=5;j++){
      const f=.004+.996*j/5;
      rows.push([a,b].map(v=>v.map((x,k)=>u[k]+(x-u[k])*f)));
    }
    // The skin bows away from the bones between two fingers.
    const at=vane(m,rows,web,vein,{camber:grove?.052:.031,vein:shade(web,1.226)});
    m.sweep(rows.map(([a],j)=>[...a,.018-.002*j,s.fig?gold:ink]),6);
    if(!m.coarse)m.curve([.13,.4,.621,.793,.95].map(v=>[...at(v,.522,.005),.004,vein]),5);
    if(i!==3){
      const x=at(.623,.432,.013);
      m.ellipsoid(...x,.031,.043,.011,s.fig?gold:0xb3df3b,9,5);
      m.ellipsoid(x[0],x[1],x[2]+.009,.019,.029,.009,s.fig?pink:0x497427,7,4);
    }
  }
  m.tri(fore,wrist,digits.at(-1),web);
  if(!s.fig){
    for(let i=0;i<3;i++){
      const [x,y,z]=digits[i];
      m.curve([[x*.86,y*.921,z,.019,ink],[x,y,z,.029,p.c],[x+.056*d,y+.071,z+.069,.002,cream]],7);
    }
  }
}
function feelers(m,p,s){
  for(const d of sides){
    const col=s.atlas?gold:s.thorn?0x529236:ink;
    const a=.074+.043*p.beat;
    m.curve([[d*.059,.141,.044,.019,col],[d*.121,.281,.046,.016,col],
      [d*.221,.344,.027+a,.013,col],[d*.264,.303,.101,.009,col],[d*.216,.269,.136,.003,col]],7);
    if(s.atlas||s.thorn){
      for(let i=0;i<5;i++){
        const y=.206+.029*i,x=.074+.027*i;
        plume(m,x*d,y,.046,.022,.116-.006*i,col,-d*.047,.111,gleam);
        plume(m,x*d,y,.046,.022,.103-.006*i,col,-d*1.521,.111,gleam);
      }
    }
    if(s.orchid)plume(m,.04*d,.169,.076,.046,.137,0x275331,-d*.669,.282,0x8cca50);
  }
}

function butterfly(m,p,s){
  const {c,k,drive,beat,prep}=p;
  const upper=s.mirage?cream:s.orchid?0xf097ba:0xfde2a3;
  const plate=chip=>{
    const rows=[[-.361,0,0,c,-.043]];
    for(let i=0;i<=4;i++){
      const r=.067+.026*i,h=-.323+.064*i;
      rows.push([h,r,r*.839,i%2?c:k],[h+.036,r+.016,r*.839+.012,c],[h+.047,r,r*.776,shade(c,.68)]);
    }
    rows.push([.039,.157,.117,c],[.102,0,0,c]);
    m.lathe(rows,14,true,true);
    if(!chip)for(let j=-3;j<=3;j++)tuft(m,.046*j,-.008,.173-.009*j*j,.646,j>0?1:-1,upper,cream,Math.PI+j*.406);
  };
  if(s.thorn)joint(m,p,0,0,-.093,.081,.107,plate);else plate(false);
  for(const d of sides){
    const hand=chip=>{
      const z=.183+(d<0?.291*drive:.071*drive);
      m.curve([[d*.097,-.068,.067,.028,c],[d*.22,-.146,.121,.022,k],
        [d*.228,-.216+.279*prep,z,.016,ink],[d*.193,-.183+.274*prep,z+(chip?0:.074),.004,cream]],7);
    };
    if(!s.thorn&&d<0)joint(m,p,1,d*.222,-.148+.231*prep,.152+.277*drive,.076,hand);
    else hand(false);
  }
  m.group(0,.091,.093+.111*drive,.064*beat,()=>{
    contour(m,[[-.167,0,0,0],[-.102,.132,-.083,.133],[-.027,.201,-.114,.17],
      [.073,.184,-.119,.143],[.116,.16,-.092,.086],[.157,.092,-.062,.051],[.174,0,-.017,-.017]],
      upper,{n:16,back:shade(upper,.87),belly:shade(upper,.663)});
    feelers(m,p,s);
    for(const d of sides){
      gaze(m,d*.08,.012,.147,.039,1.097,ink,.347);
      blush(m,d*.131,-.027,.127,.039,.617);
      if(!s.orchid)for(let j=0;j<3;j++)tuft(m,d*(.136+.029*j),.059-.042*j,.022,.454,d,j===1?cream:upper,cream,-d*(1.271+.347*j));
    }
    if(s.atlas)m.group(0,.127,.077,0,()=>coronet(m,.081,red));
    if(s.orchid)blossom(m,0,.144,.083,.103,pink);
    if(s.thorn)joint(m,p,1,0,-.063,.166,.071,chip=>{
      if(!chip)for(const d of sides)m.sweep([[d*.034,-.046,.153,.018,brass],[d*.052,-.077,.211,.016,gold],
        [d*.019,-.104,.237,.001,brass]],7);
    });
    else if(s.orchid)joint(m,p,2,0,-.066,.193,.073,chip=>{
      m.curve([[0,-.037,.149,.009,ink],[.019,-.056,.192,.009,ink],
        [-.017,-.072,chip?.196:.229+.16*drive,.007,ink],[0,-.059,chip?.21:.257+.16*drive,.002,ink]],6);
    });
    else m.curve([[-.039,-.036,.149,.008,ink],[0,-.059,.16,.012,ink],[.039,-.036,.149,.007,ink]],6);
  },1,.243*drive);
}
function fruitBat(m,p,s){
  const {beat,c,k,drive}=p;
  joint(m,p,0,0,-.103,.113,.14,chip=>{
    m.lathe([[-.301,0,0,ink,-.049],[-.262,.113,.107,c,-.04],[-.148,.168,.147,c],
      [-.022,.208,.182,k],[.063,.177,.13,c],[.127,0,0,c]],16,true,true);
    if(!chip){
      for(let i=-2;i<=2;i++)tuft(m,i*.062,-.059,.093-.011*i*i,.58,i>0?1:-1,s.fig?0xaa508c:0x633463,pink,Math.PI+.412*i);
      gem(m,0,-.137,.209,.068,gold);
      if(!s.fig)for(let j=0;j<5;j++){
        m.group(0,-.051,.036,(j-2)*.625,()=>{
          vaneTip(m,[0,.118,.019],[0,.017,.233],[0,-.112,.244],
            [.083,.018,.016],0x4d8f28,0x9ecd3b);
        });
      }
    }
  });
  for(const d of sides)pad(m,d*.092,-.267,.046,.052,c,cream);
  m.group(0,.106,.098+.142*drive,.092*beat,()=>{
    contour(m,[[-.211,0,.041,.041],[-.147,.133,-.096,.141],[-.063,.223,-.13,.185],
      [.023,.232,-.153,.198],[.132,.182,-.114,.14],[.184,.147,-.099,.089],
      [.219,.083,-.082,.013],[.241,0,-.033,-.033]],c,{n:16});
    for(const d of sides) {
      m.group(.141*d,.111,.037,.506*d,()=>pinna(m,d,.079,s.fig?.169:.204,c,pink,true));
      gaze(m,d*.114,.018,.198,.048,1.143,s.fig?0x8d1f32:0x2a3b35,.428);
      blush(m,d*.169,-.032,.163,.041,.73);
    }
    joint(m,p,1,0,-.081,.224,.093,chip=>{
      const h=.041+drive*.053;
      m.ellipsoid(0,-.08,.196,.087,h,.047,ink,11,7);
      if(!chip)for(const d of sides)m.sweep([[.043*d,-.046,.218,.018,cream],[.047*d,-.061,.227,.018,cream],[.049*d,-.092-.031*drive,.241,.001,cream]],7);
      bead(m,0,-.031,.231,.032,0xf08491);
    });
    if(s.fig)joint(m,p,2,0,s.local?.438:.267,.017,s.local?.223:.123,chip=>{
      if(chip)return;
      if(s.local)return fruitCrown(m,p);
      for(let i=-1;i<=1;i++){
        m.ellipsoid(.12*i,.217-.046*i*i,.067,.067,.084,.069,0xb42d74,11,6);
        m.rod(.12*i,.268,.067,0,.353,0,.013,gold,6);
      }
      rosette(m,0,.328,0,.227,0x6a991e,6,.19);
    });
    else m.group(0,.164,.043,0,()=>{
      coronet(m,.094,0xad327f);
      for(let j=0;j<4;j++){
        m.group(0,.052,0,j*1.571,()=>{
          vaneTip(m,[0,0,.031],[0,.087,.136],[0,.096,.212],[.056,0,.019],0x427625,0x96d23d);
        });
      }
    });
  },1,.163*drive);
  if(!s.fig)joint(m,p,2,0,-.189,.156,.087,chip=>{
    if(chip)return;
    blossom(m,0,-.181,.171,.064,cream);
    if(drive>.28)for(let i=0;i<5;i++)bead(m,.073*Math.sin(i*2.88),-.147+.026*i,.257+drive*.074*i,.016,gleam);
  });
}

export function flutter(m,p){
  const {key,t,drive,prep,c}=p;
  const fig=key==='sultan_of_figs',fruit=fig||key==='mangosteen_marshal';
  const s={thorn:key==='needlewing_matriarch',atlas:key==='atlas_moth_empress',orchid:key==='orchid_veil',
    mirage:key==='orchid_mirage',fruit,fig,local:p.form?.lair};
  const flap=Math.sin(t*(p.rage?8.731:6.392)),y=(s.mirage?.671:s.atlas?.631:.548)+.068*Math.sin(t*4.37)-.124*drive;
  m.group(0,y,.261*drive-.111*prep,0,()=>{
    for(const d of sides)m.group(d*.126,.016,-.068,d*(.108+.422*flap+.424*drive-.244*prep),()=>{
      const wing=chip=>sculpture(m,'silkwings/'+(p.form?.id??key)+'/'+d+'/'+chip,q=>{
        q.group(0,0,0,0,()=>{
          if(!chip)tails(q,p,s,d);
          if(fruit)batWing(q,p,s,d);
          else{
            lobe(q,d,s,true);lobe(q,d,s,false);
            if(s.thorn&&!chip)for(let i=0;i<3;i++){
              const y=.218-.117*i;
              vaneTip(q,[.211*d,y,.05],[d*.371,y+.02,.052],[d*.532,y-.048,.006],[d*.014,.017,.003],gold,brass);
            }
          }
        },chip?.691:1);
      });
      if(!fruit&&d>0)joint(m,p,s.thorn?2:0,.379,.169,.019,.164,wing);else wing(false);
      if((s.atlas||s.mirage)&&d<0)joint(m,p,2,-.387,-.193,.026,.127,chip=>{
        if(chip)return;
        for(let i=0;i<6;i++){
          const x=i*.047+.174;
          const y=-.122-i*.016;
          vaneTip(m,[-x,y,.012],[-x-.046,y-.067,.014],[-x-.081,y-.124,.016],
            [.02,-.008,0],s.atlas?0xf78b22:pink,cream);
          if(drive>.206)bead(m,-x-.144,-.211-.087*Math.sin(i),.079+drive*.224,.017,gleam);
        }
      });
    },1,-.083,d*(.123*flap-.212*drive));
    if(s.fruit)fruitBat(m,p,s);else butterfly(m,p,s);
  },1,.243*drive-.092*prep);
}
