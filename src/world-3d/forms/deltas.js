import {vane,vaneTip} from '../creatures/vanes.js';
import {rosette} from '../creatures/contour.js';
import {badge} from '../../preview-3d/models/figure.js';
import {shade,sides,dark,pearl} from '../creatures/shapes.js';

const morphs={
  // span, leading curve, aft, sweepback, wave, lag, tip, sting height, turn
  estuarine_stingray:[.667,.603,.653,-.054,.143,.218,.035,.433,-.217],
  elder_estuarine_stingray:[.616,.813,.492,-.224,.242,-.486,-.027,.218,.341],
  ancient_estuarine_stingray:[.767,1.152,.721,.107,.139,.826,.131,.136,-.619],
  wildform_estuarine_stingray:[.598,.523,.407,-.166,.232,-1.363,.044,.39,.473],
  wildform_elder_estuarine_stingray:[.726,.886,.914,-.012,.189,1.819,-.063,.616,-.258],
  wildform_ancient_estuarine_stingray:[.684,1.614,.822,-.203,.331,.938,.186,.317,.577],
  stormglass_ray:[.846,1.419,.623,-.174,.204,2.312,.196,.541,-.352],
  id_sekupang_ray:[.754,.373,.743,-.039,.171,1.049,.326,.429,-.467]
};
export function rayShape(p){
  return morphs[p.form?.id]||morphs[p.key]||morphs.estuarine_stingray;
}
export function wingMembrane(m,p,d,shape,c,spots){
  const [span,fore,aft,back,wave,lag,hook]=shape;
  const rows=[],n=m.coarse?10:21;
  const glass=p.key==='stormglass_ray',jetty=p.key==='id_sekupang_ray';
  for(let i=0;i<=n;i++){
    const u=i/n,x=d*(.013+span*u);
    const swish=Math.sin(4.739*p.t-3.831*u+lag+.146*d);
    const y=.011+.043*Math.sin(u*Math.PI)+(wave*swish-.147*p.hit)*u**1.746+hook*u**6;
    const front=.367*(1-u)**fore+.043*Math.sin(3.142*u);
    const rear=-.406*(1-u)**aft+.018*Math.sin(6.283*u);
    const z=back*u+.047*swish*u;
    const tip=jetty?1-u**6:1;
    rows.push([[x,y-.036*(1-u),rear+z],[x,y+.024*swish*tip,front+z+.014*tip]]);
  }
  const wing=vane(m,rows,c,jetty?0x9be2fa:shade(c,.662),{axis:[0,1,0],camber:.082,vein:shade(c,1.153),band:.074});
  if(jetty){
    const edge=[];
    for(let i=0;i<=n;i++){
      const u=i/n,s=Math.sin(u*Math.PI);
      const [x,y,z]=wing(u,1);
      edge.push([[x,y,z],[x-d*.034*s,y-.096*s,z-.037-.046*s]]);
      if(i%3===0&&u<.902){
        const a=wing(u,.829,.007);
        m.ellipsoid(...a,.024,.009,.031,0xabfff0,8,4);
        const b=wing(u+.044,.294,.006);
        m.ellipsoid(...b,.015,.009,.02,0x71e6fd,7,4);
      }
    }
    vane(m,edge,0xd7faff,0x85d9ff,{axis:[0,0,1],camber:.026});
    const dart=wing(.259,.883,-.034);
    vaneTip(m,dart,[dart[0]+.009*d,dart[1]-.078,dart[2]+.042],
      [dart[0]-.057*d,dart[1]-.183,dart[2]+.079],[d*.046,0,.039],0xe6faff,0x67c6ee);
  }
  const ribs=m.coarse?3:p.form?.rays+4||7;
  for(let j=0;j<ribs;j++){
    const u=.174+.707*j/ribs;
    m.sweep([[...wing(u,.914,.004),.002,spots],[...wing(u+.052,.572,.007),.004,shade(c,1.14)],
      [...wing(u+.033,.089,.007),.001,spots]],4);
  }
  for(let j=0;j<5;j++){
    const u=.309+.121*j;
    const [x,y,z]=wing(u,.476+.148*(j%2),.006);
    if(glass){
      badge(m,x,y,z,.052-.004*j,spots,4);
    }else{
      m.ellipsoid(x,y,z,.047-.005*j,.013,.04-.004*j,spots,8,4);
      if(!m.coarse)m.ellipsoid(x,y+.004,z,.026-.004*j,.011,.021-.003*j,shade(c,1.277),7,4);
    }
  }
  if(glass||p.form?.stage==='ancient'){
    const qty=glass?5:3;
    for(let i=0;i<qty;i++){
      const u=.893-.096*i,t=wing(u,.186);
      const x=t[0]+d*(.148+.047*i);
      const h=(glass?.277:.084)-.024*i;
      vaneTip(m,t,[x,t[1]+h*.473,t[2]-.106],
        [x+d*.102,t[1]+h,t[2]-.186-.027*i],[.034*d,.012,.085],i%2?c:spots,shade(c,.627),[0,1,0]);
    }
  }
}
export function spine(m,p,shape,c,spots,skin){
  const [,,,,,lag,,height,turn]=shape;
  const glass=p.key==='stormglass_ray',jetty=p.key==='id_sekupang_ray';
  const tail=[];
  for(let i=0;i<=17;i++){
    const u=i/17,s=u*3.531;
    const flick=Math.sin(4.041*p.t-5.788*u+lag);
    const x=turn*u**1.37+.122*flick*u;
    const y=.023+height*(1-Math.cos(2.944*u))*.5+.201*p.hit*Math.sin(Math.PI*u);
    const z=-.334-.471*Math.sin(s*.826)+.496*u**2*p.hit;
    const r=i===17?.001:.042*(1-u)**1.718+.007;
    const hook=jetty&&i>7?(i-7)**2*.047:0;
    tail.push([x+.127*Math.sin(hook),y+(jetty&&i>9?.117*(1-Math.cos(hook)):0),z,
      i===17&&jetty?.021:r,i>15?dark:i%4===1?spots:c]);
  }
  if(jetty)m.curve(tail,9);else m.sweep(tail,m.coarse?6:9,true);
  if(jetty){
    m.ellipsoid(...tail[17].slice(0,3),.047,.032,.039,shade(c,1.116),10,5);
  }else for(const d of sides){
    const [x,y,z]=tail[14];
    m.sweep([[x,y,z,.016,dark],[x+.019*d,y+.018,z+.063,.017,spots],
      [x+.046*d,y+.077,z+.097,.001,dark]],6);
  }
  if(glass||jetty||p.form?.stage==='elder'){
    for(let n=0;n<(jetty?2:5);n++){
      const t=skin(-.319+.083*n,0).slice(0,3);
      vaneTip(m,t,[0,t[1]+.058+n*.009,t[2]-.061],
        [0,t[1]+(glass?.136:.084),t[2]-.142],[0,.026,.037],spots,c,[1,0,0]);
    }
    if(glass)rosette(m,skin,.023,0,.108,.296,0x285482,pearl);
  }
}
