"""Draw the Monsoon Trails equipment illustrations.

Run with Python 3, CairoSVG, Pillow and Node.js. No source bitmaps are used.
Coordinates are on a 200-unit square, with room for loose canvas details.
Each hunt has its own enamel, lining, stones and engraved seal.
"""
from argparse import ArgumentParser
from collections import Counter
from io import BytesIO
import json
from math import cos, sin, pi
from pathlib import Path
import subprocess

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
INK = '#241c3a'
HONEY = '#ffe59a'
GLINT = '#fff7d2'
SHADE = '#151735'


def colour(name):
    if name in ('none', 'transparent') or name[0] == '#':
        return name
    return f'url(#{name})'


def path(d, fill='shell', stroke=INK, width=4.6, alpha=1):
    return (f'<path d="{d}" fill="{colour(fill)}" stroke="{colour(stroke)}" '
            f'stroke-width="{width}" opacity="{alpha}"/>')


def line(d, stroke=INK, width=3, alpha=1):
    return path(d, 'none', stroke, width, alpha)


def oval(x, y, rx, ry, fill, stroke=INK, width=3.5, alpha=1):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{colour(fill)}" '
            f'stroke="{colour(stroke)}" stroke-width="{width}" opacity="{alpha}"/>')


def group(svg, x=0, y=0, angle=0, scale=1, mirror=False):
    sx = -scale if mirror else scale
    return f'<g transform="translate({x},{y}) rotate({angle}) scale({sx},{scale})">{svg}</g>'


def pair(svg):
    return svg + group(svg, x=200, mirror=True)


def polygons(points, *args):
    return path('M'+'L'.join(f'{x:.2f} {y:.2f}' for x, y in points)+'Z', *args)


def shine(d, width=4):
    return line(d, GLINT, width, .84)


def stud(x, y, r=5, stone='gold'):
    return oval(x, y, r, r, stone, INK, .48*r) + oval(x-r*.28, y-r*.36, .42*r, .32*r, GLINT, 'none')


def flare(x, y, scale=1):
    return group(path('M0 -12 Q1 -2 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -2 0 -12', GLINT, 'none'), x, y, scale=scale)


def cable(x1, y1, x2, y2, bow, n, r=4.6):
    return ''.join(stud(x1+(x2-x1)*i/n, y1+(y2-y1)*i/n+sin(pi*i/n)*bow, r) for i in range(1, n))


def blend(hexcode, end, amount):
    return '#' + ''.join('%02x' % round((1-amount)*int(hexcode[i:i+2], 16)+amount*int(end[i:i+2], 16))
                         for i in (0, 2, 4))


def gradient(name, values, axis='x1="0" x2=".37" y1="0" y2="1"'):
    stops = ''.join(f'<stop offset="{pos}%" stop-color="{value}"/>' for pos, value in values)
    return f'<linearGradient id="{name}" {axis}>{stops}</linearGradient>'


def paints(first, second, accent, trim):
    silk = lambda c: [(0, blend(c, '171132', .2)), (15, blend(c, 'fff5c9', .47)),
                      (34, '#'+c), (67, blend(c, '35173f', .23)), (91, blend(c, '112042', .63)),
                      (100, blend(c, 'ba608a', .23))]
    silver = [(0, '#59759b'), (16, '#cef7ff'), (30, '#8ab9dd'), (41, '#f3faff'),
              (52, '#a9b9d5'), (75, '#51638c'), (95, '#adbfe7'), (100, '#506687')]
    gold = [(0, '#ad4820'), (16, '#ffca55'), (29, '#fff296'), (35, '#fffbd3'), (46, '#ffc246'),
            (63, '#ef8820'), (77, '#ad451d'), (95, '#ffdc68'), (100, '#ce6119')]
    bronze = [(0, '#a83525'), (21, '#ffaf83'), (38, '#ffdcaf'), (56, '#de6342'),
              (75, '#8a3735'), (91, '#ffd4a1'), (100, '#ad4831')]
    return ('<defs>' + gradient('shell', silk(first)) + gradient('lining', silk(second), 'x1="0" x2=".72" y1="0" y2="1"')
            + gradient('jewel', silk(accent), 'x1=".17" x2=".49" y1="0" y2="1"')
            + gradient('gold', [gold, silver, bronze][trim], 'x1="0" x2=".21" y1="0" y2="1"')
            + gradient('edge', silver if trim == 0 else gold)
            + gradient('dark', [(0, '#3f3a65'), (40, '#191d3c'), (100, '#393152')])
            + '</defs>')


def crystal(x, y, rx, ry, paint='jewel'):
    # A cut cabochon with a split facet below the table.
    p = [(x, y-ry), (x+rx, y-.21*ry), (x+.69*rx, y+.54*ry),
         (x, y+ry), (x-.75*rx, y+.57*ry), (x-rx, y-.22*ry)]
    return (polygons(p, paint, INK, 2.9)
            + polygons([p[0], (x+.2*rx, y-.3*ry), (x-.46*rx, y+.05*ry), p[5]], GLINT, 'none', 0, .6)
            + polygons([p[1], (x+.16*rx, y+.28*ry), p[3], p[2]], INK, 'none', 0, .35)
            + polygons([p[4], (x+.16*rx, y+.28*ry), p[3]], HONEY, 'none', 0, .49)
            + oval(x-.19*rx, y-.39*ry, rx*.19, ry*.135, '#ffffed', 'none'))


def flourish(t):
    # Left-hand cut of a paired crest. The tip starts at the centrepiece.
    cuts = [
        ('M0 0 Q-20 -4 -39 -24 Q-42 -5 -25 3 L-35 3 Q-26 18 -7 11 Z',
         'M-31 -10 Q-22 3 -9 3'),
        ('M0 0 Q-46 1 -30 -33 Q-60 -16 -40 6 Q-29 18 -10 12Z',
         'M-37 -21 Q-48 1 -16 5'),
        ('M0 7 L-24 -21 L-28 -10 L-47 -20 L-38 5 L-18 14 Z',
         'M-35 -8 L-24 4 L-11 7'),
        ('M0 -2 Q-15 -34 -50 -11 Q-48 14 -9 13 Z',
         'M-41 -6 Q-28 7 -9 3 M-30 2 L-30 -5'),
        ('M0 -2 L-16 -19 L-36 -23 L-30 -12 L-48 -17 L-42 4 L-16 9 Z',
         'M-39 -8 L-32 0 L-12 3'),
        ('M0 2 C-12 -15 -34 -37 -44 -28 C-55 -20 -46 -2 -29 -1 Q-54 9 -35 18 Q-23 26 0 6 Z',
         'M-38 -19 Q-21 -11 -12 3 M-31 10 L-16 5'),
        ('M0 0 Q-6 -16 -16 -28 L-20 -13 Q-30 -18 -44 -15 L-30 1 L-41 7 Q-19 19 -7 11 Z',
         'M-30 -7 L-11 5'),
    ]
    d, veins = cuts[t % len(cuts)]
    return path(d, 'gold', INK, 3.6) + line(veins, INK, 2.5, .62) + shine(veins, 1.3)


