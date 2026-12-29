import {rayShape,spine,wingMembrane} from '../forms/deltas.js';
import {arms,chromatophores,frill,squidFace,squidPose} from '../forms/cuttle.js';
import {contour,marking} from './contour.js';
import { eye, iris, cheek, pearl, dark, sides, shade } from './shapes.js';

export {shoal} from './estuaries.js';

export function ray(m,p) {
  const {t,hit,key}=p,shape=rayShape(p);
  const glass=key==='stormglass_ray',jetty=key==='id_sekupang_ray';
  const c=jetty?p.c:glass?0x299eb7:0xeeb26e,spots=jetty?p.k:glass?0x9bfcff:0xb16a36;
  m.group(0,.463+.052*Math.sin(4*t),hit*.177,0,()=>{

    const skin=contour(m,jetty?[[-.432,0,.011,.011],[-.301,.122,-.036,.067],
      [-.139,.186,-.061,.113],[.016,.241,-.106,.142],[.173,.261,-.117,.164],
      [.303,.214,-.122,.143],[.389,.174,-.094,.064],[.428,.091,-.073,.053],
      [.451,0,.017,.017]]:[[-.453,0,0,0],[-.348,.106,-.036,.054],[-.182,.177,-.069,.094],
      [.047,.23,-.097,.154],[.161,.194,-.099,.139],[.289,.143,-.057,.107],
      [.375,.062,-.019,.059],[.423,0,.031,.031]],c,{belly:pearl,back:shade(c,1.133),side:shade(c,.871)});
    for(const d of sides){
      wingMembrane(m,p,d,shape,c,spots);
      if(jetty)m.group(...skin(.374,1.186*d,.016).slice(0,3),d*.27,()=>{
        m.ellipsoid(0,0,0,.061,.071,.041,pearl,12,6);
        iris(m,-d*.012,0,.021,.049,0x226bce,pearl,.781);
        m.curve([[-.093*d,.017,.061,.011,dark],[-.046*d,.03,.061,.024,0x092e73],
          [.049*d,.077,.021,.026,c],[.113*d,.094,-.046,.002,spots]],7);
      },1,-.287);
      else m.group(...skin(.219,.738*d,.001).slice(0,3),d*.36,()=>{
        m.ellipsoid(0,0,-.019,.051,.043,.062,shade(c,.829),10,5);
        eye(m,0,.007,.029,.033,false,0x68654f);
      },1,-.57);
      if(!jetty)m.group(...skin(.241,1.206*d,.006).slice(0,3),d*.916,()=>{
        cheek(m,0,0,0,.029);
      },1,-.417);
      for(let i=0;i<4;i++){
        const z=.126-.059*i;
        marking(m,skin,[[z,1.641*d,.002],[z-.031,d*2.148,.009],[z,d*2.418,.001]],shade(c,.493));
      }
    }
    if(jetty){
      m.ellipsoid(0,-.028,.439,.086,.061,.018,dark,12,6);
      m.ellipsoid(0,-.051,.453,.056,.026,.01,0xff797c,10,5);
      for(let i=0;i<7;i++){
        const [x,y,z]=skin(.322-i*.083,.421*Math.sin(2.42*i));
        m.ellipsoid(x,y,z,.022,.008,.03,spots,8,4);
      }
    }else m.curve([[-.058,.071,.328,.007,dark],[-.031,.073,.344,.009,dark],
      [0,.069,.36,.011,dark],[.031,.073,.344,.009,dark],[.058,.071,.328,.007,dark]],7);
    spine(m,p,shape,c,spots,skin);
  },1,.159-.176*hit+.047*shape[5],.072*Math.sin(t*3.192+shape[5]));
}
export {ribbon} from '../forms/undulation.js';

export function squid(m,p){
  const {t,hit}=p,traits=squidPose(p);
  const {w,bell,opal,weaver,spiny:dusky}=traits;
  const c=dusky?0xb53155:opal?0xf76287:weaver?0x588ad9:0xf68446;
  const k=shade(c,1.468),edge=shade(c,.653);
  m.group(0,(weaver?.682:.603)+.074*Math.sin(4*t),.156*hit,0,()=>{
    const mantle=[[-.154,0,0,edge,.066],[-.127,w*.57,w*.648,c,.06],[-.089,w*.886,w*.83,c,.053],
      [-.03,w*.906,w*.853,k,.046],[.013,w*.751,w*.756,edge,.026],
      [.039,w*1.061,w*.99,c,.014],[.063,w*.967,w*.944,k,.009],[.19,w,w*.932,c,-.028],
      [.19+(bell-.226)*.534,w*.764,w*.751,c,-.066],[bell*.864,w*.384,w*.433,k,-.12],
      [bell,0,0,c,-.148]];
    m.lathe(mantle,18,true,true);
    chromatophores(m,traits,mantle,c);
    for(const d of sides){
      frill(m,p,d,traits,c,k,edge);
      m.group(w*.761*d,-.055,.127,d*.831,()=>{
        m.ellipsoid(0,0,0,.076,.077,.054,edge,11,7);
        eye(m,0,0,.031,.057,false,weaver?0x6bacc0:0xb76534);
        m.curve([[-.038,.047,.032,.009,c],[0,.072,.041,.016,k],[.058,.041,.016,.001,c]],5);
      });
      arms(m,p,d,traits,c,k,edge);
    }
    squidFace(m,p,traits);
  },1,traits.angle+hit*(weaver?.241:.487),.173*Math.sin(t*2.041));
}
