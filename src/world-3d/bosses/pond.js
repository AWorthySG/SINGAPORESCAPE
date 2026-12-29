import {undyed} from '../paint/palette.js';
import {carriages} from './backwater.js';
import {fen} from './mudflat.js';
import {contour,plate,rosette} from '../creatures/contour.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {toadBack,toadFace,throatSac,toes,foldedLeg} from '../creatures/amphibian.js';
import {joint,sides,bead,gem,gold,gleam,brass,leaf,blossom,pink,red,dark,cream,loop} from './forms.js';
import {blush,coronet,gaze,sculpture,tau,ink,rouge} from './finish.js';

const moss=0x7cb526,light=0xbcde39,lichen=0x669529,plum=0x6b2e72,rope=0xc64128;
function lawn(m,x,y,z,w){
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.118,.061,.093,lichen,11,6);
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      m.ellipsoid(.084*Math.sin(a),.028+.017*(j%2),.057*Math.cos(a),.056,.04,.052,j%2===0?light:moss,9,5);
    }
  },w);
}
function lotus(m,scale){
  // Two rings of cupped petals with alternating tips, above a yellow pod.
  m.group(0,0,0,0,()=>{
    for(let i=0;i<(m.coarse?7:12);i++){
      const inner=i%2;
      m.group(0,0,0,tau*i/(m.coarse?7:12),()=>{
        vane(m,[[[-.014,0,.008],[.014,0,.008]],
          [[-.043,.027,.043],[.043,.026,.043]],
          [[-.045,.061,.083-.03*inner],[.045,.061,.083-.03*inner]],
          [[-.022,.082+.017*inner,.086-.03*inner],[.022,.082+.017*inner,.086-.03*inner]],
          [[-.001,.098+.036*inner,.093-.039*inner],[.001,.098+.036*inner,.093-.039*inner]]],
          inner?0xff719d:0xee3987,inner?0xffe6e6:0xff9bc5,{camber:.013,vein:0xffced6});
      });
    }
    m.ellipsoid(0,.062,0,.052,.037,.052,gold,10,6);
    if(!m.coarse)for(let j=0;j<7;j++)bead(m,.028*Math.sin(7.92*j),.094,.028*Math.cos(7.92*j),.008,gleam);
  },scale,.431);
}
function pad(m,d){
  m.group(.141*d,.201,-.026,d*.426,()=>{
    const n=m.coarse?10:20,core=[0,0,0];
    let old;
    for(let i=0;i<=n;i++){
      const a=.273+(tau-.546)*i/n;
      const x=.153*Math.sin(a),z=.229*Math.cos(a)+.09;
      const edge=[x,.041*Math.cos(a)+.019*Math.sin(4*a),z];
      const bend=[x*.657,.041+.031*Math.sin(2*a),z*.668];
      if(old){
        m.tri(core,bend,old.bend,0x57892b);
        m.quad(old.bend,bend,edge,old.edge,i%3?moss:lichen);
        if(i%2===0||i===n)m.sweep([[0,.011,0,.009,light],
          [bend[0],bend[1]+.006,bend[2],.005,light],[...edge,.001,0xffed89]],5);
      }
      old={bend,edge};
    }
  },1,.293,-d*.358);
}
function tadpole(m,d,x,z,r,t){
  const stroke=Math.sin(t*7.79+d*2.047+z*26);
  m.group(x+.023*stroke,.067+.01*stroke,z,.328*d+.146*stroke,()=>{
    undyed(m,()=>{
      m.ellipsoid(0,-.054,-.018,.102,.016,.143,0x428f9d,12,5);
      m.curve([[-.068*d,-.047,-.119,.003,0x348bb1],[0,-.042,-.094,.008,0xaff1e1],
        [.074*d,-.048,-.133,.003,0x5fc6cd]],5);
    });
    m.curve([[0,0,0,.05,moss],[.043*d,.006,-.041,.031,lichen],[(.056+.047*stroke)*d,.041,-.096,.022,moss],
      [(.086+.109*stroke)*d,.066,-.183,.001,light]],7);
    m.ellipsoid(0,0,.016,.062,.053,.062,0xb7c735,9,6);
    m.ellipsoid(0,-.005,.024,.062,.045,.066,cream,9,6);
    for(const j of sides)gaze(m,.028*j,.017,.081,.016,0);
    blush(m,-.032,-.003,.078,.014,.463);
  },r);
}
function drum(m,p,chip){
  m.group(0,.171,.342,0,()=>{
    m.lathe([[-.127,0,0,ink],[-.113,.122,.12,brass],[-.061,.191,.151,plum],
      [.031,.203,.183,red],[.096,.204,.187,gold],[.119,.211,.19,cream],[.129,0,0]],15);
    if(!chip)for(let i=0;i<10;i++){
      const a=tau*i/10;
      m.group(0,0,0,a,()=>{
        m.rod(-.052,.091,.191,0,-.07,.166,.011,gold,5);
        m.rod(0,-.07,.166,.052,.091,.191,.011,gold,5);
        bead(m,0,-.063,.171,.017,gleam);
      });
    }
  },chip?.786:1,.191);
  if(!chip)for(const d of sides)m.curve([[d*.103,.234,.372,.046,plum],[d*.152,.181,.411,.033,plum],
    [d*.257,.041,.462,.018,0x703c89],[d*.299,.062,.439,.001,gleam]],8);
}
function bronze(m,p,chip) {
  if(chip) {
    m.frustum(0,0,0,.111,.124,.061,brass,11);
    return;
  }
  m.lathe([[-.137,.104,.102,brass],[-.116,.197,.183,gold],[-.087,.194,.181,gleam],
    [-.061,.157,.16,brass],[.019,.156,.154,0xe69327],[.115,.121,.119,gold],[.129,.111,.108,brass],
    [.159,.053,.049,brass],[.166,0,0]],16,true);
  loop(m,0,.201,0,.046,.059,.014,gold,11);
  for(let j=0;j<7;j++){
    const a=tau*j/7;
    m.group(.147*Math.sin(a),.034,.142*Math.cos(a),a,()=>blossom(m,0,0,0,.041,gold,brass));
  }
  m.ellipsoid(0,-.141,0,.047,.048,.048,dark,8,5);
}
function cheeks(m,p,s,chip){
  const face=s.quarry?0x72747c:s.stone?0xc1b192:s.jade?0x83c297:s.pond?0xbaca31:p.c;
  const lip=s.stone?0xe1cfad:0xffe49c;
  toadFace(m,face,lip,{boss:true,frown:!s.jade,drum:s.drum,stone:s.stone,
    brow:s.quarry?1.078:s.stone?.963:s.jade?.882:s.pond?1.062:.956,
    gaze:s.jade?0x43b789:s.pond?0xf39117:0xc9bd59,ridge:s.drum?.014:s.stone?.009:0});
  for(const d of sides){
    if(s.quarry&&!chip){
      m.ellipsoid(.184*d,.199,-.01,.114,.059,.118,moss,9,5);
      m.curve([[.063*d,.201,.012,.041,0x5f8822],[.092*d,.301,-.091,.031,lichen],
        [.127*d,.329,-.156,.002,light]],7);
      for(let i=0;i<3;i++)bead(m,(.187+.039*i)*d,.182,.084,.024,i===2?0xe6ba34:lichen);
    }
  }
  if(s.stone&&!chip){
    lawn(m,0,.178,-.081,.968);
    for(const d of sides){
      m.ellipsoid(.108*d,.129,-.103,.054,.041,.058,lichen,7,4);
      m.ellipsoid(.142*d,.132,-.098,.034,.027,.038,light,7,4);
    }
  }
  if(s.drum||s.pond)m.group(0,.169,.021,0,()=>coronet(m,s.pond?.103:.127,s.pond?0xb76629:0xb76bd0),1,.281);
  if(s.pond&&p.form?.lair&&!chip){
    for(const d of sides)for(let j=0;j<4;j++)
      vaneTip(m,[.117*d,.151,-.038],[d*(.147+.046*j),.233,-.117],
        [d*(.187+.081*j),.357-.049*j,-.26],[.051*d,.016,.034],j%2?pink:0xdb3744,gleam);
  }
  if(s.pond){
    for(const d of sides)for(let j=0;j<4;j++)bead(m,d*.201,.163-.034*j,-.034,.034,j%2?light:moss);
  }
}
function tongue(m,p,stone,pond,chip){
  const t=p.drive;
  const lip=-.041-(pond?.018:0)-.071*t;
  for(const d of sides){
    m.curve([[.245*d,-.014,.163,.003,ink],[.189*d,-.036,.208,.011,ink],
      [.097*d,-.037,.249,.012,ink],[0,-.024,.268,.009,ink]],6);
    m.curve([[.219*d,-.036,.157,.009,cream],[.153*d,-.061,.213,.017,cream],
      [.082*d,lip-.011,.251,.018,cream],[0,lip,.266,.016,cream]],7);
  }
  if(t<.06&&!pond)return;
  m.ellipsoid(0,lip*.597-.014,.241,.137,.019+.071*t,.029,dark,13,7);
  if(pond&&t<.06){
    m.ellipsoid(0,lip+.017,.266,.059,.013,.018,rouge,10,5);
    return;
  }
  const reach=(chip?.193:stone?.647:.538)*t;
  contour(m,[[.221,0,-.063,-.063],[.261,.063,-.077,-.021],
    [.29+reach*.31,.043,-.101,-.054,.02,red,.033],[.314+reach*.689,.028,-.093,-.047],
    [.304+reach,.062,-.078,-.032,.053,rouge,-.028],[.369+reach,0,-.047,-.047,0,rouge,-.031]],
    rouge,{n:11,belly:red});
}
const frogs={
  jade_bellkeeper:{jade:1},nipa_drummer:{drum:1},kranji_bullfrog_emperor:{pond:1},ubin_stone_frog:{stone:1},
};
export function frog(m,p){
  const s=p.art==='lair_ubin_stone_frog'?{stone:1,quarry:1}:frogs[p.key];
  const bob=.031*Math.max(0,p.beat);
  const jump=Math.max(0,p.step*.137)+Math.sin(Math.PI*p.swing)*.121;
  const base=.317+.42*bob-.066*p.prep;
  m.group(0,jump,.158*p.drive,0,()=>{
    const lift=base+.196+.043*p.prep;
    joint(m,p,0,.093,s.jade?lift+.112:base+.117,s.jade?.217:-.119,.153,chip=>{
      m.group(0,base-.037,0,0,()=>{
        const skin=toadBack(m,p.c,0xf2c68a,s.drum?.023:s.stone?.072:.062);
        if(chip||m.coarse===2)return;
        for(const d of sides)for(let j=0;j<5;j++){
          const z=-.314+.083*j;
          if(s.stone){
            for(let i=0;i<3;i++)plate(m,skin,z,d*(.227+.431*i),.061,.242,
              j%2?0x83847c:0xaaa299,s.quarry?.064:.037);
          }else rosette(m,skin,z,d*(.941+.316*(j%2)),.041,.226,s.jade?0x158769:lichen,s.drum?light:p.k);
        }
      },s.quarry?1.154:s.pond?1.103:1.061);
      if(p.form?.lair&&!chip)fen(m,p,base,s.quarry);
      else if(!chip){
        m.group(0,base,0,0,()=>sculpture(m,p.key+'/saddle',q=>carriages(q,p,s)));
      }
      if(s.quarry&&!chip)for(const d of sides){
        for(let j=0;j<4;j++){
          const x=d*(.311+.05*Math.sin(j)),z=-.249+.148*j;
          m.ellipsoid(x,.146,z,.152,.137,.13,j%2?0x666269:0x95958b,8,5);
          lawn(m,x,.228,z,.784);
        }
      }
      if(s.stone&&!chip)lawn(m,.162,base+.017,-.246,.938);
      if(s.pond||s.drum)for(const d of sides){
        if(chip&&d>0)continue;
        if(s.pond)m.group(0,base+.024,-.052,d*1.287,()=>pad(m,d));
        else for(let i=0;i<3;i++)leaf(m,d*.052,base+.173,-.052,d*(1.643+i*.46),.353,
          i%2?moss:lichen,-.183,.493);
      }
      if(s.pond&&!chip){
        const y=base+.374+.024*p.beat-.036*p.drive;
        m.curve([[-.179,base-.015,-.137,.019,moss],[-.303,base+.212,-.149,.018,moss],
          [-.349,y,-.111,.013,lichen]],8);
        m.group(-.349,y,-.111,-.083*p.beat,()=>sculpture(m,'pond/lotus',q=>lotus(q,1.174)),1,0,.183);
        m.group(-.237,base+.038,.189,-.467,()=>sculpture(m,'pond/bud',q=>lotus(q,.681)),1,.763);
      }
      m.group(0,lift,.104,.067*p.step,()=>{
        sculpture(m,(p.form?.id??p.key)+'/brow/'+p.c+'/'+chip,q=>cheeks(q,p,s,chip));
      },1,-.115*p.prep);
    });
    m.group(0,lift,.104,.067*p.step,()=>{
      if(s.jade)tongue(m,p,false,false,false);
      else joint(m,p,1,0,-.038,.241+p.drive*.481,.119,chip=>tongue(m,p,s.stone,s.pond,chip));
    },1,-.115*p.prep);
    const belly=chip=>{
      const draw=s.pond?(chip?.007:.071+.057*p.prep+.027*p.beat):.024;
      const y=s.pond?base-.006:s.stone?base-.032:base-.057;
      m.group(0,y,0,0,()=>throatSac(m,chip?0xc29765:0xffe7b4,draw),s.pond?1.164:1.05);
    };
    if(s.pond)joint(m,p,2,0,base-.029,.311,.143,belly);
    else belly(false);
    for(const d of sides){
      const leg=chip=>{
        foldedLeg(m,d,chip?p.k:p.c,p.c,p.prep,p.drive*(s.stone?.6:1)+(s.drum?.186:.042));
        if(s.stone&&!chip)lawn(m,.241*d,.337,-.056,.844);
        if(s.pond)for(let i=-1;i<=1;i++)bead(m,d*.392,.202+.027*i,-.042+.056*i,.024,lichen);
      };
      if(s.stone)joint(m,p,2,.246*d,.209,-.106,.146,leg);
      else leg(false);
      const front=chip=>{
        const impact=Math.max(0,1-Math.abs(p.swing-.511-.099*d)*7.867);
        const y=s.drum?.371+.123*p.prep-.046*impact:.047+.115*Math.max(0,d*p.step);
        const x=d*(s.drum?.076:s.stone?.274:.268),z=s.drum?.29:s.pond?.302:.235;
        m.curve([[d*.147,base+.045,.019,.053,p.c],[d*.228,base+.021,.068,.079,p.c],
          [d*.291,base-.057,.111,.054,p.c],[.447*x+d*.161,y+.106,z-.097,.062,p.c],
          [x,y+.047,z-.052,.043,p.c],[x,y,z,.026,p.c]],10);
        toes(m,x,y,z,d,chip?p.k:s.drum?cream:p.c,!s.drum);
      };
      if(s.jade)joint(m,p,1,.233*d,.064,.229,.103,front);else front(false);
    }
    if(s.drum)joint(m,p,2,0,.166,.386,.149,chip=>drum(m,p,chip));
    if(s.jade){
      // The string stays visible between the beads and under the arms.
      const cord=Array.from({length:29},(_,j)=>{
        const a=tau*j/28;
        const back=Math.max(0,-Math.cos(a));
        return [(.301-.043*back)*Math.sin(a),base+.02-.078*Math.cos(a),(.349-.043*back)*Math.cos(a)];
      });
      m.sweep(cord.map(point=>[...point,.016,rope]),7);
      for(let j=0;j<28;j++)bead(m,...cord[j],.032,j%2===0?rope:0xdf7347);
      const y=base-.057;
      gem(m,0,y,.356,.075,gold);
      if(!m.coarse)for(let j=-1;j<=1;j++){
        m.curve([[0,y-.034,.357,.008,brass],[.009*j,y-.059,.36,.013,red],
          [.021*j,y-.114,.357,.007,rope],[.024*j,y-.126,.358,.002,gleam]],6);
      }
      m.group(.217,.597,-.202,.416,()=>{
        joint(m,p,2,0,0,.136,.147,chip=>{
          bronze(m,p,chip);
          if(!chip)m.curve([[-.181,-.047,.053,.011,rope],[-.071,.174,.035,.014,rope],
            [0,.205,.003,.011,red],[.012,.207,-.046,.014,rope],
            [.027,.063,-.152,.013,rope],[.021,-.128,-.148,.016,rope],
            [-.046,-.191,-.064,.011,rope]],7);
        });
      },1.355,-.059+.36*p.drive,.103*p.beat+.251);
    }
  });
  if(s.pond)for(const d of sides){
    tadpole(m,d,d*.374,.311,1.06,p.t);
    tadpole(m,d,d*.483,.161,.809,p.t);
  }
}
