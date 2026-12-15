"""Orchard Christmas jewellery. Run with Python 3, CairoSVG and Pillow."""
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

# Share the metal and enamel swatches, drawing tools and icon exporter. The
# Christmas settings, chains and centres are drawn here in local coordinates.
bench = SimpleNamespace(**run_path(str(Path(__file__).with_name('lantern-jewels.py'))))
cut, wire, lens, turn, both = bench.cut, bench.wire, bench.lens, bench.turn, bench.both
bead, eye, stone, star = bench.bead, bench.eye, bench.stone, bench.star
gleam, spark, light, gold = bench.gleam, bench.spark, bench.LIGHT, bench.GILT


def bow(x, y, size=1, angle=0, colour='red'):
    ribbon = both(cut('M0 3 Q-11 11 -20 30 L-9 27 -3 33 6 2Z', colour, 3)
                  + cut('M0 -4 Q-30 -30 -29 -4 Q-32 18 0 5Z', colour, 3)
                  + wire('M-6 0 L-19 -3', 2.4) + gleam('M-23 -8 L-18 -10'))
    return turn(ribbon + bead(0, 0, 8), angle, x, y, size)


def sprig(x, y, angle, size=1, colour='green'):
    branch = cut('M0 0 Q0 -11 -15 -12 Q-8 -21 -17 -27 Q-2 -27 0 -42 Q5 -29 17 -27 Q10 -21 16 -12 Q6 -13 0 0Z', colour, 3)
    branch += wire('M0 -3 V-29 M0 -12 L8 -18 M0 -19 L-7 -23', 2, '#125561')
    return turn(branch + gleam('M-9 -17 L-6 -15', 2), angle, x, y, size)


def berries(x, y, angle, size):
    pair = both(sprig(0, 0, 55)) + bead(-6, -6, 8, 'red') + bead(7, -6, 8, 'red')
    return turn(pair + bead(0, 4, 8, 'red'), angle, x, y, size)


def crystal(x, y, size, angle=0, colour=light):
    arm = wire('M0 0 V-18 M-6 -14 L0 -9 6 -14', 3, colour)
    return turn(''.join(turn(arm, i*60) for i in range(6)), angle, x, y, size)


def ring(shape, field, metal, enamel, tilt, scale, seat, setting='holly'):
    # A broad oval with a recessed inner bevel and a burnished lower rim.
    s = cut('M-73 17 C-73 -70 73 -70 73 17 C73 105 -73 105 -73 17Z '
            'M-49 16 C-49 74 49 74 49 16 C49 -25 -49 -25 -49 16Z', metal, 5)
    s += cut('M-49 16 C-53 -43 53 -43 49 16 C37 -18 -37 -18 -49 16Z', 'night', 2.8)
    s += wire('M-69 12 C-67 99 67 99 69 12', 2, '#672d58')
    s += gleam('M-64 19 Q-60 43 -44 52 M-35 59 L-25 63 M49 45 L57 34', 4)
    if field and setting == 'frost':
        s = bench.faceted_band(metal, enamel)
        s += both(cut('M46 13 L56 -17 66 -6 83 -23 78 7 89 1 72 28 63 19 55 33Z', 'opal', 3.5)
                  + stone(65, 7, enamel, .85, 21))
        s += lens(0, 66, 17, 16, 'night') + crystal(0, 66, .72)
    elif field and setting == 'wings':
        s += both(cut('M46 23 Q48 -7 91 -29 L84 -6 92 -10 81 13 88 9 Q76 36 53 36Z', enamel, 4)
                  + wire('M55 23 L76 -6 M61 26 L75 13', 3.2, light) + bead(55, 27, 7, metal))
        s += both(stone(18, 67, enamel, .74, 66)) + star(0, 69, 14, 'lemon')
    elif field and setting == 'chimes':
        s = bench.faceted_band(metal, enamel)
        chime = bench.cable('M62 -12 Q87 -5 78 20', metal, 5)
        chime += bead(78, 26, 14, 'gold') + wire('M65 25 Q78 29 91 25 M78 33 V40', 3)
        s += both(chime + stone(57, -4, enamel, .94)) + bow(0, 66, .67, 0, enamel)
    elif field:
        s += both(cut('M35 1 Q57 -37 83 -26 L75 -7 88 6 69 33 47 20Z', metal, 4)
                  + sprig(54, 15, 29, .98, enamel) + bead(66, 18, 7, 'red'))
        s += cut('M-40 55 Q0 67 40 55 L28 76 13 73 0 88 -13 73 -28 76Z', metal)
        s += both(bead(19, 68, 5, enamel)) + stone(0, 72, 'red', .92)
    else:
        s += both(cut('M31 -11 L60 -24 76 -5 69 23 50 12Z', enamel)
                  + wire('M51 -7 L68 12', 3.1, gold) + star(60, -3, 11, metal))
        s += both(bead(13, 67, 5, enamel)) + star(0, 68, 8, metal, 4)
    s += spark(-51, 48)
    return turn(s + turn(shape, -tilt*.48, seat, -34, scale), tilt)


