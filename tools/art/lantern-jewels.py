"""Draw the Lantern Market rings, amulets and their fieldwork settings.

Run with Python 3, CairoSVG and Pillow. The goldsmith's bench uses local
coordinates for each enamel centrepiece, with the bail or shank behind it.
"""
from math import cos, pi, sin
from pathlib import Path

from item_art import item_icon

ICONS = Path(__file__).resolve().parents[2] / 'assets' / 'icons'
INK = '#18203f'
LIGHT = '#fffde3'
GILT = '#ffde70'
PAINTS = {
    'gold': 'b96029 ffa52b fff89f fffdea ffd550 e6831a 9b421d ffc85e',
    'silver': '435381 96d3f7 f6ffff e8faff 9ecbed 6278ae 39497f b3e3ff',
    'rose': 'b33854 fa7462 ffd293 fff8de fca97e c25646 893265 ffa284',
    'red': 'ffbc62 ff6853 ec2538 aa154b 60184e',
    'orange': 'ffed79 ffab24 fb651f bd2b32 69244b',
    'lemon': 'ffffb0 ffee52 ffc429 e16c1d 962447',
    'pink': 'fff4dc ffbed6 ff7199 e73c79 98225a',
    'berry': 'ff9dca ff427b c01c67 700d5a',
    'purple': 'fbc6ff d187ff 8b4fea 4f289d 331e75',
    'iris': 'f6eaff cbcaff 958bff 5c48ba',
    'blue': 'aefaff 36bafa 1a66df 2140a1 2d2067',
    'aqua': 'efffff 78fffa 12dacd 068fae 194690',
    'mint': 'd6ffd6 65f8b6 29caa1 197a89 224e73',
    'green': 'd3ff91 69e358 28b171 156666 203869',
    'lime': 'ffffce f6ff69 bbed21 51b525 168269',
    'night': '7d91d0 424c95 26275d 181737',
    'ink': '6e809a 384e73 22284e 100f30',
    'shell': 'ffffff fff2c8 ffc09e cd7ba1',
    'opal': 'fffefa e8feff b3dfff bc9dec 6259aa',
    'bronze': 'ffe498 c48546 9a5136 66304a 38204c',
}


def gradient(key, colours):
    steps = colours.split()
    stops = ''.join(f'<stop offset="{i/(len(steps)-1)}" stop-color="#{c}"/>'
                    for i, c in enumerate(steps))
    return f'<linearGradient id="{key}" x2=".26" y2=".96">{stops}</linearGradient>'


SWATCHES = ''.join(gradient(*pair) for pair in PAINTS.items())


def paint(name):
    return f'url(#{name})' if name in PAINTS else name


def cut(d, fill, width=3.7, edge=INK):
    return (f'<path d="{d}" fill="{paint(fill)}" stroke="{paint(edge)}" '
            f'stroke-width="{width}"/>')


def wire(d, width=2.5, tone=INK):
    return cut(d, 'none', width, tone)


def gleam(d, width=2.6):
    return wire(d, width, LIGHT)


def lens(x, y, rx, ry, tone, width=3, edge=INK):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{paint(tone)}" '
            f'stroke-width="{width}" stroke="{paint(edge)}"/>')


def turn(shape, angle=0, x=0, y=0, scale=1):
    return f'<g transform="translate({x} {y}) rotate({angle}) scale({scale})">{shape}</g>'


def reflect(shape):
    return f'<g transform="scale(-1 1)">{shape}</g>'


def both(shape):
    return shape + reflect(shape)


def bead(x, y, r, tone='gold'):
    return lens(x, y, r, r, tone, min(.46*r, 3.4)) + lens(x-r*.28, y-r*.36, r*.34, r*.26, LIGHT, 0)


def points(vertices):
    return 'M' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in vertices) + 'Z'


def star(x, y, r, tone='gold', rays=5, width=2.3):
    return turn(cut(points([(sin(pi*i/rays)*reach, -cos(pi*i/rays)*reach)
                            for i, reach in enumerate([r, r*.43]*rays)]), tone, width), x=x, y=y)


def spark(x, y, size=1):
    return turn(cut('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12Z', LIGHT, 0),
                x=x, y=y, scale=size)


def stone(x, y, tone, size=1, angle=0):
    jewel = cut('M0 -15 L10 -3 7 8 0 14 -7 8 -10 -3Z', tone, 2.7)
    jewel += cut('M-9 -3 L0 -13 0 -6 -4 1Z', LIGHT, 0)
    jewel += cut('M-6 8 L0 2 7 8 0 12Z', '#45306c', 0)
    return turn(jewel, angle, x, y, size)


def eye(x, y, radius=4.8):
    return lens(x, y, radius, radius*1.12, INK, 0) + lens(x-1, y-1.8, radius*.39, radius*.39, '#fff', 0)


def leaf(x, y, angle, size=1, colour='mint'):
    blade = cut('M0 0 Q-20 -19 0 -43 Q20 -15 0 0Z', colour, 3.1)
    blade += wire('M0 -3 Q-3 -16 1 -31', 2, '#14566a') + gleam('M-6 -20 L-4 -26', 2)
    return turn(blade, angle, x, y, size)


def plume(x, y, angle, size, colour):
    feather = cut('M0 0 Q-19 2 -12 -22 L-8 -17 Q-12 -30 2 -56 Q7 -31 14 -19 Q18 3 0 0Z', colour, 3)
    feather += cut('M0 -4 Q-5 -17 1 -39 Q3 -21 7 -13Z', GILT, 0)
    return turn(feather, angle, x, y, size)


def round_band(metal):
    # A receding inner lip keeps the finger hole legible at inventory scale.
    shank = cut('M-69 9 C-67 -71 68 -70 69 9 C72 111 -74 108 -69 9Z '
                'M-46 15 C-47 78 46 79 46 15 C46 -33 -46 -33 -46 15Z', metal, 5)
    shank += cut('M-47 15 C-49 -49 49 -49 47 15 C35 -22 -35 -22 -47 15Z', 'bronze' if metal != 'silver' else 'night', 2.4)
    shank += wire('M-62 -2 C-81 101 81 101 62 -2', 2.2, '#543052')
    shank += gleam('M-63 8 Q-65 28 -52 48 M-45 55 Q-35 64 -25 65 M41 57 L50 48', 4)
    return shank + spark(-46, 55, .9)


def faceted_band(metal, enamel):
    shank = cut('M-74 -15 L-40 -51 H40 L74 -15 V34 L37 78 H-37 L-74 34Z '
                'M-47 -1 V25 L-23 53 H23 L47 25 V-1 L24 -25 H-24Z', metal, 5)
    shank += both(cut('M50 26 L70 33 34 74 25 57Z', enamel, 2.6)
                  + gleam('M60 35 L39 59', 3.2))
    return shank + gleam('M-25 60 H8 M-65 19 V-9', 3.8)


