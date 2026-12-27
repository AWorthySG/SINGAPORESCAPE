// Bamboo A-frame and painted rattan boss. Rock only the suspended disc on
// impact so the feet stay planted while consecutive hits are easy to see.
export function dummy(m,{hurt=0}) {
  for (const d of [-1,1]) {
    m.rod(d*.35,.03,.19,d*.19,1.47,0,.055,0x875333,7);
    m.rod(d*.35,.03,-.31,d*.19,1.47,0,.055,0xd99448,7);
    m.rod(d*.19,1.43,0,d*.19,1.52,0,.072,0xffce67,7);
  }
  m.rod(-.41,1.37,0,.41,1.37,0,.052,0x72432c,8);
  m.rod(-.29,.36,.12,.29,.36,.12,.036,0x774028,7);
  m.group(0,1.39,.12,0,()=>{
    const circles=[[.54,0x633e30],[.514,0xe8a950],[.46,0xffe6b0],[.4,0x20625d],
      [.31,0xfff1d7],[.24,0xc44039],[.135,0xffe6b0],[.094,hurt>.5?0xffffb3:0xe15525]];
    circles.forEach(([radius,colour],i)=>{
      m.group(0,-.47,i*.011,0,()=>m.frustum(0,0,0,radius,radius,.034,colour,24),1,Math.PI/2);
    });
    for (let i=0;i<16;i++) {
      const a=i*Math.PI/8;
      m.rod(.455*Math.sin(a),-.47+.455*Math.cos(a),.039,
        .516*Math.sin(a),-.47+.516*Math.cos(a),.039,.016,0xffd274,4);
    }
  },1,.42*hurt);
}
