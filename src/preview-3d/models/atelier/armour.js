import { sheet, piping, tint } from '../../modelling.js';
import { finish, surface, tailoring } from '../../surfaces.js';
import { brass, gold, gleam, ink, pearl, leather, sides, silver, steel, tau } from '../figure.js';
import { buckle, jewel, leaf, mount, panel } from './trim.js';

// Swaged ridges rise out of the metal itself. Roll the lower end inward
// so it disappears into the visor or the leather band above the eyes.
function flutes(m,n,c,rise,bright) {
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    const form=(u,v)=>{
      const t=v*1.472,phi=a+(u-.5)*(.59-.37*v)+.102*v;
      const crest=Math.sin(u*Math.PI);
      const radius=.398*Math.cos(t)+.037*crest*Math.sin(2*t);
      return [Math.sin(phi)*radius,1.342+rise*Math.sin(t)+.023*Math.cos(phi)*(1-v),
        .93*radius*Math.cos(phi)];
    };
    sheet(m,form,4,m.coarse?4:7,(u,v)=>tint(c,.59+.508*Math.sin(u*Math.PI)+.074*v));
    if(!m.coarse&&i%2===0)piping(m,t=>form(.54,t*.96),7,t=>.01-.007*t,bright,4);
  }
}

function laurel(m,d,c,vein) {
  const at=t=>[d*(.126+.269*t),1.349+.213*t+.024*Math.sin(4*t),.366-.232*t*t];
  piping(m,at,11,t=>.012-.01*t,vein,5);
  for(let j=0;j<4;j++){
    const t=j*.19,start=at(t),[x,y,z]=at(t+.21);
    leaf(m,start,[x-.039*d,y+.069,z+.024],.028,c,{bend:.012*d,lift:.022});
    if(j!==3)leaf(m,start,[x+.061*d,y-.017,z+.019],.026,vein,{bend:-.012*d});
  }
}

// Narrow folded strip with a second, hooked tip. The asymmetric fan
// catches sky light and changes silhouette in profile.
function streamer(m,d,x,y,z,span,reach,c,e){
  const at=(u,v)=>{
    const a=Math.sin(u*2.17),k=v*2-1,w=.06*Math.sin(u*Math.PI)**.71;
    return [d*(x+span*(.42*u+.58*a)+w*k),y+reach*a-.143*u*u-.043*k*Math.sin(u*Math.PI),
      z-.507*u+.031*(1-k*k)*Math.sin(u*Math.PI)+.036*Math.cos(u*4)];
  };
  sheet(m,at,m.coarse?6:12,4,(u,v)=>tint(c,.71+.25*u+.26*v),d<0);
  piping(m,t=>at(t,.503),11,t=>.011*(1-t)+.001,e,4);
  if(!m.coarse)for(const v of [.219,.806]){
    piping(m,t=>at(.049+.914*t,v),10,t=>.007*(1-t)+.001,tint(c,1.285),4);
  }
}

function clasps(m,plate,edge,c,angle=.996){
  for(const d of sides)m.group(d*.368,1.273,.16,d*angle,()=>{
    m.block(0,-.031,.01,.19,.119,.049,plate,.022);
    jewel(m,0,-.028,.039,.068,c,edge,8);
    if(!m.coarse)for(const v of sides)m.rod(.083*v,-.034,.04,.083*v,.036,.034,.006,edge,5);
  });
}

