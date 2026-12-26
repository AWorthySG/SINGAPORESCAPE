import {plate,mat,egg,herbs,bowl,chilli,prawnCurl,toast,pea,coffee,orange,mango,
  coconut,rice,sambal,red,border} from './table.js';
import {collection} from '../items/collections.js';
import {shade,bead,hoop,leaf,badge,teak,wood,pearl,gold,jade,sides,tau} from '../items/materials.js';

const meals=new Set(['crispy_chicken_burger','golden_fries','potato_curry_puff','red_bean_pancake',
  'raincap_soup','meat_pie','fish_pie','half_boiled_eggs','salted_egg_chicken','goat_milk_pudding',
  'buffalo_curd','honey_kaya_toast','rice_vermicelli','kway_teow','dried_shrimp']);
export function fromPantry(id){
  const role=collection(id)?.role;
  return meals.has(id)||role==='spice'||role==='filling'||role==='herb';
}
function takeaway(m,id) {
  if(id==='golden_fries'){
    m.lathe([[.021,0,0,red],[.027,.203,.117,red],[.312,.256,.171,red],[.536,.29,.173,mango,0,.144],
      [.56,.297,.179,rice,0,.142],[.561,.28,.165,0xffda61,0,.149],[.147,.214,.114,coffee],[.124,0,0]],12);
    for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)m.group(j*.092,.526,i*.088,.461*i,()=>{
      const h=.602+.07*Math.cos(i*4+j);
      m.block(0,0,0,.077,h,.061,shade(0xffb61c,1.055+.082*i),.014);
      m.box(0,h*.494,0,.065,.009,.054,0xffda7d);
    },1,i*.184,-.192*j);
    m.ellipsoid(0,.218,.15,.127,.119,.031,pearl,12,5);
    badge(m,0,.219,.187,.087,gold,6);
    return;
  }
  plate(m,red,false);
  m.group(0,.147,-.054,0,()=>{
    m.frustum(0,.061,0,.323,.369,.121,toast,20);
    m.frustum(0,.117,0,.369,.351,.031,coconut,18);
    for(let j=0;j<13;j++)m.group(0,.137,0,tau*j/13,()=>{
      m.ellipsoid(0,0,.324,.107,.039,.102,j%2?pea:0x83bc31,8,4);
    });
    m.ellipsoid(0,.232,0,.392,.139,.369,0xb5531e,18,8);
    for(let j=0;j<47;j++)m.group(0,.233+Math.sin(j*4.192)*.066,0,j*2.399,()=>{
      m.ellipsoid(0,0,.354,.041,.043,.046,j%3?0xda7b26:0xfaac43,6,3);
    });
    m.box(0,.349,0,.582,.029,.596,mango);
    m.frustum(0,.378,0,.319,.349,.048,sambal,15);
    m.ellipsoid(0,.457,0,.391,.184,.382,toast,17,9);
    for(let j=0;j<51;j++){
      const a=j*2.4,r=Math.sqrt(j/51)*.328;
      m.ellipsoid(r*Math.cos(a),.46+.184*Math.sqrt(1-r*r/.154),r*Math.sin(a),.017,.011,.031,coconut,5,4);
    }
  });
}
function pie(m,id) {
  const puff=id==='potato_curry_puff',bean=id==='red_bean_pancake';
  plate(m,puff?pea:bean?coffee:border);mat(m);
  if(puff){
    for(let i=0;i<3;i++)m.group(-.056,.164,.229*i-.257,.366*i,()=>{
      for(let j=0;j<14;j++){
        const a=tau*.5*j/13;
        bead(m,.321*Math.cos(a),.02+.201*Math.sin(a),.024,.045,0xc76e2a);
      }
      m.lathe([[0,0,0,wood],[.018,.307,.09,toast],[.094,.268,.086,toast],[.162,.201,.069,toast],
        [.20,0,0,mango]],14,true);
    },1,.521);
  }else if(bean){
    for(let i=0;i<3;i++)m.group(0,.22+i*.137,0,i*.324,()=>{
      for(const d of sides)m.ellipsoid(0,d*.046,0,.314,.054,.291,toast,14,5);
      m.frustum(0,0,0,.268,.274,.042,0x69192f,14);
      for(let j=0;j<7;j++)bead(m,.281*Math.sin(j),.003,.253*Math.cos(j),.021,0x71203b);
    });
  }else{
    const meat=id==='meat_pie';
    m.frustum(0,.243,0,.252,.332,.19,meat?teak:0x456995,20);
    hoop(m,0,.337,0,.339,.022,pearl,19);
    m.ellipsoid(0,.342,0,.327,.088,.334,toast,18,6);
    for(let j=0;j<20;j++)m.group(0,.351,0,tau*j/20,
      ()=>m.ellipsoid(0,0,.314,.058,.049,.038,0xc47524,7,3));
    for(let j=-1;j<=1;j++)m.group(0,.409,.104*j,-.25,()=>{
      m.ellipsoid(0,.017-.009*Math.abs(j),0,.117,.016,.017,meat?teak:0x953922,10,4);
    });
    if(meat)herbs(m,.259,.209,.285);
    else for(const d of sides)prawnCurl(m,.184*d,.212,.292,.131*d);
  }
}
function breakfast(m,id){
  if(id==='half_boiled_eggs'){
    bowl(m,border,0xffdea2);
    for(const d of sides)egg(m,.169*d,.429,.056*d,true);
    for(let j=0;j<18;j++)bead(m,.346*Math.sin(j*4.3),.433,.261*Math.cos(j*3.23),.011+j%3*.005,coffee);
    m.rod(-.352,.429,-.179,-.796,.71,-.396,.027,0xaac0ca,7);
  }else if(id==='raincap_soup'){
    bowl(m,coffee,0xd5a161,true);
    for(let i=0;i<7;i++)m.group(.301*Math.sin(i*2.39),.472,.317*Math.cos(i*2.39),i,()=>{
      m.frustum(0,0,0,.043,.039,.124,rice,8);
      m.ellipsoid(0,.047,0,.109,.071,.113,i%2?orange:0xd04b2e,10,5);
      for(let j=0;j<4;j++)bead(m,.062*Math.sin(j*1.6),.104,.061*Math.cos(j*1.6),.013,pearl);
    },.972,0,.563);
    herbs(m,0,.481,0);
  }else if(id==='salted_egg_chicken'){
    plate(m,red);mat(m);
    for(let i=0;i<14;i++)m.group(.342*Math.sin(i*2.399),.251+.118*(i%2),.344*Math.cos(i*2.42),i*.38,
      ()=>m.block(0,0,0,.201,.169,.166,i%3?mango:orange,.036),1,.44,.349);
    for(let i=0;i<7;i++)leaf(m,0,.36,0,i,.343,pea,.199,.116);
    egg(m,0,.425,.027);
    chilli(m,.11,.464,.18,.146);
  }else if(id==='honey_kaya_toast'){
    plate(m,pea);
    for(let j=0;j<2;j++)m.group(j?.147:-.172,.16+j*.142,.021,j?.463:-.241,()=>{
      for(const d of sides){
        m.block(0,.129+.071*d,0,.413,.096,.464,coffee,.031);
        m.block(0,.136+.071*d,0,.391,.096,.451,toast,.026);
      }
      m.block(0,.129,0,.389,.056,.451,0x919337,.016);
      m.block(.021,.284,-.026,.146,.059,.135,0xffeeb4,.012);
      for(let i=-1;i<=1;i++)m.group(0,.271,.096*i,-.21,()=>m.ellipsoid(0,0,0,.172,.026,.027,gold,10,4));
    },1,.051,j*.166);
  }else{
    const curd=id==='buffalo_curd';
    plate(m,curd?pea:coffee);
    m.frustum(0,.232,0,.282,.389,.198,curd?jade:0xd69a61,13);
    m.ellipsoid(0,.337,0,.359,curd?.078:.146,.36,coconut,14,6);
    if(curd)for(let j=0;j<8;j++)bead(m,.291*Math.sin(j*2.6),.402,.259*Math.cos(j*2.6),.062,pearl);
    m.ellipsoid(0,.415+(curd?0:.066),0,.147,.031,.129,curd?gold:0xad532a,12,4);
    herbs(m,.077,.454+(curd?0:.069),.014);
  }
}
function flour(m,id){
  if(id==='dried_shrimp'){
    for(let i=0;i<9;i++)m.group(.266*Math.sin(i*2.39),.087,.23*Math.cos(i*2.39),i*.842,
      ()=>prawnCurl(m,0,.116,0,.707),.842);
    return;
  }
  const flat=id==='kway_teow';
  for(let j=0;j<(flat?7:24);j++){
    const path=[];
    for(let i=0;i<=22;i++){
      const a=i*tau/22+j*2.319,r=.221+.046*Math.cos(j*2.848+a*.813);
      path.push([r*Math.sin(a),.061+.246*(j/(flat?7:24))+.021*Math.cos(3*a),
        r*Math.cos(a),flat?.041:.017,j%2?rice:pearl]);
    }
    if(!flat)m.sweep(path,5);
    else for(let i=0;i<22;i++){
      const [x,y,z]=path[i],[u,v,w]=path[i+1];
      m.quad([x,y,z],[x*1.484,y+.017,z*1.484],[u*1.484,v+.017,w*1.484],[u,v,w],j%2?rice:pearl);
      m.rod(x,y,z,u,v,w,.007,j%2?pearl:rice,4);
    }
  }
}
function confection(m,id){
  const jam=/cream|butter|preserves|powder/.test(id)&&!id.endsWith('cubes');
  if(jam){
    const c=id.includes('butter')?0xc69a61:id.includes('hazel')?0x7c4422:id.includes('powder')?0xc98043:mango;
    m.frustum(0,.127,0,.161,.26,.221,pearl,15);
    hoop(m,0,.234,0,.256,.018,coffee,15);
    m.ellipsoid(0,.232,0,.251,.089,.251,c,14,7);
    for(let j=0;j<18;j++){
      const r=.192*(1-j/25),a=j*.556;
      bead(m,r*Math.sin(a),.281+.005*j,r*Math.cos(a),.053,shade(c,1+j*.006));
    }
    if(id.includes('starfruit'))m.group(0,.369,0,0,()=>badge(m,0,0,0,.139,gold,5),1,-1.37);
    else m.rod(.061,.288,.074,.321,.627,.089,.016,wood,6);
    return;
  }
  if(/cinnamon|mace|tamarind/.test(id)){
    const pod=id.includes('tamarind');
    for(let i=-1;i<=1;i++)m.group(i*.132,.088+i*i*.074,0,.111*i,()=>{
      if(pod){
        for(let j=0;j<5;j++)m.ellipsoid(.08*Math.cos(.911*j),0,(j-2)*.132,.086,.079,.117,teak,9,5);
      }else if(id.includes('mace')){
        for(let j=-1;j<=1;j++)m.curve([[0,0,-.34,.026,sambal],[.061*j,.017,-.161,.036,orange],
          [.091*j,.062,.049,.021],[.058*j,.058,.324,.009]],5);
      }else{
        const c=id.includes('curls')?0xae5427:wood;
        m.rod(0,0,-.32,0,0,.294,.063,c,8);
        m.rod(0,0,.293,0,0,.297,.047,teak,9);
        m.rod(-.037,.06,-.279,-.037,.061,.283,.014,toast,5);
      }
    },1,-.329,-.374);
  }else if(/pearls|drops|chestnut/.test(id)){
    const c=id.includes('sago')?pearl:id.includes('chestnut')?0x712e28:id.includes('bean')?0x8a3447:
      id.includes('caramel')?0xc97529:gold;
    const n=id.includes('chestnut')?6:26;
    for(let i=0;i<n;i++){
      const r=.271*Math.sqrt(i/n),a=i*2.399;
      const x=r*Math.sin(a),z=r*Math.cos(a),y=.272-r*.661;
      const w=n===6?.104:.058;
      m.ellipsoid(x,y,z,w,w*(n===6?.72:1),w,shade(c,.878+.059*(i%5)),8,5);
      if(n===6)m.frustum(x,y+.086,z,.054,.006,.097,teak,6);
      else bead(m,x-.028,y+.031,z+.029,.009,pearl);
    }
  }else if(/crystal|shards/.test(id)){
    const c=id.includes('rose')?0xff88b6:id.includes('sugar_crystal')?0xb3e3ef:0xe6841a;
    for(let i=0;i<9;i++)m.group(.163*Math.cos(i*2.39),.134,.163*Math.sin(i*2.39),i,()=>{
      const h=.133+.024*(i%5);
      m.frustum(0,0,0,.091,.079,h,c,5);
      m.frustum(0,h*.719,0,.079,.002,h*.443,shade(c,1.275),5);
    },1,.684*Math.sin(i),.509*Math.cos(i));
  }else{
    const white=/coconut/.test(id),thin=/flakes/.test(id),nuts=/praline|brittle/.test(id);
    const c=white?pearl:/breadfruit/.test(id)?rice:/melon/.test(id)?0x8bad5c:toast;
    for(let i=0;i<(thin?19:8);i++){
      const a=i*2.43;
      m.group(.189*Math.cos(a),.136+.042*(i%3),.169*Math.sin(a),a,()=>{
        if(id.includes('wedges'))m.sweep([[-.159,0,0,.013,pea],[-.128,0,0,.098,c],[.108,0,0,.049]],6);
        else m.block(0,0,0,thin?.131:.194,thin?.023:.104,thin?.059:.147,c,.011);
        if(nuts)for(let j=-1;j<=1;j++)m.ellipsoid(.042*j,.046,0,.021,.021,.049,coffee,6,4);
      },1,.464*Math.cos(i),.562*Math.sin(i));
    }
  }
}
export function pantry(m,id){
  if(id==='crispy_chicken_burger'||id==='golden_fries')return takeaway(m,id);
  if(/pie$|puff$|pancake$/.test(id))return pie(m,id);
  if(/vermicelli|kway_teow|dried_shrimp/.test(id))return flour(m,id);
  if(id.startsWith('monsoon_'))return confection(m,id);
  return breakfast(m,id);
}