def amulet(shape, field, metal, enamel, tilt, scale, seat, setting='holly'):
    if field and setting == 'icicles':
        strand = bench.cable('M0 -31 L75 -82', metal, 9)
        strand += stone(34, -54, 'opal', .96, 34)
        strand += bead(63, -74, 12, enamel) + crystal(63, -74, .5)
        strand += wire('M63 -62 V-45', 4) + stone(63, -39, 'aqua', .94)
    elif field and setting == 'ribbon':
        strand = cut('M0 -45 Q40 -61 72 -91 L85 -68 Q55 -36 0 -26Z', enamel, 4)
        strand += wire('M16 -41 L23 -37 M39 -60 L50 -48 M63 -78 L74 -63', 7, light)
        strand += stone(34, -46, metal, .94, 28) + bead(79, -79, 8, metal)
    elif field and setting == 'chimes':
        strand = bench.cable('M0 -37 Q48 -88 81 -76', metal, 10)
        strand += bead(36, -64, 9, enamel) + bead(77, -77, 8, enamel)
        strand += bench.cable('M65 -74 V-51', metal, 5) + bead(65, -42, 14, 'gold')
        strand += wire('M53 -43 Q65 -39 77 -43 M59 -35 H71 M65 -35 V-29', 2.7)
    elif field and setting == 'stars':
        strand = bench.cable('M0 -36 Q46 -38 77 -83', metal, 8)
        strand += star(37, -48, 14, 'lemon') + star(76, -80, 15, enamel, 4)
        strand += stone(59, -61, 'opal', .72, 36) + spark(35, -51, .55)
    elif field:
        strand = bench.cable('M0 -31 Q67 -18 74 -83', metal, 10)
        strand += sprig(48, -42, 59, 1, enamel) + sprig(28, -34, 14, .86, 'mint')
        strand += bead(49, -39, 8, 'red') + bead(59, -44, 7, 'red')
        strand += bead(73, -79, 8, metal) + stone(56, -21, enamel, .93)
    else:
        strand = bench.cable('M0 -28 Q27 -62 71 -84', metal, 9)
        strand += bead(68, -82, 8, metal) + bead(33, -58, 7, enamel)
        strand += turn(lens(0, 0, 9, 13, metal, 3) + bead(0, 0, 5, enamel), 49, 50, -71)
    s = both(strand)
    s += cut('M0 -53 L18 -36 9 -3 H-9 L-18 -36Z', metal, 4) + stone(0, -35, enamel, .84)
    return s + turn(shape, tilt, 0, seat, scale)


def santa(field):
    s = ''
    if field:
        s += cut('M6 3 Q-32 -38 -54 -12 L-59 -18 Q-74 11 -42 25Z', 'green')
        s += crystal(-49, 4, .63)
    s += cut('M-40 15 Q-37 -29 -8 -43 Q19 -59 49 -7 L22 -12 38 20Z', 'red', 4.4)
    s += wire('M15 -23 L28 -2 M-19 4 Q-13 0 -13 -10', 2.9, '#a01745')
    s += gleam('M-29 -6 Q-22 -22 -13 -27', 3.9)
    s += bead(47, -5, 15, 'opal')
    s += cut('M-44 8 Q-42 0 -27 3 Q-17 -3 -5 1 Q10 -3 23 3 Q48 0 42 21 Q38 32 26 27 Q13 31 1 26 Q-9 30 -22 27 Q-42 35 -46 19Z', 'opal', 4)
    s += gleam('M-36 12 L-23 9 M3 9 L13 9')
    return s + (berries(-26, 9, -21, .77) + star(1, -19, 11) if field else crystal(-1, -18, .72))


