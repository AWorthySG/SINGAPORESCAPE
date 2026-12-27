import {jade,lime,red,slate,pearl,gold,jute,wood,cedar,grape,pink,glass,sides,shade,blossom,rosette,leaf,badge,stroke} from './details.js';
import {fieldArt} from '../paint/field.js';

export function scallop(m,x,y,z,a,size,c,lod) {
  m.group(x,y,z,a,()=>{
    const n=lod?4:8;
    for(let i=0;i<=n;i++){
      const b=(i/n-.5)*2.03;
      m.group(0,0,0,0,()=>{
        m.sweep([[0,0,0,.026,jute],[0,.138,.041,.031,c],
          [0,.25,.022,.051,i%2?c:shade(c,1.22)],[0,.289,.021,.008,jute]],6);
      },1-.16*Math.abs(b),-.287,b);
    }
  },size);
}
function coral(m,x,y,z,a,size,c,lod,curled=false){
  m.group(x,y,z,a,()=>{
    const n=lod?4:7;
    for(let i=0;i<n;i++){
      const s=i%2===0?-1:1;
      const dx=s*(.121+i*.038),h=.586-.026*i,v=(i%3-1)*.077;
      m.sweep([[0,.004,0,.062,shade(c,.681)],[dx*.407,.173,v*.5,.047,c],
        [dx*.935,.276,v,.041,c],[dx,h,v,.03,shade(c,1.243)],
        [dx+s*(curled?.117:.031),h+.046,v,.011,jute]],6);
      if(!lod){
        m.sweep([[dx*.96,.288,v,.029,c],[dx-s*.075,.348,v+.044,.025,c],[dx-s*.078,.411,v+.056,.017,shade(c,1.425)]],5);
        if(curled)stroke(m,[[dx,h,v],[dx+.107*s,h+.046,v],[dx+.164*s,h-.032,v],[dx+.107*s,h-.079,v]],.021,c,5);
      }
    }
  },size);
}
function oyster(m,x,y,z,scale,open,c,lod,withPearl){
  m.group(x,y,z,.177,()=>{
    for(let j=0;j<2;j++){
      m.group(0,.034,0,0,()=>{
        m.ellipsoid(0,.018,.154,.302,.071,.242,c,10,4);
        m.ellipsoid(0,.057,.16,.291,.031,.24,0xe7bc93,10,4);
        m.ellipsoid(0,.073,.16,.257,.023,.212,shade(c,1.563),9,4);
        if(!lod)for(let i=-3;i<=3;i++){
          const a=i*.374;
          m.ellipsoid(.266*Math.sin(a),.043,.145+.222*Math.cos(a),.057,.032,.041,0xd5ad8a,6,3);
        }
      },1,j?(open?-2.023:-.378):0);
    }
    if(withPearl){
      m.ellipsoid(0,.211,.143,.128,.128,.128,0xe8dcff,10,7);
      m.ellipsoid(-.043,.266,.233,.038,.032,.025,pearl,7,4);
    }
  },scale);
}
function kelp(m,lod,kind){
  if(kind==='grape_sea_garden'){
    for(let i=0;i<(lod?4:7);i++){
      const a=2.4*i;
      for(let j=0;j<6;j++){
        const r=.092+j*.056;
        m.ellipsoid(r*Math.sin(a),.603-.015*j*j,.83*r*Math.cos(a),.061,.076,.067,(i+j)%3?0x88b41f:0xbeca2d,7,4);
      }
    }
    return;
  }
  for(let i=0;i<(lod?5:10);i++){
    const a=i*2.4,tall=kind==='kelp_channel';
    m.group(.18*Math.sin(a),.091,.18*Math.cos(a),a,()=>{
      const row=[];
      for(let j=0;j<=6;j++) {
        const f=j/6;
        row.push([Math.sin(j*1.381)*.042,(tall?.653:.329)*f,.185*f*f,(j===6?.014:tall?.052:.098),j>3?0x9acd35:0x528321]);
      }
      m.sweep(row,6);
      if(!tall)leaf(m,0,.224,.067,.138,.211,i%2?lime:0xc9dc44,.527,.413);
    },1-.083*(i%3));
  }
}
function reef(m,o,lod){
  const id=o.objId,port=fieldArt(o).startsWith('port_');
  const c=port?0x17809f:/shell|lettuce|lagoon|grape|abalone/.test(id)?0xe4b06c:0x74614c;
  m.ellipsoid(0,.019,0,.546,.093,.466,c,11,4);
  for(let i=0;i<(lod?5:10);i++){
    const a=i*2.4;
    m.ellipsoid(.423*Math.sin(a),.079,.342*Math.cos(a),.103,.041+.031*(i%3),.093,i%2?c:shade(c,.729),6,4);
  }
  if(!lod)for(const d of sides)rosette(m,d*.367,.1,-.185,.226,jade,5,.641);
  switch(id){
    case 'oyster_bed':case 'pearl_oyster_reef':case 'abyssal_pearl_bed':{
      const dark=id==='abyssal_pearl_bed',main=id!=='oyster_bed';
      const shell=port?0x6f5298:dark?0x422c69:0x70543c;
      if(!dark)for(const d of sides)oyster(m,.191*d,.11,-.24,.871,false,shell,lod,false);
      oyster(m,0,.124,main?-.123:.021,1.28,main||port,shell,lod,main);
      break;
    }
    case 'abalone_shelf':
      coral(m,-.341,.093,-.134,0,.61,0xe25a54,lod);
      for(let i=0;i<3;i++)m.group((i-1)*.244,.161+i%2*.088,i%2?-.138:.119,i*.84,()=>{
        for(let j=0;j<5;j++)m.ellipsoid(0,j*.017,0,.219-j*.029,.067-j*.007,.14-j*.014,[slate,0xffb177,0x9a75cd,glass,0xffcbaa][j],9,4);
      },1,.381);
      break;
    case 'shell_shallows':
      scallop(m,-.149,.082,.063,.356,1.32,pink,lod);
      scallop(m,.221,.118,-.019,-.364,1.017,0xf29143,lod);break;
    case 'sea_lettuce_bed':case 'grape_sea_garden':case 'kelp_channel':
      kelp(m,lod,id);if(!lod&&id!=='sea_lettuce_bed')coral(m,-.33,.107,-.16,0,.684,red,true);break;
    case 'sapphire_grotto':case 'penyengat_glass_bed':case 'sea_glass_cove':{
      const gem=id==='sapphire_grotto',c=gem?0x1747c8:id==='penyengat_glass_bed'?0x1681ca:0x039979;
      for(let i=-2;i<=2;i++)m.group(i*.156,.11,.124*(i%2),i*.129,()=>{
        m.frustum(0,.153,0,.092,.126,.308,c,5);
        m.frustum(0,.366,0,.126,.002,.131,gem?0x6188ff:0x52d8d1,5);
        if(!lod)m.rod(.021,.309,.103,.006,.419,.008,.011,pearl,4);
      },1+i%2*.227,.191*i,-i*.325);
      if(gem)coral(m,.33,.118,.149,0,.348,pink,true);
      break;
    }
    case 'sunken_junk':
      for(let i=0;i<3;i++)for(const d of sides){
        m.box(0,.157+i*.088,d*(.149+.026*i),.855,.082,.056,i%2?wood:cedar);
        m.box(.419*d,.236,-.077,.047,.328,.331,wood);
      }
      m.rod(-.251,.091,-.037,-.333,.687,-.108,.041,wood);
      rosette(m,.227,.335,.218,.161,lime,5);break;
    case 'sunken_palace':
      m.group(.084,.251,-.04,.321,()=>{
        m.frustum(0,0,0,.118,.115,.558,0xe6b475,9);
        for(const d of sides)m.frustum(0,d*.25,0,.171,.171,.084,gold,9);
      },1.12,.057,-1.068);
      scallop(m,-.233,.129,.216,.272,.787,0xea8f49,lod);break;
    case 'moonlit_lagoon':
      for(const d of sides){
        const x=d*.207;
        m.ellipsoid(x,.237,0,.191,.184,.166,0xb994aa,9,6);
        const row=[];
        for(let i=0;i<22;i++){
          const a=i*.532,r=.011+i*.006;
          row.push([x+r*Math.sin(a),.26+r*Math.cos(a),.173-r*.18,.028,i%4?0xffc783:pearl]);
        }
        m.sweep(row,6);
      }break;
    case 'cowrie_reef':
      for(let i=0;i<5;i++){
        const a=i*2.4;
        m.group(.26*Math.sin(a),.164,.245*Math.cos(a),a,()=>{
          m.ellipsoid(0,0,0,.127,.099,.186,0xf1be83,8,5);
          m.ellipsoid(0,.088,0,.019,.013,.137,0x593324,7,4);
          if(!lod)for(const d of sides)for(let j=-1;j<=1;j++)m.ellipsoid(d*.083,.071,j*.061,.022,.014,.024,wood,6,3);
        });
      }break;
    case 'star_coral_trench':
      for(let i=0;i<4;i++){
        const a=i*2.32;
        m.group(.246*Math.sin(a),.129,.231*Math.cos(a),a,()=>{
          m.ellipsoid(0,0,0,.217,.088,.152,0x586044,7,4);
          badge(m,0,.046,.131,.193,0x463dc7,5);
        },1,-.913);
      }break;
    default:{
      const black=id==='black_coral_reef',dragon=id==='dragon_coral_reef',rift=id==='rift_shallows',purple=id==='empyrean_reef';
      coral(m,-.109,.106,-.086,.194,1.009,black?0x3f3247:dragon?0xe14a24:purple?0xb238bc:rift?0x983187:0xe63728,lod,dragon);
      coral(m,.224,.119,.078,-.48,.694,black?slate:dragon?red:purple?0x345af6:rift?grape:pink,lod);
      if(purple||port)scallop(m,-.178,.123,.212,.366,.601,0xf2ab61,lod);
    }
  }
}
export function dive(o,lod) {
  return [m=>reef(m,o,lod),1.133,.794,'reef',lod?null:(m,t)=>{
    for (let i=0;i<4;i++) {
      const p=(t*.65+i*.25)%1,r=.018+.027*p;
      m.ellipsoid(.301*Math.sin(i+t*2),.231+.594*p,.281*Math.cos(i),r,r,r,pearl,6,4);
    }
  }];
}
