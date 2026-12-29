import {sides,shade,lock,gold} from '../creatures/shapes.js';
import {ear} from '../creatures/fiends.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {vaneTip} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {crag} from '../creatures/masonry.js';
import {gaze,laugh,digits,steps,phase} from './smallFolk.js';
const grass=0xadc63c,lime=0xeaed84,leaf=0x698825,leather=0x8f4923,ochre=0xd58030;
const forms=[
  // ear span • tilt • forelock length • hair separation • stride • lift
  [.411,-.223,.144,5,.176,.394],[.327,-.487,.073,3,.118,.313],
  [.369,.312,.246,4,.207,.427],[.463,-.593,.193,6,.216,.364],
  [.346,.157,.226,7,.162,.386],[.517,-.082,.213,5,.209,.476]
];
function orchardHead(m,p,rank,field,flutter){
  const [span,slope,h,n]=forms[rank];
  contour(m,[[-.226,0,.007,.007],[-.194,.133,-.106,.144],
    [-.104,.212,-.174,.218],[.018,.251,-.186,.221,-.142],[.118,.229,-.152,.182],
    [.171,.172,-.138,.128],[.221,.121,-.106,.059],[.266,0,-.048,-.048]],grass,
    {n:19,belly:lime,back:leaf,bib:-.37,side:shade(grass,1.18)});
  for(const d of sides){
    const l=span*(field?1.114:1);
    m.group(.183*d,-.014,-.021,.481*d,()=>{
      ear(m,d,l,grass,0xfb8757,(field?-.619*slope-.123:slope)+flutter*.11);
      if(rank===4||rank===5||field&&d>0){
        loop(m,.119*d,-.087,.019,.047,.065,.009,gold,11);
        if(rank===4)bead(m,.121*d,-.152,.021,.026,0xdc303d);
      }
    },rank===1?.869:1);
    m.group(d*.123,.021,.161,d*.523,()=>gaze(m,d,rank===1?.069:.057,grass,0x93481d));
    for(let j=0;j<3;j++)lock(m,d*.167,-.023-.031*j,.036,d*(.117+.018*j),-.061,-.101,
      .046,j%2?leaf:grass,lime);
  }
  m.ellipsoid(0,-.014,.231,.036,.023,.043,lime,9,6);
  m.group(0,-.077,.231,0,()=>laugh(m,p,.071,true));
  const count=n+2;
  for(let j=0;j<count;j++){
    const a=2*j/(count-1)-1;
    const v=Math.cos(j*1.817+rank*.83);
    const x=.191*a,wave=.017*Math.cos(j*3.147+p.t*3.86);
    const y=h*(1.107-.586*a*a+.284*v)+wave;
    const lean=(field?-.124:.086)+a*.128+.046*v;
    const z=.079-.091*Math.abs(a);
    const c=j%2?grass:0x809728;
    const t=.201-.054*a*a;
    m.curve([[x*.516,.142,z,.071,leaf],[x,t,z-.049,.079,c],
      [x+.426*lean,t+y*.677,z-.137-.041*v,.058,grass],
      [x+lean,t+y*.794,z-.316+.092*v+.031*flutter,.002,j%2?lime:leaf]],9);
    if(j%2)vaneTip(m,[x*.743,.15,z],[x,.196,z+.021],[x+lean*.566,.118+.036*a,z+.073],
      [.041,.02,.006],grass,leaf);
    lock(m,x,.16-.06*a*a,z-.137,lean,-.012-.063*a*a,-.189,.063,grass,c);
  }
  m.curve([[-.121,.089,.064,.024,leaf],[-.034,.16,.131,.036,grass],
    [.081,.158,.124,.032,grass],[.162,.105,.112,.002,lime]],7);
}
function belt(m,p,rank,field){
  const count=5+rank+(field?2:0);
  for(let i=0;i<count;i++){
    m.group(0,0,0,6.283*i/count,()=>{
      const l=.129+.048*Math.sin(2.412*i);
      vaneTip(m,[0,.042,.113],[.016,-.041,.159],[0,-l,.207+.022*p.step],
        [.081,0,.012],i%2?ochre:leather,0x5a2e26);
    });
  }
  m.lathe([[-.029,.169,.158,leather,.012],[.034,.171,.164,leather,.019]],14,true);
  for(const d of sides)lock(m,d*.019,-.027,.179,.089*d,-.079,.055,.037,ochre,leather);
  bead(m,0,-.004,.191,.038,ochre);
}
export function toyol(m,p){
  const {rank=0,habitat}=p.form||{},field=!!habitat;
  const [,,,,stride,height]=forms[rank];
  const phase=p.t*5.212+rank*1.318+(field?1.871:0);
  const sway=Math.sin(phase),lift=height+.036*Math.abs(p.step)+.018*sway;
  const side=field?-1:1;
  const turn=[.217,.034,.336,-.162,.121,.402][rank]*side*(1-p.hit);
  steps(m,p,lift,grass,.156,stride,.047+.035*rank);
  m.group(0,lift,.034*p.hit,turn,()=>{
    m.lathe([[-.081,0,0,leather],[-.032,.138,.12,leaf],[.046,.173,.152,grass,.012],
      [.127,.183,.17,lime,.029],[.199,.149,.129,grass,.011],[.246,.172,.116,grass],
      [.284,.079,.081,grass],[.34,.059,.047,grass,.038],[.36,0,0,leaf]],16,true,true);
    bead(m,0,.108,.197,.013,leaf);
    belt(m,p,rank,field);
    if(rank>=2){
      // The older thieves carry their haul in a woven back basket.
      const tall=rank===3||rank===5,far=field?-1:1;
      m.group(far*.051,.071,-.174,0,()=>{
        const top=tall?.321:.178;
        m.lathe([[-.143,.114,.092,leather],[-.109,.183,.123,leather],
          [.063,.216,.143,ochre],[top-.037,.21,.116,ochre],[top,.221,.134,leather],
          [top+.016,.184,.109,ochre],[top-.097,.146,.079,leather]],14,true);
        for(let i=0;i<(tall?6:4);i++){
          const y=-.081+.064*i;
          m.frustum(0,y,0,.183,.184,.017,i%2?leather:ochre,11);
        }
        for(const d of sides){
          m.curve([[d*.181,.056,0,.016,leather],[d*.181,.17,.161,.018,ochre],
            [d*.089,.089,.26,.016,leather],[d*.113,-.037,.31,.021,ochre]],6);
          const n=rank===2?3:rank;
          for(let j=0;j<n;j++){
            const x=d*(.175+.062*j);
            const h=top+(tall?.244:.137)+.09*Math.cos(j*2.8+d);
            if(rank===2||rank===4){
              vaneTip(m,[.063*d,.043,0],[x,h-.072,-.073],
                [x+.167*d,h,-.141+.031*j],[.019,.072,.032],j%2?grass:leaf,lime);
            }else{
              const tip=[x,h,-.123-.029*j];
              m.curve([[.047*d,.043,0,.028,leather],[x*.791,h*.694,-.124,.016,leaf],
                [...tip,.011,leaf]],6);
              bead(m,...tip,.052,j%2?0xc64336:gold);
              vaneTip(m,tip,[x-.047*d,h+.017,tip[2]-.012],
                [x-.088*d,h+.093,tip[2]+.017],[.037,.018,.044],leaf,lime);
            }
          }
        }
      },field?1.117:.933,-.311);
    }
    for(const d of sides){
      const lead=d===side;
      const reach=(lead?.277:.147)+.211*p.hit;
      const y=(lead?.218:.036)+.053*sway+.051*d*p.step+.091*p.hit;
      const hand=[d*((lead?.379:.317)-.107*p.hit),y,lead?reach:-.091+.163*p.hit];
      m.curve([[.124*d,.222,0,.073,grass],[.224*d,.199,.024,.057,grass],
        [d*(.263-.041*p.hit),.15+(lead?.021:0),hand[2]*.511,.05,leaf],[...hand,.042,grass]],8);
      m.group(...hand,d*.329,()=>digits(m,d,grass,.907,false,.047),1,lead?-.331:.22);
      if(!lead)m.group(...hand,d*.246,()=>{
        m.lathe([[-.226,0,0,leather],[-.194,.126,.108,leather],[-.108,.143,.124,ochre],
          [-.049,.049,.052,leather],[-.027,.073,.064,ochre],[.014,0,0,leather]],10,true);
        loop(m,0,-.059,.027,.073,.032,.016,gold,9);
        if(field||rank>2){
          for(let i=0;i<rank+2;i++)bead(m,.091*Math.sin(i*2.4),-.089,.089*Math.cos(i*2.4),.028,
            i%2?gold:0xbc4430);
        }
      },rank===1?.674:1+.043*rank,0,.161*d*sway);
    }
    m.group(0,.416,.074+.061*p.hit,-turn*.576,()=>orchardHead(m,p,rank,field,sway),
      rank===1?1.081:.973,.07+.181*p.hit,side*(.096*sway+.043*rank));
  },1,.104+.213*p.hit);
}

