import {finish,surface} from '../../preview-3d/surfaces.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,brass,cream,gold,gleam,bell,gem,blossom} from './forms.js';
import {sculpture} from './finish.js';

const cane=0x836737,husk=0xffcd50,light=0xffedac,indigo=0x283c58;
const teak=0x655035,fern=0x408041,lime=0x9bc336;
function cypress(m,x,y,z,d,len){
  m.curve([[x,y,z,.017,teak],[x+.097*d,y+.032,z+.018,.011,cane],
    [x+len*d,y-.051,z+.095,.001,fern]],6);
  for(let j=0;j<5;j++){
    const a=x+d*len*j*.165,l=(.136+.021*(j%2))*(1-.139*j),h=y+.035-.003*j*j;
    vaneTip(m,[a,h,z],[a+.048*d,h-.041,z+.057],[a+d*.061,h-l,z+.089],
      [.011,.03,.014],j%2?fern:lime,teak);
  }
}
// Casuarina has a spreading, downward hook with hanging needles.
// The terrace ox turns the pale horns back towards its poll.
function rack(m,d,wood,broken){
  const path=wood?
    [[d*.169,.131,-.071,.114,teak],[d*.299,.166,-.064,.11,cane],
      [d*.456,.237,-.037,.079,0xc89343],[d*.571,.311,.04,.058,0xe0c189],
      [d*.669,.298,.123,.04,cream],[d*.682,.195,.17,.023,light],[d*.593,.087,.204,.001,teak]]:
    [[d*.172,.126,-.058,.102,brass],[d*.283,.136,.027,.134,0xedaa45],
      [d*.398,.214,.057,.109,husk],[d*.419,.331,.093,.073,light],
      [d*.332,.423,.139,.042,cream],[d*.217,.411,.157,.016,cream],[d*.162,.355,.16,.001,brass]];
  surface(m,finish.horn,()=>m.curve(path.slice(0,broken?3:7),13));
  if(broken)return;
  if(wood){
    for(let i=0;i<3;i++){
      const [x,y,z]=path[i+1];
      cypress(m,x,y+.042,z+.036,d,.151-.018*i);
    }
    blossom(m,d*.543,.34,.067,.076,0xffb737);
  }else{
    for(let j=0;j<3;j++)m.group(d*(.249+j*.023),.141+.009*j,.011+.009*j,d*-.34,()=>{
      m.frustum(0,0,0,.125,.121,.013,j%2?brass:gleam,12);
    },1,0,-1.188*d);
  }
}
export function lairHorns(m,wood,chip){
  sculpture(m,'terrace/rack/'+wood+'/'+chip,q=>{
    for(const d of sides)rack(q,d,wood,chip&&d>0);
  });
}
export function braid(m,p){
  for(const d of sides){
    for(let j=0;j<3;j++){
      const row=[];
      for(let i=0;i<=13;i++){
        const u=i/13,a=2.094*j+u*10.09;
        row.push([d*(.246*u+.011*Math.sin(a)),-.243+.096*u+.014*Math.cos(a),
          .256-.192*u*u+.013*Math.sin(a),.017,j?gold:brass]);
      }
      m.sweep(row,6,true);
    }
    for(let i=0;i<3;i++){
      const x=d*(.237+.038*i);
      m.curve([[d*.194,-.132,.154,.029,brass],[x,-.153,.143,.041,gold],
        [x+d*.017,-.264+.02*i-.014*p.beat,.085,.002,gleam]],6);
    }
  }
  m.group(0,-.219,.253,0,()=>bell(m,0,-.128,.011,.082,gold),1,.231*p.beat,.313*p.step);
}
function stalk(m,x,y,z,d,len,c){
  const end=[x+d*len*.588,y+len,z-.047];
  m.curve([[x,y,z,.016,cane],[x+.062*d,y+.14,z,.011,c],[...end,.004,light]],6);
  for(let j=0;j<5;j++){
    const u=.41+j*.13,t=d*(j%2?-1:1);
    m.group(x+d*len*u*.572,y+len*u,z-.047*u,0,()=>{
      m.lathe([[-.042,.009,.011,brass],[-.01,.029,.028,c],[.018,.023,.019,husk],
        [.061,0,0,light]],7,true,true);
    },1,-.242,-t*.74-d*.39);
  }
}
export function goldenMane(m){
  for(const d of sides){
    for(let i=0;i<4;i++){
      const x=d*(.144+.042*i);
      stalk(m,x,.122,.018-.035*i,d,.404-.033*i,i%2?0xe19926:husk);
    }
    for(let i=0;i<4;i++){
      const a=.052*i;
      vaneTip(m,[d*.169,.066,-.078],[d*(.271+a*.54),.189-a,-.042],
        [d*(.376+a*.72),.247-1.876*a,-.034-a],[.047,.088,.054],husk,brass);
    }
    m.curve([[.221*d,.122,.117,.023,brass],[.122*d,.153,.225,.025,gold],
      [0,.047,.301,.002,cream]],7);
  }
  gem(m,0,.167,.226,.061,0x2db7d5);
}
// In the rainwood the tusker's cheek teeth grow up and around the head.
export function rainwoodTusks(m,chip){
  for(const d of sides){
    const shorn=chip&&d>0;
    surface(m,finish.horn,()=>{
      const sweep=[[d*.151,-.137,.182,.075,brass],[d*.213,-.124,.291,.078,0xe3bc87],
        [d*.312,-.068,.394,.059,cream],[d*.391,.057,.398,.043,light],
        [d*.388,.218,.319,.029,cream],[d*.302,.334,.245,.015,gleam],[d*.233,.337,.232,.002,cream]];
      m.curve(sweep.slice(0,shorn?2:7),12);
      if(!shorn)m.curve([[d*.17,-.141,.183,.051,brass],[d*.169,-.171,.332,.039,light],
        [d*.168,-.108,.485,.018,cream],[d*.139,-.034,.487,.001,cream]],9);
    });
    if(!shorn)for(let j=0;j<3;j++){
      m.group(d*(.271+.023*j),-.095+.017*j,.361+.015*j,-d*.579,()=>{
        m.frustum(0,0,0,.068,.067,.021,j%2?gold:indigo,10);
      },1,.592,-.828*d);
    }
  }
}
