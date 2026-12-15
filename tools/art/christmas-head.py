"""Christmas on Orchard. Draw the hats and fieldwork fittings with CairoSVG and Pillow."""
from pathlib import Path

from item_art import item_icon

OUT = Path(__file__).resolve().parents[2] / 'assets' / 'icons'
INK, NIGHT, WHITE = '#191e40', '#353c66', '#fffefe'
RED, RUBY, PINK, ORANGE = '#ee2437', '#aa1642', '#ff8a93', '#ff7628'
FIR, TEAL, GREEN, MINT = '#086750', '#00a887', '#5ab83d', '#99f9c3'
GOLD, SUN, BRASS, CREAM = '#ffb012', '#ffec57', '#c26a21', '#ffe9ad'
SNOW, ICE, SKY, BLUE = '#eef9ff', '#83ecfe', '#43b6ff', '#3866ca'
BISCUIT, CAKE, COCOA, PLUM = '#e99748', '#ac5029', '#61334a', '#964592'
gradients = {}


def tint(a, b, amount):
    pairs = zip(bytes.fromhex(a[1:]), bytes.fromhex(b[1:]))
    return '#' + ''.join(f'{round(i+(j-i)*amount):02x}' for i,j in pairs)


def enamel(c):
    if c in (INK, WHITE, 'none'):
        return c
    key = 'e' + c[1:]
    if key not in gradients:
        shadow = BLUE if c == SNOW else RUBY if c == RED else INK
        rim = ICE if c in (SNOW, ICE, SKY, TEAL, BLUE, FIR) else PINK
        bands = [(0, WHITE, .74), (27, WHITE, .16), (50, WHITE, .02), (69, shadow, .12),
                 (70, shadow, .39), (93, shadow, .57), (100, rim, .32)]
        stops = ''.join(f'<stop offset="{n}%" stop-color="{tint(c,col,t)}"/>' for n,col,t in bands)
        gradients[key] = f'<radialGradient id="{key}" cx="32%" cy="21%" r="87%">{stops}</radialGradient>'
    return f'url(#{key})'


def path(d, c, w=3.25, edge=INK):
    return f'<path d="{d}" fill="{enamel(c)}" stroke="{edge if w else "none"}" stroke-width="{w}"/>'


def line(d, c=INK, w=2.3):
    return path(d, 'none', w, c)


def cord(d, c=GOLD, w=5):
    return line(d, INK, w+4) + line(d, c, w)


def oval(x, y, rx, ry, c, w=2.8):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{enamel(c)}" '
            f'stroke="{INK if w else "none"}" stroke-width="{w}"/>')


def ball(x, y, r=5, c=GOLD):
    return oval(x,y,r,r,c,min(r*.4,3)) + oval(x-.33*r,y-.35*r,r*.26,r*.2,WHITE,0)


def at(shape, x=0, y=0, a=0, s=1, sy=None):
    return f'<g transform="translate({x} {y}) rotate({a}) scale({s} {s if sy is None else sy})">{shape}</g>'


def pair(half):
    return at(half,s=-1,sy=1) + half


def shine(x,y,r=6):
    return at(path('M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z',WHITE,0),x,y,0,r/10)


def sparkle(x,y,s=1,a=0):
    rays = path('M0 -19 L6 -6 20 -5 10 5 12 19 0 12 -13 18 -10 4 -20 -6 -6 -7Z',GOLD,2.6)
    rays += path('M0 1 L0 -17 5 -5Z M0 1 L18 -4 9 5Z M0 1 L10 16 0 10Z M0 1 L-11 16 -8 4Z M0 1 L-18 -5 -6 -5Z',SUN,0)
    return at(rays + shine(-3,-4,5),x,y,a,s)


def sprig(x,y,a=0,s=1):
    leaf = path('M0 0 Q-15 -5 -14 -17 Q-8 -15 -12 -31 Q-6 -26 0 -44 Q6 -26 12 -31 Q9 -17 15 -17 Q14 -4 0 0Z',TEAL,2.6)
    leaf += line('M0 -2 V-31 M0 -10 L9 -17 M0 -17 L-7 -23',FIR,2.4)
    return at(leaf+line('M-8 -14 L-7 -9',MINT,3),x,y,a,s)


def holly(x,y,a=0,s=1):
    leaves = pair(sprig(0,0,59,.89)) + sprig(0,0,-8,.74)
    return at(leaves+ball(-7,0,8,RED)+ball(8,-3,8,RED)+ball(3,8,7,RUBY),x,y,a,s)


def bow(x,y,a=0,s=1,c=RED):
    silk = path('M3 1 Q12 15 26 15 L17 20 18 30 Q7 28 0 10Z',c,2.6)
    silk += path('M1 -5 C29 -30 37 -17 30 6 Q23 15 0 5Z',c,2.8)
    silk += line('M5 0 Q14 -7 21 -5',RUBY,3)+line('M15 -11 Q24 -17 26 -14',WHITE,2.7)
    return at(pair(silk)+ball(0,0,9),x,y,a,s)


def bell(x,y,a=0,s=1):
    shape = oval(0,-17,6,7,GOLD)+ball(0,0,18)
    shape += line('M-17 -1 Q0 5 17 -1 M-8 9 L8 9 M0 9 V17',INK,2.8)
    shape += pair(oval(8,9,3,3,INK,0))+shine(-7,-8,6)
    return at(shape,x,y,a,s)


def flake(x,y,a=0,s=1):
    arm = 'M0 0 V-29 M-8 -24 L0 -16 8 -24'
    arms = ''.join(at(line(arm,c,w),a=i*60) for c,w in [(INK,7),(ICE,3.5)] for i in range(6))
    return at(arms+ball(0,0,8,SNOW)+shine(-2,-2,6),x,y,a,s)