def lantern_setting():
    shank = round_band('gold')
    bracket = cut('M28 -51 Q63 -40 84 -55 L76 -31 Q59 -18 37 -19Z', 'rose')
    bracket += wire('M72 -34 V-12', 6) + wire('M72 -34 V-12', 3, GILT)
    bracket += lens(72, 1, 13, 16, 'red') + gleam('M66 -6 L65 1')
    bracket += cut('M63 14 H81 L77 20 82 37 72 32 62 37 67 20Z', 'gold')
    return shank + both(bracket) + stone(0, 70, 'aqua', .87)


def kite_setting():
    shank = faceted_band('silver', 'blue')
    ribbon = cut('M46 -22 Q87 -25 88 -3 L78 43 69 28 56 36 66 1 46 -1Z', 'aqua')
    ribbon += gleam('M79 1 L75 17') + stone(65, -4, 'red', .94, 32)
    shank += both(ribbon)
    shank += cut('M0 62 L-29 49 -24 65 -29 80 0 70 29 80 24 65 29 49Z', 'pink')
    return shank + bead(0, 65, 9)


def orchid_setting():
    shank = round_band('rose')
    vine = cut('M20 -29 C105 -79 106 54 21 74 Q84 33 61 -11 Q54 -20 22 -10Z', 'green')
    vine += leaf(65, 22, 38, 1.03, 'mint') + leaf(59, 40, 73, .87, 'green')
    vine += bead(58, 46, 7, 'purple')
    return shank + both(vine) + both(leaf(0, 74, 68, .95, 'mint')) + stone(0, 70, 'berry')


def bamboo_setting():
    shank = faceted_band('green', 'lime')
    stalk = cut('M45 -19 Q55 3 45 29 L75 33 Q70 6 76 -21Z', 'green', 3.5)
    stalk += gleam('M54 -12 V18', 4)
    stalk += cut('M44 -15 H78 V-5 H44Z M43 21 L78 27 76 36 42 29Z', 'gold', 3)
    stalk += leaf(64, 24, 36, 1.04, 'lime') + leaf(62, 25, 80, .78)
    return shank + both(stalk) + stone(0, 65, 'gold', 1.25, 90)


def butterfly_setting():
    shank = round_band('silver')
    wing = cut('M44 -14 Q99 -31 93 9 L78 32 90 48 Q57 63 44 -14Z', 'night', 4)
    wing += cut('M54 -5 Q95 -21 82 5 L60 18Z', 'aqua', 2.4)
    wing += wire('M58 -2 L78 -7', 2.4) + bead(71, 34, 8, 'pink')
    wing += wire('M62 42 Q61 67 35 83', 4) + bead(35, 83, 6, 'blue')
    return shank + both(wing) + stone(0, 72, 'purple', .87)


def shutter_setting():
    shank = cut('M-69 -15 Q0 -76 69 -15 V43 Q65 80 0 84 Q-65 80 -69 43Z '
                'M-42 1 V37 Q-40 56 0 59 Q40 56 42 37 V1 Q0 -23 -42 1Z', 'gold', 5)
    pillar = cut('M45 -11 H70 V41 H45Z', 'mint') + gleam('M51 2 V31', 3.4)
    pillar += cut('M38 -10 H77 L70 1 H45Z M44 34 H70 L76 45 H38Z', 'shell', 3.2)
    pillar += bead(55, 54, 7, 'red')
    return shank + both(pillar) + cut('M-30 59 Q0 68 30 59 L21 77 H-21Z', 'mint') + bead(0, 71, 7)


def pool_setting():
    shank = cut('M0 -47 Q98 -59 73 27 Q56 75 0 91 Q-56 75 -73 27 Q-98 -59 0 -47Z '
                'M0 -21 Q-62 -23 -43 21 Q-29 50 0 57 Q29 50 43 21 Q62 -23 0 -21Z', 'mint', 5)
    pad = cut('M42 -7 Q86 -43 91 -1 L74 3 92 12 Q79 32 53 20Z', 'green')
    pad += wire('M60 5 L78 -13 M60 7 L74 16', 2.5, GILT) + bead(61, 6, 7, 'opal')
    pad += cut('M5 72 Q53 64 65 25 Q42 30 5 72Z', 'pink')
    return shank + both(pad) + stone(0, 72, 'opal', 1.35)


def pearl_setting():
    shank = round_band('silver')
    fin = cut('M48 -18 Q96 -33 81 6 Q92 26 68 34 Q68 49 50 47 L48 18Z', 'aqua')
    fin += wire('M56 11 L76 -9 M57 17 L74 17', 2.6, GILT)
    fin += bead(60, 6, 11, 'opal') + bead(54, 33, 8, 'opal')
    pearls = ''.join(bead(x, y, r, 'opal') for x, y, r in [(40, 56, 9), (22, 68, 10)])
    return shank + both(fin + pearls) + star(0, 72, 18, 'orange')


def compass_setting():
    shank = faceted_band('gold', 'night')
    point = cut('M45 7 L60 -15 96 7 60 27Z', 'red', 4)
    point += cut('M45 7 H96 L60 27Z', 'gold', 2.5) + bead(61, 6, 7, 'night')
    shank += both(point + wire('M34 47 L49 59 M42 40 L56 51', 2.5, GILT))
    return shank + stone(0, 72, 'blue', 1.52)


def moon_setting():
    shank = round_band('purple')
    shank += cut('M-41 -30 C-112 88 49 117 68 4 C69 95 -47 122 -77 43 Q-94 -3 -41 -30Z', 'gold', 4)
    shank += gleam('M-73 3 Q-81 33 -57 58', 4)
    shank += star(-66, 12, 15, 'opal', 4) + star(68, 25, 18, 'lemon') + bead(49, 52, 7, 'opal')
    return shank + bead(-11, 68, 12, 'opal')


def glow_setting():
    shank = round_band('night')
    stalk = wire('M57 37 Q78 22 79 -7', 9) + wire('M57 37 Q78 22 79 -7', 4, GILT)
    stalk += bead(79, -13, 13, 'lime') + spark(76, -17)
    stalk += leaf(52, 48, 64, .97, 'green') + bead(44, 51, 6, 'lime')
    return shank + both(stalk) + stone(0, 72, 'lime', 1.2, 90)


