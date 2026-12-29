import {contour,marking,rosette} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import { eye, pearl, gold, dark, sides, shade } from './shapes.js';
import { badge } from '../../preview-3d/models/figure.js';

export {shoal} from './estuaries.js';

export function ray(m,p) {
  const {t,hit,key}=p,{fan=1,rays=3,reach=1}=p.form||{};
  const glass=key==='stormglass_ray',jetty=key==='id_sekupang_ray';
  const c=jetty?p.c:glass?0x299eb7:0xeeb26e,spots=jetty?p.k:glass?0x9bfcff:0xb16a36;
  m.group(0,.463+.052*Math.sin(4*t),hit*.177,0,()=>{
    const tail=.157*Math.sin(t*6);
    const skin=contour(m,[[-.453,0,0,0],[-.348,.106,-.036,.054],[-.182,.177,-.069,.094],
      [.047,.23,-.097,.154],[.161,.194,-.099,.139],[.289,.143,-.057,.107],
      [.375,.062,-.019,.059],[.423,0,.031,.031]],c,{belly:pearl,back:shade(c,1.133),side:shade(c,.871)});
    for(const d of sides){
      const rows=[];
      for(let i=0;i<=10;i++){
        const u=i/10,x=d*(.031+.681*u*(.746+.254*fan));
        const y=.024+.051*Math.sin(u*Math.PI)+.239*u**1.7*Math.sin(5*t-2.27*u);
        const front=.389*(1-u)+.024*Math.sin(u*3.1416);
        const aft=(glass?-.352:-.389)*(1-u)+.042*Math.sin(u*Math.PI*2);
        const z=u*(glass?-.123:-.053)+tail*.37*u;
        rows.push([[x,y-.036*(1-u),aft+z],[x,y,front+z+.009]]);
      }
      const wing=vane(m,rows,c,shade(c,.622),{axis:[0,1,0],camber:.073,vein:shade(c,1.213),band:.089});
      const lines=m.coarse?2:2+rays;
      for(let j=0;j<lines;j++){
        const u=.267+.444*j/lines;
        m.sweep([[...wing(u,.906,.006),.002,spots],[...wing(u+.072,.473,.005),.005],
          [...wing(u+.057,.057,.003),.001]],4);
      }
      for(let j=0;j<5;j++){
        const u=.251+.106*j;
        const [x,y,z]=wing(u,.413+.236*(j%2),.006);
        m.ellipsoid(x,y,z,.041-.003*j,.012,.044-.004*j,spots,8,4);
      }
      m.group(...skin(.219,.738*d,.001).slice(0,3),d*.36,()=>{
        m.ellipsoid(0,0,-.019,.051,.043,.062,shade(c,.829),10,5);
        eye(m,0,.007,.029,.033,false,0x68654f);
      },1,-.57);
      for(let i=0;i<4;i++){
        const z=.126-.059*i;
        marking(m,skin,[[z,1.641*d,.002],[z-.031,d*2.148,.009],[z,d*2.418,.001]],shade(c,.493));
      }
      const tip=wing(1,.5);
      if(jetty)m.curve([[...tip,.018,c],[d*.765,tip[1]+.087,-.14,.027,c],[d*.712,tip[1]+.139,-.25,.004,spots]],6);
      if(glass)vaneTip(m,wing(.744,.156),tip,[tip[0]*1.109,tip[1]+.14,tip[2]-.109],[0,.048,.085],spots,c);
    }
    m.curve([[-.058,.017,.354,.009,dark],[0,.001,.391,.012],[.058,.017,.354,.009]],6);
    m.curve([[0,.007,-.329,.054,c],[tail*.47,.045,-.539,.031],
      [tail,.178+hit*.156,-.703*reach,.022,spots],[tail*1.32,.332,-.668+hit*.139,.012],
      [tail*.961,.359,-.489+hit*.371,.001,dark]],7);
    if(glass)rosette(m,skin,.023,0,.126,.317,0x285482,pearl);
  },1,.302-.263*hit);
}
export function ribbon(m,p){
  const {t,hit,key}=p,{reach=1,fan=1,rays=3,mane=1}=p.form||{};
  const pony=key==='spotted_seahorse',eel=key==='void_eel';
  const c=pony?0xfaba38:eel?0x602693:0x9ab9d5;
  const k=shade(c,1.361),crest=pony?0xd66916:eel?0xb758f7:0xd63932;
  const a=.113*Math.sin(3.801*t),x=pony?.021:.089+a;
  const y=.873+.036*Math.sin(4*t)-.212*hit,z=.112+.469*hit;
  const radius=pony?.092:eel?.109:.075;
  const rows=[[.053,0,0,c,.012,0,.029],[.121,radius*.639,radius,c,.014,0,.112],
    [.229,radius*.948,radius,k,.007,0,.119+a*.396],
    [.384,radius*(pony?1.37:1),radius*1.373,c,.011,0,-.014],
    [.514-hit*.127,radius*(pony?1.473:1),radius*1.392,c,.039,0,-.147-a*.326],
    [.669-hit*.19,radius*.923,radius*1.16,k,z*.526,0,-.153-a*.303],
    [y-.089,radius*.88,radius,c,z*.89,0,x-.064],
    [y+.018,radius,radius*.891,c,z,0,x],[y+.059,0,0,k,z,0,x]];
  // Interpolate the spine continuously between the moving controls.
  // In particular, avoid a kink where the neck comes out of the S bend.
  const loft=[];
  for(let i=0;i<rows.length-1;i++){
    const a=rows[Math.max(0,i-1)],b=rows[i],v=rows[i+1],f=rows[Math.min(rows.length-1,i+2)];
    const count=m.coarse?2:4;
    for(let j=0;j<count;j++){
      const u=j/count;
      loft.push(b.map((n,k)=>k===3?n:k===0?n+u*(v[k]-n):
        n+.5*u*(v[k]-a[k]+u*(2*a[k]-5*n+4*v[k]-f[k]+u*(3*n-a[k]-3*v[k]+f[k])))));
    }
  }
  loft.push(rows.at(-1));
  m.lathe(loft,14,true,true);
  const tail=[[.114,.215,.028,.071,c],[.126,.123,.022,.059,k],
    [.025,.073,.038,.051,c],[-.161,.083,.019,.042,c],[-.305,.146,-.014,.037,k],
    [-.36,.244,-.053,.029,c]];
  if(pony)tail.push([-.286,.301,-.076,.026,c],[-.209,.257,-.052,.018,k],[-.239,.201,-.031,.003,crest]);
  else tail.push([-.374+a,.357,-.153,.017,c],[-.421+a,.404,-.174,.003,k]);
  m.curve(tail,9);
  if(!pony)for(const d of sides)vaneTip(m,tail[5].slice(0,3),[-.414+a,.361,-.162],
    [-.454+a+.091*d,.432+.063*d,-.242],[.044*d,.016,.019],crest,k);
  const flange=[];
  for(let i=1;i<rows.length-2;i++){
    const [b,w,h,,q,,l]=rows[i];
    const steps=m.coarse?2:4;
    for(let j=0;j<steps;j++){
      const u=j/steps,v=j/steps+i;
      const sample=loft[i*steps+j];
      const control=k=>sample[k];
      const x=control(6)-control(1)*.769,z=control(4)-control(2)*.427;
      const spread=(.041+.081*Math.sin(Math.PI*(v-1)/6))*fan*(pony?.723:1);
      flange.push([[x,control(0),z],[x-spread,control(0)-.027+.026*Math.cos(v*6.283),z-spread*.656]]);
    }
    for(const d of sides){
      if(pony){
        m.sweep([[l+w*d*.763,b,q,.029,crest],[l+w*d*1.359,b+.053,q-.021,.001,k]],6,true);
        for(let j=-1;j<=1;j++)m.ellipsoid(l+w*(.626+.209*j)*d,b,q+h*(.722-.161*j),
          .012,.019,.014,j===0?0x67351e:k,7,4);
      }else{
        m.sweep([[l+w*d*.543,b,q+h*.747,.013,crest],
          [l+w*d*.211,b+.024,q+h,.006],[l,b,q+h,.001,k]],5);
        if(eel&&!m.coarse)badge(m,l,b,q+h,.033,0xfbdaff,4);
      }
    }
  }
  const fin=vane(m,flange,crest,shade(crest,.543),{vein:shade(crest,1.328)});
  if(!m.coarse)for(let i=1;i<flange.length;i+=2){
    const u=i/(flange.length-1);
    m.sweep([[...fin(u,0,.004),.007,k],[...fin(u,.89,.004),.002,crest]],4,true);
  }
  m.group(x,y,z,.101*a,()=>{
    if(pony&&p.form?.sections)for(let j=0;j<rays;j++){
      const a=j*6.283/rays,x=.122*Math.sin(a),z=.106*Math.cos(a);
      m.curve([[.476*x,.078,.544*z,.021,c],[x,.142,z,.018,crest],
        [x*fan,.144+.092*mane+.049*Math.sin(3.83*j),z-.077,.006,k]],6);
      if(p.form.habitat)m.ellipsoid(x*fan,.144+.092*mane+.049*Math.sin(3.83*j),z-.077,.019,.021,.019,crest,7,4);
    }
    const skin=contour(m,[[-.141,0,.009,.009],[-.069,.103,-.081,.113],
      [0,.156,-.101,.169,.104],[.084,.161,-.084,.149,.141],[.166,.132,-.033,.117,.158],
      [.217,.103,-.017,.069],[pony?.237:.29,0,.006,.006]],c,{belly:k,side:shade(c,.849),n:16});
    for(const d of sides){
      const spot=skin(.134,d*1.323);
      m.group(...spot.slice(0,3),d*.744,()=>{
        m.ellipsoid(0,0,-.001,.046,.052,.031,shade(crest,.644),9,6);
        eye(m,0,.001,.013,.037,eel,pony?0x945422:eel?0xd173c4:0x395075,d);
      });
      marking(m,skin,[[.007,d*.948,.004],[.014,d*1.683,.012],[.043,d*2.563,.002]],crest);
      if(!pony){
        for(let i=0;i<Math.min(4,rays);i++){
          const yy=.117+(.149+(.033*i))*fan;
          m.curve([[d*.062,.123,.103-.034*i,.019,crest],[d*.101,yy*.823,.043-.071*i,.016],
            [d*(.153+.039*i),yy+a*.284,-.137*reach-.077*i,.005,k],
            [d*(.189+.036*i),yy-.066,-.21*reach-.063*i,.001,crest]],6);
        }
        const y=-.058-.031*hit;
        m.sweep([[.059*d,-.039,.064,.041,dark],[.078*d,y,.192,.037,dark],[.024*d,y+.007,.243,.018]],7);
        if(eel)for(let i=0;i<3;i++)m.sweep([[d*(.1-.021*i),-.016,.144+.027*i,.02,pearl],
          [d*(.088-.019*i),y-.043,.166+.028*i,.001,k]],6,true);
      }else{
        for(let i=0;i<3;i++)m.sweep([[d*.056,.127,.081-.046*i,.038,crest],
          [d*(.073+.032*i),.169,.048-.061*i,.026,c],[d*.119,.249*mane,-.03-.061*i,.001,gold]],6,true);
      }
    }
    if(pony){
      m.sweep([[0,.016,.147,.064,c],[0,.009,.243,.046,k],[0,-.022,.337,.041,c],
        [0,-.026,.381,.058,crest],[0,-.026,.389,.047,k],[0,-.026,.394,.028,dark],[0,-.026,.395,.001]],10,true);
    }else{
      m.group(0,-.069,.026,0,()=>{
        contour(m,[[-.065,0,0,0],[.037,.097,-.035,.031],[.142,.104,-.036,.014],
          [.22,.064,-.013,.037],[.252,0,.025,.025]],k,{n:10,back:crest});
      },1,.307*hit);
    }
  },1,-.042-hit*.071);
}

