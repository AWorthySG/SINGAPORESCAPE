import { breakPreview } from './breakPreview.js';
import { startStudy, pointAt, changeBreak, breakLabel, pairCaption, pickPart, drawTargets } from './bossStudy.js';
import { requestGameFrame } from '../core/loop-controller.js';
import { optionalModel } from './menuArt.js';
import { turnModel } from './turnModel.js';

function element(parent,tag,cls,text) {
  const el=document.createElement(tag);
  if(cls)el.className='model-'+cls;
  if(text!=null)el.textContent=text;
  parent.appendChild(el);
  return el;
}
function key(root,label,run,title) {
  const b=element(root,'button','button',label);
  b.type='button';b.onclick=run;
  if(title){b.title=title;b.setAttribute('aria-label',title);}
  return b;
}

// The projection in display.js uses the same units as the model's joints.
// Draw the focus mark last so a partly obscured joint is still identifiable.
function mark(ctx,subject) {
  if(subject.inspect)return drawTargets(ctx,subject,ctx.canvas.width,ctx.canvas.height);
  const {point,break:broken}=subject;
  if(!point)return;
  const {width,height}=ctx.canvas;
  ctx.save();
  ctx.translate(width*point.x,height*point.y);
  ctx.lineJoin=ctx.lineCap='round';
  const r=height*point.radius;
  for(let i=0;i<2;i++){
    ctx.lineWidth=i?4:10;
    ctx.strokeStyle=i?(broken?'#ffa28e':'#ffef83'):'#292130';
    ctx.beginPath();
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      ctx.moveTo(Math.cos(a-.51)*r,Math.sin(a-.51)*r);
      ctx.arc(0,0,r,a-.51,a+.51);
      ctx.moveTo(Math.cos(a)*r*.77,Math.sin(a)*r*.77);
      ctx.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*1.15);
    }
    if(broken){
      ctx.moveTo(-r*.28,-r*.28);ctx.lineTo(r*.28,r*.28);
      ctx.moveTo(r*.28,-r*.28);ctx.lineTo(-r*.28,r*.28);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Use this for menus. Explicit previews and playable scenes can call showModel directly.
export function menuModel(after,game,subject,opts={}) {
  return optionalModel(after,game,anchor=>showModel(anchor,game,{...subject},opts),opts);
}

// Keep the original illustration in the header and never allocate another
// GL context. Only a page opened in 3D mounts a single interactive model.
export function showModel(after,game,subject,opts={}) {
  const view=game.camera?.view3d;
  if(!after||!view?.portrait)return;
  const {modes,phases,parts}=subject;
  if(parts)startStudy(subject);
  let choosePart,totals,release;
  const fitting=subject.type==='gear'&&view.fitting?.(subject.id,subject.slot);
  let fitMode;
  if(fitting)subject.motion=false;
  const home=opts.angle??-.379,tilt=opts.tilt??.217;
  const calm=game.reduceMotion||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const root=document.createElement('figure');
  root.className='model-view model-'+subject.type;
  const stage=element(root,'div','stage');
  const canvas=element(stage,'canvas');
  canvas.width=704;canvas.height=opts.square?704:414;
  canvas.setAttribute('aria-label',subject.name+' in 3D. Drag to turn.');
  let angle=home,time=0,last=0,pending=false,running=!!(opts.animate||fitting)&&!calm;
  const ctx=canvas.getContext('2d');
  const interval=opts.interval||(game.lowFx||game.desktopEco?83:40);
  function draw() {
    if(!view.portrait?.(ctx,{subject,yaw:angle,tilt,time})){
      root.remove();
      running=false;
      return false;
    }
    if(subject.type==='source'&&subject.product)subject.motion=!!subject.animated;
    mark(ctx,subject);
    return true;
  }
  if(!ctx||!draw())return;
  const spin=turnModel(canvas,home,n=>{angle=n;opts.onTurn?.(n);draw();});
  if(opts.onTap||parts) {
    let down;
    canvas.addEventListener('pointerdown',e=>{
      if(e.button===0)down={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    canvas.addEventListener('pointermove',e=>{
      if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down=null;
    });
    canvas.addEventListener('pointercancel',()=>{down=null;});
    canvas.addEventListener('pointerup',e=>{
      if(down?.id!==e.pointerId)return;
      down=null;
      // Account for the letterbox inside object-fit:contain on wide screens.
      const r=canvas.getBoundingClientRect(),k=Math.min(r.width/canvas.width,r.height/canvas.height);
      if(!(k>0))return;
      const x=.5+(e.clientX-r.left-r.width*.5)/(k*canvas.width);
      const y=.5+(e.clientY-r.top-r.height*.5)/(k*canvas.height);
      if(x<0||x>1||y<0||y>1)return;
      if(parts){
        const i=pickPart(subject,x,y,k*canvas.width,k*canvas.height);
        if(i>=0)choosePart?.(i);
      }else opts.onTap(subject.hit?.(x,y));
    });
  }
  function tick(now) {
    pending=false;
    if(!root.isConnected||!running||subject.motion===false||!view.portrait)return;
    if(now-last>=interval){
      const rect=canvas.getBoundingClientRect();
      if(!root.hidden&&rect.height&&rect.bottom>0&&rect.top<innerHeight){
        time+=Math.min(now-last,100)*.001;
        draw();
      }
      last=now;
    }
    queue();
  }
  function queue(){
    if(!running||pending||subject.motion===false)return;
    pending=true;
    requestGameFrame(tick);
  }
  const bar=element(root,'figcaption','controls');
  const back=key(bar,'↶',()=>spin.turn(-Math.PI/6),'Turn left');
  key(bar,'Front',()=>spin.face(0),'Face forward');
  key(bar,'↷',()=>spin.turn(Math.PI/6),'Turn right');
  back.classList.add('model-turn');
  if(subject.type==='gear'){
    const zoom=key(bar,'Detail',()=>{
      subject.zoom=!subject.zoom;
      zoom.setAttribute('aria-pressed',!!subject.zoom);
      zoom.textContent=subject.zoom?'Fit':'Detail';
      draw();
    });
    zoom.classList.add('model-zoom');
    zoom.setAttribute('aria-pressed','false');
  }
  let play;
  if(opts.animate||fitting) {
    play=key(bar,running?'Pause':'Play',()=>{
      running=!running;
      play.textContent=running?'Pause':'Play';last=0;
      queue();
    });
    play.classList.add('model-play');
    play.hidden=subject.motion===false;
  }
  if(modes?.length){
    const modesBar=element(root,'div','controls');
    const buttons=modes.map(([id,label])=>key(modesBar,label,()=>{
      subject.mode=id;
      if(fitMode){
        fitMode(false);
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',modes[i][0]===subject.mode));
        return;
      }
      if(subject.captions?.[id]){
        caption.textContent=subject.captions[id];
        canvas.setAttribute('aria-label',caption.textContent+' in 3D. Drag to turn.');
      }
      time=id==='attack'&&!running?1.369:id==='cast'&&!running?3.012:id==='work'&&!running?1.085:id==='demo'&&!running?.736:0;
      if(subject.site||subject.type==='source')spin.face(id==='cast'||id==='work'?-.132:home);
      update();
    }));
    function update(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',modes[i][0]===subject.mode));
      draw();
      if(play&&subject.type==='source'){play.hidden=subject.motion===false;queue();}
    }
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',modes[i][0]===subject.mode));
  }
  const caption=element(root,'p','caption',opts.caption||'Drag to rotate');
  if(fitting){
    const switcher=element(root,'div','controls');
    switcher.classList.add('model-fitting');
    switcher.setAttribute('role','group');
    switcher.setAttribute('aria-label','Outfit preview');
    const current=()=>subject.mode==='pair'?'pair':subject.mode==='worn'?subject.worn:subject.mode==='find'?null:subject.id;
    const original=caption.textContent;
    let trying=false;
    const button=key(switcher,'Try on',()=>{trying=!trying;fitMode(true);});
    const action=element(switcher,'select');
    action.setAttribute('aria-label','Action in the fitting preview');
    const reverse=key(switcher,'Back view',()=>spin.face(Math.PI),'Show the back of the outfit');
    const poses=new Map([[subject.id,fitting]]);
    if(subject.pieces&&subject.worn){
      const before=view.fitting(subject.worn,subject.slot);
      const compatible=before&&before.classId===fitting.classId;
      const actions=compatible?fitting.actions.filter(([id])=>before.actions.some(row=>row[0]===id)):[];
      poses.set('pair',compatible?{...fitting,pair:[before,fitting],actions,
        name:fitting.name,item:'Equipped on left · Compared on right',initial:'idle'}:null);
    }
    const poseTime=()=>running?0:subject.action==='attack'||subject.action==='work'?.565:.755;
    action.onchange=()=>{
      subject.action=action.value;
      time=poseTime();last=0;
      draw();queue();
    };
    fitMode=resetAngle=>{
      const id=current();
      if(id&&!poses.has(id))poses.set(id,view.fitting?.(id,subject.slot));
      const pose=poses.get(id);
      const active=!!(trying&&pose);
      const previous=subject.fit;
      subject.fit=active?pose:null;
      subject.motion=active;
      subject.current=null;
      subject.bounds=null;
      switcher.hidden=!pose;
      button.textContent=active?'Item only':'Try on';
      button.setAttribute('aria-pressed',active);
      reverse.hidden=action.hidden=play.hidden=!active;
      if(active){
        if(pose!==previous){
          action.replaceChildren();
          for(const [key,name] of pose.actions)action.add(new Option(name,key));
          if(!previous||!pose.actions.some(o=>o[0]===subject.action))subject.action=pose.initial;
          action.value=subject.action;
        }
        caption.textContent=pose.item+' · '+pose.name+' · Preview only';
      }else caption.textContent=subject.captions?.[subject.mode]||original;
      root.classList.toggle('is-fitting',active);
      canvas.setAttribute('aria-label',caption.textContent+' in 3D. Drag to turn.');
      if(resetAngle||active!==!!previous){
        time=poseTime();last=0;subject.zoom=false;
        const zoom=bar.querySelector('.model-zoom');
        zoom.textContent='Detail';zoom.setAttribute('aria-pressed','false');
        spin.face(active?pose.angle:home);
      }else draw();
      queue();
    };
    switcher.hidden=!current()||current()==='pair'&&!poses.get('pair');
    action.hidden=reverse.hidden=true;
    button.setAttribute('aria-pressed','false');
    caption.before(switcher);
  }
  if(subject.choices?.length){
    const row=element(root,'div','controls');
    const select=element(row,'select');
    select.setAttribute('aria-label',subject.choiceLabel||'Preview contents or source');
    for(const [key,label] of subject.choices)select.add(new Option(label,key));
    select.value=subject.mode;
    select.onchange=()=>{
      subject.mode=select.value;
      subject.bounds=null;
      caption.textContent=subject.captions[subject.mode];
      canvas.setAttribute('aria-label',caption.textContent+' in 3D. Drag to turn.');
      draw();
    };
  }
  if(subject.type==='series'){
    const row=element(root,'div','controls');
    const pieces=subject.pieces;
    let i=pieces.findIndex(p=>p.id===subject.id);
    const update=()=>{
      const piece=pieces[i];
      lift.hidden=!piece.open;
      lift.textContent=subject.open?'Replace lid':'Lift lid';
      lift.setAttribute('aria-pressed',subject.open);
      caption.textContent=piece.id===subject.id?opts.caption:'Collection preview · '+piece.name;
      canvas.setAttribute('aria-label',caption.textContent+' in 3D. Drag to turn.');
      subject.mode=piece.id;
      subject.motion=piece.motion;
      if(play)play.hidden=!piece.motion;
      subject.bounds=null;
      time=0;
      draw();
      queue();
    };
    if(pieces.length>1){
      const pick=element(row,'select');
      pick.setAttribute('aria-label','Preview another piece from the same collection');
      pieces.forEach((p,j)=>pick.add(new Option((p.id===subject.id?'Selected':p.label)+' · '+p.name,String(j))));
      pick.value=String(i);
      pick.onchange=()=>{i=Number(pick.value);subject.open=false;update();};
    }
    const lift=key(row,'Lift lid',()=>{subject.open=!subject.open;update();});
    lift.hidden=!pieces[i].open;
    lift.setAttribute('aria-pressed',false);
  }
  if(parts) {
    const row=element(root,'div','controls');
    const toggle=key(row,'Preview break',()=>{changeBreak(subject);update();});
    const restore=key(row,'Restore all',()=>{subject.breaks=[];update();});
    const markers=key(row,'Hide markers',()=>{
      subject.hideTargets=!subject.hideTargets;
      markers.textContent=subject.hideTargets?'Show markers':'Hide markers';
      draw();
    });
    const choose=element(row,'select');
    choose.setAttribute('aria-label','Inspect a target on '+subject.name);
    choose.add(new Option('Whole boss','-1'));
    parts.forEach((name,i)=>choose.add(new Option((i+1)+' · '+name,String(i))));
    row.prepend(choose);
    totals=element(root,'section','break-summary');
    const panel=after.closest('.cx-entry')?.querySelector('.cx-parts fieldset');
    const update=()=>{
      pointAt(subject,Number(choose.value));
      toggle.disabled=subject.part<0||(!subject.break&&subject.breaks.length>=2);
      toggle.setAttribute('aria-pressed',!!subject.break);
      toggle.textContent=breakLabel(subject);
      restore.hidden=!subject.breaks.length;
      const preview=subject.rules?.parts[subject.part];
      const selected=subject.part<0?'Tap a numbered marker or choose a part. You can preview two breaks.':
        parts[subject.part]+(subject.break?' · Broken':' · Intact')
        +(!subject.break&&preview?' · Break at '+Math.round(preview.fraction*100)+'% of max HP · '+preview.effect:'')
        +(!subject.break&&opts.bonuses?.[subject.part]?' · '+opts.bonuses[subject.part].text:'');
      if(!subject.breaks.length)subject.situation=null;
      breakPreview(totals,subject);
      caption.textContent=[selected,pairCaption(subject)].filter(Boolean).join(' · ');
      draw();
    };
    choosePart=index=>{
      choose.value=String(index);
      choose.onchange();
    };
    choose.onchange=()=>{
      const radio=panel?.querySelector('input[value="'+choose.value+'"]');
      if(radio&&!radio.checked){
        radio.checked=true;
        radio.dispatchEvent(new Event('change',{bubbles:true}));
      }else update();
    };
    if(panel){
      const follow=e=>{choose.value=e.target.value;update();};
      panel.addEventListener('change',follow);
      release=()=>panel.removeEventListener('change',follow);
      const picked=panel.querySelector('input:checked');
      if(picked)choose.value=picked.value;
    }
    update();
  }
  if(phases?.length) {
    const row=element(root,'div','controls');
    const select=element(row,'select');
    select.setAttribute('aria-label','Preview HP phase');
    phases.forEach((phase,i)=>select.add(new Option('Phase '+(i+1)+' · '+phase.at+'% HP · '+phase.name,String(i))));
    const hint=element(root,'p','caption',phases[0].hint);
    select.onchange=()=>{
      subject.phase=Number(select.value);
      if(subject.situation&&totals){
        subject.situation.hp=phases[subject.phase].at;
        breakPreview(totals,subject);
      }
      hint.textContent=phases[subject.phase].hint;
      draw();
    };
  }
  after.after(root);
  queue();
  return {root,canvas,spin,draw,subject,release};
}
