// Back and side construction of the crowns. Heights and depths match the
// elliptical profiles in headwear.js. Every piece turns with its wearer.
import { badge, bead, brass, gold, gleam, ink, leather, pearl, sides, silver, stroke, tau } from './figure.js';
import { sheet,piping,tint } from '../modelling.js';
import { finish,surface } from '../surfaces.js';

function nape(m,id,hat,shade,shell,rim) {
  const samurai=hat==='kabuto',solid=hat==='helm',horned=hat==='horns';
  const number=samurai?4:solid?3:horned?1:2;
  const bands=samurai?.105:horned?.119:.097;
  // Overlapping lames splay over the nape, tapering into the cheek pieces.
  for (let j=0;j<number;j++) {
    const y=1.286-j*bands;
    const radius=.392+j*(samurai?.029:.034);
    const point=(i,s,k=0)=>{
      const a=i*.15708,r=radius+s*.048+.014*Math.sin(s*3.14159)+k;
      return [r*Math.sin(a),y-s*(bands+.011)+.038*(1-Math.cos(a)),-r*.916*Math.cos(a)];
    };
    sheet(m,(u,v)=>point(20*u-10,v),m.coarse?20:32,6,(u,v)=>{
      const flank=Math.sin(19*u+.137*j);
      if(v===0||v===1)return shade;
      if(v<.29)return samurai?0xff7341:rim;
      return tint(shell,.854+.133*v+.087*flank);
    });
    piping(m,t=>point(t*20-10,.936,.005),m.coarse?18:26,.0091,shade,5);
    if(samurai||solid)piping(m,t=>point(t*20-10,.813,.007),26,.0058,samurai?0xffb124:rim,5);
    for (const d of sides) for (const u of [2.37,6.53]) {
      const p=point(u*d,.49);
      if (samurai) for(const e of sides) {
        const v=u*d+e*.309;
        stroke(m,[point(v,.282),point(v,.846),point(v,.978)],.0128,e>0?0xffbf3f:0xe95b2c,5);
      } else bead(m,...p,.017,rim);
    }
  }
  const rows=[[1.32,.398,.363],[1.48,.321,.278],[1.566,.18,.177],[1.594,.019,.02]];
  for(const i of [-2,-1,0,1,2]) {
    const a=i*(samurai?.584:.749);
    if(!i&&hat==='plume')continue;
    const pts=rows.map(([y,r,z])=>[r*Math.sin(a),y,-z*Math.cos(a)]);
    stroke(m,pts,samurai?.009:i?.007:.014,samurai?brass:rim,5);
    bead(m,...pts[0],.018,rim);
  }
  if (samurai) {
    m.frustum(0,1.598,0,.078,.045,.036,gold);
    bead(m,0,1.625,0,.035,shade);
  }
  if (id==='knight'||solid) for(const d of sides) {
    m.group(.381*d,1.262,.045,1.459*d,()=>{
      m.rod(0,0,.021,0,0,.063,.071,shade,10);
      m.rod(0,0,.057,0,0,.077,.052,rim,10);
      m.rod(0,0,.069,0,0,.086,.025,shell,7);
    });
  }
}

