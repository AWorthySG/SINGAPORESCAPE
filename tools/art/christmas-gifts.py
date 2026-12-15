"""Christmas on Orchard. Run with Python 3, Pillow and CairoSVG.
Reuse the Lantern workshop pen, pigments and transforms. All silhouettes,
ribbons, characters and decorative pieces below are drawn for this collection.
"""
from pathlib import Path
from runpy import run_path

from item_art import item_icon

pen = run_path(str(Path(__file__).with_name('lantern-workshop.py')))
p, o, l, at, pair, cord, rosette, pigment = (pen[k] for k in
    ('p','o','l','at','pair','cord','rosette','pigment'))
shine, bead, star, eye, gem = (pen[k] for k in ('gleam','bead','sparkle','eye','diamond'))
INK, IVORY, GOLD = pen['INK'], pen['LIGHT'], pen['HONEY']
RED, GREEN, PINK, ICE = '#e8324e', '#1a9473', '#fb8592', '#83e7ff'


def save(key, kind, colours, picture):
    colours = colours.split()+['ffb923','fff5d6','314879']
    paints = ''.join(pigment(k,c,kind == 'ornament' or k == 'g') for k,c in zip('abcgpn',colours))
    xml = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="1240" '
           f'viewBox="-55 -65 310 310" stroke-linejoin="round" stroke-linecap="round">'
           f'<defs>{paints}</defs>{picture}</svg>')
    item_icon(xml).save(pen['ICONS'] / f'item-christmas_{key}_{kind}.webp', lossless=True, method=6)


def hang(art, y, x=100):
    # Open the centre of the bail by using a round gold wire.
    bail = cord('M0 4C-23 4 -17 -30 0 -30C17 -30 23 4 0 4','g',6)
    bail += shine('M-10 -18Q-8 -26 -3 -26',2.4) + bead(0,1,9)
    return at(bail,x,y)+art


def bow(x,y,f='g',r=0,k=1):
    half = p('M0 0L-18 36L-24 24L-39 28L-16 -6Z',f,3.6)
    half += p('M0 1C-37 -42 -55 -24 -44 4Q-40 22 0 8Z',f,4.3)
    half += p('M-9 3Q-36 -10 -37 5Q-35 11 -9 3',INK,0)
    half += shine('M-39 -10Q-38 -21 -24 -13',3)
    return at(half+at(half,0,0,0,-1,1)+bead(0,3,13,f),x,y,r,k)


def leaves(x,y,k=1,r=0):
    leaf = p('M0 0Q-6 -13 -19 -10Q-12 -25 -25 -32Q-8 -33 0 -53Q6 -34 22 -33Q10 -23 18 -11Q5 -12 0 0',GREEN,3.6)
    leaf += l('M0 -5V-38M0 -18L-11 -26M1 -24L8 -30','#a3eb76',3)
    return at(at(leaf,0,0,-57)+at(leaf,0,0,48)+bead(-11,0,11,RED)+bead(9,0,11,RED)+bead(0,13,10,RED),x,y,r,k)


def snow(x,y,k=1,colour=IVORY):
    spoke = l('M0 0V-23M-7 -18L0 -12L7 -18',colour,3.6)
    return at(rosette(0,0,6,spoke),x,y,0,k)


def smile(x,y,k=1):
    half=eye(-22,-5,7)+o(-31,6,9,5,PINK,0)
    return at(half+at(half,0,0,0,-1,1)+l('M-8 5Q0 16 8 5',INK,4),x,y,0,k)