def puff(x,y,s=1,c=SNOW):
    shape = path('M-12 -9 Q-12 -18 -4 -15 Q1 -21 9 -13 Q20 -13 15 -4 Q23 1 15 8 Q13 19 5 15 Q-1 21 -7 15 Q-20 16 -15 7 Q-23 0 -12 -9Z',c,3.2)
    return at(shape+line('M-11 0 Q-9 -9 0 -10',WHITE,4),x,y,0,s)


def fur():
    shape = path('M-54 13 Q-56 1 -43 4 Q-36 -4 -28 3 Q-20 -3 -10 3 Q0 -3 10 3 Q18 -4 28 2 Q37 -5 43 1 Q57 -4 56 10 Q65 18 56 26 Q55 38 43 35 Q32 44 24 38 Q16 46 5 40 Q-6 47 -17 40 Q-28 46 -36 38 Q-48 43 -51 34 Q-63 35 -58 23 Q-64 15 -54 13Z',SNOW)
    shape += line('M-50 17 Q-49 8 -41 10 M-30 11 L-20 10 M-14 11 H6',WHITE,4)
    return shape+line('M-47 29 Q-43 34 -39 31 M-15 34 Q-11 37 -6 34 M27 30 Q34 33 36 28',BLUE,1.7)


def band(c=GOLD):
    shape = path('M-52 11 Q0 25 52 11 L47 30 Q0 46 -47 30Z',c)
    return shape+line('M-43 18 Q0 29 43 18',CREAM,2.4)+pair(ball(37,26,3,BRASS))


def seam(d, c=CREAM, w=2):
    return f'<g stroke-dasharray="3,4">{line(d,c,w)}</g>'


def santa(field):
    if field:
        # Tall expedition stocking, its top folded towards the left.
        out = path('M-48 16 Q-52 -10 -31 -50 L-59 -35 Q-63 -78 -11 -69 Q21 -65 44 14Z',RED,4)
        out += path('M-55 -36 L-34 -56 -21 -45 Q-49 -22 -49 -5Z',RUBY)
        out += line('M-26 -61 Q-14 -66 -3 -60 M-32 -9 L-21 -31',PINK,5)
        out += pair(cord('M46 15 Q44 47 54 52',FIR,7)+puff(54,52,.76))
        out += seam('M9 -48 Q25 -33 35 4')
        out += band(FIR)+pair(sparkle(27,25,.38))+bow(0,21,0,.72)
        return out + puff(-57,-37,1.06) + flake(3,-24,8,.57)
    out = path('M-50 12 C-44 -29 -19 -58 12 -53 C45 -50 62 -31 68 -15 L60 1 Q46 -1 27 -18 L49 9 Q-2 26 -50 12Z',RED,4)
    out += path('M9 -29 Q22 -13 39 4 L25 -1 Q12 -17 9 -29Z',RUBY,0)
    out += line('M40 -7 Q20 -19 16 -33 M20 -22 L13 -22',RUBY,3)
    out += line('M-37 -10 Q-31 -26 -14 -37 M-5 -41 L4 -43',PINK,5)
    out += line('M-6 -6 Q-3 -12 5 -16 M-1 -4 L4 -8',RUBY,2.6)
    return out + fur() + puff(66,-5,1.12) + shine(-35,-13,6)


def antler(x,y,a,s,c):
    horn = path('M-6 4 Q1 -13 -9 -21 Q-20 -28 -17 -42 Q-12 -45 -9 -37 L0 -30 Q-4 -60 4 -60 Q9 -61 9 -48 L11 -33 Q19 -37 20 -50 Q28 -56 30 -45 Q30 -25 12 -20 L9 3Z',c)
    return at(horn+line('M2 -5 L5 -21 M4 -36 L4 -49 M18 -29 L23 -36',CREAM,2.7),x,y,a,s)


def reindeer(field):
    ear = path('M21 -5 Q49 -29 68 -15 Q57 13 34 8Z',BISCUIT)+path('M35 3 Q49 -10 59 -11 Q50 3 35 3Z',PINK,1.8)
    if field:
        out = pair(antler(24,-7,20,.89,GOLD)+ear)
        out += path('M-54 47 L-47 -4 Q-30 -31 0 -22 Q30 -31 47 -4 L54 47 33 57 19 23 -20 23 -34 55Z',CAKE)
        out += pair(path('M1 7 L36 -7 35 15 15 26Z',GREEN)+bell(42,39,9,.61))
        out += seam('M-34 -8 Q0 -23 34 -8')
        return out+band(BRASS)+ball(0,18,14,RED)+shine(-4,12)
    out = pair(antler(17,1,13,1.1,BISCUIT)+ear)
    out += cord('M-41 47 C-61 -15 54 -24 41 47',RED,13)
    return out+pair(holly(39,4,28,.57))+ball(0,3,13,RED)+shine(-4,-2)


