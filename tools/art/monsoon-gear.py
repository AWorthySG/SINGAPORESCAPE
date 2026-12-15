"""Draw the Monsoon Trails equipment illustrations.

Run with Python 3, CairoSVG, Pillow and Node.js. No source bitmaps are used.
Coordinates are on a 200-unit square, with room for loose canvas details.
Each hunt has its own enamel, lining, stones and engraved seal.
"""
from argparse import ArgumentParser
from collections import Counter
import json
from math import cos, sin, pi
from pathlib import Path
import subprocess

from item_art import item_icon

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
    # Embers, reef, paw print, fruit bat, sampan.
    ('M-10 -7 Q-9 0 -5 -1 Q2 -10 -5 -19 Q21 -8 11 10 Q0 24 -13 10 Q-20 2 -10 -7Z',
     'M-6 7 Q-4 12 2 10 Q8 6 4 -2'),
    ('M-16 -15 Q-8 -9 -7 -5 Q9 -17 19 0 Q9 17 -7 5 Q-8 9 -16 15 Q-12 0 -16 -15Z',
     'M5 -5 Q0 0 5 5 M10 -2 V-1'),
    ('M-11 6 Q0 -13 11 6 Q19 19 0 14 Q-19 19 -11 6Z M-18 -3 A4 5 0 1 1 -10 -3 A4 5 0 1 1 -18 -3 '
     'M-10 -10 A4 6 0 1 1 -2 -10 A4 6 0 1 1 -10 -10 M2 -10 A4 6 0 1 1 10 -10 A4 6 0 1 1 2 -10 '
     'M10 -3 A4 5 0 1 1 18 -3 A4 5 0 1 1 10 -3', 'M-7 8 Q-6 5 -3 4'),
    ('M-20 -8 L-11 -12 L-5 -4 V-14 L0 -10 L5 -14 V-4 L11 -12 L20 -8 Q14 -5 16 4 Q7 1 6 10 L0 15 L-6 10 Q-7 1 -16 4 Q-14 -5 -20 -8Z',
     'M-11 -6 L-7 -2 M11 -6 L7 -2 M-3 5 Q0 9 3 5'),
    ('M-19 3 Q0 10 19 3 L11 14 H-11Z M-12 0 L-2 -16 V1Z M2 -16 Q12 -11 15 0 H2Z',
     'M-9 9 H7 M5 -9 L9 -4'),
    # Charge, antlers, swoop, dock crane, mirror.
    ('M-3 -19 H13 L4 -4 H15 L-11 20 L-4 4 H-14Z', 'M1 -12 L-6 -1 H3'),
    ('M-18 -10 L-11 -7 L-11 -18 L-6 -16 L-6 -6 L0 3 L6 -6 L6 -16 L11 -18 L11 -7 L18 -10 L13 0 L8 1 L0 17 L-8 1 L-13 0Z',
     'M0 9 L-8 -2 M0 9 L8 -2'),
    ('M-20 -8 Q-6 -8 0 0 Q4 -11 20 -13 L9 3 L5 3 L7 18 L0 10 L-8 16 L-5 5Z',
     'M-11 -4 L0 6 L12 -6'),
    ('M-14 15 L-10 -5 H-17 V-12 H-9 L-6 -18 L-2 -12 H17 V-6 H-3 L3 15Z M8 -7 H12 V2 L16 5 V11 H5 V5 L8 2Z',
     'M-10 10 L-5 4 L-8 -1 M-12 -9 H5'),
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
            if t == 2:
                # A pearl in the fan of a scallop shell.
                out += path('M100 83 Q45 55 55 33 Q58 19 74 23 Q85 4 100 15 Q115 4 126 23 Q142 19 145 33 Q155 55 100 83Z','shell')
                out += pair(line('M63 39 L100 75 M79 26 L100 67', HONEY, 4))
                out += stud(100, 48, 17, 'jewel')
            elif t == 17:
                out += pair(path('M48 80 L37 12 Q81 24 90 69Z','gold'))
                out += pair(path('M52 51 L48 29 L75 55Z','jewel',INK,3))
                out += line('M56 72 L79 40 L98 67 L120 40 L144 72','edge',5)
            else:
                out = pair(feathers(75, 95, -54, 1.3) + feathers(80, 93, -89, 1.19)) + out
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
            if t == 9:
                out += wings(100, 58, 5, 1.45, 19) + crystal(100, 46, 11, 18)
            elif t == 14:
                out += path('M82 66 Q50 31 87 16 L96 5 L113 18 Q147 26 117 68Z','lining')
                out += pair(path('M100 46 L79 32 L88 49Z','jewel',INK,2))
            else:
                out += pair(path('M11 48 L47 88 L66 52 L27 123Z','jewel'))
                out += crystal(100, 45, 19, 35)
                out += pair(shine('M57 98 L65 84 M94 42 L100 28',3))
    elif family == 'plate':
        if t == 0:
            out += pair(path('M54 92 Q5 49 25 11 Q22 38 64 46Z', 'gold'))
        elif t == 10:
            out += pair(path('M62 94 Q23 86 10 15 L65 44 L95 39Z','lining'))
            out += pair(line('M22 36 L45 72 M34 41 L52 56',HONEY,4))
        else:
            out += path('M36 83 L24 19 H54 V33 H84 V14 H116 V33 H146 V19 H176 L164 83Z','gold')
            out += pair(path('M37 48 L51 47 L49 62 H39Z','lining',INK,2))
        out += path('M29 150 L25 92 Q29 32 100 32 Q171 32 175 92 L171 150 L122 178 L78 178Z')
        out += path('M34 99 L100 115 L166 99 L137 144 L100 161 L63 144Z','dark')
        out += path('M26 80 L100 101 L174 80 L178 103 L111 125 L100 158 L89 125 L22 103 Z','gold')
        out += pair(path('M33 119 L77 144 L81 179 L33 158Z'))
        if t == 10:
            out += pair(path('M27 102 L78 115 Q38 141 27 102Z','jewel',INK,3))
            out += pair(line('M43 141 L66 154 M45 153 L68 166',HONEY,3))
        elif t == 25:
            out += path('M59 132 L100 152 L141 132 L131 170 L100 190 L69 170Z','gold')
            out += pair(line('M78 148 V164 M90 153 L92 173',INK,5))
        else:
            out += pair(line('M44 137 L47 152 M57 143 L60 159 M69 150 L71 163', INK, 4.7))
        out += path('M88 87 L85 34 L100 18 L115 34 L112 87Z','gold')+shine('M43 77 Q48 59 71 50')
    else:
        if t in (6, 21):
            tine = path('M62 77 L24 41 L19 6 L34 28 L55 13 L47 42 L79 59Z','gold')
            out += pair(tine + shine('M29 29 L55 55',3))
        elif t == 18:
            out += pair(path('M31 91 L11 9 L75 57Z','lining')+path('M37 74 L24 33 L56 57Z','jewel',INK,3))
        elif t == 13:
            out += path('M45 85 Q73 4 136 2 L130 34 L164 37 L157 92Z', 'lining')
        elif t == 28:
            out += wings(100, 58, 5, 1.76, 6)
        else:
            out += path('M34 60 L55 24 Q98 40 146 24 L166 60Z','lining')
        out += path('M25 111 C25 20 136 8 174 81 L181 161 L150 182 L126 169 L78 162 L33 180 L15 150Z')
        out += path('M149 130 L165 84 L189 151 L167 146 L151 170Z','lining')
        out += path('M35 153 L53 107 Q89 57 145 108 L162 153 Q112 138 35 153Z','dark')
        out += path('M17 100 Q36 61 104 66 Q154 66 190 114 L139 98 L100 121 L65 96 L17 118Z','gold')
        out += path('M41 144 Q96 158 157 121 L150 160 Q120 194 72 169Z','lining')
        out += shine('M47 69 Q60 51 82 50 M62 152 Q78 162 117 152')
        if t == 26:
            out += path('M10 41 Q104 70 190 41 L165 81 Q100 91 34 81Z','gold')
            out += pair(line('M44 57 L53 81 M61 57 L65 81 M81 58 L83 80',INK,3))
        elif t == 13:
            out += pair(path('M37 73 L66 42 L92 62 L72 88Z','lining',INK,3))
            out += crystal(100, 46, 18, 24)
        elif t == 6 or t == 28:
            out += pair(path('M22 101 L5 57 L42 70 L61 90Z','gold'))
            out += crystal(100, 49, 12, 18)
    out += wings(100, 88, n+2*field, 1.3, 9)
    out += crest(t, 100, 87, .82)
    if field:
        out += strap('M33 83 Q88 25 167 82', 11) + pair(stud(49, 70, 6))
        out += pocket(161, 134, -12, .8) + compass(53, 115, 20)
        out += crest(t, 100, 87, .82)
    elif n == 0:
        out = feathers(114, 55, 3, 1.2) + feathers(110, 60, -24, 1.2) + out
    elif n % 3 == 1:
        out += pair(group(flourish(n), 50, 103, 22, 1.08)) + pair(stud(46, 106, 7, 'jewel'))
    else:
        out += pair(cable(26, 116, 72, 119, 28, 7, 4.3)) + crystal(100, 122, 8, 14)
    return out