def qilin_setting():
    shank = faceted_band('gold', 'red')
    mane = cut('M42 -27 L87 -33 73 -8 93 -11 79 11 91 10 63 40 42 17Z', 'orange', 4)
    mane += cut('M52 -12 L75 -21 62 1 77 0 59 24 45 14Z', 'red', 2.5)
    mane += bead(55, 8, 10, 'mint') + gleam('M37 50 L48 39')
    return shank + both(mane) + bead(0, 68, 16, 'aqua') + spark(-6, 63)


def ring(shape, field, metal, gem, tilt, spread, size, offset, field_setting):
    if field:
        shank = field_setting()
    else:
        shank = round_band(metal)
        shank += both(turn(cut('M29 -27 Q51 -30 67 -18 L71 -4 60 15 Q43 15 30 2Z', metal)
                           + wire('M43 -20 L54 -8 52 9', 2)
                           + bead(58, -4, 7, gem), spread))
    return turn(shank + turn(shape, -tilt*.45, offset, -37, size), tilt)


def cable(d, metal, gauge):
    return wire(d, gauge+6) + wire(d, gauge, metal) + wire(d, 1.9, LIGHT)


def pendant(shape, field, metal, gem, tilt, size, hook):
    # Two strands of chain frame the fieldwork amulets. The lower strand
    # carries enamel stations on either side of the suspension loop.
    if field:
        half = cable('M0 -35 Q42 -34 81 -81', metal, 8)
        half += cable('M14 -31 Q64 -6 81 -81', metal, 5)
        half += bead(76, -66, 7, gem) + stone(54, -35, gem, 1.08, 43) + bead(31, -27, 5)
    else:
        half = cable('M0 -33 Q41 -45 69 -86', metal, 10)
        for x, y in [(33, -49), (51, -65), (66, -82)]:
            half += turn(lens(0, 0, 8, 5, metal, 2.5), 40, x, y)
        half += bead(20, -41, 6.5, gem)
    bail = cut('M-14 -44 Q0 -50 14 -44 L9 -9 -9 -9Z', metal)
    bail += gleam('M-8 -41 L-6 -31') + bead(0, -36, 7, gem)
    return both(half) + bail + turn(shape, tilt, 0, hook, size)


def lantern(field):
    s = ''
    if field:
        s += both(cut('M30 -24 Q70 -28 53 4 L45 19 39 6 Q55 -11 30 -10Z', 'gold')
                  + stone(49, 21, 'aqua', .8))
        s += both(wire('M16 19 Q33 22 32 44', 4) + bead(32, 43, 5, 'red'))
    s += cut('M-5 21 L-13 48 0 44 11 49 6 20Z', 'red')
    s += wire('M0 24 L-3 40', 2.2, GILT)
    s += cut('M-21 -34 C-55 -33 -59 20 -21 26 L21 26 C59 20 55 -33 21 -34Z', 'red', 4.5)
    s += both(wire('M-17 -32 Q-45 -4 -17 24 M-6 -32 Q-17 -4 -6 24', 2.6, '#8a1844'))
    s += both(gleam('M-34 -18 Q-39 -12 -38 -7', 3.4))
    s += cut('M-19 -31 L-24 -42 Q0 -49 24 -42 L19 -31Z M-18 22 H18 L16 31 H-16Z', 'gold')
    s += bead(0, 32, 5, 'aqua' if field else 'gold')
    if field:
        s += cut('M0 -27 L25 -3 0 19 -25 -3Z', 'night', 3)
    return s + star(0, -5, 19) + spark(-7, -12, .65)


def kingfisher(field):
    s = cut('M-14 13 L-56 49 -25 44 -30 52 4 29Z', 'blue')
    if field:
        s += cut('M-1 11 Q-12 -29 -61 -39 L-50 -21 -62 -23 Q-62 6 -10 22Z', 'aqua')
        s += wire('M-52 -24 L-24 -3 M-55 -13 L-30 2')
    s += cut('M16 -20 L64 -14 21 -4Z', 'gold')
    s += cut('M-21 -9 Q-26 -45 15 -40 Q31 -38 30 -13 Q38 32 8 37 Q-18 41 -32 15Z', 'aqua', 4)
    s += cut('M5 -7 Q15 -2 29 -10 Q38 34 6 37 Q-10 34 -16 26Z', 'orange', 2.8)
    s += cut('M-18 -21 Q8 -15 27 -25 L29 -13 Q12 -3 -17 -8Z', 'night', 2)
    s += cut('M6 -8 Q23 0 28 -10 Q27 10 13 11Z', 'shell', 1.9)
    s += bead(15, -17, 6, 'opal') + eye(16, -17, 4)
    s += cut('M6 0 Q-13 -21 -36 7 L-51 32 -34 27 -38 36 Q-3 32 6 0Z', 'blue')
    s += cut('M-2 0 Q-19 -10 -34 15 Q-15 17 -2 0Z', 'aqua', 2.3)
    s += gleam('M-12 -29 Q-4 -36 4 -34 M-9 4 L-19 8')
    if field:
        s += cut('M-19 -31 L-36 -47 -12 -41 -20 -54 9 -40Z', 'blue')
        s += stone(13, 42, 'aqua', .77)
    return s + spark(-3, -31, .65)


def kite(field):
    s = wire('M0 25 Q7 41 33 32 T59 42', 5)
    s += wire('M0 25 Q7 41 33 32 T59 42', 2, GILT)
    bow = cut('M0 0 L-12 -9 -13 9 0 3 13 9 12 -9Z', 'pink', 3) + bead(0, 0, 4)
    s += turn(bow, 21, 13, 34, .83) + turn(bow, -21, 43, 30, .88)
    if field:
        s += both(cut('M-35 -17 Q-45 9 -63 4 L-57 20 -65 27 Q-33 23 -30 -9Z', 'blue')
                  + gleam('M-47 14 L-55 17', 2) + bead(-59, 3, 5, 'aqua'))
    s += cut('M0 -51 L48 -14 0 34 -48 -14Z', 'gold', 4.5)
    s += cut('M0 -43 L40 -14 0 26 -40 -14Z', 'red', 2.3)
    s += cut('M0 -43 L40 -14 0 -14Z M0 -14 L0 26 -40 -14Z', 'aqua', 2.2)
    s += wire('M-34 -14 H34 M0 -39 V22', 2.8, GILT) + gleam('M-25 -20 L-12 -30')
    s += star(0, -14, 16, 'gold', 4) if field else bead(0, -14, 7, 'gold')
    return s + spark(14, -27, .75)


