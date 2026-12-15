"""Draw the Lantern Market paper crafts and tea ceramics from vector artwork.
Run with Python 3, CairoSVG and Pillow. Only the die-cut WebPs ship.
"""
from io import BytesIO
from math import cos, sin, radians
from pathlib import Path

import cairosvg
from PIL import Image, ImageColor, ImageFilter

ICONS = Path(__file__).resolve().parents[2] / 'assets' / 'icons'
INK = '#182044'
LIGHT = '#fffbdc'
ROSE = '#ff7871'
HONEY = '#ffcf48'
JADE = '#33cba0'


def mix(colour, amount):
    light = ImageColor.getrgb('#fff8d4' if amount > 0 else '#151039')
    return '#%02x%02x%02x' % tuple(round(a + (b-a)*abs(amount))
                                  for a, b in zip(ImageColor.getrgb('#'+colour), light))


def pigment(name, colour, glaze):
    # Creamy raised rims and sharp reflected bands on enamel. Paper has
    # broader tonal planes, with the creases picked out separately in ink.
    if name == 'g':
        stops = [(0,-.24), (.18,.26), (.28,.82), (.34,.45), (.51,.05),
                 (.75,-.32), (.84,.08), (.92,.48), (1,-.15)]
        axis = '.34 1'
    elif glaze:
        stops = [(0,-.32), (.12,.01), (.23,.49), (.38,.21), (.62,0),
                 (.75,-.14), (.76,-.37), (.9,-.49), (.98,.02), (1,.12)]
        axis = '.95 .19'
    else:
        stops = [(0,.55), (.24,.25), (.53,0), (.73,-.12), (.74,-.28), (1,-.19)]
        axis = '.34 .92'
    x, y = axis.split()
    paints = ''.join(f'<stop offset="{at}" stop-color="{mix(colour,t)}"/>' for at,t in stops)
    return f'<linearGradient id="{name}" x2="{x}" y2="{y}">{paints}</linearGradient>'


