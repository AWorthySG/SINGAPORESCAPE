import {ink,gold,pearl,tau,shade,sides,stroke,badge} from './materials.js';

// Small raised stamps. All contours fit a unit disc on the front of a
// cabinet, sleeve, bowl or tin. Dots and eyes sit above the enamel.
export function imprint(m,line,x,y,z,scale,roll=0){
  const {motif:k,c,accent:a}=line;
  const b=shade(c,.604);
  m.group(x,y,z,0,()=>{
    const oval=(x,y,w,h,t=c,r=0,depth=.026)=>m.group(x,y,depth,0,()=>{
      m.ellipsoid(0,0,0,w,h,.031,t,9,5);
    },1,0,r);
    const dot=(x,y,r,t=a,depth=.084)=>oval(x,y,r,r,t,0,depth);
    const tri=(x,y,x2,y2,x3,y3,t=c,d=.042)=>m.tri([x,y,d],[x2,y2,d],[x3,y3,d],t);
    const line=(points,t=c,r=.052,d=.037)=>stroke(m,points.map(([u,v])=>[u,v,d]),r,t,5);
    const radial=(n,fn)=>{for(let j=0;j<n;j++)m.group(0,0,0,0,()=>fn(j),1,0,tau*j/n);};
    switch(k){
      case 'lamp':
        oval(0,0,.737,.612);
        oval(0,0,.439,.617,a,0,.061);
        oval(0,0,.124,.573,c,0,.104);
        for(const d of sides)m.box(0,.624*d,.063,.636,.129,.057,b);
        for(const d of [-1,0,1])line([[d*.089,-.614],[d*.124,-.916]],a,.036);
        break;
      case 'bill':case 'bird':case 'song':case 'phoenix':
        oval(.019,-.123,.317,.477,c,-.5);
        oval(.246,.298,.255,.261,c);
        oval(-.333,.173,.249,.61,a,.676,.064);
        dot(.339,.343,.054,pearl);
        tri(.414,.367,.949,.189,.419,.139,k==='bill'?a:b);
        if(k==='bill')oval(.632,.36,.237,.142,gold,-.17);
        for(let j=0;j<(k==='phoenix'?4:2);j++)oval(-.17-.143*j,-.573+.086*j,.078,.403,j%2?c:a,-.518-j*.19);
        if(k==='phoenix')tri(.039,.464,.417,.944,.331,.472,a);
        break;
      case 'kite':
        tri(-.771,.121,.03,.978,.714,.121);
        tri(-.771,.121,.714,.121,.022,-.523,a);
        line([[0,-.454],[.224,-.668],[-.021,-.791],[.143,-.972]],b,.047);
        line([[0,.877],[0,-.388]],pearl,.032,.069);
        break;
      case 'fish':
        oval(.156,0,.621,.416,c,.284);
        tri(-.324,-.131,-.751,.307,-.918,-.607,a);
        tri(.321,.252,-.244,.716,-.447,.212,a);
        dot(.486,.127,.093,pearl);
        dot(.519,.127,.045,ink,.122);
        oval(.014,-.168,.259,.102,a,.53,.088);
        break;
      case 'spinner':case 'compass':case 'prism':
        radial(k==='prism'?6:4,j=>{
          if(k==='spinner'){
            tri(0,0,.412,.389,-.054,.841,j%2?a:c);
            tri(0,0,-.061,.791,-.283,.471,j%2?c:a);
          }else{
            tri(-.241,.067,0,.954,0,0,j%2?a:c);
            tri(.241,.067,0,.954,0,0,j%2?b:a);
          }
        });
        dot(0,0,.136,gold);break;
      case 'hopper':case 'gecko':
        oval(-.114,0,.574,.208,c,.181);dot(.43,.126,.218,c);dot(.464,.18,.064,pearl,.136);
        for(const d of sides){
          line([[-.551,-.047],[-.182,d*.522],[.081,d*.328]],a,.081);
          line([[.233,.082],[.421,d*.49],[.624,d*.54]],b,.051);
        }
        if(k==='gecko')line([[-.511,-.016],[-.876,.271],[-.62,.552]],c,.079);
        break;
      case 'leaf':case 'reed':case 'vein':case 'bud':
        line([[0,-.813],[0,.588]],b);
        for(const d of sides)for(let j=0;j<2;j++)oval(.314*d,.293-j*.64,.131,.423,j?c:a,-d*.75);
        oval(0,.639,.119,.289,k==='bud'?a:c);break;
      case 'sail':case 'house':
        if(k==='sail'){
          tri(-.816,-.263,.83,-.263,.45,-.655,a);tri(-.832,-.263,-.517,-.655,.5,-.655,a);
          tri(-.046,.876,-.71,-.114,-.046,-.114);
          tri(.071,.638,.692,-.114,.071,-.114);
        }else{
          m.box(0,-.083,.033,1.146,1.011,.07,c);
          tri(-.827,.332,0,.874,.827,.332,a,.089);
          for(const d of [-1,0,1])m.box(.343*d,d?.077:-.24,.081,.184,d?.251:.673,.063,pearl);
        }break;
      case 'wings':case 'firefly':
        for(const d of sides){
          oval(.472*d,.321,.243,.507,c,-d*.582);
          oval(.377*d,-.278,.236,.337,a,d*.473);
          dot(.548*d,.424,.102,pearl);
          line([[0,.33],[.172*d,.805]],b,.04);
        }
        oval(0,-.058,.111,.564,b,0,.088);
        if(k==='firefly')dot(0,-.426,.222,a,.15);
        break;
      case 'fruit':
        oval(0,-.27,.437,.597,c);
        for(let j=-1;j<=1;j++)oval(j*.203,.525-.094*Math.abs(j),.116,.39,a,-.527*j);
        for(const d of sides)for(let j=-1;j<=1;j++)line([[-.259*d,-.517+.206*j],[.274*d,.036+.206*j]],b,.034,.073);
        break;
      case 'bolt':
        tri(.197,.941,-.608,-.114,.177,-.137);
        tri(-.214,-.941,.639,.137,-.181,.113,a);
        break;
      case 'lotus':case 'shell':case 'spines':
        for(let j=-2;j<=2;j++)oval(.266*j,.136-.087*j*j,k==='spines'?.079:.191,.677-Math.abs(j)*.091,j%2?a:c,-.416*j);
        oval(0,-.49,.632,.124,b,0,.088);
        break;
      case 'otter':case 'fox':case 'rabbit':case 'qilin':
        oval(0,-.167,.667,.542,c);
        for(const d of sides){
          if(k==='fox')tri(.239*d,.326,.731*d,.73,.571*d,.024,c);
          else if(k==='qilin')line([[.264*d,.076],[.411*d,.496],[.352*d,.811]],a,.102);
          else oval(.31*d,.41,.166,k==='rabbit'?.48:.181,c,-.323*d);
          dot(.237*d,-.076,.07,pearl);
        }
        oval(0,-.399,.291,.201,a,0,.078);dot(0,-.31,.088,ink,.131);break;
      case 'moon':
        dot(-.047,.012,.716,c,.041);dot(.182,.128,.59,pearl,.09);
        badge(m,.469,.223,.138,.361,a,5);break;
      case 'cloud':case 'rain':case 'wave':
        if(k==='wave'){
          for(let j=0;j<3;j++)line(Array.from({length:12},(_,i)=>[-.739+.137*i,.385-j*.381+.156*Math.sin(i*.82)]),j===1?a:c,.076);
        }else{
          for(let j=-1;j<=1;j++)dot(.41*j,.36-.203*j*j,.377,c);
          for(let j=-1;j<=1;j++)oval(.337*j,-.482,.095,.218,a,-.393);
        }break;
      case 'comb':case 'scales':
        radial(6,()=>{for(let j=0;j<6;j++)m.group(0,.431,0,0,()=>{
          line([[-.122,.213],[.122,.213]],c,.033);
        },1,0,tau*j/6);});dot(0,0,.213,a);
        break;
      case 'dragon':
        line([[-.662,-.488],[-.384,-.116],[-.164,-.281],[.397,-.063],
          [-.182,.428],[.37,.596]],c,.168);
        oval(.434,.534,.338,.198,c);dot(.416,.602,.061,gold,.162);
        for(let j=0;j<4;j++)tri(-.567+j*.235,-.291,-.283+j*.218,-.513,-.331+j*.253,-.137,a,.167);
        break;
      case 'seeds':case 'spots':case 'dots':
        radial(7,j=>oval(0,.562,.137,.163,j%2?a:c));dot(0,0,.221,c);break;
      default:
        radial(6,j=>oval(0,.491,.184,.346,j%2?c:b));dot(0,0,.228,a);
    }
  },scale,0,roll);
}