def reindeer(field):
    antler = 'M17 -9 L39 -35 47 -54 M38 -34 L23 -47 24 -56 M32 -28 L51 -29 57 -37'
    s = both(wire(antler, 12) + wire(antler, 6.3, 'gold') + gleam('M39 -36 L45 -50', 2))
    if field:
        s += both(stone(54, -15, 'red', .72)) + bow(0, 36, .91)
    s += both(cut('M16 -14 Q33 -33 55 -12 Q33 9 16 -2Z', 'bronze') + lens(36, -10, 9, 4, 'pink', 0))
    s += cut('M-36 7 Q-36 -27 0 -26 Q36 -27 36 7 Q38 38 0 39 Q-38 38 -36 7Z', 'bronze', 4)
    s += both(eye(18, 3, 5.3) + lens(25, 13, 6, 3.8, 'pink', 0) + gleam('M13 -12 L17 -10', 3))
    s += lens(0, 22, 21, 14, 'shell', 2.2) + wire('M-6 28 Q0 33 6 28')
    s += bead(0, 14, 12, 'red') + spark(-6, 10, .63)
    return s + (berries(-9, -20, -20, .59) if field else '')


def elf(field):
    s = cut('M-34 4 V-36 H5 V-4Z', 'red')
    s += wire('M-31 -23 L1 -33 M-31 -10 L1 -20', 6, light)
    if field:
        s += cut('M-27 4 L-54 -17 -51 -6 -65 -11 Q-58 21 -32 21Z', 'gold')
        s += wire('M-55 1 L-38 10')
    s += cut('M-40 -10 H1 Q12 27 44 1 L48 -11 Q66 22 24 34 L-44 33Z', 'green', 4.2)
    s += cut('M-45 22 Q32 32 50 11 Q42 39 -45 34Z', 'gold', 2.8)
    s += cut('M-46 -17 L11 -21 6 1 -7 -5 -17 5 -27 -4 -41 2Z', 'red')
    s += bead(48, -8, 9) + gleam('M-31 10 L-19 10')
    return s + (bow(0, -13, .64, 19) + star(21, 18, 9) if field else bead(-18, 5, 6))


def snowman(field):
    s = both(wire('M14 24 L46 6 48 -4 M44 7 L55 7', 5))
    if field:
        s += both(star(49, -8, 11, 'lemon', 4))
        s += cut('M16 13 Q44 12 54 24 L43 27 46 39 17 27Z', 'red')
    s += lens(0, 25, 31, 26, 'opal', 4)
    s += bead(0, 29, 4, 'night') + bead(0, 40, 3.5, 'night')
    s += lens(0, -5, 32, 28, 'opal', 4)
    s += both(eye(14, -8, 4.5) + lens(21, 1, 6, 3, 'pink', 0))
    s += cut('M-4 -4 L13 1 -4 5Z', 'orange', 2.2) + wire('M-7 9 Q0 14 7 9', 2)
    s += cut('M-25 11 Q0 19 25 11 L28 19 18 23 25 38 13 41 6 25 Q-25 26 -25 11Z', 'red')
    s += turn(cut('M-32 0 V-7 H-18 L-21 -30 H21 L18 -7 H32 V0Z', 'night')
              + wire('M-17 -12 H17', 6, gold) + gleam('M-13 -23 H-4'), 8, 0, -23)
    return s + (berries(17, -32, 20, .55) if field else '')


def gingerbread(field):
    s = ''
    if field:
        s += both(cut('M18 9 Q38 0 56 -26 L55 -11 66 -15 54 6 62 5 Q46 21 27 22Z', 'opal'))
        s += both(gleam('M38 9 L52 -3'))
    s += star(0, 0, 57, 'bronze', 5, 4.2)
    s += star(0, 0, 41, 'none', 5, 3.4).replace(bench.INK, light)
    s += both(eye(11, -6, 4.6) + lens(17, 1, 5, 3, 'pink', 0))
    s += wire('M-6 2 Q0 10 6 2', 3)
    return s + (bow(0, 16, .62, 0, 'green') + bead(0, -26, 5, 'red') if field else bead(0, 14, 5, 'red'))


