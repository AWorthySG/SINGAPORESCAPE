"""Christmas on Orchard wearable illustrations. Python 3, Pillow and CairoSVG."""
from pathlib import Path
from runpy import run_path

# Share only the vector primitives, materials and high-resolution sticker export.
drawing = run_path(str(Path(__file__).with_name('lantern-outfits.py')))
(OUT, INK, LIGHT, p, line, gleam, shadow, oval, at, both, star,
 gem, pouch, crossbelt, sticker) = (drawing[key] for key in (
    'OUT', 'INK', 'LIGHT', 'p', 'line', 'gleam', 'shadow', 'oval', 'at', 'both',
    'star', 'gem', 'pouch', 'crossbelt', 'sticker'))


def sparkle(x, y, r=1, c='gold', angle=0):
    s = p('M0-28L9-10 29-8 14 6 18 26 0 17-18 26-14 6-29-8-9-10Z', c)
    s += shadow('M0-24V1L16 22 12 4 24-6 7-8Z')
    return at(s + gleam('M-15-4L-6-6-2-14', 2.8), x, y, angle, r)


def holly(x, y, r=1, angle=0):
    sprig = p('M0 0Q-15-1-30-1Q-26-12-44-20Q-24-23-24-36Q-16-23-6-29Q-10-13 0 0Z', 'green')
    sprig += line('M-5-5L-26-17', '#0e6552', 3)
    return at(both(sprig) + gem(-8, 2, 9, 'red') + gem(9, 2, 9, 'red') + gem(0, -9, 9, 'red'), x, y, angle, r)


def bell(x, y, r=1, angle=0):
    b = oval(0, -22, 6, 8, 'gold') + gem(0, 18, 8, 'copper')
    b += p('M-24 14Q-16 6-16-5C-16-28 16-28 16-5Q16 6 24 14Z', 'gold')
    b += oval(0, 13, 24, 5, 'copper') + gleam('M-10 2Q-10-11-5-12', 3.8)
    return at(b, x, y, angle, r)


def snow(x, y, r=1, angle=0, c='ice'):
    b = p('M-6 0V-25L-22-39-14-47-6-39-6-51 0-60 6-51 6-39 14-47 22-39 6-25V0Z', c, 2.8)
    b += gleam('M-2-22V-46', 2)
    return at(''.join(at(b, turn=a) for a in range(0, 360, 60)) + gem(0, 0, 14, 'sky'), x, y, angle, r)


def fur(x, y, r=1, angle=0):
    d = p('M-39-11Q-34-20-21-13Q-12-22-2-14Q8-21 20-13Q39-17 39-5Q49 7 36 11Q26 21 16 12Q3 21-4 14Q-16 20-24 13Q-39 19-39 7Q-49 0-39-11Z', 'snow', 4.1)
    return at(d, x, y, angle, r)


def ribbon(x, y, r=1, angle=0, c='red'):
    b = p('M-3 2L-30 34-29 14-43 4-15-9Z', c)
    b += p('M0 0Q-49-38-37-1Q-42 25 0 8Z', c)
    b += gleam('M-31-8L-19-5')
    return at(both(b) + gem(0, 1, 10), x, y, angle, r)


# Jackets and breastplates
def poinsettia(x, y, r=1):
    blade = p('M0 0Q-24-21 0-44Q24-21 0 0Z', 'red') + gleam('M-4-16Q-8-28-2-34')
    b = ''.join(at(blade, turn=a) for a in range(0, 360, 60))
    return at(b + gem(0, 0, 12), x, y, size=r)


