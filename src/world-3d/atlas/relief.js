// A map is cut from the current country's tile grid. Reduce once per scale,
// then keep just the blocks the camera is near. Zooming all the way in
// restores individual road, water, stair, pier and beach squares.
import { Mesh } from '../../preview-3d/mesh.js';
import { TERRAIN as T } from '../../data/terrain.js';

const size=16;
const colours=[0x95c474,0xe6b36f,0x58adbf,0xffdc98,0xb4bcb7,0xb66d48,0x468965];
const shadows=[0x476953,0x93613d,0x276c86,0xc99857,0x677382,0x723e31,0x2d6653];
const sea=0x4898aa;
const widthOf=w=>w.width,heightOf=w=>w.mapHeight||w.height;
const light=(c,n)=>((c>>16)+n<<16)+(((c>>8&255)+n)<<8)+((c&255)+n);
const hash=(x,y)=>(Math.imul(x,2654435761)^Math.imul(y,1597334677))>>>0;
function pickType(count,n){
  if(count[T.WATER]*2>n)return T.WATER;
  // Roads only a tile wide would disappear from an ordinary majority vote.
  if(count[T.WOOD]>.036*n)return T.WOOD;
  if(count[T.PATH]>.087*n)return T.PATH;
  if(count[T.STONE]>.16*n)return T.STONE;
  if(count[T.SAND]>.18*n)return T.SAND;
  if(count[T.DARKGRASS]>.42*n)return T.DARKGRASS;
  return T.GRASS;
}
function reduce(world,stride){
  const width=widthOf(world),height=heightOf(world);
  const w=Math.ceil(width/stride),h=Math.ceil(height/stride);
  const cells=new Uint8Array(w*h);
  const counts=new Uint32Array(7);
  // Bound the cost on very large countries, always sampling a cell centre.
  const hop=Math.max(1,stride>>3),start=hop>>1;
  const {terrain,relief,boardwalk}=world;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x0=stride*i,x1=Math.min(x0+stride,width);
    const y0=stride*j,y1=Math.min(y0+stride,height);
    let n=0,level=0;
    counts.fill(0);
    for(let y=Math.min(y0+start,y1-1);y<y1;y+=hop){
      for(let x=Math.min(x0+start,x1-1);x<x1;x+=hop){
        const k=y*width+x;
        const type=terrain[k];
        counts[type===T.WATER&&boardwalk?.cells?.has(k)?T.WOOD:type]++;
        if(relief)level=Math.max(level,relief.level[k]||0);
        n++;
      }
    }
    const kind=n===1?counts.indexOf(1):pickType(counts,n);
    cells[j*w+i]=kind+8*level;
  }
  return {w,h,cells,stride};
}

const rise=[.069,.071,0,.032,.078,.048,.094];
function altitude(key,gain){
  if(key===-1)return -.042;
  return gain*(rise[key&7]+(key>>3)*.067);
}

function edge(m,x,z,u,v,bottom,top,c){
  if(bottom>=top)return;
  m.quad([x,bottom,z],[u,bottom,v],[u,top,v],[x,top,z],c);
}

