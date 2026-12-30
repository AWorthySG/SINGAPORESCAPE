// Small windows in foreground scenery. A shared screen pattern keeps the
// front and the back of a roof aligned, even when the camera is moving.
// The depth comparison leaves the far side of the street intact. vec4.w is
// inverse eye depth, the same value WebGL supplies as gl_FragCoord.w.
export const sightFragment=`
  uniform vec4 leadWindow, otherWindow;
  // Match the floor, silhouettes and models at the same eye depth.
  // A radial distance would bleach the sides of a landscape screen.
  vec3 throughAir(vec3 paint,vec3 mist,float start){
    float depth=1./gl_FragCoord.w;
    float fog=smoothstep(start+1.,start+25.,depth);
    // Hold the midground a little longer. The far islands then
    // disappear into the horizon colour before the last patch ends.
    return mix(paint,mist,fog*(.737+.263*fog));
  }
  float room(vec4 aperture) {
    if (aperture.z<=0. || gl_FragCoord.w<aperture.w) return 1.;
    vec2 d=(gl_FragCoord.xy-aperture.xy)*aperture.z;
    // Limit the argument before squaring on mediump devices.
    d=clamp(d,vec2(-1.),vec2(1.));
    return smoothstep(.428,1.,dot(d,d));
  }
  void reveal(float cut){
    if(cut<.5)return;
    float k=cut<1.5||cut>2.5?room(leadWindow):1.;
    if(cut>1.5)k=min(k,room(otherWindow));
    if(k>=1.)return;
    vec2 cell=mod(floor(gl_FragCoord.xy),4.);
    vec2 xy=mod(cell,2.);
    vec2 pq=floor(cell*.5);
    float threshold=(4.*(2.*xy.x+3.*xy.y-4.*xy.x*xy.y)+
      2.*pq.x+3.*pq.y-4.*pq.x*pq.y+.5)*.0625;
    if(k<threshold)discard;
  }
`;
export function sightUniforms(gl,u,cam) {
  const w=gl.drawingBufferWidth/cam.width,h=gl.drawingBufferHeight/cam.height;
  const set=(key,v)=>{
    if(v)gl.uniform4f(key,v.x*w,(cam.height-v.y)*h,1/(w*v.radius),v.invDepth);
    else gl.uniform4f(key,0,0,0,0);
  };
  set(u.leadWindow,cam.sight?.lead);
  set(u.otherWindow,cam.sight?.other);
}