def jacket(k, f):
    base, second, edge = {
        'santa': ('red', 'ruby', 'snow'),
        'nutcracker': ('flame', 'blue', 'gold'),
        'poinsettia': ('jade', 'pine', 'red'),
        'choir': ('night', 'plum', 'cream'),
    }[k]
    santa, soldier = k == 'santa', k == 'nutcracker'
    d = p('M-48-56L-30-81Q-5-72 30-81L50-56 0-22Z', edge, 4.5)
    d += oval(0, -58, 35, 15, 'coal')
    if k == 'choir':
        d += p('M-41 4L-82 85Q0 120 82 85L41 4Z', 'plum' if f else 'night', 4.7)
        d += both(p('M-29 37L-58 92-40 98-16 45Z', 'gold'))
        d += p('M-10 45L-13 100H13L10 45Z', 'cream')
    elif k == 'poinsettia':
        d += both(p('M-33-47L-108-75Q-113-16-60 5Z', 'green', 4.6))
        d += both(gleam('M-99-61L-88-48'))
    if f:
        d += both(p('M-26-50Q-94-66-101-9L-87 37-54 26Z', second, 4.6))
        d += both(at(fur(0, 0, .52) if santa else p('M-26-12H22L19 12H-26Z', edge), -76, 25, -16))
        d += p('M-55 22L-72 72-20 92 0 59 18 92 72 72 55 22Z', second, 4.5)
    else:
        d += both(p('M-33-51Q-95-66-99 7L-56 24Z', base, 4.6))
        d += both(fur(-78, 8, .57, 18) if santa else p('M-96-9L-55 6-62 25-101 12Z', edge))
    d += p('M-30-64L-70-45-55 29-63 68Q0 91 63 68L55 29 70-45 30-64 0-30Z', base, 4.5)
    d += both(shadow('M-65-39L-48-20-39 53-58 66-53 24Z'))
    d += both(gleam('M-54-38L-45-5', 3.5))
    if santa:
        d += p('M-11-39H11V67H-11Z', 'snow')
        d += both(fur(-27, -51, .87, 31))
        d += fur(0, 66, 1.56)
        d += gem(1, -15, 6, 'coal') + gem(1, 6, 6, 'coal')
        if f:
            d += both(p('M-33-77Q-74-100-91-50L-48-29Z', 'red'))
            d += both(fur(-35, -53, 1, 41)) + holly(29, -49, .59, 27)
    elif soldier:
        d += both(p('M-37-57L-88-58-104-24-57-19Z', 'gold'))
        d += both(p('M-42-57L-89-59-100-39-56-36Z', second))
        d += both(p('M-40-74L-30-40 0-22 0-51Z', 'ink'))
        d += both(gleam('M-85-52L-61-51'))
        if f:
            d += both(sparkle(-76, -42, .54))
            d += p('M-35-39H35L29 22H-29Z', 'ink')
        for y in (-19, 0, 18):
            d += at(line('M-31 0Q0 8 31 0', INK, 8) + line('M-31 0Q0 8 31 0', '#ffd057', 4)
                    + both(gem(-32, 0, 6.7)), 0, y)
    elif k == 'poinsettia':
        d += both(p('M-4-19Q-32-83-77-65Q-72-16-4-19Z', 'green'))
        d += both(p('M-1 31Q-52 36-68-18Q-28-23-1 31Z', 'mint'))
        if f:
            d += both(poinsettia(-68, -36, .82))
            d += poinsettia(0, -2, .87)
        else:
            d += poinsettia(0, -13, 1.21)
    else:
        d += both(p('M-39-67L-53-39-37 67-13 73-15-18 0-5 0-36Z', edge))
        d += both(gleam('M-46-34L-40 32'))
        d += ribbon(0, -36, 1.04, c='ruby')
        if f:
            d += both(p('M-47-70L-94-53-86-12-48-27Z', 'violet'))
            d += both(sparkle(-69, -40, .54))
        d += bell(0, 7, .74, 12)
    if k != 'choir' or f:
        d += p('M-58 23Q0 33 58 23L62 47Q0 59-62 47Z', 'hide' if f else 'coal', 4)
        d += p('M-23 22H23V54H-23Z', 'gold') + p('M-11 32H11V44H-11Z', 'coal', 2)
        d += gleam('M-16 27H-6')
    if f:
        d += crossbelt('M-59-59Q-39 2 36 36', 13) + pouch(46, 39, -12, 1.15)
    return at(d, turn=6 if f else -5)


