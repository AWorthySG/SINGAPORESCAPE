"""Paint the Monsoon Trails trade goods and gathering sites.
Run from the repository root with Python 3, Pillow, CairoSVG and Node.
The game ships only the finished WebP sprites.
"""
import io
import json
import math
import random
import subprocess
from pathlib import Path

import cairosvg
from PIL import Image, ImageColor

INK = '#352338'
HONEY = '#ffb738'
CREAM = '#fff1c3'
TEAL = '#199884'
LEAF = '#67ad39'
WOOD = '#ae623a'
defs = {}


def tint(col, amount, tone=None):
    base = ImageColor.getrgb(col)
    light = ImageColor.getrgb(tone or ('#fff5bb' if amount >= 0 else '#260d32'))
    return '#%02x%02x%02x' % tuple(round(a + (b-a)*abs(amount)) for a, b in zip(base, light))


def paint(col, kind='round'):
    key = kind + col[1:]
    if key not in defs:
        if kind == 'round':
            tag, dims = 'radialGradient', 'cx="31%" cy="21%" r="83%"'
            stops = [(0,.68),(.24,.31),(.55,0),(.92,-.44),(1,-.26)]
        else:
            dims = {'silk':'90% 19%', 'plain':'14% 100%', 'metal':'71% 94%'}[kind].split()
            tag, dims = 'linearGradient', f'x2="{dims[0]}" y2="{dims[1]}"'
            stops = {'silk':[(0,-.22),(.17,.36),(.35,.13),(.67,0),(.92,-.38),(1,-.26)],
                     'plain':[(0,.55),(.47,.06),(.92,-.37),(1,-.2)],
                     'metal':[(0,-.3),(.19,.25),(.26,.86),(.4,.1),(.72,-.28),(.91,.32),(1,-.22)]}[kind]
        colours = ''.join(f'<stop offset="{x}" stop-color="{tint(col,c)}"/>' for x,c in stops)
        defs[key] = f'<{tag} id="{key}" {dims}>{colours}</{tag}>'
    return f'url(#{key})'


def shape(tag, attr, fill, stroke, width):
    return f'<{tag} {attr} fill="{fill}" stroke="{stroke if width else "none"}" stroke-width="{width}"/>'


def path(d, col, edge=INK, w=2.5):
    return shape('path',f'd="{d}"',col,edge,w)


def line(d, col, w=1.5):
    return path(d,'none',col,w)


def oval(x,y,rx,ry,col,edge=INK,w=2.4):
    return shape('ellipse',f'cx="{x}" cy="{y}" rx="{rx}" ry="{ry}"',col,edge,w)


def dot(x,y,r,col):
    return oval(x,y,r,r,col,w=0)


def at(s,x,y,a=0,k=1,h=None,alpha=1):
    return f'<g transform="translate({x} {y}) rotate({a}) scale({k} {h if h is not None else k})" opacity="{alpha}">{s}</g>'


