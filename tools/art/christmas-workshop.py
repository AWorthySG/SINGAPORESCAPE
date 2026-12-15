"""Paint Christmas paper crafts and glazed ware from the repository root.

Run python3 tools/art/christmas-workshop.py with Pillow and CairoSVG.
Only the transparent, lossless 160 px stickers ship with the game.
"""
from math import cos, sin, radians
from pathlib import Path
from runpy import run_path

# Use the garden workshop's vector brushes and shared die-cut exporter.
brushes = run_path(str(Path(__file__).with_name('lantern-gardens.py')))
p, l, o, dot, at, shade, ray, star, shine, save, mix = (
    brushes[name] for name in ('body','pen','oval','spot','place','shade',
                               'radial','star','sparkle','save','mix')
)

KEYS = ('santa reindeer elf snowman gingerbread peppermint nutcracker holly bauble sleigh '
        'robin snowflake pudding cracker poinsettia carousel penguin post choir evergreen '
        'polar globe bells star').split()
NAVY = '#1b2849'
CREAM = '#fff0cb'
ICE = '#cbefff'
SNOW = '#fffdf4'
RED = '#e72e46'
WINE = '#a62442'
ROSE = '#ff8b97'
GREEN = '#1b9272'
MINT = '#72dcb2'
PINE = '#115350'
GOLD = '#ffb32b'
BUTTER = '#ffec8d'
BROWN = '#be6c36'
COCOA = '#703543'
BLUE = '#3877c2'
TEAL = '#28adbc'
PLUM = '#773d81'


def cut(d, c=RED, w=2):
    return p(d,shade(c,'bud'),w)


def gild(d, w=2):
    return l(d,'#ad5b31',w+1)+l(d,BUTTER,w)


def cord(d, c, w):
    return l(d,NAVY,w+3)+l(d,c,w)+l(d,mix(c,.6),w*.3)


def bead(x,y,r,c=GOLD):
    return o(x,y,r,r,shade(c),1.45)+dot(x-r*.32,y-r*.42,r*.21)


def gilt_star(x,y,r,a=0):
    return at(star(5,r,r*.54,shade(GOLD,'gold'),1.3),x,y,a)+shine(x-r*.25,y-r*.3,r*.42)


def pearls(x,y,n,dx,dy=0,c=CREAM,r=1.6):
    return ''.join(dot(x+i*dx,y+i*dy,r,c) for i in range(n))


def frost(x=0,y=0,k=1,c=SNOW):
    branch = l('M0 0 V-19 M-5 -15 L0 -10 L5 -15 M-4 -7 L0 -4 L4 -7',c,2.5)
    return at(ray(branch,6)+dot(0,0,4,c),x,y,0,k)


def holly(x=0,y=0,k=1,a=0):
    leaf = cut('M0 0 Q-10 -2 -10 -9 Q-6 -9 -11 -18 Q-2 -15 0 -26 Q2 -14 11 -18 Q7 -9 11 -8 Q9 -1 0 0Z',GREEN,1.55)
    leaf += l('M0 -1 V-18 M0 -6 L-5 -11 M0 -9 L4 -13',MINT,1.6)
    s = at(leaf,a=-55)+at(leaf,a=65)
    s += bead(-5,-3,5,RED)+bead(5,-4,5,RED)+bead(0,2,5,RED)
    return at(s,x,y,a,k)


def bell(x,y,k=1,a=0):
    s = bead(0,-11,4)+bead(0,13,4,RED)
    s += p('M-14 9 Q-10 6 -10 0 Q-11 -13 0 -13 Q11 -13 10 0 Q10 6 14 9 L14 12 H-14Z',shade(GOLD,'gold'),1.8)
    s += l('M-11 7 H11 M-6 -2 L-5 -6',COCOA,1.55)
    return at(s+shine(-4,-6,4),x,y,a,k)


def bow(x,y,k=1,c=RED):
    side = cut('M-2 0 Q-23 -19 -20 -4 Q-21 12 -4 4 L-15 20 L-7 17 L-3 23 L2 2Z',c,1.65)
    side += l('M-13 -3 L-3 1 L-12 3',mix(c,-.45),1.4)
    return at(side+at(side,k=-1,h=1)+bead(0,0,5,GOLD),x,y,0,k)


def pudding():
    s = cut('M-25 11 C-24 -26 21 -27 25 11 Q0 24 -25 11Z',COCOA)
    s += cut('M-24 3 Q-21 -17 0 -18 Q20 -17 24 1 Q20 9 13 2 Q7 -4 5 4 Q3 13 -4 5 L-9 0 Q-20 10 -24 3Z',CREAM,1.6)
    return s+holly(0,-15,.65)+pearls(-13,11,5,6,c=GOLD)


