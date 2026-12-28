import {blade,whorl} from '../creatures/foliage.js';
import {crag} from '../creatures/masonry.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,gold,shade,pearl} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {blossom} from '../field/details.js';
const leaf=0x6f982b,bark=0x773e29,sap=0x92bf24,coal=0x3d3038,fruit=0x9f3257;
function shoot(m,p,x,y,z,h,c,n){
  m.group(x,y,z,0,()=>{
    const dx=.273*x,tip=dx+.033*Math.cos(p.t*3.35);
    m.curve([[0,-.056,0,.035,bark],[dx,h*.363,-.1,.028,bark],
      [dx+.019,h*.71,-.116,.017,c],[tip,h,-.129,.011,leaf]],7);
    m.group(tip,h,-.129,.349*x,
      ()=>whorl(m,n,h*.68,.071,c,.276,.21,.031*p.step,true));
    if(!m.coarse)for(let i=0;i<3;i++){
      const u=.031+.036*i;
      m.curve([[dx,h*.698,-.106,.008,leaf],[dx+.029,h*.599,u*.372-.071,.016,bark],
        [dx+.022*i,h*.623,.017-.027*i,.001,leaf]],6);
      m.ellipsoid(dx+.022*i,h*.627,.017-.027*i,.034,.039,.031,i%2?fruit:0xcb5831,8,5);
    }
  });
}

export function syrup(m,p,h,edge){
  const {stage,rays=3,habitat,reach=1,mane=1,fan=1}=p.form||{};
  if(!stage&&!habitat)return;
  const {key}=p,swamp=key==='swamp_slime';
  const old=stage==='elder'||stage==='ancient',wild=stage==='wild'||stage==='feral';
  if(key==='slag_slime')for(const d of sides){
    const pos=edge(d*1.937,h*.714,-.041);
    m.group(...pos,d*.049,()=>{
      const y=.196*mane;
      crag(m,0,.012,0,.131,.117,.139,coal);
      m.lathe([[0,.088,.081,coal],[y*.66,.092,.08,0x6e4547],[y*.74,.085,.091,coal],
        [y,.121,.103,coal],[y+.017,.093,.088,0xff8934],[y+.024,.069,.062,gold],[y,0,0,gold]],8);
      for(let j=0;j<Math.min(4,rays-2);j++){
        const x=.077*Math.sin(j*3.71);
        m.curve([[x,y-.007,.067,.026,0xd85016],[x+.021,y+.084,.081,.027,0xff9921],
          [x+.012,y+.122+.034*Math.cos(j+p.t*4),.106,.003,gold]],6);
      }
    },1,-.219,-d*.471);
  }
  if(key==='lumpur_slime'||swamp){
    if(old||stage==='dire')shoot(m,p,.046,h-.047,-.084,.232*mane,leaf,rays);
    for(const d of sides){
      const a=d*(wild?2.06:1.351),s=edge(a,h*(wild?.759:.64),-.032);
      m.group(...s,a,()=>{
        if(stage==='dire'||stage==='feral'){
          for(let i=0;i<3;i++){
            const x=(i-1)*.072;
            m.curve([[x,-.044,-.022,.052,0x1e7c37],[x,.041,.03,.046,0x48832f],
              [x,.129,.103,.024,leaf],[x,.221-.032*i,.11,.002,0xfdde65]],7);
          }
        }else if(old||habitat){
          const n=old?3:1;
          for(let j=0;j<n;j++){
            const t=(j-.75)*.114;
            m.group(t,.006,.059,.042,()=>blade(m,.192+.036*j,.072,.587,leaf,.007,true),1,-.791);
            if(j===1)blossom(m,t,.093,.134,.069,swamp?pearl:gold);
          }
        }else if(wild||!swamp){
          m.group(0,.024,.021,0,()=>blade(m,.269*fan,.097,.5,sap,.009,true),1,-.939);
        }
      });
    }
  }
  if(key==='laksa_slime'){
    // A pair of bamboo chopsticks, with a real twist of noodle wrapped
    // around the nearer stick and falling back into the broth.
    const height=.395*reach;
    m.group(.092,h-.096,-.109,.737,()=>{
      for(const d of sides)m.rod(.031*d,0,0,.101*d,height,-.023,.019,bark,7);
      const curl=[];
      for(let i=0;i<=21;i++){
        const u=i/21,a=12.566*u;
        curl.push([.072+.044*Math.sin(a),height*(.702-u*.276),-.016+.051*Math.cos(a),.014,0xffe2ac]);
      }
      curl.push([.132,.123,.031,.014,pearl],[.138,-.084,.093,.016,pearl]);
      m.curve(curl,6);
    },1,-.084,-.614);
    if(stage==='ancient'||habitat)for(const d of sides)m.group(...edge(d*1.948,h*.622,-.039),d*1.611,()=>{
      for(let j=0;j<3;j++)m.group(0,0,0,.571*(j-1),()=>blade(m,.281,.066,.498,leaf),1,-.673);
    });
  }
}

