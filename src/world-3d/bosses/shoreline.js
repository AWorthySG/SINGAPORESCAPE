import {brood} from './fieldCrowns.js';
import {undyed} from '../paint/palette.js';
import {sides,shade,brass,gold,cream,ice,bead,loop} from './forms.js';
import {blade} from '../creatures/foliage.js';
import {vaneTip} from '../creatures/vanes.js';
import {fin} from './fins.js';

// Details occupy the shell or the same moving wing as the broken part.
// A lost wing also drops its pennants, long filaments or fruit.
export function shoreDress(m,p,s){
  if(!p.form?.lair||p.arm)return;
  const {beat,c,k}=p;
  if(s.net&&!p.spent){
    m.group(.126,.157,-.077,.049,()=>{
      m.rod(0,-.045,0,0,.498,0,.017,brass,8);
      for(let i=0;i<3;i++)m.frustum(0,.332+.074*i,0,.021,.02,.022,cream,7);
      const flags=[];
      for(let j=0;j<=6;j++){
        const u=j/6,x=u*.314,z=.061*Math.sin(5*u+p.t*5)*u;
        flags.push([[x,.338+.044*u,z],[x,.459-.068*u,z]]);
      }
      fin(m,flags,0x20627d,cream,.006,0xe54a2b);
    },1.18,-.25,-.228);
  }
  for(const d of sides){
    if(s.hot&&!p.spent)undyed(m,()=>{
      for(let j=0;j<3;j++){
        const x=d*(.229-.071*j),h=.439+.126*j,z=-.071-.077*j;
        m.curve([[x*.874,.154,z,.035,0x362f16],[x,.271,z,.081,0xcd161d],
          [x+d*.131,h-.141,z-.028,.071,0xf54116],[x+.239*d,h-.064,z-.052,.047,0xee261a],
          [x+.268*d,h+.021,z-.094,.027,0xbd1013],[x+.216*d,h+.084,z-.1,.002,0x8d081e]],9);
        m.curve([[x*.771,.117,z-.021,.027,0x467629],[x,.207,z,.081,0x649129],
          [x+.029*d,.271,z+.073,.004,0x9aad37]],7);
        vaneTip(m,[x,.228,z],[x+.096*d,.273,z-.103],
          [x+.276*d,.296,z-.274],[.048*d,.029,.039],0x689120,0x46681c);
      }
      for(let j=0;j<4;j++){
        const x=d*(.125+j*.057),y=.309-.034*j;
        m.ellipsoid(x,y,.153-j*.033,.034,.028,.043,j%2?0xffaf1d:0xffca59,9,6);
      }
    });else if(s.mud){
      // Tangled mangrove propagules lodge between the spines.
      m.curve([[.236*d,.036,-.083,.042,0x5e3625],[.309*d,.187,-.123,.026,0x854e24],
        [.292*d,.281,-.191,.022,0x754021],[.343*d,.361,-.217,.009,0x779a39]],7);
      for(let i=0;i<5;i++)m.group(.328*d,.331,-.206,i*1.257,
        ()=>blade(m,.129+i*.024,.053,.537,i%2?0x5f9624:0x9bb228),1,-.786);
    }else if(s.cap){
      m.group(.321*d,.122,-.084,.571*d,()=>{
        m.lathe([[-.092,.054,.047,brass],[.011,.133,.113,brass],[.039,.139,.122,gold],
          [.062,.135,.114,0xb32e24],[.09,.084,.076,0xdc3827],[.145,.012,.019,gold]],10);
        for(let j=-1;j<=1;j++){
          const x=.105*d,z=j*.061;
          m.curve([[x,.044,z,.021,gold],[.148*d,-.019,z,.016,cream],[.149*d,-.082,z,.006,brass]],6);
        }
      },1,0,-.331*d);
    }else if(s.queen){
      const pleats=[];
      for(let i=0;i<=8;i++){
        const a=(i/8-.279)*1.86,reach=i%2?.207:.263;
        pleats.push([[d*(.182+.032*i/8),.109,.024-.022*i],
          [d*(.257+reach*Math.sin(a)),.213+reach*1.082*Math.cos(a),.105-.052*i]]);
      }
      fin(m,pleats,0xd8f8fc,0x1e5291,.009,0x6e9cc6);
      for(const [i,[,v]] of pleats.entries())if(!(i%2))bead(m,...v,.019,gold);
    }else if(s.sand){
      for(let i=0;i<4;i++){
        const x=d*(.142+i*.032),z=.147-.076*i;
        m.sweep([[x,.114,z,.034,shade(c,.713)],[x+.048*d,.194,z-.036,.031,0xe9a225],
          [x+.117*d,.283+.021*i,z-.097,.002,cream]],7);
      }
    }
  }
}

