// Visible only after the exchange code has accepted both offer shapes.
// Work on independent copies. Never touch either live offer, its revision
// or the bank while someone is turning an item on the stand.
import { islandExhibit } from './islandModels.js';
import { ITEMS } from '../data/items.js';
import { qualityName } from '../game/loot.js';
import { qualityBonuses } from '../game/mastery.js';
import { gearBonusText, gearRequirementText, STAT_LABELS } from '../game/gear.js';
import { LOOT, LOOT_KEYS, RELIC_COST } from '../arena/islandLoot.js';

const qty=n=>n.toLocaleString('en-SG');
const box=source=>source==='bag'?'Bag':'Bank';
const caption=row=>qualityName(row.id,row.q)+' × '+qty(row.qty);
function portable(row){
  const item=ITEMS[row.id],eq=item.equip;
  if(!eq)return item.desc||item.examine||'';
  const stats=qualityBonuses(eq.bonuses,eq.bonuses,row.q);
  const text=Object.entries(stats)
    .filter(([k,v])=>STAT_LABELS[k]&&Number.isFinite(v)&&v)
    .map(([k,v])=>gearBonusText(k,v)).join(' · ');
  const levels=gearRequirementText(eq);
  return [text?'Base and quality · '+text:'',levels?'Requires '+levels:''].filter(Boolean).join('. ');
}
function pairPage(left,right,dest){
  const filters=[left,right].map((rows,i)=>({
    name:i?'You receive · right':'You give · left',
    values:rows.map((r,j)=>[caption(r)+' · '+box(i?dest:r.source),j]),
  }));
  return {title:'Compare both offers',key:'both',filters,still:true,yaw:-.497,make(){
    const a=left[filters[0].value||0],b=right[filters[1].value||0];
    return {type:'tradepair',pieces:[a,b],name:'Offer comparison',
      heading:'Left · '+caption(a)+'   /   Right · '+caption(b),
      description:'Showing one stack from each side. Review every quantity in the full offer before confirming.'};
  }};
}
function itemCards(game,rows,receive,dest){
  const list=[];
  for(const row of rows){
    const {id,type}=row;
    const tag=receive?'Receive':'Give';
    const title=tag+' · '+caption(row);
    const key=[tag,row.source,id,row.q].join('/');
    const place=(receive?'Into your '+box(dest):'From your '+box(row.source));
    const stats=portable(row);
    list.push({key,title,heading:title,text:[place,stats].filter(Boolean).join('. '),
      still:type==='gear',yaw:type==='catch'?1.185:-.497,make:()=>({type,id,name:title})});
    if(!ITEMS[id].equip)continue;
    const fit=game.camera.view3d.fitting?.(id);
    if(!fit)continue;
    const filter={name:'Preview action',value:Math.max(0,fit.actions.findIndex(a=>a[0]===fit.initial)),
      values:fit.actions.map((a,index)=>[a[1],index])};
    list.push({key:key+'/fit',title:'Try on · '+title,heading:title,filters:[filter],
      text:fit.name+'. '+place+'. Preview only. '+stats,make:()=>{
        const action=fit.actions[filter.value][0];
        return {type:'gear',id,name:title,fit,action};
      }});
  }
  return list;
}
export function exchangeArt(game,root,giving,getting,dest,memory){
  const view=game?.camera?.view3d;
  if(!view?.itemType)return;
  const display=rows=>rows.map(row=>({...row,type:view.itemType(row.id)})).filter(row=>row.type);
  const a=display(giving),b=display(getting);
  const choices=[];
  if(a.length&&b.length)choices.push(pairPage(a,b,dest));
  choices.push(...itemCards(game,b,true,dest),...itemCards(game,a,false,dest));
  return islandExhibit(game,root,choices,'Inspect offers · 3D',memory);
}

export function raidArt(game,root,inventory,trade,memory){
  if(!game?.camera?.view3d?.portrait)return;
  const choices=[];
  for(const id of LOOT_KEYS){
    const give=trade?.offer[id]||0,receive=trade?.theirOffer[id]||0;
    if(trade&&!give&&!receive)continue;
    const item=LOOT[id],owned=inventory.items[id]||0;
    const label=item.name+(id===inventory.perk?' · Equipped':'');
    const note=trade?'You give '+qty(give)+' and receive '+qty(receive)+'. After trade · '+qty(owned-give+receive)
      :id==='token'?'A new relic costs '+RELIC_COST+' tokens.':'Equip one relic before joining a raid.';
    choices.push({key:id,title:label,heading:label+' × '+qty(owned),
      text:item.bonus+'. '+note,height:376,yaw:-.363,make:()=>({type:'raidRelic',id,name:item.name})});
  }
  if(!trade&&!memory.value)memory.value=inventory.perk;
  return islandExhibit(game,root,choices,trade?'Inspect raid offers · 3D':'Relic cabinet · 3D',memory);
}
