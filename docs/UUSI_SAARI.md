# Toinen saari – suunnitelma kaukaista tulevaisuutta varten

> **Vain suunnitelma. Mitään tästä ei ole toteutettu, eikä toteutusta aloiteta ennen kuin käyttäjä pyytää.**
> Kirjattu 25.12.2026 (peli v4.79, moninpeli m0.37). Kohta **PÄÄTETTY** = käyttäjän aiempi päätös (kehitysmuistio › Ideajono › C ja vastaukset 8 ja 10).
> Kaikki muu on **ehdotusta**, jonka voi vaihtaa vapaasti. Kysymykset käyttäjälle ovat kohdassa 11.

## 1. Lyhyesti

Kun Kalmanvartija on kaadettu, Kalmankehälle aukeaa portti toiselle, paljon suuremmalle saarelle. Pelaaja vie mukanaan hahmonsa ja reppunsa, mutta
aloittaa rakentamisen alusta uudella rannalla. Vanha saari säilyy sellaisenaan, ja sinne voi palata milloin tahansa.

**PÄÄTETTY:**
- Nykyiseen karttaan ei tehdä isoja muutoksia.
- Kulku Kalmanvartijan kukistamisen jälkeen **alttarin portaalista**.
- Saari on **3× nykyistä isompi** ja vaihtelee seedin ja karttavalinnan mukaan.
- Uusia biomeita, puita, metsiä, kasveja, luolia (myös jääluolasto ja tunturijärvet), työpistemuunnelmia ja tekemistä.
- **Vene, laituri ja pilkkiminen** tulevat tälle saarelle, eivät nykyiselle.
- DEV: portaali auki suoraan / siirto saarelle.
- Ennen aloitusta kysytään 10 kysymystä.

**Suositus tärkeimpään tekniseen valintaan:** toinen saari on **oma maailmansa samassa tallennuksessa**, ja matka tehdään latausruudun läpi. Peruste kohdassa 3.

## 2. Mitä pelaaja kokee (ehdotus)

**Nimi:** *Kaukomaa* (muut ehdokkaat: Pohjola, Ukonsaari, Utuluoto). Kaukomaa ei lupaa tiettyä säätä eikä pientä kokoa.

**Teema:** Hiidenmaan tarina kertoo kuolleista ja mullasta. Kaukomaan tarina kertoo **valosta ja taivaasta**. Revontulet ovat sammuneet, ja saaren sisäosa on ikuisessa
kaamoksessa. Rannikolla on päivä ja yö kuten ennen. Mitä syvemmälle sisämaahan kuljetaan, sitä lyhyempi päivä on. Pelaaja sytyttää sammuneet
**revontulivalkeat**, ja jokainen niistä palauttaa valon omalle alueelleen. Muutos näkyy kartalla ja taivaalla.

**Eroaako se tarpeeksi?** Tämän taulukon on pidettävä paikkansa, muuten saari on vain "sama uudestaan":

| | Hiidenmaa | Kaukomaa |
| --- | --- | --- |
| Eteneminen | yksi ketju, avain kerrallaan | 3 valkeaa vapaassa järjestyksessä, sitten loppu |
| Liikkuminen | jalan | jalan **ja veneellä** (joet, järvet, saaristo) |
| Vaara | yö | **etäisyys rannikosta** (kaamos, kylmä) |
| Koti | yksi tukikohta | tukikohta rannalla + kevyet välileirit |
| Kohteet | luolat erillisinä tiloina | osa luolista käveltäviä maaston paikkoja, osa omia tiloja |
| Palkinto | hiidenkivi-varusteet | uusi varustetaso + saarelle jäävä pysyvä muutos (valo palaa) |

**Ensimmäiset 30 minuuttia:** portti → valkoinen valo → laituri hylätyllä rannalla → riimukivi kertoo teeman → lähellä turvallinen niemi, puuta ja kalaa →
rikkinäinen ruuhi korjattavaksi → ensimmäinen valkea näkyy horisontissa mustana tornina.

**Pelin kulku:** 1. ranta ja ruuhi → 2. saaristo ja joki (uudet raaka-aineet) → 3. kolme valkeaa (kosteikko, tunturi, jäätikkö), kussakin luola ja vartija →
4. kaamoksen sydän → 5. loppupomo **Kaamoksenhaltija** → revontulet palaavat → rauhan aika ja uudet kierrokset.

### Biomit (7 uutta, vanhoista mukaan niitty, koivulehto ja ranta)