// A trellis crown for the Supertree Vine and vertical racemes for the
// hyacinth. The flower pods all move with their own branch.
export function inflorescence(m,p,colour){
  const {rays=3,mane=1,reach=1,fan=1,stage,habitat}=p.form||{};
  const n=m.coarse?3:Math.min(7,rays+1);
  if(p.key==='supertree_vine'){
    const h=.378*mane;
    for(let i=0;i<n;i++){
      m.group(0,.173,0,6.283*i/n,()=>{
        const l=.353*fan,w=.053*Math.sin(p.t*4.339+i);
        m.curve([[0,0,.062,.033,0x8a386a],[w,h*.431,.089,.026,0x902d6c],
          [0,h*.683,l*.427,.021,colour],[0,h*.789,l*.755,.018,0x8b3088],
          [0,h*.862,l,.011,colour]],7);
        m.group(0,h*.819,l*.516,0,()=>blade(m,l*.703,.091,.337,leaf,.012,true),1,-.214);
        if(!m.coarse)for(const d of sides)m.curve([[0,h*.671,l*.419,.009,colour],
          [d*.076,h*.791,l*.547,.012,fruit],[d*.153,h*.912,l*.749,.003,colour]],5);
        blossom(m,0,h*.894,l,.064,i%2?0xf184ab:pearl);
      });
    }
  }else{
    for(let j=-1;j<=1;j++){
      const x=.147*j,l=(.506-.116*j*j)*reach;
      m.group(x,.175,-.086,-.311*j,()=>{
        m.curve([[0,-.066,0,.024,leaf],[.014,l*.471,0,.019,sap],[0,l,0,.01,leaf]],7);
        for(let i=0;i<n;i++){
          const a=i*2.4,h=l*(1-.637*i/n);
          const x=.06*Math.sin(a),z=.062*Math.cos(a);
          m.group(x,h,z,a,()=>{
            whorl(m,5,.068,.029,i%2?colour:shade(colour,1.24),.227,.195);
            bead(m,0,.029,0,.017,gold);
          },1,-.927);
        }
      },1,-.117,-j*(stage==='elder'?.707:.463));
    }
  }
}

export function gardens(m,p){
  const {stage,rays,reach,mane,fan,habitat}=p.form||{};
  if(!stage&&!habitat)return;
  const {key}=p;
  if(key==='strangler_fig'||key==='casuarina_dryad'){
    const evergreen=key==='casuarina_dryad';
    for(const d of sides){
      if(evergreen){
        m.group(.147*d,.424,-.058,d*1.283,()=>{
          for(let j=0;j<rays;j++)vaneTip(m,[0,-.096,0],[-.034+.019*j,.149,.12],
            [-.163+j*.057,.293*mane-.043*j,.23],[.023,.006,.02],j%2?sap:leaf,0x225e2a);
        });
      }else shoot(m,p,d*.14,.167,0,.236*mane,leaf,Math.max(3,rays));
    }
  }else if(key==='carnivorous_plant'||key==='pitcher_plant'){
    const fly=key==='carnivorous_plant';
    for(const d of sides){
      const x=fan*.352*d,h=fly?.037:.329;
      m.curve([[d*.066,.043,-.022,.019,0x33782d],[d*.227,h*.636,-.126,.026,leaf],
        [x,h+.093,-.182,.023,sap],[x*1.109,h+.139,-.08,.017,leaf]],7);
      m.group(x*1.109,h+.139,-.08,d*.406,()=>{
        if(stage==='feral'||stage==='dire'){
          const root=d>0?0xf46f4e:0xd5362d;
          m.lathe([[-.111,0,0,leaf],[-.063,.076,.073,leaf],[.026,.127,.11,root],
            [.101,.103,.099,0xd83827],[.157,.028,.03,root],[.176,0,0,gold]],11,true);
          whorl(m,5,.158,.029,leaf,.03,.246);
        }else{
          for(let i=0;i<rays;i++)m.group(0,0,0,i*6.283/rays,
            ()=>blade(m,.191*reach,.047,.772,i%2?sap:leaf),1,-.654);
          if(stage!=='young')blossom(m,0,.09,0,.101,habitat?gold:0xff7545);
        }
      });
    }
  }
}
