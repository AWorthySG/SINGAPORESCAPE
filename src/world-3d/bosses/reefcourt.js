import {sides,cream,gold,shade,ice,brass,pink} from './forms.js';
import {courtSail} from './fieldCrowns.js';
import {fin} from './fins.js';
import {vaneTip} from '../creatures/vanes.js';

// Old harbour animals carry fragments of their habitats. Model the
// growth on the moving body so a banking animal carries it into the turn.
export function breakwater(m,p,s){
  if(!p.form?.lair||p.arm)return;
  const {c,k,beat,drive}=p;
  if(s.koi&&!s.green)courtSail(m,p);
  if(s.shark){
    // A barbed harpoon shaft with a cut line trailing back from the barb.
    m.group(-.184,.159,.043,-.71,()=>{
      m.rod(0,0,0,0,.417,0,.02,0x753a27,8);
      m.frustum(0,.364,0,.027,.026,.066,brass,8);
      m.curve([[0,.351,.003,.015,cream],[.054,.368,-.093,.012,cream],[.072,.263,-.173,.01,brass],
        [.041,.144,-.244,.012,cream],[-.041,.122+.039*beat,-.314,.009,cream],
        [-.077,.167+.049*beat,-.405,.003,cream]],6);
      m.frustum(0,.064,0,.038,.021,.126,0x444457,7);
      for(const d of sides)m.sweep([[0,.035,0,.031,0x686777],[.089*d,.143,-.011,.002,0x252840]],6);
    },1,-.655,.535);
    for(let i=0;i<3;i++){
      const z=.233-.042*i;
      m.curve([[.123,.204+.011*i,z,.003,cream],[.229,.162+.022*i,z-.029,.014,0xbfc6cf],
        [.277,.099+.031*i,z-.045,.002,cream]],5);
    }
  }
  for(const d of sides){
    if(s.whale&&!p.spent){
      // Fan corals split at each fork and flatten towards the tips.
      for(let j=0;j<5;j++){
        const a=.137+.352*j;
        const u=Math.sin(a),v=Math.cos(a),x=.28+.239*u,y=.214+.32*v;
        const hue=j%2?0xd55469:0xef8077,z=-.054-.025*j;
        m.curve([[.198*d,.124,z,.036,hue],[d*(.243+.063*u),.201+.068*v,z,.029,hue],
          [d*x,y,z-.024,.009,pink]],7);
        if(!m.coarse)for(const b of sides)m.curve([[d*(.25+.153*u),.207+.194*v,z-.01,.013,hue],
          [d*(x+.067*v*b),y-.041*u*b,z-.026,.009,0xff9981],
          [d*(x+.058*v*b+.022*u),y+.043*v-.039*u*b,z-.031,.003,cream]],6);
      }
    }else if(s.snake){
      // Thorny gill covers, chevron struts and a toothed trailing edge.
      const rays=[];
      for(let j=0;j<6;j++){
        const u=j/5;
        rays.push([[d*.187,.149-.246*u,.228],[d*(.302+.114*Math.sin(u*3.14)),
          .237-.392*u+.043*beat,-.106-.061*(j%2)-.081*drive]]);
      }
      fin(m,rays,shade(c,.781),k,.011,shade(c,1.19));
    }else if(s.koi&&!s.green&&!p.maim){
      const x=.533+.076*beat;
      for(let j=0;j<3;j++){
        const z=.221-.08*j;
        vaneTip(m,[d*.178,-.049,z],[d*(.341+.032*j),-.256+.091*j,z-.229],
          [d*(x+.042*j),-.211+.124*j,z-.391-.089*drive],[.012,.087,.064],
          j===1?0xf78526:0xe05023,gold,[0,1,.4]);
      }
    }
  }
}

export function finsOfTheDeep(m,p){
  if(!p.form?.lair||(p.key==='sentosa_kraken'?p.arm:p.spent))return;
  const {key,c,k,drive,beat}=p;
  for(const d of sides){
    if(key==='sentosa_kraken'){
      fin(m,[
        [[d*.259,.022,.061],[d*.361,.033,.041]],
        [[d*.278,.107,.031],[d*.538,.213,.017]],
        [[d*.231,.201,-.043],[d*.551,.321+.055*beat,-.108]],
        [[d*.173,.246,-.137],[d*.438,.205,-.217]],
        [[d*.179,.203,-.169],[d*.312,.179,-.288]]],c,k,.013,shade(c,.73));
    }else if(key==='abyssal_oarfish'){
      const rays=[];
      for(let i=0;i<=10;i++){
        const t=i/10,w=.018+.042*Math.sin(t*3.14);
        const x=d*(.061+.369*t-.065*Math.sin(4.1*t));
        const y=-.061-.262*Math.sin(t*2.604)+.061*t*beat;
        const z=.053+.084*Math.sin(4.71*t)-.297*t*t-.115*t*drive;
        rays.push([[x,y+w,z-w],[x,y-w,z+w]]);
      }
      fin(m,rays,0xb0243f,0xf75a55,.009,0xf88971);
    }else if(key==='void_eel_leviathan'){
      for(let i=0;i<3;i++){
        const x=d*(.438-.057*i),y=.028+.082*i;
        m.curve([[.103*d,.017,.086,.053,c],[.214*d,y,.062,.038,k],[x,y+.034+.035*beat,.157,.021,0xb755ca],
          [x*1.136,y-.092+.055*beat,.296+.068*drive,.002,ice]],8);
      }
    }
  }
}
