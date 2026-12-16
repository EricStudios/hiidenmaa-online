#!/usr/bin/env python3
# Selaimen välilehden ja pikakuvakkeen kuvake (favicon): ympyrä täyttää koko kuvan, iso riimu-H, maapallo oikeassa alakulmassa.
# Piirretään 8x ylinäytteistettynä ja pienennetään -> terävä kaikissa koissa. Ajo: python3 tools/favicon.py
from PIL import Image, ImageDraw, ImageFilter
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'icons')
# v4.52 käyttäjä: välilehden kuvake oranssi kuten yksinpelin kuvake (sovelluskuvake icon-*.png pysyy petroolina), maapallo valkoisena.
# 16.12. (2): hieman himmeämpi sävy, H aina ympyrän keskellä, maapallo valkoisena kiekkona tummin viivoin (erottuu pienenäkin).
RING = (214, 146, 62)
RUNE = (236, 192, 128)
BG_IN, BG_OUT = (32, 21, 11), (10, 8, 6)
GLOBE = (242, 240, 234)
GRIM = (150, 146, 140)                    # 32 px:n pallon kehä
GDISC = (24, 18, 12)                      # maapallon kiekko tumma, viivat valkoiset (GLOBE)

def draw(size, globe=True):
    K = 8
    S = size * K
    snap = lambda v: round(v * size) / size * S   # osuus → ylinäytekoordinaatti kokonaisiin kohdepikseleihin (terävät reunat)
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
    # rengas reunalla (vähintään 2 px pienissä koissa)
    rw = max(S * 0.07, 2 * K if size <= 32 else 0)
    d.ellipse((rw / 2, rw / 2, S - rw / 2, S - rw / 2), outline=RING, width=int(rw))
    # H keskellä: pystyviivat lähekkäin, lyhyt vaakaviiva keskellä; mitat kokonaisiin pikseleihin ja symmetrisesti
    swp = max(2 if size <= 32 else 0, round(size * (0.13 if size <= 16 else 0.10)))   # viivan paksuus kohdepikseleinä
    sw = swp * K
    half = max(swp + 1, round(size * (0.125 if globe else 0.135))) * K          # pystyviivojen keskikohtien etäisyys keskeltä
    xl, xr = S / 2 - half, S / 2 + half
    hh = round(size * (0.225 if globe else 0.245)) * K
    y0, y1 = S / 2 - hh, S / 2 + hh
    for x in (xl, xr):
        d.rectangle((x - sw / 2, y0, x + sw / 2 - 1, y1 - 1), fill=RUNE)
    d.rectangle((xl, S / 2 - sw / 2, xr, S / 2 + sw / 2 - 1), fill=RUNE)
    if globe:
        # maapallo merkkinä oikeassa alakulmassa renkaan päällä: tumma kiekko, valkoiset viivat ja reuna, ei oranssia ääriviivaa (päiväntasaaja, pituuspiiri, leveyspiirit isoissa)
        # merkki renkaan päällä kulmassa (neliön tyhjässä nurkassa), ei peitä H:ta
        gr = snap(0.15 if size >= 64 else 0.17)
        gc = S * (0.85 if size >= 64 else 0.83)
        bw = max(K, S * 0.025)
        wx = K if size < 64 else 0                              # pienissä sivureunat 1 px leveämmät (muuten näyttää litteältä)
        d.ellipse((gc - gr - bw - wx, gc - gr - bw, gc + gr + bw + wx, gc + gr + bw), fill=BG_OUT + (255,))
        d.ellipse((gc - gr - wx, gc - gr, gc + gr + wx, gc + gr), fill=GDISC + (255,))
        lw = K if size <= 64 else int(S * 0.012)               # 1 kohdepikseli pienissä
        ir = gr - lw * 0.6                                       # viivat lähes kiekon reunaan asti (erottuu paremmin)
        mk = .45 if size >= 48 else .6                          # pienessä leveämpi pituuspiiri: kaksi kaarta erottuu
        d.ellipse((gc - ir * mk - wx / 2, gc - ir, gc + ir * mk + wx / 2, gc + ir), outline=GLOBE, width=lw)
        # pallon reuna: isoissa valkoinen, 32 px:ssä vaaleanharmaa (valkoisena tukkoinen, ilman kehää outo)
        d.ellipse((gc - ir - wx, gc - ir, gc + ir + wx, gc + ir), outline=GLOBE if size >= 48 else GRIM, width=lw)
        d.line([(gc - ir - wx, gc), (gc + ir + wx, gc)], fill=GLOBE, width=lw)
        if size >= 96:   # leveyspiirit ja keskiviiva vain isoissa (pienessä tukkoinen)
            d.line([(gc, gc - ir), (gc, gc + ir)], fill=GLOBE, width=lw)
            for k in (-.5, .5):
                w = ir * math.sqrt(1 - k * k) * .95
                d.line([(gc - w, gc + ir * k), (gc + w, gc + ir * k)], fill=GLOBE, width=lw)
    return im.resize((size, size), Image.LANCZOS)

HCOL = (222, 150, 64, 255)                # välilehden pelkkä H (näkyy tummalla ja vaalealla välilehdellä)

def drawH(size):
    """Välilehden pienet koot (16, 24): pelkkä H ilman ympyrää, suoraan pikseleinä (terävä).
    Pystyviivat lähekkäin, poikkiviiva hieman vinossa portaana vasemmalta ylhäältä oikealle alas."""
    lw, gap, step, bh = (2, 4, 1, 2) if size <= 16 else (3, 6, 2, 3)
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x0 = (size - (2 * lw + gap)) // 2
    for x in (x0, x0 + lw + gap):
        d.rectangle((x, 1, x + lw - 1, size - 2), fill=HCOL)
    gx, m = x0 + lw, size // 2 - 1
    for i in range(gap):
        dy = round(step * i / (gap - 1)) - (step + 1) // 2
        d.rectangle((gx + i, m + dy, gx + i, m + dy + bh - 1), fill=HCOL)
    return im

if __name__ == '__main__':
    imgs = {s: (draw(s) if s >= 32 else drawH(s)) for s in (16, 24, 32, 48, 64, 96, 128, 180, 192, 256)}
    for s in (16, 32, 48, 96, 192, 256):
        imgs[s].save(os.path.join(OUT, 'favicon-%d.png' % s), optimize=True)
    imgs[256].save(os.path.join(OUT, 'favicon.ico'), sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)],
                   append_images=[imgs[s] for s in (16, 24, 32, 48, 64, 128)])
    print('ok')