# Boots
def stocking(k, f):
    hue, cuff, sole = {
        'reindeer': ('leather', 'red', 'coal'),
        'sleigh': ('ruby', 'red', 'gold'),
        'carousel': ('snow', 'pink', 'plum'),
        'bells': ('green', 'pine', 'red'),
    }[k]
    if f:
        d = p('M-65 24Q-88 30-75 58L-47 61-40 54-19 61 10 53 19 58 42 53 39 22Z', 'coal', 5)
        d += p('M-39-53L-35-7Q-75-1-78 35L-52 47 39 33 32-56Z', hue, 5)
        d += p('M-76 33Q-76 14-51 5L-35 41-53 46Z', 'gold' if k != 'reindeer' else 'copper')
        d += p('M-50-86L46-91 38-50-36-42Z', cuff, 5)
        d += line('M-38-68L36-72', '#fff4cb', 5)
        d += p('M-36-33L36-16 36 1-37-15Z', 'hide')
        d += gem(22, -10, 8)
    else:
        d = p('M-64 28Q-87 55-44 60L5 49 9 55 38 48 35 25Z', sole, 4.5)
        d += p('M-37-57L-23-1C-73 1-98 56-42 47L37 33 32-56Z', hue, 4.8)
        d += p('M-53-74Q-7-91 46-76L34-39Q-3-27-39-40Z', cuff, 4.6)
        d += oval(-4, -75, 47, 11, 'coal')
        d += gleam('M-38-64L-19-60')
    d += gleam('M-62 25Q-57 17-46 14', 5)
    if k == 'reindeer':
        horns = line('M-6-40L-23-68-11-85M-20-67L-41-76', INK, 14)
        horns += line('M-6-40L-23-68-11-85M-20-67L-41-76', '#ffbb52', 7)
        d += both(at(horns, y=-9 if f else 0))
        d += both(p('M0-32Q-41-60-57-39Q-36-12 0-32Z', 'leather'))
        d += oval(0, -24, 34, 27, 'sand') + both(oval(-13, -26, 4, 6, 'coal', 0))
        d += gem(0, -11, 12, 'red')
        if f:
            d += fur(-1, -56, 1.02)
    elif k == 'sleigh':
        rail = 'M-105 25Q-119 37-100 61Q-85 79-50 73L54 60M-52 69L-40 48M27 47L34 62'
        d += line(rail, INK, 14) + line(rail, '#ffc545', 7)
        d += gem(-101, 26, 9) + fur(0, -49, 1.02)
        d += sparkle(-4, -10, .75)
        if f:
            d += p('M31-24Q48-64 71-52L55-30 69-34 46-5 32-1Z', 'gold')
    elif k == 'carousel':
        d += p('M-51-35Q-50-66-17-49L4-74 12-50Q46-33 32-3L48 14 10 2-20-29Z', 'violet')
        d += p('M-1-23Q29-26 40 1L18 36 2 19-26-7Z', 'pink')
        d += p('M-18-52L-22-74-40-56Q-57-57-58-36L-79-13Q-74 7-55 3L-36-8-22 6 5-7Q17-43-18-52Z', 'cream')
        d += gem(-40, -32, 7, 'coal') + line('M-64-22L-47-10-19-25', '#d92668', 6)
        d += sparkle(4, -13, .59)
        if f:
            d += ribbon(9, -53, .66, 21)
    else:
        d += p('M-67 29Q-89 36-82-4Q-111 32-81 50L-45 46Z', hue)
        d += gem(-86, -4, 12)
        d += fur(0, -47, .96) if f else p('M-40-60L-29-28-16-44 0-21 15-44 34-31 38-59Z', 'red')
        d += bell(-13, -15, .98, 13) + bell(21, -11, .72, -22)
        if f:
            d += holly(0, -47, .78)
    return d


def boots(k, f):
    b = stocking(k, f)
    return at(b, 49, -19, 7, .91, f) + at(b, -38 if f else -26, 15, -6)

