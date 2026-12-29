import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {vane} from '../creatures/vanes.js';
import {tau} from './finish.js';
import {sides,shade,pearl,gold,gem,loop} from './forms.js';

// Narrow ribbons of hair with a curved cross-section and a darker
// underside. Follow several heights of the same lock with fine strands.
function smooth(rows){
  const out=[];
  for(let j=0;j<rows.length-1;j++){
    const a=rows[j-1]||rows[j],b=rows[j],c=rows[j+1],d=rows[j+2]||c;
    out.push(b);
    // A single midpoint rounds turns without inflating the ends.
    out.push(b.map((u,i)=>(9*(u+c[i])-a[i]-d[i])/16));
  }
  return out.concat([rows.at(-1)]);
}
function lock(m,rows,c,lustre,d,front=true){
  // Round the sweep of the short temple locks too. Long locks have
  // already been resampled along the curl.
  if(!m.coarse&&rows.length===6){
    const left=smooth(rows.map(row=>row[0])),right=smooth(rows.map(row=>row[1]));
    rows=left.map((edge,i)=>[edge,right[i]]);
  }
  const strip=vane(m,rows,c,shade(c,.673),{camber:front?.034:-.032,vein:shade(c,1.148)});
  if(m.coarse)return;
  const f=front?1:-1;
  for(let j=0;j<2;j++){
    piping(m,u=>strip(u,.33+j*.285+.064*d*Math.sin(u*6),f*.003),
      9,u=>.0007+.0039*Math.sin(u*Math.PI),j?lustre:shade(c,.982),4);
  }
}

function coil(m,c){
  const r=.124;
  const path=(u,v)=>{
    const a=v*tau,b=u*tau*1.786;
    const x=.063*Math.cos(a),z=r+.036*Math.sin(a)-.084*u;
    return [z*Math.sin(b),z*Math.cos(b),x+u*.116];
  };
  sheet(m,path,25,7,(_,t)=>shade(c,.774+.33*Math.sin(Math.PI*t)));
  if(!m.coarse)for(const f of [.191,.42,.557])
    piping(m,u=>path(u,f),27,.004,shade(c,1.283),4);
}

export function tresses(m,p,s,chip){
  const c=s.sun?0x4b2321:s.leaf?0xffecbd:s.blue?0x16adab:s.moon?0x793ca5:0x35213e;
  const lustre=s.sun?0xbc6945:s.leaf?0xfff8e6:s.blue?0x5bf3d6:s.moon?0xb583e9:0x76537f;
  surface(m,finish.hair,()=>{
    const low=shade(c,.874);
    m.lathe([[-.151,0,0,low,-.106],[-.088,.154,.088,low,-.118],
      [.036,.217,.133,c,-.084],[.138,.245,.172,c,-.062],
      [.229,.244,.188,c,-.059],[.306,.194,.173,c,-.031],
      [.348,.117,.136,c,-.023],[.367,0,0,c,-.031]],18,true,true);
    if(s.sun&&!chip){
      m.group(-.117,.335,-.112,0,()=>coil(m,c),1.035,.423,.534);
      for(let j=0;j<3;j++){
        m.curve([[.071,.227,-.014,.013,gold],[-.063,.299,-.05,.016,gold],
          [-.248-.019*j,.372+.051*j,-.078,.011,gold]],6);
        gem(m,-.248-.019*j,.374+.051*j,-.077,.028,j%2?0xb93321:gold);
      }
    }
    for(const d of sides){
      // Side parting, swept fringe and temples. Front locks clear the eyes.
      const dx=s.sun?.087:s.moon?-.071:s.blue?.063:0;
      const fringe=dx*d<0;
      const tint=shade(c,fringe?1.079:.948);
      lock(m,[
        [[dx,.312,.167],[dx+.04*d,.361,.063]],
        [[.075*d,fringe?.246:.269,.213],[.116*d,.357,.121]],
        [[.154*d,.211,.185],[.221*d,.286,.113]],
        [[.19*d,.145,.143],[.248*d,.172,.082]],
        [[.183*d,.079,.124],[.231*d,.1,.09]],
        [[.199*d,.032,.153],[.198*d,.03,.158]]],tint,lustre,d);
      if(!m.coarse){
        // A shorter overlapping strand softens the straight edge over
        // the brow without covering the expression in the front view.
        m.curve([[dx,.326,.154,.006,tint],[.046*d,fringe?.272:.292,.189,.026,tint],
          [.109*d,fringe?.238:.256,.192,.019,c],[.165*d,.221,.17,.007,c],
          [.183*d,.199,.157,.001,lustre]],7);
      }
      m.curve([[dx,.296,.086,.034,c],[.134*d,.285,.11,.059,c],[.19*d,.219,.067,.047,c],
        [.202*d,.146,.046,.038,c],[.203*d,.077,.078,.003,c]],9);
      if(chip)continue;
      const n=s.bride?5:4;
      for(let j=0;j<n;j++){
        const f=j/(n-1),x=(.195-f*.097)*d,z=.049-f*.248;
        const bend=Math.sin(j*3.44+d);
        const span=(s.siren?.337:s.bride?.282:s.sun?.242:.286)+.051*f;
        const len=(s.siren?.135:s.sun?.244:s.bride?.367:.231)+.036*bend;
        const v=(s.siren?.097:s.bride?.026:.061)*d;
        const root=[.076*d,.297,z*.8],tip=[d*span+v,-len+(s.siren?.109:0),z-.087];
        const rows=[
          [...root,.046],
          [x,.181+.036*bend,z,.067],
          [d*(span-.049),.117,z-.062,.082],
          [d*(span-.066),.027+.031*bend,z-.037,.069],
          [d*(span-.006),-len*.363,z-.002,.076],
          [d*span,-len*.763,z-.013,.059],
          [d*(span-.041)+v*.71,-len*.968,z-.036,.033],
          [...tip,.002]
        ];
        if(s.bride&&!p.form?.lair){
          // A deep falling wave then a broad curl tucked towards the
          // hem. The locks are part of the hair mass on both sides.
          const w=.314+.105*f;
          rows[2]=[d*(w-.013),.126,z-.072,.087];
          rows[3]=[d*(w-.079),.013+.023*bend,z+.024,.091];
          rows[4]=[d*(w+.041),-.123+.026*bend,z+.057,.104];
          rows[5]=[d*(w+.059),-.229,z+.097,.081];
          rows[6]=[d*(w-.011),-.331+.031*bend,z+.144,.065];
          rows[7]=[d*(w+.081),-.399+.026*bend,z+.14,.004];
        }else if(s.leaf&&!p.form?.lair){
          rows[3]=[d*(span-.078),.059,z-.071,.061];
          rows[4]=[d*(span+.022),-.052,z-.067,.076];
          rows[5]=[d*(span+.04),-.138,z-.062,.057];
          rows[6]=[d*(span+.091),-.178,z-.028,.034];
          rows[7]=[d*(span+.104),-.101,z+.051,.001];
        }else if(s.siren){
          rows[5]=[d*(span+.046),-.034,z-.033,.058];
          rows[6]=[d*(span+.086),.034+.036*bend,z-.088,.032];
          rows[7]=[d*(span+.048),.096+.044*bend,z-.113,.002];
        }
        const dye=shade(c,.91+.236*Math.cos(f*2.18+.314));
        const knots=m.coarse?rows:smooth(rows);
        m.curve(knots.map(([u,h,l,r])=>[u,h,l,r*.86,dye]),9);
        const sign=j>=2?-1:1;
        lock(m,knots.map(([u,h,l,r],i)=>[-1,1].map(a=>[u+a*d*r*1.028,
          h+a*r*.175*Math.cos(i*.741),l+sign*r*(.466-.416*a)])),dye,lustre,d,j<2);
      }
    }
    if(!chip)for(let j=-2;j<=2;j++){
      const u=j*.071,w=s.bride?.382:s.sun?.276:s.siren?.157:.255;
      const curl=Math.sin(j*1.918+.731),bend=s.bride?.029:.061;
      const rows=smooth([[u*.216,.31,-.061,.047],[u*.681,.269,-.158,.073],
        [u*1.11,.193,-.22+.009*j*j,.091],[u*1.236+bend*curl,.121,-.241,.081],
        [u*1.397,.022,-.217-.036*curl,.072],[u*1.341-.031*curl,-w*.456,-.271,.062],
        [u*1.44+.028*curl,-w*.741,-.311+.03*curl,.054],
        [u*1.579+.059*curl,-w+.043*curl,-.279+.022*j,.001]]);
      const tint=shade(c,1+.101*curl);
      m.curve(rows.map(([x,y,z,r])=>[x,y,z,r,tint]),9);
      if(!m.coarse)lock(m,rows.map(([x,y,z,r],i)=>[-1,1].map(d=>[
        x+d*r*.961,y+.11*Math.sin(i)*r*d,z-r*(.811+d*.092)])),tint,lustre,Math.sign(u)||1,false);
    }
  });
}

