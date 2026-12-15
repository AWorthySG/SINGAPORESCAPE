"""Bake the Orchard Night Parade's eight edible creatures.

Run python3 tools/art/parade-sweets.py with CairoSVG and Pillow installed.
Use the same paints, grounding and silhouette sizing as the Monsoon bestiary.
"""
from pathlib import Path
from runpy import run_path

paint = run_path(str(Path(__file__).with_name('monsoon-hunts.py')))
INK, GOLD, SHINE, IVORY = (paint[k] for k in ('INK', 'GOLD', 'SHINE', 'IVORY'))
RED = '#db2346'
PINK = '#fc8197'
GREEN = '#169b65'
TURQ = '#25cfbe'
BERRY = '#981c45'
CARAMEL = '#e69039'
TOAST = '#974024'
PLUM = '#4d1c32'
ICE = '#bdeafb'
MILK = '#fffbef'
SIDES = (-1, 1)


class Sweets(paint['Paint']):
    def __init__(self, kind, base, iris):
        super().__init__(dict(id='parade_' + kind, name=kind, shape=kind, color=base), False, 0)
        self.a = iris

    def star(self, x, y, r, colour=GOLD, angle=0):
        with self.at(x, y, angle, r / 20):
            self.p('M0 -21 L6 -8 21 -6 10 5 13 20 0 13 -14 20 -11 5 -21 -6 -6 -8Z', colour, 3)
            self.s('M-11 -4 L-4 -5 -1 -12', SHINE, 2.7)
            self.p('M12 13 L2 8 8 5Z', TOAST, 0, opacity=.44)

    def holly(self, x, y, angle=0, scale=1):
        with self.at(x, y, angle, scale):
            for side in SIDES:
                with self.at(deg=side*53, s=side, sy=1):
                    self.p('M0 2 Q-3 -9 -14 -11 Q-6 -14 -11 -25 Q-2 -24 0 -36 '
                           'Q5 -24 13 -24 Q8 -17 15 -10 Q6 -10 0 2Z', GREEN, 2.5)
                    self.s('M0 -3 Q3 -15 0 -27', '#ddf77d', 2)
            for dx, dy in [(-7, 0), (7, 1), (1, -8)]:
                self.pearl(dx, dy, 7, RED)

    def flake(self, x, y, r):
        with self.at(x, y, 0, r/16):
            for k in range(6):
                with self.at(deg=k*60):
                    self.s('M0 0 V-16 M-4 -12 L0 -8 4 -12', SHINE, 2.5)
            self.dot(0, 0, 4, GOLD)

    def blush(self, x, y, r=1):
        with self.at(x, y, 0, r):
            self.e(0, 0, 12, 6, PINK, 0)
            self.s('M-4 -1 l-2 2 M2 -1 l-2 2', IVORY, 1.4, .88)

    def crumb(self):
        # The sugar mouse curls its tail around a stolen iced biscuit.
        self.strand('M-25 76 C-107 113 -124 25 -88 17 C-55 11 -65 56 -84 43', CARAMEL, 10)
        self.s('M-99 81 Q-90 80 -91 72 M-106 67 Q-97 67 -97 60 M-106 51 Q-102 55 -97 51', MILK, 4)
        self.e(-9, 48, 56, 57, self.c, 4.4)
        self.e(-13, 49, 41, 45, IVORY, 2, stroke=TOAST)
        self.paws(-41, 92, 1.6, CARAMEL)
        self.paws(29, 92, 1.43, CARAMEL)
        for x, y, r in ((-59, -57, 43), (59, -59, 39)):
            self.e(x, y, r, r, self.c, 4.4)
            self.e(x, y, r*.78, r*.78, '#f37e73', 3, stroke=TOAST)
            with self.at(x, y, -12, r/40):
                self.s('M-20 15 C-46 -15 -2 -46 19 -18 C36 5 2 22 -6 4 Q-11 -8 2 -9', MILK, 6)
                self.glint(-14, -22, 7)
        self.p('M-69 -21 C-71 -89 48 -98 68 -36 Q74 -13 82 -4 Q98 19 57 32 '
               'Q4 51 -50 37 Q-91 27 -76 1Z', self.c, 4.6)
        self.p('M-58 -49 C-28 -93 41 -84 62 -47 Q47 -27 36 -45 Q28 -50 20 -37 '
               'Q4 -19 -9 -44 Q-15 -50 -26 -39 Q-39 -26 -58 -49Z', MILK, 2.6, TOAST)
        for x, y, a, c in ((-32,-54,35,TURQ),(-8,-63,-25,RED),(13,-50,52,GREEN),(34,-58,-50,RED)):
            self.e(x,y,2,6,c,0,a)
        self.holly(-49, -57, -30, .85)
        self.p('M-19 17 Q-19 2 3 5 Q17 -2 32 7 Q50 20 27 31 Q5 41 -14 29Z', IVORY, 0)
        for side in SIDES:
            self.eye(8+side*33, -8, 13, side)
            self.blush(8+side*49, 10)
            with self.at(8+side*55, 15, s=side, sy=1):
                self.s('M1 0 Q24 -10 34 -8 M1 5 Q24 3 30 10', INK, 2.6)
        self.p('M4 24 H21 V36 Q13 39 5 36Z', MILK, 2.2)
        self.s('M13 27 V35 M-7 21 Q3 29 12 19 Q19 28 30 19', INK, 2.8)
        self.p('M1 12 C-3 3 26 0 24 12 Q13 29 1 12Z', RED, 2.8)
        self.dot(8, 9, 3)
        self.star(4, 65, 28, '#f2ae40', 15)
        self.star(4, 65, 18, GOLD, 15)
        self.pearl(4, 65, 7, RED)
        for side in SIDES:
            with self.at(4+side*32, 60, side*26):
                self.e(0,0,14,18,self.c,3.3)
                self.s('M-6 0 Q-4 -6 -7 -9 M1 -1 Q3 -7 1 -12', TOAST, 2.5)

    def puff(self):
        # A little ball of snow in a floppy knitted nightcap.
        for side in SIDES:
            with self.at(32*side, 89, 14*side, side, 1):
                self.p('M-15 -9 Q9 -27 22 -12 C46 -8 36 9 24 6 Q20 17 8 10 '
                       'Q-14 19 -15 -9Z', '#ffac2e', 4)
                self.s('M24 6 L19 1 M8 10 V4', TOAST, 2.2)
        self.p('M-72 47 Q-96 37 -85 11 Q-100 3 -113 -21 Q-109 20 -75 17Z', ICE)
        self.p('M-60 12 Q-75 -3 -83 -35 Q-98 -25 -90 2 Q-118 -13 -112 6 Q-110 27 -91 30 '
               'Q-100 46 -75 54 L-55 41Z', self.c, 4)
        self.p('M58 4 Q95 11 105 49 Q92 52 87 48 Q89 64 71 64 L46 48Z', ICE, 4)
        self.p('M-70 10 C-81 -54 67 -78 76 3 Q91 23 81 37 Q92 62 66 69 '
               'Q65 88 41 86 Q30 101 7 92 Q-12 105 -29 91 Q-59 97 -65 74 '
               'Q-93 68 -78 46 Q-89 21 -70 10Z', self.c, 4.3)
        self.e(-1, 45, 52, 39, SHINE, 0)
        self.s('M-20 64 q5 8 10 0 M-8 71 q6 9 12 0 M7 64 q6 8 10 0', '#7ac8da', 2.8)
        self.p('M-48 43 Q-73 59 -94 76 L-80 83 -82 96 Q-53 93 -29 57Z', GREEN, 3.6)
        self.s('M-77 64 L-60 87 M-83 70 L-70 90', GOLD, 4)
        self.p('M-75 28 Q-6 54 77 25 L71 48 Q16 79 -68 52Z', GREEN, 3.8)
        self.s('M-61 46 Q4 67 64 45', '#9bf68b', 3)
        self.pearl(-40, 54, 13)
        self.s('M-50 57 L-28 52', PLUM, 3)
        self.dot(-39, 55, 4, PLUM)
        self.p('M-67 -14 C-85 -67 -33 -111 17 -112 Q74 -116 100 -66 '
               'L94 -47 Q68 -57 63 -18Z', RED, 4.6)
        self.p('M64 -85 Q60 -65 78 -48 L36 -48Z', BERRY, 0)
        self.s('M-56 -61 Q-19 -111 31 -99', '#ffc0aa', 5.5)
        self.s('M-66 -37 Q-5 -89 81 -72', GOLD, 4)
        self.flake(1,-82,13)
        self.flake(38,-89,8)
        with self.at(93,-47,18):
            self.p('M-22 2 Q-30 -10 -17 -16 Q-15 -28 -3 -22 Q10 -31 18 -14 '
                   'Q32 -7 22 6 Q26 21 9 21 Q-5 32 -15 18 Q-28 15 -22 2Z', MILK, 3.5)
        self.p('M-76 -32 Q-68 -54 -51 -50 Q-41 -66 -20 -61 Q0 -77 17 -62 '
               'Q37 -71 53 -59 Q75 -60 77 -42 Q88 -26 70 -21 Q54 -12 41 -23 '
               'Q22 -9 8 -21 Q-9 -7 -25 -17 Q-41 -4 -52 -14 Q-77 3 -76 -32Z', MILK, 4)
        for side in SIDES:
            self.eye(6+side*33, 4, 13, side)
            self.blush(5+side*51, 21, 1.06)
        self.p('M-9 17 Q6 9 26 15 Q10 47 -9 17Z', '#fe8733', 3)
        self.p('M-9 17 Q6 -2 26 15 L8 22Z', GOLD, 2.6)
        self.glint(-48,-33,7)


    def mint(self):
        # A pinwheel of boiled sugar with a coiled ridge on the shell.
        self.p('M-130 58 Q-84 32 -10 43 L59 30 Q116 38 108 63 Q106 88 50 90 '
               'L-84 87 Q-117 85 -130 58Z', self.c, 5)
        self.s('M-115 65 Q-93 86 -73 72 Q-48 88 -26 72 Q1 89 19 74 Q58 96 97 65', IVORY, 6)
        with self.at(-44, -11, -13):
            self.e(0,0,80,80,MILK,5)
            for i in range(8):
                with self.at(deg=i*45):
                    self.p('M0 0 Q-30 -38 -9 -77 Q5 -79 20 -75 Q-19 -52 0 0Z', RED, 2, BERRY)
                    self.s('M-4 -67 Q-13 -51 -8 -39', '#ffb6a9', 3)
            self.s('M46 55 C-22 87 -78 27 -48 -27 C-20 -75 54 -46 39 5 C29 36 -20 34 -19 4 Q-16 -17 4 -7',
                   PLUM, 6, .88)
            self.s('M-65 -30 Q-54 -58 -26 -65', SHINE, 6)
            self.pearl(2,-3,12,TURQ)
            self.glint(-52, -48, 13)
        self.p('M21 54 Q40 29 34 2 C25 -47 106 -53 119 2 Q131 35 96 43 '
               'Q83 49 94 68 Q44 81 21 54Z', self.c, 4)
        for x, y, d in ((43,-54,-15),(107,-56,17)):
            self.strand(f'M{x} {y+5} L{x-d} -9',self.c,12)
            self.e(x,y,24,25,self.c,4)
            self.e(x,y,18,20,IVORY,2)
            self.eye(x+3,y,14,-1 if d<0 else 1)
        self.p('M64 7 Q80 17 95 4 C92 33 69 35 64 7Z', PLUM, 3)
        self.e(80, 20, 9,4,PINK,0)
        self.blush(50,10,.82)
        self.blush(107,6,.82)
        self.s('M69 -13 L60 -17 M89 -13 L97 -18', INK, 3)
        self.p('M25 22 Q59 48 104 31 L98 51 Q57 66 24 42Z', RED, 3.5)
        self.s('M30 33 Q65 58 97 42', MILK, 3.2)
        self.holly(39, 47, -30, .79)

    def cocoa(self):
        # Handle, splash and rim are behind the little otter.
        self.strand('M58 10 C117 -39 140 47 68 64', RED, 22)
        self.s('M90 1 Q115 8 98 34', GOLD, 4)
        self.e(0,91,56,13,GOLD,4)
        self.p('M-89 -3 L89 -3 Q86 95 5 95 Q-83 96 -89 -3Z', RED, 4.8)
        self.s('M-82 34 Q-19 61 82 34 M-61 71 Q0 92 62 70', GOLD, 4)
        self.s('M-70 18 Q-72 37 -58 51', '#ff9da5', 5)
        for x, y, r in ((0,62,14),(-36,58,10),(36,58,10)):
            self.flake(x,y,r)
        self.e(0,0,92,23,IVORY,4.4)
        self.e(0,1,83,16,'#7d3125',2.5)
        self.p('M-73 5 Q-73 -14 -96 -26 C-100 -38 -81 -46 -70 -31 '
               'Q-53 -10 -44 -20 L19 8 Q-55 24 -73 5Z', '#934a30', 3)
        self.e(-103,-48,6,9,'#a4442c',2.5,-29)
        self.e(5,-14,46,30,self.c,3)
        self.e(5,-14,32,27,IVORY,2)
        self.p('M30 -28 Q58 -48 70 -78 Q83 -90 90 -72 Q100 -40 47 -2Z',self.c,4)
        self.s('M76 -78 L77 -68 M84 -76 L83 -67',PLUM,2.4)
        with self.at(-7,-57,9):
            for side in SIDES:
                self.e(46*side,-32,19,19,self.c,4)
                self.e(46*side,-32,11,11,PINK,2.5)
            self.p('M-61 -1 Q-61 -53 0 -57 Q56 -55 60 -9 Q70 31 16 41 '
                   'C-14 47 -70 31 -61 -1Z',self.c,4.4)
            self.p('M-54 6 Q-36 18 -10 3 Q4 -6 23 4 Q41 13 56 5 Q46 38 7 37 '
                   'Q-41 37 -54 6Z',IVORY,0)
            self.eye(-20,-8,12,-1)
            self.s('M37 -18 Q24 -13 24 -7 Q32 -6 39 -1',INK,5)
            self.e(6,6,10,7,PLUM,2.6)
            self.dot(2,4,2.3)
            self.p('M-7 17 Q2 19 6 13 Q12 19 21 14 Q8 43 -7 17Z',PLUM,2)
            self.e(8,23,6,2.8,PINK,0)
            for s in SIDES:
                self.blush(s*44, 6,.8)
                with self.at(s*37,17,s=s,sy=1):
                    self.s('M-2 0 L30 -6 M-7 4 L18 8',INK,2.6)
            self.holly(-19,-47,-18,.94)
        self.paws(-37,13,1.36,self.c)
        for x,y,r in ((36,7,18),(63,3,-9),(-69,-3,-19)):
            with self.at(x,y,r):
                self.p('M-12 -9 V8 Q0 16 12 8 V-9Z',MILK,2.7)
                self.e(0,-9,12,5,IVORY,2.3)
        self.glint(-66,35,8)

    def waffle(self):
        # Diamond waffle pockets are clipped to the scallops of each wing.
        for side in SIDES:
            with self.at(s=side,sy=1):
                wing = ('M31 -28 Q86 -106 163 -79 Q134 -53 151 -10 Q121 -18 115 24 '
                        'Q79 9 75 53 L38 22Z')
                key = 'wing' + str(side)
                self.gradients[key] = f'<clipPath id="{key}"><path d="{wing}"/></clipPath>'
                self.p(wing,CARAMEL,5.5)
                self.svg.append(f'<g clip-path="url(#{key})">')
                for col, width, y in ((TOAST,6,0),(GOLD,3,-2)):
                    for i in range(-7,9):
                        u=i*23
                        self.s(f'M{u} {y-100} l170 170 M{u} {y+70} l170 -170',col,width)
                self.svg.append('</g>')
                self.p(wing,'none',5)
                self.p('M27 -31 Q93 -103 163 -79 Q102 -73 45 -4Z',self.c,4)
                self.p('M38 -9 Q72 -35 113 -49 Q83 -18 75 53 Q65 25 67 4Z',self.c,4)
                self.horn(89,-67,29,30)
                self.e(24,77,14,19,self.c,4,side*20)
        self.e(0,42,54,47,self.c,5)
        self.e(0,48,36,35,IVORY,3)
        self.star(0,59,17,CARAMEL)
        for side in SIDES:
            with self.at(s=side,sy=1):
                self.p('M21 -34 Q40 -86 79 -99 Q90 -43 52 -9Z',self.c,5)
                self.p('M36 -33 L70 -80 Q74 -42 50 -23Z',PINK,3)
        self.p('M-68 -6 Q-75 -66 -1 -60 Q66 -63 69 -10 L78 7 61 8 '
               'Q49 44 0 45 Q-48 45 -61 12 L-78 7Z',self.c,5)
        self.p('M-56 0 C-50 -35 -14 -34 0 -8 C20 -33 53 -27 55 0 '
               'Q50 37 0 38 Q-52 36 -56 0Z','#e49eba',0)
        for side in SIDES:
            self.eye(29*side,0,14,side)
            self.blush(side*45,15,.72)
        self.p('M-20 12 Q0 22 20 11 Q0 49 -20 12Z',PLUM,3)
        self.p('M-16 14 L-5 17 -9 28Z M15 14 L6 16 10 28Z',MILK,2.2)
        self.star(0,-51,36,'#fbad39',-6)
        self.star(0,-51,24,GOLD,-6)
        self.pearl(0,-51,9,RED)
        self.glint(-17,-64,8)


    def pandan(self):
        # Alternating coconut and pandan sponge, with a melting icing hem.
        self.p('M-74 51 Q-99 27 -111 42 Q-121 52 -111 62 Q-107 69 -87 74 '
               'L-82 83 Q-55 99 -37 91 Q-12 111 12 97 Q32 107 49 93 '
               'Q85 102 93 77 C130 70 118 46 96 48 L83 51Z',self.c,4.8)
        self.p('M-75 -3 H76 L93 59 Q102 91 0 89 Q-114 86 -90 55Z',self.c,4.8)
        self.e(2,60,53,21,'#c4f889',0,opacity=.5)
        self.p('M-66 -38 L60 -41 L84 -2 Q85 26 58 14 Q46 30 22 17 '
               'Q7 34 -21 17 Q-51 30 -56 13 Q-91 24 -84 -4Z',IVORY,3.7)
        self.p('M-54 -54 L51 -54 L81 -10 Q76 11 47 3 Q30 15 14 6 Q-7 20 -25 5 '
               'Q-52 11 -58 2 Q-76 9 -80 -10Z',GREEN,4)
        self.s('M-60 -11 Q-34 -8 -8 -16 M7 -14 Q33 -6 64 -12', '#72ee74', 4)
        self.p('M-37 -77 L31 -80 L60 -41 Q67 -18 32 -25 Q15 -12 1 -25 '
               'Q-21 -11 -35 -26 Q-73 -20 -59 -43Z',IVORY,3.7)
        self.p('M-20 -93 L17 -93 L55 -44 Q44 -31 24 -39 Q-3 -27 -18 -40 '
               'Q-64 -29 -58 -43Z',self.c,4.4)
        self.e(-1,-90,23,8,MILK,3)
        self.blade(0,-88,-52,43,13,GREEN)
        self.blade(-2,-87,49,44,15,'#69bf45')
        self.star(0,-99,20)
        for x,y in ((-56,-24),(54,-26)):
            with self.at(x,y,7 if x<0 else -7):
                self.p('M-7 0 V-29 H7 V0 Q0 6 -7 0Z',RED,2.8)
                self.s('M-5 -22 L5 -14 M-5 -12 L5 -4',MILK,4)
                self.p('M0 -31 Q-16 -36 2 -58 Q3 -54 7 -49 Q19 -34 0 -31Z','#f48229',2.8)
                self.p('M1 -33 Q-8 -35 2 -47 Q9 -33 1 -33',GOLD,0)
        for i,(x,y) in enumerate([(-37,-39),(23,-43),(-7,-18),(35,3),(-42,0),(63,13),(-65,12)]):
            self.pearl(x,y,7,(RED,TURQ,GOLD)[i%3])
        self.e(-106,21,9,13,self.c,3.2,24)
        self.e(105,31,7,9,self.c,2.8,-16)
        self.eye(-31,44,13,-1)
        self.eye(38,44,13,1)
        self.blush(-54,58,1.08)
        self.blush(62,58,1.08)
        self.p('M-12 52 Q2 56 20 51 Q4 83 -12 52Z',PLUM,3)
        self.e(4,62,7,3,PINK,0)
        self.glint(-65,38,10)
        self.s('M-89 61 Q-90 40 -80 32',SHINE,4,.9)

    def truffle(self):
        # The boar's snout and tusks poke out of a rough chocolate coating.
        self.strand('M-62 14 C-139 12 -133 -47 -106 -40 Q-89 -32 -105 -22', '#804035',10)
        self.e(-30,24,74,62,self.c,5)
        self.p('M-95 19 Q-74 -11 -90 -35 Q-62 -41 -61 -59 L-36 -54 '
               'L-22 -83 -3 -58 16 -89 25 -63 61 -77 L59 -41 93 -39 70 5Z',
               self.c,4.4)
        for x, y, r in ((-70,76,12),(-38,69,-8),(62,73,-10),(10,80,13)):
            with self.at(x,y,r):
                self.p('M-14 -18 H14 L18 14 Q1 26 -20 13Z',self.c,4)
                self.p('M-19 6 Q-3 12 15 5 L20 18 L4 20 1 15 -1 21 -22 18Z',PLUM,3.2)
                self.s('M-13 13 L-7 14',PINK,2)
        self.p('M-42 -39 Q-56 23 -10 46 Q24 65 85 37 L73 59 '
               'Q-31 100 -69 3 Q-65 -27 -42 -39Z',TURQ,4.2)
        self.s('M-61 -2 Q-33 86 69 53', GOLD, 4)
        self.p('M-58 15 Q-79 17 -97 44 L-82 43 -80 59 Q-56 48 -50 23Z',TURQ,3.6)
        for side in SIDES:
            with self.at(23,-8,s=side,sy=1):
                self.p('M31 -29 Q45 -73 90 -71 Q93 -27 53 -12Z',self.c,4.6)
                self.p('M42 -29 Q53 -55 77 -58 Q75 -36 51 -23Z','#e88676',3.2)
        self.p('M-46 6 Q-34 -58 15 -56 Q69 -58 88 -13 L103 4 92 7 '
               'Q101 43 56 54 Q13 68 -31 37 L-52 27 -44 21 -59 13Z',self.c,4.5)
        self.p('M-35 -12 Q-19 -58 28 -52 Q66 -52 82 -17 Q66 -5 60 -18 Q48 -30 45 -14 '
               'Q38 -2 27 -14 Q17 -24 9 -11 Q-1 -1 -8 -14 Q-17 -22 -23 -11Z','#583046',2.8,PLUM)
        for i, (x,y,a) in enumerate([(-78,1,41),(-84,19,-24),(-68,33,18),(-19,-32,-35),
                                     (-4,-42,38),(11,-32,-14),(36,-41,20),(55,-29,-45),
                                     (21,-46,65),(69,-18,-12),(-38,-43,-6),(-76,-15,61)]):
            self.e(x,y,2.6,6.5,(GOLD,MILK,RED,TURQ)[i%4],0,a)
        for x,side in ((-9,-1),(65,1)):
            self.eye(x,4,13,side,True)
        self.p('M-20 30 Q34 2 78 28 Q71 55 35 54 Q-4 55 -20 30Z','#f4b979',0)
        for x,y,a,k in ((-8,32,-7,-1),(76,30,6,1)):
            with self.at(x,y,a,k,1):
                self.p('M-8 10 C4 22 32 6 30 -27 Q17 -5 0 -11Z',CARAMEL,3.9)
                self.s('M1 8 Q14 6 23 -11 M0 2 Q10 1 14 -5',TOAST,2.1)
                self.p('M-6 -12 Q2 -16 4 -6 L4 10 Q-1 19 -9 13Z',IVORY,2.6)
                self.s('M10 -7 Q17 -7 23 -15',IVORY,2.4)
        self.e(34,29,33,21,'#f08270',3.9)
        for xx in (22,47):
            self.e(xx,29,5.6,9,PLUM,1.5)
        self.s('M8 25 Q12 14 28 13',MILK,3)
        self.holly(-41,-42,-21,.84)
        self.star(-47,36,13,GOLD,10)

    def jelly(self):
        # A translucent fluted dessert with two crooked caramel antlers.
        self.p('M-117 72 Q-117 109 0 115 Q103 111 119 72Z',TURQ,4)
        self.e(1,73,118,29,GOLD,4.4)
        self.e(1,73,109,23,MILK,2.5)
        for side in SIDES:
            with self.at(s=side,sy=1):
                self.p('M38 -28 Q47 -69 109 -65 Q104 -22 55 -13Z',self.c,4)
                self.p('M54 -33 Q71 -56 95 -54 Q82 -32 60 -26Z',PINK,2.6)
                fork = ('M36 -33 L53 -72 Q31 -85 31 -103 Q30 -119 42 -116 Q48 -115 48 -105 '
                        'Q48 -93 59 -93 L64 -119 Q66 -131 76 -126 Q83 -123 78 -108 L73 -91 '
                        'Q92 -100 96 -112 Q103 -126 113 -116 C121 -104 99 -82 72 -76 '
                        'L58 -40Z')
                self.p(fork,'#f7a532',4)
                self.s('M49 -54 L64 -86 M69 -99 L73 -119 M41 -101 L43 -97 M85 -87 L97 -98',SHINE,3.2)
                self.strand('M90 -88 Q91 -75 86 -71',GOLD,2)
                self.pearl(86,-66,9,TURQ)
        self.p('M-83 8 Q-78 -38 -54 -44 C-28 -61 32 -61 58 -43 Q76 -35 80 7 '
               'L93 52 Q106 76 74 79 Q51 98 21 86 Q-5 100 -30 86 Q-63 97 -72 81 '
               'Q-106 78 -94 53Z', self.c, 5)
        self.p('M-59 -31 Q-25 -44 28 -35 Q45 -28 50 -10 L61 44 Q65 80 24 80 '
               'Q-51 85 -62 63 Q-76 41 -59 -31Z', '#ff6b69',0,opacity=.67)
        self.p('M-84 60 Q-84 20 -66 -5 Q-72 46 -62 73 Q-75 81 -84 60Z M59 10 '
               'Q78 28 80 63 Q78 73 64 71Z',PINK,0,opacity=.7)
        self.s('M-76 17 L-82 43 M70 9 L76 32 M-53 75 L-43 78',MILK,4,.85)
        self.p('M-78 -16 Q-86 -46 -49 -55 Q-12 -67 38 -56 Q79 -50 81 -22 '
               'Q84 7 66 -4 L55 -20 Q50 -23 45 -15 Q22 -4 18 -17 Q8 -5 -1 -13 '
               'Q-15 -20 -23 -11 Q-35 0 -45 -12 Q-53 -23 -55 -12 Q-57 2 -69 0 '
               'Q-80 -2 -78 -16Z',MILK,3.6)
        self.e(-2,-43,57,13,'#f1bb8a',2.6)
        self.s('M-4 -63 Q-9 -97 11 -106',GREEN,5)
        self.blade(2,-96,74,35,18,GREEN)
        self.e(-6,-63,20,20,RED,3.5)
        self.dot(-12,-71,5)
        for x,y,c in ((-40,-42,TURQ),(22,-48,RED),(35,-41,GREEN),(-24,-42,GOLD)):
            self.pearl(x,y,7,c)
        for side in SIDES:
            self.eye(3+side*36,21,14,side)
            self.blush(2+side*52,40)
            self.s(f'M{3+side*28} -1 l{side*12} -3',BERRY,3)
        self.e(4,51,29,17,IVORY,2.6)
        self.s('M-13 53 Q-6 63 4 54 Q14 64 21 53',INK,2.8)
        self.e(4,37,18,15,'#df123f',3.3)
        self.dot(-2,33,5)
        self.glint(11,42,6)
        self.glint(-66,9,9)


if __name__ == '__main__':
    for species, ground, iris in (
        ('crumb', '#c46b32', GREEN), ('puff', '#e0f7ff', '#3d9fee'),
        ('mint', '#31ded0', RED), ('cocoa', '#b47441', TURQ),
        ('waffle', '#8352ba', GOLD), ('pandan', '#6ec952', '#199278'),
        ('truffle', '#813c2b', GOLD), ('jelly', '#e62658', '#8b5af8'),
    ):
        Sweets(species, ground, iris).render(False)
