import {shade,sides,pearl,dark} from './shapes.js';
import {contour} from './contour.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

// Orbit, cheekbone and upper jaw form a single mask. The lower arch
// swings from just below the ears. Costumes can use a smaller calvarium.
export function deathMask(m,p,ivory,glow,open,lean=1){
  const brown=shade(ivory,.56),rim=shade(ivory,.769);
  const w=.239*lean;
  surface(m,finish.horn,()=>{
    m.lathe([[-.132,0,0,brown,.181],[-.111,.128,.121,rim,.139],
      [-.079,.146,.169,ivory,.084],[-.046,w*.777,.193,rim,.019],
      [-.007,w,.216,ivory,-.009],[.066,w*1.011,.238,ivory,-.006],
      [.173,w*.869,.21,ivory,-.021],[.239,w*.57,.149,ivory,-.029],
      [.277,w*.241,.081,ivory,-.032],[.282,0,0,rim,-.029]],16,true,true);
    for(const d of sides){
      m.group(.106*d,.011,.183,d*.411,()=>{
        m.ellipsoid(0,0,-.01,.101,.093,.046,rim,11,7);
        m.ellipsoid(0,0,.003,.084,.078,.041,dark,12,7);
        m.ellipsoid(-.008*d,.003,.042,.023,.032,.009,glow,8,5);
        m.ellipsoid(-.011*d,.01,.049,.009,.016,.003,pearl,6,4);
        m.curve([[-.09*d,.016,.011,.005,brown],[-.034*d,.058,.04,.019,ivory],
          [.028*d,.091,.029,.028,ivory],[.103*d,.081,-.025,.003,rim]],6);
        m.curve([[.091*d,.059,-.038,.014,ivory],[.112*d,-.054,-.022,.023,rim],
          [.075*d,-.087,.004,.038,ivory],[-.023*d,-.092,.029,.018,rim]],8);
      });
      m.sweep([[0,-.001,.208,.006,brown],[d*.014,-.042,.224,.019,dark],
        [d*.019,-.067,.246,.016,dark],[d*.032,-.076,.251,0,rim]],6,true);
    }
    m.group(0,-.062,.019,0,()=>{
      contour(m,[[.038,0,-.021,-.021],[.098,.127,-.124,-.033],
        [.172,.139,-.148,-.055],[.216,.103,-.144,-.081],
        [.238,0,-.128,-.128]],ivory,{n:10,back:dark,belly:rim});
      for(const d of sides)m.curve([[d*.17,.02,.009,.027,brown],
        [d*.161,-.071,.088,.023,ivory],[d*.101,-.122,.199,.022,rim]],6);
      for(let i=-2;i<=2;i++)m.block(i*.042,-.099,.221-.007*i*i,.038,.04,.033,ivory,.008);
    },1,.076+open*.416);
    for(let j=-3;j<=3;j++)if(j!==2||p.key!=='cursed_pirate')
      m.block(j*.038,-.118,.243-.006*j*j,.032,j*j===4?.053:.042,.029,j%2?ivory:pearl,.007);
  });
}