def render(key, material, colours, art):
    shades = colours.split() + ['ffb82b','ffecc6','35447d']
    defs = ''.join(pigment(k, v, material == 'pottery') for k,v in zip('abcgpn', shades))
    vector = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="1152" '
              f'viewBox="-44 -44 288 288" stroke-linecap="round" stroke-linejoin="round">'
              f'<defs>{defs}</defs>{art}</svg>')
    image = Image.open(BytesIO(cairosvg.svg2png(bytestring=vector.encode()))).convert('RGBA')
    image = image.crop(image.getbbox())
    image.thumbnail((438,438), Image.Resampling.LANCZOS)
    sticker = Image.new('RGBA', (480,480))
    sticker.paste(image, ((480-image.width)//2, (480-image.height)//2))
    border = Image.new('RGBA', sticker.size, 'white')
    border.putalpha(sticker.getchannel('A').filter(ImageFilter.MaxFilter(19)))
    border.alpha_composite(sticker)
    border.resize((160,160), Image.Resampling.LANCZOS).save(
        ICONS / f'item-lantern_{key}_{material}.webp', lossless=True, method=6)


def paint(f):
    return f'url(#{f})' if len(f) == 1 else f


def p(d, f='a', w=4.8, edge=INK):
    return f'<path d="{d}" fill="{paint(f)}" stroke="{paint(edge) if w else "none"}" stroke-width="{w}"/>'


def o(x, y, rx, ry, f='a', w=4, edge=INK):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{paint(f)}" '
            f'stroke="{paint(edge) if w else "none"}" stroke-width="{w}"/>')


def l(d, f=INK, w=3):
    return p(d, 'none', w, f)


def gleam(d, w=4):
    return l(d, LIGHT, w)


def at(s, x, y, angle=0, k=1, h=None):
    return f'<g transform="translate({x} {y}) rotate({angle}) scale({k} {k if h is None else h})">{s}</g>'


def pair(s):
    return s + at(s, 200, 0, 0, -1, 1)


def sparkle(x, y, r=9, f=LIGHT):
    return at(p('M0 -10Q2 -2 8 0Q1 2 0 10Q-2 2 -8 0Q-1 -2 0 -10', f, 0), x,y,5,r/10)


def bead(x, y, r=7, f='g'):
    return o(x,y,r,r,f,2.7) + o(x-.28*r,y-.33*r,.36*r,.25*r,LIGHT,0)


def eye(x, y, r=7):
    return o(x,y,r,r*1.2,INK,0) + o(x-.28*r,y-.46*r,.38*r,.38*r,LIGHT,0)


def cord(d, colour='g', w=8):
    return l(d, INK, w+6) + l(d, colour, w)


def diamond(x, y, r, f='g', h=None):
    return at(p('M0 -13L10 0L0 13L-10 0Z', f, 2.8), x,y,0,r/10,(h or r)/10)


def rosette(x, y, count, blade, angle=0):
    return ''.join(at(blade,x,y,angle+360*i/count) for i in range(count))


def tassel(x, y, angle=0, size=1):
    s = p('M-5 0L-14 32L-4 29L0 36L5 29L14 32L5 0Z','b',3.6)
    s += gleam('M-3 10L-6 23M2 11V19',2.6)
    return at(s+bead(0,0,8),x,y,angle,size)


def polar(x, y, r, degrees):
    t = radians(degrees)
    return f'{x+r*sin(t):.2f} {y-r*cos(t):.2f}'


# The paper stall. Sheets, pleats, woodcuts and jointed paper puppets.
def lantern_paper():
    s = cord('M71 39Q95 -23 129 39','b',6)
    s += tassel(100,155,-8) + pair(tassel(78,146,14,.72))
    s += p('M65 30H135V51H65Z M65 135H135V154Q100 165 65 154Z','g')
    s += o(100,31,35,8,'b')
    for j, w in enumerate((44,59,68,72,69,60,46)):
        y = 40+j*14
        s += p(f'M{100-w} {y} Q100 {y+12} {100+w} {y}l5 9 -6 7 Q100 {y+29} {101-w} {y+16}l-6 -8Z','a',3.1)
        s += gleam(f'M{108-w} {y+5}l12 2',3.4)
    s += diamond(100,94,33,'g',30) + diamond(100,94,25,'b',22)
    s += rosette(100,94,5,o(0,-10,5,8,LIGHT,0)) + bead(100,94,6,'c')
    return s + pair(sparkle(49,94,9))


def kingfisher_paper():
    s = p('M98 87L44 14L38 82L74 118Z','b')
    s += p('M118 113L190 155L166 113L119 85Z','c')
    s += p('M27 95L5 183L59 122Z','n') + p('M27 95L23 144L5 183Z','g',2.7)
    s += p('M27 95L54 55L91 65L154 133L79 146L43 125Z','a')
    s += p('M43 125L66 105L115 122L154 133L79 146Z','c',3)
    s += p('M61 87L116 33L180 8L161 74L107 117Z','b')
    s += p('M61 87L180 8L144 67L107 117Z','a',3)
    s += p('M61 87L144 67L107 117Z','n',3)
    s += p('M27 95L67 76L49 110L43 125Z','p',2.4)
    s += gleam('M116 47L164 19M55 62L41 80M80 93L107 88',3)
    return s + eye(47,88,7) + sparkle(137,56,12)


def kite_paper():
    s = cord('M90 107C18 134 47 176 105 151S181 149 153 190','g',4)
    for x,y,a in ((56,132,46),(98,154,-13),(158,155,-45)):
        s += at(p('M0 0L-14 -11L-21 8L0 4L14 15L18 -9Z','b',3.6)+bead(0,1,5),x,y,a)
    k = p('M0 -62L72 -8L0 71L-72 -8Z','a')
    k += p('M0 -62V-8H72Z M-72 -8H0V71Z','b',3.4)
    k += p('M-63 -6L-9 -4L-18 17Z M63 -6L9 -4L18 17Z','g',2.6)
    k += cord('M0 -60V68M-71 -8Q0 -30 71 -8','g',3)
    k += diamond(0,-13,25,'c',22) + diamond(0,-13,16,'g',14) + bead(0,-13,8,'a')
    k += gleam('M-47 -20L-10 -49M15 -42L33 -29')
    return s + at(k,100,68,15) + tassel(32,42,11,.85) + tassel(172,79,-15,.85)


def koi_paper():
    s = cord('M36 48L-6 82L38 122','b',4)
    s += p('M57 51L96 27L125 35L103 70Z M66 115L108 157L99 111Z','c')
    s += p('M133 73L194 43L177 94L199 145L129 111Z','a')
    s += l('M154 86L182 60M148 99L183 130M147 92L177 94')
    s += p('M32 44Q73 31 112 58L151 72V114L112 126Q56 148 32 127Z','p')
    for j in range(4):
        x=64+j*21
        for i in (-1,0,1):
            y=89+i*(24-j*2)+j
            s += at(p('M-7 -12Q23 0 -7 12L-13 0Z',('a','b','c')[(i+j)%3],2.8)
                    + gleam('M-4 -6L3 -2',2.6),x,y,0,1-j*.07)
    s += p('M29 44Q91 33 71 86Q85 144 27 126Z','a')
    s += o(32,85,15,42,'g') + o(32,86,9,32,'n',2.7)
    s += o(59,69,15,15,'p',3) + eye(58,68,9)
    s += p('M66 98L112 113L94 122L68 115Z','g',3) + l('M71 104L93 114')
    return at(s+gleam('M46 47L61 49'),-9,28,-12)


def orchid_paper():
    s = p('M77 95L26 14L88 43L109 104L167 18L144 111L103 136Z','c')
    s += l('M28 18L96 110M108 120L160 30')
    s += p('M95 120L56 177L86 168L96 194L107 133L140 184L154 157L176 156L118 109Z','b')
    for x,y,a,k in ((151,83,41,.69),(66,115,-38,.87),(90,70,10,1)):
        flower = ''
        for angle, scale in ((0,.9),(148,.82),(-148,.82),(75,1.04),(-75,1.04)):
            petal = p('M0 3L-24 -23L-17 -50L4 -61L24 -44L21 -23Z','a')
            petal += p('M0 1L4 -61L21 -23Z','b',2)
            petal += gleam('M-16 -27L-12 -44L-4 -49',3)
            flower += at(petal,0,0,angle,scale)
        flower += p('M-16 -10L0 -5L16 -10L12 6L20 21L0 34L-20 21L-12 6Z','g',3.6)
        flower += p('M-9 7L0 14L9 7L6 21H-6Z','b',2.3) + bead(0,-1,7,'p')
        s += at(flower,x,y,a,k)
    return s


def windmill_paper():
    s = cord('M95 93L129 188','g',10)
    for i,f in enumerate(('a','c','b','p')):
        vane = p('M0 0L-66 -66Q-12 -75 17 -57Q41 -34 0 0Z',f)
        vane += p('M0 0Q-30 -29 17 -57Q38 -42 0 0Z','g',3)
        vane += gleam('M-52 -61Q-19 -65 0 -59')
        vane += diamond(-26,-46,9,'n',7) + sparkle(-26,-46,6)
        s += at(vane,92,89,i*90-13)
    return s + bead(92,89,21) + bead(92,89,13,'a') + sparkle(93,87,8)


def bamboo_paper():
    s = cord('M33 39L100 7L167 39','b',5)
    s += p('M43 33H157V173H43Z','c') + p('M51 43H149V157H51Z','p',3)
    s += o(108,85,28,28,'b',0)
    for x,y,a,k in ((111,146,24,.74),(62,146,12,1),(91,150,-13,.88)):
        cane = p('M-6 0L-4 -103L5 -111L6 0Z','a',2.6)
        for i in range(3):
            cane += l(f'M-7 {-14-31*i}l14 -1',INK,4)
            cane += gleam(f'M-2 {-19-31*i}v-16',2)
        for j in (-1,1):
            for b in (34,71,112):
                cane += at(p('M0 0Q-12 -17 0 -35Q9 -15 0 0','a',2.1),0,-50-26*j,j*b,.92)
        s += at(cane,x,y,a,k)
    s += p('M128 127H142V149H128Z','b',1.5) + gleam('M132 132H138V138H132V144H138',2)
    for y in (33,168):
        s += at(cord('M-69 0H69','g',11)+p('M-61 -10H61V10H-61Z','a',3.7)
                + gleam('M-53 -4H39'),100,y)
    return at(s,17,-7,9)


def ferry_paper():
    s = p('M68 97V44H107V97Z','n') + p('M64 38H111V56H64Z','b')
    s += p('M121 101V14L173 29L121 49Z','b') + gleam('M128 25L150 30')
    s += p('M7 95L67 66H135L193 95L101 152Z','c')
    s += p('M40 111L73 71H126L161 111Z','p')
    s += p('M126 71L114 92L161 111Z','g',3)
    s += p('M54 93L76 81L90 106H64Z M94 79H107L116 99H99Z','a',2.7)
    s += p('M7 95L99 115L193 95L150 156H50Z','a')
    s += p('M7 95L99 115L50 156Z','b',3.5) + p('M193 95L99 115L150 156Z','n',3.5)
    s += gleam('M23 106L93 122L174 106',3.5)
    s += bead(102,136,12,'g')+bead(102,136,6,'c')
    return s + l('M32 162Q48 176 64 162Q80 176 96 162Q112 176 128 162Q144 176 160 162',INK,9) + l('M32 162Q48 176 64 162Q80 176 96 162Q112 176 128 162Q144 176 160 162','#58dfef',4)


def butterfly_paper():
    s = cord('M100 79V165','g',10) + tassel(100,167,0,.82)
    left = cord('M97 79Q96 32 74 24','g',3) + bead(74,22,6)
    left += p('M98 123L54 146L27 139L11 104L25 80L6 56L15 20L54 27L78 53L100 104Z','n')
    left += p('M95 116L24 48L23 31L54 39L79 67Z','a',3)
    left += p('M96 118L21 69L19 55Z M96 118L20 104L33 88Z','b',3)
    left += p('M96 118L57 134L32 127L25 111Z','c',3)
    left += p('M95 115L47 38L68 79Z M95 119L40 131L62 128Z','p',1.9)
    left += bead(39,52,10,'g') + eye(39,52,5) + bead(26,66,4,'g')
    left += sparkle(45,106,9) + sparkle(69,70,8)
    left += gleam('M15 45L20 26L43 30M19 111L28 126',3)
    s += pair(left) + diamond(100,100,10,'g',26) + bead(100,77,10,'b')
    return s + diamond(100,122,13,'c') + bead(100,122,6)


def pineapple_paper():
    s = p('M100 76L77 36L84 7L103 27L125 5L119 49Z','b')
    s += p('M66 83L41 24L80 43L99 65L111 36L153 24L130 80Z','c')
    s += p('M61 88L32 58L81 62L97 40L113 62L163 57L138 88Z','b')
    s += gleam('M50 32L77 52M123 47L143 32M98 49L95 67',3)
    s += p('M48 87L71 71H128L151 88L160 122L149 160L125 182L100 189L74 183L48 161L40 123Z','a')
    for j, w in enumerate((2,3,4,5,4,3,2)):
        for i in range(w):
            x,y=100+23*(i-(w-1)/2),80+16*j
            fold = p('M-12 0L0 -16L12 0L0 16Z','a',2.9)
            fold += p('M0 -16V16L12 0Z','g',1.9) + gleam('M-6 -2L-2 -8',2.6)
            fold += p('M-5 -1L0 0L5 -1L0 6Z',INK,0)
            s += at(fold,x,y)
    return s + sparkle(58,114,13) + sparkle(113,143)


def shophouse_paper():
    s = p('M7 118L100 93L193 119V166L100 192L7 164Z','p')
    s += p('M7 133L100 160L193 134V166L100 192L7 164Z','b',3.2)
    s += p('M12 143L100 169L185 144L185 159L100 183L12 158Z','g',2.7)
    s += l('M100 155V191')
    side = p('M36 51L100 32V157L36 138Z','a')
    side += p('M36 85L100 81V98L36 99Z','p',3.5)
    side += p('M45 141V111Q67 88 87 110V152Z','n',3.6)
    side += l('M67 104V145',HONEY,3)
    side += p('M41 62L58 58V80L41 81Z M67 55L88 50V77L67 78Z','c',3)
    side += gleam('M46 68L53 66M46 75L53 73M73 62L83 59M73 70L83 67',2.5)
    side += p('M19 64L37 28L100 9V39Z','b')
    side += gleam('M39 52L49 30M57 46L65 25M76 40L81 21',3)
    return s + pair(side) + diamond(100,89,13,'g') + bead(100,89,6,'b')


def hornbill_paper():
    s = p('M17 72L22 29L49 60L49 23L86 51L123 38L148 63L181 53L172 124L144 168L70 183L28 144Z','n')
    s += p('M17 72L60 86L41 131L70 183L28 144Z M93 47L67 94L140 72Z','a',3)
    s += p('M46 112L71 134L102 124L91 175L65 160Z','p')
    s += p('M60 103L80 73L109 77L120 111L84 132Z','c',3.6)
    s += p('M71 102L84 86L106 95L98 110L82 116Z',INK,2.8)
    s += p('M107 90L146 70L179 80L197 110L184 149L157 119L121 123Z','g')
    s += p('M113 103L167 96L184 149L153 116L121 123Z','b',3.3)
    s += p('M110 91L108 49L134 23L167 14L154 44L172 69L147 84Z','b')
    s += p('M111 90L134 23L139 57L172 69Z','g',2.8)
    s += gleam('M118 50L136 30L152 24M164 81L180 92M35 87L43 91')
    return s + bead(45,103,6) + sparkle(139,68,10)


def lotus_paper():
    s = p('M8 125L62 87H146L194 125L135 167H63Z','b')
    s += p('M9 125L105 136L63 166Z M105 136L194 125L135 167Z','c',3)
    petal = p('M0 0L-30 -47L0 -102L29 -47Z','a')
    petal += p('M0 0L29 -47L0 -102L6 -45Z','c',2.7)
    petal += gleam('M-22 -48L-4 -86',3.6)
    for angle in (0,-32,32,-66,66):
        s += at(petal,100,127,angle,1 if abs(angle)<50 else .93)
    s += o(100,107,30,15,'g')
    for x in (78,89,100,111,122):
        y=77+abs(x-100)*.65
        s += cord(f'M{x} 111V{y}','g',3) + bead(x,y,5,'g')
    for angle in (-65,65,-35,35,0):
        s += at(petal,100,157,angle,.93,.73)
    return s + sparkle(83,117,9) + sparkle(131,122,7)


def thunder_paper():
    s = cord('M38 73Q34 0 115 38','g',6)
    s += p('M32 63L149 32L174 149L57 176Z','b')
    for j in range(5):
        x, y = 31+j*16, 63-j*4
        s += at(p('M0 0L12 -10L24 0L51 110L39 116L27 111Z','a',3.4)
                + p('M12 -10L39 116L51 110L24 0Z','b',2.4)
                + gleam('M8 1L21 57',3),x,y)
    s += o(136,91,59,69,'g') + o(136,91,48,58,'n')
    for j in range(12):
        a = radians(j*30)
        s += bead(136+54*sin(a),91+63*cos(a),3.6,'c')
    s += p('M138 38L101 100L128 97L117 143L169 74L142 80L161 42Z','g',3.5)
    s += gleam('M139 47L115 88L129 87')
    s += p('M31 69L4 121L24 114L15 145L54 92L34 99Z','c',3.4)
    return s + sparkle(157,109,9) + sparkle(110,63,7)


def seashell_paper():
    s = p('M78 154L45 168L28 131L65 121H135L172 131L155 168L122 154Z','b')
    for i in sorted(range(-4,5),key=abs,reverse=True):
        f = ('a','c','a','p','b')[abs(i)]
        segment = p('M0 0L-20 -124L0 -141L20 -124Z',f,3.7)
        segment += p('M0 0L0 -141L20 -124Z','p' if f!='p' else 'c',2.3)
        segment += gleam('M-13 -118L-6 -125M-9 -106L-4 -60',3)
        segment += diamond(0,-96,6,'g',9)
        s += at(segment,100,161,i*16,.97-.085*abs(i))
    return s + o(100,153,32,19,'g') + bead(100,147,19,'p') + sparkle(96,139,9)


def otter_paper():
    s = p('M72 142L43 159L16 141L33 175L75 183Z','a')
    s += p('M64 91L56 184L97 174L141 185L132 88Z','a')
    s += p('M97 106L76 137L97 174L122 140Z','p',2.7)
    paw = p('M63 109L34 116L47 145L78 131Z','b',3.6)
    paw += p('M42 121L55 116L64 125L50 132Z','p',2.4)
    s += pair(paw + p('M68 53L31 61L21 30L48 19L67 31Z','a') + diamond(43,40,12,'b'))
    s += p('M27 59L70 28H130L172 58L180 97L143 119L100 127L57 119L20 97Z','a')
    s += pair(p('M23 94L68 79L100 92V126L56 116Z','p',2.8)
              + eye(64,72,9) + l('M32 91L6 83M32 98L10 106',INK,3.8)
              + o(46,85,10,5,ROSE,0) + gleam('M43 55L66 39'))
    s += p('M83 86L100 79L117 86L100 99Z',INK,3)
    s += l('M100 96V103Q93 111 82 103M100 103Q109 111 118 103',INK,3.5)
    return s + gleam('M91 86L99 84',3) + diamond(100,139,10,'c')


def compass_paper():
    s = o(100,100,65,65,'g') + o(100,100,57,57,'n',3.2)
    s += rosette(100,100,24,l('M0 -47V-54',LIGHT,2.5))
    for angle in (45,135,225,315,0,90,180,270):
        blade = p('M0 -94L24 -23L0 0L-24 -23Z','p' if angle else 'b',4)
        blade += p('M0 -94V0L24 -23Z','a' if angle%90==0 else 'c',2.8)
        blade += gleam('M-15 -27L-5 -61',3)
        blade += diamond(0,-35,8,'g',11)
        s += at(blade,100,100,angle,.73 if angle%90 else 1)
    s += o(100,100,25,25,'g') + o(100,100,17,17,'b')
    return s + sparkle(100,100,16) + sparkle(47,86,8)


def fox_paper():
    s = p('M95 163L133 90L180 68L194 130L168 173L117 185Z','a')
    s += p('M133 90L188 23L180 68L152 119L146 94Z','p',3.5)
    s += p('M180 68L159 148L119 183L168 173Z','b',3)
    s += p('M36 181L56 90L105 73L140 148L141 184Z','a')
    s += p('M45 104L100 96L75 171Z M56 163L67 180L43 181Z M91 161L105 182L80 182Z','p',3.2)
    s += p('M98 169L141 185L121 137Z','b',3)
    s += p('M18 53L22 7L71 40L126 4L135 55L119 98L76 133L27 92Z','a')
    s += p('M29 25L55 45L32 56Z M96 45L119 22L124 53Z','c',3)
    s += p('M19 56L76 103L133 58L119 98L76 133L27 92Z','p',3.3)
    s += p('M37 42L76 105L111 41L77 57Z','g',2.5)
    s += l('M37 72L55 79L59 75M91 74L97 79L115 72',INK,5.2)
    s += p('M63 101H89L76 112Z',INK,2.4)
    return s + gleam('M109 114L122 134M172 96L162 134',3.8) + sparkle(75,72,8)


def rabbit_paper():
    # A window in the back panel of a miniature moon-stage.
    s = o(101,98,85,85,'b') + o(101,98,77,77,'n')
    s += p('M109 23C-9 105 113 204 173 101C165 192 23 190 25 94Q29 27 109 23Z','g',3)
    s += gleam('M38 77Q46 49 66 42M39 106L47 124')
    for x,y,h in ((99,47,11),(155,119,10),(62,85,7),(132,27,6),(53,50,8)):
        s += sparkle(x,y,h)
    s += p('M89 156L99 116L88 96L99 82L87 62L88 36L104 51L115 80L131 47L154 34L153 54L131 85L142 107L124 122L143 151L112 161Z','p',4)
    s += p('M128 80L148 45L139 69Z M98 56L111 81L101 73Z M120 124L140 151L112 153Z','c',2.3)
    s += eye(104,98,6) + o(116,110,7,4,ROSE,0) + p('M87 97L96 102L89 108Z',INK,2)
    s += diamond(98,139,11,'b') + bead(141,136,11,'p')
    s += p('M27 185L47 153H153L173 185Z','b') + gleam('M41 176H155')
    return s + diamond(100,168,17,'g',11) + bead(100,168,7,'a')


def sunbird_paper():
    s = cord('M27 53L107 13L180 52M58 51V126M139 51V121M108 51V164','g',3.4)
    s += cord('M17 51Q100 41 187 51','b',6)
    for x,y in ((28,60),(178,61),(109,171),(140,140)):
        s += diamond(x,y,12,'c',14) + bead(x,y,5)
    s += p('M77 121L6 144L32 146L15 172L85 144Z','b')
    s += p('M26 149L79 122L73 132Z','g',2.2)
    s += p('M106 111L112 75L148 70L159 83L192 102L153 96L116 138L66 145Z','a')
    s += p('M147 86L163 83L192 102L151 94Z','g',2.6)
    s += p('M79 135L135 111L151 95L144 123L115 146L65 144Z','c',3)
    s += p('M100 126L48 100L19 59L88 72L122 105Z','b')
    s += p('M19 59L94 97L122 105L88 72Z M29 75L92 103L101 123L49 101Z','a',2.6)
    s += p('M36 65L68 82L89 78Z M48 86L75 103L94 111Z','g',2.1)
    return s + eye(136,85,6) + sparkle(111,128,8) + gleam('M50 66L82 73M116 78L123 76',2.7)


def firefly_paper():
    s = cord('M56 54C31 -10 165 -11 143 53','g',6.5)
    s += p('M55 43H145L172 79L160 158L130 186H70L40 158L28 79Z','a')
    s += p('M28 79L60 85H140L172 79L145 48H55Z','b',3)
    s += p('M60 85L67 157L40 158L28 79Z M140 85L133 157L160 158L172 79Z','c',3)
    s += p('M69 77L83 63H116L131 77L127 147L112 161H88L73 147Z','n',3)
    s += pair(p('M101 116L67 99L50 110L65 131Z','p',3.1)
              + l('M101 103L82 82',HONEY,3.1) + bead(82,82,4))
    s += o(100,129,14,20,'g',3.6) + o(100,107,11,11,'b',3.1)
    s += gleam('M89 131Q100 136 111 131M98 139L103 138',3)
    for x,y in ((85,146),(119,89),(52,144),(153,103),(39,89)):
        s += sparkle(x,y,8)
    s += p('M44 31H156L146 54H54Z M48 163H152L132 185H68Z','g')
    return s + pair(l('M62 36L67 48M73 36L78 48M72 168L80 179',INK,2.7)) + diamond(100,43,11,'b',8)


def phoenix_paper():
    s = p('M4 26L61 45L136 22L197 45V179L136 156L61 180L4 158Z','b')
    s += p('M11 36L54 50V169L11 151Z M68 49L129 31V151L68 170Z M143 32L190 49V168L143 149Z','g',3)
    s += o(95,83,24,24,'a',2.7)
    s += p('M21 145Q43 92 69 116Q75 89 109 91Q98 67 126 55L119 40L144 55L151 68L128 63Q108 72 130 100L118 130L104 114Q71 102 63 143L55 120Z','a',3.4)
    s += p('M89 107Q58 109 26 64L42 70L33 40L68 74L66 57L102 94Z M109 108L178 57L167 94L185 89L162 116L177 117Q153 138 109 108Z','c',3.2)
    s += p('M119 113Q107 146 79 153Q93 135 88 129L70 148L87 114Z','b',3)
    s += gleam('M48 63L81 91M46 78L69 94M132 107L165 80M141 111L160 103M99 122L94 134',3)
    s += eye(129,57,4) + l('M61 45V180M136 22V156',INK,3.5)
    return s + sparkle(33,116,9) + sparkle(162,137) + sparkle(92,56)


def qilin_paper():
    s = cord('M55 89L28 195M151 96L167 187','g',5)
    s += p('M146 95L169 66L164 37L192 60L182 85L193 83L181 117L145 121Z','b')
    s += p('M159 101L181 68L177 89Z','g',2)
    for x,y,a in ((74,105,-14),(124,97,-19),(147,94,26),(91,101,36)):
        s += at(p('M-13 0L8 -3L10 33L0 46L1 58L-23 62L-21 46L-9 33Z','a',3.8)
                + p('M-21 48L1 47V58L-23 62Z','g',2.5) + bead(0,29,6),x,y,a)
    s += p('M52 110L77 65L105 78L127 61L171 84L152 118L130 107L112 129L78 113L58 122Z','c')
    for j in range(4):
        s += diamond(85+20*j,95+(-1)**j*4,13,'a',16) + bead(85+20*j,95+(-1)**j*4,6)
    s += p('M19 57L25 19L47 42L64 34L77 3L84 29L111 17L92 59L106 86L76 118L31 94Z','b')
    s += p('M19 65L33 42L72 49L86 79L64 98L66 114L21 116L6 96L27 81Z','a')
    s += p('M10 96L42 82L59 95L55 105L24 111Z M35 54L62 54L77 80L39 83Z','p',3.4)
    s += eye(53,69,11) + eye(23,96,4) + bead(78,93,9)
    return s + gleam('M40 35L55 39M77 47L95 32M35 98L46 97',3)


def eclipse_paper():
    s = o(100,100,88,88,'b') + o(100,100,80,80,'g',3)
    s += rosette(100,100,20,p('M-10 -78L0 -64L10 -78Z','a',2.8)+o(0,-74,2.8,2.8,LIGHT,0))
    s += o(100,100,66,66,'n',4)
    s += rosette(100,100,12,p('M-10 -32L0 -56L10 -32Z','c',3.2),15)
    s += o(100,100,38,38,'g',3.5) + o(112,94,33,33,'b',4)
    s += p('M111 100L160 158L188 158L170 190L148 178L148 165L92 107Z','a',3.3)
    s += diamond(164,168,11,'g') + bead(100,100,12,'g')
    s += p('M79 16L100 47L121 16L100 0Z','a',3.8) + diamond(100,20,10,'g')
    return s + sparkle(119,81,9) + sparkle(56,104,7) + gleam('M71 102Q74 119 87 123',4)


# The kiln. Open forms get a dark interior just below the rolled lip.
def lip(x, y, radius, depth, f='g', inside='n'):
    return (o(x,y,radius,depth,f,4.4)
            + o(x,y,radius*.8,depth*.59,inside,2.6)
            + o(x-radius*.42,y-depth*.7,radius*.15,depth*.13,LIGHT,0))


def foot(x, y, r, f='g'):
    return at(p('M-39 -11H39L46 3L41 10Q0 18 -41 10L-46 3Z',f,4.8)
              + gleam('M-34 4L-17 6',3.4),x,y,0,r/46,1)


def lantern_pottery():
    s = foot(100,172,40,'b')
    s += o(100,106,83,66,'b',5)
    for rx in (66,45,19):
        s += o(100,106,rx,65,'a',3.3)
    s += p('M41 55Q100 10 159 55L150 66Q100 81 50 66Z','b')
    s += p('M53 51Q100 4 147 51Q100 68 53 51Z','a')
    s += p('M88 36Q73 13 100 7Q127 13 112 36Z','g') + gleam('M90 23L95 16')
    s += l('M57 61Q100 72 143 61M47 145Q100 169 153 145',HONEY,4.2)
    s += o(100,111,32,33,'g',3.4) + o(100,111,25,25,'b',2.7)
    s += rosette(100,111,6,p('M-6 -8Q-9 -16 0 -21Q9 -16 6 -8L0 -4Z','p',1.6))
    s += bead(100,111,7,'c') + pair(diamond(48,106,9,'g',14))
    return s + gleam('M32 84L29 93M62 78L57 87M73 38L81 35') + sparkle(77,89,9)


def kingfisher_pottery():
    s = cord('M57 74C5 57 -3 136 59 142','b',14) + gleam('M19 95Q21 84 30 81')
    s += foot(92,168,43)
    s += p('M71 45H124Q114 76 143 97C190 197 18 196 38 113Q45 94 62 80Q78 68 71 45Z')
    s += p('M63 35Q92 12 133 32L151 47L129 82L96 77L65 62Z','b')
    s += lip(96,30,34,11)
    s += p('M133 39L201 95L133 66Q120 51 133 39Z','g')
    s += l('M139 51L193 90')
    s += p('M131 73Q104 94 146 106Q165 146 111 165Q134 124 84 92Z','c',3)
    s += p('M65 84Q147 66 97 153Q59 151 37 119L55 125L47 105Z','b',3.6)
    s += p('M49 111Q84 123 111 96Q100 135 68 138Z','a',2.8)
    s += l('M62 123L77 131M80 121L92 125',HONEY,3.5)
    s += o(117,55,12,12,'p',2.5) + eye(118,54,7)
    return s + gleam('M69 47L80 51M61 100Q73 91 83 92M129 97L137 101') + sparkle(97,112,9)


def kite_pottery():
    s = foot(100,172,48,'a') + p('M85 103L69 168Q100 180 131 168L114 103Z','b')
    s += o(100,150,24,10,'g',3.4) + gleam('M85 157L81 165',3)
    s += p('M18 52L55 23L141 23L182 52L156 110L115 135L79 135L41 108Z','a')
    s += p('M18 52L64 64L100 133L40 107Z M182 52L136 64L100 133L156 110Z','b',3)
    s += p('M18 52L55 23H141L182 52L138 75H63Z','g')
    s += p('M36 50L62 31H136L162 50L132 65H68Z','n',3.4)
    s += p('M63 75H138L100 136Z','c',3)
    s += p('M85 112L54 79L69 113Z M115 112L146 79L131 113Z','p',2.3)
    s += diamond(100,93,17,'g',15) + bead(100,93,8,'a')
    return s + gleam('M76 71H118M37 66L43 80M62 91L70 103') + sparkle(84,87,7)


def koi_pottery():
    s = cord('M70 79C4 41 -10 150 72 130','a',14)
    s += gleam('M18 105Q16 82 30 78')
    s += foot(85,174,49,'c')
    s += p('M56 139L21 181L73 170Q105 194 147 185L116 149Z','a')
    s += l('M79 159L44 172M100 161L131 179M90 160L106 175',INK,3)
    s += p('M67 99Q45 90 47 55L62 64L66 37Q86 50 95 58Z','c')
    s += p('M89 45Q113 18 176 21Q150 40 161 73Q174 141 100 165Q61 177 42 139Q28 103 89 45Z','p')
    s += p('M88 46Q107 15 178 24Q150 44 161 73Q155 100 125 99Q80 98 88 46Z','a',3.8)
    s += at(lip(0,0,45,12),138,29,-18)
    for x,y in ((72,94),(57,112),(84,116),(71,134),(103,135)):
        s += at(p('M-13 -7Q0 -14 13 -7Q7 16 0 15Q-13 12 -13 -7Z','g' if x==84 else 'a',2.6)
                + gleam('M-7 -2L-4 5',2.8),x,y,28)
    s += p('M112 88Q124 120 96 147L93 118L80 126Q72 95 112 88Z','c',3.8)
    s += gleam('M108 96L102 121M95 102L88 112M102 50L110 46')
    s += o(130,63,16,17,'g',3) + eye(132,63,10)
    return s + cord('M166 25Q194 21 184 48Q173 63 169 49','g',4) + sparkle(63,124)


def orchid_pottery():
    s = foot(100,156,41,'b')
    s += p('M10 79Q20 30 58 58Q71 0 103 37Q131 17 151 60Q189 40 191 83Q171 152 100 159Q33 160 10 79Z')
    s += p('M17 72Q26 49 59 67Q72 24 101 47Q133 30 147 71Q178 55 182 76Q163 99 101 97Q38 101 17 72Z','b',3.7)
    s += pair(p('M99 153Q37 154 12 82Q33 104 50 77Q87 81 99 153Z','a',3.5)
              + l('M31 99Q44 124 77 138',HONEY,3.7))
    s += p('M100 159Q35 122 58 79Q74 62 100 80Q130 59 143 80Q164 124 100 159Z','p',4)
    s += p('M100 145Q90 133 78 131L82 114Q54 92 77 88L100 107Q120 82 132 90Q142 99 119 115L123 130Z','c',3)
    s += p('M88 96L100 101L112 96L107 117L100 126L93 117Z','g',2.8)
    return s + gleam('M20 73Q28 60 41 63M68 78L80 76M76 99L84 105') + sparkle(54,116,9)


def windmill_pottery():
    s = cord('M58 93C2 7 170 -20 153 92','b',12) + gleam('M45 53Q47 31 74 23')
    s += foot(91,167,45,'b')
    s += p('M123 92Q149 105 167 61L195 71Q176 88 165 123L127 142Z','c')
    s += at(lip(0,0,17,7),180,65,18)
    s += p('M42 72Q100 48 140 71C188 160 122 184 54 161Q2 147 42 72Z')
    s += p('M39 76Q66 27 123 54L145 75Q138 90 93 90Q52 90 39 76Z','b')
    s += o(92,50,18,15,'g',4)
    s += l('M50 73C54 40 143 57 117 73Q94 87 77 72Q74 66 97 67',HONEY,4.4)
    vane = p('M0 0Q-25 -2 -24 -25Q6 -29 0 0Z','c',3.1)
    vane += p('M0 0Q-5 -19 -24 -25Q-1 -31 0 0Z','p',2)
    s += rosette(91,123,4,vane,19) + bead(91,123,8)
    return s + gleam('M44 93Q38 105 39 113M170 83L159 100M85 48L90 43') + sparkle(50,122)


def bamboo_pottery():
    s = foot(94,177,54,'b')
    for y in (123,76,29):
        s += at(p('M-54 0Q-49 27 -55 48Q0 73 55 48Q49 22 54 0Z','a',4.2)
                + p('M-55 41Q0 58 55 41Q63 48 56 55Q2 74 -56 55Q-63 48 -55 41Z','b',3.7)
                + l('M-42 47Q-16 57 17 54',HONEY,3.6)
                + gleam('M-38 13L-38 32'),94,y)
    s += lip(94,29,59,19,'g')
    s += l('M69 153Q116 120 110 78M106 108Q144 92 151 65M81 140L76 107',INK,4)
    for x,y,r,k in ((111,93,-19,.88),(105,111,-58,.86),(131,96,61,1),(149,72,17,.84),
                    (151,72,123,1.08),(77,122,-47,.75),(90,132,82,.9)):
        s += at(p('M0 0Q-22 -21 0 -45Q14 -23 0 0Z','c',3)
                + gleam('M-2 -12L-2 -31',2.2),x,y,r,k)
    return s + sparkle(50,84,9)


def ferry_pottery():
    s = foot(100,149,66,'b')
    s += p('M-3 47Q52 95 98 66Q140 96 204 40L186 119Q169 162 93 154Q23 160 10 113Z','a')
    s += p('M-3 47Q55 41 99 58Q147 39 204 40Q179 116 103 111Q22 116 -3 47Z','g')
    s += p('M15 56Q47 53 99 68Q151 52 184 51Q166 101 101 101Q47 102 15 56Z','b',3.6)
    s += p('M31 65Q72 90 103 77Q144 81 168 65Q143 99 99 97Q57 97 31 65Z','c',2.5)
    s += p('M87 89L99 41L116 90Z','p',3.2) + p('M101 39V14L140 25Z','a',3.2)
    for i in range(5):
        x=38+31*i
        y=132-(2-i)**2*3.6
        s += bead(x,y,10,'g') + bead(x,y,5,'b')
    s += gleam('M22 93L29 106M46 94Q60 103 72 102M130 80L142 77')
    return s + sparkle(161,88,10)


def butterfly_pottery():
    wing = p('M51 83Q25 23 6 42Q-7 68 16 91Q-6 113 14 133Q31 143 55 102Z','c')
    wing += p('M45 85Q17 38 14 54Q12 79 45 85Z M44 100Q8 96 17 117Q27 133 44 100Z','p',3)
    wing += bead(25,68,6,'b') + bead(24,110,5,'b')
    s = pair(wing) + o(100,161,66,15,'b') + o(100,157,46,12,'g',3)
    s += p('M34 79Q39 158 100 159Q161 158 166 79Z','a')
    s += p('M31 73Q100 61 169 73Q169 101 100 100Q31 101 31 73Z','g',3.8)
    s += p('M36 74Q50 36 101 40Q152 36 164 74Q100 101 36 74Z','c')
    s += p('M91 48L75 24L99 16L125 24L109 48Z','g',3.7) + lip(100,23,24,8,'b')
    s += pair(p('M98 121Q69 93 66 110Q63 122 81 124Q72 141 88 142Q95 140 98 121Z','b',3)
              + sparkle(78,115,6) + gleam('M71 54L52 65M51 103L57 117'))
    s += l('M100 114V137M100 120L93 107M100 120L107 107',INK,3.4)
    return s + bead(100,122,6) + sparkle(80,71,10)


def pineapple_pottery():
    s = foot(100,172,41,'c')
    s += p('M49 69Q11 140 67 173Q100 186 133 173Q189 140 151 69Z','a')
    for row,w in enumerate((4,5,4,5,4)):
        for i in range(w):
            x=100+(i-(w-1)/2)*23
            y=78+19*row-abs(x-100)*.12
            tile = p('M0 -8Q13 -12 13 -2Q12 8 0 18Q-12 8 -13 -2Q-13 -12 0 -8Z','a',2.6)
            tile += l('M-5 0L0 5L5 0','#a14a26',2.4) + gleam('M-7 -4L-4 -5',2.8)
            s += at(tile,x,y,0,1-abs(x-100)*.003,1)
    s += p('M42 73Q52 45 100 49Q148 45 158 73Q100 97 42 73Z','c')
    s += p('M96 64Q53 63 42 20Q72 23 82 34Q77 15 98 3Q116 22 114 38Q133 14 157 18Q146 55 109 66Z','b')
    s += p('M99 73Q76 40 100 25Q120 42 99 73Z','c',3.3)
    s += gleam('M57 30L78 50M96 36L95 47M62 70Q95 81 139 69')
    return s + sparkle(61,104,11) + sparkle(76,138,9)


def shophouse_pottery():
    s = p('M29 58L133 43L175 68V166L128 187L29 168Z','a')
    s += p('M128 80L175 68V166L128 187Z','c',3)
    s += p('M18 58L46 13L150 25L187 69L128 90L18 73Z','b')
    s += p('M118 74L150 25L187 69L128 90Z','c',3.8)
    for i in range(5):
        s += at(p('M0 0L25 -39L40 -38L17 2Q10 12 0 0Z','b',3.1)
                + gleam('M11 -9L25 -32',3),20+i*21,56+i*3)
    s += p('M26 64L128 80L182 62L187 74L129 96L24 78Z M22 154L128 171L182 151L178 169L128 189L22 171Z','g',3.7)
    s += p('M65 162V123Q82 101 97 126V166Z','b',3.3)
    s += l('M81 117V163') + bead(75,142,4)
    for x,y,k in ((39,99,1),(99,106,1),(137,107,.9),(156,101,.84)):
        s += at(p('M0 0Q10 -13 19 0V34H0Z','n',3)
                + gleam('M6 6H13M6 14H13M6 22H13',2.6),x,y,0,k,1)
    return s + sparkle(43,146) + sparkle(145,56)


def hornbill_pottery():
    s = foot(96,176,49,'g')
    s += cord('M39 108C-2 21 135 -13 136 80','c',13)
    s += gleam('M30 78Q27 42 67 29',4)
    s += p('M55 81C7 122 34 180 92 177Q161 176 148 120L136 82Z','a')
    s += p('M38 100Q79 150 137 105L139 144Q104 185 54 153Z','p',3.6)
    s += p('M60 90Q130 39 192 113L173 87Q161 61 124 57Z','g')
    s += p('M89 80Q193 44 195 136Q173 104 115 120L90 108Z','b')
    s += p('M105 83Q113 36 162 33Q185 45 147 57Q153 73 137 82Z','g',3.9)
    s += p('M115 101Q176 83 193 135Q171 109 107 122Z','g',3.2)
    s += at(lip(0,0,13,7,'c'),186,125,48)
    s += p('M38 87Q51 45 99 62L113 88Q83 104 38 87Z','a')
    s += bead(74,54,12,'g') + o(83,82,16,15,'c',3.4) + eye(85,81,10)
    s += l('M49 117Q65 156 112 147M46 133Q63 161 93 159','a',4.2)
    return s + gleam('M52 75L59 70M123 63L143 46M133 89Q156 86 165 91') + sparkle(69,132)


def lotus_pottery():
    s = o(100,175,55,13,'c') + o(100,170,41,12,'b',3)
    s += p('M91 106Q98 143 74 168Q101 185 126 168Q102 140 109 106Z','c')
    s += gleam('M91 163L95 147',3)
    s += p('M15 57Q23 7 59 43Q66 18 100 11Q134 18 141 43Q177 7 185 57Q167 129 100 135Q33 129 15 57Z','a')
    s += lip(100,54,74,21,'g','b')
    s += pair(p('M100 131Q25 133 16 58Q70 50 100 131Z','a',4.2)
              + p('M94 125Q48 120 61 46Q116 67 94 125Z','b',3.7)
              + gleam('M31 70L38 85M67 60L71 79',3.2))
    s += p('M100 137Q56 107 100 62Q144 107 100 137Z','a',4.3)
    s += l('M100 128V86M100 117L90 98M100 117L110 98',HONEY,3)
    return s + bead(100,103,7,'g') + sparkle(61,92,9)


def thunder_pottery():
    s = pair(p('M81 54L25 39L33 76L7 70L42 135L61 124L39 93L59 96L50 66L79 76Z','g'))
    s += foot(100,172,49,'c')
    s += p('M74 29Q88 53 58 66L31 105L44 155L77 175H123L156 155L169 105L142 66Q112 53 126 29Z','a')
    s += lip(100,29,34,12,'g')
    s += p('M85 22L80 6H120L115 22Z','c',3.7) + o(100,9,20,7,'b',3.2)
    s += p('M55 104L71 79L103 71L135 86L147 120L135 144L103 158L70 149L52 122Z','c',3.8)
    s += o(100,115,37,37,'n',3.6)
    s += p('M107 73L73 120L96 117L84 159L131 102L107 106L125 75Z','g',3)
    s += gleam('M105 85L88 110M46 103L65 76M86 44L86 51',3.7)
    return s + pair(sparkle(67,87,9)) + sparkle(118,129)


def seashell_pottery():
    s = cord('M124 71C178 14 205 110 156 129','b',14) + gleam('M164 60Q183 70 175 90')
    s += foot(97,171,52,'b')
    s += p('M12 56Q38 65 60 42Q92 7 145 19Q120 55 145 78C198 132 122 194 68 168Q17 149 41 92Z','a')
    s += p('M12 56Q35 64 65 36Q119 1 145 19Q119 46 84 48Q43 88 12 56Z','g',3.7)
    s += p('M28 57Q74 54 78 35Q111 18 132 22Q117 35 78 42Q53 68 28 57Z','b',2.8)
    s += o(90,113,64,60,'c',4.8)
    s += p('M89 172C9 164 2 61 87 55C166 53 171 145 103 153C48 153 33 87 85 83C125 76 134 121 104 128Q83 133 79 115Q81 98 95 111Q87 91 72 110Q71 146 112 131C148 112 105 62 63 95Q31 146 109 164Z','a',3.4)
    s += l('M54 68L64 94M78 59L83 80M103 58L100 83M131 72L111 90M143 97L122 103M137 126L119 118M121 146L110 131',INK,2.8)
    return s + bead(94,115,11,'p') + gleam('M42 96L50 83M46 134L56 145M96 49L113 45') + sparkle(73,79,10)


def otter_pottery():
    s = cord('M140 74C206 33 215 155 149 138','b',14) + gleam('M170 70Q190 77 184 100')
    s += foot(88,173,51,'b')
    s += p('M20 52Q15 180 88 179Q163 180 156 52Z','a')
    s += lip(88,51,69,21,'c')
    head = pair(o(52,40,19,21,'a')+o(52,42,10,11,'b',2))
    head += p('M34 63Q34 8 100 11Q166 8 166 63Q155 98 100 97Q45 98 34 63Z','a')
    head += pair(o(80,74,25,18,'p',2.5) + eye(69,49,9) + o(54,63,9,4,ROSE,0)
                 + l('M56 70L22 65M56 78L23 85',INK,3.7))
    head += o(100,64,12,8,INK,0) + gleam('M95 62L99 61',2.5)
    head += l('M100 70V76Q90 84 86 77M100 76Q110 84 114 77',INK,3.6)
    s += at(head,5,40,0,.82)
    s += p('M48 121Q88 108 128 121L119 158Q86 174 57 158Z','c',3.4)
    s += lip(88,121,40,10,'g')
    paw = o(46,137,22,16,'a') + l('M53 130L61 131M55 138L64 139')
    s += paw + at(paw,176,0,0,-1,1)
    return s + diamond(88,146,12,'g',10) + gleam('M36 138L37 132M50 64L60 59') + sparkle(87,144,7)


def compass_pottery():
    s = p('M10 70L58 27H142L190 70V132L143 176H57L10 132Z','c')
    s += p('M10 60L58 17H142L190 60V122L143 166H57L10 122Z','g')
    s += p('M19 64L63 26H137L181 64V118L138 157H62L19 118Z','a',3.8)
    s += o(100,93,68,54,'b') + o(100,93,57,46,'p',3)
    for j in range(8):
        x,y=100+74*sin(radians(j*45)),93-60*cos(radians(j*45))
        s += bead(x,y,6,'g')
    blade = p('M0 -57L12 -11L0 0L-12 -11Z','a',3.2)
    blade += p('M0 -57L12 -11L0 0Z','g',1.8)
    s += at(rosette(0,0,4,at(blade,0,0,0,.7),45)+rosette(0,0,4,blade),100,93,-19,1,.81)
    s += bead(100,93,13,'g') + bead(100,93,7,'c')
    return s + gleam('M25 53L57 26M42 61Q55 45 74 43M64 161H99') + sparkle(41,91,10)


def fox_pottery():
    s = p('M131 127C217 88 119 89 172 17C161 53 218 63 193 124Q184 149 134 150Z','a')
    s += p('M163 72Q147 46 172 17Q167 40 190 58L174 54L179 71Z','p',3.1)
    s += foot(95,166,47,'c')
    s += p('M62 103Q32 100 33 65L3 69Q21 77 16 109Q29 134 61 136Z','a')
    s += lip(19,66,18,7,'c')
    s += p('M57 68Q11 128 61 163C123 199 198 135 144 67Z','a')
    s += p('M47 80L55 23Q84 34 83 60L117 58Q123 28 146 21L152 79Q102 98 47 80Z','a')
    s += pair(p('M60 36Q74 46 76 65H60Z','b',3))
    s += o(100,68,41,15,'c',3.4) + bead(100,48,15)
    s += p('M46 102Q73 99 100 128Q122 100 154 102Q145 148 100 160Q56 148 46 102Z','p',3)
    s += pair(l('M65 106Q72 115 82 106',INK,5.6) + o(66,121,9,5,ROSE,0))
    s += o(100,128,12,8,INK,0) + l('M100 130V139Q91 148 84 138M100 139Q109 148 116 138')
    return s + diamond(100,99,8,'g') + gleam('M72 67L81 65M183 84L183 102M95 125L99 124',3.3)


def rabbit_pottery():
    s = foot(100,174,40,'c')
    s += p('M54 94C-7 63 43 -29 80 78Q109 10 148 6Q133 69 115 95Z','p')
    s += p('M60 77Q26 45 47 38Q60 40 72 77Z M90 78Q103 42 134 21Q123 56 109 76Z','b',3.2)
    s += p('M17 96Q33 183 100 172Q167 183 183 96Z','a')
    s += lip(100,94,83,23,'c')
    s += p('M44 113Q75 104 100 126Q125 104 156 113Q151 170 100 172Q49 170 44 113Z','p',3)
    s += pair(eye(73,133,7)+o(59,143,9,5,ROSE,0))
    s += p('M92 138Q100 133 108 138L100 145Z','b',2.6)
    s += l('M100 144Q95 154 89 148M100 144Q105 154 111 148')
    s += p('M157 62C110 67 122 10 161 17Q133 39 157 62Z','g',3.4)
    return s + sparkle(166,34,11,'g') + gleam('M37 52Q36 37 42 32M42 85L63 81')


def sunbird_pottery():
    s = foot(111,170,47,'g')
    s += p('M92 124Q70 82 90 43L125 40Q109 82 149 105Q184 131 148 165Q124 184 74 162Q42 145 92 124Z','a')
    s += p('M96 67Q51 74 2 142Q27 75 91 50Z','b')
    s += l('M14 120Q49 69 85 61',HONEY,3)
    s += p('M73 59Q80 11 115 27Q151 39 133 84Q90 105 73 59Z','a')
    s += lip(110,26,26,10,'g')
    s += o(95,53,13,13,'p',2.9) + eye(95,53,8)
    s += p('M80 75Q101 91 130 76Q134 111 101 119L92 104L88 109Z','c',3.3)
    s += p('M141 113L195 122L165 135L186 154L147 150Z','c')
    s += p('M67 125Q117 121 148 162Q110 192 72 162Z','b',3)
    s += p('M109 114Q102 97 136 94Q165 95 178 68Q193 122 156 144Q119 155 109 114Z','a',4.2)
    s += p('M122 121Q156 128 177 93Q164 143 127 135Z','c',2.9)
    s += gleam('M118 112Q131 104 144 106M101 79L108 75M75 138L78 150')
    return s + sparkle(158,107) + sparkle(104,145,10)


def firefly_pottery():
    s = pair(p('M48 148L30 182Q37 194 57 188L72 156Z','b'))
    s += p('M57 77Q30 78 24 112L38 154Q100 198 162 154L176 112Q170 78 143 77Z','a')
    s += p('M28 90Q27 65 64 47L93 29Q133 36 164 67L172 90Q100 113 28 90Z','b')
    s += cord('M35 85Q102 104 165 85','g',6)
    s += o(100,45,33,12,'g',3.8)
    s += cord('M90 40Q69 11 99 8Q132 11 110 40','a',9)
    for j in range(5):
        x=48+26*j
        y=123-abs(j-2)*3
        s += at(p('M0 15Q-23 -16 0 -21Q23 -16 0 15Z','n',2.5)
                + p('M0 10Q-12 -12 0 -14Q12 -12 0 10Z','c',1.8)
                + sparkle(0,-4,7),x,y,(j-2)*9)
        s += bead(x,y+23,5,'g')
    s += pair(p('M99 77Q41 40 55 71Q65 86 99 77Z','p',2.6))
    s += o(100,72,11,16,'g',3.2) + eye(100,62,6)
    return s + gleam('M63 86L88 89M80 161Q104 167 124 161') + sparkle(75,110,7)


def phoenix_pottery():
    s = foot(101,175,49,'b')
    s += p('M105 117Q162 94 161 23Q184 42 173 78L195 47Q211 127 149 161Z','b')
    s += p('M144 125Q181 102 190 72Q193 135 146 147Z','g',3)
    s += p('M96 119Q65 109 78 71L110 55Q92 94 131 105Q178 148 119 171Q51 186 40 141Q33 103 65 100Z','a')
    s += p('M38 40Q53 18 80 33Q73 8 96 4L101 28Q129 7 144 14L116 44L136 42Q118 87 69 77Z','b')
    s += p('M30 43Q69 26 97 52L81 99Q65 100 59 72L22 86L6 61Z','g')
    s += p('M37 42Q54 21 97 42L121 33L101 66Q91 82 58 70Z','a',3.7)
    s += at(lip(0,0,16,8,'b'),14,73,58)
    s += eye(56,52,9) + gleam('M65 45L84 50M85 24L86 17')
    s += p('M65 114Q106 96 156 48Q154 91 125 108L158 91Q147 129 105 132L135 136Q96 175 65 147Z','g',4.3)
    s += p('M74 121Q108 113 142 77Q117 121 86 129L130 119Q103 146 73 141Z','b',2.7)
    return s + gleam('M52 119L50 133M71 85L79 90') + sparkle(103,111) + sparkle(84,147,8)


def qilin_pottery():
    leg = p('M-13 0Q-21 16 -13 22Q-29 24 -26 39Q-6 48 9 40L14 2Z','c',4)
    leg += l('M-17 40V32M-9 42V31',INK,2.8) + bead(-3,20,7)
    s = at(leg,50,131,6) + at(leg,150,131,-6,-1,1) + at(leg,102,147,0,1.1,.89)
    horn = p('M62 83Q14 62 19 35Q26 12 43 9L37 37L59 24L50 55L76 69Z','g')
    horn += gleam('M25 45Q19 31 33 21',3)
    s += pair(horn)
    s += p('M27 71Q8 114 41 141Q100 176 159 141Q192 114 173 71Z','a')
    s += lip(100,69,77,25,'b')
    s += pair(p('M75 121L42 113L53 132L28 121Q39 159 82 147Z','b',3.5))
    s += p('M42 108L30 86L63 95Q61 64 100 59Q139 64 137 95L170 86L158 108L141 123Q144 151 101 158Q58 151 59 123Z','c',4.1)
    s += pair(p('M100 97Q85 63 56 86L85 94Q58 96 68 117Q76 129 100 116Z','p',3.2)
              + eye(83,107,8) + o(82,137,21,14,'a',3) + eye(89,133,5))
    s += p('M87 78L100 35L113 78L100 94Z','g',3.2)
    return s + gleam('M96 74L101 54M44 66Q55 58 70 57') + pair(sparkle(52,126,8))


def eclipse_pottery():
    s = foot(99,178,54,'b')
    s += cord('M147 76C196 13 204 140 163 131','g',11)
    s += p('M64 74Q36 79 35 38L6 46L31 106L65 122Z','b')
    s += at(lip(0,0,16,7),20,41,-18)
    # Four arcs wind round an open centre. The reversed inner path leaves
    # the gap in the clay visible against any inventory background.
    s += p('M100 35A76 75 0 1 1 99.9 35Z M99 74A35 34 0 1 0 99.1 74Z','a',5.1)
    s += p('M49 58Q93 28 131 47Q41 49 55 127Q72 174 139 166Q70 206 34 139Q8 100 49 58Z','g',3.4)
    s += p('M64 47Q72 23 88 21Q95 -5 112 7L115 21Q135 23 140 47Q100 62 64 47Z','b')
    s += o(101,26,18,11,'g',3.2) + gleam('M80 41L92 36M38 95Q41 77 57 64')
    for j in range(6):
        a = radians(30+25*j)
        x,y=100+55*sin(a),110-54*cos(a)
        s += sparkle(x,y,11-j%2*4,HONEY) + o(x,y,2,2,LIGHT,0)
    s += l('M73 107Q76 76 109 74',HONEY,3.2)
    return s + sparkle(48,148,12) + sparkle(72,60,8)


# The three pigments for each object are its base, contrast and ornament.
# The two stalls use different inks and glazes even for a matching pair.
WORKSHOP = (
    ('lantern',    'ff4847 942041 17cec3', lantern_paper,    'e93d37 7e2345 6bd88a', lantern_pottery),
    ('kingfisher', '22cbdd 2d76e2 ff8624', kingfisher_paper, '2fbdb6 3368be ffa038', kingfisher_pottery),
    ('kite',       '296acd f74771 28ccac', kite_paper,       '45c8e1 734ca8 e15683', kite_pottery),
    ('koi',        'fa563a 3474cf ffc03a', koi_paper,        'ea5946 244784 47b9c5', koi_pottery),
    ('orchid',     'fa80bb a235a1 4cc276', orchid_paper,     'e092d6 763896 ec558f', orchid_pottery),
    ('windmill',   '24bd96 ff653d 468be8', windmill_paper,   '64c1d8 375394 ea5153', windmill_pottery),
    ('bamboo',     '2aa064 d74546 2a6074', bamboo_paper,     '9ed05a 166d52 22a985', bamboo_pottery),
    ('ferry',      '2f93dd f04442 24bfc1', ferry_paper,      'e84e45 384f95 65c4cc', ferry_pottery),
    ('butterfly',  'c970e8 50d6fb ff738b', butterfly_paper,  '55cec1 793ba5 f577b4', butterfly_pottery),
    ('pineapple',  'ff9f27 88c938 20996b', pineapple_paper,  'ffc337 57b977 197065', pineapple_pottery),
    ('shophouse',  '4accca ea5e57 3c509a', shophouse_paper,  '71d6be c7434f 3360aa', shophouse_pottery),
    ('hornbill',   '457ec2 ef4a26 4ecdc7', hornbill_paper,   '364782 f58924 e55437', hornbill_pottery),
    ('lotus',      'ff87c6 2eb291 c43a87', lotus_paper,      'f597a8 b44075 1eac87', lotus_pottery),
    ('thunder',    '6289ee 6435a8 57e0ed', thunder_paper,    '6753cb a984f3 4ec6e2', thunder_pottery),
    ('seashell',   'ffa695 49c4d1 ba82ea', seashell_paper,   'ff9c7e 499fbe b46bc5', seashell_pottery),
    ('otter',      'b67642 874234 23beaa', otter_paper,      'ca834e 7d4143 42b7ae', otter_pottery),
    ('compass',    '36b1bc d55143 5273ca', compass_paper,    '3061ba 31abbb cb463b', compass_pottery),
    ('fox',        'ff8625 cb4436 f48873', fox_paper,        'fb892e e95d68 208e92', fox_pottery),
    ('rabbit',     '67ccfa 6454c6 f598be', rabbit_paper,     '7475d1 f292b7 40a9c7', rabbit_pottery),
    ('sunbird',    '44cbac 495acc ffb525', sunbird_paper,    '1bb7c1 ffc42d 7647b5', sunbird_pottery),
    ('firefly',    '2eaca4 8043ae 82d753', firefly_paper,    '236e8c 29bda2 f5d642', firefly_pottery),
    ('phoenix',    'ed4d32 8a2541 f48131', phoenix_paper,    'e33c39 a42b64 fa9035', phoenix_pottery),
    ('qilin',      '3bb7aa f35541 2f689f', qilin_paper,      '196f87 e4573e 51c58b', qilin_pottery),
    ('eclipse',    '389cbe 6645b5 ff7945', eclipse_paper,    '35488b 904cbb df577b', eclipse_pottery),
)


if __name__ == '__main__':
    for key, inks, paper, glazes, pottery in WORKSHOP:
        render(key, 'paper', inks, paper())
        render(key, 'pottery', glazes, pottery())
