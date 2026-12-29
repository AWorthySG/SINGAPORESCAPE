import {anglerBody,hookedTail} from './angler.js';
import {lapidary,sapphireTail,silkTail,knots,cheekFolds} from './courtFins.js';
import {surfaceHunter} from './riverLords.js';
import {fork,cascade} from './riverFans.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sail,caudal} from './saltwater.js';
import {breakwater} from './reefcourt.js';
import {contour,plate,marking,rosette} from '../creatures/contour.js';
import {breaker} from './wake.js';
import {gills} from '../creatures/foils.js';
import {cresting,scroll} from './brush.js';
import {joint,bead,gem,shade,sides,brass,gleam,red,gold,pink,teal,cream,ice,slate} from './forms.js';
import {sculpture,coronet,gaze,blush,frown,ink,tau} from './finish.js';
import {dorsal,sideFin,tailLobes,fangs} from './fins.js';

function coral(m,x,y,z,r,c) {
  m.group(x,y,z,0,()=>{
    m.curve([[0,0,0,.043,c],[0,.064,0,.045,c],[.018,.158,0,.034,c],[0,.215,0,.024,c]],8);
    bead(m,0,.215,0,.026,c);
    for(const d of sides){
      const h=d>0?.148:.122;
      m.curve([[0,.061,0,.03,c],[.061*d,.107,.009,.029,c],[.084*d,h,.023,.023,c]],7);
      bead(m,.084*d,h,.023,.024,c);
    }
  },r,0,-x*.971);
}
function reefCrown(m){
  const coral=0xf6445d,tip=0xff9884,shadow=0xa72b56;
  m.curve([[0,-.026,0,.071,shadow],[-.023,.125,-.008,.058,coral],[.013,.217,.014,.041,coral],
    [-.009,.271,.021,.031,tip]],10);
  bead(m,-.009,.271,.021,.032,tip);
  for(const d of sides){
    const y=d>0?.058:.079;
    m.curve([[0,y,.005,.046,coral],[.084*d,y+.042,.031,.042,coral],
      [.141*d,y+.058,.024,.033,coral],[.166*d,y+.102,.018,.026,tip]],9);
    bead(m,.166*d,y+.102,.018,.026,tip);
    m.curve([[.096*d,y+.043,.026,.032,coral],[.088*d,y+.109,.017,.026,coral],
      [.102*d,y+.134,.018,.023,tip]],8);
    bead(m,.102*d,y+.134,.018,.024,tip);
    if(!m.coarse){
      m.curve([[.003*d,.049,.055,.001,tip],[.057*d,y+.027,.072,.008,tip],
        [.116*d,y+.053,.064,.005,tip],[.151*d,y+.079,.05,.001,tip]],6);
    }
  }
}
function scales(m,p,s,chip,skin){
  if(chip)return;
  const edge=s.blue?0x639ff3:s.green?0x53c39b:s.sword?0x6284dc:s.snake?0x98a546:gold;
  const count=s.snake?8:s.koi?6:s.sword?9:7;
  const width=s.sword?.063:s.snake?.074:s.koi?.104:.085;
  for(const d of sides)for(let i=0;i<count;i++){
    const z=.183-.564*i/count;
    const n=m.coarse?2:s.sword?3:5;
    for(let j=0;j<n;j++){
      const a=(.371+j*(s.snake?.349:.343)+(i%2)*.057)*d;
      const pos=z+(j%2)*.031;
      const hue=(i+j)%2===0?shade(p.c,1.174):p.c;
      plate(m,skin,pos,a,width,.264,hue,s.koi?.026:.017);
      if(m.coarse)continue;
      const line=[[-.143,-.209,.001],[-.567,-.114,.004],[-.762,0,.005],
        [-.507,.129,.004],[-.202,.204,.001]];
      m.sweep(line.map(([a0,h,r])=>[...skin(pos+width*a0,a+h,.013).slice(0,3),r,edge]),4,true);
    }
  }
}
function shell(m,p,s,chip){
  const {c,k}=p;
  const {r,high:h}=s;
  if(s.lamp)return anglerBody(m,p,chip);
  if(s.blue&&!p.form?.lair)return lapidary(m,p,chip);
  if(s.shark){
    const skin=contour(m,[[-.475,0,.016,.016],[-.396,.129,-.109,.132],
      [-.31,.182,-.158,.193],[-.184,.242,-.219,.241],[-.034,.307,-.258,.287],
      [.114,.335,-.259,.269,-.048],[.239,.31,-.229,.233,-.134],
      [.335,.25,-.163,.18,-.097],[.413,.181,-.073,.138,-.051],
      [.501,.134,.059,.104,-.173],[.582,0,.079,.079]],c,
      {n:22,bib:-.279,belly:cream,back:shade(c,.862),side:shade(c,1.145)});
    if(!chip&&!p.form?.lair)dorsal(m,p,s);
    for(const d of sides){
      gills(m,skin,d,slate,1.157);
      if(!chip)for(let j=0;j<4;j++){
        const z=-.331+.12*j;
        plate(m,skin,z,d*1.112,.092,.231,j%2?shade(c,.751):shade(c,1.079),.019);
        if(!m.coarse)marking(m,skin,[[z-.059,d*.954,.001],[z,d*.841,.021],[z+.041,d*.722,.001]],slate);
      }
      marking(m,skin,[[.42,1.481*d,.001],[.458,1.734*d,.015],[.497,1.962*d,.002]],ink);
      marking(m,skin,[[.244,1.154*d,.001],[.339,1.179*d,.027],[.394,1.363*d,.002]],shade(c,.567));
    }
    return;
  }
  const width=s.lamp?1.051:s.blue?.893:s.whale?1.012:.944;
  const base=s.snake?.103:s.sword?.059:s.koi?.034:0;
  const taper=s.lamp?.689:s.snake?.713:s.whale?.884:s.sword?.574:s.blue?.68:.673;
  const body=contour(m,[[-.5,0,base,base],[-.431,r*.29,-h*.291+base,h*.288+base],
    [-.339,r*.577,-h*.586+base,h*.536+base],[-.243,r*.796,-h*.773+base,h*.814+base*.67],
    [-.117,r*width,-h*.953,h*.959+base*.481,.072],[.043,r,-h,h,.079],
    [.182,r*.961,-h*.953,h*.846,s.whale?.139:.049],
    [.295,r*.841,-h*.816,h*.749,.051],[.371,r*taper,-h*.634,h*.578,-.041],
    [.429,r*(taper-.181),-h*.373,h*.314,-.14],[.487,r*.158,-h*.157,h*.152,-.151],
    [.517,0,.017,.017]],c,{n:22,belly:s.whale?cream:k,bib:s.whale?-.122:-.468,
    side:shade(c,1.155),back:shade(c,.856)});
  if(s.whale){
    // Flush against the skin at every detail level, including when the
    // coral breaks. The old blush disappeared inside the broad forehead.
    for(const d of sides){
      rosette(m,body,.413,d*1.337,.033,.312,0xe16186,0xff8997);
      if(!m.coarse)for(let i=-1;i<=1;i++){
        const z=.41+.012*i;
        m.sweep([1.171,1.285,1.41].map((a,j)=>
          [...body(z+.005*j,d*a,.009).slice(0,3),j===1?.004:.002,0xffc9a8]),5);
      }
      for(let i=0;i<(m.coarse?4:8);i++){
        const z=.199-i*.066;
        rosette(m,body,z,d*(.957+.142*Math.sin(i*1.749)),.025,.067,0x8fdaff);
        if(!m.coarse)rosette(m,body,z-.014,d*1.275,.013,.037,0x67bdef);
      }
    }
    if(!chip)for(const d of sides) {
      for(let i=0;i<5;i++){
        const a=d*(.072+.227*i);
        const outline=[];
        for(let j=0;j<=8;j++){
          const t=j/8;
          outline.push([...body(.458-.611*t,Math.PI+a*(.923-.343*t),.003).slice(0,3),
            .002+.005*Math.sin(t*Math.PI),0xd4beaf]);
        }
        if(!m.coarse)m.curve(outline,5);
      }
      coral(m,d*.187,.262,.011,.761,d>0?0xf171a3:gold);
      coral(m,d*.249,.189,-.101,.619,d>0?0xffae32:pink);
    }
  }else{
    if(!chip&&!(s.snake&&p.form?.lair))dorsal(m,p,s);
    scales(m,p,s,chip,body);
  }
  if(s.koi&&!s.green||s.sword&&!s.lair||s.snake||s.blue)
    m.group(0,h*.934,.136,.013,()=>coronet(m,.134,s.blue?ice:red));
}