def santa():
    gift = p('M58 63L34 9L77 24L96 1L125 26L175 13L143 67C210 140 186 191 100 179C16 196 -18 143 58 63Z')
    gift += p('M25 105Q102 126 176 105L182 136Q99 157 17 135Z','n')
    gift += p('M72 107H128V151H72Z','g')+p('M85 118H115V140H85Z',INK,2)
    gift += l('M47 96L72 70M139 96L118 70M78 37L87 51',INK,4)
    gift += shine('M33 97L44 83M37 151L55 163')+cord('M52 56Q100 76 149 55','g',8)+leaves(105,60,.86)
    gift += star(148,148,11)+star(52,113,8)
    hat = p('M26 128Q35 54 77 30Q139 -9 175 97Q173 112 151 110L123 81L148 148Z')
    hat += p('M92 49Q133 52 146 97L124 83L131 109Z','c',2)
    hat += p('M18 116Q12 87 41 94Q63 81 78 98Q103 89 118 105Q153 95 161 126Q184 157 149 161Q130 183 108 157Q81 171 60 150Q29 162 23 140Q2 142 18 116Z','p')
    hat += o(171,107,24,24,'p')+leaves(55,124,.7,-18)+shine('M44 79Q58 44 86 36')
    return gift, hang(hat+star(94,67,13),18)


def reindeer():
    horn = cord('M62 76Q31 41 43 4M37 33L17 19M43 48L69 25','c',11)
    antlers=pair(horn+shine('M40 12L39 24',3))
    gift = antlers+p('M34 83H166L151 179Q100 195 49 179Z')+p('M85 90H115V183H85Z','b',3)
    gift += p('M19 64L181 64L173 102H27Z','c')+shine('M30 72H84')
    gift += pair(p('M41 75Q-8 66 9 39Q37 36 41 75Z')+star(66,127,10))
    gift += bow(100,81,'b',0,.84)+bead(100,145,21,RED)
    face = antlers+pair(p('M71 76Q13 37 -2 64Q5 103 61 101Z')+p('M46 87Q36 66 12 69Q23 87 46 87','b',2.6))
    face += o(100,111,73,67)+o(100,144,48,34,'p')
    face += pair(eye(67,104,10)+o(52,119,11,5,PINK,0)+star(79,68,8))
    face += l('M84 153Q100 170 116 153',INK,4.5)+bead(100,129,22,RED)
    return gift, hang(face+shine('M76 57L89 54'),45)


def elf():
    sock=p('M75 51H154L161 140Q165 180 118 180L29 171Q-7 136 39 116L75 108Z')
    sock+=p('M71 59L153 75L156 98L69 78Z M71 93L156 115L150 140L45 115Z','b',3)
    sock+=p('M34 117Q73 130 61 175Q0 178 14 134Z M152 121Q113 133 121 178Q175 179 152 121','c')
    sock+=p('M57 27H166V61L145 83L126 57L104 81L85 58L64 77Z','p')
    sock+=bow(84,36,'b',-16,.8)+snow(93,151,.69)+shine('M21 143L29 132')
    shoe=p('M33 54L114 39Q101 118 157 112L184 70Q213 175 112 176L24 156Q12 133 33 54Z')
    shoe+=p('M24 139Q161 182 189 97Q188 185 105 180L21 158Z','b',4)
    shoe+=p('M15 42L126 24L134 66L102 99L83 65L62 100L41 69L22 88Z','b')
    shoe+=bead(184,66,16)+bead(62,100,8)+gem(88,123,20,'g',15)+gem(88,123,11,'c',7)
    return sock, hang(shoe+shine('M32 48L64 43M146 124L164 116'),32,75)


def snowman():
    gift=p('M27 110L166 102L178 184L34 189Z','b')+p('M86 106H112L120 187H92Z','a',3)
    gift+=p('M16 101L175 91L179 123L20 132Z','c')+p('M51 48L153 55L148 107L46 102Z','p')
    gift+=smile(99,79,.94)+p('M38 26L169 37L165 62L36 53Z')+bow(104,30,'b',6,.84)
    gift+=pair(snow(62,158,.76))+shine('M29 110L59 108')
    guy=pair(cord('M51 135L9 92M20 104L21 81','n',5))
    guy+=o(100,135,58,49,'p')+o(100,76,48,44,'p')
    guy+=p('M61 51L55 2H124L133 46Z','n')+cord('M42 55L147 43','n',12)+leaves(123,35,.54)
    guy+=pair(eye(81,73,6))+p('M90 86Q94 75 105 82L135 92L98 96Z','c',2.8)
    guy+=p('M54 102Q88 116 142 100L150 120L138 126L156 151L130 159L112 127Q65 134 51 118Z')
    return gift,hang(guy+bead(92,144,7,'n')+bead(92,165,7,'n')+shine('M66 114L89 118'),3,90)


