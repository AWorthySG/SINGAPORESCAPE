import {vaneTip} from '../creatures/vanes.js';
import {bead,gem,loop,sides,brass,gold,gleam,cream,pink} from './forms.js';

// A heavy gilded stand. Attach the feet to the frame, independent
// of the glass which chips along its own seam.
export function bracket(m){
  for(const d of sides) {
    const arc=[[.208,-.249,-.052,.053],[.282,-.303,-.053,.041],
      [.342,-.46,-.101,.047],[.407,-.478,-.026,.041],[.456,-.433,.009,.029],[.414,-.417,.023,.009]];
    m.curve(arc.map(([x,y,z,r],i)=>[d*x,y,z,r,i%2?gold:brass]),8);
    const crescent=[];
    for(let i=0;i<=12;i++){
      const t=i/12,a=t*2.992-1.323;
      crescent.push([d*(.319+.167*Math.cos(a)),.351*Math.sin(a),-.039,
        .006+.045*Math.sin(t*Math.PI),i%3?0x633081:0x9d5ac9]);
    }
    m.curve(crescent,9);
    m.sweep(crescent.map(([x,y,z,r])=>[x,y,z+r*.91,.008,gleam]),6,true);
    gem(m,.465*d,.136,.003,.059,pink);
  }
  m.rod(0,-.368,-.064,0,-.484,-.039,.041,brass,8);
  m.frustum(0,-.507,-.033,.174,.068,.087,0x693272,13);
  m.frustum(0,-.55,-.033,.194,.178,.022,gold,13);
  m.frustum(0,-.578,-.033,.229,.186,.031,brass,13);
}
export function gyre(m,p){
  // Fine orbiting prisms stay in the same plane as the two large hands.
  m.group(0,0,-.019,0,()=>{
    loop(m,0,0,-.064,.562,.564,.019,0x4995ab,26);
    for(let j=0;j<3;j++){
      const a=j*2.094;
      m.group(0,0,0,0,()=>{
        m.lathe([[.425,0,0,0x3c87a6,-.064],[.526,.091,.092,0x388fae,-.064],
          [.583,.083,.073,0x79edea,-.064],[.683,0,0,cream,-.064]],5,false);
        bead(m,0,.545,.029,.027,gold);
      },1,0,a);
    }
  },1,.238,1.137*p.t+.733*p.drive);
}
export function heliotrope(m){
  // Twelve thorns mark the hours on a brass chapter ring.
  m.frustum(0,.096,0,.368,.439,.112,0x8b432b,20);
  m.frustum(0,.151,0,.449,.445,.031,gold,20);
  for(let j=0;j<12;j++)m.group(0,0,0,j*Math.PI/6,()=>{
    m.rod(0,.161,.343,0,.168,.431,.012,brass,6);
    m.sweep([[0,.141,.312,.053,0xa54727],[0,.168,.418,.046,gold],
      [0,j%2?.183:.267,.518,.003,gleam]],6,false);
  });
}
export function sunHands(m,p){
  for(const d of sides){
    for(let i=0;i<3;i++){
      const twist=.068*p.beat+.098*p.prep;
      vaneTip(m,[d*.111,.017,-.112],[d*.289,.153-i*.108,-.097],
        [d*(.638-i*.041),.113-i*.226+twist,-.115],[0,.104,.026],
        i%2?0xd7501d:0xf49b22,0xffda5b);
    }
  }
}
