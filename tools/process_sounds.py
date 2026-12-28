#!/usr/bin/env python3
"""Hiidenmaa – äänien käsittely (äänisuunnitelma, ks. docs/KEHITYSMUISTIO.md "Äänisuunnitelma").

Käyttö (repon juuressa):
  python3 tools/process_sounds.py --init   luo puuttuvat paikkamerkit sounds/olennot_aanet/raw/ (+ olennot_toiminnot/raw/<ryhmä>/) (ei koskaan ylikirjoita) + käsittelee
  python3 tools/process_sounds.py          käsittelee oikeat äänet, kirjoittaa sounds/manifest.json, sounds/olennot_aanet/AANILISTA.md
                                           ja sounds/olennot_toiminnot/AANILISTA_TOIMINNOT.md

Työnjako: Claude tekee paikkamerkit (hiljainen mp3 alle 3 kt) oikeilla nimillä. Käyttäjä kuuntelee ja korvaa paikkamerkin
TÄSMÄLLEEN samalla nimellä (GitHub Desktop). Tämä työkalu tunnistaa oikeat äänet (yli 3 kt, muoto sisällöstä eikä päätteestä),
ajaa ffmpeg → sounds/olennot_aanet/valmiit/<nimi>.mp3 (mono 96 kbps). Käsittely (v1.86): matalat rumpuäänet pois (40 Hz), hiljaisuus pois alusta ja lopusta,
pituus katkaistaan lajin ylärajaan ja häivytetään (PROFIILI), voimakkuus mitataan (LUFS) ja nostetaan lajin tavoitteeseen + alimiter
(ei leikkaa). Raakatiedostoja ei poisteta. Käsittelyn tapa vaihtuessa (PV) kaikki ajetaan uudestaan.
Jos raaka palautetaan paikkamerkiksi, käsitelty ääni poistetaan. Peli lukee vain manifestissa olevat käsitellyt äänet.

ffmpeg: järjestelmän ffmpeg, tai `pip install imageio-ffmpeg`.
"""
import csv, hashlib, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# v2.16 kansiorakenne: jokainen ääniprojekti omassa kansiossaan (raw/, valmiit/, oma lista); manifest on yhteinen (peli lukee sen)
SND = os.path.join(ROOT, 'sounds')
PROJ_A = 'olennot_aanet'                                   # olentojen äänet (ääntely, kipu, kuolema, suuttuminen, jahti, kaiku)
PROJ_T = 'olennot_toiminnot'                               # olentojen toiminto- ja ääniefektit (askeleet, kaatuminen, syöminen …)
RAW = os.path.join(SND, PROJ_A, 'raw')
OUT = os.path.join(SND, PROJ_A, 'valmiit')
MANIFEST = os.path.join(SND, 'manifest.json')
LISTA = os.path.join(SND, PROJ_A, 'AANILISTA.md')
RAW_T = os.path.join(SND, PROJ_T, 'raw')
OUT_T = os.path.join(SND, PROJ_T, 'valmiit')
VALMIS = '_valmis'   # v2.17: käsiteltyjen ryhmäkansioiden pääte (valmiit/<ryhmä>_valmis/), erottuu raa'oista raw/<ryhmä>/
def out_dir_t(g):
    return os.path.join(OUT_T, g + VALMIS)
LISTA_T = os.path.join(SND, PROJ_T, 'AANILISTA_TOIMINNOT.md')
PLACEHOLDER_MAX = 3072          # tavua: tätä pienempi/yhtä suuri = paikkamerkki
AGGRO_AI = ('neutral', 'hostile', 'boss', 'rboss')   # suuttumisääni (aggro)
CHASE_AI = ('hostile', 'boss', 'rboss')               # + toistuva jahtiääni (chase)
ECHO_AI = ('rboss', 'boss')                           # v1.88: kaikuääni (echo): nukkuva ulottuvuuspomo kaikuu luolastossa kunnes pelaaja kohtaa sen; v1.95 myös Kalmanvartija maan alta
VARIANTS = (1, 2, 3)                                  # paikkamerkit _1.._3; v2.11: lisäversiot _4, _5 … kelpaavat ilman koodimuutosta (peli arpoo kaikista)
TIGHT_EV = {'hover', 'klikkaus', 'naputus', 'ultra', 'extra_paalle', 'extra_pois', 'varmistus', 'ilmoitus'}   # v2.66 käyttäjän valikko-/UI-efektit: tarkka trimmaus
# v2.67 kohinaiset raa'at (käyttäjä: kiviaskeleissa suhinaa): voimakas FFT-kohinanpoisto + portti (hiljaiset suhinaosat pois ennen ja jälkeen äänen).
# Mitattu käsitellyistä: askel_kivi_2 pahin (~140 ms suhinaa ennen, ~330 ms jälkeen −31…−37 dB), askel_kivi_1 toiseksi, askel_kivi_3 puhdas.
NOISE_GATE = 'afftdn=nr=30:nf=-40:tn=1,agate=threshold=0.05:ratio=8:attack=0.5:release=40:range=0.03'
NOISE_FIX = {'askel_kivi_2': 'afftdn=nr=30:nf=-40:tn=1,agate=threshold=0.1:ratio=10:attack=0.5:release=30:range=0.01', 'askel_kivi_1': NOISE_GATE}   # kivi_2: suhinaa enemmän → tiukempi portti
NOISE_EV = {'askel_kivi'}
# v2.67 pilkottavat pitkät nauhoitukset (käyttäjä): hytinä ja palamisen kipu → useita versioita, peli arpoo (ei samaa kahdesti peräkkäin)
SPLIT_EV = {'hytina': dict(k=8, gap=.9, seg_max=2.5), 'kipu_tuli': dict(k=8, gap=.7, seg_max=1.6),
            'heinasirkat': dict(k=14, gap=.25, seg_max=.42, win=.025, pre=3),
            'kaiverrus': dict(k=14, gap=.3, seg_max=1.3),
            'kala_pomppii': dict(k=10, gap=.25, seg_max=.6), 'jarru_nykii': dict(k=14, gap=.3, seg_max=1.6)}   # v3.86 kalan pomppaukset erikseen; jarrun nykäykset (pätkät SEG_FIX)   # v3.05 kaiverrus: erilliset vedot (pätkät SEG_FIX) (peli soittaa 1,0–1,4 s välein)   # v2.86 yksittäiset siritykset (~0,25 s, 0,45 s välein) – peli soittaa omassa rytmissään
# v3.05 käsin mitatut pätkät (alku s, pituus s): iskutunnistus osui kaiverruksen hiljaisiin väleihin → vedot 0,05 s ikkunoilla (> −45 dB) mitattuina
SEG_FIX = {'kala_pomppii': [(.81, .34), (1.41, .3), (1.95, .3), (3.03, .5), (5.05, .4), (6.03, .3), (6.89, .3), (7.75, .3), (9.23, .32)],   # v3.86 selkeät tömähdykset (> −20 dB; hiljaiset kohinaiset pois)
           'jarru_nykii': [(1.65, 1.35), (3.8, 1.6), (6.7, .75), (8.0, .7), (8.55, 1.1), (10.7, .85), (15.25, 1.1), (17.7, 1.05), (22.8, .75), (24.9, 1.1), (30.7, 1.1), (37.2, .7), (38.4, .75)],   # v3.86 jarrun luisto eri nopeuksilla/voimilla: purskeet 50 ms verhokäyrästä
           'hytina': [(1.0, 1.4), (4.85, 1.65), (6.62, 1.65), (11.78, 2.5), (15.12, 1.65)],   # online 2.0 käyttäjä: "3/5 oudon lyhyt" – pätkä alkoi kesken värinän (6,98 s, 1,0 s); nyt kokonaiset värinät hiljaisuudesta hiljaisuuteen
           'kipu_tuli': [(.55, .55), (3.32, .6), (6.5, .55), (8.5, .5), (9.35, .49)],   # online 2.0: kaksi kolmesta pätkästä osui hiljaisuuteen (−40 dB) → viisi oikeaa huutoa
           'kaiverrus': [(.75, 1.0), (2.95, 1.1), (5.05, 1.0), (7.8, 1.3), (11.25, 1.3), (14.8, 1.3), (18.15, 1.3), (20.7, 1.3), (23.35, 1.3), (26.05, 1.3)]}   # lyhyet (< 0,6 s) pois: LUFS-mittaus vaatii pidemmän pätkän
PEAK_EV = {'heinasirkat': -9.0, 'kala_pomppii': -12.0}   # v3.86 kalan tömähdykset alle 0,4 s: LUFS ei mittaa → huipun mukaan   # v2.86 huippu dBFS (tasainen taso kaikille pätkille)
CHUNK_EV = {'puiden_humina': dict(n=6, ln=22.0), 'pata_kiehuu': dict(n=6, ln=5.0)}   # v3.05 padan kiehuminen 6 × 5 s (tasainen ääni)   # v2.86 pitkästä humina-nauhoituksesta tasavälein n pätkää (ln s) – peli soittaa hiljaa reiluin häivytyksin
NOCUT_EV = {'salama', 'tausta_myrsky'}   # v2.86 salaman kaiku saa jäädä kokonaan: ei loppuleikkausta eikä pituusrajaa; alusta vain lähes hiljainen osa (−60 dB)
LOOP_XF = {'aallot_rauhallinen': 3.0, 'aallot_kovat': 3.0, 'veivaus': .15, 'jarru_luistaa': .4}   # v2.87 silmukan saumahäivytys s (oletus 0,25)
MID_EV = {'ovi_narina': 0.85}
# v3.86 silmukan tarkka kohta raa'asta (alku s, pituus s) + silmukan enimmäispituus: veivaus kahden kammen napsahduksen väliltä (0,42–7,82 s), jarru tasaisesta keskiosasta
LOOP_SEG = {'veivaus': (0.42, 7.4), 'jarru_luistaa': (16.0, 8.4)}
LOOP_LEN = {'veivaus': 8.0, 'jarru_luistaa': 8.4}
# v3.86 käyttäjä: eka_onki tummemmaksi (alipäästö) – tiedostokohtainen suodin ennen tasausta
FILT_EV = {'eka_onki': 'lowpass=f=2600:p=2,lowpass=f=5200'}   # v2.87 käyttäjä: narina raa'an KESKELTÄ (ei alkuosaa) – pätkän pituus s ≈ oven kääntyminen 0,6 s + häivytys
ATTACK_EV = {'ovi_avaus', 'ovi_kiinni'}   # v2.87 käyttäjä: alku tarkasti iskuun (alun kynnys −30 dB huipusta, loppu tavallisesti)
_pv0 = lambda ev: f'{PV_T}xf1' if ev in LOOP_XF else f'{PV_T}md1' if ev in MID_EV else f'{PV_T}at2' if ev in ATTACK_EV else f'{PV_T}pk2' if ev in PEAK_EV else f'{PV_T}nc1' if ev in NOCUT_EV else f'{PV_T}c1' if ev in CHUNK_EV else f'{PV_T}w1' if ev in WHOLE_LOOP else f'{PV_T}t3' if ev in TIGHT_EV else f'{PV_T}n2' if ev in NOISE_EV else f'{PV_T}s1' if ev in SPLIT_EV else PV_T
# v2.72 nopeat kertaäänet: alkuun jää 3 ms hiljaisuutta (ennen 20 ms) → kaikki kertaäänet käsitellään kerran uudelleen (q1); silmukat ja musiikki ennallaan
QUICK_SKIP = lambda ev: ev in MUSIC_EV or ev in LOOP_EV or ev in ACT_EV or ev in AMB_LOOPS or ev in ('sydan', 'hengastys')
# v4.07 käyttäjä: suoaskeleet katkesivat kesken äänen (pituusraja 0,5 s + 50 ms häivytys → loppu −5 dB) → oma profiili T_PROF['askel_suo'] (pidempi + 0,3 s häivytys) ja uusi käsittely (sf1)
SOFT_EV = {'askel_suo'}
_pv1 = lambda ev: _pv0(ev) if QUICK_SKIP(ev) else f'{_pv0(ev)}q5'
pv_of = lambda ev: f'{_pv1(ev)}sf1' if ev in SOFT_EV else _pv1(ev)   # muiden pv ennallaan (myös int-arvo 9)   # q2 tarkka kestomittaus, q4 askeleet −48 dB (−38 dB siirsi pitkän suonauhoituksen pätkiä), q5 alun pehmennys 3 ms   # tiukan trimmauksen ja kohinakorjauksen äänet käsitellään kerran uudelleen
PV_T = 9   # v2.30 poiminta lyhyemmäksi; v2.29 puun kaatumisnarina täyspitkäksi (peli katkaisee maahan osuessa); toimintoäänten käsittelyversio: v2.22 huippunormalisointi + saumattomat silmukat; v2.23 askeltila, pätkät, paras kohta, toimintosilmukat; v2.27 pusikkoaskel lyhyemmäksi
PV = 4                                                # (v2.72: ääntelyt jätettiin ennalleen – uusi huippunormalisointi jätti hiljaisen raa'an kohinan alkuun, esim. hiisi_hurt_2 +0,5 s) käsittelyn versio: vaihtuessa kaikki äänet käsitellään uudestaan


def variants_of(ai, kind):
    """Montako versiota lajista on: kuolema = 1 ulottuvuuksien hirviöillä (rboss), 2 kaikilla muilla; muut lajit 3."""
    if kind == 'death':
        return (1,) if ai == 'rboss' else (1, 2)
    if kind == 'echo':
        return (1, 2)
    return VARIANTS


# käsittelyprofiili lajeittain: (pituuden yläraja s: tavallinen, pomo; häivytys s; tavoite-LUFS). Pomoille lisätään BOSS_DB.
# Tavoitteet: kuolema ja suuttuminen kovimpia, osuma ja jahti keskitasoa, rauhallinen ääntely hiljaisin (soi usein).
PROFIILI = {
    'idle':  (3.0, 4.0, 0.30, -22),
    'hurt':  (1.2, 1.6, 0.20, -17),   # v1.97: pehmeämpi häntä; lisäksi yksitapahtumaleikkaus (event_end)
    'death': (3.5, 6.0, 0.50, -16),
    'aggro': (2.5, 3.5, 0.30, -16),
    'chase': (2.5, 4.0, 0.30, -18),
    'echo':  (5.0, 6.0, 0.80, -26),   # kaukainen kaiku: hiljainen, pitkä pehmeä häivytys (kaiku lisätään pelissä)
}
BOSS_DB = {'boss': 1.0, 'rboss': 1.5}
# v2.12: PITKÄT ÄÄNET – jos raaka jatkuu yli lajin ylärajan (ulvonta, soidin, mylvintä), sitä ei katkaista kesken: ääni päättyy luonnolliseen
# taukoon (viimeinen ≥ 0,3 s hiljainen kohta ennen pitkää ylärajaa) tai, jos taukoa ei ole, pitkään ylärajaan pitkällä häivytyksellä.
# Osumaääni (hurt) pysyy aina lyhyenä. (pituuden yläraja s: tavallinen, pomo)
PITKA = {'idle': (10.0, 10.0), 'death': (5.0, 8.0), 'aggro': (4.0, 5.0), 'chase': (3.5, 4.5), 'echo': (10.0, 10.0)}
# v2.12: KUTSUÄÄNET kuuluvat pelissä kauas (manifestissa far=1, noin 150 m; muut noin 64 m hiljaisempina – v2.14). Laji + äänilaji; vain vähintään
# 1,5 s pitkät versiot (lyhyt murahdus ei kanna). Lainaajat (esim. routasusi susi-ulvonnalla) perivät tämän.
KUTSU = {('susi', 'idle'), ('susi', 'chase'), ('hirvi', 'idle'), ('hirvi', 'aggro'), ('metso', 'idle'), ('karhu', 'aggro'),
         ('aarnihirvio', 'aggro'), ('aarnihirvio', 'idle'), ('kalmasusi', 'idle'), ('routasusi', 'idle'), ('hiidenhirvi', 'idle')}
KUTSU_MIN = 1.5

# ---------------------------------------------------------------- olennot (äänierä A)
# Kuvaus (millainen ääni) ja hakusanat englanniksi lajeittain. Nimet ja ai luetaan js/mobs.js:n MOBDEFistä, varaäänet js/audio.js:n VARAANIsta.
CRE_INFO = {
    'peura': ('metsäkauris, arka', {'idle': 'deer snort, deer bleat soft', 'hurt': 'deer distress call', 'death': 'deer death cry'}),
    'karju': ('villisika, karju', {'idle': 'wild boar grunt', 'hurt': 'boar squeal pain', 'death': 'boar death squeal', 'aggro': 'boar angry grunt charge'}),
    'janis': ('metsäjänis, lähes äänetön', {'idle': 'rabbit sniff, rabbit foot thump', 'hurt': 'rabbit squeal', 'death': 'rabbit scream short'}),
    'kettu': ('kettu, kimeä', {'idle': 'fox yip, fox bark', 'hurt': 'fox yelp', 'death': 'fox whimper death'}),
    'metso': ('metso, iso metsäkanalintu', {'idle': 'capercaillie call, grouse clucking', 'hurt': 'bird squawk pain', 'death': 'bird distress flutter'}),
    'poro': ('poro, matala röhkintä', {'idle': 'reindeer grunt, reindeer snort', 'hurt': 'reindeer grunt pain', 'death': 'deer death groan'}),
    'hirvi': ('hirvi, suuri ja matala', {'idle': 'moose call, moose grunt', 'hurt': 'moose bellow pain', 'death': 'moose death groan', 'aggro': 'moose bellow angry'}),
    'ilves': ('ilves, kissapeto', {'idle': 'lynx growl soft, bobcat purr growl', 'hurt': 'cat hiss yowl', 'death': 'big cat death', 'aggro': 'lynx hiss snarl'}),
    'ahma': ('ahma, pieni raivokas peto', {'idle': 'wolverine growl, badger grunt', 'hurt': 'animal snarl pain', 'death': 'small animal death growl', 'aggro': 'wolverine snarl'}),
    'emakko': ('villisikaemakko', {'idle': 'pig oink grunt', 'hurt': 'pig squeal', 'death': 'pig death squeal', 'aggro': 'pig angry grunt'}),
    'porsas': ('porsas, kimeä', {'idle': 'piglet oink', 'hurt': 'piglet squeal', 'death': 'piglet squeal short'}),
    'karhu': ('karhu, raskas', {'idle': 'bear grunt sniff', 'hurt': 'bear roar pain', 'death': 'bear death groan', 'aggro': 'bear roar angry'}),
    'hiidenkarhu': ('hiiden turmelema karhu, synkkä ja matala', {'idle': 'monster bear growl low', 'hurt': 'beast roar pain', 'death': 'monster death roar', 'aggro': 'monster bear roar'}),
    'hiidenhirvi': ('hiiden turmelema hirvi, aavemainen', {'idle': 'eerie deep moose call creature', 'hurt': 'monster bellow pain', 'death': 'creature death groan', 'aggro': 'monster elk bellow roar'}),
    'kalmasusi': ('kalmasusi, epäkuollut susi', {'idle': 'zombie wolf growl, ghost wolf breath', 'hurt': 'wolf yelp distorted', 'death': 'undead creature death', 'aggro': 'eerie wolf howl'}),
    'suonakki': ('suon olento, kurlaava', {'idle': 'swamp monster gurgle, water creature bubbles', 'hurt': 'creature gurgle scream', 'death': 'monster death gurgle', 'aggro': 'swamp monster roar'}),
    'hiisi': ('sammalhiisi, pieni ilkeä metsän olento', {'idle': 'goblin chatter, troll mumble', 'hurt': 'goblin hurt', 'death': 'goblin death', 'aggro': 'goblin attack yell'}),
    'susi': ('harmaasusi', {'idle': 'wolf growl, wolf panting', 'hurt': 'wolf yelp', 'death': 'wolf death whimper', 'aggro': 'wolf snarl bark'}),
    'kalmo': ('kalmo, epäkuollut soturi', {'idle': 'zombie groan, skeleton rattle', 'hurt': 'zombie hurt', 'death': 'zombie death, bones collapse', 'aggro': 'zombie scream attack'}),
    'ylimys': ('kalmon ylimys, kuiskiva epäkuollut', {'idle': 'undead whisper groan, lich breath', 'hurt': 'ghoul hurt', 'death': 'undead death scream', 'aggro': 'lich shout'}),
    'vartija': ('Kalmanvartija, valtava pomo', {'idle': 'giant breathing, deep monster breath', 'hurt': 'giant hurt roar', 'death': 'boss death roar', 'aggro': 'boss monster roar', 'echo': 'distant underground rumble, giant groan from below, earth tremor voice'}),
    'kivivartija': ('kivivartija, kivinen golem', {'idle': 'stone grind, rock golem rumble', 'hurt': 'rock impact crack', 'death': 'rock crumble collapse', 'aggro': 'golem roar stone'}),
    'routasusi': ('routasusi, jäinen susi', {'idle': 'wolf growl cold breath', 'hurt': 'wolf yelp', 'death': 'wolf whimper death', 'aggro': 'wolf howl'}),
    'jaajattari': ('Jäätär, jäinen noita (pomo)', {'idle': 'ice witch whisper, cold wind voice', 'hurt': 'female monster scream', 'death': 'witch death scream, ice shatter', 'aggro': 'evil witch laugh', 'echo': 'distant ghostly wail, ice cave wind voice'}),
    'kalmaherra': ('Kalmaherra, kalmojen valtias (pomo)', {'idle': 'deep demon whisper', 'hurt': 'demon hurt roar', 'death': 'demon death roar', 'aggro': 'demon lord roar', 'echo': 'distant demon growl dungeon, deep rumble voice'}),
    'aarnihirvio': ('Aarnihirviö, metsän hirviö (pomo)', {'idle': 'forest monster creak, tree creature groan', 'hurt': 'monster roar wood creak', 'death': 'giant tree creature death', 'aggro': 'forest monster roar', 'echo': 'distant monster growl cave, deep creature roar far away'}),
}
KIND_FI = {
    'idle': 'rauhallinen ääntely, satunnaisesti 6–15 s välein (0,5–2 s)',
    'hurt': 'lyhyt kivun ääni, kun olentoon osuu (0,2–0,8 s)',
    'death': 'kuoleman ääni (0,8–3,5 s, pomoilla jopa 6 s; paikkoja: ulottuvuuksien hirviöt 1, muut 2)',
    'aggro': 'SUUTTUMISÄÄNI: huomaa sinut ensimmäistä kertaa – vihamieliset ja pomot vain kerran, neutraalit aina kun suuttuvat (0,5–2 s)',
    'echo': 'KAIKUÄÄNI (pomot): kuuluu kaukaa, 24–48 s välein, kunnes pelaaja kohtaa pomon (Kalmanvartija: maan alta Kalmankehän lähellä, kunnes se herätetään) – matala, pitkä, kuiva raaka (kaiku ja tumma sointi lisätään pelissä; 1–2 versiota)',
    'chase': 'JAHTIÄÄNI: toistuu 4–9 s välein kun olento jahtaa sinua suuttumisäänen jälkeen – murina, huohotus tai huuto (0,5–1,5 s)',
}


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def creatures():
    """MOBDEF-avaimet, nimet ja ai järjestyksessä (js/mobs.js)."""
    src = read(os.path.join(ROOT, 'js', 'mobs.js'))
    i = src.index('const MOBDEF={')
    out = []
    for m in re.finditer(r"^  ([a-z_0-9]+):\{n:'([^']*)'.*?ai:'([a-z]+)'", src[i:], re.M):
        if m.group(1) not in [o[0] for o in out]:
            out.append((m.group(1), m.group(2), m.group(3)))
    return out


