import {vane,vaneTip} from '../creatures/vanes.js';
import {rosette,marking} from '../creatures/contour.js';
import {dark,pearl,shade,lock,sides} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

const gold=0xffad21,jade=0x3fbb91,iris=0x7139a6;
const crest={
  house_crow:[.171,.202,.351,.122,.206,.282],
  javan_myna:[.196,.224,.246,.167,.256,.317],
  rock_pigeon:[.042,.075,.093,.043,.052,.058],
  sunrise_pitta:[.162],foampath_plover:[.22],chinaberry_finch:[.105]
};
export function loftBill(m,key,f,skin,c,edge){
  const lengths=crest[key];
  if(!lengths)return false;
  const n=lengths[f.profile]||lengths[0];
  const crow=key==='house_crow',myna=key==='javan_myna',dove=key==='rock_pigeon';
  if(dove){
    // A white cere overhangs the dark bill. Small contour feathers stay
    // on the crown even when a pigeon tucks its head against the crop.
    for(const d of sides)m.ellipsoid(.022*d,-.001,.131,.032,.019,.044,pearl,8,4);
    for(let j=-2;j<=2;j++)lock(m,.027*j,.071-.011*Math.abs(j),-.041,.006*j,n*.343-.031,
      -.096,.03,c,shade(c,1.138));
    return true;
  }
  const qty=f.extra?4:myna?3:2;
  for(let i=-qty;i<=qty;i++){
    const u=i/qty,j=Math.abs(u);
    const x=u*.081,y=.104-.022*j;
    const h=n*(myna?.62:.159)*(1-.427*j);
    const back=n*(myna?.943:1.377);
    m.curve([[x*.74,y-.018,.039,.029,c],[x*.916,y+h*.641,-back*.226,.039,c],
      [x,y+h,-back*.496,.034,i%2?c:shade(c,1.164)],
      [x*1.16,y+h*.812-.031*j,-back*.834,.021,c],
      [x*1.197,y+h*.573-.057*j,-back*(1-.096*j),.002,crow?0x272139:shade(c,1.324)]],7);
  }
  if(myna)for(const d of sides){
    rosette(m,skin,.082,d*1.377,.04,.457,gold);
    marking(m,skin,[[.076,d*1.463,.016],[.036,d*1.533,.023],
      [0,d*1.419,.015],[-.052,d*1.36,.003]],gold);
  }
  if(crow)for(const d of sides){
    for(let i=0;i<4;i++){
      lock(m,d*(.029+.018*i),-.061,.048,.028*d,
        -.122-.117*n+.014*i,-.057,.026,c,i%2?edge:c);
    }
  }
  return true;
}

export function collar(m,p,h,skin,c,edge){
  const dove=p.key==='rock_pigeon',myna=p.key==='javan_myna';
  if(!dove&&p.key!=='house_crow'&&!myna)return;
  const count=m.coarse?6:12;
  for(let i=0;i<(dove?3:2);i++){
    const lo=dove?[0x4e938c,0x744097,0x4e559b][i]:myna?c:0x555167;
    const hi=dove?[jade,iris,0x918fd8][i]:myna?shade(edge,.847):0x676881;
    for(let j=0;j<count;j++){
      const a=(j+.5+.5*(i%2))/count*6.283;
      const x=Math.sin(a),z=Math.cos(a),y=h+.173-i*.039;
      const b=.158+.024*i+.012*Math.max(0,-z);
      const x0=x*b,z0=z*b*.906+.089;
      lock(m,x0*.786,y,z0,.046*x,-.068+.009*i,.043*z,dove?.031:.026,
        j%2?lo:shade(lo,1.152),hi);
    }
  }
  if(dove||myna)for(const d of sides){
    for(let j=0;j<3;j++)rosette(m,skin,.176+j*.034,d*(1.357+d*.124+j*.192),.022,.168,
      dove?j===1?iris:jade:pearl);
  }
}
export function train(m,p,form,h,c,edge){
  const key=p.key;
  if(!crest[key])return false;
  const dove=key==='rock_pigeon',crow=key==='house_crow';
  const short=key==='sunrise_pitta'||key==='foampath_plover';
  const n=dove||form.extra?5:3;
  for(let j=-n;j<=n;j++){
    const u=j/n,f=Math.abs(u),w=dove?.059:.054;
    const back=(crow?.537:short?.259:dove?.475:.361)*(.74+.26*form.tail);
    const lift=form.train*(crow?1.061:.677)-(dove?.152:short?-.054:.061);
    const flare=dove?.261:short?.108:crow?.134:.187;
    const line=(y,z,k,s)=>[u*(.019+flare*k*form.fan)+s,h+y+.016*f,-.17-z*back*(1-.106*f)];
    const rows=[[0,0,.03,.5],[lift*.217,.381,.34,.857],[lift*.763,.817,.79,1],
      [lift*.96,.98,.984,.72],[lift,1,1,.036]].map(([y,z,k,b])=>[line(y,z,k,-w*b),line(y,z,k,w*b)]);
    const at=vane(m,rows,j%2?c:shade(c,1.154),edge,{axis:[0,1,0],camber:.021});
    if(!m.coarse||dove)m.sweep([[...at(.511,.5,.001),.005,c],
      [...at(.862,.5,.003),.002,dove?dark:edge]],4);
  }
  return true;
}

// Small objects actually rest in the beak, even on a forward jab.
export function offering(m,key,f){
  if(f.profile!==2&&f.profile!==3&&f.profile!==5)return;
  if(key==='house_crow'){
    m.curve([[-.251,.029,.151,.003,0x624630],[-.105,-.014,.146,.014,0x965937],
      [.068,-.023,.153,.015,0xa8734d],[.173,.034,.149,.011,0x895a3c],[.286,.067,.152,.002,0x4e381f]],6);
    m.rod(.109,-.011,.146,.268,-.054,.161,.009,0x7a4536,5);
    vaneTip(m,[.174,.034,.152],[.239,.082,.123],[.295,.135,.148],[.025,-.03,0],0x7fab31,0x427128);
  }else if(key==='javan_myna'){
    bead(m,0,-.037,.119,.045,0xef402f);
    m.curve([[0,-.014,.151,.006,0x793c26],[.041,.028,.167,.006,0x793c26],[.087,.034,.174,.002,0x8c6828]],5);
  }else if(key==='rock_pigeon'&&f.profile===5){
    for(let j=-2;j<3;j++)m.ellipsoid(.038*j,-.036+j*.007,.117,.031,.014,.016,
      j%2?gold:pearl,7,4);
  }
}
