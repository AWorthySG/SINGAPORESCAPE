import { ink,pearl,gold,gleam,rigid,sides,tau } from '../../preview-3d/models/figure.js';


function dragon(m,colours,light){
  const [hull,trim,,mane]=colours;
  // Curved keel swept along the water line. Port and starboard share a
  // recessed well, six seats and raised gunwales running to the carved bow.
  for(const side of sides){
    let back;
    for(let j=-8;j<=8;j++){
      const u=j/8,x=u*102,z=side*(16.8-14.7*u**6),h=8.5+u**4*6.8;
      const row=[[x,-6+u**4*8,z*.493],[x,h-9,z*.94],[x,h,z],[x,h+2,z*.838],[x,h-1,z*.776]];
      if(back){
        for(let k=0;k<4;k++)m.quad(back[k],back[k+1],row[k+1],row[k],[trim,hull,gold,trim][k]);
        m.rod(...back[3],...row[3],1.185,gleam,5);
      }
      back=row;
    }
    if(!light)for(let j=-6;j<=6;j++){
      const x=j*12.8;
      const z=side*(16.7-14.7*(x/102)**6);
      m.tri([x,1.6,z],[x+5,6,z],[x-5,6,z],j%2?gold:gleam);
    }
    for(let i=0;i<3;i++)m.rod(-92+i*2,9,side*3,-109+i*7,32+(i%2)*4,side*(6+i),3.75,i===1?gold:hull,5);
  }
  m.box(0,.641,0,173,4,24,trim);
  for(let j=0;j<6;j++)m.box(j*26-72,8,0,6,3,30,0x774637);
  const a=104;
  m.rod(89,9,0,99,28,0,6,hull,6);
  for(let i=0;i<3;i++)m.ellipsoid(94+i*2.5,14+i*5,0,7,2.66,6.5,gold,7,3);
  m.ellipsoid(a,33,0,11,10,10,mane,10,6);
  m.ellipsoid(a+10,30,0,10,5.75,8.1,hull,9,4);
  m.ellipsoid(a+10,25,0,9.7,2.15,7.7,ink,8,4);
  m.ellipsoid(a+10,23,0,10.7,2.4,7.8,gold,8,4);
  m.ellipsoid(a+18,32,0,3.8,3.49,7.87,gold,8,4);
  m.frustum(a,42,0,6,2.5,6,hull,7);
  for(const side of sides){
    const z=side*7.81;
    m.rod(a-3,37,z,a-11,51,z+side*4,2.3,gold,6);
    m.rod(a-9,47,z+side*3,a-16,46,z,1.71,gleam,5);
    for(let i=0;i<4;i++){
      m.tri([a-4,27+i*4,z],[a-21,23+i*5,z*1.71],[a,32+i*4,z],i%2?trim:mane);
    }
    m.ellipsoid(a+4,36,z,4.74,4.925,3.77,pearl,8,4);
    m.ellipsoid(a+6,36,z*1.31,2.573,2.63,1.91,ink,8,4);
    m.ellipsoid(a+7,37,z*1.49,.775,.844,.71,pearl,6,4);
    m.frustum(a+14,26,z*.751,.041,1.873,4.67,pearl,5);
    m.rod(a+15,31,z,a+22,34,z*1.521,.862,gleam,5);
  }
}
function crew(m,shirt,hull,flag,small){
  m.frustum(0,5,0,6,7,11,shirt,7);
  m.frustum(0,7,0,7.15,7.54,2,gold,7);
  m.frustum(0,11,0,7,6.2,4,hull,7);
  m.lathe([[9,5,5,0xffcd89],[12,8,7.4,pearl],[18,9,8,pearl],[23,7,6.559,pearl],
    [26,4.85,4.37,hull],[28,0,0]],small?7:10,true);
  m.frustum(0,23,0,8.23,6.8,3.156,flag?gold:hull,8);
  m.rod(-3,23,-3,-14,20,-3,1.581,hull,4);
  m.rod(-2,23,-4,-11,24,-3,1.142,flag?gold:pearl,4);
  // Faces are turned a little to the bank. Their cross and closed smile
  // stay readable even on the smaller far lane.
  m.rod(2,20,7,2,23,7,.734,ink,4);
  m.rod(0,21.5,7,4,21.5,7,.729,ink,4);
  m.rod(-3,17,7.4,-1,18,7.94,.694,ink,4);
  m.rod(-1,18,7.94,1,17,8,.678,ink,4);
  m.ellipsoid(-2,14.4,7.37,2.14,1.21,.937,0xfb8986,5,3);
  if(!small){
    m.rod(3,17,7.77,5,18,6.8,.718,ink,4);
    m.rod(5,18,6.8,6,17,6,.721,ink,4);
    m.ellipsoid(3,14.76,7.392,1.928,1.606,1,0x9c4352,6,3);
  }
}
function paddle(m,i,d,boat,paint,light,calm) {
  const [hull,,shirt]=paint;
  const phase=boat.phase;
  const pull=Math.min(1,phase/.48),back=Math.max(0,(phase-.48)/.52);
  const swing=Math.cos(pull*Math.PI)+1-Math.cos(back*Math.PI);
  const lift=calm?0:Math.sin(Math.PI*back);
  const reach=calm?0:swing;
  const x=26*i-72+(d<0?-4.4:1.5);
  const far=light||d===-1||boat.scale<.73;
  const flag=(i+d)%2===0;
  m.group(x,d<0?8.4:9,7.4*d,d<0?1.02:.586,()=>{
    rigid(m,'games/row/'+hull+'/'+flag+'/'+far,g=>crew(g,shirt,hull,flag,far));
  },1,-.013,-reach*.217);
  const z=22*d;
  const blade=[x+17*reach,1+18*lift,z+d*2.463];
  const grip=[x+1+reach*3.6,31+2*lift,8*d];
  const mid=blade.map((v,j)=>v*.6+grip[j]*.4);
  const high=blade.map((v,j)=>v*.279+grip[j]*.721);
  m.rod(...blade,...grip,1.271,ink,5);
  m.rod(...blade,blade[0]+reach*3.9,blade[1]-6,blade[2]+3*d,2.417,gold,5);
  m.rod(x+reach*2,19,d*10,...mid,2.79,shirt,5);
  m.rod(x+reach*2,19,d*4,...high,2.32,shirt,5);
  m.ellipsoid(...mid,2.6,2.56,2.618,pearl,5,3);
  if(!calm&&d===1&&phase<.41) {
    for(let j=1;j<=3;j++)m.ellipsoid(blade[0]-j*3.616,3+Math.sin(phase*7.66)*j*3,blade[2],1.316,1.724,.867,j%2?pearl:0xabe3f3,5,3);
  }
}