def chest(t, family, n, field):
    if family == 'robes':
        # Split bell sleeves over a long, crossed front.
        out = path('M52 29 L79 25 L100 42 L121 25 L148 29 L194 131 L148 164 L141 126 L164 185 L101 195 L36 185 L59 126 L52 164 L6 131Z','lining')
        out += path('M49 41 L77 24 L100 52 L126 26 L151 42 L132 118 L147 179 L95 198 L52 178 L64 121Z')
        out += pair(path('M41 37 Q38 75 4 113 Q7 149 46 158 L57 111 L52 76Z'))
        out += pair(path('M11 101 L53 131 L46 158 Q11 153 4 127Z','gold'))
        out += pair(shine('M29 93 L39 70 M64 161 L61 176'))
        out += path('M68 30 Q108 67 130 145 L145 134 Q112 52 81 22Z','gold')
        out += path('M127 22 Q96 69 63 110 L67 132 Q113 89 142 32Z','edge')
        if t == 2:
            out += pair(stud(30,131,9,'jewel') + cable(13, 109, 52, 131, 13, 5, 4))
            out += pair(line('M76 154 L70 177 L98 185','edge',4))
        else:
            out += pair(path('M40 45 L28 9 L79 30 L69 63Z','lining')+line('M44 26 L57 40', HONEY,4))
            out += pair(line('M15 121 L25 140 L30 124 L43 148 M79 166 L98 179','jewel',5))
    elif family == 'dancewear':
        out = path('M41 45 L72 25 Q100 48 128 25 L159 45 L140 113 L176 159 L127 176 L100 194 L73 176 L24 159 L60 113Z','lining')
        out += path('M32 48 L70 26 L100 61 L130 26 L168 48 Q165 91 131 122 L154 158 L100 185 L46 158 L69 122 Q35 91 32 48Z')
        out += pair(path('M44 61 Q4 65 7 124 L31 111 L47 122 L60 86Z'))
        out += pair(path('M36 44 L68 85 L65 134 L49 151 L78 144 L86 71Z','gold',INK,3))
        if t == 4:
            out += pair(path('M66 69 Q-2 61 19 7 Q24 40 66 31 Q95 44 66 69Z','gold'))
            out += pair(group(edge_braid(0, 0, 13, 0, 4, 2), 15, 81, 59))
            out += wings(100, 166, 3, .61)
        else:
            out += pair(path('M5 34 L51 49 L63 20 L87 72 L40 92Z','gold'))
            out += pair(crystal(39, 60, 14, 24) + crystal(26, 101, 9, 17, 'edge'))
            out += crystal(100, 169, 10, 17)
    else:
        out = path('M42 52 L77 27 L100 58 L126 26 L158 53 Q162 96 133 128 L153 173 L100 195 L47 173 L67 128 Q38 96 42 52Z')
        out += path('M47 73 L100 91 L153 73 L131 116 L100 139 L69 116Z','lining')
        out += path('M39 67 L100 79 L161 67 L140 90 L100 117 L60 90Z')
        out += path('M49 77 L100 104 L151 77 L136 102 L100 121 L64 102Z','gold',INK,3)
        if family == 'plate':
            out += pair(path('M38 38 L11 70 L19 115 L49 101 L68 39Z','lining'))
            out += pair(path('M72 28 L44 14 L14 30 L3 77 L41 93 L70 70Z'))
            out += pair(path('M6 63 L44 76 L66 54 L66 76 L42 95 L1 78Z','gold',INK,3))
            out += pair(shine('M15 57 L21 37 L43 26')+stud(49, 49, 8,'jewel'))
            if t == 10:
                out += pair(path('M24 36 L12 7 L55 21 L64 55Z','gold'))
                out += pair(line('M57 155 L96 175 M56 164 L88 180', HONEY,3))
            else:
                out += pair(line('M18 69 L28 39 L40 31 M36 77 L43 57',INK,6))
                out += pair(path('M64 160 L106 157 L83 167 L99 171 L58 182 L78 170Z','jewel',INK,2))
        elif family == 'hide':
            out += pair(path('M72 26 Q16 13 7 67 Q44 72 44 105 L70 72Z','lining'))
            out += pair(path('M13 53 Q21 22 65 26 L73 51 L43 72Z'))
            out += pair(path('M12 51 L43 63 L61 56 L57 83 L35 76 L10 65Z','gold'))
            if t == 6:
                out += pair(path('M54 78 L21 55 L12 18 L27 27 L47 5 L39 41 L60 55Z','gold'))
                out += pair(line('M72 158 L95 174 L99 158', HONEY,4))
            else:
                out += pair(group(flourish(0), 60, 58, 10, 1.25))
                out += pair(cable(57, 160, 98, 166, 10, 6, 4.5))
        else:
            out += pair(path('M68 26 Q19 21 5 86 L43 100 L52 75 L67 57Z'))
            out += pair(path('M10 65 L52 82 L43 102 L4 88Z','lining'))
            out += pair(line('M10 78 L42 91 M77 151 L94 178',HONEY,4))
            if t == 8:
                out += pair(group(flourish(5), 67, 55, 6, 1.18))
                out += pair(line('M15 61 Q40 82 54 58', 'jewel',4))
            else:
                out += pair(group(flourish(6), 65, 54, 18, 1.3))
                out += pair(stud(35, 57, 10, 'jewel') + stud(25, 85, 5, 'edge'))
    out += path('M71 32 Q100 59 129 32 L137 20 Q100 39 63 20Z','gold')
    out += path('M61 123 Q100 134 139 123 L145 144 Q100 159 55 144Z','leather')
    out += pair(edge_braid(68, 134, 10, 1, 3, n))
    out += path('M87 126 H113 V151 H87Z', 'gold')+crystal(100, 138, 7, 9)
    if field:
        out += strap('M60 35 Q75 76 139 142') + pocket(142, 146, -13) + pocket(52, 144, 14, .82)
        out += compass(135, 65, 17) + crest(t, 91, 88, .9)
    else:
        if n % 2 == 0:
            out += pair(cable(36, 80, 88, 99, 20, 9, 3.6))
        out += wings(100, 79, n, 1.04, -7) + crest(t, 100, 84, 1.02)
    return out


