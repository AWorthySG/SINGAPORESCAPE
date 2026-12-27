import {throat} from '../bosses/belly.js';
import {vane} from './detail.js';
import { hood, frogCloak, shellTiles, scalePattern } from './riverTrim.js';
import { eye, cheek, dark, gold, pearl, sides, shade, swoop } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';
import { rosette, blossom, leaf } from '../field/details.js';

function face(m,z,y,x,r,angry,smile=true) {
  for (const d of sides) {
    eye(m,x*d,y,z,r,angry);
    cheek(m,x*d*1.31,y-r,z-r*.375,r*.61);
    if (smile) m.rod(0,y-.087,z+.031,d*.059,y-.059,z+.028,.012,dark,6);
  }
}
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
    m.ellipsoid(0,0,-.031,.317,.251,.314,c,11,6);
    m.ellipsoid(0,.131,.105,.332,.201,.254,c,11,6);
    frogCloak(m,p,c);
    const balloon=(drain?.064:.024)*(.76+Math.cos(t*5))+(drain?.065:.012)+.043*(p.windup?1:0);
    m.ellipsoid(0,-.028,.153,.218+balloon,.18+balloon*.541,.186+balloon,ember||drain?0xffb326:lemon||dew||amber?0xffed89:pearl,10,6);
    for (const d of sides) {
      const joint=[d*.314,-.073,-.131];
      m.ellipsoid(...joint,.164,.173,.178,c,8,6);
      m.rod(...joint,.337*d,-.169,-.267,.071,light,6);
      m.ellipsoid(d*.351,-.207,-.141,.126,.057,.211,pads,8,5);
      const x=d*(.283+(flying?.223:0)*Math.max(0,step)+(flying||dew?.107:0)+.092*hit),z=.24+hit*.243;
      if(flying||dew) {
        m.tri([d*.314,-.073,-.131],[x,-.135,z],[.187*d,.02,.093],shade(c,1.28));
        m.curve([[.183*d,.01,.095,.012,pearl],[.26*d,-.061,.13,.019],[x,-.152,z,.008]],5);
      }
      const v=-.201+Math.max(0,d*step*.108)+hit*.136;
      m.rod(d*.226,.037,.03,x,v,z,.065,c,7);
      for(let i=-1;i<=1;i++){
        const end=[x+i*(flying?.104:.073),v-.044,z+.097-.032*i*i];
        m.rod(x,v,z,...end,.023,pads,6);
        bead(m,...end,flying||dew?.049:.031,pads);
      }
      m.ellipsoid(.161*d,.263,.191,.131,.131,.118,c,9,6);
      bead(m,.152*d,.27,.267,.089,0xffcb3e);
      if(pine||moss||ember||drain)for(let i=0;i<3;i++) bead(m,d*.268,.107-i*.046,-.072-i*.063,.044,i%2?light:shade(c,.66));
    }
    face(m,.317,.269,.149,.061,ember||pine,false);
    const lip=drain?.209:.145;
    m.ellipsoid(0,lip,.366,.104,.045+.034*hit,.022,dark,10,6);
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
        m.ellipsoid(0,0,.107*u,.116,.065,.249,c,8,5);
        bead(m,.042*d,.047,.201*u,.039,shade(c,1.503));
        bead(m,-.049*d,.044,.142*u,.027,rim);
      },1,.348*Math.sin(t*5+u)+q*.267);
      else {
        const base=-.174+Math.max(0,q*.076);
        m.rod(x,-.023,z,x,base,z+.035,.083,c);
        m.ellipsoid(x,base,z+.054,.115,.072,.131,c,8,5);
        for(let j=-1;j<=1;j++) bead(m,x+.05*j,base-.024,z+.169-.02*j*j,.027,pearl);
      }
    }
    const z=.499+.205*hit,y=.063+.043*Math.cos(t*2)-hit*.039;
    m.rod(0,.041,.342,0,y,z,.12,c,7);
    m.ellipsoid(0,y,z,.194,.184,.192,c,10,6);
    m.ellipsoid(0,y-.057,z+.071,.163,.111,.139,shade(c,1.432),9,6);
    face(m,z+.159,y+.043,.089,.044,anchor);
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
    const angle=i*.414-2.21,q=.428-i*.011;
    const size=r*Math.min(1,i*.29);
    const b=[q*Math.cos(angle),size+i*.007,q*Math.sin(angle)-.063,size,i%4<2?c:k];
    path.push(b);
    if(i>4&&i%3===1&&vine) {
      const [x,y,z]=b;
      bead(m,x,y+r*.894,z,.036,0xda3e23);
    }else if(i>3&&i%2&&!band&&!slim)scalePattern(m,p,b[0],b[1],b[2],r,angle,c);
  }
  const base=path[path.length-1];
  const turn=[.201,.288,-.111,r*1.056,c];
  path.push(turn);
  m.curve(path,12);
  const neck=[base,turn,[.106,.365-.044*hit,-.031,r,k],
    [-.024-.082*hit,.47-hit*.106,.035,r*.966,c],
    [-.096+.046*a,.58-hit*.198,z*.391,r*.855,band?k:c],
    [x*.49-.086,.686-hit*.243,z*.786,r*.872,band?k:c],[x,y,z,r,c]];
  if(band)m.curve(neck,12);
  else throat(m,neck,pearl);
  m.group(x,y,z,0,()=>{
    if(crown) hood(m,p,c,gilt);
    m.ellipsoid(0,0,.073,.221,.159,.21,c,13,8);
    m.ellipsoid(0,-.082,.143,.184,.083,.164,band?k:pearl,11,7);
    for (const d of sides) {
      eye(m,.124*d,.034,.238,.047,sharp||crown);
      bead(m,.039*d,.004,.277,.014,dark);
      if(sharp||crown)m.curve([[d*.091,-.069,.267,.024,pearl],
        [d*.088,-.132,.283,.024,pearl],[d*.062,-.188,.27,.001,pearl]],8);
      if(!m.coarse)m.group(d*.146,.086,.135,.917*d,()=>{
        for(let i=-1;i<=1;i++)vane(m,.032*i,.019,.009-.007*i*i,.028,.054,
          c,shade(c,1.28),.14*d,.025);
      });
      if(vine) leaf(m,d*.088,.083,.055,1.971*d,.185,0x8ebf42,.15);
      if(gilt) m.group(.101*d,.099,0,0,()=>m.frustum(0,.131,0,.052,.001,.251,gold,7),1,-.651,-.292*d);
      m.curve([[0,-.099,.276,.014,0x892338],[0,-.111,.365+.061*hit,.013,0xec504f],
        [d*.037,-.122,.402+.089*hit,.007,0xff877a],[d*.049,-.119+.012*a,.427+.111*hit,0]],6);
    }
    if(gilt) {
      badge(m,0,.136,.173,.082,gold);
      m.curve([[0,.12,.152,.041,gold],[0,.201,.05,.046],[0,.243,-.123,.005]],8);
    }
    if(slim)m.curve([[0,.011,.169,.114,c],[0,.037,.307,.069],[0,.078,.421,.002]],8);
  },slim?.739:1,.192*hit);
}