export function squid(m,p){
  const {t,hit}=p,{stock=p.key,fan=1,reach=1,mane=1}=p.form||{};
  const dusky=stock==='dusky_reef_squid',opal=p.art==='wildform_longfin_reef_squid',weaver=stock==='tideweaver';
  const c=dusky?0xb53155:opal?0xf76287:weaver?0x588ad9:0xf68446;
  const k=shade(c,1.468),edge=shade(c,.653);
  const w=weaver?.204:dusky?.196:.177,bell=dusky?.443:weaver?.466:.512;
  m.group(0,.603+.074*Math.sin(4*t),.156*hit,0,()=>{
    m.lathe([[-.154,0,0,edge,.066],[-.127,w*.57,w*.648,c,.06],[-.089,w*.886,w*.83,c,.053],
      [-.03,w*.906,w*.853,k,.046],[.013,w*.751,w*.756,edge,.026],
      [.039,w*1.061,w*.99,c,.014],[.063,w*.967,w*.944,k,.009],[.19,w,w*.932,c,-.028],
      [.32,w*.764,w*.751,c,-.066],[bell*.864,w*.384,w*.433,k,-.12],
      [bell,0,0,c,-.148]],16,true,true);
    for(const d of sides){
      if(dusky||opal)for(let j=0;j<(dusky?3:2);j++){
        const h=.163+.073*j;
        vaneTip(m,[.063*d,h,-.107],[.169*d,h+.109,-.283],
          [d*(.195+.044*j),h+.199,-.316+.058*Math.sin(4*t-j)],
          [d*.029,.041,-.014],j%2?edge:c,k);
      }
      const rows=[],n=14;
      for(let i=0;i<=n;i++){
        const u=i/n,h=.065+(bell-.082)*u,flow=Math.sin(6.331*t-5.441*u);
        const l=Math.sin(u*3.14)**.713;
        const pulse=dusky?.719+.224*Math.sin(u*5*Math.PI):weaver?.927+.12*Math.cos(u*6.283):.816+.251*u;
        const dist=l*pulse*.204*fan;
        const x=w*(.927*(1-u**2))+.024*u;
        rows.push([[d*x*.767,h,-.29*h],[d*(x+dist),h+dist*.283,-.29*h+.041*flow*l]]);
      }
      const at=vane(m,rows,k,edge,{camber:.021,band:.074});
      for(let j=0;j<(m.coarse?2:6);j++){
        const a=.114+j*.144;
        m.sweep([[...at(a,.228,.005),.006,c],[...at(a+.031,.719,.005),.004,k],[...at(a+.062,.974,.005),.001,pearl]],4,true);
      }
      m.group(w*.761*d,-.055,.127,d*.831,()=>{
        m.ellipsoid(0,0,0,.076,.077,.054,edge,11,7);
        eye(m,0,0,.031,.057,false,weaver?0x6bacc0:0xb76534);
        m.curve([[-.038,.047,.032,.009,c],[0,.072,.041,.016,k],[.058,.041,.016,.001,c]],5);
      });
      // Four pairs of arms and one longer pair of feeding tentacles.
      for(let i=0;i<5;i++){
        const u=(i+.5)*Math.PI/5,a=Math.sin(u),z=Math.cos(u);
        const long=i===1,length=(long?.418:.273+.051*z)*(.841+.159*reach);
        const flex=.069*Math.sin(t*4.801+i*1.602),r=long?.023:.034*mane;
        const pull=hit*(long?.568:.274);
        const end=[d*(a*(long?.412:.247)+flex),-.082-length+.071+pull*.291,.041+z*.307+pull];
        const bend=[a*.227*d,-.121-length+.214*pull,.041+z*.217+.471*pull];
        m.curve([[a*w*.457*d,-.084,.063+z*.081,r*1.19,c],
          [a*.145*d+flex*.413,-.099-length*.512,.039+z*.167+.182*pull,r,shade(c,.839)],
          [...bend,r*.714,k],[...end,long?.035:.014,c],
          [end[0]*.923,end[1]+.076,end[2]+z*.032,.001,k]],8);
        if(!m.coarse&&(long||i===0))for(let j=0;j<3;j++){
          const v=j*.273;
          m.ellipsoid(end[0]*(1-v)+bend[0]*v,end[1]-.022-(end[1]-bend[1])*v,
            end[2]*(1-v)+bend[2]*v,.016,.013,.013,pearl,7,4);
        }
        if(weaver&&long)vaneTip(m,bend,end,[end[0]*1.205,end[1]+.106,end[2]-.019],
          [.017,.046,0],pearl,k);
      }
    }
    for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
      const a=i*.527+(j%2)*.111,h=.113+.089*j,r=w*(1.014-.064*j);
      m.ellipsoid(Math.sin(a)*r,h,Math.cos(a)*r*.93-.26*h,.016,.021,.011,j===1||dusky?gold:pearl,7,4);
    }
  },1,-.487+hit*.561);
}