export function parade(m,id,[dark,c,edge]){
  switch(id){
    case 'rogue':
      for(const d of sides){
        const edge=(u,v)=>{
          const a=(.89+.532*u)*d,r=.409+.019*Math.sin(v*3.14);
          return [r*Math.sin(a),1.041+.218*v+.087*u*u,.956*r*Math.cos(a)+.051*(1-v)];
        };
        sheet(m,edge,5,4,(u,v)=>tint(silver,.597+.26*v+.275*Math.cos(4*u)),d<0);
        piping(m,t=>edge(t,0),7,.011,0x494775,5);
        leaf(m,edge(.49,.52),[.462*d,1.335,.207],.039,0x80319f,{shaft:0xe6c8ff});
      }
      jewel(m,0,1.409,.416,.073,0x9243d8,silver);
      return;
    case 'swordsman':
      for(const d of sides){
        laurel(m,d,0xd2e7f6,0x779ab4);
        streamer(m,d,.017,1.652,.095,.043,.328,0xc3132e,0xff6a4e);
      }
      jewel(m,0,1.417,.432,.065,0xbc1935,0xffda86);
      return;
    case 'corsair':
      for(let j=0;j<3;j++)streamer(m,1,.292+j*.019,1.424,-.072,.128+.026*j,.33+.058*j,
        [0x116378,0x16a7ac,0x4bd7c9][j],0xadfff2);
      jewel(m,0,1.468,.446,.048,0x3be2ca,0xf6b737,4);
      return;
    case 'paladin':
      for(const d of sides){
        for(let j=0;j<3;j++)leaf(m,[d*.328,1.243,.218],
          [d*(.611-.069*j),1.284+.101*j,.159-.045*j],.041,j===0?0xeab655:pearl,
          {lift:.036,shaft:gold,bend:-d*.025});
      }
      jewel(m,0,1.454,.47,.058,0x1666d4,gold,8);
      return;
    case 'knight':
      flutes(m,8,0x557ab5,.283,silver);
      clasps(m,0x172c62,gold,0x2168d0);
      // Raised comb of overlapping cold-blued plates down the spine.
      for(let j=0;j<3;j++)m.curve([[0,1.513,.262-.053*j,.029,steel],
        [0,1.67+.042*j,.061,.049,j===2?0x2d5cb0:silver],
        [0,1.667+.041*j,-.215,.037,0x355894],[0,1.52+.055*j,-.457-.072*j,.001]],7);
      return;
    case 'berserker':
      flutes(m,7,0xb76732,.286,0xe89a48);
      for(const d of sides)for(let j=0;j<3;j++){
        const x=.334+.048*j;
        leaf(m,[d*x,1.353,-.051],[d*(x+.068),1.089-.037*j,-.164],.061,
          [0x8f4c2b,0xcb8851,0xffddb4][j],{lift:.029,bend:d*.086});
      }
      jewel(m,0,1.363,.399,.068,0xb14b26,gleam,5);
      return;
    case 'juggernaut':
      flutes(m,6,0x3f4d61,.298,0xb6cee0);
      for(const d of sides)m.group(d*.361,1.203,.128,d*1.122,()=>{
        const guard=(u,v)=>[(u-.5)*(.259-.064*v),.309*v-.136+.04*u,.048+.061*Math.sin(Math.PI*u)];
        sheet(m,guard,6,5,(u,v)=>tint(c,.61+.498*v));
        for(const v of [0,.65,1])piping(m,t=>guard(t,v),6,.012,edge,5);
        for(const u of [.19,.81])m.ellipsoid(...guard(u,.292),.019,.019,.022,silver,6,4);
      });
      return;
    case 'gladiator':
      for(const d of sides)laurel(m,d,gleam,0xa24922);
      jewel(m,0,1.54,.324,.066,0xa82028,gold,8);
      return;
    case 'lancer':
      for(const d of sides){
        for(let j=0;j<3;j++)streamer(m,d,.036,1.583,.023,.044+j*.021,.415-.042*j,
          [0x253590,0x24639e,0x2298ac][j],j===0?0xc1d5ff:0x8cfff4);
      }
      clasps(m,steel,silver,0x17a2aa);
      return;
    case 'brawler':
      surface(m,finish.leather,()=>{
        for(const d of sides){
          m.group(.376*d,1.236,.137,1.19*d,()=>{
            m.ellipsoid(0,0,.024,.114,.139,.057,0x833024,12,6);
            m.ellipsoid(0,0,.047,.092,.111,.051,0xc9492d,12,6);
            for(let j=-1;j<=1;j++)m.ellipsoid(.049*j,.011,.089,.014,.018,.009,ink,7,4);
          });
          if(!m.coarse)for(let j=0;j<7;j++){
            const a=.132*j+.087;
            m.rod(d*(.058+.051*Math.cos(a)),1.32+.257*Math.sin(a),.409*Math.cos(a),
              d*.077,1.34+.244*Math.sin(a),.401*Math.cos(a),.007,0xffca78,4);
          }
        }
      });
      return;
    case 'samurai':
      flutes(m,10,0x921829,.287,0xe76c34);
      for(const d of sides)for(let j=0;j<3;j++){
        const q=.275-.042*j;
        leaf(m,[.109*d,1.396,.356],[d*(.338+.04*j),1.583-.073*j,q],.042,0xe09029,
          {bend:-.041*d,shaft:gleam,lift:.043});
      }
      jewel(m,0,1.452,.394,.071,0xdf2830,gold,8);
      return;
    case 'halberdier':
      flutes(m,8,0x9d412a,.262,0xd68940);
      for(const d of sides)streamer(m,d,.011,1.534,.079,.089,.309,0x91203a,0xf47a4c);
      clasps(m,0x622638,0xde9344,0x9a3124);
      return;
    case 'monk':
      for(let j=-2;j<=2;j++)leaf(m,[.025*j,1.311,.396],[.103*j,1.49-.042*Math.abs(j),.362],
        .048,Math.abs(j)===1?0xf47e26:gold,{shaft:gleam,lift:.035});
      jewel(m,0,1.351,.425,.047,0x087d74,gold);
      return;
    case 'merchant':
      m.group(0,.114,-.052,0,()=>{
        for(const d of sides)laurel(m,d,0xefae4b,0xdc6932);
        jewel(m,0,1.299,.422,.063,0x04a283,gold,8);
      });
  }
}

