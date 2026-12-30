import { finish as F } from './surfaces.js';
import { brushwork } from './nap.js';

// Seamless height fields for the modelling materials. One small, shared
// texture supplies tangent slope (RG), cavities (B) and roughness (A).
// Only a local generator is used. The game and drops never consume its seed.
const tile=64, border=4, side=tile-2*border, area=side*side;
const tau=2*Math.PI;
const byte=x=>Math.min(255,Math.max(0,Math.round(255*x)));
const ease=x=>x*x*(3-2*x);
const fract=x=>x-Math.floor(x);
export function field(period,seed,n=side) {
  const grid=new Float32Array(period*period),out=new Float32Array(n*n);
  for(let i=0;i<grid.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    grid[i]=seed/2147483648-1;
  }
  for(let y=0;y<n;y++){
    const v=y*period/n,a=Math.floor(v),p=a*period,q=(a+1)%period*period,fy=ease(v-a);
    for(let x=0;x<n;x++){
      const u=x*period/n,i=Math.floor(u),j=(i+1)%period,fx=ease(u-i);
      out[y*n+x]=(grid[p+i]*(1-fx)+grid[p+j]*fx)*(1-fy)+(grid[q+i]*(1-fx)+grid[q+j]*fx)*fy;
    }
  }
  return out;
}