def elf(field):
    if field:
        out = path('M-45 16 Q-54 -17 -18 -48 Q12 -77 39 -37 C46 -25 57 -29 59 -44 C72 -11 34 -6 18 -18 L47 13Z',TEAL)
        out += line('M-36 -10 Q-28 -31 -9 -42 M3 -48 L11 -48',MINT,4)
        out += pair(path('M31 21 L68 -1 Q67 30 44 34Z',CREAM)+line('M43 25 L59 13',BRASS))
        out += band(RED)+bell(59,-45,15,.68)
        return out+path('M-13 16 H13 V36 H-13Z',GOLD)+path('M-6 22 H6 V30 H-6Z',FIR,2)
    out = path('M-46 20 Q-41 -23 14 -67 Q7 -12 48 20Z',FIR,3.8)
    out += path('M-29 -17 Q-4 -8 22 -16 L32 2 Q-7 15 -39 0Z',TEAL,2)
    out += line('M-20 -23 L0 -47',MINT,3.3)+bell(14,-65,-8,.75)
    out += path('M-53 7 Q0 18 52 7 L48 34 31 24 21 40 0 25 -19 41 -33 25 -47 35Z',RED)
    return out+pair(ball(20,41,5)+ball(47,35,5))+sparkle(0,14,.69)


def snowman(field):
    if field:
        out = path('M-48 -47 L-15 -59 45 -49 34 -5 44 19 -35 21 -30 -4Z',NIGHT)
        out += oval(0,-49,47,10,BLUE)+line('M-29 -33 L-24 -15',ICE,4)
        out += path('M-39 -11 Q0 -2 37 -10 L44 18 -39 18Z',SKY)
        out += path('M-67 9 Q0 26 66 5 Q57 35 27 31 L27 58 3 42 -17 33 Q-58 47 -67 9Z',SNOW)
        return out+flake(-24,-6,6,.68)+path('M-3 19 Q-2 5 13 15 L49 29 4 30Z',ORANGE)
    out = oval(0,23,66,18,NIGHT,3.5)
    out += path('M-43 -51 L42 -51 33 19 Q0 31 -34 19Z',NIGHT,3.7)
    out += line('M-30 -33 L-28 -10 M-24 -28 L-23 -17',SKY,3.5)
    out += path('M-36 -6 Q0 4 37 -6 L35 18 Q0 32 -35 18Z',RED)
    out += oval(0,-51,44,9,SNOW)+line('M-57 22 Q-47 31 -26 32',ICE,3)
    return out+holly(28,7,14,.76)


def gingerbread(field):
    if field:
        out = path('M-57 2 L-53 -10 -6 -56 15 -56 56 -16 56 15 44 29 -45 26Z',CAKE)
        out += path('M-66 -3 L-4 -65 62 -6 52 7 -5 -42 -56 9Z',BISCUIT)
        out += line('M-58 -4 L-4 -57 54 -5',WHITE,5)
        out += pair(path('M10 -5 H26 V13 H10Z',SUN)+line('M18 -5 V13 M11 4 H26',BRASS))
        return out+band(FIR)+bow(0,21,0,.77)+pair(ball(39,-8,6,RED))
    out = pair(cord('M41 17 Q50 39 40 56',RED,6)+ball(40,56,7,TEAL))
    for i in range(-4,5):
        out += at(ball(0,-47,13,BISCUIT),0,5,i*24)
    out += oval(0,3,48,46,BISCUIT,3.4)
    out += line('M-39 -1 C-27 -5 -37 -19 -20 -20 S-14 -35 2 -28 S20 -24 25 -15 S43 -13 37 1',WHITE,4.5)
    out += pair(ball(16,2,6,INK)+oval(27,11,6,4,PINK,0))
    return out+line('M-9 9 Q1 20 10 8',WHITE,4)+at(band(RED),0,8)+bow(0,39,0,.81,FIR)


def cane(x,y,a,s):
    stick = cord('M0 0 V-44 C0 -69 29 -69 29 -45',SNOW,12)
    stick += line('M-3 -8 L4 -14 M-4 -27 L4 -33 M-3 -45 L5 -48 M7 -62 L12 -55 M23 -60 L20 -54 M25 -48 L33 -51',RED,6)
    return at(stick,x,y,a,s)


def mint(x,y,s=1):
    candy = oval(0,0,23,23,SNOW)
    candy += ''.join(at(path('M0 0 Q10 -4 5 -21 L14 -16 Q17 -6 0 0Z',RED,0),a=i*60) for i in range(6))
    return at(candy+shine(-12,-10),x,y,0,s)


def peppermint(field):
    if field:
        out = pair(cane(22,18,9,1.01))
        out += path('M-62 -19 L-28 3 0 -58 28 3 62 -19 49 30 Q0 54 -49 30Z',GOLD,3.8)
        out += path('M-55 -6 L-23 13 0 -39 23 13 55 -6 48 19 Q0 41 -48 19Z',RED)
        out += pair(ball(61,-18,6,TEAL)+ball(39,10,5,SNOW))
        out += band(FIR)+pair(bell(46,35,14,.48))
        return out+mint(0,8,.98)+sparkle(0,-50,.61)+shine(-9,-2)
    out = pair(cane(11,19,21,1.07))
    out += path('M-57 -1 L-25 8 0 -32 25 8 57 -1 42 32 Q0 49 -42 32Z',GOLD)
    return out+band(FIR)+mint(0,8,1.1)+pair(ball(35,17,6,RED))


def nutcracker(field):
    if field:
        out = path('M-55 8 L-41 -36 -51 -61 -21 -49 0 -69 22 -49 52 -61 40 -36 55 8Z',RED)
        out += pair(cord('M0 -31 L41 -46 M0 -15 L38 -30',GOLD,4))
        out += path('M-49 2 H49 L55 37 40 48 26 25 -26 25 -40 48 -55 37Z',NIGHT)
        out += path('M-23 7 H23 V36 H-23Z',SNOW)+line('M0 7 V36 M11 7 V36 M-11 7 V36 M-22 22 H22')
        return out+pair(ball(38,18,7))+ball(0,-2,13,BISCUIT)
    out = puff(1,-67,.9,RED)
    out += path('M-49 -46 Q0 -63 49 -46 L39 17 -39 17Z',RED,4)
    out += path('M-51 -46 Q0 -65 51 -46 L48 -34 Q0 -48 -48 -34Z',GOLD)
    out += pair(cord('M41 -24 Q23 3 0 -5')+ball(40,-24,5))
    out += path('M-42 7 H42 L57 25 Q0 52 -57 25Z',NIGHT)
    return out+line('M-43 25 Q0 38 44 23',GOLD,4)+sparkle(0,-19,1.08)