// Each skirt is made from overlapping lames. Open the outer plates
// around the boots. The centre stays free for a clasp or tabard.
function fauld(m,angle,count,c,edge,short=false){
  const h=short?.219:.181,s=.917/count;
  for(let j=0;j<count;j++){
    const a=angle+(j-(count-1)*.5)*s;
    const at=panel(m,a,t=>s*(.44+.044*t),
      u=>h+.061*Math.abs(a-angle)+.046*u*u,.39,j%2?c:tint(c,.869),
      {material:finish.metal,edge,rise:t=>.107-.048*t,puff:.009,steps:5,rows:3});
    if(!m.coarse)m.ellipsoid(...at(.497,.772,.012),.014,.015,.014,edge,7,4);
  }
}

function harness(m,c,edge,front=true,y=.317) {
  const at=panel(m,front?0:Math.PI,1.38,x=>y+.061*x*x,x=>y+.088+.061*x*x,c,
    {rise:t=>.083-.022*t,puff:.004,edge,rim:.007,material:finish.leather,steps:18,rows:2});
  piping(m,t=>at(t,1,.003),17,.007,tint(c,1.218),5);
  if(front)mount(m,0,y+.049,.095,()=>buckle(m,0,0,0,.148,.114,edge));
}

function guard(m,d,c,edge,contrast,k) {
  const upper=u=>.588+.093*u*d;
  const at=panel(m,d*.62,t=>.235+.104*t,
    u=>.328+.075*u*d+.091*u*u,upper,c,
    {rise:t=>.082-.034*t,edge,rim:.009,puff:.012,material:finish.metal,steps:8,rows:4});
  for(let j=0;j<k;j++){
    const start=(j+1)/(k+1);
    piping(m,t=>at(.125+.76*t,start+.054*Math.sin(Math.PI*t),.006),7,
      t=>.004+.007*Math.sin(t*Math.PI),contrast,4);
  }
}

