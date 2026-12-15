"""Draw the 24 Lantern Market headdresses and their field kits.

Run python3 tools/art/lantern-head.py with CairoSVG and Pillow installed.
All shapes, including embroidery and lacquer glints, are drawn here.
"""
from pathlib import Path

from item_art import item_icon

OUT = Path(__file__).resolve().parents[2] / 'assets' / 'icons'
INK, NIGHT, W = '#22213f', '#37305b', '#fff9e6'
GOLD, COPPER, SAFFRON = '#ffbe29', '#ba562d', '#ffeb65'
RED, RUBY, PEACH = '#f5413d', '#ad2453', '#ff8660'
PINK, ROSE, LILAC, VIOLET = '#ff95c5', '#e74887', '#b58bff', '#7740af'
JADE, AQUA, BLUE, SKY = '#0aaf8d', '#55eff5', '#2365c5', '#42aff5'
MINT, LEAF, PINE = '#9df1b6', '#72c844', '#138764'
CREAM, STRAW, BROWN, FUR = '#ffe7b0', '#e8a952', '#98462c', '#cc753e'
defs = {}


def blend(colour, light, t):
    a, b = [bytes.fromhex(c[1:]) for c in (colour, light)]
    return '#' + ''.join(f'{round(x*(1-t)+y*t):02x}' for x, y in zip(a, b))


def glaze(colour):
    if colour in (INK, W, 'none'):
        return colour
    key = 's' + colour[1:]
    if key not in defs:
        bands = [(0, W, .84), (25, W, .34), (48, W, .02), (69, INK, .14),
                 (70, INK, .36), (91, INK, .57), (100, LILAC, .22)]
        stops = ''.join(f'<stop offset="{k}%" stop-color="{blend(colour,c,t)}"/>' for k,c,t in bands)
        defs[key] = f'<radialGradient id="{key}" cx="31%" cy="18%" r="94%">{stops}</radialGradient>'
    return f'url(#{key})'


def stroke(width, edge):
    return f'stroke="{edge if width else "none"}" stroke-width="{width}"'


def p(d, c, w=3.25, edge=INK):
    return f'<path d="{d}" fill="{glaze(c)}" {stroke(w, edge)}/>'


def line(d, colour=INK, w=2):
    return p(d, 'none', w, colour)


def oval(x, y, a, b, c, w=2.6, edge=INK):
    return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{glaze(c)}" {stroke(w, edge)}/>'


def bead(x, y, r=4, c=GOLD):
    return oval(x,y,r,r,c,min(2,r*.4)) + oval(x-r*.28,y-r*.29,r*.28,r*.21,W,0)


def at(shape, x=0, y=0, a=0, s=1, sy=None):
    return f'<g transform="translate({x} {y}) rotate({a}) scale({s} {s if sy is None else sy})">{shape}</g>'


def both(part):
    return at(part,s=-1,sy=1) + part


def glint(x,y,r=7):
    return at(p('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10',W,0), x,y,0,r/10)


def jewel(x,y,c,a=0,s=1):
    shape = p('M0 -15 L12 -1 0 15 -12 -1Z',GOLD,2.2)
    shape += p('M0 -10 L8 -1 0 10 -8 -1Z',c,1.6)
    shape += p('M0 -9 L-2 0 -7 -1Z',W,0) + line('M0 8 L-2 1 6 -1',W,1.1)
    return at(shape,x,y,a,s)


def star(x,y,c=GOLD,s=1,a=0):
    shape = p('M0 -16 L5 -5 17 -5 8 3 10 14 0 8 -10 14 -8 3 -17 -5 -5 -5Z',c,2.4)
    return at(shape+line('M-9 -3 L-3 -3 0 -10',W,2.3),x,y,a,s)


def blade(x,y,a,w,h,c):
    leaf = p('M0 0 Q-30 -25 0 -64 Q30 -25 0 0Z',c,2.8)
    leaf += line('M0 -4 Q-5 -23 0 -46',INK,2) + line('M-9 -30 Q-9 -42 0 -55',W,2.2)
    return at(leaf,x,y,a,w/30,h/64)


def plume(x,y,a,h,c):
    quill = p('M0 0 C-21 -7 -13 -30 -11 -36 L-6 -29 Q-15 -57 13 -74 Q20 -51 12 -36 L18 -41 Q22 -27 8 -16 L15 -19 Q12 -4 0 0Z',c,3.3)
    quill += line('M-4 6 Q5 -10 7 -48 M1 -11 L-6 -23 M3 -20 L12 -28 M5 -31 L0 -42',INK,1.85)
    quill += line('M-6 -40 Q-7 -53 8 -65',W,3.8)
    return at(quill,x,y,a,h/74)


def tie(x,y,c,a=0,s=1):
    tassel = line('M0 -2 L0 12',INK,4) + line('M0 -2 L0 12',GOLD,1.6)
    tassel += p('M-3 9 Q-10 18 -9 31 L0 34 9 31 Q9 12 3 9Z',c,2.6)
    tassel += line('M-2 15 L-4 28 M2 16 L3 31',CREAM,1.6) + bead(0,9,5)
    return at(tassel,x,y,a,s)


def band(c=GOLD):
    return (p('M-49 9 Q-7 20 49 9 L45 27 Q8 42 -45 27Z',c)
            + line('M-40 23 Q0 35 39 23',W,2.2))


def bowl(c,trim):
    return (p('M-48 18 Q-47 -25 -12 -31 Q32 -40 45 -1 L49 19 Q4 35 -48 18Z',c)
            + line('M-38 0 Q-31 -17 -13 -22',W,4)
            + line('M-4 -30 Q24 -14 22 17',INK,2) + band(trim))


def visor(c):
    return (p('M-48 13 Q1 27 48 11 Q46 27 21 35 Q-23 51 -60 34 Q-71 26 -48 13Z',c)
            + line('M-57 32 Q-32 38 -12 31 M-37 24 L-21 25',W,2.3))


