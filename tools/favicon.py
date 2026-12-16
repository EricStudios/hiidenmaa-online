#!/usr/bin/env python3
# Selaimen välilehden ja pikakuvakkeen kuvake (favicon): ympyrä täyttää koko kuvan, iso riimu-H, maapallo oikeassa alakulmassa.
# Piirretään 8x ylinäytteistettynä ja pienennetään -> terävä kaikissa koissa. Ajo: python3 tools/favicon.py
from PIL import Image, ImageDraw, ImageFilter
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'icons')
# v4.52 käyttäjä: välilehden kuvake oranssi kuten yksinpelin kuvake (sovelluskuvake icon-*.png pysyy petroolina), maapallo valkoisena
RING = (238, 168, 76)
RUNE = (255, 214, 150)
BG_IN, BG_OUT = (34, 22, 12), (10, 8, 6)
BADGE = (30, 20, 11)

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
    sw = S * (0.14 if size <= 16 else 0.115 if size <= 32 else 0.095)
    # leveä riimu ja loiva poikkiviiva: ei näytä N-kirjaimelta; maapallon kanssa riimu vasemmalle ylös, jotta merkki ei peitä jalkaa
    xl, xr = (S * 0.265, S * 0.595) if globe else (S * 0.315, S * 0.685)
    y0, y1 = (S * 0.215, S * 0.665) if globe else (S * 0.26, S * 0.74)
    def bar(a, b):
        d.line([a, b], fill=RUNE, width=int(sw))
        for p in (a, b):
            d.ellipse((p[0] - sw / 2, p[1] - sw / 2, p[0] + sw / 2, p[1] + sw / 2), fill=RUNE)
    for x in (xl, xr):
        d.rectangle((x - sw / 2, y0, x + sw / 2, y1), fill=RUNE)
    ym, yh = (y0 + y1) / 2, (y1 - y0) * .13
    bar((xl, ym - yh), (xr, ym + yh))   # loiva poikkiviiva kuten sovelluskuvakkeessa
    if globe:
        gc, gr = S * 0.80, S * 0.175
        d.ellipse((gc - gr - S * .03, gc - gr - S * .03, gc + gr + S * .03, gc + gr + S * .03), fill=BG_OUT + (255,))
        d.ellipse((gc - gr, gc - gr, gc + gr, gc + gr), fill=BADGE + (255,), outline=RING, width=int(S * 0.035))
        W = (255, 255, 255)
        lw = int(S * (0.015 if size >= 96 else 0.019 if size >= 48 else 0.03))   # ohuemmat viivat: maapallo erottuu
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
