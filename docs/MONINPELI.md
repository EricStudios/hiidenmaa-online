# Hiidenmaa Online – moninpelin suunnitelma

Tämä repo (`EricStudios/hiidenmaa-online`, julkinen) on Hiidenmaan moninpeliversio. Se alkoi kopiona yksinpelin
reposta (`EricStudios/hiidenmaa`, versio 4.42 = Hiidenmaa 1.0, 15.12.2026), historia mukana. Yksinpelin repo pysyy ennallaan.
Tähän peliin tulee valikkoon kaksi tapaa aloittaa maailma: **Yksinpeli** (kuten ennen) ja **Moninpeli**.

Suunnitelma on tehty 14.–15.12.2026 yhdessä käyttäjän kanssa. Pysyvät päätökset on merkitty **PÄÄTÖS**.

## Tila

| Vaihe | Sisältö | Tila |
| --- | --- | --- |
| 0 | Erotus yksinpelistä (omat tallennukset `hmo_`, tuonti, osoitteet) | valmis (v4.43) |
| 1 | Prototyyppi: pelaajat näkevät toisensa + Yksinpeli/Moninpeli-valikko ja maailmalistat + chat | valmis (v4.44 m0.01, chat v4.45 m0.02, hallinta v4.46 m0.03) |
| 2 | Yhteinen maailma | valmis (v4.47 m0.04) |
| 3 | Olennot ja taistelu | valmis (v4.48 m0.05; valikot, pysyvä koodi ja DEV moninpelissä v4.49 m0.06; PvP, tehosteet muille, aggro 1 s ja Kalmanvartija v4.50 m0.07) |
| 4 | Pelaajakohtainen tila | valmis (v4.51 m0.08) |
| 5 | Hautakumpu, ulottuvuudet, portit, ulottuvuuspomot, alttari | valmis (v4.52 m0.09) |
| 6 | Nukkuminen, loppujakso, kierrokset, pomomusiikki vieraalla, yhteyden palautus | valmis (v4.53 m0.10) |
| 7 | Yhteispelin työkalut: pelaajat kartalla, pelaajalista, yhteyden viive, PvP-asetus, potkaisu | valmis (v4.54 m0.11) |
| 8 | Tilannekatsaus, QR + liittymislinkki, reiluus pelaajamäärän mukaan (saalis, terveys), karttamerkki, mykistys, hylätyt kasat | valmis (v4.57 m0.14; QR-ulkoasu ja kartan nuoli v4.58 m0.15) |
| 9 | Varmuuskopiot ja hahmorekisteri isännälle, siirtokoodi | valmis (v4.61 m0.18) |
| 10 | Poissa-tila (taustalla / lukossa: isäntä laskee vahingon, 20 s → katkaisu, tönäisy, äänet), paluu samaan paikkaan ja tilaan, hautakasojen näkyvyys, elävä seisonta muille (High+), pomomusiikki ja salamat yhtä aikaa | valmis (v4.62 m0.19, v4.63 m0.20) |

### AVOIMET – tehtävä seuraavaksi (kirjattu 17.12., käsitelty v4.57)

Merkitse kohta tehdyksi (~~yliviivaus~~ + versio), älä poista. Uudet avoimet kohdat listan loppuun.

**A. Testivirheet v4.56-ajosta – ~~tehty v4.57~~:** 1. ulottuvuuspomon kaato: satunnainen (isku voi jäädä isännän lyöntitahdin `NM_HIT_RATE` rajaan) →
testi lyö uudelleen. 2.–3. vapa ja roikkuva kala: testin vika (virveli vie molemmat kädet, pakki riisui vavan) → vapa ja pakki erikseen. 4. sankarin laatta:
testin vika (vieras rakensi yli `NW_BUILD_R` 16 m päähän, isäntä hylkäsi oikein) → etäisyydet korjattu. 5. onkirivi: 3 → 6 uusintaa. Peliin ei tarvittu muutoksia.

**B. Käyttäjän pyynnöt – ~~tehty v4.57~~:** 6. ~~QR-koodi + liittymislinkki~~ (`js/netqr.js`, luettu QR-lukijalla). 7. ~~Lopputeksteissä aina "Sinulle"~~.
8. ~~Vaihe 8 tilannekatsaus~~ (ks. Vaihe 8). 9. ~~Mobiili~~ (linkki, chat, valikot, QR testattu puhelinemulaatiolla). 10. ~~Arvotavarat pelaajamäärän mukaan~~
(pomon saalis pelaajittain + varaus, hiidenkivi × pelaajat; avaimet yksittäisinä). 11. ~~Ylipaino ja lisävahingot~~ (sama sääntö, ei muutoksia).
12. ~~Pomon terveys liittyjän mukaan + kierros~~ (heti liittyessä, `cycScale` säilyy).

**C. Ideajono – ~~käsitelty v4.57~~:** ~~karttamerkki~~, ~~chat-mykistys~~, ~~hylätty hautakasa~~ (1 h), ~~isännän tallennus siirroista~~, ~~pomomusiikki
vieraalla~~ (toimi jo), ~~uusiutumisjono vieraan tilassa~~ (korjattu). **Ei tehty (PÄÄTÖS):** anto-/kauppaikkuna – pudotus maahan + varaus riittää, suora siirto
vaatisi kaksivaiheisen kirjanpidon (kopioriski).

**Uudet avoimet (v4.57):** QR myös vieraalle ("kutsu kaveri"); isännälle näkymä hylätyistä hautakasoista; kun kaikki on testattu oikeilla laitteilla,
käyttäjän päätös: onko moninpeli "valmis" (ks. Vaihe 8 › Valmis / puuttuu).

**Tilanne 23.12. (v4.65 m0.22):** hahmon mukautus (`look`-viestit, look.js), nimettömät liittyjät, muiden uinti, kalastus ja F-tarkastelu (poses.js, ei uusia jatkuvia viestejä), valvominen ja
olentomäärät pelaajittain (isäntä laskee). Neljän pelaajan testi OK, isännän lähetys paikallaan noin 3 kt/s yhdelle vieraalle. Grafiikka-asetukset (myös Mega-grafiikka) eivät vaikuta sääntöihin eivätkä verkkoon.

**Tilanne 17.12. (v4.64 m0.21):** käyttäjän pyynnöt v4.59–v4.64 tehty (roskakori, aika, poissa-tila, varmuuskopiot, hahmorekisteri, pystyasennon ilmoitus,
elävä seisonta, pomomusiikki ja salamat yhtä aikaa, tilat paluussa, palavan olennon valo, chat 20 viestiä + rulla, pomot: terveys ≥ 2 pelaajaa, +15 % nopeus, ryntäys kohteeseen ja sen jälkeen lähin). Käyttäjä testaa itse; laajat testit (tarkistus, nettest, full157) vain pyynnöstä.
Avoimina yllä olevat (QR vieraalle, hylättyjen kasojen näkymä, valmis-päätös).

## Maailmalistat ja valikko (PÄÄTÖS 15.12.2026, käyttäjän toive + yleinen käytäntö)

Käyttäjä: "saa valita, haluaako yksinpeliin vai moninpeliin, vanhojakin maailmoja voi avata moninpeliksi milloin haluaa, moninpelit tallentuvat
eri kohtaan ja ne voi erikseen poistaa tai siirtää". Ratkaisu noudattaa yleistä käytäntöä (isännöi oma maailma / liity koodilla, vieraan hahmo erikseen):

- **PÄÄTÖS:** päävalikossa kaksi nappia: **Yksinpeli** (entinen Maailmat, 6 paikkaa ennallaan) ja **Moninpeli** (oma näkymä).
- **PÄÄTÖS: moninpelimaailmoilla oma lista** (6 paikkaa, avaimet `hmo_mp_save_<i>` + `hmo_mp_slots`, save.js `curList` 'mp'). Isäntä tallentaa
  moninpelimaailman sinne kuten yksinpelissä (automaattitallennus, Tallenna nyt). Vieras ei tallenna mitään omiin maailmoihinsa.
- Moninpeli-näkymä: **Nimesi** · **Liity peliin** (koodi) · **Moninpelimaailmat** (Isännöi, Nimeä, Yksinpeliin = siirto takaisin, Poista,
  Uusi moninpelimaailma) · **Tuo yksinpelistä** (jokaisen yksinpelimaailman Siirrä tai Kopioi) · Lisäasetukset (yhteyspalvelin).
- **Vanhan maailman avaaminen milloin tahansa:** pelissä yksinpelimaailmassa Moninpeli-näkymässä "Avaa tämä maailma moninpeliin" → Siirrä
  (sama maailma siirtyy moninpelilistalle) tai Kopioi (yksinpelin maailma jää ennalleen, peli jatkuu kopiossa). Kumpikin avaa pelin heti.
- **Isännöi** = maailma latautuu ja peli aukeaa itsestään (myös jos sivu latautuu uudelleen toisen kartan vuoksi: `hmo_nethost`).
  Jos isäntä vaihtaa maailmaa tai siirtää sen yksinpeliin, moninpeli sulkeutuu ja vieraat palaavat valikkoon.
- **PÄÄTÖS (käyttäjä 16.12., v4.49): jokaisella moninpelimaailmalla oma pysyvä koodi** (meta `.code`, net.js `netWorldCode`). Kaveri liittyy aina
  samalla koodilla (viimeisin koodi säilyy hänen kentässään). Koodi näkyy maailmakortissa; **Uusi koodi** (kortissa tai pelin aikana) vaihtaa sen
  pysyvästi, vanha lakkaa toimimasta (pelissä olevat jatkavat). **Lukitse** estää uudet liittyjät. Kopio saa oman koodin. Jos yhteyspalvelin pitää
  koodia vielä varattuna (kaatumisen jälkeen), samaa koodia yritetään `NET_ID_TRIES` kertaa `NET_ID_WAIT` välein, sitten tilapäinen koodi (ei tallenneta).