// Continuous turned hem from one collarbone around the brow to the
// other. A shallow crease holds the piping and a second crease folds
// back towards the lining. Both follow the fabric around the temples.
export function hood(m,id,dark,cloth,edge) {
  const rogue=id==='rogue',ranger=id==='ranger',zealot=id==='zealot';
  const thread=rogue?0xffb1bc:ranger?gold:edge;
  const rise=zealot?.094:ranger?.067:rogue?.097:.044;
  // Ease the cloth over the temples and gather its excess into the
  // binding below the ears. Don't compress the cheek or the closed eye.
  const gathering=(a,z)=>{
    const t=Math.min(1,Math.max(0,(Math.abs(a)-1.06)*1.05));
    const w=(a<0?.9:1)*t*(1.34-.41*t);
    const line=12.5*Math.abs(a)+6*z+1.13*Math.sin(2*a)+.45*Math.sign(a);
    return w*(.011*Math.sin(line)+.004*Math.sin(2*line+.761)+.007*Math.cos(5*a));
  };
  const lip=(u,r,h,z)=>{
    const a=(u-.5)*4.42,s=Math.sin(a),c=Math.cos(a),l=Math.abs(s);
    const brow=Math.max(0,c);
    const pinch=1-.167*Math.max(0,-c);
    const dip=(ranger?.062:rogue?.12:.14)*brow*l;
    const pleat=.019*Math.sin(3.82*a)**2;
    const dart=(ranger?.103:.077)+.027*Math.cos(3*a)+pleat;
    const flare=.006*Math.sin(4*a)*s;
    const crease=gathering(a,z),neck=Math.max(0,-c);
    const nap=Math.sin(3*a+z*2.11);
    return [(r+flare+pleat*.42+crease)*s*pinch+.023*brow**5*nap,
      1.054+h*c-dip+rise*brow**6+crease*c-.012*brow**5*nap,
      z+.047*l+.054*neck+(dart+crease)*Math.min(1,Math.max(0,(z+.23)/.39))];
  };
  const ring=[
    [.306,.414,-.155],[.341,.448,.035],[.362,.457,.136],
    [.378,.465,.209],[.393,.478,.233],[.409,.498,.234],
    [.423,.511,.223],[.446,.526,.203],[.46,.535,.167],
    [.468,.542,.086],[.469,.544,-.052]
  ];
  const seam=[dark,dark,dark,thread,rogue?0xd65391:ranger?0x84a335:tint(cloth,1.31),
    dark,cloth,cloth,cloth,cloth,cloth];
  const band=(u,t)=>{
    const j=Math.min(ring.length-2,Math.floor(t)),a=ring[j],b=ring[j+1];
    const at=k=>a[k]+(t-j)*(b[k]-a[k]);
    return lip(u,at(0),at(1),at(2));
  };
  const bandShadow=(u,v)=>{
    const a=(u-.5)*4.42;
    const dart=gathering(a,.204-2*Math.max(0,v-.8));
    const high=.862+.169*Math.cos(a)+.054*Math.sin(13*u+3*v);
    const facing=v<=.35?.72+.81*v:1;
    return tint(seam[Math.min(10,Math.round(v*10))],(high+3.47*dart)*facing);
  };
  const columns=m.coarse===2?16:m.coarse?24:64;
  sheet(m,(u,v)=>band(u,v*10),columns,m.coarse===2?6:10,bandShadow);
  const welt=rogue?0xfeb373:ranger?0xe2b153:zealot?gold:0xd2e979;
  const skive=(t,k,bias=0)=>{
    const [x,y,z]=band(t,k),a=(t-.5)*4.42;
    return [x+Math.sin(a)*bias,y+Math.cos(a)*bias,z+.59*bias];
  };
  // Padded roll, a very thin dark break, then a line of split stitches
  // on the raised face. Keep the gaps large enough to read at a distance.
  if(!m.coarse)piping(m,t=>skive(t,2.83,.002),64,.007,tint(dark,.58),5);
  piping(m,t=>skive(t,4.64,.005),64,.018,tint(dark,.765),7);
  piping(m,t=>skive(t,4.11,.002),64,.0087,welt,6);
  if(!m.coarse)piping(m,t=>skive(t,6.84,.003),64,.0075,rogue?0xd660a5:ranger?0x70bb8a:zealot?0xdc633c:0xacca4a);
  for(const d of sides){
    const side=(t,k,r)=>skive(.5+d*t*.495,k,r);
    if(!m.coarse)for(let j=0;j<17;j++){
      const a=(j+.17)/17;
      piping(m,t=>side(a+t*.031,5.53+.31*t,.008),2,.0048,thread,4);
    }
    // At the temples a contrasting dart widens into a pointed tab,
    // fastened to the seam with a small cabochon in a milled setting.
    const fold=t=>Math.sin(Math.PI*t);
    const dart=(u,v)=>side(.593+.339*u,7.12+1.91*fold(u)*v+.26*fold(2*u),.006);
    if(m.coarse)continue;
    sheet(m,dart,16,4,(u,v)=>v===0?dark:tint(cloth,.74+.63*Math.sin(v*Math.PI)),d<0);
    piping(m,t=>dart(t,1),16,.0065,welt,5);
    m.group(...side(.822,7.75,-.003),d*1.224,()=>{
      surface(m,finish.metal,()=>{
        m.ellipsoid(0,0,0,.051,.058,.014,brass,9,4);
        m.ellipsoid(0,.002,.009,.047,.051,.013,gold,9,4);
      });
      surface(m,finish.crystal,()=>{
        m.ellipsoid(0,.001,.019,.031,.036,.018,zealot?0xed4225:rogue?0xcc59b6:ranger?0x2cb895:0x85c12e,8,5);
        bead(m,-.012,.017,.033,.009,gleam);
      });
    },1,.241);
  }
  // Cut the nape out of the same section as the hood opening. Keep the
  // seam continuous around the side and the raised point of the hood.
  const rear=(u,v,bias=0)=>{
    const [x,y,z]=band(u,10),a=v*Math.PI*.5,s=Math.sin(a),c=Math.cos(a);
    const fold=Math.sin(v*Math.PI)*(.024*Math.sin(u*24-v)+.017*Math.sin(u*41+v*2));
    return [x*c*(1+fold),1.115+(y-1.115)*c+fold,z*c-.484*s-bias];
  };
  sheet(m,rear,columns,m.coarse?6:15,(u,v)=>tint(cloth,.911+.081*Math.cos(23*u-2*v)
    +.082*Math.sin(u*Math.PI)+.112*Math.sin(41*u+v*2)*Math.sin(v*Math.PI)));
  const low=(u,v)=>{
    const s=Math.sin(u*Math.PI),[x,y,z]=rear(0,v);
    return [x*(1-u*2),y-.156*s*(1-v),z-.032*s*Math.sin(v*Math.PI)];
  };
  sheet(m,low,m.coarse?9:18,m.coarse?6:15,(u,v)=>tint(cloth,.61+.407*v),true);
  for(const d of sides){
    const seam=(v,h)=>rear(.5+d*(.044+.285*v),v*.806,h);
    piping(m,t=>seam(t,.005),18,.009,dark);
    if(!m.coarse)for(let i=0;i<13;i++)piping(m,t=>seam((i+.11+.52*t)/13,.012),2,.0047,thread,5);
    // Turn the lining into the scarf rather than leaving an open side.
    sheet(m,(u,v)=>{
      const [x,y,z]=band(d<0?0:1,10*u);
      return [x*(1-.22*v),y-.053*v,z-.051*v];
    },13,2,dark,d<0);
  }
  // A bias-cut gusset sweeps back from each temple. Both edges follow
  // the hood exactly at its opening, then taper to a point at the nape.
  if(zealot||ranger||id==='archer')for(const d of sides){
    const lining=zealot?0xe3481a:ranger?0x258977:0x94bb34;
    const n=m.coarse?8:14;
    const gusset=(t,w,bias=0)=>{
      const value=.299-.17*t+.029*Math.sin(5*t);
      const u=.5+d*(value+(w-.46)*(.088+.062*t)*(1-t));
      const v=(ranger?.748:zealot?.804:.637)*t+.027;
      const [x,y,z]=rear(u,v);
      const off=.008+.014*Math.sin(w*Math.PI)+bias;
      return [x+d*off*(1-v),y+.006*(1-v),z-off*v];
    };
    sheet(m,gusset,n,4,(u,v)=>v===0||v===1?dark:tint(lining,.93+.272*(1-u)),d>0);
    piping(m,t=>gusset(t,.833,.004),n,t=>.008*(1.19-t),welt,4);
    if(!m.coarse)for(let j=1;j<4;j++){
      const t=j*.159;
      sheet(m,(u,v)=>gusset(t+.079*u+.094*v,.181+.511*v,.006),3,3,
        (u,v)=>v===0?dark:welt,d>0);
    }
  }
  if(zealot)m.group(...skive(.634,5.7,.023),.385,()=>{
    m.ellipsoid(0,-.011,0,.066,.072,.041,brass,13,7);
    m.curve([[0,-.062,.012,.009,0xe6390c],[0,-.012,.031,.061,0xff600c],
      [-.014,.027,.031,.046,0xffac16],[.003,.088,.029,.019,gold],
      [.026,.126,.028,0,gleam]],10);
    m.curve([[0,-.055,.067,0,gold],[0,-.022,.079,.024,gleam],
      [-.007,.001,.081,.017,gleam],[.004,.046,.07,0,gold]],7);
  },1.47,-.12,-.364);
}
function lining(m,id,shade,cloth,edge) {
  const rogue=id==='rogue';
  const archer=id==='archer'||id==='ranger';
  m.group(0,1.115,-.486,Math.PI,()=>{
    if(archer){
      const green=id==='archer'?0xc9eb48:0x8dbc3e;
      for(const d of sides) {
        m.tri([0,-.125,0],[0,.129,-.005],[d*.09,.016,.007],d===1?green:edge);
        for(let i=0;i<2;i++)m.rod(0,-.07+.062*i,.018,.072*d,-.006+i*.053,.01,.005,shade,4);
      }
      m.rod(0,-.145,.01,0,.119,.014,.008,gleam,5);
    } else {
      badge(m,0,0,.009,.098,rogue?edge:gold,rogue?4:6);
      badge(m,0,0,.029,.034,shade);
    }
  });
}

