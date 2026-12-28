// Local GLB viewer for A-Worthy’s two workshop exports.
(function workshop(){
  'use strict';
  const get=id=>document.getElementById(id);
  const canvas=document.querySelector('canvas'),stage=get('drop'),label=get('label'),status=get('status');
  const selectors=[get('bunian'),get('lamps')],keys=['bunian_queen','thousand_lamps'];
  const models=[null,null],original=get('original'),flip=get('flip'),reset=get('reset');
  let index=0,scene=null,yaw=0,tilt=.11,zoom=1,drag=null,gl,program,locations,sequence=0;

  function compile(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Shader unavailable. Try opening the GLB in Blender.');
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  function initialise(){
    if(program)return;
    gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
    if(!gl)throw Error('WebGL 2 is required. Try opening the GLB in Blender.');
    program=gl.createProgram();
    compile(gl.VERTEX_SHADER,`#version 300 es
      layout(location=0) in vec3 point;
      layout(location=1) in vec3 normal;
      layout(location=2) in vec2 uv;
      uniform mat3 rotation;
      uniform vec2 fit;
      out vec3 n;
      out vec2 tex;
      void main(){
        vec3 p=rotation*point;
        n=rotation*normal;tex=uv;
        gl_Position=vec4(p.xy*fit,-p.z*.23,1.);
      }`);
    compile(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec3 n;
      in vec2 tex;
      uniform sampler2D paint;
      uniform sampler2D orm;
      uniform bool painted;
      uniform bool material;
      out vec4 outColour;
      void main(){
        vec3 N=normalize(n);
        if(N.z<0.)N=-N;
        vec3 base=painted?texture(paint,tex).rgb:vec3(.944,.825,.656);
        vec3 finish=texture(orm,tex).rgb;
        float rough=material?clamp(finish.g,.14,.93):.55;
        float metal=material?finish.b:0.;
        vec3 L=normalize(vec3(-.56,.82,.47));
        float diff=dot(N,L);
        float rim=pow(1.-abs(N.z),3.);
        float spec=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),mix(144.,12.,rough));
        vec3 fill=vec3(.33,.386,.50)+max(0.,N.y)*.175;
        vec3 light=vec3(.86,.798,.693)*max(0.,diff+.23);
        vec3 c=pow(base,vec3(2.2))*(light+fill);
        c+=mix(vec3(1.),base,metal)*spec*(.07+.44*metal);
        c+=vec3(.12,.18,.23)*rim*smoothstep(-.51,.93,N.x+N.y);
        outColour=vec4(pow(c,vec3(1./2.2)),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('The graphics driver could not start the viewer.');
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    locations=Object.fromEntries(['rotation','fit','paint','orm','painted','material'].map(k=>[k,gl.getUniformLocation(program,k)]));
    gl.uniform1i(locations.paint,0);
    gl.uniform1i(locations.orm,1);
  }
  function draw(){
    if(!scene||canvas.hidden)return;
    const scale=Math.min(2,devicePixelRatio||1),w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
    if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    const sn=Math.sin(yaw),cs=Math.cos(yaw),s=Math.sin(tilt),c=Math.cos(tilt);
    gl.uniformMatrix3fv(locations.rotation,false,[cs,sn*s,-sn*c,0,c,s,sn,-cs*s,cs*c]);
    const f=Math.min(w,h)*.867*zoom;
    gl.uniform2f(locations.fit,f/w,f/h);
    gl.uniform1i(locations.painted,Number(scene.hasPaint));gl.uniform1i(locations.material,Number(scene.hasMaterial));
    gl.bindVertexArray(scene.vao);
    scene.maps.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);});
    gl.drawElements(gl.TRIANGLES,scene.count,gl.UNSIGNED_INT,0);
  }
  function centre(){yaw=0;tilt=.11;zoom=1;draw();}
  function display(i,model=false){
    index=i;scene=models[i];
    selectors.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    original.src='Originals/'+keys[i]+'.webp';original.alt=selectors[i].textContent;
    canvas.hidden=!(scene&&model);original.hidden=!canvas.hidden;
    flip.disabled=!scene;reset.disabled=canvas.hidden;
    flip.textContent=canvas.hidden?'View model':'View artwork';
    label.textContent=canvas.hidden?'Original illustration':scene.name;
    status.textContent=canvas.hidden?'Reference art':(scene.count/3).toLocaleString()+' triangles';
    if(!canvas.hidden)draw();
  }
  function dispose(m){
    if(!m)return;
    m.buffers.forEach(b=>gl.deleteBuffer(b));m.maps.forEach(t=>gl.deleteTexture(t));gl.deleteVertexArray(m.vao);
  }
  // Only the self-contained indexed meshes exported by this workshop are
  // needed. Do not follow external texture references or execute file data.
  async function unpack(file){
    if(!/\.glb$/i.test(file.name)||file.size>180*1024*1024)throw Error('Choose a workshop GLB smaller than 180 MB.');
    const data=await file.arrayBuffer(),dv=new DataView(data),u=i=>dv.getUint32(i,true);
    if(u(0)!==0x46546c67||u(4)!==2||u(8)!==data.byteLength||u(16)!==0x4e4f534a)throw Error('This is not a GLB 2 file.');
    const start=28+u(12),info=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,u(12))));
    if(u(start-4)!==0x004e4942||start+u(start-8)>data.byteLength)throw Error('Missing binary mesh.');
    const mesh=info.meshes?.[0]?.primitives?.[0];
    if(!mesh||info.meshes.length!==1||info.meshes[0].primitives.length!==1||(mesh.mode??4)!==4)throw Error('Use a single mesh from the workshop.');
    function bytes(id){
      const v=info.bufferViews[id];
      if(v.buffer!==0||v.byteStride)throw Error('Unsupported layout. Choose the original workshop export.');
      return new Uint8Array(data,start+(v.byteOffset||0),v.byteLength);
    }
    function values(id,kind){
      const a=info.accessors[id],block=bytes(a.bufferView);
      const format={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
      if(!format||a.type!==kind||a.sparse||a.count>7500000)throw Error('Unsupported GLB vertex format.');
      const count=a.count*({SCALAR:1,VEC2:2,VEC3:3}[kind]);
      const off=a.byteOffset||0;
      if(off+count*format.BYTES_PER_ELEMENT>block.byteLength)throw Error('Incomplete mesh.');
      return new format(data,block.byteOffset+off,count);
    }
    const p=new Float32Array(values(mesh.attributes.POSITION,'VEC3'));
    const t=new Uint32Array(values(mesh.indices,'SCALAR'));
    if(t.length%3||!t.length||!p.length)throw Error('No surface found.');
    const lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
    for(let i=0;i<p.length;i++){const j=i%3;lo[j]=Math.min(lo[j],p[i]);hi[j]=Math.max(hi[j],p[i]);}
    const half=.5*Math.max(...hi.map((v,j)=>v-lo[j]));
    if(!Number.isFinite(half)||half<=0)throw Error('Invalid bounds.');
    for(let i=0;i<p.length;i++)p[i]=(p[i]-(lo[i%3]+hi[i%3])*.5)/half;
    const n=new Float32Array(p.length);
    for(let j=0;j<t.length;j+=3){
      const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
      if(Math.max(a,b,c)>=p.length)throw Error('Damaged mesh.');
      const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],r=p[c]-p[a],s=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
      for(let k=j;k<j+3;k++){const off=t[k]*3;n[off]+=y*w-z*s;n[off+1]+=z*r-x*w;n[off+2]+=x*s-y*r;}
    }
    for(let j=0;j<n.length;j+=3){
      const inv=1/(Math.hypot(n[j],n[j+1],n[j+2])||1);
      n[j]*=inv;n[j+1]*=inv;n[j+2]*=inv;
    }
    const uv=mesh.attributes.TEXCOORD_0==null?null:new Float32Array(values(mesh.attributes.TEXCOORD_0,'VEC2'));
    const mat=info.materials?.[mesh.material]?.pbrMetallicRoughness;
    const maps=[];
    for(const entry of [mat?.baseColorTexture,mat?.metallicRoughnessTexture]){
      const img=entry&&info.images?.[info.textures?.[entry.index]?.source];
      if(img&&uv&&img.bufferView!=null&&['image/jpeg','image/png'].includes(img.mimeType)){
        maps.push(await createImageBitmap(new Blob([bytes(img.bufferView)],{type:img.mimeType})));
      }else maps.push(null);
    }
    initialise();
    const obj={name:file.name,buffers:[],maps:[],vao:gl.createVertexArray(),count:t.length,hasPaint:!!maps[0],hasMaterial:!!maps[1]};
    gl.bindVertexArray(obj.vao);
    for(const [i,block] of [p,n,uv,t].entries()){
      if(!block)continue;
      const buffer=gl.createBuffer(),type=i===3?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;
      obj.buffers.push(buffer);gl.bindBuffer(type,buffer);gl.bufferData(type,block,gl.STATIC_DRAW);
      if(i!==3){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,0,0);}
    }
    for(const img of maps){
      const texture=gl.createTexture();obj.maps.push(texture);gl.bindTexture(gl.TEXTURE_2D,texture);
      if(img){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);img.close();
      }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return obj;
  }
  async function openModel(file){
    if(!file)return;
    const i=index,serial=++sequence;
    status.textContent='Opening…';
    try{
      const obj=await unpack(file);
      if(serial!==sequence){dispose(obj);return;}
      dispose(models[i]);models[i]=obj;
      if(index===i){display(i,true);centre();canvas.focus({preventScroll:true});}
    }catch(e){if(index===i&&serial===sequence)status.textContent=e.message;}
  }
  selectors.forEach((b,i)=>b.onclick=()=>{display(i,!!models[i]);centre();});
  flip.onclick=()=>display(index,canvas.hidden);
  reset.onclick=centre;
  get('browse').onclick=()=>get('file').click();
  get('file').onchange=e=>{openModel(e.target.files[0]);e.target.value='';};
  stage.ondragover=e=>{e.preventDefault();stage.classList.add('hot');};
  stage.ondragleave=()=>stage.classList.remove('hot');
  stage.ondrop=e=>{e.preventDefault();stage.classList.remove('hot');openModel(e.dataTransfer.files[0]);};
  const rotate=(x,y,k=1)=>{yaw+=x;tilt=Math.min(1.55,Math.max(-1.55,tilt+y));zoom=Math.max(.38,Math.min(4,zoom*k));draw();};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e;};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{if(drag?.pointerId===e.pointerId){rotate((e.clientX-drag.clientX)*.012,(e.clientY-drag.clientY)*.012);drag=e;}};
  canvas.onwheel=e=>{e.preventDefault();rotate(0,0,Math.exp(-e.deltaY*.003));};
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1],'+':[0,0,1.1],'=':[0,0,1.1],'-':[0,0,.91]}[e.key];
    if(delta){e.preventDefault();rotate(...delta);}
    if(e.key==='Home')centre();
  };
  window.addEventListener('resize',draw);
})();
