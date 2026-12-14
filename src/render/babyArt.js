// Shared 160-unit drawing for the follower, the care panel and the 24-unit
// skill icon. The caller paints paths into a cached canvas or writes SVG.
export function babyArt(paint, face = 'smile', step = 0, small = false) {
  const ink = '#100e12', milk = '#fffdf4';
  const line = small ? 5.5 : 3.9;
  const limb = small ? 4.9 : 3.4;
  const footL = step < 0
    ? 'M72 139C75 146 71 150 61 149C53 148 47 144 49 140C51 135 64 133 72 139Z'
    : 'M74 140C77 150 74 154 62 155C53 156 47 154 49 149C51 143 61 140 67 139Z';
  const footR = step > 0
    ? 'M88 138C84 145 90 150 101 149C111 148 116 144 113 139C110 135 96 134 88 138Z'
    : 'M86 139C83 149 87 154 100 155C109 156 114 154 112 149C110 143 101 140 94 139Z';
  paint(footL, milk, ink, limb);
  paint(footR, milk, ink, limb);

  // One unbroken cream silhouette. The sunlit edge is inside the ink.
  const body = 'M79 5C54 5 40 39 40 77C40 115 44 142 80 142C115 142 120 119 120 81C120 40 108 5 79 5Z';
  paint(body, '#ffcc80');
  paint('M79 5C65 7 51 38 51 76C51 110 59 137 79 142C115 142 120 119 120 81C120 40 108 5 79 5Z', milk);
  paint(body, null, ink, line);
  paint('M83 18V36M74 27H92', null, ink, small ? 7.5 : 6);

  // Keep the striped blush in the portrait and use solid pink at map scale.
  for (const [x, y] of [[60, 72], [106, 71]]) {
    const r = small ? 8 : 7.2;
    paint(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, '#ff78a0');
    if (!small) paint(`M${x - 6} ${y + 1}l7 -7m-5 10l8 -8m-5 10l7 -7`, null, '#fa5087', 1.3);
  }
  const eyes = small ? 6.4 : 5;
  if (face === 'sleep') {
    paint('M58 59Q65 68 72 59M94 58Q101 67 108 58', null, ink, eyes);
    paint('M79 72C79 65 87 65 87 72C87 79 79 79 79 72Z', '#ff86a6', ink, small ? 4 : 3);
  } else {
    paint('M59 61C60 53 70 52 74 59M94 59C96 51 105 51 108 58', null, ink, eyes);
    paint(face === 'joy'
      ? 'M72 66Q82 69 94 65C94 86 73 87 72 66Z'
      : 'M74 67Q83 70 93 66C93 82 74 84 74 67Z', '#ff89a7', ink, small ? 4.2 : 3.2);
  }

  // The mittens meet the sides of the body, with the thumbs facing inwards.
  const left = face === 'joy' || step > 0
    ? 'M42 84C39 78 35 74 31 75C23 77 23 88 30 94C36 99 44 96 45 91Q46 87 42 84Z'
    : 'M42 92C46 85 42 81 38 83C32 86 27 94 28 100C29 109 40 111 45 104C48 100 47 95 42 92Z';
  const right = face === 'joy' || step < 0
    ? 'M118 83C122 77 125 73 130 74C138 76 138 87 131 93C125 98 117 95 116 90Q115 86 118 83Z'
    : 'M117 92C114 85 117 80 122 83C129 87 134 95 133 101C131 110 120 111 116 104C113 100 113 96 117 92Z';
  paint(left, milk, ink, limb);
  paint(right, milk, ink, limb);
}

export function babyIcon(small = true) {
  let art = '<g transform="scale(.15)" stroke-linejoin="round" stroke-linecap="round">';
  babyArt((path, fill, stroke, width) => {
    const edge = stroke ? ` stroke="${stroke}" stroke-width="${width}"` : '';
    art += `<path d="${path}" fill="${fill || 'none'}"${edge}/>`;
  }, 'smile', 0, small);
  return art + '</g>';
}
