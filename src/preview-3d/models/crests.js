import {badge,bead,gold,brass,gleam,steel,ink,silver,pearl,sides,stroke} from './figure.js';

// The half visor arches from each temple to the raised central spine.
// Draw the slots in this surface so the ends never float off the helmet.
export function visor(m,id) {
  const warm=id==='gladiator',dark=warm?0x8e441e:0x334667;
  const pale=warm?0xffe083:0xf4f6f8,mid=warm?0xf9a326:0x93abc5;
  const metal=warm?0xf99f21:0x57719b;
  const clips=[0,.064,.161,.256,.79,.866,.938,1];
  const tones=[dark,pale,mid,metal,mid,pale,dark];
  const angle=Math.PI/28;
  const pt=(a,t,z=0)=>{
    const c=Math.cos(a),s=Math.sin(a),arch=(warm?.043:.172)*(1-Math.abs(a)*.611);
    const r=.45-.094*t+.012*Math.sin(Math.PI*t)+z;
    return [s*r,1.243+c*.082+t*(.133+arch),c*(r*.942+.014-.012*t)];
  };
  for(let i=-13;i<13;i++)for(let j=0;j<7;j++){
    const a=i*angle,b=(i+1)*angle,t=clips[j],u=clips[j+1];
    m.quad(pt(a,t),pt(b,t),pt(b,u),pt(a,u),tones[j]);
  }
  for(let i=-4;i<=4;i++) {
    const a=i*.244;
    const opening=(angle,t)=>pt(a+angle,t,.007);
    const frame=[opening(0,.218),opening(-.077,.277),opening(-.077,.738),
      opening(0,.808),opening(.077,.738),opening(.077,.277)];
    for(let j=0;j<6;j++)m.tri(frame[j],frame[(j+1)%6],pt(a,.543,.013),ink);
    stroke(m,frame.slice(0,4),.0049,mid,4);
  }
  for(const d of sides) {
    m.group(.414*d,1.302,.124,1.03*d,()=>{
      m.rod(0,0,-.012,0,0,.051,.083,dark,14);
      m.rod(0,0,.044,0,0,.065,.065,mid,14);
      m.rod(0,0,.06,0,0,.069,.041,pale,12);
      bead(m,-.014,.021,.073,.011,pearl);
    });
    if(!warm)stroke(m,[[0,1.622,.36],[.169*d,1.569,.263],[.344*d,1.428,.242],
      [.413*d,1.339,.112]],.01,mid,6);
  }
  // A vaulted back joins the high lip to the shell so the crest can be
  // seen from above as well as when the player faces the camera.
  for(let i=-13;i<13;i++) {
    const p=j=>pt(j*angle,1);
    const q=j=>[.283*Math.sin(angle*j),1.505+.101*Math.cos(angle*j),.113*Math.cos(angle*j)];
    m.quad(p(i),q(i),q(i+1),p(i+1),metal);
  }
}
export function crest(m,id) {
  if(id==='lancer') {
    m.frustum(0,1.615,0,.11,.078,.104,steel,12);
    m.frustum(0,1.661,0,.082,.089,.049,silver,12);
    for(let j=-3;j<=3;j++) {
      const x=j*.033;
      const c=j%2?0x225fc8:j<0?0x142c9a:0x3980ef;
      m.curve([[x*.35,1.648,0,.031,0x144187],[x,1.792,-.037,.051,c],
        [x+.034,1.841-.009*j*j,-.169,.054,c],[x+.137,1.778,-.314,.05,c],
        [x+.192,1.696-.011*j*j,-.414,.028,c],[x+.235,1.687-.013*j*j,-.486,.001]],7);
    }
    return;
  }
  for(let j=-2;j<=2;j++){
    const a=j*.295;
    m.group(0,1.435,0,0,()=>{
      m.block(0,.192,0,.167,.063,.097,0xa7541d,.019);
      m.block(0,.211,0,.179,.045,.102,gold,.011);
    },1,a);
  }
  // Red horsehair splays across the crest at the top. Its broad side
  // remains visible when the player faces forward.
  for(let j=-7;j<=7;j++) {
    const colour=j%2?0xf34141:0xc11129;
    const u=j*.104;
    m.group(0,1.474,0,0,()=>{
      m.group(0,.205,0,0,()=>{
        m.sweep([[0,-.037,0,.035,0x95152b],[0,.07,0,.042,colour],
          [0,.194,0,.047,colour],[0,.218-.01*Math.abs(j),0,.032,0xff7846],
          [0,.229-.01*Math.abs(j),0,0]],7);
      },1,0,-u*.81);
    },1,u*.428-.297);
  }
}