def koi(field):
    s = cut('M-35 27 Q-55 6 -45 -15 Q-64 -15 -55 15 Q-67 10 -66 -2 Q-74 42 -23 49 Q20 62 48 24 Q16 41 -35 27Z', 'aqua')
    if field:
        s += cut('M-47 -5 Q-58 -47 -15 -51 Q-36 -39 -29 -22 L-40 -29Z', 'blue')
        s += bead(-57, -30, 6, 'opal') + bead(-43, -45, 4, 'aqua')
    s += cut('M5 28 Q32 2 57 10 L44 25 58 29 Q33 46 5 36Z', 'red')
    s += cut('M-31 -3 Q-61 -1 -54 22 L-28 19Z', 'orange')
    s += cut('M18 -39 C47 -39 52 -7 27 -2 Q-16 4 17 31 Q19 39 6 41 C-58 42 -48 -36 18 -39Z', 'shell', 4.5)
    s += cut('M-8 -34 Q28 -51 37 -23 Q24 -10 -3 -15 Q-19 -17 -8 -34Z', 'red', 0)
    s += cut('M-35 -6 Q-23 -17 -11 -4 Q-5 2 -12 19 L-24 30 Q-38 17 -35 -6Z', 'orange', 0)
    s += wire('M0 -35 Q-10 -22 4 2 M-30 6 Q-24 9 -24 0 Q-16 3 -17 -5', 2.2, '#a33947')
    s += cut('M-1 0 Q17 -7 24 7 Q12 21 -1 12Z', 'red', 2.8)
    s += eye(23, -22) + wire('M32 -10 Q42 -5 48 -13', 2.4)
    s += gleam('M-25 -13 Q-17 -25 -8 -25 M-51 26 Q-47 33 -35 36')
    return s + (star(5, -25, 9) + stone(0, 51, 'blue', .75) if field else spark(7, -32))


def vanda(petals):
    s = cut('M0 8 C-27 -19 -23 -47 0 -49 C23 -47 27 -19 0 8Z', petals)
    s += both(cut('M1 4 Q-1 23 -18 33 C-45 47 -49 7 -19 -7Z', 'iris')
              + cut('M0 7 C-47 25 -62 0 -51 -22 C-41 -39 -12 -32 0 -4Z', petals)
              + cut('M-3 1 Q-22 -18 -39 -15 Q-27 -7 -30 0 Q-18 -3 -3 5Z', 'pink', 0)
              + gleam('M-46 -12 Q-43 -24 -32 -24')
              + bead(-24, 1, 3, 'gold'))
    s += cut('M0 39 Q-24 33 -13 10 C-39 -14 -4 -16 0 -5 C4 -16 39 -14 13 10 Q24 33 0 39Z', 'shell', 3.1)
    s += cut('M0 30 Q-9 25 -7 11 L-12 0 Q0 7 12 0 L7 11 Q9 25 0 30Z', 'lemon', 2.3)
    return s + bead(0, 3, 7, 'gold') + spark(-6, -34, .65)


def orchid(field):
    if field:
        spray = leaf(-14, 18, -43, 1.45, 'green') + leaf(23, 22, 80, 1.15, 'mint')
        spray += leaf(12, 11, 21, 1.54, 'green')
        spray += turn(vanda('berry'), 23, 39, -23, .64)
        spray += turn(vanda('iris'), 31, 39, 12, .46)
        return spray + turn(vanda('purple'), -18, -18, -2, .96) + stone(-7, 34, 'berry', .7)
    return both(leaf(0, 20, 112, 1.18)) + vanda('purple')


def windmill(field):
    s = cut('M-18 -14 L-35 43 H35 L18 -14Z', 'red')
    s += cut('M-22 -2 L-31 -13 0 -39 31 -13 22 -2Z', 'night')
    s += cut('M-40 38 Q0 33 40 38 L38 47 H-38Z', 'gold')
    s += cut('M-9 38 V26 Q0 12 9 26 V38Z', 'blue', 2.6)
    if field:
        s += both(cut('M27 31 Q54 21 60 34 Q49 53 34 42Z', 'mint')
                  + bead(46, 32, 6, 'lemon'))
        s += cut('M2 -33 L-3 -58 34 -51 16 -44 0 -44Z', 'red')
    sail = cut('M-3 1 L-19 -29 -4 -57 4 -54 4 1Z', 'shell')
    sail += wire('M-14 -33 L2 -29 M-10 -42 L2 -39 M-4 -54 L-4 -4', 2.3, '#ae4b3b')
    sail += gleam('M0 -49 V-35', 2)
    s += ''.join(turn(sail, 90*i+(23 if field else 45), 0, -10) for i in range(4))
    return s + bead(0, -10, 12) + bead(0, -10, 6, 'aqua' if field else 'red') + spark(-8, -17, .66)


def bamboo(field):
    cane = cut('M-10 35 Q-8 2 -10 -35 H10 Q6 -2 10 35Z', 'green')
    for y in (-34, -4, 25):
        cane += turn(cut('M-12 -4 Q0 0 12 -4 L10 4 Q0 7 -10 4Z', 'gold', 2.5), y=y)
    cane += gleam('M-4 -26 V-12 M-4 5 V17')
    s = turn(cane, -28, -11, 2, .9)
    if field:
        s += turn(cane, 47, 3, 8, .92)
        s += leaf(-14, -12, -55, 1.3, 'lime') + leaf(0, 19, 111, 1.46, 'mint')
    s += turn(cane, 12, 6, -4, 1.13)
    s += leaf(12, -15, 54, 1.22) + leaf(15, -11, 95, 1, 'lime')
    s += leaf(-17, 2, -84, 1) + leaf(-14, 3, -125, 1.02, 'green')
    s += cut('M-17 22 Q-6 10 13 12 L13 22 -13 32Z', 'rose')
    return s + (stone(1, 22, 'pink', .87, 12) if field else bead(0, 21, 7, 'gold')) + spark(17, -38)


def ferry(field):
    s = cut('M-15 -29 V-42 H6 V-26Z', 'red')
    if field:
        s += cut('M9 -24 V-52 L41 -45 30 -41 40 -35 9 -39Z', 'orange')
        s += cut('M-26 -19 L-31 -35 -58 -27 -43 -24 -50 -19 -30 -24Z', 'aqua')
    s += cut('M-45 11 L-33 -25 H27 L44 11Z', 'opal')
    s += cut('M-39 -22 L-32 -32 H26 L36 -22Z', 'red')
    for x in (-26, -9, 8, 25):
        s += turn(cut('M-6 2 V-11 H6 V2Z', 'blue', 2.4) + gleam('M-3 -5 L0 -8', 1.9), x=x, y=-4)
    s += cut('M-59 4 Q-2 14 57 -2 L38 32 -35 32Z', 'blue', 4.4)
    s += wire('M-47 12 Q-3 22 44 7', 3.7, GILT)
    s += bead(22, 14, 11, 'red') + lens(22, 14, 5, 5, 'shell', 2.1)
    s += cut('M-59 24 Q-37 39 -23 25 Q-4 38 11 25 Q29 36 52 19 Q49 51 19 42 Q0 54 -16 43 Q-46 51 -59 24Z', 'aqua')
    s += gleam('M-34 36 Q-27 38 -22 34 M-2 40 L8 35 M30 38 L41 33')
    return s + (star(-24, 18, 10) + bead(0, 50, 6, 'blue') if field else spark(-26, -26))


