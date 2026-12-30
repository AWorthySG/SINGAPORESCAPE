import {shell} from '../../preview-3d/coachwork.js';
import {surface,finish as F,illuminated} from '../../preview-3d/surfaces.js';
import {facing,windowLight,mix} from '../../preview-3d/carpentry.js';
import {sides,cream,white,steel,ink,glass,navy,red,gold,shade} from '../ports/masonry.js';
import {letters} from './letters.js';

const rubber=0x1d2230,chrome=0xbed6db,shadow=0x243348,blue=0x2b72ad,leaf=0x76ad38;
export function wheels(m,lod,width,r,depth=.477){
  const h=.161+r;
  for(const d of sides)for(const s of sides){
    m.group(d*width,h,s*depth,0,()=>{
      surface(m,F.matte,()=>m.lathe([[-.082,0,0,rubber],[-.078,r*.917,r*.917,rubber],
        [-.05,r,r,rubber],[.052,r,r,rubber],[.077,r*.899,r*.899,0x282e39],
        [.081,r*.631,r*.631,rubber],[.079,0,0,rubber]],lod?7:12,true,true));
      surface(m,F.metal,()=>m.lathe([[.078,r*.609,r*.609,chrome],[.089,r*.585,r*.585,chrome],
        [.091,r*.481,r*.481,steel],[.087,0,0,navy]],lod?6:10,true,true));
      if(!lod){
        for(let i=0;i<5;i++){
          const a=i*2*Math.PI/5;
          m.rod(0,.096,0,r*.533*Math.sin(a),.088,r*.533*Math.cos(a),r*.066,white,4);
        }
        m.frustum(0,.1,0,.039,.031,.019,steel,8);
      }
    },1,s*Math.PI/2);
  }
}

