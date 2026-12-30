import {sheet,piping,tint} from '../modelling.js';
import { badge, bead, brass, gleam, gold, pearl, sides, stroke, tau } from './figure.js';

// Two broad wrapped bands overlap above the forehead cross. The leading
// edge makes the inverted V of the class portrait. The reverse band turns
// over the rear of the head and terminates in a knot at the nape.
export function wrap(m,dark,cloth,edge,loose=false){
  const crown=cloth===0x77227e?0xa339a2:tint(cloth,1.12);
  m.lathe([[1.244,.34,.304,dark],[1.282,.367,.329,dark],
    [1.38,.364,.327,cloth],[1.455,.328,.304,cloth],[1.543,.241,.222,crown],
    [1.59,.143,.134,cloth],[1.612,0,0,cloth]],36,true,true);
  for(const d of sides) {
    const band=(u,v)=>{
      const a=u*tau;
      const s=Math.sin(a+.069),c=Math.cos(a+.069);
      const f=Math.max(0,c);
      const y=1.215+.159*v+.142*f**5+.055*(1-v)*Math.max(-c,0)+.079*d*s;
      const lift=(.015+.011*f)*d*s;
      const overlap=.014*d*Math.cos(a);
      const fold=.016*Math.cos(9*v+2.61*s+d)*Math.sin(Math.PI*v);
      const h=Math.max(0,y-1.263);
      const r=.392-.102*h-1.036*h*h+.029*Math.sin(Math.PI*v)+lift+overlap+fold;
      return [r*s,y,r*.934*c];
    };
    sheet(m,band,46,9,(u,v)=>tint(d>0?tint(cloth,1.2):cloth,.837+.181*Math.sin(v*5.202+u*tau)+.162*v));
    piping(m,t=>band(t,0),42,.013,dark);
    piping(m,t=>band(t,.928),43,.008,tint(edge,.884),5);
  }
  m.group(.333,1.231,-.231,2.157,()=>{
    m.ellipsoid(0,0,0,.102,.079,.083,dark,14,8);
    m.ellipsoid(-.014,.013,.025,.091,.072,.082,cloth,13,6);
    if(!loose)for(const d of sides){
      const sash=(u,v)=>{
        const x=(v-.5)*.127;
        const s=Math.sin(Math.PI*u);
        const y=-u*(.214+.055*d)-x*d*.37-.055*Math.abs(v-.5)*u;
        return [x+d*.127*u,y,.023+.047*s+.084*u*u+x*x*6.33+.027*d*v*s];
      };
      sheet(m,sash,11,6,(u,v)=>tint(cloth,.821+.419*v+.078*Math.sin(13*u-v)));
      for(const k of [0,1])piping(m,t=>sash(t,k),10,.008,dark,5);
      piping(m,v=>sash(.915,v),7,.007,edge,5);
    }
    m.curve([[-.053,-.066,0,.018,dark],[-.047,-.033,.092,.021,cloth],
      [.029,.054,.104,.02,crown],[.047,.063,.028,.017,dark]],7);
  },1,.19,.104);
}