- **Poisto:** maailman, jossa pelaat juuri nyt, voi poistaa vasta toisesta maailmasta tai valikosta ilman avointa peliä (käyttäjä 16.12.: ok).
- **v4.49 näkymä samaan teemaan kuin Yksinpeli:** yläosa kahtena lohkona (Nimesi | Liity kaverin peliin / oma huone), maailmakortit merkkeineen
  (Pelaat nyt / Auki / Viimeksi pelattu / DEV käytetty), koodi kortissa, napit 2 × 2, tuplaklikkaus = Isännöi, Tuo yksinpelistä -kortit.
- Moninpelin oma versionumero **m0.xx** näkyy versionumeron perässä (käyttäjä 15.12.; v4.44 = m0.01) ja nousee joka erässä.

## 1. Lähtökohdat (miksi näin)

- **PÄÄTÖS: peliä ei kirjoiteta alusta uudelleen.** Koko peli (noin 16 000 tiivistä riviä: tekoäly,
  fysiikka, sää, rakentaminen, kalastus, pomot) pyörii selaimessa ja on sidottu three.js:ään ja DOM:iin.
  Pelin siirto palvelimelle olisi käytännössä uusi peli ja veisi kuukausia.
- **PÄÄTÖS: isäntämalli.** Maailman luoneen pelaajan selain (isäntä) pyörittää maailmaa kuten yksinpelissä:
  olennot, saaliit, rakennukset, kellonaika ja sää. Vieraat lähettävät isännälle oman liikkeensä ja
  pyyntönsä ("lyön puuta 4123", "rakennan tähän seinän"), isäntä tarkistaa ja kertoo tuloksen kaikille.
  Verkosta tuleva viesti ei koskaan muuta vapaasti kenenkään tilaa.
- **PÄÄTÖS: ei omaa palvelinta, ei kuukausimaksua.** Yhteys selainten välillä suoraan (WebRTC,
  kirjasto **PeerJS**). Peli itse on GitHub Pagesissa kuten yksinpelikin. Ainoa ulkopuolinen palvelu on
  PeerJS:n ilmainen yhteydenavauspalvelin (0.peerjs.com), joka vain auttaa selaimia löytämään toisensa;
  pelidata ei kulje sen kautta.
- **Tavoite käyttäjälle:** pelaaminen ilman IT-taitoja. Ei asennuksia, ei palvelimen ylläpitoa:
  avaa linkki → Moninpeli → Luo peli → kerro koodi kaverille. Jos jokin palvelu joskus lakkaa toimimasta,
  sen voi vaihtaa asetuksesta (kohta 7) ilman koodimuutoksia.
- **Repon etusivu (README)** on julkaisusivu kuten yksinpelissä (käyttäjä 16.12.): pääkuva `docs/kuvat/banneri-online.jpg`, Pelaa nyt, lyhyt tarina, kuvat,
  ohje yhdessä pelaamiseen ja maininta kehitysversiosta. Ei ominaisuuslistoja, lukumääriä eikä ohjausta (kehitysmuistio › Repon etusivu).
  Pelin oma sisältö (kuvat, äänet, musiikki) on mukana kuten yksinpelissä.

### Pelissä valmiina olevat avut

- Sama `SEED` + kartta (`MAP_ID`) tuottaa saman saaren. Vieraan selain rakentaa maaston, puut ja paikat
  itse – maailmaa ei tarvitse lähettää.
- `serialize()`/`loadData()` (save.js) = valmis tilannekuva liittyvälle vieraalle (rakennukset, siirretyt
  solmut, liput, kellonaika, sää …).
- `makePlayer()` (models.js) = muiden pelaajien hahmomalli.
- `window.__game`-testirajapinta ja Playwright-testit (`tools/tarkistus.mjs`, `tools/full157.mjs`).

### Suurimmat työt (realistinen arvio)

- Koodissa on noin 2 600 viittausta yhteen pelaajaan (`P.`), olentojen tekoälyssä 113 viittausta
  `P.pos`:iin. Olentojen pitää oppia valitsemaan kohteekseen **lähin pelaaja** (vaihe 3).
- Maailmaa muuttavat toiminnot (kaato, poiminta, rakentaminen, arkut, pudotukset) pitää ohjata isännän
  kautta ja antaa niille pysyvät tunnisteet (vaihe 2).

## 2. Tekniikka

| Osa | Valinta |
| --- | --- |
| Yhteys | WebRTC DataChannel (UDP, salattu DTLS) PeerJS-kirjastolla. Kirjasto kopioidaan repoon `js/lib/peerjs.min.js` (npm-paketista `peerjs`, UMD-versio; ei build-vaihetta, ei CDN-riippuvuutta). |
| Yhteyden avaus | PeerJS:n julkinen pilvipalvelin (oletus). Vaihdettavissa asetuksella `SET.netHost`/`?peerHost=` omaan PeerServeriin (npm `peer`). |
| Reitin etsintä | STUN (Googlen julkinen `stun:stun.l.google.com:19302`, PeerJS:n oletus). TURN-välityspalvelinta ei aluksi ole – ks. kohta 6. |
| Kanavat | Kaksi yhteyttä vierasta kohden: **luotettava** (tapahtumat, pyynnöt, tilannekuva) ja **epäluotettava** (sijainnit 20/s liikkeessä, 5/s paikallaan). |
| Topologia | Tähti: vieraat ↔ isäntä. Isäntä välittää muiden sijainnit. Enintään 4 pelaajaa (isännän laite laskee maailman). |
| Viestit | JSON, kenttä `t` = tyyppi. Versionumero mukaan liittyessä: eri versiot eivät liity (selkeä ilmoitus). |
| Huonekoodi | 6 merkkiä (A–Z ja 2–9 ilman sekoittuvia O/0, I/1). PeerJS-tunnus `hiidenmaa-online-<KOODI>`. |

### Uudet tiedostot (kaikki verkkokoodi omissa tiedostoissaan)

- `js/net.js` – yhteys (PeerJS), huone, viestien lähetys/vastaanotto, tilat `NET.mode` = `'off' | 'host' | 'guest'`,
  versiotarkistus, yhteyden katkeamisen käsittely. Kun `NET.mode==='off'`, mikään ei muutu yksinpelistä.
- `js/netplayers.js` – muiden pelaajien hahmot (`makePlayer()` + nimikyltti), sijaintien puskurointi ja
  interpolointi (100 ms viive, ei nykimistä), animaation tila.
- `js/networld.js` (v4.46, vaihe 2) – yhteinen maailma: isännän muutosten havaitseminen, vieraan pyynnöt, varaukset, tilannekuvan lisäosa.
- `js/netmobs.js` (v4.48, vaihe 3) – olennot ja taistelu: kohdepelaaja, olentojen tila vieraille, vieraan nuket, osumat, tappo, herääminen.
- `js/netpvp.js` (v4.50) – PvP, suoja ja muiden pelaajien tehosteet; `js/netboss.js` (v4.50) – pomot moninpelissä.
- `js/netend.js` (v4.53, vaihe 6) – nukkuminen, loppujakso ja lopputekstit, kierrokset, alttarin pomomusiikki vieraille.
- `js/netcoop.js` (v4.54, vaihe 7) – pelaajat kartalla, pelaajalista, yhteyden viive, PvP-asetus, potkaisu.
- `js/netdev.js` (v4.49) – DEV-tila moninpelissä: isännän lupa kaikille, vieraan uudelleenlataus samaan peliin, DEV-toimintojen rajaus vieraalla.
- Valikko: `index.html` + `main.js` – Yksinpeli / Moninpeli (Luo peli, Liity koodilla), pelaajan nimi
  (`pName`), huonekoodin näyttö ja kopiointi, pelaajalista.
- Kaikki uudet tiedostot `window.__GJS`-listaan oikeaan kohtaan (ks. CLAUDE.md, latausjärjestys).

### Liittymisen kulku

1. Isäntä: Moninpeli → Luo peli → valitsee/luo maailman → saa koodin.
2. Vieras: Moninpeli → Liity → kirjoittaa koodin → yhteys isäntään → isäntä lähettää `{ver, seed, mapId}`.
3. Kartta ja seed valitaan pelissä ennen skriptien latausta, joten vieras tallentaa liittymistiedot
   **sessionStorageen** (`hmo_netjoin`) – EI omiin kartta-/seed-asetuksiinsa – ja lataa sivun uudelleen.
4. Uudelleenlatauksen jälkeen vieras yhdistää uudelleen ja pyytää tilannekuvan → `loadData()` vierastilassa:
   ei tallennusta vieraan omiin paikkoihin, ei automaattitallennusta.
5. Isäntä lähettää jatkuvasti muiden pelaajien sijainnit; vieraan oma hahmo liikkuu paikallisesti (ei viivettä).

## 3. Vaiheet

Jokainen vaihe on oma PR-eränsä, ja peli toimii jokaisen vaiheen jälkeen myös yksinpelinä.

### Vaihe 0 – erottaminen yksinpelistä (valmis v4.43)

- **Tallennusten erotus:** molemmat pelit ovat samassa osoitteessa `ericstudios.github.io`, joten ne
  jakavat selaimen localStoragen. Yksinpelin avaimet alkavat `hiidenmaa_` (noin 40 avainta, esim.
  `hiidenmaa_save_v1`, `hiidenmaa_slots`, `hiidenmaa_set`, `hiidenmaa_map`, `hiidenmaa_seed`; myös sessionStorage)
  ja IndexedDB `hiidenmaa_kuvat`. **Online-version kaikki avaimet vaihdetaan etuliitteeseen `hmo_`**, jotta
  versiot eivät koskaan ylikirjoita toistensa tallennuksia. Lisää valikkoon kertatoiminto
  "Tuo yksinpelin maailmat" (kopioi `hiidenmaa_*` → `hmo_*`, ei poista alkuperäisiä).
- Nimi ja tunnisteet: pelin nimi valikkoon "Hiidenmaa Online", `manifest.webmanifest`/`manifest-pc.webmanifest`
  oma `id`/`start_url`/`scope` (`/hiidenmaa-online/`), ettei sovellukseksi asennettu peli sekoitu yksinpeliin.