// The rift forms carry their treasure on the shoulder, leaving one
// striking arm free. Stitches follow the curved side wall of the bag.
function hood(m,mode,r){
  const enamel=[0x574285,0x7846a4,0x412750,0x33354c,0x543779,0x4b398a][mode];
  for(const d of sides){
    if(mode===1||mode===2||mode===5){
      const t=mode===1?.077:mode===2?.149:.219;
      m.curve([[.15*d,.116,-.067,.021,silk],[.191*d,.218,-.094,.019,ochre],
        [.206*d,r+.031,-.143,.05,enamel],[.267*d,r+t,-.197,.004,light]],8);
      if(mode>1){
        m.curve([[.185*d,.174,-.063,.043,enamel],[.31*d,r-.017,-.081,.047,mist],
          [.371*d,r+.017,-.114,.021,enamel],[.397*d,r+.083,-.162,.002,light]],8);
      }
    }
    if(mode===3||mode===4||mode===5){
      m.curve([[.106*d,.121,-.144,.037,enamel],[.211*d,.141,-.191,.074,mist],
        [.312*d,.173,-.296,.042,enamel],[.374*d,.141+.04*d,-.347,.001,light]],8);
      m.curve([[0,.117,.196,.013,silk],[d*.107,.145,.163,.016,gold],
        [d*.225,.082,.074,.013,ochre],[d*.231,.046,-.081,.008,silk]],6);
    }
  }
  if(mode>2)crag(m,0,.121,.201,.039,.061,.021,light,.01);
  if(mode===4||mode===5)for(let i=0;i<(mode===5?4:2);i++){
    m.curve([[0,.119,.079,.019,berry],[0,r-.054,-.027,.044,mist],
      [.037,r+.068+i*.041,-.063-.084*i,.031,enamel],
      [-.074+.058*i,r+.076+.044*i,-.231-.059*i,.003,light]],7);
  }
}