| Biomi | Tunnelma | Uutta | Vaara |
| --- | --- | --- | --- |
| Hylkyranta | tuulinen, hylkyjä ja laitureita | ajopuu, tervas, köysi | vähäinen |
| Saaristo | luotoja, matalikkoja | merikalat, linnunmunat, merilasi | meren sää |
| Jokilaakso | virtaava leveä joki, lehdot | saarni, savi | karhut, virta |
| Lettosuo | hehkuvat sienet, sumu | suomalmi, hohtosammal | uppoaminen, suon olennot |
| Kelometsä | hopeanharmaat kuolleet männyt | kelopuu (kova) | varjot, hämärä päivälläkin |
| Kurutunturi | rotkot, tunturijärvet, silta | kvartsi, nieriä ja harjus | putoaminen, tuuli |
| Jäätikkö | railot, sininen jää | ikijää, tähtirauta | kylmä, liukkaus (`iceAt`) |

### Uutta tekemistä tärkeysjärjestyksessä

1. **Veneet** (3 kokoa, **PÄÄTETTY**): ruuhi 1 hlö, soutuvene 2 hlö + arkku, haapio 3 hlö + purje. Rakennetaan rannalla, rantautuu, voi työntää, keinuu aalloissa (`waveAt`).
2. **Laituri ja pilkkiminen** (**PÄÄTETTY**): avanto kirveellä, rautapilkki on jo pelissä.
3. **Revontulivalkeat:** saaren suurin näkyvä palkinto. Pohjana Kalmanummen parantuminen (`healTick`).
4. **Köysi:** kiinteä köysitikas ja köysisilta kuruihin rakennusosina. Ei heiluvaa fysiikkaa.
5. **Välileiri:** pieni kota, joka toimii herätyspaikkana mutta ei korvaa kotia.
6. **Työpistemuunnelmia:** tervahauta (vene ja köysi), kivisorvi (kvartsi), jääahjo (tähtirauta).

### Olennot ja pomot

- Noin 8 uutta olentoa. Mallit laatikoista ja kartioista nykyisen kolmiorajan mukaan (CLAUDE.md), tarkat mallit vain Mega/Gigaan.
- Kolme valkean vartijaa, joilla jokaisella on **eri tapa taistella**: vesi (veneestä tai rannalta), korkeus (kuru, jousi), jää (liukuminen).
- Kaamoksenhaltija: taistelun aikana sytytetään neljä pientä tulta, ja valossa haltija on haavoittuva. Ei siis pelkkä suurempi terveys.
- Jokainen pomoisku käyttää `bossTgts`:ää alusta asti, jotta moninpeli toimii.

### Varusteet

Hiidenkivi-varusteet pysyvät hyvinä rannikolla. Uusi taso (tähtirauta) noin 25–30 % parempi. **Hiidenmaan pomoja ei nosteta**, joten uusilla varusteilla vanha saari
helpottuu – se on palkinto, ja uudet kierrokset (`cycK`) hoitavat haasteen. Varusteita ei saa vaatia saarelle pääsyyn, vain taso (ehdotus 30) näytetään suosituksena.

## 3. Tekninen perusratkaisu

Nykyisessä koodissa saari on rakennettu **latauksen yhteydessä**: `MAP`, `SEED`, `HGT`, `LOC` ja solmut ovat vakioita. Kartan vaihto on jo nyt sivun uudelleenlataus (`switchMap`).

| Vaihtoehto | Hyvää | Huonoa | Arvio |
| --- | --- | --- | --- |
| **A. Oma maailma, matka latausruudun läpi** | sama tapa kuin kartan vaihto nyt, vain yksi saari muistissa, vanha saari ei voi rikkoutua | matka kestää latauksen verran, vieraat yhdistävät uudelleen | **suositus** |
| B. Molemmat samaan isoon karttaan | ei latausta | 4× maasto ja solmut aina muistissa, puhelimet eivät jaksa, vanhat tallennukset muuttuvat | ei |
| C. Saaren vaihto lennossa ilman uudelleenlatausta | nopein matka | vakiot muuttujiksi yli 20 tiedostossa, vanhan saaren kaikki verkot vapautettava oikein | myöhemmin, jos A tuntuu hitaalta |
| D. Ulottuvuus (`REALMS`) | valmis porttirunko | ruudukkoon tehty sisätila: ei maastoa, vettä, säätä eikä biomeita | ei saarelle, kyllä sen luolille |

### Mitatut luvut (25.12., kartta 0, testikone) ja arvio 3× saarelle

