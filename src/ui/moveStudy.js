// Read-only controls for the existing Combat and class guide replays.
// Step the actual hand markers, rather than dividing the move into equal
// slices. The lead hand can change, and two shots can arrive out of order.
import { flightSpan } from '../world-3d/beats.js';

const variantNames = {
  never_skip_leg_day:'Spend Rest · 2 kicks',
  queue_marshal_b:'On the line · 3 sweeps',
  karung_guni_b:'2 scrap · 5 swings',
};

function button(parent,text,action,pressed) {
  const b=document.createElement('button');
  b.type='button';
  b.textContent=text;
  b.onclick=action;
  if(pressed!=null)b.setAttribute('aria-pressed',String(pressed));
  parent.append(b);
  return b;
}

export function studyControls(view,subject,worn,seek,change){
  view.classList.add('skill-lesson');
  const controls=document.createElement('span');
  const beats=document.createElement('span');
  const note=document.createElement('small');
  note.textContent=(worn?'Your equipment':'Class equipment')+' · Drag to rotate';
  controls.className='study-choices';
  beats.className='study-beats';
  beats.setAttribute('role','group');
  beats.setAttribute('aria-label','Jump to a moment in this move');
  view.append(controls,beats,note);
  const toggle=(name,key)=>{
    const b=button(controls,name,()=>{
      subject[key]=!subject[key];
      b.setAttribute('aria-pressed',String(subject[key]));
      change();
    },subject[key]);
    return b;
  };
  let speed=1;
  const pace=button(controls,'½ speed',()=>{
    speed=speed===1?.5:1;
    pace.setAttribute('aria-pressed',String(speed===.5));
  },false);
  toggle('Effects','effects');
  const target=toggle('Target','target');
  const extra=variantNames[subject.action];
  const variant=button(controls,extra||'Other swing',()=>{
    subject.variant=1-subject.variant;
    variant.setAttribute('aria-pressed',String(!!subject.variant));
    seek(0);
  },false);
  const frames=[];
  let prev='';
  function show(active) {
    controls.hidden=beats.hidden=note.hidden=!active;
    if(!active)return;
    const {contacts,projectile,phase}=subject;
    const key=contacts.join('/')+'-'+projectile;
    if(prev!==key){
      prev=key;
      target.hidden=!contacts.length;
      variant.hidden=!extra&&!(contacts.length&&subject.kit?.dual);
      beats.replaceChildren();
      frames.length=0;
      const mark=(at,label)=>{
        const b=button(beats,label,()=>seek(at));
        frames.push({b,at});
      };
      if(!contacts.length){
        mark(.18,'Wind-up');
        mark(.53,'Peak');
        mark(.83,'Recovery');
      }else{
        const order=contacts.map((at,i)=>({at,i})).sort((a,b)=>a.at-b.at);
        const paired=subject.kit?.dual&&order.length===2;
        for(const [index,{at,i}] of order.entries()){
          const which=paired?(i?'Off hand':'Main hand'):order.length>1?String(index+1):'';
          if(projectile) {
            // Show the missile just clear of the muzzle, then the moment
            // the target recoils and the impact starts to spread.
            mark(at+flightSpan(at)*.17,which&&paired?which:('Release '+which).trim());
            mark(at+flightSpan(at)+.018,order.length>1?'Impact '+(index+1):'Impact');
          }else mark(at+.007,paired?which:('Hit '+which).trim());
        }
      }
    }
    for(const {b,at} of frames){
      const current=Math.abs(phase-at)<.004;
      if(b.hasAttribute('aria-current')!==current){
        if(current)b.setAttribute('aria-current','step');
        else b.removeAttribute('aria-current');
      }
    }
  }
  return {show,get speed(){return speed;}};
}