def butterfly(field):
    s = both(wire('M0 0 Q0 -26 14 -35', 3.7) + bead(14, -35, 4.5))
    if field:
        s += both(cut('M27 -15 Q65 -26 68 -9 L54 0 62 5 Q60 24 38 18 L22 0Z', 'gold')
                  + stone(58, -6, 'blue', .65, 72))
    s += both(cut('M7 -2 Q46 -11 40 20 Q38 29 25 31 L32 46 Q12 40 7 21Z', 'purple')
              + bead(26, 16, 8, 'pink') + wire('M12 8 L19 24', 2.2, GILT)
              + cut('M5 12 Q0 -21 43 -40 Q61 -46 54 -17 Q47 18 5 12Z', 'night', 4.3)
              + cut('M9 1 Q19 -26 45 -32 Q34 -11 9 1Z', 'aqua', 1.9)
              + cut('M14 5 Q33 -7 48 -11 Q43 9 14 5Z', 'purple', 1.9)
              + bead(47, -20, 3.4) + gleam('M22 -15 L31 -23', 2))
    s += lens(0, 6, 7, 23, 'gold') + bead(0, -11, 7, 'gold')
    return s + (stone(0, 8, 'berry', .83) + spark(39, -28) if field else spark(-42, -24))


def pineapple(field):
    s = ''
    if field:
        s += both(leaf(21, 32, 55, .94, 'green') + leaf(25, 35, 98, .75)
                  + bead(48, 24, 5, 'pink'))
    s += leaf(0, -9, 0, 1.15, 'green')
    s += both(leaf(2, -12, 38, 1.04) + leaf(2, -11, 69, .97, 'green'))
    s += leaf(0, -10, 2, .76, 'lime')
    s += cut('M0 -21 C38 -31 52 46 1 49 C-50 49 -40 -30 0 -21Z', 'lemon', 4.4)
    s += both(wire('M-31 7 L10 46 M-27 -8 L23 39 M-15 -18 L32 23 M2 -21 L30 5 M-31 27 L-10 46', 2.3, '#a14b27'))
    for x, y in [(-17, -3), (-5, 8), (-17, 19), (5, -3), (-5, 30), (6, 18), (18, 7)]:
        s += turn(cut('M-4 0 L0 -4 4 0 0 1Z', LIGHT, 0), x=x, y=y)
    s += gleam('M-25 10 L-21 -1', 3.5) + spark(-21, 4)
    return s + (star(2, -18, 11, 'rose') + stone(0, 52, 'green', .83) if field else '')


def shophouse(field):
    if field:
        # Open louvres flank the arched fanlight of a Peranakan window.
        s = cut('M-40 34 V-14 A40 40 0 0 1 40 -14 V34Z', 'shell', 4.2)
        s += cut('M-30 -12 A30 30 0 0 1 30 -12Z', 'aqua', 3.3)
        s += wire('M0 -11 V-41 M-20 -32 L0 -11 20 -32', 3.2, GILT)
        s += cut('M-28 -6 H28 V29 H-28Z', 'night', 3)
        s += wire('M0 -6 V29 M-28 10 H28', 3, GILT)
        shutter = cut('M28 -11 L63 -22 59 33 28 29Z', 'red', 4)
        for y in (-6, 5, 16):
            shutter += wire(f'M35 {y} l20 -3', 4.2, GILT)
        s += both(shutter) + cut('M-51 28 H51 L43 40 H-43Z', 'mint')
        return s + bead(0, -11, 9, 'gold') + spark(-19, -33)
    s = cut('M-38 -25 H38 V39 H-38Z', 'mint', 4.2)
    s += cut('M-49 -25 L-33 -42 H33 L49 -25 Q43 -16 33 -23 Q24 -14 14 -23 Q2 -15 -10 -23 Q-23 -14 -33 -23 Q-44 -16 -49 -25Z', 'red')
    s += both(wire('M12 -38 L15 -27 M27 -38 L33 -27', 2.4, GILT)) + gleam('M-32 -37 H-14')
    for x in (-22, 0, 22):
        s += turn(cut('M-7 1 V-10 Q0 -19 7 -10 V1Z', 'night', 2.3)
                  + wire('M0 -10 V0', 2.1, '#91ebea'), x=x, y=0)
    s += cut('M-42 2 H42 V10 H-42Z M-43 35 H43 V42 H-43Z', 'shell', 2.7)
    s += cut('M-14 35 V23 Q0 6 14 23 V35Z', 'night', 2.7)
    s += both(cut('M20 32 V15 H31 V32Z', 'lemon', 2) + wire('M21 22 H30', 2))
    return s + wire('M0 20 V34', 2.1, GILT) + spark(-32, -34)


def hornbill(field):
    s = cut('M-13 -30 Q-46 -28 -44 2 L-56 27 -43 24 -49 38 -12 46 Q20 39 9 -15Z', 'ink', 4.1)
    if field:
        s += cut('M-26 -25 L-56 -37 -52 -25 -65 -25 -42 -6Z', 'night')
        s += both(leaf(0, 41, 80, 1.15, 'mint'))
    s += cut('M-39 14 Q-12 24 7 -9 Q12 3 9 22 Q-7 45 -38 27Z', 'opal', 2.6)
    s += cut('M-5 -20 Q63 -26 58 25 Q38 6 -3 9 Q-15 -9 -5 -20Z', 'lemon', 4.1)
    s += cut('M13 -17 Q52 -14 58 24 L39 12 Q42 -4 13 -17Z', 'orange', 2.1)
    s += wire('M-2 0 Q31 -7 50 14', 2.6)
    s += cut('M-17 -20 Q-10 -45 14 -40 L24 -47 Q46 -31 33 -17 L7 -21Z', 'orange')
    s += cut('M7 -39 L24 -46 Q38 -35 36 -27 Q19 -27 7 -39Z', 'red', 2)
    s += bead(-22, -7, 10, 'aqua') + eye(-21, -7, 6)
    s += gleam('M-3 -30 L7 -35 M7 -13 L24 -11')
    return s + (stone(-13, 43, 'red', .86) + bead(-37, 10, 4) if field else spark(-28, -20))


