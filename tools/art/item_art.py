"""Build inventory icons directly from the illustrators' vector drawings."""
from io import BytesIO

import cairosvg
from PIL import Image


def item_icon(svg):
    # Keep the navy ink edge, including holes inside jewellery and lettering.
    # The four-pixel gutter leaves highlights intact in a 32 px bag slot.
    data = cairosvg.svg2png(bytestring=svg.encode(), output_width=1120, output_height=1120)
    art = Image.open(BytesIO(data)).convert('RGBA')
    art = art.crop(art.getbbox())
    art.thumbnail((152, 152), Image.Resampling.LANCZOS)
    tile = Image.new('RGBA', (160, 160))
    tile.paste(art, ((160 - art.width) // 2, (160 - art.height) // 2))
    return tile
