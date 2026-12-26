import { sides,tau,base,cream,white,plaster,stone,steel,glass,teak,red,brick,clay,wood,navy,
  sea,jade,slate,gold,brass,roof,bead,plank,blossom,rosette,loop } from '../ports/masonry.js';
import { awning } from '../ports/trade.js';
import { cycle } from '../ports/quarters.js';
import { bank } from '../city/vistas.js';
import { ripple } from '../city/shore.js';
import { shelter,terrace } from '../city/estates.js';
import { court,floors,gable,gateway,sign,sky,lime,blue,pink,teal,orange,peach,fern,violet } from './common.js';

// The sloping Potong Pasir roof, number 316 rainbow, Simei mural and
// other neighbourhood signatures sit on the same bay grid as their flats.
const blocks={
  brickland:[5,6,4,0xe07e42,'KEAT HONG'],macpherson:[4,6,5,0xcd5633,'corridors'],
  bedok_north:[6,6,6,teal,'shops'],tampines_east:[4,5,6,plaster,'cycle'],
  simei:[5,5,4,peach,'mural'],redhill:[4,5,4,pink,'portico'],
  commonwealth:[7,7,7,0xec6c43,'ten'],marine_terrace:[5,6,5,sky,'sunshade'],
  bedok_south:[4,5,6,brick,'cycle'],choa_chu_kang_west:[5,6,6,blue,'link'],
  bukit_batok_west:[5,6,4,peach,'shops'],pasir_ris_east:[5,3,4,blue,'wave'],
  tampines_north:[5,7,5,lime,'topaz'],elias:[6,3,4,0xbc703e,'sail']
};

function people(m,x,z,colour) {
  m.ellipsoid(x,.409,z,.251,.237,.048,colour,8,5);
  m.ellipsoid(x,.726,z,.224,.238,.057,teak,9,5);
  m.ellipsoid(x,.679,z+.047,.177,.166,.049,plaster,9,5);
  for(const d of sides)bead(m,x+d*.063,.701,z+.091,.021,slate);
  bead(m,x-.129,.878,z+.066,.053,gold);
}

