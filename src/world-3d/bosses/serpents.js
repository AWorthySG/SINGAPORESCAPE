import { mangroveHydra } from './mangrove.js';
import { rig, joint, anchor, bead, crown, eyes, spike, badge, gem, shade, bell, blossom, arc, rosette,
  pink, teal, gold, brass, gleam, pearl, cream, dark, red, slate, ice, sides, moss, leaf, flame, toe } from './forms.js';
import { sails } from '../creatures/drakes.js';

function coils(m,p) {
  const {key,c,k,t,step,beat,accent,drive}=p;
  const cable=key==='cable_devourer',rock=key==='ubin_quarry_python',pepper=key==='pepper_viper',moon=key==='moonvine_empress';
  const lotus=key==='reservoir_serpent',rice=key==='krait_matriarch',shadeCoil=key==='eclipse_hydra';
  const r=cable?.083:.122;
  joint(m,p,moon?1:0,-.122,.299,-.219,.167,chipped=>{
    const path=[];
    for(let i=0;i<=26;i++) {
      const angle=-1.026+.379*i,u=i/26;
      const w=.446-.267*u+.041*drive;
      const x=w*Math.sin(angle),z=w*Math.cos(angle),y=.119+u*u*.198+.034*step*Math.cos(angle);
      const colour=(rice||pepper)&&i%6<3?k:i%4?c:shade(c,1.13);
      path.push([x,y,z,r*Math.min(1,(i+1)*.34)*(chipped&&i>=13&&i<16?.68:1),colour]);
      if(i%2===0&&rock) m.ellipsoid(x,y+.049,z,.13,.096,.118,i%4?c:k,7,5);
      if(key==='my_jetty_serpent'&&i%3===0) {
        m.ellipsoid(x,y+.112,z,.067,.018,.036,gold,7,4);
        bead(m,x,y+.127,z,.024,moss);
      }
      if(i%4===0&&shadeCoil) bead(m,x,y+.11,z,.028,pink);
      if(i%7===2&&pepper&&!p.spent) {
        leaf(m,x,y+.105,z,angle,.121,moss,.69);
        for(let j=-1;j<=1;j++) bead(m,x+.042*j,y+.119,z+.028*j,.046,j%2?red:brass);
      }
    }
    path.push([0,.341,-.016,r,c]);
    m.sweep(path,10);
  });
  if(lotus||cable||rock) joint(m,p,2,-.421,.217,.067,.112,chipped=>{
    const point=[-.433+.031*beat,.447+beat*.053,-.189];
    m.sweep([[-.305,.097,.187,.081,k],[-.439,.132,.069,.065,c],[-.494,.289,-.104,.059,k],[...point,chipped?.011:.045,c]],7);
    if(!chipped&&cable) {
      m.group(...point,0,()=>{
        m.frustum(0,.08,0,.078,.074,.134,gold,8);
        for(const d of sides)m.box(.038*d,.186,0,.023,.119,.024,dark);
      },1,-.51);
    }
    if(!chipped&&rock) rosette(m,-.312,.268,.028,.114,moss);
  });
}
function hood(m,p,root,x,y,z,main,n) {
  const {key,c,k,drive,t,accent,beat}=p;
  const hydra=n===3,lotus=key==='reservoir_serpent',moon=key==='moonvine_empress';
  const shadow=key==='eclipse_hydra',snake=key==='casuarina_coil',wire=key==='cable_devourer';
  const grain=key==='krait_matriarch',pepper=key==='pepper_viper';
  const r=hydra?.083:.121;
  const nodes=[[0,.27,-.086,r,c],[root,-.016+.395,-.012,r,k],[x*.821-.07,.526,.03,r,c],
    [x*.967-.063,y*.852,z*.629,r,grain?k:c],[x,y,z,r,c]];
  m.curve(nodes,9);
  m.curve(nodes.map(([x,y,z,r])=>[x,y,z+r*.516,r*.677,moon?cream:shade(k,1.432)]),8);
  m.group(x,y,z,.216*root,()=>{
    if(!hydra&&!pepper&&!moon&&!wire) {
      m.ellipsoid(0,-.028,-.101,.308,.241,.117,shade(c,.757),10,6);
      m.ellipsoid(0,-.042,-.069,.277,.219,.096,k,9,5);
      for(const d of sides) m.rod(d*.193,-.039,.008,.26*d,.117,-.031,.034,c,6);
    }
    m.ellipsoid(0,.018,.019,.257,.174,.221,c,11,7);
    m.ellipsoid(0,-.063,.139,.197,.091,.143,shade(k,1.47),9,6);
    const teeth=chipped=>{
      m.ellipsoid(0,-.068,.246,.11,.027+.053*drive,.049,dark,8,4);
      for(const d of sides)spike(m,d*.082,-.048,.259,.033,chipped?.034:.118,shadow?0x8536bd:pearl,2.913);
      if(!chipped)for(const d of sides)m.rod(0,-.103,.259,.044*d,-.126,.362+drive*.111,.011,0xeb526c,5);
    };
    if(main&&!moon)joint(m,p,1,0,-.053,.283,.102,teeth);
    else teeth(false);
    eyes(m,.139,.038,.192,.049,!lotus,shadow||wire?accent:null);
    if(main&&moon)joint(m,p,0,0,.014,.259,.136,chipped=>{
      for(const d of sides)if(!chipped||d<0)spike(m,d*.138,.143,.026,.052,.199,cream,-.644,-.478*d);
    });
    if(main&&key==='my_jetty_serpent') joint(m,p,2,0,.127,.143,.091,chipped=>{
      if(chipped)return;
      gem(m,0,.139,.164,.067,gold);
      for(const d of sides) m.curve([[.056*d,.134,.113,.014,gold],[.152*d,.108,.091,.018,gold],[.189*d,.091,.003,.004,gold]]);
    });
    if(main&&(hydra||snake||moon||grain||pepper))joint(m,p,2,0,.167,.007,.116,chipped=>{
      if(grain||pepper) {
        gem(m,0,.118,.181,.053,chipped?slate:accent);
        if(!chipped) for(let j=-1;j<=1;j++)spike(m,.081*j,.124,.01,.041,.117-j*j*.025,grain?gold:red,-.442,-.389*j);
      } else if(moon) {
        if(!chipped)blossom(m,.002,.191,.011,.195,pink);
      } else if(!chipped) {
        for(let j=-2;j<=2;j++) spike(m,.067*j,.131-.017*j*j,.014,.053,.173,accent,-.389,-j*.322);
        gem(m,0,.124,.177,.047,gold);
      }
    });
    if(shadow)for(const d of sides)spike(m,.19*d,.105,.004,.043,.204,k,-.517,-d*.342);
    if(lotus) {
      rosette(m,0,.161,.039,.263,moss,9,.262);
      blossom(m,0,.247,-.016,.138,pink);
    }
    if(moon){
      for(const d of sides)m.sweep([[.171*d,.111,.089,.023,k],[.274*d,.261,-.014,.016,pearl],[.34*d,.307,-.08,.003,pearl]],6);
    }
  },hydra?.766:1,.291*drive-.083,main?beat*.053:root*.456);
}

