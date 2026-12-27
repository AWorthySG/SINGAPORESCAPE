import { crescent, domeTiles, minaret } from './spires.js';
import { batamDeck,bridgeTraffic,gonggongSteps,libraryDetails,rig,dancer } from './crafts.js';
import { sides, corners, base, stairs, pillar, archWindow, panes, roof, bead, badge, dome, plank,
  cream, red, white, plaster, clay, brick, teak, wood, gold, brass, sea, jade, glass, navy, stone,
  slate, cedar } from './masonry.js';

function crossing(m,p) {
  if(!p.lod)batamDeck(m);
  // Barelang I has two H pylons and two fans of stay cables, on separate
  // carriageway edges. There is air underneath the deck from every angle.
  for(const d of sides) {
    const x=1.184*d;
    m.block(x,.124,0,.648,.241,1.543,stone,.044);
    m.block(x,.324,0,.558,.252,1.365,cream,.044);
    for(const a of sides) {
      const line=[x,2.568,.472*a];
      m.rod(x,.311,.613*a,...line,.096,white,8);
      for(let i=1;i<=(p.lod?3:6);i++) {
        const u=i/(p.lod?3:6);
        for(const q of sides) m.rod(x,1.346+1.127*u,.503*a,x+q*1.13*u,.826,.562*a,.014,0xc5d3e4,5);
      }
    }
    for(const y of [1.228,2.331])m.box(x,y,0,.168,.146,1.026,stone);
    m.box(0,.842,.578*d,4.915,.109,.063,red);
    for(let i=-10;i<=10;i++)m.box(.231*i,.762,.571*d,.039,.172,.05,brick);
  }
  m.box(0,.562,0,4.872,.164,1.246,stone);
  m.box(0,.676,0,4.872,.081,1.179,slate);
  for(let j=-6;j<=6;j++)m.box(.385*j,.72,0,.221,.018,.043,white);
  m.block(0,.031,0,4.927,.073,2.61,0x3296b5,.034);
  for(let j=-4;j<=4;j++)m.box(j*.503,.082,1.009-.126*(j%2),.321,.023,.061,0x70c9d9);
}
function masjid(m,p) {
  const batam=p.town==='batam',riau=p.town==='tanjung_pinang';
  const wall=riau?0xffce3a:cream,trim=batam?0xdbac86:jade,cap=riau?0xe5bd4c:jade;
  base(m,3.978,2.874,riau?brass:stone);
  const xx=batam?-.291:0;
  m.group(xx,0,0,0,()=>{
    const w=batam?2.923:3.123,accent=batam?brick:gold;
    // The colonnade has a sheltered walk, deep entrances and an outer
    // parapet. Its raised centre ends below the four pitches at Batam.
    m.box(0,.806,-.238,w,1.287,1.768,wall);
    m.box(0,.213,-.214,w+.264,.119,2.051,trim);
    m.box(0,.287,-.212,w+.211,.042,2.012,wall);
    for(const d of sides) {
      m.box(d*(w-.206)*.5,.855,-.22,.398,1.253,1.927,wall);
      m.group(0,0,0,d>0?0:Math.PI,()=>{
        const z=d>0?.667:1.138;
        for(let j=-3;j<=3;j++) {
          const x=j*.393;
          if(d<0||Math.abs(j)>1)archWindow(m,x,.31,z,.258,.854,navy,trim,false,p.lod,true);
          if(j<3)pillar(m,x+.196,z+(d>0?.205:.051),.214,1.197,.045,wall,trim);
        }
        m.box(0,1.263,z+.078,w+.155,.057,d>0?.38:.248,trim);
      });
      m.group(d*(w*.5+.101),0,-.22,d*1.571,()=>{
        for(let j=-1;j<=1;j++)archWindow(m,.47*j,.355,0,.276,.778,sea,trim,false,p.lod,true);
      });
    }
    m.box(0,1.429,-.147,w+.274,.144,2.178,trim);
    m.box(0,1.502,-.147,w+.315,.044,2.186,wall);
    m.box(0,1.535,-.147,w+.194,.049,2.066,accent);
    const porch=batam?1.586:1.911;
    m.box(0,(porch+.279)/2,.795,1.111,porch-.279,.636,wall);
    archWindow(m,0,.332,1.118,.643,1.222,navy,trim,true,p.lod,true);
    for(const d of sides) {
      pillar(m,.463*d,1.128,.241,porch-.271,.071,wall,trim);
      if(!p.lod&&batam) {
        const corners=[[0,1.733,1.201],[.566*d,1.299,1.201],[.568*d,1.294,1.082],[0,1.728,1.082]];
        m.quad(corners[0],corners[1],[.437*d,1.293,1.201],[0,1.599,1.201],cream);
        m.quad(...corners,wall);
        plank(m,0,1.744,1.205,.566*d,1.309,1.205,.052,.066,trim);
        m.quad([0,1.597,1.201],[.424*d,1.296,1.201],[.424*d,1.296,1.117],[0,1.597,1.117],trim);
      }
    }
    if(!batam) {
      m.box(0,1.846,.81,1.269,.168,.783,trim);
      m.box(0,1.928,.81,1.323,.066,.791,wall);
      if(!p.lod)for(let j=-5;j<=5;j++)m.box(.108*j,1.848,1.224,.061,.068,.031,gold);
      if(!riau)dome(m,0,1.943,.817,.316,jade);
    }
    stairs(m,0,1.171,.958,.358,stone,3,.124);
    if(batam){
      m.group(0,0,-.068,0,()=>{
        roof(m,1.615,3.46,2.829,1.42,clay,brick,1,p.lod);
        roof(m,2.164,2.268,1.854,.988,0xe0693b,brick,1,p.lod);
        m.frustum(0,3.201,0,.065,.018,.163,gold,8);
        if(!p.lod)crescent(m,3.268,.142);
      });
    }else {
      dome(m,0,1.565,-.209,.778,cap);
      for(const d of sides) {
        dome(m,1.103*d,1.553,-.053,.386,cap);
        if(riau) {
          dome(m,1.086*d,1.548,.593,.304,cap);
          if(d===1)for(let j=-1;j<=1;j++)dome(m,.459*j,1.964,.772,.221,cap);
        }
      }
      if(!p.lod&&!riau)domeTiles(m,0,1.565,-.209,.778);
    }
  });
  if(batam)minaret(m,1.741,-.357,cream,gold,3.682,true);
  else corners(3.307,1.946,(x,z)=>minaret(m,x,z,wall,cap,riau?2.616:z>0?2.746:3.217));
}
function shell(m,p) {
  if(!p.lod)gonggongSteps(m);
  base(m,4.583,2.879);
  m.lathe([[.114,0,0,plaster],[.129,1.753,1.119,white],[.213,1.683,1.029,navy],
    [.792,1.823,1.144,glass],[.893,1.99,1.226,white],[.977,1.997,1.231,glass],[1.883,1.464,.958,sea],[2.044,0,0]],20);
  for(let j=0;j<18;j++){
    const x=Math.cos(j*.3491)*1.678,z=Math.sin(j*.3491)*1.093;
    m.rod(x,.157,z,x*1.133,.924,z*1.126,.042,white,6);
    m.rod(x*1.133,.935,z*1.126,x*.927,1.677,z*.949,.038,white,6);
  }
  m.group(-.22,1.693,-.025,.617,()=>{
    // A conch built from narrowing, overlapping whorls, not a roof texture.
    for(let j=0;j<6;j++){
      const r=1.213-.159*j;
      m.group(.112*j,.137*j,-.329*j,0,()=>{
        m.ellipsoid(0,0,0,r*1.572,r,.681,white,14,7);
        m.ellipsoid(0,.047,.162,r*1.56,r,.382,j%2?plaster:0xf1b975,14,7);
      });
    }
  },1,.268,.19);
  m.block(0,.932,1.229,1.248,.14,.557,brass);
  for(const d of sides)m.rod(.551*d,.184,1.351,.372*d,.914,1.371,.045,white,7);
  stairs(m,0,1.139,1.184,.217,stone,4,.097);
}

