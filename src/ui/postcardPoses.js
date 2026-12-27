// Poses are local to the viewfinder, including when sharing an island.
// Operating these controls never sends commands to a character or a visitor.
export function postcardPoses(photo,button,active){
  const {game,el}=photo;
  const panel=document.createElement('section');
  panel.id='pm-pose-options';
  panel.className='pm-framing';
  panel.setAttribute('aria-label','Pose and photo settings');
  panel.innerHTML=`
    <div><b>Photo studio</b><button type="button" class="pm-btn" data-done>Done</button></div>
    <label>Pose <select data-pose></select></label>
    <div data-angle>
      <button type="button" class="pm-btn" aria-label="Turn 15 degrees left" data-left>↶</button>
      <button type="button" class="pm-btn" data-front>Face camera</button>
      <button type="button" class="pm-btn" aria-label="Turn 15 degrees right" data-right>↷</button>
    </div>
    <label data-time>Moment <input type="range" min="0" max="1000" value="530" step="1"><output></output></label>
    <label data-fx><input type="checkbox" checked> Skill effects</label>
    <label>Save as <select data-format><option value="card">Postcard</option><option value="plain">Photo only</option></select></label>
    <small>Stand still outside combat to pose. The world keeps moving.</small>`;
  const find=key=>panel.querySelector('['+key+']');
  const trigger=button('Pose','Poses and photo settings',v=>{
    if(panel.hidden)options(v);
    show(panel.hidden);
  });
  trigger.setAttribute('aria-controls',panel.id);
  const choice=find('data-pose'),format=find('data-format');
  const scrub=panel.querySelector('input[type=range]'),effects=panel.querySelector('input[type=checkbox]');
  let moves;
  function show(open){
    panel.hidden=!open;
    trigger.setAttribute('aria-expanded',String(open));
  }
  function options(v){
    moves=new Map([['live',null],['ready',{pose:'ready'}]]);
    choice.replaceChildren(new Option('As you are','live'),new Option('Hold stance','ready'));
    for(const [gesture,name] of Object.entries({wave:'Wave',heart:'Heart',cheer:'Cheer',here:'Over here'})){
      moves.set(gesture,{pose:'gesture',gesture});
      choice.add(new Option(name,gesture));
    }
    moves.set('attack',{pose:'action'});
    choice.add(new Option('Basic attack','attack'));
    for(const skill of game.currentAbilities()){
      if(skill.kind==='passive'||!game.abilityUnlocked(skill)||moves.has(skill.id))continue;
      moves.set(skill.id,{pose:'action',skill});
      choice.add(new Option(skill.name,skill.id));
    }
    if(v.still&&(!moves.has(v.still.key)||v.still.cls!==game.jobClass))v.still=null;
    choice.value=v.still?.key||'live';
    format.value=v.plainPhoto?'plain':'card';
    effects.checked=v.still?.trails??true;
    adjust(v);
  }
  function adjust(v){
    const still=v.still;
    find('data-angle').hidden=!still;
    find('data-time').hidden=!still||still.pose==='ready';
    find('data-fx').hidden=still?.pose!=='action';
    if(!still)return;
    scrub.value=String(Math.round(still.phase*1000));
    const percent=Math.round(still.phase*100)+'%';
    panel.querySelector('output').textContent=percent;
    scrub.setAttribute('aria-valuetext',percent);
  }
  choice.onchange=()=>{
    const v=active();
    if(!v)return;
    const key=choice.value,move=moves.get(key);
    // At first face the lens. Turn three quarters for weapon silhouettes.
    const side=move?.pose==='action';
    v.still=move?{...move,key,cls:game.jobClass,trails:effects.checked,
      angle:v.still?.angle??(v.angle+(side?.923:0)),phase:side?.553:.431}:null;
    adjust(v);
    v.changed();
  };
  const edit=change=>()=>{
    const v=active();
    if(!v?.still)return;
    change(v.still,v);
    adjust(v);
    v.changed();
  };
  find('data-left').onclick=edit(p=>p.angle-=Math.PI/12);
  find('data-right').onclick=edit(p=>p.angle+=Math.PI/12);
  find('data-front').onclick=edit((p,v)=>p.angle=v.angle);
  scrub.oninput=edit(p=>p.phase=Number(scrub.value)/1000);
  effects.onchange=edit(p=>p.trails=effects.checked);
  format.onchange=()=>{
    const v=active();
    if(v)v.plainPhoto=format.value==='plain';
  };
  find('data-done').onclick=()=>{show(false);trigger.focus({preventScroll:true});};
  show(false);
  el.appendChild(panel);
  return {close:()=>show(false),reset(v){
    show(false);
    moves=null;
    if(v){v.still=null;v.plainPhoto=false;}
  }};
}
