import { chapters } from '../data/guide3d.js';
import { privateEdition } from '../core/privateEdition.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { shortcutLabel, REACTION_SHORTCUT, STEP_SHORTCUT } from '../data/keyboard.js';
import { openCombatTool } from './combatWorkshop.js';
import { openAwakenings } from './awakeningui.js';
import { turnModel } from './turnModel.js';

// The gallery and the practice district are separate pages. Don't navigate
// away from a character that couldn't be saved or has switched activities.
export async function visitStudio(ui,which){
  const {game,modal}=ui;
  if(modal?.locked||game.photoMode||game.pvpScene)return;
  const saved=await import('../game/save.js').then(m=>m.saveGame(game)).catch(()=>false);
  if(!saved){game.msg('Could not save your character. Kept your current game open.','system');return;}
  if(modal!==ui.modal||ui.game!==game||game.pvpScene||game.photoMode)return;
  const id=encodeURIComponent(game.jobClass||'swordsman');
  location.assign(which==='gallery'?'gallery-3d/index.html#piece=class/'+id:'preview-3d/index.html?class='+id);
}

function add(parent,tag,label,css){
  const el=document.createElement(tag);
  if(label)el.textContent=label;
  if(css)el.className=css;
  parent.append(el);
  return el;
}
function button(parent,label,fn){
  const b=add(parent,'button',label);
  b.type='button';
  b.onclick=fn;
  return b;
}

export function adventureGuide(ui,initial='camera'){
  if(ui.modal?.locked||ui.game.photoMode||ui.game.pvpScene)return;
  let selected=chapters.find(c=>c.id===initial)||chapters[0];
  ui.openModal('3D player guide',body=>{
    const g=ui.game,view=g.camera?.view3d;
    const cls=CLASS_BY_ID[g.jobClass],name=cls?.name||'Adventurer';
    body.replaceChildren();
    const root=add(body,'section','','adventure-guide');
    const bar=add(root,'nav');
    bar.setAttribute('aria-label','Guide chapters');
    const content=add(root,'div');
    const back=()=>adventureGuide(ui,selected.id);
    const entry=ui.modal;
    const linked=run=>()=>{
      const restore=ui.rememberModal?.()||back;
      run(restore);
      if(ui.modal&&ui.modal!==entry&&!ui.modal.locked)ui.setModalBack(restore,'3D player guide');
    };
    const go=run=>()=>{ui.closeModal();run();};
    const links={
      class:['View '+name+' skills',linked(()=>ui.openClassPerks())],
      paths:['See paths',linked(back=>openAwakenings(ui,g.jobClass,back))],
      keys:['Your shortcuts',linked(()=>ui.openKeyboardGuide())],
      map:['Open map',linked(back=>ui.openWorldMap(null,{back}))],
      life:['Explore life skills',go(()=>ui.openLifeSkills())],
      overseas:['Plan a trip',linked(back=>openCombatTool(ui,'overseas',back))],
      photo:['Open camera',go(()=>g.photoCamera.open())],
      arena:['Set up a match',go(()=>ui.openLocalMatch('arena'))],
      party:['Pick a boss',go(()=>ui.openLocalMatch('party'))],
    };
    if (!privateEdition && ui.openSharedIsland) links.island=['Meet online',go(()=>ui.openSharedIsland())];
    if(view)for(const mode of ['street','explore','battle','follow']){
      links[mode]=['Use '+mode,go(()=>{
        view.preset(mode);
        if(mode==='street')view.align('front');
      })];
    }
    const groups=chapters.map(c=>button(bar,c.name,()=>{
      selected=c;
      page();
      body.scrollTop=0;
    }));
    function page(){
      content.replaceChildren();
      groups.forEach((b,i)=>b.setAttribute('aria-pressed',String(chapters[i]===selected)));
      const header=add(content,'header');
      if(view?.portrait){
        const canvas=add(header,'canvas');
        canvas.width=canvas.height=224;
        canvas.setAttribute('aria-label','Turn your '+name+' with left and right arrows');
        const ctx=canvas.getContext('2d');
        const inCab=['bus_captain','grab_driver'].includes(cls?.id);
        const redraw=yaw=>view.portrait?.(ctx,{classId:g.jobClass,worn:true,yaw,
          zoom:inCab?.266:.404,y:.79});
        if(ctx&&redraw(-.374))turnModel(canvas,-.374,redraw);
        else canvas.remove();
      }
      const words=add(header,'div');
      add(words,'small',name+' · '+(g.currentZoneName||'Adventure'));
      add(words,'h3',selected.title);
      for(const [title,text,ref] of selected.rows){
        const section=add(content,'section');
        const control=links[ref];
        add(section,'h4',title);
        add(section,'p',text);
        if(ref==='keys'){
          const caps=add(section,'div');
          for(const [id,action] of [[REACTION_SHORTCUT,'Parry'],[STEP_SHORTCUT,'Dodge']]){
            const code=shortcutLabel(g.shortcutBindings,id);
            if(code)add(caps,'kbd',code+' · '+action);
          }
        }
        if(control&&(!['class','paths'].includes(ref)||cls)&&(ref!=='photo'||g.photoCamera)){
          button(section,...control);
        }
      }
      if(selected.id==='class'){
        const exit=add(content,'section');
        add(exit,'p','These pages save your adventure before leaving. Your gear and progress stay with your adventure.');
        button(exit,'Save & practise as '+name,()=>visitStudio(ui,'practice'));
        button(exit,'Save & open gallery',()=>visitStudio(ui,'gallery'));
      }
    }
    page();
  });
}