# Legwear
def pants(k, f):
    c, trim = {
        'elf': ('jade', 'red'), 'holly': ('ruby', 'green'),
        'pudding': ('leather', 'cream'), 'evergreen': ('pine', 'gold')
    }[k]
    d = p('M-58-68L-75-21-83 85-18 92 0 5 18 92 83 85 75-21 58-68Z' if f else
          'M-62-58Q-96-23-74 17L-66 88-18 88 0 16 18 88 66 88 74 17Q96-23 62-58Z', c, 5)
    d += both(shadow('M-10-5L0 11-16 78-26 83Z'))
    for side in (-1, 1):
        a = p('M-70 69L-23 71-17 91-74 90Z', trim)
        if k == 'elf':
            a = p('M-70-12H-13L-19 87H-72Z', 'snow')
            for y in (8, 35, 62):
                a += at(p('M-69-11L-17-3-19 12-70 3Z', trim, 2.2), y=y)
            a += p('M0-50L-66-62-91-2-68-14-52 13-33-8-21 6 0-11Z', c)
            a += gem(-51, 12, 8)
            if f:
                a += p('M-84 17L-40 14-23 42-53 54-77 48Z', 'pine') + sparkle(-54, 32, .54)
        elif k == 'holly':
            a += p('M-65-44L-29-53-23-15-43 63-67 49Z', 'flame')
            a += p('M-85-22Q-49-46-18-16L-27 18-58 43-78 17Z', 'pine' if f else 'jade')
            a += holly(-51, 9, 1, -16 if f else 16)
            if f:
                a += fur(-49, 69, .76)
        elif k == 'pudding':
            a = p('M-68 51L-23 42-9 95-84 100Z', 'cream', 4.3)
            a += p('M-81 85L-15 81-9 98-88 104Z', 'red')
            a += p('M-6-26Q9 47-23 48Q-91 68-88 11Q-88-25-55-46Z', 'hide' if f else 'leather', 4.6)
            a += p('M-90 0Q-87-47-51-46Q-9-49-6 1Q-21 16-31 3Q-43 34-56 2Q-78 15-90 0Z', 'snow')
            for x, y in [(-71, 23), (-40, 34), (-26, 18)]:
                a += gem(x, y, 5, 'coal')
            a += holly(-43, -20, .72)
            if f:
                a += ribbon(-41, 55, .73, -7)
        else:
            for y, scale in [(34, 1.14), (5, .98), (-22, .8)]:
                a += at(p('M0-38L-57 25-22 22-4 38 16 20 36 29Z', 'jade' if y != 5 else 'pine')
                        + gleam('M-28 8L-6-20') + gem(-13, 14, 6, 'red') + gem(11, 8, 6), -45, y, size=scale)
            a += sparkle(-45, -38, .64)
            if f:
                a += fur(-43, 58, .76)
        d += at(a, flip=side > 0)
    d += p('M-68-79Q0-70 68-79L70-44Q0-32-70-44Z', 'hide' if f else 'coal', 4.5)
    d += p('M-20-77H20V-39H-20Z', 'gold') + p('M-10-66H10V-49H-10Z', c, 2)
    d += gleam('M-14-72H4')
    if f:
        d += pouch(-68, -49, 9, 1.3) + pouch(67, -47, -5, 1.3)
    return at(d, turn=-6 if f else 7)