function sportsCap(m,hat,dark,cloth,edge) {
  const cycle=hat==='cycle',brim=hat==='western',green=hat==='boonie';
  const club=hat==='cap'||cycle||hat==='marshal';
  if (club) {
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3;
      const guide=[[.36,1.426,.323],[.288,1.554,.248],[.089,1.604,.076],[0,1.612,0]];
      stroke(m,guide.map(([x,y,z])=>[x*Math.sin(a),y,z*Math.cos(a)]),.007,cycle?edge:dark,5);
    }
    if(!cycle) {
      bead(m,0,1.617,0,.033,edge);
      m.ellipsoid(0,1.368,-.333,.119,.073,.028,dark,11,5);
      m.block(0,1.339,-.357,.254,.055,.017,edge,.008);
      m.block(-.065,1.34,-.373,.061,.055,.021,brass,.005);
    } else {
      for(let i=-2;i<=2;i++)m.group(0,1.468,0,Math.PI+i*.421,()=>{
        m.ellipsoid(0,0,.304,.034,.084,.016,dark,7,4);
      },1,-.297);
      m.block(0,1.334,-.361,.241,.044,.026,pearl,.01);
      m.block(0,1.333,-.382,.124,.031,.017,0xff4733,.006);
    }
    return;
  }
  if(!brim&&!green)return;
  const c=brim?leather:green?0x485725:dark;
  if(!green)m.lathe([[1.368,.383,.348,c],[1.38,.38,.347,brim?0xce7d35:c],
    [1.392,.369,.34,c],[1.447,.351,.317,brim?gold:edge],[1.457,.344,.311]],24,true);
  for(let i=-3;i<=3;i++){
    const a=Math.PI+i*.47;
    m.group(.361*Math.sin(a),1.411,.328*Math.cos(a),a,()=>{
      if(green) m.block(0,0,0,.039,.101,.03,cloth,.006);
      else if(brim) badge(m,0,0,.011,.031,gold);
    });
  }
  if(brim) {
    if(!m.coarse)surface(m,finish.metal,()=>{
      for(const d of sides)for(const a of [.476,.905,1.289]){
        m.group(Math.sin(a)*.368*d,1.412,Math.cos(a)*.34,d*a,()=>{
          m.ellipsoid(0,0,0,.025,.029,.011,brass,10,5);
          m.ellipsoid(0,0,.006,.017,.019,.011,gold,10,5);
          bead(m,0,0,.015,.009,0x32bab1);
        },1,-.31);
      }
    });
    m.block(.325,1.411,-.149,.055,.096,.123,gold,.019);
    m.block(.344,1.411,-.158,.042,.061,.071,leather,.012);
  }
}