def poinsettia():
    leaf = cut('M0 1 Q-14 -8 0 -30 Q14 -9 0 1Z',RED,1.7)
    leaf += l('M-1 -3 V-21 L-5 -12 M0 -8 L4 -14',ROSE,1.4)
    return (ray(leaf,8,17)+at(ray(leaf,6),k=.67)+bead(0,0,5)
            +ray(bead(0,-6,2.6),5))


def hat():
    s = cut('M-24 3 Q-17 -36 3 -28 Q22 -26 29 -8 L11 -13 L22 4Z')
    s += l('M-16 -8 Q-11 -23 -2 -22',ROSE,3.2)
    s += cut('M-26 -3 Q0 -12 23 -3 L24 7 Q1 1 -26 7Z',SNOW)
    return s+bead(28,-7,8,SNOW)


def santa():
    s = cut('M-24 4 Q-31 18 -19 22 Q-23 29 -12 32 Q0 46 11 32 Q24 30 21 23 Q32 18 23 4Z',SNOW)
    s += o(0,6,22,14,shade('#ffbb86'))+dot(-11,8,2,NAVY)+dot(11,8,2,NAVY)
    s += cut('M0 12 Q-7 10 -12 16 L-20 15 Q-13 29 0 20 Q14 28 20 15 L13 16 Q5 9 0 12Z',SNOW,1.5)
    return s+bead(0,13,5,RED)+at(hat(),0,-2)


def robin():
    s = cut('M-15 8 Q-29 -21 0 -22 Q20 -22 22 -4 L35 -12 L30 5 Q20 20 2 19Z',BROWN)
    s += o(-6,6,14,13,shade('#ff603b'),1.45)
    s += cut('M3 -7 Q22 -8 28 8 Q5 18 3 -7Z',COCOA,1.6)
    s += cut('M-18 -9 L-29 -5 L-17 0Z',GOLD,1.6)
    return s+bead(-10,-10,3.5,NAVY)


def mail():
    s = cut('M-15 -12 H15 V18 H-15Z')+cut('M-19 -11 Q-18 -18 0 -20 Q17 -19 19 -11Z')
    s += p('M-10 -7 H10 V-2 H-10Z',NAVY,1.7)+cut('M-19 15 H19 V21 H-19Z',PINE,1.4)
    return s+gilt_star(0,7,6)+l('M-11 -8 V9',ROSE,1.7)


def bear():
    ears = ''
    for x in [-21,21]:
        ears += bead(x,-14,10,SNOW)+dot(x,-14,5,ROSE)
    face = o(0,1,27,22,shade(SNOW),2.4)
    face += o(0,9,11,9,shade(ICE),1.55)+o(0,5,6,4,NAVY,0)
    face += l('M0 8 Q-2 14 -6 11 M0 8 Q2 14 6 11',NAVY,1.75)
    return ears+face+o(-13,-3,5,4,NAVY,0)+o(13,-3,5,4,NAVY,0)


def horse():
    s = cut('M-12 0 Q-10 -23 -23 -17 L-29 -11 L-25 -6 L-16 -9 L-18 3 L-24 7 L-17 18 L-12 16 L-16 10 L-7 9 Q1 13 10 8 L17 17 L22 13 L16 6 L18 1 Q26 7 29 -4 L18 -7 Q13 -12 4 -7Z',CREAM)
    s += cut('M-21 -17 Q-10 -28 -6 -14 L-3 -5 L-12 -1Z',RED,1.5)
    return s+dot(-21,-12,1.7,NAVY)+cut('M-5 -7 H10 L7 2 L0 6 L-6 1Z',GREEN,1.6)+gilt_star(1,-1,4)


