import {relief,mandible} from './elytra.js';
import {eye,shade,sides,dark,pearl} from './shapes.js';
import {contour,plate,marking,rosette} from './contour.js';
import {limb} from './detail.js';
import {vane,vaneTip} from './vanes.js';
import {leaf} from '../field/details.js';

// Abdomen length, shell width, crown height, pronotum width and
// coleopteran colour bands. The two folded cases have a true centre seam.
const species={
  kopi_grinder:[.494,.216,.286,.182,0x441e22,0x963d28,0xd9802c],
  mosaic_shield_bug:[.409,.271,.218,.194,0x443054,0x88438e,0xffc450],
  orchard_stinkguard:[.477,.233,.182,.186,0x417327,0x9db832,0xff9251],
  canopy_lantern_beetle:[.426,.204,.279,.171,0x9e421f,0xf08b20,0xffed7c],
  goldshell_lantern_beetle:[.493,.254,.291,.173,0xb37919,0xf6af27,0xffffbc],
  sugarcane_chafer:[.487,.178,.193,.159,0x5e821e,0xabbd2a,0xffdb53],
  blueglass_weevil:[.477,.156,.243,.148,0x1a4972,0x1c92ae,0x82f8ea],
  ironwood_borer:[.591,.129,.129,.114,0x672b23,0x924224,0xf5a456],
  gong_shell_beetle:[.478,.244,.232,.166,0x58251d,0x90411c,0xffac36],
  kilnback_beetle:[.393,.237,.234,.187,0x382430,0x722525,0xff692d],
  kopitiam_cockroach:[.539,.156,.091,.151,0x542725,0x8e4629,0xd98e3c],
  weaver_ant:[.425,.143,.169,.113,0x7f351c,0xd55d21,0xffb739],
};
function cases(m,p,d,id,spec,open){
  const [l,w,h,,root,c,trim]=spec;
  const shield=id==='mosaic_shield_bug'||id==='orchard_stinkguard';
  const borer=id==='ironwood_borer',kiln=id==='kilnback_beetle';
  const {rays=3,fan=1}=p.form||{};
  // Sections run from the base of the abdomen to the hinge. Width,
  // vertical arch and shoulder bias are independent.
  const profile=shield?[[1,.005,.11],[.82,.45,.48],[.53,.88,.86],[.26,1,.9],
    [.02,1.07,.81],[-.146,.662,.651],[-.224,.007,.18]]:
    [[1,.004,.078],[.926,.449,.524],[.757,.76,.871],[.483,1,1],
      [.198,.969,.942],[.02,.791,.837],[-.111,.498,.532],[-.158,.008,.153]];
  const n=profile.length-1;
  const outside=(t,u,lift=0)=>{
    const v=Math.min(n-.00001,Math.max(0,t*n)),i=Math.floor(v),j=v-i;
    const [a,b,y]=profile[i].map((q,k)=>q*(1-j)+profile[i+1][k]*j);
    const theta=.016+u*(shield?1.639:1.874);
    const r=lift+(u>.919?.014:0);
    const x=d*(.003+(w*b+r)*Math.sin(theta));
    const h1=(h*y+r)*Math.cos(theta);
    return [x,h1,-l*a,d*Math.sin(theta),Math.cos(theta),(.48-t)*1.4];
  };
  const tones=[root,c,shade(c,1.14),trim,shade(root,.58)].map(a=>m.paint?.(a)?.mid??a);
  const strips=m.coarse?7:13;
  let prev;
  for(let k=0;k<=n;k++){
    const row=[];
    for(let i=0;i<=strips;i++){
      const u=i/strips;
      const ink=i===0?0:i===strips?4:i===strips-1||k===5&&shield?3:
        kiln&&i%4===0?3:borer&&i%3===0?0:u>.74?0:u<.42?2:1;
      row.push([...outside(k/n,u),tones[ink]]);
      if(!i||!prev)continue;
      const a=prev[i-1],b=prev[i],v=row[i-1],w=row[i];
      m.vertex(...a);m.vertex(...b);m.vertex(...v);
      m.vertex(...b);m.vertex(...v);m.vertex(...w);
    }
    prev=row;
  }
  const seam=(path,width,col)=>m.sweep(path.map(([t,u],i)=>[...outside(t,u,.002).slice(0,3),
    width*(i===0||i===path.length-1?.37:1),col]),5);
  seam([[0,.02],[1/6,.017],[2/6,.017],[.5,.019],[4/6,.017],[5/6,.018],[1,.018]],.009,root);
  if(shield){
    seam([[.26,.029],[.371,.221],[.525,.426],[.666,.675],[.755,.813],[.844,.923]],.014,trim);
    if(id==='mosaic_shield_bug'){
      for(let j=0;j<3;j++){
        const t=.319+.176*j,u=.46+.139*j;
        m.ellipsoid(...outside(t,u,.006).slice(0,3),.03,.021,.036,trim,8,4);
      }
    }else{
      const anchor=outside(.614,.88).slice(0,3);
      vaneTip(m,anchor,[d*.268,.035,-.108],[d*.318,.048,-.166],[.024,0,.049],trim,root,[0,1,0]);
      m.curve([[d*.043,.152,-.126,.013,c],[d*.052,.236,-.15,.01],
        [d*.101,.251,-.172,.011,trim]],5);
      leaf(m,d*.078,.242,-.161,2.3*d,.102,0x91bf43,.071);
    }
  }else if(id==='goldshell_lantern_beetle'){
    for(let j=0;j<2;j++)seam([[.19+j*.241,.873],[.298+j*.25,.572],
      [.364+j*.242,.362],[.416+j*.236,.078]],.013,trim);
    for(let i=0;i<2;i++)vaneTip(m,[d*.056,.016,-.146],[d*(.131+i*.041),.111,-.334],
      [d*(.247-i*.149),.074,-.556+.041*i],[.061,0,.014],c,trim,[0,1,0]);
  }else if(!m.coarse){
    for(let i=0;i<Math.min(5,rays);i++){
      const u=.148+i*.174,delta=kiln?.091:.023;
      seam([[.083,u*.73],[.236,u],[.44,u+delta],[.59,u-delta],[.762,u],[.867,u*.83]],borer?.007:.005,i%2?root:trim);
    }
  }
  if(kiln||id==='canopy_lantern_beetle'||id==='gong_shell_beetle'){
    for(let i=0;i<4;i++){
      const a=outside(.198+i*.155,.612,.006);
      const r=kiln?.044*fan:.025;
      m.sweep([[...a.slice(0,3),r,root],[a[0]+d*r,a[1]+r*.79,a[2]-.012,r*.86,c],
        [a[0]+d*r*1.4,a[1]+r*1.21,a[2]-r,.003,trim]],6,true);
    }
  }
  relief(m,p,id,d,outside,spec);
  if(open>.2)vaneTip(m,[d*.04,.025,0],[d*.19,.135,-.137],[d*.272,.23,-l],
    [.068,.061,.023],pearl,trim,[0,1,0]);
}