def legs(t, family, n, field):
    if family == 'robes':
        # A continuous, fluted bell skirt with a second embroidered petticoat.
        out = path('M51 47 H149 Q157 96 194 162 Q179 186 148 176 Q100 210 52 176 Q21 186 6 162 Q43 96 51 47Z', 'lining')
        out += pair(path('M49 49 L83 55 Q75 135 49 176 Q18 177 4 150 Q36 114 49 49Z'))
        out += pair(path('M10 141 Q27 166 60 156 L49 176 Q12 175 4 150Z', 'gold', INK, 3.5))
        out += pair(shine('M54 94 Q44 123 34 133'))
        out += path('M69 49 H131 Q126 120 160 162 Q100 204 40 162 Q74 120 69 49Z')
        out += pair(path('M81 73 Q80 152 57 170 L78 174 Q93 132 81 73Z','lining','none'))
        out += path('M47 148 Q100 183 153 148 L160 162 Q100 204 40 162Z','gold',INK,3.4)
        if t == 7:  # Moon Harvest
            out += path('M115 106 A25 25 0 1 0 123 137 Q88 144 115 106Z','jewel',INK,3)
            out += crystal(116, 119, 6, 10, 'edge')
        else:
            out += pair(line('M85 144 C57 121 111 114 87 94 M72 142 Q54 133 76 117','edge',4))
            out += crystal(100, 145, 8, 13)
    elif family == 'dancewear':
        # The diagonal wrap overlaps a solid lining all the way to the hem.
        out = path('M53 37 L146 39 Q155 92 180 164 Q144 198 43 182 L21 153 Q40 129 53 37Z','lining')
        out += path('M26 148 Q95 182 173 150 L181 165 Q124 196 43 182Z','gold')
        out += path('M50 49 L149 51 Q129 128 182 147 Q132 184 49 160Z')
        out += path('M46 47 L149 48 Q131 136 25 180 L11 135 Q39 102 46 47Z')
        out += path('M44 67 L79 74 Q74 106 19 156 L11 135 Q40 94 44 67Z','lining','none')
        out += path('M15 153 Q104 123 134 58 L153 50 Q121 143 24 180Z','gold')
        out += shine('M53 101 L37 129 M99 155 L130 151')
        if t == 19:
            out += line('M120 145 L129 129 L118 125 V116 M129 129 L143 125 L145 116 M129 129 V108','jewel',5)
            out += cable(25, 175, 100, 159, 10, 8, 4)
        else:
            out += crystal(131, 135, 11, 20) + flare(128, 123, .85)
            out += group(edge_braid(0, 0, 15, 0, 4, n), 47, 156, -36)
    else:
        out = path('M46 33 H154 L179 102 L159 177 H117 L100 95 L83 177 H41 L21 102Z', 'lining')
        out += pair(path('M45 47 L98 54 L79 119 L38 139 L16 107 Q37 66 45 47Z'))
        out += pair(shine('M38 103 L58 68')+line('M77 79 L60 113', INK, 3, .45))
        if family == 'plate':
            out += pair(path('M15 98 L57 86 L95 110 L85 177 L52 195 L28 174Z','gold'))
            out += pair(path('M28 117 L84 130 L77 172 L53 184 L35 168Z'))
            out += pair(path('M10 96 L56 82 L91 99 L99 132 L55 146 L24 132Z','lining'))
            out += pair(crystal(54, 113, 19, 25) + line('M51 152 L54 172 M36 145 L39 154','edge',4))
            if t == 15:
                out += pair(path('M16 124 L4 73 L31 99 L29 78 L46 95 L33 116Z','gold'))
            else:
                out += pair(group(flourish(3), 41, 120, 44, .92))
        elif family == 'hide':
            out += pair(path('M18 112 L84 108 L91 152 L77 190 L33 187 L34 164 L22 175Z'))
            out += pair(path('M15 103 L53 117 L89 107 L87 138 L56 151 L23 139Z','gold'))
            out += pair(line('M40 170 L77 176 M40 181 L71 185','lining',5))
            if t == 11:
                out += pair(crystal(40, 131, 11, 24, 'edge') + crystal(61, 137, 13, 28))
            else:
                out += pair(line('M25 124 L42 137 L58 124 L71 135 L83 125',INK,4))
                out += pair(cable(28, 141, 85, 142, 14, 6, 5.2))
        else:
            out += pair(path('M15 101 L94 104 L79 166 L66 186 L32 184 L31 152Z'))
            out += pair(path('M27 147 L87 154 L81 173 L72 186 L29 180Z','lining'))
            out += pair(line('M35 160 L76 165 M37 171 L70 176',HONEY,3))
            if t == 3:
                out += pair(path('M15 96 L57 125 L96 102 L72 142 L42 139Z','gold'))
                out += pair(crystal(57, 119, 14, 21))
            else:
                out += pair(pocket(51, 119, 9, 1.17) + line('M19 139 L80 150','gold',6))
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
    if family == 'dancewear':
        # Crossed ankle ribbons, exposed instep, a short heel and raised toe.
        boot = path('M21 97 L62 102 L78 147 L48 144 L44 166 H19Z','lining')
        boot += path('M22 85 Q61 120 112 102 Q161 93 169 135 Q146 162 93 146 L22 117Z')
        boot += path('M16 100 Q54 104 122 137 Q166 149 168 117 Q193 167 112 161 L16 118Z','gold')
        boot += path('M16 18 L35 15 L119 117 L94 116Z M92 10 L114 17 L44 111 L23 98Z','lining')
        boot += line('M26 25 L80 90 M101 20 L48 89',HONEY,4)
        boot += oval(65, 17, 50, 11, 'gold') + oval(65, 16, 36, 5, 'dark',INK,2)
        boot += group(flourish(1 if t == 4 else 5), 134, 118, 157, .85)
        boot += cable(25, 98, 94, 121, 12, 7, 4)
    elif family == 'robes':
        boot = path('M20 21 Q50 60 100 33 L87 75 Q95 129 149 107 Q173 110 157 143 Q111 165 21 132 L14 98Z')
        boot += path('M18 109 Q80 144 118 125 L156 149 Q106 179 18 137Z','lining')
        boot += path('M6 15 Q56 56 111 20 L96 57 Q56 79 16 49Z','gold')
        boot += path('M100 127 Q158 128 155 79 Q191 117 151 150 L109 149Z', 'gold')
        boot += flare(156, 102, .75) + shine('M31 126 Q61 140 89 141')
        if t == 12:
            boot += path('M23 70 L4 9 L54 52 L81 10 L104 47 L75 80Z','lining')
            boot += line('M18 34 L32 59 M80 27 L88 46',HONEY,4)
        else:
            boot += line('M29 66 Q-2 48 24 25 Q41 12 24 2 M45 45 Q20 25 45 15', 'jewel',6)
    else:
        boot = path('M23 16 H108 L95 86 Q112 102 132 105 Q161 111 155 143 L114 154 L21 140 L19 95 L32 75Z','lining')
        boot += path('M19 126 Q81 147 155 138 L156 155 Q117 174 65 161 L52 153 L49 161 L18 153Z','dark')
        boot += path('M25 27 L109 30 L95 86 L65 104 L23 90Z')
        boot += path('M95 98 Q150 96 158 137 L118 145 L83 138Z')
        if family == 'plate':
            boot += path('M12 5 L61 23 L124 4 L112 70 L67 96 L27 70Z','gold')
            boot += path('M23 21 L62 36 L112 20 L105 57 L70 81 L30 55Z')
            boot += path('M9 102 L19 70 L46 85 L40 131 L16 125Z', 'gold')
            boot += path('M86 141 L95 86 L121 100 L105 144Z M124 146 L137 102 Q172 111 166 141Z','gold')
            boot += line('M94 118 L110 122 M147 119 L162 121', INK, 3)
            if t == 20:
                boot += path('M39 21 L54 51 L67 41 L85 70 L75 34 L62 38Z','jewel',INK,3)
            else:
                boot += group(flourish(3), 62, 44, 46, 1.12)
        else:
            boot += path('M13 9 Q67 18 118 8 L111 38 L74 50 L18 36Z','gold')
            boot += path('M21 17 L112 16 L104 31 L70 41 L25 30Z','lining',INK,2.4)
            boot += edge_braid(34, 25, 14, .3, 5, n)
            boot += path('M80 136 L86 103 L101 94 L102 116 L100 141Z','gold',INK,3.2)
            if t == 1:
                boot += line('M29 50 L53 75 L77 49 L95 64 M33 74 L56 51 L83 75 L96 51',HONEY,5)
                boot += group(flourish(3), 47, 58, 58, 1.13)
            elif t == 8:
                boot += group(flourish(5), 54, 68, 23, 1.2)
                boot += group(flourish(3), 157, 129, 17, .86)
            elif t == 16:
                boot += group(flourish(0), 36, 91, 38, 1.36)
                boot += line('M32 56 Q60 70 96 52 M28 68 Q55 81 91 64','edge',4)
                boot += cable(103, 111, 158, 126, 15, 7, 4)
            else:
                boot += path('M15 35 H112 L108 58 H18Z','leather') + stud(39, 46, 7)
                boot += path('M103 139 L118 104 Q164 102 166 141Z','gold')
                boot += line('M29 147 L28 159 M72 149 L71 161 M105 154 L104 165 M136 151 L134 162',INK,10)
            boot += shine('M114 113 Q133 111 142 125')
        boot += line('M31 111 L75 125', HONEY, 4)
    if field:
        boot += strap('M32 60 L99 93 M28 92 L93 115', 10) + pocket(30, 80, 12, .83)
    else:
        boot += cable(30, 82, 74, 85, 23, 7, 4)
    boot += crest(t, 70, 84, .93, 9)
    # Far boot at a steeper angle, lifted above the near one.
    return group(boot, 89, 2, 10+n%3, .76) + group(boot, 3, 44, -6+n%3, .87)


def vambrace(t, n, field):
    # Long forearm guard, flared at the elbow with an open wrist.
    out = path('M3 21 Q59 -4 117 21 L97 158 Q65 184 22 158Z', 'lining')
    out += path('M10 42 L59 25 L110 42 L90 140 L59 158 L28 140Z')
    out += path('M8 35 L23 40 L42 138 L25 129Z M111 35 L95 40 L77 138 L94 129Z','gold',INK,3)
    out += oval(60, 24, 57, 17, 'gold') + oval(60, 24, 45, 10,'dark',INK,2)
    out += path('M15 126 L59 144 L103 126 L99 153 Q60 180 20 153Z','gold')
    out += edge_braid(32, 149, 14, 1, 5, n)
    if t == 11:
        out += crystal(59, 95, 23, 49, 'edge') + crystal(99, 60, 13, 29)
        out += crystal(22, 60, 13, 29)
    elif t == 21:
        out += path('M54 108 L14 72 L4 31 L19 48 L28 14 L34 59 L62 79 L87 62 L99 13 L101 45 L117 24 L106 67Z','gold')
        out += group(flourish(3), 65, 114, 19, 1.17)
    else:
        out += path('M2 31 Q41 57 59 31 Q81 56 119 31 L99 63 L59 75 L21 63Z','gold')
        out += line('M28 101 L58 127 L91 103 M37 110 L37 126 M85 110 V126',HONEY,4)
    if field:
        out += strap('M19 51 L92 119 M103 48 L25 113',10) + pocket(35,119,16,.78)
    return out