export function gecko(m,p) {
  const {key,t,hit,step}=p;
  const tile=key==='tessera_gecko',wall=key==='shelter_gecko'||tile,flare=key==='changeable_lizard'||key==='sunstone_agama';
  const fern=key==='fern_sail_lizard',c=tile?0x1e947e:fern?0x5c9829:p.c,k=tile?0xffce36:shade(c,1.413);
  const y=.211+.032*Math.cos(4*t),a=.111*Math.sin(t*4.2);
  m.group(0,y,.109*hit,0,()=>{
    m.sweep([[0,.013,-.16,.139,c],[.081,0,-.372,.127,k],[.214,-.046,-.521,.093,c],
      [.423,-.071,-.483,.068,k],[.567+a,-.014,-.312,.046,c],[.539+a,.137,-.111,.026,k],[.453+a,.19,-.098,.006,k]],8);
    m.ellipsoid(0,0,0,.214,.15,.347,c,11,6);
    m.ellipsoid(0,-.031,.116,.182,.132,.276,k,10,6);
    for (const d of sides) for (const u of sides) {
      const x=d*.273,z=u*.205+d*step*u*.081,v=-.168+.061*Math.max(0,d*u*step);
      m.curve([[d*.114,0,.133*u,.05,c],[d*.183,.011,.132*u,.071,c],
        [x,-.036,z-.087,.046,c],[x*1.159,v*.74,z-.048,.034,k],[x*1.21,v,z,.028,k]],8);
      for(let j=-1;j<=1;j++) {
        const end=[x*1.341+j*.044,v-.011,z+.087-j*j*.027];
        m.rod(x*1.21,v,z,...end,.018,c,5);
        if(wall) bead(m,...end,.024,k);
      }
    }
    for(let j=-3;j<=3;j++) {
      const z=.083*j,y=.139-.008*j*j;
      if(fern||flare) m.group(0,y,z,0,()=>m.frustum(0,.08,0,.076,.003,fern?.238:.139,fern?0xb1d644:gold,5),1,-.491);
      if(tile||wall) for(const d of sides) bead(m,d*.135,y-.032,z,.031,j%2?k:tile?0x175993:0xff993b);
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
      m.ellipsoid(0,0,.032,.218,.178,.216,flare?0xf4672c:c,12,7);
      if(tile||wall)for(let j=-2;j<=2;j++)bead(m,.063*j,.162-.008*j*j,.027,.034,j%2?k:0xef893b);
      m.ellipsoid(0,-.059,.081,.197,.117,.182,k,9,5);
      face(m,.201,.043,.117,wall?.059:.047,flare);
    });
  });
}
