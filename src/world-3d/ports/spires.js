import { facing, mix } from '../../preview-3d/carpentry.js';
import { finish as F, surface } from '../../preview-3d/surfaces.js';
import { dome, cream, gold, brass, clay, sides } from './masonry.js';

// Separate shafts, projecting balconies and a lighter lantern above them.
// The small gallery at the top leaves a band of sky below the cap.
export function minaret(m,x,z,wall,cap,height,tall=false) {
  const trim=tall?0xc98752:0xc99836,accent=tall?0x83482e:0x246452;
  const near=m.coarse!==2;
  m.group(x,.141,z,0,()=>{
    const tower=rows=>m.lathe(rows.map(([y,r,col])=>[y,r,r,col]),near?8:6);
    if(!near){
      tower([[0,.098,wall],[.442,.081,trim],[.49,.108,wall],[.542,.076,wall],
        [.817,.066,trim],[.853,.108,wall],[.902,.088,wall],[1.03,.068,trim],[1.05,.099]]);
      if(tall)tower([[1.05,.105,clay],[1.212,.019,gold],[1.277,0]]);
      else dome(m,0,1.046,0,.082,cap);
      return;
    }
    tower([[0,0,wall],[0,.113],[.045,.109,trim],[.064,.088,wall],
      [.416,.082],[.46,.076,trim],[.49,.097],[.514,.102,wall],
      [.532,.069],[.806,.061,accent],[.828,.076,trim],[.856,.106],
      [.875,.106,cream],[.884,.091]]);
    for(let i=0;i<4;i++)m.group(0,0,0,i*Math.PI/2,()=>{
      facing(m,0,.669,.068,.027,.223,accent);
      facing(m,0,.298,.091,.045,.177,mix(wall,accent,.38));
      facing(m,0,.292,.092,.031,.165,mix(wall,cream,.27));
    });
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      m.rod(.073*Math.cos(a),.865,.073*Math.sin(a),.067*Math.cos(a),1.021,.067*Math.sin(a),.012,wall,5);
    }
    tower([[.88,.052,accent],[1.02,.043,accent]]);
    tower([[1.012,.068,trim],[1.029,.097,wall],[1.053,.093]]);
    if(tall){
      tower([[1.05,.105,clay],[1.08,.094],[1.189,.011,gold],[1.221,0]]);
      crescent(m,1.226,.053);
    } else dome(m,0,1.046,0,.082,cap);
  },(height-.141)/(tall?1.31:1.184));
}

export function crescent(m,y,r){
  m.group(0,y,0,0,()=>surface(m,F.bronze,()=>{
    m.curve([[-.51,1.38,.06,.032,gold],[-.5,.75,.02,.175],[-.18,.31,0,.206],
      [.28,.229,0,.194],[.72,.54,0,.147],[.935,1.13,.056,.014]],7);
  }),r);
}

// Gold diagonal bands follow the green roof at Pekanbaru. Lay the two
// families of ribbons on the curved surface rather than through its centre.
export function domeTiles(m,x,y,z,r){
  const rows=[[.14,.904],[.285,.997],[.411,1.019],[.56,.999],[.653,.96],[.747,.912],[.84,.814],[.919,.706],[.99,.564],[1.06,.431],[1.17,.243]];
  m.group(x,y,z,0,()=>surface(m,F.bronze,()=>{
    for(let j=0;j<12;j++)for(const s of sides) {
      let l,u;
      for(const [h,a] of rows){
        const mid=j*Math.PI/6+s*(h-.14)*.82;
        const point=t=>[Math.sin(t)*a,h,Math.cos(t)*a];
        const e=point(mid-.022),f=point(mid+.022);
        if(l)m.quad(l,e,f,u,gold);
        l=e;u=f;
      }
    }
  }),r);
}