def gingerbread():
    house=p('M32 83H168V176H32Z')+p('M10 90L99 10L190 90L159 100L100 51L38 101Z','b')
    house+=l('M22 79L100 15L178 79',IVORY,10)+p('M75 178V128Q100 96 125 128V178Z','c')
    house+=pair(p('M42 115H67V147H42Z','g',3)+l('M54 116V146M43 130H66',IVORY,3))
    house+=bead(110,147,5)+bow(101,77,'b',0,.65)+shine('M38 165H63')
    cookie=p('M66 73C20 -8 180 -8 134 73C210 54 201 122 138 116C198 180 120 201 100 141C76 202 5 177 62 116C-7 122 -2 51 66 73Z')
    cookie+=smile(100,49,.91)+bow(100,85,'b',0,.57)
    cookie+=pair(shine('M32 75L26 84L36 94L29 105M54 137L65 136L67 147L80 146',6))
    return house,hang(cookie+bead(100,115,8,'c')+shine('M74 28L86 22'),13)


def peppermint():
    gift=pair(p('M58 96L0 34L9 79L-4 108L8 152L61 113Z','c')+l('M12 75L53 103L11 121',INK,3))
    gift+=o(100,101,64,64,'p')
    gift+=rosette(100,101,7,p('M0 0Q-38 -25 0 -60L21 -56Q-21 -36 0 0Z','a',2.5))
    gift+=bead(100,101,13,'g')+shine('M53 74L68 60')
    cane=cord('M59 174L109 49C132 -6 201 29 168 80','p',35)
    for x,y,r in ((63,163,22),(75,133,22),(87,103,22),(99,73,22),(112,42,38),(141,25,86),(170,45,145),(169,75,205)):
        cane+=at(p('M-17 -10L17 -3V11L-17 4Z','a',1.5),x,y,r)
    return at(gift,-12,20,-12), hang(cane+bow(91,93,'c',20,.88)+shine('M50 159L59 138'),9,139)


def nutcracker():
    gift=p('M19 52H181V149Q100 189 19 149Z')
    gift+=l('M24 77L42 150L70 85L100 161L130 85L158 150L176 77',GOLD,7)
    gift+=cord('M20 143Q100 180 180 143','b',12)+o(100,54,84,33,'g')+o(100,52,74,23,'p')
    gift+=pair(cord('M22 15L122 62','c',6)+bead(25,15,10))+bow(100,83,'g',0,.84)
    guard=pair(p('M75 165L55 170V115L32 117V157H80Z','b')+bead(44,153,11))
    guard+=p('M61 111H139L145 177H55Z')+l('M71 137H129M71 154H129',GOLD,4)
    guard+=p('M49 59H151L144 117L100 134L56 117Z','c')
    guard+=pair(eye(76,83,7)+p('M100 97Q83 80 60 105Q81 115 100 97Z',INK,3))
    guard+=p('M80 107H120V123H80Z','p',3)+l('M93 108V122M107 108V122')
    guard+=p('M48 63L37 8H163L152 63Z','b')+cord('M43 58H157','g',8)
    return gift,hang(guard+gem(100,31,18,'g')+bead(100,31,8)+shine('M52 17L57 42'),8)


