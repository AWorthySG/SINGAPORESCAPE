// Foreground architecture on the same 180 × 118 plate as mrt-entrances.mjs.
// Keep the platform code and the street sign clear. Reference choices and
// the details interpreted from plans are in docs/mrt-circle-entrances.md.
const ink = '#23304a';
const ivory = '#fff9df';

export function circleDetails(ctx, id) {
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';

  function trace(coords) {
    ctx.beginPath();
    ctx.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
  }
  function finish(colour, width) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function line(colour, width, coords) {
    trace(coords);
    finish(colour, width);
  }
  function girder(colour, width, coords) {
    trace(coords);
    finish(ink, width + 2.4);
    finish(colour, width);
  }
  function shape(colour, coords, width = 1.7) {
    trace(coords);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    if (width) finish(ink, width);
  }
  function panel(colour, x, y, w, h, width = 1.5) {
    shape(colour, [x,y, x+w,y, x+w,y+h, x,y+h], width);
  }
  function oval(colour, x, y, a, b, width = 1.5, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, a, b, angle, 0, 2*Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
    if (width) finish(ink, width);
  }
  function sides(paint) {
    ctx.save();
    paint();
    ctx.translate(174, 0);
    ctx.scale(-1, 1);
    paint();
    ctx.restore();
  }
  function arc(colour, width, x, y, cx, cy, endX, endY) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(cx,cy,endX,endY);
    finish(colour,width);
  }

  switch (id) {
    case 'chinatown':
      // Pagoda Street. White supports, with transparent glass between
      // the front and back rafters. The slope continues across the apex.
      shape('#9bd0d9', [18,41, 86,18, 98,10, 167,33, 155,43, 86,26, 21,47]);
      shape('#e0fcf3', [19,41, 31,31, 98,10, 86,18], 1.5);
      shape('#73b6c3', [19,42, 87,21, 155,42], 1.4);
      sides(() => {
        shape('#b5e1dc', [27,41, 86,23, 86,41], 0);
        shape('#f5fff1', [47,40, 58,32, 66,30, 54,40], 0);
        for (let i = 0; i < 4; i++) {
          const x = 35 + 13*i;
          line('#56778a', 1.5, [x,41, x,39-i*4, x+10,29-i*4]);
        }
        girder('#d0dad2', 3, [37,95, 37,42, 61,32]);
        panel('#f6f1dd', 32,43,9,50,1.8);
        panel('#b6c3c2', 38,44,2,48,0);
        panel('#d4dacf', 31,91,11,5);
        line('#fffef2', 2, [34,47, 34,86]);
        girder('#f6f1dc', 2.4, [26,44, 37,54, 51,42]);
      });
      girder('#fffce9', 3, [18,42, 87,19, 156,42]);
      girder('#fdf8e2', 2.3, [23,43, 152,43]);
      break;

    case 'clarke_quay':
      // A continuous bent fascia, with the lighter return inside the curl.
      for (const [colour, width, y] of [[ink,10,0],['#24758d',7,0],['#91e9ec',2.5,-2],[ivory,1,2]]) {
        ctx.beginPath();
        ctx.moveTo(18,38+y);
        ctx.bezierCurveTo(46,9+y, 76,30+y, 102,37+y);
        ctx.bezierCurveTo(129,45+y, 151,46+y, 164,30+y);
        finish(colour,width);
      }
      for (const x of [48,56]) girder('#a5d7d8', 2.5, [x-9,31, x,53, x,89]);
      for (let i=0; i<3; i++) panel('#e8c6a2', 58-4*i,91+4*i,18,4,1);
      break;

    case 'little_india':
      // Repeat the leaf-shaped openings of the station's metal screens.
      for (const x of [40,120]) {
        panel('#435c69',x,60,12,32);
        for (const y of [63,73,83]) {
          shape('#b7dbce',[x+6,y, x+10,y+5, x+6,y+9, x+2,y+5],.9);
          line('#fdf2c2',1.3,[x+6,y+2, x+6,y+7]);
        }
      }
      break;

    case 'woodleigh':
      // Louvres bend with the silver zinc roof and stop at the glass.
      for (const y of [42,46,50]) {
        arc(ink,3.2,25,y,86,y-30,149,y);
        arc('#ccdbd7',1.4,25,y-.4,86,y-30.4,149,y-.4);
      }
      sides(() => {
        for (const x of [30,39,48]) line('#f0fcf2',1.7,[x,56, x+5,50]);
        girder('#92a7ad',2.2,[30,47, 38,61, 38,91]);
      });
      break;

    case 'serangoon':
      // Exit B. A triangular opening cut into a deep red, square-ended box.
      shape('#ef7152',[14,27, 28,16, 162,16, 157,27],2);
      shape('#8d293a',[157,27, 162,16, 168,22, 168,82, 157,95],2);
      sides(() => {
        shape('#d83833',[15,25, 87,25, 87,32, 31,94, 15,94],2);
        shape('#882537',[30,93, 87,32, 87,40, 41,93],1.3);
        line('#ff9266',2.4,[18,89, 18,29, 83,29]);
        line('#f75942',2,[23,86, 72,34]);
        for (const y of [43,61,79]) line('#a03940',1,[17,y, 28,y]);
      });
      line('#ff9b6a',1.4,[19,25, 153,25]);
      break;

    case 'kovan':
      sides(() => {
        girder('#b6c9ce',3,[27,91, 30,57, 53,26]);
        girder('#f0f1da',2,[31,58, 23,42]);
      });
      arc(ink,5.5,21,43,87,-6,153,43);
      arc('#cfdee0',3,21,43,87,-6,153,43);
      break;

    case 'hougang':
      // The shallow circular roof as seen from below its leading edge.
      oval('#506677',87,31,70,14,2);
      oval('#bacdd1',87,26,70,14,2);
      oval('#82a7b3',87,26,53,9,1.3);
      oval('#cbe4de',87,25,46,6,1.1);
      arc(ivory,2.4,28,23,68,8,123,17);
      for (const x of [44,66,108,130]) line('#556d83',1.2,[x,34, x+(x-87)*.22,39]);
      break;

    case 'buangkok':
      // Highlights taper towards the steel masts of the tensile canopy.
      girder('#eef4e9',2.5,[23,46, 23,9]);
      girder('#eef4e9',2.5,[150,48, 150,20]);
      ctx.beginPath();
      ctx.moveTo(23,11);
      ctx.quadraticCurveTo(50,39,87,32);
      ctx.quadraticCurveTo(122,42,150,21);
      ctx.lineTo(158,44);
      ctx.quadraticCurveTo(126,38,92,45);
      ctx.quadraticCurveTo(54,31,18,42);
      ctx.closePath();
      ctx.fillStyle='#fffbee';
      ctx.fill();
      finish(ink,2.2);
      shape('#c6d9d8',[24,16, 44,35, 22,39],0);
      shape('#b7ced1',[149,25, 152,41, 122,39],0);
      arc('#b9cecf',2,24,16,51,32,91,43);
      arc('#b9cecf',1.6,149,25,127,35,95,43);
      for (const x of [23,150]) oval(ivory,x,x===23?10:21,2.4,2.4);
      break;

    case 'sengkang':
      // The two pieces of stained glass contrast old and new Sengkang.
      for (const [x,tones] of [[21,['#ffd17b','#d97853','#913f51']],[119,['#79c7c2','#4992b9','#51558a']]]) {
        panel('#37556b',x,62,33,27);
        for (let i=0; i<4; i++) {
          const u=x+2+i*7.5, v=68+(i%3)*5;
          shape(tones[i%3],[u,64, u+7,64, u+7,v, u,v+5],1);
          shape(tones[(i+1)%3],[u,v+5, u+7,v, u+7,87, u,87],1);
        }
      }
      break;

    case 'punggol_mrt':
      // The light rail deck runs above the North East Line entrances.
      panel('#637b8b',21,31,132,12,2);
      for (let x=24; x<151; x+=14) {
        panel('#9dd5df',x,33,10,6,1.2);
        line(ivory,.9,[x+1,37, x+5,34]);
      }
      girder('#d0dad8',3.2,[16,42, 158,42]);
      line('#587283',2,[19,46, 156,46]);
      break;

    case 'bras_basah':
      // The submerged grid reads through the shallow pool on the roof.
      shape('#2d839c',[11,48, 33,28, 138,28, 161,48],2);
      for (let i=0; i<=7; i++) line('#64c5ce',1.3,[36+i*14,29, 17+i*20,47]);
      for (const y of [33,39,44]) line('#5acabf',1.4,[64-y,y, 108+y,y]);
      shape('#9aebe8',[59,29, 102,29, 83,45, 46,45],0);
      for (const [x,y,w] of [[28,39,15],[36,36,19],[62,32,29],[52,41,15],[95,42,30],[111,39,18],[121,34,16],[135,44,12]]) {
        line('#edfff8',1.6,[x,y, x+w,y]);
      }
      girder('#afc5bd',2,[11,49, 161,49]);
      break;

    case 'promenade':
      sides(() => {
        shape('#c6e0e2',[13,17, 57,33, 77,42, 24,29],1.7);
        line(ivory,1.8,[18,20, 63,37]);
        girder('#9cb8be',2.4,[28,31, 43,54, 43,92]);
        line('#effaf6',2,[32,63, 39,55]);
      });
      break;

    case 'nicoll_highway':
      // Glazed edge of the enclosed pedestrian link.
      panel('#425466',5,32,47,17);
      for (const x of [7,18,29,40]) {
        panel('#b7dadd',x,34,9,11,1);
        line('#edfbee',1.2,[x+1,41, x+6,35]);
      }
      girder('#e1e2dd',3,[5,31, 50,31, 62,38]);
      girder('#8897a2',2,[7,49, 46,49, 56,57]);
      break;

    case 'stadium':
      // WOHA's thick, ribbed sweep returns down to the plaza at one end.
      // Keep the opposite shoulder straight to leave the skylight open.
      shape('#53677d',[16,91, 16,34, 27,19, 49,12, 54,17, 35,38, 32,92],2);
      for (const x of [20,25,30]) line('#acbac3',1.7,[x,88, x,39, x+8,22]);
      for (let i=0; i<7; i++) {
        const y=9+3.4*i, x=162-4*i;
        arc(ink,5.7,50,y,x-5,y-7,x,91);
        arc(i%2?'#8b9fb3':'#c6d0d5',3.7,50,y,x-5,y-7,x,91);
      }
      line(ivory,1.5,[18,39, 30,20, 49,10]);
      break;

    case 'caldecott':
      sides(() => {
        girder('#d3e2df',3.4,[27,46, 51,92]);
        girder('#93b5bb',3.4,[27,92, 49,49]);
        oval('#e6f4ec',39,69,3,3);
      });
      break;

    case 'bukit_brown':
      // Service vents only, well away from the shutter and barrier.
      for (const x of [33,121]) {
        panel('#66747c',x,12,20,24,2);
        panel('#acb8af',x-3,10,26,5,1.8);
        for (let y=18; y<34; y+=4) line('#c5d1c0',1.8,[x+3,y, x+17,y]);
      }
      break;

    case 'botanic_gardens':
      // The floral skylight above the planted approach.
      oval('#3a7887',87,26,28,16,1.8);
      for (let i=0; i<8; i++) {
        const a=i*Math.PI/4;
        oval(i%2?'#8bcec2':'#ddf5c9',87+Math.cos(a)*14,26+Math.sin(a)*8,8,3.5,1.1,Math.atan2(Math.sin(a)*.6,Math.cos(a)));
      }
      oval('#ffd272',87,26,5,4);
      break;

    case 'holland_village':
      sides(() => {
        shape('#b7ebed95',[26,50, 52,46, 52,93, 26,93],1.5);
        line('#fafff1',2,[30,71, 48,52]);
        line('#d3fbf6',1.3,[30,79, 47,61]);
        line('#456678',1.6,[39,50, 39,93]);
      });
      break;

    case 'keppel':
      // The three coloured ventilation housings recall cable car cabins.
      for (const [x,y,c] of [[23,12,'#f5c34c'],[47,7,'#438ec3'],[71,15,'#e05848']]) {
        shape(c,[x,y+5, x+4,y, x+17,y, x+21,y+5, x+21,30, x,30],1.8);
        panel('#2d4b5b',x+3,y+5,15,8,1);
        for (const dy of [7,10]) line('#99bfc6',1,[x+5,y+dy, x+16,y+dy]);
        line(ivory,1.4,[x+5,y+2, x+15,y+2]);
      }
      break;

    case 'cantonment':
      girder('#307563',4,[24,36, 149,36]);
      line('#a0d7a6',1.6,[25,35, 148,35]);
      for (const x of [52,115]) {
        panel('#3a7769',x,55,8,41,1.6);
        line('#a2d5b5',1.3,[x+2,57, x+2,92]);
        panel('#74a793',x-2,53,12,5);
      }
      break;
  }
  ctx.restore();
}