"3× isompi" tulkitaan **maa-alaksi**. Leveys kasvaa silloin noin 1,73-kertaiseksi. (3× leveys olisi 9× pinta-ala, mikä ei ole realistista.)

| | Nyt | 3× maa-ala (laskettu) |
| --- | --- | --- |
| `HALF` | 350 m | noin 606 m |
| Maata | 0,29 km² | noin 0,87 km² |
| Korkeusruudukko | 351² = 123 000 | 607² = 368 000 |
| Korkeuksien laskenta | 88 ms | noin 260 ms |
| Kasveja ja kiviä (`nodes`) | 10 046 | noin 30 000 |
| Kävely laidalta laidalle (4,6 m/s) | 2,5 min | 4,4 min |

Suurin riski on solmujen määrä, ei maasto. `CHN` on 10 × 10 ruutua: isommalla saarella ruutu olisi 121 m nykyisen 70 m sijaan, jolloin karsinta huononee. Siksi saarella `CHN` 17.

### Koodin kohdat, joihin saari osuu

| Kohta | Laajuus nyt | Mitä tehdään |
| --- | --- | --- |
| `HALF`, `GN`, `HGT` | 129 / 36 / 34 viittausta, enintään 11 tiedostoa | arvot kartan määrittelystä (`MAP.half`), vanhoilla kartoilla täsmälleen 350 |
| `LOC` (Hautakumpu, Kalmankehä …) | noin 100 viittausta, 23 tiedostoa | paikat, joita saarella ei ole: `hasLoc(k)`-ehto. **Työläin kohta** |
| `biomeAt`, `BIOMES`, `SPAWN`, `GRASS_BIOMES`, `terrCol`, `MUS_BIO`, `FR_BIO`, äänten pinnat | 16 tiedostoa | uusi biomi vaatii rivin jokaiseen – tarkistusrivi, joka huomaa puuttuvan |
| `seaBorder` | raja 365…640 m kiinteinä lukuina | suhteessa `HALF`iin |
| `DUN` (900, 900) ja ulottuvuudet siitä itään | saari kasvaa niitä kohti | siirto saarella kauemmas tai testi, etteivät ne näy eivätkä osu mereen |
| Kameran piirtoraja 1000 m | riittää nyt | tarkista horisontti ja `horizonBand` |
| Kartta (`MAPC` 1 px/m, sumu 4 m) | 700 px | 1 212 px, toimii; zoomausrajat uudelleen |
| Kasvien ja kivien sijoittelu (resources.js), löytöpaikat `SITE_DEFS`, kivikot `STASHES`, leirit | arvonta `HALF`in mukaan | määrät pinta-alan mukaan, ei vakioina |

## 4. Tallennus

Yksi maailmapaikka sisältää molemmat saaret. Muoto `v` 13 (luonnos):

```text
{ v:13, isl:'hiisi'|'kauko',      missä pelaaja on
  P, inv, pelaajan flags,         yhteiset, kulkevat mukana
  …nykyiset maailmakentät…,       aktiivinen saari, sama muoto kuin nyt
  muut:{ hiisi:'<pakattu>' } }    lepäävä saari pakattuna
```

- **Pelaajan ja maailman liput erotetaan** listalla `NCH_PF` (netchar.js): moninpeli on jo jakanut ne. Sama lista molempiin, ei toista kopiota.
  Tarkista erikseen `disc`, `runes` ja `bio`: ne ovat listalla pelaajan omia, mutta kuuluvat silti tiettyyn saareen.
- **Oma saarikohtainen siemen** `seedMix`istä, jotta samasta maailmasta tulee aina sama Kaukomaa.
- **Vanha tallennus (v ≤ 12)** luetaan Hiidenmaana ilman muutoksia. Kaukomaa syntyy vasta ensimmäisellä matkalla.
- **Uudempi tallennus vanhassa pelissä:** `loadData` ei nyt tarkista, onko `v` tuntematon. Vanha välimuistissa oleva peli lukisi saaritallennuksen Hiidenmaana ja tallentaisi sen
  rikki. **Suoja ("Päivitä sivu") on julkaistava ennen v13:a**, omassa pienessä erässään.
- **Tila:** iso maailma (600 rakennusosaa, 2 000 kaadettua puuta) on 69 000 merkkiä, pakattuna 10 600. Selaimen tila on noin 5 miljoonaa merkkiä, ja yksinpeli jakaa sen.
  Lepäävä saari pakattuna mahtuu hyvin. Matkalla tarkistetaan, että kirjoitus onnistui, **ennen** sivun uudelleenlatausta.
