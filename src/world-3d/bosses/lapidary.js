import { finish as F,surface,illuminated } from '../../preview-3d/surfaces.js';
import { piping } from '../../preview-3d/modelling.js';
import { shade,ice,cream,gold,brass,sides } from './forms.js';

// The socket, three retaining clips and cut stone belong to the same
// breakable core. The unlit cup is visible when the crystal has shattered.
export function runeHeart(m,c,broken){
  const steel=shade(c,.63),burnish=0xffd889;
  m.group(0,-.058,.24,0,()=>{
    surface(m,F.bronze,()=>{
      m.lathe([[-.035,0,0,steel],[-.031,.119,.119,steel],[-.012,.128,.128,brass],
        [0,.127,.127,gold],[.007,.118,.118,burnish],[.012,.107,.107,brass],
        [.028,.101,.101,gold],[.03,.087,.087,brass],[.017,.08,.08,steel],[.016,0,0,steel]],20,true);
      for(let i=0;i<8;i++)m.group(0,0,0,Math.PI*i/4,()=>{
        m.ellipsoid(0,.009,.111,.008,.009,.008,burnish,6,4);
        if(i%2&&!broken)m.sweep([[0,.004,.088,.018,brass],[0,.043,.085,.014,gold],
          [0,.055,.065,.009,burnish],[0,.046,.054,.002,brass]],6);
      });
    });
    if(broken){
      for(let i=0;i<4;i++)m.group(0,0,0,1.571*i,()=>{
        m.tri([-.041,.022,.039],[.021,.039,.011],[.041,.024,.062],i%2?c:steel);
      });
      return;
    }
    surface(m,F.crystal,()=>{
      const at=(i,r,h)=>[Math.sin(i*.785398)*r,h,Math.cos(i*.785398)*r];
      for(let i=0;i<8;i++){
        const a=at(i,.089,.024),b=at(i+1,.089,.024),c=at(i+.5,.082,.044);
        const d=at(i,.043,.081),e=at(i+1,.043,.081);
        m.tri(a,b,c,i%2?0x3279c5:0x0d6399);
        m.tri(a,c,d,i%2?0x51d9ec:0x1282dc);
        m.tri(b,e,c,i%2?0x157dc0:ice);
        m.tri(c,e,d,i%3?ice:0x2098ca);
        m.tri(d,e,[0,.087,0],i%3?0xa4fcff:cream);
      }
    });
  },1,1.571);
}

// A carved spiral sits on the flat face of each pentagonal shoulder.
// Accents on the bevel echo the retaining clips around the chest stone.
export function shoulderSeal(m,d,c){
  m.group(.037*d,.044,.161,d*.219,()=>{
    m.lathe([[-.037,0,0,0x153460],[-.031,.153,.153,shade(c,.641)],
      [-.014,.163,.163,c],[.002,.151,.151,0x56d1e9],[.018,.136,.136,c],
      [.029,.128,.128,0x164f89],[.037,0,0,0x0a4c7f]],6,false);
    const rows=[[-.093,0],[-.026,.087],[.079,.029],[.026,-.056],[-.043,-.019],[-.011,.025],[.021,.009]];
    surface(m,illuminated.sign,()=>m.sweep(rows.map(([x,z])=>[x*d,.041,z,.011,ice]),6));
    if(!m.coarse)for(let i=0;i<3;i++)m.group(0,0,0,i*2.094,()=>{
      m.curve([[0,-.028,.159,.015,brass],[0,.021,.151,.019,gold],
        [0,.033,.121,.013,cream],[0,.039,.111,.001,gold]],7);
    });
  },.859,1.283,.122*d);
}

// Raised ore bands with a much narrower light-coloured centre. Their ends
// disappear under the bezel or at the fracture on a lost shoulder.
export function inlay(m,d,c,broken){
  if(d<0&&broken)return;
  const path=t=>{
    const a=.18+t*1.22,y=-.067+.152*t+.016*Math.sin(t*11);
    return [d*(.117+.173*Math.sin(a)),y,.111+.143*Math.cos(a)*Math.sqrt(1-y*y/.031)];
  };
  surface(m,F.mineral,()=>piping(m,path,10,.014,shade(c,.54)));
  surface(m,F.crystal,()=>piping(m,t=>{
    const a=path(t);a[0]+=.009*d*t;a[2]+=.012;return a;
  },10,t=>.002+.004*Math.sin(t*Math.PI),ice));
  surface(m,F.bronze,()=>{
    for(let i=0;i<3;i++){
      const a=(.253+i*.357)*d;
      m.group(0,-.167,0,a,()=>{
        m.ellipsoid(0,.003,.248,.015,.015,.008,gold,7,5);
      });
    }
  });
}

export function visorTrim(m,c,k){
  surface(m,F.bronze,()=>{
    for(const d of sides){
      const a=d*1.571;
      m.group(d*.216,-.006,-.002,a,()=>{
        m.lathe([[-.016,0,0,c],[-.011,.083,.083,brass],[.003,.089,.089,gold],
          [.01,.081,.081,brass],[.015,.067,.067,shade(c,.52)],[.015,0,0,c]],12,true);
        surface(m,F.crystal,()=>{
          m.lathe([[.012,.042,.042,k],[.025,.045,.045,0x47b9fc],[.047,0,0,ice]],6);
        });
      },1,1.571);
      m.sweep([[.024*d,.067,.191,.004,brass],[.127*d,.085,.155,.009,gold],
        [.169*d,.07,.132,.006,brass],[.222*d,.029,.067,.003,gold]],6);
    }
  });
}

export function runeKnuckle(m,c,k){
  surface(m,F.mineral,()=>{
    m.lathe([[-.059,0,0,c,.038],[-.052,.033,.034,shade(c,.66),.06],
      [-.022,.042,.043,c,.063],[.026,.046,.043,shade(c,1.168),.057],
      [.057,.039,.036,c,.038],[.084,.014,.018,k,.018],[.085,0,0,k,.013]],7);
  });
  surface(m,F.bronze,()=>{
    m.sweep([[-.035,.022,.085,.002,brass],[-.012,.016,.106,.006,gold],
      [0,.002,.112,.007,cream],[.029,.03,.091,.002,brass]],5);
  });
}
