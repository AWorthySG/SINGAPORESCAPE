// Single-stroke enamel letters for close views. Draw the glyphs on the
// fascia itself so they respect perspective, shade and occlusion.
const outlines={
  A:'0612304256 1444',B:'06004051524303334355564606',C:'5140100105164655',
  D:'06003051553606',E:'50000656 0343',F:'500006 0343',G:'511001051646555323',
  H:'0006 5056 0353',I:'0040 2026 0646',J:'005055461605',K:'0006 500356',
  L:'000656',M:'0600235056',N:'06005650',O:'104051554616050110',
  P:'06004051524303',Q:'104051554616050110 3456',R:'06004051524303 2356',
  S:'50100102134354554606',T:'0050 2026',U:'000516465550',V:'00265650',
  W:'0005234550',X:'0056 5006',Y:'002350 2326',Z:'00500656',
  0:'104051554616050110 0551',1:'122026 1646',2:'0110405152030656',
  3:'004051524353554606 2343',4:'000343 4346 0353',5:'5000034354554606',
  6:'50100105164655544303',7:'005026',8:'104051524313020110 1304051646555443',
  9:'065551401001021353',"'":'2022','-':'0343'
};
export function letters(m,x,y,z,w,h,text,c) {
  const size=Math.min(h/7.1,w/(text.length*7.5)),r=size*.649;
  let left=x-size*(7.5*text.length-2.5)*.5;
  for(const a of text){
    if(outlines[a])for(const stroke of outlines[a].split(' ')){
      let u=left+size*Number(stroke[0]),v=y+(3-Number(stroke[1]))*size;
      for(let j=2;j<stroke.length;j+=2) {
        const f=left+Number(stroke[j])*size,g=y+size*(3-Number(stroke[j+1]));
        const k=r/(Math.hypot(f-u,g-v)||1),nx=(f-u)*k,ny=(g-v)*k;
        m.quad([u-nx+ny,v-ny-nx,z],[f+nx+ny,g+ny-nx,z],[f+nx-ny,g+ny+nx,z],[u-nx-ny,v-ny+nx,z],c);
        u=f;v=g;
      }
    }
    left+=size*7.5;
  }
}