function sight(m,p,s,chip) {
  const {r}=s;
  for(const d of sides){
    const x=r*d*(s.blue?.552:.582);
    const y=s.lamp?.11:.096;
    if(s.blue&&!chip) {
      m.group(x,y-.017,.361,d*.563,()=>{
        m.ellipsoid(0,0,-.009,.119,.114,.043,gold,13,8);
        m.ellipsoid(0,0,.001,.111,.108,.041,0x258aec,13,8);
        m.ellipsoid(0,0,.009,.094,.096,.039,0x7cdfff,12,8);
        gaze(m,.008*d,.004,.034,.079,1.081,0x9f4b14,.158,.617);
      });
      m.group(d*r*.937,.066,.142,d*1.284,()=>{
        m.block(0,0,0,.184,.184,.067,brass,.021);
        m.block(0,0,.022,.164,.164,.058,gold,.016);
        m.block(0,0,.043,.135,.135,.044,0x143678,.011);
        gem(m,0,0,.059,.093,ice);
      },1,.006,.687);
    }else {
      if(s.lamp||s.snake)m.ellipsoid(x,y,.376,.063,.062,.043,s.snake?0xff5721:0xffc048,10,6);
      if(s.shark){
        gaze(m,.214*d,.076,.354,.052,.683,0x4f6a83,.818,.847);
        blush(m,.242*d,-.009,.332,.042,.788,0xf28989);
        continue;
      }
      if(s.whale){
        gaze(m,d*.211,.104,.409,.049,1.141,0x33405f,.459,.882);
        continue;
      }
      const radar=s.koi?.047:.052;
      gaze(m,x,y,s.lamp||s.snake?.392:.373,radar,1.236,ink,.551);
      if(!s.lamp)blush(m,d*r*.736,y-.073,.337,.041,.743);
    }
  }
}
function buoy(m){
  m.group(0,-.15,-.036,.434,()=>sculpture(m,'lifebuoy',q=>{
    surface(q,finish.cloth,()=>{
      const pts=[];
      for(let i=0;i<=40;i++){
        const t=i*tau/40;
        pts.push([.18*Math.sin(t),.18*Math.cos(t),0,.05,(Math.floor(i/5)%2)?cream:0xec3621]);
      }
      q.sweep(pts,12);
      if(q.coarse)return;
      const rope=[];
      for(let i=0;i<=48;i++){
        const a=i*tau/48,grip=.243-.013*Math.cos(a*4);
        rope.push([Math.sin(a)*grip,Math.cos(a)*grip,.012,.006,0xeac58d]);
      }
      q.sweep(rope,5);
      for(let i=0;i<4;i++)q.group(0,0,0,0,()=>{
        q.curve([[0,.188,.045,.012,cream],[0,.219,.038,.012,cream],
          [0,.238,.016,.013,cream],[0,.219,-.019,.012,cream]],6);
        bead(q,0,.199,.047,.008,brass);
      },1,0,i*tau/4);
    });
  }),1,1.336);
}
function lure(m,p){
  const x=-.167+.076*Math.sin(p.t*3.121),y=.279+.052*p.prep-.027*p.drive;
  const z=.614+.081*p.drive-.054*p.prep;
  m.curve([[0,.231,.167,.029,slate],[x*.321,.432,.25,.021,slate],[x,.493,.462,.014,slate],
    [x,.415,z,.011,slate],[x,y+.112,z,.009,gold]],8);
  m.group(x,y,z,0,()=>{
    joint(m,p,2,.121,-.011,.044,.179,chip=>{
      if(chip)return;
      const x2=.373+.052*p.beat,y2=.078-.023*p.drive;
      m.curve([[0,.123,0,.013,brass],[.168,.254,.011,.014,brass],[x2,.254,.024,.011,gold],
        [x2,y2+.091,.026,.009,gold]],7);
      m.group(x2,y2,.026,0,()=>lampion(m,p),.713,.036,-.486*p.beat);
      lampion(m,p);
    });
  },1,.382*p.drive,.347*p.beat);
}
function lampion(m,p){
  const glow=p.windup?0xff5c31:p.rage?0xff9d31:0xffda57;
  m.lathe([[-.151,.011,.012,red],[-.092,.033,.031,brass],[-.086,.064,.064,gold],[-.071,.07,.07,red],
    [-.052,.076,.076,glow],[0,.096,.096,gleam],[.055,.071,.071,glow],[.076,.063,.063,red],
    [.09,.063,.063,gold],[.102,.037,.037,brass],[.131,.017,.016]],11,true);
  for(let j=0;j<6;j++)m.group(0,0,0,j*1.0472,()=>{
    m.curve([[0,-.073,.066,.007,brass],[0,0,.098,.006,gold],[0,.073,.066,.007,brass]],5);
  });
  bead(m,0,.013,.092,.016,cream);
  m.frustum(0,-.147,0,.026,.013,.071,red,8);
}

