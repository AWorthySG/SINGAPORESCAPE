import {shade} from '../creatures/shapes.js';

// Length of each turn in the plane of the curl, height and brush radius.
// The anchor stays just inside the rump as the character bounds.
const brushes={
  plantain_squirrel:[[.076,.129,.066],[.218,.183,.102],[.384,.277,.162],[.479,.444,.18],
    [.463,.633,.191],[.362,.789,.17],[.18,.831,.141],[.038,.758,.091],[-.006,.658,.042]],
  elder_plantain_squirrel:[[.061,.134,.083],[.251,.141,.143],[.464,.21,.147],[.658,.321,.176],
    [.733,.469,.217],[.689,.658,.171],[.527,.775,.131],[.383,.769,.084],[.314,.667,.034]],
  ancient_plantain_squirrel:[[.041,.13,.074],[.242,.138,.113],[.413,.224,.131],[.523,.391,.126],
    [.543,.572,.134],[.516,.789,.169],[.41,.966,.163],[.239,1.01,.113],[.111,.947,.039]],
  wildform_plantain_squirrel:[[.047,.135,.079],[.286,.171,.083],[.48,.316,.124],[.622,.476,.146],
    [.638,.671,.164],[.563,.864,.182],[.392,.917,.124],[.274,.811,.054],[.244,.716,.028]],
  wildform_elder_plantain_squirrel:[[.074,.139,.068],[.308,.13,.139],[.519,.173,.165],[.745,.25,.202],
    [.892,.389,.196],[.863,.579,.166],[.747,.69,.139],[.571,.677,.091],[.514,.551,.038]],
  wildform_ancient_plantain_squirrel:[[.042,.148,.079],[.274,.166,.093],[.546,.249,.126],[.719,.438,.164],
    [.745,.639,.192],[.631,.761,.167],[.461,.814,.157],[.333,.728,.114],[.368,.606,.037]],
  nutmeg_treeshrew:[[.083,.127,.051],[.241,.166,.081],[.414,.258,.093],[.478,.433,.102],
    [.449,.576,.131],[.352,.689,.141],[.224,.704,.115],[.172,.641,.07],[.178,.574,.024]],
  wildform_nutmeg_treeshrew:[[.072,.136,.041],[.249,.161,.064],[.383,.218,.081],[.52,.354,.112],
    [.584,.522,.125],[.603,.724,.104],[.52,.861,.077],[.449,.888,.048],[.42,.846,.024]],
};
const azimuth={
  plantain_squirrel:.596,elder_plantain_squirrel:.958,ancient_plantain_squirrel:.441,
  wildform_plantain_squirrel:-.626,wildform_elder_plantain_squirrel:-.93,
  wildform_ancient_plantain_squirrel:-.686,nutmeg_treeshrew:1.062,wildform_nutmeg_treeshrew:-.781,
};
export function brushTail(m,p,h,c){
  const id=p.form?.id||p.key;
  const spec=brushes[id]||brushes[p.key];
  if(!spec)return;
  const shrew=p.key==='nutmeg_treeshrew';
  const yaw=azimuth[id]??azimuth[p.key],sx=Math.sin(yaw),sz=-Math.cos(yaw);
  const rows=[[0,h-.106,-.168,.044,c]];
  for(let i=0;i<spec.length;i++){
    const [s,y,r]=spec[i],u=i/(spec.length-1);
    const wave=.039*Math.sin(p.t*3.19-2.62*u)*u+.066*u*p.step;
    const j=s+.081*p.hit*u;
    const tone=shade(c,.792+.37*Math.sin(Math.PI*u));
    rows.push([j*sx-wave*sz,y+(.18*(h-.286)-.074*p.hit)*u,-.246+j*sz+wave*sx,r,tone]);
  }
  const last=rows.at(-1),before=rows.at(-2);
  rows.push([last[0]*1.33-.33*before[0],last[1]*1.33-.33*before[1],
    last[2]*1.33-.33*before[2],.001,shade(c,1.364)]);
  m.curve(rows,m.coarse?9:14);

  // The outward vector of each lock turns with the plume. Hide its root
  // inside one cross-section and lay the point over the next.
  const n=m.coarse?6:16;
  for(let j=0;j<n;j++){
    const stripe=shrew&&(j===0||j===n/2);
    const w=j*2*Math.PI/n;
    const accent=stripe?0xffc465:shade(c,.953+.228*Math.sin(6.92*j));
    if(m.coarse&&!stripe)continue;
    const path=stripe?[]:null;
    for(let i=1;i<rows.length-1;i++){
      const [x,y,z,r]=rows[i],prev=rows[i-1],next=rows[i+1];
      const ds=(next[0]-prev[0])*sx+(next[2]-prev[2])*sz,dy=next[1]-prev[1];
      const inv=1/(Math.hypot(ds,dy)||1),a=w+.037*i;
      const k=Math.cos(a),f=Math.sin(a)*inv;
      const nx=-sz*k+sx*dy*f,ny=-ds*f,nz=sx*k+sz*dy*f;
      const bend=.806+.071*Math.cos(j*2.38+i*1.693);
      if(stripe)path.push([x+nx*r*.962,y+ny*r*.962,z+nz*r*.962,.017,accent]);
      if(m.coarse||i<2||i>8||(i+j)%2)continue;
      const hue=shade(c,.939+.142*Math.cos(a*4.78+i*.741));
      const wide=r*(shrew?.27:.262);
      const rr=(.364*r+.636*next[3])*(1.033+.136*Math.cos(i*1.84+j*4.567));
      m.sweep([[x+nx*r*bend,y+ny*r*bend,z+nz*r*bend,.877*wide,hue],
        [x+nx*r*.981,y+ny*r*.981,z+nz*r*.981,wide,hue],
        [x*.648+next[0]*.352+nx*rr,y*.648+next[1]*.352+ny*rr,z*.648+next[2]*.352+nz*rr,.619*wide,accent],
        [next[0]+nx*rr*1.107,next[1]+ny*rr*1.107,next[2]+nz*rr*1.107,.001,shade(accent,1.177)]],5,true);
    }
    if(stripe){
      path[0][3]=.002;
      path.at(-1)[3]=.002;
      m.curve(path,5);
    }
  }
}
