"""Lantern Market wearable illustrations. Run with Python 3, CairoSVG and Pillow.

The drawing space is centred at the origin. Each motif is constructed from
paths, with separate tailoring for the fieldwork equipment. No source images.
"""
from io import BytesIO
from pathlib import Path

import cairosvg
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parents[2] / 'assets' / 'icons'
INK = '#192039'
LIGHT = '#fffad9'
DARK = '#182041'

# Polished metals have a reflected band of light. Cloth and leather have
# broader highlights and retain some reflected colour at their lower edge.
PAINTS = {
    'gold': 'fffaba ffd044 ffec87 e68a11 a74713 fda735',
    'copper': 'ffe89f ffa755 ffd98d c85529 81243a ed7749',
    'ice': 'ffffff b7e5fa f6fffb 7da5cf 49508c 92c8e5',
    'cream': 'ffffff fff9e6 ffe9b7 cca27b',
    'snow': 'ffffff fffbfb eceafa b9b5d6',
    'slate': '8298ad 455f87 22345c 18243a',
    'coal': '626589 34335a 222041 10132e',
    'ink': '40629e 203972 16264f 10172f',
    'leather': 'ffbb73 c47637 954227 5b2840',
    'hide': 'e88956 9c4628 6b302e 422039',
    'sand': 'ffebb2 f5b658 da792f 985024',
    'orange': 'fff07c ffaf29 ff6a16 c53321',
    'flame': 'ffb543 ff6026 dd2417 941242',
    'red': 'ff9177 ff4940 d81e33 8b1440',
    'ruby': 'f35178 b81846 8c1b4b 581640',
    'pink': 'fff3e3 ffb3ce f565a4 cb3076',
    'rose': 'ffc3cf ff67a2 e91d78 9c145e',
    'violet': 'fbd7ff c797ff 9955ed 5c32ad',
    'wine': 'ec88dc 983c9e 792773 451c54',
    'plum': 'bc8bff 8053e4 5236a7 2e245d',
    'blue': '90e8ff 369bff 1162c3 132d8a',
    'night': '9da6ff 4c52b5 32308a 1b184a',
    'sky': 'd6ffff 57e9fa 13b8dd 1064a8',
    'mint': 'e0ffdb 72f5c0 22c5ae 168688',
    'teal': '82efef 24c7bf 0d9ba6 135278',
    'jade': 'a8fcd0 30cd9f 139375 125364',
    'pine': '55b592 138379 0f5758 13364f',
    'green': 'e5ff90 9cd53f 46a643 1c6a50',
    'lime': 'ffffde f4ff7b aee737 36a959',
    'glow': 'ffffff fffba9 e1ff61 7bde3d',
}
METAL = {'gold', 'copper', 'ice'}


def swatches():
    palette = []
    for name, colours in PAINTS.items():
        stops = (0, 22, 37, 61, 82, 100) if name in METAL else (0, 30, 66, 100)
        fill = ''.join(f'<stop offset="{at}%" stop-color="#{rgb}"/>'
                       for at, rgb in zip(stops, colours.split()))
        palette.append(f'<linearGradient id="{name}" x1="16%" x2="61%" y1="0%" y2="100%">{fill}</linearGradient>')
    return '<defs>' + ''.join(palette) + '</defs>'


COLOURS = swatches()


def fill(c):
    return f'url(#{c})' if c in PAINTS else c


def p(d, c, w=3.6, edge=INK, alpha=1):
    return (f'<path d="{d}" fill="{fill(c)}" stroke="{fill(edge) if w else "none"}" '
            f'stroke-width="{w}" opacity="{alpha}"/>')


def line(d, c=INK, w=2.8, alpha=1):
    return p(d, 'none', w, c, alpha)


def gleam(d, w=3.2):
    return line(d, LIGHT, w, .84)


def shadow(d, a=.32):
    return p(d, DARK, 0, alpha=a)


def oval(x, y, rx, ry, c, w=3, edge=INK):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill(c)}" '
            f'stroke="{fill(edge) if w else "none"}" stroke-width="{w}"/>')


def at(s, x=0, y=0, turn=0, size=1, flip=False):
    return f'<g transform="translate({x} {y}) rotate({turn}) scale({-size if flip else size} {size})">{s}</g>'


def both(s):
    return s + at(s, flip=True)


def star(x, y, size=1):
    return at(p('M0-13 Q2-2 11 0 Q2 2 0 13 Q-2 2-11 0 Q-2-2 0-13Z', LIGHT, 0), x, y, 0, size)


def gem(x, y, r=5, c='gold'):
    return (oval(x, y, r, r, c, .38*r) +
            oval(x-.29*r, y-.39*r, .4*r, .24*r, '#fffde9', 0))


def tassel(x, y, c='red', turn=0, size=1):
    a = line('M0 0V11', INK, 7) + line('M0 0V11', '#ffac2e', 3)
    a += p('M-5 16 Q-6 26-12 38 Q-4 42 11 39 L5 15Z', c, 3)
    a += gleam('M-2 22L-5 34', 2) + gem(0, 13, 6)
    return at(a, x, y, turn, size)


def leaf(x, y, turn, size, c, vein=LIGHT):
    d = p('M0 0 Q-27-6-8-33 Q-2-41 3-54 Q30-11 0 0Z', c)
    d += shadow('M3-48 Q21-14 0-2 Q7-24 3-48Z')
    d += line('M-1-9 Q-5-22 1-36', vein, 2.8, .78)
    return at(d, x, y, turn, size)


def feather(x, y, turn, size, c):
    d = p('M0 0 C-19-12-17-35 3-63 Q18-41 12-26 L7-21 L13-22 Q12-8 0 0Z', c)
    d += shadow('M1-54L2-5Q13-16 12-21L5-20Q15-38 1-54Z')
    d += gleam('M-3-13Q-7-30 1-49', 2.8)
    return at(d, x, y, turn, size)


def pouch(x, y, turn=0, size=1):
    d = p('M-18-12L18-12 20 12 Q18 21 0 20 Q-21 21-20 11Z', 'hide')
    d += p('M-20-12 Q-22-19-15-19H14Q22-18 20-10L18 1Q1 14-19 1Z', 'leather', 3)
    d += gleam('M-14-13H1', 2.3)
    d += p('M-5-4H5V13H-5Z', 'gold', 2.4) + oval(0, 3, 2, 3, INK, 0)
    return at(d, x, y, turn, size)


def crossbelt(d, width=15):
    return (line(d, INK, width+6) + line(d, '#87402b', width) +
            line(d, '#d7834a', width*.63) + line(d, '#ffce79', 2))


def rose(x, y, turn=0, size=1):
    d = ''.join(leaf(0, 0, a, .62, 'pink' if a else 'violet') for a in [0, -76, 76, -133, 133])
    d += p('M0-4Q-17-13-10 4L-3 7Q-9 19 0 18Q10 19 4 7L10 4Q17-13 0-4Z', 'rose', 2.4)
    d += gem(0, 1, 5)
    return at(d, x, y, turn, size)


