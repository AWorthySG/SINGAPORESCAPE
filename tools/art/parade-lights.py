"""Paint the eight light-themed creatures for Orchard Night Parade.

Run python3 tools/art/parade-lights.py with Pillow and CairoSVG.
Coordinates are on the same 440-unit square as the Monsoon wildlife.
"""
from pathlib import Path
from runpy import run_path

Paint = run_path(str(Path(__file__).with_name('monsoon-hunts.py')))['Paint']
INK, PLUM, WHITE, CREAM = '#231f3c', '#4b2442', '#fffcf2', '#ffefc4'
RED, CORAL, WINE = '#f23147', '#ff825b', '#ac164a'
GOLD, COPPER, SUN = '#ffbc23', '#b8662e', '#fff276'
FIR, JADE, LIME = '#0d765b', '#00c78f', '#87d845'
ICE, SKY, OCEAN = '#87f5ff', '#399df7', '#3447ba'
PINK, VIOLET = '#fe72bd', '#a464f4'


class Night(Paint):
    def star(self, x, y, r, c=GOLD, turn=0):
        with self.at(x, y, turn, r/20):
            self.p('M0 -22 L6 -8 21 -6 10 5 13 19 0 12 -13 19 -10 4 -21 -6 -6 -8Z', c, 2.6)
            self.p('M0 -18 L0 0 -15 -5 -5 -6Z', WHITE, 0, opacity=.81)
            self.p('M0 0 L18 -6 9 4 11 16Z', COPPER, 0, opacity=.49)

    def sprig(self, x, y, angle, size, c=JADE):
        with self.at(x, y, angle, size):
            self.p('M0 0 Q-4 -9 -22 -8 Q-13 -19 -26 -32 Q-10 -31 -8 -52 Q4 -39 17 -47 Q13 -31 27 -29 Q13 -23 19 -9 Q6 -11 0 0Z', c, 3.2)
            self.p('M0 -2 Q6 -25 -7 -48 Q3 -36 13 -43 Q10 -31 22 -29 Q10 -21 16 -12 Q3 -15 0 -2Z', FIR, 0, opacity=.6)
            self.s('M0 -3 Q3 -25 -6 -43 M0 -19 L-14 -25 M0 -25 L11 -33', CREAM, 2, .76)

    def berries(self, x, y, size=1):
        with self.at(x, y, -8, size):
            for u, v in [(-11, -4), (9, -8), (2, 7)]:
                self.pearl(u, v, 11.5, RED)

    def bow(self, x, y, s=1, angle=0, c=RED):
        with self.at(x, y, angle, s):
            for side in [-1,1]:
                with self.at(s=side, sy=1):
                    self.p('M5 1 Q21 14 44 19 L29 23 31 36 Q14 29 3 7Z', c)
                    self.p('M3 0 C36 -30 41 -22 37 1 Q35 24 5 7Z', c)
                    self.s('M9 1 Q26 -7 31 -3', WINE, 3)
                    self.s('M19 -9 Q31 -18 32 -12', CREAM, 2.7)
            self.e(0, 1, 11, 12, c, 2.6)
            self.s('M-6 3 Q-7 -5 -2 -6', CREAM, 2.4)

    def flicker(self, x, y, s, c=SUN):
        with self.at(x, y, 0, s):
            self.p('M0 -20 Q4 -3 14 0 Q3 4 0 20 Q-5 4 -14 0 Q-4 -4 0 -20Z', c, 2.6)
            self.glint(0, 0, 6)

    def tinsel(self):
        # Tinsel follows a loop of greenery all the way to a brass sleigh bell.
        self.strand('M48 75 Q119 86 115 9', JADE, 25)
        for x, y, a in [(96,62,14), (113,42,-24), (113,22,32)]:
            with self.at(x, y, a):
                self.p('M-17 10 L-28 -4 -12 -1 -9 -15 1 -5 17 -18 13 -3 26 -5 15 9', JADE, 2.6)
        with self.at(118,-2,18,1.15):
            self.e(-3,-2,28,28,GOLD,4)
            self.p('M-33 -10 Q-5 1 28 -12 L29 -4 Q1 10 -33 -3Z',SUN,2.5)
            self.dot(-16,9,5,INK)
            self.dot(10,10,5,INK)
            self.s('M-16 9 Q-3 17 10 10 M-3 13 L-3 25',INK,4)
            self.glint(-17,-18,6)
            self.bow(-6,-31,.65,-10)
        self.p('M-114 75 Q-116 31 -46 28 Q33 13 83 49 C149 92 75 123 -25 114 Q-114 108 -114 75Z', FIR, 5)
        self.p('M-104 87 Q-63 100 4 95 Q69 94 96 77 Q90 110 4 114 Q-86 116 -104 87Z', GOLD, 3)
        self.p('M-39 -29 C90 -59 105 26 56 61 Q24 83 -32 63 Q-52 57 -70 74 Q-78 91 -101 79 Q-119 25 -44 18 C15 11 19 15 9 -1 L-29 -9Z', JADE, 5)
        self.p('M-16 -18 Q65 -25 44 26 Q26 59 -34 49 Q-62 43 -91 84 Q-89 34 -37 27 C4 23 36 25 13 -4Z', LIME, 2.6)
        for x,y,a in [(44,-19,35),(64,5,78),(52,38,108),(20,55,148),(-18,51,180),(-57,49,207),(-93,72,226)]:
            with self.at(x,y,a):
                self.p('M-15 0 L-22 -25 -6 -16 2 -38 11 -13 28 -25 17 0',JADE,2.8)
                self.glint(1,-20,5)
        self.s('M-101 74 Q-65 105 19 84 L55 54', INK, 5)
        for i, (x,y) in enumerate([(-87,82),(-58,89),(-22,90),(9,85),(39,72),(62,48)]):
            self.pearl(x,y,10,[RED,SUN,ICE][i%3])
        # Broader rounded snout facing left and a ribbon tongue.
        self.p('M-91 -23 Q-123 -52 -82 -91 C-38 -128 30 -84 20 -35 C14 -5 -7 8 -51 3 Q-75 2 -91 -23Z',JADE,5)
        self.p('M-109 -36 Q-89 -63 -47 -38 Q-11 -19 8 -31 Q23 -7 -30 12 C-66 27 -129 -8 -109 -36Z', LIME,4)
        self.s('M-95 -18 Q-70 -4 -49 -17', PLUM, 3.5)
        self.p('M-80 -10 Q-91 11 -125 7 L-115 18 -136 27 Q-76 25 -68 -9Z', RED, 3.1)
        self.eye(-84,-58,13,-1)
        self.eye(-30,-52,17)
        self.e(-12,-26,11,5,CORAL,0)
        self.dot(-94,-31,3,INK)
        self.dot(-77,-30,3,INK)
        self.sprig(-32,-90,36,.86,LIME)
        self.sprig(-35,-91,-29,.78,FIR)
        self.berries(-36,-90,.93)
        self.flicker(24,-88,.77)

    def bauble(self):
        # A blown-glass ornament with gold bands and a working hanging loop.
        with self.at(16,-22,15):
            self.strand('M-7 -87 C-56 -131 39 -159 23 -116 Q21 -102 3 -86',GOLD,7)
            self.p('M-26 -75 L-22 -104 Q0 -114 22 -105 L27 -77Z',GOLD,4)
            for dx in [-13,0,13]:
                self.s(f'M{dx} -100 v19',COPPER,4)
            self.e(0,0,94,94,RED,5)
            self.p('M-91 -23 Q0 -51 90 -24 L94 11 Q0 -21 -94 11Z', GOLD,3.2)
            self.s('M-90 -30 Q0 -58 89 -31 M-90 17 Q2 -14 91 18', SUN,3)
            for x,y,a in [(-69,-14,-10),(-35,-20,-6),(0,-24,0),(35,-21,6),(69,-13,10)]:
                self.gem(x,y,9,JADE,a)
            self.s('M-63 -54 Q-47 -77 -17 -81', WHITE, 8, .86)
            self.glint(-57,-69,14)
            self.glint(43,-58,10)
            self.bow(1,-93,.94,-28)
        self.e(2,46,91,53,GOLD,4)
        self.e(2,52,84,47,PLUM,3)
        for side in [-1,1]:
            with self.at(s=side,sy=1):
                for x,y,r in [(45,70,46),(30,82,29),(17,87,14)]:
                    with self.at(x,y,-r):
                        self.p('M-6 -9 Q-24 9 1 46 Q18 18 10 -5Z',CORAL,3.6)
                        self.s('M-9 17 Q-1 11 11 13', PLUM, 2.4)
                self.strand('M35 74 Q102 91 107 42',CORAL,19)
                with self.at(109,25,12,1 if side>0 else 1.18):
                    self.p('M-23 25 Q-52 -14 -21 -43 Q-19 -20 -4 -15 Q12 -29 7 -55 C47 -33 45 27 8 36 Q-10 41 -23 25Z', RED,4)
                    self.s('M19 -28 Q32 -2 17 15', WHITE,5,.75)
                    self.s('M-4 -15 Q-13 3 -25 4',PLUM,3.2)
                    self.glint(-23,-13,6)
        self.e(0,62,61,39,CORAL,4.5)
        self.p('M-43 76 Q0 87 43 76 Q18 113 -28 94Z', CREAM, 0)
        for side in [-1,1]:
            x=side*35
            self.strand(f'M{side*30} 39 L{x} 11', CORAL, 14)
            self.e(x,17,24,25,CORAL,4)
            self.eye(x,17,16,side)
            self.e(side*40,60,10,5,RED,0)
        self.p('M-19 52 Q-2 59 19 51 Q4 88 -19 52Z',PLUM,3)
        self.e(0,64,7,4,PINK,0)
        self.star(-1,90,13)


    def holly(self):
        # Tail curled against the right haunch, with a swept white brush.
        self.p('M15 51 C80 84 39 -36 146 -53 Q126 -33 129 -5 L147 -15 Q134 12 147 45 Q153 68 132 88 L150 80 C131 137 34 132 11 90Z', '#e55722',5)
        self.p('M63 8 Q79 -34 146 -53 Q126 -33 129 -5 L147 -15 Q134 12 147 45 L115 23 110 48 97 16 78 31Z', CREAM,3.5)
        self.s('M127 58 Q114 91 87 92',GOLD,5)
        self.p('M-72 111 Q-86 86 -78 42 Q-102 -17 -20 -17 Q59 -22 64 86 C61 131 -20 111 -72 111Z',self.c,4.8)
        self.e(34,87,36,33,self.c,4)
        self.p('M-67 23 Q-66 70 -40 69 L-36 84 Q-6 64 -2 71 Q13 60 12 28Z',CREAM)
        for x,y in [(21,113),(-66,110),(-19,117)]:
            self.paws(x,y,1.18,PLUM)
        self.p('M-83 53 Q-88 82 -79 102 L-53 102 -48 75 M-33 67 L-31 110 -5 110 Q7 87 3 60', self.c,3.5)
        self.s('M-75 81 L-61 80 M-26 86 L-14 85',CREAM,3)
        self.p('M-91 3 Q-43 30 23 0 L19 34 Q-28 54 -84 30Z', FIR,4)
        for side in [-1,1]:
            self.sprig(-35+side*4,40,side*88,.91,LIME)
            self.sprig(-31+side*8,41,side*132,.74,JADE)
        self.berries(-35,43,1.24)
        with self.at(-32,-39,-7):
            for side in [-1,1]:
                with self.at(s=side,sy=1):
                    self.p('M20 -33 Q30 -64 76 -104 Q96 -21 70 -3Z',self.c,4.5)
                    self.p('M63 -88 L76 -104 Q87 -67 81 -39Z',PLUM,3.3)
                    self.p('M42 -37 L69 -75 Q75 -48 66 -25Z','#ff9391',3)
            self.p('M-69 -1 Q-62 -50 -23 -52 L-33 -61 Q-18 -63 -2 -55 L7 -68 16 -55 Q63 -52 69 -4 L88 6 75 13 88 24 64 27 Q0 83 -67 29 L-90 24 -76 14 -90 7Z',self.c,5)
            self.p('M-80 21 Q-57 23 -45 7 L-42 18 Q-21 4 -9 23 L3 23 Q23 3 43 19 L42 8 Q60 24 80 22 Q0 90 -80 21Z',CREAM,2.4)
            for side in [-1,1]:
                self.eye(34*side,-3,15,side)
                self.e(side*53,9,9,4,CORAL,0)
                self.s(f'M{side*29} -26 l{side*8} -4',CREAM,4)
            self.p('M-10 20 Q0 14 10 20 Q2 38 -10 20',PLUM,3)
            self.s('M-12 30 Q-7 36 0 28 Q6 36 12 30',INK,2.6)
            self.sprig(40,-44,-27,.7,FIR)
            self.sprig(40,-44,49,.69,JADE)
            self.berries(40,-44,.8)
            self.flicker(-5,-35,.65)

    def globe(self):
        # A miniature village lit by the star over a turtle's glass shell.
        self.e(27,-20,96,95,ICE,5)
        self.e(27,-20,87,87,OCEAN,2.7)
        self.p('M-56 -6 L-21 -66 13 -28 40 -82 92 -8 104 11 -47 26Z', SKY, 2)
        self.p('M-40 -34 L-21 -66 -3 -46 -16 -48 -16 -41 -29 -46Z M15 -31 L40 -82 67 -44 44 -55 41 -45 32 -56Z', WHITE,0)
        for x,y in [(-27,-78),(52,-76),(59,-34),(6,-31),(-39,-20),(89,-51),(-7,-87)]:
            self.dot(x,y,3)
        self.star(9,-72,16,SUN,7)
        for x,y,s in [(-22,19,.68),(73,19,.89),(4,22,.65)]:
            with self.at(x,y,0,s):
                self.p('M-4 4 L-4 -24 4 -24 4 4Z',COPPER)
                self.p('M0 -69 L18 -38 10 -38 25 -18 15 -18 31 -2 -31 -2 -15 -18 -25 -18 -10 -38 -18 -38Z', FIR,3.2)
                self.p('M0 -70 L14 -46 -1 -50 -11 -47Z',WHITE,0)
                self.s('M-18 -24 Q1 -16 18 -26',WHITE,4)
                self.pearl(7,-40,4,RED)
                self.pearl(-7,-15,4,GOLD)
        with self.at(32,21):
            self.p('M-23 0 V-35 L0 -59 25 -36 V0Z',GOLD)
            self.p('M11 -49 V-62 H20 V-43 M-32 -32 L0 -65 34 -32 H23 L0 -54 -22 -32Z',RED)
            self.s('M-31 -35 L0 -65 32 -34',WHITE,5)
            self.p('M-8 0 V-20 Q0 -28 8 -20 V0Z',WINE)
            self.pearl(0,-35,6, SUN)
        self.p('M-51 18 Q-15 -5 9 18 Q23 11 54 19 Q75 3 103 12 Q92 74 22 74 Q-28 65 -51 18Z',WHITE)
        self.s('M-44 -57 Q-34 -78 -14 -85',WHITE,8,.93)
        self.glint(-42,-68,10)
        self.s('M110 -38 Q119 -20 106 7',WHITE,3.5,.77)
        self.p('M94 67 Q129 70 149 45 Q147 85 100 92Z',JADE,4)
        for x,y in [(-40,102),(55,103),(98,94),(-9,108)]:
            with self.at(x,y):
                self.p('M-14 -32 Q-24 -15 -22 6 Q2 19 22 8 Q24 -16 14 -38Z',JADE,4)
                for i in [-12,0,12]:
                    self.e(i,6,5,6,CREAM,2)
        self.e(30,67,81,35,CREAM,4)
        self.s('M10 94 L8 82 M50 96 L53 78 M80 88 L82 73',COPPER,3)
        self.p('M-72 28 Q23 48 121 23 L129 56 Q43 94 -67 61Z',RED,5)
        self.s('M-64 35 Q30 55 117 31 M-59 56 Q29 81 122 51',GOLD,5)
        for x,y in [(10,55),(49,55),(91,49)]:
            self.star(x,y,11,SUN)
        self.p('M-20 84 Q-39 91 -71 90 C-160 104 -170 -8 -100 -16 Q-48 -23 -43 35 Q-39 55 -21 50Z',JADE,5)
        self.p('M-137 55 Q-112 42 -94 55 Q-66 65 -49 55 L-28 82 Q-126 107 -137 55Z',LIME,2)
        self.eye(-122,26,11,-1)
        self.eye(-78,22,16,1)
        self.e(-60,44,10,4,CORAL,0)
        self.s('M-123 55 Q-111 66 -93 54',PLUM,3.2)
        self.bow(-32,69,.91,19)
        self.pearl(-33,69,10,GOLD)

    def wreath(self):
        # A ring of overlapping laurel feathers frames the owl's face.
        self.p('M-32 68 L-47 132 -17 122 0 141 21 120 49 132 32 61Z',COPPER,4)
        self.e(0,0,101,99,FIR,5)
        for i in range(14):
            with self.at(deg=i*360/14):
                self.sprig(-21,-76,56,1.42,[JADE,LIME][i%2])
        for i in range(7):
            with self.at(deg=i*360/7):
                self.berries(-22,-91,.69)
        self.e(0,2,73,73,COPPER,4)
        self.e(0,29,48,46,CREAM,3.2)
        for side in [-1,1]:
            with self.at(s=side, sy=1):
                self.p('M45 53 Q59 -5 89 -6 Q107 39 74 63 L69 53 55 62Z','#d8813a',3.5)
                self.s('M68 11 Q75 23 88 11 M61 28 Q70 40 83 28', CREAM,3)
                self.p('M10 -56 Q40 -57 76 -88 Q78 -48 51 -34', COPPER,4)
                self.p('M16 -53 L69 -77 43 -40Z',GOLD,2.5)
                self.p('M-1 -35 C29 -73 76 -44 66 -1 Q49 37 0 27Z',CREAM,3)
                self.e(32,-13,26,28,GOLD,3)
                self.eye(32,-13,19)
                self.s('M15 -37 Q44 -39 68 -59 Q56 -39 43 -37',INK,4)
                self.e(49,14,9,4,CORAL,0)
                self.paws(42,92,1,GOLD)
        self.p('M-14 9 Q0 -8 14 9 L1 30Z',GOLD,3)
        self.star(0,-48,13,SUN)
        self.scale_rows(-20,39,3,20,GOLD)
        self.bow(0,78,1.52,4)
        self.pearl(0,78,15,GOLD)
        self.glint(-4,74,6)


    def choir(self):
        # A crescent of trailing mist under a choir book, with lifted wings.
        for side in [-1,1]:
            with self.at(s=side,sy=1):
                self.p('M41 12 Q102 8 141 -55 Q155 -9 121 9 L143 1 Q134 37 107 40 L122 42 Q101 70 60 53Z', ICE,4.5)
                self.p('M57 22 Q98 13 134 -37 Q127 -6 96 11 L111 7 88 29 100 28 72 43Z', WHITE,0)
                self.s('M76 36 Q85 16 107 15',OCEAN,3,.54)
        self.p('M-59 0 C-120 70 -15 115 67 87 Q96 77 81 63 Q123 67 92 100 Q80 114 52 110 L67 120 Q16 153 -40 113 L-32 130 C-128 106 -87 21 -59 0Z', '#b3aeff',4.5)
        self.s('M-65 76 Q-57 99 -33 106 M8 107 Q31 112 43 105', WHITE,5)
        self.e(0,-20,76,76,'#e6f8ff',4.7)
        self.e(1,-15,64,56,WHITE,0)
        self.p('M-64 -41 Q-33 -102 9 -88 Q71 -71 62 -43 Q42 -52 22 -69 C39 -37 8 -25 -8 -38 Q6 -40 5 -54 Q-14 -29 -42 -35 L-35 -47Z','#fff1bd',3.3)
        for side in [-1,1]:
            with self.at(s=side,sy=1):
                self.s('M20 -10 Q34 -30 50 -10 L56 -15',INK,5.5)
                self.e(45,2,11,6,PINK,0)
                self.s('M22 -33 Q27 -36 33 -33',COPPER,3)
        self.e(0,4,13,17,PLUM,3.2)
        self.e(0,12,8,6,PINK,0)
        self.e(-1,-101,62,17,'none',12,-8,stroke=INK)
        self.e(-1,-101,62,17,'none',6.5,-8,stroke=GOLD)
        self.glint(43,-118,11)
        self.star(-44,-80,14,SUN,-18)
        self.star(-72,-90,9,RED,8)
        self.p('M-48 25 Q1 45 46 25 L61 42 Q2 76 -61 43Z', WINE,3.2)
        with self.at(-4,44,-4):
            for side in [-1,1]:
                with self.at(s=side,sy=1):
                    self.p('M0 13 L69 -9 66 51 0 66Z', OCEAN,4.3)
                    self.p('M0 6 Q21 -14 61 -12 L59 42 Q27 40 0 58Z', CREAM,3)
                    for y in [13,21,29]:
                        self.s(f'M6 {y} q24 -10 48 -9', COPPER,1.8)
                    self.e(19,23,6,4,INK,1,-21)
                    self.e(42,17,6,4,INK,1,-21)
                    self.s('M24 22 V5 L47 0 V17',INK,3.4)
                    self.e(64,25,14,19,'#d5d5ff',3.6,13)
                    self.s('M55 23 L62 21 M55 29 L63 27',VIOLET,2)
            self.gem(0,57,10,RED)
        with self.at(101,-80,15):
            self.e(0,0,12,9,GOLD,3,-18)
            self.p('M7 2 V-40 Q24 -41 28 -24 L13 -29 V-1Z',GOLD,3)
        self.flicker(-97,-57,.95)

    def lantern(self):
        # Art nouveau brass ribs, a glass bell and an inner ring of streamers.
        for side in [-1,1]:
            with self.at(s=side,sy=1):
                self.strand('M54 1 C45 59 134 79 121 20',PINK,12)
                self.strand('M43 10 C76 42 28 80 82 97 Q99 103 99 88',VIOLET,17)
                self.strand('M18 18 C-10 61 67 93 34 136',PINK,15)
                self.pearl(121,17,11,GOLD)
                self.gem(35,138,13,JADE,-22)
                self.gem(99,87,11,ICE,19)
                self.pearl(27,83,6,GOLD)
        self.strand('M0 12 V94',GOLD,6)
        self.p('M0 89 Q-16 99 -12 134 Q-4 140 0 130 L4 137 13 134 Q19 104 0 89Z',RED,3)
        self.pearl(0,94,9,GOLD)
        self.strand('M-8 -102 C-58 -156 51 -178 9 -102',GOLD,7)
        self.p('M-36 -97 L-30 -116 Q0 -130 31 -116 L36 -93Z',GOLD,4)
        self.p('M-109 7 Q-91 -117 0 -110 Q100 -111 109 7 Q102 31 74 26 Q50 54 24 37 Q0 57 -27 37 Q-59 51 -78 26 Q-105 31 -109 7Z',WINE,5)
        self.p('M-89 5 Q-80 -74 -26 -100 Q-50 -66 -57 23Z M89 5 Q80 -74 26 -100 Q50 -66 57 23Z',RED,3)
        self.p('M-58 13 Q-45 -99 0 -109 Q43 -93 58 13 Q0 50 -58 13Z', '#ff8951',3.7)
        for side in [-1,1]:
            with self.at(s=side,sy=1):
                self.strand('M30 -95 Q72 -76 80 13',GOLD,4)
                self.strand('M9 -102 Q49 -74 55 19', GOLD,4)
                self.p('M52 -38 L76 -54 94 -40 79 -26Z', GOLD,2.4)
                self.gem(77,-40,9,JADE)
                self.eye(27,-15,14)
                self.e(37,6,9,4,RED,0)
                self.s('M11 -105 Q45 -110 70 -85 Q30 -78 15 -97',GOLD,4)
                self.s('M95 -1 Q68 35 33 20 Q24 35 0 35',GOLD,5)
                self.pearl(74,26,10,GOLD)
                self.pearl(29,38,9,ICE)
        self.p('M-11 0 Q0 4 11 0 Q1 23 -11 0Z', PLUM, 3)
        self.e(0,8,4.5,2,PINK,0)
        self.star(0,-68,20,SUN,6)
        self.bow(0,-106,.8,-8,JADE)
        self.glint(-40,-67,10)
        self.flicker(-109,-45,.81,ICE)

    def comet(self):
        # The three sweeps of a comet tail lead to the star at its tip.
        self.p('M22 38 Q122 88 122 -50 Q157 -24 132 31 L173 13 Q165 88 68 99 L103 112 Q38 143 -16 91Z',OCEAN,4.7)
        self.p('M15 65 Q135 87 133 -17 Q134 34 101 62 Q136 57 157 36 Q130 95 39 86 L73 100 Q17 99 15 65Z',ICE,2.2)
        self.star(142,-44,28,SUN,24)
        self.glint(101,42,8)
        self.glint(123,59,5)
        self.star(89,8,11,GOLD,8)
        self.p('M-80 26 L-118 -16 Q-152 -26 -161 16 Q-127 0 -118 34 Q-93 26 -85 64Z', VIOLET,4)
        self.p('M12 49 Q25 -74 117 -108 Q90 -75 106 -53 Q76 -56 83 -25 Q50 -38 54 10Z', OCEAN,4.8)
        self.p('M20 28 Q39 -38 101 -94 Q78 -65 97 -56 Q71 -65 74 -35 Q45 -47 48 -1Z', VIOLET,2.6)
        self.s('M26 4 L73 -35 M41 -22 L90 -60', ICE,4)
        self.flicker(86,-116,.64)
        self.e(-18,59,62,67,SKY,4.2,-17)
        self.e(-28,70,40,50,ICE,3.2,-17)
        self.s('M-64 73 Q-34 90 6 71 M-56 94 Q-23 107 6 91', OCEAN,2.6,.61)
        self.paws(-66,109,1.31,SKY,True)
        self.paws(22,113,1.39,SKY,True)
        with self.at(-49,-21,-9):
            for side in [-1,1]:
                with self.at(s=side,sy=1):
                    self.p('M42 -24 L101 -65 91 -26 110 -32 79 -1 92 6 55 21Z',ICE,4)
                    self.p('M59 -20 L96 -56 82 -23 99 -27 76 -7Z',VIOLET,2.2)
                    self.p('M20 -50 Q52 -56 60 -111 Q90 -64 51 -36Z',ICE,4)
                    self.s('M54 -82 L67 -75 M45 -68 L64 -58',OCEAN,3)
            self.p('M-69 12 Q-79 -49 -22 -60 L-36 -80 -7 -71 4 -96 23 -59 Q70 -53 75 -1 C79 80 -74 82 -69 12Z', SKY,5)
            self.p('M-8 -40 Q-51 -54 -51 -26 Q-36 -38 -19 -10 L-8 0 11 -24 35 -37 53 -33 Q42 -61 -8 -40Z', '#c6f5ff',0)
            self.eye(-42,-7,14,-1)
            self.eye(22,-10,18)
            self.e(48,13,10,5,PINK,0)
            self.p('M-57 6 Q-19 -3 -4 13 Q8 20 24 18 Q22 48 -13 52 Q-67 54 -67 30 Q-70 14 -57 6Z',ICE,3.5)
            self.e(-50,17,3,5,INK,0,-18)
            self.e(-22,16,3,5,INK,0,12)
            self.p('M-52 30 Q-23 39 8 25 Q-13 58 -52 30Z',PLUM,2.5)
            self.p('M-43 33 L-33 34 -37 43Z M-15 33 L-4 30 -9 42Z', WHITE,1.3)
            self.star(-9,-49,14,SUN,-6)
            self.glint(41,-33,8)
        self.star(-26,57,24,SUN,-8)
        self.paws(-74,52,1.02,SKY)
        self.paws(2,57,1.19,SKY)
        self.flicker(-122,84,.81,ICE)


if __name__ == '__main__':
    for subject, colour, mood in [
        ('tinsel',JADE,1), ('bauble',CORAL,0), ('holly','#ff7c32',2),
        ('globe',JADE,1), ('wreath',COPPER,0), ('choir',ICE,0),
        ('lantern',RED,2), ('comet',SKY,1)
    ]:
        Night(dict(id='parade_'+subject, name=subject, shape=subject, color=colour),
              False, mood).render(False)