function block(m,lod,id) {
  const [a,b,c,paint,detail]=blocks[id],h=detail==='ten'?.417:.431;
  court(m,lod);
  for(let i=0;i<3;i++){
    const x=(i-1)*1.021,n=[a,b,c][i],z=-.209-.178*Math.abs(i),y=.557+n*h;
    floors(m,lod,x,.494,z,.994,1.263,n,3,detail==='ten'?paint:cream,i===1?teal:glass,h,detail==='corridors'?'balcony':'bay');
    m.box(x,.362,z,.925,.443,1.083,navy);
    m.box(x-.415,y/2,z+.672,.121,y,.117,paint);
    if(detail==='topaz'){
      m.group(x,y-.071,z,0,()=>gable(m,lod,0,0,0,1.136,1.511,.363,teal,lime,fern));
      for(let j=0;j<3;j++)m.ellipsoid(x+.076,y-.473-j*.669,z+.719,.361,.121,.137,lime,7,4);
    }else if(!lod&&i!==2){
      m.frustum(x,y+.197,z,.206,.211,.209,plaster,8);
      m.frustum(x,y+.308,z,.233,.232,.056,slate,8);
    }
  }
  switch(detail) {
    case 'mural':
      m.box(0,.592,.562,2.756,.969,.317,white);
      for(let j=0;j<4;j++)people(m,(j-1.5)*.636,.721,[red,glass,violet,teal][j]);
      break;
    case 'portico':
      gateway(m,lod,0,.672,1.69,1.048,pink);
      gable(m,lod,0,1.271,.433,2.779,1.249,.992,0xe85473,pink,brick);
      gable(m,lod,0,1.026,.863,2.072,.896,.776,pink,cream,brick);
      break;
    case 'link':case 'sunshade':
      m.group(0,.137,.611,0,()=>shelter(m,lod,0,0,3.803,1.061,1.132,detail==='link'?blue:cream),.811);
      break;
    case 'cycle':
      m.group(0,.171,.716,0,()=>cycle(m,0,0,0,true,orange),1.228);
      break;
    case 'sail':
      m.box(0,.197,.631,2.207,.118,.699,sky);
      m.tri([-.55,.244,.682],[.381,.244,.707],[.542,1.419,.668],brass);
      m.tri([-.481,.247,.679],[.222,1.367,.688],[-.664,.533,.713],navy);
      break;
    case 'shops':
      m.box(0,.637,.683,2.67,.961,.328,teal);
      for(let i=-2;i<=2;i++)m.box(i*.501,.584,.866,.411,.693,.078,i%2?glass:gold);
      awning(m,0,1.215,.734,2.788,.489,id==='bedok_north'?red:sea,lod);
      break;
    case 'wave':
      for(let j=0;j<15;j++) {
        const p=i=>[-1.474+i*.195,1.222+.178*Math.sin(i*.418),.696];
        plank(m,...p(j),...p(j+1),.742,.139,sky);
      }
      for(const s of sides)m.box(.926*s,.541,.813,.085,.946,.093,steel);
      break;
    default:
      gateway(m,lod,0,.533,1.052,.861,paint);
      if(detail==='KEAT HONG')sign(m,0,1.242,.759,1.692,.411,detail,teak);
      else if(detail==='topaz'&&!lod)for(const s of sides)bank(m,s*.916,.582,.372,lod);
  }
}
function rainbow(m,lod){
  court(m,lod);
  floors(m,lod,0,.155,-.257,3.021,1.513,6,7,plaster,glass,.517);
  m.box(0,1.561,.559,1.83,2.858,.15,cream);
  const colours=[red,orange,gold,lime,sky,blue,violet];
  for(let i=0;i<7;i++)for(let j=0;j<12;j++){
    const at=(k,r)=>[1.019-r*Math.cos(k*.101),.314+r*Math.sin(k*.101),.645];
    const r=1.894-i*.126;
    m.quad(at(j,r),at(j+1,r),at(j+1,r-.129),at(j,r-.129),colours[i]);
  }
  sign(m,-.511,2.634,.629,.673,.391,'316',teak);
  if(!lod)m.group(.367,.16,.816,0,()=>cycle(m,0,0,0,false,brick));
}
function slopes(m,lod){
  court(m,lod);
  for(let j=-1;j<=1;j++){
    const h=2.566-j*.399;
    floors(m,lod,j*1.084,.161,-.041,.916,1.415,5-j,2,plaster,teal,.399);
    m.group(j*1.084,h-.316,-.041,0,()=>{
      for(const s of sides)m.tri([-.468,0,s*.709],[.459,0,s*.709],[.459,.801,s*.709],peach);
      m.box(.461,.356,0,.064,.751,1.414,peach);
      m.group(0,.416,0,0,()=>m.box(0,0,0,1.391,.114,1.704,clay),1,0,.689);
    });
  }
  if(!lod)cycle(m,0,.159,.966);
}
function linked(m,lod,id) {
  const skybridges=id==='bishan',water=id==='punggol_mrt',green=id==='admiralty';
  if(water)ripple(m,0,0,1.942,1.383,lod);
  else court(m,lod);
  for(const s of sides){
    for(let j=0;j<6;j++){
      const offset=water?.431+.215*j:skybridges?1.244-.094*j:.976;
      const w=green?1.698-.139*j:1.177;
      const z=green?.228-.143*j:water?.131-j*.137:-.247;
      m.box(s*offset,.408+.501*j,z,w,.496,.988,s<0?glass:teal);
      m.box(s*offset,.611+.501*j,z,w+.106,.118,1.169,white);
      if(!lod)for(const d of sides)m.box(s*offset+w*.211*d,.411+.501*j,z+.518,.051,.42,.063,cream);
      if((j+1)%2===0&&(water||green||skybridges&&j===5)){
        m.ellipsoid(s*offset,.756+.501*j,z+.278,w*.454,.173,.311,jade,9,4);
        if(!lod)for(let i=-1;i<=1;i++)bead(m,s*offset+i*.23,.811+.501*j,z+.484,.116,lime);
      }
    }
  }
  if(skybridges)for(let j=1;j<6;j+=2){
    m.box(0,.591+.501*j,-.242,1.702,.184,.681,white);
    m.box(0,.756+.501*j,-.242,1.702,.177,.411,sky);
  }
  if(!water)gateway(m,lod,0,.611,.761,.753);
}
function landed(m,lod,whiteHouse=false) {
  court(m,lod);
  const trim=whiteHouse?teak:brick;
  for(const s of sides) {
    const x=.763*s;
    floors(m,lod,x,.161,-.106,1.414,1.411,2,2,whiteHouse?white:plaster,teal,.841);
    gable(m,lod,x,1.923,-.117,1.673,1.786,.754,whiteHouse?slate:clay,cream,trim);
    if(whiteHouse)m.box(x,2.223,.791,.093,.617,.059,teak);
    for(const d of sides)m.box(x+.628*d,1.067,.642,.077,1.796,.086,trim);
    gateway(m,lod,x,.604,.623,.831,trim);
  }
  if(!lod)for(let i=-3;i<=3;i++)m.box(.145*i,.421,.943,.096,.578,.076,white);
}

function interchange(m,lod) {
  court(m,lod);
  floors(m,lod,.418,.444,-.476,2.066,1.052,5,4,cream,glass,.452);
  for(let i=-1;i<=1;i++){
    const x=i*1.109;
    shelter(m,lod,x,.373,1.113,.953,1.534,clay);
    m.box(x,1.161,.461,1.113,.453,.449,steel);
    m.box(x,1.181,.696,.981,.219,.037,sky);
    for(const d of sides)m.box(x+d*.44,1.181,.721,.062,.234,.041,red);
  }
}
export const residential={
  ...Object.fromEntries(Object.keys(blocks).map(id=>[id,[(m,l)=>block(m,l,id),3.842,
    .94+Math.max(...blocks[id].slice(0,3))*.43]])),
  hougang:[rainbow,3.821,3.511],potong_pasir:[slopes,3.833,3.562],
  siglap:[landed,3.823,2.781],tavistock:[(m,l)=>landed(m,l,true),3.873,2.81],
  tanah_merah:[interchange,3.779,2.861],
  ...Object.fromEntries(['punggol_mrt','bishan','admiralty'].map(id=>[id,[(m,l)=>linked(m,l,id),4.252,3.509]])),
  lentor:[(m,l)=>{
    court(m,l);
    for(let j=-1;j<=1;j++)terrace(m,l,1.044*j,-.236,1.031,1.226,j?6:7,j===0?glass:teal,plaster);
    floors(m,l,0,.167,.383,3.092,.827,1,6,cream,sky,.932);
    gateway(m,l,0,.826);
    for(const d of sides)m.ellipsoid(d*.941,1.213,.547,.631,.17,.263,fern,7,5);
  },3.814,3.844]
};