- **Matka on kirjanpidollinen tapahtuma:** tallennus luetaan takaisin ja verrataan ennen siirtymää. Jos selain sulkeutuu kesken, pelaaja on aina täsmälleen yhdellä saarella.

### Aika lepäävällä saarella

Vain yhtä saarta lasketaan kerrallaan. Päivien numero (`dayN`) on yhteinen, joten viiden päivän kivet uusiutuvat luonnostaan. Nuotiot, uunit, padat ja pilaantuminen
**pysähtyvät** lähtöhetkeen. Näin pelaaja ei koskaan menetä mitään poissaolon takia. Pellot ja taimet kasvavat vain sen saaren öistä, jolla nukutaan.

### Vaaranpaikka: arvoesineiden laskenta

`valuableCensus` palauttaa kadonneet avaimet ja sirpaleet 15 sekunnin välein laskemalla ne nykyisestä maailmasta. Jos avain jää toisen saaren arkkuun, se näyttää kadonneelta ja
**monistuu**. Ratkaisu: `countAll` lukee myös lepäävän saaren arvoesineet (tallennetaan pieni yhteenveto matkalla), tai arvoesineitä ei voi viedä portista.
Tästä tulee oma testi ennen kuin portti avataan pelaajille.

## 5. Moninpeli

Isäntä laskee yhden maailman, joten **kaikki ovat samalla saarella**. Kaksi saarta yhtä aikaa vaatisi kaksi simulaatiota isännältä, eikä puhelin jaksa sitä.

- **Matka yhdessä**, sama sääntö kuin nukkumisessa: portti aukeaa, kun kaikki elossa olevat ovat sen luona. Isäntä saa vahvistuksen, muut ilmoituksen.
- Ennen siirtymää `netBusy` ja jokaisen hahmon tallennus isännän rekisteriin (`NCHR`).
- Isännän huone säilyy uudelleenlatauksen yli jo nyt (`netSess`). Vieras lataa uuden kartan samalla tavalla kuin liittyessään (`hmo_netjoin`).
  Uutta: viesti `{t:'isl'}`, jotta vieras tietää odottaa eikä putoa valikkoon. `NET.ending=true` ennen tarkoituksellista uudelleenlatausta (KORJAUKSET 207).
- Myöhemmin liittyvä tulee aina sille saarelle, jolla isäntä on.
- Poissa oleva (`NAW`) pelaaja ei estä matkaa. Hänet katkaistaan ja hän palaa samaan maailmaan uudella saarella, laiturin luo.
- Hautakasat pysyvät omalla saarellaan. Ennen matkaa varoitus: "Hautakasasi jää tälle saarelle."
- **Vene moninpelissä:** isäntä omistaa veneen paikan, soutaja lähettää ohjauksen. Matkustajan paikka lasketaan veneestä, ei omasta sijainnista (muuten tärisee).

## 6. Suorituskyky

- Kaukomaa käyttää samoja karsintoja (`CHN`, `terrLodTick`, `NGEO_LOW`, `mergeStatics`). Uusia raskaita tehosteita vain Gigaan.
- **Raja ennen julkaisua:** Low-esiasetus puhelimella enintään 15 % hitaampi kuin Hiidenmaalla samassa paikkatyypissä, latausaika enintään 1,5×.
- Jos raja ei täyty, pienennetään ensin solmujen tiheyttä sisämaassa (jäätikkö ja kuru ovat luonnostaan paljaita), sitten saaren kokoa (2,5×).

## 7. Äänet, musiikki ja kuvat

**Ääniä ei generoida** (pysyvä sääntö). Claude tekee vain kansiot, paikkamerkit ja listan, käyttäjä tuo äänet. Tarvitaan arviolta 8 olentoryhmää, vene (airot, purje, runko),
jään ja joen pinnat, kahden tai kolmen biomin tunnelma sekä musiikki rannikolle, kaamokseen, vartijoille ja loppupomolle. Saari toimii myös ennen ääniä (varaäänet `VARAANI`, `PL_ALIAS`).

## 8. Toteutus vaiheittain

Jokainen vaihe on oma PR, ja peli toimii jokaisen jälkeen kuten ennen. Vaiheet 1–6 ovat vain DEV-tilassa, kunnes saari on pelattava.