export function chitin(m,p){
  const {t,step,hit}=p;
  const {stock=p.key,reach=1,fan=1,mane=1}=p.form||{};
  const spec=species[stock]||species[p.key]||species.sugarcane_chafer;
  const [len,w,h,size,root,c,trim]=spec;
  const ant=stock==='weaver_ant',roach=stock==='kopitiam_cockroach',borer=stock==='ironwood_borer';
  const horn=stock==='gong_shell_beetle',weevil=stock==='blueglass_weevil';
  const y=(roach?.161:ant?.238:.219)+.01*Math.sin(5.13*t)-.037*hit;
  const hinge=.063;
  const {habitat,stage}=p.form||{};
  const old=stage==='ancient';
  const open=hit*.422+(p.windup?.303:roach&&stage?old?.386:.163:habitat?.145:.038);
  m.group(0,y,hinge,0,()=>{
    const abdomen=contour(m,ant?[
      [-len,0,.102,.102],[-.92*len,w*.53,.021,.182],[-.791*len,w*.821,-.044,.222],
      [-.618*len,w,-.087,.206],[-.46*len,w*.85,-.069,.149],
      [-.297*len,w*.44,-.031,.074],[-len*.241,.034,-.027,.027],
      [-.064,.047,-.04,.055],[-.039,.03,-.023,.031],[.017,0,.012,.012]
    ]:[[-len,0,0,0],[-len*.872,w*.45,-.046,h*.343],
      [-len*.627,w*.781,-.098,h*.648],[-len*.361,w*.843,-.116,h*.691],
      [-len*.209,w*.687,-.079,h*.408],[-.014,size*.727,-.051,h*.256],
      [.066,0,0,0]],ant?c:root,{belly:shade(root,.714),n:12});
    for(const d of sides){
      if(ant||!m.coarse)for(let i=0;i<4;i++){
        const u=-len*((ant?.389:.27)+i*.141);
        if(ant)marking(m,abdomen,[[u-.018,.04*d,.007],[u-.034,1.312*d,.012],
          [u-.009,2.224*d,.001]],trim);
        marking(m,abdomen,[[u,d*.011,.006],[u-.014,d*1.28,.009],[u,d*2.8,.003]],ant?root:trim);
      }
      if(ant&&p.form?.sections){
        const old=p.form.stage==='ancient',wing=p.form.habitat||old;
        if(wing){
          for(let j=0;j<(old?2:1);j++){
            const lean=(.163+.191*j+(old&&habitat?.177:0))*d*fan,tip=-.48*reach;
            vaneTip(m,[.046*d,.057,.092],[lean,.193+.137*hit,-.197],
              [lean*1.119,(habitat?.397:.236)-.116*j+.146*hit,tip],[.071*d,-.027,.013],0xd8af70,trim,[0,1,0]);
          }
        }else for(let j=0;j<3;j++){
          const t=-.144-j*.064;
          plate(m,abdomen,t,.726*d,.057,.648,j%2?trim:c,.041);
        }
      }
      // Open from the forward hinge. Rolling a dome towards the
      // midline makes its two halves cross through each other.
      if(!ant)m.group(0,0,0,-d*open,()=>cases(m,p,d,stock,spec,open),1,.452*open,-d*.133*open);
    }
    const thorax=contour(m,[[-.061,0,.03,.03],[.004,size*.77,-.066,h*.603],[.065,size,-.071,h*.667,.151],
      [.136,size*.83,-.044,h*.451],[.201,0,.014,.014]],root,{back:c,side:shade(root,.676),n:12});
    for(const d of sides){
      plate(m,thorax,.082,.766*d,.063,.652,c,.021);
      if(!m.coarse)rosette(m,thorax,.065,d*.972,.018,.136,trim);
    }
  });
  for(const d of sides){
    for(let i=-1;i<=1;i++){
      const sweep=stock==='ironwood_borer'?.147:stock==='blueglass_weevil'?.105:
        stock==='mosaic_shield_bug'?.013:ant?.064:.028;
      const swing=(i?-1:1)*step*d,dx=(i===0?.044:0)+(habitat?.037:0);
      const hipZ=ant?.085+i*.067:-.035+i*.139;
      const knee=[d*(w+.086+dx),y+sweep+(old?.122:.039)+.029*swing,hipZ+i*(ant?.154+sweep:.072+sweep)];
      const toe=[d*(w+.168+dx),.018+.074*Math.max(0,swing),hipZ+i*(ant?.265+sweep:.174+sweep)+swing*.081];
      limb(m,d*(ant?.048:.081),y-.014,hipZ,knee,...toe,ant?.025:.029*mane,ant?0xb44924:root);
      if(!ant&&(!m.coarse||i>0))m.sweep([[...knee,.032,c],
        [knee[0]+d*.068,knee[1]+.013,knee[2]+.047*i,.001,trim]],5,true);
    }
  }
  m.group(0,y+(roach?.049:.017),.216+.102*hit,.136*step,()=>{
    const ix=ant?.124:size*.751;
    contour(m,[[-.116,0,.017,.017],[-.044,ix*.774,-.065,.092],
      [.033,ix,-.087,.122,.132,c],[.11,ix*.781,-.094,.081],[.163,0,-.019,-.019]],
    c,{belly:root,back:shade(c,1.15),n:12});
    for(const d of sides){
      m.group(ix*d*.789,.033,.076,d*.629,()=>{
        m.ellipsoid(0,.003,0,.042,.053,.039,root,9,6);
        eye(m,0,0,.023,ant?.04:.032,false,0x955431);
      });
      const length=(roach?.472:borer?.696:ant?.251:stock==='sugarcane_chafer'?.371:horn?.103:.181)*reach;
      const end=[d*(ix+(borer?.319:habitat?.263:.164)*fan),.098+.477*length+Math.sin(6.31*t+d)*.038,borer||roach?.156-length:.184];
      m.curve([[ix*.52*d,.064,.093,.015,root],[d*(ix+.021),.129+.294*length,.132,.011,c],
        [end[0]*.853,end[1]+.062,(end[2]+.047)*.5,.009,root],[...end,.004]],6);
      if(!borer&&!roach&&!ant){
        m.sweep([[end[0]-.031*d,end[1]+.012,end[2],.011,c],[...end,.025,trim],
          [end[0]+.017*d,end[1]-.02,end[2]+.018,.001,c]],7,true);
        if(stock==='sugarcane_chafer')for(let j=0;j<3;j++)
          m.sweep([[...end,.014,c],[end[0]+d*(.021+.018*j),end[1]+.064-.016*j,end[2]-.037,.001,trim]],5);
      }
      if(!weevil)m.curve([[.056*d,-.044,.108,.034,c],[.061*d,-.094,.166,.019,root],
        [.009*d,-.099,.178+.036*hit,.002,dark]],6);
      if(stock==='kopi_grinder')mandible(m,d,hit,c,trim);
      if(horn)m.curve([[d*.084,.02,.062,.049,root],[d*.247,.155,.174,.071,c],
        [d*.207,.279,.249,.048,trim],[d*.061,.313*fan,.171,.001,root]],9);
      if(stock==='kilnback_beetle')m.sweep([[d*.08,.078,.039,.036,root],[d*.129,.167,.08,.014,c],
        [d*.111,.201,.111,.001,trim]],6,true);
    }
    if(weevil){
      m.curve([[0,.023,.075,.068,c],[0,.083,.238,.047,c],
        [0,.048,.356,.041,trim],[0,-.021,.424,.034,root],[0,-.137,.461,.031,c]],8);
      for(const d of sides)m.sweep([[0,-.113,.448,.03,root],[d*.039,-.151,.48,.021,root],
        [d*.014,-.186,.497,.002,trim]],6,true);
    }
    if(horn)m.curve([[0,.081,.034,.061,c],[0,.21,.137,.046,root],[0,.376,.184,.027,trim],
      [0,.472,.102,.002,c]],8);
    if(ant){
      m.sweep([[.042,-.083,.166,.012,0x628126],[-.141,-.018,.207,.01]],5);
      // Fold the leaf around its midrib, a little off-square to the jaws.
      const blade=vane(m,[0,.21,.41,.68,.87,1].map(u=>{
        const x=-.082-.326*u*reach,y=-.054+.096*u+.026*Math.sin(3.14*u);
        const z=.198+.071*u+.011*step*u;
        const f=.119*Math.sin(3.14*u+.002);
        return [[x,y-f*.71,z-f*.45],[x+.037*f,y+f*.51,z+f*.38]];
      }),0x9ecb34,0x437415,{camber:.027,band:.047});
      m.sweep(Array.from({length:6},(_,j)=>[...blade(j*.2,.468,.003),.008-.0013*j,0xf0e368]),5);
      if(!m.coarse)for(const d of sides)for(let j=0;j<3;j++){
        const u=.117+j*.18;
        m.sweep([[...blade(u,.47,.006),.004,0xffe279],
          [...blade(u+.062,.471+.18*d,.006),.002,0xd3e77e],
          [...blade(u+.214,.498+.433*d,.003),.001,trim]],4,true);
      }
      if(stage||habitat){
        m.group(-.062,-.058,.192,0,()=>{
          const end=stage==='elder'?.169:.109;
          for(const d of sides)vaneTip(m,[0,0,0],[d*.163,.061,.034],
            [d*(.282+end*.52),d<0?end:.042,.048],[d*.041,-.067,.017],0x88ac39,0x33681a);
        });
      }
    }
    if(roach){
      m.group(0,-.082,.199,0,()=>{
        m.lathe([[-.066,.042,.042,0xcb8a51],[-.058,.058,.058,pearl],[.056,.077,.077,pearl],
          [.068,.081,.081,0xfff4cd],[.069,.068,.068,0x452819],[.057,.063,.063,0x562313],[.056,0,0]],10);
        m.curve([[.069,.048,0,.009,pearl],[.111,.036,0,.012],[.109,.003,0,.011],[.061,-.019,0,.009]],5);
      },old?1.211:stage?1.059:.94,.192);
    }
  },1,(weevil?.014:roach?-.029:.06)+(weevil?-.014:roach?.092:.221)*hit);
}
