// Shell growth stays in the plate coordinate system so swimmers keep
// their sea fans and snails even when the front carapace pitches down.
import {finish,illuminated,surface} from '../../preview-3d/surfaces.js';
import {sides,pearl,gold} from '../creatures/shapes.js';
import {undyed} from '../paint/palette.js';
import {vane,vaneTip} from '../creatures/vanes.js';

const red=0xbd3430,white=0xfcebca,oil=0x24384f,ochre=0xaf562d,orange=0xf27942;
export function breakwaterLight(m){
  // Half a watchtower and its stone steps are fused into the rubble.
  undyed(m,()=>m.group(.035,.63,-.057,-.277,()=>{
    surface(m,finish.masonry,()=>{
      m.lathe([[-.089,.193,.164,oil],[-.008,.182,.162,0x566577],[.037,.145,.144,oil],
        [.039,.144,.144,white],[.139,.126,.126,white],[.14,.126,.126,red],[.235,.107,.107,red],
        [.236,.107,.107,white],[.289,.102,.102,white]],10);
      for(const d of sides)m.group(0,.093,.003,d*1.244,()=>{
        m.ellipsoid(0,0,.133,.026,.036,.012,oil,8,5);
      });
      if(!m.coarse)for(let j=0;j<5;j++){
        m.group(0,-.023*j,0,.34*j-.822,()=>m.frustum(0,.014,.167,.063,.062,.036,0x697480,6));
      }
    });
    surface(m,finish.zinc,()=>{
      m.lathe([[.271,.097,.097,oil],[.296,.168,.168,oil],[.319,.167,.167,red],
        [.333,.139,.139,oil],[.335,0,0,oil]],12);
      m.lathe([[.448,.107,.107,oil],[.458,.147,.147,oil],[.487,.134,.134,red],
        [.547,.029,.029,red],[.581,.017,.017,gold],[.603,0,0,gold]],10);
      for(let j=0;j<6;j++){
        const x=.096*Math.cos(1.047*j),z=.096*Math.sin(1.047*j);
        m.rod(x,.332,z,x,.464,z,.011,oil,5);
      }
    });
    surface(m,illuminated.lamp,()=>m.frustum(0,.394,0,.096,.092,.139,0xffd352,12));
  },1.028,0,-.102));
}

export function fanCoral(m,at){
  // The larger antlers catch the light above the vertebral plates.
  undyed(m,()=>surface(m,finish.mineral,()=>{
    for(const d of sides){
      const [x,y,z]=at(.308*d,-.319,-.033);
      m.group(x,y,z,-.344*d,()=>{
        m.curve([[0,0,0,.084,0x8d332e],[.036*d,.113,-.044,.059,red],
          [.135*d,.245,-.081,.047,orange],[.126*d,.371,-.082,.038,0xff9664],
          [.188*d,.451,-.096,.018,white]],8);
        for(const [u,h,v,s] of [[.037,.114,-.048,1],[.126,.239,-.079,-1],[.126,.295,-.082,1]]){
          const a=d*s,w=s>0?.149:.088;
          m.curve([[u*d,h,v,.037,red],[u*d+a*w,h+.047,v-.003,.035,orange],
            [u*d+a*w*1.076,h+.128,v+.026,.023,0xffad68],[u*d+a*w*1.211,h+.171,v,.011,white]],7);
        }
        for(let j=0;j<3;j++){
          m.group(d*(.073*j-.065),.036,.117+.024*j,.371*j,()=>{
            m.lathe([[0,.053,.047,ochre],[.113,.048,.042,orange],[.182,.071,.063,gold],
              [.183,.044,.041,white],[.117,0,0,red]],8);
          },.76+.178*j,.037*j,-.285*d*j);
        }
      },d===1?.871:1.01);
    }
  }));
}

// A serrated spur along each side of the dire shield. A lower, unbroken
// crescent on the common form supports a colony of dark blue mussels.
export function genalSpines(m,skin,d,dire,c,k){
  const a=skin(.159,1.331*d).slice(0,3);
  const b=skin(-.083,1.69*d).slice(0,3);
  const w=dire?.731:.557,h=dire?.313:.164;
  const at=vane(m,[[a,[a[0]*.65,a[1]+.013,a[2]]],
    [[.518*d,h*.726,-.084],[.267*d,.145,-.018]],
    [[.551*d,h*.667,-.176],b],
    [[w*.861*d,h*.843,-.334],[.361*d,.097,-.273]],
    [[w*d,h,-.543],[w*.996*d,h-.004,-.54]]],
    dire?0x8c4924:c,k,{axis:[0,1,0],vein:gold,camber:.048});
  m.sweep([0,.32,.59,.8,.991].map(u=>[...at(u,.135),.043*(1-u)+.003,u<.799?k:pearl]),7,true);
  if(dire){
    for(let i=0;i<3;i++){
      const [x,y,z]=at(.245+.178*i,.183);
      vaneTip(m,[x,y,z],[x+.064*d,y+.049,z-.078],[x+.144*d,y+.117,z-.145],
        [.008,.021,.061],k,c,[0,1,0]);
    }
  }else{
    undyed(m,()=>surface(m,finish.wet,()=>{
      for(let i=0;i<4;i++){
        const [x,y,z]=skin(-.135+.092*i,d*(.575+.231*(i%2)));
        m.group(x,y-.009,z,d*.418,()=>{
          m.lathe([[0,.019,.021,ochre],[.069,.047,.043,oil,-.024],
            [.138,.066,.044,0x225574,-.058],[.172,.059,.038,0x337688,-.075],
            [.201,.03,.024,0x7f9c99,-.083],[.21,0,0,white,-.086]],8,true,true);
          if(!m.coarse)m.curve([[0,.011,0,.007,oil],[.023,.093,.015,.007,0x719baf],
            [.021,.181,-.046,.005,0x87bcc2],[0,.209,-.079,.003,pearl]],5);
        },i===1||i===2?1.128:.883,-.019*i,-d*(.078+.153*(i%2)));
      }
    }));
  }
}
