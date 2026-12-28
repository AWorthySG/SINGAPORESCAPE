import {joint,sides,shade,bead,cream,gleam,gold,brass,ice,dark,teal,gem} from './forms.js';
import {sculpture} from './finish.js';
import {spottedClaw} from './estuary.js';
import {cuttingEdge} from '../creatures/shellwork.js';
import {branch,pearlDrop,glaze,juice,stripes,cobalt} from './reef.js';

function cannon(m,cracked,kick){
  m.group(0,.057,0,0,()=>{
    m.lathe([[-.047,0,0,0x26314a],[-.035,.086,.086,gold],[.014,.126,.126,0x333353],
      [.093,.108,.108,0x2b4364],[.216,.089,.089,brass],[.231,.112,.112,gold],
      [.264,.106,.106,brass],[.287,.074,.074,dark],[.223,.066,.066,dark],[.217,0,0]],13,true);
    if(kick>.41&&!cracked){
      m.ellipsoid(0,.293,0,.07,.044,.068,ice,8,5);
      m.frustum(0,.356,0,.069,.019,.111,cream,7);
    }
    if(!cracked)for(let j=0;j<5;j++)bead(m,.113*Math.sin(j*1.257),.041,.113*Math.cos(j*1.257),.016,gold);
  },1,1.237-.591*kick);
}
function softened(m,x,y,z,col){
  m.ellipsoid(x,y,z,.093,.099,.091,col,11,6);
  if(!m.coarse)m.ellipsoid(x-.019,y+.046,z+.078,.036,.01,.015,gleam,6,4);
}
function grip(m,s,d,c,chip) {
  const tip=s.kelp?gold:s.queen?glaze:shade(c,1.279);
  const shadeC=shade(c,.816);
  if(!m.coarse&&!chip&&!s.shear)cuttingEdge(m,d,c);
  m.ellipsoid(0,0,0,.14,.122,.119,c,14,8);
  if(s.mud)spottedClaw(m,d,chip);
  if(s.coral||s.pearls){
    const main=s.coral?gold:teal,rim=s.coral?brass:0x1d727e;
    m.curve([[-.096*d,-.018,.079,.031,rim],[-.028*d,-.046,.108,.047,rim],
      [.043*d,-.073,.09,.042,rim],[.113*d,-.056,.047,.023,rim]],8);
    m.curve([[-.097*d,-.012,.084,.026,main],[-.031*d,-.044,.123,.042,main],
      [.053*d,-.071,.11,.033,main],[.121*d,-.046,.052,.011,main]],9);
    if(!m.coarse)for(let i=0;i<4;i++)
      bead(m,(.098+i%2*.033)*d,.039+.024*i,.088-i%2*.015,.011,i%2?shade(c,1.288):0xfc8c55);
  }
  if(s.kelp){
    m.ellipsoid(-.014*d,-.053,.017,.13,.077,.112,brass,11,6);
    m.ellipsoid(-.009*d,-.034,.025,.133,.067,.111,gold,11,6);
    m.curve([[-.097*d,.013,-.078,.026,brass],[-.048*d,-.021,-.114,.027,gold],
      [.058*d,-.007,-.11,.029,gold],[.106*d,.028,-.081,.017,gleam]],8);
  }
  m.curve([[d*.011,-.041,-.033,.076,shadeC],[d*.078,.035,-.014,.105,c],[d*.095,.123,.005,.087,c],
    [d*.071,.201,.011,.056,chip?shadeC:tip],[0,.257,.032,.026,tip],
    [-d*.026,.257,.055,.002,tip]].slice(0,chip?3:6),12);
  if(s.shear&&!chip){
    for(let i=0;i<4;i++){
      m.ellipsoid(d*(.08+.009*Math.sin(i)),.044+.042*i,.032,.085-.009*i,.049,.073,stripes[i],10,6);
      m.frustum(.019*d,.079+.038*i,.067,.038,.003,.056,cream,6);
    }
  }
  if(s.hot&&d<0&&!chip){
    m.curve([[.062,.148,.064,.018,juice],[.093,.087,.084,.021,juice],
      [.108,.077,.103,.021,juice],[.121,.018,.104,.012,juice]],6);
    bead(m,.123,.007,.103,.024,juice);
  }
  if(s.queen){
    m.ellipsoid(.041*d,.071,.043,.122,.141,.092,glaze,12,7);
    for(let j=0;j<5;j++) {
      m.ellipsoid(.041*d+.044*Math.sin(j*1.257),.072+.046*Math.cos(j*1.257),.127,.025,.024,.013,cobalt,7,4);
    }
    gem(m,.041*d,.071,.139,.023,gold);
  }
  if(s.pearls&&!chip)pearlDrop(m,.011*d,.143,.067,.067);
  if(s.coral&&!chip)branch(m,d*.081,.126,.066,d,.784);
  if(!chip&&!m.coarse)m.curve([[.119*d,.03,.077,.006,tip],[.142*d,.109,.07,.012,tip],
    [.108*d,.169,.066,.009,gleam],[.068*d,.199,.068,.001,gleam]],5);
}