def wings(x, y, t, size=1, angle=0):
    half = flourish(t)
    return group(half, x, y, angle, size) + group(half, x, y, -angle, size, True)


def crest(t, x, y, size=1, angle=0):
    # Distinct sockets sit behind each boss's engraving.
    k = t % 5
    if k == 0:
        body = oval(0, 0, 28, 28, 'gold', INK, 4.5) + oval(0, 0, 22, 22, 'lining')
    elif k == 1:
        body = path('M0 -35 L30 -10 L25 13 L0 35 L-25 13 L-30 -10 Z','gold')
        body += path('M0 -27 L23 -8 L19 10 L0 26 L-19 10 L-23 -8 Z','dark',INK,2.5)
    elif k == 2:
        body = path('M0 -30 Q10 -20 30 -22 Q35 12 0 34 Q-35 12 -30 -22 Q-10 -20 0 -30Z', 'gold')
        body += path('M0 -22 Q10 -14 23 -15 Q23 10 0 26 Q-23 10 -23 -15 Q-10 -14 0 -22Z','lining',INK,2)
    elif k == 3:
        body = path('M0 -33 L9 -21 Q34 -28 28 -5 L34 5 L21 15 Q17 30 8 26 L0 34 L-8 26 Q-17 30 -21 15 L-34 5 L-28 -5 Q-34 -28 -9 -21Z','gold')
        body += oval(0, 1, 22, 22, 'dark')
    else:
        body = path('M-16 -28 H16 L30 -12 V12 L15 29 H-15 L-30 12 V-12 Z', 'gold')
        body += path('M-13 -21 H13 L22 -10 V10 L12 22 H-12 L-22 10 V-10 Z', 'lining', INK, 2.3)
    glyph, detail = SEALS[t]
    body += path(glyph, 'jewel', INK, 2.4) + line(detail, GLINT, 2.7)
    return group(body+flare(-15, -20, .56), x, y, angle, size)


def edge_braid(x, y, dx, dy, n, t):
    # Two-colour trim down a hem.
    arc = ''
    for i in range(n):
        a, b = x+i*dx, y+i*dy
        if t % 4 == 0:
            arc += stud(a, b, 4.4, 'edge')
        elif t % 4 == 1:
            arc += group(path('M0 -6L5 0L0 6L-5 0Z','jewel',INK,1.7), a, b)
        elif t % 4 == 2:
            arc += group(path('M-4 -6Q7 -3 4 6Q-6 4 -4 -6Z','gold',INK,1.5), a, b)
        else:
            arc += group(path('M-5 -5L0 -1L5 -5L5 1L0 5L-5 1Z', 'edge', INK, 1.6), a, b)
    return arc

# Base cloth, lining, stone and precious metal chosen from each hunt's lore.
LOOMS = [
    ('22b4bd', '30619e', 'ffb525', 0), ('91bd4e', '33595d', 'ffb35e', 2),
    ('fa8277', '7f3b64', '8feaf2', 1), ('64daf2', '8350cc', 'ff83a1', 1),
    ('da9040', '753837', 'e5d668', 0), ('52c882', '116358', 'e96557', 0),
    ('efa63c', '803427', '77efd1', 0), ('f893af', '774574', 'ffcb4c', 2),
    ('46bcb3', '166785', 'f59ec6', 0), ('d571e3', '6a409a', 'ffbc41', 1),
    ('e2af60', '3b435a', 'fe9f3c', 2), ('2dc694', '11678b', 'caf4a1', 1),
    ('cc5638', '343d60', 'ffab51', 2), ('9087d4', '43427e', 'fb8340', 0),
    ('afd256', '3f6642', '58dfd3', 2), ('da5737', '493544', 'ffc344', 0),
    ('387cea', '243573', '79ecff', 1), ('dd9b43', '8e482f', '74df88', 0),
    ('b250a1', '52275d', 'abed64', 0), ('ea7b66', '355e8f', '43e5c7', 2),
    ('4b94b3', '3c3762', 'f5d663', 1), ('bc7953', '315748', 'd9e95a', 0),
    ('7a97ff', '444c93', '9df5f9', 1), ('bc6740', '365577', 'ffcf43', 2),
    ('8d5ce6', '302554', 'ff75e8', 1), ('bb7250', '463450', 'ffb544', 0),
    ('f0b63c', 'a83c41', '92eed6', 0), ('4cbc98', '355765', 'ff9671', 2),
    ('f5913f', '8c374a', 'ffed8a', 0), ('517de9', '472879', '76fffb', 0),
]

