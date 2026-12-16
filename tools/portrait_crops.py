# Measure each creature picture's painted area and write a portrait framing table.
import sys, os, json, math
from PIL import Image
root = sys.argv[1]
out = {}
fits = {'species': {}, 'bosses': {}, 'fallback': {}}

# World scale comes from rank. Correct only the visible ink within a rank,
# at the same 34-high / 64-wide fit used for stickers and animation rigs.
# Measure the resting body once, never a changing pose or a combat effect.
def record_fit(group, name, alpha, width, height, bw, bh, bottom):
    area = sum(i * count for i, count in enumerate(alpha.histogram())) / 255
    unit = min(34 / height, 64 / width)
    # The established painted set covers about 22 x 22 opaque pixels.
    # Bound the change for slim animals, extended wings and broad bodies.
    scale = min(1.25, 35 / (bh * unit), 63 / (bw * unit),
                max(.82, 22 / (unit * math.sqrt(area))))
    if abs(1 - scale) < .04:
        scale = 1
    # Reserve half a pixel for the drawn outline at the contact point.
    drop = max(0, (height - bottom) * unit * scale - .5)
    if drop < .8:
        drop = 0
    if scale != 1 or drop:
        fits[group][name] = [round(scale, 3), round(drop, 2)]
HEAD_RIGHT = {'wild_arowana'}   # long, low pictures with the head on the right
# These face frames were measured on 320px exports. Keep them proportional
# so the round portrait frames the same pose at any source resolution.
FACE_FRAMES = {
    'bosses/eternal_wyrm': (212 / 320, 117 / 320, 185 / 320, 185 / 320),
    'bosses/biawak_besar': (239 / 320, 218 / 320, 155 / 320, 155 / 320),
}
for sub in ('species', 'bosses'):
    d = os.path.join(root, 'assets/creatures', sub)
    for f in sorted(os.listdir(d)):
        if not f.endswith('.webp'): continue
        im = Image.open(os.path.join(d, f)).convert('RGBA'); W, H = im.size
        a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0)
        x0, y0, x1, y1 = a.getbbox()
        bw, bh = x1 - x0, y1 - y0
        record_fit(sub, f[:-5], im.getchannel('A'), W, H, bw, bh, y1)
        # A square that frames the creature: a little tighter than the whole sticker,
        # so the circle is filled; tall creatures are framed from the top (the head),
        # wide or round ones from the middle.
        side = max(bw, bh) * 0.82
        cx = (x0 + x1) / 2
        if f[:-5] in HEAD_RIGHT:
            # A long, low creature would be a thin line if all of it were
            # fitted in: frame its head end instead. Named by hand, as a wide
            # shape can also be a bat with its wings out (head in the middle).
            side = max(bh * 1.5, bw * 0.55)
            cx = x1 - side / 2 + side * 0.04
        cy = y0 + side / 2 - side * 0.04 if bh >= bw * 1.1 else (y0 + y1) / 2 - bh * 0.06
        key = f'{sub}/{f[:-5]}'
        frame = FACE_FRAMES.get(key, (cx / W, cy / H, side / W, side / H))
        out[key] = [round(v, 3) for v in frame]
for f in ('crab', 'fowl', 'serpent', 'spider'):
    alpha = Image.open(os.path.join(root, 'assets/creatures', f + '.png')).convert('RGBA').getchannel('A')
    x0, y0, x1, y1 = alpha.point(lambda v: 255 if v > 40 else 0).getbbox()
    record_fit('fallback', f, alpha, *alpha.size, x1 - x0, y1 - y0, y1)
lines = ',\n'.join(f"  '{k}': {json.dumps(v)}" for k, v in out.items())
print(f"""// Portrait framing for the creature pictures, measured from each picture's
// painted area (made by tools/portrait_crops.py; re-run it when art changes).
// Each entry: [centre x, centre y, square width, square height], all as
// fractions of the picture, so a round portrait shows the creature rather than
// a guessed corner of its canvas.
export const PORTRAIT_CROPS = {{
{lines},
}};""")
print('\n// [scale about the feet, transparent space below the feet in world pixels].')
print('export const CREATURE_FITS = {')
for group, rows in fits.items():
    print(f'  {group}: {{')
    for key, fit in rows.items():
        print(f"    '{key}': {json.dumps(fit)},")
    print('  },')
print('};')
