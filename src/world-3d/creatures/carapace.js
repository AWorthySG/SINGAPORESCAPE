// Carapace and chelae. Keep the palm and fixed finger on one continuous
// ridge. Only the opposing finger pivots, including on a broken boss claw.
import {contour,marking,rosette} from './contour.js';
import {shade,sides} from './shapes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

export function palm(m,d,base,edge,chip=false){
  surface(m,finish.horn,()=>{
    const root=shade(base,.674),lip=shade(base,1.166),cut=shade(base,.577);
    const rows=[[-.139,0,0,root,-.039,0,-.019*d],[-.111,.074,.057,root,-.031,0,-.012*d],
      [-.076,.124,.098,base,-.014,0,-.005*d],[-.016,.148,.112,base,0,0,.014*d],
      [.037,.138,.099,base,.011,0,.033*d],[.071,.108,.082,base,.013,0,.056*d],
      [.102,.076,.069,lip,.016,0,.083*d],[.148,.056,.051,base,.021,0,.107*d]];
    if(chip)rows.push([.155,.046,.047,cut,.021,0,.093*d],[.164,0,0,cut,.018,0,.083*d]);
    else rows.push([.19,.047,.042,base,.029,0,.108*d],[.234,.039,.031,edge,.039,0,.092*d],
      [.269,.027,.021,edge,.052,0,.063*d],[.292,.013,.012,cut,.063,0,.027*d],
      [.302,0,0,cut,.068,0,.004*d]);
    m.lathe(rows,m.coarse?9:14,true,true);
    if(m.coarse)return;
    // A ridge on each face and shorter spines on the back of the hand.
    for(const a of sides){
      m.curve([[-.069*d,-.069,.069*a-.008,.001,root],[.011*d,-.027,.114*a,.008,lip],
        [.089*d,.035,.084*a+.011,.005,lip],[.131*d,.088,.054*a+.011,.001,base]],5);
    }
    for(let j=0;j<3;j++){
      const y=.013+.042*j,x=.14+.012*Math.sin(2.243*j);
      m.sweep([[d*x,y-.028,.013,.022,base],[d*(x+.028),y,.014,.014,lip],
        [d*(x+.043),y+.026,.007,.001,edge]],6,true);
    }
    if(!chip)for(let j=0;j<4;j++){
      const y=.128+.034*j,x=.066-.013*Math.abs(2-j);
      m.sweep([[d*(x+.011),y+.008,.034,.012,base],[d*(x-.002),y,.034,.012,edge],
        [d*(x-.019),y-.014,.033,.0002,cut]],5,true);
    }
  });
}

export function finger(m,d,c,edge,chip=false){
  const cut=shade(c,.521);
  surface(m,finish.horn,()=>{
    const rows=[[-.064,0,0,cut,0,0,.006*d],[-.032,.057,.051,c,-.013,0,.008*d],
      [.004,.062,.056,c,0,0,-.012*d],[.041,.051,.041,c,.003,0,-.033*d],
      [.091,.039,.034,c,.009,0,-.048*d]];
    if(chip)rows.push([.101,.035,.031,cut,.012,0,-.046*d],[.109,0,0,cut,.012,0,-.042*d]);
    else rows.push([.149,.033,.027,edge,.009,0,-.041*d],[.199,.021,.018,edge,.011,0,-.014*d],
      [.233,.011,.008,cut,.015,0,.016*d],[.249,0,0,cut,.019,0,.042*d]);
    m.lathe(rows,m.coarse?8:12,true,true);
    if(!chip&&!m.coarse)for(let j=0;j<3;j++){
      const y=.078+.034*j;
      m.sweep([[-.018*d,y-.003,.015,.013,c],[.006*d,y,.017,.008,edge],
        [.014*d,y+.013,.014,.001,cut]],5,true);
    }
  });
}

export function chela(m,d,c,edge,hit,aperture=.53){
  palm(m,d,c,edge);
  m.group(-.043*d,.052,.049,0,()=>finger(m,d,c,edge),1,0,d*(aperture*(1-hit)-.01*hit));
}

export function carapace(m,top,face,belly,{broken=false,spots=false,tall=false,fleck=0}={}){
  const high=tall?.307:.265,shadeC=shade(top,.724),base=broken?shade(top,.747):top;
  const shell=contour(m,[[-.354,0,.047,.047],[-.304,.212,-.062,.163],
    [-.214,.361,-.117,high*.86,.174],[-.101,.411,-.166,high,.161],
    [.036,.422,-.191,high,.137],[.139,.39,-.186,high*.925,.187],
    [.224,.334,-.163,.206,.132,face],[.287,.247,-.144,.167,-.081,face],
    [.344,.162,-.118,.123,-.114,face],[.375,.082,-.089,.078,0,face],
    [.393,0,-.018,-.018]],base,{n:22,belly,bib:-.443,back:shade(base,1.076)});
  // Paired gastric grooves and swept lateral crests give the top plane
  // individual lobes. They lie on the surface of each detail level.
  for(const d of sides){
    marking(m,shell,[[-.289,.334*d,.004],[-.168,.408*d,.01],[-.021,.386*d,.012],
      [.019,.571*d,.009],[.162,.715*d,.006],[.236,.982*d,.002]],shadeC);
    if(m.coarse)continue;
    marking(m,shell,[[-.282,.781*d,.001],[-.183,.854*d,.006],[-.133,.971*d,.012],
      [.047,1.164*d,.006],[.139,1.292*d,.001]],shadeC);
    if(spots)for(let i=0;i<5;i++){
      const a=(.689+.248*(i%2))*d;
      rosette(m,shell,-.181+.085*i,a,(fleck?.032:.019)+.007*Math.cos(i),fleck?.132:.084,fleck||shade(top,1.342));
    }
    for(let j=0;j<3;j++){
      const z=.075+.085*j;
      const [x,y,u]=shell(z,d*(.182+.041*j),-.003);
      m.sweep([[x,y,u,.012,base],[x*1.174,y+.019,u+.018,.008,shade(base,1.221)],
        [x*1.298,y+.016,u+.029,.001,base]],6,true);
    }
  }
  if(!m.coarse)for(let i=0;i<3;i++){
    const z=.109+.064*i,arc=.896-.083*i;
    marking(m,shell,[[z,Math.PI-arc,.001],[z-.029,Math.PI-.482,.004],
      [z-.042,Math.PI,.007],[z-.029,Math.PI+.482,.004],[z,Math.PI+arc,.001]],shade(belly,.704));
  }
}