def crescent(x, y, turn, size):
    d = p('M-3-22A23 23 0 1 0 22 4 Q-13 19-3-22Z', 'gold', 3.5)
    return at(d + gleam('M-16-7Q-20 3-12 11') + star(10, -9, .7), x, y, turn, size)


def pendant(x, y, c='red', size=1):
    d = p('M0-26Q12-8 22 0Q14 10 0 26Q-10 11-22 0Z', 'gold')
    d += p('M0-15L12 0 0 16-12 0Z', c, 2.4) + gleam('M-6-1L0-9', 2.8)
    return at(d, x, y, size=size)


def collar(c, lining='cream', high=False):
    d = p('M-53-58L-38-91 Q0-71 38-91L53-58 0-20Z' if high else
          'M-49-55Q-35-87 0-82Q40-85 49-55L0-25Z', c, 4.8)
    d += oval(0, -61, 33, 15, 'coal', 4)
    d += both(p('M-41-82 Q-37-52 5-41L-7-21 Q-49-31-60-59Z' if high else
                'M-30-74Q-33-54 4-44L-4-25Q-49-32-53-53 Q-48-68-30-74Z', lining))
    d += both(gleam('M-44-57Q-40-46-24-42'))
    return d


def lantern(field):
    if field:
        d = p('M-61-46 Q-82-9-84 43 L-52 42 L-40 74 L-10 55 L17 89 Q76 69 91 44 Q59-3 56-48Z', 'ruby', 5)
        d += p('M-44-53 Q-66-14-64 40 L-29 66 0 46 Q34 84 85 40 L60-50Z', 'orange')
        d += p('M-54-54Q-52 8-54 32L-26 53 0 32Q37 65 74 36 Q55-22 49-52Z', 'red')
        d += shadow('M-30-41Q-45 1-35 37L-17 28L-13-39L0 32 Q47 52 74 36 Q34 22 36-42Z')
        d += both(p('M-48-67Q-80-64-87-18L-60-21-26-42Z', 'gold'))
        d += both(p('M-53-62Q-73-55-79-27L-57-31-34-44Z', 'red', 2.6))
        d += crossbelt('M-46-48Q-11 11 44 32')
        d += pouch(47, 29, -16) + tassel(-63, 36, 'orange', 15)
    else:
        d = p('M-48-57 C-72-26-52-5-89 31 Q-83 56-51 56Q-34 86-12 71 Q15 99 38 66 Q70 75 91 41Q63 28 57-52Z', 'gold', 5)
        d += p('M-47-60Q-54-2-82 31Q-76 44-51 46Q-38 69-9 59 Q10 86 35 54Q63 65 81 42 Q52 7 53-55Z', 'red')
        d += shadow('M-51 46Q-27-2-26-39L-22-33Q-19 24-9 59Q-40 67-51 46 M36 54Q10 12 19-36L31-39Q45 30 72 50Q55 62 36 54')
        d += gleam('M-53 6L-64 28 M-8-9Q-11 19 0 44 M37-4Q40 20 50 31', 4)
        d += tassel(-53, 49, 'red', 17, .86) + tassel(37, 60, 'red', -18, .86)
    d += collar('ruby', 'gold', field)
    # Silk lantern with gilded ribs and an illuminated centre.
    d += tassel(0, -12, 'orange', 3)
    d += oval(0, -35, 24, 24, 'flame', 4) + oval(0, -35, 13, 23, 'orange', 2.3)
    d += line('M0-54V-16', '#ffed8c', 4) + star(-11, -41)
    d += p('M-13-62H13V-53H-13Z M-13-15H13V-7H-13Z', 'gold', 2.7)
    return at(d, turn=-6 if field else 6)


def anchor(x, y, turn, size):
    d = line('M0-23V23 M-24-10H24 M-30 3Q0 47 30 3', INK, 13)
    d += line('M0-23V23 M-24-10H24 M-30 3Q0 47 30 3', '#ffce49', 7)
    d += oval(0, -28, 9, 9, 'gold') + oval(0, -28, 3, 3, INK, 0)
    d += both(p('M-34 15L-38-6-17 0Z', 'gold', 2.4))
    return at(d + gleam('M-4-12H-20'), x, y, turn, size)


def ferry(field):
    if field:
        d = p('M-50-62 Q-80 29-96 47L-60 44-45 87Q-2 76 10 17 Q20 64 73 75L63 42 100 40Q70 3 52-60Z', 'ink', 5)
        d += p('M-52-51Q-62 19-84 39L-54 32-42 73Q-1 59 2 1L16 2 Q30 48 65 63L55 35 87 33Q61-1 50-58Z', 'blue')
        d += shadow('M-31-55 Q-25 7-51 39L-42 68 Q-2 44 2 1L16 2Q29 44 62 59Q41 27 33-49Z')
        d += gleam('M-66 22L-48 18-38 54 M38 30L50 44 M59 21L72 23')
        d += both(p('M-50-57L-86-36-56-21-18-28Z', 'cream'))
        d += crossbelt('M-46-45Q-18-5 43 17') + pouch(42, 12, -14, 1.15)
        d += anchor(-36, 23, 18, .8)
    else:
        d = p('M-43-62 Q-55-10-105 17 Q-87 40-80 36 Q-90 50-68 62 Q-30 91 16 60Q40 43 83 64 Q49-5 48-58Z', 'ice', 5)
        d += p('M-43-62 Q-52-12-95 16 Q-81 34-60 30L-78 43Q-46 82 9 51Q35 32 71 49Q48 9 48-58Z', 'blue')
        d += shadow('M-21-54Q-34 23-77 43 Q-46 78 9 51 Q17 26 6-17L-14-44 M23-39Q25 6 61 31 L44-35Z')
        d += p('M-76 46 Q-45 38-47 17Q-34 21-36 35 Q-12 29-17 8 Q0 14-6 30 Q12 26 32 37 Q5 31-23 48Q-48 63-76 46Z', 'sky', 2.6)
        d += gleam('M-66 44Q-49 39-46 29M-27 38Q-16 34-13 25')
        d += anchor(12, 2, -13, .89)
    d += collar('blue', 'snow', field)
    d += both(line('M-47-53Q-41-42-23-38', '#ef4037', 4))
    if field:
        d += oval(0, -39, 22, 22, 'red', 4)
        d += both(line('M-19-39H-9', LIGHT, 10))
        d += line('M0-58V-49M0-28V-20', LIGHT, 10)
        d += oval(0, -39, 9, 9, 'ink')
    else:
        d += p('M0-37L-35-45-32-17 0-30 30-13 35-43Z', 'red') + gem(0, -33, 10)
    return at(d, turn=7 if field else -8)