let pixels;
export function materialPage() {
  if(pixels)return pixels;
  const width=tile*8,height=tile*4,data=new Uint8Array(width*height*4);
  const broad=field(4,3079),fine=field(13,8191),tooth=field(27,7907),dust=field(side,419);
  const heights=new Float32Array(area),rough=new Float32Array(area);
  // Work in texel units so the finite differences give a surface gradient.
  // The periodic gutter keeps filtered samples clear of the next material.
  for(let kind=0;kind<32;kind++){
    const marks=brushwork(kind,side);
    for(let i=0;i<area;i++){
      const x=i%side/side,y=Math.floor(i/side)/side,u=tau*x,v=tau*y;
      const a=broad[i],b=fine[i],c=tooth[i],d=dust[i];
      const grain=.53*a+.26*b+.15*c+.06*d;
      let h=0,r=.75;
      switch(kind) {
        case F.skin:
          h=.052*grain+.011*d;r=.56+.047*a;break;
        case F.cloth: case F.cane: {
          // Alternate which yarn goes over the other at each crossing.
          const f=kind===F.cloth?6:3,warp=Math.sin(u*f),weft=Math.sin(v*f);
          h=.14*(warp*warp+weft*weft)+.19*warp*weft+.029*d;
          r=.83+.062*a;break;
        }
        case F.leather:
          h=.087*c+.19*grain-.117*Math.max(0,.47-Math.abs(b)*3)+.024*d;
          r=.5+.107*b+.074*c;break;
        case F.metal: case F.bronze: case F.zinc: {
          const brushed=Math.sin(18*v+.57*a+.48*Math.sin(3*u));
          const scratch=Math.max(0,Math.cos(5*v-u+.29*Math.sin(2*u))-.963)*Math.max(0,a);
          h=.043*grain+.011*brushed+.009*d-.83*scratch;
          r=(kind===F.metal?.267:kind===F.zinc?.454:.349)+.041*a+.035*c+.03*brushed+4*scratch;
          break;
        }
        case F.wood: case F.timber: case F.bark: {
          const bark=kind===F.bark;
          const ring=u*(bark?6:9)+1.35*Math.sin(v+2*u)+.49*Math.sin(2*v-u)+a+.25*b;
          const seam=Math.max(0,Math.cos(ring)-.53);
          h=(bark?.37:.146)*grain+(bark?.14:.046)*Math.sin(ring)-(bark?.75:.11)*seam;
          r=(bark?.886:.586)+.068*a+.084*seam;break;
        }
        case F.fur: case F.hair: case F.feather: {
          const feather=kind===F.feather;
          const strand=feather?12*v+4*Math.abs(Math.sin(2*u)):13*u+1.61*Math.sin(v*2+u*3)+.69*a;
          h=.039*Math.sin(strand+.48*b)+.047*c+.023*d+.102*grain;
          r=(kind===F.hair?.38:feather?.51:.76)+.082*b;break;
        }
        case F.scale: {
          const row=y*6,dy=fract(row);
          const phi=tau*(x*4+.5*(Math.floor(row)%2));
          const arch=dy+.173*Math.cos(phi);
          // An overlapping scale tapers to a thin raised rim at its edge.
          const t=fract(arch);
          h=.53*Math.sin(t*Math.PI*.84)+.104*Math.cos(phi)*Math.sin(dy*Math.PI)+.04*grain;
          r=.311+.051*b+.12*(1-t);break;
        }
        case F.wet: case F.crystal: case F.glazing: case F.glaze: case F.pool:
          h=(kind===F.pool?.136:kind===F.glaze?.044:.013)*grain;
          r=(kind===F.glaze?.247:kind===F.crystal?.139:.178)+.026*b;break;
        case F.horn:
          h=.074*grain+.038*Math.sin(11*v+.59*Math.sin(u*2)+.26*a);
          r=.433+.077*b;break;
        case F.stone: case F.mineral: case F.earth: {
          // Pale ledges and darker seams on a chipped edge. Each line
          // crosses at a different angle to the grain of the rock.
          const plane=Math.sin(v*4+u+.74*a+.28*b);
          const fault=Math.max(0,1-3.371*Math.abs(plane));
          const chip=Math.max(0,c+.33*d-.53);
          h=.56*grain+.077*d-.32*Math.max(0,.47-3*Math.abs(a+.22*b));
          if(kind!==F.earth)h+=.097*plane-.168*fault+.21*chip;
          r=(kind===F.mineral?.513:.827)+.084*c-.061*a+.151*fault;break;
        }
        case F.leaf: case F.foliage: {
          const vein=Math.sin(2*u),rib=Math.max(0,1-6*Math.abs(vein));
          h=.076*Math.sin(v*8-3.61*Math.abs(vein))+.167*rib+(kind===F.leaf?.086:.142)*grain;
          r=.51+.091*a-.057*rib;break;
        }
        case F.paper:
          h=.044*grain+.021*d;r=.902+.035*a;break;
        case F.render: case F.masonry:
          h=.241*grain+.058*d+.044*c;r=.875+.043*b;break;
        case F.tile:
          h=.121*grain+.037*d;r=.49+.093*a;break;
        // Two spare cells supply sand and ripples on the world floor.
        // The sand shader only uses RGB. Share its texel with the
        // field pigment, keeping the page size and sample count fixed.
        case 0:h=.209*grain+.066*d;r=.5+marks.wash[i];break;
        case 31:h=.371*a+.112*b+.027*c;r=.17+.026*a;break;
      }
      heights[i]=h+(marks?marks.height[i]:0);
      rough[i]=r;
    }
    const left=kind%8*tile,top=Math.floor(kind/8)*tile;
    for(let j=0;j<tile;j++)for(let i=0;i<tile;i++){
      const x=(i+side-border)%side,y=(j+side-border)%side;
      const a=heights[y*side+(x+side-1)%side],b=heights[y*side+(x+1)%side];
      const c=heights[((y+side-1)%side)*side+x],d=heights[((y+1)%side)*side+x];
      const p=4*((top+j)*width+left+i),k=y*side+x;
      data[p]=byte(.5+.5*(a-b));data[p+1]=byte(.5+.5*(c-d));
      data[p+2]=byte(.5+.41*heights[k]+.34*(4*heights[k]-a-b-c-d)+(kind&&marks?marks.wash[k]:0));
      data[p+3]=byte(rough[k]);
    }
  }
  return pixels={data,width,height};
}