def paper(key):
    if key == 'santa':
        s = cut('M-33 -19 L7 -24 L32 -10 L41 26 L-1 35 L-40 21Z',GREEN)
        s += cut('M-33 -19 L4 -24 L-1 35 L-39 21Z',RED)
        s += gild('M-34 18 L-4 29 L35 23 M-29 -14 L-34 18')
        return s+frost(25,16,.44)+at(santa(),-4,-10,4,.94)+shine(24,-19,6)
    if key == 'reindeer':
        antler = cut('M-11 -12 L-28 -26 L-27 -41 L-23 -38 L-21 -29 L-14 -24 L-16 -37 L-10 -34 L-6 -15Z',BROWN)
        s = antler+at(antler,k=-1,h=1)
        s += cut('M-18 -9 L-36 -19 L-29 -1 L-18 4 L0 33 L17 3 L30 -2 L36 -20 L17 -9Z',BROWN)
        s += cut('M-20 -14 H20 L9 21 L0 32 L-9 20Z','#e5a057')
        s += p('M-20 -14 L0 -3 L20 -14 L0 24Z',shade(CREAM,'bud'),1.45)
        return s+dot(-11,3,2,NAVY)+dot(11,3,2,NAVY)+bead(0,21,8,RED)+holly(19,-12,.45)
    if key == 'elf':
        s = cut('M-31 14 L-12 -35 L12 -28 L33 -5 L11 -12 L26 17Z',GREEN)
        s += cut('M-12 -35 L12 -28 L33 -5 L4 -13Z',MINT)
        s += cut('M-31 14 L-32 2 L-18 11 L-9 -1 L4 11 L14 0 L26 10 L32 5 L28 24 L-33 25Z')
        return at(s+gild('M-31 21 L27 20')+bell(32,1,.6,-22)+gilt_star(-7,-10,8),a=12)
    if key == 'snowman':
        friend = cut('M-8 0 Q-22 -22 0 -24 Q21 -23 8 0 Q20 9 12 24 L-12 24 Q-20 8 -8 0Z',SNOW)
        friend += cut('M-16 -17 Q0 -24 16 -17 L9 -30 H-10Z',BLUE,1.6)
        friend += cut('M-10 -3 H10 V2 H-10Z',RED,1.5)+cut('M0 -10 L10 -8 L0 -6Z',GOLD,1)
        friend += dot(-5,-12,1.7,NAVY)+dot(5,-12,1.7,NAVY)+pearls(0,8,3,0,5,NAVY)
        s = cut('M-35 -2 L0 3 L36 -2 V7 L0 13 L-35 7Z',ICE)
        return s+at(friend,-26,0,-8,.8)+at(friend,26,0,8,.8)+at(friend,0,5)
    if key == 'gingerbread':
        s = cut('M-27 -5 L-5 -29 L33 -12 L29 22 L-8 31 L-27 24Z',BROWN)
        s += cut('M-35 -8 L-8 -37 L16 -29 L37 -8 L-9 0Z',RED)
        s += cut('M-32 -6 L-12 -29 L10 -8 L8 27 L-12 32 L-32 25Z','#da8c4c')
        s += cord('M-36 -5 L-12 -31 L12 -7 L35 -10',SNOW,5)
        s += cut('M-21 26 V8 Q-12 0 -4 8 V28Z',GREEN,1.55)
        s += cut('M14 2 L26 0 V13 L14 16Z',BUTTER,1.5)
        return s+bead(-9,16,2)+gilt_star(-12,-10,8)+pearls(13,21,4,4,-1)
    if key == 'peppermint':
        wing = cut('M0 0 L-11 -26 L11 -37 L19 -23Z')
        wing += cut('M0 0 L-11 -26 L1 -31Z',SNOW,1.5)+l('M5 -28 L10 -30',ROSE,2)
        return cord('M0 0 L-16 44',GREEN,4)+ray(wing,6,9)+bead(0,0,8,GREEN)+gilt_star(0,0,5)
    if key == 'nutcracker':
        s = ''
        for sign in [-1,1]:
            arm = cut('M-5 -5 H5 V19 H-5Z',RED)+bead(0,0,4)+bead(0,19,4,CREAM)
            s += at(arm,sign*12,-2,-sign*29)
            s += at(cut('M-4 0 H4 V20 L9 23 V27 H-4Z',NAVY)+gild('M-4 12 H4'),sign*6,15,-sign*12,sign,1)
        s += cut('M-12 -6 H12 L10 18 H-10Z',GREEN)+gild('M-6 1 H6 M-6 7 H6 M-6 13 H6')
        s += cut('M-14 -22 H14 V-3 H-14Z','#ffba83')+cut('M-16 -19 L-18 -40 H18 L16 -19Z',BLUE)
        s += gild('M-14 -22 H14')+gilt_star(0,-31,7)+dot(-7,-15,1.7,NAVY)+dot(7,-15,1.7,NAVY)
        return s+p('M0 -11 Q-10 -7 -13 -11 Q-9 -2 0 -8 Q9 -2 13 -11 Q9 -7 0 -11',NAVY,1)
    if key == 'holly':
        s = cut('M-29 -17 H29 L39 17 H-18Z',GREEN)+cut('M-29 -17 H29 L24 20 H-37Z',CREAM)
        s += gild('M-26 -13 H24 L20 16 H-32Z',1.5)
        s += l('M-25 3 Q-20 -6 -15 5 Q-12 10 -9 2 Q-4 -2 -4 5 L2 3 Q12 8 15 1 M-17 10 Q-3 7 10 10',PINE,2)
        return at(s+holly(-8,-13,.93,6),a=-9)
    if key == 'bauble':
        s = cord('M0 16 L0 34',BROWN,7)
        for a in range(-60,61,20):
            pleat = cut('M0 0 L-9 -51 L0 -57 L9 -51Z',PLUM,1.5)
            pleat += cut('M0 0 L0 -57 L9 -51Z',ROSE,1.15)
            pleat += gild('M-8 -47 H8',1.5)+bead(0,-36,5,GOLD if a%40 else TEAL)
            s += at(pleat,0,19,a)
        return s+bow(0,18,.72)+shine(-20,-19,5)
    if key == 'sleigh':
        s = cord('M-39 10 Q-40 23 -26 23 H24 Q42 23 35 10',GOLD,4)
        s += cord('M-23 23 V10 M20 23 V10',GREEN,3)
        s += cut('M-35 -23 L-16 -23 L-3 -4 L26 -13 L37 -6 L23 12 H-21Z')
        s += cut('M-35 -23 L-4 -6 L-21 12Z',WINE)+cut('M-3 -4 L26 -13 L23 12Z',ROSE)
        return at(s+gild('M-22 8 H25')+gilt_star(1,0,9),a=-12)
    if key == 'robin':
        s = at(robin(),k=1.25)
        s += cord('M-23 10 C-17 29 8 19 2 4 Q-5 -10 -14 2 Q-20 14 -8 13 Q-2 11 -8 6',ROSE,2.8)
        s += cord('M9 0 Q21 -5 30 8 Q16 15 13 4 L23 7',GOLD,2.8)
        return s+holly(15,-15,.63,24)
    if key == 'snowflake':
        spoke = cut('M-3 0 V-12 L-13 -21 L-11 -26 L-3 -20 L-5 -31 L0 -40 L5 -31 L3 -20 L11 -26 L13 -21 L3 -12 V0Z',ICE,1.6)
        spoke += l('M0 -4 V-30 M-9 -22 L0 -15 L9 -22',TEAL,2.2)
        return ray(spoke,6,15)+star(6,17,9,shade(SNOW),1.8)+bead(0,0,6,BLUE)
    if key == 'pudding':
        s = cut('M-29 -28 H29 V30 H-29Z',RED)+cut('M-25 -28 H33 V26 H-25Z',CREAM)
        s += cord('M-17 -31 V-21 M24 -31 V-21',GREEN,3.2)
        s += at(pudding(),-7,-2,0,.62)+pearls(15,-14,4,0,8,RED,1.7)
        s += l('M20 -14 H28 M20 -6 H25 M20 2 H29 M20 10 H26 M-19 15 H7 M-19 20 H20',COCOA,1.7)
        return at(s,a=-13)
    if key == 'cracker':
        side = cut('M17 0 L37 -16 L34 -6 L40 0 L34 5 L37 16Z',GREEN)
        side += gild('M23 -1 L32 -8 M25 2 L32 7')
        s = side+at(side,k=-1,h=1)+cut('M-21 -14 H21 V14 H-21Z')
        s += gild('M-17 -13 V13 M17 -13 V13',3)+frost(0,0,.56)
        return at(s+bow(21,-8,.37,GOLD)+bow(-21,-8,.37,GOLD),a=-31)
    if key == 'poinsettia':
        leaf = cut('M0 0 L-12 -25 L0 -38 L12 -25Z',GREEN)
        return ray(leaf,5,5)+poinsettia()+shine(-12,-12,6)
    if key == 'carousel':
        s = cut('M-28 -11 H28 V26 H-28Z',PINE)+cut('M-34 -9 L0 -33 L34 -9Z')
        s += cut('M-14 -9 L0 -33 L14 -9Z',CREAM)+gilt_star(0,-31,7)
        s += cord('M-26 -9 V27 M26 -9 V27 M0 -9 V24',GOLD,3)
        s += at(horse(),0,8,0,.76)
        return s+cut('M-33 24 H33 V32 H-33Z')+pearls(-26,28,9,6.5)
    if key == 'penguin':
        s = cut('M-22 -21 L0 -37 L22 -21 V34 L0 21 L-22 34Z',BLUE)
        s += cut('M-24 -19 L0 -32 L24 -19 L20 5 L0 17 L-21 5Z',NAVY)
        s += cut('M0 -10 Q-23 -28 -17 0 L0 13 L17 0 Q23 -28 0 -10Z',SNOW)
        s += dot(-9,-8,2.6,NAVY)+dot(9,-8,2.6,NAVY)+cut('M-6 -3 H6 L0 4Z',GOLD,1.5)
        return at(s+at(hat(),-3,-17,5,.72)+frost(13,17,.28),a=13)
    if key == 'post':
        s = cut('M-36 -18 L0 -35 L36 -18 V23 H-36Z',WINE)
        s += cut('M-26 -25 H26 V14 H-26Z',CREAM)+at(mail(),0,-12,0,.55)
        s += cut('M-36 -18 L0 6 L36 -18 V23 H-36Z')
        s += cut('M-36 23 L0 -4 L36 23Z',RED,1.55)
        return at(s+bead(0,3,8,GOLD)+gilt_star(0,3,6)+holly(-23,13,.49),a=-9)
    if key == 'choir':
        s = cut('M-27 -25 Q-34 -34 -19 -34 H28 Q39 -33 31 -21 H24 V28 L-20 33 Q-38 33 -33 20 H-26Z',CREAM)
        s += cut('M-34 21 H13 Q11 29 24 28 L-20 33 Q-38 33 -34 21Z','#de9b61')
        for j in range(5):
            s += l(f'M-22 {-12+j*5} L20 {-19+j*5}',BROWN,1)
        s += l('M-10 6 V-15 L10 -19 V2',NAVY,3)+o(-15,6,6,4,NAVY,0)+o(5,2,6,4,NAVY,0)
        return at(s+holly(14,17,.5)+gilt_star(-14,-23,6),a=11)
    if key == 'evergreen':
        s = cut('M-7 19 H7 V35 H-7Z',BROWN)
        for j,r in enumerate([1,.79,.58]):
            layer = cut('M-34 15 L0 -20 L34 15 L9 12 L0 20 L-9 12Z',GREEN)
            layer += cut('M0 -20 L9 12 L0 20Z',MINT,1.4)
            layer += gild('M-26 10 L-9 7 M9 7 L25 10',1.6)
            s += at(layer,0,10-j*15,0,r)
        return s+gilt_star(0,-34,9)
    if key == 'polar':
        return cord('M-36 -10 L-29 -7 M36 -10 L28 -7',TEAL,5)+bear()+frost(0,-14,.36,BLUE)+holly(18,-18,.54,24)
    if key == 'globe':
        s = cut('M-30 -33 H30 V31 H-30Z',TEAL)+gild('M-26 -29 H26 V27 H-26Z')
        s += o(0,-3,23,23,shade(BLUE))+cut('M-21 12 H21 L25 24 H-25Z',RED)
        s += cut('M-13 9 L0 -18 L12 9Z',GREEN)+gilt_star(0,-15,5)
        s += l('M-16 -9 Q-13 -16 -7 -19',SNOW,3.1)
        return at(s+frost(14,-6,.27)+pearls(-15,4,3,4,-2)+pearls(-13,18,6,5),a=-9)
    if key == 'bells':
        s = cut('M-36 -24 L-19 -10 L-7 -22 L0 -13 L11 -25 L20 -10 L36 -24 L29 16 Q0 25 -29 16Z',GREEN)
        s += cut('M-31 5 Q0 14 31 5 L29 16 Q0 25 -29 16Z')
        return s+bell(-16,-3,.66,16)+bell(14,-4,.67,-18)+gilt_star(0,7,9)+pearls(-12,14,5,6)
    if key == 'star':
        point = cut('M0 0 L-11 -14 L0 -40 L11 -14Z',GOLD,1.8)
        point += cut('M0 0 L0 -40 L11 -14Z',RED,1.4)+pearls(-5,-14,3,1,-4)
        return ray(point,5,11)+star(5,17,9,shade(CREAM),1.6)+shine(0,0,10,GOLD)


