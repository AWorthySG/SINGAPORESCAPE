// One sky for the horizon, characters, reflections, lamps and shadow camera.
// Phase 0 is midnight and .5 is noon. Tilt the solar track a little south
// of the zenith so rooflines still cast short shadows at midday.
const smooth=(lo,hi,x)=>{
  const a=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
  return a*a*(3-2*a);
};
export function daylight(phase,day,clock,rain) {
  const night=1-day,wet=Math.min(1,Math.max(0,rain||0));
  const hour=(phase-.5)*Math.PI*2;
  const east=-Math.sin(hour),noon=Math.cos(hour);
  const moon=noon<0,side=moon?-1:1;
  const x=side*(.958*east-.088*noon),z=side*(.286*east+.294*noon);
  const y=.954*Math.abs(noon);
  const k=1/Math.hypot(x,y,z);
  // Cross the horizon in indirect light. Limit the footprint of the shadow
  // atlas before the grazing angle can project a tower across a whole town.
  const visible=smooth(.045,.38,y),dry=1-wet*.65;
  const direct=visible*dry*(moon?.28:1);
  const sunRay=[x*k,y*k,z*k,visible*(moon?.17:1)];
  const slope=[-x/Math.max(.34,y),-z/Math.max(.34,y)];
  const sunset=Math.sin(day*Math.PI),dim=wet*.089;
  const tint=[1-.333*night+.062*sunset-dim,1-.302*night-.049*sunset-dim,
    1-.127*night-.119*sunset-dim*.69];
  const mist=[.166+.501*day+.197*sunset,.279+.571*day,.45+.52*day-.05*sunset];
  for(let i=0;i<3;i++)mist[i]+=(.44+.29*day+.026*i-mist[i])*wet*.53;
  return {clock,night,tint,wet,sunRay,slope,moon,direct,mist,
    actor:tint.map(c=>.27+.73*c)};
}
