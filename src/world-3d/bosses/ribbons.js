import {scroll} from './brush.js';
import {joint,bead,badge,shade,cream,pink,ice,teal,sides,gleam,gold,amethyst} from './forms.js';
import {ink,frown,gaze,blush,tuft,sculpture} from './finish.js';
import {fin,fangs} from './fins.js';
import {plume} from './flight.js';
const blue=0x4e7fd7,violet=0xa348d1;

function skyRay(m,p){
  const {beat,drive,c,k,t,prep}=p;
  const f=.32*Math.sin(t*4.261)+.422+.316*prep;
  for(const d of sides)for(let i=0;i<3;i++)
    scroll(m,d*(.182+.109*i),.732+beat*.046-.029*i,-.091+.182*drive,d,.829,0x772b9c,0xfb9de7,d*.17);
  m.group(0,.651+beat*.048,.26*drive-.091*prep,.106*beat,()=>{
    joint(m,p,0,0,.112,.047,.212,chip=>{
      m.ellipsoid(0,0,0,.289,.164,.351,c,13,8);
      for(let j=-2;j<=2;j++){
        const d=j*.106,h=.113-j*j*.021;
        m.ellipsoid(d,h,-.096,.134,.124,.178,j%2?k:c,11,7);
        if(!chip)m.ellipsoid(d*.919,h+.062,.033,.094,.088,.101,0x9243b2,10,6);
      }
      if(!chip)for(let j=-1;j<=1;j++)m.curve([[j*.139,.093,.144,.071,0x62278e],[j*.17,.18,.073,.059,0x953dbb],
        [j*.192,.213,-.066,.042,amethyst],[j*.189,.183,-.136,.024,pink],[j*.168,.147,-.091,.008,pink]],8);
    });
    for(const d of sides)gaze(m,d*.092,.034,.322,.042,1.158,0xfc8426,.389);
    frown(m,0,-.043,.347,.055);
    for(const d of sides) {
      m.group(d*.083,-.025,.043,-d*.214,()=>{
        const wing=chip=>{
          const len=chip?.311:.588;
          const rays=[];
          for(let i=0;i<=10;i++){
            const a=i*.201;
            rays.push([[.071*d,.047,.106-.028*i],
              [d*len*(.363+.691*Math.cos(a*.656)),.048+.174*Math.cos(a)+.046*(i%2),.153-.071*i]]);
          }
          fin(m,rays,0x1c809d,chip?ink:gold,.015,ice);
          m.curve([[0,.021,.239,.034,k],[d*len*.396,.116,.18,.044,0x8c3c9c],
            [d*len*.776,.236,.165,.026,pink],[d*len*1.065,.224,.154,.006,gold]],8);
          if(!chip)for(let j=0;j<3;j++) {
            const x=d*(.254+.088*j),y=.136+.054*j;
            m.ellipsoid(x,y,.148-.011*j,.02,.032,.012,ice,7,5);
          }
        };
        if(d<0)joint(m,p,2,-.392,.199,.064,.184,wing);
        else wing(false);
      },1,.498,d*(f-.429*drive));
    }
    joint(m,p,1,-.174,-.282,-.226,.17,chip=>{
      const path=[[0,0,-.129,.126,c],[-.177,-.115,-.231,.113,c],[-.184,-.244,-.183,.104,k],
        [.021,-.328,-.073,.091,c],[.183,-.286,.021,.074,k]];
      if(!chip)path.push([.222,-.194,.126,.056,0x9e52bd],[.106,-.172,.19,.032,amethyst],[.086,-.264,.158,.002,pink]);
      m.curve(path,10);
      if(!chip){
        const rows=path.slice(1,-1).map(([x,y,z],i)=>[x+.053*(i%2),y-.013,z+.104,.011,i%2?gold:gleam]);
        m.sweep(rows,6);
      }
    });
  },1,.226*drive,.093*beat);
}
function streamer(m,p,voided,oar,chip){
  const {c,k,accent,beat}=p;
  const rim=oar?0xff656e:voided?0xfc8ded:0xd482fc;
  const span=chip?.113:.339;
  for(const d of sides){
    const rays=[];
    for(let j=0;j<=8;j++){
      const u=j/8,h=.036+.268*Math.sin(3.07*u)*(j%2?.79:1);
      const Z=.092-.288*u,X=d*(.103-.019*u);
      rays.push([[X,.064,Z],[X+d*(.043+Math.sin(2.82*u)*.432)*span,h*span*2.449+.054,Z-u*span*1.263]]);
    }
    fin(m,rays,accent,rim,.012,voided?0x6d289e:oar?0xc92335:0x8d348b);
    if(!chip)for(let i=0;i<(m.coarse?2:5);i++){
      const x=d*(.063+.031*i),a=.041+.102*i;
      plume(m,x,.078-i*.016,.023,.052,.417-i*.02,voided?0x572895:accent,-d*a,-1.024-i*.103,rim,.212);
    }
    if(voided&&!chip){
      m.curve([[.091*d,.087,-.017,.019,accent],[.148*d,.236,-.183,.026,accent],[.177*d,.21,-.311,.014,rim],
        [.211*d,.256,-.409,.003,pink]],6);
    }
  }
}
function ribbonFace(m,p,voided,oar,big){
  const {c,k,accent,drive,beat}=p;
  const front=big?.276:.257;
  sculpture(m,'ribbon/'+p.key+'/'+c,q=>{
    q.ellipsoid(0,.006,0,big?.239:.186,.159,.269,c,13,9);
    q.ellipsoid(0,-.066,.028,big?.224:.167,.114,.242,k,12,8);
    for(const d of sides){
      const x=big?.144:.116;
      gaze(q,d*x,.056,.177,.044,1.29,voided?0x3b123e:ink,.698);
      blush(q,d*(x+.03),-.006,.133,.044,.937);
      q.curve([[d*.039,.066,.21,.012,c],[d*x,.106,.152,.036,shade(c,1.268)],
        [d*(x+.027),.136,.029,.022,accent],[d*(x+.053),.176,-.074,.002,accent]],7);
      if(voided)for(let i=0;i<3;i++)bead(q,(x+.052)*d,i*.021,-.016-i*.053,.01,pink);
    }
  });
  const jaw=chip=>{
    if(voided){
      m.group(0,big?-.026:-.013,.213,0,()=>fangs(m,p,big?.263:.151,chip,big?cream:accent,big),big?1.044:1,big?-.236:0);
      if(!big&&!chip)for(const d of sides) {
        const h=.061+.074*beat;
        m.curve([[.114*d,-.056,.244,.022,accent],[.269*d,-.02,.289,.013,pink],
          [.304*d,h,.266,.008,pink],[.273*d,h+.039,.196,.001,ice]],6);
      }
    }else{
      frown(m,0,-.016,.262,.07);
      if(!chip)for(const d of sides){
        const h=.102*beat-.072*drive;
        m.curve([[d*.062,-.023,front,.015,ink],[d*.131,-.107,.341,.014,oar?gold:amethyst],
          [d*.142,-.223,.306,.012,oar?gold:0xc778e2],[d*.262,h-.319,.197,.008,oar?gold:amethyst],
          [d*.301,h-.273,.049,.001,cream]],7);
      }
    }
  };
  if(oar)jaw(false);
  else joint(m,p,1,0,-.036,front,big?.188:.114,jaw);
}