const mist=0x6a3a98,berry=0x372451,silk=0xf0ac47,light=0xf8ccff;
function gemSack(m,p,mode){
  const count=[4,5,7,3,6,8][mode];
  const size=[1,1.146,1.206,.94,1.046,1.271][mode];
  m.group(-.313,.076,-.153,0,()=>{
    m.lathe([[-.236,0,0,leather],[-.204,.113,.119,leather],[-.133,.192,.177,ochre],
      [.021,.214,.188,0xd48a3f],[.138,.183,.169,ochre],[.162,.174,.161,silk],
      [.187,.192,.186,leather],[.213,.161,.158,ochre],[.17,.139,.142,leather],[.099,0,0,leather]],16,true,true);
    for(const d of sides){
      m.curve([[d*.069,-.222,.016,.012,ochre],[d*.142,-.099,.113,.011,leather],
        [d*.137,.041,.124,.011,leather],[d*.085,.155,.154,.014,silk]],7);
      if(!m.coarse)for(let i=0;i<5;i++)m.rod(d*.123,-.106+.047*i,.121,
        d*.147,-.102+.046*i,.121,.004,silk,4);
    }
    for(let j=0;j<count;j++){
      const x=.116*Math.sin(j*2.398),z=.116*Math.cos(j*2.398);
      m.group(x,.174+.027*j,z,1.113*j,()=>{
        if(mode===2||mode===4||mode===5){
          crag(m,0,.038,0,.072,.151,.067,j%2?0xe97afa:0x904cff,j*.51);
        }else{
          bead(m,0,0,0,.078,0xd664fe);
          bead(m,.018,.046,.051,.019,light);
        }
      });
    }
  },size,-.21,-.21+.134*Math.sin(p.t*4));
  m.curve([[-.416,.27,-.016,.028,leather],[-.268,.214,.182,.026,silk],
    [-.24,.104,.187,.027,leather],[-.315,.032,.059,.024,silk]],7);
}