def hood(c,inner):
    return (p('M-52 47 Q-58 30 -50 -10 C-45 -61 38 -68 49 -15 L57 43 Q51 51 28 50 Q8 32 -27 49 Q-40 54 -52 47Z',c)
            + p('M-37 42 C-48 -20 20 -37 32 11 L36 44 Q0 30 -37 42Z',inner)
            + line('M-43 24 C-42 -26 19 -46 38 2',CREAM,4)
            + line('M-40 -16 Q-34 -33 -18 -37',W,4))


def lamp(x,y,r,c=RED):
    shape = oval(0,0,24,23,c,3.2)
    shape += oval(0,0,13,23,c,2) + line('M0 -22 L0 22',RUBY,1.8)
    shape += p('M-13 -24 L13 -24 13 -19 -13 -19Z M-13 20 L13 20 13 26 -13 26Z',GOLD,2.5)
    shape += line('M-17 -9 L-18 -1 M-8 -12 L-9 -6',W,3) + jewel(0,4,RED,0,.55)
    return at(shape,x,y,0,r/24)


def lantern(field):
    if field:
        out = both(tie(49,27,RUBY)) + bowl(JADE,RED)
        out += p('M-62 16 Q-50 1 -6 -7 Q42 -8 64 15 Q45 35 6 24 Q-41 30 -62 16Z',GOLD)
        out += both(lamp(49,16,16)) + line('M-22 12 Q-6 8 16 9',W,3)
        out += p('M-10 -31 L-20 -48 0 -43 16 -54 12 -34Z',PEACH) + jewel(0,-30,RED)
        return out
    out = line('M-11 -47 C-26 -70 23 -74 11 -47',INK,7) + line('M-11 -47 C-26 -70 23 -74 11 -47',GOLD,3)
    out += tie(45,18,RED,-8,1.2) + oval(0,-11,54,39,RED,3.5)
    out += oval(0,-11,37,39,RED,2.4) + oval(0,-11,15,39,RED,2.1)
    out += p('M-22 -52 L21 -52 26 -42 Q0 -37 -26 -43Z',GOLD)
    out += line('M-42 -20 Q-38 -29 -30 -33 M-26 -24 L-23 -30',W,4)
    return out + band(GOLD) + both(bead(32,22,4,RUBY)) + jewel(0,16,RUBY,0,1.3)


def kingfisher(field):
    if field:
        out = bowl(BLUE,PEACH) + visor(JADE)
        out += p('M22 -22 Q43 -6 49 16 L26 24 9 13Z',AQUA,2.6)
        out += line('M15 12 L36 1 M21 16 L41 8 M28 20 L44 13',BLUE)
        out += line('M35 -13 Q69 -18 53 20 Q44 39 56 46 Q68 51 67 38',INK,4)
        return out + plume(31,-10,23,49,SKY) + bead(34,-11,7,PEACH) + jewel(-26,9,GOLD,0,.8)
    out = ''.join(plume(-11,7,a,h,c) for a,h,c in [(73,79,JADE),(55,87,BLUE),(33,74,AQUA),(8,69,BLUE)])
    out += p('M-37 -6 Q-32 -44 8 -25 L41 -14 24 -7 43 0 Q8 29 -35 22Z',SKY)
    out += p('M-28 3 Q5 19 26 6 L26 17 Q-5 36 -27 21Z',PEACH)
    out += p('M-39 -9 L-75 8 -28 6Z',NIGHT) + line('M-66 5 L-36 0',GOLD)
    out += bead(-21,-10,8,INK) + line('M-29 -21 Q-18 -29 -6 -22',W,3)
    return out + at(band(BLUE),0,10,-7,.91) + jewel(16,28,AQUA)


def kite(field):
    if field:
        out = p('M-52 10 L-40 -19 0 -36 48 -13 46 16 7 24Z',LILAC)
        out += p('M-54 10 L13 6 48 14 14 37 -66 28Z',RED) + line('M-52 22 L5 26 25 17',CREAM,3)
        out += line('M37 0 Q58 -22 58 12 T72 41',INK,3)
        for x,y,a in [(54,20,-36),(62,37,12)]:
            out += at(p('M0 0 L-9 -6 -9 7 8 -6 8 7Z',GOLD,2.3),x,y,a)
        out += at(p('M-9 -17 L9 -17 9 17 -9 17Z',CREAM)+line('M-8 -10 L8 -6 M-8 -3 L8 2 M-8 5 L8 10',BROWN)
                  + oval(0,-16,15,5,GOLD)+oval(0,16,15,5,GOLD),36,-6,-22)
        return out + star(-11,-9,SAFFRON,.71)
    out = hood(SKY,NIGHT) + both(tie(44,33,GOLD))
    out += p('M0 -64 L52 -30 24 14 11 -3 0 13 -12 -3 -28 14 -53 -30Z',RED)
    out += p('M0 -64 L52 -30 0 -23Z M-53 -30 L-28 14 0 -23Z',GOLD,2.4)
    out += line('M0 -60 L0 9 M-48 -30 Q0 -18 48 -30',INK,2.5) + jewel(0,-25,JADE,0,1.1)
    return out + both(at(p('M0 0 L-13 -7 -14 8 12 -8 10 8Z',PINK,2.7),40,28,20))


def scales(x,y,c,s=1):
    marks = ''
    for i in range(3):
        for j in range(4-i):
            marks += at(p('M-7 0 Q0 -9 7 0 Q4 10 0 10 Q-4 10 -7 0Z',c,1.6),j*13+i*6,i*9)
    return at(marks,x,y,0,s)