function cab(m,lod,c){
  const low=shade(c,.637),high=mix(c,white,.224);
  surface(m,F.metal,()=>{
    shell(m,[
      [.279,.409,.931,.94,.199,rubber],[.334,.483,1.059,1.031,.179,shadow],
      [.421,.513,1.093,1.075,.159,low],[.598,.509,1.096,1.089,.202,c],
      [.693,.496,1.051,1.076,.221,c],[.739,.469,.889,.957,.237,high],
      [.782,.438,.642,.826,.211,c]
    ],lod?1:4);
    // Sloping windscreen, shoulder and boot. The roof follows the glass
    // back into a short deck instead of sitting on a vertical box.
    shell(m,[[1.031,.393,.299,.606,.169,c],[1.075,.381,.234,.581,.182,c],
      [1.096,.32,.141,.501,.163,high]],lod?1:3);
    shell(m,[[1.091,.141,.026,.292,.043,steel],[1.109,.123,.014,.273,.038,gold],
      [1.204,.081,-.023,.238,.032,gold]],lod?1:2);
  });
  surface(m,F.glazing,()=>shell(m,[
    [.719,.452,.726,.887,.234,shadow],[.811,.446,.621,.824,.157,navy],
    [.994,.406,.339,.671,.163,0x497f99],[1.051,.39,.271,.585,.147,0x639db0]
  ],lod?1:4));
  for(const d of sides){
    m.group(0,0,0,-d*Math.PI/2,()=>{
      facing(m,-d*.133,1.144,.138,.277,.109,gold);
      letters(m,-d*.133,1.148,.145,.227,.088,'TAXI',ink);
      facing(m,d*.045,.63,.517,.872,.108,white);
      letters(m,d*.041,.631,.524,.348,.089,'TAXI',navy);
      m.rod(-d*.079,.759,.455,-d*.091,1.063,.391,.021,shadow,5);
      if(!lod){
        for(const k of [-.521,.124]){
          m.box(k*d,.696,.492,.104,.027,.046,chrome);
          facing(m,k*d-.099*d,.509,.517,.011,.267,low);
        }
        m.rod(.417*d,.767,.407,.433*d,.807,.528,.026,rubber,5);
        m.ellipsoid(.419*d,.826,.538,.062,.047,.061,c,7,4);
        m.rod(-d*.591,.731,.433,-d*.534,1.006,.383,.032,c,5);
        m.rod(d*.487,.736,.443,d*.192,1.05,.382,.021,c,6);
        m.rod(d*.216,.768,.459,d*.061,1.018,.417,.007,chrome,4);
      }
    });
  }
}
function coach(m,lod,c,line){
  const low=mix(c,shadow,.31);
  surface(m,F.metal,()=>{
    shell(m,[
      [.294,.451,1.339,1.319,.126,rubber],[.316,.486,1.43,1.403,.124,shadow],
      [.415,.529,1.437,1.419,.146,c],[.741,.527,1.441,1.432,.143,c],
      [.789,.513,1.411,1.407,.118,low],[1.334,.511,1.39,1.397,.124,shadow],
      [1.405,.503,1.383,1.383,.103,c],[1.444,.479,1.364,1.364,.116,c],
      [1.466,.411,1.275,1.311,.139,mix(c,white,.387)]
    ],lod?1:3);
    shell(m,[[1.449,.321,.431,.954,.083,steel],[1.501,.302,.422,.936,.076,white],
      [1.521,.267,.394,.907,.101,cream]],lod?1:2);
    if(!lod){
      for(const j of [-.576,.083]){
        m.frustum(0,1.528,j,.165,.163,.018,steel,10);
        for(let i=-3;i<=3;i++)m.box(.036*i,1.539,j,.013,.011,.201,chrome);
      }
    }
  });
  for(const d of sides){
    m.group(0,0,0,-d*Math.PI/2,()=>{
      facing(m,0,1.057,.522,2.629,.594,rubber);
      facing(m,0,.659,.531,2.595,.047,cream);
      facing(m,0,1.327,.53,2.58,.044,c);
      for(let j=-3;j<=3;j++){
        const x=.369*j;
        const door=d<0&&(j===-3||j===0);
        if(door){
          facing(m,x,.84,.533,.347,.934,rubber);
          for(const a of sides)windowLight(m,x+a*.079,.89,.539,.139,.762,glass,false,false);
          facing(m,x,.407,.542,.282,.026,gold);
        }else{
          windowLight(m,x,1.034,.535,.319,.455,
            j%2?0x497387:0x447996,!lod,false);
          if(!lod)facing(m,x,1.172,.546,.317,.019,shadow);
        }
      }
      if(!lod){
        const x=1.277*d;
        m.rod(x,1.306,.469,x+.064*d,1.237,.644,.019,shadow,6);
        m.block(x+.064*d,1.151,.644,.061,.169,.107,rubber,.019);
        for(let j=0;j<3;j++)facing(m,-1.215*d,.479+.051*j,.533,.142,.019,navy);
        facing(m,.644*d,1.16,.557,.366,.179,ink);
        letters(m,.644*d,1.162,.561,.308,.136,line,gold);
        facing(m,.439*d,.529,.535,.436,.068,white);
      }
    });
    m.group(0,0,d*1.412,d>0?0:Math.PI,()=>{
      m.group(0,1.012,.015,0,()=>windowLight(m,0,0,0,.842,.541,
        d>0?0x447b95:0x365775,true,false),1,-.072);
      facing(m,0,1.271,.024,.863,.213,rubber);
      surface(m,illuminated.sign,()=>letters(m,0,1.267,.029,.648,.171,line,0xffc938));
      if(!lod){
        for(const s of sides)m.rod(.169*s-.116,.778,.058,.156*s+.071,.909,.053,.009,rubber,4);
        facing(m,0,.698,.049,.808,.041,white);
      }
    });
  }
}

function lamps(m,lod,taxi){
  for(const d of sides)m.group(0,0,(taxi?1.092:1.438)*d,d===1?0:Math.PI,()=>{
    const front=d>0,h=taxi?.566:.517;
    const light=front?0xfff6c3:red;
    facing(m,0,h-.018,.011,.433,.122,rubber);
    if(!lod)for(const s of sides)facing(m,0,h-.018+s*.024,.018,.368,.014,steel);
    for(const s of sides){
      const x=s*(taxi?.326:.352);
      m.group(x,h,-.011,s*.329,()=>{
        surface(m,F.glazing,()=>m.ellipsoid(0,0,0,.113,.061,.041,shadow,7,4));
        surface(m,illuminated.lamp,()=>{
          m.ellipsoid(0,.008,.031,.081,.036,.018,light,7,4);
        });
        if(!lod)m.ellipsoid(.077*s,.003,.023,.021,.025,.016,0xff862b,6,3);
      });
    }
    facing(m,0,h-.132,.009,.236,.071,front?white:gold);
  });
}

export function vehicle(m,lod,taxi=false,colour=taxi?blue:leaf,line='88'){
  const half=taxi?.687:.944;
  wheels(m,lod,half,taxi?.203:.214,taxi?.461:.478);
  m.group(0,0,0,Math.PI/2,()=>{
    if(taxi)cab(m,lod,colour);
    else coach(m,lod,colour,line);
    lamps(m,lod,taxi);
  });
}