def peppermint(field):
    s = both(cut('M20 -11 L60 -29 54 -12 64 -3 53 8 60 22 21 12Z', 'mint' if field else 'gold')
             + wire('M32 -3 L50 -12 M31 3 L48 7', 2.2))
    if field:
        s += both(turn(bow(0, 0, .5), 22, 39, 3)) + berries(4, -33, 7, .8)
    s += lens(0, 0, 39, 39, 'gold', 4)
    s += lens(0, 0, 34, 34, 'opal', 2.6)
    stripe = cut('M0 0 Q-10 -24 1 -33 Q10 -33 16 -29 Q-1 -24 0 0Z', 'red', 0)
    s += ''.join(turn(stripe, i*60) for i in range(6))
    s += gleam('M-25 -14 Q-22 -21 -14 -24', 3.8) + spark(-20, -17)
    return s + (bow(0, 32, .83) if field else bead(0, 0, 6, 'red'))


def nutcracker(field):
    s = both(cut('M18 -10 Q50 -4 40 11 L47 22 24 29Z', 'opal'))
    if field:
        s += both(cut('M24 -31 L40 -52 41 -40 55 -44 Q52 -25 32 -20Z', 'gold')
                  + bead(37, 25, 7, 'red'))
    s += cut('M-31 -16 H31 V24 L18 41 H-18 L-31 24Z', 'shell')
    s += cut('M-15 16 H15 V40 H-15Z', 'red', 2.5)
    s += cut('M-12 18 H12 V28 H-12Z', 'opal', 2) + wire('M-4 19 V26 M4 19 V26', 1.8)
    s += both(eye(14, -2, 4.3) + cut('M0 11 Q8 4 23 12 L28 8 Q25 23 0 16Z', 'night', 2.1))
    s += cut('M0 -6 L6 11 -6 11Z', 'orange', 2.3)
    s += cut('M-31 -13 L-36 -44 Q0 -50 36 -44 L31 -13Z', 'red')
    s += cut('M-36 -20 H36 V-10 H-36Z', 'gold', 2.8)
    s += gleam('M-27 -36 L-16 -38')
    return s + (stone(0, -30, 'green', 1.2) if field else star(0, -29, 14))


def holly(field):
    s = both(sprig(0, 4, 54, 1.56))
    if field:
        s += both(sprig(9, 6, 107, 1.18, 'mint') + bead(47, 14, 6))
    s += sprig(0, 7, -8, 1.41, 'mint')
    s += both(bead(16, 0, 16, 'red')) + bead(0, 19, 18, 'red')
    s += spark(-21, -5, .91)
    return s + (bow(0, 31, .9, -7, 'gold') if field else stone(0, 44, 'red', .69))


def bauble(field):
    s = lens(0, -39, 10, 12, 'none', 7) + lens(0, -39, 10, 12, 'none', 3, gold)
    if field:
        s += both(sprig(20, -16, 74, 1.01) + stone(46, -1, 'green', .77))
    s += bead(0, 3, 41, 'red')
    s += cut('M-40 -6 Q0 10 40 -6 L39 12 Q0 31 -39 12Z', 'gold', 2.8)
    s += both(bead(27, 7, 5, 'green')) + gleam('M-29 19 L-24 24')
    s += cut('M-15 -30 L-13 -41 H13 L15 -30 8 -26 0 -31 -8 -26Z', 'gold', 2.7)
    if field:
        s += bow(0, -32, .7, -14, 'mint') + star(0, 7, 19, 'green', 6)
    return s + (crystal(0, 8, .67) if field else star(0, 8, 14, 'red')) + spark(-21, -17)


def present(x, y, angle, size, colour):
    box = cut('M-16 -14 H16 V16 H-16Z', colour, 3)
    box += wire('M-14 -6 H14 M0 -13 V15', 5, gold)
    return turn(box + bow(0, -14, .48, 0, 'gold'), angle, x, y, size)


def sleigh(field):
    s = wire('M-26 11 L-32 36 M25 9 L34 36', 8) + wire('M-26 11 L-32 36 M25 9 L34 36', 3, gold)
    runner = 'M-52 36 H40 Q63 35 57 20 Q54 13 48 18'
    s += wire(runner, 10) + wire(runner, 5, 'gold')
    if field:
        s += present(-29, -24, -22, 1.1, 'blue') + present(33, -14, 11, .82, 'red')
        s += star(53, -28, 10, 'lemon', 4)
    s += present(-9, -10, 9, 1.22, 'green') + present(20, -7, -9, .8, 'purple')
    s += cut('M-58 -22 Q-40 -25 -28 -5 Q5 15 46 -11 L37 15 Q20 29 -29 19 Q-38 12 -43 -11Z', 'red', 4)
    s += wire('M-48 -16 Q-28 14 36 -2', 4.2, gold)
    s += gleam('M-32 4 L-26 10 M-39 34 L-23 34')
    return s + (berries(-20, 9, 10, .64) if field else star(-6, 10, 10))