export function lairShell(m,p,s){
  if(!p.form?.lair||p.arm)return;
  if(s.queen&&!p.spent)for(const d of sides){
    brood(m,p,d);
    // Silk suspended between a pair of spurs and the clutch.
    m.curve([[.146*d,.212,-.035,.039,p.c],[.291*d,.316,-.081,.032,p.k],
      [.363*d,.463,-.119,.016,p.c],[.301*d,.566,-.149,.004,cream]],7);
    m.curve([[.234*d,.192,-.021,.05,p.c],[d*.418,.278,-.107,.043,p.k],
      [d*.486,.401,-.126,.026,p.c],[d*.566,.509,-.097,.003,ice]],7);
    for(let i=1;i<5;i++){
      const f=i/5;
      m.curve([[d*(.238+.079*f),.241+.261*f,-.111,.005,cream],
        [d*(.36+.076*f),.219+.21*f,-.119,.004,ice],
        [d*(.38+.174*f),.252+f*.25,-.111,.005,cream]],5);
    }
    for(let i=0;i<4;i++){
      const y=.313+.061*i;
      m.curve([[.124*d,.316,-.102,.007,cream],[.226*d,y-.057,-.11,.006,ice],
        [(.289+Math.sin(i*.827)*.075)*d,y,-.081-.017*i,.005,cream]],5);
    }
  }
  if(s.roach){
    m.group(.023,.33,-.036,.233,()=>{
      m.ellipsoid(0,0,0,.214,.041,.222,cream,12,6);
      m.lathe([[.017,.088,.087,0x993724],[.036,.107,.104,cream],[.124,.128,.134,cream],
        [.161,.135,.135,0xe4b68e],[.178,.131,.131,cream],[.167,.115,.116,0x56331e],
        [.159,0,0,0x43211b]],15,true);
      loop(m,.133,.093,0,.066,.051,.018,cream,11);
      m.rod(-.061,.163,-.017,-.147,.377,-.076,.012,brass,7);
      m.ellipsoid(-.147,.376,-.076,.032,.047,.017,gold,8,6);
      for(let i=0;i<2;i++)m.group(0,.071,-.129,(i?1:-1)*.188,()=>{
        m.block(-.143+i*.031,.086,.006,.153,.23,.083,0xbc5b28,.014);
        m.block(-.143+i*.031,.08,.048,.129,.192,.016,0xffbc46,.011);
      },1,0,i?.37:.73);
      for(const d of sides)m.sweep([[0,.041,.099,.003,0x4f8042],[.044*d,.092,.12,.024,0x42712f],
        [.096*d,.123,.087,.003,0x83a436]],6);
    },1.31,-.024,p.beat*.119);
  }
}

export function tails(m,p,s,d){
  if(!p.form?.lair)return;
  if(s.atlas)for(let i=0;i<2;i++){
    vaneTip(m,[(.209+.062*i)*d,-.167,-.03],[(.289+.137*i)*d,-.423,-.096],
      [(.464+.162*i)*d,-.529+.085*i,-.207],[d*.053,.022,.034],i?0xf4aa37:p.c,cream);
  }
  if(s.thorn)for(let i=0;i<5;i++){
    const x=(.336+.052*i)*d;
    m.curve([[x,.172,-.011,.012,0x544852],[x+.037*d,.319,-.024,.017,kohl],
      [x+.162*d,.483-.023*i,-.082,.002,0xf3dd9f]],6);
  }
  if(s.fig){
    for(let j=0;j<2;j++){
      const x=(.194+.153*j)*d;
      m.curve([[x,.241,.031,.017,brass],[x+.027*d,.388,.045,.015,0x834423],
        [x+.089*d,.44,.024,.005,0x854423]],7);
      m.group(x+.041*d,.374,.038,d*(1.068-.411*j),()=>blade(m,.215,.079,.333,0x6aa41c,.016,true),1,-.481);
      m.lathe([[.209,0,0,0x69224d,.061,0,x],[.266,.067,.069,0x942553,.061,0,x],
        [.324,.053,.052,0xbe3b5b,.059,0,x],[.377,.009,.012,0x724127,.052,0,x+.031*d]],9,true);
    }
  }
}
const kohl=0x413255;