- Linkit ja testilinkit `EricStudios/hiidenmaa-online`-osoitteisiin (CLAUDE.md, `.github`-pohjat, raw.githack).
- Tarkistusrivi: mikään koodi ei käytä `hiidenmaa_`-avainta (paitsi tuontitoiminto).

### Vaihe 1 – prototyyppi: näette toisenne (valmis v4.44, m0.01)

- PeerJS repoon, `js/net.js` + `js/netplayers.js`, valikon Moninpeli-näkymä.
- Isäntä luo huoneen, vieras liittyy koodilla, sama maailma (seed, kartta, tilannekuva).
- Muiden pelaajien hahmot: sijainti, suunta, kävely/juoksu/hyppy/uinti/kyykky-animaatio, kädessä oleva
  esine, nimikyltti. Oma hahmo piirtyy vain kerran.
- Poistuminen ja katkeaminen: hahmo katoaa, ilmoitus chattiin (`msg`, enintään 90 merkkiä).
  Isännän lähtiessä vieras palaa valikkoon ilmoituksen kera.
- Vieras ei vielä voi muuttaa maailmaa (lyönti, rakentaminen, poiminta estetty vierastilassa selkeällä
  ilmoituksella) – nämä tulevat vaiheessa 2.
- Mobiili: valikon napit toimivat kosketuksella (`MOB.on`), tietokoneen näkymä ei muutu.
- Testit: ks. kohta 5.

Toteutus (v4.44): `js/net.js`, `js/netplayers.js`, `js/netmenu.js`, kirjasto `js/lib/peerjs.min.js` (PeerJS 1.5.5, ladataan vasta Moninpeli-toiminnoissa).
Sijainnit 15/s (v4.46: 20/s liikkeessä, 5/s paikallaan), piirto 100 ms jäljessä interpoloiden. Vieraalle tilannekuva ilman isännän reppua (vieraan reppu tyhjä vaiheeseen 4 asti).
Vieras näkee vielä oman paikallisen versionsa olennoista, kellonajasta ja säästä (yhteiset vasta vaiheissa 2–3). Enintään 4 pelaajaa.
Katkoksen tunnistus: 20 s ilman viestejä (v4.79), ilmoitetussa latauksessa (`netBusy`) enintään 60 s. Testi `tools/nettest.mjs` (22 tarkistusta).

**Hallinta (v4.46, m0.03, käyttäjä 15.12.):** isännän Uusi koodi (`netNewCode`: uusi PeerJS-tunnus, vanha irti palvelimesta `disconnect()`, yhteydet säilyvät)
ja Lukitse (`netLock`, vieras saa `deny lock`; liittymislippu `tk` päästää jo aloittaneen uudelleenlatauksen jälkeen). Nimi pakollinen, vaihto `{t:'name'}`.
**PÄÄTÖS (tauko):** vain isäntä pysäyttää → `{t:'pause'}` → vieraalla maailma seis; vieraalla aina Käynnissä-tila. **PÄÄTÖS (putoaminen):** vieras ei lataa
sivua, vaan häipyy päävalikkoon (`nmLeave`), syy `{t:'bye',why}`. Muistissa isännän maailma → seuraava maailma uudelleenlatauksella (`NET.dirty`).

**Chat (v4.45, m0.02, käyttäjä 15.12.):** `js/netchat.js`. Avaus Enter (T on jo tehtävän piilotus; näppäin vaihdettavissa, mobiilissa Lisää › Chat),
Enter lähettää, Esc sulkee. Viestit isännän kautta (enintään 100 merkkiä, 2 / s), rivit häipyvät 10 s, auki = 50 viimeistä. Liittymisestä (ja pelin
avautumisesta isännälle) 10 s:n päästä ilmoitus, millä chat aukeaa. Liittymiset ja poistumiset näkyvät myös chatissa.

**Isännän hitaus (lagi):** isännän kone laskee koko maailman. Jos isännän peli hidastuu, maailma (olennot, aika) hidastuu kaikille, mutta
jokainen liikkuu omalla koneellaan sulavasti ja muiden hahmot liikkuvat pehmeästi (100 ms puskuri). Yhteys ei katkea isännän jumitukseen tai
taustalla olevaan välilehteen (KORJAUKSET 197). Ratkaisut: isännäksi tehokkain kone, isännälle kevyempi grafiikka (vaikuttaa vain näkymään),
pelaajia enintään 4. Myöhemmin (vaihe 3) mahdollista: olentojen tila vain lähellä pelaajia, harvempi päivitys kaukaisille.

### Vaihe 2 – yhteinen maailma

- Kellonaika ja sää isännältä (`dayT`, `weather`, tuuli) säännöllisesti.
- Pysyvät tunnisteet: rakennusosat (`pieces`), pudotetut esineet (`drops`), arkut. Solmuilla on jo `n.id`.
- Pyynnöt isännälle: osuma solmuun (puu, kivi), poiminta, rakentaminen, purku, korjaus, arkun avaus ja
  siirrot, maahan pudotus. Isäntä tarkistaa (etäisyys, aineet) ja lähettää tuloksen kaikille.
- Työpisteet (nuotio, uuni, pata, sulatus): tila isännällä, vieraalle päivitykset.

Toteutus (v4.46, m0.03): `js/networld.js` + pienet koukut pelin tiedostoissa (`typeof …==='function'`-ehdolla, yksinpelissä ei vaikutusta).
- **Isäntä huomaa omat muutoksensa itse:** 0,1 s välein uudet/poistuneet rakennusosat (`p.nid`) ja maassa olevat esineet (`d.nid`), kunto, määrä ja
  lepoasento; 0,5 s välein rakennusosien tila (`pieceSaveData`, sama muoto kuin tallennuksessa) JSON-vertailuna. Solmut (puut, kivet, pensaat): koukut
  `killNode`/`reviveNode` (puun kaatumissuunta `n._fa` mukaan → vieras näkee saman kaatumisen ja samat tukit). Tukit: `lg.key` = puun id·4 + osa.
- **Tapahtumat, ei jatkuvaa kyselyä (käyttäjä 16.12.):** viesti lähtee vain, kun jokin *muuttuu*. Jatkuvat ilmiöt (palaminen, lämpö, kypsyminen,
  pihkan kertymä) lasketaan jokaisen koneella samoilla säännöillä; tapahtuma = syttyy/sammuu (luku 0 ↔ yli 0), tavarat, määrät, ovi …
  (`nwKey`, `NW_CONT`). Luvut tasataan `NW_SLOW` 10 s välein. Seinät ym. tilattomat osat ohitetaan (`NW_NOST`), ja yksin isännöidessä ei tarkisteta mitään.
- **Sää:** isäntä arpoo säätilan ja tuulen kohteet yksinpelin säännöillä ja lähettää vain muutokset (`nwEnvTick`); vieraan oma arvonta on pois
  (`updateWind` `nG`). Kello käy kaikilla itse; tasaus 30 s välein ja heti hypyssä (nukkuminen), sallittu ero 0,5 s (`NW_TSYNC`).
- **Salamointi ilman viestejä:** aika 6 s jaksoihin; jakson salama (onko, kohta, suunta, jyrähdyksen viive) arvotaan maailman siemenestä ja jakson
  numerosta (`netBolt`) → lähekkäiset pelaajat näkevät ja kuulevat saman salaman. Keskimäärin 9 s välein, väli ≥ 4 s, kuten yksinpelissä.
- **Pelaajien sijainnit:** liikkeessä 20/s, paikallaan 5/s (`NET_IDLE_T`; sama tila → ei lähetetä); hahmo piirretään joka ruudussa kahden
  sijainnin välistä (100 ms puskuri), joten liike on sulava ruudunpäivityksen tahdissa. Liikkeelle lähtiessä ei nykäystä (`npState`).
- **Asetukset eivät kulje verkossa:** grafiikka, piirtoetäisyys ym. vaikuttavat vain omaan näkymään. Isäntä lähettää koko saaren muutokset
  piirtoetäisyydestään riippumatta (tarkistusrivi: verkkokoodi ei lue `SET`-arvoja).
- **Vieraan pyynnöt:** osuma puuhun/kiveen/tukkiin (vahinko isännällä samoilla funktioilla `chopDmg`/`pickDmg`/`treeFell`/`logBreak`/`rockBreak`, vieras kuulee
  ja näkee oman iskunsa heti), poiminta pensaasta, poiminta maasta (isäntä antaa, esine katoaa kaikilta), oma pudotus (paikallinen esine saa isännän
  tunnisteen, ei kahta kappaletta), rakentaminen, korjaus, purku (palautukset vasta isännän vahvistettua), rakennusosan tilan muutos (ovi, nuotio, soihtu,
  katiska, pelto, naulakko …), maanmuokkaus (`tf`: isäntä tekee ja kaikki toistavat saman työkalun käytön samassa järjestyksessä), istutus ja
  taimet, pihka, kastelu ja madot, leirien halkopino ja kuivausteline, uponnut arkku ja maahan lasketut kalastuspakit (yhteiset liput `NW_FLM`,
  `netFlagTouch` → `fq`/`fv`). Isännän kasvattamat uudet puut tulevat vieraille samalla tunnisteella (`nr` + laji).
  Vieraan muutokset numeroidaan ja isäntä kuittaa ne (`ack`); vieras ohittaa isännän vanhan tiedon vain siihen asti (KORJAUKSET 200).
  Isäntä tarkistaa etäisyyden vieraan viimeisimmästä sijainnista, työkalun tason ja lyöntitahdin.
- **Varaus:** arkku/tynnyri ja muut säiliöt, keittopata, sulatusuuni, Kalastajan pöytä, löydetyt arkut (`flags.fc`) ja maahan lasketut pakit – yksi pelaaja kerrallaan
  ("Vieras käyttää tätä."), ettei tavara monistu. Varaus vapautuu ikkunan sulkeutuessa tai pelaajan lähtiessä.
- **Liittyjä** saa tilannekuvan lisäksi osien ja esineiden tunnisteet ja kaadettujen puiden tukit (`s.netw`); sen jälkeiset viestit odottavat puskurissa,
  kunnes maailma on ladattu.