def mitt(k, f):
    main, accent = {
        'snowman': ('snow', 'red'), 'bauble': ('pine', 'red'),
        'cracker': ('plum', 'pink'), 'polar': ('ice', 'sky'),
    }[k]
    d = p('M-50 23L-80 4Q-98-13-86-27Q-68-40-46-20Z', main, 4.7)
    d += gleam('M-82-14Q-79-23-69-21')
    if f:
        for x, y in [(-36, -38), (-10, -52), (16, -47), (40, -30)]:
            d += at(p('M-15 47V-12C-16-41 16-41 16-12V50Z', main, 4) + gleam('M-7-17V-7'), x, y)
        d += p('M-51-40Q0-63 54-38L50 55H-44Z' if k == 'snowman' else
               'M-56-12Q0-42 57-10L50 55H-44Z', main)
        d += p('M-55 34H54L69 90H-68Z', accent, 4.5)
        d += p('M-57 61H56L60 82H-63Z', 'hide') + gem(37, 72, 8)
    else:
        d += p('M-53 60V-23C-52-105 55-105 56-24V60Z', main, 5)
        d += gleam('M-41-21Q-40-46-24-53', 5)
        d += p('M-57 43H61L57 83H-56Z', accent, 4.8)
        d += gleam('M-45 56H37')
    if k == 'snowman':
        d += both(oval(-20, -21, 6, 8, 'coal', 0))
        d += p('M-7-7Q-4-17 8-10L38 3 3 5Q-9 5-7-7Z', 'orange', 2.9)
        for x, y in [(-25, 7), (-14, 16), (0, 20), (14, 16), (25, 9)]:
            d += oval(x, y, 3.5, 3.5, INK, 0)
        if f:
            d += p('M-47-51L-26-93 20-94 32-52Z', 'coal') + fur(-4, -52, 1.12) + holly(16, -57, .63)
        d += p('M-62 52L-93 98-51 92-32 53Z', 'red')
        d += fur(0, 54, 1.4) if f else p('M-63 32Q0 42 63 32L59 59Q0 68-63 57Z', 'red')
    elif k == 'bauble':
        d += p('M-13-62H13V-32H-13Z', 'gold')
        d += oval(0, -4, 45, 45, 'sky' if f else 'red', 4)
        d += p('M-45-14Q0 0 45-14V4Q0 17-45 4Z', 'gold')
        d += gleam('M-32-22Q-28-34-13-37', 5)
        d += snow(1, -4, .48) if f else sparkle(0, -3, .78)
        d += ribbon(0, -55, 1 if f else .75, 6, 'ruby' if f else 'jade')
        if f:
            d += both(bell(-50, 35, .64))
        else:
            d += both(p('M-54 44L-81 86-34 101 0 86 0 71-42 69Z', 'gold'))
    elif k == 'cracker':
        a = both(p('M-31 0L-70-29-66 0-77 26Z', 'gold')) + p('M-40-22H40V22H-40Z', 'red' if f else 'pink')
        a += both(p('M-37-22H-27V22H-37Z', 'ice')) + sparkle(0, 0, .65)
        d += at(a, 0, -2, -33 if f else 24)
        d += at(a, 4, 34, 30, .76) if f else fur(1, 62, 1.35)
    else:
        d += both(oval(-37, -45, 20, 21, 'snow')) + both(oval(-37, -45, 12, 11, 'pink'))
        d += oval(0, -6, 47, 46, 'snow', 4)
        d += both(oval(-19, -14, 5, 7, 'coal', 0))
        d += oval(0, 8, 22, 16, 'cream', 2) + oval(0, 3, 10, 6, 'coal')
        d += both(line('M0 7Q-3 15-10 13', INK, 2))
        d += fur(0, 48, 1.43)
        if f:
            d += ribbon(-23, 50, .83)
            d += both(p('M-49-53Q-63-88-36-100L-29-62Z', 'ice'))
    return at(d, turn=23 if f else -23, flip=f)