def koi(field):
    if field:
        out = bowl(CREAM,BLUE) + visor(PEACH)
        fish = p('M-33 0 C-25 -16 12 -14 29 -6 L46 -16 43 1 49 14 27 8 Q-22 22 -33 0Z',RED)
        fish += scales(-7,-4,CREAM,.65) + bead(-20,-2,5,INK) + line('M-12 -10 Q-7 0 -13 10',INK,2)
        out += at(fish,10,-35,-17) + line('M-23 -26 Q-40 -17 -21 10',INK,3)
        return out + bead(-22,10,7) + line('M2 -11 L16 -9 M10 -2 L21 1',RED,4)
    out = both(at(p('M0 0 Q-18 -26 13 -57 L13 -30 28 -39 Q29 -11 0 0Z',RED)
                  +line('M2 -3 L10 -23 M9 -4 L19 -20',GOLD),34,12,16))
    out += bowl(PEACH,NIGHT) + p('M-42 7 Q-37 -23 -9 -30 L4 -20 -5 14Z',CREAM,2.2)
    out += scales(-22,-14,RED,1.1) + both(bead(37,7,6,INK))
    out += p('M-31 20 Q-10 12 0 24 Q11 12 31 20 L15 34 0 43 -16 34Z',CREAM)
    return out + jewel(0,25,RED,0,.9) + both(line('M32 12 Q65 17 52 43',INK,3))


def blossom(x,y,a,s,c):
    flower = ''.join(at(p('M0 0 Q-22 -11 -10 -28 Q0 -37 10 -28 Q22 -11 0 0Z',c,2.9)
                         +line('M0 -4 L-5 -17 M0 -6 L5 -20',CREAM,1.9),0,0,i*72) for i in range(5))
    flower += p('M0 0 Q17 -12 15 6 Q10 20 0 20 Q-10 20 -15 6 Q-17 -12 0 0Z',ROSE,2.2)
    return at(flower+bead(0,2,7,SAFFRON),x,y,a,s)


def orchid(field):
    if field:
        out = both(tie(32,18,PINK,3,1.4)) + bowl(STRAW,MINT)
        out += p('M-67 15 C-50 0 -12 17 5 10 Q49 4 64 13 Q74 26 47 33 Q10 48 -54 32 Q-74 26 -67 15Z',CREAM)
        out += line('M-54 20 Q5 37 50 19 M-40 28 Q0 40 37 31',BROWN,1.9)
        out += blade(19,0,8,20,46,JADE) + blade(19,2,61,21,47,LEAF)
        return out+blossom(22,2,24,.81,LILAC)+blossom(-7,8,-10,.55,PINK)
    out = p('M-45 45 C-65 -51 51 -68 49 30 L39 32 C30 -43 -49 -21 -33 46Z',VIOLET)
    for i in range(5):
        out += bead(-42+i*6,29-i*11,4.8,CREAM)
    out += blade(11,4,59,31,63,JADE)+blade(21,0,16,26,61,MINT)
    out += blossom(-6,-27,-23,.91,LILAC) + blossom(39,-23,38,.8,PINK)
    return out+blossom(17,7,6,1.1,VIOLET)+tie(32,31,PINK,-10,.91)


def wheel(x,y,a,s):
    blades = ''.join(at(p('M0 0 L1 -28 23 -35 Q32 -11 0 0Z',c,2.5)
                       +p('M0 0 L8 -15 22 -32Z',W,1.7),0,0,i*90) for i,c in enumerate([RED,SKY,LEAF,GOLD]))
    return at(blades+bead(0,0,6),x,y,a,s)


def windmill(field):
    if field:
        out = bowl(SKY,NIGHT)+both(oval(44,16,11,19,COPPER))
        out += p('M-11 22 L-7 -33 -12 -40 5 -40 10 25Z',GOLD)
        out += line('M-1 -39 L-1 -65',INK,6)
        out += p('M-39 -52 L-21 -64 -21 -57 23 -57 41 -69 37 -52 44 -39 22 -48 -21 -48 -21 -40Z',PEACH)
        return out + bead(0,-51,7) + wheel(-24,1,15,.51)
    out = p('M-43 20 L-31 -31 Q0 -48 32 -31 L43 20Z',CREAM)
    for x in [-24,-6,12,30]:
        out += line(f'M{x} -27 L{x+3} 16',RED,8)
    out += p('M-45 -24 Q-14 -49 0 -52 L47 -24 Q8 -15 -45 -24Z',BLUE)
    return out + band(COPPER)+wheel(4,-18,11,1.04)+both(bead(34,23,5,SAFFRON))


def bamboo(field):
    if field:
        out = p('M-46 25 Q-67 7 -38 -23 Q2 -54 37 -25 Q69 -3 45 25 Q6 44 -46 25Z',PINE)
        out += p('M-48 9 Q-11 15 34 -27 L47 -13 Q35 14 -18 35 Q-45 37 -48 9Z',MINT)
        out += line('M-38 18 Q0 24 35 -15 M-27 25 Q12 20 27 3',PINE,2.2)
        out += p('M-34 -19 Q-19 12 44 16 L38 32 Q-10 28 -49 -6Z',LEAF)
        out += blade(32,-6,-12,17,46,JADE)+blade(37,-6,35,17,44,LEAF)
        return out + oval(33,-4,15,13,STRAW) + oval(33,-4,9,8,BROWN) + bead(33,-4,4,MINT)
    out = line('M-45 8 C-45 55 41 63 42 12',INK,6)+line('M-45 8 C-45 55 41 63 42 12',RED,2.5)
    out += oval(0,15,66,16,BROWN,3.7)
    out += p('M-67 14 L-5 -43 Q0 -48 7 -42 L67 14 Q0 40 -67 14Z',STRAW)
    for x in range(-48,49,12):
        out += line(f'M0 -39 L{x} {23-abs(x)*.12}',BROWN,1.8)
    out += line('M-30 -16 Q0 -9 30 -16 M-44 -5 Q0 6 44 -5 M-55 5 Q0 19 55 5',CREAM,3)
    return out + bead(0,-42,7,JADE) + blade(21,2,31,16,40,LEAF)+blade(21,4,75,18,36,JADE)


