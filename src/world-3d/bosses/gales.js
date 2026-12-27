import {scroll} from './brush.js';
import {joint,bead,sides,shade,gold,ice,cream,pearl,gleam,red,pink} from './forms.js';
import {gaze,blush,ink,sculpture,tau} from './finish.js';

export function billow(m,x,y,z,r,c,roll=0){
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,-.171,.991,.966,.829,c,10,7);
    if(m.coarse)return;
    const curl=[];
    for(let j=0;j<=12;j++){
      const u=j/12,a=u*7.827,r=.819-.759*u;
      curl.push([Math.cos(a)*r,Math.sin(a)*r,.171+.522*u,.269-.197*u,shade(c,1.094+.137*u)]);
    }
    m.curve(curl,6);
  },r,0,roll);
}
function cargo(m,j,t){
  const hue=[red,0x3aac76,0x3d5ed3][j];
  m.group(0,0,0,t,()=>{
    m.group(0,.044*Math.sin(t*2)+j*.058,.319,-.263,()=>{
      m.block(0,0,0,.159,.084,.071,hue,.008);
      if(!m.coarse)for(let i=-2;i<=2;i++)m.box(i*.026,0,.038,.008,.076,.009,shade(hue,.696));
    },1,.456,.471*Math.sin(t));
  });
}
function gale(m,p,c,chip){
  if(chip)return;
  for(let i=0;i<2;i++){
    const knots=[];
    for(let j=0;j<=17;j++){
      const u=j/17;
      const a=u*tau*1.339+i*Math.PI;
      const r=.091+.186*u+.102*Math.sin(u*2.891);
      knots.push([Math.sin(a)*r,.039+u*.404,Math.cos(a)*r,.013+.029*u,shade(c,.879+.387*u)]);
    }
    m.curve(knots,7);
  }
}
function rumbles(m,p,mother,chip){
  const {c,k}=p;
  m.ellipsoid(0,.026,-.011,.393,.291,.284,c,14,8);
  for(let j=0;j<10;j++){
    if(chip&&j>1&&j<6)continue;
    const a=tau*j/10;
    const r=.116+(j*53%9)*.006;
    billow(m,.311*Math.cos(a),.07+.213*Math.sin(a),-.011+.071*Math.cos(2*a),
      r,j%2?shade(c,1.28):k,a);
  }
  m.ellipsoid(0,.003,.184,.263,.192,.148,mother?0x9dccff:c,14,9);
  for(const d of sides){
    if(!mother) {
      billow(m,.286*d,-.072,.176,.112,k,d*.292);
      gaze(m,.123*d,.061,.316,.049,1.17,ink,.376);
    }else{
      blush(m,.126*d,-.047,.299,.052);
      m.curve([[d*.041,.018,.335,.008,ink],[d*.083,.073,.33,.017,ink],[d*.119,.071,.314,.014,ink],
        [d*.146,.022,.304,.008,ink]],7);
    }
    if(chip&&d<0)continue;
    m.group(.196*d,.104,.286,0,()=>{
      const bolt=[[0,0,0,.037,gold],[d*.126,.074,0,.031,gold],[d*.093,.086,0,.034,gold],
        [d*.224,.199,-.043,.002,cream]];
      m.sweep(bolt,5);
      m.sweep(bolt.map(([x,y,z,w])=>[x,y,z+.026,w*.378,gleam]),5);
    },1,0,(mother?.37:-.236)*d);
  }
}
export function typhoon(m,p){
  const {c,k,key,drive,prep,beat,t}=p;
  const mother=key==='typhoon_mother';
  const spin=t*(p.rage?4.117:2.211)+drive*3.216;
  const h=.619+.017*beat-.057*prep;
  for(let j=0;j<4;j++){
    const a=spin+j*1.57;
    const r=.063+j*.021;
    billow(m,Math.sin(a)*.174,.061,Math.cos(a)*.142,r,c,a);
  }
  m.group(0,0,0,spin,()=>{
    m.lathe([[.048,.015,.014,c,0,0,.109],[.133,.067,.071,k,.025,0,.046],[.248,.154,.157,c,0,0,-.026],
      [.418,.243,.214,k],[.547,.286,.267,c],[h+.067,0,0]],14,true);
    joint(m,p,1,.196,.251,.154,.124,chip=>gale(m,p,mother?0x91d7fb:0x5da6f2,chip));
  },1,.072*drive);
  if(mother&&!p.maim)for(let i=0;i<3;i++)m.group(0,.162,0,0,()=>cargo(m,i,spin+i*2.094));
  m.ellipsoid(0,h-.129,.021+.051*drive,.316,.191,.288,c,12,7);
  m.group(0,h,.038+.113*drive,beat*.19,()=>{
    joint(m,p,0,-.275,.161,.116,.137,chip=>sculpture(m,key+'/cloud/'+c+'/'+chip,q=>rumbles(q,p,mother,chip)));
    joint(m,p,2,0,-.042,.329,.112,chip=>{
      const w=mother?.069:.126;
      const y=mother?-.034:-.062;
      const open=chip?.23:1+.527*drive;
      m.ellipsoid(0,y,.326,w,w*.697*open,.021,ink,13,7);
      if(!chip){
        m.ellipsoid(0,y-w*.343*open,.342,w*.729,w*.317*open,.014,pink,10,6);
        if(!mother)for(const d of sides)for(const j of sides)m.frustum(d*.067,y+.054*j*open,.356,
          j>0?.001:.024,j>0?.024:.001,.063*open,cream,7);
      }
    });
    if(!p.arm)for(const d of sides) {
      for(let j=0;j<3;j++)scroll(m,.177*d,.13-j*.089,.137,d,.877-.077*j,
        mother?0x345da8:0x666084,mother?ice:0xc9b6e8,d*(.409-.359*j));
      if(!mother||d<0)m.sweep([[.206*d,.217,.186,.011,gold],[.297*d,.073,.251,.029,gleam],
        [.236*d,.067,.294,.018,0xffba15],[.321*d,-.083,.322,.004,gold]],5);
    }
    if(mother)for(const d of sides)m.group(.107*d,.251,.235,0,()=>{
      billow(m,0,0,0,.124,k,.028*d);
    });
  },1,-.214*prep+.324*drive,.161*beat);
}