def holly():
    gift=cord('M35 102C30 -17 166 -17 165 102','g',13)
    gift+=p('M20 89H180L158 169Q100 188 42 169Z','c')
    gift+=l('M31 117H169M36 143H164M56 99L70 168M94 99L95 171M135 99L121 170','#9a4f37',6)
    gift+=p('M11 82Q100 48 189 82L179 112Q100 97 21 112Z')
    gift+=pair(star(49,90,10))+bow(98,99,'b',0,.93)+leaves(101,69,.77)
    sprig=at(p('M0 0Q-3 -44 -43 -51Q-21 -60 -35 -87Q-13 -82 0 -131Q11 -92 37 -91Q19 -65 39 -51Q7 -35 0 0Z')
             +l('M0 -19V-106M0 -45L-19 -54M0 -68L17 -79',GOLD,5),104,131,-1)
    return gift,hang(sprig+leaves(100,124,1.93)+star(109,144,12),3)


def bauble():
    gift=cord('M79 67Q55 -15 120 28L124 57','c',8)
    gift+=p('M100 38L152 52L182 111L148 170L100 188L48 170L18 111L48 52Z')
    gift+=p('M48 52L100 87L152 52L132 141L100 188L67 141Z','b',3)
    gift+=p('M18 111L100 87L182 111L132 141H67Z','c',3)
    gift+=gem(100,111,27,'g')+star(100,111,13)+bow(100,51,'g',0,.89)
    ball=o(100,106,76,76)+p('M25 91Q100 71 175 91L172 126Q100 144 28 126Z','b')
    ball+=l('M32 82Q100 62 168 82M37 136Q100 157 163 136',GOLD,4)
    ball+=snow(100,106,1.6)+pair(gem(51,109,12,'g')+star(67,93,6))
    ball+=p('M70 40L75 15H125L130 40L114 35L100 45L86 35Z','g')
    return gift,hang(ball+shine('M40 73Q50 56 65 52',6)+star(114,160),16)


def sleigh():
    gift=p('M48 122L52 42L113 25L124 124Z','b')+p('M98 115L122 47L178 68L162 122Z','c')
    gift+=bow(87,37,'g',-7,.8)+l('M138 83L149 61',GOLD,8)
    gift+=cord('M31 143Q-1 189 87 178L184 166M45 134L67 176M140 136L145 169','g',8)
    gift+=p('M3 78Q101 123 176 69L199 81L156 145L50 152Z')
    gift+=cord('M15 86Q99 131 181 76','g',6)+snow(91,127,.87)+pair(star(52,121,9))
    ride=cord('M40 138L55 170M134 130L157 163M13 171C211 180 228 87 176 118','g',8)
    ride+=p('M14 48C26 14 73 18 76 79Q127 128 164 65Q187 26 197 73Q160 169 51 144L33 58Z','b')
    ride+=p('M22 53Q52 35 62 83Q100 143 188 71Q152 151 54 131Z')
    ride+=bead(31,46,14)+bead(181,68,11)+snow(70,106,.84)+shine('M90 122L122 119')
    return gift,hang(at(ride,-14,18,-9),37,41)


def robin():
    gift=pair(p('M96 114Q34 62 6 92Q48 149 99 147Z','b')+l('M17 100L63 122',GOLD,3))
    gift+=p('M57 106L43 48L147 38L154 108Z')+l('M87 43L101 110',GOLD,14)
    gift+=bow(95,41,'g',-4,.84)
    for i in range(4):
        gift+=at(cord('M-76 0Q0 41 76 0','c',14)+shine('M-65 1L-44 7',3),100,103+i*14,(-1)**i*4,1-i*.095)
    gift+=leaves(118,138,.8)
    bird=p('M68 115L7 97L30 126L5 149L83 152Z','c')
    bird+=p('M47 95Q52 29 115 22Q181 24 179 105Q182 173 104 173Q43 171 47 95Z','c')
    bird+=o(125,113,52,56)+p('M160 76L198 85L168 101Z','g')
    bird+=p('M91 89Q52 72 26 127Q79 158 91 89Z','b')+shine('M44 123L61 117M63 105L75 100')
    bird+=eye(136,62,11)+o(153,79,10,5,PINK,0)+snow(128,120,.91)
    return gift,hang(bird+leaves(86,33,.65),22,108)