def anchor(x,y,s=1):
    shape = line('M0 -10 V13 M-14 2 Q-10 13 0 14 Q10 13 14 2 M-8 -4 H8',INK,6)
    shape += line('M0 -10 V13 M-14 2 Q-10 13 0 14 Q10 13 14 2 M-8 -4 H8',GOLD,3)
    return at(shape+oval(0,-12,5,5,GOLD,2),x,y,0,s)


def ferry(field):
    if field:
        # The portholes sit in the crown of a peaked watch cap.
        out = p('M-44 8 C-48 -20 -32 -41 2 -43 Q43 -46 51 1 L46 14Z',BLUE)
        out += line('M-34 -18 Q-25 -33 -8 -35',AQUA,4)
        out += line('M4 -42 Q19 -29 20 -5 M25 -37 Q38 -24 38 -6',NIGHT,2.2)
        out += p('M-45 -9 Q1 -3 50 -16 L50 9 Q14 30 -47 14Z',CREAM)
        out += at(visor(NIGHT),-6,-3,-6,1.03)
        out += line('M-63 32 Q-28 47 18 24',GOLD,3)
        out += line('M-42 3 Q-12 22 40 3',INK,7)+line('M-42 3 Q-12 22 40 3',GOLD,3)
        for x,y in [(10,-18),(24,-20),(37,-23)]:
            out += bead(x,y,6,GOLD)+bead(x,y,4,AQUA)
        out += oval(-21,-8,19,21,RED,3)+anchor(-21,-9,.92)
        pennant = p('M39 5 Q62 10 65 34 L55 29 50 39 Q50 17 37 12Z',RED)
        return out+pennant+line('M49 13 L57 23',W,2.6)+bead(40,5,7,GOLD)
    out = p('M-45 11 Q-70 2 -62 -22 C-56 -44 37 -51 57 -25 Q67 -7 47 13Z',W)
    out += line('M-51 -19 Q-44 -31 -17 -32',SKY,4)
    out += band(BLUE)+visor(NIGHT)+line('M-48 4 Q-16 16 44 2',INK,7)+line('M-48 4 Q-16 16 44 2',GOLD,3)
    return out+both(bead(44,4,6,GOLD))+oval(-5,-6,19,21,BLUE,3)+anchor(-5,-5,.94)


def wing(x,y,a,c,s):
    part = p('M0 0 Q3 -40 54 -51 Q66 -17 37 -5 Q60 10 43 27 Q12 38 0 0Z',NIGHT)
    part += p('M6 -5 Q15 -36 49 -43 Q53 -15 23 -9Z M9 1 Q36 -9 41 12 Q36 27 19 14Z',c,2.1)
    part += line('M11 -8 L44 -39 M23 -19 L46 -24 M15 3 L35 14',INK,1.8)
    part += bead(28,-23,6,AQUA)+bead(23,7,5,GOLD)
    for dx,dy in [(55,-32),(49,-17),(41,-9),(47,8),(38,22)]:
        part += oval(dx,dy,2,2,W,0)
    return at(part,x,y,a,s)


def butterfly(field):
    if field:
        out = p('M-43 -15 Q-40 -56 0 -55 Q39 -54 42 -15 L52 41 Q38 56 25 41 Q11 61 1 43 Q-18 57 -26 43 Q-41 54 -52 42Z',LILAC)
        out += p('M-36 -8 Q0 -36 36 -8 L41 28 Q15 45 -41 29Z',VIOLET)
        for x in [-32,-16,0,16]:
            out += line(f'M{x} -7 l20 33 m-4 -33 l-20 33',LILAC,1.8)
        out += p('M-53 -14 Q-3 -36 52 -18 Q27 2 -53 -4Z',PINK)
        return out + at(both(wing(0,0,8,PINK,.62))+jewel(0,0,AQUA,0,.8),22,-18,18,.87)
    # A net veil hangs freely below the butterfly-shaped brow clasp.
    out = p('M-42 -12 Q0 -56 42 -12 L56 47 Q48 65 33 52 Q18 70 0 55 Q-18 70 -33 52 Q-48 65 -56 47Z',SKY)
    out += both(p('M35 -13 Q31 17 33 52 Q48 65 56 47 L42 -12Z',BLUE,2.6)
                + line('M40 4 L47 43',AQUA,2.4))
    for x in (-30,-15,0,15):
        out += line(f'M{x} 5 l15 20 -15 20 M{x+15} 5 l-15 20 15 20',AQUA,2.2)
    out += both(line('M0 47 Q19 62 33 45 Q41 54 51 45',W,2.6)
                + bead(33,51,5,CREAM)+tie(46,2,ROSE,-12,.95))
    out += p('M-49 -15 Q0 -34 49 -15 L48 2 Q0 -10 -48 2Z',GOLD)
    clasp = both(wing(3,2,0,BLUE,1))+both(line('M3 -5 Q2 -32 20 -38',INK,3)+bead(20,-38,4,PINK))
    return out + at(clasp,-1,-18,0,.78) + jewel(0,-16,ROSE,0,1.1) + bead(0,53,6,CREAM)


def palm(x,y,s):
    leaves = blade(0,0,0,24,47,PINE)
    leaves += both(blade(0,0,40,22,46,JADE)+blade(0,0,66,18,36,LEAF))
    return at(leaves,x,y,0,s)


