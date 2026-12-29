import {undyed} from '../paint/palette.js';
import {sides,shade,pearl} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {ruff} from '../creatures/detail.js';

// Spine of a trailing tail in the local sagittal frame. The animal
// makes the turn at the hip first. A small wave then travels to the tip.
const paths={
  macaque:[[.02,.146,-.363],[.179,.101,-.451],[.351,.147,-.439],
    [.49,.283,-.384],[.483,.459,-.321],[.351,.497,-.249],[.289,.416,-.19]],
  young:[[.026,.189,-.354],[.111,.151,-.415],[.322,.183,-.417],
    [.421,.287,-.383],[.422,.408,-.314],[.37,.468,-.259]],
  wild:[[.047,.177,-.303],[.226,.169,-.446],[.436,.207,-.478],
    [.562,.368,-.422],[.571,.594,-.362],[.469,.751,-.313],[.364,.773,-.256]],
  feral:[[.029,.216,-.389],[.17,.194,-.549],[.338,.249,-.57],
    [.612,.309,-.55],[.728,.469,-.449],[.712,.569,-.416]],
  elder:[[.083,.107,-.331],[.195,.073,-.358],[.369,.081,-.302],
    [.439,.148,-.196],[.412,.204,-.051],[.408,.186,.02],[.469,.127,.073]],
  dire:[[.01,.238,-.33],[.127,.231,-.426],[.286,.312,-.479],[.392,.544,-.467],
    [.374,.756,-.392],[.456,.87,-.251],[.562,.932,-.156]],
  langur:[[.026,.163,-.374],[.139,.111,-.49],[.297,.117,-.544],
    [.524,.287,-.536],[.566,.584,-.498],[.542,.766,-.447],[.609,.938,-.397],[.712,1.006,-.299]],
  leafOld:[[.071,.126,-.324],[.268,.104,-.463],[.44,.186,-.522],[.521,.388,-.467],
    [.51,.566,-.421],[.597,.651,-.406],[.713,.637,-.289],[.771,.49,-.196]],
  leafAncient:[[.039,.169,-.419],[.207,.144,-.568],[.418,.266,-.625],[.49,.526,-.594],
    [.443,.767,-.543],[.297,.979,-.406],[.116,1.023,-.274],[.031,.997,-.199]]
};

export function simianTail(m,p,leaf,y,c,k){
  const {stage,habitat}=p.form||{};
  const kind=leaf?(stage==='elder'?'leafOld':stage==='ancient'?'leafAncient':'langur'):stage;
  const path=paths[kind]||paths.macaque;
  const d=habitat?-1:1;
  const rows=[[0,y-.126,-.166,leaf?.042:.059,c]];
  for(let i=0;i<path.length;i++){
    const u=(i+1)/path.length,[x,h,z]=path[i];
    const swing=.056*Math.sin(3.87*p.t-u*2.118);
    const ink=leaf&&i%3===1?pearl:i%2?k:c;
    rows.push([d*(x+u*(swing+.067*p.step+(habitat?.194:0))),h*(habitat?1.118:.997)+.038*u*p.hit,
      z-.038*u*Math.cos(3.87*p.t),(.05-.042*u*u)*(leaf?.741:1),ink]);
  }
  // Round tight turns before the spline samples them. Keep both
  // endpoints so the root cannot wander away from the pelvis.
  const rounded=[rows[0]];
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    for(const u of [.226,.774])rounded.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,
      a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u,u<.5?a[4]:b[4]]);
  }
  rounded.push(rows.at(-1));
  m.sweep(rounded,m.coarse?6:9,true);
}

