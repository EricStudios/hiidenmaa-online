# Hiidenmaa – ominaisuudet ja fysiikat (v0.64)

Tämä on pelin nykytilan **viiteopas**: mitä pelissä on ja miten se toimii (säännöt, arvot, fysiikka).
Versiohistoria, päätösten taustat ja ideajono ovat `KEHITYSMUISTIO.md`:ssä. Päivitä tämä tiedosto aina,
kun ominaisuus tai arvo muuttuu (tiedosto ja funktio suluissa, jotta kohta löytyy koodista).

---

## 0. Uusinta (v4.65) – korvaa alla olevat vanhemmat arvot

- **v4.67 Reiluus:** Mega-, Giga- ja Ultra-grafiikka eivät muuta osuma-alueita, tähtäystä eikä törmäyksiä (pääosuman alue otetaan talteen olennon syntyessä).
- **v4.67 Hahmot:** hiukset yhtenäistä pintaa, keho, hartiat ja kädet samaa muotoa, vaalea villa/turkis kauluksessa, hihansuissa ja saappaissa. Pituus, osumat ja nopeus ennallaan.
- **v4.67 Haarniskat:** kehon muotoiset; hupussa villareunus, olkasuojat kehossa kiinni (kallistuvat vain vähän). Suoja-arvot ennallaan.
- **v4.67 Selkätavarat:** selässä enintään kilpi ja yksi pitkä esine (viimeksi kädessä ollut), vyöllä vasara; nuolet näkyvät jousen kanssa. Muut esineet ovat repussa. Sama näkyy muille pelaajille.
- **v4.68 Selkätavarat:** kilpi on suoraan selkää vasten, ja pitkä esine tai jousi on kilven päällä.
- **v4.66 Erämiehen jalat:** nutun helma reisillä koristereunoin (piilossa haarniskan kanssa) ja nyöritetyt saappaat (nyörit piilossa metallihaarniskan alla).
- **Päivän viholliset (mobrules.js):** vain Kalmannummella (enint. 2) ja Aarnimetsässä (enint. 1), harvoin. Sudet rauhallisia päivällä, ellei niitä satuta.
- **Jahtinopeus:** hiisi, kalmo, susi, routasusi, karju, emakko, ahma 4,6 m/s (= pelaajan kävely); ilves 5,2; hirvi ja karhu 5,6; muut `MOBDEF.run`.
- **Näkö:** linja päähän ja vyötäröön, ikkunat ja 24 cm raot umpinaisia. Seinän hakkaus loppuu 2 s näköhavainnon jälkeen.
- **Yöt:** 3 ensimmäistä yötä olennot −20 % nopeus ja vahinko; 3 valvottua yötä → seuraava yö +20 % vahinko (maailman 6. yöstä alkaen, pelaajittain).
- **Määrät:** +10 % lisäpelaajaa kohden, koko maailmassa enintään 44 tavallista ulko-olentoa. Poistuu yli 120 m päässä (vahingoitettu 95 m ja kaikki selin), ei koskaan alle 45 m päässä.
- **Kirves:** vahinko 12 kuten nuijalla, lyhyempi kantama ja tönäisy, hitaampi isku. **Hautakummun ylimys** sinetin kanssa +30 % terveyttä.
- **G-kohdistus:** reuna (oletus) → jatko → ruudukko → puoli → 1 m → 3D → vapaa.
- **Maalajit:** kalliota ei voi kaivaa, päälle voi nostaa maata ja tehdä polun; nostetun maan voi kaivaa pois. Istutuksen jälkeen 1 s tauko.
- **Hahmo:** 6 ulkoasua, 8 väriä (samassa pelissä kaikilla eri), nimi. Ei vaikuta osumiin eikä nopeuteen.
- **Grafiikka:** Pintojen tekstuurit (Medium→, oma kytkin); Mega- ja Giga-grafiikka BETA (Grafiikka-sivun kortit, vain käsin).
- **v4.69 Tekstuurien tarkkuus ja etäisyys** (Grafiikka › Pintojen tarkkuus, `SET.texLod`): 14 m, 28 m, 60 m, 120 m tai rajaton; seuraa esiasetusta. Pienempi = kevyempi.
- **v4.69 Mega-tekstuurit joka pinnalle**, paikat valittavissa erikseen (maa, kasvit, rakennukset, esineet, olennot, hahmot, paikat). Esiasetus ei koskaan laita BETA-osiota päälle eikä pois.
- **Online 2.0 Hahmot:** rinta edessä, selkä omana muotonaan (miehillä V-selkä, naisilla isompi rinta), kulmikas tyyli kuten kasvoissa. Osumat, pituus ja nopeus ennallaan. Naishahmolla on omat, naisen ääneksi muunnetut suuäänet (kipu, kuolema, kirous, hengästys, hytinä, syöminen…), samat itselle ja muille.
- **Online 2.0 Viitta:** viitallisen haarniskan kanssa selkä on oletuksena tyhjä; repun haarniskakohdasta valitaan vain kilpi tai kilpi ja ase.
- **Online 2.0 Työliikkeet:** kaivuulla, polulla, kuokalla, istutuksella, madolla ja kastelulla on omat animaatiot, jotka näkyvät myös muille. Kesto ja säännöt ennallaan.
- **Online 2.0 Shader-efektit (BETA, Tarkat säädöt › Koko kuvan efektit):** tarkennus katseeseen, reunapehmennys, silmien sopeutuminen, liikesumennus, hehku, linssi, sävyt, tyylit, terävöitys ja rakeisuus. Vain käsin, oletus pois. Pienet napit kaikille BETA-asetuksille, kaksi varmistusta.
- **v4.69 Työkalut ja aseet** (js/held.js): yhteinen tyyli, mitat ja arvot ennallaan.

## 1. Maailma
- **v2.69 seed:** jokaisella maailmalla oma seed (näkyy maailmalistassa). Seed määrää porttien, raunioiden, arkkukivien, riimukivien (paitsi rannan
  aloituskiven), Avaimen kätkijän, leirien, kiviröykkiöiden, kylttien ja kasvillisuuden paikat; saaren muoto, aloitusranta, Hautakumpu ja Kalmankehä
  pysyvät kartan mukaan. Vanhat maailmat (ennen v2.69) säilyttävät vanhat paikat. Ulottuvuudet arvotaan maailmakohtaisesti.

- **Vihollisten syntyminen (v0.83):** yöllä 90 % 55–85 m päähän (vaeltavat), 10 % 20–30 m päähän puun/kiven taakse; aarnimetsä vetää
  vihollisia (yöllä tahti 1,5 s, raja 18). Päivällä enintään 2 vihollista (aarnimetsässä 3) ja vain korpimetsässä, suolla, kankaalla,
  nummella ja aarnimetsässä. Aarnimetsässä viholliset +20 % nopeampia, ilmoitus alueelle astuessa.
- **Biomit (`biomeAt`/`zoneAt`/`BIOMES`, world.js, v0.82):** Rantaniitty (aloitus), Koivulehto, Korpimetsä, Upposuo (liike −15 %, lätäköt),
  Jäkäläkangas (männyt, piikivi), Aarnimetsä, Kalmanummi, Tunturikangas, Rakka (lohkareet, kupari), Kivivuori, Routahuiput (> 33 m),
  Hietaranta. Nimi näkyy minikartan alla, ominaisuudet repussa. Ensimmäisellä käynnillä "Uusi alue löydetty: …" (häivytys), `flags.bio`.
- **Kartat (`MAPS`, world.js):** 6 karttaa – Hiidenmaa, Kalmansaaret (saaristo; v3.80 kaksi järveä + suolampi), Tunturinniemi (iso vuoristo), Routasaari (vuoristo idässä,
  laajat tunturit), Aarnikorpi (neljä aarnimetsää), Nummiluodot (iso keskijärvi, laaja nummi). Uusi peli arpoo kartan; vaihto lataa sivun.
- **Koko:** noin ±350 m (`HALF`), korkeusruudukko 2 m (`GS`), skaala `WS` = 1,75. Reunat laskevat mereen.
- **Biomit (`biomeAt`):** meri, ranta, niitty, metsä, aarnimetsä (sumuinen, pimeä, 14–22 m puut), vuori (yli `mtnH` 23 m, lumi yli 33 m),
  kalmanummi. Kartoittain säädettävä: `moorR` (nummen säde), `mtnH` (vuoriraja), `meadowT` (niittyjen osuus).
- **Meri (v2.18):** pohja syvenee jyrkästi rannan jälkeen (−9 → −23 m, avomeri −40 m) ja on kiinteä. Maailman raja merellä on 3× kauempana
  rannasta kuin ennen (kartasta riippuen noin 435–640 m keskeltä); rajalla ilmoitus.
- **Vesi (v2.18):** läpinäkyvä ja sinertävä matalassa, tummuu yli 2 m syvyydessä; ranta häipyy pehmeästi; taivas ja aurinko heijastuvat;
  aallot tuulen mukaan (tyyni ~7 cm, myrsky ~1,3 m). Medium+: rantamaininki, vaahtopäät ja myrskyroiskeet (optimointi: roiskeet vain lähellä
  eikä metsän takana; pois High+:sta). Veden alla (kamera pinnan alla): sininen sumu tummuu syvemmällä, High+: kuplat ja leijuvat hiukkaset.
  Koko pelaaja veden alla → kamera lähimpään zoomiin, rulla ei zoomaa.
- **Vesi (v2.20):** oletuksena kevyt low poly -vesi (tahkot, ~4 200 kärkeä). Asetukset › Tarkat säädöt: Realistinen vesi (heijastukset,
  väreily), Mega-aallot (tiheä verkko, raskain) ja Aallot iskevät rantaan (myrskyssä pisaroita korkealle, putoavat painovoimalla).
- **Rinteet (v2.20):** ylämäki hidastaa pelaajaa ja kaikkia olentoja: nopeus × (1 − 0,5 · kulma/90°) (45° = 75 %, 90° = 50 %), alamäki ei.
  Kivet, malmit, poimittavat ja pensaat kallistuvat maan muodon mukaan; puut pysyvät pystyssä, tyvi upotettuna rinteeseen.
- **Kiinteät paikat (`LOC`):** aloitusranta, 3 raunioita arkkuineen, 3 riimukiveä, Hautakumpu, Kalmankehä.
- **Arvotut paikat (`SITE_DEFS`):** 3 portaalia, 4 rauniotaloa, 3 arkkukiveä, 6 lisäriimukiveä. Sama siemen → samat paikat samalla kartalla;
  maasto tasoitetaan (`flatten`). Metsä väistää kaikkia paikkoja 20 m (riimukivet 4 m).
- **Etäisyydet ja suunnat lasketaan** (`dirIn`, `dirText`): tarinateksteissä ei ole kiinteitä ilmansuuntia (pohjoinen = −z).

## 2. Pelaaja ja liikkumisen fysiikka (player.js)
- **Enimmäisterveys (v1.20):** 60 tasolla 1, +10 per taso tasoille 2–5 (taso 5: 100), lisäksi saavutukset ja voima; tason nousu lisää terveyttä heti.

| Asia | Arvo |
| --- | --- |
| Pituus / säde / askelnousu `STEPUP` | 1,8 m / 0,38 m / 0,55 m |
| Kävely / juoksu / kyykky / torjunta tai jousen veto | 4,6 / 8 / 2,3 / 2,4 m/s |
| Isku käynnissä | nopeus × 0,45 |
| Ylikuormitus (paino > `MAXW` 160) | nopeus × 0,55, ei juoksua eikä hyppyä |
| Uinti (v2.18: pohja yli 1,5 m pinnan alla) | 2,6 m/s (veden alla 2,1); välilyönti pohjassa kelluu pinnassa: painallus −1 kestävyys (jäähy 1 s) + −5/s; ilman vajoaa 0,42 m/s; kestävyys palautuu 25 % nopeudella kun välilyönti ei ole pohjassa |
| Hukkuminen (v2.18) | pää veden alla yli 1 s → −10 HP/s, reunat tummuvat, kuplia; vedessä kuollessa keho vajoaa 0,63 m/s, ruutu tummuu, kuolinruutu 3,8 s; hautakasa lähimmälle rannalle |
| Hyppy | pystynopeus 7,2 m/s, maksaa 8 kestävyyttä |
| Painovoima | 22 m/s² |
| Putoamisvahinko | kun alastulonopeus > 15 m/s: (nopeus − 15) × 6 hp |
| Tikkaat | ylös/alas 2,6 m/s (eteen/hyppy = ylös, taakse = alas); vain samalta puolelta – seinä tai ovi välissä estää (v2.15) |
| Kiihtyvyys | maassa nopea (×12), ilmassa hidas (×3) |

- **Törmäys (collision.js):** laatikot ja ympyrät ruudukossa (`CELL` 8 m). Alle `STEPUP`-korkuiset esteet ylitetään askeltamalla.
  Katto pysäyttää hypyn (`ceilingAt`).
- **Kestävyys:** palautuu 22/s viiveen jälkeen; juoksu −13/s.
- **Kamera:** kolmas persoona, pehmeä liike, ei mene seinien tai maaston läpi; zoom hiiren rullalla (tai asetuksista). v2.88: rako esteisiin 0,22 m (`CAM_GAP`, ennen 0,1),
  kameran ympäriltä tarkistetaan 0,2 m sivuille, ylös ja alas (`CAM_R`), olkasiirtymä lyhenee seinän vieressä (`camSO`), lähin etäisyys seinän ollessa aivan takana 0,1 m (`CAM_MIN`,
  hahmo piilossa alle 1,2 m); korkeuden seuranta 10 % pehmeämpi (`CAM_TY_K` 12,6, ennen 14).
- **Raajojen törmäys (v2.88):** pää (0,14 m), kädet ja kyynärpäät (0,06 m) ja polvet (0,08 m) ovat osa osumalaatikkoa: asennon jälkeen tallennetut paikat (`limbCapture`)
  tarkistetaan seiniä, ovia, rakennusosia, kiviä ja puita vasten (`limbPen`) ja pelaaja työntyy ulos (`limbPush`, enintään 0,12 m/ruutu). Kyykyssä polvet pitävät pelaajan
  ~0,6 m seinästä. Käsi lasketaan enintään 0,6 m päähän (`LIMB_ARM_R`); pidemmälle ojennettu käsi koukistuu ja laskeutuu (`armWorldClear`). Lyönti, hakkuu ja jousen veto eivät työnnä.
- **Hahmo:** low-poly, kyynär- ja polvinivelet, kääntymisviive iskun alussa, kyykky polvet koukussa ja vaanimisasennossa,
  selässä yksi työkalu + kilpi (`backG`), kilven torjunta osoittaa eteenpäin.

## 3. Selviytyminen (environment.js `survival`, `calcFx`)

- **Nälkä:** 100 → 0 noin 1000 s:ssa; kylmässä × 1,3, iskiessä/juostessa × 1,15. Terveys palautuu 0,35/s (nälkä > 35), 0,15/s (> 0),
  levänneenä + 0,6/s.
- **Syöminen:** ruoka lisää kylläisyyttä ja terveyttä (`heal` 3/s). **Ähky (vatsakipu) vain, jos kylläisyys on jo ≥ 99 ja syö silti** (v2.00: täyteen syöty = 100, laskee vasta 60 s:n jälkeen)
  (52 s: kävely −10 %, kestävyys hitaammin, kramppi vie 12 kestävyyttä 8–14 s välein). Raaka liha: 45 % pahoinvointi (40 s).
- **Lihat (v2.80, arvot v3.02):** pienriistan liha (jänis, kettu, metso, porsas; yleinen) → paistettuna kylläisyys 25 / terveys 12; riistanliha (peura, poro, karju, emakko; epätavallinen) → 35 / 20; suurriistan liha (hirvi, karhu, hiidenkarhu, hiidenhirvi; harvinainen) → 50 / 32 + kestävyys 24. Raakana 2 / 3 / 4. Kypsyminen: pieni 7–10 s, riista 9–14 s, suuri 14–19 s. Nuotiolla: Lihakeitto (taso 2) 45 / 28 / 16; grillillä Juhla-ateria (taso 4) 70 / 56 / 40 + voima, varras 42 / 32 + voima. Puolukat 5 / – / 16, sieni 6 / 5, paistettu sieni (vain keittopadassa) 14 / 8. **v3.02 pataruoat** täyttävät eniten ja antavat Kylläinen-tilan (ks. Keittopata).
- **Tilat** (repun Tilat-osio, hiirellä lisätiedot ja ajastin): märkä (60 s, kuivuu 5× nopeammin tulella), kylmä (−7 % nopeus, −10 % isku,
  −40 % kestävyyden palautus), nälkä / nälkäinen, pahoinvointi, vatsakipu, ylikuormitus, levännyt (12 s tulen ja katon alla →
  360 s, kestävyys +45 %), voimistunut, lämmin, suojassa, hiipii.
- **Kylmä tulee:** märkänä, lumisateessa vuorilla tai yöllä ulkona ilman lämpimiä vaatteita, ellei tulen lähellä.
- **Lepo ja uni:** sänky asettaa herätyspaikan; nukkuminen vaatii yön, katon eikä vihollisia 20 m sisällä → seuraava aamu, levännyt. Terveys palautuu vain kodin lämmössä: Mukava +10 %, Lämmin koti +20 % (v2.09).
- **Kuoleman ruutu (Kaaduit):** kaikki valikot ja päävalikko sulkeutuvat, kursori näkyy, herätys napista tai Enterillä.
- **Päävalikon tausta (v1.25):** oletuksena 10 animoitua kuvaa (ei 3D-piirtoa valikossa); kuva arvotaan aina (v1.31, myös sivun avauksessa),
  vaihtuu 20 s välein. Asetus "Valikon tausta": kuvat / 3D-kamera (alla, v1.15).
- **Päävalikon tausta (v1.15):** kamera näyttää satunnaisia kohteita lähikuvina (biomit, järvi, hylätty leiri päivällä ja yöllä, eläimet),
  20 s / kohde, hidas kierto, vaihto mustan kautta; ensimmäinen kohde arvotaan joka latauksella.
- **Päävalikko (v1.14):** "Toimii parhaiten tietokoneella hiirellä ja näppäimistöllä" näkyy ruudun yläkeskellä kerran per käynnistys 3 s (v1.30) ja häipyy.
- **Ruoho (v1.00, v1.04 kasoina):** ohuita läpikuultavia heinäkasoja harvakseltaan biomin mukaan (ei kohteiden päällä), heiluu ja kallistuu tuulessa; asetus Grafiikka → Ruoho (Pois / Normaali / Täysi).
- **Kasvillisuuden esto (v1.04):** puut, kivet ja poimittavat eivät kasva uudelleen leirien, kiviröykkiöiden, linnakkeiden, raunioiden, portaalien ym. päälle (suoja 3,5–15 m).
- **Hylätyt leirit (v0.99):** 1–2 per kartta: sammunut nuotio (sytytä puulla), teltta jossa sänky (herätyspaikka, nukkuminen), tukki ja säkki tarvikkeineen. Teltan voi myös rakentaa itse (Kalusto).
- **Arkkukivet (v1.01, v1.03):** suljettu 3,5 m kivilinnake: arkulle pääsee juoksuhypyin viittä kapeaa siksak-pilaria pitkin muurin harjalle ja kierreportaita alas.
- **Kiviröykkiöt (v1.03):** 2 per kartta, avoin kivikasa, arkku näkyvissä keskellä (pieni saalis).
- **Aluevartijat (v0.97):** vartioalue 30–32 m; rajalla vartija jää seisomaan ja taistelemaan 1–10 s ennen paluuta, palaa jahtiin jos pelaaja tulee alueelle.
  **v1.09:** paluu kävellen (kalmo 30 m ≈ 21 s), paranee paluun aikana 1 %/s; pelaaja alle 8 m päässä keskeyttää paluun (myös alueen
  ulkopuolella) ja vartija taistelee niin kauan kuin pelaaja on alle 8 m päässä; sen jälkeen uusi 1–10 s ajastin ja paluu.
- **Kuokka ja lapio (v0.96):** kuokka vasen nostaa maata 0,3 m (perusväri), oikea palauttaa maan värin ja kasvillisuuden (v2.78: ruoho seuraa tarkkaa 1 m verkkoa `mudAt`, palautus kerralla lähes koko säteeltä); lapio vasen kaivaa 0,3 m kuopan (enint. 3 m), oikea tekee ruskean polun.
- **Tietoikkuna (v0.94):** Shift pohjassa ja hiiri esineen päällä (reppu, arkku, valmistus) → esineen tiedot kursorin vieressä.
- **Hautakasa (v0.93):** ei katoa koskaan; jos kaikki ei mahdu reppuun, avautuu arkkuikkunaksi, tyhjänä vajoaa maahan.
- **Kuolema:** koko reppu jää hautakasaan (valomajakka lähellä, pääkallo kartalla), herätys sängyltä tai rannalta. Kasaa ei voi poimia,
  ellei kaikki mahdu reppuun.

## 4. Keräily, puut ja maasto
- **Tarkka maanmuokkaus (v2.65):** lapio ja kuokka muokkaavat maata 1 m tarkkuudella (4× enemmän kärkiä kuin muu maasto); muokattu 16 × 16 m alue
  saa oman tiheän verkon ilman saumoja, ja se tallentuu. Kartan aivan reunalla ei voi muokata.

- **Solmut (resources.js `NODE`):** puut (kuusi, koivu, kelo, aarnipuu), kivet (lohkare, kupari- ja rautasuoni), poimittavat (oksa, kivi,
  piikivi, marjat, sieni), koristeet (pensas). Piirretään ruuduittain instansseina (`CHUNK_IMS`).
- **Puun koko** `s` 0,6–2,0 (pienet yleisimpiä); kestävyys ∝ s², saalis ∝ s. Isompi puu kaatuu hitaammin (alku hidas, k^2,6).
- **Kaatuminen (state.js `fallTree`):** oksat irtoavat kaatumisen aikana (30–90 % kohdalla) ja loput maahan osuessa, vajoavat maahan.
  Koivun oksat näkyvät jo pystypuussa (`TREE_BR`, sama asettelu). Lähellä kaatuva puu tärähdyttää ruutua; alle jäävä menettää 80 % terveydestä.
- **Pieni puu (s < 0,8) muuttuu suoraan tavaroiksi**; isompi jättää 1–2 tukkia, joita hakataan (lohkeamat, puupartikkelit) → puuta.
- **Uusiutuminen:** kaadetut puut kasvavat takaisin **kerran yössä** pelaajan **100 m** säteellä (`nightRegrow`), enintään 5 m alkuperäisestä
  paikasta, samaan biomiin. Muut solmut uusiutuvat ajan kuluttua (> 40 m pelaajasta). Marjat ja kasvit uusiutuvat nukkuessa.
  v3.80: ei koskaan 3 m lähemmäs pelaajan jälkiä (esineet maassa, haudat, kaivettu/korotettu maa, polut; kivelle myös taimi tai tukki) eikä 5 m lähemmäs pelaajaa.
- **Rakennusalue on suojattu:** ei kasvua 15 m:n säteelle mistään pelaajan rakennusosasta eikä työpenkin alueelle + 30 % (26 m) (`nearBase`).
- **Myrsky kaataa puun noin 5 s välein** 2–100 m päässä (ei aarnipuita eikä rakennusalueelta); 70 % tuulen suuntaan, 30 % satunnaisesti (v1.19).
- **Kaatuva puu (v1.19):** kaikki kaatuvat puut (myrsky, kirves, karhu) osuvat rungon alle jääviin: 80 % suurimmasta terveydestä, haarniska ei suojaa;
  osuu myös mobeihin, ei puun kaatanutta karhua. **Tuulen taivutus:** myrskyssä latva n. 12–17°, 10 m/s n. 3°.
- **Työkalutasot:** kirves/hakku taso 1–3 (piikivi/kivi, kupari, rauta); aarnipuu vaatii tason 3, rautasuoni tason 2.
- **Maanmuokkaus:** lapio tasoittaa ja tekee maasta multaisen (polut), kuokka nostaa maata ja palauttaa alkuperäisen (`TERRA`, `MUD`, tallentuu).
- **Esineet maassa** katoavat 5 min jälkeen (v1.17: aika kuluu vain, kun olet samassa ulottuvuudessa); maahan pudonneita ei tallenneta.
- **Täysi reppu (v1.17):** poiminta ei onnistu, jos kaikki ei mahdu (esine jää paikalleen), viesti "Reppu on täynnä – et voi poimia".

## 5. Valmistus ja esineet (items.js)

- **48 esinettä, 27 valmistusohjetta.** Työpisteet: työpenkki, ahjo, nuotio/grilli, sulatusuuni. Ohjeilla tasovaatimus (`lvl`).
- **Nuija:** mailamainen, ohut kahva kädessä ja paksu pää kärjessä (v1.06). Pelaajalla hiukset myös takaraivossa (piiloon kypärän alle).
- **Aseet:** puunuija, kivikirves, piikivikeihäs, kupari-/rautamiekka, kupari-/rautakirves, kupari-/rautahakku, hiidenmiekka (harvinainen).
  Jouset: metsästysjousi, hiidenjousi. Kilvet: puu, kupari, rauta. Panssarit: nahka, kupari, rauta, hiiden.
- **Laatu (★1–3):** kehittäminen parantaa vahinkoa, nopeutta ja jousen vetoa; käsisoihdun palamisaika +50 % per taso.
- **Löydetyt arkut ja tynnyrit:** avautuvat arkkuikkunaan kuten omat arkut; sisältö pysyy (`flags.fc`), esineitä voi ottaa ja jättää.
  **v4.70:** kerran avattu jää auki kaikille: raollaan, jos sisällä on jotain, ja kokonaan auki, kun se on tyhjä.
- **Repun käyttö:** napsautus valitsee, toinen napsautus siirtää/vaihtaa paikat, oikea puolittaa pinon, kaksoisnapsautus käyttää,
  Q pudottaa yhden, Shift+Q kaikki (v1.31: hiiren alla oleva esine, myös arkussa, ilman valintaa; itse pudotettu ei imeydy heti takaisin). Arkuissa napsautus–napsautus siirtää, Shift+napsautus siirtää heti. E sulkee valikot.
  **v1.08 (reppu ja arkku):** valittu ruutu sykkii oranssina ja nousee, sen kuvake seuraa hiirtä haamuna, kohderuudussa vihje
  Siirrä / Pinoa / Vaihda ja tietolaatikossa ohjeteksti. Valittuna oikea napsautus toiseen ruutuun siirtää puolet (tyhjään tai samaan
  esineeseen). Raahaus (hiiri pohjassa) siirtää ruutuun / pikapalkkiin; paneelin ulkopuolelle raahattu esine putoaa maahan.
  **v1.30:** oikea napsautus pinoon ottaa puolet valituksi (haamussa määrä), vasen laskee ne; oikealla raahaus siirtää puolet.
- **Valmistusehdotukset (v1.16):** kaksi osiota: "Voit valmistaa nyt" (aineet repussa, enint. 6; puuttuva työpiste merkitään, rakentamaton työpiste
  → myös toiseen osioon) ja "Hyödyllistä seuraavaksi" (enint. 4, pelin vaiheeseen sopivat). Järjestys: ei koskaan valmistettu → usein
  tarvittavat (nuolet, soihdut, ruoka) → valmistettu mutta ei mukana → välituotteet. Tarpeettomia varusteita ei ehdoteta.
- **Ehdotukset ja haku:** valmistuksen ja rakennusvalikon oletusvälilehti *Ehdotukset* näyttää syineen ne, joihin aineet ovat valmiina,
  puuttuvat tai paremmat varusteet ja pelin vaiheeseen sopivat rakennukset (työpenkki → nuotio → sänky → suoja → sulatin/ahjo).
  Hakukenttä hakee kaikista välilehdistä nimen osalla.
- **Tietopaneeli (reppu, napsautus):** nimi isolla, kaikki ominaisuudet taulukkona (esim. soihtu: palamisaika max ja jäljellä).
- **Päivitykset (★, reppu, arkku, tynnyri):** ensimmäinen painallus näyttää mitä muuttuu (nyt → uusi) ja hinnan; vasta **Päivitä nyt** päivittää.
- **Kodin lämpö v3.85 (varmistettu):** toimii 1×1…4×4-taloissa, harjakatolla, kivitalossa, L-talossa kulmakatoilla, kaksikerroksisessa (ylemmän kerroksen lattia käy alakerran katoksi) ja väliseinällisessä talossa; ovi auki yli 20 s → harmaa; aukkoikkuna, puuttuva seinä tai katon ruutu → ei kotia. Teltta ei ole koti (avoin).
- **Kodin lämpö v2.88:** jokaisen 16 säteen reitti tarkistetaan katon alla seinään asti (~2 m välein, `HOME_ROOF_STEP`): puuttuvan seinän kohdalta karkaava säde ei enää kelpaa, vaikka se osuisi 15 m:n sisällä toiseen rakennukseen, aitaan tai rinteeseen.
- **Kodin lämpö (v2.09):** kokonaan suljettu talo (seinät, katto, suljettu ovi, lasi-ikkunat – ei aukkoikkunoita) antaa tehosteen **Mukava lämpötila** (+0,5 terveyttä/s, nälkä kuluu 30 % hitaammin, nukkuessa +10 % terveyttä). Kun sisällä palaa nuotio, grillinuotio, seisova soihtu tai seinäsoihtu vähintään 5 s, tehoste on **Lämmin koti** (+1,0/s, nälkä −50 %, nukkuessa +20 %). Ovi saa olla auki 20 s, sitten tehoste harmaantuu; lämmönlähteen sammuttua Lämmin koti kestää 30 s; ulos lähtiessä tehoste hiipuu 20 s:ssa. Nukkuminen ei enää paranna täyteen.
- **Viholliset ja talot (v2.08):** suljettu ovi estää näkemisen (ikkunoista ja lasista näkee). Vihollinen muistaa sinut 30 s; jos pakenet taloon, se hajottaa oven, jos se on heikompi kuin lähin seinä, muuten lähimmän seinän, ja tulee sisään. Saman lajin lauma 20 m:n päästä liittyy mukaan. Kun muisti loppuu, vihollinen poistuu murtokohdasta.
- **Hiekka ja lasi (v2.07):** rannoilla harvinaisia hiekkakasoja (5–10 / kartta, uusiutuvat 20 min, 2–3 hiekkaa). Sulatusuunissa 2 hiekkaa → 1 lasi 15 s:ssa (enint. 20 hiekkaa, vuorotellen malmien kanssa).
- **Ikkunat ja ovet (v2.07):** Aukkoikkuna (2 puuta, 130) ja Kivinen aukkoikkuna (5 kiveä, 420); Puinen lasi-ikkuna (2 puuta + lasi, 100) ja Kivinen lasi-ikkuna (5 kiveä + lasi, 250) – lasi estää kulun, nuolet ja sateen, mutta olennot näkevät läpi; rikkoutuessa lasi särkyy ja jäljelle jää aukkoikkuna. Rautaovi 4 rautaa + 2 puuta, 900.
- **Puunuolet (v2.06):** pelkästä puusta (2 puuta → 15, työpenkki); putoavat 30 % ja kaartuvat tuulessa 20 % enemmän ja tekevät 40 % vähemmän vahinkoa kuin piikivinuolet. Tuuli kaartaa kaikkia nuolia 10 % enemmän kuin ennen.
- **Tähtäin (v2.05):** Z vaihtaa Viivasto / Pisteet / Kevyt / Pois; vilkkuessa apuviivasto ja piste samaan tahtiin.
- **Tähtäin (v2.04):** kyykkytähtäimen merkit suoraan pisteen alla; X kytkee täyden vedon vilkkumisen (oletus pois, 3 s välein, piste ja viivat yhtä aikaa); tuulen suunta ja nopeus näkyvät aina jousta jännittäessä ristikon yläpuolella. Linnakkeen muurin harjalla voi kävellä.
- **Kyykkytähtäin (v2.03):** täydellä vedolla kyykyssä näkyy todellinen lentorata metrimerkkeineen ja osumakohta (huomioi katsekulman, painovoiman ja tuulen); Z vaihtaa tyyliä (Viivasto, Pisteet, Kevyt). Täydellä vedolla piste pienenee ja himmenee 2 s välein; ohjeet C- ja Z-näppäimille. Jousta jännitettävä vähintään 0,4 s.
- **Valot (v2.03):** asetukset "Valojen näkyvyysetäisyys" (40 m … koko kartta) ja "Valon kantama" (17–32 m); High+/Ultra pitkät etäisyydet, Ultran varjot 220 m. Tulinuolen liekki hehkuu kauas.
- **Esineet maassa (v2.02):** aseet, työkalut, jouset, kilvet, haarniskat, avaimet, arvoesineet ja juomat näkyvät oikeina 3D-malleina; raaka-aineet ja ruoka kuvakkeina.
- **Jousi (v2.01):** nuoli osuu ristikon kohtaan myös olentoihin; jousta pitää jännittää vähintään 0,4 s (v2.03) (muuten peruuntuu, nuoli ei kulu); tuuli kaartaa nuolta hieman (sulitettua puolet) ja kova tuuli (≥ 8 m/s) näkyy varoituksena ⚠ suuntanuolineen jännittäessä. Tulinuoli valaisee kohteessa kirkkaasti 5 s (sateessa 1,6 s pehmeästi hiipuen).
- **Juomat (v2.00):** Parannusjuoma (punainen) palauttaa terveyden heti täyteen; Elpymisjuoma (vihreä) +1 terveys/s minuutin; Sisujuoma (sininen) pitää kylläisyyden täynnä 5 min ja kestävyyden 30 s. Löytyvät arkuista (10 % / juoma / arkku), juodaan pikapaikasta.
- **Kylläisyys (v2.00):** täyteen syöty = 100, ja mittari alkaa laskea vasta minuutin kuluttua.
- **DEV Å (v2.00):** esinevalikko – pikavalinnat ja esinehaku.
- **Pomot murskaavat (v1.99):** pomo tuhoaa kulkiessaan alleen/eteensä jäävät rakennelmat (seinät, aidat, ovet, lattiat, katot, työpisteet, sängyt) ja kaataa puut; arkut ja tynnyrit säilyvät. Ei nukkuessa eikä herätessä.
- **Ulottuvuuksissa rakentaminen (v1.99):** vain työpenkki, vapaalle lattialle (ei seinän tai esineen päälle); muusta tulee ilmoitus. Hautakummussa ei rakenneta.
- **Nuolet (v1.98):** pysähtyvät tarkasti pintaan (seinät, suljetut ovet, muurit, puut, kivet, maa, vesi). Osumasta: nuoli häviää 10 s (tulinuoli 8 s), tulinuolen liekki ja valo sammuvat 5 s:ssa; sade (ei katon alla) tai vesi sammuttaa heti osuessa.
- **Tuli:** palava käsisoihtu sytyttää lyödyn, tulinuoli osumansa: 5–10 s, 5 hp/s; sade tai vesi sammuttaa heti.
  **v1.97:** märkä (sataa ja ei katon alla, tai vedessä) ei syty lainkaan – pelaaja eikä olento; katon alla sateessa syttyy ja palaa. Sammutuksen jälkeen 3 s jäähy; syttymisilmoitus enintään 12 s välein.
  Suonäkki syntyy öisin suolla (22 % suon yöspawneista, enintään yksi väijyjä kerrallaan).
- **Ammukset:** piikivinuolet ja tulinuolet (+ pihka). Oletuksena käytetään heikointa ensin (`AMMO`-järjestys); repusta voi valita ammuksen
  ("Käytä ammuksena"), uusi painallus palauttaa automaattiseen.
- **Hiipiminen (kyykky):** paikallaan eläimet eivät huomaa; liikkuessa 1,5 m (eläin katsoo kohti) / 0,9 m (selin). Kävely 7 m, juoksu 16 m, ase ×1,4.
- **Kahden käden ote:** kirveellä vasen käsi tarttuu varteen (IK `armIK` napavektorilla, kyynärpää alas-ulos); jousen vedossa vetokäsi on jänteellä.
- **Lyönnit:** nosto pään/olan yli → isku viistosti alas vartalon eteen → loppuliike edessä; vuorottelevat suunnat. Kädet eivät mene vartalon läpi (`armClear`).
- **Selässä kannettavat:** kilpi ja jousi selässä, yksi muu työkalu/ase selässä; vasara roikkuu vyöllä takana (heiluu kävellessä).
- **Jousi:** hiiren vasen pohjassa jännittää, vapautus laukaisee (veto > 0,15). Täysi veto 1,6 s (laatu 2: 1,3 s, laatu 3: 1,07 s); vajaa veto = vähemmän vahinkoa, hitaampi nuoli, jyrkempi kaari.
  **Vetoasento (v1.22):** vartalo kääntyy sivuttain, jousi keskellä edessä, oikea käsi vetää jänteen posken oikealle puolelle; levossa jousi heiluu käden mukana.
  **Tähtäys (v1.23):** ympyrä = hajonta: vedon alussa n. 10°, pienenee vedettäessä (keltainen → punainen), täysi veto paikallaan = 0° (pieni ympyrä + piste); liike lisää 2–3°.
  **Jouset (v1.23):** hiidenjousi vetää 1,15 s, nuoli +25 % nopeampi, hajonta ×0,7; ★ nopeuttaa vetoa ja pienentää hajontaa.
- **Nuolet (v1.23):** puunuoli (v2.06) = heikoin (putoaa +30 %, tuuli +20 %, vahinko −40 %); piikivi = perus; sulitettu +25 % nopeus, −40 % pudotus, +15 % vahinko, tuuli puolet; tulinuoli = perus + sytyttää. Asetus: tulinuolten valo (oletus pois).
- **Kestävyys / isku (v1.23):** kupari −10 %, rauta −20 %, hiiden −30 %; kilven torjunta kuluttaa puu 90 %, kupari 75 %, rauta 60 % iskusta.
- **Palava mob (v1.23):** isommat liekit, kipinöitä ja savua, oranssi valo maahan.
- **Repun käyttö (v1.32):** kiinteä kolmen sarakkeen näkymä (ruudukko | tiedot | valmistus), mikään ei liiku. Napsautus valitsee,
  toinen napsautus siirtää. Haarniska/vaate, kilpi, soihtu ja nuolet otetaan käyttöön jo valintanapsautuksella (keltainen); jos seuraava
  napsautus siirtää esineen, käyttöönotto perutaan. Ruoka syödään VAIN pikapaikan numerolla. Pudotus (Q, Pudota-nappi, raahaus ulos) heittää
  esineen ~3 m eteenpäin kameran suuntaan.
- **Reppu:** 32 paikkaa, kehitys +8 paikkaa / +40 painoa (2 tasoa). Arkku 16→24→32, tynnyri 10→16→22.
- **Roskakori (v4.59):** työpiste tasolta 15, 6 puuta (vasara, työpenkki 20 m). Avoin puusaavi, 8 paikkaa (ei laajennusta), aukeaa kuin arkku (E).
  **Tyhjennä** → sisältö häviää 60 sekunnissa (laskuri ikkunassa ja kehotteessa "Avaa roskakori (tyhjenee 0:42)", **Peru tyhjennys**). Avaimet, sinetti,
  kruunusirpaleet, sydän ja hiidenkivet eivät tuhoudu: ne katoavat ja arvotaan saaren arkkuihin kuten muutkin hukatut arvoesineet.
  Purku vaatii tyhjän korin. Moninpelissä tyhjentää isäntä (odottaa, jos joku pitää koria auki).
- **Avaimet:** Jääavain, Kalmon sinetti (v2.62, Routaportin toinen lukko), Luuavain, Aarniavain (ulottuvuuksien portit).

## 6. Rakentaminen (pieces.js, building.js)

- **Mitat:** ruudukko `G` 2,5 m, seinä `WH` 2,6 m, oviaukko 1,7 × 2,3 m, portaiden askelma alle `STEPUP`.
- **Työpenkki** tekee 20 m rakennusalueen (`BENCH_R`, oranssi raja näkyy vasara kädessä). Nuotio ja työpenkki eivät tarvitse aluetta.
- **Osat:** lattiat, seinät (täysi, ikkuna, puoli/neljännes pysty/vaaka, vino, päätykolmio), ovet, katot (olki, loiva, harja, v3.85 ulko- ja sisäkulmat + kiviversiot),
  palkit, pylväät (ohut, lyhyt, pitkä), raput, portaat, tikkaat, paaluaita, seisova soihtu, työpisteet, sänky, arkku, tynnyri; kiviversiot.
- **Kohdistustilat (G):** ruudukko (2,5 m), **1 m**, puoli (1,25 m), **3D** (vaaka- + pystyruudukko, korkeus WH/4 portain), vapaa (0,25 m),
  reuna, **jatko** (v2.13). Ruudukkotiloissa kaikki osat kohdistuvat: lattiat ruutujen keskelle, seinät reunoille, **pylväät kulmiin, muut ruudun keskelle**.
- **Kaluste seinää vasten (v3.85):** ruudukko-/jatkotilassa ruudun reunaa (enintään 0,32·G = 0,8 m reunasta, `FW_EDGE`) tähdätessä kaluste tai
  työpiste siirtyy ruudun keskeltä tasan reunan seinää vasten (rako 0,02 m), nurkassa molempia vasten; ovi, tikkaat ja seinätön reuna eivät siirrä.
  Seinään tai kalusteeseen tähdätessä ruudukko on lähimmän lattian ruudukko (ennen maailman).
- **Katot (v3.85):** räystäs ja olkihapsu vain katon ulkoreunoilla (jatkuva lape, harja ja vierekkäiset katot liittyvät saumatta), harjalla
  harjapuu. **Kulmakatot** (olki, loiva, kivi, loiva kivi): ulkokulma (räystäät kahdella sivulla, aumakaton kulma) ja sisäkulma (L-talon
  taitekohta), erillisinä rakennusosina Katot- ja Kivikatot-välilehdillä. Ulkokulman viisteellä harjapuu, olkikuvio sama kuin lappeissa. Hinta 3 puuta / 5 kiveä.
- **Katon jatko (v3.85, kaikki tilat paitsi vapaa):** kattoon tähdätessä uusi katto katsotulle sivulle niin, että reunat kohtaavat: sivulle
  samaan tasoon, yläreunasta ylös (sama suunta) tai harjaksi (kierretty vastakkain), alareunasta alas. G **jatko**-tilassa kierto valitaan
  itse sopivaksi. Lattia jatkuu jatko-tilassa viereiseen ruutuun.
- **Tikkaat (v2.13):** asennot pysty, 1:3 ja 1:2 (Shift+R): jokainen tikas nousee 2,6 m ja siirtyy 0 / 0,83 / 1,25 m → 3 tikasta 1:3 tai 2 tikasta
  1:2 = tasan 1 ruutu sivulle. Seinän pintaan tähdätessä tikkaat nojaavat seinään (alareuna maassa/seinän alareunassa).
- **Jatkokohdistus (v2.13; v3.85 myös katot ja lattiat, ks. yllä):** tikkaat ja portaat (raput, portaikko, kiviversiot) napsahtavat alemman yläpään jatkoksi kaikissa tiloissa (alle 1,3 m),
  G-tilassa **jatko** 3 m päästä. Jatko ottaa alemman kulman ja suunnan; portailla R = 90°: suoraan, käännös 90° tai U-käännös (tasanteeksi lattia).
  Sivupuut, puolat ja portaiden sivupalkit jatkuvat saumattomasti.
- **3D-tila:** näkyvä 3D-hila haamun ympärillä (pystytolpat ruudukon kulmissa, vaakaruudukot WH/2 välein kahteen kerrokseen).
- **Pystykohdistus (H):** auto, pysty (Q/Z nostaa/laskee), 3D (seuraava kerros näkyy).
- **Reunakohdistus (`smartSnap`, kaikki G-tilat paitsi vapaa, kaikki osat):** kohteen muoto = törmäyslaatikoiden rajaus.
  - Yläpinta tai sivun ylin kaista (30 % korkeudesta, 0,12–0,5 m) → **päälle**: keskelle, reunalle tai kulmaan (sivulta: katsottu sivu +
    vasen/oikea yläkulma). Esim. pylvään yläkulma → lattia/palkki/pylväs pylvään yläpuolelle katsottuun suuntaan.
  - Seinän/palkin pääty tai sivun uloin 15 % → jatko samaan linjaan. Sivun keski → viereen (vain reuna-tilassa).
  - Kokosäännöt (ohut < 0,4 m): ohut+ohut keskitetty, ohut kohde → osan reuna kohteen keskilinjalle, ohut osa → kohteen reunalle/kulmaan,
    muuten reunat tasan. Lattia/katto ohuen kohteen päällä seuraa ruudukkoa: ruudukkoviivalla oleva pylväs → katsottu ruutu.
  - Seinä/palkki kääntyy katsotun reunan suuntaiseksi (seinän päällä samaan suuntaan). Ruudukkotiloissa lattian yläpinta ja sivujen
    keskiosat kohdistuvat tavalliseen ruudukkoon. Ei vinoille (45°) kohteille, katoille, portaille eikä tikkaille.
- **Kääntö:** R = 45°, Shift+R = asento (kolmiot/vinoseinät 4 asentoa, palkit 5 kulmaa, portaat 3 jyrkkyyttä).
- **Rakennusnäppäimet** (R, Shift+R, G, H, Q, Z) toimivat ja ilmoittavat vain rakennustilassa: vasara kädessä ja osa valittuna (`isBuilding`).
- **Säännöt (`validPlace`):** sama osa samaan paikkaan kielletty, ei liian syvälle veteen, katto ei pelaajan päälle, maksu repusta.
- **Kunto:** 3 vauriotasoa näkyvät tekstuurissa; vasara: X purkaa (materiaalit takaisin), F korjaa. Paaluaita kestää mobit (piikit vahingoittavat).
- **Kivet ja säiliöt (v2.63, v4.93):** kiven osuma on sen näkyvä muoto kaikilla grafiikoilla ja kaikilla pelaajilla: päällä voi seistä siellä, missä pinta on, ja viistosta kyljestä pääsee viereen; kaikki säiliöt (arkut, kirstut, tynnyrit,
  leirin säkki) ovat kiinteitä ja niiden päällä voi seistä.
- **Ovet:** kaksipuoliset, aukeavat pelaajasta poispäin. Katoilla voi kävellä.
  **v2.60:** ovi kääntyy 0,6 s pehmeästi (liike hidastuu loppua kohti, `DOOR_T`, `doorTick`). Avatessa oviaukko vapautuu heti, sulkiessa este
  palaa vasta, kun ovi on kiinni. Jos pelaaja seisoo oviaukossa, ovi ei sulkeudu ("Seisot oviaukossa"). Ladattu tallennus näyttää asennon suoraan.
- **Sade ja valo** eivät tule katon läpi (`roofTopAt`, `indoorK`).

## 7. Tuli ja valo

- **Polttoaineet (v2.91, v2.94 ×1,5):** kaikki palavat samalla fysiikalla (pihka 2× puu, hiili 10× puu), soihdut pysyvät 2× pidempään samalla polttoaineella; v2.94 jokainen polttoaine lämmittää 1,5× kauemmin (`FUEL_K`).
- **Nuotio/grilli:** polttoaine ≤ 40 yksikköä (`FUEL_MAX`), yksikkö `FIRE_UNIT` 67,5 s (v2.94): puu 1 = 67,5 s, pihka 2 = 2 min 15 s, hiili 10 = 11 min 15 s (`FIRE_FUEL`), täynnä 45 min. Lisäys vain kun alle 50 %.
  Grilli kypsentää 4 ruokaa kerrallaan (oma ajastin 9–14 s); 2× ajalla ruoka palaa hiileksi.
- **Soihdut (seinäsoihtu, seisova soihtu, kivinen soihtupylväs), v2.91:** E lisää yhden: pihka 4,5 min, puu 2¼ min, hiili 22,5 min (v2.94 `TORCH_FUEL`, järjestys pihka → puu → hiili), enintään 60 min (`TORCH_CAP`): seinäsoihtu tunnin ≈ 13–14 pihkaa. Rakennettuna seinäsoihtu 22,5 min, seisova 7,5 min. Lyöminen sammuttaa tulen.
- **Käsisoihtu:** palaa **405 s** (v2.94; ★2 607 s, ★3 810 s; juostessa 20 % nopeammin), pihka lisää 4,5 min; vesi ja mikä tahansa sade taivasalla sammuttavat (v4.90, ennen vain kova sade), eikä se syty sateessa edes tulen vieressä; sytytys toisen liekin vieressä 2,5 s.
- **Valot:** enintään 6 lähintä valonlähdettä kerralla (asetus), yhteisvalon katto (`LIGHT_CAP`), elävä välke.
- **Varjot:** aurinko/kuu (varjokartta 2048, alue 55 m); lähimmän tulen varjot pimeällä (päivitys tiheä pelaajan ollessa 17 m sisällä, kerran
  poistuttaessa); käsisoihdun pieni varjo pimeällä.
  **v2.42:** vaalennus tehdään pääosin itse varjoon (30 % tasaisena valona) → low poly -kolmioiden kirkkauserot (esim. illalla vuorten muodot) säilyvät.
  **v2.34:** metsissä varjot 20 % vaaleammat; kaikki varjot keskipäivällä vielä 15 % vaaleammat ja hämärässä/yöllä 15 % tummemmat (liukuu auringon mukaan).
  **v2.33:** avoimissa biomeissa (niitty, ranta, meri, nummi, tunturi, rakka, vuori, huiput, suo) varjot ovat 40 % vaaleammat; metsissä
  (koivulehto, korpi, jäkäläkangas, aarnimetsä) ennallaan. Vaihto häivyttyy hitaasti (n. 5–8 s) biomin rajalla.

## 8. Taistelu (actions.js)

- **Isku:** kestävyys aseen `st`, kesto `spd`; nyrkki 3 vahinkoa. Vahinkotyypit: viilto, murskaus, pisto, tuli – viholliset heikkoja/vahvoja.
- **Hiiviskelyisku:** kyykyssä huomaamattomaan viholliseen × 2.
- **Torjunta (hiiren oikea, kilpi):** vain edestä, kestävyys = 90 % iskusta, vähennys kilven `block` (max 95 %); kestävyyden loppuessa torjunta murtuu.
- **Panssari:** vahinko × 20 / (20 + panssari). Iskun jälkeen 0,25 s suoja.
- **Keihäs** osoittaa kohdetta, kirves lyö viistosti vuorotellen.

- **Pomojen terveys:** isot pomot eivät parane; ulottuvuuspomon ja vartijan terveys säilyy poistuttaessa. Alttarin hiidenkivet jäävät
  alttarille, jos vartija vajoaa takaisin – uusi herätys ilman uusia kiviä.

## 9. Viholliset ja eläimet (mobs.js, ai.js)
- **v2.63:** arkkukivilinnakkeen muuri estää näkemisen; muurin takana olento muistaa pelaajan 3 s. Törmäysääni vain kovasta vauhdista (3 s tauko).
- **v2.63 Kalmanummi:** usva Aarnimetsän tapaan (näkyvyys ~52 m), harmaampi ja hämärämpi, vaihtuu sisään ja ulos pehmeästi ~5 s.

- **Nopeudet −15 %** (`MOB_SPD` 0,85 kaikessa liikkeessä).
- **Terveyspalkit (v2.26):** piilossa, kunnes tähtäin on olennon päällä (alle 12 m, vaikeat ≥ 3 kalloa alle 70 m). Jos olento ei ole täysissä
  voimissa, palkki näkyy myös, kun olento on 10 % ruudun leveydestä tähtäimen ympärillä (~13°, alle 20 m). Vahingon jälkeen palkki näkyy 5 s
  katsomatta – paitsi jos olento on yli 40 m päässä ja maaston tai esteiden takana. (Alla vanhemmat säännöt; nämä korvaavat ne.)
- **Terveyspalkit (v1.21):** rivi = 100 hp, rivit päällekkäin (enint. 5, ylin tyhjenee ensin), yli 500 hp:lla toinen värikerros (oranssi).
- **Terveyspalkit:** mobin yläpuolella (mallin korkeus + 0,45 m), nimi ja pääkallot palkin yllä; näkyy kun katse osuu mobiin (~11°, vahvat ~9°)
  alle 12 m (vahvat 70 m) tai 10 s osuman jälkeen. Pomoilla oma palkki ruudun yläreunassa.
- **Kävely (v4.70):** kädet heiluvat maltillisesti eteen ja taakse (±18°), sivulle vain hieman.
- **Juoksu (v0.93):** harppova juoksuanimaatio (takajalka taakse, polvi ylös, kädet koukussa); kävelyaskel hieman pidempi.
  **v1.13:** runko keinuu sivuttain edessä olevan jalan puolelle (kävely ±2°, juoksu ±5°); juoksusta kävelyyn etukeno ja askel palautuvat pehmeästi (~1,2 s).
- **Kalmanpesä (v0.93):** murskautuu millä tahansa, muulla kuin hakulla kaksi kertaa hitaammin; murskatun pesän ympärille ei synny mobeja.
- **Harppovat hirviöt (v0.92):** kaksijalkaiset hirviöt liikkuvat 10 % nopeammin pitkin, keinuvin askelin ja lyövät 10 % kauemmas.
- **Tönäisy (v1.31):** arvo ilman yksikköä, N = N/2 m tavalliseen viholliseen (10 = 5 m); nuija 6 (eniten), kivikirves 2, keihäs ja rautakirves 3,
  hiidenmiekka 3,5; isot olennot lentävät vähemmän. Tönäisty vihollinen on kyvytön lennon ajan (ei kävele eikä lyö).
- **Ulottuvuusmobit (v0.91):** teeman mukaiset koristeet (huurre/jää, hautavaatteet ja pronssikorut, sammal ja hohtavat sienet), liekkimäisesti
  sykkivät silmät ulottuvuuden värillä (kirkastuvat jahdatessa, räpäyttävät), +10 % terveys ja lisäsaalis. Ulkomaailman mobit ennallaan.
- **Haarniskat (v0.90):** jokaisella oma painava malli ja kypärä/huppu (kasvot näkyvät; Hiidenpanssarissa suljettu visiiri): nahkavaatteet,
  karhuntaljahaarniska (uusi: 2 taljaa + 4 nahkaa, arm 10, ei hidasta), kupari-, rauta- ja Hiidenpanssari. Kilpi ja selkätavarat siirtyvät
  haarniskan pinnalle, kun haarniska on päällä.
- **Pomot (v0.89):** Kalmanvartija ryntää harvemmin (25 %, väh. 8 s välein) ja sen huitaisun/maahaniskun ennakko on 40 % pidempi;
  kiviä heittävien pomojen (vartija, Jäätär) hyökkäykset ovat 10 % hitaampia ja kivi lentää 30 % hitaammin. Vartija vajoaa 3 s:ssa maahan ja nousee herätettäessä 2,5 s:ssa (v0.95, haavoittumaton sillä aikaa). Vajonneen vartijan alttari jää
  valmiiksi (3/3 kiveä näkyvissä) – herätys ei vaadi uusia kiviä.
- **Eläinten luonteet (v0.85, `per`):** jänis jähmettyy ja pakenee siksakkia, kettu jää katsomaan matkan päästä, metso antaa tulla lähelle
  ja lehahtaa 14–24 m, porolauma pakenee yhdessä. Uudet eläimet: metsäjänis, kettu, metso (sulat → sulitetut nuolet), poro.
- **Joskus vihaiset (v0.86, `temper`):** hirvi (35 % suuttuu alle 6 m:ssä, ryntää ja tönäisee ~2 m), ilves (yöllä hyökkää haavoittuneen
  < 50 % kimppuun, muuten väistää), ahma (suuttuu raa'asta lihasta repussa), emakko (puolustaa 2–4 porsastaan alle 7 m:ssä ja suuttuu aina, kun sen oma porsas säikähtää sinua, missä tahansa – v2.14; emon kuoltua sen porsaat jäävät orpolaumaksi, joka pelkää 2× kauempaa; rauhallisena perhehetket: nuuhkaisu, leikki, tonkiminen). Rauhoittuvat
  12 s:n kuluttua, kun pelaaja on kaukana.
- **Karhu (v0.87):** 120 hp, murisee 14 m:ssä ja hyökkää alle 8 m:ssä tai lyötynä; lyö liikkeestä pysähtymättä, tönäisee ~3,5 m, kaataa
  jahdatessaan edessään olevat puut tukeiksi, palautuu (5 %/s), jos sitä ei lyödä minuuttiin. Pelaaja pääsee juosten karkuun. Saalis
  karhuntalja → Karhuntaljamatto.
- **Harvinaiset pelottavat (v0.88):** vain öisin (≈ kerran 5 min, yksi kerrallaan): Hiidenkarhu, Hiidenhirvi, Kalmasusi (ulvoo ensin),
  Suonäkki (nousee suon lätäköstä). Huomatessaan pelaajan seuraavat 30–60 s, poistuvat 5 s ja unohtavat – suuttuvat uudelleen vain nähdessään
  pelaajan. Katoavat aamulla, jos eivät jahtaa.
- **Eläinmallit:** `makeAnimal` (nivelletyt jalat – nivel rungon sisällä, lapa/reisi kylkeen; kaula rinnasta pään tyveen, kuono, korvat, häntä; peuran sarvet, karjun harjas ja torahampaat, suden kaulus, routasuden jääpiikit).
- **Eläimet** (peura, villikarju): säikähtävät kävellen 7 m, juosten 16 m, ase kädessä × 1,4, kyykyssä paikallaan ei lainkaan, hiipiessä 1,5 m (kohti) / 0,9 m (selin); lyöty pelkää 10 s.
- **Viholliset** (sammalhiisi, harmaasusi, kalmo, ylimys, kivivartija, routasusi): tarvitsevat näköyhteyden; huomaavat pelaajan aina 10 s
  vahingon jälkeen (myös jousella); kyykky puolittaa huomausetäisyyden, yö × 1,35. Ilman näköyhteyttä 3 s → luopuvat.
- **Tulen pelko:** nuotio 7 m, seisova soihtu 5 m, käsisoihtu 6 m (ei luolastossa) – kaikki paitsi ylimys ja pomot.
- **Piiritys:** (v2.08) talossa olevaa pelaajaa muistava vihollinen hajottaa oven, jos se on heikompi kuin lähin seinä, muuten lähimmän seinän (2× vahinko), ja tulee aukosta sisään.
- **Terveyspalkit:** näkyvät lyödyllä tai lähellä katsottaessa; pääkallot kertovat vaikeuden; vaikeat (≥ 3 kalloa) näkyvät kaukaa ja
  parantuvat 30 s iskuttomuuden jälkeen.
- **Spawneri (`spawner`):** 2,5 s välein 38–68 m päähän biomin taulukosta (`SPAWN`), katto 10 (yö 14); ei rakennusten, löytöpaikkojen
  (50 m) eikä aloitusrannan lähelle päivällä.
- **Vartijat (`GUARDS`):** löytöpaikkojen ja portaalien vartijat syntyvät < 75 m, pysyvät paikallaan (palaavat 15–16 m jälkeen), kaatuminen tallentuu.

- **Syntyanimaatio (v2.14):** uusi olento häivytetään näkyviin makuulla (0,8 s) ja nousee: nelijalkaiset etujalat ensin (istuva asento),
  sitten takajalat ja pään ravistus; kaksijalkaiset vatsallaan → punnerrus → polvilleen → seisomaan. Kesto 2,5 s; osuma tai säikähdys
  nostaa heti (~0,2 s). Ei pomoille, maasta nouseville väijyjille eikä valmiiksi paikalla oleville (luolat, vartijat).
- **Kalmanummi (v2.14):** kalmot ja ylimykset eivät pala auringossa nummella. Kalmanvartijan taistelun aikana Kalmankehän ympärille
  (60 m kehästä) ei synny kalmoja itsestään – vain vartijan kutsumat.

## 10. Pomot

- **Kalmanvartija (Kalmankehä):** herätetään 3 hiidenkivellä alttarilla; vaihe 2 alle 50 % (kalmot maasta); palaa maahan > 90 m päässä
  (kivet jäävät alttarille). Kaatuminen = voitto.
- **Pomojen iskut (v1.17):** ryntäys enintään kerran 10 s:ssa; maahaniskussa kädet ylhäällä latautumassa 0,8 s ennen iskua.
- **Ulottuvuuksien pomot** (Jäätär, Kalmaherra, Aarnihirviö, `realmBossAI`): nukkuvat kunnes < 17 m; vaiheet 100–66 / 66–33 / 33–0 %
  (nopeampi). Iskut: pyyhkäisy, maahanlyönti, rynnäkkö, kiven heitto, nova (vaihe 3, väistä hyppäämällä), kutsu (apulaiset, max 4).
  Pudottavat raudan, kuparin, hiidenkiven ja seuraavan avaimen (suoraan reppuun).

## 11. Hautakumpu ja ulottuvuudet (landmarks.js, dungeons.js)

- **Hautakummun suu (v2.49):** portin aukosta näkyy kapeneva ja laskeva kivikäytävä, jonka läpikuultavat mustat levyt (7 × 30 %) syventävät
  pimeyttä (stencil-ikkuna: näkyy vain aukon läpi, maasto ei peitä). Portin takana kivimassa; kaikki osat ulottuvat maahan asti.
- **Hautakumpu:** kiinteä luolasto (`DMAP`), 3 hautakirstua (hiidenkivet), kalmot ja ylimys, seinäsoihdut, luut, tippukivet, tynnyrit.
- **Ulottuvuudet:** Routaluola (sokkelo), Kalmankammio (huoneet), Aarnihauta (luola, kivimöhkäleseinät, epätasainen lattia 0–0,45 m).
  Pohja arvotaan ensimmäisellä käynnillä (`flags.rs`), rakennetaan vasta sisään astuessa ja piirretään vain siellä ollessa.
  Katto 7,6 m. Sisältö: soihdut telineissä, luut, tippukivet + pisarat, lätäköt, usva ja höyry, arkut ja tynnyrit, Kalmanpesä-spawneri
  (3 vihollista 20 s välein, kun edelliset kuolleet ja pelaaja < 26 m). **Kalmanpesän voi murskata hakulla** (kestävyys 240, isku =
  louhintateho, kivihakulla 20 iskua) → rauniot, saalista ja 40 XP; tuhottu pesä pysyy tuhottuna (`flags.sd`).
- **Etenemisketju (v2.62):** Kalmon sinetti (Hautakummun ylimys) + Jääavain (maailman arkku) → Routaportti (kaksi lukkoa, kumpi tahansa ensin,
  teksti ✓/✗) → Routaluola → Luuavain → Kalmankammio → Aarniavain → Aarnihauta → 3 kruunusirpaletta → Kalmankehä → Kalmanvartija.
  Varmistus: lukko aukeaa ilman esinettä, jos lähde on jo käyty (arkku avattu, ylimys tai pomo kaadettu) tai ulottuvuudessa on käyty.
- **Avaimen kätkijä (v2.62):** näyttävä riimukivi korkealla vuorella, ei kartalla ennen kuin siellä käy. Kertoo runollisesti seuraavan avaimen tai
  esineen paikan pelitilanteen mukaan; 15 min ilman edistymistä → tarkempi vihje ja ilmoitus. Avaimen arkkua ei merkitä kartalle.
- **Hiidenkivet (v2.62):** tasan 9 – maailmassa 4 (Hautakummun kirstut 2 + arkut 2, arvotaan maailman arkkuihin), ulottuvuuspomot 3,
  Routaluolan ja Kalmankammion arkussa 1 + 1. Riittää hiidenjouseen (2), -miekkaan (3) ja -panssariin (4).
- **Portaalisuoja:** 3,2 s siirtymän jälkeen viholliset eivät voi vahingoittaa eivätkä aloita jahtia; viholliset ≥ 10 ruudun päässä sisäänkäynnistä.

## 12. Löytöpaikat, tarina ja eteneminen

- **Rauniotalot ja arkkukivet** arkkuineen ja vartijoineen; löytyvät kartalle 30 m päästä.
- **Riimukivet:** 3 kiinteää + 6 arvottua; vihjeet laskevat suunnan ja etäisyyden ja merkitsevät paikkoja karttaan.
- **Karttapilvet:** kartta paljastuu kulkiessa (`explored`); löydetty paikka näkyy vain paljastetulla alueella. DEV-valikossa (Ä) voi paljastaa koko kartan ja kaikki kohteet sekä hakea minkä tahansa esineen nimellä haluttu määrä (1–999; ylimenevä putoaa maahan).
- **Tehtäväketju (`QUESTS`, 13 kpl):** näkyy oikeassa yläkulmassa suunnan ja etäisyyden kanssa; +60 XP.
- **Tavoitteet (`GOALS`), saavutukset (`ACH`, pysyvät bonukset), taso ja XP** (J-paneeli); reseptejä aukeaa tasoilla.

## 13. Sää, vuorokausi ja taivas (environment.js)

- **Vuorokausi** 720 s (yö kun `dayT` < 0,21 tai > 0,79), pehmeä hämärä, kuu vaiheineen, tähdet.
- **Sää:** selkeä, pilvinen, tuulinen, tihku, sade, myrsky (salamat, puiden kaatuminen), lumisade (vuorilla), sumu.
- **Tuuli (v0.84):** suunta pysyy 2–6 min ja kääntyy hitaasti (40–90 s, enint. 120°); nopeus säästä (selkeä 1–4 … myrsky 15–22 m/s) + puuskat.
  Pilvet (myös kartalla) liikkuvat tuulen suuntaan, puut kallistuvat ja heiluvat, sade viistää, savu ja kipinät ajautuvat, nuolet kallistuvat
  (13 m/s ≈ 0,5 m / 30 m). Ison kartan oikeassa yläkulmassa iso kompassi, "Tuuli suunnasta / X m/s" ja voimakkuuspalkki – läpikuultava, häipyy kun hiiri viedään sen päälle, ja kartan merkit + pelaajan nuoli näkyvät sen päällä (v1.07); kartan päällä liukuvat tuuliviirut (v1.04); minikartan reunalla tuulinuoli + m/s.
- **Ilmavirta (v4.93):** savu, höyry, usva, pöly ja lumi kulkevat tuulen mukaan, mutta maan pinnassa hitaammin: tyynellä 0,14 m/s, tavallisessa säässä 0,4, tuulisella 1,4 ja myrskyssä 2,4 m/s. Ylempänä ilma liikkuu nopeammin, luolissa ja ulottuvuuksissa se seisoo.
  Usva kuuluu tyyneen säähän: kova tuuli hajottaa sen ja sade pesee sen pois, sumusäässä sitä on eniten. Sade putoaa 5–11 m/s sään mukaan ja viistää tuulessa, lumi leijuu noin 1 m/s. Vain ulkonäkö: nuoliin ja kalastukseen tuuli vaikuttaa kuten ennen.
- **Pilvet** isoina kerroksina sään mukaan, kaukana häipyvät; pilvikansi rankassa säässä; salaman välähdys kevyt.
- **Aurinko:** pyöreä hehku (`sunGlow`). **v2.35 säteet** selkeällä säällä: pehmeät kiilat auringosta näytöllä; kääntyvät kameran mukana eri
  nopeuksilla, osa piiloutuu ja ilmestyy katsesuunnan mukaan, mäki auringon edessä peittää. Asetus "Auringon valonsäteet" (pois Low–Medium-).
  **v2.40:** säteet 15 % läpinäkyvämmät, epäsäännölliset ja elävät (paksuus, suunta, pituus ja kirkkaus vaihtelevat), näkyvät harvemmin.
  Este auringon edessä: säteet katoavat lähes heti sen puolen mukaan, joka peittyy; kokonaan peitettynä kaikki säteet ja heijastus pois.
  **v2.39:** auringon hehku pienempi ja selvästi läpinäkyvämpi.
  **v2.38:** auringon hehku on pyöreä (ei suorakulmiota); kun este menee auringon eteen, osa säteistä (60 %) ja heijastus katoavat lähes heti,
  loput jäävät himmeämmiksi. Pilvet harmaanvalkoisia ja varjostettuja (kirkas yläosa, harmaampi pohja).
  **v2.37:** säteet ja heijastus vahvoja koko päivän (aamusta iltaan) ja hiipuvat auringon laskiessa; vahvuus vaihtelee päivittäin (30–100 %);
  piiloutuvat, kun puu, rakennus, hahmo tai pilvi on auringon edessä; yksittäisiä säteitä näkyy hieman harvemmin kuin v2.35.
  **Linssiheijastus** (asetus, vain Ultra-esiasetuksessa): haaleat renkaat auringosta ruudun keskipisteen kautta, kun katsoo aurinkoa kohti.
- **Aarnimetsässä** tiheä sumu ja pimeämpi valo.

## 14. Kartta (ui.js)

- **Kartta (v1.20):** avatun alueen päällä ohuet liikkuvat pilvet (20 %); paikkojen nimillä pehmeä varjo (näkyvät lumisilla vuorilla).
- **Iso kartta (M):** paljastettu alue 12 m säteellä (pehmeä), tutkimaton pilviverhon takana (liikkuvat kumpupilvet vain kartta auki),
  zoom rullalla, raahaus, rakennukset ylhäältä pikseleinä. **Merkit näkyvät vain paljastetulla alueella.**
- **Minikartta:** 3 zoomia (60 / 35 / 110 m, N tai napsautus), taso näkyy alareunassa.
- **Ilmoitukset:** näkyvät pituuden mukaan pidempään, piiloon valikoissa; L näyttää 10 viimeisintä (v1.18; ennen T).
  **v4.92 vuorojärjestys:** oman teon ilmoitus ja vaaran varoitus näkyvät heti. Itsestään tulevat ilmoitukset odottavat pomotaistelun ajan ja 8 s sen jälkeen. Sama 8 s viive on
  ulottuvuuteen, Hautakumpuun ja sieltä ulos mentäessä, uudelleen syntyessä ja maailman alussa. Sitten ne tulevat yksi kerrallaan (väli 1,8 s): ensin XP, tasot, saavutukset, tavoitteet ja löydöt,
  sitten sää, päivä, koti ja muut pienet asiat. Pienet asiat odottavat myös tavallisen taistelun, kalan väsytyksen ja aluenimen yli, ja vanhentunut jää kokonaan pois. Moninpelissä jokaisella on oma vuoronsa.
- **Tehtävä ja tavoite piiloon (v1.18):** T kiertää: molemmat → vain tehtävä → vain tavoite → ei kumpaakaan; piilotettuna pieni vihje, valinta muistetaan.

## Tasot (v2.70, v3.02)
- **v3.02:** taso 1–30, XP tasolta n seuraavalle 55 + 35n (tasosta 20 lisäksi +20 × (n − 19)). XP on maailmakohtainen; vanha tallennus muunnetaan kerran niin, että
  taso ja tason sisäinen osuus säilyvät. Lisäpalkinnot: kestävyys +5 (22, 26), HP +10 (24, 28), +20 (30); muut kantokyky +5. Keittopata ja pataruoat tasoilla 10–13.
- Alkuperäinen v2.70: taso 1–20 (XP tasolta n seuraavalle 50 + 30n). Palkinnot: HP +10 (taso 3 ja 5), +15 (10 ja 15), +20 (20) = 130 HP tasolla 20; kestävyys +5
  (4, 8, 12, 16); muilla tasoilla kantokyky +5. Reseptit: 2 piikivityökalut, kilpi, keihäs, nahkavaatteet, varras, jousi + puunuolet; 3 nuolet ja
  kupariaseet/-työkalut; 4 kuparipanssari, kuparikilpi, karhuhaarniska; 5 rautakirves ja -hakku; 6 rautamiekka; 7 rautakilpi ja -panssari;
  10 hiidenjousi, 12 hiidenmiekka, 14 hiidenpanssari. J-paneeli näyttää jokaisen tason palkinnon. Poiminnat ja XP-viestit eivät soita ilmoitusääntä.

## Kuolema (v2.73)
- Hahmo kaatuu painovoimalla iskun suuntaan maan tasalle, veri leviää kehon alle, ja kamera nousee yläviistoon. Hautakasa ei näy kuolinkamerassa.
- Kuolinruutu kertoo syyn (taistelu ja tappajan nimi, hukkuminen, palaminen, putoaminen, kaatuva puu, nälkä, tyhjyys) ja tilastot.
- **v2.77 vinkki vain tarvittaessa:** vinkkilaatikko näkyy vain ensimmäisellä kuolemalla tuleen, tyhjyyteen tai hukkumalla (asioita, joita ei voi arvata), pomon armosäännön laskurissa, tai kun kaadut samalle asialle (sama syy ja sama olento) 3 kertaa putkeen.
- **Ensimmäinen uni (v2.79):** kun nukut ensimmäisen yön sängyssä (katon alla), saat saavutuksen Hyvät yöunet ja näet unen, joka kertoo Kalmanummen ja Hautakummun suunnan; Hautakumpu merkitään karttaan.
- Herätessä ruumis alkaa heti hiipua: vajoaa hieman ja haalistuu 12 s:ssa, verilammikko samassa tahdissa (v2.78; ennen 60 s + 30 s).
- Verilammikko (v2.78) seuraa maaston muotoja: leviää kehon alta 6 s, valuu alarinteeseen pidemmälle kuin ylärinteeseen, ei nouse jyrkkää ylämäkeä, pysähtyy jyrkänteen reunalle, veteen ja seinään; reunat pehmeät, pinta kiiltää märkänä.
- Tyhjyyteen (maailman tai ulottuvuuden alle) pudonnut kuolee 1 s:n kuluttua; tavarat jäävät viimeiseen turvalliseen kohtaan.
- Sateessa kasteltava pelaaja ei syty tuleen; sammumisen jälkeen 6 s ennen kuin voi syttyä uudelleen.

## Opastus (v2.71)
- Uuden maailman luonnissa valinta "Opastus uuden maailman alkuun" (oletuksena päällä ensimmäisessä maailmassa; Asetukset › Ohjaus › Opastus seuraavassa
  uudessa maailmassa). Alkulennon jälkeen peli pysähtyy: kortit ja korostus esittelevät palkit, pikapaikat, minikartan, tehtävän ja tavoitteen (T),
  repun ja valmistuksen (Tab), kartan (M), tason (J), ilmoitukset (L), toiminnot (E, hiiri, B) ja päävalikon (P). Paneelit avataan ja suljetaan itse,
  muut kortit Enterillä. Viimeisenä liikkuminen: peli käynnistyy, ja opastus päättyy, kun olet liikkunut, juossut ja hypännyt. Ohitus kysyy varmistuksen.
- v2.74: pikapaikat (1–8) ja minikartan zoom (N) kokeillaan itse; uuden maailman alussa kartalla paljastuu aloituspaikalta 30 % isompi ympyrä.
- Kertavinkit (opastuksen maailmassa, eivät pysäytä peliä): kun asia tulee ensimmäisen kerran vastaan (vasara, jousi, lapio, kirves, uinti, yö, ylikuorma, vähäinen terveys,
  Hautakumpu, ulottuvuus, ensimmäinen taso), ruudun yläosaan tulee 10 s vinkki.

## 15. Asetukset ja näppäimet (settings.js)
- **v2.68 suorituskykymerkit:** jokaisen grafiikka-asetuksen perässä väripallo nykyisen valinnan vaikutuksesta suorituskykyyn (vihreä pieni,
  keltainen kohtalainen, oranssi suuri, punainen erittäin suuri) ja vihje hiiren alla. **Biomien sekoitus** on Tarkat säädöt -sivulla ja esiasetuksissa
  (Low/Low+ pois, Medium-…Medium+ normaali, High/High+ vahva, Ultra erittäin vahva). Sekoituksen vaihto ei enää poista tarkempaa väritystä (4×/8×).
- **v2.63:** Tarkat säädöt › Tiheämpi maaston väritys (High+ ja Ultra: värit 1 m välein, värineliöt eivät erotu). Tarkat säädöt › Maaston väritys
  tarkemmaksi (4× / 8× / 16×) ja Pehmeä rantaveden väri. Ohjaus › HUD › HUD:n koko 60–150 % (oletus 100 %; koko pelin HUD, osat kasvavat
  reunoiltaan, yli 100 % rajoittuu näytön koon mukaan, ettei mikään mene päällekkäin).
- **v2.65:** Tarkat säädöt › Sammuta kaikki automaattiset grafiikkasäädöt (ylin rivi): päällä grafiikka ei muutu koskaan itsestään (ei suorituskyvyn
  mukaista säätöä eikä käynnistystestin esiasetusta). Tarkat säädöt › Biomien sekoitus (Pois / Normaali = oletus / Vahva / Erittäin vahva): maa-, hiekka- ja metsäalueiden värit liukuvat toisiinsa,
  kivikot ja vuoren juuri pysyvät terävinä. Maaston väritys tarkemmaksi: 4× tai 8× (8× kysyy varmistuksen; 16× poistettu).
- **v2.64 silmäpainike:** Grafiikka- ja Tarkat säädöt -sivun reunassa; pelin aikana (tauko) valikko muuttuu läpinäkyväksi, jolloin muutokset näkyvät
  pelissä suoraan. Päävalikossa (ei peliä käynnissä) painike on harmaa eikä toimi. v2.65: näkyvissä vain ääriviivat, symbolit ja tekstit.

- **Näppäimet** vaihdettavissa vahvistuksella (ei varattuja eikä päällekkäisiä); oletus mm. WASD, Shift juoksu, Välilyönti hyppy, C kyykky,
  E käytä, B rakennus, R/G/H/Q/Z/X/F rakentaminen, Tab reppu, M kartta, J taso, L ilmoitukset, T tehtävä/tavoite piiloon, (K ei tee mitään – koko näytön näppäin poistettu v2.18; käytä selaimen F11:tä), N minikartan zoom.
- **Grafiikka:** 3D-resoluutio, automaattinen laatu, piirtoetäisyys 60–400 m, yksityiskohdat, rakennusten yksityiskohdat, hiukkaset,
  valonlähteiden määrä, usva ja höyry, pilvet, valonsäteet, puiden heiluminen.
  **Väliotsikot (v1.12):** Yleiset, Luonto, Valo, Partikkelit, Rakennukset; Varjot-sivulla Auringon varjot ja Tulien varjot.
  **Automaattinen säätö (v1.12):** yleinen kytkin + osa-alueet (resoluutio, hiukkaset/usva/ruoho, piirtoetäisyys, varjot); nykiessä yksi
  askel kerrallaan 6 s välein, sujuessa takaisin. **FPS-näyttö:** valittava kulma (oletus pois, ensimmäinen vaihtoehto oikea yläkulma).
  **Usva ja höyry (v1.10):** Korkea (entinen), Normaali (oletus: höyry ja sisäkiehkurat puolet haituvista, 1,2× isommat ja 1,39× tiheämmät
  → sama paksuus), Matala, Pois. Maanpinnan usva täysimääräinen Korkealla ja Normaalilla.
- **Varjot:** laatu, auringon varjojen tarkkuus ja etäisyys, päivitystiheys, tulien varjot ja niiden tarkkuus.
- **Äänet:** proseduraaliset (`sfx`), sävelkorkeus vaihtelee ±3,5 % joka soitolla. Puun ja tukin iskut ovat sama kirveenisku; viimeinen isku
  lähes sama (pystypuu: hiljainen ritinä, tukki: pehmeä tumma tömähdys), kaatunut puu tömähtää tummasti. Tömähdyksen sävel puun koon ja
  voimakkuus etäisyyden mukaan; omat äänet kiven hajoamiselle ja rakenteiden murtumiselle.
- **Ohjaus (v2.53, ent. Ohjaus ja ääni):** rulla pikapaikoille, kameran etäisyys, käänteinen pystyhiiri; äänet omalla sivullaan Äänet ja musiikki. Oletukset merkitty, sivukohtainen palautus.
- **Piirtoetäisyys karsii:** maisema sumuun, puut ruuduittain, rakennukset, viholliset (ei animointia), staattiset kohteet, ulottuvuudet.

## Moninpeli (Online v4.44 = m0.01, vaihe 1)
- **Valikko:** Yksinpeli (omat maailmat, 6) ja Moninpeli (moninpelimaailmat omassa listassaan, 6). Moninpeli-näkymä: Nimesi, Liity peliin (6-merkkinen koodi),
  Moninpelimaailmat (v4.91: Isännöi ja ⋯, uusi maailma viimeisenä korttina), Tuo yksinpelistä (Siirrä / Kopioi), Lisäasetukset (yhteyspalvelin).
  Pelissä yksinpelimaailman voi avata moninpeliin (Siirrä tai Kopioi). Koodi näkyy Moninpeli-näkymässä ja päävalikossa ("Moninpeli: nimi · koodi X").
- **Isäntä** pyörittää maailmaa ja tallentaa sen moninpelilistaan. **Vieras** (enintään 3) näkee isännän maailman (sama kartta, seed ja tilanne liittyessä),
  liikkuu vapaasti ja muuttaa maailmaa isännän kautta (v4.46, ks. Yhteinen maailma). Vieras ei tallenna isännän maailmaa eikä muuta
  omia maailmojaan tai asetuksiaan; hänen hahmonsa tallentuu hänen omaan selaimeensa (v4.51, ks. Oma hahmo).
- **Muut pelaajat** näkyvät hahmoina nimikyltin kanssa (kädessä oleva esine ja panssari, kävely/juoksu/kyykky/hyppy/uinti), liike pehmeästi (100 ms puskuri).
  Vain samassa paikassa (ulkona / sama ulottuvuus). Liittyminen ja poistuminen ilmoitetaan chatissa. Isännän lopettaessa vieras palaa valikkoon.
- **Eri versio** estää liittymisen ("Eri versio: isännällä X, sinulla Y. Päivittäkää sivu molemmat."). Väärä koodi: "Peliä ei löytynyt koodilla …".
  Yhteys ei auennut 15 s:ssa → "Yhteys ei auennut – kokeilkaa samaa wifiä tai toista verkkoa." Katkos tunnistetaan 20 s:ssa (v4.79).
- **Chat (v4.45):** Enter avaa (vaihdettavissa), Enter lähettää, Esc sulkee; puhelimella Lisää › Chat. Viesti enintään 100 merkkiä. Rivit vasemmalla häipyvät
  10 s:ssa; avattuna näkyy historia (v4.63: enintään 20 viestiä, vanhin pois ensin; tietokoneella hiiren rulla vierittää). v4.63: Tab sulkee
  kentässä; jos kenttä on menettänyt fokuksen, Esc, P, Tab ja valikkonäppäimet sulkevat chatin, samoin paneelin tai valikon avaus. 10 s liittymisen jälkeen ilmoitus chatin avaamisesta. Yhteys säilyy, vaikka välilehti olisi taustalla tai lataus jumittaisi.
- **Yhteinen maailma (v4.47, vaihe 2, `networld.js`):** isännän maailma on totuus. Kaadetut puut (sama kaatumissuunta ja tukit), louhitut kivet, poimitut
  pensaat, tukit, maassa olevat esineet, rakennukset (myös kunto ja tila: ovet, tulet, soihdut, padat, uunit, katiskat, pellot, naulakot, arkkujen sisältö),
  löydetyt arkut, kellonaika, päivä, sää ja tuuli näkyvät kaikille samoin. Vieraan lyönti, poiminta, rakentaminen, korjaus, purku ja pudotus kulkevat isännän
  kautta (sama vahinko ja säännöt kuin yksinpelissä; etäisyys vieraan sijainnista enintään 4,5 m lyönnissä, 3,6 m maasta poimiessa, 16 m rakentaessa).
  Purun palautukset tulevat vasta isännän vahvistettua. Arkun, padan, uunin ja Kalastajan pöydän ikkuna on auki yhdellä kerrallaan ("<nimi> käyttää tätä.").
  Myös maanmuokkaus (lapio, kuokka), istutus ja taimet (kasvaneet puut samoina), pihkankeräys, kastelu ja madot, leirien halkopino ja kuivausteline,
  uponnut arkku ja maahan lasketut kalastuspakit (yksi kerrallaan) ovat yhteisiä. Salamat näkyvät ja kuuluvat kaikilla samaan aikaan (yhteinen siemen
  ja kello, keskimäärin 9 s välein myrskyssä kuten yksinpelissä). Asetukset (grafiikka, piirtoetäisyys) vaikuttavat vain omaan näkymään.
  Tavarat eivät voi kopioitua: rakennuksesta ottaminen on isännän vahvistama tapahtuma, kertasaaliit (kuivausteline, uponnut arkku, halkopino,
  pihkakulho, maassa oleva pakki) saa vain yksi ("Joku ehti ensin."), avaimet ym. ainutlaatuiset ovat maailmassa aina vain kerran.
  Vieraalta vielä estetty (ilmoitus "Tämä ei vielä toimi vieraana moninpelissä."): luolastot ja ulottuvuudet, alttari, nukkuminen (vaihe 5).
- **Olennot ja taistelu (v4.48, vaihe 3, `netmobs.js`):** isäntä laskee kaikki olennot; kaikki näkevät samat olennot samoissa paikoissa ja samoissa
  liikkeissä (vieraalla pehmeästi interpoloituna). Olento hyökkää lähimmän elossa olevan pelaajan kimppuun (pysyy kohteessaan, lyöjä on etusijalla 10 s);
  kyykky, juoksu, teltta, soihtu, liha repussa ja ase kädessä vaikuttavat kuten yksinpelissä kenellä tahansa. Olentoja syntyy jokaisen pelaajan ympärille
  yksinpelin säännöillä (v4.55: kaukana toisistaan kuten yksinpelissä; yhdessä ks. Synnytys ryhmässä), ja vartijat heräävät kenen tahansa lähellä. Osuma vieraaseen
  menee vieraan omaan torjuntaan ja panssariin (sama vahinko, ääni, tärinä ja tönäisy). Vieraan lyönnit ja nuolet tarkistaa isäntä (sama vahinko ja
  tönäisy kuin yksinpelissä); nuolet näkyvät kaikille. Tappaja saa XP:n ja tilastot; saalis putoaa yhteiseen maailmaan (ei kopioita). Kuolema ja herääminen
  ovat pelaajakohtaisia: kuollutta ei jahdata, maailma jatkuu muille (myös isännän kuollessa), ja heräämispaikka raivataan olennoista kuten yksinpelissä.
  Pomot, luolastot ja ulottuvuudet: vaihe 5 (Kalmanvartija v4.50).
- **Kohde (v4.50):** jos lähin pelaaja vaihtuu, olento vaihtaa kohdetta vasta, kun uusi on ollut lähimpänä 1 s (lyöjä heti); eri olennot jahtaavat eri pelaajia.
- **PvP (v4.50):** toista pelaajaa voi lyödä ja ampua kuten olentoa: sama vahinko, tönäisy, veri, osumaääni ja numero; kohteen kilpi ja panssari toimivat,
  soihtu ja tulinuoli sytyttävät. Peliin tullessa ja herätessä 2 s suoja muilta pelaajilta (olennot voivat satuttaa). Kaatuminen: "Kaaduit kaksintaistelussa"
  ja chattiin "X kaatui pelaajan Y iskuun.".
- **Muut pelaajat näkyvät kaikkineen (v4.50):** veri ja vahinkonumero osumasta, palaminen (liekit ja valo), soihdun valo, onkisiima ja koho, syöminen ja juominen,
  jousen veto, istuminen, pihkan kaiverrus, verilammikko kaatuessa ja terveyspalkki nimen alla (kun ei täynnä).
- **Kalmanvartija moninpelissä (v4.50, v4.54 käyttäjä 16.12.):** näkyy kaikille (herätys, liikkeet, pomopalkki, musiikki, piikit, kivet, maahaniskut); jahtaa lähintä.
  Kun toinen pelaaja on taistelussa (≤ 30 m ja enintään 1,5 × lähimmän matka, esim. 1 m ja 1,5 m), se voi vaihtaa äkkiä häneen 5 s ajaksi ja katsoo sitten taas lähimmän;
  2–4 pelaajalla kuka tahansa ehdoista täyttävä voi joutua kohteeksi. **Heitot (v4.55):** jokainen heitto arvotaan yhdelle pelaajalle – kauempi hieman todennäköisemmin
  (painot etäisyysjärjestyksessä 1 : 1,1 : 1,21); 5 % heitoista lähtee kaikkiin pelaajiin yhtä aikaa (myös ulottuvuuspomot). **Viimeinen vaihe (v4.55):** raivossa
  (Kalmanvartija alle 50 %, ulottuvuuspomon loppuraivo) heitot ja kivisateen alueet ennakoivat kävelysuuntaa 0,4 s enemmän. **Alle 10 % (v4.56):** maapiikit ja
  tulilinjat ennakoivat 0,45 s kävelysuuntaan. **Väistely (v4.56):** jos pelaaja vaihtaa suuntaa yli 100° vähintään 2 kertaa 5 sekunnissa, pomo ei ennakoi häntä
  vaan iskee suoraan nykyiseen paikkaan; lisäksi noin joka kolmas isku osuu ilman ennakkoa (arvaamaton). **Ryntäys:** 50 % kerroista kauimmaisen
  pelaajan luo, muuten arvottu pelaaja (myös lähin – ryntäys hänen läpi); osuu kaikkiin reitillä. **Maapiikit:** yhtä monta riviä kuin pelaajia, 1 s välein, jokainen
  kohti sitä, joka on juuri silloin lähimpänä. **Kivisade:** puolet kerroista kaikki kivet yhden arvotun pelaajan ympärille (yksinpelin määrä × pelaajamäärä, laaja alue,
  ennakoi kävelysuunnan), muuten jokainen pelaaja saa yksinpelin kivimäärän omalle kohdalleen. Maahanisku, piikit, kivet ja ryntäys osuvat kaikkiin alueella.
  Vajoaa vasta, kun kaikki ovat yli 90 m päässä. Ulottuvuuspomot: sama ryntäyssääntö; Kalmaherran tulilinjoja +1 jokaista lisäpelaajaa kohden, 1,05 s välein, kukin lähintä kohti.
- **Pomon terveys pelaajamäärän mukaan (v4.55, käyttäjä 16.12.):** 1 pelaaja 1×, 2 pelaajaa 1,5×, 3 pelaajaa 2,3× (4+: +0,8 / pelaaja; herätetyn kierroksen kertoimen
  päälle). Pelaajia = isäntä ja liittyneet vieraat; kun joku liittyy tai lähtee kesken taistelun, terveys skaalautuu 1 s:ssa ja osuus (%) säilyy.
- **Näyttö pysyy päällä pelatessa (v4.63):** puhelin tai tietokone ei sammuta näyttöä eikä mene virransäästöön pelin aikana (ei päävalikossa eikä tauolla;
  moninpelissä myös tauolla). Toimii Chromessa, Edgessä, Androidilla ja iPhonen Safarissa (iOS 16.4+; kotinäytön sovelluksena iOS 18.4+).
- **Verilammikot (v4.63):** toisen pelaajan kuolinlammikko häipyy ruumiin mukana; jos pelaaja lähti kuolleena, lammikko häipyy 6 s:ssa.
- **Muiden pelaajien asennot (v4.64):** kyykky, kilven nosto (kilpi kääntyy eteen) ja sängyssä makaaminen näkyvät muille samoin kuin itselle.
- **Herätyspaikka heti kuollessa (v4.64):** kun kuolet, peli tallentuu heti ja hahmosi on tallennuksessa jo herätyspaikassa (oma sänky tai aloituspiste);
  vaikka sulkisit pelin kuolinruudussa, jatkat herätyspaikasta ja tavarasi ovat hautakasassa. Moninpelissä sama omalle hahmolle.
- **Pystyasennon ilmoitus (v4.64):** tulee vasta, kun puhelin on ollut pystyssä 3 s.
- **Pomot moninpelimaailmassa (v4.63, käyttäjä 17.12.):** terveys aina vähintään kahden pelaajan mukaan (1,5×), vaikka isäntä pelaisi yksin (yksinpelissä 1×).
  Pomot liikkuvat 15 % nopeammin (kävely ja ryntäys). Ryntäyksen jälkeen kohde on aina lähin pelaaja. Ryntäys ulottuu 80 % kerroista kohteeseen asti
  (2 m ohi, jatkoa enintään 2,5 s, este pysäyttää); muuten sama pituus kuin ennen. Saaliit lasketaan todellisesta pelaajamäärästä.
  Kesken pomotaistelun liittyvä näkee pomon, sen terveyden, pomopalkin ja pomomusiikin heti, ja terveys kasvaa liittyjän mukaan (osuus säilyy).
- **Armosääntö moninpelissä (v4.55, käyttäjä 16.12.):** pomo lakkaa palauttamasta terveyttään, kun **jokainen** paikalla oleva pelaaja on kaatunut sille 2 kertaa
  (yksinpelissä 3, Kalmanvartija 5). Kuolinruudussa oma laskuri ("X kaatoi sinut (1/2). Kun jokainen pelaaja on kaatunut sille 2 kertaa, se ei enää palauta
  terveyttään."), ja kun ehto täyttyy, kaikille ilmoitus "X on uupunut – se ei enää palauta terveyttään." Uupuminen on pysyvä kuten yksinpelissä.
- **Synnytys ryhmässä (v4.55, käyttäjä 16.12.):** kaukana toisistaan jokaisen ympärille kuten yksinpelissä. Yhdessä (120 m sisällä) olentoja yhteensä enintään
  pelaajamäärä × yksinpelin raja − 30 % ja vihollisia − 50 % (2 pelaajaa: olentoja 1,4×, vihollisia 1×; 3 pelaajaa 2,1× / 1,5×). Synnytyksen tahti vaihtelee
  satunnaisesti (0,6–1,4×), etäisyys vaihtelee (ei rengasta), eikä mitään synny 34 m lähemmäs ketään muuta pelaajaa (lähisynty yöllä 16 m). Arvonta vain ajastimen
  lauetessa (2,5 / 1,9 s välein pelaajaa kohden), ei verkkoliikennettä.
- **Yön mörkö moninpelissä (v4.54, käyttäjä 16.12.):** valvotut yöt lasketaan pelaajittain. Sängyssä yön aikana vähintään 30 s maannut lasketaan nukkuneeksi,
  vaikka yö ei kuluisi (muut eivät tulleet sänkyyn). Mörkö arvotaan kerran yössä kuten yksinpelissä, mutta vain niiden kesken, jotka eivät ole sängyssä eivätkä ole
  nukkuneet: kohteeksi se, jolla on eniten valvottuja öitä (2 yötä → 90 %), tasatilanteessa arvonta. Mörkö syntyy hänen lähelleen ja jahtaa häntä; ilmoitus vain hänelle.
  Puiden kasvu ja malmien uusiutuminen tapahtuvat vain, kun yö kuluu (kaikki sängyssä).
- **Uusi moninpelimaailma (v4.50):** kuten yksinpelissä – napsautus kysyy, pohjassa pitäminen aloittaa heti; opastus valittavissa.
- **Hallinta (v4.46):** isäntä voi arpoa uuden koodin (vanha lakkaa toimimasta, pelissä olevat jatkavat) ja lukita pelin (uudet eivät pääse: "Peli on lukittu").
  Viimeksi syötetty koodi säilyy kentässä. Nimi on annettava ennen isännöintiä tai liittymistä; sen voi vaihtaa kesken pelin (näkyy kaikille ja chatissa).
- **Taustavälilehti (v4.51):** vaikka pelaajan välilehti on taustalla tai peli jumissa, osumat tekevät vahinkoa ja tönäisy siirtää hahmoa (seinät huomioiden);
  muut näkevät uuden paikan. Suoja-ajat kuluvat oikean kellon mukaan.
- **Tauko (v4.46, v4.51):** vain isäntä voi pysäyttää pelin, ja se pysähtyy kaikilla ("Isäntä pitää taukoa"). Isännän taukovalikko aukeaa moninpelissä
  aina Käynnissä-tilassa (maailma jatkuu); tauko tulee vasta Tila-napista, ja seuraavalla valikkokäynnillä tila on taas Käynnissä. Yksinpelin oma valinta ei muutu.
  Vieraan valikko ei pysäytä peliä: Tila-nappi on harmaa ja siinä lukee "Pyydä isäntää pitämään tauko".
- **Pelistä putoaminen (v4.46):** vieras ei lataa sivua uudelleen – peli jäätyy, häipyy mustaan ja palaa päävalikkoon (ei maailmaa auki), ilmoitus
  "Yhteys katkesi. Syy: …" (isäntä sulki moninpelin / vaihtoi maailmaa / sulki pelin / ei kuulunut 20 s). Chat-viestistä ilmoitusääni.
- **Pysyvä koodi (v4.49):** jokaisella moninpelimaailmalla on oma liittymiskoodi, joka säilyy tallennuksessa – sama koodi joka kerta, kun maailmaa
  isännöidään. "Vaihda koodi" (maailman ⋯-valikossa, v4.91) vaihtaa sen pysyvästi; vanha lakkaa toimimasta. Kopioitu maailma saa oman koodin.
  Jos koodi on hetkellisesti varattu (esim. sivun uudelleenlataus), sitä yritetään uudelleen ennen tilapäistä koodia.
- **Moninpeli-näkymä (v4.49):** sama teema kuin Maailmat-näkymässä: yläosassa kaksi lohkoa (Nimesi + Liity koodilla), maailmakortit (nimi, merkit, koodi,
  v4.91 yksi nappi Isännöi, muut ⋯-valikossa; tuplaklikkaus isännöi), yksinpelin maailmat omina kortteinaan (Siirrä / Kopioi). Pelissä olevaa maailmaa
  ei voi poistaa; muut voi.
- **DEV moninpelissä (v4.49, `netdev.js`):** isännän DEV-valikossa "Anna muille DEV" / "Ota muilta DEV": vieraiden peli latautuu uudelleen DEV-tilassa
  (tai ilman) ja liittyy automaattisesti samaan peliin samalle paikalle samalla repulla (ei arvoesineitä). Vieras ei voi laittaa DEViä itse ("DEV-tilan antaa
  isäntä."). Vieraan DEV: ei ajan pysäytystä, ajan nopeutta, pomoja eikä kellon muutoksia (kello ja maailman nopeus tulevat isännältä); olentojen luonti
  isännän kautta (enintään 14 m päähän). Näkymätön toimii kaikilla olennoilla.
- **Reilu peli (v4.49):** maailmakortissa merkki "DEV", jos maailmaa on pelattu DEV-tilassa. Ilman DEViä luotu maailma DEV-tilassa avattaessa → vahvistus
  ("on luotu reilussa tilassa"); moninpelimaailma, jossa on käynyt muita pelaajia → toinen vahvistus. DEV-salasana 060648.
- **Oma hahmo (v4.51, vaihe 4, `netchar.js`):** jokaisella pelaajalla on oma reppu, varusteet, taso ja XP, terveys, kestävyys, nälkä, saavutukset,
  tavoitteet, tehtävät, Hiiden koetukset, kalakirja, kertavinkit, kartan löydöt (riimukivet, paikat, biomit) ja kartan sumu. Arkut, rakennukset ja koko
  maailma ovat yhteisiä. Isännän hahmo tallentuu maailman mukana kuten ennen; **vieraan hahmo tallentuu vieraan omaan selaimeen maailmakohtaisesti**
  (`hmo_char_<maailman tunniste>`), joten samaan maailmaan palatessa reppu, varusteet, taso ja paikka ovat ennallaan. Ensimmäisellä kerralla vieras aloittaa
  tyhjästä maailman aloituspisteestä (taso 1, ei isännän tasoa). Kuollessa poistunut vieras herää seuraavalla kerralla sängyltään tai aloituspisteestä.
  Tallennus on jatkuva ja kirjanpidon mukainen: kun siirto maailman ja repun välillä on kesken, tallennukseen ei kirjata matkalla olevaa tavaraa (tavara ei
  koskaan ole kahdessa paikassa). Avaimet, sinetti, sirpaleet ja sydän eivät tallennu vieraan hahmoon – ne palaavat maailmaan, kun vieras lähtee.
  Isäntä tallentaa maailman aina, kun vieras lähtee. Kopioitu moninpelimaailma on uusi maailma (vieraiden hahmot eivät siirry kopioon).
- **Varusteet muille (v4.51):** (v4.55 käyttäjä: toisten tasoa ei näytetä – ei nimikyltissä, pelaajalistassa eikä Moninpeli-näkymässä). Muut näkevät kädessä olevan
  esineen, toisen käden esineen (kilpi), panssarin koristeluineen ja vaatteen värin sekä selkäesineet (kilpi, jousi ja nuolet, vasara, työkalu/ase).
- **Syöminen, juominen ja parantuminen** vaikuttavat vain omaan hahmoon (muut näkevät syömisen, v4.50).
- **Yhteinen tappo (v4.51):** jokainen, joka on osunut olentoon viimeisen 30 s aikana, saa tapon XP:n ja tilaston kuten yksinpelissä (ei jaettuna).
  Pomossa myös kaikki elossa olevat alle 60 m päässä taistelusta.
- **Hautakasa moninpelissä (v4.51):** kuolleen pelaajan hautakasa on yhteisessä maailmassa (näkyy kaikille ja kartalla, säilyy isännän tallennuksessa).
  **Vain omistaja voi kerätä sen** ("Hautakasa: Nimi (vain hän voi kerätä)") – kuten yksinpelissä, kukaan muu ei vie kuolleen tavaroita. Vieraan kasa kerätään
  kokonaan kerralla (reppuun on mahduttava); isäntä voi ottaa osan kuten yksinpelissä. Yksinpelissä syntyneet kasat kuuluvat maailman pelaajalle (isäntä).
- **Hautakumpu ja ulottuvuudet yhdessä (v4.52, vaihe 5, `netdun.js`):** kaikki pelaajat voivat mennä Hautakumpuun ja ulottuvuuksiin yhdessä tai erikseen. Portti vie vain
  astujan. Olennot ja pomot ovat samat kaikilla samassa tilassa (isäntä laskee); toisessa tilassa olevia pelaajia ja olentoja ei näy, PvP vain samassa tilassa.
  Portin lukkoon, alttariin (3 kruunusirpaletta) ja Kalmanpesään voi käyttää omia avaimia/iskuja vieraanakin; portti aukeaa kaikille. Löytöarkut ja tynnyrit
  yhteisiä (avattu kansi näkyy kaikilla). Ulottuvuuspomo herää, kun kuka tahansa astuu pomohuoneeseen, ja iskee kaikkiin huoneessa; kaatuessa avain putoaa
  maahan pomon kohdalle ja tapon XP jaetaan kuten muillakin olennoilla. Pomon viestit ja tärinä tulevat vain samassa tilassa oleville.
- **Toisen pelaajan kuolema (v4.52):** muut näkevät saman pehmeän kaatumisen kuin kuollut itse (suunta osuman mukaan, pomppu, rinteessä pää maassa, verilammikko;
  vedessä vajoaminen, tulessa tuhkakasa). Herätessä ruumis jää maahan ja maatuu kuten omalla.
- **Toisen pelaajan äänet (v4.52):** toimintaäänet (askeleet, lyönnit, rakentaminen, kalastus …) kuuluvat muille 30 % hiljempaa ja suun äänet (kipu, huuto,
  hengästys) vielä 30 % hiljempaa (49 %); ääni tulee hahmon kohdalta ja vaimenee etäisyyden mukaan (yli 70 m ei kuulu). Valikkoäänet eivät kuulu muille.
- **Nimikyltti (v4.52):** toisen pelaajan nimi ja terveys (v4.55: ei tasoa) näkyvät vain, kun häntä katsoo (tähtäin / ruudun keskikohta hahmon päällä, ei seinän läpi);
  muuten kyltti häipyy 1 sekunnissa. Kyltti on hieman pienempi ja ylempänä pään yllä. **v4.55 kylläisyys:** terveyspalkin alla ohut oranssi palkki, kun sen
  pelaajan kylläisyys on alle puolen; kun se nousee yli puolen, palkki häipyy 2 sekunnissa.
- **Nimikyltti (v4.63):** terveyspalkki aina saman pituinen; vain nimen laatikko venyy. **Elävä seisonta (Medium- ja ylempänä, Tarkat säädöt › Muiden pelaajien animaatiot):** muiden hengitys, AFK-eleet ja F-tarkastelu näkyvät.
- **Muut näkevät (v4.56):** vavan osat (kela, siima, koho tai viehe, mato), heitetyn kohon tai vieheen oikeanlaisena, koukussa roikkuvan saaliin, kädessä olevan
  kalan oikean kokoisena, virvelin vasemmassa kädessä ja kalapakin tasonsa näköisenä (lisäksi aiemmin: selkäesineet, panssarin koristelu, kilpi, käsiesineet).
- **Sankarin laatta moninpelissä (v4.56):** näyttää rakentajan nimen, tason ja nimikkeen kaikille (ennen jokainen näki oman nimensä); taso päivittyy.
- **Kalastajan kirja moninpelissä (v4.56):** näyttää aina lukijan oman saaliin (tiedot ovat pelaajassa, eivät kirjassa). Kadonneen kirjan voi tehdä uudelleen
  työpenkillä. Kansilehdellä "Lukija: nimi" ja selitys.
- **Kylmä ja lämmin moninpelissä (v4.56):** jokainen laskee oman tilansa yhteisistä tiedoista (tulet, hiillos, rakennukset, kodin lämpö, sää, yö) – sama sääntö kuin
  yksinpelissä; toisen pelaajan nuotio lämmittää sinuakin, soihtu kädessä ei lämmitä ketään. Hytinä kuuluu muille.
- **Liittymislinkki ja QR-koodi (v4.57, ulkoasu v4.58):** isännän Moninpeli-näkymässä QR-koodi (pyöristetyt neliöt ruskealla "leimattuna" pergamenttiin; napautus =
  perinteinen mustavalkoinen 1,5 × sulavalla animaatiolla, kortti venyy mukana; palaa teemaan näkymään palatessa) ja **Kopioi liittymislinkki** (puhelimella jakovalikko). Linkki `…/?liity=KOODI` avaa pelin ja liittää suoraan, jos nimi on asetettu; muuten koodi
  on valmiina kentässä ja peli pyytää nimen. Toimii vain, kun isäntä on pelissä. QR luodaan pelissä itse (ei ulkoisia palveluja).
  Androidilla asennettu sovellus avautuu linkistä; iPhonessa linkki aukeaa aina Safarissa (ohje syöttää koodi kotinäytön sovelluksessa).
  Muiden pelaajien nuoli kartalla osoittaa kulkusuuntaan (v4.58).
- **Taukopyyntö (v4.58):** vieraan valikossa **Pyydä taukoa** → isännälle ilmoitus (Pidä tauko / Ei nyt, 15 s) ja chat-rivi; vieraan napissa näkyy
  "Taukopyyntö lähetetty" / "Isäntä piti tauon"; uusi pyyntö aikaisintaan 15 s päästä. Vain isäntä pysäyttää pelin.
  v4.59: tietokoneella **P** = Pidä tauko, **Enter** = Ei nyt (merkit ilmoituksessa); puhelimella napautus.
- **Aika moninpelissä (v4.59):** kello käy kaikilla samaan tahtiin; isäntä lähettää aikaleiman 4 s välein, vieras kiriää eron liukuen (ei valon hyppyjä,
  myös selaimen 5–10 s jumin jälkeen). Iso ero tasataan heti vain unessa tai keskiyön tienoilla. Maailma kulkee reaaliajassa, vaikka isännän kone pyörisi
  hitaasti (testattu 5 FPS): ruudun maailma-askel moninpelissä enintään 0,25 s (osa-askelin), yksinpelissä 0,1 s.
- **Äänet muille (v4.59):** pelaajan omat äänet (toiminnot −30 %, suun äänet kuten kirous −51 %) kuuluvat muille samoina tiedostoina; maailman tapahtumat
  (puu kaatuu, tömähdys, kivi hajoaa) soivat jokaisella kerran. Liityttäessä yksi latausnäyttö ja yksi "lataus valmis" -ääni.
- **Tukit ja puut moninpelissä (v4.58):** tukit ovat kaikilla täsmälleen isännän mukaiset; kaatuva puu vahingoittaa jokaista alle jäävää pelaajaa.
  Tukki pudottaa puut enintään 3 pinona (sama määrä). Istuva pelaaja näkyy muille oikealla korkeudella.
- **Kaatuminen muille (v4.52, ilmoitus v4.58):** toisen pelaajan hahmo kaatuu pehmeästi samaan suuntaan kuin hänellä itsellään, kuolinhuuto kuuluu ja
  hautakasa näkyy; kaikkien chattiin tulee syy ("Matti kaatui – Susi oli vahvempi.", "hukkui", "paloi", "putosi kuoliaaksi" …; PvP: "kaatui pelaajan X iskuun").
- **Pomon saalis pelaajittain (v4.57):** moninpelissä pomon saalis arvotaan jokaiselle pelissä olevalle omana eränä; erä on varattu omistajalleen 2 min
  ("Varattu pelaajalle X – vapautuu n s kuluttua"), sen jälkeen kenen tahansa. Arkkujen hiidenkivet × pelaajamäärä avaushetkellä; Kalmanvartijan sydän
  jokaiselle. Avaimet ja Kalmon sinetti ovat yksittäisiä (portti aukeaa kaikille yhteisesti).
- **Pomon terveys (v4.57):** päivittyy heti, kun pelaaja liittyy tai lähtee (osuus säilyy); herätetyn kierroksen lisävoima pysyy mukana.
- **Karttamerkki (v4.57):** isolla kartalla oikea klikkaus (puhelimella pitkä painallus) merkitsee paikan kaikkien kartalle ja minikartalle 2 minuutiksi
  (pelaajan väri); chatissa jokaiselle oma suunta ja matka. Yksi merkki per pelaaja, enintään 2 s välein.
- **Chat-mykistys (v4.57):** Moninpeli-näkymän pelaajarivillä Mykistä / Poista mykistys – viestit piiloon vain sinulta, istunnon ajan.
- **Hylätty hautakasa (v4.57):** toisen pelaajan hautakasa vapautuu kaikille, kun omistaja ei ole pelissä ja kasa on ollut olemassa tunnin peliaikaa
  (ilmoitus chatissa). Omistajan palatessa kasa on taas vain hänen.
- **Isännän tallennus (v4.57):** isäntä tallentaa 6–45 s vieraan arkku-, löytöarkku-, poiminta- tai purkusiirron jälkeen.
- **Uusiutuminen (v4.57):** Hautakummun ja ulottuvuuksien olennot uusiutuvat jonosta myös, kun siellä on vain vieras.
- **PvP-tarkistukset (v4.55):** torjuttu pelaajan isku kuluttaa kilpeä ja vähentää vahinkoa täsmälleen kuten olennon isku (sama `hurtPlayer`); lyöntietäisyys on aseen
  ulottuma + pelaajan säde 0,38 m (sama kaava kuin olennoilla, joilla säde on lajin oma).
- **Nukkuminen yhdessä (v4.53, vaihe 6):** sänkyyn mennään kuten yksinpelissä, mutta yö kuluu vasta, kun kaikki elossa ja ulkona olevat pelaajat ovat sängyssä.
  Muille ilmoitus "Nimi meni nukkumaan (1/3)" ja hahmo makaa sängyssä. Odottaessa voi nousta liikkumalla tai E:llä; aamu tai osuma herättää. Kuollut tai
  Hautakummussa/ulottuvuudessa oleva ei estä unta (hänen kellonsa siirtyy muiden mukana, lepoa ei tule). Kun kaikki ovat sängyssä, kaikilla sama häivytys,
  aamu ja oma lepo (Levännyt, nälkä, kodin lämpö); metsä ja pellot kasvavat isännän maailmassa.
- **Loppujakso yhdessä (v4.53):** Kalmanvartijan kaatuminen käynnistää loppujakson ja lopputekstit kaikilla samaan aikaan. Moninpelissä jokainen voi ohittaa omat
  lopputekstinsä (Esc / napautus), eikä se vaikuta muihin; maailma jatkuu taustalla. Voittoruutu ja kuvakaappaukset ovat kunkin omia.
- **Kierrokset yhdessä (v4.53):** Kalmanuhrit voi uhrata kuka tahansa (taso ja uhrit omasta hahmosta), mutta uusi kierros alkaa vain, kun kaikki ovat ulkona
  ("Kaikkien on oltava ulkona – Nimi on vielä syvyyksissä."). Nollaus, harmaa aalto ja pomojen vahvuus ovat samat kaikilla.
- **Pomomusiikki (v4.53):** kun joku asettaa sirpaleet alttarille, lähellä (80 m) olevilla alkaa pomomusiikki heti; taistelu-, voitto- ja lopputekstimusiikki soivat kaikilla.
- **Yhteyden palautus (v4.53):** jos yhteys katkeaa, ilmoituksessa ja Moninpeli-valikossa on nappi **Yhdistä uudelleen (KOODI)**. Isäntä pitää pudonneen pelaajan
  hahmon 10 minuuttia: palatessa (samalta laitteelta tai toiselta samalla nimellä) saa saman hahmon – paikka, reppu, terveys, taso, varusteet ja arvoesineet –
  ilman kopioita. Toiselle laitteelle siirtynyttä hahmoa ei saa enää vanhalla laitteella. Sama hahmo ei voi olla pelissä kahdesti.
- **Pelaajat kartalla (v4.54, vaihe 7):** muut ulkona olevat pelaajat näkyvät isolla kartalla (nuoli ja nimi) ja minikartalla omalla värillään; kaatunut = risti.
- **Pelaajalista (v4.54):** pidä O pohjassa (puhelimella Lisää › Pelaajat): jokaisen nimi, terveys (v4.55: ei tasoa), missä hän on (Saarella, Hautakummussa, ulottuvuudessa,
  Sängyssä, Kaatunut) ja yhteyden viive millisekunteina (keltainen hidas, punainen erittäin hidas). Otsikossa näkyy, onko PvP päällä.
- **PvP-asetus (v4.54):** isäntä voi kytkeä PvP:n pois Moninpeli-valikosta (PvP: päällä / pois). Pois päältä pelaajat eivät voi satuttaa toisiaan; asetus tallentuu maailmaan.
  Oletuksena PvP on päällä.
- **Pelaajan poistaminen (v4.54):** isäntä voi poistaa pelaajan Moninpeli-valikon pelaajalistasta (Poista). Poistettu palaa päävalikkoon ("Poistettu pelistä.") ja hänen
  hahmonsa säilyy, mutta hän ei pääse takaisin ennen kuin isäntä sulkee moninpelin.
- Yksinpelissä moninpelikirjastoa ei ladata eikä mikään muutu.

## 16. Tallennus (save.js)

- **Online v4.43 – erillään yksinpelistä:** online-versio tallentaa omiin avaimiinsa (`hmo_*`, kuvakaappaukset IndexedDB `hmo_kuvat`), joten se ei koskaan koske
  yksinpelin tallennuksiin (molemmat osoitteessa ericstudios.github.io). **Maailmat › Tuo yksinpelin maailmat (N)** (näkyy, kun yksinpelissä on tuomattomia maailmoja):
  kopioi yksinpelin maailmat vapaisiin paikkoihin (nimi, päivä, taso, kartta, seed ja kuvakaappaukset mukana) ja näppäimet, profiilit, seikkailijan nimen sekä kertavinkit,
  jos online-versiossa ei vielä ole omia. Alkuperäiset säilyvät. Sama maailma ei tule kahdesti; jos paikat loppuvat, loput voi tuoda maailman poistamisen jälkeen.
- **Varmuuskopio (v4.61):** Asetukset › Tallennus: **Näytä koodi** / **Kopioi** / **Tallenna .txt-tiedostoon**, **Lataa koodista** / **Lataa .txt-tiedostosta**; maailmakortin pito 1 s
  kopioi saman koodin. Koodi sisältää koko maailman ja tiedot (nimi, yksin-/moninpeli, päivä, taso, kartta, seed, pelattu aika; moninpelissä koodi ja kaikkien pelaajien hahmot).
  Lataus kysyy aina: **Jatka tätä maailmaa** (sama maailma, toisella laitteella jatkuu täsmälleen; laitteen uudempi tallennus → varmistus) / **Tuo kopiona** (uusi maailma
  "(kopio)") / Peruuta; lista täynnä → valitse korvattava; auki oleva peli → Tallenna ja avaa / Älä tallenna / Peruuta. Moninpelin isäntä sulkee ensin moninpelin.
  **Moninpelissä varmuuskopion saa vain isäntä**; vieras vain, jos isäntä antaa Pelaajat-valikossa varmuuskopio-oikeuden.
- **Poissa (v4.62, moninpeli):** kun vieraan välilehti on taustalla tai puhelin lukossa (tai 6 s ilman viestejä), isäntä laskee hänen vahinkonsa (olennot, nuolet, PvP,
  kaatuva puu) ja kaatumisen – muut näkevät ne heti. Hahmo seisoo paikallaan, nimikyltissä "· poissa", pelaajalistassa Poissa. Palatessa terveys vähenee tai pelaaja kaatuu.
- **Poissa (v4.63):** yli 20 s poissa → isäntä katkaisee yhteyden; hahmo ja paikka säilyvät (Yhdistä uudelleen jatkaa samasta). Poissa olevaa voi lyödä: hahmo tönäistään, kipu- ja kuolinäänet kuuluvat. "poissa" tummanpunaisena.
- **Pomomusiikki ja salamat (v4.63, moninpeli):** pomomusiikki alkaa yhtä aikaa kaikilla samassa ulottuvuudessa tai maailmassa 120 m säteellä pomosta. Salama osuu samaan kohtaan kaikilla. Kaatunut herää omaan herätyspaikkaansa (oma sänky) tai aloituspisteeseen.
- **Palava olento (v4.63):** valo sammuu heti, kun olento kuolee tai katoaa.
- **Paluu (v4.63):** puhelimen kyykky- ja juoksukytkin, valittu pikapaikka ja istumapaikka säilyvät (palaa valmiiksi kyykyssä tai istumassa). Jos lähtee kala koukussa, kala putoaa maahan sätkimään ja jää maahan (vedessä ui pois).
- **Paluu peliin (v4.62):** jatketaan samasta paikasta (Hautakummusta/ulottuvuudesta sisäänkäynnin edestä). Kaatuneena lähtenyt herää sängystä tai aloituspaikalta,
  hautakasa jää kaatumispaikalle. Poissa olevan pelaajan hautakasa ei näy muille.
- **Pelaajat ja hahmot (v4.61, moninpeli):** isäntä tallentaa kaikkien pelaajien hahmot maailmaan (enintään 40, 60 s välein + lähtiessä) – isännän kopio ratkaisee liittyessä.
  **Pelaajat-valikko** (Moninpeli › Pelaajat ja oikeudet / maailmakortin Pelaajat): nimi, taso, pelissä tai viimeksi, Siirtokoodi, Varmuuskopio-oikeus, Poista hahmo
  (ei pelissä olevaa). **Siirtokoodi** XXX-XXX (24 h, kertakäyttöinen; isännältä tai itse Moninpeli › Jatka toisella laitteella) → uusi laite: Liity › "Jatkatko hahmoasi
  toiselta laitteelta?". Hahmo ei siirry pelkällä nimellä. Kaksi samannimistä ei voi olla pelissä yhtä aikaa; nimen vaihto säilyttää hahmon.
- `localStorage` (`hmo_save_v1`, automaattisesti 90 s välein; Online v4.43: kaikki avaimet `hmo_`, yksinpeli `hiidenmaa_` erillään), pakattu tallennuskoodi (`HM2:`) ja .txt-tiedosto.
- Tallentuu: pelaaja, reppu, rakennukset, maanmuokkaukset, kaadetut ja siirtyneet puut, haudat, liput (`flags`: tarina, löydöt, avaimet,
  ulottuvuuksien siemenet, kaatuneet pomot, avatut arkut). Ei tallennu: maassa olevat esineet, kaukaiset viholliset.

## Taistelu v1.33 (lista 3)
- Kilpi kuluu: puu 20, kupari 15, rauta 15 torjuntaa; rikki 60 s, sitten ehjä. Torjunta puu 60 %, kupari 80 %, rauta 90 %.
- Kaikki eläimet ja hirviöt +25 % terveys ja vahinko. Pomot: Jäätär 840, Kalmaherra 1280, Aarnihirviö 1872, Kalmanvartija 2250.
- Pomo paranee täyteen ~10 s:ssa, jos siihen ei osuta minuuttiin; ulottuvuudesta poistuminen palauttaa pomon täyteen.
- Mobit lyövät liikkeestä 0,1 s viiveellä, jäähy lyöntien välillä. Tavallisten ulottuma enintään 1,9 m.
- Pelaajan taistelu −10 % (vahinko, tönäisy, lyöntinopeus).
- Yöhirviö: kerran yössä 20 % vuorilla / 10 % muualla, varmasti jos edellinen yö jäi nukkumatta; 6,6 m/s, hyökkää heti.
- Tulinuolen valo hiipuu lennossa, sateessa kaksi kertaa nopeammin; osumasta liekki ja valo sammuvat 5 s:ssa (v1.98), sateessa tai vedessä heti.
- Tulinuolen valo hiipuu lennossa, sateessa kaksi kertaa nopeammin; osumasta sammuu 2 s:ssa.

## Eteneminen ja arvoesineet v1.34
- Järjestys (v2.62: + Kalmon sinetti ylimykseltä): Jääavain (satunnainen vanha arkku, ei Hautakummun kirstu) → Routaportti → Jäätär (luuavain) → Kalmankammio → Kalmaherra
  (aarniavain) → Aarnihauta → Aarnihirviö (Kalmankruunun sirpale) + 2 sirpaletta Aarnihaudan arkuissa → Kalmankehän alttari (3 sirpaletta)
  → Kalmanvartija (viimeinen pomo).
- Pääsaaren arkkujen tavalliset tavarat arvotaan maailman luonnissa.
- Arvoesineet (avaimet, sinetti, Vartijan sydän, sirpaleet, hiidenkivet, harvinaiset ★) eivät katoa maasta, hehkuvat ja siirtyvät **v2.62: 60 s**
  jälkeen (pelaaja > 10 m tai muualla) arkkuun, josta ne normaalistikin löytää: ulottuvuuspomon esine saman ulottuvuuden arkkuun, sinetti
  Hautakummun kirstuun, muut maailman arkkuihin (ilmoitus "… on hukattu"). Reppu, arkut ja hautakasa ovat turvassa. Kadonneet uniikit palautetaan.
- Kaksi kylttiä antaa kryptiset vihjeet (E lukee).
- Maassa olevat esineet näkyvät kuvakkeina, joilla on paksuutta (asetus).

## Asetukset v1.35
- Grafiikka-sivun ylälaidassa esiasetusliukusäädin Low → Ultra (8 tasoa, oletus Medium); käsin säädettynä lähin taso ja muutosten määrä, esim. "High + 2 omaa". Nuppi, tason nimi ja tason hiukkaset ovat aina samassa kohdassa (v4.82). Esiasetus ei muuta ulkoasun tasoa, mallien tarkkuutta, animaatioita eikä raskaita lisiä.
- Varjot päälle ja pois Grafiikka-sivulla, tarkkuus ja etäisyys Tarkat säädöt › Varjot. Tarkat säädöt -sivulla myös: Veri (Normaali/Vähän/Pois), Maassa olevat esineet (3D-kuvake/kevyt), Ultra-tasot.
- Usva ja höyry: Ultra / Korkea / Normaali (oletus, kevyempi kuin ennen) / Matala / Pois.
- Profiilit-välilehti: kaikki asetukset ja näppäimet tallennetaan nimellä, otetaan käyttöön tai poistetaan.
- Muutokset näkyvät heti myös tauolla. Automaattitallennus 2 min välein. Lumisade kulkee tuulen mukana.

## Valikko ja hiiri v1.36
- Päävalikon maailmalista: 6 maailmaa. Nykyinen ulkoasu ks. Maailmavalikko (v4.91).
- Tallenna nyt valikosta, automaattisesti 2 min välein nykyiseen maailmaan.
- Reppu, arkku, rakennusvalikko ja kartta pitävät hiiren lukittuna ja näyttävät pelin oman osoittimen: suljettaessa (Tab, E, M, B…) kamera
  kääntyy heti ilman napsautusta. Esc-taukovalikon jälkeen selain vaatii yhden napsautuksen.

## Efektit ja animaatiot v1.37
- Osumasta lentää verta (isoista enemmän) ja maahan jää läntti, joka häipyy 10 s:ssa; haavat näkyvät mobin pinnassa. Ei-elävät pölisevät.
  Asetus Veri: Normaali / Vähän / Pois.
- Kuollut mob kaatuu velttona, veriläntti alle, katoaa alle 10 s:ssa. Palanut: mustuu ja muuttuu vajoavaksi tuhkakasaksi.
- Pelaajan kuolema: kaatuminen ja veriläntti (1 min); palokuolema → tuhka. Nuotion päällä pelaaja syttyy (sade/vesi sammuttaa).
- Palava mob: isot liekit ja paljon savua.
- Kirves ja hakku: kahden käden isku olan yli vuorotellen kummaltakin puolelta, ei pään läpi. Jousen vetokäsi oikealla olan korkeudella.
- Selkäesineet viistoon (pitkä osa/terä sivulle), jousi ja työkalu ristiin; vyön takana nahkapussi.
- Ulottuvuusportit koristeltu (riimut, kulhot, paadet, teemakoristeet).
- DEV: lento tuplahypyllä (välilyönti ylös, Shift alas).

## Lista 4, erä A (v1.39)
- Kyykyssä eläimet eivät huomaa; ylämäkeen juoksu ja hyppy kuluttavat +30 % kestävyyttä.
- Pomojen iskut +20 %, porttien ja kohteiden vartijat +80 % eivätkä pelkää tulta. Vihollisten hp vaihtelee 100–160 %.
- Rikkinäinen kilpi ei torju ja on selässä. Aarnihirviö paranee vasta 1,7 min jälkeen hitaasti.
- Veren fysiikka (asetus, High+/Ultra): pisarat lentävät iskun suuntaan ja jäävät pintoihin, viillot ja tippuminen.
- Nuolet osuvat puihin ja kiviin. Linnakkeen portaat leveämmät ja muuri ei estä niitä.

## Lista 4, erä B (v1.40)
- P avaa päävalikon ja sulkee kaikki paneelit; Esc ei tee pelissä mitään. Näppäinopasteet (asetus).
- Napsautus paneelin ulkopuolelle sulkee sen, tai pudottaa valitun esineen. Puolitus oikealla napsautuksella kumpaankin suuntaan.
- Omat liukusäätimet ja kytkimet; paneelissa kirjoittaminen menee hakuun.
- Arkut ja tynnyrit avautuvat vain, kun niitä katsoo.

## Lista 4, erä C (v1.41)
- Lumi kiertää pelaajan ympärillä maailmassa ja kulkee tuulen mukana. Sade ja lumi tummuvat yöllä; Medium+ lähivalot värjäävät ne lämpimiksi.
- Seinäsoihtu (2 puu, 1 pihka, 1 rauta): kiinnitetään seinään, palaa 15 min; v2.91 pihka lisää 3 min, puu 1,5 min, hiili 15 min (enint. 60 min).
- Sammunut soihtu syttyy 2,5 m päässä liekistä (nuotio, soihtuteline, seinäsoihtu, hauta- ja ulottuvuussoihdut), kun seisoo 1–1,5 s.
- Arkut: puuarkut lankuista rautavantein ja niitein, linnakkeen kiviarkku riimuin; lukonreikä, avattuna ontto.

## Lista 4, erä D (v1.42)
- Kalmankammion arkuissa kaksinkertainen saalis; Kalmankammiossa ja Aarnihaudassa 30 % mahdollisuus harvinaiseen (sulat, karhuntalja, hiidenkivi, ★2-ase tai -kilpi).
- Kalmaherra ryntää 5 s välein eikä huitaise ilmaa. Alle 50 %: 20 s välein 1–3 tulilinjaa (8 m, 20 vahinkoa + palaminen 4 s, kestää 5 s).
  Alle 30 %: hehkuu punaisena, vain ryntäyksiä 1,5 s välein, 5 kalmoa 20 s välein.
- Kalmankammion kalmoista 10 % on jousikalmoja: ampuvat 3–20 m päästä 2,5 s välein, pitävät etäisyyttä, pudottavat joskus nuolia.
  v1.89: jousi vasemmassa kädessä ja miekka oikeassa kuten pelaajalla; alle 2,4 m lyö miekalla, kauempana ampuu. Veto 1,9 s.
  v1.90: alle 3,2 m päässä veto keskeytyy heti ja kalmo vaihtaa miekkaan; uusi veto vasta yli 3,6 m päässä.
  v1.88: veto 0,9 s, tähtäys seuraa pelaajaa viiveellä (~0,25 s) ja kalmo kääntyy hitaasti (1 rad/s); nuoli lähtee jousen suuntaan vapautushetkellä (2° hajonta, 32 m/s,
  painovoima 7, ei ennakointia) → sivulle väistävä jää nuolen ohi. Jousi pelaajan asennossa (kahva edessä, jänne poskella, nuoli jänteellä).
- Ensimmäinen käynti ulottuvuudessa: iso animoitu otsikko ja tavoite; myöhemmin sivuviesti.

## Lista 4, erä E (v1.43)
- Latausnäyttö: riimukiven riimut syttyvät latauksen edetessä, sumu, kipinät ja säe.
- Palaava kävijä näkee käynnistyksessä HIIDENMAA-otsikon (häivytys sisään/ulos, 3,6 s) ja sitten latausnäytön. Otsikossa vain häivytys.
- Vain ensimmäisellä käynnillä (merkintä localStorage hmo_intro; F5 ei tyhjennä) 7 s suorituskykytesti ENNEN latausnäyttöä omassa metsänäkymässään (palkki, laskuri, eläva FPS; tulos 9 s:
  FPS, taso, valittu esiasetus + ohje Asetukset › Grafiikka) säätää grafiikan automaattisesti (suositus: ≥50 Medium, 35–50 Medium-, 22–35 Low+, <22 Low).
  Palaavalla pelaajalla ei introa eikä testiä (suoraan latausnäyttöön), eikä grafiikkaa säädetä.
- Uusi maailma alkaa 6 s introlla pilvien yläpuolelta (ohitettavissa millä tahansa näppäimellä). Ei aloitusjaksoa. Alle Medium-grafiikalla
  pilvet ovat 3-kerroksinen maalattu pilviverho (kumpupilvet, valo ja varjo, kerrokset aukeavat eri nopeuksilla), Medium+ 3D-pilvet.
- Taukovalikossa "Tila: Tauko / Käynnissä": Käynnissä-tilassa maailma jatkuu valikon takana (et ota vahinkoa).
- Uusi alue löytyy vasta hieman syvemmällä (~6 m); löytöotsikot häivyttyvät hitaasti eivätkä tule päällekkäin (jono).

## Lista 4, erä F (v1.44)
- Tarkat säädöt › Kevennykset: kaukainen maasto kevennetty (yli 100 m), staattisten kohteiden yhdistäminen, auringon varjot harvemmin paikallaan.
  Esiasetukset: Low–Medium- kaikki päällä, Medium–Ultra vain yhdistäminen.
- **v2.59:** tallennuksen jatkaminen näyttää latausnäytön (riimukivi, leimahdus ja pehmeä häivytys peliin) eikä jäädytä näyttöä;
  latausnäytön ääni soi vain myöhemmissä latauksissa (pelin käynnistyksessä vain asetuksella Latausnäytön ääni aina).
- **v2.58:** äänet kuuluvat vain siinä tilassa, jossa olet (maailma, Hautakumpu tai kyseinen ulottuvuus) – myös pomojen kaiut katkeavat
  tilaa vaihdettaessa; kaikkien äänten kuuluvuusetäisyys 20 % lyhyempi.
- **v2.57:** siirtoääni vain valmiissa siirrossa (puolituksessa vain puolitusääni); repun ja arkun ikkunat eivät enää veny valittaessa;
  susien ulvonta hiljaisempi ja lyhyemmälle kuuluva (päivällä vielä lyhyemmälle); pienten puiden kaatumisnarina korkeampi; puun
  tömähdys hiipuu pidempään ja pehmeämmin.
- **v2.56:** puolitus: valitse pino ja napsauta kohderuutua hiiren oikealla → puolet siirtyy (Shift + oikea: valitse määrä); valinta
  poistuu siirron jälkeen, eikä hiiren pieni liikahdus sotke. Puolitusääni soi vasta siirrossa; siirtoäänet hiljaisemmat ja vaihtelevammat;
  repun sulkemisääni korkeampi; arkut sulkeutuvat avausäänellä hiljempaa ja korkeammalta.
- **v2.55:** Kalmanvartija on vaikeampi (vaikeus 10): iskut +30 %; alle puolikkaalla terveydellä se raivostuu (punaiset silmät ja
  mittari) ja käyttää kivisadetta (punaiset varoitusrenkaat), maapiikkirivejä ja kolmen kiven heittoa; paranee 30 s ilman osumaa; nousee
  alttarilta täysin voimin; lakkaa paranemasta vasta 5. kuolemasta (ilmoitus).
- **v2.54:** karju, hirvi ja hiidenhirvi soittavat osuessaan iskuäänen, kunnes omat sarviosumaäänet lisätään.
- **v2.66 musiikki** (kansio `music/`): päävalikossa menu1 (aloitusjakson logosta), sen jälkeen menu2-kappaleet; tauolla 15 s jälkeen menu2.
  Maailmassa biomin kappale 10–40 s liittymisestä, kappaleiden välissä 50 s – 2 min hiljaisuutta; biomia vaihdettaessa kappale vaihtuu 80 %
  todennäköisyydellä uuden biomin kappaleeseen (20 %: loppuu). Ulottuvuuksissa, Hautakummussa ja pomotaistelussa oma kappale heti. Häivytys 2,5 s + 2,5 s.
- **v2.53:** valikkomusiikki (aloitusjakson logosta päävalikkoon, häipyy peliin liityttäessä; taukovalikossa 15 s jälkeen); uusi
  asetussivu **Äänet ja musiikki** (master, mykistykset, 7 säädintä 0–150 % (v2.67 + napit), ilmoitus-/alue-/ulottuvuusäänten valinnat); ilmoitus-,
  alueen löytö- ja ulottuvuusäänet; kolmen valikkotaustan satunnaiset hiljaiset äänet (kun äänet on lisätty).
- **v2.52:** jos selain estää äänet, alareunassa näkyy kaiutinmerkki ja "Napauta näyttöä kuullaksesi äänet" (jakso alkaa 2 s
  myöhemmin; napautus ei ohita jaksoa); äänet aloitusjaksoon, latausnäytön loppuun, uuden maailman introon (tuuli, linnut, pilvien
  wuush, syöksy) ja varmistusikkunoihin (kun äänet on lisätty).
- **v2.51:** valikkoäänet (kun äänet on lisätty): napin päälle vienti ja painallus, liukusäätimen naputus liikutettaessa, Ultra-merkkiääni,
  Extra-grafiikan päälle/pois-äänet; uusi asetus Valikkoäänet (Ohjaus ja ääni, oletus 70 %).
- **v2.50:** puun tömähdys riippuu puun koosta (isot puut pitkä hiipuva tömähdys, pienet lyhyt); repun sulkemisääni on sama kuin
  avaamisen mutta hieman korkeampi; uudet rakentamisen ja valikoiden äänet (asetus, korjaus, purku, valmistus, kartta, sulje …).
- **v2.49:** Kalmanummella usva sakenee ja maailma harmaantuu hitaasti (puolena päivistä voimakkaasti, muulloin lievemmin); Hautakummun
  suusta näkyy syvenevä luolakäytävä, ja portti on maassa kaikilla kartoilla; Ultralla pilvimaton reuna häipyy pehmeästi.
- **v2.48:** sumuinen sää on sakeampi (näkyvyys noin 22 % lyhyempi); pilvimatto noin 60 %:na päivistä, ja muina päivinä se on usein (70 %)
  taivaalla aamulla ja väistyy aamupäivällä.
- **v2.47:** pilvimatto noin joka toinen päivä; linssiheijastuksen voimakkuus vaihtelee päivittäin ±10 %; 3D-pilviä noin 70 %:na päivistä (muulloin
  selkeällä taivas tyhjä, ellei tuuli, myrsky tai sade tuo pilviä); pilvet ovat korkeammalla (3 omaa korkeuttaan) ja selkeällä 10 % läpinäkyvämpiä.
- **v2.46:** repun ruudut eivät enää vilku soihtu kädessä, ja puolitus klikkaamalla toimii aina. Pilvet ovat pehmeämpiä ja vaihtelevampia (isoja ja korkeita kumpupilviä). Hukkuessa soi hukkumiskuoleman ääni.
- **v2.45:** Tarkat säädöt › Terävät soihtuvarjot: käsisoihdun varjot selvärajaiset (1024 px), päivittyvät joka kuva ja ulottuvat 7 m; laatu heikkenee matkan kasvaessa.
- **v2.44:** joinakin päivinä (noin joka neljäs) taivaalla on läpikuultava pilvimatto millä säällä tahansa; se tulee ja menee päivän aikana ja himmentää aurinkoa hieman.
- **v2.43:** Hautakummun kumpu jatkuu portin taakse (ei rakoa). Porttien, arkkukivien, raunioiden ja kummun usva ja höyry ilmestyvät vasta
  lähestyttäessä (28 m → täysi 18 m, 80 % entisestä) ja piirretään kevyesti; Tarkat säädöt › Ultra-savut palauttaa entisen (60 m, täysi määrä).
  Soihtujen ja tulinuolten liekit osoittavat aina ylöspäin.
- **v2.41 optimoinnit** (Tarkat säädöt › Kevennykset; ulkoasu ennallaan, Ultra lähes täysin):
  - **Kaukaiset puut kevyemmin** (`treeLod`): koivut, männyt ja aarnipuut kaukana ilman ohuita oksia ja rungon taivutusjakoja (muoto ja värit samat).
    Etäisyys esiasetuksen mukaan: Low/Low+ 60 m, Medium- 70, Medium 80, Medium+/High 100, High+ 120, Ultra 140 m; Pois = aina täysi malli.
  - **Varjojen optimointi** (`shOpt`, oletus päällä): varjoon piirretään vain varjoalueella olevat puut ja kivet (ennen kokonaiset 70 m ruudut);
    maaston taakse jäävien varjot pois (ladataan ennen kuin harjanteen yli näkee). Tulien ja soihdun varjoille omat mallit.
  - **Yksinkertaiset varjot alkaen** (`shLod`): kauempana puiden varjot yksinkertaisemmista malleista. Low 25 m … Medium 40 m … Ultra 90 m; Pois = kaikki tarkat.
  - **Staattisten kohteiden yhdistäminen** koskee nyt myös kaukaisia rakennuksia (yli 70 m; lähellä puretaan, joten rakentaminen, purku, ovet ja tulet toimivat ennallaan).
  - Auringonsäteiden peittotarkistus ei enää pysäytä peliä (luku taustalla). DEV › Suorituskykymittari näyttää kutsut, kolmiot ja ruutuajan.

## Latausnäyttö (v1.45)
- Latauksen valmistuttua riimut leimahtavat 0,8 s lähes valkoisiksi ja kirkkaiksi, sitten näyttö häipyy. Reunoilla nousee hiilloshiukkasia ja tuhkaa.

## Päävalikko (v1.46)
- Päänäkymä ilman vieritystä: otsikko (kivi/metalli/riimut), sankaripainike Jatka seikkailua / Aloita seikkailu (pelissä Palaa peliin),
  Maailmat, Näppäimet, Asetukset (pelissä myös Tila ja Tallenna).
- (v4.49) Näppäimet-nappi poistettu päävalikosta: näppäimet ovat Asetuksissa (ensimmäinen sivu). Tilalla Moninpeli. Logo, riimurivi ja ONLINE vasemmassa
  reunassa; riimurivi on läpikuultava, venytetty logon levyiseksi aivan logon alle eikä reagoi hiireen (ei raskasta siirtymää). Pelin aikana valikon 3D-näkymä
  piirretään harvemmin (200 ms välein, heti asetusmuutoksen jälkeen) ja logon animaatiot pysähtyvät (asetus "Älä pysäytä valikon animaatioita" pitää ne).
- Maailmat, Näppäimet ja Asetukset avautuvat leveäksi näkymäksi; takaisin Takaisin-painikkeella tai P:llä (Esc valikossa).
- Partikkelit vaihtuvat taustakuvan mukaan; painikkeet kipinöivät hiiren alla ja painettaessa.
- (v1.47) Esiasetussäätimen ulkoasu vaihtuu tason mukaan: Low kivi, Low+ vaskipatina, Medium- metsä, Medium ennallaan, Medium+ kulta,
  High routa, High+ palava punainen, Ultra violetti taika (partikkelit). Logo on halkeillut, sammaloitunut, malmeja ja riimuja sisältävä
  kivikaiverrus rautareunuksella ja hehkuvilla hiidenkivikristalleilla.
- (v1.48) Logolla on 7 teemaa, joista yksi arvotaan aina valikkoon tultaessa: halkeillut kivi, hiidenkivi, sammalkivi, taottu rauta,
  malmikallio, riimukivi ja yhdistelmä.

## Lista 5 (v1.49–)
- Jousi: seisten täysin vedettynä pieni tähtäinympyrä ja pieni hajonta; kyykyssä täysin vedettynä tähtäin pistemäinen, ei hajontaa,
  veto ja nuolen nopeus +10 %, ja näkyviin tulee tiputusristikko (20–70 m).
- Valikon Tallenna nyt -painike näyttää "Tallennettu ✓" ja välähtää vihreänä.
- Kalmot ja pelottavat yöolennot syttyvät auringossa avoimella alueella (ei metsässä, katoksen alla, pilvisellä/sateella eikä yöllä; kalmot ja ylimykset eivät pala Kalmanummella – v2.14):
  ryntäilevät palaen ~3 s, hidastuvat ja muuttuvat tuhkaksi ~6 s:ssa (ei saalista). Liian lähelle mennessä syttyy itsekin.
- Valikossa 21 animoitua taustaa (mm. kaatuvia puita myrskyssä, raivoava karhu, susilauma, hirvi järvellä, ulottuvuuksien vihjeet,
  Kalmanvartijan varjo salamoissa, nousevat kalmot, ahjo). Portaalikuva on eeppinen riimukaari, joskus hahmo portin edessä.
- Uutta maailmaa luotaessa näkyy riimukivi-latausnäyttö; sen jälkeen pilvet aukeavat kameran edestä sivuille (Medium+ 3D-pilvet,
  muuten pilviverho) ja intro alkaa pilvien yläpuolelta ilman nykimistä.

## Lista 6 (v1.53–)
- Piikivikirves (työpenkki: 3 puuta, 3 piikiveä, 1 nahka; taso 2): kaataa puut kivikirvestä nopeammin, ei kovia puita.
- Kävellessä hahmo keinuu hyvin vähän sivuille (~0,7°); juostessa enemmän ja osin eteenpäin.
- Paikallaan hahmo hengittää (4,2 s rytmi). Jos peliin ei kosketa 3 s, AFK-animaatio: pää katselee ympärilleen, kädet liikkuvat ja paino siirtyy jalalta toiselle.
- Asetukset › Ohjaus: kääntymisen herkkyys ja pelin paneelien osoittimen herkkyys. Osoitin liikkuu viiveettä.
- Ensimmäisellä käynnillä aloitusjakso: "EricStudios & KSPK-tech" allekkain ja tekijänoikeudet → HIIDENMAA kivikaiverruksena → varoitus
  (tietokone, hiiri ja näppäimistö; vältä turhaa Esc-painamista, valikko = P) → suorituskykytesti → riimusiirtymä latausnäyttöön (studio 3,5 s, logo 5,2 s, varoitus 9 s; varoituksessa myös "Paras yhteensopivuus Windows-käyttöjärjestelmällä"). Mikä tahansa näppäin tai napsautus ohittaa
  kaiken suoraan latausnäyttöön. Peli latautuu vasta tämän jälkeen; latauksen aikana vain riimujen täyttyminen, valmiina vaalea leimahdus.
- Ultra-asetuksella veri lentää tuplasti rajummin. Verilätäköt mukailevat rinnettä, ja Medium+ jyrkässä (> 45°) rinteessä lammikko
  valuu 10 s alas.
- Jousi on selässä litteänä; jos repussa on nuolia, selässä näkyy 3 nuolta.
- Jousi: naru vedetään oikein taaksepäin, ote kahvasta, osumamerkki (X) osumasta. Kyykkyristikko 40/80/120 m.
- Q pudottaa pelissä valitusta pikapaikasta yhden, Shift+Q koko pinon (reppu auki: hiiren alla oleva/valittu kuten ennen).
- Kirveellä/hakulla hakatessa kädet hieman ylempänä ja edempänä, eikä iskujen välissä tai lopussa ole pyörähdystä.

## Katoamisajat (v1.57)
| Mikä | Katoaa |
| --- | --- |
| Osuman veriläiskä, pisaran läiskä (maa/seinä) | 10 s (häivytys viimeiset 2,5 s) |
| Vihollisen kuoleman lammikko ja ruumis | 9,4 s (ruumis vajoaa 7 s jälkeen; tuhkakasa samoin) |
| Pelaajan kuoleman lammikko | 60 s; ruumis/tuhkakasa uudelleensyntymässä |
| Rinteessä valuvan noron läiskät | 40 s |
| Läiskien enimmäismäärä | 140 (vanhin poistuu) |
| Juuttunut nuoli | 6 s |
| Maassa oleva esine | 5 min (vilkkuu viimeiset 15 s); arvoesineet siirtyvät arkkuun |

## v1.65
- Jousta kannetaan jousikädessä kaari alas (aukeaa ylöspäin) ja jänne suorana ylhäällä; jousi heiluu käsivarren mukana (vedossa normaali asento).
- v4.01 aloitusjakson HIIDENMAA-logo on kaikilla laitteilla noin kolmannes näytön leveydestä (`min(760px, 36 vw, 78 vh)`).
- v4.01 puhelimessa pitkän intron studionimet ovat noin 30 % leveydestä (kuten tietokoneella) ja tekijänoikeusteksti pienellä alhaalla.
- Aloitusjaksossa ei ohitustekstiä ensikäynnillä; palaavalle kävijälle pieni "Ohita: mikä tahansa näppäin".
- Hakukentän napsautus valitsee vanhan tekstin, joten uusi haku kirjoitetaan suoraan päälle.
- HIIDENMAA-otsikko nousee mustasta savusta ja vajoaa mustaan reunat edellä (ensikäynnillä studioiden jälkeen 0,5 s mustaa).
- Valmistusvalikon haku toimii kuten DEV-haku (nimi tai tunniste, parhaat osumat ensin, Enter valmistaa ensimmäisen).
- Siirtymä latausnäyttöön: riimukehä piirtyy, keskellä riimut tavaavat HIIDENMAA, sulautuvat sinetiksi joka leimahtaa (paineaalto, kipinät).
- Suorituskykytesti valitsee kaikista 8 tasosta (Ultra, kun indeksi ≥ 140) ja huomioi tasaantumisnopeuden ja tasaisuuden.
- AFK-eleet: heilunta, pään rapsutus, kädet levälleen; siirtymän lopussa sininen ᚺ ja kaartuva riimurivi.
- Kaatuva puu: osumasta lyhyt sivuilmoitus (väistä sivuun); kuolinruudun vihje vain, jos puu kaatuu päälle 3 kertaa putkeen (v2.77).
- Ensikäynnin aloitusjaksoa ja suorituskykytestiä ei voi ohittaa; merkintä tallentuu vasta jakson lopussa. Palaava kävijä voi ohittaa otsikon.
- Suorituskykytestin aikana (ei tulosruudussa) yläreunassa kerrotaan, että testi on heikompia koneita varten ja grafiikan voi nostaa itse (Asetukset › Grafiikka).
- Näppäinlistassa myös kaikki kiinteät näppäimet (I, Q repussa, Enter, ohitus, DEV-näppäimet).
- Asetukset › Näppäimet: "Näytä kaikki toiminnot" avaa listan kaikista näppäin- ja hiiritoiminnoista tilanteittain (oletusnäppäimet, vaihdettu näkyy "nyt: X").
- Tulinuolten valo kuuluu High+- ja Ultra-esiasetuksiin. Erittäin tarkat varjot (3 tasoa) valitaan erikseen Tarkat säädöt › Varjot (punainen = raskain, päällä "!").
- Valikon partikkelit ja animaatiot pysähtyvät pelin ajaksi ja häivyttyvät esiin valikossa (asetus: älä pysäytä).
- Shift pohjassa: esinetiedot näkyvät heti osoittimen alla olevasta esineestä.
- Jousi käteen / lataus: hotbarin yläpuolella käytössä oleva nuoli ja määrä (tai "Ei nuolia").
- Pääosuma jousella: +10 % vahinko, punainen osumamerkki ja "Pääosuma!".
- Pikapaikan valinnassa esineen nimi ruudun yläpuolella ~1 s, väri harvinaisuuden mukaan (kulta, sininen, vihreä, vaalea).
- Herätessä (uudelleensyntyminen) viholliset 35 m säteellä katoavat savuna (ei pomot, vartijat eikä rauhalliset eläimet).
- Esiasetukset Low–Medium+ kytkevät automaattisäädöt (myös osa-alueet ja varjojen laadun) päälle, High–Ultra pois.
- Erittäin tarkat varjot ohittavat tavalliset varjoasetukset (näkyvät harmaina): 8192 px, päivitys joka ruutu, etäisyys 90 / 110 / 160 m.
- Jos kuolet samalle pomolle 3 kertaa (sama maailma), se pomo ei enää koskaan palauta terveyttään. Kuolinruutu näyttää laskurin (1/3, 2/3).
- Kehittäjätyökalut (DEV) ovat oletuksena pois; päälle Asetukset › Ohjaus › alin rivi (sivu latautuu uudelleen).
- Päävalikossa logon alla 1.0 (v4.42; v3.86–v4.41 BETA 1.0, aiemmin Early Access 1.0–1.4) ja pieni versionumero. DEV-viitteet näkyvät vain DEV-tilassa.
- Veren fysiikka (pisarat lentävät ja jäävät maahan) on päällä Medium-esiasetuksesta ylöspäin.

## Äänet (v1.84–v1.86, äänierä A: olennot)
- **v2.86 luonnon äänet:** päivällä linnunlaulu soi koko päivän pehmeästi (pitkä nauhoitus), välillä muita lintuja; öisin heinäsirkat sirittävät omassa rytmissään kahdesta suunnasta; tuulisessa metsässä puiden humina kuuluu hiljaa pätkinä. Salamaniskujen kaiku kuuluu kokonaan.
- **v2.86 ranta:** rannan lähellä aallot lyövät rantaan (tyynellä rauhalliset, tuulella ja myrskyssä kovat); kamera veden alla 20 %. v2.87 käyttäjän äänet: rauhalliset 40 s ja kovat 57 s silmukat, sauma häivytetään 3 s (`LOOP_XF`), ettei toistokohta kuulu.
- **v2.99:** torjunta vain kilpi kädessä; tulen vahinko 2× (pelaaja 8, olennot 10 hp/s); malmit ja kivet uusiutuvat samaan kohtaan 5 vuorokaudessa (ei rakennusten tai kohteiden lähellä); oksat ja marjat uusiutuvat, kun olet ¼ kartan päässä (tarkistus 1/min); maailman arkuissa metalleja enintään ~5 % tarpeesta; jahti loppuu 40 % nopeammin näköyhteyden katketessa; pelottavat 10 %/yö, 2 valvotun yön jälkeen 90 %; hiidenkarhu kaataa aarnipuut ja loikkaa 50 % pidemmälle; eläimet rauhoittuvat vesirajalla ja kääntyvät pois; kuolema-arkku ja majakka (Medium+); kaiku talossa, tunneleissa ja vuorilla; lokit tyynellä rannalla; ahjon ja sulatusuunin valmistumisäänet; chatin koko-asetus; linssiheijastus Medium+:sta, säteiden tarkkuus 3 tasoa; latausnäytön ääni oletuksena aina (4 vaihtoehtoa); DEV vaatii salasanan.
- **v2.99 puukkotemput:** 0,1 % pullonpyöritys kämmenellä (puukko 7 cm kämmenen yläpuolella, vasen käsi antaa vauhtia, hidastuu, pompautus ja kiinniotto); puolet 5 %:n heitoista on kolme korkeaa heittoa putkeen eri korkeuksille; jokaisesta heitosta huitaisuääni: isot heitot −30 %, pienet (pyöräytysheittely, pompautus) −60 %.
- **v3.01 nuotiot:** nuotio 2 paikkaa (ruoka kivien päällä), grillinuotio 6 paikkaa, kypsyy 30 % nopeammin ja palaa hiileksi vasta 3× kypsymisajasta (nuotio 2×). Metsästäjän varras ja juhla-ateria valmistetaan vain grillin lähellä; hiili ja lihakeitto kummankin.
- **v3.01 Poistu pelistä** (v3.02: himmeä ✕ päävalikon oikeassa alakulmassa, teksti hiiren ollessa päällä, pidä pohjassa 1 s – tallentaa pidon alussa, sivuttainen palkki; ei varmistusikkunaa). Alkuperäinen v3.01: päävalikon alin nappi; kysyi tallennuksesta, jos et ollut tallentanut tällä valikkokäynnillä. Sulkee pelin (tai näyttää lopetusruudun, jos selain ei salli sulkemista).
- **v3.02 Keittopata (taso 10):** Keittopata (ahjo: rauta 4, kupari 3) asennetaan Keittopatanuotioon (Työpisteet: kivi 12, puu 6, rauta 2, taso 10). E avaa padan ikkunan:
  tila, arvioitu aika, kansi, sienet, polttoaine, ruoan otto, padan irrotus/asennus ja pataruoat. Kansi pois 10× grilliaika, kansi päällä 8×; kansi päällä kypsyy ilman tultakin
  (−30 %), ilman kantta pysähtyy; hiilloksella −20 %. Aloitus vaatii palavan tulen. Valmis ruoka ei pala, mutta ilman kantta pilaantuu vuorokaudessa → ruoka hiiltyy, pata
  on käyttökelvoton: irrota (Pilaantunut pata + 1 hiili) ja sulata sulatusuunissa (2 rautaa + 1 kupari). Sienet kypsyvät vain padassa (enintään 10). Padan lähellä
  valmistetut pataruoat menevät pataan. Valmis ruoka: höyryä ja äänimerkki (eri ääni kansi päällä / ilman). Pataruoat: puolukkahillo, sienikeitto, puolukkapuuro,
  sienipata, sienirisotto, riistakeitto, juhlapata (tasot 10–13). **Kylläinen**: nälkä kasvaa puolet hitaammin (2–8 min), täyteen syötynä vatsa pysyy täynnä pidempään.
- **v3.02 Hiillos:** kun nuotion, grillin tai padan polttoaine loppuu, tuli hiipuu 10 min hiillokseksi: paistaa −20 %, ei avaa reseptejä, lämmittää puolella säteellä, ei
  pelota olentoja, sade sammuttaa 3× nopeammin, polttoaine sytyttää heti.
- **v3.02 Villikaura:** poimittava kasvi niityillä ja koivulehdoissa (2–3 kpl, uusiutuu 10 min). Risottoon ja puuroon.
- **v3.02 Rakennusvalikon tietoikkuna:** kun hiiri on saman rakennusosan päällä 2 s, valikon vasemmalle puolelle aukeaa ikkuna: pyörivä 3D-kuva, nimi, hinta, kestävyys,
  ominaisuudet ja avattava "Miten toimii?" -selostus. Kortissa näkyy myös tasovaatimus (esim. keittopatanuotio taso 10).
- **v3.02 Korkeat ruohotupsut:** High+ ja Ultra (asetus Tarkat säädöt › Luonto › Korkeat ruohotupsut): pitkää ruohoa kasoissa niityillä, koivulehdoissa ja metsänreunoilla, huojuu tuulessa.
- **v3.02 Vinkit:** jokainen vinkki näytetään pelaajalle kerran kaikkien maailmojen yli (uusi pelaaja saa kaikki ensimmäisessä maailmassaan); toistuvat vain, kun alun opastus
  on laitettu erikseen päälle eikä sitä ohiteta. Puukon pihkavinkki on lyhyt ja ohjaa esineen tietoihin repussa.
- **v3.02 Äänet:** pihkan tippuminen kulhoon kuuluu hiljaa aivan läheltä (6 m). Pihkankeräyksen äänet ovat `sounds/extra/raw/pihka/`.
- **v3.02 Päävalikko:** Early Access 1.1.
- **v3.05 Äänet:** padan, pihkankeräyksen, kaatuneen veden (kirous, vihainen), F-ihmettelyn, sulatusuunin ja ahjon äänet ovat käyttäjän omia; padan äänet hiljaisia.
  Veden vaativa pataresepti soittaa alussa veden kaatoäänen.
- **v3.04 Vesikulho kaatuu:** jos F-tarkastelu kääntää vesikulhon ylösalaisin, vesi kaatuu (Hups!, hahmo kiroaa): Märät kengät 60 s (liike −11 %), Kylmä 30 s, Vihainen 20 s
  (kestävyys kuluu 20 % nopeammin, ärtynyt ääni 5–10 s välein). Liikkuessa hahmo kantaa vesikulhoa vaakasuorassa, joten juoksu ei kaada.
- **v3.03 Routaluola:** tunnelmasilmukka ja satunnaisäänet `satunnainen_routaluola` (_0, _1) 15 % hiljempaa.
- **v3.01 olentojen uusiutuminen:** ulottuvuuksissa ja Hautakummussa kuolleet tavalliset olennot palaavat yksi kerrallaan 20 min välein (ei pomot eikä Kalmon ylimys).
- **v2.99 AFK ja esine kädessä:** millä tahansa esineellä oikeassa kädessä selän rapsutuksen tilalla 30 % tarkastelu tai 70 % hengitys ja pään pyörittely (venyttely säilyy).
- **v2.99 F-vinkki:** kun otat puukon käteen 10. kerran (tutoriaalin jälkeen), tulee kerran vinkki F-tarkastelusta – toimii myös muilla työkaluilla ja aseilla.
- **v2.99 AFK-lähitarkastelu:** AFK:ssa esine kädessä hahmo tutkii sitä läheltä 10 %:n todennäköisyydellä kerran AFK-jaksoa kohden (heti alussa tai 5–10 s AFK-animaation jälkeen).
- **v2.99 F-tarkastelu:** pehmeät siirtymät (paluu lepoon, F uudelleen jatkaa edellisestä asennosta), uudet animaatiot: miekan huitomis- ja pistokoe, villit puukon pistot, korkea heitto (puukko irti kädestä, nappaus väärin päin), 10 % pyöräytysheittely; DEV-listassa vihje mille esineelle.
- **v2.98 F-tarkastelu:** F (kun vasara ei ole kädessä) – hahmo nostaa käden eteen ja kääntelee esinettä hitaasti, pää seuraa. 11 animaatiota: pitkät aseet ja työkalut (terän katselu, pituuden katselu, pistokoe), raskaat (terä, punnitus, hidas heilautus), pienet (lähikatselu, ojennettuna, lähelle ja kauas), puukko (pistot; 5 %: heitto ja kiinniotto väärin päin, sivu- ja yläpistot). Keskeytyy, kun kättä käytetään tai esine vaihtuu. 2 s kohdalla 30 %: wow/mmm (sounds/extra/f_ihmettely). Uusi esine kädessä (alle 2 min) + AFK 4 s → tarkastelee itsestään, ääni varmasti. DEV Ä: kaikki animaatiot (0,2 s viive).
- **v2.98 hylätty leiri:** teltta 3,2 × 2,6 × 3,2 m, kiinteä; sisään vain kyykyssä (sisällä pakotettu kyykky, ei hyppyä), olennot eivät näe teltassa (paitsi alle 2,5 m), suoja sateelta. Halkopino kiinteä, kirveellä 7 iskua (rautakirves vähemmän) → 20 puuta. Kuivaustelineen taljat: kerran 3 nahkaa / naru / nahkavaatteet. Ämpäri ja tolpat kiinteitä. Leirin nuotio ei paista (tavallinen tuli).
- **v2.98 repun tiedot:** puukko (pihkan keräys, pihkapuut, 10–50 pihkaa, laatu ★2 +10 % / ★3 +20 %), kulho, vesikulho, naru.
- **v2.97 pihka:** pihkapuun kellertävät valumat 10 % kirkkaammat; ensimmäisen puukon saamisesta 2 s:n kuluttua ohje pihkankeräyksestä (chat + vinkkilaatikko 14 s, kerran maailmaa kohti).
- **v2.96 pihkakuvio:** kuvio, kulho ja naru liikkuvat puun mukana (huojunta, kaatuminen); kaatuneen puun tukkiin jää tumma läiskä kaiverruksen kohdalle. Urat himmeämmät. Kulho täyttyy puun koko pihkamäärän mukaan – kun kaikki on valunut, kulho on täynnä keltaista, hieman oranssia.
- **v2.96 DEV-valikko:** kello, terveys, kylläisyys, sää, nopeudet ja kytkimet päivittyvät valikossa pelin mukana.
- **v2.95 pihka kaadosta:** vain lajin suurimmasta neljänneksestä (kuusi, mänty, aarnipuu), enintään 1 pihka ja 25 %:n todennäköisyydellä.
- **v2.95 pelaajan malli:** välkkyvät päällekkäiset pinnat korjattu (kengänpohjat, vasara, nuija, soihdun liekki, kupari-/rautapanssarin vyö ja solki, hiidenpanssarin saumat, nahka-/karhuasun säärikääre, vyön nahkapussi).
- **v2.94 sulatusuuni:** jokainen sulatus (kupari, rauta, lasi) kuluttaa 2 puuta (`SMELT_WOOD`); hiili vastaa 10 puuta.
- **v2.93 DEV-nopeudet (Ä):** Maailman nopeus 0,5–30× (koko peli) ja Pelin ajan nopeus 0,5–30× (vain kello, sää, nälkä ja tehosteet, tulet ja soihdut, ruoka, sulatus, pihka); molemmat palaavat 1×:ksi uudelleenlatauksessa.
- **v2.92 resurssit:** puut antavat 10 % enemmän puuta (kaatuminen ja tukit, myös tervaspuu); kaadetusta puusta saa pihkaa 20 % harvemmin (v2.95: ks. alla); oksia ja irtokiviä on maassa 20 % vähemmän.
- **v2.91 puukko:** ahjo, 3 rautaa + 1 puu, taso 6. Vahinko kuin rautamiekka (34), kantama vain 1,2 m (miekka 2,7), nopea (0,3 s), kestävyys 5. Paranna tasolle 2–3 kuten muut aseet (+25 % vahinko/taso); taso 2 kaivertaa ja valuttaa pihkaa 10 %, taso 3 20 % nopeammin. Kuvauksessa ohjeet.
- **v2.91 pihkankeräys** (`js/resin.js`): 3 % männyistä ja kuusista (koko ≥ 0,75) on pihkapuita (seedin mukaan), vähintään yksi 80 m sisällä aloituspaikasta. Tuntomerkki vain hillitty kellertävä pihkavaluma rungossa; ei ilmoituksia. E-ohje näkyy vasta aivan rungon vieressä (rungon puolileveys + 0,95 m) ja kun kädessä on puukko, kulho tai naru.
  1) Puukko kädessä E → kaiverrus 10 s (kädet vetävät puukkoa, lastuja), kuvio pelaajan korkeudelle lähimmälle rungon sivulle: kuorittu alue → kalanruotourat ylhäältä alas → keskikouru. Kävely pois (yli 0,35 m ulottumasta), käden vaihto, lyönti tai uinti keskeyttää; jatkuu samasta kohdasta. 2) Tyhjä kulho kädessä + naru toisessa kädessä, E → kulho sidotaan kuvion alle narulla rungon ympäri. 3) Pihkaa kertyy puun koon mukaan 10–50 kpl tunnissa (v2.95; pienin pihkapuu 10, suurin 50; 1 h oikeaa aikaa, vain pelin ollessa käynnissä, pelaajan ei tarvitse olla paikalla; urat kellertävät). 4) E irrottaa kulhon: kulho, naru ja pihkat reppuun (+4 XP/pihka); voi sitoa uudelleen. Puusta saa yhteensä koon mukaisen määrän (10–50), sitten kuvio hiipuu 2 min:ssa ja puu ei enää anna pihkaa. Monta puuta voi valuttaa yhtä aikaa.
  Väärin aloitettaessa selvät ilmoitukset (ei puukkoa, ei narua, kulhossa vettä, väärä puulaji, nuori puu, ei pihkapuu). Kaatunut puu (myrsky tai kirves): kulho, naru ja pihkat putoavat maahan + ilmoitus. Tila tallentuu (`flags.resin`).
- **v2.91 kulho ja vesikulho:** kulho työpenkillä (3 puuta, taso 2), kädessä. Hiiren vasen veden ääressä → nimi vaihtuu Vesikulhoksi. Vesikulho: juo (vatsakipu kuluu 5× nopeammin kunnes ohi) tai jos palat, kaada päälle (tuli sammuu, ei juoda); vesi käytetään kerralla ja kulho on taas tyhjä.
- **v2.91 naru:** työpenkki, 10 nahkaa, taso 2; pidetään toisessa kädessä kulhoa sidottaessa.
- **v2.91 puukkohiidet:** 20 % sammalhiisistä kantaa puukkoa (näkyy kädessä nuijan tilalla): isku +50 %, tahti 15 % nopeampi, ulottuu vain 0,9 m (pitää lähes törmätä pelaajaan); puukko ei putoa.
- **v2.91 saavutus Pihkankerääjä:** 20 pihkaa pihkapuista (+5 kantokyky).
- **v2.90 sade ja lumi:** eivät näy rakennusten sisällä missään tuulessa – suojakartta `COVER` (0,4 m ruudut, 0,2 m varmuusvara) tarkistaa pisaran molemmat päät joka ruudulla; lumi ei enää sada kattojen läpi.
- **v2.89 latausnäytön ääni:** riimujen leimahdusääni 20 % hiljaisempi (`BS_EVK`, boot.js).
- **v2.88 ovet:** puuoven avausääni −30 %, muut oven äänet (narina, kiinni, rauta- ja kivioven avaus) −10 % (`DOOR_V`). Kahvat molemmin puolin aina näkyvissä (kilpi, varret, vetoripa; ennen yksityiskohta-asetuksen takana ja liian tummat).
- **v2.86 ovi:** avatessa avausääni ja saranan narina, sulkiessa narina ja kiinni-ääni sulkemisen lopussa. v2.87 käyttäjän äänet: narina on 0,85 s pätkä raakatiedoston keskeltä (ei alkuosaa, `MID_EV`) ja häipyy 0,25 s:ssa oven pysähtyessä (kääntyminen 0,6 s); avaus- ja kiinni-ääni alkavat suoraan kuuluvasta iskusta (`ATTACK_EV`, `attack_start`: 5 ms ikkunat ylipäästön jälkeen, 8 dB voimakkaimmasta). Kaksi narinaversiota arvotaan.
- **v2.87 alastulo:** käyttäjän uusi alastuloääni (0,23 s).
- **v2.86 viimeinen pomo:** Kalmanvartijan terveys alle puolet → oma kappale toistuu kuolemaan asti; kuollessa voittokappale soi kerran loppuun (paikkamerkit).
- **v2.86 valikko:** taustakuvissa hiljaiset äänet (leirin nuotio ja sirkat, ahjon alasin iskun tahdissa, kaukainen myrsky); Äänet › "Päävalikon taustakuvien äänet" mykistää.
- **v2.85 kilpi:** torjunnan pito kuluttaa kestävyyttä 1/s (ei palaudu pidon aikana). Kun kestävyys loppuu, kilpi laskeutuu ja tulee ilmoitus; uudelleen nostettavissa, kun kestävyyttä on 20.
- **v2.84 tulen ääni:** nuotiot, grillinuotiot, käynnissä oleva sulatusuuni, soihdut ja luolien liekit rätisevät (palamisääni); enintään kaksi lähintä soi kerralla, nuotio kovimmin. Sammuneen sulatusuunin suu on musta.
- **v2.84 pelottavat eläimet** (hiidenkarhu, hiidenhirvi, kalmasusi): jos et ole nukkunut sängyssä kahteen yöhön, yksi tulee varmasti seuraavana yönä; muuten 10 % todennäköisyys yössä.
- **v2.83 kodin lämpö:** toimii myös seinän vieressä ja pienessä 1×1-mökissä; yksittäinen tarkistus ei enää hiivuta; Lämmin koti estää kylmettymisen ja kuivattaa kuten nuotio; lämmönlähde lasketaan, kun sen ja pelaajan välissä ei ole seinää.
- **v2.83 valikko:** päävalikossa ja tauolla pelin äänet häipyvät ja palaavat jatkettaessa (silmukat jatkuvat samasta kohdasta).
- **v2.83 kiviversiot:** Kivimuuri (paaluaidan kiviversio) ja Kivinen soihtupylväs (seisovan soihdun kiviversio) Kivi-välilehdellä. Kiviarkussa 18 ja kivitynnyrissä 14 paikkaa (puuversioissa 16 ja 12); laajennuksia 2 × +8 → enintään 34 / 30.
- **v2.82 seinäsoihtu:** kohdistuu G:n tilan mukaan – ruudukko: seinäosan keskelle soihtukorkeudelle, puoli: neljännekset, 1 m: metrin välein, 3D: 0,25 m, reuna: seinäosan reunaan, vapaa: mihin tähtäät.
- **v2.82:** uusi kertavinkki: jos rakentaminen tuntuu hankalalta, paina G (esim. G: vapaa, jatko). Vinkit näytetään pelaajalle vain kerran kaikkien maailmojen yli; opastus ja vinkit vain maailmoissa, joissa opastus on valittu (oletuksena vain ensimmäinen maailma, jos opastusta ei ole käyty).
- **v2.81:** sääänet (sade, myrsky, tuuli, lumi, sumu, ukkonen, salama) 60 % hiljempaa, jotta muut äänet kuuluvat.
- **v2.80:** sydämen syke on yksi jatkuva silmukka (ei ala alusta), voimakkuus ja tahti muuttuvat pehmeästi, loppuu 3 s jälkeen 2,5 s häivytyksellä; tiedosto kokonaisena.
- **v2.79:** susien ulvonta kuuluu yhtä kauas kuin muiden eläinten ääntely (36 m); kaukaista yöulvontaa ilman sutta ei enää ole. Sää- ja tunnelmaäänet 20 % hiljempaa.
- **v2.76:** hengästys ei ala alusta: kun kestävyys palautuu, sama ääni hiljenee vähitellen (0 % täysi → 30 % hiljaa) ja voimistuu taas, jos kestävyys loppuu; loppuu vasta, kun kestävyys on ollut yli 30 % 4 s (häivytys 2,5 s, sen jälkeen vähintään 1 s tauko ennen uutta). Tiedosto toistuu kokonaisena (ei leikkausta).
- **v2.75:** liukusäätimen napsu vielä 20 % hiljempaa ja tasaisempi sävel; esiasetussäätimessä napsu kuuluu vain, kun taso vaihtuu.
- **v2.73:** liukusäätimen napsu 40 % hiljempaa, askeleet 30 % hiljempaa, hengästys 20 % hiljempaa; äänimerkki häipyy 2 s:ssa ja napautus aloittaa intron heti.
- **v2.72:** nopeat toiminto- ja käyttöliittymä-äänet alkavat heti (3 ms, ennen 20 ms); hengästys on käyttäjän uusi ääni saumattomana silmukkana.
- **v2.67 silmukat ja tunnelma:** jokainen silmukka pitää yhden arvotun version; sää ristihäivyttää 2,5 s; siirtyessä maailman ja ulottuvuuden
  välillä vanhat loppuvat 0,3 s ja uudet alkavat 1 s kuluttua; tauolla kaikki hiljenevät 1 s. Myrskyssä myrsky + ukkosen taustasilmukka, salaman
  jälkeen 0–3 s salama-ääni. Veden alla oma silmukka (0,5 s) ja kaikki pelin äänet vaimeina (ei musiikki eikä valikot).
  Luonto (linnunlaulu päivällä, heinäsirkat yöllä, puiden humina tuulella) ja biomien sivuäänet (korpi, koivulehto, aarnimetsä, upposuo,
  kalmanummi, rantaniitty, päivä/yö) soivat satunnaisina 30 s – 2 min jaksoina hiljaa taustalla.
- **v2.67 pelaaja:** hengästys silmukkana kestävyyden ollessa 0 → yli 30 %, ja ylikuormassa liikkuessa; ylikuorma kuluttaa kestävyyttä 5/s.
  Putoamisvahingossa tömähdys, yli 25 % HP:sta myös nilkka-ääni; pää veden alle = sukellus, pintaan = pinnalle (yli 2 s → haukkoo henkeä).
  Kaatuvan puun narina ja tömähdys kuuluvat puolet lyhyemmälle. Ulottuvuuksissa tavallisen olennon idle vain alle 15 m, yksi 40 s välein.
- **v2.67 ilmoitusääni:** pitkät ja erityiset viestit tai hiljaisuus; ei päällekkäin pelaajan toimintoäänten kanssa.
  Asetuksissa oma säädin Napit (hover ja klikkaus), perustaso 20 % hiljempi.
- **v2.61 sää ja tunnelma** (`sounds/saa_ja_tunnelma/`, käyttäjän äänet): maailmassa sään silmukat (sade, tihku, myrsky, tuuli, lumisade vuorilla,
  sumu) voimistuvat ja hiipuvat sään mukana (ristihäivytys 2,5 s), sisällä vaimeampina, veden alla hiljaa; ukkonen jyrähtää salaman jälkeen.
  Ulottuvuuksissa ja Hautakummussa oma tunnelmasilmukka ja 10–40 s välein satunnainen tunnelmaääni (puuttuessa yhteinen). Taso Taustaäänet.
- **v2.60 päällekkäisyysraja (olennot, ei pelaaja):** lajeissa idle, chase, aggro (hyökkäys) ja echo sama äänitiedosto soi enintään 3 päällekkäin;
  kun toinen päällekkäinen kopio alkaa, tiedosto on 1 s tauolla; jos sama tiedosto on alkanut 3 kertaa 3 s sisällä, tauko on 8 s; sama tiedosto
  ei ala uudelleen alle 0,15 s päästä. Estetyn tilalle arvotaan toinen versio, ja ääni jää pois vasta, kun kaikki versiot ovat estettyjä (ei siirretä
  myöhemmäksi). Lisäksi sama olentolaji + äänilaji enintään 3 kerralla (esim. kalmojen hyökkäysäänet Hautakummussa). Osuma- ja kuolemaäänet
  eivät kuulu rajaan. DEV-suorituskykymittari näyttää pois jääneet äänet.
- **Osumaäänet (tila v2.49):** olennon isku pelaajaan soittaa kategoriansa äänen (isku, purema, raapaisu, murskaus ✓; sarvet → v2.54 iskuääni,
  kunnes omat äänet lisätään). Pomojen maaisku ja nova eivät soita osumaääntä.
- **v2.14 kuuluvuus:** kutsuäänet kuuluvat noin 150 m, muut 64 m, rauhallinen ääntely 36 m. Kaukana suora ääni hiljenee 30 %, tummuu
  (puolimatkassa alle 1,5 kHz), kaikuu (jopa ~1,9 × suora) ja huojuu hieman. Sudet ulvovat päivällä 3× harvemmin, yöllä 20 % harvemmin; yön
  kaukainen ulvonta 100–145 m.
- **v2.12 kuuluvuus:** kutsuäänet (📢 suden ulvonta, hirven mylvintä, metson soidin, karhun karjaisu) kuuluvat noin 220 m päähän, muut äänet noin
  80 m (rauhallinen ääntely alle 45 m). Kaukana ääni hiljenee, tummuu (alipäästö 15 kHz → 650 Hz) ja kaikuu enemmän. Yöllä ulkona kuuluu
  45–110 s välein (60 %) kaukaista suden ulvontaa 150–230 m päästä. Pitkiä kutsuääniä ei katkaista kesken (enintään 10 s, loppu luonnolliseen taukoon).
- **Toimintoäänet (v2.16):** olennot jaetaan 12 ryhmään (kaksijalkaiset, luurangot, nelijalkaiset, raskaat, kevyet nelijalkaiset, kevyet
  kaksijalkaiset, kivivartija, jokaisella pomolla oma, yhteiset). Askeleet alustan mukaan (ruoho, kivi, hiekka, lumi, suo, puu, jää, pusikko,
  kahlaus, uinti; Aarnimetsässä välillä oksa rasahtaa), lähimmät 6 alle 20 m (isot 40 m; v2.24: 16 / 32 m); pomon askel lähellä tärisyttää. Kaatuminen, törmäys
  kovassa vauhdissa, isku ja osuma, palaminen (rätinä), lentoonlähtö (metso), nousu syntyessä, luiden kalina, nuuhkiminen, loiskahdus,
  ravistus vedestä noustessa (myös animaatio), kahina juostessa metsässä. Eläimet syövät rauhassa 20–50 s välein (pää alhaalla, 3–6 s).
  Puuttuva ääni = hiljaisuus. Tila: `sounds/olennot_toiminnot/AANILISTA_TOIMINNOT.md`.
- **v2.33:** pieni hiiren liike napsautuksen aikana ei enää tyhjennä valintaa (raahaus takaisin omaan ruutuun = valinta).
- **v2.32:** valitse pino klikkaamalla ja klikkaa kohderuutua oikealla → puolet siirtyy (Shift pohjassa → slider); toimii nyt myös pelin
  omalla osoittimella (hiiri lukittuna), samoin arkussa.
- **v2.31 poimintaääni:** hieman kimeämpi, sävel vaihtelee ±20 % ja tumma suodin (alipäästö 2,4 kHz) pehmentää sitä.
- **v2.30:** Shift voi olla pohjassa jo ennen valintaa tai raahausta – ratkaisevaa on Shift oikean napin vapautuksen/klikkauksen hetkellä.
  Sliderin napit eivät sulje reppua. Poimintaääni lyhyempi, hiljaisempi ja sävel vaihtelee enemmän.
- **v2.29 repun siirtoslider:** raahaa pinoa oikealla napilla ja vapauta Shift pohjassa kohderuudussa (tai valitse pino ja Shift + oikea klikkaus
  kohteeseen) → slider 0 … pinon koko. Siirrä-nappi tai Enter siirtää valitun määrän, numerot 1–9 siirtävät heti, napsautus ruudun ohi peruu ja puolittaa.
  Toimii repussa ja arkussa. Esineen nosto/lasku ja kasan puolitus saavat omat äänet (`siirto`, `puolitus`). Puun kaatumisnarina loppuu, kun puu osuu maahan.
- **v2.28 pelaajan äänet osa 2:** jousi, lyönnit, osumat (myös puuhun ja kiveen), poiminta, syöminen, juominen ja arkun avaus soivat omilla äänillä.
  Kaatuvan puun tömähdys kuuluu, kun puu osuu maahan (myös karhun kaatamat). Reppu soittaa saman äänen auetessa ja sulkeutuessa; oma arkku
  (ja tynnyri) oman sulkemisäänen (`arkku_kiinni`, kun käyttäjä tuo sen).
- **v2.27 Aarnimetsän askel ja oksat:** pusikkoaskel lyhyempi (0,28 s), voimakkuus ±10 % ja sävel ±9 % joka askeleella. Kun astut maassa olevan
  oksan päälle, kuuluu oksan rasahdus normaalisti; Aarnimetsässä oksa rasahtaa välillä tosi hiljaa. 2 s tauko (myös olennoilla).
- **v2.26 pensaat ja askeleet:** pelaaja kävelee pensaan läpi → heti pusikkoaskel ja puska-ääni (täysi voimakkuus), enintään 2 s välein;
  Aarnimetsässä lisäksi satunnaisesti oksa tai puska (14 % askelista, 2 s tauko). Olennot pensaan läpi → kahina (2 s välein). Pelaajan askeleet
  20 % hiljempaa, ja kaikkien pelaajan äänten voimakkuus vaihtelee ±5 % joka kerta.
- **v2.25 sudet:** suuttumis- ja jahtiääni 30 % hiljempaa ja kantama 20 % lyhyempi; ulvonta kuuluu 15 % lyhyemmälle (~128 m, yöulvonta 85–123 m).
- **v2.25 karhun syöksyisku:** karhu ja hiidenkarhu kyyristyvät, ponnistavat takajaloilla ja loikkaavat 3–6 m:n päästä lyöden toisella käpälällä
- **v3.84:** loikka keskeytyy siististi, jos tönäisy, auringossa syttyminen tai kuolema katkaisee sen (asento ei jää ilmaan; kuollut olento kaatuu maahan). Olentojen korkeus seuraa maata alamäessä tarkasti (enintään 0,25 m yläpuolelle, ennen jopa 0,76 m) eikä painu ylämäessä maan sisään yli 0,12 m.
  (vahinko ×1,15, tönäisy); enintään 4 s välein. Puita kaatava karhu ei tömähdä kaatamiinsa puihin.
- **v2.25 pelaajan äänet kolmessa osassa:** `sounds/pelaaja_1_liike/` (askeleet, alastulo, vesi), `sounds/pelaaja_2_toiminnot/` (lyönnit, osumat,
  jousi, rakentaminen, käyttö, valikot), `sounds/pelaaja_3_aanet/` (kipu, kuolema, sydämen syke, hengästys, hytinä, vatsa, ähky, pahoinvointi,
  kylläinen, lämmin, levännyt). Yksi numeroton paikkamerkki per ääni, lisäversiot `_1`, `_2` … Listat: `AANILISTA_OSA<n>.csv` ja
  `sounds/AANILISTA_PELAAJA.xlsx`. Puuttuva ääni = hiljaisuus.
- **v2.24 äänitasot:** olentojen äänet (ääntely, kipu, kuolema, suuttuminen, jahti, kaiku) 20 % hiljempaa. Toimintoäänet kuuluvat 20 % lyhyemmälle
  (askeleet 16 m, isot 32 m, palaminen 36 m, syöminen/juominen 24 m, loiskahdus 32 m; 3D-viite ×0,8, maxDistance 96 m) ja vaimenevat jyrkemmin
  (rolloff askel 1,8, muut 1,45; suora ääni −50 % kantaman reunalla 51 m). Askeleet kävellessä 20 % harvemmin (`TG_STRIDE` ×1,2), juostessa
  10 % harvemmin kuin ennen (×1,375).
- **v2.24 juominen:** rauhalliset eläimet (makeAnimal-mallit, ei vaanivat hirviöt eikä emoa seuraavat porsaat) lähtevät 70–160 s välein (50 %)
  juomaan, jos alle 28 m päässä on vettä: kävelevät rannalle kaulan ulottuman päähän, kääntyvät veteen päin, laskevat kuonon veden pintaan ja
  juovat 4–8 s (latkivat). Pelaaja alle 10 m (ellei kyykyssä), osuma, pelko tai jumiin jääminen keskeyttää. Ääni `juominen` (nelijalkaiset, silmukka).
- **v2.24 pää alas:** eläimen kaula kääntyy rinnan kohdalta eteen-alas ja venyy pitkäjalkaisilla (peura, poro, hirvi) niin, että kuono ylettyy
  maahan syödessä, tonkiessa ja veden pintaan juodessa; pää osoittaa alas. Laskeutuu ja nousee pehmeästi (~0,5 s).
- **v2.24 pelaajan toimintoäänet** (v2.25 alkaen osat 1 ja 2, ks. yllä): askel jalan osuessa maahan (kävellen ~2,6/s, juosten ~3,3/s,
  kyykyssä hiljaa) alustan mukaan (ruoho, kivi, hiekka, lumi, suo, puu, jää, pusikko; rakennuksissa puu/kivi), hypyn alastulo, kahlaus, uintiveto,
  loiskahdus veteen mennessä (kova pudotus kovempi), pelaajan iskun osuma (nuija = murskaus, muut = isku) ja pelaajan nuolen osuma. Aloitusäänet
  kopioitu olentojen kansiosta. Asetukset › Äänet ja musiikki › Pelaaja (v2.53: 100 % = entinen 80 %).
- **Toimintosilmukat (v2.23):** syöminen, tonkiminen ja nuuhkiminen soivat koko toiminnon ajan ja hiljenevät pehmeästi, kun eläin lopettaa.
  Askeleet: kohinanpoisto, yksi askel per ääni, voimakkuus vaihtelee hieman askeleittain. Kivivartijalla omat äänet.
- **Osumat ja törmäykset (v2.22):** osumaäänet 6 kategoriassa (raapaisu, purema, murskaus, sarvet, isku, nuoli) – soivat kun olento osuu
  pelaajaan, nuoli tai heittokivi osuu pelaajaan, tai pelaajan nuoli osuu olentoon. Törmäys (kevyt / raskas) kun olento juoksee esteeseen.
- **Ei generoituja ääniä (v2.22):** peli soittaa vain omia äänitiedostoja; koodilla tehdyt äänet on poistettu (puuttuva ääni = hiljaisuus).
- **Toimintoäänten kerrostus (v2.21):** raskaat ja kevyet nelijalkaiset käyttävät nelijalkaisten ääniä; metso, luurangot, kivivartija ja pomot
  kaksijalkaisten ääniä (sävel ja voimakkuus koon mukaan). Ryhmän oma samanniminen ääni soi päälle. Joka askeleella soi lisäksi tömistys
  (raskaat, kivivartija, pomot) tai luiden kalina (luurangot); ei uidessa. Oksan rasahdus Aarnimetsässä soi hiljaa, enintään 2 s välein.
- **Palavan olennon äänet (v2.17):** liekeissä olennon ääntely on tauolla; kipuääni kuuluu 1,7–2,1 s välein, kunnes palo sammuu tai olento kuolee.
- **Vesi sammuttaa (v2.17):** palava pelaaja tai olento sammuu heti vedessä (yli 0,3 m syvyys) eikä syty siellä; soihtu sammuu vedessä; tulinuoli
  sammuu heti veteen osuessaan.
- **Sade ja nuotio (v2.17):** kova sade tai myrsky sammuttaa taivasalla olevan nuotion noin 4 s:ssa (savuaa ensin); katon alla nuotio palaa.
  Polttoaine säilyy; sytytä uudelleen E:llä (ei onnistu, jos sade sammuttaisi heti) tai lisäämällä puuta. Sammunut nuotio ei valaise, lämmitä eikä kypsennä.
- **Tulen jäähyt (v2.17):** sama tuli sytyttää pelaajan enintään 1 s välein; syttymisääni enintään 2,5 s ja ilmoitus 12 s välein;
  sammumisen höyrypöllähdys enintään 2,5 s välein (pelaaja ja olennot).
- **Pomojen toimintoäänet (v2.17):** yhteinen `pomot/`-kansio, josta kaikki pomot lainaavat (sävel pomon mukaan); pomon oma samanniminen ääni
  voittaa. Ryntäyksessä lataus- ja syöksyääni. Raskaat nelijalkaiset (karhu, hiidenkarhu, hiidenhirvi) ovat oma ryhmänsä.
- Olennoilla voi olla omat äänet (`sounds/olennot_aanet/valmiit/<id>_<idle|hurt|death|aggro|chase>_<n>.mp3`, n = 1, 2, 3 … rajattomasti (v2.11), arpoo kaikista olemassa olevista versioista): rauhallinen
  ääntely 6–15 s välein alle 25 m päässä, suuttumisääni (vihamieliset ja pomot vain kerran, neutraalit kerran per suuttuminen – v2.10: sama olento enintään 15 s, sama laji 6 s välein, ei karjaisua tiedostoäänen päälle), jahtiääni 4–9 s
  välein jahdin aikana (vihamieliset ja pomot), osumaääni (enintään 0,4 s välein), kuolinääni. 3D-ääni (suunta ja etäisyys), sävel ±6 %.
- Jos olennolla ei ole omaa ääntä, käytetään väliaikaista varaääntä toiselta olennolta muutetulla sävelellä (ketju `VARAANI`), muuten
  tehtyä ääntä tai hiljaisuutta. Tila: `sounds/olennot_aanet/AANILISTA.md`.
- Asetukset › Ohjaus ja ääni › Olentojen äänet (voimakkuus, oletus 80 %).
- Varaääniketjun pääääni on Aarnihirviö (💎): Jäätär (sävel ×1,2) ja Kalmaherra (×0,85) lainaavat siltä, kunnes saavat omat. Kuolemaääniä on
  1 paikka ulottuvuuksien hirviöillä (rboss) ja 2 muilla.
- Toisto: tärkeys kuolema > osuma > suuttuminen > jahti > rauhallinen; olennolla soi yksi ääni kerrallaan (tärkeämpi katkaisee); enintään 10
  ääntä kerrallaan (heikoin syrjäytyy); rauhallisia/jahtiääniä samaa lajia enintään 3 ja 0,3 s väli; sama versio ei heti uudestaan.
- Pomon herätys (kaikki pomot, 8 s): nukkuva ulottuvuuspomo odottaa näkymättömänä maan alla ja herää vasta kun pelaaja astuu pomohuoneeseen
  (v1.91: huoneen ääriviiva = 48 sädettä seinään, tai varaetäisyys = keskimääräinen matka keskeltä seinään). Lattia halkeaa hehkuen, pomo nousee pää alhaalla ja kädet sivuilla, nostaa päänsä ja huomaa pelaajan (5,9 s: silmät
  leimahtavat, suuttumisääni), suoristuu ja lyö paineaallon. Haavoittumaton koko ajan, terveyspalkki näkyy heti.
- Pomon kuolema (kaikki pomot, ~12 s + maatuminen ~10 s): kalpenee heti noustessaan, kolme todellista valoa pinoutuu ja huone kirkastuu pehmeästi,
  kädet levälleen, kuolinääni kaiulla ja ruumis repeää (vartalo keskellä, osat irti omiin suuntiinsa valosäikein), valo katoaa, osat putoavat
  yksitellen. Saalis leijuu ilmassa ja putoaa nätisti 12,6 s. Osat maatuvat multakummuiksi, joille nousee hehkuvia sieniä (tulikuolemassa tuhkaa).
- Pomon ryntäys: kyyristyy ja silmät kirkastuvat 0,6 s, sitten etukenossa polvet koukussa.
- Pomojen mallit (v1.93, js/bossmodels.js): korkealaatuiset, pyöristetyt ja yksityiskohtaiset (sarvet, kristallit, viitat, ketjut, miekka, sienet).
  Ultra-tasolla silmissä liekit ja pomon ympärillä leijuvat sen teeman palat (riimukivet, jääkristallit, aavekallot ja sieluliekki, lehdet ja
  tulikärpäset); ne irtoavat ja putoavat kuollessa muiden osien mukana.
- Pomopalkki (v1.94): teeman mukainen (kivi/jää/kalma/aarni: väri, riimut, koriste palkin alla), vaihemerkit, viivepalkki, virtaava kuvio.
  Vaiheen vaihtuessa tärähdys, välähdys ja iso teksti (VAIHE II / III / VIIMEINEN RAIVO), halkeamat ja syke voimistuvat; ruudun reunojen
  vinjetti teeman värissä, sydämenlyönti alle 25 %:ssa; kuollessa "KUKISTETTU". Näkyy lähimmästä herännestä pomosta alle 70 m päässä.
- Rauha (v1.94): kun kaikki neljä pomoa on kaatunut, voittoruutu "Hiidenmaa on rauhallinen" (13 s kuoleman jälkeen). Kun ruutu suljetaan,
  2 s kuluttua ilmoitus, ja jokainen tyhjennetty maailman arkku (rauniot, arkkukivet, kiviröykkiöt, säkit, hautakirstut) täyttyy 8 satunnaisella
  esineellä. Kerran per maailma.
- Pomon saaliilla on majakkasäde: hehkuva valopylväs ja maarengas pomon värissä, kunnes esine poimitaan.
- Palava pomo (boss/rboss): hurt-ääni silmukkana 1,4–2,2 s välein, sävel ×0,78 ja voimakkuus ×0,55, tärkeys 1,5 (jahti katkaisee). Muut olennot eivät ähki palaessaan.
- Kalmanvartijan kaikuääni (v1.95, `vartija_echo_1/2`): maan alta Kalmankehän lähellä (< 80 m) 24–48 s välein, kunnes vartija on kukistettu kerran; ei kun se on hereillä.
  Kalmanvartija lainaa Aarnihirviön äänet sävelellä ×0,7, kunnes saa omat. Kivivartija ei lainaa pomoääniä (varaääni kalmo ×0,75).
- Kaikuääni (echo, ulottuvuuspomot, 1–2 versiota): nukkuva pomo kuuluu 24–48 s välein vain omassa ulottuvuudessaan (≤38 m päästä, tumma, kaiulla) kunnes pelaaja kohtaa sen. Aarnihirviön kaikuäänet ovat kaikkien varaääni.
- Kaiku: luolaston ja ulottuvuuksien olennoille (lähetys 0,45 / boss 0,6 / rboss 0,75), yksi yhteinen ConvolverNode (1,2 s), kytkeytyy vain tarvittaessa.
- Työkalu tulostaa erän lopuksi HUOM-varoitukset (tuplatiedosto, vahvistus yli ±12 dB, liian lyhyt, ylimääräinen paikka).
- Työkalun trimmaus/voimakkuus: pituuden rajat (idle 3 s … death 3,5 s, pomot enemmän) ja tavoite-LUFS lajeittain (idle −22 … death/aggro −16, pomo +1,5 dB).

## v3.06 – viljely, sulatusuuni, onkiminen ja muut
- **Kantokyky:** 60 alussa → enintään 200 (reppu 2 × 15, saavutukset 50, tasot 60). **Toimintojen ilmoitukset** -asetus (oletus päällä).
- **Rakennusvalikon tietoikkuna:** 1 s hover, I lukitsee auki.
- **Uusiutuminen:** puut ja kivet nukkuessa 20 % (kivet aikaisintaan 5 vrk), poimittavat ≥ 10 min + yli 60 m + 20 %/min. Rakennusten suoja 15 m / työpenkki 26 m.
- **Viljely:** siemenet (käpy, koivun siemen, aarnipuun siemen, pihkakävyt) 5 % kaadosta, pihkapuu 70 %. Istutus: siemen toisessa kädessä + kuokka + kyykky + vasen.
  Taimi kasvaa nukkuessa 30 %. Varpu, rihmasto, kauransiemen (työpenkki) maahan tai **pellolle** (E kylvää, E korjaa). Istutettu ei uusiudu.
- **Villikaura** vain kolmella seedin mukaan arvotulla alueella. **Ultra-rikkaruohot** (asetus, Ultra), ruoho taipuu kulkijan tieltä.
- **E-toiminnot:** käsi liikahtaa eteen ja takaisin.
- **Sulatusuuni (E avaa):** jono 5, polttoaine (puu 20 s, hiili 200 s, max 10 min), lämpötila 45 s → sulatuslämpö, jäähtyy 2 min, aineet vain kuumaan uuniin, mittarit + arvio.
- **Veden kerääjä:** kupari 4 + rauta 2, taso 6. Sateella taivasalla 10 %/min, 20 vesikulhollista.
- **Keittopatanuotio** vaatii työpenkin, polttoainetta enintään 10 min. Kalakeitto, lohikeitto (vesi), kalakukko.
- **Teemoitetut valikot:** tausta työpisteen/säilytyksen mukaan.
- **Routaluola:** jäälätäköt käytävissä – pelaaja ja olennot liukuvat.
- **Onkiminen:** vedet nimetty kalalajin mukaan (kartta + rannalla); vavat onki (työpenkki), kuparivapa (ahjo, t5), hiidenvapa (3 sirua, t9); mato 2 % maanmuokkauksesta;
  tärppi 1–5 min, vasen 0,6 s:ssa, iso kala väsytetään; 18 lajia (v3.08; v3.13 suolammet korjattu; järvi: ahven, hauki, lahna, kuha, made, muikku, särki, kiiski, toutain; meri: silakka, turska, lohi,
  siika, kampela, meritaimen; suolampi: ruutana, suonsilmä, suutari), aika ja sää vaikuttavat;
  kalat paistetaan nuotiolla/grillillä, savustimessa savukala, padassa keitot; katiska veteen, kalanaulakko seinään; muut saaliit (saapas, pulloposti, ruostunut avain → uponnut arkku,
  hiidenkiven siru, rauta- ja kupariharkko); Kalastajan kirja (käytä) + tavoitteet.

## v3.07 – tarkennukset
- **Viljelylaatikko** (ent. pelto, puu 4): 1 kylvö, kasvaa nukkuessa 60 %, sato 9 + siemen. **Kohopenkki** (kivi 10 + puu 4, taso 6): 4 kylvöä, 70 %, kustakin 9 + siemen.
  Maahan istutettu varpu/rihmasto/kaura: 2 + siemen. Kuokka + siemen ilman kyykkyä → muistutus.
- **Kaatuva puu:** pelaajalle aarnipuu 90 %, iso puu 60 %, pieni 40–50 % maksimiterveydestä; eläimille vahvuuden mukaan (karhu ~50 % aarnipuusta).
- **Sulatusuuni:** hiili lämmittää 20 % nopeammin; tulisuun hehku muuttuu lämmön mukaan (punainen → keltainen). Savustin hehkuu savustaessa.
- **Polttoainemittari:** "jäljellä / enintään min".
- **Äänet:** päävalikossa häipyvät, pelin paneeleissa −30 % ja hieman vaimeammat. Käsisoihdussa hiljainen rätinä. F-tarkastelun ihastus 10 %.
- **Vinkit:** näkyvät lukuajan (4–9 s) ja katoavat heti, kun neuvoa noudattaa. **Vierityspalkit** pelin teemassa. Tietoikkuna vaihtuu heti.
- **Rikkaruohot (Ultra):** 3 lajia, biomeittain eri korkeus. Hakuissa umpinaiset kärjet, ongessa roikkuva koukku. Keittoon käytetty vesikulho vaihtuu tyhjäksi kädessä.

## v3.08 – kasvu, kastelu, pihka, vihjeet ja korjaukset
- **Istutetut puut kasvavat** 5 lajikohtaista kokovaihetta: taimesta tulee pieni puu (vaihe 1), joka 5. nukuttu yö 60 % → seuraava vaihe, kunnes lopullinen koko (viimeinen tai
  toiseksi viimeinen vaihe). Pihkapuun pihkamäärä kasvaa koon mukana (pihkapuu vasta koosta 0,75). Luonnon puut eivät muutu.
- **Kastelu ja madot:** vesikulho kädessä E taimen, kasvavan istutetun puun tai viljelylohkon kohdalla → seuraava kasvu +5 % (kulho tyhjenee). Kastemato toisessa kädessä E
  (maassa kyykyssä, laatikossa/penkissä ilman) → +5 %. Kumpikin kerran kasvua kohti. 5 kastelua = pysyvästi +5 %, 2 matoa = pysyvästi +5 % (lohkokohtainen; taimen pysyvät
  siirtyvät puulle) kunnes rakenne puretaan. Multa: kasteltu märkä, pysyvä vesi tummempi, madot kurkkivat, molemmat + ruohotupsut reunoilla.
- **Siemenet** putoavat, kun puu kaatuu maahan tukeiksi. Kaikki istutettavat (kävyt, siemenet, varpu, rihmasto, kaura) ja kastemato näkyvät mallina vasemmassa kädessä.
- **Aarnipuun pihka:** 1 % aarnipuista on pihkapuita (pihkaa 3×, kertymä tunnissa 4×, kaadettaessa 3–5 pihkaa). **Pihkan täyttyminen:** joka 5. nukuttu yö jokainen tyhjä
  pihkapuu arpoo 10 % → 30 % täyteen; puu on taas pihkapuu ja kaiverretaan uudelleen (kiinni ollut kulho täyttyy vasta uuden kaiverruksen jälkeen).
- **Kuolema:** äänet häipyvät ja kuva tummuu hitaasti (40 s); hahmo kaatuu varusteineen, käsitavarat lentävät viereen (esineet ovat hautakasassa). Veri tummempaa, ei hohda.
- **Äänet:** liemiruoat (keitot, puurot, padat, risotto, hillo) syödään lusikalla – juomisääni 2–4 kertaa. Päävalikko Käynnissä-tilassa: äänet −70 % ja vaimeat. Metso −40 %.
- **Sää:** sade tulee vinommin tuulen mukana; lumi ilmestyy pehmeästi noustessa 8–13 m.
- **Kartta:** sisävesi ei avaa Meri-aluetta; vesien nimet kaikilla zoomeilla veden päällä; zoom ulos 0,8×; "Sulje: P / M" oikeassa alanurkassa.
- **Onkivapa:** kärki taipuu kalan vetäessä, koukku kärjessä; vavoissa korkkikahva, kela ja renkaat, onki on yksinkertainen.
- **Valikot:** rakennusvalikkoon Säilytys, Ruoanlaitto, Viljely ja kalastus; valmistukseen Nuolet, Pataruoat, Kalastus, Viljely. Haku löytää myös kategoriat ja yleissanat
  (esim. kilpi, kala, keitto, kirves, siemen, valo, ruoka, ase, työkalu, juoma, tuli, säilytys, ovi, katto, puolustus, metalli). Nimiosumat ensin.
- **Tarkat säädöt › Raskaat lisät:** napit Kaikki pois ja Kaikki raskaimmilleen (samalla + automaattisäätö pois; varmistus ensimmäisellä kerralla). Intron varjot eivät välky.
- **Olkahihna:** kun selässä on kilpi, jousi tai työkalu – vasemmalta olalta oikealle lantiolle; puukilpi vaalea, muut tumma, rautakilpi nahka + metallisolki.
- **Ohjeet ja vihjeet (Asetukset › Ohjaus):** 1 ohjetekstit (valikkojen selitykset + kertavinkit), 2 näppäinvihjeet (Sulje/Päävalikko, rakentamisen näppäimet, B-vihje, jousi),
  3 kaikki toimintovihjeet (E-kehotteet). Ylempi porras piilottaa myös alemmat; piilotus kysyy varmistuksen (2 punainen, 3 "Oletko IHAN varma?").
- **Poistu-ruksi** tallentaa pelin aina juuri ennen sulkemista (kuten Tallenna nyt), sulkuruutu vahvistaa tallennuksen.
- **Korjattu:** lapion virhe kaadetun puun vieressä, kirveen hakkuun nykäisy, Windows-tekstin ja logon keskitys, vinkki katoaa valikon avautuessa/sulkeutuessa.

## Hiidenmaa Online – aloitus

- Päävalikossa logon alla lukee **ONLINE**, selaimen välilehdellä "Hiidenmaa Online". Moninpeliominaisuudet tulevat vaiheittain (`docs/MONINPELI.md`). Muuten peli on yksinpelin 1.0 (v4.42).
- (v4.51) Riimurivi 20 % logoa kapeampana keskellä logon alareunassa, ONLINE tiiviimpi, päissä Hiidenmaan koristeviivat (kierrepunos, hannunvaakuna), versio m0.xx tummempaa kultaa.
  Kun selaimen keskimääräinen FPS on 10 s ajalta yli 50 (millä tahansa esiasetuksella), ONLINE tulee valikkoon sulavammin ja kirjainten takana on pehmeästi sykkivät valot.
  Maailman kartta näkyy vain maailmakorteissa omalla rivillä "Kartta: Nimi" (ei enää taukovalikon yläosassa).
- (v4.51) Maailmalistan alla on **Lisäasetukset** sekä yksin- että moninpelissä (DEV-tilassa uuden maailman seed; moninpelissä myös yhteyspalvelin).
  Moninpelissä isännän Tila-nappi on sininen tauolla ja tavallinen käynnissä (yksinpelissä sininen = Käynnissä).

## v4.42 – versio 1.0

- Päävalikossa logon alla lukee nyt **1.0** (ennen BETA 1.0): kultainen, hohtava ja hitaasti kiiltävä, molemmin puolin koristeviivat. Repon etusivulla "EricStudios · versio 1.0".

## v4.41 – mobiilin rakennusosan tietoikkuna

- **Puhelin:** kortin pitkä painallus avaa ensin vain pyörivän 3D-kuvan. Kun ikkunaa vierittää sormella, se avautuu valikon korkuiseksi ja alempana näkyvät tiedot sekä **Lukitse auki** -nappi (lukittu ikkuna ei häivy; napautus sulkee). Vieritys ei enää sulje ikkunaa. Kosketus valikon ulkopuolelle sulkee kuten ennen.
- Tietokoneella ennallaan.

## v4.40 – ensimmäisen ongen ilmoitusääni

- **"Ensimmäinen onkesi!"** -ilmoituksen ääni soi nyt loppuun asti ja häipyy pehmeästi (ennen se katkesi kesken).

## v4.39 – kiviarkku ja arkkujen suunta

- **Kiviarkku** on kivinen (kivipinta, ei rautavanteita eikä hehkuvia riimuja). **Kiviovien** ovilehti on kiveä (karmi oli jo kiveä).
- **Arkut avautuvat oikein:** kansi on saranoitu takareunaan ja aukeaa poispäin pelaajasta. Ulottuvuuksien arkut ja Kalmankammion hautakirstut on käännetty etupuoli avoimeen suuntaan (ei seinää päin), kiviröykkiön arkku kulkuaukkoa kohti.

## v4.38 – hakukenttien kirjoitus

- **Kaikki hakukentät** (rakennusvalikko, repun valmistus, DEV Å): kun kentästä on napsautettu pois ja aletaan kirjoittaa, vanha hakuteksti korvautuu ja uusi haku alkaa tyhjästä. Kentässä ollessa kirjoitus jatkuu normaalisti.

## v4.37 – hakukentän ruksi

- **Haku (rakennusvalikko, repun valmistus):** kentän oikean reunan ruksi tyhjentää haun, ja lista palaa kuin mitään ei olisi haettu (rakennusvalikossa Ehdotukset). Kentän muualle napsautus valitsee tekstin kuten ennen.

## v4.36 – ei hiiren lukitusta puhelimessa

- **Puhelin (mobiilitila):** peli ei pyydä selaimelta hiiren lukitusta, joten ilmoitus "Saat kohdistimen näkyviin painamalla Esc" ei enää näy. Kosketusohjaus ja zoomauksen esto ennallaan. Tietokoneella hiiren lukitus (hiirikatse) toimii kuten ennen.

## v4.35 – varjot juuresta, kirjoitusvirheet

- **Auringon varjot** alkavat esineen juuresta myös matalalla auringolla (ei rakoa pelaajan, pöytien tai tolppien ja niiden varjon välissä). Siirtymä mitoitetaan varjokartan tarkkuuden mukaan kaikilla esiasetuksilla.
- **Tekstit:** "Kaadoit … vihollista", "Sytyit tuleen!", "E repussa", "Uponnut arkku", "Ukonilman onkija", "Hiillos", "ulospäin", "väärin päin".

## v4.34 – kuu, horisontti, majakoiden häivytys, häikäisy varjosta, lopputekstien ohitus

- **Kuu:** pyöreä kiekko, jossa meret, kraatterit ja muutama sädekraatteri. Vaihe näkyy oikeana sirppinä tai puolikkaana (8 päivän kierto; kasvava valaistu oikealta), pimeä puoli haalean maanheijasteen värinen. Päivällä ja hämärässä pimeä puoli on läpinäkyvä ja kuu kalpea; matalalla lämpimämpi ja himmeämpi; selkeänä yönä pehmeä hehku, utuisella säällä hehku laajempi ja kuu himmeämpi. Kaikilla esiasetuksilla.
- **Horisontti:** taivaan ja kaukaisen meren raja liukuu pehmeästi myös auringonlaskua kohti katsoessa (horisonttirengas). Kaikilla esiasetuksilla.
- **Majakat:** pomon saaliin säde häivyttää esiin (≈ 1 s), samoin ulottuvuudesta palatessa. Hautakasan säde häivyttää 42–50 m:n matkalla eikä välähdä esiin.
- **Häikäisy varjosta aurinkoon:** kun on ollut hetken puun tai esteen varjossa ja astuu aurinkoon, välähdys tulee heti. Lyhyt (alle ~1 s) käynti varjossa ei laukaise.
- **Linssiheijastus:** täysi voimakkuus ilman estettä (korjaus). Prismajuovat noin 55 %:na ja sateenkaarirengas noin 30 %:na kirkkaista päivistä.
- **Valopylväät:** +5 % näkyvyys aamun nousu- ja keskipäivän laskujaksoilla (täysi taso ennallaan).
- **Valonlähteen varjon vaihto** (kun siirryt tulelta toiselle): varjo häipyy ja nousee tasaisesti (0,6 s + 0,6 s) ilman kirkasta välähdystä tai nykäisyä.
- **Puhelimet (iPhone, v4.52 myös Android):** jos näkymä ei täytä näyttöä (harmaa palkki alhaalla tai sivulla) yli 1,5 s, ruutuun tulee ohje "Näyttö ei täyttynyt kokonaan – käännä puhelin hetkeksi pystyyn ja takaisin" (myös Safarissa). "Jatka silti" piilottaa sen tältä kerralta.
- **Pystyasento (v4.62, kaikki puhelimet):** puhelin pystyssä → ilmoitus "Peliä pelataan vaakatasossa – käännä puhelin vaakaan" kääntyvän puhelimen kuvan kanssa, peli tauolle. "Jatka silti" piilottaa sen, kunnes puhelin on käännetty vaakaan.
- **Lopputekstien ohitus** (uudet kierrokset): puhelimella "Ohita lopputekstit napauttamalla näyttöä" (napautus mihin tahansa), tietokoneella "… painamalla [Esc]". Merkki on läpinäkyvämpi.

## v4.33 – valopylväät matalalla, pehmeä aurinko, varjojen vaihto, pimeämmät ulottuvuudet
- **Metsän valopylväät** näkyvät nyt myös matalalla auringolla: kun aurinko nousee 17°:sta 24°:seen (noin puoli tuntia), pylväät tulevat näkyviin nopeasti (0 → 12 → 41 → 73 → 96 → 100 %) ja matalan auringon taso on päivästä riippuen 40–100 % täydestä.
- **Musiikkilista:** kappale käynnistyy aina, myös jos sen valitsee juuri kun tauon taukomusiikki vaihtuu (15 s); kuunneltava soi tauossa taustalla ja häipyy, kun palaat peliin. Pysäytys palauttaa tavallisen musiikin.
- **Aurinko** on pehmeäreunainen kiekko (kaikilla grafiikkatasoilla); suoraan kohti katsoessa reuna on hieman terävämpi.
- **Säteet ja linssiheijastus:** puu, hahmo, rakennus tai maasto auringon edessä piilottaa ne heti; pilvi tai usva häivyttää ne pehmeästi (noin 0,4 s). Sumun taakse jäävä maasto ei enää piilota niitä.
- **Häikäisy pimeästä valoon:** auringon ympärille pehmeä ympyrä, joka laajenee lähes heti (0,12 s) ja häipyy noin sekunnissa.
- **Tulien varjot:** kun lähin valonlähde vaihtuu, varjo ei enää hyppää: vanha varjo häipyy ja uusi nousee (0,45 s + 0,45 s), valon määrä pysyy samana. Lähde vaihtuu vasta, kun uusi on selvästi lähempänä. Ei vaikuta suorituskykyyn.
- **Kontrasti:** aurinko 7 % heikompi, varjot hieman vaaleammat (metsä 26 %, avoin 46 %).
- **Ulottuvuudet** paljon pimeämpiä (2. pyynnöstä vielä lisää): valot 36 % teholla ja 60 % kantamalla, taustavalo 22 % ja usva 32 %. Pelaajan soihtu, Hautakumpu ja saari ennallaan.
- **Olentojen terveyspalkki** on aina pään yläpuolella (ennen maasta nouseville kalmoille se saattoi jäädä rinnan korkeudelle).
- **Näppäinohje** (Kaikki toiminnot): uusi Kalastaessa-osio, kalakirjan sivujen kääntö, siirtosliderin nuolet, rakennusvalikon tietoikkunan lukitus I, rullavalinnan klikkaus, istuminen.

## v4.32 – häikäisy ja heijastusten värit
- **Häikäisy:** kun aurinko tulee äkkiä näkyviin kirkkaana päivänä (kääntyessä tai esineen takaa), ruutu kirkastuu auringon ympäriltä hetkeksi ja palautuu noin 1,3 sekunnissa. Voimakkuus vaihtelee. Jos olet jo valoisassa, välähdys on pieni. Kun tulet pimeästä (tiheästä metsästä, Aarnimetsästä, rakennuksesta, teltasta tai luolastosta) valoisaan, välähdys on iso ja laaja (silmä tottuu valoon). Yöllä ja pilvisellä ei välähdä. Näkyy, kun auringonsäteet tai linssiheijastus on päällä.
- **Prismajuovat:** heijastuksen sateenkaarijuovista yksi on yleensä muita voimakkaampi, ja osana päivistä värien jakautuminen näkyy selvästi.
- **Sateenkaarirengas:** noin viidesosana päivistä, kun aurinko on korkealla, heijastuksessa voi näkyä haalea sateenkaaren rengas auringon ympärillä – pehmeä kaari auringon takana ja terävämpi, haaleampi kaari sen edessä keskustan puolella – sekä värihajonnan läiskiä – vain tietystä katselukulmasta, pieni käännös häivyttää sen.
- **Joka päivä erilainen:** renkaan muoto (kaksi kaarta, vain takakaari, vain etukaari tai lähes koko rengas), koko, pehmeys, värien järjestys, mahdollinen kaksoisrengas ja läiskien määrä vaihtelevat päivittäin, samoin käytös: paikallaan, hengittävä (voimakkuus aaltoilee), hitaasti kiertyvä tai katseen mukana kääntyvä. Prismajuovien paikat, pituudet ja määrä vaihtelevat myös päivittäin.
- **Metsän valopylväät** näkyvät noin 70 % päivistä; niistä noin viidesosa on hyvin haaleita.

## v4.31 – linkin esikatselu
- Kun pelin linkki jaetaan (esim. WhatsApp, Discord, Messenger), esikatselussa näkyy Hiidenmaa-banneri (seikkailija metsäisen saaren yllä), otsikko ja lyhyt kuvaus.

## v4.30 – maailman aloitus puhelimella
- Puhelimella uuden maailman aloitus tai tallennetun maailman jatkaminen ei enää pysähdy mustaan "Napauta pelataksesi" -näkymään: maailma latautuu suoraan. Aloitusnappi näkyy vain, kun peli avataan.

## v4.29 – valopylväät aamulla ja illalla pidempään
- Metsän valopylväät alkavat näkyä jo noin klo 6.00 (aurinko 17°) ja häipyvät vasta noin klo 18.00. Uusi puolituntinen on hyvin haalea ja voimistuu käyränä (alussa tuskin näkyvä); klo 6.30–10.30 ja 13.30–17.30 ennallaan.
- Säteet ulottuvat aina maahan asti; maata kohti ne himmenevät, ja matalalla auringolla (lähes vaakasuorat säteet) enemmän – eivät kuitenkaan katoa kokonaan.
- Lopputeksteissä Mobiilitestaus: Lalligaattori.

## v4.28 – kaksisivuiset valopylväät, Kalmankehän valo ja prismaheijastus
- Valopylvään poikkileikkaus on V-kulma puun ääriviivan nurkasta: sivut kulkevat latvuksen särmiä pitkin (kuusen kerrosten alareunat, koivun latvuksen kärjet, männyn tupsut, aarnipuun oksien kärjet), toinen sivu hieman läpikuultavampi.
- Säteet ovat voimakkaimmat korpimetsässä, koivikossa ja Aarnimetsässä; harvalla kankaalla heikommat (30 %) ja rantaniityllä tuskin näkyvät (15 %).
- Kun Kalmanvartija on voitettu ja nummi vihreä (ei harmaata kierrosta), Kalmankehän kivipaasien yläreunoista lähtee valopylväitä kirkkaalla säällä.
- Linssiheijastus (asetus): noin 40 % päivistä heijastuslinjalla näkyy muutama lyhyt kapea soikio, jonka valo hajoaa prisman tapaan vierekkäisiksi sävyiksi punaisesta violettiin – hyvin haaleana.
- Illan hämärtyminen on tasainen: taivaan valon sävy liukuu päivästä yöhön (ennen vaihtui kerralla), ja kuun vaihe muuttuu vähitellen.

## v4.27 – valopylväät puun ääriviivasta
- Jokainen valopylväs lähtee kiinni puun latvuksen ääriviivasta: suora säde, jonka poikkileikkaus (päästä katsottuna) on latvuksen kaareva reuna venytettynä auringon suuntaan – koivun ja männyn pyöreä latvus, kuusen kartiomaiset kerrokset, aarnipuun oksakerrokset. Säde levenee alaspäin ja on pehmeäreunainen; paksuus vaihtelee. Puun keskeltä voi tulla myös haaleita säteitä.
- Lähellä puuta säde on läpikuultavampi, ja kun kävelet säteen kohdalle tai sen lähelle, se häipyy lähes näkymättömäksi.
- Avoimella valoisalla paikalla säteet ovat hyvin huomaamattomia; tiheässä metsässä, Aarnimetsässä tai kun aurinkoa peittää puu tai rakennus, ne näkyvät selvästi.
- Aurinko 24°–68° (täysi 36°–50°); matalalla auringolla säteet häviävät nopeasti.

## v4.26 – valopylväiden ulkoasu
- Säteet ovat noin puolet läpikuultavampia, ja jokainen on erilainen: läpinäkyvyys vaihtelee paljon, paksuus ohuesta leveään ja sävy kellertävästä vaaleaan.
- Säteet lähtevät puiden reunoilta (koivun latvuksen reuna, kuusen havukerrosten alareunat, männyn latvus, aarnipuun oksakerrosten välit).
- Osa säteistä mukailee latvuksen reunaa (alkaa ylempää ja kaartuu reunan yli), osa on pitkiä kaarevia säteitä puun muodon mukaan; loput ovat suoria, kaikki auringon suunnassa.
- Näkyvyys riippuu paljon pelaajan paikasta ja kameran suunnasta: vastavaloon katsoessa kirkkaimmat, ja jokainen säde näkyy parhaiten omasta kulmastaan.

## v4.25 – metsän valopylväät näkyviin
- Kirkkaana aamuna ja iltapäivänä (aurinko 14°–70°, kirkkaimmillaan 42°) valopylväät laskeutuvat **pelaajan ympärillä olevista puista 30 m säteellä** (häipyvät viimeisellä 8 metrillä): heti monta (enintään 40 puuta × 3 sädettä), keskenään erilaisia (pituus, leveys, kirkkaus), kaikki samassa kulmassa auringosta.
- Metsissä (kuusikko, koivikko, kangas, Aarnimetsä) aina, muualla puiden luona osassa alueista; ei merellä, nummella eikä huipuilla. 80 % kirkkaista päivistä, kohtalainen tuuli ei estä.
- **Pimeässä kirkkaampi:** mitä tiheämpi puusto 12 m säteellä (ja Aarnimetsässä), sitä voimakkaampi valo (enintään noin 2×).
- Vain maan tasolla (häviää 14–30 m korkeudessa); DEV-lennossa näkyy aina ja piirtomatka kasvaa lentokorkeuden verran.
- Asetus Tarkat säädöt › Valo › Metsän valopylväät: päällä esiasetuksissa Medium … Ultra (oletus päällä).

## v4.24 – Poistu sulkee oikeasti sovelluksena
- Selain sulkee pelin välilehden itse vain, jos välilehdellä ei ole aiempaa historiaa (Uusi välilehti -sivukin lasketaan). Muuten näkyy sulkuruutu.
- **Asenna sovellukseksi** (sulkuruudun nappi tietokoneella, tai Chromen ⋮-valikko › Asenna sivu sovelluksena): peli aukeaa omaan ikkunaansa, ja Poistu sulkee ikkunan heti tallennuksen jälkeen ilman kyselyä – kuten Ctrl + W.
- Puhelimessa aloitusnäyttöön lisätty peli (Android) toimii samoin; iPhone ei salli sovelluksen sulkemista sivulta.

## v4.23 – Poistu sulkee ikkunan, tallennus suljettaessa
- **Poistu pelistä** (pidä pohjassa 1 s) tallentaa pelin ja sulkee sitten selaimen välilehden/ikkunan, jos selain sallii: peli avattu omaan välilehteen (ei aiempaa selaushistoriaa) tai asennettuna sovelluksena. Selaimen "Poistu sivulta?" -kyselyä ei tule, kun tallennus onnistui.
- Jos selain ei salli sulkemista, näkyy sulkuruutu: tallennuksen vahvistus, alustan ohje (Ctrl/⌘ + W, välilehtivalikko tai sovelluksen pyyhkäisy pois) ja selitys; koko näyttö ja hiiren lukitus vapautetaan.
- **Peli tallentuu myös**, kun välilehti, selain tai sovellus suljetaan muuten tai peli jää taustalle (enintään 5 s välein). Ei uudelleenlatauksessa, kuolleena eikä poistettuun maailmaan.

## v4.22 – rullaklikkaus, palaminen palkissa, mobiilin esikatselu, valopylväät
- **Hiiren rulla vaihtaa pikapaikkaa** -asetuksella vasen klikkaus käyttää valitun pikapaikan esineen: ruoka syödään, juoma juodaan, nuolet valitaan, panssari puetaan tai riisutaan. Aseella, työkalulla ja tyhjällä paikalla klikkaus lyö kuten ennen. Rulla ottaa käteen vain käsiesineet (ei enää panssaria ohi rullatessa).
- Auringossa palavan olennon terveyspalkki hupenee nyt tasaisesti nollaan noin 5 sekunnissa (ennen palkki pysyi täynnä ja olento kuoli yhtäkkiä).
- Puhelimella: pidä sormea rakennusvalikon kortilla, niin osan 3D-esikatselu ja tiedot avautuvat kortin viereen. Irrotus ei valitse osaa, ja ikkuna häipyy hetken päästä. Lyhyt napautus valitsee osan kuten ennen. Valikossa on tästä lyhyt ohje (vain puhelimella).
- Metsän valopylväät näkyvät aamupäivällä noin klo 7–10 ja iltapäivällä noin klo 14–17 (kirkkaimmillaan noin klo 8 ja 16), eivät keskipäivällä. Ne syntyvät noin puolena päivistä kirkkaalla säällä, tavallisesti tiheisiin metsiin mutta joskus muuallekin, missä on puita. Säteet näkyvät vain maan tasolta, eikä niitä piirretä, kun selkä on niitä kohti. Kauempana olevat häivytetään esiin, kun ne tulevat näkyviin.
- Niityn ja koivikon maa ja heinä ovat tummemman (noin 13 %) ja puhtaamman vihreitä (vähemmän kellertäviä): kartan vaaleimmat vihreät alueet eivät enää näytä niin kirkkailta.
- Lopputekstien kaikki tekstit ovat 10 % suurempia.
- Repun ja muiden valikkojen osoitin liikkuu sulavammin raskaalla koneella. Valikkojen tekstit ja olentojen palkit päivittyvät vain muuttuessaan, mikä vähentää kuormaa.

## v4.21 – valopylväät tiheimpiin metsiin
- Metsän valopylväät syntyvät nyt kohtiin, joissa puita kasvaa luonnostaan tiheimmin: koivulehdoissa, korpimetsissä, jäkäläkankaiden männiköissä ja Aarnimetsässä. Kartalla on noin 9–21 tällaista kohtaa.
- Myös männyt ja aarnipuut valaistuvat: männyissä valo tulee latvuksen reunoilta, aarnipuissa oksakerrosten väleistä leveämpinä säteinä.
- Aarnimetsässä säteet ovat hyvin läpikuultavia, ja ne häipyvät sumuun samoin kuin muukin metsä.

## v4.20 – metsän valopylväät
- Harvinainen tunnelma koivulehdoissa: kirkkaana ja tyynenä päivänä, kun aurinko on noin 25–65 asteen korkeudella (kirkkaimmillaan 45 asteessa), puiden latvojen reunoilta ja oksien väleistä laskeutuu läpikuultavia kellertäviä valopylväitä vinosti auringon suunnasta maahan.
- Valoa on vain yhdessä kohdassa kerrallaan, noin kymmenessä puussa: voimakkaimmin lehdon keskellä, ja se hiipuu reunoille. Jokaisella kartalla on muutama tällainen lehto, ja ilmiö näkyy vain osana päivistä.
- Säteet kirkastuvat ja levenevät, kun katsot vastavaloon. Läheltä ja kaukaa katsottuna ne häipyvät.
- Asetus: Tarkat säädöt › Valo › Metsän valopylväät. Oletuksena päällä High-, High+- ja Ultra-esiasetuksilla. Kevyt: yksi piirto.

## v4.19 – hiljaisuus veden alla, valaat
- Kun kamera menee veden alle, musiikki häipyy pois eikä veden alla ala uutta kappaletta. Tunnelmaäänet, valaat ja ääniefektit kuuluvat edelleen.
- Kun nouset pintaan (noin sekunnin kuluttua), sama kappale jatkuu häivyttäen siitä kohdasta, johon se jäi. Jos musiikissa oli tauko, tauko jatkuu.
- Taukovalikon musiikki soi myös veden alla. Pomo- ja tapahtumamusiikki alkaa vasta pinnalla.
- Syvällä meressä valas laulaa nyt useammin: ensimmäinen 3–10 sekunnin päästä sukelluksesta, sitten noin 18–45 sekunnin välein.

## v4.18 – tömistyksen väistö, sujuvammat ulottuvuudet, pimenevä pomotaistelu
- Jos olet ilmassa (hyppäät), kun pomo tömistää tai iskee maahan (myös ulottuvuuspomojen nova), saat vain puolet vahingosta. Sääntö on sama kaikilla alustoilla.
- Ulottuvuudet ja pomotaistelut pyörivät kevyemmin: sumun taakse jäävät olennot, taivaan pilvet ja Hautakummun sisätilat eivät enää piirry turhaan ulottuvuudessa, eikä sammunut aurinko laske varjoja. Näkymä ei muutu.
- Pomotaistelun alkaessa ympäristö pimenee hitaasti, reunat hämärtyvät ja soihdut lepattavat levottomasti. Pomon hehku ja tulet erottuvat pimeästä. Jokainen uusi vaihe tuo hetkellisen pimeysaallon, ja pimeys syvenee vaihe vaiheelta. Kun pomo kaatuu tai kuolet, valo palaa muutamassa sekunnissa. Palkit ja muu käyttöliittymä eivät tummu.
- Tallennuksen lataus Hautakummun tai ulottuvuuden kohdalta ei enää aseta hahmoa kiven sisään.

## v4.17 – pomotaistelun musiikki, usva ja tömistys
- Ulottuvuuspomojen taistelumusiikki alkaa jo pomon noustessa, 3 sekuntia ennen kuin se on noussut kokonaan (nousu kestää 8 s).
- Musiikkilistalta kuunneltu kappale loppuu häivyttäen, kun palaat peliin tai latausruutu aukeaa. Sen jälkeen pelin oma musiikki jatkuu.
- Pomotaistelun alueella (ulottuvuuden pomohuone, Kalmankehä ja hereillä olevan vartijan lähellä) usvaa on 20 % vähemmän kaikilla esiasetuksilla ja muilla kuin Ultralla 30 % vähemmän. Myös ulottuvuuksien usvapilvet ohenevat.
- Pomojen maahaniskujen (tömistys ja ulottuvuuspomojen nova) vahinkosäde on 20 % pienempi: tömistys 5,6 m, nova 8,8 m. Iskun kohdalle piirtyy selkeä alue (täytetty kiekko ja reunarengas), joka on täsmälleen vahingon kokoinen.

## v4.16 – kuoleman äänet
- Kun pelaaja kuolee, soimassa olevat pelin äänet (olennot, tunnelma, sää, askeleet) ja musiikki häipyvät heti kaatumisen alussa. Musiikki häipyy 2,5 sekunnissa, pelin äänet noin 2 sekunnissa.
- Pelaajan oma kuolinhuuto kuuluu loppuun asti. Kuolinruudun napit kuuluvat normaalisti.
- Kuolleena ei ala uusia pelin ääniä eikä uutta musiikkia. Herätessä äänet palaavat pehmeästi ja musiikki valitaan tavalliseen tapaan.

## v4.15 – pahuuden aalto ja Hautakummun uloskäynti
- Pahuuden herätessä harmaa aalto leviää alttarilta tasaisesti: nummen ruoho harmaantuu samaan tahtiin maan kanssa, eikä nummi enää välähdä vihreänä aallon lopussa.
- Hautakummusta ulos tultaessa pelaaja seisoo keskimmäisellä kiviportaalla (ei kiven sisällä). Ulottuvuuksista palatessa paikka on aina kantavalla pinnalla ja irti kivistä.

## v4.14 – esineet eivät mene seinien läpi
- Pudotettu tai heitetty esine törmää seiniin, oviin, kalusteisiin, puihin ja kiviin ja kimpoaa niistä hieman (25 %). Katto pysäyttää nousun.
- Seinää päin pudotettu esine jää seinän tälle puolelle.
- Esinettä ei poimita seinän läpi, eikä arkkuja, työpisteitä tai muita kohteita voi käyttää (E) seinän, suljetun oven tai lasin läpi.

## v4.13 – virheruudun korjaus ja DEV-parannukset
- Korjattu iPhonen punainen virheruutu ("buffer"), joka tuli silmukkaäänen alkaessa (esim. puhelimen heräämisen jälkeen).
- DEV › Ilmaiset materiaalit: esineiden parannus (★) ei kuluta aineita, hinta näkyy vihreänä "DEV", ja parannukseen käy mikä tahansa työpiste (työpenkki, ahjo, kalastajan pöytä). Kaikki valmistusohjeet näkyvät.
- Ilman DEV:iä ennallaan: parannus vaatii esineen oman työpisteen (työpenkki tai ahjo) ja aineet, ilmoitus "Parannus vaatii lähelle: …".

## v4.12 – pääosuman tärinä
- Puhelin (Android): nuolen pääosuma tärähtää omalla terävällä kaksoisnykäyksellä; tavallinen osuma pysyy lyhyenä nykäyksenä.

## v4.11 – loiskahdus ja musiikkilistan teksti
- Heiton loiskahdus (koho tai viehe osuu veteen) 20 % kovempi.
- Musiikkilistan otsikko: "Hiidenmaan viralliset musiikit" (ennen "virallinen alkuperäismusiikki").

## v4.10 – pikapaikan nimi
- Pikapaikan valinnan nimi näkyy valitun paikan kohdalla myös puhelimella, jossa on lovi (turva-alue). Puhelimella nimi on terveys-, kestävyys- ja kylläisyyspalkkien yläpuolella, nuoliteksti ja kalastuksen tila sen yläpuolella.

## v4.09 – kaukaiset äänet ja joystickin juoksu
- Kaukaa kuuluvat äänet (esim. puun kaatuminen, kiven hajoaminen, rakentaminen, loiskahdus) tummenevat etäisyyden mukaan (yli 8 m, täysin 60 m:ssä) ja kaikuvat ulkona. Isot iskut (puun tömähdys, karhun ja pomojen iskut ja kaatuminen) kaikuvat yli 14 m:n päästä metsästä/rinteestä (viive 0,2–0,5 s). Luolastossa oma kaiku kuten ennen.
- Puhelin: juoksu alkaa vasta, kun joystickin pohja on siirtynyt sormen perässä 1/6 joystickin halkaisijasta (noin 18 px). Pelkkä reunaan vienti tai reunalla heiluttelu = kävely.
- Pomotaisteluiden musiikki (kaikki pomot) toistuu saumattomasti; voittotunnus, ennätyskala ja lopputekstit soivat kerran.

## v4.08 – musiikkilistan hiljennys, saumaton pomomusiikki, pomojen karjunnat
- Musiikkilistasta kuunneltaessa pelin ja valikon taustakuvien äänet häipyvät pois heti, kun painat Toista (0,5 s), samoin muu musiikki. Ne palaavat 2 s:n häivytyksellä, kun listaa ei ole käytetty 3 s (kappale loppui tai pysäytit sen).
- Musiikkilistan yläpuolella (v4.11 teksti): "Hiidenmaan viralliset musiikit – Säveltänyt ja tuottanut EricStudios · esittää EricStudiosin Sinfoniaorkesteri". Lopputeksteissä Musiikkituotanto: EricStudiosin Sinfoniaorkesteri.
- Pomotaistelun musiikki toistuu saumattomasti: ennen kappaleen outroa se liukuu 2,2 s:ssa takaisin kohtaan intron jälkeen samassa tahdissa (ei taukoa, ei hiljaista introa uudelleen).
- Pomot karjuvat herätessään, vaihetta vaihtaessaan, kutsuessaan apuja, viimeisessä raivossa ja Kalmanvartijan kivisateessa. Pomojen äänet ovat 10 % hiljempaa musiikin soidessa. Olentojen äänet loppuvat pehmeästi.
- Puhelin: pomon maahanisku (herätys, vaiheen vaihto, raivo, uuden kierroksen herätys) tärähtää lyhyesti.
- Asetukset › Äänet ja musiikki: säätimen arvo, kuvaus ja esimerkit näkyvät allekkain (v4.07:n esimerkit eivät aiemmin näkyneet).

## v4.07 – saumattomat silmukat ja muuta
- Kaikki toistuvat äänet (tuuli, myrsky, sade, ukkonen, ulottuvuuksien tunnelmat, aallot, nuotion palaminen …) jatkuvat saumattomasti: sauma liukuu 0,3–4 s ristihäivytyksellä, ei naksahdusta eikä tason hyppäystä. Sää voimistuu ja hiipuu 5 s, puiden humina 7–8 s.
- Suolla kävelyn askeleet hiipuvat pehmeästi (eivät katkea kesken).
- Puhelin: joystick reunaan asti = kävely. Juoksu alkaa, kun vedät sormen selvästi renkaan yli (joystick lähtee liikkumaan sormen perässä; v4.09: pohja siirtyy 1/6 halkaisijasta), ja loppuu, kun palaat kohti keskustaa.
- Asetukset › Äänet ja musiikki: jokaisen säätimen alla esimerkkejä äänistä (esim. hengitys, karhun karjaisu).
- Aloitusjakson ohitusteksti himmeämpi ja pienempi; puhelimella "Napauta ohittaaksesi".

## v4.06 – iPhonen kotinäyttö
- Kotinäytöltä avattuna peli täyttää aina koko näytön (ei palkkia alareunaan), myös pystylukituksella.
- Liikeanturin lupa ("Motion and Orientation") kysytään vain kerran; sitä tarvitaan vain, jotta näkymä kääntyy toisin päin, kun puhelimen kääntää ympäri pystylukituksella. Peruttua ei kysytä uudelleen. Asetukset › Ohjaus › **Liikeanturi (180° kääntö)**.
- iPhonessa ei tärinää (selain ei salli sitä verkkosivuille).

## v4.05 – puhelimen tärinä
- Napit eivät tärise. Puhelin (Android) tärähtää kevyesti, kun lyönti tai nuoli osuu olentoon, kun hakkaat puuta, louhit kiveä tai purat rakennusta; hieman isommin (silti lyhyesti) kun puu kaatuu maahan lähellä, salama jyrähtää tai pomo iskee maahan. Kauempana tärähdys on heikompi tai sitä ei ole.
- Tärinä vain pelin aikana (ei valikoissa, tauolla tai kuolleena). Asetukset › Äänet ja musiikki › Tärinä: **Tärinä pelissä** ja **Tärinä osumista** (vahinko). iPhonessa ei tärinää.

## v4.04 – äänisäätimet
- Asetukset › Äänet ja musiikki: uusi **Pelaajan suun äänet** (kipu, hengästys, huokaukset, hytinä, pahoinvointi, ihmettely, kiroilu). **Pelaaja** = askeleet, vesi, lyönnit, rakentaminen, reppu, kalastus, sydän ja vatsa. **Eläimet ja olennot** = kaikki eläimet, hirviöt, pomot ja valas (ei pelaajaa).
- Hengästys 20 % hiljaisempi.

## v4.03 – iPhonen vaaka-avaus
- Peli mittaa näytön uudelleen latauksen ja käännön jälkeen ja säännöllisesti, joten vaakaan avattu iPhone ei jätä harmaata palkkia alas. 3D-kuva venyy puhelimella aina koko näytölle.
- Kotinäytöltä avattuna: jos näyttö ei silti täyty, ohje "Käännä puhelin hetkeksi pystyyn ja takaisin vaakaan" (Jatka silti ohittaa).

## v4.02 – puhelimen kuvaustila
- **Lisää › Kuvaustila** (vain puhelimella): kaikki napit ja HUD piiloon (myös tähtäin, viestit, pomopalkki, joystickin kuva). Kamera, nipistys ja joystick toimivat; napautus maailmaan ei tee mitään.
- **Paluu:** kosketus yläreunan nappien kohdalla (24 px varalla), vaikka niitä ei näy – kosketus vain palauttaa näkymän eikä paina nappia. Päättyy itsestään tauolla, paneelin avautuessa, kuollessa ja pystyasennossa.
- Alussa 2,6 s ohje "Kuvaustila · napauta yläreunaa palataksesi".

## v3.60 – mobiiliversio aina vaakaan, mykistysnappi
- **Mobiiliversio on aina vaakanäkymässä.** Jos puhelinta pidetään pystyssä, peli piirretään silti vaakaan (sivuttain), täsmälleen samannäköisenä kuin vaakaan käännettynä.
  Pystynäkymää ei ole.
- **Kääntyy automaattisesti kuten tavallisesti:** kun puhelimen kääntää 180° (vaaka toisin päin), peli kääntyy mukana – selain hoitaa sen, kun automaattinen kierto on päällä
  (Androidilla koko näytön tilassa ja kotinäytöltä avattuna järjestelmän vaakalukitus). iPhonen pystylukituksen ollessa päällä kääntö tulee liikeanturista; iPhone kysyy kerran luvan liikkeen ja suunnan käyttöön.
  v4.60: puoli luetaan painovoiman suunnasta näytön tasossa, joten yläreunan kallistus itseä kohti (myös pystyn ohi) ei käännä näkymää; puoli vaihtuu vain, kun puhelin on selvästi sivuttain toisin päin.
- Kun mobiiliversio on asetuksista pois, sivua ei kierretä.
- **Mykistysnappi** valikon oikeassa alakulmassa Poistu-ruksin yläpuolella (kaikilla alustoilla): kaiutin = äänet päällä, yliviivattu kaiutin = mykistetty. Painallus asettaa kaikkien äänten
  voimakkuuden (master) 0 %:iin ja seuraava palauttaa edellisen arvon (jos se oli 0 %, 100 %). Äänet soivat kuten ennenkin, vain hiljaa. Tila säilyy ja näkyy Asetukset › Äänet ja musiikki -liukurissa.
- Mobiilin yläreunan napit (Reppu, Lisää, Valikko ja Lisää-rivi) ovat 2 px irti yläreunasta. Kosketus napin yläpuolelta ruudun reunasta osuu yhä nappiin.

## v3.81 – kelallinen väsytys, vieheiden liike ja kolmihaarakoukut
- **Onki (ei kelaa) ennallaan** (v3.59: kävele taaksepäin, odota vedon ajan; nappi ei tee mitään). Simulaatio antaa ongelle täsmälleen saman tuloksen kuin v3.80.
- **Kelallinen vapa (virveli, myös koho + mato kelalla):** koukussa oleva kala **kelataan rantaan vasen pohjassa** (kampi pyörii, kireyskaaren keskellä pyörivä kelamerkki). Ei tarvitse kävellä.
  - Kelan nopeus 1,1 m/s × kelan kerroin (kupari 1,25, hiisi 1,6) × 1,4; levossa olevaa kalaa kelataan hitaammin, mitä vahvempi ja virkeämpi se on (1 − 0,35…0,4 × voima × kunto).
  - Ravistus hidastaa kelausta 15 %:iin, varoitus 30 %:iin; **syöksyssä jarru luistaa** – siima menee ulos eikä kelaus tuo kalaa (oranssi sykkivä kelamerkki = älä kävele, pidä vain pohjassa).
  - **Vahva kala tulee pelkällä kelauksella, mutta nykien** (v3.82): lepovaiheessa kelan teho vaihtelee 55–100 %. Harvoin (15 % levoista, vain virkeällä kalalla, enintään kerran kalaa kohden, 1,2–2 s) se jumittaa → kela vetää 50 %:lla ja kaarella näkyy hetken nuolet alas = taaksepäin kävely auttaa (ei pakollinen).
  - Kelaus väsyttää kalaa kuten kävely; jarrua vastaan syöksyvä kala väsyy nopeammin. Jos haastavan kalan kanssa kävelee taaksepäin sen syöksyessä, kireys nousee yli rajan ja siima katkeaa (tai koukku repeää).
  - **Raskas kala** (yli nostorajan), joka on kelattu siiman lyhimmilleen, **raahataan kelalla rantaan pelaajaa kohti** (0,6 × kelan nopeus), kun se ei syöksy – myös jyrkältä rannalta, jossa vavan kärki on veden yllä. Jos raahaus kestää yli 6 s (esim. pelaaja seisoo vedessä), kala nostetaan (v3.82).
  - Ensimmäisellä kerralla ohje: "Pidä vasen pohjassa: kela tuo kalan. Älä kävele, kun kala syöksyy." Puhelimessa nappi on "Kelaa".
- **Roska maalla** (saapas, pulloposti, malmi …) vedetään siimasta luokse kuten rantaan päätynyt kala (myös ongella; ennen jäi siiman mitan päähän).
- **Viehe vedessä:** vajoaa **0,29 m/s** (30 % nopeammin; pilkki ja jigi 2×, pintavaappu kelluu), kelatessa tulee pelaajaa kohti ja **nousee hitaasti 0,3 m/s** pintaa kohti (vähintään 0,25 m).
- **Vieheen asento:** heitetty viehe on samankokoinen kuin kädessä (ennen noin 4,6× suurempi). Se kallistuu liikkeen mukaan ja **yläpää (siiman kiinnitys) on aina siiman puolella**, koukku toisessa päässä (v3.82): kelatessa yläpää edellä pelaajaa kohti (hieman ylöspäin), heitossa alapää ja koukku lentävät edellä siiman jäädessä perään, vajotessa yläpää ylhäällä (liike painaa vähintään 75 %, loput siiman suunta),
  hitaasti liikkuessa kärkeä kohti pystyssä, maalla kyljellään. Lippa pyörii kelatessa jatkuvasti, lusikka heiluu ja pyörähtää välillä kokonaan ympäri, vaappu ja pilkki heiluvat vähemmän.
- **Kolmihaarakoukku:** jokaisen vieheen alapäässä tumma nelipiikkinen koukku (rengas, varsi, 4 J-piikkiä väkäsineen). Koukku roikkuu painovoiman mukaan, laahaa vauhdissa vieheen perässä ja heilahtaa suunnan vaihtuessa.

## v3.59 – väsytys: kävele taaksepäin ja odota
- Koukussa oleva kala tuodaan rantaan **kävelemällä taaksepäin**. Muuta ohjausta ei ole (ei kalaa kohti kävelyä, ei katseen suuntaa, nappi ei tee mitään).
- **Tavallinen kala** seuraa rauhassa eikä katkaise siimaa. Tähtäimen alla näkyy vain kaksi vihreää nuolta alas (= kävele taaksepäin).
- **Haastava kala** = paino ja koko lajinsa parhaat 15 % (sama arvio kuin kalakirjan luokissa). Se vetää välillä ja vie siimaa:
  - **tauko-merkki ‖** (oranssi) tähtäimen alla = kala vetää → **pysähdy ja odota**; odottaminen on aina turvallista;
  - **nuolet alas** (vihreä) = kala lepää → kävele taaksepäin;
  - jos kävelet kalan vetäessä tai juokset tuoreen ison kalan kanssa, kireyskaari muuttuu punaiseksi ja siima katkeaa (tai koukku repeää irti).
  Kireyskaari ja sisempi voimakaari näkyvät vain haastavalla kalalla. Vedot heikkenevät kalan väsyessä; väsynyt kala kääntää kyljen ja seuraa helposti. Kelan jarru antaa siimaa itsestään.
- Aloitusjakso puhelimella: tekijänoikeusteksti ei mene studionimien päälle myöskään Safarissa palkkien kanssa, Hiidenmaa-logo on hieman pienempi, varoitusruudun otsikko on "Mobiiliversio".

## v3.58 – vastaisku ja väsytys kävellen
- Kun koho on vedessä, kalastusnappi on **vastaisku** (puhelimella teksti "Vastaisku", tietokoneella vasen hiiri): terävä nosto, joka kiinnittää tärpänneen kalan.
  Liian aikaisin kala ei tartu, myöhässä koukku on syvällä. Ilman tärppiä nosto vetää siiman tyhjänä ylös.
- **Kun kala on koukussa, nappi ei tee mitään.** Kala tuodaan rantaan kävelemällä (v3.59: vain taaksepäin, haastavalla kalalla odotus vedon ajan).
- Rannalle vedetty kala vedetään luokse ja nousee käteen itsestään; vasen ottaa sen.
- Pitkän intron puhelinilmoitus neuvoo lisäämään pelin aloitusnäytölle puhelimen ja selaimen mukaan: iPhone (Jaa › Lisää Koti-valikkoon), Android Chrome
  (kolmen pisteen valikko › Asenna sovellus tai Lisää aloitusnäytölle), Samsung Internet (kolmen viivan valikko › Lisää sivu › Aloitusnäyttö), Firefox. Aloitusnäytöltä avattuna ohjetta ei näytetä.

## v3.57 – mobiili: kartta, HUD, napit
- Puhelimella iso kartta aukeaa lähes koko ruudun kokoisena, ja sen tekstit ovat 15 % isompia. Zoom nipistämällä, kaksoisnapautus keskittää.
- Pelin HUD on puhelimella 5 % isompi (ei päällekkäisyyksiä).
- Yläreunan napit (Reppu, Lisää, Valikko ja Lisää-rivi) ovat isompia, ja niiden välissä on enemmän tilaa. Jos sormi osuu nappien väliin tai hieman ohi, valitaan lähin nappi.
- DEV-tilassa Lisää-valikon DEV-rivillä on Pikaonki-nappi (sama kuin tietokoneen U), kun pikakalastus on sallittu DEV-valikossa.

## v3.56 – lyhyet ilmoitukset
- Pelin chat-ilmoitukset ovat lyhyitä ja ytimekkäitä (enintään noin 90 merkkiä); pitkät selostukset poistettu (soihtu, syvä vesi, pihka, pata, alttari ym.).

## v3.55 – väsytyksen animaatiot
- Koukussa oleva kala ui pää edellä ja selkä ylöspäin, kääntyy pehmeästi; ravistaessa se kierähtelee ja roiskii, väsyneenä se kääntää kyljen pintaan.
- Vapa nykii kalan ravistuksen tahdissa ja värisee, kun siima on lähellä katkeamista. Kalastaja nojaa taaksepäin sitä enemmän, mitä kireämpi siima on.
- Siiman löysyys muuttuu pehmeästi; kireä siima värisee. Punaisella kaarella on aina vähintään puoli sekuntia aikaa reagoida ennen katkeamista.

## v3.54 – väsytys "vapa vastaan kala"
- Kun kala on koukussa, se **ui siiman päässä** omaan tahtiinsa: syöksyy ulos tai sivulle, ravistaa päätään pinnassa, lepää ja lopulta väsyy kyljelleen.
- **Kireyskaari** tähtäimen ympärillä: ulkokaari näyttää siiman kireyden (vihreä → keltainen → punainen, sykkii ylikuormassa), sisäkaari kalan voimat.
  Liian kauan punaisella → siima katkeaa tai koukku repeää (väkäkoukku ei repeä). Löysä siima kalan ravistaessa → kala voi irrota.
- **Käännä vapaa kalan syöksyä vastaan** (katso sille puolelle, jota nuoli ‹ › näyttää; nuoli vihreä = oikein): kala kääntyy kohti rantaa ja väsyy nopeammin. Väärä puoli kiristää siimaa.
- **Kelallinen vapa** (virveli tai kela + koho): vasen kelaa; jarru luistaa ylikuormassa ja päästää siimaa. Tuoretta isoa kalaa ei kelata sisään – se pitää väsyttää ensin.
- **Onki:** vasen nostaa vavan, irrotus laskee sen (antaa siimaa). Ison kalan (yli 1,6 kg × siiman kestävyys) vain raahaa rantaan kävelemällä taaksepäin; rannalla vasen vetää kalan luokse.
- Hotbarin yllä ei ole enää ohjetekstejä (vain heiton latauspalkki ja "Täällä ei näytä olevan kaloja…"); kalastuksen ilmoitukset ovat lyhyitä.
- Fysiikka on sama tietokoneella ja puhelimella.

## v3.53 – onginta: koho ja tärppi
- **Koho asettuu** heiton jälkeen: makaa kyljellään ja nousee pystyyn noin sekunnissa. Jos syötti on pohjassa (koho säädetty syvemmälle kuin vesi), koho jää vinoon.
- Koho keinuu aaltojen mukana, ja sen liikkeet ovat pehmeitä. Loiskahdus, näykkäys, tärppi ja isku tekevät **renkaita** veden pintaan.
- **Tärppi lajin mukaan:** ahven, kiiski, kuha, turska ja siika nykäisevät ja vetävät kohon pinnan alle; särki, muikku ja silakka nykivät hermostuneesti ennen upotusta;
  lahna, made, kampela ja suutari **nostavat kohon ja kaatavat sen kyljelleen**; hauki, lohi, meritaimen ja toutain **lähtevät kohon kanssa** sivulle; ruutana ja suonsilmä kuljettavat kohoa hitaasti.
- **Isku (vasen) ajoitetaan:** pelkkiin näykkäyksiin = liian aikaisin (20 % tarttuu, kala voi palata; ei viestiä); kun koho uppoaa, lähtee tai kaatuu = oikea hetki
  (koukun tartunta + 15 %); vähän myöhässä = kala tarttuu (90 %), mutta on niellyt koukun syvälle (irrotuspeli 3× todennäköisempi); liian myöhään kala lähtee.

## v3.52 – mobiili: laaja testaus ja korjaukset
- Napautus tunnistetaan luotettavasti myös hitaalla puhelimella (aikaleima kosketuksesta).
- Rakennustilassa napautus rakentaa; jousi vedetään Lyö-nappi pohjassa (napautus ei vedä).
- Pomopalkki näkyy yläreunan nappien alla, viestit sen alla.
- Seikkailijan nimi kirjoitetaan tekstikenttään (puhelimen näppäimistö) ja hyväksytään napilla.
- Arkku-, uuni-, pata-, kalastus- ym. ikkunat eivät jää Sulje-nappien alle (siirto + tarvittaessa pienennys).
- Ohjetekstit kertovat nappien nimet (Käytä-nappi, Lyöntinappi, Hyppy-nappi, Reppu-nappi) näppäinten sijaan.
- Alivalikot pysyvät loven ja kotipalkin turva-alueen sisällä; opastuksen valinta piilossa mobiilissa.

## v3.51 – mobiili: pehmeä kääntyminen, minikartta
- Napautus kohteeseen (kivi, oksa, arkku …) kääntää katseen pehmeästi 0,14–0,36 s:ssa ja käyttää kohdetta vasta sitten.
- Minikartan napautus puhelimella avaa ison kartan eikä vaihda minikartan zoomia (tietokoneella klikkaus vaihtaa zoomin kuten ennen).
- Tärinä vain Androidilla (iPhonella ei tärinää eikä tärinäasetuksia).

## v3.50 – mobiilin hionta (vain puhelimella)
- **Repun puolitus:** napauta pinoa → pidä pohjassa ruutua, johon haluat puolet (0,52 s). Valitun pinon oma ruutu pohjassa = puolet ensimmäiseen tyhjään ruutuun. Pito näkyy ruudussa.
- **Joystick:** tarttuu vain näytön vasemmasta 30 %:sta (alin 75 %), pohja seuraa sormea vähän, palaa kotipaikalle 2 s irrotuksen jälkeen, levossa läpinäkyvä.
- **Sovitus:** kaikki pysyy loven ja kotipalkin turva-alueen sisällä. iPhonella, kotinäytöltä avattuna ja koko näytöllä napit ja tekstit samankokoiset kuin selaimessa.
  Asetus Ohjaus › **iPhone-sovitus** (Automaattinen = iPhone tunnistettu / Päällä / Pois).
- **Kotinäyttö:** "Lisää aloitusnäytölle / Koti-valikkoon" avaa pelin koko näytön sovelluksena (oma kuvake, vaaka-asento). iPhonen Safarissa kertaohje tästä.
- **Aloitusnappi:** puhelimella ensimmäinen näkymä on musta, keskellä yksinkertainen ääriviivanappi "Napauta pelataksesi" → äänet ja musiikki päälle (myös iPhonen äänettömällä kytkimellä, iOS 17–), sitten aloitusjakso.
- **Tärinä:** puhelin tärähtää, kun sinuun osuu tai otat vahinkoa (iso osuma = kaksi tärähdystä). Vain Android (v3.51: iPhone-yritys poistettu).
  Asetukset Ohjaus › Tärinä osumista ja Tärinä napeista.
- Intro ja aloitusjakso skaalattu vaakanäytölle. Tietokoneella ei muutoksia.

## v3.49 – mobiiliversio (js/mobile.js)
- **Päälle:** automaattisesti puhelimella/tabletilla (`mobDetect`: kosketus + karkea osoitin + puhelin-UA, iPad tai lyhyt sivu ≤ 820 px), käsin Asetukset › Ohjaus › Mobiiliversio
  (Automaattinen / Päällä / Pois). Tietokoneella ulkoasu ja ohjaus täsmälleen ennallaan.
- **Liikkuminen:** vasemman puolen kosketus luo joystickin kosketuskohtaan (säde 54 px); v4.07: juoksu vasta, kun sormi on 12 px renkaan ulkopuolella (pohja seuraa), täysi taivutus = kävely. Liike on analoginen (vino suunta toimii), nopeudet ja fysiikka samat kuin näppäimillä.
- **Kamera:** oikean puolen veto mistä tahansa (ei napista) kääntää; kaksi sormea = zoom (korvaa hiiren rullan).
- **Napautus pelinäkymään** (alle 0,35 s, alle 12 px liike): kääntyy napautettuun kohteeseen ja käyttää sitä (arkku, ovi, poiminta, työpiste) tai lyö/rakentaa kuten hiiren vasen. Asetus "Napautus kohteeseen".
- **Päätoiminnot oikealla alhaalla:** Lyö (iso, symboli ja nimi aseen mukaan), Hyppy, Käytä, Toinen (Torju kilvellä, Valitse vasaralla, Syö kalalla, Polku lapiolla), Juoksu ja Kyykky (päälle/pois, hehkuu päällä).
- **Yläreuna:** tiiviit pyöristetyt neliöt Reppu · Rakenna (vain vasara kädessä) · Lisää · Valikko. Lisää avaa rivin: Kartta, Taso, Kirja (jos on kalakirja), Viestit, Tehtävä, Tutki, Pudota, Minikartta;
  DEV-tilassa lisäksi Ä, Ö, Å, 10× nopeus ja Lennä alas. Rakentaessa rivi: Käännä (pitkä = toiseen suuntaan), Kohdistus, Pysty, Nosta, Laske, Pura, Korjaa.
- **Symbolit:** itse piirretyt yksiväriset viivasymbolit (`MOB_ICO`), ei emojeja.
- **Pikapalkki:** napautus valitsee, pitkä painallus (0,52 s) pudottaa yhden. **Reppu ja arkku:** napautus kuten hiiren napsautus, pitkä painallus = puolikas pino; vasemmalla Sulje ja Pudota.
- **Kartta:** minikartan napautus avaa; veto siirtää, nipistys zoomaa, kaksoisnapautus keskittää pelaajaan.
- **HUD:** palkit pikapalkin yläpuolella, viestit ylhäällä keskellä nappien alla (enintään 4), paino + taso yhtenä ruutuna tavoitteen alla, tavoite ja tehtävä otsikkoina (napautus näyttää kuvauksen 6 s),
  minikartta 118 px. Koko skaalautuu näytön korkeuden mukaan (HUD ×0,58–1, napit ×0,72–1,15, valikot ×0,56–1; isot valikot vieritetään).
- **Tekstit:** näppäinohjeet näkyvät nappien symboleina tai niminä ("Lue se (Käytä)"), hiiriohjeet kosketusohjeina; vinkit, opastus ja Näppäimet-sivu pois.
- **Selain:** ei tekstin valintaa, sivun zoomia eikä ylivieritystä; ensimmäinen kosketus avaa koko näytön ja lukitsee vaaka-asennon (asetus "Koko näyttö"); pystyasennossa peli pysähtyy ja näkyy "Käännä puhelin vaakaan".
  Tekstikentät avaavat puhelimen näppäimistön (16 px fontti, ei iOS-zoomia). Tärinä napeista (Android, asetus "Tärinä napeista").

## v3.47 – musiikin jatko, Hautakummun suu, kalastus
- Taukovalikko ei vaihda pelin musiikkia: kappale pysähtyy ja jatkuu tauon jälkeen samasta kohdasta (tai hiljaisuus jatkuu jäljellä olevan ajan).
- Pomotaistelun musiikki alkaa, kun pomo on noussut, ja menee muun musiikin edelle heti. Voiton jälkeen 20 s hiljaisuutta, sitten keskeytynyt kappale jatkuu kohdastaan.
- Taistelumusiikki toistuu taistelun ajan: sama kappale jatkuu saumattomasti (v4.08: mitattu silmukka, 2,2 s ristihäivytys intron jälkeiseen kohtaan; ennen 0,6 s tauko ja alku).
- Pomokappaleet (v3.48): Kalmanvartija → **Kalmanvartijan legenda** (alle puolessa terveydessä Vartijan viimeinen taistelu, kuoltua Vartijan voitto);
  ulottuvuuspomot Jäätär, Kalmaherra ja Aarnihirviö → **Syvyyksien valtiaat**. Kappaleet eivät mene ristiin.
- Hiljainen kammo soi vain Routaluolassa ja harvoin.
- Hautakummun portailta pääsee luolan suulle tasannetta pitkin (ei kuoppaa).
- Kalastaessa tai vapa kädessä ei AFK-animaatioita. Ongen koho nousee kaarena käteen vain lähietäisyydeltä (4,5 m); kauempaa vasen heilauttaa kohoa 1,5 m lähemmäs – raahaa loput kävellen.
- Ensimmäisen käynnin pitkän intron jälkeen valikon taustana on myrsky, ahjo tai nuotio.

## v3.46 – biomin kappale nopeammin, tauko
- Uuteen biomiin saavuttaessa biomin oma kappale alkaa nopeammin (15–35 s, jos edellisestä kappaleesta on yli 45 s) ja tyypillisin kappale on 3 min ajan tavallista todennäköisempi.
- Taukovalikossa ei ala maailman tai ulottuvuuksien musiikki – vain taukovalikon kappaleet.

## v3.45 – musiikin vaihto biomissa, soittopalkki
- Jos soiva kappale ei sovi biomiin, jossa olet ollut yli 30 s, se loppuu seuraavassa luontevassa kohdassa (enintään 10 s odotus, pieni häivytys) ja lyhyen tauon (3–6 s) jälkeen alkaa biomiin sopiva.
- Taukovalikosta palatessa musiikki häivytetään 1,2 s:ssa. Selaimen soittopalkki näyttää kappaleen nimen. DEV (Ä): Soita sopiva musiikki nyt.
- Valikossa Early Access 1.3.

## v3.44 – musiikki kuuluu kaikilla palvelimilla
- Musiikki soi myös, kun tiedostot tulevat toisesta osoitteesta (testilinkit, CDN); estetyssä tilanteessa varatapa ilman Web Audiota.
- Vain yksi kappale kerrallaan: vanha häivytetään ja uusi alkaa vasta häivytyksen lopussa (päällekkäin enintään 0,5 s).

## v3.43 – musiikki
- Päävalikko: Hiidenmaan teema alkaa HIIDENMAA-tekstistä (pitkä ja lyhyt intro) ja jatkuu valikkoon; sen jälkeen lepohetki, tauko ja teema vuorotellen (20–40 s välein). Taukovalikko 15 s jälkeen: tauko, lepohetki, harvoin toivo.
- Maailmassa kappaleet satunnaisesti: noin 1/3 musiikkia ja 2/3 hiljaisuutta (tauko 2 × kappaleen pituus). Kappale valitaan paikan, vuorokauden ja tilanteen mukaan:
  niityillä päivällä toivo (harvoin aurinko), metsissä herkkä ja lepohetki, vuorilla vuoristo, Kalmanummella oma kappale, Aarnimetsässä kammo, rannoilla ja kalastaessa kalavesi,
  yöllä lämpimässä tai suojassa yön rauha, yöllä vihollisten jahdatessa yön uhka.
- Ulottuvuuksissa ja Hautakummussa syvyys, kammo ja kammo_rauha. Pomot: ulottuvuuksissa syvyyden pomo, Kalmanvartija oma taistelu ja voittotunnus. Ennätyskalasta fanfaari.
- Biomin vaihto ei katkaise kappaletta. Kesken vaihtuessa (pomo, portaali, voitto) vanha häivytetään ja uusi tulee sisään häivyttäen; portaalissa nopeasti.

## v3.42 – syväkerroin, nykäisyliike, kala vasemmalla
- Koukuilla ja vieheillä ominaisuus **Jää pahasti kalaan** (kerroin irrotusminipelin todennäköisyyteen, enintään 30 %): pieni koukku 1,2, iso 0,7, väkäkoukku 1,6; vieheet 0,7–1,4.
- Ongen isku: pelaaja nykäisee vavan ylös, vedossa vapa pysyy korkealla ja kaarella, heiluu ja taipuu kalan painon ja voiman mukaan.
- Kala kädessä: vasen ja oikea syövät (ei lyöntiä). Ei-ase kädessä lyönti käyttää nyrkkien arvoja.

## v3.41 – isku ei tuo kalaa luokse
- Isku liikauttaa kalaa ~0,5 m. Vapa nousee vain vasen pohjassa (siima lyhenee enintään 2,2 m); kauempaa kala raahataan kävelemällä taaksepäin.

## v3.40 – pehmeä isku
- Tärpin klikkaus: koho nykäisee kohti vapaa ja painuu, siima kiristyy pehmeästi, kala ilmestyy (häivytys) ja rimpuilee sivuttain. Vapa nousee; kaukaa kala raahataan taaksepäin kävellen.

## v3.39 – tekstit alas ja kertaalleen, ongen nosto
- Kalastuksen tekstirivit (myös "ei kaloja", kalan nimi kädessä, koukussa) vain ensimmäisellä kerralla; teksti pikapaikkojen yläpuolella, ei esinenimen päällä.
- Onki (ei kelaa): vasen nostaa vavan – koho lennähtää kaarena käteen 0,55 s:ssa. Virveli kelaa.

## v3.38 – ohjeet kertaalleen, usva rajattu
- Kalastuksen ohjetekstit näkyvät kukin vain ensimmäisellä kerralla (8 s); tiedot (voima, nimi, paino, palkit, varoitukset) aina.
- Kohteiden usva vain porteilla ja Hautakummulla; tavalliset rauniot ja arkkukivet ilman usvaa.

## v3.37 – siimojen näkyvyys
- Siimat erottuvat vain vähän (läpinäkyvyys 28 %, yöllä tummia): pellava harmaa, muut omalla värillään himmeinä; hiidensiima hohtaa yöllä hieman.

## v3.36 – onki ei kelaa itsestään
- Heitetyn siiman pituus mitataan pelaajasta (+0,6 m löysää): kääntyminen ja vavan heilunta eivät liikuta kohoa, vain poispäin käveleminen raahaa sitä.

## v3.35 – koukun irrotus ja vesi
- Syvä koukku: alue liikkuu tasaisesti (nopeus vaihtelee pehmeästi ±16 %, ei kiihdy eikä kapene yrityksistä); "kiduksiin!"-ilmoitus; hiiriohje 10 ensimmäisellä kerralla.
- **v3.83:** punaisen alueen leveys arvotaan joka irrotukselle 20 %:sta puoleen (10 %): kapein harvinainen (~10 % kerroista alle 12 %), arvokas kala ja syvälle nielty koukku kaventavat. Leveys pysyy samana uusissa yrityksissä. Kapeimmissa (vaikeus yli 0,65) otsikko "…jäi todella pahasti kiinni – syvälle kiduksiin!". Sama kaikilla alustoilla.
- Vesi samenee syvyyden mukaan (pohja häipyy 2–3 m:ssä, lähes peittävä ~12 m), merenpohja tummenee syvemmällä.

## v3.34 – siimakerä
- Yksi siimakerä (pellava-, jänne-, punottu, hiidensiima) riittää 10 siimaan; kulumismittari repussa kuten kilvellä. Siimat eivät pinoudu. Irrotettu siima leikataan pois.
- Siimat ovat vähän läpinäkyviä ja seuraavat valoa (yöllä tummia); hiidensiima hohtaa yöllä hieman vaaleansinisenä.
- Maalle päätynyt koho/viehe, joka raahataan takaisin veteen, kalastaa taas normaalisti.

## v3.33 – ongen siima
- Siima kiinteä heiton jälkeen: liikkuessa koho/viehe raahautuu perässä (ei kelausta, ei ilmoitusta); maata pitkin voi katketa 0,5 % / m.
- Katkennut siima on poissa → **E** solmii uuden siiman repusta (paras), pakista ei. Pöytä toimii kuten ennen.
- Kärjessä roikkuvan kalan siimassa on koho/viehe; se katoaa, kun kala otetaan.
- M-kartta ulos zoomattuna: tumma reunus ja kehys, pilvet ja tuuliviirut vain kartan päällä.

## v3.32 – fysiikka sama kaikilla asetuksilla
- Hyppy 1,12 m (`JUMP_V` 7,02, g 22) kaikilla ruudunpäivityksillä; nuolet, tähtäysviiva ja ongen heitto lasketaan tarkasti → sama rata 20–144 FPS.
- Grafiikka-asetukset eivät vaikuta spawnaukseen, tekoälyyn, törmäyksiin tai vahinkoon (vain piirtoon).

## v3.31 – seikkailijan nimi
- Asetukset › Ohjaus › **⚔️ Seikkailija** (sivun ylin osio, aina näkyvissä): Aseta nimi / vaihda / 🗑 Pyyhi. Päävalikossa asetettu nimi on oletus kaikille maailmoille
  (`pNameDef`, localStorage), pelissä asetettu tallentuu myös maailmaan (`flags.pname`). Enintään 24 merkkiä.

## v3.30 – valikon hiukkaset koko näytössä, nimen pyyhintä
- **Valikon taustat:** sade, lumi ja pöly satunnaisina pisaroina (`mbgH`/`mbgDrift`, nopeus 0,75–1,25×), ei rivejä millään ruudun koolla.
- **Hiukkaskerros:** tasainen syntytahti (`mfxLife`), tiheys pinta-alan mukaan 0,75–1,6× (`mfxWant`), alkujoukko eri-ikäinen, lumi/sade elävät ruudun läpi.
- **Seikkailijan nimi:** voi pyyhkiä (Asetukset › Seikkailija › 🗑 Pyyhi); vanhat laatat säilyvät.

## v3.29 – kiinteä siima, täysi reppu, zoom ja optimointi
- **Siima:** kala siiman päässä (`FS.L`). Onki: vapa nousee (siima lyhenee 2,2 m), raahaus kävelemällä (ei rajaa, ei katkeamista). Virveli: kelaus lyhentää + raahaus. Nosto kärkeen:
  kala alle 1,4 m kärjestä tai siima ei ylety pinnalle; ongella vasen nostaa maalla olevan kalan alle 4 m päästä. Irtoaa vain käsiesineen vaihdosta (maalla sätkii, vedessä ui pois).
- **Täysi reppu:** ei pudotuksia. Kala jää koukkuun ja karkaa 10–30 s kuluttua maalle; sätkivää kalaa ei voi poimia; katiska pitää kalat; naulakko ei vaihda/anna kalaa.
- **Rimpuilu:** maalla hyppyväli / 1,5, hyppy √1,5 korkeampi; koukussa heilunta ja pyrstö 2×.
- **Vavat:** onki 2,6 m, kupari- ja hiidenvapa 2,35 m.
- **Lappu** 33 % korkeudella; ensimmäisen ongen ohje lappuna (9 s).
- **Seikkailijan nimi** (Asetukset › Ohjaus › Seikkailija, `flags.pname`).
- **Selaimen zoom:** Ctrl + rulla / + / − / 0 estetty; zoom kompensoidaan resoluutiossa, HUD:ssa ja repussa (`browserZoom`).
- **Valikon tausta** piirretään uudelleen koon asetuttua (150 ms, myös koko näytön vaihto).
- **Optimointi Low–Medium+:** kalamalli 12×8, ei kalojen varjoja, siima 10 pistettä, puolet roiskeista. Kaikilla: kalastus-HUD 10 Hz.

## v3.28 – tasonimike repussa
- Tasonimike ja taso näkyvät repun oikeassa alakulmassa (`#invLvl`, ui.js `updateHUD`). HUD:n tasomittari oikeassa alakulmassa ilman nimikettä.

## v3.27 – kalastuksen fysiikka (js/fishphys.js; päätökset docs/KALASTUS_SUUNNITELMA.md)
- **Heitto:** aina sallittu, ballistinen (painovoima 9,8, ilmanvastus `FP_DRAG` 0,38, tuuli `FP_WIND_K` 0,25 × tuulen nopeus). Lähtönopeus `fpV0(D)`: 35° täydellä voimalla = D.
  D: onki 16, kuparivapa 20, hiidenvapa 24, kuparikela 22, hiisikela 30 m. Onki heittää heti täydellä voimalla (kiskaisu 0,5 s); kela: vasen pohjassa 0,2–1,2 s → voima 25–100 %.
- **Tilat** `FS.st`: charge → fly → wait/bite (koho) | spin (viehe) | land → retr | pull/fight → hang → unhook. Pelaaja enintään 5 m heittopaikasta (`FISH_KEEP_R`), roikkuvan kalan kanssa 3 m.
- **Maalla:** onki: klikkaus vetää koho takaisin 6 m/s; kela: pidä vasenta. Maata pitkin 0,5 % / m katkeaminen; viehe jää maahan, siima lyhenee 30 %.
- **Koho:** syötin syvyys `rig.fd` 0–2 m (0,1 m askel pöydällä, oletus 0,8); vesi matalampi → syötti pohjassa (6 % koukku tarttuu nostossa). Kalaton vesi (ei nimeä) → ei tärppejä (HUD kertoo).
- **Viehe:** vajoaa 0,286 m/s (v3.81, ennen 0,22; jigi 2×, pintavaappu kelluu), nousee 0,3 m/s kelatessa (v3.81, ennen 0,5; vähintään 0,25 m). Pohja: 0,5 s armo, sitten 20 % / s → viehe ja siima menetetään.
  Tärppi: pinnalla (alle 0,25 m) ×0,95, pohjassa (0,25 m sisällä) ×0,7. Ranta (alle 0,3 m tai alle 2,6 m pelaajasta) → kelataan ilman kautta kärkeen.
- **Lajit ja syvyys** (`FISH_Z`, `fishDepthK`): pohjakalat (lahna, turska, kuha, made, kiiski, kampela, suutari) ×1,8 syötti pohjassa, ×0,35 irti (×0,6 yli 1,4 m);
  muut: ahven 0,5–2, hauki 0,2–1,5, silakka 0,8–2, lohi 0,3–1,5, ruutana 0,2–1,2, suonsilmä 0–0,6, muikku 1–2, särki 0,2–1,2, toutain 0–0,8, siika 1–2, meritaimen 0–1,2 m
  (×1,4 sisällä, −1,2 / m ulkona, väh. ×0,3; pohjassa ×0,8). Tärppiväli jaetaan syvyyden sopivuudella (`fishDepthFit` 0,4–1,4).
- **Kala siimassa:** häivytys 0,6 s, kyljellään, heilunta 0,12 + 1,5 × voima m (`fpStr`: koko + paino + iso laji). Onki vetää 3,2 × (1 − 0,45 × voima) m/s; virveli
  kelan nopeus × 1,4 × (1 − 0,35 × voima), 4 s ilman kelausta → irtoaa. Nosto alle 2,4 m pelaajasta (iso kala: väsytys loppuun).
- **Roikkuva kala:** klikkaus ottaa. Syvä koukku 3–10 % arvon persentiilin mukaan → minipeli: alue 20 % (−2 %/yritys, väh. 12 %), nopeus 0,14 + 0,07/yritys, mittari +0,42/s alueella,
  −0,28/s muuten, alku 0,35. Pois käveleminen/vaihto → kala putoaa (pomppu 0,35, rinne, sätkii 20 s), vedessä 0,5 s → ui pois (katoaa).
- **Saalislappu** `lappu(kuva, html)`: vasen reuna 41 % korkeudella, 6 s, enintään 3. Ennätys: kultainen reuna + musiikki `ennatyskala` (kerran, ei pomotaistelussa).
- **Kalat repussa:** `fl` = yksilöt {kg, cm, t}; `fishRoll` 70 % tavallisia (q 0,22–0,52, 0,1 kg / 2 cm), 30 % tarkkoja. Pino 20. Automaattinen pinoutuminen vain samalle painolle ja
  pituudelle; käsin saman lajin kalat samaan pinoon. Päällimmäinen (viimeksi lisätty) syödään, vapautetaan, ripustetaan ja pudotetaan ensin. Pilaantuu 4 päivässä (reppu + arkut)
  → Pilaantunut kala (ruoka 2, sairastuttaa aina 70 s). Raaka kala: sairastuminen 75 %, loinen 50 % (1–10 min, nälkä ×1,2).
- **Vapautus:** E kala kädessä veden äärellä → repliikki (pieni/iso/mikä tahansa), +1 XP, seuraava tärppi samassa vedessä ×0,9 aika.
- **Naulakot:** Kalanaulakko (1 kala, taso 3) ja Palkintotaulu (3 kalaa, taso 6, puu 6 + rauta 2 + pihka 2). Paikka tähtäyksen mukaan. Laatan tiedot lähellä (4,5 m) katsottaessa.
  Seikkailijan nimi `flags.pname` (v3.29; ennen `flags.angler`), enintään 24 merkkiä.
- **Kalakirja:** lajisivulla syvyys + palkintolaatta (v3.83: vain koko kirjan parhaalla saaliilla – suurin "parempi kuin X % lajinsa kaloista"; otsikko "🏆 Paras saalis" + nimi jos asetettu, päivä, kello, paino, pituus, luokka, prosentti; korvaa sen lajin Arvokkain-rivit; naulakon laatassa kalastajarivi vain nimellä); sivu "Mikä vaikuttaa saaliiseen"; huhu 20 % vedelle tullessa (0,5 pv väli) → laji ilman kuvaa.
- **Kalastuspakki:** kyljissä enintään 8 viehettä/koukkua (2 / laji).
- **Virveli kädessä:** vasen käsi (toinen käsi vapautetaan), oikea IK kammelle, kampi 2,2 kierrosta/s × kelan nopeus kelatessa.

## v3.26 – lammet ja haku
- Kaikki kartan lammet ovat nimettyjä kalastusvesiä (myös pienet ja matalat). DEV-valikon kartan paljastus näyttää kaikkien vesien nimet.
- DEV-valikon esinehaku löytää yleissanoilla (esim. ase, kala, keitto) ja kategoriapainikkeilla, kuten repun ja rakennusvalikon haku.

## v3.25 – optimointi ja korjaukset
- Latauksen aikana näppäily ei tee mitään eikä anna virhettä.
- Intron usvapilvet liikkuvat koko ajan hiljaa kulkusuuntaansa.
- Ruoho piirretään vain näkyvään suuntaan; Ultralla kaukainen ruoho on kevyempää ja sitä on 30 % vähemmän. Ruohon päivitys ei nykäise.
- Valikoissa osoitin liikkuu sulavasti raskaillakin asetuksilla.
- Käsi ei nyi seinää tai esinettä vasten.
- Pelaajan hengitys- ja muut ihmisäänet ovat 20 % hiljempaa; hengästys loppuu heti veden alla ja kuollessa.
- Vesistön nimi näkyy vain kerran eikä uudelleen valikosta palatessa.

## v3.24 – leiri, savu ja vesistöt
- Hylätyssä leirissä on penkki jaloilla. Halkopino on aina teltan kylkeä vasten, muut esineet satunnaisesti nuotion ympärillä, eikä mikään ole päällekkäin tai ilmassa.
- Kun nuotio, grilli tai patanuotio sammuu, siitä nousee 10–20 s ajan savupatsas aarnipuiden latvoihin asti; tuuli vie savua sivulle.
- Vasara roikkuu vyöllä pienempänä ja tiiviisti selkää vasten.
- Vesistön ensimmäinen löytö näkyy isolla ("Vesistö löydetty"), myöhemmin rannalle tullessa vain nimi, sama nimi aikaisintaan 5 päivän päästä. Alueiden ja vesistöjen
  ilmoitukset tulevat vuorotellen.
- Uusi vinkki, kun eläin jahtaa: kyykyssä olet huomaamattomampi.
- Itsestään alkava tarkastelu loppuu, kun lähdet liikkeelle. Tähtäyspiste häipyy kuolinkamerassa.
- Ruoho ilmestyy kaukaa pehmeästi näkyviin (häipyy ja kasvaa), ei enää kerralla.

## v3.23 – kalakirja ja rakennusvalikko
- Kalakirjan sivua käännettäessä kuuluu kirjan avausääni hieman hiljempaa (−30 %). Kirja pysyy saman kokoisena käännön ajan.
- Rakennusvalikon tietoikkuna aukeaa 0,6 s:ssa, kun hiiri on osan päällä. Kun hiiri ei ole minkään osan päällä, ikkuna häipyy 10 s:n kuluttua.
- Rakennusikkuna on 15 % pidempi, joten tietoikkunaa ei yleensä tarvitse vierittää.

## v3.22 – kirves, ajoitus ja reppu
- Kirves ja hakku palaavat yksittäisen lyönnin jälkeen sivulle yhtenä sulavana liikkeenä (käsi ja kirveen kierto yhtä aikaa, 0,42 s), myös kun kestävyys loppuu kesken hakkuun.
  Jatkuvassa hakkuussa kirves vaihtaa puolta pienessä kaaressa.
- Grafiikan esiasetus ja ruudunpäivitys eivät muuta ajoitusta: iskutahti, viiveet, pehmennykset ja peliaika ovat samat kaikilla tasoilla (alle 20 FPS:llä osa-askeleet).
- Reppu avattuna tavallisesti on kangasta, ja vasemmassa alanurkassa on vetoketju. Työpenkiltä ja ahjolta avattuna tausta on työpisteen mukainen.
- Hautakiven risti on yksinkertainen risti. Tyhjällä kädellä tarkastellessa (F) hahmo ihmettelee ääneen useammin (30 %, viimeistään joka neljäs kerta).

## v3.21 – nappien ohjeet
- Päävalikon nappien selitysrivit näkyvät vain siihen asti, kun nappia on käytetty kerran. Asetukset › Ohjaus › Näytä valikon nappien ohjeet aina (oletus pois).

## v3.20 – intro ja vinkit
- Enter vahvistaa varmistusikkunat. Aloita seikkailu aloittaa ensimmäisen maailman yhdellä napsautuksella.
- Intro: usva näkyy alusta asti ja lipuu sivulta paikalleen; pilvet häipyvät vasta kun kamera on alhaalla. Ensimmäistä introa ei voi ohittaa, myöhemmin vain hiiren
  napsautuksella. Hahmo ei liiku latausruudun eikä intron aikana.
- Työkaluvinkit heti valmistuksen jälkeen; lyhyet vinkit katoavat nopeammin. Tasonimike näkyy repussa tasomittarin yläpuolella.

## v3.19 – valikon ulkoasu
- Päävalikon taustakuvissa vain neljä hiljaista ääntä: ukkosen salamat myrskykuvissa, ahjon alasin, nuotion tuli ja heinäsirkat. Äänet häipyvät pehmeästi ennen kuvan vaihtoa.
- Valikon napeissa jokaisella omat, himmeämmät puunsyyt; ruskeat valikot ja napit hieman tummempia, kevyt pyöreä liukuväri nurkkaan.

## v3.18 – pelattu aika ja valikon äänet
- **Asetukset › Profiilit:** alimpana pelattu aika yhteensä (tunnit, yksi desimaali). Laskee, kun peli on käynnissä; tauolla ja päävalikossa ajastin on pysähdyksissä.
- **Päävalikon taustakuvat:** myrskykuvissa myrsky ja ukkonen (salaman välähdyksen perään isku), muissa sopivat äänet: aallot, linnut, tuuli, susien ulvonta, karhu,
  hirvi, luolien ja kalmojen tunnelmat. Valikon napeissa epätasaiset puunsyyt, Aloita seikkailu -nappi rauhallisemmin.

## v3.17 – valikon taustaäänet
- Päävalikon Öinen leiri: nuotio kuuluu selvästi ja alkaa heti, kun kuva vaihtuu; heinäsirkat sirittävät usein (1–3,5 s välein). Kaikki taustakuvien äänet alkavat
  0,3–1,5 s kuvan vaihtumisesta.

## v3.16 – tasot ja nimikkeet
- **Tasot 999:** tasoon 30 kaikki ennallaan (palkinnot terveys/kestävyys/kantokyky), sen jälkeen XP-tarve kasvaa tasaisesti eikä palkintoja ole.
- **20 tasonimikettä** Haaksirikkoutuneesta (taso 1) Hiidenmaan legendaan (taso 999); taso 30 = Kokeneempi seikkailija. Nimike näkyy HUDissa ja edistymisessä (J).
- DEV: Ä-valikko sivuina (Yleiset, Aika ja sää, Pelaaja ja kartta, Kalastus, Animaatiot), Å-pikavalinnat ryhmittäin, pikakalastus (täppä + U).

## v3.15 – kalakirja
- **Kalastajan kirja** on kuin oikea kirja: aukeama, yksi kala sivulla piirroskuvineen, sivunumerot, sivujen kääntö (napit, nuolinäppäimet, sisällysluettelo).
- **Kalan arvo:** paino ja pituus verrataan lajin kaikkiin kaloihin → luokka Roskakala, Tavallinen, Hyvä, Harvinainen, Ennätysluokka, Legendaarinen, Ikijärkäle tai
  Maailmanennätysvonkale (hiiri luokan päälle: "parempi kuin X % lajinsa kaloista"). Saaliista ilmoitus: "Sait: Hauki 6,1 kg, 99 cm (Harvinainen) – katso kalakirjan sivu 5".
- **Toivekalat:** kolme toivetta (helppo, keskivaikea, vaikea), vaihtuvat 7 päivän välein, täytetystä XP:tä. Saavutukset: Toive täyttyi, Toiveiden kalastaja, Toiveiden täyttäjä,
  Vaikea toive, Kirja täynnä, Ennätyskala.
- **Tietosivut:** lajien osuudet vesityypeittäin, parhaat ajat ja sää, vieheet ja varusteet.
- **Kirja kädessä:** vasempaan käteen; vasen klikkaus avaa (oikea käsi tyhjä), K avaa aina. Pelkkä kirja on oikeassa kädessä (F-tarkastelu). Lukiessa kirja molemmissa käsissä.

## v3.14 – kalastusvarusteet
- **Kalastajan pöytä** (Viljely ja kalastus, taso 3, puu 6 + naru 2): E avaa – vavan osat vaihdetaan heti, ominaisuudet listana, yhdistelmät, perkaus ja pakin päivitys.
  Pöydän ääressä valmistetaan siimat, koukut, kelat, kohot, vieheet ja kalastuspakki.
- **Vapa = runko** (onki, kuparivapa +10 % isot kalat, hiidenvapa +20 %) + siima (pellava, jänne, punottu, hiidensiima – vahvempi kestää, mutta tärppää harvemmin) + koukku
  (pieni, iso, väkä) + kela (ei, kupari, hiisi) + koho (puu, korkki, hehku) tai viehe (9 kpl). Siima kuluu ja voi katketa; vanha ehjä osa palaa reppuun, kulunut siima heitetään pois.
- **Virveli** (kela + viehe): heitto 6–22 m (hiisikela 30 m), pidä vasenta kelataksesi, kala iskee kelatessa. Vieheillä parhaat kalat, vahvuudet ja heikkoudet (vesi, aika, sää, valo);
  eivät sovi pikkukaloille, voivat (hyvin harvoin) tarttua pohjaan matalassa – viehe ja siima menetetään.
- **Mato:** vapa kädessä E laittaa madon koukkuun. **Kalastuspakki** vasemmassa kädessä (paino 20 + sisältö, 12–24 paikkaa, vain kalastustarvikkeet, yksi kerrallaan):
  vasen klikkaus laskee maahan tai pöydän pakkipaikalle, E avaa, vasen nostaa. Siiman voi vaihtaa pakista kentällä (30 s).
- **Perkaus:** kalat → fileet (paistetaan) + perkeet (katiskan syötti, kuin kaksi matoa).
- Kala sätkii koukussa 3 s, osat näkyvät vavassa, uudet madot, ensimmäisestä ongesta juhlava ilmoitus.

## v3.13 – maailmat, äänet, Käynnissä-tila ja intro (Early Access 1.2)
- **Maailmoja 6** (3 × 2 korttia, ei vieritystä). Uusi maailma: napsautus = pieni ikkuna (nimi, opastus, Aloita), pidä pohjassa 0,6 s = aloita heti.
  Kortti: tuplaklikkaus = pelaa (tai jatka), pidä pohjassa 1 s = maailman tallennuskoodi leikepöydälle.
- **Pelaajan omat äänet** (askeleet, keho, toiminnot) kuuluvat monona keskeltä; ympäristön ja olentojen äänet 3D.
- **Käynnissä-tila:** päävalikon takana maailma on aito – nälkä, viholliset ja vahinko toimivat, pelaaja voi kuolla (valikko sulkeutuu).
- **Paras kuva (v4.83, ennen Ei optimointia):** Grafiikka › Sujuvuus, kaikille, myös moninpelissä: ulkonäön kevennykset pois ja kaikki piirretään tarkkana joka etäisyydeltä. Varmistus, kun laitetaan päälle. Muut asetukset säilyvät. Pelin säännöt eivät muutu.
- **Tarkennus katseeseen (BETA):** terävä vain katsottu kohta, kevyt sumennus muualla. Voimakkuus: Hento, Kevyt, Keski tai Vahva.
- **Ei toistuvaa kuviota (v4.72):** maan ja hiekan kuvio ei enää näy ruudukkona, tavallisessakaan pelissä.
- **Mega-tekstuurit (v4.72):** 22 kuviota ilman toistoa, luonnolliset värit (kuivaa ruohoa, multaa, soraa ja kariketta laikkuina), taivaan heijastus joka pinnassa karheuden mukaan, metalli kiiltää ja ruostuu, turkki, luu, iho ja
  kangas omilla pinnoillaan, pudonneet esineet mukana. Kivissä neljä kivilajia ja jokaisella oma muoto, malmeissa kiiltävät kiteet ja suonet. Tuli lepattaa, savu on pehmeää, kuutioiden tilalla sirpaleita ja pisaroita, vesi realistinen.
- **Giga-grafiikka (v4.72):** lisäksi valonsäteet puiden ja kukkuloiden välistä. **Peilikuva vedessä (v4.73)** on oma asetus Giga-rivin alla: oletuksena pois, koska se piirtää maiseman veden lähellä kahteen kertaan. Mikään näistä ei muuta törmäyksiä, osumia, määriä eikä pimeyttä.
- **Gigan lisäasetukset (v4.74, oletus päällä Gigan kanssa, jokainen erikseen pois):**
  - *Uudet olennot:* jokaisella eläimellä, hirviöllä ja pomolla oma malli (lihakset, turkki, luut, lohkareet), kiiltävät silmät, hehkuvat silmät niillä, joilla ne ovat, pomoilla omat hiukkaset, kylmässä hengityshöyry.
  - *Uudet luonnon ja esineiden mallit:* aluskasvit alueen mukaan (kukat, saniaiset, kanervat, jäkälä, kaislat, levät), lohkottu kivi ja veistetty puu rakennuksissa ja raunioissa.
  - *Puut ja metsä:* havu- ja lehtioksat oikeina oksina, saniaisia, heinää, varpuja ja sammalta; kaatuva puu pudottaa neulasia ja nostaa pölyn.
  - *Toiminnot:* puun sälöt, multa ja kivensirut pomppivat ja jäävät hetkeksi maahan, veri roiskuu ja kuivuu (sade huuhtoo), hautakivi nousee mullan keskeltä.
  - *Uusi vesi:* renkaat, läiskähdykset ja vana uijista, olennoista, nuolista ja pudotetuista esineistä (myös muiden pelaajien), sadepisarat pinnassa, valon kuviot pohjassa, valokeilat, hiukkaset ja värin vaimeneminen veden alla, elävä pinta myös alhaalta katsottuna.
  - *Uusi sää:* sadejuovat ja roiskeet, lätäköt ja märät pinnat (kastuu alle minuutissa, kuivuu parissa minuutissa), lumi- ja huurrepeite, aamu-usva, pilvet ja taivas säätilan mukaan, haarautuvat salamat, valonsäteet ja valoisuus vaihtelevat päivän ja kellonajan mukaan, lentävät lehdet, revontulet, tähdenlennot, hillitty sateenkaari sateen jälkeen.
  - *Uudet taisteluefektit (v4.75):* aseen vana ja kynsien kaari, osuma aineen mukaan (veri, luu, kivi, jää, mahla), torjunnan kipinät, nuolten vanat ja iskeytymät, palojäljet, liekit ja savu palavissa, kuolema aineen mukaan, tason nousu.
    Pomoilla voiman kerääntyminen ennen iskua, halkeamat ja paineaalto alueiskussa, lohkotut maapiikit ja lohkareet, ryntäyksen pöly, riimukehät, tulilinjan palojälki, raivo, nousu maasta ja kuolema. Varoitusrenkaat ja vahinkoalueet näkyvät samoina kuin ilman Gigaa.
  - *Uudet ulottuvuudet:* seinät, lattiat ja katot ladottu kosteista tiilistä ja kivistä, joilla on oikea koko ja syvyys (joka ulottuvuudessa omat), lohjennut kallio, tippukivet, elävä uloskäynti; ei vaaleita sumupalloja; tumma lattiausva, vilkkuvat silmät pimeässä, ohi liukuva varjo, variseva pöly, jäljet, ketjut, juuret ja jääpuikot.
  - *Kirkkaat päivät (v4.76):* osa päivistä on pilvettömiä tai puolipilvisiä ja aurinko on silloin kirkkaampi (vähintään yksi kumpaakin neljässä päivässä, sama kaikilla). Myrskyssä kaukaiset vuoret ovat tummia.
  - *Kuplat (v4.76):* pieniä, nousevat huojuen ja poksahtavat pinnalla. *Arkut, tynnyrit ja kiviosat* tarkkoina malleina (v4.83 myös puhelimessa kevennettyinä), suolla oikean näköiset lammet, metalli, nahka, puu, luu ja kristalli heijastavat omalla tavallaan.
  - *Haarniskat ja jouset (v4.76):* nahkatakissa saumat ja nyöritys, karhuntaljassa karvat, kuparissa yksittäiset suomut, raudassa taottu rintalevy, niitit ja rengasverho, Hiiden panssarissa lohkotut kivilaatat, joiden raoista hohtaa valo. Käsissä sormet. Suoja, paino ja osumat ennallaan.
  - *Kankaat ja esineet (v4.76):* paidassa, hihoissa ja housuissa aidot laskokset, villassa ja karhuntaljassa karvat, viitta laskostuu, sormet näkyvät myös ilman haarniskaa. Kädessä sorvattu kulho ja väreilevä vesi, nahkakantinen kalakirja, punottu naruvyyhti, oksainen nuija, soihdun rievut, kilvessä laudat ja takana kahva ja hihna.
  - *Liekit (v4.76):* nuotio, grilli, keittopata, soihdut, uunit, tulinuolet ja palavat olennot palavat elävällä liekillä, joka taipuu tuulessa ja juostessa. Nuotiossa lohkotut kivet, halot, tuhka ja hehkuva hiillos. Valo, lämpö ja sammuminen kuten ennen.
  - *Moninpeli (v4.76):* myös toisen pelaajan iskuista, hakkuusta, kaivamisesta, torjunnasta, juomisesta ja tasonnoususta näkyvät samat efektit.
  - Kaikki ovat vain ulkonäköä: ei törmäyksiä, ei poimittavaa, ei vaikutusta olentoihin, ja sama puhelimessa. Pois kytkettynä peli näyttää täsmälleen samalta kuin ennen.
- **Vesi (v4.74, kaikki tasot):** sukeltaessa ja noustessa näkymä ei välähdä, ja veden alta näkee pinnan läpi hieman ylös.
- **Juoksu ja miekka (v4.74):** kädet heiluvat juostessa kuten ennen hahmomalleja; miekan terä osoittaa leikkaussuuntaan (ylös–alas).
- **Mega-mallit (v4.71):** kaikilla malleilla on tarkempi versio, myös hahmolla, haarniskoilla, pomoilla, kaloilla ja kaikilla rakennusosilla. Säännöt ja osuma-alueet eivät muutu.
- **Ulkoasu (v4.81):** Grafiikka-sivulla neljä korttia kuvineen (Tavallinen, Mega-mallit, Mega-tekstuurit, Giga) ja ennen ja jälkeen -vertailu. Osat Tarkat säädöt -sivulla.
- **Perusasetukset Megan kanssa (v4.77):** Hiukkaset, Usva, Pilvet, Valonsäteet, Ruoho ja Yksityiskohdat säätävät myös Gigan omia efektejä ja kasveja.
- **Keskitalven juhla (v4.77, 20.12.–6.1.):** lumisade päävalikossa ja koristeltu kuusi lähellä aloituspaikkaa. Vain koriste.
- **Naishahmon äänet (v4.77):** luonnollisemmat, ilman robottimaisuutta.
- **Lisäoptimointi (v4.76, tietokoneelle v4.77, 7 astetta v4.78):** Grafiikka › Sujuvuus: liukusäädin Pois (oletus), Hyvin vähän, Vähän, Jonkin verran, Paljon, Hyvin paljon, Suurin (v4.79: nimi kertoo optimoinnin määrän; vasen reuna = tarkin kuva, oikea = nopein peli) sekä oma aste kuvan tarkkuudelle, etäisyyksille, kasveille, hiukkasille ja varjoille. Mikään tehoste ei sammu kokonaan. *Etsi sopiva* hakee asteen pelin aikana. Alhainen esiasetus keventää lisäksi hieman. Puhelimessa asteesta Jonkin verran ylöspäin 30 kuvaa sekunnissa. Muuttaa vain kuvaa.
- **Metsä Mega- ja Giga-grafiikassa (v4.78):** jokaisen puun tarkkuus etäisyyden mukaan, muiden puiden taakse jäävät kevyempinä tai pois kuvasta, kaukaiset lehdet pehmeinä. Törmäykset ja osumat ennallaan.
- **Malmikivet Mega- ja Giga-grafiikassa (v4.78):** kupari ja rauta kiiltävinä juonina kiven pinnassa, ei ulkonevia piikkejä.
- **Grafiikka-asetukset (v4.83):** **Grafiikka-sivu:** 1 Laatu (Low–Ultra, omat muutokset nimeltä ja palautusnappi), 2 Ulkoasu (Tavallinen, Mega-mallit, Mega-tekstuurit, Giga), 3 Sujuvuus (Automaattinen, Tasainen, Paras kuva sekä Megalle ja Gigalle Lisäoptimointi), 4 Säädä itse: Kuvan tarkkuus, Näkyvyys, Mallien tarkkuus, Pintojen tarkkuus, Varjot, Ruoho (vasen kevyin, oikea hienoin), Animaatiot ja FPS-näyttö. **Tarkat säädöt:** kaikki muut aiheittain ja haku. **Rasitusmittari (v4.79):** 0–100 %, vasen reuna = kevyimmät mahdolliset asetukset, oikea reuna = kaikki raskaimmillaan. Jokainen kuvaan vaikuttava asetus, Mega/Giga, Lisäoptimointi, kuvaefektit ja näytön koko ovat mukana. Mittari liikkuu heti, kun säädintä vetää.
- **Alkuvideo (v4.91):** uuden maailman alussa soi tarinan avaus (3 min 44 s) ennen latausruutua. Koko pelin ensimmäisellä maailmalla sitä ei voi ohittaa (painallus näyttää jäljellä olevan ajan), myöhemmin mikä tahansa näppäin, napsautus tai napautus ohittaa. Äänenvoimakkuus ja mykistys kuten pelissä. Jos video ei lataudu, peli alkaa ilman sitä.
- **Maailmavalikko (v4.91):** maailman kortissa on kuva, nimi, päivä, taso, viimeksi pelattu, kartta ja yksi nappi: Pelaa (yksinpeli) tai Isännöi (moninpeli). ⋯-napista: nimen vaihto, varmuuskopio leikepöydälle, siirto tai kopio toiseen listaan, moninpelissä pelaajat ja koodin vaihto, poisto varmistuksella. *Uusi maailma* -kortti kysyy nimen ja opastuksen; kortin pito 0,6 s aloittaa heti. Kortin pito 1 s kopioi varmuuskopion kuten ennen.
- **Paneelit (v4.91):** pitkät ohjeet ovat *Ohjeet*-kohdan takana ja pysyvät auki, jos ne avaa. Repussa näkyy *Käytössä nyt* (ase, kilpi, haarniska, nuolet). Rakennusvalikon korteissa on kuva osasta. Taso ja saavutukset näyttää nykyisen ja kolme seuraavaa tavoitetta, viisi lähintä saavutusta ja kolme seuraavaa tasoa; täydet listat avataan alta. Paneelin ollessa auki tavoite ja vihjeet väistyvät taustalta.
- **Asetusvalikko (v4.90):** Grafiikka-sivulla kolme valintaa näkyvissä (Laatu, Ulkoasu ja animaatiot, Sujuvuus ja FPS-näyttö), Säädä itse ja Tarkat säädöt avataan tarvittaessa. Äänissä ja ohjauksessa tavallisimmat ylhäällä, muut suljetuissa osioissa. Lyhyet valinnat ovat nappeja. Muutetun rivin vieressä on *palauta*. Yläreunan haku löytää jokaisen asetuksen kaikilta sivuilta, ja Enter vie ensimmäiseen.
- **Mallien vaihtuminen (v4.79):** Mega- ja Giga-taso alkaa valmistua heti, kun se valitaan (myös päävalikossa ja tauolla), ja Mega-sivu näyttää edistymisen prosentteina. Latausruutu odottaa mallien valmistumista enintään 20 sekuntia. Olento on aina kokonaan vanhaa tai kokonaan uutta mallia.
- **Grafiikan vaihto kesken pelin (v4.79):** kun malleja tai pintoja vaihtava asetus muuttuu tauolla, peliin palatessa näkyy tavallinen pyörivä latausrengas, kunnes kaikki uusi on ladattu (enintään 25 s). Yksinpelissä maailma on sen ajan paikallaan. Lyhyessä latauksessa rengasta ei näy. Moninpelissä peli jatkuu, ja ruudulla on vain pieni rengas. Sama rengas näkyy, jos siirtyminen luolastoon tai ulottuvuuteen kestää.
- **Pitkä lataus moninpelissä (v4.79):** jos isännän tai vieraan peli jumittuu latauksen ajaksi, kukaan ei putoa: muut odottavat jopa 45–60 sekuntia. Ilman ilmoitettua latausta hiljaisuusraja on 20 sekuntia.
- **Ruoho ja pinnat Megassa (v4.79):** Gigan kasvit näkyvät 1,5 kertaa ja tavallinen ruoho 1,35 kertaa kauempana kuin ennen, harvenevat reunaa kohti ja nousevat maasta pehmeästi. Pintojen kuviot häipyvät pitkällä liu'ulla ilman näkyvää rengasta.
- **Riimukivet (v4.85):** kiveen koskiessa hahmo laskee kätensä kiveen, neljä riimua syttyy alhaalta ylös ja teksti aukeaa noin sekunnin päästä. Kuolema tai poistuminen peruu lukemisen. Luettu kivi hehkuu kirkkaammin. Kaikki grafiikat, Mega ja Giga lisäävät hiukkasia.
- **Herääminen (v4.85):** sängystä nukkumisen jälkeen ja kuoleman jälkeen silmät aukeavat ja hahmo nousee makuulta (yhteensä 4,1 s). Sen aikana ei voi liikkua eikä lyödä, eikä hahmoon satu. Muut pelaajat näkevät nousun. v4.90: kuolinpaikan vedenalaiset efektit häviävät heti, ja nousu päättyy pehmeästi seisomaan.
- **Kylmän eleet ja säikähdys (v4.85):** kylmissään hahmo halaa itseään ja tärisee, myrskyssä suojaa kasvojaan ja salamaniskusta säpsähtää. Eivät hidasta eivätkä vaikuta osumiin.
- **Vuodenajat (v4.88, Mega ja Giga):** kesä, syksy, talvi ja kevät. Jokainen kestää 10 pelipäivää, ja seuraava tulee vähitellen 2 päivässä: koivut kellastuvat puu kerrallaan ja pudottavat lehtensä, ensilumi kertyy, lumi sulaa laikuittain ja uudet lehdet kasvavat. Talvella sade näkyy lumena. Vain ulkonäkö: ei vaikuta kylmään, sateeseen, kasveihin tai olentoihin. Kytkin: Asetukset › Tarkat säädöt › Vuodenajat.
- **Valopatsas (v4.87):** Kalmankehän alttarista nousee vihreä valo, kunnes Kalmanvartija on kaatunut. Näkyy nummella ja sen lähellä kaikilla grafiikoilla. Valon sisään voi kävellä, ja siellä on kuin sumupilvessä. Pahuuden herättäminen sytyttää valon uudelleen.
- **Purkaus (v4.87, Mega ja Giga):** pahuuden herättäminen räjäyttää kehältä pölypatsaan ja pölyaallon saaren yli. v4.90: patsaan valo osuu pölyyn, ja maassa etenee hehkuva valorintama. Ei vahinkoa.
- **Lautta (v4.87):** pelaajan lautta makaa merenrannan hiekalla. Sillä ei voi tehdä mitään; katsottaessa näkyy teksti "Sinut tänne tuonut lautta. Tulossa pian…".
- **Kultainen merisumu ja kimallus (v4.87, Mega ja Giga):** auringon noustessa ja laskiessa meren päällä on ohut kultainen usva ja aurinko piirtää veteen kimaltavan tien. Sateella ja pilvisellä heikompi. Usva ei tule maalle.
- **Kivikarhu (v4.86):** yksi saaren sammaleisista kivistä hengittää. Se herää, jos sen viereen kävelee tai ottaa seikkailijan säkin. Hiipien pääsee lähemmäs. Kaadetun karhun alla on kätkö, ja kaatamisesta saa saavutuksen "Kivi joka hengittää" (terveys +5). Ei näy kartalla. Uusi kierros palauttaa karhun.
- **Sudet kiven ympärillä (v4.86):** kun pelaaja on kiven päällä turvassa, sudet kiertävät kiveä jonossa 20–30 s ja kävelevät sitten 10 s poispäin. Alas tultaessa hyökkäys jatkuu.
- **Kalmot nousevat maasta (v4.86):** Kalmannummella käsi puhkaisee mullan ensin. Kesto sama kuin ennen (2,5 s), Megassa ja Gigassa lisää multaa ja pölyä.
- **Poron vihreät silmät (v4.86, Mega ja Giga):** yöllä Kalmannummella ja sen reunoilla. Vain ulkonäkö.
- **Pomot Gigassa (v4.84):** neljällä pomolla omat, kokonaan uudelleen muotoillut mallit: kivijätti Kalmanvartija, pakkasen kuningatar Jäätär, kuivunut kuningas Kalmaherra ja juurista kasvanut Aarnihirviö. Vain ulkonäkö: iskut, osumat ja nopeudet eivät muutu. Kuuluu asetukseen Uudet olennot.
- **Karvat, viitat ja kaulat Gigassa (v4.84):** kaula kaartuu, kun eläin laskee päänsä. Pitkät karvat, sammal ja riekaleet roikkuvat alaspäin asennosta riippumatta.
- **Low ja Tavallinen (v4.93):** Laatu-säätimen Low ja Low+ sekä Ulkoasun Tavallinen ottavat pois myös Mega- tai Giga-grafiikan, kuvan efektit ja raskaat lisät. Valikko kertoo, mitä lähti, ja *Ota takaisin* palauttaa ne. Medium–Ultra eivät koske niihin.
- **Uudelleenlataus (v4.93):** kun grafiikka on vaihtunut tai samalla sivulla on jo pelattu, maailmaan meno lataa sivun oikeasti uudelleen ja jatkaa suoraan valittuun maailmaan. Vanhat mallit ja kuviot eivät jää muistiin.
- **Katkennut peli (v4.93):** jos selain tai puhelin sulkee pelin kesken, sama maailma aukeaa itse viimeisestä tallennuksesta ja grafiikka kevenee portaan. Kolmannella kerralla 10 minuutin sisällä avautuu päävalikko ja grafiikka on Low. Jos puhelin sulki pelin taustalla, grafiikka pysyy ennallaan.
- **Puhelimen rajat (v4.93):** auringon varjot enintään 3072 ja tulien varjot 512, sään äänet ladataan vasta kun niitä tarvitaan, automaattitallennus minuutin välein.
- **Animaatiot (v4.81/v4.90):** Automaattinen (Gigassa realistinen, Mega-malleissa ja -tekstuureissa hillitty, muuten pelin omat), Pelin omat, Hillitty, Realistinen, Elokuvamainen. Vain ulkonäkö: osumat, nopeudet ja ajoitus eivät muutu. Moninpelissä jokainen näkee oman valintansa. **v4.93:** myös pelin omissa askelissa tukijalka on maassa, hyppy ja kyykky vaihtuvat pehmeästi ja tikkailla kädet kiipeävät vuorotellen. Jalat, polvet ja kädet väistävät kivet, seinät, puut ja tukit kaikissa vaihtoehdoissa.
- **Taistelun animaatiot (v4.90, Realistinen ja Elokuvamainen):** isku lähtee jaloista ja lantiosta, neljä eri miekaniskua vuorotellen, keihäällä pisto, nyrkeillä suorat lyönnit. Lähellä vihollista hahmo ottaa taisteluasennon. Osumassa terä pysähtyy hetkeksi, ja siitä lentää kipinöitä tai siruja kohteen mukaan. Koskee omaa hahmoa, muita pelaajia ja aseellisia olentoja. Vahinko ja ajoitus ovat samat kaikilla animaatioilla.
- **Eläinten askellajit (v4.90, kaikki grafiikat):** käynti, ravi ja laukka vauhdin ja eläimen koon mukaan. Tassut eivät liu'u maassa. Animaatioasetus lisää painon, maaston muodon ja katseen.
- **Mallien tarkkuus (v4.81):** Kevyt, Kevyehkö, Normaali, Tarkka, Erittäin tarkka, Paras. Vaikuttaa puihin, kiviin, kasveihin, rakennuksiin, olentoihin, maastoon ja varjoihin.
- **Lumi (v4.81/v4.89, Mega ja Giga):** lumisade peittää koko maailman hitaasti ja tasaisesti: ensin ohut huntu, sitten valkoinen maa, puut, kivet ja katot, ja noin kolmen minuutin sateen jälkeen paksu hanki. Hanki on kolmiulotteinen (enintään 25 cm), ja pelaajat ja olennot jättävät siihen jäljet, jotka uusi lumisade täyttää. Katon alla ja palavan tulen ympärillä ei ole lunta. v4.90: hangella ei ole näkyvää reunaa, vaan se ohenee tasaisesti tavalliseksi lumeksi. Lumi sulaa 1–3 päivässä. Vain ulkonäkö: ei hidasta eikä vaikuta osumiin. Moninpelissä lunta on kaikilla yhtä paljon. Muilla grafiikoilla lumi näkyy vuorilla kuten ennen.
- **Yöt (v4.81, Giga):** kuusi erilaista tähtitaivasta, tähdenlentoja ja usvakuvioita alueittain. Sama yö kaikilla pelaajilla.
- **Ulottuvuuksien valot (v4.81, Giga):** kaukaiset soihdut valaisevat kevyesti jo kaukaa, lähellä varjoineen.
- **Veden alla (v4.81):** näkyvyys noin 6–13 m, syvemmällä vähemmän.
- **Lataukset (v4.81):** ulottuvuuteen ja takaisin ruutu on musta, kunnes kaikki on valmista (enintään 60 s). Uuden maailman ilmakuva on valmis, kun se alkaa.
- **Vasara (v4.81):** vyölenkissä lantiolla, heilahtaa liikkuessa.
- **Vioittunut tallennus (v4.80):** jos tallennuksessa on viallinen kohta, vain se jätetään pois ja muu maailma avautuu.
- **Latausruudun vinkit (v4.79):** jokaisessa latausruudussa on "Tiesitkö?"-vinkki. Myöhemmästä sisällöstä kertovat vinkit näkyvät vasta, kun pelaaja on jo nähnyt asian itse.
- **Pororeki (v4.78, 20.12.–6.1.):** lentää kirkkaana yönä kerran taivaan yli, kaikilla pelaajilla yhtä aikaa. Vain koriste.
- **Filmirae (v4.77):** hento, elävä rae ilman toistuvaa kuviota. Pimeässä enemmän, valoisassa paikassa vähemmän (v4.79). **Hahmon vaihto (v4.77):** hahmo näkyy samoilla malleilla ja pinnoilla kuin pelissä.
- **Giga-grafiikka puhelimella (v4.71):** maailma tarkentuu lähimmästä kauimpaan vähän kerrallaan; tavallinen malli näkyy, kunnes tarkka on valmis.
- **Häikäisy (v4.71):** 1,5 × vahvempi, ja syttyy heti, kun astut varjosta aurinkoon tai käännyt kohti aurinkoa. Puun tai seinän takana oleva aurinko ei häikäise. Väliä vähintään 3,5 s.
- **Intro (v4.71):** kamera kaartaa pehmeästi hahmon taakse horisontti suorassa (3 s). Pidempi ja pehmeämmin hidastuva syöksy, kamera laskeutuu ohuiden usvakerrosten läpi, 3D-pilvet kaikilla esiasetuksilla.
  Tarkat säädöt › Alkukuva ja valikko: *Käytä 2D-pilviä intron alussa*, *Intron usva ja pilvikerrokset pois* (oletus pois, eivät kuulu esiasetuksiin).
- **Suolammet** syntyvät nyt oikein (ruutana, suonsilmä, suutari); isoista soisista järvistä saa myös suokaloja. Kalastuksen tilastot: `docs/testit/KALASTUS_SIMULAATIO.md`.

## v3.11–v3.12 – intron pilvet
- Matalilla esiasetuksilla (Low–Medium+, heikosti High) intron yläkamerassa piirtoraja on liikkuvien, peittävien pilvien alla (95 m korkeudella): saari näkyy pilvien aukosta,
  pilvet hajaantuvat ja häipyvät kameran syöksyessä. Maan tasolla vain kevyt usva.

## v3.10 – maailman lataus
- Latausruudun lopussa lähimaailma piirretään valmiiksi (pelikamera + intron puoliväli, varjostimet käännetty), joten intro ei lataa näkyvästi. Intron yläkamerassa puut
  kaukomalleina ja ruoho piilossa yli 30 m korkeudelta; laatu nousee asetusten mukaiseksi laskeutuessa.
- Asetukset › Ohjaus › Ammattilaisille ja vertailuun › **Vanha maailman lataus (v3.09)**: vanha tapa vertailuun (vaihto lataa pelin uudelleen, peli tallennetaan).

## v3.09 – maailmalista
- Maailmat-näkymässä pelissä oleva maailma: kirkas kultainen ääriviiva + "Pelaat nyt". Kun peli ei ole käynnissä, viimeksi pelattu maailma: vaalea ääriviiva + "Viimeksi pelattu".

## v3.61 – loppujakso, lopputekstit ja Kalmanummen parantuminen
- **v4.00:** Musiikkilista: kun peli on läpäisty (Kalmanvartija kaadettu ja lopputekstit katsottu loppuun tai ohitettu, missä tahansa maailmassa), Asetukset › Äänet ja musiikki -sivun alaosaan tulee **Musiikit**: kaikki pelin kappaleet ryhmittäin. Toista/pysäytä ja kelaa 20 s taakse tai eteen; yksi kappale kerrallaan, samat häivytykset ja äänenvoimakkuus kuin pelin musiikissa. Kun kappale loppuu tai pysäytetään, musiikki jatkuu tavalliseen tapaan (keskeytynyt kappale kohdastaan). Pomotaistelu ja muut tapahtumat keskeyttävät kuuntelun. DEV-tilassa lista näkyy aina.
- **v3.99:** Korjaus vasaralla maksaa saman kaikilla laitteilla (tietokone F, puhelin Korjaa-nappi): hinta = rakennusosan materiaalit × puuttuva kunto, pyöristettynä ylöspäin, vähintään 1 kutakin; ulottuma ja zoomin rajat samat. Ero on vain käyttöliittymässä.
- **v3.99:** Puhelimella kaikki ikkunat (reppu, rakentaminen, arkku, kalastajan pöytä, kalakirja, sulatusuuni, keittopata, Taso ja saavutukset, ilmoitukset, kartta) mahtuvat näytölle. Kalakirja näyttää aina aukeaman, täyttää näytön korkeuden ja pienentää sivun tekstiä mahtumaan (loput voi vierittää sormella); sulkuruksi on kirjan kehyksessä sivujen yläpuolella.
- **v3.98:** Mallien päällekkäiset pinnat eivät enää välky (esim. juhlapöydän liinat, ovet, ikkunat, kalusteet, haarniskojen koristeet, metson pyrstö): peli erottaa samassa tasossa olevat osat muutaman millimetrin verran. Kohopenkin kivireunuksessa joka toinen kivi on hieman matalampi.
- **v3.97:** Rakennusten korjaus (vasara + F / puhelimella Korjaa) kohdistuu tähtäimen osoittamaan osaan. Vaurioitunut kohde saa ääriviivan (kulta = korjattavissa, punainen = aineet puuttuvat), ja ohjerivillä näkyy nimi, kunto ja korjauksen hinta (vaurion osuus rakennusaineista, vähintään 1). Puhelimella Korjaa- ja Pura-napit näkyvät, kun tähtäin osoittaa rakennusta, myös ilman valittua rakennusosaa.
- **v3.96:** Puhelimella pomon terveyspalkki on noin 70 % tietokoneen koosta ja heti yläreunan nappien (Reppu, Lisää, Valikko) alla. Tietokoneella ennallaan.
- **v3.95:** Ongella (vapa ilman kelaa) ei kuulu kelausääniä (veivaus, jarru): vain heitto, koho veteen ja siima poikki sekä kalan omat äänet. Virvelin (kela) äänet ennallaan.
- **v3.94:** Hylätyn leirin istuinhirrelle voi istua (kaksi paikkaa). Istuessa ei näytetä kehotetta; nousu E:llä, Käytä-napilla, liikkeellä, hypyllä tai puhelimella napautuksella. Istu-vinkki näkyy vain, kun katse osuu istuinpaikkaan (säde t·0,05 + 0,14 m kamerasta).
- **v3.93:** Kyykkytähtäimen viivasto on oma kerroksensa HUDin ulkopuolella, joten se on näytön keskellä kaikilla selaimilla (myös iPhonen Safari) HUD-koosta riippumatta.
- **v3.92:** Puhelimella repun ja arkun esineitä voi **raahata sormella**: veto ruudusta siirtää koko pinon sormen nostokohdan ruutuun (sivulle veto ei koskaan puolita; puolitus = pito ilman liikettä). Jousi kädessä kyykyssä yläreunaan tulevat napit **Tähtäin** (tyyli, kuten Z tietokoneella) ja **Vilkku** (vilkkuminen, kuten X).
- **v3.91:** Jousen kyykkytähtäimen lentorataviivasto ja keskitähtäin ovat näytön keskellä kaikilla laitteilla ja HUD-koon asetuksilla (ennen puhelimella siirtyneenä vasemmalle ylös).
- **v3.90:** Tasolla 35 tai myöhemmin aukeavat **esineohjeet** (nyt Kalmanuhri) ovat tuntemattomia ennen tasoa 35: eivät näy valmistuksen haussa, välilehdillä, ehdotuksissa eikä J-paneelin tasolistassa (rakennusosat näkyvät kuten ennen). Tasolta 35 ne näkyvät lukittuina oman tasonsa merkinnällä. J-listassa tason 35 rivi on ennen sitä "??? – jotain outoa paljastuu". Istuessa toimintakehote oli "Nouse" (v3.94 poistettu: ei kehotetta).
- **v3.89:** **Hiiden koetukset** – tasolta 35 paljastuu 20 outoa/vaikeaa tehtävää (J-paneeli; tarinan jälkeen tehtäväruudussa lähin): Kivettynyt (seiso liikkumatta 5 min, 2 500 XP), Pyörremyrsky (100 katsekierrosta paikallaan, 1 500), Pihkametsän kylväjä (10 pihkapuun siementä, 5 000), Pihkakuningas (150 pihkaa, 4 000), Paastoaja (3 vrk syömättä, 4 000), Karhunpainija (karhu nyrkein, 6 000), Hylkeen keuhkot (10 s veden alla ja elossa pintaan, 2 000), Saaren kiertäjä (ui 2 km, 3 500), Pilvien yllä (korkein huippu, 2 000), Taivastikkaat (oma rakennelma 25 m maan yllä, 4 000), Hiiden hiipijä (kyykyssä 1 km, 3 000), Heinäsirkka (1 000 hyppyä, 2 500), Puolukkasuu (25 puolukkaa samana päivänä, 2 000), Laumankaataja (3 sutta 30 s:ssa, 5 000), Kuolematon (10 vrk, 6 000), Kömpelö kantaja (läikytä vesikulho 15×, 1 500), Myrskyn metsuri (40 puuta samana päivänä, 3 500), Ukonilman onkija (3 kalaa myrskyssä, 4 000), Kilpimuuri (300 m kilpi ylhäällä, 3 000), Yön vartija (25 kalmoa ulkona yöllä, 5 000). Laskenta alkaa paljastumisesta. **Istuminen:** Tuoli (taso 2, puu 4 + naru), puupenkki ja selkänojapenkki: E istuu, E/liike/hyppy nousee vapaalle puolelle (ensin sille, jolta istuttiin). **Uni:** musta ruutu pysyy 2 s. **Pahuuden herätys:** vartijan voiton jälkeen tasoilla 40, 80, 150, 250, 400, 600, 800 ja 999 Kalmankehän alttarille uhrataan Kalmanuhreja (työpenkki, taso 40; kierroksen numero kpl) → kaikki pomot heräävät (×1,5, ×1,7, ×1,8, sitten +10 %/kierros terveys ja isku), portit lukkoon, Jääavain uuteen arkkuun, ulottuvuudet uusina, tyhjät arkut täyteen, tarina alusta; harmaa aalto alttarilta ja saari himmenee, kunnes vartija kaatuu. Herätetty pomo antaa 2 000–8 000 XP × kerroin. Lopputekstit voi ohittaa toisesta kerrasta (nappi/Esc).
- **v3.88:** tason 30 jälkeen (kun tasopalkinnot loppuvat) aukeaa 5 tason välein hienompi kaluste: juhlapöytä (35), selkänojapenkki (40), kanervaruukku (45), juhlakilpi (50, seinälle), juhlaryijy (55, seinälle), astiakaappi (60), kantele telineessä (65), Hiidenhirven sarvet (70, seinälle), Ukon kivipatsas (75) ja Hiidenkarhun talja (80). Tasolla 85 aukeaa sankarin laatta seinälle: siinä lukee pelaajan nimi, nimike ja taso, ja se päivittyy itse. Tasoilla 90, 100 ja 110 oman panssarin voi koristella repussa (panssari › Koristele): turkisreunus (työpenkki), riimukoristeet (ahjo) ja kultakoristeet (ahjo). Jokainen koristelu näkyy hahmossa ja antaa 5 % lisää suojaa; nimessä näkyy ✦. Koristelu säilyy pudotettaessa ja tallennuksessa.
- **v3.87:** maahan pudonneet esineet (joilla ei ole omaa 3D-mallia) näkyvät umpinaisina, kuvakkeen muotoisina kappaleina: etu- ja takapinta kuvakkeena, reunoilla tummempi sivupinta. Ne heittävät varjon ja ovat kevyempiä piirtää kuin aiemmat kerrostetut tasot. Kalustoon 5 uutta sisustusesinettä: astiahylly (taso 2, seinälle), kangaspuut (3), kantele (3, seinälle), hirvensarvet (4, seinälle) ja Tapion veistos (5).
- **v3.86:** päävalikossa logon ja riimujen alla läpinäkyvä vesileimamerkintä **BETA 1.0** ja sen alla pienellä "Selviytymispeli · versio X" (Early Access -lätkä poistettu). Uudet kappaleet: *Niityt ja lehdot* (rantaniitty, koivulehto, ripaus kankaalle ja hietarannalle) ja *Aarnimetsän yö* (vain öisin; kun pomon kukistanut pelaaja palaa ulottuvuudesta hämärissä, kappale alkaa 60 %:n todennäköisyydellä). Kalastus: kelan veivaus ja jarrun räikkä ovat saumattomia silmukoita (veivaus vain kelatessa, räikkä kun siima luistaa jarrusta, purskeina nykäisyissä), heitot = huitaisu, mato ja vaihdot = hiljainen käden pyyhkäisy, koho/viehe loiskahtaa veteen (hiljenee etäisyyden mukaan, sävelkorkeus vaihtelee), rannalta karkaava kala polskahtaa veteen, ensimmäinen saalis hiljaisempi ja tummempi. Meren syvyydessä veden alla (yli 3 m, ei järvissä) kuuluu satunnaisesti kaukainen valaan ääni (40–110 s välein). Kalusto: 5 uutta koristetta – ruokapöytä (taso 2), puupenkki (2), varpuruukku (3), seinäkilpi (4, seinälle) ja seinäryijy (5, seinälle).
- **v3.80:** Kalmansaarilla on 3 sisävettä (2 järveä ja suolampi), joten kaikki 18 kalalajia, kalastustavoitteet ja "Kirja täynnä" onnistuvat myös siellä. Pelattu aika tallentuu minuutin välein sekä tauolla, poistuessa ja automaattitallennuksessa. Kaadetut puut, kivet, malmit ja poimittavat eivät uusiudu 3 m lähemmäs pelaajan jälkiä (maassa olevat esineet, haudat, kaivettu tai korotettu maa, polut, istutetut taimet, tukit) eivätkä pelaajan viereen.
- **v3.79:** jos portin avain on kadonnut kokonaan ja sen lähde on jo käyty (varareitti), portti aukeaa itsestään (15 s sisällä) ja näyttää avoimelta. Kehittäjätila aukeaa julkaistussa pelissä vain asetusten salasanalla (`?dev=1` vain omalla koneella).
- **v3.78:** punainen virheruutu piiloon napauttamalla/klikkaamalla sitä 4 kertaa 2 s:n sisällä (uusi virhe tuo sen takaisin); "Peli ei käynnistynyt" vasta, kun lataus on ollut 25 s jumissa, ja se poistuu itsestään pelin käynnistyessä. Valikossa Early Access 1.4.
- **v3.77:** ulottuvuuden kertavinkki tulee 15 s portista tulon jälkeen; kuolinruudun pomon armosääntö (n/3) näytetään vasta, kun samalle pomolle on kaaduttu 2 kertaa.
  (v4.55 moninpelissä oma sääntö: jokainen pelaaja 2 kertaa, laskuri näkyy jo 1. kaatumisesta; yövinkki kertoo moninpelin unisäännön.)
- **v3.76:** Kalmanvartijan kaaduttua sää selkenee täysin (pilvet, sade, pilvipäivä, pilvimatto) samaan tahtiin kuin kello kelautuu keskipäivään; selkeää keskipäivällä.
- **v3.75:** rakennusvalikossa I lukitsee tietoikkunan vain, kun hakukenttä on tyhjä eikä aktiivinen ja hiiri on kortin päällä; muuten I kirjoittaa hakuun.
- **v3.74:** välisoitto (6,6 s, ~6 dB hiljempi, fadet 0,8/1,5 s) päättyy suoraan Enkel Melodin alkuun ilman taukoa; lopputekstien kappaleiden väli 3 s; ennen välisoittoa 11,4 s hiljaisuutta; kokonaiskesto 4:43.
- **v3.73:** lopputekstien välisoitto (`music/raw/tapahtumat/valisoitto.mp3`, enintään ~15,7 s) soi The Turning Wheelin ja Enkel Melodin välisen 16,5 s:n tauon keskellä
  (15 s:n kappaleella 0,75 s taukoa kummallakin puolella); ilman kappaletta tauko on hiljainen.
- **v3.72:** lopputekstien musiikki: lopputekstit (0:00–1:44), tauko 1,5 s, The Turning Wheel (1:46–3:44), hiljaista 16,5 s, Enkel Melodi (4:01–4:40) ajoitettuna niin,
  että siitä on 9 s jäljellä, kun kiitokset ja tekijänoikeudet pysähtyvät (4:31). Kokonaiskesto 4 min 40 s.
- **v3.71:** lopputekstien alkukappale rullaa 1/3 nopeudella ja kiihtyy sitten 6 s:ssa pehmeästi (kokonaiskesto 280 s ennallaan). Kalmanvartijan kuolemassa valo
  kasvaa pomosta 1,6 s:sta alkaen, ja kun ruumis repeää ilmassa (5,6 s), kaikki on hetkessä valkoista; valkoinen häipyy 30 s:ssa. Samasta hetkestä nummi paranee
  40 s:n häivytyksellä (usva puolittuu, harmaus pois, maa vihreäksi) ja kukat nousevat 30 s:ssa. Kelaus keskipäivään alkaa 6 s:n kohdalla.
- **v3.70 muutokset:** Kalmanvartijan musiikki alkaa sirpaleiden asettamisesta alttarille; viimeisessä vaiheessa (alle 50 %) myrsky; kuollessa selkeä sää, ruumiin noustessa maailma
  sokaistuu lähes täysin valkoiseksi (97 %, 0,5–2,8 s) ja palaa normaaliksi 15 s:ssa; valkoisen alla nummi paranee 3,5 s:ssa ja kellonaika kelautuu keskipäivään (3,5–10 s, pehmeä
  nopeuskäyrä, vain kellonaika). Parantuneella nummella harmaus on poissa ja usva puolet entisestä. Lopputekstit: 196 tehtävää / 75 ryhmää (karsittu ~30 %), nopeus 1/3 (96,5 px/s
  720p:llä), kesto 280 s; musiikki lopputekstit → The Turning Wheel → Enkel Melodi (265 s, vain kokonaan ehtivät), sitten 15 s hiljainen loppukortti.
- **Pelin loppu:** Kalmanvartijan ensimmäinen kaatuminen Kalmankehällä (ei DEV-luotu). Heti kun pomon terveys loppuu: pelaaja kuolematon (`ENDG.god`, myös putoaminen ja nälkä), eikä mikään
  valikko, paneeli, tauko, Esc, E-toiminto, ilmoitus, aluebanneri tai vinkki aukea; peliä ei tallenneta (poistuminen → pomo on latauksessa taas maan alla).
  Ilmoitukset jonossa ja näytetään pelin jatkuessa (ei keräysviestejä).
- **Voittokappale** (~53,6 s) soi pelissä; pelaaja voi kerätä saaliit. Samalla Kalmanummi paranee 20 s: usva ja harmaus häviävät, maa vaalenee tummanvihreäksi, ruoho vihertyy
  ja alttarin ympärille kasvaa 950 kirjavaa kukkaa (2–21 m, alttarilta ulospäin). Pysyvä (`flags.moorHeal`).
- Kappaleen loputtua: hallinta pois, maailma pysähtyy ja häipyy mustaan (3 s). **Lopputekstit** = lopputekstien kappale (104 s) + 15 s, ei ohitettavissa: mustavalkoinen kuva, valokiilat ja pöly
  koko ruudulla, pieni HIIDENMAA-logo listan yläpäässä, keskellä pieni suomenkielinen teksti (otsikot Cinzel, nimet EB Garamond, otsikko 2 px nimiä isompi), isot välit (osastojen välissä n. 12 riviä; saman tehtävän nimet allekkain).
  22 osastoa, 92 ryhmää ja 287 tarkkaa tehtävää (v3.69; v3.63: 1–4 nimeä tehtävää kohden, samaan aiheeseen liittyvät tehtävät tiiviisti peräkkäin, ryhmien välissä n. 4 riviä), 192 nimeä, keksityt kansainväliset nimet (kiinalaiset muodossa “Kutsumanimi” merkit (pinyin)). Sivuilla 23 mustavalkoista pelikuvaa + pelaajan 3 omaa kuvaa nousevat
  hitaammin kuin teksti. Lopussa "Suurimmat kiitokset: Sinulle" (v4.57: aina, ei seikkailijan nimeä). Automaattitallennus 4 s ennen loppua.
  v3.69: logon alla ennen tekijöitä kappale (kiitos pelaajalle + yksi virke tarinan synnystä); tehtävien perässä pieni lyhenne (SFX, ADR, AD, DP, DIT, VFX, UI, QA …); osasto
  Kamera ja valaisu; elokuvatuotannon tehtävät (apulaisohjaajat, kamera-assistentit, jälkiäänitys, M&E-miksaus …). Viimeisenä kiitosten alla tekijänoikeudet: © 2026 EricStudios ja
  KSPK-Tech, kaikki oikeudet pidätetään, luvaton kopiointi kielletty, fiktiolauseke ja kolmannen osapuolen lisenssit (three.js, fontit); rulla pysähtyy niin, että molemmat näkyvät.
- Sitten musta 2,5 s → HIIDENMAA-logo esiin 4,5 s, näkyvissä 3 s, häipyy 6,5 s → häivytys takaisin peliin 3,5 s → kuolemattomuus pois → voittoruutu "Hiidenmaa on vapaa" → jonon ilmoitukset.
  10 s pelin jatkumisesta muistutus, jos pomon saaliita on yhä keräämättä. Pomon saaliit pysyvät Kalmankehällä loppujakson ja muistutuksen ajan (v3.64; arvoesineiden
  tavallinen 60 s hukkasääntö alkaa vasta sen jälkeen). Voittokappale alkaa aina pomon kaatuessa (v3.64).
- **Kuvakaappaukset:** peli ottaa itse 3 kuvaa / maailma (selaimen IndexedDB): 4 min pelin jälkeen ja 9 min välein, sitten vanhin vaihtuu 30 min välein. Vain päivällä ulkona, ei paneelia
  eikä vihollisia 20 m sisällä. Puuttuvat korvataan valmiilla kuvilla.
- **Puhelin (v3.66):** HUD on samankokoinen vaaka- ja pystyasennossa; olentojen terveyspalkit ovat olennon kohdalla myös loven puolella.
- **Mykistys (v3.66):** mykistysnappi ja Asetukset › Äänet pois hiljentävät kaikki äänet heti (yhteinen pääsolmu), myös jo soivat taustaäänet.
- **Musiikki:** lyhyessä introssa päävalikon oma kappale alkaa juuri ennen logoa (v3.66; varmistus latauksen puolivälissä) (v3.65: pitkän intron teema soi ensin valikossa loppuun, päävalikon kappale sen jälkeen;
  iPhonella kappaleet ja taustaäänet vaihtuvat ilman uutta kosketusta, estetty ääni alkaa seuraavasta kosketuksesta). Intron teema vain pitkässä introssa (1 s ennen logoa); lyhyessä introssa ei musiikkia. Intron logo
  näkyy 1 s pidempään ja häipyy 1 s hitaammin (pehmeät käyrät). Satunnaisesti soivat kappaleet: alle 10 min sitten soinut ×0,12 todennäköisyys, alle 25 min ×0,45, alle 45 min ×0,8.
- DEV Ö › Kalmanvartija: Lopputekstit (esikatselu) ja Paranna nummi / Nummi harmaaksi.

## DEV-työkalut (vain DEV-tilassa)
- Ä = DEV-valikko. Isot napit alussa (v1.92): Kuolemattomuus, Lento (alkaa heti), Seinien läpi, Lukitse aika ja sää, Näkymätön (v2.15: olennot eivät huomaa sinua, lyönti suututtaa), Pysäytä maailma
  (vain pelaaja liikkuu), Terveys täyteen. Lisäksi sää, aika, terveys, kylläisyys, pienet täpät, esinehaku, kartta.
- v3.08 **Ilmaiset materiaalit** (`DEVF.free`): rakentaminen, valmistus, korjaus, päivitys ja pataruoat ilman aineita (aineita ei kuluteta).
- V pohjassa = 10× kävelynopeus, lennossa 6× lentonopeus (vaaka ja pysty).
- Ö = olennot ja pomot (v1.91): luo minkä tahansa olennon 3 m eteen (pomot nousevat herätysanimaatiolla), siirry ulottuvuuspomon huoneeseen tai
  ulottuvuuden portin eteen, elvytä kukistettu pomo, Kalmankehään. Apuväline: pomohuoneen ääriviiva seinien läpi (huoneen reuna, varaetäisyyden
  ympyrä, pomon paikka) ja reittiviiva (v1.92: valkoinen nauha lattialla lyhintä reittiä pomohuoneeseen, seinien läpi). DEV-luodut pomot eivät
  kirjaa voittoa eivätkä merkitse ulottuvuutta kukistetuksi.