def holly_wreath(field):
    if field:
        hoop = 'M-45 0 C-45 -49 45 -49 45 0 C45 49 -45 49 -45 0Z'
        out = cord(hoop,FIR,21)+line(hoop,GOLD,4)
        for angle in range(0,360,45):
            leaf = sprig(0,-30,29,.84)+sprig(0,-29,76,.86)
            out += at(leaf+ball(-1,-40,7,RED)+ball(9,-34,5,SUN),a=angle,s=1.1,sy=.9)
        out += pair(cord('M34 28 L41 49',GOLD,3)+bell(41,49,-14,.57))
        return out+bow(0,38,0,.94)+sparkle(0,-44,.82)
    out = cord('M-48 4 C-48 -29 48 -29 48 4 C48 36 -48 36 -48 4Z',FIR,18)
    # Sprays around the headband, turned outwards.
    for angle in (-144,-108,-72,-36,0,36,72,108,144):
        leaves = sprig(0,-23,39,.95)+sprig(0,-23,-14,.8)
        out += at(leaves+ball(0,-35,7,RED)+ball(10,-30,5,RED),0,6,angle,1,.76)
    return out+bow(0,34,0,1.07)+bell(0,49,0,.59)


def ornament(x,y,s,c):
    cap = oval(0,-27,6,7,GOLD)+path('M-9 -27 H9 V-15 H-9Z',GOLD,2)
    body = ball(0,0,22,c)+line('M-20 -1 L-10 7 0 0 10 7 20 -1',SUN,3)+shine(-10,-11,7)
    return at(cap+body,x,y,0,s)


def bauble(field):
    if field:
        # Long tucked end and overlapping silk folds keep the turban silhouette.
        out = path('M22 12 Q54 5 54 33 L68 48 50 46 42 59 25 28Z',TEAL)
        out += line('M34 27 L45 46 M42 25 L53 39',GOLD,3)
        out += path('M-55 13 C-76 -40 -20 -61 7 -54 Q67 -53 59 10 Q50 41 2 39 Q-44 39 -55 13Z',PLUM,4)
        out += path('M-57 -16 Q-51 -38 -31 -44 Q-9 -16 55 0 L43 24 Q-22 20 -57 -16Z',TEAL)
        out += line('M-43 -32 Q-18 -4 50 10',MINT,3)
        out += path('M-58 -9 Q-20 1 35 -46 Q56 -40 60 -15 Q16 24 -48 24Z',RED)
        out += cord('M-55 -4 Q-12 5 44 -38',GOLD,3.5)
        out += path('M-57 5 Q-22 21 58 -12 Q44 36 -3 38 Q-49 35 -57 5Z',FIR)
        out += line('M-43 16 Q-3 26 49 1',GOLD,3.5)+pair(ball(33,22,5))
        return out+ornament(-6,-4,1.22,TEAL)+sparkle(-7,-36,.61)+shine(33,-19)
    out = oval(0,1,56,39,PLUM,3.8)
    out += path('M-53 -8 Q-16 29 49 -14 L54 13 Q7 64 -51 21Z',TEAL)
    out += cord('M-47 6 Q-5 37 46 1',GOLD,4)
    out += path('M-48 -16 Q-5 -22 48 18 L30 34 Q-9 1 -58 5Z',FIR)
    return out+line('M-46 -7 L-23 -3',MINT,3)+ornament(7,-10,1.26,RED)+shine(39,4)


def runner(x,y,s=1):
    return at(cord('M-28 -8 L-23 5 M19 -9 L16 5 M-47 -4 Q-43 7 -34 7 H32 Q64 7 55 -11 Q51 -19 44 -10',GOLD,4),x,y,0,s)


def sleigh(field):
    if field:
        out = pair(at(runner(0,0,.78),29,-4,-58))
        out += path('M-50 22 L-49 -34 Q-21 -2 0 -24 Q21 -2 49 -34 L50 22 43 50 21 32 25 15 -25 15 -21 32 -43 50Z',RED)
        out += pair(path('M0 13 L47 -18 42 5 29 6 15 23Z',GOLD)+bell(38,26,0,.53))
        return out+sparkle(0,8,.97)
    out = path('M-48 7 Q-32 -54 15 -28 L36 13Z',FIR)
    out += holly(-27,-23,16,.77)
    out += path('M-59 -28 Q-45 3 -8 6 Q17 12 49 -17 Q55 22 25 27 H-22 Q-51 24 -59 -28Z',RED,3.9)
    out += cord('M-58 -28 C-27 20 25 5 49 -17',GOLD,4)
    return out+runner(-5,32)+sparkle(-12,11,.72)+line('M-42 4 L-34 11',PINK,4)