export function riftThief(m,p){
  const mode=phase(p);
  const t=p.t*4.343+mode*1.672;
  const turn=[.227,-.109,.074,.388,-.33,.131][mode]*(1-p.hit);
  const bob=.023*Math.cos(t);
  const y=.329+bob+.035*Math.abs(p.step);
  steps(m,p,y,mist,.139,.114,.029,false);
  m.group(0,y,.062*p.hit,turn,()=>{
    gemSack(m,p,mode);
    m.lathe([[-.096,0,0,berry],[-.026,.174,.149,berry],[.065,.177,.15,0x693a8b],
      [.183,.19,.144,mist],[.229,.147,.12,mist],[.267,0,0,berry]],16,true,true);
    for(let j=0;j<3;j++)m.frustum(0,-.029+j*.026,0,.186,.184,.026,j%2?gold:ochre,16);
    for(const d of sides){
      lock(m,0,-.024,.193,.107*d,-.159,.024,.044,silk,ochre);
      const x=d*.277,y=d>0?.091+.067*Math.cos(t):.168;
      const z=d>0?.237+.232*p.hit:.202;
      m.curve([[d*.154,.154,.008,.078,mist],[d*.236,.114,.057,.063,berry],[x,y,z,.054,mist]],8);
      m.group(x,y,z,-.139*d,()=>digits(m,d,mist,1.074));
    }
    bead(m,0,-.024,.185,.047,silk);
    for(const d of sides)m.sweep([[.119*d,.167,.099,.007,0xc075eb],[.086*d,.113,.147,.012,light],
      [.061*d,.136,.157,.009,0xc976ee],[0,.066,.153,.004,light]],5,true);
    m.group(0,.426,.046,-turn*.411,()=>{
      const r=[.286,.269,.316,.254,.307,.287][mode];
      m.lathe([[-.217,0,0,berry,.049],[-.184,.152,.163,mist,.038],
        [-.107,.243,.215,0x9956ba,.016],[-.017,.27,.226,mist],
        [r*.347,.251,.215,mist],[r*.631,.206,.184,mist],[r*.808,.157,.152,shade(mist,1.113)],
        [r*.938,.089,.104,shade(mist,1.186)],[r,0,0,mist]],20,true,true);
      for(const d of sides){
        m.group(.197*d,-.077,-.024,d*.44,()=>ear(m,d,[.21,.264,.187,.252,.215,.319][mode],mist,berry,
          [-.229,-.317,.287,.104,-.007,-.232][mode]),.786);
        m.group(d*.117,-.029,.207,d*.412,()=>gaze(m,d,.042,mist,0x7431a1,true,true));
        if(mode===1||mode===5)loop(m,.31*d,-.14,-.064,.052,.077,.011,gold,10);
      }
      m.group(0,-.12,.224,0,()=>laugh(m,p,.068));
      hood(m,mode,r);
    },1,.169*p.hit,.062*Math.sin(t)-.082);
  },1,.163*p.hit);
}
