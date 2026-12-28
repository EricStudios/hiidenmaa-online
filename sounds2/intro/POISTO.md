# Intron äänet (v4.85) – lähteet ja poistaminen

Nämä kahdeksan ääntä tuotiin peliin introvideosta käyttäjän luvalla (28.12.). Ne ovat tarkoituksella omassa kansiossaan ja omalla tunnuksellaan
(`p/intro/…`), jotta ne saa pois kerralla.

## Näin poistat kaikki

1. Poista kansio `sounds2/intro/`.
2. Aja `python3 tools/process_sounds.py` (päivittää `sounds/manifest.json`).

Muuta ei tarvita: koodi (`introSnd`, audio.js) on hiljaa, kun ääntä ei ole. Nopea kytkin ilman poistamista: `INTRO_SND_ON=false` (audio.js).
Yhden äänen saa pois poistamalla sen `raw/`-kansiosta, tai vaihdettua korvaamalla tiedoston samalla nimellä. Aja sitten työkalu.

## Mitä ne ovat ja missä ne soivat

| Ääni | Missä soi | Koottu äänistä |
| --- | --- | --- |
| rajahdys | pahuus herätetään uuteen kierrokseen (Mega ja Giga) | lowFrequency_explosion_000, 034-explosion, 005/006-whoosh-slow |
| kalmo_maasta | luuranko kaivautuu maasta Kalmanummella | impactMining_000–004, impactSoft_medium_000–004 |
| riimut | riimukivi luetaan | 011-reverse-whoosh, 180-gong, 143-sparkle |
| kivikarhu | kivikarhu herää | impactSoft_medium_000–004, heartbeat-1 |
| jattikasi | harvinainen salaisuus (ei kerrota pelaajille) | heartbeat-1, 023-hit-cinematic, 180-gong |
| syksy | syksy alkaa | leaves-2, twig_snap-1 |
| kevat | kevät alkaa | drip-1–3 |
| aarre | kivikarhun aarre | chips-stack-2, chips-handle-3, 107-coins-pour, 104-coin |

## Käyttöoikeus

Kaikki lähdeäänet ovat vapaita myös kaupalliseen käyttöön, eikä tekijää tarvitse mainita:

- `game-sound-effects` (npm): äänet CC0 1.0. Alkuperä Kenney (sci-fi-sounds, impact-sounds, casino-audio), OpenGameArt (heartbeat, leaves, twig_snap) ja Freesound (drip).
- `media-cut-workbench-sounds-sfx` (npm): numeroidut äänet (005, 006, 011, 023, 034, 104, 107, 143, 180), luovutettu vapaaseen käyttöön (Unlicense / public domain).
