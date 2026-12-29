// Same key, bounced light, pigments and studio reflections as finishLight.
// Work at vertices on the software path to keep the album usable on a
// machine without WebGL. Do not allocate colour arrays in the inner loop.
const smooth=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k);};
const pearl=(x,s)=>x<=.891?x:.891+s*(x-.891)/(x-.891+s);
export function surfaceLight(out,tag,x,y,z,fwd,key,fall,rim,spec,r,g,b){
  const kind=tag&31;
  const front=smooth(-.49,.95,key),lift=Math.max(0,y),bounce=Math.max(0,-y),velvet=fall*fall;
  const soft=spec**13,hard=soft*soft*soft*soft;
  const kick=smooth(.27,1,.61*x+.48*y-.63*z);
  const a=2*(1-fall);
  const rx=fwd[0]+x*a,ry=fwd[1]+y*a,rz=fwd[2]+z*a;
  const horizon=ry+.12*rx,sky=smooth(-.21,.32,horizon);
  const strip=1-smooth(.018,.17,Math.abs(horizon-.34-.08*rz));
  const gleam=1-smooth(.04,.21,Math.abs(rx+.54*ry-.52));
  const warm=Math.max(0,.33-key*key*2),sun=.084*Math.max(0,key);
  const cool=kick*(.103+.176*velvet),edge=.057*rim;
  let R=r*(.517+.08228*lift+.528*front+.186*bounce+sun)+.68*cool+edge;
  let G=g*(.556+.101882*lift+.46*front+.092*bounce+sun)+.842*cool+.909*edge;
  let B=b*(.658+.121*lift+.342*front+.047*bounce+sun)+cool+.73*edge;
  let shine=0,blue=0,colour=0,grain=1;
  const u=(((tag>>>8)&1023)-512)/144,v=((tag>>>18)-512)/144;
  if((tag&96)===96){
    // The software gallery keeps the same broad backlight and the same
    // separation between a dry coat and a wet cornea as the WebGL path.
    const roll=kick*velvet,fringe=.037*kick+.089*roll;
    const fur=kind===6||kind===7;
    const silk=fur?.038*soft+.043*roll+(kind===7?.031*hard:0):0;
    const k=kind===8?.063*soft+.038*hard+.015*strip:
      kind===9?.105*soft+.177*hard+.048*strip:kind===11?.075*soft+.08*hard+.02*strip:0;
    const white=kind===9?.56:kind===11?.39:.33;
    const diff=.873+.133*front+.055*lift;
    R=(R-.68*cool-edge)*diff;
    G=(G-.842*cool-.909*edge)*diff;
    B=(B-cool-.73*edge)*diff;
    colour=.76*(fringe+silk)+(1-white)*k+.079*bounce+.048*warm;
    blue=.24*(fringe+silk);shine=white*k;
    if(kind===10){
      const scatter=.19*smooth(.15,.86,fall)+.103*roll+.041*lift;
      grain=.84+.21*front;colour+=.168*bounce+.084*warm+.48*scatter;
      blue+=.52*scatter+.104*gleam;shine+=.07*soft+.229*hard+.211*hard*hard;
    }
    grain+=.042*Math.sin(17.3*u+9.7*v)*Math.sin(23.4*v-11.8*u);
  }else if(tag&64){
    const wrap=smooth(-.78,.86,key),through=1-smooth(.015,.68,Math.abs(key+.17));
    const lip=smooth(.48,.92,fall),back=kick*(.047+.154*velvet);
    R-=.68*cool+edge;G-=.842*cool+.909*edge;B-=cool+.73*edge;
    switch(kind){
      case 0:
        R=.833*R+r*(.178*through+.146*lip);
        G=.833*G+g*(.057*through+.039*lip);
        B=.833*B+b*(.031*through+.018*lip);
        colour=.102+.093*wrap+.018*lift+.56*back;
        shine=.055*soft+.026*hard;blue=.44*back;break;
      case 1:{
        const milk=.453+.059*lift+.068*bounce+.233*wrap;
        R=R*.643+r*.124*through+.104*lip;
        G=G*.643+g*.039*through+.039*lip;
        B=B*.643+b*.012*through+.007*lip;
        colour=milk*.357+.076+.033*wrap+.56*back;
        const peach=Math.max(0,Math.min(1,(r-g)*2.75));
        shine=(.081*soft+.041*hard+.024*gleam)*(.96-.64*peach);
        colour+=(.043*front+.067*velvet)*(1-.653*peach);
        blue=.44*back+.025*kick;break;
      }
      case 2:
        grain=.901+.094*front+.029*Math.sin(20*u+13*v)*Math.sin(32*v-15*u);
        colour=.064*bounce+.052*warm+.049*soft+.56*back;
        blue=.44*back+.027*velvet+.013*soft;break;
      case 3:{
        const gloss=.12*soft+.075*hard+.073*velvet+.036*strip;
        grain=.876+.118*front+.048*lift;
        colour=.46*gloss+.56*back+.073*bounce;shine=.54*gloss;blue=.44*back;break;
      }
      case 4:{
        const h=smooth(.251,.83,-horizon),panel=.702*(.65+.289*smooth(.006,.173,Math.abs(horizon+.086)));
        const a=.279*strip+.126*gleam+.174*rim,k=.237*soft+.631*hard;
        const wash=.344+.29*velvet,fill=.129*velvet+.061*lift;
        const brush=.898+.054*Math.sin(96*u+5*v)*Math.sin(37*u-3.1*v);
        R=.41*R+r*panel*(.328+.536*sky+.322*h)+(r+(1-r)*wash)*(brush*(.68*a+k)+fill*(1-.32*sky));
        G=.41*G+g*panel*(.222+.718*sky+.207*h)+(g+(1-g)*wash)*(brush*(.842*a+.928*k)+fill*(.928-.086*sky));
        B=.41*B+b*panel*(.194+.889*sky+.098*h)+(b+(1-b)*wash)*(brush*(a+.802*k)+fill*(.802+.198*sky));
        blue=.047*kick*lip;break;
      }
      case 5:
        grain=.932+.053*front+.061*Math.sin(u*59+2.6*Math.sin(8*v-13*u)+.83*Math.sin(17*v+8*u));
        colour=.56*back;blue=.44*back;shine=.062*soft;break;
      case 9:
        grain=.591;colour=.38;shine=.044*soft+.381*hard*hard;blue=.042*strip+.065*velvet;break;
      case 10:{
        const satin=.103*soft+.158*hard+.079*strip+.064*gleam+.154*velvet;
        grain=.80+.114*front+.052*smooth(-.3,.55,horizon);
        colour=.053*bounce+.56*back;shine=satin*(1-.64*sky);
        blue=.44*back+.64*sky*satin;break;
      }
      case 16:{
        const lock=Math.sin(33*u+5*Math.sin(8*v));
        const silk=1-smooth(.046,.335,Math.abs(horizon+.042*lock-.38));
        const roll=.116*silk*front+.14*soft;
        grain=.898+.094*front+.058*lock;
        colour=.56*back+.61*roll;blue=.44*back+.39*roll;shine=.026*hard;break;
      }
      default:
        grain=.27;colour=.73;shine=.03*soft+.044*hard;blue=.017*velvet;
    }
  }else switch(kind){
    case 1:
      R+=r*.129*warm;G+=g*.054*warm;B+=b*.018*warm;
      colour=.046;shine=.056*soft+.021*hard;break;
    case 2:blue=velvet*.087+.027*soft;break;
    case 3:shine=.131*soft+.076*hard+.03*rim;break;
    case 4:{
      const low=smooth(.33,.83,-horizon),s=.278*strip+.103*gleam+.128*rim,t=.182*soft+.673*hard;
      R=R*.409+r*(.317+.606*sky+.457*low)*.681+(r*.48+.52)*(.68*s+t);
      G=G*.409+g*(.279+.781*sky+.238*low)*.681+(g*.48+.52)*(.842*s+.909*t);
      B=B*.409+b*(.314+.926*sky+.085*low)*.681+(b*.48+.52)*(s+.73*t);
      break;
    }
    case 5:{
      const wave=u*67+2.4*Math.sin(v*8+u*9)+.71*Math.sin(u*23+v*16);
      grain+=.046*Math.sin(wave)+.016*Math.sin(3*wave);
      shine=.061*soft;break;
    }
    case 6:case 7:case 16:{
      const a=.181*velvet+.089*soft+(kind===7?.09*hard:0);
      colour=.57*a;blue=.43*a+(kind===16?.125*soft:0);
      grain+=.023*Math.sin(36*u+7*v);break;
    }
    case 8:case 9:case 10:
      if(kind===10)colour=.32*bounce+.098*gleam-.18*sky;
      blue=(kind===9?.161:kind===10?.135:.066)*strip+.085*velvet;
      shine=.081*soft+.391*hard+.449*hard*hard*hard;break;
    case 11:shine=.067*soft+.157*hard;blue=.044*strip;break;
    case 13:colour=.123*bounce+.103*warm;shine=.077*soft+.087*hard;break;
    case 14:colour=.073;shine=.018*soft;break;
    default: {
      // The CPU gallery samples broad colour breaks at vertices. Thin
      // mortar and grain detail fade sooner here than in the WebGL view.
      const wash=Math.sin(13.7*u+8.3*v)*Math.sin(16.3*v-5.1*u);
      switch(kind) {
        case 17:grain+=.038+.028*wash;shine=.034*soft;break;
        case 18:{
          const cloud=smooth(-.38,.68,horizon+.17*wash+.3*Math.sin(4.2*v));
          grain=.72+.24*cloud;
          blue=.178*cloud+.127*velvet+.124*strip+.084*gleam;
          shine=.106*soft+.466*hard;break;
        }
        case 19:grain+=.038*wash+.057*Math.sin(55*u);shine=.087*soft+.072*hard;break;
        case 20:grain=.945+.029*wash;blue=.047*sky+.056*strip;shine=.121*soft+.203*hard;break;
        case 21:grain+=.056*wash;shine=.042*soft;break;
        case 22:case 23:{
          const f=u*49+2.7*Math.sin(6*v+u*7)+.85*wash;
          grain+=.054*wash+(kind===22?.06:.095)*Math.sin(f);
          shine=(kind===22?.071:.024)*soft;break;
        }
        case 24:grain+=.055*wash;colour=.137*bounce+.082*warm+.044*velvet;shine=.057*soft+.033*hard;break;
        case 25:grain+=.058*wash+.029*Math.sin(44*v+13*u+1.65*wash);blue=.053*soft+.079*hard;break;
        case 26:{
          grain=.849+.13*sky+.057*wash;
          const k=.197*strip+.212*soft+.484*hard;
          shine=.58*k;colour=.42*k;blue=.081*velvet;break;
        }
        case 27:grain+=.04*Math.sin(89*u)*Math.sin(99*v)+.034*wash;shine=.053*soft;break;
        case 28:grain=.953+.106*wash;break;
        case 29:grain+=.031*wash;blue=.102*strip+.074*velvet;shine=.106*soft+.308*hard;break;
        case 30:grain=.934+.08*wash;blue=.16*sky+.12*strip+.086*velvet;shine=.21*soft+.37*hard;break;
      }
    }
  }
  if((tag&255)===42){
    R=Math.max(R,r*1.23+.13);G=Math.max(G,g*1.056+.045);B=Math.max(B,b*.784);
  }
  const line=.233*rim+.182*(1-smooth(.035,.24,1-fall)),cover=255*(1-line);
  out[3]=line*28.31+pearl(R*grain+r*colour+shine+.68*blue,.162)*cover;
  out[4]=line*19.12+pearl(G*grain+g*colour+.909*shine+.842*blue,.151)*cover;
  out[5]=line*43.1+pearl(B*grain+b*colour+.73*shine+blue,.139)*cover;
}