def lotus(field):
    if field:
        # Seen from above, open petals form a rosette around a water pearl.
        s = both(leaf(14, 5, 64, 1.24, 'mint') + leaf(22, 4, 106, 1.07, 'green'))
        outer = cut('M0 0 Q-32 -33 0 -55 Q32 -33 0 0Z', 'berry', 3.4)
        inner = cut('M0 2 Q-25 -22 0 -44 Q25 -22 0 2Z', 'pink', 3.2)
        inner += gleam('M-6 -22 Q-8 -28 -2 -34', 2.6)
        for i in range(6):
            s += turn(outer, i*60, 0, -5)
        for i in range(6):
            s += turn(inner, i*60+30, 0, -5)
        return s + bead(0, -5, 20) + bead(0, -5, 15, 'opal') + spark(-7, -13)
    s = both(cut('M-2 20 Q31 1 52 19 Q44 41 5 35 L12 26Z', 'mint') + gleam('M34 21 L42 19'))
    petal = cut('M0 0 Q-30 -23 0 -63 Q30 -23 0 0Z', 'pink')
    petal += cut('M0 -8 Q-10 -31 1 -47 Q0 -28 8 -20Z', 'berry', 0)
    petal += gleam('M-10 -33 Q-9 -41 -4 -48', 2.8)
    s += both(turn(petal, 33, 1, 20, 1.02))
    s += turn(petal, 0, 0, 15)
    s += both(turn(petal, 64, 2, 24, .89))
    s += both(cut('M0 23 Q32 -5 47 5 Q34 32 0 26Z', 'shell', 2.8))
    return s + bead(0, 18, 11, 'gold') + spark(-6, 12, .81)


def thunder(field):
    s = ''
    if field:
        s += both(cut('M26 3 L49 9 40 21 52 18 32 44 33 29 23 32Z', 'lemon'))
        s += both(bead(57, -18, 6, 'aqua'))
    s += cut('M-41 11 Q-65 -6 -43 -21 Q-40 -37 -21 -34 C-10 -58 24 -46 24 -30 Q42 -34 47 -14 Q65 -3 45 12Z', 'night', 4)
    s += cut('M-51 1 Q-49 -14 -34 -15 Q-28 -30 -13 -21 Q0 -39 20 -20 Q40 -23 48 0 Q46 19 23 13 Q7 22 -8 12 Q-22 19 -29 13 Q-50 16 -51 1Z', 'iris', 3)
    s += gleam('M-40 -5 L-31 -10 M-8 -37 Q2 -43 12 -36 M30 -13 L37 -8')
    s += cut('M0 -19 H27 L9 6 H25 L-18 55 -7 21 -27 22Z', 'lemon', 4.4)
    s += cut('M3 -14 H17 L-6 13 -16 15Z', LIGHT, 0)
    s += spark(-6, 4, .78)
    return s + (star(-24, -24, 11, 'aqua', 4) if field else stone(-41, 24, 'blue', .6, 14))


def seashell(field):
    s = both(cut('M-2 20 Q35 3 43 27 L31 39 10 33Z', 'rose'))
    if field:
        s += both(cut('M34 17 Q53 -23 68 2 Q69 22 47 25 L32 35Z', 'aqua')
                  + bead(56, 9, 6, 'opal') + bead(48, 24, 5, 'mint'))
    s += cut('M0 37 C-27 30 -58 8 -54 -13 Q-52 -23 -43 -23 Q-41 -36 -27 -36 Q-18 -49 -7 -43 Q0 -52 9 -43 Q23 -47 29 -35 Q42 -35 45 -22 Q62 -18 50 4 Q31 28 0 37Z', 'pink', 4.3)
    s += both(wire('M9 -42 Q8 -9 2 20 M28 -35 Q23 -9 7 21 M44 -22 Q32 5 11 22', 2.3, '#a43566')
              + gleam('M16 -33 L14 -23 M32 -25 L28 -16 M45 -13 L41 -6', 3.2))
    s += cut('M-33 14 Q0 27 33 14 Q25 42 0 38 Q-26 42 -33 14Z', 'gold', 3)
    s += bead(0, 13, 19, 'opal') + spark(-8, 4)
    return s + (star(25, 21, 12, 'orange') if field else '')


def otter(field):
    s = cut('M3 25 C26 46 52 28 53 5 Q66 19 53 38 Q32 60 0 43Z', 'bronze')
    if field:
        s += cut('M39 18 Q22 0 39 -22 Q56 -6 46 6 L56 1 Q55 22 39 18Z', 'mint')
        s += bead(47, -31, 6, 'aqua') + bead(60, -19, 4, 'opal')
    s += lens(0, 20, 34, 29, 'bronze', 4) + lens(0, 22, 24, 23, 'shell', 2.3)
    s += both(bead(31, -32, 11, 'bronze') + lens(31, -31, 6, 6, 'pink', 2))
    s += cut('M-42 -12 Q-42 -47 0 -46 Q42 -47 42 -12 Q42 16 0 14 Q-42 16 -42 -12Z', 'bronze', 4.3)
    s += both(eye(19, -17, 5.4) + lens(28, -7, 7, 4, 'pink', 0))
    s += cut('M0 -9 C-23 -19 -30 12 0 12 C30 12 23 -19 0 -9Z', 'shell', 2)
    s += cut('M-6 -10 Q0 -14 6 -10 Q0 3 -6 -10Z', INK, 1.8)
    s += both(wire('M0 -5 Q3 3 9 -2 M25 -2 L42 -4 M25 1 L39 6', 2))
    s += bead(0, 29, 18, 'opal') + both(turn(lens(0, 0, 13, 8, 'bronze'), -36, 22, 24))
    s += gleam('M-22 -31 Q-17 -37 -7 -38') + spark(-6, 22)
    return s + (star(-30, -30, 11, 'gold') if field else '')


def compass(field):
    s = ''
    if field:
        s += both(cut('M22 -17 L65 -27 58 -8 63 -7 50 3 54 8 35 19Z', 'gold')
                  + wire('M40 -5 L55 -12 M40 4 L50 0', 2.3)
                  + bead(46, -10, 5, 'red'))
    s += star(0, 0, 56, 'rose' if field else 'gold', 8, 3.8)
    s += lens(0, 0, 44, 44, 'gold', 4) + lens(0, 0, 35, 35, 'night', 3)
    for i in range(16):
        s += turn(wire('M0 -32 V-25' if i % 4 == 0 else 'M0 -31 V-28', 2, GILT), i*22.5)
    s += star(0, 0, 25, 'blue', 4, 2)
    s += turn(cut('M-11 0 L0 -39 11 0Z', 'red', 2.8)
              + cut('M-11 0 L0 39 11 0Z', 'opal', 2.8)
              + gleam('M-5 -6 L0 -26', 2), -35 if field else 32)
    return s + bead(0, 0, 8) + spark(-31, -25, .96)


