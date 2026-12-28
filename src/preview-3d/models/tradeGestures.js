// The short V action is also a chance to see the character at work.
// Each recovery keeps the same prop, hand assignment and outfit as the
// attack. Values are in grip space, before the torso leans or pivots.
// [grip x, y, z, yaw, pitch, roll], [free hand], style of fine movement.
const gestures={
  merchant:[[-.465,.612,.35,-.312,.363,.202],[.184,.781,.517],'count'],
  priest:[[-.283,.561,.483,.1,.054,.011],[.072,.622,.541],'bless'],
  zealot:[[-.367,.913,.493,.119,2.673,.262],[.221,.613,.596],'fan'],
  fisher:[[-.365,.768,.567,.334,.327,.068],null,'wind'],
  tailor:[[-.229,.607,.487,.317,.141,-.178],[.283,.552,.454],'stitch'],
  civil_servant:[[-.409,.588,.377,.41,-.22,-.084],[.198,.612,.565],'read'],
  policeman:[[-.423,.674,.52,.147,.283,-.431],[.237,.694,.489],'block'],
  unemployed:[[-.492,1.09,.328,-.074,-.16,-.22],[.402,.676,.407],'cover'],
  staff_nurse:[[-.331,.619,.535,.23,.018,.125],[.097,.675,.478],'wrap'],
  estate_technician:[[-.35,.531,.562,-.13,.431,-.096],[.347,.554,.412],'tighten'],
  barber:[[-.343,.587,.471,.006,.469,.013],[.251,.644,.501],'hone'],
  florist:[[-.073,.516,.619,.297,-.117,.026],null,'mist'],
  wildlife_rescuer:[[-.58,.503,.521,-.156,.533,.096],[.141,.692,.594],'screen'],
  social_influencer:[[-.564,.449,.433,-.653,.573,.22],[.191,.678,.5],'check'],
  financial_advisor:[[-.219,.579,.561,.154,-.921,-.086],null,'key'],
  property_agent:[[-.315,.478,.582,.116,.483,.254],[.337,.751,.426],'block'],
  middle_manager:[[-.573,.648,.346,-.388,.219,.346],[.081,.687,.466],'check'],
  startup_founder:[[-.068,.546,.799,.091,.046,.011],null,'type'],
  personal_trainer:[[.049,.642,.6,.082,-.104,-.02],null,'loosen'],
  mrt_controller:[[-.564,.846,.583,.123,.064,.09],[.512,.912,.524],'stop'],
  queue_marshal:[[-.426,.728,.572,.071,.134,-1.349],[.309,.753,.581],'screen'],
  wedding_emcee:[[-.313,.551,.453,.11,-.107,.156],[.439,1.067,.421],'toast'],
  carpark_attendant:[[-.263,.574,.561,.154,-.983,.051],[.336,.643,.475],'write'],
  karung_guni:[[-.254,.803,.636,.137,-.226,.131],[.157,.634,.622],'pack'],
  bubble_tea_barista:[[-.087,.728,.495,.017,-.634,-.114],[.123,.694,.509],'sip'],
  karaoke_host:[[-.534,.677,.373,-.217,.072,.383],[.121,.812,.446],'sing'],
};
export function recoveryGrip(p) {
  const spec=gestures[p.id];
  if(!p.recovery||!spec)return null;
  const [action,free,motion]=spec;
  const grip=action.slice(),palm=free?.slice();
  // A shorter hand movement inside a longer inhalation. Only the wrist
  // repeats. The stance remains balanced over the toes.
  const a=(p.t-.29)*Math.PI;
  const pulse=Math.sin(a*7),rub=Math.cos(a*7),slow=Math.sin(a*2);
  let turn=0,tip=0,roll=0;
  switch(motion) {
    case 'wind': grip[4]+=.235*slow;grip[1]-=.085*slow;break;
    case 'count':palm[1]+=.046*pulse;palm[0]+=.056*slow;tip=.126*slow;break;
    case 'bless':grip[1]+=.087*slow;palm[1]+=.086*slow;palm[2]+=.031*slow;break;
    case 'fan':palm[0]+=.183*pulse;palm[1]-=.103*rub;grip[4]+=.061*slow;break;
    case 'stitch':palm[0]+=.087*rub;palm[1]+=.062*pulse;turn=-.12;roll=.971+.29*rub;tip=-.136;break;
    case 'tighten':grip[5]+=.28*pulse;turn=-.588;tip=.121;roll=.674+.28*rub;break;
    case 'hone':grip[5]-=.071*rub;palm[1]+=.102*pulse;turn=-.482;roll=.297;break;
    case 'mist':grip[3]+=.217*slow;grip[5]+=.08*slow;break;
    case 'type':grip[1]+=.013*pulse;grip[3]+=.117*slow;break;
    case 'loosen':grip[0]-=.221*slow;grip[4]=-.49*slow;grip[5]=.116*slow;break;
    case 'sip':grip[4]-=.169*slow;grip[1]+=.043*slow;palm[1]+=.047*slow;break;
    case 'wrap':palm[0]-=.061*slow;palm[1]+=.046*pulse;roll=.779+.259*pulse;tip=-.211;break;
    case 'check':grip[3]+=.169*slow;turn=-.387;tip=-.29;break;
    case 'read':palm[0]-=.098*slow;palm[1]+=.021*pulse;grip[4]+=.07*slow;tip=-1.066;turn=-.327;roll=.096;break;
    case 'write':palm[0]-=.112*slow;palm[1]+=.041*pulse;roll=.81;tip=-.052;break;
    case 'sing':grip[3]+=.393*slow;palm[1]+=.046*slow;tip=-.367;roll=.261;break;
    case 'pack':palm[2]+=.055*pulse;grip[4]+=.13*pulse;break;
    case 'toast':palm[1]+=.096*slow;palm[0]+=.069*slow;break;
    case 'screen':grip[3]+=.323*slow;palm[2]-=.129*slow;break;
    case 'block':grip[1]+=.049*slow;grip[3]+=.128*slow;break;
    case 'stop':palm[2]+=.119*slow;palm[1]+=.033*slow;break;
    case 'cover':grip[5]+=.137*slow;palm[0]-=.069*slow;break;
    case 'key':grip[4]+=.066*slow;break;
  }
  return {grip,palm,turn,tip,roll,motion};
}