- **Vielä ei yhteisiä** (vieraalle ilmoitus "Tämä ei vielä toimi vieraana moninpelissä."): Hautakumpu ja ulottuvuudet, alttari ja nukkuminen –
  ne kuuluvat vaiheeseen 5. (v4.48: olennot ovat isännän – vaihe 3.)
- **Luottamus:** vieraan reppu on vieraan oma (vaihe 4: hänen selaimessaan), joten isäntä tarkistaa vain esineiden tunnisteet ja määrät, ei sitä, onko vieraalla tavarat.
  Vieraan ottama arvoesine (esim. avain) on vieraan repussa; jos vieras lähtee, pelin varareitti (`alt`) avaa portin.
- **Kirjanpito – ei kopioita (käyttäjä 16.12.):** jokaisella tavaralla on aina yksi omistaja (maailma = isäntä, reppu = pelaaja), ja siirto niiden välillä
  on yksi isännän vahvistama tapahtuma. (1) **Varaus:** arkut, pata, uuni, pöytä, löytöarkut, maassa olevat pakit – yksi kerrallaan. (2) **Tapahtuma**
  `netPieceTx`: muut tilalliset rakennukset (nuotio, soihtu, pelto, katiska, savustin, naulakko, vedenkerääjä, pöydän pakki): vieras varaa, saa tuoreen
  tilan, tekee toiminnon, vapauttaa heti tilan kanssa. (3) **Lunastus** `netClaim`: kertasaaliit (kuivausteline, uponnut arkku, halkopinon puut, pihkakulho,
  pakin nosto/lasku) – isäntä tarkistaa ja merkitsee ensin (`NW_CL`), vain voittaja saa ("Joku ehti ensin."). (4) **Tasaus** `rs`/`fvr`: vieraan ohittama
  isännän tieto pyydetään uudelleen kuittauksen jälkeen. (5) **Maasta poiminta** isäntä antaa ensin (`take`→`took`), **pudotus** isäntä luo (`drq`).
  Listat (taimet, pakit) kulkevat rivi kerrallaan, ei koko listaa. Uusi tavaraa antava toiminto → jokin näistä viidestä, ei suoraa `netFlagTouch`/`netTouch`-reittiä.
- **Ainutlaatuiset arvoesineet (avaimet, sinetti, sirpale, sydän):** vain isäntä palauttaa kadonneet (`valuableCensus`). Vieras kertoo isännälle
  pelkät määrät muuttuessa (`{t:'val'}`, `nwValSend`), isäntä lisää ne laskentaan (`netValHeld`) → ei toista kappaletta. Vieraan lähtiessä esine palaa maailmaan.
- **Tavarat ja tallennus:** reppu on pelaajan oma tieto (vaihe 4: oma selain); maailma (arkut, rakennukset, ajastimet) on isännän selaimessa.
  Tietokantaa (esim. Supabase) ei tarvita – se olisi tarpeen vain, jos maailman pitäisi olla auki ilman isäntää (vaatisi myös pelipalvelimen).

### Vaihe 3 – olennot ja taistelu

- **Periaatteet (käyttäjä 16.12., koskevat kaikkia vaiheita):** peli tuntuu samalta kuin yksinpeli; mahdollisimman vähän dataa ja laskentaa;
  isäntä ei kuormitu eikä yhden pelaajan hitaus tai isännän jäätyminen pilaa muiden peliä; tapahtumat viesteinä, jatkuvat ilmiöt lasketaan
  kunkin koneella; satunnaisuus, jonka pitää näkyä kaikille samana, arvotaan yhteisestä siemenestä ja kellosta (kuten salamat `netBolt`);
  asetukset (grafiikka, piirtoetäisyys) vain omaan näkymään. Olentojen tila lähetetään **jokaisen pelaajan ympäriltä** (ei isännän piirtoetäisyyden mukaan).

Toteutus (v4.48, m0.05): `js/netmobs.js` + koukut (`typeof …==='function'`-ehdolla; yksinpelissä `TP===P` eikä mikään muutu).
- **Isäntä laskee kaikki olennot.** Vieraalla ei ole omia olentoja: `netMobDolls` korvaa vieraan `updateMobs`:n, vieraan `spawner` ja vartijat
  eivät synnytä mitään. Vieraan olennot ovat **nukkeja**: sama malli (`spawnMob`, `noBorn`), sijainti ja suunta interpoloidaan kahden tilan välistä
  (lähellä 0,15 s, kaukana 0,75 s jäljessä `NM_DL_*`), animaatio `animMob` nopeudesta, isku-, loikka-, syönti- (pää alas), palamis- ja syntymäanimaatio
  isännän laskureista (`nmRec`/`nmEx`: iskulaskuri `m.nAk`, `l`, `h`, `e`, `f`, `b`, `r`, `s`), kuolema `mobDeathAnim` (tuhka/aurinko mukana).
- **Kohdepelaaja `TP` (ai.js):** tekoälyn `P.pos`/`P.crouch`/`P.dead`/… -viittaukset luetaan `TP`:stä. Isännällä vieras on sijaintiproksi
  (`nmProxy`), jolla on P:n kentät (sijainti, nopeus, kyykky, juoksu, kuollut, suoja, teltta, ulottuvuus, terveys, soihtu, liha, ase) → tekoäly
  toimii sellaisenaan. `netMobTgt(m)` = lähin elossa oleva pelaaja samassa tilassa; kohde pysyy (`NM_TGT_K` 1,5), lyöjä on etusijalla
  10 s (`m.hitBy`). Pomot ja luolasto: isäntä (vaihe 5). Apurit `tpMaxHp`/`tpMeat`/`tpArmedW`/`tpMsg` (ilves, ahma, pakeneminen, viestit).
- **Tila vain lähellä pelaajia, tapahtumina:** kunkin vieraan ympäriltä (`NM_FAR` 130 m), ei isännän piirtoetäisyyden mukaan. Luonti `mc` luotettavasti,
  tila `ms` epäluotettavalla kanavalla vain muuttuessa: lähellä (`NM_NEAR` 50 m) 10/s, kaukana 2/s; pysähtyneen olennon viimeinen tila kerran
  luotettavasti (ei jatkuvaa lähetystä paikallaan olevista). Kuolema `mk`, poisto `mr`. Luvut pyöristetään (cm, 0,01 rad, HP 0,1).
- **Synnyttäminen jokaisen pelaajan ympärille** yksinpelin säännöillä (`netSpawnTargets` → `spawnFor`, oma ajastin `TP.spT`, enimmäismäärä laskee vain
  `NM_CAP_R` 120 m säteellä) → sama tiheys kuin yksinpelissä kunkin ympärillä. Vartijat heräävät kenen tahansa lähellä (`netGuardNear`), soihtu
  karkottaa kenen tahansa kädessä (`netTorches`). **PÄÄTÖS (käyttäjä 16.12. "tuntuu samalta"): määrää ja vaikeutta ei kerrota pelaajamäärällä.**
- **Osumat vieraaseen:** `mobHurtP` ja olentojen nuolet (`netProjHitG`) jonoon proksiin → kerran ruudussa `{t:'hurt',l,kb}` → vieraan oma
  `mobHurtP`/`hurtPlayer` (torjunta, panssari, osumaääni, tärinä, kuolema vieraan koneella). Auringossa palava kalmo sytyttää vieraan (`ig`).
- **Vieraan lyönnit:** `damageMob` nukkeen → `{t:'mh'}` (paikallisesti vain palaute: verta, ääni, palkki `netMobPred`, ei kuolemaa); isäntä
  tarkistaa etäisyyden (lähi `NM_MELEE_R` 9 m, nuoli `NM_ARROW_R` 160 m ja vain ammutun nuolen jälkeen `NM_SHOT_T`), tahdin (`NM_HIT_RATE` 14/s) ja
  enimmäisvahingon (`NM_DMG_MAX`) ja lyö samalla `damageMob`-funktiolla (tönäisy mukana). Sytytys `mi`. **Nuolet näkyvät kaikille** (`arw`,
  owner `'vis'` = vain kuva, ei vahinkoa).
- **Tappo:** XP, tappolaskurit, koetukset ja kierroksen XP sille, joka tappoi (`netKillCredit` → `mk.by` → vieraan `mobKillStats`). Saalis
  (`spawnDrop`) syntyy isännän maailmaan → networld.js jakaa sen kaikille tunnisteella → ei kopioita (kirjanpito).
- **Kuolema ja herääminen pelaajakohtaisia:** kuollut pelaaja ei ole kohde, maailma jatkuu muille isännän kuollessa (`netDeadStep` – ennen
  isännän kuolema pysäytti olennot vierailta, KORJAUKSET 203). Vieraan herätessä isäntä raivaa heräämispaikan (`respawnClear`, `rsp`).
  Vieraan hautakasa on yhteisessä maailmassa (v4.51, vaihe 4).
- **Vieras ei kuormita isäntää:** viestit vain muutoksista, vieraan pyynnöt tarkistetaan ja rajoitetaan; yhden vieraan katkos ei pysäytä muita
  (proksi poistuu `nmPlayerGone`, olennot valitsevat uuden kohteen).

### DEV-tila moninpelissä ja reilu peli (v4.49, käyttäjä 16.12.)

- **PÄÄTÖS: vieraan oma DEV-tila ei ole käytössä toisen pelissä** – DEV vieraalla vain isännän luvalla. Isäntä, jolla on DEV, valitsee DEV-valikosta
  (Ä › Yleiset) **DEV-tila kaikille** → jokainen vieras latautuu samaan peliin DEV päällä; pois → ilman. Lukittukin peli päästää takaisin (lippu).
  Vieraan reppu, sijainti, terveys, kamera ja nimi säilyvät latauksen yli (`hmo_netcarry`); arvoesineet palaavat maailmaan (ei kopioita).
  core.js `DEV` lukee vieraana `hmo_devg`:n (ei omaa `hmo_devon`ia); lupa poistuu, kun vieras lähtee (oma asetus palaa seuraavassa latauksessa).