def snowflake():
    gift=p('M24 48L99 14L176 48V144L100 189L24 146Z','b')
    gift+=p('M24 44L99 9L176 44V110L100 154L24 109Z')
    gift+=p('M80 18L117 16V177L100 189L80 178Z','c',3)
    gift+=l('M31 53L169 106M33 106L169 53',GOLD,12)
    gift+=pair(star(53,79,9))+bow(100,91,'b',0,.89)+snow(102,75,.67)
    branch=p('M-11 -10V-41L-31 -57L-23 -66L-8 -55L-13 -77L0 -99L13 -77L8 -55L23 -66L31 -57L11 -41V-10Z')
    branch+=shine('M0 -15V-80M-19 -56L0 -43L19 -56',3.5)+gem(0,-74,6,'b')
    flake=rosette(100,100,6,branch)+rosette(100,100,6,gem(0,-34,9,'c',17),30)
    return gift,hang(flake+bead(100,100,23,'g')+bead(100,100,15,'b')+star(100,100,11),3)


def pudding():
    gift=p('M27 67L173 67L156 165Q100 190 44 165Z','c')
    gift+=pair(l('M49 91L63 160M69 96L79 164',GOLD,4))
    gift+=p('M15 62Q100 -13 185 62L188 102Q165 127 146 96Q132 122 107 99Q92 125 66 98Q44 120 16 101Z','p')
    gift+=p('M83 37H117V170H83Z','b',3)+bow(100,48,'b')+snow(100,135,.7)
    pud=o(100,116,82,69)
    pud+=p('M16 102Q22 33 96 33Q178 27 184 98Q166 128 148 94Q135 88 135 110Q127 145 106 110Q101 90 81 105Q69 130 53 95Q45 86 37 104Q28 120 16 102Z','p')
    for x,y in ((40,129),(78,145),(121,169),(151,131),(97,129),(59,164)):
        pud+=bead(x,y,6,'c')
    return gift,hang(pud+leaves(101,53,1.25)+shine('M43 65L60 53')+star(126,140),33)


def cracker():
    gift=pair(p('M47 78L0 39L6 75L-4 99L13 117L5 151L47 120Z','b')+l('M8 78L43 99L15 116'))
    gift+=p('M44 68H156V132H44Z')+pair(cord('M44 72V128','g',9)+gem(68,100,10,'c'))
    gift+=snow(100,100,1.1)+shine('M57 77H122')
    crown=p('M11 49L57 100L100 21L143 100L189 49L166 160Q100 182 34 160Z')
    crown+=p('M24 116L100 142L176 116L165 162Q100 192 35 162Z','g')
    crown+=gem(100,107,25,'c')+star(99,104,14)+bead(100,24,13)+pair(bead(14,53,11)+bead(57,147,10,'b'))
    return at(gift,-12,62,-30), hang(crown+shine('M75 85L92 55M82 157L103 160'),12)


def poinsettia():
    gift=p('M34 81L164 81L141 179H58Z','b')
    gift+=p('M18 54L93 84L184 58L164 113L100 142L38 112Z','c')
    gift+=l('M87 130L67 171M115 129L131 166',GOLD,8)+bow(99,134,'g',0,.82)
    petal=p('M0 4Q-38 -35 0 -91Q34 -64 29 -32L18 -35Q21 -14 0 4Z')
    petal+=l('M0 0V-72M0 -38L-16 -50M0 -30L19 -47','#8f213d',3)+shine('M-11 -52L-4 -68',3.3)
    flower=rosette(100,100,6,petal,30)+rosette(100,100,6,at(petal,0,0,0,.82))
    flower+=rosette(100,100,6,bead(0,-16,10))+bead(100,100,12,'c')
    return gift+at(flower,31,-5,0,.69),hang(flower,26)