def lotus(field):
    d = ''
    if field:
        d += p('M-53-45C-54 25-80 30-71 77Q-31 63-10 92L12 65 Q47 90 72 58Q41 5 43-52Z', 'pine', 5)
        d += both(leaf(0, -39, -163, 2.15, 'jade'))
        d += both(leaf(0, -37, -128, 1.98, 'green'))
        d += leaf(0, -27, 180, 1.91, 'teal')
        d += both(leaf(0, -42, -115, 1.66, 'pink'))
        d += both(leaf(0, -44, -145, 1.49, 'rose'))
        d += crossbelt('M-38-49Q2-5 56 9') + pouch(57, 14, -12, 1.1)
    else:
        d += p('M-44-58Q-84-11-85 47Q-33 38-13 75Q11 68 20 50Q67 60 86 40Q67-15 44-58Z', 'pine', 5)
        for i, c in [(128, 'wine'), (147, 'rose'), (165, 'pink')]:
            d += both(leaf(-5, -49, -i, 2.33 if i == 165 else 2.02, c))
        d += leaf(2, -43, 182, 2.38, 'pink')
        d += line('M-66-8Q-54 22-29 30Q4 58 30 32Q56 23 69-10', '#faad34', 4)
        d += gem(0, 42, 8) + gem(-29, 30) + gem(30, 32)
    d += collar('pine', 'mint', field)
    d += both(leaf(0, -22, -64, .89, 'rose')) + both(leaf(0, -23, -32, .81, 'pink'))
    d += leaf(0, -22, 0, .86, 'cream') + gem(0, -23, 11) + star(-5, -29, .77)
    return at(d, turn=7 if field else -6)


def sunbird(field):
    d = p('M-54-54Q-62 8-78 50L-29 29-4 89 26 43 65 70 55-52Z' if field else
          'M-49-59Q-58 0-82 66L-28 55-11 90 22 66 65 50Q51-12 48-59Z', 'night', 5)
    if field:
        d += both(feather(-41, -24, -80, 1.01, 'gold'))
        d += both(feather(-37, -25, -103, 1.08, 'sky'))
        d += both(feather(-35, -25, -124, 1.05, 'teal'))
        d += both(feather(-12, -30, -158, 1.59, 'violet'))
        d += feather(0, -16, 180, 1.66, 'blue')
        d += crossbelt('M-45-43Q-20 4 25 36') + pouch(26, 39, -10, 1.2)
        d += tassel(-63, 8, 'orange', 14)
    else:
        for a, sz, col in [(144, 1.28, 'plum'), (159, 1.66, 'violet'), (173, 1.94, 'blue'),
                           (190, 2.12, 'sky'), (206, 2, 'teal'), (218, 1.75, 'jade')]:
            d += feather(0, -34, a, sz, col)
        d += both(feather(-11, -49, -124, 1.21, 'plum'))
        d += both(feather(-3, -47, -149, 1.2, 'violet'))
        d += feather(0, -52, 180, 1.32, 'gold')
    d += collar('teal', 'gold', field)
    d += both(feather(0, -32, -82, .83, 'orange'))
    d += pendant(0, -31, 'sky') + star(-12, -38, .92)
    return at(d, turn=-6 if field else 7)


def zig(x, y, turn=0, size=1):
    return at(p('M1-31L22-34 4-4 18-6-19 36-7 5-22 8Z', 'gold', 3.4)
              + gleam('M5-25L-11 0H-5'), x, y, turn, size)


def bamboo(x, y, turn, size=1):
    d = p('M-7 7L-9-56Q0-61 9-56L7 7Z', 'green')
    d += gleam('M-4-52L-3-4', 2.4)
    for h in [-53, -31, -8]:
        d += at(p('M-9-2Q0 1 9-2V3Q0 6-9 3Z', 'gold', 2), y=h)
    return at(d, x, y, turn, size)


def rabbit_ears():
    d = p('M-8 4C-11-12-22-53 0-56C22-56 13-7 8 5Z', 'snow', 4)
    d += p('M-2-4Q-13-44 0-46Q12-43 4-5Z', 'pink', 2)
    return at(d, -4, -32, -17) + at(d, 10, -37, 17, .95)


