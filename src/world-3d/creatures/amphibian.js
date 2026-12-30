import {contour,marking,rosette} from './contour.js';
import {shade,iris,dark,pearl,sides} from './shapes.js';

// The spine slopes towards the folded hips and the wide head is almost
// level with the shoulders. Only the throat expands when a frog calls.
export function toadBack(m,c,pads,rise,sac=null){
  // Join the vocal sac to the breast in one profile. Bosses keep their
  // independently breakable sac, with its own joint and hit response.
  let throat;
  if(sac){
    const {size,puff,height,glide}=sac;
    const bulge=(size-1)*.061+puff*.262,chin=height-.033;
    const front=Math.min(.417,.324+bulge*2.303-(glide?.021:0));
    const waist=glide?.028:0;
    throat=[
      [.085,.254+bulge*.39,-.193+waist-bulge*.19,.192+rise,-.038],
      [.16,.23+bulge*.51,-.178+waist-bulge*.37,height+.015,-.077,pads],
      [.224,.193+bulge*.653,-.139+waist-bulge*.589,chin+.013,-.134,pads],
      [.247+.48*(front-.247),.141+bulge*.339,-.091+waist-bulge*.581,chin,-.102,pads],
      [front-.009,.071+bulge*.113,-.044+waist-bulge*.34,chin-.013,0,pads],
      [front,0,chin*.373-.011,chin*.373-.011]
    ];
  }else throat=[[.104,.234,-.147,.197+rise],[.217,.181,-.089,.185],[.259,0,.055,.055]];
  const back=contour(m,[[-.438,0,-.078,-.078],[-.373,.149,-.139,.059],
    [-.274,.226,-.167,.141],[-.129,.264,-.187,.203+rise],
    [-.011,.263,-.186,.221+rise],...throat],c,
    {n:18,belly:pads,bib:-.357,back:shade(c,.883)});
  for(const d of sides){
    marking(m,back,[[-.335,.536*d,.002],[-.275,.722*d,.014],[-.04,.655*d,.019],
      [.069,.773*d,.016],[.183,.847*d,.001]],shade(c,1.238));
    if(sac&&!m.coarse){
      const crease=Math.max(.002,.009-.052*sac.puff);
      marking(m,back,[[.075,d*2.513,.001],[.16,d*2.391,crease],
        [.224,d*2.163,.787*crease],[.289,d*1.861,.001]],shade(pads,.826));
      marking(m,back,[[-.196,d*1.862,.001],[-.106,d*1.745,.023],
        [.013,d*1.867,.018],[.085,d*2.013,.002]],shade(c,.802));
    }
    for(let i=0;i<(m.coarse?3:6);i++){
      rosette(m,back,-.276+.074*i,d*(1.441-.251*(i%2)),.027,.189,shade(c,.672));
    }
  }
  return back;
}

export function toadFace(m,c,lip,{boss=false,frown=false,drum=false,stone=false,brow=1,gaze=0xffbe35,ridge=0,leaf=0,call=null}={}){
  const skull=contour(m,[[-.247,0,.016,.016],[-.156,.207,-.082,.112],
    [-.021,.273,-.104,.151],[.071,.311,-.118,.116],
    [.147,.278,-.099,.082],[.201,.197,-.086,.073],[.242,.102,-.073,.052],
    [.264,0,-.019,-.019]],c,{belly:lip,n:22,bib:-.167,back:shade(c,1.128)});
  for(const d of sides){
    const r=drum?.064:boss?.052:.049;
    const irisC=stone?0x936347:drum?0xad51ac:gaze;
    m.group(.154*d,.098+ridge,.071,.39*d,()=>{
      contour(m,[[-.193,0,-.017,-.017],[-.139,.059,-.044,.049],
        [-.032,.104,-.068,.092],[.031,.096,-.057,.104],[.086,.078,-.049,.071],
        [.108,.056,-.041,.047],[.131,0,0,0]],c,{back:shade(c,1.149),n:14});
      m.ellipsoid(0,.018,.094,.081,.074,.034,drum?0x6b2e72:shade(c,.62),12,7);
      iris(m,0,.018,.113,r,irisC,0xfff5ef,.965);
      m.curve([[-.081*d,.025,.084,.004,c],[-.052*d,.051,.114,.015,c],
        [-.013*d,frown?.063:.09,.111,.02,c],[.052*d,.09,.079,.024,c],
        [.093*d,.052,.016,.006,shade(c,.754)]],7);
      if(leaf){
        // The upper eyelid tapers like a curled leaf. Its base is the
        // same moving orbital ridge as the iris, never a separate hat.
        const rim=shade(c,.648),vein=shade(c,1.322);
        const edge=contour(m,[
          [-.189,0,.102,.102,0,rim,d*.169],
          [-.114,.047,.018,.071+.112*leaf,0,c,d*.112],
          [-.048,.088,.009,.094+.148*leaf,0,c,d*.053],
          [.017,.109,.047,.085+.077*leaf,0,c,d*.024],
          [.073,.078,.047,.115,0,c,-d*.011],[.108,0,.081,.081]
        ],c,{back:vein,bib:.042,belly:rim,n:12});
        marking(m,edge,[[-.176,d*.28,.003],[-.117,d*.296,.009],[-.042,d*.153,.012],[.089,0,.003]],vein);
        m.curve([[d*.015,.079,.09,.013,c],[d*.094,.074,.032,.022,rim],
          [d*.201,.103,-.036,.012,vein],[d*.253,.134,-.08,.001,rim]],6);
      }
      if(frown)m.curve([[-.064*d,.019,.117,.003,dark],[-.027*d,.042,.137,.01,dark],
        [.059*d,.094,.104,.003,dark]],6);
    },brow);
    // The circular tympanum sits below and just behind the eye.
    // Bind it to the head so the far-side spot never shows through.
    rosette(m,skull,-.018,d*1.121,.043,.318,shade(c,.627),shade(c,.89));
    marking(m,skull,[[-.168,.856*d,.002],[-.049,.901*d,.016],[.052,.903*d,.013],
      [.117,1.113*d,.008],[.16,1.127*d,.001]],shade(c,1.316));
    rosette(m,skull,.179,d*1.407,.036,.187,stone?0xca7b67:0xf78f79);
    if(!m.coarse)for(let i=0;i<3;i++){
      const z=.119-.044*i;
      rosette(m,skull,z,d*(1.521+.173*Math.sin(i*9)),.011,.057,shade(c,.623));
    }
    rosette(m,skull,.219,d*.341,.009,.098,dark);
    if(call!==null){
      marking(m,skull,[[.102,d*1.861,.001],[.152,d*1.786,.006],
        [.214,d*1.699,.008],[.243,d*1.657,.004]],0x603641);
    }
    marking(m,skull,[[.192,1.81*d,.001],[.208,1.976*d,.007],
      [.227,2.179*d,.006],[.249,2.38*d,.003]],shade(c,.481));
  }
  if(call!==null){
    // Lip corners recede along the cheek. The tongue follows the lower
    // edge of the jaw and extends from the same point through a strike.
    const open=.042+.042*call;
    m.group(0,-.022,.248,0,()=>{
      m.ellipsoid(0,.004,.002,.096,open,.023,dark,14,7);
      m.ellipsoid(0,-open*.316,.018,.062,.462*open,.012,0xf97378,12,6);
      m.curve([[-.116,.027,-.023,.002,dark],[-.078,.013,.005,.009,dark],
        [0,open*.544,.021,.016,dark],[.078,.013,.005,.009,dark],[.116,.027,-.023,.002,dark]],6);
      m.curve([[-.096,.015,-.009,.003,lip],[-.068,-open*.667,.011,.007,lip],
        [0,-open,.017,.01,lip],[.068,-open*.667,.011,.007,lip],[.096,.015,-.009,.003,lip]],6);
      if(call>0)m.sweep([[0,0,.019,.031,0xff8a87],[.061,-.014,.042+.402*call,.03,0xf46b7d],
        [.038,0,.056+.652*call,.02,0xff9486]],6);
    });
  }
}

