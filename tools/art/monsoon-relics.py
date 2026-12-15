"""Draw the 30 Monsoon boss trophies from individual paths.
Render with CairoSVG and Pillow. Units are hundredths of the icon canvas.
"""
from pathlib import Path
from io import BytesIO
import cairosvg
from PIL import Image

out = Path(__file__).resolve().parents[2] / 'assets/icons'
ink = '#251c36'
gold = '#ffe383'
palettes = {
    'g': ['fff8b5','ffd760','f69627','a14216'],
    'b': ['effeff','5dddf7','3777df','343178'],
    's': ['fffacf','d6fbff','90b9d5','53548c'],
    't': ['ddffba','32e2be','1499a6','284774'],
    'p': ['ffe5db','f89dcc','cd4683','732757'],
    'r': ['fff3a0','ff9952','f04240','951e3f'],
    'v': ['fbe4ff','c98bff','8548d5','442361'],
    'l': ['fcffa1','a7df4b','46a357','1b514d'],
    'w': ['ffe4a3','d99c56','a55532','532039'],
    'i': ['8daac5','53607b','343257','231531'],
}
defs = ''
for k, colors in palettes.items():
    stops = ''.join(f'<stop offset="{t}%" stop-color="#{c}"/>' for t,c in zip([0,28,61,100],colors))
    defs += f'<linearGradient id="{k}" x2=".45" y2="1">{stops}</linearGradient>'
    defs += f'<radialGradient id="{k}o" cx=".34" cy=".25" r=".78">{stops}</radialGradient>'

def colour(c):
    return f'url(#{c})' if c in palettes or (len(c)==2 and c.endswith('o')) else c
def p(d,c='g',w=2.9,line=ink):
    return f'<path d="{d}" fill="{colour(c)}" stroke="{line}" stroke-width="{w}"/>'
def gl(d,w=2.0,c='#fff5c2'):
    return p(d,'none',w,c)
def e(x,y,a,b,c='go',w=2.7):
    return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{colour(c)}" stroke="{ink}" stroke-width="{w}"/>'
def rot(a,n,x=50,y=50):
    return f'<g transform="rotate({n} {x} {y})">{a}</g>'
def flip(a):
    return '<g transform="translate(100 0) scale(-1 1)">'+a+'</g>'
def pair(a):
    return a+flip(a)
def fan(a,n,x=50,y=50):
    return ''.join(rot(a,k*360/n,x,y) for k in range(n))
def sparkle(x,y,r,c='#fff4ac'):
    return f'<g transform="translate({x} {y}) scale({r/8})">'+p('M0 -9 Q1 -1 8 0 Q1 1 0 9 Q-1 1 -8 0 Q-1 -1 0 -9Z',c,1.5)+'</g>'
def pearl(x,y,r,c='so'):
    return e(x,y,r,r,c,2.3)+e(x-r*.32,y-r*.42,r*.23,r*.19,'#ffffeb',0)
def gem(x,y,c='t',d=1):
    return f'<g transform="translate({x} {y}) scale({d})">'+p('M-9 -2L0 -13L9 -2L0 13Z',c,2.2)+gl('M-5 -2L0 -7M1 -3L5 -2L1 5',1.6)+'</g>'
