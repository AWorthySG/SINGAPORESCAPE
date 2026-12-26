// In-world drops and the inventory turntable share the same material library.
export * from '../field/details.js';
import {pigment,seedOf,shade} from '../field/details.js';
export const pale=0xffe8a9,sky=0x71d7f2,pine=0x1c5e58,night=0x252f48,amber=0xff9223,berry=0xa92849;
const samples={
  copper:0xdc7943,tin:0xa3b6c6,bronze:0xc37c45,iron:0x828caa,steel:0xb3c7da,silver:0xd1e9f4,
  coal:0x323144,mithril:0x529cdf,adamant:0x54ba94,adamantite:0x54ba94,rune:0x429797,runite:0x41a3b2,
  gold:0xffb611,golden:0xffbf32,obsidian:0x493757,orichalcum:0xf66c45,jade:0x23b779,starmetal:0x706ae2,
  celestial:0x94e1ec,eternal:0xc353ce,empyrean:0xf4c690,sunstone:0xfa9b34,tempest:0x65ccfb,
  verdant:0x249f5d,eclipse:0x49346c,aurora:0x84f8ea,tourmaline:0x3fc8a9,opal:0xff673c,
  calcite:0xe5e6d2,malachite:0x189963,pyrite:0xe0bb63,agate:0xdb784f,lapis:0x3060c5,amethyst:0xb878ec,
  citrine:0xffbf28,labradorite:0x519aab,jasper:0xb8462f,azurite:0x1b6fd1,rhodonite:0xeb7bab,
  fluorite:0x58dac2,garnet:0xc12150,sapphire:0x208ada,emerald:0x15b164,ruby:0xe3395b,diamond:0x97efff,
  moonstone:0x96b6f5,quartz:0xeacce4,quartzite:0xffe1d9,limestone:0xdbceb5,granite:0x857d86,
  laterite:0xb45032,shale:0x52556a,sandstone:0xd99b59,clay:0xc46c4a,kaolin:0xd4d4c4,ochre:0xff9642,
  terracotta:0xe57245,celadon:0x67c7a1,porcelain:0xc4daee,arcane:0x9b42d1,prism:0xdc76ff,amber:0xfc9336,
  cedar:0xc06e31,gelam:0xc6b39c,jelutong:0xb3976b,keruing:0x985532,teak:0xb17232,mahogany:0x963f31,
  oak:0xb67842,willow:0x88724d,yew:0x8c4132,bamboo:0x8cb450,magic:0x456495,cherry:0xe98092,
  mangrove:0x8e5342,starwood:0x52416c,moonwood:0x85a6c7,nyatoh:0xb4553c,meranti:0xae513b,
  maple:0xca7042,mulberry:0x9c5174,merbau:0x743d24,kempas:0xa8542b,chengal:0x884531,
  indigo:0x4653bf,black:0x453149,white:0xf0e4ca,rose:0xff86a6,saffron:0xf39b24,red:0xcc4232,blue:0x3886db,
  green:0x65ba3c,purple:0x9d75d3,ivory:0xf1e3c4,pink:0xff91b8,violet:0x9e64cb,scarlet:0xe43a3b,
  yellow:0xfec935,lime:0xa4c841,lemon:0xffce1f,pandan:0x3fad4b,ginger:0xd3984b,coconut:0xe3b97e,
  strawberry:0xe54b58,honey:0xf9a623,crystal:0xa1e6e9,lily:0xff905d,spirit:0x7aeade,rift:0xbb6aea,
  orchid:0xb153a3,dragon:0xe94b42,cocoa:0x764032,cinnamon:0x9c4b29,pea:0x6668c2,chilli:0xc43231,
  brick:0xc4674b,ghost:0x98d9ee,ember:0xee6522,star:0xffdb44,
  turmeric:0xf39b16,galangal:0xca8d5e,ginseng:0xe3c774,sweet:0xa34946,peach:0xff8c70,
  jasmine:0xfaeecc,senduduk:0xb658b3,cassiterite:0x76635d,torch:0xed5c4d,nutmeg:0xaa7149,
  hibiscus:0xff5368,lotus:0xea7eab,sea:0x35bcae,palm:0x738e42,taro:0xad6cc9,fire:0xfb612c,
};
const palette=[0xc94161,0x588a45,0x3885a9,0xe07844,0x993a89,0x299887,0xf4b93b,0x7969b9,0x8ebeac,0x945135];
export function tone(id,fallback){
  for(const key of id.split('_'))if(Object.hasOwn(samples,key))return samples[key];
  return fallback??palette[seedOf(id)%palette.length];
}
export function enamel(id,item){
  const c=pigment(item?.color,tone(id));
  return shade(c,.954+.014*(seedOf(id)%8));
}
export function hoop(m,x,y,z,r,gauge,col,n=12) {
  for(let i=0;i<n;i++){
    const a=i*6.283185/n,b=(i+1)*6.283185/n;
    m.rod(x+r*Math.cos(a),y,z+r*Math.sin(a),x+r*Math.cos(b),y,z+r*Math.sin(b),gauge,col,5);
  }
}
