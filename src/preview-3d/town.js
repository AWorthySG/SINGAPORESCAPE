import { landscape } from './landscape.js';
import { Mesh } from './mesh.js';
import { finish } from './surfaces.js';
import { mosque, shophouse, arch, stall } from './architecture.js';
import { lamp, fountain, bench, planter, tree, stump, treeScale, treeSpecies } from './garden.js';
import { plaza } from './plaza.js';

// One footprint list for pathfinding, camera cutaways and rendered scenery.
// Units are metres local to the prototype, centred on the market.
export function layout() {
  const props=[], entities=[], walls=[];
  function place(model,x,z,w,d,h,yaw=0,variant=0) {
    const bounds={x,z,w,d,h};
    if (w) walls.push(bounds);
    props.push({model,bounds,yaw,variant});
  }
  function visit(kind,name,x,z,extra={}) {
    const entity={kind,name,x,z,yaw:0,active:true,walk:0,swing:0,hurt:0,...extra};
    entities.push(entity);
    return entity;
  }
  place(mosque,0,-13,10.3,6.2,8.7);
  for (const sign of [-1,1]) {
    const turn=-sign*Math.PI/2;
    for (let i=0;i<3;i++) place(shophouse,9.6*sign,-7+4*i,4.2,3.98,5,turn,sign<0?[1,0,4][i]:[3,2,5][i]);
    for (let i=0;i<2;i++) place(shophouse,(7.2+4*i)*sign,-13,3.98,4.2,5,0,sign<0?2+i:5-i);
    place(stall,5.8*sign,4,1.55,2.36,2.6,turn,sign<0?3:2);
    place(bench,4.8*sign,-5.4,.62,1.6,1.1,turn);
    for (const z of [-8.6,-1.2,6.3]) place(lamp,5.6*sign,z,.4,.4,3);
    for (const z of [-7.1,-.3,2.1]) place(planter,6.6*sign,z,.68,1.4,1,turn,z<0?1:0);
    place(planter,3.7*sign,-9,1.4,.68,1,0,1);
    place(planter,3.2*sign,9,1.4,.68,1);
    walls.push({x:2*sign,z:9,w:.86,d:.9,h:3.9});
  }
  place(arch,0,9,0,1,4);
  place(fountain,2,-3,2.93,2.93,1.7);
  visit('guide','Kampong Guide',-2.1,1.6,{yaw:.64});
  visit('bank','Bank of Singapore',-7,-3,{yaw:Math.PI/2});
  const varieties=['Angsana','Coconut palm','Trumpet tree'];
  for (const [x,z,v] of [
    [-4.2,-7,2],[4.4,-7,0],[-4.4,-.4,0],[4.6,1,2],[-7.6,6.1,1],[8,6.5,1],
    [-4.9,9.6,2],[5.1,10,0],[-8,13,0],[9,13,2],[-13.8,3,1],[13.8,3,1],
    [-13.9,-4,0],[14,-5,2],[-14,10,2],[14,10,0],[-12,14,1],[13,14,1],
  ]) {
    const node=visit('tree',varieties[v],x,z,{variant:v,hp:3,max:3});
    place(tree,x,z,.74,.74,4.3,(z+x)*2,v);
    props.at(-1).node=node;
    node.wall=props.at(-1).bounds;
  }
  const wild = (kind,name,x,z,max,reach) => visit(kind,name,x,z,
    {max,hp:max,reach,home:{x,z},yaw:Math.atan2(-x,4-z),enemy:true,rest:0});
  wild('chicken','Kampung chicken',2.9,4.9,24,1.4);
  wild('chicken','Kampung chicken',-3,-5.3,24,1.4);
  wild('chicken','Kampung chicken',-6.6,11.4,24,1.4);
  wild('boar','Wild boar',3.2,12.5,86,2.1);
  wild('boar','Wild boar',-11,7.5,86,2.1);
  // Space the practice line so one shortbow volley can fan out and a
  // well-aligned longbow or rifle can pierce all three targets.
  for (const x of [9.4,10.8,12.2]) {
    wild('dummy','Target',x,5.5,500,0);
    entities.at(-1).yaw=-Math.PI/2;
  }
  return {entities,props,walls};
}

function lanterns(m,z) {
  const y = x => 3.9 + x*x*.016;
  for (let i=-7;i<=7;i++) {
    const x=i-.5;
    m.rod(x,y(x),z,x+1,y(x+1),z,.018,0x453046,4);
    if (i%2) {
      m.rod(i,y(i),z,i,y(i)-.26,z,.017,0x503534,4);
      m.ellipsoid(i,y(i)-.32,z,.147,.194,.147,0xe54531,8,5);
      for (const offset of [.13,.49]) m.frustum(i,y(i)-offset,z,.08,.08,.05,0xfbbe52,8);
      m.frustum(i,y(i)-.57,z,.035,.014,.14,0xffbe4e,5);
    } else {
      const h=y(i);
      m.tri([i-.21,h,z],[i+.21,h,z],[i,h-.4,z],i%4 ? 0xffcd59 : 0x239897);
    }
  }
}

// Cool the canopy beside the south gate a little so the Guide and the
// sunlit plaza stand out. This is a one-time tint on the district mesh.
// Leave the trunks, harvest targets and the trees in the full game alone.
function gateShade(mesh, start) {
  const {data, surfaces} = mesh;
  for (let v = start; v < mesh.count; v++) {
    const kind = surfaces[v] & 255;
    if (kind !== finish.foliage && kind !== finish.leaf) continue;
    const i = v * 9 + 6;
    data[i] = data[i] * .76 + .035;
    data[i+1] = data[i+1] * .77 + .064;
    data[i+2] = data[i+2] * .81 + .078;
  }
}

export function buildTown({props},coarse=0) {
  const mesh=new Mesh(), parts=[];
  mesh.coarse=coarse;
  function batch(draw,bounds,hidden) {
    const start=mesh.count;
    draw();
    parts.push({start,count:mesh.count-start,bounds,hidden});
  }
  batch(()=>{
    plaza(mesh);
    // Low garden wall at the walkable district limit.
    for (let side=0;side<4;side++) mesh.group(0,0,0,side*Math.PI/2,()=>{
      mesh.box(0,.32,16,32,.64,.35,0xe9c191);
      mesh.box(0,.7,16,32,.12,.45,0xa3513c);
      for (let x=-16;x<16;x+=4) {
        mesh.box(x,.5,16,.54,1,.54,0xffdfad);
        mesh.frustum(x,1.11,16,.47,.16,.24,0xad493e,4);
      }
    });
  });
  for (const {model,bounds:b,yaw,variant,node} of props) {
    mesh.distant=coarse&&node&&Math.abs(b.x)>9;
    const start = mesh.count;
    batch(()=>mesh.group(b.x,0,b.z,yaw,()=>landscape(mesh,node?'tree':'town',()=>model(mesh,variant))),b.h>1.8 ? {...b,w:b.w||5} : null,
      node ? ()=>!node.active : null);
    if (node && b.z > 5 && b.z < 11) gateShade(mesh, start);
    if (node) batch(()=>mesh.group(b.x,0,b.z,yaw,()=>landscape(mesh,'tree',()=>stump(mesh,treeSpecies[variant])),treeScale[variant]),null,()=>node.active);
  }
  for (const z of [-7,1]) batch(()=>lanterns(mesh,z),{x:0,z,w:15,d:.2,h:4.5});
  return {mesh,parts};
}
