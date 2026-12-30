// Carry momentum from one contact to the next. The curve straddles
// the boundary between hits, so the next hand is already cocked as
// the current one withdraws. Both value and slope agree at the seam.
// No temporal state and no extra attack events.
export function exchange(p,pose,d){
  const {t,hit,total,id}=p;
  if(p.support||!p.flow||p.recovery)return pose;
  const knife=id==='rogue',blade=id==='corsair'||knife,ninja=id==='ninja';
  const thrust=knife&&(p.skill==='backstab'||p.skill==='shadow_step');
  const f=pose.hand;
  const lead=p.both||p.side===d;
  if(lead){
    const load=pulse(t,.034,.281,.434);
    const snap=pulse(t,.427,.541,.681);
    const coast=pulse(t,.551,.689,.81);
    const turn=pulse(t,.318,.449,.561);
    f[0]+=d*(.062*load-.04*snap+.049*coast);
    f[1]+=(ninja?.113:blade?.064:-.062)*load+.044*snap-.048*coast;
    f[2]+=(knife?.108:.064)*snap-.109*load-.029*coast;
    if(blade){
      pose.yaw+=d*(.213*turn-(thrust?.023:.271)*coast);
      pose.pitch-=.128*load+.123*turn-.111*coast;
    }else{
      // Pronation through the straight, then fold at the elbow rather
      // than pulling the fist directly back on the line of impact.
      pose.roll+=d*(-.361*load+.277*snap+.189*coast);
      if(ninja)pose.yaw+=d*(.418*turn-.659*coast);
      else f[0]+=.107*d*coast;
    }
  }else{
    const guard=pulse(t,.137,.53,.836);
    f[0]-=d*.052*guard;
    f[1]+=guard*(knife?.133:ninja?.047:.069);
    f[2]-=guard*(blade?.079:.04);
    pose.pitch-=.109*guard;
  }
  const before=t<.25&&hit>0,after=t>.75&&hit+1<total;
  if(!before&&!after)return pose;
  const u=before?t*4:(t-1)*4;
  const window=(1-u*u)**2;
  const next=before?p.side:p.nextSide??-p.side;
  const incoming=d===next;
  const bias=incoming?1:-1;
  const swing=window*bias;
  f[0]+=d*(.087*window+.059*u*swing);
  f[1]+=(blade?.092:.068)*swing+.047*u*window;
  f[2]-=window*(.039+.087*u*bias+.041*bias);
  pose.yaw+=d*(blade?.213:.093)*swing;
  pose.pitch-=.127*window+.173*u*swing;
  pose.roll-=d*.138*swing;
  return pose;
}
function pulse(t,a,b,c){
  if(t<=a||t>=c)return 0;
  const v=t<b?(t-a)/(b-a):(c-t)/(c-b);
  return v*v*(3-2*v);
}
