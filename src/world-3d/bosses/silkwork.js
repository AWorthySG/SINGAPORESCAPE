import {vane,vaneTip} from '../creatures/vanes.js';
import {shade,bead,blossom,sides,cream,gold,pink,gleam} from './forms.js';

// Separate leading and trailing profiles for each fore- and hindwing.
// The hook of the Atlas, the notched orchid lip and the swallowtail
// of the night moth are identifiable from the back as well as the face.
const outlines={
  // Glass Gardens has a very broad, swept moth with a hooked tip.
  // The Casuarina Woods form forks at the base of its narrow forewing.
  glass:[
    [[-.028,-.078,-.133,-.102,-.058,-.031,.033,.093,.132,.146,.043],
      [.048,.163,.251,.334,.389,.391,.362,.382,.33,.247,.054]],
    [[-.062,-.147,-.241,-.221,-.264,-.337,-.311,-.36,-.253,-.194,-.116],
      [.057,.047,.021,.067,.096,.085,.016,-.015,-.04,-.066,-.107]]
  ],
  needles:[
    [[-.061,-.096,-.112,-.061,.036,.061,.131,.115,.159,.293,.472],
      [.033,.122,.266,.345,.462,.564,.542,.617,.682,.655,.479]],
    [[-.041,-.116,-.269,-.401,-.521,-.459,-.305,-.368,-.228,-.159,-.084],
      [.047,.061,.094,.116,.13,.098,.051,.027,.012,-.006,-.079]]
  ],
  atlas:[
    [[-.04,-.096,-.132,-.111,-.024,.058,.132,.177,.23,.353,.316],
      [.052,.173,.271,.366,.443,.476,.495,.507,.514,.483,.331]],
    [[-.042,-.182,-.283,-.337,-.406,-.432,-.392,-.376,-.281,-.221,-.151],
      [.018,.043,.011,.019,.008,.006,-.022,-.036,-.074,-.112,-.145]]
  ],
  needle:[
    [[-.016,-.041,-.104,-.125,-.116,-.053,.015,.089,.134,.273,.415],
      [.045,.138,.229,.289,.356,.327,.417,.385,.461,.427,.423]],
    [[-.012,-.139,-.302,-.402,-.303,-.354,-.302,-.373,-.202,-.185,-.066],
      [.044,.025,.008,-.007,-.015,-.022,-.03,-.041,-.051,-.061,-.059]]
  ],
  orchid:[
    [[-.037,-.093,-.088,-.036,-.072,-.059,-.003,.038,.119,.186,.34],
      [.041,.181,.282,.297,.391,.519,.557,.527,.42,.441,.351]],
    [[-.021,-.139,-.253,-.412,-.461,-.406,-.339,-.436,-.317,-.264,-.097],
      [.018,.04,.002,-.008,.007,.004,-.044,-.061,-.06,-.046,-.092]]
  ],
  moon:[
    [[-.013,-.063,-.081,-.079,-.047,.005,.049,.113,.164,.269,.344],
      [.047,.181,.263,.328,.366,.39,.414,.42,.43,.421,.351]],
    [[-.041,-.193,-.261,-.319,-.343,-.379,-.362,-.294,-.281,-.19,-.084],
      [.023,.019,.003,.034,.017,.013,.012,-.011,-.027,-.032,-.079]]
  ],
  mirage:[
    [[-.031,-.096,-.129,-.133,-.096,-.039,-.018,.023,.047,.104,.277],
      [.047,.182,.206,.289,.316,.296,.279,.261,.304,.322,.285]],
    [[-.023,-.203,-.29,-.259,-.301,-.367,-.287,-.267,-.29,-.196,-.133],
      [.032,.056,.029,.003,-.011,-.047,-.071,-.089,-.102,-.111,-.127]]
  ]
};
function eyespot(m,at,x,y,w,h,rim,c,f=.006){
  const path=[];
  for(let j=0;j<=16;j++){
    const a=j*Math.PI/8;
    path.push([...at(x+w*Math.sin(a),y+h*Math.cos(a),f),.008,rim]);
  }
  m.sweep(path,5);
  for(let i=1;i<path.length;i++)m.tri(at(x,y,f+.004),path[i-1].slice(0,3),path[i].slice(0,3),c);
}