export function silkCap(m,dark,c,edge){
  const crown=(t,v)=>{
    const a=tau*t;
    const y=1.298+.352*Math.sin(v*Math.PI*.5)+.043*(1-v)*Math.cos(a);
    const radius=(.342-.031*v)*Math.cos(.5*Math.PI*v)*(1+.032*Math.sin(8*a)*Math.sin(v*Math.PI));
    return [radius*Math.sin(a),y,.965*radius*Math.cos(a)];
  };
  sheet(m,crown,40,11,(t,v)=>tint(c,.895+.195*Math.sin(t*tau*8)+.177*v));
  for(let j=0;j<8;j++) {
    const start=(j-.241)/8;
    piping(m,t=>crown(start,.136+.828*t),11,.011,dark,5);
    piping(m,t=>crown(start+.007,.166+.758*t),10,.0045,0xff9e97,5);
  }
  for(const [h,r,dye] of [[.004,.021,dark],[.059,.03,0x812041],[.122,.017,0xe69023],[.152,.009,edge]]){
    piping(m,u=>crown(u,h),44,r,dye);
  }
  m.lathe([[1.616,.082,.082,brass],[1.653,.069,.069,gold],[1.664,.045,.045,gleam],
    [1.682,.061,.061,brass],[1.723,.042,.042,gold],[1.744,0,0,gleam]],18,true,true);
  m.group(0,1.418,.335,0,()=>{
    m.ellipsoid(0,0,0,.058,.064,.024,gold,16,8);
    m.ellipsoid(0,.003,.019,.04,.046,.022,0x037453,14,7);
    bead(m,-.013,.016,.04,.011,pearl);
  },1,-.285);
  m.curve([[0,1.664,-.03,.012,brass],[-.142,1.65,-.085,.014,gold],
    [-.238,1.562,-.172,.014],[-.281,1.45,-.216,.014]],8);
}

export function tassel(m,time,walk,motion){
  const drive=(motion.stride||0)*.39+.097*Math.sin(time*3.32);
  const bend=.224*(motion.release||0)+.183*walk;
  m.group(-.281,1.45,-.216,Math.PI+.861,()=>{
    bead(m,0,-.017,0,.041,brass);
    m.frustum(0,-.046,0,.039,.034,.018,gleam,11);
    for(let j=0;j<8;j++){
      const x=Math.sin(j*tau/8),z=Math.cos(j*tau/8);
      m.curve([[.021*x,-.052,.021*z,.012,brass],
        [.025*x,-.097,.026*z,.014,gold],[.043*x,-.179+.013*x,.042*z,.011,j%2?gleam:gold]],5);
    }
  },1,-.258-bend,drive);
}

// A mitre is folded flat at the crown. The two peaks and curved hollow
// between them stay visible in the usual high, over-the-shoulder view.
export function mitre(m) {
  const rim=(i,j)=>{
    const a=i*tau/32,s=Math.sin(a),c=Math.cos(a),peak=Math.abs(c);
    const [rx,rz,y,raise]=[[.332,.309,1.292,.06],[.353,.325,1.318,.046],
      [.354,.332,1.36,.048],[.337,.314,1.381,.047],[.366,.229,1.506,.165],
      [.357,.227,1.54,.162],[.332,.21,1.543,.145],[.307,.176,1.522,.122],
      [.256,.081,1.472,.089],[0,0,1.495,0]][j];
    return [s*rx*(1+.068*peak),y+raise*peak+(j>3?.083*peak**3:0),c*rz];
  };
  const colours=[brass,gold,gleam,pearl,0xf2ab34,gleam,0xffd58e,0xca863c,0x94532f];
  for(let i=0;i<32;i++)for(let j=0;j<9;j++)
    m.quad(rim(i,j),rim(i+1,j),rim(i+1,j+1),rim(i,j+1),colours[j]);
  for(const d of sides) {
    for(const s of sides){
      const a=d<0?16:0;
      stroke(m,[2,3,4,5,6].map(j=>rim(a+6*s,j)),.011,gold,6);
    }
    m.group(0,1.581,.29*d,d===1?0:Math.PI,()=>{
      if(d<0)return badge(m,0,0,.014,.086,gold,6);
      m.block(0,0,0,.059,.183,.028,brass,.009);
      m.block(0,.021,.003,.159,.053,.033,brass,.007);
      m.block(0,0,.016,.041,.171,.028,gold,.007);
      m.block(0,.022,.019,.145,.038,.028,gold,.007);
      bead(m,0,.02,.038,.024,gleam);
      for(const s of sides){
        m.rod(.095*s,-.098,.005,.115*s,.091,-.059,.011,gold,7);
        bead(m,s*.111,.067,-.033,.021,gleam);
      }
    },1,-.353);
  }
}
