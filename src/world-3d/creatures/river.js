import {toadBack,toadFace,throatSac,toes,foldedLeg} from './amphibian.js';
import {coilSkin} from '../bosses/scutes.js';
import {throat} from '../bosses/belly.js';
import {scaledHead} from './saurian.js';
import { hood, frogCloak, shellTiles, scalePattern } from './riverTrim.js';
import { contour,marking,rosette as spot } from './contour.js';
import { dark, gold, pearl, sides, shade, swoop } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';
import { rosette, blossom, leaf } from '../field/details.js';

export function frog(m,p) {
  const {t,hit,step,key}=p;
  const moss=key==='moss_cape_frog',lemon=key==='lemon_tree_frog',pine=key==='pinepool_toad',drain=key==='drainpipe_croaker';
  const flying=key==='malayan_flying_frog',ember=key==='cauldron_toad';
  const amber=p.art==='amberfoot_glider',plum=p.art==='wildform_malayan_flying_frog',dew=key==='dewdrop_paddler';
  const c=lemon?0xffce34:pine?0xac7645:ember?0xab4233:plum?0xb0679e:amber?0x9dc41e:drain?0x82952a:p.c;
  const light=shade(c,1.34),pads=flying?0xf47816:dew?0x74ddff:light;
  const hop=Math.max(0,step*.222)+.165*Math.sin(p.swing*3.142);
  const y=.269+.023*Math.sin(t*5)+hop;
  m.group(0,y,.141*hit,0,()=>{
    const throatColour=ember||drain?0xffb326:lemon||dew||amber?0xffed89:pearl;
    const puff=(drain?.048:.019)*(.84+Math.cos(t*5))+(drain?.039:.008)+(p.windup?.043:0);
    toadBack(m,c,throatColour,.012);
    m.group(0,.139,.107,0,()=>toadFace(m,c,throatColour,{frown:ember||pine}));
    frogCloak(m,p,c);
    m.group(0,-.052,0,0,()=>throatSac(m,throatColour,puff));
    for (const d of sides) {
      m.group(0,-.255,0,0,()=>foldedLeg(m,d,c,pads,p.hit));
      const x=d*(.283+(flying?.223:0)*Math.max(0,step)+(flying||dew?.107:0)+.092*hit),z=.24+hit*.243;
      if(flying||dew) {
        m.tri([d*.314,-.073,-.131],[x,-.135,z],[.187*d,.02,.093],shade(c,1.28));
        m.curve([[.183*d,.01,.095,.012,pearl],[.26*d,-.061,.13,.019],[x,-.152,z,.008]],5);
      }
      const v=-.201+Math.max(0,d*step*.108)+hit*.136;
      m.curve([[.181*d,.051,.037,.057,c],[d*.276,-.052,.015,.058,c],
        [x*.968,(v-.087)*.5,z-.097,.044,light],[x,v,z,.028,c]],8);
      toes(m,x,v,z,d,pads,flying||dew);
    }
    const lip=.126;
    m.ellipsoid(0,lip,.366,.104,.034+.036*hit,.023,dark,10,6);
    m.ellipsoid(0,lip-.021,.381,.073,.026,.014,0xef6761,9,5);
    if (hit>0) m.sweep([[0,.118,.366,.031,0xff8a87],[.061,.104,.391+.402*hit,.03,0xf46b7d],[.038,.118,.412+.652*hit,.02,0xff9486]],6);
    if (moss) {
      rosette(m,0,.248,-.128,.433,0x609d32,7,.223);
      for(const d of sides) leaf(m,d*.041,.301,-.132,d*1.4,.189,0xaad238,1.201);
    }
    if (ember) for(let i=0;i<9;i++) {
      const a=i*2.39;
      m.frustum(Math.cos(a)*.208,.223-i*.014,-.159+Math.sin(a)*.091,.117,.019,.219,ember?i%2?gold:0xe94a36:i%2?0x7c432a:0xb57e46,6);
    }
  },1,.08*hit);
}