const palettes=new Map();
export function regatta(m,s,v) {
  for(const r of s.boats){
    v.shadow(r.x-4,r.y+3*r.scale,103*r.scale,8*r.scale,0x176483);
    m.group(r.x,0,r.y/v.sn,0,()=>{
      for(let j=-1;j<2;j++)for(let i=0;i<6;i++){
        const u=(s.clock*1.16+.161*i)%1;
        const len=(6+9*u)*r.speed,x=-83-33*u;
        m.rod(x,0,(19+u*16)*j,x-len,0,(22+u*14)*j,1.69-u,i%2?0xe1ffff:0x87dae4,5);
      }
    },r.scale);
  }
  s.floor=m.count;
  for(const boat of s.boats){
    const {team,phase,x,y,scale}=boat;
    if(!palettes.has(team))palettes.set(team,[team.hull,team.trim,team.shirt,team.mane].map(c=>parseInt(c.slice(1),16)));
    const paint=palettes.get(team);
    const bob=s.calm?0:Math.sin(3.1*s.clock)+1.327*Math.sin(tau*phase);
    const light=v.light||scale<.72;
    m.group(x,bob,y/v.sn,0,()=>{
      rigid(m,'games/boat/'+team.hull+light,g=>dragon(g,paint,light));
      for(const d of sides)for(let j=0;j<6;j++){
        if(v.light&&d===-1&&scale<.8){
          m.group(26*j-76.4,8.4,-7.4,1.02,()=>rigid(m,'bench/'+team.hull,g=>crew(g,paint[2],paint[0],true,true)));continue;
        }
        paddle(m,j,d,boat,paint,light,s.calm);
      }
    },scale,0,s.calm?0:.019*Math.sin(tau*phase+1.55));
  }
}