# Artwork in local coordinates for embossing on a roughly 40-unit roundel.
SEALS = [
    # Bell, drum, pincer, prism, tusks.
    ('M-17 8 Q-11 1 -11 -6 A11 11 0 0 1 -2 -15 L0 -21 L3 -15 A11 11 0 0 1 11 -6 Q11 1 17 8 L5 10 Q0 21 -5 10 Z',
     'M-6 -3 Q-6 -9 0 -10 M-10 5 Q0 2 10 5'),
    ('M-16 -8 Q0 -21 16 -8 L14 9 Q0 18 -14 9 Z', 'M-12 -6 Q0 0 12 -6 M-9 6 L-6 1 L0 9 L6 1 L9 6'),
    ('M-14 -15 Q-3 -11 -5 2 L1 1 Q-1 -13 12 -17 Q20 6 8 9 L5 15 L-6 15 Q-17 6 -14 -15Z',
     'M-9 -6 L-9 2 M9 -8 Q9 2 5 4'),
    ('M0 -18 L18 9 L0 17 L-18 9Z', 'M0 -10 V5 L-10 8 M0 5 L11 8'),
    ('M-17 -12 Q-19 8 0 15 Q19 8 17 -12 Q13 1 0 2 Q-13 1 -17 -12Z',
     'M-11 3 L0 9 L11 3'),
    # Laksa leaf, sun, crescent, lotus, orchid moth.
    ('M-14 15 Q-17 -13 17 -16 Q14 15 -14 15Z', 'M-10 10 L9 -10 M-4 3 L-6 -4 M1 -2 L8 0'),
    ('M0 -19 L5 -11 L14 -14 L11 -5 L19 0 L11 5 L14 14 L5 11 L0 19 L-5 11 L-14 14 L-11 5 L-19 0 L-11 -5 L-14 -14 L-5 -11Z',
     'M-6 0 A6 6 0 1 0 6 0 A6 6 0 1 0 -6 0'),
    ('M7 -16 A17 17 0 1 0 16 8 Q-7 12 7 -16Z M13 -11 L18 -5 L13 0 L8 -5Z',
     'M-9 -6 Q-14 5 -4 10'),
    ('M0 15 Q-16 13 -19 -8 L-8 -3 Q-7 -10 0 -18 Q7 -10 8 -3 L19 -8 Q16 13 0 15Z',
     'M-12 -1 L0 10 L12 -1 M0 -8 V9'),
    ('M0 -6 C-24 -29 -21 0 -11 1 C-20 12 -9 20 0 8 C9 20 20 12 11 1 C21 0 24 -29 0 -6Z',
     'M-11 -8 L0 1 L11 -8 M0 -3 V8'),
    # Owl, eye, jackal, pinecone, curled snake.
    ('M-16 -16 L0 -9 L16 -16 L14 6 L0 16 L-14 6Z',
     'M-9 -5 L-4 -2 M9 -5 L4 -2 M-3 3 L0 7 L3 3'),
    ('M-19 0 Q0 -23 19 0 Q0 23 -19 0Z M0 -9 Q-7 0 0 9 Q7 0 0 -9Z', 'M-11 -1 L-7 -5 M10 0 L7 3'),
    ('M-15 -17 L-3 -10 L3 -10 L15 -17 L13 -1 L17 4 L6 8 L0 17 L-6 8 L-17 4 L-13 -1Z',
     'M-10 -4 L-5 0 M10 -4 L5 0 M-2 8 H2'),
    ('M0 -20 L12 -9 L10 -5 L15 1 L10 4 L12 9 L0 17 L-12 9 L-10 4 L-15 1 L-10 -5 L-12 -9Z',
     'M-8 -8 L0 -2 L8 -8 M-8 2 L0 8 L8 2'),
    ('M4 1 Q10 6 2 9 Q-10 13 -11 0 Q-12 -14 13 -8 L8 -16 Q-16 -20 -18 0 C-18 20 16 25 16 3 Q15 -10 1 -6 L-4 1 Z',
     'M-13 -5 Q-9 -13 -2 -12 M8 12 Q15 6 9 1'),
    # Embers, reef, kitten, mangosteen, coral.
    ('M-10 -7 Q-9 0 -5 -1 Q2 -10 -5 -19 Q21 -8 11 10 Q0 24 -13 10 Q-20 2 -10 -7Z',
     'M-6 7 Q-4 12 2 10 Q8 6 4 -2'),
    ('M-16 -15 Q-8 -9 -7 -5 Q9 -17 19 0 Q9 17 -7 5 Q-8 9 -16 15 Q-12 0 -16 -15Z',
     'M5 -5 Q0 0 5 5 M10 -2 V-1'),
    ('M-17 -13 L-3 -8 H3 L17 -13 L15 6 Q0 22 -15 6Z',
     'M-10 -3 H-6 M6 -3 H10 M-5 6 L0 3 L5 6'),
    ('M-7 -9 L-11 -16 L-2 -13 L3 -19 L6 -12 L14 -14 L10 -7 A14 14 0 1 1 -7 -9Z',
     'M-7 -2 Q-11 0 -8 6 M-3 -7 H5'),
    ('M-4 17 V6 L-15 2 L-17 -11 L-11 -10 L-9 -2 L-4 -1 V-18 H3 V-4 L10 -7 V-13 H16 V-2 L4 3 V17Z',
     'M0 -12 V6 M-10 0 L-6 2'),
    # Charge, antlers, swoop, cog, mirror.
    ('M-3 -19 H13 L4 -4 H15 L-11 20 L-4 4 H-14Z', 'M1 -12 L-6 -1 H3'),
    ('M-18 -10 L-11 -7 L-11 -18 L-6 -16 L-6 -6 L0 3 L6 -6 L6 -16 L11 -18 L11 -7 L18 -10 L13 0 L8 1 L0 17 L-8 1 L-13 0Z',
     'M0 9 L-8 -2 M0 9 L8 -2'),
    ('M-20 -8 Q-6 -8 0 0 Q4 -11 20 -13 L9 3 L5 3 L7 18 L0 10 L-8 16 L-5 5Z',
     'M-11 -4 L0 6 L12 -6'),
    ('M-5 -18 H5 L8 -12 L15 -10 L18 -3 L14 4 L15 12 L7 13 L0 19 L-7 13 L-15 12 L-14 4 L-18 -3 L-15 -10 L-8 -12 Z M0 -7 A7 7 0 1 0 0 7 A7 7 0 1 0 0 -7',
     'M-11 -5 L-4 -12'),
    ('M0 -18 Q25 0 0 18 Q-25 0 0 -18Z', 'M-5 -2 L2 -9 M-3 5 L7 -5'),
    # Watchtower, tortoise, incense, sun bloom, zenith.
    ('M-17 -15 L-8 -11 L0 -16 L8 -11 L17 -15 L14 -2 L8 0 L13 14 H-13 L-8 0 L-14 -2Z',
     'M-9 -6 H9 M-4 9 V6 Q0 0 4 6 V9'),
    ('M-14 -9 L0 -18 L14 -9 L14 8 L0 18 L-14 8Z',
     'M0 -14 V-6 L6 -2 V5 L0 9 L-6 5 V-2 L0 -6 M-6 5 L-11 7 M6 5 L11 7'),
    ('M-17 3 H17 Q15 13 5 13 L1 18 L-5 13 Q-15 13 -17 3 Z M-6 0 Q4 -6 -1 -18 Q13 -7 2 0Z',
     'M-9 7 L-4 10 H1 M3 -9 L3 -5'),
    ('M0 -10 C21 -31 22 -2 10 0 C30 17 6 22 0 10 C-18 28 -24 4 -10 0 C-28 -19 -6 -24 0 -10Z',
     'M0 7 V-7 M-7 0 H7'),
    ('M0 -22 L6 -7 L20 0 L6 6 L0 21 L-6 6 L-20 0 L-6 -7 Z', 'M-10 0 H10 M0 -11 V11'),
]


def pocket(x, y, a, scale=1):
    bag = path('M-23 -12 H23 L21 15 Q17 20 0 20 Q-17 20 -21 15 Z', 'leather')
    bag += path('M-23 -16 Q0 -24 23 -16 L25 -4 Q0 9 -25 -4 Z', 'hide', INK, 3.6)
    bag += line('M-19 5 V11 Q0 18 18 11 V5', HONEY, 1.6)
    bag += path('M-6 -5 H6 V9 L0 13 L-6 9 Z', 'gold', INK, 2)
    return group(bag+stud(0, 4, 3.4, 'lining'), x, y, a, scale)


def strap(d, width=13):
    return line(d, INK, width+6) + line(d, '#a64f2d', width) + f'<g stroke-dasharray="4 5">{line(d, "#f6c68e", 1.9)}</g>'