def varaani():
    src = read(os.path.join(ROOT, 'js', 'audio.js'))
    m = re.search(r'/\*VARAANI-ALKU\*/(.*?)/\*VARAANI-LOPPU\*/', src, re.S)
    return json.loads(m.group(1)) if m else {}


def kinds_of(ai):
    return ['idle', 'hurt', 'death'] + (['aggro'] if ai in AGGRO_AI else []) + (['chase'] if ai in CHASE_AI else []) + (['echo'] if ai in ECHO_AI else [])


def expected():
    names = []
    for cid, _, ai in creatures():
        names += [f'{cid}_{k}_{n}' for k in kinds_of(ai) for n in variants_of(ai, k)]
    return names


def ffmpeg_exe():
    exe = shutil.which('ffmpeg')
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        sys.exit('ffmpeg puuttuu: asenna ffmpeg tai `pip install imageio-ffmpeg`.')


def sniff(path):
    """Äänen muoto tiedoston sisällöstä (pääte voi valehdella)."""
    with open(path, 'rb') as f:
        h = f.read(16)
    if h[:4] == b'RIFF' and h[8:12] == b'WAVE':
        return 'wav'
    if h[:3] == b'ID3' or (len(h) > 1 and h[0] == 0xFF and (h[1] & 0xE0) == 0xE0):
        return 'mp3'
    if h[:4] == b'OggS':
        return 'ogg'
    if h[:4] == b'fLaC':
        return 'flac'
    if h[4:8] == b'ftyp':
        return 'mp4'
    if h[:4] == b'FORM':
        return 'aiff'
    return None


def sha(path, n=12):
    with open(path, 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:n]


def peak_db(ff, inp):
    """Raa'an huipputaso (dBFS) volumedetectillä; None jos ei saatu."""
    r = subprocess.run([ff, '-hide_banner'] + inp + ['-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else None

def duration(ff, path):
    if path.endswith('.wav'):   # v2.72 välitiedosto tarkasti (ffmpeg:n time= antoi hyvin lyhyelle 0 → hover hylättiin hiljaisena)
        try:
            import wave
            with wave.open(path) as w:
                return round(w.getnframes() / float(w.getframerate()), 4)
        except Exception:
            pass
    r = subprocess.run([ff, '-hide_banner', '-i', path, '-f', 'null', '-'], capture_output=True, text=True)
    t = re.findall(r'time=(\d+):(\d+):([\d.]+)', r.stderr)
    if not t:
        return 0
    h, m, s = t[-1]
    return round(int(h) * 3600 + int(m) * 60 + float(s), 2)


def make_placeholder(ff, path):
    subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=8000:cl=mono', '-t', '0.1',
                    '-c:a', 'libmp3lame', '-b:a', '8k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', path], check=True)
    assert os.path.getsize(path) <= PLACEHOLDER_MAX