- Vieraan DEV: olennon luonti pyydetään isännältä (`dsp`, vain kun lupa on annettu), Näkymätön kulkee sijaintiviestin lipussa 2048 (isännän olennot
  eivät huomaa, kohteena viimeisenä), kello/sää/nopeudet isännältä (DEV-valikossa piilossa, isännän ajan nopeus `ts` env-viestissä), pomot ja ulottuvuudet vain isännällä.
- **Reilu peli:** maailma, jota ei ole pelattu DEV-tilassa, avataan DEV päällä vasta varmistuksen jälkeen ("luotu reilussa tilassa"); moninpelimaailmassa,
  jossa on käynyt muitakin (meta `.gn` nimet), varmistus kahdesti. Sen jälkeen pysyvä merkintä **DEV käytetty** kortissa (meta `.dev`), ei enää kysytä.
  Uusi maailma DEV-tilassa saa merkinnän heti; tallennus merkitsee aina, jos DEV on päällä.

### PvP, tehosteet muille, aggro ja pomot (v4.50, käyttäjä 17.12.)

- **PvP (`js/netpvp.js`):** lyöjän kone tunnistaa osuman muiden hahmoihin (sama kaari, ulottuma ja näköyhteys kuin olennoilla; nuoli hahmon sylinteriin, pääosuma
  yli 1,5 m) → vieras `{t:'pv'}` → isäntä tarkistaa (tahti 8/s, lähi 9 m, nuoli vain ammutun jälkeen, enintään 150) → kohteelle `{t:'pvh'}` → kohteen oma
  `hurtPlayer` (torjunta, panssari, kuolema) + tönäisy samalla matkalla kuin olennolla. Lyöjä näkee veren heti; numero ja ääni tulevat kohteen vahvistamana.
  **Suoja 2 s** muilta pelaajilta peliin tullessa ja herätessä (lippu 8192: muut eivät edes kohdista).
- **Tehosteet muille:** jatkuvat tilat sijaintiviestin lipuissa (palaa, suoja, jousi, istuu, kaivertaa) ja kohon paikka (paikka 9) → ei lisäviestejä;
  kertatapahtumat `{t:'pfx'}` (osuma, syöminen, kaatuminen) jonossa kerran ruudussa, isäntä välittää vain 90 m säteelle (kaatuminen chattiin kaikille).
- **Aggro:** uuden lähimmän pitää olla lähimpänä 1 s ennen vaihtoa (lyöjä heti); tarkistus 5/s porrastettuna olennoittain – välissä edellinen kohde suoraan.
- **Pomot (`js/netboss.js`):** Kalmanvartija vieraille nukkena (herätys, asennot isännän iskulaskurista, raivo, pomopalkki ja musiikki), tehosteet tapahtumina
  `{t:'bfx'}` 150 m säteelle (piikkirivi kulmana, kivet alku- ja loppupisteinä – vieras piirtää itse, vahinko isännältä). Kohde- ja hyökkäyssäännöt:
  OMINAISUUDET.md › Moninpeli. Ulottuvuuspomot käyttävät samoja kohteita, kun vaihe 5 avaa ulottuvuudet vieraille.

### Vaihe 4 – pelaajakohtainen tila

- Jokaisella oma reppu, varusteet, taso, XP, nälkä ja HP. Vieraan hahmo tallentuu vieraan omaan
  selaimeen maailmakohtaisesti (`hmo_char_<maailman tunniste>`), isännän maailma isännän paikkaan.
- **Tallennussääntö (valmiina v4.47):** vieraan hahmo tallennetaan vain, kun `netSaveOk()` (ei kuittaamattomia muutoksia, varausta, lunastusta eikä
  odottavaa pudotusta). Pahin tapaus katkoksessa = tavara jää maailmaan, ei koskaan kahdeksi. Isäntä tallentaa maailman kuten ennen.
- Arkut ja rakennukset ovat yhteisiä.

Toteutus (v4.51, m0.08): `js/netchar.js` (`NCH`) + koukut (`typeof …==='function'`; yksinpelissä palaavat heti).
- **Mikä on pelaajan omaa:** `P` (paikka, terveys, kestävyys, nälkä, vahvistukset, sänky, kuolemat, tapot, repun taso), reppu (varusteet ovat repun paikoissa),
  kamera, kartan sumu ja pelaajakohtaiset `flags`-avaimet `NCH_PF` (xp, laskurit, saavutukset, ensikerrat, tavoitteet, tehtävät `qi`, koetukset, vinkit,
  kalakirja, ammusvalinta, löydöt `disc`/`runes`/`bio`, seikkailijan nimi …). Kaikki muu `flags` on maailman (isännän). **Uusi pelaajan edistymistä kuvaava
  `flags`-avain → lisää `NCH_PF`:ään**, muuten vieras saisi isännän arvon ja se katoaisi vieraalta.
- **Maailman tunniste** `flags.wid` (isäntä luo ensimmäisellä isännöinnillä, kulkee tilannekuvassa; kopio saa uuden, save.js `worldMove`). Koodi voi vaihtua (Uusi koodi),
  tunniste ei. Pelaajan tunniste `hmo_uid` (selainkohtainen, hello-viestissä) = hautakasan omistaja.
- **Liittyminen:** `ncJoinApply` korvaa tilannekuvan pelaajaosat omalla tallennetulla hahmolla tai uudella (taso 1, tyhjä reppu, maailman aloituspiste `LOC.spawn`,
  `tut` 1 = ei pysäyttävää opastusta; tehtävät kurotaan hiljaa kiinni maailman tilaan). `ncAfterLoad` (networld.js `netWorldLoad`): terveys, kuolleena lähteneen herätys,
  hautakasojen tunnisteet, tallennuksen lähtötila `NCH.base`.
- **Kirjanpito (PÄÄTÖS):** tallennus 0,5 s välein muutoksesta ja 15 s välein muuten, lähtiessä (`netGuestEnd`), `pagehide` ja taustalle siirtyessä. Kun `netSaveOk()`,
  tallennetaan täysi tila ja se on uusi lähtötila. Kun siirto on kesken, tallennetaan reppu, jossa jokaista esinettä on enintään lähtötilan verran (`ncTrim`) →
  saatu mutta vahvistamaton tavara ei tallennu, annettu näkyy heti poissa. Kahden vaiheen (varaus/tapahtuma/lunastus) kaikissa katkoskohdissa tavara on
  korkeintaan yhdessä paikassa. Arvoesineet `NW_VAL` eivät tallennu (palaavat maailmaan, kun vieras lähtee). Isäntä tallentaa maailman vieraan lähtiessä (`ncGone`).
  Jäljelle jäävä riski: jos isännän selain kaatuu ennen maailman tallennusta, maailma palaa edelliseen tallennukseen, mutta vieraan hahmo ei.
- **Taso ja varusteet** tapahtumina `{t:'pi',i:{l,g}}` vain muuttuessa (taso, toisen käden esine `offId`, selkäesineet `backSpec` → state.js `backBuild`); isäntä välittää
  ja kertoo liittyjälle (`pis`). Nimikyltti `npTag(nimi,hp,taso)`. Koristeltu panssari `id#koriste` näkyy nyt muille (KORJAUKSET 211).
- **Hautakasat (PÄÄTÖS: vain omistaja kerää):** kasa on yhteisessä maailmassa (isännän tallennus, `own`/`on`). Isännän oma = `'h'` (myös yksinpelistä tulleet),
  vieraan = hänen `hmo_uid`. Vieras kuolee → reppu tyhjänä talteen → `gvq` → isäntä luo kasan → `gv+` kaikille (vieraan oma saa tunnisteen). Keräys `gvt` → isäntä
  tarkistaa omistajan ja etäisyyden (6 m), poistaa kasan → `gvk` tavarat vieraalle (ylimenevät maahan). Isännän skannaus 0,5 s (`gv+`/`gvi`/`gv-`) vain kun vieraita on.
- **Yhteinen tappo:** isäntä kirjaa osujat `m.hitL` (`damageMob` → `ncHitMark`); kuolinviestin `mk` 5. kenttä = muut osallistujat (osuma `NCH_SHARE_T` 30 s, pomossa myös
  elossa alle `NCH_BOSS_R` 60 m), jokainen ajaa `mobKillStats`:n itse. Isäntä saa omansa, jos osallistui (`netKillCredit` → `ncShareHost`).
- **Taustavälilehti (käyttäjä 16.12., v4.51):** ilman palvelinta jokainen laskee oman hahmonsa. Taustalla ruudut pysähtyvät, joten net.js:n ajastin ajaa
  `netBgStep`in: vahinko, kuolema ja tönäisy tulevat heti oikean kellon mukaan (KORJAUKSET 214). Isäntä ei laske vieraan hahmoa (raskas, ei tarvetta).
- **Tauko (käyttäjä 16.12., v4.51):** isännän taukovalikko aukeaa moninpelissä aina Käynnissä-tilassa (main.js `pauseGame`), tauko vasta Tila-napista; valinta ei
  tallennu yksinpelin asetukseen `hmo_prun` (palautuu `netStop`issa). Vieraalla Tila-nappi harmaana (`disabled`, `.netNoPause`): "Pyydä isäntää pitämään tauko".
- **Suora anto** toiselle pelaajalle: ei erillistä toimintoa – pudotus maahan (Q / raahaus) on kirjanpidon mukainen ja toimii (ideajonossa kauppaikkuna).

### Vaihe 5 – Hautakumpu ja ulottuvuudet (valmis v4.52, m0.09)

Toteutus `js/netdun.js` (`ND`) + koukut (`typeof …==='function'`; yksinpelissä palaavat heti `false`/`null`, ks. tarkistusrivi v4.52).
- **Tilat:** jokaisella pelaajalla on tila `''` (ulkona), `'dun'` (Hautakumpu) tai `'portal1'…'portal3'`. Tilat ovat fyysisesti eri paikoissa (`DUN` + 230 m välein), joten
  isäntä voi pitää useaa auki yhtä aikaa. **Isäntä lataa tilan, kun siellä on joku pelaaja** (`ndLoad`: Hautakumpu `dunSpawnAll`, ulottuvuus `ensureRealm` + olennot),
  ja purkaa sen, kun viimeinen lähtee (`ndUnload`, tarkistus 0,5 s `ndSync`). Vieras ei luo eikä poista luolaston olentoja itse (`netDunMobs`).