def robin(field):
    s = cut('M-16 6 L-57 -9 -53 5 -60 9 -28 25Z', 'bronze')
    if field:
        s += cut('M-16 -8 Q-31 -35 -58 -41 L-51 -26 -60 -28 Q-56 -2 -27 5Z', 'bronze')
        s += wire('M-48 -24 L-34 -14', 3, gold)
    s += cut('M-38 10 C-22 -2 -22 -42 14 -38 Q43 -35 39 1 Q44 40 -4 37 Q-34 36 -38 10Z', 'bronze', 4.1)
    s += cut('M-11 26 Q-3 -29 37 -21 Q49 17 21 30 Q0 42 -11 26Z', 'red', 2.6)
    s += cut('M-5 9 Q-8 -17 -35 -1 L-43 19 Q-19 34 -5 9Z', 'bronze')
    s += wire('M-32 15 L-18 8 M-27 6 L-16 1', 2.5, gold)
    s += cut('M34 -16 L56 -9 35 -3Z', 'lemon', 2.8) + eye(21, -12, 6)
    s += gleam('M0 -24 Q4 -30 12 -30 M12 3 L7 8')
    return s + (berries(-7, -28, -18, .75) + bow(14, 10, .58, 8, 'green') if field else '')


def snowflake(field):
    branch = cut('M-7 0 L-5 -23 -19 -36 -13 -40 -5 -33 0 -56 5 -33 13 -40 19 -36 5 -23 7 0Z', 'silver', 3)
    branch += wire('M0 -4 V-40 M0 -25 L-11 -34', 2.2, '#3193d0')
    s = ''
    if field:
        s += star(0, 0, 49, 'blue', 12, 3)
        branch += stone(0, -51, 'aqua', .66)
    s += ''.join(turn(branch, angle) for angle in range(0, 360, 60))
    s += star(0, 0, 27, 'aqua', 6, 2.7) + bead(0, 0, 11, 'purple' if field else 'blue')
    return s + spark(-5, -6, .96) + spark(37, -22, .68)


def pudding(field):
    s = ''
    if field:
        s += both(cut('M11 14 Q41 2 58 -19 L63 -7 56 3 67 3 Q51 24 24 26Z', 'gold'))
    s += cut('M-45 17 Q-45 -28 0 -28 Q45 -28 45 17 Q43 37 0 36 Q-43 37 -45 17Z', 'bronze', 4)
    for x, y in [(-35, 11), (-21, 20), (-8, 13), (10, 23), (25, 9), (33, 20)]:
        s += bead(x, y, 4, 'night')
    s += cut('M-46 5 Q-44 -31 0 -31 Q43 -31 46 6 Q39 16 30 1 Q17 -9 14 9 Q6 20 -1 6 Q-6 -6 -16 3 Q-23 11 -31 1 Q-39 -4 -46 5Z', 'opal', 3.2)
    s += gleam('M-33 -10 Q-27 -18 -20 -18')
    s += cut('M-51 23 Q0 38 51 23 L39 37 Q0 47 -39 37Z', 'gold', 3.1)
    return s + berries(0, -24, 4, 1.04) + (bow(1, 30, .61) if field else '')


def cracker(field):
    end = cut('M24 -10 L58 -27 54 -11 61 -3 55 6 59 22 25 11Z', 'green')
    end += wire('M35 -3 L48 -11 M35 2 L50 7', 2.5, gold)
    if field:
        end += star(50, 0, 9) + bow(30, -7, .62, -48)
    s = both(end) + cut('M-31 -12 L-19 -23 H19 L31 -12 V12 L19 23 H-19 L-31 12Z', 'red')
    s += both(cut('M17 -23 L24 -18 V18 L17 23Z', 'gold', 2.4))
    s += gleam('M-10 -17 H7')
    s += crystal(0, 0, .77) if field else star(0, 1, 15)
    if field:
        s += both(stone(40, 19, 'red', .71)) + star(0, -37, 10, 'lemon', 4)
    return s + spark(-18, -15, .74)