def carousel():
    gift=p('M34 76H166V164H34Z','b')+pair(cord('M57 87V150','g',8)+star(76,114,11))
    gift+=p('M15 66L100 8L185 66V84Q164 103 144 83Q124 108 100 82Q78 110 56 83Q30 105 15 84Z')
    gift+=pair(p('M30 66L100 9L61 68Z','p',3))
    gift+=cord('M17 69H183','g',6)+cord('M24 164H176','g',18)+bow(100,104,'c',0,.78)+bead(100,13,11)
    horse=cord('M100 20V181','g',9)+bead(100,20,10)+bead(100,179,10)
    horse+=p('M58 99Q-1 67 4 146Q21 130 45 148Z M107 92Q95 38 148 33L127 83Z')
    horse+=p('M62 81Q108 116 119 56L126 19L144 39Q164 33 185 70Q192 104 147 83L131 108L173 123L158 156L143 151L148 133L110 130L66 126L48 162L25 155L42 107Q32 88 62 81Z','p')
    horse+=p('M66 85L117 83L106 118L82 126L63 113Z','b',3)+gem(90,105,10)+eye(150,58,7)
    return gift,hang(horse+cord('M168 52L151 83','c',4)+shine('M20 112L26 104'),12)


def penguin():
    gift=cord('M69 49Q100 -15 131 49','c',10)
    gift+=p('M48 45Q103 20 152 45L183 146Q94 221 17 146Z')
    gift+=p('M49 79Q66 29 100 70Q145 33 153 81L148 144Q104 181 52 144Z','p')
    gift+=pair(eye(74,83,8))+gem(100,99,15,'c',10)+cord('M36 123H164','b',13)+bow(99,123,'b',0,.75)
    peng=pair(p('M62 96Q4 66 7 124Q42 136 63 113Z'))
    peng+=o(100,99,65,76)+p('M100 68C154 21 176 121 137 147Q104 171 65 147C16 105 59 24 100 68Z','p')
    peng+=pair(eye(73,81,8)+o(65,94,10,5,PINK,0))+gem(100,93,15,'c',9)
    peng+=p('M46 56Q81 -14 137 16L153 51Z','b')+cord('M42 57L156 47','p',13)+bead(136,14,13,'p')
    peng+=cord('M47 105Q100 136 152 98L198 83','b',13)+pair(o(71,166,24,11,'c')+cord('M42 183H95','p',6))
    return gift, hang(peng+star(92,30,11),10)


def post():
    gift=p('M17 71Q17 23 58 23H137Q186 25 188 80V164H17Z')
    gift+=p('M16 73Q24 -16 98 44Q117 56 114 155H16Z','b')
    gift+=p('M28 70H96V92H28Z','n')+p('M6 80H87L66 132H-2Z','p',3.5)+l('M7 82L41 109L85 82',RED,3)
    gift+=cord('M11 163H191','g',13)+p('M136 24H163V158H136Z','c',3)+bow(151,75,'g',0,.82)+snow(148,130,.72)
    letter=p('M8 53H192V166H8Z','p')+p('M8 165L101 92L191 165Z','b',3)
    letter+=p('M8 53L101 129L192 53Z','p')+l('M19 69L101 135L176 76',RED,5)
    return gift,hang(letter+bead(100,119,25)+bead(100,119,19)+snow(100,119,.55)+leaves(53,58,.8),53)


def choir():
    gift=p('M35 25H162V136H35Z','b')+p('M19 43L45 21L183 26L165 57L158 144L185 157L166 182H18Z','p')
    gift+=p('M14 45L178 45V157H14Z')+p('M16 45H44V157H16Z','c',3)
    gift+=l('M17 67H42M17 133H42M44 108H175',GOLD,9)+bow(132,105,'g',0,.72)
    gift+=l('M75 89V61L104 55V82',IVORY,5)+o(68,88,11,7,'p',2)+o(96,82,11,7,'p',2)+star(71,136,12)
    singer=o(100,73,67,66,'c')+o(100,82,51,45,'#ffce95')
    singer+=pair(l('M63 77Q76 62 87 76',INK,5)+o(67,90,10,5,PINK,0))+o(100,98,11,14,'n')
    singer+=p('M37 57Q46 -8 104 8Q156 7 166 51Q104 30 37 57Z')+leaves(145,33,.57)
    singer+=pair(p('M100 129L20 108L31 166L100 187Z','b')+bead(28,145,13,'p')+star(62,142,12))
    return gift,hang(singer,7)