- **Olennot:** isäntä laskee kaikki (myös ulottuvuuspomot); vieras saa vain oman tilansa olennot nukkeina (`mc`-rivin 12. kenttä = tila, lippu 4 = sinetin kantaja).
  Kohteeksi kelpaa vain samassa tilassa oleva pelaaja (`nmTgtOk`); jos tilassa ei ole ketään, olento saa tyhjän kohteen `NM_VOID` (ei jahtaa isäntää ulkona).
  Muiden hahmot näkyvät vain samassa tilassa (ai.js piilottaa toisen tilan olennot, netplayers piilottaa hahmot). PvP vain samassa tilassa.
- **Portit ja avaimet (PÄÄTÖS: isäntä tarkistaa):** `portalUse` = `portalCore` (lukkojen logiikka, palauttaa tuloksen) + `portalShow` (viestit, avaus, sisäänmeno).
  Vieras lähettää `{t:'pu'}` → isäntä tarkistaa etäisyyden (9 m) ja avaimet vieraan ilmoittamasta arvoesinekirjanpidosta `g.val` (ei pyynnön listasta) → `pur`:
  vieras poistaa avaimet vasta vahvistuksesta. Ulottuvuuden siemen ja tila (`rs`, `rl`, `lk`, `rb`, `sd` …) tulevat isännältä ennen kuin vieras rakentaa sen
  → sama pohja kaikilla. Muutokset kaikille `{t:'ndf'}` vain muuttuessa (`ndFlagScan`).
- **Arkut:** löytöarkut ja tynnyrit kulkevat vaiheen 2 varauksella (`netFoundOpen`); kannet `foundVis`/`FOUND_VIS` avautuvat kaikilla.
- **Pomot:** herätys kenen tahansa astuessa pomohuoneeseen (`nbWakeBy`); iskut kaikkiin tilan pelaajiin (`bossTgts`), tulilinja vieraalle vain kuvana (`fireLineAdd` vis),
  vahinko isännältä `nbFireHit`. Viestit, tärinä ja karjunta vain samassa tilassa (`rbHere`). Avain putoaa maahan pomon kohdalle (`ndKeyDrop`, ei isännän reppuun),
  voitto `{t:'bv'}` ja XP yhteisen tapon mukaan (v4.51). Nukella herätys/asennot `nbDollR`.
- **Kalmanpesä:** vieraan isku `{t:'spw'}` → isäntä `spwDamage` (raja `ND_SPW_DMG`, väli `ND_HIT_GAP`), murskaus ja rauniot kaikille, XP murskaajalle (`ndx`).
- **Alttari:** vieraan kolme sirpaletta isännän kautta (`alt` → `alr`), Kalmanvartija nousee isännän maailmaan.
- **Kuolema luolastossa:** hautakasa omistajalle kuten v4.51.

### Vaihe 6 – nukkuminen, loppujakso, kierrokset, yhteyden palautus (valmis v4.53, m0.10)

Toteutus `js/netend.js` (`NEND`) + yhteyden palautus `js/netchar.js` (`NCH.keep`) ja `js/netmenu.js` (`nmRejoin`). Koukut `typeof …==='function'`; yksinpelissä palaavat heti (tarkistusrivi v4.53).
- **Nukkuminen (PÄÄTÖS):** sänkyyn mennään yksinpelin ehdoin (yö, katto, ei vihollisia – `sleepAt`), mutta yö kuluu vasta, kun **kaikki unen piiriin kuuluvat** ovat sängyssä.
  **Unen piiri = elossa ja ulkona** (`nsElig`): kuollut tai Hautakummussa/ulottuvuudessa oleva ei estä unta eikä saa lepoa – hänen kellonsa hyppää muiden mukana.
  Sängyssä odottava makaa (lippu `NS_FLAG` 131072 sijaintiviestissä → muilla `nsNpPose`), nousee liikkumalla, E:llä, aamulla tai osumasta ("Heräsit – jokin hyökkäsi kimppuusi!").
  Viestit: vieras `{t:'slp',on}` → isäntä (`NEND.beds`) → kaikille `{t:'sln'}` "Matti meni nukkumaan (1/3)". Kun n = m, isäntä `{t:'slg',dn}` → sängyssä olevat saman 2 s
  häivytyksen ja oman levon (nukkumiskerrat, levännyt, nälkä, kodin lämpö). **Maailman yö vain isännällä:** kello, vihollisten poisto, `regrowForest` (sis. `farmGrow`,
  `resinRefillSleep`), tallennus → `{t:'sld'}` (metsä kasvoi, istutettujen puiden koot). Kello vieraille myös ympäristön tasauksena. Paikkaviestin lippu voi tulla hetken
  jäljessä: isäntä odottaa 2 s (`NEND.bt`) ennen kuin poistaa sängystä.
- **Loppujakso (PÄÄTÖS):** Kalmanvartijan kaatuminen isännällä (`endBegin`) → `{t:'end'}` → jokainen ajaa ending.js:n omalla kellollaan samasta hetkestä, ENDG-lukot kaikilla.
  **Moninpelissä jokainen voi ohittaa omat lopputekstinsä** (`END.skip`), eikä se vaikuta muihin. Maailma jatkuu isännällä lopputekstien ja voittoruudun aikana
  (main.js `frame` → `netEndStep` → `netDeadStep`), vieras saa kellon ja olennot. Voittoruutu ja kuvakaappaukset ovat kunkin omia (vieraan kuvat avaimella `g:<wid>`).
  Kuollut pelaaja herää loppujakson alkaessa. Vieraan poistuessa kesken peittävät ruudut ja lukot pois (`netEndAbort`). Parantuminen ja kukat: sama `healTick` kaikilla.
- **Kierrokset:** Kalmanuhri isännän kautta: vieras `{t:'cyq',n}` → isäntä tarkistaa (pahuus voitettu, ei pomoa, 12 m alttarista, taso `NCH.pi`:stä, uhrien määrä,
  kaikki ulkona) → `{t:'cyr'}`, uhrit lähtevät vieraalta vasta vahvistuksesta. **Uusi kierros vain, kun kaikki ovat ulkona** (`netCycBlock`; ulottuvuudet luodaan uudelleen).
  `cycStart` isännällä → `{t:'cyc',n}` → vieras ajaa saman `cycStart`in (nollaukset, harmaa aalto, kerroin `cycK` yhteisestä `flags.cyc`). Herätetyn pomon XP (`CYC_BOSS`)
  jaetaan kuten yhteinen tappo (v4.51); vieraan nukke saa saman kertoimen (`cycScale`).
- **Pomomusiikki vieraalla:** alttarin herätys `{t:'alw'}` → 80 m säteellä olevilla vierailla `altarShow` (musiikki sirpaleista kuten yksinpelissä); muu pomomusiikki
  (herätys, taistelu, puoliväli, voitto `vend`, lopputekstit) toimii nukeilla (`BB.m`, `boss`, `MUS_FB`). Ulottuvuuspomot jo v4.52.
- **Yhteyden palautus (PÄÄTÖS):** isäntä pitää pudonneen vieraan hahmon 10 min (`NCH_KEEP_T`): vieraan varmuuskopio `{t:'chs'}` (5 s välein muuttuessa ja lähtiessä,
  ilman arvoesineitä) + lähtöhetken arvoesineet (`g.val`, lasketaan pidettyinä `netValHeld` → ei siirretä arkkuun). Palaava pelaaja tunnistetaan `hmo_uid`:sta tai
  **samasta nimestä** (toinen laite): hahmo siirtyy uudelle tunnisteelle, vanhalle jää hautakivi `flags.nchm` (vanha laite ei saa hahmoa uudelleen), hautakasat
  siirtyvät. Palaava ohittaa lukon. Sama tunniste kahdesti → `dup`: "Hahmosi on jo pelissä toisella laitteella." Arvoesineet palautetaan vasta pelissä (`ncAfterLoad`).
  Vieraalla katkoksen jälkeen ilmoituksessa ja Moninpeli-valikossa nappi **Yhdistä uudelleen (KOODI)** (`NET.reCode`, myös mobiilissa).
- ~~Tekstichat~~ – tehty jo v4.45 (m0.02, käyttäjän pyyntö).

### Vaihe 7 – yhteispelin työkalut (valmis v4.54, m0.11)

Vaihe 6 oli suunnitelman viimeinen. Käyttäjä 16.12.: "keksi uusi vaihe, joka kattaa loput – mitä muissakin moninpeleissä on ja on pakollista".
Kriittinen läpikäynti (mitä yhteistyöselviytymispeleissä on aina ja mitä täältä puuttui): toisten löytäminen (kartta), kuka on pelissä ja missä kunnossa
(pelaajalista), miksi peli nykii (viive), isännän keino häiriköitä vastaan (potkaisu) ja yhteistyö ilman vahinkoja (PvP-asetus). Toteutus `js/netcoop.js` (`NCO`).
- **Pelaajat kartalla:** muut ulkona olevat pelaajat isolla kartalla (nuoli katsesuuntaan, nimi) ja minikartalla, kuollut = risti; väri pysyy pelaajalla
  (liittymisjärjestys, `NCO_COL`). Hautakummussa/ulottuvuudessa olevia ei näytetä ulkona olevan kartalla (eri paikka). Tieto tulee sijaintiviesteistä, ei uutta liikennettä.
- **Pelaajalista:** pito-näppäin O (`BIND.plist`, Asetukset › Näppäimet), mobiilissa Lisää › Pelaajat (päälle/pois): nimi, terveys (v4.55: ei tasoa), missä
  (Saarella / Hautakummussa / ulottuvuuden nimi / Sängyssä / Kaatunut) ja viive ms (keltainen ≥ 250, punainen ≥ 600), otsikossa PvP-tila.