# Porcelain catches a bright crescent on the lip and a narrow strip of light
# down one cheek. Keep the foot visible even on tall pots.
def glaze(d,c,w=2.4):
    return p(d,shade(c,'reed'),w)


def rim(x,y,r,c=GOLD,h=6):
    return (o(x,y,r,h,shade(c,'gold'),1.9)+o(x,y,r*.83,h*.62,shade(mix(c,-.48),'bud'),1.2)
            +l(f'M{x-r*.69} {y+h*.55} q{r*.25} {h*.32} {r*.49} {h*.24}',SNOW,1.5))


def foot(r,y,c=GOLD):
    return o(0,y,r,5,shade(c,'reed'),1.9)+l(f'M{-r*.66} {y+2} Q0 {y+5} {r*.66} {y+2}',BUTTER,1.75)


def handle(x,y,k,c=GOLD,side=1):
    curve = 'M0 -13 C29 -29 24 14 0 12'
    s = cord(curve,c,6.8)+l('M9 -15 Q16 -15 16 -9',SNOW,2.1)
    return at(s,x,y,0,k*side,k)


def lid(y,r,c,knob=GOLD):
    s = o(0,0,25,6,shade(GOLD,'gold'),1.7)
    s += glaze('M-23 -1 Q-18 -15 0 -14 Q18 -15 23 -1 Q0 6 -23 -1Z',c,1.8)
    s += l('M-15 -6 L-9 -9',SNOW,2.5)
    return at(s+bead(0,-15,6,knob),0,y,0,r/25)


