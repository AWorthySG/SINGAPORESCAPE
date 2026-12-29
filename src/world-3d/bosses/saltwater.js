import {vaneTip} from '../creatures/vanes.js';
import {fin} from './fins.js';
import {sides,cream,gold,brass,shade,bead,loop} from './forms.js';

export function sail(m,p,s){
  if(!p.form?.lair||p.arm)return;
  const {c,k,beat,drive}=p;
  if(s.shark){
    // A slate-grey shark with two deep nicks in the first dorsal, a
    // smaller second dorsal and broad scythe-shaped pectorals.
    for(const d of sides){
      const base=[.19*d,-.044,.067],bend=[.528*d,-.131,-.132];
      vaneTip(m,base,bend,[.775*d,-.04+.098*beat,-.447],
        [.038,.078,.166],c,shade(c,.68),[0,1,0]);
      m.curve([[.233*d,.064,.148,.017,k],[.47*d,-.054,.013,.027,k],
        [.689*d,-.071+.065*beat,-.291,.013,c],[.772*d,-.041+.096*beat,-.447,.001,cream]],7);
    }
    fin(m,[[[0,.184,.112],[0,.413,.028]],[[0,.193,.074],[0,.591,-.104]],
      [[0,.196,.013],[0,.717,-.347]],[[0,.188,-.058],[0,.573,-.297]],
      [[0,.142,-.117],[0,.499,-.262]],[[0,.11,-.19],[0,.531,-.356]],
      [[0,.109,-.254],[0,.407,-.292]],[[0,.113,-.291],[0,.424,-.379]],
      [[0,.112,-.336],[0,.212,-.312]]],c,shade(c,.721),.018,shade(k,1.17));
    vaneTip(m,[0,.038,-.253],[0,.149,-.399],[0,.221,-.512],
      [0,.02,.074],k,c,[1,0,0]);
  }else if(s.snake){
    // Flaring, serrated dorsal connected to the nape of a snakehead.
    const rays=[];
    for(let i=0;i<=12;i++){
      const u=i/12,z=.181-u*.557,h=Math.sin(Math.PI*u);
      rays.push([[0,.177-.117*u,z],[0,.217+h*.24+.064*(i%2)+.027*h*beat,z-.264*h-.021*drive]]);
    }
    fin(m,rays,k,c,.016,cream);
    for(let j=1;j<11;j+=2){
      const [x,y,z]=rays[j][1];
      m.sweep([[x,y-.074,z+.041,.019,c],[x,y+.049,z-.023,.001,cream]],6);
    }
  }else if(s.whale&&!p.spent){
    for(const d of sides)for(let i=0;i<3;i++){
      m.group(d*(.201+.041*i),.177,-.04-.119*i,d*(.79+.226*i),()=>{
        const rays=[];
        for(let j=0;j<7;j++){
          const a=(j-3)*.402,r=.281+.113*(j%2);
          rays.push([[.014*j,.019,.043],[Math.sin(a)*r,.126+Math.cos(a)*r,.109]]);
        }
        fin(m,rays,i%2?0xc85888:0xe2694c,0xffb977,.011,0xefa882);
        for(let j=1;j<6;j+=2)bead(m,...rays[j][1],.029,cream);
      },1,.163,-d*(.371+i*.117));
    }
  }else if(s.koi&&!s.green){
    for(const d of sides)for(let j=0;j<3;j++){
      const x=d*(.047+.038*j);
      m.curve([[x,.139,.096,.041,k],[x*1.53,.314,.086,.028,gold],
        [x*1.96,.396-.043*j,-.109,.023,0xf57818],[x*2.32,.441-.063*j,-.181,.001,cream]],7);
      bead(m,x*1.96,.387-.043*j,-.104,.039,j===0?gold:0xf78e23);
    }
  }
}
export function caudal(m,p,s){
  const {beat,c,k}=p;
  if(s.shark){
    for(const d of sides){
      const l=d>0?.632:.335;
      vaneTip(m,[0,0,.027],[0,d*l*.494,-.123],[0,d*l,-.458],
        [0,.046,.139],c,k,[1,0,0]);
      m.curve([[0,0,0,.044,c],[0,.313*l*d,-.044,.057,c],[0,.724*l*d,-.211,.032,k],
        [0,l*d,-.458,.001,cream]],8);
    }
    return;
  }
  const fan=[];
  for(let i=-6;i<=6;i++){
    const a=i*.209,w=s.snake?.341:s.whale?.472:.473;
    const r=w*(s.whale?.92-.739*Math.cos(a):s.snake?.867+.137*Math.cos(a):.857+.142*(Math.abs(i)%2));
    fan.push([[0,.008*i,.019],[.055*Math.sin(i*1.61)*beat,r*Math.sin(a),-r*Math.cos(a)]]);
  }
  fin(m,fan,c,s.koi?gold:shade(c,.791),.012,k);
  if(s.koi)for(let j=3;j<10;j+=2){
    const [x,y,z]=fan[j][1];
    loop(m,x,y,z,.028,.039,.008,brass,8);
  }
}
export function seaArms(m,p){
  if(!p.form?.lair||p.maim)return;
  const {drive,beat,c,k}=p;
  for(const d of sides){
    const stretch=d<0?drive:.63*drive;
    const whip=.197*d*beat;
    const points=[[.131,-.242,-.159,.083],[.379,-.278,-.196,.079],
      [.564,-.148,-.233,.069],[.699,.067-.11*stretch,-.211+.277*stretch,.059],
      [.719,.229+.066*beat-.16*stretch,-.118+.42*stretch,.053],
      [.651,.34+whip-.15*stretch,.011+.48*stretch,.047],
      [.592,.322+whip*.92-.153*stretch,.115+.522*stretch,.036],
      [.596,.244+whip*.817-.141*stretch,.134+.561*stretch,.003]];
    m.curve(points.map(([x,y,z,r],i)=>[d*x,y,z,r,i>5?k:c]),9);
    for(let j=2;j<=6;j++){
      const [x,y,z,r]=points[j];
      m.group(x*d,y,z,-d*.59,()=>{
        loop(m,0,0,r,r*.639,r*.539,.009,cream,8);
      });
    }
  }
}
