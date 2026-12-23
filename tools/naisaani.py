#!/usr/bin/env python3
"""Naishahmon suuäänet (online 2.0, käyttäjä: "manipuloi naisen ääneksi").
Muuntaa käyttäjän omat, jo käsitellyt suuäänet naisen ääniksi – EI luo uusia ääniä. Korkeus ja sointi (formantit) muutetaan erikseen
(Praat "Change gender"), kesto säilyy. Pelkkä nopeutus kuulosti nopeutetulta mieheltä. Mitä matalampi alkuperäinen, sitä suurempi korotus.
Tulos: sounds/naishahmo/<ryhmä>/<nimi>.mp3 ja manifestin kenttä "fw" (audio.js plFemBuf).
Käyttö (aja aina process_sounds.py:n jälkeen):  pip install praat-parselmouth numpy  &&  python3 tools/naisaani.py [--lista]"""
import hashlib, json, os, re, subprocess, sys
import numpy as np
import parselmouth as pm
from parselmouth.praat import call

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds')
SR = 44100
VER = '4'
KEYS = [r'p/(kipu|moka|f_ihmettely)/', r'p/keho/(hengastys|haukkoo_henkea|hytina|mahakipu|pahoinvointi|kylla|lammin|levannyt)_\d', r'p/kaytto/(syominen|juominen)_\d']
# tavoitekorkeus (Hz), vaihteluväli ja formanttien siirto lajeittain; muut säännöllä goal()
GOAL = {'mmm': 300, 'vihainen': 330, 'kirous': 350, 'kylla': 330, 'levannyt': 300, 'hytina': 420, 'mahakipu': 430, 'pahoinvointi': 470,
        'kipu': 500, 'kipu_putoaminen': 560, 'kipu_nalka': 470, 'kipu_hukkuminen': 480, 'kipu_kova': 640, 'kuolema': 600, 'kuolema_hukkuminen': 470, 'wow': 480, 'lammin': 330}
CEIL = {'lammin': 350, 'mmm': 300, 'kylla': 300, 'levannyt': 300, 'vihainen': 350, 'kirous': 520}   # alkuperäisen korkein puheääni (oktaavivirheiden esto)
FORM = 1.22   # naisen ääniväylä on noin 15–20 % lyhyempi


def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)


def f0(x, top=900):
    v = pm.Sound(x, SR).to_pitch_ac(time_step=.01, pitch_floor=70, pitch_ceiling=top).selected_array['frequency']
    v = v[v > 0]
    return (float(np.median(v)) if len(v) > 3 else 0.0), len(v)


def loud(x):
    n = int(SR * .05)
    e = np.array([np.mean(x[i:i + n] ** 2) for i in range(0, max(1, len(x) - n), n)])
    return float(np.sqrt(np.mean(np.sort(e)[-max(1, len(e) // 3):]))) + 1e-9


def tone(x):
    """rintasointi pois (alle 190 Hz), hieman ilmavuutta 3–7 kHz"""
    n = len(x)
    X = np.fft.rfft(np.concatenate([x, np.zeros(SR // 4)]))
    f = np.fft.rfftfreq(n + SR // 4, 1 / SR)
    g = 1 / (1 + (150 / np.maximum(f, 1)) ** 6)
    g *= 10 ** ((-3 * np.exp(-((np.log2(np.maximum(f, 1) / 280)) / .5) ** 2) + 2.5 * np.exp(-((np.log2(np.maximum(f, 1) / 4500)) / .7) ** 2)) / 20)
    return np.fft.irfft(X * g)[:n]


def convert(x, ev):
    top = CEIL.get(ev, 900)
    m, nv = f0(x, top)
    t = GOAL.get(ev, 0)
    if m and not t:
        t = m * 2
    if m > 400 and top > 800:                      # jo valmiiksi korkea huuto: vain hieman ylös
        t = min(900, max(t, m * 1.2))
    s = pm.Sound(np.concatenate([np.zeros(2205), x, np.zeros(2205)]), SR)
    if m:
        y = call(s, 'Change gender', 75, top, FORM, t, 1.15, 1.0)
    else:                            # soinniton (hengitys, syöminen): vain sointi
        y = call(s, 'Change gender', 75, 600, FORM, 0, 1.0, 1.0)
    y = call(y, 'Resample', SR, 50).values[0] if y.sampling_frequency != SR else y.values[0]
    y = tone(y[2205:2205 + len(x)])
    if len(y) < len(x):
        y = np.concatenate([y, np.zeros(len(x) - len(y))])
    y *= loud(x) / loud(y)
    y *= min(1, 1.12 * np.sqrt(np.mean(x ** 2)) / (np.sqrt(np.mean(y ** 2)) + 1e-9))   # ei kovempi kuin alkuperäinen
    pk = np.max(np.abs(y))
    if pk > .97:
        y = np.tanh(y / pk * 1.4) / np.tanh(1.4) * .97
    k = int(SR * .008)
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
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '5', out],
                       input=y.astype(np.float32).tobytes(), check=True)
        v['fw'], v['fh'] = rel, h
        n, _ = f0(load(out))
        done += 1
        print(f'{k[2:]:28s} {m:4.0f} → {n:4.0f} Hz (tavoite {t:.0f})')
    ind = 1 if raw.startswith('{\n "') else 2 if raw.startswith('{\n  "') else None
    open(mp, 'w', encoding='utf-8').write(json.dumps(M, ensure_ascii=False, indent=ind, separators=None if ind else (',', ':')) + ('\n' if raw.endswith('\n') else ''))
    print('muunnettu', done)


if __name__ == '__main__':
    main()