def fox(field):
    s = ''
    if field:
        s += both(cut('M5 44 Q52 50 59 -3 Q29 3 33 21Z', 'orange')
                  + cut('M59 -3 Q58 10 50 21 L45 13 36 15 Q43 0 59 -3Z', 'shell', 2.5))
    s += both(cut('M10 -26 L45 -47 Q52 -22 39 2Z', 'orange')
              + cut('M24 -18 L40 -37 37 -9Z', 'berry', 2.1))
    s += cut('M-40 -2 Q-34 -31 0 -32 Q34 -31 40 -2 L51 9 41 11 46 19 Q26 22 9 37 Q0 44 -9 37 Q-26 22 -46 19 L-41 11 -51 9Z', 'orange', 4.3)
    s += both(cut('M0 36 Q-19 24 -43 17 L-37 10 -44 8 Q-20 -4 0 24Z', 'shell', 0)
              + eye(19, 0, 5) + wire('M22 -1 L26 -5', 2.3))
    s += cut('M-8 23 Q0 18 8 23 Q0 38 -8 23Z', INK, 2.3)
    s += gleam('M-19 -20 L-10 -24')
    return s + (stone(0, -15, 'aqua', .93) + bead(0, 43, 7) if field else star(0, -17, 8, 'gold', 4))


def rabbit(field):
    s = cut('M26 -45 C-9 -24 2 25 52 19 C31 62 -42 54 -49 5 C-56 -40 -7 -66 26 -45Z', 'gold', 4)
    s += gleam('M-40 -11 Q-32 -32 -14 -37 M-33 18 L-27 25', 4)
    if field:
        s += turn(cut('M-57 15 Q-10 28 34 -54 Q28 14 -57 15Z', 'purple'), 12)
        s += star(47, -12, 13, 'lemon') + star(-48, 1, 11, 'pink', 4)
    ear = lens(0, 0, 9, 24, 'opal', 3.4) + lens(0, -1, 4.5, 17, 'pink', 0)
    s += turn(ear, -19, 0, -23) + turn(ear, 22 if field else 11, 21, -24)
    s += bead(-19, 16, 12, 'opal') + lens(2, 17, 24, 19, 'opal', 3.6)
    s += cut('M-15 1 Q-16 -18 9 -18 Q36 -18 36 2 Q37 19 10 18 Q-15 19 -15 1Z', 'opal')
    s += eye(2, -1, 4) + eye(23, -1, 4)
    s += cut('M8 4 H16 L12 9Z', 'pink', 1.8) + wire('M12 8 Q9 12 6 9 M12 8 Q15 12 18 9', 1.8)
    s += lens(14, 27, 10, 6, 'shell', 2.4) + spark(-36, -20)
    return s + (stone(-15, 32, 'purple', .7) if field else star(-26, -4, 8, 'lemon', 4))


def sunbird(field):
    s = cut('M-11 0 Q-18 32 -49 48 L-26 44 -30 55 Q0 45 6 10Z', 'purple')
    if field:
        s += plume(-16, 10, -66, 1.12, 'aqua') + plume(-7, 3, -35, 1.01, 'pink')
    s += cut('M22 -24 Q59 -33 62 2 Q52 -18 24 -14Z', 'gold', 3.2)
    s += cut('M-15 -8 Q-8 -47 19 -41 Q38 -35 30 -9 Q27 38 -17 26 Q-34 16 -15 -8Z', 'lemon', 4.3)
    s += cut('M-14 -11 Q-7 -47 19 -41 Q37 -35 30 -12 L17 -7 Q15 1 8 4Z', 'purple', 2.6)
    s += cut('M16 -11 Q8 -3 -12 -8 Q-4 10 16 10 L25 -3Z', 'aqua', 2.1)
    s += eye(20, -24, 5.2)
    s += cut('M2 1 Q-6 -25 -52 -40 L-44 -23 -54 -26 -42 -6 -51 -9 Q-32 25 2 1Z', 'purple')
    s += cut('M-7 -1 Q-21 -20 -42 -28 Q-30 -8 -7 -1Z', 'iris', 2)
    s += wire('M-34 -10 L-19 -1 M-33 0 L-19 5', 2.1, GILT)
    s += gleam('M5 -31 Q10 -37 17 -35') + spark(-31, -19, .7)
    return s + (star(15, 15, 10, 'rose') + bead(-19, 38, 6, 'pink') if field else '')


def firefly(field):
    s = both(wire('M4 -18 Q7 -38 21 -41', 3.8) + bead(22, -41, 5, 'lime'))
    if field:
        s += both(cut('M8 12 Q46 -1 58 26 L44 26 51 35 Q17 42 8 12Z', 'green')
                  + wire('M19 19 L39 27', 2, GILT))
        s += both(star(53, -20, 12, 'gold', 4))
    s += lens(0, 7, 22, 34, 'gold', 4)
    s += cut('M-16 10 Q0 4 16 10 L19 27 0 48 -19 27Z', 'lime', 3.1)
    s += cut('M-15 25 L-3 13 0 39Z M1 14 L16 25 9 25Z', LIGHT, 0)
    s += both(cut('M5 -8 Q24 -38 47 -18 Q68 2 25 20 Q9 24 5 -8Z', 'aqua')
              + wire('M12 -4 Q27 -7 44 -13 M23 -6 L37 6', 2.1, '#14558a')
              + gleam('M27 -16 Q36 -20 41 -16'))
    s += lens(0, -15, 17, 14, 'night', 3.8) + both(bead(7, -16, 4, 'opal'))
    return s + wire('M-11 1 Q0 6 11 1', 3) + spark(-9, 24, 1.1)