export function throatSac(m,c,puff){
  const sac=contour(m,[[-.05,0,-.027,-.027],[.066,.18,-.119,.074],[.162,.212,-.137-puff*.29,.098],
    [.236+puff*.462,.161+puff*.22,-.113-puff*.32,.099],
    [.286+puff*.844,.107,-.104,.072],[.318+puff,0,-.006,-.006]],c,
    {back:shade(c,1.059),n:16,belly:shade(c,.917)});
  if(!m.coarse)for(const d of sides){
    // Folds stretch flat as the throat fills.
    const fold=Math.max(.001,.009-.067*puff);
    for(let i=0;i<2;i++){
      const y=.802+.402*i;
      marking(m,sac,[[.083,d*(y-.47),.001],[.163,d*(y-.03),fold],
        [.217+.332*puff,d*y,.62*fold],[.271+.504*puff,d*(y-.083),.001]],shade(c,.842));
    }
  }
}

export function toes(m,x,y,z,d,c,web=false){
  let prev;
  for(let i=-1;i<=1;i++){
    const tip=[x+i*(web?.077:.059),y-.023,z+.131-.037*i*i];
    if(prev&&web)m.tri([x,y,z],tip,prev,shade(c,.784));
    m.curve([[x,y,z,.023,c],[x+i*.026,y+.009,z+.035,.016,c],
      [tip[0],tip[1]+.003,tip[2]-.02,.009,c],[...tip,.014,c]],6);
    m.ellipsoid(...tip,web?.028:.021,.013,web?.034:.025,c,8,4);
    prev=tip;
  }
  if(!m.coarse)m.curve([[x,y,z,.024,c],[x+.044*d,y-.016,z-.043,.014,shade(c,.806)],
    [x+.059*d,y-.018,z-.052,.002,pearl]],5);
}
export function foldedLeg(m,d,c,pads,tuck=0,stretch=0){
  const x=d*(.381+tuck*.057+stretch*.066);
  const knee=.341+.023*tuck;
  // Fold the thigh forward over the shin with the knee facing outward.
  const muscle=contour(m,[[-.334,0,.174,.174,0,c,.151*d],
    [-.276,.063,.121,.236,.029,c,.197*d],[-.198,.091,.106,.289,.043,c,.251*d],
    [-.109,.104,.119,.337+.023*tuck,.061,c,.293*d],
    [-.033,.087,.089,.293,.032,c,knee*d],[.02,.062,.081,.219,0,pads,knee*d],
    [.059,0,.133,.133,0,pads,knee*d]],c,{n:13,belly:pads});
  if(!m.coarse){
    marking(m,muscle,[[-.282,d*.743,.002],[-.169,d*.657,.018],
      [-.064,d*.891,.017],[.03,d*1.106,.002]],shade(c,.714));
    for(let j=0;j<3;j++)rosette(m,muscle,-.19+j*.074,1.378*d,.024,.187,shade(c,.746),shade(c,1.305));
  }
  m.curve([[knee*d,.151,-.014,.073,c],[x,.116,-.141,.071,shade(c,1.106)],
    [d*(.316+.096*stretch),.089,-.332-.169*stretch,.038,c],
    [d*(.341+.121*stretch),.047,-.255-.306*stretch,.032,pads],
    [d*(.361+.169*stretch),.037,-.142-.49*stretch,.032,pads]],9);
  toes(m,(.361+.169*stretch)*d,.039,-.157-.49*stretch,d,pads,true);
}