| Vaihe | Sisältö | Valmis, kun |
| --- | --- | --- |
| 0 | Kysymykset (kohta 11), tämän suunnitelman päivitys, uudemman tallennuksen suoja | käyttäjä on vastannut |
| 1 | Koko kartan määrittelystä, `hasLoc`; **ei näkyvää muutosta** | kaikki testit ja `seedtest` täsmälleen kuten ennen |
| 2 | Tallennus v13, kaksi saarta, matka DEV-napilla tyhjälle saarelle | 100 edestakaista matkaa ilman eroja, monistustesti |
| 3 | Maasto, biomit, kasvit, kartta | 6 seediä: paikat maalla ja saavutettavissa |
| 4 | Vene, laituri, pilkkiminen | vene ei jää jumiin eikä mene maan läpi, myös 5 FPS |
| 5 | Olennot, raaka-aineet, varusteet, työpisteet | tasapainotaulukko muistioon |
| 6 | Valkeat, luolat, vartijat, loppupomo | saaren läpipeluu alusta loppuun testissä |
| 7 | Moninpeli: matka yhdessä, vene, pomot | `nettest`iin saariosio, 3 pelaajaa |
| 8 | Portti auki pelaajille, tarina, Mega/Giga-mallit, äänet | käyttäjä testannut tietokoneella ja puhelimella |

**Aloita vaiheista 1 ja 2.** Ne ovat näkymättömiä mutta ratkaisevat, onko koko ajatus turvallinen. Jos vaihe 2 ei onnistu luotettavasti, sisältöä ei kannata vielä tehdä.

## 9. Testit, jotka saari tarvitsee

- `tools/saaritesti.mjs`: matka edestakaisin, tallennuksen vertailu, selaimen sulkeminen matkan jokaisessa vaiheessa, vanhat tallennukset v1–v12, täysi levytila.
- Monistus: jokainen arvoesine reppuun, arkkuun, maahan ja hautakasaan kummallakin saarella → määrä sama matkan jälkeen.
- `seedtest.mjs` saarelle: valkeat, luolat ja laituripaikat saavutettavissa jalan tai veneellä.
- `full157`, `megatest`, `puhdastesti` ja `osatesti` myös Kaukomaalla, ja **Hiidenmaan tulosten on pysyttävä samoina**.

## 10. Riskit

| Riski | Seuraus | Torjunta |
| --- | --- | --- |
| Tallennus rikkoutuu matkalla | koko maailma menee | luku takaisin ennen siirtymää, automaattinen varmuuskopio (`bkMake`) ensimmäisellä matkalla |
| Avaimet monistuvat tai katoavat | eteneminen rikki | kohta 4, oma testi |
| Puhelin ei jaksa | iso osa pelaajista ulkona | rajat kohdassa 6 mitataan jo vaiheessa 3 |
| `LOC`-viittaus paikkaan, jota ei ole | peli kaatuu saarella | `hasLoc` ja tarkistusrivi |
| Työ paisuu | ei koskaan valmis | ensin 3 biomia ja 1 valkea; loput vasta, kun se on hauska |
| Tuntuu samalta kuin ennen | turha työ | kohdan 2 taulukko tarkistetaan vaiheiden 3 ja 6 jälkeen |

## 11. Kysymykset käyttäjälle ennen aloitusta

Suluissa ehdotus, jota käytetään, jos vastaus on "sinä päätät".

1. Nimi? (Kaukomaa)
2. Teema: kadonneet revontulet ja kaamos? (kyllä)
3. Tarkoittaako "3× isompi" pinta-alaa? (kyllä, leveys noin 1,7×)
4. Otetaanko reppu mukaan kokonaan, osittain vai ei ollenkaan? (kokonaan; rakennukset jäävät)
5. Mitkä biomit ovat pakollisia ja mitkä turhia? (ensin hylkyranta, jokilaakso, kurutunturi)
6. Onko eteneminen vapaassa järjestyksessä? (kyllä, kolme valkeaa)
7. Saako saarelle ennen Kalmanvartijaa tai ennen tiettyä tasoa? (ei ennen vartijaa; taso vain suositus)
8. Pysähtyykö vanha saari poissa ollessa? (kyllä)
9. Moninpelissä matka aina yhdessä? (kyllä)
10. Tuleeko saari vain Onlineen vai myös yksinpelin repoon, ja mikä iso versio? (vain Online, versio 4.0)

## 12. Mitä nyt EI tehdä

Ei koodia, ei valmistelevia muutoksia, ei uusia kansioita eikä paikkamerkkejä. Uudet saari-ideat lisätään tähän tiedostoon.
