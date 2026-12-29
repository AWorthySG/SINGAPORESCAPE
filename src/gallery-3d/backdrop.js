// A quiet view of the harbour from the upper gallery. Cache the layers by
// size and time of day, leaving the live canvas free to turn the sculpture.
const tau=Math.PI*2;
const palettes={
  day:['#76bdd5','#e2f4e8','#ffebbf','#b1d8d3','#6eafa9','#fff0ba','#fbfcff','#255662','#4f9a91','#27665e'],
  sunset:['#9999d8','#ffbeac','#ffe5a9','#c2a4ba','#8584a9','#ffdf9c','#fff3e2','#553d6a','#a75b78','#69385d'],
  night:['#151e47','#314674','#8277a4','#585885','#2a436b','#fdd99d','#fff3cf','#171d3b','#334a6b','#173657'],
};
const speck=i=>{const x=Math.sin(63.4*i+178.3)*45535.37;return x-Math.floor(x);};
function circle(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
}
function kite(g,x,y,size,c){
  g.beginPath();g.moveTo(x,y-size);
  g.quadraticCurveTo(x+size*.096,y-size*.17,x+size*.77,y);
  g.quadraticCurveTo(x+size*.096,y+size*.17,x,y+size);
  g.quadraticCurveTo(x-size*.096,y+size*.17,x-size*.77,y);
  g.quadraticCurveTo(x-size*.096,y-size*.17,x,y-size);
  g.fillStyle=c;g.fill();
}
function city(g,w,h,colour,lit,seed){
  g.save();g.translate(0,h);
  for(let i=0,x=-.2;i<125&&x<w;i++) {
    const rng=k=>speck(seed+21*i+k);
    const height=.026+.167*rng(0)**1.576,width=.04+.084*rng(5);
    g.fillStyle=colour;
    g.fillRect(x,-height,width,height);
    if(rng(1)<.21){
      g.fillRect(x+width*.16,-height-.016,width*.68,.024);
      g.fillRect(x+width*.314,-height-.046,width*.053,.031);
    }
    for(let j=.012;j<height-.008;j+=.016)for(let k=.008;k<width-.009;k+=.013) {
      if(speck(61*seed+j*125+x+k*7)>.41)continue;
      g.fillStyle=lit;
      g.fillRect(x+k,-height+j,.007,.006);
    }
    x+=width+.002+rng(4)*.017;
  }
  g.restore();
}
function fronds(g,x,y,scale,c){
  g.save();g.translate(x,y);g.scale(scale,scale);
  for(let k=0;k<6;k++){
    const a=.327*k;
    g.save();g.rotate(a);g.fillStyle=c;
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.07,-.084,.191,.01);
    g.quadraticCurveTo(.121,-.025,.011,.014);
    g.fill();
    for(let i=0;i<7;i++){
      const dx=i*.022+.016,dy=-Math.sin((i+1)*.399)*.024;
      g.beginPath();g.moveTo(dx,dy);
      g.quadraticCurveTo(dx+.051,dy+.017,dx+.049,dy+.064-.005*i);
      g.quadraticCurveTo(dx+.024,dy+.015,dx-.008,dy+.007);g.fill();
    }
    g.restore();
  }
  g.restore();
}
function sky(g,w,key){
  const [high,low,haze,distant,shore,light,linen,arch,vine,leaf]=palettes[key];
  const night=key==='night',day=key==='day';
  const sky=g.createLinearGradient(0,0,0,.821);
  sky.addColorStop(0,high);sky.addColorStop(.623,low);sky.addColorStop(1,haze);
  g.fillStyle=sky;g.fillRect(0,0,w,1);
  const sx=w*.733,sy=.277;
  const glow=g.createRadialGradient(sx,sy,.028,sx,sy,.39);
  glow.addColorStop(0,light+(night?'59':'d9'));glow.addColorStop(1,light+'00');
  g.fillStyle=glow;g.fillRect(0,0,w,.751);
  circle(g,sx,sy,night?.056:.076,linen);
  for(let i=0;i<(night?65:11);i++){
    const x=w*speck(7*i),y=speck(7*i+1)*.519+.046;
    kite(g,x,y,.002+speck(7*i+2)*.0084,linen+'ce');
  }
  g.save();
  g.globalAlpha=night?.075:.472;g.fillStyle=linen;
  for(let i=0;i<11;i++){
    const x=w*speck(61+i),y=.183+speck(76+i)*.417;
    g.beginPath();g.moveTo(x-.097,y);
    g.bezierCurveTo(x-.059,y-.007,x-.057,y-.044,x-.016,y-.029);
    g.bezierCurveTo(x-.004,y-.069,x+.05,y-.053,x+.059,y-.017);
    g.quadraticCurveTo(x+.107,y-.014,x+.122,y);
    g.fill();
  }
  g.restore();
  g.save();
  g.globalAlpha=.72;
  city(g,w,.761,distant,light+'69',18);
  // The waterfront and a ferry against the far side of the bay.
  const x=.696*w;
  g.fillStyle=shore;
  for(const dx of [0,.064,.128]) {
    g.beginPath();g.moveTo(x+dx,.767);g.lineTo(x+dx+.034,.767);
    g.lineTo(x+dx+.044,.539);g.lineTo(x+dx+.012,.539);g.fill();
    g.fillStyle=linen+'55';g.fillRect(x+dx+.016,.545,.003,.188);
    g.fillStyle=shore;
  }
  g.beginPath();g.moveTo(x-.028,.528);g.lineTo(x+.216,.517);
  g.quadraticCurveTo(x+.208,.54,x+.152,.541);g.lineTo(x-.012,.546);g.fill();
  g.strokeStyle=shore;g.lineWidth=.004;g.beginPath();g.arc(w*.29,.641,.098,0,tau);g.stroke();
  for(let i=0;i<18;i++){
    const dx=Math.cos(i*tau/18)*.098,dy=Math.sin(i*tau/18)*.098;
    g.lineWidth=.001;g.beginPath();g.moveTo(w*.29,.641);g.lineTo(w*.29+dx,.641+dy);g.stroke();
    circle(g,w*.29+dx,.641+dy,.0065,shore);
  }
  g.lineWidth=.007;g.beginPath();g.moveTo(w*.29-.039,.763);g.lineTo(w*.29,.64);g.lineTo(w*.29+.039,.763);g.stroke();
  city(g,w,.767,shore,linen+'7c',71);
  g.globalAlpha=1;g.fillStyle=distant;g.fillRect(0,.762,w,.238);
  for(let i=0;i<112;i++){
    g.fillStyle=i%3?linen+'75':shore+'98';
    g.fillRect(w*speck(i+22),.771+.093*speck(19*i),.017+.073*speck(2*i),.002);
  }
  g.restore();
  const mist=g.createRadialGradient(w*.5,.48,.073,w*.5,.482,.69);
  mist.addColorStop(0,night?'#978ad561':'#fcfff7ad');
  mist.addColorStop(1,low+'00');g.fillStyle=mist;g.fillRect(0,0,w,1);
  // Lacquered rail with a brass inlay and Peranakan lozenge pattern.
  g.fillStyle=arch;g.fillRect(0,.852,w,.148);
  g.fillStyle=light;g.fillRect(0,.855,w,.006);
  g.fillStyle=vine;g.fillRect(0,.865,w,.017);
  for(let i=.028;i<w+.05;i+=.102) {
    g.save();g.translate(i,.942);g.rotate(Math.PI*.25);
    g.strokeStyle=vine;g.lineWidth=.005;g.strokeRect(-.034,-.034,.068,.068);
    g.fillStyle=light+'53';g.fillRect(-.018,-.018,.036,.036);g.restore();
    kite(g,i,.939,.018,light+'92');
  }
  g.fillStyle=arch;g.fillRect(0,.986,w,.018);
  for(const d of [-1,1]){
    g.save();
    if(d===1){g.translate(w,0);g.scale(-1,1);}
    fronds(g,0,.001,.82,vine);
    fronds(g,-.027,-.017,.626,leaf);
    fronds(g,.047,.921,.706,leaf);
    fronds(g,.003,.893,.526,vine);
    if(w>.89){
      g.strokeStyle=arch;g.lineWidth=.003;g.beginPath();g.moveTo(.135,0);g.lineTo(.135,.18);g.stroke();
      circle(g,.135,.177,.007,light);
      g.fillStyle=light;g.fillRect(.132,.257,.006,.037);
      for(let j=-1;j<=1;j++) {
        g.fillStyle=!j?light:'#e57851';g.beginPath();
        g.ellipse(.135+j*.016,.222,.018,.039,0,0,tau);g.fill();
      }
      g.fillStyle=arch;g.fillRect(.119,.179,.032,.007);g.fillRect(.119,.257,.032,.007);
      g.fillStyle=light;g.fillRect(.126,.285,.018,.018);
    }
    g.restore();
  }
}
export function paintBack(g,w,h,key,accent){
  g.save();g.scale(h,h);
  if(palettes[key])sky(g,w/h,key);
  else if(key==='studio'){
    const edge=g.createRadialGradient(.5*w/h,.459,.07,.5*w/h,.47,.8);
    edge.addColorStop(0,'#fff8e6');edge.addColorStop(1,accent||'#82aebb');
    g.fillStyle=edge;g.fillRect(0,0,w/h,1);
  }
  g.restore();
}
export function shade(g,w,h,subject,zoom){
  if(subject==='none')return;
  const colour=subject==='night'?'#0c16296a':'#17234043';
  g.save();g.translate(w*.5,h*.861);
  g.scale(Math.min(w*.394,h*.423)*zoom,h*.057*zoom);
  const gradient=g.createRadialGradient(0,0,0,0,0,1);
  gradient.addColorStop(0,colour);gradient.addColorStop(1,'#162a4f00');
  g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
}

// The same just-visible waterfront behind the selected hero in both
// pickers. Paint once at device resolution. The small cards stay plain.
const portraitBanks = new WeakMap();
export function harbourBehind(ctx) {
  const canvas = ctx.canvas;
  if (!canvas?.ownerDocument) return;
  const { width, height } = canvas;
  if (!width || !height) return;
  let bank = portraitBanks.get(canvas);
  if (!bank || bank.width !== width || bank.height !== height) {
    bank = canvas.ownerDocument.createElement('canvas');
    bank.width = width;
    bank.height = height;
    const sky = bank.getContext('2d');
    if (!sky) return;
    paintBack(sky, width, height, 'day');
    // At 100 CSS pixels even the windows are close to the size of an eye.
    // Soften the detail, leaving the model and its shadow at full contrast.
    sky.fillStyle = 'rgba(245, 246, 222, .24)';
    sky.fillRect(0, 0, width, height);
    portraitBanks.set(canvas, bank);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(bank, 0, 0);
  ctx.restore();
}
