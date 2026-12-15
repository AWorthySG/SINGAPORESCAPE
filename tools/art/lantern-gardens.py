"""Paint the harvests and living gardens of the Lantern Market.

Rebuild from the repository root with Python 3, CairoSVG and Pillow.
The runtime only needs the transparent WebPs.
"""
from io import BytesIO
from math import cos, pi, sin
from pathlib import Path
from random import Random

import cairosvg
from PIL import Image, ImageColor, ImageFilter

from item_art import item_icon

KEYS = ('lantern kingfisher kite koi orchid windmill bamboo ferry butterfly pineapple '
        'shophouse hornbill lotus thunder seashell otter compass fox rabbit sunbird '
        'firefly phoenix qilin eclipse').split()

INK = '#1b2849'
BONE = '#fff3cb'
SUN = '#ffb62e'
LEMON = '#fff38a'
BRONZE = '#b77039'
RUST = '#b3482d'
LEAF = '#5baa3b'
JADE = '#1da87b'
MOSS = '#288047'
PINE = '#17655a'
LIME = '#a9d744'
ROSE = '#f14f7e'
CORAL = '#ff7040'
CHERRY = '#cd2844'
SKY = '#37b5de'
OCEAN = '#1676ac'
TWILIGHT = '#494493'
WHITE = '#fffef9'

# A single drawing can have dozens of beads or petals. Share the paint servers
# within that drawing, never between files.
paints = {}


def mix(colour, amount):
    rgb = ImageColor.getrgb(colour)
    target = (255, 250, 200) if amount > 0 else (19, 22, 65)
    return '#%02x%02x%02x' % tuple(round(a + abs(amount)*(b-a)) for a,b in zip(rgb,target))


def shade(colour, kind='gloss'):
    ref = colour[1:] + kind
    if ref not in paints:
        if kind == 'gloss':
            tag = 'radialGradient'
            coords = 'cx="32%" cy="22%" r="81%"'
            palette = [(0,.72), (.22,.3), (.52,0), (.86,-.35), (1,-.17)]
        else:
            tag = 'linearGradient'
            coords, palette = {
                'bud': ('x2="20%" y2="96%"', [(0,.47), (.34,.12), (.69,-.08), (1,-.54)]),
                'reed': ('x2="95%" y2="8%"', [(0,-.22), (.21,.42), (.42,.07), (.84,-.38), (1,-.12)]),
                'gold': ('x2="72%" y2="88%"', [(0,-.38), (.32,.4), (.4,.76), (.56,0), (.8,-.36), (1,.4)]),
            }[kind]
        stops = ''.join(f'<stop offset="{n}" stop-color="{mix(colour,k)}"/>' for n,k in palette)
        paints[ref] = f'<{tag} id="p{ref}" {coords}>{stops}</{tag}>'
    return f'url(#p{ref})'


def place(s, x=0, y=0, a=0, k=1, h=None, alpha=1):
    return f'<g transform="translate({x} {y}) rotate({a}) scale({k} {k if h is None else h})" opacity="{alpha}">{s}</g>'


def body(d, c, w=2.1, ink=INK):
    return f'<path d="{d}" fill="{c}" stroke="{ink if w else "none"}" stroke-width="{w}"/>'


def pen(d, c, w=1.4):
    return body(d,'none',w,c)


def oval(x, y, rx, ry, c, w=1.9, ink=INK):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{ink if w else "none"}" stroke-width="{w}"/>'


def spot(x, y, r, c=WHITE):
    return oval(x,y,r,r,c,0)


def beads(points, c=WHITE):
    return ''.join(spot(x,y,r,c) for x,y,r in points)


def stem(d, c=MOSS, w=3):
    return pen(d,INK,w+2.5) + pen(d,c,w) + pen(d,mix(c,.54),w*.27)


def sparkle(x, y, r, c=WHITE):
    mark = body('M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10',c,0)
    return place(mark,x,y,11,r/10)


def radial(s, n, phase=0):
    return ''.join(place(s,a=360*j/n+phase) for j in range(n))


def star(n, r, cut, c, w=1.2):
    points = []
    for j in range(n*2):
        a = pi*j/n
        rho = cut if j%2 else r
        points.append(f'{sin(a)*rho:.2f} {-cos(a)*rho:.2f}')
    return body('M' + ' L'.join(points) + ' Z',c,w)