// Layered petals, cupped round the stamens. The white buds beside
// the pink hibiscus and the small gilded comb use the same setting.
export function bloom(m,r,hue,tip,n=5){
  m.group(0,0,0,0,()=>{
    surface(m,finish.leaf,()=>{
      for(let i=0;i<n;i++)m.group(0,0,0,0,()=>{
        const w=n===5?.508:.394;
        const petal=vane(m,[
          [[-.091,.024,.01],[.099,.026,.037]],
          [[-.288,.321,.044],[.31,.316,.142]],
          [[-w,.639,.128],[w,.578,.266]],
          [[-.361,.886,.176],[.303,.906,.224]],
          [[-.174,.934,.133],[.177,.994,.203]],
          [[.009,.97,.116],[.021,.96,.166]]
        ],hue,tip,{camber:-.062,vein:shade(hue,1.19)});
        if(!m.coarse&&r>.075)piping(m,u=>petal(.043+.604*u,.5+.042*u,.014),5,u=>.026*(1-u)+.003,tip,4);
      },1,0,i*tau/n+.061);
    });
    m.ellipsoid(0,0,.191,.232,.225,.139,gold,10,5);
    if(!m.coarse)for(let i=0;i<5;i++){
      const a=tau*i/5,x=Math.sin(a)*.162,y=Math.cos(a)*.162;
      m.rod(0,0,.207,x,y,.413,.02,gold,4);
      m.ellipsoid(x,y,.424,.053,.055,.065,0xffeb8b,6,3);
    }
  },r);
}
export function diadem(m,chip){
  if(chip)return;
  surface(m,finish.bronze,()=>{
    for(const d of sides){
      m.curve([[0,.302,.181,.009,gold],[.123*d,.303,.18,.014,gold],
        [.244*d,.224,.077,.012,gold],[.236*d,.163,-.016,.004,gold]],5);
      for(let j=0;j<3;j++){
        const x=d*(.177+j*.027),y=.256-.027*j;
        m.rod(x,y,.141,x,y-.061*j-.082,.142,.005,gold,5);
        gem(m,x,y-.061*j-.082,.142,.017,j===2?pearl:gold);
      }
      loop(m,.214*d,.093,.078,.025,.057,.007,gold,10);
    }
    gem(m,0,.287,.199,.031,0xc6272a);
  });
}
