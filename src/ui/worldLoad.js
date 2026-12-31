// Import is not abortable. Never let a late or superseded module own the
// camera, and don't keep an unresolved download as the next attempt.
let loaded, reloads=0;
function packURL() {
  const path=document.querySelector('meta[name="aw-world-pack"]')?.content;
  if(!/^js\/chunk-[A-Z0-9]{8}\.js$/.test(path))return null;
  const url=new URL(path,document.baseURI);
  if(url.origin!==location.origin)return null;
  // Versioned script queries go directly to the asset host. A fresh module
  // URL avoids WebKit's failed import record on an explicit retry.
  if(reloads)url.searchParams.set('world',String(reloads));
  return url.href;
}

function loadError(stage,message,cause) {
  return Object.assign(new Error(message),{stage,cause});
}

export function loadWorld(signal, preferPack, progress) {
  if(loaded)return Promise.resolve(loaded);
  const pack=packURL();
  const routes=[()=>import('../world-3d/scene.js')];
  if(pack)routes.push(()=>import(pack));
  if(preferPack)routes.reverse();
  return new Promise((resolve,reject)=>{
    let done=false, pending=0, alternate, deadline;
    function finish(error,scene) {
      if(done)return;
      done=true;
      clearTimeout(alternate);
      clearTimeout(deadline);
      signal.removeEventListener('abort',cancel);
      if(error) {
        if(!signal.aborted)reloads++;
        reject(error);
      }else{
        loaded=scene;
        resolve(scene);
      }
    }
    const cancel=()=>finish(loadError('cancel','View changed'));
    if(signal.aborted)return cancel();
    signal.addEventListener('abort',cancel,{once:true});
    function start(retry) {
      if(done||!routes.length)return;
      if(retry)progress('Trying a second download for 3D…');
      const request=routes.shift();
      pending++;
      request().then(module=>{
        if(typeof module.WorldScene!=='function')throw new SyntaxError('Missing 3D scene');
        finish(null,module.WorldScene);
      }).catch(error=>{
        if(done)return;
        pending--;
        if(routes.length)start(true);
        else if(!pending){
          const moduleError=error instanceof SyntaxError||error instanceof ReferenceError;
          finish(loadError(moduleError?'module':'download','3D files could not open',error));
        }
      });
    }
    // The first response can still win while the second route is in flight.
    // One slow request must never strand the controls in a loading state.
    alternate=setTimeout(()=>start(true),9000);
    deadline=setTimeout(()=>finish(loadError('timeout','3D download timed out')),27000);
    start(false);
  });
}

const reason = {
  timeout: 'The 3D download took too long.',
  download: 'The 3D files could not be downloaded.',
  module: 'The browser could not open the 3D files.',
  context: 'The browser could not start a WebGL session.',
  lost: 'The browser released the 3D display.',
  lighting: 'The 3D lighting could not start.',
  terrain: 'The 3D terrain could not start.',
  models: 'The 3D models could not load.',
  setup: 'The 3D camera could not start.',
  draw: 'The 3D scene could not be drawn.',
};

export function worldFailure(error,phase) {
  const stage=Object.hasOwn(reason,error?.stage)?error.stage:phase?'draw':'setup';
  const code=(stage==='draw'&&phase?phase:stage).toUpperCase();
  return reason[stage]+' Playing in 2.5D. (3D-'+code+')';
}
