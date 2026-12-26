import { arm, athlete, foot, goalie, boots } from './athlete.js';
import { rigid, pearl, ink, sides } from '../../preview-3d/models/figure.js';

// A stitched ball. Truncate each icosahedron edge, then fan triangles
// around the 12 pentagonal and 20 hexagonal panels. Seams spin with it.
function panels(m) {
  const v=[],g=(1+Math.sqrt(5))/2;
  for(const a of sides)for(const b of sides)v.push([0,a,b*g],[a,b*g,0],[b*g,0,a]);
  const unit=p=>{const len=Math.hypot(...p);return p.map(x=>x/len);};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const near=(a,b)=>dot(a,b)>1.61&&a!==b;
  const cut=(a,b)=>unit(a.map((x,i)=>x*2+b[i]));
  function panel(n,ring,c) {
    const p=unit(n),x=unit(cross(p,Math.abs(p[0])<.82?[1,0,0]:[0,1,0])),y=cross(p,x);
    const angle=a=>Math.atan2(dot(a,y),dot(a,x));
    const inside=a=>a.map((k,i)=>k*.952+.048*p[i]);
    ring.sort((a,b)=>angle(a)-angle(b));
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],u=inside(a),w=inside(b);
      m.tri(p,u,w,c);
      m.quad(u,a,b,w,0x607387);
    }
  }
  for(const [i,a] of v.entries()){
    const adjacent=v.filter(b=>near(a,b));
    panel(a,adjacent.map(b=>cut(a,b)),ink);
    for(const b of adjacent)for(const c of adjacent){
      if(v.indexOf(b)<=i||v.indexOf(c)<=v.indexOf(b)||!near(c,b))continue;
      panel(a.map((n,j)=>n+b[j]+c[j]),[cut(a,b),cut(b,a),cut(b,c),cut(c,b),cut(a,c),cut(c,a)],pearl);
    }
  }
}
function save(m,p,v) {
  const size=55,hip=.73;
  const reach=p.phase*(1-.65*p.land);
  m.group(p.x,(235-p.y)/v.cs,235/v.sn,0,()=>{
    m.group(0,-hip,0,0,()=>{
      athlete(m,goalie,null,'keeper');
      for(const d of sides){
        const stride=p.phase*(d===p.side?.139:-.057);
        foot(m,d,[d*.23,.161+stride,.079],[d*.392,.019+stride,.094],goalie,stride);
        // Hand positions were computed in the keeper's tilted frame by
        // the shot resolver. The stronger hand leads and braces the ball.
        const dx=(p.k?.handX||0)+(d===p.side?0:-p.side*13);
        const dy=(p.k?.handY||0)+(d===p.side?0:5);
        const x=d*.564*(1-reach)+dx/size*reach;
        const y=(.791+p.lift*.049)*(1-reach)+(hip-dy/size)*reach;
        arm(m,d,[x,y,.332+.149*reach],goalie,true);
      }
    });
  },size,-v.pitch,-p.tilt);
}

function shoot(m,p,v) {
  const {x,y,side,follow,windup,extend}=p;
  const lean=.16*windup-.185*follow-.113*side;
  const planted=follow*.064,approach=windup*.062;
  m.group(x,0,(y+49)/v.sn,Math.PI,()=>{
    // Load over the left knee, plant, then whip the right boot forward
    // through the spot. The shoulders rotate against the hips.
    foot(m,1,[.179,.184+approach,.153],[.203,.102,.018],boots);
    const amount=.243+.124*extend+follow*(side*.11-.119);
    const step=.056-windup*.314+.147*extend+.402*follow;
    const ankle=.115+.137*windup+.074*extend+.327*follow;
    foot(m,-1,[-.257,.224+ankle*.355,.208+.259*follow],[-amount,ankle,step],boots,-.36*windup+follow*.602);
    m.group(0,approach-planted,.063*extend,.166*windup-.286*follow,()=>{
      athlete(m,boots,v.classId,'kicker');
      for(const d of sides)arm(m,d,[d*(.526+.192*windup+.105*extend),.468+.32*windup-.214*follow*d,.125+d*(.255*windup-.247*follow)],boots);
    },1,.042+.116*windup,lean);
  },64);
}

export function shootout(m,s,v){
  const {keeper:k,ball:b,striker:p}=s;
  v.shadow(p.x+1,p.y+49,39,7,0x235d52);
  v.shadow(k.x,234,33+12*k.phase,5,0x1e5e58);
  v.shadow(b.x,b.ground,b.r*1.09,b.r*.341,0x234f45);
  s.floor=m.count;
  save(m,k,v);
  shoot(m,p,v);
  // Bias a goal behind the gloves, a parry in front, without changing
  // the committed ball centre on screen.
  const ground=b.ground+(s.saved&&b.ground<244?6:s.goal&&b.ground<242?-7:0);
  m.group(b.x,(ground-b.y)/v.cs,ground/v.sn,b.spin*.191,()=>{
    rigid(m,'games/football',panels);
  },b.r,b.spin,-b.spin*.571);
}
