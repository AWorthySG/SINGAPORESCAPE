import { plate, bowl, dip, mat, egg, lime, cucumber, chilli, herbs, mound, prawnCurl, shade, sides, bead,
  toast, soy, orange, mango, coconut, pea, mint, fish, border, coffee, red, sambal } from './table.js';
import { ikanBilis, sambalPaste, skewer, slicedChicken } from './ingredients.js';
import { finish as F, surface } from '../../preview-3d/surfaces.js';

const grain={
  mint_rice_bowl:[0x47988c,0xd7e1a4],
  chicken_rice:[border,0xffecb1],
  myrtle_quail_rice:[0x824687,0xf9dfb0],
  spice_biryani:[0xb95329,0xffba4b],
  nasi_lemak:[0x368652,coconut],
  boar_rendang:[0x994326,0xffe7ae],
};
const noodles=['prawn_bee_hoon','laksa','char_kway_teow'];
export function hasRice(id){return id in grain||noodles.includes(id)||id==='sea_grape_kerabu'||id==='satay';}

function roast(m,x,y,z,angle,c,size=1) {
  m.group(x,y,z,angle,()=>{
    m.ellipsoid(0,.073,0,.167,.116,.187,c,11,7);
    for(let i=-2;i<=2;i++){
      const u=i*.047;
      m.rod(-.069,.188-u*u*1.67,u-.013,.082,.183-u*u*1.59,u+.017,.007,shade(c,.73),4);
    }
    m.sweep([[0,.091,.016,.119,c],[.018,.117,.155,.077],[.084,.191,.295,.031]],8);
    m.rod(.079,.187,.27,.121,.222,.34,.029,coconut,7);
    for(const d of sides)bead(m,.126+d*.023,.234,.353,.031,coconut);
  },size);
}

function platter(m,id) {
  const [trim,tint]=grain[id];
  if(id==='mint_rice_bowl'){
    bowl(m,trim);
    mound(m,0,.234,0,tint,.492,.262);
    cucumber(m,-.147,-.305,4,.512);
    for(let i=0;i<5;i++)herbs(m,.317*Math.sin(i*1.11),.525,.281*Math.cos(i*1.11),i%2?mint:pea);
    egg(m,0,.534,0);
    return;
  }
  plate(m,trim);
  if(id!=='chicken_rice')mat(m);
  const biryani=id==='spice_biryani',quail=id==='myrtle_quail_rice',lemak=id==='nasi_lemak';
  const centre=biryani||quail;
  mound(m,centre?0:-.185,.162,centre?-.061:-.139,tint,centre?.39:.248,centre?.177:.251);
  if(biryani){
    for(let i=0;i<13;i++){
      const a=i*2.398;
      m.ellipsoid(.327*Math.sin(a),.321,.328*Math.cos(a)-.042,.033,.023,.047,i%2?orange:soy,7,4);
    }
    roast(m,.135,.353,-.087,-.52,0xbd4c22,1.078);
    egg(m,-.209,.372,.085);
    lime(m,.242,.195,.339);
    herbs(m,-.229,.339,-.175);
    chilli(m,-.108,.185,.374,-.44);
  }else if(quail){
    for(const d of sides){
      roast(m,.147*d,.325,-.108,.388*d,0xa7451d,.831);
      for(let i=0;i<4;i++)bead(m,d*(.201+.032*i),.278,.261+.051*Math.sin(i*2.064),.044,0x72264c);
    }
    herbs(m,0,.327,.169);
    dip(m,-.026,.416,0x7f2548);
  }else if(lemak){
    egg(m,.256,.194,-.173,true);
    cucumber(m,-.335,.163,2);
    ikanBilis(m);
    sambalPaste(m);
    chilli(m,-.185,.434,-.119);
  }else if(id==='chicken_rice'){
    slicedChicken(m);
    herbs(m,.203,.286,-.098);
    cucumber(m,-.331,.158,3);
    dip(m,.039,.422,sambal,.153);
  }else{
    for(let i=0;i<9;i++){
      const a=i*2.39996,r=Math.sqrt(i/9)*.197;
      m.group(.226+Math.cos(a)*r,.312-i*.011,Math.sin(a)*r,a,()=>{
        m.block(0,0,0,.187,.116,.145,i%2?soy:coffee,.041);
        m.rod(-.069,.058,0,.08,.06,0,.009,toast,4);
      });
    }
    chilli(m,.216,.374,0);
    herbs(m,-.209,.426,-.131);
    cucumber(m,-.273,.188,3);
    dip(m,.113,.376,sambal);
  }
}

