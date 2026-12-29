import {shade,dark,pearl} from './shapes.js';
import {vaneTip} from './vanes.js';
import {undyed} from '../paint/palette.js';

// The shell relief is in local case coordinates. This keeps the seams,
// horns and lantern cells on their own side as the cases part in flight.
export function relief(m,p,id,d,at,spec){
  const {habitat,stage}=p.form||{};
  const [l,w,h,,root,c,trim]=spec;
  const shell=(s,t,u=0)=>at(s,t,u).slice(0,3);
  const lantern=id==='canopy_lantern_beetle',gong=id==='gong_shell_beetle';
  const gold=id==='goldshell_lantern_beetle',ink=shade(root,.604);
  if(lantern||gold){
    for(let i=0;i<(gold?3:2);i++){
      const r=gold?.116:.086,s=.324+.214*i;
      const [x,y,z]=shell(s,.352);
      if(lantern){
        m.group(x,y,z,d*.137,()=>{
          const rise=habitat?.14:.077;
          m.lathe([[-.047,r,r*.76,root],[.016,r,r*.84,ink],[.028,r*.94,r*.79,c],
            [rise,r*.574,r*.62,trim],[rise+.009,r*.616,r*.571,root],
            [rise+.044,0,0,c]],9,true,true);
        },1,0,-d*.393);
        if(!habitat&&i===1){
          m.sweep([[x,y+.013,z,.034,root],[x+.057*d,y+.152,z,.021,root],
            [x+.139*d,y+.198,z-.01,.017,c],[x+.189*d,y+.135,z+.023,.012,root]],6,true);
          const a=x+.189*d,b=y+.132;
          m.group(a,b,z+.024,0,()=>{
            m.lathe([[-.144,0,0,root],[-.108,.046,.041,trim],
              [-.066,.073,.073,0xffb000],[-.016,.061,.056,trim],[0,.021,.021,c]],8);
            for(let j=-1;j<=1;j++)vaneTip(m,[0,0,0],[.058*j,.056,-.027],
              [.079*j,.139-.047*j*j,-.077],[.035,.016,.017],trim,ink);
          });
        }
      }else{
        // Tall transverse ribs sweep out at the rim like gilt scallop valves.
        const row=[];
        for(let j=0;j<=7;j++){
          const n=j/7;
          row.push([...shell(s-.117*n,.011+.936*n,.028*Math.sin(Math.PI*n)),.018,j%2?trim:c]);
        }
        m.sweep(row,6,true);
        vaneTip(m,shell(s,.27),shell(s-.14,.633,.046),
          [d*(w+.094+.025*i),.129-(i*.029),z-.149],[.022,.021,.089],trim,root,[0,1,0]);
      }
    }
    if(habitat){
      const [x,y,z]=shell(.613,.524);
      vaneTip(m,[x,y,z],[x*1.387,y+.145,z-.109],
        [x*1.956,y+.164,z-.391],[.064,.063,0],trim,c);
    }
  }else if(id==='kilnback_beetle'){
    for(let i=0;i<3;i++){
      const [x,y,z]=shell(.254+.213*i,.321);
      const size=.102+(i%2)*.057;
      m.group(x,y,z,.121*d,()=>undyed(m,()=>{
        m.lathe([[-.052,.091,.081,0x3f292b],[.045,.085,.076,0x452629],
          [size,.057,.056,0x712d24],[size+.019,.061,.052,0xed5421],
          [size+.021,.038,.029,0xffbb43],[size-.014,.013,.013,0xfc4c12],
          [size-.018,0,0,0x872022]],7,true,true);
      }),1,-.341,d*-.216);
    }
  }else if(id==='mosaic_shield_bug'||id==='orchard_stinkguard'){
    const purple=id==='mosaic_shield_bug';
    const corner=shell(.679,.801),span=purple?.116:.074;
    for(let i=0;i<(habitat?3:1);i++){
      const end=[corner[0]+d*span*(habitat?1.474:1),corner[1]+.061+.041*i,corner[2]-.082*i];
      vaneTip(m,shell(.673,.342),corner,end,[.028*d,.054,.126],purple?0xa043a3:c,trim,[0,1,0]);
    }
    if(purple){
      for(let j=0;j<3;j++){
        const [x,y,z]=shell(.687-.129*j,.22+j*.053);
        m.group(x,y,z,.784*d,()=>{
          m.lathe([[-.062,.074,.073,ink],[.019,.084,.081,root],[.033,.077,.074,trim],
            [.067,.055,.056,c],[.101,.023,.023,trim],[.109,0,0,c]],4,false);
        },1,-.29,-.231*d);
      }
    }
    if(!purple||habitat){
      const [x,y,z]=shell(.577,.093);
      vaneTip(m,[x,y,z],[x+.066*d,y+.116,z-.074],[x+.191*d,y+.213,z-.157],
        [.052*d,-.046,.083],purple?trim:0x84ba3b,purple?c:0x355910);
    }
  }else if(id==='sugarcane_chafer'){
    for(let i=0;i<3;i++)vaneTip(m,shell(.436,.253),shell(.287,.28+i*.142,.089),
      [d*(.069+i*.112),.224-i*.041,-l-.121+i*.014],[.058,.024,0],i%2?0xe4ca36:c,ink,[0,1,0]);
  }else if(id==='ironwood_borer'){
    for(let j=1;j<6;j++){
      const a=shell(.142*j,.711),b=shell(.142*j+.048,.823,.044);
      m.sweep([[...a,.028,root],[...b,.019,c],[b[0]+.061*d,b[1],b[2]-.071,.002,trim]],5,true);
    }
  }else if(gong||id==='kopi_grinder'){
    for(let j=1;j<=3;j++){
      const v=j*.186+.103,r=gong?.021:.014;
      const row=[];
      for(let i=0;i<=9;i++)row.push([...shell(v-.041*Math.cos(i*.479),.031+.101*i,.008),r,i%2?c:trim]);
      m.sweep(row,6,true);
    }
  }else if(id==='kopitiam_cockroach'&&(habitat||stage)){
    for(let i=0;i<(stage==='ancient'?3:2);i++){
      const rise=habitat?.321:.222;
      vaneTip(m,shell(.811,.196),[d*(w+.061+i*.071),h+.139,-l*.434],
        [d*(w+.219+i*.093),rise-.086*i,-l-.229+i*.12],[.061,.036,.043],i%2?trim:c,root,[0,1,0]);
    }
  }
}

// Move the entire mandible (including the teeth) on the jaw joint.
// The left and right tusks interleave instead of meeting tip to tip.
export function mandible(m,d,hit,c,trim){
  m.group(.083*d,.039,.071,-d*.176*hit,()=>{
    const rows=[[0,0,0,.058,c],[d*.091,.052,.133,.057,c],[d*.141,.169,.177,.046,trim],
      [d*.117,.311,.141,.034,c],[d*.066,.381,.084,.029,c],[d*.007,.416,.079,.001,dark]];
    m.curve(rows,8);
    for(let j=1;j<4;j++){
      const [x,y,z,r]=rows[j],l=.114-.009*j;
      m.sweep([[x,y,z,r*.739,c],[x-l*.614*d,y+.032,z+.014,r*.377,c],
        [x-l*d,y+.071,z+.013,.001,pearl]],6,true);
    }
  },1,.118+.081*hit,d*(.044+.424*hit));
}
