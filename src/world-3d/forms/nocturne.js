import {bead,rigid} from '../../preview-3d/models/figure.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {gold,pearl,dark,sides,shade,lock} from '../creatures/shapes.js';
import {rosette} from '../creatures/contour.js';

const jade=0x187b6b,paddy=0xfbc962,moon=0xd8fff7,twine=0x8a471a;
const shapes={
  // opening angle, shoulder lift, fan length, spread of tips, primaries
  spotted_wood_owl:[1.239,-.526,.391,.326,6],
  rainbarrel_owlet:[1.192,-.731,.327,.287,5],
  strawcap_owl:[.391,-.814,.338,.261,6],
  watchtower_owl:[1.416,-.736,.471,.351,7],
  reedpipe_owl:[.091,.824,.446,.471,7],
  celadon_screech:[1.173,-.663,.391,.318,6],
  prism_owl:[.346,-.008,.504,.392,6],
};

// Make a layered fan like the little rounded primaries in the portraits.
// Use the same wing pivot through a hop, a flare, and a dive.
function fan(m,d,key,c,edge,l,spread,n){
  const green=key==='celadon_screech',gem=key==='prism_owl';
  const owlet=key==='rainbarrel_owlet',wood=key==='spotted_wood_owl';
  const bars=wood||key==='watchtower_owl';
  for(let row=0;row<3;row++){
    if(m.coarse===2&&row===1)continue;
    const t=1-.239*row;
    const count=n-row;
    const shadow=shade(c,.918);
    for(let j=0;j<count;j++){
      const f=j/(count-1);
      const a=(.573-f)*spread*2.236;
      const run=(l+.011*Math.sin(f*4.184)-.188*f*f)*t;
      const r=(.072-.004*row)*(owlet?.927:1);
      const drift=.008*f+.007+row*.026;
      const tone=green?row===0?0x056755:jade:shade(c,1.096-.163*(j%2)+.084*row);
      const border=green?paddy:gem?0xb2ffff:bars?0xffce84:edge;
      const lines=gem?[[0,.16],[.25,.716],[.62,1],[.801,.633],[1,.012]]:
        [[0,.394],[.267,.852],[.561,1],[.796,.952],[.913,.741],[.978,.453],[1,.073]];
      const at=vane(m,lines.map(([u,v])=>{
        const cx=.013+u*run*Math.cos(a),cy=.034+u*(run*Math.sin(a)-.098*f);
        const z=(.036+.026*row)*Math.sin(u*3.142)+drift;
        return [[(cx+r*v*Math.sin(a))*d,cy-r*v*Math.cos(a),z],
          [(cx-r*v*Math.sin(a))*d,cy+r*v*Math.cos(a),z]];
      }),tone,border,{camber:.019,band:.103});
      if(wood&&row>0)bead(m,...at(.716,.616,.016),.014,pearl);
      if(!m.coarse){
        m.sweep([[...at(.164,.513,.003),.003,shadow],[...at(.49,.49,.003),.003,tone],
          [...at(.863,.515,.004),.002,border]],4);
        if(green||bars){
          const u=green?.741:.646;
          m.sweep([[...at(u,.07,.004),.006,border],[...at(u+.097,.461,.005),.009,border],
            [...at(u+.074,.722,.004),.006,border],[...at(u-.043,.962,.001),.002,border]],5);
        }
      }
    }
  }
}
export function owlWings(m,p,h,c,edge,f){
  const [yaw,pitch,len,spread,count]=shapes[p.key];
  const lift=p.hit*.863+(p.windup?.377:0);
  const breath=.039*Math.sin(p.t*4.371);
  const spreadHigh=p.key==='spotted_wood_owl'&&p.form?.habitat&&p.form.stage==='elder';
  const flare=spreadHigh?.983+.061*Math.cos(p.t*4)-.812*p.hit:0;
  const sweep=spreadHigh?.572+.419*p.hit:Math.max(.04,yaw-f.raise*.918-lift);
  const high=spreadHigh?.71*flare+breath:pitch+breath+lift*.726+f.raise*.52;
  for(const d of sides){
    const hinge=.166*f.w;
    m.group(hinge*d,h+.071,spreadHigh?-.099:.091,sweep*d,()=>{
      m.ellipsoid(.059*d,-.007,-.023,.125,.096,.071,c,9,6);
      for(let j=0;j<3;j++)lock(m,.056*d,.028-.041*j,.028,
        d*(.168-.01*j),-.006*j,.044,.034,c,j%2?c:shade(c,1.239));
      const length=len*(.709+.291*f.wing)*(spreadHigh?1.306:1);
      const key='owl/wing/'+(p.form?.id||p.key)+'/'+d;
      rigid(m,key,q=>fan(q,d,p.key,c,edge,length,spread*f.fan,count),m.coarse);
    },1,-.029,high*d);
  }
}

