"""Orchard Night Parade toy workshop. From the repository root run
python3 tools/art/parade-toys.py with Pillow and CairoSVG installed.

Use the same gradient ink, pose transforms and floor alignment as the
Monsoon bestiary. Each toy has its own cut, pose and painted details.
"""
from pathlib import Path
from runpy import run_path

pen = run_path(str(Path(__file__).with_name('monsoon-hunts.py')))
Paint, INK, GOLD, WHITE, CREAM, PLUM = (pen[k] for k in ('Paint', 'INK', 'GOLD', 'SHINE', 'IVORY', 'PLUM'))
RED, WINE, PINK = '#ec294b', '#9b1949', '#fb89a4'
MINT, PINE, AQUA = '#29c993', '#087567', '#8ce8f7'
OCHRE, BRASS, NAVY = '#ef872b', '#ffb630', '#324981'


class Toy(Paint):
    def __init__(self, kind, colour, iris, expression):
        super().__init__(dict(id='parade_'+kind, name=kind, shape=kind, color=colour), False, expression)
        self.a = iris

    def star(self, x, y, size, angle=0, colour=GOLD):
        with self.at(x,y,angle,size/12):
            self.p('M0 -13 L4 -5 13 -4 7 3 8 12 0 8 -8 12 -7 3 -13 -4 -4 -5Z', colour,2.3)
            self.p('M0 -10 L0 0 -9 -3 -3 -4Z', WHITE,0,opacity=.9)
            self.p('M0 0 L6 8 0 5 -6 8Z', INK,0,opacity=.32)

    def wing(self, x, y, scale, angle, edge, colour=CREAM):
        with self.at(x,y,angle,scale):
            self.p('M0 0 C9 -34 45 -17 73 -67 Q81 -32 54 -23 Q62 -23 68 -30 Q66 -6 42 -8 '
                   'Q49 -2 56 -5 Q47 15 27 8 Q16 23 0 4Z',colour,4)
            self.p('M-1 1 Q13 -28 39 -24 Q37 -15 31 -13 Q40 -15 43 -13 Q37 -3 28 -4 '
                   'Q27 4 16 5 Q7 9 -1 1',edge,2.6)
            self.s('M40 -25 Q54 -29 65 -46 M44 -15 L53 -17',WHITE,3)

    def holly(self,x,y,angle=0,scale=1):
        with self.at(x,y,angle,scale):
            for side in (-1,1):
                with self.at(s=side,sy=1):
                    self.p('M0 0 Q5 -10 3 -19 Q17 -13 25 -28 Q25 -15 34 -11 Q20 -9 22 1 Q12 -2 0 0Z',MINT,3)
                    self.s('M3 -2 L21 -17',CREAM,2)
            for dx,dy in ((-8,0),(8,0),(0,7)):
                self.pearl(dx,dy,8,RED)

    def parcel(self):
        # The wind-up jack pushes a lid up on its pointed ears.
        with self.at(-4,-18,-12):
            for i in (-1,1):
                with self.at(52*i,37,-i*31,i*1.2,1.2):
                    self.strand('M-9 0 Q31 23 48 -5',self.c,13)
                    self.paws(49,-5,1.2,RED)
                    self.e(28,7,6,12,CREAM,2,36)
            self.p('M-70 10 Q-98 -53 -63 -82 L-67 -110 -30 -91 Q5 -103 37 -92 '
                   'L73 -113 63 -75 Q90 -45 67 8 L79 3 Q66 46 0 53 Q-34 55 -74 32 L-60 27 -82 20Z',self.c,5)
            self.s('M-71 -54 Q-72 -67 -60 -74',AQUA,5)
            self.p('M-43 -1 Q-5 14 47 -10 C40 46 -30 56 -43 -1Z',INK,4)
            self.p('M-23 22 Q-15 10 -1 17 Q10 6 28 18 Q7 42 -23 22Z',PINK,1.8)
            self.p('M-40 0 L-18 3 -28 18Z M21 -2 L45 -8 36 13Z',WHITE,2.6)
            for side in (-1,1):
                self.eye(32*side,-25,17,side,True)
                self.e(side*54,-5,10,5,PINK,0,-side*25)
            with self.at(5,-85,18):
                self.p('M-91 -24 L91 -25 86 12 -85 12Z',PINE,5)
                self.p('M-88 -21 L88 -23 87 -13 -87 -11Z',MINT,2)
                self.p('M-18 -23 L19 -24 17 11 -16 11Z',RED,3)
                for side in (-1,1):
                    with self.at(s=side,sy=1):
                        self.p('M0 -25 C22 -72 62 -70 67 -43 Q73 -17 7 -21Z',RED,4)
                        self.p('M10 -25 Q50 -47 54 -33 Q49 -27 10 -25',WINE,1.8)
                        self.s('M26 -45 Q40 -55 50 -50',WHITE,3)
                        self.star(55,-2,8,10)
                self.bell(0,-26,1.43)
        with self.at(0,92,6):
            self.p('M-88 -44 L79 -45 67 46 -61 48Z',PINE,5)
            self.p('M-86 -43 L43 -42 36 46 -61 47Z',MINT,4)
            self.p('M-43 -44 L-6 -44 -4 46 -32 47Z',RED,3)
            self.p('M48 -43 L71 -44 63 45 49 46Z',WINE,2.8)
            self.p('M-89 -48 H83 L80 -34 -88 -32Z',BRASS,3.5)
            self.s('M-74 -25 L-64 18 M-49 37 L20 36',CREAM,4,.75)
            self.star(17,0,12,16)
            self.glint(-52,8,8)
            self.pearl(-23,4,18,RED)
            self.gem(-23,3,10,GOLD)

    def drum(self):
        # A high-stepping guardsman. Crossed lacing keeps his drum taut.
        self.strand('M-28 80 L-64 107 M30 75 L41 107',NAVY,22)
        for side in (-1,1):
            with self.at(-66 if side<0 else 44,111,side*21):
                self.p('M-15 -15 H14 L14 -5 Q46 -5 38 17 L-15 17Z',NAVY,4)
                self.p('M-15 8 H39 V18 H-15Z',OCHRE,3)
                self.e(23,-1,6,3,WHITE,0)
        self.p('M-65 64 L-53 7 Q0 -5 48 9 L64 61Z',RED,4)
        self.s('M-29 14 L33 53 M30 15 L-17 48',GOLD,8)
        self.p('M-47 -63 C-80 -64 -92 -24 -65 -19 Q-90 13 -37 14 H49 Q81 4 66 -17 C91 -44 63 -60 48 -66Z',CREAM,4)
        self.p('M-49 -72 Q-64 -47 -55 -13 Q-57 23 0 23 Q51 24 57 0 L55 -70Z','#f5ba79',4)
        self.p('M-22 -4 H30 V20 L-22 21Z',INK,2)
        self.p('M-17 -1 H25 V14 H-17Z',WHITE,2.7)
        self.s('M-4 -1 V13 M12 -1 V13 M-15 7 H23',INK,2.2)
        for side in (-1,1):
            with self.at(3,0,0,side,1):
                self.eye(27,-31,12,1,True)
                self.dot(43,-13,9,RED,.82)
                self.p('M0 -9 C21 -29 28 4 53 -12 C42 9 17 6 0 -9',NAVY,3)
        self.p('M-5 -26 L12 -26 15 -8 3 -2 -6 -8Z',OCHRE,3)
        self.s('M-1 -22 V-12',CREAM,3)
        with self.at(0,-62,-6):
            self.p('M-61 5 L-74 -57 Q-72 -76 1 -74 Q74 -78 74 -53 L61 5Z',NAVY,5)
            self.p('M-72 -53 Q0 -65 74 -53 L72 -44 Q0 -53 -70 -44Z',GOLD,2.6)
            self.p('M-60 2 Q-3 -15 62 2 Q79 13 54 14 Q16 9 -55 15 Q-72 12 -60 2',INK,3)
            self.p('M-65 -19 Q0 -26 66 -18 L62 -5 Q0 -14 -62 -5Z',RED,3)
            for side in (-1,1):
                self.pearl(44*side,-15,4)
            self.p('M-8 -29 C-1 -73 -76 -66 -49 -119 Q-35 -99 -20 -108 Q-23 -90 -8 -94 '
                   'Q24 -78 1 -28Z',RED,3.6)
            self.s('M-39 -94 Q-31 -80 -17 -76',PINK,4)
            self.star(1,-26,22)
            self.glint(-52,-37,7)
        self.p('M-57 42 H56 V90 Q-3 112 -56 89Z',PINE,4)
        self.s('M-54 51 L-39 91 -22 57 -1 94 18 56 36 90 53 51',GOLD,5)
        self.p('M-60 82 Q0 103 59 82 V95 Q0 118 -60 95Z',RED,4)
        self.e(0,41,62,17,BRASS,4)
        self.e(0,40,56,12,CREAM,2.6)
        for side in (-1,1):
            with self.at(0,0,0,side,1):
                self.strand('M51 19 Q67 62 88 40',RED,23)
                self.p('M31 19 Q51 -8 76 18 L70 29 L37 30Z',GOLD,4)
                self.s('M42 22 L42 28 M54 19 L54 29 M66 20 L66 26',OCHRE,4)
                with self.at(83,32,-63 if side==1 else -92):
                    self.strand('M0 18 V-62',OCHRE,8)
                    self.pearl(0,-64,11,RED)
                self.paws(84,33,1.12,CREAM)

    def post(self):
        # A scarf blowing behind the bird follows the curve of the mail.
        self.p('M-44 13 Q-98 28 -138 -54 L-116 -44 -108 -66 Q-92 -6 -48 -17Z',RED,4)
        self.s('M-115 -18 L-98 -29 M-104 -7 L-91 -18',WHITE,5)
        self.e(-33,91,30,16,BRASS,4,-12)
        self.e(42,86,31,16,BRASS,4,17)
        self.p('M-57 -15 Q-107 100 -6 96 Q90 90 43 -11Z',self.c,5)
        self.e(6,47,44,44,CREAM,2)
        self.p('M-57 -8 Q-29 43 38 70 L44 56 Q-16 30 -40 -15Z',OCHRE,3.6)
        self.p('M17 43 Q53 27 72 40 L67 80 Q31 92 17 76Z',OCHRE,4)
        self.p('M15 43 Q51 23 72 39 Q54 77 15 43Z',BRASS,3)
        self.pearl(44,53,6,PINE)
        self.p('M-64 -5 Q-121 8 -95 48 Q-83 58 -47 11Z M49 10 Q78 20 85 -39 Q109 -44 111 -15 Q113 26 57 36Z',self.c,5)
        self.p('M-59 -18 Q-76 12 -33 18 Q39 28 66 -3 L59 -24Z',RED,5)
        self.s('M-43 2 Q-8 14 31 2',GOLD,4)
        self.bell(-43,18,1.23)
        self.p('M-79 -42 C-91 -127 52 -143 71 -61 Q94 2 8 4 Q-65 6 -79 -42',self.c,5)
        self.p('M-61 -39 Q-55 -91 0 -57 Q51 -97 63 -47 Q75 -4 8 -4 Q-62 0 -61 -39Z',CREAM,2)
        self.eye(-25,-36,14,-1)
        self.eye(36,-40,13,1)
        self.p('M-10 -27 Q2 -41 23 -29 L7 -14Z',BRASS,3)
        self.s('M-10 -27 L5 -25 21 -29',PLUM,2.4)
        self.e(-42,-20,9,4,PINK,0)
        self.e(53,-25,7,4,PINK,0)
        with self.at(-16,-85,-14):
            self.p('M-55 6 C-111 -38 -42 -67 29 -55 Q83 -46 75 -22 Q67 0 55 3Z','#287ed1',5)
            self.p('M-59 -12 Q0 -27 61 -9 V5 Q0 -7 -58 5Z',RED,4)
            self.p('M-37 5 Q56 -10 91 6 Q68 30 20 20 Q1 14 -37 5',NAVY,4)
            self.s('M-26 5 Q42 -1 75 7',GOLD,3)
            self.wing(-7,-22,-.55,0,BRASS)
            self.wing(4,-22,.55,0,BRASS)
            self.star(1,-24,15)
        with self.at(104,-47,27):
            for deg,c in ((-23,AQUA),(0,CREAM)):
                with self.at(deg=deg):
                    self.p('M-35 -22 H35 V22 H-35Z',c,4)
                    self.s('M-33 -18 L0 6 33 -18 M-33 20 L-10 0 M33 20 L10 0',WINE,2.5)
            self.pearl(0,5,9,RED)
        self.holly(73,-15,4,.74)


    def wheel(self,x,y,r):
        with self.at(x,y,0,r/38):
            self.e(0,0,38,38,NAVY,5)
            self.e(0,0,31,31,RED,3)
            self.s('M-33 -2 Q-32 -28 -3 -33',WHITE,3)
            for i in range(8):
                with self.at(deg=45*i):
                    self.s('M0 0 V-27',GOLD,5)
            self.pearl(0,0,12,OCHRE)

    def train(self):
        # Snow puffs up the chimney of the wind-up railway engine.
        self.p('M42 -99 Q10 -114 -14 -92 Q-46 -99 -28 -120 Q-66 -120 -51 -149 '
               'Q-36 -166 -18 -145 Q-7 -160 7 -138 Q26 -143 28 -124 Q51 -126 54 -105Z',AQUA,4)
        self.s('M-45 -142 Q-38 -154 -24 -144 M-18 -127 Q-16 -136 -8 -135',WHITE,6)
        self.p('M-143 42 L-141 -74 H-28 V50Z',RED,5)
        self.p('M-126 -62 H-57 V-1 H-126Z',BRASS,4)
        self.p('M-118 -51 H-65 V-10 H-118Z',NAVY,3)
        self.s('M-110 -30 L-97 -43 M-108 -18 L-85 -43',AQUA,6,.75)
        self.p('M-156 -72 Q-155 -98 -128 -98 H-42 Q-21 -98 -14 -72Z',PINE,5)
        self.p('M-155 -86 Q-148 -104 -120 -102 L-46 -102 Q-14 -100 -16 -89 Q-30 -80 -50 -91 '
               'Q-63 -71 -79 -88 Q-92 -81 -103 -89 Q-129 -92 -135 -83 Q-151 -76 -155 -86Z',WHITE,3)
        self.holly(-124,-85,-24,.73)
        self.p('M-155 31 H123 V71 L-129 63 L-155 53Z',WINE,5)
        self.s('M-148 43 H109',GOLD,6)
        self.p('M28 -41 L13 -99 H82 L65 -36Z',NAVY,5)
        self.p('M11 -114 H83 Q93 -114 89 -95 H6 Q1 -114 11 -114',BRASS,4)
        self.s('M17 -107 H67',WHITE,4)
        self.s('M27 -79 H72',RED,8)
        self.p('M-56 -29 H80 V47 H-56 Q-89 4 -56 -29Z',self.c,5)
        self.p('M-38 -28 Q-68 6 -36 47 H-18 Q-49 7 -19 -28Z',BRASS,3)
        self.bell(-8,-40,1.32)
        self.wheel(-100,60,46)
        self.wheel(-18,65,37)
        self.wheel(53,69,28)
        self.strand('M-112 70 L-31 78 44 78',CREAM,11)
        for x,y in ((-112,70),(-31,78),(44,78)):
            self.pearl(x,y,8,BRASS)
        self.p('M69 53 L127 38 163 79 88 99 50 83Z',RED,4)
        self.s('M67 76 L85 92 M80 67 L101 89 M97 61 L117 84 M115 57 L134 78 M130 56 L147 75',GOLD,5)
        self.e(67,-1,67,65,PINE,5)
        self.e(76,0,60,62,BRASS,4)
        self.e(78,0,51,54,CREAM,3.2)
        self.s('M24 -16 Q31 -41 53 -48',WHITE,4)
        self.s('M0 1 Q-2 -27 19 -40',MINT,4)
        self.eye(58,-2,13,-1)
        self.eye(108,-7,12,1)
        self.p('M58 16 Q86 27 114 11 Q111 37 90 41 Q68 41 58 16Z',INK,2.5)
        self.p('M74 34 Q87 24 102 32 Q94 43 74 34',PINK,0)
        self.pearl(85,8,11,RED)
        self.e(42,-56,22,19,NAVY,4)
        self.star(46,-58,14)
        self.glint(33,-67,7)

    def kite(self):
        # Folded tips run into a red paper star, with trailing paper bows.
        self.p('M-53 -35 Q-96 -12 -127 51 L-138 24 -168 33 Q-151 -19 -93 -44Z',PINK,4)
        self.p('M39 -22 Q113 -12 139 -55 L141 -33 167 -41 Q146 -2 69 11Z',RED,4)
        self.s('M-151 20 Q-145 1 -128 -12 M137 -15 L146 -20',WHITE,3)
        self.strand('M-20 23 C-170 34 -44 188 -148 127 C-174 109 -184 158 -157 153',BRASS,9)
        self.strand('M48 38 C31 107 128 51 95 123 Q73 163 24 133',MINT,12)
        for x,y,rot,c in [(-87,80,12,AQUA),(-128,139,15,RED),(71,87,42,PINK),(62,141,-75,RED)]:
            with self.at(x,y,rot):
                for side in (-1,1):
                    with self.at(s=side,sy=1):
                        self.p('M0 0 Q8 -14 26 -14 L21 -3 29 11 Q13 9 0 0',c,3.6)
                        self.s('M1 -1 L16 -5',WHITE,2.4)
                self.pearl(0,0,8)
        with self.at(2,-32,9):
            self.p('M0 -126 L39 -45 134 -37 63 25 84 115 0 68 -84 115 -63 25 -134 -37 -39 -45Z',GOLD,5)
            for i in range(5):
                with self.at(deg=72*i):
                    self.p('M0 -114 L34 -39 0 -4 -34 -39Z',self.c,2.6)
                    self.p('M0 -107 L30 -40 0 -9Z',WINE,0,glow=False,opacity=.86)
                    self.p('M0 -93 L10 -66 0 -70 -10 -66Z',WHITE,0)
                    self.p('M0 -64 L20 -39 0 -33 -20 -39Z',GOLD,2.4)
                    self.pearl(0,-123,7.5)
                    self.s('M-15 -70 L-24 -51',WHITE,3)
            self.e(0,-3,57,56,BRASS,4)
            self.e(0,-3,49,50,'#a53773',3.6)
            self.p('M-46 0 Q-29 -36 0 -18 Q18 -35 46 0 Q40 45 0 44 Q-42 42 -46 0Z',CREAM,0)
            self.eye(-22,1,13,-1)
            self.p('M10 4 Q22 -20 35 -1 Q24 -6 12 8Z',INK,2)
            self.p('M-9 12 Q3 18 14 10 Q3 34 -9 12Z',RED,3)
            self.e(33,12,8,4,PINK,0)
            self.e(-36,14,7,4,PINK,0)
            self.gem(0,-32,10,AQUA)
            self.glint(-35,-36,10)
            self.glint(38,32,8)

    def dancer(self):
        # The winding key catches the end of the squirrel's enormous tail.
        self.p('M-14 78 Q-92 89 -125 54 L-111 58 Q-174 19 -161 -33 L-154 -18 '
               'C-170 -121 -64 -147 -54 -70 Q-46 -30 -91 -41 Q-60 -41 -69 5 Q-81 44 -18 35Z',
               self.c,5)
        self.p('M-142 -59 Q-111 -122 -74 -78 Q-101 -92 -107 -61 Q-91 -69 -90 -62 '
               'Q-98 -56 -100 -30 Q-97 -31 -83 -38 Q-120 -6 -76 40 Q-121 23 -134 -18Z',CREAM,0)
        self.s('M-148 -59 Q-142 -90 -116 -99 M-134 4 Q-128 15 -113 26',WHITE,5,.82)
        self.p('M-75 105 H89 L84 141 Q14 165 -70 142Z','#673e96',5)
        self.p('M-70 130 Q6 151 85 129 V144 Q14 168 -71 145Z',GOLD,3)
        self.e(6,106,84,20,BRASS,4)
        self.e(6,105,67,12,RED,2)
        for x in (-50,-25,38,61):
            self.pearl(x,133-abs(x)*.14,5,AQUA)
        self.star(7,137,16)
        self.strand('M0 37 L-7 80 9 99 M19 41 L71 63 116 36',CREAM,16)
        for x,y,d in [(3,94,-35),(117,34,59)]:
            with self.at(x,y,d):
                self.p('M-12 -14 Q0 2 12 -14 V11 Q10 21 0 19 Q-14 17 -12 -14',PINK,3)
                self.s('M-9 -19 L8 -9 M8 -18 L-9 -9',WINE,4)
        self.strand('M-6 14 L-72 24',GOLD,9)
        for dy in (-12,12):
            self.e(-86,25+dy,16,14,BRASS,3.5)
            self.e(-87,25+dy,8,7,WINE,2.5)
        self.p('M-15 -24 Q-4 8 -26 28 L38 28 Q24 5 47 -20Z','#b456bf',4)
        self.strand('M25 -9 Q78 0 99 -46 M-3 -6 Q-48 18 -76 -13',self.c,14)
        for x,y,deg in [(102,-48,29),(-80,-15,-36)]:
            with self.at(x,y,deg):
                self.paws(0,-5,.88,CREAM)
                self.e(0,5,14,6,GOLD,2.8)
        self.p('M-24 10 Q-65 10 -76 42 Q-62 56 -46 51 Q-32 69 -14 59 Q6 70 23 59 '
               'Q44 69 56 53 Q73 59 86 43 Q74 19 38 11Z',PINK,4)
        for i in range(-2,3):
            with self.at(i*15+6,12,-24*i):
                self.p('M-13 0 Q-22 34 0 41 Q23 34 14 0', '#eb4081',2.6)
                self.gem(0,26,6,CREAM)
        self.p('M-20 5 Q8 10 32 4 L40 19 Q6 29 -30 19Z',MINT,3.5)
        self.star(6,14,11)
        with self.at(14,-66,-9):
            for side in (-1,1):
                with self.at(s=side,sy=1):
                    self.p('M26 -30 Q34 -66 65 -82 L60 -69 71 -75 Q82 -34 60 -8Z',self.c,4)
                    self.e(54,-43,10,21,PINK,2.5,25)
            self.p('M-63 1 C-74 -75 74 -69 64 -1 L75 -4 70 9 79 10 Q59 49 5 51 Q-50 49 -79 16 '
                   'L-69 12 -78 -2Z',self.c,4.5)
            self.p('M-67 15 Q-28 -2 -2 19 Q27 -2 67 14 Q9 79 -67 15',CREAM,0)
            self.p('M-43 -34 C-21 -83 25 -56 28 -35 Q23 -37 15 -37 Q-4 -13 -26 -18 Q-15 -21 -12 -36Z',self.c,3)
            self.face(3,1,1.33,'fur')
            self.p('M-7 25 Q4 31 14 24 L10 34 H-2Z',WHITE,2.4)
            self.s('M4 27 L4 34',INK,1.8)
            self.bloom(32,-40,18,PINK,6,24)
            self.glint(27,-46,9)
            self.pearl(-59,24,10,AQUA)
        self.bell(17,-9,.9)


    def rocker(self):
        # Lacquered carousel pony suspended above a carved, curved rocker.
        self.p('M-56 -5 Q-121 -72 -141 -3 Q-152 27 -178 16 Q-167 40 -144 38 '
               'Q-162 58 -171 44 Q-143 80 -114 44 Q-115 58 -133 67 Q-95 66 -98 33 '
               'Q-92 8 -67 21Z',self.c,5)
        self.p('M-80 -9 Q-116 -34 -126 0 Q-135 23 -147 21 Q-125 27 -112 5 Q-122 42 -141 48 '
               'Q-113 46 -108 15 Q-104 1 -80 -9Z',AQUA,0)
        self.s('M-134 -7 Q-122 -31 -99 -27',WHITE,5)
        self.strand('M-26 16 L-26 102 M-27 75 L17 105',BRASS,13)
        for x,y,deg in [(-55,31,4),(42,31,-4)]:
            with self.at(x,y,deg):
                self.p('M-18 -9 L-8 58 14 61 22 -10Z','#d69875',4)
                self.p('M-11 44 H15 L21 65 H-11Z',NAVY,4)
        self.p('M-88 12 Q-89 -28 -47 -28 Q20 -16 32 -71 L74 -64 Q84 -20 63 18 '
               'Q51 52 3 51 Q-73 67 -88 12Z',CREAM,5)
        for x,y,deg in [(-68,11,29),(45,18,-25)]:
            with self.at(x,y,deg):
                self.p('M-16 -7 Q-27 11 -12 32 L-12 71 L11 73 L18 11 Q24 -13 9 -17',CREAM,4)
                self.p('M-14 54 L14 54 22 73 -15 73Z',NAVY,4)
                self.s('M-9 48 H11',BRASS,6)
                self.s('M-8 61 L-8 65',WHITE,3)
        self.p('M-60 -23 Q-31 -31 10 -38 L12 13 Q-19 38 -53 23Z',BRASS,3.7)
        self.p('M-56 -26 Q-27 -32 6 -37 L5 9 Q-21 29 -47 18Z',RED,3)
        self.star(-22,1,12,14)
        self.p('M-66 -23 Q-66 -46 -48 -39 Q-20 -29 4 -48 Q14 -54 19 -34 Q-24 -9 -66 -23',WINE,4)
        with self.at(74,-69,9):
            self.p('M-40 -32 Q-81 -50 -103 -1 Q-92 -9 -81 -6 Q-77 23 -98 29 Q-84 49 -58 24 '
                   'Q-64 38 -78 50 Q-22 52 -10 -5Z',self.c,4)
            self.s('M-90 -16 Q-55 -38 -61 -2 Q-66 27 -81 30',AQUA,6)
            self.p('M-47 29 Q-76 -12 -49 -46 L-59 -89 Q-36 -87 -20 -60 L6 -60 '
                   'Q19 -90 37 -88 L37 -47 Q56 -35 62 -6 Q102 5 82 38 Q63 65 16 48 Q-29 55 -47 29Z',
                   CREAM,4.8)
            self.p('M-50 -74 L-42 -52 -30 -56Z M16 -54 L29 -74 29 -48Z',PINK,2)
            self.p('M34 -31 Q15 -38 -3 -24 Q-28 -7 -46 -15 Q-39 -19 -37 -28 Q-63 -14 -75 -23 '
                   'Q-64 -66 -17 -69 Q24 -75 34 -31Z',self.c,4)
            self.p('M11 -46 Q-38 -60 -49 -34 Q-27 -50 -1 -39 Q-11 -26 -33 -22 Q-1 -18 11 -46',AQUA,0)
            self.s('M-50 -49 Q-33 -63 -14 -60',WHITE,5)
            self.p('M21 39 C0 13 42 -11 76 6 Q102 24 76 44 Q48 60 21 39Z','#f8b594',3)
            self.p('M28 -41 Q13 1 19 42 L29 47 Q22 9 40 -34Z',RED,3)
            self.p('M-40 27 Q-12 40 21 20 L24 32 Q-2 52 -39 38Z',WINE,2.8)
            self.pearl(18,27,8)
            self.eye(-7,0,17,-1)
            self.eye(48,-14,9,1)
            self.e(-29,15,10,5,PINK,0)
            self.e(68,15,6,4,INK,0,-25)
            self.s('M46 25 Q53 38 67 29',PLUM,4)
            self.holly(-46,-29,-20,.91)
        self.bell(42,-7,1.2)
        self.p('M-153 55 Q-110 97 -10 95 Q101 100 148 52 Q145 121 6 125 Q-138 123 -153 55Z',RED,5)
        self.s('M-135 79 Q-105 111 -4 112 Q92 111 132 76',GOLD,6)
        for x in (-132,-83,0,82,130):
            self.pearl(x,110-.0017*x*x,6,BRASS)
        self.gem(0,111,12,MINT)

    def sleigh(self):
        # The curls of the runner and cut-paper wing oppose the scowl.
        with self.at(-3,5,-8):
            self.wing(24,-23,1.34,-34,AQUA)
            self.p('M-131 18 H87 L92 48 H-111Z',PINE,4)
            self.strand('M-78 32 L-98 75 M-46 30 L-78 76 M48 25 L25 76 M78 31 L49 76',BRASS,11)
            self.strand('M-157 59 Q-132 84 9 82 C105 82 147 78 162 53 Q178 21 149 16 Q124 11 131 37 Q135 48 149 38',BRASS,15)
            self.pearl(68,80,8,RED)
            self.p('M-130 -60 Q-81 -91 -61 -76 Q-33 -102 -7 -75 Q31 -72 30 -36 '
                   'Q-6 17 -91 -8Z',PINE,4)
            self.s('M-117 -57 Q-94 -73 -78 -65 M-69 -72 Q-43 -95 -20 -76',MINT,5)
            for x,y,rot,c,b in [(-99,-56,-18,WINE,AQUA),(-43,-82,4,MINT,GOLD),(-1,-50,28,NAVY,PINK)]:
                with self.at(x,y,rot):
                    self.p('M-27 -19 H28 V29 H-27Z',c,4)
                    self.p('M-32 -30 H32 V-12 H-32Z',c,3)
                    self.p('M-7 -30 H7 V29 H-7Z',b,2.6)
                    self.p('M0 -28 Q-30 -28 -24 -43 Q-18 -57 0 -33 Q20 -54 25 -42 Q30 -27 0 -28',b,3)
                    self.pearl(0,-31,6,RED)
            self.p('M-151 -61 Q-117 -78 -77 -38 Q-33 -2 -2 -53 Q20 -90 84 -69 Q131 -57 132 -12 '
                   'Q141 45 87 53 L-68 52 Q-112 50 -123 4 Q-132 -43 -151 -61Z',self.c,5)
            self.p('M-153 -67 Q-118 -85 -78 -47 Q-48 -23 -17 -46 L-20 -28 Q-57 -7 -94 -38 Q-115 -56 -151 -55Z',GOLD,3)
            self.p('M-112 19 Q-75 41 57 33 Q119 28 131 6 Q124 50 85 54 L-72 54 Q-103 50 -112 19Z',WINE,3)
            self.s('M-96 34 Q-55 53 57 43 Q105 42 117 27',GOLD,5)
            self.s('M-4 -34 Q17 -76 73 -61',PINK,7)
            self.s('M12 -43 Q17 -51 30 -54',WHITE,4)
            self.wing(-62,3,-1.44,18,AQUA)
            self.star(-67,4,24,10)
            self.p('M53 -21 Q18 -45 8 -13 Q7 17 31 17 Q39 37 72 28 Q101 26 107 2 '
                   'Q118 -53 67 -19Z',CREAM,2.5)
            self.eye(34,-4,15,-1,True)
            self.eye(92,-8,13,1,True)
            self.p('M46 12 Q62 25 81 8 Q62 16 46 12Z',INK,3.6)
            self.pearl(65,0,12,RED)
            self.e(15,10,9,5,PINK,0,-16)
            self.e(111,4,7,4,PINK,0,-19)
            self.bell(66,-69,1.53)
            self.holly(93,-64,14,.84)
            self.glint(-80,-9,9)
            self.star(-131,50,11,20)
            self.glint(-156,26,10)


if __name__ == '__main__':
    for name, colour, iris, expression in [
        ('parcel', '#642d93', MINT, 1),
        ('drum', NAVY, AQUA, 0),
        ('post', '#27477e', NAVY, 1),
        ('train', MINT, PINE, 3),
        ('kite', '#e84342', '#be54f1', 2),
        ('dancer', '#e68736', '#9249e6', 2),
        ('rocker', '#1786ba', AQUA, 2),
        ('sleigh', RED, '#147dc4', 0),
    ]:
        Toy(name,colour,iris,expression).render(False)

