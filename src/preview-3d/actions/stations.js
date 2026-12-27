import { ink,steel,pearl,silver,gold,mint,red,blue,teal,gleam,bead,pos,tau } from './shapes.js';

export function tripod(m,ready){
  for(let i=0;i<3;i++){
    const a=tau*i/3,b=pos(a,.184,.034),k=pos(a,.123,.232);
    m.rod(...b,...k,.021,silver,6);
    m.rod(...k,0,.489,0,.027,steel,6);
    m.rod(...k,0,.319,0,.009,silver,4);
    bead(m,...b,.028,ink);
  }
  m.frustum(0,.477,0,.089,.083,.059,ink,8);
  m.block(0,.582,0,.316,.19,.128,steel,.026);
  m.block(-.102,.58,0,.122,.205,.18,ink,.016);
  m.box(.007,.581,-.065,.191,.143,.014,silver);
  m.box(.017,.581,-.074,.153,.1,.011,blue);
  m.block(.014,.696,0,.157,.072,.121,ink,.019);
  m.box(.013,.698,.065,.108,.036,.014,ready?gleam:pearl);
  m.rod(.034,.589,.037,.034,.589,.181,.084,ink,10);
  m.rod(.034,.589,.127,.034,.589,.148,.088,gold,10);
  m.rod(.034,.589,.185,.034,.589,.194,.06,blue,10);
  bead(m,.05,.613,.195,.016,pearl);
  bead(m,-.099,.644,.104,.026,ready?mint:red);
}
export function pin(m,ready) {
  const c=ready?mint:teal;
  m.frustum(0,.239,0,.022,.131,.326,c);
  m.rod(0,.469,-.054,0,.469,.054,.198,c,14);
  for(const d of [-1,1]){
    m.rod(0,.469,.054*d,0,.469,.061*d,.152,pearl,12);
    m.box(0,.457,.069*d,.213,.082,.021,ink);
    m.box(0,.515,.071*d,.136,.056,.019,ink);
    m.box(0,.515,.082*d,.108,.031,.012,blue);
    for(const j of [-1,1]){
      bead(m,.061*j,.402,.072*d,.027,ink);
      bead(m,.065*j,.463,.084*d,.022,gold);
    }
  }
}
