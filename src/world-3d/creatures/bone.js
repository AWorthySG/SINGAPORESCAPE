import {shade,sides,pearl,dark} from './shapes.js';
import {contour,marking,rosette} from './contour.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

// Orbit, cheekbone and upper jaw form a single mask. The lower arch
// swings from just below the ears. Costumes can use a smaller calvarium.
export function deathMask(m,p,ivory,glow,open,lean=1){
  const brown=shade(ivory,.56),rim=shade(ivory,.769);
  const w=.239*lean;
  surface(m,finish.horn,()=>{
    // Run the cross sections from the maxilla to the crown, with the
    // occiput towards +Y locally. Creases sit on the triangular surface
    // even on the coarse skull seen in a crowd.
    m.group(0,0,0,0,()=>{
      const top=shade(ivory,1.162);
      const shell=contour(m,[[-.146,0,-.202,-.202,0,rim],
        [-.113,.127,-.257,-.026,.02,rim],[-.088,.163,-.251,.084,-.127,ivory],
        [-.046,w*.744,-.217,.185,.142,rim],[-.004,w*.931,-.216,.234,.153],
        [.077,w*1.032,-.229,.257,.049],[.146,w*.979,-.209,.246,.032],
        [.206,w*.816,-.164,.211,-.029],[.248,w*.567,-.118,.162,0,top],
        [.277,w*.291,-.056,.107,0,top],[.288,0,.027,.027,0,top]],
        ivory,{n:18,back:shade(ivory,.911),side:ivory,belly:top});
      marking(m,shell,[[.115,-2.52,.002],[.177,-2.47,.005],[.198,-2.823,.006],
        [.243,-2.592,.008],[.267,-2.931,.004],[.283,-2.853,.001]],brown);
      marking(m,shell,[[.112,.604,.001],[.136,.331,.005],[.18,.402,.006],[.207,.095,.005],
        [.238,.176,.004],[.272,.039,.001]],rim);
      if(!m.coarse){
        marking(m,shell,[[.198,-2.826,.005],[.211,-3.05,.003],[.193,-3.202,.001]],rim);
        for(const d of sides){
          marking(m,shell,[[.041,d*.981,.003],[.061,d*1.319,.011],[.054,d*1.527,.008],
            [.12,d*1.746,.004],[.143,d*1.714,.001]],rim);
          for(let i=0;i<4;i++)rosette(m,shell,.132+.016*i,d*(1.934-.148*i),.006+.002*(i%2),.036,rim);
        }
      }
    },1,-Math.PI/2);
    for(const d of sides){
      m.group(.106*d,.011,.183,d*.411,()=>{
        m.ellipsoid(0,0,-.01,.101,.093,.046,rim,11,7);
        m.ellipsoid(0,0,.006,.087,.078,.044,dark,12,7);
        m.ellipsoid(-.008*d,.003,.049,.026,.032,.011,glow,8,5);
        m.ellipsoid(-.011*d,.01,.059,.008,.017,.004,pearl,6,4);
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
