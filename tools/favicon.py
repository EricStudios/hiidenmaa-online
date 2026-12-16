#!/usr/bin/env python3
# Selaimen välilehden ja pikakuvakkeen kuvake (favicon): ympyrä täyttää koko kuvan, iso riimu-H, maapallo oikeassa alakulmassa.
# Piirretään 8x ylinäytteistettynä ja pienennetään -> terävä kaikissa koissa. Ajo: python3 tools/favicon.py
from PIL import Image, ImageDraw, ImageFilter
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'icons')
RING = (122, 195, 184)      # sama petrooli kuin sovelluskuvakkeessa
RUNE = (168, 214, 207)
BG_IN, BG_OUT = (24, 40, 37), (7, 11, 10)

def draw(size, globe=True):
    S = size * 8
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    # tausta: säteittäinen liukuma, rajattu ympyräksi
    bg = Image.new('RGBA', (S, S))
    px = bg.load(); c = S / 2
    for y in range(0, S, 4):
        for x in range(0, S, 4):
            t = min(1, math.hypot(x - c, y - c) / c)
            col = tuple(int(BG_IN[i] + (BG_OUT[i] - BG_IN[i]) * t) for i in range(3)) + (255,)
            for yy in range(y, min(S, y + 4)):
                for xx in range(x, min(S, x + 4)):
                    px[xx, yy] = col
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255)
    im.paste(bg, (0, 0), mask)
    d = ImageDraw.Draw(im)
    # rengas reunalla (paksumpi pienissä koissa, jotta näkyy)
    rw = S * (0.085 if size <= 32 else 0.07)
    d.ellipse((rw / 2, rw / 2, S - rw / 2, S - rw / 2), outline=RING, width=int(rw))
    # riimu H (Haglaz): kaksi pystyviivaa ja vino poikkiviiva
    sw = S * (0.15 if size <= 16 else 0.125 if size <= 32 else 0.11)
    xl, xr = S * (0.335 if globe else 0.34), S * (0.645 if globe else 0.66)
    y0, y1 = S * 0.235, S * 0.765
    def bar(a, b):
        d.line([a, b], fill=RUNE, width=int(sw))
        for p in (a, b):
            d.ellipse((p[0] - sw / 2, p[1] - sw / 2, p[0] + sw / 2, p[1] + sw / 2), fill=RUNE)
    for x in (xl, xr):
        d.rectangle((x - sw / 2, y0, x + sw / 2, y1), fill=RUNE)
    bar((xl, S * 0.40), (xr, S * 0.60))
    if globe:
        gc, gr = S * 0.78, S * 0.205
        d.ellipse((gc - gr - S * .03, gc - gr - S * .03, gc + gr + S * .03, gc + gr + S * .03), fill=(7, 11, 10, 255))
        d.ellipse((gc - gr, gc - gr, gc + gr, gc + gr), fill=(16, 28, 26, 255), outline=RING, width=int(S * 0.04))
        W = (225, 238, 235)
        lw = int(S * (0.022 if size >= 96 else 0.028 if size >= 48 else 0.04))
        ir = gr * 0.66
        d.ellipse((gc - ir, gc - ir, gc + ir, gc + ir), outline=W, width=lw)
        d.ellipse((gc - ir * .42, gc - ir, gc + ir * .42, gc + ir), outline=W, width=lw)
        d.line([(gc - ir, gc), (gc + ir, gc)], fill=W, width=lw)
        if size >= 48:
            for k in (-.52, .52):
                w = ir * math.sqrt(1 - k * k) * .96
                d.line([(gc - w, gc + ir * k), (gc + w, gc + ir * k)], fill=W, width=lw)
    return im.resize((size, size), Image.LANCZOS)

if __name__ == '__main__':
    imgs = {s: draw(s, globe=s >= 32) for s in (16, 24, 32, 48, 64, 96, 128, 180, 192, 256)}
    for s in (16, 32, 48, 96, 192, 256):
        imgs[s].save(os.path.join(OUT, 'favicon-%d.png' % s), optimize=True)
    imgs[256].save(os.path.join(OUT, 'favicon.ico'), sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)],
                   append_images=[imgs[s] for s in (16, 24, 32, 48, 64, 128)])
    print('ok')
