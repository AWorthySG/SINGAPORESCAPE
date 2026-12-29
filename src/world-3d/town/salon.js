// Hair follows the long ivory profile of the Singapore mascots. Keep the
// printed face intact, including with a low hairstyle or a pair of specs.
import {bead,brass,gold,gleam,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {shade} from '../creatures/shapes.js';
import {lock} from './hair.js';

const cocoa=0x502430,espresso=0x261a2d,mahogany=0x853a22,gray=0x856d69;
const cuts={
  curls:['curls',cocoa],grey:['bun',gray],bun:['bun',espresso],flower:['twist',espresso],
  knots:['pair',0x2b1935],bowtie:['wave',espresso],kerchief:['part',espresso],
  sports:['cut',espresso],comb:['sweep',cocoa],part:['part',espresso],
  tuft:['tuft',0x482039],pilot:['cut',cocoa],beretRed:['curls',0x512638],
  beretPink:['curls',0x622e4e],beretStar:['curls',0xb6a6ad],netcap:['braid',0x331826]
};
const style={
  hawker:['round',0x632e1b],museum_curator:['twist',0x572636],
  rq_madam_tan:['bun',0x907379],rq_goh:['grey',0x7d696a],rq_mei_ling:['pony',0x4d2533],
  rq_darren:['knot',0x522935],rq_aisha:['low',0x452234],rq_ah_peng:['grey',0x887572],
  rq_priya:['high',0x281831],rq_osman:['grey',0x897274],rq_kamal:['cut',cocoa],
  rq_lin:['twist',0x291c38],rq_rajoo:['grey',gray],town_chinatown_hock:['grey',gray],
  town_chinatown_jia_min:['high',espresso],town_ubin_kenny:['cut',0x2b1c39],
  town_marina_jolene:['curls',mahogany],town_marina_wei:['tuft',espresso],
  town_punggol_samir:['sweep',0x412133],town_punggol_elaine:['pony',cocoa],
  town_kranji_muthu:['sweep',0x2e1e31],town_temasek_farah:['bun',0x53264a],
  town_temasek_meiqi:['high',0x372238],town_rift_halimah:['high',0x2c1935],
  town_rift_yusuf:['cut',0x4b2a21],town_transit_leena:['pony',cocoa],town_kranji_hoon:['knot',mahogany],
  town_changi_jasmine:['braid',cocoa],town_ubin_hassan:['grey',gray],
  town_ubin_lina:['braid',0x311b2d],town_ubin_siew:['curls',0x542334],
  town_marina_imran:['part',espresso],town_changi_suresh:['grey',gray],
  town_changi_adeline:['knot',0x6e3242],town_kranji_nasreen:['braid',0x2f1d23],
  town_rift_idris:['tuft',espresso],town_rift_esme:['braid',0x502434],
  town_transit_daniel:['grey',gray],life_auntie_kim:['curls',0x1d2740],
  moral_hawker_change:['high',cocoa],
  moral_old_fisherman:['grey',gray],homecoming_rq_madam_tan:['bun',0x816472],
  homecoming_life_auntie_kim:['knot',0x262a42]
};
function braids(m,c,trim,long,d){
  const n=long?9:6;
  const curve=t=>[-d*(.379+.069*Math.sin(4.1*t)),1.321-t*(long?.861:.616),-.177+.256*t+.117*t*t];
  if(!m.coarse)for(let j=0;j<3;j++){
    const path=[];
    for(let i=0;i<=n*3;i++){
      const v=i/(3*n),a=(v*4.1+j/3)*tau,[x,y,z]=curve(v);
      path.push([x+.047*Math.sin(a),y,z+.057*Math.cos(a),.058-.021*v,shade(c,.9+.067*j)]);
    }
    m.sweep(path,7);
  }else m.sweep(Array.from({length:n},(_,i)=>[...curve(i/(n-1)),.084,c]),7);
  const [x,y,z]=curve(1);
  m.frustum(x,y,z,.084,.083,.053,trim,9);
  lock(m,[[x,y,z,.061],[x-d*.042,y-.101,z+.058,.06],[x-.139*d,y-.124,z+.069,.007]],c,[0,0,1]);
}
function knot(m,c,diameter){
  m.ellipsoid(0,0,0,diameter,diameter*.963,diameter*.922,shade(c,.84),16,8);
  const n=m.coarse?4:8;
  for(let j=0;j<n;j++) {
    const a=tau*j/n;
    m.group(0,0,0,a,()=>{
      lock(m,[[.084,-.139,.031,.039],[.018,-.076,.144,.076],[-.022,.047,.157,.072],
        [-.061,.126,.095,.069],[-.011,.163,.008,.022]],shade(c,1+.089*Math.sin(7.94*j)),[0,.33,1]);
    },diameter/.162);
  }
}
function curls(m,c,style,hat) {
  const spring=style==='round',n=m.coarse?6:10;
  // Bend the curls along arcs over the skull. Stagger the rows and avoid
  // identical lengths or winding phases across the nape.
  for(let j=-4;j<=4;j++){
    const t=j*.374,x=Math.sin(t),z=Math.cos(t);
    if(hat&&Math.abs(j)<3)continue;
    const r=.091+.012*Math.cos(j*4.627);
    m.group(.33*x,1.421-.185*x*x+.029*(spring?1:0)-(hat?.114:0),.216*z+.028,t,()=>{
      const curl=[];
      for(let i=0;i<=n;i++){
        const u=i/n,a=u*6.88-.53+.307*j;
        curl.push([r*Math.cos(a)+.028*u,r*Math.sin(a)-.057*u,
          -.174+.305*u-.044*u*u,.012+.061*Math.sin(u*2.917)**.61]);
      }
      lock(m,curl,shade(c,1.03+.125*Math.sin(j*2.051)),[0,.58,1],.903);
    },hat?.742:1,0,.249*x);
  }
  if(spring)return;
  // Shorter temple curls fill the space under a tilted beret.
  if(hat)for(const d of sides){
    lock(m,[[d*.071,1.399,.221,.018],[d*.178,1.346,.263,.048],
      [d*.289,1.346,.191,.062],[d*.345,1.256,.152,.065],
      [d*.358,1.18,.151,.041],[d*.314,1.162,.179,.006]],shade(c,1.213),[d*.54,.138,1]);
    lock(m,[[d*.287,1.31,.116,.021],[d*.322,1.26,.174,.049],
      [d*.381,1.218,.14,.053],[d*.409,1.089,.114,.052],
      [d*.383,1.028,.06,.009]],shade(c,.912),[d*.61,.022,1]);
  }
  const side=m.coarse?4:6;
  for(let j=-side;j<=side;j++){
    const a=Math.PI+1.705*j/side,x=Math.sin(a),z=Math.cos(a);
    const phase=-.815*j+.631*Math.cos(j*2.326),length=.474+.081*Math.cos(2.176*j+.74);
    m.group(x*.337,(hat?1.279:1.375)+.029*Math.sin(2.394*j),z*.297-.053,a,()=>{
      const row=[],samples=m.coarse?9:13;
      for(let i=0;i<=samples;i++){
        const u=i/samples,k=u*(10.817+2.257*Math.sin(j*3.861))+phase;
        const spread=.041+.019*Math.sin(u*2.68),loose=u**3;
        const width=(1-loose*loose)*(.071+.023*Math.sin(Math.PI*u))+.01;
        row.push([spread*Math.sin(k)+.032*u,-length*u+.032*Math.cos(k+.75),
          -.011+.125*Math.sin(2.591*u)+spread*Math.cos(k)-.074*loose,width]);
      }
      lock(m,row,shade(c,1.072+.149*Math.cos(2.224*j)),[.35,.148,1],.811);
    });
  }
}
function fringe(m,cut,c,hat,dir) {
  const full=cut==='sweep',spike=cut==='tuft',grey=cut==='grey';
  const rolled=cut==='bun'||cut==='high'||cut==='twist';
  const a=hat?-.064:full?.054:0;
  const h=hat?.046:.074;
  if(spike){
    for(let j=-3;j<=3;j++){
      const a=j*.405,x=Math.sin(a),z=Math.cos(a),k=j*.019;
      const f=.65+.33*Math.cos(a*1.17)+.091*Math.sin(j*2.58);
      m.group(.32*x,1.388-.149*x*x,.211*z-.024,a,()=>{
        lock(m,[[-.099,-.058,-.034,.026],[-.051,.019,.028,.089],
          [.039,.115*f,.022,.092],[.113,.164*f,-.039,.069],
          [.191+k,.136*f,-.121,.037],[.236+k,.216*f,-.14,.002]],shade(c,1+.089*Math.cos(j*4.37)),[.214,.233,1],.83);
      },hat?.821:1,0,a*.297);
    }
    return;
  }
  for(const d of sides){
    const long=d===-dir;
    const n=hat||m.coarse?2:3;
    for(let j=0;j<n;j++){
      const f=j/(n-1),start=(.135-.11*f)*dir;
      const y=1.371+.064*f+a+(long?.029:0);
      const high=full?.024:0;
      const s=.331+.007*j,r=h*(long?1.227:1.043);
      if(!grey)lock(m,[
        [start,y+.023,.186-.131*f,.016],
        [(long?-.039:.174)*dir,y+.021+high,.24-.074*f,r*.806],
        [d*.244,y-.011+high,.228-.081*f,r],
        [d*s,y-.179+.068*f+high,.133-.096*f,r*.881],
        [d*.353,y-.263+high,-.014-.136*f,.035],
        [d*.328,y-.305+high,-.162-.054*f,.003]
      ],shade(c,1.071-.088*Math.cos(j*4.7)),[.389*d,.397,1],.802);
    }
    if(rolled||grey||cut==='wave'){
      lock(m,[[.318*d,1.326,-.141,.049],[.373*d,1.198,-.062,.082],[.381*d,1.1,.052,.062],
        [.358*d,1.038,.114,.026],[.316*d,1.016,.158,.001]],c,[.713*d,.014,1]);
    }
  }
}

export function salon(m,s){
  const {id,cap,trim}=s;
  if(id==='moral_lost_child')return;
  const request=style[id]||cuts[cap];
  if(!request)return;
  const [cut,c]=request;
  const hat=!['bare','flower','bun','knots','bowtie','kerchief','grey','curls','comb','part','tuft','ribbon'].includes(cap);
  const d=id==='town_transit_arun'||id==='town_kranji_muthu'||id==='town_rift_halimah'?-1:1;
  surface(m,finish.hair,()=>{
    m.lathe([[.934,.213,.125,shade(c,.78),-.259],[1.115,.368,.246,c,-.147],
      [1.281,.362,.295,c,-.066],[1.417,.301,.256,c,-.045],[1.488,.218,.207,c,-.036],
      [hat?1.512:1.559,.011,.015,c,-.039]],20,true);
    if(cut==='round'||cut==='curls')curls(m,c,cut,hat);
    else if(cap==='kerchief')m.group(0,.085,-.036,0,()=>fringe(m,'tuft',c,true,d));
    else fringe(m,cut,c,hat,d);
    const bun=['bun','pair','twist','knot','high'].includes(cut);
    if(bun){
      const high=cut==='high'||cut==='pair';
      m.group(-.183*d,hat?1.071:high?1.453:1.319,hat?-.338:-.256,-d*.785,
        ()=>knot(m,c,hat?.165:high?.189:.207));
      if(cut==='pair')m.group(.261,1.44,-.207,.866,()=>knot(m,c,.181));
    }
    if(cut==='braid')braids(m,c,trim,id==='town_rift_esme'||id==='town_ubin_lina',d);
    if(cut==='pony'||cut==='low'){
      const leena=id==='town_transit_leena';
      m.group(-.231*d,leena?1.42:cut==='pony'?1.233:1.103,-.252,-1.957*d,()=>{
        m.rod(0,0,0,0,-.011,.154,.102,trim,10);
        for(let j=-2;j<=2;j++){
          const x=j*.044;
          lock(m,[[0,0,.115,.051],[x*.79,.051,.239,.091],[x,-.064,.352,.107],
            [x*1.44,-.253,.347,.083],[x*1.211,-.335,.266,.052],[x*.667,-.37,.37,.004]],
            shade(c,1.106+.113*Math.sin(3*j)),[0,.081,1],.824);
        }
      });
    }
    if(!m.coarse&&cut!=='curls')for(let j=-3;j<=3;j++){
      const x=.078*j;
      lock(m,[[x*.661,1.454,-.244+x*x,.032],[1.211*x,1.294,-.351+1.123*x*x,.077],
        [x*1.179,1.107,-.392+1.151*x*x,.082],[x,.991,-.346+.931*x*x,.053],
        [x*.88,.932,-.287,.007]],shade(c,1.046+.113*Math.sin(5.41*j)),[x,.137,-1],.684);
    }
  });
  if(cap==='beretRed'){
    flower(m,-.316,1.312,.193,.124,0xff5151);
    flower(m,-.39,1.281,.109,.072,0xffc431);
    flower(m,-.36,1.197,.138,.054,pearl);
  }
  if(['flower','bun','knots','bowtie','beretPink'].includes(cap))for(const dir of sides){
    m.rod(dir*.376,1.027,.027,dir*.394,.94,.051,.008,brass,6);
    bead(m,dir*.394,.932,.049,.029,gold);
    bead(m,dir*.398,.916,.052,.017,gleam);
  }
  if(cap==='flower'||cap==='bun'||cap==='knots'||cut==='twist'){
    const main=id==='town_kampong_hana'?pearl:trim;
    flower(m,-d*.338,1.332,.157,.107,main);
    flower(m,-d*.374,1.228,.131,.064,0xf15c72);
    if(cap==='knots')for(const dir of sides){
      m.curve([[dir*.261,1.471,-.062,.036,0xd91e38],[dir*.379,1.405,.061,.028],
        [dir*.381,1.187,.051,.024],[dir*.459,.949,.07,.011]],6);
    }
  }
  if(id==='rq_madam_tan'||id==='homecoming_rq_madam_tan'){
    for(const k of [-1,1]){
      m.rod(-.459,1.511+.029*k,-.153,.019,1.351+.067*k,-.288,.011,brass,5);
      bead(m,-.454,1.515+.029*k,-.153,.039,gold);
    }
  }
}
