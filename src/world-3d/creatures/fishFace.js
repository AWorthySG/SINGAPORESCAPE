import {mix} from '../../preview-3d/carpentry.js';
import {marking,plate,rosette} from './contour.js';
import {eye,shade,rose,dark,pearl} from './shapes.js';

// Follow the normal of the skull instead of projecting both eye sockets
// forward. The mudskipper alone has raised stalks above the waterline.
export function cheekPlate(m,p,d,skin,spec,stock,tall,dart,head) {
  const [,,,,,,,back,c,,rim]=spec;
  const mud=stock==='mudskipper',banner=stock==='coral_bannerfish';
  const archer=stock==='archerfish',sail=stock==='todak';
  const [x,y,z,nx,ny,nz]=skin(tall?.301:dart?.293:.308,d*(mud?.416:dart?1.252:1.324),mud?0:-.0065);
  const r=mud?.068:dart?.029:banner?.037:tall?.046:.041;
  const yaw=mud?d*.253:Math.atan2(nx,nz+(dart?.231:.277));
  const pitch=mud?0:-Math.atan2(ny,Math.hypot(nx,nz))*.816;
  m.group(x,y+(mud?.046:0),z,yaw,()=>{
    m.ellipsoid(0,0,-r*.162,r*1.355,r*1.414,r*(mud?1.093:.624),mud?0xffbb43:mix(back,c,.43),10,6);
    eye(m,0,0,r*(mud?.543:.369),r,head&&p.windup||archer||sail,archer?0x966429:0x824329,d);
  },1,pitch);
  // Outer gill cover and the pearly edge along its inner face. Keep the
  // pattern glued to the changing contour during the lateral tail stroke.
  marking(m,skin,[[.214,.635*d,.002],[.173,1.146*d,.009],[.168,1.744*d,.011],
    [.201,2.118*d,.009],[.28,2.505*d,.002]],shade(back,.712));
  if(!m.coarse){
    marking(m,skin,[[.213,.806*d,.001],[.186,1.482*d,.009],[.21,2.08*d,.01],[.266,2.381*d,.002]],
      mix(pearl,c,.195),.0057);
    if(!mud)rosette(m,skin,.396,1.181*d,.009,.057,shade(back,.62));
    if(archer||stock==='pandan_gourami'||sail||stock==='mudskipper'||stock.endsWith('koi'))rosette(m,skin,.256,1.75*d,.037,.111,rose,0xf88070);
    if(!mud&&!stock.endsWith('koi')&&stock!=='wild_arowana'){
      // Stagger two rows of trailing scales under the lateral line.
      for(let j=0;j<2;j++)for(let i=0;i<7;i++){
        const a=d*(1.578+j*.257+.044*Math.cos(i*.76));
        const tone=mix(c,i===1||i===4?rim:pearl,.197+.224*j);
        plate(m,skin,.104-.067*i-.014*j,a,.037,.148,tone,.0042);
      }
    }
  }
}

// Model an actual rim and a recessed opening in the same section. Press the
// bases into the snout and raise the archerfish's upper lip to aim its jet.
export function lips(m,p,stock,bite,c,trim){
  const archer=stock==='archerfish',banner=stock==='coral_bannerfish';
  const mud=stock==='mudskipper',chin=stock==='wild_arowana'||stock==='toman_snakehead';
  if(mud||chin||stock==='shipwake_trevally'){
    const gape=(mud?.018:.006)+p.hit*(chin?.032:.022);
    const lip=mud?0xffcca0:mix(c,trim,.526);
    const z=chin?.449:.446;
    m.group(0,bite-.009,z,0,()=>{
      m.ellipsoid(0,-gape*.334,.007,.051,.026+gape,.044,lip,10,6);
      m.ellipsoid(0,.006,.019,.048,.009+gape,.041,0x4d2432,10,5);
      if(mud)m.ellipsoid(0,-.008,.051,.028,.011,.012,0xf16673,9,5);
      m.sweep([[-.052,.004,.005,.004,c],[-.028,.01+gape,.031,.009,c],
        [0,.012+gape,.047,.009,lip],[.028,.01+gape,.031,.009,c],[.052,.004,.005,.004,c]],6,true);
    },1,chin?-.311:.029);
    return;
  }
  const h=(archer?.015:.009)+(archer?.015:.022)*p.hit,w=archer?.043:banner?.03:.034;
  const tone=banner?0xee7073:archer?0xf68f16:c,rim=mix(trim,tone,.417);
  m.group(0,bite,.465,0,()=>{
    m.lathe([[-.023,w*.79,.033,shade(c,.902)],[-.004,w*1.064,.017+h,shade(tone,.816)],
      [.026,w,.015+h,tone],[.036,w*.809,.012+h,rim],[.038,w*.617,h,shade(tone,.803)],
      [.033,w*.558,h*.884,dark],[.028,0,0,0x421832]],m.coarse?8:14,true,true);
  },1,archer?1.236:1.433);
}
