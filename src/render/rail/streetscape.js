// Roadside details, grouped like the small painted shopfronts. The street
// plates use local names while the rest of each view is shared down a street.
import { scene } from '../cityViews.js';

const ink = '#30334a', white = '#fff5cd', green = '#095e4c';
const streets = new Map();

export function streetBlade(name) {
  if (!streets.has(name)) streets.set(name, { draw: scene(({ ctx, line, shape, rect, spray, oval, gradient }) => {
    // Raised enamel lettering on a cast metal street blade. Keep the road
    // name live so the same design works for both island layouts.
    oval(62, 79, 57, 6.3, gradient(73, 86, '#c3da52', '#437b38'), '#28483b', 1.4);
    line('M36 78l7 1m2-3 2 1 2-2m22 4h5m3-2 2 1 3-3', '#e7e773', 1.1);
    for (const x of [21, 103]) {
      oval(x + 3, 79, 11, 2, '#32183672');
      rect(x - 2.5, 37, 5, 42, gradient(54, 77, '#25203b', '#64858a'), ink, 1.6);
      rect(x - 1.5, 40, 1.5, 37, '#daf0e8');
      rect(x - 6, 73, 12, 6, gradient(73, 79, '#ffe1a0', '#aa715b'), ink, 1.5);
      rect(x - 3.5, 68, 7, 3, '#ecab52', ink, .95);
    }
    shape('M4 34H121V57L118 60H7L4 57Z', '#22434b', ink, 2);
    shape('M3 34L6 31H118L121 34V54L118 57H6L3 54Z', gradient(31, 57, '#269574', '#043a37'), ink, 2);
    line('M6 35L8 33H116L118 35V53L116 55H8L6 53Z', '#fff1bf', 1.55);
    line('M14 34H47M52 34H58', '#ffffdf', .9);
    for (const x of [9.5,114.5]) oval(x,44,1.45,1.45,'#ffc665',ink,.8);
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#171f35';
    ctx.fillText(name, 62.4, 49.5, 100);
    ctx.fillStyle = '#fff9db';
    ctx.fillText(name, 62, 48, 100);
    spray(13, 77, .76); spray(33, 79, .69, '#fa6888');
    spray(91, 78, .56); spray(108, 76, .94, '#ff839f');
  }) });
  return streets.get(name);
}

// The live Woodcutting nodes beside the park connector are world objects.
// Only pavement, low flowerbeds and grass belong in the cached drawing.
export const parkLane = { illustration: 'parkLane', draw: scene(({ shape, oval, gradient, spray, line }) => {
  shape('M4 69L17 53L95 39L118 51L121 74L99 84L22 86L4 79Z', gradient(45, 86, '#46823d', '#adc934'), green, 1.85);
  line('M15 58l4 -2 2 3 3 -5M39 54l3 -3 2 2 3 -4M72 48l1 -2 3 1M49 81l2 -3 3 2M80 77l3 -4 1 2 3 -4M100 72l2 -1 2 2', '#ffed72', 1.64);
  for (const [x,y,s] of [[13,58,.65],[28,54,.73],[46,51,.53],[81,44,.65],[93,44,.62]]) spray(x,y,s,x === 28 || x === 93 ? '#f9627c' : null);
  shape('M3 67L104 45L121 56V61L24 85L3 75Z', '#783d34', ink, 1.6);
  shape('M3 67L104 45L121 56L24 81Z', gradient(45,81,'#a5412d','#e78246'), '#fff7c4', 1.3);
  line('M16 65l18 12M38 60l16 12M60 55l15 12M83 51l14 10', '#893c355c', .8);
  line('M17 70L29 67M38 65l10 -2M85 55l10 -2M103 51l6 -1', white, 1.75);
  line('M5 71L24 82L116 59', '#ffcd72', 1.36);
  for (const x of [60,76]) oval(x,61,5,5,null,white,1.32);
  line('M60 61l5 -8 4 8h-9m9 0 3 -11h-4m-4 5 9 -2 3 8M65 53l-2 -2h4', white, 1.34);
  spray(99, 77, .78, '#f5728b');
  spray(112, 72, .7, '#ff8da7');
}) };

// The blue cab at a sheltered pick-up bay, with the black and yellow kerb.
export const taxiBay = { illustration: 'taxiBay', draw: scene(({ shape, rect, oval, line, gradient, spray }) => {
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

export const freight = { illustration: 'freight', draw: scene(({ rect, shape, oval, gradient, line, spray }) => {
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