export function terrapin(m,p) {
  const {t,hit,step,key}=p;
  const wave=key==='tideline_terrapin',sail=key==='sailcloth_turtle',sky=key==='cloudstep_tortoise',anchor=key==='anchorback';
  const tea=key==='blacktea_terrapin',reef=key==='rose_reef_turtle',cress=key==='watercress_terrapin';
  const tiled=key==='my_tile_terrapin',stone=p.art==='breakwater_shellback',red=p.art==='wildform_tideline_terrapin';
  const sea=sail||reef||anchor||key==='hawksbill_turtle', cap=stone?0x715779:red?0xb64b28:tiled?p.k:sky?0xaccdee:reef?0xc73f61:wave?0xdca74a:tea?0x763822:sail?0x25538e:anchor?0x29465c:sea?0xaf532e:0x6c9337;
  const c=stone?0x28bfa4:red?0xffb773:key==='hawksbill_turtle'?0xf3ae52:sky?0x88c2e5:reef?0xeb909c:sail?0x69c0ca:sea?0xdba244:p.c,rim=tiled?gold:sky||sail||reef?pearl:shade(cap,1.505);
  const y=.246+.02*Math.sin(t*4)+Math.abs(step)*.052;
  m.group(0,y,.064*hit,0,()=>{
    m.ellipsoid(0,.011,.026,.378,.166,.422,c,10,6);
    m.lathe([[-.095,0,0,pearl],[.006,.462,.492,rim],[.062,.463,.481,cap],
      [.254,.317,.358,cap],[.319,.196,.211,cap],[.326,0,0]],12,true);
    shellTiles(m,p,cap,rim);
    if(!stone&&(sky||cress||reef))for(let j=0;j<9;j++) {
      const a=.7854*j,r=j===8?0:.319;
      m.group(r*Math.sin(a),j===8?.306:.188,r*Math.cos(a),a,()=>{
        m.ellipsoid(0,0,0,.127,sky?.147:.056,.154,sky?0xfaf4e9:shade(cap,1.176+.1*(j%2)),7,5);

        if (sky) bead(m,0,.097,.06,.063,pearl);
        if (reef) bead(m,0,.041,.068,.035,j%2?0xfa7584:pearl);
        if (cress&&j<8) leaf(m,0,0,0,.094,.158,0x60962b,1.768,.46);
      },1,j===8?0:.749);
    }
    for (const d of sides) for(const u of sides) {
      const q=d*u*step,x=d*(sea?.367:.268),z=u*.241+.097*q;
      if (sea) m.group(x,-.076,z,.712*d*u,()=>{
        m.group(0,0,0,u<0?Math.PI:0,()=>{
          const fin=contour(m,[[-.177,0,.01,.01],[-.091,.068,-.073,.064],
            [.018,.112,-.061,.067],[.151,.105,-.039,.047,.03,c,-.025*d],
            [.27,.052,-.032,.021,0,c,-.104*d],[.359,0,-.038,-.038,0,c,-.179*d]],
            c,{n:10,back:shade(c,1.119),belly:rim});
          if(!m.coarse)for(let i=0;i<4;i++)spot(m,fin,.033+.056*i,(i%2?.61:-.36)*d,
            .021,.373,rim,shade(cap,.772));
        });
      },1,.348*Math.sin(t*5+u)+q*.267);
      else {
        const base=-.174+Math.max(0,q*.076);
        m.group(x,base,z,0,()=>{
          m.lathe([[-.071,0,0,cap,.065],[-.061,.109,.094,shade(c,.692),.067],
            [-.017,.115,.125,c,.046],[.039,.102,.1,c,.024],
            [.078,.08,.078,c],[.132,.085,.091,c,-.019,0,-.029*d],
            [.181,.111,.094,c,-.017,0,-.073*d],[.229,0,0,c,-.026,0,-.113*d]],10,true,true);
          for(let j=-1;j<=1;j++)m.sweep([[j*.05,-.016,.113,.027,rim],
            [j*.053,-.017,.164-.016*j*j,.022,pearl],[j*.062,-.045,.206-.025*j*j,.002,pearl]],5);
        });
      }
    }
    const z=.499+.205*hit,y=.063+.043*Math.cos(t*2)-hit*.039;
    m.curve([[0,-.021,.229,.122,c],[0,-.018,.359,.12,c],
      [0,y-.026,z-.065,.097,c],[0,y,z,.111,c]],11);
    m.group(0,y,z,.089*Math.sin(t*3.21),()=>{
      scaledHead(m,'turtle',c,rim,shade(c,1.321),.12+hit*.87);
      if(key==='hawksbill_turtle')for(const d of sides)for(let j=0;j<3;j++)
        m.ellipsoid(.128*d,.023-j*.023,-.059+j*.036,.01,.017,.016,cap,7,5);
    },sea?1.124:1.232,-.08+.225*hit);
    if(sail) {
      m.rod(0,.224,-.047,0,.821,-.047,.022,0x875328);
      m.tri([-.282,.369,-.049],[-.019,.381,-.06],[-.017,.787,-.059],pearl);
      m.tri([.266,.344,-.054],[.027,.377,-.041],[.026,.689,-.039],0xf26b47);
      m.tri([0,.769,-.05],[0,.866,-.05],[.177,.824,-.068],gold);
    }
    if(reef) {
      for(let i=0;i<4;i++) {
        const x=.167*Math.cos(i*1.571),z=.17*Math.sin(i*1.571);
        blossom(m,x,.343,z,.141,i%2?0xf4a2ac:0xff5d7e);
      }
      blossom(m,0,.404,0,.166,0xff718c);
    }
    if(cress||tea) for(const d of sides) leaf(m,0,.351,0,d*1.571,.193,0x80b732,1);
    if(anchor) {
      m.rod(0,.497,-.12,0,.421,.132,.037,gold);
      m.rod(-.146,.489,-.085,.146,.489,-.085,.025,gold);
      for(const d of sides) swoop(m,[[0,.421,.127],[.146*d,.392,.111],[.212*d,.39,.041]],.039,gold);
    }
  });
}