def robin(field):
    if field:
        out = path('M-44 20 L-46 -13 Q-10 -48 19 -16 L54 -51 44 -21 68 -33 Q59 -6 28 12 L41 33Z',CAKE)
        out += path('M-42 -17 L-69 1 -39 3Z',GOLD)
        out += path('M-44 -1 Q-2 -22 22 23 Q-32 37 -44 -1Z',ORANGE)
        out += path('M3 4 Q2 -50 49 -67 L46 -38 61 -45 Q59 -13 3 4Z',BISCUIT)
        out += line('M17 -14 L35 -40 M29 -12 L45 -26',COCOA)
        return out+ball(-26,-13,6,INK)+band(FIR)+holly(22,15,19,.58)
    out = puff(0,-48,.9,SNOW)+oval(0,-3,48,45,CAKE,3.9)
    out += path('M-38 19 Q-42 -9 -23 -13 Q0 -21 23 -13 Q42 -9 38 19Z',ORANGE)
    out += pair(ball(18,-10,6,INK)+line('M35 -18 L30 -24 M39 -24 L35 -30',CREAM,2.5))
    out += path('M-11 -2 Q0 -7 11 -2 L0 10Z',GOLD)
    return out+at(band(RED),0,5)+pair(sparkle(20,30,.36))+seam('M-9 34 H9')+shine(-30,-27)


def snowflake(field):
    if field:
        out = path('M-52 47 L-47 -6 -30 -32 0 -54 30 -32 47 -6 52 47 31 28 20 36 13 15 -13 15 -20 36 -31 28Z',BLUE)
        out += pair(path('M9 4 L25 -49 33 -24 55 -43 47 -13 68 -20 47 7 37 -2 24 12Z',ICE)+line('M16 7 L44 -21',WHITE,3))
        return out+flake(0,-6,0,1.19)+pair(ball(40,16,6,SKY))
    out = pair(path('M0 10 L28 -27 33 0 61 -13 47 25 0 40Z',SKY))
    out += band(SNOW)+pair(flake(40,0,24,.6)+ball(21,22,6,BLUE))
    return out+flake(0,-14,0,1.37)+ball(0,-14,13,BLUE)+shine(-4,-19,8)


def pudding(field):
    if field:
        out = path('M-47 9 Q-58 -3 -41 -27 L-26 -47 34 -47 51 11Z',CAKE)
        out += path('M-42 -27 L-27 -49 36 -49 46 -23 Q33 -37 24 -17 T5 -19 Q-3 -28 -16 -19 T-42 -27Z',CREAM)
        out += holly(5,-45,8,.83)
        out += path('M-63 -3 Q0 22 63 -3 L49 26 Q0 48 -49 26Z',TEAL)
        return out+pair(line('M25 11 L19 27 M40 9 L34 25',CREAM,4))+bow(0,22,0,.81)
    out = path('M-50 23 C-53 -28 -32 -52 0 -51 Q50 -55 50 22Z',CAKE,3.8)
    out += pair(ball(37,2,4,COCOA)+ball(22,9,4,CREAM)+ball(8,0,4,COCOA))
    out += path('M-47 -11 C-28 -72 38 -62 47 -13 Q46 1 37 -11 Q26 -24 22 -8 Q18 1 8 -10 Q-3 -19 -14 -9 Q-21 2 -30 -7 T-47 -11Z',SNOW)
    out += puff(-3,-55,.84,RED)+line('M-32 -22 Q-28 -30 -20 -33',WHITE,4)
    out += path('M-54 10 Q0 18 54 10 L56 36 Q0 50 -56 36Z',FIR,3.8)
    out += pair(line('M44 16 L46 32 M33 18 L34 35 M22 19 L23 37 M11 19 V38',TEAL,4))
    out += line('M0 20 V38',TEAL,4)+seam('M-49 15 Q0 23 49 15',GOLD)
    return out+holly(-27,29,-18,.72)


def cracker(field):
    if field:
        out = pair(path('M25 0 L50 -45 51 -31 67 -36 62 -20 78 -15 40 12Z',RED)+cord('M30 -10 L46 1'))
        out += path('M-46 21 L-42 -21 0 -39 42 -21 46 21 0 37Z',FIR)
        out += pair(line('M6 -29 L33 -17 35 -5',MINT,3)+sparkle(31,14,.52))
        return out+bow(0,-31,0,.89)+flake(0,6,0,.67)
    out = path('M-54 -34 L-31 -10 -22 -41 0 -20 22 -41 31 -10 54 -34 45 25 0 41 -45 25Z',RED)
    out += path('M-54 -34 L-31 -10 -22 -41 0 -20 22 -41 31 -10 54 -34 51 -15 35 2 23 -22 0 -4 -23 -22 -34 2 -51 -15Z',GOLD,2)
    out += pair(path('M44 13 L72 -8 68 10 75 21 59 24 57 40 43 28Z',TEAL)+cord('M46 10 L42 30'))
    return out+sparkle(0,13,.91)+pair(ball(27,12,5,SUN))


def petal(a,s,c):
    leaf = path('M0 1 Q-23 -24 0 -55 Q26 -21 0 1Z',c,2.8)
    return at(leaf+line('M0 -6 Q-4 -18 1 -40',RUBY,2)+line('M-8 -26 L-6 -34',PINK,2.8),a=a,s=s)


def flower(x,y,s):
    shape = ''.join(petal(45*i,1,RED) for i in range(8))
    shape += ''.join(petal(22+45*i,.63,RED) for i in range(8))
    return at(shape+pair(ball(6,0,6))+ball(0,-7,6,SUN)+ball(1,6,5,BRASS),x,y,0,s)


