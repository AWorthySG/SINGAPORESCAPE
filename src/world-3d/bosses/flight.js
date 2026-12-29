// Primary feathers reach past the elbow. The smaller coverts overlap the
// roots so even a raised or damaged wing has continuous plumage.
import {primary,reach} from './quills.js';
import {pinion} from './primaries.js';
import {flightPlan} from './aerie.js';
import {vane} from '../creatures/vanes.js';
import {joint,shade,sides,cream,pearl,pink,gold,brass,gleam,teal,red,ice,gem} from './forms.js';
import {sculpture,ink,snow} from './finish.js';

export function plume(m,x,y,z,r,h,c,a,pitch=.042,tip=c,hook=.08){
  const rim=shade(c,.658),edge=shade(tip,1.15);
  m.group(x,y,z,0,()=>{
    if(h>.205){
      const at=vane(m,[[[-.006,0,0],[.006,0,0]],
        [[-r*.652,h*.199,0],[r*.843,h*.172,0]],
        [[-r*.916,h*.472,-.016*h],[r,h*.461,-.016*h]],
        [[-r*.79,h*.716,-.049*h],[r*.931,h*.672,-.049*h]],
        [[-r*.483,h*.879,-h*hook],[r*.651,h*.871,-h*hook]],
        [[-.001,h,-1.836*h*hook],[.001,h,-1.836*h*hook]]],
        c,tip,{camber:r*.456,vein:shade(c,1.171)});
      if(m.coarse)return;
      m.sweep([.04,.21,.41,.6,.791,.912].map(s=>[...at(s,.451,.004),r*(.048-.035*s),s>.74?tip:rim]),4,true);
      if(h>.39)for(const d of sides)for(let j=0;j<3;j++){
        const t=.333+.117*j;
        m.sweep([[...at(t,.456,.004),.004,rim],[...at(t+.073,.42+d*.221,.003),.003,edge],
          [...at(t+.127,.5+d*.491,.002),0,tip]],4,true);
      }
      return;
    }
    m.lathe([[0,0,0,rim],[h*.162,r*.763,r*.392,rim],[h*.486,r,r*.511,c,-.017*h],
      [h*.674,.919*r,r*.456,c,-.051*h],[h*.837,.677*r,.357*r,tip,-h*hook],
      [h*.951,.304*r,.172*r,edge,-1.39*h*hook],[h,0,0,edge,-1.836*h*hook]],m.coarse?6:12,true,true);
    if(!m.coarse&&r>.039)m.curve([[0,.227*h,.359*r,r*.074,rim],[0,.5*h,.509*r-.017*h,r*.096,shade(c,1.23)],
      [0,.694*h,.466*r-.056*h,r*.062,edge],[0,.843*h,.347*r-h*hook,r*.016,edge]],5);
  },1,pitch,a);
}

const palettes={
  the_garuda:[0x972032,0xef3832,0x8d1e30,0xfff8dc,0xffb67b,0xe1462d],
  celestial_garuda:[0x315aaf,ice,cream,0x2f8ade,0x82c6ff,gold],
  sea_eagle_sovereign:[0x392438,0x7f5345,0xf4ceb0,0x542d3c,0x9c6952,0x3f2e41],
  great_argus_monarch:[0x783227,0xc1662c,gold,0x81412d,0xdda24d,red],
  orchid_duchess:[0x442460,0xbd3481,pink,0xe77950,gold,0xd83786],
  jago_rooster_king:[0x17485c,teal,0x74e6b8,0xc62427,0xf05824,0xff9623],
  ruby_garuda:[0x9d1b39,0xcb153e,0xff7c7b,red,0xff2e35,0x951837],
  id_barelang_kite:[0x79192d,0xc13a26,0xc75635,0x9c3823,0xb32b19,0xffb477],
  fenghuang:[0xc04018,0xf88c1d,gleam,red,0xf05818,gold],
  seven_suns:[0xcf3922,0xfc8f0c,gleam,0xf13a16,0xff8426,0xffe067],
  monsoon_kite:[red,0xf87c28,gleam,0x90222b,red,0x913222],
  monsoon_herald:[0x211349,0x2d6dbf,ice,0x243d94,0x3376c4,0x383178],
  my_perak_hornbill:[ink,0x523556,0xef9926,ink,0xe69824,0xffce71],
  kenyalang_ubin:[0x42324e,0xaa9393,cream,0x2c2949,0x4c405c,0x262540],
  gagak_hawker_boss:[0x302044,0x604587,0x9262ad,0x704190,0xdda9f9,0x834c99],
  ubin_bellbird:[0x2f2544,red,cream,0x22506c,teal,0x15969d],
  typhoon_swallow:[0x222453,0x8543c2,cream,0x30449b,0x5d77e3,gold],
  reedlight_owl:[0x42385b,0x305094,0x6ca5ee,0x653926,gold,0x583324],
  cloister_sentinel:[0x54232e,0x592c1a,gold,0x884630,cream,0x7f3d22],
};

