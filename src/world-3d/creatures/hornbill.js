import { finish,surface } from '../../preview-3d/surfaces.js';
import { piping,sheet } from '../../preview-3d/modelling.js';
import { shade,sides } from './shapes.js';

// Cross sections run from the nares to the hook. Separate beak halves
// meet along a narrow dark cutting edge. Only the mandible opens to call.
const gold=0xffbe3b,amber=0xee8314,dark=0x3c2434,bone=0xffeda1;
function ridge(m,rows,palette){
  const side=(u,v)=>{
    const t=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(t)),f=t-i;
    const sample=j=>rows[i][j]*(1-f)+rows[i+1][j]*f;
    const a=u*Math.PI*2;
    const x=sample(0)*Math.sin(a),z=sample(3);
    return [x,sample(1)+Math.cos(a)*sample(2),z];
  };
  sheet(m,side,14,rows.length-1,(u,v)=>shade(palette[Math.round(v*(rows.length-1))],
    .883+.176*Math.cos(u*Math.PI*2)));
  return side;
}
export function casque(m,red,storm=false) {
  surface(m,finish.horn,()=>{
    const sun=red==='sun';
    const outer=sun?0xffc42f:red?0xe83810:gold,tip=sun?0xf2761e:red?0xff8122:0x753020;
    const back=red&&!sun?0xb51e1f:amber;
    const arc=ridge(m,[
      [.046,.105,.032,.085],[.091,.153,.065,.165],[.097,.182,.091,.225],
      [.089,.192,.105,.284],[.079,.194,.099,.353],[.068,.206,.082,.411],
      [.056,.219,.071,.449],[.044,.249,.056,.482],[.022,storm?.311:.274,.037,.514],
      [.001,storm?.354:.303,.002,red?.557:.537],
    ],[dark,back,outer,outer,outer,outer,outer,back,tip,tip]);
    for(const d of sides){
      piping(m,u=>arc(.5+d*(.205+.159*u),.119+.678*u),9,
        t=>.003+.005*Math.sin(t*3.14159),back);
      piping(m,u=>arc(.5+d*(.371+.022*u),.19+.511*u),7,
        t=>.001+.003*Math.sin(t*3.14159),red?0xffad3b:bone,5);
    }
  });
}

export function hornbillBeak(m,open,pale){
  const base=pale?0xffdb78:gold,tip=pale?0x4d333e:0xd94824;
  surface(m,finish.horn,()=>{
    const bill=ridge(m,[
      [.065,-.011,.057,-.079],[.113,-.007,.095,.013],[.106,.011,.105,.079],
      [.095,.018,.098,.148],[.079,.019,.087,.232],[.065,.011,.075,.302],
      [.05,-.003,.063,.363],[.033,-.028,.047,.414],[.021,-.057,.039,.445],[.002,-.111,.002,.474],
    ],[dark,amber,base,base,base,base,gold,amber,tip,tip]);
    for(const d of sides){
      piping(m,u=>bill(.5+d*(.129+.022*u),.083+.873*u),12,t=>.008-.006*t,dark);
      piping(m,u=>bill(.5+d*.376,.164+.542*u),8,t=>.001+.003*Math.sin(t*3.14159),bone,5);
      m.group(d*.101,.038,.077,d*1.348,()=>{
        m.ellipsoid(0,0,0,.027,.011,.007,amber,9,5);
        m.ellipsoid(.002,.002,.006,.02,.006,.004,dark,8,5);
      },1,0,.173*d);
    }
    m.group(0,-.072,-.001,0,()=>{
      ridge(m,[[.077,-.004,.044,-.021],[.086,-.018,.061,.054],[.077,-.022,.059,.14],
        [.059,-.022,.047,.228],[.042,-.015,.037,.321],[.023,-.007,.022,.377],
        [.002,.004,.002,.428]],[dark,0xca6222,amber,base,base,amber,tip]);
      surface(m,finish.wet,()=>{
        m.ellipsoid(0,.018,.137,.064,.031,.164,0x81283e,13,6);
        m.ellipsoid(0,.036,.177,.044,.021,.129,0xe85a64,12,6);
      });
    },1,open);
  });
}