function serpent(m,p) {
  const many=p.key.endsWith('hydra'),moon=p.key==='moonvine_empress';
  coils(m,p);
  if(many)for(const d of sides) {
    const strike=d*p.step*.087+p.drive*(d<0?.194:.079);
    hood(m,p,d*.196,d*.32+.036*Math.cos(p.t*4+d),.711+.041*p.beat-strike,.079+strike,false,3);
  }
  const z=.121+p.drive*.39;
  const x=.11*p.beat+.037*p.step;
  const y=(many?.903:moon?.956:.79)-.176*p.drive+.039*p.prep;
  hood(m,p,-.075,x,y,z,true,many?3:1);
  if(moon) {
    m.group(x,y,0,0,()=>arc(m,0,0,-.192,.34,cream,16));
    for(const d of sides)blossom(m,.324*d,.321,-.062,.108,pink);
  }
}

function bronzework(m,p,broken) {
  const {key,light,t}=p;
  if(key==='id_songket_weaver'){
    if(!broken)for(let i=-1;i<=1;i++) {
      const w=Math.sin(t*4+i)*.034;
      m.curve([[-.23,.379+.044*i,.17,.012,gold],[-.109,.251+.047*i+w,.377,.013,gold],
        [.11,.259-.047*i+w,.393,.011,gold],[.26,.391-.044*i,.17,.012,gleam]],6);
      bead(m,.147*i,.288,.386,.036,i?gold:cream);
    }
  } else if(key==='censer_wyrm') {
    m.frustum(0,.281,.417,.109,.157,.137,brass,9);
    m.frustum(0,.358,.417,.171,.166,.046,gold,10);
    if(!broken)for(let j=0;j<3;j++)bead(m,.066*Math.cos(t*4+j),.393+j*.067,.414,.048,cream);
  } else if(key==='cinnabar_kiln') {
    m.ellipsoid(0,.273,.289,.151,.142,.043,brass,10,6);
    m.ellipsoid(0,.255,.316,.119,.097,.041,broken?slate:0xff9022,9,6);
    if(!broken)flame(m,0,.187,.373,.131,gold,t);
  } else if(key==='parade_midnight') {
    if(!broken)bell(m,0,.186,.416,.154);
  } else if(key==='jade_dragon'||key==='timah_drake') {
    if(!broken)bead(m,0,.289,.418,.112,light);
  } else if(key==='rift_tyrant') {
    if(!broken)badge(m,0,.371,.369,.135,0xd976ef,5);
  } else if(!broken) {
    gem(m,0,.316,.398,.081,gold);
    flame(m,0,.338,.432,.183,light,t);
  }
}

