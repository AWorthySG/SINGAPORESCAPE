// Hair, adornments and stature keep each port resident recognisable on the
// same mascot silhouette. The sign of the height gives the parting side.
const rolls=`
ferry_attendant part clean 101
johor_bahru_guide bob pearl 98
johor_bahru_shop curl beard -104
johor_bahru_hawker veil rose 97
johor_bahru_smith sweep walrus -103
johor_bahru_carpenter tail pearl -97
johor_bahru_porter sweep clean 101
melaka_guide silver grey -101
melaka_shop knot flower 97
melaka_hawker wave shadow 103
melaka_smith silver grey 105
melaka_carpenter tail pearl 99
melaka_porter side salt -103
george_town_guide part grey 102
george_town_shop veil rose -99
george_town_hawker sweep clean 98
george_town_smith wave clean -102
george_town_carpenter tail pearl -96
george_town_porter side pencil 104
batam_guide longtail stud -102
batam_shop silver salt -99
batam_hawker curl clean 97
batam_smith side walrus 105
batam_carpenter long pearl -101
batam_porter sweep clean -101
tanjung_pinang_guide veil flower -98
tanjung_pinang_shop knot ribbon -96
tanjung_pinang_hawker veil pearl 101
tanjung_pinang_smith sweep pencil -104
tanjung_pinang_carpenter long pearl 98
tanjung_pinang_porter silver grey 102
pekanbaru_guide side pencil 103
pekanbaru_shop veil stud -98
pekanbaru_hawker side goatee 101
pekanbaru_smith side walrus -104
pekanbaru_carpenter tail stud -101
pekanbaru_porter silver salt 102
village_johor_bahru_grower long pearl -102
village_johor_bahru_tapper sweep clean 99
village_johor_bahru_sawyer longtail stud 103
village_melaka_potter long pearl 97
village_melaka_clerk side clean 103
village_melaka_kilner side silverlip -103
village_george_town_spicer sweep walrus -101
village_george_town_tea_picker longtail stud -98
village_george_town_miller side pencil 104
village_batam_shipwright saltwave clean 101
village_batam_weaver long pearl -99
village_batam_mechanic tail stud 101
village_tanjung_pinang_angler sweep walrus 103
village_tanjung_pinang_netmaker long ribbon 98
village_tanjung_pinang_salter silver grey 101
village_pekanbaru_roaster saltwave grey -101
village_pekanbaru_basketmaker tail pearl 97
village_pekanbaru_miller saltwave salt 105
watch_johor_bahru_warden side clean 102
watch_johor_bahru_scout highpony flower -97
watch_johor_bahru_boat side walrus 104
watch_melaka_warden wave pencil -104
watch_melaka_scout pony flower 99
watch_melaka_boat sweep clean -101
watch_george_town_warden side walrus -106
watch_george_town_scout pony flower 98
watch_george_town_boat side pencil -102
watch_batam_warden side clean 101
watch_batam_scout highpony flower -101
watch_batam_boat sweep clean 104
watch_tanjung_pinang_warden side pencil 103
watch_tanjung_pinang_scout pony flower 97
watch_tanjung_pinang_boat wave clean 101
watch_pekanbaru_warden sweep walrus -105
watch_pekanbaru_scout highpony flower -99
watch_pekanbaru_boat side walrus 106
watch_village_johor_bahru_warden wave clean 104
watch_village_johor_bahru_scout highpony flower -101
watch_village_johor_bahru_boat side walrus -101
watch_village_melaka_warden sweep pencil -106
watch_village_melaka_scout pony flower 98
watch_village_melaka_boat sweep pencil -104
watch_village_george_town_warden silver salt 101
watch_village_george_town_scout pony flower -97
watch_village_george_town_boat sweep clean 103
watch_village_batam_warden side clean -104
watch_village_batam_scout highpony flower 101
watch_village_batam_boat side pencil 102
watch_village_tanjung_pinang_warden sweep clean 101
watch_village_tanjung_pinang_scout pony flower 98
watch_village_tanjung_pinang_boat wave clean -102
watch_village_pekanbaru_warden sweep clean -105
watch_village_pekanbaru_scout highpony flower -98
watch_village_pekanbaru_boat silver salt -106`;
const identities=new Map();
for(const row of rolls.trim().split('\n')){
  const [id,style,detail,height]=row.split(' ');
  const locks=style==='bob'?0x87737a:style==='part'?0x93838b:style==='silver'?0x695862:
    style==='saltwave'?0x4d4250:0x291d24;
  const scale=Math.abs(+height)/100;
  identities.set(id,{style,detail,scale,hand:Math.sign(+height),locks});
}
export function features(id){
  return identities.get(id)||identities.get('batam_hawker');
}
