// Street details in 180 × 118 plate coordinates, after the shell and before
// the MRT sign. See docs/mrt-thomson-entrances.md for the entrance references.
const ink = '#23304a';
const light = '#fff5d2';
const silver = '#d7e2db';

export function thomsonDetails(ctx, id) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';

  function outline(colour, width) {
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
  function trace(points) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  }
  function panel(colour, points, width = 1.5) {
    trace(points);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    if (width) outline(ink, width);
  }
  function box(colour, x, y, w, h, width = 0) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.fillStyle = colour;
    ctx.fill();
    if (width) outline(ink, width);
  }
  function line(colour, width, points) {
    trace(points);
    outline(colour, width);
  }
  function beam(colour, width, points) {
    trace(points);
    outline(ink, width + 2.4);
    outline(colour, width);
  }
  function arc(colour, width, x, y, rx, ry, start = 0, end = Math.PI * 2) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, start, end);
    outline(colour, width);
  }
  // The bicycle deck has a see-through balustrade.
  function bicycle(x, y, colour) {
    for (const u of [x, x + 13]) {
      arc(ink, 2.5, u, y, 4.6, 4.6);
      arc(silver, 1, u, y, 4.6, 4.6);
    }
    line(colour, 1.7, [x, y, x + 6, y, x + 3, y - 7, x, y]);
    line(colour, 1.7, [x + 4, y - 5, x + 11, y - 5, x + 6, y]);
    line(light, 1.4, [x + 13, y, x + 10, y - 9, x + 13, y - 10]);
    line(ink, 2, [x + 1, y - 8, x + 5, y - 8]);
  }
  function louvres(x, y, w, rows, colour) {
    box('#354257', x, y, w, 4 * rows + 2, 1.5);
    for (let i = 0; i < rows; i++) {
      box(colour, x + 1, y + 1 + i * 4, w - 2, 2);
      box(light, x + 1, y + 1 + i * 4, w - 2, 0.65);
    }
  }
  function stripes(x, y, w, colours, pitch) {
    box(ink, x - 1, y - 1, w + 2, colours.length * pitch + 2);
    colours.forEach((colour, i) => box(colour, x, y + i * pitch, w, pitch - 0.4));
  }
  // Three separate ONG&ONG projects treat the overhead crossing as part
  // of the architecture. Keep each material legible above the portal.
  switch (id) {
    case 'bukit_panjang':
      for (let i = 0; i < 17; i++) {
        const x = 31 + i * 7;
        const y = 42 + (i * 5) % 9;
        box(['#236da6', '#6dc6e4', '#498bbc'][i % 3], x, y, 3.8, (i < 3 || i > 13) ? 36 : 4);
        box('#a4edff', x, y, 1.2, 4);
      }
      break;
    case 'hume':
      // Long charcoal courses across the upper level, returning around
      // the end of the block towards the higher street.
      stripes(18, 38, 138, ['#414858', '#beb5a5', '#7a8186', '#e7d8b4'], 3.5);
      for (const y of [38, 45]) {
        panel('#4e5260', [156, y, 168, y - 8, 168, y - 4, 156, y + 4], 0.8);
      }
      box('#e3d5b7', 116, 52, 40, 41, 1.5);
      for (const y of [55, 65, 75, 85]) box('#baaa91', 117, y, 38, 1);
      stripes(116, 72, 40, ['#464653', '#858788'], 4);
      break;
    case 'king_albert_park':
      // The broken reflections of water continue across the bridge.
      box('#266179', 6, 38, 168, 12, 1.5);
      for (let i = 0; i < 21; i++) {
        const x = 7 + i * 8;
        const rise = [3, 5, 1, 0, 2, 4, 1][i % 7];
        panel(['#64cdc7', '#339fa9', '#83dac3'][i % 3],
          [x, 39 + rise, x + 6, 39 + rise, x + 6, 47 - rise / 2, x, 49], 0);
        line('#c1f5db', 1, [x, 39 + rise, x + 5, 39 + rise]);
      }
      break;
    case 'sixth_avenue':
      stripes(6, 37, 167, ['#a3dcf3', '#548dc3', '#2671af', '#92c7e7'], 3.2);
      for (let x = 14; x < 173; x += 14) {
        box('#304965', x, 37, 1.7, 13);
        line('#d6f5f6', 1, [x + 3, 38, x + 3, 48]);
      }
      break;
    case 'tan_kah_kee':
      // Folded green panels visible below the eaves and across the bridge.
      for (let i = 0; i < 12; i++) {
        const x = 6 + 14 * i;
        panel('#608651', [x, 39, x + 14, 39, x + 14, 50, x, 50], 1);
        panel(i % 2 ? '#b1ce79' : '#87b866', [x, 40, x + 14, 40, x + 7, 49], 0);
        line('#dcf0ad', 1, [x, 40, x + 7, 49]);
      }
      break;
    case 'stevens':
      for (const x of [23, 126]) {
        box('#773e36', x, 45, 24, 44, 1.8);
        for (let i = 0; i < 6; i++) {
          const u = x + 1 + i * 4;
          box('#d6794b', u, 46, 2.8, 42);
          box('#ffc488', u, 46, 1, 42);
        }
        for (const y of [59, 73]) box('#673e3b', x + 1, y, 22, 1.2);
      }
      beam('#897e73', 3, [16, 43, 46, 43, 54, 47, 118, 47, 126, 43, 158, 43]);
      break;
    case 'rochor':
      // Twin lift doors recessed into the oval end of Exit B.
      for (const x of [119, 137]) {
        box('#35455e', x, 48, 17, 44, 1.7);
        box('#86b7bd', x + 2, 58, 13, 33);
        panel('#bee2da', [x + 2, 58, x + 15, 58, x + 15, 66, x + 2, 79], 0);
        box(ink, x + 8, 58, 1.3, 33);
        line('#ffd77f', 1.4, [x + 5, 54, x + 8, 51, x + 11, 54]);
      }
      arc(ink, 6, 136.5, 50, 18, 7, Math.PI, Math.PI * 2);
      arc(silver, 3.5, 136.5, 50, 18, 7, Math.PI, Math.PI * 2);
      break;
    case 'bencoolen':
      // Vintage glazing bars and a narrow fanlight in the hotel-side gable.
      panel('#4b818a', [41, 42, 86, 27, 132, 42]);
      for (const x of [53, 68, 86, 104, 119]) {
        line('#f1ebd3', 1.5, [86, 42, x, 28 + Math.abs(86 - x) / 3]);
      }
      beam('#eadfbd', 2.5, [29, 43, 86, 25, 144, 43]);
      beam('#eadfbd', 2, [29, 43, 144, 43]);
      for (const x of [32, 138]) {
        beam('#f1e9d6', 3, [x, 45, x, 93]);
        box('#d8ceb0', x - 4, 44, 8, 4, 1.2);
      }
      break;
    case 'mattar':
      for (let i = 0; i < 15; i++) {
        const x = 19 + i * 9;
        box(['#ae6a42', '#7c4936', '#dda271'][(i * 5 + Math.floor(i / 2)) % 3], x, 36, 8, 15, 0.8);
        box('#f3bc86', x + 1, 37, 1.5, 13);
      }
      break;
    case 'ubi':
      for (const x of [27, 125]) {
        box('#714831', x, 44, 22, 18, 1.5);
        panel('#d89a65', [x + 1, 45, x + 21, 45, x + 7, 61, x + 1, 61], 0);
        box('#eed39a', x + 10, 45, 2, 16);
        line('#f9ddab', 1.3, [x + 3, 54, x + 10, 46]);
      }
      break;
    case 'kaki_bukit':
      stripes(26, 41, 122, ['#525f70', '#a4b3bc', '#e4e8e6'], 3);
      for (let x = 34; x < 148; x += 16) box('#3d4960', x, 41, 1.6, 9);
      break;
    case 'tampines_east':
      for (const x of [25, 123]) {
        box('#51396d', x, 40, 26, 51, 1.5);
        for (let i = 0; i < 5; i++) {
          const u = x + 1 + i * 5;
          box(['#8463ae', '#c278cb', '#8351a9', '#ad8dd8', '#945cb2'][i], u, 41, 4, 49);
          box('#e3b7ed', u, 41, 1.6, 26 - i * 5);
        }
      }
      beam('#8754ac', 3.5, [22, 40, 151, 40]);
      break;
    case 'xilin':
      box('#426071', 22, 72, 30, 21, 1.3);
      bicycle(30, 87, '#f0aa56');
      beam(silver, 2, [22, 94, 22, 70, 53, 70, 53, 94]);
      break;
    case 'woodlands_north':
      // Paired skylights under the taller part of the rolling roof.
      for (const x of [39, 56]) {
        panel('#639eb8', [x, 23, x + 6, 16, x + 18, 16, x + 12, 23]);
        line('#d8feff', 1.5, [x + 4, 22, x + 8, 17, x + 14, 17]);
      }
      break;
    case 'woodlands_south':
      // Enamel stars composed of the five pentagonal school motifs.
      for (const x of [38, 133]) {
        box('#efba49', x - 12, 48, 24, 39, 1.4);
        ctx.save();
        ctx.translate(x, 63);
        for (let i = 0; i < 5; i++) {
          panel(i % 2 ? '#fff2b6' : '#fff9d2', [-4, -6, 0, -11, 4, -6, 2, -3, -2, -3], 0.7);
          ctx.rotate(Math.PI * 2 / 5);
        }
        ctx.restore();
      }
      break;
    case 'mayflower':
      // Exit 2. Carry the honeycomb from the cladding onto the projecting
      // aluminium fascia. The bicycle park is one level above the pavement.
      box('#35465a', 25, 13, 100, 18, 1.9);
      for (const x of [34, 58, 82, 106]) bicycle(x, 24, '#ffba6a');
      for (const x of [26, 50, 74, 98, 122]) box(silver, x, 14, 2, 16);
      beam('#cbd1c7', 2.6, [22, 12, 128, 12]);
      line('#9adfde', 1.5, [26, 20, 124, 20]);
      box('#777e7b', 14, 29, 144, 11, 1.7);
      for (let i = 0; i < 12; i++) {
        const x = 20 + 12 * i;
        panel(['#efe8cf', '#c4cfcb', '#e9debd'][i % 3],
          [x - 6, 34, x - 3, 29, x + 3, 29, x + 6, 34, x + 3, 39, x - 3, 39], 1.1);
        line('#fffceb', 1.4, [x - 4, 34, x - 2, 30.5, x + 2, 30.5]);
      }
      // The upper lift shaft continues down to the street, beside the deck.
      box('#5a7c8d', 131, 42, 22, 51, 1.7);
      for (const x of [133, 143]) {
        box('#84bfcb', x, 56, 8, 35, 1.1);
        panel('#c2eeea', [x + 1, 57, x + 7, 57, x + 7, 69, x + 1, 78], 0);
      }
      line(light, 1.6, [138, 50, 142, 46, 146, 50]);
      break;
    case 'mount_pleasant':
      louvres(21, 46, 29, 10, '#a9afb0');
      louvres(124, 46, 29, 10, '#a9afb0');
      for (const x of [35, 138]) box('#d7d7ca', x, 46, 2, 42, 1);
      break;
    case 'orchard_boulevard':
      for (const x of [20, 123]) {
        louvres(x, 38, 31, 6, '#848e8a');
        beam('#cccac3', 3, [x - 2, 64, x - 2, 36, x + 32, 36, x + 32, 64]);
      }
      break;
    case 'great_world':
      // Squared return on the pedestrian plaza side of Exit 1.
      panel('#557684', [124, 37, 156, 37, 168, 30, 168, 83, 156, 95, 124, 95]);
      for (const x of [127, 137, 147]) {
        box('#79b7c1', x, 41, 8, 48);
        panel('#bce5df', [x, 41, x + 8, 41, x + 8, 55, x, 67], 0);
      }
      beam(silver, 3, [122, 94, 122, 37, 157, 37, 157, 94]);
      break;
    case 'tanjong_katong':
      for (const x of [19, 135]) {
        stripes(x, 39, 19, ['#b5886a', '#cfaa85', '#a57759', '#c19973', '#ae8466'], 10);
        box('#ebccab', x, 40, 2.5, 48);
      }
      break;
    case 'marine_parade':
      beam('#dde4df', 3, [7, 91, 7, 64, 50, 64]);
      panel('#909fa5', [4, 61, 11, 56, 52, 56, 47, 61, 47, 65, 4, 65]);
      line(light, 1.6, [6, 61, 45, 61]);
      break;
    case 'marine_terrace':
      for (const x of [9, 120]) {
        box('#b4b5ae', x, 74, 43, 8, 1.5);
        box('#dedac9', x + 6, 82, 40, 9, 1.5);
        box('#fcf5dc', x + 1, 75, 41, 2);
        box('#fcf5dc', x + 7, 83, 38, 2);
      }
      beam('#afbab7', 2.5, [7, 40, 165, 40]);
      break;
    case 'bayshore':
    case 'changi_terminal_5':
      // Structural branches in the soffit of the rain-tree-inspired roof.
      for (const x of [41, 132]) {
        const wood = id === 'bayshore' ? '#ca8a4e' : '#e3d2b1';
        beam(wood, 5, [x, 92, x, 59, x - 15, 40]);
        beam(wood, 4, [x, 59, x + 14, 39]);
        line('#ffdf9c', 1.6, [x - 1, 86, x - 1, 60, x - 15, 41]);
        line('#ffe9bd', 1.2, [x + 1, 59, x + 14, 40]);
      }
      break;
  }
  ctx.restore();
}