def poinsettia(field):
    petal = cut('M0 0 Q-21 -18 0 -49 Q21 -22 0 0Z', 'red', 3.2)
    petal += wire('M0 -5 L1 -33 M0 -17 L-7 -25 M1 -21 L7 -29', 1.9, '#8a1242')
    petal += gleam('M-7 -18 L-6 -25', 2)
    s = ''
    for angle in range(0, 360, 60):
        s += sprig(0, 0, angle+30, 1.48 if field else 1.13, 'mint' if field else 'green')
        if field:
            s += turn(bead(0, -52, 5), angle+30)
    s += ''.join(turn(petal, i) for i in range(0, 360, 60))
    s += ''.join(turn(petal, i+30, scale=.68) for i in range(0, 360, 60))
    s += both(bead(6, -3, 6)) + bead(0, 6, 6)
    return s + (stone(0, 0, 'green', .74) if field else spark(-6, -6, .72))


def carousel(field):
    s = wire('M-9 -53 V47', 11) + wire('M-9 -53 V47', 6, 'gold')
    s += bead(-9, 45, 8, 'red')
    if field:
        s += cut('M-49 -37 L-9 -57 27 -37 Q15 -24 5 -35 Q-9 -23 -21 -35 Q-35 -24 -49 -37Z', 'red')
        s += star(-10, -43, 9)
    s += cut('M-28 1 Q-48 -18 -54 6 L-61 22 -46 16 -49 23 Q-27 20 -28 1Z', 'pink')
    s += cut('M-25 7 L-46 33 -37 38 -11 16 12 19 29 35 38 30 24 8Z', 'opal')
    s += cut('M0 -4 Q9 -37 33 -31 L50 -12 Q57 0 41 2 L29 -4 Q28 28 -10 20 Q-42 21 -37 0 Q-34 -9 0 -4Z', 'shell')
    s += cut('M-9 -6 Q-3 -37 22 -38 L26 -48 31 -29 Q15 -27 18 -5 L3 2Z', 'pink', 3)
    s += eye(35, -18, 4) + wire('M45 -15 L36 -4 M28 -7 L4 8', 2.6, '#9d2959')
    s += cut('M-28 -7 H-2 L-7 9 Q-20 16 -27 9Z', 'blue', 2.4)
    s += star(-16, 1, 8) + gleam('M-3 -17 L3 -24')
    return s + (bow(20, 4, .51, 20, 'mint') if field else '')


def penguin(field):
    s = both(cut('M16 0 Q51 -5 55 25 Q31 31 16 13Z', 'night'))
    if field:
        s += wire('M-42 -7 C-48 -68 48 -68 42 -7', 10) + wire('M-42 -7 C-48 -68 48 -68 42 -7', 4, gold)
        s += cut('M17 21 L57 20 46 30 53 39 19 33Z', 'red')
    s += lens(0, -2, 39, 37, 'ink', 4)
    s += cut('M0 -13 C-40 -54 -51 34 0 31 C51 34 40 -54 0 -13Z', 'opal', 2.5)
    s += both(eye(14, -5, 5.4) + lens(21, 6, 6, 3.4, 'pink', 0))
    s += cut('M-10 4 Q0 -4 10 4 L0 13Z', 'orange', 2.5)
    s += cut('M-33 17 Q0 30 33 17 L37 29 Q0 44 -37 29Z', 'red')
    s += both(wire('M20 24 L23 31', 4, light))
    return s + (both(bead(39, -7, 12, 'red')) + star(1, 28, 8) if field else spark(-17, -29, .81))


def post(field):
    s = cut('M-12 19 H12 V46 H-12Z', 'bronze')
    if field:
        s += cut('M-40 -12 V-40 H-65 L-57 -30 -65 -19 H-40Z', 'gold')
        s += both(sprig(0, 42, 64, 1.17, 'green'))
    s += cut('M-45 21 V-11 Q-43 -34 -21 -34 H27 Q45 -30 45 -9 V21Z', 'red', 4.2)
    s += cut('M-45 20 V-10 Q-45 -33 -24 -33 Q-4 -33 -4 -10 V20Z', 'berry', 3)
    s += cut('M-51 16 V-8 H-13 V16Z', 'shell', 3) + wire('M-50 -7 L-32 6 -14 -7', 2.3)
    s += cut('M-48 -18 Q-40 -38 -21 -38 H28 Q44 -36 47 -17 Q39 -11 26 -19 Q13 -12 4 -18 Q-11 -12 -19 -19 Q-34 -13 -48 -18Z', 'opal', 3.1)
    s += cut('M15 3 V-48 H44 V-30 H23 V3Z', 'green', 3.2) + bead(19, 3, 7)
    s += gleam('M-39 -25 L-30 -31')
    return s + (bow(0, 26, .79) + star(-32, 8, 7) if field else berries(0, 26, 0, .63))