def evergreen():
    gift=p('M98 12L197 144L121 185L14 154Z')
    gift+=p('M98 12L123 185L197 144Z','c',3)+p('M89 29L113 179L82 173Z','b',3)
    gift+=l('M50 99L110 123L161 97',GOLD,12)+bow(104,114,'b',0,.8)+bead(99,16,12)+star(56,145,10)
    tree=p('M77 146H123V192H77Z','c')
    for i in (2,1,0):
        tree+=at(p('M0 -56L-81 47Q0 67 81 47Z')+l('M-56 21Q-19 50 55 18',GOLD,6)
                 +bead(-25,36,10,'b')+bead(23,32,9,'c')+star(-23,7,9),100,58+30*i,0,.66+.21*i)
    return gift,hang(tree+gem(100,22,20)+star(100,22,12),2)


def polar():
    gift=cord('M40 73C-10 56 2 163 36 152M155 78C205 34 216 160 165 150','c',11)
    gift+=p('M28 69Q104 -21 172 69L165 170Q102 192 35 170Z')
    gift+=pair(o(53,40,22,22,'p'))+p('M27 67Q84 4 173 62L158 97Q92 126 42 99Z','p')
    gift+=pair(eye(71,69,8))+o(100,87,14,10,'n')+p('M57 119H142V164H57Z','c',3)
    gift+=bow(100,136,'b',0,.7)
    bear=pair(o(51,48,26,26,'p')+o(51,48,14,14,PINK,2.4))
    bear+=o(100,131,61,57,'p')+o(100,81,69,59,'p')+pair(eye(71,77,9)+o(54,93,9,5,PINK,0))
    bear+=o(100,102,31,25)+o(100,96,15,10,'n')+l('M100 101V110Q92 118 85 111M100 110Q108 118 115 111')
    bear+=cord('M49 127Q107 153 154 123','b',16)+pair(o(56,164,26,22,'p')+o(56,167,13,9,PINK,2))
    return gift,hang(bear+snow(115,140,.53),23)


def globe():
    gift=o(100,86,74,73)+p('M29 63Q100 85 171 63V91Q91 114 29 91Z','b')
    gift+=p('M86 15H114V146H86Z','c',3)+bow(100,84,'g')
    gift+=p('M47 135H153L176 179Q96 201 24 179Z','b')+snow(100,164,.84)+pair(star(55,159,9))
    globe=o(100,91,86,85)
    globe+=p('M22 122Q81 85 179 123Q100 217 22 122Z','p',3)
    globe+=p('M39 120L70 50L98 119Z M119 119L146 33L172 120Z','c')
    globe+=p('M72 90H137V137H72Z','b')+p('M59 96L104 54L150 96Z','p')+p('M89 105H119V135H89Z','g',3)
    globe+=p('M41 148Q100 165 159 148L177 181H23Z','n')+gem(100,168,11)
    return gift,hang(globe+snow(102,31,.57)+shine('M30 79Q35 46 60 31',6)+star(162,74,11),6)


