import {undyed} from '../paint/palette.js';
import {vaneTip} from '../creatures/vanes.js';
import {streamer} from '../creatures/vapours.js';
import {sides,shade,cream,gold,brass,gleam,red,gem,loop,ice,teal,bell} from './forms.js';

// Territorial forms grow local features from the same animated sockets.
// A ruff, fin or guard follows its owner's neck even mid-pounce.
export function whiskers(m,p){
  if(!p.form?.lair||p.arm)return;
  const {key,c,k,beat}=p;
  for(const d of sides){
    if(key==='merlion'){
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
      if(key==='jasper_dharma'){
        m.curve([[d*.174,.191,.021,.067,brass],[d*.323,.343,-.064,.081,0xc33223],
          [d*.479,.311,-.119,.083,gold],[d*.491,.462,-.084,.062,brass],
          [d*.339,.545,-.118,.031,gold],[d*.313,.621,-.241,.002,gleam]],9);
        m.group(d*.468,.327,-.042,.71*d,()=>gem(m,0,0,0,.067,teal));
        for(let i=0;i<3;i++){
          const x=d*(.397+.062*i),y=.317-.151*i;
          vaneTip(m,[.181*d,.127,-.121],[x,y-.063,-.031],[x+.119*d,y+.073,-.084],
            [d*.03,.094,.029],i%2?brass:red,gold);
        }
        loop(m,d*.41,-.081,.13,.084,.093,.017,brass,12);
        m.sweep([[d*.41,-.164,.136,.024,brass],[d*.411,-.204,.142,.044,red],
          [d*.408,-.323,.135+.036*beat,.021,gold],[d*.416,-.391,.139+.068*beat,.001,red]],7);
      }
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
      // Folded festival streamers, drawn outwards in the rush.
      const fly=p.drive*.174;
      // The bells lag behind the outer bend before swinging forward.
      const lift=.047*beat-.097*p.drive;
      const drop=Math.sin(5.86*p.t+.51*d)*.026;
      undyed(m,()=>{
        const bx=.507*d,by=.518+lift+drop,bz=.081-fly;
        m.curve([[.087*d,.23,.123,.031,brass],[.191*d,.482,.073,.023,red],
          [.302*d,.612+lift*.4,.035-fly*.5,.017,gold],[.439*d,.645+lift,.058-fly,.016,red],
          [.512*d,.599+lift,.082-fly,.013,gold],[bx,by,bz,.007,brass]],7);
        for(let j=0;j<4;j++){
          const u=j/4,x=d*(.211+.236*u),h=.507+lift*.48+.139*Math.sin(1.51*u);
          vaneTip(m,[x,h,.078-fly*.54],[x+d*.017,h+.081,.031-fly*.46],
            [x+d*(.09-.029*j),h+.174-.021*j,-.074-fly*.45],[.049,.006,.014],
            j%2?gold:red,0xa12921);
        }
        m.group(bx,by,bz,0,()=>{
          bell(m,0,-.095,0,.068);
          for(let j=-1;j<=1;j++)m.curve([[0,-.099,0,.019,brass],
            [j*.022,-.155,-.023,.025,red],[j*.049,-.238,-.041-fly*.47,.003,0xe83b1a]],7);
        },1,.147+.174*beat+.337*p.drive,d*(.176+drop*4));
      });
      for(let i=0;i<2;i++){
        const x=d*(.39+.116*i),h=.313-.109*i;
        m.curve([[.117*d,.079,-.057,.032,brass],[x*.837,h,-.17,.019,gold],
          [x,h+.151,-.237,.006,gold]],6);
        vaneTip(m,[x*.81,h-.027,-.187],[x,h+.078,-.232],
          [x+d*.183,h+.014+.061*beat,-.373-fly],[.017,.116,.063],i?red:gold,brass);
        m.curve([[x,h+.074,-.24,.019,gold],[x+.12*d,h+.038,-.276,.011,gleam],
          [x+.227*d,h-.018+.061*beat,-.469-fly,.003,red]],6);
      }
      m.curve([[.138*d,.17,.048,.083,brass],[.231*d,.25,-.086,.068,red],
        [.311*d,.381,-.134,.057,gold],[.274*d,.453,-.046,.028,brass],[.195*d,.411,.023,.003,gleam]],9);
      for(let j=-1;j<=1;j++)m.curve([[.129*d,-.102,.214,.023,red],
        [.246*d,-.14,.276,.021,gold],[.39*d,-.122+.066*j,.197,.014,red],
        [.48*d,-.106+.134*j,.103+.097*beat,.002,gold]],7);
    }else if(key==='night_safari_tiger'){
      if(!p.spent)for(let j=-1;j<=1;j++){
        const x=.216*d,drift=.051*Math.sin(5.374*p.t+j);
        m.curve([[.101*d,-.048,.152,.012,cream],[x,-.038+j*.033,.186,.012,gold],
          [.308*d,-.05+j*.06,.158,.009,gleam],[.377*d,-.014+j*.098+drift,.074,.001,cream]],6);
      }
      // High cheek ruffs open away from the eyes and close at the neck.
      for(let j=0;j<6;j++){
        const h=.157-.047*j;
        vaneTip(m,[d*.127,h,.052],[d*.234,h-.031,.097-j*.015],
          [d*(.341-.022*j),h+.102-.062*j,-.094-.018*j],[d*.018,.069,.019],j%2?cream:c,k);
      }
      for(let j=-1;j<=1;j++){
        vaneTip(m,[d*.123,.134,-.064],[d*(.189+.019*j),.209-.021*j,-.075],
          [d*(.201+.047*j),.306-.033*j,-.179+.018*p.beat],[d*.032,.017,.018],j?k:c,cream);
      }
      m.curve([[.083*d,-.063,.218,.026,brass],[.089*d,-.139,.24,.019,cream],
        [.077*d,-.192,.236,.004,gleam]],7);
    }else if(key==='harimau_jadian'){
      // Two sweeping ear brushes and the long guards of the canopy coat.
      for(let i=0;i<2;i++){
        m.curve([[d*.141,.123,-.02,.052,c],[d*.182,.214,-.073,.041,k],
          [d*(.181+.057*i),.263+.028*i,-.114,.031,cream],
          [d*(.168+.132*i),.399-.073*i+.017*p.beat,-.209,.001,k]],8);
      }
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
