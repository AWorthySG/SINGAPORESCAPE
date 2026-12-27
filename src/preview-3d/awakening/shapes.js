import { stroke, bead, loop, badge, sides, tau, gold, gleam, ink, pearl, brass } from '../models/figure.js';

export { stroke, bead, loop, badge, sides, tau, gold, gleam, ink, pearl, brass };
export const scarlet=0xe84144,teal=0x22b99d,leaf=0x8dcc39,ice=0x9ff7ff,violet=0x9c69ea,copper=0xc96d38;
export const wave=a=>.5+.5*Math.sin(a);

// Each effect unfolds in the frame of the impact. +Z is the incoming
// attack direction. An orbit rotates the object, an arc sweeps a trail.
export function orbit(m,n,r,h,turn,fn) {
  for(let i=0;i<n;i++){
    const a=i*tau/n+turn;
    m.group(r*Math.sin(a),h,r*Math.cos(a),a,()=>fn(i,a));
  }
}
export function arc(m,y,r,from,span,c,w=.043,rise=0) {
  const n=Math.ceil(3.34*Math.abs(span))+2;
  const pts=[];
  for(let j=0;j<=n;j++){
    const u=j/n,k=from+span*u;
    pts.push([r*Math.sin(k),y+rise*u,r*Math.cos(k),w*(.37+.63*Math.sin(u*Math.PI)),c]);
  }
  m.sweep(pts,5);
}
export function feather(m,c,len=1) {
  const tip=[0,len,.119],base=[0,0,0];
  for(const d of sides) {
    const side=[d*len*.222,.54*len,-.041];
    const mid=[0,.531*len,.106];
    m.tri(base,side,mid,c);
    m.tri(side,tip,mid,d===1?c:gleam);
    m.tri(base,tip,side,c);
  }
  m.rod(0,-.062,.02,0,len*.787,.13,.017,pearl,5);
}
export function paw(m,c,claws=false){
  m.ellipsoid(0,0,.025,.214,.172,.117,c,8,5);
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*.148,y=.296-.477*x*x;
    m.ellipsoid(x,y,.071,.071,.099,.082,i%2?pearl:c,7,5);
    if(claws)m.frustum(x,y+.142,.083,.049,.002,.144,gleam,5);
  }
}
export function cut(m,c,len=.68) {
  m.frustum(0,len*.5,0,.123,.004,len,c,5);
  m.frustum(0,len*.47,.065,.063,.002,len*.92,pearl,4);
  m.block(0,-.011,0,.383,.062,.092,gold,.018);
  m.frustum(0,-.131,0,.041,.058,.237,brass,7);
  bead(m,0,-.257,0,.066,c);
}
export function bell(m,c) {
  m.lathe([[-.19,.241,.241,brass],[-.149,.259,.259,gold],[-.068,.173,.173,c],
    [.151,.143,.143,gold],[.226,.087,.087,gleam],[.249,0,0]],10,true);
  bead(m,0,-.181,0,.089,pearl);
  loop(m,0,.276,0,.055,.064,.024,gold,9);
}
export function parcel(m,c) {
  m.block(0,0,0,.48,.407,.423,c,.035);
  m.box(0,.201,0,.515,.086,.454,gleam);
  m.box(0,.014,0,.074,.497,.472,gold);
  m.box(0,.016,0,.528,.077,.463,gold);
  for(const d of sides)loop(m,d*.091,.289,0,.085,.061,.025,pearl,8);
}
export function shelter(m,c,w=.616,h=.796) {
  m.block(0,h*.43,0,w,h*.867,.222,pearl,.045);
  for(const d of sides) {
    m.group(.245*d*w,h*.89,0,0,()=>m.box(0,0,0,w*.739,.083,.297,c),1,0,-d*.512);
    m.box(.264*d*w,h*.571,.127,w*.182,.113,.043,teal);
  }
  m.box(0,h*.19,.119,w*.293,h*.38,.048,c);
}
export function leafBlade(m,c,h){
  m.sweep([[0,0,0,.018,c],[.061,.37*h,.047,.105,c],[0,.74*h,.15,.074,c],[-.041,h,.278,.003,c]],5);
  m.rod(0,0,.033,0,.671*h,.219,.017,gleam,4);
}
export function spark(m,c,r=.265){
  badge(m,0,0,0,r,c,6);
  badge(m,0,0,r*.173,r*.672,pearl,4);
}
export function bloom(m,c,n=6){
  for(let i=0;i<n;i++) {
    const a=i*tau/n;
    m.group(0,0,0,0,()=>m.ellipsoid(0,.198,.006,.115,.189,.082,i%2?c:pearl,6,4),1,0,a);
  }
  bead(m,0,0,.072,.116,gold);
}
export function ladder(m,c,h=1.58,w=.49) {
  for(const d of sides)m.rod(w*.5*d,0,0,w*.5*d,h,-.142,.052,c,6);
  for(let j=1;j<6;j++)m.box(0,j*h/6,-.142*j/6,w,.059,.079,pearl);
}
export function tower(m,c,h,teeth=4){
  m.frustum(0,h*.5,0,.218,.192,h,c,8);
  for(const y of [.146,.842])m.frustum(0,y*h,0,.227,.229,.049,gleam,8);
  if(teeth)orbit(m,teeth,.149,h,0,()=>m.box(0,0,0,.131,.183,.107,pearl));
}
export function flare(m,c,h) {
  m.sweep([[0,0,0,.16,c],[-.086,.312*h,-.061,.179,c],[.092,.716*h,.043,.084,gold],
    [-.079,h,.052,.001,gleam]],7);
  m.frustum(0,.237*h,.119,.082,.01,.496*h,gleam,5);
}
export function crest(m,c) {
  for(const d of sides) {
    m.quad([0,.341,.066],[.326*d,.202,0],[.248*d,-.124,0],[0,-.394,.082],c);
    stroke(m,[[0,.348,.077],[.333*d,.207,0],[.258*d,-.121,0],[0,-.391,.087]],.033,gold,5);
  }
  badge(m,0,0,.104,.187,pearl,4);
}
