import {bead,ice,sides,cream} from './forms.js';
const dark=0x202135,wet=0x3e4c73,bolt=0x7aafff;
// A lightning-shaped stripe is a highlight in the coat, including at rest.
export function flash(m,route){
  m.sweep(route.map(([x,y,z],i)=>[x,y,z,i===0||i===route.length-1?.002:.014,0x385be6]),5);
  m.sweep(route.map(([x,y,z],i)=>[x,y+.003,z+.006,i===0||i===route.length-1?.001:.009,i%2?ice:bolt]),5);
}
function droplet(m,x,y,z,r){
  m.curve([[x,y+.055*r,z,.001,ice],[x,y+.009*r,z,.014*r,0x78aaff],
    [x,y-.009*r,z,.019*r,0x4670e4],[x,y-.03*r,z,.003,0x153c90]],7);
  bead(m,x-.005*r,y-.012*r,z+.013*r,r*.008,cream);
}
export function stormTrain(m,p,y,wave){
  const u=p.beat*.033,x=.299+wave;
  const h=y+.444+.091*p.beat-.104*p.drive;
  m.curve([[0,y,-.321,.064,dark],[.083,y+.087,-.568,.067,dark],[.21,y+.268,-.632,.058,wet],
    [x,h,-.603,.092,0x2f3755],[x-.113,h+.063,-.544,.086,wet],[x-.21,h+.037,-.477,.109,dark],
    [x-.367,h+.028,-.418,.098,wet],[x-.508,h-.033,-.363,.074,0x202743],[x-.651,h-.088,-.291,.003,wet]],11);
  for(let i=0;i<3;i++){
    const off=.054*i;
    m.curve([[x-.061,h+.025+off,-.528,.024,0x222641],[x-.214,h+.087+off,-.471,.037,0x393d60],
      [x-.407,h+.041+off,-.417,.057,wet],[x-.566,h-.071+off,-.391,.028,0x202239],
      [x-.681,h-.183+off,-.253-.051*i,.003,0x8296c0]],7);
    if (!m.coarse) droplet(m,x-.17*i-.05,h-.142-.054*i+u,-.43+.046*i,1.11);
  }
  m.curve([[x-.27,h+.004,-.47,.062,0x151938],[x-.168,h+.084,-.447,.068,wet],
    [x-.055,h+.103,-.429,.066,0x515778],[x-.016,h+.044,-.421,.046,0x42425d],
    [x-.096,h+.021,-.407,.031,dark],[x-.073,h+.068,-.36,.004,0x909cb1]],8);
  flash(m,[[x-.466,h-.043,-.299],[x-.369,h+.055,-.313],[x-.387,h+.033,-.301],
    [x-.344,h+.118,-.378],[x-.308,h+.136,-.396]]);
}
export function stormCoat(m) {
  for(const d of sides){
    for(let j=0;j<3;j++){
      const z=-.203+.13*j;
      m.curve([[d*.056,.211,z,.032,dark],[.105*d,.22,z-.031,.041,wet],
        [d*.151,.229,z-.096,.024,0x3a3656],[.177*d,.227,z-.16,.003,0x8da7dd]],7);
    }
    flash(m,[[d*.022,.204,-.254],[d*.136,.18,-.204],[d*.114,.19,-.163],[d*.226,.112,-.081],[d*.192,.153,-.071],[d*.254,.039,.099]]);
    if(!m.coarse)droplet(m,.237*d,-.069,-.072,.768);
  }
}
export function stormPaw(m,x,h,z,d){
  flash(m,[[x-.026*d,h+.187,z-.112],[x+.074*d,h+.126,z-.047],[x+.065*d,h+.115,z-.01],
    [x+.11*d,h+.072,z+.061],[x+.101*d,h+.053,z+.08]]);
  if(!m.coarse)droplet(m,x+.125*d,h+.034,z-.031,.834);
}