def pineapple(field):
    if field:
        out = palm(19,-34,.78)+p('M-52 -12 Q-17 -22 46 -20 L29 12 -37 9Z',STRAW)
        out += oval(14,-27,21,24,GOLD)+at(scales(-17,-7,SAFFRON,.73),12,-28)
        out += bead(-23,-19,15,RED)+blade(-26,-30,-32,13,22,LEAF)+bead(-45,-12,10,ROSE)
        out += p('M-65 9 Q-48 -1 -3 -3 Q45 -10 67 6 Q61 29 8 34 Q-55 36 -65 9Z',STRAW)
        for j in range(-4,5):
            out += line(f'M{j*12-6} 5 l8 13',BROWN,2.2)
        return out + line('M-50 17 Q1 31 53 13',CREAM,3) + tie(-35,25,JADE)
    out = palm(0,-17,1.06) + p('M-47 24 Q-52 -10 -23 -29 L0 -22 24 -29 Q49 -10 47 24Z',GOLD)
    for x,y,n in [(-23,-16,4),(-30,0,5),(-23,16,4)]:
        for j in range(n):
            out += at(p('M0 -10 L9 0 0 10 -9 0Z',SAFFRON,1.8,BROWN)+line('M-3 -2 L0 -6',W,2.5),x+15*j,y)
    return out + at(band(PINE),0,7)+both(bead(33,29,4.6,GOLD))+jewel(0,29,GOLD)


def shophouse(field):
    if field:
        out = p('M-50 21 L-55 -8 Q-57 -30 -31 -35 L27 -35 Q47 -30 49 -14 L51 22Z',PINK)
        out += p('M-31 -38 Q-9 -61 12 -38 L18 -21 -33 -21Z',CREAM)
        out += oval(-8,-36,10,9,SKY)+line('M-8 -44 V-28 M-17 -36 H1')
        for i in range(6):
            x = -42+i*14
            out += p(f'M{x} -17 h14 l{(i-2)*4} 28 q-7 18 -18 1Z',RED if i%2 else CREAM,2.4)
        return out + at(visor(JADE),0,5,0,.95)+bead(41,20,6,GOLD)
    out = p('M-46 -22 L-37 26 37 26 46 -22Z',AQUA) + at(band(ROSE),0,6)
    for x in [-26,0,26]:
        arch = p('M-11 12 V-7 C-11 -21 11 -21 11 -7 V12Z',CREAM,2.4)
        arch += p('M-8 9 V-6 Q0 -18 8 -6 V9Z',JADE,1.6)+line('M0 -10 V9 M-7 -2 H7 M-7 3 H7',INK,1.6)
        out += at(arch,x,0)
    out += p('M-60 -17 L-44 -40 Q-16 -33 0 -51 Q16 -33 44 -40 L60 -17 Q0 -11 -60 -17Z',RED)
    for k in range(-4,5):
        out += line(f'M{k*10} -34 l{k*2} 15',GOLD,2.2)
    return out + star(0,-35,GOLD,.74) + both(bead(32,26,4.8,CREAM))


def hornbill(field):
    if field:
        out = p('M-56 18 Q-46 -29 -7 -34 Q33 -34 44 -4 L52 17Z',LEAF)+at(band(BROWN),0,-5)
        out += p('M-64 6 L-35 11 Q13 23 66 3 L50 26 Q10 37 -45 27Z',PINE)
        out += line('M-47 18 Q-3 28 48 16',MINT,3.4)
        out += plume(25,-3,9,58,NIGHT)+plume(25,-1,37,44,CREAM)
        out += p('M14 0 Q18 -15 35 -5 L49 -8 Q48 3 16 10Z',GOLD,2.3)
        return out + bead(18,1,5,RED) + tie(-36,26,GOLD,9,.85)
    out = p('M-24 18 C-24 -40 30 -47 51 -10 L67 -4 49 1 61 9 41 24 49 45 15 34 -9 29Z',NIGHT)
    out += p('M13 -24 Q24 -7 4 6 L23 4 16 16 37 10 36 28 49 1 40 -7Z',CREAM)
    out += p('M-5 -16 Q-60 -19 -68 28 Q-46 11 -19 13 L-3 5Z',GOLD)
    out += p('M-3 -14 Q-14 -50 -26 -45 L-24 -33 Q-56 -44 -52 -22 L-38 -12Z',PEACH)
    out += line('M-46 -27 Q-41 -31 -32 -26 M-53 5 Q-49 -2 -34 -4',W,3)
    return out + bead(2,-11,8,SKY)+bead(2,-11,4.4,INK)+at(band(RED),10,4,-6,.74)


def lotus(field):
    if field:
        out = line('M-10 0 Q-21 41 15 47',INK,8)+line('M-10 0 Q-21 41 15 47',JADE,4)
        out += tie(12,40,PINK,-24,.73)
        out += p('M-66 4 Q-52 -32 -8 -24 Q15 -38 52 -21 Q74 -14 65 4 Q58 27 28 21 L2 1 7 24 Q-40 31 -66 4Z',JADE)
        out += line('M-53 6 L-4 -5 -25 -17 M-36 19 L-4 -5 37 -16 M-3 -5 L51 8',MINT,2.6)
        return out+blossom(9,-23,11,.8,PINK)+bead(-32,3,5,AQUA)+bead(34,-5,4,AQUA)
    out = oval(0,17,53,17,JADE)
    for a,h,w,c in [(64,69,34,ROSE),(38,73,36,PINK),(15,61,28,ROSE)]:
        out += both(blade(0,20,a,w,h,c))
    out += blade(0,21,0,37,57,PINK)
    out += p('M-49 8 Q-7 36 0 11 Q15 33 49 7 L39 28 Q0 46 -39 28Z',GOLD)
    return out + jewel(0,24,AQUA,0,1.28)+both(tie(39,26,PINK,-6,.85))


def bolt(x,y,a,s,c=SAFFRON):
    return at(p('M2 -26 L-16 4 -4 2 -11 29 18 -6 4 -3 19 -26Z',c,3)
              +line('M5 -20 L-5 -3 6 -5',W,2.4),x,y,a,s)


