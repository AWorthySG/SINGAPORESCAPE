"""Paint the Lantern Market tea counter, including the small flavour garnishes.
Run from the project root with Python, Pillow and CairoSVG. All drawing coordinates
are in the local frame of a cup, pastry or ingredient. Only WebPs ship in game.
"""
from contextlib import contextmanager
from io import BytesIO
from math import cos, sin, pi
from pathlib import Path

import cairosvg
from PIL import Image, ImageFilter

DEST = Path(__file__).resolve().parents[2] / 'assets' / 'icons'
INK = '#202343'
GOLD = '#f8ae35'
SUN = '#ffda4a'
MILK = '#fff0c9'
SNOW = '#fffdf5'
MINT = '#56bf8b'
LEAF = '#8ec951'
FOREST = '#228464'
SEA = '#25b9c5'
RED = '#ee5341'
PINK = '#fa80a3'
BERRY = '#b83c76'
PLUM = '#623e8a'
NIGHT = '#394383'
GLASS = '#ade7ed'
RICE = '#f7ecd9'
TEH = '#c7692b'
KOPI = '#653346'
PALETTE = {
    'lantern': ('#faac25', '#c53b32'),
    'kingfisher': ('#42c3ed', '#256abc'),
    'kite': ('#e0da44', '#30867e'),
    'koi': ('#ff8135', '#e34038'),
    'orchid': ('#ffdf98', '#a9588d'),
    'windmill': ('#f24968', '#ae285d'),
    'bamboo': ('#aed652', '#407741'),
    'ferry': ('#bde03d', '#1c8baf'),
    'butterfly': ('#ffb05c', '#c251a5'),
    'pineapple': ('#ffd047', '#f09221'),
    'shophouse': ('#fe8f98', '#cd316a'),
    'hornbill': ('#f98d35', '#99383f'),
    'lotus': ('#ff8db9', '#b34081'),
    'thunder': ('#8083ed', '#403390'),
    'seashell': ('#74d8b2', '#169992'),
    'otter': ('#fa5e58', '#a22e4c'),
    'compass': ('#e18937', '#9a4539'),
    'fox': ('#ff8531', '#d44229'),
    'rabbit': ('#c8ec9a', '#3da885'),
    'sunbird': ('#ffc336', '#f16043'),
    'firefly': ('#d0ed42', '#61b951'),
    'phoenix': ('#fb5399', '#b42a65'),
    'qilin': ('#ffd533', '#238570'),
    'eclipse': ('#a353a6', '#442b69'),
}


def blend(a, b, ratio):
    return '#' + ''.join(f'{round(int(a[i:i+2],16)*(1-ratio) + int(b[i:i+2],16)*ratio):02x}'
                         for i in (1,3,5))