def boot(subject, field):
    # Shoe faces left. Cuffs, heels, toes and sole profiles follow the motif.
    base, top = {'kingfisher': ('blue', 'sky'), 'bamboo': ('jade', 'green'),
                 'thunder': ('night', 'blue'), 'rabbit': ('snow', 'pink')}[subject]
    if field:
        base = {'kingfisher': 'ink', 'bamboo': 'pine', 'thunder': 'slate', 'rabbit': 'plum'}[subject]
    if subject == 'rabbit' and not field:
        d = p('M-59 38Q-52 7-29 0L-25-25Q-5-52 27-22Q47 11 35 48Q5 68-48 64Q-66 60-59 38Z', 'rose', 5)
        d += p('M-58 34Q-46 7-26 4L-22-20Q-5-48 27-22Q42 5 34 39Q7 58-43 55Q-67 53-58 34Z', 'snow', 4)
        d += oval(33, 4, 14, 16, 'cream')
        d += rabbit_ears()
        d += oval(1, -25, 28, 13, 'violet') + oval(1, -25, 18, 7, 'night', 2.3)
        d += p('M-55 33Q-58-2-26-2Q3-1-5 35Q-26 56-55 33Z', 'cream')
        d += gem(-42, 18, 3.9, 'coal') + gem(-18, 18, 3.9, 'coal')
        d += oval(-29, 25, 4.1, 3, '#df587c', 0) + gleam('M-46 7L-38 4')
        return d + crescent(17, 15, -23, .68)
    if subject == 'kingfisher':
        shape = 'M-55 37Q-50 15-19 6L-22-60 29-52 26 29Q-6 55-55 37Z'
        sole = 'M-56 33Q-16 46 30 23L31 49 18 52 12 45 Q-27 64-57 53Z'
    elif subject == 'bamboo':
        shape = 'M-54 37Q-52 14-25 12L-22-48 29-43 30 35Q0 59-54 37Z'
        sole = 'M-56 33Q-5 47 34 26L32 48 23 48 22 58 9 59 7 51-31 57-34 64-49 64-50 54-58 51Z'
    elif subject == 'thunder':
        shape = 'M-63 29L-22 2-31-55 32-59 27 16 38 35-31 53-57 43Z'
        sole = 'M-63 28L-31 41 38 24 35 47 6 54-3 50-10 57-51 57-64 43Z'
    else:
        shape = 'M-56 41Q-57 15-26 7L-22-41 25-48 31 39Q-14 61-56 41Z'
        sole = 'M-58 36L32 30 31 55 6 60 4 53Q-25 67-58 56Z'
    d = p(sole, 'leather' if subject == 'bamboo' else 'coal', 4.6)
    d += p(shape, base, 4.7)
    d += shadow('M6-46L23-45 24 25Q7 40-30 41Q6 23 6-46Z')
    d += line('M-46 46Q-11 51 25 38', '#fdb848' if subject != 'thunder' else '#6ddaff', 3)
    if field:
        # Heavy flared greave, fitted toe guard and reinforced climbing heel.
        d += p('M21 13L39-4 37 24 45 31 21 42Z', 'copper')
        d += p('M-25 4L-36-64 42-66 26-5 7 14Z', base, 4)
        d += p('M-30-51L-39-70 43-76 44-58 Q10-39-30-51Z', 'leather')
        d += gleam('M-29-63Q-8-58 11-63')
        d += oval(3, -72, 42, 9, 'coal')
        d += p('M-61 35Q-50 9-29 6L-9 15-14 41Q-46 54-61 35Z', 'ice', 3.8)
        d += gleam('M-51 29Q-40 15-30 15', 4)
        d += crossbelt('M-22-1Q4-11 31-6', 12) + gem(2, -5, 6)
        d += gem(-27, 35, 4.5)
    else:
        d += p('M-24-42L-32-65 36-68 30-41Q10-30-24-42Z', top, 4)
        d += oval(2, -67, 34, 9.5, 'coal', 4)
        d += gleam('M-21-57Q-10-51 7-53')
        d += p('M-56 35Q-54 19-32 12 Q-14 18-17 39Q-42 48-56 35Z', top, 3.3)
        d += gleam('M-46 29L-36 23', 3.8)
        d += line('M-23-7Q-2 3 25-6', INK, 12) + line('M-23-7Q-2 3 25-6', '#ec9835', 6)
    if subject == 'kingfisher':
        if field:
            d += feather(8, -10, 18, 1.2, 'orange')
            d += feather(8, -11, 42, 1.06, 'sky')
            d += feather(8, -11, 65, .88, 'teal')
            d += p('M-29-56L-9-48-16-16-25-7Z', 'gold', 2.8)
        else:
            d += feather(7, -7, 66, 1.04, 'blue')
            d += feather(8, -7, 47, 1.12, 'sky')
            d += feather(4, -7, 28, .92, 'orange')
            d += p('M-19-37L-10-29-17-13-26-26Z', 'cream', 2.6)
        d += gem(9, -5, 11) + gem(9, -6, 6.3, 'teal')
    elif subject == 'bamboo':
        d += bamboo(24, -8, 12, 1.32 if field else 1.1)
        d += bamboo(7, -9, 5, 1.15 if field else .9)
        if field:
            d += leaf(19, -62, 44, .94, 'green') + leaf(16, -62, -37, .75, 'jade')
            d += line('M-26-41L-8-24M-12-42L-25-25', '#ffefb5', 4)
        else:
            d += leaf(18, -6, 65, .73, 'green')
            d += line('M-20-31L-6-20M-5-32L-20-19', '#fce797', 4)
        d += gem(12, -4, 8)
    elif subject == 'thunder':
        d += p('M-20 9L-30-27-2-17 34-32 23-1-4 18Z', 'ice')
        d += p('M-26-23L-39-53-5-43 32-58 29-34-2-13Z', 'blue')
        if field:
            d += p('M-11-58L-32-91 8-74 37-98 28-56 3-35Z', 'night')
            d += zig(20, -34, 14, 1.16) + gem(-12, -39, 6, 'sky')
        else:
            d += zig(10, -17, 16, 1.22) + star(18, -46)
    else:
        d += at(rabbit_ears(), 5, -30, 9)
        d += oval(32, 4, 13, 13, 'snow')
        d += p('M-34-50Q-51-75-26-76Q-12-88 1-75Q29-90 42-71Q56-46 30-47Q8-34-6-45Q-22-37-34-50Z', 'snow')
        d += crescent(2, -32, -9, .91) + gem(11, -4, 7, 'pink')
    return d


def footwear(subject, field):
    piece = boot(subject, field)
    if field:
        return at(piece, 38, -7, -10, .86, True) + at(piece, -34, 21, 5, .96)
    return at(piece, 41, -23, 17, .85) + at(piece, -27, 19, -13)


def kite(x, y, size, turn):
    d = p('M0-38Q-19-29-36-3L-10 0Q-13 18-32 30 Q-10 36 0 19Q10 36 32 30 Q13 18 10 0L36-3Q19-29 0-38Z', 'gold')
    d += both(p('M-3-29L-27-8-7-6Z M-3 5L-20 27-4 18Z', 'blue', 2.2))
    d += pendant(0, -2, 'red', .56)
    return at(d, x, y, turn, size)


def shell(x, y, size, turn):
    d = p('M0 27 Q-42 1-40-15Q-40-28-27-28Q-21-43-11-37Q0-53 11-37Q21-43 27-28Q40-28 40-15Q42 1 0 27Z', 'pink', 4.2)
    d += both(p('M0 23Q-27-11-26-28Q-22-39-11-37Z', 'cream', 2.3))
    d += p('M0 22Q-11-11-10-36Q0-50 10-36Q11-11 0 22Z', 'snow', 2.3)
    d += gem(0, 23, 11, 'ice') + star(-4, 19, .82)
    return at(d, x, y, turn, size)