def compass(x, y, r=25):
    part = oval(0, 0, 26, 26, 'gold', INK, 4.7) + oval(0, 0, 20, 20, '#205169', INK, 2.3)
    part += ''.join(group(line('M0 -16 V-13', GLINT, 1.7), angle=45*i) for i in range(8))
    part += path('M0 -22 L7 0 L0 21 L-7 0Z', 'edge', INK, 2.3)
    part += path('M0 -21 L7 0 L-7 0 Z', '#ff6556', INK, 1.8) + stud(0, 0, 4)
    return group(part, x, y, 29, r/26)


def feathers(x, y, angle, scale=1):
    feather = (path('M0 0 C-3 -49 24 -57 41 -61 L31 -45 L42 -49 L24 -27 L33 -29 Q22 -5 0 0Z',
                    'jewel', INK, 3.5) + line('M-1 4 Q7 -25 29 -49', INK, 2.2)
               + shine('M7 -24 Q11 -41 25 -48', 2.4))
    return group(feather, x, y, angle, scale)

def helmet(t, family, n, field):
    out = ''
    if family in ('robes', 'dancewear'):
        # Open diadem for spellcasters or a tall dancing crown.
        if family == 'robes':
            out += path('M16 106 C-2 28 198 28 184 106 H165 C153 70 47 70 35 106Z','lining')
            out += line('M24 79 Q95 26 176 79', HONEY, 4)
            out += path('M8 54 Q21 102 67 86 L100 113 L133 86 Q179 102 192 54 L182 116 L154 143 L100 129 L46 143 L18 116Z')
            out += pair(path('M9 68 Q24 113 74 107 L100 127 L85 132 Q44 116 18 129Z','gold'))
            out += pair(crystal(39,115,9,14,'edge') + crystal(48,156,7,14))
            out += path('M100 6 L124 53 L100 117 L76 53Z','gold')
            out += crystal(100, 44, 14, 25)
            out += line('M63 130 Q100 197 137 130',INK,7)
            out += line('M63 130 Q100 197 137 130',HONEY,3)
            out += crystal(100,161,10,19,'edge')
        else:
            out += path('M12 39 L57 79 L51 29 L83 62 L100 9 L119 62 L148 29 L143 79 L188 39 L172 126 L100 155 L28 126Z')
            out += pair(path('M14 46 L53 105 L89 85 L100 128 L29 124Z','lining',INK,3.2))
            out += path('M29 117 Q100 91 171 117 L171 140 Q100 122 29 140Z','gold')
            out += pair(crystal(53, 86, 10, 17)+crystal(35, 152, 8, 15))
            out += crystal(100, 50, 13, 20)
    elif family == 'plate':
        out += pair(path('M54 92 Q5 49 25 11 Q22 38 64 46Z', 'gold'))
        out += path('M29 150 L25 92 Q29 32 100 32 Q171 32 175 92 L171 150 L122 178 L78 178Z')
        out += path('M34 99 L100 115 L166 99 L137 144 L100 161 L63 144Z','dark')
        out += path('M26 80 L100 101 L174 80 L178 103 L111 125 L100 158 L89 125 L22 103 Z','gold')
        out += pair(path('M33 119 L77 144 L81 179 L33 158Z'))
        out += pair(line('M44 137 L47 152 M57 143 L60 159 M69 150 L71 163', INK, 4.7))
        out += path('M88 87 L85 34 L100 18 L115 34 L112 87Z','gold')+shine('M43 77 Q48 59 71 50')
    else:
        out += path('M25 111 C25 20 136 8 174 81 L181 161 L150 182 L126 169 L78 162 L33 180 L15 150Z')
        out += path('M149 130 L165 84 L189 151 L167 146 L151 170Z','lining')
        out += path('M35 153 L53 107 Q89 57 145 108 L162 153 Q112 138 35 153Z','dark')
        out += path('M17 100 Q36 61 104 66 Q154 66 190 114 L139 98 L100 121 L65 96 L17 118Z','gold')
        out += path('M41 144 Q96 158 157 121 L150 160 Q120 194 72 169Z','lining')
        out += shine('M47 69 Q60 51 82 50 M62 152 Q78 162 117 152')
    out += wings(100, 88, n+2*field, 1.3, 9)
    out += crest(t, 100, 87, .82)
    if field:
        out += strap('M37 80 Q80 36 164 84', 11) + pair(stud(49, 69, 6))
        out += pocket(161, 134, -12, .8) + compass(53, 115, 20)
    elif n % 3 == 0:
        out = feathers(114, 55, 3, 1.2) + feathers(110, 60, -24, 1.2) + out
    elif n % 3 == 1:
        out += pair(group(flourish(n), 50, 103, 22, 1.08)) + pair(stud(46, 106, 7, 'jewel'))
    else:
        out += pair(cable(26, 116, 72, 119, 28, 7, 4.3)) + crystal(100, 122, 8, 14)
    return out


def chest(t, family, n, field):
    robe = family in ('robes','dancewear')
    out = path('M48 37 L74 26 Q100 44 126 26 L152 37 L195 99 L165 122 L138 85 L144 135 L161 175 Q100 196 39 175 L56 135 L62 85 L35 122 L5 99Z', 'lining')
    out += path('M42 52 L77 27 L100 58 L126 26 L158 53 Q162 96 133 128 L145 173 Q100 203 55 173 L67 128 Q38 96 42 52Z')
    if robe:
        out += path('M68 30 Q108 67 130 145 L145 134 Q112 52 81 22Z','gold')
        out += path('M127 22 Q96 69 63 110 L67 132 Q113 89 142 32Z','edge')
        out += pair(path('M23 72 L52 101 L39 140 L5 112 L-2 95Z','shell'))
        out += pair(line('M7 100 L39 126', 'gold', 6))
        out += pair(shine('M33 95 L35 109'))
    else:
        out += path('M47 73 L100 91 L153 73 L131 116 L100 139 L69 116Z','lining')
        out += path('M39 67 L100 79 L161 67 L140 90 L100 117 L60 90Z')
        out += path('M49 77 L100 104 L151 77 L136 102 L100 121 L64 102Z','gold',INK,3)
        out += pair(path('M65 26 Q13 22 3 77 Q34 99 64 74 L77 45Z'))
        out += pair(path('M6 63 Q30 83 61 61 L66 76 Q32 104 0 78Z','gold',INK,3))
        out += pair(shine('M18 55 Q26 36 48 36')+stud(52, 50, 5.7,'jewel'))
    out += path('M71 32 Q100 59 129 32 L137 20 Q100 39 63 20Z','gold')
    out += path('M61 123 Q100 134 139 123 L145 144 Q100 159 55 144Z','leather')
    out += pair(edge_braid(68, 134, 10, 1, 3, n))
    out += path('M87 126 H113 V151 H87Z', 'gold')+crystal(100, 138, 7, 9)
    out += pair(path('M50 152 L72 155 L75 170 L63 177 L49 171Z', 'gold', INK, 3))
    if field:
        out += strap('M51 35 Q75 76 139 142') + pocket(142, 146, -13) + pocket(52, 144, 14, .82)
        out += compass(129, 65, 17) + crest(t, 91, 88, .77)
    else:
        out += wings(100, 79, n, 1.04, -7) + crest(t, 100, 80, .95)
        if n%2:
            out += pair(group(flourish(t), 55, 65, 36, .92))
        else:
            out += pair(cable(25, 83, 88, 99, 22, 10, 3.6))
    return out


