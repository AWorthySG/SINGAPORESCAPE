import {surface,finish,bristle} from '../../preview-3d/surfaces.js';
import {wingCase} from './silkDen.js';
import {lairShell} from './shoreline.js';
import {jointedLeg,spiderFace} from '../creatures/arachnids.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {whorl} from '../creatures/foliage.js';
import {contour,marking,plate,rosette} from '../creatures/contour.js';
import {joint,bead,gem,loop,shade,blossom,sides,gold,brass,gleam,red,cream} from './forms.js';
import {sculpture,coronet,gaze,blush,frown,ink,snow,tau} from './finish.js';
import {frill} from '../../preview-3d/models/groves/foliage.js';
const sap=[0x164730,0x3a7b37,0x628e31,0x98c82f,0xeadd3f];
function cog(m,x,y,z,r,angle){
  if(m.coarse){
    m.group(x,y,z,0,()=>{
      m.frustum(0,0,0,r,r,.028,brass,10);
      m.frustum(0,.012,0,r*.71,r*.702,.012,gold,8);
      m.frustum(0,.023,0,r*.29,r*.317,.029,ink,6);
      for(let j=0;j<8;j++)m.group(0,0,0,j*.7854,()=>{
        m.box(0,0,r,.31*r,.028,.307*r,gold);
      });
    },1,1.571,angle);
    return;
  }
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
      const raised=kneeY+(s.queen?.054-.094*Math.abs(j):.076);
      const knee=[x,raised,z+(s.queen&&lead?.056*drive:0)];
      const ankle=[x*1.318,.127+footY*.712,z*1.43+(s.queen&&lead?.127*drive:0)];
      const toe=[x*(s.queen?1.545:1.468),footY,footZ];
      const leg=()=>jointedLeg(m,d,[.113*d,y-.022,.031+z*.338],knee,ankle,toe,tint,s.queen?.066:.057,high,s.queen);
      if(s.queen)surface(m,finish.fur,leg);
      else leg();
      if(s.queen&&!p.arm){
        // A chitin kneecap covers the bend. Two silk-coloured bands
        // follow the tibia through the forward reach of the bite.
        const at=(t,r,col)=>[...knee.map((k,i)=>k+(ankle[i]-k)*t),r,col];
        surface(m,finish.horn,()=>{
          m.sweep([at(.006,.042,0x582655),at(.126,.069,0x864087),at(.192,.065,0xffe5db),
            at(.281,.063,0xffbcba),at(.294,.053,0x753069)],8,true);
          vaneTip(m,[x,raised-.067,knee[2]],[x+d*.05,raised+.006,knee[2]-.021],
            [x+d*.078,raised+.036,knee[2]-.079],[d*.009,.016,.039],high,0x7d347a,[d,.21,0]);
          if(m.coarse)return;
          m.sweep([at(.581,.058,0x953a8e),at(.626,.055,0xffe6d2),at(.676,.047,0xca76b8)],7,true);
        });
      }
      if(s.reel){
        const hinge=[x*1.318,.127+footY*.712,z*1.43];
        m.group(x,raised,z,d*1.418,()=>{
          m.group(0,0,0,0,()=>{
            m.frustum(0,0,0,.071,.071,.066,brass,10);
            m.frustum(0,.038,0,.044,.044,.031,gold,8);
            m.frustum(0,.056,0,.024,.024,.013,ink,6);
          },1,1.57);
          gem(m,0,0,.063,.018,red);
        });
        const piston=(f,r,col)=>[x+(hinge[0]-x)*f+d*.027,raised+(hinge[1]-raised)*f,z+(hinge[2]-z)*f+.029,r,col];
        m.sweep([piston(.087,.021,brass),piston(.146,.024,gold),piston(.53,.022,brass),
          piston(.538,.011,gleam),piston(.921,.011,gold)],6);
      }
      continue;
    }
    const a=[x*1.273,kneeY*.594,z*1.286];
    jointedLeg(m,d,[.159*d,y-.031,z*.394],[x,kneeY,z],a,[x*1.377,footY,footZ],
      tint,s.horn?.073:s.roach?.051:.064,high);
    if(s.horn){
      for(let j=0;j<3;j++){
        const h=.016*j;
        m.curve([[x+d*h,kneeY-h*.898,z-h,.028,c],[x+d*(h+.069),kneeY+.061-h,z-.024,.031,k],
          [x+d*(h+.102),kneeY+.093-h,z-.086,.001,gold]],6);
      }
    }else if(s.roach){
      for(let j=0;j<3;j++){
        const u=.224*j;
        m.sweep([[x*(1.085+.27*u),kneeY*(.864-.406*u),z*(1.083+.199*u),.011,brass],
          [x*(1.208+.27*u),kneeY*(.864-.446*u),z*(1.224+.199*u),.002,high]],5);
      }
    }
    if(s.glow) {
      m.ellipsoid(...a,.057,.046,.054,gold,9,5);
      gem(m,x,kneeY,z+.047,.04,s.reel?red:gleam);
    }
  }
}
// Project a radial web onto the shell, from its high point to the
// flanks. A small inward bow separates the spokes from the silk rings.
function silk(m,skin){
  const n=10;
  const thread=(a,r,offset=0)=>{
    const z=-.073+.363*r*Math.cos(a),angle=r*1.923*Math.sin(a);
    return skin(z,angle,.009+offset).slice(0,3);
  };
  const count=m.coarse?2:4,parts=m.coarse?3:5,steps=m.coarse?6:11;
  surface(m,bristle,()=>{
    for(let i=0;i<n;i++){
      const theta=tau*i/n;
      m.sweep(Array.from({length:steps+1},(_,k)=>[...thread(theta,k/steps),
        .0076-.004*k/steps,k<6?0xffdfcf:0xffc1e7]),5);
    }
    for(let ring=1;ring<=count;ring++){
      const rows=[];
      for(let k=0;k<=n*parts;k++){
        const u=k/parts;
        const a=u*tau/n,r=ring/count*(1-.153*Math.sin(Math.PI*(u%1)));
        const point=thread(a,r,.002);
        rows.push([...point,.0046,ring%2?0xfff5ec:0xffc3de]);
        if(!m.coarse&&k%(2*parts)===0&&k<n*parts)bead(m,...point,.009,cream);
      }
      m.sweep(rows,4);
    }
  });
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
    const w=s.glow?.33:s.horn?.35:.298;
    skin=contour(m,[[-.509,0,.049,.049],[-.43,w*.347,-.071,.187],
      [-.35,w*.739,-.109,.293,.066],[-.191,w*.973,-.182,s.horn?.298:.364,.119],
      [-.043,w,-.208,s.roach?.229:.379,.066],[.089,w*.951,-.183,.317,.085],
      [.194,w*.841,-.143,.216,.018],[.264,w*.579,-.134,.121],[.351,0,.03,.03]],
      chip?c:base,{n:20,belly:shade(c,.614),back:s.glow?0xffdf35:c});
    if(chip)return;
  }
  if(s.spider||s.glow){
    const rim=s.reel?gold:s.queen?0xf1b7ef:brass;
    if(s.queen)silk(m,skin);
    else if(s.spider)for(const d of sides)for(let j=0;j<6;j++){
      const angle=(j+.181)*.354*d;
      marking(m,skin,[[-.4,angle*.791,.002],[-.236,angle,.007],[.04,angle,.006],
        [.218,angle*.956,.006],[.309,angle*.881,.001]],rim);
    }
    else for(let j=-6;j<=6;j++){
      const row=[];
      for(let i=0;i<=12;i++){
        const z=-.438+i*.061;
        row.push([...skin(z,.417*j,.006).slice(0,3),.011,rim]);
      }
      m.sweep(row,6);
    }
    if(s.queen){
      for(const d of sides)for(let i=0;i<4;i++){
        const z=.099-i*.116;
        const [x,y,h]=skin(z,1.429*d);
        vaneTip(m,[x*.91,y,h],[x+d*.079,y+.061,h-.044],
          [x+d*.108,y+.124,h-.147],[.018*d,.042,.038],0xdfa7ef,0x682065,[d,0,0]);
      }
    }else if(s.reel){
      for(const d of sides)for(let j=0;j<7;j++){
        const z=-.321+j*.071;
        const p=skin(z,d*(j%2?.898:.51));
        bead(m,p[0],p[1],p[2],.014,gleam);
      }
      for(let i=0;i<6;i++)m.group(0,.202,0,i*tau/6,()=>{
        m.group(0,.006,.317,0,()=>cog(m,0,0,0,.083,.375*i),1,-.461);
      });
      gem(m,0,.369,.071,.083,red);
      bead(m,0,.392,-.013,.061,red);
    }else {
      m.group(0,.327,-.083,0,()=>whorl(m,9,.444,.123,0x53913a,-.09,.247,0,true));
      for(const d of sides)for(let j=0;j<4;j++)
        rosette(m,skin,-.261+.112*j,d*1.107,.041,.194,brass,gleam);
      m.group(0,.359,-.009,0,()=>frill(m,sap,.239,8,.076,3,true));
    }
  }
  if(s.horn)for(const d of sides)for(let i=0;i<4;i++){
    for(let j=0;j<6;j++){
      const z=-.327+.1*j+.031*(i%2),angle=d*(.271+i*.518);
      const edge=i<2?gold:0x9959cb;
      plate(m,skin,z,angle,.099,.352,i?i%2?0x582c8a:0x6b328f:0x8d6126,.051);
      if(!m.coarse){
        const arc=[];
        for(let k=-3;k<=3;k++)arc.push([...skin(z-.012-.013*Math.abs(k),
          angle+k*.081,.043-.002*Math.abs(k)).slice(0,3),.008,edge]);
        m.sweep(arc,5);
      }
    }
  }
  if(s.roach)for(const d of sides){
    const cover=vane(m,[
      [[d*.061,.161,.214],[d*.151,.14,.18]],[[d*.011,.304,.117],[d*.29,.133,.079]],
      [[d*.016,.331,-.051],[d*.358,.096,-.108]],[[d*.028,.326,-.236],[d*.319,.058,-.329]],
      [[d*.066,.279,-.344],[d*.228,.056,-.447]],[[d*.158,.114,-.541],[d*.164,.096,-.546]]
    ],0xc6732b,0x742a13,{camber:.146,axis:[d*.69,.724,0]});
    for(let j=0;j<4;j++)m.curve([0,.178,.412,.647,.871,1].map(u=>[
      ...cover(u,.078+j*.269,.007),j===0?.01:.005,0xffad56]),6);
  }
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
    if(s.reel)m.group(0,.162,.019,0,()=>coronet(m,.187,red));
    if(s.queen)for(const d of sides)m.curve([[d*.043,.046,.172,.012,0xf6bbe8],
      [d*.117,.089,.153,.019,k],[d*.166,.146,.063,.018,cream],[d*.175,.17,.022,.004,k]],6);
    return;
  }
  contour(m,[[-.207,0,0,0],[-.114,.138,-.107,.142],[-.024,.211,-.161,.182],
    [.062,.228,-.148,.171,.156,face],[.107,.192,-.124,.139,.151,face],
    [.179,.145,-.096,.098,.039,face],[.219,.1,-.082,.051,-.073,face],[.239,0,-.01,-.01]],
    c,{n:16,belly:shade(face,.719)});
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
    lairShell(m,p,s);
    wingCase(m,p,s);
    joint(m,p,0,.186,.202,.13,.176,chip=>sculpture(m,key+'/shell/'+c+'/'+chip,q=>armour(q,p,s,chip)));
    if(s.reel&&!p.arm)for(const d of sides)m.group(d*.298,.131,.013,d*1.371,()=>{
      const turn=p.t*(p.rage?2.084:1.166)+p.swing*.417;
      cog(m,0,0,.048,.103,d*turn);
      cog(m,.115*d,.121,.022,.062,-d*turn*1.672+.191);
      cog(m,.071*d,-.139,.017,.047,-d*turn*2.189-.261);
    },1,-.221);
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
          m.group((.108+.044*i)*d,.349-.034*i,-.108-.047*i,-d*.36,()=>{
            const c=i%2?0xecacdb:0xd8cefb;
            m.lathe([[-.089,0,0,c],[-.057,.039,.04,c],[.011,.055,.057,cream],
              [.063,.038,.037,c],[.115,0,0,cream]],9,true,true);
            if(!m.coarse)for(const v of sides)m.sweep([[-v*.023,-.056,.022,.002,cream],
              [-v*.045,-.011,.045,.005,cream],[v*.027,.054,.039,.002,cream]],5);
          },1,-.34,d*.28);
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
        vaneTip(m,[-.221,.089,.011],[0,.007,.064],[.221,-.147,.058],
          [.059,.119,.011],cream,red);
        blossom(m,.024,0,.11,.081,red,gold);
      });
    }
  },1,.053*beat-.193*prep,.069*p.step);
  m.group(0,y+.074-.071*drive+.091*prep,.216+.211*drive,.124*p.step,()=>{
    sculpture(m,key+'/eyes/'+c,q=>princess(q,p,s));
    if(s.queen&&!p.arm)m.group(0,.176,.018,0,()=>{
      sculpture(m,'spider/diadem',q=>coronet(q,.132,0xe72451));
    },1,.169,-.13);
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