export function snake(m,p) {
  const {key,hit,t,step}=p;
  const gilt=key==='ancient_naga',vine=key==='pepper_vine_snake',cloud=key==='cloudscale_viper';
  const fire=key==='ember_thread', band=key==='banded_krait'||fire, porcelain=key==='porcelain_krait';
  const crown=key.includes('cobra')||gilt,slim=key==='oriental_whip_snake',sharp=key.endsWith('viper')||gilt;
  const c=slim?0x89c428:key==='spitting_cobra'?0x493130:key==='paradise_tree_snake'?0x6faf28:gilt?0x138459:cloud?0x208379:porcelain?0x3658b0:band?0x2e2838:p.c;
  const k=key==='paradise_tree_snake'?0xf5772d:key==='cinnamon_kukri'?0x7e4031:porcelain?0xf5f4ed:cloud?0x369f71:gilt?0x239967:band?fire?0xfa6431:gold:shade(c,1.254);
  const a=Math.sin(t*3),r=slim?.069:.108;
  const x=.132*a+.055*step, y=.805+.049*Math.sin(t*3)-.294*hit,z=.198+.368*hit;
  const path=[];
  for(let i=0;i<=19;i++) {
    const angle=i*.414-2.21,q=.457-i*.013+.035*Math.cos(i*.993);
    const size=r*Math.min(1,i*.29);
    const b=[q*Math.cos(angle),size+i*.007,q*.768*Math.sin(angle)-.063,size,i%4<2?c:k];
    path.push(b);
    if(i>4&&i%3===1&&vine) {
      const [x,y,z]=b;
      bead(m,x,y+r*.894,z,.036,0xda3e23);
    }else if(i>3&&i%2&&!band&&!slim)scalePattern(m,p,b[0],b[1],b[2],r,angle,c);
  }
  const base=path[path.length-1];
  const turn=[.201,.288,-.111,r*1.056,c];
  path.push(turn);
  coilSkin(m,path,band?k:pearl);
  const neck=[base,turn,[.106,.365-.044*hit,-.031,r,k],
    [-.024-.082*hit,.47-hit*.106,.035,r*.966,c],
    [-.096+.046*a,.58-hit*.198,z*.391,r*.855,band?k:c],
    [x*.49-.086,.686-hit*.243,z*.786,r*.872,band?k:c],[x,y,z,r,c]];
  if(band)m.curve(neck,12);
  else throat(m,neck,pearl);
  m.group(x,y,z,0,()=>{
    if(crown)hood(m,p,c,gilt);
    const type=slim?'whip':gilt||sharp?'viper':crown?'cobra':'python';
    scaledHead(m,type,c,k,band?k:pearl,hit,{fork:.147+.049*Math.sin(t*6.647)+.15*hit});
    for(const d of sides){
      if(vine)leaf(m,d*.088,.053,.015,1.971*d,.185,0x8ebf42,.15);
      if(gilt)m.curve([[d*.087,.073,-.016,.035,gold],[.113*d,.156,-.079,.024,gold],
        [.129*d,.252,-.134,.001,0xffeb8b]],7);
    }
    if(gilt){
      m.group(0,.095,.057,0,()=>badge(m,0,0,0,.051,gold),1,-.644);
      m.curve([[0,.079,.049,.034,gold],[0,.146,-.014,.027],
        [0,.167,-.118,.015],[0,.221,-.173,.001]],8);
    }
  },slim?.733:gilt?1.211:1.089,.192*hit-.061);
}