export function lobe(m,d,s,lower){
  const kind=s.local&&s.atlas?'glass':s.local&&s.thorn?'needles':s.thorn?'needle':s.atlas?'atlas':s.orchid?'orchid':s.moon?'moon':'mirage';
  const [bottom,top]=outlines[kind][Number(lower)];
  const reach=s.local&&s.thorn?(lower?.671:.524):s.local&&s.atlas?(lower?.599:.792):s.mirage?(lower?.536:.831):s.orchid?(lower?.423:.571):s.thorn?(lower?.579:.762):lower?s.moon?.521:.484:s.atlas?.616:.658;
  const rim=s.thorn?0x342136:s.atlas?0x611721:s.moon?0xe9a136:0x702044;
  const tone=s.thorn?lower?0xe76624:0x50963c:s.moon?lower?0x5c3da5:0x74278f:
    s.atlas?0xc33827:s.orchid&&lower?0x69b845:s.mirage?0xe0429c:0xb4326b;
  const seam=s.thorn?0xf8c241:s.atlas?0xff902e:s.moon?0xcc75dd:s.orchid&&lower?0xd6e85b:0xff94b6;
  const rows=bottom.map((f,i)=>{
    const u=i/(bottom.length-1),x=d*(u*reach);
    const z=.024*Math.sin(u*3.142)-.109*u*u+(lower?-.057:.005);
    return [[x,f,z-.021],[x,top[i],z+.018]];
  });
  const at=vane(m,rows,tone,rim,{camber:.042,band:.085,vein:shade(tone,1.243)});
  const border=[];
  for(let j=0;j<=10;j++)border.push([...at(j/10,.942),.017-.001*j,rim]);
  m.curve(border,7);
  for(let j=0;j<=4;j++){
    const ray=[];
    for(let i=1;i<=8;i++){
      const t=i/8,v=.237+.12*j;
      ray.push([...at(.049+t*.882,v+(.076+.203*j-v)*t,.004),.008-.004*t,j%2?seam:shade(rim,1.112)]);
    }
    m.sweep(ray,5);
  }
  if(s.atlas){
    const w=lower?.134:.149;
    if(lower&&!s.local){
      for(let j=0;j<3;j++){
        const [x,y,z]=at(.296+.129*j,.073);
        vaneTip(m,[x,y,z],[x+.033*d,y-.067,z-.018],
          [x+.142*d,y-.116+.019*j,z-.064],[.042,.009,.017],tone,seam);
      }
    }
    eyespot(m,at,.462,.497,w+.037,.218,rim,0x721d28);
    eyespot(m,at,.462,.497,w,.173,seam,cream,.013);
    if(!lower){
      const [u,v,z]=at(.951,.766);
      m.curve([[u-.111*d,v+.017,z,.026,seam],[u-.031*d,v,z,.051,0xe76524],
        [u+.051*d,v-.039,z+.016,.024,gold],[u+.064*d,v-.097,z+.033,.002,cream]],7);
      eyespot(m,at,.876,.608,.038,.147,cream,0x301526,.011);
    }
  }else if(s.thorn){
    for(let j=0;j<5;j++){
      const t=.085+.192*j;
      vaneTip(m,at(.211,.463,.01),at(.591,t,.007),at(.887,t,.012),[.014*d,.033,0],
        lower?0xffcd4a:0x78a635,lower?0xbe551d:0x284527);
    }
    if(!lower)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      bead(m,...at(.527+i*.063,.41+.134*j+.039*(i%2),.028),.021,i?gold:gleam);
  }else if(s.mirage){
    eyespot(m,at,.533,.489,.176,.317,0x5b174c,0x972678);
    eyespot(m,at,.533,.489,.112,.186,0xf8a8ee,0x491957,.013);
    eyespot(m,at,.559,.547,.051,.092,gold,cream,.019);
    for(let i=0;i<3;i++){
      const [x,y,z]=at(.528+.18*i,.082);
      const drop=(lower?.241:.051)-i*.061;
      vaneTip(m,[x,y,z],[x+d*.076,y-.09,z-.019],
        [x+.219*d,y-drop,z-.124],[.045*d,.011,-.008],tone,cream);
    }
  }else if(s.orchid){
    blossom(m,...at(.586,.489,.016),.116,lower?0xff99cd:pink);
    blossom(m,...at(.401,.691,.013),.068,cream);
    eyespot(m,at,.79,.557,.047,.119,seam,0x55932c);
  }else{
    const q=[];
    for(let j=0;j<=18;j++){
      const a=j*.265+2.379;
      q.push([...at(.572+.108*Math.sin(a),.524+.216*Math.cos(a),.014),
        .001+.021*Math.sin(Math.PI*j/18),gold]);
    }
    m.curve(q,6);
    if(lower){
      const tip=at(.59,.053);
      m.curve([[...tip,.033,rim],[tip[0]+.11*d,tip[1]-.126,tip[2]-.047,.029,tone],
        [tip[0]+.136*d,tip[1]-.237,tip[2]-.111,.006,gold]],8);
    }
  }
  if(!m.coarse)for(let j=0;j<6;j++){
    const u=.671+.096*Math.cos(j*1.031),v=.089+j*.146;
    const v0=s.atlas?.234+.086*j:v;
    bead(m,...at(s.atlas?u-.046:u+.124,v0,.011),.013+(j%2)*.005,lower?gleam:cream);
  }
}