def cloud(x,y,s,c):
    shape = p('M-25 10 C-43 5 -35 -18 -20 -15 C-18 -35 12 -36 14 -16 C38 -27 43 11 22 11Z',c)
    shape += line('M-20 10 C-1 11 4 -8 -7 -9 Q-16 -9 -14 -4',INK,2.4) + line('M-12 -18 Q-8 -25 1 -24',W,3)
    return at(shape,x,y,0,s)


def thunder(field):
    if field:
        out = hood(BLUE,NIGHT)+p('M-47 29 L-21 42 32 32 54 46 Q7 67 -44 54Z',AQUA)
        out += line('M-30 -31 Q-5 -38 21 -27',SKY,4)
        out += at(cloud(0,0,1.02,LILAC),9,-22,-12)
        return out + bolt(-37,12,-9,.92)+bolt(41,14,-8,.72)+bead(12,44,6,SAFFRON)
    out = bowl(VIOLET,BLUE) + both(bolt(44,17,23,1.15))
    out += both(cloud(30,-6,.92,SKY)) + cloud(-3,-22,1.08,AQUA)
    return out + at(band(BLUE),0,7) + bolt(-3,3,5,1.3)


def scallop(x,y,a,s):
    shell = p('M0 22 Q-54 -5 -36 -24 Q-34 -34 -22 -33 Q-13 -45 0 -39 Q16 -46 23 -32 Q40 -32 40 -18 Q45 1 0 22Z',PINK)
    shell += both(line('M0 15 Q-3 2 20 -29 M1 16 L33 -17',RUBY,2.1)
                  +line('M6 -2 Q8 -14 13 -24 M21 -9 L29 -19',W,3.3))
    shell += line('M0 14 V-34',RUBY,2.1)
    return at(shell+bead(0,15,11,W),x,y,a,s)


def seashell(field):
    if field:
        tooth = p('M-5 0 H5 Q6 25 0 39 Q-6 25 -5 0Z',GOLD,2.7)+line('M-2 8 V23',W,1.9)
        out = ''.join(at(tooth,x,24-abs(x)*.16,-x*.23) for x in range(-39,40,13))
        out += p('M-50 15 Q-64 -32 -17 -42 C19 -51 64 -30 47 19 Q13 55 -50 15Z',CREAM)
        out += line('M-43 14 C-53 -18 -13 -41 17 -29 C53 -13 32 21 11 16 C-14 12 -2 -10 11 -6',RUBY,7)
        out += line('M-36 14 Q-33 -9 -20 -13 M-10 -36 Q14 -41 31 -26',W,4)
        out += band(AQUA)+blade(35,19,15,16,38,JADE)+star(38,20,PEACH,1,8)
        return at(out+both(bead(22,22,4,W))+bead(0,23,7,W),a=-9)
    out = both(p('M0 -16 Q54 -35 49 31 L39 45 Q41 9 30 11 L26 41 19 24 14 43 6 12 0 22Z',GOLD))
    out += both(scallop(31,-6,25,.72)) + scallop(0,-5,0,1.13)
    return out + both(bead(22,16,6,AQUA)+bead(33,12,5,W)+tie(45,8,PINK,-10,.74))


def otter(field):
    ears = both(oval(41,-25,13,15,BROWN,3.2)+oval(41,-24,7,8,PEACH,2))
    if field:
        out = ears + bowl(FUR,JADE)+at(visor(BLUE),0,-3)
        out += p('M-56 -15 Q-8 -7 55 -15 L53 4 Q0 15 -56 4Z',NIGHT)
        lens = oval(24,1,23,23,GOLD,3.1)+oval(24,1,17,17,AQUA,3)
        lens += line('M13 3 L24 -9 M17 8 L29 -5',W,3.1)
        out += both(lens) + bead(0,0,5,COPPER)
        out += line('M48 16 V-44 Q48 -55 58 -55 H66',INK,14)+line('M48 16 V-44 Q48 -55 58 -55 H66',PEACH,8)
        return out+bead(50,20,7,SKY)
    out = ears + hood(FUR,BROWN)
    out += both(oval(18,-20,5.6,7,INK,0)+bead(17,-22,2,W))
    out += both(oval(10,-7,14,10,CREAM,2.3)+line('M21 -7 L40 -12 M20 -2 L41 1',INK,2.4))
    out += p('M-8 -14 Q0 -18 8 -14 Q4 -2 0 -5 Q-6 -7 -8 -14Z',INK,1.8)
    out += both(at(p('M-12 -8 Q0 -18 12 -8 L16 10 Q0 19 -15 11Z',CREAM)
                   +line('M-5 4 V12 M4 4 V12'),41,41,4))
    return out


def dial(x,y,s,a=0):
    face = oval(0,0,26,26,GOLD,3)+oval(0,0,20,20,NIGHT,2.3)
    for i in range(8):
        face += at(p('M0 -18 L3 -6 0 -2 -3 -6Z',CREAM,1.3),0,0,i*45)
    needle = p('M0 -23 L6 0 -6 0Z',RED,2)+p('M0 23 L-6 0 6 0Z',AQUA,2)
    return at(face+at(needle,0,0,33)+bead(0,0,4),x,y,a,s)


def compass(field):
    if field:
        out = p('M-42 17 Q-44 -39 0 -40 Q45 -41 45 17Z',STRAW)
        out += line('M-6 -35 Q-21 -25 -18 14 M7 -36 Q24 -25 22 14',BROWN,2.6)
        out += p('M-49 -1 Q0 9 47 -1 L67 16 Q0 43 -66 17Z',CREAM)
        out += line('M-47 7 Q-2 19 45 7',BROWN,6)
        return out + bead(0,-40,7,GOLD)+dial(-13,6,.84,6)+both(bead(37,-6,4.5,PINE))
    out = oval(0,1,60,21,NIGHT) + oval(0,-2,52,12,CREAM)
    out += both(p('M9 2 Q24 -12 49 -16 L65 2 51 16 30 11 18 21Z',GOLD)
                + p('M31 1 L48 -9 55 1 48 9Z',JADE,2.3))
    out += both(at(p('M-12 2 L0 -45 12 2Z',GOLD)+line('M0 -31 L1 -14',W,2.5),0,0,0))
    return out + at(p('M-9 0 L0 43 9 0Z',GOLD),0,1)+dial(0,0,1.09)+glint(-18,-17,8)


