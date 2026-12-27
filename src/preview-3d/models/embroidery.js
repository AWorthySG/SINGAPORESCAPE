import {bead,gleam,gold,ink,pearl,rigid,sides,tau} from './figure.js';
import {inlay,petal} from './etching.js';

function pinion(m,p,d){
  // Deep flight feathers sit behind the smaller, overlapping coverts.
  for(let i=0;i<8;i++){
    const t=i/7,x=d*(.256+.511*t),y=-.484+.873*t*t;
    const base=[d*(.086+.252*t),-.036+.223*t,0];
    const bend=.127*(.82-t);
    m.sweep([[...base,.031,p.shadow],[x*.796+bend*d,y*.371,-.064,.081,i%2?p.c:p.shine],
      [x*.917,y*.778,-.098,.064,p.edge],[x,y,-.162,0]],7);
    m.curve([[...base,.015,p.shadow],[x*.811+bend*d,y*.391,-.128,.01,p.edge],
      [x*.942,y*.819,-.165,.002]],5);
  }
  for(let row=0;row<2;row++)for(let j=0;j<5;j++){
    const t=j/4,k=row?.63:.89;
    const x=d*(.127+.526*t)*k,y=(-.396+.617*t*t)*k;
    m.sweep([[.057*d,0,-.041-row*.084,.048,p.edge],
      [x*.631,y*.42+.012,-.116-row*.062,.081,row?p.c:p.shadow],
      [x,y,-.163-row*.05,0]],6);
    if(row)bead(m,x*.71,y*.486,-.255,.024,j%2?p.gem:p.edge);
  }
  for(let j=0;j<4;j++)petal(m,d*.053,.017,-.179,.044,.338-.056*j,j%2?p.gem:p.edge,-d*(.217+.197*j));
}
export function wings(m,p,{time,walk=0,release=0}){
  const flex=.1*Math.sin(time*(3+walk*4))+.319*release;
  for(const d of sides)m.group(d*.054,.674,-.431,d*(.148+.133*walk+flex),()=>{
    rigid(m,'wing/'+p.id+'/'+d,part=>pinion(part,p,d));
  },1,.067,-d*(.13*walk+.116*flex));
  m.group(0,.641,-.682,Math.PI,()=>{
    m.ellipsoid(0,0,0,.131,.152,.052,p.shadow,11,6);
    m.ellipsoid(0,0,.042,.092,.097,.032,p.c,8,5);
    inlay(m,0,0,.076,.091,p);
  });
}

function sash(m,p,{time,walk,stride=0,release=0},d){
  const at=(u,t,h=0)=>{
    const x=d*(.098+t*.145+u*(.093+.026*t));
    return [x-.083*stride*t*t,.548-(d<0?.457:.415)*t+.041*t*Math.abs(u)+
      .043*walk*Math.sin(7*time+t)*t,-.427-(.114+.111*walk+.108*release)*t
      +.011*Math.cos(3*u+t)+.052*t*Math.sin(4*time+t*3+d)-h];
  };
  for(let j=0;j<9;j++)for(let i=-3;i<3;i++){
    const c=j===7||i===-3||i===2?p.edge:j===8?p.shadow:(i+6)%3?p.c:p.shine;
    const a=i/3,b=(i+1)/3,t=j/9,t2=(j+1)/9;
    m.quad(at(a,t),at(b,t),at(b,t2),at(a,t2),c);
    if(i===0&&j>1&&j<7) {
      const u=.248+.09*(j%2);
      m.quad(at(0,t,.015),at(u,t+.055,.013),at(0,t2,.012),at(-u,t+.055,.013),j%2?p.edge:p.gem);
    }
  }
}
export function tied(m,p,motion){
  for(const d of sides){
    sash(m,p,motion,d);
    m.curve([[d*.316,.74,-.286,.044,p.shadow],[d*.192,.589,-.411,.067,p.c],[0,.514,-.496,.066,p.edge]],9);
    m.group(.152*d,.606,-.466,0,()=>{
      m.ellipsoid(0,0,0,.151,.097,.061,p.c,10,6);
      m.ellipsoid(.021*d,.009,-.046,.094,.041,.022,p.shadow,9,5);
    },1,0,d*.38);
  }
  m.group(0,.554,-.486,Math.PI,()=>{
    m.block(0,0,0,.173,.133,.121,p.shadow,.024);
    inlay(m,0,0,.065,.082,p);
  });
}