# Mantles
def tailcoat(f):
    # Rounded shoulders with long sweeping tails. The field coat opens into a
    # shorter swallowtail and flares into horizontal flippers at the shoulders.
    if f:
        d = p('M-50-46Q-65-26-55 20L-90 82-31 92 0 43 31 92 90 82 55 20Q65-26 50-46Z', 'ink', 5)
        d += both(p('M-57 36L-75 74-37 82-17 49Z', 'slate'))
        d += both(p('M-38-49Q-101-53-122-2Q-133 34-55 4Z', 'coal', 5))
        d += both(gleam('M-73-34Q-98-27-108-9', 4))
        d += both(sparkle(-83, -10, .49))
    else:
        d = p('M-49-37Q-65 3-56 41L-46 115Q-10 84 0 48Q10 84 46 115L56 41Q65 3 49-37Z', 'ink', 5)
        d += both(gleam('M-46 56L-40 94', 3.3))
        d += both(p('M-39-44Q-92-40-91 36Q-84 84-52 17L-37-21Z', 'coal', 5))
        d += both(gleam('M-66-20Q-82-7-81 26', 4.5))
    d += p('M-46-33Q-48 22 0 52Q48 22 46-33Z', 'snow', 4.2)
    d += both(p('M-57-39L-65-12-47-8-55 0-15 35-32-32Z', 'blue' if f else 'slate'))
    d += gem(0, 14, 5, 'coal') + gem(0, 30, 5, 'coal')
    d += p('M-52-35Q-55-96 0-96Q55-96 52-35L0-12Z', 'coal', 4.5)
    d += both(oval(-19, -51, 22, 25, 'snow', 0)) + both(gem(-16, -52, 7, 'coal'))
    d += p('M-13-39L0-47 13-39 0-27Z', 'gold')
    d += ribbon(0, -15, .91, c='red' if f else 'jade')
    if f:
        d += both(pouch(-50, 51, 13, .9))
        d += p('M-53-69Q-54-101 0-107Q54-101 53-69Z', 'red')
        d += fur(0, -79, 1.21) + gem(0, -112, 13, 'snow')
    return at(d, turn=-7 if f else 8)


def mantle(k, f):
    if k == 'penguin':
        return tailcoat(f)
    cloth = {'peppermint': 'red', 'robin': 'leather', 'star': 'night'}[k]
    d = p('M-33-64Q-87-46-105 45L-70 37-56 91 0 55 56 91 70 37 105 45Q84-51 33-64Z' if f else
          'M-39-61Q-75-48-77-11Q-83 20-103 40Q-81 56-58 55Q-43 80-24 67L0 94 24 67Q43 80 58 55Q81 56 103 40Q81 16 77-11Q75-48 39-61Z', cloth, 5)
    d += both(shadow('M-59-19Q-72 13-89 40L-67 39-51 64Z'))
    d += both(gleam('M-64-18L-78 23'))
    if k == 'peppermint':
        d += both(p('M-37-48Q-30 18-92 44L-57 50Q-24 24-19-48Z', 'snow'))
        d += p('M-12-44L-21 45 0 65 21 45 12-44Z', 'snow')
        if f:
            d += both(p('M-47-60Q-91-73-98-37Q-75-45-42-11Z', 'gold'))
    elif k == 'star':
        if f:
            d += both(p('M-21-41L-79-21-95 39-51 23-37 63-15 29Z', 'plum'))
        else:
            d += both(p('M-38-60L-106-66-85-31-94-14-45-34Z', 'gold', 4.3))
            d += both(gleam('M-90-58L-77-42'))
        d += both(line('M-40-32Q-44 22-63 38', '#ffbf4b', 6))
        d += both(sparkle(-59, 23, .53, angle=-17))
        d += sparkle(0, 14, 1.26 if f else 1.5)
        d += both(star(-32, -13, .8))
    else:
        wing = p('M-34-47Q-88-54-107 23L-89 17-95 38Q-45 42-34-47Z' if f else
                 'M-27-44Q-66-49-77 15L-48 54Q-20 26-27-44Z', 'hide')
        wing += gleam('M-78-21L-92 3' if f else 'M-55-22L-64 0')
        d += both(wing)
        d += p('M0-26Q-47-45-42 20Q-36 53 0 69Q36 53 42 20Q47-45 0-26Z', 'flame')
        if f:
            d += both(sparkle(-79, 8, .45))
        d += both(gleam('M-29 17Q-25 35-14 42'))
    d += p('M-56-61L-41-86Q0-74 41-86L56-61 0-21Z', cloth, 4.7)
    d += oval(0, -63, 38, 13, 'coal')
    if k == 'robin':
        d += p('M-56-34Q-62-90 0-90Q62-90 56-34L0-21Z', cloth, 4.5)
        d += both(oval(-22, -49, 19, 20, 'snow', 0))
        d += both(gem(-17, -50, 6, 'coal'))
        d += p('M-12-41L0-47 12-41 0-28Z', 'gold')
        d += p('M-59-35Q0-12 59-35L51-13Q0 5-51-13Z', 'green' if f else 'red')
        d += holly(-32, -14, .7, -20)
        if f:
            d += p('M-53-67Q-18-135 61-93L78-57 34-76Z', 'red')
            d += fur(-5, -78, 1.14, -7) + gem(76, -62, 15, 'snow')
    elif k == 'peppermint':
        d += both(fur(-32, -46, .9, 27))
        d += oval(0, -26, 32, 32, 'snow', 4.6)
        wedge = p('M0 0Q-3-19 0-30L11-28Q-2-15 0 0Z', 'red', 0)
        d += ''.join(at(wedge, 0, -26, a) for a in range(0, 360, 45))
        if f:
            d += holly(0, -50, .8) + both(bell(-64, 47, .82))
    else:
        d += both(p('M-47-76Q-22-43 0-54L0-31Q-41-17-66-47Z', 'gold'))
        d += ribbon(0, -40, .85, c='violet')
        if f:
            d += both(bell(-51, 79, .77))
    return at(d, turn=7 if f else -8)