// Side curl and a low front, so the Pistoler has clear sightlines when
// both arms come up. A piping strip follows the outer curve of the brim.
export function stetson(m) {
  const brim=(i,k)=>{
    const a=i*tau/36, s=Math.sin(a),c=Math.cos(a);
    const [x,z,lip]=[[.321,.29,0],[.579,.512,-.021],[.586,.515,0],
      [.565,.503,.017],[.373,.336,.056]][k];
    return [s*x,1.321+lip+(k>0&&k<4?.122*Math.pow(s,6)+.013*c:0),c*z];
  };
  const c=[0x6a2f22,0x713429,0xf2b457,0xa6502d];
  for(let i=0;i<36;i++)for(let j=0;j<4;j++)
    m.quad(brim(i,j),brim(i+1,j),brim(i+1,j+1),brim(i,j+1),c[j]);
  if(!m.coarse){
    // A blocked felt crown pinched in at the front and hollowed across
    // the top. The valleys end above the headband, following its ellipse.
    const rows=[[.379,.346,1.357],[.355,.329,1.459],[.344,.303,1.541],
      [.324,.281,1.597],[.278,.248,1.624],[.196,.212,1.594],
      [.129,.174,1.519],[.036,.083,1.499],[.001,.001,1.497]];
    const crown=(u,v)=>{
      const a=u*tau,s=Math.sin(a),f=Math.cos(a);
      const j=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(j));
      const [w,l,y]=rows[i].map((x,k)=>x+(rows[i+1][k]-x)*(j-i));
      const press=.21*Math.exp(-6*(Math.abs(s)-.602)**2)*Math.max(f,0)**1.7;
      const t=Math.sin(v*Math.PI);
      return [s*w*(1-press*t),y+t*(.041*s*s-.023*f),f*l*(1-t*press)];
    };
    sheet(m,crown,36,12,(u,v)=>tint(0xbe6235,.87+.184*Math.sin(4.6*v)+.061*Math.sin(18.85*u)));
    for(const h of [1.382,1.441])piping(m,t=>[Math.sin(t*tau)*(h<1.4?.381:.36),h,
      Math.cos(t*tau)*(h<1.4?.35:.331)],36,.0064,h<1.4?0xeea65b:0xffcb76,5);
    for(let i=0;i<54;i++){
      const seam=t=>{
        const j=36*(i+t*.61)/54;
        const a=brim(j,3),b=brim(j,4);
        return a.map((c,k)=>c*.834+b[k]*.166+(k===1?.002:0));
      };
      m.rod(...seam(0),...seam(1),.0033,0xfdd187,4);
    }
    return;
  }
  // The crown is pinched lengthwise instead of rounded like a helmet.
  m.lathe([[1.359,.379,.345,0x8f4226],[1.432,.348,.322,0xa84f28],
    [1.562,.277,.278,0xc7743a],[1.598,.227,.23,0xa85327],
    [1.582,.118,.207,0x773524],[1.535,.037,.136,0x793724],[1.529,0,0]],24,true);
}

