import {jointedLeg,spiderFace} from '../creatures/arachnids.js';
import {contour,marking} from '../creatures/contour.js';
import {joint,bead,gem,loop,shade,blossom,sides,gold,brass,gleam,red,cream} from './forms.js';
import {sculpture,coronet,gaze,blush,frown,ink,snow,tau} from './finish.js';
import {frill} from '../../preview-3d/models/groves/foliage.js';
const sap=[0x164730,0x3a7b37,0x628e31,0x98c82f,0xeadd3f];
function cog(m,x,y,z,r,angle){
  m.group(x,y,z,0,()=>{
    loop(m,0,0,0,r,r,r*.199,brass,15);
    loop(m,0,0,.011,r,r,r*.149,gold,15);
    for(let i=0;i<8;i++)m.group(0,0,0,0,()=>{
      m.box(0,r*1.069,0,r*.262,r*.365,.018,gold);
      if(i%2===0)m.rod(0,0,0,0,r,0,r*.099,brass,5);
    },1,0,i*.7854);
    gem(m,0,0,.017,r*.361,gleam);
  },1,0,angle);
}
function footwork(m,p,s,y){
  const {step,prep,drive,c,k}=p;
  const n=s.spider?4:3;
  for(const d of sides)for(let i=0;i<n;i++){
    const u=i/(n-1),j=u-.5,lead=i===0;
    const st=step*d*(i%2?-1:1),kneeY=y+.124+.051*st+(lead?.141*prep:0);
    const footY=.024+.087*Math.max(0,st)+(lead?.113*prep:0);
    const x=d*(.452-j*j*.3),z=-.631*j-.036;
    const footZ=z*1.674+.083*st+(lead?.169*drive:0);
    const tint=s.glow||s.reel?brass:s.horn?0x713079:c;
    const high=s.glow||s.reel?gold:s.queen?0xed8afd:s.horn?0xb892ee:0xffaf4e;
    if(s.spider){
      const raised=kneeY+.076;
      jointedLeg(m,d,[.113*d,y-.022,.031+z*.338],[x,raised,z],
        [x*1.318,.127+footY*.712,z*1.43],[x*1.468,footY,footZ],tint,s.queen?.061:.057,high,s.queen);
      if(s.reel)gem(m,x,raised,z+.037,.042,red);
      continue;
    }
    m.curve([[d*.159,y-.031,z*.394,.069,tint],[d*.291,y+.059,z*.723,.069,k],
      [x,kneeY,z,.061,tint]],8);
    m.ellipsoid(x,kneeY,z,.069,.074,.069,high,9,6);
    const a=[x*1.273,kneeY*.594,z*1.286];
    m.curve([[x,kneeY,z,.059,tint],[x*1.169,kneeY*.819,z*1.164,.064,high],
      [...a,.046,tint],[x*1.349,footY+.101,footZ-.021,.046,tint],
      [x*1.322,footY,footZ,.004,s.spider?snow:ink]],8);
    if(s.glow) {
      m.ellipsoid(...a,.057,.046,.054,gold,9,5);
      gem(m,x,kneeY,z+.047,.04,s.reel?red:gleam);
    }
  }
}
function armour(m,p,s,chip){
  const {k,c}=p;
  const base=s.glow?0xff9818:s.reel?0x5a3121:k;
  let skin;
  if(s.spider){
    const tone=chip?c:base;
    skin=contour(m,[[-.478,0,.072,.072],[-.413,.131,-.043,.211],
      [-.317,.236,-.109,.302],[-.19,.304,-.168,.361],
      [-.053,.337,-.196,.383],[.079,.309,-.173,.347],
      [.198,.236,-.131,.277],[.267,.146,-.096,.152],[.346,0,.041,.041]],
      tone,{n:20,belly:shade(c,.683),back:shade(tone,1.063)});
    if(chip)return;
  }else{
    m.ellipsoid(0,0,0,.339,.292,.381,c,15,10);
    if(chip)return;
    m.ellipsoid(0,.079,-.023,.32,.302,.391,base,15,10);
  }
  if(s.spider||s.glow){
    const rim=s.reel?gold:s.queen?0xf1b7ef:brass;
    if(s.spider)for(const d of sides)for(let j=0;j<6;j++){
      const angle=(j+.181)*.354*d;
      marking(m,skin,[[-.4,angle*.791,.002],[-.236,angle,.007],[.04,angle,.006],
        [.218,angle*.956,.006],[.309,angle*.881,.001]],rim);
    }
    else for(let j=0;j<10;j++){
      const a=j*tau/10,curve=[];
      for(let i=0;i<=6;i++){
        const u=i*Math.PI/11;
        curve.push([.327*Math.sin(u)*Math.sin(a),.078+.309*Math.cos(u),
          -.023+.401*Math.sin(u)*Math.cos(a),.016,rim]);
      }
      m.curve(curve,6);
    }
    if(s.queen){
      m.group(0,.361,.109,0,()=>coronet(m,.104,0xd54bef),1,.316);
      for(let j=0;j<6;j++){
        const path=[];
        for(let i=-11;i<=11;i++){
          path.push([-.334+.097*j-.026*(Math.abs(i)%2),i*.177,.005]);
        }
        marking(m,skin,path,0xed99ea,.008);
      }
    }else if(s.reel){
      for(const d of sides)m.group(d*.29,.142,.013,d*1.371,()=>{
        cog(m,0,0,.039,.094,.019);
        cog(m,.114*d,.103,.003,.053,.293);
      },1,-.221);
      for(let i=0;i<6;i++)m.group(0,.202,0,i*tau/6,()=>{
        m.group(0,.006,.317,0,()=>cog(m,0,0,0,.083,.375*i),1,-.461);
      });
      gem(m,0,.369,.071,.083,red);
      bead(m,0,.392,-.013,.061,red);
    }else {
      for(let i=0;i<7;i++)m.group(0,.277,0,tau*i/7,()=>{
        m.curve([[0,.024,.012,.021,0x376023],[0,.088,.151,.078,0x5e7f24],
          [.012,.063,.24,.074,0x82a422],[.031,-.031,.348,.005,0xd8e35a]],8);
      });
      m.group(0,.312,-.011,0,()=>frill(m,sap,.351,12,-.279,7,true));
      m.group(0,.359,-.009,0,()=>frill(m,sap,.239,8,.076,3,true));
    }
  }
  if(s.roach||s.horn)for(const d of sides)m.group(.146*d,.121,-.027,0,()=>{
    m.ellipsoid(0,0,0,.178,.198,.397,s.horn?0x5d3169:0xbc6126,13,9);
    if(s.horn){
      for(let j=0;j<5;j++){
        const z=j*.123-.239;
        m.ellipsoid(d*.122,-.081,z,.098,.123,.096,0x45236e,8,6);
        m.ellipsoid(d*.134,-.062,z+.024,.091,.077,.081,0xae79cc,8,6);
        m.rod(d*.183,-.089,z-.022,d*.169,-.051,z+.069,.012,gold,5);
      }
      for(let i=0;i<5;i++){
        const z=-.219+.099*i;
        m.ellipsoid(.092*d,.116,z,.079,.089,.064,brass,9,6);
        m.ellipsoid(.118*d,.132,z,.066,.073,.044,gold,9,6);
      }
    }else{
      m.curve([[0,.059,.325,.014,0xd8792e],[0,.187,.097,.024,0xf49119],[0,.194,-.093,.021,0xf87c30],[0,.116,-.306,.011,gold]],6);
    }
  },1,-.214,-d*.413);
}
function cape(m,p,d){
  m.group(.118*d,.261,.128,-d*.246,()=>{
    const hi=(i,side)=>{
      const u=i/6,x=.441*u,y=-.311*u*u+.048*Math.sin(Math.PI*u),z=-.061*u+.132*side;
      return [x*d,y,z];
    };
    for(let i=0;i<6;i++){
      const c=i===4?red:cream,u=hi(i,-1),v=hi(i,1),w=hi(i+1,1),x=hi(i+1,-1);
      m.quad(u,v,w,x,c);m.quad(x,w,v,u,c);
      m.rod(...v,...w,.019,c,6);
    }
    m.curve([[0,0,.117,.028,cream],[.169*d,.021,.153,.049,cream],
      [.336*d,-.114,.182,.081,cream],[.454*d,-.286,.165,.026,red]],9);
    m.group(.34*d,-.108,.261,d*.541,()=>blossom(m,0,0,0,.062,red));
  },1,.322*p.prep+.083*p.beat,d*.024);
}
function princess(m,p,s,chip){
  const {c,k}=p;
  const face=s.queen?k:s.reel||s.glow?0xffb278:s.roach?0xe96624:c;
  if(s.spider){
    m.group(0,.004,-.024,0,()=>spiderFace(m,c,face,true,true),1.122);
    m.group(0,.162,.019,0,()=>coronet(m,s.reel?.169:.126,s.queen?0xad28b8:red));
    return;
  }
  m.ellipsoid(0,0,-.006,.224,.192,.206,c,14,10);
  m.ellipsoid(0,-.012,.081,.208,.166,.147,face,14,9);
  for(const d of sides){
    if(s.glow)m.ellipsoid(d*.104,.013,.191,.077,.073,.044,brass,10,7);
    gaze(m,.101*d,.013,.214,s.glow?.061:.046,s.horn||s.reel?1.221:s.roach?.773:s.glow?0:.331,s.horn?0xeead25:ink,.391);
    blush(m,.124*d,-.054,.195,.037,.514);
  }
  if(s.roach||s.glow){
    m.ellipsoid(0,-.056,.218,.056,.047,.027,ink,10,6);
    m.ellipsoid(0,-.071,.239,.046,.019,.011,0xff7381,8,5);
  }else frown(m,0,-.049,.222,.048);
  if(s.roach){
    m.group(0,.172,.019,0,()=>coronet(m,.126,red));
    m.frustum(0,.154,0,.168,.163,.032,cream,12);
    for(let j=0;j<12;j++)bead(m,.159*Math.sin(j*.5236),.173,.159*Math.cos(j*.5236),.024,snow);
  }
  if(s.glow)for(const d of sides){
    m.curve([[d*.056,.136,.112,.016,brass],[d*.126,.238,.139,.016,gold],[d*.223,.237,.164,.01,gold],
      [d*.243,.174,.213,.005,brass]],7);
    bead(m,d*.243,.17,.215,.021,gleam);
  }
  if(s.horn)gem(m,0,.106,.191,.042,gold);
}
export function carapace(m,p){
  const {key,c,k,drive,prep,beat}=p;
  const reel=key==='brass_widow',queen=key==='spider_queen';
  const s={spider:reel||queen,reel,queen,glow:key==='canopy_lantern',horn:key==='pinecone_knight',roach:key==='kopitiam_roach_queen'};
  const y=.331+.021*beat+.034*prep;
  footwork(m,p,s,y);
  m.group(0,y+.064,-.182-.106*prep+.036*drive,0,()=>{
    joint(m,p,0,.186,.202,.13,.176,chip=>sculpture(m,key+'/shell/'+c+'/'+chip,q=>armour(q,p,s,chip)));
    if(s.spider)joint(m,p,2,.237,.227,-.202,.146,chip=>{
      for(const d of sides){
        if(chip&&d>0)continue;
        const x=d*.26;
        if(s.reel){
          m.frustum(x,.181,-.186,.074,.071,.206,brass,11);
          for(let j=-2;j<=2;j++)m.frustum(x,.183+.041*j,-.186,Math.abs(j)===2?.091:.075,
            Math.abs(j)===2?.091:.075,.039,j%2?gleam:gold,11);
          m.group(x,.281,-.186,0,()=>cog(m,0,0,0,.061,p.t*2.113*d),1,-1.57);
        }else for(let i=0;i<3;i++){
          m.ellipsoid((.091+.044*i)*d,.368-.037*i,-.116-.044*i,.069,.078,.068,i%2?0xf4c0d1:cream,9,7);
        }
      }
    });
    if(s.glow)joint(m,p,2,.217,.104,.049,.114,chip=>{
      if(chip)return;
      for(const d of sides)m.group(d*.313,.121,.012,d*1.421,()=>{
        m.ellipsoid(0,0,.002,.106,.143,.071,0xffb012,12,8);
        m.ellipsoid(0,0,.019,.076,.081+.016*beat,.079,p.windup?0xff6929:gleam,10,7);
        for(const i of [-1,0,1])m.rod(i*.061,-.12,.062,i*.061,.122,.067,.007,gold,6);
      });
    });
    if(s.roach)for(const d of sides){
      cape(m,p,d);
      m.group(d*.313,.119,.036,d*1.227,()=>{
        m.ellipsoid(0,0,0,.224,.102,.077,cream,11,7);
        blossom(m,.024,0,.078,.069,red,gold);
      });
    }
  },1,.053*beat-.193*prep,.069*p.step);
  m.group(0,y+.074-.071*drive+.091*prep,.216+.211*drive,.124*p.step,()=>{
    sculpture(m,key+'/eyes/'+c,q=>princess(q,p,s));
    joint(m,p,1,0,-.116,.212,.116,chip=>{
      for(const d of sides){
        const X=s.spider?.132:.116,x=chip?.111:(X-.079*drive);
        m.curve([[d*X,-.062,.14,.042,c],[d*(X+.033),-.121,.199,.036,k],
          [d*(X+.016),-.174,.219,.024,s.spider?cream:gold],[d*x,chip?-.173:-.209,.257,.002,cream]],8);
      }
    });
    if(s.roach||s.horn)joint(m,p,2,0,.267,.097,.109,chip=>{
      if(s.horn) {
        m.sweep([[0,.104,.097,.064,brass],[0,chip?.189:.313,.091,.031,gold]],7);
        if(!chip)for(const d of sides)m.curve([[0,.276,.089,.039,gold],[d*.076,.341,.077,.026,gold],
          [d*.151,.373,.109,.003,gleam]],7);
      }else if(!chip)for(const d of sides){
        m.curve([[.081*d,.091,.053,.013,brass],[.121*d,.284,.066,.012,brass],
          [.249*d,.381,.114,.011,brass],[.41*d,.259,.209,.008,brass],[.449*d,.136+.061*beat,.279,.002,ink]],7);
      }
    });
  },1,.304*drive-.171*prep);
}