def choir(field):
    wing = cut('M21 6 Q53 -4 62 -29 L63 -12 55 -2 62 -4 Q58 19 29 20Z', 'opal')
    wing += wire('M38 9 L52 -1 M43 12 L54 8', 2, '#5b81bf')
    if field:
        wing += cut('M29 -5 L38 -42 43 -30 55 -37 53 -21Z', 'gold')
    s = both(wing)
    s += both(cut('M0 0 Q-19 -12 -43 -10 V30 Q-15 29 0 39Z', 'red')
              + cut('M0 -7 Q-20 -20 -36 -17 V23 Q-15 21 0 33Z', 'shell', 3)
              + wire('M-30 -2 L-8 3 M-30 6 L-8 11 M-30 14 L-13 17', 2, '#96504a'))
    s += cut('M-19 0 V-40 L22 -51 V-7 H13 V-34 L-10 -28 V0Z', 'gold', 3.2)
    s += lens(-22, 0, 11, 8, 'gold') + lens(10, -8, 11, 8, 'gold')
    s += gleam('M-13 -37 L8 -43')
    return s + (bow(0, 24, .63, 0, 'green') if field else star(0, 26, 9))


def evergreen(field):
    s = cut('M-9 26 H9 L15 49 H-15Z', 'bronze')
    if field:
        s += both(stone(49, 2, 'aqua', .78) + star(35, -24, 9, 'lemon', 4))
    for y, scale in [(33, 1.12), (10, .89), (-12, .68)]:
        layer = cut('M0 -46 L45 -3 Q31 6 15 2 Q0 12 -15 2 Q-31 6 -45 -3Z', 'green', 4)
        layer += wire('M-31 -10 Q-14 3 29 -15', 3.6, light if field else gold)
        layer += bead(-18, -6, 6, 'red') + bead(17, -10, 6, 'blue') + gleam('M-25 -18 L-17 -25')
        s += turn(layer, y=y, scale=scale)
    s += star(0, -44, 16, 'gold', 5, 3.2) + spark(-4, -47, .72)
    return s + (present(-27, 40, -11, .82, 'red') + present(24, 41, 9, .68, 'purple') if field else '')


def polar(field):
    s = both(bead(31, -23, 15, 'opal') + lens(31, -23, 8, 8, 'pink', 2.3))
    if field:
        s += both(cut('M25 13 L56 -7 53 7 65 5 45 30Z', 'blue') + star(48, 13, 8, 'opal', 4))
    s += cut('M-39 -3 Q-36 -32 0 -32 Q36 -32 39 -3 Q48 34 0 34 Q-48 34 -39 -3Z', 'opal', 4)
    s += both(eye(18, -3, 5.3) + lens(26, 9, 7, 4, 'pink', 0))
    s += lens(0, 13, 19, 14, 'shell', 2.4) + lens(0, 6, 9, 6, 'ink', 2)
    s += both(wire('M0 11 Q0 21 9 17', 2.5))
    s += gleam('M-23 -17 L-13 -23', 3.2)
    if field:
        s += cut('M-30 -19 Q-16 -56 19 -41 L34 -26Z', 'blue')
        s += bead(-6, -42, 10, 'opal') + crystal(4, -33, .55)
    return s + bow(0, 29, .71, -6, 'aqua' if field else 'red')


def globe(field):
    s = ''
    if field:
        s += both(sprig(28, 20, 58, .94) + bead(53, 14, 6, 'red'))
    s += lens(0, -6, 44, 44, 'aqua', 4.4) + lens(0, -6, 37, 37, 'blue', 2.8)
    s += cut('M-30 13 Q-18 3 3 9 Q18 4 32 12 Q8 48 -30 13Z', 'opal', 2.1)
    s += cut('M-18 12 V-6 L-3 -22 13 -6 V12Z', 'red', 2.6)
    s += cut('M-26 -4 L-4 -27 21 -4 14 0 -4 -15 -19 0Z', 'opal', 2.3)
    s += cut('M-9 10 V-3 H2 V10Z', 'lemon', 2.2)
    s += star(21, -17, 7, 'opal', 4, 1.2) + crystal(-19, -22, .37)
    s += gleam('M-33 -16 Q-30 -30 -15 -36 M-33 -3 L-31 3', 3.6)
    s += cut('M-31 25 H31 L43 43 Q0 53 -43 43Z', 'rose' if field else 'gold')
    return s + (berries(0, 33, 2, .89) + spark(-27, -27) if field else star(0, 36, 10, 'red'))