def gauntlet(subject, field):
    c, accent = {'kite': ('blue', 'red'), 'pineapple': ('orange', 'green'),
                 'seashell': ('teal', 'pink'), 'phoenix': ('red', 'gold')}[subject]
    d = ''
    if subject == 'kite':
        d += p('M-41 11Q-86-32-85-84L-60-69-49-96Q-50-37-14-22Z', 'red')
        d += p('M-39 49Q-85 38-89-12L-69-3-64-21Q-62 9-34 13Z', 'sky')
        d += gleam('M-75-67Q-72-43-63-33M-73 8L-65 18')
    elif subject == 'pineapple':
        for a in [-61, -28, 6, 37, 62]:
            d += leaf(0, -46, a, 1.29 if field else 1.02, 'green' if a%2 else 'jade')
    elif subject == 'phoenix':
        for a in [-62, -37, -9, 24, 51]:
            d += feather(0, -32, a, 1.21 if field else 1.42, 'orange' if a%2 else 'flame')
    if field:
        d += p('M-49-31L-67-75-30-67-8-85 18-64 60-76 42-23 14 6Z', c, 5)
        d += both(p('M-39-29L-52-70-33-62-10-35Z', 'gold'))
        d += crossbelt('M-50-43Q-8-28 45-46', 13)
        d += gem(-9, -36, 9)
    else:
        d += p('M-36-20Q-40-49-55-66Q-2-96 46-71L34-16Z', accent, 5)
        d += p('M-55-65Q-15-78 46-71L44-57Q-6-68-50-51Z', 'gold', 3)
        d += gleam('M-45-62L-14-66')
    # A clenched work glove curls its finger plates under the knuckles.
    d += p('M-44 50L-43 2-34-33 30-37Q59-19 52 34L26 60-24 66Z' if field else
           'M-44 54Q-63 27-34-31L33-35 52 23 31 48Z', 'hide' if field else 'coal', 5)
    if field:
        d += p('M-39 24Q-64 59-29 78L33 77Q64 54 47 23Z', 'leather', 4.4)
    for i, h in enumerate([64, 80, 77, 68]):
        x = -36 + 23*i
        y = 31 if field else 24
        length = (27 if field else h-y)
        tip = 'q-2 21-19 28l2-27' if subject == 'phoenix' else 'q-8 15-22 2'
        plate = p(f'M-10-4Q-1-14 11-5L12 {length} {tip}Z', c, 3.6)
        plate += gleam(f'M-5 3L-5 {length-9}', 3)
        if length > 35:
            plate += line(f'M-8 {length-16}q8 5 17-1', INK, 2.8)
        d += at(plate, x, y, (1.5-i)*(1 if field else 5))
    d += p('M30-18Q52-15 64 12 Q79 44 51 52L30 30Z' if field else
           'M30-19Q48-12 64 3Q94 18 72 38Q58 53 39 26Z', c, 4.5)
    d += gleam('M50 5L61 21')
    d += p('M-48-27L-8-38 36-31 45 16 24 36 3 30-21 37-49 25Z', 'gold', 4.3)
    d += p('M-40-22L-6-30 30-24 36 14 19 26 2 21-18 28-40 20Z', c, 2.5)
    if subject == 'kite':
        d += kite(-5, -4, 1.02 if field else .93, 6 if field else 0)
        if field:
            d += kite(-38, -46, .69, -24) + tassel(47, -38, 'red', -26)
    elif subject == 'pineapple':
        for i in [-1, 0, 1]:
            for j in [-1, 1]:
                d += at(p('M0-10L11 0 0 10-11 0Z', 'gold', 2) + gleam('M-5-1L0-6', 2),
                        -3+i*20, j*10+1)
        d += leaf(-5, -18, -39, .62, 'green') + leaf(-5, -18, 20, .63, 'jade')
        if field:
            d += both(leaf(-37, 18, -53, .9, 'green'))
    elif subject == 'seashell':
        if field:
            d += shell(-42, -42, 1, -35)
            d += shell(8, -27, 1.04, 16)
            d += line('M-44 10Q-8 47 35 16', '#ffb24c', 5.3)
        else:
            d += shell(-7, -25, 1.31, -4)
        for x in range(-32, 38, 16):
            d += gem(x-3, 21-abs(x)*.22, 6, 'snow')
    elif subject == 'phoenix':
        d += p('M0 27C-53 3-31-16-47-46Q-18-33-17-20Q-7-57-15-69Q23-48 17-18L31-38Q47 9 0 27Z', 'orange')
        d += p('M0 20Q-20 9-16-14L-7-4Q1-16 0-39Q27 2 0 20Z', 'glow', 2.6)
        if field:
            d += feather(-35, 9, -65, .88, 'red') + feather(-29, 0, -39, 1.11, 'gold')
    d += star(28, -26)
    return at(d, turn=23 if field else -21, flip=field)


def koi_fish():
    d = p('M22-24Q-11-48-39-4 Q-11-19 17 3 Q48 0 38-30Q29-40 22-24Z', 'cream')
    d += p('M-35-5Q-48-15-52-32Q-57-14-51-5Q-43 10-17 10L-24-4Z', 'orange', 2.9)
    d += p('M6-17 Q18-25 23-14L19 0 9-1Z M-21-21 Q-7-33 0-20Q-11-15-15-10Z', 'flame', 0)
    d += p('M-3-23Q-19-23-23-45Q4-40 6-24Z', 'orange', 2.8)
    d += gem(28, -20, 5, 'coal') + gleam('M8-29L15-27')
    return d


def butterfly_wing(field):
    d = p('M-8 7 Q-33 25-63 19 Q-92-5-81-23L-95-31Q-108-107-63-74Q-15-47-8 7Z' if field else
          'M-8 6Q-65 14-77-11Q-87-24-79-35Q-104-55-86-82Q-27-66-8 6Z', 'coal', 4.8)
    d += p('M-18-5 Q-53-16-74-38 Q-88-54-81-69 Q-42-56-18-5Z', 'sky', 3.2)
    d += p('M-25-8 Q-65-7-69-28 Q-40-24-25-8Z', 'mint', 2.6)
    d += line('M-76-56Q-50-40-26-11', '#137892', 3.2)
    d += gem(-77, -57, 5, 'ice') + gem(-70, -50, 3, 'cream')
    d += p('M-10 5C-75-17-83 61-60 65Q-40 69-13 21Z', 'night', 4.2)
    d += p('M-14 10 C-64-2-83 51-57 54 Q-33 50-14 10Z', 'violet' if field else 'teal', 3)
    return d + gem(-53, 34, 10, 'gold') + gem(-53, 33, 6, 'blue')


