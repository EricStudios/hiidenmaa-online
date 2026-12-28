# Tarina (v4.85) – äänien paikkamerkit

Uudet kohtaukset (herääminen, valopatsas, kivikarhu, sudet). Korvaa hiljainen paikkamerkki `raw/`-kansiossa samalla nimellä ja aja
`python3 tools/process_sounds.py`. Siihen asti peli on näissä kohdissa hiljaa tai käyttää vanhaa ääntä (audio.js `PL_ALIAS`).

| Nimi | Milloin | Millainen |
| --- | --- | --- |
| heraaminen | hahmo herää sängystä tai kuoleman jälkeen | hengenveto ja vaatteiden kahina, noin 2 s (nyt: haukkoo henkeä, hiljaa) |
| saikahdys | hahmo säikähtää salamaa | lyhyt, säikähtänyt hengenveto, alle 1 s |
| valopatsas | silmukka: vihreä valopatsas Kalmankehän alttarilla | matala, tasainen humina, 10–15 s, saumaton |
| kivikarhu_uni | kivikarhu hengittää unissaan | iso eläin nukkuu, hyvin hiljainen, noin 4 s |
| susi_kierto | susi kiertää saarrettua pelaajaa | matala murina, noin 2,5 s |
