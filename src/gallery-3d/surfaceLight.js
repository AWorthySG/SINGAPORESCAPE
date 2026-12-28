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
    grain+=.042*Math.sin(17.3*u+9.7*v)*Math.sin(23.4*v-11.8*u);
  }else if(tag&64){
    if(kind===1){
      const wrap=1-smooth(.015,.64,Math.abs(key+.17));
      const side=-.836*rx+.542*ry+.081*rz,roll=velvet*(1-.56*bounce);
      R=R*.818+r*(.173+.192*wrap)+.302*roll;
      G=G*.818+g*(.173+.112*wrap)+.128*roll;
      B=B*.818+b*(.173+.057*wrap)+.033*roll;
      shine=.111*soft+.244*hard*hard+.13*smooth(.945,.997,side)+
        .294*smooth(.981,.999,side)+.177*smooth(.96,.999,spec);
      blue=.044*strip+.08*velvet+.141*smooth(.958,.997,.911*rx+.402*ry+.09*rz);
    }else{
      R=.48*R+.52*r;G=.48*G+.52*g;B=.48*B+.52*b;
      shine=.084*soft+.311*hard*hard;blue=.046*velvet+.032*strip;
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
  const line=.233*rim+.182*(1-smooth(.035,.24,1-fall)),cover=255*(1-line);
  out[3]=line*28.31+pearl(R*grain+r*colour+shine+.68*blue,.162)*cover;
  out[4]=line*19.12+pearl(G*grain+g*colour+.909*shine+.842*blue,.151)*cover;
  out[5]=line*43.1+pearl(B*grain+b*colour+.73*shine+blue,.139)*cover;
}