export function battleDress(m,id,[dark,c,edge],covered) {
  switch(id){
    case 'rogue':
      for(const d of sides){
        const fold=panel(m,d*.787,.32,t=>.245+.059*t*t,.501,d<0?0x482056:dark,
          {rise:.074,puff:.022,folds:3,edge:0xd07bac});
        if(!m.coarse)piping(m,t=>fold(t,.226,.002),7,.005,0xb258a2,4);
      }
      mount(m,0,.67,.12,()=>jewel(m,0,0,0,.064,0xf672ac,0xffc575,4));
      return;
    case 'swordsman':
      for(const d of sides){
        fauld(m,1.146*d,4,0x84213a,0xe59d53);
        // Hinged scales flank the two gold buttons.
        for(let j=0;j<3;j++)leaf(m,[.099*d,.476+.054*j,.479],[.257*d,.521+.056*j,.394],
          .019,j===2?0xffcb64:0x8f1d27,{bend:-.017*d,lift:.012});
      }
      return;
    case 'corsair':
      for(const d of sides){
        const turn=panel(m,t=>d*(.975-.392*t),.192,
          u=>.17+.077*Math.abs(u),.5,0x123250,
          {edge:0xdf9a37,rise:t=>.144-.087*t,folds:2});
        if(!m.coarse)piping(m,t=>turn(.6,t,.012),8,.005,edge,4);
      }
      if(!covered)harness(m,leather,brass,false,.294);
      return;
    case 'paladin':
      panel(m,0,t=>.417-.211*t,u=>.149+.066*Math.abs(u),.517,pearl,
        {edge:gold,folds:3,rise:t=>.167-.092*t,puff:.015,steps:12});
      for(const d of sides)guard(m,d,0xffebc0,gold,0xe7a33c,1);
      jewel(m,0,.586,.514,.036,0x12a2da,gold);
      return;
    case 'knight':
      for(const d of sides)guard(m,d,c,gold,0x96c9ff,2);
      {
        const blue=panel(m,0,t=>.39-.182*t,x=>.136+.066*Math.abs(x),.426,0x214fc0,
          {edge:gold,rise:t=>.189-.11*t,folds:2,puff:.014});
        piping(m,t=>blue(t,.184,.006),10,.007,0xffe3a4,5);
      }
      jewel(m,0,.564,.504,.069,0x196cec,gold,5);
      return;
    case 'berserker':
      harness(m,0x552829,0xe8a447);
      if(!covered)harness(m,0x552829,0xbc703d,false);
      for(const d of sides)for(let j=0;j<4;j++){
        const a=d*(.187+.238*j);
        mount(m,a,.559+.015*j,.045,()=>{
          leaf(m,[-.047,.076,.05],[.049*d,-.131+.014*j,.026],.058,
            [0xf2be77,0x99542f,0xe9af68,0xc7713f][j],{bend:d*.019,shaft:0xfeda9a,lift:.031});
        });
      }
      return;
    case 'juggernaut':
      for(const d of sides){
        fauld(m,.526*d,3,0x384255,silver,true);
        mount(m,d*.83,.545,.105,()=>{
          m.block(0,.01,.012,.099,.301,.044,dark,.018);
          for(const y of [.116,.043,-.043,-.116])m.ellipsoid(0,y,.038,.025,.024,.018,edge,7,4);
        });
      }
      return;
    case 'gladiator':
      for(const d of sides){
        fauld(m,d*.483,4,0x7d263b,gold);
        mount(m,.729*d,.554,.086,()=>jewel(m,0,0,0,.048,gold,brass,8));
      }
      return;
    case 'lancer':
      panel(m,0,t=>.489-.137*t,u=>.129+.091*Math.abs(u),.519,c,
        {rise:t=>.187-.125*t,material:finish.cloth,puff:.014,edge:silver,folds:2});
      for(const d of sides){
        guard(m,d,dark,edge,silver,1);
        m.rod(0,.236,.439,.121*d,.309,.427,.012,silver,5);
      }
      return;
    case 'brawler':
      harness(m,0x602329,0xf5bf59,true,.278);
      if(!covered)harness(m,0x602329,0xd58743,false,.292);
      for(const d of sides)panel(m,.898*d,.222,u=>.278+.058*u*u,.607,dark,
        {rise:.036,puff:.028,folds:2,edge:0xf7a454,material:finish.leather});
      return;
    case 'samurai':
      for(const d of sides){
        fauld(m,d*.497,3,0x98162d,0xd08649);
        mount(m,.75*d,.508,.11,()=>{
          for(let j=-1;j<=1;j++)for(const f of sides)
            m.rod(-.028*f,j*.074-.037,0,.028*f,j*.074+.037,0,.009,0x252240,5);
        });
      }
      harness(m,ink,0xdda13a,true,.301);
      return;
    case 'halberdier':
      for(const d of sides){
        fauld(m,d*.544,3,0x934124,0xe0a457,true);
        for(let j=0;j<3;j++)mount(m,.729*d,.353+.151*j,.077,()=>{
          buckle(m,0,0,0,.079,.073,0xd49047);
        });
      }
      return;
    case 'monk':
      for(const d of sides)panel(m,.833*d,.441,t=>.178+.082*t*t,
        t=>.466+.154*t*d,0xf29119,{edge:0xffdb66,rise:t=>.12-.063*t,folds:3,puff:.025});
      return;
    case 'merchant':
      for(const d of sides){
        const at=panel(m,t=>d*(1.024-.515*t),.351,x=>.157+.09*x*x,.621,
          dark,{rise:t=>.157-.089*t,edge:gold,puff:.009});
        if(!m.coarse)piping(m,t=>at(t,.153),8,.007,0xef9258,4);
        for(let j=0;j<3;j++)mount(m,d*.306,.361+j*.097,.066,()=>{
          m.ellipsoid(0,0,.006,.023,.024,.014,gold,7,4);
        });
      }
      return;
  }
}