// Soeman HS. The two page arcs bow up towards the spine and overlap the
// crossed reading stand on both ends of the library.
function library(m,p) {
  if(!p.lod)libraryDetails(m);
  base(m,4.696,2.832,stone);
  m.box(0,1.232,0,4.168,2.232,2.037,navy);
  for(const a of sides)m.group(0,0,0,a>0?0:Math.PI,()=>{
    for(let j=-4;j<=4;j++) {
      panes(m,j*.439,1.466,1.038,.403,1.644,j%3?glass:0x457594,navy,p.lod);
      if(j%2===0) m.box(j*.439,1.199,1.137,.047,2.043,.09,brass);
    }
    m.box(0,.529,1.046,1.228,.751,.233,sea);
    m.box(0,.921,1.162,1.731,.14,.507,white);
    for(const d of sides) {
      plank(m,1.766*d,.196,1.167,-1.949*d,2.312,1.179,.121,.173,cedar);
      m.box(1.993*d,1.442,1.119,.133,1.977,.189,cream);
      for(let j=0;j<7;j++)badge(m,d*1.794,.714+.206*j,1.182,.064,gold,4);
    }
  });
  for(const d of sides){
    for(let j=0;j<3;j++)m.box(d*2.091,.733+j*.574,0,.047,.442,1.638,glass);
    const pos=(i,s,j)=>[d*(2.298*i/9+.079*j),2.407+.136*j+.513*Math.sin(i*.227)+.157*i/9,s*(1.108+.04*j)];
    for(let j=0;j<3;j++) for(let i=0;i<9;i++){
      const a=pos(i,1,j),b=pos(i+1,1,j),q=pos(i,-1,j),v=pos(i+1,-1,j);
      const tint=j===0?brass:j===1?plaster:white;
      if(d===1)m.quad(a,b,v,q,tint);else m.quad(q,v,b,a,tint);
      m.rod(...a,...b,.061,tint,6);m.rod(...q,...v,.061,tint,6);
    }
  }
}

