import {eye,sides,dark,gold,pearl} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {wingPrint} from './wingPrints.js';

const husk=0x442238,amber=0xe78213,lemon=0xffdb43;
export function hornet(m,p){
  const {hit,t}=p,flap=.529+.53*Math.sin(28*t);
  const {stage,habitat}=p.form||{};
  const high=stage==='ancient',old=stage==='elder';
  const dip=.638+.068*Math.sin(t*6.04)-hit*.174;
  m.group(0,dip,.23*hit,0,()=>{
    m.group(0,-.059,-.112,0,()=>{
      m.lathe([[-.497,0,0,dark],[-.362,.054,.052,husk],[-.339,.081,.08,amber],
        [-.271,.122,.111,lemon],[-.251,.133,.128,husk],[-.172,.151,.143,amber],
        [-.086,.141,.132,husk],[-.022,.119,.12,gold],[.089,.071,.08,amber],[.141,0,0]],13,true);
      if(high||habitat)for(const d of sides){
        m.sweep([[.079*d,-.149,.023,.041,husk],[.162*d,-.216,.039,.031,gold],
          [.18*d,-.361,.061,.018,amber],[.154*d,-.486,.101,.001,dark]],7,true);
      }
    },old?1.173:1,(high?.806:old?.511:habitat?.711:1.021)+.783*hit);
    m.ellipsoid(0,0,.027,.146,.119,.152,husk,12,7);
    for(let i=0;i<9;i++) {
      const a=i*.698;
      m.ellipsoid(.177*Math.sin(a),.042,.083+.142*Math.cos(a),.056,.056,.051,pearl,9,6);
    }
    m.ellipsoid(0,.154,.147,.206,.167,.178,lemon,13,8);
    for(const d of sides){
      m.group(.078*d,.039,-.041,d*.293,()=>{
        for(const j of sides){
          const r=j>0?.302:.216;
          m.group(d*r*.867,0,j*.119,0,()=>{
            wingPrint(m,p,d,j,r,j>0?.127:.11,true);
          },1,-1.067,j*d*.092);
        }
      },1,habitat?-.576:-.307,d*(flap*.836+(old?.363:high?.263:habitat?.074:0)));
      if(stage||habitat){
        for(let j=0;j<(high?3:old?2:1);j++){
          const x=d*(.109+.052*j),h=(high?.247:.157)-.044*j;
          m.sweep([[d*.085,.213,.135,.041,husk],[x,.316,.09,.038,amber],
            [x*1.392,.314+h*.627,.036,.024,lemon],
            [x*1.341,.316+h,-.072,.002,husk]],6,true);
        }
      }
      const x=d*.104;
      m.group(x,.163,.297,d*.44,()=>{
        m.ellipsoid(0,0,0,.072,.078,.039,amber,11,6);
        m.ellipsoid(0,-.006,.023,.064,.058,.035,0xe02516,10,6);
        eye(m,-.011*d,-.003,.049,.041);
        m.curve([[-.076*d,.002,.051,.013,husk],[-.021*d,.032,.069,.024,husk],
          [.064*d,.081,.022,.018,amber],[.103*d,.122,-.089,.002,husk]],7);
      });
      m.curve([[.061*d,.282,.151,.028,husk],[.103*d,.377,.112,.021,dark],
        [.171*d,.448,.063,.022,amber],[.239*d,.439,.047,.021,gold]],7);
      bead(m,.238*d,.437,.049,.027,lemon);
      m.curve([[.037*d,.108,.314,.017,husk],[.031*d,.061,.342,.02,dark],
        [.004*d,.031,.351,.003,dark]],7);
      for(let j=0;j<3;j++){
        const z=.157-j*.103;
        m.curve([[.076*d,0,z,.025,husk],[.148*d,-.081,z,.029,dark],
          [d*(.193+j*.021),-.146,z+.021,.019,gold],
          [d*(.199+j*.023),-.222,z+.079,.012,husk],[.176*d,-.241,z+.092,.002,dark]],7);
      }
    }
  },1,.063+hit*.359);
}