def dance_cuff(t, n, field):
    # Scalloped bangles with a hollow opening and a fringe of hanging stones.
    out = path('M4 40 Q61 -6 116 40 L109 115 Q59 160 12 115Z','lining')
    out += path('M6 48 Q60 92 114 48 L109 102 Q63 135 11 102Z')
    out += oval(60, 39, 56, 27, 'gold') + oval(60, 37, 44, 17, 'dark')
    out += shine('M26 45 Q58 64 93 44',3)
    out += path('M7 94 Q58 139 113 94 L110 116 Q61 162 11 116Z', 'gold')
    if t == 9:
        out += wings(60, 90, 5, 1.33, 8)
    elif t == 14:
        out += line('M6 80 Q8 46 63 83 T112 63', INK, 17)
        out += line('M6 80 Q8 46 63 83 T112 63', 'jewel', 10)
        out += wings(60, 93, 1, 1.23, -20)
    else:
        out += wings(60, 81, 6, 1.41, 17) + flare(30, 60) + flare(99, 78, .85)
    for i, x in enumerate((22, 60, 98)):
        y = 138 if i == 1 else 122
        out += stud(x, y-6, 6, 'edge')
        out += crystal(x, y+15, 9, 18 if t != 14 else 11, 'jewel' if i == 1 else 'edge')
    if field:
        out += strap('M12 60 Q65 119 106 105',11) + pocket(95, 116, -23, .74)
    return out


def gloves(t, family, n, field):
    if family == 'hide':
        hand = vambrace(t, n, field)
    elif family == 'dancewear':
        hand = dance_cuff(t, n, field)
    else:
        # Show the articulated thumb beside four separate fingers. The
        # shorter scout gloves have open finger seams and crossed lacing.
        hand = path('M16 36 H98 L99 78 Q132 49 139 72 Q143 85 117 118 L91 132 H15 L8 97Z','lining')
        hand += path('M89 104 L116 73 Q136 54 139 74 Q141 87 111 115Z')
        hand += line('M114 83 L129 95','gold',6)
        for j, lift in enumerate((0, 12, 14, 5)):
            length = (22 if family == 'leather' else 42)+lift
            finger = path(f'M-12 0 L-10 {length} Q1 {length+13} 11 {length} L12 0Z','shell')
            if family == 'plate':
                finger += path('M-12 6 Q0 13 12 6 V26 L0 34 L-12 26Z','gold',INK,2.8)
                finger += shine('M-6 14 L-6 22',2.5)
            else:
                finger += line(f'M-8 {length-5} Q0 {length} 8 {length-5}','gold',4)
            hand += group(finger, 19+24*j, 111, (1.5-j)*6)
        hand += path('M12 43 L98 43 L107 113 L57 130 L6 108Z')
        if family == 'plate':
            hand += path('M6 89 L57 108 L104 89 L111 111 L56 133 L1 106Z','gold')
            hand += path('M1 12 L119 12 L107 57 L59 69 L8 54Z','lining')
            hand += path('M1 12 L119 12 L115 28 L5 28Z','gold')
            hand += edge_braid(23, 42, 17, 0, 5, n)
            if t == 15:
                hand += path('M6 56 L-7 5 L18 28 L26 -4 L45 57Z M74 48 L94 2 L106 25 L121 9 L106 55Z','jewel')
            elif t == 25:
                hand += path('M4 31 V3 H26 V15 H47 V3 H72 V15 H93 V3 H116 V31Z','gold')
            else:
                hand += cable(4, 5, 113, 5, 23, 6, 7)
        elif family == 'robes':
            hand += path('M1 6 Q53 43 118 6 L100 67 Q58 96 19 64Z', 'lining')
            hand += path('M1 6 Q55 46 118 6 L115 26 Q57 64 6 28Z', 'gold')
            if t == 17:
                hand += line('M14 31 L46 62 L69 33 L95 57 L111 31 M26 56 L46 33 L71 60 L95 31',HONEY,4)
            else:
                hand += wings(59, 62, 1 if t == 7 else 0, 1.28, 24)
            hand += cable(6, 93, 104, 95, 29, 9, 4)
        else:
            hand += path('M10 22 Q55 11 104 22 L98 60 L60 70 L10 54Z','leather')
            hand += line('M17 28 L37 49 L55 24 L70 52 L94 26 M18 51 L34 26 L54 51 L72 27 L92 49', HONEY, 4)
            hand += path('M7 96 L56 111 L107 95 L108 113 L57 128 L4 111Z','gold')
        if field:
            hand += strap('M17 44 L95 103 M97 37 L18 103', 10) + pocket(62, 33, -3, .8)
        else:
            hand += wings(57, 83, n, 1.12, 11)
    # Mirror only the garment. The collection seal remains upright on both.
    badge = crest(t, 59, 85, 1.04)
    left = group(hand, 118, mirror=True) + badge
    return group(hand+badge, 89, 12, -7, .82) + group(left, 19, 29, 9, .92)

def cloak(t, family, n, field):
    # The hem and drape belong to the hunt, including on fieldwork kits.
    hems = {
        0: 'Q177 113 194 141 Q173 166 144 151 Q114 193 85 167 Q43 194 6 177 Q54 118 41 63',
        3: 'L191 171 L148 155 L132 196 L99 168 L64 190 L50 160 L7 174 L40 59',
        4: 'Q153 109 197 145 L171 141 Q149 191 84 191 L92 175 Q35 192 5 150 Q47 114 40 63',
        6: 'L186 149 L169 143 L167 180 L140 165 L105 199 L65 171 L29 183 L31 149 L2 157 Q52 92 40 68',
        9: 'C240 73 189 137 156 128 Q196 197 132 182 L97 159 Q37 215 18 166 L41 133 Q-20 127 40 55',
        12: 'Q168 118 195 152 L182 145 L161 184 L146 160 L109 191 L82 171 L40 194 L53 166 L7 164 L40 63',
        13: 'Q201 144 170 157 Q173 182 137 174 Q112 209 76 179 Q39 188 37 163 Q7 162 14 139 L40 63',
        15: 'Q166 134 190 97 Q195 161 138 188 L144 161 L106 197 L92 164 Q65 201 17 173 Q37 167 34 133 L6 159 L42 57',
        18: 'Q165 95 199 177 Q151 141 142 193 Q109 152 86 195 Q52 155 3 177 Q45 99 42 57',
        19: 'Q153 130 198 138 Q181 178 136 166 Q84 211 4 165 Q58 148 39 55',
        21: 'L194 138 L168 137 L182 176 L149 158 L144 187 L109 174 L84 196 L66 170 L23 182 L34 153 L5 157 L40 60',
        24: 'L191 151 L145 141 L112 194 L67 154 L12 188 L41 60',
        27: 'C192 90 102 161 196 142 Q154 209 102 168 Q38 213 1 176 Q58 135 43 63',
        28: 'Q222 141 169 151 Q179 197 121 171 Q96 212 62 175 Q20 194 26 144 Q-14 141 40 61',
    }
    out = path('M40 59 L146 43 '+hems[t]+'Z', 'lining')
    out += path('M44 53 L141 41 Q167 101 154 135 Q112 162 89 148 Q63 171 27 151 Q57 110 44 53Z')
    out += path('M48 61 Q58 106 14 164 L48 152 Q76 106 66 59Z', 'gold', INK, 3.2)
    out += path('M78 58 L94 63 Q92 124 67 155 L49 153 Q79 123 78 58Z', SHADE, 'none', 0, .46)
    out += path('M101 65 Q124 95 112 156 L143 142 Q157 91 124 55Z', SHADE, 'none', 0, .45)
    out += path('M124 53 Q150 112 134 157 L161 138 Q166 74 141 46Z','gold',INK,3.1)
    out += shine('M77 83 Q76 112 61 135 M106 103 L106 130')
    if t == 0:
        for x, y in ((45, 162), (107, 158), (161, 144)):
            bell = stud(0, 10, 5, 'edge') + path('M-12 7 Q-8 -14 0 -12 Q8 -13 12 7Z','gold',INK,3)
            out += group(bell, x, y)
    elif t in (3, 24):
        out += line('M46 108 L113 169 L152 100 M31 141 L104 110 L161 131', 'edge', 7)
        out += crystal(104, 143, 18, 28) + flare(101, 127)
    elif t in (4, 6, 21):
        out += group(flourish(1 if t == 4 else 3), 102, 160, 24, 1.24)
        out += group(flourish(1 if t == 4 else 3), 102, 160, -24, 1.24, True)
        out += crystal(102, 151, 10, 22)
    elif t in (9, 28):
        out += pair(path('M96 134 Q22 90 34 122 Q35 142 96 134Z M92 139 Q36 144 60 164 Q76 169 92 139Z','jewel',INK,3))
        out += stud(100, 138, 10)
    elif t == 13:
        for x, y in ((61, 119), (98, 121), (135, 119), (79, 145), (117, 145)):
            out += group(path('M-18 -9 Q0 -21 18 -9 Q17 13 0 23 Q-18 14 -18 -9Z','shell',INK,3)
                         + line('M-12 0 L0 11 L12 0',HONEY,3), x, y)
    elif t in (12, 15):
        out += path('M35 155 L68 111 L63 147 L105 103 L97 145 L146 97 L124 157 L112 142 L73 165 L71 151Z','jewel',INK,3.5)
    elif t == 18:
        out += pair(path('M99 138 Q59 100 24 125 Q48 124 45 148 Q69 131 78 157 L100 147Z','lining',INK,3))
        out += stud(100, 139, 12, 'jewel')
    else:
        out += path('M38 142 Q61 164 102 132 C157 91 176 147 136 144 Q150 126 129 140 Q65 193 38 142Z','jewel',INK,3)
        out += cable(52, 136, 120, 117, 9, 7, 4)
    if family in ('robes', 'leather'):
        out += path('M35 51 C49 -10 123 -13 155 39 L170 79 L136 65 L69 80 L27 67Z','shell')
        out += path('M55 52 Q74 8 115 23 L141 51 Q96 75 55 52Z','dark')
    elif family == 'dancewear':
        out += path('M23 46 Q26 6 80 31 L100 58 Q123 -7 177 39 L158 79 L52 85Z')
        out += pair(path('M92 61 Q46 -5 18 44 Q62 46 72 82Z', 'gold'))
    elif family == 'hide':
        out += path('M22 75 L30 28 L51 41 L60 11 L100 48 L136 11 L155 41 L177 31 L176 75 L108 95Z')
        out += pair(line('M39 46 L68 69 L65 40 L93 64',HONEY,4))
    else:
        out += path('M27 52 L73 8 Q100 38 132 7 L166 62 L102 84 L25 67Z','lining')
        out += path('M71 8 Q94 32 132 7 L112 54 L87 53Z','dark')
    if field:
        out += strap('M46 45 Q108 82 151 117') + pocket(151,110,-5) + compass(59,106,19)
        out += group(flourish(n), 111, 66, -21, 1.33, True)
        out += stud(151, 58, 6,'jewel')
    else:
        out += wings(98, 65, n, 1.65, 6)
        out += pair(cable(38, 58, 95, 79, 25, 8))
    out += crest(t, 98, 65, .92)
    if n % 4 == 2 and not field:
        out += crystal(98, 113, 9, 17)
    return out