class Plate:
    def __init__(self, key):
        self.key = key
        self.fruit, self.dark = PALETTE[key]
        self.art = []
        self.inks = {}

    def paint(self, c):
        if not c.startswith('#'):
            return c
        if c not in self.inks:
            stops = [(0,blend(c,SNOW,.78)), (32,blend(c,SNOW,.19)), (56,c),
                     (57,blend(c,PLUM,.19)), (76,blend(c,INK,.28)),
                     (89,blend(c,SNOW,.18)), (100,blend(c,INK,.32))]
            self.inks[c] = (f'<radialGradient id="g{c[1:]}" cx="32%" cy="14%" r="96%">'
                            + ''.join(f'<stop offset="{t}%" stop-color="{tone}"/>' for t,tone in stops)
                            + '</radialGradient>')
        return f'url(#g{c[1:]})'

    def shape(self, elem, c, w=4, stroke=INK, gloss=True, alpha=1):
        fill = self.paint(c) if gloss else c
        self.art.append(f'<{elem} fill="{fill}" stroke="{stroke if w else "none"}" '
                        f'stroke-width="{w}" opacity="{alpha}"/>')

    def p(self, path, *args, **kw):
        self.shape(f'path d="{path}"', *args, **kw)

    def e(self, x, y, rx, ry, c, w=4, angle=0, **kw):
        self.shape(f'ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({angle} {x} {y})"',
                   c, w, **kw)

    def dot(self,x,y,r,c=SNOW):
        self.e(x,y,r,r,c,0,gloss=False)

    def line(self,d,c=INK,w=3,alpha=1):
        self.p(d,'none',w,c,alpha=alpha)

    @contextmanager
    def at(self,x=0,y=0,a=0,k=1,ky=None):
        self.art.append(f'<g transform="translate({x} {y}) rotate({a}) scale({k} {k if ky is None else ky})">')
        yield
        self.art.append('</g>')

    def star(self,x,y,r=10,c=SUN):
        with self.at(x,y,0,r/10):
            self.p('M0 -12 Q1 -2 10 0 Q1 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12',c,1.9)
            self.dot(0,-1,2)

    def leaf(self,x,y,a,k=1,c=LEAF):
        with self.at(x,y,a,k):
            self.p('M0 0 Q-20 -13 -5 -37 L1 -32 L9 -39 Q22 -8 0 0',c,3.3)
            self.line('M0 0 L3 -26 M2 -15 L-6 -22',FOREST,2.4)
            self.line('M-9 -18 Q-10 -23 -7 -28',MILK,2.9)

    def pearl(self,x,y,r,c):
        self.e(x,y,r,r,c,2.4)
        self.dot(x-r*.3,y-r*.37,r*.28)

    def petal(self,x,y,n,c,s=1):
        with self.at(x,y,0,s):
            for i in range(n):
                with self.at(a=i*360/n):
                    self.p('M0 0 Q-14 -16 -7 -26 Q-2 -32 3 -27 Q11 -32 11 -18 Q10 -8 0 0',c,2.5)
                    self.line('M0 -5 L-2 -18',MILK,2.5)
            self.pearl(0,0,8,GOLD)

    def garnish(self,x,y,k=1,a=0):
        # A second drawing of each ingredient, cut or opened for serving.
        c,b = self.fruit,self.dark
        name = self.key
        with self.at(x,y,a,k):
            if name=='lantern':
                self.p('M-19 7 Q-43 -9 -26 -32 Q-22 -18 -13 -17 Q-18 -27 0 -44 Q20 -27 12 -13 Q21 -15 26 -28 Q35 -1 18 8Z',GOLD,3.7)
                self.line('M-25 -19 L-10 -1 M0 -34 L2 -6 M22 -14 L9 2',TEH)
                self.pearl(0,5,22,c)
                self.line('M-16 1 Q-12 -11 -2 -11',MILK,4)
            elif name=='kingfisher':
                for i in range(10):
                    with self.at(a=i*36):
                        self.p('M0 0 L-9 -26 -4 -23 0 -33 5 -21 9 -24 5 -6Z',c if i%2 else b,2.3)
                        self.line('M0 -7 L-1 -19',SNOW,2.1)
                self.pearl(0,0,10,NIGHT)
                for i in range(6):
                    self.dot(7*cos(i*pi/3),7*sin(i*pi/3),2.1,MILK)
            elif name=='kite':
                self.leaf(0,-4,-44,.95)
                for dx,dy in [(-13,8),(14,-5),(11,19)]:
                    with self.at(dx,dy,17):
                        self.p('M0 -15 Q8 -19 11 -10 Q19 -6 14 2 Q17 13 5 13 Q-1 19 -9 12 Q-21 9 -14 1 Q-18 -13 0 -15',c,2.8)
                        self.line('M-6 -10 Q-14 0 -5 10 M4 -10 Q12 2 4 10',FOREST,2,.7)
                        self.dot(-2,-6,3)
            elif name in ('koi','ferry'):
                self.e(0,0,30,30,c,3.7)
                self.e(0,0,24,24,MILK,1.6)
                for i in range(8):
                    with self.at(a=45*i):
                        self.p('M0 -3 L-7 -19 Q0 -23 7 -19Z',c,0)
                        self.line('M-3 -17 L-1 -13',SNOW,2)
                self.dot(0,0,4,MILK)
                self.leaf(5,-26,46,.65,FOREST)
            elif name=='orchid':
                self.line('M-18 23 Q-20 -4 23 -38 M-10 28 Q-5 4 30 -27',INK,9)
                self.line('M-18 23 Q-20 -4 23 -38 M-10 28 Q-5 4 30 -27',TEH,4)
                self.petal(-6,-2,5,MILK,.92)
                self.p('M-17 -4 L5 -4 8 10 -4 17 -18 9Z',GOLD,2.5)
                self.pearl(-5,3,5,PINK)
            elif name=='windmill':
                self.petal(0,0,5,c,1.12)
                self.petal(0,1,5,b,.65)
                self.line('M-2 6 Q1 -8 19 -19',GOLD,4)
                for dx,dy in [(15,-19),(21,-18),(20,-24)]:
                    self.dot(dx,dy,3,SUN)
            elif name=='bamboo':
                self.p('M-22 17 Q-14 -26 7 -37 Q26 -8 21 19 Q-4 33 -22 17',MILK,3.8)
                self.p('M-22 17 L-17 -7 8 11 23 -4 24 17 Q-3 33 -22 17',LEAF,2.9)
                self.p('M-9 19 L12 -7 18 19Z',FOREST,2.3)
                self.line('M-9 -15 L4 -6 13 -17 M-14 2 L-3 12',TEH,2.4)
            elif name=='butterfly':
                self.leaf(8,4,43,.94)
                self.p('M-27 11 Q-34 -12 -12 -9 Q-14 -32 1 -31 Q13 -31 8 -14 Q27 -32 32 -14 Q36 3 13 10 Q13 23 -8 22Z',c,3.5)
                self.line('M-12 -7 Q-4 -7 -4 2 M10 -14 L16 -7 M8 9 L-1 16',TEH,3.4)
                self.petal(-16,6,4,SNOW,.53)
            elif name=='pineapple':
                self.p('M-31 12 L-6 -31 29 9 Q4 29 -31 12',SUN,3.8)
                self.p('M-31 12 Q4 24 29 9 L24 23 -21 27Z',GOLD,3)
                self.line('M-13 7 L0 -7 M4 10 L13 0 M-13 -7 L7 10 M-6 -19 L13 -1',TEH,2.4)
                self.line('M-22 7 L-6 -22',MILK,3.6)
            elif name=='shophouse':
                self.leaf(14,6,74,.88)
                self.p('M-24 5 Q-35 -19 -14 -21 Q2 -37 16 -24 Q35 -22 25 4 Q17 26 0 25 Q-16 24 -24 5',c,3.6)
                self.p('M-24 -14 Q-2 -3 8 -15 Q14 -24 24 -16 Q30 10 -9 17 Q-28 9 -24 -14',b,2.5)
                self.line('M-14 -13 Q-6 -26 10 -17 Q17 -4 -2 0 Q10 10 22 -6',MILK,3.2)
            elif name=='hornbill':
                self.e(0,0,22,30,KOPI,3.7,24)
                self.line('M-18 18 Q-18 -19 13 -24 M-7 28 Q-16 13 -1 -3 L6 5 18 -12 M1 26 Q1 14 12 14 L21 -3',RED,6)
                self.line('M-14 3 L-3 -13 M5 20 L15 11',SUN,2.4)
            elif name=='lotus':
                for i in [-58,58,-30,30,0]:
                    with self.at(0,17,i,1):
                        self.p('M0 0 Q-25 -19 0 -51 Q23 -19 0 0',PINK if i else MILK,2.5)
                        self.line('M0 -8 L1 -35',SNOW,2.5)
                self.e(0,13,15,8,SUN,2.6)
                for i in [-8,0,8]:
                    self.dot(i,11,2,TEH)
            elif name in ('thunder','seashell','firefly'):
                self.leaf(-1,-5,-38,.88)
                if name=='seashell':
                    self.line('M-13 -31 Q14 -3 7 29',FOREST,6)
                    for i in range(4):
                        for side in [-1,1]:
                            self.pearl(i*5-7+side*10,i*14-17,8,SEA if i%2 else MINT)
                else:
                    for i,(dx,dy) in enumerate([(1,18),(-13,5),(16,3),(-4,-12),(13,-15)]):
                        self.pearl(dx,dy,12,c if i%2 else b)
                        if name=='firefly':
                            self.dot(dx+3,dy+3,4,SUN)
                        else:
                            self.p(f'M{dx-5} {dy} l4 1 3 -4 1 4 5 1 -6 3 -3 2Z',NIGHT,0)
            elif name in ('otter','fox','sunbird'):
                self.line('M-3 -7 L4 -31',INK,6)
                self.leaf(2,-20,55,.73)
                if name=='otter':
                    self.p('M-29 3 Q-32 -26 -1 -17 Q28 -29 27 2 Q21 34 1 25 Q-21 37 -29 3',c,3.8)
                    self.line('M-21 3 Q-24 -10 -13 -10',MILK,4)
                elif name=='fox':
                    self.e(0,2,31,24,c,3.7)
                    self.p('M0 -15 Q-18 -26 -23 -14 L-9 -10 -14 -2 1 -6 15 -1 10 -13 22 -18 Q11 -26 0 -15',FOREST,2.7)
                    self.line('M-21 -4 L-25 6',MILK,4)
                else:
                    self.p('M0 -17 Q-22 -24 -30 1 Q-33 21 0 32 Q43 14 25 -11 Q15 -26 0 -17',b,3.6)
                    self.p('M-6 -16 Q20 5 -1 27 Q-41 8 -18 -12',c,1.9)
                    self.line('M-19 6 Q-22 0 -16 -6',MILK,4)
            elif name=='compass':
                for i in range(8):
                    with self.at(a=i*45):
                        self.p('M0 1 Q-14 -13 0 -35 Q14 -13 0 1',b,2.7)
                        self.e(0,-15,4.5,8,KOPI,1.7)
                        self.dot(-1,-18,2,MILK)
                self.pearl(0,0,6,GOLD)
            elif name=='rabbit':
                self.p('M-32 -9 Q-3 10 30 -10 Q22 31 0 28 Q-27 25 -32 -9',FOREST,3.8)
                self.p('M-31 -9 Q-5 -20 30 -10 Q12 39 -22 9Z',c,2.6)
                self.line('M-21 -5 Q3 -11 21 -6',SNOW,3)
                for i in range(5):
                    self.e(-12+6*i,1,1.8,4,TEH,0,i*15-30)
            elif name=='phoenix':
                for a in [-100,-60,-20,20,60,100]:
                    self.leaf(0,0,a,.97,LEAF)
                self.e(0,0,26,31,c,3.4,13)
                self.e(0,0,20,25,SNOW,2,13)
                for i in range(14):
                    self.dot((7+8*(i%2))*cos(i*1.71), (9+8*(i%2))*sin(i*1.71),1.8,INK)
            elif name=='qilin':
                self.leaf(0,-13,-37,.85)
                for i in [-2,-1,0,1,2]:
                    with self.at(0,-18,-i*15,1,1-.12*abs(i)):
                        self.p('M-8 0 Q-15 17 -6 37 Q-1 52 8 45 L5 34 Q-1 22 9 6 Q4 -10 -8 0',c,3)
                        self.line('M-5 5 Q-9 15 -3 30',MILK,2.6)
            elif name=='eclipse':
                self.p('M-3 -36 Q-6 -18 -19 -11 Q-34 7 -17 24 Q3 40 22 21 Q33 5 16 -11 Q5 -20 5 -36Z',b,3.5)
                self.p('M0 -24 Q-5 -13 -13 -7 C-36 28 27 33 17 0 Q8 -14 0 -24',PINK,3,MILK)
                for i in range(12):
                    self.e((6+6*(i%2))*cos(i*1.77),6+(7+6*(i%2))*sin(i*1.77),1.3,2.4,MILK,0,i*23)

    def steam(self,x,y):
        with self.at(x,y):
            for i in [-1,1]:
                with self.at(12*i,0,0,i,.78 if i<0 else 1):
                    self.p('M-3 0 Q-20 -13 -5 -24 Q3 -29 -1 -41 Q17 -30 5 -18 Q-2 -14 5 -3Z',MILK,2.8)

    def straw(self,x,y,a=15,c=PINK):
        with self.at(x,y,a):
            self.p('M-7 14 L-7 -52 Q-7 -57 0 -57 Q7 -57 7 -52 L7 14Z',c,3.4)
            self.line('M-5 -31 L5 -42 M-5 -12 L5 -23 M-5 7 L5 -4',SNOW,4)
            self.e(0,-53,6,3,KOPI,2)

    def handle(self,x,y,c,side=1,k=1):
        with self.at(x,y,0,side*k,k):
            d='M0 -26 Q38 -42 38 -14 Q38 14 0 27'
            self.line(d,INK,22)
            self.line(d,c,14)
            self.line('M14 -29 Q25 -34 34 -26',MILK,4)

    def rim(self,x,y,w,h,c,trim=MILK):
        self.e(x,y,w,h,trim,3.7)
        self.e(x,y+1,w-7,max(4,h-5),c,2.2)
        with self.at(x,y,0,w/50,h/16):
            self.line('M-33 1 Q-27 -6 -11 -6 M19 6 L26 4',SNOW,3.4,.91)

    def boba(self,y,r=7,c=KOPI):
        for i in range(5):
            self.pearl((i-2)*r*2,y-(i%2)*r*.55,r,c)
        for i in range(3):
            self.pearl((i-1)*r*2.5-3,y-r*2.2,r-1,c)

    def ice(self,x,y):
        for a,b,deg in [(-17,-2,-13),(1,-11,21),(17,4,12)]:
            with self.at(x+a,y+b,deg):
                self.p('M-9 -10 L8 -11 12 3 5 12 -10 9 -13 -2Z',GLASS,2.3)
                self.line('M-8 3 L-8 -6 1 -7',SNOW,3.2)

    def saucer(self,y,c=SEA):
        self.p(f'M-69 {y} Q-49 {y+27} 0 {y+26} Q48 {y+25} 69 {y}',c,4)
        self.e(0,y,70,19,c,3.8)
        self.e(0,y,57,13,MILK,2.4)
        self.line(f'M-42 {y+12} Q-10 {y+18} 22 {y+15}',SUN,3.1)

    def teapot(self,c,spout,trim):
        self.handle(44,7,trim,1,1.13)
        self.p('M-30 42 Q-58 39 -71 -8 L-92 -34 -67 -39 Q-43 -1 -27 -15Z',spout,4)
        self.e(-80,-36,14,5,INK,3,-12)
        self.line('M-72 -25 Q-56 -12 -57 3',MILK,4)
        self.e(0,57,39,11,trim,4)
        self.p('M-31 -36 Q-84 -10 -54 37 Q-28 70 31 52 Q84 30 48 -22 L26 -38Z',c,4.4)
        self.line('M-48 14 Q-55 -4 -37 -20',SNOW,5,.89)
        self.e(0,-35,47,14,trim,3.4)
        self.p('M-41 -38 Q-35 -65 -1 -64 Q31 -65 42 -39 Q4 -25 -41 -38',spout,3.4)
        self.e(0,-65,13,10,trim,3.5)

    def pedestal(self,c):
        self.e(0,65,36,12,c,4)
        self.p('M-10 14 L10 14 Q3 60 23 62 Q4 70 -21 62 Q-3 56 -10 14',c,3.8)
        self.e(0,43,12,9,GOLD,3)
        self.line('M-24 64 L-12 67',SNOW,3)

    def tea(self):
        c,b = self.fruit,self.dark
        name = self.key
        if name=='lantern':
            self.line('M-35 -35 Q0 -123 39 -36',INK,10)
            self.line('M-35 -35 Q0 -123 39 -36',GOLD,4)
            self.e(0,60,39,14,b,4)
            self.p('M-32 -37 Q-81 -5 -44 50 Q-21 67 36 55 Q76 11 34 -37Z',c,4.6)
            self.line('M-21 -32 Q-45 5 -24 55 M18 -34 Q44 7 20 57',TEH,4)
            self.line('M-43 -6 L-46 10 M-26 1 L-24 -8',SNOW,5)
            self.rim(0,-35,46,16,TEH,b)
            self.star(-5,4,17,MILK)
            self.garnish(44,42,.95,13)
        elif name=='kingfisher':
            self.p('M-46 -62 L46 -62 36 61 Q0 81 -36 61Z',GLASS,4.2)
            self.p('M-39 -31 L39 -31 31 53 Q-3 72 -31 53Z',b,2.8)
            self.p('M-38 -35 L37 -33 35 5 Q18 -6 2 6 Q-18 18 -35 4Z',c,1.6)
            self.line('M-27 -13 L-19 51 M24 7 L18 42',SNOW,4.4,.85)
            self.rim(0,-59,47,14,c,GLASS)
            self.straw(12,-61,27,b)
            self.ice(-5,-51)
            self.garnish(-38,-39,1.09)
            self.star(31,14,10)
        elif name=='kite':
            self.teapot(b,MINT,GOLD)
            self.p('M-36 -6 L-8 -25 19 -4 -5 38Z',c,3.6)
            self.line('M-8 -24 L-5 36 M-34 -6 L17 -5',FOREST,3)
            self.line('M-5 37 Q0 50 18 49',SUN,4)
            self.garnish(44,39,1.06,12)
        elif name=='koi':
            self.e(0,57,42,14,b,4)
            self.p('M-43 -43 Q-86 18 -43 50 Q-3 69 38 54 Q82 23 43 -43Z',MILK,4.4)
            self.p('M-45 -20 Q-76 25 -36 46 Q2 60 39 45 Q71 13 43 -23Z',c,2.7)
            self.rim(0,-42,50,15,TEH,GLASS)
            self.straw(-19,-42,-21,b)
            self.boba(38,8,b)
            self.garnish(36,-40,1.14,20)
            self.p('M-36 -3 Q-21 -20 -4 -5 L10 -14 8 3 -5 0 Q-22 13 -36 -3',SNOW,2.2)
            self.dot(-26,-5,2.5,INK)
            self.line('M-50 -1 L-50 11',SNOW,5)
        elif name=='orchid':
            self.handle(39,3,GLASS)
            self.p('M-51 -39 L43 -39 37 55 Q-6 79 -47 54Z',GLASS,4.2)
            self.p('M-43 -29 L36 -29 29 47 Q-12 65 -38 46Z',TEH,2.5)
            self.line('M-34 -9 L-30 32 M25 7 L22 37',SNOW,5,.85)
            self.e(-4,-37,48,15,c,4)
            self.p('M-53 -35 Q-62 -49 -41 -53 Q-48 -72 -21 -68 Q-27 -83 1 -79 Q8 -97 25 -86 Q43 -73 30 -60 Q60 -53 42 -34 Q30 -24 24 -14 Q10 -6 9 -23 Q2 -33 -10 -14 Q-26 -5 -26 -26 Q-41 -20 -53 -35',MILK,4)
            self.line('M-33 -51 Q-21 -63 -7 -56 M-3 -69 Q7 -81 19 -71 M7 -44 Q21 -52 30 -44',SNOW,5)
            self.garnish(29,41,1.08)
        elif name=='windmill':
            self.pedestal(GLASS)
            self.p('M-59 -54 Q-50 18 -10 30 L10 30 Q49 18 59 -54Z',GLASS,4.5)
            self.p('M-48 -34 Q-32 26 1 23 Q32 19 48 -34Z',b,2.7)
            self.e(0,-35,48,12,c,2.3)
            self.e(0,-53,59,15,'none',4)
            self.straw(-13,-44,-24,GOLD)
            self.garnish(38,-50,1.12,11)
            self.line('M-39 -26 Q-34 -8 -23 -1',SNOW,5)
            for x,y,r in [(5,8,4),(-7,-4,6),(9,-15,4),(2,-25,3)]:
                self.pearl(x,y,r,PINK)
        elif name=='bamboo':
            self.steam(-8,-42)
            self.leaf(29,15,34,1.57)
            self.leaf(30,10,61,1.21,FOREST)
            self.p('M-43 -40 L40 -40 34 63 Q-2 77 -40 62Z',MINT,4.5)
            self.p('M-30 -32 L-12 -32 -13 61 -27 58Z',c,0)
            self.line('M15 -19 L12 61 M28 -23 L23 54',b,4)
            for y in [7,58]:
                with self.at(0,y):
                    self.p('M-44 -7 Q-4 4 41 -7 L41 6 Q-1 20 -44 6Z',c,3.6)
            self.rim(-2,-41,45,16,b,c)
            self.garnish(39,45,1.1,18)
        elif name=='ferry':
            self.handle(-41,12,b,-1)
            self.p('M-52 -42 L56 -42 43 59 Q0 84 -41 58Z',b,4.5)
            self.p('M-48 -23 Q-16 -7 51 -25 L48 16 Q20 30 -43 16Z',MILK,2.7)
            self.line('M-36 38 Q-21 28 -8 38 Q5 48 17 37 Q27 26 42 39',SEA,6)
            self.rim(2,-42,55,17,TEH,GLASS)
            self.straw(19,-40,23,RED)
            self.garnish(-36,-33,1.02,-33)
            self.line('M2 -6 L1 31 M-17 15 Q3 37 21 14 M-10 3 L11 4',INK,4)
            self.e(2,-9,5,5,GOLD,2.6)
        elif name=='butterfly':
            self.saucer(51,b)
            for side in [-1,1]:
                with self.at(32*side,-6,0,side,1):
                    self.p('M0 -4 Q47 -70 61 -25 Q62 1 34 2 Q62 29 32 38 Q10 44 0 12',b,4.3)
                    self.p('M13 -2 Q36 -43 49 -24 Q48 -11 14 5Z',PINK,2.5)
                    self.pearl(33,19,8,c)
            self.p('M-56 -20 Q-46 63 0 57 Q45 61 56 -20Z',c,4.4)
            self.rim(0,-20,57,20,TEH,RICE)
            self.p('M0 -10 C-57 -36 0 -34 0 -26 C14 -40 48 -27 0 -10Z',MILK,1.8)
            self.line('M-38 5 Q-37 22 -25 32',SNOW,4.8)
            self.garnish(34,39,.84,16)
        elif name=='pineapple':
            for i in [-2,-1,0,1,2]:
                self.leaf(0,-37,23*i,1.47-.17*abs(i),FOREST if i%2 else LEAF)
            self.straw(25,-44,28,RED)
            self.p('M-46 -34 Q-89 93 -4 77 Q79 88 46 -34Z',c,4.4)
            self.line('M-53 7 L6 69 M-53 36 L-22 68 M-38 -13 L34 61 M-7 -12 L51 40 M24 -14 L52 10 M-52 4 L-26 -16 M-52 34 L-7 -13 M-36 60 L26 -14 M-9 64 L52 4 M23 66 L49 37',TEH,3.4)
            self.rim(0,-36,49,14,b,LEAF)
            self.line('M-40 -11 L-43 7',SNOW,5)
            self.garnish(40,43,.96,-18)
        elif name=='shophouse':
            self.p('M-43 -59 L43 -59 39 63 Q0 79 -39 63Z',c,4.4)
            self.rim(0,-58,45,14,b,MILK)
            self.straw(-10,-60,-18,SEA)
            self.ice(2,-55)
            self.p('M-47 -27 L48 -27 56 -4 -55 -4Z',MILK,3.7)
            for x in [-43,-13,17,45]:
                self.p(f'M{x-6} -24 l11 0 4 20 -15 0Z',b,1.8)
            for x in [-21,13]:
                with self.at(x,22):
                    self.p('M-12 20 L-12 -6 Q0 -25 12 -6 L12 20Z',SEA,3.2)
                    self.line('M0 -13 L0 20 M-11 0 L10 0 M-11 11 L10 11',MILK,2.8)
            self.garnish(35,46,1.02)
        elif name=='hornbill':
            self.teapot(TEH,NIGHT,GOLD)
            self.p('M-45 19 Q0 -7 48 19 L42 39 Q-5 17 -37 41Z',GOLD,3.1)
            self.line('M-25 23 L-19 29 -11 19 -1 25 10 19 22 29 29 23',KOPI,3.8)
            self.garnish(-43,37,.92,-32)
            self.star(32,-7,11)
        elif name=='lotus':
            self.e(0,52,81,23,FOREST,4,-7)
            self.line('M-68 58 L31 47 M-49 68 L-13 52',LEAF,4.5)
            self.steam(-7,-28)
            self.e(0,6,60,52,b,4.2)
            for i in [-2,-1,0,1,2]:
                with self.at(0,53,24*i):
                    self.p('M0 0 Q-25 -15 0 -78 Q28 -16 0 0',c if i%2 else PINK,3)
                    self.line('M0 -11 L-3 -36',MILK,3)
            self.rim(0,-22,63,16,c,MILK)
            self.garnish(47,-23,.9)
        elif name=='thunder':
            self.p('M-52 -42 L52 -42 39 67 Q0 85 -39 67Z',c,4.4)
            self.p('M-47 -18 Q-8 22 47 -17 L38 65 Q0 82 -38 64Z',b,2.4)
            self.boba(57,7,NIGHT)
            self.p('M-53 -43 C-45 -105 45 -105 53 -43Z',GLASS,4.2)
            self.straw(-14,-52,-24,SUN)
            self.rim(0,-42,56,13,NIGHT,GLASS)
            self.p('M4 -24 L-24 10 -3 10 -13 40 25 -5 5 -5 19 -24Z',SUN,3.2)
            self.line('M-38 -21 L-33 14 M-32 22 L-31 28',SNOW,5)
            self.garnish(38,-59,1.08,10)
        elif name=='seashell':
            self.pedestal(PINK)
            self.p('M-61 -50 Q-52 21 -11 29 L13 29 Q56 10 60 -51Z',SEA,4.5)
            for i in [-2,-1,0,1,2]:
                with self.at(0,25,21*i):
                    self.p('M0 0 Q-17 -23 -13 -62 Q-5 -80 12 -65 Q18 -30 0 0',GLASS if i%2 else c,3)
                    self.line('M0 -15 L-4 -51',SNOW,3)
            self.rim(0,-48,59,16,b,GLASS)
            self.ice(6,-49)
            self.garnish(-40,-53,1.07,-14)
            for x,y,r in [(39,-68,7),(25,-85,4),(39,-90,3)]:
                self.pearl(x,y,r,GLASS)
        elif name=='otter':
            self.handle(-45,4,TEH,-1,.9)
            self.p('M-48 -33 Q-76 10 -40 48 Q0 80 42 48 Q74 17 49 -34Z',c,4.6)
            self.p('M-55 20 Q-45 7 -26 23 Q-6 39 12 19 Q29 4 54 20 L45 43 Q12 77 -34 52Z',SEA,3.4)
            self.line('M-40 34 Q-19 55 5 39',GLASS,4.3)
            self.rim(0,-35,54,15,TEH,MILK)
            self.steam(-6,-42)
            self.garnish(42,-21,.91,13)
            self.e(-13,3,18,11,TEH,3.4)
            self.e(3,3,16,11,TEH,3.4)
            self.e(-7,-3,9,6,INK,2.6)
        elif name=='compass':
            for side in [-1,1]:
                self.handle(43*side,-6,GOLD,side,.76)
            self.pedestal(GOLD)
            self.p('M-55 -43 Q-55 16 -16 34 L14 34 Q55 15 55 -43Z',TEH,4.5)
            self.rim(0,-43,57,17,KOPI,GOLD)
            self.steam(10,-43)
            self.garnish(-31,-38,.93)
            self.e(3,1,23,23,SUN,3.2)
            self.e(3,1,18,18,MILK,2.8)
            self.p('M15 -15 L7 5 -9 18 -1 -3Z',RED,2.5)
            self.dot(3,1,3,INK)
        elif name=='fox':
            self.saucer(52,GOLD)
            self.p('M36 37 Q89 21 68 -35 Q117 19 68 53 Q46 64 17 57Z',c,4.7)
            self.p('M69 -35 Q93 -9 90 12 L78 2 70 11 63 4 Q78 -13 69 -35Z',MILK,2.9)
            self.p('M-51 -24 Q-65 63 0 55 Q68 67 49 -24 L44 -57 13 -28 -21 -26 -48 -53Z',c,4.4)
            self.rim(-1,-21,51,14,TEH,MILK)
            self.p('M-48 6 Q-25 3 -7 29 Q18 1 46 6 Q47 48 3 54 Q-39 55 -48 6',MILK,2.5)
            self.e(-9,24,8,5,INK,2.7)
            self.line('M-34 10 Q-29 18 -23 12 M8 11 Q15 17 22 10',INK,4)
            self.garnish(-49,45,.79,-14)
            self.steam(1,-27)
        elif name=='rabbit':
            for i in [-1,1]:
                with self.at(16*i,-41,18*i):
                    self.e(0,-24,15,36,SNOW,3.9)
                    self.e(0,-26,8,25,PINK,1.9)
            self.p('M-50 -40 L50 -40 38 67 Q1 86 -38 67Z',c,4.5)
            self.p('M-46 10 Q-1 33 45 9 L38 65 Q4 81 -37 64Z',MILK,2.1)
            self.boba(57,7.5,b)
            self.rim(0,-41,53,14,MILK,MINT)
            self.dot(-18,-8,5,INK)
            self.dot(15,-8,5,INK)
            self.line('M-8 1 Q-6 8 0 1 Q4 7 8 1',INK,3)
            self.garnish(39,24,1.04,-23)
            self.star(-41,-32,11,SNOW)
        elif name=='sunbird':
            for i in range(11):
                with self.at(0,-10,30*i-150):
                    self.p('M-12 -49 L0 -83 14 -51Z',GOLD if i%2 else b,3.2)
            self.pedestal(SEA)
            self.p('M-56 -43 Q-52 35 1 35 Q57 38 57 -43Z',c,4.3)
            self.p('M-50 -17 Q-18 21 50 -13 Q40 28 0 33 Q-42 27 -50 -17',b,1.7)
            self.rim(1,-45,59,15,c,MILK)
            self.ice(-7,-41)
            self.line('M-42 -14 Q-40 -4 -27 8',MILK,5.5)
            self.garnish(39,-25,.96,24)
        elif name=='firefly':
            self.line('M-41 -40 C-58 -117 59 -112 41 -40',INK,10)
            self.line('M-41 -40 C-58 -117 59 -112 41 -40',GOLD,4)
            self.p('M-37 -45 L37 -45 Q57 -29 55 -9 L51 53 Q38 79 -42 63 Q-65 59 -52 -22Z',GLASS,4.3)
            self.p('M-45 -10 Q16 5 47 -13 L42 49 Q10 66 -43 52Z',b,2.7)
            self.p('M-44 -32 L-44 -54 Q2 -69 43 -53 L44 -33 Q0 -20 -44 -32',NIGHT,3.7)
            self.line('M-35 -43 Q0 -34 37 -43',GOLD,4)
            self.garnish(-32,33,.87,-22)
            for x,y in [(25,32),(6,12),(-19,-13)]:
                self.e(x,y,11,11,c,0)
                self.star(x,y,8,SUN)
            self.line('M-45 18 L-43 -8',SNOW,5)
        elif name=='phoenix':
            for side in [-1,1]:
                with self.at(34*side,0,0,side,1):
                    self.p('M-13 23 Q20 25 42 -6 L33 -6 Q63 -24 56 -65 Q45 -45 32 -45 L31 -57 Q-5 -28 -13 23',RED,4.2)
                    self.p('M0 10 Q14 -23 38 -31 L29 -20 42 -22 21 2Z',SUN,2.6)
            self.pedestal(GOLD)
            self.p('M-48 -65 Q-20 -28 -40 -1 Q-39 37 0 37 Q41 32 38 -4 Q20 -38 50 -65Z',c,4.3)
            self.line('M-28 -37 Q-24 -28 -30 -12 M-30 0 Q-33 10 -24 15',SNOW,5.1)
            self.rim(0,-64,50,15,b,MILK)
            self.straw(4,-59,22,LEAF)
            self.garnish(12,-13,1.1,-20)
        elif name=='qilin':
            self.saucer(54,b)
            self.p('M-65 -11 Q-48 53 -22 53 L19 53 Q57 35 66 -11Z',b,4.5)
            self.line('M-48 0 Q-22 24 0 2 Q21 24 43 1 M-26 35 Q0 47 28 33',SUN,4.2)
            for side in [-1,1]:
                with self.at(27*side,-29,0,side,1):
                    self.p('M-1 2 Q0 -31 34 -44 Q21 -28 24 -23 L41 -31 23 -3Z',GOLD,3.4)
            self.e(0,-12,66,17,GOLD,3.9)
            self.p('M-56 -17 Q-30 -63 12 -53 Q37 -48 56 -18 Q12 -6 -56 -17',MINT,3.5)
            self.e(0,-53,15,10,GOLD,3.7)
            self.garnish(41,35,.91,15)
        elif name=='eclipse':
            self.saucer(52,NIGHT)
            self.handle(43,8,GOLD)
            self.p('M-61 -19 Q-52 58 -1 54 Q47 62 58 -18Z',b,4.6)
            self.rim(-2,-20,61,17,KOPI,GOLD)
            self.p('M-5 -1 Q-36 6 -25 27 Q-10 46 11 28 Q-15 33 -5 -1',SUN,2.7)
            self.star(18,16,8,MILK)
            self.star(33,5,5,SNOW)
            self.steam(-14,-27)
            self.garnish(-55,38,.91,-28)

    def banana_leaf(self):
        self.p('M-95 28 Q-62 9 -31 -9 L-22 -5 -25 -13 19 -28 Q49 -15 91 17 Q67 43 19 58 L0 50 8 62 -21 75 Q-63 57 -95 28',FOREST,4.5)
        self.p('M-91 28 Q-21 31 86 17 Q53 41 18 53 L-9 45 2 59 -20 69Z',LEAF,1.7,FOREST)
        self.line('M-87 28 Q-10 28 82 17 M-69 28 L-19 56 M-26 31 L4 48 M18 28 L31 43',MILK,2.7,.84)

    def coconut(self,x,y,r=1):
        with self.at(x,y,0,r):
            for i in range(22):
                u = 36*sin(i*7.5)
                v = 17*cos(i*5.1)
                with self.at(u,v,i*65):
                    self.line('M-4 0 L4 0',TEH,4.8,.42)
                    self.line('M-4 -1 L4 -1',SNOW,3.8)

    def layers(self,cols,top,height=16):
        # Stack bands back-to-front. The visible corner stays aligned through
        # all the layers even for the two very thin sweets.
        for i,colour in enumerate(cols):
            with self.at(0,27-i*height):
                self.p(f'M-69 -11 L0 11 67 -13 67 {height-14} 0 {height+12} -69 {height-9}Z',colour,3.4)
                self.p(f'M0 11 L66 -12 66 {height-14} 0 {height+11}Z',INK,0,alpha=.16)
                self.line(f'M0 11 L0 {height+11}',INK,2.5)
                self.line('M-57 -1 L-25 9',SNOW,2.6,.8)
        with self.at(0,27-(len(cols)-1)*height):
            self.p('M-69 -11 L-5 -35 67 -13 0 12Z',top,3.8)
            self.line('M-50 -11 L-14 -25 M29 -5 L47 -11',SNOW,3.4)

    def flutes(self,inner,outer,n,colour):
        for i in range(n):
            with self.at(a=i*360/n):
                self.e(0,-(inner+outer)/2,outer*pi/n+1,(outer-inner)/2,colour,2.9)
                self.line(f'M-5 {-outer+11} Q-2 {-outer+5} 4 {-outer+9}',MILK,3.2)

    def kueh(self):
        c,b = self.fruit,self.dark
        name = self.key
        if name=='lantern':
            self.banana_leaf()
            self.e(-5,0,70,49,b,4.5,-11)
            self.e(-8,-14,64,42,RED,4,-11)
            with self.at(-7,-14,-11,1,.68):
                self.e(0,0,54,51,RED,3.4,stroke=KOPI)
                for i in range(8):
                    with self.at(a=45*i):
                        self.p('M-9 -19 L-14 -42 12 -42 9 -23Z',c,2.7,TEH)
                self.e(0,0,24,22,GOLD,2.8)
                self.star(0,0,18,MILK)
            self.line('M-55 -25 Q-49 -38 -27 -46',SNOW,4)
            self.garnish(51,26,.9,22)
        elif name=='kingfisher':
            self.banana_leaf()
            with self.at(18,-13,-4,.91):
                self.layers([RICE,GLASS,b],c,23)
            with self.at(-28,22,7,.76):
                self.layers([RICE,b],c,25)
                self.coconut(-25,32,.37)
            self.garnish(10,-38,1.06)
        elif name=='kite':
            self.layers([FOREST,c,RICE,b,c,MILK],c,15)
            self.line('M-57 -59 L49 -62 M-2 -76 L0 -40',FOREST,3.4)
            self.p('M20 46 L11 31 25 33 28 24 42 41Z',RED,3.2)
            self.p('M42 43 L43 27 52 36 62 33 58 50Z',GOLD,3.2)
            self.garnish(-43,22,1.07,-13)
        elif name=='koi':
            self.banana_leaf()
            with self.at(0,0,-13):
                self.p('M34 1 Q76 -49 92 -33 L75 -6 97 28 Q65 41 34 1',b,4.6)
                self.line('M48 0 L76 -24 M48 2 L81 17',GOLD,4)
                self.p('M-24 -31 Q4 -70 33 -41 L20 -25 M-13 21 Q14 68 34 25Z',GOLD,3.6)
                self.p('M-82 -3 Q-56 -77 56 -2 Q-41 85 -82 -3Z',c,4.4)
                self.p('M-70 8 Q-17 33 33 4 Q-24 55 -70 8',MILK,0)
                for i in range(3):
                    for j in [-1,0,1]:
                        with self.at(-15+16*i+4*abs(j),-4+j*13):
                            self.p('M-6 -8 Q12 -3 1 8 Q-8 7 -6 -8',GOLD,2.2,TEH)
                self.e(-52,-9,12,13,SNOW,3.4)
                self.pearl(-54,-9,7,INK)
                self.line('M-75 2 Q-64 9 -60 1',INK,3.4)
            self.garnish(38,-35,.79,12)
        elif name=='orchid':
            self.banana_leaf()
            with self.at(-6,3,-6,1,.75):
                self.e(0,1,62,58,RICE,4)
                self.flutes(13,66,9,SNOW)
                self.e(0,0,25,23,TEH,3.3)
                self.e(0,-4,19,14,GOLD,2.5)
                self.coconut(0,0,.63)
            self.garnish(46,32,.97,18)
        elif name=='windmill':
            with self.at(2,3,-9):
                self.p('M-40 -46 Q7 -86 55 -44 Q83 -4 55 39 L-2 61Z',b,4.5)
                self.line('M13 -44 L39 -54 M33 29 L62 20',PINK,5)
                self.e(-17,4,55,56,c,4.3)
                self.e(-17,4,47,47,MILK,3.3)
                self.line('M-19 4 C-6 -14 9 14 -14 25 C-45 40 -58 -3 -40 -22 C-17 -47 30 -28 23 17 Q19 34 9 41',b,12)
                self.line('M-19 2 C0 -12 6 19 -20 22 M-53 -3 Q-50 -26 -29 -31',PINK,3.3)
            self.garnish(44,-40,1.02,30)
        elif name=='bamboo':
            self.banana_leaf()
            for x,y,k in [(28,-16,.84),(-27,17,1)]:
                with self.at(x,y,0,k):
                    self.p('M-51 -12 L-42 21 Q6 57 42 22 L51 -12Z',RICE,4.1)
                    for i in range(5):
                        a,bx=(i-2)*17,(i-2)*15
                        self.line(f'M{a} 5 L{bx} {32-abs(i-2)*3}',GOLD,3.4,.75)
                    self.rim(0,-12,51,24,TEH,SNOW)
                    for i in range(9):
                        with self.at(23*cos(i*1.65),-10+9*sin(2.9*i),i*33):
                            self.p('M-7 -5 L6 -6 8 5 -6 6Z',GOLD if i%2 else b,1.9)
            self.garnish(42,27,.83,23)
        elif name=='ferry':
            self.p('M-93 -24 L-57 -7 -34 -29 35 -34 84 -54 88 2 39 43 -42 54 -76 35Z',FOREST,4.6)
            self.p('M-82 -13 Q14 -24 79 -43 L70 5 -8 37 -75 9Z',MILK,3.8)
            self.p('M-93 -24 Q-37 53 88 -10 L69 32 Q3 66 -63 45Z',LEAF,4.5)
            self.line('M-70 8 L-46 37 M-40 20 L-30 40 M57 15 L36 35',FOREST,4)
            self.line('M-7 -4 L-12 -76',KOPI,5)
            self.p('M-9 -74 L42 -48 -8 -25Z',c,3.9)
            self.line('M-5 -60 L23 -47 -4 -36',SNOW,4)
            self.garnish(48,25,.81)
        elif name=='butterfly':
            for side in [-1,1]:
                with self.at(0,0,0,side,1):
                    self.p('M0 14 Q50 -10 65 33 Q54 90 8 47Z',b,4.6)
                    self.p('M0 10 Q44 -8 56 26 Q53 72 6 41Z',PINK,3.3)
                    self.p('M0 12 C-4 -27 33 -90 76 -54 Q104 -9 56 11 L20 16Z',c,4.6)
                    self.p('M10 5 C15 -30 52 -68 68 -42 Q87 -11 10 5Z',MILK,3.1)
                    self.p('M21 -4 Q56 -51 57 -23 Q54 -11 21 -4',b,2.5)
                    self.pearl(34,30,12,GOLD)
            self.e(0,11,12,36,GOLD,3.3)
            self.garnish(0,-17,.68)
        elif name=='pineapple':
            with self.at(0,3,12,1,.89):
                self.e(0,0,61,59,TEH,4)
                self.flutes(29,71,12,GOLD)
                self.e(0,0,51,49,MILK,3.6)
                self.e(0,0,43,40,TEH,3.2)
                for a in [42,-42]:
                    with self.at(a=a):
                        for dx in [-23,0,23]:
                            dy=37 if dx==0 else 29
                            self.line(f'M{dx} {-dy} L{dx} {dy}',KOPI,10)
                            self.line(f'M{dx} {-dy} L{dx} {dy}',SUN,6.2)
            self.garnish(46,-43,.91,27)
        elif name=='shophouse':
            for i,v in enumerate([RICE,PINK,RICE,b]):
                with self.at(0,24-17*i):
                    self.p('M-76 -1 L31 -33 73 2 67 21 -78 17Z',v,3.8)
                    self.line('M-48 10 L-21 10',SNOW,2.8)
            self.p('M-76 -28 L28 -66 Q64 -56 73 -25Z',c,4)
            self.line('M-33 -35 L16 -53',SNOW,3.8)
            self.coconut(-26,30,.48)
            self.garnish(24,-52,1.1)
        elif name=='hornbill':
            for x,y,a,s in [(26,-23,19,.82),(-25,19,-17,1)]:
                with self.at(x,y,a,s,.84*s):
                    self.e(0,3,52,50,TEH,4.2)
                    self.flutes(3,57,7,GOLD)
                    self.e(0,-3,19,18,c,2.9)
                    for j in range(7):
                        self.dot(10*cos(j*.9),-3+10*sin(j*.9),2.6,TEH)
            self.garnish(46,31,.94,35)
        elif name=='lotus':
            self.e(0,34,73,28,FOREST,4)
            for i in [-2,2,-1,1,0]:
                with self.at(0,26,i*30):
                    self.p('M0 1 Q-48 -30 1 -96 Q42 -46 0 1',PINK,3.8)
                    self.line('M0 -14 Q-10 -28 -1 -68',MILK,4.3)
            self.garnish(0,-14,1.17)
            for i in [-1,1]:
                with self.at(0,39,58*i):
                    self.p('M0 0 Q-28 -10 0 -74 Q35 -26 0 0',b,3.8)
                    self.line('M-5 -9 Q-7 -24 1 -59',PINK,5.3)
            self.e(0,19,21,18,GOLD,3.6)
            self.coconut(0,17,.39)
        elif name=='thunder':
            with self.at(0,7,-5):
                self.layers([b,MILK,c,GLASS,b,MILK,c,b],b,11)
                self.p('M-58 -61 L-47 -33 -39 -44 -26 -22 -14 -37 -1 -16 5 -46 17 -29 28 -58',b,3.3)
                self.p('M12 -32 L-13 1 6 -1 -9 28 31 -13 11 -11 26 -35Z',SUN,3.6)
            self.garnish(0,-71,.93,10)
        elif name=='seashell':
            self.p('M-25 50 L-63 54 -56 25 -83 -13 Q-93 -44 -57 -42 Q-49 -69 -25 -57 Q-8 -86 18 -60 Q43 -68 53 -47 Q97 -51 78 -7 L57 24 67 52 19 48Z',b,4.7)
            for i in [-2,2,-1,1,0]:
                with self.at(0,45,i*24,1,1-.08*abs(i)):
                    self.p('M0 0 Q-27 -65 -17 -97 Q0 -122 17 -97 Q26 -65 0 0',c if i%2 else GLASS,3.4)
                    self.line('M-4 -31 Q-11 -73 -4 -93',SNOW,4)
            self.garnish(3,38,.96,-79)
        elif name=='otter':
            self.banana_leaf()
            for x,y in [(0,-32),(-39,19),(35,23)]:
                self.e(x,y,38,35,LEAF,4.2)
                self.coconut(x-2,y-7,.81)
            self.e(37,26,32,30,c,3.5,22)
            self.e(37,25,24,22,MILK,2.5)
            self.p('M20 24 Q46 -4 56 25 Q50 51 47 54 Q37 65 33 50 Q34 37 20 24',b,2.9)
            self.line('M32 19 L39 16',SNOW,3)
            self.garnish(-41,-30,.72,-18)
        elif name=='compass':
            with self.at(0,4,-6,1,.87):
                self.e(0,0,65,63,b,4.2)
                for i in range(8):
                    with self.at(a=45*i):
                        self.p('M0 1 L-30 -38 0 -79 31 -37Z',TEH,3.4)
                        self.p('M0 -12 L-20 -38 0 -67 21 -37Z',GOLD,2.3)
                        self.e(-3,-47,2.6,5.4,MILK,0,17)
                        self.dot(6,-36,2.5,KOPI)
            self.garnish(1,3,1.19,22)
        elif name=='fox':
            self.banana_leaf()
            self.p('M-64 -5 L-69 -74 -24 -45 Q0 -55 23 -45 L68 -75 60 -4 Q87 24 2 56 Q-82 23 -64 -5',c,4.6)
            for side in [-1,1]:
                with self.at(0,0,0,side,1):
                    self.p('M38 -36 L59 -56 53 -20Z',b,2.6)
                    self.p('M1 46 Q-4 12 27 8 Q59 5 60 -8 Q77 15 1 46',MILK,2.8)
                    self.line('M15 -3 Q21 7 33 -4',INK,4.4)
            self.e(0,19,10,7,INK,2)
            self.garnish(0,-47,.72)
        elif name=='rabbit':
            self.banana_leaf()
            for side in [-1,1]:
                with self.at(-15+20*side,-19,side*27):
                    self.e(0,-26,15,37,RICE,3.9)
                    self.e(0,-26,7,26,PINK,2.2)
            self.e(-20,5,54,45,SNOW,4.2)
            self.pearl(-44,0,6,INK)
            self.pearl(-9,0,6,INK)
            self.e(-28,8,6,4,PINK,2)
            self.e(-54,11,8,4,PINK,0)
            self.e(40,23,42,36,RICE,4.1,-18)
            self.e(47,23,32,30,c,3,-20)
            self.e(47,23,19,17,b,2.6)
            self.garnish(51,10,.81,-18)
        elif name=='sunbird':
            self.banana_leaf()
            for y,a in [(-17,10),(20,-7)]:
                with self.at(0,y,a):
                    self.p('M-70 -23 L52 -30 Q94 -17 62 26 L-69 28 Q-89 4 -70 -23',LEAF,4)
                    self.line('M-57 -11 L15 -15 M-45 14 L20 9',MILK,4)
                    self.p('M-67 -21 Q-37 -2 -59 26 L-71 25Z',FOREST,2.2)
                    self.e(52,-2,27,29,FOREST,3.7)
                    self.e(52,-2,21,22,c,2.9)
                    self.line('M51 0 Q38 2 47 -10 Q64 -20 65 1 Q61 12 48 12',b,4.3)
            self.garnish(-41,-44,.92,-9)
        elif name=='firefly':
            self.saucer(52,SEA)
            self.p('M-60 37 C-73 -76 68 -82 60 37 Q0 76 -60 37',c,4.7)
            for j in range(4):
                for i in range(7-j):
                    self.pearl(-44+j*7+i*14,31-j*15+4*sin(i+2*j),6.9,MILK if (i+j)%2 else b)
            self.p('M-58 -2 Q-37 -65 14 -52 Q62 -34 56 13 Q40 -7 21 16 Q13 26 -1 5 Q-7 -6 -14 9 Q-36 20 -33 1Z',c,2.9)
            self.line('M-45 -11 Q-35 -30 -17 -33',SNOW,5.7)
            self.garnish(13,-43,.94)
            self.star(40,-14,9,MILK)
        elif name=='phoenix':
            self.banana_leaf()
            for x,y,s in [(2,-27,.83),(-37,20,.9),(39,20,.95)]:
                with self.at(x,y,0,s):
                    self.p('M-48 -15 L-38 21 Q0 47 38 22 L48 -17Z',b,4)
                    self.line('M-31 6 L-23 22 M-10 11 L-8 27 M12 12 L9 26',PINK,4.2)
                    self.e(0,-14,48,24,c,3.9)
                    self.coconut(0,-13,.81)
            self.garnish(29,-18,.89,21)
        elif name=='qilin':
            self.banana_leaf()
            self.layers([b,MINT,RICE],MILK,22)
            with self.at(0,-28):
                for j in [-2,-1,0,1,2]:
                    with self.at(0,0,j*24):
                        self.p('M0 0 L-11 -26 Q-15 -51 0 -51 Q16 -50 9 -30 L5 0',c,2.9)
                        self.line('M-5 -11 L-4 -34',SNOW,3.8)
            self.garnish(43,12,.85,32)
        elif name=='eclipse':
            with self.at(0,0,19,1,.93):
                self.e(0,0,67,63,TEH,4.4)
                self.flutes(32,74,12,MILK)
                self.e(0,0,52,47,SNOW,3.8)
                self.p('M-12 -45 C-85 -2 -23 79 42 24 Q-21 36 -12 -45',b,3.7)
                self.star(17,-10,17,GOLD)
                self.star(-29,8,9,MILK)
            self.garnish(55,27,.83,33)

    def build(self, kind):
        getattr(self,kind)()
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 -130 260 260" width="1040" height="1040" '
               'stroke-linejoin="round" stroke-linecap="round"><defs>' + ''.join(self.inks.values()) +
               '</defs>' + ''.join(self.art) + '</svg>')
        # Rasterise the vector shapes together before tracing the die-cut edge.
        src = Image.open(BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
        src = src.crop(src.getbbox())
        scale = 444/max(src.size)
        src = src.resize(tuple(round(v*scale) for v in src.size),Image.Resampling.LANCZOS)
        ink = Image.new('RGBA',(480,480))
        ink.paste(src,((480-src.width)//2,(480-src.height)//2))
        edge = ink.getchannel('A').point(lambda a: 255 if a>70 else 0)
        # Several short expansions round the corners of the paper rim.
        edge = edge.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(3.5))
        edge = edge.point(lambda a: 255 if a>26 else 0)
        sticker = Image.new('RGBA',ink.size,'white')
        sticker.putalpha(edge)
        sticker.alpha_composite(ink)
        out = sticker.resize((160,160), Image.Resampling.LANCZOS)
        out.save(DEST/f'item-lantern_{self.key}_{kind}.webp',lossless=True,method=5)


if __name__ == '__main__':
    for key in PALETTE:
        for kind in ('tea','kueh'):
            Plate(key).build(kind)