- **Yhteyden viive (PÄÄTÖS: isäntä mittaa):** isäntä `{t:'png'}` 2 s välein, vieras vastaa `{t:'pog'}`; tasoitettu arvo 10 ms tarkkuudella, lista kaikille `{t:'lat'}`
  vain muuttuessa. Vastaamatta jäänyt viesti näkyy kasvavana viiveenä (katkos nähdään ennen pudotusta).
- **PvP-asetus (PÄÄTÖS):** maailmakohtainen `flags.pvpOff` (oletus PvP päällä kuten v4.50, tallentuu maailmaan). Isäntä vaihtaa Moninpeli-valikosta (PvP: päällä/pois),
  kaikille ilmoitus `{t:'pvp'}`. Pois päältä lyönnit ja nuolet eivät osu pelaajiin (`pvTargets`), ja isäntä hylkää pelaajaosumat (`netPvpData`) – väärennetty viesti ei satuta.
- **Potkaisu (PÄÄTÖS):** isäntä: pelaajalistan Poista + varmistus. Vieraalle `{t:'kick'}` → häivytys valikkoon, "Poistettu pelistä." (ei Yhdistä uudelleen -nappia),
  hahmo tallentuu kuten poistuessa (kirjanpito ennallaan). Paluu estetty saman moninpelin ajan tunnisteella ja nimellä (`NCO.ban`, kielto `kick`); moninpelin sulkeminen
  nollaa. Pysyvä esto tarvittaessa: Uusi koodi.
- **Kolme tai neljä pelaajaa (käyttäjä 16.12.):** koodi käytiin läpi kahden pelaajan oletusten varalta. Korjattu pomon yllätysvaihto (ennen vain kaksi lähintä,
  nyt kuka tahansa 1,5× säännön täyttävä). Testattu kolmella: näkyvyys vieraalta vieraalle, chat, uni (2/3 ei riitä), PvP vieraalta vieraalle, pelaajalista, pomon kohteet.
- **Pomot moninpelissä (käyttäjä 16.12.):** ryntäys `nbChargeTgt` (50 % kauimmainen, muuten arvottu – myös ulottuvuuspomot, osuu kaikkiin reitillä); kivisade
  `nbRainPlan`/`nbRainSpot` (50 % kaikki yhteen pelaajaan × pelaajamäärä, laaja alue, ennakointi `NB_RAIN_LEAD`; muuten jokaiselle yksinpelin määrä); viivahyökkäykset
  `nbLineN`/`nbNearest` (maapiikkirivejä pelaajamäärän verran `NB_LINE_GAP` 1 s välein, tulilinjoja +1 / lisäpelaaja, kukin lähintä kohti). Yllätysvaihto 1,5× säännöllä 5 s.
- **Yön mörkö pelaajittain (PÄÄTÖS, käyttäjä 16.12.):** netend.js `netNightRoll` korvaa isännällä yksinpelin `nightRoll`in, kun vieraita on: valvotut yöt pelaajittain
  (isäntä `flags.missN`, vieraat `flags.nmiss[uid]`), sängyssä ≥ `NS_REST_T` 30 s yön aikana = nukkunut (`nsRestTick`), mörkö vain sängyttömille nukkumattomille,
  eniten valvoneelle (tasatilanteessa arvonta), syntyy hänen lähelleen (ai.js `spawnScary` käyttää `TP`:tä) ja jahtaa häntä (`m.tgId`, 60 s).
- **v4.55 (m0.12, käyttäjä 16.12.) pomot, armo ja synnytys:** heitot `nbThrowTgts` (5 % `NB_THR_ALL` kaikkiin, muuten yksi painotettu `NB_THR_FAR` 1,1 ^ sija);
  viimeisen vaiheen ennakko `nbLead` (`NB_FIN_LEAD` 0,4 s heittoihin ja kivisateeseen, vain moninpelissä); **PÄÄTÖS (terveys):** `nbHpScale` `NB_HP_K` [1, 1, 1,5, 2,3],
  4+ pelaajaa +0,8 / pelaaja, pelaajat = isäntä + liittyneet, skaalaus luonnissa ja 1 s välein osuus säilyttäen, nukelle `ex.mh`; **PÄÄTÖS (armo):** jokainen paikalla
  oleva pelaaja 2 kaatumista samalle pomolle (`NB_MERCY_N`, omat `flags.bdMine` NCH_PF:ssä, vieras `{t:'bd'}`, isäntä `flags.bossDP[tyyppi][uid]`, täyttyessä
  `flags.bossDeaths` yksinpelin rajaan + `{t:'btr'}` kaikille); moninpelissä oma kaatuminen ei kasvata `flags.bossDeaths`:ia. **PÄÄTÖS (synnytys):** ryhmä = pelaajat
  `NM_CAP_R` 120 m sisällä; olentoja `n × raja × 0,7`, vihollisia `n × raja × 0,5` (vähintään raja), tahti `väli × n / kA × 0,6–1,4`, säteittäinen vaihtelu −6…+16 m,
  turvaraja muihin 34 m (lähisynty 16 m); yksin kuten ennen. Nimikyltti ilman tasoa + kylläisyyspalkki (`netMyState` kohta 11, `npHuTick`).
  Tulevaisuuteen (käyttäjä): suorituskyky 3+ pelaajalla – kaukaisten olentojen piirtoraja muille, synnytyksen jako pelaajittain.
- **v4.56 (m0.13, käyttäjä 17.12.):** **PÄÄTÖS (ennakko):** väistelijä (≥ 2 yli 100° suunnanvaihtoa 5 s:ssa, isäntä seuraa `nbDirTick` 0,2 s välein) saa iskut suoraan
  nykyiseen paikkaan; 30 % kerroista ei ennakkoa koskaan; maapiikit ja tulilinjat ennakoivat 0,45 s alle 10 %:n terveydessä. **Näkyvyys:** vavan osat, koho/viehe,
  roikkuva kala, kalan koko, kalapakki (tilan kohdat 12–13, 'pi' `pk`). **Rakentaminen:** sama osa samaan paikkaan kaikilla (testattu); sankarin laatta rakentajan nimellä
  (`p.data.hn/hu/hl`, isäntä päivittää tason). **Tilat:** kylmä/lämmin/märkä kullakin itse yhteisestä tiedosta (sama sääntö). **PÄÄTÖS (kalakirja):** ei omistajaa,
  näyttää lukijan oman saaliin, uuden voi tehdä; kanteen lukija ja selitys.
- Ideajono: yhteinen karttamerkki ("tule tänne"), pelaajan mykistys chatissa, antoikkuna, QR-koodi ja suora liittymislinkki (käyttäjän idea 16.12.).

### Vaihe 8 – tilannekatsaus ja reiluus (valmis v4.57, m0.14)

Ajastettu ajo 17.12. (käyttäjä: "katso mitä moninpelin kannalta on valmis ja mitä ei, optimointi, 1 vs 2 vs 3 pelaajaa, läpäistävyys, ohjeet").
- **Liittyminen:** liittymislinkki `?liity=KOODI` ja QR-koodi isäntäkortissa (`js/netqr.js`, oma kooderi, ei ulkoisia palveluja). Puhelimella jakovalikko.
- **Reiluus pelaajamäärän mukaan (PÄÄTÖS):** pomon saalis jokaiselle omana (varaus 2 min), hiidenkivi arkuissa × pelaajat, vartijan sydän jokaiselle;
  avaimet ja sinetti yksittäisinä (portti aukeaa yhteisesti). Pomon terveys päivittyy heti liittyessä, kierroksen lisävoima säilyy.
- **Läpäistävyys 1/2/3 pelaajalla (tarkistettu):** avainketju ja varareitit (`alt`, `portalAutoOpen`) toimivat isännän kirjanpidolla; kadonneet arvoesineet
  lasketaan isännän maailmasta + vieraiden pidoista (`netValHeld`) ja palautetaan arkkuun (`relocateValuable`); arkkujen täyttö (`peaceRefill`) yhteinen;
  viholliset yhdessä −50 %, olennot −30 %; armosääntö pelaajittain; uni vaatii kaikki ulkona olevat; kierros ja loppujakso kaikilla.
- **Optimointi (mitattu 3 pelaajaa, 24–36 olentoa):** isäntä lähettää 6–8 kt/s yhteensä (olentojen tila ~75 %), vieras 0,1–0,2 kt/s; verkkokoodi
  0,3–0,6 ms/ruutu hitaassa testiympäristössä. Toisen pelaajan toiminta ei rasita muita: olentojen tila vain pelaajan ympäriltä (`NM_NEAR`/`NM_FAR`),
  synnytys pelaajittain ryhmärajoin. Lisäoptimointia ei tarvita nyt.
- **Yhteispeli:** karttamerkki (oikea klikkaus / pitkä painallus), chat-mykistys, hylätty hautakasa vapautuu (omistaja poissa + 1 h), isäntä tallentaa
  vieraan isojen siirtojen jälkeen, uusiutuminen myös vieraan tilassa, lopputekstit aina "Sinulle".
- **Valmis / puuttuu:** moninpeli kattaa koko pelin kulun (maailma, olennot, rakentaminen, luolastot, pomot, uni, loppu, kierrokset, yhteyden palautus).
  Puuttuu vain: suora yhteys ei aukea kaikissa verkoissa (kohta 6, TURN-palvelin = maksullinen → käyttäjän päätös), kauppaikkuna (ei tehdä),
  testaus oikeilla laitteilla useammalla pelaajalla (käyttäjä).

### Vaihe 9 – varmuuskopiot ja hahmot isännälle (suunnitelma 17.12., ✅ TEHTY v4.61 m0.18 – testi `tools/bktest.mjs`)

Käyttäjä 17.12.: "tallennuskoodi ja siitä lataus – miten toimii monien päivitysten jälkeen ja moninpelissä; kaikkien pelaajien data varmuuskopioon;
nimen vaihto ja saman hahmon pelaaminen toisella laitteella; vain isäntä saa varmuuskopiot, ellei anna oikeutta hallintavalikosta; lataus kysyy ensin miten
ladataan ja tallennetaanko kesken oleva peli; koodista ladattu = kuin olisi jatkettu; selkeä ja helppo (myös puhelimella)."

