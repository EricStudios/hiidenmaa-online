#!/usr/bin/env python3
"""Naishahmon suuäänet (online 2.0, käyttäjä: "manipuloi naisen ääneksi"; v5 / 3.0: "robottimaisuus ja filtteri kuuluu liikaa").
Muuntaa käyttäjän omat, jo käsitellyt suuäänet naisen ääniksi – EI luo uusia ääniä. v5 (KORJAUKSET 306): Praatin "Change gender" toisti värähdysjaksoja, joten äänen
luonnollinen epätasaisuus (jitter, shimmer) puolittui = robotti. Nyt: 1) nauhanopeus × FORM siirtää korkeuden ja soinnin yhdessä ilman mitään jälkiä (ääni lyhenee ~12 %),
2) vain loput korkeudesta Rubber Bandin R3-moottorilla formantit säilyttäen, 3) alkuperäisen oma hengitys ja kohina palautetaan päälle ilman korkeuden muutosta,
4) yli 1,9-kertaiset nostot loivennetaan (ennen jopa 4×), 5) ei taajuuskorjaimen korostuksia eikä särötystä. Soinnittomat äänet (hengitys, syöminen): vain nauhanopeus.
Tulos: sounds/naishahmo/<ryhmä>/<nimi>.mp3 ja manifestin kenttä "fw" (audio.js plFemBuf).
Käyttö (aja aina process_sounds.py:n jälkeen):  apt install rubberband-cli  &&  pip install praat-parselmouth numpy scipy  &&  python3 tools/naisaani.py [--lista] [--mittaa]"""
import hashlib, json, os, re, subprocess, sys, tempfile
from fractions import Fraction
import numpy as np
import parselmouth as pm
from parselmouth.praat import call
from scipy.io import wavfile
from scipy.ndimage import median_filter
from scipy.signal import butter, istft, resample_poly, sosfilt, stft

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds')
SR = 44100
VER = '5b'
KEYS = [r'p/(kipu|moka|f_ihmettely)/', r'p/keho/(hengastys|haukkoo_henkea|hytina|mahakipu|pahoinvointi|kylla|lammin|levannyt)_\d', r'p/kaytto/(syominen|juominen)_\d']
# tavoitekorkeus (Hz), vaihteluväli ja formanttien siirto lajeittain; muut säännöllä goal()
GOAL = {'mmm': 300, 'vihainen': 330, 'kirous': 350, 'kylla': 330, 'levannyt': 300, 'hytina': 420, 'mahakipu': 430, 'pahoinvointi': 470,
        'kipu': 500, 'kipu_putoaminen': 560, 'kipu_nalka': 470, 'kipu_hukkuminen': 480, 'kipu_kova': 640, 'kuolema': 600, 'kuolema_hukkuminen': 470, 'wow': 480, 'lammin': 330}
CEIL = {'lammin': 350, 'mmm': 300, 'kylla': 300, 'levannyt': 300, 'vihainen': 350, 'kirous': 520}   # alkuperäisen korkein puheääni (oktaavivirheiden esto)
FORM = 1.15   # naisen ääniväylä on noin 15 % lyhyempi (myös nauhanopeus)
QUIET = 1.08  # soinnittomat: vain hieman kevyempi


def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)


def f0(x, top=900):
    v = pm.Sound(x, SR).to_pitch_ac(time_step=.01, pitch_floor=70, pitch_ceiling=top).selected_array['frequency']
    v = v[v > 0]
    return (float(np.median(v)) if len(v) > 3 else 0.0), len(v)


def hnr(x):
    """soinnin ja kohinan suhde (dB): iso = puhdas, pieni = käheä tai hengittävä"""
    v = call(pm.Sound(x, SR), 'To Harmonicity (cc)', .01, 75, .1, 1.0).values[0]
    v = v[v > -100]
    return float(np.mean(v)) if len(v) else -99.0


def measure(x):
    """luonnollinen epätasaisuus: jitter ja shimmer (%), HNR (dB). Robottimainen ääni = jitter ja shimmer pienenevät"""
    m, _ = f0(x)
    if not m:
        return 0, 0.0, 0.0, 0.0
    s = pm.Sound(x, SR)
    p = call(s, 'To PointProcess (periodic, cc)', 70, 900)
    return round(m), call(p, 'Get jitter (local)', 0, 0, .0001, .02, 1.3) * 100, call([s, p], 'Get shimmer (local)', 0, 0, .0001, .02, 1.3, 1.6) * 100, hnr(x)