def crown_ring(t, field):
    # These rings stand on their shank. One continuous path traces the
    # outside and then the inside in reverse, leaving the finger hole open.
    band = path('M100 48 C191 43 196 194 100 194 C4 194 9 43 100 48Z '
                'M100 85 C41 85 42 174 100 174 C158 174 159 85 100 85Z', 'gold', INK, 5)
    band += path('M45 101 Q100 25 155 101 L146 123 C138 74 62 74 54 123Z', 'lining', INK, 3.5)
    band += pair(shine('M39 109 Q33 142 55 163 M65 173 L75 178', 4.5))
    band += pair(path('M29 131 L18 90 L53 52 L76 72 L54 96 L50 125Z'))
    if t == 0:    # Chiming bells
        band += pair(feathers(59, 68, -77, .88) + oval(31, 99, 13, 15, 'jewel'))
        band += pair(line('M16 103 L42 107', INK, 4) + stud(28, 115, 5))
    elif t == 2:  # Scallop lips around a large pink pearl
        shell = path('M-12 5 C-39 -66 39 -66 12 5Z', 'shell', INK, 3) + shine('M-11 -27 L-6 -14', 3)
        band += ''.join(group(shell, 100, 67, a, 1.26) for a in (-73, -37, 0, 37, 73))
        band += pair(cable(29, 73, 63, 103, 5, 4, 7))
    elif t == 6:  # Branched antler shoulders
        band += pair(path('M74 65 L31 15 L33 39 L12 26 L31 59 L13 60 L32 75 L65 84Z', 'gold'))
        band += pair(shine('M34 47 L53 65') + crystal(40, 96, 13, 21))
    elif t == 8:  # Lotus buds
        band += pair(path('M95 83 Q42 106 5 41 Q71 31 95 83Z', 'jewel'))
        band += pair(path('M87 78 Q44 68 52 8 Q95 39 87 78Z', 'shell'))
        band += pair(shine('M23 52 Q38 65 50 66') + stud(39, 96, 11, 'jewel'))
    elif t == 9:  # Orchid moth
        band += pair(path('M100 65 C8 -57 -19 56 39 66 C-10 88 43 143 89 79Z', 'shell'))
        band += pair(path('M65 54 Q14 58 21 25Z M58 71 Q25 72 40 92Z', 'jewel', INK, 3))
    elif t == 17:  # Woven handles
        band += pair(oval(40, 64, 30, 34, 'hide') + oval(40, 64, 18, 21, 'lining'))
        band += pair(strap('M39 119 Q13 71 72 53 M17 69 Q25 98 60 100', 9))
    elif t == 18:  # Fruit bats
        band += pair(path('M100 57 Q68 17 4 29 L19 49 L1 76 Q24 69 26 92 Q52 78 64 104 L99 72Z', 'lining'))
        band += pair(line('M16 37 Q64 38 86 66 M45 45 L28 82 M58 51 L53 77', '#ed98e8', 4))
    elif t == 21:  # Five wings of a meranti fruit
        wing = path('M0 10 Q-35 -33 0 -65 Q29 -13 0 10Z') + line('M0 -48 V-13', HONEY, 3)
        band += ''.join(group(wing, 100, 61, a, .94) for a in range(-144, 145, 72))
    elif t == 26:  # Saffron temple arch
        band += path('M12 65 L29 30 L68 30 L100 7 L132 30 L171 30 L188 65Z', 'lining')
        band += pair(path('M8 67 Q38 72 97 16 L100 38 Q43 99 8 67Z', 'gold'))
        band += pair(crystal(39, 86, 11, 25) + stud(41, 115, 7))
    elif t == 29:  # Star with silver tail feathers
        band += pair(path('M94 81 L2 40 L39 40 L21 13 L86 39 L100 1 L100 81Z', 'jewel'))
        band += pair(path('M4 70 L60 53 L71 71 L22 100 L35 76Z', 'edge'))
    if field:
        band += pair(strap('M26 113 L53 124 M29 134 L58 143', 8))
        band += strap('M32 87 Q65 50 99 64 Q135 50 162 87', 14)
        band += compass(153, 127, 25)
    else:
        band += edge_braid(76, 183, 12, 0, 5, t)
    if t == 2:
        band += oval(100, 57, 33, 32, 'gold') + oval(100, 54, 28, 28, '#ffaba8')
        band += oval(94, 48, 21, 19, '#ffe7dc', 'none') + flare(85, 39, 1.15)
    else:
        band += crest(t, 100, 55, 1.34 if t != 0 else 1.46)
    return group(band, angle=-9 if field else 4)


