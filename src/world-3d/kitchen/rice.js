import { plate, bowl, dip, mat, egg, lime, cucumber, chilli, herbs, mound, prawnCurl, shade, sides, bead,
  gold, pearl, toast, rice, soy, orange, mango, calamansi, coconut, pea, mint, fish, border, coffee, red, sambal } from './table.js';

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
    egg(m,.204,.223,-.109,true);
    cucumber(m,-.335,.163,2);
    for(let i=0;i<8;i++){
      m.group(-.063+.038*i,.19,.316+.053*Math.sin(i),i,()=>{
        m.ellipsoid(0,0,0,.026,.017,.104,i%2?coffee:toast,7,4);
        bead(m,0,.009,-.064,.014,pearlescent);
      });
    }
    for(let i=0;i<11;i++)bead(m,.247+.038*(i%3),.201+i*.004,.211+.059*Math.cos(i*2.3),.054,sambal);
    chilli(m,-.185,.434,-.119);
  }else if(id==='chicken_rice'){
    for(let i=0;i<5;i++){
      m.group(.147+.037*i,.212,-.267+.112*i,.32,()=>{
        m.block(0,0,0,.212,.1,.132,fish,.034);
        m.block(0,.062,0,.22,.038,.129,toast,.017);
        m.rod(-.078,.085,0,.046,.085,.011,.009,soy,4);
      });
    }
    herbs(m,.216,.309,-.068);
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
const pearlescent=0xedd5ac;

function beeHoon(m,id) {
  const laksa=id==='laksa',dark=id==='char_kway_teow';
  const y=laksa?.432:.193;
  if(laksa)bowl(m,red,0xf06e24);
  else plate(m,dark?0x528454:border);
  const c=laksa?0xffdc96:dark?0xa84924:0xffebbf;
  for(let i=0;i<18;i++){
    const path=[],base=2.39996*i;
    const r=.127+.293*(i%7)/7;
    for(let j=0;j<15;j++){
      const a=base+j*.361,w=r+.085*Math.cos(j*.879+i*.32);
      path.push([w*Math.sin(a),y+.031*Math.sin(j*1.17+i)+.134-.272*r,w*Math.cos(a),dark?.039:laksa?.028:.019,shade(c,.86+.096*(i%4))]);
    }
    m.sweep(path,5);
  }
  if(!dark){
    for(const d of sides)prawnCurl(m,.235*d,y+.139,d*.117,d*.77);
    egg(m,-.146,y+.117,.236);
    if(!laksa)lime(m,.32,y+.054,-.307);
    else for(const d of sides)m.block(d*.139,y+.11,-.294,.139,.113,.13,toast,.029);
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
  herbs(m,0,y+.169,0,pea);
  chilli(m,.043,y+.177,-.089,-.365);
}

function skewers(m) {
  plate(m,border,false);mat(m);
  for(let i=0;i<5;i++){
    m.group(.076*(i-2),.216+.024*(i%2),-.023,-.293-.216*(i-2),()=>{
      m.rod(0,0,-.449,0,0,.573,.013,rice,6);
      for(let j=0;j<4;j++){
        const z=j*.123-.327;
        m.block(0,0,z,.113,.082,.14,j%2?0xae4d1f:0xde7321,.035);
        m.rod(-.044,.039,z,.043,.046,z+.028,.011,coffee,4);
      }
    });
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
