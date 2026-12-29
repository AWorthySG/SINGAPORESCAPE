import {contour,marking,rosette} from '../creatures/contour.js';
import {iris,shade,gold,sides} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {talons} from '../creatures/primaries.js';
import {quill} from '../creatures/plumage.js';
import {badge,bead,rigid} from '../../preview-3d/models/figure.js';
import {loop,brass,cream} from '../bosses/forms.js';

const glaze=0xfdf8ee,indigo=0x1f3591,red=0xcb2033,sky=0x26c7db;

// Tail shape, wing plan and leading-edge angle. Endpoints run from the
// first primary to the innermost secondary at the folding elbow.
const plans={
  my_porcelain_myna:{
    tail:[.296,.322,.352,.36,.352,.322,.296],pace:10.42,pitch:.367,
    wing:[[.642,.066],[.589,.007],[.591,-.122],[.541,-.211],
      [.498,-.272],[.413,-.35],[.337,-.407],[.271,-.393],[.188,-.334]],
    face:0xf6b73b,bill:gold,shaft:glaze,border:indigo,tip:glaze,
  },
  id_bintan_lory:{
    tail:[.341,.491,.601,.673,.601,.491,.341],pace:13.44,pitch:.414,
    wing:[[.534,.137],[.58,.041],[.571,-.048],[.535,-.139],
      [.492,-.21],[.411,-.26],[.302,-.323],[.207,-.351]],
    face:0x363498,bill:0xf49015,shaft:0x75be28,border:0x297032,tip:0xb5e13b,
  },
  my_jetty_roller:{
    tail:[.472,.491,.462,.437,.419,.437,.462,.491,.472],pace:11.6,pitch:.297,
    wing:[[.706,.104],[.718,-.001],[.714,-.12],[.626,-.211],[.529,-.324],
      [.466,-.418],[.394,-.497],[.269,-.439],[.216,-.367],[.167,-.293]],
    face:0x1b2a54,bill:0xd63932,shaft:0x185bb3,border:0x131965,tip:0x2a3994,
  },
};

function porcelain(m,at,sign){
  // Delft blue floral decal laid against both curved faces of each wing.
  const sample=(u,v,h)=>at(u,v,h*sign);
  const d=sign>0?1:-1;
  for(let j=0;j<7;j++){
    const a=j*.8975979+.178;
    if(j%2===1){
      m.curve([.324,.494,.711].map(u=>[
        ...sample(.46+.372*u*Math.cos(a+.421),.471+.424*u*Math.sin(a+.421),.009),
        .009,0x6293d8]),5);
    }
    const petal=[0,.34,.64,.89,1].map(r=>[
      ...sample(.46+.251*r*Math.cos(a),.471+.335*r*Math.sin(a),.009),
      .003+.014*Math.sin(2.987*r),j%2?indigo:0x2956d1]);
    m.sweep(petal,6);
  }
  bead(m,...sample(.46,.471,.012),.02,0x7294ff);
  for(let j=-1;j<=1;j++){
    m.sweep([0,.31,.68,1].map(u=>[
      ...sample(.111+.202*u,.54+.211*j-.162*u,.007),.003+.009*Math.sin(2.901*u),
      d===1?indigo:0x2b5cbe]),5);
  }
}