def jewel_ring(t, family, n, field):
    if t in (0, 2, 6, 8, 9, 17, 18, 21, 26, 29):
        return crown_ring(t, field)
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
    # Work in two layers. Suspend the compass *below* the enamel, including
    # the longer pine cone and owl pieces, so the needle remains readable.
    cord = f'M22 14 Q46 {69+4*(n%5)} 100 80'
    out = pair(strap(cord, 10) if field else line(cord, INK, 13)+line(cord, '#efab54', 6))
    if field:
        out += pair(path('M29 49 L52 28 L68 53 L45 67Z', 'gold') + stud(49, 48, 7, 'jewel'))
        out += pair(path('M94 137 L50 178 L53 213 L113 159Z', 'hide'))
        out += pair(line('M60 183 L79 162', HONEY, 3))
    else:
        out += pair(cable(22, 14, 93, 79, 9, 8, 6.2) + crystal(49, 47, 9, 12))
        if n % 3:
            out += pair(cable(41, 35, 96, 105, 18, 11, 3.6))
        out += path('M62 143 Q100 157 139 143 L100 192Z', 'gold')
        out += crystal(100, 174, 10, 19)
    out += oval(100, 77, 16, 22, 'gold', INK, 4.3)+oval(100, 74, 7, 11, 'lining', INK, 2.7)
    if t == 1:   # Drum with tension cords
        out += path('M39 97 L48 158 Q100 181 152 158 L161 97Z')
        out += line('M42 111 L62 157 L78 109 H127 L144 156 L158 109', HONEY, 5)
        out += oval(100, 94, 65, 20, 'gold') + oval(100, 94, 53, 12, '#fff0bc')
        out += pair(line('M18 77 L81 121', INK, 13) + line('M18 77 L81 121', '#feac48', 6) + stud(18, 77, 10))
    elif t == 4:
        out += pair(group(flourish(1), 100, 113, -25, 2.1))
        out += pair(path('M91 156 Q16 160 16 90 Q44 121 91 117Z', GLINT))
    elif t == 7:
        out += path('M128 66 C39 36 12 171 106 176 Q150 178 169 126 Q96 161 128 66Z', 'gold')
        out += pair(oval(83, 92, 11, 32, 'shell') + line('M83 72 L83 101', '#ffe6db', 5))
        out += flare(145, 92, 1.1)
    elif t == 8:
        out += group(path('M22 138 Q86 105 180 145 Q161 185 15 158Z', 'shell'), angle=3)
        out += pair(path('M95 158 Q36 143 17 74 Q66 83 100 120Z', 'jewel'))
        out += pair(shine('M34 92 Q44 111 65 124'))
    elif t in (10, 25):
        if t == 25:
            out += path('M32 115 L26 81 L173 81 L159 144 L100 170 L39 146Z', 'lining')
            out += path('M8 64 Q100 86 192 64 Q168 104 100 92 Q33 102 8 64Z', 'gold')
        else:
            out += wings(100, 104, 0, 2.29)
        out += pair(oval(72, 117, 35, 34, 'gold') + oval(72, 117, 26, 26, '#ffb92a'))
        out += pair(oval(76, 118, 13, 19, 'dark') + flare(71, 113, .75))
        out += path('M82 139 L100 127 L118 139 L100 160Z', 'gold')
    elif t == 13:
        out += pair(feathers(79, 126, -88, 1.04))
        for row in range(3):
            for col in range(3-row):
                out += group(path('M-22 -6 L0 -22 L22 -6 L0 29Z')+shine('M-9 -6 L-1 -13'), 58+42*col+row*21, 108+23*row)
    elif t == 14:
        out += oval(100, 119, 72, 43, 'shell')
        coil = 'M100 161 C-6 146 18 72 60 97 C125 133 85 160 166 127 Q192 104 173 91'
        out += line(coil, INK, 28) + line(coil, 'gold', 19) + stud(172, 91, 15, 'jewel')
    elif t == 16:
        out += path('M6 120 Q92 22 194 120 Q102 213 6 120Z', 'gold')
        out += path('M24 120 Q100 51 176 120 Q102 186 24 120Z', 'jewel')
        out += oval(100, 119, 41, 42, 'shell') + crystal(100, 119, 17, 39, 'dark') + flare(77, 101, 1.22)
    elif t == 19:
        out += pair(path('M59 147 L48 122 L21 108 L17 82 L31 82 L37 98 L51 104 L48 66 L63 70 L68 117 L94 140Z', 'shell'))
        out += path('M9 127 Q100 159 191 127 Q168 177 100 166 Q31 175 9 127Z', 'gold')
        out += line('M42 151 Q110 166 161 147', '#eb7059', 5)
    elif t == 22:
        out += pair(feathers(87, 159, -74, 1.16) + feathers(86, 135, -45, 1.25))
        out += pair(path('M102 127 L51 168 L98 151Z', 'jewel'))
    elif t == 23:
        out += pair(path('M63 67 L42 129 L60 170 H86 L73 133 L92 74Z', 'lining'))
        out += pair(path('M18 95 L28 62 H100 V76 L75 95Z', 'gold'))
        out += pair(line('M29 87 L46 69 L58 87 L75 69', INK, 4) + cable(25, 88, 25, 149, 0, 7, 5))
        out += pair(oval(26, 150, 9, 12, 'gold'))
    elif t == 28:
        petal = path('M0 5 Q-39 -26 0 -76 Q39 -26 0 5Z') + shine('M-9 -33 L-3 -50')
        out += ''.join(group(petal, 100, 120, angle, .92) for angle in range(0, 360, 45))
        out += oval(100, 120, 49, 49, 'gold')
    else:  # Falling Star
        out += pair(feathers(90, 115, -39, 1.48))
        out += path('M100 50 L123 101 L177 96 L135 131 L152 174 L100 150 L48 174 L65 131 L23 96 L77 101Z', 'gold')
    if t not in (10, 16, 25):
        out += crest(t, 100, 118, 1.24 if t in (1, 19, 23) else 1.47)
    if field:
        out += oval(100, 171, 9, 14, 'gold') + compass(100, 199, 26)
    return out


def shield(t, family, n, field):
    # The upper rim of each shield carries the relic at (100, 35).
    if n == 0:
        # Rain Reader. A pointed laksa leaf, with brass veins on enamel.
        out = path('M100 5 Q138 34 184 41 L170 81 L180 77 Q163 142 100 197 Q37 142 20 77 L30 81 L16 41 Q62 34 100 5Z', 'gold', INK, 5.5)
        out += path('M100 19 Q128 41 169 50 L155 88 L164 85 Q149 134 100 180 Q51 134 36 85 L45 88 L31 50 Q72 41 100 19Z')
        out += path('M100 22 Q128 42 166 51 L153 87 L162 87 Q145 135 100 176Z', SHADE, 'none', 0, .34)
        out += path('M100 24 L111 93 L100 182 L89 93Z', 'gold', INK, 3.5)
        out += pair(path('M38 55 Q75 56 98 87 Q60 86 38 55Z M47 98 Q81 105 95 141 Q59 129 47 98Z', 'lining', INK, 3))
        out += pair(shine('M48 61 L73 73 M59 109 L79 124', 3))
        out += pair(stud(30, 48, 5, 'edge') + stud(36, 95, 4.5, 'edge'))
        if field:
            out += pair(strap('M39 52 L100 99', 13))
            out += pocket(69, 127, 32, .86) + compass(127, 130, 19)
        else:
            out += pair(path('M35 114 Q33 128 18 138 Q39 143 48 127Z', 'edge', INK, 3.3))
            out += crystal(100, 146, 10, 17)
        return out + crest(t, 100, 88, 1.34) + shine('M47 39 Q72 33 88 21', 3.8)

    if n == 1:
        # Reed Lantern. Two amber eyes beneath the brows of a round owl.
        out = oval(100, 103, 91, 91, 'gold', INK, 5.5) + oval(100, 103, 78, 78, 'lining', INK, 4)
        out += oval(100, 103, 69, 69, 'shell', INK, 3.4)
        out += pair(stud(17, 113, 5.4, 'edge') + stud(47, 168, 5.4, 'edge'))
        out += pair(path('M27 82 Q54 49 92 81 L100 121 Q53 172 27 82Z', 'dark', INK, 3.6))
        out += pair(oval(62, 94, 21, 23, 'gold') + oval(64, 95, 12, 16, 'jewel', INK, 3)
                    + oval(66, 94, 5, 11, INK, 'none') + oval(60, 88, 4, 4, GLINT, 'none'))
        out += pair(path('M100 80 Q84 44 51 44 L16 15 Q15 57 48 68 Q79 71 100 93Z', 'gold'))
        out += pair(shine('M28 36 Q37 54 59 56', 3.5))
        out += pair(path('M46 131 L75 145 L86 167 Q54 155 46 131Z', 'edge', INK, 3.1))
        if field:
            out += strap('M34 121 Q94 194 166 122', 13)
            out += pocket(45, 143, 29, .88) + compass(150, 148, 22)
        return out + crest(t, 100, 126, 1.09) + shine('M64 26 Q78 20 89 20', 3.4)

    if n == 2:
        # Wharf Current. Riveted breakers either side of a lightning coil.
        out = path('M71 8 H129 L157 39 H186 L196 65 L172 93 L193 128 L143 174 L124 167 L100 193 L76 167 L57 174 L7 128 L28 93 L4 65 L14 39 H43Z', 'gold', INK, 5.4)
        out += path('M76 22 H124 L148 52 H178 L157 92 L177 125 L140 159 L121 152 L100 176 L79 152 L60 159 L23 125 L43 92 L22 52 H52Z', 'lining')
        out += path('M76 24 H124 L152 72 L144 124 L100 176 L56 124 L48 72Z')
        out += pair(path('M14 47 L52 47 L77 70 L66 96 L21 76Z', 'dark', INK, 4))
        out += pair(path('M17 126 L39 100 L70 112 L79 142 L56 158Z', 'dark', INK, 4))
        out += pair(line('M27 57 L33 72 M41 57 L49 79 M55 62 L63 83 M30 126 L44 110 M40 136 L53 119 M51 145 L62 132', 'edge', 5))
        out += pair(stud(17, 66, 5) + stud(57, 162, 5))
        out += oval(100, 97, 51, 51, 'gold', INK, 4.6) + oval(100, 97, 42, 42, 'lining')
        out += pair(shine('M35 44 H56 L74 23', 3))
        if field:
            out += strap('M45 44 L145 152', 13)
            out += pocket(151, 136, -32, .93) + compass(49, 124, 21)
        else:
            out += pair(path('M48 89 H68 L62 100 H76 L47 121 L53 106 H36Z', 'jewel', INK, 3))
        return out + crest(t, 100, 95, 1.36)

    # Vesper Watch. A tall battlement with a dusk sky behind its arched gate.
    out = path('M30 12 H61 V33 H82 V6 H118 V33 H139 V12 H170 V63 L160 76 V165 L100 196 L40 165 V76 L30 63Z', 'gold', INK, 5.5)
    out += path('M40 51 H160 L149 73 V157 L100 182 L51 157 V73Z')
    out += path('M63 156 V104 Q63 78 100 61 Q137 78 137 104 V156 L100 174Z', 'gold')
    out += path('M76 150 V107 Q76 84 100 75 Q124 84 124 107 V150 L100 161Z', 'dark', INK, 3)
    out += pair(line('M90 117 V152', 'edge', 4) + stud(48, 40, 5.7, 'jewel'))
    out += pair(path('M23 68 H62 V153 L43 170 L29 146Z', 'lining', INK, 4.4))
    out += pair(line('M38 83 L41 118 M50 83 V104', HONEY, 3.1))
    out += pair(shine('M38 20 H53 M58 58 H82', 3.8))
    if field:
        out += strap('M37 71 L151 142', 16)
        out += pocket(142, 141, -8, 1.02) + compass(51, 137, 23)
    else:
        out += pair(crystal(45, 138, 10, 15))
    return out + crest(t, 100, 100, 1.16)