def legs(t, family, n, field):
    robe = family in ('dancewear', 'robes')
    out = path('M51 31 L149 31 L182 112 L161 174 L110 174 L99 103 L90 174 L39 174 L17 112Z', 'lining')
    out += pair(path('M56 47 L100 52 L83 128 L29 123 L16 107 Q46 68 56 47Z'))
    out += pair(shine('M38 103 L61 67')+line('M76 72 L60 108', INK, 3, .48))
    if robe:
        out += path('M50 26 H150 L191 163 L128 178 L100 123 L79 184 L7 162Z')
        out += pair(path('M49 44 L72 52 L30 149 L60 160 L63 176 L7 161Z', 'gold'))
        out += pair(line('M83 70 Q65 134 47 147', INK, 4, .52))
        out += pair(edge_braid(71, 92, -7, 17, 4, n))
    else:
        out += pair(path('M29 122 L53 100 L87 123 L90 146 L57 154 L33 145Z','gold'))
        out += pair(path('M30 146 L59 127 L89 143 L94 177 L62 190 L34 179Z'))
        out += pair(line('M40 167 L62 176 L83 168', HONEY, 4))
        out += pair(crystal(56, 131, 12, 17))
    out += path('M38 17 Q100 29 162 17 L155 66 Q100 80 45 66Z','leather')
    out += path('M39 20 Q100 28 161 20 L160 34 Q100 43 40 34Z','gold')
    out += pair(edge_braid(55, 49, 12, 2, 3, n+field))
    if field:
        out += pair(strap('M37 82 Q60 93 89 94', 11))
        out += pocket(47, 72, 13, 1.12) + pocket(153, 78, -16, .83)
        out += compass(146, 119, 19)
    else:
        out += wings(100, 54, n, 1.48, -6)
        out += pair(cable(29, 71, 80, 58, 35, 10, 3.8))
    return out + crest(t, 100, 52, .93)


def footwear(t, family, n, field):
    soft = family in ('dancewear','robes')
    boot = path('M34 18 L119 18 L101 92 Q109 111 131 116 Q161 124 155 146 Q131 161 81 155 L27 144 L25 104 L40 78Z', 'lining')
    boot += path('M27 127 Q81 151 155 138 L156 155 Q117 174 65 161 L52 153 L49 161 L23 153Z','dark')
    if soft:
        boot += path('M48 29 L108 33 L92 80 Q99 127 147 107 Q175 120 154 145 Q99 155 28 127 L25 98Z')
        boot += path('M113 118 Q153 125 155 87 Q186 119 149 145 L107 144Z', 'gold')
        boot += flare(156, 102, .75)
    else:
        boot += path('M30 27 L111 30 L99 76 L71 104 L30 90Z')
        boot += path('M94 102 Q151 96 156 137 L118 145 L83 138Z','shell')
        boot += path('M80 136 L86 103 L101 94 L102 116 L100 141Z','gold',INK,3.2)
        boot += shine('M113 114 Q133 112 142 125')
    boot += path('M21 10 Q73 18 123 8 L118 38 L77 50 L20 36 Z','gold')
    boot += path('M25 18 L119 16 L108 30 L75 40 L28 29Z','lining',INK,2.4)
    boot += edge_braid(39, 25, 14, .3, 5, n)
    boot += shine('M47 54 L44 69') + line('M31 111 L75 125', HONEY, 4)
    if field:
        boot += strap('M33 59 L103 88 M28 92 L93 115') + pocket(40, 77, 12, .85)
        boot += path('M56 103 L92 113 L81 135 L46 125Z', 'leather')
    else:
        boot += group(flourish(n), 55, 76, 23, 1.23)
        boot += cable(33, 81, 77, 85, 24, 7, 4)
    boot += crest(t, 78, 82, .84, 9)
    # Far boot at a steeper angle, lifted above the near one.
    return group(boot, 89, 2, 10+n%3, .76) + group(boot, 3, 44, -6+n%3, .87)


def gloves(t, family, n, field):
    mitten = path('M23 27 L108 32 L97 78 L131 56 Q154 61 138 88 L116 121 Q97 172 41 152 L18 101Z','dark')
    for j in range(4):
        lift = [0, 13, 12, -1][j]
        length = 39+lift if family in ('plate','robes') else 25+lift
        finger = path(f'M-12 0 L-10 {length} Q1 {length+15} 12 {length} L13 0 Z', 'lining')
        finger += path('M-12 6 Q0 12 13 5 V19 Q0 25 -12 18Z', 'gold', INK, 2.4)
        finger += shine('M-5 28 L-5 34', 2.8)
        mitten += group(finger, 24+24*j, 112, (1.5-j)*5, .96)
    mitten += path('M15 52 L98 53 L107 110 L58 132 L6 108Z')
    mitten += path('M7 94 L57 112 L101 96 L111 110 L56 133 L4 107Z','gold')
    mitten += path('M2 14 L119 11 L111 55 L58 66 L12 51Z','lining')
    mitten += path('M2 13 L119 9 L118 27 L5 31Z','gold')
    mitten += edge_braid(22, 43, 17, 0, 5, n+field)
    if field:
        mitten += strap('M21 28 L94 99 M103 34 L23 100', 10) + pocket(48, 24, -3, .83)
    else:
        mitten += wings(60, 85, n, 1.12, 11)
        mitten += pair_spurs(n)
    mitten += crest(t, 60, 84, .96)
    return group(mitten, 109, 0, 13, .8) + group(mitten, -7, 43, -16, .9)


def pair_spurs(n):
    return ''.join(group(path('M-6 2 L0 -16 L6 2Z','edge',INK,2), x, 13, (x-64)*.45, .6+.12*(n%4)) for x in (16, 42, 68, 94))