function wing(m,d,key,plan){
  const {wing,shaft,border,tip}=plan;
  const myna=key==='my_porcelain_myna',lory=key==='id_bintan_lory';
  const n=wing.length;
  m.curve([[0,0,0,.057,border],[d*.147,.04,-.019,.064,shaft],
    [d*.249,.064,.013,.058,shaft],[d*.362,.059,.027,.023,tip]],9);
  for(let i=0;i<n;i++){
    const a=i/(n-1),[x,z]=wing[i];
    const w=(lory?.086:.089)-.013*a;
    const rows=[[0,.17],[.279,.789],[.653,1],[.871,.763],[.939,.377],[1,.008]].map(([u,r])=>{
      const arch=.083*Math.sin(2.91*u)+.014*u;
      return sides.map(k=>[
        d*(.137*(1-u)+(x+(lory?.092:.04)-.031*(i%2))*u+.76*a*k*w*r),
        .038+arch-.056*a+.039*k*w,
        -.114*a*(1-u)+z*u+k*w*r*(1-.491*a)]);
    });
    const at=vane(m,rows,i%2?shaft:shade(shaft,1.071),border,
      {axis:[0,1,0],camber:.021,band:.071,vein:tip});
    if(!lory&&a<.96){
      const [x,y,z]=at(.723,.514,.007);
      m.group(x,y,z,d*(.892*a-.147),()=>{
        m.ellipsoid(0,-.011,0,.036,.017,.024,myna?indigo:glaze,8,4);
      },1,0,d*-.22);
    }
  }
  const brim=myna?glaze:lory?0x4fbd23:0x20a5df;
  const rows=[[.021,.064,.064,-.124],[.117,.131,.133,-.221],
    [.192,.147,.153,-.26],[.327,.149,.159,-.22],
    [.396,.142,.134,-.079],[.426,.123,.083,.012]].map(([x,y,b,f])=>
      [[x*d,y-.062,f],[x*d,y,b]]);
  const at=vane(m,rows,brim,myna?indigo:shaft,{camber:.035,band:.073,axis:[0,1,0]});
  if(myna){
    porcelain(m,at,1);
    if(!m.coarse)porcelain(m,at,-1);
  }else{
    for(let i=0;i<6;i++){
      const u=.32+.101*i;
      const col=lory?0xa8e337:0x57d9ed;
      vaneTip(m,at(u-.147,.83,.016),at(u,.572,.018),at(u+.056,.316,.029),
        [d*.047,0,.013],i%2?col:brim,shaft,[0,1,0]);
    }
  }
}

function profile(m,p,plan,myna,lory){
  const {c,accent}=p;
  const {face,bill}=plan;
  const skin=contour(m,[[-.21,0,.018,.018],[-.146,.123,-.092,.129],
    [-.047,.187,-.138,.195],[.018,.196,-.151,.198],[.094,.177,-.14,.141,-.094],
    [.166,.112,-.096,.093],[.198,.039,-.063,.026],[.206,0,-.022,-.022]],c,
    {belly:myna?c:lory?accent:sky,n:18});
  for(const d of sides){
    marking(m,skin,[[.162,d*1.533,.016],[.109,d*1.737,.062],
      [.023,d*1.827,.048],[-.109,d*1.633,.004]],face);
    if(!lory)marking(m,skin,[[.164,d*1.139,.004],[.103,d*.898,.023],
      [-.014,d*1.007,.043],[-.123,d*1.308,.003]],myna?gold:0x4098e3);
    m.group(d*.117,.022,.149,.586*d,()=>{
      m.ellipsoid(0,0,0,.064,.066,.023,lory?cream:face,12,6);
      iris(m,0,0,.014,.048,myna?0xffba26:0x4b9ac1,cream,.784);
      m.curve([[-.073*d,.011,.041,.012,c],[.017*d,.058,.039,.021,c],
        [.111*d,.103,-.068,.002,myna?gold:c]],7);
    });
    for(let j=0;j<2;j++)
      vaneTip(m,[d*.031,.071+.044*j,.139],[d*.137,.136+.022*j,.059],
        [d*(.193-.029*j),.136+.048*j,-.109-.097*j],
        [d*.019,.038,.019],j?c:shade(c,1.112),myna?gold:shade(c,.854));
  }
  const max=lory?.297:myna?.38:.344;
  const down=lory?-.14:myna?-.033:-.06;
  contour(m,[[.133,0,-.021,-.021],[.177,.086,-.047,.029],[.211,.082,-.039,.013],
    [max-.037,.039,down*.551-.019,.011+down*.141],[max-.009,.019,down*.841,down*.491],
    [max,0,down,down]],bill,{n:14,belly:brass});
  for(const d of sides)m.ellipsoid(.061*d,.017,.213,.013,.009,.01,brass,7,4);
  const size=myna?.316:lory?.189:.251;
  for(let j=-2;j<=2;j++)
    quill(m,j*.031,.158,.041,.054,size-.019*j*j,.087-.008*j*j,
      .036*j,c,myna&&j!==0?gold:lory?0xff6941:0x317cfa,-.097*j);
}

