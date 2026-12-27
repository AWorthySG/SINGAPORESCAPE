// Tailor a finished outfit in local space before caching. Ribbons, buckles
// and the lining follow the same cut as the garment. Transform the normals
// with the inverse transpose so the waist and shoulders turn in the light.
const cuts={
  tunic: {belt:.414,waist:.092,hip:.044,neck:.062,pleat:.014},
  gown:  {belt:.443,waist:.11,hip:.056,neck:.045,pleat:.028},
  plate: {belt:.366,waist:.096,hip:.034,neck:.054,pleat:0},
  hero:  {belt:.392,waist:.036,hip:.016,neck:.026,pleat:.012},
  mail:  {belt:.384,waist:.049,hip:.022,neck:.028,pleat:0},
};
export function drape(m,start,cut='tunic',rack=false) {
  const d=m.data,{belt,waist,hip,neck,pleat}=cuts[cut];
  for(let i=start*9;i<m.count*9;i+=9){
    const x=d[i],y=d[i+1],z=d[i+2];
    if(y>.87||y<.078)continue;
    const a=(y-belt)*7.2,b=(y-.237)*11,c=(y-.801)*12;
    const narrow=waist*Math.exp(-a*a),hem=hip*Math.exp(-b*b),shoulder=neck*Math.exp(-c*c);
    const delta=hem-narrow-shoulder;
    const slope=14.4*a*narrow-22*b*hem+24*c*shoulder;
    const radius=Math.hypot(x,z);
    const low=Math.max(0,Math.min(1,(belt+.052-y)*6));
    const shear=pleat&&low?Math.sin(13*Math.atan2(x,z)+.8+5*y)*low*low*pleat:0;
    // Cloth stretches between the armhole and belt, where it bunches up.
    // Use shallow, uneven folds at each side, fading into the placket. Keep
    // all attached trim on the same curved surface, including on a stand.
    const side=Math.min(1,Math.abs(x)*2.48);
    const band=pleat?Math.max(0,1-((y-.501)*5.91)**2):0;
    const bias=40*(y-.48)-5.89*Math.abs(x)+2.3*z;
    const gather=band*side*.018;
    const fold=gather?gather*Math.sin(bias):0;
    const ridge=gather?gather*Math.cos(bias):0;
    const sx=1+delta+shear+fold,sz=1+.79*delta+shear+fold;
    const length=rack?1.42:1;
    d[i]=x*sx;d[i+2]=z*sz;
    if(rack)d[i+1]=.8+(y-.8)*length;
    const u=d[i+3]/sx,w=d[i+5]/sz;
    const contact=(x*u+z*w)*ridge;
    d[i+4]=(d[i+4]-slope*(x*u+.79*z*w)-40*contact)/length;
    d[i+3]=u+5.89*Math.sign(x)*contact;d[i+5]=w-2.3*contact;
    // Contact below a collar and the gathered material at the waist.
    const tuck=1-.123*Math.max(0,1-Math.abs(y-belt)*39)-.104*Math.max(0,1-Math.abs(y-.697)*12)
      +shear*3+fold*2.8+Math.max(0,radius-.347)*.069;
    d[i+6]*=tuck;d[i+7]*=tuck;d[i+8]*=.239+.761*tuck;
  }
}