def loud(x):
    n = int(SR * .05)
    e = np.array([np.mean(x[i:i + n] ** 2) for i in range(0, max(1, len(x) - n), n)])
    return float(np.sqrt(np.mean(np.sort(e)[-max(1, len(e) // 3):]))) + 1e-9


def tape(x, r):
    """nauhanopeus: korkeus, sointi ja kesto yhdessä – ei mitään käsittelyn jälkiä"""
    q = Fraction(1 / r).limit_denominator(200)
    return resample_poly(x, q.numerator, q.denominator)


def shift(x, r):
    """korkeus × r, formantit paikallaan, kesto sama (Rubber Band R3)"""
    if abs(r - 1) < .02:
        return x
    with tempfile.TemporaryDirectory() as d:
        pad = np.zeros(SR // 10)
        wavfile.write(d + '/a.wav', SR, np.concatenate([pad, x, pad]).astype(np.float32))
        subprocess.run(['rubberband', '-q', '-3', '-F', '-f', str(r), d + '/a.wav', d + '/b.wav'], check=True, capture_output=True)
        y = load(d + '/b.wav')
    y = y[len(pad):len(pad) + len(x)]
    return np.concatenate([y, np.zeros(len(x) - len(y))])


def breath(x):
    """alkuperäisen oma hengitys ja kohina: spektrin osat, jotka eivät ole soivia (mediaanisuodatus ajan ja taajuuden yli), yli 2,4 kHz (alempana kuuluisi alkuperäinen miesääni)"""
    if len(x) < 4096:
        return np.zeros(len(x))
    _, _, X = stft(x, SR, nperseg=1024, noverlap=768)
    A = np.abs(X)
    h, p = median_filter(A, (1, 13)), median_filter(A, (13, 1))
    _, n = istft(X * (p ** 2 / (h ** 2 + p ** 2 + 1e-12)), SR, nperseg=1024, noverlap=768)
    n = np.concatenate([n, np.zeros(max(0, len(x) - len(n)))])[:len(x)]
    return sosfilt(butter(3, 2400, 'highpass', fs=SR, output='sos'), n)


def convert(x, ev):
    top = CEIL.get(ev, 900)
    m, nv = f0(x, top)
    H = hnr(x)
    if m and (H < .8 or nv < 6):        # vain henkäys: löydetty "korkeus" on sattumaa
        m = 0
    if not m:
        y, t = tape(x, QUIET), 0
    else:
        t = GOAL.get(ev, 0) or m * 2
        if m > 400 and top > 800:       # jo valmiiksi korkea huuto: vain hieman ylös
            t = min(900, max(t, m * 1.2))
        r = t / m
        if r > 1.9:
            r = 1.9 + (r - 1.9) * .45
        r = max(r, FORM if m < 400 else 1.08)
        F = min(FORM, r)
        t = m * r
        s, n = tape(shift(x, r / F), F), tape(breath(x), F)
        n *= loud(s) / loud(tape(x, F))
        y, best, f1 = s, 1e9, f0(s)[0]
        for k in (0, .3, .5, .7, .9, 1.1, 1.3):   # hengitystä takaisin, kunnes käheys on kuin alkuperäisessä
            c = s + n * k
            if k and f0(c)[0] < .85 * f1:          # hengitys toi mukanaan matalamman äänen
                break
            d = abs(hnr(c) - H) + k * .3
            if d < best:
                y, best = c, d
    y = sosfilt(butter(1, max(90, .4 * t), 'highpass', fs=SR, output='sos'), y)   # vain rinnan jumina pois, loiva
    y *= loud(x) / loud(y)
    y *= min(1, 1.12 * np.sqrt(np.mean(x ** 2)) / (np.sqrt(np.mean(y ** 2)) + 1e-9), .97 / (np.max(np.abs(y)) + 1e-9))   # ei kovempi kuin alkuperäinen, ei särötystä
    k = int(SR * .006)
    y[:k] *= np.linspace(0, 1, k)
    y[-k:] *= np.linspace(1, 0, k)
    return y, m, t


def main():
    mp = os.path.join(ROOT, 'manifest.json')
    raw = open(mp, encoding='utf-8').read()
    M = json.loads(raw)
    S = M['sounds']
    done = 0
    for k, v in S.items():
        if not any(re.match(r, k) for r in KEYS):
            continue
        g, name = k[2:].split('/')
        ev = re.sub(r'_\d+$', '', name)
        src = os.path.join(ROOT, v['f'])
        h = hashlib.sha1(open(src, 'rb').read() + (VER + str(GOAL.get(ev)) + str(FORM)).encode()).hexdigest()[:10]
        rel = f'naishahmo/{g}/{name}.mp3'
        out = os.path.join(ROOT, rel)
        if v.get('fw') == rel and v.get('fh') == h and os.path.exists(out) and '--lista' not in sys.argv:
            continue
        y, m, t = convert(load(src), ev)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '3', out],
                       input=y.astype(np.float32).tobytes(), check=True)
        v['fw'], v['fh'] = rel, h
        done += 1
        if '--mittaa' in sys.argv:
            a, b = measure(load(src)), measure(load(out))
            print(f'{k[2:]:28s} {a[0]:4d} → {b[0]:4d} Hz  jitter {a[1]:.1f} → {b[1]:.1f}  shimmer {a[2]:.0f} → {b[2]:.0f}  HNR {a[3]:.1f} → {b[3]:.1f}')
        else:
            print(f'{k[2:]:28s} {m:4.0f} Hz → {t:.0f}')
    ind = 1 if raw.startswith('{\n "') else 2 if raw.startswith('{\n  "') else None
    open(mp, 'w', encoding='utf-8').write(json.dumps(M, ensure_ascii=False, indent=ind, separators=None if ind else (',', ':')) + ('\n' if raw.endswith('\n') else ''))
    print('muunnettu', done)


if __name__ == '__main__':
    main()