function dragon(m,p) {
  const {key,t,c,k,beat,drive,step,prep,rage}=p;
  const long=/zenith|eternal|censer|parade|first_light|songket/.test(key),golden=key==='dragon_of_first_light';
  const kiln=/kiln/.test(key),brick=key==='cinnabar_kiln',rift=key==='rift_tyrant';
  const leafed=key==='jade_dragon',crag=key==='timah_drake',basilisk=key==='glasshouse_basilisk';
  const y=.319+.048*Math.abs(step)+.017*beat;
  const headY=(long?golden?.991:.93:rift?.582:.622)-drive*.127+prep*.084;
  const headZ=(long?.173:.247)+drive*.233;
  const tailTip=[-.414+.098*Math.sin(t*4.5),long?.617:.462,-.386];
  const tail=chipped=>{
    m.sweep([[0,y,-.011,.175,c],[.091,.213,-.346,.167,c],[.011,.161,-.488,.156,c],[-.217,.234,-.573,.121,k],
      [-.396,.338,-.52,.101,c],[...tailTip,.067,k],[tailTip[0]+.082,tailTip[1]+.129,-.367,.014,k]],9);
    if(key==='zenith_long'&&!chipped)badge(m,...tailTip,.164,gleam,5);
    if (golden)flame(m,...tailTip,.239,red,t);
  };
  if(long) {
    const band=key==='parade_midnight'||key==='zenith_long'?ice:gold;
    const x=-.202-.041*beat;
    m.curve([[.053,.421,.026,.162,c],[x,.568,.026,.156,c],[x-.083,.714,.028,.151,c],
      [-.148,.81,.001,.136,k],[-.031,headY,.16,.149,c]],9);
    for(let j=0;j<4;j++)spike(m,x-.084,.531+.096*j,-.036,.069,.185,band,-1.101,.54);
    if(golden||key==='parade_midnight')for(const d of sides) {
      m.sweep([[0,.303,.041,.051,band],[d*.369,.387,.149,.041,k],[.389*d,.614,.133,.029,c],[.221*d,.804,.009,.007,band]],7);
    }
  }
  if(key==='zenith_long')joint(m,p,2,...tailTip,.131,tail);
  else tail(false);
  if(kiln&&!brick||rift) sails(m,p,rift?.511:.692,rift?0xde70e6:0xfe7e37,rift?0x8943c7:gold);
  joint(m,p,0,.149,y+.201,-.173,.164,chipped=>{
    m.ellipsoid(0,y,-.052,.294,.249,.393,c,11,6);
    for(let j=-2;j<=2;j++) {
      const z=j*.115-.116,v=y+.216-.014*j*j;
      if(!chipped||j>0)spike(m,0,v,z,.078,crag?.261:.151,brick?0xff7c37:k,-.632);
      for (const d of sides)if((!chipped||d<0)&&!rift) {
        m.ellipsoid(.191*d,v-.086,z,.104,.092,.087,j%2?k:shade(c,1.2),crag?6:8,4);
      }
    }
    if(!long)m.sweep([[0,y,.046,.161,c],[0,y+.049,.171,.188,c],[.088,y+.117,.207,.161,c],
      [.093,headY-.047,headZ-.051,.141,k],[0,headY,headZ,.106,c]],9);
    if(key==='id_songket_weaver') for(const d of sides) for(let j=0;j<4;j++)
      m.rod(.117*d,y+.217,.131-.104*j,.288*d,y+.016,.035-.097*j,.017,gold,5);
    if(brick)for(const d of sides) {
      m.frustum(.115*d,y+.372,-.163,.082,.085,.319,brass,8);
      m.frustum(.115*d,y+.501,-.163,.098,.105,.061,red,8);
      if(!p.spent)bead(m,.115*d,y+.603+.023*beat,-.167,.067,pearl);
    }
  });
  for(const d of sides)for(const b of sides) {
    const attack=d<0&&b>0,lunge=attack?drive:0;
    if(long&&b<0)continue;
    const paw=[d*.271,.076+.081*Math.max(d*step*b,0)+lunge*.111+.064*(attack&&prep||0),
      b*.207+d*b*step*.076+lunge*.272];
    const claw=chipped=>{
      m.rod(.207*d,y,b*.131,...paw,.091,c);
      toe(m,...paw,.107,c,chipped?slate:gold);
      if(!chipped)for(let j=-1;j<=1;j++) spike(m,paw[0]+j*.056,paw[1]-.029,paw[2]+.12,.028,.081,cream,1.486);
    };
    if(attack&&!basilisk)joint(m,p,1,...paw,.127,claw);
    else claw(false);
  }
  if(!basilisk&&key!=='zenith_long')joint(m,p,2,0,.311,.39,.116,chipped=>bronzework(m,p,chipped));
  m.group(0,headY,headZ,.127*beat,()=>{
    const base=golden?cream:c;
    m.ellipsoid(0,0,0,.263,.232,.196,base,11,6);
    m.ellipsoid(0,-.031,.167,.191,.125,.196,base,9,5);
    eyes(m,.147,.066,.167,.055,!leafed,rift||kiln?p.light:null);
    const jaw=chipped=>{
      m.ellipsoid(0,-.121,.21,.149,.073+.04*drive,.091,dark,9,5);
      m.ellipsoid(0,-.171-.076*drive,.193,.161,.049,.116,pearl,9,5);
      for (const d of sides) {
        bead(m,d*.071,.017,.334,.019,dark);
        spike(m,d*.083,-.083,.29,.029,chipped?.036:.112,pearl,2.96);
      }
    };
    if(basilisk)joint(m,p,1,0,-.104,.273,.096,jaw);else jaw(false);
    const crest=chipped=>{
      for(const d of sides) {
        m.sweep([[d*.148,.116,0,.074,k],[d*.212,.239,-.092,.051,k],
          [d*.213,.289,-.202,.033,pearl],[d*.163,.386,-.249,.003,cream]],7);
        if(!chipped) for(let i=0;i<(rift?1:4);i++) {
          m.group(.163*d,.113-.054*i,0,0,()=>{
            spike(m,0,0,0,.071,.259,i%2?k:p.accent,-1.271,-.662*d);
          },1,-.242*i);
        }
        if(long||golden) m.sweep([[.091*d,-.023,.273,.02,k],[.222*d,-.09,.413,.014,k],
          [.316*d,-.051,.318,.011,k],[.373*d,.061,.225+.043*beat,.002,k]],6);
      }
      if(leafed) for (let j=-2;j<=2;j++)leaf(m,0,.151,-.071,3.142+.517*j,.356,moss,.302);
      if(crag)for(let j=-2;j<=2;j++)spike(m,j*.064,.168,-.047,.071,.201-j*j*.021,brass,-.714,-j*.288);
      if(key==='zenith_long')crown(m,0,.231,.033,.154,gold,ice);
      if(basilisk&&!chipped)gem(m,0,.147,.144,.089,red);
      if(golden&&rage) flame(m,0,.168,-.069,.321,gold,t);
    };
    if(basilisk)joint(m,p,2,0,.192,.037,.148,crest);else crest(false);
  },1,drive*.28-prep*.193);
}

