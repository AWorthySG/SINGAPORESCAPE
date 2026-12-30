// Strut roots share the existing footfall, including the Bellroot slam.
// Grow the ridge off the top of the moving root, forking into the ground.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {blade} from '../creatures/foliage.js';
import {shade,cream,brass} from './forms.js';

function bracket(m,x,y,z,a,s,colour){
  m.group(x,y,z,a,()=>{
    m.lathe([[-.016,0,0,brass],[-.006,.039,.037,0x874126],
      [.006,.069,.057,cream,.023],[.014,.072,.054,colour,.021],
      [.031,.053,.039,0xad4212,.013],[.039,0,0,0x7e3018]],9,true,true);
  },s,-.138);
}

function moss(m,x,y,z,a,s){
  m.group(x,y,z,a,()=>{
    surface(m,finish.leaf,()=>{
      for(const i of [-1,0,1]){
        m.group(0,.003,0,.819*i,()=>{
          blade(m,i?.116:.148,.034,i?.263:-.186,i===1?0x4b842b:0x82b52f,i*.019);
        },1,-.09-.217*Math.abs(i));
      }
    });
  },s);
}

export function buttress(m,s,c,a,i,x,z,land,h){
  const u=Math.cos(a),v=-Math.sin(a),lean=.038*Math.cos(4.862*i);
  const lift=h-.061,reach=1.111+.131*Math.sin(5.173*i);
  const paler=shade(c,1.35),umber=shade(c,.537);
  const arch=i%3===1?.03:0;
  const path=[
    [x*.36,.484,z*.321,.093,umber],
    [x*.381+lean*u,.328,z*.431+lean*v,.116,c],
    [x*.596,.211+arch,z*.559,.094,shade(c,1.077)],
    [x*.826-lean*u,h+.039,land*.783-lean*v,.069,c],
    [x,h,land,.049,shade(c,.836)],
    [x*reach+.023*u,.031+lift,land*reach+.023*v,.023,umber],
    [x*(reach+.111)+.079*u,.013+lift,land*(reach+.111)+.079*v,.002,umber]
  ];
  surface(m,finish.bark,()=>{
    m.curve(path,9);
    if(m.coarse===2)return;
    // Split the long faces with tapered streaks. Lift the ridges between
    // two knuckles where the trunk turns to follow the ground.
    const count=m.coarse?1:3;
    for(let j=0;j<count;j++){
      const ridge=path.map(([X,Y,Z,r],k)=>{
        const t=k/6,phi=1.61*Math.sin(t*1.92);
        const scatter=.118*Math.sin(k*2.301+j+i);
        const side=(m.coarse?0:j-1)*.654+scatter;
        const dy=Math.sin(phi)*Math.sqrt(1-side*side);
        const dx=Math.cos(phi)*Math.sqrt(1-side*side);
        return [X+r*(side*u-dx*v),Y+r*dy,Z+r*(side*v+dx*u),
          (j===1?.012:.007)*Math.sin(3.12*t)+.001,j===1||m.coarse?paler:umber];
      });
      m.curve(ridge,4);
    }
    if(i%2||s.fig)m.sweep([[x*.39,.242,z*.46,.039,umber],
      [x*.78+.081*u,h+.119,land*.743+.081*v,.039,c],
      [x*.77+.1*u,h+.032,land*.849+.1*v,.027,paler],
      [x+.151*u,h-.021,land+.151*v,.019,c],
      [x*1.072+.192*u,h-.033,land*1.12+.192*v,.002,umber]],7,true);
  });
  if(!m.coarse&&i%3===1){
    const X=x*.623-.067*v,Y=h+.185,Z=land*.55+.058*u;
    if(s.tembusu||s.banyan){
      bracket(m,X,Y,Z,a,1,0xff8f26);
      bracket(m,X+.061*u,Y-.039,Z+.047*v,a+.161,.732,0xf2bc43);
    }else if(!s.bell)moss(m,X,Y-.076,Z,a,.932);
  }
}

// A shelf of epiphytic leaves grows on the upper arm. Green tendrils
// wrap around the elbow and finish on top of the wrist.
export function knuckle(m,s,c,d,h,x,y,z){
  if(m.coarse===2)return;
  const knot=[.317*d,h-.164,.02];
  const cord=s.fig||s.banyan?0x789431:0x5b831f;
  const coil=t=>{
    const a=t*6.7+.191;
    const r=.083-.022*t;
    return [knot[0]+t*(x-knot[0]),knot[1]+(y-knot[1])*t+.041*Math.sin(Math.PI*t)+r*Math.sin(a),
      knot[2]+(z-knot[2])*t+r*Math.cos(a)];
  };
  piping(m,coil,13,t=>.014-.008*t,cord,5);
  if(m.coarse)return;
  moss(m,knot[0],knot[1]+.061,knot[2],d*1.241,1.137);
  if(!s.pink){
    m.sweep([[.159*d,h-.161,.053,.011,c],[.282*d,h-.119,.061,.019,shade(c,1.276)],
      [.334*d,h-.143,.089,.013,c],[x*.816,y+.038,z*.762+.079,.009,shade(c,1.224)],
      [x,y-.023,z+.049,.002,c]],6,true);
  }
}

// A radial canopy seen through the top of the Supertree. The ribs
// meet at the lantern, leaving the upper tier open from street level.
export function daylight(m){
  for(let j=0;j<12;j++){
    m.group(0,.254,0,j*Math.PI/6,()=>{
      const petal=(u,v)=>{
        const x=u*2-1;
        const spread=.073*Math.sin(3.14*v)*(.65+.7*v);
        const y=.037*v+.092*v*v+.032*Math.sin(3.154*u)*Math.sin(v*3.145);
        return [spread*x,y,.034+.293*v];
      };
      sheet(m,petal,4,6,(u,v)=>v<.28?0x824880:u===.5?0xade0ee:j%2?0x615899:0x985ba3);
      if(!m.coarse)piping(m,t=>petal(.5,t),7,.005,0x8ef6ff,5);
    });
  }
  m.lathe([[.239,.077,.077,0x593674],[.282,.1,.1,0xab6b98],[.29,.102,.102,0xffca46],
    [.295,.069,.069,0x822b86],[.366,.036,.036,0x49dfed],[.388,0,0,cream]],12,true,true);
}
