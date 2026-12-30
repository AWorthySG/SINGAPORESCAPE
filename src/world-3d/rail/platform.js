import { sides, white, cream, plaster, glass, shade, steel, slate, navy, red, brick,
  base, pillar, stairs, gold, plank, bead } from '../ports/masonry.js';
import {annexFronts} from './rear.js';
import { canopy } from './roof.js';
import { courses, facing, windowLight, mix } from '../../preview-3d/carpentry.js';
import { letters } from '../city/letters.js';

export function train(m,p,t=0) {
  const {lod,line,seed}=p;
  const surface=p.kind==='cutting',local=p.kind==='passing';
  // The train remains on the model's own rails, clear of streets and
  // adjacent interaction tiles. Door travel pauses before pulling away.
  const v=t?((t+seed%13)%13)/13:0;
  const arrive=v<.236?-((1-v/.236)**2):v>.806?((v-.806)/.194)**2:0;
  const open=v>.263&&v<.773?Math.min(1,(v-.263)*13,(.773-v)*13):0;
  const x=arrive*(local?.431:.207);
  const y=surface?.815:local?.883:1.267;
  m.group(x,y,-.031,0,()=>{
    courses(m,0,0,[[-.015,2.596,.463,.112,slate],[.05,2.769,.554,.137,white],
      [.252,2.773,.565,.131,navy],[.438,2.71,.545,.137,white],
      [.496,2.627,.448,.103,steel]],lod?1:2);
    if(!lod)for(const d of sides) {
      m.box(.979*d,.532,0,.426,.074,.278,cream);
      m.group(1.368*d,.32,0,d*Math.PI/2,()=>{
        windowLight(m,0,0,.008,.371,.167,0x255978);
        facing(m,0,.059,.014,.142,.023,0xffbb45);
        facing(m,0,0,.016,.018,.172,navy);
      },1,-.189);
      for(const b of sides)bead(m,1.38*d,.146,.153*b,.041,d>0?0xffe37d:red);
    }
    for(const d of sides) {
      m.box(0,.159,.283*d,2.698,.079,.035,line);
      for(let j=-4;j<=4;j++){
        const x=j*.298;
        if(Math.abs(j)===2&&!lod) {
          m.box(x,.234,.294*d,.274,.393,.036,navy);
          for(const a of sides) {
            const dx=x+(.069+open*.087)*a;
            m.box(dx,.236,.32*d,.127,.396,.029,0xd0dbd9);
            m.box(dx,.329,.342*d,.101,.153,.037,0x205479);
            m.box(dx,.158,.341*d,.12,.066,.031,line);
          }
        } else m.group(x,.337,.284*d,d<0?Math.PI:0,()=>{
          windowLight(m,0,0,0,.245,.164,j%2?0x44859f:0x29556d,!lod&&j%2);
        });
      }
    }
    for(let j=-3;j<=3;j++)m.rod(j*.329,-.043,-.221,j*.329,-.043,.221,.061,slate,7);
  });
}