const maps=new WeakMap();
export function bindRelief(gl,u) {
  if(u.craft==null)return;
  gl.activeTexture(gl.TEXTURE4);
  let tex=maps.get(gl);
  if(!tex){
    const {data,width,height}=materialPage();
    tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    // The shader attenuates the height contribution with the continuous
    // UV footprint. Hardware mip selection after fract() would otherwise
    // blend adjacent materials at every tile boundary.
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    maps.set(gl,tex);
    gl.canvas?.addEventListener?.('webglcontextlost',()=>maps.delete(gl),{once:true});
  }else gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.uniform1i(u.craft,4);
  gl.activeTexture(gl.TEXTURE0);
}

export const grainSample=`
  uniform sampler2D craft;
  vec4 microSample(float kind,vec2 p) {
    vec2 cell=vec2(mod(kind,8.),floor(kind*.125));
    return texture2D(craft,(cell+.0625+.875*fract(p))*vec2(.125,.25));
  }
`;

// Reconstruct the tangent plane after deformation, from the actual triangle
// and its original UVs. This survives mirrored limbs, camera rotation and
// perspective without adding a ninth WebGL 1 attribute to animated meshes.
export const reliefFragment=`
  varying highp vec3 reliefPoint;
  ${grainSample}
  vec3 reliefNormal(vec3 base, out float cavity, out float roughness) {
    float kind=mod(floor(grain.z+.5),32.);
    float scale=kind>16.5?1.19:kind==8.?2.16:3.08;
    if(kind==23.)scale=1.94;
    bool stroke=kind==6.||kind==7.||kind==24.;
    if(stroke)scale=kind==24.?1.38:kind==7.?1.72:2.18;
    bool tailored=grain.z>63.5&&grain.z<95.5;
    if(tailored&&kind==0.)kind=1.;
    vec2 uv=grain.xy*scale;
    // Bias-cut twill follows the moving costume, including the sleeves.
    // Use a finer weave than on tarpaulins and canvas in the street.
    if(tailored&&kind==2.)uv=mat2(1.417,.857,-.857,1.417)*uv;
    vec2 a=dFdx(uv),b=dFdy(uv);
    vec3 p=dFdx(reliefPoint),q=dFdy(reliefPoint);
    float footprint=56.*max(length(a),length(b));
    float weight=(1.-smoothstep(.72,3.1,footprint))*step(.5,kind);
    if(grain.z>95.5)weight*=kind==8.?.65:.74;
    else if(tailored){
      if(kind==1.)weight*=grain.z<64.5?.24:.074;
      else if(kind==15.||kind==9.)weight=0.;
      else weight*=kind==2.?.49:kind==16.?.52:.827;
    }
    // Take derivatives outside all per-pixel branches. The stored UVs are
    // continuous across triangle edges even where a swatch repeats.
    vec4 relief=microSample(kind,uv);
    // The pigment covers several texels. Let the slope fade sooner
    // than the pigment so fine fur doesn't sparkle during an orbit.
    float pigment=stroke?(1.-smoothstep(1.36,4.35,footprint))*.632:.39*weight;
    cavity=1.+(relief.b-.5)*pigment;
    float fallback=kind==4.||kind==9.||kind==10.||kind==18.||kind==26.?.293:.657;
    roughness=mix(fallback,relief.a,weight);
    if(weight<.01)return base;
    vec3 t=cross(q,base),s=cross(base,p);
    vec3 U=t*a.x+s*b.x,V=t*a.y+s*b.y;
    float size=max(dot(U,U),dot(V,V));
    vec2 slope=(relief.rg-.50196)*weight;
    vec3 bend=(U*slope.x+V*slope.y)*inversesqrt(max(size,1.e-20));
    vec3 bumped=base+bend;
    return bumped*inversesqrt(max(dot(bumped,bumped),.00001));
  }
`;