def fox(field):
    if field:
        ear = p('M13 -26 L42 -59 Q53 -52 48 -8Z',FUR)+p('M24 -22 L41 -44 43 -15Z',PINK,2.2)
        out = both(ear) + hood(PEACH,NIGHT)
        out += both(p('M-1 -14 Q17 -38 45 -23 L52 -3 43 -6 Q49 10 39 20 Q20 -2 0 2Z',CREAM))
        out += both(oval(20,-10,4,6,INK,0)+tie(46,38,RED,-6,.95))
        return out+bead(0,0,8,INK)+jewel(0,-29,GOLD,0,.86)
    out = p('M0 -27 L-43 -57 Q-54 -40 -45 -9 L-55 4 -41 3 -50 15 Q-23 30 -13 46 Q0 58 13 46 Q23 30 50 15 L41 3 55 4 45 -9 Q54 -40 43 -57Z',W,4)
    out += both(p('M22 -26 L39 -45 42 -11Z',RED,2.3)
                +p('M9 9 Q19 -11 38 -8 Q30 9 9 9Z',NIGHT,2.4)
                +line('M12 -6 Q17 -17 28 -16 M21 14 L39 9 M18 21 L30 18',RED,3.8)
                +tie(47,9,RED,-15,.97))
    out += jewel(0,-16,RUBY,0,.85)+p('M-8 27 Q0 23 8 27 L0 34Z',INK,2.3)
    return out+both(line('M0 33 Q4 42 13 36',INK,2.1))


def crescent(x,y,a,s,c=GOLD):
    moon = p('M12 -30 C-12 -22 -5 10 24 7 Q20 23 1 25 C-37 28 -43 -30 12 -30Z',c)
    return at(moon+line('M-21 -8 Q-18 -19 -8 -22',W,3.4),x,y,a,s)


def rabbit_ear(x,y,a,s):
    ear = p('M0 1 Q-29 -50 -3 -61 Q18 -65 10 -6Z',W,3.4)
    ear += p('M1 -9 Q-15 -43 -4 -51 Q6 -55 3 -12Z',PINK,2)
    return at(ear,x,y,a,s)


def rabbit(field):
    if field:
        out = both(at(p('M-6 0 Q-22 -35 -5 -44 Q19 -37 7 -17 L1 -27 10 0Z',PINK),23,-10,36))
        out += p('M-50 28 Q-54 -23 -20 -31 Q26 -45 46 -4 L67 33 Q39 26 26 39Z',LILAC)
        out += p('M-50 4 Q-16 12 46 -8 L51 12 Q5 32 -49 24Z',VIOLET)
        out += at(crescent(0,0,1,.65),-14,0)+star(16,-13,SAFFRON,.49)
        return out + both(bead(30,13,4,W)) + at(p('M0 0 Q39 -29 24 -4 Q22 2 0 0 Q19 26 34 10 L17 4Z',PINK),40,6)
    out = rabbit_ear(-20,-14,-12,1)+rabbit_ear(21,-15,18,1.05)
    out += bowl(W,LILAC)+both(bead(22,-1,4,INK)+oval(30,7,6,3,PINK,0))
    out += crescent(0,15,-25,.8)+star(5,11,SAFFRON,.53)
    return out + both(tie(42,23,LILAC,-9,.78))


def rays(x,y,s):
    sun = ''
    for i in range(12):
        sun += at(p('M-6 -16 L0 -41 6 -16Z',GOLD if i%2 else PEACH,2.8),0,0,i*30)
    return at(sun+oval(0,0,23,23,SAFFRON,2.6),x,y,0,s)


def sunbird(field):
    if field:
        out = bowl(SAFFRON,JADE)+visor(BLUE)
        out += p('M30 7 Q42 -15 64 -17 Q70 -7 53 -2 Q33 14 21 9Z',GOLD)
        out += line('M65 -11 Q79 -26 65 -38 Q39 -58 7 -29',INK,4)
        out += blossom(29,-22,14,.62,ROSE)+blade(15,-17,-38,14,34,LEAF)
        out += p('M-38 -12 Q-66 -1 -71 26 Q-56 7 -30 0Z',NIGHT,2.5)
        return out+bead(-25,-10,6,VIOLET)+tie(51,0,PINK,-14,.68)
    out = rays(0,-27,.92)
    for a,h,c in [(54,67,JADE),(31,59,SKY),(4,53,BLUE)]:
        out += both(plume(9,14,a,h,c))
    out += at(band(GOLD),0,-1)
    out += p('M-22 7 L0 -20 22 7 Q18 34 0 42 Q-19 36 -22 7Z',VIOLET)
    return out + scales(-19,6,LILAC,.92)+jewel(0,-1,SAFFRON)+both(bead(35,17,5,AQUA))


def feelers(s=1):
    return at(both(line('M15 -19 Q17 -46 42 -51',INK,5)+bead(42,-51,8,SAFFRON)),0,0,0,s)