def save(drawing, target, size):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" '
           'width="1100" height="1100" stroke-linecap="round" stroke-linejoin="round">'
           '<defs>' + ''.join(paints.values()) + '</defs>' + drawing + '</svg>')
    paints.clear()
    if target.startswith('icons/'):
        item_icon(svg).save(Path('assets') / target, lossless=True, method=5)
        return
    # Garden patches retain the light edge that separates them from the ground.
    paint = Image.open(BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
    paint = paint.crop(paint.getbbox())
    paint.thumbnail((size*2-24,size*2-24),Image.Resampling.LANCZOS)
    layer = Image.new('RGBA',(size*2,size*2))
    layer.paste(paint,((size*2-paint.width)//2,(size*2-paint.height)//2))
    rim = layer.getchannel('A').filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.15))
    sticker = Image.new('RGBA',layer.size,'white')
    sticker.putalpha(rim)
    sticker.alpha_composite(layer)
    sticker = sticker.resize((size,size),Image.Resampling.LANCZOS)
    sticker.save(Path('assets') / target,lossless=True,method=5)


# Draw from the petiole to the tip. The two sides carry different highlights.
def blade(c=LEAF, shape=0):
    half = (
        'C16 -3 12 -24 0 -33',                       # citrus
        'Q10 -13 0 -38',                              # bamboo
        'C27 -1 17 -24 10 -27 L0 -33',                # heart
        'L7 -3 L6 -6 L12 -8 L9 -11 L14 -15 L10 -16 L13 -21 L9 -21 L10 -26 L6 -25 L0 -34',
        'C11 -4 19 -39 0 -31',                        # blunt
        'Q14 -1 15 -10 L8 -12 L18 -19 Q18 -26 8 -21 L8 -27 L0 -36',
        'Q7 -4 9 -14 T0 -32',                        # willow
    )[shape]
    piece = 'M0 0 '+half+'Z'
    s = place(body(piece,shade(c,'bud'),1.55),k=-1,h=1)
    s += body(piece,shade(mix(c,-.18),'bud'),1.55)
    s += pen('M-.9 -2 L-.9 -26',mix(c,.64),1.2)
    if shape not in (1,6):
        for side in (1,-1):
            s += place(pen('M0 -9 Q5 -11 7 -16 M0 -16 L6 -22',mix(c,.46),.95),k=side,h=1)
    return s


def leaves(x, y, a=0, k=1, c=LEAF, shape=0):
    twigs = place(blade(mix(c,-.18),shape),a=56,k=.85) + place(blade(c,shape),a=-32)
    return place(twigs,x,y,a,k)


def floret(c=BONE, core=SUN, n=5):
    petal = body('M0 2 C-13 -9 -8 -17 -2 -16 Q6 -21 8 -13 Q9 -6 0 2',shade(c,'bud'),1.35)
    petal += pen('M-4 -11 L-3 -13 M-1 -4 L-2 -7',mix(c,.78),1.6)
    return radial(petal,n,7) + oval(0,0,5,5,shade(core),1.3) + spot(-1,-2,1.5)


def gleam(x,y,a=0,k=1):
    return place(pen('M-6 4 Q-4 -1 1 -3',WHITE,3.4)+spot(6,-4,1.35),x,y,a,k)


def ball(x,y,r,c):
    jewel = oval(0,0,10,10,shade(c),1.5)
    jewel += pen('M1 7 Q5 7 7 3',mix(c,.4),1.1)
    jewel += spot(-4,-4,2)+spot(-1,-6,1)
    return place(jewel,x,y,0,r/10)


# Edible harvests. The gardens below have their own silhouettes and show the
# uncut fruit on the plant, including the pineapple crown and split nutmeg.
def gooseberry():
    lamp = body('M0 -28 C23 -28 24 -11 30 -6 Q39 6 24 20 L-22 17 C-44 3 -21 -29 0 -28',shade('#ffae31'))
    lamp += oval(0,5,21,22,shade('#ff9224'),2.4)
    lamp += gleam(-9,-4)+sparkle(6,13,5)
    for sign in (-1,1):
        wing = body('M0 -28 Q24 -26 23 -8 Q25 11 34 13 C18 19 16 11 11 -5 Q8 -17 0 -28Z',shade('#ffcc59','bud'),1.7)
        wing += pen('M9 -21 Q18 -14 19 1 L26 11 M17 -3 L21 -6 M16 -7 L13 -9','#a95327',1.15)
        lamp += place(wing,k=sign,h=1)
    lamp += body('M-13 -22 L-4 -28 L-2 -35 Q1 -37 4 -34 L3 -28 L13 -23 L5 -23 L1 -17 L-4 -23Z',shade(LEAF),1.8)
    return lamp


def cornflower():
    outer = body('M-3 -4 L-11 -23 L-10 -32 L-4 -27 L0 -37 L5 -27 L10 -32 L11 -21 L4 -6Z',shade('#2476f1','bud'),1.55)
    outer += pen('M-6 -23 L-1 -9 M0 -28 L1 -17 M6 -23 L2 -9','#93e8ff',1.5)
    head = radial(outer,10,7)
    inner = body('M0 -2 L-6 -17 L-2 -15 L0 -22 L5 -13Z',shade('#6559ed','bud'),1.5)
    head += radial(inner,12,4) + oval(0,0,10,10,shade('#463485'),1.8)
    head += radial(spot(0,-8,1.65,BONE)+spot(2,-4,1,'#71dbff'),9)
    return head + sparkle(-15,-17,5)


def star_gooseberry():
    pod = oval(0,0,15,15,shade('#bccc32'),1.5)
    lobe = body('M0 -1 Q-9 -4 -6 -12 Q-3 -20 4 -16 Q10 -12 6 -5 L1 0Z',shade('#e6df3c'),1.15,'#657436')
    pod += radial(lobe,7,9)+star(7,7,3,'#928327',.75)+spot(0,-1,2,BONE)
    return pod + gleam(-8,-9,5,.62)


def kumquat():
    c = '#ff5933'
    s = body('M-3 -22 C11 -25 20 -12 18 3 C15 31 -12 31 -18 5 Q-23 -18 -3 -22Z',shade(c))
    s += pen('M-3 19 Q10 18 13 6','#ff9b38',2)
    s += beads([(9,10,.8),(4,13,1),(11,4,1),(5,6,.8),(-7,13,1)],LEMON)
    return s + gleam(-8,-10) + place(star(5,7,3,MOSS),0,-20,31,1,.7)


def citrus(c, flesh):
    s = oval(0,0,20,20,shade(c),2)
    s += oval(0,0,17,17,BONE,1.1,mix(c,-.35))
    segment = body('M0 -2 L-5 -13 Q0 -16 5 -13Z',shade(flesh),.6,mix(c,-.24))
    segment += pen('M-1 -10 L0 -6',mix(flesh,.75),1.3)
    return s + radial(segment,8,9) + spot(0,0,2.3,BONE) + sparkle(-10,-10,4)


def vanilla():
    pod = body('M-4 -32 Q1 -36 4 -31 C7 -10 -7 9 4 23 Q9 28 5 32 C-14 26 -2 -10 -4 -32Z',shade('#804536','reed'),1.8)
    pod += pen('M-1 -28 Q1 -13 -2 2 T3 28','#f5ad65',1.4)
    return place(pod,-10,0,31,1.22) + place(pod,5,4,19,1.36)


def vanilla_flower():
    petals = radial(body('M0 0 Q-16 -13 -4 -24 Q0 -29 4 -24 Q17 -13 0 0',shade(BONE,'bud'),1.65),5)
    return petals + oval(0,5,10,9,shade(SUN),1.5) + oval(0,3,6,4,shade(RUST),1.1) + sparkle(-4,7,4)


def hibiscus():
    petal = body('M0 0 Q-21 -9 -16 -24 Q-14 -32 -8 -30 Q0 -39 6 -33 Q19 -32 15 -22 C7 -14 11 -9 0 0',shade('#ff5383','bud'),1.8)
    petal += pen('M1 -4 Q-8 -12 -9 -24 M3 -8 Q0 -16 4 -28','#b83969',1.4)
    petal += pen('M-10 -25 L-7 -27 M-3 -29 L2 -30','#ffc4b1',2.6)
    s = radial(petal,5,4)+star(5,15,6,'#962053',1.2)
    s += stem('M1 0 Q22 -17 32 -13','#ffc655',3.6)
    for x,y in [(14,-7),(18,-13),(21,-8),(25,-15),(27,-10),(32,-16),(33,-11)]:
        s += oval(x,y,2.4,2.4,shade(SUN),1)
    return s


def bamboo_shoot():
    s = body('M-22 24 Q-20 -15 -4 -32 L-5 -40 L4 -31 Q22 -8 22 24 Q0 39 -22 24Z',shade('#e2b14c','reed'))
    s += body('M-10 -18 L-17 -34 Q-4 -28 0 -11 L9 -37 L15 -16 L0 6Z',shade('#7b9c32','bud'),1.8)
    for j in range(3):
        fold = body('M-21 8 Q-21 -8 -18 -18 Q-7 -6 23 3 L21 12 Q-4 21 -21 8Z',shade(['#b7b340','#d19547','#eece76'][j],'reed'),1.9)
        fold += pen('M-17 -9 Q-13 -1 17 7 M-14 2 L-8 6 M-3 6 L5 9','#86572d',1.3)
        s += place(fold,0,-10+13*j,0,(-1)**j*(.65+.17*j),.91)
    return s + oval(0,26,21,7,shade(BONE),1.7) + pen('M-14 26 Q1 31 13 26','#d8a045',1.4)


def lime():
    s = body('M-6 -21 L-4 -25 L4 -25 L6 -21 C31 -13 27 14 5 21 L1 25 L-5 21 C-24 17 -32 -12 -6 -21',shade('#77c739'))
    s += gleam(-9,-11)+pen('M0 17 Q12 15 16 4',LIME,2.3)
    return s + beads([(5,-7,1),(7,-4,.8),(9,-10,1.2),(10,-2,.9),(-9,4,1),(-11,7,.85)],'#407732')


def ginger_flower():
    wing = body('M0 1 C-32 -10 -28 -42 -8 -28 Q-1 -20 0 -4 Q13 -41 28 -24 C40 -6 14 -6 0 1Z',shade('#fffadb','bud'))
    wing += pen('M-14 -21 Q-9 -9 0 1 Q7 -9 17 -16','#efad57',1.6)
    wing += body('M0 -2 C-7 -4 -25 -6 -19 10 Q-10 23 0 10 Q5 22 17 10 Q24 -5 0 -2Z',shade('#fff0d4'),1.9)
    wing += body('M0 -3 Q13 0 4 8 L0 5 L-6 8 Q-12 -1 0 -3',shade(SUN),1.1)
    return wing + stem('M0 2 Q-3 -20 6 -31','#ec8e31',1.8)+oval(6,-31,3,4,shade(CORAL),1.2)


def ginger_root():
    root = body('M-31 3 Q-38 -8 -31 -11 Q-25 -17 -17 -10 L-15 -5 L-3 -6 Q-6 -21 3 -22 Q15 -22 12 -9 L10 -6 Q23 -1 19 -11 Q21 -18 28 -16 Q37 -13 32 -4 Q41 9 19 14 L6 10 Q1 23 -13 18 L-17 13 Q-32 15 -31 3Z',shade('#efaf65'))
    root += pen('M-19 -9 Q-26 -4 -22 5 M-14 -3 Q-11 3 -16 11 M-4 5 Q4 6 4 11 M-1 -10 L10 -9 M14 -3 Q12 4 14 9 M25 -4 Q31 -7 33 -5','#a2553a',1.7)
    return root + gleam(-28,-6,5,.6) + gleam(1,-16,9,.6)


def pineapple_slice():
    s = body('M-36 10 L-1 -26 Q3 -31 8 -22 L36 10 L33 21 Q-4 41 -36 19Z',shade('#d9872c','bud'))
    for x in range(-30,31,10):
        s += place(body('M-6 -5 L6 -5 L7 1 L0 6 L-6 3Z',shade('#b97723'),1.15)+spot(0,1,1,LEMON),x,23-x*x*.008)
    s += body('M-36 10 L0 -28 Q3 -29 8 -22 L36 10 Q4 33 -36 10Z',shade('#ffce38'),1.9)
    for x in range(-24,25,8):
        s += pen(f'M{x/2} {-9+abs(x)/3} L{x} {15-x*x*.008}',LEMON,1.6)
    s += body('M-11 -16 L0 -28 Q3 -29 7 -23 L13 -16 Q2 -9 -11 -16Z',shade('#fff199'),1.3)
    return s + gleam(-18,5,-9,.8) + sparkle(13,6,6)


def rose():
    s = ''
    for n,r,c,angle in [(6,1,CHERRY,17),(5,.78,'#ee345b',40),(4,.5,ROSE,3)]:
        petal = body('M-12 -5 Q-28 -23 -9 -31 Q5 -40 12 -30 Q29 -27 14 -11 Q9 -6 -12 -5Z',shade(c,'bud'),2.2)
        petal += pen('M-13 -22 Q-2 -32 7 -29',mix(c,.61),2.4)
        petal += pen('M-14 -16 Q-5 -23 10 -19',mix(c,-.32),1.7)
        s += place(radial(petal,n,angle),k=r)
    return s + oval(0,0,11,10,shade(ROSE),1.65) + pen('M10 3 C0 -8 -9 -7 -5 2 Q-1 7 3 2',mix(CHERRY,-.54),2)


def nutmeg():
    s = body('M-4 -34 Q21 -34 29 -6 Q36 28 2 33 Q-29 34 -30 4 Q-28 -24 -4 -34Z',shade('#ce942b'))
    s += oval(-3,0,25,29,shade('#ffe396'),1.8)
    s += oval(-3,0,17,24,shade('#8c4531','reed'),2)
    mace = ('M-6 24 Q-24 15 -18 -6 Q-23 -17 -10 -21 L-15 -11 L-11 -5 L-12 4 Q-10 15 -5 13 '
            'Q-11 -1 -5 -5 Q-3 -12 -7 -20 Q1 -25 2 -11 L0 0 L1 10 Q9 1 6 -9 L6 -19 Q17 -8 12 3 '
            'Q14 18 5 22 L7 13 L0 19 L-2 25Z')
    s += body(mace,shade('#f23635','reed'),1.35)
    return s + pen('M-16 -11 Q-19 2 -13 12 M-3 -1 L-1 -10 M9 1 L10 -4','#ff9573',1.65) + gleam(-14,-20,6,.8)


def lotus():
    s = ''
    petal = body('M0 4 Q-25 -11 0 -36 Q23 -14 0 4',shade('#ff82ac','bud'),1.8)
    petal += pen('M0 -28 Q-6 -18 -4 -7 M1 -25 L3 -10','#ffdfda',1.5)
    for angle in [-73,73,-41,41,0]:
        s += place(petal,0,5,angle)
    s += body('M-15 0 L-8 18 L8 18 L15 0Z',shade('#d4bf33','reed'),1.6)
    s += oval(0,0,16,8,shade('#ffe05a'),1.8)
    for x,y in [(-8,-2),(0,-3),(8,-2),(-6,3),(4,2)]:
        s += oval(x,y,2.5,2,shade('#859c2d'),1.1)
    for angle in (-63,63,-24,24):
        s += place(petal,0,23,angle,1,.72)
    return s + sparkle(-13,8,4)


def stormberries():
    s = stem('M-18 -17 Q-7 -29 11 -22 L19 -34',BRONZE)
    for x,y,r in [(-12,-10,15),(11,-12,14),(18,8,12),(-13,13,14),(4,4,15),(3,24,12)]:
        s += ball(x,y,r,'#4946b8') + place(star(5,5,2,'#221a63',.9),x+5,y+4,40)
    s += body('M-2 -6 L6 -7 L1 0 L8 -1 L-2 10 L0 3 L-5 4Z',LEMON,1)
    return s + sparkle(-15,-18,5)


def sea_grape():
    s = ''
    for x,y,a,k in [(13,25,24,.96),(-4,24,-44,.81),(-2,19,-3,1.2),(1,29,64,.73),(-7,29,-67,.53)]:
        sprig = stem('M0 7 Q-7 -12 0 -48',JADE,2.5)
        for j in range(8):
            sprig += ball(-2+(-1)**j*4,-8-j*5,6-j*.25,('#1bb893','#7dce46','#279f91')[j%3])
        s += place(sprig,x,y,a,k)
    return s + sparkle(-11,-6,5) + sparkle(12,-14,4)


def river_apple():
    s = body('M-1 -23 C19 -28 14 -13 24 -1 Q37 26 18 24 Q9 32 1 24 Q-11 32 -18 25 C-32 28 -35 11 -19 -6 Q-16 -27 -1 -23Z',shade('#fc395a'))
    s += body('M-24 17 Q-14 8 -3 16 Q12 8 24 16 Q17 27 0 23 Q-19 27 -24 17',shade('#ffc195'),1.6)
    s += body('M-12 18 L-4 16 L0 12 L4 17 L14 18 L5 20 L0 24 L-5 20Z',shade('#783044'),1.2)
    return s + gleam(-7,-14,10,.83) + pen('M-15 -3 L-20 6 M6 -8 Q12 0 11 8','#ffa6a1',2.6)


def anise():
    point = body('M0 3 Q-17 -11 -8 -24 L0 -35 Q15 -12 7 -6Z',shade('#a0532d','reed'),1.8)
    point += body('M0 -5 Q-8 -12 0 -26 Q8 -15 0 -5',shade('#632a23','bud'),1.4)
    point += oval(0,-14,4.2,7,shade('#e7872e'),1.1)
    point += spot(-1,-16,1.5)
    return radial(point,8,14)+star(8,9,5,shade(BRONZE),1.35)+ball(0,0,4,'#80482b')


def persimmon():
    s = body('M-1 -22 Q28 -28 32 -6 Q34 23 0 27 Q-35 23 -32 -5 Q-30 -27 -1 -22',shade('#ff7a14'))
    s += pen('M-10 -14 Q-24 6 -6 20 M7 -14 Q19 5 6 20','#d85619',1.8)
    s += gleam(-19,-8,-8,.95)+pen('M-8 18 Q4 23 13 16','#ffb52e',2.5)
    calyx = body('M0 -2 C-4 -11 -20 -13 -25 -3 Q-13 -5 -8 3 Q-4 12 0 17 Q6 11 8 4 Q13 -3 23 -4 Q17 -14 0 -2Z',shade('#6f9427'),1.8)
    return s + place(calyx,0,-17) + stem('M-1 -20 Q-5 -26 -1 -30','#925726',4)


def moon_melon():
    s = oval(0,0,32,29,shade('#86dfc5'),2.2)
    for q in (1,-1):
        stripe = body('M0 -27 Q28 0 3 27 Q17 -4 0 -27 M8 -27 Q47 -3 9 26 Q35 1 8 -27',shade('#26998a','bud'),.9,PINE)
        s += place(stripe,k=q,h=1)
    return s + gleam(-15,-15,5,1.2) + stem('M-1 -27 Q2 -39 14 -35 T13 -30',MOSS,2.9)


def nectarine():
    s = body('M0 -21 C25 -36 42 3 15 20 Q6 28 -2 32 C-36 18 -39 -5 -21 -21 Q-11 -29 0 -21',shade('#ff9832'))
    s += body('M0 -21 C22 -28 41 3 10 24 L-2 32 Q17 13 5 0Z',shade('#fb6550','bud'),0)
    s += pen('M-6 -19 Q8 -20 10 1 Q11 13 2 23','#c74231',2)
    s += beads([(14,-11,1.4),(18,-8,.8),(21,-6,1.4),(15,-5,1),(16,1,.9),(18,7,1.3)],BONE)
    return s + gleam(-14,-10,0,1.3)+sparkle(-5,10,5)


def currants():
    s = stem('M-10 26 C-2 5 24 -28 4 -37 M-19 -15 L10 -18 L24 -6 M-24 2 L4 -3 L16 16 M-10 16 L-26 16',MOSS,2.2)
    for x,y,r in [(-18,-14,11),(8,-19,9),(24,-3,11),(-23,3,10),(18,17,9),(-8,28,11),(0,-1,13),(-23,17,7)]:
        s += ball(x,y,r,'#bed633')
        s += sparkle(x,y,r*.52,'#ffffb7')
        s += spot(x+3,y+r*.68,1.35,RUST)
    return s


def dragonfruit(cut=False):
    flame = body('M0 -33 Q-2 -44 -10 -45 L-8 -29 Q-18 -23 -21 -35 Q-21 -19 -16 -15 Q-39 10 -15 25 Q0 35 16 25 Q33 13 18 -13 Q25 -22 22 -35 L9 -24 L10 -43Z',shade('#ef265e','bud'))
    tip = body('M-7 -1 Q0 2 1 -16 Q11 -3 4 6 Q-6 9 -7 -1',shade('#94bf37','bud'),1.45)
    for x,y,a in [(-20,-6,-56),(20,-6,56),(-23,10,-65),(22,11,65),(-14,22,-75),(14,22,75)]:
        flame += place(tip,x,y,a)
    if cut:
        flame += oval(0,1,19,23,shade('#fff5cc'),1.8)
        for row in range(-3,4):
            for col in range(-3,4):
                x,y = col*5+row%2*2,row*5
                if (x/16)**2+(y/20)**2<1:
                    flame += place(oval(0,0,1,1.5,INK,0),x,y,x*15+y*7)
    else:
        for x,y,a in [(0,-16,0),(-11,-3,-22),(11,-3,22),(0,8,0),(-8,19,-18),(8,19,18)]:
            flame += place(tip,x,y,a)
    return flame + sparkle(-13,-9,6)


def citron():
    s = body('M-17 -12 Q-26 12 -9 22 L-4 29 L4 29 Q26 16 19 -10Z',shade('#8bcb36','reed'))
    for x,y,a,k in [(-14,8,-56,.83),(11,9,54,1),(-10,5,-32,1.2),(9,7,28,1.2),(3,10,9,1.13),(-6,11,-10,.94)]:
        lobe = body('M-5 -2 Q-7 -20 -2 -26 Q2 -30 -3 -37 Q-2 -43 4 -39 C15 -30 3 -25 6 -7 Q8 0 2 3',shade('#acd644','reed'),1.7)
        lobe += pen('M-2 -5 Q-3 -18 1 -24 M3 -30 L1 -35','#f6ff95',2.1)
        s += place(lobe,x,y,a,k)
    return s + gleam(-8,13,17,.7) + beads([(4,16,1.15),(7,11,.9),(9,14,.8),(0,19,.9)],MOSS)


def fig(cut=False):
    s = body('M-8 -31 Q0 -36 4 -32 C4 -20 30 -17 28 8 Q28 31 1 32 C-25 31 -37 5 -22 -11 Q-7 -23 -8 -31Z',shade('#68419e'))
    s += pen('M-4 -29 Q1 -23 -9 -9 M1 -26 Q9 -15 9 -7','#b779b6',1.9)
    if cut:
        s += body('M-2 -24 Q-1 -18 9 -13 C32 -2 26 28 2 28 Q-26 28 -22 2 Q-21 -8 -2 -24',shade(BONE),1.7)
        s += body('M-1 -14 C4 -7 18 -7 18 8 C18 28 -18 28 -17 6 Q-16 -4 -1 -14',shade('#dd324d','bud'),1.2,RUST)
        seed = pen('M2 -5 Q-2 -7 0 -12','#ff8f67',2.3)+oval(0,-11,1.5,2.4,LEMON,0)
        s += place(radial(seed,13),0,7)
        s += place(star(9,6,2.5,'#993155',.7),0,7)
    else:
        s += gleam(-13,-2,-10,1.3)+pen('M-3 -16 Q-18 13 0 24 M5 -14 Q24 8 8 24','#ae69ba',1.8)
    return s


def harvest(key):
    if key == 'lantern':
        return leaves(0,-26,-27,.85) + place(gooseberry(),a=12) + sparkle(21,20,6)
    if key == 'kingfisher':
        return leaves(1,17,187,.81,JADE,1) + cornflower()
    if key == 'kite':
        return (stem('M-18 -6 Q0 -32 24 -9 M0 -21 L9 -36',BRONZE) + leaves(8,-30,-40,.83,MOSS,4)
                + place(star_gooseberry(),-15,-3,8) + place(star_gooseberry(),15,-5,51)
                + place(star_gooseberry(),3,17,26,1.15))
    if key == 'koi':
        return leaves(-7,-17,-7,.9,MOSS)+place(kumquat(),-9,0,-14,1.27)+place(citrus(CORAL,'#ff9726'),13,10,27,1.06)
    if key == 'orchid':
        return place(vanilla(),a=12)+leaves(7,-17,54,.78)+place(vanilla_flower(),8,-19,13,.79)
    if key == 'windmill':
        return leaves(-10,3,-132,.94,MOSS,3)+hibiscus()
    if key == 'bamboo':
        return place(blade(MOSS,1),0,26,-72,1.4)+place(bamboo_shoot(),a=19)
    if key == 'ferry':
        wedge = body('M-35 -8 L35 -8 C21 33 -21 33 -35 -8Z',shade('#379444'))
        wedge += body('M-33 -9 L33 -9 Q0 34 -33 -9',shade('#fff4ac'),1.8)
        for a in (-60,-30,0,30,60):
            wedge += place(body('M-6 15 Q0 18 6 15 L0 2Z',shade('#dbe654'),1,'#edffd8'),0,-7,a,1.3,1)
        return leaves(11,-21,19,.85)+place(lime(),0,-5,32,1.14)+place(wedge,4,22,12)
    if key == 'butterfly':
        return place(ginger_root(),0,12,-16)+place(ginger_flower(),-6,-6,-12,.89)
    if key == 'pineapple':
        return leaves(15,2,18,.91,LEAF,1)+place(pineapple_slice(),a=-18)
    if key == 'shophouse':
        return leaves(0,12,154,.97,LEAF,3)+rose()
    if key == 'hornbill':
        return leaves(-1,-20,-40,1,MOSS,6)+place(nutmeg(),a=17)
    if key == 'lotus':
        return oval(0,20,36,12,shade(JADE),2.4)+lotus()
    if key == 'thunder':
        return leaves(9,-23,-52,.98,'#24959e',5)+stormberries()
    if key == 'seashell':
        return sea_grape()
    if key == 'otter':
        return leaves(0,-19,14,1.04,MOSS,4)+place(river_apple(),0,1,-10)
    if key == 'compass':
        return place(blade(MOSS,6),9,-5,39,1)+anise()
    if key == 'fox':
        return place(persimmon(),a=12)
    if key == 'rabbit':
        crescent = body('M-34 -13 Q2 15 34 -13 C28 32 -23 34 -34 -13Z',shade('#3bab7b'))
        crescent += body('M-34 -13 Q0 11 34 -13 Q8 38 -34 -13Z',shade('#ffc477'),1.7)
        crescent += pen('M-15 0 Q0 8 14 0',BONE,3.4)
        for j in range(-2,3):
            crescent += place(oval(0,0,1.75,3,shade(BONE),.76,RUST),j*6,4-j*j,j*21)
        return place(moon_melon(),-5,-4,-12)+place(crescent,10,21,15)
    if key == 'sunbird':
        return leaves(1,-20,23,1,MOSS,6)+nectarine()
    if key == 'firefly':
        return leaves(6,-26,4,.9,LEAF,5)+place(currants(),a=-6)
    if key == 'phoenix':
        return place(dragonfruit(True),a=19)
    if key == 'qilin':
        return leaves(-3,20,-141,.83,MOSS,6)+place(citron(),a=13)
    if key == 'eclipse':
        return place(fig(),-13,-6,-19,.95)+place(fig(True),11,8,19,.96)


# Processed materials have different cut edges, knots, grain, embossing and
# folding patterns. This keeps small inventory slots readable without text.
def cord(d,c,w=5):
    return pen(d,INK,w+3) + pen(d,mix(c,-.29),w) + pen(d,c,w*.7) + pen(d,mix(c,.72),w*.26)


def fibres(key):
    if key == 'lantern':
        shell = body('M0 -34 Q31 -34 27 -1 Q25 20 0 35 Q-25 20 -27 -1 Q-31 -34 0 -34Z',shade('#dd9542','reed'))
        shell += body('M0 -33 Q16 -26 11 0 L0 35 L-11 0 Q-17 -28 0 -33Z',shade('#ffc86b','reed'),1.9)
        for side in (-1,1):
            ribs = pen('M0 -33 L0 32 M1 -20 L9 -27 M1 -11 L11 -19 M1 -2 L10 -8 M1 7 L9 2 M1 17 L6 13 M15 -25 Q29 -8 7 23 M16 -17 L21 -22 M15 -9 L24 -12 M14 -2 L21 0 M11 6 L18 7','#ad5528',1.25)
            shell += place(ribs,k=side,h=1)
        shell += stem('M0 -32 Q-5 -40 4 -44',BRONZE,2.7)
        return place(shell,a=19)+sparkle(-9,-19,6)
    if key == 'kingfisher':
        paper = body('M-27 -29 L19 -29 L27 -21 L27 25 L24 30 L-24 30 L-28 26 Z',shade('#93c7ff','bud'))
        paper += pen('M-21 -24 L-21 24 L21 24 L21 -15 M-18 -24 L13 -24',OCEAN,1.6)
        paper += body('M18 -29 L27 -21 L16 -18Z',shade(BONE),1.4)
        art = place(paper,-8,1,-15)+place(paper,5,0,10)
        art += place(cornflower(),4,3,-15,.49)
        return art+sparkle(21,14,5)+beads([(-9,-17,1.7),(-4,-15,.92),(20,-11,1.3)])
    if key == 'kite':
        twine = cord('M-19 18 Q-1 39 21 24 Q38 13 27 4 Q19 2 21 10',SUN,3.8)
        for j in range(8):
            turn = oval(0,0,25,14,shade('#8bb83d','reed'),1.6)
            turn += pen('M-20 1 Q-1 18 20 1',LEMON,1.6)
            if j==7:
                turn += oval(0,0,13,6,shade('#795824'),1.8)
            twine += place(turn,0,16-j*5,3)
        twine += cord('M-23 -11 Q-8 4 24 9 M-23 3 Q-9 -7 24 -7',RUST,3.6)
        return place(twine,a=-13)+place(star(5,11,6,shade(SUN,'gold'),1.75),-3,2,9)
    if key == 'koi':
        ribbon = body('M-21 29 Q-12 16 9 6 Q31 -3 20 -16 L29 -19 Q41 4 20 13 L-5 34Z',shade('#ffba45'))
        ribbon += body('M20 3 Q-40 -16 -16 -26 L-29 -19 Q-39 -3 12 14 L21 11 L26 5Z',shade('#f5672a','bud'))
        ribbon += body('M-25 -12 Q-28 -26 25 -18 Q32 -13 33 -6 L29 -23 Q-10 -43 -29 -20 L-28 -11Z',shade('#ff7b2b'))
        ribbon += pen('M-17 -23 Q5 -32 24 -21 M-20 -6 Q-14 0 12 7 M-10 25 L1 18','#ffe7a8',2.4)
        return ribbon+beads([(10,-25,1),(13,-23,.8),(17,-24,1),(-4,3,1),(1,3,1)],CHERRY)
    if key == 'orchid':
        vine = ''
        for a,c in [(10,MOSS),(-22,LEAF),(47,'#839434')]:
            vine += place(cord('M-4 28 C-40 25 -38 -28 -3 -27 C27 -28 38 28 -5 28',c,5.5),a=a)
        vine += cord('M-19 19 Q-39 10 -28 -5 T-24 7 M8 -25 Q29 -45 34 -26 T22 -26',JADE,3.6)
        vine += leaves(5,26,111,.86,LEAF,4)
        return vine+place(vanilla_flower(),-19,-17,29,.58)
    if key == 'windmill':
        bast = ''
        for j in range(-3,4):
            strip = body('M-3 -34 Q0 -15 -4 0 L-6 33 L0 27 L4 35 L4 3 L4 -29 L1 -26Z',shade('#dfa373','reed'),1.4)
            strip += pen('M0 -19 Q3 -4 -1 24',BONE,1.3)
            bast += place(strip,j*5,2*(j%2),j*5)
        bast += cord('M-18 -4 Q0 5 19 -5 M-19 2 Q0 11 19 1',CHERRY,4)
        return place(bast,a=27)+place(hibiscus(),-1,-3,7,.4)
    if key == 'bamboo':
        s = ''
        for j in range(-2,3):
            slat = body('M-5 -37 L4 -34 L5 30 L1 36 L-4 33Z',shade('#d6c64b','reed'),1.75)
            slat += pen('M-1 -29 L0 27 M-4 -14 L4 -14 M-4 22 L3 22','#8b7331',1.25)
            slat += pen('M-3 -11 L2 -11 M-2 24 L4 24',BONE,1.5)
            s += place(slat,j*10,(j%2)*4,j*6)
        s += cord('M-23 5 L21 -3 M-18 -5 L21 9',MOSS,4.6)
        return place(s,a=-19)
    if key == 'ferry':
        sail = body('M-24 28 Q-5 -1 8 -38 Q37 4 30 29 L1 24Z',shade('#d5ef75'))
        sail += pen('M-19 23 Q6 11 25 24 M8 -30 Q10 0 -7 22',MOSS,2.1)
        sail += body('M8 -38 Q-24 5 -35 22 L-24 28 Q-1 -5 8 -38',shade('#efffbd'),1.9)
        for x,y in [(8,-27),(-25,19),(24,18)]:
            sail += oval(x,y,3,3,shade(SUN),1.2)+spot(x,y,1.4,INK)
        return sail+place(blade(JADE),9,14,16,.69)
    if key == 'butterfly':
        cocoon = body('M-14 -21 Q0 -39 15 -21 Q23 0 12 26 Q0 38 -13 25 Q-24 3 -14 -21Z',shade('#fff0a9'))
        for j in range(-3,4):
            cocoon += pen(f'M-14 {j*6-3} Q0 {j*6+10} 15 {j*6} M-12 {j*6+4} Q2 {j*6-6} 13 {j*6-6}','#cc954c',1.1)
        bow = body('M0 1 Q-34 -42 -35 -13 Q-33 -3 -22 0 Q-32 9 -21 16 Q-11 18 0 1',shade('#ffd7b1','bud'),1.8)
        bow += pen('M-6 -2 L-26 -12 M-6 3 L-19 9','#dd825a',1.8)
        return place(cocoon,a=15)+bow+place(bow,k=-1,h=1)+ball(0,1,6,SUN)+sparkle(-10,-12,5)
    if key == 'pineapple':
        thread = body('M-27 -25 L27 -25 L23 -16 L15 -15 L15 17 L23 18 L28 25 L-26 25 L-24 19 L-16 17 L-16 -16 L-24 -17Z',shade(BRONZE,'reed'))
        thread += oval(0,-25,27,7,shade('#d99742'),1.7)+oval(0,-25,11,3,shade(RUST),1.65)
        for j in range(9):
            thread += place(cord('M-17 -1 Q-3 3 17 0',('#ffd54f','#f6bb2e')[j%2],5.1),0,-16+j*4,j%3*3-3)
        thread += cord('M-16 2 Q-33 3 -30 20 T-39 31',SUN,3)
        return place(thread,a=25)+leaves(11,9,105,.47,LEAF,1)
    if key == 'shophouse':
        vellum = body('M-25 -20 Q-27 -34 -16 -34 L28 -34 Q38 -31 32 -21 L22 -21 L22 25 L-24 25Z',shade('#ffcfcb','bud'))
        vellum += body('M17 -24 Q16 -34 26 -34 Q31 -34 33 -24Z',shade('#df7374'),1.6)
        vellum += body('M-29 14 L18 14 Q10 26 20 31 L-24 31 Q-35 31 -29 14Z',shade('#f7a995'))
        vellum += pen('M-22 19 H9 M-20 -25 H11 M-19 -16 L-19 9',RUST,1.5)
        return place(vellum+place(rose(),-1,-5,0,.48),a=16)
    if key == 'hornbill':
        bark = ''
        for j in (-1,0,1):
            tube = body('M-10 -26 L-6 -30 L-3 -27 L3 -31 L9 -24 L11 27 L-9 27Z',shade('#b36136','reed'),1.8)
            tube += oval(1,27,10,5,shade('#ffca70'),1.65)+oval(3,27,5,3,shade(RUST),1.1)
            tube += pen('M-5 -21 L-4 -13 L-2 -7 L-3 3 M3 -20 L3 9 L6 18 M-4 8 L-2 21','#733739',1.65)
            bark += place(tube,j*14,4*(j%2),j*17)
        bark += cord('M-20 11 Q6 4 20 12 M-21 14 Q2 6 20 16','#efc74e',3.1)
        return place(bark,a=28)


    if key == 'lotus':
        cloud = body('M-27 17 Q-43 9 -30 -3 Q-33 -21 -16 -17 Q-14 -34 2 -28 Q15 -28 17 -16 Q37 -14 29 -1 Q44 15 25 22 Q17 34 3 26 Q-14 34 -27 17Z',shade('#ffe1ed'))
        cloud += pen('M-26 6 Q-24 -9 -9 -6 Q-6 -24 9 -18 M21 -6 Q30 3 20 10 M-13 19 Q-24 14 -10 7','#de98bc',2)
        cloud += cord('M-32 1 Q0 27 32 1 M-31 5 Q0 32 33 6',ROSE,3.6)
        return cloud+place(lotus(),0,10,0,.5)+sparkle(-9,-10,6)
    if key == 'thunder':
        sheet = body('M-26 -32 L23 -32 L30 -25 L29 27 L16 25 L13 31 L2 27 L-6 32 L-14 27 L-26 30Z',shade('#5550ac','bud'))
        sheet += pen('M-20 -25 L18 -25 M-20 -21 L-20 21 M23 -13 L23 19','#9dc8ff',1.8)
        sheet += body('M1 -19 L-13 3 L-1 1 L-10 23 L17 -6 L6 -4 L13 -19Z',shade('#93eaff','gold'),1.6)
        return place(sheet,a=-12)+sparkle(-18,-19,6)+sparkle(12,10,4)
    if key == 'seashell':
        lace = ''
        for a in range(-72,73,24):
            mesh = cord('M0 2 Q-19 -27 0 -40 Q17 -32 0 2',JADE,4)
            mesh += cord('M0 -11 Q-10 -24 0 -30 Q9 -25 0 -11','#9fe6c3',2.8)
            mesh += ball(0,-39,4.5,'#dfffff')
            lace += place(mesh,0,18,a,1,1.27-abs(a)*.003)
        return lace+cord('M-14 14 Q0 13 14 14 M-10 21 L10 21',SKY,4)+ball(0,17,7,BONE)
    if key == 'otter':
        weave = ''
        for j in range(-3,4):
            weave += place(cord('M-3 -32 Q4 0 -3 30','#a95135',5),j*8,0,j*2)
        for j in range(-3,4):
            weave += place(cord('M-30 0 Q-20 -4 0 0 T30 0','#da8f45',5),0,j*8)
            for i in range(-3,4):
                if (i+j)%2:
                    weave += place(cord('M0 -2 V2','#b55e35',4),i*8,j*8)
        return place(weave,a=-17)
    if key == 'compass':
        curl = body('M-16 16 Q-36 -14 -6 -26 Q25 -30 22 -7 Q19 12 -1 9 Q-11 6 -8 -5 L1 -8 Q-1 0 6 -1 Q14 -2 10 -11 Q4 -20 -9 -13 Q-22 -3 -7 13Z',shade('#cb7337','reed'),1.65)
        curl += pen('M-17 3 Q-23 -14 -6 -21 Q11 -25 17 -10','#ffe189',2)
        return place(curl,-14,8,-47,.93)+place(curl,13,-5,43,1.06)+place(curl,8,20,108,.89)+place(anise(),-19,20,5,.39)
    if key == 'fox':
        fold = body('M-31 -24 L0 -18 L31 -25 L31 21 L0 28 L-31 20Z',shade('#ff904c','bud'))
        fold += body('M-31 -24 L0 -18 L-23 4Z M31 -25 L0 -18 L22 4Z',shade(CORAL),1.6)
        fold += body('M-23 4 L-10 -9 L10 -9 L23 4 L0 22Z',shade('#ffd398'),1.6)
        fold += pen('M-15 3 L-8 7 M15 3 L8 7',INK,2.4)+oval(0,14,4,3,INK,0)
        fold += pen('M-26 12 L-5 22 M26 12 L6 22',LEMON,1.8)
        return place(fold,a=-7)+place(blade(MOSS,4),3,-14,55,.69)
    if key == 'rabbit':
        net = oval(0,3,29,28,shade('#83d4ac'))
        for j in range(-3,4):
            y = j*5.9
            span = (27**2-y**2)**.5
            cross = pen(f'M{-span} {y} H{span}',PINE,3.8)+pen(f'M{-span} {y} H{span}',BONE,1.7)
            net += place(cross,0,3,44)+place(cross,0,3,-44)
        net += cord('M0 -22 Q-21 -38 -8 -42 Q1 -44 0 -23 Q12 -44 19 -37 Q26 -25 0 -22','#ffbe71',4.3)
        return net+ball(0,-22,5,BONE)+sparkle(-13,-10,5)
    if key == 'sunbird':
        gauze = body('M-34 -11 Q-21 -37 -1 -24 Q18 -12 35 -28 L21 18 Q4 40 -14 25 Q-27 14 -36 22Z',shade('#ffaf8b','reed'))
        gauze += pen('M-29 -7 Q-15 -27 1 -17 Q19 -6 30 -18 M-32 14 Q-24 10 -14 19 Q4 33 20 12','#ffedd1',2.5)
        for j in range(-3,4):
            gauze += place(pen('M2 -12 L-2 13',BONE,.85),j*7,1,8,alpha=.8)
        for x,y,k in [(-17,-5,.48),(5,10,.55),(15,-5,.33)]:
            gauze += place(floret('#fff8df',CORAL),x,y,-13,k)
        return gauze + sparkle(-20,7,5)
    if key == 'firefly':
        braid = cord('M0 17 L-7 35 M0 17 L1 38 M0 19 L9 35',JADE,4.7)
        braid += cord('M0 -23 C-28 -55 27 -55 0 -22',LEAF,5)
        for j in range(10):
            loop = oval(0,0,7,14,shade([LEAF,JADE,LIME][j%3],'reed'),1.7)
            loop += pen('M-2 -8 L-3 3',LEMON,1.6)
            braid += place(loop,(-1)**j*4,-23+5*j,(-1)**j*38)
            if j%3==0:
                braid += ball((-1)**j*10,-24+j*5,4.5,SUN)
        return place(braid,a=29)+sparkle(-18,10,6)+sparkle(18,-9,6)
    if key == 'phoenix':
        peel = body('M-26 -23 Q0 4 26 -28 L31 2 Q17 37 -9 31 Q-30 19 -26 -23Z',shade('#ec3471','reed'))
        peel += body('M-26 -23 Q-7 -5 26 -28 Q1 10 -26 -23',shade('#fff8e8'),1.6)
        for x,y,a in [(-21,-2,-35),(-16,16,-57),(18,-9,26),(20,12,55),(8,24,32),(-3,9,-19)]:
            scale = body('M-9 1 Q0 -7 0 -23 Q13 -2 4 5 Q-2 10 -9 1',shade('#93c047','bud'),1.8)
            scale += pen('M0 -13 L-1 3',LEMON,1.65)
            peel += place(scale,x,y,a)
        return place(peel,a=-21)
    if key == 'qilin':
        foil = body('M-29 -23 L18 -29 L31 -4 L24 25 L-18 31 L-33 13Z',shade('#5ae4a3','gold'))
        foil += body('M-29 -23 L-5 -12 L18 -29 L15 -11 L31 -4 L11 5 L24 25 L5 17 L-18 31 L-11 12 L-33 13 L-17 1Z',shade('#b3df44','gold'),1.3)
        foil += place(blade(JADE,3),-9,17,35,1.33)
        return foil + sparkle(14,-17,8)+sparkle(-18,10,5)
    if key == 'eclipse':
        felt = body('M-27 -22 L14 -29 Q27 -3 36 16 L-7 29 Q-25 35 -32 21 Q-40 5 -27 -22Z',shade('#915286','reed'))
        felt += body('M-27 -22 Q-6 -24 -13 -5 L-8 21 L35 8 L36 16 L-9 31 Q-36 36 -33 11Z',shade('#6f458a'),1.8)
        felt += oval(-20,18,13,14,shade('#bc77a2'),1.7)+pen('M-12 23 C-8 10 -24 6 -27 16 Q-28 26 -20 23 Q-15 21 -20 17',INK,2.1)
        for j in range(7):
            felt += pen(f'M{-4+5*j} {21-j*1.5} l2 5',BONE,1.5)
        felt += body('M8 -19 Q-4 1 21 -4 C16 13 -11 3 -5 -10 Q-2 -17 8 -19Z',shade(SUN,'gold'),1.4)
        return felt + sparkle(15,-13,6)


# Garden miniatures. Work in a wider field than the inventory icons so small
# scenery (rocks, terraces, water and trellises) can wrap around the roots.
def bank(key, water=False):
    rng = Random(key)
    colour = '#42c9c1' if water else '#8fbe47'
    s = body('M-58 36 Q-59 19 -28 19 Q-11 11 10 18 Q45 14 48 28 Q66 31 54 43 Q38 55 3 52 Q-18 58 -46 48 Q-60 47 -58 36Z',shade(colour,'bud'),2.7)
    if water:
        s += pen('M-51 36 Q-45 31 -32 34 M26 39 Q45 44 50 35 M-13 48 L6 46',BONE,2.2)
    for j in range(13):
        x = rng.randrange(-50,50)
        y = rng.randrange(33,49)-abs(x)*.08
        if water:
            s += oval(x,y,4,1.8,shade('#8df6f0'),.85,OCEAN)
        else:
            s += oval(x,y,rng.randrange(4,9),rng.randrange(2,5),shade(rng.choice(['#6e9649','#c4b481','#ae7849'])),1.1)
    return s


def tuft(x,y,a=0,k=1,c=LEAF,kind=1):
    s = ''
    for angle,scale,tone in [(-57,.76,-.15),(46,.85,-.23),(-12,1,.09),(21,.73,.22)]:
        s += place(blade(mix(c,tone),kind),a=angle,k=scale)
    return place(s,x,y,a,k)


def canopy(x,y,r,c,kind=0):
    s = oval(0,0,26,21,shade(mix(c,-.24)),2)
    for j in range(9):
        s += place(blade(mix(c,(j%4-2)*.1),kind),a=j*40+7,k=.91,h=1.12 if j%2 else .92)
    return place(s,x,y,0,r/33)


def branch(d,w=8):
    return stem(d,'#995137',w)+pen(d,'#dc8d4e',w*.29)


def lush(key, limbs, nodes, c, kind, crop):
    s = bank(key)+branch(limbs)
    for x,y,r in nodes:
        s += canopy(x,y,r,c,kind)
    for x,y,r in nodes:
        s += place(crop,x,y+6,x*.47,r*.019)
    return s


def grass(x=0, y=40, k=.71):
    return tuft(x-12,y,-24,k*.81,MOSS,0)+tuft(x+9,y+1,19,k,LEAF)+place(floret(),x,y-4,-23,k*.52)


def pinwheel():
    vane = body('M0 0 L-5 -28 L12 -28 L13 -9Z',shade('#ffe8a0','bud'),1.6)
    vane += body('M0 0 L3 -18 L12 -28 L13 -9Z',shade(CORAL),1.3)
    return radial(vane,4,11)+ball(0,0,5,SUN)


def pineapple():
    fruit = oval(0,0,20,28,shade('#ffae21'),2.4)
    for j in range(-2,3):
        for i in range(-2,3):
            x = i*9+j%2*4.5
            y = j*9
            if (x/18)**2+(y/25)**2<1:
                eye = body('M-5 0 L0 -6 L5 0 L0 6Z',shade('#ffc533'),1.15,'#a65b2a')
                fruit += place(eye+spot(0,-1,1.4,RUST),x,y)
    return fruit + tuft(0,-21,0,.8,MOSS,1)+tuft(1,-16,0,.44,LEAF,0)


def pools(x,y,a,k):
    pad = body('M0 0 L-12 -11 Q-33 -8 -27 4 C-22 21 31 13 28 -2 Q26 -15 -4 -12Z',shade('#58b755'))
    for angle in (-145,-85,-23,26,93,141):
        pad += place(pen('M0 0 L0 -10','#c9e850',1.45),a=angle)
    return place(place(pad,k=1,h=.83),x,y,a,k)


def wings(x,y,a,k):
    half = body('M0 0 C-4 -17 -15 -16 -15 -8 Q-16 -1 -9 0 Q-17 7 -9 10 Q-4 12 0 0',shade(CORAL),1.6)
    half += spot(-10,-8,2,BONE)+spot(-7,5,1.5,LEMON)
    return place(half+place(half,k=-1,h=1)+pen('M0 -5 V5',INK,3),x,y,a,k)


def bird(x,y,a,k,c,beak):
    s = body('M0 4 L-29 13 L-19 -1 Q-13 -11 3 -10 Q7 -22 18 -16 Q25 -9 19 1 Q9 10 0 4Z',shade(c),2)
    s += body('M20 -11 L37 -7 L19 -5Z',shade(beak),1.7)
    s += body('M4 -5 Q0 7 -18 4 Q-12 -11 4 -5Z',shade(mix(c,-.31)),1.6)
    s += spot(13,-10,3,BONE)+spot(14,-10,1.9,INK)
    return place(s,x,y,a,k,abs(k))


def garden(key):
    if key == 'lantern':
        s = bank(key)+stem('M2 38 Q9 -28 -5 -47 Q-19 -60 -34 -31 M-3 -40 Q31 -53 35 -19 M-1 -44 Q15 -46 4 -5',MOSS,5)
        for x,y,a in [(-16,-47,-41),(17,-39,26),(9,14,50),(-6,16,-42)]:
            s += leaves(x,y,a,.97,LEAF,2)
        for x,y,a,k in [(-36,-13,3,.71),(34,-5,-4,.66),(1,10,9,.91)]:
            s += place(gooseberry(),x,y,a,k)+sparkle(x+12,y+7,5)
        return s+grass(-24,44)+tuft(34,41,28,.73)
    if key == 'kingfisher':
        s = bank(key,True)
        s += body('M-44 40 L-54 8 L-40 -4 L-23 -3 L-12 16 L7 23 L3 41Z',shade('#738da1'),2.7)
        s += pen('M-48 10 L-30 12 L-23 33 M-30 12 L-25 2','#cee7cf',2.7)
        for x,y,k in [(-15,-37,.65),(30,-23,.63),(6,-10,.75),(45,7,.47),(-11,13,.49)]:
            s += stem(f'M{x*.6} 35 Q{x-9} 4 {x} {y}',JADE,3.2)
            s += tuft(x*.63,35,x*.28,.91,JADE,1)+place(cornflower(),x,y,x,k)
        return s+bird(-43,-9,-14,.64,OCEAN,CORAL)+grass(-12,41)
    if key == 'kite':
        s = lush(key,'M-13 39 Q-24 -11 6 -43 M-11 0 L-41 -21 M-11 9 L18 -8',
                 [(-34,-15,27),(-6,-35,31),(17,-9,27),(-11,2,23)],'#67ab55',4,star_gooseberry())
        s += pen('M-4 13 Q48 42 46 -17',INK,2.6)
        s += pen('M-4 13 Q48 42 46 -17',BONE,1.3)
        kite = body('M0 -25 L18 -5 L0 25 L-18 -5Z',shade(SUN,'bud'))
        kite += body('M0 -25 L0 -5 L-18 -5Z M0 -5 L18 -5 L0 25Z',shade(CHERRY),1.5)
        s += place(kite,45,-32,13,.92)+place(star(5,8,4,BONE),45,-35)
        for x,y in [(43,6),(31,18)]:
            s += place(body('M-8 -3 L8 4 L7 -4 L-8 5Z',shade(ROSE),1.4),x,y,31)
        return s+grass(-21,42)+grass(24,43,.53)
    if key == 'koi':
        s = bank(key,True)
        s += body('M-33 31 L-56 8 L-49 30 L-58 42 L-27 38Z',shade('#fc8536'))
        s += body('M-36 10 Q-42 41 5 45 Q45 50 50 25 L45 11Z',shade('#ffeed3','bud'),2.8)
        s += body('M-27 13 Q-20 30 -5 20 Q-1 30 -13 40 L-26 35Z M19 16 Q17 25 27 32 L42 40 L47 22Z',shade(CORAL),1.5)
        s += ball(34,27,5,INK)+oval(6,11,41,10,shade('#9e553a'),2.3)
        s += stem('M6 15 L-2 -39 M1 -10 L29 -22 M3 -14 L-27 -22',BRONZE,6)
        for x,y,a,k in [(-24,-17,-22,.67),(0,-34,13,.81),(27,-14,17,.76),(-3,-3,-14,.68)]:
            s += canopy(x,y-5,24,MOSS,4)+place(kumquat(),x,y+5,a,k)
        return s+sparkle(30,-10,6)
    if key == 'orchid':
        s = bank(key)
        s += stem('M-40 33 V-36 Q0 -70 40 -36 V33 M-41 -25 H41 M-41 3 H41',BRONZE,6.5)
        s += stem('M-31 39 Q-55 10 -37 -6 Q-57 -46 -10 -47 Q48 -62 35 -12 Q45 -6 35 35',MOSS,4.3)
        for x,y,a in [(-36,17,-80),(-30,-27,-50),(4,-39,10),(34,3,44),(39,28,51)]:
            s += leaves(x,y,a,.81,JADE,4)+place(vanilla_flower(),x,y,a,.67)
        s += place(vanilla(),-11,2,-12,.78)+place(vanilla(),15,-3,-37,.65)
        return s + grass(-26,45,.89)+grass(26,43)
    if key == 'windmill':
        s = bank(key)
        s += body('M-54 32 L-43 -31 L-20 -31 L-5 32Z',shade('#f1c985','reed'),2.7)
        s += body('M-53 -21 L-30 -47 L-9 -21Z',shade(RUST))
        s += place(pinwheel(),-31,-24,18,1.06)
        for x,y,r in [(20,-23,36),(-2,7,29),(38,8,25)]:
            s += canopy(x,y,r,MOSS,3)+place(hibiscus(),x,y,x,r*.021)
        return s+tuft(-28,43,-15,.85)+grass(15,42,.73)+wings(49,-36,21,.61)
    if key == 'bamboo':
        s = bank(key)
        for x,y,a,k in [(-33,36,-11,.85),(19,39,10,1.02),(5,37,-7,.97),(36,37,19,.71)]:
            cane = stem('M0 3 V-82','#70ae37',12)
            for j in range(4):
                cane += oval(0,-20*j-19,7.5,3,shade('#b2d548'),1.5)
            cane += leaves(0,-56,-44,.94,MOSS,1)+tuft(0,-77,3,.9,LEAF,1)
            s += place(cane,x,y,a,k)
        return s+tuft(-36,41,-30,.9)+place(bamboo_shoot(),-17,12,-9,1)+place(bamboo_shoot(),14,24,18,.61)
    if key == 'ferry':
        s = bank(key,True)
        s += body('M-63 1 Q-14 25 64 4 L43 38 Q-6 51 -45 33Z',shade('#9e5334','bud'),3)
        s += pen('M-51 18 Q-12 36 52 19',SUN,3.1)
        for x in (-33,-12,10,33):
            s += oval(x,30-abs(x)*.13,4,4,shade(SKY),1.5)
        s += stem('M-25 13 V-52 M-44 -11 H-9',BRONZE,4)
        s += body('M-28 -51 L-52 -12 L-28 -13Z',shade('#fffbd1'))
        for x,y in [(8,-30),(-9,-5),(33,-5)]:
            s += canopy(x,y,29,JADE)+place(lime(),x,y+5,x,.68)
        return s + bird(-32,-46,3,-.48,BONE,SUN) + sparkle(24,-31,5)
    if key == 'butterfly':
        s = bank(key)
        for x,y,a,k in [(-32,-12,-27,.72),(8,-28,14,.96),(34,2,26,.64),(-8,13,-12,.61)]:
            s += stem(f'M{x*.81} 34 Q{x-10} 10 {x} {y}',JADE,4)
            s += tuft(x*.72,35,a,k*1.3,MOSS,6)+place(ginger_flower(),x,y,a,k)
        return s + place(ginger_root(),-12,36,7,.6)+wings(-38,-40,-21,.84)+wings(40,-22,21,.58)
    if key == 'pineapple':
        s = bank(key)
        for a in range(-80,90,20):
            s += place(blade(mix('#36924c',.12*(a%30)/30),1),0,34,a,1.75,1.83)
        s += place(pineapple(),-9,-10,-9,1.12)
        s += tuft(31,38,29,.93,MOSS)+place(pineapple(),33,7,19,.69)
        return s+tuft(-25,43,-50,.93,LEAF)+tuft(2,42,31,.82,JADE)+sparkle(3,-14,7)
    if key == 'shophouse':
        s = body('M-43 30 V-36 Q-42 -61 -21 -49 L0 -61 L21 -49 Q42 -61 43 -36 V30Z',shade('#efab86','bud'),3)
        for x in [-20,20]:
            window = body('M-15 0 V-29 Q0 -57 15 -29 V0Z',shade('#61bda1'))
            window += pen('M0 -36 V-4 M-12 -26 H12 M-12 -16 H12',PINE,2)
            s += place(window,x,-4)
        s += body('M-55 12 H55 L48 45 H-48Z',shade('#1e9c98','bud'),2.7)
        for x in range(-40,41,20):
            s += place(star(4,10,5,shade(BONE)),x,33)
        s += pen('M-48 43 H48',SUN,2.7)
        for x,y,k in [(-34,-7,.55),(7,-15,.65),(38,4,.48),(-10,6,.51)]:
            s += canopy(x,y+4,25,MOSS,3)+place(rose(),x,y,9+x,k)
        return s
    if key == 'hornbill':
        s = lush(key,'M0 39 Q18 -9 19 -41 M8 7 L-32 -13 M11 -6 L39 -23',
                 [(-30,-10,29),(0,-24,27),(32,-14,32),(12,3,22)],'#568e37',4,nutmeg())
        nest = body('M-24 -4 Q-19 14 5 12 Q17 10 24 -4Z',shade(BRONZE))
        nest += pen('M-17 -4 L9 9 M-8 -4 L15 4 M14 -4 L-7 9',BONE,1.3)
        s += place(nest,-27,-32)+bird(-28,-40,-8,.87,INK,SUN)
        s += place(oval(0,0,9,4,shade(SUN),1.2),-9,-54,12)
        return s+grass(-17,43)+grass(28,42)
    if key == 'lotus':
        s = bank(key,True)+pools(-32,25,-27,.97)+pools(31,23,13,1.09)
        s += stem('M-11 30 Q-5 -6 5 -23 M26 23 Q21 -3 39 -7 M-23 32 Q-21 -6 -38 -17',JADE,4)
        s += place(body('M0 -21 Q22 2 0 14 Q-20 3 0 -21Z',shade(ROSE)),-38,-20,-22)
        s += place(lotus(),1,-20,5,1.1)+place(lotus(),36,3,12,.62)
        return s+pools(-11,38,-4,1.13)+place(lotus(),-13,27,-9,.59)+sparkle(19,-25,7)


    if key == 'thunder':
        s = bank(key)
        s += body('M-52 37 L-60 10 L-40 -12 L-27 13 L-6 -5 L38 3 L54 37Z',shade('#687896','bud'))
        s += body('M27 -55 L10 -27 L27 -28 L14 3 L53 -37 L36 -33 L45 -55Z',shade(SUN,'gold'),2.6)
        for x,y,k in [(-15,-25,.69),(20,4,.74),(-20,11,.62)]:
            s += canopy(x,y,31,'#2c8492',5)+place(stormberries(),x,y+6,x*.6,k)
        s += pen('M-51 -34 l-5 12 M-40 -43 l-4 8 M47 -13 l-4 10',SKY,3.3)
        return s+grass(0,43,.81)+sparkle(28,-40,5)
    if key == 'seashell':
        s = bank(key,True)
        s += stem('M-29 33 Q-54 11 -46 -26 M-44 -1 L-58 -11 M-44 9 L-27 -14 M38 32 Q26 21 39 2 L54 -3 M38 2 L39 -17',CORAL,6.8)
        s += place(sea_grape(),-6,-11,-7,1.27)+place(sea_grape(),26,13,12,.75)
        for a in range(-66,70,22):
            s += place(oval(0,-10,4.9,12,shade('#ffcaab','reed'),1.3),-31,39,a)
        s += ball(-30,36,6,'#fff3ed')
        for x,y,r in [(38,-27,6),(49,-42,4),(-55,-37,4),(20,-40,4)]:
            s += ball(x,y,r,SKY)
        return s
    if key == 'otter':
        s = bank(key,True)+branch('M-46 40 Q-37 27 -36 -8 L14 -30 M-23 -15 L-25 -36 M-9 -19 L33 1',10)
        for x,y,r in [(-28,-26,27),(9,-30,29),(30,0,26),(-4,-3,26)]:
            s += canopy(x,y,r,'#28915f',4)+place(river_apple(),x,y+5,x*.36,.63)
        rock = body('M-60 41 Q-55 17 -30 21 Q-10 17 2 41 Q-24 49 -60 41Z',shade('#a99780'))
        rock += oval(-24,34,6,4,'#714a46',0)+beads([(-31,29,2),(-26,27,2),(-20,27,2),(-15,29,2)],'#714a46')
        return s+rock+tuft(-45,38,-17,.72)+place(river_apple(),25,31,76,.42)
    if key == 'compass':
        s = bank(key)+oval(0,33,56,21,shade('#9b683f'),2.6)
        s += oval(0,29,54,19,shade('#fff1a1'),2.2)+place(star(8,49,19,'#3c96a5',2.3),0,29,0,1,.34)
        s += place(star(4,39,8,CHERRY,1.8),0,29,31,1,.46)
        s += stem('M-15 24 Q-1 -4 0 -40 M-11 12 L-33 -7 M-2 -13 L28 -18',BRONZE,6)
        for x,y,a in [(-29,-6,-20),(25,-12,7),(-5,-35,11)]:
            s += canopy(x,y,30,'#52a645',6)+place(anise(),x,y,a,.67)
        return s + grass(-17,25,.52)+sparkle(35,31,6)
    if key == 'fox':
        s = lush(key,'M-6 39 Q-18 3 -6 -15 L-31 -36 M-9 -13 L25 -30 M-10 9 L26 3',
                 [(-25,-27,33),(17,-26,35),(-34,3,25),(20,-1,25)],'#8ba533',2,persimmon())
        fox = body('M-14 9 L-15 -19 L-4 -10 L5 -10 L16 -19 L14 7 L0 17Z',shade('#ea6930'))
        fox += body('M-14 6 Q-10 -3 0 7 Q11 -4 14 7 L0 17Z',BONE,1.3)
        fox += pen('M-11 -2 L-5 1 M11 -2 L5 1',INK,2.4)+spot(0,8,2.5,INK)
        return s+grass(-21,43)+place(fox,26,29,11)+tuft(44,41,33,.53)
    if key == 'rabbit':
        s = bank(key)+stem('M-48 32 Q-70 -14 -28 2 Q-7 -28 25 8 Q65 -13 49 20 Q44 30 39 22',JADE,4.2)
        s += canopy(-3,-1,40,'#4da679',5)+leaves(-32,30,-43,.91,LEAF,5)
        s += place(blade('#86bd49',6),-10,-21,-16,1.55)+place(blade('#86bd49',6),0,-21,17,1.55)
        s += place(moon_melon(),-7,1,-12,1.07)+place(moon_melon(),32,23,12,.65)
        return s+grass(-28,40,.73)+tuft(3,45,9,.55)+wings(32,-30,21,.64)
    if key == 'sunbird':
        s = bank(key)+branch('M0 43 V-42 M0 20 Q-29 20 -45 -6 M0 20 Q36 22 43 -13 M0 0 Q-23 -6 -33 -31 M0 -5 Q23 -10 25 -30')
        for x,y,r in [(-32,-24,27),(8,-34,29),(40,-8,24),(-29,9,23),(5,2,24)]:
            s += canopy(x,y,r,'#739935',6)+place(nectarine(),x,y,x*.36,r*.022)
        return s+bird(32,-31,-19,.73,SUN,INK)+grass(-25,41,.7)+grass(22,40,.57)
    if key == 'firefly':
        s = bank(key)
        for x,y in [(10,-24),(-25,-3),(31,6),(-2,15)]:
            s += canopy(x,y,29,'#166d67',5)+place(currants(),x,y+3,x*.4,.64)
        for x,y,a in [(-40,-35,-27),(40,-26,32),(-46,24,-23)]:
            bug = place(oval(0,0,4,8,shade('#ddffff'),1.3),-5,-3,-30)
            bug += place(oval(0,0,4,8,shade('#ddffff'),1.3),5,-3,30)
            bug += ball(0,4,6,SUN)+spot(0,-2,4,INK)+sparkle(0,5,5)
            s += place(bug,x,y,a)+sparkle(x+8,y+8,4,LEMON)
        return s+grass(13,44,.61)
    if key == 'phoenix':
        s = bank(key)
        for x,y,a,k in [(-24,31,-24,.87),(30,35,23,.79),(1,37,4,1.14)]:
            pad = body('M-8 0 Q-20 -17 -14 -25 Q-24 -38 -12 -43 Q-20 -61 0 -72 Q17 -60 12 -45 Q21 -34 15 -24 Q18 -9 8 0Z',shade('#2ca360','reed'),2.2)
            pad += pen('M0 -5 Q6 -17 1 -29 Q6 -48 0 -64','#a4ea79',2)
            for j in range(4):
                pad += place(star(4,4,1.8,LEMON,.75),(-1)**j*10,-12-14*j)
            s += place(pad,x,y,a,k)
        for x,y,a,k in [(-38,-5,-24,.73),(35,-7,17,.79),(1,-30,8,.93),(4,15,-12,.61)]:
            s += place(dragonfruit(),x,y,a,k)
        return s+tuft(-32,41,-33,.58)+tuft(26,43,31,.52)
    if key == 'qilin':
        s = lush(key,'M8 39 Q24 13 4 -2 Q-21 -27 2 -49 M-5 -18 L-41 -14 M8 7 L37 -16',
                 [(-29,-11,30),(5,-31,33),(32,-4,30)],'#1d9169',0,place(citron(),a=173))
        cloud = body('M-34 0 Q-34 -11 -21 -10 Q-16 -27 2 -19 Q9 -18 11 -11 Q34 -13 32 2 Q24 11 9 6 Q-21 10 -34 0',shade('#c6f5dc'),1.8)
        cloud += pen('M-18 0 Q-23 -15 -6 -13 Q4 -10 -5 -6 M13 -4 Q22 -10 24 1','#39af9b',1.9)
        return s+place(cloud,-26,31)+place(cloud,31,37,0,.82)+sparkle(14,-19,6)+sparkle(-39,6,5)
    if key == 'eclipse':
        s = bank(key)+oval(4,-13,47,47,shade('#ffbb45','gold'),2.8)
        s += oval(-1,-9,42,42,shade('#453677'),2.1)
        s += sparkle(10,-32,9)+sparkle(28,-15,5)
        s += branch('M-16 37 Q-41 14 -33 -15 L-17 -41 M-29 11 L9 12 L38 -4',9)
        for x,y,r in [(-29,-21,28),(-32,9,28),(27,-1,30),(4,17,25)]:
            s += canopy(x,y,r,'#36735b',5)+place(fig(),x,y,x*.39,r*.021)
        return s + grass(-25,42,.56)+grass(24,43,.53)


if __name__ == '__main__':
    for name in KEYS:
        save(harvest(name), f'icons/item-lantern_{name}_pick.webp', 160)
        save(fibres(name), f'icons/item-lantern_{name}_fibre.webp', 160)
        save(garden(name), f'world/obj-lantern_{name}_patch.webp', 360)