def phoenix(field):
    s = both(plume(4, 11, 50, 1.17, 'red') + plume(4, 14, 73, 1, 'orange'))
    if field:
        s += both(plume(17, -10, 20, .91, 'orange') + plume(20, 8, 100, .95, 'pink'))
    s += both(cut('M5 -1 Q39 -13 56 -45 Q65 2 19 14Z', 'red')
              + cut('M10 6 Q32 -11 50 -23 Q44 -2 10 6Z', 'lemon', 2.1)
              + gleam('M41 -16 L29 -6'))
    s += both(plume(2, 10, 139, .88, 'orange'))
    s += cut('M0 57 C-23 42 -20 22 -11 15 Q-9 35 6 25 Q21 10 8 0 Q38 22 0 57Z', 'red')
    s += cut('M-2 46 Q-10 40 -10 30 Q1 36 9 26Z', 'lemon', 0)
    s += cut('M12 -29 L30 -19 10 -13Z', 'gold')
    s += cut('M-11 -19 L-28 -45 -10 -39 -7 -54 9 -35 Q25 -32 13 -14 Q3 -4 15 12 Q1 35 -14 21 Q-28 6 -11 -19Z', 'orange', 3.8)
    s += cut('M-9 -1 Q-7 7 9 13 Q-2 24 -10 13Z', 'lemon', 1.8)
    s += eye(8, -25, 4.3) + gleam('M-12 -30 L-8 -24')
    return s + (stone(-3, 12, 'aqua', .81) + spark(34, -12) if field else spark(-9, 8))


def qilin(field):
    s = both(cut('M-6 -12 L-31 -42 -22 -43 -23 -59 -10 -44 -13 -37 1 -23Z', 'gold')
             + cut('M-14 -10 Q-38 -38 -51 -28 Q-45 -7 -26 0Z', 'mint')
             + wire('M-28 -13 L-41 -22', 2, GILT))
    if field:
        s += both(cut('M22 -8 Q40 -10 60 -33 L59 -9 49 -3 65 -5 Q62 25 30 19Z', 'green')
                  + wire('M44 7 L54 4', 2.8, GILT))
        s += plume(0, -17, 6, .89, 'orange')
    s += both(cut('M-10 3 Q-44 -13 -53 12 L-39 8 -49 26 Q-26 30 -21 36Z', 'orange')
              + wire('M-38 20 L-29 12', 2.4, GILT))
    s += cut('M0 -29 Q37 -31 32 1 L20 25 H-20 L-32 1 Q-37 -31 0 -29Z', 'mint', 4.1)
    s += both(cut('M9 -12 Q11 -23 27 -17 Q25 -9 9 -12Z', 'gold', 2.2)
              + eye(17, 0, 5.6) + bead(26, 7, 3.6, 'gold'))
    s += cut('M0 11 C28 2 37 36 0 35 C-37 36 -28 2 0 11Z', 'shell', 3.3)
    s += both(lens(10, 20, 3, 3.5, INK, 0) + wire('M1 28 Q9 31 16 26', 1.9))
    s += stone(0, -15, 'red' if field else 'lemon', .88)
    return s + spark(-17, -36) + (stone(0, 40, 'aqua', .74) if field else '')


def eclipse(field):
    s = ''
    if field:
        s += turn(star(0, 0, 64, 'rose', 8, 3.2), 22.5)
        s += both(bead(58, 23, 6, 'purple'))
    s += star(0, 0, 58, 'gold', 8, 3.3)
    s += lens(0, 0, 42, 42, 'lemon', 4) + lens(-5, -4, 34, 34, 'night', 3)
    s += wire('M-34 3 Q-34 -25 -10 -32', 2.6, '#8d94eb')
    s += gleam('M35 -7 Q38 23 9 34', 4.4)
    s += turn(star(0, 0, 13, 'opal', 4, 1.5), 12, -9, -13)
    s += star(9, 10, 7, 'gold', 4, 1.3) + bead(-19, 9, 3.1, 'opal')
    s += spark(27, 22, 1.53)
    if field:
        s += cut('M-58 9 Q-3 44 59 -17 Q39 24 -12 33 Q-48 36 -58 9Z', 'purple', 3.2)
        s += gleam('M-32 27 L-15 27')
        s += stone(0, 55, 'aqua', .94)
    return s


# Each setting has its own angle, scale and seat to follow the centrepiece.
# Rings also specify the shoulder rotation, horizontal offset and field setting.
RINGS = {
    lantern: ('gold', 'red', -13, -6, 1.04, -2, lantern_setting),
    kite: ('silver', 'aqua', 20, 7, 1.09, -7, kite_setting),
    orchid: ('rose', 'purple', -11, 4, 1.14, -2, orchid_setting),
    bamboo: ('gold', 'green', 15, -3, 1.13, 2, bamboo_setting),
    butterfly: ('silver', 'blue', -19, 5, 1.15, -3, butterfly_setting),
    shophouse: ('gold', 'mint', 9, -7, 1.08, 0, shutter_setting),
    lotus: ('rose', 'mint', -7, 4, 1.13, -2, pool_setting),
    seashell: ('silver', 'pink', 13, 0, 1.06, 2, pearl_setting),
    compass: ('gold', 'blue', -18, 8, 1, 0, compass_setting),
    rabbit: ('gold', 'purple', 16, -7, 1.05, 3, moon_setting),
    firefly: ('silver', 'lime', -16, 3, 1.09, 0, glow_setting),
    qilin: ('gold', 'aqua', 9, -4, 1.07, -2, qilin_setting),
}
AMULETS = {
    kingfisher: ('gold', 'blue', 6, 1.26, 15),
    koi: ('silver', 'red', -9, 1.25, 13),
    windmill: ('gold', 'red', -4, 1.28, 19),
    ferry: ('silver', 'blue', -5, 1.32, 18),
    pineapple: ('gold', 'green', 9, 1.34, 16),
    hornbill: ('gold', 'aqua', -5, 1.26, 15),
    thunder: ('silver', 'purple', 4, 1.36, 13),
    otter: ('rose', 'aqua', -6, 1.34, 17),
    fox: ('gold', 'red', 5, 1.39, 15),
    sunbird: ('rose', 'purple', 7, 1.25, 13),
    phoenix: ('gold', 'orange', -4, 1.32, 12),
    eclipse: ('gold', 'purple', 0, 1.27, 16),
}


def sticker(drawing, name):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" '
           f'viewBox="-125 -125 250 250" stroke-linejoin="round" stroke-linecap="round">'
           f'<defs>{SWATCHES}</defs>{drawing}</svg>')
    item_icon(svg).save(ICONS / f'item-{name}.webp', lossless=True, method=6)


if __name__ == '__main__':
    for settings, mount, slot in [(RINGS, ring, 'ring'), (AMULETS, pendant, 'amulet')]:
        for motif, mounting in settings.items():
            item = f'lantern_{motif.__name__}_{slot}'
            for fieldwork in (False, True):
                drawing = mount(motif(fieldwork), fieldwork, *mounting)
                sticker(drawing, f'fieldwork_{item}_kit' if fieldwork else item)