**Lähtötila (ennen v4.61, kartoitettu):**
- Asetukset › Tallennus: Näytä koodi / Kopioi / Lataa koodista / .txt (`packSave(serialize())`, HM2 = deflate + base64). Toimii yksinpelissä.
- VIAT: 1) lataus kirjoitti **viimeksi pelatun maailman päälle kysymättä** (`curSlot` muistetaan valikossakin), myös moninpelimaailman; 2) nimi ei kulkenut
  koodissa (paikan vanha nimi jäi); 3) isäntä saattoi ladata koodin kesken moninpelin (vierailla vanha maailma); 4) **vieras pystyi viemään isännän maailman**;
  5) DEV-merkintä (meta `dev`) ei kulkenut → reilun tilan ohitus; 6) sama `flags.wid` kahdessa kopiossa.
- Vieraan hahmo vain vieraan selaimessa (`hmo_char_<wid>`), isännällä kopio 10 min katkoksen jälkeen (`NCH.keep`) → isännän varmuuskopiossa ei vieraita,
  laitteen vaihto vain 10 min sisällä samalla nimellä (kuka tahansa samalla nimellä olisi saanut hahmon), selaimen kopion muokkaus = huijausmahdollisuus.

**Päätökset:**
1. **Varmuuskopion muoto** `HM2:` + pakattu `{bk:1, m:{nimi, lista, koodi, dev, gn, päivä, taso, aika, kartta, seed, min}, s:serialize()}` (`bkMake`/`bkRead`, save.js).
   Vanhat koodit (pelkkä tallennus) latautuvat: nimi "Tuotu maailma". Vienti tallentaa ensin (`saveGame`), joten koodi = sama tila kuin jatkaessa.
   Kuvakaappaukset (lopputekstien kuvat) eivät kulje mukana (IndexedDB, isoja).
2. **Kuka saa varmuuskopion:** yksinpelissä pelaaja; moninpelimaailmasta isäntä (maailma on hänen listallaan). Vieras ei näe Tallennus-sivun toimintoja,
   paitsi jos isäntä on antanut **varmuuskopio-oikeuden** (Pelaajat-valikko): vieras pyytää `{t:'bkq'}` → isäntä tekee koodin → `{t:'bk'}` (paloina) → vieras
   kopioi tai tallentaa .txt. Isännälle chat-rivi "X otti varmuuskopion."
3. **Lataus (Lataa koodista / .txt) aina vaiheittain, ei koskaan kysymättä päälle:**
   a) koodi luetaan → kortti: nimi, Yksinpeli/Moninpeli, päivä, taso, tehty, pelaajien hahmot (N);
   b) moninpeli käynnissä: isäntä "Suljetaanko moninpeli ensin?", vieras: ei lataa ("Poistu ensin pelistä");
   c) **miten ladataan:** *Jatka tätä maailmaa* (sama tunniste, koodi ja hahmot – laitteiden välillä pelaaminen; jos laitteella on sama maailma, se korvataan
   ja näytetään kumpi on uudempi, vanhempaa ladattaessa varoitus) tai *Tuo kopiona* (uusi tunniste, ei koodia, nimi "(kopio)");
   d) lista täynnä → valitaan korvattava maailma + punainen varmistus;
   e) **kesken oleva peli:** "«X» on auki. Tallennetaanko se ennen?" Tallenna ja avaa / Älä tallenna / Peruuta;
   f) kirjoitus listaan + meta, avaus samalla polulla kuin Pelaa/Isännöi (`playSave`, moninpelimaailma aukeaa heti kavereille `netHostWhenReady`), reilu peli `fairGate`.
   Maailmakortin pito 1 s (kopioi koodi) käyttää samaa muotoa, myös moninpelikorteissa.
4. **Hahmorekisteri isännälle** (`NCHR`, netchar.js, tallennuksessa `nchr`, ei tilannekuvassa vieraille): uid → {nimi, taso, aika, hahmo, kartan sumu,
   siirtokoodi, oikeus}. Päivittyy vieraan varmuuskopiosta `chs` (≤ 5 s välein muuttuessa, aina lähtiessä; sumu ≤ 60 s välein). **Isännän kopio ratkaisee**
   liittyessä (`auth`): vieraan selaimen kopiota käytetään vain, jos rekisterissä ei vielä ole hahmoa (siirtymä vanhasta). Enintään `NCHR_MAX` 40 hahmoa.
   → Varmuuskopio sisältää kaikkien pelaajien hahmot; "Jatka tätä maailmaa" toisella laitteella → vieraat palaavat omiin hahmoihinsa.
5. **Toinen laite = siirtokoodi** (`XXX-XXX`, 24 h, kertakäyttöinen): isäntä luo Pelaajat-valikosta tai pelaaja itse pelin aikana (Moninpeli › Jatka toisella
   laitteella, `{t:'tcq'}` → `{t:'tc'}`). Uudella laitteella Liity-kohdan kenttä "Siirtokoodi" → isäntä tarkistaa jo ensimmäisessä yhteydessä (`deny tc`),
   hahmo, hautakasat ja pito siirtyvät uudelle tunnisteelle, vanha laite saa "hautakiven" (`flags.nchm`). **Pelkkä nimi ei enää siirrä hahmoa** (v4.53:n
   nimihaku poistettu). Laitteen vaihto rajattomasti: uusi koodi joka kerta.
6. **Nimi:** hahmo seuraa tunnistetta, nimen vaihto ei hukkaa mitään (rekisteri päivittää nimen). Samaa nimeä ei voi olla pelissä kahdella yhtä aikaa (`deny name`).
7. **Pelaajat-valikko** (isännän moninpelikortti + pelin aikana Moninpeli-näkymä): nimi, taso, viimeksi, pelissä/poissa; Siirtokoodi (näytä + kopioi),
   Varmuuskopio-oikeus päälle/pois, Poista hahmo (varmistus). Toimii myös maailmalle, jota ei ole avattu (muokkaa tallennusta).
8. **Testit:** yksinpelin .txt lataus koneelle (Playwright download) ja takaisin (setInputFiles), Kopioi/Lataa koodista, kopio ja jatko, korvausvalinta,
   kesken olevan tallennus; tila sama kuin ennen vientiä (serialize-vertailu). Moninpeli: vieras kerää → isännän varmuuskopio → uusi selain lataa + isännöi →
   vieras palaa hahmoonsa; siirtokoodi uudelle "laitteelle" (uusi selain), vanha ei saa kopiota; nimen vaihto; vieraan esto + oikeus; tarkistusrivit.

## 4. Tasapaino ja säännöt

- Fysiikka ja säännöt samat kuin yksinpelissä (CLAUDE.md: alusta ei muuta pelilogiikkaa).
- Olentojen määrä (v4.48 → v4.55): kaukana toisistaan jokaisen ympärillä sama tiheys kuin yksinpelissä; yhdessä olentoja summa −30 % ja vihollisia summa −50 %.
- Pomot (v4.55): terveys 2 pelaajalla 1,5×, 3 pelaajalla 2,3×; armosääntö: jokainen pelaaja kaatuu samalle pomolle 2 kertaa.
- Saalis (v4.57): pomon saalis jokaiselle omana (varaus `NB_RSV_T` 120 s), hiidenkivi arkuissa × pelaajat, vartijan sydän jokaiselle; avaimet yksittäisinä.

## 5. Testaus

- Pilvisessiossa julkinen PeerJS-palvelin voi olla verkon estämä. Testeissä ajetaan **oma PeerServer**:
  `npm install peer` testikansioon (scratchpad, ei repoon) ja `npx peerjs --port 9000`, peli osoitteella
  `?peerHost=localhost&peerPort=9000`. Kaksi Playwright-sivua (isäntä + vieras) samassa selaimessa →
  WebRTC toimii saman koneen sisällä.
- Uusi testi `tools/nettest.mjs`: isäntä luo huoneen, vieras liittyy, molemmat näkevät toisen hahmon,
  liike välittyy, poistuminen siivoaa hahmon, versioero estää liittymisen, yksinpeli ennallaan.
- Lisäksi aina `tools/tarkistus.mjs` (KAIKKI OK) ja tarvittaessa `tools/full157.mjs`.

## 6. Kun suora yhteys ei aukea

Joissain verkoissa (osa mobiiliyhteyksistä, koulu- ja työpaikkaverkot) WebRTC tarvitsee TURN-välityspalvelimen.
Aluksi sitä ei ole – peli näyttää selkeän ilmoituksen ("Yhteys ei auennut – kokeilkaa samaa wifiä tai toista verkkoa").
Myöhemmin vaihtoehdot: ilmainen TURN-palvelu tai oma pieni palvelin. **Mitään maksullista ei oteta käyttöön ilman
käyttäjän lupaa.**

## 7. Ylläpito ilman IT-taitoja

- Peli on staattinen sivu GitHub Pagesissa: ei palvelinta, jota pitäisi käynnistää tai maksaa.
- Asetukset › Moninpeli: yhteydenavauspalvelimen osoite (`SET.netHost`, tyhjä = PeerJS-pilvi). Jos pilvi joskus
  lakkaa, tilalle voi panna oman ilmaisen PeerServerin (ohje lisätään tähän, kun tarve tulee).
- Käyttäjän ohje: `docs/ALOITUSOHJE.md`.

## 8. Korjaukset yksinpelistä

Yksinpelin repo on tämän repon "yläjuoksu". Kun yksinpeliin tehdään korjaus, sen voi tuoda tänne:

```bash
git remote add yksinpeli https://github.com/EricStudios/hiidenmaa
git fetch yksinpeli main
git merge yksinpeli/main
```

Koska verkkokoodi on omissa tiedostoissaan (`js/net*.js`), ristiriitoja tulee vähän. Ristiriidat ratkaistaan
niin, että moninpelin muutokset säilyvät. README pidetään online-version omana (yksinpelin README:tä ei tuoda).
Huom. vaiheen 0 avainten uudelleennimeäminen: yksinpelistä tulevissa uusissa `hiidenmaa_`-avaimissa vaihda etuliite
(tarkistusrivi huomaa).