function bread(m){
  m.group(0,.246,0,0,()=>{
    m.ellipsoid(0,0,0,.131,.128,.124,cream,15,8);
    for(let j=0;j<7;j++){
      m.group(0,0,0,j*.898,()=>{
        m.curve([[0,.057,.095,.012,0xffebbf],[.007,.108,.056,.011,0xefd398],[.017,.123,0,.006,0xffdc98]],5);
      });
    }
  });
}

export function pincer(m,p,s,d,y) {
  const positive=d===1;
  const asset=s.twin&&positive?2:1;
  const broken=asset===2?p.spent:p.maim;
  const c=s.cap?0xf2a11d:s.kelp&&positive?0x297857:s.queen?cobalt:p.c;
  // Stagger near/far claw impacts. A disabled side draws back without
  // reducing the reach of the unaffected pincer.
  const hit=Math.max(0,1-Math.abs(p.swing-(positive?.606:.487))*4.589);
  const reach=(broken?.297:1)*(positive&&s.hot?.017:hit);
  const lift=.05*d*p.beat;
  const stretch=s.hot&&d<0||s.queen||s.kelp||s.shear||s.mud;
  const x=(s.shear?.433:stretch?.393:s.net?.552:.493)*d-d*reach*.154;
  const h=y+(s.shear?.047:stretch?-.081:.119)+lift+.181*p.prep+.089*reach;
  const z=(stretch?.398:s.net?.283:s.coral||s.pearls?.235:.146)+.331*reach-.101*p.prep;
  const elbow=[.427*d,h-.122,.047+.217*reach];
  m.curve([[d*.264,y-.061,.075,.07,c],elbow.concat(.073,c),[x,h,z,.068,c]],9);
  softened(m,...elbow,s.pearls?teal:s.cap||s.coral?gold:c);
  const ratio=(s.shear?1.244:s.coil?1.116:s.coral?(positive?1.227:.819):s.pearls?1.167:s.sand?.891:s.hot&&!positive?1.207:s.queen?1.221:s.kelp?1.134:1.057)*(broken?.818:1);
  m.group(x,h,z,-d*.218,()=>{
    const draw=chip=>{
      if(s.admiral){cannon(m,chip,reach);return;}
      sculpture(m,p.key+'/pincer/'+c+'/'+d+'/'+chip,q=>grip(q,s,d,s.shear?0xfa9838:c,chip));
      const snap=chip?.42:1-.82*reach;
      const hooked=!s.shear&&!s.queen&&!s.mud;
      m.group(-d*.046,hooked?.049:.004,hooked?.066:.031,0,()=>{
        if(!m.coarse&&!chip&&!s.shear)cuttingEdge(m,d,c,true);
        const edge=s.kelp?gleam:shade(c,1.294);
        const finger=hooked?
          [[.02*d,-.059,-.03,.06,shade(c,.65)],[-.03*d,.012,-.007,.064,c],
            [-.051*d,.082,.001,.051,s.kelp?gold:c],[-.038*d,.146,.015,.037,edge],
            [.004*d,.188,.021,.022,edge],[.044*d,.21,.022,.002,s.kelp?gold:shade(c,.502)]]:
          [[.02*d,-.059,-.03,.061,shade(c,.711)],[-d*.027,.021,-.007,.073,c],
            [-d*.048,.089,.001,.046,s.kelp?gold:s.shear?0xff4c7c:c],[-d*.029,.147,.015,.023,edge],
            [0,.168,.029,.002,s.kelp?gold:c]];
        m.curve(chip?finger.slice(0,3):finger,10);
        if(s.shear&&!chip)for(let i=0;i<3;i++)bead(m,.017*d,.119-i*.031,.016,.022,cream);
      },1,0,d*((hooked?.356:.412)*snap+.198*p.prep));
      if(!chip&&s.shear){
        m.sweep([[.079*d,.053,.083,.037,0x9938ca],[.091*d,.116,.088,.038,0xed356c],
          [.051*d,.198,.08,.029,0xff9819],[.017*d,.241,.069,.004,gold]],6);
      }
      if(s.hot&&positive&&!chip)bread(m);
    };
    if(s.twin||d<0)joint(m,p,asset,0,.081,0,.163,draw);
    else draw(broken);
  },ratio,(s.kelp||s.mud?1.793:stretch?.603:.097)+reach*.896-p.prep*.334,d*(s.shear?.395:s.mud?.071:stretch?(s.hot?1.267:.736):.143)+.164*p.beat);
}
