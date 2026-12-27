import {joint,bead,flame,sides,brass,gold,cream,slate,red} from './forms.js';
import {scales} from './coils.js';
import {ink,pad} from './finish.js';

export function kiln(m,p,s,head) {
  const {c,k,beat,t,drive,prep}=p;
  const [x,y,z]=head;
  const rows=[[-.281,.513,-.274,.094,c],[-.391,.347,-.292,.142,c],[-.273,.157,-.303,.164,c],
    [.154,.143,-.243,.166,c],[.386,.169,.006,.152,c],[.297,.227,.124,.161,c],
    [-.047,.279,.166,.179,c],[-.247,.373,.004,.186,c],[-.274,.524,-.002,.166,c],
    [-.104,.636,.05,.167,c],[x,y,z,.151,c]];
  joint(m,p,0,-.263,.39,.173,.162,chip=>{
    scales(m,p,rows,s,chip);
    for(const d of sides)m.group(d*.179-.093,.42,-.229,0,()=>{
      m.lathe([[-.153,.094,.094,brass],[.039,.086,.086,c],[.061,.089,.089,brass],
        [.084,.101,.101,c],[.167,.101,.101,brass],[.183,.119,.119,c],[.219,.119,.119,k],
        [.226,.087,.087,ink],[.204,0,0]],11);
      if(chip)return;
      m.block(0,.115,.098,.057,.064,.022,p.spent?ink:gold,.004);
      if(!p.spent)for(let i=0;i<3;i++){
        const h=((t*.42+.24*i)%1);
        const r=.049*(1-h*.684);
        m.ellipsoid(beat*.069*h,.22+.211*h,-.093*h,r,r*.866,r,cream,8,5);
      }
    });
  });
  joint(m,p,2,0,.186,.43,.189,chip=>{
    m.block(0,.108,.253,.511,.213,.294,0x883639,.014);
    m.ellipsoid(0,.197,.247,.256,.176,.163,k,14,9);
    const glow=chip?slate:p.windup?gold:0xf6561c;
    m.block(0,.089,.398,.337,.161,.053,glow,.009);
    m.ellipsoid(0,.168,.382,.168,.124,.043,glow,14,8);
    for(let i=-5;i<=5;i++){
      const a=i*.287;
      m.group(.207*Math.sin(a),.167+.163*Math.cos(a),.394,0,()=>{
        m.block(0,0,0,.061,.073,.087,i%2?c:0xd05133,.01);
      },1,0,-a);
    }
    m.block(0,.031,.429,.461,.051,.146,brass,.011);
    if(!chip)for(let i=-1;i<=1;i++)flame(m,.081*i,.047,.439,.176-.046*i*i+.036*prep,gold,t+i);
  });
  for(const d of sides){
    const x=d*.329,h=.083+(d<0?.097*drive:0),z=.317+(d<0?.257*drive:.056*prep);
    const claw=chip=>{
      m.curve([[.241*d,.214,.106,.095,c],[.337*d,.188,.223,.089,c],[x,h,z,.073,c]],8);
      pad(m,x,h,z,.099,c,cream,chip);
    };
    if(d<0)joint(m,p,1,x,h,z+.051,.128,claw);else claw(false);
  }
}