def cloak(t, family, n, field):
    length = 168 + 5*(n%4)
    edges = [
        'Q113 157 69 185 L49 174 L12 189',
        'L149 183 L131 163 L84 189 L58 163 L12 178',
        'L163 196 Q108 163 68 187 Q40 179 12 168',
        'Q173 197 138 186 L114 173 Q83 209 62 177 L12 195',
        'L145 166 L133 192 L77 179 L45 190 L12 161',
        'Q115 212 12 174',
        'L143 174 L155 198 L98 175 L42 184 L12 159',
    ][n%7]
    arch = f'Q166 73 180 {length} {edges} Q50 137 33 64'
    out = path(f'M38 60 L139 40 {arch}Z', 'lining')
    out += path(f'M53 39 L141 42 Q182 80 160 {length-24} Q80 142 12 177 Q58 103 53 39Z')
    out += path(f'M48 61 Q57 102 12 177 L49 162 Q76 106 66 59Z', 'gold', INK, 3.2)
    out += path('M78 58 L93 60 Q92 124 67 155 L49 161 Q79 123 78 58Z', SHADE, 'none', 0, .48)
    out += path(f'M102 54 Q126 80 122 {length-27} L149 {length-25} Q162 107 122 55Z', SHADE, 'none', 0, .42)
    out += path(f'M130 62 Q152 100 153 {length-16} L170 {length-6} Q170 73 141 46Z','gold',INK,3.1)
    out += shine('M77 83 Q76 112 61 135 M107 117 L106 138') + line('M66 149 Q111 137 147 153', 'gold', 4)
    out += edge_braid(85, 157, 14, .2, 5, n)
    if family in ('robes', 'leather'):
        out += path('M35 51 C49 -10 123 -13 155 39 L170 79 L136 65 L69 80 L27 67Z','shell')
        out += path('M55 52 Q74 8 115 23 L141 51 Q96 75 55 52Z','dark')
    else:
        out += path('M27 52 L73 8 Q100 38 132 7 L166 62 L102 84 L25 67Z','lining')
        out += path('M71 8 Q94 32 132 7 L112 54 L87 53Z','dark')
    if field:
        out += strap('M46 45 Q108 82 151 117') + pocket(147,118,-5) + compass(70,115,19)
        out += path('M120 18 L161 24 Q185 45 161 76 L129 59Z','hide')
        out += line('M136 35 L155 39 L153 51', HONEY, 2)
    else:
        out += wings(98, 65, n, 1.65, 6)
        out += pair(cable(38, 58, 95, 79, 25, 8))
    out += crest(t, 98, 65, .92)
    if n % 4 == 2 and not field:
        out += crystal(98, 113, 9, 17)
    return out


def jewel_ring(t, family, n, field):
    band = [22, 26, 17, 29, 20][n%5]
    metal = 'edge' if n%4 == 2 else 'gold'
    out = oval(87, 114, 72, 56, 'lining',INK,5.4)
    out += oval(89, 121, 70, 59, metal, INK, 4.7)
    # An actual transparent centre is cut through both parts of the shank.
    out = '<g clip-path="url(#shank)">'+out+'</g>'
    out += oval(88, 116, 72-band, 57-band, 'none', INK, 4)
    out += path(f'M{17+band} 115 Q{48+band} 62 133 94 L125 109 Q66 86 {17+band} 125Z', 'lining', INK, 3.2)
    out += line('M33 143 Q60 186 123 161', INK, 2.6, .73)
    out += shine('M25 108 Q23 128 36 139 M48 149 L60 154', 5)
    if n%3 == 1:
        out += path('M21 91 L3 114 L22 136 L42 113Z','shell')
        out += crystal(21, 114, 9, 14)
    if field:
        out += strap('M36 142 L23 153 M52 151 L42 169 M70 156 L64 176', 6)
        out += cable(150, 122, 166, 151, 0, 5, 4.2)
        out += compass(169, 163, 23)
    else:
        out += group(edge_braid(0,0,19,0,3,n),72,166,-5,1.16)
    if n%3 == 0:
        out += path('M87 93 L62 61 L118 13 L170 19 L188 73 L149 128Z','shell')
    elif n%3 == 1:
        out += path('M82 102 L60 72 L104 9 L171 11 L180 92 L147 122Z','lining')
    else:
        out += oval(130, 66, 55, 55, 'shell', INK, 5.2)
    out += wings(127, 60, n+field*2, 1.33, n%5*5-7)
    out += crest(t, 127, 61, 1.42, n%4*7-10)
    out += stud(93, 101, 7.2, 'jewel') + stud(145, 114, 7, 'jewel')
    clip = (f'<defs><clipPath id="shank"><path d="M0 0 H197 V190 H0 Z '
            f'M{16+band} 116 a{72-band} {57-band} 0 1 0 {144-band*2} 0 '
            f'a{72-band} {57-band} 0 1 0 -{144-band*2} 0Z" clip-rule="evenodd"/></clipPath></defs>')
    return clip + group(out, 3, -1, -1 if field else 2)


def amulet(t, family, n, field):
    deep = 4*(n%5)
    cord = f'M22 14 Q46 {69+deep} 100 80'
    out = pair(strap(cord, 10) if field else line(cord, INK, 13)+line(cord,'#efab54',6))
    if not field:
        out += pair(cable(22, 14, 93, 79, 9, 8, 6.2))
        out += pair(crystal(49, 47, 9, 12))
        if n % 3:
            out += pair(cable(41, 35, 96, 105, 18, 11, 3.6))
    else:
        out += pair(path('M29 49 L52 28 L68 53 L45 67Z', 'gold'))
        out += pair(stud(49,48,7,'jewel'))
    out += oval(100, 77, 16, 22, 'gold', INK, 4.3)+oval(100, 74, 7, 11,'lining',INK,2.7)
    if field:
        out += pair(path('M97 88 L61 165 L75 195 L101 151Z', 'leather'))
        out += pair(line('M73 152 L80 164', GLINT, 2.2))
        out += compass(100, 176, 20)
    else:
        out += path('M62 143 Q100 157 139 143 L100 192Z', 'gold')
        out += crystal(100, 174, 10, 19)
    if n%4 == 0:
        out += path('M100 62 L166 109 L142 157 L100 171 L58 157 L34 109Z')
    elif n%4 == 1:
        out += pair(group(flourish(5), 100, 122, -37, 1.6))
        out += path('M45 103 Q100 46 155 103 L143 157 L100 165 L57 157Z')
    elif n%4 == 2:
        out += path('M100 70 L164 70 L169 123 L100 173 L31 123 L36 70Z')
        out += pair(stud(53, 89, 8, 'jewel'))
    else:
        out += oval(100, 118, 57, 55, 'shell', INK, 5)
        out += pair(cable(43, 125, 93, 174, 18, 8))
    out += wings(100, 121, n+field*3, 1.96, -6+4*(n%4))
    out += crest(t, 100, 121, 1.45)
    out += pair(stud(52, 128, 8, 'jewel'))
    return out

