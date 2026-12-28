import {vaneTip} from '../creatures/vanes.js';
import {streamer} from '../creatures/vapours.js';
import {blade} from '../creatures/foliage.js';
import {sides,shade,cream,gold,brass,gleam,red,gem,loop,ice,teal} from './forms.js';
import {fin} from './fins.js';

// Territorial forms grow local features from the same animated sockets.
// A ruff, fin or guard follows its owner's neck even mid-pounce.
export function whiskers(m,p){
  if(!p.form?.lair||p.arm)return;
  const {key,c,k,beat}=p;
  for(const d of sides){
    if(key==='merlion'){
      const rays=[];
      for(let j=0;j<=6;j++){
        const a=.461*j-1.218;
        rays.push([[d*.217,.124*Math.cos(a),-.021],
          [d*(.394+.069*Math.cos(a)),.037+.296*Math.sin(a),-.141-.094*Math.cos(a)]]);
      }
      fin(m,rays,0x54afee,0x194e8f,.011,ice);
      for(let j=0;j<3;j++)m.curve([[.108*d,-.083,.251,.019,cream],
        [.226*d,-.169,.238,.039,ice],[.311*d,-.214+.069*j,.156,.031,0x2e83c1],
        [.461*d,-.247+.071*j+.06*beat,.032,.002,cream]],7);
    }else if(key==='singa_of_temasek'||key==='jasper_dharma'){
      // Plated sideburns under the ceremonial mane.
      for(let j=0;j<3;j++){
        const x=d*(.237+j*.051);
        vaneTip(m,[.196*d,.097,.117],[x,.024,.192],[x+.058*d,-.331+.048*j,.143],
          [.082,.014,-d*.033],j%2?brass:red,gold);
        gem(m,x,-.054+.061*j,.216,.032,j%2?teal:gold);
      }
      if(key==='jasper_dharma')m.curve([[d*.174,.191,.021,.067,brass],
        [d*.28,.318,-.064,.081,0xc33223],[d*.379,.292,-.119,.056,gold],
        [d*.394,.382,-.208,.037,brass],[d*.296,.454,-.246,.002,gleam]],9);
      else m.curve([[d*.218,-.046,.037,.045,brass],[d*.331,-.047,.113,.057,gold],
        [d*.409,.152,.07,.029,gold],[d*.402,.241,-.021,.003,gleam]],7);
    }else if(key==='lion_of_light'){
      for(let j=0;j<5;j++){
        const t=.443*j-.866;
        const x=d*Math.cos(t),y=Math.sin(t);
        vaneTip(m,[.194*x,.173*y,.02],[.287*x,.286*y,-.021],[x*.466,y*.467,-.146+.043*beat],
          [-.076*y*d,.077*x*d,0],j%2?0xffb224:gold,brass);
      }
    }else if(key==='shadow_panther'){
      for(let i=0;i<3;i++)streamer(m,p,[[.149*d,.102,.078,.043],
        [.243*d,.177-.061*i,.011,.056],[.276*d,.262-.121*i,-.102,.042],
        [.208*d,.304-.159*i,-.207,.027],[.261*d,.392-.211*i,-.298,.002]],
        i%2?k:0x7935a4,0xde98ff,beat+d*i);
    }else if(key==='nian_beast'){
      m.curve([[.138*d,.17,.048,.083,brass],[.231*d,.25,-.086,.068,red],
        [.311*d,.381,-.134,.057,gold],[.274*d,.453,-.046,.028,brass],[.195*d,.411,.023,.003,gleam]],9);
      for(let j=-1;j<=1;j++)m.curve([[.129*d,-.102,.214,.023,red],
        [.246*d,-.14,.276,.021,gold],[.39*d,-.122+.066*j,.197,.014,red],
        [.48*d,-.106+.134*j,.103+.097*beat,.002,gold]],7);
    }else if(key==='night_safari_tiger'){
      for(let j=0;j<4;j++)m.group(.144*d,.094-j*.053,-.043,d*(1.677+.283*j),()=>{
        blade(m,.244,.069,.376,j%2?0x6480cc:k,.061*d,false,0xa5c8f4);
      },1,.437-j*.316);
      m.curve([[.083*d,-.063,.218,.026,brass],[.089*d,-.139,.24,.019,cream],
        [.077*d,-.192,.236,.004,gleam]],7);
    }else if(key==='harimau_jadian'){
      for(let j=0;j<4;j++){
        const x=(.169+j*.024)*d;
        vaneTip(m,[.169*d,.092,.083],[x,.084-j*.054,.147],
          [x+.119*d,.068-j*.109,-.094],[.053,.043,.007],j%2?c:cream,shade(k,.804));
      }
      loop(m,d*.187,.174,.059,.074,.083,.01,brass,9);
      m.curve([[.088*d,-.036,.241,.028,cream],[.09*d,-.112,.266,.031,cream],
        [.101*d,-.221,.254,.018,cream],[.093*d,-.273,.208,.002,gold]],9);
    }
  }
}
