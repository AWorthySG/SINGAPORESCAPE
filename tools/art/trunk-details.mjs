// Fine architectural details for the 180 × 118 trunk station plates.
// The main station drawing owns the doorway, platform row and name sign.
// Reference angles and chosen entrances are in docs/mrt-trunk-entrances.md.
const ink = '#23304a';
const cream = '#fff4d5';

export function trunkDetails(ctx, id) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  function trace(points) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  }
  function shape(fill, points, width = 2) {
    trace(points);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  }
  function box(fill, x, y, w, h, width = 0) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (width) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.strokeRect(x, y, w, h);
    }
  }
  function line(colour, width, points) {
    trace(points);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function beam(colour, width, points) {
    line(ink, width + 2, points);
    line(colour, width, points);
  }
  function dot(colour, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }

  // A thin covered link sits in front of the outer piers, clear of the stairs.
  function shelter(x, w, y, colour, shade, supports = 3) {
    for (let n = 0; n < supports; n++) {
      const post = x + 5 + n * (w - 10) / (supports - 1);
      box('#c1d2cb', post - 1.5, y + 2, 3, 101 - y, 1.4);
      box('#7b898f', post - 2.5, 100, 5, 4, 1.2);
    }
    shape(colour, [x, y + 3, x + 4, y - 2, x + w - 3, y - 2, x + w, y + 3, x + w, y + 6, x, y + 6]);
    box(shade, x + 1, y + 3, w - 2, 2);
    line(cream, 1.3, [x + 5, y, x + w - 5, y]);
  }

  function clerestory(x, y, w, light, trim) {
    box(trim, x, y, w, 8, 1.8);
    box('#3c5467', x + 2, y + 2, w - 4, 4);
    for (let i = x + 3; i < x + w - 5; i += 7) {
      shape(light, [i, y + 2, i + 5, y + 2, i + 3, y + 5, i, y + 5], 0);
    }
    shape(trim, [x - 2, y, x + 1, y - 3, x + w - 2, y - 3, x + w + 2, y], 1.5);
    line(cream, 1.2, [x + 2, y - 2, x + w - 3, y - 2]);
  }

  function openGable(brace, roof) {
    shape('#384b5b', [51, 30, 90, 11, 129, 30]);
    beam(brace, 2.7, [67, 30, 103, 17]);
    beam(brace, 2.7, [77, 17, 113, 30]);
    beam(roof, 4, [46, 30, 90, 10, 134, 30]);
    line(cream, 1, [50, 27, 90, 9, 130, 27]);
  }

  // Two layers of diagonal members make the triangular space-frame cells.
  function truss(x, y, bays, pitch, face, shadow, height) {
    const w = bays * pitch;
    box(shadow, x, y, w, height, 1.8);
    for (let i = 0; i < bays; i++) {
      const l = x + i * pitch, r = l + pitch;
      line('#59718a', 1.4, [l, y, (l + r) / 2, y + height, r, y]);
      line(face, 2.2, [l, y + height, (l + r) / 2, y, r, y + height]);
      dot(cream, (l + r) / 2, y + 1, 1.1);
    }
    line(face, 1.8, [x, y + height, x + w, y + height]);
    line(ink, 1, [x, y + height + 1, x + w, y + height + 1]);
  }

  switch (id) {
    case 'jurong_east':
      // Exposed red steel tubes and the bright ball joints in the flat lid.
      truss(15, 24, 10, 15, '#f26c42', '#633746', 9);
      for (const x of [30, 60, 120, 150]) {
        shape('#d2cebe', [x - 6, 34, x + 6, 34, x + 2, 39, x - 2, 39], 1.4);
        box(cream, x - 4, 34, 7, 1.4);
      }
      break;
    case 'bukit_batok':
      shape('#da8664', [61, 30, 90, 14, 119, 30]);
      for (const [y, w] of [[21, 10], [24, 20], [27, 30]]) box('#573e4b', 90 - w / 2, y, w, 1.8);
      beam('#e77149', 3, [53, 31, 90, 12, 127, 31]);
      break;
    case 'choa_chu_kang':
      // The shorter roof of the LRT interchange meets the right edge.
      shape('#f5c780', [126, 35, 126, 23, 147, 12, 168, 23, 168, 35]);
      box('#426174', 132, 25, 30, 8, 1.4);
      for (const x of [141, 150, 159]) box('#e4efeb', x, 26, 2, 7);
      beam('#ba4937', 4.5, [121, 25, 147, 10, 173, 25]);
      line('#ffbb72', 1.5, [123, 22, 147, 9, 171, 22]);
      break;
    case 'brickland':
      // LTA concept view. Shift the openings on successive courses.
      for (const x of [20, 114]) {
        box('#ad4e32', x, 60, 46, 14, 1.6);
        for (let i = 0; i < 5; i++) {
          const u = x + 2 + i * 8;
          box('#e79659', u, 61, 7, 5);
          box('#924132', u + 3, 62, 3, 3);
          box('#f2b66d', u + 4, 68, 7, 5);
          box('#69514b', u + 6, 69, 3, 3);
        }
      }
      break;
    case 'yew_tee':
      openGable('#c0d8d2', '#849aac');
      shelter(120, 53, 78, '#a4c1cb', '#68818c');
      break;
    case 'kranji_mrt':
      shelter(8, 51, 81, '#d6e6d4', '#337161');
      truss(10, 87, 4, 11.5, '#80aa9a', '#304951', 5);
      break;
    case 'admiralty':
      // Enclosed sloping approach at the side of the pedestrian bridge.
      shape('#597ca6', [116, 62, 148, 62, 172, 88, 172, 99, 144, 74, 116, 74]);
      line('#bce2ed', 2, [118, 64, 147, 64, 170, 89]);
      for (let i = 0; i < 3; i++) line('#253c5c', 1.5, [150 + i * 7, 68 + i * 8, 150 + i * 7, 77 + i * 8]);
      break;
    case 'sembawang':
      openGable('#5da688', '#d36542');
      break;
    case 'canberra':
      for (const x of [21, 159]) {
        beam('#cddad9', 2.5, [x - 8, 32, x, 60, x + 9, 31]);
        line('#f4f9ed', 1, [x - 8, 33, x, 59]);
      }
      break;
    case 'yishun':
      clerestory(74, 11, 32, '#f8cd91', '#a54935');
      break;
    case 'khatib':
      shelter(118, 55, 83, '#ffce55', '#b27033');
      break;
    case 'yio_chu_kang':
      shelter(7, 52, 80, '#d4513c', '#9c3f38');
      break;
    case 'ang_mo_kio':
      // Distant HDB slab above the broad flat deck, in the view down the rails.
      box('#e5b88e', 44, 7, 14, 6, 1.7);
      box('#ecc8a6', 28, 10, 49, 12, 1.8);
      box('#fff0cb', 29, 11, 47, 1.4);
      for (const x of [31, 39, 53, 61, 69]) {
        box('#547887', x, 14, 5, 2);
        box('#5f798a', x, 18, 5, 2);
      }
      box('#cc8870', 46, 11, 5, 10);
      line('#f2eabd', 1.6, [28, 22, 77, 22]);
      // The glazed green panels at street level flank the NSL entrance.
      for (const x of [42, 121]) {
        box('#4fa58a', x, 79, 15, 22, 1.8);
        shape('#a8dfc0', [x + 1, 80, x + 14, 80, x + 14, 84, x + 1, 95], 0);
        box('#40746e', x + 1, 92, 13, 2);
        box('#e9e2cb', x + 6, 80, 2, 20);
        box('#dfc6a4', x - 1, 100, 17, 4, 1.3);
      }
      break;
    case 'toa_payoh':
      // A fragment of the station's curved rainbow of coloured tiles.
      for (const [i, colour] of ['#bd5964', '#db8454', '#f2c954', '#6fa76d', '#6397b6'].entries()) {
        line(colour, 3.1, [24, 82 + i * 3, 34, 81 + i * 3, 45, 76 + i * 3, 55, 68 + i * 3]);
      }
      for (const x of [29, 35, 41, 47, 53]) line('#fff3ca', 0.8, [x, 83 - (x - 25) * 0.46, x, 94 - (x - 25) * 0.46]);
      break;
    case 'city_hall':
      truss(38, 24, 8, 13, '#e0ebea', '#83959c', 8);
      break;
    case 'raffles_place':
      // Exit B, after John Little's old frontage. The crest is symmetrical,
      // with a fan of plaster reliefs between the mouldings.
      shape('#e3e7da', [33, 30, 33, 26, 51, 26, 51, 21, 62, 21, 62, 16, 76, 16,
        90, 7, 104, 16, 118, 16, 118, 21, 129, 21, 129, 26, 147, 26, 147, 30]);
      line('#a1b5ad', 1.7, [39, 28, 141, 28]);
      line('#ffffed', 2, [54, 23, 126, 23]);
      for (const x of [62, 76, 90, 104, 118]) {
        line('#91aaa4', 2.2, [x, 18, x, 26]);
        line('#fdfde8', 1.6, [x - 1, 17, x - 1, 25]);
        box('#a7bcb5', x - 3, 17, 6, 1.5);
      }
      shape('#b9cbc0', [81, 17, 90, 11, 99, 17], 1);
      dot(ink, 90, 8, 2.7);
      dot(cream, 90, 8, 1.4);
      for (const x of [69, 83, 97, 111]) {
        dot('#91a9a3', x, 23, 2.5);
        dot('#feffed', x, 22, 1.7);
      }
      break;
    case 'marina_bay':
      // Two cropped wedges of the pool leave the centre approach clear.
      for (const mirrored of [false, true]) {
        ctx.save();
        if (mirrored) { ctx.translate(180, 0); ctx.scale(-1, 1); }
        shape('#8dadaa', [9, 105, 20, 94, 56, 94, 49, 110, 9, 110]);
        shape('#4395af', [12, 105, 21, 96, 53, 96, 48, 106, 12, 106], 1);
        shape('#a4e3de', [20, 99, 35, 97, 39, 100, 24, 102], 0);
        line('#ecfff5', 1.4, [21, 104, 30, 104]);
        line('#d3f8ea', 1.7, [37, 102, 47, 102]);
        line('#f7ecce', 1.4, [11, 108, 47, 108]);
        ctx.restore();
      }
      break;
    case 'marina_south_pier':
      beam('#decfb4', 3, [129, 101, 129, 80, 169, 72, 169, 102]);
      shape('#947357', [121, 80, 161, 70, 174, 71, 134, 83]);
      line('#e6bd88', 1.5, [126, 80, 160, 72]);
      break;

    case 'eunos':
      // Layered Malay roof. Two timber finials cross above the taller ridge.
      shape('#8c483b', [36, 31, 59, 24, 75, 18, 90, 8, 105, 18, 121, 24, 144, 31]);
      shape('#e77a4d', [54, 26, 75, 18, 90, 8, 105, 18, 126, 26, 106, 24, 90, 16, 74, 24], 1.5);
      shape('#402f3c', [68, 30, 90, 15, 112, 30], 1.6);
      for (const [x, h] of [[78, 4], [84, 8], [90, 11], [96, 8], [102, 4]]) box('#e2a258', x - 1, 30 - h, 2, h);
      beam('#ffc770', 2, [53, 31, 72, 25, 96, 7]);
      beam('#efae5c', 2, [84, 7, 108, 25, 127, 31]);
      line('#fff0b2', 1, [55, 30, 72, 24, 86, 13]);
      break;
    case 'aljunied':
      shelter(120, 53, 80, '#8ad9cf', '#328f99');
      break;
    case 'outram_park':
      for (const [x, direction] of [[33, 1], [147, -1]]) {
        beam('#f6eddd', 5, [x - 7 * direction, 41, x + 10 * direction, 98]);
        line('#a3b5be', 1.4, [x - 8 * direction, 42, x + 9 * direction, 97]);
      }
      break;

    case 'redhill':
      clerestory(46, 12, 88, '#9fd8ed', '#d97b9b');
      line('#ffe3e7', 2, [20, 27, 158, 27]);
      break;
    case 'queenstown':
      for (const x of [31, 67, 103]) clerestory(x, 14, 26, '#d0edef', '#679bce');
      break;
    case 'commonwealth':
      shelter(9, 49, 82, '#f3d894', '#bc9b62');
      break;
    case 'buona_vista':
      for (const x of [33, 57, 81, 105, 129]) {
        box('#549881', x, 14, 17, 8, 1.6);
        box('#a4d5a9', x + 1, 15, 15, 2);
        for (let i = 0; i < 4; i++) box('#254654', x + 3 + 3 * i, 18, 1.6, 3);
      }
      break;
    case 'dover':
      // Slender metal ribs splay outwards at each end of the side platforms.
      for (const x of [22, 158]) {
        const direction = x < 90 ? 1 : -1;
        beam('#ebf1e9', 3, [x - 10 * direction, 31, x, 57, x + 14 * direction, 26]);
        line('#7e999f', 1.2, [x + direction, 57, x + 15 * direction, 26]);
      }
      break;
    case 'clementi':
      for (const x of [40, 82, 124]) clerestory(x, 15, 17, '#f2fcf5', '#83b9d0');
      break;
    case 'chinese_garden':
      // The emerald caps sweep upwards over vermilion bracket sets.
      for (const side of [0, 1]) {
        ctx.save();
        if (side) { ctx.translate(180, 0); ctx.scale(-1, 1); }
        shape('#23705f', [8, 11, 20, 18, 37, 21, 63, 22, 63, 28, 37, 28, 22, 25, 12, 20]);
        line('#9adb93', 2, [11, 15, 23, 21, 39, 24, 59, 24]);
        box('#c94b35', 32, 28, 21, 4, 1.6);
        box('#e86538', 36, 32, 13, 4, 1.5);
        dot('#ffda78', 42.5, 30, 1.5);
        ctx.restore();
      }
      break;
    case 'lakeside':
      openGable('#388760', '#c35434');
      line('#ffbc60', 1.6, [67, 32, 113, 32]);
      break;
    case 'boon_lay':
      shelter(119, 54, 80, '#72b29b', '#38756e');
      break;
    case 'gul_circle':
      for (const x of [15, 123]) {
        box('#52647b', x, 61, 42, 12, 1.8);
        for (let i = x + 3; i < x + 40; i += 8) box('#a7c3d1', i, 63, 5, 6);
        box('#f4dfb4', x + 1, 70, 40, 2);
      }
      break;
    case 'tuas_west_road':
      truss(20, 22, 10, 14, '#ebe7d9', '#3d4759', 10);
      break;
    case 'tuas_crescent':
      truss(27, 24, 7, 18, '#9daab2', '#48596b', 8);
      line('#ffdb59', 2.6, [28, 33, 152, 33]);
      break;
  }
  ctx.restore();
}
