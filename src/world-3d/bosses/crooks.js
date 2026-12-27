// The ghost is carried by a curtain of roots. The warden carries the tree
// on its knuckles. Their forked branches have different profiles in the sky.
import {shade,leaf,bead,loop,sides,gleam,cream,gold,brass} from './forms.js';
import {gaze,ink,sculpture} from './finish.js';
const umber=0x562516, light=0xf99437;
export function forks(m,p,s) {
  const fae=s.ghost,c=fae?0x603344:0xb74114,accent=fae?0xae7366:0xf39136;
  const knot=(x,y,z,a,r)=>{
    for(let i=-1;i<2;i++) {
      leaf(m,x,y,z,a+i*1.353,r*(1-.077*i),fae?i===0?0xa5b825:0x63701c:i===0?0xd3db10:0x88a419,-.371+.296*i,.341);
    }
  };
  for(const d of sides){
    const bend=(x,y,z,r=1)=>{
      m.group(x*d,y,z,-d*.259,()=>{
        const branch=[[0,0,0,.084,p.c],[.095*d,.111,-.04,.073,c],[.237*d,.123,-.047,.059,c],
          [.311*d,.205,-.094,.044,accent],[.307*d,.274,-.141,.03,c],[.398*d,.327,-.137,.015,c]];
        m.curve(branch,8);
        if(!m.coarse)m.curve(branch.map(([x,y,z,r],i)=>[x,y+.5*r,z+.82*r,r*(i>3?.06:.182),i<3?accent:cream]),5);
        m.curve([[.194*d,.112,-.046,.04,c],[.16*d,.197,-.036,.035,c],[.212*d,.262,.043,.021,accent],
          [.178*d,.34,.103,.019,c],[.235*d,.39,.108,.009,c]],7);
        knot(.234*d,.374,.095,d*1.318,.134);
        knot(.398*d,.322,-.137,d*.862,.149);
        m.curve([[.313*d,.196,-.096,.039,c],[.437*d,.164,-.132,.029,c],[.5*d,.197,-.05,.023,accent],
          [.548*d,.156,.038,.016,c],[.606*d,.177,.11,.008,c]],7);
        knot(.59*d,.179,.11,d*1.3,.145);
      },r);
    };
    bend(.006,-.041,.079,fae?1.007:.984);
    bend(.046,-.043,-.145,.772);
    if(fae){
      m.curve([[.032*d,-.147,.039,.081,c],[.218*d,-.039,.082,.067,c],
        [.43*d,.062,.102,.044,accent],[.528*d,.113,.182,.031,c],[.59*d,.103,.227,.011,umber]],8);
      knot(.58*d,.117,.219,d*1.963,.113);
    }
  }
}
// The ghost's face is a pointed ivory mask with the brows cut into the
// edge of the wood. Its side locks and crown follow the mask when it lunges.
export function spiritMask(m,p,chip){
  const hue=chip?0x776079:0xffe5cd,c=chip?0x503243:0x744350;
  m.lathe([[-.212,0,0,hue,0,.083],[-.128,.094,.042,hue,0,.061],[-.016,.166,.078,hue,0,.024],
    [.114,.189,.096,hue],[.16,.137,.059,hue],[.201,0,0]],14,true);
  for(const d of sides){
    m.curve([[0,.065,.072,.024,c],[.061*d,.153,.064,.052,shade(c,1.21)],[.137*d,.194,.023,.057,c],
      [.203*d,.206,-.103,.044,c],[.254*d,.25,-.183,.008,0xb5797e]],9);
    m.curve([[.017*d,.097,.102,.006,hue],[.101*d,.182,.081,.017,0xecbe91],[.179*d,.224,0,.012,hue],[.254*d,.248,-.177,.002,c]],6);
    m.curve([[.157*d,.017,.003,.027,0xb570a4],[.213*d,.036,-.037,.041,0xd692c1],[.251*d,.103,-.103,.003,hue]],7);
    m.group(.075*d,-.009,.084,d*.296,()=>{
      gaze(m,0,0,0,.044,0,0x361338,0);
      m.curve([[-.055*d,.023,.029,.011,ink],[.002*d,.038,.027,.019,ink],[.073*d,.087,.002,.007,ink]],7);
    });
    m.ellipsoid(.111*d,-.066,.083,.032,.018,.01,0xd49292,7,4);
    if(!m.coarse)m.curve([[.12*d,.104,.075,.01,0x95598a],[.079*d,.069,.082,.017,0x763a80],[.051*d,.049,.086,.004,0x511d71]],6);
  }
  m.tri([-.026,.078,.108],[0,.023,.119],[.026,.078,.108],chip?ink:0x673276);
  if(chip)m.curve([[0,.097,.117,.007,ink],[.031,.009,.117,.009,ink],[-.017,-.058,.122,.006,ink],[.017,-.156,.117,.004,ink]],5);
}
export function spiritBody(m,p,h) {
  const {beat,drive}=p;
  m.ellipsoid(0,h-.124,-.035,.227,.204,.216,0x341545,11,7);
  for(const d of sides){
    m.curve([[.092*d,h-.227,.13,.05,0x57205a],[.239*d,h-.306,.154,.046,0xe1c5fa],
      [.266*d,h-.392,.112,.032,0xc58cce],[.352*d,h-.41,.01,.043,0xffcbef],
      [.312*d,h-.527,-.124,.023,0xdfa6f2],[.36*d+.022*beat,h-.596,-.277,.028,0xd3acec],
      [.313*d,h-.764,-.363,.002,0x855a91]],8);
  }
  const total=m.coarse?7:13;
  for(let i=0;i<total;i++){
    const a=i*6.283/total,x=Math.sin(a),z=Math.cos(a),j=i%3;
    const tint=j===0?0xbd89d2:j===1?0x79377f:0x422251;
    const rows=[];
    for(let k=0;k<6;k++){
      const u=k/5,v=Math.sin(i*3.92+u*7.13+beat*.37),r=.134+.19*u;
      const R=[.045,.068,.052,.033,.027,.002][k];
      rows.push([x*(r+.081*v)+u*u*.091*beat,h+.061-u*(.674+.124*j)+.094*v,
        z*r-.692*u*u+.142*v*u+.137*drive,R,k===4?shade(tint,1.389):tint]);
    }
    m.curve(rows,7);
    if(!m.coarse)m.curve(rows.map(([x,y,z,w,t],k)=>[x-w*.643,y+.15*w,z+w*.621,w*(k>2?.31:.195),j===0?0xfac5ea:shade(t,1.433)]),5);
  }
}
export function spectralHand(m,p,x,y,z,d,h,chip){
  m.curve([[d*.127,h-.188,-.103,.049,0x512455],[.319*d,h-.232,.097,.064,0x713271],
    [x,y+.08,z,.049,0xaf73b9],[x+.014*d,y+.117,z+.161,.026,0xe5bfea]],8);
  if(chip)return;
  m.ellipsoid(x+.014*d,y+.124,z+.156,.092,.045,.094,0xe8c8f1,9,6);
  for(let i=-2;i<3;i++) {
    const k=x+.046*i+.019*d,reach=.327-.014*i*i;
    m.curve([[x+.033*i,y+.127,z+.175,.025,0xe1bef2],[k,y+.14,z+.257,.021,0xffddfa],
      [k+.018*i,y+.114,z+reach,.014,0xe8bef5],[k+.023*i,y+.061,z+reach+.001,.002,0xac72bf]],6);
  }
}
function mantle(m,d){
  for(let k=0;k<3;k++)for(let j=0;j<6;j++){
    const u=j/5,x=d*(.167+.287*u+.054*k),y=.736-.223*u-.058*k,z=.146-.124*k;
    const c=k===2?0x457738:j%3===0?0xb5ca1e:0x91a82b;
    m.curve([[x,y,z,.018,0x557226],[x+.052*d,y-.039,z+.033,.056,c],[x+.085*d,y-.09,z+.067,.037,shade(c,1.219)],
      [x+.096*d,y-.16,z+.097,.002,k===2?0x4b902e:0xcddd2d]],7);
  }
}
export function bellsleeves(m,p,d,h){
  const {beat,drive,prep}=p,delta=d<0?.23*prep-.016*drive:0,k=d<0?.311*drive:0;
  m.group(0,h-.671,0,0,()=>sculpture(m,'moss/'+d,q=>mantle(q,d)),1,.102*beat-.319*delta);
  m.curve([[.123*d,h-.094,0,.096,umber],[.319*d,h-.166,.021,.101,0xa54a1f],
    [.404*d,.351+.4*delta,.181+k*.51,.085,0xd46429],[.48*d,.153+delta,.241+k,.054,0x9a3811]],9);
  for(let j=-1;j<=1;j++) {
    const x=(.471+.103*j)*d,z=.341+k-.054*j;
    m.curve([[.405*d,.333+.431*delta,.174+.61*k,.042,0x7d2a0f],[x*.93,.201+delta,.283+k,.047,0xf27833],
      [x,.084+delta,z,.038,0xad471f],[x+.056*d,.019+delta,z+.043,.016,0xdb6e28]],8);
  }
  for(let j=-1;j<=1;j++){
    m.curve([[.011*d,h-.105,.45,.019,0xe5692a],[.098*d,h-.154,.45,.021,light],
      [.18*d,h-.21+j*.023,.391,.039,0xd56220],[.253*d,h-.312+j*.056,.35,.038,0x9f431f],
      [.264*d,.172+j*.035,.386,.009,0xc87621]],8);
  }
}
export function chime(m,chip) {
  for(const d of sides)for(let j=0;j<(chip?2:5);j++){
    m.group(d*(.014+.032*j),-.021-.03*j,0,j%2?1.063:0,()=>loop(m,0,0,0,.017,.027,.006,brass,7),1,0,.714*d);
  }
  if(chip)return;
  m.lathe([[-.256,.157,.157,umber],[-.291,.168,.168,0xff9c00],[-.276,.176,.176,gleam],
    [-.249,.147,.147,brass],[-.234,.144,.144,0xffbe13],[-.101,.117,.117,0xffb91e],
    [-.077,.081,.081,gleam],[-.063,0,0]],15,true);
  for(let i=0;i<8;i++) {
    const a=i*.7854;
    m.group(.125*Math.sin(a),-.161,.125*Math.cos(a),a,()=>{
      m.ellipsoid(0,.021,0,.033,.042,.009,brass,7,4);
      bead(m,0,.014,.006,.021,gold);
    });
  }
  m.frustum(0,-.295,0,.145,.144,.008,umber,14);
  bead(m,0,-.297,0,.047,gold);
  loop(m,0,-.058,0,.035,.042,.013,gold,10);
  m.ellipsoid(-.072,-.129,.093,.016,.036,.009,cream,7,5);
}