function fan(m,p,d,chipped,kind) {
  const {key}=p;
  const [deep,mid,tip,low,light,high]=key==='the_garuda'&&p.form?.lair?
    [0x681438,0xa01a46,0x641131,0xffd778,gold,0xa71731]:p.art==='lair_jago_rooster_king'?
    [0x126965,0x169883,cream,0x38ac94,0x7ce7b6,0xb1dea6]:palettes[key];
  const fold=kind===1,owl=kind===2,glide=kind===3,stone=key==='ruby_garuda';
  const crowned=key==='the_garuda';
  const swift=key==='typhoon_swallow',kite=key==='id_barelang_kite',bell=key==='ubin_bellbird';
  const plan=flightPlan(p),shape=primary(p);
  const length=plan.wing*(fold?.423:swift?.627:owl?.468:glide?.749:stone?.683:.604)*(chipped?.577:1);
  const local=pinion(p),n=local?local[2]:plan.n;
  m.ellipsoid(.084*d,-.056,-.032,.197,fold?.147:.179,.109,deep,10,6);
  if(local&&!m.coarse){
    m.group(.019*d,-.049,-.116,Math.PI,()=>{
      for(let i=0;i<4;i++)plume(m,.027*d,-.054*i,.021,.067,.239+.019*(i%2),
        i%2?low:mid,d*(.978+.417*i),-.055,tip,.076);
    });
  }
  for(let i=n-1;i>=0;i--) {
    const u=i/(n-1),X=d*(.117-.036*u),Y=.055-.177*u;
    const a=local?local[3]+(local[4]-local[3])*u:plan.a*(1-u)+(fold?1.786:owl?.97:glide?.687:stone?.63:/garuda/.test(key)?.808:.748)
      +(fold?.899:swift?.857:bell?1.108:owl?1.189:kite?.98:glide?1.409:1.466)*u+(shape?.[3]??0)*(1-u);
    const h=shape?length*reach(shape[0],u):local?length*((1-u)*local[5]+u*local[6]+Math.sin(u*3.14)*local[7]):length*(1-u*(fold?.456:swift?.542:glide?.411:crowned?.297:.369))*(1+.118*Math.sin(3.14*u));
    const r=(fold?.071:crowned?.107:swift?.084:owl?.092:glide?.104:.102)*(1-.361*u);
    if(stone){
      m.group(X,Y,-.036,0,()=>{
        m.lathe([[0,.006,.008,deep],[h*.265,r*.81,r*.411,deep],[h*.648,r,r*.631,mid],
          [h*.881,r*.506,r*.299,0xff4545],[h,0,0,pink]],5,false);
        m.rod(0,h*.659,r*.641,0,h*.921,r*.178,.005,cream);
      },1,.141,-a*d);
    } else plume(m,X,Y,-.02-.013*i,r,h,mid,-d*a,shape?shape[2]*(1-.4*u):fold?-.49:.127,tip);
    if(crowned){
      // Alternating scarlet primaries and cream coverts follow the
      // outer fan, even when one wing loses its outermost feathers.
      plume(m,X*.887,Y-.011,.038-.008*i,r*.957,h*.745,low,-d*(a+.072),.147,light,.133);
      if(!m.coarse||i%2===1)plume(m,.049*d,Y+.006,.082-.003*i,r*.839,h*.496,
        i>=n-2?gold:high,-d*(a+.121),.16,i>=n-2?gleam:0x992433);
      continue;
    }
    if(!m.coarse||i%2===0)plume(m,X*.847,Y-.022,.032-.009*i,r*.922,h*.751,low,-d*(a+.046),fold?-.41:.144,light);
    if(!m.coarse||i%2!==0)plume(m,.04*d,Y-.006,.081-.004*i,r*.767,h*.55,high,-d*(a+.07),fold?-.368:.179,shade(high,1.31));
  }
  if(crowned&&local&&!chipped){
    m.curve([[.065*d,-.071,.112,.026,brass],[.171*d,.057,.139,.062,gold],
      [.219*d,.189,.177,.044,gleam],[.184*d,.329,.122,.013,brass],
      [.116*d,.373,.081,.003,gold]],8);
    gem(m,.173*d,.064,.183,.069,teal);
    for(let i=0;i<3;i++)plume(m,.091*d,-.027-i*.024,.143,.056,.369-.053*i,
      i%2?brass:gold,-d*(1.069+.344*i),.127,gleam);
  }
  if((swift||bell)&&!m.coarse)for(let j=0;j<2;j++){
    plume(m,(.104+.089*j)*d,.018-.055*j,.146,.038,.175-.018*j,swift?gold:red,-d*1.718,.059,swift?gleam:0xff9397);
  }
  else if(owl&&!m.coarse)gem(m,.251*d,.063,.158,.056,key==='cloister_sentinel'?gold:ice);
  if(key==='monsoon_kite'||stone){
    m.curve([[.04*d,-.073,.107,.015,brass],[.226*d,-.08,.13,.05,stone?gold:teal],
      [.421*d,-.007,.161,.025,stone?gold:ice],[.481*d,.093,.136,.001,gleam]],7);
  }
}