def cuirass(subject, field):
    c, neck = {'koi': ('red', 'orange'), 'butterfly': ('night', 'sky'),
               'otter': ('leather', 'cream'), 'firefly': ('pine', 'glow')}[subject]
    d = ''
    if subject == 'butterfly':
        d += both(butterfly_wing(field))
    if subject == 'firefly':
        if field:
            d += both(leaf(-23, 10, -40, 1.88, 'teal'))
        else:
            d += both(leaf(-27, -37, -151, 1.98, 'mint'))
            d += both(leaf(-26, -35, -125, 1.63, 'sky'))
    if subject == 'koi':
        d += both(p('M-38-55Q-71-46-90-76 Q-90-55-80-44L-95-46Q-90-22-62-21L-46-6Z',
                    'sky' if field else 'orange', 4.6))
    if field:
        d += both(p('M-32 30L-56 29-66 75-24 86-12 54Z', 'hide', 4.5))
        d += p('M-56-60L-28-78Q0-59 28-78L56-60 44 13 54 61 Q39 91 0 76Q-38 91-54 61L-46-4Z', c, 5)
        d += both(p('M-22-59Q-67-85-88-24L-71-27-75-15-48-4Q-55-41-22-59Z', 'leather', 4.6))
        d += both(p('M-25-61Q-72-89-91-35L-66-39-45-25Z', neck))
        d += both(gleam('M-73-49Q-65-60-53-61'))
    else:
        d += p('M-50-61L-27-75Q-4-58 27-75L50-61Q36-23 61-6L39 48 49 65Q19 72 0 86Q-19 72-49 65L-39 48-61-6Q-36-23-50-61Z', c, 5)
        if subject != 'butterfly':
            d += both(p('M-32-56Q-57-79-76-57L-87-20-56-7-40-24Z', c, 4.2))
            d += both(p('M-42-60Q-70-70-86-37Q-64-46-49-27Z', neck))
            d += both(gleam('M-72-49Q-65-56-56-55'))
    d += both(shadow('M-42-45Q-47 21-16 70L-41 58-46 22-55-7Z'))
    d += p('M-36-74 Q0-87 36-74Q23-27 0-21Q-23-27-36-74Z', 'gold')
    d += p('M-28-69 Q0-80 28-69Q21-39 0-32Q-21-39-28-69Z', 'coal')
    d += both(p('M-33-76L-46-56-26-28 3-21-18-47Z', neck))
    d += p('M-49 33Q0 51 49 33L48 53Q0 70-48 53Z', 'hide', 4)
    d += line('M-40 40Q0 53 40 40', '#f5a74e', 3)
    if subject == 'koi':
        for i in range(3):
            for j in range(4-i%2):
                d += at(p('M-13-7Q0-14 13-7Q12 4 0 12Q-12 4-13-7Z',
                          'orange' if (i+j)%3 else 'gold', 2.5) + gleam('M-7-4L-1-6', 2.4),
                        (j-1.5+i%2*.5)*22, 27-i*16)
        d += at(koi_fish(), 1, 6, -11, .86)
        if field:
            d += both(feather(-37, 6, -105, .75, 'sky'))
            d += both(feather(-35, 12, -134, .77, 'teal'))
    elif subject == 'butterfly':
        d += both(p('M-38-28Q-56-5-27 19Q-24 31 0 38L-6-10Z', 'teal' if field else 'sky'))
        d += both(line('M-4-4Q-24-10-39-21', INK, 2.7))
        d += both(leaf(-4, 6, -128, .63, 'violet'))
        d += both(line('M0-12Q-8-38-21-39', '#fac15c', 5))
        d += oval(0, 6, 10, 27, 'gold') + gem(0, -13, 9, 'pink')
    elif subject == 'otter':
        # Fur hood, muzzle and whiskers.
        d += p('M-32-17Q0-32 32-17L30 14 22 10Q23 32 0 39Q-19 34-24 13L-31 16Z', 'cream')
        hood = both(oval(-36, -52, 13, 13, 'hide') + oval(-36, -51, 7, 7, 'pink', 2))
        hood += p('M-43-31Q-45-66 0-66Q45-66 43-31Q39-8 0-6Q-39-8-43-31Z', 'leather', 4.3)
        hood += both(gem(-21, -38, 5.6, 'coal')) + oval(0, -24, 23, 13, 'cream', 1.8)
        hood += oval(0, -30, 8, 5.6, 'coal', 2) + gleam('M-4-31H-2', 2)
        hood += both(line('M0-26Q0-18-9-20 M-17-25L-36-28 M-17-21L-34-17', INK, 2.3))
        hood += gleam('M-27-54Q-22-58-12-58')
        d += at(hood, 0, -17 if field else -9, 0, 1.11 if field else .93)
        d += both(at(oval(0, 0, 15, 11, 'hide') + gleam('M-9-1L-5-3M-3 4L1 2', 2.2), -33, 15, 47))
        if field:
            d += both(leaf(-45, -35, -56, .97, 'green'))
    else:
        d += p('M-39-21Q-34-41 0-35Q34-41 39-21L28 25Q0 54-28 25Z', 'gold')
        d += p('M-28-18Q0-41 28-18L20 19Q0 35-20 19Z', 'pine')
        d += both(leaf(0, -12, -132, .7, 'mint'))
        d += oval(0, 6, 13, 21, 'glow') + line('M-9 12Q0 16 9 12', '#709e35', 3)
        d += gem(0, -12, 9, 'coal') + star(-8, 0)
        if field:
            d += both(oval(-65, 3, 13, 21, 'gold') + oval(-65, 7, 10, 13, 'glow', 2.3))
    if field:
        d += crossbelt('M-51-46Q-38 27 38 50', 12) + pouch(44, 47, -8, 1.15)
    d += pendant(-5 if field else 0, 49, neck, .75)
    d += star(33, -52, .9)
    return at(d, turn=6 if field else -7)


def compass(x, y, size, turn=0):
    d = oval(0, 0, 29, 29, 'gold', 4.2) + oval(0, 0, 22, 22, 'ink')
    for i in range(8):
        d += at(p('M0-25L6-1-6-1Z', ['red', 'ice', 'cream', 'ice'][i%4], 1.7),
                turn=45*i, size=.6 if i%2 else 1)
    return at(d + gem(0, 0, 5.6), x, y, turn, size)


def eclipse(x, y, size):
    d = ''
    for i in range(8):
        d += at(p('M-7-17L1-34 7-17Z', 'orange', 2.7), turn=i*45)
    d += oval(0, 0, 23, 23, 'gold', 3.8) + oval(3, -4, 18, 18, 'coal')
    d += gleam('M-16 0Q-15 16 1 18', 3.7)
    return at(d + star(-14, -13, .72), x, y, size=size)


def beak(x, y, turn, size):
    d = p('M-11 1Q5-18 22-8L9 29Q-22 63-42 21L-19 26Z', 'coal')
    d += p('M-9-9Q-51-8-47 33Q-40 11 9 11Z', 'orange', 3)
    d += p('M-25 3Q-39 0-25-26Q-16-10 6-14L7 4Z', 'gold', 3.2)
    d += gem(11, 4, 6, 'ice') + oval(11, 4, 3, 4, INK, 0)
    d += gleam('M-27-5L-25-14', 2.5)
    return at(d, x, y, turn, size)


