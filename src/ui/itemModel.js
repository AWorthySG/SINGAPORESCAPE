// Ask the active scene for a display type. Opening a 2D item page must not
// fetch the mesh library or initialise a WebGL context.
import {getItem} from '../data/items.js';
import {glyphDetails,GLYPH_TIERS,CHARM_GRADES,charmId,glyphId} from '../data/enchanting.js';
import {gadgetFxText,GRADES,GADGET_KINDS} from '../data/tinkering.js';
import {AWORTHY_CREST,AWORTHY_CREST_REWARDS,HIGH_TIERS} from '../data/aworthyEquipment.js';
import {NPCS} from '../data/npcs.js';
import {ISLAND_GATHERING} from '../data/islandGathering.js';
import {CLUE_TIERS} from '../data/clues.js';
import {roundsForClass} from '../game/rounds.js';
import {CRAFT} from '../data/crafting.js';
import {MONSOON_BOSSES} from '../data/monsoonHunts.js';
import {COOKING} from '../data/cooking.js';
import {healOf} from '../game/quickuse.js';
import {potionLabel} from './activeBuffEffects.js';
import {CROP_BY_ID,POTIONS,POTION_IDS} from '../data/trades.js';
import {resourceCountries,resourceCountry,resourcePlaces,resourceSiteArt} from './resourceCountries.js';
import {fishCatalogue} from '../game/skillguide.js';
import {OBJECTS} from '../data/objects.js';
import {TACKLE,selectCatches,tackleForItem} from '../data/fishingWaters.js';
import {lureCondition} from '../game/lureWear.js';
import {showModel} from './modelViewer.js';
import {optionalModel} from './menuArt.js';

// Pair the actual cooking recipe with the original catch. These are
// display actions only. The station handles cooking, levels and XP.
const sourceFor=new Map(Object.entries(COOKING).map(([id,r])=>[r.result,id]));
function demonstration(game,raw,captions,modes) {
  const fish=fishCatalogue().find(f=>f.id===raw);
  if(!fish?.waters.length)return;
  const choice=game.fishingTackle||'grub';
  const available=fish.waters.filter(w=>w.rigs.some(r=>r.id===choice));
  const sites=available.length?available:fish.waters;
  const country=resourceCountry(game);
  const water=sites.find(w=>resourceCountries(w.key).includes(country))||sites[0];
  const place=resourcePlaces(water.key,country)[0]||water.name;
  const rig=available.length?choice:water.rigs[0].id;
  const wear=lureCondition(game,rig);
  modes.push(['cast','Cast & land']);
  captions.cast='Example catch · '+place+' · '+TACKLE[rig].name;
  return {site:water.key,art:resourceSiteArt(water.key,country,'fishing'),rig,fish:raw,pool:selectCatches(OBJECTS[water.key],rig),wear:wear?.stock?wear.grade:0};
}
export function menuItemModel(anchor,game,id,opts={}){
  if(!game.camera?.view3d?.itemType?.(id))return;
  return optionalModel(anchor,game,after=>showItemModel(after,game,id,opts),opts);
}