def book(t, family, n, field):
    paper, fold, pen = '#fff0ba', '#e2a567', '#894335'
    if n == 0:
        # Pearl Census. The frilled shell on this closed ledger holds a
        # chain of pearl counters. The ribbon is tucked between leaves.
        out = path('M16 34 L142 11 L185 35 V163 L58 193 L15 170Z', 'lining', INK, 5.4)
        out += path('M47 135 L178 111 V156 L59 184 L37 173Z', paper, INK, 3.7)
        out += line('M57 173 L171 147 M103 169 L144 160', pen, 2.5)
        out += path('M116 160 L141 154 L146 193 L132 184 L119 199Z', 'jewel', INK, 3.7)
        out += path('M16 34 L141 7 L182 24 L56 54Z', 'edge')
        out += path('M16 34 L56 51 V190 L15 169Z', 'lining')
        out += path('M56 50 L184 22 V141 L56 170Z')
        for y in (49, 93, 133):
            out += group(path('M15 0 L55 18 V33 L15 16Z', 'gold', INK, 3.2) + stud(34, 17, 5, 'jewel'), y=y)
        out += path('M141 33 L183 23 V58 Q151 58 141 33Z M148 148 L184 141 V105 Q151 119 148 148Z', 'gold', INK, 3.5)
        out += path('M119 137 L70 96 Q58 74 80 73 Q79 54 101 61 Q115 41 129 58 Q147 45 151 67 Q176 64 163 87Z', 'lining', INK, 4)
        out += line('M76 83 L117 123 L95 69 M143 64 L121 122 L155 78', HONEY, 3.3)
        if field:
            out += strap('M24 143 L182 101', 13) + pocket(162, 132, -14, .92) + compass(64, 146, 23)
        else:
            out += cable(60, 113, 169, 95, 40, 9, 6.9)
        return out + crest(t, 115, 94, 1.09, -9) + shine('M28 84 V95 M81 37 L105 31', 3.7)

    if n == 1:
        # Moon Harvest. Open pages with a lunar chart on the left and
        # sweeping lines of ink on the right. A rabbit-ear marker peeks out.
        out = path('M5 54 Q58 28 100 61 Q142 28 195 54 V166 Q149 151 114 179 H86 Q51 151 5 166Z', 'lining', INK, 5.6)
        out += pair(path('M14 50 Q58 26 100 55 V166 Q63 145 14 154Z', fold, INK, 3.4))
        out += pair(line('M20 146 Q57 139 96 157', pen, 2.2))
        out += path('M84 138 H105 L102 199 L91 186 L77 196Z', 'shell', INK, 3.6)
        out += path('M118 45 Q89 -1 109 0 Q122 4 127 35 Q133 -2 147 6 Q163 18 134 44Z', 'shell')
        out += line('M110 10 L118 29 M143 15 L135 29', GLINT, 3.1)
        out += pair(path('M17 38 Q62 19 100 49 V151 Q66 125 17 138Z', paper, INK, 4.1))
        out += path('M87 43 L100 49 L110 41 L109 145 L100 151 L88 143Z', pen, 'none', 0, .22)
        out += line('M100 50 V149', pen, 3.6)
        out += pair(line('M26 47 Q58 37 85 51 M26 127 Q59 120 85 132', pen, 2.5))
        out += line('M122 65 Q143 54 172 58 M122 81 Q136 71 164 73 M122 99 Q146 87 171 92 M122 115 L145 109', pen, 4.3)
        out += crest(t, 57, 86, .99, -8) + stud(162, 111, 9, 'lining')
        if field:
            out += strap('M14 139 Q65 125 105 153 L186 125', 12)
            out += compass(153, 127, 24) + pocket(35, 141, -10, .87)
        else:
            out += pair(path('M6 133 V166 L39 159 Q19 154 6 133Z', 'gold', INK, 3.5))
            out += flare(28, 59, .77) + flare(79, 109, .65)
        return out

    if n == 2:
        # Cradle Knot. A narrow journal with laced edges, a tied cord,
        # a cat-shaped cover and an embossed paw.
        out = path('M42 20 L141 17 Q166 15 167 38 V168 Q167 187 146 189 H47 Q26 189 26 168 V43 Q26 20 42 20Z', 'lining', INK, 5)
        out += path('M42 35 H161 V174 L44 180 Q32 178 33 165 V48Z', paper, INK, 3.4)
        out += line('M54 172 L151 167 M128 45 H155 V151', pen, 2.4)
        out += path('M39 34 L56 6 L88 31 H117 L148 6 L150 137 Q150 158 129 158 L42 162 Q24 162 24 147 V51 Q24 34 39 34Z')
        out += path('M49 35 L58 19 L76 35Z M128 35 L140 21 L140 36Z', 'lining', INK, 2.8)
        out += path('M46 33 L51 161 H39 Q23 160 23 147 V52 Q23 34 46 33Z', 'leather', INK, 3)
        for y in (51, 82, 113, 140):
            out += group(path('M16 0 L52 -6 V5 L16 11Z', 'gold', INK, 3.2) + stud(50, 0, 4.3), y=y)
        out += path('M74 95 L82 32 H101 L93 94 L101 159 H80Z', 'lining', INK, 3.2)
        out += path('M23 84 Q89 67 166 85 L165 103 Q94 89 23 104Z', 'jewel', INK, 3.8)
        out += path('M131 87 C163 39 197 72 150 89 Q197 111 157 121 Q154 106 131 93Z', 'jewel', INK, 3.9)
        out += stud(143, 91, 9, 'gold') + crest(t, 91, 81, 1.02)
        out += path('M103 142 Q111 119 122 127 Q143 145 130 148 Q119 145 110 149 Q102 149 103 142Z', 'lining', INK, 2.4)
        for x, y in ((100, 125), (110, 117), (123, 116), (135, 124)):
            out += oval(x, y, 4.3, 5.5, 'lining', INK, 1.9)
        if field:
            out += strap('M39 137 L85 147', 14) + compass(58, 142, 24) + pocket(150, 156, -12, .77)
        else:
            out += line('M66 110 L65 163 Q55 182 72 193', INK, 7)
            out += line('M66 110 L65 163 Q55 182 72 193', HONEY, 3)
            out += crystal(71, 184, 9, 14)
        return out + shine('M57 55 L70 53', 3)

    # Storm Courier. A hovering book seen spine-on, with swept wings,
    # leaves caught in the wind and a pair of swallow-tail streamers.
    out = pair(path('M98 134 Q63 148 49 190 L85 165 L75 197 Q116 164 98 134Z', 'jewel'))
    out += pair(path('M99 96 C65 55 29 64 0 25 Q-7 64 26 85 L4 79 Q7 110 45 119 L18 122 Q54 157 99 129Z', 'gold', INK, 5))
    out += pair(line('M15 58 Q36 88 76 97 M21 94 Q42 108 65 110', INK, 3))
    out += pair(shine('M7 43 Q18 63 32 68 M32 128 L57 135', 3.7))
    out += path('M30 81 L100 109 L170 81 L167 144 L100 172 L33 144Z', 'lining')
    out += pair(path('M99 135 L38 112 L33 55 Q70 53 100 85Z', fold, INK, 3.9))
    out += pair(path('M100 124 L48 95 L34 30 Q83 41 100 83Z', paper, INK, 3.7))
    out += pair(path('M100 111 L68 75 L53 9 Q95 27 100 66Z', paper, INK, 3.7))
    out += pair(line('M67 25 L85 66 M47 48 L62 83', fold, 3.1))
    out += path('M33 93 L100 118 L167 93 V137 L100 161 L33 137Z')
    out += pair(line('M40 125 L82 141', HONEY, 4))
    if field:
        out += strap('M35 102 L100 132 L165 102', 12)
        out += pocket(44, 130, 22, .88) + compass(155, 131, 22)
    else:
        out += pair(crystal(45, 119, 8, 14))
    return out + crest(t, 100, 113, 1.3) + flare(72, 42, .67)


