// Two reef horseshoe species. The front shield hinges clear of the
// walking legs, with the narrower abdomen moving on a second pivot.
import {contour,rosette} from './contour.js';
import {eye,shade,sides} from './shapes.js';

const bronze=0xc36c26,edge=0xfeae38,ivory=0xffdf88,deep=0x1b4549,ink=0x452f38;
function horn(m,x,y,z,d,h,l,r,c){
  m.curve([[x,y,z,r*.83,c],[x+r*.42*d,y+.25*h,z-.29*l,r,c],
    [x+d*r*1.37,y+h*.69,z-.68*l,r*.46,edge],[x+d*r*1.7,y+h,z-l,.001,ivory]],7);
}
function coral(m,x,y,z,d,colour){
  for(let i=-1;i<=1;i++){
    const w=.029*(1+.24*i);
    m.curve([[x,y,z,w*.7,deep],[x+w*i*d,y+.026,z-w*i,w,colour],
      [x+w*i*d*1.6,y+.044+.022*(1-i*i),z-w*i,w*.86,colour],
      [x+w*i*d*1.6,y+.064+.022*(1-i*i),z-w*i,.001,shade(colour,1.34)]],6);
  }
}
function hood(m,c,reef,field){
  const shell=contour(m,reef?[
    [-.334,0,.075,.075],[-.275,.276,.037,.164],[-.182,.503,.013,.223,-.24],
    [-.04,.563,.01,.271,-.24],[.131,.546,.023,.255,-.23],[.255,.451,.034,.183,-.17],
    [.352,.329,.044,.121,-.12],[.411,.21,.057,.098],[.455,0,.068,.068]
  ]:[
    [-.319,0,.072,.072],[-.263,.2,.021,.209],[-.142,.357,-.006,.292,-.26],
    [.008,.41,-.004,.334,-.28],[.132,.388,.023,.301,-.25],[.242,.317,.044,.213,-.32],
    [.329,.233,.073,.153,-.25],[.404,.123,.044,.099],[.482,0,-.012,-.012]
  ],c,{n:20,belly:deep,back:shade(c,1.28)});
  for(const d of sides){
    const lip=[],ridge=[];
    for(let i=0;i<=15;i++){
      lip.push([...shell(-.19+(reef?.645:.672)*i/15,1.997*d).slice(0,3),.016,edge]);
      ridge.push([...shell(-.178+.589*i/15,d*(.593+.17*i/15)).slice(0,3),.01,i<4?deep:bronze]);
    }
    m.sweep(lip,6);m.sweep(ridge,5);
    for(let j=0;j<(reef?6:3);j++){
      const z=-.129+j*(reef?.078:.149);
      rosette(m,shell,z,d*(.928+.254*(j%2)),reef?.03:.048,.161,edge,0xe46f29);
      rosette(m,shell,z-.031,d*.285,.022,.114,ivory);
    }
    for(let j=0;j<(reef?3:field?5:4);j++){
      const z=-.117+j*(reef?.157:.083),a=d*(1.62+.075*j);
      const [x,y]=shell(z,a,-.017);
      if(reef)coral(m,x,y+.012,z,d,j===1?edge:0x53d1af);
      else horn(m,x,y,z,d,.031+.013*j,.238-.036*j,.058-j*.005,c);
    }
    const [x,y,z]=shell(-.147,.969*d,-.024);
    if(!reef||field)horn(m,x,y,z,d,field?.18:.127,field?.25:.153,.051,c);
    if(reef)coral(m,x*.85,y+.027,z,d,0x318e85);
    if(!reef)horn(m,d*.351,.046,-.083,d,.029,.307,.069,c);
  }
}
function abdomen(m,c,reef,field,t,hit,reach){
  const h=reef?.11:.168;
  const rear=contour(m,[[-.356,0,.021,.021],[-.272,.136,-.057,h*.7,-.27],
    [-.119,.232,-.065,h,-.22],[-.019,.251,-.053,h*.94,-.25],[.156,0,.05,.05]],
    c,{n:12,belly:ink});
  for(const d of sides)for(let j=0;j<4;j++){
    const z=-.062-.067*j;
    const [x,y]=rear(z,1.61*d,-.023);
    horn(m,x,y,z,d,.043+j*.009,.093,.039,j%2?edge:c);
  }
  // The upward spike flexes at the socket. Barbs share its local frame.
  m.group(0,.012,-.291,.117*Math.sin(t*4.81),()=>{
    const l=(reef?.506:.671)*reach;
    m.sweep([[0,0,.062,.036,ink],[0,0,0,.066,bronze],[0,0,-l*.28,.041,c],
      [0,0,-l*.7,.031,edge],[0,0,-l,.001,ivory]],8,true);
    for(const d of sides)for(let j=0;j<(field?6:4);j++){
      horn(m,d*.023,0,-l*(.169+j*.098),d,.021,l*.136,.022-.002*j,edge);
    }
  },1,(reef?.553:.81)+.563*hit+.073*Math.sin(t*3.1));
}
export function copperback(m,p,reef){
  const {form,step,hit,t}=p,field=!!form?.habitat;
  const h=.174+.027*Math.abs(step),c=reef?0x2a9480:0x3c7975;
  m.group(0,h,.198*hit,0,()=>{
    for(const d of sides){
      for(let j=0;j<4;j++){
        const stride=step*(j%2?-1:1)*d,z=.185-.16*j,x=d*(reef?.498:.378);
        const y=-h+.057*Math.max(0,stride);
        m.curve([[d*.119,-.025,z,.044,ink],[x*.83,-.061,z+.042,.043,bronze],
          [x,-.107,z+.057*stride,.035,edge],[x*.94,y,z+.097*stride-.013,.001,ivory]],7);
      }
      const x=d*(reef?.249:.189);
      m.curve([[x*.61,-.049,.098,.049,ink],[x,-.077,.284,.047,bronze],
        [x*1.219,-.088,.361+hit*.111,.049,edge],[x*1.11,-.117,.458+hit*.152,.001,ivory]],8);
    }
    m.group(0,.012,-.162,0,()=>abdomen(m,c,reef,field,t,hit,form?.reach??1),1,-.117-.19*hit);
    contour(m,[[-.291,0,0,0],[-.191,.176,-.091,.063],[.121,.307,-.121,.136],
      [.262,.231,-.107,.092],[.358,.116,-.083,.048],[.386,0,-.009,-.009]],
      bronze,{back:ink,belly:edge});
    for(const d of sides){
      m.group(d*.111,-.01,.321,d*.31,()=>{
        m.ellipsoid(0,0,0,.079,.074,.047,ink,9,6);
        eye(m,0,-.002,.026,.055,true,0xea8633,d);
      });
    }
    m.group(0,0,.014,0,()=>hood(m,c,reef,field),1,-.061+.188*hit);
  });
}
