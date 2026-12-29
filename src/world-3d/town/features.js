// Match the existing illustrated ports and watch rolls. Shape, gaze,
// expression, hair, finishing detail and stature. A negative stature
// parts the hair to the left and favours the other side while at rest.
const rolls=`
ferry_attendant soft kind smile part clean 101
johor_bahru_guide soft kind beam bob pearl 98
johor_bahru_shop broad round grin curl beard -104
johor_bahru_hawker round arc laugh veil rose 97
johor_bahru_smith square bold wry sweep walrus -103
johor_bahru_carpenter heart bright smile tail pearl -97
johor_bahru_porter oval round beam sweep clean 101
melaka_guide lean kind grin silver grey -101
melaka_shop heart bright smile knot flower 97
melaka_hawker broad round grin wave shadow 103
melaka_smith broad kind smile silver grey 105
melaka_carpenter oval bright calm tail pearl 99
melaka_porter square soft smile side salt -103
george_town_guide soft kind grin part grey 102
george_town_shop heart soft smile veil rose -99
george_town_hawker round arc laugh sweep clean 98
george_town_smith square keen calm wave clean -102
george_town_carpenter soft round beam tail pearl -96
george_town_porter broad bold grin side pencil 104
batam_guide heart soft smile longtail stud -102
batam_shop square kind grin silver salt -99
batam_hawker oval round laugh curl clean 97
batam_smith broad round wry side walrus 105
batam_carpenter heart bright calm long pearl -101
batam_porter oval keen smile sweep clean -101
tanjung_pinang_guide soft kind smile veil flower -98
tanjung_pinang_shop heart bright beam knot ribbon -96
tanjung_pinang_hawker round kind laugh veil pearl 101
tanjung_pinang_smith square bold smile sweep pencil -104
tanjung_pinang_carpenter heart bright beam long pearl 98
tanjung_pinang_porter broad kind smile silver grey 102
pekanbaru_guide round kind grin side pencil 103
pekanbaru_shop soft soft smile veil stud -98
pekanbaru_hawker oval kind beam side goatee 101
pekanbaru_smith broad keen calm side walrus -104
pekanbaru_carpenter heart bright smile tail stud -101
pekanbaru_porter square bold wry silver salt 102
village_johor_bahru_grower oval bright smile long pearl -102
village_johor_bahru_tapper round round beam sweep clean 99
village_johor_bahru_sawyer soft bright calm longtail stud 103
village_melaka_potter heart round smile long pearl 97
village_melaka_clerk lean soft calm side clean 103
village_melaka_kilner square bold wry side silverlip -103
village_george_town_spicer broad keen calm sweep walrus -101
village_george_town_tea_picker heart round beam longtail stud -98
village_george_town_miller square round smile side pencil 104
village_batam_shipwright oval soft smile saltwave clean 101
village_batam_weaver heart bright calm long pearl -99
village_batam_mechanic oval keen smile tail stud 101
village_tanjung_pinang_angler lean bold wry sweep walrus 103
village_tanjung_pinang_netmaker round bright beam long ribbon 98
village_tanjung_pinang_salter square kind calm silver grey 101
village_pekanbaru_roaster broad bold smile saltwave grey -101
village_pekanbaru_basketmaker heart round smile tail pearl 97
village_pekanbaru_miller square keen wry saltwave salt 105
watch_johor_bahru_warden oval keen smile side clean 102
watch_johor_bahru_scout heart keen stern highpony flower -97
watch_johor_bahru_boat broad bold wry side walrus 104
watch_melaka_warden square bold calm wave pencil -104
watch_melaka_scout oval keen stern pony flower 99
watch_melaka_boat lean round smile sweep clean -101
watch_george_town_warden broad keen stern side walrus -106
watch_george_town_scout soft bright smile pony flower 98
watch_george_town_boat square keen wry side pencil -102
watch_batam_warden round bold smile side clean 101
watch_batam_scout oval bright stern highpony flower -101
watch_batam_boat broad round calm sweep clean 104
watch_tanjung_pinang_warden square bold calm side pencil 103
watch_tanjung_pinang_scout heart keen stern pony flower 97
watch_tanjung_pinang_boat lean keen smile wave clean 101
watch_pekanbaru_warden broad round wry sweep walrus -105
watch_pekanbaru_scout oval bright calm highpony flower -99
watch_pekanbaru_boat square bold stern side walrus 106
watch_village_johor_bahru_warden oval round smile wave clean 104
watch_village_johor_bahru_scout soft keen calm highpony flower -101
watch_village_johor_bahru_boat square bold smile side walrus -101
watch_village_melaka_warden broad keen stern sweep pencil -106
watch_village_melaka_scout oval round stern pony flower 98
watch_village_melaka_boat lean bold calm sweep pencil -104
watch_village_george_town_warden square bold wry silver salt 101
watch_village_george_town_scout heart keen calm pony flower -97
watch_village_george_town_boat broad round smile sweep clean 103
watch_village_batam_warden oval keen smile side clean -104
watch_village_batam_scout heart bright stern highpony flower 101
watch_village_batam_boat broad bold wry side pencil 102
watch_village_tanjung_pinang_warden lean bold calm sweep clean 101
watch_village_tanjung_pinang_scout oval keen calm pony flower 98
watch_village_tanjung_pinang_boat soft round smile wave clean -102
watch_village_pekanbaru_warden square keen smile sweep clean -105
watch_village_pekanbaru_scout heart round stern highpony flower -98
watch_village_pekanbaru_boat broad bold stern silver salt -106`;
const sizes={
  heart:[.972,.858,.013],oval:[.967,.987,-.003],soft:[1.012,.954,.009],
  round:[1.029,1.018,.015],square:[1,1.112,-.012],lean:[.947,.969,-.014],broad:[1.029,1.122,-.006],
};
const expression={
  // Distance from centre, opening, brow weight, angle.
  kind:[.163,.056,.014,.015],soft:[.165,.062,.011,-.008],
  arc:[.163,.056,.013,.002],bright:[.174,.078,.013,.019],
  round:[.169,.079,.018,.004],bold:[.178,.065,.023,.047],keen:[.172,.067,.018,.043],
};
const identities=new Map();
for(const row of rolls.trim().split('\n')){
  const [id,shape,gaze,smile,style,detail,height]=row.split(' ');
  const [width,jaw,lift]=sizes[shape];
  const [spacing,eye,brow,slope]=expression[gaze];
  const grey=['silver','saltwave','bob','part'].includes(style);
  const locks=style==='bob'?0x87737a:style==='part'?0x93838b:style==='silver'?0x695862:
    style==='saltwave'?0x4d4250:gaze==='bright'?0x2c1d2b:0x291d24;
  const scale=Math.abs(+height)/100;
  identities.set(id,{shape,gaze,smile,style,detail,scale,hand:Math.sign(+height),width,jaw,lift,spacing,eye,brow,slope,locks,grey});
}
export function features(id){
  return identities.get(id)||identities.get('batam_hawker');
}