export function simianProfile(m,p,c,fur,leaf,ape){
  const {stage,habitat}=p.form||{};
  const ancient=stage==='ancient',old=stage==='elder';
  if(leaf){
    const h=ancient?.489:old?.318:.397;
    for(let i=-2;i<=2;i++){
      const x=.051*i;
      m.curve([[x,.137,-.011,.058,c],[x*.91,.222,.027,.047,fur],
        [x*.683,.228+(h-.251)*.664,.033,.031,c],
        [x*.491,h-i*i*.041,-.071-.036*i,.001,i?fur:shade(c,.53)]],7);
    }
    for(const d of sides){
      m.curve([[d*.049,.029,.216,.012,pearl],[d*.083,.089,.199,.017,pearl],
        [d*.143,.093,.161,.019,pearl],[d*.188,.059,.114,.004,pearl]],7);
      for(let i=0;i<(old?4:2);i++){
        const x=d*(.143+.022*i);
        vaneTip(m,[x,-.04,.089],[x*1.142,-.121,.133],
          [x*1.393,-.211-(old||habitat?.051:0),.082],[.036,.017,.021],
          i%2?fur:pearl,c);
      }
    }
  }else if(ape&&(old||ancient||habitat)){
    // A mature orangutan's cheek flanges soften towards the ear and
    // taper back into its long sideburns.
    const r=ancient?.152:old?.114:.079;
    for(const d of sides){
      m.group(d*.207,-.02,.101,d*.442,()=>{
        contour(m,[[-.096,0,0,0],[-.06,.094,-.158,.134],
          [-.018,r,-.211,.167],[.031,r*.961,-.193,.146],
          [.061,r*.678,-.136,.108],[.079,0,-.022,-.022]],0x774035,{back:c,belly:0x41212a,n:14});
        ruff(m,d*r*.578,-.113,.006,d*.754,.12,r*.821,ancient?.216:.15,c,fur,5);
      });
    }
  }else if(stage==='feral'||stage==='dire'||habitat&&!ape&&!stage){
    for(let i=-2;i<=2;i++){
      const h=stage==='dire'?.391:habitat?.323:.271;
      m.curve([[.043*i,.167,.057,.052,c],[.044*i,h*.756,.038,.046,fur],
        [.069*i,h-.019*i*i,-.17,.017,fur],[.074*i,h-.012*i*i,-.284,.001,c]],6);
    }
  }
}

export function forage(m,p,d,leaf){
  const {stage,habitat}=p.form||{};
  if(!leaf&&(stage==='young'||stage==='elder')){
    // Cupped fingers under a rambutan. Keep the ripe skin red even on
    // field forms with a strong tint on the coat.
    undyed(m,()=>{
      const r=stage==='young'?.081:.092;
      m.ellipsoid(0,.058,.121,r,r*1.139,r,0xb5371b,10,6);
      for(let j=0;j<(m.coarse?8:20);j++){
        const a=2.39*j,u=.92-1.845*j/(m.coarse?8:20),w=Math.sqrt(1-u*u);
        const x=Math.cos(a)*w*r,y=u*r,z=Math.sin(a)*w*r;
        m.sweep([[x*.791,.058+y*.87,.121+z*.792,.014,0xe33b1d],
          [x*1.139,.058+y*1.24,.121+z*1.136,.011,0xef5120],
          [x*1.311,.073+y*1.46,.121+z*1.372,.001,0xffc44b]],4,true);
      }
      vaneTip(m,[0,.139,.121],[.054*d,.196,.093],[.132*d,.19,.099],
        [.016*d,-.034,.012],0x83ad2f,0x366221);
    });
    return;
  }
  if(habitat&&!leaf&&stage==='wild'){
    for(let i=0;i<4;i++)vaneTip(m,[.01*d,0,.072],[d*(.126+i*.017),.122-.061*i,.115],
      [d*(.28+.024*i),.276-.145*i,.062],[.031*d,-.067,.03],i%2?0xa1cc3a:0x659a23,0x355212);
    return;
  }
  m.curve([[-.037*d,-.061,.032,.011,0x3d651d],[.078*d,.07,.103,.01,0x598826],
    [.193*d,.176,.105,.004,0x92ad21]],5);
  for(let i=0;i<4;i++){
    const x=d*(.044+i*.041),y=.038+.037*i,a=i%2?1:-1;
    vaneTip(m,[x,y,.092],[x+d*.083,y+a*.033,.117],
      [x+d*.137,y+a*.101,.078],[.041*d,-.036*a,0],i%2?0xb8d744:0x83a329,0x366027);
  }
}