// All these points are cloth coordinates. Moving the cloth moves the
// thread and the hem together without relying on a rigid decal.
export function embroidery(p,pen){
  const {panel,ribbon,gem,rays}=pen;
  const {base:b,mark,edge:e,gem:g,shadow:dark,job,season,theme}=p;
  const eye=(x,y,rx,ry,c,h=.022,n=10)=>{
    const pt=i=>[x+rx*Math.sin(tau*i/n),y+ry*Math.cos(tau*i/n)];
    for(let i=0;i<n;i++)panel([[x,y],pt(i),pt(i+1)],c,h);
  };
  const drop=(x,y,w,h,c,z=.024)=>{
    panel([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c,z);
  };
  const plume=(x,y,a,w,h,c,z=.023)=>{
    const at=(u,v)=>[x+w*u*Math.cos(a)+h*v*Math.sin(a),y+w*u*Math.sin(a)-h*v*Math.cos(a)];
    panel([at(0,0),at(1,.43),at(0,1),at(-1,.43)],c,z);
  };
  const crescent=(x,y,r)=>{
    const q=(i,d)=>{
      const a=-.838+i*.279,t=d?.217:0;
      return [x-r*Math.cos(a)+r*t*Math.sin(i*Math.PI/17),y+r*Math.sin(a)];
    };
    for(let i=0;i<17;i++)panel([q(i,0),q(i+1,0),q(i+1,1),q(i,1)],i<5?gleam:pearl,.028);
  };
  const spark=(x,y,r)=>{
    gem(x,y,r,6,e,.03);
    eye(x,y,r*.437,r*.437,g,.043,8);
  };
  const spiral=(x,y,n=3,r=.441)=>{
    for(let j=0;j<n;j++){
      const a=tau*j/n;
      const path=Array.from({length:16},(_,i)=>{
        const b=a+i*.164,u=r*(i+1)/16;
        return [x+u*Math.sin(b),y+u*Math.cos(b)];
      });
      ribbon(path,.043,j%2?e:g);
    }
    eye(x,y,.084,.084,pearl,.033);
  };
  const flower=(x,y,r,n=7)=>{
    for(let i=0;i<n;i++)plume(x,y,i*tau/n,.267*r,r,i%2?g:e);
    eye(x,y,.251*r,.251*r,dark,.031);
    gem(x,y,.156*r,5,gleam,.039);
  };
  if(b==='batik_cape'||b==='songket_cape'){
    for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
      const x=.318*i,y=.289*j+.046*(i%2);
      if(b==='batik_cape')flower(x,y,.134+(i===0?.031:0),i%2?5:6);
      else{
        drop(x,y,.151,.144,e);drop(x,y,.121,.119,dark,.028);
        gem(x,y,.091,4,i%2?e:gleam,.036);
      }
    }
    return true;
  }
  if(b.includes('eclipse_hydra')||b.includes('moonwake')||b==='eclipse_cape'||p.kind==='monsoon'&&mark==='moon'){
    crescent(0,-.04,.361);
    if(b.includes('eclipse_hydra'))for(const d of sides)crescent(.447*d,-.183,.156);
    for(let i=0;i<5;i++)gem(.13+.103*Math.sin(i*1.257),.033+.113*Math.cos(i*1.257),.032,5,g);
    return true;
  }
  if(b.includes('orchid_mirage')||b==='shadow_cloak'||mark==='wings'&&p.kind==='monsoon'){
    for(const d of sides){
      panel([[0,-.049],[.242*d,-.323],[.556*d,-.336],[.481*d,.036],[.177*d,.119]],e);
      panel([[0,.074],[.369*d,.153],[.396*d,.353],[.193*d,.339]],g);
      plume(.073*d,.021,.982*d,.076,.451,dark,.032);
      eye(.38*d,-.217,.057,.057,g,.041);
      ribbon([[0,-.176],[.134*d,-.283]],.016,e);
    }
    drop(0,0,.06,.251,gleam,.044);
    return true;
  }
  if(b.includes('pepper_viper')||b.includes('dragon_of_first_light')||b.includes('equinox_merlion')){
    const horns=b.includes('first_light');
    for(const d of sides) {
      const f=horns?1:-1;
      panel([[.161*d,.128*f],[.431*d,.061*f],[.486*d,-.254*f],[.352*d,-.416*f],
        [.336*d,-.142*f],[.201*d,-.042*f]],horns?gold:pearl);
      if(!horns)ribbon([[.347*d,-.163],[.153*d,-.091],[.111*d,-.141]],.033,g);
    }
    if(horns||b.includes('merlion'))spark(0,-.034,.246);
    else ribbon([[0,-.022],[0,.206],[.063,.319]],.023,g);
    return true;
  }
  if(b.includes('ashen_huntsman')){
    for(const d of sides){
      eye(.25*d,.16*d,.196,.126,e);
      for(let i=0;i<4;i++)eye(.25*d+.109*(i-1.5),.16*d-.167-.065*Math.sin(Math.PI*i/3),.047,.065,g);
    }
    return true;
  }
  if(b.includes('hungry_typhoon')||b.includes('monsoon_cape')||b.includes('tempest_cape')||season==='peppermint'){
    spiral(0,0,season?7:3);
    return true;
  }
  if(b.includes('ink_emperor')||b.includes('astrologer')||b.includes('starlight')||b==='aworthy_cape'){
    const dots=[[-.501,.164],[-.414,-.13],[-.194,-.332],[.023,-.089],[.201,-.143],[.326,.164],[.142,.309]];
    ribbon(dots,.013,e);
    for(let i=0;i<dots.length;i++)gem(...dots[i],i===dots.length-1?.133:.076,i%2?4:6,i%2?gleam:g,.021);
    if(b.includes('ink_'))spiral(.302,-.073,2,.21);
    return true;
  }
  if(b.includes('seven_suns')){
    for(let i=0;i<6;i++)spark(.355*Math.sin(i*tau/6),.326*Math.cos(i*tau/6),.113);
    spark(0,0,.163);
    return true;
  }
  if(b.includes('cinnabar')){
    for(let j=0;j<4;j++)plume(-.213+.067*j,-.164,.236*(j-2),.045,.206,e);
    ribbon([[-.311,-.121],[-.142,-.211],[.143,-.184],[.278,-.068],[.311,.11],[.176,.237],[-.073,.264],[-.139,.176],[-.117,.077],[0,.044],[.107,.086]],.069,dark);
    eye(-.289,-.119,.13,.092,e,.042);
    eye(-.318,-.143,.033,.037,dark,.046);
    ribbon([[-.348,-.096],[-.473,-.042],[-.39,.021]],.016,pearl,.048);
    gem(-.309,.169,.099,7,e);
    return true;
  }
  if(b.includes('crown_of_currents')){
    const path=[];
    for(let i=0;i<25;i++){
      const x=i/20-.6,y=.091*Math.sin(x*9);
      path.push([x,y]);if(!(i%4))drop(x,y+.227,.091,.073,g);
    }
    for(const d of sides)ribbon(path.map(([x,y])=>[x,y-.131+.079*d]),.046,d<0?e:pearl);
    return true;
  }
  if(b.includes('bauxite_guard')){
    for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
      const x=i*.256,y=j*.236+(i%2)*.063;
      panel([[x-.117,y-.08],[x+.117,y-.08],[x+.096,y+.036],[x,y+.114],[x-.096,y+.036]],(i+j)%2===0?e:g);
      drop(x,y,.081,.066,dark,.032);
    }
    return true;
  }
  if(b.includes('banyan')||b.includes('macritchie')||b.includes('verdant')||job==='ranger'){
    for(const d of sides)for(let i=0;i<3;i++){
      const y=-.29+i*.145;
      plume(0,y+.153,d*(.98+i*.086),.063,.288+.083*i,i%2?e:g);
      ribbon([[0,.219],[.051*d,.293],[d*(.102+i*.114),.361],[d*(.136+i*.129),.432]],.012,e);
    }
    ribbon([[0,-.271],[0,.268]],.021,gleam);
    return true;
  }
  if(season==='robin'||season==='penguin'||theme==='sunbird'||b.includes('perak_hornbill')||p.kind==='monsoon'&&mark==='bird'){
    const penguin=season==='penguin';
    for(const d of sides)plume(.11*d,0,d*1.416,.104,.408,e);
    eye(0,.093,.239,.245,pearl,.026);
    eye(0,.107,.158,.191,penguin?gleam:0xe24733,.033);
    eye(0,-.146,.182,.191,penguin?ink:dark,.04);
    for(const d of sides)eye(.066*d,-.166,.035,.043,pearl,.044);
    panel([[-.063,-.109],[.063,-.109],[0,-.028]],gold,.046);
    return true;
  }
  if(b.includes('moonlit_siren')||theme==='ferry'||p.kind==='monsoon'&&mark==='sail'){
    if(theme==='ferry'||p.kind==='monsoon'&&mark==='sail'){
      panel([[-.284,.061],[.323,.061],[.19,.162],[-.171,.162]],e);
      panel([[-.275,.013],[-.047,-.322],[-.047,.013]],pearl);
      panel([[0,-.248],[.22,.013],[0,.013]],g);
    }else{
      for(let j=-3;j<=3;j++)plume(0,.156,j*.321,.078,.482,j%2?g:e);
      eye(0,.046,.098,.101,pearl,.046);
    }
    ribbon([[-.498,.287],[-.32,.234],[0,.305],[.25,.227],[.492,.283]],.033,pearl);
    return true;
  }
  if(b==='lantern_cape'||theme==='lantern'||p.kind==='monsoon'&&mark==='lamp'){
    eye(0,-.084,.34,.236,e);
    eye(0,-.085,.162,.237,g,.033);
    for(const d of sides)ribbon([[-.176,-.084+.266*d],[.176,-.084+.266*d]],.031,dark);
    for(let i=-1;i<=1;i++)ribbon([[i*.077,.174],[i*.092,.387]],.021,e);
    return true;
  }
  if(b==='fire_cape'||b==='raid_ember_mantle'||b==='sunstone_cape'||job==='firefighter'){
    const flames=[[0,-.439],[.201,-.211],[.163,-.061],[.312,-.118],[.336,.142],
      [.166,.339],[0,.378],[-.216,.281],[-.296,.159],[-.236,-.149],[-.162,.059],[-.11,-.043]];
    for(let j=0;j<flames.length;j++)panel([[0,.086],flames[j],flames[(j+1)%flames.length]],j%2?gold:e);
    drop(0,.096,.151,.244,0xff521d,.029);
    drop(.02,.18,.089,.141,gleam,.039);
    return true;
  }
  if(job==='barber'){
    for(const d of sides){
      eye(.185*d,.24,.111,.093,e);eye(.185*d,.24,.068,.048,dark,.041);
      plume(.149*d,.19,-d*.647,.043,.682,pearl);
    }
    gem(0,-.007,.065,6,g,.045);return true;
  }
  if(job==='karung_guni'||b==='mosquito_net_cape'){
    for(let j=-3;j<=3;j++){
      ribbon([[-.813,.123*j],[.81,.123*j]],.021,j%2?e:g);
      ribbon([[.206*j,-.429],[.206*j,.433]],.016,j%2?g:e);
    }
    return true;
  }
  if(job==='lancer'||job==='knight'||job==='zealot')return false;
  if(b==='champions_cape'||b==='warlord_cape'||b==='expedition_melaka'){
    for(let j=-1;j<=1;j++)plume(.211*j,.146,j*.469,.151,.479-.071*Math.abs(j),e);
    panel([[-.281,.047],[.281,.047],[.281,.199],[-.281,.199]],e);
    gem(0,.056,.147,5,g,.028);
    ribbon([[-.289,.297],[.289,.297]],.024,pearl);return true;
  }
  if(season==='star'||b==='pilgrim_cape'||mark==='sun'){
    rays(13,.195,.431,e);
    gem(0,0,.254,5,gleam);gem(0,0,.131,4,g,.029);return true;
  }
  flower(0,0,.382,theme==='lotus'?7:5+p.seed%6);
  for(const d of sides)gem(.496*d,0,.084,4,g);
  return true;
}
