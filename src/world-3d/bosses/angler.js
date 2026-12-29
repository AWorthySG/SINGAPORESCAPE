import {contour,marking,rosette} from '../creatures/contour.js';
import {sides,cream,shade,ice,brass} from './forms.js';
import {vane} from '../creatures/vanes.js';
import {ink} from './finish.js';

// The lantern maw turns its caudal fin under a deep, forward-heavy skull.
export function anglerBody(m,p,chip){
  const {c,k}=p;
  const skin=contour(m,[[-.397,0,-.206,-.206],[-.365,.078,-.269,-.083],
    [-.293,.139,-.256,.071],[-.176,.218,-.219,.208,-.094],[-.053,.285,-.241,.282,-.044],
    [.116,.321,-.25,.297],[.223,.326,-.266,.268,-.081],[.314,.303,-.239,.206,-.149],
    [.399,.243,-.168,.137,-.159],[.443,.177,-.109,.083],[.459,0,.036,.036]],
    c,{n:24,bib:-.474,belly:cream,side:0x5384b9,back:0x1e3156});
  for(const d of sides){
    for(let j=0;j<3;j++){
      const z=.173-.066*j;
      marking(m,skin,[[z,.931*d,.002],[z-.037,1.383*d,.017],[z-.023,1.811*d,.014],
        [z+.086,d*2.226,.002]],ink);
      marking(m,skin,[[z+.019,1.051*d,.001],[z-.014,1.407*d,.008],
        [z+.016,1.816*d,.002]],k);
    }
    rosette(m,skin,.331,d*1.684,.049,.316,0xc33f57,0xff9269);
    if(chip)continue;
    for(let j=0;j<8;j++) {
      const z=.246-.073*j,a=d*(.819+.211*Math.sin(1.024*j));
      rosette(m,skin,z,a,.027,.107,0x448ce5,ice);
    }
    marking(m,skin,[[.369,.55*d,.002],[.282,.594*d,.021],[.072,.373*d,.014],
      [-.209,.42*d,.002]],0xa5c6ea);
  }
  if(chip)return;
  const sail=[[[0,.197,.026],[0,.22,.025]],[[0,.197,-.063],[0,.343,-.049]],
    [[0,.161,-.136],[0,.417,-.19]],[[0,.096,-.212],[0,.421,-.319]],
    [[0,.017,-.287],[0,.36,-.49]],[[0,-.077,-.367],[0,.263,-.357]],
    [[0,-.104,-.35],[0,.116,-.423]],[[0,-.124,-.364],[0,.037,-.537]],
    [[0,-.167,-.378],[0,-.116,-.395]]];
  const at=vane(m,sail,c,k,{camber:.029,axis:[1,0,0],vein:0x3c6796});
  for(let i=0;i<=8;i+=2)m.curve([[...at(i/8,0),.017,k],[...at(i/8,.541),.008,k],
    [...at(i/8,1.017),.002,cream]],6);
  m.curve(sail.map(([,q],i)=>[...q,i%2?.009:.013,i<5?brass:k]),6);
}
export function hookedTail(m,p){
  const {t,c,drive,k}=p;
  const x=.111*Math.sin(t*4.71),y=-.356+.07*drive;
  m.curve([[0,-.096,-.284,.121,c],[0,-.221,-.338,.091,c],[x*.34,-.322,-.281,.077,c],
    [x*.83,y,-.153,.066,c],[x,y+.008,-.062,.047,c]],11);
  m.curve([[.017,-.224,-.424,.018,k],[x*.46,-.382,-.296,.013,k],
    [x,y-.051,-.063,.002,cream]],6);
  m.group(x,y,-.103,.447*Math.sin(5*t),()=>{
    for(const d of sides){
      const rows=[[[0,0,-.043],[0,0,.046]],
        [[d*.068,.028,-.019],[d*.094,.003,.144]],
        [[d*.168,.067,.027],[d*.151,.045,.226]],
        [[d*.285,.111,.089],[d*.226,.111,.273]],
        [[d*.372,.152,.166],[d*.286,.158,.321]],
        [[d*.369,.196,.37],[d*.367,.198,.385]]];
      const at=vane(m,rows,c,k,{axis:[0,1,0],camber:.041,vein:0x416796});
      m.curve(rows.map(([a],i)=>[...a,i===5?.002:.018,k]),7);
      if(!m.coarse)for(let i=0;i<4;i++)m.sweep([.036,.274,.538,.752,.94].map(
        (f,j)=>[...at(f,(i+1)*.188,.004),j===4?.001:.005,i%2?ice:k]),5);
    }
  },1,-.106+.211*drive,x*2.312);
}