// Shape in the tilted hat's frame. Mesh vertices already include the
// parent transforms, even in the equipment preview and on an NPC.
export function crown(m,d,draw) {
  const start=m.count;
  draw();
  const a=m.data,b=m.mat,k=d<0?.51:.383;
  const scale2=b[3]**2+b[4]**2+b[5]**2;
  for(let i=start*9;i<m.count*9;i+=9) {
    const local=((a[i]-b[9])*b[3]+(a[i+1]-b[10])*b[4]+(a[i+2]-b[11])*b[5])/scale2;
    if(local<.067)continue;
    let correction=0;
    for(let j=0;j<3;j++){
      const shift=k*b[3+j]+d*.126*b[j];
      a[i+j]+=(local-.067)*shift;
      correction+=a[i+3+j]*shift;
    }
    for(let j=0;j<3;j++)a[i+3+j]-=correction*b[j+3]/(scale2*(1+k));
  }
}

export function hatTrim(m,id,[shade,cloth,edge,hat]) {
  if(hat==='hood') lining(m,id,shade,cloth,edge);
  else if(['visor','helm','plume','horns','kabuto'].includes(hat)){
    const warm=hat==='horns'||id==='gladiator',red=hat==='kabuto'||id==='halberdier';
    nape(m,id,hat,red?0x651329:warm?0x963f22:0x314563,
      red?cloth:warm?0xe99017:0x607da6,warm?gold:red?edge:silver);
  } else if(hat==='wizard'||hat==='witch') {
    const d=hat==='wizard'?1:-1;
    m.group(0,1.366,0,0,()=>crown(m,d,()=>{
      for(const [x,y,z,r] of [[-.217,.143,-.224,.031],[-.065,.19,-.266,.057],[.044,.251,-.224,.032],[.213,.173,-.21,.034]]){
        m.group(x*d,y,z,Math.PI-.83*x*d,()=>badge(m,0,0,.007,r,gold,5),1,-.54);
      }
      for(const i of [-3,-2,-1,0,1,2,3]){
        const a=i*.489;
        m.group(.356*Math.sin(a),.095,-.342*Math.cos(a),Math.PI-a,()=>{
          m.block(0,0,0,.057,.046,.016,shade,.006);
          bead(m,0,0,.017,.014,i?gleam:0x5fefed);
        },1,-.52);
      }
    }),1,0,-.108*d);
  } else sportsCap(m,hat,shade,cloth,edge);
}
