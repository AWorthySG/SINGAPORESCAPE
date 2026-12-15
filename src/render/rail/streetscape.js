// Roadside details, grouped like the small painted shopfronts. The street
// plates use local names while the rest of each view is shared down a street.
import { scene } from '../cityViews.js';

const ink = '#30334a', white = '#fff5cd', green = '#095e4c';
const streets = new Map();

export function streetBlade(name) {
  if (!streets.has(name)) streets.set(name, { draw: scene(({ ctx, line, rect, spray, oval }) => {
    // White curb, green street blade, concrete footings and a flowering verge.
    oval(62, 79, 57, 5.5, '#a2bb66', '#39734a', 1.4);
    for (const x of [21, 103]) {
      rect(x - 2.5, 37, 5, 42, '#697983', ink, 1.6);
      rect(x - 1.5, 40, 1.5, 37, '#daf0e8');
      rect(x - 6, 73, 12, 6, '#d9dfd0', ink, 1.5);
    }
    rect(3, 31, 118, 26, green, ink, 2);
    rect(5, 33, 114, 22, null, '#f5ffdc', 1.5);
    line('M8 52H116', '#178562');
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'white';
    ctx.fillText(name, 62, 48.5, 108);
    spray(13, 77, .76); spray(33, 79, .69, '#fa6888');
    spray(91, 78, .56); spray(108, 76, .94, '#ff839f');
  }) });
  return streets.get(name);
}

// Mature rain trees along the paths have wide, branching crowns. A park
// connector passes the trunks, with white bicycle markings and a centre dash.
export const parkLane = { draw: scene(({ shape, rect, oval, gradient, spray, line }) => {
  oval(62, 73, 57, 13, gradient(57, 86, '#78af4e', '#bfda62'), green);
  shape('M4 73L106 54L119 61L24 84Z', '#b96f57');
  line('M7 72L106 54M24 84L118 61M40 74l10 -2m10 -2l10 -2m10 -2l10 -2', white, 1.35);
  for (const [x, y, h] of [[83,55,25], [47,65,33], [22,71,24]]) {
    const t = y - h;
    shape(`M${x-7} ${y}q7 -6 4 -${h-7}l-13 -10 3 -4 13 9 16 -12 3 4 -16 14q-1 ${h-11} 4 ${h-6}Z`,
      gradient(t,y,'#6d4d46','#b06945'));
    line(`M${x-3} ${y-4}q4 -10 1 -${h-7}l-7 -7`, '#e0a356', 1.8);
    for (const [u,v,s] of [[-15,0,1],[15,-2,1],[1,-10,1.26],[1,1,1.1]]) spray(x+u,t+v,s);
  }
  for (const x of [69, 80]) oval(x,74,4,4,null,white,1.2);
  line('M69 74l3 -6 4 6h-7m7 0 2 -8h-3m-4 3 7 -1 2 6', white);
  spray(106, 75, 1.1, '#f5728b');
}) };

// The blue cab at a sheltered pick-up bay, with the black and yellow kerb.
export const taxiBay = { draw: scene(({ shape, rect, oval, line, gradient, spray }) => {
  shape('M4 71L87 56L120 66L104 83H15Z', '#737685');
  for (let x = 13; x < 105; x += 14) {
    rect(x, 64, 14, 5, ink); rect(x, 64, 7, 5, '#ffd554');
  }
  rect(10, 30, 5, 35, '#819aa4', ink);
  rect(83, 30, 5, 35, '#819aa4', ink);
  shape('M3 31Q40 7 92 22L100 32V36H3Z',gradient(18,34,'#99ded2','#467582'),ink,2);
  line('M5 32H98', white,2);
  rect(19, 32, 24, 12, '#244c83',ink);
  line('M22 35h5m-2 0v6m4 0 2 -6 2 6m2 -6 4 6m-4 0 4 -6m2 0v6', white,1.3);
  spray(13,63,.91,'#fd8777');
  oval(70,78,43,5,'#24223977');
  shape('M25 71V63L33 57L42 55L56 44H89L101 56L112 60V73H26Z',gradient(49,76,'#47cbfd','#204fb6'),ink,2);
  rect(66,39,13,5, '#ffd36f',ink);
  shape('M50 56L58 46H72V56ZM76 46H87L96 56H76Z', '#203d56');
  line('M52 55l7 -7h9m10 0h8l7 7', '#afe6e4',2);
  line('M33 62H108', '#e6ffef',2);
  rect(27,64,7,3, '#fff1b0'); rect(105,63,5,4,'#db4343');
  for (const x of [44,93]) { oval(x,72,7,7, ink); oval(x,72,3.5,3.5,'#becdd1'); }
}) };

export const freight = { draw: scene(({ rect, shape, oval, gradient, line, spray }) => {
  shape('M2 71L71 57L120 70L109 83H14Z','#997b73');
  for (const [x, y, paint] of [[9,27,'#ec674d'], [49,27,'#008d95'], [22,6,'#f0a642']]) {
    rect(x,y,39,21, paint,ink,1.6);
    for (let i=3;i<38;i+=4) rect(x+i,y+2,1.8,17,'#20274160');
    line(`M${x+1} ${y+1}h36`,'#ffe795');
  }
  rect(24,64,86,9,'#506079',ink,1.6);
  rect(14,43,66,24, gradient(43,67,'#75ccce','#1c6d92'),ink,1.8);
  for(let x=18;x<78;x+=5) rect(x,46,2.1,18,'#1d4775');
  shape('M83 70V40H104L114 54V70Z','#ffe5a8',ink,1.9);
  shape('M88 44H102L110 55H88Z','#405173');
  line('M90 46h10l5 6','#a4dfed',2);
  rect(81,60,32,5,'#ed6637');
  for (const x of [28,42,73,101]) { oval(x,73,7,7,ink); oval(x,73,3.5,3.5,'#c0d8e2'); }
  spray(11,74,.81);
}) };
