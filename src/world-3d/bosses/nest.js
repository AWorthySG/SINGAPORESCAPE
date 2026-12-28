import {joint,sides,shade,bead,rosette,blossom,leaf,cream,gleam,gold,brass,red,ice,slate,dark} from './forms.js';
import {scales} from './belly.js';
import {lotusNest} from './lotusNest.js';
import {sculpture,tau} from './finish.js';

// Most of the weight rests on a tight first coil. A second turn rises to
// meet the neck behind it. The leading coil glides forward on a strike.
function cushion(m,p,s,chip) {
  if(s.lotus)return lotusNest(m,p,chip);
  const {c,k,accent}=p;
  const r=s.wire?.086:s.hydra?.137:.127;
  const rows=[],n=m.coarse?36:56;
  for(let j=0;j<=n;j++){
    const f=j/n,a=tau*(.263+f*1.972);
    const d=.398-.187*f*f;
    const x=Math.sin(a)*d,z=Math.cos(a)*d*.851;
    const y=r+.244*f*f+.024*Math.sin(a+.765);
    const patch=chip&&j>n*.62&&j<n*.74;
    const tone=s.krait||s.chilli?(Math.floor(f*21)%2?c:k):s.jade&&j%3===0?0x298644:c;
    const size=r*(1+.065*Math.cos(a*2+.931))*Math.min(1,.011+f*12.11,.009+(1-f)*9.418);
    rows.push([x,y,z,size*(patch?.719:1),patch?shade(c,.61):tone]);
    if(m.coarse||j%2||f<.071||f>.915||patch)continue;
    if(!s.rock&&f<.686)m.group(x,y,z,a,()=>scales(m,size,tone,s.lotus&&j%6===0,s.lotus));
    if(s.krait)continue;
    m.group(x,y,z,a,()=>{
      if(s.rock) {
        m.ellipsoid(0,.078,.049,.118,.098,.107,j%4===0?k:c,7,4);
        if(!(j%8))rosette(m,-.016,.151,.042,.129,0x94ba25,6,.118);
        for(let i=0;i<4;i++)bead(m,.045-.021*i,.151+.007*(i%2),.071,.009,slate);
      }else if(s.jade){
        m.curve([[-.071,.01,.119,.004,cream],[-.043,.037,.123,.012,gold],[.036,.033,.121,.013,gold],
          [.074,.001,.119,.006,gold]],6);
        m.curve([[-.047,.028,.121,.014,gold],[-.032,-.021,.123,.009,gold],
          [.024,-.047,.113,.002,gleam]],6);
        bead(m,-.023,.071,.107,.014,gold);
      }else if(s.wire){
        m.curve([[-.049,.072,.011,.005,ice],[-.013,.069,.039,.009,ice],[.056,.076,.046,.001,ice]],5);
      }else if(s.chilli){
        m.ellipsoid(0,.063,.103,.058,.062,.023,j%4?0xe03a26:0xfe9345,9,6);
      }else if(!s.lotus){
        const hue=s.hydra?(j%4===0?k:0x803978):k;
        m.group(0,.071,.073,0,()=>{
          m.ellipsoid(0,0,0,.071,.032,.073,hue,8,5);
          m.ellipsoid(-.018,.021,-.019,.031,.012,.027,s.lotus?0xcaf453:shade(hue,1.264),6,4);
        },1,.737);
      }
    });
  }
  m.sweep(rows,m.coarse?8:15);
  m.ellipsoid(0,.096,-.023,.476,.082,.396,s.rock?slate:s.lotus?0xf7e987:c,14,7);
  m.ellipsoid(0,.194,-.05,.322,.161,.295,c,13,7);
  if(s.moon||s.jade||s.lotus){
    for(const d of sides) {
      rosette(m,d*.316,.067,.109,.263,s.jade?0x318c45:0x4c9529,6,.103);
      if(s.moon)blossom(m,d*.359,.194,.266,.102,0xf5abdd,gleam);
    }
  }
  if(s.rock){
    for(let i=0;i<13;i++) {
      const a=i*2.417;
      m.group(Math.sin(a)*.407,.069,Math.cos(a)*.366,a,()=>{
        m.ellipsoid(0,.029,0,.143,.111,.126,i%2?k:c,8,4);
        if(i%3!==2){
          rosette(m,.031,.101,.073,.141,0x859931,6,.17);
          m.ellipsoid(-.051,.117,.083,.069,.033,.057,0x9eba1b,8,5);
        }
      });
    }
    // Discarded quarry pick leaning against the outer stones.
    m.rod(-.384,.076,.356,-.19,.387,.451,.026,brass,8);
    m.curve([[-.334,.439,.443,.004,cream],[-.237,.42,.448,.029,0x7593a4],
      [-.183,.387,.451,.031,slate],[-.083,.291,.465,.007,cream]],8);
    m.frustum(-.182,.387,.451,.049,.051,.065,gold,9);
  }
  if(s.chilli){
    for(const d of sides){
      leaf(m,.301*d,.213,.076,1.984*d,.303,0x689e22,.421);
      leaf(m,.284*d,.219,.07,1.121*d,.246,0x8ab523,.881);
      for(let j=0;j<5;j++)bead(m,d*(.334+.067*Math.sin(1.965*j)),.291+.053*Math.cos(2.191*j),.169+.016*j,.042,j%2===0?red:0xc92b1a);
    }
  }
}
function tail(m,p,s,broken) {
  const {c,k,beat,step}=p;
  if(s.jade){
    const curl=[[.211,.182,-.059,.129,c],[.382,.343,-.149,.091,c],[.539,.484,-.191,.069,c]];
    for(let i=0;i<=18;i++){
      const r=.184-.0088*i,a=i*.392+.338*p.beat;
      curl.push([.445+Math.cos(a)*r,.646+Math.sin(a)*r,-.149+.007*i,.064-.00339*i,i%4===0?gold:c]);
    }
    m.curve(curl,8);
    return;
  }
  const end=s.wire?.666:.492;
  const sway=.061*beat+.052*step;
  const nodes=[[.328,.126,.028,.094,c],[.372,.169,-.214,.089,c],
    [.471,.263,-.298,.066,s.krait?k:c],[.449,.38+sway*.21,-.221,.062,c]];
  if(!broken){
    nodes.push([.422+sway,.436,-.119,.052,s.krait?k:c],[.44+sway,end,-.108,s.wire?.042:.032,c]);
    if(!s.wire)nodes.push([.417+sway,end+.056,-.05,.021,c],[.369+sway,end+.068,-.021,.006,c]);
  }
  m.curve(nodes,10);
  if(!s.wire||broken){
    const [x,y,z,r,tone]=nodes[nodes.length-1];
    m.ellipsoid(x,y,z,r,r*.741,r,tone,8,5);
  }
  if(s.wire&&!broken){
    m.group(.44+sway,end,-.108,.114,()=>{
      m.frustum(0,.054,0,.063,.091,.114,brass,9);
      m.frustum(0,.101,0,.096,.089,.071,gold,10);
      m.frustum(0,.147,0,.094,.092,.023,gleam,10);
      for(const d of sides)m.box(d*.04,.207,0,.027,.123,.037,dark);
    },1,.124,-.377-.21*beat);
  }
}
export function nest(m,p,s){
  const scales=s.moon?1:0;
  joint(m,p,scales,-.186,.224,.312,.223,hurt=>{
    m.group(0,.019*Math.abs(p.step),.041*p.drive,0,()=>{
      sculpture(m,p.key+'/base/'+p.c+'/'+hurt,q=>cushion(q,p,s,hurt));
    });
  });
  if(s.wire||s.lotus||s.rock)joint(m,p,2,.435,s.wire?.649:.341,-.137,.145,chip=>tail(m,p,s,chip));
  else if(!s.moon&&!s.hydra)tail(m,p,s,false);
}
