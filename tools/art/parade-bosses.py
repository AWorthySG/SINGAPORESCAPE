"""Orchard Night Parade. Run with Python 3, CairoSVG and Pillow.
Each boss has an idle and a singing face. Shared joints, inks and light
come from the Monsoon drawing tools. All paths are in illustration space.
"""
import json
from math import cos, sin, radians
from pathlib import Path
import runpy

from PIL import Image

art = runpy.run_path(str(Path(__file__).with_name('monsoon-hunts.py')))
OUT = art['ROOT'] / 'assets' / 'creatures'
INK, GOLD, IVORY, SHINE = (art[k] for k in ['INK', 'GOLD', 'IVORY', 'SHINE'])
CHERRY, RUBY, ROSE = '#ad1841', '#f23147', '#f685a1'
IRIS, JADE, MINT = '#7855ca', '#0a9b8f', '#40eade'
BRASS, COOKIE, CRUST = '#ea942a', '#ee9441', '#914029'
ICE, SNOW, SKY = '#91ccea', '#f5fbff', '#4197de'
PLUM, TEAL = '#522768', '#125465'


class Parade(art['Paint']):
    def __init__(self, name, colour):
        super().__init__(dict(id='parade_' + name, name=name, color=colour, shape=name), True, 2)

    def sing(self, x, y, paint):
        # Store the second face outside the still. It goes into the rig
        # with the same neck joint, even if more layers go in front.
        self.part('head', x, y)
        paint(False)
        start = len(self.svg)
        paint(True)
        self.roar = (x, y, self.svg[start:])
        del self.svg[start:]

    def star(self, x, y, radius, c=GOLD, n=5, tilt=0):
        with self.at(x, y, tilt, radius/24):
            points = []
            for i in range(n*2):
                a = radians(i*180/n)
                r = 24 if i % 2 == 0 else 11
                points.append(f'{sin(a)*r:.3f} {-cos(a)*r:.3f}')
            self.p('M'+' L'.join(points)+' Z', c, 3)
            self.glint(-3, -5, 7)

    def gum(self, x, y, c):
        with self.at(x, y):
            self.p('M-13 0 Q-12 -23 0 -23 Q13 -23 13 0 Q2 7 -13 0Z', c, 2.8)
            self.dot(-4, -15, 3)
            self.dot(-8, -8, 1.3)
            self.dot(4, -5, 1.5, IVORY, .7)
            self.dot(6, -12, 1.4, IVORY, .7)

    def marzipan(self):
        self.a = JADE
        self.part('cape', 0, 43)
        self.p('M-67 22 C-120 29 -86 96 -153 124 Q-145 146 -67 142 L-72 153 '
               'Q10 165 85 145 L85 155 Q141 153 168 111 Q118 109 112 69 Q101 21 63 11Z', CHERRY, 5)
        self.s('M-132 125 Q-88 122 -87 82 M93 137 Q127 130 141 117', BRASS, 6)
        for side in [-1, 1]:
            self.part('leg_far' if side == -1 else 'leg_near', 33*side, 99)
            with self.at(33*side, 103, -side*9, side, 1):
                self.p('M-21 -10 Q-34 23 -24 50 Q-20 67 26 59 Q57 42 27 23 L17 -8Z', CRUST, 4)
                self.p('M-21 -10 Q-34 23 -25 43 Q-20 60 24 53 Q53 37 27 18 L17 -8Z', COOKIE)
                self.strand('M-22 36 q3 -11 12 -4 t13 -5 t17 -4 t7 -5', IVORY, 5)
        self.part('limb2', -52, 47)
        self.p('M-48 27 Q-68 11 -103 37 C-154 17 -150 103 -96 79 Q-46 80 -48 27Z', COOKIE, 4)
        self.strand('M-102 36 q9 6 3 13 t2 13 t2 14', SNOW, 5)
        self.part('base', 0, 64)
        self.p('M-53 21 Q-86 55 -62 108 Q-26 138 60 109 Q85 79 53 18Z', CRUST, 4)
        self.e(0, 64, 65, 54, COOKIE)
        self.s('M-52 102 Q-43 85 -31 99 T-6 101 T20 101 T48 97', IVORY, 6)
        self.p('M-64 29 Q-86 39 -74 57 Q-85 72 -64 77 Q-55 90 -34 78 Q-16 85 0 65 '
               'Q29 87 41 75 Q70 84 75 65 Q96 54 71 26Z', IVORY, 4)
        for side in [-1,1]:
            with self.at(0,56,0,side,1):
                self.p('M2 5 Q44 -24 45 -1 Q58 29 40 30 Q20 29 0 17Z', JADE)
                self.s('M7 11 L29 8 M7 12 L24 21', TEAL, 2.4)
        self.pearl(0, 89, 9, RUBY)
        self.part('gem', 0, 66)
        self.gem(0, 66, 15, RUBY)
        self.sing(0, 28, self.mayor_face)
        self.part('limb', 56, 53)
        self.strand('M112 110 L138 -25', GOLD, 11)
        self.pearl(111, 109, 10, JADE)
        with self.at(140,-31,20):
            self.e(0,0,42,42,BRASS,4)
            self.e(0,0,36,36,IVORY,3)
            for i in range(6):
                with self.at(deg=i*60):
                    self.p('M0 0 Q-15 15 -21 26 Q-16 32 -5 33 Q-6 13 0 0', RUBY, 1.3, CHERRY)
            self.dot(-16,-15,7,SHINE,.8)
            self.glint(-25,-21,8)
            self.pearl(0,0,7)
        self.p('M55 43 Q72 28 94 43 Q109 22 124 32 Q151 32 145 58 Q142 89 108 87 Q80 98 55 72', COOKIE, 4)
        self.strand('M89 44 q-10 7 -2 15 t-4 13 t0 13', IVORY, 6)
        self.s('M122 32 Q101 47 119 55 M139 52 L131 56 M139 64 L131 68', CRUST, 3.5)
        return (0, -24, 106)

    def mayor_face(self, roar):
        self.e(0,-16,101,74,CRUST,4)
        self.e(-2,-23,100,73,COOKIE,3)
        self.e(-2,-24,90,63,'none',4,stroke=IVORY)
        for side in [-1,1]:
            self.e(side*65,-3,14,9,'#fa6148',0)
            self.eye(side*41,-17,16,side,roar)
            with self.at(0,0,0,side,1):
                self.p('M20 -48 Q45 -67 62 -43 Q44 -51 30 -39 Q22 -36 20 -48',IVORY,2)
                for k in range(3):
                    self.dot(66+6*(k%2), -10+k*6, 2.1)
        if roar:
            self.e(0,20,22,20,INK,3)
            self.e(0,32,12,5,ROSE,0)
        else:
            self.s('M-19 16 Q-2 44 20 16',CRUST,5)
        for side in [-1, 1]:
            with self.at(0,0,side*(8 if not roar else -10),side,1):
                self.p('M-3 5 Q9 -10 28 4 Q53 25 70 2 Q69 39 28 30 Q-1 25 -3 5Z',IVORY)
                self.s('M9 4 Q23 5 34 17',SHINE,4)
        self.pearl(-1,-1,12, RUBY)
        with self.at(-4,-76,-6):
            self.p('M-58 8 L-80 -59 L-35 -33 L0 -77 L35 -33 L80 -59 L58 8Z',BRASS,4)
            self.p('M-51 0 L-66 -39 L-33 -21 L0 -61 L33 -21 L66 -39 L51 0Z',GOLD,2)
            for x,y,c in [(-79,-51,JADE),(0,-69,RUBY),(79,-51,JADE)]:
                self.gum(x,y,c)
            self.p('M-64 -12 Q0 -28 65 -12 L62 14 Q0 -1 -63 14Z',CHERRY)
            self.s('M-58 -6 Q0 -23 59 -7 M-59 8 Q0 -6 58 7',IVORY,3)
            for x in [-48,-29,29,48]:
                self.pearl(x,-4,5)
            self.star(0,-12,25)

    def clockwork(self):
        self.part('tail', 96, 39)
        self.strand('M94 42 L144 -79', BRASS, 20)
        self.strand('M136 -66 Q106 -109 138 -117 Q164 -122 144 -72 '
                    'Q169 -124 191 -98 Q209 -66 136 -66', GOLD, 14)
        self.pearl(139,-69,13,RUBY)
        self.part('back_far', 80, 57)
        self.strand('M76 57 L79 107', CHERRY, 31)
        self.paws(73, 124, 1.7, BRASS)
        self.part('front_far',-77,47)
        self.strand('M-74 36 L-107 109', CHERRY,35)
        self.paws(-108,116,1.9,BRASS)
        self.part('base',43,42)
        self.e(41,52,105,62,RUBY,4)
        self.s('M-2 79 Q89 134 146 56',GOLD,13)
        for x in range(53,137,21):
            with self.at(x,52,-12):
                self.p('M-19 -12 Q-14 21 2 20 Q16 14 19 -16 L0 -26Z',JADE,3)
                self.s('M-6 4 Q0 15 8 2',GOLD,3)
        self.p('M96 -12 Q123 -31 151 4 Q145 12 154 22 Q131 47 111 21 Q106 12 98 14Z',IVORY)
        self.e(110,7,18,18,BRASS,3)
        self.s('M103 13 L117 0',CRUST,4)
        for name,x,y in [('back_near',119,71),('front_near',16,75)]:
            self.part(name,x,y)
            with self.at(x,y):
                self.p('M-19 0 Q-6 -29 21 -8 L31 36 L-17 50Z',RUBY,4)
                self.e(0,0,18,18,GOLD,3)
                self.pearl(0,0,10,TEAL)
                self.paws(-3,57,2.3,GOLD)
                self.p('M-27 19 Q-3 28 32 15 L35 37 Q27 48 12 44 Q0 55 -15 46 Q-35 49 -27 19Z',IVORY)
        self.part('collar', -36, 43)
        self.p('M-84 40 Q-85 88 -62 109 L-60 94 Q-35 142 -10 83 L-6 101 Q20 82 13 30Z',IVORY)
        for i in range(3):
            self.s(f'M{-60+i*19} 62 l4 27',BRASS,3)
        self.bell(-33,94,1.1)
        self.sing(-27, 26, self.lion_face)
        return (-40, -27, 119)

    def lion_face(self, roar):
        with self.at(-39,-28,-3):
            for side in [-1,1]:
                with self.at(s=side, sy=1):
                    self.p('M59 -39 Q79 -101 128 -83 Q152 -21 88 -1Z',GOLD,4)
                    self.p('M74 -41 Q85 -73 117 -71 Q127 -42 94 -17Z',CHERRY,3)
                    self.s('M89 -41 Q89 -59 109 -51 Q115 -37 97 -34',IVORY,4)
            self.p('M-88 52 Q-136 37 -119 -30 Q-85 -99 0 -92 Q94 -101 112 -43 '
                   'Q151 31 85 61 Q3 103 -88 52Z',RUBY,5)
            self.p('M-29 -75 Q-32 -104 0 -137 Q42 -108 28 -73Z',GOLD)
            self.gem(-1,-108,14,JADE)
            self.e(0,-70,31,31,BRASS)
            self.e(0,-70,23,23,TEAL)
            self.star(0,-70,20)
            for side in [-1,1]:
                with self.at(s=side,sy=1):
                    self.p('M71 22 Q100 -3 122 10 Q134 24 114 34 Q122 65 74 71Z',IVORY)
                    self.s('M87 35 Q104 11 115 24 M87 46 Q107 35 99 51',BRASS,4)
                    self.e(59,-11,49,46,GOLD,4)
                    self.e(59,-11,42,41,TEAL,3)
                    self.e(59,-11,35,34,IVORY,3)
                    self.e(54,-9,25,27,INK,3)
                    self.e(54,-8,19,21,JADE,0)
                    self.e(53,-12,15,16,INK,0,glow=False)
                    self.dot(53-8*side,-20,8)
                    self.dot(53+8*side,-9,3)
                    self.s('M43 4 Q55 16 66 2',IVORY,3)
                    with self.at(63,-49,(-18 if roar else -7)):
                        self.p('M-54 6 Q-64 -14 -41 -16 Q-39 -36 -15 -27 Q-1 -40 14 -28 '
                               'Q57 -32 56 -1 Q54 11 40 8 Q8 -9 -24 11 Q-47 23 -54 6Z',IVORY,4)
                        self.s('M-40 4 Q-19 -16 11 -14 M-25 3 Q-8 -8 11 -6',BRASS,3)
                    for i in range(3):
                        self.pearl(87+i*9,32-i*6,4)
            with self.at(y=19 if roar else 0):
                self.p('M-77 41 Q-62 107 0 108 Q68 100 77 41Z',RUBY,4)
                self.p('M-60 50 Q-46 93 0 92 Q43 90 59 50Z',INK,3)
                self.p('M-27 83 Q-11 64 2 74 Q29 65 31 82 Q10 95 -27 83',ROSE,2)
                self.s('M-49 88 Q-2 115 46 87',GOLD,4)
            self.p('M-74 38 L-65 68 L-47 83 L-43 71 Q1 78 44 70 L49 82 L64 67 L72 42Z',IVORY,4)
            self.s('M-43 60 L-43 71 M-15 59 L-15 72 M15 59 L15 72 M43 60 L43 70',INK,3)
            self.p('M0 18 Q31 -1 50 26 Q88 14 90 38 Q85 66 41 59 Q0 65 -42 59 Q-91 66 -90 37 Q-88 17 -53 29 Q-31 1 0 18Z',GOLD)
            self.e(0,27,37,26,CHERRY,4)
            for side in [-1,1]:
                self.e(19*side,29,9,7,INK,0,19*side)
                self.pearl(65*side,41,9,JADE)
            self.e(-6,14,10,5,SHINE,0,-15)

    def aurora(self):
        self.a = SKY
        self.part('tail', 83, 61)
        self.p('M67 59 Q91 23 124 17 Q146 13 149 -14 C188 32 152 77 77 80Z', SNOW, 4)
        self.s('M102 57 Q146 49 150 18', ICE, 5)
        for name, x, y, deg in [('back_far', 65, 92, -11), ('front_far', -50, 84, 15),
                                 ('back_near', 94, 78, -17), ('front_near', -10, 94, 3)]:
            self.part(name, x, y)
            with self.at(x, y, deg):
                self.p('M-23 -3 Q-21 -30 12 -24 Q32 -18 23 9 Q12 24 11 62 L-14 66 Q-6 23 -23 -3Z',
                       SNOW if 'near' in name else ICE, 4)
                self.p('M-13 53 L10 51 L13 70 Q-1 85 -31 76 Q-35 66 -13 53Z',TEAL,3)
                self.s('M-12 68 L-14 77',INK,3)
                self.p('M-17 44 Q-3 47 14 41 L15 55 Q-3 63 -17 58Z',GOLD,2.7)
                self.pearl(-10,54,6,ROSE)
        self.part('base',20,49)
        self.p('M-65 26 Q-31 -11 3 14 C137 -4 136 87 92 105 Q27 126 -40 108 Q-89 97 -65 26', SNOW, 4)
        self.part('cape',-23,35)
        self.p('M-22 19 C37 -21 90 46 136 21 Q119 46 95 44 C144 77 166 36 189 28 '
               'Q178 117 74 112 C25 108 9 86 -38 91Z',IRIS,4)
        self.p('M-34 23 Q8 -8 73 25 Q44 17 34 31 Q68 27 98 63 Q133 97 173 58 '
               'Q137 129 56 97 Q39 82 6 80 L-38 89Z',JADE,2.6)
        self.s('M62 52 Q84 61 101 85 Q120 102 148 82 M13 66 Q42 62 61 77',MINT,4)
        for x,y,r in [(63,95,11),(106,88,8),(155,79,6),(126,41,5),(147,18,10)]:
            self.glint(x,y,r)
        self.star(45,55,15,SNOW)
        self.part('collar',-33,41)
        self.p('M-86 23 Q-121 52 -79 63 Q-101 84 -70 90 L-74 105 Q-45 104 -42 126 '
               'Q-12 110 -5 91 Q19 86 17 67 Q48 45 15 27Z',SNOW,4)
        self.s('M-91 47 Q-71 75 -42 78 Q-6 78 20 43',TEAL,13)
        self.s('M-91 47 Q-71 75 -42 78 Q-6 78 20 43',GOLD,7)
        for x,y in [(-76,62),(-59,73),(-26,74),(-7,67),(10,54)]:
            self.pearl(x,y,5,IRIS)
        self.part('gem',-42,85)
        self.star(-42,85,23, GOLD, 8)
        self.gem(-42,86,10, MINT)
        self.sing(-29,31,self.deer_face)
        return (-36,-15,99)

    def deer_face(self, roar):
        with self.at(-34,-8,-6):
            for side in [-1,1]:
                with self.at(s=side,sy=1):
                    # An asymmetric strand of baubles wraps the branching antler.
                    self.p('M26 -36 Q46 -63 62 -91 Q63 -109 50 -123 Q42 -138 59 -132 Q75 -129 77 -116 '
                           'Q90 -141 79 -164 Q82 -179 96 -162 Q111 -144 91 -102 '
                           'Q124 -108 126 -146 Q143 -164 145 -133 Q148 -98 83 -86 '
                           'Q116 -69 149 -113 Q166 -118 155 -98 Q144 -67 98 -65 '
                           'Q60 -66 56 -33Z',BRASS,4)
                    self.s('M46 -55 Q91 -109 92 -146 M85 -96 Q127 -104 134 -123 M71 -83 Q108 -66 133 -90',GOLD,5)
                    self.s('M48 -123 Q77 -69 124 -92 Q148 -105 144 -126',TEAL,3)
                    for i, (x,y,drop) in enumerate([(52,-122,14),(76,-96,18),(104,-86,24),(136,-99,30)]):
                        self.s(f'M{x} {y} v{drop}',INK,2.8)
                        self.s(f'M{x} {y} v{drop}',IVORY,1.3)
                        self.pearl(x,y+drop,7.5,[ROSE,MINT,GOLD,IRIS][(i+side)%4])
                    self.star(88,-159,14, SNOW if side < 0 else GOLD)
                    self.p('M52 -26 Q100 -52 149 -31 Q104 30 61 2Z',SNOW,4)
                    self.p('M71 -18 Q98 -36 131 -27 Q95 -1 75 -5Z',ROSE,1.8)
                    self.s('M77 -10 L111 -24',IVORY,2)
                    self.bell(107,1,.58)
            self.p('M-78 -13 C-83 -90 58 -108 78 -21 Q81 -3 95 5 L79 7 '
                   'Q97 26 73 32 Q46 60 0 64 Q-56 63 -84 29 Q-90 22 -78 10 L-92 7Z',SNOW,4)
            self.p('M-61 -50 C-37 -112 -10 -81 16 -106 Q17 -94 12 -88 Q35 -89 52 -108 '
                   'Q64 -79 45 -65 L64 -62 Q37 -32 -16 -50 Q-42 -53 -61 -34Z',ICE,3)
            self.s('M-45 -57 Q-28 -71 -1 -70 Q33 -69 44 -86',SHINE,5)
            self.p('M-67 -31 Q-23 -36 0 -62 Q33 -37 64 -39 Q39 -12 2 -21 Q-32 -13 -67 -31Z',GOLD)
            for i in range(5):
                self.pearl((i-2)*21,-30-(2-abs(i-2))*3,6,IRIS)
            self.gem(0,-40,19,MINT)
            for side in [-1,1]:
                self.eye(39*side,0,17,side,roar)
                self.e(58*side,15,12,6,ROSE,0,0,opacity=.7)
                with self.at(s=side,sy=1):
                    self.s('M48 -8 Q59 -9 62 -17 M51 -3 Q60 -1 67 -9',INK,3)
                    self.dot(67,-1,4)
                    self.dot(72,8,2.7)
                    self.dot(65,9,2)
            self.e(-2,30,30,23,IVORY,1.8)
            if roar:
                self.e(-5,37,12,12,INK,2)
                self.e(-5,44,7,4,ROSE,0)
            else:
                self.s('M-14 33 Q-7 39 -3 31 Q2 38 9 32',TEAL,3)
            self.p('M-18 18 Q-18 9 -2 10 Q16 10 12 21 Q3 32 -6 27 Q-18 24 -18 18Z', RUBY,3)
            self.dot(-10,16,3)

    def midnight(self):
        self.a = '#ffb633'
        self.part('tail',-60,126)
        self.p('M-28 169 Q-156 198 -175 107 Q-186 42 -132 28 Q-89 26 -92 62 Q-110 36 -127 61 '
               'Q-149 113 -63 96Z', JADE, 5)
        self.p('M-121 90 Q-137 60 -105 62 Q-102 54 -86 55 Q-101 48 -87 33 Q-68 12 -91 -26 '
               'Q-95 -12 -106 -10 Q-134 -13 -151 -26 Q-149 0 -131 9 '
               'Q-161 10 -186 -13 Q-197 56 -151 61Z',IRIS,4)
        self.p('M-125 77 Q-161 43 -169 25 Q-132 43 -108 24 Q-100 53 -125 77Z',MINT,2.5)
        self.s('M-143 95 Q-125 141 -63 140',GOLD,7)
        self.part('base',64,50)
        for x,y,angle in [(51,-75,6),(74,-67,13),(99,-51,29),(124,-32,48),(143,-11,64),
                          (150,15,69),(162,45,88),(149,80,100),(136,113,110),(113,136,121),
                          (91,142,142),(65,153,163),(35,155,177)]:
            self.blade(x,y,angle,47,36,IRIS,.4)
        self.p('M-68 -68 C88 -192 229 7 147 114 C84 204 -118 202 -120 126 '
               'C-125 85 -70 80 -20 103 C81 143 149 21 11 -19 L-56 -17Z', JADE, 5)
        self.p('M-61 -60 C62 -102 152 13 120 85 C83 152 -4 155 -83 109 Q-47 93 -21 110 '
               'C95 158 124 3 5 -14 L-63 -6Z', BRASS, 3)
        for x,y,angle in [(49,-40,31),(78,-22,48),(100,0,61),(112,24,76),(115,46,90),
                          (112,71,109),(99,93,128),(80,110,147),(56,119,163),(30,127,175),
                          (2,125,185),(-26,119,194)]:
            with self.at(x,y,angle):
                self.p('M-13 8 L-9 -9 Q3 -17 16 -12 L10 9 Q2 4 -13 8Z',GOLD,2)
        for x,y,angle in [(70,-64,27),(123,-19,62),(142,40,95),(128,101,130),(79,143,159),
                          (20,158,182),(-41,153,188),(-86,134,209)]:
            with self.at(x,y,angle):
                self.scale_rows(-19,0,3,17,MINT)
                self.scale_rows(-9,14,2,17,JADE)
                self.dot(0,-14,3)
        self.part('limb2',110,21)
        self.p('M129 20 Q108 0 92 17 L63 70 Q86 96 108 79 Q142 46 129 20', JADE,4)
        self.gem(113,39,14,ROSE,20)
        self.part('gem',11,58)
        with self.at(11,58):
            self.e(0,0,64,64,BRASS,4)
            self.e(0,0,58,58,GOLD,2)
            self.e(0,0,51,51,PLUM,3)
            for i in range(12):
                with self.at(deg=30*i):
                    self.s('M0 -45 L0 -39',GOLD,4)
                    if i%3==0:
                        self.pearl(0,-57,6,MINT)
            self.star(0,0,37,GOLD,8)
            self.s('M-14 -28 L0 0 L3 -43',INK,4)
            self.pearl(0,0,8,RUBY)
            self.glint(32,-23,10)
            self.glint(-43,38,11)
        self.part('limb',-78,3)
        self.p('M-95 -11 Q-123 20 -81 63 L-56 44 Q-78 2 -64 -16Z',JADE,4)
        self.p('M-105 15 L-72 7 L-60 31 L-104 45Z',GOLD,3)
        self.gem(-86,26,11,IRIS)
        self.paws(-60,53,1.6,MINT,True)
        self.sing(-32,-21,self.dragon_face)
        return (-58, -58, 100)

    def dragon_face(self, roar):
        with self.at(-54,-66,-15):
            for side in [-1,1]:
                with self.at(s=side,sy=1):
                    self.p('M13 -59 Q12 -84 35 -105 Q27 -82 56 -90 Q77 -91 84 -117 Q99 -90 77 -70 '
                           'Q102 -75 107 -95 Q120 -60 92 -44 Q112 -41 121 -50 Q110 -15 80 3 L14 6Z', PLUM,4)
                    self.p('M24 -32 Q11 -44 39 -69 Q59 -82 75 -75 Q46 -55 84 -54 Q89 -40 69 -26Z', IRIS,2.5)
                    self.p('M39 -17 Q83 -41 115 -23 Q103 -16 96 -2 L106 11 Q76 13 66 29 L46 13Z', MINT, 3)
                    self.s('M72 7 L91 -14 M62 -4 L84 -17',TEAL,3)
                    self.p('M19 -41 Q9 -65 40 -91 Q54 -101 56 -126 Q70 -117 58 -93 Q82 -98 89 -117 '
                           'Q96 -90 67 -79 Q55 -74 42 -44Z',GOLD,3)
                    self.s('M34 -58 L51 -84',SHINE,3)
            self.p('M-73 -23 Q-57 -71 -8 -64 Q47 -77 73 -42 Q103 -28 77 3 L93 6 '
                   'Q85 27 51 36 Q46 62 -24 57 Q-93 34 -73 -23Z', JADE,4)
            self.p('M-28 -50 Q9 -97 7 -120 Q39 -99 16 -73 L48 -87 Q35 -43 -10 -33Z',MINT,3)
            self.star(-5,-51,22,GOLD,6)
            for side in [-1,1]:
                self.eye(40*side-5,-8,18,side,True)
                with self.at(-5,0,0,side,1):
                    self.p('M13 -17 Q55 -54 82 -46 Q65 -36 77 -34 Q31 -31 19 -9Z', GOLD, 2.5)
                    self.s('M55 19 Q73 23 81 13 M54 11 L67 9',MINT,3)
            with self.at(-8,0):
                self.p('M-32 40 Q-20 58 -51 73 L-19 74 Q0 109 38 82 Q18 75 22 63 L49 65 L38 37Z', PLUM)
                self.s('M-2 52 Q-8 76 17 80',IRIS,5)
                if roar:
                    self.p('M-46 23 Q-44 74 -4 72 Q28 75 42 22Z',INK,4)
                    self.e(-8,60,19,8,ROSE,0)
                    for side in [-1,1]:
                        with self.at(s=side,sy=1):
                            self.p('M16 25 L34 29 L21 54Z',IVORY,2)
                else:
                    self.p('M-32 24 Q-29 64 -3 60 Q28 62 35 31Z', IVORY,3)
                    self.s('M-29 40 Q-3 57 29 39',INK,3)
                self.p('M-6 0 Q27 -7 44 29 Q16 52 -7 39 Q-51 45 -59 25 Q-43 -8 -6 0Z',MINT,4)
                self.e(-9,12,33,14,TEAL,3)
                for side in [-1,1]:
                    self.e(15*side-10,12,6,4,INK,0,34*side)
                    with self.at(0,0,0,side,1):
                        self.strand('M28 28 C82 19 102 93 128 48 Q133 34 122 29', GOLD, 4)
                        self.pearl(120,29,6, ROSE)
                self.s('M-25 5 Q-13 1 2 4', SHINE, 3.5)

    def publish(self):
        x, y, radius = getattr(self, self.kind)()
        sheet = self.raster(self.svg)
        crop = tuple(round((v+220)*sheet.width/440)
                     for v in (x-radius, y-radius, x+radius, y+radius))
        face = sheet.crop(crop).resize((200,200), Image.Resampling.LANCZOS)
        face.save(OUT/'boss-portraits'/(self.id+'.webp'), lossless=True, method=5)

        # The singing mouth can extend below the chin. Give both poses the
        # same canvas and trim the combined silhouette once for all joints.
        x, y, commands = self.roar
        self.part('head_roar', x, y)
        self.svg.extend(commands)
        box = self.raster(self.svg).getbbox()
        sprite = sheet.crop(box)
        size = 640
        mass = sum(sprite.getchannel('A').histogram()[16:])**.5
        scale = min(.95*size/max(sprite.size), .73*size/mass)
        frame = tuple(round(v*scale) for v in sprite.size)
        offset = ((size-frame[0])//2, size-frame[1]-8)
        still = Image.new('RGBA', (size,size))
        still.paste(sprite.resize(frame, Image.Resampling.LANCZOS), offset)
        still.save(OUT/'bosses'/(self.id+'.webp'), lossless=True, method=5)
        return self.rig(box, frame, offset, size)


if __name__ == '__main__':
    rows = []
    for name, colour in [('marzipan', COOKIE), ('clockwork', CHERRY),
                         ('aurora', SKY), ('midnight', PLUM)]:
        boss = Parade(name, colour)
        rows.append(f'  {boss.id}: {json.dumps(boss.publish())},\n')
    (art['ROOT']/'src/render/paradeRigs.js').write_text(
        '// Generated by tools/art/parade-bosses.py. Joint order runs back to front.\n'
        'export const PARADE_PIVOTS = {\n'+''.join(rows)+'};\n')

