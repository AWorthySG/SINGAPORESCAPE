import {MRT_BRANCHES,MRT_ROUTES,MRT_CIRCLE_LINK} from '../data/mrtNetwork.js';
import {MRT_LINES} from '../data/transport.js';

const groups=Object.entries(MRT_BRANCHES).map(([id,lines])=>({
  id,...MRT_LINES[lines[0]],branches:lines.map(key=>MRT_ROUTES[key]).concat(id==='CC'?[MRT_CIRCLE_LINK]:[])
}));

export function chartRail(field,s,rail,filters,change){
  if(!rail?.length)return;
  const stops=new Map(rail.map(m=>[m.station.id,m]));
  const routes=groups.filter(line=>line.branches.some(branch=>branch.some(id=>stops.has(id))));
  if(!routes.length)return;
  const doc=field.ownerDocument;
  const bar=doc.createElement('div');
  bar.className='relief-rail';
  bar.innerHTML='<label>Rail layer <select aria-label="Highlight an MRT line"><option value="">Off</option><option value="*">All lines</option></select></label>'
    +'<button type="button" class="rm-previous" title="Previous stop" aria-label="Previous stop">‹</button>'
    +'<select class="rm-stop" aria-label="Select a station"></select>'
    +'<button type="button" class="rm-next" title="Next stop" aria-label="Next stop">›</button>';
  field.firstElementChild.after(bar);
  const [line,station]=bar.querySelectorAll('select'),[previous,next]=bar.querySelectorAll('button');
  for(const route of routes){
    const opt=doc.createElement('option');opt.textContent=route.name;opt.value=route.id;line.append(opt);
  }
  let open=[],mode;
  function select(by){
    if(!open.length)return;
    const i=station.selectedIndex<0?0:(by+station.selectedIndex+open.length)%open.length;
    change(open[i]);
  }
  previous.onclick=()=>select(-1);next.onclick=()=>select(1);
  station.onchange=()=>select(0);
  function switchLine(){
    mode=line.value;
    const chosen=routes.find(r=>r.id===mode);
    const enabled=mode?chosen?[chosen]:routes:[];
    s.track=[];
    const order=new Set();
    for(const r of enabled)for(const branch of r.branches){
      let prev;
      for(const id of branch){
        const mark=stops.get(id);
        if(mark){
          order.add(mark);
          if(prev)s.track.push({from:prev,to:mark,colour:parseInt(r.colour.slice(1),16)});
        }
        prev=mark;
      }
    }
    open=[...order];
    if(mode==='*')open.sort((a,b)=>a.station.name.localeCompare(b.station.name));
    station.replaceChildren();
    for(const m of open){
      const opt=doc.createElement('option');
      opt.textContent=m.station.codes.join(' · ')+'  '+m.station.name;
      station.appendChild(opt);
    }
    previous.hidden=next.hidden=station.hidden=!open.length;
    bar.style.setProperty('--track',chosen?.colour||'#26585b');
    station.selectedIndex=-1;
    s.routeStops=mode?open:null;
  }
  line.onchange=()=>{
    switchLine();
    change(null,open);
  };
  switchLine();
  return current=>{
    const shown=filters.has('mrt');
    bar.hidden=!shown;
    if(!shown&&mode){line.value='';switchLine();}
    const at=current?.station?.id;
    if(open.length)station.selectedIndex=open.findIndex(v=>v.station.id===at);
  };
}