def leggings(subject, field):
    base, trim = {'orchid': ('wine', 'violet'), 'hornbill': ('coal', 'cream'),
                  'compass': ('ink', 'teal'), 'eclipse': ('coal', 'copper')}[subject]
    # Splayed leather boots on the field armour sit under a split overskirt.
    if field:
        d = p('M-58-64L-73 20-49 26-67 67-17 86 0 20 18 86 69 66 47 30 71 23 57-64Z', 'hide', 5)
        d += both(p('M-61 2L-7 7-24 81-71 69-68 38Z', base, 4.5))
        d += both(p('M-66 47L-23 57-16 83-75 72Z', trim))
        d += both(line('M-65 60L-27 69', '#fff0ac', 3.3))
    else:
        d = p('M-50-65Q-75-20-55 17L-57 72-16 82-7 34 0 7 8 33 16 82 57 72 52 19Q78-13 50-65Z', base, 5)
        d += both(p('M-55 11L-12 15-17 73-58 69Z', trim))
        d += both(p('M-57 57L-16 64-12 84-61 74Z', 'gold' if subject != 'eclipse' else 'copper'))
        d += both(gleam('M-49 67L-31 71'))
    d += both(shadow('M-56-53Q-65-20-50 25L-31 31-17-17-17-53Z'))
    if subject == 'orchid':
        for angle in [-114, -150, -187]:
            d += both(leaf(-31, -50, angle, 1.17 if field else 1.02, 'pink' if angle == -150 else 'violet'))
        d += both(leaf(-28, 7, -159 if field else -174, 1.03, 'plum'))
        d += both(rose(-38, 24 if field else 14, 11, .91 if field else .8))
    elif subject == 'hornbill':
        for a in [-130, -157, -182]:
            d += both(feather(-30, -40, a, 1.19 if field else .98, 'coal' if a != -157 else 'cream'))
        d += both(p('M-52 6L-12 16-29 59-56 37Z', 'coal'))
        d += both(beak(-24 if not field else -38, 11, -24, 1.06 if field else .85))
    elif subject == 'compass':
        if field:
            d += both(p('M-52-50L-75-27-83 15-62 36-31-11Z', 'teal'))
            d += p('M-52-59L-13-48-19-5-55-14Z', 'cream')
            d += line('M-46-51L-43-28-25-24 M-28-38L-21-47 M-24-36L-27-47', '#ba6237', 2.6)
        else:
            d += both(p('M-47-38L-63-26-69 0-39 18-13-7Z', 'sky'))
            d += both(line('M-53-23L-46-7-31-8', '#ffe491', 4))
        d += both(line('M-41 31L-37 51', INK, 10))
        d += both(compass(-40 if field else -34, 22 if field else 14, .94 if field else .83, -14))
    else:
        if field:
            d += both(p('M-15-46L-80-55-62-20-87 17-51 4-45 29-22-4Z', 'copper', 4))
            d += both(p('M-50-40L-63-43-52-18-69 2-36-14Z', 'night', 2.8))
            d += both(eclipse(-43, 21, .89))
        else:
            d += both(p('M-53-44L-14-35-21-5-15 24-44 23-67 3Z', 'night'))
            d += both(eclipse(-39, -6, .91))
        d += both(p('M-50 35L-36 42-23 34-35 61Z', 'gold', 2.8))
    if field:
        d += p('M-53-76L54-75 64-48 0-24-65-45Z', 'leather', 4.6)
        d += line('M-51-62Q0-38 51-62', '#ffbd58', 4)
        d += pouch(57, -42, -13, 1.02)
        d += tassel(-57, -47, trim, 24, 1.13)
    else:
        d += p('M-53-72Q0-60 53-72L58-44Q2-19-58-44Z', 'gold', 4.6)
        d += p('M-51-64Q0-49 51-64L53-50Q0-31-53-50Z', base, 2.3)
        d += both(gem(-37, -52, 5.5))
    if subject == 'eclipse':
        d += eclipse(0, -48, .92)
    elif subject == 'compass':
        d += compass(0, -46, .77, 13)
    else:
        d += pendant(0, -49, trim)
    d += star(-19, -54, .91)
    return at(d, turn=-8 if field else 6)


def pinwheel(field):
    if field:
        d = p('M-42-79L38-79 78-39 78 31 0 95-78 31-78-39Z', 'copper', 5)
        d += p('M-36-65H36L66-31 63 27 0 80-63 27-66-31Z', 'ink', 4)
        d += both(tassel(-47, 44, 'teal', 13, .88))
        d += both(p('M-41-60Q-70-86-93-43Q-76-50-62-24Z', 'gold'))
    else:
        d = oval(0, 0, 75, 75, 'gold', 5) + oval(0, 0, 65, 65, 'pine', 4)
        d += oval(0, 0, 53, 53, 'mint', 3.4)
    n = 6 if field else 4
    vane = p('M0 0L-15-48-5-89 33-68Q25-45 0 0Z' if field else
             'M0 0L-30-47-12-92 43-79Q42-47 0 0Z', 'teal' if field else 'sky', 4)
    vane += p('M-5-89L4-45 33-68Z' if field else 'M-12-92L-3-45 43-79Z', 'orange' if field else 'cream')
    vane += p('M-15-48L2-55 0 0Z' if field else 'M-30-47L-3-45 0 0Z', 'jade' if field else 'blue', 2.7)
    vane += gleam('M13-41L5-21' if field else 'M24-45L10-29')
    for i in range(n):
        d += at(vane, turn=i*360/n + (2 if field else 17))
    d += gem(0, 0, 23, 'gold') + gem(0, 0, 13, 'red' if field else 'teal')
    return at(d + star(-10, -8), turn=8 if field else -6)


def shophouse(field):
    d = p('M-74-56Q0-77 74-56L73 33Q66 67 0 90Q-66 67-73 33Z' if field else
          'M-70-28Q-52-88 0-92Q52-88 70-28L62 43 0 85-62 43Z', 'gold', 5)
    d += p('M-61-50H61V32Q61 55 0 78Q-61 55-61 32Z' if field else
           'M-60-28Q-43-79 0-81Q43-79 60-28L53 37 0 72-53 37Z', 'teal' if field else 'pink', 3.6)
    if field:
        d += both(p('M-64-35H-49V34L-61 48-68 32Z', 'cream', 3))
        d += both(p('M-48 37V-19Q-29-54-5-19V55Z', 'red'))
        d += both(p('M-42 7V-17Q-26-39-12-17V7Z', 'ink', 2.6))
        d += both(line('M-28-23V6M-42-8H-11', '#ffdc85', 3.4))
        d += both(gem(-14, 23, 6))
        d += p('M-59-76H53L91-39 Q78-24 65-36Q48-22 31-36Q16-22 0-36Q-15-21-31-36Q-48-23-64-36Q-77-24-91-39Z', 'red', 4.8)
        d += both(line('M-42-69L-64-38 M-27-67L-34-38 M-8-65L-11-42', '#881438', 4))
        d += p('M-61-77L-72-90Q0-77 72-90L61-77 56-68H-56Z', 'gold')
        d += both(tassel(-72, -29, 'orange', 8, 1.36))
    else:
        d += p('M-43 27V-26Q0-102 43-26V27Z', 'cream', 4)
        d += p('M-34-23 Q0-73 34-23Z', 'blue', 3)
        d += line('M-16-37L0-23 0-47 M17-36L0-23', '#ffcb64', 3.8)
        d += both(p('M-41-15H-3V33H-41Z', 'jade'))
        for i in range(4):
            d += both(line(f'M-34 {i*10-6}h23', '#99ffc9', 4))
        d += p('M-68 23H68L58 38H-58Z', 'cream')
        d += both(gem(-28, -56, 6, 'gold') + gem(-45, -42, 5, 'gold'))
        d += both(gleam('M-61-22V0', 3.3))
    return at(d + pendant(0, 49 if field else 47, 'red', .84), turn=-7 if field else 6)


def eye(x, y, c='coal', size=1, turn=0):
    d = oval(0, 0, 8, 12, c, 2.8)
    d += oval(-2, -5, 3.4, 3.4, '#ffffff', 0) + oval(3, 4, 1.6, 1.6, LIGHT, 0)
    return at(d, x, y, turn, size)