function zapin(m,p) {
  m.frustum(0,.093,0,.822,.771,.186,brick,9);
  m.frustum(0,.244,0,.663,.597,.153,brass,8);
  m.frustum(0,.372,0,.598,.623,.105,teak,9);
  badge(m,0,.24,.617,.105,gold);
  for(const s of sides)m.group(.277*s,.399,0,-s*.41,()=>{
    if(!p.lod)dancer(m,s);
    m.rod(0,.449,0,.127*s,.012,-.056,.044,brass,7);
    m.curve([[0,.423,0,.056,brass],[-.124*s,.307,.122,.049,brass],[.093*s,.146,.069,.031,brass]],7);
    m.frustum(0,.463,0,s<0?.117:.216,.083,.243,brass,8);
    m.ellipsoid(0,.653,0,.11,.21,.093,0xb97132,8,6);
    bead(m,-.034*s,.928,.04,.11,brass);
    m.rod(.074*s,.742,.011,.241*s,.841,.029,.04,brass,7);
    m.rod(.241*s,.841,.029,.151*s,1.132,.151,.033,brass,7);
    m.rod(-.073*s,.751,.041,-.235*s,.574,.126,.043,brass,7);
    m.rod(-.235*s,.574,.126,-.072*s,.55,.209,.036,brass,7);
  },1,0,.137*s);
}
function ketch(m,p) {
  if(!p.lod)rig(m);
  m.frustum(0,.087,0,.793,.684,.174,navy,10);
  m.frustum(0,.21,0,.653,.604,.083,gold,10);
  m.lathe([[.251,0,0,glass],[.266,.63,.483,glass],[.379,.481,.356,sea],[.408,0,0]],11);
  m.lathe([[.313,0,0,teak],[.369,.419,.166,wood],[.613,.727,.239,gold],[.664,.74,.256,brass],[.68,0,0]],10);
  for(const d of sides) {
    const x=d*.284,y=d>0?1.312:1.593;
    m.rod(x,.618,0,x,y,0,.023,brass,7);
    m.tri([x-.373,.786,0],[x-.026,.762,0],[x-.026,y-.014,0],cream);
    m.tri([x+.022,.786,0],[x+.234,.871,0],[x+.022,y-.083,0],plaster);
    // Both faces of the sail are visible while orbiting the pedestal.
    m.tri([x-.026,y-.014,0],[x-.026,.762,0],[x-.373,.786,0],cream);
    m.tri([x+.022,y-.083,0],[x+.234,.871,0],[x+.022,.786,0],plaster);
    m.rod(x-.372,.773,0,x,y,0,.012,teak,6);
    for(let j=-2;j<=2;j++)bead(m,.203*j,.363,.372*d,.074,0x71d3df);
  }
}
function sirih(m) {
  for(let j=0;j<3;j++)m.frustum(0,.073+j*.139,0,.747-j*.091,.701-j*.099,.142,j===1?brass:slate,9);
  m.rod(0,.392,0,0,1.622,0,.046,brass,7);
  for(let i=-2;i<=2;i++) {
    m.group(0,.932-.178*Math.abs(i),0,0,()=>{
      m.ellipsoid(0,.346,.066,.192,.393,.081,gold,9,5);
      m.frustum(0,.697,.061,.108,0,.203,gold,6);
      m.rod(0,-.094,.119,0,.703,.119,.018,brass,6);
      for(const s of sides)for(let j=0;j<3;j++)m.rod(0,.173+.139*j,.128,.137*s,.277+.121*j,.112,.011,brass,5);
    },1,-.131,-.556*i);
  }
}
export const riau={
  batam:{centre:[crossing,4.942,2.641,1,bridgeTraffic],hall:[masjid,4.019,3.851],rest:[ketch,1.671,1.603]},
  tanjung_pinang:{centre:[shell,4.714,3.414],hall:[masjid,4.011,2.873],rest:[sirih,1.53,1.827]},
  pekanbaru:{centre:[library,4.986,3.511],hall:[masjid,4.024,3.359],rest:[zapin,1.653,1.559]},
};