export function gecko(m,p) {
  const {key,t,hit,step}=p;
  const tile=key==='tessera_gecko',wall=key==='shelter_gecko'||tile,flare=key==='changeable_lizard'||key==='sunstone_agama';
  const fern=key==='fern_sail_lizard',c=tile?0x1e947e:fern?0x5c9829:p.c,k=tile?0xffce36:shade(c,1.413);
  const y=.211+.032*Math.cos(4*t),a=.111*Math.sin(t*4.2);
  m.group(0,y,.109*hit,0,()=>{
    // The tail tapers continuously past the hip and curls up into a fine tip.
    m.curve([[0,.009,-.146,.134,c],[.023,-.014,-.313,.099,c],
      [.11,-.046,-.479,.078,k],[.239,-.079,-.553,.067,c],
      [.407,-.081,-.543,.061,k],[.532+a*.5,-.049,-.437,.055,c],
      [.583+a*.7,.024,-.351,.042,c],[.573+a,.134,-.291,.037,k],
      [.526+a,.221,-.244,.031,c],[.448+a,.273,-.206,.024,c],
      [.38+a,.279,-.173,.015,k],[.349+a,.241,-.138,.001,k]],9);
    const back=contour(m,[[-.413,0,-.014,-.014],[-.26,.131,-.097,.1],
      [-.109,.163,-.123,.132],[.015,.157,-.121,.147],[.149,.142,-.098,.145],
      [.241,.107,-.059,.142],[.331+.107*hit,.112,.013,.184],
      [.391+.107*hit,0,.104,.104]],c,{n:16,belly:k,bib:-.332});
    for(const d of sides){
      marking(m,back,[[-.296,1.218*d,.002],[-.166,1.162*d,.032],
        [.036,1.231*d,.03],[.119,1.126*d,.023],[.257,1.067*d,.003]],k);
      if(!m.coarse)for(let i=0;i<7;i++)
        spot(m,back,-.244+i*.077,d*(.414+.24*(i%2)),.031,.215,i%2?shade(c,.653):k);
    }
    for (const d of sides) for (const u of sides) {
      const x=d*.273,z=u*.205+d*step*u*.081,v=-.168+.061*Math.max(0,d*u*step);
      m.curve([[d*.114,0,.133*u,.05,c],[d*.183,.011,.132*u,.071,c],
        [x,-.036,z-.087,.046,c],[x*1.159,v*.74,z-.048,.034,k],[x*1.21,v,z,.028,k]],8);
      for(let j=-1;j<=1;j++) {
        const end=[x*1.341+j*.073,v-.011,z+.108-j*j*.028];
        m.curve([[x*1.186,v+.013,z-.027,.021,c],[x*1.207+.023*j,v,z+.033,.018,k],
          [x*1.315+j*.051,v-.004,z+.074-j*j*.016,.013,c],[...end,.008,k]],5);
        if(wall)m.ellipsoid(...end,.022,.013,.027,k,7,5);
      }
    }
    for(let j=-3;j<=3;j++) {
      const z=.083*j,y=.139-.008*j*j;
      if(fern||flare) m.group(0,y,z,0,()=>m.frustum(0,.08,0,.076,.003,fern?.238:.139,fern?0xb1d644:gold,5),1,-.491);
      if(wall)for(const d of sides)spot(m,back,z,1.521*d,.022,.207,j%2?k:tile?0x175993:0xff993b);
    }
    if(fern||flare)for(let i=0;i<5;i++) {
      const a=.174-i*.115;
      for(const d of sides)m.curve([[.071*d,.114,a,.035,fern?0x3e741a:0xca4526],
        [.124*d,.181-i*.017,a-.083,.058,fern?0x97ba31:0xfd7121],
        [.127*d,.197-i*.025,a-.264,.002,fern?0xcde837:gold]],7);
    }
    const z=.314+hit*.115;
    m.group(0,.123,z,0,()=>{
      if(flare)for(let i=0;i<13;i++) m.group(0,0,-.086,0,()=>{
        m.frustum(0,.197,0,.087,0,.199,i%2?0xf89036:0xee4a33,5);
      },1,-.333,i*.4833);
      scaledHead(m,wall?'gecko':'skink',flare?0xf4672c:c,k,k,.053+hit*.61);
      if(tile&&!m.coarse)for(let j=-1;j<=1;j++)
        m.ellipsoid(.048*j,.108-.009*j*j,.001,.021,.012,.023,j?k:0xef893b,7,4);
    },wall?1.161:1.08,.142*hit);
  });
}