function beeHoon(m,id) {
  const laksa=id==='laksa',dark=id==='char_kway_teow';
  const y=laksa?.432:.193;
  if(laksa)bowl(m,red,0xf06e24);
  else plate(m,dark?0x528454:border);
  const c=laksa?0xffdc96:dark?0xa84924:0xffebbf;
  for(let i=0;i<18;i++){
    const path=[],base=2.39996*i;
    const r=.127+.293*(i%7)/7;
    const n=laksa?23:14;
    for(let k=0;k<=n;k++){
      const j=k*14/n,a=base+j*.361,w=r+.085*Math.cos(j*.879+i*.32);
      const depth=laksa?.045+.037*Math.sin(i*3.31):0;
      path.push([w*Math.sin(a),y+.031*Math.sin(j*1.17+i)+.134-.272*r-depth,w*Math.cos(a),dark?.039:laksa?.022:.019,shade(c,.86+.096*(i%4))]);
    }
    surface(m,F.wet,()=>m.sweep(path,6));
  }
  if(!dark){
    for(const d of sides)prawnCurl(m,.268*d,y+(laksa?.057:.139),d*.112,d*.77);
    egg(m,-.141,y+(laksa?.073:.117),.242);
    if(!laksa)lime(m,.32,y+.054,-.307);
    else {
      for(const d of sides)m.group(d*.096,y+.063,-.329,d*.34,()=>{
        surface(m,F.earth,()=>{
          m.block(0,0,0,.145,.111,.156,0xdb8027,.032);
          m.block(0,.049,0,.111,.021,.124,0xffc766,.009);
          for(let j=0;j<9;j++)m.ellipsoid(.041*Math.sin(j*2.49),.058,
            .044*Math.cos(j*1.764),.011,.004,.008,0xb65822,5,3);
        });
      },1,d*.301,.174);
      // Shredded laksa leaf scattered across the broth.
      surface(m,F.leaf,()=>{
        for(let i=0;i<25;i++){
          const a=i*2.4,r=Math.sqrt((i+.4)/25)*.492;
          const x=r*Math.sin(a),z=r*Math.cos(a);
          m.group(x,.425,z,a,()=>m.ellipsoid(0,0,0,.008,.005,.039,i%2?0x3d6416:0x689725,5,3));
        }
      });
    }
  }else{
    for(let i=0;i<16;i++){
      const a=2.39996*i,r=Math.sqrt((i+1)/16)*.416;
      m.group(Math.sin(a)*r,y+.123,Math.cos(a)*r,a,()=>{
        if(i%3===0)m.frustum(0,0,0,.065,.069,.036,red,9);
        else if(i%2)m.block(0,0,0,.074,.036,.086,mango,.014);
        else m.sweep([[0,0,-.096,.012,pea],[0,.035,0,.024],[0,.013,.097,.009]],5);
      });
    }
    prawnCurl(m,-.112,y+.146,.103,-.727);
    for(let i=0;i<6;i++)bead(m,.15*Math.cos(i),y+.136,.29*Math.sin(i),.031,soy);
  }
  herbs(m,0,y+(laksa?.139:.169),0,pea);
  chilli(m,.043,y+(laksa?.146:.177),-.089,-.365);
}

function skewers(m) {
  plate(m,border,false);mat(m);
  for(let i=0;i<5;i++){
    m.group(.08*(i-2),.218+.024*(i%2),-.023,-.293-.216*(i-2),()=>skewer(m,i));
  }
  dip(m,.342,.204,0xad5624,.179);
  cucumber(m,-.447,.048,2,.194);
}
function salad(m) {
  plate(m,pea);
  for(let i=0;i<18;i++){
    const a=i*2.39996,r=Math.sqrt(i/18)*.471;
    m.group(Math.cos(a)*r,.265-.172*r,Math.sin(a)*r,a,()=>{
      if(i%4===0)m.block(0,.056,0,.155,.106,.15,i%3?0xff9d81:fish,.033);
      else{
        m.sweep([[0,0,-.117,.016,pea],[0,.041,0,.015],[0,.092,.122,.009]],5);
        for(let j=0;j<6;j++){
          const u=j/6;
          bead(m,j%2?-.031:.031,.032+.092*u,-.084+.22*u,.043,(i+j)%3?0x6baf39:0xa9d356);
        }
      }
    });
  }
  lime(m,-.221,.353,-.195);
  chilli(m,-.024,.433,.053,.55);
  herbs(m,.094,.384,-.051);
}
export function riceDish(m,id){
  if(id==='satay')skewers(m);
  else if(id==='sea_grape_kerabu')salad(m);
  else if(noodles.includes(id))beeHoon(m,id);
  else platter(m,id);
}
