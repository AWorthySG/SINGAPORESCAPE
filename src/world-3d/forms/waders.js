import {vaneTip} from '../creatures/vanes.js';
import {pearl,shade,sides,lock} from '../creatures/shapes.js';
import {rosette,marking} from '../creatures/contour.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const mask=0x2b344d,berry=0xcb3756,flame=0xf7634b;
export function waderNeck(m,p,form,h,top,z,c,k){
  const strike=p.hit||0;
  const heron=p.key==='grey_heron',cass=p.key==='runaway_cassowary';
  const back=cass?0x194492:heron?0x8892a9:0xd8c4bf;
  const r=cass?.098:heron?.053:.069;
  // Lift the throat on the forward bend of the S. The skull and the
  // final vertebra are positioned from exactly the same animated joint.
  const path=(v,n=0)=>[0,h+(top-h)*v,
    .137+(z-.137)*v+Math.sin(v*Math.PI*2)*n*(1-.665*strike)];
  const bow=cass?.014:heron?.087:.069;
  m.curve([[0,h-.071,.089,.137,c],[...path(.069,bow),.127,cass?c:k],
    [...path(.212,bow),.113,k],[...path(.366,bow),r*1.271,k],
    [...path(.538,bow),r*.963,k],[...path(.708,bow),r*.941,k],
    [...path(.879,bow),r*1.111,k],[0,top,z,.086,k]],13);
  for(const d of sides){
    if(cass){
      m.curve([[.061*d,top-.036,z-.027,.029,0x3767db],[.071*d,top-.157,z-.013,.047,0x17a7f2],
        [.085*d,h+.114,.198,.029,berry],[.106*d,h+.044,.217,.013,0x4a2943]],8);
      const [x,y,w]=path(.471,bow);
      const drop=.11*form.mane+.012*form.profile;
      m.curve([[x+.042*d,y,w+.058,.022,berry],[x+.056*d,y-.044,w+.142,.038,flame],
        [x+.064*d,y-drop,w+.168+.021*p.step,.053,berry],
        [x+.058*d,y-drop-.073,w+.117,.009,flame]],8);
    }else{
      const stripe=[.087,.22,.361,.525,.7,.813,.926].map((u,i)=>{
        const [,y,w]=path(u,bow);
        return [d*(i<2?.082:r*.618),y,w-(i<2?.062:r*.654),i===6?.003:.018,back];
      });
      m.curve(stripe,6);
      for(let i=0;i<5;i++){
        const [,y,w]=path(.267,bow);
        const scale=(heron?.911:.507)*(.634+form.mane*.366);
        lock(m,d*(.014+.017*i),y-i*.009,w+.054,.014*d,-(.284-.022*i)*scale,
          -.024-.027*i,.021,i%2?k:pearl,i%2?back:k);
      }
    }
  }
}

export function waderCrown(m,p,form,skull){
  const heron=p.key==='grey_heron',cass=p.key==='runaway_cassowary';
  for(const d of sides){
    if(heron){
      marking(m,skull,[[-.091,.908*d,.004],[-.056,.911*d,.028],[.012,.891*d,.024],
        [.051,d*.939,.023],[.086,d*1.12,.004]],mask);
      for(let i=0;i<(form.extra?4:2);i++){
        const len=(.35-.043*i)*form.mane;
        const root=d*(.04+i*.004),tip=d*(.021+.006*i);
        const swing=.024*Math.sin(p.t*4);
        m.curve([[root,.049,-.031,.019,mask],[root*.638,.085,-len*.317,.018,mask],
          [tip,.085-i*.014,-len*.604,.016,i%2?0x505e86:mask],
          [tip,.056-i*.023+swing,-len*.87,.011,mask],
          [tip,.003-i*.024+swing,-len,.002,mask]],6);
      }
    }else if(!cass){
      rosette(m,skull,.052,d*1.392,.054,1.197,0xf48284,0xd24357);
      marking(m,skull,[[-.057,d*.876,.001],[.017,d*.845,.019],
        [.061,d*.814,.014],[.084,d*1.02,.001]],berry);
      for(let i=0;i<4;i++)lock(m,d*(.028+i*.014),.061-.011*i,-.047,.027*d,
        -.044-.016*i,-.126*form.mane,.033,pearl,0xc7a6a0);
    }
  }
  if(cass){
    // The keratin casque is laterally compressed with sloping ribs.
    surface(m,finish.horn,()=>{
      const h=[.225,.297,.329,.257,.316,.349][form.profile];
      const back=[.193,.297,.212,.337,.238,.306][form.profile];
      m.lathe([[.049,.017,.045,mask,.008],[.069,.046,.096,0x6c422b,-.018],
        [.119,.058,.114,0x966228,-.034],[h*.719,.058,.128,0xbd8146,-back*.39],
        [h*.914,.042,.093,0xdfaa59,-back*.753],[h,.023,.063,0xc78c3e,-back*.876],
        [h+.019,0,0,0x734024,-back]],11,true,true);
      for(const d of sides)for(let i=0;i<4;i++){
        const z=.059-.047*i;
        m.curve([[.037*d,.081,z,.006,0x633520],[.038*d,h*.585,z-back*.209,.009,0xd09248],
          [.02*d,h*.902,z*.524-back*.644,.003,0x704530]],5);
      }
    });
  }
}

export function flightless(m,p,skin,form,c,k){
  if(form.extra||form.profile===4){
    // The spine feathers form a high dark saddle on older birds.
    for(let j=0;j<9;j++)for(const d of sides){
      const [x,y,z]=skin(.184-j*.054,d*(.161+.033*(j%3)));
      const h=(form.extra?.159:.091)*(1.131-j*.077);
      lock(m,x,y-.026,z,d*.062,h,-.217+.029*Math.sin(j*2.31),.044,c,shade(c,1.337));
    }
  }
  // The long hair-like double shafts cover the wing stubs and fall down
  // the flanks in several overlapping courses.
  for(const d of sides){
    for(let j=0;j<(m.coarse?2:4);j++)for(let i=0;i<(m.coarse?5:8);i++){
      const z=-.246+.062*i;
      const a=(.347+.454*j)*d;
      const [x,y,b]=skin(z,a);
      const length=(.234+.032*j+.017*Math.sin(i*5.17))*form.mane;
      const lift=.012*Math.cos(p.t*4+2.13*i);
      const dx=(.093-.012*j)*d;
      vaneTip(m,[x,y,b],[x+dx,y+.012-.012*j,b-.094],
        [x+dx*.931,y-.101-.062*j+lift+.031*Math.sin(2.686*i),b-length],
        [.019*d,.049,-.049],i%2?shade(c,1.29):c,k,[d,0,0]);
    }
  }
}
