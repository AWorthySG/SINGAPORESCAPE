"""Orchard Night Parade light bulbs, drawn with the Lantern Market pen.
Run with Python 3, CairoSVG and Pillow. Only the 160px stickers ship.
"""
from io import BytesIO
from math import cos, sin, radians
from pathlib import Path
from runpy import run_path

import cairosvg
from PIL import Image, ImageFilter

pen = run_path(str(Path(__file__).with_name('lantern-workshop.py')))
p, o, l, at, pair, cord, rosette, pigment, mix = (pen[k] for k in
    ('p', 'o', 'l', 'at', 'pair', 'cord', 'rosette', 'pigment', 'mix'))
shine, bead, spark, eye, gem = (pen[k] for k in ('gleam', 'bead', 'sparkle', 'eye', 'diamond'))
INK, WHITE, GOLD = pen['INK'], pen['LIGHT'], pen['HONEY']
PINK, RED, ICE = '#ff7c80', '#ee3552', '#88faff'


def glass(key, colour):
    # The filament lights the middle of the glass. A second reflected band
    # along the outside separates the dark rim from the enamel outline.
    stops = [(0, .99), (.19, .92), (.44, .53), (.63, .08),
             (.82, -.38), (.88, -.25), (.91, .2), (1, -.52)]
    palette = ''.join(f'<stop offset="{t}" stop-color="{mix(colour,f)}"/>' for t,f in stops)
    return f'<radialGradient id="{key}" cx=".47" cy=".51" r=".55">{palette}</radialGradient>'