function build(sheet,bx,by) {
  const m=new Mesh();
  const {grid:{w,h,cells},gain,unit,right,front}=sheet;
  const ex=Math.min(w,bx+size),ey=Math.min(h,by+size);
  for(let j=by;j<ey;j++){
    let i=bx;
    while(i<ex){
      const key=cells[j*w+i],type=key&7;
      let end=i+1;
      while(end<ex&&cells[j*w+end]===key)end++;
      const x=i*unit,z=j*unit,lastX=Math.min(right,end*unit),lastZ=Math.min(front,z+unit);
      const y=altitude(key,gain),c=colours[type],side=shadows[type];
      const r=hash(i,j);
      const splash=type===T.WATER;
      const tone=splash?(r%13)-6:((r%7)-3);
      const tint=type===T.SAND?c:light(c,tone);
      m.quad([x,y,z],[x,y,lastZ],[lastX,y,lastZ],[lastX,y,z],tint);
      const before=i===0?-1:cells[j*w+i-1],after=end===w?-1:cells[j*w+end];
      edge(m,x,z,x,lastZ,altitude(before,gain),y,side);
      edge(m,lastX,lastZ,lastX,z,altitude(after,gain),y,side);
      for(let col=i;col<end;col++){
        const a=unit*col,b=Math.min(right,a+unit),code=hash(col,j);
        const back=j===0?-1:cells[(j-1)*w+col],ahead=j===h-1?-1:cells[(j+1)*w+col];
        edge(m,a,z,b,z,altitude(back,gain),y,side);
        edge(m,b,lastZ,a,lastZ,altitude(ahead,gain),y,side);
        // Ripple ridges, navigable planks, beach foam and isolated trees
        // are relief marks. Every map square still selects the original tile.
        if(splash){
          if((back>=0&&back!==T.WATER)||(ahead>=0&&ahead!==T.WATER)){
            const f=back!==T.WATER?z:lastZ-.198*unit;
            m.quad([a,.0003,f],[a,.0003,f+.2*unit],[b,.0003,f+.2*unit],[b,.0003,f],0xbdf6df);
          }else if(code%28===2){
            const v=z+unit*.52,u=.259*unit;
            m.tri([a+u,.001,v],[a+u,.003,v+.112*unit],[b,.001,v],0x9adce0);
          }
        }else if(type===T.WOOD&&sheet.grid.stride<=2){
          m.quad([a,y+.0003,z],[a,y+.0003,z+.093*unit],[b,y+.0003,z+.093*unit],[b,y+.0003,z],0x924831);
        }else if(type===T.DARKGRASS&&code%19===0){
          const r=Math.min(unit,.126*gain);
          m.frustum(a+unit*.5,y+r*.42,z+.5*unit,r*.51,0,.938*r,code%2?0x316d55:0x4f9362,5);
        }
      }
      i=end;
    }
  }
  return m.buffer.slice();
}

export function atlasScale(world) {
  return 9.5/Math.max(widthOf(world),heightOf(world));
}
export class AtlasLayers {
  constructor(world){
    this.world=world;
    this.layers=new Map();
    this.pieces=new Map();
    this.size=0;
    this.scale=atlasScale(world);
    this.width=widthOf(world);
    this.height=heightOf(world);
  }
  layer(zoom,low){
    const {width,height,scale}=this;
    const stride=2**Math.max(0,Math.round(Math.log2(Math.max(width,height)/(low?93:137)/zoom)));
    let grid=this.layers.get(stride);
    if(!grid) {
      grid=reduce(this.world,stride);
      this.layers.set(stride,grid);
    }
    const gain=Math.max(.064,Math.min(1,stride*scale*14.8));
    const previous=this.sheet;
    if(previous?.grid===grid)return previous;
    const heightAt=(x,z)=>{
      const i=Math.floor(x/stride),j=Math.floor(z/stride);
      return i<0||j<0||i>=grid.w||j>=grid.h?-.042:altitude(grid.cells[j*grid.w+i],gain);
    };
    return this.sheet={grid,unit:scale*stride,gain,heightAt,right:scale*width,front:scale*height};
  }
  draw(m,frame){
    const {grid,right,front,unit}=this.sheet;
    const {x0,z0,x1,z1}=frame.extent;
    const n=unit*size;
    m.box(.5*right,-.155,.5*front,right+.068,.194,front+.068,0x294d60);
    m.box(.5*right,-.064,.5*front,right+.088,.044,front+.088,0xe9b869);
    m.box(.5*right,-.039,.5*front,right+.018,.008,front+.018,sea);
    const ax=Math.max(0,Math.floor(x0/n)),bx=Math.min(Math.ceil(grid.w/size),Math.ceil(x1/n));
    const az=Math.max(0,Math.floor(z0/n)),bz=Math.min(Math.ceil(grid.h/size),Math.ceil(z1/n));
    for(let j=az;j<bz;j++)for(let i=ax;i<bx;i++){
      if(frame.outside(n*(i+.5),n*(j+.5),n*.721+.157*this.sheet.gain))continue;
      const key=grid.stride+'/'+i+'/'+j;
      let block=this.pieces.get(key);
      if(block)this.pieces.delete(key);
      else{
        block=build(this.sheet,i*size,j*size);
        this.size+=block.length;
        while(this.pieces.size&&this.size>2350000){
          const key=this.pieces.keys().next().value;
          this.size-=this.pieces.get(key).length;
          this.pieces.delete(key);
        }
      }
      this.pieces.set(key,block);
      m.append(block);
    }
  }
}
