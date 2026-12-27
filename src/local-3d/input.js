import { ACTIONS,ROWS,PAD_BUTTONS } from './practice.js';

export function useControls(bindings,players,action,toggle,first=0){
  const down=new Map(),held=new Set(),last=new Map(),buttons=new Map();
  let locked=true,arming=true;
  const recycle=()=>{
    held.clear();
    for(const seat of down.values())if(seat!=null)held.add(seat);
    for(const [seat,button] of buttons)button.classList.toggle('camp-hold',held.has(seat));
  };
  function press(seat,key,source){
    if(locked||down.has(source))return;
    down.set(source,key==='attack'?seat:null);
    recycle();
    action(seat,key);
  }
  function release(source){
    if(down.delete(source))recycle();
  }
  function keyboard(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,select,textarea,[contenteditable]'))return;
    if(e.code==='Space'||e.code==='Escape'){
      if(locked&&e.code==='Space'&&e.target.closest?.('button'))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)toggle();
      return;
    }
    const key=e.key?.toUpperCase();
    const chr=e.code==='Semicolon'?';':key;
    if(!chr||chr.length!==1)return;
    const seat=ROWS.slice(0,players).findIndex(row=>row.includes(chr));
    const index=seat<0?-1:ROWS[seat].indexOf(chr);
    if(index<0)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)press(seat,ACTIONS[index],'kbd/'+e.code);
  }
  function keyUp(e){release('kbd/'+e.code);}
  window.addEventListener('keydown',keyboard,true);
  window.addEventListener('keyup',keyUp,true);
  for(const {button,seat,key} of bindings){
    if(key==='attack')buttons.set(seat,button);
    button.onpointerdown=e=>{
      if(e.button!==0||locked)return;
      e.preventDefault();
      try{button.setPointerCapture(e.pointerId);}catch{/* Touch release is also observed on the window. */}
      press(seat,key,'tap/'+e.pointerId);
    };
    button.oncontextmenu=e=>e.preventDefault();
    button.onlostpointercapture=e=>release('tap/'+e.pointerId);
    button.onclick=e=>{if(e.detail===0&&!locked)action(seat,key);};
  }
  const up=e=>release('tap/'+e.pointerId);
  window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
  function clear(){
    down.clear();last.clear();recycle();arming=true;
  }
  return {
    held,
    enabled(value){locked=!value;if(locked)clear();},
    poll(){
      if(!navigator.getGamepads)return;
      let pads;
      try{pads=[...navigator.getGamepads()].filter(p=>p?.connected&&p.mapping==='standard').slice(0,players);}
      catch{return;}
      for(let seat=0;seat<players;seat++){
        const pad=pads[(seat+players-first)%players];
        for(const [index,code] of [...PAD_BUTTONS,9].entries()){
          const id='pad/'+seat+'/'+code;
          const pressed=!!pad?.buttons[code]?.pressed;
          if(!arming&&!last.get(id)&&pressed){
            if(index===4){last.set(id,true);toggle();return;}
            press(seat,ACTIONS[index],id);
          }
          if(!pressed)release(id);
          last.set(id,pressed);
        }
      }
      arming=false;
    },
    destroy(){
      clear();
      window.removeEventListener('keydown',keyboard,true);
      window.removeEventListener('keyup',keyUp,true);
      window.removeEventListener('pointerup',up,true);
      window.removeEventListener('pointercancel',up,true);
      for(const {button} of bindings){
        button.onpointerdown=button.onlostpointercapture=button.onclick=button.oncontextmenu=null;
      }
    },
  };
}