export function ridge(m,id) {
  const maroon=id==='halberdier',dark=maroon?0x62162c:0x2c364e;
  const rim=maroon?0xe7a354:silver,mid=maroon?0xb5374d:0x69799a;
  const line=[[1.273,.378,.061],[1.316,.386,.135],[1.504,.299,.13],
    [1.622,.186,.108],[1.653,.011,.08],[1.584,-.18,.063],[1.4,-.323,.041]];
  for(const d of sides)for(let j=1;j<line.length;j++){
    const at=(i,w)=>{
      const [y,z,r]=line[i];
      return [r*w*d,y-.025*w,z-.044*w];
    };
    for(const [l,r,c] of [[0,.17,rim],[.17,.78,mid],[.78,1,dark]])
      m.quad(at(j-1,l),at(j-1,r),at(j,r),at(j,l),c);
  }
  if(maroon)for(const d of sides)bead(m,d*.379,1.291,.156,.051,gold);
}
export function headband(m,id) {
  const corsair=id==='corsair',paladin=id==='paladin',warm=id==='berserker';
  if(warm){
    stroke(m,[[0,1.299,.378],[0,1.476,.293],[0,1.591,.139],[0,1.603,-.021]],.041,brass,7);
    for(const d of sides)stroke(m,[[.036*d,1.309,.383],[.034*d,1.488,.304],[.021*d,1.583,.169]],.009,gold,6);
    for(const [y,z] of [[1.383,.381],[1.514,.309]])bead(m,0,y,z,.027,gleam);
  }
  if(paladin) {
    m.group(0,1.371,.358,0,()=>{
      m.block(0,0,0,.144,.144,.034,brass,.015);
      m.block(0,0,.013,.12,.12,.032,gold,.014);
      const q=i=>[.057*Math.sin(i*1.571+.785),.057*Math.cos(i*1.571+.785),.036];
      for(let i=0;i<4;i++)m.tri(q(i),q(i+1),[0,0,.068],i===3?pearl:i===0?gleam:i===1?0xffaa21:0xffdd62);
    },1,0,Math.PI*.25);
  }
  if(corsair) {
    for(let j=-1;j<=2;j++){
      const s=j*.026;
      m.curve([[.298,1.446,.054,.018,0x075665],[.332,1.612+s,.043,.043,j%2?0x0eafb3:0x6defd4],
        [.463,1.72+s,.015,.055,0x119ea7],[.613,1.711+s,0,.036,0x037689],[.712,1.633+s,-.014,.003]],8);
    }
    m.rod(.3,1.468,.084,.408,1.682,.061,.01,gleam,6);
  }
}

// A soft brim curled up opposite the fall of the hat. A thin strip of
// satin follows the roll instead of being painted onto the crown.
export function enchanted(m,witch,main,dark) {
  const d=witch?-1:1;
  const brim=(i,j)=>{
    const a=i*Math.PI/18;
    const [w,z,y]=[[.308,.297,-.033],[.536,.484,-.021],[.557,.491,-.005],
      [.549,.486,.009],[.501,.462,.019],[.32,.319,.056]][j];
    const outside=j&&j<5?1:.15;
    return [w*Math.sin(a),y+outside*((witch?.102:.074)*Math.max(0,Math.sin(a)*d)**4+
      .034*Math.sin(a*2+.29)-.031*Math.cos(a)),z*Math.cos(a)];
  };
  for(let i=-18;i<18;i++)for(let j=0;j<5;j++)
    m.quad(brim(i,j),brim(i+1,j),brim(i+1,j+1),brim(i,j+1),[dark,brass,gold,dark,main][j]);
  m.lathe([[.022,.368,.346,dark],[.047,.372,.349,brass],[.058,.369,.344,gold],
    [.108,.348,.322,gleam],[.12,.343,.319,dark],[.142,.325,.309,main],
    [.241,.26,.232,main,-.013,0,.037*d],[.323,.181,.172,main,-.018,0,.119*d],
    [.371,.111,.126,main,-.026,0,.18*d],[.387,.021,.013,main,-.026,0,.223*d],
    [.388,0,0]],24,true);
  m.curve([[.134*d,.275,-.041,.119,main],[.223*d,.31,-.034,.091,main],
    [.322*d,.284,-.024,.063,main],[.385*d,.171,.018,.027,dark],[.39*d,.135,.027,.011]],12);
  const location=witch?[-.081,.241,.237]:[.399,.158,.09];
  m.group(...location,0,()=>{
    badge(m,0,0,0,.134,brass,5);
    badge(m,0,.006,.012,.116,gold,5);
    bead(m,0,.005,.055,.027,gleam);
  },witch?.72:1.026);
  if(!witch) {
    m.rod(.39,.178,.022,.403,.176,.091,.016,gold);
    badge(m,-.123,.162,.28,.04,gold,5);
    badge(m,.067,.221,.246,.029,gold,4);
  }else{
    m.rod(-.388,.147,.023,-.405,.082,.061,.011,gold,6);
    bead(m,-.404,.079,.06,.029,gleam);
    badge(m,.106,.182,.287,.03,gold);
  }
  for(const s of sides) {
    const line=[];
    for(let i=0;i<12;i++)line.push(brim(s*(i+2),3));
    stroke(m,line,.005,gold,5);
  }
}
