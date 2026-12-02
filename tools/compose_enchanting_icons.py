#!/usr/bin/env python3
"""Place the second-circle marks on the painted Ember tablet and charm frames."""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SIZE = (160, 160)

# Pale face colours from docs/art-briefs/IC-61-glyphs-second-circle.md.
COLOURS = {
    'leech': '#ffd3da', 'precision': '#ffd6ef', 'sunder': '#f4e0cf',
    'gale': '#e2f1fa', 'venom': '#f0f5c0', 'echo': '#e8e2ff',
    'bulwark': '#dddaff', 'tide': '#cff7f0', 'swiftfoot': '#e6ffc8',
    'riposte': '#ffe6bf', 'quake': '#efe4c4',
}

# These points follow the Ember originals' sloping faces. The lower bars
# with their tier pips, the gems and the charms' rims and cords are outside.
TABLET_FACE = ((44, 109), (44, 78), (47, 64), (54, 53), (65, 44),
               (80, 40), (95, 43), (105, 50), (110, 61), (111, 76),
               (107, 112), (103, 117), (64, 116), (48, 113))
TABLET_FLAME = ((77, 43), (86, 43), (91, 50), (95, 59), (94, 66),
                (99, 68), (103, 76), (105, 88), (103, 100), (97, 108),
                (87, 113), (66, 113), (56, 108), (48, 100), (47, 88),
                (50, 76), (59, 67), (70, 61), (77, 54))
CHARM_FACE = ((49, 115), (41, 103), (40, 89), (46, 75), (56, 65),
              (68, 60), (91, 59), (104, 66), (114, 77), (119, 91),
              (117, 105), (107, 118), (94, 125), (77, 127), (64, 124))
CHARM_FLAME = ((75, 60), (84, 60), (90, 67), (93, 75), (92, 81),
               (99, 85), (101, 94), (101, 105), (97, 113), (91, 119),
               (66, 121), (57, 116), (51, 108), (51, 94), (56, 84),
               (67, 76), (75, 70))


def mask(points):
    image = Image.new('L', SIZE)
    ImageDraw.Draw(image).polygon(points, fill=255)
    return image


def clean_frame(source, charm):
    """Estimate the painted face under the flame from neighbouring pixels."""
    face = mask(CHARM_FACE if charm else TABLET_FACE)
    flame = mask(CHARM_FLAME if charm else TABLET_FLAME)
    pixels = np.array(source, dtype=float)
    red, green, blue = np.moveaxis(pixels[..., :3], -1, 0)
    visible = np.array(face, dtype=bool) & ~np.array(flame, dtype=bool)
    # Exclude the dark lip and the white glints from the smooth colour fit.
    sample = visible & (red > 235) & (green > 192) & (blue > 115) & (blue < 184)
    y, x = np.indices(SIZE)
    coordinates = np.stack([np.ones(SIZE), x - 80, y - 80], axis=-1)
    plane, *_ = np.linalg.lstsq(coordinates[sample], pixels[sample, :3], rcond=None)
    fill = coordinates @ plane
    blend = np.array(flame.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.4))) / 255
    pixels[..., :3] += (fill - pixels[..., :3]) * blend[..., None]
    return pixels, face.filter(ImageFilter.GaussianBlur(1.3)), np.median(pixels[sample, :3], axis=0)


def colour_frame(clean, colour):
    pixels, face, reference = clean
    result = pixels.copy()
    # Keep the original shading and warm-white highlights while moving the
    # middle tone toward the mark's pale colour.
    target = np.array(ImageColor.getrgb(colour), dtype=float)
    delta = pixels[..., :3] - reference
    brightness = np.mean(pixels[..., :3], axis=-1)
    glint = np.clip((brightness - 218) / 31, 0, 1)
    tinted = target + delta * 0.72
    tinted += (pixels[..., :3] - tinted) * glint[..., None]
    result[..., :3] += (tinted - pixels[..., :3]) * (np.asarray(face)[..., None] / 255)
    return Image.fromarray(np.uint8(np.clip(np.rint(result), 0, 255)))


def read_mark(path):
    with Image.open(path) as source:
        mark = source.convert('RGBA')
        alpha = mark.getchannel('A')
        bounds = alpha.point(lambda value: 255 if value > 18 else 0).getbbox()
        if not bounds or alpha.getextrema()[0] != 0:
            raise ValueError(f'{path}: expected a visible mark on transparency')
        return mark.crop(bounds)


def place_mark(icon, mark, charm):
    centre_x, centre_y = (78, 92) if charm else (77, 80)
    # Leave enough air so the ink remains inside the inset at inventory size.
    copy = mark.copy()
    copy.thumbnail((43, 48) if charm else (46, 51), Image.Resampling.LANCZOS)
    icon.alpha_composite(copy, (centre_x - copy.width // 2, centre_y - copy.height // 2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('marks', type=Path, help='Folder of the eleven <kind>.png cutouts')
    parser.add_argument('output', type=Path, help='Folder for the ninety-nine item-*.webp files')
    args = parser.parse_args()
    marks = {kind: read_mark(args.marks / f'{kind}.png') for kind in COLOURS}
    keys = [f'glyph_{tier}' for tier in range(1, 7)]
    keys += [f'charm_{grade}' for grade in ('lesser', 'greater', 'grand')]
    args.output.mkdir(parents=True, exist_ok=True)
    for key in keys:
        charm = key.startswith('charm_')
        with Image.open(ROOT / 'assets' / 'icons' / f'item-ember_{key}.webp') as donor:
            clean = clean_frame(donor.convert('RGBA'), charm)
        for kind, colour in COLOURS.items():
            icon = colour_frame(clean, colour)
            place_mark(icon, marks[kind], charm)
            icon.save(args.output / f'item-{kind}_{key}.webp', lossless=True, method=6)


if __name__ == '__main__':
    main()