def poinsettia(field):
    if field:
        out = pair(path('M28 5 Q39 36 26 56 L46 46 58 54 49 1Z',FIR)+sprig(13,0,15,1.23)+sprig(27,5,47,1.23))
        out += band(GOLD)+pair(flower(38,-3,.55))
        return out+flower(0,-12,.86)+bell(0,31,0,.57)
    out = at(oval(0,11,56,22,FIR),0,0,-15)
    out += path('M-53 16 Q-39 -16 -2 -15 L43 -17 Q50 19 -43 38Z',TEAL)
    out += cord('M-44 28 Q4 26 34 3')
    return out+sprig(17,-3,47,1.33)+sprig(17,-3,-30,1.21)+flower(22,-11,.88)+shine(-36,18)


def carousel(field):
    if field:
        # Carved horse in profile, a fan of lacquered mane at the nape.
        out = path('M-35 13 Q-27 -33 -9 -44 Q34 -59 61 -22 L43 -24 Q64 -10 64 9 L45 4 58 29 Q38 26 25 14Z',RED)
        out += line('M12 -34 Q26 -38 40 -32 M26 -18 Q40 -16 48 -9 M33 -3 L41 6',PINK,4)
        out += path('M-21 -35 L-25 -56 -4 -39 Q22 -40 22 -8 L40 21 -24 27 -14 -5 -40 10 Q-59 7 -56 -10Z',CREAM)
        out += path('M-53 -14 L-41 -24 -24 -14 -43 6 Q-61 1 -53 -14Z',TEAL,2.5)
        out += ball(-45,-5,3,INK)+ball(-17,-23,5,INK)
        out += cord('M-39 -7 Q-8 18 23 -19',GOLD,3.4)+sparkle(3,-12,.58)
        return out+band(RED)+pair(ball(20,27,6,TEAL))+bow(4,27,0,.65,FIR)
    out = pair(cord('M32 -24 V18',GOLD,6)+bell(31,6,0,.52))
    out += path('M-42 21 Q0 -36 42 21Z',TEAL)
    out += path('M-60 -16 Q-27 -31 0 -57 Q27 -31 60 -16 Q57 4 37 -8 Q21 7 0 -6 Q-21 7 -37 -8 Q-55 6 -60 -16Z',RED)
    out += pair(path('M2 -51 L38 -10 Q30 1 17 -2Z',CREAM,2))
    out += line('M-50 -16 Q0 -7 50 -16',SUN,3.7)
    return out+sparkle(0,-53,.88)+band(GOLD)+pair(sparkle(20,27,.4))+ball(0,26,8,RED)


def penguin(field):
    if field:
        # Aviator earmuffs, pilot goggles and a projecting orange peak.
        out = path('M-47 14 Q-54 -40 -7 -44 Q24 -50 44 -11 L47 21Z',NIGHT)
        out += pair(path('M44 -16 Q62 13 58 50 L38 43 29 -1Z',NIGHT)+oval(47,13,15,20,RED))
        out += path('M-40 8 Q-43 -31 -16 -26 L0 -16 Q31 -37 39 -5 L32 17 Q0 39 -36 21Z',SNOW)
        out += cord('M-26 -29 Q0 -48 29 -29',GOLD,7)
        out += pair(oval(20,-31,18,14,BRASS)+oval(20,-31,12,10,SKY)+shine(17,-34)+ball(17,1,6,INK))
        return out+path('M-39 18 Q0 0 39 18 L0 37Z',ORANGE)+line('M-23 18 Q-14 16 -7 17',SUN,3)
    out = path('M-5 -23 Q-18 -45 -9 -54 L5 -43 14 -54 15 -28Z',NIGHT)
    out += path('M-47 49 Q-59 33 -49 -8 Q-46 -42 1 -42 Q42 -40 48 -11 L55 37 42 49 28 28 -27 30Z',NIGHT,3.8)
    out += path('M-39 18 Q-46 -23 -19 -24 Q-6 -25 0 -12 Q8 -27 23 -24 Q44 -19 39 18Z',SNOW)
    out += pair(ball(17,-5,6,INK)+oval(28,5,6,3,PINK,0))
    out += path('M-10 6 Q0 -5 10 6 L0 14Z',ORANGE)
    out += path('M-36 36 Q-3 8 34 36 L26 48 Q0 38 -28 48Z',NIGHT)
    return out+at(fur(),0,16,0,.87,.63)+bow(38,32,-12,.6)


def parcel(x, y, a, s):
    envelope = path('M-21 -14 H21 V14 H-21Z',SNOW,2.8)
    envelope += line('M-20 13 L-3 -1 M20 13 L4 -2',BLUE,1.8)
    envelope += path('M-21 -14 H21 L0 3Z',CREAM,2)
    return at(envelope+ball(0,2,5,RED),x,y,a,s)


def post(field):
    if field:
        out = parcel(-33,-24,-22,1.36)+parcel(26,-28,22,1.23)
        out += path('M-56 2 C-54 -27 15 -48 47 -16 L49 17 -46 24Z',RED,3.7)
        out += path('M-56 1 Q-22 9 42 -10 L51 11 Q-2 30 -51 21Z',FIR)
        out += path('M-51 14 Q-80 23 -52 36 Q-5 49 42 13 Q-12 25 -51 14Z',NIGHT)
        out += line('M-48 31 Q-29 36 -13 29',ICE,3)+line('M-35 9 L-10 10',GOLD,3)
        return out+parcel(25,4,-15,.86)+holly(-32,-6,-23,.61)
    out = path('M-38 24 V-30 Q0 -73 38 -30 V24Z',RED,3.7)
    out += path('M-50 -22 Q-28 -72 12 -53 Q40 -47 51 -23 Q34 -18 17 -23 L-24 -20Z',RED)
    out += path('M-48 -30 Q-27 -67 9 -59 Q39 -55 48 -30 L25 -34 Q18 -18 7 -32 Q-8 -40 -18 -31 Q-33 -40 -48 -30Z',SNOW)
    out += path('M-30 -13 H30 V1 H-30Z',GOLD,2.4)+line('M-23 -6 H23',INK,5)
    out += pair(line('M32 7 V16',PINK,3))
    return out+band(NIGHT)+parcel(-3,5,8,.81)+pair(ball(30,24,5))