export const serpentsBosses={
  my_jetty_serpent:rig(serpent,1.176,1.107,0x1b8043,0xb1d531,gold),
  id_songket_weaver:rig(dragon,1.351,1.391,0x159683,0xf9c447,cream),
  reservoir_serpent:rig(serpent,1.105,1.16,0x71b035,0xc1e34a,pink),
  mangrove_hydra:mangroveHydra,
  eclipse_hydra:rig(serpent,1.193,1.201,0x521d59,0x9755bc,pink),
  ubin_quarry_python:rig(serpent,1.161,1.089,0x837362,0xb5a68c,moss),
  krait_matriarch:rig(serpent,1.078,1.124,0x28263b,0xf4b925,gold),
  casuarina_coil:rig(serpent,1.088,1.165,0x588029,0x84714a,0x993da9),
  cable_devourer:rig(serpent,1.05,1.024,0x175679,0x2d83ae,ice),
  pepper_viper:rig(serpent,1.11,1.131,0x432638,0xd03322,0xff7717),
  moonvine_empress:rig(serpent,1.163,1.353,0xc58cdb,0xeee0ee,0xfb71bd),
  glasshouse_basilisk:rig(dragon,1.124,1.012,0x1c985f,0x298eae,0xc83a69),
  timah_drake:rig(dragon,1.162,1.068,0x4c8a28,0x8c732b,0xffb631),
  dragon_kiln_wyrm:rig(dragon,1.416,1.057,0xb62b21,0xf4741f,0xffed61),
  rift_tyrant:rig(dragon,1.271,1.069,0xb548ab,0xf99be2,0xff7081),
  eternal_wyrm:rig(dragon,1.148,1.268,0x149478,0xff8c1c,gold),
  jade_dragon:rig(dragon,1.082,1.023,0x48ae70,0x92c34b,pearl),
  censer_wyrm:rig(dragon,1.131,1.262,0x368c8c,0xbe8046,red),
  zenith_long:rig(dragon,1.144,1.278,0x4265ae,0x94aadd,gleam),
  parade_midnight:rig(dragon,1.131,1.266,0x139087,0x794390,ice),
  dragon_of_first_light:rig(dragon,1.201,1.282,0xffebbd,0xf39c21,red),
  cinnabar_kiln:rig(dragon,1.206,1.132,0xc22d21,0xc56536,0xffa738),
};