def save(name,paths,turn=0):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 100 100"><defs>{defs}</defs><g stroke-linecap="round" stroke-linejoin="round">{rot(paths,turn)}</g></svg>'
    im=Image.open(BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
    im.resize((160,160),Image.Resampling.LANCZOS).save(out/f'item-relic_{name}.webp', lossless=True,method=6)

# Ubin, wetland boardwalk, Changi beach and the bay.
save('ubin_bellbird', e(50,16,10,11,'g')+e(50,16,4,5,'i',1)
 +p('M16 68Q25 61 25 45Q25 21 50 21Q75 21 75 45Q75 61 84 68L50 78Z')
 +p('M23 55 Q51 42 77 55L80 63L21 63Z','t',2)
 +gl('M32 40Q33 33 41 30M31 44L31 46',3.4)
 +e(50,72,37,11,'g')+e(50,73,30,6,'w',2)+pearl(50,81,10,'go')+gem(50,50,'b',.86)
 +sparkle(80,22,9),15)
save('nipa_drummer',p('M18 31L23 77Q48 94 77 77L82 31Z','w')
 +p('M21 61Q50 75 79 61L78 71Q50 87 22 71Z','l',2)+e(50,35,33,18,'g')
 +gl('M21 40L30 76L41 49L49 82L60 49L68 77L79 41',3,gold)
 +e(50,30,34,17,'g')+e(50,29,28,12,'#ffdeb4',1.8)+e(50,28,15,7,'w',2)
 +p('M49 28L83 8L87 13L53 33Z','g',2)+pearl(49,30,8,'to')+gem(50,65,'r',.67),-12)
save('pearl_pincer',p('M25 69Q1 56 13 37Q8 21 26 22Q32 5 47 15Q61 3 72 22Q91 19 88 41Q99 53 76 69Z','p')
 +pair(gl('M44 62Q30 30 24 28M41 63L16 44M44 55L39 21',2.8,'#ffdcac'))
 +e(50,68,37,16,'t')+pearl(50,52,23)
 +p('M13 66Q27 81 50 74Q74 81 87 66Q82 92 51 90Q16 93 13 66Z','p')+gem(50,82,'g',.57)+sparkle(67,31,9),-10)
save('prism_keeper',p('M9 65L34 18L73 9L91 67L51 91Z','b')
 +p('M9 65L34 18L51 91Z','t',2)+p('M34 18L73 9L91 67Z','s',2)+p('M34 18L91 67L51 91Z','v',2)
 +gl('M19 59L34 29L43 72M40 25L75 63M58 19L69 17L77 42',2.8)
 +gl('M38 46L55 72L81 64',3.3,'#ff84c1')+gl('M39 43L57 68L80 61',3,gold)+sparkle(23,24,8)+sparkle(80,57,10))
save('sorghum_tusk',p('M28 92L41 53L60 54L65 88L50 94Z','g')
 +''.join(rot(gl('M50 70L50 20',5,'#81513c')+gl('M50 70L50 20',2.6,gold)+
   ''.join(rot(e(45,21+t*10,5,9,'go',1.8),-32,45,21+t*10)+rot(e(55,21+t*10,5,9,'ro',1.8),32,55,21+t*10) for t in range(3))
   +e(50,12,5,8,'go',2),a,50,65) for a in [-32,32,0])
 +pair(p('M48 74Q17 63 9 37Q34 45 48 74Z','l',2.4))
 +p('M32 61L65 65L65 76L32 72Z','r')+gem(49,70,'t',.83),11)
save('laksa_leaf_oracle',p('M25 89Q27 61 15 35Q50 40 50 72Q49 33 78 13Q96 62 25 89Z','l')
 +p('M27 83 Q3 32 21 16Q43 -2 56 19Q62 39 44 43Q28 46 29 30Q30 20 41 24Q32 27 40 33Q52 29 42 18Q22 9 26 42Q53 65 27 83Z','t')
 +gl('M20 32Q18 10 36 12M38 75Q75 51 77 24M68 42L68 29M61 52L78 47',2)
 +p('M24 85L68 65L63 75L36 92Z','g',2.3)+pearl(67,73,9,'bo')+sparkle(74,14,8))
save('sunwheel_stag',fan(p('M42 31L44 17L50 5L56 17L58 31L50 40Z','g',2.3)+gl('M50 13L48 24',2),10)
 +e(50,50,32,32,'w')+e(50,50,27,27,'g')+e(50,50,21,21,'t')
 +pair(p('M49 65L34 53L26 36L36 43L37 29L42 47L49 52Z','g',2))+gem(50,55,'r')+sparkle(73,26,7))
save('ricecake_regent',p('M45 59L60 61L63 89Q54 99 39 92L41 69Z','w')+
 fan(e(50,21,16,16,'ro'),8,50,47)+e(50,47,36,36,'w')+e(50,45,33,33,'g')+e(50,45,27,27,'p')
 +p('M33 48Q29 26 35 24Q44 21 46 42Q58 18 66 27Q71 32 59 43Q77 55 58 64Q34 71 30 56Z','s',2.3)
 +e(41,51,2,3,ink,0)+e(56,51,2,3,ink,0)+gl('M46 55Q49 60 52 55',1.7,ink),18)
save('lotus_ferryman',p('M7 63Q3 33 43 46Q70 29 94 60Q86 84 50 86Q18 87 7 63Z','t')
 +pair(p('M50 66Q10 59 17 24Q39 28 50 66Z','p')+gl('M23 33L30 47'))
 +p('M50 72Q19 43 50 6Q83 44 50 72Z','p')+gl('M40 38L49 16',3)
 +e(50,50,19,19,'go')+p('M43 43H57V57H43Z','w',2)
 +pair(p('M50 75Q12 83 7 44Q35 47 50 75Z','p')+gl('M15 52L34 67'))+sparkle(72,20,7))
save('orchid_veil',pair(p('M49 41Q7 -9 6 25Q5 49 30 57Q4 76 27 88Q42 91 50 63Z','v')
 +p('M45 45Q9 12 15 35Q20 52 42 53Q16 70 30 77Q42 79 45 60Z','p',2)
 +gl('M21 33Q22 41 36 47M35 64L31 70',2.8)+pearl(24,32,4,'go')+gl('M47 38Q45 17 36 15',2.8,ink))
 +p('M50 20Q28 50 50 76Q72 48 50 20Z','g')+gem(50,50,'p',1.18)+sparkle(76,58,8),9)

# River reeds, the glasshouse, the pine path and the offshore reefs.
save('reedlight_owl',e(50,19,15,14,'w')+e(50,19,9,10,'i')+
 p('M26 29H74L86 51L71 77H29L14 51Z','g')+p('M23 27L49 16L77 27L85 39H15Z','t')
 +p('M27 72L73 72L76 81Q48 89 24 81Z','w')+
 pair(e(36,50,12,13,'go',2)+e(39,52,5,8,'i',2)+e(38,49,2,2,'#fffbde',0)
 +gl('M25 34L38 25M20 55L28 68'))+p('M44 58L56 58L50 66Z','r',1.9)
 +gl('M42 82L39 92M50 84V95M57 84L61 92',3.5,'#c04338'),-9)
save('glasshouse_basilisk',p('M8 59L22 27L69 9L87 21L92 51L59 90L28 82Z','t')+
 p('M20 42L64 18L77 28L73 58L51 81L23 71Z','g',2)+
 p('M25 48L58 18Q50 41 86 33Q70 78 41 81Z','t',2.4)+
 p('M32 52L54 34L74 42L42 73Z','l',2)+gl('M29 36L53 25M36 54L54 40M45 63L60 51',2.7)+
 pearl(63,57,7,'to')+sparkle(81,17,10))
save('iron_dune_jackal',p('M5 57L19 24L46 8L77 15L94 51L81 73L57 90L20 83Z','i')
 +p('M5 57L19 24L38 42L26 68L57 90L20 83Z','w',2)+p('M19 24L46 8L77 15L60 32L38 42Z','s',2)
 +p('M34 71L58 46L52 38L76 17L66 42L73 50Z','r',2)+gl('M15 56L21 39M30 25L45 15L59 16',2.7)
 +gl('M28 71L44 54L40 46M61 80L79 62L76 56L83 44',3,'#ffad43')+sparkle(24,24,7))
cone=''
for j,num in enumerate([1,2,3,4,5,4]):
    for k in range(num):
        x=50+(k-(num-1)/2)*13
        y=19+j*11
        cone+=f'<g transform="translate({x} {y})">'+p('M-10 -1L0 -13L10 -1L6 9L0 14L-7 9Z','v' if j<4 else 'w',1.8)+gl('M-5 -1L0 -7L4 -2',1.45)+'</g>'
save('pinecone_knight',p('M45 63H55L57 94L43 91Z','w')+cone+gem(50,63,'t')+sparkle(72,25,7),24)
save('casuarina_coil',p('M71 24Q36 -6 15 42Q5 75 51 87Q89 93 91 47L80 44Q79 78 48 68Q31 63 36 42Q40 26 61 42L74 51L83 28Z','l')
 +gl('M21 48Q27 20 49 21M25 66L38 55M36 78L47 68M52 86L56 71M68 82L66 71',2.8)
 +p('M24 83Q35 56 68 49L48 63L71 65L22 92L13 58L28 77Z','t',2.3)
 +p('M50 21L61 7L88 20L91 43L70 35L58 42Z','g')+gem(67,24,'l')+sparkle(81,63,7),-7)
save('cinder_effigy',p('M18 32L49 21L75 29L89 57L71 88L29 88L11 59Z','i')
 +p('M29 76Q10 60 33 30Q30 49 43 43Q54 27 44 7Q73 16 70 49L80 39Q90 80 58 88Z','r')
 +p('M50 86Q24 75 42 55L52 62L57 35Q78 75 50 86Z','g',2)
 +p('M11 58L35 69L48 87L67 73L90 61L73 91L27 92Z','w')
 +gl('M20 68L31 80M80 73L70 83',2.7)+sparkle(23,22,6)+pearl(80,21,5,'ro'))
save('sunken_sapphire',p('M8 42L20 16L61 9L85 25L94 56L57 91L26 77Z','b')
 +p('M8 42L26 43L58 23L85 25L61 9L20 16Z','t',2)+gl('M14 35L24 21L49 17M86 52L58 80',3)
 +p('M17 50Q37 24 80 41Q66 77 17 50Z','g')+pearl(48,47,14,'bo')+
 p('M48 34Q59 46 48 61Q37 48 48 34Z','i',1.8)+e(45,42,3,4,'#ffffff',0)
 +sparkle(76,24,9),-20)
knot=''
for i in range(4):
    strand='M46 47Q10 32 27 15Q41 4 50 25L63 54'
    knot+=rot(gl(strand,15,ink)+gl(strand,10,'#d67729')+gl(strand,3,gold),90*i)
save('rattan_matron',p('M30 55L45 60L29 94L25 82L9 85Z','t')+p('M56 60L73 54L89 87L72 83L65 95Z','r')
 +knot+e(50,50,16,16,'w')+gem(50,50,'l',1.04),-8)
save('mangosteen_marshal',e(50,36,41,16,'i')+
 p('M10 36L32 52L50 21L67 51L90 36L81 78Q50 95 19 78Z','v')
 +p('M19 65Q48 78 81 65L81 78Q50 92 19 78Z','g')
 +pair(pearl(12,34,7,'vo')+gem(28,58,'p',.66))
 +pearl(50,22,8,'go')+fan(p('M50 59Q34 42 50 34Q66 42 50 59Z','l',2),5,50,56)+pearl(50,56,7,'so')+
 gl('M26 73Q45 79 71 73',1.7),-9)
reef='M51 64L51 14M51 45Q29 42 32 20M51 30L66 22L66 12M51 55Q77 53 80 34M40 39L18 34L17 26M71 48L68 38'
save('coral_outrigger',gl(reef,11,ink)+gl(reef,6.5,'#ee625b')+gl(reef,1.7,'#ffba85')
 +p('M6 51Q45 72 94 48L80 74Q56 92 23 79Z','w')
 +p('M7 53Q51 73 94 48L88 60Q50 80 13 65Z','g',2.5)
 +gl('M15 82Q39 70 52 83Q70 94 87 77',6,ink)+gl('M15 82Q39 70 52 83Q70 94 87 77',3.2,'#56e7ed')
 +gem(53,68,'t',.83),-6)
cable=''
for j in range(3):
    cable+=f'<g transform="translate(0 {j*10})">'+e(49,35,38,23,'t')+e(49,33,27,13,'i')+gl('M21 40Q30 53 57 51',2.5)+'</g>'
save('cable_devourer',cable+gl('M32 71Q46 85 76 74L84 65',13,ink)+gl('M32 71Q46 85 76 74L84 65',7,'#14b7cd')+
 p('M72 61L83 53L94 67L82 78Z','g')+p('M33 50L59 20L55 43L68 44L37 81L45 53Z','g')+sparkle(77,23,7),7)
save('meranti_monarch',fan(p('M42 48Q23 20 50 6Q61 22 54 48Z','w',2.2)+p('M27 15Q58 14 51 49Q46 24 27 15Z','l',2)
 +gl('M40 21L48 36',1.7),5)+e(50,50,15,19,'go')+e(50,48,10,13,'wo')+gl('M45 45Q44 39 50 39',2.5)+sparkle(65,17,7))
save('typhoon_swallow',p('M15 87Q17 29 78 7L60 28L91 10L84 34L65 43L78 41Q65 74 36 73Z','b')
 +p('M27 78Q51 25 85 14L72 32L53 48L65 47L46 64Z','t',1.8)
 +p('M12 88L49 43L44 58L75 33L42 73L44 61L19 95Z','g',2)
 +gl('M29 52L38 32M48 31L58 23M56 63L67 54',2.5)+sparkle(26,24,8))
save('drydock_colossus',e(50,18,12,12,'g')+e(50,18,6,6,'i')+p('M13 37L42 15H58L87 37L78 71L56 91H44L22 71Z','w')
 +e(50,50,34,34,'i')+e(50,50,29,29,'g')
 +fan(p('M44 29L50 25L56 29L54 38H46Z','w',1.7),6)
 +e(50,50,17,17,'t')+pearl(50,50,10,'so')+
 gl('M18 47Q19 19 49 19M79 59Q75 73 60 79',2.1),21)
save('midnight_mirror',p('M42 50L56 57L60 90L50 96L40 90Z','v')
 +e(50,39,33,35,'g')+e(50,39,27,29,'i')+e(50,39,22,25,'v',1.8)
 +p('M27 49L58 15L66 21L32 57Z','#dab9fc',0)+gl('M43 57L67 32M33 35L47 19',2.2)
 +pair(p('M47 72Q26 76 21 55L39 63L35 55L48 62Z','g'))
 +gem(50,69,'b')+sparkle(66,28,9),24)


# Relics from the ruins and the mountain.
save('cloister_sentinel',p('M15 19L24 9L50 16L78 9L86 19L81 77L50 93L19 77Z','w')
 +pair(p('M49 40Q32 48 16 14L40 30L50 29Z','g')
 +e(34,49,14,16,'i')+pearl(35,48,9,'go')+e(36,49,3,5,ink,0)
 +gl('M27 68L41 76M33 66L43 72',2.4))
 +p('M41 57L50 52L59 57L50 69Z','g')+gem(50,26,'t',.78)
 +gl('M24 76L50 88L76 76',1.8),-11)
save('saffron_reliquary',p('M11 47L47 32L90 46V75L49 90L11 76Z','w')
 +p('M12 47L48 60L90 46L91 57L49 70L11 57Z','g')
 +p('M49 70V90L90 75L91 57Z','r',1.8)
 +p('M18 45Q22 12 50 11Q77 12 84 45L49 58Z','g')+
 p('M35 23L52 17L68 25L65 39L49 45L35 39Z','r',2.3)
 +gl('M21 38L33 35M49 45V56M67 33L80 37',2,ink)
 +pearl(50,30,7,'go')+gem(33,70,'v',.7)+sparkle(78,19,7))
smoke='M43 45Q67 36 44 30Q30 20 51 13Q68 9 60 5M57 44Q86 33 70 22'
save('censer_wyrm',gl(smoke,8,ink)+gl(smoke,4.2,'#99eccd')+
 pair(e(22,55,16,13,'g')+e(22,55,10,7,'i')+p('M37 72L29 89L41 93L50 72Z','g'))
 +p('M17 43Q12 83 50 84Q88 84 83 43Z','t')+e(50,44,35,9,'g')+e(50,42,27,4,'i',1.8)
 +pair(gl('M24 59Q27 71 43 73M29 57L41 65',2.6,gold))+gem(50,65,'r',1.12))
save('sundial_bloom',fan(p('M48 32Q26 28 51 4Q68 22 52 32Z','r',2.2)+gl('M49 26L51 13',1.8),12)+
 e(50,50,29,29,'g')+e(50,50,23,23,'w',2)+
 fan(gl('M50 30V35',2,gold),12)+p('M34 57L58 20L62 50L48 60Z','g',2)
 +p('M57 24L48 59L62 51Z','r',1.8)+pearl(46,56,6,'to')+sparkle(76,24,7))
save('zenith_long',p('M32 9Q92 10 87 69Q80 42 63 38Q91 93 14 86Q47 68 41 49Z','b')+
 p('M6 63Q2 48 19 49Q13 30 35 34Q40 16 47 21L62 67L31 75Q10 81 6 63Z','s')
 +p('M51 6L64 33L94 38L72 60L75 88L51 74L22 90L28 59L6 37L38 32Z','g')
 +p('M51 6L51 52L6 37L38 32Z','#fff1ab',1.5)+p('M51 52L94 38L72 60L75 88Z','r',1.6)
 +gem(51,52,'b',1.39)+sparkle(81,21,8)+sparkle(19,25,5),10)