def music_cuts(ff, path):
    """v3.45 musiikin luontevat lopetuskohdat (hiljaisemmat välikohdat / fraasien rajat): äänekkyyden notkot.
    Palauttaa [[aika s, syvyys dB], …] – peli odottaa enintään 10 s seuraavaan kohtaan ja häivyttää siinä."""
    import array, math
    r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', '4000', '-f', 's16le', '-'], capture_output=True)
    if r.returncode != 0 or not r.stdout:
        return []
    a = array.array('h'); a.frombytes(r.stdout[:len(r.stdout) // 2 * 2])
    W = 400   # 0,1 s
    db = []
    for i in range(0, len(a) - W, W):
        ss = 0
        for v in a[i:i + W]:
            ss += v * v
        db.append(10 * math.log10(ss / W + 1e-9) - 90.3)
    n = len(db)
    if n < 100:
        return []
    sm = [sum(db[max(0, i - 1):i + 2]) / len(db[max(0, i - 1):i + 2]) for i in range(n)]   # 0,3 s pehmennys
    out = []
    for i in range(50, n - 50):   # ei 5 s alusta eikä lopusta
        lo, hi = max(0, i - 15), min(n, i + 16)
        if sm[i] > min(sm[lo:hi]):
            continue   # paikallinen minimi ±1,5 s
        ref = sorted(sm[max(0, i - 60):min(n, i + 61)])
        med = ref[len(ref) // 2]   # ympäristön mediaani ±6 s
        d = med - sm[i]
        if d >= 4.0:
            out.append((i / 10.0, round(d, 1)))
    pick = []
    for t, d in sorted(out, key=lambda x: -x[1]):
        if all(abs(t - u) >= 4.0 for u, _ in pick):
            pick.append((t, d))
    return [[round(t, 1), d] for t, d in sorted(pick)][:80]

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def loudness(ff, wav):
    """Integroitu äänekkyys (LUFS); alle 0,4 s äänillä ebur128 ei anna lukua → arvio keskitasosta."""
    r = run([ff, '-hide_banner', '-nostats', '-i', wav, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr.split('Summary')[-1])
    if m and float(m[-1]) > -69:
        return float(m[-1])
    r = run([ff, '-hide_banner', '-nostats', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-'])
    m = re.search(r'mean_volume:\s+(-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) - 1.0 if m else None


def levels(ff, wav, win):
    """RMS-taso (dB) win-sekunnin ikkunoissa."""
    r = run([ff, '-hide_banner', '-nostats', '-i', wav, '-af', f'asetnsamples={int(44100 * win)},astats=metadata=1:reset=1,'
             'ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-', '-f', 'null', '-'])
    return [float(x) if x not in ('-inf', 'inf') else -120.0 for x in re.findall(r'RMS_level=(-?[\d.]+|-inf)', r.stdout + r.stderr)]


def natural_end(ff, wav, d, cap, cap_long, win=0.1, drop=30.0, gap=3):
    """v2.12: pitkän äänen loppukohta. Koko ääni, jos mahtuu pitkään ylärajaan; muuten viimeinen luonnollinen tauko (≥ gap ikkunaa
    yli `drop` dB huipun alapuolella) välillä 0,6×yläraja … pitkä yläraja; jos taukoa ei ole, pitkä yläraja. Palauttaa (pituus, katkaistiinko)."""
    if d <= cap_long:
        return d, False
    lv = levels(ff, wav, win)
    if not lv:
        return cap_long, True
    pk = max(lv)
    best = None
    i = 0
    while i < len(lv):
        if lv[i] < pk - drop:
            j = i
            while j < len(lv) and lv[j] < pk - drop:
                j += 1
            t = i * win
            if j - i >= gap and cap * 0.6 <= t <= cap_long:
                best = t
            i = j
        else:
            i += 1
    return (round(best + 0.05, 3), False) if best else (cap_long, True)


def attack_start(ff, wav, win=0.005, below=8.0, pre=0.004):
    """v2.87 oven isku: ensimmäinen 5 ms ikkuna, joka on alle `below` dB voimakkaimmasta (mitattu ylipäästön JÄLKEEN – raa'an alun
    infrabasso ei kuulu); palauttaa alun sekunteina (pre s ennen iskua) tai None."""
    lv = levels(ff, wav, win)
    if not lv:
        return None
    m = max(lv)
    for i, v in enumerate(lv):
        if v >= m - below:
            return max(0.0, round(i * win - pre, 3))
    return None


def event_end(ff, wav, win=0.025, drop=20.0, hold=4):
    """v1.97: osuma-äänen (hurt) loppuhäntä pois. Etsii ensimmäisen tapahtuman lopun: kohdan, jossa taso (RMS, 25 ms ikkunat) on pysyvästi
    (hold ikkunaa) yli `drop` dB kulkevan huipun alapuolella; palauttaa sen ajan sekunteina (+ 60 ms jättö). Raakaäänen perässä oleva hiljainen
    kohina, veden kaltainen ääni tai uusi alkava ääni jää pois. Palauttaa None, jos ei löydy (ääni jää ennalleen)."""
    lv = levels(ff, wav, win)
    if len(lv) < hold + 2:
        return None
    m = -120.0   # kulkeva huippu: ensimmäinen tapahtuma päättyy kun taso pysyy `drop` dB sen alapuolella (myöhempi kovempi osa ei jatka ääntä)
    for i in range(len(lv) - hold + 1):
        m = max(m, lv[i])
        if m > -60 and all(lv[j] < m - drop for j in range(i, i + hold)):
            return round(i * win + 0.06, 3)
    return None


def best_start(ff, wav, cap, win=0.02):
    """v2.23: pitkästä raa'asta voimakkain cap-pituinen kohta (tehon liukuva summa); palauttaa alun sekunteina (30 ms ennen)."""
    lv = levels(ff, wav, win)
    n = max(1, int(cap / win))
    if len(lv) <= n:
        return 0.0
    pw = [10 ** (x / 10) for x in lv]
    s = sum(pw[:n])
    best, bi = s, 0
    for i in range(1, len(pw) - n + 1):
        s += pw[i + n - 1] - pw[i - 1]
        if s > best:
            best, bi = s, i
    return max(0.0, bi * win - 0.03)

def step_segments(ff, src, k=5, win=0.01, gap=0.35, seg_max=1.2, pre=8):   # v2.86 pre: hiljaisten ikkunoiden määrä ennen nousua (sirkat: lyhyet tauot)
    """v2.23: pitkästä askelnauhoituksesta k voimakkainta erillistä askelta (nousu kynnyksen yli ≥ 80 ms hiljaisemman jälkeen, väli ≥ gap).
    Palauttaa [(alku, pituus)], voimakkain ensin."""
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'x.wav')
        run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '22050', '-c:a', 'pcm_s16le', w])
        lv = levels(ff, w, win)
    if len(lv) < 20:
        return []
    srt = sorted(lv)
    floor, peak = srt[len(srt) // 5], srt[-1]
    thr = max(floor + 12, peak - 30)
    ons = []
    for i in range(pre, len(lv)):
        if lv[i] >= thr and max(lv[i - pre:i]) < thr - 6:
            ons.append((max(lv[i:i + 15]), i * win))
    ons.sort(reverse=True)
    pick = []
    for st, t in ons:
        if all(abs(t - u) >= gap for _, u in pick):
            pick.append((st, t))
        if len(pick) >= k:
            break
    ts = sorted(t for _, t in pick)
    out = []
    for _, t in pick:
        nxt = [u for u in ts if u > t]
        ln = min(seg_max, (nxt[0] - t - 0.03) if nxt else seg_max)
        out.append((max(0.0, t - 0.02), max(0.15, ln + 0.02)))
    return out

def process(ff, src, dst, fmt, ai='hostile', kind='idle', prof=None, big=False, loop=False, mode=None, seg=None, nfix=None):
    """prof (toiminnot): (yläraja, iso yläraja, häivytys, LUFS) – isojen +2 dB on jo mukana; big valitsee ison ylärajan."""
    pr = prof or PROFIILI.get(kind, PROFIILI['idle'])
    cap_n, cap_b, fade, target = pr[:4]
    fcurve = pr[4] if len(pr) > 4 else 'tri'   # v2.57 häivytyksen käyrä (esin = pehmeä alku ja loppu)
    fin = pr[5] if len(pr) > 5 else None   # v3.73 oma alkuhäivytys (s), esim. lopputekstien välisoitto
    AC, BR = ('2', '160k') if kind in MUSIC_EV else ('1', '96k')   # v2.53 musiikki stereona ja paremmalla laadulla
    boss = ai in BOSS_DB or big
    cap = cap_b if boss else cap_n
    target += 0 if prof else BOSS_DB.get(ai, 0)
    # v2.72: kertaäänen alkuun 3 ms (ennen 20 ms: ääni alkoi pelissä 20 ms myöhässä); pilkotuissa pätkissä (SPLIT_EV) hiljainen hengitys alusta pois (-38 dB)
    quick = not loop and mode != 'act' and kind not in MUSIC_EV
    trim = f"silenceremove=start_periods=1:start_threshold={'-38dB' if seg and kind in SPLIT_EV else '-48dB'}:start_silence={0.003 if quick else 0.02}"
    inp = (['-f', fmt] if fmt and fmt != 'mp4' else []) + ['-i', src]
    if seg:   # v2.23: pätkä pitkästä raa'asta (askeleet)
        # online 2.0: leikkaus syötteeseen (ennen -i). Lähdön -ss leikkasi vasta suodinten jälkeen: silenceremove oli jo poistanut alun hiljaisuuden → kohta siirtyi sen verran (KORJAUKSET 269)
        inp = ['-ss', f'{seg[0]:.3f}', '-t', f'{seg[1]:.3f}'] + inp
    if mode == 'act':
        loop = True
    with tempfile.TemporaryDirectory() as td:
        w1, w2, tmp = os.path.join(td, 'a.wav'), os.path.join(td, 'b.wav'), os.path.join(td, 'o.mp3')
        # 1) mono, rumina pois, hiljaisuus pois alusta ja lopusta
        # v2.22: hiljainen raaka (huippu −30 dB) katosi −48 dB:n leikkauksessa → huippu ensin −1 dBFS:ään (leikkaus suhteessa huippuun)
        pk = peak_db(ff, inp)
        pre = f'volume={max(0.0, -1.0 - pk):.2f}dB,' if pk is not None and pk < -1.0 else ''
        if mode == 'step':   # v2.23: taustakohina (suhina, kahina) pois askelista – FFT-kohinanpoisto seuraa kohinatasoa
            pre += 'afftdn=nr=12:nf=-50:tn=1,'
        if kind in FILT_EV:   # v3.86 tiedostokohtainen suodin (eka_onki tummemmaksi)
            pre += FILT_EV[kind] + ','
        if nfix:   # v2.67 tiedostokohtainen kohinanpoisto + portti (NOISE_FIX)
            pre += nfix + ','
        trim_t = 'atrim=start=0.015,asetpts=PTS-STARTPTS,' + trim.replace('-48dB', '-42dB') if kind in TIGHT_EV else trim   # v2.66 valikkoefektit: loppu tiukemmin (viimeiset 15 ms = mahdollinen loppunapsahdus pois, häntä −42 dB)
        nocut = kind in NOCUT_EV
        trim_s = trim.replace('-48dB', '-30dB').replace('start_silence=0.003', 'start_silence=0') if kind in ATTACK_EV else trim   # v2.87 ovi: alku suoraan iskuun
        r = run([ff, '-hide_banner', '-loglevel', 'error', '-y'] + inp + ['-af', pre + ('highpass=f=40' if (loop and mode != 'act') or kind in WHOLE_LOOP else 'highpass=f=40,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.01' if nocut else 'highpass=f=40' if kind in PEAK_EV else f'highpass=f=40,{trim_s},areverse,{trim_t},areverse'),
                '-ac', AC, '-ar', '44100', '-c:a', 'pcm_s16le', w1])
        if r.returncode != 0 or not os.path.exists(w1):
            return r.stderr.strip()[-300:] or 'tuntematon virhe', None
        d = duration(ff, w1)
        if d < 0.12 and mode != 'step' and not loop:   # v2.50: hyvin lyhyt naksahdus → lempeämpi leikkaus (−66 dB), ettei hiljainen häntä katoa
            tr2 = trim.replace('-48dB', '-66dB')
            r2 = run([ff, '-hide_banner', '-loglevel', 'error', '-y'] + inp + ['-af', pre + f'highpass=f=40,{tr2},areverse,{trim_t if kind in TIGHT_EV else tr2},areverse',
                      '-ac', AC, '-ar', '44100', '-c:a', 'pcm_s16le', w1])
            if r2.returncode == 0:
                d = duration(ff, w1)
        if kind in ATTACK_EV:   # v2.87 ovi: alku suoraan kuuluvaan iskuun
            st = attack_start(ff, w1)
            if st and st > 0.002:
                w1a = os.path.join(td, 'a1.wav')
                if run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', w1, '-af', f'atrim=start={st:.3f},asetpts=PTS-STARTPTS', '-c:a', 'pcm_s16le', w1a]).returncode == 0:
                    w1 = w1a
                    d = duration(ff, w1)
        if d < (0.004 if kind in TIGHT_EV else 0.015):   # v2.72 UI-naksahdus voi olla vain muutama ms (hover); v2.50: 0,05 → 0,015 s (lyhyt käyttöliittymän naksahdus, esim. sulje.mp3 ~0,04 s, hylättiin hiljaisena)
            return 'ääni on käytännössä hiljaa', None
        # 2b) v2.22 silmukka: ei häivytyksiä; loppu ristihäivytetään alkuun (pituus enintään 6 s, sauma xf), jolloin silmukka on saumaton
        # v2.23: pitkästä kertaäänestä (huitaisu, lentoonlähtö …) voimakkain kohta eikä alku
        if mode == 'best' and d > 2.5 * cap:
            st = best_start(ff, w1, cap)
            w1b = os.path.join(td, 'a2.wav')
            r = run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', w1, '-af', f'atrim=start={st:.3f}:duration={cap + 0.3:.3f}', '-c:a', 'pcm_s16le', w1b])
            if r.returncode == 0 and os.path.exists(w1b):
                w1 = w1b
                d = duration(ff, w1)
        if loop and kind in WHOLE_LOOP:   # v2.76 kokonaisena: sellaisenaan seuraavaan vaiheeseen
            shutil.copyfile(w1, w2)
        elif loop:
            L = min(d, LONG_LOOP.get(kind, 20.0) if mode == 'act' else LOOP_LEN.get(kind, 6.0))   # v3.86 LOOP_LEN   # v2.61 sää- ja tunnelmasilmukat 60 s
            xf = min(LOOP_XF.get(kind, 0.25), L * 0.15)   # v2.87 aallot: pitkä sauma (3 s), ettei aallon kesken katkeava kohta kuulu
            r = run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', w1, '-i', w1, '-filter_complex',
                     f'[0:a]atrim=start={xf:.3f}:end={L:.3f},asetpts=PTS-STARTPTS[body];'
                     f'[1:a]atrim=end={xf:.3f},asetpts=PTS-STARTPTS[head];[body][head]acrossfade=d={xf:.3f}:c1=qsin:c2=qsin[o]',
                     '-map', '[o]', '-c:a', 'pcm_s16le', w2])   # kaksi syötettä (asplit + atrim jumitti → tyhjä tiedosto)
            if r.returncode != 0:
                return r.stderr.strip()[-300:], None
        # 2) pituuden yläraja + häivytykset (ei klikkausta alussa, pehmeä loppu)
        if nocut:   # v2.86 salama: koko kaiku säilyy
            cap = max(cap, d)
        L = min(d, cap)
        cut = d > cap
        if mode == 'step':   # v2.23: yksi askel – ensimmäisen tapahtuman loppuun (ei toista askelta tai jälkikohinaa)
            ee = event_end(ff, w1, drop=18.0)
            if ee and ee > 0.06:
                L = min(L, ee)
                cut = False
        elif kind == 'hurt':
            ee = event_end(ff, w1)
            if ee and ee > 0.15:
                L = min(L, ee)
        elif d > cap and kind in PITKA:
            L, cut = natural_end(ff, w1, d, cap, PITKA[kind][1 if boss else 0])
        f = min(max(fade, 0.6) if cut and L > cap else fade, L * 0.5)
        if not loop:
            r = run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', w1, '-af',
                     f'atrim=duration={L:.3f},afade=t=in:d={fin if fin else (0.003 if quick else 0.006)}{":curve=" + fcurve if fin else ""},afade=t=out:st={max(L - f, 0):.3f}:d={f:.3f}:curve={fcurve}', '-c:a', 'pcm_s16le', w2])
            if r.returncode != 0:
                return r.stderr.strip()[-300:], None
        # 3) äänekkyyden mittaus → vahvistus tavoitteeseen (−24…+24 dB) + alimiter (katto −1 dBFS)
        lu = loudness(ff, w2)
        gain = 0.0 if lu is None else max(-24.0, min(24.0, target - lu))
        if kind in PEAK_EV:   # v2.86 hyvin lyhyet pätkät (sirkat): huipputason mukaan – LUFS-mittaus ei toimi alle 0,4 s:n pätkille
            pk2 = peak_db(ff, ['-i', w2])
            gain = 0.0 if pk2 is None else max(-24.0, min(24.0, PEAK_EV[kind] - pk2))
        r = run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', w2, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.89:attack=2:release=60:level=disabled',
                 '-ac', AC, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', BR, '-id3v2_version', '0', tmp])
        if r.returncode != 0 or not os.path.exists(tmp) or os.path.getsize(tmp) < 200:
            return r.stderr.strip()[-300:] or 'tuntematon virhe', None
        shutil.copyfile(tmp, dst + '.tmp.mp3')
    os.replace(dst + '.tmp.mp3', dst)
    return None, (round(gain, 1), round(d, 2))


def main():
    init = '--init' in sys.argv
    ff = ffmpeg_exe()
    os.makedirs(RAW, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    exp = expected()
    if init:
        made = 0
        with tempfile.TemporaryDirectory() as td:
            ph = os.path.join(td, 'ph.mp3')
            make_placeholder(ff, ph)
            have = {os.path.splitext(f)[0] for f in os.listdir(RAW)}
            for n in exp:
                if n not in have:
                    shutil.copyfile(ph, os.path.join(RAW, n + '.mp3'))
                    made += 1
        # ylimääräiset paikkamerkit (esim. death_3, kun kuolemaäänille on 1–2 paikkaa) pois; oikeaan ääneen ei koskaan kosketa
        gone = 0
        expset = set(exp)
        creset = {c for c, _, _ in creatures()}
        for f in sorted(os.listdir(RAW)):
            n, p = os.path.splitext(f)[0], os.path.join(RAW, f)
            mm = re.match(r'^([a-z_0-9]+?)_(idle|hurt|death|aggro|chase|echo)_(\d+)$', n)
            if mm and mm.group(1) in creset and n not in expset and os.path.getsize(p) <= PLACEHOLDER_MAX:
                os.remove(p)
                gone += 1
        print(f'Paikkamerkkejä luotu: {made}, ylimääräisiä poistettu: {gone}')

    old = {}
    if os.path.exists(MANIFEST):
        try:
            old = json.load(open(MANIFEST, encoding='utf-8')).get('sounds', {})
        except Exception:
            old = {}
    # raakatiedostot nimen (ilman päätettä) mukaan; jos samalla nimellä useampi, oikea (iso) ääni voittaa
    raws = {}
    for f in sorted(os.listdir(RAW)):
        p = os.path.join(RAW, f)
        if not os.path.isfile(p) or f.startswith('.'):
            continue
        n = os.path.splitext(f)[0]
        if n not in raws or os.path.getsize(p) > os.path.getsize(raws[n]):
            raws[n] = p
    sounds, done, skipped, errors, removed = {}, 0, 0, [], 0
    for n, p in sorted(raws.items()):
        dst = os.path.join(OUT, n + '.mp3')
        if os.path.getsize(p) <= PLACEHOLDER_MAX:
            if os.path.exists(dst):
                os.remove(dst)
                removed += 1
            continue
        src_h = sha(p)
        mm = re.match(r'^([a-z_0-9]+?)_(idle|hurt|death|aggro|chase|echo)_(\d+)$', n)
        cid, kind = (mm.group(1), mm.group(2)) if mm else (None, 'idle')
        ai = next((a for c, _, a in creatures() if c == cid), 'hostile')
        if n in old and old[n].get('src') == src_h and old[n].get('pv') == PV and os.path.exists(dst):
            sounds[n] = old[n]
            skipped += 1
            continue
        err, res = process(ff, p, dst, sniff(p), ai, kind)
        if err:
            errors.append(f'{os.path.basename(p)}: {err}')
            continue
        gain, rawd = res
        sounds[n] = {'h': sha(dst, 10), 'src': src_h, 'dur': duration(ff, dst), 'pv': PV, 'gain': gain, 'raw': rawd}
        print(f'  {n}: {sounds[n]["dur"]} s (raaka {rawd} s), vahvistus {gain:+.1f} dB')
        done += 1
    for n, e in sounds.items():
        mm = re.match(r'^([a-z_0-9]+?)_(idle|hurt|death|aggro|chase|echo)_(\d+)$', n)
        if mm and (mm.group(1), mm.group(2)) in KUTSU and e.get('dur', 0) >= KUTSU_MIN:
            e['far'] = 1
        else:
            e.pop('far', None)
    # tarkistusraportti erästä: samat tiedostot eri paikoissa, ylimääräiset oikeat äänet, lyhyet ja kovat vahvistukset
    warn = []
    byh = {}
    for n in sounds:
        byh.setdefault(sounds[n]['src'], []).append(n)
    for h, ns in byh.items():
        if len(ns) > 1:
            warn.append('SAMA TIEDOSTO useassa paikassa: ' + ', '.join(ns))
    expset = set(exp)
    extra = []
    creai = {c: a for c, _, a in creatures()}
    for n in sounds:
        if n not in expset:
            mm = re.match(r'^([a-z_0-9]+?)_(idle|hurt|death|aggro|chase|echo)_(\d+)$', n)
            if mm and mm.group(1) in creai and mm.group(2) in kinds_of(creai[mm.group(1)]):
                extra.append(n)   # v2.11: lisäversio (_4, _5 … tai kuolemaäänen ylimääräinen) – peli käyttää sen
            else:
                warn.append(f'{n}: tuntematon olento tai laji, jota olennolla ei ole (peli ei käytä)')
        g = sounds[n].get('gain')
        if g is not None and abs(g) > 12:
            warn.append(f'{n}: iso vahvistus {g:+.1f} dB (raaka erittäin hiljainen tai kova – tarkista kuuntelemalla)')
        if n.split('_')[-2] == 'hurt' and sounds[n].get('raw', 0) > 3:
            warn.append(f'{n}: osumaäänen raaka on {sounds[n]["raw"]} s pitkä (ulvonta tms.?) – osumaääni leikataan alle 1,2 s; onko oikea paikka?')
        if sounds[n].get('dur', 1) < 0.15:
            warn.append(f'{n}: erittäin lyhyt ({sounds[n]["dur"]} s)')
    # käsitellyt äänet, joiden raaka on kadonnut, poistetaan
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and os.path.splitext(f)[0] not in raws:
            os.remove(os.path.join(OUT, f))
            removed += 1
    for n, e in sounds.items():
        e['f'] = f'{PROJ_A}/valmiit/{n}.mp3'   # v2.16: peli hakee tiedoston tästä polusta (sounds/ + f)
    t_sounds, t_stat, t_warn, t_err = process_toiminnot(ff, init, old)
    warn += t_warn
    errors += t_err
    p_sounds, p_stat, xs, xm = {}, [0, 0, 0], [], []   # v2.24/v2.25 pelaajan äänet (osat 1–3); v2.51 valikot (xm)
    for C in P_CFGS:
        ps, st, pw, pe = process_toiminnot(ff, init, old, C)
        (xm if C.get('xlsx') == 'menu' else xs).append((C['title'], write_list_p(ps, C)))
        p_sounds.update(ps)
        p_stat = [a + b for a, b in zip(p_stat, st)]
        warn += pw
        errors += pe
    write_xlsx(P_XLSX, xs)
    if xm:
        write_xlsx(M_XLSX, xm)
    allsnd = dict(sounds)
    allsnd.update(t_sounds)
    allsnd.update(p_sounds)
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        json.dump({'v': 3, 'sounds': dict(sorted(allsnd.items()))}, f, ensure_ascii=False, indent=1)
        f.write('\n')
    write_list(sounds, raws)
    write_list_t(t_sounds)
    print(f'Pelaaja: käsitelty {p_stat[0]}, ennallaan {p_stat[1]}, poistettu {p_stat[2]}, oikeita ääniä {len(p_sounds)}')
    print(f'Toiminnot: käsitelty {t_stat[0]}, ennallaan {t_stat[1]}, poistettu {t_stat[2]}, oikeita ääniä {len(t_sounds)}')
    print(f'Käsitelty: {done}, ennallaan: {skipped}, poistettu: {removed}, oikeita ääniä yhteensä: {len(sounds)}')
    if extra:
        print('Lisäversiot käytössä (yli paikkamerkkien): ' + ', '.join(sorted(extra, key=natkey)))
    for w in warn:
        print('HUOM', w)
    for e in errors:
        print('VIRHE', e)
    return 1 if errors else 0


def natkey(n):
    """Luonnollinen järjestys: idle_2 ennen idle_10."""
    return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', n)]


def own_versions(cid, kind, have):
    """Kaikki olemassa olevat versionumerot (v2.11: rajaton määrä, _4, _5 …)."""
    pre = f'{cid}_{kind}_'
    return sorted(int(n[len(pre):]) for n in have if n.startswith(pre) and n[len(pre):].isdigit())


# ================================================================ OLENTOJEN TOIMINNOT (v2.16, äänierä B1)
# Ryhmät jalkojen ja koon mukaan; ryhmän olennot jakavat äänet. Raa'at: sounds/olennot_toiminnot/raw/<ryhmä>/<ääni>_<n>.mp3,
# valmiit: …/valmiit/<ryhmä>_valmis/<ääni>_<n>.mp3, manifestin avain t/<ryhmä>/<ääni>_<n>. Puuttuva ääni = hiljaisuus (lainaa vain pomot, käyttäjän päätös).
# Pelin ryhmäjako on audio.js:n TG-taulussa – pidä samana kuin TG_GROUPS:n jäsenet.
SURF = ['ruoho', 'kivi', 'hiekka', 'lumi', 'suo', 'puu', 'jaa', 'pusikko', 'kahlaus', 'uinti']
SURF_FI = {'ruoho': 'ruoho, maa, kangas, nummi', 'kivi': 'vuoret, rakka, luolat ja ulottuvuudet, kivirakennukset', 'hiekka': 'hietaranta',
           'lumi': 'routahuiput', 'suo': 'upposuo, muta', 'puu': 'puurakennukset (lattiat, portaat)', 'jaa': 'Routaluolan jää',
           'pusikko': 'Aarnimetsä: pusikon ja lehvien läpi kulkeminen (välillä oksa rasahtaa, ks. oksa)', 'kahlaus': 'matala vesi',
           'uinti': 'syvä vesi'}
LAND = [x for x in SURF if x not in ('kahlaus', 'uinti')]
def _steps(surfs):
    return [f'askel_{x}' for x in surfs]
COMMON_ATK = ['huitaisu']   # v2.22: osuma → osumat/-kansio (6 kategoriaa), törmäys → tormaykset/-kansio (kevyt/raskas)
# v2.17: pomot jakavat yhteisen pääkansion `pomot/`; jokaisen pomon omassa kansiossa on samat paikat – oma ääni voittaa, muuten lainataan pomot-kansiosta
# v2.21: pomojen askeleet tulevat kaksijalkaisilta (kerrostus, TG_BASE) + tömistys päälle, joten askelpaikkoja ei enää ole
BOSS_EV = ['tomistys', 'kaatuminen'] + COMMON_ATK + ['ryntays_lataus', 'ryntays']
# v2.21 KERROSTUS (käyttäjän päätös): raskaat ja kevyet eläimet, luurangot, kivivartija ja pomot eivät tarvitse omia ääniä jokaiselle
# tapahtumalle. Peli soittaa pohjaryhmän äänen (kaksijalkaiset / nelijalkaiset, sävel ja voimakkuus ryhmän mukaan) ja ryhmän oman
# samannimisen äänen PÄÄLLE, jos sellainen on. Paikkamerkit vain ryhmän omille kerroksille (tömistys, kalina) ja ainutlaatuisille äänille;
# pohjaryhmän ääniä saa lisätä kansioon vapaasti samalla nimellä (soivat päällekkäin). Pidä samana kuin audio.js:n TG_BASE/TG_BASEP.
TG_BASE = {'raskaat_nelijalkaiset': 'nelijalkaiset', 'kevyet_nelijalkaiset': 'nelijalkaiset', 'kevyet_kaksijalkaiset': 'kaksijalkaiset',
           'luurangot': 'kaksijalkaiset', 'kivivartija': 'kaksijalkaiset', 'pomot': 'kaksijalkaiset', 'kalmanvartija': 'kaksijalkaiset',
           'jaatar': 'kaksijalkaiset', 'kalmaherra': 'kaksijalkaiset', 'aarnihirvio': 'kaksijalkaiset'}
TG_BASEP = {'raskaat_nelijalkaiset': (.8, 1), 'kevyet_nelijalkaiset': (1.3, .55), 'kevyet_kaksijalkaiset': (1.5, .45), 'luurangot': (1.05, .8),
            'kivivartija': (.8, 1), 'pomot': (.7, 1), 'kalmanvartija': (.62, 1), 'jaatar': (.75, 1), 'kalmaherra': (.72, 1), 'aarnihirvio': (.68, 1)}
# kerros joka askeleella (soi askeleen kanssa yhtä aikaa; ei uidessa, tömistys ei kahlatessa)
TG_STEP_LAYER = {'raskaat_nelijalkaiset': 'tomistys', 'kivivartija': 'tomistys', 'luurangot': 'kalina', 'pomot': 'tomistys',
                 'kalmanvartija': 'tomistys', 'jaatar': 'tomistys', 'kalmaherra': 'tomistys', 'aarnihirvio': 'tomistys'}
TG_BORROW = {'kalmanvartija': 'pomot', 'jaatar': 'pomot', 'kalmaherra': 'pomot', 'aarnihirvio': 'pomot'}
# v2.22 (käyttäjän päätös): osumaäänet omassa kansiossaan 6 kategoriaan; jokainen olento käyttää yhtä (pelin TG_HIT, audio.js)
HIT_CATS = ['raapaisu', 'purema', 'murskaus', 'sarvet', 'isku', 'nuoli']
HIT_FI = {'raapaisu': ('kynnet raapaisevat (ilves, karhut, Suonäkki)', 'claw scratch hit, slash flesh'),
          'purema': ('purema (sudet, ahma, emakko, porsas, kettu, jänis)', 'bite hit, animal bite snap'),
          'murskaus': ('raskas murskaava isku (kivivartija, Kalmanvartija, Jäätär, Aarnihirviö, Jäätären heittokivi)', 'heavy crush impact, smash hit'),
          'sarvet': ('sarvet tai torahampaat iskevät (peura, poro, hirvi, hiidenhirvi, karju)', 'antler horn hit, ram impact'),
          'isku': ('ase tai nyrkki osuu (hiisi, kalmot, ylimys, Kalmaherra, metso nokkaisee)', 'weapon hit body, punch impact'),
          'nuoli': ('nuoli osuu (jousikalmon nuoli pelaajaan, pelaajan nuoli olentoon)', 'arrow hit flesh, arrow impact thud')}
LOOP_EV = {'palaminen', 'veivaus', 'jarru_luistaa'}   # v3.86 kelan veivaus ja jarrun luisto silmukoiksi (peli plLoop)
_LOOP_EV_OLD = None   # v2.22: silmukat – ei hiljaisuuden leikkausta eikä häivytyksiä; sauma ristihäivytetään (saumaton silmukka)
# v2.23: toimintosilmukat (käyttäjän pyyntö): pitkä raaka saa olla pitkä – käsitellään saumattomaksi silmukaksi (enintään 20 s); peli soittaa
# sitä niin kauan kuin eläin tekee toimintoa (syö, tonkii, nuuhkii) ja pysäyttää pehmeästi, kun toiminto loppuu
WHOLE_LOOP = {'hengastys', 'sydan', 'linnunlaulu'}   # v2.86 linnunlaulu kokonaisena (10 min: peli soittaa suoratoistona)   # v2.76 silmukka kokonaisena (käyttäjä): ei hiljaisuuden leikkausta eikä sauman ristihäivytystä – koko tiedosto toistuu sellaisenaan
ACT_EV = {'syominen_laidun', 'syominen_tonkiminen', 'syominen_rouskutus', 'syominen_nakerrus', 'nuuhkiminen', 'juominen', 'sydan'}   # v2.24 juominen, v2.25 pelaajan sydämen syke (silmukka)
def step_like(ev):
    """v2.23: askelmaiset äänet – kohinanpoisto, vain ensimmäinen tapahtuma (yksi askel), pitkästä nauhoituksesta useita pätkiä."""
    return ev.startswith('askel_') or ev in ('tomistys', 'kalina', 'oksa')
TG_GROUPS = [   # (id, nimi, emoji, jäsenet, tapahtumat, iso)
    ('kaksijalkaiset', 'Kaksijalkaiset', '🦶', ['hiisi', 'suonakki'], _steps(SURF) + ['oksa', 'kaatuminen'] + COMMON_ATK + ['nousu'], False),
    ('luurangot', 'Luurangot', '💀', ['kalmo', 'ylimys'], ['kalina'], False),
    ('nelijalkaiset', 'Nelijalkaiset', '🐾', ['peura', 'poro', 'hirvi', 'karju', 'emakko', 'susi', 'routasusi', 'kalmasusi', 'ilves', 'ahma'],
     _steps(SURF) + ['oksa', 'kaatuminen'] + COMMON_ATK + ['nousu', 'ravistus', 'nuuhkiminen', 'syominen_laidun', 'syominen_tonkiminen', 'syominen_rouskutus', 'juominen'], False),
    ('raskaat_nelijalkaiset', 'Raskaat nelijalkaiset (ei pomoja)', '🐻', ['karhu', 'hiidenkarhu', 'hiidenhirvi'], ['tomistys'], True),
    ('kevyet_nelijalkaiset', 'Kevyet nelijalkaiset', '🐇', ['janis', 'kettu', 'porsas'], ['syominen_nakerrus'], False),
    ('kevyet_kaksijalkaiset', 'Kevyet kaksijalkaiset', '🐦', ['metso'], ['lentoonlahto'], False),
    ('kivivartija', 'Kivivartija', '🪨', ['kivivartija'], ['tomistys'], True),
    ('pomot', 'Pomot – yhteinen pääkansio', '👑', ['vartija', 'jaajattari', 'kalmaherra', 'aarnihirvio'], BOSS_EV, True),
    ('kalmanvartija', 'Kalmanvartija (oma, muuten pomot)', '🗿', ['vartija'], BOSS_EV, True),
    ('jaatar', 'Jäätär (oma, muuten pomot)', '❄️', ['jaajattari'], BOSS_EV, True),
    ('kalmaherra', 'Kalmaherra (oma, muuten pomot)', '🔥', ['kalmaherra'], BOSS_EV, True),
    ('aarnihirvio', 'Aarnihirviö (oma, muuten pomot)', '🌳', ['aarnihirvio'], BOSS_EV, True),
    ('osumat', 'Osumat – kun olento osuu toiseen (esim. pelaajaan) tai nuoli osuu', '💥', ['kaikki'], ['osuma_' + k for k in HIT_CATS], False),
    ('tormaykset', 'Törmäykset – juoksuvauhdissa esteeseen (puu, kivi, seinä)', '🧱', ['kaikki'], ['tormays_kevyt', 'tormays_raskas'], False),
    ('yhteiset', 'Yhteiset (kaikki olennot, sävel koon mukaan)', '🌐', ['kaikki'], ['palaminen', 'kahina', 'loiskahdus'], False),
]
TG_BY = {g[0]: g for g in TG_GROUPS}
# käsittelyprofiili: (yläraja s: tavallinen, iso; häivytys s; tavoite-LUFS). Isoille (iso=True) +2 dB.
T_PROF = {'askel': (.5, .8, .05, -27), 'askel_suo': (.85, 1.0, .3, -27), 'kahlaus': (1.2, 1.5, .15, -25), 'uinti': (1.5, 1.8, .2, -25), 'oksa': (.5, .5, .05, -23),
          'kaatuminen': (1.5, 2.5, .25, -19), 'tormays': (.8, 1.0, .1, -19), 'huitaisu': (.7, 1.0, .1, -21), 'osuma': (.8, 1.0, .1, -17),
          'nousu': (1.5, 2.0, .2, -25), 'kalina': (1.0, 1.0, .15, -27), 'ravistus': (1.5, 1.5, .2, -23), 'nuuhkiminen': (1.5, 1.5, .2, -27),
          'syominen': (2.5, 2.5, .3, -25), 'juominen': (2.5, 2.5, .3, -26), 'lentoonlahto': (2.0, 2.0, .3, -19), 'palaminen': (3.0, 3.0, .15, -24), 'kahina': (1.2, 1.2, .15, -25),
          'loiskahdus': (1.2, 1.5, .2, -21), 'ryntays': (2.0, 2.5, .25, -18), 'tomistys': (.6, .9, .08, -26)}
# v2.25: pelaajan osien äänet (yläraja s, iso, häivytys s, LUFS); puuttuva avain → T_DEF (työkalu ei kaadu uuteen ääneen)
T_PROF.update({'ovi_narina': (.85, .85, .25, -24)})   # v2.87 keskeltä otettu narina: pehmeä loppu oven pysähtyessä
T_PROF.update({'putoaminen_tomahdys': (1.2, 1.2, .2, -19), 'sukellus': (1.5, 1.5, .25, -22), 'pinnalle': (1.5, 1.5, .25, -21), 'nilkka': (1.5, 1.5, .2, -18)})   # v2.67
T_PROF.update({'alastulo': (.6, .8, .08, -24), 'puska': (1.2, 1.2, .15, -24), 'lataus': (.8, .8, .1, -24), 'torjunta': (.8, .8, .1, -19), 'ei': (.6, .6, .08, -21),
               'puu': (3.0, 3.0, .3, -18), 'puu_kaatuu': (8.5, 8.5, .3, -18), 'puu_tomahdys': (2.0, 2.0, .3, -17), 'tukki': (1.2, 1.2, .15, -20), 'kivi': (1.5, 1.5, .2, -19), 'veto': (1.2, 1.2, .1, -24), 'laukaus': (.8, .8, .1, -21),
               'asetus': (1.0, 1.0, .1, -21), 'purku': (1.2, 1.2, .15, -21), 'korjaus': (1.0, 1.0, .1, -21), 'valmistus': (1.5, 1.5, .15, -22),
               'poiminta': (.3, .3, .06, -24),   # v2.30 lyhyemmäksi (0,57 → 0,3 s) ja hiljemmaksi
                'arkku': (1.2, 1.2, .15, -22), 'reppu': (.8, .8, .1, -24), 'rakennusvalikko': (.8, .8, .1, -24), 'kartta': (.8, .8, .1, -24),
               'sulje': (.5, .5, .08, -25), 'siirto': (.6, .6, .08, -25), 'puolitus': (.6, .6, .08, -25), 'kipu': (1.0, 1.0, .1, -18), 'kuolema': (3.0, 3.0, .3, -17), 'sydan': (3.0, 3.0, .2, -22), 'hengastys': (3.0, 3.0, .3, -22),
               'haukkoo': (2.0, 2.0, .2, -21), 'hytina': (2.5, 2.5, .3, -23), 'vatsa': (2.5, 2.5, .3, -24), 'mahakipu': (2.0, 2.0, .2, -21),
               'pahoinvointi': (2.5, 2.5, .3, -21), 'kylla': (2.0, 2.0, .2, -23), 'lammin': (2.5, 2.5, .3, -23), 'levannyt': (2.5, 2.5, .3, -23)})
T_PROF['pusikko'] = (.3, .42, .07, -27)
# v3.05 käyttäjän äänierä (pata, pihka, mokat, F-ihmettely, sulatin, ahjo): kaikki uudet tavallista hiljaisemmiksi (käyttäjä), padan äänet erityisen hiljaisiksi
T_PROF.update({'pata_aloitus': (3.0, 3.0, .6, -26), 'pata_vesi': (3.0, 3.0, .6, -26), 'pata_kiehuu': (5.0, 5.0, .8, -29), 'pata_valmis': (3.5, 3.5, .9, -25),
               'pata_valmis_kansi': (4.0, 4.0, 1.0, -25), 'kansi_auki': (1.5, 1.5, .2, -25), 'kansi_kiinni': (.8, .8, .1, -25),
               'kaiverrus': (1.3, 1.3, .15, -27), 'kulho_kiinni': (1.2, 1.2, .15, -24), 'kulho_taytto': (2.0, 2.0, .4, -25), 'tippa': (1.0, 1.0, .15, -29),
               'vesi_kaato': (2.0, 2.0, .3, -23), 'kirous': (3.0, 3.0, .4, -23), 'vihainen': (3.0, 3.0, .3, -25), 'wow': (1.0, 1.0, .1, -24), 'mmm': (2.0, 2.0, .25, -25),
               'ahjo_valmis': (2.2, 2.2, .3, -23), 'sulatin_valmis': (2.5, 2.5, .5, -24)})   # v2.27 Aarnimetsän askel lyhyemmäksi: raa'an 0,3 s hiljainen häntä pois (kuulosti venyvältä)
T_DEF = (1.5, 1.5, .15, -22)
# v2.50: tiedostokohtainen profiili (käsitellyn nimen mukaan, ohittaa t_prof:n) – puun tömähdykset: _2 pitkä (iso puu) selvällä pitkällä
# häivytyksellä, perus ja _1 lyhyellä häivytyksellä
F_PROF = {'puu_tomahdys_0': (2.4, 2.4, 1.1, -17, 'esin'), 'puu_tomahdys_1': (.8, .8, .22, -17, 'esin'), 'puu_tomahdys_2': (5.2, 5.2, 3.4, -17, 'esin')}   # v2.57 pidempi ja pehmeämpi häivytys
def t_prof(ev, big):
    k = 'kahlaus' if ev == 'askel_kahlaus' else 'uinti' if ev == 'askel_uinti' else 'pusikko' if ev == 'askel_pusikko' else ev if ev in T_PROF else ev.split('_')[0]
    a, b, f, t, *x = T_PROF.get(k, T_DEF)   # v3.73 lisäkentät (käyrä, alkuhäivytys) mukaan
    return (a, b, f, t + (2 if big else 0), *x)
T_SLOTS = 2   # paikkamerkkejä per ääni (_1, _2); lisää _3, _4 … vapaasti
EV_FI = {   # kuvaus ja oletushakusanat (englanniksi)
    'oksa': ('oksa rasahtaa jalan alla (Aarnimetsä, välillä; soi hiljaa, enintään 2 s välein)', 'twig snap, branch crack footstep'),
    'kaatuminen': ('ruumis kaatuu maahan kuollessa', 'body fall thud, animal collapse'),
    'tormays': ('törmää kovassa vauhdissa seinään, puuhun tai kiveen (myös tönäistynä)', 'body impact wall, thud bump'),
    'huitaisu': ('hyökkäyksen viuhahdus iskun hetkellä', 'swipe whoosh, claw swing'),
    'osuma': ('osuu pelaajaan (purema, kynsi, isku)', 'bite impact, claw hit flesh'),
    'nousu': ('nousee makuulta syntyessään (ähkäisy, rapina)', 'creature getting up, rustle grunt'),
    'kalina': ('luut kalisevat joka askeleella (soi askeleen päällä, lyhyt ja hiljainen)', 'bones rattle, skeleton clatter soft'),
    'tomistys': ('matala tömähdys joka askeleella (soi askeleen kanssa yhtä aikaa, lyhyt ja pieni)', 'low thump footstep, heavy stomp, deep impact'),
    'ravistus': ('ravistaa turkin vedestä noustessa', 'dog shake off water, fur shake'),
    'nuuhkiminen': ('nuuhkii uteliaana (kun katsoo sinua)', 'animal sniffing, sniff'),
    'syominen_laidun': ('laiduntaa: repii ja jauhaa ruohoa (peura, poro, hirvi)', 'deer grazing, grass chewing'),
    'syominen_tonkiminen': ('tonkii maata röhkien (karju, emakko, porsas)', 'pig rooting, boar snuffling dirt'),
    'syominen_rouskutus': ('kalvaa raatoa, luu rouskuu (sudet, karhu, ahma)', 'wolf gnawing bone, chewing meat'),
    'syominen_nakerrus': ('nakertaa (jänis)', 'rabbit nibbling, gnawing'),
    'juominen': ('latkii vettä rannalla (silmukka juomisen ajan; kaikki nelijalkaiset, kevyet ja raskaat kerrostuvat)', 'animal drinking water lapping, dog lapping'),
    'ryntays_lataus': ('ryntäyksen lataus: pomo kumartuu ja kerää voimaa (0,6 s ennen syöksyä)', 'monster charge up growl, heavy breath windup'),
    'ryntays': ('ryntäys: raskas syöksy eteenpäin', 'monster charge rush roar, heavy stampede dash'),
    'lentoonlahto': ('lähtee lentoon (siivet räpyttävät)', 'grouse flush, bird wings takeoff flapping'),
    'palaminen': ('liekkien rätinä olennon palaessa (silmukka)', 'fire crackle loop, burning'),
    'kahina': ('juoksee pensaan tai heinikon läpi', 'bush rustle, running through foliage'),
    'loiskahdus': ('menee tai putoaa veteen', 'splash into water, body splash'),
}
STEP_KEYS = {'ruoho': 'footstep grass dirt', 'kivi': 'footstep stone rock', 'hiekka': 'footstep sand', 'lumi': 'footstep snow crunch',
             'suo': 'footstep mud squelch swamp', 'puu': 'footstep wood floor', 'jaa': 'footstep ice', 'pusikko': 'walking through bushes leaves',
             'kahlaus': 'wading water footsteps', 'uinti': 'animal swimming splash paddle'}
G_KEYS = {'kaksijalkaiset': 'small creature', 'luurangot': 'skeleton bony', 'nelijalkaiset': 'animal hooves paws', 'raskaat_nelijalkaiset': 'heavy animal bear', 'pomot': 'giant monster heavy boss',
          'kevyet_nelijalkaiset': 'small animal light', 'kevyet_kaksijalkaiset': 'bird hop light', 'kivivartija': 'stone golem rock',
          'kalmanvartija': 'giant stone heavy boom', 'jaatar': 'ice giant crystal', 'kalmaherra': 'demon lord heavy', 'aarnihirvio': 'giant tree creature wood'}
G_OVER = {('luurangot', 'kaatuminen'): ('luut romahtavat kasaan kuollessa', 'skeleton collapse, bones falling'),
          ('kivivartija', 'kaatuminen'): ('kivet romahtavat kasaan', 'rock golem collapse, stones crumble'),
          ('kalmanvartija', 'kaatuminen'): ('kivenlohkareet putoavat maahan (kova, raskas)', 'huge stones falling, heavy rock impact'),
          ('jaatar', 'kaatuminen'): ('jääkappaleet putoavat ja särkyvät', 'ice chunks fall shatter'),
          ('kalmaherra', 'kaatuminen'): ('panssarin ja luiden palat putoavat', 'armor pieces fall, bones clatter heavy'),
          ('aarnihirvio', 'kaatuminen'): ('puun kappaleet putoavat ja natisevat', 'wood chunks fall, timber crash'),
          ('kalmanvartija', 'huitaisu'): ('valtava kivinen isku viuhuu', 'giant stone swing whoosh heavy'),
          ('kalmanvartija', 'osuma'): ('kivinen nyrkki murskaa', 'heavy stone punch impact'),
          ('kevyet_kaksijalkaiset', 'kaatuminen'): ('lintu putoaa ja höyhenet pöllähtävät', 'bird fall, feathers flutter')}

def t_info(g, ev):
    if ev.startswith('askel_'):
        x = ev[6:]
        big = TG_BY[g][5]
        return (f'askel: {SURF_FI[x]}' + (' – raskas, kuuluu 40 m' if big else ''), f'{STEP_KEYS[x]}, {G_KEYS.get(g, "")}'.strip(', '))
    if (g, ev) in G_OVER:
        return G_OVER[(g, ev)]
    if ev.startswith('osuma_'):
        return HIT_FI[ev[6:]]
    if ev == 'tormays_kevyt':
        return ('tavallinen olento juoksee esteeseen (puu, kivi, seinä) – tömähdys, rasahdus', 'body bump into tree, thud collision light')
    if ev == 'tormays_raskas':
        return ('raskas olento tai pomo juoksee esteeseen (karhu, kivivartija, pomot) – kova rysähdys', 'heavy body crash into tree, big impact thud')
    d, k = EV_FI[ev]
    return d, (f'{k}, {G_KEYS[g]}' if g in G_KEYS else k)

def t_allowed(g):
    """Ryhmän kansioon kelpaavat äänet: omat paikat + kerrostuvan ryhmän pohjaryhmän äänet (soivat pohjaäänen päällä)."""
    evs = list(TG_BY[g][4])
    b = TG_BASE.get(g)
    return evs + [e for e in TG_BY[b][4] if e not in evs] if b else evs

# v2.25 PELAAJAN ÄÄNET KOLMESSA OSASSA (käyttäjän päätös). Jokainen osa on oma projektinsa (raw/<ryhmä>/, valmiit/<ryhmä>_valmis/) ja
# sen äänilista on taulukko AANILISTA_OSA<n>.csv (aukeaa Excelissä / Google Sheetsissä, GitHub näyttää taulukkona). Manifestin avaimet
# p/<ryhmä>/<ääni>_<n> – ryhmien nimet ovat yksilölliset kaikissa osissa. **Yksi paikkamerkki per ääni ilman numeroa** (esim. `mahakipu.mp3`);
# lisäversiot vapaasti `mahakipu_1`, `mahakipu_2` … (peli arpoo kaikista). Numeroton raaka = manifestissa `<ääni>_0`.
# Osa 1 (liike) ja osan 2 osumat saivat aloitusäänet olentojen toimintokansiosta (v2.24).
P_PARTS = [   # (osa, kansio, otsikko, [(ryhmä, nimi, emoji, [(ääni, milloin soi, hakusanat), …]), …])
    (1, 'pelaaja_1_liike', 'Osa 1 – liike', [
        ('askeleet', 'Askeleet', '👣', [(f'askel_{x}', f'askel: {SURF_FI[x]}', STEP_KEYS[x].replace('footstep', 'player footstep')) for x in LAND]
         + [('alastulo', 'hypyn tai pudotuksen alastulo (ilman tätä soi askel)', 'jump landing, land on ground thud'),
            ('putoaminen_tomahdys', 'kova alastulo: aina kun putoamisesta tulee vahinkoa (v2.67)', 'heavy body fall impact, hard landing thud'),
            ('puska', 'kävelet pensaan läpi (heti, enintään 2 s välein) ja satunnaisesti Aarnimetsässä', 'walking through bush rustle, leaves brushing'),
            ('oksa', 'oksa rasahtaa satunnaisesti Aarnimetsässä (enintään 2 s välein)', 'twig snap, branch crack footstep')]),
        ('vesi', 'Vesi', '💧', [('askel_kahlaus', 'kahlaa matalassa vedessä (joka askeleella)', 'wading water footsteps'),
                               ('askel_uinti', 'uintiveto (noin kerran sekunnissa uidessa)', 'swimming stroke splash'),
                               ('loiskahdus', 'menee tai putoaa veteen (kova pudotus = isompi)', 'splash into water, jump into water'),
                               ('sukellus', 'pää menee pinnan alle (v2.67)', 'head going underwater, submerge bubbles'),
                               ('pinnalle', 'pää nousee pinnalle (v2.67)', 'head breaking water surface, emerge splash')])]),
    (2, 'pelaaja_2_toiminnot', 'Osa 2 – toiminnot', [
        ('lyonnit', 'Lyönnit', '⚔️', [('lataus', 'iskun alku: ase vedetään taakse (lataa iskua)', 'weapon swing windup, cloth rustle effort'),
                                     ('huitaisu', 'ase viuhahtaa iskun hetkellä (osui tai ei)', 'sword swing whoosh, weapon swish'),
                                     ('torjunta', 'kilpi tai ase torjuu iskun', 'shield block impact, wooden shield hit')]),
        ('osumat', 'Osumat', '💥', [('osuma_isku', 'miekka, kirves, keihäs, hakku tai nyrkki osuu olentoon', 'sword hit flesh, axe hit body'),
                                   ('osuma_murskaus', 'nuija osuu olentoon', 'club hit, blunt impact body'),
                                   ('osuma_nuoli', 'pelaajan nuoli osuu olentoon', 'arrow hit flesh, arrow impact'),
                                   ('osuma_puu', 'kirves osuu puuhun tai tukkiin', 'axe chop wood, tree chop'),
                                   ('osuma_kivi', 'hakku osuu kiveen tai malmiin', 'pickaxe hit rock, stone mining'),
                                   ('ei_tehoa', 'väärä tai liian heikko työkalu (ei pure)', 'dull hit, tool bounce off'),
                                   ('puu_kaatuu', 'kaatamasi puu kaatuu: narina kaatumisen ajan, loppuu kun puu osuu maahan (pitkä ääni käy, harvoin aloitus keskeltä 0–4 s)', 'tree falling creak, timber'),
                                   ('puu_tomahdys', 'kaatuva puu iskeytyy maahan (myös karhun kaatama; iso puu matalampi, hiljenee etäisyyden mukaan)', 'tree hits ground thud, heavy log impact'),
                                   ('tukki_hajoaa', 'tukki halkeaa puiksi', 'wood log split, wood break'),
                                   ('kivi_hajoaa', 'louhimasi kivi hajoaa', 'rock break, stone crumble')]),
        ('jousi', 'Jousi', '🏹', [('veto', 'jousen veto alkaa (lataa jousta)', 'bow draw, bowstring stretch creak'),
                                 ('laukaus', 'nuoli lähtee', 'bow release, arrow shot twang')]),
        ('rakentaminen', 'Rakentaminen ja valmistus', '🔨', [('asetus', 'rakennusosa asetetaan paikalleen', 'wood placement, hammer build'),
                                                           ('purku', 'purat oman rakennusosan', 'wood dismantle, deconstruct'),
                                                           ('korjaus', 'korjaat rakennusosan', 'hammer repair, nail hammering'),
                                                           ('valmistus', 'valmistat tai parannat esineen', 'crafting sound, workbench craft'),
                                                           ('ahjo_valmis', 'v2.99: esine valmistuu ahjolla (tilalla soi tavallinen valmistus, jos tiedostoa ei ole)', 'blacksmith anvil ding, forge craft complete'),
                                                           ('sulatin_valmis', 'v2.99: sulatusuunista tulee valmis harkko tai lasi (3D, uunin kohdalta)', 'furnace done, metal ingot clink, smelting complete'),
                                                           ('pata_aloitus', 'v3.02: keittopadassa alkaa valmistus (aineet pataan, roiske + sihaus)', 'ingredients dropped into cooking pot, splash, sizzle start'),
                                                           ('pata_vesi', 'v3.05: vesi kaadetaan pataan, kun pataresepti vaatii veden (vesikulho) – soi aloitusäänen sijaan', 'water pouring into iron pot, splash into cauldron'),
                                                           ('pata_kiehuu', 'v3.02: pata kiehuu hiljaa (soi 7–12 s välein kypsymisen aikana)', 'pot simmering, gentle bubbling stew'),
                                                           ('pata_valmis', 'v3.02: ruoka valmis padassa ilman kantta (höyry pöllähtää)', 'stew ready, steam puff, open pot bubbling'),
                                                           ('pata_valmis_kansi', 'v3.02: ruoka valmis kansi päällä (kansi kolisee höyryn paineesta)', 'pot lid rattling from steam, stew ready'),
                                                           ('kansi_kiinni', 'v3.02: padan kansi laitetaan päälle (metallinen kolahdus)', 'iron pot lid placed, metal clank'),
                                                           ('kansi_auki', 'v3.02: padan kansi otetaan pois (raapaisu + höyry)', 'iron pot lid lifted, scrape, steam release')]),
        ('kaytto', 'Keräily ja käyttö', '🎒', [('poiminta', 'poimit esineen maasta tai kasvista', 'item pickup, pick up'),
                                              ('arkku_auki', 'avaat arkun tai hautakasan', 'chest open, wooden lid creak'),
                                              ('arkku_kiinni', 'suljet oman (rakentamasi) arkun', 'chest close, wooden lid shut'),
                                              ('ovi_avaus', 'avaat oven – soi heti painalluksesta (salpa, ensimmäinen nytkähdys)', 'wooden door open, latch click'),
                                              ('ovi_narina', 'oven sarana narisee kääntymisen ajan (animaatio 0,6 s) – avatessa ja sulkiessa', 'door hinge creak, wooden door creak'),
                                              ('ovi_kiinni', 'ovi sulkeutuu – soi kun sulkemisanimaatio loppuu ja ovi osuu karmiin', 'wooden door close, door shut thud'),
                                              ('syominen', 'syöt ruokaa', 'eating food, chewing bite'),
                                              ('juominen', 'juot juoman (myös vesikulhosta)', 'drinking potion, gulp'),
                                              ('vesi_kaato', 'kaadat vesikulhon päällesi ja sammutat tulen', 'pour water bucket splash, fire hiss')]),   # v3.02 pihkan äänet → extra/ (ryhmä pihka)
        ('valikot', 'Valikot', '📜', [('reppu', 'avaat tai suljet repun (Tab) – sama ääni molempiin', 'backpack open, leather bag'),
                                     ('rakennusvalikko', 'avaat rakennusvalikon', 'menu open, tool select'),
                                     ('kartta', 'avaat kartan', 'map unfold, paper rustle'),
                                     ('sulje', 'suljet paneelin', 'menu close, soft click'),
                                     ('siirto', 'nostat tai lasket esineen repussa tai arkussa (valinta, raahaus, siirto)', 'item move inventory, leather shuffle'),
                                     ('puolitus', 'jaat kasan (oikea nappi puolittaa, Shift-slider valitsee määrän)', 'split stack, coins split, item separate')])]),
    (3, 'pelaaja_3_aanet', 'Osa 3 – pelaajan äänet', [
        ('kipu', 'Kipu ja kuolema', '🩸', [('kipu', 'saat osuman (tavallinen)', 'male hurt grunt, pain'),
                                          ('kipu_kova', 'kova osuma (yli 20 % terveydestä)', 'male heavy pain scream'),
                                          ('kipu_tuli', 'palat (toistuu noin 1,6 s välein)', 'burning pain scream'),
                                          ('kipu_hukkuminen', 'hukkut veden alla (toistuu)', 'drowning gurgle, underwater choke'),
                                          ('kipu_nalka', 'nälkä vie terveyttä (toistuu harvoin)', 'weak groan, starving'),
                                          ('kipu_putoaminen', 'putoat korkealta', 'fall damage grunt, landing pain'),
                                          ('nilkka', 'iso putoamisvahinko (yli 25 % terveydestä): nilkka nurin (v2.67)', 'ankle twist crack, sprained ankle pain'),
                                          ('kuolema', 'kuolet', 'male death scream, dying'),
                                          ('kuolema_hukkuminen', 'hukut', 'drowning death, last breath underwater')]),
        ('keho', 'Keho ja tila', '💓', [('sydan', 'sydämen syke: vähäinen terveys tai iso paha olento lähellä (silmukka, kiihtyy)', 'heartbeat loop, heart pounding'),
                                       ('hengastys', 'SILMUKKA: kestävyys loppuu (0 %) → soi kunnes yli 30 %; myös ylikuormassa liikkuessa', 'heavy breathing, out of breath panting loop'),
                                       ('haukkoo_henkea', 'nouset pintaan pitkän sukelluksen jälkeen', 'gasp for air, surface breath'),
                                       ('hytina', 'palelet (märkä tai kylmä yö)', 'shivering cold, teeth chattering'),
                                       ('vatsa_kurisee', 'olet nälkäinen', 'stomach growl, hungry'),
                                       ('mahakipu', 'vatsakipu (ähky) – kouristus', 'stomach ache groan'),
                                       ('pahoinvointi', 'pahoinvointi', 'nausea, retching'),
                                       ('kylla', 'söit itsesi täyteen', 'satisfied sigh, content after meal'),
                                       ('lammin', 'pääset lämpimään (nuotio tai lämmin koti)', 'relieved sigh, warm comfort'),
                                       ('levannyt', 'olet levännyt (levon vaikutus alkaa)', 'refreshed stretch, relaxed exhale')])]),
    (4, 'extra', 'Extra – F-tarkastelu, pihka, mokat ja onkiminen', [   # v2.98 (käyttäjä): F-ihmettely – tyytyväinen ääni esinettä tarkastellessa
        ('f_ihmettely', 'F-ihmettely', '🔍', [('wow', 'F-tarkastelu on kestänyt 2 s: 30 % todennäköisyydellä kerran (tai varmasti, kun hahmo tarkastelee uutta esinettä itsestään) – ihastunut "vau"', 'impressed wow, amazed male voice short'),
                                             ('mmm', 'sama kuin wow (arvotaan wow tai mmm) – tyytyväinen hymähdys', 'satisfied hmm, pleased mmm male voice')]),
        # v3.02 (käyttäjä): pihkankeräyksen äänet samaan extra-kansioon (siirretty pelaaja_2_toiminnot/kaytto:sta) + uusi tipan ääni
        ('pihka', 'Pihkankeräys', '🍯', [('kaiverrus', 'kaiverrat puukolla pihkakuviota puun kaarnaan (toistuu n. 0,55 s välein, 10 s ajan)', 'knife carving bark, wood scraping'),
                                       ('kulho_kiinni', 'sidot kulhon narulla pihkapuuhun tai irrotat sen', 'rope tie, wooden bowl knock'),
                                       ('kulho_taytto', 'täytät puukulhon vedellä veden ääressä', 'bowl scoop water, splash fill'),
                                       ('tippa', 'pihkaa tippuu kulhoon (hiljaa, vain aivan läheltä 6 m, 4–8 s välein)', 'single sticky resin drip into wooden bowl, soft drop')]),
        # v3.04 (käyttäjä): hahmo kiroaa, kun kaatoi vesikulhon vahingossa (F-tarkastelu kääntää kulhon)
        ('moka', 'Mokat', '😬', [('kirous', 'hahmo kiroaa/mutisee harmissaan, kun kaatoi vesikulhon vedet vahingossa (0,45 s roiskeen jälkeen)', 'man muttering curse, annoyed grumble, oops damn short'),
                               ('vihainen', 'Vihainen-tila (20 s kaatuneesta vedestä): ärtynyt tuhahdus/murahdus 5–10 s välein', 'annoyed huff, irritated grunt, angry sigh male short')]),
        # v3.06 (käyttäjä): onkimisen äänet (vastaus 11: sounds/extra/onkiminen)
        ('onkiminen', 'Onkiminen', '🎣', [('heitto', 'heität ongen: vavan vihellys ja siiman suhina', 'fishing rod cast whoosh, line whizz'),
                                        ('loiskahdus', 'koho tai viehe osuu veteen heiton jälkeen (3D, kauempana hiljempaa, sävel vaihtelee)', 'small bobber plop into water'),
                                        ('nykaisy', 'kala nykäisee kohoa (hiljainen, 3D) – myös väsytyksen vedot', 'tiny water bloop, bobber twitch'),
                                        ('tarppays', 'TÄRPPÄÄ: koho sukeltaa (selkeä, 3D)', 'bobber pulled under water, splash plunk'),
                                        ('kelaus', 'kelaat siimaa (lyhyt rätinä ~0,4 s, toistuu kelatessa)', 'fishing reel clicking, ratchet spin short'),
                                        ('siima_katkeaa', 'siima katkeaa väsytyksessä', 'fishing line snap, twang'),
                                        ('saalis', 'kala nousee vedestä ja sätkii', 'fish flopping out of water splash'),
                                        ('roska', 'koukusta nousee jotain muuta kuin kala (saapas, pullo, avain, harkko)', 'item pulled from water, wet clank splash')])]),
]
P_EV = {}
P_CFGS = []
for _n, _proj, _tit, _grs in P_PARTS:
    _g = [(gid, gn, emo, ['pelaaja'], [e[0] for e in evs], False) for gid, gn, emo, evs in _grs]
    for gid, _, _, evs in _grs:
        for e in evs:
            P_EV[(gid, e[0])] = (e[1], e[2])
    _by = {x[0]: x for x in _g}
    P_CFGS.append({'part': _n, 'title': _tit, 'groups': _g, 'by': _by, 'raw': os.path.join(SND, _proj, 'raw'), 'out': os.path.join(SND, _proj, 'valmiit'),
                   'pre': 'p', 'proj': _proj, 'single': True, 'act': {'sydan', 'hengastys'}, 'list': os.path.join(SND, _proj, f'AANILISTA_OSA{_n}.csv'),
                   'allowed': (lambda by: (lambda g: list(by[g][4])))(_by)})
# v2.51 VALIKKOJEN ÄÄNIPROJEKTIT (pelin ulkopuoliset valikot): avaimet m/<ryhmä>/<ääni>, sama käsittely kuin pelaajan osilla
# (yksi numeroton paikkamerkki per ääni, lisäversiot _1, _2 …). Lista sounds/<kansio>/AANILISTA_MENU<n>.csv + sounds/AANILISTA_MENU.xlsx.
M_PARTS = [
    (1, 'menu_1_valikko', 'Menu 1 – napit ja säätimet', [
        ('napit', 'Napit ja valinnat', '🖱️', [('hover', 'viet hiiren napin, välilehden tai valinnan päälle (päävalikko, taukovalikko, asetukset, maailmat, ikkunat)', 'ui hover tick, soft menu blip'),
                                            ('klikkaus', 'painat nappia, välilehteä tai valintaa', 'ui click, menu button press')]),
        ('liukusaatimet', 'Liukusäätimet', '🎚️', [('naputus', 'liikutat liukusäädintä (kaikki säätimet): peli toistaa tätä tiheästi ja hiljaa niin kauan kuin säädin liikkuu – ei kun pidät paikallaan', 'ui slider tick, small tap, ratchet click')]),
        ('esiasetus', 'Esiasetus', '⭐', [('ultra', 'Ultra-esiasetus asetetaan (säädin vapautetaan Ultran kohdalle)', 'magic shimmer, power up chime, epic confirm')]),
        ('extra', 'Extra-grafiikka', '💜', [('extra_paalle', 'valitset Extra-grafiikassa violetin tai punaisen vaihtoehdon (päälle)', 'magic enable, arcane click, energy on'),
                                            ('extra_pois', 'valitset puisen vaihtoehdon (Pois)', 'wooden click, wood knock off')])]),
    (2, 'menu_2_efektit', 'Menu 2 – intro, lataus ja varmistus', [   # v2.52
        ('aloitus', 'Aloitusjakso (ensikäynti)', '🎬', [('studio', 'studiologo (EricStudios & KSPK-tech) ilmestyy – vain ensimmäisellä käynnillä', 'cinematic logo reveal, deep soft impact'),
                                                     ('otsikko', 'HIIDENMAA-kivilogo ilmestyy – vain ensimmäisellä käynnillä (musiikki alkaa samalla, kohta 5)', 'stone title reveal, epic rumble'),
                                                     ('riimusiirtyma', 'riimukehä piirtyy, riimut tavaavat HIIDENMAA, sinetti, leimahdus ja paineaalto', 'magic rune circle, glowing seal, shockwave whoosh')]),
        ('lataus', 'Latausnäyttö', '⏳', [('lataus_valmis', 'riimut leimahtavat valkoisiksi juuri ennen latausnäytön sulkeutumista (aina)', 'rune glow chime, magic flare short')]),
        ('uusi_maailma', 'Uuden maailman intro', '🌍', [('tuuli', 'tuuli korkealla pilvien yllä (silmukka intron ajan, hiipuu lopussa; ohitus = nopea hiipuminen)', 'high altitude wind loop, airy'),
                                                        ('linnut', 'linnut (silmukka intron ajan, hiipuu lopussa)', 'birds ambience loop, distant birdsong'),
                                                        ('pilvet_wuush', 'pilvet aukeavat sivuille (latausnäytön jälkeen)', 'whoosh through clouds, soft air swoosh'),
                                                        ('kamera_laskeutuu', 'kamera syöksyy alas pelaajan luo (intron viimeiset 2 s)', 'dive down whoosh, descending swoosh')]),
        ('taustat', 'Valikon taustakuvat', '🖼️', [('tausta_leiri', 'Öinen leiri -taustakuva: satunnaisesti hiljaa (nuotion rätinä, pöllö …) 5–14 s välein; versiot _1, _2 … arvotaan', 'campfire crackle, owl hoot distant'),
                                                ('tausta_myrsky', 'Myrsky-taustakuva: satunnaisesti hiljaa (ukkonen, sade, tuuli)', 'distant thunder rumble, rain gust'),
                                                ('tausta_ahjo', 'Ahjo yöllä -taustakuva: satunnaisesti hiljaa (vasaran kalahdus, kipinät, palkeet)', 'blacksmith hammer anvil distant, forge bellows')]),
        ('varmistus', 'Varmistusikkunat', '❓', [('varmistus', 'varmistuskysymys avautuu (oletko varma: maailman poisto/vaihto, DEV-työkalut, palautukset, näppäinvaihto …)', 'ui confirm prompt, attention chime soft')])]),
]
for _n, _proj, _tit, _grs in M_PARTS:
    _g = [(gid, gn, emo, ['valikko'], [e[0] for e in evs], False) for gid, gn, emo, evs in _grs]
    for gid, _, _, evs in _grs:
        for e in evs:
            P_EV[(gid, e[0])] = (e[1], e[2])
    _by = {x[0]: x for x in _g}
    P_CFGS.append({'part': _n, 'title': _tit, 'groups': _g, 'by': _by, 'raw': os.path.join(SND, _proj, 'raw'), 'out': os.path.join(SND, _proj, 'valmiit'),
                   'pre': 'm', 'proj': _proj, 'single': True, 'act': {'tuuli', 'linnut'}, 'list': os.path.join(SND, _proj, f'AANILISTA_MENU{_n}.csv'),
                   'allowed': (lambda by: (lambda g: list(by[g][4])))(_by), 'xlsx': 'menu'})
# v2.53 MUSIIKKI (avaimet mu/<ryhmä>/<kappale>_<n>) ja ILMOITUKSET (avaimet i/<ryhmä>/<ääni>_<n>): sama käsittely, omat kansiot ja listat.
BIO_FI = [('meadow', 'rantaniitty', 'Rantaniitty'), ('koivu', 'koivulehto', 'Koivulehto'), ('forest', 'korpimetsa', 'Korpimetsä'), ('suo', 'upposuo', 'Upposuo'),
          ('kangas', 'jakalakangas', 'Jäkäläkangas'), ('aarni', 'aarnimetsa', 'Aarnimetsä'), ('moor', 'kalmanummi', 'Kalmanummi'), ('tunturi', 'tunturikangas', 'Tunturikangas'),
          ('rakka', 'rakka', 'Rakka'), ('mountain', 'kivivuori', 'Kivivuori'), ('peak', 'routahuiput', 'Routahuiput'), ('beach', 'hietaranta', 'Hietaranta'), ('sea', 'meri', 'Meri')]
REALM_FI = [('portal1', 'routaluola', 'Routaluola'), ('portal2', 'kalmankammio', 'Kalmankammio'), ('portal3', 'aarnihauta', 'Aarnihauta')]
MUSIC_EV = {'teema', 'paavalikko', 'lepohetki', 'tauko', 'toivo', 'aurinko', 'herkka', 'yon_rauha', 'yon_uhka', 'vuoristo', 'kalmanummi', 'kalavesi', 'syvyys', 'kammo', 'kammo_rauha', 'syvyyksien_valtiaat', 'vartijan_legenda', 'vartija_puolivali', 'vartijan_voitto', 'ennatyskala', 'lopputekstit', 'valisoitto', 'niittylehto', 'aarniyo'}   # v3.43 käyttäjän kappaleet (stereo, parempi laatu)
AMB_PL = REALM_FI + [('barrow', 'hautakumpu', 'Hautakumpu')]
NAT_BIO = [('korpimetsa', 'Korpimetsä'), ('koivulehto', 'Koivulehto'), ('aarnimetsa', 'Aarnimetsä'), ('upposuo', 'Upposuo'), ('kalmanummi', 'Kalmanummi'), ('rantaniitty', 'Rantaniitty')]   # v2.67 biomien sivuäänet (käyttäjä: metsäiset + niitty)   # v2.61 tunnelmaäänien paikat
X_PARTS = [   # (kansio, etuliite, listan nimi, otsikko, ryhmät)
    # v2.66 MUSIIKKI omassa pääkansiossa music/ (ei sounds/): manifestin polku '../music/valmiit/…' (peli hakee sounds/ + f)
    ('../music', 'mu', 'MUSIIKKILISTA.csv', 'Musiikki', [   # v3.43 soittolistat main.js MUS_POOL (lisäversiot <nimi>_1, _2 … liittyvät samaan soittolistaan)
        ('valikko', 'Valikko ja tauko', '🎵', [('teema', 'Hiidenmaan teema: v3.61 vain pitkässä introssa (alkaa 1 s ennen HIIDENMAA-logoa); myöhemmin päävalikossa harvemmin', 'epic orchestral nordic main theme'),
                                              ('paavalikko', 'v3.61 päävalikon oma kappale: alkaa, kun käynnistyksen latausnäyttö päättyy (lyhyt ja pitkä intro); sen jälkeen päävalikon soittolistassa', 'nordic main menu music, warm orchestral'),
                                              ('lepohetki', 'päävalikko teeman jälkeen (yleisin) ja taukovalikko; maailmassa joskus metsissä ja niityillä', 'calm nordic folk ambient'),
                                              ('tauko', 'taukovalikko (15 s jälkeen, yleisin) ja päävalikko', 'calm pause menu music, soft nordic')]),
        ('maailma', 'Maailma (satunnaisesti: 1/3 musiikkia, 2/3 hiljaisuutta)', '🗺️', [
            ('toivo', 'päivällä niityillä (yleisin), rannoilla; harvoin myös taukovalikossa', 'hopeful nordic folk, sunny meadow'),
            ('aurinko', 'harvinainen: aurinkoinen päivä niityllä tai vuoren huipulla', 'bright sunny nordic music, rare'),
            ('herkka', 'lyhyt herkkä kappale tavallisissa biomeissa (metsät, niityt, suo, kangas, rannat, vuoret)', 'tender short nordic piano folk'),
            ('yon_rauha', 'yöllä, kun on lämmin tai suojassa (nuotio, koti, katos); joskus myös niityillä ja metsissä', 'calm night music, warm campfire'),
            ('yon_uhka', 'yöllä, kun vihollisia jahtaa lähellä (voi alkaa hiljaisuuden keskeltä)', 'dark tense night music, enemies near'),
            ('vuoristo', 'vuoristossa ja tuntureilla (iloinen ja rauhallinen)', 'calm cheerful mountain nordic music'),
            ('kalmanummi', 'Kalmanummella', 'eerie grey moor music'),
            ('kalavesi', 'kalastaessa (voi alkaa hiljaisuuden keskeltä), rannoilla ja merellä', 'calm lake fishing music, nordic'),
            ('niittylehto', 'v3.86 niityt ja vaaleat metsät (Rantaniitty, Koivulehto; harvemmin kangas ja ranta) satunnaisesti, yöllä harvemmin', 'light meadow and birch grove background music, nordic folk'),
            ('aarniyo', 'v3.86 Aarnimetsän öihin (tunnelmallinen ja tumma); ehkä myös, kun tulet ulottuvuudesta pomon kaaduttua hämärässä', 'atmospheric dark night forest music, nordic')]),
        ('ulottuvuudet', 'Ulottuvuudet ja Hautakumpu (alkaa sisään astuessa)', '🌀', [
            ('syvyys', 'ulottuvuuksissa ja Hautakummussa (erityisesti Routaluola)', 'deep stone dark ambient'),
            ('kammo', 'ulottuvuuksissa (erityisesti Kalmankammio ja Aarnihauta) ja Aarnimetsässä', 'scary dark ambient'),
            ('kammo_rauha', 'hiljainen kammo: vain Routaluolassa ja harvoin (v3.47)', 'eerie calm dark ambient')]),
        ('pomot', 'Pomotaistelut', '⚔️', [
            ('syvyyksien_valtiaat', 'ulottuvuuksien pomot (Jäätär, Kalmaherra, Aarnihirviö): alkaa pomon herätessä, toistuu taistelun ajan (v3.48: entinen Vartijan taistelu)', 'epic boss battle music, nordic drums'),
            ('vartijan_legenda', 'Kalmanvartija: alkaa pomon herätessä, toistuu taistelun ajan (v3.48 käyttäjän uusi kappale)', 'legendary epic final boss battle music'),
            ('vartija_puolivali', 'Kalmanvartija alle puolet terveydestä (puuttuessa vartijan_legenda jatkuu)', 'epic final boss battle music, climax'),
            ('vartijan_voitto', 'Kalmanvartija kaatuu: voittokappale soi kerran (v3.61 käyttäjän uusi ~52 s kappale, tyhjä alku pois); sen päätyttyä lopputekstit', 'epic triumphant victory theme, final boss defeated')]),
        ('tapahtumat', 'Tapahtumat', '🏆', [('ennatyskala', 'uusi ennätyskala (saalislappu): lyhyt teema soi kerran loppuun (ei pomotaistelun aikana)', 'short triumphant fishing fanfare, nordic folk, joyful'),
                                        ('lopputekstit', 'v3.61 lopputekstit Kalmanvartijan kaatumisen jälkeen: soi kerran koko kappaleen (lista kestää kappale + 15 s)', 'emotional ending credits music, nordic orchestral, heartfelt'),
                                        ('valisoitto', 'v3.73 lopputekstien välisoitto (enintään ~15 s): The Turning Wheelin ja Enkel Melodin välisen tauon keskelle, taukoa kummallekin puolelle', 'short ambient interlude, nordic, soft sounds')])]),
    ('ilmoitukset', 'i', 'AANILISTA_ILMOITUKSET.csv', 'Ilmoitukset ja löydöt', [
        ('ilmoitukset', 'Ilmoitukset', '💬', [('ilmoitus', 'viesti tai ilmoitus ruudulle (vasen reuna); enintään 0,35 s välein', 'ui notification soft, message pop')]),
        ('biomit', 'Uusi alue löydetty', '🗺️', [('biomi_yhteinen', 'uusi alue löydetty (aluebanneri) – soi, jos alueella ei ole omaa ääntä', 'discovery chime, new area found, mystical reveal')]
         + [(f'biomi_{fi}', f'uusi alue löydetty: {nm} (oma ääni; puuttuessa biomi_yhteinen)', 'discovery chime, ' + nm.lower()) for _, fi, nm in BIO_FI]),
        ('ulottuvuudet', 'Ulottuvuuteen saapuminen', '🌀', [('ulottuvuus_yhteinen', 'saavut ulottuvuuteen ensimmäistä kertaa (ulottuvuuden banneri) – soi, jos ulottuvuudella ei ole omaa ääntä', 'dark realm reveal, ominous magic boom')]
         + [(f'ulottuvuus_{fi}', f'saavut ulottuvuuteen {nm} (oma ääni; puuttuessa ulottuvuus_yhteinen)', 'realm reveal, ' + nm.lower()) for _, fi, nm in REALM_FI])]),
    # v2.61 SÄÄ JA TUNNELMA (avaimet a/<ryhmä>/<ääni>_<n>): silmukat (saumaton, enintään 60 s) + kertaäänet; taso Taustaäänet
    ('saa_ja_tunnelma', 'a', 'AANILISTA_SAA_TUNNELMA.csv', 'Sää ja tunnelma', [
        ('saa', 'Sää (maailmassa)', '🌦️', [('sade', 'SILMUKKA: sade – voimakkuus sateen mukaan, sisällä vaimeampi (loopattava pätkä, 10–60 s)', 'rain loop, steady rain ambience seamless'),
                                          ('tihku', 'SILMUKKA: tihkusade – hiljainen ropina', 'light drizzle loop, soft rain'),
                                          ('myrsky', 'SILMUKKA: myrsky – rankka sade ja puuskittainen tuuli (ukkonen erikseen)', 'storm loop, heavy rain and wind gusts'),
                                          ('tuuli', 'SILMUKKA: tuuli – voimistuu tuulen mukaan (tuulinen sää, kova tuuli)', 'wind loop, strong wind howling seamless'),
                                          ('lumi', 'SILMUKKA: lumisade – pehmeä tuuli ja lumen suhina (vuorilla)', 'snowfall wind loop, soft winter wind'),
                                          ('sumu', 'SILMUKKA: sumu – hiljainen, painostava humina', 'fog ambience loop, eerie quiet drone'),
                                          ('ukkonen', 'SILMUKKA: ukkosen taustajyrinä myrskyn ajan (myrsky-silmukan lisäksi)', 'distant thunder rumble loop, storm background'),
                                          ('salama', 'kertaääni: salaman isku – soi 0–3 s salaman välähdyksen jälkeen (lähellä heti ja kovaa, kaukana viiveellä ja hiljempaa)', 'lightning strike crack, thunder clap close')]),
        ('tunnelma', 'Ulottuvuuksien tunnelma', '🌀', [(f'tunnelma_{fi}', f'SILMUKKA: tunnelmaääni – {nm} (soi koko ajan siellä ollessa)', 'dark ambience loop, ' + nm.lower()) for _, fi, nm in AMB_PL]
         + [('tunnelma_vedenalla', 'SILMUKKA: veden alla (kamera pinnan alla) – sään ja muun tunnelman äänet vaimenevat', 'underwater ambience loop, muffled')]),
        ('luonto', 'Luonnon äänet (maailmassa)', '🐦', [('linnunlaulu', 'SILMUKKA, satunnaiset jaksot: päivällä, tyyni tai heikko tuuli, ei sadetta, ei vuorilla', 'birdsong forest morning loop, gentle'),
                                                ('heinasirkat', 'SILMUKKA, satunnaiset jaksot: yöllä, ei sadetta eikä lunta, ei vuorilla tai tuntureilla', 'crickets night loop, summer night'),
                                                ('puiden_humina', 'SILMUKKA, satunnaiset jaksot: metsissä tuulisella säällä (lehvistön kohina)', 'wind through trees leaves rustle loop')]),
        ('ranta', 'Ranta (maailmassa)', '🌊', [('aallot_rauhallinen', 'SILMUKKA: rauhalliset aallot lyövät rantaan – soi rannan lähellä tyynellä tai heikolla tuulella (kamera veden alla: 20 %)', 'calm waves lapping shore loop, gentle surf'),
                                             ('aallot_kovat', 'SILMUKKA: kovat aallot lyövät rantaan – tuulisella säällä ja myrskyssä rannan lähellä (kamera veden alla: 20 %)', 'big waves crashing on shore loop, rough surf')]),
        ('biomit', 'Biomien sivuäänet (hiljaa taustalla)', '🌲', [(f'{fi}_{t}', f'SILMUKKA, satunnaiset jaksot: {nm} – {"päivällä" if t == "paiva" else "yöllä"} (lajien hiljaiset äänet)', f'quiet ambient wildlife loop, {nm.lower()} {"day" if t == "paiva" else "night"}')
                                                              for fi, nm in NAT_BIO for t in ('paiva', 'yo')]),
        ('satunnaiset', 'Satunnaiset tunnelmaäänet', '🎲', [('satunnainen_yhteinen', 'kertaääni 10–40 s välein ulottuvuuksissa ja Hautakummussa – soi, jos paikalla ei ole omaa ääntä', 'eerie distant sound, dungeon creak, distant moan')]
         + [(f'satunnainen_{fi}', f'kertaääni 10–40 s välein: {nm} (oma; puuttuessa satunnainen_yhteinen)', 'eerie distant sound, ' + nm.lower()) for _, fi, nm in AMB_PL]
         + [('valas', 'v3.86 kertaääni: meressä veden alla satunnaisesti – valas ääntelee pelottavasti kaukaa (ei järvissä)', 'distant whale call underwater, eerie')])]),
]
AMB_LOOPS = {'sade', 'tihku', 'myrsky', 'tuuli', 'lumi', 'sumu', 'ukkonen', 'tunnelma_vedenalla'} | {f'tunnelma_{fi}' for _, fi, _ in AMB_PL}
AMB_LOOPS |= {'linnunlaulu', 'aallot_rauhallinen', 'aallot_kovat'} | {f'{fi}_{t}' for fi, _ in NAT_BIO for t in ('paiva', 'yo')}   # v2.86 heinäsirkat ja puiden humina pätkiksi (SPLIT_EV / CHUNK_EV), ranta silmukoiksi   # v2.67 luonto ja biomien sivuäänet   # v2.67 ukkonen ja vedenalainen silmukoiksi
X_ACT = {'saa_ja_tunnelma': AMB_LOOPS}   # v2.61 silmukat (saumaton sauma, ei hiljaisuuden leikkausta)
LONG_LOOP = {e: 60.0 for e in AMB_LOOPS}   # v2.61 silmukan enimmäispituus (muuten 20 s)
LONG_LOOP['tunnelma_vedenalla'] = 170.0   # v2.67 käyttäjän valmis 2 min 40 s silmukka kokonaan
for _proj, _pre, _list, _tit, _grs in X_PARTS:
    _g = [(gid, gn, emo, ['peli'], [e[0] for e in evs], False) for gid, gn, emo, evs in _grs]
    for gid, _, _, evs in _grs:
        for e in evs:
            P_EV[(gid, e[0])] = (e[1], e[2])
    _by = {x[0]: x for x in _g}
    P_CFGS.append({'part': 0, 'title': _tit, 'groups': _g, 'by': _by, 'raw': os.path.join(SND, _proj, 'raw'), 'out': os.path.join(SND, _proj, 'valmiit'),
                   'pre': _pre, 'proj': _proj, 'single': True, 'act': X_ACT.get(_proj, set()), 'list': os.path.join(SND, _proj, _list),
                   'allowed': (lambda by: (lambda g: list(by[g][4])))(_by), 'xlsx': 'menu'})
# v3.85 KALASTUS (sounds2/kalastus): avaimet p/kalastus/<ääni>_<n> (peli: tkSnd → plSnd('kalastus', ääni)). Paikkamerkit suoraan raw/-kansiossa
# ('flat': ei ryhmäkansiota), valmiit sounds2/kalastus/valmiit/kalastus_valmis/, manifestin polku '../sounds2/kalastus/valmiit/…'.
KAL_EV = [('pakki_auki', 'kalastuspakki tai Kalastajan pöytä avataan', 'wooden box latch open, lid creak', (1.2, -22)),
          ('pakki_kiinni', 'pakki suljetaan / lasketaan maahan tai pöydälle', 'wooden lid close, box thud', (1.2, -22)),
          ('sivun_kaanto', 'kalakirjan sivun käännös', 'book page turn, paper rustle', (.8, -24)),
          ('perkaus', 'kalojen perkaus pöydällä', 'knife cutting fish, wet slap', (1.5, -22)),
          ('virveli_kelaus', 'virvelin kelaus (v3.86 puuttuessa veivaus)', 'fishing reel winding whirr', (.6, -24)),
          ('virveli_heitto', 'virvelin heitto (v3.86 puuttuessa lyönnin huitaisu)', 'fishing rod cast swish, reel spin', (1.2, -21)),
          ('siiman_vaihto', 'siiman vaihto (pöytä tai kenttä)', 'fishing line tighten, knot tying', (1.5, -23)),
          ('koukun_vaihto', 'koukun, kelan, kohon tai vieheen vaihto', 'small metal click, tackle snap', (.6, -23)),
          ('mato_koukkuun', 'mato laitetaan koukkuun (E) (v3.86 puuttuessa hiljainen käden pyyhkäisy)', 'small wet squish', (.8, -24)),
          ('kala_satkii', 'kala sätkii koukussa noston jälkeen (3 s)', 'fish tail flapping', (3.0, -22)),
          ('eka_onki', 'ensimmäisen ongen wow-ilmoitus (v3.86 hiljaisempi + alipäästö FILT_EV)', 'short celebratory jingle', (4.0, -27)),
          ('veivaus', 'v3.86 SILMUKKA: kelan kampi pyörii kelatessa (myös virveli_kelaus ja onkiminen/kelaus soittavat tätä)', 'reel crank clicking, gears', (8.0, -26)),
          ('kelan_raikka', 'kala vetää siimaa kelalta (v3.86 puuttuessa jarru_luistaa)', 'fishing reel drag ratchet buzz', (1.5, -22)),
          ('kala_rimpuilee', 'kala sätkii maassa (hypähdys)', 'wet fish slap on ground', (.8, -22)),
          ('kala_pomppii', 'pudonnut kala osuu maahan (v3.86 pätkät, hiljaa)', 'soft wet thud', (.6, -29)),
          ('lappu_liuku', 'saalislappu liukuu ruudulle', 'paper slide whoosh', (.8, -25)),
          ('koukun_irrotus', 'syvälle niellyt koukku irtoaa (minipeli onnistuu)', 'small click, relief', (1.2, -22)),
          ('koukku_syvalla', 'koukku syvällä kalan kurkussa (minipeli alkaa / uusi yritys)', 'short tense sting', (2.5, -21)),
          ('viehe_pohjaan', 'viehe koskettaa pohjaa', 'muffled underwater knock', (.6, -24)),
          ('viehe_maahan', 'koho tai viehe putoaa maalle', 'small thud on grass', (.6, -24)),
          ('kala_karkuun', 'pudonnut kala pomppii veteen ja ui pois (hiljaa)', 'splash, tail slap water', (2.7, -27)),
          ('vapautus', 'kala vapautetaan veteen (E)', 'soft water splash release', (1.5, -22)),
          ('koho_nykii', 'kala näykkii kohoa (pieni nykäys, renkaat)', 'tiny water plop', (.6, -24)),
          ('siima_kiristyy', 'siima ylikuormassa väsytyksessä (toistuu)', 'fishing line strain creak, rod groan', (1.2, -23)),
          ('kala_loiskii', 'kala ravistelee päätään pinnassa', 'fish splash, tail slap surface', (1.2, -21)),
          ('jarru_luistaa', 'v3.86 SILMUKKA: jarru luistaa, räikkä pärisee kalan syöksyssä (sävel ja voimakkuus vedon mukaan)', 'reel drag slipping buzz', (8.4, -24)),
          ('jarru_nykii', 'v3.86 jarru nykäisee luistamaan (eri nopeuksilla ja voimilla, kun luisto alkaa)', 'reel drag ratchet burst', (1.6, -24))]
for _e, _m, _k, (_L, _lu) in KAL_EV:
    P_EV[('kalastus', _e)] = (_m, _k)
    T_PROF[_e] = (_L, _L, min(.3, round(_L / 8, 2)), _lu)
_g = [('kalastus', 'Kalastus', '🎣', ['pelaaja'], [e[0] for e in KAL_EV], False)]
_by = {x[0]: x for x in _g}
P_CFGS.append({'part': 0, 'title': 'Kalastus (sounds2)', 'groups': _g, 'by': _by, 'raw': os.path.join(ROOT, 'sounds2', 'kalastus', 'raw'), 'out': os.path.join(ROOT, 'sounds2', 'kalastus', 'valmiit'),
               'pre': 'p', 'proj': '../sounds2/kalastus', 'single': True, 'flat': True, 'act': set(), 'list': os.path.join(ROOT, 'sounds2', 'kalastus', 'AANILISTA_KALASTUS.csv'),   # v4.40 ei silmukoita: eka_onki ja koukku_syvalla ovat kertaääniä (act = silmukka → loppu ristihäivytettiin alkuun, KORJAUKSET 194)
               'allowed': (lambda by: (lambda g: list(by[g][4])))(_by), 'xlsx': 'menu'})
# v4.65 MAANMUOKKAUS (sounds2/maa): avaimet p/maa/<ääni>_<n> (peli: actions.js terraFx/terraNo). Puuttuessa varaäänet audio.js PL_ALIAS.
MAA_EV = [('lapio_kaivaa', 'lapio vasen: kuoppa', 'shovel digging dirt, soil scoop', (.9, -22)),
          ('lapio_polku', 'lapio oikea: polku', 'shovel scraping dirt flat, pat', (.9, -23)),
          ('kuokka_nostaa', 'kuokka vasen: maata nostetaan', 'hoe hitting soil, dirt pile', (.9, -22)),
          ('kuokka_tasoittaa', 'kuokka oikea: maan palautus', 'raking soil and grass', (.9, -24)),
          ('lapio_kallio', 'lapio osuu kallioon tai kovaan pohjaan', 'shovel clang on rock, metal scrape stone', (.7, -22))]
for _e, _m, _k, (_L, _lu) in MAA_EV:
    P_EV[('maa', _e)] = (_m, _k)
    T_PROF[_e] = (_L, _L, min(.3, round(_L / 8, 2)), _lu)
_g = [('maa', 'Maanmuokkaus', '⛏️', ['pelaaja'], [e[0] for e in MAA_EV], False)]
_by = {x[0]: x for x in _g}
P_CFGS.append({'part': 0, 'title': 'Maanmuokkaus (sounds2)', 'groups': _g, 'by': _by, 'raw': os.path.join(ROOT, 'sounds2', 'maa', 'raw'), 'out': os.path.join(ROOT, 'sounds2', 'maa', 'valmiit'),
               'pre': 'p', 'proj': '../sounds2/maa', 'single': True, 'flat': True, 'act': set(), 'list': os.path.join(ROOT, 'sounds2', 'maa', 'AANILISTA_MAA.csv'),
               'allowed': (lambda by: (lambda g: list(by[g][4])))(_by), 'xlsx': 'menu'})
# v4.85 INTRO (sounds2/intro): introvideosta peliin tuodut CC0-äänet, avaimet p/intro/<ääni>_<n> (peli: audio.js introSnd). TARKOITUKSELLA OMASSA PAIKASSAAN: kaikki saa pois
# kerralla poistamalla kansion sounds2/intro ja ajamalla tämän työkalun (ohje sounds2/intro/POISTO.md). Peli toimii ilman niitä (hiljaisuus).
INTRO_EV = [('rajahdys', 'pahuus herää uuteen kierrokseen: räjähdys ja pölyaalto (Mega ja Giga)', 'explosion, dust wave rumble', (8.0, -19)),
            ('kalmo_maasta', 'luuranko kaivautuu maasta Kalmanummella', 'digging out of dirt, soil', (3.2, -23)),
            ('riimut', 'riimukivi luetaan: riimut syttyvät', 'magic runes ignite, gong shimmer', (5.5, -23)),
            ('kivikarhu', 'kivikarhu herää', 'soil falling, heartbeat', (4.6, -20)),
            ('jattikasi', 'jättikäsi meressä', 'deep underwater hit, gong, heartbeat', (7.4, -21)),
            ('syksy', 'syksy alkaa', 'dry leaves, twig snap', (3.6, -26)),
            ('kevat', 'kevät alkaa', 'snow melting, drips', (4.4, -27)),
            ('aarre', 'kivikarhun aarre', 'coins, treasure', (4.4, -23))]
# v4.85 TARINA (sounds2/tarina): paikkamerkit uusille kohtauksille, käyttäjä tuo äänet
TARINA_EV = [('heraaminen', 'hahmo herää sängystä tai kuoleman jälkeen (hengenveto, vaatteiden kahina)', 'waking up gasp, deep breath, cloth rustle', (2.2, -25)),
             ('saikahdys', 'hahmo säikähtää salamaa', 'startled gasp, short breath in', (.8, -26)),
             ('valopatsas', 'SILMUKKA: vihreän valopatsaan humina alttarilla', 'mystic energy beam hum loop', (12.0, -27)),
             ('kivikarhu_uni', 'kivikarhu hengittää unissaan (hiljaa)', 'huge animal sleeping breath, low', (4.0, -28)),
             ('susi_kierto', 'susi murisee kiertäessään saarrettua pelaajaa', 'wolf low growl circling', (2.5, -25))]
for _p, _t, _emo, _EV, _csv in (('intro', 'Intro (sounds2, CC0)', '🎬', INTRO_EV, 'AANILISTA_INTRO.csv'), ('tarina', 'Tarina (sounds2)', '📜', TARINA_EV, 'AANILISTA_TARINA.csv')):
    if not os.path.isdir(os.path.join(ROOT, 'sounds2', _p)):
        continue
    for _e, _m, _k, (_L, _lu) in _EV:
        P_EV[(_p, _e)] = (_m, _k)
        T_PROF[_e] = (_L, _L, min(.5, round(_L / 8, 2)), _lu)
    _g = [(_p, _t.split(' (')[0], _emo, ['peli'], [e[0] for e in _EV], False)]
    _by = {x[0]: x for x in _g}
    P_CFGS.append({'part': 0, 'title': _t, 'groups': _g, 'by': _by, 'raw': os.path.join(ROOT, 'sounds2', _p, 'raw'), 'out': os.path.join(ROOT, 'sounds2', _p, 'valmiit'),
                   'pre': 'p', 'proj': '../sounds2/' + _p, 'single': True, 'flat': True, 'act': {'valopatsas'} & {e[0] for e in _EV}, 'list': os.path.join(ROOT, 'sounds2', _p, _csv),
                   'allowed': (lambda by: (lambda g: list(by[g][4])))(_by), 'xlsx': 'menu'})
T_PROF.update({e: (900.0, 900.0, 1.5, -20) for e in MUSIC_EV})   # v2.66 musiikki
T_PROF['valisoitto'] = (900.0, 900.0, 1.5, -26, 'qsin', 0.8)   # v3.73 käyttäjä: välisoitto hiljaisempi (−6 dB) ja häivytykset molempiin päihin (alku 0,8 s, loppu 1,5 s; ääntä ~6,6 s)
T_PROF.update({'ilmoitus': (.8, .8, .1, -25),
               'tausta_leiri': (900.0, 900.0, 1.0, -28), 'tausta_myrsky': (900.0, 900.0, .05, -26), 'tausta_ahjo': (3.0, 3.0, .4, -28)})   # v2.86 leiri kokonaisena (suoratoisto), myrsky ilman leikkausta
T_PROF.update({e: (3.0, 3.0, .5, -21) for e in ['biomi_yhteinen'] + [f'biomi_{fi}' for _, fi, _ in BIO_FI]})
T_PROF.update({e: (15.0, 15.0, 3.0, -20) for e in ['ulottuvuus_yhteinen'] + [f'ulottuvuus_{fi}' for _, fi, _ in REALM_FI]})   # v2.66: 4 → 15 s (käyttäjän ääni hiipuu luonnollisesti ~15 s)
T_PROF.update({e: (60.0, 60.0, .3, -24) for e in AMB_LOOPS})   # v2.61 sää- ja tunnelmasilmukat
T_PROF['tunnelma_vedenalla'] = (170.0, 170.0, .3, -24)
T_PROF['valas'] = (8.0, 8.0, 1.2, -24)   # v3.86
T_PROF.update({'salama': (900.0, 900.0, .05, -17)})   # v2.86 ei rajaa (kaiku kokonaan), loppuun vain 50 ms naksahduksen esto
T_PROF.update({'heinasirkat': (.6, .6, .03, -26), 'puiden_humina': (24.0, 24.0, 3.0, -26)})   # v2.86 pätkät   # v2.67 salaman isku (kertaääni)
T_PROF.update({e: (50.0, 50.0, 1.5, -26) for e in ['satunnainen_yhteinen'] + [f'satunnainen_{fi}' for _, fi, _ in AMB_PL]})   # v2.67: 6 → 50 s (käyttäjän valmiit pitkät äänet kokonaan)
T_PROF.update({'studio': (4.0, 4.0, .6, -20), 'otsikko': (4.5, 4.5, .7, -19), 'riimusiirtyma': (5.0, 5.0, .8, -19), 'lataus_valmis': (2.5, 2.5, .5, -21),
               'tuuli': (20.0, 20.0, .3, -25), 'linnut': (20.0, 20.0, .3, -27), 'pilvet_wuush': (3.0, 3.0, .5, -21), 'kamera_laskeutuu': (3.0, 3.0, .5, -21),
               'varmistus': (1.2, 1.2, .2, -22)})   # v2.52 menu 2
T_PROF.update({'hover': (.3, .3, .05, -29), 'klikkaus': (.4, .4, .06, -24), 'naputus': (.12, .12, .02, -27), 'ultra': (3.0, 3.0, .5, -20),
               'extra_paalle': (1.5, 1.5, .25, -22), 'extra_pois': (.8, .8, .12, -24)})
T_CFG = {'groups': TG_GROUPS, 'by': TG_BY, 'raw': RAW_T, 'out': OUT_T, 'pre': 't', 'proj': PROJ_T, 'allowed': lambda g: t_allowed(g)}

def write_list_p(sounds, C):
    """v2.25: osan äänilista taulukkona (CSV, UTF-8 BOM → Excel ja Google Sheets näyttävät ä:t ja emojit; GitHub näyttää taulukkona)."""
    rows = [['Nro', 'Ryhmä', 'Ääni (tiedostonimi)', 'Tila', 'Tiedostot nyt', 'Milloin soi', 'Hakusanat (englanniksi)']]
    i = 0
    for gid, gn, emo, _, evs, _ in C['groups']:
        for ev in evs:
            i += 1
            pre = f'{C["pre"]}/{gid}/{ev}_'
            nums = sorted(int(n[len(pre):]) for n in sounds if n.startswith(pre) and n[len(pre):].isdigit())
            parts = [x for x in nums if x >= 100]
            nums = [x for x in nums if x < 100]
            if nums:
                st = f'✅ valmis ({len(nums)})'
                files = ', '.join(ev if x == 0 else f'{ev}_{x}' for x in nums) + (f' (+{len(parts)} pätkää)' if parts else '')
            else:
                st = '⬜ puuttuu'
                files = f'lisää: {ev}.mp3'
            d, k = P_EV.get((gid, ev), ('', ''))
            rows.append([str(i), f'{emo} {gn}', ev, st, files, d, k])
    with open(C['list'], 'w', encoding='utf-8-sig', newline='') as f:
        csv.writer(f).writerows(rows)
    return rows

P_XLSX = os.path.join(SND, 'AANILISTA_PELAAJA.xlsx')
M_XLSX = os.path.join(SND, 'AANILISTA_MENU.xlsx')   # v2.51
def write_xlsx(path, sheets):
    """v2.25: kevyt .xlsx ilman lisäkirjastoja (Excel, LibreOffice, Google Sheets): jokainen osa omalla välilehdellään, otsikkorivi
    lukittu ja tumma, ✅-rivit vihreät, ⬜-rivit harmaat, sarakeleveydet ja suodatin. sheets = [(nimi, rivit)]."""
    import zipfile
    from xml.sax.saxutils import escape
    def col(i):
        return chr(65 + i)
    W = [6, 24, 22, 15, 38, 58, 40]
    def sheet(rows):
        out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
               '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>',
               '<cols>' + ''.join(f'<col min="{i + 1}" max="{i + 1}" width="{w}" customWidth="1"/>' for i, w in enumerate(W)) + '</cols><sheetData>']
        for r, row in enumerate(rows, 1):
            st = 1 if r == 1 else 2 if row[3].startswith('✅') else 3
            out.append(f'<row r="{r}"' + (' ht="22" customHeight="1"' if r == 1 else '') + '>' + ''.join(
                f'<c r="{col(i)}{r}" t="inlineStr" s="{st}"><is><t xml:space="preserve">{escape(v)}</t></is></c>' for i, v in enumerate(row)) + '</row>')
        out.append(f'</sheetData><autoFilter ref="A1:{col(len(rows[0]) - 1)}{len(rows)}"/></worksheet>')
        return ''.join(out)
    styles = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
              '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'
              '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
              '<fill><patternFill patternType="solid"><fgColor rgb="FF4A3524"/></patternFill></fill>'
              '<fill><patternFill patternType="solid"><fgColor rgb="FFDCEFD6"/></patternFill></fill>'
              '<fill><patternFill patternType="solid"><fgColor rgb="FFF1EFEA"/></patternFill></fill></fills>'
              '<borders count="2"><border/><border><bottom style="thin"><color rgb="FFC8C2B6"/></bottom></border></borders>'
              '<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/>'
              '<xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf>'
              '<xf fillId="3" borderId="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>'
              '<xf fillId="4" borderId="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
    n = len(sheets)
    ct = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
          + ''.join(f'<Override PartName="/xl/worksheets/sheet{i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(n)) + '</Types>')
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    wb = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
          'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
          + ''.join(f'<sheet name="{escape(nm)}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i, (nm, _) in enumerate(sheets)) + '</sheets>'
          '<definedNames>' + ''.join(f'<definedName name="_xlnm._FilterDatabase" localSheetId="{i}" hidden="1">\'{escape(nm)}\'!$A$1:$G${len(rw)}</definedName>' for i, (nm, rw) in enumerate(sheets)) + '</definedNames></workbook>')
    wrels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
             + ''.join(f'<Relationship Id="rId{i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i + 1}.xml"/>' for i in range(n))
             + f'<Relationship Id="rId{n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        def zi(name):   # kiinteä aika → sama sisältö = sama tiedosto (git ei näe turhaa muutosta)
            i = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            i.compress_type = zipfile.ZIP_DEFLATED
            return i
        for name, data in [('[Content_Types].xml', ct), ('_rels/.rels', rels), ('xl/workbook.xml', wb), ('xl/_rels/workbook.xml.rels', wrels), ('xl/styles.xml', styles)]:
            z.writestr(zi(name), data)
        for i, (_, rw) in enumerate(sheets):
            z.writestr(zi(f'xl/worksheets/sheet{i + 1}.xml'), sheet(rw))

def t_expected():
    return [f't/{g}/{ev}_{n}' for g, _, _, _, evs, _ in TG_GROUPS for ev in evs for n in range(1, T_SLOTS + 1)]

def process_toiminnot(ff, init, old, C=None):
    """Toimintoäänet: paikkamerkit (--init), käsittely ryhmäkansioittain, poistot. Palauttaa (äänet, (tehty, ennallaan, poistettu), huom, virheet).
    v2.24: C = projektin asetukset (T_CFG olennot_toiminnot, P_CFG pelaaja_toiminnot) – sama käsittely kaikille toimintoprojekteille."""
    C = C or T_CFG
    GROUPS, BY, RAWD, OUTD, PRE, PROJ = C['groups'], C['by'], C['raw'], C['out'], C['pre'], C['proj']
    odir = lambda g: os.path.join(OUTD, g + VALMIS)
    warn, errors, sounds = [], [], {}
    done = skipped = removed = 0
    if init:
        with tempfile.TemporaryDirectory() as td:
            ph = os.path.join(td, 'ph.mp3')
            make_placeholder(ff, ph)
            made = dropped = 0
            for g, _, _, _, evs, _ in GROUPS:
                d = RAWD if C.get('flat') else os.path.join(RAWD, g)   # v3.85 flat: tiedostot suoraan raw/-kansiossa
                os.makedirs(d, exist_ok=True)
                for f in sorted(os.listdir(d)):   # v2.21: paikkamerkki äänelle, jota ryhmällä ei enää ole (kerrostus) → pois; oikeat äänet jäävät
                    fp, mm2 = os.path.join(d, f), re.match(r'^(.+)_(\d+)\.mp3$', f)
                    if mm2 and mm2.group(1) not in evs and os.path.getsize(fp) <= PLACEHOLDER_MAX:
                        os.remove(fp)
                        dropped += 1
                if C.get('single'):   # v2.25: yksi numeroton paikkamerkki per ääni; numeroidut paikkamerkit pois, paikkamerkki pois jos oikea ääni on
                    for ev in evs:
                        fs = [f for f in os.listdir(d) if re.match(rf'^{re.escape(ev)}(_\d+)?\.mp3$', f)]
                        real = [f for f in fs if os.path.getsize(os.path.join(d, f)) > PLACEHOLDER_MAX]
                        for f in fs:
                            if f not in real and (f != f'{ev}.mp3' or real):
                                os.remove(os.path.join(d, f))
                                dropped += 1
                        if not real and not os.path.exists(os.path.join(d, f'{ev}.mp3')):
                            shutil.copyfile(ph, os.path.join(d, f'{ev}.mp3'))
                            made += 1
                    continue
                have = {os.path.splitext(f)[0] for f in os.listdir(d)}
                for ev in evs:
                    for n in range(1, T_SLOTS + 1):
                        if f'{ev}_{n}' not in have:
                            shutil.copyfile(ph, os.path.join(d, f'{ev}_{n}.mp3'))
                            made += 1
            print(f'Toimintojen paikkamerkkejä luotu: {made}' + (f', vanhentuneita poistettu: {dropped}' if dropped else ''))
    if not os.path.isdir(RAWD):
        return sounds, (0, 0, 0), warn, errors
    raws = {}
    for g in ([GROUPS[0][0]] if C.get('flat') else sorted(os.listdir(RAWD))):
        d = RAWD if C.get('flat') else os.path.join(RAWD, g)
        if not os.path.isdir(d):
            continue
        if g not in BY:
            warn.append(f'{PROJ}/{g}: tuntematon ryhmäkansio (ei käytetä)')
            continue
        for f in sorted(os.listdir(d)):
            p = os.path.join(d, f)
            if not os.path.isfile(p) or f.startswith('.'):
                continue
            n = f'{PRE}/{g}/{os.path.splitext(f)[0]}'
            if n not in raws or os.path.getsize(p) > os.path.getsize(raws[n]):
                raws[n] = p
    for n, p in sorted(raws.items(), key=lambda kv: natkey(kv[0])):
        _, g, base = n.split('/')
        mm = re.match(r'^(.+)_(\d+)$', base)
        if C.get('single') and (not mm or mm.group(1) not in C['allowed'](g)) and base in C['allowed'](g):   # v2.25: numeroton = <ääni>_0
            base = base + '_0'
            mm = re.match(r'^(.+)_(\d+)$', base)
        dst = os.path.join(odir(g), base + '.mp3')
        if os.path.getsize(p) <= PLACEHOLDER_MAX:
            if os.path.exists(dst):
                os.remove(dst)
                removed += 1
            continue
        if not mm or mm.group(1) not in C['allowed'](g):
            warn.append(f'{n}: tuntematon ääni ryhmälle {g} (peli ei käytä) – sallitut: {", ".join(C["allowed"](g))}')
            continue
        ev = mm.group(1)
        src_h = sha(p)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        big_ev = BY[g][5] or ev.endswith('_raskas')
        mode = 'act' if ev in C.get('act', ACT_EV) else 'step' if step_like(ev) else None if ev in LOOP_EV else 'best'   # v2.28: pelaajalla silmukka vain sydän (ei juominen)
        # v2.23: pitkä askelnauhoitus (yli 3 s) → useita askelpätkiä: voimakkain = _n, muut _n01, _n02 … (peli arpoo kaikista)
        jobs = [(base, None)]
        if ev in LOOP_SEG:   # v3.86 silmukka tarkasta kohdasta
            jobs = [(base, LOOP_SEG[ev])]
        elif ev in MID_EV:   # v2.87 pätkä raa'an keskeltä
            dd = duration(ff, p)
            ln = min(MID_EV[ev], dd)
            jobs = [(base, (max(0.0, (dd - ln) / 2), ln))]
        elif ev in CHUNK_EV:   # v2.86 tasavälein pätkät (jatkuva ääni, ei selviä tapahtumia)
            prev = [k for k in old if k.startswith(f'{PRE}/{g}/{ev}_') and old[k].get('src') == src_h and old[k].get('pv') == pv_of(ev)]
            if prev and all(os.path.exists(os.path.join(odir(g), k.split('/')[2] + '.mp3')) for k in prev):
                jobs = [(k.split('/')[2], old[k].get('seg')) for k in sorted(prev, key=natkey)]
            else:
                cf, dd = CHUNK_EV[ev], duration(ff, p)
                n, ln = cf['n'], min(cf['ln'], dd)
                sts = [0.0] if n < 2 or dd <= ln else [i * (dd - ln) / (n - 1) for i in range(n)]
                num = int(mm.group(2)) or 99
                jobs = [(base, (sts[0], ln))] + [(f'{ev}_{num * 100 + i}', (t0, ln)) for i, t0 in enumerate(sts[1:], 1)]
        elif mode == 'step' or ev in SPLIT_EV:   # v2.67 SPLIT_EV: pitkä nauhoitus, jossa monta ääntä peräkkäin → erilliset pätkät
            prev = [k for k in old if k.startswith(f'{PRE}/{g}/{ev}_') and old[k].get('src') == src_h and old[k].get('pv') == pv_of(ev)]
            if prev and all(os.path.exists(os.path.join(odir(g), k.split('/')[2] + '.mp3')) for k in prev):
                jobs = [(k.split('/')[2], old[k].get('seg')) for k in sorted(prev, key=natkey)]
            elif duration(ff, p) > 3.0:
                sg = list(SEG_FIX[ev]) if ev in SEG_FIX else step_segments(ff, p, **SPLIT_EV[ev]) if ev in SPLIT_EV else step_segments(ff, p)
                if sg:
                    num = int(mm.group(2)) or 99   # numeroton (_0) → pätkät _9901 …
                    jobs = [(base, sg[0])] + [(f'{ev}_{num * 100 + i}', x) for i, x in enumerate(sg[1:], 1)]
        for kb, sg in jobs:
            nk, dk = f'{PRE}/{g}/{kb}', os.path.join(odir(g), kb + '.mp3')
            if nk in old and old[nk].get('src') == src_h and old[nk].get('pv') == pv_of(ev) and os.path.exists(dk):
                sounds[nk] = old[nk]
                skipped += 1
            else:
                err, res = process(ff, p, dk, sniff(p), 'hostile', ev, prof=F_PROF.get(kb) or t_prof(ev, big_ev), big=big_ev, loop=ev in LOOP_EV, nfix=NOISE_FIX.get(kb), mode=mode,
                                   seg=tuple(sg) if sg else None)
                if err:
                    errors.append(f'{nk}: {err}')
                    continue
                gain, rawd = res
                sounds[nk] = {'h': sha(dk, 10), 'src': src_h, 'dur': duration(ff, dk), 'pv': pv_of(ev), 'gain': gain, 'raw': rawd}
                if sg:
                    sounds[nk]['seg'] = [round(sg[0], 3), round(sg[1], 3)]
                if kb != base:
                    sounds[nk]['part'] = 1
                print(f'  {nk}: {sounds[nk]["dur"]} s (raaka {rawd} s{", pätkä " + str(round(sg[0], 2)) + " s" if sg else ""}), vahvistus {gain:+.1f} dB')
                done += 1
            sounds[nk]['f'] = f'{PROJ}/valmiit/{g}{VALMIS}/{kb}.mp3'
            if ev in MUSIC_EV and sounds[nk].get('cutv') != 1:   # v3.45 lopetuskohdat musiikkiin
                sounds[nk]['cut'] = music_cuts(ff, dk)
                sounds[nk]['cutv'] = 1
                print(f'  {nk}: lopetuskohtia {len(sounds[nk]["cut"])}')
            gn = sounds[nk].get('gain')
            if gn is not None and abs(gn) > 12:
                warn.append(f'{nk}: iso vahvistus {gn:+.1f} dB (raaka erittäin hiljainen tai kova – tarkista kuuntelemalla)')
    byh = {}
    for n in sounds:
        if not sounds[n].get('part'):
            byh.setdefault(sounds[n]['src'], []).append(n)
    for h, ns in byh.items():
        if len(ns) > 1:
            warn.append('SAMA TIEDOSTO useassa paikassa: ' + ', '.join(ns))
    # valmiit-kansioon jokaiselle ryhmälle oma <ryhmä>_valmis/-kansio (myös tyhjänä, .gitkeep pitää sen gitissä)
    for g, *_ in GROUPS:
        d = odir(g)
        os.makedirs(d, exist_ok=True)
        if not any(f.endswith('.mp3') for f in os.listdir(d)):
            open(os.path.join(d, '.gitkeep'), 'a').close()
        elif os.path.exists(os.path.join(d, '.gitkeep')):
            os.remove(os.path.join(d, '.gitkeep'))
    if os.path.isdir(OUTD):
        for dn in os.listdir(OUTD):
            d = os.path.join(OUTD, dn)
            if not os.path.isdir(d):
                continue
            g = dn[:-len(VALMIS)] if dn.endswith(VALMIS) else dn
            for f in os.listdir(d):
                if f.endswith('.mp3') and (not dn.endswith(VALMIS) or f'{PRE}/{g}/{os.path.splitext(f)[0]}' not in sounds):
                    os.remove(os.path.join(d, f))
                    removed += 1
            if not dn.endswith(VALMIS) and not os.listdir(d):
                os.rmdir(d)
    return sounds, (done, skipped, removed), warn, errors

def write_list_t(sounds):
    tot = own = 0
    rows = []
    for g, name, emo, mem, evs, big in TG_GROUPS:
        have_g = sum(1 for ev in evs if CRE_T_HAVE(sounds, g, ev))
        tot += len(evs)
        own += have_g
        mems = ', '.join(MEM_FI.get(x, x) for x in mem)
        rows.append(f'\n### {emo} {name} – `{g}/` ({have_g}/{len(evs)} ääntä)\n')
        if g == 'pomot':
            rows.append('💎 **Pääkansio:** kaikki pomot lainaavat nämä äänet (sävel pomon mukaan), ellei pomon omassa kansiossa ole samannimistä ääntä.\n')
        elif g in TG_BORROW:
            rows.append(f'🔁 Lainaa `{TG_BORROW[g]}/`-kansiosta. Lisää tähän oma ääni samalla nimellä, niin se valitaan ensin.\n')
        if g in TG_BASE:
            bp, bv = TG_BASEP[g]
            ly = TG_STEP_LAYER.get(g)
            rows.append(f'➕ **Kerrostuu:** soittaa `{TG_BASE[g]}/`-kansion äänet (sävel ×{bp:g}, voimakkuus ×{bv:g}) ja tämän kansion samannimisen äänen päälle. '
                        + (f'`{ly}` soi joka askeleella askeleen kanssa yhtä aikaa. ' if ly else '')
                        + f'Voit lisätä tähän myös `{TG_BASE[g]}`-ryhmän ääniä samalla nimellä (esim. `askel_ruoho_1`) – ne soivat pohjaäänen päällä.\n')
        rows.append(f'Jäsenet: {mems}.' + (' Iso: kovempi, askeleet kuuluvat 40 m.' if big else '') + (' Pomo: askeleet tärisyttävät maata (kamera tärähtää alle 15 m:ssä).' if g in BOSS_G else '') + '\n')
        rows.append('| Ääni | Tiedostot (paikat _1, _2; lisää _3 … vapaasti) | Tila | Millainen ääni | Hakusanat (englanniksi) |')
        rows.append('| --- | --- | --- | --- | --- |')
        for ev in evs:
            mine = own_versions_t(sounds, g, ev)
            parts = [x for x in mine if x >= 100]   # v2.23: pitkästä nauhoituksesta poimitut askelpätkät (_101, _102 …)
            mine = [x for x in mine if x < 100]
            files = ', '.join(f'`{ev}_{n}`' for n in sorted(set(range(1, T_SLOTS + 1)) | set(mine)))
            bg = TG_BORROW.get(g)
            if mine:
                st = f'✅ oma: {", ".join(f"_{n}" for n in mine)} ({len(mine)} kpl)' + (f' + {len(parts)} pätkää pitkästä nauhoituksesta' if parts else '')
            elif bg and own_versions_t(sounds, bg, ev):
                st = f'🔁 lainaa: {bg}/{ev}'
            elif bg:
                st = f'⬜ puuttuu (lainaa {bg}-kansiosta, kun sinne lisätään)'
            elif ev == TG_STEP_LAYER.get(g):
                st = '⬜ puuttuu (askel soi ilman tätä kerrosta)'
            else:
                st = '⬜ puuttuu (hiljaa)'
            if not mine and not bg and (ev in PRIO_T or ev == PRIO_STEP.get(g)):
                st += '<br>🎯 lisää ensin (kuuluu usein)'
            d, k = t_info(g, ev)
            rows.append(f'| {ev} | {files} | {st} | {d} | {k} |')
    head = f"""# Hiidenmaan äänilista: olentojen toiminnot ja ääniefektit

Projekti `sounds/olennot_toiminnot/` (äänierä B1, v2.16). Taulukko päivittyy automaattisesti (`python3 tools/process_sounds.py`) – älä muokkaa käsin.
Olentojen omat äänet (ääntely, kipu, kuolema, suuttuminen, jahti, kaiku) ovat erillisessä projektissa `sounds/olennot_aanet/` (AANILISTA.md).

## Kansiot

- `raw/<ryhmä>/<ääni>_<n>.mp3` – **sinun raa'at äänesi** (korvaa paikkamerkki täsmälleen samalla nimellä, esim. `raw/nelijalkaiset/askel_ruoho_1.mp3`).
  Paikkoja on kaksi (`_1`, `_2`); lisää versioita vapaasti `_3`, `_4` … – peli arpoo kaikista.
- `valmiit/<ryhmä>_valmis/…` – työkalun käsittelemät äänet, jotka peli lataa (älä muokkaa). Pääte `_valmis` erottaa ne raa'oista.
- Ryhmän olennot jakavat äänet (sävel vaihtelee hieman). **Puuttuva ääni = hiljaisuus**, paitsi kerrostuvilla ryhmillä (➕), jotka käyttävät
  pohjaryhmän ääniä (kaksijalkaiset tai nelijalkaiset) ja soittavat omat äänensä niiden päälle (v2.21).

## Merkit

- Ryhmät: 🦶 kaksijalkaiset · 💀 luurangot · 🐾 nelijalkaiset · 🐻 raskaat nelijalkaiset (karhu, hiidenkarhu, hiidenhirvi – ei pomoja) · 🐇 kevyet
  nelijalkaiset · 🐦 kevyet kaksijalkaiset · 🪨 kivivartija · 👑 pomot (yhteinen pääkansio) · 🗿 Kalmanvartija · ❄️ Jäätär · 🔥 Kalmaherra ·
  🌳 Aarnihirviö · 🌐 yhteiset.
- Tila: ✅ oma ääni · 🔁 lainaa pomot-kansiosta · ⬜ puuttuu (hiljaa) · 💎 pääkansio (muut lainaavat) · ➕ kerrostuu pohjaryhmän päälle · 🎯 lisää ensin (kuuluu usein).
- **Pomot:** kaikki pomot käyttävät `pomot/`-kansion ääniä, ellei pomon omassa kansiossa ole samannimistä ääntä (oma voittaa).
- ➕ **Kerrostus (v2.21):** 🐻 raskaat ja 🐇 kevyet nelijalkaiset soittavat 🐾 nelijalkaisten äänet; 🐦 kevyet kaksijalkaiset, 💀 luurangot,
  🪨 kivivartija ja 👑 pomot soittavat 🦶 kaksijalkaisten äänet (sävel ja voimakkuus koon mukaan). Ryhmän oma samanniminen ääni soi päälle.
  Kerrokset joka askeleella: **tömistys** (🐻, 🪨, 👑 – pieni matala tömähdys) ja **kalina** (💀 – luut kalisevat). Ne eivät soi uidessa
  (tömistys ei myöskään kahlatessa).

## Alustat (askeleet)

{chr(10).join(f'- `askel_{x}`: {SURF_FI[x]}' for x in SURF)}

**Käsittely:** askel ≤ 0,5 s (iso 0,8), −27 LUFS; tömistys ≤ 0,6 s (iso 0,9), −26 LUFS; kahlaus/uinti ≤ 1,2–1,8 s; kaatuminen ≤ 1,5 s (iso 2,5); isku/osuma ≤ 0,7–1,0 s; syöminen ≤ 2,5 s;
palaminen ≤ 3 s (soi silmukkana). Isot ryhmät +2 dB. Anna raaka kuivana ja puhtaana (peli lisää etäisyyden ja kaiun).

## Ryhmät ({own}/{tot} ääntä omilla äänillä)
"""
    with open(LISTA_T, 'w', encoding='utf-8') as f:
        f.write(head + '\n'.join(rows) + '\n')

MEM_FI = {'hiisi': 'Sammalhiisi', 'suonakki': 'Suonäkki', 'kalmo': 'Kalmo', 'ylimys': 'Kalmon ylimys', 'peura': 'Peura', 'poro': 'Poro',
          'hirvi': 'Hirvi', 'karju': 'Karju', 'emakko': 'Emakko', 'susi': 'Susi', 'routasusi': 'Routasusi', 'kalmasusi': 'Kalmasusi',
          'ilves': 'Ilves', 'ahma': 'Ahma', 'karhu': 'Karhu', 'hiidenkarhu': 'Hiidenkarhu', 'hiidenhirvi': 'Hiidenhirvi', 'janis': 'Jänis',
          'kettu': 'Kettu', 'porsas': 'Porsas', 'metso': 'Metso', 'kivivartija': 'Kivivartija', 'vartija': 'Kalmanvartija',
          'jaajattari': 'Jäätär', 'kalmaherra': 'Kalmaherra', 'aarnihirvio': 'Aarnihirviö', 'kaikki': 'kaikki olennot'}
BOSS_G = {'pomot', 'kalmanvartija', 'jaatar', 'kalmaherra', 'aarnihirvio'}
PRIO_T = {'kaatuminen'}
PRIO_STEP = {'osumat': 'osuma_purema', 'tormaykset': 'tormays_kevyt', 'kaksijalkaiset': 'askel_ruoho', 'luurangot': 'kalina', 'nelijalkaiset': 'askel_ruoho', 'raskaat_nelijalkaiset': 'tomistys', 'pomot': 'tomistys',
             'kevyet_nelijalkaiset': '', 'kevyet_kaksijalkaiset': 'lentoonlahto', 'kivivartija': 'tomistys', 'yhteiset': 'palaminen'}

def own_versions_t(sounds, g, ev):
    pre = f't/{g}/{ev}_'
    return sorted(int(n[len(pre):]) for n in sounds if n.startswith(pre) and n[len(pre):].isdigit())

def CRE_T_HAVE(sounds, g, ev):
    return bool(own_versions_t(sounds, g, ev))


def resolve(cid, kind, have, vara):
    """Sama logiikka kuin pelissä (audio.js creRes): omat versiot (kaikki) → varaääniketju. Palauttaa (nimet, sävelkerroin)."""
    cur, p = cid, 1.0
    for _ in range(6):
        if not cur:
            break
        L = [f'{cur}_{kind}_{n}' for n in own_versions(cur, kind, have)]
        if L:
            return L, p
        v = vara.get(cur)
        if not v:
            break
        p *= v['p']
        cur = v['to']
    return [], p


def write_list(sounds, raws):
    vara = varaani()
    cre = creatures()
    users = {}
    for cid, (to) in ((k, v['to']) for k, v in vara.items()):
        users.setdefault(to, []).append(cid)
    names = {cid: name for cid, name, _ in cre}
    order = {cid: i for i, (cid, _, _) in enumerate(cre)}

    def borrowers(cid):
        """Kaikki jotka lainaavat tältä (myös ketjun kautta): [(id, ketjun_väli_id tai None)], suorat ensin."""
        out, seen = [], {cid}
        for u in sorted(users.get(cid, []), key=order.get):
            out.append((u, None))
            seen.add(u)
        todo = [u for u, _ in out]
        while todo:
            cur = todo.pop(0)
            for u in sorted(users.get(cur, []), key=order.get):
                if u not in seen:
                    seen.add(u)
                    out.append((u, cur))
                    todo.append(u)
        return out
    cats = [('Eläimet', ('flee', 'neutral')), ('Viholliset', ('hostile',)), ('Pomot', ('boss', 'rboss'))]
    aiof = {cid: ai for cid, _, ai in cre}

    def silent_fill(cid, kind):
        """v2.11 🎯: olennot, joilla ei nyt ole lainkaan tätä ääntä ja jotka saisivat sen, jos `cid` saa oman (cid itse mukaan lukien)."""
        out = []
        for u, _ in [(cid, None)] + borrowers(cid):
            if kind in kinds_of(aiof[u]) and not resolve(u, kind, sounds, vara)[0]:
                out.append(u)
        return out
    def kind_root(cid, kind):
        """Ketjun alku tälle lajille: kukaan ketjussa ylempänä ei voi antaa tätä lajia (ei lainaa tai ylemmillä ei ole lajia, esim. jahtiääni)."""
        cur, seen = vara.get(cid, {}).get('to'), {cid}
        while cur and cur not in seen:
            if cur in aiof and kind in kinds_of(aiof[cur]):
                return False
            seen.add(cur)
            cur = vara.get(cur, {}).get('to')
        return True
    gaps = []   # (cid, kind, täyttyvät)
    own = tot = 0
    rows = []
    for title, ais in cats:
        rows.append(f'\n### {title}\n')
        rows.append('| Olento | Ääni | Tiedostot (paikat 1–3, kuolema ja kaiku 1–2; lisää _4, _5 … vapaasti) | Tila | Millainen ääni | Hakusanat (englanniksi) |')
        rows.append('| --- | --- | --- | --- | --- | --- |')
        for cid, name, ai in cre:
            if ai not in ais:
                continue
            info = CRE_INFO.get(cid, (name, {}))
            # roolit: 💎 pääääni (muut lainaavat, ei lainaa itse) · ⭐ väliääni (lainaa itse ja muut lainaavat siltä) · ei merkkiä = vain lainaa
            deps = borrowers(cid)
            if deps:
                mark = '⭐' if cid in vara else '💎'
                lst = ', '.join(names[u].lower() + (f' (via {names[v].lower()})' if v else '') for u, v in deps)
                star = f' {mark} ({len(deps)})<br>lainaavat: {lst}'
            elif cid not in vara:
                star = ' 🌱<br>ei lainaa eikä lainata'
            else:
                star = ''
            for j, kind in enumerate(kinds_of(ai)):
                tot += 1
                mine = own_versions(cid, kind, sounds)
                vs = variants_of(ai, kind)
                files = ', '.join(f'`{cid}_{kind}_{n}`' for n in sorted(set(vs) | set(mine)))
                if mine:
                    st = f'✅ oma: {", ".join(f"_{n}" for n in mine)} ({len(mine)} kpl)'
                    fr = [n for n in mine if sounds.get(f'{cid}_{kind}_{n}', {}).get('far')]
                    if fr:
                        st += f'<br>📢 kuuluu kauas: {", ".join(f"_{n}" for n in fr)}'
                    own += 1
                else:
                    src, p = resolve(cid, kind, sounds, vara)
                    if src:
                        st = f'🔁 varaääni: {", ".join(src)}' + (f' (sävel ×{p:.2f})' if abs(p - 1) > .001 else '')
                    elif kind == 'echo':
                        st = '⬜ puuttuu' + ('' if cid == 'aarnihirvio' else ' (varalla: aarnihirvio)') + (' – **kaikuäänien pääääni 💎**' if cid == 'aarnihirvio' else '')
                    elif kind == 'chase' and cid in vara:
                        st = '⬜ puuttuu (varaääniketjussa ei ole jahtiääntä)' if kind_root(cid, kind) else f'⬜ puuttuu (varalla: {vara[cid]["to"]})'
                    elif kind == 'aggro' and ai in CHASE_AI:
                        st = '⬜ puuttuu → ei erillistä suuttumisääntä, jahtiääni alkaa heti'
                    else:
                        st = '⬜ puuttuu' + (f' (varalla: {vara[cid]["to"]})' if cid in vara else '')
                if not mine and kind_root(cid, kind):
                    fill = silent_fill(cid, kind)
                    if fill:
                        st += f'<br>🎯 lisää tämä → ääni {len(fill)} olennolle'
                        gaps.append((cid, kind, fill))
                who = f'**{name}** (`{cid}`){star}' if j == 0 else ''
                rows.append(f'| {who} | {kind} | {files} | {st} | {KIND_FI[kind]} – {info[0]} | {info[1].get(kind, info[1].get("aggro", "") if kind == "chase" else "")} |')
    gap_txt = ('Kaikilla olennoilla on jokin ääni jokaiseen lajiin. ✅' if not gaps else
               f'{len(gaps)} ääntä puuttuu ketjujen alusta – lisää nämä, niin jokainen olento saa jokaiseen lajiin jonkin äänen:\n\n' +
               '\n'.join(f'- `{c}_{k}_1` → {", ".join(names[u].lower() for u in f)}' for c, k, f in gaps))
    head = f'''# Hiidenmaan äänilista

Projekti `sounds/olennot_aanet/` (raa'at `raw/`, valmiit `valmiit/`). Olentojen toiminto- ja ääniefektit (askeleet, kaatuminen, syöminen …) ovat omassa
projektissaan `sounds/olennot_toiminnot/` (AANILISTA_TOIMINNOT.md). Äänisuunnitelma: `docs/KEHITYSMUISTIO.md` → "Äänisuunnitelma". Tämä taulukko päivittyy automaattisesti
(`python3 tools/process_sounds.py`) – älä muokkaa taulukkoa käsin.

## Näin lisäät äänen

1. Etsi ääni (CC0 / vapaa käyttö): **Kenney** (kenney.nl), **Pixabay** (pixabay.com/sound-effects), **Freesound** (CC0-suodatin),
   **OpenGameArt**. Käytä alla olevia hakusanoja.
2. **Kuuntele ääni omalla koneellasi** ennen lisäämistä – git-historia muistaa jokaisen version, joten vaihda vain harkiten.
3. Korvaa paikkamerkki `sounds/olennot_aanet/raw/`-kansiossa **täsmälleen samalla nimellä** (esim. `susi_aggro_1.mp3`). Jokaisella äänellä on kolme paikkaa
   `_1`, `_2`, `_3`: täytä vain ne jotka haluat – peli arpoo olemassa olevista (yksi riittää, tyhjät paikat ohitetaan). **Lisää versioita:**
   tee uusi tiedosto seuraavalla numerolla (`susi_idle_4.mp3`, `_5` …) – ei rajaa, peli ottaa sen käyttöön automaattisesti.
   **Muokattu ääni:** korvaa raaka samalla nimellä – työkalu huomaa muutoksen ja käsittelee sen uudestaan (vanha käsitelty korvautuu). Lyhyet äänet saa olla wav
   (pääte voi jäädä .mp3 – muoto tunnistetaan sisällöstä), pitkät (musiikki, loopit) mp3, alle 25 Mt.
4. Commit ja push GitHub Desktopilla ja pyydä Claudea ajamaan `python3 tools/process_sounds.py`: hiljaisuus leikataan alusta ja lopusta,
   ääni katkaistaan lajin ylärajaan (häivytys), voimakkuus tasataan lajin tavoitteeseen ja se siirtyy peliin (`sounds/olennot_aanet/valmiit/<nimi>.mp3`).
   Raakatiedostot jäävät `sounds/olennot_aanet/raw/`-kansioon. **Älä itse trimmaa tai normalisoi** – työkalu tekee sen; anna raaka mieluummin pitkänä ja puhtaana.
   Kaikuääni (`<pomo>_echo_1/2`) on ulottuvuuspomoilla ja Kalmanvartijalla (maan alta Kalmankehän lähellä); **Aarnihirviön kaikuäänet ovat kaikkien pomojen varaääni**. Kuolemaäänelle on **1 paikka** ulottuvuuksien hirviöillä (Jäätär, Kalmaherra, Aarnihirviö) ja **2 paikkaa** kaikilla muilla.

**Käsittelyn rajat (lajeittain):** idle ≤ 3 s (pomo 4), hurt ≤ 1,2 s (1,6), death ≤ 3,5 s (6), aggro ≤ 2,5 s (3,5), chase ≤ 2,5 s (4), echo ≤ 5 s (6).
**Pitkät äänet (v2.12):** jos raaka jatkuu yli rajan (ulvonta, soidin, mylvintä), sitä ei katkaista kesken vaan se päättyy luonnolliseen taukoon,
enintään idle 10 s, death 5 s (pomo 8), aggro 4 s (5), chase 3,5 s (4,5), echo 10 s. Osumaääni pysyy aina lyhyenä.
**Kuuluvuus (v2.12):** 📢 = kutsuääni (suden ulvonta, hirven mylvintä, metson soidin, karhun karjaisu…, vähintään 1,5 s) kuuluu noin 150 m päähän (v2.14);
muut äänet noin 64 m (rauhallinen ääntely 36 m), kaukana hiljaisempina. Kaukana ääni tummuu ja kaikuu luonnollisesti (peli lisää efektin, älä lisää sitä raakaan).
Yöllä kuuluu lisäksi kaukaista suden ulvontaa (100–145 m) satunnaisesta suunnasta. Sudet ulvovat päivällä harvoin, yöllä useammin.
Tavoiteäänekkyys (LUFS): idle −22, hurt −17, death −16, aggro −16, chase −18, echo −26; pomot +1…1,5 dB. Ulottuvuuksissa (luolasto, ulottuvuudet)
olennot saavat pelissä kaiun (ei tiedostoon), joten anna raakaääni kuivana, ilman omaa kaikua.

**Tilat (Tila-sarake):** ✅ oma ääni · 🔁 väliaikainen varaääni toiselta olennolta (sävelkorkeutta muutettu) · ⬜ puuttuu (peli käyttää
tehtyä ääntä tai on hiljaa). Varaäänet ovat vain väliaikaisia: jokaiselle olennolle kannattaa lopulta lisätä omat äänet.

## Äänierä A: olennot ({own}/{tot} äänilajia omilla äänillä)

**Selite (Olento-sarake, varaääniketju):**
- 💎 = **pääääni**: muut lainaavat tältä, se ei lainaa itse. Lisää nämä ensin – yksi ääni täyttää monta olentoa.
- ⭐ = **väliääni**: lainaa itse toiselta ja muut lainaavat siltä.
- ei merkkiä = **vain lainaa** (esim. Poro). Metsolla ei ole varaääntä lainkaan, joten se ei lainaa eikä lainata.
- Ulottuvuuksien hirviöt (Aarnihirviö 💎, Jäätär ja Kalmaherra) lainaavat Aarnihirviöltä, kunnes saavat omat äänet. Aarnihirviön äänet ovat siis
  tärkeimmät: ne täyttävät kolmen pomon puuttuvat äänet (sävelkorkeus muutettu).
- Merkin perässä oleva luku, esim. 💎 (3) = montako olentoa lainaa tältä (myös ketjun kautta). `lainaavat:` listaa ne; "via X" = lainaa
  ketjun kautta X:n välityksellä (kun X:llä on oma ääni, se lainaa X:ltä).
- 🌱 = **ei lainaa keneltäkään eikä kukaan lainaa siltä** (esim. Metso): ilman omaa ääntä se on hiljaa.
- 🎯 (Tila-sarakkeessa) = **lisää tämä ääni**: se on ketjun alku, ja ilman sitä yksi tai useampi olento on tässä lajissa kokonaan ilman ääntä.
  Kun kaikki 🎯-rivit on täytetty, **jokaisella olennolla on jokin ääni jokaiseen lajiin** (oma tai lainattu).
- **Lisää versioita vapaasti:** paikkamerkit ovat `_1`–`_3`, mutta voit lisätä `_4`, `_5`, `_6` … samalla nimikaavalla (esim. `susi_idle_4.mp3`).
  Peli arpoo kaikista olemassa olevista, eikä koodia tarvitse muuttaa.

### Kattavuus: puuttuvat ketjun alut (🎯)

{gap_txt}
'''
    with open(LISTA, 'w', encoding='utf-8') as f:
        f.write(head + '\n'.join(rows) + '\n\n## Tulevat äänierät\n\nB pelaajan ja toimintojen äänet · C taustaäänet ja sää · D musiikki · '
                'E äänifysiikka (ks. kehitysmuistion ideajono). Jokainen erä saa tähän oman osionsa.\n')


if __name__ == '__main__':
    sys.exit(main())
