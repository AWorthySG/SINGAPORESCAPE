// A saved photo is a print on an easel. It stays on the frame while the
// camera moves, and the reverse is a second print readable from behind.
import { PHOTO_ASSIGNMENTS } from '../../data/islandlife.js';
import { TEXTILE_PROJECTS } from '../../data/textiles.js';
import { hasFieldRecord, RECORDS } from '../../game/fieldrecords.js';
import { homePrint } from '../../render/islandlife.js';
import { itemIconImage } from '../../render/icons.js';
import { texturedFace } from '../surface.js';
import { batik } from '../life/cloth.js';
import { rigid } from '../../preview-3d/models/figure.js';
import { elevation } from '../view.js';
import { wood, teak, brass, gold, cream, white, sides, bead, badge, plank } from '../ports/masonry.js';

function printOn(art,key,img,x,y,z,w,h,depth) {
  if (!img?.complete||!img.naturalWidth) return;
  const pic=art.sprite(key,img,w,h,g=>g.drawImage(img,-w/2,-h/2,w,h));
  if (!pic||pic.blank) return;
  for(const s of sides) {
    const a=w/2*s,b=h/2,c=z+s*depth;
    texturedFace(art.mesh,[x-a,y+b,c],[x+a,y+b,c],[x+a,y-b,c],[x-a,y-b,c],
      pic.u0,pic.v0,pic.u1,pic.v1,0xffffff,0xffffff,-1);
  }
}

function easel(m){
  for(const s of sides){
    for(const d of sides)plank(m,.338*s,.026,.203*d,.223*s,.561,0,.059,.057,wood);
    m.box(0,.453,.062*s,.927,.069,.048,brass);
    m.box(0,.842,.056*s,.808,.592,.017,cream);
    for(const a of sides)for(const b of sides)bead(m,.402*a,.842+.302*b,.06*s,.033,gold);
  }
  m.block(0,.842,0,.894,.699,.112,teak,.034);
  m.box(0,1.194,0,.53,.027,.086,brass);
  badge(m,0,1.221,.031,.069,gold,6);
}

function hanger(m) {
  for(const d of sides) {
    m.block(.417*d,.054,0,.112,.107,.43,teak,.031);
    m.frustum(.417*d,.696,0,.043,.033,1.293,wood,8);
    bead(m,.417*d,1.38,0,.058,gold);
  }
  m.rod(-.485,1.289,0,.485,1.289,0,.043,teak,8);
}

export function displays(scene) {
  const {game,view,instances,shadows,art}=scene;
  const home=game.home,life=game.islandLife;
  if(game.world.country||!home?.owned||!home.origin||!life) return;
  const tile=home.tile(4,3),x=tile.x+.5,z=tile.y+.5;
  if(!view.inFrame(view.project(x,z),3)) return;
  const photo=life.display&&PHOTO_ASSIGNMENTS.find(a=>a.id===life.display);
  if(photo){
    const y=elevation(game.world,x,z);
    instances.put('album',easel,x,y,z);
    printOn(art,'album/'+photo.id,homePrint(game,photo),x,y+.842,z,.747,.531,.068);
    shadows.at(x,z,.492,.199,.399);
  }
  const id=life.textiles?.display;
  const textile=id&&TEXTILE_PROJECTS.find(t=>t.id===id);
  if(textile) {
    const y=elevation(game.world,x+1,z);
    instances.put('batik-pole',hanger,x+1,y,z);
    const pitch=scene.calm?0:Math.sin(scene.clock*2.94)*.099;
    scene.figures.group(x+1,y+1.289,z,0,()=>rigid(scene.figures,'batik-panel/'+id,m=>batik(m,textile)),1,pitch);
    shadows.at(x+1,z,.533,.147,.349);
  }
}

export function trophies(scene,x,y,z){
  const {game,art,mesh:m}=scene;
  const shown=RECORDS.filter(({id})=>game.fieldRecords?.display?.includes(id)&&hasFieldRecord(game,id));
  for(let j=0;j<shown.length;j++) {
    const u=x+(j-(shown.length-1)*.5)*.393,v=y+1.478;
    const {icon}=shown[j];
    m.rod(u,v-.236,z,u,v,z,.034,brass,6);
    m.rod(u,v,z-.077,u,v,z+.077,.184,gold,16);
    m.rod(u,v,z-.084,u,v,z+.084,.149,white,16);
    printOn(art,'record/'+icon,itemIconImage(icon),u,v,z,.218,.218,.088);
  }
}
