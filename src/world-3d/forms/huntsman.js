import {shade,sides,pearl,gold} from '../creatures/shapes.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {plate} from '../creatures/contour.js';

// Radial displacement of feet, knee rise, forward reach, leading foot
// lift and switch of the scorpion's sting. Measured from the thorax.
const strides={
  young:[-.071,-.048,-.023,0,-.089],
  wild:[.021,.071,.031,.097,.156],
  feral:[.076,-.023,.143,.173,-.174],
  elder:[-.021,.041,-.048,.064,.039],
  dire:[.034,.114,.071,.291,.217],
  ancient:[.092,.066,.074,.038,-.287],
  mythic:[.061,.141,.141,.046,.061],
  primordial:[.049,-.031,-.027,.13,-.131],
  eternal:[-.035,.166,.077,.314,.071],
  celestial:[.106,.061,.1,.053,-.181],
  divine:[.071,.124,.059,.201,.17],
};
// Tarantulas balance on the rear six feet in a warning pose. Keep the
// spread and height of the forelegs independent of the abdomen.
const threat={
  wildform_wild_tarantula:    [.102,-.088,.083,.257, .024],
  wildform_tarantula:         [.035,.128,-.052,.108,-.103],
  wild_tarantula:             [.146,.011,.116,.157, .031],
  wildform_elder_tarantula:   [.143,-.081,.057,.056, .09],
  wildform_divine_tarantula:  [-.037,.064,.178,.339,-.047],
  wildform_dire_tarantula:    [.166,-.137,.152,.029, .093],
  wildform_eternal_tarantula: [.234,-.168,.002,.211, .028],
  elder_tarantula:            [-.042,.046,.014,.176,-.049],
  dire_tarantula:             [.011,.084,.105,.334, .028],
  eternal_tarantula:          [-.006,.017,-.022,.211,-.017],
  divine_tarantula:           [.097,.018,-.032,.074, .138],
};
export function footing(p,fuzz,scorp){
  const {stage,habitat}=p.form||{};
  const [span,knee,leg,lift,tail]=strides[stage]||[0,0,0,0,0];
  const pose=fuzz&&threat[p.form?.id];
  if(pose){
    const [width,h,l,up,open]=pose;
    return {span:span+width,knee:knee+h,leg:leg+l,lift:up,
      lead:habitat?-1:1,wide:1.194,open,tail};
  }
  return {span:span+(fuzz?-.034:scorp?.049:.023)+(habitat?.042:0),
    knee:knee+(fuzz?.003:scorp?-.047:.082)+(habitat?.048:0),
    leg:leg+(scorp?-.051:fuzz?-.019:.061),
    lift:lift+(fuzz?.021:.035),tail:tail+(habitat?.341:0),
    lead:habitat?-1:1,wide:fuzz?1.194:scorp?.932:1};
}

export function bristles(m,p,d,joint,j,c,k,fuzz){
  const {stage,habitat}=p.form||{};
  const [x,y,z]=joint;
  if(fuzz){
    const n=stage==='young'?3:stage==='primordial'?7:5;
    for(let i=0;i<n;i++){
      const u=i/(n-1),l=.039+.068*Math.sin(u*Math.PI);
      const a=z+(u-.5)*.078;
      vaneTip(m,[x-.011*d,y,a],[x+d*.047,y+l*.54,a+(u-.5)*.061],
        [x+d*l,y+l*.723,a+(u-.5)*.118],[.008,.011,.024],i%2?c:k,shade(c,.687));
    }
  }
  if(!habitat&&stage!=='feral'&&stage!=='primordial'&&stage!=='dire')return;
  const l=stage==='primordial'?.243:stage==='dire'?.18:habitat?.106:.079;
  const sweep=(j-1.5)*.065;
  m.sweep([[x-.026*d,y-.022,z,.032,c],[x+.018*d,y+.016,z,.045,k],
    [x+.071*d,y+l*.512,z+sweep*.491,.024,c],
    [x+d*(habitat?.139:.084),y+l,z+sweep,.001,k]],7,true);
}

// Raised peacock fans and gaster spines grow out of the living shell
// rather than fixed offsets, including in young and low detail forms.
export function gaster(m,p,skin,c,k,fuzz,scorp){
  const {stage,habitat,rays=3}=p.form||{};
  const web=stage==='mythic'||stage==='eternal'||stage==='divine';
  const flat=stage==='elder'||stage==='primordial',high=stage==='divine'||stage==='celestial';
  if(scorp){
    for(let i=0;i<5;i++){
      const z=-.422+i*.081;
      plate(m,skin,z,0,.056,1.237,i%2?c:k,.018+.017*(i%2));
    }
    return;
  }
  if(fuzz||flat)for(let i=0;i<4;i++)for(const d of sides){
    const z=-.441+.089*i;
    plate(m,skin,z,d*.427,.066,.593,i%2?k:c,flat?.054:.025);
  }
  if(stage==='young'&&!habitat)return;
  if(web||high){
    const n=high?10:8,h=stage==='eternal'?.629:high?.491:.378;
    for(const d of sides){
      const rows=[];
      for(let i=0;i<=n;i++){
        const u=i/n,a=u*(high?1.608:1.381);
        const [x,y,z]=skin(-.312,.052*d+a*.862*d);
        const r=h*(1-.169*(i%2));
        const end=[x+d*r*Math.sin(a),y+r*Math.cos(a),z-.139-.081*u];
        rows.push([[x,y-.014,z],end]);
        if(!(i%2)){
          m.sweep([[x,y,z,.023,c],[...end,.004,high?gold:k]],6);
          if(high){
            m.ellipsoid(...end,.034,.041,.027,gold,7,4);
            m.ellipsoid(end[0],end[1],end[2]+.019,.024,.032,.023,pearl,7,4);
          }
        }
      }
      if(!web)for(let i=0;i<rows.length;i++){
        const [base,end]=rows[i];
        rows[i][1]=base.map((a,j)=>a+(end[j]-a)*(i%2?.439:.901));
      }
      const surface=vane(m,rows,c,k,{vein:high?gold:shade(k,1.129),camber:.055});
      if(!m.coarse)for(let i=1;i<n;i+=2){
        const line=[];
        for(let j=0;j<=6;j++)line.push([...surface((i-1+j/3)/n,.633+.069*Math.sin(Math.PI*j/6),.006),.009,k]);
        m.sweep(line,5,true);
        const [x,y,z]=surface(i/n,.781,.007);
        m.ellipsoid(x,y,z,.028,.036,.012,shade(c,.498),7,4);
        m.ellipsoid(x,y,z+.01,.017,.022,.009,high?gold:k,7,4);
      }
    }
  }else if(!fuzz||habitat||flat){
    const n=Math.min(5,rays);
    for(const d of sides)for(let i=0;i<n;i++){
      const u=i/(n-1),z=-.428+u*.262,base=skin(z,d*(.708+.331*u));
      const [x,y]=base,spike=flat?.21:stage==='feral'?.263:habitat?.164:.119;
      const h=spike*(1-.475*u),side=(flat?.049:spike*.56)*d;
      m.sweep([[x*.876,y-.013,z,.052,c],[x,y,z,.047,k],
        [x+side*.611,y+h*.687,z-.051,.023,c],[x+side,y+h,z-.104,.001,k]],7,true);
    }
  }
}