function barbels(m,p,s,chip){
  if(chip)return;
  for(const d of sides){
    const length=s.green?.437:.399;
    m.curve([[.044*d,-.023,.476,.019,brass],[.166*d,-.016,.537,.018,gold],
      [.213*d,-.152,.592,.015,gold],[.305*d,-.179+.055*p.beat,.507,.013,gold],
      [d*length,-.117+.103*p.beat,.342,.009,gleam],[d*(length-.069),-.077+.096*p.beat,.307,.002,gleam]],7);
  }
}
export function reef(m,p) {
  const {key,t,c,drive,beat,prep}=p;
  const whale=key==='coral_leviathan',lamp=key==='lantern_maw',blue=key==='sunken_sapphire';
  const shark=key==='sentosa_megalodon',sword=key==='todak_king',snake=key==='toman_tyrant';
  if((sword||snake)&&!p.form?.lair)return surfaceHunter(m,p,sword);
  const green=key==='crown_of_currents',koi=green||key==='arowana_emperor';
  const r=whale?.407:shark?.381:lamp?.336:koi?.274:.248;
  const high=whale?.348:shark?.327:lamp?.303:koi?.276:.258;
  const s={whale,lamp,blue,shark,sword,snake,koi,green,r,high,lair:p.art==='lair_todak_king'};
  const emperor=koi&&!green&&!p.form?.lair;
  const lean=beat*.171-(whale||shark?.186:sword?.387:.309)+.301*drive;
  if((sword&&!s.lair||snake)&&!p.maim){
    breaker(m,p,sword);
  }
  m.group(0,(whale||shark?.469:.487)+.056*beat+.097*prep,.213*drive-.113*prep,lean,()=>{
    joint(m,p,0,-.172,.119,-.11,.163,chip=>
      sculpture(m,(p.form?.id||key)+'/flank/'+c+'/'+chip,q=>shell(q,p,s,chip)));
    breakwater(m,p,s);
    sail(m,p,s);
    if(s.lair)for(const d of sides){
      m.curve([[.221*d,.037,0,.021,red],[.218*d,.016,-.188,.044,red],
        [.176*d,-.011,-.31,.051,0xec381d],[.147*d,-.113,-.391,.014,0xff8155]],6);
    }
    if(whale&&!p.spent){
      coral(m,.171,.243,-.113,.848,0xff976c);
      coral(m,-.178,.228,-.12,.714,0xdb6eda);
    }
    if(green&&!p.spent)m.group(0,.163,-.147,-1.391,()=>{
      cresting(m,0,.017,0,1.252,0x166786,ice);
      cresting(m,.137,.043,-.116,.907,0x38b6d1,cream);
    });
    const swing=Math.sin(t*5.27)*.379+drive*.673-.436*prep;
    if(lamp)hookedTail(m,p);
    else m.group(0,blue?.064:.011,-.312,whale?0:s.lair?-.286*swing:-swing,()=>{
      const tail=chip=>{
        if(s.lair&&!chip){
          const flare=.048*Math.sin(5.57*t);
          m.curve([[0,.043,.122,.156,c],[.027,-.177,-.012,.111,c],
            [.046,-.284,.263,.087,c],[.119,-.261,.428,.069,red],[.134,-.186,.5,.006,red]],10);
          scroll(m,.126,-.265,.43,1,.811,red,0xf78142,.121,.47);
          for(const d of sides){
            const x=d*.193+flare;
            m.curve([[.062,-.26,.266,.067,red],[d*.14,-.309,.329,.065,0xec381d],
              [x,-.271,.456,.031,gold],[x+d*.053,-.183,.517,.001,cream]],9);
          }
          return;
        }
        if(koi&&!green&&!emperor&&!chip)for(const d of sides){
          const hue=d>0?0xed531e:0xffbd4b;
          scroll(m,d*.057,0,-.188,d,.767,hue,cream,d*.774,d*.947);
        }
        m.curve([[0,0,0,r*.55,c],[0,.011,-.151,.093,c],[0,.013,-.217,.056,c]],10);
        if(!chip)m.group(0,.014,-.196,-swing*.481,()=>p.form?.lair?caudal(m,p,s):green?fork(m,p):blue?sapphireTail(m,p):emperor?silkTail(m,p):tailLobes(m,p,s));
      };
      if(whale)tail(false);
      else if(s.lair)joint(m,p,1,.072,-.234,.327,.157,tail);
      else joint(m,p,koi?2:1,.049,.034,-.32,.173,tail);
    },1,whale?swing*.643:.16-.184*drive,whale?1.571:.049);
    for(const d of sides){
      if(emperor){
        cheekFolds(m,p,d);
        if(!p.maim)knots(m,p,d);
      }else sideFin(m,p,s,d,shark?buoy:null);
      if(green&&!p.form?.lair&&!p.maim)cascade(m,p,d);
      if(koi&&!green&&!emperor&&!p.maim)for(let i=0;i<2;i++)
        m.curve([[.196*d,.024,.145-i*.133,.037,0xf2a635],[d*.299,-.134,.051-i*.161,.069,0xf26d20],
          [d*.32,-.266,-.166-i*.099,.048,gold],[d*.274,-.206,-.335-i*.09,.003,cream]],8);
    }
    const eyes=chip=>sculpture(m,'eyes/'+key+'/'+chip,q=>sight(q,p,s,chip));
    if(blue)joint(m,p,2,-.15,.083,.432,.118,eyes);
    else eyes(false);
    if(whale){
      joint(m,p,1,0,-.012,.49,.109,chip=>{
        if(drive>.168&&!chip){
          m.ellipsoid(0,-.035,.488,.104,drive*.078,.046,ink,12,7);
          if(drive>.465)m.ellipsoid(0,-.035-drive*.038,.521,.059,drive*.028,.013,0xdd466d,10,5);
        }else frown(m,0,-.021,.491,.099);
      });
      joint(m,p,2,0,.477,.049,.108,chip=>{
        if(!chip)m.group(0,.319,.063,.096,()=>sculpture(m,'coral/antlers',reefCrown));
      });
    }else if(koi){
      joint(m,p,1,0,-.029,.52,.119,chip=>{
        frown(m,0,-.057-.016*drive,.48,.097);
        barbels(m,p,s,chip);
        if(!green&&!chip)gem(m,0,.017,.481,emperor?.067:.047,teal);
      });
    }else if(sword){
      joint(m,p,2,0,.021,.707,.128,chip=>{
        const l=chip?.551:1.011;
        m.sweep([[0,.043,.377,.067,c],[0,.049,.521,.046,0x244994],[0,.104,l,.002,ice]],9);
        m.rod(0,.082,.466,0,.109,l,.007,ice,6);
        m.ellipsoid(0,-.057,.479,.083,.046+.052*drive,.034,ink,10,7);
        m.sweep([[0,-.109,.417,.047,cream],[0,-.099-.086*drive,.633,.002,cream]],8);
      });
    }else if(blue)frown(m,0,-.038,.489,.074);
    else{
      const r=lamp?.226:snake?.156:.168;
      m.group(0,lamp?-.029:-.011,.412,0,()=>{
        joint(m,p,lamp?1:2,0,-.068,.06,r,chip=>fangs(m,p,r,chip,lamp?0xf1cfb3:cream,lamp,shark));
      });
    }
    if(lamp)lure(m,p);
  },1,.226*drive-.126-.25*prep,.107*beat+.159*drive);
}
