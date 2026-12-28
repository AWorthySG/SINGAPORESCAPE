import {contour,marking,plate} from './contour.js';
import {shade,sides} from './shapes.js';
import {vaneTip} from './vanes.js';

// Chest breadth and depth, tarsus, resting neck, bill, primary reach,
// rectrix length and spread. All relative to the walking or flying rig.
const frames={
  grey_heron:             [.88,.81,1.16,1.12,1.041,1.14,.84,.57],
  milky_stork:            [1.12,1.06,1.08,.93,1.18,.93,.82,.79],
  runaway_cassowary:      [1.38,1.41,1.03,.91,1.16,.614,.42,.51],
  house_crow:             [.867,.887,1,.88,1.126,1.17,1.29,.808],
  javan_myna:             [.904,.93,1.064,1.094,1.181,.974,1.034,.711],
  rock_pigeon:            [1.08,1.173,.874,1.191,.894,.99,1.12,1.21],
  foampath_plover:        [.826,.864,1.182,.909,1.317,.888,.771,.912],
  sunrise_pitta:          [1.026,1.174,1.061,1.116,.913,.874,.519,.718],
  chinaberry_finch:       [.952,1.01,.931,.82,.966,.971,.931,1.04],
  red_junglefowl:         [1.15,1.24,1.18,1.28,.966,.969,.94,1.13],
  great_argus:            [1.16,1.11,1.08,.875,1.08,1.05,1.17,.82],
  sentosa_peafowl:        [1.05,.952,1.11,1.166,1,.895,1.17,1.12],
  white_bellied_sea_eagle:[1.17,1.134,1,1.12,1.11,1.162,1.016,1.388],
  copper_kite:            [.847,.881,1,.682,.866,.962,1.271,.732],
  garuda_fledgling:       [1.068,1.208,1,1.419,1.063,.921,1.038,1.147],
  galecrest_tern:         [.936,.91,1,.81,1.864,1.21,1.136,.786],
  saltglass_tern:         [.801,.847,1,.746,1.651,1.091,.971,.891],
  nightferry_petrel:      [.923,.924,1,.879,1.122,1.33,1.077,.789],
  crimson_sunbird:        [.891,.978,1.051,1.108,1.092,.842,.961,1.05],
  kingcup_sunbird:        [.797,.841,.967,.71,1.342,1.13,1.294,.632],
  phoenix_chick:          [1.176,1.108,.894,.813,.83,.861,.97,1.067],
  zenith_firebird:        [1.04,1.12,1,.842,1.21,1.253,1.491,1.328],
  spotted_wood_owl:       [1.036,.961,1.097,.927,.939,1.087,.785,1.04],
  rainbarrel_owlet:       [1.07,1.097,.927,.786,.708,.731,.512,.861],
  prism_owl:              [.927,.974,1.121,1.191,.957,1.144,1.282,.974],
  strawcap_owl:           [1.119,1.039,.976,.937,.862,.916,.871,.721],
  reedpipe_owl:           [.936,1.127,.991,1.017,.806,1.004,.84,1.134],
  watchtower_owl:         [1.118,1.091,1.203,1.264,1.149,1.196,.917,1.17],
  celadon_screech:        [.961,.912,.891,.939,.877,.983,.934,1.133],
};

export function plumageForm(p){
  const {reach=1,fan=1,mane=1,stock}=p.form||{};
  const [w,d,h,neck,bill,wing,tail,splay]=frames[stock]||frames[p.key]||[1,1,1,1,1,1,1,1];
  return {w,d,h,neck,bill:bill*(.662+.338*reach),wing:wing*(.721+.279*fan),
    tail:tail*(.601+.399*mane),splay:splay*fan};
}

export function nape(m,p,r,c,k){
  const {key}=p;
  const {mane=1,rays=3}=p.form||{};
  const owl=key.includes('owl')||key==='celadon_screech';
  const kite=key==='copper_kite',prism=key==='prism_owl';
  const long=key==='grey_heron'||key==='zenith_firebird'||key==='garuda_fledgling';
  const n=prism?5:long?3:owl?3:m.coarse?1:2;
  for(const d of sides)for(let i=0;i<n;i++){
    const v=i/(n-1||1),x=(.259+.551*v)*r*d;
    const y=(.791-.423*v)*r,l=r*(long?2.963:prism?1.511:kite?1.298:1.18)*mane;
    const lift=prism?.129:long?.061:kite?.023:owl?-.091:-.047;
    const hue=prism?[0x9febef,0xdddeff,0xdbadf9,0x6e97de,0x7695c9][i]:kite?0xbb6749:c;
    vaneTip(m,[x*.81,y,-.017],[x*1.186,y+.013,-l*.575],
      [x*(1.23+.021*rays),y+lift-.084*v,-l*(1.03-.199*v)],
      [r*.249,.017*d,.006],hue,i%2?k:shade(hue,.673),[0,1,0]);
  }
}

export function breast(m,c,belly,w,h,z){
  const back=contour(m,[[-1.209*z,0,.008,.008],[-z,w*.447,-.361*h,.446*h],
    [-z*.664,w*.726,-h*.654,h*.671],[-z*.357,w*.899,-h*.889,h*.831],
    [0,w,-h,.916*h],[z*.356,w*.962,-h*.909,h*.923],
    [z*.713,w*.81,-h*.734,h*.772],[z*.935,w*.474,-h*.541,h*.405],
    [z*1.067,0,-.018,-.018]],c,{belly,bib:.138,n:16,back:shade(c,.834)});
  for(const d of sides){
    marking(m,back,[[-.684*z,d*1.318,.002],[-.42*z,d*1.238,.016],
      [0,d*1.492,.019],[z*.43,d*1.697,.012],[z*.779,d*1.97,.001]],shade(c,1.37));
    if(!m.coarse)for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const a=d*(2.116+.523*j+.14*(i%2));
      plate(m,back,z*(-.501+i*.266),a,.068,.279,shade(belly,j===1?1.026:.948),.007);
    }
  }
}

export function birdHead(m,c,throat,wide,deep,rise){
  const w=wide,h=rise,z=deep;
  return contour(m,[[-1.247*z,0,.017,.017],[-1.027*z,.566*w,-.061,.593*h],
    [-.641*z,.877*w,-.798*h,.837*h],[-.187*z,w,-.874*h,h],
    [.151*z,.974*w,-.901*h,.949*h],[.657*z,.794*w,-.768*h,.659*h],
    [.848*z,.566*w,-.567*h,.493*h],[1.041*z,0,-.012,-.012]],
    c,{n:16,belly:throat,bib:-.279,side:shade(c,.89)});
}