export function ribbon(m,p) {
  if(p.key==='monsoon_weaver')return skyRay(m,p);
  const {c,k,t,beat,drive,accent,prep}=p;
  const big=p.key==='void_jaws',oar=p.key==='abyssal_oarfish',voided=big||p.key==='void_eel_leviathan';
  const x=.202+.087*beat,y=.824-.233*drive+.039*prep,z=.148+.368*drive-.138*prep;
  const flow=Math.sin(t*3.137)*.079;
  const path=[[-.393+flow,.196,-.306,.026,k],[-.171,.119,-.29,.059,c],
    [.166+flow,.129,-.151,.083,c],[.273+flow,.231,-.031,.103,c],[.179,.346,.048,.114,c],
    [-.062,.412,.044,.119,c],[-.238,.506,.006,.128,c],[-.251-flow,.694-.091*drive,-.053,.132,c],
    [-.116,.819-.166*drive,.018,.141,c],[x,y,z,.14,c]];
  joint(m,p,0,-.244,.592,.066,.149,chip=>{
    m.curve(path,12);
    const underside=path.map(([x,y,z,r])=>[x,y-r*.237,z+r*.416,r*.679,voided?shade(k,.847):k]);
    m.curve(underside,10);
    if(chip)return;
    for(let i=1;i<path.length-1;i++){
      const [x,y,z,r]=path[i];
      if(voided) {
        badge(m,x,y-.022,z+r*1.096,.031,i%2?pink:gold,4);
        if(!m.coarse)for(let j=0;j<3;j++)bead(m,x+(j-1)*.043,y+r*.54,z+r*.847,.009,j%2?cream:ice);
      } else {
        m.group(x,y,z,0,()=>{
          for(let j=-2;j<=2;j++){
            const a=j*.583;
            m.ellipsoid(r*.954*Math.sin(a),.011,r*.985*Math.cos(a),r*.314,r*.296,.018,
              j%2?k:shade(c,1.127),8,6);
          }
        },1,0,i*.557);
      }
    }
  });
  const end=chip=>{
    if(!chip)for(const d of sides){
      const dye=voided?0x852fa2:oar?0x654baf:0xbe73dc;
      m.curve([[path[0][0]+.114,.147,-.286,.046,k],[path[0][0]-.014,.18,-.303,.066,dye],
        [path[0][0]-.123,.15+.112*d,-.273,.045,dye],
        [path[0][0]-.223,.139+.112*d+.038*beat,-.33,.008,voided?pink:ice]],8);
      plume(m,path[0][0],.213,-.318,.067,.254,d<0?accent:k,-d*.556,-1.097,accent);
      if(voided)bead(m,path[0][0]+d*.086,.31,-.432,.034,pink);
    }
  };
  if(oar)joint(m,p,1,path[0][0],.209,-.383,.121,end);
  else end(false);
  joint(m,p,2,-.26,.856,.008,.157,chip=>{
    const shapes=path.slice(1,9).map(([x,y,z,r],i)=>{
      const [u,v]=path[i],[a,b]=path[i+2],ang=Math.atan2(b-v,a-u);
      const off=r*(chip?.911:(i%2?1.828:2.287));
      return [[x,y,z],[x-Math.sin(ang)*off,y+Math.cos(ang)*off,z-.102]];
    });
    const rays=[];
    for(let i=0;i<shapes.length;i++){
      rays.push(shapes[i]);
      if(i===shapes.length-1)continue;
      const a=shapes[Math.max(0,i-1)],b=shapes[i],u=shapes[i+1],v=shapes[Math.min(i+2,shapes.length-1)];
      rays.push(b.map((arr,j)=>arr.map((val,l)=>(9*(val+u[j][l])-a[j][l]-v[j][l])/16)));
    }
    if(!chip)for(let i=3;i<9;i++){
      const [a,b,h,r]=path[i],dir=i>6?1:-1;
      const hue=oar?0xc93859:voided?0x8735be:0xb85aca;
      const flare=big?.337:oar?.189:.213;
      m.curve([[a,b,h-.071,.053,hue],[a-.098,b+.059*dir,h-.133,.065,hue],
        [a-.174,b+dir*(flare-.081),h-.127,.044,oar?0xff7473:voided?accent:0xffb2fb],
        [a-.268,b+dir*flare,h-.19,.003,oar?0xe24063:voided?pink:cream]],8);
    }
    fin(m,rays,voided?0x532791:oar?0xc1284b:0xad4cc4,voided?pink:oar?0x832056:0xe4b6ff,.012,voided?accent:oar?0xff8155:k);
    m.group(x,y,z,.816-.619*drive,()=>streamer(m,p,voided,oar,chip),1,.328*drive-.104);
  });
  m.group(x,y,z,.816-.619*drive,()=>ribbonFace(m,p,voided,oar,big),1,.328*drive-.104);
}