def save(s, dest, size=160):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="864" height="864" viewBox="-108 -108 216 216" '
           'stroke-linecap="round" stroke-linejoin="round"><defs>' + ''.join(defs.values()) + '</defs>' + s + '</svg>')
    img = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
    img = img.crop(img.getbbox())
    img.thumbnail((size-6, size-6), Image.Resampling.LANCZOS)
    out = Image.new('RGBA',(size,size))
    out.paste(img, ((size-img.width)//2,(size-img.height)//2))
    out.save(Path('assets') / dest, lossless=dest.startswith('world/'), quality=94, method=5)
    defs.clear()


def rosette(n,r,inner,col,w=1.2):
    points = []
    for j in range(n*2):
        a = j*math.pi/n
        u = r if j%2 == 0 else inner
        points.append(f'{math.sin(a)*u:.2f} {-math.cos(a)*u:.2f}')
    return path('M'+' L'.join(points)+'Z',col,INK,w)


def glint(x,y,r):
    return at(path('M0 -7 Q1 -1 5 0 Q1 1 0 7 Q-1 1 -5 0 Q-1 -1 0 -7','#fffad1',w=0),x,y,8,r/7)


# Foliage is drawn from the stem towards the tip. Distinct margins for heart,
# lanceolate, lobed, toothed, fan, and blunt leaves; interior midrib catches sun.
def leaf(i,col=LEAF):
    margins = (
        'C23 6 33 -44 0 -35',
        'C10 -10 9 -27 0 -36',
        'Q12 -2 11 -10 Q21 -16 13 -19 Q17 -28 9 -26 L0 -36',
        'L10 -6 L8 -9 L15 -12 L11 -15 L17 -19 L12 -20 L15 -25 L10 -25 L11 -30 L0 -36',
        'Q20 -14 19 -27 L11 -26 L10 -34 L5 -31 L0 -36',
        'C12 -4 26 -37 0 -35',
        'C15 -1 10 -26 0 -36',
        'Q17 -5 15 -15 T0 -36',
    )
    j = i%len(margins)
    rim = 'M0 0 '+margins[j]+' Z'
    half = path(rim,paint(col,'plain'),INK,1.8)
    out = at(half,0,0,0,-1,1) + half + path(rim,paint(tint(col,-.18),'plain'),w=0)
    out += line('M0 2 Q-1 -16 0 -31',tint(col,-.45),1.6)
    out += line('M-1 -2 L-1 -24',tint(col,.69),1.2)
    if j not in (1,4):
        for side in (-1,1):
            out += at(line('M0 -7 Q6 -10 8 -15 M0 -14 Q7 -18 8 -22 M0 -21 L5 -26',tint(col,.52),.8),0,0,0,side*(.76 if j in (6,7) else 1),1)
    return out


def bloom(i,col,centre=HONEY):
    n = (5,6,8,5,4,6,9)[i%7]
    shape_d = ('M0 3 C-18 -11 -8 -28 0 -23 C11 -27 15 -10 0 3',
               'M0 3 Q-16 -5 0 -26 Q16 -10 0 3',
               'M0 3 C-15 -17 -1 -23 8 -23 Q5 -14 6 -13 Q8 -5 0 3',
               'M0 3 C-14 -4 -14 -22 -4 -25 L0 -21 L4 -26 Q20 -17 0 3')[i%4]
    petal = path(shape_d,paint(col,'plain'),INK,1.7)
    petal += line('M-2 -5 L-3 -14 M1 -4 L3 -10',tint(col,-.23),1.1)
    petal += line('M-4 -17 L-3 -19',tint(col,.76),2)
    out = ''.join(at(petal,0,0,360*t/n+7,.83 if n>6 else 1,1) for t in range(n))
    out += oval(0,0,7,7,paint(centre),INK,1.7)
    out += dot(-2,-2,1.7,CREAM)+dot(2,2,1,tint(centre,-.36))
    return out


def stems(d,w=3):
    return line(d,INK,w+3)+line(d,'#808737',w)+line(d,'#dcc24d',w*.31)

# Per-collection art direction, in the order of monsoonTrades.js.
def palette(words):
    return ['#'+s for s in words.split()]


FRUIT = palette('67bf48 ef6178 fbbc2b 91bd3f e79035 e52f48 cb8339 45a33e ae4636 5267f0 '
                'ba7636 d79d27 fff6d8 e9b441 8c4844 74bc2a 5d3c36 dba343 d34829 f0dfad '
                'fa8526 9d2854 caefe8 638acb ec3646 f7d143 de3644 f476ae 633670 f8876e')
FIBRE = palette('e1bd68 96502d fbd384 c18549 81af39 fff5dd fceabe eacfb1 795832 578648 '
                'f1bf5b 599d47 c98842 e1c18c 99ae43 c7774d ffeddd 924935 f4d29f 8b99db '
                'c44536 f66a21 c3e1f7 5db0a6 f9b936 afe4df eb4738 f8ce55 6e63ba dca7f9')
FILL = palette(
               'c75135 e5c788 982d4d eddfce 533068 c58123 dfa35e 8847ba fff4dd ffaf14 '
               'f088a5 c27c32 ebc36f ffbd13 85de6a f9bc14 f0e4be e74928 773871 98e3cb '
               'bf7627 fa6523 c7a6df e98b1a ffb63b c4e8ff c88042 f28653 8282cd ffd645')
SPICE = palette('dea34d a54b27 d27322 655044 ffe796 cf9257 a85b25 77352d f2912c 558d2e '
                'e55242 ba6731 7d4932 f8dcaa 9d5333 853c32 f56536 c78542 98c138 d28c47 '
                'ba511c ca2838 96e1ed feeacb 9b4c55 5065cd f982ae c0d948 655597 f9b82a')
GLAZE = palette('85c749 f699ae 26986e 81bed3 257293 a5d1d7 f3998e 219db7 9cc7d0 656eca '
                'c88657 e1a128 5cbd9b cba05e 358fd4 68a638 48565b ef8a3f c73944 e4deb9 '
                '2f8b89 406e78 7cbcc4 7aafce cb3942 4163b0 c42d47 826eca 452d72 167fb0')
TEA = palette('abb836 ef764b d3a624 d2bd68 ef9941 e45767 d99734 69b739 cb804b 5451c0 '
              'c07c51 e7ad4c c46322 fbc35e b17d43 8fba30 e25829 d49a40 a83922 dad39c '
              'd87332 e34740 64b3bb 994586 e75356 f8bf3e b23d33 cd649c 75388f f59967')
GREENS = palette('61b433 2d9444 91b832 258952 76b74c 639e28 8aaf28 2c9740 568d4a 297d6b '
                 '7a9827 50892b 319549 66ad43 419d6a 59a333 8fab3c a7b432 388941 5aa74f '
                 '268747 607830 349681 298f79 428158 71b75d 96912a 4bae97 3d7995 148867')

# These are centred on the flesh, with their stem anchors at y=-23.
FRUITS = {
    'berry':'M0 -23 C30 -23 31 22 0 24 C-32 23 -32 -24 0 -23',
    'guava':'M0 -23 C15 -25 12 -16 21 -7 C37 11 18 25 0 25 C-18 26 -31 13 -25 0 C-16 -14 -13 -28 0 -23',
    'oval':'M0 -26 C23 -27 27 12 5 26 C-18 33 -29 -19 0 -26',
    'sop':'M0 -23 C13 -32 34 -14 21 8 Q13 21 -5 29 Q-33 12 -26 -11 Q-17 -30 0 -23',
    'jambu':'M0 -24 C19 -24 11 -12 26 6 Q38 26 15 22 Q8 27 2 22 Q-6 26 -13 23 Q-34 23 -23 5 C-10 -10 -17 -24 0 -24',
    'nut':'M0 -26 Q39 -6 0 26 Q-38 0 0 -26',
    'pear':'M0 -25 C12 -28 10 -17 19 -8 C36 14 16 27 -2 27 C-26 26 -33 7 -20 -6 C-10 -16 -11 -26 0 -25',
    'chestnut':'M-3 -25 Q3 -15 12 -14 C33 -12 32 22 4 23 C-22 28 -35 -7 -14 -13 Q-6 -14 -3 -25',
    'mango':'M0 -21 C26 -17 29 17 4 24 Q-16 30 -31 15 C-13 9 -28 -28 0 -21',
    'tamarind':'M0 -27 C16 -27 19 -17 17 -10 C22 1 14 8 13 12 Q8 32 -15 25 Q-27 18 -17 8 C-10 1 -21 -28 0 -27',
    'fig':'M-2 -28 C6 -20 10 -12 21 -5 C35 13 12 26 0 25 Q-33 24 -22 0 Q-10 -15 -9 -27Z',
    'apple':'M0 -20 C27 -36 35 -3 19 18 Q10 31 0 23 Q-11 30 -20 17 C-38 -9 -20 -36 0 -20',
    'peach':'M0 -19 C24 -36 39 -7 18 15 Q5 26 -1 29 C-45 8 -28 -35 0 -19',
    'tuber':'M-9 -25 Q1 -19 9 -22 Q26 -6 11 16 Q0 22 -6 30 C-6 16 -30 11 -9 -25',
    'corn':'M-13 27 C-20 -2 -17 -29 0 -30 C18 -30 20 3 14 27Z',
    'pod':'M-2 -28 Q22 -6 10 19 Q-2 31 -11 18 Q-22 -6 -2 -28',
    'ginger':'M-13 15 Q-27 9 -18 1 Q-32 -12 -21 -16 Q-17 -20 -11 -15 L-6 -10 L-9 -21 Q-6 -31 3 -24 Q10 -23 9 -9 Q22 -25 25 -15 Q29 -8 14 2 Q29 11 17 14 L10 14 Q4 27 -3 27 Q-13 24 -13 15',
}
TEXTURE = {3:'spike',11:'hex',13:'speckle',10:'speckle',18:'scale',27:'scale',
           16:'speckle',6:'speckle',1:'speckle'}
HERBS = ('mint guava oval sop ginger jambu berry makrut nut pea berry oval champaca pear chestnut '
         'mango tamarind berry nut berry fig berry oval berry berry berry apple berry oval peach').split()


def skin_texture(mode,col):
    out = ''
    for row in range(-3,4):
        for j in range(-2,3):
            x,y = j*7+(row%2)*3-1,row*6
            if x*x/17**2+y*y/22**2>=1:
                continue
            shadow = tint(col,-.35)
            glow = tint(col,.64)
            if mode=='speckle':
                out += dot(x+j%2,y+(row*j)%3,.7,shadow)
            if mode=='scale':
                out += at(path('M-4 -3 Q-4 3 0 4 Q4 2 4 -3',paint(col,'plain'),shadow,.85),x,y)
            if mode=='spike':
                out += at(path('M-3 2 L0 -4 L3 1',paint(col),shadow,.75),x,y,x*2)
            if mode=='hex':
                out += at(rosette(3,3.7,3.7,paint(tint(col,.17)),.55),x,y)
                out += dot(x,y,1,glow)
    return out


def fruit(kind,col,mode=''):
    d = FRUITS[kind]
    out = path(d,paint(col))
    out += skin_texture(mode,col)
    if kind in ('pod','nut','peach','jambu','tamarind','fig','tuber','chestnut','ginger'):
        detail = {'pod':'M0 -23 Q-13 5 -3 19 M0 -23 Q12 6 3 19 M0 -23 L0 21',
                  'nut':'M0 -23 Q-6 2 0 23 M0 -20 Q23 1 1 20 M0 -20 Q-21 1 0 20',
                  'peach':'M-7 -17 C10 -19 21 -4 5 19',
                  'jambu':'M-19 16 Q-12 11 -13 1 M13 0 Q15 10 21 16 M-10 19 Q0 13 11 19',
                  'tamarind':'M-11 -7 Q-7 -12 4 -10 M-12 9 Q1 2 10 11',
                  'fig':'M-6 -16 Q-26 19 -3 23 M-1 -17 Q20 5 6 21 M-5 -15 Q-6 8 0 24',
                  'tuber':'M5 -15 L12 -12 M-11 -6 L-4 -4 M-15 1 L-10 4 M4 8 L11 6 M-7 12 L-4 14',
                  'chestnut':'M-20 -3 Q-1 3 18 -4 M-19 9 Q-3 15 20 8 M-8 -10 Q-4 -5 8 -10',
                  'ginger':'M-16 5 Q-8 3 -10 -6 M-7 19 Q-2 10 7 13 M8 4 Q9 -3 15 -4 M-5 -13 Q0 -11 5 -14'}[kind]
        out += line(detail,tint(col,-.43),1.4)
    if kind=='corn':
        out += ''.join(oval(x,y,3.7,3.8,paint(tint(col,((y+x)%3-1)*.16)),tint(col,-.6),.9)
                       for y in range(-23,26,7) for x in (-11,-4,3,10) if y>-10 or abs(x)<(29+y)*.8)
    if kind=='ginger':
        out += oval(-2,21,8,6,paint(tint(col,.6)),tint(col,-.57),1.6)
        out += oval(0,-22,7,4,paint(tint(col,.4)),tint(col,-.46),1)
    if kind=='tuber':
        out += oval(-1,-21,10,5,paint(tint(col,.49)),tint(col,-.53),1.7)
    return out+at(oval(0,0,2.3,5.2,tint(col,.81),w=0),-9 if kind!='pod' else -6,-11,32)+dot(-12,-5,1.1,CREAM)


def slice_fruit(i,col):
    inner = {1:'#ff7a82',3:'#fffbd8',8:'#f6d797',11:'#ffb833',12:'#fff5c5',13:'#fff0b5',
             14:'#ffe5aa',18:'#f9d18f',20:'#e0484e',21:'#fff4dc',25:'#f5816f',26:'#fbc156',
             27:'#ffeaea',28:'#f9733e',29:'#ffcc6a'}.get(i,tint(col,.67))
    out = oval(0,0,24,23,paint(tint(col,-.1)))
    out += oval(0,-2,21,19,paint(inner),tint(col,-.47),1)
    if i in (21,25,11):
        for j in range(6):
            out += at(oval(0,-10,5.5,8.4,paint(inner),tint(inner,-.46),1),0,-2,60*j)
    elif i in (8,18,26,27,29):
        out += oval(0,-2,10,13,paint('#a45432' if i!=26 else '#c02820'))
        out += line('M-5 -6 Q-5 -10 -1 -12',HONEY,2)
    else:
        for j in range(8):
            out += at(oval(0,-10,1.4,2.5,paint('#513228' if i in (3,13,28) else '#ffa641'),INK,.6),0,-2,45*j)
    return out+line('M-17 -8 Q-12 -18 0 -18',CREAM,1.5)


def pick(i):
    col, green, kind = FRUIT[i],GREENS[i],HERBS[i]
    if kind=='mint':
        return (stems('M-18 41 Q-8 9 12 -22') +
                ''.join(at(leaf(3,tint(green,.12*j)),x,y,a,k,1.36*k)
                        for j,(x,y,a,k) in enumerate([(-6,12,-57,1.18),(1,-4,8,1.15),(-9,19,67,1.04),(-12,27,-95,.83),(-13,28,84,.75)])))
    if kind=='makrut':
        lime = at(leaf(5,green),0,-24,8,1.15,1.1)+at(leaf(5,tint(green,.2)),0,0,0,.85,.78)
        return stems('M-15 39 L-2 18') + at(lime,-10,23,-20,.94)+at(lime,-11,29,45,1.18)
    if kind in ('pea','champaca'):
        out = at(leaf(i,green),12,22,-60,1.65)+at(leaf(i+1,green),16,25,30,1.68)
        if kind=='champaca':
            petals = ''.join(at(path('M0 7 Q-16 -28 4 -36 Q17 -10 0 7',paint(col,'plain'),INK,1.4),0,13,a,1,1.2) for a in (-66,-34,0,34,65))
            return out+petals+at(petals,0,14,5,.57)
        return out+at(bloom(3,col),-8,2,11,1.62)+at(bloom(3,tint(col,.15)),19,20,38,.86)
    if kind=='ginger':
        return at(leaf(1,green),8,10,27,1.83)+at(fruit(kind,col),12,8,36,1.32)+at(fruit(kind,tint(col,.17)),-19,-7,-42,.94)
    out = stems('M0 0 Q-7 -38 8 -45')
    out += at(leaf(i,green),0,-34,-66-i%4*7,1.03,1.32)
    out += at(leaf(i+2,tint(green,.12)),0,-35,60+i%4*14,.85,1.07)
    main = fruit(kind,col,TEXTURE.get(i,''))
    if i in (6,16,17,19,20,23,24,27):
        amount = {6:5,16:3,17:4,19:6,20:3,23:7,24:2,27:3}[i]
        scale = 1.25-(amount-2)*.12
        for j in range(amount):
            x = ((j+1)%2*2-1)*(24-j*1.3)
            y = -10+(j//2)*18
            if j==amount-1 and amount%2:
                x = -3
            out += stems(f'M2 -30 Q{x} -33 {x} {y}',1.75)
            piece = main + (at(rosette(5,6,2.4,tint(col,-.45)),1,-16) if i==23 else '')
            out += at(piece,x,y,-x*.71,scale*(1-j*.018))
        if i in (6,27):
            out += at(slice_fruit(i,col),13,22,23,.89)
        return out
    if i==21:
        main += ''.join(at(leaf(5,'#82a832'),0,-24,a,.4,.48) for a in (-117,-84,55,114))
    out += at(main,-6,3,(i*13)%39-21,1.52,1.4)
    if i in (1,3,8,11,13,14,18,21,25,26,28,29):
        out += at(slice_fruit(i,col),21,23,21+i%6*7,.93,.79)
    elif i in (2,22,15,5):
        out += at(fruit(kind,tint(col,.07)),20,15,35,.99)
    return out


def slab(col,n=0):
    # Scored sides and broken top corners for hard sugars and brittle.
    x = 12+(n*13)%10
    out = path(f'M-22 -4 L3 -18 L{x} -13 L24 -10 L26 4 L-6 19 L-22 11Z',paint(tint(col,-.22),'silk'))
    out += path(f'M-22 -4 L3 -18 L{x} -13 L24 -10 L-4 6 Z',paint(col,'plain'),INK,1.65)
    out += line('M-5 7 L-6 18 M9 0 L8 10 M17 -4 L16 4',tint(col,-.45),1.5)
    out += line('M-17 -4 L3 -15 L9 -13 M-2 7 L3 4',tint(col,.67),1.7)
    return out


def plate(col):
    out = oval(0,4,45,16,paint(col,'silk'))
    out += oval(0,0,46,15,paint(tint(col,.57),'plain'))
    out += oval(0,0,38,10,paint(tint(col,-.1),'plain'),tint(col,-.37),1.1)
    return out+line('M-35 8 Q-21 15 -6 14',CREAM,1.8)


def rolls(col):
    out = path('M-9 20 L-11 -17 Q-2 -29 11 -19 L10 20Z',paint(col,'silk'))
    out += line('M-6 -15 L-4 13 M7 -12 L6 15',tint(col,.31),1.6)
    out += oval(0,19,10,6,paint(tint(col,-.2)))
    out += line('M-8 20 C-12 14 9 11 7 19 Q6 24 -2 21 Q-6 17 2 18',tint(col,.56),2.6)
    return out


def popcorn(col,i):
    out = ''
    for j in range(6):
        ang = math.pi*j/3
        out += oval(10*math.cos(ang),10*math.sin(ang),11+j%2,11+(i*j)%4,paint(col),INK,1.7)
    return out + oval(0,1,14,12,paint(col),w=0)+line('M-12 4 Q-7 1 -11 -5 M4 -6 Q11 -9 12 -2',tint(col,-.34))


def pumpkin(i):
    col = FILL[i]
    out = ''
    for x in (-13,13,-7,7,0):
        base = tint(col,.1*math.sin(x)) if i!=27 else palette('7ae9bc f96296 ffc046 8e69d0 ea8962')[(x+13)%5]
        out += oval(x,0,11,21-abs(x)*.31,paint(base),INK,1.65)
    return out+stems('M0 -16 Q-4 -24 3 -27',3)


def ingredient(i,spice):
    # A single ingredient, independent of how it is presented in the bag.
    col = (SPICE if spice else FILL)[i]
    if spice:
        if i in (0,10):
            return fruit('ginger',col)
        if i in (1,6):
            return rolls(col)
        if i in (2,7,20,23,26):
            if i in (7,26,20):
                return (path('M-18 9 L-6 -17 L17 -20 L13 11 L-6 19Z',paint(col)) +
                        path('M-18 9 L-6 -17 L17 -20 L-2 0Z',paint(tint(col,.26),'metal'),INK,1.3)+
                        line('M-2 0 L13 11 M-2 0 L-6 19',tint(col,-.5),2)+glint(-6,-10,5))
            return at(slab(col,i),0,0,13,.85,1.05)
        if i in (3,22,24):
            out = fruit('pod',col)
            if i in (22,24):
                out += at(rosette(5,8,4,paint(HONEY)),0,8)+glint(-6,-9,6)
            return out
        if i==4:
            return bloom(6,col)
        if i==5:
            return at(rolls(col),0,0,0,.45,.55)+at(leaf(i,HONEY),0,4,54,.74)
        if i in (8,11,21,29):
            return fruit('berry',col,'speckle' if i==21 else '')+at(rosette(5,5,2.5,INK),4,-18)
        if i==9:
            return ''.join(at(leaf(1,tint(col,j*.09)),0,15,j*20,.95,1.43) for j in (-2,1,2,-1,0))
        if i in (12,15,28):
            out = path('M-3 22 L-7 -12 L6 -12 L3 22 Q0 27 -3 22',paint(col,'silk'))
            out += oval(0,-14,9,10,paint(tint(col,.23)))
            out += path('M-11 -13 L-3 -8 L0 -13 L3 -8 L11 -13 L6 -4 Q-3 4 -11 -13',paint(col,'silk'),INK,1.8)
            if i==28:
                out += at(rosette(5,7,3,paint(HONEY)),1,-15)
            return out
        if i in (13,17,19,25):
            return fruit('berry' if i in (13,17) else 'nut',col)+path('M-16 -13 Q0 -29 16 -13 Q2 -7 -16 -13',paint(WOOD),w=1.3)
        if i==14:
            return fruit('tuber',col)
        if i==16:
            return ''.join(at(path('M0 19 Q-14 8 -2 -23 Q2 -29 3 -18 Q-3 1 7 15 Z',paint(col,'plain'),w=1.8),0,0,a,.75,1) for a in (-48,-11,27,69))
        if i in (18,27):
            return (path('M-5 19 Q-29 -12 -7 -21 L7 -22 Q33 -6 5 19Z',paint(CREAM))+
                    oval(0,-1,10,19,paint(col),w=1.7)+line('M-6 19 L-12 -10 M6 18 L16 -13',tint(CREAM,-.34),3))
    if i in (0,1,2,3,4,6,11,17,25):
        kind = 'oval' if i in (0,1,4,17,25) else 'berry'
        return (fruit(kind,col) + line('M3 -14 Q-5 -2 3 19',tint(col,-.4),1.6) if i in (0,4,6,17,25)
                else fruit(kind,col)) + (oval(3,-12,4,2,INK,w=0) if i==6 else '')
    if i in (5,8,12,14,23,26):
        out = slab(col,i)
        if i in (5,23,26):
            for x in range(-12,14,8):
                out += at(rosette(3 if i==23 else 4,5,4,paint(tint(col,.4)),.8),x,-6-x*.35,0,1,.75)
        if i in (8,12):
            out += line('M-19 9 L-7 16 L24 3',tint(col,-.58),3)
        return out
    if i in (7,10,21,22):
        return fruit('tuber',col)
    if i in (9,15):
        return fruit('mango' if i==9 else 'sop',col,'hex' if i==15 else '')
    if i==13:
        return ''.join(at(leaf(1,LEAF),0,-14,j,.57,.67) for j in (-55,49,-31,20,-4))+fruit('oval',col,'scale')
    if i in (16,24,27):
        return pumpkin(i)
    if i==18:
        return fruit('corn',col)+at(leaf(1,LEAF),-6,28,30,1.3,1.58)+at(leaf(1,'#9eb633'),6,29,-39,1.3,1.42)
    if i==19:
        return fruit('pear',col)+glint(6,-6,6)
    if i==20:
        return fruit('nut',col)
    if i==28:
        return slice_fruit(3,col)
    return rosette(5,25,12,paint(col),2.5)+rosette(5,14,8,paint(tint(col,.4)),1)


def ceramic_bowl(col,i):
    y = 22+(i%5)*3
    out = oval(0,y,22,6,paint(tint(col,-.16),'silk'))
    out += path(f'M-41 -5 Q-37 {y+7} 0 {y} Q36 {y} 41 -5 Q0 13 -41 -5Z',paint(col,'silk'))
    out += line(f'M-37 3 Q0 {y*.75} 37 3',HONEY,2.5)
    out += line('M-30 8 L-25 12',CREAM,2.3)
    return out


def cut_filling(i,col):
    # Cut faces show the actual fruit interior, not a shared ring of seeds.
    if i==9:
        cheek = path('M-25 9 C-22 -21 13 -29 25 -5 Q27 18 1 22 Q-19 24 -25 9Z',paint('#ff9912'))
        cheek += path('M-25 9 C-24 -20 15 -28 25 -5 C21 13 -5 23 -25 9Z',paint('#ffcf32'))
        return cheek+line('M-19 -2 Q-3 6 17 1 M-11 -11 Q3 -4 22 -6 M-4 -14 L-11 11 M10 -13 L4 10','#b96115',2)
    if i==13:
        ring = oval(0,4,25,21,paint('#cd821b'))+oval(0,-2,25,20,paint('#ffdb45'))
        for j in range(12):
            ring += at(line('M0 -8 L0 -16','#d78514',1.7),0,-2,30*j,1,.95)
        return ring+oval(0,-2,8,7,paint('#775532'))
    if i==15:
        return ''.join(at(fruit('oval',tint(col,.25*j)),x,y,a,.55,.67)
                       for j,(x,y,a) in enumerate(((-10,-4,-19),(10,-2,21),(-2,10,66))))
    if i==12:
        return path('M-24 17 Q-5 -27 18 -21 Q23 -18 25 -9 L-9 22Z',paint('#fff3b4'))+line('M-21 15 Q-6 -17 17 -20','#859541',5)
    wedge = path('M-24 -10 Q-22 26 5 20 Q26 14 25 -10 L0 -18Z',paint(col))
    flesh = '#c3f3ea' if i==19 else '#fff3c6' if i==16 else '#ffad32'
    wedge += path('M-24 -10 Q-13 18 7 13 Q20 11 25 -10 Q1 -22 -24 -10Z',paint(flesh),w=1.7)
    wedge += path('M-13 -8 Q0 16 15 -9 Q0 -14 -13 -8',paint(tint(flesh,-.31)),w=1.4)
    for x in (-7,0,7):
        wedge += at(oval(0,0,2,4,paint(CREAM),w=.85),x,-6+x%2,x*6)
    return wedge


def produce(i,spice):
    part = ingredient(i,spice)
    col = (SPICE if spice else FILL)[i]
    seed = random.Random(i+431*spice)
    def sideleaf(x,y,a,k=1):
        return at(leaf(i,GREENS[i]),x,y,a,k)
    def heap(count,scale=1):
        out = ''
        for row in range(count):
            for j in range(row+1):
                x = (j-row*.5)*59/count
                y = -4+(row+1-count)*48/count+seed.randrange(-3,4)
                out += at(part,x,y,seed.randrange(-72,73),scale*1.76/count)
        return out
    if spice and i in (5,17) or not spice and i in (20,29):
        # Ground malt, sesame butter, hazelnut cream, starfruit preserves.
        out = path('M-25 -29 Q-37 -22 -34 -13 L-34 20 Q-34 38 0 36 Q34 36 34 20 L34 -18 Q34 -23 25 -29Z',paint(col,'silk'))
        out += path('M-34 -8 Q0 2 34 -8 L34 18 Q0 30 -34 18Z',paint(CREAM,'silk'),w=1.4)
        out += path('M-29 -27 L-29 -37 Q0 -48 29 -37 L29 -27 Q0 -17 -29 -27',paint(GLAZE[i],'silk'))
        out += oval(0,-36,29,7,paint(tint(GLAZE[i],.34)),w=1.8)
        out += line('M-28 -14 L-28 -17 M-29 -22 L-26 -25 M-22 25 L-16 27',CREAM,2.7)
        out += at(part,0,9,15,.6)
        return out+at(part,26,28,31,.64)+at(part,41,22,65,.46)
    if (spice and i in (2,7,8,11,13,18,21,23,26,29)) or (not spice and i in (0,1,2,3,4,6,8,11,14,17,25)):
        count = (4,5,3,5,6)[i%5] if not spice else (3,4,3)[i%3]
        out = oval(0,-5,41,12,paint(GLAZE[i]))
        out += heap(count,1.13)
        out += ceramic_bowl(GLAZE[i],i)
        out += at(part,1,15,-30,.3,.23) if i%2 else at(rosette(5+i%3,6,3,paint(HONEY)),0,16)
        return out + at(part,28,27,63,.55)+at(part,44,16,33,.42)
    if spice and i==6:
        out = sideleaf(0,9,54,1.5)
        for x,y,a in ((-14,0,-34),(8,-1,42)):
            cane = at(part,0,0,0,1.3,1.69)
            cane += line('M-12 -5 L13 -5 M-13 2 L13 2',INK,5)
            cane += line('M-12 -5 L13 -5 M-13 2 L13 2',HONEY,2.5)
            out += at(cane,x,y,a)
        return out+at(bloom(0,'#f78a31'),-4,5,0,.54)
    if spice and i==10:
        out = sideleaf(-2,13,-40,1.6)+sideleaf(1,10,26,1.42)
        out += at(part,-5,5,-23,1.55)
        for j in range(3):
            disk = oval(0,0,19,14,paint('#c22e31'))+oval(0,-4,19,13,paint('#ffb091'))
            disk += line('M-12 -6 Q0 -16 11 -6 M-9 -1 Q-1 -6 10 -1','#e55a49',1.8)
            out += at(disk,13+j*7,11+j*8,-27+j*8,.94)
        return out
    if spice and i==12:
        out = sideleaf(0,1,23,1.34)+sideleaf(7,8,-49,1.52)
        for x,y,a in ((-19,-8,-56),(7,-1,37),(9,16,60),(-12,11,-24)):
            out += at(part,x,y,a,1.24)
        return out+at(bloom(6,'#ffdf77'),-14,27,31,.63)
    if spice and i in (1,15,16,28):
        n = (3,4,6,5)[i%4]
        out = sideleaf(-2,8,58,1.46)
        for j in range(n):
            out += at(part,(j-(n-1)/2)*11,5*math.sin(j),10*(j-(n-1)/2)+4,.97,1.55+(i+j)%3*.12)
        out += line('M-26 7 Q6 16 26 7',INK,8)+line('M-26 7 Q6 16 26 7',HONEY,5)
        out += at(bloom(i,'#eb4d28'),15,9,32,.4)
        return at(out,0,0,24)
    if spice and i in (4,9):
        return sideleaf(3,25,-65,1.62) + at(part,2,0,30,1.7) + at(part,-25,21,-22,.82)
    out = sideleaf(3,3,50+i%4*13,1.45)+sideleaf(3,4,-44-i%3*19,1.22)
    if not spice and i==22:
        out += at(part,-5,-3,-38,1.5)
        for x,y in ((0,16),(16,24),(31,17)):
            corm = oval(0,0,18,15,paint('#90629a'))+oval(0,-4,18,14,paint('#efd6ff'))
            for j in range(9):
                a = j*math.pi*.22
                corm += oval(11*math.cos(a),-4+8*math.sin(a),1.2,1.8,'#af70b7',w=0)
            out += at(corm,x,y,19,.86)
        return out+glint(-19,-12,7)
    out += at(part,-10,1,15+i%5*9,1.43)
    if not spice and i==10:
        out += at(rolls(col),22,13,30,1.43,.94)
        out += oval(11,30,14,8,paint(tint(col,.22)),w=2)
    elif not spice and i==21:
        out += path('M-11 11 C-5 4 7 1 4 -17 Q22 -7 19 11 Q27 -1 34 -2 Q48 32 23 40 Q-5 45 -11 11Z',paint('#f64916'))
        out += path('M6 32 Q6 21 15 19 L21 6 Q36 35 19 36Z',paint('#ffcb29'))
        out += glint(35,-8,7)
    elif not spice and i in (9,12,13,15,16,19,24,27):
        out += at(cut_filling(i,col),19,21,12,1.13)
    elif spice and i in (19,25,27):
        core = oval(0,0,22,23,paint(tint(col,-.24)))+oval(0,-2,19,19,paint(CREAM))
        core += at(fruit('nut',col if i==27 else '#c57b36'),0,-2,-13,.61)
        out += at(core,21,19,30,1,.91)
    else:
        out += at(part,18,17,42-i%7*16,.92)
        if i%2==0:
            out += at(part,28,-9,88,.64)
    return out


def textile(i):
    col, green = FIBRE[i],GREENS[i]
    seed = random.Random(i)
    out = ''
    if i==7:
        # The seed spike breaks open into a tuft of down on one side.
        out = at(leaf(1,green),-12,40,-16,1.4,2.1)+at(leaf(1,green),-12,40,43,1.3,1.9)
        for x,y,a in ((-15,-9,-9),(14,-14,27)):
            spike = stems('M0 55 L0 -30',3.4)
            spike += path('M-9 -16 C-8 -28 9 -27 9 -17 L9 14 Q8 27 -8 18Z',paint('#90432c','silk'))
            spike += line('M-5 -15 L-5 8','#eb9553',2.7)
            out += at(spike,x,y,a)
        return out+at(popcorn(col,i),15,8,12,.86)+at(popcorn(col,i),32,19,24,.54)
    if i==16:
        # Kapok erupts from a split woody capsule.
        out = at(leaf(1,green),-20,29,1,1.4,1.83)
        pod = path('M-28 34 Q-45 -13 24 -42 Q9 -28 8 -10 L-16 26Z',paint('#84433a','silk'))
        pod += line('M-26 23 Q-25 -9 7 -27','#ffcc73',3)
        out += pod+at(popcorn(col,i),7,-18,-25,1.2)+at(popcorn(col,i),-6,5,-9,1.23)
        out += path('M-37 39 Q-15 9 6 9 Q28 4 42 -24 Q41 27 -23 33Z',paint('#ad602d','plain'))
        out += line('M-25 30 Q15 17 30 2',HONEY,2.5)
        return out+at(popcorn(col,i),23,23,1,.65)
    if i==22:
        # Silk streaming off the freshly split silver fig.
        out = at(leaf(2,green),-7,-11,48,1.25)+at(fruit('fig','#765994'),-8,-6,-19,1.35)
        for j in range(3):
            floss = 'M-19 -6 C-12 15 25 -15 31 4 C43 29 -8 14 0 38'
            out += at(line(floss,INK,11)+line(floss,tint(col,-.1*j),7),-4+4*j,5*j,-7*j)
        return out+glint(17,0,8)
    if i==23:
        out = at(leaf(1,green),4,0,57,1.58)+at(leaf(1,green),-3,13,-48,1.36)
        for x,y in ((-17,10),(9,17)):
            stalk = path('M-11 -43 L12 -43 L15 21 L-13 21Z',paint('#61a15a','silk'))
            for z in (-43,-12,20):
                stalk += oval(0,z,13,4,paint('#b9dc71'),INK,1.8)
            out += at(stalk,x,y,32)
        return out+at(popcorn(col,i),-13,12,-17,.87)+at(popcorn(tint(col,.3),i),11,18,23,1.13)
    if i in (19,27,29):
        # Wooden bobbin with diagonal thread and a loose tail.
        tail = 'M11 8 C53 5 18 47 49 31'
        out = line(tail,INK,7)+line(tail,col,4)
        for y in (28,-29):
            out += oval(0,y,29,10,paint(WOOD,'silk'))
        out += path('M-23 -29 Q0 -21 23 -29 L24 26 Q0 36 -24 26Z',paint(col,'silk'))
        for y in range(-23,27,7):
            out += line(f'M-22 {y} Q-4 {y+8} 22 {y+1}',tint(col,-.33),1.7)
        out += line('M-21 15 L21 -16 M-22 20 L21 -9',tint(col,.75),2.6)
        out += oval(0,-32,29,9,paint('#cf824c'))+oval(0,-33,9,4,INK)
        if i==29:
            out += at(bloom(i,'#fc89fd'),-12,7,-12,.97)
        elif i==27:
            out += at(rosette(10,21,12,paint('#fd7538')),-15,11)+oval(-15,11,9,9,paint(HONEY))
        else:
            out += at(leaf(1,green),-17,29,-36,1,1.34)+at(bloom(0,'#90b6fc'),-20,4,23,.66)
        return at(out,0,0,{19:-21,27:54,29:12}[i])
    if i==5:
        out = stems('M-8 36 Q0 17 0 -24 M-1 4 Q7 13 27 0 M-7 29 Q-12 6 -24 -6')
        for j, (x,y) in enumerate(((0,-21),(19,4),(-17,7))):
            out += at(leaf(1,green),x,y+18,49,1)
            out += at(leaf(1,green),x,y+18,-44,.91)
            out += at(popcorn(col,i),x,y,17*j,.92-j*.1,1+j*.08)
        return at(out,0,0,i-13)
    if i in (2,20):
        # Shavings curl forward, with thin darker undersides.
        curl = path('M-21 -21 Q-12 -40 10 -33 C50 -19 -23 -1 -10 16 Q-5 25 16 8 L19 26 C-20 53 -47 7 -5 -15 Q1 -21 -21 -21Z',paint(col,'plain'))
        curl += path('M-21 -21 Q-10 -33 1 -17 L-9 -10 Q-13 -17 -21 -21Z',paint(tint(col,-.35)))
        curl += line('M10 -24 C32 -17 -35 8 -14 24',tint(col,.68),2.8)
        out = at(leaf(i,green),4,3,-50,1.41)
        if i==20:
            return out+at(curl,-12,-1,-34,1.19)+at(curl,19,4,17,.93)
        return out+at(curl,5,-11,72,1.14)+at(curl,-13,10,59,.95)+at(curl,21,22,54,.73)
    if i==18:
        for x,y,a in [(-17,-3,-14),(11,-8,25),(7,14,51)]:
            pith = path('M-14 -23 L14 -23 L15 22 Q0 30 -15 22Z',paint('#b37940','silk'))
            pith += line('M-8 -12 V17 M3 -4 V19 M8 -15 V6',tint(col,-.47),2)
            pith += oval(0,-23,15,9,paint(col))
            pith += oval(0,-23,10,5,paint('#ffedbf'),w=1.3)
            out += at(pith,x,y,a)
        return out+at(leaf(i,green),18,38,55,1)
    if i in (3,12,13,17):
        for j in range(3+i%3):
            offset = (j-1.5)*11
            d = 'M-7 -26 Q-3 7 -9 32 L5 35 Q14 0 10 -28Z'
            bark = path(d,paint(tint(col,-.06*j),'silk'))
            bark += line('M0 -23 Q4 4 -3 29 M6 -17 Q6 7 3 16',tint(col,-.37),1)
            bark += at(rolls(tint(col,.17)),1,-26,0,.9,.24)
            bark += line('M-6 28 L-7 34 M1 28 L-1 34',tint(col,.56))
            out += at(bark,offset,seed.randrange(-6,6),seed.randrange(-22,23),1+j*.08,1)
        return at(out,0,0,{3:61,12:-15,13:32,17:7}[i])+at(leaf(i,green),-4,21,14,.92)
    if i in (6,8,9,25):
        out = at(leaf(i+2,green),17,19,31,1.46)
        for j in range(5+i%4):
            stroke = tint(col,seed.random()*.32)
            loop = 'M-31 0 C-31 -20 31 -20 31 0 C31 19 -31 19 -31 0'
            out += at(line(loop,INK,7)+line(loop,stroke,4.4)+line('M-28 2 Q-24 11 -8 12',tint(stroke,.72),1.4),-3+j*.43,11-j*3.3,seed.randrange(-7,9),1,1.1)
        out += path('M-11 4 Q-14 18 -10 28 L4 28 Q-1 21 4 5Z',paint(GLAZE[i],'silk'))
        out += at(bloom(i,FRUIT[i]),-4,15,21,.52)
        return at(out,-2,0,-31)
    n = 8+i%4
    for j in range(n):
        angle = (j-(n-1)/2)*(4+i%4*1.6)
        length = seed.choice((34,45,49))
        reed = line(f'M0 24 L0 -{length}',INK,6)+line(f'M0 24 L0 -{length}',tint(col,seed.uniform(-.12,.27)),3.4)
        if i in (4,11,26):
            reed += at(leaf(1 if i!=26 else 2,col),0,7,0,.62,1.47)
        elif i in (0,21,24,28):
            reed += at(leaf(1,tint(col,.25)),0,-length+11,0,.62,.79)
            if i>=21:
                reed += at(rosette(4,6,2,paint(HONEY)),0,-length-11)
        out += at(reed,0,11,angle,1,seed.uniform(.83,1.12))
    out += path('M-13 -1 Q0 2 13 -1 L12 10 Q0 15 -13 10Z',paint(tint(GLAZE[i],-.2),'silk'))
    out += line('M-10 4 Q0 7 11 4',HONEY,2)+at(bloom(i,FRUIT[i]),9,6,0,.42)
    return at(out,0,0,16+i%3*12)


def stamp(i,col):
    # Painted botanical seals for the paper and ceramics, plus animal motifs.
    if i==0:
        out = line('M11 -5 Q13 -18 22 -21 M13 -4 Q21 -14 28 -13',INK,2.1)
        out += path('M-24 -2 Q-13 -8 10 -5 L13 4 Q-5 10 -24 -2Z',paint(col,'metal'))
        out += oval(13,-3,7,8,paint(col),INK,2)+dot(15,-5,2.3,INK)
        legs = 'M4 4 L-10 -14 L-17 12 L-24 14 M10 5 L16 14 L22 14'
        return out+line(legs,INK,5)+line(legs,col,2.2)
    if i==5:
        out = at(popcorn(col,5),0,-4,-15,.89)
        return out+path('M-22 4 L-6 10 L0 3 L6 10 L21 4 Q-1 30 -22 4Z',paint('#64a358'))
    if i==8:
        out = path('M-7 16 C-12 8 -32 1 -24 -10 Q-23 -16 -16 -14 Q-11 -23 -5 -18 Q1 -27 8 -18 Q14 -21 17 -13 Q29 -13 24 -4 Q23 4 6 16Z',paint(col,'metal'))
        for x in (-19,-11,0,11,19):
            out += line(f'M{x*.15} 11 Q{x*.68} -1 {x} {-15+abs(x)*.4}',tint(col,-.6),1.85)
        return out+oval(0,13,8,5,paint('#fff1d6'),w=1.6)
    if i==10:
        out = oval(0,0,17,19,paint(col))
        for x,y in ((-8,-5),(1,-8),(8,1),(-3,8),(-11,4),(7,10)):
            out += dot(x,y,1.8,tint(col,-.65))
        return out+at(leaf(1,'#709632'),0,-13,72,.74,.6)
    if i==29:
        tail = 'M-25 10 C-20 -7 8 22 10 8 C11 -2 -12 5 -6 -11 Q-5 -17 6 -13'
        out = line(tail,INK,11)+line(tail,col,7)
        out += path('M2 -11 L-4 -23 L7 -18 L11 -25 L14 -17 L20 -14 L28 -12 L27 -6 L15 -5 L19 -1 L10 -1 L4 -5Z',paint(col))
        out += line('M22 -6 Q29 3 33 -5 M11 -16 L14 -13',INK,1.6)
        return out+dot(15,-12,1.7,INK)
    if i in (7,9,13,17,20,21,25,26):
        silhouettes = {
            7:'M-14 2 Q-6 -19 4 -15 Q17 -14 17 -6 L30 -3 L16 -2 Q10 13 -5 11 L-23 20 L-15 9 L-27 11Z',
            9:'M0 -5 C-33 -36 -30 2 -13 0 C-31 13 -6 24 -1 6 C3 18 23 19 14 1 C34 -2 26 -34 0 -5',
            13:'M-25 5 L-28 -7 L-20 -5 L-22 -14 L-13 -9 L-12 -19 L-3 -13 L3 -20 L9 -10 L17 -12 L16 -6 L28 7 Q18 18 -6 14 Q-26 12 -25 5',
            17:'M14 -4 Q30 -17 24 1 Q24 7 15 5 L10 9 L12 15 L5 16 L5 9 Q-3 11 -11 5 Q-28 -12 -22 10 Q-32 -16 -14 -9 L-6 -14 L-3 -9 L-6 -5 L1 -4 L8 -13 L11 -11 L9 -6Z',
            20:'M12 -9 Q21 -20 25 -1 Q23 16 -11 9 L-28 15 L-22 3 L-29 -6 L-12 -2 Q1 -20 12 -9',
            21:'M3 -11 C11 -20 16 -9 11 -4 C26 -10 26 16 8 3 C9 21 -9 23 -10 6 C-29 12 -26 -9 -8 -7Z',
            25:'M-16 12 Q-24 -5 -10 -6 Q-28 -28 -13 -23 L-4 -8 Q-7 -29 1 -26 Q8 -22 3 -9 Q12 -15 17 -3 L16 2 Q27 3 17 10 Q3 22 -16 12',
            26:'M-23 6 Q-6 10 -22 -18 L-7 -10 L-5 -23 L2 -5 Q5 -16 18 -12 L26 -7 L13 -5 Q10 9 -2 9 Q-14 29 -31 16 L-13 13Z',
        }
        out = path(silhouettes[i],paint(col,'metal'),INK,1.8)
        out += dot(18 if i not in (21,25,7) else 8,-3,1.9,INK)
        out += line('M-11 3 Q-6 -3 3 -1',tint(col,.75),1.7)
        return out
    if i in (1,6,12,22,27):
        return bloom(i,col)
    if i in (2,3,15,16):
        return at(leaf(i,col),-13,14,43,1.18,1.32)+at(leaf(i+3,col),-10,14,82,.82)
    if i in (11,18,19):
        return ''.join(at(rosette(3 if i!=18 else 4,11,9,paint(col)),x,y) for x,y in ((0,-9),(-10,6),(10,6)))
    if i in (4,14,28):
        return ''.join(at(line('M-23 0 Q-12 -12 0 0 T24 0',col,4),0,j*8) for j in (-1,0,1))
    return rosette(5,21,12,paint(col,'metal'))+rosette(5,10,5,paint(tint(col,-.29)))


def paper(i):
    base = tint(FIBRE[i],.42+i%4*.09)
    ink = tint(GLAZE[i],-.2)
    seed = random.Random(23*i)
    out = ''
    if i in (4,14,26):
        for j in range(9):
            fold = path('M-2 5 L-10 -61 Q0 -68 11 -62 L3 4 Z',paint(tint(base,-.04*(j%2)),'silk'),INK,1.8)
            fold += line('M-6 -53 L7 -53 M0 -50 L0 -4',ink,1.3)
            out += at(fold,0,24,(j-4)*14)
        return out + at(stamp(i,ink),0,-10,0,.68)+oval(0,27,7,7,paint(HONEY))
    pieces = 1 if i in (2,7,8,16,20,23,29) else 2+i%3
    top = -34-(i*7)%10
    w = 24+i%6*1.9
    for j in range(pieces):
        corners = f'M{-w} {top} L{w} {top+1} L{w-2} 27 L{w-12} 36 L{-w} 36Z'
        page = path(corners,paint(tint(base,-.08*(pieces-j-1)),'plain'))
        page += line(f'M{-w+3} 30 L{-w+3} {top+4} L{w-5} {top+4}',CREAM,1.45)
        page += path(f'M{w-12} 36 L{w-10} 25 L{w-2} 27Z',paint(tint(base,.47)),w=1.3)
        for _ in range(28):
            x,y = seed.randint(-20,20),seed.randint(-29,24)
            page += line(f'M{x} {y} l{seed.randrange(2,6)} {seed.randrange(-3,3)}',tint(base,seed.choice((.42,-.16))),.83)
        out += at(page,(j-pieces+1)*3,(pieces-j-1)*2,-6*(pieces-j-1))
    if pieces==1:
        for y in (top,34):
            out += at(rolls(base),-1,y,90,.55,w/18.5)
    if i in (1,5,9,13,19,21,22,24,28,29):
        for y in (-25,22):
            for j in range(7):
                out += at(rosette(4,3.6,1.1,ink,.45),(j-3)*6,y,i*14)
    if i==9:
        frond = line('M0 18 Q-4 -9 2 -23','#2f6339',3)
        for y in (-15,-8,-1,6,13):
            for side in (-1,1):
                frond += at(leaf(1,'#509751'),-1,y,side*52,.47,.43+y*.008)
        out += at(frond,-5,-2,19,1.12)+at(stamp(i,ink),12,-7,21,.55)
    elif i==15:
        out += at(bloom(0,'#e83a54'),0,-1,15,.93)
    elif i==21:
        out += oval(2,5,14,14,paint('#f9da39'),w=0)+at(stamp(i,ink),0,-3,24,.84)
    else:
        out += at(stamp(i,ink),0,-3,i%3*8,1,.93)
    out += at(bloom(i,FRUIT[i]),-w+6,24,0,.42)
    return at(out,0,0,i%7*6-17)


# Each profile is lip radius, waist position, maximum shoulder, base,
# depth, accessory. Anchor y=0 is the mouth, viewed from slightly above.
FORMS = [
    (34,27,31,21,48,'grip'), (27,29,35,26,57,'loop'), (23,37,24,22,63,'joint'),
    (11,23,44,19,69,'cap'), (23,19,41,26,53,'spout'), (29,46,25,21,63,''),
    (44,26,32,13,34,'foot'), (39,25,33,22,41,'lid'), (40,17,41,20,33,''),
    (24,28,38,23,64,'pitcher'), (21,7,41,26,51,'lid'), (22,15,45,19,45,'spout'),
    (39,7,37,23,23,''), (25,12,38,23,41,'lid'), (36,41,37,26,54,'grip'),
    (12,28,36,19,72,'cap'), (20,11,31,14,49,'lid'), (28,12,42,28,57,'lid'),
    (30,24,26,16,52,'grip'), (18,21,42,24,59,'pitcher'), (27,10,30,29,60,'lid'),
    (17,17,40,19,52,'cap'), (30,17,37,23,53,'tureen'), (10,28,33,26,67,'cap'),
    (20,23,39,19,62,'spout'), (32,19,42,18,44,'loop'), (11,30,36,16,72,'pitcher'),
    (45,23,39,16,36,'foot'), (11,12,57,19,66,'cap'), (24,24,38,23,62,'spout'),
]


def vessel(i,form,col,mark,drink=None):
    r,y,b,f,h,extra = form
    metal = paint(HONEY,'metal')
    side = f'M{-r} 0 C{-r} {y*.56} {-b} {y*.43} {-b} {y} Q{-b} {h*.95} {-f} {h}'
    other = f'Q0 {h+10} {f} {h} Q{b} {h*.95} {b} {y} C{b} {y*.43} {r} {y*.56} {r} 0Z'
    out = ''
    if extra in ('grip','loop','pitcher','spout','tureen'):
        handle = f'M{r-3} 7 C{b+33} -8 {b+22} {h*.78} {f-5} {h-5}'
        if extra=='loop':
            handle = f'M{r-1} 8 C{b+25} -6 {b+23} {h} {b-6} {h-10}'
        out += line(handle,INK,11)+line(handle,tint(col,-.16),6.5)
        out += line(f'M{r+4} 6 Q{b+11} 2 {b+13} 13',tint(col,.64),2.1)
        if extra=='tureen':
            out += at(out,0,0,0,-1,1)
    if extra in ('spout','pitcher'):
        if extra=='spout':
            out += path(f'M{-b+18} {h-6} Q{-b-12} {h-10} {-b-18} 6 L{-b-23} 0 L{-b-9} 1 Q{-b-6} {y} {-b+17} {y}Z',paint(col,'plain'))
            out += oval(-b-16,0,8,3,metal,INK,1.5)
            out += line(f'M{-b-13} 7 Q{-b-10} 23 {-b-6} 25',CREAM,1.8)
        else:
            out += path(f'M{-r-14} -4 Q{-r} -10 {-r+9} 1 L{-r+2} 19 Q{-r-2} 8 {-r-14} -4',paint(col))
    foot = 9 if extra=='foot' else 3
    out += oval(0,h+foot,f+2,6,paint(tint(col,-.14),'silk'))
    out += line(f'M{-f} {h} Q0 {h+7} {f} {h}',INK,foot+4)+line(f'M{-f} {h} Q0 {h+7} {f} {h}',HONEY,foot)
    out += path(side+other,paint(col,'silk'))
    if extra=='joint':
        out += oval(0,h*.58,b+2,6,paint(tint(col,-.3),'silk'))
    if not drink and i==28:
        out += oval(0,h*.55,14,15,paint(tint(col,-.57)),HONEY,3)
        out += oval(-2,h*.55-2,9,11,paint('#f6c532'),INK,1)
    else:
        out += at(mark,0,h*.59+2,0,min(b/35,.91),min(h/61,.91))
    out += line(f'M{-b+5} {y} l1 4',tint(col,.82),3.3)
    out += line(f'M{-f+6} {h-4} Q0 {h+1} {f-6} {h-4}',HONEY,1.8)
    out += oval(0,0,r+2,11,metal)
    out += oval(0,0,r-1,8.5,paint(tint(col,-.47),'plain'),INK,1.4)
    if drink:
        out += oval(0,1,r-2,7.5,paint(drink),tint(drink,-.47),1.1)
        out += line(f'M{-r+5} 1 Q{-r+9} -4 -7 -4',tint(drink,.68),1.6)
    if extra in ('lid','spout','tureen','cap'):
        top = 10+i%4*3
        out += path(f'M{-r-1} 0 Q0 {-top*2} {r+1} 0 Q0 12 {-r-1} 0',paint(tint(col,.15)))
        out += oval(0,-top,5+i%4,5,metal)
        out += line(f'M{-r*.66} -2 L{-r*.39} {-top*.54}',CREAM,2.1)
    return out


def pottery(i):
    r,y,b,f,h,extra = FORMS[i]
    col = GLAZE[i]
    mark = stamp(i,HONEY if i%3 else tint(col,.78))
    if i==22:
        mark = at(bloom(1,'#f693bb'),0,0,15,1.03,.83)+oval(0,1,8,8,paint('#ecffff'))
    if i==12:
        mark = ''
    out = vessel(i,FORMS[i],col,mark)
    if i in (0,7,14,25):
        out = at(plate(tint(col,.15)),0,h+3,0,.9)+out
    if i==12:
        out = at(out,0,0,0,1,1.36)
        out += at(leaf(1,'#599346'),-2,4,-39,1.16,1.27)
        out += at(bloom(i,'#fffee7'),4,-8,16,1.22,.91)
    if i==22:
        out += oval(0,-20,9,9,paint('#d2fbf4'))+glint(-5,-24,4)
    if i==29:
        out += at(rosette(6,12,7,paint('#ff9131')),0,-17,11)
        out += at(oval(0,0,6,6,paint('#ffda4b')),0,-17)
    if i in (4,11,21,24,29):
        arch = f'M{-b*.7} 10 Q0 -80 {b*.78} 11'
        arch = line(arch,INK,8)+line(arch,HONEY,4)
        out = arch+out
    out += glint(-r*.7,-5,4)
    return at(out,0,-h*.4)


def coffee_bean():
    out = oval(0,0,9,13,paint('#894025'),INK,2)
    return out+line('M2 -11 Q3 -7 -1 -2 Q-5 6 0 11','#462124',2)+line('M-5 -5 L-4 -7',HONEY,1.4)


def crushed_ice(x,y,angle=0,k=1):
    cube = path('M-8 -5 Q-7 -10 5 -8 Q10 -6 7 4 L5 7 L-6 6 Z',paint('#a1e4ec'),'#40648b',1.5)
    cube += line('M-5 0 L-5 -5 L2 -6','#fffde8',2.3)
    return at(cube,x,y,angle,k,alpha=.9)


def iced_kopi(i):
    # A heavy cut glass, sundae, kopi mug, shallow crème brûlée and rose cordial.
    # Use different silhouettes and large toppings to distinguish the dark brews.
    r, waist, b, foot, h, extra = {
        2: (32,31,28,22,63,''),
        8: (34,27,28,10,46,'foot'),
        14:(29,34,35,26,52,'grip'),
        20:(41,12,37,25,36,''),
        26:(26,14,31,12,51,'foot'),
    }[i]
    glass = {2:'#b36029',8:'#dc9a59',14:'#52263c',20:'#9d481d',26:'#a54468'}[i]
    topping = {2:'#6d291a',8:'#d48a44',14:'#39192b',20:'#e88119',26:'#782641'}[i]
    part = ingredient(i,True)
    out = ''
    if i in (8,26):
        out += oval(0,h+19,24,6,paint(tint(GLAZE[i],.35),'metal'))
        out += path(f'M-10 {h} Q0 {h+10} -13 {h+18} Q0 {h+23} 13 {h+18} Q0 {h+10} 10 {h}Z',
                    paint('#93ced7','metal'))
    if i==20:
        out += at(plate('#44b9af'),0,h+6,0,1.09)
    body = vessel(i,(r,waist,b,foot,h,extra),glass,'',topping)
    out += at(body,0,0,0,-1,1)
    if i in (2,14):
        # Fluted walls on the toffee tumbler, bevelled rim on the kopi O mug.
        for x in (-2,-1,0,1,2):
            out += line(f'M{x*10} 15 L{x*8} {h-8}',tint(glass,-.55),3.6)
            out += line(f'M{x*10+2} 16 L{x*8+2} {h-10}',tint(glass,.36),1.8)
        out += line(f'M{-foot} {h} Q0 {h+8} {foot} {h}','#84ced3',4)
        if i==14:
            out += line('M-33 5 Q-2 20 31 6','#bbf3ee',3.2)
    else:
        ribbon = 'M-23 16 Q-9 11 0 19 T23 17'
        out += line(ribbon,INK,8)+line(ribbon,'#ffc1d2' if i==26 else CREAM,5)
    if i==20:
        out += oval(0,-3,38,9,paint('#e89c1d'),INK,1.8)
        out += line('M-33 -1 L-13 -5 L-9 -1 L-14 4 M-9 -1 L6 -3 L12 3 L28 -4 M6 -3 L1 -10','#74321b',2)
        for x,y,a,k in ((-19,-14,-16,.63),(6,-22,21,.9),(24,-11,54,.57)):
            out += at(part,x,y,a,k)
        out += glint(12,-32,7)
    else:
        straw = {2:'M10 -3 L18 -32 L39 -36',8:'M12 -3 L34 -31',14:'M-10 -3 L-15 -31',26:'M8 -1 L29 -40'}[i]
        out += line(straw,INK,8)+line(straw,tint(GLAZE[i],.22),4.6)
        for x in (-16,1,17):
            out += crushed_ice(x,-4,24+x,.91)
        if i==8:
            cream = 'M-27 -4 C-31 -16 -15 -13 -14 -19 Q-16 -25 2 -30 L-1 -40 Q17 -35 16 -23 Q29 -20 23 -11 Q34 -3 16 1 Q-10 7 -27 -4Z'
            out += path(cream,paint('#fff5ce'))
            out += line('M-20 -11 Q8 -5 18 -19 M-8 -19 Q3 -18 12 -26','#bf692b',3.4)
            out += at(part,-18,-24,23,.43)
        if i==26:
            out += at(bloom(0,'#fb5277'),-18,-14,18,.83)
            out += at(part,1,-21,-20,.64)+glint(1,-33,6)
        if i==2:
            out += at(part,-14,-15,-43,.77)+at(part,5,-10,6,.52)
    out += line(f'M{-b+7} {waist} l1 8',CREAM,2.7)
    out += at(part,24,h+2,-26,.88)+at(coffee_bean(),-20,h+5,-53,.83)
    return at(out,0,-12)


def drink(i,kopi=False):
    col = tint(GLAZE[i],.46) if kopi else tint(FRUIT[i],.27)
    liquid = tint('#7f321c',i%4*.07) if kopi else TEA[i]
    if kopi and i%6==2:
        return iced_kopi(i)
    cold = not kopi and i in (1,2,5,7,9,13,15,16,21,23,27)
    # Local kopi handles face left. Tea is served in cups or tall iced glasses.
    if cold:
        form = {
            1:(32,23,29,19,52,'grip'), 2:(30,37,23,19,62,''),
            5:(27,43,30,22,60,''), 7:(25,31,29,21,58,'loop'),
            9:(36,21,30,12,48,'foot'), 13:(28,9,31,21,55,''),
            15:(34,20,30,22,49,''), 16:(32,33,19,11,51,'foot'),
            21:(32,23,37,23,49,'grip'), 23:(24,32,28,18,64,''),
            27:(30,15,35,16,52,'foot')
        }[i]
        col = tint(liquid,.24)
    elif kopi:
        # Distinct enamel mugs, pedestal cups and rice bowls. Match the large
        # front medallion to the featured ingredient rather than a bean logo.
        profiles = ((29,19,29,25,53,'grip'), (35,25,31,17,43,'loop'),
                    (38,14,35,16,38,'foot'), (26,32,33,23,54,'loop'),
                    (34,18,37,20,43,'grip'))
        form = profiles[(i+i//6)%len(profiles)]
        col = tint(GLAZE[i],.18)
    else:
        r = 30+(i*5)%7
        form = (r,10+(i*11)%21,r+(i*3)%11-5,r-(6+i%6),36+(i*5)%17,'loop' if i%3 else 'grip')
    r,_,b,_,h,_ = form
    if kopi:
        mark = oval(0,0,17,17,paint('#f9d887'),INK,2)
        mark += at(ingredient(i,True),0,0,-25,.54)
    else:
        mark = at(leaf(i,GREENS[i]),-8,16,38,1.13)
    out = at(plate(tint(GLAZE[i],-.09)),0,h+4,0,.94,1) if not cold else ''
    body = vessel(i,form,col,mark,liquid)
    out += at(body,0,0,0,-1 if kopi else 1,1)
    if cold:
        if i in (9,16,27):
            out = oval(0,h+16,22,6,paint('#86c5d6','metal'))+line(f'M0 {h} v15','#75bbd2',9)+out
        if i in (2,9,16,21,23,27):
            wave = 'M-19 19 Q-10 11 0 19 T19 19'
            out += line(wave,tint(liquid,-.48),6)+line(wave,tint(FRUIT[i],.65),3.7)
        if i==5:
            for j in range(6):
                out += oval(j*6-15,h-6+j%2*2,3,3,paint(INK),w=.7)
        for x in (-12,2,16):
            out += crushed_ice(x,-4,-35+x,.85)
        straw = f'M9 -5 L{17+i%5} -23 L35 -32'
        out += line(straw,INK,7)+line(straw,tint(GLAZE[i],.14),4.3)
        out += line(f'M{-b+6} 15 l2 10 M{-b+9} 30 l0 2',CREAM,2)
        if i==15:
            out += path('M-30 -3 Q-28 -14 -20 -14 Q-12 -27 -6 -23 Q5 -34 15 -17 Q27 -16 30 -4 Q6 10 -30 -3Z',paint('#b7e74c'))
            out += crushed_ice(8,-12,-16)+crushed_ice(-7,-9,28,.76)
        if i==16:
            out += oval(0,0,29,7,paint('#f7ba30'),w=1.6)
            out += at(fruit('tamarind',FRUIT[i]),-15,-12,40,.79)
            out += glint(15,-4,6)
    else:
        for j in range(2 if i%2 else 3):
            steam = 'M0 0 Q-7 -6 0 -13 Q7 -19 2 -26'
            curl = line(steam,'#8c574e',5.2)+line(steam,'#ffeaba',3.1)
            out += at(curl,-10+11*j,-13,j*3-5,.87,.58+(i+j)%3*.15,.92)
    if kopi:
        out += line('M-17 -1 C-14 8 29 4 13 -2 Q7 -6 -5 -3 Q-10 0 4 1',CREAM,1.6)
        # A whole spice perched on the saucer plus a smaller garnish in the brew.
        part = ingredient(i,True)
        out += at(part,26,h-3,14+i*13,.89,.82)
        out += at(part,10,-5,24+i*4,.49,.33)
        out += at(coffee_bean(),-21,h+6,-60,.66)+at(coffee_bean(),-31,h+1,33,.58)
    else:
        kind = HERBS[i]
        if kind in ('mint','makrut'):
            part = at(leaf(i,GREENS[i]),0,15,0,1.35,1.18)
        elif kind in ('champaca','pea'):
            part = bloom(i,FRUIT[i])
        else:
            part = fruit(kind,FRUIT[i],TEXTURE.get(i,''))
        if i!=16:
            out += at(part,-r+3,-4,12*i-15,.7,.62)
        out += at(leaf(i,GREENS[i]),-r+7,-3,37,.61,.69)
        cut = slice_fruit(i,FRUIT[i]) if i not in (0,4,7,9,12,15,16) else part
        out += at(cut,-r+1,h-3,i*17,.85,.67)
        out += glint(r*.58,-5,4.5)
    return at(out,0,-h*.45)


def kueh(i):
    col = FILL[i]
    leafage = ''.join(at(leaf(5,tint('#409345',j*.1)),-j*21,18+j*6,68*j,1.71,2.0) for j in (-1,1))
    out = at(leafage,0,0,0,1,.84)
    seed = random.Random(i*19)
    def bun(icing,fold=False):
        s = path('M-27 4 Q-27 -21 -1 -22 Q25 -23 27 4 Q27 20 0 20 Q-28 20 -27 4',paint(icing))
        s += line('M-20 -5 Q-17 -12 -10 -14',tint(icing,.71),2.8)
        if fold:
            s += line('M-21 4 Q-17 -9 -4 -15 Q-9 -3 -7 6 M4 -15 Q15 -9 19 3 M5 -14 L9 -1',tint(icing,-.36),1.6)
            s += oval(0,-15,10,5,paint(icing),w=1.7)
        for _ in range(14):
            x,y = seed.randrange(-18,18),seed.randrange(-6,13)
            s += at(oval(0,0,2,1,seed.choice((CREAM,tint(col,-.24))),w=0),x,y,x*y)
        return s
    if i==5:
        # Brittle rolls have a cracked glaze, exposed peanuts and broken ends.
        shell = path('M-16 24 L-17 -24 L-9 -31 L0 -27 L7 -30 L16 -25 L17 23Z',paint(col,'silk'))
        shell += line('M-13 -15 L0 -10 L-5 5 L12 12 M0 -10 L8 -19','#773922',2.4)
        for x,y in ((-9,-20),(6,-6),(-8,9)):
            shell += at(oval(0,0,4,6,paint('#ffe2a1'),w=1.4),x,y,29)
        shell += oval(0,22,17,11,paint('#feba40'))+oval(0,21,12,7,paint('#883b21'),w=1.5)
        shell += at(ingredient(0,False),-4,20,58,.24)+at(ingredient(0,False),6,22,18,.2)
        return out+at(shell,-13,-7,42)+at(shell,14,6,59,1.06)
    if i==20:
        # Show the cut spiral face-on, with an ivory sesame filling.
        spiral = oval(0,8,28,28,paint('#a95a27'))+oval(0,0,28,28,paint('#d78c41'))
        swirl = 'M-20 13 C-40 -27 25 -35 21 0 C19 25 -15 22 -14 0 C-13 -13 8 -13 8 -1 Q7 8 0 4'
        spiral += line(swirl,'#76372a',8.5)+line(swirl,CREAM,5.6)
        for x,y in ((-19,-7),(-8,-17),(17,9),(4,18)):
            spiral += at(oval(0,0,1.8,3.4,paint('#ffebaf'),w=.9),x,y,41)
        return out+at(spiral,-17,-8,13,.86)+at(spiral,13,7,-22,1.11)
    if i==10:
        # Ang ku kueh has a domed tortoiseshell mould.
        out += oval(0,4,39,29,paint('#9f2238'))+oval(0,-3,39,29,paint('#ea344d'))
        for a in range(0,360,60):
            tile = path('M-9 -11 L-15 -20 Q0 -32 15 -20 L9 -11Z',paint('#fc605b'),w=1.75)
            out += at(at(tile,0,0,a),0,-3,0,1.24,.97)
        return out+at(bloom(0,'#ff9295'),0,-4,22,.76,.62)
    if i==16:
        for x,y,k in ((15,-6,.95),(-12,10,1.12)):
            cake = at(pumpkin(i),0,0,0,1.18,.95)
            cake += at(leaf(1,'#89b345'),0,-17,66,.58,.7)
            out += at(cake,x,y,-6,k)
        return out
    if i in (0,1,6,8,17,21,22,24):
        colours = {0:'#ffcd78',1:'#ffebda',6:'#f4bd54',8:'#fff6ea',17:'#ffedd7',21:'#f47433',22:'#d5acdd',24:'#ef8e2f'}
        amount = {0:4,1:3,6:2,8:3,17:5,21:1,22:1,24:1}[i]
        for j in range(amount):
            s = bun(colours[i],i in (6,21,24))
            if i in (22,24):
                s += at(rosette(8 if i==22 else 6,17,13,paint(tint(col,.18)),1.65),0,-5,0,1,.74)
                s += at(bloom(i,CREAM),0,-6,0,.4,.31)
            if i==21:
                s += path('M-4 -15 Q3 -19 13 -13 Q13 -5 19 -1 Q28 12 19 13 Q12 12 9 2 Q7 -3 -4 -7',paint('#ffbd20'),'#9c3818',1.5)
            if i in (0,1,17):
                s += at(ingredient(i,False),1,-13,59,.39,.23)
            if i==8:
                s += at(popcorn('#fffcda',i),1,-9,0,.74,.55)
            positions = {1:[(0,1,1.36)],2:[(-16,-5,1.01),(15,8,.95)],3:[(2,-9,.86),(-19,9,.84),(16,12,.82)],
                         4:[(-15,-11,.64),(15,-9,.7),(-17,10,.67),(13,13,.68)],
                         5:[(-20,-9,.54),(1,-14,.53),(22,-8,.53),(-13,8,.6),(13,9,.61)]}
            x,y,k = positions[amount][j]
            out += at(s,x,y,(i*7+j*12)%24-12,k)
    elif i in (2,4,9,11,12,14,18,23,25):
        colours = [col,CREAM]
        if i==25:
            colours = ['#76b5ed','#e1fcf8','#e9b2cd']
        if i==11:
            colours = ['#c18132','#ffdda8','#aa5c39']
        levels = {2:2,4:3,9:2,11:3,12:3,14:2,18:3,23:2,25:5}[i]
        cake = ''
        for j in range(levels):
            cake += at(slab(colours[j%len(colours)],i),0,10-7*j,0,1,.69)
        cake += at(ingredient(i,False),1,11-levels*7,16,.47,.27)
        if i in (18,4,23,9):
            for j in (-1,1):
                cake += at(ingredient(i,False),j*10,12-levels*7-4*j,47,.24,.18)
        if i in (4,25,12):
            out += at(cake,0,5,8,1.59)
        else:
            out += at(cake,-13,-6,-8,1.19)+at(cake,15,10,4,1.1)
    elif i in (15,27):
        for j in range(2 if i!=27 else 3):
            s = at(rolls(col if j%2==0 else tint(col,.36)),0,0,0,1.7,1.37)
            if i==15:
                s += path('M-17 -7 Q0 -13 17 -7 L18 3 Q0 -3 -17 4Z',paint(LEAF,'silk'),w=1.6)
            if i==27:
                s += line('M-16 5 Q4 -14 15 -10 M-16 16 Q1 -1 17 -2',('#756de6','#ffc038','#f796a6')[j],4)
            out += at(s,(-1)**j*11,17*j-9,51+i%4*8)
    elif i in (7,13,26):
        parcel = path('M-25 4 L-4 -26 Q0 -31 5 -24 L24 8 L4 19 Q-14 15 -25 4',paint(col,'silk'))
        parcel += path('M-27 1 L3 9 L26 1 L24 15 L4 23 L-22 15Z',paint(LEAF,'silk'),w=1.8)
        parcel += line('M-18 -4 L5 4 L19 -2 M6 3 L4 21',HONEY,2)
        if i==13:
            parcel += at(ingredient(13,False),0,-11,-12,.54)
        else:
            parcel += at(stamp(i,tint(col,.34)),0,-8,0,.41)
        if i==26:
            out += at(parcel,0,4,7,1.61)+at(ingredient(i,False),25,19,12,.71)
        else:
            out += at(parcel,-14,-7,-11,1.12)+at(parcel,15,8,12,.94)
    elif i==29:
        for y in (18,9,0):
            out += at(rosette(5,40,24,paint(tint(col,-y*.019)),2.5),0,y,7,1,.76)
        crown = 'M-22 -25 L-9 -17 L0 -35 L9 -17 L22 -25 L17 -4 Q0 4 -17 -4Z'
        out += path(crown,paint('#f5a324','metal'))
        out += oval(0,-13,5,7,paint('#fb4357'))
        return out+glint(-15,-19,7)+glint(17,-27,5)
    else:
        n = 5 if i==19 else 8
        for x,y,k in ((-12,-4,1.15),(16,10,.91)):
            s = ''
            for j in range(3):
                s += at(rosette(n,25,13 if n==5 else 21,paint(tint(col,j*.13)),2.1),0,-j*5,12,1,.69)
            s += at(bloom(i,'#ed507f' if i==3 else tint(col,.25)),0,-12,0,.7,.44)
            s += oval(0,-14,6,3,paint(HONEY))
            out += at(s,x,y,8,k)
    return out


def soil(i):
    seed = random.Random(i*73)
    out = oval(0,34,47,14,paint('#856038','plain'),INK,2.1)
    for j in range(23):
        x,y = seed.randint(-39,39),seed.randint(31,43)
        out += oval(x,y,seed.uniform(2,5),seed.uniform(1,3),paint(seed.choice(('#947346','#bd8655','#966138'))),w=.5)
    return out


def sharing_pantry(i):
    # A little lidded tray of sealed packets and jars rescued from the shops.
    col = GLAZE[i]
    seed = random.Random(i*893)
    w = 40+i%8
    out = path(f'M{-w} 0 L{-w+5} -25 L{w-4} -25 L{w+1} 0 L{w-1} 30 L{-w} 30Z',paint(tint(WOOD,-.14),'plain'))
    for j in range(4):
        x = (j-1.5)*18
        c = tint((col,FILL[i],SPICE[i],GREENS[i])[j],seed.uniform(.01,.25))
        if (i+j)%4==0:
            packet = path('M-11 -27 Q-15 -21 -13 9 L13 9 Q16 -20 10 -27Z',paint(c,'silk'))
            packet += oval(0,-26,12,5,paint(HONEY))
            packet += path('M-10 -26 L-10 -30 Q0 -34 11 -29 L11 -26 Q0 -23 -10 -26',paint(HONEY,'silk'),w=1.3)
        else:
            packet = path('M-13 -31 L12 -31 L9 -27 Q19 -8 12 7 L-13 7 Q-19 -14 -10 -27Z',paint(c,'silk'))
            packet += line('M-9 -27 L9 -27 M-8 -24 L8 -24',tint(c,-.4),1.6)
        packet += oval(0,-12,9,9,paint(CREAM),INK,1.2)
        packet += at(ingredient(i,j%2==1),0,-12,seed.randint(-23,23),.29)
        out += at(packet,x,seed.randint(-9,2),seed.randint(-15,14),1,seed.uniform(.91,1.35))
    for j in range(2):
        out += at(path(f'M{-w} -4 Q1 3 {w} -4 L{w-2} 11 Q0 17 {-w+2} 11Z',paint(tint(WOOD,j*.14),'silk')),0,13*j)
    for side in (-1,1):
        out += at(path('M-5 -4 L6 -4 L5 27 L-5 27Z',paint('#d8995b','silk')),side*(w-5),1)
        out += dot(side*(w-5),5,1.4,INK)+dot(side*(w-5),22,1.4,INK)
    out += oval(0,12,15,13,paint(col))
    out += path('M0 20 C-24 6 -5 0 0 7 C6 0 21 7 0 20',paint('#ffebc5'),w=1.4)
    return out


def patch(i,garden):
    seed = random.Random(i*127+garden*754)
    if garden and i%3==2:
        return sharing_pantry(i)
    mode = HERBS[i]
    green = GREENS[i]
    out = soil(i+garden)
    if garden:
        out += path('M-42 11 L37 11 L51 30 L47 41 Q0 47 -47 41 L-51 29 Z',paint(WOOD,'plain'))
        out += line('M-46 33 Q0 38 46 33',HONEY,2.2)
        out += oval(0,23,43,10,paint('#845735','plain'),w=1.5)
        positions = [(-18,-11),(14,-9),(-29,12),(24,10),(1,15)]
        if i in (6,28):
            out += oval(0,23,42,9,paint('#36afb1','plain'),w=1.2)
        for j,(x,y) in enumerate(positions):
            y += seed.randrange(-5,4)
            sprig = stems(f'M{x} 24 L{x} {y}',2.8)
            for a in (-62,53,-18,23):
                sprig += at(leaf((1 if i in (3,4,13,18,25) else i),tint(green,seed.uniform(-.26,.22))),x,y+15,a+seed.randrange(-13,14),.67,seed.uniform(.76,1.08))
            if i in (4,25):
                for a in (-19,15,4):
                    grain = stems('M0 7 Q2 -19 3 -27',1.1)
                    for k in range(5):
                        grain += at(oval(0,0,2.2,4,paint(FILL[i]),INK,.76),3+(-1)**k*2,-12-k*3,(-1)**k*31)
                    sprig += at(grain,x,y,a)
            elif i in (6,28,1,3):
                sprig += at(bloom(i,('#fa928c' if i==6 else FILL[i])),x,y,seed.randrange(-24,24),.52,.43)
            else:
                sprig += at(ingredient(i,False),x,y,seed.randrange(-26,26),seed.uniform(.43,.64))
            out += sprig
        return out
    if i==9:
        out += line('M-31 24 L-31 -45 M32 31 L32 -44 M-37 -40 H38 M-37 -15 H38',INK,6)
        out += line('M-31 24 L-31 -45 M32 31 L32 -44 M-37 -40 H38 M-37 -15 H38',HONEY,3)
    bush = i in (0,4,7,9,14,23)
    anchors = [(-23,-9),(18,-14),(0,-31),(-4,3)] if not bush else [(-26,10),(26,13),(-9,-8),(11,-10),(0,14)]
    if not bush:
        out += path('M-17 36 Q-5 22 -9 4 L-23 -12 L-19 -16 L-3 -5 L4 -23 L10 -6 L23 -16 L27 -11 L10 5 Q6 22 18 37 L6 35 L0 40 L-6 36Z',paint(WOOD,'silk'))
        out += line('M-6 31 Q0 16 -2 5 M7 21 L7 10','#6b3e32',1.6)
    for x in (-27,-8,23,35):
        for a in range(-65,70,45):
            out += at(leaf(1,tint(green,seed.uniform(-.25,.23))),x,37+seed.randint(-3,3),a,.49,.55)
    for j,(x,y) in enumerate(anchors):
        x,y = x+seed.randrange(-5,6),y+seed.randrange(-6,7)
        out += oval(x,y,21,17,paint(tint(green,-.3)),w=1.6)
        for a in range(-135,155,43):
            out += at(leaf(i,tint(green,seed.uniform(-.16,.24))),x,y+3,a+seed.randrange(-18,18),seed.uniform(.57,.81),seed.uniform(.69,.81))
        if mode in ('pea','champaca'):
            part = bloom(i,FRUIT[i])
        elif mode in ('mint','makrut'):
            part = at(leaf(i,tint(green,.28)),0,8,-56)+at(leaf(i,tint(green,.18)),0,9,34)
        elif i==4:
            part = bloom(i,FRUIT[i])
        else:
            part = fruit(mode,FRUIT[i],'scale' if i in (18,27) else '')
        for k in range(2 if i in (6,14,17,19,20,23,27) else 1):
            out += at(part,x+seed.randint(-5,5)+k*10,y+6+k*6,seed.randrange(-30,30),seed.uniform(.32,.51))
    return out


if __name__ == '__main__':
    source = """import {MONSOON_COLLECTIONS, MONSOON_PATCHES} from './src/data/monsoonTrades.js';
        console.log(JSON.stringify([MONSOON_COLLECTIONS,MONSOON_PATCHES]));"""
    collections, patches = json.loads(subprocess.check_output(['node','--input-type=module','-e',source]))
    for index, group in enumerate(collections):
        for slot, draw in [('herb',pick), ('fibre',textile), ('filling',lambda i: produce(i,False)),
                           ('spice',lambda i: produce(i,True)), ('paper',paper), ('pottery',pottery),
                           ('tea',drink), ('kueh',kueh), ('kopi',lambda i: drink(i,True))]:
            save(draw(index),f'icons/item-{group[slot]}.webp')
        for n in range(2):
            obj = patches[index*2+n]['objId']
            save(patch(index,bool(n)),f'world/obj-{obj}.webp',360)