def firefly(field):
    if field:
        out = p('M-44 17 Q-54 -27 -12 -34 Q28 -40 40 -14 L49 20Z',NIGHT)
        out += p('M-53 -6 L-34 -16 29 -13 49 -7 47 19 Q1 34 -52 17Z',JADE)
        out += p('M-43 -2 L31 -5 37 13 9 18 -3 12 -14 18 -42 10Z',AQUA)
        out += line('M-33 6 L-23 -1 M-20 7 L-14 0 M14 8 L21 0',W,3)
        out += line('M44 2 L59 -18 52 -35',INK,6)
        return out+oval(51,-32,13,17,GOLD)+bead(51,-34,9,SAFFRON)+glint(51,-35)
    out = feelers()+hood(PINE,NIGHT)
    out += both(p('M0 -30 Q-5 -16 29 25 Q60 23 41 -8 Q18 -36 0 -30Z',JADE)+line('M8 -20 L35 12',MINT))
    out += oval(0,-21,14,21,NIGHT)+oval(0,-12,12,12,SAFFRON)+line('M-12 -23 H12 M-10 -29 H10',MINT,2.6)
    return out+glint(-3,-14,7)+both(bead(41,37,8,SAFFRON)+glint(40,35,5))


def flame(x,y,a,s):
    fire = p('M0 0 Q-27 -12 -13 -38 L-7 -24 Q-15 -42 3 -64 Q-1 -46 12 -39 Q25 -24 0 0Z',RED)
    fire += p('M0 -6 Q-13 -16 -4 -27 L0 -18 Q4 -25 3 -42 Q18 -22 0 -6Z',GOLD,1.7,RUBY)
    return at(fire+line('M4 -13 Q8 -18 7 -24',W,2),x,y,a,s)


def phoenix(field):
    if field:
        out = bowl(RUBY,GOLD)
        out += p('M-46 -6 Q8 36 51 -14 L43 20 Q-3 56 -50 13Z',PEACH)
        out += p('M-48 -2 L-65 29 -32 17Z',GOLD) + bead(-32,-4,6,INK)
        for x,y,a,s,c in [(19,10,59,61,RED),(15,9,40,62,GOLD),(14,11,20,55,PEACH)]:
            out += plume(x,y,a,s,c)
        return out+flame(-11,5,17,.8)+jewel(21,19,RED)
    out = both(flame(14,7,52,.94)+flame(10,3,30,1.14)) + flame(0,10,0,1.38)
    out += p('M-57 5 Q-8 31 0 3 Q29 24 57 2 L46 28 0 42 -40 27Z',GOLD)
    out += both(at(plume(0,0,48,48,PEACH),8,28)+bead(38,22,5,RUBY))
    return out+jewel(0,24,RED,0,1.42)+both(tie(39,25,GOLD,-8,.85))


def horn(x,y,a,s):
    bone = p('M-7 2 Q2 -16 -11 -33 L-20 -57 -6 -44 0 -38 Q8 -48 3 -68 Q19 -51 12 -26 L25 -36 Q23 -17 9 -12 L7 3Z',GOLD)
    bone += line('M1 -7 Q6 -19 0 -30 M6 -32 Q12 -46 9 -52',W,3.3)
    return at(bone,x,y,a,s)


def qilin(field):
    if field:
        out = p('M-50 27 L-42 -9 Q-27 -39 5 -34 L38 -25 53 20 24 41 17 20 -18 19 -33 43Z',JADE)
        out += both(p('M20 -12 Q34 -45 55 -42 L47 -22 62 -28 Q58 -7 39 0Z',MINT))
        out += horn(0,-10,9,.74) + both(p('M-1 11 Q20 -20 49 -12 L34 14 30 5 3 21Z',GOLD))
        return out+jewel(0,8,PINE,0,1.33)+both(bead(39,20,5,CREAM))
    out = both(horn(18,-3,21,1.07)+blade(33,4,63,28,48,PINE))
    out += p('M-52 27 L-43 -4 -22 -19 0 -9 20 -22 47 -8 53 25 Q0 43 -52 27Z',JADE)
    out += both(scales(8,-3,MINT,.78))+at(band(GOLD),0,6)+flame(0,-1,0,.81)
    return out + jewel(0,19,JADE,0,1.42)+both(tie(45,21,RED,-13,1.1))


def eclipse(field):
    if field:
        out = hood(VIOLET,NIGHT)+p('M-50 -5 Q0 -44 50 -9 L48 7 Q0 -22 -48 14Z',NIGHT)
        out += line('M-44 36 L-37 41 -35 22 M44 37 L41 19 34 13',GOLD,2.2)
        out += star(-17,-23,GOLD,.62)+crescent(10,-21,2,.42)
        out += at(p('M-10 -18 L14 -18 14 16 -10 16Z',GOLD)
                  +oval(13,-1,10,18,BLUE)+oval(15,-1,6,12,AQUA)+line('M12 -4 L17 -10',W,3),38,-5,-35,1.08)
        return out+both(tie(40,44,GOLD,-5,.7))
    out = rays(0,-14,1.64)+oval(0,-14,46,46,GOLD,3)+oval(3,-17,40,40,NIGHT,3)
    out += crescent(0,-13,-25,.9,LILAC)+star(12,-15,SAFFRON,.52)+glint(-21,-38,7)+glint(26,-31,4)
    out += p('M-53 12 L-31 16 -12 23 0 14 16 22 54 12 44 32 Q0 52 -44 32Z',VIOLET)
    return out+jewel(0,31,GOLD)+both(bead(34,26,5,SAFFRON))


def save(shape, name):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="-110 -110 220 220" '
           'stroke-linejoin="round" stroke-linecap="round"><defs>' + ''.join(defs.values()) + '</defs>' + shape + '</svg>')
    item_icon(svg).save(OUT / f'item-{name}.webp', lossless=True, method=5)
    defs.clear()


if __name__ == '__main__':
    for draw in (lantern, kingfisher, kite, koi, orchid, windmill, bamboo, ferry, butterfly, pineapple,
                 shophouse, hornbill, lotus, thunder, seashell, otter, compass, fox, rabbit, sunbird,
                 firefly, phoenix, qilin, eclipse):
        key = draw.__name__
        save(draw(False), f'lantern_{key}_head')
        save(draw(True), f'fieldwork_lantern_{key}_head_kit')
