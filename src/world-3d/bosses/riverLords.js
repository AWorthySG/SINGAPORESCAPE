import {contour,plate,marking,rosette} from '../creatures/contour.js';
import {vane} from '../creatures/vanes.js';
import {sides,shade,cream,red,gold,joint,ice} from './forms.js';
import {sculpture,gaze,coronet,ink} from './finish.js';
import {fangs} from './fins.js';
import {breaker,spray} from './wake.js';

// The surface hunters fold down into the water at different points along
// the spine. Each row gives longitudinal position, half beam, keel and back.
const snakehead=[
  [-.488,0,-.358,-.358],[-.461,.085,-.406,-.21],[-.396,.126,-.363,-.063],
  [-.305,.153,-.274,.089],[-.167,.166,-.183,.174],[-.046,.193,-.157,.208],
  [.074,.238,-.139,.224,-.123],[.166,.244,-.141,.223,-.139],
  [.284,.218,-.127,.191,-.149],[.364,.183,-.098,.146,-.187],
  [.441,.159,-.069,.096,-.19],[.503,.086,.017,.057],[.523,0,.036,.036]
];
const billfish=[
  [-.41,0,-.367,-.367],[-.379,.068,-.453,-.197],[-.321,.101,-.396,-.039],
  [-.233,.128,-.263,.103],[-.093,.162,-.189,.176],[.04,.193,-.172,.201,.093],
  [.143,.204,-.14,.219,.077],[.238,.186,-.112,.197],[.346,.143,-.073,.15],
  [.426,.09,-.027,.111],[.511,.04,.031,.083],[.567,0,.063,.063]
];
const rays=[
  [.079,.178,.031,.463],[-.009,.158,-.101,.395],[-.129,.108,-.211,.427],
  [-.2,.046,-.299,.302],[-.273,-.048,-.486,.302],[-.317,-.117,-.489,.159],
  [-.35,-.185,-.629,.092],[-.381,-.248,-.568,-.031],[-.397,-.298,-.616,-.188]
];
// Root, height, sweep and tip height for each ray of the paired combs.
function crest(m,bill){
  const rows=bill?rays:[
    [.079,.19,.003,.307],[-.06,.178,-.109,.299],[-.167,.132,-.219,.324],
    [-.255,.081,-.294,.236],[-.312,.039,-.431,.233],[-.368,-.057,-.459,.103],
    [-.412,-.139,-.57,.037],[-.445,-.215,-.57,-.073],[-.465,-.292,-.583,-.191]
  ];
  const membrane=rows.map(([z,y,end,v])=>[[0,y,z],[0,v,end]]);
  const at=vane(m,membrane,bill?0x205ddd:0xb9911d,gold,
    {axis:[1,0,0],camber:.014,vein:bill?0x19378d:0x654a0e,band:.119});
  const edge=[];
  for(let j=0;j<rows.length;j++){
    const u=j/(rows.length-1);
    edge.push([...at(u,1),j%2?.007:.013,gold]);
    if(j%2===0){
      m.curve([[...at(u,0),.019,gold],[...at(u,.54),.014,0xf7c639],
        [...at(u,.947),.012,gold],[...at(u,1.113),.001,cream]],7);
    }else if(!m.coarse){
      for(const d of sides)m.sweep([[...at(u,.119,d*.004),.003,cream],
        [...at(u,.491,d*.006),.007,bill?0x6499fc:0xffe382],[...at(u,.889,d*.004),.001,cream]],5);
    }
  }
  m.sweep(edge,6);
}
function markFlank(m,p,skin,bill){
  const {c}=p;
  for(const d of sides){
    for(let j=0;j<8;j++){
      const z=.17-.067*j;
      if(bill){
        // Silver bars follow the arc of the flanks and end at the belly.
        marking(m,skin,[[z-.025,.516*d,.002],[z-.007,1.055*d,.009],
          [z+.037,1.557*d,.016],[z+.106,2.107*d,.001]],j%2?ice:0x6aaff6,.009);
      }else for(let i=0;i<(m.coarse?2:4);i++){
        const u=z+.034*(i%2),a=d*(.594+.374*i);
        plate(m,skin,u,a,.079,.28,(i+j)%2?shade(c,1.24):shade(c,.827),.021);
        if(!m.coarse)marking(m,skin,[[u-.012,a-.228,.001],[u-.041,a-.126,.004],
          [u-.051,a,.006],[u-.041,a+.126,.004],[u-.01,a+.228,.001]],0xc8ad4b,.017);
      }
    }
    // Gill covers and a stripe below the eye.
    marking(m,skin,[[.251,.543*d,.002],[.196,1.104*d,.013],[.187,1.66*d,.017],
      [.213,2.017*d,.012],[.265,2.352*d,.002]],shade(c,.528),.021);
    marking(m,skin,[[.239,.911*d,.002],[.222,1.349*d,.008],[.217,1.69*d,.009],
      [.248,2.193*d,.002]],bill?0x9ce8fc:gold,.016);
    rosette(m,skin,.298,d*1.926,.043,.27,0xfc7967);
    if(bill){
      marking(m,skin,[[.246,1.695*d,.002],[.288,1.981*d,.01],[.347,2.092*d,.002]],red,.011);
      marking(m,skin,[[.279,1.609*d,.002],[.291,1.923*d,.009],[.279,2.283*d,.002]],red,.012);
    }
  }
}
function flank(m,p,bill,chip){
  const {c,k}=p;
  const skin=contour(m,bill?billfish:snakehead,c,{n:24,belly:bill?cream:k,bib:bill?-.179:-.394,
    side:shade(c,1.32),back:shade(c,.731)});
  if(!chip){
    crest(m,bill);
    markFlank(m,p,skin,bill);
  }
  for(const d of sides){
    const x=(bill?.118:.16)*d,y=bill?.098:.083,z=bill?.331:.338;
    m.ellipsoid(x,y,z,.069,.067,.061,bill?0xdaf5fc:0xe57f0d,10,7);
    gaze(m,x+.026*d,y,z+.038,bill?.049:.054,1.039,bill?0x17294c:0x781e0f,.844,.628);
  }
  m.group(0,bill?.201:.214,bill?.181:.202,0,()=>coronet(m,bill?.119:.151,red,gold,undefined,bill?5:6),1,-.023,bill?-.154:.081);
}
function pectoral(m,d,bill){
  const rows=bill?[
    [[0,.029,0],[d*.124,.043,-.087]],[[0,-.017,.035],[d*.201,.012,-.111]],
    [[0,-.072,.028],[d*.283,-.054,-.143]],[[0,-.106,.018],[d*.201,-.056,-.184]],
    [[0,-.118,-.023],[d*.212,-.171,-.235]],[[0,-.107,-.049],[d*.109,-.136,-.212]],
  ]:[
    [[0,.009,0],[d*.117,.061,-.104]],[[0,.029,-.034],[d*.16,.046,-.206]],
    [[0,.007,-.07],[d*.162,-.033,-.289]],[[0,-.027,-.062],[d*.163,-.099,-.271]],
    [[0,-.051,-.02],[d*.136,-.164,-.218]],[[0,-.042,0],[d*.091,-.198,-.137]],
  ];
  const at=vane(m,rows,bill?0x1746a4:0xe19a1f,gold,
    {axis:[d*.71,0,.71],camber:.036,vein:bill?0x4183ef:0xffc033});
  for(let j=0;j<=5;j++){
    const f=j/5;
    m.sweep([[...at(f,0),.011,gold],[...at(f,.441),.008,0xfddb58],
      [...at(f,.886),.004,gold],[...at(f,1.064),.001,cream]],5);
  }
}
function fluke(m,p,bill,chip){
  const {c,beat,drive}=p;
  const swing=.094*beat-.182*drive;
  m.curve([[0,.113,.049,.084,c],[0,-.009,0,.094,c],[swing,-.131,.081,.068,c],
    [swing*1.314,-.14,.191,.043,c]],11);
  if(chip)return;
  m.group(swing*1.314,-.14,.183,-.73*beat,()=>{
    for(const d of sides){
      const h=d*(bill?.213:.136);
      const rows=[[[0,0,0],[0,.134*h,.047]],[[0,.019*d,.036],[.006,.574*h,.148]],
        [[0,.01*d,.074],[.023,h,.256]],[[0,0,.085],[.042,.537*h,bill?.186:.289]],
        [[0,0,.089],[.036,.321*h,.251]],[[0,0,.117],[.022,0,.214]]];
      vane(m,rows,bill?0x255ed3:0xa28634,bill?ice:gold,{axis:[1,0,0],camber:.019});
    }
  },1,-.334,-.413);
}
function billAndJaw(m,p,chip){
  const {drive,c}=p;
  const end=chip?.644:1.052;
  // A flattened blue ridge, silver lower faces and a short hinged jaw.
  m.sweep([[0,.059,.338,.081,c],[0,.049,.476,.064,0x1b4596],
    [0,.08,end-.019,chip?.04:.007,ice],[0,.084,end,chip?.029:.001,cream]],7,true);
  m.curve([[0,.105,.39,.013,0xccefff],[0,.107,.529,.009,ice],[0,.088,end,.001,cream]],6);
  const drop=.034+drive*.083+.049*p.prep;
  m.curve([[0,.019,.388,.041,c],[0,.019,.446,.031,c],[0,.007,.523,.013,ice]],6);
  m.ellipsoid(0,-.007-drop*.56,.436,.074,.016+drop*.837,.078,ink,10,6);
  m.ellipsoid(0,-.036-drop*.814,.452,.049,.024,.052,0xd43359,10,6);
  m.sweep([[0,-.046,.342,.066,cream],[0,-.067-drop,.459,.038,cream],
    [0,-.016-drop*1.517,.625,.002,cream]],8);
}
export function surfaceHunter(m,p,bill){
  const {key,c,t,drive,beat,prep}=p;
  if(!p.maim){
    if(bill)spray(m,p);
    else breaker(m,p,false);
  }
  const height=(bill?.588:.548)+.042*beat+.071*prep-.032*drive;
  m.group(0,height,-.013+.204*drive-.112*prep,(bill?-.411:-.267)+.137*beat+.237*drive,()=>{
    joint(m,p,0,0,.18,-.17,.193,chip=>
      sculpture(m,key+'/rise/'+c+'/'+chip,q=>flank(q,p,bill,chip)));
    for(const d of sides){
      m.group(d*(bill?.161:.194),bill?.021:-.01,.191,-d*(.224+.211*beat),()=>{
        sculpture(m,key+'/fin/'+d,q=>pectoral(q,d,bill));
      },1,.104+.26*Math.sin(4*t)+.692*drive,d*(.086+.182*prep-.183*drive));
    }
    m.group(0,-.326,bill?-.347:-.427,.421*beat-.267*drive,()=>{
      joint(m,p,1,.021,-.11,.128,.106,chip=>fluke(m,p,bill,chip));
    });
    if(bill)joint(m,p,2,0,.064,.737,.122,chip=>billAndJaw(m,p,chip));
    else m.group(0,-.004,.433,0,()=>{
      joint(m,p,2,0,-.076,.066,.143,chip=>fangs(m,p,.169,chip,cream,false,true));
    });
  },1,(bill?-.169:-.078)+.184*drive-.205*prep,.049*beat+.133*drive);
}