export function earFans(m,p,f,c){
  const key=p.key,watch=key==='watchtower_owl',green=key==='celadon_screech';
  const gem=key==='prism_owl';
  if(key==='rainbarrel_owlet'){
    for(const d of sides)for(let i=0;i<7;i++){
      const a=i*.596;
      lock(m,d*.127,.087,-.081,.106*d,.094*Math.sin(a),.097*Math.cos(a),
        .037,c,i%2?0xf6ce8f:0xe79754);
    }
  }else if(watch||green||gem){
    const tone=watch?0x525779:green?jade:0x85c8fb;
    for(const d of sides){
      for(let i=0;i<(gem?4:3);i++){
        const w=i*.018;
        const at=vaneTip(m,[d*.046,.076,.169],
          [d*(.112+w),.152+w,.103-.042*i],
          [d*(gem?.119+.074*i:.287-w),(gem?.407:watch?.316:.264)-.043*i,-.054-.029*i],
          [-.036*d,.046,.013],i%2?tone:c,green?paddy:gem?moon:0x23273e);
        m.sweep([[...at(.142,.5,.006),.006,tone],[...at(.51,.49,.006),.013,green?paddy:pearl],
          [...at(.874,.47,.005),.002,tone]],6);
      }
      m.curve([[d*.009,.032,.227,.013,tone],[d*.093,.08,.223,.032,tone],
        [d*.167,.128,.149,.033,green?paddy:pearl],[d*.252,.206,.056,.001,tone]],8);
      if(green)m.curve([[d*.171,.036,-.074,.019,jade],[d*.254,.084,-.011,.031,paddy],
        [d*.226,.123,.021,.018,paddy],[d*.212,.092,.03,.004,jade]],7);
    }
  }else if(key==='spotted_wood_owl'&&f.profile){
    if(p.form?.habitat&&p.form.stage==='elder'){
      // Swept ear coverts have a pale inner barb and two dark tips.
      for(const d of sides)for(let j=0;j<3;j++){
        const x=d*(.093+j*.036),h=.163-j*.027;
        const feather=vaneTip(m,[x*.876,h-.038,.037],[x+.067*d,h+.079,.022],
          [x+d*(.142+.024*j),h+.213-.04*j,-.082],[.063,.011,-.007],c,twine);
        m.sweep([[...feather(.05,.5,.004),.007,paddy],[...feather(.483,.49,.007),.017,pearl],
          [...feather(.813,.49,.004),.002,paddy]],5);
      }
    }
    // Different broods have a smooth brow or a longer spotted hood.
    for(const d of sides)for(let i=0;i<f.profile+2;i++){
      const a=.334+.713*i/(f.profile+1);
      const x=.188*Math.sin(a)*d;
      const height=f.extra?.039:.007;
      const y=.156*Math.cos(a);
      const fan=f.profile>2?.107:.046;
      lock(m,x,y,-.04,d*fan,height+.047*f.mane-.014*i,-.129-.014*i,.038,c,i%2?0xf3d1b4:shade(c,1.208));
    }
  }
}

export function flute(m,h){
  const hue=0xffbf54;
  m.group(0,h,.053,0,()=>{
    m.rod(-.323,0,0,.332,0,0,.042,hue,13);
    for(let a=-1;a<=1;a++){
      m.rod(a*.291-.016,0,0,a*.291+.016,0,0,.046,twine,12);
      m.rod(a*.291-.007,0,0,a*.291+.007,0,0,.048,0xfcde94,12);
    }
    for(const d of sides){
      m.rod(.324*d,0,0,.334*d,0,0,.043,0xffdc74,11);
      m.rod(.334*d,0,0,.338*d,0,0,.028,dark,11);
    }
    for(let i=-3;i<=3;i++)if(i)bead(m,.081*i,.013,.035,.012,dark);
  });
}
export function throat(m,key,skin){
  if(key==='spotted_wood_owl'||key==='strawcap_owl')return false;
  const green=key==='celadon_screech',watch=key==='watchtower_owl';
  const tint=green?0xe4be62:watch?0x443657:0xe2bd8a;
  const n=key==='rainbarrel_owlet'?2:4;
  for(const d of sides)for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    const a=d*(2.937-.516*j-.205*(i%2));
    rosette(m,skin,.139+i*.037,a,.019,.111,tint);
  }
  return true;
}