export function wings(m,p,owl) {
  const {key,t,prep,drive,rage}=p;
  const fold=/rooster|hawker|argus|duchess/.test(key);
  const glide=/eagle|kite/.test(key);
 
  const local=pinion(p);
  const span=fold?1:owl?2:glide?3:0;
  const flap=Math.sin(t*(rage?7.8:5.9));
  const torn=/garuda|kite|cloister/.test(key);
  for(const d of sides) {
    // The resting angle belongs to the species. Keep the same wind-up
    // and strike timing so the wing still leads the attack.
    const level=key==='typhoon_swallow'?-.262:key==='ubin_bellbird'?.03:owl?-.23:
      key==='kenyalang_ubin'?-.421:key==='my_perak_hornbill'?.106:key==='monsoon_herald'?-.085:
      key==='sea_eagle_sovereign'?-.205:key==='seven_suns'?-.468:key==='monsoon_kite'?.098:
      key==='id_barelang_kite'?.013:key==='ruby_garuda'?-.087:key==='the_garuda'?.047:-.214;
    const roll=local?local[0]+flap*(fold?.086:.251)-.487*drive+.422*prep:fold?-.158+.052*p.beat+.707*prep-.424*drive:
      (primary(p)?.[1]??level)+flap*(owl?.086:glide?.222:.245)-.547*drive+.469*prep;
    const pitch=fold?.114:-.113+.272*drive;
    // Brace the long secondaries on the perch at the end of a downbeat.
    const angle=key==='kenyalang_ubin'?roll+.256*Math.log1p(Math.exp((-.224-roll)/.256)):roll;
    m.group(.184*d,.59+.067*prep,-.052,local?local[1]*d:fold?.857*d:(key==='my_perak_hornbill'?.33:glide?.081:.101)*d,()=>{
      const spread=chip=>sculpture(m,'flights/'+(p.form?.id??key)+'/'+d+'/'+chip,q=>fan(q,p,d,chip,span));
      if(torn&&d>0)joint(m,p,2,.392,.087,.007,.153,spread);
      else if(key==='kenyalang_ubin'&&d<0)joint(m,p,0,-.296,.018,.076,.142,spread);
      else spread(false);
    },1,pitch,d*angle);
  }
}

export function talon(m,p,d,raised) {
  const x=d*.118*flightPlan(p).stride,grip=p.drive*(d<0?1:.63);
  const y=.083+(raised?.117-.054*grip:.068*Math.max(0,d*p.step)+.039*grip);
  const z=.077+d*.071*p.step+(raised?.263:.121)*grip;
  const c=p.key==='gagak_hawker_boss'?0xb79196:gold;
  const foot=chip=>{
    m.curve([[x,.342,.006,.067,p.c],[1.071*x,.243,-.013,.041,c],[x,y,z,.039,c]],8);
    m.group(x,y,z,0,()=>{
      m.ellipsoid(0,0,0,.069,.047,.075,c,9,6);
      for (let i=-1;i<=1;i++) {
        const v=.141-i*i*.027;
        m.curve([[0,.013,.014,.029,c],[i*.041,.017,.077,.034,c],[i*.064,-.011,v,.028,c],
          [i*.07,-.037,v+.012,.013,brass]],7);
        if(!chip)m.curve([[i*.066,-.019,v,.021,ink],[i*.073,-.031,v+.024,.018,ink],
          [i*.071,-.074,v+.017,.001,ink]],7);
      }
      if(!chip)m.sweep([[0,.02,-.033,.027,c],[0,.041,-.107,.016,ink],[0,.009,-.129,.001,ink]],6);
    },1,raised?.544-.915*grip:.041);
  };
  const bill=/herald|perak_hornbill|kenyalang|gagak|bellbird|duchess|swallow/.test(p.key);
  if(d<0&&!bill)joint(m,p,p.key==='sea_eagle_sovereign'?2:1,x,y,z+.064,.105,foot);
  else foot(false);
}