def publish(draw, colours):
    a, b, c = colours.split()
    paints = glass('a', a) + glass('b', b) + glass('f', 'ffac13')
    paints += ''.join(pigment(k, v, True) for k, v in
                      zip('cdgpnt', (c, a, 'ffb728', 'fff5e3', '2c4072', b)))
    picture, y, x = draw()
    fitting = cord('M0 7C-26 7 -18 -30 0 -30C18 -30 26 7 0 7', 'g', 5)
    fitting += shine('M-10 -18Q-8 -25 -3 -26', 2.5)
    fitting += p('M-15 3Q0 -2 15 3L21 20Q0 27 -21 20Z', 'g', 3.4)
    fitting += l('M-16 8Q0 5 16 8M-18 15Q0 12 18 15', '#89363a', 2.8)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" '
           f'viewBox="-50 -75 300 300" stroke-linejoin="round" stroke-linecap="round">'
           f'<defs>{paints}</defs>{at(fitting,x,y)}{picture}</svg>')
    art = Image.open(BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
    art = art.crop(art.getbbox())
    art.thumbnail((438, 438), Image.Resampling.LANCZOS)
    layer = Image.new('RGBA', (480, 480))
    layer.paste(art, ((480-art.width)//2, (480-art.height)//2))
    edge = Image.new('RGBA', layer.size, 'white')
    edge.putalpha(layer.getchannel('A').filter(ImageFilter.MaxFilter(19)))
    edge.alpha_composite(layer)
    edge.resize((160, 160), Image.Resampling.LANCZOS).save(
        pen['ICONS']/f'item-parade_light_{draw.__name__}.webp', lossless=True, method=6)


def star(x, y, r=18, colour='f', tilt=0):
    s = p('M0 -24L7 -8L24 -6L12 6L15 22L0 14L-15 22L-12 6L-24 -6L-7 -8Z', colour, 3.7)
    return at(s + spark(-2, -1, 11), x, y, tilt, r/24)


def face(x=100, y=100, k=1):
    half = eye(-23, 0, 7.8) + o(-33, 11, 9, 4.8, PINK, 0)
    return at(half + at(half, 0, 0, 0, -1, 1) + l('M-8 7Q0 18 8 7', INK, 3.8), x, y, 0, k)


def wing(x, y, k, angle):
    feathers = p('M0 3Q-33 -2 -65 -54Q-76 -29 -60 -17Q-65 1 -45 6Q-44 25 -19 24L-2 21Z', 'p')
    return at(feathers + l('M-60 -17L-30 -4M-45 6L-24 10', '#628ec7', 3.5), x, y, angle, k)


def crumb():
    s = pair(o(42, 72, 40, 43, 'd') + o(43, 74, 27, 29, 'b', 3.6)
             + shine('M13 62Q16 48 28 45'))
    s += p('M38 108Q35 42 100 36Q165 42 162 108Q196 177 100 182Q4 177 38 108Z')
    s += pair(eye(67, 113, 10) + l('M49 138L17 129M50 149L16 153', INK, 4.2))
    s += l('M53 85Q57 56 77 72Q100 88 116 69Q128 54 147 86', WHITE, 8)
    s += p('M90 150H110V168H90Z', 'p', 3) + l('M100 153V166')
    s += l('M80 144Q90 158 100 142Q110 158 120 144M100 144V131', INK, 4)
    return s + bead(100, 130, 12, 'c') + star(101, 64, 17), 18, 100


def puff():
    s = pair(p('M72 136Q4 156 12 93L68 103Z', 't') + o(74, 166, 24, 14, 'g'))
    s += p('M44 87Q71 52 138 70Q177 81 168 116Q187 145 158 154Q143 177 106 164Q67 184 45 158Q12 149 32 119Q28 96 44 87Z')
    s += p('M35 79C42 -2 160 5 175 74L150 61L152 91Z', 'c') + bead(172, 73, 17, 'p')
    s += p('M29 69Q61 48 134 63L153 68Q165 82 150 95Q93 78 37 95Q20 87 29 69Z', 'p')
    s += star(86, 72, 21, 'f', 11) + shine('M52 55Q58 42 74 39', 5)
    s += pair(eye(68, 116, 9) + o(55, 131, 11, 5, PINK, 0))
    return s + p('M82 129Q99 112 118 129L100 144Z', 'f', 3), 4, 100


def mint():
    s = cord('M156 109L146 61M173 109L191 67', 'g', 6) + bead(146, 59, 10, 'c') + bead(192, 66, 10, 'c')
    s += p('M8 161Q55 121 126 126C133 58 221 87 193 145Q181 174 111 172L25 173Z', 'b')
    s += face(167, 119, .72)
    s += o(75, 93, 70, 68) + o(75, 93, 56, 54, 'p')
    s += rosette(75, 93, 7, p('M0 0Q-36 -16 0 -53L20 -49Q-16 -20 0 0Z', 'c', 2.3))
    s += shine('M19 75Q25 54 50 43', 6) + star(75, 93, 29)
    return s + spark(113, 136, 13), 6, 75


def cocoa():
    s = cord('M149 105C210 74 219 154 151 155', 'g', 16)
    s += o(92, 105, 76, 23, 'n') + o(92, 102, 72, 19, '#6c2d33', 2.7)
    s += pair(o(53, 63, 17, 17, 'd') + o(54, 64, 9, 9, 'p', 3))
    s += o(100, 80, 54, 47) + o(100, 96, 30, 20, 'p', 2.5)
    s += pair(eye(75, 73, 8) + l('M62 94L42 90M61 100L44 104', INK, 3))
    s += bead(100, 85, 10, 'n') + l('M90 97Q100 108 110 97', INK, 3.6)
    s += p('M16 102Q91 126 168 102Q166 193 92 185Q19 192 16 102Z', 'b')
    s += cord('M16 102Q91 126 168 102', 'g', 7) + star(92, 147, 26)
    s += o(48, 110, 13, 15, 'd') + o(134, 110, 13, 15, 'd')
    return s + shine('M32 126L41 146', 5) + spark(138, 144), 15, 100


def waffle():
    s = pair(p('M80 90Q29 18 -6 50Q18 74 1 111Q46 96 43 138L87 115Z', 'c')
             + l('M8 53Q38 64 47 103Q31 91 13 101', GOLD, 4))
    s += p('M100 16L127 66L185 77L143 117L151 177L100 151L49 177L57 117L15 77L73 66Z')
    s += l('M78 68L133 123M61 84L130 153M54 109L96 151M101 47L146 92M119 67L57 129M134 83L70 147M145 106L103 149M95 57L56 96', '#d78039', 3)
    s += p('M59 104Q101 59 141 104L125 130Q100 146 75 130Z', 'b', 3)
    return s + face(100, 106, 1.03) + shine('M89 56L99 35', 6) + spark(46, 90, 11), 1, 100


def pandan():
    s = p('M70 146H132L139 179Q100 191 61 179Z', 'c') + o(100, 178, 40, 9, 'g')
    s += p('M50 94L11 154Q100 186 189 154L150 95Z', 'b')
    s += p('M53 63L25 114Q100 146 175 114L147 63Z', 't')
    s += p('M100 27L162 85Q98 110 38 85Z') + face(100, 136, 1.07)
    s += pair(p('M23 119V78H37V117Z', 'p', 3) + p('M30 83Q10 81 31 50Q50 78 30 83Z', 'f', 3.5))
    s += l('M46 83Q104 103 154 84M42 111Q98 132 157 111', WHITE, 6)
    return s + star(100, 42, 27) + pair(bead(65, 85, 9, 'c')), -2, 100


def truffle():
    s = pair(p('M68 64Q47 12 7 32Q5 81 42 96Z', 'c') + p('M45 52L18 42L29 73Z', 'b', 3))
    s += p('M31 84Q38 35 100 30Q168 35 171 89Q206 175 100 175Q-1 175 31 84Z', 'd')
    s += p('M33 82Q40 32 100 26Q157 28 168 84Q143 70 133 91Q116 108 99 81Q70 61 60 87Q48 97 33 82Z')
    s += pair(p('M62 141Q32 147 16 110Q1 167 72 168Z', 'f') + eye(63, 110, 9)
              + l('M48 89L73 98', INK, 5) + shine('M46 64L66 48', 6))
    s += o(100, 140, 42, 30, 'b') + pair(o(84, 140, 6, 11, INK, 0))
    return s + star(106, 57, 19) + spark(130, 132, 9), 8, 100


def jelly():
    s = pair(cord('M65 75Q35 49 36 15M36 37L11 27M52 58L62 23', 'g', 10)
             + p('M59 82Q3 43 8 81Q17 107 55 99Z', 'b'))
    s += p('M43 87Q58 51 100 54Q143 51 157 87L181 150Q192 186 149 182Q121 205 100 184Q73 201 54 182Q7 183 19 149Z')
    s += p('M41 90Q46 53 100 51Q154 54 159 90Q138 110 115 89Q93 77 86 95Q59 110 41 90Z', 'p', 3.4)
    s += pair(eye(68, 126, 10) + shine('M40 125L33 147', 5) + o(61, 142, 11, 6, PINK, 0))
    s += o(100, 148, 26, 21, 'f', 3) + bead(100, 135, 13, 'c')
    return s + star(98, 60, 17, 'f', -14), 28, 98


def parcel():
    s = p('M27 88L172 81L179 172L30 190Z', 'n')
    s += p('M28 110L171 98L164 170L34 184Z') + p('M87 100L113 99L117 176L90 179Z', 'g', 3)
    s += p('M27 101L170 68L170 90L153 111L133 98L115 117L99 102L79 122L58 110L44 132Z', 'p', 3.7)
    flap = pair(p('M100 6Q35 -49 43 -7Q43 11 95 13Z', 'b') + shine('M53 -10Q53 -21 74 -9'))
    flap += p('M12 5H188V56H12Z', 'c') + p('M85 6H115V55H85Z', 'g', 3)
    flap += pair(eye(56, 32, 10) + l('M37 16L63 22', INK, 5)) + star(100, 6, 21)
    s += at(flap, -9, 70, -14)
    return s + spark(143, 137, 18) + spark(56, 157, 12), 16, 90


def drum():
    s = pair(cord('M35 84L10 166', 'c', 11) + bead(11, 163, 14, 'g'))
    s += p('M37 87H163V165Q100 204 37 165Z', 'b')
    s += l('M39 113L57 167L81 122L102 179L124 122L144 167L162 111', GOLD, 7)
    s += cord('M36 100Q100 128 164 100M35 164Q100 199 165 164', 'g', 8)
    s += p('M45 44H155V101L100 127L45 101Z')
    s += pair(eye(75, 79, 8) + p('M100 99Q81 80 55 104Q88 115 100 99Z', 'n', 2.8))
    s += p('M38 64L28 12Q100 42 172 12L162 64Z', 'c') + cord('M32 60H168', 'g', 8)
    return s + star(100, 35, 24) + spark(66, 150, 9), 6, 100


def post():
    s = pair(p('M51 91Q-2 89 4 147Q47 136 55 113Z', 'n') + o(68, 168, 24, 13, 'g'))
    s += p('M41 72Q50 20 100 23Q150 20 159 72L167 130Q166 174 100 171Q34 174 33 130Z', 'n')
    s += p('M56 89Q51 45 100 67Q149 45 144 89Q138 120 100 119Q62 120 56 89Z', 'a', 3)
    s += pair(eye(77, 86, 8)) + gem(100, 98, 15, 'g', 8)
    s += p('M33 45Q44 6 103 17Q137 13 161 38L137 62Q78 43 40 62Z', 'c')
    s += star(113, 42, 16) + shine('M53 36L72 27')
    mail = p('M-59 -27H59V27H-59Z', 'b') + p('M-59 -27L0 10L59 -27Z', 'p', 3.5) + bead(0, 6, 13, 'c')
    return s + at(mail, 105, 147, -9), 0, 105


def train():
    s = p('M12 66H108V157H12Z', 'c') + p('M2 61L19 40H105L118 61Z', 't')
    s += p('M25 73H78V112H25Z', 'a') + l('M52 74V112', INK, 4)
    s += p('M133 99L121 40H179L163 99Z', 'd') + cord('M119 43H182', 'g', 9)
    s += p('M87 82H152V151H87Z', 'b') + o(156, 117, 37, 37, 'g')
    s += o(156, 117, 27, 27, 'a', 3) + face(156, 114, .7)
    s += p('M5 129H114L123 156H5Z', 'n', 4) + p('M132 157L180 148L202 175H139Z', 'c')
    for x,y,r in [(41, 153, 34), (106, 160, 25)]:
        s += o(x,y,r,r,'g') + star(x,y,r*.73,'c',16)
    return s + spark(40, 87, 12) + shine('M139 53L141 68'), 22, 65


def kite():
    s = cord('M104 116Q102 170 143 158Q194 134 194 187', 'g', 6)
    s += at(p('M-21 -16L21 14L21 -14L-21 16Z', 'c', 3.6) + bead(0, 0, 6), 142, 158, -18)
    s += p('M98 14L191 70L98 169L9 70Z') + p('M10 70H99V15L191 70H99V168Z', 'b', 3.7)
    s += pair(p('M23 66L86 55L76 33Z', 'c', 3) + shine('M45 84L61 100'))
    s += star(99, 79, 50, 'f') + pair(eye(84, 80, 6))
    return s + star(194, 184, 13) + spark(96, 129, 10), 0, 98


def dancer():
    s = p('M126 165C191 173 218 93 172 73C127 53 120 115 152 107C183 98 168 140 115 132Z', 'b')
    s += shine('M161 81Q191 84 184 118', 6)
    s += cord('M72 111L109 174M98 116L71 176', 'g', 11) + bead(112, 179, 10, 'c') + bead(68, 180, 10, 'c')
    s += cord('M87 114Q36 129 16 83M113 99L143 44', 'd', 11) + bead(143, 40, 9)
    s += p('M63 81L108 89L109 116Q138 115 152 139Q96 168 28 143Q36 115 69 113Z', 't')
    s += l('M74 120L60 145M106 120L115 144', WHITE, 4)
    head = pair(p('M52 68L54 16L94 44Z', 'd')) + o(100, 72, 50, 41)
    head += face(100, 70, 1.07) + star(136, 39, 18)
    s += at(head, -33, 13, -12)
    return s + gem(87, 112, 13, 'f') + spark(134, 139, 10), 6, 80


def rocker():
    s = p('M136 88Q193 54 196 142Q166 126 147 142Z', 'c')
    s += p('M36 66Q75 -4 125 67L113 111L48 109Z', 'c')
    s += p('M18 63L56 38L55 3L89 27L97 82Q140 69 156 93L164 152L133 164L119 122H94L62 157L41 140L67 101L53 83Q4 108 18 63Z')
    s += p('M88 80Q124 68 146 83L137 116L95 111Z', 'b', 4) + star(116, 92, 16)
    s += cord('M25 60L45 87L73 76', 'g', 5) + eye(63, 54, 8) + shine('M30 67L35 72')
    s += cord('M8 124Q92 217 191 137', 'g', 16)
    return s + spark(147, 143, 10) + bead(13, 130, 12, 'c'), 13, 86


def sleigh():
    s = pair(wing(65, 88, .94, 8))
    s += cord('M29 121Q10 114 15 143Q29 209 97 157M55 132L49 174', 'g', 8)
    s += cord('M171 121Q190 114 185 143Q171 209 103 157M145 132L151 174', 'g', 8)
    s += p('M59 99L65 35Q100 6 135 35L141 99Z', 'b')
    s += pair(bead(63, 50, 10) + shine('M76 53L86 44'))
    s += p('M24 84Q100 37 176 84L155 145L100 166L45 145Z')
    s += cord('M24 84Q100 37 176 84', 'g', 8) + face(100, 108, 1.34)
    return s + star(100, 62, 22, 'f') + pair(spark(54, 101, 11)), 3, 100


def tinsel():
    path = 'M143 159C88 193 21 176 32 132C41 100 133 145 145 107Q153 81 104 72'
    s = cord(path, 'd', 34)
    s += l('M120 156L132 179M80 157L90 185M46 142L37 168M45 122L20 119M77 113L67 140M111 114L107 141M132 97L158 117', GOLD, 8)
    s += p('M130 164Q127 146 146 142Q168 132 182 156L200 165L148 189Z', 'f')
    s += cord('M149 190L199 165', 'g', 7) + bead(175, 183, 9, 'b')
    s += p('M19 73Q4 38 49 27Q121 2 124 65Q120 102 81 99Q40 98 19 73Z', 'b')
    s += eye(63, 54, 12) + o(34, 54, 4, 4, INK, 0) + l('M19 74Q53 90 74 76', INK, 4)
    s += l('M42 81Q31 99 3 92M19 94L8 105', RED, 6)
    return s + star(100, 52, 17) + shine('M36 132L27 143M39 40L52 34'), 6, 69


def bauble():
    s = pair(cord('M81 151L37 169L27 183M64 139L25 142L10 157', 'c', 10))
    s += o(100, 89, 70, 65) + o(100, 89, 54, 49, 'b', 3.2)
    s += l('M100 86C82 65 123 60 127 88C130 136 56 121 62 80Q65 57 87 54', WHITE, 7)
    s += shine('M41 79Q43 58 60 48', 6)
    s += pair(p('M47 124Q-2 150 -5 79L13 94L15 65Q58 70 47 124Z', 'c')
              + shine('M25 80Q38 91 35 111', 4) + bead(47, 131, 10, 'g'))
    s += o(100, 143, 52, 32, 'c') + pair(o(73, 120, 16, 17, 'p') + eye(73, 120, 9))
    s += l('M88 145Q100 157 112 145', INK, 4.5)
    return s + star(141, 72, 17, 'f', 18), 4, 100


def holly():
    s = pair(p('M49 87Q11 73 14 4L82 54Z', 'd') + p('M51 76L33 33L78 60Z', 'b', 3))
    s += p('M27 92Q27 43 100 43Q173 43 173 92L194 111Q182 113 172 119L186 134Q144 135 100 176Q56 135 14 134L28 119L6 111Z')
    s += pair(p('M99 137Q55 101 15 119L38 132L28 139L100 175Z', 'p', 3.8)
              + l('M40 97L65 105L70 95', INK, 6) + o(54, 119, 11, 6, PINK, 0))
    s += p('M85 132Q100 127 115 132L100 145Z', INK, 3) + shine('M94 135L100 134', 2.4)
    s += pair(p('M100 71Q81 38 69 44L54 14L83 23Q111 31 100 71Z', 'c', 3.8)
              + l('M70 27L96 60', '#94ff99', 3))
    return s + bead(89, 61, 11, RED) + bead(110, 61, 11, RED) + star(100, 76, 13), 22, 100


def globe():
    s = pair(p('M72 128Q14 125 4 184Q48 179 72 145Z', 't') + l('M47 147L24 167', WHITE, 4))
    s += p('M22 124Q23 22 100 22Q177 22 178 124Z')
    s += p('M26 103L56 83L94 103L149 78L173 108V125H25Z', 'p', 3.5)
    s += p('M74 102V65H123V102Z', 'c') + p('M59 72L94 34L136 72Z', 'p', 3.5)
    s += p('M86 102V81H106V102Z', 'f', 3) + pair(spark(52, 65, 11))
    s += cord('M22 113Q100 93 178 113L185 136Q100 112 15 136Z', 'g', 11)
    s += o(100, 145, 50, 42, 'b') + face(100, 142, 1.08)
    return s + shine('M45 61Q51 48 72 37') + star(144, 108, 15), 3, 100


def wreath():
    s = o(100, 110, 87, 76, 'd')
    blade = p('M-11 -54Q-37 -61 -27 -82Q-14 -73 2 -92Q17 -82 11 -52Z', 'c', 3.4)
    blade += shine('M-10 -77L0 -66', 3) + bead(6, -67, 8, 'b')
    s += rosette(100, 108, 12, blade, 6)
    s += p('M47 93L44 52L86 71H113L156 52L153 93Q181 173 100 173Q19 173 47 93Z', 't')
    s += pair(o(74, 109, 29, 29) + eye(75, 112, 12)
              + p('M55 144Q44 133 43 117Q35 136 46 159Z', 'c', 3))
    s += gem(100, 131, 11, 'g', 10) + star(100, 45, 20) + pair(bead(78, 166, 7, 'g'))
    return s + shine('M89 151L100 157L111 151', 4), 2, 100


def choir():
    s = pair(wing(59, 111, .89, -15))
    s += p('M41 98Q39 25 100 28Q154 29 159 92Q151 131 177 155L147 148Q153 169 166 185L121 169Q103 193 92 185Q61 153 23 175Q42 147 41 98Z')
    s += o(100, 35, 68, 21, 'g') + o(100, 35, 53, 11, 'b', 2.6)
    s += pair(l('M62 84Q75 68 86 84', INK, 6) + o(64, 96, 12, 5, PINK, 0))
    s += o(100, 102, 10, 13, 'n', 3.3)
    s += pair(p('M100 127L46 112L50 153L100 168Z', 'c') + shine('M62 129L85 136M63 141L85 148', 3))
    return s + star(101, 141, 16) + pair(spark(48, 98, 10)), -2, 100


def lantern():
    s = pair(cord('M41 95Q83 122 42 150Q19 170 41 189', 'b', 10)
             + cord('M73 115Q53 127 78 142Q95 152 76 173', 'g', 6)
             + bead(42, 184, 11, 'f'))
    s += cord('M100 124V186', 'g', 6) + star(100, 183, 18)
    s += p('M12 111Q19 19 100 18Q181 19 188 111Q178 133 155 115Q137 142 119 118Q100 145 81 118Q63 142 45 115Q22 133 12 111Z')
    s += pair(p('M49 108Q55 64 83 27Q56 27 26 92Z', 'c', 3.6) + shine('M37 78L47 63'))
    s += pair(cord('M53 36Q17 73 23 100L41 85L50 102', 'g', 5))
    s += p('M67 20Q100 38 133 20L124 51L100 43L76 51Z', 'g')
    return s + gem(100, 39, 16, 'b') + face(100, 88, 1.08), 7, 100


def comet():
    s = p('M92 122Q46 124 5 22L73 62L62 10L115 64L130 33Q143 84 165 101Z', 't')
    s += l('M27 47L92 94L89 60L134 94', ICE, 6)
    s += p('M139 69L178 15L167 96L195 108L174 130L190 160L158 157Q132 207 62 161Q26 114 84 90L74 38L109 72Z')
    s += p('M84 109Q62 80 24 108Q45 115 35 136Q70 119 75 167L101 129Z', 'c')
    s += l('M45 111Q75 104 86 126', GOLD, 4)
    s += p('M105 151Q91 131 126 127Q160 109 171 136Q176 170 121 170Z', 'b', 3.6)
    s += eye(112, 114, 9) + eye(154, 99, 8) + l('M128 143L129 138M152 136L153 131', INK, 5.5)
    return s + star(128, 84, 16) + spark(173, 87, 9) + star(41, 65, 15, 'f', -15), 22, 109


def marzipan():
    s = pair(p('M76 151L24 182L28 142L-1 122L52 112Z', 'c') + cord('M13 124L34 144L31 165', 'g', 6))
    s += o(100, 110, 75, 76, 'd')
    s += p('M100 174Q35 170 38 108Q31 94 45 86Q35 61 60 64Q72 45 100 53Q128 45 140 64Q165 61 155 86Q169 94 162 108Q165 170 100 174Z', 'a', 6, WHITE)
    s += pair(eye(70, 109, 11) + o(54, 121, 11, 6, RED, 0)
              + l('M52 94Q61 84 82 96', WHITE, 8))
    s += pair(p('M100 141Q88 114 66 136Q49 146 37 127Q38 164 74 158Q93 155 100 141Z', 'p', 4))
    s += bead(100, 130, 14, 'c')
    s += p('M48 79L17 27L63 46L62 12L100 35L138 12L137 46L183 27L152 79Z', 'g')
    s += pair(bead(17, 27, 10, 'c') + bead(62, 12, 9, 'b') + gem(57, 58, 10, 'c', 9))
    s += cord('M46 81Q99 63 154 81', 'g', 10)
    s += star(100, 49, 34, 'f') + bead(100, 48, 10, RED)
    return s + gem(100, 177, 17, 'b') + pair(spark(25, 120, 10)), 0, 100


def clockwork():
    cog = p('M-10 -73L-11 -91L12 -91L11 -72Z', 'g', 3.5)
    s = rosette(100, 106, 14, cog) + o(100, 106, 81, 81, 'g')
    s += pair(p('M64 73Q13 77 -7 25Q39 12 64 73Z', 'c') + o(25, 43, 15, 10, 'f', 3))
    s += p('M31 78Q29 40 67 51L100 31L135 51Q172 40 169 78L185 110L167 124Q171 184 100 190Q29 184 33 124L15 110Z', 'd')
    s += p('M49 138L100 150L151 138Q140 182 100 172Q60 182 49 138Z', 'n')
    s += l('M80 149V165M100 152V169M120 149V165', WHITE, 9)
    s += pair(o(60, 87, 33, 34, 'p') + o(61, 87, 24, 25, 'b') + eye(66, 90, 14)
              + p('M91 74Q37 45 23 73Q20 26 91 51Z', 'g') + shine('M38 53L56 50'))
    s += pair(p('M100 131Q72 100 54 121Q31 145 19 122Q18 163 59 148Q79 143 100 149Z', 'c', 4))
    s += o(100, 121, 29, 20, 'a') + pair(o(89, 121, 6, 7, INK, 0))
    s += o(100, 39, 32, 32, 'g') + o(100, 39, 24, 24, 'f')
    s += rosette(100, 39, 8, l('M0 -17V-21', INK, 3.3))
    return s + l('M87 35L100 40L106 25', INK, 4.3) + bead(100, 40, 5, 'c'), -12, 100


def aurora():
    s = pair(cord('M65 82Q5 58 14 -2M30 55L-9 48M50 66L43 12M47 41L73 17', 'g', 9))
    s += pair(star(14, 1, 15, 'f', -20) + bead(44, 11, 9, 'c') + bead(-7, 48, 8, 't'))
    s += pair(p('M76 92Q44 71 -5 80Q8 122 60 128L20 144L58 148L31 171L87 169Z', 't')
              + p('M61 105Q48 86 14 89Q29 108 61 114Z', 'a', 3.4))
    s += p('M37 114Q32 60 100 58Q168 60 163 114Q159 151 133 156Q126 183 100 182Q74 183 67 156Q41 151 37 114Z')
    s += pair(l('M45 113Q66 135 82 118M52 119L47 125M62 123L58 131', INK, 5.2)
              + o(61, 136, 12, 5, PINK, 0))
    s += p('M78 146Q100 131 122 146L100 163Z', 'b') + shine('M88 146L96 144')
    s += p('M47 76L76 89L89 43L100 16L111 43L124 89L153 76L100 117Z', 'g')
    s += gem(100, 62, 20, 'c', 33) + spark(100, 62, 18)
    return s + pair(gem(43, 155, 13, 'b', 20) + spark(43, 154, 9)), 1, 100


def midnight():
    s = p('M156 88C235 141 145 220 67 181Q27 157 13 184Q3 141 64 130Z', 't')
    s += cord('M52 156Q133 220 169 130', 'g', 8)
    s += o(100, 114, 73, 73, 'g') + o(100, 114, 63, 63, 'c')
    s += rosette(100, 114, 12, gem(0, -54, 5, 'f', 6))
    s += star(100, 121, 44, 'f', -8) + spark(100, 121, 27)
    s += p('M145 109Q183 65 143 45Q114 22 72 56L51 66L55 43L23 66L34 90Q-3 113 18 133L50 147L83 123L79 106L115 82Q180 67 145 109Z')
    s += p('M122 46L128 7L142 32L175 8L166 43L201 40L185 68L207 91L187 106L189 131L148 110Q176 68 122 46Z', 't')
    s += cord('M87 62Q73 39 35 19M55 32L51 7M108 47L136 12', 'g', 8)
    s += star(35, 19, 15) + star(137, 12, 14)
    s += p('M42 89Q57 46 107 63Q85 89 42 89Z', 'p') + eye(64, 76, 11)
    s += l('M73 60Q95 46 112 58', WHITE, 4)
    s += o(36, 115, 27, 20, 'b') + o(25, 113, 6, 5, INK, 0)
    s += cord('M39 108Q-4 107 0 70Q4 57 15 66M43 126Q-1 151 13 164Q31 184 38 157', 'g', 4)
    return s + spark(137, 51, 14) + gem(178, 75, 12, 'f') + spark(146, 169, 9), 19, 100


LIGHTS = {
    crumb: 'dc7328 ff7693 e92c4a',
    puff: '94e2ff 43b2db d82446',
    mint: '30dbb7 8cf2a0 f33454',
    cocoa: 'b96a37 e2393d 1dbc7a',
    waffle: 'ffb42e c25ec1 60398d',
    pandan: '4ac34c 19ac77 ef3151',
    truffle: 'b76232 f99089 784045',
    jelly: 'ea3d59 3dc9bb f32839',
    parcel: '1ca080 53db91 e2344f',
    drum: 'f4b06a d72e39 3155a1',
    post: '8eeff4 48cfa1 e33445',
    train: '26bed5 29a775 e33746',
    kite: 'e53371 29bccc 8a3fc9',
    dancer: 'f69d42 f766a7 8757df',
    rocker: 'fa9942 38cdcc d92d57',
    sleigh: 'eb3f46 319ba0 58d495',
    tinsel: '24c09c 8fdf61 f03246',
    bauble: 'f03842 3cafba fd5e36',
    holly: 'ec722e ff9297 149e75',
    globe: '50bcff 41cfb2 eb3437',
    wreath: 'ffba36 9e552f 2abb76',
    choir: '89e6e6 a792fa c83256',
    lantern: 'b153eb 29c9e0 5447b4',
    comet: '4785ee 5ddae8 7759d8',
    marzipan: 'cb6b2a 29d3ad cd2947',
    clockwork: 'f2393e 25b8a9 279486',
    aurora: 'a1f2ff 44d2b4 964eda',
    midnight: '23cdbb 20a991 61349f',
}


if __name__ == '__main__':
    for design, colours in LIGHTS.items():
        publish(design, colours)