export function platform(m,p) {
  const {kind,has,lod,preview,top,wall,id,roof}=p;
  const cut=kind==='cutting',local=kind==='passing';
  const y=cut?.717:local?.786:1.171;
  if(local)base(m,3.399,1.431);
  for(const a of sides) {
    for(const b of sides) {
      const r=has('columns')?.138:.101;
      pillar(m,a*1.154,b*.388,.084,y-.11,r,wall,steel,false);
      if(has('beams'))m.rod(1.164*a,.166,b*.409,.782*a,y-.036,.413*b,.047,top,6);
    }
    if(has('brick')||cut) m.box(a*1.216,.429,0,.243,.764,1.093,brick);
    if(has('stair')||has('escalator')) {
      m.group(a*.903,0,.107,a*1.571,()=>{
        stairs(m,0,.02,.39,y-.19,slate,6,.073);
        plank(m,.256,y,.138,.256,.236,.681,.072,.073,steel);
      });
    }
  }
  courses(m,0,0,[[y-.243,3.317,1.031,.079,navy],[y-.197,3.436,1.192,.064,steel],
    [y-.164,3.487,1.377,.076,wall],[y-.019,3.489,1.38,.059,steel],
    [y+.039,3.47,1.381,.059,steel]],2);
  for(const d of sides) {
    m.box(0,y+.046,.21*d,3.46,.067,.039,slate);
    m.box(0,y+.047,.534*d,3.446,.031,.052,gold);
    if(!local) {
      for(let j=-2;j<=2;j++) {
        const x=.761*j;
        m.box(x,y+.451,.543*d,.078,.861,.066,has('steel')?steel:wall);
        if(!lod) m.box(x,y+.789,.544*d,.16,.103,.137,top);
        if(j<2&&has('beams')) {
          m.rod(x,y+.801,.543*d,x+.389,y+.986,.536*d,.032,top,5);
          m.rod(x+.761,y+.801,.54*d,x+.389,y+.986,.536*d,.029,top,5);
        }
      }
      if(has('screen')||has('louvers')||has('fins'))for(let j=-8;j<=8;j++) {
        m.box(.178*j,y+.367,.586*d,.058,.659-.074*(j%2),.046,j%2?top:wall);
      }
      if(has('vents'))for(let j=0;j<3;j++)m.box(0,y+.644+.071*j,.563*d,3.083,.039,.057,shade(top,.641));
      m.box(0,y+.823,.571*d,3.283,.093,.106,top);
      if(!lod){
        // Platform half-gates leave the carriage windows and sliding doors
        // visible. Brace frames support the upper lip at every other bay.
        m.group(0,y,0,d<0?Math.PI:0,()=>{
          m.box(0,.086,.584,3.174,.046,.045,steel);
          for(let i=-4;i<=4;i++){
            const x=i*.354;
            if(Math.abs(i)!==2)windowLight(m,x,.139,.591,.303,.119,0x63b2ba,i%2);
            m.box(x-.154,.155,.589,.024,.181,.031,white);
            m.box(x,.247,.592,.347,.026,.032,0xf4cb5b);
          }
          m.box(0,-.133,.693,3.224,.032,.019,p.line);
          if(p.sign?.name){
            m.box(0,.758,.62,1.076,.116,.051,navy);
            letters(m,0,.758,.65,.972,.081,p.sign.name.toUpperCase(),white);
          }
          for(const a of sides){
            m.rod(a*1.516,.572,.55,a*1.267,.824,.565,.024,mix(wall,steel,.41),6);
            const x=a*1.118;
            m.box(x,.775,.61,.439,.027,.027,0xffdd89);
          }
        });
      }
    }
  }
  if(!local) {
    const h=y+.93;
    if(has('twin'))for(const d of sides)m.group(.771*d,0,0,0,()=>canopy(m,p,h+.054*d,1.673,1.433));
    else canopy(m,p,h,3.397,1.488);
    if(id==='expo'){
      m.group(1.074,0,.525,0,()=>canopy(m,p,y+.607,.923,.867,'dome',top));
    }
    if(roof==='gable'&&!lod)for(const d of sides) {
      m.rod(d*1.166,h-.12,.646,0,h+.29,.67,.038,cream,6);
      m.rod(d*.764,h-.12,.646,d*.251,h+.236,.67,.032,navy,6);
    }
  }
  if(preview) {
    for(let i=-3;i<=3;i++)m.box(i*.419,y+.073,0,.173,.067,.647,wall);
  } else if(lod)train(m,p);
}

export function annex(m,p) {
  const {has,id,kind,wall,top}=p;
  const bridge=has('linkway')||has('bridge'),hdb=id==='ang_mo_kio';
  const towers=has('towers'),shops=has('mall')||has('shops');
  if(bridge) {
    const y=kind==='viaduct'?1.142:.733;
    m.group(-1.347,0,-.102,0,()=>{
      m.box(0,y,0,.741,.158,.541,steel);
      m.box(0,y+.213,0,.727,.232,.454,glass);
      windowLight(m,0,y+.207,.231,.707,.241,0x389095);
      courses(m,0,0,[[y+.332,.817,.55,.056,steel],[y+.387,.812,.539,.056,top],
        [y+.453,.748,.459,.075,top]],2);
      if(!p.lod)for(let i=-2;i<=2;i++)m.box(i*.173,y+.206,.242,.023,.266,.024,white);
      pillar(m,-.268,0,.092,y-.11,.088,wall,steel);
    });
  }
  if(hdb||towers||shops||kind==='integrated') {
    const n=towers?2:1;
    for(let i=0;i<n;i++){
      const x=hdb?-.601:towers?.417+i*.776:0;
      const w=hdb?1.237:towers?.687:2.967;
      const h=hdb?2.452:towers?2.834-i*.436:2.028;
      m.group(x,0,-.749,0,()=>{
        m.box(0,h*.5,0,w,h,.579,hdb?plaster:wall);
        m.box(0,h,0,w+.058,.071,.607,top);
        m.box(.088,h+.067,0,w*.307,.126,.319,hdb?cream:steel);
        const count=hdb?4:towers?2:7;
        annexFronts(m,p,w,h,count,towers,hdb);
        for(let j=0;j<(hdb?2:4);j++){
          for(let k=0;k<count;k++){
            const x=w*((k+.5)/count-.5);
            windowLight(m,x,h-.154-j*(hdb?.149:.267),.301,w*.81/count,hdb?.076:.194,(k+j)%3?glass:navy,false);
          }
        }
      });
    }
  }
}
