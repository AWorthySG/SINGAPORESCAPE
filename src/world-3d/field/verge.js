// Low coastal species and tiny ground cover. These are deliberately much
// lower than an actual forage node. Every trunk still belongs to a tree.
import {tau,sides} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
const fern=0x266844,sap=0x85bf38,shine=0xdae86b,lagoon=0x39985b,stem=0x509439;
function blade(m,x,z,a,w,r,h,c,t){
  const u=Math.sin(a),v=Math.cos(a);
  const pt=(f,s,y)=>[x+f*r*u+v*s*w,y,z+f*r*v-u*s*w];
  const root=pt(0,0,-.025),bend=pt(.37,0,h*.67),tip=pt(1,0,h);
  if(m.coarse!==2){
    surface(m,finish.leaf,()=>{
      const knee=pt(.142,0,h*.49),crest=pt(.557,0,h*.936);
      for(const d of sides){
        const s=pt(.174,d*.591,h*.367),e=pt(.588,d*.487,h*.824);
        m.tri(root,knee,s,fern);
        m.quad(s,knee,crest,e,d<0?c:t);
        m.tri(crest,e,tip,d<0?t:c);
      }
    });
    return;
  }
  for(const d of sides){
    const side=pt(.408,d,h*.436);
    m.tri(root,bend,side,d<0?c:fern);
    m.tri(bend,side,tip,d<0?t:c);
  }
}
function tuft(m,dark){
  for(let i=0;i<7;i++){
    const a=2.4*i,r=.091+.016*i;
    blade(m,.018*Math.sin(i),.029*Math.cos(i),a,.026,r,.072+.155*Math.cos(i*1.547)**2,dark?fern:stem,dark?lagoon:sap);
  }
}
function flower(m,x,y,z,paint,r=1){
  const gold=paint===0xffce47?0xdb6927:0xffc32a;
  m.rod(x+.023,-.016,z-.012,x,y,z,.009,fern,4);
  m.group(x,y,z,0,()=>{
    for(let j=0;j<5;j++){
      const a=j*tau/5,s=Math.sin(a),c=Math.cos(a);
      const p=(w,r,h)=>[w*c+r*s,h,r*c-w*s];
      const root=[0,0,0],tip=p(0,.085,.023);
      for(const d of sides)m.tri(root,p(.037*d,.049,.025),tip,paint);
    }
    m.ellipsoid(0,.015,0,.032,.017,.031,gold,6,3);
  },r,.631,.24);
}
function posy(paint){
  return m=>{
    for(let i=0;i<5;i++)blade(m,0,0,i*2.398,.034,.156,.093+Math.sin(i)*.041,stem,sap);
    flower(m,.034,.217,-.043,paint);
    flower(m,-.061,.128,.023,paint,.664);
  };
}
function fallen(m,dry){
  const c=dry?0xaf6135:0x588c36,t=dry?0xffb359:0xbad447;
  for(const d of sides){
    m.tri([0,.012,-.091],[.062*d,.027,-.014],[0,.034,.058],d<0?c:t);
    m.tri([.062*d,.027,-.014],[0,.034,.058],[.014,.009,.108],c);
  }
  m.rod(0,.034,.073,0,.017,-.137,.008,t,4);
}
function stone(m,light){
  surface(m,finish.stone,()=>{
    m.ellipsoid(-.047,.008,0,.094,.054,.072,light?0xc6b3a3:0x827573,6,4);
    m.ellipsoid(.079,.009,-.036,.053,.033,.059,light?0xa5958b:0x5d625b,6,3);
    m.ellipsoid(.034,.017,.071,.047,.025,.026,0xe3d3bb,5,3);
  });
}
function scallop(m){
  for(let i=-4;i<=4;i++){
    const a=i*.245,b=(i+1)*.245,r=.195-.002*i*i;
    const end=(u,v,y)=>[Math.sin(u)*v,y,Math.cos(u)*v-.076];
    const x=[0,.005,-.076],y=end(a,r,.01),z=end(b,r,.015),k=end((a+b)*.5,.114,.058);
    m.tri(x,y,k,i%2?0xf9cb9a:0xf4a77f);
    m.tri(x,z,k,0xffe2bb);
    m.tri(y,z,k,0xfff4d4);
  }
}
function conch(m){
  const points=[];
  for(let j=0;j<=24;j++){
    const a=j*.481,r=.094-j*.0035;
    points.push([r*Math.sin(a),.027+j*.003,r*Math.cos(a),.047-.00125*j,j%3?0xf9bd9c:0xfff1ce]);
  }
  m.sweep(points,6);
}
function lily(m,bloom){
  const v=a=>[Math.sin(a)*.248,.016+.009*Math.sin(a*5),Math.cos(a)*.229];
  for(let i=1;i<18;i++){
    const b=i*tau/18,c=(i+1)*tau/18;
    m.tri([0,.006,0],v(b),v(c),i%4===2?0x66b471:lagoon);
  }
  if(!bloom)return;
  for(let j=0;j<2;j++)for(let i=0;i<7;i++){
    const a=i*tau/7+j*.417;
    const q=(r,w,h)=>[Math.sin(a)*r+Math.cos(a)*w,h,Math.cos(a)*r-Math.sin(a)*w];
    const tip=q(j?.067:.134,0,j?.157:.092);
    for(const d of sides){
      const edge=q(j?.057:.086,d*.039,.053);
      m.tri([0,.022,0],edge,tip,j?0xffb8cf:0xed7598);
      m.tri([0,.022,0],edge,q(.017,0,.116),j?0xffe8de:0xffb3be);
    }
  }
  m.ellipsoid(0,.091,0,.044,.046,.047,0xffdb66,7,4);
}
function reeds(m){
  for(let j=0;j<11;j++){
    const x=.079*Math.sin(j),z=.076*Math.cos(j);
    blade(m,x,z,j*2.37,.031,.164,.231+.154*Math.sin(j*3.7)**2,stem,j%2?sap:shine);
  }
  for(const d of sides){
    const x=.089*d,t=.495+.058*d;
    m.rod(0,-.09,0,x,t,0,.01,sap,5);
    m.rod(x,t,0,x*1.25,t+.125,0,.029,0xae6334,6);
    m.rod(x*1.25,t+.119,0,x*1.28,t+.157,0,.009,0xffd683,5);
  }
}

export const undergrowth={
  tuft:m=>tuft(m,false),tuft_dark:m=>tuft(m,true),
  flower_pink:posy(0xff7399),flower_lilac:posy(0xc0a3ed),flower_yellow:posy(0xffce47),flower_white:posy(0xfff4d8),
  leaf_green:m=>fallen(m,false),leaf_brown:m=>fallen(m,true),
  pebble:m=>stone(m,true),stone:m=>stone(m,false),shell:scallop,shell_spiral:conch,
  lily_flower:m=>lily(m,true),lily_pad:m=>lily(m,false),reed:reeds
};
