import {fieldArt,paintSite} from '../paint/field.js';
import {wood,cedar,jute,red,slate,gold,silver,pearl,pink,ink,blossom,badge,rosette,sides} from './details.js';

// Only the school orbits. Keep the peg, net and line planted at the bank.
function waterline(m,o,lod){
  const art=fieldArt(o),type=o.def?.art;
  if(art?.startsWith('port_'))return;
  if(art==='event_fishing'){
    for(let i=0;i<4;i++){
      const a=i*1.571;
      m.group(.413*Math.sin(a),.219+.14*(i%2),.416*Math.cos(a),a,()=>badge(m,0,0,0,.084,i%2?pearl:gold,4));
    }
  }else if(type==='obj-arowana_pool'){
    for(let i=0;i<13;i++){
      m.ellipsoid(.486*Math.sin(i*.483),.039,.486*Math.cos(i*.483),.126,.091,.113,i%3?slate:0x938485,7,4);
    }
    m.ellipsoid(.094,.134,-.414,.184,.047,.171,0x6da033,8,4);
    for(const d of sides)rosette(m,.372*d,.116,-.287,.187,0x98b531,5);
    blossom(m,.094,.22,-.392,.152,pink);
    for(const d of sides)badge(m,d*.242,.114,.434,.081,gold,5);
  }else if(type==='obj-fishing_spot'){
    for(const d of sides){
      m.frustum(d*.415,.199,-.153,.074,.061,.424,wood,9);
      m.frustum(d*.415,.092,-.153,.115,.088,.131,0xeb6921,9);
      m.frustum(d*.415,.333,-.153,.077,.078,.052,jute,8);
    }
    for(const y of [.133,.342]){
      m.sweep([[-.426,y,-.153,.019,cedar],[0,y-.069,-.131,.023,jute],[.426,y,-.153,.019,cedar]],6);
    }
    if(!lod)for(let j=-3;j<=3;j++){
      const x=j*.095;
      for(const d of sides)m.rod(x+.051*d,.094+x*x*.378,-.157,x-.046*d,.287+x*x*.392,-.145,.009,jute,4);
    }
  }else if(type==='obj-harpoon_spot'){
    m.rod(.445,.569,-.211,-.147,.158,.038,.033,wood,8);
    m.sweep([[-.111,.187,.026,.034,slate],[-.163,.158,.057,.063,silver],[-.279,.06,.118,.001,slate]],6);
    m.sweep([[.422,.548,-.211,.008,jute],[.545,.432,-.116,.009],[.365,.076,.217,.011]],5);
    m.ellipsoid(.365,.086,.217,.073,.074,.072,0xfd792b,8,5);
  }else{
    const sea=type==='obj-sea_rod_spot';
    const y=sea?.724:.541;
    if(sea){
      m.frustum(-.409,.195,-.152,.087,.074,.397,wood,9);
      for(const k of [.108,.165,.334])m.frustum(-.409,k,-.152,.102,.102,.037,jute,9);
      m.rod(-.231,.411,-.222,-.231,.411,-.038,.065,slate,9);
      m.rod(-.231,.411,-.047,-.231,.411,-.031,.039,gold,9);
    }
    m.curve([[-.449,sea?.283:.041,-.136,.041,wood],[-.274,y*.711,-.139,.032,sea?ink:cedar],
      [.008,y*.938,-.078,.024,jute],[.223,y,0,.013,wood],[.337,y*.911,.031,.01,ink]]);
    m.rod(.337,y*.911,.031,.337,.112,.031,.006,ink,5);
    m.ellipsoid(.337,.109,.031,.059,.072,.059,red,8,5);
    m.frustum(.337,.11,.031,.061,.06,.018,pearl,8);
    m.ellipsoid(-.395,.044,-.114,.173,.075,.153,0x65822b,8,4);
    if(!lod)rosette(m,-.419,.084,-.091,.133,0x8aba32,6);
  }
}
export function bankHeight(o){
  const key=fieldArt(o);
  if(key?.startsWith('port_'))return .303;
  if(key==='event_fishing')return .467;
  return {'obj-fishing_spot':.427,'obj-sea_rod_spot':.748,'obj-arowana_pool':.381}[o.def.art]||.592;
}
export function fishBank(m,o,lod){
  if(!o.objId||fieldArt(o).startsWith('port_'))return;
  paintSite(m,o,()=>waterline(m,o,lod));
}