def bells(field):
    bell = lens(0, -19, 8, 10, 'gold', 2.6) + bead(0, 1, 22)
    bell += wire('M-21 -3 Q0 4 21 -3 M-9 13 L9 13 M0 6 V21', 3)
    bell += both(lens(9, 13, 3, 3, bench.INK, 0)) + spark(-11, -11, .85)
    s = ''
    if field:
        s += both(sprig(14, -6, 58, 1.2) + bead(51, -9, 6, 'red'))
        s += turn(bell, 0, 0, 29, .74)
    s += both(turn(bell, -23, 23, 5))
    return s + bow(0, -22, 1.12, -6, 'green' if field else 'red')


def christmas_star(field):
    s = ''
    if field:
        s += turn(star(0, 0, 61, 'rose', 8, 3.4), 22.5)
        s += both(stone(53, 23, 'green', .8))
    s += star(0, 0, 49, 'silver', 8, 3.5)
    s += cut('M0 -58 L12 -14 58 0 12 12 0 62 -12 12 -58 0 -12 -14Z', 'gold', 4)
    s += cut('M0 -52 V0 L-10 -14Z M50 0 H0 L12 -11Z M0 54 V0 L10 12Z M-50 0 H0 L-12 10Z', light, 0)
    s += star(0, 0, 23, 'red' if field else 'blue', 4)
    return s + bead(0, 0, 8, 'opal') + spark(-8, -9, 1.1)


# Metal, enamel, setting angle, size and seat. The seat adjusts the centre
# laterally on the shank, or vertically under the necklace's suspension loop.
# The optional last value chooses a fieldwork setting instead of the holly.
RINGS = {
    santa: ('gold', 'green', -13, 1.11, -4),
    elf: ('rose', 'red', 14, 1.09, -2, 'chimes'),
    gingerbread: ('gold', 'red', -14, 1.03, 0),
    nutcracker: ('gold', 'blue', 11, 1.12, -1, 'wings'),
    bauble: ('silver', 'green', 18, 1.12, 1),
    robin: ('rose', 'mint', -14, 1.12, 3, 'wings'),
    pudding: ('gold', 'green', 8, 1.1, 0),
    poinsettia: ('gold', 'green', -19, 1.08, 0),
    penguin: ('silver', 'aqua', 13, 1.09, 0, 'frost'),
    choir: ('rose', 'blue', -11, 1.01, 1, 'wings'),
    polar: ('silver', 'blue', 15, 1.14, 1, 'frost'),
    bells: ('gold', 'red', -13, 1.15, 0, 'chimes'),
}
AMULETS = {
    reindeer: ('gold', 'green', -5, 1.3, 20, 'chimes'),
    snowman: ('silver', 'blue', 5, 1.32, 19, 'icicles'),
    peppermint: ('gold', 'red', -9, 1.31, 19, 'ribbon'),
    holly: ('rose', 'green', 7, 1.37, 23),
    sleigh: ('gold', 'red', -9, 1.33, 24, 'chimes'),
    snowflake: ('silver', 'aqua', 6, 1.37, 14, 'icicles'),
    cracker: ('gold', 'green', -22, 1.37, 14, 'stars'),
    carousel: ('rose', 'pink', 6, 1.3, 18, 'ribbon'),
    post: ('gold', 'green', 4, 1.33, 20, 'ribbon'),
    evergreen: ('gold', 'red', -5, 1.37, 16),
    globe: ('silver', 'blue', 4, 1.36, 19, 'icicles'),
    christmas_star: ('gold', 'blue', 0, 1.29, 15, 'stars'),
}


if __name__ == '__main__':
    for settings, mount in [(RINGS, ring), (AMULETS, amulet)]:
        for motif, mounting in settings.items():
            key = motif.__name__.removeprefix('christmas_')
            item = f'christmas_{key}_{mount.__name__}'
            for field in (False, True):
                shape = mount(motif(field), field, *mounting)
                bench.sticker(shape, f'fieldwork_{item}_kit' if field else item)
