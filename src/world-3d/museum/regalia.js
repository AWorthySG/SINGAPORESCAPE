import { vessel,band,garland,ring,hook,hanger,feet,bead,loop,stroke,badge,blossom,shade,sides,tau,slate,
  pearl,gold,steel,silver,ink,wood,jute,red,jade,teak,celadon,copper,bronze,sand,cedar,clay,glass,glaze,indigo,grape } from './craft.js';

export const regalia={
  gold_armlet(m){
    for(const d of sides)ring(m,.211+d*.126,.479,.037,gold,24);
    garland(m,.211,.476,gold,red,14);
    for(let i=0;i<14;i++){
      m.group(0,.209,0,tau*(i+.5)/14,()=>{
        m.rod(0,-.119,0,0,.128,0,.021,copper,6);
        m.ellipsoid(0,0,0,.041,.048,.044,i%2?celadon:gold,8,5);
      });
    }
    m.ellipsoid(0,.199,.492,.146,.192,.089,gold,12,6);
    m.ellipsoid(0,.198,.539,.107,.161,.06,jade,12,6);
    m.ellipsoid(-.036,.265,.598,.027,.046,.009,pearl,8,4);
  },
  glass_bead_string(m){
    hanger(m);
    const palette=[0xe7353c,gold,glaze];
    for(let j=0;j<2;j++)for(let i=0;i<27;i++){
      const a=tau*i/27;
      const c=palette[(i+j)%3];
      const x=(.463-.114*j)*Math.sin(a),y=.732+.527*Math.cos(a)+.134*j*(1-Math.cos(a)),z=.051+.044*j;
      bead(m,x,y,z,.063-.009*j,c);
      bead(m,x-.017,y+.023,z+.046,.013,pearl);
    }
  },
  brass_compass(m){
    m.group(0,.459,0,0,()=>{
      m.frustum(0,0,0,.481,.498,.221,copper,20);
      band(m,.115,.458,gold,.048);
      band(m,.144,.399,pearl,.022);
      for(let i=0;i<16;i++){
        const c=i%2?0x9c6041:indigo;
        m.group(0,.161,0,i*tau/16,()=>{
          m.box(0,0,.344,.019,.016,i%2?.039:.089,c);
          if(i%4===0)m.sweep([[0,.004,0,.027,c],[0,.004,.27,.002]],6);
        });
      }
      m.group(0,.197,0,.526,()=>{
        for(const d of sides)m.sweep([[0,0,0,.051,d===1?indigo:red],[0,0,d*.312,.003]],6);
        bead(m,0,.041,0,.051,gold);
      });
      m.group(0,0,-.528,0,()=>loop(m,0,0,0,.111,.134,.025,gold,14),1,1.57);
    },1,.882);
  },
  bronze_astrolabe(m){
    m.group(0,.621,0,0,()=>{
      for(const r of [.494,.427,.309,.19])loop(m,0,0,0,r,r,r>.47?.042:.019,r>.47?bronze:copper,26);
      for(let i=0;i<24;i++){
        const a=tau*i/24;
        m.group(0,0,0,0,()=>{
          m.rod(0,i%6?.39:0,0,0,.497,0,.013,i%6?gold:bronze,5);
          if(i%4===0)badge(m,0,.294,.028,.034,gold,4);
        },1,0,a);
      }
      m.rod(-.408,-.187,.056,.409,.194,.056,.028,bronze,6);
      m.rod(-.337,.307,.039,.338,-.309,.039,.019,gold,6);
      bead(m,0,0,.069,.074,gold);
      loop(m,0,.631,0,.108,.125,.034,copper,14);
    });
  },
  star_chart_tile(m){
    tablet(m,indigo,copper);
    const stars=[[-.312,1.095],[-.145,.897],[.133,.921],[.268,.757],[.211,.479],[-.213,.306]];
    stroke(m,stars.map(([x,y])=>[x,y,.096]),.009,glass,5);
    for(const [x,y] of stars)badge(m,x,y,.115,.069,gold,4);
    for(let i=0;i<19;i++)bead(m,.351*Math.sin(2.172*i),.639+.403*Math.cos(i*1.176),.099,.009+i%3*.002,pearl);
  },
  bronze_sky_mirror(m){
    m.frustum(0,.311,0,.068,.048,.564,bronze,11);
    for(let i=0;i<3;i++)ring(m,.098+.041*i,.073,.014,gold,10);
    m.group(0,.929,0,0,()=>{
      m.frustum(0,0,0,.453,.445,.116,copper,23);
      band(m,.063,.392,0xb6d9d8,.019);
      ring(m,.068,.43,.029,gold,23);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        bead(m,Math.sin(a)*.274,-.061,Math.cos(a)*.274,.034,gold);
      }
      for(let i=0;i<2;i++)m.rod(-.279+i*.043,.084,-.074,.031+i*.041,.084,-.311,i?.011:.023,pearl,5);
      m.frustum(0,-.082,0,.083,.137,.073,bronze,9);
    },1,1.428);
  },
  jade_hairpin(m){
    m.group(-.194,.043,0,0,()=>{
      for(const d of sides)m.sweep([[d*.041,0,0,.009,jade],[d*.059,.877,0,.037,celadon],[0,1.135,0,.043,jade]],7);
      ring(m,.962,.078,.017,gold,13);
      blossom(m,0,1.17,0,.228,0xc3efc6,gold,5);
      m.curve([[0,1.118,0,.023,gold],[.196,1.081,0,.028],[.273,1.201,0,.008]],6);
      for(let i=0;i<4;i++)bead(m,.186-.021*i,1.069-.072*i,.014,.035,i%2?gold:jade);
    },1,0,-.381);
  },
  lacquer_box(m){
    feet(m,.272,bronze);
    m.block(0,.318,0,.93,.469,.699,red,.051);
    m.block(0,.538,0,.962,.069,.726,teak,.021);
    m.block(0,.62,0,.987,.128,.754,0x9f2733,.041);
    m.block(0,.326,.368,.124,.217,.039,gold,.016);
    bead(m,0,.304,.393,.028,bronze);
    for(const d of sides){
      m.block(0,.636,.379*d,.758,.018,.013,gold,.004);
      m.block(.388*d,.324,0,.041,.404,.71,copper,.014);
    }
    m.ellipsoid(0,.687,0,.132,.027,.063,gold,9,5);
    m.curve([[.062,.69,.02,.025,gold],[.151,.694,-.051,.018],[.172,.698,-.159,.026],[.296,.697,-.124,.005]],5);
    for(const d of sides)for(let i=0;i<3;i++)m.sweep([[-.014,.696,.022*d,.036,gold],
      [-.053-i*.036,.7,.135*d,.027],[-.115-.082*i,.689,d*.24,.003]],6);
  },
  bronze_wind_chime(m,t=0){
    loop(m,0,1.346,0,.087,.107,.018,bronze,11);
    for(const d of sides)m.rod(0,1.291,0,.407*d,1.064,0,.013,copper,6);
    m.rod(-.479,1.054,0,.479,1.054,0,.054,wood,9);
    for(let i=-2;i<=2;i++){
      const h=.721-.14*Math.abs(i);
      m.group(.191*i,1.04,0,0,()=>{
        m.rod(0,0,0,0,-.202,0,.011,teak,5);
        m.frustum(0,-.192-h*.5,0,.051,.05,h,copper,10);
        for(const y of [-.217,-.169-h])band(m,y,.054,gold,.031,10);
        band(m,-.196-h,.037,ink,.011,9);
      },1,.081*Math.cos(t*3+i),.077*Math.sin(t*4+i));
    }
  },
  palace_seal(m){
    m.block(0,.226,0,.632,.417,.611,red,.047);
    for(const y of [.074,.415])m.block(0,y,0,.671,.069,.657,gold,.023);
    for(const d of sides){
      m.block(.213*d,.231,.314,.031,.25,.021,gold,.011);
      m.box(.125*d,.303,.322,.14,.022,.027,sand);
      m.box(.113*d,.206,.322,.021,.139,.027,sand);
    }
    m.ellipsoid(0,.573,0,.284,.157,.204,jade,12,7);
    m.curve([[.129,.542,0,.091,jade],[.212,.762,0,.091],[-.021,.813,0,.112],[-.218,.794,0,.068]],8);
    for(const d of sides)bead(m,-.097,.843,.077*d,.027,gold);
    loop(m,0,.987,0,.088,.119,.021,gold,12);
  },
  gold_hair_ornament(m){
    for(let i=-3;i<=3;i++)m.sweep([[i*.106,.033,0,.006,gold],[i*.124,.513,0,.037],[i*.137,.668,0,.029]],6);
    m.rod(-.437,.623,0,.437,.623,0,.047,bronze,9);
    for(const d of sides){
      blossom(m,.36*d,.754,0,.144,sand,jade,5);
      for(let i=0;i<5;i++)bead(m,.484*d,.713-.077*i,0,.043,i%2?gold:pearl);
    }
    blossom(m,0,.946,0,.325,gold,red,8);
    blossom(m,0,.929,.079,.204,sand,jade,6);
    bead(m,0,.938,.172,.071,red);
  },
  temasek_coin_hoard(m){
    vessel(m,[[.014,0,teak],[.017,.255],[.128,.334,wood],[.436,.411],[.671,.301],
      [.734,.223,bronze],[.784,.319],[.854,.321],[.866,.247,teak],[.616,.198]]);
    garland(m,.411,.411,sand,celadon,8);
    for(let i=0;i<13;i++){
      const a=i*2.4,r=.218*Math.sqrt(i/13);
      m.group(r*Math.cos(a),.935-.32*r,r*Math.sin(a),a,()=>coin(m),.742,.614*Math.sin(i));
    }
    for(let i=0;i<6;i++)m.group(.346*Math.cos(i),.041+.071*(i%3),.391-.046*(i%3),i,()=>coin(m),1,i*.125);
  },
  surveyors_rain_gauge(m){
    band(m,.064,.339,bronze,.119);
    vessel(m,[[.121,.234,copper],[.993,.234],[1.193,.356,gold],[1.237,.368],[1.268,.332,bronze],[1.031,.161],[.994,.027]]);
    m.block(0,.551,.231,.132,.857,.026,glass,.012);
    for(let i=0;i<15;i++){
      m.box(-.084,.19+.053*i,.229,i%3?.046:.098,.011,.021,pearl);
    }
    m.box(0,.389,.248,.079,.487,.016,glaze);
    for(const y of [.156,.979])ring(m,y,.248,.02,gold,18);
  },
  etched_cloud_atlas(m){
    tablet(m,0x745eaf,silver);
    for(let i=0;i<3;i++){
      const x=i%2?.132:-.107,y=.329+.307*i;
      for(let j=-1;j<=1;j++)m.ellipsoid(x+j*.122,y,.089,.132,.133-.041*Math.abs(j),.021,0xbaddec,11,5);
      m.rod(x-.166,y-.034,.111,x+.207,y-.034,.111,.014,pearl,5);
    }
    badge(m,.226,1.073,.119,.098,gold,8);
  },
  empyrean_survey_lens(m){
    for(let i=0;i<3;i++)m.group(0,0,0,tau*i/3,()=>{
      m.rod(0,.037,.392,0,.62,0,.052,bronze,8);
      bead(m,0,.049,.391,.061,gold);
    });
    m.group(0,.773,0,.688,()=>{
      m.rod(0,0,-.479,0,0,.425,.211,indigo,15);
      for(let i=0;i<3;i++)m.rod(0,0,-.441+i*.311,0,0,-.309+i*.311,.22+i*.043,copper,17);
      m.rod(0,0,.241,0,0,.503,.326,gold,18);
      m.ellipsoid(0,0,.512,.286,.286,.083,glass,15,8);
      m.ellipsoid(-.096,.101,.579,.079,.036,.008,pearl,9,5);
      for(let i=0;i<6;i++)bead(m,.307*Math.cos(i*1.047),.309*Math.sin(i*1.047),.477,.038,grape);
    },1,-.356);
  },
};
function coin(m){
  band(m,.034,.119,gold,.048,11);
  band(m,.063,.089,copper,.012,11);
  m.box(0,.076,0,.057,.012,.057,teak);
}
function tablet(m,c,trim){
  m.block(0,.642,0,.968,1.249,.117,trim,.038);
  m.block(0,.643,.064,.875,1.151,.058,c,.026);
  for(const d of sides)for(const j of sides)bead(m,.398*d,.642+.541*j,.094,.024,gold);
}