def fox(field):
    d = ''
    if field:
        d += p('M-48-65H48L86-22 73 47 0 96-73 47-86-22Z', 'gold', 5)
        d += p('M-43-54H43L76-18 66 39 0 83-66 39-76-18Z', 'night', 4)
        d += both(p('M-55 29 Q-112-8-81-78Q-68-38-30-45 Q-3-21-55 29Z', 'orange', 4.6))
        d += both(p('M-85-33Q-91-60-81-78Q-75-57-55-48L-69-38-72-48Z', 'cream', 2.8))
        d += both(tassel(-68, 34, 'red', 12, 1.08))
    mask = p('M0-43 Q13-51 27-45 Q48-74 82-83Q86-49 64-13L80 15 62 15 71 33Q40 35 15 63 Q0 79-15 63Q-40 35-71 33L-62 15-80 15-64-13Q-86-49-82-83Q-48-74-27-45Q-13-51 0-43Z', 'cream' if field else 'snow', 5)
    mask += both(p('M-69-64Q-67-34-50-23L-37-40Z', 'red'))
    mask += both(p('M-70 9L-45-21 Q-19-25-12 6L-31 19-58 13-44 7Z', 'ruby' if field else 'flame', 2.6))
    mask += both(p('M-54-8Q-20-11-18 9Q-41 22-54-8Z', 'coal', 3))
    mask += both(gleam('M-42-2L-36 2', 3))
    mask += both(line('M-48 26L-25 29 M-35 35L-21 38', '#e54932', 3.3))
    mask += p('M0-38L13-19 0 4-13-19Z', 'gold' if field else 'red', 3)
    mask += p('M-11 34Q0 30 11 34L0 45Z', 'coal', 3)
    mask += both(line('M0 44Q-2 53-12 49', INK, 2.7))
    mask += star(-5, -21, .73)
    if field:
        mask += both(p('M-25-38L-47-54-35-16-19-5-10-20Z', 'gold'))
        mask += gem(0, -20, 8, 'ruby')
    return at(d + at(mask, 0, 3, size=.82 if field else 1), turn=-5 if field else 9)


def qilin(field):
    d = oval(0, 3, 82, 82, 'gold', 5) + oval(0, 3, 73, 73, 'red', 4) if field else ''
    if field:
        for i in range(10):
            d += at(p('M-27-58Q-14-100 9-97Q3-87 22-78L29-63Q-5-42-27-58Z', 'orange', 3.7), turn=36*i)
        d += oval(0, 0, 71, 71, 'coal', 4)
    else:
        d += p('M-69-35L-64 46-17 85 0 95 17 85 64 46 69-35 0-76Z', 'gold', 5)
        d += both(leaf(-39, 10, -147, 1.19, 'teal'))
    horns = p('M-14-39Q-24-83-65-97L-44-61-73-63Q-52-32-27-24Z' if field else
              'M-21-33Q-49-60-36-98L-25-74-10-84-18-63-4-68-8-39Z',
              'copper' if field else 'gold', 4.4)
    horns += gleam('M-49-80L-39-64' if field else 'M-32-76L-28-61')
    head = both(horns)
    head += both(p('M-32-36Q-64-59-89-35Q-68-34-71-14L-49 3Z', 'mint'))
    head += both(p('M-37-7 Q-77-20-87 18 L-69 12 Q-88 56-49 52L-54 64Q-26 69-21 43Z', 'jade'))
    head += p('M-57-14Q-48-47 0-50Q48-47 57-14L48 25 0 72-48 25Z', 'teal' if field else 'jade', 4.5)
    head += both(oval(-31, 4, 20, 21, 'cream'))
    head += both(eye(-28, 5, 'coal', 1.13))
    head += both(p('M-5-5 Q-39-9-53-28L-46-28-62-39 Q-11-47-5-5Z', 'gold'))
    head += both(gleam('M-44-35Q-29-32-22-26'))
    head += p('M-23 43Q0 86 23 43Z', 'coal') + oval(0, 56, 15, 9, 'red')
    head += both(p('M0 26Q-60 5-77 29Q-69 50-55 37Q-48 26-60 25Q-48 21-31 37Z', 'cream', 3))
    head += oval(0, 34, 31, 18, 'mint', 4) + both(oval(-12, 32, 6.4, 4.3, INK, 0))
    head += pendant(0, -36, 'ruby') + star(-9, -44)
    return at(d + at(head, size=.84 if field else 1), turn=7 if field else -6)


DESIGNS = {
    'cape': {'lantern': lantern, 'ferry': ferry, 'lotus': lotus, 'sunbird': sunbird},
    'shield': {'windmill': pinwheel, 'shophouse': shophouse, 'fox': fox, 'qilin': qilin},
    'body': {k: lambda f, k=k: cuirass(k, f) for k in ('koi', 'butterfly', 'otter', 'firefly')},
    'feet': {k: lambda f, k=k: footwear(k, f) for k in ('kingfisher', 'bamboo', 'thunder', 'rabbit')},
    'hands': {k: lambda f, k=k: gauntlet(k, f) for k in ('kite', 'pineapple', 'seashell', 'phoenix')},
    'legs': {k: lambda f, k=k: leggings(k, f) for k in ('orchid', 'hornbill', 'compass', 'eclipse')},
}


def sticker(drawing):
    doc = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320" '
           f'stroke-linecap="round" stroke-linejoin="round">{COLOURS}{drawing}</svg>')
    data = cairosvg.svg2png(bytestring=doc.encode('utf-8'), output_width=1280, output_height=1280)
    art = Image.open(BytesIO(data)).convert('RGBA')
    art = art.crop(art.getbbox())
    art.thumbnail((580, 580), Image.Resampling.LANCZOS)
    frame = Image.new('RGBA', (640, 640))
    frame.paste(art, ((640-art.width)//2, (640-art.height)//2))
    # The small ink keyline unifies overlapping details at inventory scale.
    alpha = frame.getchannel('A')
    backing = Image.new('RGBA', frame.size, '#fffefa')
    backing.putalpha(alpha.filter(ImageFilter.GaussianBlur(9)).point(lambda a: 255 if a > 9 else 0))
    keyline = Image.new('RGBA', frame.size, INK)
    keyline.putalpha(alpha.filter(ImageFilter.GaussianBlur(3)).point(lambda a: 255 if a > 36 else 0))
    backing.alpha_composite(keyline)
    backing.alpha_composite(frame)
    return backing.resize((160, 160), Image.Resampling.LANCZOS)


if __name__ == '__main__':
    for slot, designs in DESIGNS.items():
        for motif, draw in designs.items():
            name = f'lantern_{motif}_{slot}'
            for field, item in [(False, name), (True, f'fieldwork_{name}_kit')]:
                sticker(draw(field)).save(OUT / f'item-{item}.webp', lossless=True, method=6)