def dish(c,r=35,h=23):
    s = o(0,3,r,h,shade(c,'reed'),2.5)
    s += o(0,0,r,h,shade(c),2.2)+o(0,0,r*.84,h*.84,shade(GOLD,'gold'),1.2)
    s += o(0,0,r*.77,h*.73,shade(CREAM),1.3)
    return s+shine(-r*.73,-h*.51,6)


def glaze_light(x,y,k=1):
    s = l('M0 0 Q-2 4 -1 10',SNOW,3.3)+dot(0,15,1.65)
    return at(s,x,y,0,k)


def ceramic(key):
    if key == 'santa':
        s = handle(15,-4,1.05,RED)+foot(27,24)
        s += glaze('M-17 -23 H16 L20 23 Q11 31 -29 26 Q-47 18 -31 6 L-16 1Z',RED)
        s += glaze('M-21 -26 Q0 -32 21 -26 L19 -14 Q0 -7 -20 -14Z',SNOW)
        s += rim(0,-26,21)+glaze('M-16 0 L17 -3 L19 6 L-22 10Z',NAVY,1.8)
        s += p('M-6 -4 L7 -5 L9 8 L-5 10Z',shade(GOLD,'gold'),1.6)
        return s+o(1,2,4,3,NAVY,0)+glaze_light(-32,11,.58)+holly(12,-11,.51)
    if key == 'reindeer':
        s = handle(17,0,1.08,BROWN)+foot(20,22)
        s += glaze('M-40 -20 Q-25 -6 -7 -11 L24 -13 Q32 21 3 24 Q-21 25 -25 1Z','#dc8949')
        s += glaze('M-40 -20 Q-17 -9 -7 -16 Q21 -22 24 -13 Q4 -3 -15 -7Z',CREAM,1.8)
        s += cord('M-20 -6 L-19 -27 M-19 -16 L-29 -24 M-18 -13 L-8 -23',BROWN,3)
        s += bead(-38,-16,6,RED)+bead(-18,-2,3,NAVY)+gild('M-9 17 Q10 19 20 7')
        return s+holly(11,5,.57,22)
    if key == 'elf':
        s = handle(16,7,1.21,RED)+glaze('M-21 3 L-33 -15 L-43 -12 Q-39 16 -14 18Z',GREEN)
        s += rim(-38,-14,7,GOLD,3)+foot(19,28)
        s += o(0,8,27,24,shade(GREEN),2.4)+gild('M-22 16 Q0 27 23 16',2.7)
        s += glaze('M-21 -9 Q-3 -42 17 -30 L26 -18 L9 -24 L19 -9Z',RED)
        s += glaze('M-24 -11 L-14 -15 L-7 -9 L2 -15 L12 -9 L20 -14 L24 -6 Q0 2 -24 -6Z',CREAM,1.8)
        return s+bell(25,-16,.54,-16)+gilt_star(0,9,9)+glaze_light(-18,1,.76)
    if key == 'snowman':
        s = foot(20,27,TEAL)+o(0,8,25,22,shade(ICE),2.4)
        s += o(0,-13,18,16,shade(SNOW),2.2)
        s += glaze('M-18 -4 Q0 1 18 -4 V4 Q0 9 -18 4Z',RED)
        s += glaze('M7 1 L14 1 L19 19 L9 18Z',WINE,1.6)
        s += o(0,-23,22,5,shade(NAVY),2)+glaze('M-13 -24 L-14 -37 H14 L13 -24Z',BLUE)
        s += gild('M-12 -27 H12')+dot(-7,-16,2,NAVY)+dot(7,-16,2,NAVY)
        return s+cut('M-1 -14 L12 -11 L-2 -9Z',GOLD,1.4)+pearls(-2,11,2,0,8,NAVY,2.5)+holly(14,-23,.39)
    if key == 'gingerbread':
        s = handle(25,0,.76,BROWN)+handle(-25,0,.76,BROWN,-1)
        s += glaze('M-31 -13 L31 -13 L26 18 Q0 24 -26 18Z',BROWN)
        s += glaze('M-33 -17 Q-32 -25 -23 -24 H23 Q35 -22 33 -14 L30 -1 Q29 5 20 4 H-20 Q-32 4 -33 -17Z',CREAM)
        s += o(0,-11,25,10,shade('#ab572e','bud'),1.5)
        s += l('M-18 10 Q-12 19 -6 10 Q0 19 6 10 Q12 19 18 10',SNOW,2.7)
        return at(s+holly(0,-8,.51)+shine(-23,-18,5),a=-13)
    if key == 'peppermint':
        s = dish(RED,34,31)
        mint = p('M0 0 Q-1 -13 -13 -20 L-4 -23 Q9 -13 0 0Z',shade(RED,'bud'),.8,WINE)
        s += at(ray(mint,8),k=1,h=.91)
        s += ray(dot(0,-29,1.7,BUTTER),16,7)
        return at(s+bead(0,0,5,GREEN),a=17)
    if key == 'nutcracker':
        s = handle(17,1,1.35)+foot(23,31)
        s += glaze('M-20 -30 H20 L22 30 Q0 36 -22 30Z',BLUE)
        s += glaze('M-20 -17 Q0 -11 20 -17 V4 Q0 11 -20 4Z','#ffd39b',1.8)
        s += rim(0,-30,22)+gild('M-20 -20 Q0 -14 20 -20')+gilt_star(0,-21,7)
        s += bead(-8,-9,2.5,NAVY)+bead(8,-9,2.5,NAVY)
        s += p('M0 -5 Q-12 0 -16 -4 Q-10 7 0 0 Q11 8 16 -4 Q9 0 0 -5',NAVY,1)
        return s+glaze('M-11 4 H11 L8 19 H-8Z',CREAM,1.45)+l('M-8 10 H8 M-4 5 V15 M4 5 V15',NAVY,1.35)+glaze_light(-16,8,.9)
    if key == 'holly':
        s = handle(12,-4,1.04,GREEN)+foot(17,25)
        s += glaze('M-33 -25 Q-6 -13 16 -22 Q9 -2 20 4 Q28 31 -7 27 Q-36 27 -23 0 Q-16 -11 -33 -25Z',CREAM)
        s += glaze('M-33 -25 Q-6 -35 16 -22 Q0 -11 -33 -25Z',GREEN,1.8)
        s += gild('M-21 -13 Q-4 -6 13 -13 M-18 22 Q-2 28 16 21')
        return s+holly(-3,12,.84,13)+glaze_light(-20,4,.69)
    if key == 'bauble':
        s = foot(15,29)+glaze('M-12 -32 L-9 -18 C-45 -6 -32 33 0 30 C35 33 43 -6 10 -18 L13 -32Z',PLUM)
        s += rim(0,-32,14)+gild('M-9 -18 Q0 -15 10 -18')
        s += glaze('M-28 -1 Q0 10 28 -1 L27 10 Q0 23 -27 10Z',TEAL,1.55)
        s += gild('M-27 0 Q0 11 27 0 M-26 10 Q0 22 26 10',1.5)
        return s+gilt_star(0,10,9)+glaze_light(-20,-8,.85)+frost(17,7,.28)
    if key == 'sleigh':
        s = cord('M-37 12 Q-37 22 -22 22 H23 Q43 21 36 9',GOLD,5)
        s += cord('M-17 20 L-12 8 M19 21 L15 7',RED,4)
        s += glaze('M-39 -19 Q-27 -5 16 -10 Q39 -24 38 -10 Q36 16 0 14 Q-36 16 -39 -19Z',GREEN)
        s += glaze('M-39 -19 Q-20 -14 12 -17 Q33 -27 38 -10 Q31 3 -18 -1Z',CREAM,1.8)
        return s+o(0,-9,23,5,shade('#cd9e6a'),1.4)+bow(3,6,.55)+shine(-27,-11,5)
    if key == 'robin':
        s = foot(22,26,RED)+glaze('M-5 6 H5 L13 24 Q0 30 -13 24Z',GOLD)
        s += glaze('M-21 -13 H21 Q20 10 0 11 Q-20 10 -21 -13Z',GREEN)
        return s+rim(0,-13,22)+at(robin(),0,-22,0,.65)+pearls(-9,1,4,6)
    if key == 'snowflake':
        s = foot(20,22,BLUE)+glaze('M-35 -15 H35 Q32 22 0 24 Q-34 20 -35 -15Z',TEAL)
        s += rim(0,-15,35,ICE,9)+gild('M-30 -1 Q0 8 30 -1')
        return s+frost(0,9,.65)+frost(-19,7,.36)+frost(19,7,.36)+glaze_light(-28,-8,.62)
    if key == 'pudding':
        s = foot(23,24,COCOA)+glaze('M-30 -12 H30 L24 23 Q0 30 -24 23Z',CREAM)
        for j in range(-3,4):
            s += at(o(0,0,3.5,13,shade(BROWN,'reed'),1.15),j*7.3,9-abs(j),j*3)
        return s+rim(0,-12,32,RED,9)+at(pudding(),0,-17,0,.89)+shine(19,-18,6)
    if key == 'cracker':
        s = at(dish(GREEN,39,17),0,9)
        s += glaze('M-27 9 V-9 Q-27 -17 -18 -17 H19 Q27 -17 27 -9 V9 Q0 16 -27 9Z',CREAM)
        s += glaze('M-16 -12 L-28 -22 L-28 -7Z M16 -12 L28 -22 L28 -7Z',RED)
        s += glaze('M-17 -19 H17 V-7 H-17Z',GREEN,1.7)
        return s+gild('M-13 -18 V-8 M13 -18 V-8 M-26 7 Q0 14 26 7')+gilt_star(0,-13,6)+pearls(-15,2,6,6,c=RED)
    if key == 'poinsettia':
        s = ray(o(0,-24,12,14,shade(GREEN),1.9),10,11)
        s += o(0,0,30,30,shade(GOLD,'gold'),1.7)+o(0,0,27,27,shade(CREAM),1.65)
        return at(s+at(poinsettia(),k=.79)+shine(-18,-16,6),a=-14,k=1,h=.82)
    if key == 'carousel':
        s = foot(23,28,RED)+glaze('M-6 -9 H6 Q1 19 17 27 H-17 Q0 20 -6 -9Z',GOLD)
        s += at(dish(RED,37,12),0,-11)
        s += cord('M-18 -12 V-35 M18 -12 V-35',GREEN,3)
        s += at(horse(),1,-21,0,.64)+glaze('M-25 -31 L0 -43 L25 -31 Q0 -24 -25 -31Z',RED)
        return s+gilt_star(0,-42,6)+bow(0,12,.55,GREEN)
    if key == 'penguin':
        s = handle(17,2,1.18,TEAL)+foot(22,29,GOLD)
        s += glaze('M-21 -26 H19 Q15 -15 24 2 Q38 32 0 31 Q-33 32 -24 6 Q-15 -10 -21 -26Z',NAVY)
        s += o(0,12,18,18,shade(SNOW),1.75)+rim(0,-26,22,TEAL)
        for x in [-9,9]:
            s += dot(x,-13,4.5,SNOW)+dot(x,-13,2.4,NAVY)
        return s+glaze('M-8 -12 H8 L0 -4Z',GOLD)+bow(0,1,.67)+frost(0,18,.38,TEAL)
    if key == 'post':
        s = foot(25,30,GREEN)+glaze('M-21 -16 H21 V30 Q0 36 -21 30Z',RED)
        s += lid(-16,26,RED,GREEN)+glaze('M-14 -10 H14 V-1 H-14Z',GOLD,1.4)
        s += l('M-11 -6 H11',NAVY,3.5)+gild('M-20 24 Q0 30 20 24')
        return s+glaze_light(-17,1,.94)+at(mail(),0,13,0,.46)
    if key == 'choir':
        s = foot(21,33)+cord('M0 0 V31',PLUM,8)+bead(0,17,8,GOLD)
        s += glaze('M-28 -29 H28 Q17 9 0 8 Q-19 8 -28 -29Z',WINE)
        s += rim(0,-29,29)+gild('M-21 -17 Q0 -11 21 -17 M-16 -6 Q0 0 16 -6')
        s += l('M-6 -4 V-20 L10 -22 V-5',CREAM,2.9)+o(-10,-4,5,3.5,CREAM,0)+o(6,-5,5,3.5,CREAM,0)
        return s+shine(-20,-21,5)
    if key == 'evergreen':
        s = at(dish(RED,38,14),0,19)
        s += glaze('M-33 16 L-20 0 H-25 L-10 -16 H-16 L0 -37 L16 -16 H10 L25 0 H20 L33 16 Q0 29 -33 16Z',GREEN)
        s += gild('M-13 -16 Q0 -11 13 -16 M-23 0 Q0 8 23 0 M-31 16 Q0 26 31 16')
        return s+gilt_star(0,-34,8)+frost(0,11,.37)+glaze_light(-10,-9,.55)
    if key == 'polar':
        s = handle(-22,-4,.79,ICE,-1)+handle(22,-4,.79,ICE)
        s += foot(21,21,TEAL)+glaze('M-30 -11 H30 Q25 24 0 23 Q-29 23 -30 -11Z',SNOW)
        return s+rim(0,-11,30,TEAL,8)+at(bear(),0,7,0,.68)+holly(14,10,.41)
    if key == 'globe':
        s = at(dish(PLUM,37,12),0,20)
        s += glaze('M-29 16 C-34 -36 34 -36 29 16 Q0 29 -29 16Z',BLUE)
        s += bead(0,-28,8,RED)+gild('M-29 15 Q0 26 29 15')
        s += glaze('M-18 13 L-10 -4 L-4 5 L5 -12 L18 13Z',SNOW,1.4)
        return s+frost(-6,-12,.37)+pearls(11,-5,3,4,4)+glaze_light(-21,-4,.95)+shine(16,-9,6)
    if key == 'bells':
        s = ''
        for x,y,a,c in [(-16,-5,-14,GREEN),(14,6,14,RED)]:
            shaker = glaze('M-23 18 Q-17 12 -16 -6 Q-16 -24 0 -25 Q16 -24 16 -6 Q17 12 23 18 Q0 31 -23 18Z',c)
            shaker += gild('M-18 11 Q0 20 18 11 M-21 17 Q0 26 21 17')
            shaker += pearls(-6,-18,3,6,c=NAVY,r=1.85)+bell(0,0,.69)+glaze_light(-11,-11,.63)
            s += at(shaker,x,y,a,.92)
        return s
    if key == 'star':
        s = at(star(5,42,23,shade(GOLD,'reed'),2.5),0,5)
        s += star(5,42,23,shade(RED),2.3)+star(5,36,19,shade(GOLD,'gold'),1.35)
        s += star(5,29,15,shade(CREAM,'bud'),1.4)+holly(0,5,.63)
        return at(s+shine(-19,-12,6),a=12,k=1,h=.79)


if __name__ == '__main__':
    for name in KEYS:
        save(paper(name), f'icons/item-christmas_{name}_paper.webp', 160)
        save(ceramic(name), f'icons/item-christmas_{name}_ceramic.webp', 160)