function charm(m,p){
  const a=.092*Math.sin(6*p.t)+.379*p.drive;
  m.group(0,-.246,.097+.058*p.drive,0,()=>{
    loop(m,0,0,0,.113,.031,.015,red,14);
    m.rod(0,0,0,0,-.181,0,.014,red,6);
    badge(m,0,-.086,.007,.093,gold,9);
    loop(m,0,-.086,.029,.051,.05,.011,brass,12);
    bead(m,0,-.086,.04,.021,red);
    for(let j=-1;j<=1;j++)m.curve([[0,-.16,.011,.017,brass],
      [.033*j,-.201,.003,.016,red],[.057*j,-.258+.014*j*j,-.016,.005,red]],6);
  },1,a,a*.686);
}

export function jets(m,p){
  const {key,c,k,t,drive,prep,accent}=p;
  const plan=plans[key];
  const lory=key==='id_bintan_lory',myna=key==='my_porcelain_myna';
  const sway=t*plan.pace+.56*drive,up=Math.sin(sway);
  const y=.677+.074*Math.sin(sway-.681)+.137*prep-.159*drive;
  const h=lory?.247:myna?.223:.147;
  m.group(0,y,.228*drive,-.087*up,()=>{
    plan.tail.forEach((length,j)=>{
      const i=j-(plan.tail.length-1)*.5;
      quill(m,i*.019,-.03+.008*Math.abs(i),-.127,.069,length,
        (lory?-.27:myna?-.16:-.089)+.067*Math.sin(sway-.708)+.009*i*i,(lory?.063:.079)*i,
        lory?c:myna?0x303356:k,myna?glaze:lory?red:0x358fe1,i*.127,myna?0x464e93:0);
    });
    const skin=contour(m,[[-.308,0,0,0],[-.17,.13,-.101,.121,.08],
      [-.043,.177,-.166,.147],[.079,.198,-.179,h,-.052],
      [.148,.188,-.148,h+.014,-.062],[.207,.142,-.111,h-.016],
      [.249,.094,-.027,h-.07],[.273,0,.032,.032]],lory?red:myna?c:accent,
      {belly:myna?glaze:accent,n:16,back:c,bib:myna?-.07:-.342});
    for(const d of sides){
      const swing=d*(plan.pitch+.093+(myna?.43:lory?.483:.551)*up);
      m.group(.152*d,.058,-.026,d*(.367-.192*up),()=>{
        rigid(m,'straits/wing/'+key+d,q=>wing(q,d,key,plan),m.coarse);
      },1,.518+.156*Math.cos(sway-.41)+.133*prep,swing);
      talons(m,d,-.024,-.234,.031+.069*drive,lory?0x73453d:gold,true);
      for(let i=0;i<4;i++){
        const u=.042*i,low=myna?glaze:lory?0xff5326:sky;
        vaneTip(m,[d*.104,.043-u,.222],[d*.164,-.03-u,.174],
          [d*(.181-.011*i),-.056-1.16*u,-.021],[d*.012,.033,.009],low,shade(low,.796),[d,0,0]);
        if(!lory&&!myna)rosette(m,skin,.168-u,d*1.987,.025,.157,0x5bf6ec);
      }
    }
    if(!myna&&!lory)charm(m,p);
    m.group(0,h,.127+.064*drive,.141*Math.sin(t*5.31),()=>{
      rigid(m,'straits/head/'+key+'/'+c,q=>profile(q,p,plan,myna,lory),m.coarse);
      m.group(0,-.053,.166,0,()=>{
        contour(m,[[-.022,0,0,0],[0,.069,-.059,.013],[.055,.062,-.051,.004],
          [.091,.038,-.028,.011],[lory?.108:myna?.184:.145,0,.017,.017]],
          plan.bill,{back:0x722348,belly:shade(plan.bill,.77),n:10});
      },1,(myna?.521:lory?.733:.358)+.451*drive);
    },lory?1.073:1,.053+.184*drive);
  },1,(myna?-.083:lory?-.175:.048)-.293*prep+.293*drive);
}