def bells():
    strap='M20 102C16 36 42 -9 100 -9C158 -9 184 36 180 102'
    gift=cord(strap,'c',16)+l(strap,'g',3)
    gift+=pair(o(23,88,13,17,'g')+o(23,88,6,10,'c',3))
    gift+=p('M29 57Q100 37 171 57L187 157Q188 176 171 178Q100 191 29 178Q12 176 13 157Z','c')
    gift+=p('M35 70H165L173 163Q100 177 27 163Z','b',4)
    gift+=pair(cord('M49 100L45 164','a',14)+bead(46,150,5))
    gift+=p('M19 57Q19 36 39 36H161Q181 36 181 57L174 103Q100 142 26 103Z','a')
    gift+=l('M32 64L37 96Q100 125 163 96L168 64',IVORY,3)
    gift+=pair(snow(56,74,.71))
    gift+=p('M80 69H120V132Q100 150 80 132Z','c',3.3)+bow(100,51,'b',0,.75)
    gift+=o(100,121,28,29,'g')+l('M74 118Q100 126 126 118M89 132H111M100 132V149',INK,5)
    gift+=pair(o(89,132,4,4,INK,0))+shine('M82 112Q84 103 95 101',5)+star(112,107,8)
    bell=o(0,0,50,52,'g')+cord('M-50 1Q0 16 50 1','g',7)+p('M-21 22L0 26L21 22L6 35L2 52L-6 35Z',INK,2)
    bell+=shine('M-36 -19Q-30 -35 -14 -38',6)+star(13,-22,11)
    return gift,hang(at(bell,57,111,21)+at(bell,137,113,-25)+bow(99,55,'b',0,1.22)+leaves(100,49,.81),21)


def star_shape(radius,f):
    points=[]
    from math import pi,sin,cos
    for i in range(10):
        r=radius if i%2==0 else radius*.56
        points.append(f'{r*sin(i*pi/5)} {-r*cos(i*pi/5)}')
    return p('M'+'L'.join(points)+'Z',f)


def star_pair():
    gift=at(star_shape(99,'b'),100,115)+at(star_shape(99,'a'),100,99)
    gift+=l('M47 83L153 119M47 119L153 83',GOLD,11)+bow(100,100,'c',-9,1.1)
    gift+=star(99,42,13)+pair(star(48,87,9))
    glow=rosette(100,100,8,gem(0,-50,10,'c',17),22.5)
    for j in range(8):
        ray=p('M0 0L-21 -27L0 -96L21 -27Z','g')+p('M0 0V-96L21 -27Z','a',3)
        glow+=at(ray,100,100,j*45,1,.74 if j%2 else (1.29 if j==4 else 1))
    return gift,hang(glow+bead(100,100,32,'b')+bead(100,100,21,'c')+star(100,100,19),4)


DESIGNS = [
    ('santa',santa,'e73648 37b391 991742'),
    ('reindeer',reindeer,'cd8242 fa5052 77422d'),
    ('elf',elf,'2ca772 d92f4c e8bd38'),
    ('snowman',snowman,'f14a5c 4cc2e5 f89031'),
    ('gingerbread',gingerbread,'c47c3f e1364e 219375'),
    ('peppermint',peppermint,'e92c51 9b2059 2cc497'),
    ('nutcracker',nutcracker,'ea3440 305086 ffbc83'),
    ('holly',holly,'22a169 d53346 db9144'),
    ('bauble',bauble,'db3277 6345b9 4cdbce'),
    ('sleigh',sleigh,'d7424a 16876a 47b8c9'),
    ('robin',robin,'fc5738 9a5030 c9915a'),
    ('snowflake',snowflake,'69d7fa 4c73d9 ad86f2'),
    ('pudding',pudding,'8f4e37 c13845 e08830'),
    ('cracker',cracker,'853cc1 f84664 30d9cb'),
    ('poinsettia',poinsettia,'ee334a 348e78 f2974d'),
    ('carousel',carousel,'e7517b 34bcbe 843fad'),
    ('penguin',penguin,'2b4975 f14259 ffa726'),
    ('post',post,'d93245 fc634d 25966f'),
    ('choir',choir,'4646ac ce305e ab5927'),
    ('evergreen',evergreen,'179e73 e52c59 426cb4'),
    ('polar',polar,'9adef5 e2395b 3179c1'),
    ('globe',globe,'51bfea dd3646 208767'),
    ('bells',bells,'24b692 e33445 b13568'),
    ('star',star_pair,'f99523 514bb3 e43064'),
]


if __name__ == '__main__':
    for key, draw, colours in DESIGNS:
        gift, ornament = draw()
        save(key,'gift',colours,gift)
        save(key,'ornament',colours,ornament)
