"""Paint the Monsoon Trails bestiary. Run from the project root with
python3 tools/art/monsoon-hunts.py (requires CairoSVG, Pillow and Node).
Pass --rigs-only to rebuild just the animated boss layers and their joints.

Curves are authored in local coordinates. The shell, feathers, facial markings,
crest and other anatomy are selected by species, independently of colour.
The rasteriser only runs during art production, never in the game.
"""
from contextlib import contextmanager
from io import BytesIO
import colorsys
import json
import math
from pathlib import Path
import subprocess
import sys

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
INK = '#231f3c'
PLUM = '#442539'
GOLD = '#ffdf6e'
IVORY = '#fff2cd'
SHINE = '#fffbe6'
RUBY = '#ed585e'
BRINE = '#43e8e4'
LEAF = '#76be50'


def rgb(c):
    return [int(c[i:i+2], 16) for i in (1, 3, 5)]


def hexcolor(values):
    return '#' + ''.join(f'{int(min(255,max(0,v))):02x}' for v in values)


def mix(c, d, t):
    return hexcolor(u*(1-t) + v*t for u,v in zip(rgb(c),rgb(d)))


def turn(c, delta, sat=.68, light=.96):
    h,s,b = colorsys.rgb_to_hsv(*rgb(c))
    return hexcolor(v*255 for v in colorsys.hsv_to_rgb((h+delta)%1, sat, light))


