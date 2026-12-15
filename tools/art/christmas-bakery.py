"""Orchard Christmas confectionery and drinks, drawn in vector layers.
Run this script with CairoSVG and Pillow to publish the transparent icons.
"""
from contextlib import contextmanager
from math import sin, cos, radians
from pathlib import Path

from item_art import item_icon

MENU = """santa reindeer elf snowman gingerbread peppermint nutcracker holly
bauble sleigh robin snowflake pudding cracker poinsettia carousel penguin post
choir evergreen polar globe bells star""".split()
OUT = Path(__file__).resolve().parents[2]/'assets'/'icons'
N = '202345'
W = 'fffdf8'
R = 'db2445'
P = 'fc7a99'
G = '1e9664'
L = '9fd34d'
Y = 'ffc32f'
O = 'f48428'
C = 'ffdfa0'
B = '9d4829'
K = '592745'
A = '6edbee'
D = '3860ac'
V = '8057c4'
M = '62d3ac'


def tint(hexcode, amount):
    return ''.join(f'{round(int(hexcode[i:i+2],16)*amount):02x}' for i in (0,2,4))


class Bake:
    def __init__(self, name):
        self.name = name
        self.inks = {}
        self.lines = []

    def draw(self, geometry, fill, width, edge):
        if fill and fill not in self.inks:
            # Gloss, reflected light and a sharp band of shade on the far side.
            self.inks[fill] = (
                f'<linearGradient id="c{fill}" x1="18%" y1="0%" x2="70%" y2="94%">'
                f'<stop stop-color="#{fill}"/><stop offset=".53" stop-color="#{fill}"/>'
                f'<stop offset=".54" stop-color="#{tint(fill,.87)}"/>'
                f'<stop offset=".88" stop-color="#{tint(fill,.76)}"/>'
                f'<stop offset="1" stop-color="#{fill}"/></linearGradient>')
        paint = f'url(#c{fill})' if fill else 'none'
        self.lines.append(f'<{geometry} fill="{paint}" stroke="#{edge}" stroke-width="{width}"/>')

    def p(self,d,c,w=4,e=N):
        self.draw(f'path d="{d}"',c,w,e)

    def line(self,d,c=N,w=3):
        self.p(d,None,w,c)

    def o(self,x,y,r,h,c,w=3.7,e=N):
        self.draw(f'ellipse cx="{x}" cy="{y}" rx="{r}" ry="{h}"',c,w,e)

    def ball(self,x,y,r,c,w=2.8):
        self.o(x,y,r,r,c,w)
        self.o(x-.28*r,y-.34*r,r*.28,r*.23,W,0)

    @contextmanager
    def turn(self,x=0,y=0,a=0,s=1,flip=False):
        self.lines.append(f'<g transform="translate({x},{y}) rotate({a}) scale({-s if flip else s},{s})">')
        yield
        self.lines.append('</g>')

    def spark(self,x,y,r,c=Y):
        with self.turn(x,y,0,r/18):
            self.p('M0 -20 L6 -7 21 -6 10 4 13 19 0 12 -14 19 -11 4 -21 -6 -6 -7Z',c,3.1)
            self.line('M-9 -2 L-3 -3 0 -10',W,3.3)

    def bow(self,x,y,s=1,c=R,a=0):
        with self.turn(x,y,a,s):
            for f in [False,True]:
                with self.turn(flip=f):
                    self.p('M0 4 L11 37 19 26 30 32 16 5Z',c,3.4)
                    self.p('M-4 -3 Q41 -36 38 -7 L34 15 Q27 25 -4 5Z',c,4)
                    self.line('M11 0 L26 -5 M11 3 L22 7',K,3.1)
                    self.line('M19 -11 L28 -14',W,3.3)
            self.ball(0,0,11,Y)

    def cane(self,x,y,s=1,a=0,flip=False):
        with self.turn(x,y,a,s,flip):
            d='M0 58 V-28 C0 -68 48 -66 48 -30'
            self.line(d,N,23)
            self.line(d,W,15)
            self.line('M-6 49 L6 37 M-6 25 L6 13 M-6 1 L6 -11 M-6 -24 L9 -34 M4 -52 L20 -48 M30 -61 L35 -46 M54 -41 L42 -37',R,7)

    def antlers(self):
        for f in [False,True]:
            with self.turn(flip=f):
                d='M28 -28 Q30 -46 49 -54 Q69 -65 64 -89 M50 -55 L43 -80 M64 -69 L85 -77'
                self.line(d,N,18)
                self.line(d,B,10)
                self.line('M38 -48 L50 -55 M59 -64 L62 -70',C,3.2)

    def cap(self,x,y,s=1,c=R):
        with self.turn(x,y,-8,s):
            self.p('M-45 -2 Q-35 -83 19 -65 Q54 -56 58 -30 L33 -38 47 -2Z',c,4.5)
            self.line('M-29 -29 Q-21 -49 -6 -51',W,4.7)
            self.p('M-54 -6 Q-55 -19 -40 -17 Q-24 -26 -5 -19 Q23 -23 32 -16 Q52 -18 52 0 Q51 14 33 10 L-41 10 Q-58 11 -54 -6Z',W,4.4)
            self.ball(60,-32,15,W,4)

    def face(self,y):
        for i in [-1,1]:
            self.ball(22*i,y,6,N,1)
            self.o(31*i,y+11,8,4,P,0)
        self.line(f'M-10 {y+10} q10 13 20 0',N,3.4)

    def flake(self,x,y,s=1,c=W):
        with self.turn(x,y,0,s):
            for w,col in [(10,N),(5,c)]:
                for i in range(6):
                    with self.turn(a=i*60):
                        self.line('M0 0 L0 -39 M-11 -31 L0 -21 11 -31',col,w)
            self.ball(0,0,8,A)

    def greens(self,x,y,s=1,a=0):
        with self.turn(x,y,a,s):
            for f in [False,True]:
                with self.turn(flip=f):
                    self.p('M0 0 Q17 -8 12 -27 Q26 -21 41 -32 Q32 -18 44 -9 Q28 -11 25 3 Q16 -3 0 0',G,3.5)
                    self.line('M4 -2 L29 -20',L,3)
            for dx,dy in [(-11,1),(10,3),(2,-9)]:
                self.ball(dx,dy,10,R)

    def bells(self,x,y,k=1):
        with self.turn(x,y,0,k):
            for f in [False,True]:
                with self.turn(24 if not f else -24,0,-25 if not f else 25,1,f):
                    self.ball(0,31,10,O)
                    self.p('M-31 21 Q-20 7 -21 -11 C-21 -49 21 -47 22 -12 Q22 9 32 22Z',Y,4.5)
                    self.o(0,23,35,9,O,3.7)
                    self.line('M-11 -7 Q-9 -23 -1 -23',W,5)
                    self.line('M-20 6 L18 6',R,5)
            self.bow(0,-42,.97)

    def citrus(self,x,y,s=1,c=O):
        with self.turn(x,y,-12,s):
            self.ball(0,0,31,c,4.5)
            self.o(0,0,25,25,C,2)
            for i in range(7):
                with self.turn(a=i*360/7):
                    self.p('M0 -4 L-8 -18 Q-1 -24 8 -18Z',c,0)
                    self.line('M-2 -17 L-3 -13',W,2)

    def handle(self,c,flip=False):
        with self.turn(flip=flip):
            d='M37 -20 C98 -64 103 30 37 34'
            self.line(d,N,25)
            self.line(d,c,16)
            self.line('M63 -23 Q77 -27 80 -10',W,4.5)

    def lip(self,y,r,c,trim=W):
        self.o(0,y,r,17,trim,4.4)
        self.o(0,y+1,r-7,11,c,2.6)
        with self.turn(0,y):
            self.line('M-25 1 Q-20 -5 -10 -4 M18 5 L23 3',W,3)

    def straw(self,x,y,c,a=20):
        with self.turn(x,y,a):
            self.p('M-6 9 L-6 -50 6 -50 6 9Z',c,3.6)
            self.o(0,-50,6,3,N,2.2)
            self.line('M-4 -34 L4 -42 M-4 -15 L4 -23 M-4 4 L4 -4',W,4)

    def foam(self,y,c=W):
        with self.turn(0,y):
            self.p('M-48 5 Q-67 -10 -39 -20 Q-43 -35 -16 -36 Q-25 -50 11 -61 Q6 -47 25 -44 Q39 -39 30 -28 Q54 -22 44 -11 Q58 9 36 8 Q25 27 6 10 Q-17 28 -25 11 Q-40 14 -48 5',c,4)
            self.line('M-39 -10 Q-17 -20 10 -16 M-14 -29 Q0 -35 14 -32 M4 -1 Q25 -6 32 -4',C,4.4)

    def steam(self,y):
        for side in [-1,1]:
            with self.turn(side*13,y,0,1 if side>0 else .83):
                self.p('M0 0 C-28 -24 11 -24 -3 -48 C30 -29 -8 -17 7 -1Z',W,3)

    def saucer(self,c):
        self.p('M-77 48 Q-66 79 0 77 Q66 79 77 48Z',c,4.2)
        self.o(0,48,77,19,c,4)
        self.o(0,48,61,13,Y,2.8)

    def drink(self):
        n=self.name
        if n=='santa':
            self.handle(R)
            self.p('M-57 -31 L52 -31 46 51 Q-2 82 -51 53Z',R,4.8)
            self.p('M-55 6 Q-2 22 49 6 L47 30 Q-1 46 -54 31Z',N,3)
            self.p('M-19 8 H15 V40 H-19Z',Y,3.6)
            self.p('M-10 17 H6 V31 H-10Z',K,2)
            self.lip(-33,58,K)
            self.cane(26,-34,.75,18)
            for x,y,a in [(-28,-42,13),(-5,-47,-17),(11,-39,15)]:
                with self.turn(x,y,a):
                    self.p('M-11 8 V-9 Q-1 -15 11 -8 V8 Q0 14 -11 8',W,3)
                    self.o(0,-8,11,4,W,2)
            self.line('M-44 -15 L-44 -2 M-41 39 L-36 46',W,5)
        elif n=='reindeer':
            self.antlers()
            self.handle(B,True)
            self.p('M-49 -36 Q-74 34 -32 58 Q11 84 43 47 Q63 19 48 -36Z',B,4.4)
            self.lip(-36,52,K,C)
            self.o(0,31,29,22,C,3.2)
            self.face(0)
            self.ball(0,21,15,R,3.6)
        elif n=='elf':
            self.p('M-45 -41 H45 L33 72 Q2 86 -33 71Z',M,4.5)
            self.straw(26,-52,G,30)
            self.p('M-44 -17 L41 5 40 23 -42 1 M-39 23 L38 42 36 59 -37 40Z',G,2.6)
            self.foam(-40,L)
            self.spark(0,-74,14)
            self.bow(2,7,.81)
        elif n=='snowman':
            self.handle(A)
            self.p('M-40 -27 C-103 76 95 111 42 -27Z',W,4.7)
            self.o(0,-31,46,33,C,4)
            self.lip(-46,39,B,A)
            self.steam(-55)
            self.face(-16)
            self.p('M3 -9 L-31 -2 4 3Z',O,3)
            self.p('M-53 6 Q2 25 53 5 L51 29 32 32 39 59 17 56 13 35 Q-19 39 -53 26Z',R,4)
            self.line('M-37 14 L-40 25 M23 18 L25 27 M20 44 L33 42',Y,4)
        elif n=='gingerbread':
            self.handle(C)
            self.p('M-58 -36 H51 L38 58 Q-4 75 -43 58Z',C,4.6)
            self.p('M-52 -13 Q0 -3 47 -13 L40 45 Q-6 64 -46 43Z',B,3)
            self.lip(-36,57,C,B)
            self.line('M-21 -36 Q-5 -49 13 -35 Q-8 -26 -16 -36',W,4)
            self.o(-30,-60,27,24,B,4)
            self.line('M-43 -63 L-41 -63 M-22 -64 L-20 -64 M-42 -54 Q-31 -42 -19 -54',W,5)
            self.bow(-28,-39,.5,G)
            self.line('M-39 17 Q-29 -1 -18 16 T3 16 T24 16 L35 11',W,5)
            self.spark(0,35,11)
        elif n=='peppermint':
            self.handle(G)
            self.p('M-60 -30 Q-56 70 -2 65 Q48 63 57 -30Z',W,4.7)
            self.p('M-56 -7 L15 57 Q-6 68 -21 58 L-53 22Z M-19 -13 L41 27 33 43 -43 -10Z M28 -17 L54 1 49 14 5 -16Z',R,2.2)
            self.cane(-14,-35,.91,-22,True)
            self.lip(-31,60,K,G)
            self.foam(-33)
            for x,y in [(-24,-54),(-7,-73),(14,-46),(27,-66),(-7,-41)]:
                self.ball(x,y,5,R,1.6)
        elif n=='nutcracker':
            self.handle(N)
            self.p('M-47 -67 H47 V63 Q3 78 -47 63Z',R,4.6)
            self.p('M-47 -25 H47 V37 H-47Z',C,3.5)
            self.p('M-53 -63 H53 V-21 L-53 -15Z',D,4)
            self.lip(-64,54,K,Y)
            self.spark(0,-39,15)
            self.line('M-34 -8 L-15 -4 M17 -5 L34 -9',N,6)
            for x in [-23,23]:
                self.ball(x,3,5,N)
            self.p('M0 8 Q15 14 39 9 Q30 33 0 17 Q-26 35 -39 10 Q-19 16 0 8',N,3)
            self.p('M-15 23 H15 V49 H-15Z',W,3)
            self.line('M0 25 V46 M-13 36 H13',N,2.7)
        elif n=='holly':
            self.p('M-35 67 Q-3 50 -8 24 H8 Q3 56 35 67 Q0 79 -35 67',A,4)
            self.p('M-69 -43 Q-40 34 0 34 Q45 34 69 -43Z',P,4.5)
            self.p('M-51 -19 Q9 -5 51 -19 Q18 54 -19 20Z',R,2.8)
            self.lip(-42,69,R,A)
            self.citrus(-32,-41,.76)
            self.greens(34,-41,.96,21)
            self.line('M-35 -9 L-20 8',W,5)
        elif n=='bauble':
            self.o(0,59,38,12,V)
            self.ball(0,4,60,P,4.4)
            self.p('M-58 -8 Q0 10 58 -8 V20 Q0 36 -58 20Z',V,3)
            for i in range(-2,3):
                self.spark(23*i,10-i*i,9)
                self.ball(16*i,46-i*i*3,7,W)
            self.p('M-31 -40 V-69 H31 V-40 Q2 -31 -31 -40Z',Y,4)
            self.straw(10,-66,R,16)
            self.line('M-45 -22 L-40 -32',W,5)
        elif n=='sleigh':
            self.line('M-61 41 C-105 35 -90 72 -67 72 H70 M-33 44 L-40 70 M37 45 L45 70',N,13)
            self.line('M-61 41 C-105 35 -90 72 -67 72 H70 M-33 44 L-40 70 M37 45 L45 70',Y,6)
            self.p('M-61 -22 L58 -22 45 39 -48 43Z',O)
            self.lip(-25,59,B,C)
            self.steam(-29)
            self.p('M-84 -23 Q-31 22 39 -5 L71 -34 Q85 34 40 48 H-42 Q-81 33 -84 -23',R,4.6)
            self.line('M-68 -3 Q-18 31 60 3',Y,5)
            self.greens(4,21,.74)
        elif n=='robin':
            self.handle(B)
            self.p('M-48 -40 Q-96 66 12 56 Q84 54 41 -40Z',B,4.4)
            self.p('M-47 8 Q3 -25 42 11 Q43 56 0 56 Q-39 51 -47 8',R,3)
            self.p('M-10 -1 L9 -1 0 14Z',Y,3)
            self.ball(-23,-10,5,N)
            self.ball(23,-10,5,N)
            self.lip(-41,51,B,C)
            for x,y in [(-10,-37),(9,-42),(-38,44),(-56,37)]:
                self.o(x,y,11,8,R,2.8)
                self.line(f'M{x-5} {y-1} l4 -3',W,2.4)
        elif n=='snowflake':
            self.p('M-45 -59 H45 L36 63 Q-1 78 -36 63Z',A,4.4)
            self.p('M-39 -36 H39 L30 55 Q-3 67 -29 54Z',W,2.9)
            self.lip(-58,45,W,D)
            for x,y,a in [(-17,-61,21),(9,-71,-12),(16,-51,19)]:
                with self.turn(x,y,a):
                    self.p('M-11 -10 H11 V10 H-11Z',A,2.7)
                    self.line('M-6 3 V-5 H1',W,3)
            self.flake(0,11,.97,D)
        elif n=='pudding':
            self.saucer(R)
            self.p('M-60 -24 Q-40 72 31 41 L62 -24Z',C,4.5)
            self.lip(-25,62,Y,R)
            self.line('M13 -32 L49 -83 M28 -32 L67 -69',K,14)
            self.line('M13 -32 L49 -83 M28 -32 L67 -69',B,7)
            self.foam(-24)
            self.greens(-24,-26,.71,-17)
            self.line('M-32 21 Q7 34 41 10',R,5)
        elif n=='cracker':
            self.p('M-13 -77 H13 V-40 Q45 -26 41 0 V59 Q-2 76 -41 59 V0 Q-44 -28 -13 -40Z',L,4.6)
            self.p('M-21 -83 H21 V-66 H-21Z',R,3.5)
            self.p('M-42 5 L42 -13 V28 L-41 47Z',G,3.3)
            self.citrus(0,15,.86,L)
            self.line('M-14 -42 L-28 -26 M-28 -18 L-29 -12',W,5)
            for x,y in [(39,-46),(50,-68),(-46,-51)]:
                self.ball(x,y,7,Y)
        elif n=='poinsettia':
            self.saucer(G)
            self.handle(R)
            self.p('M-64 -29 H59 Q51 58 0 52 Q-50 54 -64 -29',W,4.5)
            self.lip(-29,63,R,Y)
            self.steam(-35)
            self.flower(0,14,.76)
        elif n=='carousel':
            self.p('M-48 -32 H48 L34 67 Q0 83 -34 67Z',C,4.4)
            self.straw(0,-60,P,0)
            self.p('M-59 -39 L0 -83 59 -39 Q48 -10 25 -26 Q4 -6 -20 -25 Q-49 -12 -59 -39',P,4.2)
            self.p('M-49 -34 L0 -80 -19 -27 Q-34 -13 -49 -34 M0 -80 L44 -32 Q34 -22 24 -26Z',W,2.4)
            self.spark(1,-82,13)
            for x in [-23,0,23]:
                self.line(f'M{x} -15 v48',Y,5)
                self.ball(x,49,9,K)
            self.bow(-2,4,.79,D)
        elif n=='penguin':
            self.p('M-54 -44 H54 L39 65 Q-3 80 -39 65Z',N,4.4)
            self.p('M0 -13 Q-50 -30 -41 16 Q-24 86 22 60 Q52 42 41 4 Q38 -29 0 -13',W,3.8)
            self.face(3)
            self.p('M-11 12 L0 23 12 12 1 6Z',O,3.1)
            self.lip(-42,55,K,A)
            self.ball(-17,-62,25,B,4)
            self.ball(18,-56,25,W,4)
            self.ball(0,-79,12,R)
        elif n=='post':
            self.p('M-45 -52 H46 V58 Q0 80 -45 59Z',R,4.6)
            self.p('M-56 -43 Q-54 -102 0 -100 Q52 -98 56 -43Z',R,4)
            self.line('M-39 -69 Q-31 -85 -15 -87',W,5)
            self.p('M-55 -49 H55 V-36 H-55Z',Y)
            self.p('M-33 -24 H33 V-12 H-33Z',K,3.2)
            self.p('M-30 -15 H29 V10 H-30Z',W,3.2)
            self.line('M-28 9 L0 -10 28 9',B,2.8)
            self.line('M12 21 Q-10 20 -15 42 M11 22 L12 42',G,5)
            self.ball(-15,40,11,P)
            self.ball(11,43,11,P)
            self.straw(24,-72,Y,38)
        elif n=='choir':
            self.handle(Y,True)
            self.p('M-49 -42 H48 Q72 14 37 54 L-31 62 Q-64 38 -49 -42',Y,4.5)
            self.lip(-44,51,O,W)
            self.citrus(26,-46,.97,Y)
            self.line('M-48 -3 L48 -14 M-49 11 L50 0 M-46 25 L49 14',W,3.2)
            self.line('M-19 28 V-11 L23 -23 V15',N,7)
            self.o(-28,29,13,9,N)
            self.o(14,15,13,9,N)
        elif n=='evergreen':
            self.p('M-57 -55 H57 L33 68 Q0 81 -33 68Z',G,4.6)
            self.p('M-48 -30 L48 -27 26 57 Q0 68 -26 57Z',M,3.4)
            self.lip(-56,57,L,A)
            self.straw(-18,-55,R,-21)
            self.citrus(30,-55,1,L)
            self.tree(0,19,.57)
            self.line('M-40 -25 L-35 -4',W,5.2)
        elif n=='polar':
            self.handle(D)
            self.p('M-57 -37 H54 V47 Q0 81 -57 49Z',D,4.6)
            self.p('M-57 -15 Q-38 7 -20 -9 Q0 13 17 -6 Q36 6 54 -12 V28 Q0 62 -56 28Z',A,2.7)
            self.lip(-37,57,C,W)
            self.ball(-30,-66,14,W)
            self.ball(30,-66,14,W)
            self.o(0,-50,39,32,W,3.6)
            self.ball(-17,-57,5,N)
            self.ball(17,-57,5,N)
            self.o(0,-39,16,10,C,2.6)
            self.ball(0,-45,6,N)
            self.flake(-1,19,.58)
        elif n=='globe':
            self.ball(0,-2,66,A,4.6)
            self.p('M-59 -23 Q-20 -5 58 -25 C82 75 -67 86 -59 -23',D,3.1)
            self.p('M-26 -61 V-80 H26 V-61Z',Y)
            self.straw(0,-70,D,34)
            self.lip(-19,57,V,A)
            self.flake(-16,11,.61)
            self.flake(24,22,.41)
            self.line('M-48 -33 Q-44 -46 -33 -49',W,6)
            self.p('M-43 44 H42 L55 70 H-56Z',V,4.4)
        elif n=='bells':
            self.handle(O)
            self.p('M-47 -34 Q-47 23 -68 50 Q-6 82 66 52 Q42 9 46 -34Z',O,4.5)
            self.lip(-37,47,B,Y)
            self.citrus(-25,-43,.91)
            self.bells(0,26,.76)
            self.line('M-56 49 L-42 54',W,5)
        elif n=='star':
            self.saucer(Y)
            self.p('M-42 -35 Q-78 10 -23 49 H23 Q78 9 42 -35Z',V,4.4)
            self.lip(-37,47,B,C)
            self.steam(-43)
            for i in range(8):
                with self.turn(0,9,i*45):
                    self.p('M0 3 Q-17 -14 0 -35 Q17 -14 0 3',O,3)
                    self.ball(0,-17,5,K)
            self.ball(0,8,8,Y)

    def flower(self,x,y,s):
        with self.turn(x,y,0,s):
            for i in range(8):
                with self.turn(a=i*45):
                    self.p('M0 0 Q-24 -14 0 -45 Q19 -13 0 0',R if i%2 else P,3)
                    self.line('M0 -5 V-25',W,2.3)
            self.ball(0,0,12,Y)

    def tree(self,x,y,s):
        with self.turn(x,y,0,s):
            self.p('M-13 29 H13 V57 H-13Z',B,4.3)
            self.p('M0 -59 L34 -14 H24 L49 14 H34 L62 42 H-62 L-35 11 H-47 L-23 -15 H-32Z',G,4.5)
            self.line('M-25 -15 Q0 -3 23 -15 M-35 11 Q-2 29 31 10',W,4)
            self.spark(0,-52,17)
            for x,y in [(0,-21),(-18,4),(22,3),(0,27),(-34,30),(33,29)]:
                self.ball(x,y,6,R if x else Y)

    def biscuit(self,x,y,k):
        with self.turn(x,y,0,k):
            self.ball(0,0,51,B,4.5)
            for i in range(12):
                with self.turn(a=i*30):
                    self.o(0,-40,15,16,C,2.7)
            self.o(0,0,38,38,Y,3.6)
            self.line('M-28 -8 Q-24 -22 -8 -28',W,4)

    def treat(self):
        n=self.name
        if n=='santa':
            self.biscuit(28,-16,.97)
            self.spark(28,-16,29,R)
            self.biscuit(-27,24,1)
            self.tree(-27,30,.53)
            self.cap(2,-51,.63)
        elif n=='reindeer':
            self.antlers()
            for f in [False,True]:
                with self.turn(flip=f):
                    self.p('M33 -9 Q47 -46 82 -32 Q75 -2 45 5',B)
            self.o(0,9,61,56,K,4.5)
            self.o(0,15,52,45,B,3.2)
            self.o(0,32,34,23,C,2.8)
            self.face(0)
            self.ball(0,23,17,R)
            self.bow(0,58,.67,G)
        elif n=='elf':
            self.p('M-57 2 H57 L37 69 Q0 79 -37 69Z',R,4.3)
            self.line('M-34 23 L-26 59 M-14 23 L-10 61 M11 24 L10 61 M33 23 L26 60',P,5)
            self.foam(7,M)
            self.cap(0,-25,.96,G)
            self.spark(2,35,17)
        elif n=='snowman':
            self.ball(0,31,51,W,4.6)
            for i in [30,52]:
                self.ball(0,i,6,K)
            self.ball(0,-30,42,W,4.4)
            self.face(-37)
            self.p('M6 -31 L-31 -21 5 -17Z',O,3.3)
            self.p('M-44 0 Q-7 15 40 -2 L45 14 33 19 43 44 24 49 16 21 -42 18Z',R)
            self.p('M-27 -64 L-32 -98 H27 L23 -64Z',N)
            self.o(-3,-66,44,9,G)
            for i in range(13):
                with self.turn(0,30,i*27):
                    self.line('M-3 41 L4 40',C,3)
        elif n=='gingerbread':
            self.p('M-22 -31 C-72 -103 69 -105 23 -31 C60 -62 94 -22 35 0 Q21 10 45 45 C63 72 23 91 7 53 L0 38 Q-36 103 -54 62 Q-56 52 -32 15 L-34 -1 C-96 -12 -67 -58 -22 -31',B,5)
            self.face(-59)
            self.bow(0,-23,.66,G)
            for y in [0,20]:
                self.ball(0,y,7,R)
            self.line('M-55 -33 L-46 -26 -50 -15 M49 -33 L43 -24 48 -14 M-41 39 L-35 50 -24 45 M22 45 L33 51 42 40',W,5)
        elif n=='peppermint':
            self.cane(0,10,1.25,-29,True)
            self.cane(0,10,1.25,29)
            self.greens(0,11,1.13)
            self.bow(0,29,1.06,G)
        elif n=='nutcracker':
            self.p('M-40 -74 H40 V-21 H34 L35 6 51 16 44 55 28 44 29 80 H-30 L-27 47 -47 59 -51 14 -33 3 -36 -22 -40 -22Z',B,4.6)
            self.p('M-35 -68 H35 V-29 H-35Z',R,3)
            self.spark(0,-47,16)
            self.p('M-29 -23 H29 V4 H-29Z',C,2.9)
            self.line('M-15 -15 H-11 M12 -15 H16 M-24 -2 Q-10 6 0 -4 Q9 6 23 -2',N,5)
            self.p('M-23 9 H25 V44 H-23Z',D,3)
            self.line('M-13 19 H15 M-13 31 H15 M0 48 V79',Y,5)
        elif n=='holly':
            self.o(0,0,72,70,B,4.5)
            for i in range(9):
                with self.turn(a=40*i):
                    self.greens(0,-49,.75,73)
            self.o(0,0,31,31,C,3)
            self.spark(0,0,23,R)
            self.bow(0,50,1.18)
        elif n=='bauble':
            # Lychee mousse on a biscuit disc. The sliced side shows the fruit centre.
            self.saucer(V)
            self.o(0,38,60,16,B,4.2)
            self.o(0,32,60,15,C,3.4)
            self.p('M-48 33 C-84 -10 -40 -73 7 -62 Q70 -53 53 30 Q11 56 -48 33Z',P,4.6)
            self.p('M-56 -9 Q-38 -24 -13 -17 V-3 Q-31 -10 -57 6Z',Y,3)
            self.flake(-32,10,.4)
            self.line('M-47 -31 Q-42 -40 -32 -43',W,6)
            self.p('M-11 39 C-28 -35 30 -70 51 -19 Q65 13 49 34 Q18 47 -11 39Z',W,3.8)
            self.o(18,6,21,25,P,3)
            self.o(21,6,12,16,C,2.7)
            self.line('M8 -1 Q12 -9 17 -10',W,4)
            self.p('M-23 -53 Q-49 -55 -48 -82 Q-16 -83 -12 -55Z',G,3.8)
            self.line('M-40 -74 L-23 -59',L,3)
            self.ball(-14,-61,19,R,3.7)
            self.ball(7,-59,15,W,3.2)
            self.line('M-24 -56 L-20 -53 M-13 -69 L-10 -65',P,3)
        elif n=='sleigh':
            with self.turn(0,4,-16):
                self.p('M-42 -48 H51 C103 -45 108 47 50 53 H-47Z',K,5)
                self.line('M-30 -25 Q23 -38 71 -26 M12 13 Q45 2 78 18 M-35 42 L69 35',B,7)
                self.o(-43,2,45,51,B,4.5)
                self.o(-43,2,37,42,C,3)
                self.line('M-42 5 C-16 -5 -52 -24 -61 0 Q-69 31 -38 31 C-5 28 -9 -25 -39 -32',K,9)
                self.p('M-37 -47 Q18 -54 58 -46 Q82 -39 77 -29 Q67 -31 56 -19 Q38 -13 29 -27 L4 -25Z',W,3.3)
                self.greens(28,-39,.94)
        elif n=='robin':
            self.p('M-78 3 H78 L55 51 Q0 81 -55 51Z',C,4.6)
            self.o(0,7,78,30,B,4)
            for i in range(8):
                self.o(0,4,66-i*3,19-i,K,2.2,B)
            self.p('M20 -9 L81 -40 69 -19 84 -11 26 8Z',B)
            self.o(-10,-24,48,43,B,4.3)
            self.o(-19,-12,33,28,R,3.2)
            self.ball(-34,-38,6,N)
            self.p('M-50 -34 L-76 -27 -50 -21Z',Y)
            self.o(19,-21,17,23,C,3)
            self.line('M-59 24 L-46 48 M-27 36 L-22 53 M5 36 L6 55 M38 34 L35 52',O,4.2)
        elif n=='snowflake':
            for w,c in [(44,N),(36,C),(25,Y)]:
                for i in range(6):
                    with self.turn(a=60*i):
                        self.line('M0 0 V-64 M-19 -47 L0 -34 19 -47',c,w)
            self.flake(0,0,1.57)
        elif n=='pudding':
            self.saucer(G)
            self.p('M-67 38 C-73 -98 74 -96 68 39 Q0 71 -67 38Z',K,4.7)
            for i in range(12):
                self.ball(50*sin(i*1.84),18+18*cos(i*2.6),5,B if i%3 else O,1.8)
            self.p('M-64 1 Q-56 -66 3 -64 Q52 -63 65 -7 Q65 17 48 4 Q30 -23 25 3 Q18 26 2 6 Q-3 -16 -20 -4 Q-44 17 -44 -2 Q-55 -12 -64 1',W,4)
            self.greens(0,-54,1.14)
        elif n=='cracker':
            # Split cracker foil, with a chocolate bonbon rising out of the folds.
            for f in [False,True]:
                with self.turn(flip=f):
                    self.p('M35 4 L91 -30 85 -7 98 2 88 14 94 38 38 24Z',G,4)
                    self.line('M57 12 L79 -6 M56 18 L79 23',L,4)
                    self.p('M29 15 L70 -14 63 29 31 43Z',Y,3.6)
            self.ball(0,-13,55,K,4.4)
            self.p('M-54 -25 Q-37 -85 24 -59 Q48 -49 54 -20 Q49 -3 41 -18 Q31 -30 23 -15 Q16 1 5 -14 Q-1 -27 -13 -10 Q-26 8 -32 -14 Q-39 -30 -51 -15Z',C,3.7)
            self.line('M-37 -37 Q-20 -49 5 -36 M-16 -48 Q1 -54 29 -38',W,5)
            self.greens(13,-56,.69,14)
            self.p('M-66 8 L-37 19 -17 4 4 23 26 6 40 21 67 9 48 56 Q0 79 -48 56Z',R,4.4)
            self.line('M-51 32 L-36 53 M-24 31 L-17 57 M26 29 L17 57 M50 32 L37 52',P,5)
            self.spark(0,44,17)
        elif n=='poinsettia':
            self.biscuit(0,0,1.42)
            self.flower(0,0,1.38)
            for i in range(5):
                self.ball(11*cos(i*1.257),11*sin(i*1.257),5,Y,1.6)
        elif n=='carousel':
            self.line('M-1 -87 V80',N,13)
            self.line('M-1 -87 V80',Y,7)
            self.ball(-1,-87,11,Y)
            self.o(0,80,51,10,R,3.7)
            self.p('M-82 -37 L-56 -64 -57 -82 -38 -72 Q-12 -78 -9 -24 L40 -18 Q77 -34 83 14 L59 7 Q57 40 77 44 L73 60 Q43 58 29 23 L-19 22 -45 55 -63 47 -47 12 Q-56 4 -43 -24 L-70 -17Z',C,4.6)
            self.p('M-41 -70 Q-16 -87 3 -47 L-12 -29 -28 -43Z',P,3.3)
            self.ball(-56,-46,6,N)
            self.p('M-15 -22 H31 Q22 25 -12 4Z',R,3.4)
            self.spark(5,-8,11)
        elif n=='penguin':
            self.o(0,13,69,56,N,4.4)
            self.o(0,12,69,39,W,4)
            self.o(0,-5,69,53,N,4)
            self.p('M0 -36 C54 -73 95 32 0 38 C-86 34 -60 -75 0 -36',W,3.7)
            self.face(-10)
            self.p('M-17 0 Q0 -10 18 0 L1 17Z',O,3.2)
            self.cap(0,-52,.65)
        elif n=='post':
            with self.turn(0,3,10):
                self.p('M-76 -47 H76 V54 H-76Z',B,4.4)
                self.p('M-70 -41 H70 V42 H-70Z',C)
                self.p('M-67 36 L-3 -10 67 36Z',W,3.2)
                self.p('M-70 -40 H70 L0 17Z',W,3.5)
                self.p('M0 32 C-57 -5 -6 -28 0 -6 C16 -34 51 -4 0 32',R,3.4)
                self.greens(53,-34,.58,27)
        elif n=='choir':
            self.p('M-72 -33 L0 -66 70 -33 V48 L1 74 -72 44Z',B,4.4)
            self.p('M-71 4 L0 31 69 5 V26 L0 54 -71 26Z',W,3.8)
            self.p('M-72 -33 L0 -66 70 -33 0 0Z',C,4.5)
            self.line('M0 0 V71',K,3.8)
            self.line('M-24 -29 V-76 L26 -89 V-46',N,10)
            self.o(-34,-30,15,10,K)
            self.o(16,-45,15,10,K)
            self.bow(32,5,.79)
        elif n=='evergreen':
            self.o(0,62,71,20,C,4)
            self.o(0,50,71,20,G,4)
            self.tree(0,-10,1.15)
            self.bow(33,47,.75)
        elif n=='polar':
            for x in [-44,44]:
                self.ball(x,-33,24,C,4)
                self.o(x,-33,14,14,P,3)
            self.o(0,2,69,58,W,4.6)
            self.o(0,19,31,25,C,3.1)
            self.face(-4)
            self.ball(0,12,12,K)
            self.line('M0 21 L0 27 M-12 30 Q-5 36 0 26 Q4 37 13 30',N,3.4)
            self.bow(0,51,.94,D)
        elif n=='globe':
            self.saucer(R)
            self.p('M-62 35 C-75 -86 73 -86 63 35 Q41 63 0 54 Q-42 63 -62 35Z',A,4.4)
            self.p('M-62 18 Q-39 31 -19 21 Q1 33 22 20 Q47 30 63 18 V35 Q37 67 0 54 Q-43 65 -62 35Z',W,3.3)
            self.line('M-44 -17 Q-51 6 -42 33 M43 -16 Q54 9 43 32',D,3.6)
            self.line('M-36 -29 Q-29 -38 -22 -39 M-36 -14 L-38 -1',W,5.2)
            self.tree(0,-3,.54)
            for x,y in [(-36,14),(-18,-27),(27,-17),(37,2),(11,-36)]:
                self.ball(x,y,4,W,1)
            self.p('M-29 -48 Q-37 -58 -20 -62 Q-26 -71 -6 -71 L5 -83 Q24 -78 19 -64 Q43 -60 29 -48 Q1 -36 -29 -48Z',W,3.6)
            self.line('M-20 -62 Q-6 -58 18 -64',C,4)
            self.ball(23,-63,13,R,3.5)
        elif n=='bells':
            self.bells(0,12,1.31)
            for x in [20,-20]:
                self.ball(x,47,9,B,3)
            self.greens(0,-43,.7)
        elif n=='star':
            with self.turn(0,0,-11):
                self.spark(0,5,73,O)
                self.spark(0,-2,70,C)
                self.ball(0,2,36,O,3.5)
                for i in range(4):
                    with self.turn(a=45+i*90):
                        self.line('M-24 -13 H24',B,10)
                        self.line('M-24 -13 H24',Y,6)
                self.greens(32,-27,.65,18)

    def publish(self,kind):
        getattr(self,kind)()
        doc = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -150 300 300" '
               'width="900" height="900" stroke-linecap="round" stroke-linejoin="round">'
               '<defs>'+''.join(self.inks.values())+'</defs>'+''.join(self.lines)+'</svg>')
        item_icon(doc).save(OUT / f'item-christmas_{self.name}_{kind}.webp', lossless=True, method=5)


if __name__ == '__main__':
    for theme in MENU:
        Bake(theme).publish('drink')
        Bake(theme).publish('treat')