def shield(t, family, n, field):
    rim = [
        'M100 6 Q134 30 183 34 Q177 155 100 194 Q23 155 17 34 Q66 30 100 6Z',
        'M43 13 H157 L185 48 L176 137 L100 192 L24 137 L15 48 Z',
        'M100 8 L180 36 L171 74 L194 116 L145 161 L100 190 L55 161 L6 116 L29 74 L20 36Z',
        'M100 9 C212 8 212 148 100 191 C-12 148 -12 8 100 9Z',
    ][n%4]
    out = path(rim, 'gold', INK, 5.3)
    out += group(path(rim, 'shell'), 14, 14, scale=.86)
    out += path('M100 26 L151 45 L132 128 L100 167Z', SHADE, 'none',0,.42)
    out += pair(line('M49 54 L65 120 L100 158', HONEY, 3.4))
    out += pair(path('M28 63 L62 85 L84 141 L45 117Z','lining', INK, 3.5))
    out += pair(stud(41, 51, 6, 'edge')+stud(49, 107, 5.4))
    if field:
        out += pair(strap('M43 33 L100 97', 14))
        out += pocket(64, 126, 18, .84)+compass(129, 131, 18)
        out += pair(edge_braid(40, 73, 5, 16, 3, n))
    else:
        out += crystal(100, 137, 12, 27)
        out += wings(100, 82, n, 1.64, 11)
    out += crest(t, 100, 88, 1.32)
    out += pair(shine('M54 29 L85 23', 3.5))
    return out


def book(t, family, n, field):
    out = path('M17 33 L118 4 L178 21 L183 161 L57 194 L14 166Z','lining')
    out += path('M18 40 L28 26 L115 2 L172 21 L156 51 L46 73Z','edge')
    out += path('M34 154 L174 128 L180 158 L54 186 L21 166Z','#ffdaa0')
    out += line('M60 169 L167 145 M89 170 L169 150', '#b96442', 2.1)
    out += path('M17 33 L55 53 L51 185 L15 165Z','lining')
    out += path('M49 51 L176 18 L182 144 L51 174Z')
    out += path('M65 60 L164 36 L169 134 L63 158Z','lining',INK,3.1)
    out += line('M71 64 L158 44 L161 128 L71 150Z', HONEY, 3.1)
    out += path('M101 169 L125 164 L127 196 L113 186 L101 201Z','jewel',INK,3)
    for offset in (46, 96, 130):
        out += group(path('M17 0 L52 17 L51 31 L16 15Z','gold',INK,3.5)+stud(33, 16, 4.5,'jewel'), y=offset)
    out += path('M141 28 L177 18 L179 56 Q149 52 141 28Z M151 153 L182 144 L179 114 Q158 120 151 153Z','gold',INK,3)
    if field:
        out += strap('M33 126 L184 91',15)+pocket(145,123,-18,.84)
        out += compass(69, 134, 18)+feathers(131, 67, -37, .91)
    else:
        out += group(wings(0, 0, n, 1.17), 114, 99, -11)
        out += crystal(117, 136, 8, 11)
    out += crest(t,112,93,1.12,-12)
    out += shine('M73 51 L109 42 M38 81 L38 95',3.4)
    return out


def quiver(t, family, n, field):
    out = line('M74 80 Q-8 137 60 173', INK, 17)+line('M74 80 Q-8 137 60 173','#a6512d', 9.3)
    for i in range(3+n%2):
        shaft = (path('M-3 3 H3 V91 H-3Z', 'gold', INK, 3.1)
                 +path('M0 2 L-16 -11 L-14 20 L-5 27 L-13 25 L-4 39 L0 46 L15 29 L9 23 L16 21 L15 -11Z',
                       ['lining','jewel','shell','edge'][i], INK,3.2)
                 +line('M0 -13 V42 M-11 1 L0 11 L10 1 M-10 15 L0 25 L11 13', INK, 2.5)
                 +shine('M5 7 L9 2 M-11 -3 L-10 9',2.3))
        out += group(shaft, 68+33*i, [24,9,19,35][i], 5-13*i,.97)
    out += path('M57 56 L158 83 L105 191 Q57 201 26 166Z')
    out += path('M40 114 Q72 142 128 137 L112 173 Q64 181 30 148 Z','lining')
    out += path('M47 50 Q92 76 158 78 L154 99 Q84 100 43 75Z','gold')
    out += path('M27 145 Q67 171 113 164 L102 191 Q47 197 20 166Z','gold')
    out += group(edge_braid(0,0,14,0,5,n),38,162,16)
    out += shine('M55 88 L48 113')
    if field:
        out += strap('M51 82 L124 127')+pocket(111, 140, 19,.82)+compass(52,138,18)
    else:
        out += wings(89, 110, n,1.1)
    return out+crest(t, 90, 111, .92, 16)


