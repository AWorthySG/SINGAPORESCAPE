import {shade,sides,dark,iris} from './shapes.js';
import {contour,marking,rosette} from './contour.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

// A broad femur, a narrow knee, a tapering tibia and a planted hooked toe.
// The eight legs alternate in two sets of four when the animal runs.
export function jointedLeg(m,d,root,knee,heel,toe,c,r,band,tufts=false){
  const low=shade(c,.64),top=shade(c,1.118),n=m.coarse?5:8;
  const at=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  m.sweep([[...root,.741*r,low],[...at(root,knee,.264),r,c],
    [...at(root,knee,.563),r*1.068,top],[...at(root,knee,.837),r*.81,band],
    [...knee,r*.704,low],[...at(knee,heel,.157),r*.907,band],
    [...at(knee,heel,.492),r*.829,c],[...at(knee,heel,.806),r*.579,low],
    [...heel,r*.426,low],[...at(heel,toe,.257),r*.461,band],
    [...at(heel,toe,.827),r*.339,low],[...toe,.223*r,dark],
    [toe[0]-.026*d,toe[1]-.009,toe[2]+.014,.001,dark]],n,true);
  if(!m.coarse&&tufts)for(let j=0;j<5;j++){
    const [x,y,z]=at(knee,heel,.116+.16*j);
    m.sweep([[x+r*.449*d,y,z,.009,c],[x+r*.775*d,y+.011,z-.022,.011,band],
      [x+r*1.496*d,y+.024,z-.049,.0004,top]],4,true);
  }
}

export function spiderFace(m,c,trim,angry,large=false,scorpion=false){
  const h=large?.176:.141;
  const shell=contour(m,[[-.24,0,.012,.012],[-.152,.137,-.079,h*.686],
    [-.073,.191,-.101,h*.931],[.023,.199,-.131,h],[.108,.184,-.124,h*.856],
    [.176,.137,-.092,h*.548],[.216,.083,-.069,.042],[.235,0,-.029,-.029]],
    c,{n:16,back:trim,belly:shade(c,.713)});
  for(const d of sides){
    const r=large?.049:.04;
    if(!scorpion){
      const shadeLine=large?0xffd49f:shade(c,.584);
      marking(m,shell,[[-.158,d*.681,.004],[-.073,d*.397,.018],
        [.061,d*.422,.019],[.14,d*.29,.003]],shadeLine);
      if(!m.coarse)for(let i=0;i<4;i++){
        const [x,y,z]=shell(.112-i*.05,d*(1.319+.097*i));
        m.sweep([[x*.936,y,z,.014,c],[x*1.038,y+.011,z-.009,.012,trim],
          [x+d*(i*.003+.027),y+.031,z-.036,.001,shadeLine]],4,true);
      }
    }
    m.group(.083*d,.022,.196,d*.513,()=>{
      m.ellipsoid(0,0,-.008,r*1.337,r*1.278,r*.61,shade(c,.477),9,6);
      iris(m,0,0,.008,r,0x9f582e,0xfff4ed,.856);
      if(angry)m.curve([[-.041*d,.006,.014,.003,dark],[0,.038,.016,.01,dark],
        [.063*d,.053,-.022,.002,dark]],6);
    });
    for(let j=0;j<(scorpion?1:3);j++){
      const [x,y,z]=shell(.141-.059*j,d*(.679+j*.21));
      m.group(x,y,z,.91*d,()=>iris(m,0,0,0,.014,0x432138));
    }
    rosette(m,shell,.153,d*1.828,.019,.136,0xfb927f);
    const ember=shade(c,.653);
    m.curve([[.082*d,-.044,.132,.041,c],[.086*d,-.081,.208,.037,ember],
      [.057*d,-.093,.239,.022,trim],[.049*d,-.126,.244,.015,large?0xffebc2:0xffbc77],
      [.028*d,large?-.167:-.136,.219,.001,dark]],7);
    if(!m.coarse)m.curve([[.119*d,-.05,.107,.023,c],[.16*d,-.073,.18,.026,c],
      [.143*d,-.119,.22,.017,trim],[.113*d,-.126,.232,.005,dark]],6);
  }
}

export function abdomen(m,c,k,spider,fuzz){
  const r=spider?fuzz?1.132:.912:.796;
  const body=contour(m,[[-.538,0,.038,.038],[-.479,.13*r,-.061,.149],
    [-.367,.212*r,-.104,.229*r],[-.251,.232*r,-.123,.24*r],
    [-.163,.212*r,-.116,.212*r],[-.08,.164*r,-.096,.137],
    [.003,.102*r,-.083,.086],[.099,0,.012,.012]],
    c,{back:shade(c,.889),n:18});
  for(let i=0;i<5;i++){
    const z=-.436+.074*i,ink=i%2?k:shade(k,.884);
    for(const d of sides){
      marking(m,body,[[z,0,.008],[z-.018,.694*d,.019],
        [z-(spider?.041:.017),1.252*d,.011],[z-.02,1.767*d,.001]],ink);
      if(spider&&!fuzz&&i<4){
        const border=shade(c,.61);
        marking(m,body,[[z+.021,0,.009],[z+.008,.713*d,.02],[z-.017,1.289*d,.004]],border);
        if(i%2===1)rosette(m,body,z+.032,1.461*d,.019,.141,0xffe49e,border);
      }
      if(!m.coarse&&fuzz)for(let j=0;j<5;j++){
        const [x,y,b]=body(z,d*(j+.26*(i%2))*.372);
        m.sweep([[x,y,b,.011,c],[x*1.06,y*1.053,b-.023,.012,ink],
          [x*1.07,y*1.082,b-.05,.0001,k]],4,true);
      }
    }
  }
  return body;
}
export function sting(m,path,c,k,size=1,broken=false){
  const root=shade(c,.464);
  surface(m,finish.horn,()=>{
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const knot=(u,r,col)=>[...a.map((v,j)=>v*(1-u)+b[j]*u),r*size,col];
      m.sweep([knot(-.109,.043,root),knot(.054,.052,root),knot(.119,.069,c),
        knot(.372,.077,k),knot(.689,.076,c),knot(.796,.073,shade(c,.801)),
        knot(.879,.071,k),knot(.935,.057,root),knot(1.079,.04,root)],m.coarse?6:10,true);
    }
    const [x,y,z]=path.at(-1);
    if(broken){
      m.ellipsoid(x,y,z,.06,.043,.055,root,9,5);
      return;
    }
    // A swollen venom sac narrows abruptly into a dark, recurved barb.
    m.group(x,y,z,0,()=>{
      m.sweep([[0,.026,-.035,.037,root],[0,.009,.012,.061,c],
        [0,-.026,.063,.077,k],[0,-.078,.101,.069,c],
        [0,-.112,.118,.041,root],[0,-.132,.122,.027,root],
        [0,-.173,.116,.019,0x582c31],[0,-.211,.096,.011,dark],[0,-.247,.046,.001,dark]],10,true);
      if(!m.coarse)for(const d of sides)m.curve([[.014*d,.008,.072,.006,k],
        [.033*d,-.024,.119,.011,k],[.017*d,-.078,.163,.007,c],[0,-.119,.15,.002,root]],6);
    },size);
  });
}