def note(x,y,a=0,s=1,c=GOLD):
    music = path('M-4 11 V-18 Q6 -18 13 -4 L3 -8 V12Z',c,2.7)+oval(-6,11,9,7,c,2.8)
    return at(music+shine(-9,9,4),x,y,a,s)


def choir(field):
    if field:
        out = path('M-46 -28 Q-24 -50 0 -31 Q24 -50 46 -28 L39 29 0 37 -39 29Z',RUBY,3.6)
        out += path('M-53 -34 Q-23 -57 0 -32 Q23 -57 53 -34 L46 8 Q27 -4 0 15 Q-23 -3 -46 8Z',CREAM)
        out += line('M0 -32 V14',BRASS,3)
        out += pair(line('M7 -22 Q27 -36 43 -28 M7 -14 Q27 -28 42 -20 M7 -6 Q26 -20 41 -12',BRASS,1.6))
        out += note(-22,-20,-10,.77,NIGHT)+note(22,-19,5,.72,NIGHT)
        return out+band(FIR)+bow(0,19,0,.79)+pair(bell(45,28,-10,.59))
    out = puff(-21,-44,.83)+path('M-47 25 Q-65 -11 -26 -34 C23 -65 62 -22 44 26Z',PLUM)
    out += path('M-44 8 Q-46 -23 -24 -36 Q-39 6 -31 17Z M-11 -36 Q7 -25 6 20 L22 17 Q26 -24 -11 -36Z',RUBY,2)
    out += pair(cord('M44 26 Q34 44 46 55',RED,6)+ball(46,55,6))
    out += at(fur(),0,3,0,.92,.78)
    return out+pair(note(27,18,13,.73))+note(3,-13,6,1.09)+bow(-37,27,-15,.63)


def fir_tree(x,y,s=1):
    tree = path('M0 -58 L23 -27 13 -29 36 -6 21 -9 46 16 Q0 38 -46 16 L-21 -9 -36 -6 -13 -29 -23 -27Z',FIR)
    tree += line('M-19 -28 Q-3 -19 19 -28 M-30 -6 Q-9 4 29 -6',MINT,3)
    tree += ball(-15,10,5,RED)+ball(20,12,5)+ball(8,-14,5,RED)+shine(-7,-31,5)
    return at(tree+sparkle(0,-53,.65),x,y,0,s)


def evergreen(field):
    if field:
        out = pair(at(fir_tree(0,0,.67),37,2,33))
        out += path('M-43 19 Q-28 -46 1 -54 Q31 -41 44 23Z',TEAL)
        out += path('M0 -34 L13 -10 30 -23 25 -5 50 -18 42 23 0 42 -43 23 -50 -18 -25 -5 -30 -23 -13 -10Z',FIR)
        out += pair(cord('M0 22 Q36 23 46 -5',GOLD,3)+ornament(37,24,.51,RED))
        return out+flake(0,-30,0,.76)+bow(0,17,0,1)
    out = path('M0 -77 L30 -35 18 -38 45 -9 30 -15 57 19 Q0 49 -57 19 L-30 -15 -45 -9 -18 -38 -30 -35Z',FIR)
    out += path('M-43 -10 L-19 -38 0 -30 19 -38 43 -10 Q0 2 -43 -10Z',TEAL,2.7)
    out += cord('M-22 -42 Q-5 -28 20 -43 M-34 -16 Q-4 1 35 -11',GOLD,3.7)
    out += ball(-11,-17,6,RED)+ball(24,-22,5,BLUE)+ball(-28,10,6,RED)+ball(11,6,6,SUN)
    return out+sparkle(0,-68,1)+at(fur(),0,16,0,1,.81)+shine(5,-42)


def polar(field):
    if field:
        out = pair(oval(35,-30,19,18,SNOW)+oval(35,-30,11,11,ICE))
        out += path('M-50 6 Q-45 -43 3 -42 Q46 -41 51 14 L40 33 -36 30Z',SNOW)
        out += pair(path('M38 9 L59 -1 55 42 33 53 27 17Z',TEAL)+ball(45,33,7))
        out += pair(oval(20,-5,19,16,FIR)+oval(19,-5,13,11,SKY)+shine(14,-8)+line('M20 -1 L26 -7',WHITE,2.3))
        out += path('M-36 18 Q0 2 36 18 L30 32 -4 39 -30 32Z',BLUE)
        return out+oval(0,11,11,8,NIGHT)+shine(-3,8)+flake(0,29,0,.42)
    out = pair(oval(35,-31,19,18,SNOW)+oval(35,-31,11,10,PINK))
    out += path('M-55 35 C-61 -61 53 -69 55 26 L50 43 23 33 -33 39Z',SNOW,3.9)
    out += pair(ball(20,-10,6,INK)+oval(30,0,7,4,PINK,0))
    out += seam('M-36 -17 Q-2 -46 37 -17',SKY)
    out += oval(0,4,18,13,CREAM)+oval(0,0,9,6,INK)+shine(-2,-2,4)
    out += path('M-43 36 Q-22 14 0 18 Q34 19 45 37 L26 48 -28 48Z',NIGHT)
    out += path('M-55 47 Q-46 16 2 14 Q56 17 55 48 L36 51 Q30 29 0 31 Q-32 30 -36 53Z',RED)
    return out+pair(puff(46,51,.62))+line('M-28 29 Q-13 19 11 22',PINK,3)