def quiver(t, family, n, field):
    # Draw each feather from a fixed point INSIDE its case, then mask
    # the foot with the front rim. Changing the fan never moves its base.
    def plume(x, angle, height, paint):
        stem = path(f'M-3 0 V-{height} H3 V0Z', 'edge', INK, 3.2)
        vane = path('M0 12 L-14 0 L-14 21 L-7 29 L-14 26 L-13 34 L0 47 L13 34 L14 26 L7 29 L14 21 L14 0Z', paint, INK, 3.8)
        vane += line('M0 0 V43 M-10 16 L0 25 L10 16 M-8 31 L0 38 L8 31', INK, 2.7)
        vane += shine('M-9 9 V14 M6 17 L10 12', 2.4)
        return group(stem + group(vane, y=-height), x, 78, angle)

    fans = [
        [(72, -19, 58, 'shell'), (101, 2, 73, 'jewel'), (129, 23, 64, 'gold')],
        [(65, -16, 59, 'shell'), (88, -6, 74, 'edge'), (113, 6, 63, 'jewel'), (136, 23, 72, 'shell')],
        [(77, -25, 64, 'gold'), (101, -11, 80, 'jewel'), (124, 6, 68, 'shell')],
        [(64, -25, 69, 'gold'), (88, -9, 57, 'shell'), (110, 9, 77, 'jewel'), (135, 27, 59, 'lining')],
    ]
    out = oval(100, 67, 56, 12, 'dark', INK, 4.5)
    out += ''.join(plume(*p) for p in fans[n])

    if n == 0:
        # Boardwalk Beat. The belly of a nipa drum and a reed sling.
        out += strap('M61 94 C-4 89 1 167 60 163', 11)
        out += path('M49 70 Q76 117 41 164 Q74 199 137 190 Q131 144 157 70Z')
        out += path('M55 103 Q95 122 150 108 L142 150 Q83 159 50 139Z', 'lining', INK, 3.3)
        out += line('M56 112 L68 144 L86 117 M116 117 L125 148 L145 114', HONEY, 4.2)
        out += path('M42 63 Q101 78 161 62 L157 85 Q96 101 44 85Z', 'gold', INK, 4.7)
        out += path('M42 146 Q76 171 140 161 L137 190 Q76 202 35 169Z', 'gold', INK, 4.6)
        out += group(edge_braid(0, 0, 13, 0, 6, n), 54, 167, 10)
        out += shine('M52 73 Q66 79 90 78', 3.6)
        if field:
            out += strap('M53 99 L141 153', 12)
            out += pocket(130, 149, 13, .88) + compass(51, 145, 21)
        else:
            out += pair(stud(56, 81, 5, 'jewel'))
        return out + crest(t, 98, 118, 1.02, 5)

    if n == 1:
        # Crystal Canopy. A tall angular case with glasshouse panes.
        out += path('M45 67 H156 L143 161 L100 196 L57 161Z')
        out += path('M52 92 L80 107 L100 181 L120 107 L148 92 L141 159 L100 194 L59 159Z', 'lining', INK, 3.7)
        out += pair(path('M60 103 L76 117 L83 159 L63 144Z', 'jewel', INK, 3.3))
        out += path('M40 57 L100 69 L160 57 L156 92 L132 86 L100 99 L68 86 L44 92Z', 'gold')
        out += pair(shine('M49 67 L86 75 M66 117 L70 135', 3))
        out += path('M53 139 L100 169 L147 139 L143 165 L100 198 L57 165Z', 'gold', INK, 4.5)
        out += pair(line('M66 156 L87 171', INK, 3.6))
        if field:
            out += strap('M48 90 L143 156', 12)
            out += pocket(137, 153, -19, .9) + compass(60, 145, 21)
        else:
            out += crystal(100, 173, 10, 15)
        return out + crest(t, 100, 120, 1.02)

    if n == 2:
        # Reef Eye. Swept fins around rows of silver-edged scales.
        out += path('M68 105 Q14 98 11 55 Q44 61 70 84Z M143 119 Q186 118 193 75 Q157 77 135 95Z', 'gold', INK, 4.2)
        out += line('M23 69 L52 88 M178 88 L155 104', INK, 3.5)
        out += path('M46 66 L154 67 C183 100 164 153 131 178 L90 177Z')
        out += path('M60 98 Q91 124 158 103 Q157 140 132 165 L94 170Z', 'lining', INK, 3.1)
        for x, y in ((80, 123), (103, 125), (126, 123), (91, 137), (115, 136)):
            out += group(path('M0 0 L23 -2 Q24 14 12 17 Q0 13 0 0Z', 'shell', INK, 2.8)
                         + shine('M5 6 Q8 13 14 12', 2.4), x, y)
        out += path('M41 60 Q91 73 159 56 L164 80 Q111 104 49 87Z', 'gold')
        out += path('M78 153 Q118 169 146 145 L142 170 L114 178 L87 177Z', 'gold')
        out += path('M108 174 Q139 163 165 183 L139 185 L151 200 Q117 200 108 174Z', 'jewel', INK, 3.9)
        out += shine('M58 71 Q75 76 93 74', 3.8)
        if field:
            out += strap('M59 101 L146 146', 13)
            out += pocket(146, 144, -16, .87) + compass(84, 148, 21)
        else:
            out += stud(154, 110, 6, 'jewel') + stud(162, 96, 4, 'edge')
        return out + crest(t, 108, 112, .97, -7)

    # Temple Seal. Upswept roof corners, a shell mosaic and a tassel.
    out += path('M48 68 H153 L138 179 Q101 196 62 179Z', 'lining')
    out += pair(path('M52 90 L88 104 L77 164 L59 148Z', 'shell', INK, 3.2))
    out += path('M25 49 Q62 70 100 61 Q138 70 175 49 L158 89 L100 97 L42 89Z', 'gold', INK, 4.9)
    out += pair(shine('M41 66 L58 73 L82 74', 3.7) + stud(49, 83, 4.3, 'jewel'))
    out += path('M53 144 L100 162 L147 144 L143 182 L100 195 L57 182Z', 'gold')
    out += pair(path('M65 160 L89 169 V181 L65 173Z', 'lining', INK, 2.4))
    out += line('M151 86 Q187 105 174 143', INK, 8) + line('M151 86 Q187 105 174 143', HONEY, 3.5)
    out += path('M174 135 L188 171 L162 164Z', 'lining', INK, 3.4) + stud(174, 135, 8)
    if field:
        out += strap('M59 144 L148 94', 13)
        out += pocket(60, 143, 15, .88) + compass(135, 145, 21)
    else:
        out += wings(100, 120, n, 1.2) + crystal(100, 175, 10, 12)
    return out + crest(t, 100, 119, 1.04)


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
        x, y = {'head':(104, 68), 'hands':(67, 63), 'feet':(67, 51), 'legs':(105, 27),
                'body':(100, 55), 'cape':(98,39), 'amulet':(101,76), 'ring':(112,23),
                'quiver':(121, 80), 'shield':(100,35),'tome':(112,43), 'tackle_box':(99,81)}[slot]
        body += crystal(x, y, 8.6, 13.3, 'edge')+flare(x-4, y-7, .7)
    if slot != 'ring':
        body = group(body, angle=([-6, 0, 7, -3, 4][n%5] + (5 if field else 0)))
    document = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 332 332" '
                f'stroke-linejoin="round" stroke-linecap="round">{table}{body}</svg>')
    return item_icon(document)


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
                icon.save(ROOT / 'assets' / 'icons' / ('item-'+name+'.webp'), lossless=True, method=6)
            number[slot] += 1


if __name__ == '__main__':
    main()