# Festive shields
def guard(k, f):
    d = ''
    if k == 'gingerbread':
        if f:
            d += p('M-92-40L0-105 92-40 78 49 0 100-78 49Z', 'copper', 5)
            d += p('M-78-34L0-89 78-34 66 40 0 83-66 40Z', 'ruby', 4)
            d += p('M-98-41L0-111 98-41 86-24 0-84-86-24Z', 'snow', 4.6)
            d += both(line('M-71-56L-61-43M-47-74L-37-61M-23-90L-13-78', 'red', 8))
            d += both(gem(-81, -6, 8, 'mint') + gem(-73, 41, 7, 'gold'))
            d += sparkle(0, 81, .52)
        else:
            d += p('M0-105Q35-80 94-78L88-2Q84 64 0 108Q-84 64-88-2L-94-78Q-35-80 0-105Z', 'gold', 5)
            d += p('M0-86Q32-66 76-63L71-3Q66 54 0 87Q-66 54-71-3L-76-63Q-32-66 0-86Z', 'pine', 4)
            d += both(gem(-76, -61, 8, 'red') + gem(-79, -8, 6, 'copper') + gem(-53, 54, 6, 'copper'))
            d += both(gleam('M-86-47L-84-25M-40 68L-24 80', 3))
            d += gem(0, -90, 7, 'red') + gem(0, 92, 7, 'red')
        a = 'M-28-29C-82-99 82-99 28-29C102-49 105 13 42 11L58 43C79 94 20 93 0 55C-20 93-79 94-58 43L-42 11C-105 13-102-49-28-29Z'
        man = p(a, 'sand', 5) + at(p(a, 'leather', 2.5, '#fffbe1'), size=.89)
        man += both(gleam('M-56-27L-64-19-57-15-65-6-59 0', 4))
        man += both(gleam('M-53 42L-44 48-40 44-27 56', 4))
        man += both(gem(-15, -51, 5, 'coal')) + line('M-11-39Q0-29 11-39', '#fffef7', 3.3)
        man += ribbon(0, -16, .7, c='jade' if f else 'red') + gem(0, 9, 8, 'red') + gem(0, 31, 8, 'green')
        d += at(man, 0, -7 if f else -11, size=.79 if f else .76)
    elif k == 'snowflake':
        if f:
            d += p('M0-93L85-61 76 44 0 103-76 44-85-61Z', 'gold', 5)
            d += p('M0-84L73-54 64 40 0 90-64 40-73-54Z', 'night', 4)
            d += both(gem(-55, -39, 7, 'mint'))
        else:
            d += oval(0, 0, 70, 70, 'ice', 5) + oval(0, 0, 58, 58, 'blue')
        d += snow(0, 0, 1.63 if f else 1.93, 30 if f else 0, 'mint' if f else 'ice')
        d += star(-8, -9, 1.1)
    elif k == 'post':
        if f:
            d += p('M-91-45L0-90 91-45 85 39 0 100-85 39Z', 'gold', 5)
            d += p('M-83-41L0-77 83-41 76 33 0 90-76 33Z', 'pine')
        d += p('M-62-51Q-59-89 0-89Q59-89 62-51L64 71H-64Z', 'jade' if f else 'red', 5)
        d += p('M-74 60H74L79 85H-79Z', 'coal', 4.5)
        d += p('M-75-47Q-74-93 0-97Q66-93 75-51Q63-28 50-42Q35-9 24-44Q14-52 3-45Q-17-31-29-46Q-69-29-75-47Z', 'snow', 4)
        d += p('M-48-30H48V-7H-48Z', 'gold') + line('M-39-19H39', INK, 8)
        d += at(p('M-36-22H36V22H-36Z', 'cream') + p('M-36-21L0 7 36-21Z', 'snow')
                + gem(0, 4, 8, 'red'), 0, 28, -8)
        d += holly(-11, -60, .91)
        if f:
            d += both(bell(-69, 36, .87, -12))
    else:
        if f:
            d += both(p('M-45-5L-91-75-85-43-111-53-96-7-110-6-84 39-35 44Z', 'gold'))
        # The glass takes the place of the boss on a riveted, circular buckler.
        d += oval(0, -14, 96, 96, 'gold' if f else 'ice', 5)
        d += oval(0, -14, 86, 86, 'pine' if f else 'ruby', 3.6)
        d += oval(0, -14, 73, 73, 'mint' if f else 'gold', 3.5)
        d += oval(0, -14, 66, 66, 'night' if f else 'blue', 3.4)
        for angle in range(0, 360, 45):
            d += at(gem(0, -80, 7, 'ice' if f else 'gold'), 0, -14, angle)
        d += gleam('M-86-43Q-79-66-57-85M-48-91L-35-97', 4)
        for x, y in [(-47, -31), (-19, -63), (28, -44), (51, -9), (-35, -6)]:
            d += star(x, y, .55)
        if f:
            d += oval(0, 17, 28, 26, 'snow') + oval(0, -22, 21, 21, 'snow')
            d += both(oval(-8, -25, 3, 4, INK, 0)) + p('M-3-20L18-16-3-11Z', 'orange', 2)
            d += line('M-19-4Q-2 1 22-4', '#ff3535', 9)
            d += gem(0, 12, 5, 'coal') + gem(0, 26, 5, 'coal')
        else:
            d += p('M-6 36H6V12H-6Z', 'leather')
            d += p('M0-46L-32-6-16-9-45 26 0 20 44 26 16-10 28-7Z', 'jade')
            d += sparkle(0, -44, .54) + gem(-10, 6, 6, 'red') + gem(13, 8, 6)
        d += p('M-50 27Q-26 18-5 29Q22 16 50 27Q30 50 0 51Q-30 50-50 27Z', 'snow')
        d += holly(0, 47, .67) if f else sparkle(0, 48, .61)
        d += gleam('M-55-39Q-47-55-35-60', 6)
    return at(d, turn=7 if f else -6)


DESIGNS = {
    'body': (jacket, ('santa', 'nutcracker', 'poinsettia', 'choir')),
    'feet': (boots, ('reindeer', 'sleigh', 'carousel', 'bells')),
    'legs': (pants, ('elf', 'holly', 'pudding', 'evergreen')),
    'hands': (mitt, ('snowman', 'bauble', 'cracker', 'polar')),
    'cape': (mantle, ('peppermint', 'robin', 'penguin', 'star')),
    'shield': (guard, ('gingerbread', 'snowflake', 'post', 'globe')),
}


if __name__ == '__main__':
    for slot, (draw, motifs) in DESIGNS.items():
        for motif in motifs:
            name = f'christmas_{motif}_{slot}'
            for field, item in [(False, name), (True, f'fieldwork_{name}_kit')]:
                sticker(draw(motif, field)).save(OUT / f'item-{item}.webp', lossless=True, method=6)
