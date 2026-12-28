import { field } from '../preview-3d/relief.js';
import { program,uniforms } from '../preview-3d/paint.js';

// A bank of cumulus between two height planes. Four independent, seamless
// octaves occupy one small texture. The last two erode the sides and break
// the boundary into wisps. No camera-facing cards or per-frame texture IO.
export function cloudWeather(n=128){
  const data=new Uint8Array(n*n*4);
  for(let j=0;j<4;j++){
    const noise=field([5,11,23,53][j],j*3017+707,n);
    for(let i=0;i<n*n;i++)data[i*4+j]=Math.round(127.5+127.5*noise[i]);
  }
  return data;
}

const vertex=`
  attribute vec2 position;
  uniform vec3 right, up, forward;
  uniform vec2 frame;
  varying highp vec3 look;
  void main(){
    look=forward+right*position.x*frame.x+up*position.y*frame.y;
    gl_Position=vec4(position,.9999,1.);
  }
`;
const fragment=`
  precision highp float;
  uniform vec4 sunRay;
  uniform vec3 mist,weather;
  uniform sampler2D field;
  varying highp vec3 look;
  float loft(vec2 st,float h){
    vec4 n=texture2D(field,st+vec2(.018*h,.012*h*h));
    vec4 wisps=texture2D(field,st.yx*1.94+vec2(h*.016,-h*.031));
    float height=dot(n,vec4(.52,.257,.165,.058))+.134*(wisps.b-.5);
    float anvil=1.-abs(2.*h-.94);
    return smoothstep(.523,.73,height+weather.x*.166+.138*anvil-.062);
  }
  void main(){
    vec3 ray=normalize(look);
    if(ray.y<.013)discard;
    vec2 slope=ray.xz/(ray.y+.067);
    vec2 wind=vec2(-.00097,.00046)*weather.z;
    float wet=weather.x,night=weather.y;
    float warm=4.*night*(1.-night);
    vec3 shade=mix(vec3(.633,.733,.818),vec3(.135,.176,.302),night);
    shade=mix(shade,mist*.734,wet*.63);
    vec3 bright=mix(vec3(1.,.988,.949),vec3(.38,.471,.654),night);
    bright+=vec3(.32,.046,-.104)*warm;
    bright*=1.-.206*wet;
    float facing=max(0.,dot(ray,sunRay.xyz));
    float halo=pow(facing,8.)*(1.-wet*.813);
    float opacity=0.;
    vec3 colour=vec3(0.);
    // Integrate towards the back of the cloud. Offset towards the sun to
    // determine whether the next billow is in light or under an overhang.
    for(int i=0;i<5;i++){
      float h=.072+.207*float(i);
      vec2 position=slope*(.097+h*.017)+wind;
      float density=loft(position,h);
      float cover=loft(position+sunRay.xz*.014,h+.103*sunRay.y);
      float edge=clamp(.37+.57*h-.53*cover+.43*(density-cover),0.,1.);
      vec3 light=mix(shade,bright,edge);
      light+=bright*(.192*halo+.21*(1.-density)*sunRay.w);
      float weight=(1.-opacity)*(.622+.121*wet)*density;
      colour+=weight*light;
      opacity+=weight;
    }
    float fog=smoothstep(.013,.152,ray.y);
    colour=mix(mist*opacity,colour,fog);
    gl_FragColor=vec4(colour,opacity)*fog;
  }
`;

export class CloudBank {
  constructor(gl){
    this.gl=gl;
    this.program=program(gl,vertex,fragment,['position']);
    this.u=uniforms(gl,this.program,'right up forward frame sunRay mist weather field');
    this.shape=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,this.shape);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    this.texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,cloudWeather());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  draw(view,light){
    const {gl,u}=this;
    const w=.5*view.width/view.focal,h=.5*view.height/view.focal;
    if(view.forward[1]+h*Math.abs(view.up[1])<.013)return;
    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
    gl.uniform1i(u.field,0);
    gl.uniform3fv(u.right,view.right);
    gl.uniform3fv(u.up,view.up);
    gl.uniform3fv(u.forward,view.forward);
    gl.uniform2f(u.frame,w,h);
    gl.uniform3fv(u.mist,light.mist);
    gl.uniform4fv(u.sunRay,light.sunRay);
    gl.uniform3f(u.weather,light.wet,light.night,light.clock);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.shape);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.depthMask(true);
  }
}