export function showItemModel(anchor,game,id,opts={}){
  const type=game.camera?.view3d?.itemType?.(id);
  if(!anchor||!type)return;
  const item=getItem(id),name=item.name;
  const restored=key=>' · Up to '+healOf(game,key).toLocaleString('en-GB')+' HP';
  if(id==='rescue_durian'||(item.tags?.includes('crop')&&id.endsWith('durian'))){
    const cultivar=id==='rescue_durian'?'mao_shan_wang_durian':id;
    const modes=[['whole','Whole'],['split','Inside'],['base','Base']];
    const captions={whole:name+' · Drag to turn',split:CROP_BY_ID[cultivar]?.[10]||name+' · Flesh and pith',
      base:({black_thorn_durian:'D200 · A dark thorn sits at the centre.',
        mao_shan_wang_durian:'D197 · Look for the five-pointed star.'})[cultivar]||name+' · Blossom end'};
    return showModel(anchor,game,{type:'durian',id,name,mode:'whole',modes,captions},
      {angle:-.112,tilt:.319,caption:captions.whole});
  }
  if(/^rescue_(laptop|rice_cooker|tv|power_bank|console)$/.test(id)){
    const labels=id==='rescue_rice_cooker'?['Lid closed','Lid open']:id==='rescue_laptop'?['Open','Closed']:['On','Off'];
    const modes=[['active',labels[0]],['idle',labels[1]]];
    return showModel(anchor,game,{type:'appliance',id,name,mode:'active',modes},
      {angle:-.413,tilt:.349,caption:name+' · Preview only'});
  }
  const tier=/^(clue_scroll|reward_casket)_/.test(id)&&CLUE_TIERS[id.split('_').at(-1)];
  if(tier){
    const active=game.clue?.item===tier.item&&game.clue;
    const hint=active?.spots?.[active.step]?.hint;
    const captions={
      scroll:hint?'Step '+(active.step+1)+' / '+active.spots.length+' · '+hint:tier.steps+' steps · Read the scroll in Singapore to begin.',
      casket:tier.rolls+' draws from this list. Previewing leaves the casket in your bag.',
    };
    const choices=[['scroll','Clue scroll'],['casket','Casket']];
    const sum=tier.reward.reduce((a,b)=>a+b.weight,0);
    for(const row of tier.reward){
      const key=roundsForClass(row.id,game.jobClass);
      if(!game.camera.view3d.itemType(key))continue;
      const prize=getItem(key).name;
      const odds=(100*row.weight/sum).toLocaleString('en-GB',{maximumFractionDigits:2})+'% per draw';
      choices.push([key,prize]);
      captions[key]=prize+' · '+(row.min?row.min+'–'+row.max+' × · ':'')+odds;
    }
    const mode=id===tier.item?'scroll':'casket';
    return showModel(anchor,game,{type:'treasure',item:tier.item,casket:tier.casket,name,mode,choices,captions},
      {angle:-.272,tilt:.281,caption:captions[mode]});
  }
  const material=HIGH_TIERS.find(o=>o.material===id);
  if(material||id===AWORTHY_CREST){
    const recipe=material&&CRAFT.find(o=>o.result===id);
    const sources=material?[material.boss]:Object.keys(AWORTHY_CREST_REWARDS);
    const gear=CRAFT.filter(o=>o.inputs?.some(p=>p.id===id));
    const held=game.equipment?.get('weapon');
    const type=held&&getItem(held)?.equip?.weaponType;
    const choices=[[id,name]],captions={[id]:recipe?'Crafting '+recipe.level+' · '+recipe.inputs.map(o=>o.qty+
      ' × '+getItem(o.id).name).join(', '):'Earn from bosses, overseas outposts and the Endless Gate.'};
    for(const key of sources){
      if(!NPCS[key])continue;
      const count=material?1:AWORTHY_CREST_REWARDS[key];
      choices.push([key,'Boss · '+NPCS[key].name]);
      captions[key]=NPCS[key].name+' · '+count+' × '+name;
    }
    if(type)gear.sort((a,b)=>Number(getItem(b.result).equip?.weaponType===type)-Number(getItem(a.result).equip?.weaponType===type));
    for(const {result,inputs,level} of gear){
      if(!game.camera.view3d.itemType(result))continue;
      choices.push([result,'Craft · '+getItem(result).name]);
      captions[result]='Crafting '+level+' · '+inputs.map(o=>o.qty+' × '+getItem(o.id).name).join(', ');
    }
    return showModel(anchor,game,{type:'pinnacle',name,id,mode:id,captions,choices,sources,
      choiceLabel:'Explore the material, boss and workshop recipes'},{animate:true,angle:-.277,tilt:.262,caption:captions[id]});
  }
  const carving=ISLAND_GATHERING.find(o=>o.result===id);
  if(carving){
    const recipe=CRAFT.find(o=>o.result===id);
    const modes=[['carving','Carving'],['tree',carving.treeName],['rock',carving.mineralName]];
    const stock=key=>(game.inventory?.count?.(key)||0)+' carried';
    const captions={
      carving:name+' · Crafting '+recipe.level+' · Chisel',
      tree:carving.treeName+' · 2 × '+getItem(carving.logs).name+' · '+stock(carving.logs),
      rock:carving.mineralName+' · 1 × '+getItem(carving.stone).name+' · '+stock(carving.stone),
    };
    const animate=id==='saga_gasing'||id==='trumpet_kebaya_fan'||id==='pulai_lantern';
    return showModel(anchor,game,{type:'carving',name,id,mode:'carving',modes,captions,
      tree:carving.tree,rock:carving.rock},{angle:-.231,tilt:.277,animate,caption:captions.carving});
  }
  if(id.startsWith('relic_')){
    const boss=MONSOON_BOSSES.find(o=>o.id===id.slice(6));
    if(boss){
      const mode='relic',modes=[[mode,'Relic'],['boss','Boss']];
      const captions={relic:name+' · '+boss.name+' · '+boss.zone,boss:boss.name+' · '+boss.zone};
      for(const {inputs,result,level} of CRAFT){
        if(!inputs?.some(p=>p.id===id)||!game.camera.view3d.itemType(result))continue;
        const piece=getItem(result);
        modes.push([result,piece.name]);
        captions[result]='Crafting '+level+' · '+inputs.map(o=>o.qty+' × '+getItem(o.id).name).join(', ');
      }
      return showModel(anchor,game,{type:'relic',id,name,boss:boss.id,mode,captions,modes},
        {animate:true,angle:-.234,tilt:.349,caption:captions.relic});
    }
  }
  const line=game.camera.view3d.itemSeries?.(id);
  if(line){
    const {pieces,title}=line;
    const caption=(title?title+' · '+name:name)+(item.heal?restored(id):'');
    const subject={type:'series',name,id,mode:id,open:false,
      motion:pieces.some(q=>q.id===id&&q.motion),pieces:pieces.map(q=>({...q,name:getItem(q.id).name}))};
    return showModel(anchor,game,subject,{animate:pieces.some(q=>q.motion),angle:-.291,tilt:.354,caption});
  }
  if(item.tags?.includes('furniture')){
    const animate=id==='heartwood_rocking_chair'||id==='moonwood_wayang_stage';
    return showModel(anchor,game,{type:'furniture',id,name},{animate,angle:-.465,tilt:.313,caption:name});
  }
  if(item.kite)return showModel(anchor,game,{type:'wau',id,name,wind:.391},
    {animate:true,angle:-.185,tilt:.114,caption:name});
  if(item.artefact||id.startsWith('encrusted_')){
    const dug=id.startsWith('encrusted_'),other=dug?id.slice(10):'encrusted_'+id;
    const known=game.discovery?.items.has(other)||game.inventory?.count?.(other)||game.bank?.count?.(other);
    if(known){
      const dirty=dug?'current':'worn',clean=dug?'worn':'current';
      const modes=[[dirty,'As found'],[clean,'Restored']];
      const captions={current:name,worn:getItem(other).name};
      return showModel(anchor,game,{type,id,name,mode:'current',worn:other,modes,captions},
        {angle:-.325,tilt:.261,caption:name});
    }
  }
  if(item.potion&&POTIONS[id]){
    const brew=POTIONS[id],group=brew.group;
    const list=POTION_IDS.filter(key=>group?POTIONS[key].group===group:!POTIONS[key].group&&POTIONS[key].fx.heal);
    const captions=Object.fromEntries(list.map(key=>[key,potionLabel(game,key)]));
    const modes=list.length>1?list.map(key=>[key,POTIONS[key].name]):null;
    return showModel(anchor,game,{type:'potion',id,name,mode:id,captions,modes},
      {angle:-.222,tilt:.211,caption:captions[id]});
  }
  if(item.glyph||item.charm){
    const gem=item.glyph||item.charm;
    const rows=item.charm?CHARM_GRADES:GLYPH_TIERS;
    const forms={},captions={},modes=[];
    for(const row of rows){
      const key=row.id??row.t;
      const piece=item.charm?charmId(gem.kind,row.id):glyphId(gem.kind,row.t);
      const def=getItem(piece),detail=glyphDetails(piece);
      forms[key]=def.glyph||def.charm;
      const n=game.inventory?.count?.(piece)||0;
      const stock=n?' · '+n+' in bag':'';
      captions[key]=def.name+' · Enchanting '+detail.level+stock+' · '+detail.effect;
      modes.push([key,row.name||row.n]);
    }
    const mode=gem.grade??gem.t;
    return showModel(anchor,game,{type:'binding',mode,modes,forms,captions,name},
      {angle:-.124,tilt:.133,caption:captions[mode],animate:!!item.charm});
  }
  if(item.gadget){
    const {kind,grade}=item.gadget;
    const def=GADGET_KINDS[kind];
    const modes=GRADES.map(g=>[g.id,g.name]);
    const captions={};
    for(const g of GRADES){
      const owned=g.id===grade&&game.inventory?.count?.(id);
      const uses=owned?game.tinkering?.usesLeft(id):null;
      const wear=def.noWear?'No wear':uses!=null?uses+' / '+g.uses+' uses left':g.uses+' uses';
      const unlock=owned?'Carried':'Tinkering '+g.level;
      captions[g.id]=[g.name+' '+def.name,unlock,gadgetFxText(def.fx,g.fx[def.fx],def.skills[0]),wear].join(' · ');
    }
    return showModel(anchor,game,{type:'gadget',id,name,kind,mode:grade,captions,modes},
      {animate:true,angle:-.381,tilt:.291,caption:captions[grade]});
  }
  const raw=type==='catch'?id:sourceFor.get(id);
  if(raw&&game.camera.view3d.itemType(raw)==='catch'){
    const recipe=COOKING[raw];
    if(recipe&&game.camera.view3d.itemType(recipe.result)){
      const cooked=getItem(recipe.result),mode=id===raw?'raw':'plate';
      const captions={raw:getItem(raw).name,plate:cooked.name+' · Cooking '+recipe.level+
        (cooked.heal?restored(recipe.result):'')};
      const modes=[['raw','Catch'],['plate','Cooked']];
      return showModel(anchor,game,{type:'serving',id,name,raw,plate:recipe.result,mode,captions,modes,...demonstration(game,raw,captions,modes)},
        {angle:-.241,tilt:.521,animate:true,caption:captions[mode]});
    }
  }
  if(type==='bycatch')return showModel(anchor,game,{type,id,name},
    {angle:-.333,tilt:.202,animate:true,caption:name+' · Drag to rotate'});
  if(type==='catch'){
    const ray=/ray|crab|lobster/.test(id);
    const captions={raw:name+' · Drag to rotate'},modes=[['raw','Catch']];
    const demo=demonstration(game,id,captions,modes);
    return showModel(anchor,game,{type,id,name,mode:'raw',captions,modes:demo?modes:null,...demo},{angle:ray?-.392:-1.221,tilt:ray?.748:.204,
      animate:true,caption:name+' · Drag to rotate'});
  }
  const rig=tackleForItem(id);
  const wear=rig&&lureCondition(game,rig);
  const damage=wear?.grade||0;
  const captions=damage?{current:wear.damage,fresh:'New lure'}:null;
  const modes=damage?[['current','Current'],['fresh','As new']]:null;
  const caption=opts.caption||captions?.current||name+(item.heal?restored(id):' · Drag to rotate');
  const subject={type,id,name,mode:'current',damage,captions,modes,...opts.subject};
  return showModel(anchor,game,subject,{angle:rig?.076:-.437,tilt:rig?.19:.328,caption});
}

// Show the harvest and the place to obtain it in the same space. Unmount
// the previous model, so an animated fishing spot never keeps drawing behind it.
export function chooseItemModel(anchor,game,id,source){
  if(!game.camera?.view3d?.itemType?.(id))return source(anchor);
  const bar=document.createElement('div');
  bar.className='model-switch';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','3D view');
  anchor.after(bar);
  let viewer,index=-1;
  const views=[['Source',source],['Item',after=>showItemModel(after,game,id)]];
  function show(i){
    if(index===i)return;
    const next=views[i][1](bar);
    if(!next)return;
    viewer?.root.remove();
    viewer=next;
    index=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===index));
  }
  const buttons=views.map(([label],i)=>{
    const b=document.createElement('button');
    b.textContent=label;b.type='button';b.onclick=()=>show(i);
    bar.append(b);
    return b;
  });
  show(0);
  if(!viewer){
    bar.remove();
    return showItemModel(anchor,game,id);
  }
  return viewer;
}
