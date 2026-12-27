import { SUPERMARKET_BRANCHES } from '../data/supermarkets.js';
import { RAIL_LANDMARKS } from '../render/rail/landmarks.js';

export function stopCard(station,shopping) {
  const stop=station.supermarket||station.localLink?station:{...station,supermarket:SUPERMARKET_BRANCHES[station.id]};
  const landmark=!stop.localLink&&RAIL_LANDMARKS[stop.id];
  const shop=stop.supermarket;
  const street=['station'];
  const captions={station:stop.name+(stop.localLink?'':' MRT')};
  const modes=[['station','Station']];
  if(landmark) {
    street.push('landmark');modes.push(['landmark','Landmark']);
    captions.landmark=landmark.label;
  }
  if(shop) {
    street.push('shop');modes.push(['shop','Grocer']);
    captions.shop=shop.name+' · '+shop.site;
  }else if(stop.approach&&landmark) {
    street.push('road');modes.push(['road','Street sign']);
    captions.road=stop.approach;
  }
  if(street.length>1){
    modes.unshift(['street','Street']);
    captions.street=street.map(k=>captions[k]).join(' · ');
  }
  return {name:stop.name,stop,landmark,street,type:'address',captions,
    modes,mode:shopping&&shop?'shop':modes[0][0]};
}