class Paint:
    def __init__(self, monster, boss, variant):
        self.id = monster['id']
        self.name = monster['name'].lower()
        self.boss = boss
        self.kind = monster['shape']
        self.v = variant
        self.c = monster['color']
        self.a = turn(self.c, (.09,-.12,.43,.20,-.16,.48)[variant%6], .67)
        self.d = mix(self.c,INK,.6)
        self.l = mix(self.c,IVORY,.62)
        self.svg = []
        self.gradients = {}
        self.parts = []

    def part(self, name, x, y):
        # Each cut is between complete groups. Preserve the paint underneath
        # the joint so rotating a wing never opens a hole in the body.
        self.parts.append((name, x, y, len(self.svg)))

    def gradient(self, c):
        if not c or c[0] != '#':
            return c
        if c not in self.gradients:
            n = 'v' + c[1:]
            highlight = mix(c, '#fffbca', .64)
            mid = mix(c, '#ffed97', .15)
            dark = mix(c, '#321943', .42)
            glow = mix(c, '#ad80d7', .13)
            rim = mix(c, '#1b1339', .62)
            stops = ((0,highlight), (26,mid), (49,c), (69,dark), (76,glow), (85,rim))
            self.gradients[c] = (
                f'<radialGradient id="{n}" cx="35%" cy="24%" r="95%">'
                + ''.join(f'<stop offset="{o}%" stop-color="{color}"/>' for o,color in stops)
                + '</radialGradient>')
        return 'url(#v' + c[1:] + ')'

    def shape(self, element, c, line=3.2, stroke=INK, glow=True, opacity=1):
        paint = self.gradient(c) if glow else c
        self.svg.append(f'<{element} fill="{paint}" stroke="{stroke if line else "none"}" '
                        f'stroke-width="{line}" opacity="{opacity}"/>')

    def p(self, d, *args, **kwargs):
        self.shape('path d="'+d+'"',*args,**kwargs)

    def e(self, x,y,rx,ry,c,line=3.2, angle=0, **kwargs):
        self.shape(f'ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({angle} {x} {y})"',
                   c,line,**kwargs)

    def s(self, d, c=INK, w=2, opacity=1):
        self.p(d, 'none', w, c, opacity=opacity)

    def dot(self, x,y,r,c=SHINE,opacity=1):
        self.e(x,y,r,r,c,0,glow=False,opacity=opacity)

    @contextmanager
    def at(self,x=0,y=0,deg=0,s=1,sy=None):
        self.svg.append(f'<g transform="translate({x} {y}) rotate({deg}) scale({s} {s if sy is None else sy})">')
        yield
        self.svg.append('</g>')

    def pearl(self, x,y,r=6,c=GOLD):
        self.e(x,y,r,r,c,1.7)
        self.dot(x-r*.35,y-r*.4,r*.23)

    def gem(self,x,y,r,c=None,deg=0):
        with self.at(x,y,deg,r/10):
            self.p('M0 -15 L11 -1 0 14 -11 -1Z',GOLD,2)
            self.p('M0 -11 L8 -1 0 10 -8 -1Z',c or self.a,1.5,PLUM)
            self.p('M0 -10 L-6 -1 1 2Z',SHINE,0,opacity=.83)
            self.s('M1 8L6 0',IVORY,1.2,.8)

    def glint(self,x,y,r):
        with self.at(x,y,0,r/10):
            self.p('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12',SHINE,0)

    def strand(self,d,c,w):
        self.s(d,INK,w+5)
        self.s(d,c,w)
        with self.at(0,-w*.2):
            self.s(d,mix(c,IVORY,.44),w*.33)

    def blade(self,x,y,angle,length,width,c=None,curve=.15):
        # Tapered tuft with a shaded midrib. Local +y grows down.
        a = curve*length
        with self.at(x,y,angle):
            self.p(f'M0 0 Q{-width+a} {-length*.32} {a} {-length} Q{width+a} {-length*.32} 0 0',
                   c or self.c,2.6)
            self.p(f'M0 -3 Q{a} {-length*.24} {a} {-length*.9} Q{a+width*.75} {-length*.36} 0 -3',
                   self.d,0,opacity=.38)
            self.s(f'M0 -3 Q{a} {-length*.35} {a} {-length*.83}',IVORY,1.65,.78)

    def plume(self,x,y,angle,n,length):
        with self.at(x,y,angle):
            for k in range(n):
                self.blade(0,0,22*(k-(n-1)/2),length*(1-.09*abs(k-(n-1)/2)),
                           length*.32,[self.a,self.c,self.l][k%3])

    def bloom(self,x,y,r,c=None,n=5,angle=0):
        with self.at(x,y,angle,r/18):
            for i in range(n):
                with self.at(deg=i*360/n):
                    self.p('M0 1 Q-14 -12 -6 -18 Q0 -21 6 -18 Q14 -12 0 1',c or self.a,2.3)
                    self.s('M0 -3 L-2 -11',IVORY,1.5,.8)
            self.pearl(0,0,6)
            for k in range(3):
                self.dot(k*3-3,1,1,PLUM,.65)

    def horn(self,x,y,size,angle,c=IVORY):
        with self.at(x,y,angle,size/40):
            self.p('M-10 0 Q-16 -13 0 -40 Q0 -21 11 -4 Q8 6 -10 0',c,3)
            self.s('M-9 -9 L5 -13 M-7 -18 L2 -21',PLUM,2,.54)
            self.s('M-6 -12 Q-5 -20 -1 -30',SHINE,2.5)
            self.e(0,-1,12,4,GOLD,2,-12)

    def eye(self,x,y,r=10,side=1,angry=None):
        # Lit iris with a dark lid, bounce light and two catchlights.
        with self.at(x,y,-side*6,r/11):
            self.e(0,1,11,13,PLUM,1.8)
            self.e(0,2,9,10,self.a,0)
            self.e(-1,-2,8.2,10,'#141324',0,glow=False)
            self.s('M-5 8 Q0 12 5 7',IVORY,1.4,.68)
            self.dot(-3.4,-5.4,3.6)
            self.dot(3,.2,1.7)
            with self.at(s=side,sy=1):
                if self.boss if angry is None else angry:
                    self.p('M-14 -4 Q-4 -14 16 -18 Q9 -7 -13 -1',self.d,2.5)
                elif self.v%4==2:
                    self.s('M-7 -10 Q6 -15 12 -9 L16 -13',INK,2.7)
                else:
                    self.s('M-6 -10 Q6 -15 13 -6',INK,2.3)

    def face(self, x,y,s=1, muzzle='smile'):
        with self.at(x,y,0,s):
            for side in [-1,1]:
                self.e(32*side,12,8,4,'#fa7760',0,angle=side*-12,opacity=.78)
                self.eye(24*side,0,10+side*.65,side)
            if muzzle=='smile':
                if self.v%3==1:
                    self.p('M-9 9 Q0 13 9 9 Q1 29 -9 9',PLUM,2.4)
                    self.e(0,15,4,1.8,'#ff8d9b',0)
                else:
                    self.s('M-8 9 Q-3 16 0 10 Q4 16 9 9',PLUM,2.7)
            elif muzzle=='fur':
                self.p('M-15 16 Q-18 4 -6 5 Q1 3 9 5 Q19 6 14 16 Q8 25 0 19 Q-7 26 -15 16',IVORY,0)
                self.p('M-7 7 Q1 3 7 7 L0 14Z',PLUM,2)
                self.s('M-6 14 Q-3 18 0 13 Q4 19 8 14',PLUM,1.8)
                self.dot(-3,8,1.6)
            elif muzzle=='beak':
                self.p('M-10 7 Q-2 -3 11 5 L-2 22Z','#f49a34',2.6)
                self.p('M-10 7 Q-4 -4 11 5 L-2 11Z',GOLD,1.7)

    def paws(self,x,y,scale=1,c=None,nails=False):
        with self.at(x,y,0,scale):
            self.p('M-14 0 C-15 -14 9 -20 15 -4 Q22 8 7 9 L-5 9 Q-16 9 -14 0',c or self.c,2.8)
            if nails:
                for dx in [-8,0,8]:
                    self.p(f'M{dx-4} 2 l0 11 7 -10 q-2 -5 -7 -1',IVORY,1.8)
            else:
                self.s('M-7 8 Q-8 4 -6 1 M2 8 Q0 5 2 1',self.d,2.4)
            self.s('M-9 -5 Q-5 -10 2 -9',IVORY,2.4,.84)

    def crown(self,x,y,s=1):
        with self.at(x,y,-4,s):
            self.p('M-21 0 L-32 -30 L-13 -19 L0 -39 L14 -19 L31 -30 L21 0Z', '#d97927',3.5)
            self.p('M-20 -6 L-25 -22 L-13 -15 L0 -31 L13 -15 L25 -22 L20 -6Z',GOLD,1.6,PLUM)
            for dx in [-31,31]:
                self.pearl(dx,-30,4.5)
            self.p('M-24 -8 Q0 -13 24 -8 L22 3 Q0 -2 -22 3Z',GOLD,2.4)
            self.gem(0,-11,9,self.a)
            self.glint(-15,-11,4)

    def scale_rows(self,x,y,n,step,colour=None):
        for i in range(n):
            with self.at(x+i*step,y,0,step/14):
                self.p('M-8 -4 Q-6 4 0 8 Q6 4 8 -4 Q0 1 -8 -4',colour or self.l,1.2,self.d)

    def sun(self,x,y,r):
        with self.at(x,y,0,r/58):
            for j in range(12):
                with self.at(deg=j*30):
                    self.p('M-9 -34 L0 -61 9 -34Z',GOLD,2.3)
            self.e(0,0,45,45,'none',11)
            self.e(0,0,45,45,'none',6,stroke='#ffae39')
            self.e(0,0,45,45,'none',2,stroke=IVORY)
            for j in range(12):
                with self.at(deg=j*30):
                    self.pearl(0,-45,3.8,self.a)

    def grain(self,x,y,r=1):
        with self.at(x,y,12,r):
            self.s('M0 0 Q8 -25 0 -50',PLUM,5)
            self.s('M0 0 Q8 -25 0 -50',GOLD,2.7)
            for k in range(4):
                for side in [-1,1]:
                    self.e(4+side*6,-17-k*8,5,10,GOLD,1.9,side*42)
            self.e(2,-50,5,10,IVORY,2,-12)

    def bell(self,x,y,r=1):
        with self.at(x,y,6,r):
            self.pearl(0,8,6)
            self.p('M-17 8 Q-12 3 -12 -6 Q-11 -19 0 -19 Q12 -18 12 -6 Q12 2 17 8Z','#fbac2e',2.6)
            self.p('M-18 5 Q0 2 18 5 L18 10 L-18 10Z',GOLD,2)
            self.s('M-8 -5 Q-8 -12 -3 -13',SHINE,2)
            self.pearl(0,-19,4)

    def antler(self,side,spread):
        with self.at(side*26,-39,side*spread,side,1):
            self.p('M-4 2 Q-5 -11 4 -26 Q6 -38 -4 -50 Q1 -56 11 -42 Q19 -65 8 -75 Q18 -81 23 -60 '
                   'Q37 -65 40 -78 Q49 -62 23 -50 Q17 -35 16 -25 Q38 -32 41 -47 Q52 -31 13 -16 L6 4Z',
                   GOLD if self.boss else self.l)
            self.s('M1 -3 Q8 -23 12 -31 M16 -45 L20 -51',SHINE,2.8)
            if self.id=='meranti_monarch':
                self.plume(26,-55,25,4,35)
                self.plume(22,-23,57,3,32)
                self.bloom(23,-53,10)

    def animal_ears(self,kind):
        height = 46 + 4*(self.v%4)
        for side in [-1,1]:
            spread = 9+7*(self.v%4) if kind!='deer' else 64
            with self.at(31*side,-34,spread*side,side,1):
                if kind=='hare':
                    height = 69 + self.v%4*7
                    with self.at(deg=side*9,sy=height/90):
                        self.p('M-15 0 Q-23 -41 -8 -76 C5 -105 25 -84 22 -51 Q20 -12 11 4Z',self.c)
                        self.p('M-8 -7 C-14 -29 0 -86 10 -72 Q22 -44 1 -8Z','#f19194',2)
                        self.s('M-15 -23 Q-12 -56 0 -74',IVORY,3,.84)
                        if self.boss:
                            self.p('M-17 -24 L19 -30 16 -19 -16 -14Z',GOLD,2.4)
                            self.gem(0,-22,6)
                elif kind=='boar':
                    self.p('M-22 -13 Q7 -39 28 -22 Q25 -3 7 8Z',self.c)
                    self.p('M-12 -13 Q1 -24 16 -19 L4 0Z','#da6e60',2)
                else:
                    with self.at(s=1.16 if kind in ('deer','fox') else 1,sy=height/48):
                        self.p('M-25 -6 Q-15 -43 8 -49 Q24 -33 17 4Z',self.c)
                        self.p('M-14 -8 Q-9 -28 6 -37 Q14 -25 10 0Z','#f29480',2.1)
                        self.s('M-9 -22 Q-4 -38 5 -41',self.l,3)
                        if (self.v+side)%3==0:
                            self.s('M2 0 L-4 -13 5 -8 5 -18',IVORY,3)
            if kind=='deer':
                self.antler(side,4+(self.v%4)*7)

    def tail(self,kind):
        if kind in ('fox','cat'):
            for k in range(3 if self.boss and kind=='fox' else 1):
                with self.at(47,51, -12+9*(self.v%5)-k*33,1 if not k else .89):
                    if kind=='cat':
                        self.strand('M0 0 C85 -13 20 -70 54 -76 Q79 -78 68 -53',self.c,18)
                        self.s('M69 -68L62 -69 M50 -75L56 -63 M45 -55L56 -56 M47 -34L57 -34',self.d,5)
                        self.s('M39 -19 Q22 -4 10 -5',IVORY,2.3)
                    else:
                        self.p('M0 3 Q-7 -50 33 -66 Q76 -83 72 -113 Q95 -67 80 -53 L92 -60 Q90 16 0 3',self.c)
                        self.p('M25 -55 Q47 -48 48 -33 L61 -49 Q65 -32 59 -23 Q88 -41 72 -101 Q69 -80 25 -55',IVORY,1.9)
                        self.s('M19 -36 L31 -28 34 -39 M16 -20 Q32 -10 49 -15',self.l,3.5)
                        if self.boss:
                            self.gem(42,-38,13,self.a,34)
        elif kind=='hare':
            self.e(60,23,24,23,IVORY,3.5)
            self.s('M51 11 Q56 4 63 6',SHINE,4)
        elif kind=='boar':
            self.strand('M46 11 C90 -37 94 24 76 10 Q62 -7 99 -13',self.d,4)
        else:
            self.blade(51,32,61,39,24,self.l,.02)

    def mammal(self):
        kind = self.kind
        if self.id=='sunwheel_stag':
            self.part('gem',-18,-56)
            self.sun(-18,-56,92)
        self.part('tail',*{'boar': (46,11), 'cat': (47,51), 'fox': (47,51)}.get(kind, (51,32)))
        self.tail(kind)
        for x in [47,-32]:
            self.part('back_far' if x>0 else 'front_far',x,70)
            self.paws(x,78,.98,self.d)
        self.part('base',24,31)
        self.e(24,31,51,53,self.c,3.6,-24)
        self.p('M-37 28 Q22 5 35 42 Q42 79 -15 81 Q-37 66 -37 28',IVORY,2.7)
        for k in range(3):
            self.e(49+8*k,24+6*k,3,8,self.l,0,-28)
        self.part('back_near',41,60)
        self.paws(41,70,1.36)
        if kind!='hare':
            self.part('front_near',-9,69)
            self.paws(-9,78,1.11,self.c)
        self.part('collar',-16,38)
        if self.id=='sorghum_tusk':
            for x in range(4):
                self.grain(10+15*x,-18+10*x,1.38-x*.09)
        if kind in ('boar','fox') or self.boss:
            self.p('M-64 6 L-64 34 -54 30 Q-55 44 -42 47 L-46 58 L-18 50 L-21 61 '
                   'Q9 62 36 42 Q52 37 53 13Z',self.l,3.1)
            self.s('M-43 39 Q-23 51 -5 39 L-9 49 Q15 47 22 30',self.d,2.5,.6)
        if self.boss:
            self.s('M-57 24 Q-17 61 34 28',INK,11)
            self.s('M-57 24 Q-17 61 34 28',GOLD,7)
            self.gem(-16,47,11)
        self.part('head',-16,23)
        with self.at(-16,-8,-7+(self.v%4)*4):
            self.animal_ears(kind)
            if kind=='boar':
                self.plume(5,-42,44,5,51)
            self.p('M-61 7 Q-64 -52 -9 -59 C42 -64 62 -31 61 2 L66 9 L59 11 L61 19 '
                   'Q41 47 -8 44 Q-57 43 -62 18 L-57 14 -66 10Z',self.c,3.9)
            if kind in ('fox','deer'):
                self.p('M-58 0 Q-24 13 -11 -16 Q-3 17 55 -2 Q48 42 -9 42 Q-50 41 -58 0',IVORY,0)
            elif self.v % 3==0:
                self.p('M-46 17 Q-15 -9 0 3 Q24 1 45 18 Q27 45 -8 42 Q-34 41 -46 17',self.l,0)
            if kind in ('boar','cat') or self.v%2==0:
                self.p('M-32 -50 L-19 -27 -23 -51 -6 -23 5 -55 13 -31 22 -50 Q-7 -62 -32 -50',
                       self.d,0,opacity=.85)
                self.p('M53 -19 L34 -6 56 -9 39 3 57 1Z',self.d,0)
            else:
                for k in range(3):
                    self.e(14*k-22, -38+5*(k%2),5,9,self.l,0,angle=k*18-26)
            self.s('M-48 -24 Q-38 -41 -25 -43',IVORY,3.7,.78)
            if kind=='boar':
                self.face(-9,-1,1.12,'boar')
                self.e(-11,20,24,17,'#f09b79',3)
                for side in [-1,1]:
                    self.e(-10+side*10,21,4.5,7,PLUM,0)
                    with self.at(-10+side*26,20,side*19,side,1):
                        self.p('M-7 2 Q5 3 11 -22 Q16 15 -4 12Z',IVORY,2.7)
            else:
                self.face(-9,3,1.08,'fur')
            if kind=='cat':
                for side in [-1,1]:
                    with self.at(side*33-5,17,0,side,1):
                        self.s('M0 0 L35 -6 M2 5 L30 8',INK,2.1)
            if self.boss:
                if self.id=='rattan_matron':
                    for k in range(8):
                        self.e(39,(k-3)*4-27,10,5,'#eaae57',1.6,(-1)**k*30)
                    self.bloom(39,-22,14)
                elif self.id=='iron_dune_jackal':
                    self.p('M-52 -23 L-50 -48 -29 -63 0 -57 23 -64 50 -43 47 -14 8 -29 -9 -14 -27 -28Z','#617989',3)
                    self.gem(-6,-38,15,RUBY)
                else:
                    self.crown(-7,-49,.88)
            else:
                self.mark(-6,-49,1)
        if kind=='hare':
            self.part('limb',-35,42)
            self.paws(-35,49,.94)
            self.part('limb2',9,46)
            self.paws(9,53,.94)
            if self.boss:
                self.part('gem',-16,76)
                for k in range(3):
                    self.e(-16,78-8*k,18-k*3,7,(LEAF,IVORY,'#ff999b')[k],2)

    def wing(self,scale=1):
        sweep = 4 + self.v%4*7
        with self.at(0,0,sweep-12,scale):
            self.p('M-12 6 Q-10 -42 19 -52 Q55 -62 96 -86 Q90 -29 46 1 Q19 31 -12 6',self.d,3.4)
            for k in range(5):
                dx = 93-k*7
                dy = -79+k*24
                self.p(f'M-2 -11 Q{dx-39} {dy-5} {dx} {dy} Q{dx-17} {dy+52} 1 8Z',
                       (self.c,self.a,self.l)[k%3],2.6)
                self.s(f'M9 0 Q{dx-43} {dy+16} {dx-13} {dy+10}',IVORY,2.3,.67)
            self.p('M-10 13 Q-27 -32 23 -47 Q58 -57 63 -61 Q60 -42 48 -35 L57 -36 '
                   'Q56 -20 39 -14 L45 -11 Q41 7 25 3 Q21 19 -10 13',self.c,2.7)
            self.s('M0 -13 Q2 -34 32 -40',self.l,5)
            for k in range(4):
                self.e(4+11*k,-3-8*k,4.6,7,self.l,1.3,38)
            if self.boss:
                self.gem(22,-25,13,self.a,38)

    def bird(self):
        owl = self.kind=='owl'
        wide = self.boss or self.v%2==0
        spread = 1.04 if wide else .72
        if self.id=='reedlight_owl':
            self.part('gem',0,-27)
            self.sun(0,-27,80)
        if not owl:
            self.part('tail',6,26)
            with self.at(6,26,119):
                self.plume(0,0,-3,3,98 if self.boss else 78)
        if self.id=='typhoon_swallow':
            self.p('M15 2 Q95 60 146 55 L67 69 131 104 Q51 88 4 50',self.a,3)
        for side in [-1,1]:
            self.part('wing_far' if side<0 else 'wing_near',side*30,18)
            with self.at(side*30,18,-side*(8 if wide else -45),side,1):
                self.wing(spread if side==1 else spread*.89)
            self.part('leg_far' if side<0 else 'leg_near',24*side,60)
            self.paws(24*side,67,.9,'#ffb94d',True)
        self.part('base',0,21)
        self.e(0,21,53,56,self.c,3.5)
        self.e(-7,29,37,43,IVORY,1.8)
        for j in range(2):
            self.scale_rows(-20+7*j,44+j*13,3-j,14,self.a)
        if self.id=='ubin_bellbird':
            self.s('M-42 9 Q-9 65 32 10',PLUM,8)
            self.s('M-42 9 Q-9 65 32 10',GOLD,4)
            self.bell(-8,49,1.3)
            for side in [-1,1]:
                self.bell(side*33,33,.69)
        if self.id=='typhoon_swallow':
            for side in [-1,1]:
                with self.at(55*side,35,side*15,side,1):
                    self.p('M0 -5 L31 -31 L23 -12 L46 -17 L5 24 L14 1Z',GOLD,2.4)
        self.part('head',-7,4)
        with self.at(-7,-27,-6+self.v%5*3):
            if owl:
                self.p('M-62 -66 Q-36 -55 0 -56 Q36 -55 63 -70 L57 -23 Q80 12 40 36 Q10 51 -28 42 Q-79 29 -58 -21Z',self.c,4)
                for side in [-1,1]:
                    with self.at(28*side,0,0,side,1):
                        self.e(0,2,29,31,self.l,2)
                        self.e(1,3,22,25,IVORY,2)
                        self.eye(-1,4,17,1)
                        self.p('M-27 -18 Q-29 -43 28 -52 L13 -36 33 -41 Q17 -19 -27 -11',self.d,2.8)
                        self.s('M-14 -23 L16 -38',self.l,3.6)
                self.p('M-10 12 Q0 4 10 12 L0 30Z',GOLD,2.7)
                if self.id=='cloister_sentinel':
                    self.p('M-77 -61 Q-43 -53 0 -83 Q42 -54 77 -61 L52 -43 -50 -43Z','#c26b3a')
                    self.s('M-53 -53 L0 -72 52 -52',GOLD,3)
                    self.gem(0,-54,14)
                elif self.boss:
                    self.crown(0,-47)
                else:
                    self.mark(0,-46,.84)
            else:
                self.plume(9,-34,43+8*(self.v%4),3,59)
                self.e(0,0,53,48,self.c,3.6)
                self.p('M-47 1 Q-10 -36 21 0 L49 -7 Q45 37 4 45 Q-43 50 -47 1',self.l,0)
                self.s('M-39 -24 Q-26 -41 -8 -40',IVORY,4)
                self.face(-7,2,1,'beak')
                if self.boss:
                    self.crown(-8,-39,.88)
                else:
                    self.mark(-12,-36,.8)

    def bat(self):
        for side in [-1,1]:
            self.part('wing_far' if side<0 else 'wing_near',30*side,12)
            with self.at(30*side,6,side*(-18+10*(self.v%5)),side,1):
                self.p('M-12 6 Q15 -100 126 -68 Q90 -56 123 2 Q83 -24 89 39 Q50 10 51 62 Q20 35 -4 43Z',self.a,4)
                self.p('M-8 22 Q0 -100 127 -69 Q47 -66 36 -38 Q22 -17 13 24Z',self.c,3.7)
                for x,y in [(51,57),(88,34),(121,-3)]:
                    self.s(f'M37 -44 Q{x-30} -22 {x} {y}',self.d,6)
                    self.s(f'M37 -44 Q{x-27} -22 {x} {y}',self.l,2)
                self.horn(39,-43,33,28)
                for k in range(2+self.v%3):
                    self.dot(56+9*k,-26-k*3,4-k*.55)
        self.part('base',0,27)
        self.e(0,27,36,48,self.c,3.2)
        self.e(-3,43,24,25,self.l,2)
        for side in [-1,1]:
            self.paws(18*side,69,.69,self.d,True)
        self.part('head',0,20)
        for side in [-1,1]:
            with self.at(31*side,-42,side*22,side,1):
                self.p('M-16 16 Q-28 -28 17 -60 Q36 -22 14 18',self.c,3.9)
                self.p('M-6 10 Q-12 -18 13 -46 Q27 -10 1 10Z','#f78686',2.5)
        self.p('M-55 -10 Q-60 -57 -1 -62 Q61 -57 55 -10 L62 7 51 6 57 21 Q1 53 -57 21 L-51 6 -62 7Z',self.c,3.8)
        self.face(-4,-3,1.16,'fur')
        self.p('M-15 13 L-11 24 -6 14 M-1 14 L5 24 7 13',IVORY,2)
        if self.boss:
            self.crown(0,-53)
            self.part('gem',0,49)
            self.e(0,49,21,20,'#792962',3)
            self.plume(-3,31,7,4,18)
            self.bloom(1,50,11,IVORY,6)
        else:
            self.mark(0,-53)

    def bug(self):
        moth = self.kind=='moth'
        for side in [-1,1]:
            if moth:
                self.part('wing_far' if side<0 else 'wing_near',19*side,4)
            else:
                self.part('legs_far' if side<0 else 'legs_near',39*side,10)
            with self.at(19*side,-4,side*(-16+7*(self.v%5)),side,1):
                if moth:
                    self.p('M0 3 C143 -18 99 92 71 76 Q46 60 47 101 Q25 94 0 25Z',self.a,3.5)
                    self.p('M6 8 C84 -6 89 64 71 60 Q46 39 44 72 Q21 56 6 8',self.l,2)
                    self.p('M-5 26 Q-21 -82 102 -91 Q90 -75 105 -58 L94 -54 Q107 -31 92 -17 Q80 21 12 20Z',self.c,4)
                    for k in range(4):
                        self.blade(5,8,21+k*16,69+15*math.sin(k),25,[self.l,self.a,self.l,self.d][k],.18)
                    for k in range(5):
                        self.dot(81-k*k,-65+17*k,3.3)
                    for x,y,r in [(57,-38,20),(48,36,12)]:
                        self.e(x,y,r,r*.9,self.d,2)
                        self.e(x,y,r*.73,r*.58,self.a,1.9)
                        self.glint(x,y,r*.48)
                    if self.boss:
                        self.bloom(54,-43,26,'#f5a0ea')
                        self.bloom(43,39,14,'#ffc6dc')
                else:
                    for k in range(3):
                        with self.at(15,20*k,-28+26*k):
                            self.p('M0 0 Q65 -66 73 -4 Q50 -19 9 15Z',self.d,3.6)
                            self.p('M57 -20 Q97 -41 91 20 L83 10 72 18 Q76 0 57 -6Z',self.c,3)
                            self.s('M67 -27 Q80 -31 84 -13',self.l,3)
        self.part('base',0,15)
        if moth:
            self.e(0,18,20,57,self.d,3)
            for k in range(4):
                self.e(0,53-12*k,12+k*2,10,self.c,2.2)
            self.e(0,14,32,28,IVORY,3)
            self.p('M-36 2 L-24 12 -29 25 -14 22 0 34 14 22 29 25 24 12 36 2Z',self.l,2.8)
        else:
            self.e(0,12,69,67,self.d,4)
            for side in [-1,1]:
                with self.at(0,0,0,side,1):
                    self.p('M0 -15 Q58 -69 65 13 C66 58 32 80 6 74 Q-3 63 0 -15Z',self.c,3.6)
                    self.s('M9 0 Q4 36 14 62 M47 -12 Q63 20 43 43',self.l,3)
                    for k in range(2+self.v%3):
                        self.e(32,56-k*16,14,6,self.a,2,-24)
                    if self.boss:
                        for k in range(3):
                            self.scale_rows(15+k*2,13+k*19,3,13,GOLD)
        self.part('head',0,-6)
        for side in [-1,1]:
            with self.at(16*side,-48,side*(self.v%3*8),side,1):
                self.strand('M0 0 Q1 -36 35 -51',self.d,3)
                if moth:
                    self.blade(20,-43,49,37,17,self.a)
                else:
                    self.pearl(34,-51,8,self.a)
        self.e(0,-29,50,39,self.c if moth else self.d,3.7)
        self.face(-4,-27,.94)
        if self.boss and not moth:
            self.p('M-17 -46 Q1 -70 -25 -117 L0 -100 24 -119 Q4 -66 15 -46Z',GOLD,3.6)
            self.s('M0 -58L-3 -90',IVORY,3)
            self.gem(0,-52,11)
        elif self.boss:
            self.bloom(0,-61,23,'#ffe3f2',6)
        else:
            self.mark(0,-59,.86)

    def frog(self):
        v = self.v
        for side in [-1,1]:
            self.part('leg_far' if side<0 else 'leg_near',42*side,42)
            with self.at(42*side,42,side*(v*8-12),side,1):
                self.e(17,4,30,36,self.c,3.5,32)
                self.p('M6 17 Q25 18 44 32 L36 34 50 49 Q32 39 2 43 L10 35 -9 33Z',self.a)
                for x,y in [(44,32),(49,48),(6,43)]:
                    self.pearl(x,y,4.3,self.l)
                self.s('M0 10 Q0 -10 18 -18',self.l,5)
        self.part('base',0,25)
        self.e(0,25,55,54,self.c)
        self.e(-5,32,45,43,IVORY)
        if self.boss:
            self.plume(1,-45,4,6,64)
            self.e(-2,55,46,36,'#b95b2b',3.8)
            self.s('M-43 55 L-26 78 -12 62 0 83 19 63 23 78 40 54',GOLD,4)
            self.e(-2,45,46,20,'#e4a75c',3.6)
            self.e(-2,45,37,14,IVORY,1.8)
        for side in [-1,1]:
            self.part('limb' if side<0 else 'limb2',34*side,14)
            with self.at(34*side,7,side*9,side,1):
                self.p('M-6 2 Q26 8 5 51 Q7 62 -12 53 Q-5 25 -18 10',self.c)
                for k in range(3):
                    self.e(-15+k*11,48+(k%2)*5,6,12,self.l,2,-16+k*20)
        self.part('head',0,9)
        with self.at(0,-19,-4+v*2):
            self.p('M-64 -8 Q-68 -43 0 -43 Q63 -42 65 -4 Q77 34 1 43 Q-75 35 -64 -8',self.c,3.9)
            for side in [-1,1]:
                with self.at(35*side,-27,0,side,1):
                    self.e(1,0,25,28,self.c,3.7)
                    self.e(-1,-1,19,20,IVORY,2.4)
                    self.eye(-3,-2,15,1)
                    for j in range(v%3+1):
                        self.dot(8+j*5,30-j*3,3,self.a)
            self.p('M-48 17 Q-13 26 1 24 Q26 23 49 15 Q34 41 -3 41 Q-38 38 -48 17',self.l,0)
            self.s('M-49 13 Q-4 35 48 11 M-18 -31 Q-7 -39 7 -34',self.d,3.8)
            self.s('M-17 -25 Q-4 -30 5 -25',IVORY,3)
            self.dot(-9,4,2.2,INK)
            self.dot(7,4,2.2,INK)
            if self.id=='drainpipe_croaker':
                self.e(0,30,32,19,'#ffcb75',3)
                self.s('M-22 27 Q-4 13 12 18',IVORY,3.5)
            if self.boss:
                self.crown(-2,-42,.72)
            else:
                self.mark(-3,-38,.79)

    def crab(self):
        for side in [-1,1]:
            self.part('legs_far' if side<0 else 'legs_near',51*side,31)
            with self.at(s=side,sy=1):
                for k in range(3):
                    with self.at(46,15+12*k,10+12*k):
                        self.p('M0 4 Q34 -36 62 -19 Q68 -4 58 31 L45 -2 7 18Z',self.c)
                        self.s('M17 -3 Q32 -13 48 -15',IVORY,3)
                        self.e(52,-12,10,9,self.a,2.4)
        self.part('base',0,24)
        self.p('M-65 -7 L-52 -19 Q0 -58 52 -19 L65 -8 73 20 Q45 73 1 65 Q-53 70 -71 20Z',self.c,4)
        self.p('M-52 25 Q0 42 54 25 Q8 91 -52 25',self.l,1.9)
        for k in range(2):
            self.s(f'M-25 {39+k*9} Q0 {46+k*9} 25 {39+k*9}',self.d,2,.68)
        for side in [-1,1]:
            with self.at(25*side,-7,0,side,1):
                self.strand('M6 -21L4 -5',self.c,13)
                self.e(7,-28,20,21,self.l,3.4)
                self.eye(6,-29,15,1)
                self.e(17,10,8,4,'#ff8765',0)
        for side in [-1,1]:
            self.part('limb' if side<0 else 'limb2',48*side,14)
            with self.at(48*side,14,side*(-14+6*self.v),side,1):
                self.strand('M0 0 Q38 43 57 -26',self.c,15)
                self.e(33,9,14,15,self.a,3.1)
                large = self.id=='sampan_fiddler'
                size = (1.27 if side<0 else .64) if large else .85+.06*self.v
                with self.at(54,-28,-18,size):
                    self.p('M-17 5 Q-50 -41 -19 -74 L-10 -50 -1 -55 5 -27 Q12 -52 -4 -85 '
                           'Q59 -44 28 2 Q5 27 -17 5Z',self.c,4)
                    self.p('M-16 3 Q-32 -13 -9 -9 L10 -21 25 -13 Q18 16 -16 3',self.a,1.6,self.d)
                    self.s('M9 -62 Q27 -47 25 -29 M-24 -52 Q-30 -36 -22 -24',IVORY,4)
                    if self.id=='pearl_pincer':
                        self.pearl(-7,-61,18,'#ffebec')
                    elif self.id=='coral_outrigger':
                        self.strand('M15 -53 L33 -84 M26 -71 L27 -94 M27 -76 L49 -84','#fc8268',7)
                    elif self.id=='rivet_claw':
                        self.p('M-22 -2 Q5 -24 26 -9 L23 5 Q0 -4 -15 13Z','#7a8ca2',2)
                        for j in range(3):
                            self.pearl(-11+j*14,0-3*j,4,IVORY)
        self.part('head',0,-15)
        self.s('M-10 12 Q0 21 10 12',INK,3.5)
        if self.id=='pearl_pincer':
            for j in range(7):
                self.pearl(-39+j*13,23+9*math.sin(j*math.pi/6),5,'#ffe0f5')
            self.crown(0,-29,.76)
        elif self.boss:
            self.p('M-44 -55 Q0 -44 42 -55 Q31 -31 0 -30 Q-31 -31 -44 -55Z','#b46b46')
            self.s('M0 -46 L0 -105',PLUM,4)
            self.p('M-5 -108 Q-47 -85 -34 -61 L-4 -64Z',IVORY,2.6)
            self.p('M6 -97 L31 -61 6 -63Z',RUBY,2.4)
        else:
            self.mark(0,-34,.79)

    def tortoise(self):
        self.part('tail',56,21)
        self.blade(56,21,76,58,23,self.c)
        for x in [-32,58]:
            self.part('front_far' if x<0 else 'back_far',x,44)
            self.paws(x,56,1.3,self.d,True)
        self.part('base',20,7)
        self.e(20,7,71,62,self.d,4)
        self.p('M-50 9 Q-38 -60 15 -63 Q87 -63 96 13 Q32 47 -50 9',self.a,3.8)
        for k in range(3):
            with self.at(-20+40*k,-13, -19+18*k,1-(k%2)*.03,1+(k%2)*.17):
                self.p('M-20 -17 L0 -32 20 -16 20 10 0 23 -20 12Z',self.c,3)
                self.p('M-10 -10 L0 -22 11 -10 12 6 0 10 -11 6Z',self.l,2.1,self.d)
                self.s('M-13 -14L-2 -23',SHINE,2.8)
        self.p('M-54 9 Q23 42 99 9 Q104 24 85 29 Q26 50 -51 24Z',IVORY)
        self.part('front_near',27,43)
        self.paws(27,55,1.65,self.c,True)
        self.part('head',-31,8)
        with self.at(-57,8,-11+self.v*4):
            self.e(0,0,53,44,self.c,3.6)
            self.p('M-45 9 Q-16 22 39 6 Q19 57 -21 39 Q-44 28 -45 9',IVORY,0)
            self.face(-5,-3,.91)
            self.s('M-39 -21 Q-24 -36 -12 -34',IVORY,4)
            self.scale_rows(-14,-27,3,11,self.l)
        self.part('gem',20,-51)
        if self.id=='lotus_ferryman':
            self.p('M-49 -37 Q-8 -92 93 -52 Q102 -28 51 -34 L31 -47 L35 -31 Q-16 -19 -49 -37',LEAF)
            self.plume(18,-57,5,6,55)
            self.bloom(13,-65,24,'#ef76aa',7)
        elif self.boss:
            for j in range(3):
                with self.at(20,-55-j*19,0,1-j*.19,1):
                    self.p('M-30 -4 L-30 13 30 13 30 -4Z','#9d463f',2)
                    self.p('M-46 -9 Q-29 -2 0 -22 Q30 -2 46 -9 Q43 13 0 1 Q-41 11 -46 -9Z',GOLD)
                    self.gem(0,3,7,RUBY)
            self.pearl(20,-113,8)
        else:
            self.mark(23,-53,1.4)

    def fish(self):
        v = self.v
        angle = -14+v*5
        def fin(name, x, y):
            s, c = math.sin(math.radians(angle)), math.cos(math.radians(angle))
            self.part(name,x*c-y*s,x*s+y*c)
        fin('tail',42,3)
        with self.at(deg=angle):
            with self.at(42,3,-14+6*v):
                self.p('M-5 -9 Q48 -73 88 -57 L75 -44 86 -45 Q78 -11 54 -4 Q83 17 78 64 Q37 62 -5 10',self.a,4)
                for k in range(4):
                    self.blade(4,1,39+k*32,70,24,self.c,0)
        fin('arm_far',-12,-20)
        with self.at(deg=angle):
            self.plume(-12,-20,18,3+v%3,44+6*v)
        fin('limb2',8,24)
        with self.at(deg=angle):
            self.plume(8,24,138,3,49)
        fin('base',-12,0)
        with self.at(deg=angle):
            self.p('M-96 2 Q-66 -77 8 -46 Q49 -28 64 -3 C15 83 -73 62 -96 2',self.c,4)
            self.p('M-89 8 Q-40 44 51 3 Q-19 79 -89 8',self.l,0)
            for k in range(3):
                self.scale_rows(-19+6*k,-19+14*k,4-k%2,14,self.a if self.v%2==0 else self.l)
            self.s('M-32 -35 Q-12 -11 -41 29',self.d,3)
            self.eye(-59,-6,17+(4 if self.boss else 0))
            self.s('M-94 3 Q-79 9 -75 2',INK,3)
            self.s('M-75 -21 Q-55 -42 -37 -38',SHINE,3.7)
        fin('arm_near',-18,9)
        with self.at(deg=angle):
            self.plume(-18,9,123,3,38)
        fin('gem',-12,-27)
        with self.at(deg=angle):
            if self.boss:
                self.gem(11,-15,22,'#2555cf',23)
                self.crown(-39,-42,.9)
                self.glint(17,-30,12)
            else:
                self.mark(-25,-46,.87)

    def serpent(self):
        dragon = self.kind=='dragon'
        if dragon:
            if self.id=='zenith_long':
                self.part('gem',-6,-39)
                self.sun(-6,-39,88)
            self.part('wing_near',0,0)
            self.wing(.85)
            self.part('tail',62,47)
            self.plume(62,47,56,4,61)
        else:
            self.part('tail',29,36)
            self.blade(29,36,31+7*self.v,78,24,self.a,.19)
        self.part('base',5,52)
        self.e(5,52,80,40,self.d,3.9)
        self.strand('M-45 63 C-29 40 68 25 69 53 Q72 89 -56 65',self.c,32)
        self.s('M-62 69 Q-11 86 41 76',self.l,6)
        self.p('M-44 75 C7 29 -99 -22 -24 -52 C36 -73 61 51 20 73 Q-11 90 -44 75Z',self.c,4)
        self.p('M-32 74 C15 36 -75 -16 -33 -33 Q9 -18 14 46 Q17 70 -32 74',self.l,2.5)
        for k in range(3):
            self.s(f'M{-17+k*2} {15+k*15} q12 5 25 2',self.d,2.6)
        if dragon:
            self.part('limb2',45,36)
            self.paws(45,43,1.14,self.c,True)
            self.part('limb',-43,44)
            self.paws(-43,50,.92,self.c,True)
            self.part('crest',6,-28)
            self.plume(6,-28,31,5,67)
            for dx in [58,78,94]:
                if self.boss:
                    self.gem(dx,36-(dx-46),9+self.v%2,self.a,19)
        elif self.id=='cable_devourer':
            self.part('limb',57,64)
            self.strand('M57 64 Q122 41 91 15 Q63 -28 111 -50','#3a3859',14)
            self.p('M87 -57L96 -74 127 -51 111 -37Z',GOLD)
            self.s('M101 -70 L113 -89 M119 -57 L133 -72',INK,7)
        else:
            for k in range(3):
                with self.at(27+k*16,65-k*6,28-k*22):
                    self.p('M-6 -13 Q-4 -1 -6 11 L2 9 Q7 -5 0 -12Z',self.a,1.8,self.d)
        self.part('head',-18,-16)
        with self.at(-25,-36,self.v*4-9):
            if dragon:
                for side in [-1,1]:
                    self.horn(33*side,-31,54,side*36)
                    with self.at(40*side,-8,0,side,1):
                        self.plume(0,0,93,4,41)
            elif self.v%2 or self.boss:
                for side in [-1,1]:
                    with self.at(36*side,0,0,side,1):
                        self.p('M0 -32 Q49 -53 43 -2 Q40 27 5 51 L-21 31Z',self.d)
                        self.p('M8 -24 Q47 -37 30 0 L11 33Z',self.a,2.4)
                        self.gem(21,-6,9)
            self.p('M-57 -4 Q-53 -56 -4 -53 Q65 -57 62 -8 Q67 29 11 40 Q-66 51 -57 -4',self.c,3.9)
            self.p('M-54 9 Q-23 22 -4 15 Q14 30 50 11 Q-4 56 -45 26',self.l,0)
            self.face(-7,-4,1.1,'snout')
            if dragon:
                self.e(-14,13,24,15,self.l,2.8)
                self.dot(-24,9,3.2,PLUM)
                self.dot(-5,8,3,PLUM)
                self.p('M-28 19 L-24 30 -19 21 M-10 22 L-3 31 0 18',IVORY,1.8)
                self.strand('M-32 18 Q-68 49 -86 12 Q-91 -9 -75 -7',GOLD,3)
                self.strand('M5 20 C32 5 64 53 79 19',GOLD,3)
                if self.id=='censer_wyrm':
                    self.p('M-12 21 Q-28 41 -21 51 Q-14 61 -7 54 L-3 44 L4 55 Q22 45 5 29Z',IVORY,2)
                elif self.boss:
                    self.crown(0,-46)
            else:
                self.s('M-28 15 Q-7 22 14 15',INK,3)
                self.strand('M-10 19 Q-22 38 -48 38','#ff6577',4)
                self.s('M-44 38 L-57 34 M-44 38 L-56 45','#ff6577',4)
                if self.id=='casuarina_coil':
                    self.plume(0,-49,7,7,61)
            if self.boss:
                self.gem(-4,-35,14)
            else:
                self.mark(-4,-44,.9)
        if self.id=='censer_wyrm':
            self.part('gem',-4,77)
            self.p('M-39 53 L31 53 Q49 100 -5 96 Q-50 99 -39 53','#688985',3.5)
            self.e(-4,56,40,11,GOLD,2.8)
            self.gem(-4,77,11,RUBY)
            self.s('M-24 50 Q-35 31 -28 23 M12 52 Q0 39 17 26',IVORY,4)

    def lizard(self):
        self.part('tail',19,41)
        self.strand('M19 41 C114 99 166 -28 111 -43 Q76 -50 78 -13',self.c,25)
        self.part('base',35,17)
        self.e(35,17,56,41,self.c,3.7,18)
        self.p('M-5 18 Q41 51 84 35 Q66 68 7 53',self.l,2)
        for k in range(3+self.v):
            self.blade(10+k*11,-11+k*2,k*6,44-k*2,14,self.a)
        for name,x in [('front_far',-48),('back_near',39),('back_far',72),('front_near',-7)]:
            self.part(name,x,24+(x%5)*3)
            with self.at(x,38+(x%5)*3, -25 if x<0 else 13):
                self.strand('M0 -17 Q11 -15 0 11',self.c,12)
                for k in range(3):
                    self.e(-9+9*k,13+(k%2)*4,5.6,12,self.l,2,35*(k-1))
        self.part('head',-8,9)
        with self.at(-37,-14,-12+5*self.v):
            if self.boss:
                for k in range(6):
                    self.gem(34+k*4,-35+k*11,23,BRINE,33+18*k)
            self.p('M-67 5 Q-65 -39 -37 -38 Q-7 -66 36 -45 Q70 -32 54 9 Q46 40 -14 40 Q-65 40 -67 5',self.c,3.8)
            self.p('M-63 13 Q-26 25 46 14 Q0 61 -60 22Z',self.l,0)
            for side in [-1,1]:
                self.e(29*side-3,-12,21,23,self.a,2.3)
                self.eye(29*side-6,-12,15,side)
            self.s('M-49 13 Q-28 30 15 16',INK,3.2)
            self.dot(-13,7,2.8,PLUM)
            self.dot(-29,7,2.8,PLUM)
            if self.boss:
                self.gem(0,-35,13,BRINE)
                self.horn(22,-41,51,20)
            else:
                self.mark(0,-42)

    def golem(self):
        crane = self.id=='drydock_colossus'
        if crane:
            self.part('tail',43,-11)
            self.p('M28 4 L24 -119 L72 -100 L71 12Z','#d3872c',3)
            self.s('M33 -12 L61 -39 32 -68 61 -91 37 -109',INK,6)
            self.s('M-72 -83 L-72 -50',INK,4)
            self.p('M-85 -49 L-62 -49 -67 -37 -78 -37Z',GOLD,2)
            self.p('M-104 -86 L-90 -101 41 -120 112 -92 105 -84Z','#e6a334',3)
            self.s('M-84 -91 L-53 -104 -17 -93 7 -110 29 -96 45 -111 67 -96',INK,4)
            self.s('M-58 -90 L53 -95',GOLD,4)
        for side in [-1,1]:
            self.part('leg_far' if side<0 else 'leg_near',28*side,47)
            with self.at(28*side,63,side*6,side,1):
                self.p('M-21 0 L-9 -26 17 -28 32 -4 30 21 13 27 -25 19Z',self.d)
                self.p('M-19 -1 L-10 -14 13 -16 28 -2 25 15 -18 11Z',self.c,2)
                self.s('M-16 1 L23 5 M-8 6 L-8 13 M4 7 L3 14',self.d,3)
        self.part('base',0,14)
        self.p('M-57 -10 L-49 -33 52 -33 62 3 44 46 16 62 -32 56 -57 28Z',self.d,4)
        self.p('M-49 -2 L47 -8 33 33 -4 54 -38 32Z',self.c,3)
        self.gem(-3,30,15,self.a)
        for side in [-1,1]:
            self.part('limb' if side<0 else 'limb2',55*side,-10)
            with self.at(73*side,4,side*(self.v*10-21),side,1):
                self.p('M-32 -25 L1 -43 32 -17 19 14 -23 19Z',self.c,3.7)
                self.s('M-18 -23 L1 -35 24 -16',self.l,4)
                self.p('M-25 10 L19 6 32 26 25 59 3 67 -28 54 -33 21Z',self.d,4)
                self.p('M-24 15 L14 13 28 28 17 49 -23 41Z',self.c,2)
                self.s('M-14 20 L18 26 M-9 50 L-12 56 M3 54 L4 60 M15 55 L15 58',INK,3.7)
                self.s('M-28 -13 L-13 -17 -6 -9 7 -16 20 -7',self.a,3)
                if crane:
                    self.s('M-16 20 L-10 39 M-1 20 L4 40 M12 23 L17 42',GOLD,5)
                elif self.boss:
                    self.gem(0,-19,16,GOLD)
        self.part('head',-6,-6)
        with self.at(-6,-29,-5+self.v):
            self.p('M-53 -33 L-30 -56 16 -61 52 -36 60 -8 48 29 14 41 -42 32 -60 9Z',self.c,4)
            self.p('M-56 -8 L-45 -20 39 -23 53 -12 38 11 -38 16Z',self.d,2.5)
            for side in [-1,1]:
                with self.at(25*side-2,-3,0,side,1):
                    self.p('M-12 6 L-13 -4 13 -14 10 4 0 10Z',GOLD if self.boss else self.a,2)
                    self.glint(0,-1,5)
            self.s('M-18 21 L11 18 M-47 -30 L-28 -48 1 -51 M-28 -29 L-14 -33 -9 -23',self.l,3.8)
            if self.boss:
                if not crane:
                    for j in range(3):
                        self.blade(22*j-22,-45,30*j-25,58 if j==1 else 38,30,GOLD)
                self.gem(0,-34,14,GOLD)
            else:
                self.mark(-4,-46,1.18)

    def flower(self):
        self.part('base',-12,33)
        self.strand('M-5 67 Q-36 26 -2 -13','#6da43a',16)
        for side in [-1,1]:
            self.part('limb' if side<0 else 'limb2',0,64)
            with self.at(0,64,0,side,1):
                self.plume(0,0,85,3,84)
                self.blade(-1,1,69,65,40,LEAF)
                self.blade(0,1,99,54,32,'#39985e',-.18)
                if self.id=='dancing_ixora':
                    self.bloom(48,-18,16,RUBY,4)
        if self.id=='perfume_pitcher':
            self.p('M-33 0 Q-67 64 -19 83 Q48 97 31 -6Z',self.c,3.7)
            self.e(0,5,49,14,self.a)
        if self.id=='sundial_bloom':
            self.part('gem',0,-22)
            self.sun(0,-22,113)
        self.part('head',0,-5)
        with self.at(0,-24,-12+self.v*5):
            n = (7,6,4,8,9,10,12)[self.v%7]
            for i in range(n):
                with self.at(deg=360*i/n):
                    self.p('M0 3 Q-54 -66 -5 -92 L0 -85 6 -92 Q56 -66 0 3',self.c)
                    self.s('M0 -34 L-1 -74 M2 -64 L11 -72',self.l,3)
                    self.blade(0,-3,180/n,69,34,self.a,.04)
                    self.pearl(0,-68,3.7)
            self.e(0,0,49,45,GOLD,3.5)
            self.e(0,0,42,38,IVORY,1.9)
            self.face(0,-6,.97)
            if self.boss:
                self.crown(0,-34,.81)
                for x in [-1,1]:
                    self.gem(x*45,2,10)
            else:
                self.mark(0,-32,.65)

    def wisp(self):
        if self.boss:
            self.part('gem',0,-6)
            self.sun(0,-6,93)
        else:
            self.plume(8,6,-37+self.v*14,4,97)
        self.part('tail',-12,21)
        self.p('M-25 1 Q78 -19 108 11 Q70 9 64 31 Q49 57 20 49 Q12 68 58 74 Q-50 104 -58 13',self.c,3.7)
        self.s('M6 57 Q-6 38 23 39 Q52 42 60 21 M-13 68 Q-18 57 -16 47',self.l,4)
        self.part('base',0,2)
        self.p('M-72 -12 Q-60 -57 -11 -44 Q-32 -74 20 -102 Q6 -59 43 -61 '
               'Q72 -39 65 -2 Q65 47 17 55 Q-84 72 -72 -12',self.c,3.7)
        self.part('head',-7,1)
        self.e(-6,0,56,43,self.d,2.4)
        self.e(-7,1,49,36,self.c,2.1)
        self.face(-8,-2,1)
        if self.boss:
            if self.id=='midnight_mirror':
                self.e(-5,-2,61,64,'none',6,stroke=GOLD)
                self.s('M-53 -10 L-28 -36 M-48 -7 L-39 -15 M19 22L40 -1',IVORY,4)
                self.crown(-4,-58)
            else:
                self.p('M0 -111 L35 -60 -35 -60Z',BRINE,3.9)
                self.gem(0,-65,18,GOLD)
                for j in range(6):
                    with self.at(deg=j*60+30):
                        self.gem(0,-79,13,turn(self.c,j/6))
        else:
            self.mark(0,-38,1.2)
        for side in [-1,1]:
            self.part('limb' if side<0 else 'limb2',58*side,19)
            self.e(68*side,20,16,21,self.l,3,side*33)
            self.glint(66*side,17,9)
            self.pearl(71*side,-45+self.v*5,7,self.a)

    def mark(self,x,y,s=1):
        # Small botanical, weather and architectural details vary by name.
        def has(words):
            return any(word in self.id for word in words.split())
        with self.at(x,y,-7,s):
            if has('chinaberry peppercorn pepper_vine lychee coconut'):
                self.plume(0,-8,12,3,23)
                for dx,dy in [(-10,0),(8,0),(-1,-10)]:
                    self.pearl(dx,dy,9,RUBY if 'coconut' not in self.id else '#97674a')
            elif has('radish sweetroot'):
                self.plume(6,-21,20,3,21)
                self.p('M1 6 Q-17 -3 -7 -19 Q8 -29 14 -15 Q18 1 1 6',IVORY,2.2)
            elif has('dew seafoam foampath mist rainbarrel'):
                self.p('M-17 -6 Q-18 -12 0 -34 Q18 -11 17 -3 Q2 17 -17 -6','#42b9e9',2.5)
                self.glint(-6,-9,8)
                self.pearl(18,-16,6,BRINE)
            elif has('blueglass tilechip tessera brickclay gravel granite saltbolt mortar signal_box'):
                for k in range(3):
                    with self.at((k-1)*14,-3-(k%2)*11,15*(k-1)):
                        self.p('M-9 -7 L0 -14 9 -10 12 2 2 7 -9 3Z',self.a if k==1 else self.l,2.1)
                        self.s('M-6 -6L1 -9 6 -6',IVORY,2)
            elif has('reedpipe sugarcane sugar_palm pandan strawcap'):
                self.grain(-2,5,.73)
                self.blade(-2,6,-53,37,16,LEAF)
            elif has('belfry eaves nightferry'):
                self.bell(0,-7,.97)
            elif has('lychee ginger wild_torch kingcup rose_reef kaya perfume ghost_gardenia orchid'):
                self.blade(10,5,40,24,14,LEAF)
                self.bloom(0,-5,17,self.a,5+self.v%3)
            elif has('sampan sailcloth harbour kelong'):
                self.p('M-24 -10 L24 -10 11 3 -12 3Z',self.l,2.4)
                self.p('M-4 -12 L-13 -28 14 -17Z',self.a,2)
            elif has('dawn_mochi'):
                self.e(-9,-9,15,12,IVORY,2)
                self.e(10,-6,12,11,'#ffa6b5',2)
            elif has('pepper watercress fern pine vine moss reed straw ashpit'):
                self.plume(-4,3,0,4,38)
            elif has('kiln emberdust chimney tail_light'):
                self.p('M-13 3 Q-29 -16 -14 -25 L-11 -13 Q-1 -28 -2 -41 Q22 -16 10 4Z','#ff7543',2.8)
                self.blade(0,4,-12,20,19,GOLD)
            elif has('lantern'):
                self.e(0,-12,17,18,RUBY,2)
                self.e(0,-12,8,18,'#ff9845',1.6)
                self.e(0,-30,11,4,GOLD,2)
                self.e(0,4,11,5,GOLD,2)
            elif has('squall comet star aurora mirror'):
                self.gem(0,-12,13,BRINE)
                self.glint(-17,-19,10)
                self.glint(21,-7,6)
            elif has('sun lemon gilded brass'):
                self.sun(0,-8,24)
                self.pearl(0,-8,13,GOLD)
            elif self.v%5==0:
                self.blade(-5,0,21,38,26,self.a)
                self.pearl(-3,-2,6)
            elif self.v%5==1:
                self.plume(0,0,-29,3,33)
            elif self.v%5==2:
                self.horn(0,0,32,18,self.l)
            elif self.v%5==3:
                self.bloom(0,-4,16,self.a,6)
            else:
                self.gem(0,-7,11)
                for side in [-1,1]:
                    self.pearl(side*15,-2,5,self.l)

    def raster(self, commands):
        vector = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-220 -220 440 440" '
                  'width="1100" height="1100" stroke-linejoin="round" stroke-linecap="round">'
                  '<defs>' + ''.join(self.gradients.values()) + '</defs>' + ''.join(commands) + '</svg>')
        return Image.open(BytesIO(cairosvg.svg2png(bytestring=vector.encode()))).convert('RGBA')

    def rig(self, box, frame, offset, size):
        # Keep every layer on the still's canvas, even a single paw. Transform
        # its joint through the exact same crop, resize and bottom alignment.
        folder = ROOT/'assets'/'creatures'/'bosses'/'rig'
        piv = {}
        for i,(name,x,y,start) in enumerate(self.parts):
            end = self.parts[i+1][3] if i+1 < len(self.parts) else len(self.svg)
            layer = self.raster(self.svg[start:end]).crop(box)
            piv[name] = [round((o + ((v+220)*1100/440 - b)*f/w)/size, 5)
                         for v,b,f,w,o in zip((x,y), box, frame, layer.size, offset)]
            out = Image.new('RGBA',(size,size))
            out.paste(layer.resize(frame,Image.Resampling.LANCZOS),offset)
            out.save(folder/(self.id+'_'+name+'.webp'),lossless=True,method=4)
        return piv

    def render(self, rigs_only):
        if self.kind in ('cat','boar','hare','fox','deer'):
            self.mammal()
        elif self.kind in ('bird','owl'):
            self.bird()
        elif self.kind in ('beetle','moth'):
            self.bug()
        elif self.kind in ('snake','dragon'):
            self.serpent()
        else:
            getattr(self,self.kind)()
        sheet = self.raster(self.svg)
        box = sheet.getbbox()
        sprite = sheet.crop(box)
        size = 640 if self.boss else 512
        mass = sum(sprite.getchannel('A').histogram()[16:])**.5
        ratio = min(.95*size/max(sprite.size), .73*size/mass)
        frame = tuple(round(v*ratio) for v in sprite.size)
        offset = ((size-frame[0])//2,size-frame[1]-8)
        joints = self.rig(box,frame,offset,size) if self.boss else None
        if rigs_only:
            return joints
        out = Image.new('RGBA',(size,size))
        out.paste(sprite.resize(frame,Image.Resampling.LANCZOS),offset)
        folder = 'bosses' if self.boss else 'species'
        out.save(ROOT/'assets'/'creatures'/folder/(self.id+'.webp'),lossless=True,method=5)
        if self.boss:
            # Frame the face in drawing coordinates. Fitting the full silhouette
            # to the round health bar would shrink the eyes of winged bosses.
            x,y,r = {
                'bird': (-9,-30,75), 'owl': (-7,-33,79), 'frog': (0,-26,80),
                'crab': (0,-15,85), 'flower': (0,-26,73), 'wisp': (-4,-14,86),
                'tortoise': (-49,1,71), 'moth': (0,-27,75), 'beetle': (0,-29,78),
                'lizard': (-41,-21,79), 'snake': (-25,-40,83), 'dragon': (-25,-40,86),
                'golem': (-7,-35,80), 'fish': (-38,-16,77), 'bat': (-4,-9,80),
            }.get(self.kind, (-19,-18,83))
            crop = tuple(round((v+220)*sheet.width/440) for v in (x-r,y-r,x+r,y+r))
            face = sheet.crop(crop).resize((200,200),Image.Resampling.LANCZOS)
            face.save(ROOT/'assets'/'creatures'/'boss-portraits'/(self.id+'.webp'),lossless=True,method=5)
        return joints


if __name__=='__main__':
    rigs_only = '--rigs-only' in sys.argv
    pivots = []
    data = subprocess.check_output([
        'node','--input-type=module','-e',
        'import {MONSOON_BOSSES,MONSOON_MONSTERS} from "./src/data/monsoonHunts.js";'
        'console.log(JSON.stringify([MONSOON_MONSTERS,MONSOON_BOSSES]))'
    ],cwd=ROOT)
    for boss, roster in enumerate(json.loads(data)):
        if rigs_only and not boss:
            continue
        variants = {}
        for monster in roster:
            shape = monster['shape']
            k = variants.get(shape, 5 if boss else 0)
            painter = Paint(monster,bool(boss),k)
            joints = painter.render(rigs_only)
            if boss:
                pivots.append(f'  {painter.id}: {json.dumps(joints)},\n')
            variants[shape] = k + 1
    (ROOT/'src'/'render'/'monsoonRigs.js').write_text(
        '// Generated by tools/art/monsoon-hunts.py. Joint coordinates in back-to-front paint order.\n'
        'export const MONSOON_PIVOTS = {\n'+''.join(pivots)+'};\n')