def tackle_box(t, family, n, field):
    # A palm basket, a glasshouse, a scallop and a shrine. In each case
    # the line passes through the eye of a little painted fishing float.
    handles = ['M45 87 Q38 -36 154 57 L163 87', 'M53 67 L64 21 L119 13 L146 62',
               'M46 87 C36 -10 155 -7 155 83', 'M49 81 Q50 11 99 25 Q149 11 151 81']
    h = handles[n]
    out = line(h, INK, 19)+line(h, '#a55a36' if field else 'gold', 10)
    if n == 0:
        # Boardwalk Beat: curved drum, woven sides and a folded leaf lid.
        out += path('M18 75 Q11 138 37 170 Q91 206 164 171 Q188 148 180 74Z')
        out += path('M24 119 Q100 148 176 119 L169 155 Q100 193 31 155Z','lining',INK,3.2)
        out += pair(line('M30 112 L52 154 L74 126 L92 166 M42 102 L34 119 M68 122 L50 151', HONEY, 3))
        out += path('M19 68 Q94 40 182 69 L187 100 Q101 140 12 100Z','gold')
        out += oval(100,76,87,29,'shell')
        out += path('M38 74 Q79 32 140 68 Q96 103 38 74Z', 'jewel', INK, 3)
        out += line('M40 75 L129 69 M62 72 L82 61 M92 71 L112 80',INK,2.7)
        out += shine('M33 163 Q40 172 63 177')
    elif n == 1:
        # Crystal Canopy: a hinged, faceted green case.
        out += path('M8 82 L44 48 L137 39 L190 73 L181 147 L148 173 L44 186 L16 155Z')
        out += path('M15 98 L152 81 L188 75 L182 147 L148 174 L146 111 L19 125Z','lining')
        out += path('M9 83 L44 46 L139 38 L190 70 L155 98 L14 112Z','gold')
        out += path('M17 80 L46 51 L133 43 L155 73 L151 89 L18 103Z','jewel',INK,3)
        out += path('M21 80 L72 51 L101 71 L76 94Z M100 71 L132 43 L154 72Z','shell',INK,2.8)
        out += line('M34 117 L46 177 M141 104 L142 171 M38 151 L147 142',INK,5)
        out += shine('M51 58 L65 55 M116 87 L140 84')
    elif n == 2:
        # Reef Eye: a fan of enamel ribs and a pearl-studded clasp.
        out += path('M13 95 Q0 152 46 174 Q100 204 158 173 Q193 151 187 95Z','lining')
        out += path('M16 111 Q-3 76 23 66 Q23 38 53 45 Q72 23 99 45 Q126 22 147 45 '
                    'Q177 38 177 66 Q203 77 184 111 Q101 142 16 111Z')
        out += pair(path('M97 111 Q45 80 54 44 Q33 51 41 76 Q54 95 97 111Z', 'jewel', INK,3))
        out += pair(line('M21 74 Q36 98 85 110 M77 50 L96 103',HONEY,3.3))
        out += path('M12 102 Q100 126 188 102 L189 121 Q96 152 11 121Z','gold')
        out += cable(21, 131, 175, 133, 30, 13, 5.7)
        out += shine('M46 171 L62 177')
    else:
        # Temple Seal: a lacquer chest with upturned eaves and two drawers.
        out += path('M21 84 H180 L175 172 L162 189 H138 L131 177 H67 L60 189 H36 L24 172Z','lining')
        out += path('M34 92 H166 V167 H34Z')
        out += line('M34 130 H166 M46 92 V166 M154 92 V166',INK,4)
        out += pair(stud(58,148,7)+stud(58,109,7))
        out += path('M7 52 Q38 75 52 42 Q100 57 148 42 Q162 75 193 52 L178 87 Q100 112 22 87Z','gold')
        out += path('M20 65 Q42 76 56 49 Q100 62 144 49 Q158 76 180 65 L167 80 Q100 100 33 80Z')
        out += pair(line('M57 53 L48 80 M73 57 L66 84',INK,3.4))
        out += shine('M77 59 Q95 64 124 59')
    if field:
        out += strap(['M21 96 Q57 125 155 167', 'M38 75 L145 158',
                       'M26 78 Q98 158 169 160', 'M28 83 L141 166'][n], 16)
        out += pocket(45, 138, 9, .88) + compass(152, 140, 20)
    else:
        # A minnow lure, with an offset tail and an eye catching the light.
        fish = (path('M-13 0 Q5 -19 22 0 Q5 16 -13 0 L-26 9 L-23 -11Z','gold',INK,3)
                +line('M6 -6 Q0 2 6 6',INK,2.2)+stud(13,-1,3.1,'lining'))
        out += group(fish, 51, 139, [17,-18,9,-35][n], .98)
        out += group(fish, 146, 137, [-17,9,-9,35][n], .98, True)
    out += crest(t, 99, 122, 1.17, [7,-5,0,0][n])
    bobber = (line('M0 -34 V30', INK, 5)+oval(0,-28,4,4,'gold',INK,2.4)
              +oval(0,0,12,20,'edge',INK,3.5)
              +path('M-12 -1 Q-10 -38 10 -13 L12 -1Q0 3 -12 -1Z','#fe6758',INK,3)
              +shine('M-6 -7L-4 -13',2.6))
    out += line('M126 38 Q176 3 169 65',INK,4)
    out += group(bobber, 175, 85, [-17,8,21,-7][n])
    return out


DRAW = {'head': helmet, 'body': chest, 'legs': legs, 'hands': gloves, 'feet': footwear,
        'cape': cloak, 'ring': jewel_ring, 'amulet': amulet, 'shield': shield, 'tome': book, 'quiver': quiver,
        'tackle_box': tackle_box}


def render(t, family, slot, n, field, relic):
    trim = LOOMS[t][3]
    first, second, accent, _ = LOOMS[t]
    if field:
        first = blend(first, '804927', .24)[1:]
        second = blend(second, '342139', .36)[1:]
    table = paints(first, second, accent, trim)
    table += ('<defs>'+gradient('leather', [(0,'#b5703b'), (34,'#8a3e24'), (61,'#733721'), (100,'#512134')])
              +gradient('hide', [(0,'#b56843'), (24,'#e39659'), (90,'#883319'), (100,'#c87640')])+'</defs>')
    body = DRAW[slot](t, family, n, field)
    if relic:
        # An extra faceted clasp denotes pieces made with the boss's relic.
        x, y = {'head':(104, 68), 'hands':(59, 35), 'feet':(67, 51), 'legs':(105, 27),
                'body':(100, 55), 'cape':(98,39), 'amulet':(101,76), 'ring':(112,23),
                'quiver':(121, 80), 'shield':(100,35),'tome':(112,43), 'tackle_box':(99,81)}[slot]
        body += crystal(x, y, 8.6, 13.3, 'edge')+flare(x-4, y-7, .7)
    if slot != 'ring':
        body = group(body, angle=([-6, 0, 7, -3, 4][n%5] + (5 if field else 0)))
    document = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 332 332" '
                f'stroke-linejoin="round" stroke-linecap="round">{table}{body}</svg>')
    data = cairosvg.svg2png(bytestring=document.encode(), output_width=996, output_height=996)
    painting = Image.open(BytesIO(data)).convert('RGBA')
    painting = painting.crop(painting.getbbox())
    painting.thumbnail((150, 150), Image.Resampling.LANCZOS)
    icon = Image.new('RGBA', (160, 160))
    icon.paste(painting, ((160-painting.width)//2, (160-painting.height)//2))
    return icon


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--slot', choices=DRAW, help='Only draw this equipment slot.')
    args = parser.parse_args()
    result = subprocess.check_output(['node', '--input-type=module', '-e', """
        import {MONSOON_BOSSES} from './src/data/monsoonHunts.js';
        import {monsoonLooks, monsoonGearId} from './src/data/monsoonLooks.js';
        const catalog = MONSOON_BOSSES.map((boss, i) => {
          const {family, slots} = monsoonLooks(i);
          if (slots.includes('quiver')) slots.push('tackle_box');
          return [family, slots.map(slot => [slot, monsoonGearId(boss.id, slot)])];
        });
        console.log(JSON.stringify(catalog));
    """], cwd=ROOT)
    number = Counter()
    for t, (family, entries) in enumerate(json.loads(result)):
        for index, (slot, item) in enumerate(entries):
            if args.slot and args.slot != slot:
                continue
            for field, name in ((False, item), (True, 'fieldwork_'+item+'_kit')):
                icon = render(t, family, slot, number[slot], field, index >= 2)
                icon.save(ROOT / 'assets' / 'icons' / ('item-'+name+'.webp'), quality=94, method=6)
            number[slot] += 1


if __name__ == '__main__':
    main()
