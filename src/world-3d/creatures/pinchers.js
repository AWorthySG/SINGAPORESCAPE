import {footing,bristles,gaster} from '../forms/huntsman.js';
import {spurs,prongs} from '../forms/scuttle.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {eye,shade,cheek,pearl,dark,sides,smile} from './shapes.js';
import {vane,vaneTip} from './vanes.js';
import {contour,marking,rosette} from './contour.js';
import {bead} from '../../preview-3d/models/figure.js';
import {jointedLeg,spiderFace,abdomen,sting} from './arachnids.js';
import {mantle,walkingLeg} from './shellwork.js';
import {sideRidge} from './tideline.js';
import {carapace,chela} from './carapace.js';
const coat={
  fiddler_crab:[0xfc9723,0x278cd1,0xffc23b,0xff7120],
  kelong_crab:[0x247dbf,0x224ba0,0xcaf7fa,0x1f83c1],
  mud_crab:[0x788133,0x445532,0xffbd49,0x597635],
  giant_crab:[0xef611b,0xdb4223,0xffb645,0xf67414],
};
export function crab(m,p){
  const {step,key,t,hit}=p;
  const [c,back,k,clamp]=coat[key];
  const {fan=1,reach=1,mane=1,rays=3,stage,habitat}=p.form||{};
  const wild=stage==='wild',feral=stage==='feral',young=stage==='young';
  const rear=!!habitat&&feral,low=wild||young,old=stage==='ancient';
  const stance=feral?.113:wild?-.046:young?-.081:stage==='dire'?.072:0;
  const fiddle=key==='fiddler_crab',dock=key==='kelong_crab',giant=key==='giant_crab',mud=key==='mud_crab';
  const y=.283+(wild?.037:feral?-.028:0)+.023*Math.abs(step)+.011*Math.sin(4*t);
  for(const d of sides){
    for(let j=0;j<4;j++){
      const z=j*.136-.258,a=d*(j%2?-step:step);
      const x=d*(.501+stance+.072*Math.sin(j*1.079));
      const knee=y+.05+a*.039;
      if(!m.coarse){
        walkingLeg(m,p,d,[d*.246,y-.029,z*.718],[x,knee+.014,z*1.23],
          [x*1.147,.166+.038*a,z*1.548],[x*1.097+.04*a,.014+.077*Math.max(0,a),z*1.709],c,true);
        continue;
      }
      const flex=.079*Math.max(0,a),deep=shade(back,.557);
      m.sweep([[d*.236,y-.032,z*.716,.059,deep],[x*.825,knee,z,.063,c],
        [x,knee+.019,z*1.232,.045,k],[x*1.034,knee-.038,z*1.305,.041,deep],
        [x*1.116,.169+.039*a,z*1.511,.048,c],[x*1.139,.087+flex,z*1.628,.03,k],
        [x*1.061+.04*a,.011+flex,z*1.759,.003,deep]],m.coarse===2?4:6,true);
    }
  }
  m.group(0,y,0,0,()=>carapace(m,back,c,dock?0xb1ecf9:pearl,
    {tall:giant,spots:!dock,fleck:mud?0xffc862:fiddle?0xa5efff:0}),.899);
  if(p.form?.sections)m.group(0,y,0,0,()=>rigid(m,'tidal/spurs/'+p.form.id,
    q=>spurs(q,p,back,k),m.coarse));
  if(!m.coarse){
    m.group(0,y-.022,0,0,()=>mantle(m,giant?c:back,false,giant),.978);
  }
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=.228+.059*j;
      if(dock)m.sweep([[d*x,y+.119,-.08,.069,back],[d*(x+.137),y+.179,-.132,.002]],7);
      if(!m.coarse)bead(m,d*x,y+.189-.029*j,-.061+.066*j,.031-j*.007,k);
    }
    const n=giant?3:dock?2:fiddle?4:6;
    m.group(0,y,0,0,()=>sideRidge(m,p,d,back,k,n,dock?.158:giant?.017:fiddle?.03:.072));
    if(p.form?.sections)for(let j=0;j<Math.min(5,rays);j++){
      const z=-.188+.284*j/Math.min(5,rays),x=d*(.287+.048*Math.cos(9*z));
      m.sweep([[x,y+.109,z,.038,back],[x+.055*d,y+.158,z-.013,.026,c],
        [x+.126*d*fan,y+.171*reach,z-.076,.001,k]],6,true);
    }
    const dy=fiddle?.37:giant?.112:.092;
    if(fiddle){
      m.rod(.117*d,y+.123,.157,.136*d,y+dy,.153,.026,k,7);
      bead(m,d*.136,y+dy,.156,.077,k);
    }
    m.group(.132*d,y+dy,fiddle?.194:.292,d*.39,()=>{
      if(!fiddle)m.ellipsoid(0,0,-.016,.064,.063,.041,shade(c,.546),11,6);
      eye(m,0,0,.009,fiddle?.055:.049,giant||mud,dock?0x318392:0x733524,d);
    });
    m.group(.202*d,y+.014,.275,.544*d,()=>cheek(m,0,0,0,giant?.046:.042));
    // Fiddlers display a greatly enlarged signalling claw. The mud
    // crab carries a crushing claw high and a smaller cutter down low.
    const lead=d===(rear||mud&&wild&&!habitat?-1:1);
    const master=fiddle&&lead,crusher=mud&&lead;
    const raised=master||crusher||giant&&lead;
    const strike=Math.min(1,hit*(1+.196*d));
    const ready=.028*Math.sin(6*t+d*.327);
    const [display,weight,width,roll]=prongs(p.form,d);
    const x=d*((giant?.472:mud?.512:.526)-.163*strike+(stance+width)*(1-strike));
    const high=master?.311:crusher?.236:raised?.219:dock?.114:fiddle?.018:-.054;
    const offset=wild?lead?.082:-.07:feral?lead?-.081:.205:young?.013:0;
    const h=y+high+ready*d+(.088-high)*strike+(display+offset)*(1-strike);
    const z=(giant?.393:mud?.346:.281)+.333*strike;
    const elbow=[d*(.401+.062*strike),y-.047+.061*high,.183+.078*strike];
    const inner=shade(c,.581);
    m.sweep([[d*.223,y-.015,.116,.066,inner],[.331*d,y-.017,.132,.088,c],
      [...elbow,.044,inner]],8,true);
    m.sweep([[...elbow,.046,inner],[elbow[0]*.843+x*.157,elbow[1]+.026,elbow[2]+.022,.073,c],
      [.326*elbow[0]+.674*x,h-.037,z-.031,.085,clamp],[x,h,z,.068,inner]],9,true);
    const size=master?1.42:fiddle?.591:dock?.855:crusher?1.242:mud?.895:giant?1.127:1;
    const tilt=master?.127:crusher?.163:raised?.411:dock?(display>.208?.367:.762):.542;
    const turn=feral?lead?-.961:-.419:wild?lead?.119:1.613:master?-.436:crusher?-.314:raised?-.293:dock?.694:.94;
    m.group(x,h,z,-d*(.226+.107*strike),()=>{
      chela(m,d,clamp,mud?0x35243a:dock?pearl:k,strike,feral?.834:low?.298:display>.287?.779:undefined);
      if((mud||giant)&&(feral||stage==='dire')&&lead){
        for(let i=0;i<3;i++){
          const f=i/2,x=(.108+.022*f)*d;
          m.sweep([[x,.08-.094*f,0,.037,clamp],[x+.073*d,.089-.118*f,-.009,.027,back],
            [x+.139*d,.138-.174*f,-.043,.002,k]],6,true);
        }
      }
      if(!m.coarse&&(mud||master))surface(m,finish.horn,()=>{
        for(const [u,v,w,r] of [[.024,-.042,.104,.019],[.069,-.013,.097,.014],[.052,.024,.109,.011]]){
          m.ellipsoid(d*u,v,w,r,r*.817,r*.611,mud?0xffb343:pearl,8,4);
        }
      });
    },size*(.759+.241*mane+weight),tilt+(1.136-tilt)*strike,d*((turn+roll)*(1-strike)+.209*strike));
  }
  if(mud){
    m.ellipsoid(0,y-.003,.347,.06,.047,.019,dark,13,7);
    m.ellipsoid(0,y+.035,.36,.061,.021,.012,c,10,5);
    m.ellipsoid(0,y-.024,.362,.04,.022,.009,0xfd7384,10,6);
  }else smile(m,0,y-.012,.351,.057,.009);
  if(dock) {
    m.group(.069,y+.067,0,0,()=>{
      const rope=0xf8cd86;
      // Each strand wraps over the dome to the shell rim, crossing
      // over and under the transverse ropes at alternating knots.
      for(let j=-1;j<=1;j++){
        const a=.14*j;
        for(let axis=0;axis<2;axis++){
          const strand=[];
          for(let i=-6;i<=6;i++){
            const u=i/6,x=axis?a:u*.378-.064,z=axis?u*.31:a;
            const h=.222*Math.sqrt(Math.max(0,1-((x+.064)/.428)**2-(z/.366)**2));
            const knot=.009*(axis?1:-1)*Math.cos(u*Math.PI*2+j*Math.PI);
            strand.push([x,h-.019+knot,z,.015,rope]);
          }
          m.sweep(strand,m.coarse?5:7,true);
        }
      }
      if(old||habitat){
        const side=habitat?-1:1;
        m.curve([[-.198,.16,-.041,.017,rope],[-.319,.209,-.112,.021,rope],
          [-.373,.321,-.099,.017,rope],[-.319,.394,-.044,.012,rope]],7);
        m.group(-.319,.382,-.045,side*.362,()=>{
          m.ellipsoid(0,.007,0,.091,.123,.078,old?pearl:0xe5ab3b,10,6);
          m.frustum(0,.012,0,.097,.094,.062,0xba382b,10);
          m.rod(0,-.151,0,0,.149,0,.02,rope,7);
        },old?1.124:.744,.269,.612*side);
      }
      m.group(.159,.202,-.034,-.342,()=>{
        m.lathe([[-.102,0,0,0x163958],[-.091,.047,.047,0x163958],[-.063,.08,.08,0xec3531],
          [-.021,.099,.099,0xe13a27],[-.015,.1,.1,pearl],[.028,.097,.097,pearl],
          [.034,.095,.095,0xe5472e],[.082,.067,.067,0xeb3924],[.103,.021,.021,0x922a29],
          [.104,0,0]],15,true);
        m.frustum(0,.105,0,.022,.019,.022,rope,8);
        m.curve([[0,.112,0,.012,rope],[-.04,.146,0,.012],[-.126,.12,.016,.011],
          [-.22,.048,.013,.014],[-.317,-.009,0,.012]],7);
      },1,.175,.632);
    },1,0,-.153);
  }
}
function mosquito(m,p) {
  const {t,hit}=p,{fan=1,reach=1,rays=3,stage,habitat}=p.form||{};
  const young=stage==='young',old=stage==='elder',dire=stage==='dire',swoop=stage==='feral';
  const arc=young?.421:old?-.181:dire?.274:swoop?-.266:.021;
  const stroke=habitat?.141:young?.486:swoop?.736:stage==='wild'?.664:.319;
  const c=0x605776,light=0xe4d7ec;
  m.group(0,.611+.058*Math.sin(t*8)-hit*.135,.151*hit,0,()=>{
    const husk=contour(m,[[-.483,0,.094,.094],[-.413,.043,.049,.146],
      [-.324,.066,.015,.163],[-.216,.06,-.026,.094],[-.144,.039,-.028,.052],
      [-.087,.094,-.086,.119],[0,.118,-.094,.144],[.094,.093,-.043,.116],
      [.173,0,.034,.034]],c,{back:shade(c,1.17),belly:0x94707c,n:14});
    for(const d of sides){
      for(let i=0;i<4;i++){
        const z=-.198-i*.063;
        marking(m,husk,[[z,0,.01],[z-.024,d*1.26,.012],[z-.01,d*2.87,.006]],light);
      }
      m.group(.055*d,.099,-.016,d*stroke,()=>{
        const rows=[[.001,.022,.01],[.113,.065,.063],[.27,.101,.069],[.427,.097,.054],
          [.497,.063,.041],[.542,.004,.001]].map(([x,a,b],i)=>{
          const bend=x*x*(habitat?.476:old?-.382:dire?.59:.09);
          const w=old?1.78:young?1.425:swoop?.859:1;
          const point=d*x*fan;
          return [[point,bend-.032*x,-a*w-x*x*(dire?.419:.162)],[point,bend,b*w+(i%2?.009:0)]];
        });
        const sheet=vane(m,rows,0xfde4ce,0x967080,{axis:[0,1,0],camber:.019});
        // Primary vein and short cross veins follow the membrane through
        // the wing beat. The trailing edge lags behind the stiffer spar.
        if(m.coarse<2){
          const vein=[];
          for(let i=0;i<6;i++)vein.push([...sheet(i*.2,.919,.004),.009-i*.0013,
            i<3?0x9c7686:0xffefde]);
          m.sweep(vein,5,true);
          if(!m.coarse)for(let i=1;i<=3;i++){
            const u=.182*i;
            m.sweep([[...sheet(u,.91,.006),.003,0x99667e],[...sheet(u+.059,.53,.005),.003,0xdeb09d],
              [...sheet(u+.219,.047,.005),.001,0xd09791]],4);
          }
        }
        for(let i=0;i<3;i++){
          const v=i*.34+.112;
          m.sweep([[...sheet(.01,.36,.004),.007,c],[...sheet(.437,v,.006),.004,0xb28a96],
            [...sheet(.838,v,.006),.001,0xffd696]],4);
        }
        if(habitat||dire){
          for(let j=1;j<4;j++){
            const tip=sheet(.29+j*.154,.009);
            vaneTip(m,tip,[tip[0]*1.036,tip[1]-.014,tip[2]-.071],
              [tip[0]*1.183,tip[1]+.021,tip[2]-.168+j*.026],[.043,.012,0],light,c,[0,1,0]);
          }
        }
      },1,.094,d*(.508+arc*.647+.502*Math.sin(t*31)));
      for(let j=0;j<3;j++){
        const z=j*.087-.128,leg=(j-1)*(old?.262:.179)*reach;
        const lift=Math.sin(t*6.3+j*1.72+.74*d)*.018;
        const trail=.021*Math.sin(t*6.3+j*1.72+.74*d-.78);
        const knee=d*(.167+.017*j),bend=-.047-.013*j+lift;
        const x=d*(.159+.033*j+.111*hit),y=-.236-.062*j*reach+.143*hit+lift;
        const end=z+leg+.042-.113*hit+trail;
        m.sweep([[d*.042,0,z,.024,dark],[d*.093,-.023,z+.31*leg,.019,c],
          [knee*.834,bend+.004,z+leg*.89,.022,0x635575],[knee,bend,z+leg,.014,light],
          [knee+.013*d,bend-.018,z+leg,.015,c],[d*(.196+.019*j)*(.72+.28*fan),-.14+lift,z+leg*.88,.014,dark],
          [x*.93,y+.082,end-.015,.009,light],[x*.988,y+.026,end,.008,c],
          [x,y,end+.018,.009,dark],[x-.011*d,y-.002,end+.039,.001,dark]],6,true);
      }
    }
    contour(m,[[.042,0,.027,.027],[.097,.089,-.047,.13],[.172,.111,-.078,.156],
      [.22,.081,-.049,.109],[.261,0,.003,.003]],c,{back:light,n:12});
    for(const d of sides){
      m.curve([[.031*d,.091,.172,.013,dark],[.053*d,.164,.213,.009],[.114*d,.219,.278,.002]],5);
      if(!m.coarse)for(let i=0;i<rays;i++)m.sweep([[d*(.04+.041*i/rays),.136+.063*i/rays,.197+.069*i/rays,.006,c],
        [d*(.107+.019*i/rays),.183+.064*i/rays,.216+.036*i/rays,.001,light]],4);
      if(habitat||old||dire){
        const h=old?.186:dire?.134:.102;
        for(let j=0;j<3;j++){
          const x=(.042+j*.029)*d;
          vaneTip(m,[d*.041,.107,.141],[x,h+.083,.151-.019*j],
            [x*2.12,h+.171-.032*j,.11-.041*j],[.026*d,.018,0],c,light);
        }
      }
      m.group(d*.088,.039,.193,d*.621,()=>{
        m.ellipsoid(0,0,0,.063,.073,.047,0x412f4f,10,6);
        eye(m,0,0,.037,.054,false,0x694d71);
        cheek(m,-.017*d,-.061,.022,.029);
        m.sweep([[-d*.036,.071,.037,.005,c],[d*.013,.086,.028,.012,dark],
          [d*.059,.063,.003,.003,dark]],5,true);
      });
    }
    m.sweep([[0,.006,.218,.023,dark],[0,-.009,.336,.016,c],[0,-.039,.375,.013,light],
      [0,-.052,.431,.012,dark],[0,-.108,.282+.201*reach+.157*hit,.001]],8,true);
  },1,.204*hit+arc*.219);
}
export function bug(m,p){
  const {key,t,hit,step}=p;
  if(key==='mosquito')return mosquito(m,p);
  const {reach=1,fan=1,mane=1,stage,habitat}=p.form||{};
  const scorp=key.endsWith('scorpion'),sand=key==='sand_scorpion',fuzz=key==='tarantula';
  const c=sand?0xdd7324:scorp?0x7a4885:fuzz?0xd5706c:0xc7693e;
  const k=sand?0xffcc47:scorp?0xc691d6:fuzz?0xffbf8a:0xec935d;
  const stance=footing(p,fuzz,scorp);
  const y=(fuzz?.216:scorp?.218:.262)+.034*Math.abs(step)+.012*Math.sin(5*t);
  if(scorp){
    const tail=[];
    for(let i=0;i<=8;i++){
      const a=i/8,q=a*(sand?3.666:4.212)-.446;
      const x=(1-a)*.124+(.071+.042*fan)*Math.sin(2*t)*a+(stance.tail-(sand?.238:.163))*a*(1-.81*hit);
      const u=.39-.249*Math.cos(q)+.078*Math.sin(q);
      const z=-.217-(sand?.392:.294)*Math.sin(q);
      const point=[x,(u+.121*a)*(.784+.216*reach)*(sand?1.107:1.046)-hit*(sand?.313:.207)*a*a,
        z+(sand?.176:.108)*a+.507*hit*a*a];
      tail.push(point);
    }
    sting(m,tail,c,k,(sand?.933:1.168)*(.731+.269*mane));
    if(!sand||stage)for(let i=2;i<7;i++){
      const [x,v,z]=tail[i],f=sand?.072:.116;
      for(const d of sides)m.sweep([[x+d*.022,v,z,.022,c],
        [x+d*f*.609,v+.033,z-.031,.02,k],[x+d*f*fan,v+.074*reach,z-.047,.001,shade(k,1.137)]],5,true);
    }
  }
  for(const d of sides){
    for(let j=0;j<4;j++){
      const a=(j%2?-step:step)*d;
      if(j===3&&p.form?.id==='wildform_wild_tarantula'){
        // Rear up on the hind six, then drive the raised forelegs
        // forward in one continuous arc as the fangs come down.
        const rear=1-hit,hang=.044*Math.sin(5*t+.641*d);
        const knee=[d*(.324+.025*rear),y+.105+.206*rear+hang,.218+.101*hit];
        const ankle=[d*(.294+.077*hit),y+.528*rear+hang,.411+.187*hit];
        const foot=[d*(.233+.038*rear),.139+.674*rear+hang,.594+.13*hit];
        jointedLeg(m,d,[.107*d,y-.011,.118],knee,ankle,foot,c,.073,k,true);
        bristles(m,p,d,knee,j,c,k,true);
        continue;
      }
      const z=(j-1.5)*(.158+stance.leg*.32);
      const x=d*(.453-.042*Math.abs(j-1.5)+stance.span+(stance.open||0)*(j-1.5))*(.74+.26*fan);
      const lead=j===3&&(d===stance.lead||stage==='dire');
      const lift=.074*Math.max(0,a)+(j===3?.116*hit:0)+(lead?stance.lift*(1-.79*hit):0);
      const knee=[x*.911,y+.121+stance.knee+.041*a+.444*lift,z*1.22];
      jointedLeg(m,d,[.107*d,y-.011,.027+z*.381],
        knee,[x*1.141,.133+.81*lift,z*1.645],
        [x*1.214,.018+lift,z*1.83+.047*a+(j===3?.137*hit:0)],c,fuzz?.071:scorp?.042:.033,k,fuzz);
      bristles(m,p,d,knee,j,c,k,fuzz);
    }
    if(scorp){
      const x=d*((sand?.348:.386)+stance.span*.673-hit*.114),z=.357+stance.leg*.72+hit*.293;
      const raise=stance.lift*(d===stance.lead?.691:.216)+(habitat?.082:0);
      m.curve([[d*.108,y,.127,.059,c],[d*.269,y-.031,.211,.048,c],
        [x,y+.024+raise,z,.035,k]],7);
      m.group(x,y+.049+raise,z,-.211*d,()=>{
        chela(m,d,c,k,hit);
        if(!sand)for(let i=0;i<3;i++)
          m.sweep([[.088*d,.007+.038*i,.016,.026,c],[.171*d,.053+.036*i,-.016,.001,k]],6,true);
      },(sand?.643:.939)*(.617+.383*mane),.461+hit*.681-raise,d*(.061+raise));
    }
  }
  m.group(0,y,0,0,()=>{
    const shell=abdomen(m,c,k,!scorp,fuzz);
    if(!scorp&&!fuzz){
      if(p.form?.id==='wild_jungle_spider'){
        // Sweep the two long dorsal spines back from the oval abdomen.
        for(const d of sides){
          const [x,h,b]=shell(-.337,.922*d);
          m.curve([[x*.677,h-.044,b,.071,0xb23729],[x+.105*d,h+.031,b-.048,.067,0xee8236],
            [x+.235*d,h+.121,b-.109,.056,0x3e2937],[x+.304*d,h+.263,b-.093,.038,0x472336],
            [x+.316*d,h+.39,b+.048,.018,0xe5af4f],[x+.241*d,h+.47,b+.112,.001,pearl]],9);
          for(let j=0;j<2;j++){
            const [a,y,z]=shell(-.233+j*.114,.792*d);
            m.curve([[a,y-.019,z,.056,c],[a+.098*d,y+.062,z,.05,k],
              [a+.155*d,y+.136-.083*j,z+.053,.003,0x492333]],7);
          }
        }
      }
      marking(m,shell,[[-.491,0,.003],[-.392,0,.029],[-.232,0,.041],[-.123,0,.004]],shade(k,1.346));
      for(const d of sides)for(let j=0;j<4;j++){
        const z=-.408+.074*j,a=d*(.581+.29*(j%2));
        rosette(m,shell,z,a,.027,.174,shade(c,.513),k);
        const [x,h,b]=shell(z,a);
        m.sweep([[x,h,b,.018,c],[x+.011*d,h+.026,b-.027,.011,k],
          [x+.024*d,h+.042,b-.051,.001,k]],5);
      }
    }
    gaster(m,p,shell,c,k,fuzz,scorp);
  });
  m.group(0,y+.014*hit,.152+.079*hit,0,()=>{
    spiderFace(m,c,k,scorp||hit>.5,fuzz||stage==='young',scorp);
    smile(m,0,-.033,.232,.039,.006);
  },stance.wide,.112*hit+(fuzz?-.133:0));
}