def globe(field):
    if field:
        out = pair(path('M17 29 L27 -26 41 -8 61 -41 51 30Z',GOLD,3.6))
        out += pair(ball(60,-39,6,BLUE))
        out += oval(0,-21,38,38,ICE,3.6)
        out += puff(0,-17,1.03)+puff(0,3,1.25)
        out += pair(ball(6,-18,2.7,INK)+cord('M15 0 L29 -13',CAKE,2))
        out += path('M-6 -11 L-21 -9 -2 -6Z',ORANGE,2)
        out += path('M-15 -30 H-9 V-44 H10 V-30 H16 V-26 H-15Z',NIGHT,2.6)
        out += line('M-11 -4 Q2 0 16 -5',RED,5)+shine(18,-39,8)
        out += pair(flake(44,-2,17,.67))
        out += path('M-55 10 L-32 18 -24 2 -12 16 0 2 12 16 24 2 32 18 55 10 48 38 Q0 56 -48 38Z',BLUE)
        out += cord('M-46 31 Q0 48 46 31',ICE,3)+pair(ball(35,27,5,RED))
        return out+sparkle(0,26,.94)
    out = pair(path('M18 14 L32 -36 43 -11 64 -30 49 28Z',GOLD,3.5))
    out += pair(ball(63,-30,6,RED)+line('M56 -13 L50 4',CREAM,3))
    out += oval(0,-21,37,37,GOLD,3.7)+oval(0,-21,32,32,SKY)
    out += oval(0,-4,26,10,SNOW)+fir_tree(-1,-11,.54)
    out += line('M-26 -27 Q-23 -35 -18 -39',WHITE,3.8)
    out += shine(16,-39,6)+shine(24,-22,4)
    out += path('M-57 0 L-34 11 -27 -6 -14 11 0 -3 14 11 27 -6 34 11 57 0 48 34 Q0 52 -48 34Z',GOLD,3.7)
    out += path('M-50 12 Q0 28 50 12 L46 28 Q0 44 -46 28Z',RED,2.4)
    out += pair(ball(36,24,5,ICE)+ball(27,-4,4,FIR))
    return out+sparkle(0,22,.88)+ball(0,23,6,RED)


def bells(field):
    if field:
        out = path('M-44 19 Q-63 -46 0 -49 Q64 -46 44 19Z',FIR)
        out += path('M-42 10 Q-22 -14 0 -7 Q20 -14 42 10 L47 28 Q0 43 -47 29Z',RED)
        out += pair(cord('M19 -15 Q60 -44 61 2',GOLD,5)+bell(56,15,-12,.94))
        out += line('M-32 -21 Q-28 -31 -14 -35',MINT,4)
        return out+holly(0,-13,-8,.81)+bell(0,20,0,1.14)
    out = path('M-48 20 C-56 -9 -67 -47 -12 -31 Q7 -71 31 -62 Q27 -37 16 -22 Q52 -46 63 -19 L44 15Z',RED)
    out += line('M-39 -22 Q-16 -22 -13 3 M24 -14 Q25 -5 18 -1',PINK,4)
    out += path('M-53 -5 L-21 17 0 -6 19 17 49 -6 45 26 Q0 47 -45 26Z',TEAL)
    out += pair(bell(43,26,-15,.83))
    return out+bell(0,28,0,1.12)+bell(31,-60,14,.71)+shine(-36,-14)


def star(field):
    if field:
        out = pair(path('M2 6 L56 -50 45 -20 73 -32 53 -4 73 -6 46 24 14 28Z',GOLD))
        out += pair(line('M29 10 L52 -8 M42 13 L56 5',CREAM,3.6))
        out += path('M-50 8 L-17 -7 0 -41 17 -7 50 8 46 48 23 33 15 25 -15 25 -23 33 -46 48Z',RUBY)
        out += sparkle(0,-19,1.75)+ball(0,-15,9,RED)
        return out+pair(sparkle(35,18,.59)+ball(25,29,4,SUN))+bow(0,22,0,.72,FIR)
    out = cord('M-43 21 C-89 -52 1 -89 41 -52 C59 -36 65 -3 43 22',GOLD,7)
    out += pair(sparkle(49,-26,.81,14)+sparkle(48,6,.48)+ball(29,-53,6,RED))
    out += path('M-50 4 Q-24 17 0 -7 Q28 14 50 4 L41 31 0 47 -41 31Z',FIR)
    out += cord('M-45 17 L0 38 45 17',GOLD,4)
    out += sparkle(0,-27,1.89)+shine(-8,-37,9)
    return out+holly(0,21,0,.72)+pair(sparkle(29,13,.47))


def save(shape, stem):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="-110 -110 220 220" '
           'stroke-linejoin="round" stroke-linecap="round"><defs>' + ''.join(gradients.values()) + '</defs>' + shape + '</svg>')
    item_icon(svg).save(OUT / f'item-{stem}.webp', lossless=True, method=5)
    gradients.clear()


if __name__ == '__main__':
    for draw in (santa, reindeer, elf, snowman, gingerbread, peppermint, nutcracker, holly_wreath,
                 bauble, sleigh, robin, snowflake, pudding, cracker, poinsettia, carousel, penguin,
                 post, choir, evergreen, polar, globe, bells, star):
        key = 'holly' if draw is holly_wreath else draw.__name__
        save(draw(False), f'christmas_{key}_head')
        save(draw(True), f'fieldwork_christmas_{key}_head_kit')
