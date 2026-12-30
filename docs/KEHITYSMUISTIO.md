# Hiidenmaa – kehitysmuistio

Tämä on projektin muisti. Päivitä se jokaisen muutoserän jälkeen: versioloki, muuttuneet arvot,
uudet päätökset ja ideajono. Lyhyesti ja asiallisesti, ei keskustelulokia.

## 🌐 HIIDENMAA ONLINE (15.12.2026)

Tämä repo on **Hiidenmaa Online** – moninpeliversion aloitus. Lähtökohta on yksinpeli v4.42 (= Hiidenmaa 1.0,
`EricStudios/hiidenmaa`). Suunnitelma ja vaiheet: `docs/MONINPELI.md`. Alla oleva historia on yksinpelin historiaa.

- Online-aloitus: README ilman kuvia (kehitysversio), `<title>` ja manifestien nimi "Hiidenmaa Online",
  päävalikon logon alla **ONLINE** (yksinpelissä 1.0; tarkistusrivit päivitetty).
- **Versio 4.43 – vaihe 0 (erotus yksinpelistä):** kaikki localStorage-/sessionStorage-avaimet `hiidenmaa_` → `hmo_`, IndexedDB `hmo_kuvat`; tuonti
  "Tuo yksinpelin maailmat" (save.js `spImport`, kopio vapaisiin paikkoihin, `hmo_spDone`); manifestit `id`/`start_url`/`scope` `/hiidenmaa-online/`,
  linkin esikatselu (og/twitter) ja `.github`-pohjat uuteen osoitteeseen. **PÄÄTÖS:** yksinpelin etuliite vain `SP_PFX`:ssä (tarkistusrivi v4.43).
  Tallennuksen ladattava tiedosto `hiidenmaa-online_paiva….txt`.
- **Versio 4.44 (m0.01) – vaihe 1 (prototyyppi):** pelaajat näkevät toisensa (PeerJS, isäntämalli, `js/net.js`, `js/netplayers.js`, `js/netmenu.js`).
  **PÄÄTÖS (käyttäjä 15.12.):** päävalikossa Yksinpeli / Moninpeli, moninpelimaailmoilla oma lista (`hmo_mp_*`), siirto ja kopio listojen välillä,
  vanhan maailman voi avata moninpeliin milloin tahansa (docs/MONINPELI.md › Maailmalistat). **PÄÄTÖS:** moninpelin versio `m0.xx` versionumeron perässä,
  nousee joka erässä (`tools/bump.sh … m0.01 m0.02`). Päävalikon ONLINE eeppisenä animaationa. Testi `tools/nettest.mjs`.
- **Versio 4.45 (m0.02) – chat** (käyttäjä 15.12.): Enter avaa (T on tehtävän piilotus), mobiilissa Lisää › Chat, ilmoitus 10 s liittymisestä.
  Katkosvahti ajastimeen + taustavälilehti + latauksen armonaika (KORJAUKSET 197). Isännän lagi: docs/MONINPELI.md › Isännän hitaus.
- **Versio 4.47 (m0.04) – vaihe 2 (yhteinen maailma):** `js/networld.js`. **PÄÄTÖS:** isäntä havaitsee omat muutoksensa vertailemalla (ei koukkuja
  `addPiece`/`spawnDrop`-funktioihin), vieras pyytää; vahinko samoilla funktioilla (`chopDmg`/`pickDmg`/`treeFell`/`logBreak`/`rockBreak`, actions.js);
  säiliöt ja ikkunalliset työpisteet varataan yhdelle kerrallaan. Vain vaiheen 5 asiat (luolasto, ulottuvuudet, alttari, nukkuminen) estetään vieraalta `netGuestBlock`-kutsulla.
  **PÄÄTÖS (käyttäjä 16.12.): tapahtumat, ei jatkuvaa kyselyä.** Jatkuvat ilmiöt lasketaan jokaisen koneella samoilla säännöillä, viesti vain muutoksesta
  (`nwKey`/`NW_CONT`, tasaus 10 s); sää isännältä vain vaihtuessa; salamat yhteisestä siemenestä + kellosta (`netBolt`) – kukaan ei huomaa jaksotusta,
  määrä sama kuin yksinpelissä; sijainnit 20/s liikkeessä, 5/s paikallaan; asetukset vain omaan näkymään. Periaatteet: MONINPELI.md › Vaihe 3.
  ~~SEURAAVAKSI:~~ (tehty v4.48) vaihe 3 (olennot ja taistelu: isännän olennot vieraille nukkeina, kohteeksi lähin pelaaja) – nosta m0.05.
- **Versio 4.48 (m0.05) – vaihe 3 (olennot ja taistelu):** `js/netmobs.js`. **PÄÄTÖS:** isäntä laskee kaikki olennot; vieraalla vain nukkeja
  (`netMobDolls` korvaa `updateMobs`:n, vieraan `spawner`/vartijat eivät synnytä). Tekoäly lukee kohdepelaajaa **`TP`** (ai.js; yksinpelissä `TP===P`),
  isännällä vieras = sijaintiproksi (`nmProxy`), kohde `netMobTgt` (lähin elossa, pysyvyys, lyöjä etusijalla). Tila vain kunkin pelaajan ympäriltä
  ja vain muuttuessa (lähellä 10/s, kaukana 2/s, paikallaan kerran). Osumat vieraaseen `hurt`-viestinä vieraan omaan `mobHurtP`:hen; vieraan lyönnit/nuolet
  pyyntöinä (`mh`/`mi`, isäntä tarkistaa), nuolet näkyvät kaikille (`arw`). Tappo → XP tappajalle (`mobKillStats`), saalis isännän maailmaan.
  **PÄÄTÖS (käyttäjä 16.12. "tuntuu samalta"):** olentojen määrää ja vaikeutta ei kerrota pelaajamäärällä – sama tiheys jokaisen pelaajan ympärillä.
  Isännän kuolema ei enää pysäytä maailmaa vierailta (`netDeadStep`).
  (vaihe 4 siirtyi: ensin v4.49 käyttäjän valikko- ja DEV-toiveet)
- **Versio 4.49 (m0.06) – valikot, pysyvä koodi, DEV moninpelissä** (käyttäjä 16.12., samaan PR:ään kuin vaihe 3): päävalikon logo vasemmalla, riimukoriste
  venytettynä logon alareunaan (läpinäkyvämpi, ei hover-nykintää), **Näppäimet-nappi pois päävalikosta** (Asetusten 1. välilehti), Moninpeli-näkymä korteilla
  samaan teemaan kuin Yksinpeli. **PÄÄTÖS:** moninpelimaailmalla oma pysyvä koodi (Uusi koodi vaihtaa pysyvästi). **PÄÄTÖS:** vieraan DEV vain isännän
  luvalla (DEV-valikko › DEV-tila kaikille → vieraat latautuvat samaan peliin). **PÄÄTÖS: reilu peli** – DEV-tilassa avaaminen kysytään (moninpelissä muiden
  pelattua kahdesti), merkintä "DEV käytetty". DEV-salasana **060648**. Pysäytetyn pelin valikko piirtää 3D:n enintään 5/s, koristeanimaatiot pysähtyvät pelin aikana.
  ~~SEURAAVAKSI: vaihe 4~~ (siirtyi: ensin v4.50 käyttäjän PvP- ja pomotoiveet)
- **Versio 4.50 (m0.07) – PvP, tehosteet muille, aggro ja pomot moninpelissä** (käyttäjä 17.12., uusi PR): `js/netpvp.js`, `js/netboss.js`.
  **PÄÄTÖS:** pelaajat voivat lyödä toisiaan kuten olentoja (sama vahinko, tönäisyn matka, veri, ääni; kohteen oma torjunta ja panssari); **2 s suoja muilta
  pelaajilta** peliin tullessa ja herätessä (olennot voivat satuttaa). Kaikki toiseen pelaajaan liittyvä näkyy muille: veri ja numero, palaminen, soihdun valo,
  onkisiima ja koho, syöminen, jousen veto, istuminen, kaiverrus, kuoleman verilammikko, terveys nimen alla. **PÄÄTÖS (aggro):** lähin pelaaja, mutta uuden
  lähimmän on pysyttävä lähimpänä 1 s ennen vaihtoa; tarkistus 5/s porrastettuna (ei joka ruudussa). **PÄÄTÖS (pomot):** satunnainen 5 s vaihto kauempaan,
  kun matkat ovat lähes samat (≤ 1,5×, molemmat ≤ 30 m); heitot molempiin / vuorotellen / satunnaisesti; ryntäys kauempaan – myös kun toinen on lähitaistelussa
  (jousella ei voi ampua turvasta); maapiikit kahtena rivinä (lähin, sitten seuraava lähin erikseen tarkistettuna); kivisade 50 % jaettuna, 50 % arvottuna.
  Kalmanvartija näkyy vieraille (nukke, herätys, asennot, pomopalkki, musiikki, tehosteet tapahtumina). Uusi moninpelimaailma pitämällä kuten yksinpelissä.
  ~~SEURAAVAKSI: vaihe 4~~ (tehty v4.51)
- **Versio 4.51 (m0.08) – vaihe 4 (pelaajakohtainen tila):** `js/netchar.js`. **PÄÄTÖS:** jokaisella oma reppu, varusteet, taso/XP, terveys, nälkä, saavutukset,
  tavoitteet, tehtävät, kalakirja, löydöt ja kartan sumu (`NCH_PF`); arkut, rakennukset ja maailma yhteisiä. Vieraan hahmo vieraan selaimeen `hmo_char_<flags.wid>`,
  ensikertalainen tyhjästä maailman aloituspisteestä. **PÄÄTÖS (kirjanpito):** kesken olevan siirron aikana hahmoon ei tallennu matkalla olevaa tavaraa (enintään
  lähtötilan verran), arvoesineet eivät tallennu vieraalle. **PÄÄTÖS (hautakasa, yksinpelin tunnun mukaan):** yhteinen maailmassa, **vain omistaja kerää**.
  Taso nimikyltissä; kilpi, selkäesineet ja koristeltu panssari näkyvät muille. Yhteinen tappo: XP jokaiselle osallistujalle kuten yksinpelissä.
  **PÄÄTÖS (käyttäjä 16.12., tauko):** isännän taukovalikko aukeaa moninpelissä aina Käynnissä-tilassa, tauko vain Tila-napista; vieraalla nappi harmaana
  "Pyydä isäntää pitämään tauko".
  Ideajono (online): kauppa-/antoikkuna toiselle pelaajalle (nyt pudotus maahan), isännän vapautus hylätylle hautakasalle (omistaja ei palaa), isännän
  maailman tallennus myös vieraan isoista siirroista (kaatumisen palautuksen riski).
  ~~SEURAAVAKSI: vaihe 5~~ (tehty v4.52)
- **Versio 4.52 (m0.09) – vaihe 5 (Hautakumpu ja ulottuvuudet):** `js/netdun.js`. **PÄÄTÖS:** pelaajat voivat olla eri tiloissa (ulkona, Hautakumpu, eri ulottuvuudet);
  isäntä lataa tilan, kun siellä on joku, ja purkaa sen tyhjänä; olennot ja pomot lasketaan isännällä, vieras näkee vain oman tilansa olennot ja hahmot.
  **PÄÄTÖS (avaimet):** portti, alttari ja Kalmanpesä isännän kautta; isäntä tarkistaa avaimet omasta kirjanpidostaan (`g.val`), vieras luopuu avaimesta vasta
  vahvistuksesta. **PÄÄTÖS (pomon avain):** moninpelissä ulottuvuuspomon avain putoaa maahan pomon kohdalle (kuka tahansa voi poimia; arvoesine, ei kopioita).
  Herätys kenen tahansa astuessa pomohuoneeseen, iskut kaikkiin tilan pelaajiin, viestit/tärinä vain samassa tilassa.
  Ideajono (online): pomomusiikin tarkistus vieraalla ulottuvuudessa, ulottuvuuden olentojen uusiutumisjono (`flags.mq`) isännän ulkopuolisille tiloille.
  ~~SEURAAVAKSI: vaihe 6~~ (tehty v4.53)
- **Versio 4.53 (m0.10) – vaihe 6 (nukkuminen, loppujakso, kierrokset, yhteyden palautus):** `js/netend.js`. **PÄÄTÖS (uni):** yö kuluu, kun kaikki unen piiriin
  kuuluvat ovat sängyssä; unen piiri = elossa ja ulkona (kuollut tai syvyyksissä oleva ei estä, kello hyppää hänelläkin, ei lepoa). Odottaja makaa sängyssä,
  muille ilmoitus "Nimi meni nukkumaan (n/m)". Maailman yö (kasvu, viholliset, tallennus) vain isännällä. **PÄÄTÖS (loppujakso):** alkaa kaikilla samasta hetkestä,
  jokainen voi ohittaa omat lopputekstinsä, maailma jatkuu isännällä, voittoruutu ja kuvat kunkin omia. **PÄÄTÖS (kierros):** Kalmanuhri isännän kautta, uusi
  kierros vain kun kaikki ovat ulkona; sama nollaus kaikilla. **PÄÄTÖS (katkos):** isäntä pitää pudonneen hahmon 10 min; paluu tunnisteella tai samalla nimellä
  (toinen laite → hahmo siirtyy, vanhalle hautakivi), arvoesineet takaisin, ei kopioita; "Yhdistä uudelleen" -nappi.
  Ideajono (online): QR-koodi ja suora liittymislinkki (käyttäjä 16.12., arvioitava ennen työstöä), kauppa-/antoikkuna, isännän vapautus hylätylle hautakasalle.
  ~~SEURAAVAKSI~~ (käyttäjä 16.12.: uusi vaihe 7 kriittisellä läpikäynnillä, tehty v4.54)
- **Versio 4.54 (m0.11) – vaihe 7 (yhteispelin työkalut):** `js/netcoop.js`. Pelaajat kartalla ja minikartalla, pelaajalista (O / mobiili Lisää › Pelaajat),
  yhteyden viive (isäntä mittaa), **PÄÄTÖS (PvP):** maailmakohtainen asetus, oletus päällä, isäntä päättää. **PÄÄTÖS (potkaisu):** isäntä voi poistaa pelaajan;
  paluu estetty saman moninpelin ajan (tunniste + nimi), hahmo säilyy pelaajalla.
  Ideajono (online): yhteinen karttamerkki, chat-mykistys, antoikkuna, QR-koodi + suora liittymislinkki (käyttäjän idea, arvioitu vastauksessa 16.12.).
  ~~SEURAAVAKSI~~ (käyttäjä 16.12.: pomojen heitot, terveys ja armo, nimikyltti, synnytys – tehty v4.55)
- **Versio 4.55 (m0.12) – pomot, armo, nimikyltti ja synnytys moninpelissä (käyttäjä 16.12.):** **PÄÄTÖS (heitot):** yksi arvottu pelaaja, kauempi painolla 1,1 ^ sija,
  5 % kaikkiin. **PÄÄTÖS (viimeinen vaihe):** +0,4 s ennakko heittoihin ja kivisateeseen, vain moninpelissä (yksinpeli ennallaan). **PÄÄTÖS (terveys):** 1,5× / 2,3×
  (4+: +0,8), pelaajat = isäntä + liittyneet. **PÄÄTÖS (armo):** jokainen paikalla oleva pelaaja 2 kaatumista; täyttyessä pysyvä kuten yksinpelissä. **PÄÄTÖS
  (synnytys):** yhdessä olennot summa −30 %, viholliset −50 %, satunnainen tahti ja etäisyys, turvaraja 34 m muihin; erillään kuten yksinpelissä. Toisten tasoa
  ei näytetä; kylläisyyspalkki alle 50 %:ssa. Tarkistettu: kilpi kuluu PvP:ssä kuten olennoilta, lyöntietäisyys sama kaava.
  Tulevaisuuteen (käyttäjä: "palataan siihen myöhemmin"): suorituskyky 3+ pelaajalla (olentojen piirtoraja muille, synnytyksen jako).
  ~~SEURAAVAKSI~~ (käyttäjä 17.12.: viivojen ennakko, näkyvyys, rakentaminen, tilat – tehty v4.56)
- **Versio 4.56 (m0.13) – ennakko ja väistely, näkyvyys muille, rakentaminen, tilat (käyttäjä 17.12.):** **PÄÄTÖS (ennakko):** väistelijä = vähintään 2 yli 100° suunnanvaihtoa
  5 s:ssa → ei ennakkoa (isku nykyiseen paikkaan); lisäksi 30 % kerroista ei ennakkoa koskaan ("välillä"); viivat (maapiikit, tulilinjat) ennakoivat 0,45 s vasta
  pomon terveyden ollessa alle 10 %. Valittu arvonta "joka 3. heitto 50 %" -mallin sijaan, koska kiinteää rytmiä voi oppia hyödyntämään. Vain moninpelissä.
  **Näkyvyys:** vavan osat (kela, siima, koho/viehe, syötti), heitetty koho/viehe, roikkuva kala, kala kädessä oikean kokoisena, kalapakki tasonsa näköisenä.
  **Rakentaminen:** tarkistettu testillä (laji, paikka, kierto, asento, mallin osat ja koko samat); korjattu sankarin laatta (näytti jokaiselle oman nimen).
  **Tilat:** kylmä/lämmin/märkä lasketaan kullakin itse yhteisistä tiedoista (tulet, rakennukset, sää, yö) → sama sääntö kaikilla; testattu nuotiolla.
  **PÄÄTÖS (kalakirja, käyttäjän kysymys):** ei omistajaa – kirja näyttää aina lukijan oman saaliin, tiedot ovat pelaajassa, uuden voi tehdä; kanteen lukijan nimi.
  **SEURAAVAKSI:** `docs/MONINPELI.md` › "AVOIMET – tehtävä seuraavaksi" (5 testivirhettä v4.56-ajosta, QR + liittymislinkki, lopputekstien "sinulle", vaihe 8).
  **PÄÄTÖS (käyttäjä 17.12.):** kaikki AVOIMET-kohdat (A testit, B pyynnöt, C ideat) käsitellään klo 5.16 ajastetussa ajossa, uusi PR; QR-koodi halutaan,
  jos se toimii hienosti. ~~SEURAAVAKSI~~ (tehty v4.57)
- **Versio 4.64 (m0.21) – kyykky/kilpi/uni muille kuten omalla, herätyspaikka heti kuollessa, pystyilmoituksen viive (käyttäjä 17.12.):**
  1. **Kyykky, kilpi ja uni muille kuten omalla (käyttäjä 17.12.):** netplayers.js `npAnim`: kyykky pehmeästi `o.cK` (kExp 9; reidet −1, polvet 1,8, lantio −0,3,
     runko 0,1, kyykkyaskeleet, kädet sivuilla `o.zA` → npLife), torjunta `o.bK` (kExp 10; vasen −1,05/−0,8, kyynärpää −1,2, kilpi eteen `npShieldFace`),
     kyynärpäiden luonnollinen koukku kuten player.js. Mitattu nivel nivelestä (oma vs. nukke, ero < 0,2 rad): seisoo, kyykky, kilpi, kyykky+kilpi, sängyssä.
  2. **Herätyspaikka heti kuollessa (käyttäjä 17.12.):** `respawnPos` (player.js) = oma sänky tai aloituspiste; kuolinruudun tullessa tallennus heti
     (`saveGame` / vieras `ncSave(true)`), `serP` (save.js) tallentaa kuolleen herätyspaikkaan herätyksen arvoin, `unloadSave` myös kuolleena → sivun sulkeminen
     kuolinruudussa ei palauta kuolinpaikkaa eikä kuolemaa edeltävää tilaa (tavarat hautakasassa). Vieras: `dead` hahmon tiedoissa → ncAfterLoad (ennallaan).
  3. **Pystyasennon ilmoitus vasta 3 s:n jälkeen** (boot.js `PORT_DELAY` 3000, `PORT.since`/`PORT.tm`); vaakaan → heti pois.
- **Versio 4.63 (m0.20) – poissa 20 s katkaisu, tönäisy ja äänet poissa olevalle, elävä seisonta muille (High+), tilat paluussa (käyttäjä 17.12.):**
  1. **Poissa yli `NAW_DROP` 20 s → isäntä katkaisee yhteyden** (`{t:'bye',why:'away'}`, chat "… oli poissa yli 20 s – yhteys katkaistiin."). Hahmo, paikka ja poissaolon
     tulos jäävät isännälle (`NAW.pend`, `nawCopyPos` päivittää hahmokopion paikan) → Yhdistä uudelleen jatkaa samasta kohdasta. Nimikyltin "· poissa" tummanpunaisena `NP_AW_COL`.
  2. **Osuma poissa olevaan tönäisee** (`nawKb`: `NAW_KB0` 0,6 m + iskun oma tönäisy / 4,5, enintään `NAW_KB_MAX` 4 m, seinät ja maa) – paikka muille heti, palatessa
     vieras siirtyy siihen (`awr.p`). Kaatumissuunta iskun suunnasta. **Kipu- ja kuolinäänet** soittaa jokainen kone itse hahmon kohdalla (netpvp.js `npAwSnd`);
     palatessa vieraan oma kipu/kuolema ei lähde muille uudelleen (`NAW.qT` 4 s, `netSndOut`).
  3. **Muiden pää** jäi kuoleman jälkeen −0,3 rad (yläviistoon) – nyt pää palautuu aina perusasentoon (`npLife`). KORJAUKSET 247.
  4. **Elävä seisonta muille (High+ ja Ultra, `npLifeOn`):** hengitys, AFK-eleet (pää katselee, paino jalalta toiselle, venyttely, rapsutus paljaalla kädellä) ja F-tarkastelu
     (käsi IK:lla, käden suunta, pää seuraa; heitot/pyöritykset pois) piirretään omalla koneella. Lähettäjä: AFK-lippu 262144 (`NP_AFK_F`) ja tila kohta 15 `netInspX` [animaatio, suunta, R×3].
  5. **Nimikyltin terveyspalkki aina `NP_BAR_W` 150 px** (ei nimen mukaan); nimen laatikko venyy pitkälle nimelle.
  6. **Puhelimen ONLINE-intro** ilman 3D-kääntöä ja suotimia (`olInM`) – iOS piirsi violetin viivan. KORJAUKSET 246.
  7. **Paluussa tilat ennallaan:** puhelimen kyykky- ja juoksukytkin (valmiiksi kyykyssä) ja valittu pikapaikka hahmon tietoihin `st` (`ncStNow`/`ncStApply`).
  8. **Pomomusiikki yhtä aikaa** (netcoop.js `NBMU`/`nbMuTick`/`nbMusCtx`): isäntä kertoo hereillä olevat pomot muuttuessa `{t:'bmu'}` (tila, tyyppi, paikka,
     herätyksen kulunut aika); musiikki soi kaikilla samassa ulottuvuudessa tai maailmassa `NB_MU_R` 120 m säteellä, samalla ajoituksella (main.js musicCtx).
  9. **Salama samassa paikassa kaikilla** (networld.js `nwBoltAnchor`, render.js `strikeBolt(…,{x,z,r})`): ankkuri = ulkona olevista pelaajista yhteisellä
     satunnaisluvulla valittu, muoto yhteisestä siemenestä; ukkosen viive oman etäisyyden mukaan. Ei viestejä.
  10. **Uudelleensyntyminen** tarkistettu: jokainen herää omaan herätyspaikkaansa (`P.spawn` hahmon tiedoissa) tai aloituspisteeseen; toisen sänky ei vaikuta.
  11. **Palavan olennon valo jäi maahan** (kuoli tuleen tai poistettiin alueelta lähtiessä): valo sammuu kuollessa ja poistettaessa (`mobRemove`, `fireLight.on`). KORJAUKSET 248.
  12. **Paluu istuen ja kala koukussa:** istuin tallentuu tiloihin (`st` 4–7) → palatessa istuu samalla paikalla. Lähtiessä koukussa oleva kala putoaa
      maahan sätkimään kaikilla (netcoop.js `netFishFall`/`nwFlop`, `{t:'flp'}`/`{t:'flx'}`), `NWF_T` 3,5 s jälkeen siitä tulee maassa oleva kala (vedessä ui pois).
      Kalastuksen kesken oleva heitto ei palaudu (vapa on kädessä, heitä uudelleen).
  Testit (nopeat): kahden selaimen pikatesti (tönäisy, äänet, 20 s katkaisu, hahmokopion paikka, AFK/tarkastelu nukelle, pää, palkki, tilat) + puhelinemulaation kuva.
  13. **Chat (käyttäjä 17.12.):** historia enintään `CHAT_KEEP` 20 viestiä (vanhin pois ensin); tietokoneella hiiren rulla vierittää historiaa chatin ollessa auki
     (`chatWheel`, ei pikapaikan vaihtoa/zoomia; ylös vieritetty kohta pysyy uuden viestin tullessa). Ei jää jumiin: kentässä Esc/Tab sulkee; kentän ulkopuolella
     Esc, P, Tab ja valikkonäppäimet (`CHAT_EXIT`, `chatExitKey`) sulkevat; samoin paneelin avaus, valikko ja fokuksen katoaminen yli 1,5 s (`chatLost`).
  14. **Pomot moninpelissä (käyttäjä 17.12.):** terveys vähintään kahden pelaajan mukaan moninpelimaailmassa (`NB_HP_MIN_N` 2, `nbMpWorld`; saaliit todellisesta
     määrästä `nbRealN`), nopeus +15 % (`NB_SPD_K` → `m.nbSpd`, ai.js `moveMob`), ryntäyksen jälkeen kohde lähin (`nbAfterCharge`, ai.js + dungeons.js), ryntäys
     80 % kohteeseen asti (`nbChargeStep`: `NB_CH_FULL_P` .8, `NB_CH_OVER` 2 m, a.t pidetään `NB_CH_HOLD` 1,4:ssä enintään `NB_CH_EX_MAX` 2,5 s; nukelle `ax` →
     `nbChargeHold`; effects.js jalat `a.ex`). Tarkistettu: terveys MP > SP, kesken liittyvä näkee pomon (nukke, terveys, palkki, musiikki) ja hänen iskunsa osuvat.
     Yksinpeli ennallaan.
  15. **Näyttö ei sammu pelatessa (käyttäjä 17.12.):** Screen Wake Lock (main.js `WAKE`/`wakeTick`/`wakeWant`, `WAKE_DT` 2 s, epäonnistuessa `WAKE_RETRY` 10 s,
     uusi yritys kosketuksesta/näppäimestä): lukko pelin aikana, ei päävalikossa eikä taukovalikossa (moninpelissä myös tauolla). Ei tukea → ei mitään.
  16. **Verilammikot häipyvät aina:** toisen pelaajan kuolinlammikko jäi pysyvästi, kun hän lähti kuolleena tai hahmo oli piilossa herätessä → `poolRelease`
     (effects.js, `POOL_REL_T` 6 s; ruumiin poisto 2,5 s tasaisesti). Osumaläikät (10 s) ja olentojen lammikot tarkistettu – kunnossa. KORJAUKSET 249.
- **Versio 4.62 (m0.19) – poissa oleva pelaaja, ruumis, paluu samaan paikkaan, hautakasojen näkyvyys (käyttäjä 17.12.):**
  1. **Ruumis puoliväliin:** herätessä muiden koneilla hahmon paikka liukui kuolinpaikasta syntymäpaikkaan, ja ruumis kopioitiin liukuman kohdalta. Nyt kuollut/elossa-vaihdossa
     ja yli `NP_SNAP_D` 8 m siirrossa ei liu'uteta (netplayers.js `npTick`). KORJAUKSET 242.
  2. **Poissa (välilehti taustalla / puhelin lukossa):** vieras ilmoittaa heti `{t:'aw'}`, hiljaisuus yli `NAW_SIL` 6 s = poissa. Isäntä laskee vahingon itse (olennot, nuolet,
     PvP, kaatuva puu; suoja-aika `NAW_INV`, panssari tilan panssarista), osumat ja kaatuminen näkyvät muille heti, hahmo ei liiku, kyltissä "· poissa", pelaajalistassa
     Poissa. Palatessa `{t:'awr'}` → terveys vähenee / kaatuu siihen, missä oli. Katkesi poissa ollessa → tulos odottaa paluuta (`NAW.pend`). netcoop.js. KORJAUKSET 243.
  3. **Paluu samaan paikkaan:** isännän kopio ratkaisee (v4.61); Hautakummusta tai ulottuvuudesta lähtenyt palaa sisäänkäynnin eteen (`ncOutPos`). Kaatuneena lähtenyt herää
     sängystä/aloituspaikalta + ilmoitus "Olit kaatunut. Hautakasasi odottaa kaatumispaikalla.", muuten "Jatkat siitä, mihin jäit."
  4. **Poissa olevan pelaajan hautakasa ei näy muille** (ei kartalla, ei majakkaa, ei kerättävissä) – `ncGraveShown`, pelissä olevat `{t:'onu'}`. Hylätty kasa näkyy kaikille.
  5. **Asetusten "oletus"-merkki** päivittyy heti liukuria tai valintaa muutettaessa (`defTagH`/`defTagSync`, `bindSld`). KORJAUKSET 244.
  6. **Minikartta:** muiden pelaajien nuoli = sama muoto kuin oma, 70 % koosta (`NCO_MAP_K`).
  7. **Pystyasennon ilmoitus kaikille puhelimille** (boot.js `PORT`/`portWant`/`portHint`/`portCheck`, `#portHint`): puhelin pystyssä → "Peliä pelataan vaakatasossa –
     käännä puhelin vaakaan" + kääntyvä puhelin -animaatio (`phRot`), peli tauolle, "Jatka silti" (nollautuu vaakaan käännettäessä). Kääntölukituksessa anturi (`rotGx`/`rotGy`)
     ratkaisee: vaakaan käännetty puhelin ei näytä ilmoitusta. Kerros `documentElement`issä (ei kierretyn bodyn sisällä). Skaalausilmoitus `#fitHint` ennallaan, ei päällekkäin.
  Testit (käyttäjä: nopeat, laajat vain pyynnöstä): syntaksi + kahden selaimen pikatesti (poissa, kuolema, ruumis, hiljaisuus, hautakasat, paluupaikka, kartta, oletus-merkki).
- **Versio 4.61 (m0.18) – varmuuskopiot ja hahmot isännälle (käyttäjä 17.12., suunnitelma `docs/MONINPELI.md` › Vaihe 9):**
  1. **Varmuuskopio** (Asetukset › Tallennus, maailmakortin pito 1 s): koodi `HM2:` = `{bk:1,m,s}` (m = nimi, lista sp/mp, päivä, taso, kartta, seed, pelattu aika,
     DEV-merkki, moninpelin koodi, pelaajamäärä), .txt-tiedosto `hiidenmaa-online_<nimi>_paiva<N>_<pvm>.txt`. Toisella laitteella **Jatka tätä maailmaa** = täsmälleen
     sama peli (sama `flags.wid`, sama paikka listassa jos laitteella jo on; moninpelimaailma isännöidään samalla koodilla). **Tuo kopiona** = uusi tunniste, nimi "(kopio)".
  2. **Tuonti kysyy aina ensin:** kortti (nimi, yksin-/moninpeli, päivä, taso, aika) → Jatka / Kopio / Peruuta; laitteen tallennus uudempi → erillinen varmistus;
     lista täynnä → valitaan korvattava + punainen varmistus; auki oleva peli → Tallenna ja avaa / Älä tallenna / Peruuta; moninpelin isäntä → ensin sulkeminen;
     vieras ei voi tuoda. DEV-varmuuskopio ilman DEV-merkintää → DEV-varoitus. Vanha pelkkä tallennuskoodi kelpaa ("Tuotu maailma").
  3. **Vain isäntä saa varmuuskopion.** Vieras näkee selityksen; isäntä voi antaa **varmuuskopio-oikeuden** Pelaajat-valikosta → vieras pyytää (`bkq`), isäntä tekee
     koodin ja chattiin rivi "X otti maailmasta varmuuskopion".
  4. **Hahmorekisteri `NCHR` isännällä** (tallentuu maailmaan `nchr`, mukana varmuuskopiossa; vieraille ei lähetetä): jokaisen pelaajan hahmo (60 s välein + lähtiessä).
     Isännän kopio ratkaisee liittyessä → toinen laite tai tyhjennetty selain saa hahmon isännältä. **Pelaajat-valikko** (Moninpeli › Pelaajat ja oikeudet / maailmakortin
     Pelaajat): nimi, taso, pelissä/viimeksi, Siirtokoodi, Varmuuskopio-oikeus, Poista hahmo.
  5. **Siirtokoodi** (XXX-XXX, 24 h, kertakäyttöinen): isännältä tai itse (Moninpeli › Jatka toisella laitteella). Uudella laitteella Liity-kohdan "Jatkatko hahmoasi
     toiselta laitteelta?" → hahmo siirtyy uudelle tunnisteelle (pito, hautakasat, vanhalle hautakivi). **Nimellä ei enää siirry hahmo**; nimi on yksilöllinen
     samanaikaisesti (liittyminen ja nimen vaihto estetään), nimen vaihto säilyttää hahmon. Vanha laite ei pääse, kun hahmo on pelissä toisella.
  Testi `tools/bktest.mjs` (yksinpeli + moninpeli). KORJAUKSET 239–241.
- **Versio 4.60 (m0.17) – puhelimen kääntölukitus: näkymä ei enää käänny 180° kallistettaessa (käyttäjä 17.12.):**
  iPhonella kääntölukitus päällä ja puhelin vaakaan: kun yläreunaa kallisti itseä kohti, näkymä kääntyi yhtäkkiä toisin päin. Syy: puoli luettiin pelkästä
  gammasta (−90…90°), joka vaihtaa etumerkkiä, kun puhelin ohittaa pystyn (beta hyppää samalla 180°). Nyt puoli = painovoiman sivukomponentti näytön tasossa
  `cos(beta)·sin(gamma)` (boot.js `rotGx`/`rotSide`), päätös vain kun puhelin on selvästi sivuttain (`ROT_GX_MIN` 0,6 ja 1,3 × pituussuunta), muuten puoli pysyy.
  Simuloitu kallistus −70…70° molemmilla puolilla: vanha hyppäsi pystyn kohdalla, uusi pysyy. KORJAUKSET 238. (Laaja nettest v4.59:n jälkeen 221/221 OK.)
- **Versio 4.59 (m0.16) – roskakori, aika tahdissa, äänet ilman tuplia, yksi latausnäyttö (käyttäjä 17.12.):**
  1. **Roskakori** (työpisteet, taso 15, `puu` 6, vasara + työpenkki 20 m): avoin puusaavi, aukeaa arkkuikkunaan (8 paikkaa, ei laajennusta). **Tyhjennä** →
     sisältö häviää 60 s:ssa (laskuri ikkunassa ja kehotteessa, Peru tyhjennys). Pelin läpäisyyn tarvittavat arvoesineet (`isValuable`) eivät tuhoudu:
     ne arvotaan saaren arkkuihin (`relocateValuable`). Moninpelissä tyhjentää isäntä, ei kun vieras pitää koria auki. Ei kelpaa "Rakenna arkku" -tavoitteeseen.
  2. **Aika samaan tahtiin:** ennen isäntä lähetti ajan 30 s välein ja vieras hyppäsi siihen (> 0,5 s ero → valon nytkähdys; selaimen jumi 5–10 s tai
     alle 10 FPS jätti vieraan jälkeen). Nyt kello käy kaikilla, isäntä lähettää aikaleiman `{t:'tk'}` 4 s välein omalla kellollaan (`hs`), vieras suodattaa
     viiveen (pienin havaittu = tuorein), mittaa isännän todellisen tahdin ja kiriää eron liukuen (τ 1,6 s, iso ero 2,6 s); heti hypätään vain unessa,
     keskiyöllä tai unen jälkeen (`j`). Testi: tasainen ero < 0,3 s, 5–6 s jumi kiritään ilman hyppyä.
  3. **Äänet muille ilman tuplia:** testi laski jokaisen soitetun äänen molemmilla koneilla – vieraan puunhakkuu kuului isännällä kahdesti (isäntä soitti
     osuman itse käsitellessään lyönnin + vieraan lähettämä) ja kaatumisääni kummallakin kahdesti (oma + toisen lähettämä). Nyt maailman tapahtumat
     (puu kaatuu, tömähdys, kivi/tukki hajoaa) `loc:1` = jokainen kone soittaa itse; isäntä ei soita vieraan osumaa/rakennusta/purkua/korjausta;
     verkosta tulleiden maailman toistojen äänet eivät kaiu takaisin (`NET.rx`, oma poiminta/purku `tx`). Kirous kulhon kaatuessa kuuluu muille suun äänenä.
  4. **Latausnäyttö kahdesti** liittyessä (sivun lataus + yhdistäminen, "lataus valmis" kahdesti) → sama latausnäyttö jatkuu (`ldActive`/`ldShowOnce`, `__ldNet`).
  5. **Taukopyyntö tietokoneella:** hiiri on lukittu → **P** = Pidä tauko, **Enter** = Ei nyt (merkit ilmoituksessa); puhelimella napautus (testattu).
  6. **Kodin lämpö vieraalla** tarkistettu: isännän talo suojaa, isännän soihtu lämmittää, isännän avaama ovi huomataan (kukin laskee oman hahmonsa).
  7. **Matala FPS (käyttäjä: isäntä 5 FPS vs vieras 5 FPS):** uusi lyhyt testi `tools/netfps.mjs` (n. 6 min, kaksi asetelmaa, rAF-jarru 200 ms/ruutu):
     aika, liike molempiin suuntiin, puun kaato + samat tukit, tukin hajoaminen, poiminta, taistelu, chat, tauko/jatko, uni, yhteys. **Löytyi:** alle 10 FPS:n
     isäntä hidasti koko maailman (kello, olennot) kaikilta puolinopeuteen, koska ruudun maailma-askel oli rajattu 0,1 s:iin → moninpelissä `WSTEP_MAX_NET` 0,25 s
     (osa-askelin, yksinpeli ennallaan; KORJAUKSET 237). Lisäksi aikaleiman kello edellisen ruudun lopusta (`NETW.hsLag`) → vieraan ero isännän ollessa 5 FPS
     noin 0,3–0,7 s (ennen ~2 s), vieraan ollessa 5 FPS 0,05 s. Kaikki rivit OK molemmissa asetelmissa.
- **Versio 4.58 (m0.15) – QR-koodin viimeistely ja kartan nuoli (käyttäjä 17.12.):**
  QR teemana pyöristetyistä neliöistä, ruskea muste "leimattuna" pergamenttiin (musteen kuviointi, painauma, paperin syy, kuluneet reunat vain hiljaisella alueella).
  Napautus vaihtaa perinteiseen mustavalkoiseen 1,5 × (136 → 204 px) **ilman näkymän uudelleenpiirtoa** (ennen kortit liikahtivat): ristihäivytys + kasvu 0,45 s,
  kortti venyy sulavasti molempiin suuntiin, leveässä asettelussa nimisarake kapenee saman verran (`--nmW` 280 → 212 px), joten painikkeet eivät rivity.
  Teksti "Skannaa puhelimella" pois. Paikannuskulmien pyöristys rajattu (1,6/1/0,8): voimakkaampi (2,1) esti lukemisen – QR-lukija testasi koot 136–400 px.
  Muiden pelaajien nuoli kartalla oli 180° väärin (kulki takaperin) → korjattu. `netMenuRender` säilyttää vierityksen.
  **Kotinäytön sovellus ja QR (käyttäjän kysymys):** Androidilla asennettu sovellus (Chrome WebAPK) avautuu linkistä itse, kun osoite on sovelluksen alueella
  (`scope` /hiidenmaa-online/ – linkki on). iPhonessa ei ole keinoa: iOS avaa linkit aina Safarissa, ja kotinäytön sovelluksella on oma tallennus →
  Safarissa (ilman nimeä) ohje "Pelaatko kotinäytön sovelluksella? Avaa se ja syötä koodi X" (`netLiityIosTab`).
  **Kuolema ja äänet muille (käyttäjä: "katso miten kuoleminen toimii ja näkyy toisilla … äänet kuten halusin"):** tarkistettu kahdella selaimella
  molempiin suuntiin: kaatuminen alkaa alusta ja päätyy maahan samaan suuntaan, kuolinhuuto kuuluu muille, hautakasa näkyy, herännyt pystyssä;
  toimintaäänet muille −30 % (`NP_SND_K`), suun äänet −51 % (× `NP_VOICE_K`). **Uutta:** kaatuminen muusta kuin PvP-iskusta kaikkien chattiin syyn
  kanssa ("Matti kaatui – Susi oli vahvempi.", "Isäntä hukkui.") – `netDeathNote` (player.js `playerDie`) → `{k:'kd'}` → `pvDeathTxt`; ennen tieto vain PvP:stä.
  **Erä 2 (käyttäjä 17.12.: tukit, puun isku, istuminen, PvP, puukasan lagipiikki, esineiden liike, taukopyyntö):**
  1. **Tukit eivät hajonneet** (hakkausjäljet näkyivät): vieras laski tukit itse puun koosta, joka oli tallennuksessa pyöristetty (0,01) → raja 1,3
     ylittyi eri tavalla → eri määrä/pituus tukkeja → isäntä ei löytänyt vieraan lyömää tukkia. Nyt isäntä lähettää tukkien päätepisteet
     (`{t:'lg+'}`, tilannekuvassa samoin), vieras rakentaa ne (`logAdd`), ja isäntä käyttää varalla vieraan lähintä tukkia + korjaa vieraan tukit.
  2. **Kaatuva puu** osuu jokaiseen pelaajaan (kukin laskee oman hahmonsa); vieraan koneella puu vahingoitti olentoja toistamiseen → olennot vain isännällä.
  3. **Istuminen muille:** korkeus oli kiinteä −0,45 (20–27 cm liian alhaalla) → istuimen korkeus tilassa (kohta 14), sama asento kuin omalla.
  4. **PvP-kytkin** toimii (nettest: pois → ei kohteita/vahinkoa, päälle → taas). 5. **Puukasan lagipiikki:** syy ensimmäisen pudotetun esineen
     ja sirpaleiden varjostinten käännös (~10 ohjelmaa) → käännetään latauksessa (`ldWarmSprites`); tukki pudottaa saman määrän puuta enintään
     3 pinona (`LOG_DROP_MAX`). **Esineiden liike moninpelissä:** isäntä lähettää lähtöpaikan ja -nopeuden kerran, kaikki laskevat pudotuksen,
     isäntä lähettää lopuksi tarkan lepopaikan (`drp`) → sama paikka, ei jatkuvaa liikennettä.
  6. **Taukopyyntö:** vieraan nappi ei tehnyt mitään (harmaa) → "Pyydä taukoa" lähettää `{t:'pq'}`, napissa tila (lähetetty / isäntä piti tauon),
     tekstit yhdellä rivillä (ei korkeuden hyppyä mobiilissa); isännälle ilmoitus `#pqAsk` (Pidä tauko / Ei nyt, 15 s palkki, chat-rivi, ääni).
  7. **Iso maailma ei päästänyt liittymään** (nettest löysi): PeerJS:n JSON-kanava hylkää yli 16 300 tavun viestin ja katkaisee yhteyden
     ("Isäntä sulki yhteyden"). Tilannekuvan 16 000 merkin pala + lainausmerkkien escapet + ääkköset ylitti rajan, kun maailma kasvoi.
     Nyt `netSend` pilkkoo jokaisen yli 4000 merkin viestin paloiksi `{t:'bg'}` (4000 merkkiä, pahinkin tapaus alle rajan), `netBig` kokoaa (KORJAUKSET 233).
  PvP-isku palavaan pelaajaan antoi ensin kaksi riviä ("paloi" + "kaatui iskuusi") → `netDeathNote` ohittaa, kun `NETPV.by` on asetettu (nettest löysi).
- **Versio 4.57 (m0.14) – vaihe 8: tilannekatsaus, QR ja liittymislinkki, reiluus pelaajamäärän mukaan (ajastettu ajo 17.12.):**
  **PR 15:n testivirheet:** kolme oli testin omia (virveli vie molemmat kädet → pakki riisui vavan; vieras rakensi laatan yli `NW_BUILD_R` 16 m päähän),
  ulottuvuuspomon kaato satunnainen (yksi isku voi jäädä `NM_HIT_RATE`-rajaan → testi lyö uudelleen), onkirivi 3 → 6 uusintaa. Peliä ei tarvinnut muuttaa.
  **PÄÄTÖS (QR, käyttäjä: "haluan jos toimii hienosti"):** oma kooderi `js/netqr.js` (tavutila, M, versiot 1–10), luettu oikeaksi QR-lukijalla kaikissa
  versioissa sekä kuvakaappauksesta teeman väreissä ja mustavalkoisena; isäntäkortin oikeassa reunassa, napautus = mustavalkoinen, palaa teemaan näkymään palatessa.
  **PÄÄTÖS (linkki):** `?liity=KOODI` (+ oma yhteyspalvelin mukaan); nimellä liitytään heti, ilman nimeä koodi kenttään ja nimen pyyntö; parametri pois osoitteesta heti.
  Puhelimella "Kopioi liittymislinkki" = jakovalikko. **Lopputekstit:** "Suurimmat kiitokset: Sinulle" aina, ei pelaajan nimeä.
  **PÄÄTÖS (pomon saalis, käyttäjä):** moninpelissä jokaiselle pelissä olevalle oma arvottu erä, varattu omistajalleen `NB_RSV_T` 120 s (sitten kaikille);
  niukat arvoesineet arkuissa (`NB_SCARCE` hiidenkivi) × pelaajamäärä avaushetkellä; vartijan sydän jokaiselle (`flags.sydN`, census). **Avaimet ja sinetti
  pysyvät yksittäisinä** – portti aukeaa yhteisesti, joten useampi avain ei auttaisi. **Pomon terveys:** liittyminen päivittää heti (`nbHpNow`); korjattu:
  kierroksen `cycScale` säilyy pelaajamäärän muuttuessa (`m.nbHpM`, ennen pohja jäi vanhaksi). **Uusiutuminen:** ulottuvuuden/Hautakummun olennot uusiutuvat
  myös, kun siellä on vain vieras (`ndAreaLive`/`ndAreaNear`). **Ideajono:** karttamerkki (oikea klikkaus / pitkä painallus, 120 s, suunta chatissa),
  chat-mykistys pelaajariviltä (istunnon ajan), hylätty hautakasa vapautuu kaikille (omistaja poissa + 1 h peliaikaa, `NCH_GRAVE_FREE`),
  isäntä tallentaa 6–45 s vieraan arkku-/poiminta-/purkusiirron jälkeen (`nwSaveSoon`). **PÄÄTÖS (antoikkuna):** ei tehdä – pudotus maahan + varaus riittää,
  ja suora siirto pelaajalta toiselle vaatisi kaksivaiheisen kirjanpidon (kopioriski). **Tarkistettu, ei muutoksia:** ylipaino (hidastus omalla koneella,
  muut näkevät hitaamman liikkeen), lisävahingot (raaka vahinko < `NM_DMG_MAX` 250), ohjeet/vinkit (uni, tauko, armo jo moninpelille), pomomusiikki vieraalla
  (pomopalkin nukke), mobiili (linkki, chat, valikot, QR). **Mittaus 3 pelaajaa, 24–36 olentoa:** isäntä lähettää 6–8 kt/s (olentojen tila ~75 %), vieras 0,1–0,2 kt/s;
  verkkokoodi 0,3–0,6 ms/ruutu hitaassa testiympäristössä → optimointia ei tarvita nyt.
  Ideajono (online): kauppa-/antoikkuna (ei nyt, ks. päätös), QR myös vieraalle ("kutsu kaveri"), isännän näkymä hylätyistä kasoista.
- **Versio 4.46 (m0.03) – moninpelin hallinta** (käyttäjä 15.12., ennen vaihetta 2): **PÄÄTÖS:** vieras putoaa pelistä → peli jäätyy ja häipyy päävalikkoon
  ILMAN sivun uudelleenlatausta + ilmoitus "Yhteys katkesi. Syy: …" (ennen puhelimessa "napauta pelataksesi"). Isännän muistissa oleva maailma → seuraava
  maailma avautuu uudelleenlatauksella (`NET.dirty`). Isäntä: Uusi koodi (vanha lakkaa toimimasta, pelissä olevat jatkavat) ja Lukitse. Viimeisin koodi muistiin.
  Nimi pakollinen ennen peliä, vaihdettavissa kesken pelin. **PÄÄTÖS (tauko):** vain isäntä pysäyttää, ja se pysähtyy kaikilla; vieraan valikko ei pysäytä.
  Chat: ilmoitusääni, puhelimessa paikka laatikoiden alla.
  **SEURAAVAKSI:** vaihe 2 (yhteinen maailma: kellonaika ja sää isännältä, rakentaminen/kaato/poiminta isännän kautta) – nosta m0.04.

## ⭐ TÄRKEINTÄ NYT (päivitetty v4.42, 15.12.2026)

- **Versio 4.42 – peli 1.0 (BETA pois)** (käyttäjä 15.12.): päävalikon logon alla nyt näyttävä kultainen "1.0" (`.mBetaT`: Cinzel Decorative 25 px, kultaliukuma + hehku, hidas kiilto `mVerShine`, koristeviivat; `display:flex` + `max-content` – inline-flex nosti väliä otsikon rivikorkeuden takia), README "versio 1.0". Tarkistusrivit päivitetty.

- **Versio 4.41 – mobiilin rakennusosan tietoikkuna** (käyttäjä 15.12.): buildinfo.js – puhelimella aluksi vain pyörivä 3D-kuva (`biCompact`), vieritys avaa tiedot (`biOpen`) ja "Lukitse auki" -napin; vieritys ei enää sulje ikkunaa. ui.js `#binfo` paneelipoikkeuksiin. Tarkistettu samalla: onki ja virveli (heitto, kelaus) toimivat mobiilissa. KORJAUKSET 195.

- **Versio 4.40 – ensimmäisen ongen ääni soi loppuun** (käyttäjä 14.12.): process_sounds.py kalastuksen `act` (= silmukka) tyhjäksi; eka_onki käsitelty uudelleen kertaäänenä (1,28 → 1,49 s, ei ristihäivytystä alkuun). KORJAUKSET 194.

- **Versio 4.39 – kiviarkku kivinen, arkkujen kannet oikeaan suuntaan** (käyttäjä 14.12.): pieces.js kiviarkku `makeChest('kivi',…)` (landmarks.js: kivipinta ilman hehkuriimuja; `'stone'` = kohteiden riimuarkku) ja kiviovien lehti kiveä; dungeons.js `chestFace` kääntää ulottuvuuksien arkut/kirstut etupuoli avoimeen ruutuun (ennen aina +z → osa avautui seinää päin), story.js kiviröykkiön arkku kulkuaukkoon. KORJAUKSET 193.

- **Versio 4.38 – hakukentät kuten Å-valikko** (käyttäjä 14.12.): input.js kirjoitusohjaus (`sf`-taulukko) – kun hakukentästä on napsautettu pois ja aletaan kirjoittaa, vanha teksti korvautuu (`fresh`); aktiivisessa kentässä kirjoitus jatkuu. KORJAUKSET 192.

- **Versio 4.37 – hakukentän ruksi tyhjentää haun** (käyttäjä 14.12.): input.js `vcSearchClear`/`VC_CLR_W` 34 px – virtuaalisen osoittimen napsautus hakukentän ruksiin tyhjentää kentän ja palauttaa listan (ennen vain valitsi tekstin). KORJAUKSET 191.

- **Versio 4.36 – ei hiiren lukitusta puhelimessa** (käyttäjä 14.12.): input.js `requestLock` ei pyydä lukitusta, kun `MOB.on` (selaimen Esc-ilmoitus jäi Samsungilla ruudulle); `pointerlockchange` ohitetaan mobiilissa, mobile.js `mobLockOff` vapauttaa vanhan lukituksen. Tietokone ennallaan (KORJAUKSET 190).

- **Versio 4.35 – auringon varjo juuresta, kirjoitusvirheet** (käyttäjä 13.12.):
  - **Varjo alkaa esineen juuresta** (render.js `sunBiasApply`, `SUN_B_M` .012 + `SUN_B_TX` .25 × texel metreinä / (far − near), `SUN_NB_TX` 1,5 × texel ≤ `SUN_NB_MAX` .16; kutsu `applyGfx` + `shadowSnap`): kiinteä bias antoi ~15 cm raon (KORJAUKSET 188).
  - **Kirjoitusvirheet** Voikko-oikoluvulla: kaadoit, sytyit, repussa, uponnut, onkija, hiillos, ulospäin, väärin päin (KORJAUKSET 189).

- **Versio 4.34 – uusi kuu, horisontin pehmennys, majakoiden häivytys, varjosta aurinkoon -häikäisy, lopputekstien ohitusteksti** (käyttäjä 13.12.):
  - **Kuu** (render.js `moon` ShaderMaterial-kiekko + lapsi `moon.userData.halo`, pinta `MOON_TEX`, `moonTick(ph,elm,day,haze,vis)` environment.js): oikea vaihe varjorajalla (8 päivän kierto, valo oikealta kasvaessa), maanheijaste `MOON_EARTH`, päivällä/hämärässä pimeä puoli läpinäkyvä (`sstep(.02,.4,light)`), matalalla lämmin ja himmeämpi, selkeänä yönä hehku `MOON_HALO_A`, utuisena laajempi. Kaikilla esiasetuksilla.
  - **Horisonttirengas** (render.js `horizonBand`, `HZ_R` 450, `HZ_DN` .06, `HZ_EDGE` 900 → `uE0`, `renderOrder` −0,5 eli veden JÄLKEEN, vain horisontin alla, veden alla pois): kupolin väri ja auringon hehku kaukaisen meren päälle → ei terävää rajaa (KORJAUKSET 182). Kaikilla asetuksilla.
  - **Majakat häivyttävät** (state.js `BEAM_FADE_IN` 2,5, `BEAM_FADE_D` 8 m; player.js `GRAVE_BEAM_R` 50; ai.js `g.bk`): pomosaaliin ja hautakasan säde (KORJAUKSET 183).
  - **Häikäisy varjosta aurinkoon** (render.js `glareShade`, `GLARE_SH_W` .62, `GLARE_SH_R` 18, `GLARE_DK_T` .4 → .1, `GLARE.shP`): välähdys heti varjosta astuttaessa, lyhyt varjo ei laukaise (KORJAUKSET 184).
  - **Linssiheijastus**: peittonäytteet `RAYS_PK_R` .5 (pehmeän kiekon ytimessä, KORJAUKSET 181); värikkäät taittumat yleisempiä `FLARE_SP_P` .4 → .55, `FLARE_HALO_P` .2 → .3.
  - **Valopylväät** (forestrays.js `frElK` = `frElK0` + `FR_RAMP_ADD` .05 nousu- ja laskujaksoilla, reunat `FR_RAMP_E` 1,5°).
  - **Lopputekstien ohitus** (ending.js `endSkipTxt`/`endSkipTap`): puhelin "Ohita lopputekstit napauttamalla näyttöä" (napautus mihin tahansa), tietokone "… painamalla [Esc]"; merkki läpinäkyvämpi (css `#endSkip` .5).
  - **Kuun sävy** `_mnV` = `Color` (oli Vector3 → NaN → musta kuu, KORJAUKSET 185); hämärässä meret vaaleammat (`alb` → .9 × `uDay`, kirkkaus ×1,22).
  - **Varjon vaihto** (environment.js `SHX_T` .45 → .6, `SHX_MIN` .002, `shxTick` → `shDirty` siirtymän ajan; KORJAUKSET 186).
  - **iPhonen sovitusohje** (boot.js `fitBad`/`fitArea`: kankaan todellinen peitto vs. näyttö/visualViewport, myös selaimessa; KORJAUKSET 187).
  - **Tarkistus poistoista**: 50 PR:n ajalta (PR #45 →) ei kadonnut esineitä, rakennusosia, asetuksia tai olentoja; poistuneet funktiot (`campPileSpot`, `muKeys`, `nightRegrow`, `respawnNodes`) korvattiin tarkoituksella.

### Edellinen (v4.33)

- **Versio 4.33 – matalan auringon valopylväät, musiikkilistan korjaus, pehmeä aurinko, peittotesti, varjojen ristihäivytys, pimeämmät ulottuvuudet** (käyttäjä 13.12.):
  - **Valopylväät matalalla** (forestrays.js `frElK`): 17°→24° nousu nopeasti (`FR_EL_PRE_SH` .65 → käyrä 0, .12, .41, .73, .96, 1 …) × päivän taso `FR.lowK` (`FR_LOW_K` .4–1, `frDay`).
  - **Musiikkilista** (boot.js `muJbLive`): alkuaan odottava kappale (edellinen häipyy / ääni lukossa) ei enää putoa tilanteen vaihtuessa (tauon 15 s raja → taukomusiikki); pysäytetty `MU.jb.stop`; `muSoon`/`muKick` eivät vie odottavan ajastinta (KORJAUKSET 177). Peliin palatessa häivytys ennallaan (main.js `jbGameStop`).
  - **Peittotesti** (render.js `raysEval`): näyte 1 = aurinko, 2 = vaalea (pilvi/usva, `RAYS_SOFT_LUM` 150) → pehmeä häivytys `RAYS_SOFT_OUT` 2,5/s, 0 = tumma este → heti (`R.pixH`/`R.dirH`, occP = min(lerp, pixH), `rayOcc`); maaston peitto vain sumun rajaan `scene.fog.far` (KORJAUKSET 178).
  - **Pehmeä aurinko** (render.js `sunDisc` ShaderMaterial-neliö, `SUN_R` 9, `SUN_SOFT` [.24 keskellä, .3 sivussa], `sunSoftTick` environment.js): kaikilla esiasetuksilla (yksi neliö).
  - **Häikäisy pimeästä** (`GLARE_GROW` .12 s, `GLARE_R0` .3, `GLARE_AD_RISE` .05, `GLARE_AD_FALL` .9; `glareGrow`/`glareDur`).
  - **Varjovalon ristihäivytys** (environment.js `SHX`/`shxTick`/`shxK`, `SHX_T` .45 s, `SHX_HYS` .55): ei toista varjokarttaa, ei Extra-asetusta (KORJAUKSET 179).
  - **Kontrasti ja ulottuvuudet** (environment.js `SUN_LUX` .93, `FOREST_SH` .26, `OPEN_SH` .46; `REALM_LK` .36, `REALM_LD` .6, `REALM_AMB` .22, usva `REALM_MIST` .32 (2. pyyntö "vieläkin pimeämmiksi": ennen .55/.72/.45/.5) dungeons.js `smkDraw`, `realmLightTick`/`realmLK`); ennen/jälkeen-kuvat kehityskeskustelussa.
  - **Näppäinohje** (`ALL_KEYS`): kalastus, kalakirjan sivut, sliderin nuolet, tietoikkunan I, rullaklikkaus, istu. Asetuskuvaukset: säteet, valopylväät, linssiheijastus.

### Edellinen (v4.32)

- **Versio 4.32 – häikäisy, selvemmät prismajuovat, sateenkaarirengas, valopylväspäivät** (käyttäjä 13.12.: "tee efekti, että kun aurinko tulee näkyviin kirkkaana päivänä kameraan … se käy kirkkaana ja palaa takaisin, vähän päälle sekunnin, ei aina niin voimakas; sama, jos tulet pimeästä metsästä ulos"; tarkennukset: "auringon ympärille; iso alue, kun tulee rakennuksesta tai teltasta pimeästä; jo valoisassa aurinko objektin takaa = tosi pieni", "sateenkaarivärit välillä voimakkaampina, yleensä yksi voimakkaampana, jakautumisen pitää selkeästi näkyä joskus", mallikuvat sateenkaarirenkaasta ja värihajonnasta "joinakin päivinä, ei näin voimakkaana, vain päivän kirkkaimpana aikana oikeassa kulmassa, katselukulma vaikuttaa paljon", "valopylväät esim. 70 % päivistä ja 20 % niistä tosi huomaamattomia"; myös tarkistettu, että heijastus toimii puhelimella).
  - **Häikäisy** (render.js `GLARE`/`glareTick`, kerros `#glareFx`, main.js `frame` kutsuu joka ruudussa): (1) aurinko – näkyvyys `sv` = `RAYS.kb` (environment.js: selkeä päivä ilman päiväkerrointa) × maaston/kiekon peitto × ruudulla `GLARE_ON`; hidas seuraaja `svS` (`GLARE_SV_R`), hyppy > `GLARE_SUN_TH` → välähdys, voimakkuus × `lerp(GLARE_LIT 0,18, 1, Ds)` (valoisaan tottuneena pieni). (2) silmän sopeutuminen – pimeys `glareDark` (puuston tiheys 11 m `GLARE_DK_N`, Aarnimetsä, sisätila `indoorK`, teltta `GLARE_TENT`, luolasto), sopeutunut `Ds` seuraa hitaasti, laukaisu kun ero suurimmillaan (`G.gp`; ei heti kynnyksellä – heikko välähdys). Kesto `GLARE_RISE` 0,16 + `GLARE_FALL` 1,15 s, satunnainen `GLARE_RND` 0,35–1, alue `GLARE_AREA` voimakkuuden mukaan, hehku auringon ympärillä + koko ruudun huntu. Yhteinen jäähdytys `GLARE_CD` 4,5 s. Näkyy kun säteet tai heijastus päällä (ei omaa asetusta). Kaikilla alustoilla sama.
  - **Prismajuovat** (`flareSpec`): päivän pääjuova `flareSpHero` × `FLARE_SP_HERO` 2,3 (leveämpi, pidempi), kirkas päivä 35 % prismapäivistä × `FLARE_SP_STRONG` 2,4, katto `FLARE_SP_MAX`; piirto `specStreak`.
  - **Sateenkaarirengas** (`flareHalo`/`flareHaloDraw`/`flareHaloAng`): 20 % päivistä (oma arvonta), aurinko ≥ 38–50° (`FLARE_HALO_EL`, `sunElDeg`), auringon etäisyys keskeltä kaistalla `FLARE_HALO_D` ja suunta päivän lohkossa ±`FLARE_HALO_W` → kapea katselukulma, osittainen spektrikaari `FLARE_HALO_ARC` + 3 värihajontaläiskää `FLARE_HALO_BL`, voimakkuus `FLARE_HALO_A` 0,13.
  - **Tarkennus** (käyttäjä: "valokaareen ei saa tulla päällekkäisyyksiä, pitää olla smooth"): kaari yhtenäisinä ympyröinä omalle kankaalle `HALO_C` + liukuvärimaski, juovien sävyt leveämpinä `FLARE_SP_SOFT` (KORJAUKSET 176).
  - **Tarkennus 2** (käyttäjä: "kaari auringon taakse ja terävämpi siitä edessä"; heijastukset linjalla aurinko → keskipiste, negatiivinen paikka = auringon takana): renkaan keskipiste `FLARE_HALO_T` −0,06 (auringon takana), kaksi kaarta `FLARE_HALO_ARCS` (takakaari poispäin keskeltä pehmeä, etukaari keskustaa kohti terävä ja haaleampi), piirto `haloArc`; katselukaista `FLARE_HALO_D` [.06,.2,.48,.72] (aurinko lähempänä keskustaa, jotta takakaari mahtuu ruudulle).
  - **Tarkennus 3** (käyttäjä: "monta erilaista eri valoisille päiville, käyttäytyy eri tavalla eri päivinä"): renkaan tyyli päivittäin `flareHaloStyle` (`flareHaS`; sama päivä = sama tyyli): muoto `mode` kaksi/taka/etu/rengas, koko `R` .22–.48, keskipiste `T` −.18…+.04, kaarten pituus ja kiertymä, pehmeys `FLARE_HALO_FE` (pehmeä/keski/terävä), sävyjen väli ja järjestys `rev`, kaksoisrengas 30 %, katselulohko `lobe`, 1–4 läiskää, käytös `mot` 0 paikallaan / 1 hengittää / 2 kiertyy hitaasti / 3 kääntyy katseen mukana. Perustyyli `FLARE_HALO_BASE` (testit). Prismajuovat: asettelu päivittäin `flareSpLayout`/`flareSpList` (`FLARE_SP_VAR`: paikka, pituus, kulma, 2–4 juovaa).
  - **Valopylväät** (forestrays.js): `FR_DAY_P` 0,8 → 0,7, haalea päivä `FR_FAINT_P` 0,2 × `FR_FAINT` 0,28 (`FR.dayK`, frCond).
  - Puhelin: heijastus ja prismajuovat piirtyvät (Pixel 7 -emulointi, säteiden kangas 1/4-tarkkuus Low–Medium – juovat pehmeämpiä). Tarkistusrivit v4.32 (3 kpl), v4.28/v4.25 päivitetty.

- **Versio 4.31 – linkin esikatselu** (käyttäjä 13.12.: "linkeissä sivun previewinä se näyttö – kannattaa tehdä"): index.html Open Graph- ja Twitter-tiedot (otsikko "Hiidenmaa – selviytymisseikkailu", kuvaus, `og:url` = Pages-osoite) ja kuva `img/esikatselu.jpg` 1200×630 (rajattu README-bannerista `docs/kuvat/banneri.jpg`), `summary_large_image`. Ennen linkki näytti sovelluksesta riippuen ei mitään tai sivun kuvakaappauksen (musta aloitusnäyttö). Huom: sovellukset (WhatsApp, Discord, Messenger) pitävät vanhaa esikatselua välimuistissa jonkin aikaa; kuva näkyy vasta Mergen jälkeen (Pages-osoite). Testilinkit (raw.githack) näyttävät silti Pages-kuvan, koska osoite on kiinteä.

- **Versio 4.30 – puhelin ei jää "Napauta pelataksesi" -näkymään maailmaa aloitettaessa** (käyttäjä 13.12.: "joskus kun tekee uuden maailman tai menee pelaamaan vanhaa, jää – varmaan jäätymisen takia – Napauta pelataksesi -napin näkymään"; vain tämä korjaus). **Syy (KORJAUKSET 175):** uusi maailma ja eri kartan/seedin maailma käynnistyvät sivun uudelleenlatauksella (`switchMap`, `hiidenmaa_pending`); puhelimella uudelleenlataus näytti aina mustan aloitusnapin (`#mobGate`, z-index yli kaiken), vaikka maailma latautui jo sen takana → näytti jumiutumiselta (siksi "joskus": sama kartta + seed ei lataa sivua uudelleen). **Korjaus:** boot.js `gate=MB.on&&!pend&&…` – maailman käynnistyksessä ei aloitusnappia; äänet avautuvat ensimmäisestä kosketuksesta kuten ennenkin (`unlock`). Kylmäkäynnistyksessä aloitusnappi ennallaan. Testattu puhelinemuloinnilla (`?mobgate=1`): ennen nappi näkyi pending-latauksessa, nyt ei, ja peli etenee introon.

- **Versio 4.29 – valopylväät puoli tuntia aikaisemmin ja myöhemmin, säteet maahan asti, Lalligaattori lopputeksteihin** (käyttäjä 13.12.: "näkyisi matalammaltakin auringolta … haaleina … säteet tarpeeksi pitkiä ettei jää kesken … matalalla aika vaakassa → maata kohti fadeaa pois ennen maata, mutta ei kokonaan"; tarkennus: "lisää kumpaankin päähän 30 min, alkaa näkyä 6.00 ja 18.00, uusi puolituntinen tosi haalea, ei lineaarisesti"; "lopputeksteissä yksi kerran näkyvä nimi → Lalligaattori, pituus ei muutu")
  1. **Ajat:** aurinko (pelin kello): 17° ≈ 6.00/18.00, 24° ≈ 6.30/17.30, 36° ≈ 7.30/16.30, 50° ≈ 8.40/15.20, 68° ≈ 10.30/13.30. Ennen 24°…68°; nyt esijakso 17°…24° (`FR_EL_PRE`), voimakkuus `FR_EL_PRE_A` .15 × käyrä (`FR_EL_PRE_P` 2,2 → alussa lähes näkymätön), josta nousu jatkuu saumatta (`frElK`). Keskipäivän puoli (50°…68°) ennallaan.
  2. **Pituus:** säde ulottuu aina maahan asti (`FR_LEN_G` 1,12 + `FR_LEN_V` .12 × matka; ennen .75…1,25 → osa loppui ilmaan).
  3. **Loppu:** häivytys maan tasoa kohti (`vG` = osuus pudotuksesta), maassa jäljellä `FR_GND_HI` .3; matalalla auringolla (sin `FR_LOW_S` .3….46) lisäksi × `FR_GND_LOW` .35 maata kohti – ei kokonaan pois.
  4. **Lopputekstit:** Mobiilitestaus-kohdan 'João Lanterneiro' (näkyi kerran) → 'Lalligaattori'; rivimäärä ja kesto ennallaan.

- **Versio 4.28 – kaksisivuiset valopylväät, illan valo liukuu, Kalmankehän paadet, prismaheijastus** (käyttäjä 13.12.: "miksi valoisuus ei muutu smoothisti illalla"; "metsät voimakkaampia paitsi harva mäntykangas, niityllä ei paljon"; "ei tarvitse olla kaareva päätyprofiili … kaksisivuinen säde, jonka sivujen kulma on sama kuin puun outlinessa, sivut hieman eri läpinäkyvät"; "valopylväsefekti Kalmankehän pylväisiin kun vartija voitettu ja maa vihreä"; "lens flareen joinakin päivinä prismatapaisesti värit hajaantuvat eri sävyihin, lyhyinä kapeina soikioina, tosi haalea")
  1. **Illan valohyppy (KORJAUKSET 174):** taivaan valon (`hemi`) sävy vaihtui yhdellä kertaa (`light > .3`) → koko maisema tummui hetkessä. Nyt liukuen `HEMI_X` [.1, .6] (`HEMI_DAY`/`HEMI_NIGHT`, environment.js). Myös kuun vaihe (`moonPhase`) liukuu, ei hyppää keskiyöllä. Mittaus (dayT .71…1, 0,0025 välein): suurin kirkkausaskel 5,7 → 2,5 (tasainen auringon laskun tahti).
  2. **V-säde:** poikkileikkaus on puun low poly -ääriviivan nurkka (`FR_PROF` [r, h, kulmaA°, kulmaB°, sivuA, sivuB]: kuusen kartiokerrosten alareunat, koivun ikosaedrin kärjet, männyn tupsut, aarnipuun oksien kärjet); sivut ääriviivan särmiä pitkin, pituus arvotaan (`FR_LEN_J`), toinen sivu himmeämpi (`FR_SIDE_A` .55….85, kumpi arvotaan). `FR_AC` 4 (nurkka kärkipisteessä).
  3. **Biomit:** metsä/koivikko/Aarnimetsä 1, kangas .3, rantaniitty .15, muut .25 (`FR_BIO`, `FR_BIO_ANY`).
  4. **Kalmankehän paadet:** 8 paatta näennäisinä puina (`frStones`, tyypit kivi0…2), V-säde yläreunan nurkasta (suorakulma). Vain kun vartija voitettu (`flags.boss`), nummi parantunut (`MOOR_HEAL` ≥ .9) eikä harmaa kierros (`curseK`) – `frStoneK`; voimakkuus × `FR_ST_K` 2,6 (avoin paikka).
  5. **Linssiheijastuksen prismahajonta:** 40 % päivistä (`FLARE_SP_P`, oma arvonta), heijastuslinjalla 4 lyhyttä kapeaa soikiota (`RAYS_SP`), kukin hajonnut spektriksi punaisesta violettiin (`FLARE_SP_COL` 6 sävyä vierekkäin, ulompana leveämpi `FLARE_SP_FAN`), tosi haalea (`FLARE_SP_A` .1). Vain kun linssiheijastus päällä. **Auringon omat säteet (RAYS, shafts) ennallaan** – tarkistettu: v4.25–v4.27 eivät muuttaneet niitä, eikä tämäkään (tarkistusrivi vertaa arvot).

- **Versio 4.27 – valopylväät = puun ääriviiva venytettynä** (käyttäjä 13.12.: "puun outlinea, ihan sitä ulkoreunaa pitkin ja siitä tulee, ihan siinä kiinni … ei pituussuunnassa kaareva vaan se profiili päästä katsottuna"; "kun niiden kohdalle kävelee tai lähelle, fadeaa läpinäkyvämmäksi paljon"; "todella huomaamattomia avoimella valoisalla paikalla, mutta puiden lähellä, tummassa metsässä tai kun auringon ja sinun välissä on jotain, näkyvät enemmän"; "matalalta pois nopeammin, alhaalta 10° pois").
  1. **Rakenne:** säde on suora pituussuunnassa, mutta sen poikkileikkaus on latvuksen ääriviivan kaari (`FR_PROF`: koivun/männyn ellipsit, kuusen kartiokerrosten kyljet, aarnipuun oksakerrokset), venytetty auringon suuntaan ja kiinni ääriviivassa; levenee alas (`FR_SPREAD`), pehmeät reunat, syrjittäin ohut kaista (`FR_THIN`). Pala ja sen pituus (paksuus) arvotaan, osa puun keskeltä himmeänä (`FR_MID_*`). v4.26:n pituussuunnassa kaarevat ja ääriviivaa pitkin kulkevat säteet poistettu.
  2. **Läpikuultavuus:** puun luona (`FR_NEAR_A`), ja kun kamera tai pelaaja on säteen kohdalla/lähellä (etäisyys keskiviivaan `FR_WALK` 1,2…7 m, pohja `FR_WALK_MIN` .08).
  3. **Avoin vs. pimeä:** voimakkuus `FR_OPEN` .12 (avoin, valoisa) … 1 + `FR_DK` (pimeä). Pimeys = suurin: puuston tiheys, Aarnimetsä, kamera varjossa (`frShade`: latvus `FR_CROWN` tai este auringon suunnassa 30 m).
  4. **Aurinko:** 24°…68° (ennen 14°…70°), täysi 36°…50°, matalalta pois nopeammin (`FR_EL_LO`/`FR_EL_UP`/`FR_EL_TOP`).
  5. **Korjaus (KORJAUKSET 173):** varjostimen vakio `7` meni GLSL:ään kokonaislukuna → varjostin ei kääntynyt. Kaikki upotetut vakiot nyt `frF()`:n kautta; tarkistusrivi kääntää varjostimen ja tarkistaa `currentProgram.diagnostics`.

- **Versio 4.26 – valopylväiden ulkoasu** (käyttäjä 13.12.: "puolet läpinäkyvämmäksi … säde lähtee oikeasta kohtaa puusta … läpinäkyvyys vaihtelee paljon, eri paksuisia, kellertävistä vaaleisiin … puiden reunojen kohdalta … reunaa mukailevia tai pitempiä kaarevia säteitä puun muodossa"; "pelaajan sijainnin ja kameran asennon muuttuminen vaikuttaa paljon niiden näkyvyyteen").
  1. `FR_A` .6 → .38 (keskimäärin noin puolet himmeämpi); säteittäin läpinäkyvyys ×.12…1,6, leveys ×.3…2,2, sävy kellertävä `uCol` … vaalea `uCol2`.
  2. Lähtökohta: säde alkaa reunan kohdalta (ennen 0,7 m ennen reunaa), lähtöpisteet mallien todellisille reunoille (koivun latvus 1,6, kuusen kerrokset 1,65/1,27/0,83), puun upotus rinteeseen huomioidaan (`frBaseY`).
  3. Lajit `iC.x` (`FR_KIND_P` .3/.5): suora; reunaa mukaileva (alkaa latvuksen sisältä ylempää ja kaartuu reunalle, `FR_HUG`); pitkä kaareva (×`FR_CURVE_L` 1,45, kaari `FR_BOW` – kuusella ulospäin kartion mukaan, muilla sisäänpäin). Nelikulmio jaettu `FR_SEG` 12 osaan pituussuunnassa.
  4. Näkyvyys: vastavalo `.32+pow(sc,1.6)` + jokaisella säteellä oma katselukulma (`own` .4…1) → liikkuessa ja kääntyessä säteet kirkastuvat ja himmenevät eri tahtiin.

- **Versio 4.25 – metsän valopylväät näkyviin** (käyttäjä 12.12.: "en ole nähnyt vielä yhtäkään … selkeämpiä ja voimakkaampia ja useampia … dev-lennossa myös … render distance 30 m"; "heti monta, erilaisia, sama kulma"; "näkyy selvemmin, jos olet itse pimeässä, kuten tiheässä metsässä tai Aarnimetsässä").
  1. **Miksi ei näkynyt (KORJAUKSET 172):** asetus pois oletuksena (vain High, High+, Ultra), yksi lehto jopa 100 m päässä, vain puolet päivistä, kapea aurinkoikkuna, himmeä (`FR_A` .28) ja hidas syttyminen.
  2. **Uusi malli:** säteet pelaajan ympärillä olevista puista `FR_RANGE` 30 m säteellä (häivytys viimeiset `FR_EDGE` 8 m, varjostimen `uR`), enintään `FR_N` 40 puuta × 3 sädettä, katseen suuntaiset ensin (`frScan`). Metsäbiomeissa (`FR_BIO`, Aarnimetsä nyt täysi 1) aina, muualla puiden luona osassa 80 m ruuduista (`frAreaK`). Syttyy noin sekunnissa (`FR_IN` 1,2 / `FR_SLOT` 2,5), voimakkuus `FR_A` .6, pituus/leveys/kirkkaus vaihtelevat puittain, suunta kaikilla sama (auringosta). 80 % kirkkaista päivistä (`FR_DAY_P`), aurinko 42° ± 28°, kohtalainen tuuli sallitaan.
  3. **Pimeys:** puita 12 m säteellä (`FR_DK_N` 3…16, aarnipuu = 2) + Aarnimetsä (`FR_DK_AARNI`) → `FR.dark`, voimakkuus × (1 + 1,1 × pimeys). Tiheikössä ja Aarnimetsässä säteet kirkkaimmat.
  4. **DEV-lento** (`P.flying`): ei korkeusrajaa, haku ja piirtomatka kasvavat lentokorkeuden verran (`FR.fly`, enintään 150 m).
  5. **Esiasetukset:** valopylväät päällä Mediumista ylöspäin + oletus; kertasiirto `SET._v` 11 (vanha Medium/Medium+ saa ne, Custom ennallaan). **Esiasetusten tarkistus** (käyttäjä: "selvitä että grafiikkapresetit toimii"): 8 tasoa, samat avaimet, kaikki erilaisia, oletus = Medium, valinta tunnistuu, valikko näyttää arvot, automaattisäätö ei muuta niitä, arvot nousevat tasolta toiselle, siirrot vanhoista tallennuksista, ei virheitä piirrossa – kaikki kunnossa, ei bugeja. Tarkistusrivi v4.25.

- **Repon etusivu = pelistudion julkaisusivu** (käyttäjä 12.12., ei versionnostoa): `README.md` (pääkuva + Pelaa nyt -nappi pelin linkkinä, lyhyt tarina, kuvat, pelaa-ohje, ©). **Vain lyhyt pintapuolinen esittely – ei ominaisuuslistoja, lukumääriä (kartat, kalat …) eikä ohjausta** (käyttäjä: "ei saa paljastaa"). Palaute: suomenkieliset Issues-lomakkeet `.github/ISSUE_TEMPLATE/` (ongelma, toive; tyhjä issue pois) + Discussions-linkki (kytketään päälle käsin: Settings › General › Features › Discussions). Äänien (Pixabay) ja avointen osien maininnat `docs/KIITOKSET.md` – ei etusivulle (käyttäjä). Kuvat `docs/kuvat/` (Ultra + Extra, ei pomoja/ulottuvuuksia = ei juonipaljastuksia). **Ei mainintoja muista peleistä.** Repon About (kuvaus, kotisivu, aiheet) vaihdetaan GitHubin asetuksista käsin – pilvisession välityspalvelin estää asetusten kirjoituksen. Kuvien kuvausskriptit ovat session tilapäisiä (kamera ohitetaan `renderer.render`- ja `drawRays`-kääreellä, UI piiloon).

- **Versio 4.24 – Poistu sulkee oikeasti: peli sovellukseksi** (käyttäjä 12.12.: "ei se ees sulkenu mitään … eikö voi tehä niin että oikeasti sulkeutuu, esim tab chromessa menee kiinni sama kun Ctrl W ilman varmistusta").
  1. **Selaimen raja:** Chrome sulkee `window.close()`lla vain välilehden, jonka historiassa on yksi sivu tai jonka skripti avasi. Uusi välilehti -sivu lasketaan historiaksi, joten tavallisesti avattu peli ei voi sulkea välilehteään (Ctrl+W on selaimen komento, sivulle ei ole vastaavaa). Peli ei itse lisää historiaa (tarkistettu: ei pushState/hash/iframe).
  2. **Ratkaisu – asennus sovellukseksi** (oma ikkuna, ei historiaa → Poistu sulkee ikkunan heti tallennuksen jälkeen, ei kyselyä): tietokoneelle oma `manifest-pc.webmanifest` (display standalone, ei suunnan lukitusta; boot.js lisää sen https:llä, puhelimelle ennallaan `manifest.webmanifest`). Chromen asennettavuus tarkistettu (`Page.getInstallabilityErrors` tyhjä, palvelutyöntekijää ei tarvita).
  3. **Sulkuruutu** (`quitInstallHtml`): selitys + nappi **Asenna sovellukseksi** (`window.__inst` = `beforeinstallprompt`, boot.js; tietokoneella `preventDefault`, puhelimessa selaimen oma ilmoitus ennallaan) tai ohje (Chromen ⋮-valikko › Asenna sivu sovelluksena). iPhone: ei asennusneuvoa (kotinäyttösovellusta ei voi sulkea skriptillä).
  4. `quitStandalone`: `display-mode: fullscreen` täsmää myös selaimen koko näyttöön (F11 tai puhelinversion koko näyttö, Fullscreen API) → lasketaan sovellukseksi vain puhelimessa ilman Fullscreen API:a (KORJAUKSET 171). Sovelluksen ohje tietokoneella "Sulje ikkuna ruksista tai Ctrl + W".
- **Versio 4.23 – Poistu sulkee selainikkunan tallennuksen jälkeen, tallennus myös muuten suljettaessa** (käyttäjä 12.12.: "kun alakulmasta sulki pelin se sulki myös sen selainikkunan … jos se on mahdollista mutta automaattitallennus keretään ottamaan … kaikilla mahdollisilla käyttöliittymillä").
  1. **Poistu pelistä** (`quitGame` main.js): tallennus (`saveGame` synkroninen localStorage, + `ptSave`, `saveSet`) → `QUIT.closing` → `window.close()`. Selaimen "Poistu sivulta?" -kysely (`beforeunload`) ohitetaan, kun tallennus onnistui – ennen kysely esti/keskeytti sulkemisen. Sulkeminen onnistuu, kun välilehdellä ei ole aiempaa selaushistoriaa (peli avattu omaan välilehteen) tai pelin avannut skripti; asennettu sovellus samoin säännöin. iPhonen kotinäyttösovellus ja välilehti, jolla on historiaa, eivät salli sitä (selaimen sääntö, ei kierrettävissä).
  2. **Jos selain kielsi** (sivu yhä auki `QUIT_CLOSE_WAIT` 300 ms jälkeen): koko näyttö ja hiiren lukitus pois, sulkuruutu + alustan ohje `quitHow` (tietokone Ctrl/⌘ + W, puhelimen selain välilehtivalikko, sovellus pyyhkäisy pois `quitStandalone`) + selitys historiasta (`.qNote`, ei sovelluksessa).
  3. **Tallennus muuten suljettaessa** (`unloadSave`): `pagehide` + `visibilitychange` (piiloon) tallentavat (puhelin voi tappaa taustalle jääneen välilehden ilman pagehidea). Ei uudelleenlatauksessa (`reloading`), ei Poistun jälkeen, ei kuolleena, ei poistettuun maailmaan (tallennusavain puuttuu – `slotMeta()` palauttaisi rivin), väli vähintään `UNLOAD_SAVE_GAP` 5 s; nollaa 2 min ajastimen `saveT`.
- **Versio 4.22 – rullavalinnan klikkaus, palaminen palkissa, mobiilin rakennusesikatselu, valopylväät, sulavampi osoitin** (käyttäjä 12.12.).
  1. **Rullavalinta** (`SET.wheelHotbar`, input.js `wheelHand`/`wheelClick`): rulla varustaa vain käsiesineet (ase, työkalu, kilpi, soihtu, kala; ennen myös panssarin). Vasen klikkaus valitun pikapaikan muulla esineellä = käyttö: ruoka syödään, juoma juodaan, ammus valitaan, käytettävä esine käytetään (`useSlot`), panssari puetaan / riisutaan (`toggleEquip`). Käsiesineellä ja tyhjällä paikalla tavallinen lyönti. Ei rakennustilassa eikä paneelin auki ollessa. Asetuksen kuvaus päivitetty.
  2. **Auringossa palava olento** (kalmo, ylimys …): terveys hupenee palkissa tasaisesti `SUN_BURN_T` (5,2 s) aikana nollaan (`m.sunHp0`, `hurtT` → palkki näkyy). Ennen palkki pysyi täynnä ja olento kuoli yhtäkkiä (KORJAUKSET 169). Tavallinen palaminen (`updateBurn`) vähensi jo terveyttä.
  3. **Mobiili: rakennusosan esikatselu** (buildinfo.js): kortin painallus pohjassa 0,35 s (`BI_TOUCH_T`) → tietoikkuna 3D-kuvineen painetun kortin vastakkaiselle puolelle paneelin sisään (`binfoMobPlace`), kortti korostuu (`.biHold`); irrotus ei valitse osaa (`binfoEatClick`, touchend preventDefault), ikkuna häipyy 1,5 s jälkeen (`BI_TOUCH_KEEP`), uusi kosketus sulkee heti. Lyhyt napautus valitsee kuten ennen. Ohje `#bMobTip` vain puhelimella ("Pidä sormea kortilla: esikatselu ja tiedot."), ikkunan alarivi puhelimella "Pidä sormea kortilla – tiedot".
  4. **Valopylväät** (forestrays.js): aurinko 42° ± 22° (`FR_EL`/`FR_EL_W`) = noin klo 6.50–10 ja 14–17.10, kirkkaimmillaan noin 7.45 ja 16.15, keskipäivällä (75°) ei säteitä. Sää: selkeä tai puolipilvinen pilvien vähetessä (`FR_WX`, `clr`), tuuli häviää vasta 4,8 m/s (`FR_WIND` – selkeän sään tuuli 1–4 m/s sallitaan). 50 % päivistä (`FR_DAY_P`). Lehdot: tiheät metsät aina + 30 % muista ruuduista, joissa puita (`FR_ANY_P`, myös niitty/suo/tunturi/vuoret/ranta, läpinäkyvyys `FR_BIO_ANY` .8; ei meri/nummi/huippu/rakka `FR_NO`). Vain maan tasolla (`FR_HI` 14–30 m lehdon maanpinnan yläpuolella häviää). **Katseen suunta:** lehto näkökartion ulkopuolella → ei piirretä (`FR.vis` 0); näkyviin palatessa yli 25 m päässä (`FR_POP`) häivytys esiin `FR_VIS_IN`, lähellä heti. Kaukohäivytys 45–80 m, aktivointi 100 m (`FR_NEAR`).
  5. **Osoitin sulavammaksi:** `vcDraw` kirjoittaa sijainnin kerran ruudunpäivityksessä (ennen joka hiiritapahtumassa, jopa 1000/s); paneelin takana 3D-kuvan väli kasvaa osoitinta liikutettaessa piirron hinnan mukaan (`ui3dCost` × `UI3D_COST_K` 6, enintään `UI3D_GAP_MAX` 250 ms; kevyellä koneella ennallaan 15/s).
  6. **Optimointi:** HUD-tekstit (#status, #clock, #prompt) ja olentojen palkit kirjoitetaan DOMiin vain muuttuessaan (`htmlIf`/`styIf` ui.js) – ennen 10/s uusi innerHTML ja joka ruutu tyylit → turhaa asettelua (myös mobiilin MutationObserver `mobFix` ajoi turhaan).
  7. **Niitty ja koivikko ~13 % tummemmat ja vihreämmät** (käyttäjä: vaaleimmat vihreät alueet tummemmiksi, 2 vaihetta, sitten sävy vihreämmäksi samalla kirkkaudella): maa `MEADOW_COL` [.33,.53,.20] (2. vaihe .37/.52/.21, 1. .40/.56/.225, alkup. .43/.6/.24) ja `KOIVU_COL` [.31,.515,.21] (2. .35/.505/.22, 1. .375/.54/.235, alkup. .4/.58/.25) render.js `terrCol`; heinätupsut `GRASS_DEF` niitty 0x305c1d→0x7ab444 (alkup. 0x3d6a22→0x9ccf52), koivikko 0x2d5820→0x6ea83e (alkup. 0x3a6624→0x8cc04a). Mitattu kuvasta (Ultra + kaikki Extra): niitty (154,208,79) → (133,181,69) → vihreämpi (119,184,66), koivikko (87,127,55) → (77,113,50) → (70,114,48).
  8. **Lopputekstit +10 %**: kaikkien `#endS`-tekstien `font-size` ×1,1 (px- ja vh-arvot, myös clamp-rajat), palsta `.enRoll` 520 → 572 px / 36 → 39,6 vw (rivitys ennallaan).
  Tarkistusrivit v4.22 (+ v4.20/v4.21 päivitetty); full157 MAPS=0,3 virheetön.

- **Versio 4.21 – valopylväät puuston tiheimpiin kohtiin** (käyttäjä 12.12.: "paikkoihin jossa puita luonnostaan tiheästi, myös Aarnimetsään mutta tosi läpinäkyvinä").
  1. **Lehdot tiheyden mukaan kaikissa metsäbiomeissa** (`FR_BIO`: koivulehto, korpimetsä, jäkäläkangas, Aarnimetsä): `frMap` arvioi joka 80 m ruudusta 8 pistettä (`FR_TRY`), tiheys `frDens` = puut 14 m säteellä (`FR_DR`, aarnipuu ×4 `FR_TW`); lehto, jos ruudun tihein kohta ≥ 1,35 × saman biomin pisteiden keskiarvo (`FR_DENSE`). Ei enää satunnaista ruutuvalintaa (`FR_CELL_P` pois). Kartat 0–5: 9–21 lehtoa, laskenta kerran 3–22 ms.
  2. **Mänty ja aarnipuu** mukaan (`FR_TREE`): mänty latvuksen reunoilta (7,2 / 6,7 m) ja oksaryhmän alta; aarnipuu oksakerrosten väleistä (6,9 / 9,1 / 11,3 m), leveämmät säteet (4. arvo = leveyskerroin, varjostimessa `abs(iP.z)`, puoli `sign(iP.z)`).
  3. **Aarnimetsässä läpikuultavat** (`FR_BIO.aarni` .5 – .3 hävisi pimeään kokonaan, testattu kuvista). Läpinäkyvyys lehdon biomin mukaan (`G.b`), ei pelaajan `aarniK`:n.
  4. **Sumu**: säteet häipyvät näkymän sumun mukana (`uFog` = `scene.fog` near/far, häivytys sumualueen puolivälistä – Aarnimetsän sumu alkaa 3,6 m:stä). Kirkkaus lehdon sisällä suhteessa 10. puun etäisyyteen (`G.dm`; tiheässä metsässä puut ovat lähellä toisiaan).
  Tarkistusrivit v4.20 (päivitetty) ja v4.21.

- **Versio 4.20 – metsän valopylväät** (käyttäjä 12.12.; uusi tiedosto `js/forestrays.js`, ladataan environment.js:n jälkeen, kutsu `updateEnvironment` → `fraysTick(dt,sd)`).
  1. **Milloin:** selkeä sää (`weather.cur` selkea, ei pilvimattoa `deckRnd`, ei Aarnimetsää), tyyni (`windState().spd` alle 2,2 m/s, häviää 3,2:ssa), aurinko 45° ± 20° (25–65°, `FR_EL`/`FR_EL_W`, kirkkain 45°:ssa, smoothstep), päivä arvotaan seedin ja päivän mukaan (`FR_DAY_P` 50 %). Häivytys sisään/ulos ~5–8 s (`FR_IN`).
  2. **Missä:** lehtokeskittymät koivulehdossa (`frMap`: 80 m ruudut `FR_CELL`, 60 % `FR_CELL_P`, 6 pistettä `FR_TRY`, vähintään 2 lehtoa kartalla `FR_MIN_G`; kartat 0–5 testattu: 2–10 lehtoa). Lähin lehto 120 m sisällä (`FR_NEAR`), 10 lähintä koivua/kuusta keskipisteestä (`FR_N`, säde 24 m), voimakkain keskellä ja hiipuu reunoille (`s.t` = 1 − 0,75 (d/R)^1,2).
  3. **Ulkoasu:** 3 sädettä/puu (`FR_TREE`): koivulla latvuspallon ääriviivalta auringosta katsottuna (molemmat puolet) ja oksaryhmien välistä latvuksen alta, kuusella kerrosten alareunoilta (1,5 / 2,9 / 4,2 m). Säde kapea lähtökohdassa ja levenee alas, läpikuultava (`FR_A` .28, säteittäin 65–100 %), lämmin keltainen + auringon väri. Kirkkaampi ja leveämpi vastavaloon katsoessa (`sc`), leveämpi kaukana, häipyy alle 3–8 m ja yli 55–95 m sekä kun katse on säteen suuntainen.
  4. **Suorituskyky:** yksi instanssipiirto (30 nelikulmiota), kääntö kameraa kohti ja pituus varjostimessa (`cameraPosition`), ei varjopassia; asetus pois → ei mitään (mesh luodaan vasta käytössä). Prosessorilla 1,5 s välein lehto (`frScan`) ja 30 läpinäkyvyysarvoa.
  5. **Asetus** `SET.forestRays` (Grafiikka, "Metsän valopylväät"; oletus pois = Medium; esiasetukset High, High+, Ultra päällä; `PFK` 1). Pois veden alla, ulottuvuuksissa, lopputeksteissä ja valikossa.
  6. **Tarkistettu:** PR:t #78–#81 kokonaan haarassa; niiden 116 tunnusta löytyvät, muuttuneet rivit = myöhemmät tarkoitukselliset muutokset.
  Tarkistusrivi v4.20; full157 MAPS=0,3.

- **Versio 4.19 – musiikki tauolla veden alla, valas useammin** (käyttäjä 12.12.).
  1. **Kamera veden alla → musiikki tauolle** (boot.js `muUw` / `__mus.uw`, main.js `musUwTick`/`MUS_UW_IN` .15 m/`MUS_UW_OUT` 1 s): soiva kappale häipyy (`MUC.UW_OUT` 1,2 s) ja sen kohta tallentuu (`MU.svU`). Veden alla ei ala uutta kappaletta (`muStart`-esto ennen `MU.pend`iä – ei jää odottamaan), paitsi taukovalikon tauko/valikko-kappale. Pinnalla (1 s viive aallokon takia) sama kappale jatkuu kohdastaan (`MUC.UW_IN` 1,5 s) tai odottava hiljaisuus/uusi arvonta jatkuu. Musiikkilistan kappale pysähtyy myös. Veden alla kontekstia ei vaihdeta (pomo-, voitto- yms. musiikki alkaa vasta pinnalla). Tunnelma- ja ääniefektit kuuluvat kuten ennen.
  2. **Valas** (audio.js `whaleTick`): ensimmäinen 3–10 s sukelluksesta, sitten 18–45 s välein, 85 % (ennen 6–18 / 40–110 s, 60 %). **Bugi:** ensimmäisellä kerralla ääni ei ollut vielä ladattu → koko jakso hiljaa; nyt uusi yritys 2 s päästä (`WHALE_RETRY`, KORJAUKSET 168).
  3. Testattu Playwrightilla (oikea soitin): sukellus → häivytys, `set` veden alla ei käynnistä, pinnalla jatko tallennetusta kohdasta. Huom. headless soittaa ilman äänilaitetta ~4× nopeudella (`currentTime` juoksee nopeasti).
  Tarkistusrivi v4.19; full157 MAPS=0,3.

- **Versio 4.18 – tömistyksen väistö, ulottuvuuksien suorituskyky, pomotaistelun pimeneminen** (käyttäjä 12.12.).
  1. **Ilmassa (hyppy) tömistyksen/maahaniskun hetkellä vahinko −50 %**: state.js `stompDmg(d)` (`AIR_STOMP_K` .5, ehto `!P.onGround`, ei uidessa/lentäessä); vartijan slam (ai.js), ulottuvuuspomojen slam ja nova (dungeons.js). Vanha korkeusraja (1,5 / 0,9 m) säilyy.
  2. **Ulottuvuuksien suorituskyky, mittaukset (Playwright, pomohuone, 4 suuntaa):** piirtokutsut ~760–1120 → ~490–620, kolmiot ~405–538 000 → ~172–221 000. Ulkoasu ei muutu (kaikki karsittu on sumun takana tai kuvan ulkopuolella; rakenteissa ei `fog:false`-materiaaleja – tarkistettu).
     - Ulottuvuuden olennot (64–160 osaa kukin) piilotetaan sumurajan takana kuten maailmassa (ai.js `updateMobs`, `DUN_FOG_PAD` 8 m, `m.dunFogHid`; pomot pois, kuolinanimaatiossa palautus). Ennen piirrettiin 100+ m päästä.
     - Taivaan 26 pilveä (~200 000 kolmiota, `frustumCulled` pois) piiloon ulottuvuudessa (environment.js; `updateClouds` palauttaa maailmassa).
     - Luolaston rakenteet (`statics`, `cs.dun` = Hautakummun sisätilat) etäisyysrajalla `DUN_ST_PAD` 40 m (resources.js `cullStatics`) – ennen piirrettiin myös ulottuvuuksissa. Tilan vaihtuessa näkyvyys lasketaan heti (`statDim`).
     - Auringon varjokartta ei päivity ulottuvuudessa (ai.js `sunShadowGate`, `shadow.autoUpdate` – ei shaderien uudelleenkääntöä; asetusten arvo `SUN_SH_AUTO` settings.js). three r128 piirtää varjon voimakkuudesta riippumatta.
     - Ei muutettu (riski ulkoasulle): olentojen osumavälähdyksen emissive-silmukka, pomomallien osamäärä, soihdun kuutiovarjo (asetus).
  3. **Pomotaistelun tunnelma – pimeneminen** (environment.js `BATM`, `batmOn`/`batmTick`/`batmApply`/`batmSurge`): taistelun alkaessa (pomopalkin pomo, `bossMusOn`) ympäristövalo (hemi, amb, shAmb, aurinko, sumun ja taustan väri) hämärtyy ~3 s:ssa `BATM_DARK[vaihe]` .32/.4/.48/.56; vaiheen vaihtuessa pimeysaalto `BATM_SURGE` .28 (ui.js `bossBarTick`); reunoilta hengittävä vinjetti `#bossDark` (#hudin ulkopuolella, HUD ei tummu); soihdut ja tulet lepattavat levottomammin (ai.js `batmFlick`, `BATM_FLK` .16). Pomon kaaduttua / kuollessa / loppujaksossa (`ENDG.lock`) valo palaa ~3 s:ssa.
  4. **Tallennuksen lataus Hautakummusta/ulottuvuudesta** (save.js) käyttää `safeSpot`ia (ennen vanha kohta 12,5 m → kiven sisään, KORJAUKSET 167).
  Tarkistusrivi v4.18; full157 MAPS=0,3 OK.

- **Versio 4.17 – pomotaistelun musiikki, usva ja tömistys** (käyttäjä 12.12.).
  1. **Ulottuvuuspomojen musiikki (syvyyksien valtiaat) alkaa herätyksen aikana**, `BOSS_MU_EARLY` 3 s ennen nousun loppua (`BOSS_RISE` 8 s): main.js `bossMusOn(m)` (`musicCtx`). Kalmanvartijalla musiikki alkoi jo ennestään nousun alussa (`musVartija`).
  2. **Musiikkilistan kappale loppuu häivyttäen**, kun pelaaja jatkaa pelaamista (play/ui) tai latausruutu aukeaa: main.js `jbGameStop` (`musicTick`; kutsu enintään kerran `MUJ.OUT`+0,5 s välein – `muJbStop` nollaa paluuajastimen), index.html `__ldShow`. Paluu tavalliseen musiikkiin `muJbBack`.
  3. **Pomoalueen usva** (environment.js `BFOG`, `bossFogArea`/`bossFogCut`/`bossFogMul`): pomohuone (`inBossRoom`) tai Kalmankehä `BFOG_R` 40 m / hereillä oleva vartija ≤ 60 m. Usvaa pois `BOSS_FOG_CUT` 20 % kaikilla esiasetuksilla ja `BOSS_FOG_XCUT` 10 % lisää muilla kuin Ultralla (`BFOG.ultra` applyGfx:ssa) → sumun etäisyydet × 1/(1−osuus) (1,25 / 1,43). Pehmeä siirtymä `BFOG_IN`. Ulottuvuuksien usvapilvet (dungeons.js `smkDraw`, `s.mist`) ohenevat samalla osuudella. Vain näkymä.
  4. **Tömistys** (state.js): vahinkosäde −20 % `BOSS_STOMP_K` → `SLAM_R` 5,6 m (ennen 7), `NOVA_R` 8,8 m (ennen 11). Uusi tehoste `slamZone(x,y,z,R,väri)`: täytetty kiekko + reunarengas täsmälleen vahinkosäteellä (rengas laajenee `SZ_GROW` 0,18 s, häipyy `SZ_LIFE` 0,75 s, jaetut geometriat). Kalmanvartijan slam (ai.js, maan korkeudella) ja ulottuvuuspomojen slam/nova (dungeons.js). Samalla `shockwave` vapauttaa geometriansa ja materiaalinsa (vuoto).
  Tarkistusrivi v4.17; vanha v3.47-rivi "pomo herätyksen jälkeen" päivitetty (`bossMusOn`).

- **Versio 4.16 – kuoleman äänet** (käyttäjä 12.12.): kuollessa soimaan jääneet äänet ja musiikki häipyvät heti kaatumisen alussa (ennen vasta kuolinruudulla ~3 s päästä, musiikki jatkui kokonaan), eikä uusia ala ennen heräämistä. audio.js `deadHush()` estää uudet kertaäänet (`creSnd`, `tgPlay`, `plSnd`, `mSnd` amb/notif/cre; valikkonapit kuuluvat), `gameSndTick` häivyttää pelin äänet `DEAD_FADE_P` 0,7 (aikavakio) ja palauttaa herätessä `DEAD_BACK` 0,5. Pelaajan kuolinhuuto kuuluu loppuun (`plSnd` `o.over` → oma väylä ohi häivytyksen). main.js `musicTick`: musiikki häipyy `DEAD_MU_FADE` 2,5 s (myös musiikkilistan kappale), herätessä normaali valinta. Tarkistusrivi v4.16.

- **Versio 4.15 – pahuuden aallon visuaaliset viat, Hautakummun uloskäynti** (käyttäjä 12.12.).
  1. **Vihreä välähdys aallon lopussa** (cycle.js `cycGreyTick`): aallon päättyessä `uGreyR` = −1e4, mutta `uHeal` nollautui vasta seuraavassa ruudussa → koko nummi näkyi ruudun ajan parantuneena (vihreänä). Nyt aalto jää peittämään (`uGreyR` 1e4), kunnes harmaa ruoho on rakennettu; sitten −1e4.
  2. **Vihreä ruoho harmaalla maalla**: ruohon värit on leivottu instansseihin (parantunut `GRASS_MOOR1`), ja ne vaihtuivat vasta aallon jälkeen koko ruohon uudelleenrakennuksella. Nyt ruohon varjostin (resources.js `grassCompile`, `GRASS_CYC.uGW`) harmaannuttaa nummen ruohon aaltorintaman mukana samalla maskilla kuin maan (`HEAL_U.tMoor`), ja harmaa ruoho rakennetaan taustalla budjetilla.
  3. Pienet optimoinnit: kukkien piilotus ilman uutta matriisia joka ruutu, kiviympyrän kivet yhdellä materiaalilla, kanvaasin värikylläisyyssuodin 2 %:n portain (puolet harvemmat päivitykset, `moorSatSet`).
  4. **Hautakummusta ulos kiviportaalle** (actions.js `exitDungeon`, `BARROW_EXIT_DX` 12,8 = keskimmäinen porras, 0,65 m maan yllä): ennen L.x+12,5 maan tasolla = kahden askelman sisällä. Yleinen `safeSpot` (kantava pinta `groundAt` + `collideXZ`-irrotus) myös ulottuvuuksista palatessa (`exitRealm`).
  5. Tarkistettu: `tools/zfight.mjs` EXTRA=1 → ZFIGHT OK (ei päällekkäisiä pintoja rakennuksissa, olennoissa eikä paikoissa).

- **Versio 4.14 – esineet eivät mene seinien läpi** (käyttäjä 12.12.).
  1. **Pudotetut esineet törmäävät** (state.js `dropMoveXZ`, collision.js `dropHit`/`DROP_R` 0,15 m): vaakaliike osaaskelin ≤ 8 cm, seinä/ovi/kaluste/puu/kivi pysäyttää ja esine kimpoaa 25 %; katto pysäyttää nousun. Alussa rakenteen sisällä syntyvä (louhinta, arkun saalis) saa törmäyksen vasta vapaana (`d.cw`). Seinän vieressä pudotettu lähtee pelaajan kohdalta (`playerDrop`), ei seinän toiselta puolelta.
  2. **Poiminta ei seinän läpi**: automaattinen poiminta vaatii ulottuman (`reachClear` pelaajan rinnalta esineeseen).
  3. **E-käyttö ei seinän läpi** (actions.js `findInteract` → `reachClear`): arkut, työpisteet, istuimet, poiminnat ym. Estää rakennettu osa (seinä, suljettu ovi, lasi, katto) tai linnakkeen muuri, ei kohteen oma osa (`ex`) eikä kohteen viimeiset 0,3 m (`REACH_END`). Lähitaistelu, olentojen iskut, nuolet ja kamera tarkistivat seinät jo ennestään (`losClear`, `arrowContact`).

- **Versio 4.13 – iPhonen "Buffer"-virhe ja DEV-ilmaiset parannukset** (käyttäjä 12.12.).
  1. **Punainen virheruutu iPhonella ("Failed to set the 'buffer' property on 'AudioBufferSourceNode'")**: v4.07:n saumaton silmukka asetti äänilähteen puskurin kahdesti (`tgPlay` ja `mSnd` ensin `src.buffer=B`, sitten `loopSrc` uudelleen) → InvalidStateError. Näkyi kun silmukkaääni (sää, tuli, olennon silmukka) käynnistyi, esim. puhelimen heräämisen jälkeen äänten palatessa. Korjaus: silmukassa puskuri asetetaan vain `loopSrc`:ssa, ja `loopSrc` ei koskaan aseta jo asetettua puskuria (KORJAUKSET 163).
  2. **DEV › Ilmaiset materiaalit ja esineiden parannus (★)**: parannus kulutti silti oikeat aineet (`invRemove` suoraan), hinta näkyi punaisena, ja ahjolla tehdyt esineet vaativat ahjon. Nyt `payReq`, hinta vihreänä "DEV", ja DEV-ilmaisilla mikä tahansa työpiste (työpenkki, ahjo, kalastajan pöytä) käy parannukseen. Samalla kaikki valmistusohjeet näkyvät (ei odota uusien aineiden löytämistä) ja valmistuslistan/ehdotusten/koristelun aineet näkyvät vihreinä (KORJAUKSET 164).

- **Versio 4.12 – nuolen pääosuman tärinä** (käyttäjä 12.12.): mobile.js `RUMBLE.head` [20,45,26] (terävä kaksoisnykäys, iso-luokka: ei katkea kevyistä); state.js `updateProjs` pääosuma `hit=2` → `rumble('head',1)`, tavallinen osuma ennallaan `rumble('hit',.8)`. Android; iPhonen Safari ei tue tärinää (`navigator.vibrate` puuttuu).

- **Versio 4.11 – loiskahdus +20 %, musiikkilistan teksti** (käyttäjä 12.12.).
  1. fishphys.js `FP_SPLASH_V` 1 → 1,2: heiton loiskahdus (`fpSplash`, koho ja viehe) 20 % kovempi. Muut loiskahdukset (kalan vapautus, väsytys) ennallaan.
  2. settings.js `.jbOff`: "Hiidenmaan viralliset musiikit" (käyttäjä: monikko, ei "alkuperäis-"). Alarivi (EricStudiosin Sinfoniaorkesteri) ja lopputekstit ennallaan.
  3. Käyttäjä kysyi: korkeiden tasojen tavarat (hienot kalusteet 35–80, Sankarin laatta 85, panssarin koristelu 90/100/110: panssari repussa → valitse → "Koristele", työpenkki/ahjo 8 m sisällä + aineet; nappi näkyy tasolta 80). DEV: Ä › Jumalvoimat › Korkein taso (`DEVF.lvl` → `lvlInfo` = `LVL_MAX`) + Ilmaiset materiaalit (`DEVF.free`); työpiste tarvitaan silti, panssarin saa Å-valikosta.

- **Versio 4.10 – pikapaikan nimi oikeaan kohtaan puhelimella** (käyttäjä 12.12., kuva iPhonelta: "Hiidenvapa" pikapaikan 7 oikealla puolella palkkien päällä; KORJAUKSET 162).
  1. ui.js `showHotName`: vaakasijainti suhteessa `#hud`in reunaan (`offsetParent` rect) – puhelimella `#hud` alkaa turva-alueen `--sal` kohdalta (lovi), joten nimi siirtyi oikealle sen verran (iPhone 47–59 px). Puhelimella (`MOB.on`) nimi nostetaan palkkien (`#bars`, pikapaikkojen yllä) yläpuolelle `HN_GAP` 6 px.
  2. Samantyyppiset: puhelimella nuoliteksti `html.mob #ammoT` (126 px) ja kalastuksen tila `html.mob #fishHud` (132 px) nimen yläpuolelle – ennen ne olisivat menneet päällekkäin nimen kanssa. Tietokoneen näkymä ennallaan (mitattu).
  3. Testi: iPhone-näkymä 932×430, turva-alue 47 px → nimi tasan pikapaikan kohdalla (ero 0 px, ennen 47 px), palkkien yllä; tarkistusrivi 'v4.10 …' siirtää `#hud`ia 40 px.

- **Versio 4.09 – kaukaiset äänet ja joystickin juoksuraja** (käyttäjä 12.12.).
  1. **Tapahtumamusiikit = laukaisimen pakottamat kappaleet** (käyttäjä: "esim bossfight"): kaikki pomotaistelut (Kalmanvartija ja ulottuvuuspomot) käyttävät kontekstia 'boss' → saumaton silmukka v4.08 (`MU_LOOP`). `vboss` (vartija_puolivali) ei ole manifestissa. Voittotunnus, ennätyskala, välisoitto ja lopputekstit soivat kerran (ei silmukkaa) – tarkoituksella.
  2. **Kaukaiset äänet** (audio.js `FAR_SND`/`farK`/`farLpf`/`farEcho`): pelaajan maailmaan sijoitetut äänet (`plSnd` + `o.pos`: puun narina ja tömähdys, kiven/tukin hajoaminen, ovet, rakentaminen, loiskahdukset) saivat ennen vain 3D-vaimennuksen. Nyt yli `R0` 8 m: alipäästö `farLpf` (16 kHz → 700 Hz, täysi 60 m:ssä) ja ulkona kaikulähetys .06 + 1,2 × k. Isot iskut (`o.big`: puun tömähdys; `TG_BIG`-olentojen iskut/kaatumiset tgPlay:ssä) saavat yli `ECHO_D0` 14 m:ssä metsän/rinteen kaiun `farEcho` (viive .18–.5 s, palaute .28–.4, alipäästö 1800 → 900 Hz, märkä enintään .55; ei luolastossa). Olennot ja toimintoäänet olivat jo suodatettuja (v2.12) – ennallaan. Alle 8 m ei muutosta.
  3. **Joystickin juoksu:** juoksu vasta, kun joystickin POHJA on siirtynyt `MOB_RUN_EX` = 1/6 halkaisijasta (2 × `MOB_JOY_R` 54 → 18 px; ennen sormi 12 px renkaan yli). Viite `T.bx/by` nollautuu, kun juoksu loppuu (nuppi alle `MOB_RUN_OFF`). Testi (CDP-kosketus): juoksu alkoi pohjan siirryttyä 18,3 px; reunalla heiluttelu (8 px yli) ei käynnistä.
  4. Testattu: kaiku syntyy kaukana (40 m) eikä lähellä (3 m), karhun kaatuminen 45 m:ssä; tarkistusrivi 'v4.09 …' + v2.31- ja v4.07-rivit päivitetty; KAIKKI OK.

- **Versio 4.08 – musiikkilistan hiljennys, saumaton pomosilmukka, pomojen karjunnat ja tärinä, orkesteri** (käyttäjä 12.12.; KORJAUKSET 160–161).
  1. **Musiikkilistan hiljennys:** kaikki muu kuin musiikki kulkee väylän `window.__acSfx(ac)` kautta (boot.js; `__acSfx` → `__acOut`): `__bootSnd`, audio.js `sndBus` (`SBUS.m`) ja valikon äänet `MSND.gain`. Musiikki (`muStart`) liitetään suoraan `__acOut`:iin. `jbDuckTick` (150 ms): kun `MU.jb` on asetettu (kappale soi tai odottaa), väylä häipyy 0:aan `JBD.OUT` .5 s:ssa; kun listaa ei ole käytetty `JBD.BACK` 3 s, palaa `JBD.IN` 2 s:ssa. Muu musiikki häipyy jo ennestään (`MUJ.OUT` 1 → .7 s). **Uusi ei-musiikkiääni → `__acSfx(a)`, ei `__acOut`.**
  2. **Saumaton pomosilmukka** (boot.js `MU_LOOP`/`LOOP`/`muLoopTick`/`muLoopMk`/`muLoopOf`): ennen kappale soi loppuun (3 s häivytys), 0,6 s tauko ja alusta hiljainen intro. Nyt mitatut kohdat (biitti + sointu + äänenväri, menetelmä KORJAUKSET 160): legenda e 181,592 → s 29,071 (g 1,15), valtiaat e 98,78 → s 33,948 (g 1,3). `LOOP.PREP` 7 s ennen e:tä toinen soitin mykkänä kohdasta s − (e − t), tahdistus `playbackRate` ±6 % (`RK`, `OK` 12 ms, `SNAP` .3 s), ristihäivytys `LOOP.XF` 2,2 s, tasoero `g` palaa 1:een `GT` 9 s. Manifestin hash `h` tarkistetaan (vaihtunut tiedosto → e = kesto − `TAIL` 4,2, s = 0). Varatapa (tavallinen elementti / kelaus ei onnistu): heti kohdasta s, `BOSS_GAP`/`VB_GAP` .02. Tapahtumakappaleet (voitto, ennätys, välisoitto, lopputekstit) soivat kerran – ei silmukkaa. Testi Range-palvelimella: tahdistusero 0,5–9 ms.
  3. **Pomojen karjunnat:** monessa kohdassa oli vain hiljainen `sfx('roar')` → audio.js `bossRoar(m,o)` (`creSnd` 'aggro', pri 3,5): Kalmanvartijan herätys, 2. vaihe, kivisade; ulottuvuuspomon vaihe, kutsu, viimeinen raivo. Kaikki 4 pomoa testattu (Aarnihirviön tiedostot `VARAANI`). Olentoäänen loppu häivytetään `CRE_TAIL` .12 s (chase_1 loppui äkisti).
  4. **Pomoäänet 10 % hiljempaa musiikin aikana:** `creSnd` × `BOSS_MUS_K` .9, kun `musOn()` (`__mus.state.playing`).
  5. **Tärinä maahaniskuista:** `rumble('slam',…)` Kalmanvartijan herätys, ulottuvuuspomon vaihe ja raivo, uuden kierroksen herätys (cycle.js); `RUMBLE.slam` [44,40,26].
  6. **Orkesteri:** musiikkilistan yläpuolelle `.jbOff` "Hiidenmaan virallinen alkuperäismusiikki – Säveltänyt ja tuottanut EricStudios · esittää EricStudiosin Sinfoniaorkesteri"; lopputeksteissä Musiikkituotanto = EricStudiosin Sinfoniaorkesteri (sama rivimäärä, korkeus mitattu ennen/jälkeen 23027 px = sama).
  7. **Korjaus (KORJAUKSET 161):** v4.07:n ääniesimerkit ja säätimien kuvaukset eivät näkyneet – `vr` antoi ne 4. parametrina `row`:lle (ottaa 3). Nyt arvo, kuvaus ja esimerkit allekkain (`.volV`/`.volN`/`.eg`). Musiikkisäätimen kuvaus "kaikki pelin musiikki". Lisäksi tarkistusrivit v4.05–v4.07 eivät kaatuneet virhetekstiin (`===true` puuttui) – korjattu.
  8. Testattu: silmukka Range-palvelimella (molemmat kappaleet), hiljennys ja paluu (0 → 3 s → nousu), pomojen karjunnat, lopputekstien korkeus, kuvakaappaukset asetuksista; tarkistusrivi 'v4.08 …', KAIKKI OK.

- **Versio 4.07 – saumattomat silmukat, suoaskeleet, joystickin juoksu, ääniesimerkit, ohitusteksti** (käyttäjä 12.12.; KORJAUKSET 159).
  1. **Silmukat (kaikki):** audio.js `loopBake(B,X)`/`loopSrc` – sauma ristihäivytetään puretusta äänestä tasateholla (loppu X s → alku), silmukka = koko puskuri (ei MP3-reunoja). `LOOP_X_AMB` 3 s (sää, tunnelmat, ranta, valikon taustat, intron tuuli; enintään 20 % kestosta, puskuri korvataan `CRE.buf`:ssa), `LOOP_X_TG` .3 s (olentojen silmukat: palaminen, nuuhkiminen …). Pelaajan silmukat (`PL_WHOLE`) ennallaan. Mitattu saumahyppy ennen/jälkeen: ukkonen_1 19 → 2, hautakumpu 21 → 3, lumi 12 → 1, intron tuuli 14 → 2, palaminen 10 → 0,3.
  2. **Pitkät suoratoistosilmukat** (vedenalla, linnunlaulu, leirin tausta): `sndStream` kaksi soitinta vuorotellen, ristihäivytys `STREAM_XF` 4 s ennen loppua (`XF_IN`/`XF_OUT`); jos toinen ei käynnisty (iPhone), vanha jatkaa omalla silmukallaan.
  3. **Isommat häivytykset:** sääsilmukat `AMB_WX_FADE` 5 s (ennen 2,5), puiden humina `HUM_FIN` 7 / `HUM_FOUT` 8 / `HUM_STOP` 5 s (ennen 5/6/3).
  4. **Suoaskeleet** (pelaaja + olennot): työkalu `T_PROF['askel_suo']` (.85 s, häivytys .3 s), `SOFT_EV` → pv `9q5sf1`; loppu −38…−42 dB (ennen −5 dB = katkesi kesken).
  5. **Joystickin juoksu:** täysi taivutus = kävely; juoksu vasta, kun sormi on `MOB_RUN_EX` 12 px renkaan ulkopuolella (pohja lähtee liikkeelle), loppuu nupin palatessa alle `MOB_RUN_OFF` .7 tai sormen noustessa (`MOB.jrun`). Juoksunappi ennallaan.
  6. **Ääniasetusten esimerkit:** `vr(…,eg)` → `<span class="eg">esim. …</span>` jokaisen säätimen kuvauksen perään (oikeat äänet manifestista).
  7. **Ohitusteksti:** aloitusjakson "Ohita" 9,5 px + opacity .6; puhelimella "Napauta ohittaaksesi" (myös intron ohitus).
  8. Testattu: sauma-analyysi (ffmpeg + selain), suoratoiston vaihto (30 s tiedosto), joystick-kosketukset (CDP), tarkistusrivi 'v4.07 …' (+ v3.49- ja v3.65-rivit päivitetty).

- **Versio 4.06 – iPhonen kotinäyttö ja liikeanturin lupa** (käyttäjä 12.12., kuva: "Would Like to Access Motion and Orientation – mikä tää on"; kuvassa myös palkki alhaalla ja kääntöohje pystylukituksella; KORJAUKSET 158).
  1. **Koko näyttö kotinäytöllä:** boot.js `fixDims` – iPhonen kotinäyttötilassa näkymä vähintään näytön koko, `html.fitFix` (style.css). Kääntöohje `#fitHint` jää käytännössä varalle.
  2. **Liikeanturin lupa kerran:** `MOTION_LS` ('ok'/'no'), peruttu → ei kysytä uudelleen. Asetus Ohjaus › **Liikeanturi (180° kääntö)** (`SET.mobMotion`, vain iPhone; päälle → lupa kysytään heti).
  3. **iPhonen tärinä:** Safari ei salli verkkosivun tärisyttää puhelinta (`navigator.vibrate` puuttuu). v3.51:n kytkinhaptiikkakokeilu ei toiminut, ja se toimisi vain napautuksesta – ei pelin tapahtumista. Siksi tärinä vain Androidilla; Ääni-sivun tärinärivit näkyvät vain siellä.
  4. Testattu iPhone-emuloinnilla (kotinäyttö pysty/vaaka lyhyt, oikea koko, selain, lupa peruttu/uudelleenlataus). Tarkistusrivi 'v4.06 iPhonen kotinäyttö…'.

- **Versio 4.05 – puhelimen tärinä pelin tapahtumista** (käyttäjä 12.12.: "ottaa napeista pois tärähdyksen … kun lyö … osuu johonkin tai hakkaa tai purkaa kevyt tärinä … isompi kun puu kaatuu tai salama ääni (vain pelissä) ja jos boss lyö maahan. Mutta pieniä tärähdyksiä nekin … voi ottaa tärinän pois ääniasetuksista").
  1. **Napit eivät enää tärise:** `mobBuzz` tyhjä (kutsut jäävät), asetus `mobVib` poistettu.
  2. **`rumble(laji,k)`** (mobile.js): vain `MOB.on` + `navigator.vibrate` (Android) + `SET.vibGame` + pelin aikana, ei kuolleena. Kuviot `RUMBLE` (ms): hit 16, work 11, tree [30,40,18], thunder [38,50,22], slam [34,42,20]; voimakkuus k skaalaa tärähdyksiä 55…100 %, k < .45 isoista vain yksi lyhyt, k < `RUMBLE_MIN` .15 ei mitään. Kevyiden väli `RUMBLE_GAP` 80 ms, isojen `RUMBLE_BIG_GAP` 260 ms, kevyt ei katkaise käynnissä olevaa isoa. Etäisyys `rumbleK(x,z,r0,r1)`.
  3. **Koukut:** lyönnin osuma olentoon (kerran lyönnissä, `doMeleeHit`), pelaajan nuoli osuu (`updateProjs`, k .8), hakkuu, louhinta, Kalmanpesä, leirin halkopino, purku (`removeLooked`) = kevyet; kaatuva puu iskeytyy maahan (`fallTree`, etäisyys puun keskikohtaan, ei luolassa), salaman ääni (`ambTick`, `AMB.thV` → k .2…1, ei luolassa), pomon maahaniskut (vartijan piikkilinja ja murskaus, ulottuvuuspomon tulilinja/murskaus/nova, pomon herätyksen paineaalto; k `rumbleK` 6…30 m).
  4. **Asetukset:** Äänet ja musiikki › Tärinä (vain puhelimella, jossa tärinä toimii): Tärinä pelissä (`vibGame`) + Tärinä osumista (`mobHitVib`, siirretty Ohjaus-sivulta).
  5. Testattu (Android-emulointi, vibrate-tallennin): napit 0, kuviot oikein, väli, asetus pois, tauko, tietokone ei tärise. Tarkistusrivi 'v4.05 tärinä pelin tapahtumista…'.

- **Versio 4.04 – äänisäätimet** (käyttäjä 12.12.: "Pelaajan hengästymisääni −20 % … ääniasetuksiin mittari pelaajan suun äänille … ja eläinten äänille oma mittari (eläimet ja oliot kaikki, ei pelaaja)").
  1. **Hengästys −20 %:** `HENG_V` .64 → .512 (audio.js).
  2. **Pelaajan suun äänet** -säädin (`SET.voiceVol`, `VOL_KEY.voice`, `VOL_BASE.voice` .8 = sama taso kuin ennen): `plMouth` = ryhmät kipu, moka, f_ihmettely + keho: hengästys, haukkoo henkeä, hytinä, mahakipu, pahoinvointi, kylla, lammin, levannyt. Sydän ja vatsan kurina jäävät Pelaaja-säätimelle. Oma gain-solmu `PLV.gainV`; `plVolApply` päivittää soivat silmukat heti (säädin, applyGfx).
  3. **Eläimet ja olennot** (entinen Olennot, `creVol`): kaikki olentojen äänet, askeleet ja toiminnot olivat jo tällä säätimellä; nyt myös valas (`mSnd cat:'cre'`, taso ennallaan `WHALE_CRE_K` .7, vedenalainen väylä säilyy). Linnut, sirkat ja puiden humina ovat taustaääniä.
  4. Testattu selaimessa (oikeat äänet): jako, gain-solmut, 50 % / 0 % suun säädin ei vaikuta muihin, asetussivun rivit. Tarkistusrivi 'v4.04 suun äänten säädin…'.

- **Versio 4.03 – iPhonen vaaka-avauksen harmaa palkki** (käyttäjä 12.12.: "Jos iPhonella avaa valmiiksi vaaka-asennossa, se sovittaa väärin … alhaalla harmaa palkki … pitää avata pystyssä ja kääntää vaakaan … voisiko olla tunnistus … tai palkki 'käännä puhelinta'"; KORJAUKSET 157).
  1. **Vahti** (boot.js `ROT.fit`, `fitCheck`/`fitBurst`): koko luetaan uudelleen 60 ms…4 s latauksen, käännön, pageshow:n, palaamisen ja visualViewportin muutoksen jälkeen sekä 700 ms välein (`FIT_POLL`); muutos → `ROT.apply()` + resize (iOS ei aina lähetä resize-tapahtumaa).
  2. **Kangas aina koko näkymä:** css `html.mobB #game canvas,#raysC{width/height:100%!important}` – vanha koko ei jätä aukkoa edes hetkeksi.
  3. **Tunnistus kotinäytöllä** (iPhone, `navigator.standalone`): näkymän pitää olla koko näytön kokoinen (`screen`, toleranssi `FIT_TOL` 8 px). Jos se jää lyhyemmäksi yli 1,5 s (`FIT_SETTLE`) → `#fitHint` "Näyttö ei täyttynyt kokonaan – Käännä puhelin hetkeksi pystyyn ja takaisin vaakaan" + Jatka silti (ei enää samalla kerralla); pelissä peli pysähtyy. Safarissa ei tunnistusta (palkkien korkeus vaihtelee) – siellä vahti + 100 % kangas.
  4. Testattu simuloimalla iOS-vika (aidot resize-tapahtumat estetty, näkymä muuttuu): vaaka ja kierretty pysty korjautuvat, ohje tulee ja poistuu, Jatka silti toimii, ei ohjetta oikean kokoisena / Safarissa / Androidilla / tietokoneella. Tarkistusrivi 'v4.03 iPhonen vaaka-avauksen sovitus'.

- **Versio 4.02 – puhelimen kuvaustila** (käyttäjä 12.12.: "Lisää mobiilille peliin ylös Lisää-napista avattava: kuvaustila. Se piilottaa kaikki napit ja HUDin ja tulee näkyviin, kun yrittää painaa sieltä ylhäältä nappien kohdalta, vaikka ei näy mitään. Toggle, joka lähtee helposti pois … vain mobiililla").
  1. **Lisää › Kuvaustila** (mobile.js `MOB_BTNS` 'photo', kuvake `MOB_ICO.camera`, `mobPhotoSet`): `html.mobPhoto` piilottaa `#hud`in (kaikki lapset), napit, joystickin kuvan, kyykkytähtäimen, kireyskaaren, opastuksen ja vihjeet (`visibility:hidden!important` – asettelu säilyy ja osumat estyvät). Ohje "Kuvaustila · napauta yläreunaa palataksesi" `#mobPhotoTip` häipyy 2,6 s (`MOB_PHOTO_TIP_T`).
  2. **Poistuminen:** kosketus yläpalkin nappien alueella (`#mobTop`:n suorakulmio + `MOB_PHOTO_R` 24 px) palauttaa näkymän – kosketus EI paina alla olevaa nappia. Päättyy myös itsestään, kun peli ei ole käynnissä (tauko, paneeli, kuolema, pystyasento).
  3. Kuvaustilassa kameran veto, nipistys ja joystick toimivat; napautus maailmaan ei lyö eikä käytä (`mobTapAct`), pikapalkki ja piilotetut napit eivät reagoi. Painettu nappi vapautetaan siirryttäessä. Tietokone ennallaan (vain `MOB.on`).
  4. Testattu kosketustapahtumilla (iPhone 13 vaaka): päälle, vihje häviää, maailma/pikapalkki/lyöntinappi eivät reagoi, kameran veto toimii, Reppu-kohdan kosketus palauttaa avaamatta reppua, Reppu toimii heti sen jälkeen, napin vierestä palauttaa, kaukaa ei, tauko lopettaa. Tarkistusrivi 'v4.02 mobiilin kuvaustila'.

- **Versio 4.01 – aloituslogo pienempi kuten käyttäjän kuvassa** (käyttäjä 12.12., iPhone-kuva: logo noin kolmannes näytön leveydestä, "jopa hienompi"; "Muuta hieman pienemmäksi kuten kuvassa").
  1. `#splash #spLogo` leveys `min(760px, 36 vw, 78 vh)` kaikilla laitteilla (ennen tietokone `min(820px, 88 vw)` = 31–62 %, puhelin v3.59 `min(820px, 76 vw, 196 vh)` ≈ 73 %). Mobiilin oma sääntö poistettu – sama koko kaikkialla.
  2. Mitattu kuvakaappauksista (näkyvä teksti): 1280×720, 1920×1080, iPhone 13 / 14 Pro Max, Galaxy S9+, iPad ≈ 34–35 % leveydestä; 2560×1440 760 px:n katolla 29 %.
  3. **Pitkän intron studiosivu puhelimessa** (käyttäjä 12.12.: "sovitus pitkässä introssa studiot ja se copyright-teksti pienellä alhaalla mobiililla"): `html.mobB` studionimet `clamp(20px, min(8,5 vh, 4 vw), 74px)` ≈ 30 % leveydestä (ennen 38–47 %; tietokone 1920 = 29 %), &-merkki `min(3,4 vh, 1,6 vw)`, tekijänoikeusteksti `clamp(6,5px, min(2,1 vh, 1 vw), 13px)` ≈ 38–46 % leveydestä (ennen 51–64 %). Tietokone ennallaan. Mitattu iPhone 13 / 14 Pro Max / SE, Galaxy S9+, iPad ja pystyasento (kierretty).
  4. Tarkistusrivi 'v4.01 aloituslogo pienempi kaikilla + mobiilin studiot ja tekijänoikeus' (+ v3.59-rivi päivitetty).

- **Versio 4.00 – musiikkilista pelin läpäisyn jälkeen** (käyttäjä 11.12.: "Kun pelin on läpäissyt … asetuksiin musiikki-kategorian alle alas musiikit: lista kaikista pelin kappaleista ja niitä voi toistaa … play-nappi ja kelaaminen 20 s … yhtä saa kerralla kuunnella. Fadet ja samat musiikkifysiikat … kun päättyy, palaa normaaliin toistoon … DEV-tilassa näkyy jo").
  1. **Asetukset › Äänet ja musiikki › Musiikit** (settings.js `jbHTML`/`jbBind`/`jbSync`, tyylit `#jbList`): kaikki `mu/`-kappaleet ryhmittäin (Valikko, Maailma, Ulottuvuudet, Pomot, Tapahtumat; `JB_CAT`), toisto/pysäytys (SVG-kuvakkeet `JB_ICO`, ei emojeja), −20 s / +20 s vain soivalle, aika "0:42 / 3:08".
  2. **Näkyvyys:** `jbUnlocked` = läpäisty (`JB_LS` = localStorage `hiidenmaa_won`: ending.js `endAutoSave` → `jbWon`, ladattu voitettu maailma `flags.won`, vanhat tallennukset käydään kerran läpi `/"won":1/`) tai DEV.
  3. **Toisto (boot.js `__mus.jb`: `muJbPlay`/`muJbStop`/`muJbSeek`/`muJbBack`/`muJbCtx`/`muJbDrop`, ajat `MUJ`):** sama soitin, taso ja häivytykset; edellinen häipyy 1 s (`MUJ.OUT`), uusi 0,4 s sisään. Ennen kuuntelua soinut tilanne tallennetaan (`MU.jb.sv`); kun kappale loppuu tai pysäytetään, keskeytynyt kappale jatkuu kohdastaan 2 s:n päästä (`MUJ.BACK`) tai kontekstin tavallinen hiljaisuus/arvonta (`muAfter`). Kontekstin vaihtuessa (tauko → peli, biomi) kappale soi loppuun; pomo/voitto/ennätys/lopputekstit/pysäytys keskeyttää ja pomon jälkeen jatkuu kuuntelua edeltänyt kappale (`MU.jbSv` → `muSave`). Soi myös ilman kontekstia (`'jb'`), ohittaa taukoportin ja odotuksen (`MU.jbNext`). `muEndSoon` ei katkaise kuunneltavaa.
  4. Mitattu selaimessa oikealla musiikilla (Range-palvelin): vaihto, ±20 s, loppu → valikon/maailman kappale jatkuu kohdastaan, pysäytys, tauko → peli, pomo keskeyttää ja jatko pomon jälkeen, ei kontekstia, lukitus/avaus. Puhelin (iPhone 13, SE) ok.
  5. Tarkistusrivi 'v4.00 musiikkilista'. MU_TITLE + `paavalikko` "Päävalikko".
  6. **Testivinkki:** Pythonin `http.server` ei tue Range-pyyntöjä → `<audio>`-kelaus palaa alkuun testissä (GitHub Pages/raw.githack tukevat). Testiin Range-palvelin (KORJAUKSET 156).
- **Versio 3.99 – puhelimen ikkunat ja kalakirja mahtuvat näytölle** (käyttäjä 11.12., iPhone-kuva: kalakirjan sivut leikkautuivat ja ruksi oli sivun päällä; "Sovita kalakirjakin mobiiliversioon paremmin. Katso kaikkien muidenkin inventorymenujen avautuminen oikein. Skaalaus").
  1. **Vika (KORJAUKSET 155):** `html.mob .panel` max-height ei sisältänyt täytettä ja reunaa (content-box) → arkku, sulatusuuni ja Taso ja saavutukset olivat 10–25 px näyttöä korkeampia. Nyt `box-sizing:border-box` (vain html.mob).
  2. **Kalakirja (fishbook.js `fbFit`/`fbFitIn`, `FB_FIT_MIN` .62, `FB_FIT_PAD` 16):** aina aukeama (2 sivua), kirjan korkeus täyttää vapaan tilan (mitataan näytön pikseleinä, zoom + mobPanelFit-skaala huomioitu), sivun sisältö pienenee zoomilla mahtumaan, loput vieritettävissä sormella (ei palkkia). Ruksi kehyksessä sivujen yläpuolella. Kierto/koko muuttuu → mobTick kutsuu fbFit (`MOB.fbK`).
  3. Taso-ikkunan "Taso 1" ei rivity pienellä näytöllä.
  4. Mitattu 10 ikkunaa × iPhone 13, 14 Pro Max, SE, Galaxy S9+ (vaaka) + kierretty iPhone 13: kaikki näytön sisällä, kalakirjan sivut eivät leikkaudu. Tietokone ennallaan (Taso-ikkuna on 1280×720:llä 5 px näyttöä korkeampi jo ennestään – ei muutettu, koska tietokoneen näkymä ei saa muuttua).
  5. Tarkistusrivi 'v3.99 mobiilin paneelit ja kalakirja mahtuvat'.
  6. **Korjauksen reiluus** (käyttäjä 11.12.: "korjaaminen vasaralla sama kaikilla … vain visuaalinen ero ja käyttöliittymä. Varmista että korjaaminen yhtä kallista kaikilla laitteilla"): F ja puhelimen Korjaa-nappi kulkevat samaa reittiä (`mobKey(BIND.repair)` → input.js → `repairLooked` → `repairCost`/`payReq`), ulottuma `camDist+7` ja zoom 2,2–10 m samat. Mitattu PC / iPhone / Galaxy / kierretty iPhone: seinä, kiviseinä, ovi, katto kunnoilla 90/50/10 % → näytetty hinta = maksettu hinta, identtinen kaikilla. Tarkistusrivi 'v3.99 korjaus sama kaikilla alustoilla' (ei alustaehtoja korjauskoodissa, F ja nappi maksavat saman).
- **Versio 3.98 – päällekkäiset pinnat (z-fighting) pois** (käyttäjä 11.12.: "uusissa itemeissä on semmoisia että objektit jakaa saman pinnan … ainakin juhlapöytä … katso kaikki mahdolliset tällaisten virheiden välttäminen").
  1. Uusi tiedosto `js/zfight.js` (ladataan render.js:n jälkeen): `zfightScan` + `zfightFix` (pienempi osa tasoittain `ZF_GROW` 4 mm vain päällekkäisen pinnan akselilla, välimuisti `ZF_CACHE`). Käytössä rakennusosissa, käsiesineissä, olennoissa, arkuissa, upponeessa arkussa ja haarniskoissa (vain haarniskan osat). KORJAUKSET 154.
  2. Työkalu `tools/zfight.mjs` (RAW=1 ilman korjausta, EXTRA=1 olennot + maailman paikat, ONLY=…): ennen 46 kohdetta / 233 paria, nyt ZFIGHT OK. Ensimmäinen rakennus per tyyppi ≤ 21 ms (haku), sen jälkeen välimuistista.
  3. Kohopenkin kivireunus: kulmakivet kerran, joka toinen 12 mm matalampi.
  4. Tarkistusrivi 'v3.98 ei päällekkäisiä pintoja' (kaikki PIECES + käsiesineet + metso/ylimys).
- **Versio 3.97 – rakennusten korjaus tähtäimen kohteeseen** (käyttäjä 11.12.: "rakennusten korjaus. Ei varmaan mobiililla tiedä mitä haluaa korjata. Tee niin että korjaa sen mihin kursori osoittaa. Katso että toimii kaikilla järjestelmillä").
  1. **Vika (KORJAUKSET 153):** F/Korjaa ei korjannut millään alustalla v2.98:sta lähtien – `equipped('weapon').cat` on aina tyhjä → F tarkasteli vasaraa. Nyt `curWeapon().cat` (input.js, inspect.js).
  2. **Kohde näkyy:** building.js `REP`/`repairTick` (main.js, 0,1 s välein `lookedPiece` = kameran keskisäde = tähtäin): vaurioitunut osa saa sykkivän ääriviivan (`REP_COL_OK` kulta = aineet riittävät, `REP_COL_NO` punainen), #buildhint rivi `repairHintHtml` (nimi, kunto %, hinta). Ehjä osa ei saa ääriviivaa.
  3. **Puhelin:** Korjaa-nappi näkyy vasara kädessä aina, kun tähtäin osoittaa vaurioitunutta osaa, Pura kun se osoittaa rakennusosaa – myös ilman valittua rakennusta (kuten F/X tietokoneella); muut rakennusnapit vain rakentaessa.
  4. Tyhjään osoitettaessa viesti "Osoita tähtäimellä korjattavaa rakennusta." Testattu PC, Galaxy, iPhone vaaka + kierretty pysty: tähtäin = säde, oikea seinä korjautuu, viereinen ei.
- **Versio 3.96 – puhelimen pomopalkki pienempi** (käyttäjä 11.12.: "bossien hp bar näytön yläällä scala pienemmäksi ja aika lähellä ylänappeja … vain mobiiliversiolla"). style.css `html.mob #bossbar…` ~70 % (leveys min(460px, 54 vw), nimi 19px, palkki 12px, riimut 21px, vaihe 22px); mobile.js `MOB_BB_GAP` 1 px (oli 4) – palkki heti Reppu/Lisää/Valikko-nappien alla. Tietokone ennallaan. Tarkistusrivi 'v3.96 mobiilin pomopalkki'.
- **Versio 3.95 – onki ei soita kelausääniä** (käyttäjä 11.12.: "ONGELLA EI TOISTETA KELAUS ÄÄNIÄ (virvelillä äänet hyvä) ongessa siis vain heitto ja koho veteen äänet ja siimapoikki"). Syy: kalan tarttuessa `fishHook` soitti aina `onkiminen/kelaus` (alias → `kalastus/veivaus`). Nyt `fishReelSnd` (fish.js) ja tackle.js `tkReelOn` – veivaus, jarrun luisto ja nykäys vain, kun vavassa on kela (`FS.rod.reel`); `tkCrank`/`tkDrag` eivät tee mitään ilman kelaa. Virvelin äänet ennallaan. Tarkistusrivi 'v3.95 onki ei kelaa ääniä'.
- **Versio 3.94 – istuminen: leirin hirsi, ei nousukehotetta, tarkka katse** (käyttäjä 11.12., kuva iPhonelta: "hylätyn leirin hirren päälle pääsee istumaan … kun istuu ei ole opastetta miten mennään seisomaan, ei millään käyttöjärjestelmällä … istumiselle vinkki vain jos katsoo kohtisuoraan istumispaikkaa, pieni error sallittu"):
  1. **Hylätyn leirin istuinhirsi** istuttava: `SEATS.leiripenkki` (2 paikkaa ±0,4 m, ei selkänojaa), story.js `c.bench.seat` (näennäinen osa: `rot` = hirren kulma, oma istuinkorkeus `sh`, `camp:1` → `sitHold` ei vaadi `pieces`-listaa).
  2. **Istuessa ei kehotetta** (`findInteract` → null kaikilla alustoilla). Nousu kuten ennen: E / Käytä-nappi / liike / hyppy; puhelimella myös napautus ruutuun (`mobTapAct`).
  3. **Istu-vinkki vain istuinpaikkaan katsottaessa**: jokainen paikka (`sp`) erikseen, katseen säde `SEAT_LOOK` = t·0,05 + 0,14 m (t = etäisyys kamerasta; muut kohteet t·0,27 + 0,35), pelaajasta enintään 2,4 m; istutaan katsottuun paikkaan (`sitStart(p,sp)`, `kind:'seat'`).
  4. **Testit:** tietokone + Galaxy S24: tarkka katse kumpaankin paikkaan → Istu, 0,25 m sivuun → Istu, 0,45 m ja 0,75 m → ei, paikkojen välissä → ei; istuu hirrellä (korkeus 0,6 m, kuva), kehote tyhjä, E nousee vapaalle paikalle; tuoli 0 / 0,2 m → Istu, 0,4 / 0,7 m → ei; puhelimen napautus istuessa nousee; tarkistus KAIKKI OK.


- **Versio 3.93 – kyykkytähtäin varmasti oikeaan kohtaan myös iPhonella** (käyttäjä 11.12., kuva iPhonelta: viivasto "40 / 136 m ▼" pään kohdalla vasemmalla ylhäällä + "Iphonella on myös sama ongelma"): v3.91:n korjaus nojasi #hudin CSS-zoomin laskemiseen takaisin, ja iPhonen Safari (WebKit) käsittelee zoomia eri tavalla kuin Chromium. Nyt `#dropRet` on kokonaan **#hudin ulkopuolella** (index.html, `position:fixed`), joten zoom ja turva-aluesiirtymä eivät koske sitä: SVG = näytön pikselit (`viewBox 0 0 W H`). Piilossa, kun #hud on piilossa. Testi: tietokone (HUD 100 % ja 80 %), Galaxy S24 vaaka/pysty turva-alueella 36 px, iPhone 13 vaaka (lovi 47 px) ja pysty (kierretty), iPhone 14 Pro Max vaaka → viivasto tasan näytön keskellä ja merkit lentoradan projektion kohdalla; tarkistus KAIKKI OK (KORJAUKSET 151).


- **Versio 3.92 – esineiden raahaus sormella + kyykkytähtäimen napit puhelimella** (käyttäjä 11.12.: "mobiilille inventoryihin … dragaamalla liikuttaa itemeitä … jos liikuttaa sivuille niin ei puolita" + "tähtäimiä pystyy muuttamaan kyykyssä napista tietokoneella … toimii myös puhelimella, oma nappi ja myös vilkkumiselle"):
  1. **Raahaus sormella** (mobile.js `MOB.sd`/`mobDragMove`/`mobDragEnd`, `MOB_DRAG_PX` 10): repun/arkun ruudusta alkava veto yli 10 px nostaa koko pinon sormen yläpuolelle (`#ghostIt.drag`), kohderuutu näyttää vihjeen (Siirrä/Yhdistä/Vaihda), nosto pudottaa. Veto peruu pitkän painalluksen puolituksen (`mobSlotH`) – myös jos pito ehti jo valita puolikkaan, raahaus siirtää koko pinon. Pudotus samalla säännöllä kuin hiirellä (`slotDragDrop`, ui.js). Kuuntelijat kosketuksen kohteeseen (paneeli ei piirry uudelleen kesken vedon: `uiBtnHeld` + `MOB.sd`, KORJAUKSET 152). Napautus–napautus-siirto ja pito-puolitus ennallaan.
  2. **Tähtäinnapit** (`MOB_BTNS` `aimS`/`aimB`, ryhmä `#mobW` yläreunassa): näkyvät vain jousi kädessä kyykyssä; Tähtäin = `aimStyleNext` (napissa nykyinen tyyli), Vilkku = `aimBlinkToggle` (nappi palaa, kun päällä). Toimivat toisella sormella jousta jännittäessä. Kyykkyohje (`aimHint`) puhelimella nappien kuvakkeilla.
  3. **Testit:** Galaxy S24 vaaka ja iPhone 13 pysty (kierretty) oikeilla kosketuksilla (CDP): siirto, pito + sivuveto (ei puolitusta), yhdistäminen, vaihto, napautus-siirto, pito-puolitus; jousi vedettynä + toinen sormi Tähtäin/Vilkku → tyyli 1→2, vilkku päälle, jousi pysyy vedettynä ja laukeaa; v3.91-tähtäin näytön keskellä; tietokoneen hiiriraahaus ennallaan; tarkistus KAIKKI OK; full157 kartat 0 ja 3.
  4. Rajoitus: vaakapuhelimella pikapalkki on repun alla (pikapalkki = repun ensimmäinen rivi, siirto sinne repussa).


- **Versio 3.91 – kyykkytähtäin oikeaan kohtaan puhelimella** (käyttäjä 11.12., Samsung-beta: "kun ampuu jousipyssyllä ja on kyykyssä … tähtäin on väärässä kohtaa, pelaajan takana tai pään kohdalla"): lentorataviivasto (`#dropRet`) muunnetaan #hud:n zoomista (`hudZoomK`) ja turva-alueen siirtymästä takaisin näytön pikseleihin (viewBox), keskitähtäin `html.mob #cross` turva-alueiden erotuksen verran (KORJAUKSET 151). Testi: Galaxy S24 vaaka/pysty, kameran reikä 36 px, iPhone 13 (lovi 47 px) ja tietokone → viivaston keskikohta = näytön keskikohta ±0,1 px ja ensimmäinen merkki täsmälleen lentoradan projektion korkeudella (ennen Galaxyllä 127 px vasemmalla ja 60 px ylempänä). Tietokoneen näkymä ennallaan (HUD 100 %).


- **Versio 3.90 – myöhäiset esineohjeet piilossa tasoon 35, istuessa kehote "Nouse"** (käyttäjä 11.12.: "itemit joiden reseptit aukeaa 35 levelin jälkeen (ei rakennettavia) ei voi löytää hakemalla tai niitä ei suositella … ennen kuin on yli 35 level"):
  1. `RCP_HIDE_LVL` 35 / `recipeHidden` (progress.js) → `recipeKnown` (ui.js): tason ≥ 35 esineohjeet (nyt Kalmanuhri, taso 40) eivät näy valmistuksen haussa, välilehdillä, ehdotuksissa eikä J-paneelin tasolistassa ennen tasoa 35. Tasolta 35 ne näkyvät (lukittuna "Taso 40"). Rakennusosiin ei kosketa. J-listan tason 35 rivi ennen tasoa 35: "??? – jotain outoa paljastuu" (koetusten nimi paljastuu vasta tasolla 35).
  2. Istuessa toimintakehote on "Nouse" (`findInteract`), ei lähimmän kohteen nimi.
  3. **Testit:** haku "kalm"/"uhri", välilehdet, ehdotukset ja J-lista tasoilla 34/35/40 + valmistus tasolla 40 – tietokone, iPhone 13 vaaka, Pixel 7 vaaka, iPhone 13 pysty (kierretty); mobiilin Käytä-nappi istuu/nousee, J-paneeli, tallennus; huippukoetus kävellen (+2 000 XP); kierros iPhonella (Ohita-nappi napautuksella → voittoruutu); rakennustesti 74/74; tarkistus KAIKKI OK; full157 kartat 0 ja 3.


- **Versio 3.89 – Hiiden koetukset, istuminen, uni 2 s, pahuuden herätys (uusi kierros)** (käyttäjä 11.12.: "tee outoja ja vaikeita tehtäviä 35 levelin jälkeen … 20 … pihkan keräämiseen … istuta 10 pihkaista puuta … seiso paikallasi" + "tuolille istuminen … animaatiolla … nousee sille puolelle josta nousikin" + "nukkumisessa musta screen pysyisi mustana 2 sec" + "taso 40 … alttarille … herättää taas kaikki pomot … avaimet piiloon … 1.5x vaikeampia … lopputekstit voi ohittaa … 80, 150, 400 … 999"):
  1. **Hiiden koetukset** (progress.js `ODDQ` 20 kpl, `ODD_LVL` 35): paljastuvat vasta tasolla 35 (ennen eivät näy missään), laskenta alkaa paljastumisesta (`flags.odq` = on/c/d/s). Tapahtumat `oddEv` (syönti, tappo, hyppy, pihka, pihkapuun kylvö, läikytys, puu, kala, kuolema), jatkuvat `oddTick` (main.js update): paikallaan seisonta 5 min, katseen pyöritys 100 krs, paasto 3 vrk, veden alla 10 s, uinti 2 km, kyykky 1 km, kilpi 300 m, korkein huippu (`oddTop`), oma rakennelma 25 m, kuolematon 10 vrk … XP 1 500–6 000 (yht. 68 000 ≈ 25 tasoa). J-paneeli `oddRows`, tehtäväruutu näyttää tarinan jälkeen lähimmän koetuksen (`oddPick`).
  2. **Istuminen** (player.js `SEATS`/`sitStart`/`sitStand`/`sitHold`, uusi kaluste **Tuoli** taso 2): tuoli, puupenkki, selkänojapenkki (penkeillä 2 paikkaa). E istuu (0,45 s liuku + kääntö, reidet vaakaan, kädet reisille), E/liike/hyppy nousee heti vapaalle paikalle: ensin tulopuoli, sitten edessä, takana, sivuilla (`sitFree`: maa ±0,6 m, ei törmäystä). Paikka lukitaan törmäysten jälkeen (fysiikka ennallaan).
  3. **Uni:** `fadeTo(cb,hold)` – nukkuessa musta ruutu pysyy 2 s ja häipyy 1,1 s; liike lukossa (`P.lockT`).
  4. **Pahuuden herätys** (uusi tiedosto `js/cycle.js`): kun vartija on voitettu ja taso ≥ `CYC_LVL` (40, 80, 150, 250, 400, 600, 800, 999 – käyttäjän valinta), alttarille uhrataan Kalmanuhreja (uusi esine, työpenkki, taso 40: karhuntalja, 20 luuta, 10 pihkaa, 2 tervaspuuta; määrä = kierroksen numero). `cycStart`: pomot (ulottuvuudet, ylimys, vartija) heräävät, portit lukkoon, Jääavain uuteen arkkuun (`planLoot(false)`), ulottuvuudet luodaan uudelleen uudella siemenellä, tyhjät arkut/kirstut/vartijat palaavat (pelaajan tavarat säilyvät), tarinan tehtävälista alusta. Vaikeus `cycKOf` ×1,5 / 1,7 / 1,8 / +0,1 (käyttäjä "+50 % +20 % +10 % …"): terveys `cycScale` (spawnMob), isku `cycDmgK` (hurtPlayer, lähin herätetty pomo 50 m). XP `CYC_BOSS` × kerroin (ylimys 2 000, Jäätär 3 000, Kalmaherra 4 000, Aarnihirviö 5 000, vartija 8 000). Harmaa aalto alttarilta 22 s (`CYC_W`, varjostin `uGreyR`/`uAltar`, kukat `cycFlowers`) ja koko saari himmenee (`curseK`, `CURSE_SAT` 30 %) kunnes vartija kaatuu. Lopputekstit tulevat joka kierroksella, toisesta kerrasta ohitettavissa (`#endSkip`, Esc, `endSkipNow`).
  5. **Testit:** koetukset (kaikki 20 laukaisu + XP 68 000 + tallennus), istuminen tietokone + iPhone (tulopuoli, tukittu puoli → vastakkainen, penkin paikka), unen häivytys (musta 1,8–3,5 s), rakennustesti 74/74 (tuoli mukana), kierros (nollaukset, ×1,5 terveys ja isku, XP, vartija, ohitus → voittoruutu, tallennus kesken aallon), tarkistus KAIKKI OK, full157 kartat 0 ja 3.


- **Versio 3.88 – tason 30 jälkeiset palkinnot: hienot kalusteet, sankarin laatta, panssarin koristelu** (käyttäjä 11.12.: "10 yksinkertaista huonekalua, hienompia variaatioita edellisistä … edellisen max levun jälkeen … yksi reseptin auki 5 tason välein … sitten 10 tason välein omasta panssarista hienompi yhdistämällä koristeita … ja jotain muuta vielä … keksi ja tee"; PR vasta käyttäjän hyväksynnän jälkeen):
  1. **Hienot kalusteet** (pieces.js, `fine:'<pohja>'`, `lvl` 35…80, yksi / 5 tasoa): juhlapöytä 35 (ruokapöytä + liina, kynttilät, juomasarvi), selkänojapenkki 40, kanervaruukku 45, juhlakilpi 50 (seinä), juhlaryijy 55 (seinä), astiakaappi 60 (kaappi + astiahylly), kantele telineessä 65, Hiidenhirven sarvet 70 (seinä, hehkuva luu), Ukon kivipatsas 75 (Tapion veistos kiveksi + kirves), Hiidenkarhun talja 80. Muunnelma = pohjamalli `fineBase(g,pohja)` + koristeet; materiaalinvaihto `fineSwap(g,fn)` (**`!m.map`-ehto, muuten puutekstuurin valkoinen pohjaväri vaihtuu** – nähty hehkuvana kiinnityslautana). Apuri `fcyl` (ei `cyl`: astiahyllyn sisäinen nimi).
  2. **Sankarin laatta** (taso 85, seinälle, "jotain muuta"): canvas-teksti `heroPlaqueDraw` (nimi `pName`, nimike, taso), rekisteri `HERO_PLAQ` (karsii scenestä puuttuvat), päivitys `heroPlaqueRefresh` tason noustessa (progress.js `addXp`) ja nimen vaihtuessa (fish.js `angOk`).
  3. **Panssarin koristelu** (`ARMOR_ORN` items.js, tasot 90/100/110: Turkisreunus @ työpenkki, Riimukoristeet @ ahjo, Kultakoristeet @ ahjo): reppu › panssari › "Koristele" (`ornInfo`/`ornApply` ui.js, näkyy tasolta 80). Paikan tieto `s.orn` 0…3 (tallentuu inv-JSONissa, pudotus `d.ex.orn` state.js `playerDrop`). Suoja `armorK(s)` = laatu × (1 + 0,05·orn) (actions.js `hurtPlayer`, ui.js `itemProps`). Ulkoasu `buildArmor(f,id,orn)` = `buildArmorBase` + `armorOrn` (turkiskaulus + hihansuut / olkahihna, riimulaatat, amuletti / viitta kultareunuksin, soljet, kultaolkalevyt, otsarengas rubiinilla); `updateGear`-avain `id#orn`. Nimessä ✦-merkit.
  4. **Tasoilmoitukset:** "Uusi rakennusohje: X" ja "Panssarin koristelu auki: X"; J-paneelin Taso avaa -lista näyttää tasot 35…110.
  5. **Valikko:** riimut `margin-top:-5px`, BETA 1.0 `.mBetaT` 700 + hento ääriviiva (käyttäjä: "hieman alaspäin … ei noin paksulla").
  6. **Korjaus:** hirvensarvien lavat menivät 14 cm seinän sisään (v3.87) → kallistus ulospäin (`A.rotation.x` .12, z .16), KORJAUKSET 149.
  7. **Testit:** rakennustesti (todellinen säde + `updateGhost` + `placeBuild`) kaikille 22 sisustusosalle 1. ja 2. kerroksessa: lattia, seinän vierus, seinä → 70/70 tietokone + iPhone, tallennus säilyttää 22; koristelupeli (taso, työpiste, pudotus/poiminta, tallennus) + laatan päivitys; tarkistus KAIKKI OK (uudet rivit `v3.88 hienot kalusteet tasoille`, `v3.88 panssarin koristelu`; vanhat `buildArmor.toString()`-rivit lukevat nyt myös `buildArmorBase`:a).

- **Versio 3.87 – pudotetut esineet pursotettuina + 5 sisustusesinettä** (käyttäjä 11.12.: "teen se uudenlainen dropattu item juttu … ja lisäksi vielä 5 sisustusitemiä lisää. Tärkeät semmoiset ja pelin teemaan sopivat"):
  1. **Pudotettu esine** (`dropMesh` → `icoExtrude`, state.js): kuvakkeen 64×64-alfasta (raja `ICOX_A` 115 ≈ vanha alphaTest .45) rakennetaan YKSI BufferGeometry: etu- ja takapinta kuvakkeen muotoisina suorakaiteina (rivit yhdistetty pystysuunnassa), reunapikseleiden sivupalat yhdistettyinä juoksuina; sivujen UV osuu reunapikselin keskelle → väri samasta tekstuurista, tummennus pistevärillä `ICOX_SIDE` .74. Paksuus 2 × `ICOX_T` (6 cm, kuten ennen ±3,3 cm), koko `ICOX_S` .5 m. Materiaali ilman alphaTestiä (ei välkettä/katoavia reunoja kaukana), varjo päällä. Geometria välimuistissa `_icoXGeo` lajeittain, materiaali `_icoMat` – `removeDrop` ei vapauta niitä (älä lisää dispose-kutsua!). 7 piirtoa → 1 (+1 varjossa), noin 300–1300 kolmiota. Vanha `_icoGeo` poistettu. Asetus `SET.drop3d` false = kevyt kuutio ennallaan; 3D-mallit (`dropModel`) ennallaan.
  2. **Sisustus** (Kalusto, pieces.js + `PIECE_INFO` + `SRCH_RULES`): astiahylly (puu 5, kivi 2, kulho; taso 2; seinälle), kangaspuut (puu 10, naru 4, nahka; 3; painoin kiristetyt pystykangaspuut), kantele (puu 4, kupari, pihka; 3; seinälle), hirvensarvet (luu 6, puu 3, naru; 4; seinälle, lapiot `ExtrudeGeometry`-muodosta), Tapion veistos (puu 8, tervaspuu 2, sulka; 5; 2,2 m). Kaikki 10 koristereseptiä erilaisia (tarkistusrivi).
  3. **Testit:** tarkistus KAIKKI OK (uudet rivit `v3.87 pudotus pursotettuna`, `v3.87 sisustusesineet`), full157 kartat 0 ja 3, eristetyt kuvat pudotuksista ja kalusteista.

- **Versio 3.86 – musiikit, kalastusäänet, valas, 5 koristekalustetta, BETA 1.0** (käyttäjä 11.12.: "musiikit joista käsittelet lagit … käsittele uudet äänet … lisää koristeellisia huonekaluja 5 … kato ettei //-virheitä … pää menuun BETA 1.0 … early access lätkä pois"):
  1. **Musiikit** (Game DVR, 48 kHz): `tools/korjaa_katkot.py` korjasi niittylehto 7 ja aarniyo 10 aukkoa (alkuperäiset `music/odottaa/*_alkuperainen.mp3`). Aarniyon ~38,0 s 0,1 s tauko on alkuperäisessäkin pehmeästi hiipuva → musiikkia, ei katko. `niittylehto` (Niityt ja lehdot): Rantaniitty/Koivulehto 2,5, Hietaranta 0,8, Jäkäläkangas 0,6, yöllä ×0,5. `aarniyo` (Aarnimetsän yö): Aarnimetsä yöllä 4 (päivällä ei). **Ulottuvuudesta pois pomon kaaduttua hämärässä** (`musDusk` dayT 0,72–0,86; dungeons.js `exitRealm` → main.js `musDuskExit`): 60 % (`MUS_DUSK_P`) todennäköisyydellä aarniyo alkaa (hiljaisuudessa `kick`, soivan kappaleen jälkeen `endSoon`) ja on soittolistan kärjessä `MUS_DUSK_W` 30 / `MUS_DUSK_T` 240 s.
  2. **Kalastusäänet** (käyttäjän äänet `sounds2/kalastus/raw/`): eka_onki −27 LUFS + alipäästö työkalussa (`FILT_EV`) ja pelissä (`TK_WOW_V` 0,55, `TK_WOW_LP` 3200 Hz). **Jarru = räikän pärinä:** `jarru_luistaa` silmukaksi (tasainen keskiosa 16,0 s + 8,4 s, `LOOP_SEG`/`LOOP_LEN`, sauma 0,4 s), `jarru_luistaa_1` → uusi `jarru_nykii` 13 pursketta eri nopeuksilla (`SEG_FIX`). **Veivaus silmukaksi** kahden kammen napsahduksen väliltä (0,42–7,82 s, sauma 0,15 s); kelaus = veivaus. Peli: `tkCrank()`/`tkDrag(F)` joka ruutu, `tkLoopTick` (tackle.js) pitää silmukat `TK_LOOP_HOLD` 0,15 s, jarrun voimakkuus/sävel luiston voiman `F.slipK` ja kalan koon mukaan, luiston alkaessa nykäys (`TK_NYK_*`). kala_pomppii 9 selkeää tömähdystä huipun mukaan (`PEAK_EV` −12 dB; alle 0,4 s pätkät, KORJAUKSET 147), pelissä hiljaa 3D. Kala loikkii veteen → `kala_karkuun` (nimetty uudelleen) hiljaa 3D. pakki_auki/kiinni, perkaus käsitelty.
  3. **Korvaavat äänet** (käyttäjä: "en korvaa joka äänimerkkiä"): `PL_ALIAS` (audio.js `plSnd` → `plAlias`): heitot (onkiminen/heitto, virveli_heitto) = lyönnin huitaisu, kelaus = veivaus 0,55 s, mato koukkuun / siiman ja koukun vaihto = hiljainen pyyhkäisy (`valikot/siirto`), nykäisy/tärppäys = hiljainen korkea loiskahdus, kalan sätkintä = pomppu. Viehe pohjassa ei soita loiskahdusta.
  4. **Koho/viehe osuu veteen** (`extra/raw/onkiminen/loiskahdus.mp3`, käyttäjän tiedosto): 3D kohon kohdalta (`FP_SPLASH_RK` 0,7 → kauempana hiljempaa), sävel ±14 % (`FP_SPLASH_PJ`). **Siima katkeaa** (`extra/onkiminen/siima_katkeaa`) käsitelty (raaka hiljainen, +23,6 dB).
  5. **Valas** (`saa_ja_tunnelma/raw/satunnaiset/valas.mp3`, avain `a/satunnaiset/valas`): `whaleTick` (audio.js `ambTick`): kamera yli `WHALE_UW` 0,5 m veden alla, vettä yli `WHALE_DEEP` 3 m, ei järvessä (`inlandWater`) → ensimmäinen mahdollisuus 6–18 s, sitten 40–110 s välein, 60 % todennäköisyys; hiljaa, sävel 0,92 ±10 %, vedenalaisen väylän kautta.
  6. **valmistus.mp3** (= esineen valmistus/parannus, `plSnd('rakentaminen','valmistus')`) käyttäjän pyynnöstä tyhjäksi: alkuperäinen `sounds/pelaaja_2_toiminnot/odottaa/valmistus.mp3`, raw-paikalla paikkamerkki (myös ahjon puuttuva ääni hiljainen).
  7. **5 koristekalustetta** (Kalusto, haku "koriste"): Ruokapöytä (puu 8, pihka 1, taso 2), Puupenkki (puu 5, naru 1, taso 2), Varpuruukku (kivi 4, hiekka 2, puolukanvarpu 1, taso 3), Koristekilpi (seinälle; puu 4, rauta 1, nahka 1, taso 4), Seinäryijy (seinälle; nahka 3, naru 2, metson sulka 2, taso 5). Tietoikkunat `PIECE_INFO`.
  8. **Päävalikko:** Early Access -lätkä pois; logon alle hillitty "BETA 1.0" (`.mBetaT`) ja sen alle pienellä läpikuultava "Selviytymispeli · versio X" (`.mVer`, bump.sh päivittää). Versio ei ole enää `.title small`issa.
  9. **//-kommentit:** tarkistusrivi v2.23 + oma haku boot.js:lle ja index.html:n skripteille → ei koodia kommentin perässä (boot.js:n `\//` on säännöllinen lauseke).
  - **Testit:** tarkistus KAIKKI OK (uudet rivit v3.86 ×4; v1.26 ja v2.16 päivitetty, KORJAUKSET 148); selain: äänet manifestissa, korvaavat soivat, silmukat päälle/pois, valas meressä (400 s → 4 kertaa) ei järvessä/pinnalla, soittolistat ja hämärä, kalusteet + tallennus/lataus; mobiili iPhone 13 ja Pixel 7 vaaka (html.mob, BETA näkyy, rakennusvalikko + haku, ei virheitä); full157 kartat 0 ja 3.
  - **Idea (käyttäjä kysyi):** pudotetut esineet nyt 7 kuvatasoa = 7 piirtoa/esine → reunat pursottava yksi kappale (`dropMesh`), 1 piirto ja umpinainen sivulta. Ideajonossa.

- **Versio 3.85 – katot, huonekalut, kodin lämpö, G-jatko ja äänipaikkamerkit** (käyttäjä 11.12.: "katto ja huonekalut … virhe korjaa … varmista äänipaikkamerkit"; "varmista lämmön säilymisen efektin pätevyys … G: jatko toimii kaikissa missä pitääkin"):
  1. **Katot liittyvät siististi** (`roofJoin`/`roofJoinNear` pieces.js, ajetaan `addPiece`/`removePiece`ssa): räystäs/olkihapsu vain katon todellisilla reunoilla (jatkuvan lappeen keskeltä pois), harjalla harjapuu (`roofCap`, vain toisella parista), sivuräystäs pois kun vieressä on katto samalla korkeudella. **Uudet kulmakatot** (8): olki/loiva/kivi × ulko/sisäkulma (`roofCorner`, `roofCornerH`; törmäys 6×6 askelmaa). Lastaus palauttaa liitokset. Käyttäjä 11.12.: kulman tekstuuri oli outo → olkikuvio samalla mitoituksella kuin `roofSlope` (leveys G+0,1, lappeen pituus `SL`), ulkokulman viisteelle harjapuu (puu/kivi) kuten harjalla.
  2. **Huonekalut kohdistuvat** (building.js): ruudukossa ruudun reunaa (≤ `FW_EDGE` 0,32·G) tähdätessä kaluste tasan reunan seinää vasten (`furnWallSnap`, rako `FW_GAP` 0,02 m; nurkassa molempiin, ei oven eteen). **Virhe korjattu:** seinään/kalusteeseen tähdätessä ruudukko oli maailman origossa eikä talon lattian → kaluste meni ruutujen väliin (nyt `gridOrigin(hx,hz)`; seinäpinnalta piste siirtyy 0,3 m normaalin suuntaan).
  3. **G-jatko:** katoille oma jatko `roofJatko` (kaikissa tiloissa paitsi vapaa; kattoon tähdätessä): sivulle samaan tasoon, yläreunasta ylös (sama suunta) tai harjaksi (vastakkainen), alareunasta alas; korkeus ja kelpaava kierto lasketaan reunan pinnankorkeuksista (`roofSurf`/`roofHW`), jatko-tilassa sopivin kierto automaattisesti, vihjeessä "Jatko: katto jatkuu …". **Virhe korjattu:** ennen kattoon tähdätessä uusi katto sai korkeudeksi osumakohdan lappeen keskeltä. Lattiat jatkuvat jatko-tilassa viereiseen ruutuun (ennen "Paikalla on jo sama rakennus"). Testattu 31 tapausta: katot (olki, loiva, kivi, harja, kulmat), seinät, kolmio, palkki, pylväs, aita, kivimuuri, lattiat, tikkaat, raput, portaikko.
  4. **Kodin lämpö varmistettu** 20 talolla: 1×1, 2×2, 3×3, 4×4, harjakatto, kivitalo, L-talo kulmakatoilla, pelkät kulmakatot, kaksikerroksinen (ala- ja yläkerta), väliseinä, seinän vieressä, loiva katto, lämmönlähteet (soihtu, nuotio) → oikein; ovi auki 25 s → harmaa; aukkoikkuna, puuttuva seinä tai katon ruutu, ei kattoa → ei koti; lasi-ikkuna → koti. Teltta ei ole koti (tarkoituksellista).
  5. **Äänipaikkamerkit:** `--init` ei löytänyt puuttuvia (olennot, toiminnot, pelaaja, valikot, musiikki, ilmoitukset, tunnelma). **Virhe korjattu:** `tools/process_sounds.py` ei käsitellyt `sounds2/kalastus`-kansiota lainkaan → oikeat kalastusäänet eivät olisi soineet. Nyt `KAL_EV` (26 ääntä, `'flat'`: tiedostot suoraan `raw/`), valmiit `sounds2/kalastus/valmiit/kalastus_valmis/`, avaimet `p/kalastus/<ääni>_<n>`, lista `AANILISTA_KALASTUS.csv` (+ välilehti `AANILISTA_MENU.xlsx`). Testattu kopiossa: ääni manifestiin ja peli lataa sen.
  - **Testit:** tarkistus KAIKKI OK (uudet rivit v3.85 ×4); tallennus + lataus kulmakatoilla; full157 kartat 0 ja 3.

- **Versio 3.84 – karhu ei jää ilmaan** (käyttäjä 11.12.: hiidenkarhu hyökkäsi ylempää ja jäi syöksyasentoon leijumaan): loikan asento vain kun loikka päivittyy (`lungeLive`, `LUNGE_LIVE` 0,15 s), kuolema nollaa loikan ja laskee ruumiin maahan; olentojen maaston seuraus alamäessä `MOB_DOWN_K` 25 / `MOB_LAG_MAX` 0,25 m, ylämäessä ei maan sisään yli `MOB_SINK_MAX` 0,12 m (ennen alamäessä jopa 0,76 m ilmassa). KORJAUKSET 143. Tarkistusrivi v3.84.
- **Versio 3.83 – irrotuspeli vaihtelee, palkintolaatat harvinaisiksi** (käyttäjä 11.12.): koukun irrotuksen punainen alue `hgWidth` (fishphys.js) arpoo leveyden `HG_ZW` 0,2 … ×`HG_ZW_MIN` 0,5 (arpa^`HG_ZW_POW` 1,5 × 0,8 + arvon persentiili × 0,2 + syvä isku 0,1); simulaatio: keskiverto pelaaja 20 % → 1,6 s, 15 % → 2,6 s, 10 % → 22 s (vaikea, harvinainen). Kalakirjan kultainen laatta vain koko kirjan parhaaseen saaliiseen (`fbTopSp`, suurin persentiili lajissaan; käyttäjä: "laatta kaikista kaloista arvokkaimpaan") ja se korvaa lajin Arvokkain-rivit – ennen laatta oli joka lajilla nimellä "tuntematon" ja toisti rivit, ja päivä oli +1 väärin (laatta ja naulakko; `dayN` alkaa 1:stä). Naulakon laatassa kalastajarivi vain nimellä. Tarkistusrivit v3.83.
- **Versio 3.82 – vahva kala kelalla ilman jatkuvaa kävelyohjetta** (käyttäjä 11.12.: nuolet tulivat joka vahvalla kalalla, "pitää saada vaan kelata sisään vaikka ei tule tasaisesti"): `WH_P` 0,5 → 0,15, `WH_STA` 0,6 (ennen 0,4), `WH_MAX` 1 / kala (`F.whN`), jumissa `REEL_WH` 0,25 → 0,5, levossa vahvan kalan kelaus nykii `REEL_JIT` 0,45 (×(1−0,45·|sin|)). Simulaatio: nuolet 5–8 % → 1 % ajasta (0,6 → 0,1 kertaa/kala), pelkkä kelaus 100 %, kupari 13,7–18,4 s, hiisi 12,1–16,2 s; onki merkki merkiltä sama. Raahauksen jumi korjattu (kalan oma liike ei kumoa, varmistus 6 s `BEACH_MAX`; 40 vahvaa haukea pelissä 14–19 s, 0 jumia). Tarkistusrivi v3.82.
- **Vieheen yläpää aina siiman puolella** (käyttäjä 11.12.): `tkLureOrient` (tackle.js) yhdistää liikesuunnan ja siiman suunnan (kohti kärkeä): `s = sign(v·siima) × max(0,75, min(1, 3·|v·siima|))`, kohde = s·v + (1−|s|)·siima. Kelatessa yläpää edellä, heitossa alapää + koukku edellä (mitattu pelissä: yläpää · liike = −1), vajotessa yläpää ylhäällä (0,77–1). Vastakkainen käännös ei mene nollavektoriin. Tarkistusrivi v3.82; yhdistelmätesti 16/16 ok.


- **Versio 3.81 – kela kelaa taas, vieheet luonnollisiksi** (käyttäjä 11.12.: "uusimmat kalastusfysiikat piti tulla vaan onkeen"):
  1. **Onki ennallaan** (v3.59 kävely taaksepäin + odotus). Varmistettu: `vasytys_sim.mjs` ilman kelarivejä antaa HEADin kanssa merkki merkiltä saman tuloksen.
  2. **Kelallinen vapa:** vasen pohjassa kelaa kalan rantaan (`fpFxStep` `I.reel`/`I.reelV`; `FPX.REEL_*`). Syöksyssä jarru luistaa (siima ulos, kelaus 0), ravistus 15 %, varoitus 30 %; haastava kala voi levossa jumittaa 1,2–2 s (`WH_P` 0,5, `F.wh`, kelaus 25 %) → kaarella hetken nuolet = kävele taaksepäin (`fpFxWalk`). Kelausmerkki `.faR` kireyskaaressa (pyörii kelatessa, oranssi syöksyssä), puhelimessa "Kelaa", kertaohje `tkHintOnce('kelaus')`. Raskas kala raahataan siiman lyhimmästä rantaan pelaajaa kohti (`beach`, `BEACH_K` 0,6; KORJAUKSET 142). Simulaatio (200 kalaa/rivi): kupari 100 % (tavallinen 6,8–8,3 s, haastava 10,7–16,3 s), hiisikela 5,3–14,2 s; kävely koko ajan → isoista menee 79–99 %.
  3. **Vieheet:** heitetty samankokoinen kuin kädessä (0,7, ennen 3,2); kallistuu liikkeen mukaan (`tkLureOrient`/`TKO`, tackle.js; yläpää menosuuntaan, lippa pyörii, lusikka heiluu + satunnaiset kokonaiset pyörähdykset); tumma nelipiikkinen kolmihaarakoukku `tkTrebleMesh` heiluu painovoiman ja vauhdin mukaan. Vajoaa 0,286 m/s (+30 %), nousee kelatessa 0,3 m/s (ennen 0,5).
  4. Roska maalla vedetään siimasta luokse myös ongella (ennen jäi siiman mitan päähän).
  - **Testit:** tarkistus KAIKKI OK; selaintesti 16 varusteyhdistelmää (3 vapaa × kela ei/kupari/hiisi × koho/mato/9 viehettä × 4 siimaa × 3 koukkua) × 5 kartta/ranta = 80 kalastusta heitosta saaliiseen: ei jumeja, ei NaN, ei virheitä, siima kuluu, irrotusminipeli, pulloposti, roskat; vieheen mittaus pelissä (vajoaa 0,286 / pilkki 0,57 m/s, kelaus 1,38 m/s, nousu 0,22–0,3 m/s, yläpää pelaajaa kohti 0,97–0,99); full157 kartat 0 ja 2 (0 virhettä); kalastuksen ruutuaika 0,4–1,2 ms.


- **Versio 3.80 – Kalmansaarten kalat, pelatun ajan tallennus, uusiutuminen ei pelaajan jälkien päälle** (käyttäjä 11.12.):
  1. **Kartta 1 (Kalmansaaret)** sai 3 sisävettä (`MAPS[1].lakes` world.js): `[-71,118,13,7]` Kalmanummen reunalla (järvi, 34 ruutua), `[40,4,14,12]` aloitussaarella (järvi, 36 ruutua), `[85,-73,10,6]` aarnisaaren notkossa (**suolampi**, 25 ruutua; märkä maa `wet` > 0,6, aarnimetsä ei koske korkeutta 1,3). Ennen vain meri → 6/18 lajia. Nyt kaikki **18 lajia** + 6 nimettyä vettä kaikilla seedeillä (0, 11, 4242, 777777, 31337, 99) → kalastustavoitteet (yli 4 kg hauki, suonsilmä yöllä suolammesta, 5 vettä) ja "Kirja täynnä" mahdollisia. Paikat valittu saarten sisäosista, särkkien (`bars`) ja kiinteiden paikkojen ulkopuolelta; vanhat Kalmansaaret-maailmat saavat järvet (käyttäjä: maailmoja ei ole vielä pelattu paljon). Pieni lampi (8 ruutua) suurennettiin, koska heitto lensi helposti yli.
  2. **Pelattu aika yhteensä** (`PT`, main.js) tallennetaan **60 s** välein (`PT_SAVE_T`, ennen 10 s) + sulkiessa (`beforeunload`, uusi `pagehide` puhelimille), välilehden piiloutuessa, tauolla, Poistu pelistä -napilla ja jokaisessa automaattitallennuksessa (2 min). Kaatuminen voi hukata enintään minuutin.
  3. **Uusiutuminen (resources.js `traceNear`):** puu, kivi/malmi tai poimittava ei synny 3 m (`TRACE_R`) lähemmäs pelaajaa (5 m), maassa olevia esineitä, hautoja, lapiolla kaivettua/korotettua maata (`TERRA`, tarkat laikut `FT_P`) eikä polkuja (`MUD`). Kivi ei synny istutetun taimen tai tukin päälle (luonnolliset naapurit eivät estä – ensimmäinen versio esti 16 % kivistä, korjattu ennen julkaisua). Rakennukset (`nearBase`) ja löytöpaikat (`siteBlocked`) kuten ennen.
  - **Testit:** tarkistus KAIKKI OK; full157 kartat 0 ja 1 (0 virhettä, portit, pomot, tallennus); seedtest kartta 1 (6 seediä; 777777 rune3 varapaikalla kuten ennen); uusiutumistesti kaikilla 6 kartalla (tuhansia kaadettuja/louhittuja/poimittuja: korkeus = maasto, törmäys ja ruudukko oikein, ei veteen, ei löytöpaikoille, solmumäärä sama, 0 jäljen päälle, 0 pelaajan päälle, tallennus + lataus); kalastus kartalla 1: koho, tärppi, väsytys ja saalis kaikissa 3 uudessa vedessä 3 seedillä (oikeat lajit); lagi: `update` 0,3–0,5 ms, `traceNear` 0,001 ms, `pickRoll` kaikki kuolleina 3 ms kerran minuutissa, nukkumisen `regrowForest` 6 ms.


- **Versio 3.79 – portti auki kadonneella avaimella, DEV-tila suljettu julkaisusta** (käyttäjä 10.12.): jos lukon avain on oikeasti kadonnut (`countAll` 0) ja varareitti (`alt`) on täyttynyt, `portalAutoOpen` (dungeons.js, kutsu `valuableCensus` 15 s välein) avaa lukon → portti näyttää avoimelta. `?dev=1` toimii vain localhostissa/tiedostona (KORJAUKSET 140). Testattu: DEV pois sammuttaa kaikki 19 täppää myös DEV-tallennuksesta jatkettaessa. **Havainto (korjattu v3.80):** kartalla 1 (Kalmansaaret) vain 3 vesistöä kaikilla seedeillä → 12/18 kalalajia (sisävesikalat) mahdottomia; kalastustavoitteet "yli 4 kg hauki", "suonsilmä" ja "viisi nimettyä vettä" sekä saavutus "Kirja täynnä" eivät onnistu siellä. Muut kartat: kaikki 18 lajia saatavilla. Kaikilla muilla esineillä on lähde.

- **Versio 3.78 – vakaustestit, virheruudun sulku, Early Access 1.4** (käyttäjä 10.12.): punainen virheruutu (`#bootErr`, index.html) piiloon 4 napautuksella/klikkauksella 2 s:n sisällä; käynnistysvahti ilmoittaa vasta, kun latauspalkki ei ole edennyt 25 s:iin, ja poistaa ilmoituksen itse, kun peli käynnistyy (KORJAUKSET 139). Valikon merkintä Early Access 1.3 → **1.4** (käyttäjä). Testit: full157 kaikilla 6 kartalla (0 virhettä), syvätesti (hyppy 1,12 m sama 20–144 fps, kävely 4,6 / juoksu 8,0 m/s tasamaalla, putoaminen 1 m 0 / 6 m 10 / 25 m 59 vahinkoa, uinti + hukkuminen, kuolema + hautakasa, rakennukset + tallennus, nuolen lentorata sama 30/120 fps ja pudotus 3,5 m/s tarkasti, viljely, Routaluola, 60 olennon stressi 120 s ilman NaN:ia, loppujakso alusta loppuun), puhelin (iPhone + Android vaaka, iPhone pysty = kierto): uudet ruudut (virheruutu, kuolinruudun vinkki, lopputekstit) asettuvat oikein.

- **Versio 3.77 – vinkkien ajoitus** (käyttäjä 10.12.): ulottuvuusvinkki (`TIPS` 'ulottuvuus') näkyy vasta 15 s ulottuvuudessa olon jälkeen (`TIP_REALM_DELAY`/`tipRealmT`, tutorial.js). Kuolinruudun pomon armosääntö ("X kaatoi sinut (n/3) …") paljastetaan vasta 2. kaatumisesta samalle pomolle (`BOSS_TIP_MIN` 2, player.js).

- **Versio 3.76 – sää selkenee kelauksen tahdissa** (käyttäjä 10.12.: "kun boss voitettu, sää selkeäksi samalla kun time warppaa päivään"): ennen sää vaihtui selkeäksi heti, mutta pilvet, pilvipäivä (`cloudDayK` 0,05/s) ja pilvimatto jäivät näkyviin keskipäivään asti. Nyt `endWxStart`/`endWxTick` (ending.js) liukuvat tummuuden, sateen, lumen, pilvet, sumun ja tuulen selkeän arvoihin samalla käyrällä kuin kello (`endS5`); pilvipäivä ja pilvimatto pois. Jos kelausta ei tarvita, selkeneminen kestää `END_WX_T` 4 s.

- **Versio 3.75 – I kirjoittaa rakennusvalikon hakuun** (käyttäjä 10.12.): I lukitsee tietoikkunan vain, kun hakukenttä on tyhjä, ei aktiivinen ja hiiri on kortin päällä (`binfoPinOk`, buildinfo.js). Muuten I kirjoittaa hakuun (input.js); aiemmin se avasi repun tai ei tehnyt mitään.

- **Versio 3.74 – välisoitto paikallaan** (käyttäjä 10.12.: "lisää tää siihen väliin, ihan kiinni Enkel Melodiin, fadet päihin, volumea pienemmälle; 1:44–1:46 tauko 1,5 s → 3 s"): käyttäjän hyräily `music/raw/tapahtumat/valisoitto.mp3` (12,3 s, alussa 5 s digitaalista hiljaisuutta → sisältö 6,6 s, ei katkoja). Profiili `T_PROF['valisoitto']` −26 LUFS (~6 dB muita hiljempi), fade in 0,8 s / out 1,5 s (process_sounds.py: profiilin 6. kenttä = fade in). `END.mid` päättyy täsmälleen `END.fin.at`:iin (ei väliä Enkel Melodiin). Kappaleväli `MUC.SEQ_GAP` 1,5 → 3 s; `END_T.roll` 256 → 258, jotta Enkel Melodi mahtuu. Aikajana: Lopputekstit 0:00–1:44, tauko 3 s, The Turning Wheel 1:47–3:46, hiljaista 11,4 s, Välisoitto 3:57–4:04, Enkel Melodi 4:04–4:43; teksti pysähtyy 4:34 (Enkel 9 s jäljellä).

- **Versio 3.73 – paikka lopputekstien välisoitolle** (käyttäjä 10.12.: "annan kappaleen, jonka käsittelet ja otat lagit pois, ja laita se 16 s:n hiljaiseen kohtaan
  niin, että kummallakin puolella on tauko – teen 15 s:n kappaleen väliin"). Paikkamerkki `music/raw/tapahtumat/valisoitto.mp3` odottaa käyttäjän kappaletta.
  **Kun kappale tulee:** tarkista katkot `python3 tools/korjaa_katkot.py` (Game DVR → korjaus, alkuperäinen `music/odottaa/`), aja `process_sounds.py`, tarkista kesto ≤ 15,7 s.

- **Versio 3.72 – Enkel Melodi ajoitettu** (käyttäjä 10.12.: "Enkel Melodiaa 9 s jäljellä, kun Suurimmat kiitokset -ruutu pysähtyy"). Samassa PR:ssä #70.

- **Versio 3.71 – alkukappale hitaasti, valo pomosta** (käyttäjä 10.12.: "lopputekstien alkukappale 3 × hitaammin ja sen jälkeen pehmeästi nykyiseen nopeuteen";
  "kirkastuminen, kun pomo on ilmassa ja menee osiin: valo tulee pomosta pikkuhiljaa, sitten yhtäkkiä kaikki valkoista, 30 s:n häivytys; 40 s:n häivytyksellä
  sumut himmenevät ja harmaus katoaa, kukat 30 s:ssa"). Samassa PR:ssä #70 kuin v3.70.

- **Versio 3.70 – lopputekstit hitaammin ja lyhyempinä, Kalmanvartijan loppu** (käyttäjä 10.12.: "lopputekstit vierivät liian nopeasti, 3 × hitaammin, ja kerro miten musiikki
  riittäisi"; "karsi 30 %, turhimmat ja toistot pois, teknisen ja aidon vaikutelman pitää jäädä"; "sumu puoleen parantumisen jälkeen"; "viimeisessä vaiheessa myrsky, kuollessa
  selkeä ja nopea kelaus keskipäivään (enintään ~10 s, iso häivytys alussa ja lopussa, vain kellonaika)"; "pomomusiikki alkaa jo, kun sirpaleet asetetaan kivelle; voittotunnus,
  kun ruumis nousee ja kirkastuu; silloin koko maailma valkoiseksi ja 15 s:ssa takaisin, sen aikana sumu ja harmaus pois, maa vihreäksi ja kukat"). PR #69 yhdistetty; v3.70 = uusi PR.

- **Versio 3.69 – lopputekstien lisäykset** (käyttäjä 10.12.: "varmista, että lopputeksteissä on näitä asioita" + lista 32 tehtävästä: ääni ja musiikki, ohjaus ja tuotanto,
  kamera ja valaisu, visuaaliset tehosteet ja grafiikka, pelituotanto; "ennen credittejä pieni kiitos pelaajalle ja lyhyt virke pelin tarinan keksimisestä ja toteutumisesta
  kappaleena alussa; lopussa copyrightit, vuosiluku ja oikeudet"). Kaikki 32 tehtävää lisätty suomeksi (lyhenne pienellä perässä, esim. SFX, AD, DIT), uusi osasto
  **Kamera ja valaisu**, alkukappale `END_INTRO`, loppuun tekijänoikeudet `END_COPY` (kiitosten alle, pysähtyy ruutuun). PR #68 (v3.67–v3.68) yhdistetty; v3.69 = uusi PR.

- **Versio 3.68 – kaikkien Game DVR -kappaleiden katkot korjattu** (käyttäjä 10.12.: "aika hyvä, tee korjaukset samalla tavalla myös kappaleisiin, joiden raw-alkuperä on
  Game DVR -näytöntallenne … lopuksi kaikki korjatut audiot peliin ja PR"). Game DVR -tallenteita (metatieto `artist=Microsoft Game DVR`) oli 4: paavalikko (v3.67),
  **vartijan_legenda** (pomotaistelu, 5 katkoa 4 kohdassa), **vartijan_voitto** (3 katkoa 2 kohdassa), **lopputekstit** (6 katkoa 3 kohdassa). Muut 17 kappaletta ovat Sunon
  latauksia – niihin ei koskettu. Työkalu parani (näytetaajuus 48 kHz, taso energian mukaan, särinän jatko) → paavalikko ajettiin samalla uudelleen. Alkuperäiset `music/odottaa/`.
  v3.67 + v3.68 = PR #68 (yhdistetty).

- **Versio 3.67 – päävalikon kappaleen katkot korjattu** (käyttäjä 10.12.: "päävalikon uudessa kappaleessa useita pätkimis- ja lagikohtia … nauhoitettu
  näytöntallennuksella, kone rasituksessa … 6–11 s ja myöhemmin lisää"; "hidastempoista musiikkia, viuluja, jousisoittimia, ehkä puhallin"). 7 hiljaista 10/20 ms:n aukkoa
  6 kohdassa (pelin ajassa 9,77 / 9,86 / 90,39 / 110,27–110,33 / 171,15 / 194,83 s) → täytetty kappaleen omalla äänellä, uusi työkalu `tools/korjaa_katkot.py`
  (KORJAUKSET 138). Alkuperäinen talteen `music/odottaa/paavalikko_alkuperainen.mp3`. PR #67 (v3.66) yhdistetty; v3.67 uusi PR.

- **Versio 3.66 – käynnistysmusiikin ajoitus** (käyttäjä 10.12.: "pitkässä introssa vanhempi kappale alkaa juuri ennen kuin Hiidenmaa-logo ilmestyy, kestää menuun asti eikä sammu,
  lyhyen intron jälkeen uusi biisi"; tarkennus: "aloita uusi menumusiikki jo lyhyessä introssa heti ennen logon esiintuloa"): lyhyessä introssa päävalikon kappale alkaa
  0,5 s ennen logoa (varmistus latauksen 50 %:ssa); pitkän intron teema 1 s ennen logoa → valikkoon asti. Mykistys (nappi + Asetukset › Äänet pois) hiljentää nyt KAIKKI äänet
  yhteisellä pääsolmulla `__acOut` (2D-valikkotaustojen silmukat jäivät soimaan, KORJAUKSET 136). Riimusiirtymän ääni palautettu (KORJAUKSET 135).
  Puhelin: pystyasennossa HUD ei enää tuplaannu, ja eläinten terveyspalkit ovat eläimen kohdalla eivätkä loven verran sivussa (KORJAUKSET 137). PR #66 yhdistetty; v3.66 = PR #67.

- **Versio 3.65 – iPhone-musiikki** (käyttäjä 10.12.: "miksi pitkässä introssa kun loading screen päättyy se musa loppuu, sen pitää soida myös menussakin"):
  pitkän intron teema soi valikossa loppuun, sitten päävalikon kappale. Syy hiljaisuuteen: iPhone esti uuden soittimen ilman kosketusta → avattujen soittimien kierrätys (KORJAUKSET 134).
  PR #65 yhdistetty; v3.65 uusi PR.

- **Versio 3.64 – loppujakson lopputestaus ja korjaukset** (käyttäjä 10.12.: "aja testit ja katso, että kaikki toimii … feidit asialliset … peli pysähtyy … ajoitukset oikein";
  "kiinalaisten nimi ei tarvi olla sama kuin kansainvälinen kutsumanimi"). Reaaliaikainen koko loppujakson testi oikeassa pelisilmukassa (28 tarkistusta OK) löysi 2 vikaa:
  voittokappale ei soinut nopeassa kaadossa (KORJAUKSET 132) ja Vartijan sydän saattoi hukkua arkkuun jakson aikana (KORJAUKSET 133). PR #64 (v3.60–v3.63) yhdistettiin; v3.64 uusi PR.

- **Versio 3.63 – lopputekstien sisältö uusiksi** (käyttäjä 10.12.: "monta nimeä yhden tehtävän alle 1–4", "tosi yksityiskohtaisia tehtäviä … ammattisanastoa", "samaan aiheeseen liittyvät
  vierekkäin, sitten iso väli eri ryhmään", "paljon nimiä … Aasian maista vaikka 6 eri maasta, eri kirjoitusjärjestelmiä, suuri osa ruotsalaisia, suomalaisia ja amerikkalaisia").
  21 osastoa, 85 ryhmää, 259 tehtävää, 184 eri nimeä, Elia 20 kertaa. Sama PR.

- **Versio 3.62 – lopputekstien välit** (käyttäjä 10.12.: "isommat välit eri credits henkilöiden väliin jopa 4 riviä jokaisen pienempiin väleihin ja sen mukaan"): roolien väli
  n. 4 riviä (84 px), otsikon ja 1. roolin väli 48 px, osastojen väli 270 px. Kesto ennallaan → rullaus 126 → 202 px/s (1100 × 620). Sama PR.

- **Versio 3.61 – loppujakso, lopputekstit, Kalmanummen parantuminen, uusi päävalikon musiikki** (käyttäjä 10.12.: kaksi uutta kappaletta + "kun voittaa sen viimeisen bossin …
  credits … ei voi skipata … autotallennus … suurimmat kiitokset … Hiidenmaa logo … kuolemattomuus"; tarkennukset: "kuolemattomuus alkaa heti kun boss alkaa kuolla", "credit lista ja toimenpiteet
  alkaa kun voittobiisi päättyy", "harmaalta biomilta 20 sekunnissa fadeaa pois sumu … maa tummanvihreäksi … alttarin ympärille kukkia", lista "pienifonttinen, keskellä, isot välit,
  kokonaan suomeksi, kymmeniä rooleja, kansainvälisiä ja kiinalaisia nimiä (“Elia” 艾力尔 (Àilì'ěr) monessa kohtaa), pieni logo ylhäällä, kuvat sivuilla jäävät rullauksesta jälkeen";
  lisäksi uusi **päävalikon kappale** latauksen jälkeen, teema vain pitkässä introssa 1 s aiemmin, logo 1 s pidempään ja häivytys 1 s pidempi ja pehmeämpi).
  Uusi tiedosto `js/ending.js`. Vanha 15 s voittotunnus talteen `music/odottaa/voittotunnus_vanha.mp3`. Käyttäjä tuo myöhemmin lisää maailman kappaleita (metsät, niityt) – toistoa
  vähennetty jo nyt jäähdytyksellä (`muRecentK`). Sama PR kuin v3.60.

- **Versio 3.60 – mobiiliversio aina vaakaan, mykistysnappi** (käyttäjä 10.12.: "pakottaa aina sen vaakaan … ei edes mahdollisuutta pelata pystyssä … mutta voi kääntyä ympäri,
  jos puhelimen kääntää 180 astetta" + tarkennus "jos puhelin kääntää niin kääntyy automaattisesti niinkuin normaalisti, mutta ei pystyasentoja"; nimitys **Mobiiliversio**, ei puhelinversio).
  Pystyssä koko sivu kierretään 90° (näennäinen vaakanäkymä `window.__rot`, boot.js) → peli näyttää täsmälleen samalta kuin vaakaan käännettynä. 180° kääntö: selain itse
  (kierto vapaana, Androidilla lisäksi natiivi vaakalukitus) tai liikeanturi (iPhonen pystylukitus päällä; iPhone kysyy kerran liikeluvan). Lisäksi **mykistysnappi** Poistu-ruksin
  yläpuolella kaikilla alustoilla (master 0 % ja takaisin) ja mobiilin yläreunan napit 2 px alempana (osuma-alueet testattu). Sama PR kuin v3.58–v3.59.

- **Versio 3.59 – väsytys "kävele taaksepäin ja odota"** (käyttäjä 10.12.: "kohta 3 peli on outo ja epäselvä … tee vaan että kävele taaksepäin ja odota … vain haastavimmissa kaloissa,
  paino ja koko top 15 %"). Korvaa v3.54:n "vapa vastaan kala" -mallin: ei kalaa kohti kävelyä eikä katseen puolta. Tavallinen kala (85 %) tulee kävelemällä taaksepäin ilman vaaraa;
  **haastava kala** (lajinsa parhaat 15 % painon ja koon yhteispisteillä, `fishValue` pct ≥ 0,85) vetää välillä: tauko-merkki = odota, nuolet alas = kävele taaksepäin.
  Lisäksi aloitusjakso iPhonen Safarissa: tekijänoikeusteksti ei mene nimien päälle, Hiidenmaa-logo pienempi, otsikko "Mobiiliversio". Sama PR kuin v3.58.

- **Versio 3.58 – vastaisku ja väsytys kävellen** (käyttäjä 10.12.: "kalastusnappi muuttuu vastaisku … sitten nappi ei tee mitään enää, vain kävellen raahaaminen rantaan"; v3.57 = PR #62 yhdistetty).
  Koho vedessä: vasen / puhelimen nappi "Vastaisku" = terävä nosto, joka kiinnittää kalan. Koukussa nappi ei tee mitään (`FPX.BTN` 0): kala tuodaan rantaan kävelemällä,
  vapa käännetään katseella syöksyä vastaan, kelan jarru antaa siimaa itsestään. Rannalla kala vedetään luokse ja nousee käteen itsestään; vasen ottaa sen.
  Lisäksi pitkän intron aloitusnäyttöohje puhelimen ja selaimen mukaan (iPhone, Android Chrome, Samsung Internet, Firefox).

- **Versio 3.57 – mobiilin käytettävyys** (käyttäjän iPhone-testi kotinäyttöversiolla; v3.53–v3.56 = PR #61 yhdistetty): iso kartta lähes koko ruudulle, kartan tekstit +15 %,
  pelin HUD +5 %, yläreunan napit isommat ja kosketus valitsee lähimmän napin, DEV-pikaonkinappi (U:n vastine) Lisää › DEV-riviin. Vain puhelimella, fysiikka ennallaan.

- **Versiot 3.53–3.55 – realistinen onginta ja uusi väsytys "vapa vastaan kala"** (käyttäjä 9.12., suunnitelma `docs/KALASTUS_SUUNNITELMA.md` › v3.53–v3.55;
  3 vastausta: väsytys uusitaan, malli "vapa vastaan kala", suunnitelma + toteutus). v3.53 = koho ja tärppi. v3.54 = uusi väsytys (kireyskaari, ei kahden viivan peliä),
  selostustekstit pois hotbarin yltä (vain "Täällä ei näytä olevan kaloja…"), kalastuksen chat-ilmoitukset lyhyiksi. v3.55 = väsytyksen animaatiot. v3.56 = kaikki pitkät chat-ilmoitukset lyhyiksi (sääntö: enintään 90 merkkiä, tarkistusrivi v3.56).

- **Versio 3.52 – laaja mobiilitestaus** (puhelinemulaatio 852×393, lovi 59 px + kotipalkki 21 px, iPhone-UA): kaikki osa-alueet käytiin läpi kosketuksella
  (valikot, maailmat ja intro, liikkuminen, poiminta, pikapalkki, reppu, valmistus, rakentaminen, kartta, arkku, uuni, pata, kalastajan pöytä, kalastus, jousi, kilpi, uinti, kuolema,
  tauko/tallennus, pomohuone, nimi-ikkuna). Löydetyt viat korjattu (versioloki v3.52, KORJAUKSET 119–125). Tietokoneen näkymä ennallaan.

- **Versio 3.51** (käyttäjän puhelintestin jälkeen, v3.50 = PR #59 yhdistetty; PR #60): napautuksella kohteeseen kääntyminen pehmeästi, minikartan napautus vain avaa kartan (ei vaihda zoomia),
  iPhonen tärinäyritys poistettu (ei toiminut, käyttäjä ei tarvitse; Androidilla tärinä ennallaan).

- **Versio 3.50 – mobiilin hionta** (uusi PR, odottaa Mergeä; v3.49 = PR #58 yhdistetty). Vain puhelimella, tietokone ja säännöt ennallaan:
  repussa puolitus = valitse pino + pidä pohjassa kohderuutua, joystick vasemmassa 30 %:ssa (palaa kotipaikalle 2 s, läpinäkyvämpi), iPhone-sovitus (asetus Ohjaus › iPhone-sovitus),
  kotinäyttö-/koko näytön tila (`manifest.webmanifest`, `icons/`), aloitusnappi "Napauta pelataksesi" (avaa äänet ja musiikin), osumatärinä (Android + iPhone iOS 18–). Seuraavaksi käyttäjä testaa iPhonella.

- **Versio 3.49 – MOBIILIVERSIO** (PR #58, odottaa Mergeä; uusi tiedosto `js/mobile.js`, ladataan juuri ennen main.js:ää). Puhelin tunnistetaan (kosketus + karkea osoitin + puhelin-UA/iPad/pieni näyttö) tai
  Asetukset › Ohjaus › Mobiiliversio (Automaattinen/Päällä/Pois). **Tietokoneella ei muutu mitään:** kaikki tyylit `html.mob`-luokan alla, kaikki koukut tarkistavat `MOB.on`.
  Vasen joystick, oikealla veto kääntää, kaksi sormea zoomaa, napautus = käytä/lyö, napit omina itse piirrettyinä yksivärisinä symboleina (`MOB_ICO`, ei emojeja),
  yläreunassa tiiviit pyöristetyt neliöt (Reppu, Rakenna vain vasaralla, Lisää, Valikko), pystyasennossa "Käännä puhelin vaakaan". Käyttäjä testasi → v3.50;
  jatkoideat Ideajono › "Mobiili v3.49 jälkeen" (PWA / aloitusnäyttö, sovelluskauppa vain käyttäjän luvalla – maksullinen).

- **Versio 3.48** – pomomusiikki: Kalmanvartijalle käyttäjän uusi kappale **Kalmanvartijan legenda**; entinen Vartijan taistelu soi nyt ulottuvuuspomoilla nimellä **Syvyyksien valtiaat** (vanha Syvyyden taistelu poistettu).

- **SIIRTO UUTEEN SESSIOON (9.12.) – VALMIS:** repo on nyt `EricStudios/hiidenmaa` ja PR-rajapinta toimii. v3.45–v3.47 on yhdistetty mainiin (PR:t #54 ja #55),
  peli Pagesissa = 3.47. **Käyttäjän toive: jokaisesta erästä PR valmiiksi, käyttäjä vain painaa Merge.**
  Testityökalut nyt repossa: `sh tools/bump.sh VANHA UUSI` (versionnosto), `tools/full157.mjs` (laaja testi: palvelin `python3 -m http.server 8977`, `MAPS=0,3 THREE=… node tools/full157.mjs`),
  `tools/tarkistus.mjs`. three.js testeihin: `npm i three@0.128.0` scratchpadiin → `THREE=…/node_modules/three/build/three.min.js`. Palvelin kuolee välillä vuorojen välissä → käynnistä `setsid nohup … &`.
  Seuraavaksi käyttäjä halusi palata **pelin fysiikkoihin**.

- **Versio 3.47** – Hautakummun suulla ei enää kuoppaa; musiikki jatkuu tauon ja pomotaistelun jälkeen siitä mihin jäi (voiton jälkeen 20 s hiljaista); pomomusiikki herätyksen jälkeen, tapahtumat heti; hiljainen kammo vain Routaluolassa; ei AFK-animaatiota vapa kädessä; onki ei palaa kaukaa (heilautus); pitkän intron jälkeen tausta Myrskytuuli/Ahjo/Öinen leiri.

- **Versio 3.46** – biomin oma kappale alkaa nopeammin uuteen biomiin saavuttaessa (hiljaisuus → 15–35 s, tyypillisin ×2 painolla 3 min); taukovalikossa vain taukokappaleet alkavat. v3.45 odottaa mainiin yhdistämistä (käyttäjä tekee PR:n compare-linkistä).

- **Versio 3.45** – musiikki: biomiin sopimaton kappale loppuu 30 s jälkeen luontevassa lopetuskohdassa (työkalun analysoimat notkot, enintään 10 s odotus) ja minitauon jälkeen alkaa sopiva; taukovalikosta nopeampi häivytys; DEV Ä › Musiikki › Soita sopiva musiikki nyt; kappaleen nimi selaimen soittopalkissa; Early Access 1.3.

- **Versio 3.44** – korjattu: musiikki ei kuulunut testilinkissä (CORS, KORJAUKSET 109); varatapa tavallisella äänielementillä. Vain yksi kappale kerrallaan (päällekkäin enintään 0,5 s häivytyksen lopussa). PR yhdistetty mainiin käyttäjän pyynnöstä.

- **Versio 3.43** – musiikki: käyttäjän 18 kappaletta peliin uusilla nimillä ja soittolistoilla (valikko, maailma, ulottuvuudet, pomot, tapahtumat); 2/3 hiljaisuutta, biomin vaihto ei katkaise, tapahtumissa ja portaalissa ristihäivytys; teema HIIDENMAA-tekstistä pitkässä ja lyhyessä introssa. Seuraavaksi käyttäjä palaa pelin fysiikkoihin.

- **Versio 3.42** – korjattu: hahmo katosi, kun kala (tai muu ei-ase) kädessä painoi vasenta (lyönnin kesto NaN). Vasen syö nyt kalan. Koukuilla ja vieheillä ominaisuus "jää pahasti kalaan"; ongen isku = nykäisyliike, vapa korkealla ja kaarella kalan painon mukaan.

- **Versio 3.41** – isku liikauttaa kalaa vain vähän; vapa nousee vain vasen pohjassa (ennen itsestään → kala lennähti heti luokse).

- **Versio 3.40** – pehmeä isku: koho nykäisee ja painuu, siima kiristyy pehmeästi, kala häivyttyy näkyviin rimpuilemaan; vapa nousee, kaukaa kala raahataan.

- **Versio 3.39** – kaikki kalastuksen tekstirivit vain ensimmäisellä kerralla, teksti alas (esinenimen yläpuolelle); ongen vasen = vavan nosto kaarena (ei kelausta).

- **Versio 3.38** – kalastuksen ohjeet (vasen/oikea/E) vain ensimmäisellä kerralla 8 s, tiedot aina; usva vain porteilla ja Hautakummulla.

- **Versio 3.37** – siimat läpinäkyvämpiä (erottuu vain vähän, `TK_LINE_OP` 0,28): pellava harmaa, muut omalla värillään himmeinä; vavan siima 30 %.

- **Versio 3.36** – onki ei enää "kelaa" itsestään (siiman pituus pelaajasta, ei heiluvasta kärjestä); kalan syönnin siivous. Hahmon katoamista kalaa syödessä ei saatu toistettua – ks. versioloki.

- **Versio 3.35** – koukun irrotus reiluksi (ei nopeudu, ±16 % pehmeästi), kiduksiin-ilmoitus, hiiriohje; vesi samenee syvyyden mukaan ja merenpohja tummenee.

- **Versio 3.34** – siimakerä riittää 10 siimaan (kulumismittari kuten kilvellä, `TK_LINE_USES`/`s.lu`/`tkLineTake`); siimat himmeitä ja yöllä tummia, hiidensiima hohtaa hieman (`tkLineLook`).

- **Versio 3.33** – ongen siima kiinteä myös ennen tärppiä (koho raahautuu, ei kelausta/ilmoitusta), katkennut siima vaihdetaan E:llä repusta, koho kalan mukana, M-kartan ulos zoomatun reunuksen siivous. Ks. versioloki ja KALASTUS_SUUNNITELMA › Erä v3.33.

- **Versio 3.32** – reiluus: grafiikka-asetukset ja FPS eivät muuta pelin fysiikkaa. Hyppy, nuolet, tähtäysviiva ja ongen heitto lasketaan tarkasti
  (sama tulos 20–144 FPS). Auditointi: spawnaus, tekoäly ja törmäykset eivät riipu asetuksista. Ks. versioloki v3.32 ja Pysyvä periaate alla.
- **PYSYVÄ PERIAATE (käyttäjä 26.11.):** grafiikka vaikuttaa vain pelaajan omaan näkymään – pelin säännöt, fysiikka, spawnaus ja tekoäly samat kaikilla
  asetuksilla ja FPS:illä (kuin moninpelissä). Uusi liike/painovoima: tarkka integrointi (puolikas painovoima ennen ja jälkeen tai `+½gdt²`), ei `SET.*`-arvoja pelilogiikkaan.

- **Versio 3.31** – Seikkailijan nimi aina näkyvissä Asetukset › Ohjaus -sivun ylimpänä (ennen vain pelin aikana sivun pohjalla), päävalikosta asetettu nimi = oletusnimi kaikille maailmoille.

- **Versio 3.30** – valikon taustojen sade, lumi ja pöly eivät enää kulje säännöllisinä riveinä koko näytössä (satunnaiset paikat `mbgH`/`mbgDrift`),
  hiukkaskerroksen tasainen syntytahti ja tiheys ruudun koon mukaan, seikkailijan nimen pyyhintä (Asetukset › Seikkailija › 🗑 Pyyhi). Ks. versioloki v3.30.

- **Versio 3.29** – kiinteä ongen siima + raahaus, täysi reppu (kala jää koukkuun, karkaa 10–30 s), rimpuilu, pidemmät vavat, lappu ylemmäs, seikkailijan nimi,
  selaimen zoomin esto ja kompensointi, koko näytön valikkotausta, kalastuksen optimointi Low–Medium. Ks. versioloki v3.29.

- **Versio 3.28** – tasonimike ja taso repun oikeaan alakulmaan (ei peity koko näytöllä).

- **Versio 3.27 – KALASTUKSEN UUSI FYSIIKKA** (`js/fishphys.js`, suunnitelma ja kaikki päätökset `docs/KALASTUS_SUUNNITELMA.md` – lue se ennen kalastusmuutoksia):
  ballistinen heitto (35° pisin), virvelin lataus ja vasen käsi + veivaus, maalle lasku, vieheen vajoaminen ja pohja, kohon syvyys 0–2 m + lajien syvyys, kala näkyy vedossa,
  pudotus/karkaus, minipeli, saalislappu, yksilökalat pinoissa, pilaantuminen, naulakot + kultainen laatta, kirjan tekijäsivu ja huhut, pakin koristeet. Korjattu:
  valmistus ilman aineita (virtuaalinen osoitin klikkasi estettyjä nappeja) ja eläinten nykiminen rannassa. Ks. versioloki v3.27.

- **Versio 3.16 – KALASTUSPÄIVITYS VALMIS (v3.14–v3.16, PR #49, käyttäjä yhdistää):** v3.14 kalastusvarusteet (`js/tackle.js`: vapa osista Kalastajan pöydällä, 4 siimaa,
  3 koukkua, kelat → virveli, kohot, 9 viehettä, 8 yhdistelmää, kuluminen, mato E:llä, kalastuspakki, perkaus, 3D-kala), v3.15 kalakirja (`js/fishbook.js`: aukeama, piirretyt kalat,
  arvo 8 luokkaa, toivekalat, saavutukset, kirja kädessä K), v3.16 tasot 999 + 20 nimikettä, DEV-sivut, pikakalastus (U). Ks. versioloki.
- **Versio 3.13 – Early Access 1.2** – 6 maailmaa, maailmakorttien pito/tuplaklikkaus, mono-pelaajaäänet, aito Käynnissä-tila, uusi syöksy + usvakerrokset,
  intro-kevennykset, suolammet korjattu, kalastussimulaatio. **PR #49 sisältää v3.08–v3.13** (käyttäjä yhdistää 20.11. ja testaa).
- **Versio 3.12** – intron oikeat pilvet piirtorajan päällä (matalat esiasetukset).
- **Versio 3.11** – intron piirtorajan sumennus ja pilvimatto matalilla esiasetuksilla.
- **Versio 3.10** – maailma valmiiksi latausruudussa + kevyt intron yläkamera, vanha tapa asetuksena (ks. versioloki). PR #49 sisältää v3.08–v3.10.
- **Versio 3.09** – maailmalistan Pelaat nyt / Viimeksi pelattu -merkinnät.
- **Versio 3.08** – käyttäjän 26 kohdan lista + 4 lisäystä (pihkan täyttyminen, kartan Sulje-teksti, 3 vihjeporrasta, tallennus suljettaessa), ks. versioloki v3.08.
  Early Access 1.2 (v3.13). Haara `claude/hiidenmaa-survival-game-fmxt0m`. **Testilinkit nyt EricStudios-muodossa:**
  `https://raw.githack.com/EricStudios/hiidenmaa/<haara tai SHA>/index.html` (käyttäjänimi vaihtui; vanha erboiyprogamer-source-linkki ei enää päde).
- **Käyttäjän työtapa (pysyvä):** kysy tarkentavat kysymykset alussa, sitten työ loppuun ilman keskeytyksiä; kinkkiset valinnat päätetään käyttäjän puolesta ja kerrotaan lopuksi.
  Kesken tulleet lisäykset: enintään 1–2 kysymystä per lisäys ja jatka heti.
- **SEURAAVAKSI:** uusi saari (Ideajono › C, kysy ensin 10 kysymystä), vene + laituri + pilkkiminen. Uudet äänet `sounds2/`.
- **Valmiit ominaisuudet** – tiivis lista: ks. "✅ VALMIIT OMINAISUUDET" alla (päivitetty v3.08).

- **Versio 3.07** – käyttäjän korjaukset ja ideat v3.06:een (16 kohtaa, ks. versioloki v3.07). PR #48 (v3.06–v3.07).

- **Versio 3.06** – iso päivitys: lista A (16 kohtaa) + onkimispäivitys B toteutettu (ks. versioloki v3.06). Valikossa yhä **Early Access 1.1** (2.0 varattu uuden saaren
  päivitykseen). Haara `claude/hiidenmaa-survival-game-fmxt0m`, PR #47 (v3.05) yhdistetty; v3.06 uudessa PR:ssä. Pages päivittyy vasta Mergen jälkeen.
- **Uudet tiedostot v3.06:** `js/farm.js` (siemenet, taimet, pelto), `js/smelt.js` (sulatusuunin valikko), `js/fish.js` (vedet, onki, katiska, savustin, kalanaulakko,
  upponut arkku, kalastajan kirja). Latausjärjestys: pot.js → farm.js → smelt.js → fish.js.
- **SEURAAVAKSI:** uusi saari (Ideajono › C, kysy ensin 10 kysymystä), vene + laituri + pilkkiminen saarelle. Uudet äänet `sounds2/` (onkiminen poikkeuksena `sounds/extra/onkiminen`).
  Onkimisen paikkamerkit odottavat käyttäjän ääniä: heitto, loiskahdus, nykaisy, tarppays, kelaus, siima_katkeaa, saalis, roska.
- **Aiempi seuraava työ:** puuttuvien äänien lisääminen. Uudet paikkamerkit v3.02: `p/rakentaminen/` pata_aloitus, pata_kiehuu, pata_valmis,
  pata_valmis_kansi, kansi_kiinni, kansi_auki; `extra/raw/pihka/` kaiverrus, kulho_kiinni, kulho_taytto (siirretty kaytto-ryhmästä) ja uusi tippa.
  v3.04 `extra/raw/moka/` kirous ja vihainen. Myöhemmin ehkä onkiminen (käyttäjä).
- **Isot järjestelmät v3.02:** keittopata (`js/pot.js`, taso 10, kansi, pilaantuminen, pataruoat), hiilos kaikkiin tulipaikkoihin (10 min), ruokien nerffi +
  Kylläinen-tila, tasot 30 (maailmakohtainen XP muunnetaan kerran `flags.xpv`), villikaura, rakennusvalikon tietoikkuna (`js/buildinfo.js`), poistu-ruksi
  (pidä 1 s), korkeat ruohotupsut High+/Ultra (`SET.tallGrass`), vinkit pelaajakohtaisia.
- **Pysyvät käyttäjän linjaukset (uudet):** XP ja tasot ovat maailmakohtaisia (ei siirretä maailmasta toiseen). Sienet kypsyvät VAIN keittopadassa.
  Vinkit (TIPS + puukkovinkki) näytetään pelaajalle kerran kaikkien maailmojen yli; toistuvat vain erikseen päälle laitetussa opastuksessa, jota ei ohiteta.
- **Korjattu v3.02:** v2.99:n kaiku kaatoi pelisilmukan ("Failed to execute 'connect' on 'AudioNode'") ja jäädytti kameran – KORJAUKSET 75.
  Asetussiirtojen järjestys v7/v8 – KORJAUKSET 76. v3.03: villikauran solmu-id:t siirsivat kasvaneiden puiden id:t – KORJAUKSET 77.
- Testit: `tools/tarkistus.mjs` KAIKKI OK (v3.06-rivi kattaa kaikki uudet järjestelmät), full157 6/6 karttaa.

## ✅ VALMIIT OMINAISUUDET (päivitetty v3.08 – tarkista ennen uutta työtä, ettei tehdä tuplaan; yksityiskohdat OMINAISUUDET.md)
- **Maailma:** 6 karttaa + seed (paikat ja kasvillisuus seedin mukaan), 13 biomia, päivä/yö, sää (sade, myrsky, sumu, lumi, ukkonen), tuuli, pilvet, vesi ja aallot,
  Kalmanummen usva, riimukivet, rauniot, linnakkeet, hylätyt leirit (teltta, halkopino, kuivausteline), kiviröykkiöt, kyltit, maailman arkut, upponut arkku.
- **Selviytyminen:** nälkä, kylmä, lepo, kodin lämpö (kodin taso), uinti ja hukkuminen, kuolema + hautakasa + kuolinruutu syyn mukaan, tyhjyyteen putoaminen,
  kantokyky 60 → 200 (reppu, saavutukset, tasot), ylikuorma.
- **Keräily ja uusiutuminen:** puut (kaato, tukit, pihkapuut 3 % + aarnipuista 1 % (pihkaa 3×, kertymä 4×) + kaiverrus + kulho; tyhjä pihkapuu täyttyy 10 %:n arvonnalla joka 5. uni → 30 %, kaiverretaan uudelleen), kivet ja malmit, poimittavat (oksa, kivi, piikivi, hiekka, marjat, sieni, villikaura);
  puut ja kivet uusiutuvat nukkuessa 20 %, poimittavat 10 min + 60 m + 20 %; myrsky kaataa puita; kaatuva puu vahingoittaa (aarnipuu 90 %, iso 60 %, pieni 40–50 %).
- **Viljely:** siemenet (5 %, pihkapuu 70 %, putoavat kun puu kaatuu), siemenet mallina vasemmassa kädessä, taimet kuokalla kyykyssä (30 %/uni), istutetut puut kasvavat 5 kokovaihetta
  (60 % joka 5. uni), viljelylaatikko (60 %/uni, 9 + siemen), kohopenkki (4 kylvöä, 70 %/uni), maahan 2 + siemen; kastelu vesikulholla ja mato multaan +5 % kumpikin
  (5 kastelua / 2 matoa = pysyvä +5 %, multatekstuurit).
- **Valmistus ja työpisteet:** työpenkki, ahjo, nuotio/grillinuotio (paisto, hiilos 10 min), keittopata (pataruoat, kansi, pilaantuminen, vesi), sulatusuuni (jono 5,
  polttoaine, lämpömittari, hehku, hiili +20 %), savustin, veden kerääjä, katiska, kalanaulakko, arkut/tynnyrit (kiviversiot), sänky, soihdut (teline, kivinen, seinä).
- **Rakentaminen:** ruudukko + 7 kohdistustilaa (reuna, jatko), seinät, lattiat, katot (olki, kivi), palkit, portaat, tikkaat, ovet (animoitu), lasi-ikkunat, kivirakennus,
  tasovaatimukset, rakennusvalikon tietoikkuna (1 s, I lukitsee, 3D-kuva), korjaus ja purku, kaukaisten rakennusten yhdistäminen.
- **Taistelu:** aseet (nuija, kirveet, keihäs, miekat, hiidenmiekka, puukko), kilpi (torjunta, kestävyys), jousi (lentorata, pääosuma, nuolityypit, tulinuolet),
  haarniskat, olentojen luonteet, vaanivat, jousikalmot, auringossa palavat, eläinten perheet, syöminen/juominen, 4 pomoa (herätys, vaiheet, kuolema), Kalmanvartija.
- **Eteneminen:** tasot 1–30 (palkinnot), XP, tavoitteet (GOALS), saavutukset, tehtävät, opastus + kertavinkit (vain uusille, lukuaika), avainketju ulottuvuuksiin
  (Kalmon sinetti, Jääavain, 3 ulottuvuutta: Routaluola jäälätäköineen, Kalmankammio, Aarnihauta), hiidenkivet 9, kruunusirpaleet.
- **Onkiminen:** nimetyt vedet (järvet, meri, v3.13 suolammet + soiset järvet; kartta kaikilla zoomeilla, löytö; sisävesi ei avaa merta), 3 vapaa (taipuva kärki, koukku), mato, tärppi + väsytys, 18 lajia (omat kuvakkeet) aika/sää, ennätykset, kalaruoat, kalastajan kirja + tavoitteet, muut saaliit.
- **Käyttöliittymä:** HUD (skaala), kartta (zoom, sumu, tuulikompassi), reppu (raahaus, jako), teemoitetut valikot, omat vierityspalkit, ilmoitusasetus, F-tarkastelu
  (11 animaatiota), E-käsiliike, pikapaikat, näppäinasetukset, 5 tallennuspaikkaa + tallennuskoodi, päävalikko (21 taustaa, logoteemat), Poistu-ruksi (tallentaa aina),
  DEV-työkalut (ilmaiset materiaalit), valikkojen kategoriat + haku yleissanoilla, vihjeiden piilotus 3 portaassa (ohjetekstit, näppäinvihjeet, E-kehotteet).
- **Grafiikka:** esiasetukset Low…Ultra + High+, automaattisäätö, varjot (soihtuvarjot), auringonsäteet ja linssiheijastus, ruoho + korkeat tupsut + Ultra-rikkaruohot
  (3 lajia, taipuvat), biomien sekoitus, maaston väritystarkkuus, veri ja haavat (tummat, eivät hohda), savut, Extra-grafiikka (Kevyin/Vaativin),
  vakaat varjot (texel-lukitus), olkahihna selkävarusteille, kuoleman hämärä + varusteet ruumiissa.
- **Äänet:** käyttäjän äänet (olennot, toiminnot, pelaaja, valikot, sää ja tunnelma, musiikki, ilmoitukset), 3D-äänet, kaiku, vedenalainen suodatus, rakeinen tulen
  rätinä (myös käsisoihtu), paneeleissa −30 % + alipäästö, Käynnissä-tilan valikossa −70 %, liemiruoat juomisäänellä; paikkamerkit odottavat (onkiminen ym.).

## Peli lyhyesti

- Pelaaja haaksirikkoutuu Hiidenmaan saarelle. Saarta hallitsee kivinen **Kalmanvartija**.
- Kulku: keräily → kivikirves → työpenkki → suoja ja nuotio → metsästys → piikivihakku ja kupari → sulatusuuni ja ahjo →
  kupari- ja rautavarusteet → Hautakummun hiidenkivet → ulottuvuudet avainketjussa (Routaluola, Kalmankammio, Aarnihauta) →
  pomotaistelu Kalmankehässä.
- 6 karttaa, biomit (v0.82): Rantaniitty, Koivulehto, Korpimetsä, Upposuo, Jäkäläkangas, Aarnimetsä, Kalmanummi, Tunturikangas, Rakka,
  Kivivuori, Routahuiput, Hietaranta, järvi, meri (`BIOMES`, world.js).
- **Kaikki ominaisuudet, säännöt ja fysiikan arvot: `docs/OMINAISUUDET.md`** (päivitä se, kun ominaisuus tai arvo muuttuu).

## Nykytila (päivitetty v2.59)

- **PR #35 (v2.28–v2.49) ja #36 (muistiinpanot) on yhdistetty. PR #37 (v2.50–v2.56, lista 7 kokonaan + sarvien varaääni + Kalmanvartija 10 + puolituksen korjaus + äänet ja ikkunat v2.57–v2.58 + latausnäyttö v2.59) odottaa yhdistämistä.**
  Lista 7: ks. Ideajono › "Lista 7" (kaikki kohdat tehty; uudet äänet paikkamerkkeinä). **Lista 8 tehty v2.60–v2.62 (Ideajono › "Lista 8").** Avoimet: Ideajono › "Avoimet havainnot".
- **Versio 3.05** (v3.05 äänierä: padan, pihkan, mokien ja F-ihmettelyn äänet, pata_vesi, kaiverrus vedoiksi; v3.04 vesikulho kaatuu F-tarkastelussa + tilat Märät kengät/Kylmä/Vihainen; v3.03 Routaluolan tunnelma −15 % ja satunnainen_routaluola _0/_1 −15 %, villikauran id-korjaus; v3.02 keittopata + pataruoat, hiilos, ruokanerffi + Kylläinen, tasot 30, villikaura, rakennusvalikon tietoikkuna, poistu-ruksi (pito 1 s), korkeat ruohotupsut, pelaajakohtaiset vinkit, Early Access 1.1, AudioNode-korjaus; v3.01 nuotio 2 paikkaa / grillinuotio 6 paikkaa + 30 % nopeampi + palaa 3×, varras ja juhla-ateria vain grillillä, Poistu pelistä -nappi, ulottuvuuksien ja Hautakummun olennot uusiutuvat 20 min jonossa; v3.00 korjaus: leirin halkopino katoaa rikottaessa, ei jää haamuksi; v2.99 v2.99 iso päivitys: torjunta vain kilvellä, malmit 5 vrk, oksat/marjat kaukana, arkkujen metallit ~5 %, tuli 2×, hiidenkarhu, vesiraja, kuolema-arkku, kaiku, lokit, ahjo/uuni-äänet, chatin koko, säteiden tarkkuus, DEV-salasana, F-tarkastelun pehmeät siirtymät ja puukon heitot; v2.98 F-tarkastelu (11 animaatiota, AFK-tarkastelu uudella esineellä, ääni `extra/f_ihmettely`), hylätty leiri: isompi kiinteä teltta kyykkyineen, halkopino 20 puuta, kuivausteline, nuotio ei paista, puukon tiedot repussa; v2.97 pihkavalumat 10 % kirkkaammat, ensimmäisestä puukosta ohje; v2.96 pihkakuvio liikkuu puun mukana ja jää tukkiin läiskänä, himmeämmät urat, kulho täyttyy puun pihkamäärän mukaan, DEV-valikon elävät arvot; v2.95 pihka puun koon mukaan 10–50, kaadosta vain suurimmista, välkkyvät mallipinnat korjattu; v2.94 polttoaineet 1,5× pidempään, sulatusuuni 2 puuta / sulatus; v2.93 DEV: maailman nopeus ja pelin ajan nopeus 0,5–30×; v2.92 puuta +10 %, pihkaa kaadosta −20 %, oksia ja irtokiviä −20 %; v2.91 puukko ja pihkankeräys, kulho/vesikulho, naru, puukkohiidet, polttoaineet uusiksi; v2.90 sade ja lumi eivät näy talon sisällä; v2.89 latausnäytön ääni −20 %; v2.88 oven äänet ja kahvat, kodin lämpö puuttuvalla seinällä, maanmuokkauksen pisteviiva pois, kamera ei mene seinään, raajojen törmäys; v2.87 äänierä: oven äänet (narina keskeltä, avaus ja kiinni iskusta), ranta-aallot pitkällä saumalla, uusi alastulo; v2.86 äänierä: sirkat, linnunlaulu, humina, salama, valikkotaustat, oven ja rannan paikkamerkit, viimeisen pomon musiikki; v2.85 kilven pito kuluttaa kestävyyttä; v2.84 tulen ääni valonlähteille, sammuneen sulatusuunin suu musta, pelottavat 2 valvotun yön jälkeen; v2.83 kodin lämmön tarkistukset luotettaviksi, Lämmin koti lämmittää, valikossa pelin äänet häipyvät, kivimuuri ja kivinen soihtupylväs; v2.82 rakennusvinkki G, vinkit kerran pelaajalle, seinäsoihdun G-kohdistus; v2.81 sääänet −60 %; v2.80 sydämen syke tasaiseksi, kolme lihatyyppiä ja paistoruoat, jousen ensimmäinen painallus, opastuksen C; v2.79 susien ulvonnan kantama kuten muilla eläimillä, ensimmäinen uni vihjaa Kalmanummen ja Hautakummun, sää ja tunnelma −20 %; v2.78 verilammikko maaston mukaan, ruumis hiipuu heti herätessä, kuokan oikea palauttaa kasvillisuuden; v2.77 kuolinruudun vinkki vain tarvittaessa; v2.76 hengästys yhtenä jatkuvana silmukkana, ei ala alusta; v2.75 liukusäätimen napsu hiljemmaksi ja portaittaisessa vain arvon vaihtuessa; v2.74 opastuksen kokeilut 1–8 ja N, parempi aloitusteksti, isompi paljastus aloituspaikalla; v2.73 kuolema uusiksi + tyhjyys + tuli/sade + äänimerkki + extrojen pallot + äänitasot; v2.72 nopeiden äänten alku 20 → 3 ms, uusi hengästys silmukaksi; v2.71 interaktiivinen opastus + kertavinkit; v2.70 tasopalkinnot, reseptit aiemmin, tavoitetekstit, näppäinsivu; v2.69 maailman seed: paikat ja kasvillisuus seedin mukaan, poiminnat ilman ilmoitusääntä; v2.68 biomien sekoitus esiasetuksiin + Grafiikka-sivulle, 8× väritys säilyy, suorituskykypallot; v2.67 äänierä: silmukat ja häivytykset, hengästys + ylikuorma, luonto- ja biomiäänet, vedenalainen vaimennus, salama, putoamis- ja vesiäänet, ilmoitusäänen sääntö, nappien säädin; v2.66 musiikki music/-kansioon + uusi soitin, valikkoefektit; v2.65 tarkka maanmuokkaus + biomien sekoitus, v2.64 silmäpainike grafiikkasivuille, v2.60 ovi + äänirajat, v2.61 sää- ja tunnelmaäänet, v2.62 kaksi lukkoa + Avaimen kätkijä + 9 hiidenkiveä, v2.63 nummi, väritys, kivet, arkut, muuri, HUD), haara `claude/hiidenmaa-survival-game-fmxt0m` (jatkettu mainista). **PR #25** (v1.38–v1.83), **#27** (v1.84–v1.95) ja **#28** (v1.96–v2.10) on **yhdistetty**. **#29** (v2.11–v2.15) on **yhdistetty**. **#30** (v2.16: kivivartija, ääniprojektien kansiot, toimintoäänet B1) on **yhdistetty**. v2.17 (pomojen toimintokansio, ryntäysäänet, vesi sammuttaa, sade sammuttaa nuotion) ja v2.18 (vesiuudistus: uinti, hukkuminen, vesivarjostin, vedenalaiset efektit, K pois) PR #31:ssä; v2.19 korjaa valikon 3D-piirron (KORJAUKSET 47); v2.20 Extra-grafiikka, low poly -vesi, rantaroiskeet, ylämäen hidastus, kohteet rinteen mukaan. **PR #31 (v2.17–v2.20) on yhdistetty.** **PR #32 (v2.21) on yhdistetty.** **PR #33 (v2.22) on yhdistetty.** v2.23 (toimintoäänierä 2, kivivartijan äänet, toimintosilmukat, tarkistustyökalun korjaus) ja v2.24 (äänitasot, juominen, pää alas, pelaajan toimintoäänet) ja v2.25 (sudet hiljemmaksi, Aarnipuun törmäys, karhun syöksy, pelaajan äänet osat 1–3) ja v2.26 (pensasäänet, askeleet −20 %, terveyspalkkien näkyvyys) ja v2.27 (Aarnimetsän askel, oksat) – **PR #34 (v2.23–v2.27) on yhdistetty.** v2.28 (pelaajan äänierä osa 2: 22 ääntä, puun tömähdys, reppu kiinni, arkun sulkeminen) ja v2.29 (narinan ajoitus, siirto- ja puolitusäänet, Shift-siirtoslider) ja v2.30 (sliderin korjaukset, poimintaääni) ja v2.31 (poimintaäänen sävy) ja v2.32 (valitse + oikea klikkaus puolittaa myös hiiren lukituksessa) ja v2.33 (valinta säilyy pienessä liikkeessä, avointen biomien vaaleammat varjot) ja v2.34 (metsien varjot 20 % vaaleammat, vuorokauden vaihtelu ±15 %) ja v2.35 (näytön auringonsäteet, linssiheijastus) ja v2.36 (säteiden ajoitus, päiväkohtaisuus, peitto) ja v2.37 (säteet takaisin koko päiväksi) ja v2.38 (pyöreä auringon hehku, pilvien syvyys, kovat/pehmeät säteet) ja v2.39 (pienempi auringon hehku) ja v2.40 (elävät säteet, peitto suunnittain) ja v2.41 (suorituskykyoptimoinnit: puiden LOD, varjomallit, rakennusten yhdistäminen) ja v2.42 (low poly -sävytys säilyy varjojen vaalennuksessa) ja v2.43 (hautakummun kieleke, savujen optimointi, liekit pystyyn) ja v2.44 (satunnainen pilvimatto) ja v2.45 (terävät soihtuvarjot Extra-grafiikkaan) ja v2.46 (repun vilkkuminen/puolitus, pilvet, hukkumisen tarkistus) ja v2.47 (pilvipäivät, pilvimatto 50 %, heijastuksen päivävaihtelu, pilvet ylemmäs) PR #35:ssä. Käyttäjä tekee seuraavaksi ehkä ketulle omat äänet. Aiemmin #27: äänierä A (v1.84–v1.86: äänet, Aarnihirviön äänet pääääneksi, kaiku ulottuvuuksiin). **JATKA TÄSTÄ (äänet):** käyttäjä lisää olentojen ääniä erissä → noudata "Äänierän rutiini"; v2.11 HUOM: `aarnihirvio_chase_2` ja `karhu_hurt_1` ovat sama tiedosto; isot vahvistukset (raaka hiljainen): `kalmo_chase_1` +24, `susi_hurt_2` +23,7 (raaka 7,5 s ulvonta osumapaikassa → 0,18 s, väärä paikka?), `metso_hurt_1/2`, `hiisi_death_1` (+12…14 dB). Puuttuvat ketjun alut (🎯): `hiidenkarhu_chase`, `hiidenhirvi_chase`. Aiempi:
  `main` = v1.37. Kaikki käyttäjän pyynnöt tehty: päivityslistat 4 (v1.39–v1.44), 5 (v1.49–v1.52) ja 6 (v1.53–v1.57) sekä valikon ja
  logon uudistukset (v1.45–v1.48). Seuraava työ: uusi lista käyttäjältä.
- **Koko pelin tarkistus v1.57** (6 karttaa, päivä/yö, kaikki 22 vihollistyyppiä, 3 ulottuvuutta + pomot, Hautakumpu, tallennus/lataus,
  8 grafiikkatasoa): 0 virhettä, 0 NaN; `tools/tarkistus.mjs` KAIKKI OK.
- **Avoimet huomiot (eivät bugeja):** (1) ensimmäinen yö on kova – paikallaan seisova pelaaja kuolee aloituspaikalla ~30 s:ssa;
  (2) Ultra jopa ~830 piirtokutsua (heikoille koneille suorituskykytesti valitsee kevyemmän). Aiempi huomio "isojen taisteluiden jälkeen
  +100 objektia" selvitetty: se oli pudonnutta saalista, joka katoaa 5 min:ssa (ks. katoamisajat OMINAISUUDET.md) – ei vuoto.
- **Katoamisajat:** osumaläiskät ja pisaraläiskät 10 s, vihollisen lammikko ja ruumis 9,4 s (tavallinen ja tuhka), pelaajan lammikko
  60 s, valumanoro 40 s, läiskiä enintään 140, ilmassa oleva pisara 3 s, juuttunut nuoli 6 s, maassa oleva esine 5 min (vilkkuu
  viimeiset 15 s; arvoesineet siirtyvät arkkuun), pelaajan ruumis/tuhkakasa uudelleensyntymässä.
- Testauksen huomiot: headless-testissä CSS-animaatiot eivät etene raskaan 3D:n aikana (tarkista ulkoasu animaatiot pois tai ilman
  pelin skriptejä), ulottuvuuden rakennus kestää testikoneella sekunteja (`waitForFunction`), suorituskykytesti ja aloitusjakso
  ohitetaan automaatiossa (`navigator.webdriver`; `?perf=1` ja `?splash=1` pakottavat; testinäkymän kuva: `preserveDrawingBuffer` + toDataURL, ruutukaappaus on liian hidas). Uusi maailma alkaa tilassa `intro`. Jousen
  narua mitatessa katso pätkien päätepisteet (KORJAUKSET 30). Testipalvelin: käynnistä taustakomentona pitkällä aikarajalla.

### Osumaäänien tarkistus (v2.49, main – ei koodimuutoksia)
Testattu ajossa: jokainen hyökkäävä olento (hostile + neutral) lyö pelaajaa, `tgHit`-kutsu kirjataan ja kategorian ääni haetaan
`tgRes('osumat','osuma_'+kat)`:lla. Yöolennot ja kalmot palavat päivällä (`sunBurnAI`) → testaa lähitaistelu yöllä (`dayT=.9`).

| Olennot | Kategoria (`TG_HIT`) | Ääni |
| --- | --- | --- |
| hiisi, kalmo, ylimys, Kalmaherra | isku | ✓ |
| susi, routasusi, kalmasusi, ahma, emakko | purema | ✓ |
| ilves, karhu, hiidenkarhu, suonäkki | raapaisu | ✓ |
| kivivartija, Kalmanvartija, Jäätär, Aarnihirviö | murskaus | ✓ (Jäätären kivi myös) |
| **karju, hirvi, hiidenhirvi** (peura/poro eivät hyökkää) | **sarvet** | v2.54: soi **isku** (varakategoria `TG_HIT_ALT`), kunnes `osuma_sarvet_1/_2` lisätään |

- **Ilman osumaääntä myös:** pomojen alueiskut, jotka kutsuvat `hurtPlayer`:ia suoraan (ei `mobHurtP` → ei `tgHit`): Kalmanvartijan
  maaisku `slam` (ai.js `vartija`-AI), ulottuvuuspomojen `slam` ja `nova` (dungeons.js `realmBossAI`) – niissä vain hiljainen `sfx('slam')`.
  Tulilinja (dungeons.js) ja palaminen ovat tulivahinkoa (ei osumaääntä tarkoituksella?). Huitaisu/ryntäys menevät `mobHurtP`:n kautta ✓.
- Osumaääni soi vain, jos `P.hp` laski (`mobHurtP`) → DEV-kuolemattomuus vaimentaa sen (ei vika).
- **Käyttäjän päätös v2.54:** sarvet → varakategoria `isku` (`tgHitCat`), oma ääni myöhemmin; pomojen alueiskut (slam, nova) ja
  Kalmaherran tulilinja jäävät **tarkoituksella ilman osumaääntä**.

### Koodausmuistiinpanot (opittua v2.41–v2.49 – lue ennen vastaavia muutoksia)
- **Maahan sijoittaminen:** `terrainH` on 2 m ruudukon kolmiointerpolaatio – yksi näytepiste rakenteen alla voi poiketa metrin
  (kummut, rinteet). Käytä `stoneCol`/`gmin` (landmarks.js) tai mittaa nurkat (KORJAUKSET 58).
- **"Ikkuna" syvyyteen (stencil):** näkymätön taso (colorWrite pois, stencil Replace, syvyystesti päällä) + sisältö stencil Equal ilman
  syvyystestiä, `transparent:true` ja `renderOrder` ≥ 40 (piirtyy kaiken läpinäkymättömän jälkeen). Toimii vain kuperalle sisätilalle
  (Hautakummun `barrowCave`). Renderöijän stencil on oletuksena päällä (r128), muuta stencil-käyttöä pelissä ei ole.
- **Staattisten yhdistäminen:** läpinäkyvät materiaalit eivät yhdisty; yhdistetyt verkot ovat `statics`:ssa `userData.merged` – testit,
  jotka käyvät `statics.children` läpi, ohittakoot ne. Ryhmälle `userData.noMerge`.
- **Ultra-tunnistus:** `presetIdx()===7` (tai Custom + `renderDist`≥520, malli `bloodUltra`). `presetIdx` vertaa kaikkia asetuksia → älä
  kutsu joka ruutu; laske `applyGfx`:ssa (kuten `deckSoftSet`).
- **Sumu Ultralla:** `RDK` (piirtoetäisyys) venyttää sumua → prosenttikertoimet eivät näy. Käytä kiinteitä tavoite-etäisyyksiä (`MOOR_FAR`).
- **Kankaan CSS-suodin** (`moorSatSet`): aseta vain arvon muuttuessa ja nollaa luolastossa (paluu `updateEnvironment`:sta ennen).
- **Vanha pilvimatto** (ei-Ultra): tekstuuri on RepeatWrapping ja reunan häivytys on tekstuurissa → `offset`-ajelehtiminen siirtää rajan
  taivaalle. Ultra-matossa häivytys varjostimessa (`deckSoftMat`). Sama tekniikka sopii muihinkin tasoihin.
- **Päiväkohtainen satunnaisuus:** `mulberry32(Math.imul(n+C,K)^X); r();` (`raysDay`, `flareDay`, `deckDay`, `cloudDay`, `moorDay`) –
  testeissä nollaa välimuisti (`deckDayN=-1`, `moorDayN=-1`) ja palauta `dayN`.
- **Testiajot:** `full157` kestää ~15 min → aja taustalla ja odota `pgrep`-silmukalla. Uudessa säiliössä testipalvelin (`python3 -m
  http.server 8977` repon juuresta) ei ole käynnissä → ERR_CONNECTION_REFUSED. Headless (swiftshader) piirtää muutaman fps:n:
  kuvakaappauksissa pidä tila (`dayT`, kamera) setIntervalilla ja odota 1,5 s. `tarkistus.mjs`:n rivit v1.90 ja v2.08 käyttävät
  satunnaissijoittelua ja voivat harvoin epäonnistua – aja uudelleen ennen kuin epäilet koodia.
- **KORJAUKSET 49 toistuu** (`//` rivin keskellä, viimeksi v2.47 ja v2.49) – tarkistusrivi v2.23 huomaa sen; kirjoita `/* */`.
- **PR-kuvaus:** päivitettäessä kuvaus korvautuu kokonaan → pidä mukana koko PR:n versioväli, ei vain uusin versio.

### Koodausmuistiinpanot (opittua v2.50–v2.53: äänet, musiikki, valikot)
- **Uusi ääniprojekti:** lisää osa työkaluun (`P_PARTS` pelaaja `p/`, `M_PARTS` valikot `m/`, `X_PARTS` muut: musiikki `mu/`, ilmoitukset `i/`)
  → `python3 tools/process_sounds.py --init` tekee kansiot, numerottomat paikkamerkit ja listat. Ryhmä-id:t ovat yhteisessä `P_EV`:ssä
  → ei samaa ryhmän nimeä kahteen projektiin. Tiedostokohtainen profiili `F_PROF` (käsitelty nimi, esim. `puu_tomahdys_2`).
  Huom: `import process_sounds` (testi) kirjoittaa `tools/__pycache__`:n → `git checkout tools/__pycache__` ennen committia.
- **Äänen soitto:** pelaaja `plSnd` (3D, `o.v_ix` = sallitut versiot), valikot/ilmoitukset `mSnd(ryhmä, ääni, {pre, cat, v, loop})`
  palauttaa kahvan → `mStop(kahva, s)`. Ennen pelin skriptejä vain boot.js `__bootSnd`/`__mus` (samassa `window.__AC`:ssa).
  Voimakkuus aina `volK(kategoria)` (audio.js) / `bsVolK` (boot.js) – älä lue `SET.xxxVol`:ia suoraan.
- **Autoplay:** AudioContext on lukossa ennen käyttäjän elettä. Testaa lukko: Playwright `--autoplay-policy=document-user-activation-required`
  + `Object.defineProperty(navigator,'webdriver',{get:()=>false})` (muuten automaatio ohittaa aloitusjakson ja merkin). Ilman lukkoa
  `--autoplay-policy=no-user-gesture-required`. Uusi ääni, joka voi soida ennen ensimmäistä elettä → odota (`muTry`-malli).
- **Valikkojen tapahtumat:** virtuaalinen osoitin (VC) lähettää MouseEventejä → kuuntele `mouseover`/`click`/`mousedown`, ei pointer-*.
  Asetussivu piirtyy uudelleen klikkauksesta → hover-ääni estetty 350 ms (`MSND.clickT`).
- **Intro:** `update()` ei aja maailman introa – `introCam(dt)` kutsutaan piirtosilmukassa (testissä suoraan). `endIntro(true)` = luonnollinen loppu.
- **Testiajoitus:** latausnäyttö peittää valikon ensimmäiset sekunnit → odota `!document.getElementById('loadScr')` ennen hiiritestiä.
- **Asetusten uusi asteikko:** vanha tallenne muunnetaan kertaalleen lippujen avulla (`_v`, `_sv`); muunnos käyttää tallennettua `sv`:tä
  (oletusarvoja ei saa muuntaa).

## PR #25 – yhteenveto (v1.38–v1.83, valmis yhdistettäväksi)

#### Korjaukset ja perusta
- **v1.38** – "Script error" vuorilla porttien lähellä korjattu (ruohon piirto).
- **v1.58** – Välimuistin vanhat tiedostot tunnistetaan, ja peli neuvoo käyttämään commit-linkkiä.

#### Päivityslista 4 (v1.39–v1.44)
- **v1.39** – Kyykky ja hiipiminen, ylämäen hidastus, selkäesineet, esineet maassa 3D:nä, pomot ja vartijat, kilpi, vihollisten terveyden vaihtelu, veren fysiikka, portaat.
- **v1.40** – P = päävalikko (Esc ei enää sotke peliä), opasteet, reppunapsautukset, omat säätimet, arkku avautuu katseella.
- **v1.41** – Lumi ja sade, seinäsoihtu, soihdun sytytys, uudet arkut.
- **v1.42** – Ulottuvuuksien saalis, Kalmaherran tulilinjat, jousikalmot.
- **v1.43** – Latausnäyttö (riimukivi), suorituskykytesti, uuden maailman alkulento, Tauko/Käynnissä-tila, aluebannerit.
- **v1.44** – Optimoinnit asetuksiin (maaston LOD, kohteiden yhdistäminen, varjojen harvennus).

#### Valikko (v1.45–v1.48)
- Latausnäytön leimahdus, päävalikon uudistus, esiasetussäätimen teemat, 7 satunnaista logoteemaa.

#### Päivityslista 5 (v1.49–v1.52)
- **v1.49** – Tallennettu-ilmoitus, jousen tähtäin, kyykkyammunta ja tiputusristikko.
- **v1.50** – Yöolennot palavat auringossa.
- **v1.51** – 10 uutta valikkotaustaa, myrskyn sade, eeppinen portaali.
- **v1.52** – Uusi maailma latausnäytön takana, pilvet aukeavat.

#### Päivityslista 6 (v1.53–v1.57)
- **v1.53** – Kävelyn keinunta pois, piikivikirves.
- **v1.54** – Kääntymisen ja osoittimen herkkyys, nopeampi virtuaaliosoitin.
- **v1.55** – Ensikäynnin aloitusjakso (EricStudios & KSPK-tech → HIIDENMAA → varoitus).
- **v1.56** – Ultra-veri, lätäköt rinteen mukaan ja valuvina, jousi ja nuolet selässä.
- **v1.57** – Jousen naru oikein päin, ote kahvasta, osumamerkki, Q-pudotus pikapaikasta, kirveen iskun pyörähdys pois.

#### Aloitusjakso ja käynnistys (v1.59–v1.73)
- **v1.59** – Studionimet allekkain, Esc-varoitus, näkyvä FPS-testi ja selvä tulos.
- **v1.60** – Käynnistys uusiksi: jakso ja testi ennen latausta, joten animaatiot eivät pätki. Latausnäytössä riimut täyttyvät ja vaalea leimahdus tulee vasta latauksen jälkeen. Uusi `js/boot.js`.
- **v1.61** – Myrskytaustan sade tuulen suuntaan, FPS-tuloksen suositusteksti.
- **v1.62** – Intro vain ensimmäisellä käynnillä (ei maailman luonnissa), uusi kolmikerroksinen pilviverho heikoille koneille.
- **v1.63–v1.64** – HIIDENMAA-otsikko pelkällä häivytyksellä, palaavalle kävijälle lyhyt otsikko, lyhyemmät ajat, Windows-yhteensopivuusrivi ja -ikoni.
- **v1.65** – FPS-testi 7 s ja realistisempi.
- **v1.66** – Logo nousee mustasta savusta ja vajoaa mustaan, ohitusteksti vain palaavalle.
- **v1.67, v1.69** – Uusi riimusiirtymä: kehä piirtyy, riimut tavaavat HIIDENMAA, sininen ᚺ ja kaartuva riimurivi.
- **v1.69** – FPS-testi kuormaportain kaikille 8 tasolle (Ultra, kun indeksi ≥ 140); tasaantumisnopeus ja tasaisuus vaikuttavat tulokseen.
- **v1.71** – Ensikäynnin jaksoa ja testiä ei voi ohittaa, merkintä tallentuu vasta lopussa.
- **v1.72–v1.73** – Testin aikana yläilmoitus: testi auttaa heikompia koneita, grafiikkaa voi nostaa itse.

#### Pelaaja ja animaatiot
- **v1.65–v1.66** – Jousen kantoasento: kaari alas, jänne suorana ylhäällä, seuraa käsivartta.
- **v1.68** – Hengitys paikallaan, AFK-animaatio 3 s jälkeen, pieni kävelykeinunta.
- **v1.69** – AFK-eleet ilman tärinää (heilunta, pään rapsutus, kädet levälleen) ja sulava paluu.
- **v1.74** – Leveämmät hartiat ja hieman V-muotoinen vartalo, kaulan alla välkkynyt laikku korjattu.

#### Taistelu ja pelattavuus
- **v1.70** – Kaatuvan puun vihjeet: lyhyt ilmoitus osumasta ja vihje kuolinruudussa.
- **v1.77** – Pääosumat jousella: tarkka pään osuma, +10 % vahinkoa, punainen merkki ja "Pääosuma!". Nuoliteksti hotbarin yläpuolella. Pikapaikan nimi harvinaisuusvärillä.
- **v1.78** – Herätessä läheiset viholliset katoavat savuna.
- **v1.81** – Kolme kuolemaa samalle pomolle: pomo ei enää palauta terveyttään (laskuri kuolinruudussa).

#### Käyttöliittymä ja ohjaus
- **v1.65–v1.66** – Valmistushaku kuten DEV-haussa, napsautus valitsee vanhan tekstin.
- **v1.74–v1.75** – Täysi näppäinlista; kaikki näppäimet testattu; "Näytä kaikki toiminnot" -ikkuna tilanteittain (oletusnäppäimet + "nyt: X").
- **v1.76** – Shift pohjassa näyttää esinetiedot liikkuessa, nopeampi osoitin, valikko ei kuormita pelissä (asetus: älä pysäytä animaatioita).
- **v1.82** – DEV-työkalut oletuksena pois (kytkin Asetukset › Ohjaus ja ääni -sivun alareunassa) ja DEV-viitteet piilossa. "Early Access 1.0" -merkintä päävalikossa.

#### Grafiikka
- **v1.76** – Tulinuolen valo High+:lla ja Ultralla. Erittäin tarkat varjot omana valintana: Terävä 8192 / pehmeät reunat / laaja alue (punainen = raskain, "!" kun päällä).
- **v1.79** – High–Ultra kytkevät kaikki automaattisäädön alavalinnat pois (myös varjojen laadun).
- **v1.80** – Erittäin tarkat varjot ohittavat tavalliset varjoasetukset (harmaana): 8192 px, päivitys joka ruudussa, 90 / 110 / 160 m.
- **v1.83** – Veren fysiikka päällä Mediumista ylöspäin.

#### Testaus
- `tools/tarkistus.mjs`: KAIKKI OK jokaisen version jälkeen (oma tarkistusrivi jokaiselle uudelle ominaisuudelle).
- Koko pelin tarkistus kaikilla 6 kartalla (päivä ja yö, 22 vihollistyyppiä, 3 ulottuvuutta pomoineen, Hautakumpu, tallennus ja lataus, 8 grafiikkatasoa), myös DEV pois päältä: 0 virhettä.

## Äänisuunnitelma (pysyvä päätös, v1.84)

**Työnjako (käyttäjän idea):**
- Claude tekee jokaiselle tarvittavalle äänelle **paikkamerkin** (hiljainen, kelvollinen mp3 alle 3 kt) oikealla nimellä kansioon
  `sounds/olennot_aanet/raw/` (toiminnot: `sounds/olennot_toiminnot/raw/<ryhmä>/`) (`python3 tools/process_sounds.py --init`; olemassa olevia ei koskaan ylikirjoiteta).
- Käyttäjä etsii äänet netistä (Kenney, Pixabay, Freesound CC0, OpenGameArt), **kuuntelee ne koneellaan** ja korvaa paikkamerkin
  **täsmälleen samalla nimellä** GitHub Desktopilla (commit + push).
- Claude ajaa käsittelytyökalun `python3 tools/process_sounds.py`: tunnistaa oikeat äänet (yli 3 kt, muoto tiedoston sisällöstä eikä
  päätteestä) → ffmpeg → projektin `valmiit/`-kansioon (mono, 96 kbps; käsittely ks. "Käsittely ja toisto (v1.86)" alla). Kirjoittaa
  `sounds/manifest.json` (nimi → sisältötiiviste, kesto, tiedostopolku `f`) ja päivittää projektien äänilistat. Raakatiedostoja ei poisteta.
- **Kansiorakenne (v2.16, käyttäjän päätös):** jokainen ääniprojekti omassa kansiossaan `sounds/<projekti>/`, jossa `raw/` (käyttäjän raa'at),
  `valmiit/` (työkalun käsittelemät, peli lataa) ja oma äänilista. Nyt: `sounds/olennot_aanet/` (ääntely, kipu, kuolema, suuttuminen, jahti, kaiku;
  `AANILISTA.md`) ja `sounds/olennot_toiminnot/` (toiminto- ja ääniefektit ryhmäkansioittain; `AANILISTA_TOIMINNOT.md`). `sounds/manifest.json`
  on yhteinen (v 3): ääntelyn avain `<id>_<laji>_<n>`, toimintojen `t/<ryhmä>/<ääni>_<n>`; peli hakee tiedoston polusta `sounds/` + `f`.
  **v2.25 pelaajan äänet kolmessa osassa:** `sounds/pelaaja_1_liike/` (askeleet, vesi), `sounds/pelaaja_2_toiminnot/` (lyönnit, osumat, jousi,
  rakentaminen, käyttö, valikot) ja `sounds/pelaaja_3_aanet/` (kipu, keho); avaimet `p/<ryhmä>/<ääni>_<n>` (ryhmät yksilölliset), työkalun `P_PARTS`.
  **v2.98/v3.02 osa 4 `sounds/extra/`:** ryhmät `f_ihmettely` (F-tarkastelu) ja `pihka` (pihkankeräys: kaiverrus, kulho_kiinni, kulho_taytto – siirretty v3.02
  kaytto-ryhmästä – ja tippa) sekä v3.04 `moka` (kirous, vihainen); keittopadan äänet ovat `pelaaja_2_toiminnot/rakentaminen`-ryhmässä (v3.05 + `pata_vesi`).
  **v3.05 `SEG_FIX`** (työkalu): käsin mitatut pätkät (alku s, pituus s) pitkälle nauhoitukselle, jossa iskutunnistus osuu hiljaisiin kohtiin (kaiverrus).
  **Pelaajan osissa yksi paikkamerkki per ääni ilman numeroa** (`mahakipu.mp3`), lisäversiot `mahakipu_1`, `_2` … (käyttäjän päätös v2.25; numeroton
  = manifestissa `_0`). Äänilistat taulukkoina: `AANILISTA_OSA<n>.csv` jokaisessa osassa (GitHub näyttää taulukkona) + yhteinen
  `sounds/AANILISTA_PELAAJA.xlsx` (välilehdet Osa 1–3, värit, lukittu otsikko; kirjoitetaan ilman lisäkirjastoja `write_xlsx`). Ei enää md-listaa pelaajalle.
  Musiikki (**v2.66: oma pääkansio `music/`**, ei `sounds/`; avaimet `mu/…`, lista `music/MUSIIKKILISTA.csv`) ja sää ja tunnelma (v2.61, `sounds/saa_ja_tunnelma/`, avaimet `a/…`) samalla mallilla.
  Jos raaka palautetaan paikkamerkiksi, käsitelty ääni poistuu.
- **Peli lukee vain käsitellyt äänet** `sounds/`-kansiosta (manifestin kautta, tiiviste osoitteessa → välimuisti ei näytä vanhaa ääntä).
  Ilman palvelinta (tuplaklikkaus, file://) tiedostoäänet eivät lataudu → peli käyttää tehtyjä ääniä / hiljaisuutta.

**Säännöt:**
- Jokaisella olennolla voi olla omat äänet. **Varaäänet ovat vain väliaikaisia** (ketju `VARAANI`, audio.js, sävelkorkeutta muutetaan).
  Äänilistan merkinnät (`sounds/olennot_aanet/AANILISTA.md`, selite taulukon alussa): 💎 pääääni (muut lainaavat, ei lainaa itse), ⭐ väliääni
  (lainaa itse ja muut lainaavat siltä), ei merkkiä = vain lainaa. Merkin perässä käyttäjien määrä, esim. 💎 (3), ja sarake
  "lainaavat: …" (myös ketjun kautta, "via X").
- Raakaäänet: lyhyet saa olla wav, pitkät (musiikki, loopit) mp3, alle 25 Mt / tiedosto. **Vaihda ääni vasta kuuntelun jälkeen** –
  git-historia muistaa vanhat versiot (repo kasvaa). Arvio: noin 300 ääntä on ok (repo alle 1 Gt).
- Nimet: `<id>_<laji>_<n>` (lajit nyt myös `echo`, vain ulottuvuuspomot, 1–2 versiota), id = MOBDEF-avain (olennot), n = paikkamerkit 1–3, **v2.11: lisäversiot _4, _5 … rajattomasti** (peli arpoo kaikista manifestin versioista, hakemisto `creIndex`; yksi riittää; **kuolemaäänelle 1 paikka ulottuvuuksien hirviöillä (rboss) ja 2 muilla**). Lajit: idle, hurt, death,
  aggro = suuttumisääni (ai neutral/hostile/boss/rboss; vihamielisillä ja pomoilla vain kerran), chase = toistuva jahtiääni (hostile/boss/rboss).
- Jokainen äänierä (A–E, ks. ideajono) tehdään samalla paikkamerkkitavalla ja saa oman osion AANILISTA.md:hen.

**Käsittely ja toisto (v1.86, käyttäjän päätökset):**
- **Aarnihirviö = pääääni 💎.** Se on isoin varaääni: Jäätär, Kalmaherra ja v1.95 alkaen Kalmanvartija lainaavat siltä (`jaajattari` ×1,20, `kalmaherra` ×0,85, `vartija` ×0,70). **Kivivartija (tavallinen vihollinen) ei lainaa pomoääniä** (v1.96: `kivivartija` → `kalmo` ×0,75) kunnes saavat
  omat. Hiidenhirvi lainaa taas suoraan hirveltä. "Ulottuvuuksien hirviöt" = `ai:'rboss'` (3 kpl).
- **Kuolemaäänet:** ulottuvuuksien hirviöillä 1 paikka (`_1`), kaikilla muilla olennoilla 2 (`_1`, `_2`); `variants_of(ai, laji)` työkalussa,
  ylimääräiset paikkamerkit poistuvat `--init`:llä (oikeaan ääneen ei koskaan kosketa).
- **Trimmaus (työkalu):** ylipäästö 40 Hz, hiljaisuus (−48 dB) pois alusta ja lopusta, pituus katkaistaan lajin ylärajaan ja häivytetään
  (6 ms sisään, laji-kohtainen ulos). **v2.12 pitkät äänet (`PITKA`, `natural_end`):** jos raaka jatkuu yli rajan, ei katkaista kesken vaan
  luonnolliseen taukoon (≥ 0,3 s yli 30 dB huipun alla) tai pitkään ylärajaan (idle 10, death 5/8, aggro 4/5, chase 3,5/4,5, echo 10 s) 0,6 s häivytyksellä;
  hurt aina lyhyt (varoitus, jos hurt-raaka > 3 s). **Kutsuäänet (`KUTSU`, ≥ 1,5 s) → manifestiin `far:1`** (📢 äänilistassa). PV 4, manifestissa myös `raw` (raakapituus). Rajat (tavallinen / pomo): idle 3 / 4 s, hurt 1,2 / 1,6 s, death 3,5 / 6 s, aggro 2,5 / 3,5 s, chase 2,5 / 4 s.
- **Voimakkuus (työkalu):** mitataan LUFS ja nostetaan lajin tavoitteeseen: idle −22, hurt −17, death −16, aggro −16, chase −18 (pomot +1,5 dB,
  boss +1) ja `alimiter` (katto −1 dBFS, ei leikkaa). Samat äänet siis suunnilleen samalla tasolla ja idle hiljaisin. Manifestin `pv` = käsittelyn
  versio (`PV`): vaihtuessa kaikki ajetaan uudestaan; `gain` = käytetty vahvistus (dB). Anna raaka puhtaana ja kuivana (ei omaa kaikua).
- **Kaiku (peli):** vain olennoille joilla `m.dun` (luolasto ja ulottuvuudet, tiheitä tiloja). Yksi yhteinen `ConvolverNode` (proseduraalinen
  vastaus 1,2 s, stereo, alipäästö 3,2 kHz; sama näytetaajuus kuin AudioContextilla, muuten Chrome heittää virheen). Lähetysmäärä: tavallinen
  0,45, boss 0,6, rboss 0,75. Kaiku kytketään vain kun kaiullinen ääni soi ja irrotetaan 3 s viimeisen jälkeen → maailmassa ei kuormaa. Ei
  oman tiedoston kaikua → sama ääni toimii sekä ulkona (kuiva) että luolassa.
- **Toistosäännöt (`creSnd`):** tärkeys kuolema 5 > osuma 4 > suuttuminen 3 > jahti 2 > rauhallinen 1. Yhdellä olennolla soi yksi ääni
  kerrallaan: tärkeämpi katkaisee (nopea häivytys 30 ms), heikompi jää pois, samanarvoinen vasta 0,35 s jälkeen. Kuolema vaientaa olennon
  muut äänet. Koko peliin enintään 10 samanaikaista ääntä (`CRE.max`); täyden ollessa uusi syrjäyttää heikoimman (tasatilanteessa kaukaisimman)
  tai jää pois jos on heikompi kuin kaikki. Rauhallista/jahtiääntä enintään 3 samaa lajia+tyyppiä kerrallaan ja uusi aikaisintaan 0,3 s edellisen
  jälkeen (ei kuoroa). Sama versio ei toistu heti perään. Äänekkyys: idle ×0,75, chase ×0,9 muut ×1; pomoilla 3D-viite 8 m (muilla 3 m).

**Ei generoituja ääniä (v2.22, käyttäjän päätös):** peli soittaa vain käyttäjän omia ääniä. Koodilla syntetisoidut äänet (vanha `sfx`) on
poistettu; `sfx(nimi)` on hiljainen **äänikoukku** (`SFX_HOOKS`, audio.js), jonka kutsut jäävät paikoilleen tulevia projekteja varten
(pelaaja, maailma, käyttöliittymä). Koukut: pickup, build, craft, hit, slam, roar, crumble, die, swing, hurt, eat, bow, thud, pick, howl, flap,
discover, block, chop, chopFinal, chopLog, logBreak, rockBreak, woodBreak. Uutta projektia aloittaessa: tee kansio + paikkamerkit ja kytke
koukku tiedostoääneen – älä koskaan tee ääntä itse. Puuttuva ääni = hiljaisuus.

**Äänierän rutiini (kun käyttäjä lisää uusia ääniä; v1.86, jotta isotkin erät sujuvat nopeasti):**
1. `git pull`/fetch (v2.53: myös `sounds/menu_*/raw/`, `sounds/ilmoitukset/raw/`; v2.66: musiikki `music/raw/`): katso mitä uusia tiedostoja `sounds/olennot_aanet/raw/`, `sounds/olennot_toiminnot/raw/` ja `sounds/pelaaja_*/raw/` saivat (`git diff --stat HEAD origin/main`). Älä lue ääniä itse – työkalu mittaa.
2. `python3 tools/process_sounds.py` (tarvittaessa `--init` uusille olennoille). Lue **HUOM**-rivit: sama tiedosto kahdessa paikassa, vahvistus yli ±12 dB
   (raaka hyvin hiljainen/kova → kerro käyttäjälle), ylimääräiset paikat. Tuplatiedosto tai kova vahvistus ei estä erää; ilmoita ne ja jatka.
3. Tarkista AANILISTA.md:n tilarivit ja VARAANI: jos olento sai omat äänet, varaääniketju voi jäädä; uusi 💎/⭐-rooli päivittyy itse.
   Jos uusi olento ei ole VARAANI-ketjussa eikä saa ääntä, älä lisää varaääntä ilman syytä.
4. Muutokset koodiin vain jos sääntö muuttuu (toisto, kaiku, profiilit). Muuten pelkkä dataerä: `sounds/`, manifest, AANILISTA, muistio, versio.
5. Versio + muistion versioloki + `tarkistus.mjs` → KAIKKI OK (sisältää VARAANI-eheyden). `full157` vain kun koodi muuttui (pelkkä äänidata ei vaadi sitä).
6. Commit, push, PR, linkit (commit-SHA, haara, PR) ja muistutus Mergestä.
- Mallisuositus: rutiiniäänierä = Sonnet, medium. Opus/korkea ajattelu vain uudelle koodille (äänierät B–E: askeleet, sää, musiikki, äänifysiikka).
  Anna äänet isoina erinä (10–20 oliota kerralla), niin konteksti ja testit ajetaan vain kerran.
- v3.86: kalastusäänet `sounds2/kalastus/raw/` (litteä kansio). Väärin nimetty tiedosto → nimeä tunnetuksi ääneksi (työkalu varoittaa "tuntematon ääni").
  Pitkä nauhoitus silmukaksi: `LOOP_EV` + `LOOP_SEG` (tarkka kohta) + `LOOP_LEN` + `LOOP_XF`, peliin `PL_WHOLE`. Purskeet: `SEG_FIX` + `SPLIT_EV`. Alle 0,4 s pätkät → `PEAK_EV`
  (LUFS ei mittaa, KORJAUKSET 147). Tiedostokohtainen suodin `FILT_EV`. Puuttuva ääni ei aina tarvitse omaa: `PL_ALIAS` (audio.js) soittaa toisen.

## Pysyvät päätökset

- **GitHub-käyttäjä on `EricStudios` (11/2026, ennen `erboiyprogamer-source`).** Repo `EricStudios/hiidenmaa`, peli https://ericstudios.github.io/hiidenmaa/,
  testilinkit `https://raw.githack.com/EricStudios/hiidenmaa/<haara tai SHA>/index.html`. Vanhat repolinkit ohjautuvat, mutta vanha Pages-osoite ei – käytä aina uusia.
  Pilvisessio: vanhalla nimellä aloitetussa sessiossa push toimii vain vanhan nimen kautta (GitHub ohjaa); proxy estää `EricStudios`-osoitteen. Uusi sessio kannattaa aloittaa `EricStudios/hiidenmaa` lähteenä.
- **Chat-ilmoitukset (`msg`) ovat lyhyitä ja ytimekkäitä** (käyttäjä 9.12.): enintään 90 merkkiä (tarkistus v3.56; poikkeus: luettava kirje). Ei selostavia ohjeita hotbarin yllä.
- **Pelin sisäinen fysiikka ja säännöt ovat samat kaikilla alustoilla** (käyttäjä 9.12.): alustakohtaisesti muuttuu vain käytettävyys – valikoiden sovitus, HUD, ohjausnapit ja ohjetekstit
  (`html.mob`/`MOB.on`). Pelilogiikka ei saa haarautua alustan mukaan, jotta esim. alustojen välinen moninpeli olisi mahdollinen ilman eroja.
- **Pelin teksteissä ei mainita muita pelejä** (esim. Minecraft, Valheim) – v1.11, käyttäjän toive.
- Alueen löytöotsikot eivät koskaan tule päällekkäin (jono), ja alue paljastuu vasta hieman rajan sisäpuolella (v1.43, käyttäjän toive).
- Oma alkuperäinen teos, ei Valheimin nimiä, hahmoja tai grafiikkaa. Nimistö on suomalaisesta
  kansanperinteestä (hiisi, kalmo, hiidenkivi).
- Yksi HTML-sivu + tavalliset skriptit, ei build-vaihetta. three.js r128 cdnjs:stä.
- Grafiikka on laatikoista ja kaavoilla tehdystä maastosta, väliaikaiset assetit ovat ok.
- Ulkoasu: tumma "veistetyt laudat" -tyyli, otsikot Uncial Antiqua, teksti Alegreya Sans,
  korostusväri hiillos-oranssi `--ember`, hiidenkivien hehku `--frost`.
- Kuolemassa koko reppu jää hautakasaan kuolinpaikalle (näkyy kartalla).
- Sänky asettaa herätyspaikan. Nukkuminen vaatii yön, katon ja ettei vihollisia ole lähellä.
- Pomo palaa maahan ja kruununsirpaleet jäävät alttarille, jos pelaaja poistuu yli 90 m päähän (v1.34 alkaen alttari vaatii sirpaleet, ei hiidenkiviä).
- **PELIN KULKU (v2.62, käyttäjän päätös – pidä tämä ajan tasalla):**
  1. Saari: kerää, rakenna, vahvistu. 2. Hautakumpu: kaada **Kalmon ylimys** (solu `B`) → **Kalmon sinetti** (kerran, `flags.sinetti`) + kirstuista 2 hiidenkiveä.
  3. Saaren arkut: **Jääavain** arvottu tavalliseen maailman arkkuun (rauniot, linnakkeet, kiviröykkiöt – ei Hautakummun kirstuihin).
  4. **Routaportti** (kaksi lukkoa: sinetti + avain, kumpi tahansa ensin) → Routaluola: Jäätär → **Luuavain** (+ hiidenkivi; arkussa 1 hiidenkivi).
  5. Kalmankammio: Kalmaherra → **Aarniavain** (+ hiidenkivi; arkussa 1 hiidenkivi). 6. Aarnihauta: Aarnihirviö → 1 hiidenkivi + **3 kruunusirpaletta**
     (1 pomolta, 2 satunnaisesta arkusta `flags.sirpC`). 7. **Kalmankehä:** 3 sirpaletta alttarille → **Kalmanvartija** (loppupomo, vaikeus 10).
  - **Hiidenkivet: tasan 9** (maailma 4: Hautakummun kirstut 2 + POI_LOOT poiR3/poiK3 2, sekoitetaan maailman arkkujen kesken; Jäätär, Kalmaherra,
    Aarnihirviö 1 kukin; Routaluolan ja Kalmankammion satunnainen arkku 1 + 1 `flags.hkC`). Ei satunnaisia lähteitä (RARE_LOOT, CHEST_LOOT, Kalmanpesä,
    PEACE_LOOT poistettu v2.62). Käyttö vain 3 reseptiin: hiidenjousi 2, hiidenmiekka 3, hiidenpanssari 4 (= 9).
  - **Avaimen kätkijä** (`LOC.runeK`, story.js): näyttävä riimukivi korkealla vuorella, ei kartalla ennen käyntiä (25 m). Kertoo aina seuraavan
    etenemiseen tarvittavan avaimen/esineen paikan runollisesti (`keeperHint`, vaiheet A–I). 15 min (`KEEPER_T`) ilman edistymistä → vihje tarkentuu ja
    ilmoitus. **Avaimen arkkua ei koskaan merkitä kartalle** (käyttäjän päätös). Riimukivi "Vuoren kuiskaus" (`runeB`) kertoo kätkijän suunnan.
  - **Arvoesineet:** jos esine on maassa (pelaaja > 10 m tai muualla) 60 s (`VAL_LOST`) → "… on hukattu" ja siirto arkkuun, josta sen normaalistikin
    löytää (`VAL_HOME`): ulottuvuuspomon esine saman ulottuvuuden arkkuun (`flags.xadd`), sinetti Hautakummun kirstuun, muut maailman arkkuihin.
    Reppu, pelin arkut, omat arkut ja hautakasa ovat turvassa. Laskenta `valuableCensus` palauttaa kadonneet uniikit.
- **Ulottuvuuksien etenemisketju (ei jumiutumista):** Jääavain löytyy maailmasta (v2.62: + Kalmon sinetti ylimykseltä) → Routaportti → Jäätär antaa
  Luuavaimen → Kalmankammion portti → Kalmaherra antaa Aarniavaimen → Aarnihaudan portti. Ensimmäinen ulottuvuus ei vaadi mitään
  muista ulottuvuuksista. Avain annetaan suoraan reppuun (`REALMS[id].key`, `onMobKilled`). Varmistus: portti aukeaa ilman avainta,
  jos avaimen lähde on jo käyty (`REALMS[id].alt`: arkku avattu / edellinen pomo kaadettu) tai ulottuvuudessa on jo käyty (`flags.rs`).
  Maahan pudonneita esineitä ei tallenneta, joten tämä varmistus on pakollinen. v2.62: lukkoja voi olla useita (`REALMS[id].locks`, tila `fo('lk')`),
  jokaisella oma varmistus (sinetti: `flags.sinetti` tai ylimys kaadettu). Hiidenkiviä tasan 9 (ks. yllä); alttari vaatii 3 kruunusirpaletta.

## Tasapainoarvot (päivitä kun muutat)

**v3.18:** pelattu aika: tallennus 10 s, tilat play/ui/intro/dead/win · valikon kuvien äänitasot 0,08–0,55 × Taustaäänet, salaman viive 0,3–1,6 s.

**v3.17:** valikon nuotio 0,8, sirkat 0,2 / 1–3,5 s, ensimmäiset äänet 0,3–1,5 s, uusi yritys 0,3 s, häivytys sisään 0,8 s.

**v3.16:** tasot 999, XP n ≥ 30: 1 270 + 45·(n−29) + ½·(n−29)², palkinnot ≤ 30, nimikkeitä 20 · pikakalastus U (vain täpällä).

**v3.15:** arvo 0,6 × paino + 0,4 × koko, luokkarajat 15/50/75/90/97/99,5/99,9 % · toiveet 3 / 7 päivää, XP 12–67 · sivu 4 = ensimmäinen laji · kirjan sulkuääni 1,35× / 0,55.

**v3.14:** siimat ten 1/1,25/1,55/1,9, kesto 12/25/45/80, näkyvyys 1/1,06/1,12/1,18 · koukut isku 0,65/0,75/0,88 · kelat 22/30 m, 1,4/1,8 m/s · virveli hazard /70 s,
pohjaan 0,05 %/s (< 0,9 m) · iskukatko 0,6 % × (1,6 − kunto) · runko big 0/0,1/0,2 · pakki 12/16/20/24, paino 20 · kenttävaihto 30 s · filee 1/2/3 · dangle 3 s.

**v3.13:** maailmoja 6 · Uusi maailma pito 0,6 s · koodin kopiointi 1 s · syöksy 2,6 s · usvakerrokset 78/46/24 m · suolampi < 200 ruutua, soisen järven suokalat 0,6× ·
kalastus (simulaatio, taitava pelaaja): onki ~16–19 kalaa/h, madoilla ~21–23/h, hiidenvapa + madot ~29–38/h.

**v3.08:** puiden kasvuvaiheet kuusi .35/.55/.8/1.05/1.3, mänty .35/.55/.85/1.15/1.45, koivu .35/.55/.8/1.05/1.25, aarni .45/.6/.75/.92/1.1 (×0,94–1,06), 60 % joka 5. uni ·
kastelu +5 %, mato +5 %, pysyvät +5 % (5 kastelua / 2 matoa) · aarnipihka 1 %, pihkaa 3×, kertymä 4×, kaato 3–5 · pihkan täyttyminen 10 % joka 5. uni → 30 % ·
metso 0,6 · Käynnissä-valikko äänet 0,3 + LP 1 400 Hz · kuolinhämärä 40 s → 60 %, äänet häipyvät 2,2 s · veri 0x360404/0x4e0707, mahla 0x1f3410/0x31481a · sade sivuttain 0,7 ·
lumi 8–13 m · kartan min-zoom 0,8 · kalat 18 (yleisyys b: muikku 5, särki 6, kiiski 3, kuha 1,5, made 0,8, toutain 0,7, siika 2, kampela 2,5, meritaimen 0,8, suutari 2).

**v3.07:** puun isku pelaajalle aarnipuu 0,9 / iso 0,6 / pieni 0,4 × maxHP, eläimille × 67 (±25 %) · viljelylaatikko 60 %/uni 9 + siemen, kohopenkki 4 × 9 + siemen 70 %/uni, maahan 2 + siemen ·
sulatusuuni hiilellä lämpenee 1,2× · savustin lämpenee 30 s · paneeleissa äänet 0,7 + LP 4 200 Hz · vinkit 4–9 s (2 + 0,28 s/sana) · F-äänet 10 % · käsisoihtu 0,2.
**v3.06:** kantokyky 60 + reppu 2 × 15 + saavutukset 50 + tasot 60 = 200 · uusiutuminen: puut ja kivet (5 vrk jälkeen) 20 % / uni, poimittavat 10 min + 60 m + 20 % / min ·
siemen 5 % (pihkapuu 70 %), taimi ja pelto 30 % / uni, pellon sato marjat 4–6, sienet 3–4, kaura 4–6 · sulatusuuni: kupari 7 s, rauta 10 s, lasi 15 s, puu 20 s, hiili 200 s,
max 600 s, kuumenee 45 s, jäähtyy 120 s · onki: tärppi 60–300 s × vapa (1 / 0,8 / 0,65) × syötti 0,75 / aktiivisuus, min 30 s, ikkuna 0,6 s (hiidenvapa 0,7), siima
1 / 1,25 / 1,5 · kalat raaka h 5 × koko, paistettu h 25 × koko (koko 1 / 1,5 / 2), savukala h 30 (iso kala 2 kpl) · katiska 15 min / kala (syötillä 9), max 3 · savustin 3 min, 6 kalaa, 2 puuta ·
veden kerääjä 10 %/min sateella, 20 täyttöä · padan polttoaine max 600 s · jää `ICE_GRIP` 0,55.

**Pomot (v2.55, koodista; HP = perus × `BOSS_HP_K` (mobs.js), ulottuvuuspomojen `dmg` × 1,15; pomojen iskut lisäksi × `HURT_K` 1,2 ennen
haarniskaa; nopeus = `run` × `MOB_SPD` 0,85 × vaihe). Huom: v2.54:n taulukossa oli virheellisesti kertomattomat perusarvot.**

| Pomo (paikka) | HP | Iskut (ennen ×1,2) | Nopeus m/s (vaiheet) | Vaiheet | Paraneminen |
| --- | --- | --- | --- | --- | --- |
| Jäätär (Routaluola, 1.) | 840 (560 × 1,5) | huitaisu 25, maaisku 30 (7 m), kivi 22, nova 28 (11 m) | 3,1 / 3,4 / 3,8 | 66 % ja 33 %: +10 % / +25 % nopeus, iskuväli 1,9 → 1,4 → 1,0 s (×1,1 heittäjä) | 60 s ilman osumaa → 10 %/s |
| Kalmaherra (Kalmankammio, 2.) | 1 280 (640 × 2) | huitaisu 28, ryntäys 30 (11,9–14,9 m/s), nova 30, tulilinja 20 + palaminen | 3,4 / 3,7 / 4,3 | ph2 2 kalmoa, ph3 3; alle 50 % tulilinjat; alle 30 % viimeinen raivo (ryntäys 3,1 s välein, 5 kalmoa / 20 s, enint. 12) | 60 s → 10 %/s |
| Aarnihirviö (Aarnihauta, 3.) | 1 872 (720 × 2,6) | huitaisu 30, ryntäys 33, maaisku 36 (7 m) | 3,4 / 3,7 / 4,3 | ph3 3 kätyriä | 102 s → 1 %/s (hidas) |
| Kalmanvartija (Kalmankehä, alttari 3 kruunusirpaletta) | 2 250 (900 × 2,5) | v2.55: huitaisu 29, maaisku 36 (7 m), ryntäys 34 (12,8 m/s), kivi 26; raivo: kivisade 6–8 × 22, maapiikit 30, 3 kiveä × 26 | 3,1 / 3,7 (alle 50 %) | alle 50 %: raivo (punaiset silmät ja mittari), 3 kalmoa, +20 % nopeus, iskuväli 2,1 → 1,45 s, uudet hyökkäykset | 30 s → 10 %/s; vajoaa yli 90 m:ssä, nousee täysin HP:in |

Armo: pelaajan 3. kuolema samalle pomolle (Kalmanvartija 5., `BOSS_MERCY`) → ei enää parane (`bossTired`); Kalmanvartija säilyttää silloin HP:n
myös vajotessaan. Heikkoudet (`weak`): ks. `MOBDEF`. Pelaaja: kävely 4,6, juoksu 8 m/s.


| Asia | Arvo |
| --- | --- |
| Pelaajan kävely / juoksu | 4,6 / 8 m/s |
| Käsisoihdun paloaika `TORCH_T` | 120 s (pihka +60 s) |
| Vihollisten nopeuskerroin `MOB_SPD` | 0,85 (aarnimetsässä viholliset ×1,2, v0.83) |
| Tuuli (m/s) | selkeä 1–4, pilvi 3–7, sade 4–8, tuulinen 8–13, myrsky 15–22; suunta 2–6 min, käännös 40–90 s |
| Vihollisten syntyetäisyys | yö 55–85 m (10 %: 20–30 m), päivä 38–68 m, päivällä max 2 vihollista |
| Puiden uusiutuminen | kerran yössä, 100 m säteellä |
| Rakennusalueen suoja (`nearBase`) | 15 m osasta, työpenkki 26 m |
| Terveys / kestävyys / max paino | 60 (taso 5: 100, v1.20) / 100 / 160 |
| Vuorokauden pituus `DAY_LEN` | 720 s (12 min) |
| Rakennusruudukko `G` / seinän korkeus `WH` | 2,5 m / 2,6 m |
| Oviaukko | 1,7 × 2,3 m |
| Portaat / Raput | 6 askelmaa (0,43 m) |
| Reppu | 32 paikkaa, päivitys +8 paikkaa +40 painoa (2 tasoa) |
| v3.02 kylläisyys (h / hp / st) | raaka pienriista 2, riista 3, suurriista 4; puolukat 5 / – / 16; sieni 6 / 5; paistettu sieni 14 / 8; pienpaisti 25 / 12; paisti 35 / 20; suurpaisti 50 / 32 / 24; lihakeitto 45 / 28 / 16; varras 42 / 32 (+voima); juhla-ateria 70 / 56 / 40 (+voima) |
| v3.02 pataruoat (h / hp / st / Kylläinen s) | hillo 28 / – / 35 / 120; sienikeitto 50 / 30 / – / 240; puuro 55 / – / 35 / 300; sienipata 62 / 36 / – / 300; risotto 68 / 36 / 25 / 330; riistakeitto 78 / 45 / 20 / 360; juhlapata 100 / 75 / 50 / 480 (+voima) |
| v3.02 Kylläinen | nälkä × `KYL_K` 0,5; täyteen syötynä täysi vatsa 60 s + `KYL_FULL` 0,25 × kyl |
| v3.02 keittopata | kansi pois `POT_K_OPEN` 10× grilliaika, kansi päällä `POT_K_LID` 8×, ilman tulta kansi päällä × `POT_LID_NOFIRE` 0,7, sieniä `POT_MAX` 10, pilaantuu `DAY_LEN` (ilman kantta), pilapata → 2 rautaa + 1 kupari (`POT_MELT`, 12 s) |
| v3.02 hiilos | `EMBER_T` 600 s, paisto × 0,8, lämpö 0,5 × säde, sade 3× |
| v3.02 tasot | `LVL_MAX` 30, `needXp(n)` = 55 + 35n (+20 × (n − 19), n ≥ 20); taso 20 = 7 695 XP, taso 30 ≈ 17 920 XP |

| Olento | HP | Juoksu m/s | Vahinko | Huom. |
| --- | --- | --- | --- | --- |
| Peura | 25 | 8,5 | – | pakenee |
| Metsäjänis | 8 | 9,5 | – | jähmettyy, siksak |
| Kettu | 16 | 8 | – | utelias, katsoo |
| Metso | 10 | 4,5 | – | lehahtaa 14–24 m |
| Poro | 35 | 7,5 | – | lauma 3–5 |
| Hirvi | 70 | 7 | 14 (+tönäisy 9) | 35 % suuttuu alle 6 m |
| Ilves | 30 | 8,5 | 10 | yöllä haavoittuneen kimppuun |
| Ahma | 28 | 6 | 9 | suuttuu raa'asta lihasta |
| Emakko / porsas | 45 / 8 | 6 / 6,5 | 10 / – | puolustaa porsaita |
| Hiidenkarhu / Hiidenhirvi / Kalmasusi / Suonäkki | 260 / 220 / 140 / 160 | 7,5 / 9 / 9,5 / 5,5 | 26 / 22 / 18 / 20 | harvinaiset, vainoavat 30–60 s |
| Karhu | 120 | 7,2 | 18 (+tönäisy 16) | lyö liikkeestä, kaataa puita, palautuu 60 s jälkeen |
| Villikarju | 40 | 5,8 | 8 | hyökkää vain jos lyöty |
| Sammalhiisi | 34 | 5,2 | 9 | |
| Harmaasusi | 44 | 4,6 | 11 | öisin pareittain, sama kuin pelaajan kävely |
| Kalmo | 50 | 4,6 | 13 | heikko murskaavalle |
| Kalmon ylimys | 150 | 4,2 | 20 | luolaston miniboss |
| Kivivartija | 220 (v1.31) | 3,8 | 17 | ulottuma 2,8 m (v1.31) |
| Kalmanvartija | 900 | 3,6 | 22–28 | 4 hyökkäystä, kutsuu kalmoja 50 %:ssa; v0.89 ryntäys 25 %/8 s, ennakko +40 %, kivi 30 % hitaampi |

## Versioloki

### Repon etusivu ja kuvakkeet (16.12., ei versionnostoa)
- Kuvake (käyttäjä 16.12., toinen kierros): sävy hillitty petrooli/sinivihreä (yksinpelin kulta → sävy +138°, kylläisyys 55 %, kirkkaus 80 %, merkin reunus (92,140,150)).
  Selaimen välilehden kuvake `icons/favicon.ico` (16–64) + `favicon-16/32/48.png`: sama kuvake pyöreäksi rajattuna, maapallo ympyrän sisällä (keskipiste 374 px / 512).
  Viittaukset `?v=3`. Tuotettu skriptillä yksinpelin kuvakkeesta (sävynsiirto + maapallo PIL:llä).
- README julkaisusivuksi yksinpelin malliin (käyttäjä): pääkuva = käyttäjän tekemä jakokuva `docs/kuvat/banneri-online.jpg` (myös repon social preview), Pelaa nyt
  (`docs/kuvat/pelaa.png`), lyhyt tarina yhdessä pelaamisesta, kuvat, ohje (Moninpeli → koodi), maininta kehitysversiosta + linkki 1.0:aan, ©. Ei ominaisuuslistoja.
- README (käyttäjä 16.12.): pääkuvana `online-yhdessa.jpg` (iskulause "Kokoa joukkosi. Ota saari takaisin."), `banneri-online.jpg` tarinan alla.
- README:n rakenne yksinpelin mukaan (käyttäjä): tarina, online-kuva `docs/kuvat/online-yhdessa.jpg` (käyttäjän aurinkoinen kuva + ONLINE-teksti päävalikon
  koristeviivoin ja iskulause, koottu HTML:stä Playwrightilla), ruudukko (uusi pelikuva `nuotio-online.jpg`: kolme pelaajaa nimikylttien kanssa nuotiolla,
  hahmot `npState`-nukkeina ilman verkkoa, Ultra, `dayT` .775) + kuvateksti, saarikuva, Pelatkaa yhdessä, Palaute ja keskustelu (lomakkeet + Discussions).
- Linkin esikatselu `img/esikatselu.jpg` = sama kuva 1200×630, kuvaus ja alt moninpelin mukaan (`index.html` og/twitter).
- Kuvakkeet `icons/` (512, 192, apple 180): yksinpelin kultainen riimu sammaleenvihreäksi (sävy +54°, kylläisyys 60 %) + oikeaan alanurkkaan valkoinen maapallo
  tummalla merkkipohjalla; viittaukset `?v=2` (manifestit, apple-touch-icon) välimuistin takia.

### Välilehden kuvake oranssiksi (16.12., ei versionnostoa)
- Käyttäjä: välilehden/pikakuvakkeen kuvake (`tools/favicon.py`) yksinpelin oranssilla (rengas (238,168,76), riimu (255,214,150)), maapallo valkoisena ohuemmin
  viivoin; tavallinen suora H (pystyviivat lähekkäin, lyhyt vaakaviiva keskellä – vino riimu näytti N-kirjaimelta), maapallon kanssa H vasemmalle ylös ettei merkki peitä jalkaa. Sovelluskuvake
  (`icon-*.png`, puhelimen kotinäyttö) pysyy petroolina. Linkit `?v=5`.
- Kuvake 2 (16.12.): himmeämpi oranssi (rengas (214,146,62), riimu (236,192,128)); H pikseleihin kohdistettuna aina tarkalleen keskellä (`snap`, pienissä koko pikseleinä);
  maapallo oikeaan alakulmaan renkaan päälle: tumma kiekko, valkoiset viivat (pituuspiirin kaari + päiväntasaaja, 48 px→ reuna, 96 px→ leveyspiirit), viivat lähes kiekon reunaan asti (`ir = gr - lw*0.6`), ei oranssia ääriviivaa; 32 ja 48 px:ssä pallon sivureunat 1 px leveämmät (`wx`, muuten litteä), 32 px:ssä kehä vaaleanharmaa `GRIM` (valkoinen tukkoinen, ilman kehää outo); 16–24 px ilman palloa. Linkit `?v=10`.

- Kuvake 3 (16.12.): välilehden 16 ja 24 px pelkkä H ilman ympyrää (`drawH`, piirretty suoraan pikseleinä, väri `HCOL`): pystyviivat lähekkäin (16 px: 2 px viivat, väli 4),
  poikkiviiva hieman vinossa portaana vasemmalta ylhäältä oikealle alas. 32 px→ ennallaan (ympyrä + maapallo, uuden välilehden ruutu). Linkit `?v=11`.

### Päävalikon pienet korjaukset (16.12., ei versionnostoa)
- Riimukoriste (`.tRunes`) 2 px lähemmäs logoa suhteellisella `top:-2px` (ei `margin`, joka siirtäisi kaiken sen alla; käyttäjä: −5 px liian lähellä).
- Tavallinen ONLINE-animaatio: kirjaimen valo häipyy pehmeästi (`olIn`-avainkohdissa sama `filter`-lista) ja animaatio alkaa alusta, kun käynnistyksen
  latausruutu häipyy (`olReplay`, KORJAUKSET 218). CSS- ja netmenu.js-linkit `?v=4.52b`.
- Mediasoittimen kuva (iPhonen Dynamic Island, lukitusnäyttö): boot.js `muMeta` antaa `artwork: MU_ART` = sovelluskuvake `icons/icon-192/512.png`. Ilman sitä iOS otti
  välilehden pyöreän kuvakkeen, jonka läpinäkyvät kulmat näkyivät valkoisina. boot.js-linkki `?v=4.52b`. Tarkistusrivi "16.12. mediasoittimen kuva".

### v4.93 = m0.51 (29.12.) – Sama osumamuoto kaikilla, askeleet, oikea sää, puhelimen muisti
- **Osumamuoto (käyttäjä: jalat menivät kiven läpi, ei eroa grafiikoiden välillä):** kiven ja malmin osuma on nyt sen näkyvä muoto (`nodeShape`/`colR`/`colTop`), ei pystyputki. **PÄÄTÖS:** muoto lasketaan aina perusmallista eikä lue yhtään grafiikka-asetusta, joten isäntä, vieras ja jokainen laatutaso saavat täsmälleen saman. Mega ja Giga sovittavat kuvansa siihen (KORJAUKSET 384).
  - Jokaisella kivellä on oma leveys, korkeus ja syvyys tunnisteesta (`rockVar`, enintään ±10 %) kaikilla grafiikoilla. Ennen vain Mega muutti muotoa, ja vain kuvassa.
  - Kaadettu tukki on yhtenäinen este, jonka päällä voi kävellä. Näköyhteys, kamera ja lyönti kulkevat sen yli kuten ennen (`c.thru`, KORJAUKSET 392).
  - Vinot kivet, muurit ja rakennusosat törmäävät omassa kulmassaan (`c.o`, `boxNear`). Hienot muunnelmat törmäävät myös vinossa (KORJAUKSET 385).
- **Animaatiot (`js/askel.js`):** pelin omat askeleet laskettu jalkapohjan paikasta, joten tukijalka on maassa. Sama laskenta omalle hahmolle, muille pelaajille ja olennoille. Jalat, polvet ja kädet väistävät esteet kaikissa animaatioasetuksissa, vain kuvassa (KORJAUKSET 386).
- **Sää (`airV`, `mistK`):** savu, höyry, usva, pöly, lumi ja pilvet kulkevat saman tuulen mukaan. Maassa ilma liikkuu hitaasti, ylhäällä nopeammin, luolissa ei lainkaan. Tuuli ja sade hajottavat usvan. **SÄÄNTÖ:** uusi savu tai usva liikkuu `airV(korkeus)`:n mukaan, ei suoraan `WIND.spd`:llä. Nuolet ja kalastus lukevat tuulta kuten ennen (KORJAUKSET 387).
- **Low on oikeasti Low (`js/muisti.js`):** **PÄÄTÖS:** Laatu-säätimen Low ja Low+ sekä Ulkoasun "Tavallinen" vievät myös Mega- tai Giga-grafiikan ja kuvan efektit. Valikko kertoo sen ja tarjoaa "Ota takaisin". Medium ja sitä ylemmät eivät koske niihin, joten Gigan ja Mediumin saa yhä yhdessä. Profiilit ja `applyPreset` ennallaan (KORJAUKSET 388).
- **Puhelimen kaatuminen:** todennäköisin syy oli muisti (oikealla puhelimella ei ole vielä varmistettu). Mitattu puhelimen näkymällä: Giga + Ultra 240 → 162 Mt näytönohjaimen muistia, Gigasta Low'hun 57 → 22 Mt. Lisäksi 113 Mt sään ääniä puretaan vain tarvittaessa (KORJAUKSET 389).
- **Paluu kaatumisen jälkeen:** sama maailma aukeaa itse ja grafiikka kevenee portaan. Kolmas kerta 10 minuutissa → valikkoon ja Low. Toimii myös moninpelissä isännällä ja vieraalla. Puhelimella automaattitallennus 60 s välein (KORJAUKSET 390).
- **Oikea uudelleenlataus:** maailmaan mentäessä sivu ladataan uudelleen ja jatkaa suoraan valittuun maailmaan, jos grafiikka on vaihtunut tai muistissa on edellinen maailma. Ensikäynnillä ei. Latausruutu odottaa, että Mega ja Giga ovat valmiit (KORJAUKSET 391).
- **Selaimen avaimet:** `hmo_run` (peli käynnissä), `hmo_crash` (katkokset), istunnon `hmo_play`, `hmo_ctx`.
- **Testit:** `tools/lapitesti.mjs` (3 osaa), `tools/saatesti.mjs`, `tools/muistitesti.mjs` (5 osaa) ja kahdeksan tarkistusriviä v4.93.
- **Testien ajo:** raskaat grafiikkatestit (`megatest`, `mallitesti`, `vaihtotesti`) kaatuvat aikarajaan, jos samaan aikaan pyörii moninpelitesti. Aja enintään yksi raskas ja yksi kevyt kerrallaan, `mallitesti` ja `vaihtotesti` osissa (`node tools/vaihtotesti.mjs ug`). Moninpelitestit yksin.

### v4.92 = m0.50 (29.12.) – Itsestään tulevat ilmoitukset odottavat vuoroaan
- **Käyttäjän sääntö:** ilmoitus, jota pelaaja ei itse juuri aiheuttanut, ei tule heti, jos jotain muuta on meneillään. Pomon voiton jälkeen noin 8 s rauhaa, samoin ulottuvuuteen mentäessä.
- **Toteutus:** uusi `js/notices.js`. `msg` = heti (oma teko, vaara, pyydetty tieto). `msgA` = itsestään tuleva, kulkee jonon kautta. `ntEvent()` = iso hetki (`NT_QUIET` 8 s).
- **Isot hetket:** pomotaistelu ja 8 s sen jälkeen, ulottuvuus ja Hautakumpu sisään ja ulos, uudelleen syntyminen, maailman alku, voittoruudun sulkeminen, pahuuden herätys, kivikarhun kaatuminen.
- **Palkinto** (XP, taso, saavutus, tavoite, tehtävä, löytö): odottaa isoja hetkiä, ei katoa. Odottavat XP-rivit yhdistetään ("+320 XP yhteensä").
- **Tausta** (`bg`: sää, päivä, vuodenaika, koti, lepo, uuni, pata, nuotio, roskakori, liittymiset, chat-vinkki, vihje riimukivestä): odottaa myös lähellä jahtaavan vihollisen, kalan väsytyksen, aluenimen, vinkin, opastuksen ja avoimen valikon yli. Vanhentunut (`ttl`, `ok`) jää pois, esimerkiksi sää, joka ehti jo vaihtua.
- **Näyttö:** odottavat tulevat yksi kerrallaan `NT_STEP` 1,8 s välein, palkinnot ensin. Rauhassa kaikki tulee heti kuten ennen. Myös aluenimet ja kertavinkit odottavat ison hetken yli (kiireelliset vinkit eivät).
- **Moninpeli:** jokaisella oma jono omalla koneella, verkkoviestit ennallaan. Chat-ikkunan rivi liittymisestä tulee heti, jotta keskustelun järjestys pysyy oikeana.
- **Korjattu samalla:** pomon heräämiskarjaisu ja ilmoitus tulivat moninpelissä vieraalle kahdesti tai ei lainkaan (KORJAUKSET 382). `fishWaitPlan` kestää kalattoman veden (KORJAUKSET 383).
- **Testit:** `tools/ilmoitustesti.mjs` (3 osaa: tietokone, puhelin, moninpeli) ja tarkistusrivi v4.92.
- **Tarkistus toistettavaksi:** `tarkistus.mjs` arpoo joka ajossa uuden siemenen ja tulostaa sen. Satunnaisesti kaatuneen rivin saa toistettua täsmälleen: `SIEMEN=<luku> node tools/tarkistus.mjs`. Virheestä näkyy nyt myös koodin kohta.

### v4.91 = m0.49 (29.12.) – Alkuvideo peliin, valikot ja paneelit yksinkertaisiksi, vakaustestit
- **Alkuvideo** (`js/introvid.js`, `video/`): tarinan avaus (3 min 44 s) soi ennen latausruutua aina, kun tehdään uusi maailma (yksin- ja moninpeli). **PÄÄTÖS (käyttäjä):** koko pelin ensimmäisellä maailmalla sitä ei voi ohittaa, myöhemmin mikä tahansa painallus ohittaa.
  - Ensimmäinen kerta = videota ei ole nähty (`hmo_alkuvideo`) eikä yhtään maailmaa ole. Vanhoilla pelaajilla video on siis heti ohitettavissa. Kesken suljettu ensimmäinen video alkaa alusta.
  - Maailma syntyy listalle vasta videon jälkeen (`ivWorld(go)`). Jatkaminen, tuonti ja liittyminen eivät näytä videota.
  - Video ei saa koskaan estää pelaamista: puuttuva tiedosto, tuntematon muoto tai katkennut verkko → kevyempi versio → peli alkaa ilman videota (`ivNext`, `ivGive`).
  - Tiedostot: `avaus-1080.webm` (VP9, 68 Mt, tietokone) ja `avaus-720.mp4` (H.264, 33 Mt, puhelin ja Safari). Uusi versio → sama nimi ja `IV_V` + 1. Tiedosto alle 100 Mt (GitHubin raja).
- **Maailmavalikko** (`js/worldmenu.js`): sama yksin- ja moninpelille. **PÄÄTÖS (käyttäjä: yksinkertaisia, helppoja, ei sekavia):** kortissa kuva, nimi, yksi tietorivi ja yksi päänappi (Pelaa tai Isännöi). Kaikki muu on ⋯-napin ikkunassa (`wmActs`). Uusi maailma on listan viimeinen kortti: napautus avaa pienen ikkunan, pito 0,6 s aloittaa heti.
- **Moninpeli:** nimi ja liittyminen ylhäällä, maailmat alla, huoneen asetukset, tuonti ja lisäasetukset suljettuina.
- **Paneelit** (`js/panels.js`): **sääntö:** pitkä ohje aina suljettuun *Ohjeet*-kohtaan (`hlpFold`), sama syy sanotaan kerran eikä joka rivillä, seuraava askel näkyvissä ja loput avattavissa.
  - Reppu: *Käytössä nyt* tyhjällä tietoalueella. Rakennus: kuva jokaisesta osasta (`pthFill`, yksi kuva per ruutu, välimuisti), työpenkin puute kerran. Taso (J): nykyinen ja kolme seuraavaa tavoitetta, viisi lähintä saavutusta, kolme seuraavaa tasoa. Uuni, pata, kalastajan pöytä ja arkku: vähemmän tekstiä.
  - Muu näyttö väistyy paneelin takaa (`pnlSync`, body `pnl`).
- **Korjatut viat:** KORJAUKSET 372–381.
- **Uudet testit:** `introtesti.mjs` (3 osaa), `valikkotesti.mjs` (9 osaa: jokainen näkymä 7 näytöllä, painallukset hiirellä ja sormella), `puhelintesti.mjs` (4 osaa: sauva, katse, jokainen nappi, kolme sormea yhtä aikaa, taustalle meno, ruudun kääntö) ja `vakaustesti.mjs` (4 osaa: satunnainen pelaaja yksin ja kahdestaan, uusi maailma kesken yhteispelin).

### v4.90 = m0.48 (28.12.) – Käyttäjän palaute: herääminen, hanki, eläimet, taistelu, asetukset, soihtu
- **Herääminen** (KORJAUKSET 361, 363): vedenalainen sinisyys ja kuplat häviävät heti (`camUwTick`, `uwReset`). Nousu liukuu pelin omaan asentoon. Muilla koneilla nousu viedään aina loppuun.
- **Hanki** (`js/hanki.js`, KORJAUKSET 364–365): ei näkyvää reunaa. Koko `hkSize`: Giga 44 m, Ei optimointia 64 m, optimoituna ja puhelimessa pienempi. Kolmioita kolmasosa entisestä, laskenta 0,02–0,13 ms ruudussa.
- **Eläinten askellajit** (`js/gaits.js`): käynti, ravi ja laukka kaikilla grafiikoilla. Hillitty, Realistinen ja Elokuvamainen lisäävät rungon painon, maaston muodon ja katseen.
- **Elokuvamainen taistelu** (`js/duel.js`): neljä eri miekaniskua vuorotellen, keihään pisto, nyrkit, taisteluasento, terän jälki, osuman pysäytys, kipinät ja kameran pieni liike. Sama koodi omalle hahmolle, muille pelaajille ja aseellisille olennoille. Toimii tiloissa Realistinen ja Elokuvamainen. **Vain ulkonäkö:** vahinko, hetki, paikka ja kestävyys ovat täsmälleen samat kaikilla animaatioilla (tarkistusrivi).
- **PÄÄTÖS (käyttäjä): sateen alla käsisoihdusta ei tule valoa.** Mikä tahansa sade taivasalla sammuttaa sen (ennen vain kova sade).
- **PÄÄTÖS (käyttäjä): asetusvalikko mahdollisimman yksinkertainen.** Rakenne:
  - Grafiikka: 1 Laatu, 2 Ulkoasu (+ Animaatiot), 3 Sujuvuus (+ FPS-näyttö). 4 Säädä itse on kiinni, siellä ovat kuusi liukusäädintä ja linkki Tarkkoihin säätöihin. Tarkoilla säädöillä ei ole omaa välilehteä.
  - Ääni ja ohjaus: tavallisimmat näkyvissä, harvoin tarvittavat suljetuissa osioissa (`foldHTML`).
  - Lyhyet valinnat näkyvinä nappeina (`segRow`, enintään 4 kohtaa). Jokainen rivi samaa mallia (`setRow`, `segRow`, `sldRow`).
  - "palauta" näkyy vain muutetulla rivillä (`rstH`). Esiasetuksen rivi palaa esiasetuksen arvoon.
  - Haku kaikista asetuksista jokaisella sivulla (`#setFind`, `sfFind`). Uusi asetus löytyy itsestään, omat hakusanat `SET_KW`.
- **Purkaus** (KORJAUKSET 369): patsaan valo osuu pölyyn, ja maassa etenee valorintama.
- **Nopeus** (sama kohtaus, 10 olentoa lähellä, vertailu v4.89:ään): tavallinen grafiikka ja Giga samat. Mega-tasolla automaattinen animaatio on nyt hillitty, ja se vie puhelimessa noin 0,1–0,2 ms ruudussa testikoneella. Puhelimessa animaatiot lasketaan vain 28 m:n sisällä (`anR0`), tietokoneella 45 m. *Pelin omat* poistaa tämänkin.
- **Uusi testi `tools/kohtaustesti.mjs`** (OSA 1–3, oikea isäntä ja vieras): videosta tuodut kohtaukset molemmilla koneilla, toisen pelaajan herääminen, soihtu ja miekkailu. `KUVA=<kansio>` tallentaa kuvat.

### v4.89 = m0.47 (28.12.) – Lumi kertyy hitaasti, kolmiulotteinen hanki, vuodenajat moninpelissä
**PÄÄTÖS (käyttäjä):** lumisade tekee kaikesta lumista hiljaa ja tasaisesti, ja kun lunta on eniten, se on maassa kolmiulotteista.
- **Kertyminen** (`js/giganight.js`): täysi lumi noin 180 s:n lumisateesta (`SNW_V` .0056, ennen .014), aina samaan tahtiin. Kaksi vaihetta: määrään `SNW_P` .62 asti pinnat valkenevat (`snwPaint`), määrästä `HK_LO` .52 alkaen hanki paksunee. Sama Mega-malleissa, Mega-tekstuureissa ja Gigassa: maa, ruoho, puut, kivet, katot ja muurit. Olennoilla (`userData.live`, mobs.js) ja vaatteilla vain huntu (varjostimen arvo `uLv`, ei omaa varjostinta: olennon ilmestyminen ei vaadi uutta kääntöä).
- **Hanki** (`js/hanki.js`, `HK`): enintään 25 cm paksu lumipinta pelaajan ympärillä (`hkSize`, enintään 48 m), sama kolmiojako kuin maastossa. Ei katon alla, vedessä, jyrkässä rinteessä eikä palavan tulen vieressä; ohuempi poimittavien, puiden ja tavaroiden kohdalla. Pelaajat ja olennot jättävät jäljet, jotka uusi lumisade täyttää. **Vain ulkonäkö:** ei törmäystä, hidastusta, tallennusta eikä verkkoviestejä. Laskenta 0,06–0,15 ms ruudussa.
- **Lumen peittokartta** (`SNC`/`sncAt`): oma tarkka kartta (0,25 m) rakennuksista. `COVER` (sateen suoja) jäi ennalleen; sen varmuusvara jätti talojen ympärille vihreän reunan. Palava tuli sulattaa lumen ympäriltään.
- **Lumi näkyy vasta, kun pinnat on ladattu** (`snwRdy`), ja Gigassa hanki vasta puiden lumen mukana.
- **Moninpeli:** isännän lumimäärä (`flags.snw`) kulkee säätiedoissa (`nwEnv` `sn`), joten se on kaikilla sama. Vuodenaika lasketaan yhä päivän numerosta. Vaihtumisen ilmoitus tulee täsmälleen kerran: kellon pieni korjaus ei toista sitä, ja unen, kuoleman tai valikon aikana se odottaa.
- **Uusi testi `tools/lumitesti.mjs`** (OSA 1–4, oikea isäntä ja vieras): vuodenajan vaihtuminen, liittyminen kesken talven, uni vaihtumisen yli, lumisade, hanki, jäljet, sulaminen, grafiikan vaihto.
- `mallitesti.mjs` ajaa nyt enintään kolme sivua yhtä aikaa. Kuusi rinnakkain ylitti joskus aikarajat neljän ytimen koneella.
- Kaatuva puu pudottaa talvella lunta ja syksyllä keltaisia lehtiä (`gaLf`, vain Giga).

### v4.88 = m0.46 (28.12.) – Introvideosta peliin, erä 4: vuodenajat
- **Vuodenajat** (`js/season.js`, `SEA`, `SET.season`, vain Mega ja Giga): kesä → syksy → talvi → kevät. Jokainen `SEA_D` 10 päivää, vaihtuminen `SEA_X` 2 päivää. Päivä 1 on kesän alku, koko kierto 48 päivää. **PÄÄTÖS (käyttäjä):** vain ulkonäkö, oma kytkin (Asetukset › Tarkat säädöt › Vuodenajat).
- Kaikki lasketaan päivän numerosta ja kellosta (`seaAt`). Ei tallennusta, ei verkkoviestejä: moninpelissä kaikilla sama vuodenaika.
- Neljä arvoa: `x` ruska, `y` pudonneet lehdet, `z` kevään vihreä, `w` lumi. Mega-mallit lukevat `uSeB`:n (`SEA_B1`), Mega-tekstuurit ja Giga `uSea`:n (`SEA_U`). Talven lumi kulkee v4.81:n lumipeitteen kautta (`snwSee` ottaa suuremman).
- Puu vaihtuu omaan tahtiinsa ja sävyynsä (arpa paikasta). Gigan oksakorteissa vain lehdet värjäytyvät ja putoavat, punaruskeat oksat jäävät. Paljaan koivun varjo on runko ja oksat (`seaShadow`).
- Talvella sade **näyttää ja kuulostaa** lumelta (`seaR`, `seaS`). Säännöt lukevat yhä `wRain`-arvoa: sade kastelee, sammuttaa tulet ja täyttää veden kerääjän kuten ennenkin. Älä käytä `seaR`/`seaS`-arvoja pelilogiikassa.
- Talvella hahmo hieroo välillä käsiään ulkona (`seaCold` → gestures.js). Ei kylmyyttä.
- DEV › Aika: Vuodenaika-napit (vain näkymä, `SEA.dev`).
- Testit löysivät ja korjattiin ennen julkaisua: `Vector4`:n oletusarvo (KORJAUKSET 353), lautan köydet samassa tasossa poikkipuiden kanssa (zfight `EXTRA=1`), `nettauko` OSA=2 katkaisi yhteyden latausluvan ollessa vielä voimassa (testi odottaa nyt sen loppua; sama virhe oli jo v4.84:ssä).

### v4.87 = m0.45 (28.12.) – Introvideosta peliin, erä 3: valopatsas, purkaus, merisumu, lautta
- **Valopatsas** (`js/circlefx.js`, `PIL`): vihreä valo alttarin päällä, kunnes Kalmanvartija kaatuu. Kaikki grafiikat. Näkyy, kun kamera on alle 185–255 m kehästä (`PIL_NEAR`/`PIL_FAR`), eli käytännössä nummella. Yksi varjostin laskee valon määrän kaavalla katseen matkalta, joten sama kappale toimii ulkoa ja sisältä (sumupilvi). Kaukana kevyempi laskenta (`uLod`). Mega ja Giga: kierteet, pyörivä pilvirengas ja säteet maassa. Taistelussa himmeämpi (0,42), jotta iskut näkyvät. Kaadon jälkeen valo nousee taivaalle 6 s:ssa, uusi kierros sytyttää sen uudelleen.
- **Purkaus ja pölyaalto** (`BLA`, vain Mega ja Giga): pahuuden herätyksessä leimahdus, pölypatsas ja harmaan aallon (`CYC_W`) reunassa kulkeva pöly. Yksi instanssipiirto. Ei vahinkoa, tavallinen grafiikka ennallaan.
- **Lautta** (`js/shore.js`, `LAU`): lähin sopiva merenranta aloituspaikasta. Vain teksti (`info:true` = ei E-kehotetta eikä toimintoa). **PÄÄTÖS (käyttäjä):** pelissä ei kerrota, mitä sillä voi myöhemmin tehdä.
- **Kultainen merisumu ja kimallus** (`MER`, Mega ja Giga): voimakkuus auringon korkeudesta (`merWin`), ei kynnyksiä. Usva vain veden päällä syvyyskartan mukaan. Kimallus veden varjostimessa `uGold` (0 = ei mitään).
- **Harvinainen salaisuus** merellä (`HND`): ei kerrota pelin teksteissä eikä käyttäjän ohjeissa. Todennäköisyys `HND_P`, vain ulkonäkö.
- `circTick` kutsutaan `healTick`istä (jokaisessa tilassa, myös lopputeksteissä), `shoreTick` `sagaTick`istä.

### v4.86 = m0.44 (28.12.) – Introvideosta peliin, erä 2: kivikarhu, kiertävät sudet, maasta nousevat kalmot, poron silmät
- **Kivikarhu** (`js/stonebear.js`, `STB`): yksi kartassa, paikka maailman seedistä (vähintään 150 m aloituspaikasta, kaukana muista kohteista). Näyttää sammaleiselta kiveltä, hengittää hiljaa. Herää, kun pelaaja tulee liian lähelle (hiipien `STB_WAKE.crouch` 2,7 m, kävellen 4,9 m, juosten 6,6 m) tai ottaa viereisen säkin. Karhun kaaduttua alta paljastuu kätkö (`STB_LOOT`). Lisätehtävä = saavutus "Kivi joka hengittää" (terveys +5; ei kantokykyä, jotta 200:n katto pysyy). Karhu jää kiveksi, jos pelaajat lähtevät kauemmas kuin `STB_FAR` 42 m.
- **Tila** `flags.sb` = {s,l} on maailman yhteinen (`NW_FLM.sb`), säkki lunastetaan kerran (`NW_CL.sbl`), omat merkinnät `sbS`/`sbK` (`NCH_PF`). Pahuuden herätys nollaa sen.
- **Sudet kiertävät** (`wolfCircle`, mobrules.js): kun pelaaja on luonnonkivellä ulottumattomissa 1,1 s, sudet kiertävät jonossa 20–30 s, kääntyvät yksi kerrallaan ja kävelevät 10 s poispäin. Sitten taas tavalliset säännöt. Yksikin susi riittää. Ei koske pelaajan rakennuksia.
- **Kalmot nousevat maasta** (`js/moorfx.js`, `grave*`): vain Kalmannummella maan pinnalla, sama 2,5 s kuin tavallinen synty. Käsi ensin, sitten vartalo, multakasa painuu kiinni. Mega ja Giga: irtomultaa, pölyä ja vihreää hehkua.
- **Poron vihreät silmät** (`deerEyes*`): vain Mega ja Giga, yöllä nummella ja sen reunoilla. Ei vaikuta käytökseen.
- **Korjattu samalla:** heräämisen suoja muita pelaajia vastaan oli laskettu millisekunteina (KORJAUKSET 346); löytyi `nettest`istä.

### v4.85 = m0.43 (28.12.) – Introvideosta peliin, erä 1: riimukivet, herääminen, eleet ja äänet
Käyttäjä valitsi introvideosta 14 asiaa peliin (erät v4.85–v4.88). Ei tehdä: uusi alkukohtaus, laivan hylky, saaren kertojaääni, haavoittunut asento.
- **Riimukivet** (`js/runestone.js`): vanha hehkuva suorakaide pois, tilalle neljä oikeaa riimua. Pelaaja laskee käden kiveen, riimut syttyvät alhaalta ylös ja teksti tulee 1,05 s kuluttua (`RST_TXT`). Luettu kivi hehkuu hieman kirkkaammin. Megassa ja Gigassa lisäksi valohiukkasia.
- **Herääminen** (`js/gestures.js`, `WK`): sängystä ja kuoleman jälkeen 1,5 s silmäluomet (`WK_PV`), sitten 2,6 s nousu makuulta seisomaan (`WK_UP`). Liike ja napit lukossa, suoja päällä koko ajan (`P.spawnProt`). Pelaajan paikka on heti lopullinen paikka, vain hahmon malli nousee – törmäykset ja verkko eivät muutu.
- **Kylmä:** hahmo halaa itseään, tärisee ja kävelee kumarassa, kun sillä on kylmä (`P.cold`) eikä se tee mitään muuta. Myrskyssä käsi nousee välillä kasvojen eteen. **Salama** säikäyttää (`gesBolt`). Vain ulkonäkö.
- **Moninpeli:** eleet kulkevat tilan lippubiteissä 27–30 (`GS_COLD`, `GS_WAKE`, `GS_BED`, `GS_TOUCH`), ei uusia viestejä.
- **Intron äänet** (8 kpl, CC0) omassa kansiossa `sounds2/intro/`, kutsu aina `introSnd`. Poisto: `sounds2/intro/POISTO.md`. Paikkamerkit käyttäjän äänille: `sounds2/tarina/`.

### v4.84 = m0.42 (26.12.) – Gigan karvat ja kaulat luonnollisiksi, neljä uutta pomoa
Käyttäjä: "kun eläimet tai hirviö kääntää kehon osaa niin tulee rumia elementtejä: pitkät karvat nousee pystyyn, selässä piikki … tee gigassa bosseille luontevammat uudistetut ulkonäöt, vain hieman nykyisen ulkonäön vaikutteella".
- **Kaula taipuu** (`skNeck`): ennen koko kaula kääntyi jäykkänä ja tyvi nousi selästä kyttyräksi. Nyt tyvi pysyy rungossa ja kaula kaartuu.
- **Karvat ja riekaleet roikkuvat** (`mgS` + `SK_HANG`): säikeen kärki putoaa alaspäin, vaikka raaja nousee. Turkki on siloisempi ja karjun harjas matalampi (KORJAUKSET 341).
- **Pomot muotoiltu kokonaan uudelleen** (`js/gigaboss.js`, KORJAUKSET 342): Kalmanvartija = vuoresta noussut kivijätti riimupaasineen, Jäätär = pakkasen kuningatar huurrehiuksineen ja jääpuikkokruunuineen, Kalmaherra = kuivunut kuningas sarvineen, turkishartioineen ja ruostuneine miekkoineen, Aarnihirviö = juurista kasvanut metsän vanhin. Vanhasta jäävät silmät, hehkun syke ja teemavärit. Kovareunaiset hohtopallot pois, aavekallojen tilalla oikeat kallot.
- 84 000–107 000 kolmiota pomoa kohti tietokoneella, puhelimessa karkeampi ruutu (`ph`). Osumat, iskut ja nopeudet ennallaan.
- **Haava ei enää mene rikki** (KORJAUKSET 343): vika oli Gigassa jo aiemmin.
- Testit: `tools/mallitesti.mjs` uudet osat `kaula` ja `pomot`. `vaihtotesti` ohittaa malliin jäävän käyttämättömän kuviotiedon `mgK`.
- Testitulokset lopullisella pelikoodilla: tarkistus, osatesti, puhdastesti, mallitesti (myös puhelin), vaihtotesti, megatest, zfight, kriittinen, full157, asetustesti, nettest, netfps (myös Giga ja molemmat suunnat), bktest ja nettauko kunnossa. `netfps` GIGA=2 SUUNTA=2: vedenläiskytys jäi kerran neljästä näkymättä ajoituksen takia. `seedtest`: vanha tunnettu huomio (kartta 1, siemen 777777). Nopeutta ei mitattu oikealla puhelimella.

### v4.83 = m0.41 (26.12.) – Grafiikka-asetukset selkeiksi, Gigan tarkat mallit puhelimeen
Käyttäjä: "grafiikan asetukset vieläkin hyvin epäselvät, tee paremmat … katso että kaikki haluamani pelissä ja puhelinversiolla".
- **Grafiikka-sivu neljänä kohtana:** 1 Laatu (esiasetus, selitys, omat muutokset, rasitus), 2 Ulkoasu (kortit), 3 Sujuvuus (`SMO`), 4 Säädä itse (`stepRow`-säätimet: vasen kevyin, oikea hienoin, viiva radalla = esiasetuksen arvo).
- **Yksi asia yhdessä kohdassa:** Sujuvuus korvaa kytkimet Automaattinen säätö ja Ei optimointia. Korjasi samalla High–Ultran säädön (KORJAUKSET 339).
- **"Custom" pois:** lähin esiasetus ja muutokset nimeltä (`presetNear`), esim. "High + 2 omaa", ja nappi, joka palauttaa esiasetuksen.
- **Tarkat säädöt:** osiot aiheittain kahdessa sarakkeessa (`SET_GRP`), muutettujen määrä osion otsikossa, väripallojen selitys, sivu avautuu aina ylhäältä. Giga ja kuvaefektit kaikki päälle / pois on nyt täällä.
- **Puhelin:** Gigan tarkat esineet, leirit, portit, riimukivet, haarniskat ja vaatteet mukaan kevennettyinä (`mgLite`, KORJAUKSET 340).
- **Toivelista käyty läpi puhelintilassa käynnissä olevassa pelissä:** vasara, realistiset animaatiot ja kuolema, tarkat mallit, portin renkaat, tähtitaivaat, usva, lumi, ulottuvuuden valot, musta lataus, vedenalainen sumu, mallien tarkkuus ja lisäoptimointi.
- **Testit lopullisella koodilla:** tarkistus, asetustesti (uusi: oikeat painallukset hiirellä ja sormella), nettest, netfps (myös Giga ja molemmat suunnat), bktest, nettauko, puhdastesti, mallitesti (myös puhelin), vaihtotesti, full157 (6 karttaa), osatesti, kriittinen (13 osaa), megatest ja zfight kunnossa. `seedtest`: vanha tunnettu huomio (kartta 1, siemen 777777, rune3 varapaikassa). Nopeutta ei mitattu oikealla puhelimella.

### v4.82 = m0.40 (26.12.) – Esiasetusliukurin animaatiot paikalleen, asetusten tarkistus
Käyttäjä: "preset sliderissä animaatiot väärässä kohdassa, tarkista pikaisesti asetusten toimivuus ja ajankohtaisuus".
- **Liukuri:** hiukkaset, nuppi ja tason nimi samaan kohtaan tietokoneella ja puhelimessa (`pvPos`, KORJAUKSET 338). Kaikkien liukureiden nuppi keskelle.
- **Toimivuus:** jokainen Grafiikka- ja Tarkat säädöt -sivun valinta muuttaa asetusta, ja kaikki 8 esiasetusta näkyvät valinnoissa oikein. Selitteiden tasot (esim. "High+ ja Ultra") vastaavat esiasetuksia.
- **Tekstit ajan tasalle:** esiasetuksen selite kertoo, mitä se ei muuta; profiilin selite: ulkoasun taso vaihtuu vain korteista; metrirajoissa näkyy Mallien tarkkuuden kerroin (`mdN`); vanhat Extra-grafiikan polut ja nappien nimet korjattu (myös OMINAISUUDET).

### v4.81 = m0.39, iso versio 4.0 (25.12.) – Gigan animaatiot ja mallit, yöt, lumi, lataukset, asetukset uusiksi
Käyttäjä: "iso päivitys". Valinnat kysyttiin ennen työtä: vasara tiukasti vyölenkissä, kolme animaatiotyyliä (oletus realistinen), lataus kunnes on valmista, kaikki yhteen PR:ään.
- **Animaatiot (`js/gigaanim.js`):** `SET.anim` auto / off / soft / real / film (`AN_N`). Lisäys pelin oman asennon päälle juuri ennen piirtoa (`anPose`) ja pois heti sen jälkeen (`anRest`), joten osumat, törmäykset ja verkko eivät näe sitä. Sama koodi omalle hahmolle, muille pelaajille ja olennoille; jokainen näkee oman valintansa.
- **Mallit (`js/gigamodel.js`, `js/gigasite.js`):** leirit, työpisteet, huonekalut, rakennukset, rauniot, riimukivet, kyltit, löytökohteet ja portit. Osat merkitään `goTag`/`goSt`-merkinnällä, malli taulukossa `GQ_T`. Törmäykset ennallaan.
- **Puut:** saumaton tarkkuus puu kerrallaan (megaforest.js), kaukana kevyempi portaittain ilman lisää piirtokutsuja.
- **Mallien tarkkuus `SET.mdl` (`MDL_O`, `mdlK()` gigaperf.js):** yksi kerroin kaikkeen: puut, kivet, kasvit, rakennukset, olennot, maasto, varjot. Tiheimmässä metsässä (Medium+ ja Giga) Kevyt 2,4, Normaali 3,3 ja Paras 7,7 miljoonaa kolmiota, piirtokutsuja sama määrä (478–494). Ei kuulu esiasetuksiin.
- **Ei optimointia `SET.noOpt`:** kaikille, myös moninpelissä (ennen vain DEV).
- **Asetusten rakenne:** kaksi sivua. **Grafiikka** = esiasetus, ulkoasun kortit, lisäoptimointi, rasitusmittari ja kymmenen tärkeintä (`SET_MAIN`). **Tarkat säädöt** = kaikki muu 11 osiossa (`SET_ORD`), haku ja Gigan osat. Extra- ja Mega-välilehdet poistuivat. Jokainen asetus on täsmälleen yhdessä paikassa (tarkistusrivi).
- **Lataukset (gfxload.js, main.js):** ulottuvuuteen ja ulos musta ruutu, kunnes mallit ja pinnat ovat valmiit ja ruudun aika tasainen (enintään 60 s). Uuden maailman ilmakuva piirretään kerran etukäteen latausruudun takana (`ldViews`), joten kuvan aikana ei käännetä mitään. Valikossa vaihdetut asetukset valmistuvat taustalla.
- **Yöt (`js/giganight.js`):** kuusi tähtitaivasta (`GN_SKY`), usvakuviot alueittain (`GN_FOG`, `GN_BIO`), tähdenlennot. Yö valitaan päivän numerosta, joten kaikilla on sama. **Lumi** `flags.snw` peittää koko maailman Megassa ja Gigassa ja sulaa 1–3 päivässä; katon alla ei lunta. **Portit:** vaalea sumukasa pois Gigassa, tilalla hehku.
- **Kaukavalot (`js/gigalight.js`)**, KORJAUKSET 333. **Veden alla** näkyy 6–13 m (ennen 9–30 m, kaikilla grafiikoilla), ja Gigassa kuva pehmenee etäisyyden mukaan.
- **Vasara** vyölenkissä heilurina (`HAM_BELT`, `hamSwing`), KORJAUKSET 334.
- **Huomaamaton optimointi:** pistevalot vain osuville pikseleille, KORJAUKSET 335. Prosessorin osuus on jo pieni (1,2–1,7 ms ruudussa), joten sitä ei muutettu.
- Korjattu lisäksi: KORJAUKSET 328–332, 336 ja 337.
- **Testit lopullisella koodilla:** tarkistus, nettest, netfps, bktest, nettauko, puhdastesti, mallitesti (myös puhelin), vaihtotesti, full157, osatesti, kriittinen (13 osaa), megatest ja zfight kunnossa. `seedtest`: vanha tunnettu huomio (kartta 1, siemen 777777, rune3 varapaikassa).
- Mittaukset on tehty ohjelmallisella piirrolla. Oikean näytönohjaimen kuvamääriä ei ole mitattu.

### v4.80 = m0.38 (25.12.) – kriittiset testit ja kestävyys
- Käyttäjä: laajat testit, korjaukset ja suunnitelma toisesta saaresta; sitten "aivan uusien alueiden laajat testit ja kriittiset testit".
- **Uusi testi `tools/kriittinen.mjs`** (13 osaa): vioittunut tallennus, selaimen tila täynnä, tavaroiden monistuminen, satunnainen syöte, kuolema joka tilassa, rikkinäiset verkkoviestit isännälle ja vieraalle,
  koko eteneminen kierroksille 1–8, pitkä pelaaminen, html nimissä, oikea sivun lataus + varmuuskopio, näytönohjaimen katkos, outo ruutuaika. Tulostaa `KRIITTINEN OK`.
- **Korjattu:** vioittunut tallennus (`svClean`, KORJAUKSET 325), verkkoviestien tarkistukset (`netPosOk`, `netDictSafe`, 326), katoavat kirjaimet tekstikentissä (`selLater`, 327), tarkistusrivi Chromium 159:lle (324).
- Tavaroiden kirjanpito, kuolemat, kierrokset ja täysi tallennustila olivat kunnossa ilman muutoksia.
- **Suunnitelma** `docs/UUSI_SAARI.md` (ei toteutettu).

### v4.79 = m0.37 (24.12.) – olennot vaihtuvat aina kokonaan, mallit valmistuvat taustalla
Käyttäjä: "osa eläimistä oli vanhoilla tekstuureilla … uuden karjun pää syömisasennossa ja alaspäin erillisenä … mallit todella vaihtuu … reaaliaikaisesti ja alkaa jo latautumaan".
- **Vika oli pysyvä, ei sattuma** (KORJAUKSET 318): syntyvä olento sai vain uuden pään. Korjattu, ja syntyvä olento saa uuden mallin heti ensimmäisessä ruudussa.
- **Kaikki tai ei mitään:** `skPlan` → `skOn`. Mega-tarkennus samoin olento kerrallaan (`mgUnitOne`, KORJAUKSET 320).
- **Taustatyö** (KORJAUKSET 319): 26 olentolajin mallit 1–3 säikeessä, `megaBg` valikossa ja tauolla, `ldMega` latausruudussa ("Valmistellaan grafiikkaa… x %", enintään `LD_MG_MAX` 20 s). Tila prosentteina Mega-sivulla (`megaDone`).
- Mallit ovat kärki kärjeltä samat kuin ennen (vertailtu kaikki 26 lajia). Uusi malli näkyy koko piirtoetäisyydellä (ennen 80 m).
- **Latausruudun vinkit** `js/ldtips.js` ("Tiesitkö?"): 84 vinkkiä, joista 63 kaikille ja loput vasta, kun pelaaja on itse kokenut asian (`hmo_ldt`: kala, kela, pata, moninpeli, ensimmäinen ulottuvuus, pomo, voitto, kierros tai taso). Perusvinkissä ei mainita myöhempää sisältöä (`LDT_SPOIL`).
  Vieraalle ei merkitä isännän maailman pomoja eikä ulottuvuuksia. Sama vinkki ei toistu ennen kuin 45 muuta on näkynyt. Vaihtuu 7,5 s välein, palkki ei liiku. Uusi vinkki: varmista sääntö koodista tai OMINAISUUDET-tiedostosta.
- **Puhelimen napit** (KORJAUKSET 321): ohuet napit, 34 px kosketusalue, symbolit keskellä, nimi ja Pyyhi samalla rivillä ilman emojia, valintalistoissa oma nuoli ja lyhyemmät tekstit.
- **Lisäoptimoinnin nimet (käyttäjä: "voi luulla että toisinpäin"):** nimi kertoo optimoinnin määrän: Pois, Hyvin vähän, Vähän, Jonkin verran, Paljon, Hyvin paljon, Suurin (`MGO_N`). Alla palkit Kuvan tarkkuus ja Pelin nopeus liikkuvat vastakkain (`mgOptBars`).
- **Rasitusmittari uusiksi (käyttäjä: "pienimmät ihan vasemmalla, suurimmat ihan päähän, kohtia tosi monta, ottaa kaiken huomioon"):** `gfxCost(S,L)` laskee arvioidun ajan kuvaa kohti jokaisesta asetuksesta ja näytön koosta. Mittari on paikka kevyimmän (`LOAD_LO`) ja raskaimman (`LOAD_HI`) yhdistelmän välissä,
  logaritminen (sama matka = yhtä monta kertaa raskaampi). `loadPeek` liikuttaa mittaria jo säädintä vedettäessä. Uusi raskas asetus → rivi `gfxCost`:iin ja ääriarvo. `mgV(k,S,l)` laskee saman kaavan muillekin asetuksille. Painot viritetty piirtoaikojen mittauksesta (ohjelmallinen piirto 640 × 360, vain suhteet, ei oikean koneen lukuja): Low 1 ×, Medium noin 7 ×, Ultra noin 13 ×, Ultra + Giga noin 27 ×; varjot, pintakuviot ja kuvaefektit olivat arviossa liian kevyitä. Low-esiasetus on noin 5 %, koska käsin saa vielä kevyemmän.
- **Filmirae pimeyden mukaan:** `grK` (shaderfx.js) – pimeässä täysi, valoisassa 35 %, liukuva koko kuvan kirkkaus samasta 2×1 tilasta kuin silmien sopeutuminen.
- **Grafiikan vaihto kesken pelin (käyttäjä: "ongelma tulee siinä jos grafiikkoja muuttaa pelin aikana … pyörivä latausanimaatio"; KORJAUKSET 322):** arvaus oli oikea. Korjaus `mgWait`, ja uusi `js/gfxload.js` (`GLD`): `applyGfx` → `gldMark` ottaa vanhan kuvan talteen, peliin palatessa perinteinen latausrengas (näkyy vasta, kun lataus on kestänyt 0,8 s),
  lataus `GLD_MS` 70 ms ruudussa (tavallisesti 3–14), varjostimet `ldCompile`, enintään `GLD_MAX` 25 s. Yksinpelissä maailma seisoo odotuksen ajan (`gldHold`, main.js `worldStep`), moninpelissä ei: pieni rengas ja `GLD_MS_NET` 22 ms. Uusi kuva häivytetään esiin. Käyttäjä: "hyvin yksinkertainen ja perinteinen ja vain tarvittavissa kohdissa" → riimukehä ja prosentit poistettu; sama rengas (`spinOn`) näkyy mustan päällä, jos siirtymä luolastoon tai ulottuvuuteen kestää (`fadeTo`). Rengas on css-muunnos, joten se pyörii, vaikka peli jumittaisi.
  Vain asetukset `GLD_KEYS` ja Mega-taso laukaisevat sen; uusi malleja tai pintoja vaihtava asetus → lisää listaan.
- **Pitkä lataus ei katkaise moninpeliä (käyttäjä: "ulottuvuuteen astuminen voi kestää 10 s … ei kai potki ulos"; KORJAUKSET 323):** riski oli todellinen, raja oli 10 s. Nyt `NET_DROP_T` 20 s, ja pitkä lataus ilmoitetaan etukäteen `netBusy(s,dim)` → `{t:'bz'}`: muut odottavat enintään `NET_BUSY_MAX` 60 s.
  Kutsut: `fadeTo` (45 s), isännän `ndLoad` (45 s), grafiikan vaihto (30 s). Uusi pitkä lataus pelin aikana → sama kutsu ennen sitä. Ulottuvuuteen siirtyvään vieraaseen ei osu mikään latauksen aikana. Vieras näkee viestin, jos isäntä on hiljaa yli 4 s. Testi `tools/nettauko.mjs`.
- **Low + Giga "outo ympyrä" (käyttäjä):** pintakuvio loppui jyrkkään renkaaseen. Nyt pitkä, aaltoileva liuku, jossa kuvio sumenee ennen katoamistaan (`mF`/`mFb` mega.js), ja Mega ulottuu Lowllakin vähintään 22 m päähän.
- **Ruoho kauemmas Megassa ja Gigassa (käyttäjä):** Gigan kasvien säde 1,5 × (`mgV R`), jokaisella kasvilla oma alkuetäisyys (`goD`, `GO_THIN`), joten ne harvenevat ilman reunaa ja nousevat maasta pehmeästi. Tavallinen ruoho +35 % vain, kun Mega on päällä (`grassGen` `mgK`).
- Testi `tools/vaihtotesti.mjs` (sama asetus suoraan ladattuna ja kesken pelin vaihdellen → täsmälleen sama näkymä).
- Testi `tools/mallitesti.mjs` (osat vaihto, synty, valikko, vara; `MOB=1`), moninpelin rivi `netfps.mjs GIGA=1`.

### v4.78 = m0.36 (24.12.) – metsän optimointi, 7 astetta, hyvin yksinkertaiset asetukset, kevyet kuvat, pororeki
- **Metsä Mega- ja Giga-grafiikassa (`js/megaforest.js`, käyttäjä: "optimoi rasittavia alueita kuten metsät, lehtien epätarkkuutta jos kaukana ja muita puita paljon edessä"):** syy raskauteen oli, että koko 70 × 70 m ruutu vaihtui tarkimpaan malliin, kun yksikin puu oli lähellä.
  Nyt tarkkuus valitaan puu kerrallaan (hi → mid → far → xf), sivuilla ja takana olevat jäävät pois, ja muiden puiden taakse jäävä puu piirtyy kevyempänä tai jää pois (`mfCover`/`mfSee`, raja `mgV('X')`). Kaukaiset lehdet pehmenevät (`uGvB`, `mgV('Y')`). Uudet kaukaisimmat mallit `gvXf` (tiivis ydin + muutama kortti).
  Mittaus tiheimmässä metsässä, ohjelmallinen piirto 960 × 540 (suhteet, ei oikean koneen lukuja): High + Giga 7413 → 2822 ms ja 4,66 → 1,43 milj. kolmiota; High + Mega-mallit 2496 → 771 ms; Low + Giga 2006 → 583 ms. Kuva lähes sama. Laskenta noin 0,6 ms, vain kun kamera liikkuu.
  Mallit tehdään valmisteluvaiheessa (`mfPre`), jottei liikkeessä tule nykäystä. **VAIN KUVA:** solmut, törmäys ja säteet käyttävät alkuperäisiä ruutuja.
- **Lisäoptimointi 7 astetta (käyttäjä: "kaksi alempaa astetta lisää, nimeä uudelleen"):** Täysi, Tarkka, Tasapaino, Sujuva, Nopea, Turbo, Kevyin (`MGO_N`, `MGO_MAX` 6, omat arvot puhelimelle ja tietokoneelle). Vanhat asteet 0–4 samoilla arvoilla. Yksi liukusäädin nappien tilalla.
- **Esiasetus keventää myös Megaa ja Gigaa:** `mgPre()` lisää alhaisella esiasetuksella enintään 0,8 astetta (Low eniten, High+ ja Ultra ei mitään). Yhdistelmän pohjat `MGO_MIN`: kuvan tarkkuus ≥ 42 %, näkyvyys ≥ 55 m, hiukkaset ≥ 10 %.
- **Hyvin yksinkertaiset asetukset (käyttäjä):** välilehdet Grafiikka → Extra-grafiikka → Mega-grafiikka. Grafiikka-sivulla heti näkyvissä esiasetus, rasitusmittari ja seitsemän tärkeintä riviä (`SET_MAIN`); muut suljetuissa osioissa (`setFold`, paikat `SET_TO`, järjestys `SET_ORD`). Yhtään asetusta ei poistettu.
  Mega-sivulla vain valitulla tasolla toimivat osiot. **Rasitusmittari** (`gfxLoad`, 0–100) näyttää samalla asteikolla kaikkien kolmen sivun yhteisen arvion; ei muuta mitään.
- **Kuvat:** korteissa pikkukuvat (`metsa0s.jpg`…, yhteensä 22 kt), vertailukuvat 640 px (440 → 145 kt) vasta, kun osio avataan. Sulkiessa `setFree`: esiasetuksilla alle High ja puhelimessa koko sivu puretaan muistista, muilla isot kuvat.
- **Malmikivet Mega- ja Giga-grafiikassa ilman piikkejä (käyttäjä: "ota pois malmista piikit, ne on oudot"):** kidekimput ja rautakuutiot poistettu. Malmi on nyt kiven omassa pinnassa kiiltävinä juonina (`mgRocks` `vein`, `MG_VEIN`, varjostin `mOr`): muoto on sama sileä kivi kuin lohkareessa.
  PÄÄTÖS: malmikiveen ei lisätä irto-osia. Tavallisen pelin yksinkertainen malli, törmäys ja louhinta ennallaan.
- **Tarkistettu:** esiasetukset nousevat jokaisessa asetuksessa portaittain (tarkistusrivi).
- **Yllätys: pororeki (`juhReki`, juhla.js):** keskitalven juhlan aikaan kerran yössä lyhdyin valaistu porojen vetämä reki lentää tähtitaivaan yli 46 sekunnissa. Aika maailman kellosta, joten kaikki pelaajat näkevät sen yhtä aikaa. Ei ääntä, valoa, viestiä eikä vaikutusta peliin.

### v4.77 = m0.35 (24.12., iso versio 3.0, käyttäjän pyynnöstä) – Mega-grafiikan oma valikko, luonnolliset naisen äänet, puhelimen kosketusalueet
- **Mega-grafiikka omana välilehtenään (`js/megamenu.js`, käyttäjä: "uudelleen järjestä helpommaksi"):** neljä tasokorttia kuvineen (Tavallinen, Mega-mallit, Mega-tekstuurit, Giga; `MGM_LV`, `megaLevel(n)`), yksi napautus riittää.
  Alla avattavat osiot (`mgmSecs`): Ennen ja jälkeen (liukuri `#mgCmp`, kuvat `img/mega/`), tekstuurien paikat, Gigan lisäasetukset, Koko kuvan efektit. Osion tila ja vierityskohta säilyvät (`MGM.open`), koko rivi on painettava. Vahvistukset ennallaan.
  Kortin kuormapallo näkyy myös, kun taso on pois (`mgmDot`). Lisäoptimointi heti korttien alla. **Extra-grafiikka** tiivistetty: Vesi, Varjot, Maasto, Efektit, Automatiikka, DEV; linkki Mega-sivulle.
- **Perusasetukset vaikuttavat myös Megan ja Gigan kanssa:** Hiukkaset → Gigan hiukkaset ja kuplat (`gp`, `gbAdd`; silmät `o.keep` aina), Usva → Gigan usva (`gfMistK`), Pilvet → Gigan pilvet (`gsCl`), Valonsäteet pois → myös Gigan säteet pois,
  Ruoho ja yksityiskohdat → Gigan heinä ja aluskasvit (`goGen`, `GO.dirty` applyGfx:ssä). Vakioarvoilla kuva on sama kuin ennen.
- **Naisen äänet uusiksi (`tools/naisaani.py`, VER 5b, käyttäjä: "robottimaisuus ja filtteri kuuluu liikaa"):** ei enää äänen osiin purkavaa synteesiä, taajuuskorjaimia eikä säröä. Tilalla nauhan nopeutus 1,15 × (sävel ja ääniväri yhdessä) + Rubber Band R3 (ääniväri säilyy) lopulle,
  ja alkuperäisen äänen oma hengitys yli 2,4 kHz:n päältä. Äänen luonnollinen epätasaisuus (jitter ja shimmer) lähellä alkuperäistä; vanhassa se oli puolet pienempi. Vaatii `apt install rubberband-cli`. Äänet ovat käyttäjän omia, mitään ei ole generoitu.
- **Lisäoptimointi Megalle ja Gigalle, myös tietokoneelle (käyttäjä: "kaikki maksimilla ja sitten extraoptimointia, monta asteikkoa, ei pilaa visuaalisuutta eikä osa-alueita"):** viisi astetta Pois, Kevyt, Tasapaino, Vahva, Suurin (`SET.mgOpt` 0–4) ja oma aste viidelle osa-alueelle
  (`mgoRes`, `mgoDist`, `mgoVeg`, `mgoPart`, `mgoLight`; −1 = seuraa pääastetta). Taulukot `MGO` (puhelin) ja `MGOD` (tietokone), luku aina `mgV('…')`. **PÄÄTÖS: mikään aste ei sammuta tehostetta**, vain tarkkuus, etäisyys, määrä ja päivitystahti vähenevät (ennen puhelimen Vahva sammutti hehkun, säteet ja peilikuvan).
  Pienennetty kuva terävöitetään (`uShp`). *Etsi sopiva* (`mgAutoStart`/`mgAutoTick`) kokeilee asteita pelin aikana, kunnes tavoite täyttyy (tietokone 50, puhelin 27 kuvaa sekunnissa). Ohjelmallisessa piirrossa sama näkymä Ultra + Giga + peilikuva: 3183 → 2306 → 1682 → 1252 → 928 ms (suhteet, ei oikean koneen lukuja).
- **Filmirae uusiksi (käyttäjä: "liian kuvioista ja toistuvaa, enemmän filmirakeen näköinen"):** 24 filmiruutua sekunnissa, jokaisella oma satunnainen kenttä, suunta ja kohta (`grain`, shaderfx.js). Pehmeät rakeet kahdessa koossa näytön korkeuden mukaan, aavistus väriä, vahvin varjoissa ja keskisävyissä.
- **Hahmon vaihto näyttää hahmon grafiikka-asetusten mukaan (käyttäjä):** Mega- ja Giga-tasoilla sama tarkennus kuin pelissä (`mgOne`), kuva pelin omalla piirturilla (`lookMain`), pikkukuvat tarkentuvat yksi kerrallaan. Tavallinen peli ennallaan.
- **Puhelin:** kytkimet, valintalistat, välilehdet ja sulkuruksit olivat 14–25 pikseliä korkeita, koska valikko skaalataan (`--mobK`, `--invK`). Nyt korkeus lasketaan skaalauksen jälkeen (vähintään 34 px valikoissa, 25–32 px paneeleissa). Vain `html.mob`.
- **Yllätys: keskitalven juhla (`js/juhla.js`, 20.12.–6.1., kokeilu `?juhla=1`):** hiljainen lumisade päävalikon taustoissa ja aloituspaikkaa lähin kuusi koristeltuna 54 lyhdyllä ja tähdellä. Yksi piirtokutsu, ei valoa, ei verkkoa, ei vaikutusta peliin. Ilmoitus kerran vuodessa (`hmo_juhla`).

### v4.76 = m0.34 (24.12., iso versio 2.0) – kirkkaat päivät, tarkemmat Giga-mallit, kuplat ja puhelimen lisäoptimointi
- **Vain kuvaa (käyttäjä: "vain visuaalisia muutoksia, eivät saa rasittaa, jos eivät ole päällä"):** ilman Gigaa peli täsmälleen ennallaan (`tools/puhdastesti.mjs`, nyt kaksi osaa: `OSA=1` kytkimet, `OSA=2` paluu Hautakummusta, ulottuvuuksista ja veden alta).
- **Kirkkaat päivät (`gsKind`/`gsSunny`, gigasky.js):** neljän päivän jaksossa aina vähintään yksi pilvetön, yksi puolipilvinen ja yksi tavallinen. Arvotaan päivän numerosta → sama kaikilla pelaajilla. Sade, myrsky, usva ja Kalmannummi menevät edelle.
  Aurinko kirkkaampi (`uSn`), hiekka ja lumi eivät pala puhki. Kirkkauden nosto (`uPw`) liukuu valon mukaan; ennen se vaihtui yhdellä hypyllä.
- **Myrsky ja pilvinen sää:** kaukaiset vuoret tummuvat (`uDk` mega.js), ennen ne jäivät vaaleiksi. Sateenkaari pysyy, kunnes maa kuivuu.
- **Asetukset:** Kaikki päälle / pois ylimpänä ja paikallaan vierittäessä (`.mgHead` sticky). Lisäasetukset ryhmissä `GIGA_GRP`: Luonto ja sää, Olennot ja taistelu, Ulottuvuudet; Koko kuvan efektit omana ryhmänä.
- **Puhelimen lisäoptimointi (`SET.mgOpt` 0–3, `mgOp()`, taulukko `MGO` mega.js):** oletus pois, huutomerkki, rivi vain puhelinversiossa Mega-osion alimpana + pikanappi ylhäällä. Kevyt, Keski ja Vahva pienentävät kuvan tarkkuutta, hiukkasia, kasveja ja etäisyyksiä;
  Vahva = 30 kuvaa sekunnissa ilman hehkua, säteitä ja peilikuvaa. Vaikuttaa vain kuvaan, vain puhelimella ja vain Megan kanssa. Ohjelmallisessa piirrossa mitattu ruudun aika 2589 → 2037 → 1131 → 840 ms (suhteet, ei oikean puhelimen lukuja).
- **Liekit (`js/gigaflame.js`, `GFL`, käyttäjä: "liekistä hieno ja tosi optimoitu, kaikissa palavassa, myös ruokapadassa, ja kivet nuotion ympärillä"):** nuotio, grilli, keittopata, soihdut, tulimaljat, uunien suut, tulinuolet, tulilinjat ja palavat.
  Yksi piirtokutsu kaikille (instanssit, enint. 96 lähintä), muoto varjostimessa kahdesta kohinanäytteestä; prosessorilla alle 0,1 ms kuvaa kohti luolassa, jossa on yli 100 liekkikartiota. Kielet irtoavat kärjestä, tuuli ja juoksu taivuttavat. Pelin kartiot jäävät paikoilleen
  (`layers` 0 = ei piirretä), niistä luetaan paikka, koko ja syttyminen → uusi liekki `MAT.flame`-kartiosta toimii itsestään (`gflSee`, `mgScan`). Ympärillä lohkotut kivet, halot, tuhka ja hehkuva hiillos, valurautapata (`goTag`, gigaprop.js `GQ_T`).
  Tulen valo ei polta kuvaa puhki keskipäivällä (`gflDay`); yöllä ja luolissa valo ennallaan.
- **Haarniskat ja jouset (`js/gigaarmor.js`, `GAR_T`, käyttäjä: "päätä muokataanko Hiiden panssareita giga/mega-grafiikoissa"):** päätös: kyllä, omat Giga-mallit kaikille viidelle haarniskalle, käsille ja jousille. Ennen Giga vain pyöristi vanhat muodot (Hiiden kypärä oli sileä pallo).
  Osat merkitään mallin rakentajassa (`tg`/`shell` models.js → `geometry.userData.goA`), `goRefine` vaihtaa muodon, `mgRestore` palauttaa. Yksi muoto per osa kaikille pelaajille. Enintään noin 38 000 kolmiota (tavallinen peli ennallaan, puhelimessa kevyt malli). Nahan rakeet pienemmiksi (ennen kuin mukulakiveä).
- **Kankaat ja kädessä pidettävät (`js/gigacloth.js`, käyttäjä: "käy kriittisesti mallit, pelaaja, kilvet, kankaiden realistisuus"):** paidan, hihojen ja housujen laskokset siellä, missä kangas kerääntyy (`gcWr`, `gcFold`: vyö, vyötärö, kainalot, kyynärtaive, polvi), villa ja karhuntalja suortuvina (`gcTuft`, 3 kolmiota kukin),
  viitta laskostuu ja kultareunus seuraa sitä (`GC_CAPE`), neulepipo, huivi ja rengaspaita saavat oman kuvionsa (`SK_HAT`). Kulho, vesi, kirja, naruvyyhti, nuija, soihdun rievut, kilven laudat, kahva ja hihna. Paljas hahmo noin 38 000 kolmiota (ensimmäinen versio 68 000).
- **Kaikilla asetuksilla (malliviat):** vasaran pää 90° ympäri eli lyönnin suuntaan (vyöllä sivulle kuten ennen), kalakirjan kansi ylöspäin ja kirja sormien edessä, kulhon reuna ei ranteen läpi, kilven saumat päättyvät vanteeseen, veden väri tummempi.
- **Kuplat (`js/gigabub.js`, `GBU`):** 1–2 cm ja pienempiä, nousevat sivuille huojuen, pinnalla poksahtavat pieniksi renkaiksi; uijien, olentojen ja veteen hyppäävän ympärillä, myös muilla pelaajilla.
- **Tarkat mallit (`js/gigaprop.js`):** arkut, tynnyrit (laudat, vanteet, niitit), kaiverretut kivipinnat `goRelief`, sängyn tekstiilit. Vain tietokoneella; puhelimessa vanhat mallit.
- **Materiaalit:** kiiltävä metalli, kristallin sisäiset halkeamat, nahka, vahattu puu, luu ja suomut (`mPr` mega.js); merkintä `userData.mgM`/`ico`. **Suolammet** (`goNature.lampare`): repaleinen ranta, sammal, sara, lumpeet, heijastava pinta – ennen tummia täpliä.
- **Optimointi (kuva sama):** nollapainoiset kuvionäytteet ohitetaan (~6 % nopeampi), tarkka puu vain kun sellainen on oikeasti alle 26 m päässä (`mgNear`), kaukana Gigan omat puut vanhojen pallojen sijaan (`im.userData.gF`), ruutujen tarkistus joka 3. kuvassa.
- **Moninpeli (käyttäjä: "jos toinen tekee, minun pitäisi nähdä efekti"):** `gaSee` tekee toisen pelaajan toimintoäänestä myös sirut, lastut, mullan, kipinät ja roiskeet, `gaSeeHit` veren tai sirut toisen osumasta olentoon, `gfiLevel(paikka)` tasonnousun. Ei uusia verkkoviestejä.
  Testi `GIGA=2 [SUUNTA=1|2] node tools/netfps.mjs`: 12 toimintoa molempiin suuntiin + pomon alueisku.

### v4.75 = m0.33 (24.12., iso versio 2.0) – Gigan taisteluefektit
- **Käyttäjä:** "visuaaliset efektit ja partikkelit, esim. taistelussa, pomotaistelussa, kaikki, Giga-grafiikoissa, ota kaikki huomioon". Oma kytkin `gigaFx` (Uudet taisteluefektit) Giga-rivin alla; ilman Gigaa peli täsmälleen ennallaan.
- **Uusi tiedosto `js/gigafight.js` (`FT`, `ftOn()`):** koukut pelin omissa funktioissa (`bleed`→`gfiHit`, `slamZone`→`gfiSlam`, `shockwave`→`gfiShock`, `spikeLineAt`→`gfiLine`/`gfiSpike`, `warnRing`→`gfiWarn`, `fireLineAdd`→`gfiFireLine`,
  `bossRoar`→`gfiRoar`, `bornStart`→`gfiBorn`, `addXp`→`gfiLevel`, `hitMarker`→`gfiCrit`) ja luetut tilat (`m.act`, `projs`, `P.atk`, `o.sg`). **Moninpeli:** jokainen kone laskee itse, ei verkkoviestejä – vieraan nuket ja muiden pelaajien lyönnit näkyvät samoin.
- **Tavallinen taistelu:** aseen vana metallin mukaan, kynsien kaari, osuma aineen mukaan (veri, luu, kivi, jää, usva, mahla), torjunnan kipinät, pääosuma, nuolen vana ja iskeytymä, tulinuoli ja palojälki, palaminen hiukkasliekkeinä (tulikartiot piilossa, `FT.hid`), kuolema aineen mukaan, tason nousun riimukehä.
- **Pomot:** jokaisella oma aine `FT_EL` (kivi, jää, kalma, aarni): voima kerääntyy käsiin ennen iskua, alueiskun halkeamat, maapiikit lohkottuna kivenä, kivisade ja lohkareet, ryntäyksen pöly ja vana, riimukehä novan alla, tulilinja, raivo, nousu ja kuolema. Paineaalto taittaa kuvaa (`uSw` mega.js).
- **Reiluus (päätös):** pelin varoitusrenkaat ja alueiskun reuna näkyvät aina samankokoisina ja yhtä kauan; halkeamien säde = vahinkosäde; tulilinjan kartiot jäävät näkyviin, koska linja tekee vahinkoa.
- **Kalmanvartijan kuolema ulkona:** Gigassa pelin valot vaimennettu (`ga` effects.js), ettei kuva pala valkoiseksi. Tavallisessa pelissä ennallaan.
- **Hiukkaslajit 11–13** (osumatähti, juova lentosuuntaan, liekin kieleke), `GP.N` 700 → 1200. Testit: tarkistus 2 uutta riviä, puhdastesti taistelulla (7 lisäasetusta).

### v4.74 = m0.32 (23.12., iso versio 2.0) – Giga: uudet olennot, kohteet, vesi, sää ja ulottuvuudet
- **Käyttäjä:** miekka oikein päin, veden välähdys pois, uudet realistiset hiukkaset, omat mallit kaikille olennoille ja kohteille, sää, vesi ja ulottuvuudet uusiksi, isoimmille muutoksille omat asetukset. Kaikki uusi vain Gigaan;
  **perinteinen peli ei saa muuttua eikä mikään jäädä päälle.** Säännöt, törmäykset, osumat ja määrät samat (megatest), moninpelissä Giga ja Low samassa pelissä.
- **Asetukset (Giga-rivin alla, `GIGA_SUB`, `gigaOn(k)`):** `gigaMobs` olennot, `gigaObj` luonto ja kohteet, `gigaWater` vesi, `gigaWx` sää, `gigaRealm` ulottuvuudet (oletus päällä, näkyvät vasta Gigassa), `gigaRefl` peilikuva (pois).
- **Uudet tiedostot:** `js/megamobs.js` (olentojen mallit `skAnimal`/`skHuman`…, muotoilija `skKit`, vanha malli palaa `skAllOff`), `js/gigafx.js` (hiukkaset `gp`, silmät `geOn`/`geTick`, sää `gfWeather`, vesi `gfWater`, ulottuvuudet `gfRealm`,
  **kaikki pois `gfOff`**), `js/megaobj.js` (laatikot lohkotuksi kiveksi ja veistetyksi puuksi `goRefine`, kasvit `goPlants`, ulottuvuuksien yksityiskohdat `goRealm`).
- **Sää:** pinnat kastuvat ~35 s ja kuivuvat 2–4 min (`GX.wet`), lätäköt ja norot, lumi- ja huurrepeite, aamu-usva, lehdet, siitepöly, tulikärpäset, revontulet; sateenkaari hillitty (käyttäjä: "ei niin näkyviksi", vahvuus 0,13).
- **Ulottuvuudet (käyttäjä: vaaleat liikkuvat sumut pois, realistisempi ja pelottavampi):** vaaleat sumupallot piilossa Gigassa, tumma lattiausva, vilkkuvat silmäparit, ohi liukuva varjo, katosta variseva pöly, veri- ja kynnenjäljet, ketjut, juuret, seitit,
  jääpuikot; värisävy ulottuvuuksittain. Kuvankäsittely nostaa varjoja (`pow .74`), ettei peli muutu liian pimeäksi: kirkkaus on tavallisen pelin tasolla tai vähän alle.
- **Optimointi (mitattu, ei näkyvää muutosta):** Gigan omat laskut 0,1–0,3 ms ruudussa. Olennon mallin rakentaminen pilkottu (`sculpt` on generaattori, `SK_MS` 5 ms/ruutu): pisin nykäys 231 → alle 20 ms, Kalmanvartijan malli valmis noin 2 s:ssa.
- **Aurinko:** Gigan valonsäteiden kehä pienempi (`MG_RAY_K` 1,5 → 0,68), taivas ei pala puhki. Puupinnat harmaampia ja suorasyisiä (ei oranssia aaltoa), liekin reuna repeytyy, sadepilvet pehmeitä.
- **Vesi (kaikki tasot):** kamera ei jää aaltoon (`camWaterSide`), pinta alhaalta osin läpinäkyvä. Giga: valon kuviot pohjassa, valokeilat, merenpohjan kasvit, vaimeneva väri syvyyden mukaan.
- **Juoksu:** kädet kuten ennen hahmomalleja, 5 % uusista piirteistä jäljellä (`ARM_RUN` .936, `ARM_OUT_R` .04). **Miekka:** terä ja väistin pystyyn, vahinkoalue ennallaan.
- **Puut ja kasvit (`js/gigaveg.js`, käyttäjä: "ei kartioita sisällä"):** oikea runko ja oksat, joihin havu- ja lehtioksat piirretään leikattuina kortteina yhdestä kuviosta (`gvTex`, 4 × 2 ruutua, tehty koodilla). Tasot hi/mid/far/shd/fall, kaatuva puu
  pudottaa samat oksat (`gvBranch`). Saniaiset, heinä, mustikka ja sammal samoista korteista. Törmäys ja koko kuten ennen.
- **Taivas (`js/gigasky.js`, tila `GSK`):** pilvikerros ja yläpilvet säätilan mukaan, iltarusko, haarautuva salama pelin salaman paikkaan (`gsBolt`), pilven sisäinen välähdys. `gsMood` laskee päivän, kellonajan, pilvien, usvan ja märkyyden mukaan
  säteiden määrän (`mood.ray` 0–1,5: Gigan säteet ja metsän valopylväät) ja valon sävyn (`mood.gr`). Yöllä kerroin 1, ettei pimeys muutu.
- **Toiminnot (`js/gigaact.js`, `GA`):** vedessä renkaat (varjostimen `uRg`, 14 kpl), sadepisaran renkaat, läiskähdys, vana ja valuminen; sirut, multa ja kivet pomppivat ja jäävät hetkeksi; veri roiskuu, kuivuu ja huuhtoutuu; puu pudottaa neulaset ja
  nostaa pölyn; laskeutuminen, juoksupöly, hautakivi. **Moninpeli:** luetaan paikat, jotka jokainen kone tietää jo → ei verkkoviestejä, muiden läiskähdykset näkyvät samoin.
- **Ulottuvuuksien muurit (`js/gigabrick.js`, käyttäjä 24.12.: "eri tiilikuviot, kosteaksi, tiheästi, oikea mittasuhde, hieman muodolta 3D, hitbox sama"):** jokaisella oma ladonta `GK_ST`: Hautakumpu luonnonkivi 44 × 20 cm, Routaluola
  lohkottu harkko 52 × 23, Kalmankammio poltettu tiili 28 × 9, Aarnihauta sammaleinen kivi 40 × 19; lattiassa laatat. Syvyys varjostimessa (näkösäde `gkH`, 18 askelta, puhelimella 9; häipyy 9–17 m), joka kivellä oma korkeus, kallistus, sävy ja lohkeamat;
  kosteus, norot ja vesi lattian saumoissa. `gkLoose` työntää osan tiilistä 1,5–5 cm ulos (sama ladonta prosessorilla `gkCell`). Lohkareet ja tippukivet uusiksi (`gkGeo`), uloskäynti elävänä valona (`gkPortal`).
  Kirkkaus mitattu samoista paikoista Gigalla ja ilman ja tasattu (`GK_ST` viimeinen luku). Materiaalimerkintä `userData.mgB` (1 muuri, 2 lohkare, 3 tippukivi) ei muuta tavallista peliä.
- **Testit:** uusi `tools/puhdastesti.mjs` (Giga päälle ja pois 10 tilanteessa × 6 lisäasetusta → näkymä kohteittain täsmälleen ennallaan). **Päätös:** aja aina, kun Gigaan lisätään jotain.

### v4.73 = m0.31 (23.12., iso versio 2.0) – veden peilikuva omaksi asetukseksi
- **Käyttäjä:** veden peilikuva erilliseksi lisäasetukseksi Giga-valikon alle. `SET.gigaRefl` (oletus pois, `MEGA_X`), rivi `gigaSubHTML` Giga-rivin alla vain Gigan ollessa päällä, `gigaReflSet`; pois = `mgReflRender` ei piirrä ja puskuri vapautuu.
  "Kaikki BETA-asetukset päälle" kytkee myös tämän. Uusi Gigan lisäasetus → sama rivilaatikko.

### v4.72 = m0.30 (23.12., iso versio 2.0) – realistinen Mega
- **Käyttäjä:** kuvassa maan kuvio toistuu ja näyttää huonolta → satunnaisuutta ja tasausta kaikkiin kuvioihin; realistiset värit (ei niin vihreä), heijastukset, olennot, esineet, pudonneet esineet, hiukkaset, vaihtelevat kivet
  ja malmit muotoineen, valonsäteet. **PÄÄTÖS:** muutokset koskevat vain Mega-asetuksia (poikkeus: toiston poisto myös tavallisen pelin maasta); nopeudesta ei tarvitse Megassa välittää.
- `TILE_GLSL` (surftex.js, KORJAUKSET 279); `mgInj` uusiksi: `mgS`, luonnolliset värit `mgGrass`/`MG_GRASS`, lika koloihin, ruoste, turkin vatsa vaaleampi, taivaan heijastus `uMgTop`/`uMgHor`/`uMgGnd` karheuden mukaan.
- 22 kuviota (uudet 16 kerroskivi, 17 graniitti, 18 lohkokivi, 19 malmi, 20 karike, 21 sora). Kivet: `MG_RK` = varjostin valitsee neljästä kivilajista ja muuttaa muotoa paikan mukaan (vain ulospäin, törmäys ennallaan);
  malmi `MG_ORE` (kupari suippoina kiteinä, rauta kuutioina) + suonet kiven pinnassa. Rauniot: oma kivilaji 40 m ruuduittain (`MG_STONES`).
- Uusi `js/megafx.js`: sirut ja pisarat `mfxShard`, pehmeä savu ja kipinät `mfxSoft`, elävä tuli `mfxFlame`, pyöreä lumi, ruohon sävy; Giga: peilikuva vedessä `mgReflRender` (WATER_U `uRef*`), valonsäteet `gigaRays` (pass `ray`, `MG_RAY_K` 1,5).
  Mega-tasolla 2+ vedessä realistinen pinta (aallot ennallaan) ja metsän valopylväät 1,35 ×.
- **Reiluus mitattu:** luolan kirkkaus 10 / 10 ja yön maan kirkkaus 38 / 39 (Giga / ilman). Oma satunnaislähde `_mfR` – pelin `Math.random` ei muutu.
- Latauksen armonaika 50 → 150 s ja vieraan `rdy`-viesti (KORJAUKSET 282). Maan uuden kuvion piirtohinta mitattu: ei muutosta.
- Testien ajoitus korjattu: nettestin susirivi asettaa yön (päivällä sudet ovat rauhallisia), `rdy`-rivi odottaa latausruudun loppuun, tarkistuksen pomorivi odottaa kaikkien osien putoamisen (n. 1 % ajoista osat olivat vielä ilmassa, sama vanhassa versiossa). Taukopyyntö nollaa isännän väliajan ennen pyyntöä, ja kellon kiririvi käyttää viiden mittauksen mediaania (testikone 1–2 FPS).
- `tools/nettest.mjs`: katkaisuloki `MON` (kuka putosi, miksi, sivujen jumit) kolmen pelaajan osassa.

### v4.71 = m0.29 (23.12., iso versio 2.0)
- **Uuden maailman ilmakamera** (käyttäjä: "se kameran pyöräys ennen kun tulee hahmon luo kääntyy oudosti, ei tunnu smoothille"): syöksy kulkee kaarevaa reittiä hahmon ympäri (`introPos`: suunta,
  korkeuskulma ja etäisyys kukin pehmeästi), katse pysyy hahmossa ja horisontti suorassa. Yläkameran alkusuunta lasketaan niin, että hidas kierto päättyy hahmon taakse (`INTRO_SWOOP` .5 rad; ennen arvottu).
  Syöksy 2,6 → 3 s (`INTRO_DIVE`). Mitattu: kallistus 10° → 0°, kääntyminen enintään 47 → 35°/s, puut ja maasto vapaana kaikilla 6 kartalla. Usvakerrokset samalle reitille. KORJAUKSET 272.
- **Miekat:** terä käännetty 90° samaan tasoon väistimen kanssa (`blade(…,fl90)`, held.js; oli väärin jo ennen v4.69:ää). Keihäs, puukko, kirveet ja lapio tarkistettu, ennallaan.
- **Koivu:** mustat palkit pois, tuohen kuvio tekstuurina (`BIRCH`, `birchInj`: juovat, oksanarvet, tummuva tyvi) pystyssä olevaan ja kaatuvaan puuhun (`barkMat`) sekä tukkiin; kolmioita 24 vähemmän.
- **Juoksu:** käsien liike 20 % hillitympi eteen–taakse ja sivulle (`ARM_RUN` .756, `ARM_OUT_R` .8), muilla pelaajilla sama; ei osu selän varusteisiin (mitattu).
- **Puhelimen keltaiset pisteet intron pilvissä:** sävyn sininen kanava ei enää ylitä 1:tä, kuvio pikselitaulukkona (`cloudTexClean`). KORJAUKSET 273. Todennus oikealla puhelimella on käyttäjällä.
- **Aloituslogo** häipyy sisään 4 s tasaisesti (ennen 2,8 s); vaiheet 9,4 s ensikäynnillä ja 7,3 s palaavalla.
- **Tarkennus katseeseen (BETA):** terävä vain katsottu kohta, ei erillistä terävää aluetta pelaajan jalkojen kohdalla; lähipuoli 0,6 ×. Voimakkuuksia nyt 4 (Hento, Kevyt, Keski, Vahva): 1,4 / 2,4 / 3,8 / 6 px (ennen 6 / 10 / 15),
  tarkennus siirtyy rauhallisemmin (`uKf` 6 → 2,6 /s) ja sumeus kasvaa loivemmin.
- **Giga-grafiikka: kadonneet puut, kivet ja rakennukset** (käyttäjä): varjostimen koodiin jäi rivi `#endif}` → ei kääntynyt millään laitteella. Ei siis puhelimen hitaudesta. KORJAUKSET 275, vahti `tarkistus.mjs` + `megatest.mjs`.
- **Giga puhelimella** (`mgPh`): kaikki tarkentuu lähimmästä kauimpaan vähän kerrallaan (enintään 2 uutta materiaalia ja 1 puuruutu ruudussa), tavallinen malli näkyy uuteen asti; tarkin puumalli 14 m (muut 26 m), kuvapuskurit enint. 1 440 pistettä leveät.
- **Mega/Giga: tarkempi versio kaikille malleille** (käyttäjä): yleinen tarkennus `mgGen` niille, joilla ei ollut omaa sääntöä: hahmon keho ja haarniskat, pomojen veistetyt osat, karhu ja muut olennot, kalat, vinot rakennusosat, arkku, ahjo,
  roskakori. Särmikäs kappale → viistetyt reunat `mgBevel`, kaareva → pyöristävä nelijako `mgCurve` (terävät särmät säilyvät, ei rakoja). Kolmiot Megassa: hahmo 5 848 → 23 236, rakennusosat 25 → 84 t., olennot 122 → 439 t. Osuma-alueet ennallaan.
- **Häikäisy aurinkoon** (käyttäjä, tavallinen peli): 1,5 × vahvempi (`GLARE_SUN_A` .75, hunnut .225 / .3) ja heti oikeaan aikaan: syttyy 16–33 ms:ssa varjosta astuttaessa (ennen liukujen takia jopa sekunnin myöhässä), ei puun takana olevasta
  auringosta. Jäähdytys 4,5 → 3,5 s. KORJAUKSET 276.
- **Moninpelin lataus:** varjostimet käännetään paloina `ldCompile` (KORJAUKSET 278: hidas liittyjä putosi latauksen lopussa) ja yön nukkujat pois listalta heti aamulla (277).
- **Miekka selässä** lappeellaan myös käännetyn terän kanssa (`backPose`).
- **DEV: Kaikki optimointi pois** (`SET.noOpt`, `NOPT`, Extra-grafiikan alin rivi, vain DEV + yksinpeli): Ultra + piirto joka etäisyydeltä, ei kaukomalleja eikä yhdistämistä, varjot 350 m, ruoho 120 m
  täydellä tiheydellä, pienet kohteet 160 m. Omat asetukset tallessa (`NOPT.base`), moninpelissä menee itsestään pois. Näkymän ulkopuolista ei piirretä (ei näy). Testissä kolmioita 0,78 → 1,64 milj., piirtokutsuja 184 → 1 091.

### v4.70 = m0.28 (23.12., iso versio 2.0)
- **PÄÄTÖS: KOLME VERSIOLUKUA** (käyttäjä: "Ei sitä 2.0 versiota muuteta vaan sitä joka oli ennen 1.0 merkintää"): **iso versio 2.0** (`window.HVB`, vain käyttäjän pyynnöstä), **juokseva versio 4.70 …**
  (`window.HV`, jatkuu 4.69:stä ja nousee joka erässä) ja **moninpelin versio m0.28 …** (`window.HVM`, joka erässä). Päävalikossa ja aloitusnäytöllä vain iso versio, kaikki kolme asetusten
  alareunassa (`#setVer`). Nosto `sh tools/bump.sh 4.70 4.71 m0.28 m0.29`. Uusiin merkintöihin taas v4.xx; "online 2.0" = m0.27.
- **Päävalikon riimut** (käyttäjä) tarkasti logon keskelle: leveys ja paikka logon leveydestä (`--lgW`), ennen tekstipalstan keskellä (5 px sivussa).
- **Kävelyn kädet** (käyttäjä: "kädet ei niin heilu, aikalailla enemmän suoraan eteen–taakse, juoksussa nykyinen hyvä", "voi olla pientä tuonsuuntaista liikettä"): heilahdus 0,46 → 0,31 rad
  (`ARM_WALK` .42), sivulle enintään ~8° (`ARM_OUT_W` .16). Juoksu sama kuin 2.0:ssa (`ARM_OUT` 1.29). Sama liike muilla pelaajilla (`o.rK`). Syy muutokseen: KORJAUKSET 270.
- **Löytöarkut jäävät auki** (käyttäjä): kerran avattu ei enää sulkeudu. Sisällä jotain = kansi raollaan ja tavaraa näkyvissä, tyhjä = kokonaan auki. Näkyy kaikille ja säilyy latauksessa.
  Koskee raunioiden, arkkukivien ja kiviröykkiöiden arkkuja, hautakirstuja, ulottuvuuksien arkkuja, tynnyreitä, leirien säkkejä ja uponnutta arkkua. **PÄÄTÖS: asento luetaan suoraan
  sisällöstä `flags.fc`** (`LIDS`/`lidStage`/`lidTick` landmarks.js), ei omaa tilaa eikä verkkoviestiä. Uusi löytöarkku → `lidReg(avain, malli, laji)`. Uusi kierros sulkee tyhjennetyt itsestään.
- **Hahmon vaihto** (käyttäjä): esikatselun hahmo pyörähtää rauhallisesti (1,5–2 s, pehmeä alku ja loppu) ja jää etupuoli edessä (`lookSpin`). Jatkuva pyöriminen pois, vetämällä voi kääntää.

### Versio 2.0 = m0.27 (23.12., seuraa versiota 4.69)
- **PÄÄTÖS (käyttäjä: "muuta pelin versioksi 2.0"):** Hiidenmaa Onlinen versio on 2.0 kaikkialla (valikko, aloitusnäyttö, `window.HV`, `?v=`, versiotarkistus, moninpelin versiovertailu). Vertailut ovat vain yhtäsuuruuksia, joten pienempi numero ei haittaa.
  (Korvattu v4.70: juokseva versio jatkuu 4.xx:nä, ks. yllä.)
- **Hahmon keho** (käyttäjä: "rinta menee sisäänpäin", "selkä kulmikkaampi, levenee kolmiomaisesti", "naisella isompi rinta", "pidä yksinkertainen teema"): etupuoli ja selkä omina muotoina
  (`skRows` 8 riviä, `skFrontZ`/`skBackZ`), miehillä V-selkä, naisilla isompi rinta. **PÄÄTÖS: litteät kulmikkaat pinnat kuten kasvoissa – ei pehmeää varjostusta**, kolmioita enintään vanhan verran (288). KORJAUKSET 264.
- **Nauhat ja koristeet** (käyttäjä: "oikeassa päällekkäisyysjärjestyksessä… eikö jää kesken"): kaikki hihnat, henkselit, reunukset ja haarniskan koristenauhat yhdellä apurilla `skBand` – kulkee kehon pintaa pitkin olan yli ja ympäri; `lift` = kerros
  (asu < panssari < koriste < selkähihna). Rautahaarniskan niskasuoja suorempi ja hieman pidempi.
- **Viitta** (käyttäjä): kun haarniskassa on viitta (karhu tai kultakoriste), selkä on oletuksena tyhjä. Repussa haarniskan kohdalla nappi "Viitan päällä: ei mitään / vain kilpi / kilpi ja ase" (`CAPE_BK`, paikan kenttä `s.bk`), esineet viitan päälle, ei läpi. Muut näkevät saman.
- **Naishahmon suuäänet** (käyttäjä: "kuulostaa liikaa mieheltä… manipuloi naisen ääneksi", "vielä tuplasti tai triplasti korkeammat"): `tools/naisaani.py` muuntaa käyttäjän omat suuäänet (41 kpl) naisen ääniksi: korkeus 2–3-kertaiseksi matalissa äänissä (mmm 138 → 299 Hz,
  vihainen 99 → 328, kirous 175 → 459, kipu 235 → 501), valmiiksi korkeissa huudoissa vain hieman, ja sointi (formantit × 1,22) erikseen; rintasointi pois, kesto ennallaan. Tiedostot `sounds/naishahmo/`, manifestin `fw`/`fh`. **Aja aina `process_sounds.py`:n jälkeen.**
  Tavoitteet `GOAL` (Hz) työkalussa. Peli: `plFemBuf`/`plFemLoad` (ladataan vain, kun naishahmo on pelissä), varalla nopeutus `PL_FEM_P` 1,52. Sama ääni itselle ja muille.
- **Hytinä ja palaminen rajattu uudelleen** (käyttäjä: "hytinä 3/5 on oudon lyhyt"): työkalu leikkasi pätkät väärästä kohdasta (KORJAUKSET 269). Hytinä 5 kokonaista värinää 1,0–2,3 s, palaminen 5 huutoa (ennen 3, joista 2 lähes äänettömiä).
- **Välkkyvät pintaparit pois** (kupari- ja hiidenpanssarin pohjakuori .0115, Kilpiveikon liivin reuna, Palmikon liivin reuna): uusi kuori tai nauha vähintään 2–3 mm seuraavasta pinnasta, tarkistus `EXTRA=1 tools/zfight.mjs`.
- **Testit lopullisella koodilla:** tarkistus, zfight, megatest, osatesti, full157 (kartat 0 ja 3), seedtest, bktest, nettest ja netfps kaikki OK.
- **Pääukon kengät** (käyttäjä: "liikaa viivoja"): kolme vaaleaa nyöriä → yksi tumma nahkahihna.
- **Shader-efektit BETA** (käyttäjä: "blurraantuu muualta hieman paitsi siitä mihin katsoo… ja kaikkea muitakin"): `js/shaderfx.js`, 10 riviä Extra-grafiikan BETA-osiossa (tarkennus katseeseen, reunapehmennys, silmien sopeutuminen, liikesumennus, hehku, linssi ja pisarat, sävyt, tyylit, terävöitys, rakeisuus).
  Kaikki häipyvät päälle ja pois pehmeästi; oletus pois, vain käsin, ei esiasetuksista. Pienet napit "Kaikki päälle / Kaikki pois" (`betaAll`/`betaAsk`), kaksi varmistusta.
- **Työliikkeet** (käyttäjä: "lisää istutukselle ja maanmuokkauksille animaatiot", "animaatiot näkyy kaikilla pelaajilla oikein"): `js/workpose.js` – lapion kaivuu ja polku, kuokan nosto ja palautus, istutus/mato (polvillaan, multa taputetaan), kastelu (vesi valuu kulhosta). Ajoitus ja säännöt ennallaan.
  Muiden hahmot käyttävät samaa koodia; laji, lyönnin puoli, vuorobitti ja keihään korkeus tilan lipuissa (bitit 19–26). Muiden lyönnit (kirves ja hakku kahdella kädellä, miekka, nuija, keihäs, nyrkki) samoilla käyrillä kuin omalla.
- **Hakkuun korjaus:** ensimmäisessä iskussa kirves käväisi kehon ja pään läpi (12–17 cm, 0,05 s) → nosto alkaa lepoasennosta kaarena (KORJAUKSET 265). Mitattu: kaikki lyönnit, työliikkeet, juoksu, jousi ja 14 tarkastelua mies- ja naishahmolla.

### v4.69 = m0.26 (työkalut uusiksi, tekstuurit joka paikkaan, tekstuurien etäisyys, osatesti, 23.12.)
- Käyttäjä: "kirves ja jotkin muut työkalut tee samanhenkiset kaikista, jotkut erottuu joukosta yksinkertaisina… mutta älä muokkaa pelin yleiskuvaa" → uusi `js/held.js`: 4 kirvestä, 3 hakkua, 3 miekkaa, keihäs, lapio, kuokka, vasara ja puukko
  samalla tyylillä (kaareva terä vaalealla teroituksella, holkki, nahkaote, varren nuppi). Mitat, otteet, kuvakkeet ja arvot ennallaan. 2 piirtokutsua / työkalu, 156–298 kolmiota (`HELD_TRI` 320). Jousi ja onki saivat nahkaotteen.
- Käyttäjä: "textuurit erikseen kaikkiin paikkoihin" → Mega-tekstuurit joka pinnalle: 16 kuviota (`MG_LN`; uudet turkki, nahka, iho, jää, luu, neule, suomut, olki). Mega-osiossa "Missä tekstuurit näkyvät": 7 nappia (`SET.megaWhere`, `MG_WHERE`: maa, kasvit, rakennukset, esineet, olennot, hahmot, paikat).
  Kuviot lasketaan taustasäikeissä (`mgTexStart`, `MGT`), joten peli ei pysähdy niiden ajaksi.
- Käyttäjä: "lisäasetus optimointiin, tekstuurien piirto tai LOD… huomattavana, muuttuu presetin mukana" → Grafiikka-sivulla oma otsikko **Tekstuurit**: "Tekstuurien tarkkuus ja etäisyys" (`SET.texLod` 0–4, `TEX_LOD` surftex.js: 14 / 28 / 60 / 120 m / rajaton).
  Esiasetukset 0,0,1,2,2,3,3,4. Kauempana kuvio häipyy ja varjostin ohittaa sen laskun. Kertasiirto `SET._v` 14.
- **PÄÄTÖS (käyttäjä): BETA-grafiikat eivät mene päälle esiasetuksista** – `applyPreset` ja `xgfxAll` kulkevat `megaKeep`in läpi (tarkistusrivi v4.69 + osatesti).
- **Uusi iso testi `tools/osatesti.mjs`** (käyttäjä: "osa-alueista, joista ei ole paljon tehty varmistusta"): esineet, kalastus, työpisteet, rakennus, asetukset, valikot, mobiili, eteneminen, aika, tallennus, mega, muisti. Osat voi ajaa rinnakkain. Löysi ja korjattu:
  ruostunut avain kaatoi pelin pudotettaessa, toisella kerralla päälle laitettu Mega jätti pintoja piirtämättä (KORJAUKSET 261–262), vioittunut paikka tallennuksessa → aloituspiste.
- Muisti: olentojen omat materiaalit poistuvat Mega-listasta (`megaForget`). Kuviosauma: jaksollinen kohina (KORJAUKSET 263).
- **Aja `tarkistus.mjs` yksin:** kolmen raskaan ajon rinnalla 7 riviä (jousi, onki, tarkastelu) epäonnistui pelkän kuorman takia ja meni yksin läpi.

### v4.68 = m0.25 (kilpi kiinni selkään, moninpelin vakaus, 23.12.)
- Käyttäjä: "Miksi näyttää olevan vielä rako kilpi ja muu ja kehon välillä… jos joku iso esine on kilven takana, laita se kilven päälle eli ulkopuolelle". Järjestys nyt keho → kilpi → pitkä esine tai jousi kilven päällä.
  Kilpi sovitettu mitattuun selkään jokaisella haarniskalla (`ARMOR_BACK.sh` = [kallistus, etäisyys], `SH_BACK` keskikohta), hihna ei kulje kilven alla. Keskimääräinen rako n. 6 cm → 2 cm (jäljellä vain selän oma kaarevuus). KORJAUKSET 260.
- Vasara 3,5 cm alemmas ja juostessa ulos jaloista; uidessa tavarat hieman alemmas, jottei kilpi osu niskaan. Seisten, kyykyssä, juostessa ja uidessa ei läpimenoja.
- Käyttäjä: "Testaa moninpelin vakaus vielä ja tee tarvittavia muutoksia" → yön arvonta kaatui isännällä, kunnes joku vieras oli valvonut yön (KORJAUKSET 259). nettest hylkää nyt myös pelin sisällä kiinni otetut virheet; `LIVE=1` tulostaa etenemisen.
- Vakausajo 3 pelaajalla (liike, esineiden vaihto, vieraan sivun uudelleenlataus, yö, lähtö): paikat ≤ 0,21 m, kello ≤ 0,07 % vuorokaudesta, selkätavarat ja olentomäärät samat, reppu ja paikka tallessa, ei haamuhahmoja, isännän muisti 129 → 135 Mt.
  Kuormitetulla testikoneella (3 raskasta ajoa päällekkäin) lataava vieras putosi, koska lataus kesti yli armonajan (50 s) – ei koodivika. **Aja moninpelin ajoitustestit yksin.** `checkShaderErrors=false` ei nopeuta esilämmitystä (1,0 s molemmilla).

### v4.67 = m0.24 (uusi keho, villa ja turkis, haarniskat, selkätavarat, Mega-grafiikan reiluus, 23.12.)
- **Hiukset** (käyttäjä: "Pallomaisuuspoisehdotuksesi on hyvä lisää kaikki nää peliin"): `skSoft(X)` (skins.js) kaikille ulkoasuille. Piilossa olevat tahkot pois `skCull` → hahmo ei vanhaa raskaampi (Erämies 6612 → n. 5400 kolmiota).
- **Keho** (käyttäjä: "luonnollisempi", "kädet irralliset, venytä olkapäätä samaksi kehoksi"): vartalo, hartiat ja olkapäät yhtenä pintana `skRows`/`skShellGeo`; olkavarsi alkaa hartian sisältä nivelen kohdalta (`skArmR`/`skArmX`), joten sauma pysyy piilossa joka asennossa.
  Nivelet, pituus ja animaatiot ennallaan. `skTrim` katkaisee hihnat hartialinjaan. Hylätyt välivaiheet: viitta hartioilla, munamaiset olkapäät, irralliset kädet.
- **Vaalea villa/turkis** (käyttäjä): `skWoolGeo`/`SK_WOOL`: kaulus, hihansuut, saappaat; hupun reuna, haarniskojen kaulukset ja hihat, karhuntaljan reuna. Väri ulkoasun mukaan (`wool`).
- **Haarniskat uusiksi:** kuoret kehon omista riveistä `skShell(paksuus,y0,y1,leveysraja,levitys,etu)` → istuvat aina. Olkasuojat kehossa kiinni `armorPad` (ryhmä `f.rig`:ssä, seuraa kättä vain `PAD_X` 12 % / `PAD_Z` 25 %; käyttäjä: "heiluu liikaa käsien mukana").
- **Selkätavarat** (käyttäjä: "selkä liian täynnä", "kuokka ja lapio väärin päin", "ei saa mennä toistensa läpi", "nauha pintaa myöten", "kyykky ja uiminen"): enintään kilpi + yksi pitkä esine (viimeksi kädessä ollut `BACK_H`/`backPick`) + vasara vyöllä.
  Järjestys kehosta ulospäin hihna → pitkä/jousi → kilpi (muuttui v4.68: kilpi sisimpänä), etäisyys mitataan esineen muodosta (`put`, backBuild). Terät selän tasossa (`backPose`). Hihna kehon pintaa pitkin `strapZ`. Liike `backLive` (vasaran heilahdus, kyynärpäät kiertävät kilven,
  uinnissa tavarat alas ja irti niskasta) – sama omalle ja muille pelaajille. Piikivikirveen nahkasidokset olivat 0,5 m irti terästä (vanha vika) → korjattu.
- **Reiluus** (käyttäjä: "mega ja gigagrafiikat ei vaikuta peliin eli hitboxit"): kaksi vuotoa korjattu (KORJAUKSET 257). Mittaus `tools/megatest.mjs` (`MEGA REILU OK`): törmäykset, luonto, maa, tähtäys, pääosuma, mitat ja 12 s pelin kulku samat tasoilla 0–3.
  **Aja, kun mega.js, mallit, tähtäys tai osumat muuttuvat.**
- **Olennot mitattu** (käyttäjä: "varmista määrä, spawnaus ja aggrot"): 9 biomia, 5 min päivä + yö: päivällä 10–12 ja vihollisia vain Kalmannummella ja Aarnimetsässä (0–2), yöllä 18 (Aarnimetsä 22), synty ≥ 19 m (yö) / ≥ 37 m (päivä);
  hiisi, kalmo ja yösusi hyökkäävät, päiväsusi ja karju vasta lyötynä, peura pakenee, karhu hyökkää. Ei muutoksia.

### v4.66 = m0.23 (pääukon jalat, 23.12.)
- Käyttäjä: "Päivitä päähahmoa vain suunnitelmasi jalat siihen" → Erämies (js/skins.js) sai hienosta ehdotuksesta VAIN jalat: nutun helma reisillä koristereunoin (`skHem`, piilossa haarniskan kanssa)
  ja saappaiden nyörit (rooli `w`: piilossa metallihaarniskan alla). Pää, vartalo ja kädet ennallaan. Kuva: `docs/ehdotukset/paahahmo_jalat.jpg`.
- **Ehdotus, EI vielä pelissä:** sileämmät hiukset kaikille kuudelle ("palloja enemmän keskelle, ettei niin kuhmuinen"): `docs/ehdotukset/hiukset_sileat.js` (`skSoft(X)` ulkoasun `b(X)`:n jälkeen `skinGeo`:ssa).
  Hius- ja partapallot 1,4–1,55 × suuremmiksi ja syvemmälle, uloin kohta naapurien keskipintaan; letit limittyvät; kasvot vapaina; huivi ennallaan. Kolmioita ja osia yhtä monta kuin nyt.
  Kuvat `hiukset_ehdotus_*.jpg`. Käyttöönotossa tarkista: hupun hiukset (`hoodHair` laskee pallon koosta), kuparikypärän niskatukka, `tools/zfight.mjs`.

### v4.65 = m0.22 (iso kehityserä, 22.–23.12.)
Käyttäjän iso tilaus. Päätökset: 5 uutta ulkoasua (3 miestä, 2 naista) + Erämies, päivän viholliset vain Aarnimetsässä ja Kalmannummella, +10 % olentoja lisäpelaajaa kohden, 8 pelaajaväriä.
- **Olennot (mobrules.js):** sudet rauhallisia päivällä (jahti loppuu 15 s viimeisestä osumasta), hiisi/kalmo/susi/karju/emakko/ahma jahtaavat kävelyvauhtia 4,6 m/s, ilves 5,2, hirvi ja karhu 5,6.
  Huomaaminen vaatii vapaan linjan päähän ja vyötäröön (ikkunat ja raot umpinaisia). Seinän hakkaus loppuu, kun pelaajaa ei ole nähty 2 s:iin. Pelottavat olennot puolet harvemmin.
  Maailman 3 ensimmäistä yötä −20 % nopeus ja vahinko. Kolme yötä valvomista → seuraavana yönä ilmoitus ja +20 % vahinko (ei 5 ensimmäisenä yönä, pelaajittain). Sinetin kantaja +30 % terveyttä.
- **Rakentaminen:** G-kohdistus järjestyksessä reuna (oletus) · jatko · ruudukko · puoli · 1 m · 3D · vapaa; selitys näkyy 3,2 s olemassa olevassa rakennusrivissä (ei omaa ikkunaa). Ruoho ei kasva
  rakennusten kohdalla. Kaukaiset rakennukset kevyemmin esiasetuksen mukaan (`bldLod`). Kalastuspakki kaikkien kerrosten lattioille.
- **Maa ja viljely:** istutus, lapio ja kuokka katsottuun kohtaan (tähtäysrengas), 1 s tauko istutuksen jälkeen, sinertävä sauma pois, uusi ruskea polkuväri, maalajit: kalliota ei voi kaivaa,
  mutta sen päälle voi nostaa maata. Paikkamerkit `sounds2/maa/raw/` (5 kpl, käyttäjä tuo äänet).
- **Kirves** iskee yhtä kovaa kuin nuija, mutta lyhyemmin, hitaammin ja pienemmällä tönäisyllä; puunkaadon kesto ennallaan (`CHOP_HIT`).
- **Hahmot (skins.js, look.js):** ulkoasu, väri ja nimi vaihtuvat heti myös muille; isäntä ja selain muistavat. Linkillä tai QR:llä ilman nimeä → "Nimetön kettu" harmaana. Ulkoasut erottuvat myös haarniska päällä.
- **Animaatiot (poses.js):** uinti itselle ja muille, F-tarkastelu oikein muille, muiden kalastus: yksi koho ja siima, heitto, pito ja väsytys.
- **Opasteet:** 10 pientä kertaopastetta (oddhints.js). Kala nousee itsestään vavan päähän, kun se on siimassa lähellä.
- **Valikot:** symbolit kategorioihin, valikot eivät hypi, äänisymboli pois maailman latausruuduista (jää vain sivun ensimmäiseen avaukseen, jossa selain estää äänet).
- **Mallit:** arkut, kirstu, roskakori, ahjo, sulatin ja liekit yksinkertaisina laatikoina. Ensimmäinen versio oli liian tarkka (käyttäjä: "rasittaa liikaa") → sääntö CLAUDE.md:hen.
- **Pintojen tekstuurit (surftex.js, `surfTex`, Medium→):** yksi 64 px tekstuuri ja yksi luku pikseliä kohden; pois päältä varjostin on täsmälleen vanha.
- **Mega-grafiikka BETA (mega.js):** Extra-grafiikan alin, harmaa osio: Mega-mallit → Mega-tekstuurit → Giga-grafiikka. Vain omasta kytkimestä. Jatketaan myöhemmin (ideat: vesi, ruoho, olentojen
  omat mallit, taivas). Kaatumisvahti `hmo_megatry` laittaa sen pois, jos peli kaatuu 6 s sisällä. Nopeutta ei ole mitattu oikealla näytönohjaimella (testikoneessa vain ohjelmistopiirto).
- **Ehdotus:** hienompi Erämies `docs/ehdotukset/` (ei pelissä).
- **Vanhat tallennukset:** 4.63 ja 4.64 → 4.65 testattu (yksin- ja moninpelimaailma, reppu, rakennukset, maanmuokkaus, kaadetut puut): sama sisältö.
- **Iso testi v4.65 (23.12., jäädytetty kopio):** tarkistus ja zfight OK, full157 kaikki 6 karttaa 0 virhettä, bktest OK, netfps OK, pomot/chat/lammikot/poissa OK, seedtest kuten ennen (kartta 1 seed 777777 rune3).
  nettest löysi oikean vian: vieras ei saanut arkkuja auki (KORJAUKSET 256) → korjattu. Uusinta 220/222; kaksi viimeistä kaatuivat, koska suojaton testivieras kuoli vartijan ja pomon iskuihin
  (vahinko sama kuin v4.64:ssä) → testiin suoja, osuus ajettu erikseen 2 × 10/10. **Testissä vieras suojaan (`P.invul`) aina, kun kohta ei koske taistelua; olentotestissä hiisi, ei susi (päivällä rauhallinen).**
- **Moninpeli:** enintään 4 pelaajaa (isäntä + 3, `NET_MAX`), testattu neljällä; viides saa "täynnä"-vastauksen.

### v4.64 = m0.21 (muiden asennot, herätyspaikka heti kuollessa, pystyilmoitus 3 s, 17.12.)
- netplayers.js `o.cK`/`o.bK`/`o.zA`/`npShieldFace`; player.js `respawnPos`, save.js `serP` (kuollut → herätyspaikka); boot.js `PORT_DELAY` 3 s.
  main.js `unloadSave` tallentaa myös kuolleena.
- **Iso testi v4.64 (22.12., jäädytetty kopio):** tarkistus 471 OK, full157 kaikki 6 karttaa 0 virhettä, zfight OK, bktest 36 OK, pomot/chat/lammikot OK, nettest 221/222, netfps 21/22.
  Kaksi satunnaista testikohtaa (eivät toistuneet: DEV pois 12/12, netfps uusinta KAIKKI OK). seedtest: kartta 1 seed 777777 rune3 varapaikalla kuten ennen.
  Aja nettest yksin ja muuttumattomasta kopiosta (`git worktree`): rinnakkainen kuorma tai muokkaus kesken ajon → vieras kuolee luonnon olennolle ja loput kohdat kaatuvat ketjuna.

### v4.63 = m0.20 (poissa 20 s, tönäisy ja äänet, elävä seisonta muille, tilat paluussa, 17.12.)
- netcoop.js `NAW_DROP`/`NAW_KB0`/`NAW_KB_MAX`, `nawKb`, `nawCopyPos`, `awr.p`, `NAW.qT`; net.js `NET_BYE.away`, `g.awDrop`; netpvp.js `npAwSnd`; netmobs.js tönäisy `kb`;
  netplayers.js `NP_AW_COL`, `NP_BAR_W`, `NPL`/`npLifeOn`/`npLife`/`npInsp`/`netInspX`, `NP_AFK_F`; net.js tila kohta 15 + lippu 262144; netchar.js `st`/`ncStNow`/`ncStApply`;
  css `olInM` (puhelin); netcoop.js `NBMU`/`NB_MU_R`/`nbMuList`/`nbMuTick`/`nbMuIn`/`nbMusCtx` ({t:'bmu'}); networld.js `nwBoltAnchor`, `NETW.bR[4]`; render.js `strikeBolt` 3. parametri.
  netchat.js `CHAT_KEEP` 20, `chatWheel`, `chatExitKey`/`CHAT_EXIT`, `chatLost`/`CHAT_LOST_T`.
  netboss.js `NB_HP_MIN_N`/`nbMpWorld`/`nbRealN`, `NB_SPD_K`/`nbSpdSet`, `nbAfterCharge`, `NB_CH_*`/`nbChargeStep`/`nbChargeHold` (ryntäys kohteeseen).
  main.js `WAKE`/`wakeTick`/`wakeWant` (näyttö päällä); effects.js `poolRelease`/`POOL_REL_T` (KORJAUKSET 249).

### v4.62 = m0.19 (poissa-tila, ruumis, paluu, hautakasat, oletus-merkki, 17.12.)
- netplayers.js `NP_SNAP_D`, `npTag(nimi,hp,aw)`; netcoop.js `NAW`/`NAW_SIL`/`NAW_INV`/`NAW_HOLD_T`, `nawOn`/`nawOff`/`nawHit`/`nawTree`/`nawStateIn`/`nawResult`/`nawNp`/`nawTick`/`nawGone`/`nawJoin`/`nawAway`,
  viestit `aw`/`awi`/`awr`/`awn`, `NCO_MAP_K`; net.js koukut (`p`-tila, hiljaisuuden loppu, liittyminen, lähtö); netmobs.js `nmAfterMobs`; netpvp.js `pvDeliver`; state.js `fallTree`.
- boot.js pystyasennon ilmoitus `PORT`/`portWant`/`portHint`/`portCheck` (`#portHint`, css `phRot`); boot.js- ja css-linkki `?v=4.62c`.
- netchar.js `ncOutPos`, `ncDeadNote`, `ncGraveShown`, `{t:'onu'}` (`NCH.onu`/`NCH.onuS`); ai.js/actions.js/ui.js hautakasat `ncGraveShown`.
- settings.js `defTagH`/`defTagSync` (+ `bindSld`), css `.defTag[hidden]`. KORJAUKSET 242–244.

### v4.61 = m0.18 (varmuuskopiot ja hahmorekisteri, 17.12.)
- save.js `BK_V`, `bkLoading` (saveGame ohittaa latauksen ajan), `bkWid`/`bkMake`/`bkRead`/`bkFind`/`bkCard`/`bkImport`/`bkSave`/`bkFileName`/`bkDownload`, `saveIOHtml`/`wireSaveIO`
  (settings.js Tallennus-sivu), serialize `nchr`, loadData/newGame `nchrIn`; main.js `worldCodeCopy` → `bkMake`.
- netchar.js `NCHR`/`NCHR_MAX`/`NCHR_TC_T`/`NCHR_EX_T`, `nchrIn`/`nchrOut`/`nchrPut`/`nchrLvl`/`nchrTcNew`/`nchrTcFind`/`nchrMove`/`nchrDataG`/`nchrBkSend`/`nchrOf`/`nchrEdit`,
  `netTcAsk`/`netBkAsk`, viestit `tcq`/`tc`/`bkq`/`bk`/`bkr`, `chs` + `ex` → rekisteri, `ncKeepTake` vain uid (+ rekisteri, `auth`), `ncKeepHas` myös rekisteristä.
- net.js hello `tc` (`NET.tcIn`, `hmo_netjoin.tc`), kiellot `tc`/`tcon`/`name`, `nchrMove`, tilannekuvasta `delete s.nchr`, nimen vaihdon esto (`x:1`).
- netmenu.js `#bNetReg`/`nmRegDlg` (`#nchrDlg`), `nmTcMineHtml` (`#bNetTc`), Liity-kohdan `details.netTcIn` `#netTcC`, korttien Pelaajat-nappi ja pito; css `#nchrDlg`.
- Testit: `tools/bktest.mjs` (uusi), nettest v4.53-rivi siirtokoodilla, tarkistus v4.61. KORJAUKSET 239–241.
- audio.js `crePos` ohittaa ei-äärelliset koordinaatit (nettest: vieraan tulen rätinä antoi AudioParam-virheen konsoliin).

### v4.60 = m0.17 (kääntölukituksen 180°-hyppy, 17.12.)
- boot.js `ROT_GX_MIN`/`ROT_GX_DOM`, `rotGx`/`rotGy`/`rotSide` (`ROT.gx`/`ROT.side`), `onOri` käyttää `rotSide`a myös kalibroinnissa (`hmo_rotgs`). KORJAUKSET 238.

### v4.59 = m0.16 (roskakori, aika tahdissa, äänet, latausnäyttö, 17.12.)
- trash.js (uusi, smelt.js:n jälkeen): `TRASH_T`, `isTrash`, `trashNow`/`trashLeft`/`trashLabel`/`trashToggle`/`trashPanel`/`trashEmpty`/`trashTick` (ai.js `updateStations`);
  pieces.js `roskakori` (`store:8,trash:1,lvl:15`, malli, törmäys), save.js `pieceSaveData` `tz`, networld.js `netPieceApply` `o.tz`, `netPieceBusy`, ui.js `renderChest`,
  actions.js `pieceLabel`/`interact`, progress.js arkku-tavoite ilman roskakoria, buildinfo.js `PIECE_INFO.roskakori`, css `.trashBox`.
- networld.js `NW_TK`/`NW_T_*` (tahti `NW_T_WIN` 24 s ikkunasta `tc.hist`), `nwHs`, `nwTkApply`, `nwClockG` (netWorldTick), `nwTimeSet`, `nwAsleep`, env-viestissä `T`/`j`/`lk`/`hs`, `NETW.tc`. KORJAUKSET 234.
- audio.js `plSnd` `o.loc`, netpvp.js `netSndOut` `NET.rx`/`o.tx`, net.js `NET.rx` maailman käsittelyssä. KORJAUKSET 235.
- main.js `ldActive`/`ldShowOnce`, `window.__ldNet`; net.js `netGuestResume`. KORJAUKSET 236. net.js `netPauseAskKey` (input.js), index.html `#pqKy`/`#pqKn`.
- main.js `WSTEP_MAX_NET` 0,25 / `wstepMax()` (frame, 4 kohtaa), networld.js `NETW.hsLag` (`nwEnvTick` → `nwHs`). KORJAUKSET 237. Testi `tools/netfps.mjs`.

### v4.58 = m0.15 (QR-koodin ulkoasu ja animaatio, kartan nuoli, 17.12.)
- netqr.js: `qrSvg(t,0)` = `.qrT` (pyöristetyt moduulit .92/.26, `qrFinderD` evenodd, suodattimet paperi/syy/muste), `qrSvg(t,1)` = `.qrB` terävä; `netQrHtml` molemmat päällekkäin,
  `netQrToggle` vaihtaa luokat (`.bw`, huone + `.netTop` `qrBig`), `qrTip`, `netLiityIosTab`. netmenu.js `nmScroller` (vieritys talteen), `qrBig` renderöinnissä.
  css `.netQr` (136/204 px siirtymät), `--nmW`. netcoop.js `netMapPlayers` `rotate(-r)`. KORJAUKSET 228–229.
- netpvp.js `netDeathNote`/`PV_DEATH_TXT`/`pvDeathTxt`, `{k:'kd'}` kaikille (`pvRelay`), player.js `playerDie`-koukku.
- resources.js `logAdd` (spawnLogs:n runko), networld.js `nwLogRec`/`netLogsNew`/`netLogsSkip`/`nwLogsOut`/`nwLogsApply` (`{t:'lg+'}`, `l.hs`), 'hit'-varareitti;
  state.js `crushPlayer` olennot vain `!netGuest()`; net.js kohta 14 `sh`, netpvp.js istuma-asento `o.sitW`; main.js `ldWarmSprites` pudotukset, actions.js `LOG_DROP_MAX`;
  net.js `NET_PQ_GAP`/`netPauseAsk`/`netPauseAskState`/`netPauseAskShow`/`netPauseAskAnswer` (`{t:'pq'}`/`{t:'pqn'}`), index.html `#pqAsk`. KORJAUKSET 230–232.

### v4.57 = m0.14 (Online vaihe 8: QR, liittymislinkki, saalis pelaajittain, karttamerkki, 17.12.)
- Uusi `js/netqr.js` (`index.html` netmenu.js:n jälkeen): `QR_ECM`/`QR_AL`, `qrMake`/`qrPen`/`qrSvg`, `netJoinUrl`, `netLiityGrab`/`netLiityTick` (400 ms; koodi `sessionStorage` `hmo_liity` uudelleenlatauksen yli), `netQrHtml`/`netQrBind`, `NETQ.bw`
  (main.js `setMenuView` nollaa); css `.netRoom.hasQr`/`.netQr`. netmenu.js nappi `#bNetLink`, pelaajarivi "(sinä, isäntä)", mykistys `data-mute`.
- ending.js: `enFin` aina "Sinulle". netboss.js: `nbHpScale` pohja `m.nbHpM`, `nbHpNow` (net.js liittyminen), `NB_RSV_T` 120, `NB_SCARCE`, `nbPlayerN`, `nbLootOwners`,
  `nbLootRsv`/`nbRsvRec`/`nbRsvSet`/`nbRsvBlock`/`nbRsvOther`, `nbScarceMul`; actions.js `killMob` erä per omistaja, effects.js loot `[id,c,o]`, state.js `updateDrops`,
  networld.js tietue kohta 17 + 'take'-tarkistus, ui.js `openFound`, story.js `expectedUnique('sydan')` `flags.sydN`.
- netdun.js `ndAreaDim`/`ndAreaLive`/`ndAreaNear` (dungeons.js `mobRespawnTick`). netcoop.js `NCO_PIN_*`, `ncoPin*` ({t:'pin'}), `#mapPinHint`, `ncoMuted`/`ncoMuteToggle`,
  hautakasojen tarkistus 5 s. netchar.js `NCH_GRAVE_FREE` 3600, `ncGraveFreeNow`/`ncGraveFreeTick` ({t:'gvf'}, tietue kohta 10, `g.gt`). networld.js `NW_SAVE_EV`/`nwSaveSoon`/`nwSaveTick`.
- Testit: nettest.mjs 7 uutta riviä + korjatut v4.56-rivit, tarkistus v4.57; pikatestit (QR-luku opencv:llä, linkki, puhelin, saalis, mittaus) scratchpadissa.

### v4.56 = m0.13 (Online: väistely, näkyvyys, rakentaminen, laatta, kalakirja, 17.12.)
- netboss.js: `NB_ZIG_A` 100°, `NB_ZIG_N` 2, `NB_ZIG_T` 5 s, `NB_ZIG_DT` 0,2 s, `NB_ZIG_V` 1,2 m/s, `NB_NOLEAD_P` 0,3, `NB_LINE_LEAD` 0,45 s, `NB_LINE_HP` 0,1;
  `nbDirStep`/`nbDirTick` (nbTick), `nbZig`, `nbLead(m,T)`, `nbLineAim`. ai.js `spikeLine`, dungeons.js `fireLine` → `nbLineAim`; kivisade ja heitot ennakko pelaajittain.
- Sijaintiviesti kohdat 12 (käsiesineen lisätieto `netHeldX` = heldKeyn osa #:n jälkeen) ja 13 (roikkuva kala `netDangle`, tackle.js `tkDangle` tallentaa sp/kg).
  netplayers.js `npRig`/`npHeldMesh` (`o.heldKey`, `o.rig`, virveli vasempaan käteen), models.js `makeHeld(id,kgX)`; netpvp.js `npBobKey`/`npBobMesh`/`npDangle`/`npDangleOff`;
  netchar.js 'pi' + `pk` (kalapakin taso, `tkPakkiHeld`).
- Sankarin laatta: `p.data.hn/hu/hl` (pieceSaveData), pieces.js `heroPlaqueDraw(cv,p)`, netcoop.js `netPlaqOwner`/`netPlaqTick` (`NCO_PLAQ_T` 2 s); networld.js `netPieceApply` → refresh.
- Kalakirja: netcoop.js `ncoBookNote` (fishbook.js `fbPages`).
- Testit: nettest.mjs 9 uutta riviä (väistely, piikkien suunta, vapa/pakki, roikkuva kala, kalan koko, kalakirja, rakentaminen, laatta, kylmä), tarkistus v4.56.

### v4.55 = m0.12 (Online: pomot, armo, nimikyltti ja synnytys, 16.12.)
- netboss.js: `nbThrowTgts` uusiksi (`NB_THR_ALL` 0,05, `NB_THR_FAR` 1,1; tilat 'all'/'one', vanhat 'both'/'alt'/'rnd' pois), `nbLead` (`NB_FIN_LEAD` 0,4),
  `nbRainSpot(T,i,N,lx)`, terveys `NB_HP_K`/`NB_HP_ADD`/`nbHpK`/`nbHpN`/`nbHpScale`/`nbHpTick` (`m.hpB`, `m.nbHpN`, nukelle `ex.mh`). Koukut: mobs.js `spawnMob` →
  `nbHpScale`, ai.js `rockRain`/`bossAI` heitto → `nbLead`, dungeons.js `realmBossAI` heitto → `nbThrowTgts` + `nbLead`.
- netcoop.js: armo `NB_MERCY_N` 2, `netBossDeath`/`netMercyAdd`/`netMercyCheck`/`ncoMercyTxt`, viestit `bd` (vieras) ja `btr` (isäntä), `NCO.tired`; player.js
  `playerDie` → `netBossDeath` (moninpelissä ei `flags.bossDeaths`-lisäystä), kuolinruudun teksti `ncoMercyTxt`, herätyksen uupumisilmoitus vain yksinpelissä (`!bk.mp`).
  NCH_PF + `bdMine`. tutorial.js yövinkki: moninpelin unisääntö.
- netmobs.js: `netSpawnGroup`/`netSpawnSafe` (`NM_SP_KA` 0,7, `NM_SP_KH` 0,5, `NM_SP_JIT` 0,6–1,4, `NM_SP_VAR` −6…+16 m, `NM_SAFE_FAR` 34 m, `NM_SAFE_NEAR` 16 m);
  ai.js `spawnFor`: `G`, `foeFull` (yksinpelissä `L` null → ennallaan).
- Nimikyltti: `npTag(nimi,hp)` ilman tasoa (`userData.bw` = palkin leveys), pelaajalista ja Moninpeli-näkymä ilman tasoa (`ncLv` säilyy tietona);
  kylläisyys `netMyState` kohta 11 (5 %:n portain), `npHuBar`/`npHuDraw`/`npHuTick` (`NP_HU_SHOW` 0,5, `NP_HU_FADE` 2 s, `NP_HU_IN` 0,3 s).
- Testit: nettest.mjs 9 uutta riviä (heitot, ennakko, terveys, armo ×2, synnytys, kylläisyyspalkki, PvP-kilpi, lyöntietäisyys) + vanhat rivit päivitetty, tarkistus v4.55.

### v4.54 = m0.11 (Online vaihe 7: yhteispelin työkalut, 16.12.)
- Uusi `js/netcoop.js` (`NCO`, ladataan netend.js:n jälkeen). Vakiot `NCO_PING_T` 2 s, `NCO_LAT_Q` 10 ms, `NCO_LIST_T` 0,25 s, `NCO_LAT_BAD` 250 / `NCO_LAT_AWFUL` 600 ms,
  `NCO_KICK_T` 0,4 s, värit `NCO_COL`. Viestit: isännältä `png`/`lat`/`pvp`/`kick`, vieraalta `pog`; kielto `deny` `kick`.
- Koukut: ui.js `mapMarkers` → `netMapPlayers`; netpvp.js `pvTargets`/`netPvpData` → `ncoPvpOff`; net.js hello `ncoBanned`, viestit `netCoopData`/`netCoopDataG`,
  `netTick` → `netCoopTick`; netmenu.js pelaajalistan Poista (`data-kick`), `#bNetPvp`, `nmLeave` `NET.kicked`. Uusi näppäin `plist` (O, `ALL_KEYS`), mobiilinappi
  `plist` + kuvake `users`. Tyylit `#netList`.
- Käyttäjä 16.12. (samassa erässä): **yön mörkö pelaajittain** (netend.js `netNightRoll`, `NS_REST_T` 30 s, `flags.nmiss`), **pomot 2–4 pelaajalla**: yllätysvaihto
  kaikkiin 1,5× säännön täyttäviin (`NB_SW_MIN` 1 m), ryntäys `nbChargeTgt` (`NB_CH_FAR` 0,5; ulottuvuuspomot osuvat kaikkiin reitillä), kivisade `nbRainPlan`/`nbRainSpot`
  (`NB_RAIN_FOCUS` 0,5, `NB_RAIN_LEAD` 1,3 s, `NB_RAIN_R` 11 m; korvaa `nbRainTgts`), viivat `nbLineN`/`nbNearest` (`NB_LINE_GAP` 1 s; korvaa `nbSpike2`/`NB_SPK2`),
  dungeons.js `fireLine(m,T)`.
- Testit: nettest.mjs vaihe 7 (8 riviä) + kolme pelaajaa, mörkö, luonnonvarat ja pomot (15 riviä), tarkistus v4.54.

### v4.53 = m0.10 (Online vaihe 6: nukkuminen, loppujakso, kierrokset, yhteyden palautus, 16.12.)
- Uusi `js/netend.js` (`NEND`, ladataan netdun.js:n jälkeen). Vakiot `NS_FLAG` 131072 (sängyssä, sijaintiviestin liput), `NS_TICK` 0,5 s, `NS_FEET` 0,9 m
  (makuupaikka sängyn jalkopäästä), `NS_WAKE_T` 0,6 s, `NS_REQ_TO` 6 s, `NS_ALT_R` 80 m (alttarin musiikki), `NE_BUF` 64. Viestit vieraalta `slp`/`cyq`,
  isännältä `sln`/`slg`/`sld`/`end`/`cyc`/`cyr`/`alw`.
- Koukut yksinpelin koodiin (`typeof`): player.js `sleepAt` → `netSleepTry` (vieraan uniesto pois), `updatePlayer` → `nsBedMove`/`nsBedHold`; netplayers.js `nsNpPose`;
  ending.js `endBegin` → `netEndEv`, `shotKey`/`shotTick` → `netShotKey`; main.js `frame` ('end'/'win') → `netEndStep`; cycle.js `cycAltarUse` → `netCycBlock`,
  `cycStart` → `netCycEv`; actions.js `altarWake` → `netAltarEv`; netdun.js `netAltarG` → `netCycG` (pahuus voitettu), `ndFlags`/`ndApply` + `boss`.
- netchar.js yhteyden palautus: `NCH_KEEP_T` 600 s, `NCH_BK_T` 5 s, varmuuskopio `{t:'chs'}` (`ncBackup`), `ncKeepFind`/`ncKeepTake`/`ncKeepHas`/`ncKeptVal`/`ncDupUid`,
  hautakivi `flags.nchm`. net.js: hello `uid`, kielto `dup`, lukon ohitus palaavalle, `NET.reCode`. netmenu.js `nmRejoin`, napit `#bNetRe` ja ilmoituksen "Yhdistä uudelleen".
- Korjattu (KORJAUKSET 219): vieraan `peaceRefill` täytti maailman arkut omassa kopiossaan. KORJAUKSET 220: kaatuneen pomon nukke esti vieraan Kalmanuhrin. Vieraan nukke-ylimys saa kierroksen kertoimen (`cycScale`).
- Testit: nettest.mjs vaihe 6 (14 riviä omalla isäntä–vieras-parilla), tarkistus v4.53 + uni-koukkurivi päivitetty (`netSleepTry`).

### v4.52 = m0.09 (Online vaihe 5: Hautakumpu ja ulottuvuudet, 16.12.)
- Uusi `js/netdun.js` (`ND`, ladataan netchar.js:n jälkeen). Vakiot `ND_SYNC_T` 0,5 s, `ND_USE_R` 9 m (portti), alttari 12 m, `ND_SPW_R` 6 m, `ND_SPW_NEAR` 26 m,
  `ND_REQ_TO` 6 s, `ND_HIT_GAP` 0,22 s, `ND_SPW_DMG` 60. Viestit vieraalta `pu`/`alt`/`spw`, isännältä `pur`/`alr`/`ndf`/`ndx`/`bv`.
- Yksinpelin koodiin jaot (käytös sama): actions.js `dunSpawnAll`, `altarWake`/`altarShow`; dungeons.js `portalCore`/`portalShow`, `spwStep`/`spwDamage`/`spwBreak`,
  `fireLineAdd`, `rbHere`, `FOUND_VIS` (arkun/tynnyrin kannen avaaja, kansi avautuu kerran). ai.js piilottaa toisen ulottuvuuden olennot.
- netmobs.js: tila `nmMDim`/`nmTDim`, `nmTgtOk`, `NM_VOID`; `mc` 12. kenttä tila, lippu 4 sinetti; nuket `realmize(m,dim,1)` (ei jousikalmon uutta jousta).
  netboss.js: `nbWakeBy`, `nbFireHit`, ulottuvuuspomon nukke `nbDollR` (nousu ja karjunta `nRose`/`nWr`), tehosteet `fl`/`spw`/`sph`, iskujen värit.
- Vieraan Hautakumpu-esto (`netGuestBlock` enterDungeon/portalUse/useAltar) poistettu. Tarkistusrivit siirretyn koodin mukaan (KORJAUKSET 215).
- Käyttäjä 16.12. (samassa erässä): **toisen pelaajan kuolema** = sama pehmeä kaatuminen kuin omalla: net.js `netDeathSpec` (tilan 10. kenttä: suunta, sivu,
  alkuvauhti `pDeath.w0`, laji 0 maa / 1 vesi / 2 tuhka / 3 tyhjyys) → netplayers.js `npDeathStep` (samat vakiot `DEATH_G`/`DEATH_L`/`DEATH_BACK`, pomppu, rinne,
  raajat, lammikko effects.js `deathPoolAt`), herätessä ruumis `corpses`iin `npDeathEnd` (ennen kyljelleen käännetty hahmo heti).
  **Toisen pelaajan äänet:** audio.js `plSnd` → netpvp.js `netSndOut` (tehostejono `k:'s'`, enintään `NP_SND_RATE` 10/s, ei `valikot`) → `npSnd` hahmon paikkaan
  (`o.pos` → etäisyysvaimennus), voimakkuus × `NP_SND_K` 0,7, suun äänet (`plMouth`) lisäksi × `NP_VOICE_K` 0,7 = 49 %; muiden äänillä oma 6 äänen raja `PLV.nv`.
  Syömisen erillinen ääni poistettu (tulee nyt toimintaäänenä).
  **Nimikyltti:** näkyy vain katsottaessa (`npAimed`: ruudun keskeltä katse, viisi pistettä jaloista päähän `NP_AIM_H`, säde `NP_AIM_R` 0,55 × (1 + 0,02 × matka),
  enintään 70 m, näköyhteys 0,25 s välein), esiin 0,15 s, häipyy `NP_TAG_FADE` 1 s; 8 % kapeampi (`NP_TAG_W`), 10 % pienempi (`NP_TAG_S`), `NP_TAG_Y` 2,25 → 2,42.
  **Harmaan palkin ohje** (boot.js `fitBad`) nyt kaikille puhelimille (ennen vain iPhone).
- Testit: nettest.mjs vaihe 5 (15 riviä) + lisätoiveet (5 riviä), tarkistus v4.52 (2 riviä). Testien vakautus: palamisrivi ohittaa sateen (`playerWet`),
  vieras herätetään ennen PvP-rivejä (pomon isku voi kaataa), vaiheen 5 rivit eivät tyhjennä viestilistaa (chat-rivi).
- Välilehden kuvake (käyttäjä 16.12.): uusi `tools/favicon.py` – ympyrä täyttää koko kuvan, paksu rengas ja iso riimu, maapallo merkkinä; koot 16–256
  (`favicon.ico` 7 kokoa, `favicon-16/32/48/96/192/256.png`), linkit isoimmasta pienimpään `?v=4` → Chromen pikakuvake terävä ja kokoinen kuin muilla.

### v4.51 = m0.08 (Online vaihe 4: pelaajakohtainen tila, 16.12.)
- Uusi `js/netchar.js` (`NCH`, ladataan netboss.js:n jälkeen). Pelaajan tunniste `hmo_uid` (`ncUid`, hello-viestissä → isännän `g.uid`), maailman tunniste `flags.wid`
  (`ncHostPrep` ennen tilannekuvaa; save.js `worldMove` kopio poistaa sen). Pelaajan `flags`-avaimet `NCH_PF` (32 kpl), uuden hahmon oletukset `ncPf0` (`tut` 1, `gv` 4, `xpv` 1, `qv` 2).
- Liittyminen: net.js `netGuestResume` → `ncJoinApply(s)` (oma hahmo tai uusi `LOC.spawn` ± 1,4 m; DEV-latauksen `hmo_netcarry` menee edelle), `netWorldLoad` → `ncAfterLoad`
  (terveys täyteen uudelle, kuolleena lähteneelle 60 % + sänky, hautakasojen tunnisteet `s.gv`, `NCH.base`).
- Tallennus `ncSave`/`ncData`: `ncTick` 0,5 s (`NCH_TICK`, muutos = reppu, XP, kuollut, `netSaveOk`) ja 15 s välein (`NCH_FULL`), `netGuestEnd`, `pagehide`, taustalle.
  Kesken: `ncTrim` lähtötilaan `NCH.base`; arvoesineet `NW_VAL` pois. `netSaveOk` + oma kasa matkalla (`NCH.gq`). Isäntä tallentaa maailman vieraan lähtiessä (`ncGone`).
- Taso ja varusteet `{t:'pi',i:{l,g:[toinen käsi, kilpi, jousi, vasara, työkalu, haarniska, nuolet]}}` vain muuttuessa, liittyjälle `pis` (`ncPis`). state.js: `backSpec` +
  `backBuild(G,S)` (selkäesineet mihin tahansa hahmoon), `armorCloth(id)`. netplayers.js: `npTag(nimi,hp,taso)` ("Nimi · taso N"), `ncPiNew` (kilpi `o.off`, selkä `o.bk`),
  panssari `id#koriste` (KORJAUKSET 211). Moninpeli-näkymän pelaajalistassa taso (`.netLv`).
- Hautakasat: save.js tallentaa `own`/`on`; `netGraveMine` (player.js playerDie), `netGraveUse` (actions.js interact), `ncGraveLabel`; viestit `gvq`, `gvt`, `gv+`, `gv-`, `gvi`, `gvk`, `gvn`;
  `NCH_GRAVE_R` 6 m, skannaus `NCH_GSCAN` 0,5 s vain vieraiden ollessa. Vieras ei enää voi kerätä isännän kasaa paikallisesti (KORJAUKSET 212).
- Tauko (käyttäjä 16.12.): main.js `pauseGame` asettaa isännälle `pauseRun=true` joka valikkokäynnillä; `#bRun`-valinta moninpelissä ei tallennu `hmo_prun`iin
  (net.js `netStop` palauttaa oman valinnan); vieraalla `#bRun` näkyy `disabled` + `.netNoPause` (harmaa), teksti "Pyydä isäntää pitämään tauko" (ennen piilossa).
- Taustavälilehti (käyttäjä 16.12., KORJAUKSET 214): netpvp.js `netBgStep(dt)` net.js:n ajastimesta, kun ruutuja ei piirretä (> 0,5 s): `P.invul`, `stagger`, `hurtFlash`,
  `spawnProt` kuluvat oikean kellon mukaan, tönäisy siirtää heti koko matkan kb/4,5 m (`collideXZ` 0,25 m askelin, `groundAt`, uidessa vain vaakasuunta). PvP-suoja `pvProt`
  seinäkellosta (`pvNow` = performance.now) – `playTime` ei kulu taustalla. Vaihtoehdot 2–3 (isäntä laskee vieraan hahmon / palvelin) hylätty: raskas, ei tarvetta.
- Valikko (käyttäjä 16.12.): `#mapName` piiloon, kartta maailmakorteissa omalla rivillä "Kartta: Nimi" (main.js `worldMapLine`, myös Moninpeli-näkymä); riimukoriste
  80 % logon levyisenä keskellä, `margin-top` −21 px (`.mTitle.hasLogo .tRunes`); ONLINE tiiviimpi (`.olL` margin .015em, gap 10 px); päiden koristeviivat staattisena SVG:nä
  (kapeneva viiva, kalevalakorujen kierrepunos, hannunvaakuna; esiin `olLineS` = scaleX); moninpelin versio tummempi kulta `#a8823e`.
- Lisäasetukset (käyttäjä 16.12.): sama `<details>`-laatikko yksin- ja moninpelin maailmalistassa (netmenu.js `madvHtml`/`madvSeed`/`madvBind`, auki-tila `MADV`
  säilyy uudelleenpiirrossa). DEV-seed siirretty sinne (`#newSeed`, `#netNewSeed`); yksinpelissä laatikko näkyy vain, kun siinä on jotain. **Harvoin tarvittavat uudet
  maailmalistan asetukset → Lisäasetuksiin.**
- Tila-nappi (käyttäjä 16.12.): moninpelissä (isäntä) sininen `.on` = Tauko, tavallinen = Käynnissä; yksinpelissä ennallaan (sininen = Käynnissä).
- Sujuva ONLINE (käyttäjä 16.12.): netmenu.js oma rAF-laskuri `OLF`/`olFpsFrame`: 10 s keskiarvo > `OL_FPS_ON` 50 → `html.olHi` (alle `OL_FPS_OFF` 44 → pois), muistissa
  `hmo_olfps` (seuraava käynnistys heti). olHi: sisääntulo `olInS` vain transform+opacity (ei blur/filter), kirjainten takana valot `.olGl` (`olGlIn`/`olGlP`, opacity+scale),
  paikat `olGlPlace` (ResizeObserver). Tila vaihtuu vain, kun ONLINE ei näy (`olVis`) – muuten vaihto aloittaisi sisääntulon alusta. Ei lue `SET`iä.
- Yhteinen tappo: actions.js `damageMob` → `ncHitMark` (`m.hitL`), netmobs.js `mk` 5. kenttä `ncShareIds`, `netKillCredit` + `ncShareHost`; `NCH_SHARE_T` 30 s, `NCH_BOSS_R` 60 m.
- Testit: nettest 121 × OK (+13 riviä, mm. taustavälilehti, Tila-napin väri: oma hahmo liittyessä, taso nimikyltissä, kilpi/selkä/panssari, yhteinen tappo, syöminen omaan, yhteinen hautakasa, vain omistaja,
  keräys, tallennus, kirjanpito, uudelleenliittyminen; isännän kuoleman rivi odottaa ehtoa, KORJAUKSET 213), tarkistus +1 rivi v4.51 (2 riviä päivitetty: v1.56 ja v3.08 lukevat `backBuild`).

### v4.50 = m0.07 (käyttäjä 17.12.: PvP, tehosteet muille, aggro 1 s, pomot moninpelissä, uusi moninpelimaailma pitämällä)
- Uusi `js/netpvp.js` (`NETPV`): lähilyönti `netPvpMelee` (actions.js `doMeleeHit`, sama kaari/ulottuma/näköyhteys kuin olennoilla, säde `PV_R` .38), nuoli `netPvpArrow`
  (state.js, pääosuma yli 1,5 m), `pvSend` → vieras `{t:'pv'}` → isäntä `netPvpData` (tahti `PV_RATE` 8/s, lähi `NM_MELEE_R`, nuoli vain ammuttua `NM_SHOT_T`, `PV_DMG_MAX` 150)
  → `{t:'pvh'}` → kohteen `netPvpApply` (hurtPlayer, `HURT_K`=1/`cycDmgK()` – kierroksen pomokerroin ei koske pelaajia, tönäisy `PV_KB_K` = 4,5/7,5, soihtu sytyttää).
  Suoja `PV_PROT_T` 2 s (peliin tullessa, herätessä), lippu 8192. Kuolinsyy `DEATH_INFO.pvp`, chat "X kaatui pelaajan Y iskuun." (`{k:'k'}` kaikille).
- Tehosteet muille: liput `pvFlags` (4096 palaa, 8192 suoja, 16384 jousi, 32768 istuu, 65536 kaivertaa) + paikka 9 = kohon paikka (`pvFishEnd`), netplayers.js `npFx`
  (liekit, valo `lightSources`, asennot, siima `fl3`/koho `fb`, verilammikko `PV_POOL_T`, terveyspalkki nimikyltissä `npTag(name,hp)`, 5 %:n portain).
  Kertatapahtumat `{t:'pfx'}` jonossa (`netFxEv`, enintään 12/ruutu): osuma `h` (hurtPlayer `netFxHurt`, ääni audio.js `tgHit` → `netFxCat`), syöminen `e`; isäntä välittää `PV_FX_R` 90 m.
- Aggro (netmobs.js `netMobTgt`): `NM_SWITCH_T` 1 s, `NM_TGT_DT` .2 s porrastettu välimuisti (`m.tgN`), lyöjä heti (`m.hitT0`). `NM_TGT_K` poistettu.
- Uusi `js/netboss.js` (`NB`): `netBossTgt` (`NB_RATIO` 1,5, `NB_R` 30, `NB_SW_DT` 2 s, `NB_SW_P` .22, `NB_SW_T` 5 s, `NB_SW_CD` 6 s), `nbFar` (`NB_FAR` 9–30 m, `NB_CH_P` .2),
  `nbThrowTgts` (both/alt/rnd), `nbRainTgts`, `nbSpike2` (`NB_SPK2` .45 s). ai.js: `bossTgts`/`bossHurt`/`stompDmgT`, `spikeLine(m,T)` → `spikeLineAt`, `rockRain` kohteittain,
  vajoaminen vasta kun kaikki ovat yli 90 m. Vieraalle: `nbRec` (ak/at/p2/t/w), `nbDollAdd`/`nbDollEx`/`nbDoll` (herätys `bossRisePose`, asennot), `{t:'bfx'}` `nbFxShow`
  (spk, rock, rain, slam, sw, roar, msg) `NB_FX_R` 150 m; kivet vieraalla `throwRock(…,'vis')` (ei vahinkoa, ei osu pomoon). Kiven roiske vieraille `netRockSplash`.
  Ulottuvuuspomot (rboss) samoilla kohteilla, kun vaihe 5 avaa ulottuvuudet (heitto jo `TP`:hen).
- netmenu.js: Uusi moninpelimaailma kuten yksinpelissä (`holdBtn` `NEW_HOLD`, varmistus isolla Aloita-napilla, opastus `#netNewTut`, DEV-seed `#netNewSeed`).
- Testit: nettest +16 riviä (aggro, pomosäännöt, Kalmanvartija vieraalle, piikit/kivet/isku, PvP molempiin suuntiin, suoja, tehosteet, syöminen, PvP-kuolema, pitonappi),
  tarkistus +1 rivi v4.50.
- Korjaus: hitaasti latautuva vieras pudotettiin heti liittymisen jälkeen – vieraan 1. viesti nollasi isännän 50 s latausarmon (`netHostData` `Math.max`, KORJAUKSET 210).

### v4.49 = m0.06 (käyttäjä 16.12.: valikot, pysyvä koodi, DEV moninpelissä, reilu peli)
- Päävalikko: `.tRunes` välilyönnein + `text-align-last:justify`, leveys = logon leveys, `margin-top:-14px`, `opacity:.28`, ei animaatiota eikä hover-siirtymää
  (letter-spacing-siirtymä uudelleenasetteli → nykintä, KORJAUKSET 208). `#bKeys` poistettu (main.js `BH_IDS` → `bNet`), Asetukset-nappi avaa viimeisimmän välilehden.
- Valikon keveys: `#menu.inGame:not(.animKeep)` pysäyttää logon SVG-animaatiot ja ONLINE-kipinät (`animKeep` = `SET.menuAnimKeep`); pysäytetty peli
  (`state==='paused'&&!pauseRun`) piirtää 3D:n enintään `PAUSE3D_GAP` 200 ms välein, heti `pause3dDirty` (applyGfx, pauseGame) tai läpinäkyvän valikon aikana; säteitä ei tyhjennetä.
- Moninpeli-näkymä (netmenu.js): `nmTags`, `.netTop`/`.netSec`/`.netLbl`/`.netCodeRow`, kortit `.world.mpw` (`.wCode`, `data-mcode`), `.world.spw`; tuplaklikkaus = Isännöi.
- Pysyvä koodi (net.js): `netWorldCode(make)`/`netWorldCodeSet`, `netHostPeer(…,keep)` `NET_ID_TRIES` 8 × `NET_ID_WAIT` 2,5 s, `NET.tmpCode`; `netNewCode` tallentaa;
  `netHostWhenReady` käyttää maailman koodia (tyhjä ei palautunut, KORJAUKSET 206); save.js `worldMove` kopio poistaa `.code`.
  Uusi koodi välitetään pelissä oleville `{t:'code'}` → `netGuestCode` päivittää `hmo_netjoin`:n (muuten DEV-lataus palasi vanhalla koodilla, KORJAUKSET 209).
- DEV (uusi `js/netdev.js`, `NDEV`): `netDevAll` (lippu jokaiselle, `{t:'dev',on,tk}`), `netDevApply` (`hmo_devg`, `hmo_netcarry`, `NET.ending` ennen latausta – KORJAUKSET 207),
  `netCarryTake`, `netDevSpawnG`/`netDevData` (`dsp`, `NDEV_SPAWN_R` 14 m), `netDevRowHTML`; welcome sisältää `dev` ja aina lipun; `netSess` `dev`.
  ai.js `tpUnseen()` (korvaa `devOn('unseen')`), sijaintilippu 2048, `netMobTgt` näkymätön viimeisenä; vieraalla `timeSpd()` = isännän `ts` (env), `worldSpd()` 1.
- Reilu peli (save.js): `fairGate(L,i,go)`, `worldMarkDev`, `worldGuestSeen` (meta `.gn`, enintään 12), `saveGame` merkitsee `.dev`; kortin merkki `.wTag.dev`.
- DEV-salasana `DEV_PW` 060648 (settings.js; vieraana kytkin kertoo, että DEV:n antaa isäntä).
- Testit: nettest + 8 (pysyvä koodi, Uusi koodi pysyvä, kopio oma koodi, DEV-esto ilman omaa DEV:iä, DEV kaikille lukittuun peliin, vieraan DEV-rajat, DEV pois),
  tarkistus +1 rivi v4.49 (2 riviä päivitetty: v2.15 tpUnseen, DEV-salasana).

- Uusi `js/netmobs.js` (`NMOB`; nimi ei `NETM`, se on netmenu.js:n – KORJAUKSET 202). Viestit: isäntä → vieras `mc` (luonti: nid, tyyppi, koko, liput
  puukko/jousi, maxHp, tila), `ms` (`l` lähellä, `f` kaukana; tila = [x,y,z,suunta,HP,tila,lisät]), `mk` (kuolema: nid, tappaja, tuhka, aurinko), `mr` (poisto),
  `hurt` (`l` = osumat {d vahinko, x/z lähde, n nimi, ty tyyppi, b pomo, c osumaääni, sz koko} tai {ig:1} sytytys; `kb` tönäisy [kbx,kbz,vy]), `mmsg` (olennon viesti vieraalle), `arw` (nuoli kaikille); vieras → isäntä `mh` (osuma:
  nid, vahinko, dt, kx, kz, kb), `mi` (sytytys), `arw` (oma nuoli), `rsp` (herääminen). Sijaintiviesti 9 kenttää (`netMyState`: liput soihtu 32, teltta 64,
  liha 128, suoja 256, isku 512, torjunta 1024; terveys 0–1); vieraan hahmon isku- ja torjunta-asento netplayers.js `npAnim`.
- Arvot: `NM_NEAR` 50 m, `NM_FAR` 130 m, `NM_HZ` 10, `NM_FAR_T` 0,5 s, `NM_CAP_R` 120 m (synnytyksen enimmäismäärän säde), `NM_DMG_MAX` 250,
  `NM_MELEE_R` 9 m, `NM_ARROW_R` 160 m, `NM_SHOT_T` 8 s, `NM_HIT_RATE` 14/s, `NM_TGT_K` 1,5, `NM_AGGRO_T` 10 s, nukkejen viive `NM_DL_NEAR` 0,15 s /
  `NM_DL_FAR` 0,75 s, nuolten näyttösäde `NM_ARW_R` 150 m, sytytyksen väli `NM_IG_T` 3 s, heräämisen raivaus `NM_RSP_R` 25 m.
- Pelin tiedostot: ai.js `TP` + `tpMaxHp`/`tpMeat`/`tpArmedW`/`tpMsg`, `spawner` → `spawnFor` (oma ajastin pelaajittain), `m.nAk` iskulaskuri, `refreshFire`
  `netTorches`; actions.js `damageMob` (`netMobHitG`/`nmHitSrc`/`m.hitBy`), `igniteMob`, `killMob` → `mobKillStats`, `burnVisTick`; state.js `shootArrow`
  `netArrowEv`, `updateProjs` (`'vis'`, `netProjHitG`); player.js `respawnClear` (35 m raivaus omaksi funktioksi); story.js `updateSites` `netGuardNear`;
  main.js `netDeadStep`; effects.js `bornScared` lukee `TP`:tä.
- Pomot, luolasto ja ulottuvuudet: isäntä laskee kuten ennen (vaihe 5). Vieraan hautakasa ja reppu vieraan omia (vaihe 4).
- Testit: nettest 86 × OK (+11 vaihe 3: nukke, kohde + takaa-ajo, hurt, interpolointi, vieraan lyönti, nuoli, tappo + XP, saalis, herääminen,
  synnytys + vieras ei synnytä, isännän kuolema ei pysäytä maailmaa), tarkistus.mjs KAIKKI OK (+1 rivi v4.48, 5 riviä päivitetty; v4.14 kuivaan paikkaan, KORJAUKSET 205).

### v4.47 = m0.04 (Online vaihe 2: yhteinen maailma, 16.12.)
- Uusi `js/networld.js` (`NETW`): isännän skannaus `nwHostScan` (0,1 s rakenne/esineet, 0,5 s osien tila `pieceSaveData`-JSON), solmujen koukut
  `netNodeEv` (killNode/reviveNode, istutettu puu `plantNode` → `nr` + laji), tukit `netLogEv` (`lg.key`), sää `{t:'env'}` vain muuttuessa (`nwEnvTick`, tasaus 30 s,
  ero ≤ `NW_TSYNC` 0,0007 vrk ≈ 0,5 s), maanmuokkaus `tf` (`netTerraG`/`netTerraEv`/`nwTerraDo`), liput `fq`/`fv` (`NW_FLM`: resin, care, campX, sap, pakit, sunk;
  `netFlagTouch`), maassa olevan pakin varaus `gpakit` (`netPakkiOpen`), salamat `netBolt` (jakso `NW_BOLT_S` 6 s, todennäköisyys `NW_BOLT_P` 0,667, kohta 0–2 s). Vieraan pyynnöt `hit`/`pick`/`bld`/`rm`/`fix`/`pcd`/`drq`/`take`/`lk`/`lkEnd`;
  isännän vastaukset ja muutokset `nk`/`nr`/`lg-`/`pc+`/`pc-`/`ph`/`pd`/`dr+`/`dr-`/`drn`/`drp`/`pickOk`/`bldNo`/`rmOk`/`rmNo`/`took`/`lkOk`/`lkNo`/`fc`.
- Arvot: `NW_REACH` 4,5 m (lyönti/poiminta), `NW_TAKE_R` 3,6 m (maasta), `NW_BUILD_R` 16 m, `NW_DROP_R` 8 m, `NW_USE_R` 10 m, lyöntiväli ≥ 0,18 s,
  kosketusikkuna `NW_TOUCH` 2,5 s (vieraan muutos ei kumoudu isännän vanhalla tiedolla), varauksen odotus 5 s.
- Pelin tiedostot: `pieceSaveData` (save.js, sama tallennusmuoto), `chopDmg`/`pickDmg`/`treeFell`/`logBreak`/`rockBreak` (actions.js), `pieceRefund`/`pieceRemoveFx`
  (building.js), `lg.key` (resources.js), `n._fa` (state.js fallTree); vieraalla ei: kaatuvan puun saalis, `damagePiece`, katiskan oma saalis, marjojen uusiutuminen,
  pihkakulhon pudotus, oma säänvaihto ja tuuliarvonta, matojen arvonta kaivaessa (isäntä hoitaa). Estot (vaihe 5): luolasto/portaali/alttari, nukkuminen.
- Tehokkuus: osien tila vain tapahtumista (`NW_CONT` = palaminen, lämpö, edistyminen, pihkan kertymä; `c` = kaiverrus aloitettu/valmis), tasaus `NW_SLOW` 10 s,
  tilattomat osatyypit ohitetaan `NW_NOST`, skannaus leimalla (ei Settejä), yksin isännöidessä ei skannausta (`nwAny`). Vieras lähettää koko tilan
  `NW_FWD_T` 0,5 s toiminnosta, sitten vain tapahtumat (varatusta ikkunasta 1/s); isäntä välittää vieraan muutoksen muille heti (`nwRelay`).
- Sijainnit: `NET_HZ` 20, paikallaan `NET_IDLE_T` 0,2 s (`netSame`), `npState` toistaa edellisen asennon liikkeelle lähtiessä.
- **PÄÄTÖS (käyttäjä 16.12.): kirjanpito, ei kopioita.** Varaus / tapahtuma `netPieceTx` (`nwTxT`: tilallinen, ei ovi, ei varattava) / lunastus `netClaim`
  (`NW_CL`: rack, sunk, pdone, rd, pkg, pkput; isäntä samalla funktiolla) / tasaus `rs`→`fvr`/`pd` (`NETW.rsF`/`rsP`, `nwFlBusy`) / tallennus `netSaveOk` (vaihe 4).
  Listat rivi kerrallaan (`NW_FLM` `kl`, tunniste paikka); vieras ei saa lähettää `pakit`/`sunk`-lippuja (vain varaus/lunastus); pakin sulkeminen lähettää vain sen sisällön.
- Arvoesineet (`NW_VAL`): vieras ei aja `valuableCensus`ia; vieras ilmoittaa määrät `{t:'val'}` muuttuessa ja ennen `lkEnd`iä, isäntä kirjaa heti `take`-annossa
  (`g.val`), laskenta `netValHeld`. **PÄÄTÖS:** ei tietokantaa – maailma isännän selaimessa, reppu pelaajan omassa (vaihe 4).
- Yhdistetty mainiin PR #3 (v4.46 m0.03 hallinta) → tämä on v4.47 m0.04; KORJAUKSET 199–200.
- Testit: nettest 75 × OK (yhdistettynä PR #3:n kanssa; +38 vaihe 2: mm. työpisteet, viestimäärä paikallaan, sää, salama, kaivu, liput, taimi → puu, pakki, arvoesineet, lunastuskilpailu, tapahtuma, pakin nosto/lasku, tasaus, tallennussääntö), tarkistus.mjs KAIKKI OK (+1 rivi v4.46, 6 riviä päivitetty).

### v4.46 = m0.03 (moninpelin hallinta, 15.12.)
- **Vieras putoaa pelistä** (isäntä lopetti, yhteys katkesi, poistui itse): ei uudelleenlatausta. Peli jäätyy (`state` 'netend'), häipyy mustaan 1,4 s ("Yhteys katkesi"
  + syy), päävalikko ilman avointa maailmaa (`started=false`), ikkuna "Yhteys katkesi. Syy: …" (itse poistuessa ei ikkunaa). netmenu.js `nmLeave`, `#netFade`.
  Syyt isännältä `{t:'bye',why}` (`NET_BYE`: stop/world/quit). Muistissa isännän maailma → `NET.dirty` → seuraava `playSave`/`startNewGame` lataa sivun (main.js `netDirty`).
- **Isäntä:** Uusi koodi `netNewCode` (uusi PeerJS-tunnus, vanha `peer.disconnect()` – yhteydet säilyvät, `NET.old` suljetaan netStopissa); Lukitse `netLock`
  (`deny why:'lock'` → "Peli on lukittu – isäntä ei ota nyt uusia pelaajia."; kesken liittymisen olevat pääsevät lipulla `NET.tickets`, 120 s). Lukko säilyy sivun latauksen yli.
- **Viimeisin koodi** kentässä (`hmo_netlast`). **Nimi** pakollinen ennen isännöintiä/liittymistä (`nmNeedName`), vaihto kesken pelin `netRename` → `{t:'name'}`,
  chatiin "X on nyt Y.", nimikyltti vaihtuu.
- **Tauko:** vain isäntä (Tauko-tila valikossa) → `{t:'pause'}` → vieraalla maailma seis (`netFrozen`, main.js `netFrozenM`), banneri `#netPause`, äänet hiljaa.
  Vieraalla aina Käynnissä-tila (`netRunForce`, Tila-nappi piilossa) – oma valikko ei pysäytä; asetus palautuu poistuessa.
- **Chat:** viesti tulee/lähtee → ilmoitusääni (`chatSnd`, asetus Ilmoitusäänet). Puhelimessa chat vasemman yläkulman laatikoiden alle (`chatMobPos`), 5 riviä.
- Testit: nettest 37 × OK, tarkistus.mjs KAIKKI OK (+1 rivi).

### v4.45 = m0.02 (chat, 15.12.)
- Chat `js/netchat.js`: avaus `BIND.chat` (oletus Enter, Asetukset › Näppäimet), Enter lähettää, Esc sulkee; viestit isännän kautta (`{t:'chat'}`), 100 merkkiä,
  2 / s; rivit vasemmalla (#netChat), häipyvät 10 s; auki = 50 viimeistä vieritettävänä; liittymiset/poistumiset chatissa. Mobiili: Lisää › Chat (näkyy vain moninpelissä).
- 10 s liittymisestä (vieras) / pelin avautumisesta (isäntä): "Chat auki: paina Enter ja kirjoita viesti." (puhelimella "napauta Lisää › Chat").
- Yhteys: katkosvahti ajastimessa, taustavälilehti pitää yhteyden, latauksen armonaika (KORJAUKSET 197). Nimikyltti 2,2 × 0,55 m.
- Testit: nettest 25 × OK, tarkistus.mjs KAIKKI OK (+1 rivi).

### v4.44 = m0.01 (Online vaihe 1: prototyyppi, 15.12.)
- Moninpeli (PeerJS 1.5.5 repossa `js/lib/peerjs.min.js`, ladataan vasta tarvittaessa): isäntä avaa huoneen (6-merkkinen koodi A–Z/2–9 ilman O/0/I/1,
  PeerJS-tunnus `hiidenmaa-online-<KOODI>`), vieras liittyy koodilla → uudelleenlataus isännän kartalla ja seedillä (sessionStorage `hmo_netjoin`,
  ei vieraan omiin asetuksiin) → tilannekuva (serialize paloina 16 000 merkkiä, reppu tyhjä). Versioero → "Eri versio: isännällä X, sinulla Y".
- Muut pelaajat: makePlayer + nimikyltti, käsiesine, panssari, kävely/juoksu/kyykky/hyppy/uinti/kuollut, interpolointi 100 ms, 15 viestiä/s,
  enintään 4 pelaajaa, katkos 10 s. Poistuminen ja katkeaminen siivotaan + ilmoitus; isännän lopetus palauttaa vieraan valikkoon syyn kera.
- Vieras: ei tallennusta (`saveGame` → false, Tallenna nyt piilossa), lyönti/E/rakentaminen/pudotus estetty ilmoituksella (`netGuestBlock`).
- Valikko: Yksinpeli (ent. Maailmat) / Moninpeli. Moninpeli-näkymä: nimi, Liity, moninpelimaailmat (Isännöi, Nimeä, Yksinpeliin, Poista, uusi),
  Tuo yksinpelistä (Siirrä/Kopioi), pelissä "Avaa tämä maailma moninpeliin", Lisäasetukset › yhteyspalvelin (`hmo_nethost`, `?peerHost=`).
- Maailmalistat save.js: `curList`, `listKey`/`listMeta`/`worldMove` (kuvat mukana, `shotCopy`); kuvakaappausavain moninpelissä `mp<i>:…`.
- Päävalikon ONLINE: kirjaimet nousevat hehkuen yksitellen, kultainen kiiltoaalto, sykkivä hehku, kipinät (css `.olOn`). Versio "4.44 m0.01".
- Testit: `tools/nettest.mjs` 22 × OK (oma PeerServer), tarkistus.mjs KAIKKI OK (+3 riviä), full157 kartat 0 ja 3 ilman virheitä. KORJAUKSET 196.

### v4.43 (Online vaihe 0: erotus yksinpelistä, 15.12.)
- Selaimen tallennusavaimet `hmo_` (ennen `hiidenmaa_`, ~40 avainta: maailmat, asetukset, näppäimet, kartta, seed, vinkit …), sessionStorage samoin, IndexedDB `hmo_kuvat`.
- Maailmat-näkymään "Tuo yksinpelin maailmat (N)": kopioi maailmat (+ kuvakaappaukset uudella paikkanumerolla) ja puuttuvat yleiset tiedot (`SP_COPY`). Ei poista alkuperäisiä.
- Manifestit (`/hiidenmaa-online/`), og/twitter-osoitteet ja otsikot "Hiidenmaa Online", `.github/ISSUE_TEMPLATE/config.yml` uuteen repoon.
- Tarkistusrivit: avaimet + manifestit + og:url, tuonti (kopio, ei kahdesti, alkuperäiset säilyvät).

### v4.42 (käyttäjä 15.12.: 1.0-julkaisu)
- BETA-teksti pois päävalikosta: logon alla "1.0". README:n alarivi "EricStudios · versio 1.0".
- Vanhat BETA 1.0 -tarkistusrivit muutettu tarkistamaan "1.0".

### v4.41 (käyttäjä 15.12.: mobiilin rakennusosan tietoikkuna)
- Puhelimella tietoikkuna aluksi vain 3D-kuva; vieritys näyttää tiedot ja lukitusnapin, ei sulje ikkunaa (KORJAUKSET 195). Irrotuksen jälkeen näkyy 3 s (ennen 1,5 s).
- Mobiilin onki ja virveli tarkistettu (heitto, koho vedessä, virvelin kelaus) – toimivat.
- Tarkistusrivi v4.41.

### v4.40 (käyttäjä 14.12.: ensimmäisen ongen ilmoitusääni)
- eka_onki jäi kesken: äänityökalu käsitteli sen silmukkana (`act`). Kalastuksen `act` tyhjäksi, ääni käsitelty uudelleen (KORJAUKSET 194).
- Tarkistusrivi v4.40.

### v4.39 (käyttäjä 14.12.: kiviarkku ja arkkujen suunta)
- Kiviarkku kivinen (`makeChest('kivi')`, ei riimuja), kiviovien lehti kiveä (rautaoven tapaan lehti nimen materiaalia). Muut kivi-osat tarkistettu: jo kivisiä.
- Arkun kansi saranoitu takareunaan (oikein). Ulottuvuuksien arkut ja hautakirstut käännetään `chestFace`:lla avoimeen suuntaan, törmäyslaatikko käännön mukaan; kiviröykkiön arkku kulkuaukkoon (KORJAUKSET 193).
- Tarkistusrivi v4.39.

### v4.38 (käyttäjä 14.12.: hakukenttien kirjoitus)
- Kaikki hakukentät (rakennus, reppu, Å) kuten Å-valikko: pois napsautuksen jälkeen kirjoitus aloittaa uuden haun (KORJAUKSET 192).
- Tarkistusrivi v4.38.

### v4.37 (käyttäjä 14.12.: hakukentän ruksi)
- Rakennusvalikon ja repun hakukentän ruksi tyhjentää haun ja palauttaa listan (`vcSearchClear`, KORJAUKSET 191). Muu koodi ennallaan.
- Tarkistusrivi v4.37.

### v4.36 (käyttäjä 14.12.: selaimen Esc-ilmoitus puhelimessa)
- Puhelimen mobiilitila ei pyydä hiiren lukitusta (`requestLock` + `MOB.on`), joten selaimen ilmoitus "Saat kohdistimen näkyviin painamalla Esc" ei tule. Lukituksen vapautus ei pysäytä peliä mobiilissa, `mobLockOff` (KORJAUKSET 190).
- Tarkistusrivi v4.36.

### v4.35 (käyttäjä 13.12.: varjon rako, kirjoitusvirheet)
- Auringon varjo alkaa esineen juuresta: siirtymä texelin mukaan metreinä `sunBiasApply` (oli kiinteä bias → ~15 cm rako matalalla auringolla), normaalisiirtymä estää näppylät (KORJAUKSET 188).
- Kirjoitusvirheet korjattu (Voikko: sanasto + kielioppi): kaadoit, sytyit, repussa, uponnut, onkija, hiillos, ulospäin, väärin päin (KORJAUKSET 189).
- Tarkistusrivit v4.35 (2 kpl).

### v4.34 (käyttäjä 13.12.: kuu, horisontti, majakat, häikäisy varjosta, lopputekstien ohitus, heijastukset)
- Kuu uudelleen: varjostinkiekko (meret, kraatterit, sädekraatterit), oikea vaihe, maanheijaste, päivällä läpikuultava, matalalla lämmin, hehku yöllä (`moonTick`). Esikerrottu sekoitus (pimeä puoli ei tummenna taivasta), hämärässä vaaleammat meret; NaN-sävyvirhe korjattu (KORJAUKSET 185).
- Horisonttirengas `horizonBand` pehmentää taivaan ja kaukaisen meren rajan kaikilla asetuksilla (piirtyy veden jälkeen, `renderOrder` −0,5; peitto veden reunan kulmaan `uE0`).
- Pomosaaliin ja hautakasan majakkasäteet häivyttävät esiin (`BEAM_FADE_*`, `GRAVE_BEAM_R`).
- Häikäisy varjosta aurinkoon heti oikealla hetkellä (`glareShade`, `GLARE_DK_T` .1).
- Heijastuksen peittonäytteet kiekon ytimeen (`RAYS_PK_R` .5); prismajuovat 55 % ja sateenkaarirengas 30 % päivistä.
- Valopylväät +5 % nousu- ja laskujaksoilla (`FR_RAMP_ADD`).
- Lopputekstien ohitusteksti alustan mukaan, puhelimella napautus ohittaa, merkki läpinäkyvämpi.
- Varjon suunnan vaihto tasaisemmaksi: ei nollavoimakkuutta (`SHX_MIN`), varjokartta joka ruutu siirtymän aikana, `SHX_T` .6 (KORJAUKSET 186).
- iPhone: harmaan palkin ohje `#fitHint` mittaa kankaan todellisen peiton (`fitBad`/`fitArea`), myös selaimessa (KORJAUKSET 187).
- KORJAUKSET 181–187. Tarkistusrivit v4.34 (6 kpl) + laajennetut v4.33 varjo ja v4.03 sovitus.

### v4.33 (käyttäjä 13.12.: valopylväät matalalla, musiikkilista, asetukset ja näppäinohje, aurinko, peitto, varjot, kontrasti)
- Valopylväät matalalla auringolla: `frElK` nopea nousu 17°→24°, päivän taso `FR.lowK` 40–100 %.
- Musiikkilista: `muJbLive` (odottava säilyy), `MU.jb.stop`, `muSoon`/`muKick` eivät ohita (KORJAUKSET 177).
- Asetusten tarkistus: kaikki SET_PAGES-avaimet vaikuttavat (myös settings.js:n sisällä: `autoOn`, `applyGfx`, `hudScaleApply`, `invertY`); kuvaukset päivitetty (shafts, forestRays, flare).
- Näppäinohje `ALL_KEYS`: Kalastaessa-osio, kalakirja ← → / A D, sliderin nuolet, rakennusvalikon I, rullaklikkaus, istu.
- Peittotesti kova/pehmeä (KORJAUKSET 178), pehmeä aurinko `sunDisc`, häikäisyn laajeneva ympyrä, varjovalon ristihäivytys `SHX` (KORJAUKSET 179).
- Kontrasti: `SUN_LUX` .93, `FOREST_SH` .2 → .26, `OPEN_SH` .4 → .46. Ulottuvuudet: valot × .36, kantama × .6, tausta × .22, usvan sävy × .32 (1. vaihe .55/.72/.45/.5, käyttäjä: "vieläkin pimeämmiksi").
- Olentojen HP-palkki: `m.barH` lepoasennosta `spawnMob`issa (KORJAUKSET 180).
- Tarkistusrivit v4.33 (9 kpl), v2.34/v2.33 varjoarvot päivitetty.

### v4.32 (käyttäjä 13.12.: häikäisy, prismajuovat, sateenkaarirengas, valopylväspäivät)
- Kaari ilman saumoja `HALO_C`/`haloArc`, juovat `FLARE_SP_SOFT` (KORJAUKSET 176).
- render.js `GLARE`/`glareTick`/`glareDark`/`glareEnv`/`glareFire`, `#glareFx` (style.css), environment.js `RAYS.kb`; `flareSpHero`/`flareSpStr`/`specStreak`, `flareHalo`/`flareHaloDraw`/`flareHaloAng`/`sunElDeg`; forestrays.js `FR_DAY_P` 0,7, `FR_FAINT_P`/`FR_FAINT`/`FR.dayK`. Tarkistusrivit v4.32.

### v4.31 (käyttäjä 13.12.: linkin esikatselukuva)
- index.html `og:*`/`twitter:*`/`description`, `img/esikatselu.jpg`; tarkistusrivi v4.31.

### v4.30 (käyttäjä 13.12.: puhelimen aloitusnappi ei maailman käynnistyksessä)
- boot.js `gate` + `!pend`; tarkistusrivi v4.30; KORJAUKSET 175.

### v4.29 (käyttäjä 13.12.: valopylväät 17°:sta, maahan asti, maata kohti himmeämpi; Lalligaattori)
- forestrays.js `frElK`, `FR_EL_PRE*`, `FR_LEN_*`, `FR_GND_*`, `FR_LOW_S`, varjostin `vG`/`vLo`; ending.js nimi; tarkistusrivit v4.20 (20° tosi haalea), uusi v4.29.

### v4.28 (käyttäjä 13.12.: V-säteet, illan valo liukuu, kangas/niitty heikommin, Kalmankehän paadet, prismaheijastus)
- environment.js `HEMI_*`/`_cHemiDay`, `moonPhase` (dayN + dayT); forestrays.js `FR_PROF` (nurkat), varjostin `prof` V-kulma + `vB`, `FR_LEN_J`, `FR_SIDE_A`, `FR_AC` 4, `FR_BIO` (kangas .3, meadow .15), `FR_BIO_ANY` .25, `frStones`/`frStoneK`/`FR_ST_*`; render.js `flareSpec`/`flareSpecDraw`/`FLARE_SP_*`/`RAYS_SP`.
- Tarkistusrivit: v4.28 V-säde + biomit + hemi/kuu, v4.28 prismaheijastus (+ auringon säteiden arvot ennallaan), v4.28 Kalmankehä; v4.26-rivi → v4.26–v4.28.

### v4.27 (käyttäjä 13.12.: valopylväät ääriviivasta, kohdalla läpikuultava, avoimella huomaamaton, aurinko 24°–68°)
- forestrays.js varjostin uusittu (`prof`, `segD`, `iD`, `uPl`), `FR_PROF`, `frShade`, `frF`; poistettu `FR_KIND_P`/`FR_OUT`/`FR_HUG`/`FR_CURVE_L`/`FR_BOW`; tarkistusrivit v4.20 (20° = 0), v4.25 ja v4.26–v4.27 (varjostin kääntyy); KORJAUKSET 173.
- Arvot: `FR_OPEN` .12, `FR_WALK` [1,2, 7], `FR_WALK_MIN` .08, `FR_SPREAD` .7, `FR_THIN` .3, `FR_MID_P` .15, `FR_NEAR_A` .4, aurinko 24/36/50/68°.

### v4.26 (käyttäjä 13.12.: valopylväiden ulkoasu – himmeämmät, vaihtelevat, reunoilta, kaarevat, katselukulma)
- forestrays.js varjostin uusittu (`iC`, `uCol2`, lajit, `own`), `frBaseY`, `FR_TREE` reunat; tarkistusrivi v4.26, v4.25-rivi päivitetty (`FR_A` ≥ .3).
- Arvot: `FR_A` .38, `FR_KIND_P` [.3,.5], `FR_HUG` [.9,.55], `FR_CURVE_L` 1,45, `FR_BOW` .1, `FR_SEG` 12.

### v4.25 (käyttäjä 12.12.: valopylväät näkyviin, pimeässä kirkkaammat, esiasetusten tarkistus)
- forestrays.js uusittu (`frScan`, `frAreaK`, `uR`, `FR.fly`, `FR.dark`; poistettu `frMap`/`frDens`/`FR_POP`/näkökeilan esto); settings.js `forestRays` Medium→ + `SET._v` 11; tarkistusrivit v4.20/v4.21/v4.22 päivitetty, uudet v4.25 (valopylväät, esiasetukset); KORJAUKSET 172.
- Arvot: `FR_RANGE` 30, `FR_EDGE` 8, `FR_N` 40, `FR_A` .6, `FR_IN` 1,2, `FR_SLOT` 2,5, `FR_DAY_P` .8, `FR_EL` 42 ± 28, `FR_WIND` 7/5,5, `FR_DK` 1,1.
- Ideajono: valopylväät myös pilvien raoista (paikallinen aukko pilvimatossa), jos käyttäjä haluaa.

### v4.24 (käyttäjä 12.12.: Poistu sulkee oikeasti – asennus sovellukseksi)
- `manifest-pc.webmanifest` (uusi), boot.js manifest myös tietokoneelle + `window.__inst` (`beforeinstallprompt`/`appinstalled`); main.js `quitInstallHtml`, `#bInstall`, `quitStandalone` (F11-korjaus), `quitHow` (sovellusikkuna); tarkistusrivi v4.24; KORJAUKSET 171.
- Päätös: ei automaattista "siirtoa uuteen välilehteen" (latautuisi kahdesti ja jättäisi vanhan välilehden) eikä palvelutyöntekijää (välimuistiriski, KORJAUKSET 31).
- Ideajono: asennusnappi myös päävalikkoon/asetuksiin, jos käyttäjä haluaa.

### v4.23 (käyttäjä 12.12.: Poistu sulkee ikkunan tallennuksen jälkeen, kaikilla alustoilla)
- main.js `QUIT.closing`, `QUIT_CLOSE_WAIT`, `quitStandalone`/`quitHow`, `unloadSave`/`UNLOAD_SAVE_GAP` (pagehide + visibilitychange), beforeunload ohittaa `QUIT.closing`; css `#quitScr .qHow`/`.qNote`; tarkistusrivi v4.23; KORJAUKSET 170.
- Päätös: 2 min automaattitallennus pysyy; beforeunload-kysely pysyy tavallisessa sulkemisessa (suoja vahinkosulkemiselle), vaikka peli nyt tallentuu myös silloin.
- Ideajono: asennetun sovelluksen (PWA) ohje päävalikkoon, jotta Poistu sulkee aina (ei selaushistoriaa).

### v4.22 (käyttäjä 12.12.: rullaklikkaus, palaminen palkissa, mobiilin esikatselu, valopylväät, osoitin)
- render.js `MEADOW_COL`/`KOIVU_COL`, resources.js `GRASS_DEF` (niitty, koivikko); style.css `#endS` fonttikoot ×1,1 + `.enRoll` leveys;
- input.js `wheelHand`/`wheelClick`/`vcDraw`; ai.js `SUN_BURN_T`, `m.sunHp0`; buildinfo.js `BI_TOUCH_T`/`BI_TOUCH_KEEP`/`binfoMobPlace`/`binfoEatClick`; index.html `#bMobTip`; css `.biHold`; forestrays.js `FR_EL` 42/`FR_EL_W` 22, `FR_WIND` [4.8,3.8], `FR_WX`, `FR_ANY_P`/`FR_BIO_ANY`/`FR_NO`/`frBioK`, `FR_HI`, `FR_POP`/`FR_VIS_IN`/`FR.vis`, `FR_NEAR` 100; main.js `ui3dCost`/`UI3D_COST_K`/`UI3D_GAP_MAX`; ui.js `htmlIf`/`styIf`; KORJAUKSET 169; tarkistusrivi v4.22.
- Ideajono: sama katsesuunnan häivytys muille kaukaisille yksityiskohdille (vaatii materiaalikohtaisen läpinäkyvyyden – tutkittava suorituskyky ensin).

### v4.21 (käyttäjä 12.12.: valopylväät tiheimpiin kohtiin, myös Aarnimetsä)
- forestrays.js `frDens`, `frMap` (tiheys), `FR_BIO`/`FR_TW`/`FR_DR`/`FR_DENSE`, `FR_TREE` manty + aarnipuu, `uFog`, `G.dm`/`G.b`; tarkistusrivi v4.21.

### v4.20 (käyttäjä 12.12.: metsän valopylväät)
- uusi js/forestrays.js (`FR`, `frMap`/`frScan`/`frTrees`/`frCond`/`fraysTick`, `FR_TREE`); environment.js kutsu; settings.js `forestRays` (SET_DEF, PRESETS 5–7, SET_PAGES, PFK, setRow); index.html `__GJS`; tarkistusrivi.
- Ideajono: valopölyhiukkaset säteisiin (Ultra), sama efekti Korpimetsään harvemmin.

### v4.19 (käyttäjä 12.12.: musiikki tauolla veden alla, valas useammin)
- boot.js `muUw`, `MUC.UW_OUT`/`UW_IN`, `muStart`-esto (`MU.uw`); main.js `musUwTick`, musicTick-haara (`jbGameStop`, tauko → `M.set`); audio.js `WHALE_*`, `WHALE_RETRY`; tarkistusrivi; KORJAUKSET 168.

### v4.18 (käyttäjä 12.12.: tömistyksen väistö, ulottuvuuksien suorituskyky, pimeneminen)
- state.js `stompDmg`/`AIR_STOMP_K`; ai.js `sunShadowGate`, olentojen sumurajaus, `batmFlick`; resources.js `cullStatics` `DUN_ST_PAD`, `statDim`; environment.js `BATM`, pilvet ulottuvuudessa; ui.js `batmSurge`; index.html + css `#bossDark`; save.js `safeSpot`; KORJAUKSET 167; tarkistusrivi.

### v4.17 (käyttäjä 12.12.: pomomusiikki, musiikkilista, pomoalueen usva, tömistys)
- main.js `bossMusOn`/`BOSS_MU_EARLY`, `jbGameStop`; index.html `__ldShow`; environment.js `BFOG`/`bossFogMul`, settings.js `BFOG.ultra`, dungeons.js `smkDraw`; state.js `slamZone`/`SLAM_R`/`NOVA_R`, `shockwave`-vapautus; ai.js, dungeons.js iskut; tarkistusrivi.

### v4.16 (käyttäjä 12.12.: kuoleman äänet)
- audio.js `deadHush`, `DEAD_FADE_P`/`DEAD_BACK`, `gameSndTick` reagoi `P.dead`:iin heti, kuolinhuuto `o.over`; main.js `musicTick` `DEAD_MU_FADE`; tarkistusrivi.

### v4.15 (käyttäjä 12.12.: pahuuden aalto, Hautakummun uloskäynti)
- cycle.js `cycGreyTick` (ei välähdystä, `GRASS_CYC`), resources.js `grassCompile` aallon harmaus, environment.js `moorSatSet` 2 %; actions.js `safeSpot`/`BARROW_EXIT_DX`, dungeons.js `exitRealm`; KORJAUKSET 166; tarkistusrivi.

### v4.14 (käyttäjä 12.12.: esineet seinien läpi)
- collision.js `dropHit`/`reachClear`; state.js `dropMoveXZ`, `playerDrop` aloituspaikka, poiminnan ulottuma; actions.js `findInteract`; KORJAUKSET 165; tarkistusrivi.

### v4.13 (käyttäjä 12.12.: iPhonen Buffer-virhe, DEV-ilmaiset parannukset)
- audio.js `tgPlay`/`mSnd`/`loopSrc` puskuri kerran; ui.js `upgradeInfo` (DEV: mikä tahansa työpiste), parannus `payReq`, `costChips`/reseptirivit/koristelu DEV vihreänä, `recipeKnown` DEV; KORJAUKSET 163–164; tarkistusrivi.

### v4.12 (käyttäjä 12.12.: pääosuman tärinä)
- mobile.js `RUMBLE.head`; state.js pääosuma `hit=2`; tarkistusrivi.

### v4.11 (käyttäjä 12.12.: loiskahdus, musiikkilistan teksti)
- fishphys.js `FP_SPLASH_V` 1,2; settings.js `.jbOff` teksti; tarkistusrivi.

### v4.10 (käyttäjä 12.12.: pikapaikan nimi väärässä kohdassa puhelimella)
- ui.js `showHotName` (#hud-suhteellinen, `HN_GAP`, palkkien väistö puhelimella); style.css `html.mob #ammoT`, `html.mob #fishHud`; KORJAUKSET 162; tarkistusrivi.

### v4.09 (käyttäjä 12.12.: kaukaiset äänet, joystickin juoksuraja, tapahtumamusiikin tarkennus)
- audio.js `FAR_SND`/`farK`/`farLpf`/`farEcho`, `plSnd` etäisyyssuodatus + kaikulähetys + `o.big`-kaiku, `tgPlay` kaiku `TG_BIG`; state.js puun tömähdys `big:1`; mobile.js `MOB_RUN_EX` 1/6 halkaisijasta (`T.bx/by`); tarkistusrivi + v2.31/v4.07-rivit.

### v4.08 (käyttäjä 12.12.: musiikkilistan hiljennys, pomosilmukka, karjunnat, tärinä, orkesteri)
- boot.js `__acSfx`, `JBD`/`jbDuckSet`/`jbDuckTick`, `MUJ.OUT` .7, `LOOP`/`MU_LOOP`/`muLoopOf`/`muLoopMk`/`muLoopTick`/`muLoopKill`, `BOSS_GAP`/`VB_GAP` .02, `__mus.LOOP/LP/loopTick`, `jb.D/duckTick`; audio.js `__acSfx`-väylä, `BOSS_MUS_K`/`CRE_TAIL`/`musOn`/`bossRoar`; ai.js + dungeons.js karjunnat ja tärinä; cycle.js tärinä; mobile.js `RUMBLE.slam`; settings.js `.jbOff`, äänisäätimien kuvaus näkyviin; ending.js orkesteri; style.css `.jbOff`, `.volV`/`.volN`; KORJAUKSET 160–161; tarkistusrivi + v4.05–v4.07-rivien `===true`.

### v4.07 (käyttäjä 12.12.: silmukat, suoaskeleet, joystick, ääniesimerkit, ohitus)
- audio.js `loopBake`/`loopSrc`/`LOOP_X_*`, `sndStream` ristihäivytys (`STREAM_XF`), `AMB_WX_FADE`, `HUM_*`; process_sounds.py `askel_suo`-profiili + `SOFT_EV` (21 suoaskelta uudelleen); mobile.js `MOB_RUN_EX`/`MOB.jrun`; settings.js ääniesimerkit; boot.js/main.js mobiilin ohitusteksti; KORJAUKSET 159.

### v4.06 (käyttäjä 12.12.: iPhonen kotinäyttö, liikeanturin lupa)
- boot.js `fixDims`/`pwaNow`/`ROT.fix`/`rWraw`/`rHraw`, `MOTION_LS`/`ROT.motionAsk`/`motionOff`, `onOri` + `SET.mobMotion`; style.css `html.fitFix`; settings.js `mobMotion` (SET_DEF, ctl, rivi, tgl kysyy luvan); KORJAUKSET 158; tarkistusrivi.

### v4.05 (käyttäjä 12.12.: tärinä)
- mobile.js `mobBuzz` tyhjä, `rumble`/`rumbleOk`/`rumbleK`/`RUMBLE*`; koukut actions.js, state.js, building.js, audio.js, ai.js, dungeons.js, effects.js; settings.js `vibGame` + tärinärivit Ääni-sivulle, `mobVib` pois; tarkistusrivi + v3.50-rivi päivitetty.

### v4.04 (käyttäjä 12.12.: äänisäätimet)
- audio.js `HENG_V` .512, `plMouth`/`PL_MOUTH_G`/`PL_MOUTH_KEHO`, `PLV.gainV`, `plVolApply`, `VOL_*.voice`, valas `cat:'cre'` + `WHALE_CRE_K`; settings.js `voiceVol` (SET_DEF, SET_PAGES.snd, rivi, sidonta), Olennot → Eläimet ja olennot; tarkistusrivi.

### v4.03 (käyttäjä 12.12.: iPhonen vaaka-avaus)
- boot.js vahti `ROT.fit` (`fitKey`/`fitCheck`/`fitBurst`/`fitBad`/`fitHint`, `FIT_*`), style.css 100 % kangas + `#fitHint`; KORJAUKSET 157; tarkistusrivi.

### v4.02 (käyttäjä 12.12.: puhelimen kuvaustila)
- mobile.js nappi 'photo' (Lisää-rivi), `mobPhotoSet`/`mobPhotoZone`/`MOB_PHOTO_R`/`MOB_PHOTO_TIP_T`, mobTouchStart/mobTapAct/mobTick ehdot; style.css `html.mob.mobPhoto`, `#mobPhotoTip`; tarkistus 'v4.02 mobiilin kuvaustila'.

### v4.01 (käyttäjä 12.12.: aloituslogo pienempi)
- style.css `#splash #spLogo` leveys `min(760px,36vw,78vh)` kaikille, `html.mobB`-sääntö poistettu; puhelimen studiosivu: `.spStudioN` min(8,5 vh, 4 vw), `.spAmp`, `.spCopy` min(2,1 vh, 1 vw); tarkistusrivi.

### v4.00 (käyttäjä 11.12.: musiikkilista)
- boot.js `__mus.jb` (MUJ, muJb*), muStart/muSet/muSave/muEndSoon/muNow kuuntelun ehdot; settings.js musiikkilista + avaus `JB_LS`; ending.js `jbWon`; style.css `#jbList`; tarkistus 'v4.00 musiikkilista'. Selaintesti (oikea musiikki, Range-palvelin) + puhelinkuvat; tarkistus KAIKKI OK.

### v3.99 (käyttäjä 11.12.: puhelimen kalakirja ja ikkunat)
- style.css `html.mob .panel:not(#inv){box-sizing:border-box}` (KORJAUKSET 155), mobiilin kalakirjan tyylit (aukeama, ruksi kehyksessä, pienempi sivun täyte, `.fbIn` vieritys), `#progP .lv` nowrap; korjauksen reiluustesti (tarkistusrivi 'v3.99 korjaus sama kaikilla alustoilla'); fishbook.js `fbFit`/`fbFitIn` (fishBookRender + kääntyvä lehti), mobile.js mobTick `MOB.fbK`. Mittaus 5 puhelinta × 12 näkymää: ennen 3 ikkunaa yli näytön + kalakirja leikkautui, nyt kaikki OK. tarkistus KAIKKI OK.

### v3.98 (käyttäjä 11.12.: päällekkäiset pinnat)
- js/zfight.js (uusi, `__GJS` render.js:n jälkeen), kutsut pieces.js `buildPieceMesh`, models.js `makeHeld`/`buildArmor`, mobs.js `spawnMob`, landmarks.js `makeChest`, fish.js `sunkBuild`; kohopenkin kivet; tools/zfight.mjs. Juhlapöydän vertailukuva: liinat eivät enää läikity. tarkistus KAIKKI OK.

### v3.97 (käyttäjä 11.12.: rakennusten korjaus)
- input.js/inspect.js `curWeapon().cat` (KORJAUKSET 153); building.js `REP`, `repairCost`, `repairNeed`, `repairOutline`, `repairTick`, `repairHintHtml`; main.js kutsu; ui.js #buildhint-rivi; mobile.js `mb_brep`/`mb_brem` kohteen mukaan; css `.repH`. Tarkistusrivi 'v3.97 korjaus tähtäimen kohteeseen'.

### v3.96 (käyttäjä 11.12.: puhelimen pomopalkki)
- style.css `html.mob #bossbar` pienemmät mitat, mobile.js `MOB_BB_GAP`. Kuvat Galaxy/iPhone vaaka + kierretty pysty: palkki 260×42 px (oli 375×58) iPhone 13:lla, kiinni napeissa. tarkistus KAIKKI OK.

### v3.95 (käyttäjä 11.12.: ongen äänet)
- fish.js `fishReelSnd` (isku: kelaus vain kelalla), tackle.js `tkReelOn`, `tkCrank`/`tkDrag` vain kelalla. Selaintesti: onki → heitto, ei kelausta; virveli → kelaus + veivaussilmukka. tarkistus KAIKKI OK.

### v3.94 (käyttäjä 11.12.: istuminen)
- player.js `SEATS.leiripenkki`, `sitStart(p,sp)`, `h:p.sh||S.h`, `sitHold` hyväksyy `S.p.camp`; story.js `c.bench.seat`; actions.js `findInteract` istuessa null, istuimet `kind:'seat'` + tarkka katse `look===2`/`SEAT_LOOK` [0,05, 0,14]; mobile.js napautus istuessa → nousu. Tarkistusrivit v3.94 (korvaa v3.90 "Nouse").

### v3.93 (käyttäjä 11.12.: iPhone, kyykkytähtäin)
- `#dropRet` pois #hudista (index.html), `position:fixed` (style.css), `updDropRet` piirtää näytön pikseleinä ilman zoomin kompensointia (ui.js). KORJAUKSET 151 täydennetty, tarkistusrivi v3.91 päivitetty.

### v3.92 (käyttäjä 11.12.: raahaus sormella, tähtäinnapit)
- mobile.js `MOB.sd`/`mobDragMove`/`mobDragEnd`/`mobDragHover`, `MOB_DRAG_PX` 10; ui.js `slotDragDrop` (yhteinen hiiren kanssa), `uiBtnHeld` huomioi `MOB.sd`; style.css `html.mob .panel .slot[data-g]{touch-action:none}`, `.mbDrag`, `#ghostIt.drag`.
- `MOB_BTNS` `aimS`/`aimB` (ryhmä `w` → `#mobW`), kuvakkeet `MOB_ICO.aim`/`blink`, `aimHint` mobiilihaara. KORJAUKSET 152, tarkistusrivit v3.92.

### v3.91 (käyttäjä 11.12.: Samsung, kyykkytähtäin)
- `updDropRet` viewBox + `hudZoomK()` (ui.js), `html.mob #cross` (style.css). KORJAUKSET 151, tarkistusrivi v3.91.

### v3.90 (käyttäjä 11.12.: myöhäiset ohjeet piilossa)
- `RCP_HIDE_LVL`/`recipeHidden` (progress.js) + `recipeKnown` (ui.js); J-listan koetusrivi piilossa ennen tasoa 35; `findInteract` → `{kind:'sit',label:'Nouse'}`. Tarkistusrivit v3.90 ×2.

### v3.89 (käyttäjä 11.12.: koetukset, istuminen, uni, uusi kierros)
- Hiiden koetukset `ODDQ`/`oddEv`/`oddTick`/`oddRows`/`oddPick` (progress.js); istuminen `SEATS`/`sitStart`/`sitStand`/`sitHold` + Tuoli; `fadeTo(cb,hold)`; `js/cycle.js` (`CYC_LVL`, `cycKOf`, `cycStart`, `cycScale`, `cycDmgK`, `cycKillXp`, `CYC_W`, `curseK`), Kalmanuhri, `#endSkip`. Tallennusmuoto ennallaan (v 12; uudet `flags.odq`, `flags.cyc`). Tarkistusrivit v3.89 ×3. KORJAUKSET 150.

### v3.88 (käyttäjä 11.12.: palkinnot tason 30 jälkeen)
- 10 hienoa kalustetta (35…80, `fine`/`fineBase`/`fineSwap`), sankarin laatta 85 (`HERO_PLAQ`), panssarin koristelu 90/100/110 (`ARMOR_ORN`, `s.orn`, `armorK`, `armorOrn`), riimut/BETA hienosäätö, hirvensarvien seinäkorjaus. Tarkistusrivit v3.88 ×2.

### v3.87 (käyttäjä 11.12.: pursotetut pudotukset, 5 sisustusesinettä)
- `icoExtrude`/`ICOX_*`/`_icoXGeo` (state.js), 7 tasoa → 1 kappale. Kalusto: astiahylly, kangaspuut, kantele, hirvensarvet, tapionveistos. Tarkistusrivit v3.87 ×2.

### v3.86 (käyttäjä 11.12.: musiikit, kalastusäänet, valas, koristekalusteet, BETA 1.0)
- `niittylehto`/`aarniyo` + `musDuskExit`; `LOOP_SEG`/`LOOP_LEN`/`FILT_EV`, `jarru_nykii`, `PEAK_EV` kala_pomppii; `tkCrank`/`tkDrag`/`tkLoopTick`; `PL_ALIAS`/`plAlias`; `FP_SPLASH_*`; `whaleTick`/`whaleSea`; 5 kalustetta; BETA 1.0 (`.mBetaT`/`.mVer`), Early Access pois. KORJAUKSET 147–148. Tarkistusrivit v3.86.

### v3.85 (käyttäjä 11.12.: katot ja huonekalut, kodin lämpö, G-jatko, äänipaikkamerkit)
- Kattojen liitokset `roofJoin`, kulmakatot (8) `roofCorner`; kaluste seinää vasten `furnWallSnap`, ruudukko seinään tähdätessä `gridOrigin`; katon jatko `roofJatko`, lattian jatko jatko-tilassa; kodin lämpö testattu 20 talolla; kalastusäänet äänityökaluun `KAL_EV`. KORJAUKSET 144–146. Tarkistusrivit v3.85.

### v3.84 (käyttäjä 11.12.: hiidenkarhu jäi loikka-asentoon ilmaan)
- `lungeLive`/`LUNGE_LIVE`, `L.at`; `mobDeathAnim` nollaa loikan, ruumis maahan; `moveMob` `MOB_DOWN_K`/`MOB_LAG_MAX`/`MOB_SINK_MAX`. KORJAUKSET 143. Tarkistusrivi v3.84.

### v3.83 (käyttäjä 11.12.: irrotuspelin alue vaihtelee, ennätyslaatat vain ennätyksille)
- `hgWidth`/`HG_ZW_MIN`/`HG_ZW_POW`: alue 20 % … 10 % tilanteen mukaan; kapeimmille oma otsikko. `fbTopSp`: laatta vain parhaalle saaliille ("🏆 Paras saalis"), korvaa Arvokkain-rivit; naulakossa kalastajarivi vain nimellä; päivän +1-virhe pois. Tarkistusrivit v3.83.

### v3.82 (käyttäjä 11.12.: viehe roikkuu siimassa oikein päin, vahva kala kelautuu ilman jatkuvaa kävelyohjetta)
- `tkLureOrient`: yläpää siiman puolella (kelaus yläpää edellä, heitto ja vajoaminen alapää edellä).
- Vahva kala kelalla: `WH_P` 0,15, `WH_STA` 0,6, `WH_MAX` 1, `REEL_WH` 0,5, `REEL_JIT` 0,45 – pelkkä kelaus tuo, nykien; kävelyohje harvoin. Rantaan raahaus: `BEACH_MAX` 6 s, kalan oma liike pois raahauksen ajaksi (KORJAUKSET 142). Tarkistusrivit v3.82.

### v3.81 (käyttäjä 11.12.: kela kelaa, onki ennallaan, vieheiden liike ja koukut)
- Kelallinen väsytys (`I.reel`, `FPX.REEL_*`, `WH_P`/`WH_T`, `BEACH_K`, `fpFxWalk`, `.faR`, mobiili "Kelaa"); vieheet 0,7 + `tkLureOrient` + `tkTrebleMesh`; `TK_SINK` 0,22 → 0,286, `TK_RISE` 0,5 → 0,3; roska maalla käsin. KORJAUKSET 142. Tarkistusrivi v3.81.

### v3.80 (käyttäjä 11.12.: Kalmansaarten kalat, pelattu aika, uusiutuminen)
- `MAPS[1].lakes` 3 vettä (yksi suolampi) → 18/18 kalaa; `PT_SAVE_T` 60 s + `pagehide`/tauko/poistu/automaattitallennus; `traceNear` (`TRACE_R` 3) uusiutumiseen. Tarkistusrivi v3.80.

### v3.79 (käyttäjä 10.12.: portti, DEV-tila)
- `portalAutoOpen`; `?dev=1` vain localhost/file (KORJAUKSET 140); tarkistusrivi v3.79.

### v3.78 (käyttäjä 10.12.: vakaus ja virheruutu)
- Virheruudun sulku 4× / 2 s, latausvahti etenemisen mukaan (KORJAUKSET 139); Early Access 1.4; laajat testit (ks. TÄRKEINTÄ NYT). Tarkistusrivi v3.78.

### v3.77 (käyttäjä 10.12.: vinkkien ajoitus)
- Ulottuvuusvinkki 15 s viiveellä (`TIP_REALM_DELAY`); armosääntövinkki vasta 2. pomokuolemasta (`BOSS_TIP_MIN`). Tarkistusrivi v3.77.

### v3.76 (käyttäjä 10.12.: sää selkeäksi kelauksen aikana)
- `endWxStart`/`endWxTick`: säämuuttujat selkeiksi kelauksen tahdissa, `cloudDayOn`=false, `deckDayP`=null; tarkistusrivi v3.76.

### v3.75 (käyttäjä 10.12.: I hakukenttään)
- `binfoPinOk`: lukitus vain tyhjällä, ei-aktiivisella haulla ja kortin kohdalla; muuten I = kirjain hakuun. Tarkistusrivi v3.75.

### v3.74 (käyttäjä 10.12.: välisoitto kiinni Enkel Melodiin)
- Välisoitto 6,6 s, −26 LUFS, fadet 0,8/1,5 s, päättyy Enkel Melodin alkuun; `SEQ_GAP` 3 s; `END_T.roll` 258; tarkistusrivi v3.70 laajennettu.

### v3.73 (käyttäjä 10.12.: välisoiton paikka)
- `END_MID` = `mu/tapahtumat/valisoitto_0`: jos manifestissa, alkaa lopputekstien kellon mukaan The Turning Wheelin lopun (224,2 s) ja Enkel Melodin alun (240,7 s)
  välisen 16,5 s:n tauon keskellä (`END.mid`, `__mus.play`); 15 s:n kappaleella taukoa 0,75 s kummallakin puolella. Mahtuu, jos kesto ≤ 16,5 − 2 × `midPad` (0,4) = 15,7 s.
- process_sounds.py: uusi rivi `valisoitto` (tapahtumat); paikkamerkki tehty `--init`:llä. Soittopalkin nimi "Välisoitto" (`MU_TITLE`).

### v3.72 (käyttäjä 10.12.: Enkel Melodi ajoitettu loppukorttiin)
- Lopputekstien viimeinen kappale (Enkel Melodi = herkka, 39,7 s) ei ole enää jonossa, vaan alkaa lopputekstien kellon mukaan (`END.fin`, `END_T.finLeft` 9,
  boot.js `__mus.play`): alku 240,7 s, loppu 280,3 s; teksti pysähtyy 271,3 s, jolloin kappaletta on 9 s jäljellä. Kappale loppuu samalla, kun lopputekstit häipyvät.
- Musiikki: lopputekstit 0,3–104,4 s, tauko 1,5 s, The Turning Wheel 105,9–224,2 s, **hiljaista 16,5 s**, Enkel Melodi 240,7–280,3 s. Ei enää hiljaista loppukorttia.
- Vaihe 4 häivyttää soivan kappaleen vain, jos siitä on yli 3 s jäljellä (loppuaan soivaa ei katkaista).

### v3.71 (käyttäjä 10.12.: alkukappale hitaasti, valo pomosta, pitkä parantuminen)
- **Alkukappale** rullaa 1/3 nopeudella (`END_T.introK` 3), kunnes sen alareuna on ruudun yläneljänneksessä (`END.sA`), sitten nopeus kasvaa 6 s:ssa pehmeästi
  (`accel`, smoothstep) tasaiseen nopeuteen (`endRollS`). Kokonaiskesto ennallaan (280 s, musiikki riittää), joten muu lista rullaa ~7 % nopeammin kuin v3.70
  (720p: alku 34,5 px/s noin 24 s, sitten 103 px/s).
- **Valo pomosta:** 1,6 s kuolemasta alkaen säteittäinen hehku pomon kohdalla ruudulla (`endBossScr`, `endLight`), ensin hitaasti, sitten kiihtyen (potenssi 2,6);
  kun ruumis repeää ilmassa (`BD.brk` 5,6 s), koko ruutu on hetkessä valkoinen (97 %) ja häipyy 30 s:ssa (`END_WH.out`).
- **Parantuminen** alkaa välähdyksestä: 40 s:n häivytys (`END_T.heal` 3,5 → 40; usva puolittuu, harmaus pois, maa vihreäksi), kukat 30 s:ssa (`END_WH.flower`,
  `END_FL_SPAN`). Kelaus keskipäivään alkaa 6 s:n kohdalla (valkoisen alla).

### v3.70 (käyttäjä 10.12.: lopputekstit 3 × hitaammin ja ~30 % lyhyemmät, Kalmanvartijan loppu)
- **Lopputekstit karsittu:** 287 → 196 tehtävää (−32 %), 92 → 75 ryhmää; pois toistuvat alatehtävät (sama henkilö heti uudelleen, esim. "Osumaikkunat", "Nälkä, kylmä ja lepo",
  "Riimukivien tekstit" + "Kylttien tekstit" yhdistetty) ja täytteet (toimiston kasvien kastelu, sprinttisuunnittelu …). Kaikki 32 v3.69:n tehtävää, tekninen sanasto (LOD, varjokartat,
  käänteinen kinematiikka, LUFS, konvoluutiokaiku …) ja 8 kirjoitusjärjestelmää jäivät; Elia 13 kertaa (ennen 20). Rullattava matka 720p:llä 32 886 → 25 979 px (−21 %, otsikot,
  alkukappale ja loppukortti ennallaan).
- **3 × hitaampi:** nopeus 304 → 96,5 px/s (720p). Rullauksen vähimmäiskesto `END_T.roll` 256 s; kesto `END.D` = max(roll + 11, musiikin loppu + 15 s) = **280 s (4 min 40 s)**.
- **Musiikki riittää ketjulla** (`END_MU`/`endCredMu`, boot.js `__mus.queue` + `MUC.SEQ_GAP` 1,5 s): lopputekstit (104 s) → The Turning Wheel (vuoristo, 118 s) → Enkel Melodi
  (herkka, 40 s) = 265 s; jatkokappale otetaan vain, jos se ehtii soida kokonaan (ei katkaisua; lepohetki 216 s on ensimmäinen ehdokas, jos lista pitenee). Lopussa 15 s hiljainen
  loppukortti (kiitokset + tekijänoikeudet), sitten 3 s häivytys ja logo omalla äänellään. Varmistus: jos musiikki myöhästyy, vaihe 4 häivyttää sen lopetuskohdassa (`endSoon(4)`).
  Pidempi oma lopputekstikappale (`music/raw/tapahtumat/lopputekstit.mp3`, esim. ~4,5 min) korvaa ketjun itsestään.
- **Kalmanvartijan musiikki** alkaa jo, kun sirpaleet asetetaan alttarille (`MUS_FB.alt`, `musVartija`, soi herätyksen läpi). Voittotunnus alkaa kuoleman hetkellä, kun ruumis nousee.
- **Viimeinen vaihe (alle 50 %) → myrsky** (ai.js `bossAI`, `weather.until` +30 s – taistelun keskeytyessä normaali sää palaa). **Kuolema → selkeä sää heti.**
- **Valkoinen sokaisu** (`END_WH`, `#endWhite`): 0,5–2,8 s nousee 97 %:iin, pito 4 s:iin, paluu normaaliksi 15 s:ssa. Valkoisen alla nummi paranee 3,5 s:ssa (`END_T.heal` 20 → 3,5):
  harmaus pois, maa vihreäksi, kukat. Kellonaika kelautuu keskipäivään (`endTl`, alkaa 3,2 s, kesto 3,5–10 s matkan mukaan, nopeus smootherstep: pehmeä alku ja loppu; illalla
  yön yli seuraavaan päivään; jos kello on jo 12–14, ei kelausta). Vain kellonaika muuttuu, muu peli normaalisti.
- **Parantuneen nummen usva puoleen** (environment.js `moorFK`, `MOOR_HEAL_FOG` 0,5): harmaus (`moorK`) pois kokonaan, usva puolittuu.
- Tarkistus: rivi v3.70; v3.61 (kesto `endCredMu`) ja v2.49 (`moorFK`) päivitetty.

### v3.69 (käyttäjä 10.12.: lopputekstien tehtävät, alkukappale ja tekijänoikeudet)
- **Tehtävät (32, käyttäjän lista):** suomenkielinen nimike + standardilyhenne pienellä harmaalla (`endRole`: tehtävän lopun "(…)" → `<span class="enAb">`; koskee myös vanhoja
  "(LOD)", "(EQ)", "(LUFS)", "(UI SFX)"). Englanninkieliset aukikirjoitukset jätetty pois (lopputekstit kokonaan suomeksi, v3.61).
  - Ääni: äänitehosteiden leikkaaja / suunnittelija (SFX), jälkiäänittäjä / -miksaaja (ADR), ääninäyttelijä / -ohjaaja (VO), dialogileikkaaja (DX), taustaäänien leikkaaja (BG),
    musiikki- ja tehostemiksaaja (M&E), ääniassistentti (PA); Musiikki: musiikkileikkaaja / -koordinaattori (MX).
  - Ohjaus: 1. apulaisohjaaja (AD) (ent. "Apulaisohjaaja"), 2. apulaisohjaaja (AD); Tuotanto: vastaava tuottaja (EP), tuotantopäällikkö (UPM), tuotantoassistentti (PA), projektipäällikkö (PM).
  - **Uusi osasto Kamera ja valaisu** (Grafiikan jälkeen): pääkuvaaja (DP), 1. kamera-assistentti / tarkentaja (AC), 2. kamera-assistentti (AC), digitaalisen kuvan teknikko (DIT),
    kakkoskameran operaattori (B-Cam) + pelin omat kameratyöt (intron kameralento, valikon kamerakierros, kuolinkamera) + valaistusryhmä siirretty Grafiikasta.
  - Visuaaliset tehosteet: visuaalisten tehosteiden johtaja / artisti (VFX) (ent. "Tehosteiden johtaja"), fyysisten erikoistehosteiden tekijä (SPFX), tietokonegrafiikka-artisti (CG),
    liikkeenkaappausteknikko / -animaattori (Mocap), digitaalisen jälkikäsittelyn värimäärittelijä (DI).
  - Pelituotanto hajautettu osastoihin: käyttöliittymäartisti (UI) ja käyttäjäkokemussuunnittelija (UX) → Käyttöliittymä; pelitestaajat (QA) (ent. "Testaajat") → Laadunvarmistus;
    tekoälyohjelmoijat (AI) (ent. "Tekoäly") → Ohjelmointi; ei-pelattavien hahmojen suunnittelija (NPC) → Pelisuunnittelu; ympäristöartisti, tekninen artisti → Grafiikka;
    lokalisointitestaaja (Loc QA) → Lokalisointi. Uudet keksityt nimet: Kielo Vuorenlumme, Quinn Ashwhistle, Leif Dimvägen, Brody Larkspurne, Reino Tuulenkaato,
    Maj-Britt Ljungfrost, Rowan Mistbrook, Nooa Kaikulampi. Yhteensä 22 osastoa, 92 ryhmää, 287 tehtävää, 192 nimeä (ennen 21/85/259/184) → rulla ~10 % nopeampi (sama kesto).
- **Alkukappale** (`END_INTRO`, `.enIntro` logon ja "esittävät"-rivin alla, ennen Pääosissa): "Kiitos, että lähdit kanssamme matkaan. Hiidenmaan tarina sai alkunsa yhdestä
  ajatuksesta – saaresta, jonka muinaiset kalmat eivät saaneet levätä – ja kasvoi luonnos luonnokselta, riimu riimulta siksi maailmaksi, jonka juuri kuljit läpi."
- **Tekijänoikeudet** (`END_COPY`, `END_YEAR` 2026, `#enCopy`): siirretty "Suurimmat kiitokset" -kortin ALLE; rulla pysähtyy niin, että kiitokset + oikeudet ovat yhdessä
  ruudun keskellä (`endRollStart`: keskikohta `#enFin`in yläreunasta `#enCopy`n alareunaan). Rivit: © 2026 EricStudios ja KSPK-Tech, kaikki oikeudet pidätetään;
  nimi, logo, tarina, hahmot, kuvat, musiikki ja äänet tekijöidensä omaisuutta, luvaton kopiointi kielletty; fiktiolauseke; kolmannen osapuolen lisenssit (three.js MIT, fontit SIL OFL).
- Kehityksessä sattui KORJAUKSET 49 -virhe (rivin keskellä `//` → `END.y1` jäi asettamatta, rulla ei liikkunut) – korjattu `/* */`:llä; tarkistusrivi v3.69 vahtii tätä.

### v3.68 (käyttäjä 10.12.: muiden Game DVR -kappaleiden pätkiminen)
- **Tunnistus:** raw-tiedoston metatieto `artist=Microsoft Game DVR` (otsikko "Create/Library | Suno - Google Chrome"): `pomot/vartijan_legenda` (48 kHz), `pomot/vartijan_voitto`,
  `tapahtumat/lopputekstit` (+ paavalikko). Muut kappaleet (Sunon latauksia, `comment=made with suno`) ennallaan. Sama vika: tasan 10/20/30 ms:n hiljaiset puskurit 10 ms:n ruudukossa.
- **Kohdat (pelin aika):** vartijan_legenda (raw − 6,793 s) 21,59 / 104,20 / 130,67 (30 ms) + 130,76 / 159,13 s; vartijan_voitto (raw − 6,41 s) 14,98 + 15,02 / 47,96 s;
  lopputekstit (raw − 5,223 s) 13,83 / 47,82 + 47,87 + 47,91 / 81,16 + 81,21 s. Kahden menetelmän (puskuriruudukko + kaistaverhokäyrä) tulokset samat.
- **Työkalun parannukset** (`tools/korjaa_katkot.py`): 1) toimii tiedoston omalla näytetaajuudella (`setup`/`ns`, puskuri 10 ms; legenda 48 kHz ilman uudelleennäytteistystä);
  2) taso energian mukaan (`g = √(E_ympäristö/E_lähde)`, ennen pienimmän neliösumman kerroin): testissä tiheässä pomokappaleessa korjaus jäi ennen 2,8 dB liian hiljaiseksi,
  nyt −0,2 dB, spektriero 4,05 → 3,79 dB (paavalikko −1,3 → −0,3 dB); 3) `burst_end`: aukon jälkeinen diskanttisärinä (kaista ≥ 4/8/12 kHz yli 4 × ympäristön, enintään 10 ms)
  kuuluu korjattavaan alueeseen (voitto 21,44 s ja lopputekstit 19,07 / 86,46 s jäi ennen 3–9 ms:n särähdys). Paavalikko ajettiin uudelleen (97,47 / 117,40 / 201,92 s särinän jäänteet pois).
- **Tarkistus:** kaikissa 4:ssä 0 katkoa (raw + pelin tiedosto), saumojen jyrkkyys 13–229 → 3,6–7,5 (normaali musiikki 99,99 % = 6,6–14,9); diskanttipoikkeamat korjausten
  reunoilla poissa (jäljellä vain alle 3 ms:n kuoppia ~55–60 dB pääsisällön alla). Pelin tiedostot: kestot ennallaan (188,69 / 53,57 / 104,12 / 206,09 s), RMS ±1 %.
  Pelitesti: valikko soittaa paavalikon (h 1ea2eb7dfe), voittotunnus (`vend`) ja lopputekstit (`cred`) uudet versiot, kaikki 4 dekoodautuvat, ei konsolivirheitä.
- Repo: `tools/__pycache__/` pois versionhallinnasta (`.gitignore`). Tarkistusrivi v3.67 laajennettu kaikkiin neljään (ei vanhaa viallista raakaa).

### v3.67 (käyttäjä 10.12.: päävalikon kappaleen pätkiminen)
- **Vikatyyppi:** näytöntallennuksen (selain + Game DVR, kuormittunut kone) puskurikatkot – tasan 10 ms (441 näytettä; 117,34 s:ssa 20 ms) hiljaisuutta, reunoilla naksahdus,
  kahdessa kohdassa 2–6 ms vääristymää perässä. Kaikki samassa 10 ms:n puskuriruudukossa (raw-alku 431 + 441·n). Ei toistuvia pätkiä, ei "huutavaa" ääntä, ei tempohyppyjä:
  sointujen vaihe jatkuu aukon jälkeen kuin aikaa olisi kulunut → ääni KADONNUT (ei viivettä) → aukkoa ei leikata pois vaan täytetään.
- **Kohdat** (pelin aika = raw − 7,066 s): 9,774 + 9,864 (kaksi peräkkäistä, käyttäjän "6–11 s"), 90,394, 110,274 (20 ms) + 110,324, 171,154, 194,834 s.
- **Korjaus:** jokaiselle aukolle haetaan kappaleesta ±6 s:n sisältä kohta, jonka ympäristö (12 ms ennen + jälkeen, molemmat kanavat) vastaa parhaiten (jousisoinnut:
  löytyi yleensä 55–100 ms:n päästä = pohjasävelen jaksojen monikerta), liitetään 2 ms:n kosinihäivytyksin, taso kanavittain. Alle 40 ms:n välein olevat aukot yhdeksi korjaukseksi
  (110,27–110,33 s: väliin jäi MP3:n diskanttiaukko 7–14 kHz). Valinta testattiin keinotekoisilla aukoilla ehjissä kohdissa: spektriero alkuperäiseen kopio 4,2 dB,
  AR-interpolointi (LSAR) 6,0 dB (tylsentää jousien kirkkautta), yhdistelmä 7,2 dB, korjaamaton aukko 15,2 dB; häivytys 1–3 ms ei tuota naksahdusta (jyrkkyys = aito ääni).
- **Tarkistus:** korjatussa ei yhtään ruudukkoaukkoa / kaistan aukkoa; saumojen jyrkkyys 30–182 → 3,7–7,9 (normaali musiikki 99,99 % ≈ 15); muualla ero vain MP3-uudelleenkoodausta.
  `process_sounds.py`: paavalikko_0 206,08 s ennallaan, vahvistus −4,3 dB, lopetuskohdat samat; AANILISTA_MENU.xlsx sai samalla puuttuneet v3.61-rivit. Peli soittaa uuden (h 386341e898).
- Muut kappaleet: käyttäjä tarkisti laadun ("aika hyvä") → v3.68 muut Game DVR -kappaleet (KORJAUKSET 138). Tarkistusrivi v3.67.

### v3.66 (käyttäjä 10.12.: käynnistysmusiikin ajoitus)
- **Lyhyt intro:** päävalikon kappale alkaa spTitle-vaiheen alussa, 0,5 s ennen logoa (`--tw` 500 ms; boot.js `next()` → `__mus.menu()`, käyttäjän tarkennus).
  Varmistus: jos se ei vielä alkanut, käynnistyksen latausnäytössä riimukivien puolivälissä (`index.html` `__ldSet` → `ldMu`, kerran `window.__ldMuDone`;
  ei aloitusjakson aikana `__splashOn`, ei myöhemmissä latauksissa `dataset.later`, ei kun käynnistys jatkuu suoraan peliin `sessionStorage.hiidenmaa_pending`).
- **Mykistys = kaikki äänet** (käyttäjä: "mykistysnappi pitäisi ottaa kaikki äänet 0 %, mutta esim. 2D-taustan meteli jää"): boot.js pääsolmu `window.__acOut(ac)` (GainNode → destination),
  `__acMaster()` (0, kun `SET.volMaster` 0 tai `SET.sound` pois; kutsutaan `__mus.apply`:sta). Kaikki `a.destination`-liitokset (boot.js, audio.js `mbgOut`/`mSnd`/`sndBus`) → `__acOut`. KORJAUKSET 136. v4.08: ei-musiikkiäänet välissä `__acSfx` (musiikkilistan hiljennys), musiikki suoraan `__acOut`:iin.
- **Pitkä intro:** teema alkaa 1 s ennen HIIDENMAA-logoa (spStudio-vaiheen lopussa) ja soi latausnäytön läpi valikkoon; `muMenu` ei katkaise sitä, päävalikon kappale teeman jälkeen.
- `muMenu` vain kerran (`MU.menuDone`): latauksen lopun kutsu ei vaihda/aloita uudelleen jo soivaa kappaletta.
- **Puhelin pystyssä (kierto) – HUD tuplaantui** (käyttäjä: "kun puhelimen laittaa pystyyn, peli pysyy oikein vaakasuunnassa, mutta HUD-koko sovittuu uudelleen"): `browserZoom()` = outerWidth / innerWidth,
  kierrossa outerWidth kiertämätön (393) ja innerWidth kierretty (~760) → 0,517 ≈ selaimen zoom 50 % → `hudK` × 2. Nyt `browserZoom` = 1 puhelimessa (`MOB.on`) ja kierrossa (`__rot.a`). KORJAUKSET 137.
- **Eläinten terveyspalkit väärässä kohdassa puhelimessa** (käyttäjä: "miksi eläinten healthbar on väärässä kohtaa"): `#floaters` on `#hud`in sisällä, ja mobiilissa `#hud` siirretään
  turva-alueen (loven) verran (`html.mob #hud{left:var(--sal)…}`) → palkit ja lentävät tekstit siirtyivät samalla. Nyt `html.mob #floaters` kumoaa siirtymän. Testi: --sal 59 px,
  palkin keskikohta = projisoitu kohta (vaaka ja pysty), HUD-skaala sama molemmissa asennoissa (0,566).
- **Korjaus:** riimusiirtymän ääni (`spTrans`) ei soinut v3.61:stä lähtien – rivi oli jäänyt `//`-kommentin perään (KORJAUKSET 135, sama virhetyyppi kuin 49).
- Testi (iPhone-emulaatio): pitkä intro teema 2,5 s:sta (1 s ennen logoa) valikkoon katkeamatta, teeman loputtua paavalikko 26 s tauon jälkeen; lyhyt intro paavalikko
  alkaa ennen logoa. Mykistys: destinationiin liittyy vain pääsolmu, nappi/Äänet pois → 0, säilyy uudelleenlatauksessa. Tarkistusrivit v3.66 (2 kpl).

### v3.65 (käyttäjä 10.12.: musiikki loppui pitkän intron jälkeen – iPhone)
- **Teema jatkuu valikkoon** (`muMenu`): jos pitkän intron teema soi latauksen päättyessä, se soi loppuun; `MU.menuF` → seuraavaksi päävalikon kappale (valikon tauko 20–40 s).
  Lyhyessä introssa ennallaan: päävalikon kappale alkaa latausnäytön häipyessä.
- **iPhone-soittimet** (boot.js): `MU.pool` + `muRecycle` (enintään 3, vain soineet `el.__ok` ja `el.__s`), MediaElementSource kerran / soitin, `mobPrime` avaa kaksi soitinta,
  `muRetry` (touchend/mousedown/keydown) käynnistää estetyn kappaleen; audio.js `sndStream` uusii estetyn soiton seuraavasta eleestä. KORJAUKSET 134.
- Testi (iPhone-emulaatio, iOS-sääntö simuloitu): pitkä intro teema → valikko (soi), teeman loputtua paavalikko 22 s tauon jälkeen ilman kosketusta, vaihto maailman kappaleeseen
  ilman kosketusta, valikon taustaääni alkaa napautuksesta; lyhyt intro paavalikko → lepohetki. Vanha koodi: paavalikko ja maailman kappale estettiin. Tarkistusrivi v3.65.
- Huom: tarkistusrivi v1.90 (pomon osat putoavat yksitellen) epäonnistui kerran satunnaisesti (osien järjestys arvotaan) – uusinnat OK. Jos toistuu, vakauta rivin ajoitus.

### v3.64 (käyttäjä 10.12.: loppujakson lopputestaus, kiinalaiset nimet)
- **Kiinalaiset nimet** (`CR_N`): merkit ja pinyin eivät enää jäljittele kutsumanimen ääntämistä (esim. “Mira” 韩霁岚 (Hán Jìlán), “Leo” 邵临川 (Shào Línchuān), Taiwan “Vivian” 鄭霧嵐 (Zhèng Wùlán)).
  Käyttäjän omat mallit “Elia” 艾力尔 (Àilì'ěr) ja “Emily” 过艾米来 (Guò Àimǐlái) ennallaan.
- **Voittokappale aina** (`endBegin` asettaa `MUS_FB.vd`): ennen vain, jos pomopalkki oli rekisteröinyt pomon (KORJAUKSET 132).
- **Pomon saalis pysyy** (`updateDrops`: `d.endL` + `END.ph`/`END.post` → `d.lost=0`; KORJAUKSET 133).
- **Reaaliaikainen testi** (scratchpad `fin/full.mjs` + `anal.mjs`, 960 × 540, näytteet 0,25 s): vaihe 1 = 54,1 s (voittokappale 53,5 s), parantuminen 19,4 s ja usva 0;
  häivytys mustaan 3 s, tekstit esiin 2,5 s, rullaus 119,0 s tasaisesti 258–260 px/s, tekstit pois 2,5 s, logo 4,5 + 3 + 6,5 s, paluu 3,5 s – kaikki käyrät monotonisia (sstep, ei hyppyjä).
  Vaiheet 2–6: vuorokaudenaika, pelaaja ja olennot eivät liiku, HUD piilossa, kuolemattomuus + lukot päällä; terveys ei laske; tallennus estetty kunnes automaattitallennus
  (won, moorHeal = 1); voittoruutu → lukot pois, jonon ilmoitukset ja muistutus keräämättömästä saaliista 10 s kohdalla.

### v3.63 (käyttäjä 10.12.: lopputekstien tehtävät, ryhmät ja nimet)
- `CREDITS`-rakenne: [osasto, [ryhmä, …], iso, huomautus], ryhmä = [[tehtävä, [1–4 nimeä]], …]. HTML `.enG` (ryhmä) > `.enR` (tehtävä). Välit: ryhmien välissä `min(84px, 13 vh)` (n. 4 riviä),
  ryhmän tehtävien välissä `min(17px, 2,7 vh)` (n. 1 rivi), nimettömän jatkorivin (Testaajat) välissä 8 px, osastojen välissä 270 px.
- Tarkat ammattitehtävät, esim. Ääni: Foley-äänitys / askeleet ja pinnat / kankaat ja varusteet, kenttä-äänitys, vokalisaatiot, SFX-editointi, transienttien rajaus ja trimmaus, iskuäänten
  kerrostus, äänekkyyden normalisointi (LUFS), dynamiikka ja limitointi, taajuuskorjaus (EQ), silmukoiden saumaus ja ristihäivytys, ambienssit ja huonesävyt, spatiaalinen ääni,
  etäisyysvaimennus, konvoluutiokaiku, miksaus, masterointi, integrointi. Uudet osastot: Visuaaliset tehosteet; Maailma ja tasosuunnittelu; Tasapainotus ja pelitalous; Lokalisointi ja kieli;
  Julkaisu, markkinointi ja yhteisö; Hallinto ja tuki.
- Nimet: toistuvat kansainväliset nimet `CR_N`-taulukossa (yksi kirjoitusasu). Aasia: Kiina (“kutsumanimi” merkit (pinyin)), Taiwan (perinteiset merkit), Japani, Korea (hangul), Thaimaa,
  Intia (devanagari), Bangladesh (bengali), Mongolia (kyrillinen), Israel (heprea), Iran (persia), Georgia, Vietnam; enemmistö suomalaisia, ruotsalaisia ja amerikkalaisia keksittyjä nimiä.
  `endName` käärii nimen `<bdi>`-elementtiin (oikealta vasemmalle kirjoitetut nimet eivät sekoita sulkeita).
- Rullan korkeus 21 602 → 29 701 px (1100 × 620), vieritys 202 → 277 px/s (kesto ennallaan). Tarkistusrivi v3.63.

### v3.62 (käyttäjä 10.12.: lopputekstien välit)
- `#endS .enR` margin-top `min(84px, 13 vh)` (n. 4 nimiriviä, ennen 26 px), `.enH` margin-bottom `min(48px, 7,5 vh)` (ennen 26 px), `.enSec` `min(270px, 42 vh)` (ennen 150 px),
  `.enSm` margin-top `min(26px, 4 vh)`. Saman roolin nimet pysyvät tiiviisti allekkain. Rullan korkeus 13 305 → 21 602 px; kesto ei muutu (kappale + 15 s), joten vieritys nopeutuu.

### v3.61 (käyttäjä 10.12.: loppujakso ja lopputekstit, Kalmanummen parantuminen, uudet kappaleet)
- **Musiikki:** `lopputekstit` (tapahtumat, 104,1 s, kerran, konteksti `cred`), uusi `vartijan_voitto` (~53,6 s; raakatiedoston 6,5 s tyhjä alku poistui käsittelyssä, alkaa 0,7 s kohdalla;
  vanha 15 s tunnus `music/odottaa/voittotunnus_vanha.mp3`) ja `paavalikko` (valikko, 206 s). `process_sounds.py`: `MUSIC_EV` + kuvaukset; xlsx-tiedosto palautettu (aikaleima).
- **Päävalikko ja intro** (boot.js, index.html): päävalikon kappale alkaa, kun KÄYNNISTYKSEN latausnäyttö häipyy (`__ldDone` → `__mus.menu()` = `muMenu`, vain `state==='menu'`; teema häivytetään `MUC.OUT`).
  Teema (`teema`) vain pitkässä introssa ja 1 s ennen logoa (`spStudio`-vaiheen lopussa); lyhyessä introssa ei musiikkia ennen valikkoa. Logovaihe 6,2 → 8,2 s (lyhyt 4,1 → 6,1 s), CSS `spLogoIn 2.8s`
  pehmeä käyrä, `spLogoOut 2.4s` alkaa `td − 2,5 s` (näkyvissä +1 s, häivytys +1 s), logo omalle kerrokselle (`translateZ(0)`). Päävalikon soittolista: paavalikko 3, lepohetki 3, tauko 2, teema 1.
- **Toiston jäähdytys** (boot.js `muRecentK`, `MU.hist`): maailman/ulottuvuuden/valikon arvonnassa alle 10 min sitten soinut ×0,12, alle 25 min ×0,45, alle 45 min ×0,8 (+ kaksi viimeisintä ohitetaan kuten ennen).
- **Loppujakso** (`js/ending.js`, ladataan menubg.js:n jälkeen): Kalmanvartijan ENSIMMÄINEN kaatuminen (`killMob`: `!flags.won`, ei DEV-luotu) → `endBegin`: `ENDG` (core.js) god/lock/noSave/mute.
  `godOn()` korvaa `devOn('god')`:n (hurtPlayer, tuli, hukkuminen, playerDie, puun kaatuminen) + putoamis- ja nälkävahinko estetty. Estetty: `togglePanel`, `pauseGame`, Esc, `interact`,
  `saveGame` (palauttaa false → poistuminen = pomo palaa maahan, `bossPending`), `msg`/`msgH` (jono `endMsgQ`: ei keräysviestejä eikä Kalmanvartija-viestiä), aluebanneri, vinkit, `peaceTick`.
  Voittoruutu `winShow(peace)` (ai.js, ennen `bossVictory`:n sisällä) → loppujaksossa `END.peace` talteen. Vaiheet `END.ph`: 1 peli jatkuu, kunnes voittokappale on soinut loppuun
  (`__mus.state.track`, varalla 12 s + kesto); 2 `state='end'`, hallinta pois, maailma pysähtyy ja häipyy mustaan 3 s; 3 lopputekstit (kesto = kappale + 15 s, autotallennus 4 s ennen loppua:
  `flags.won`, `flags.endPend`, `flags.moorHeal`); 4 tekstit mustaan 2,5 s; 5 logo 4,5 s esiin + 3 s + 6,5 s pois (otsikkoääni); 6 häivytys peliin 3,5 s; sitten lukot pois, `state='play'` ja
  voittoruutu. Ruudun sulkemisen jälkeen jonon ilmoitukset ja 10 s kohdalla "Kalmanvartijan saaliit ovat yhä keräämättä Kalmankehällä." (pomon saalis merkitty `d.endL`, effects.js).
  `flags.endPend` latauksessa → voittoruutu. Pelin äänet hiljenevät tilassa `end` (gameSndTick, ambTick). DEV Ö › Kalmanvartija: Lopputekstit (esikatselu) ja Paranna nummi / Nummi harmaaksi.
- **Lopputekstit:** mustavalkoinen `#endS` (z 9400): koko ruudun valokiilat + pöly (2D-kanvaasi ½-tarkkuudella), sumennettu taustakuva, vinjetti; keskellä pieni teksti (nimet 13 px, otsikot 15 px,
  roolit 11 px versaalina), isot välit (osastot ~150 px), ylhäällä pieni harmaa HIIDENMAA-logo (`__logoSvg('R')`). `CREDITS` = [otsikko, [[rooli, [nimet]]], iso, huomautus]: 19 osastoa, yli 80 roolia,
  keksityt nimet (suomalaiset pelisanoista, kansainväliset harvinaisin yhdistelmin, kiina “kutsumanimi” merkit (pinyin), japani, korea, kyrillinen, kreikka, arabia, hindi …; `EL` = “Elia” 艾力尔 (Àilì'ěr)
  yli 8 kohdassa). Lopuksi "Suurimmat kiitokset:" + seikkailijan nimi (`pName`) tai "Sinulle". Rullaus tasaisesti, viimeinen lohko pysähtyy keskelle 9 s ennen loppua.
  Kuvat sivuilla vuorotellen, nousevat alhaalta ylös ~42 % tekstin nopeudesta (`endImgsTick`), 23 pelistä renderöityä kuvaa `img/credits/c01–c23.jpg` (mustavalkoiset 960×540, työkalu
  `tools/lopputekstikuvat/`) + pelaajan 3 omaa kuvakaappausta kohdissa 2, 9, 16.
- **Kuvakaappaukset** (`SHOT`, ending.js): 3 / maailma (avain paikka + kartta + seed) IndexedDB:ssä `hiidenmaa_kuvat`; ensimmäinen 4 min pelin jälkeen, sitten 9 min välein, täynnä vanhin vaihtuu
  30 min välein; vain päivällä, ulkona, ei paneelia, ei veden alla eikä vihollisia 20 m sisällä. `shotGrab` heti `renderer.render`:in jälkeen (main.js) → 640×360 JPEG.
- **Kalmanummen parantuminen** (voittokappaleen alkaessa 20 s, `flags.moorHeal` pysyvä): `MOOR_HEAL` (environment.js) kertoo usvan/harmauden tavoitteen (1 − heal) ja rajaa `moorK`:n →
  sumu, taivaan harmaus ja kankaan saturaatiosuodin pois; maaston varjostin (`HEAL_U`: `uHeal` + nummen maski `tMoor` HN × HN, render.js `terrHook`) sekoittaa nummen värin tummanvihreäksi
  (vec3(.22,.37,.15), hienovaihtelu); nummen ruoho `GRASS_DEF` → `GRASS_MOOR1` (vihreä, tiheämpi); alttarin ympärille 950 kukkaa (2,3–21 m, varsi + 5-terälehtinen kukinto, 8 väriä,
  instanssit), kasvavat alttarilta ulospäin (easeOutBack).
- **Fontit:** lopputeksteissä otsikot, roolit ja tekijänoikeusrivi Cinzel (`--font-ch`), nimet EB Garamond (`--font-cr`, uusi Google-fontti; kiina/kyrillinen/kreikka varafonteilla), ladataan
  `endFonts`-kutsulla jo pomon kaatuessa (ei fontin vaihtoa kesken rullauksen). Viimeinen nimi Uncial Antiqua.
- **Kivilogo** boot.js `window.__logoSvg(sf)` (tunnusten pääte), määritelty ennen aloitusjakson varhaista paluuta (muuten puuttuisi ilman introa, KORJAUKSET 131).
- Tarkistus: rivit v3.61 (loppujakso, lopputekstit, parantuminen + kuvakaappaukset, musiikki); v2.49- ja v1.94-rivit päivitetty (`MOOR_HEAL`, `winShow`).

### v3.60 (käyttäjä 10.12.: mobiiliversio aina vaakaan; mykistysnappi; yläreunan napit 2 px alas)
- **Aina vaakaan** (`js/boot.js` heti `window.__mobB`:n jälkeen, vain kun `MB.on`): `ROT = window.__rot` (`a` ∈ {0, 90, −90} = CSS-kierto myötäpäivään, `pref` = suunta pystyssä, `gs` = anturin merkki).
  Kun näkymä on pysty (korkeus > 1,05 × leveys), `html.rot` + `rot90`/`rotm`: `body` kiinteä `--rH` × `--rW` ja kierretty (`translateX(var(--rW)) rotate(90deg)` / `translateY(var(--rH)) rotate(-90deg)`).
  **Näennäinen vaakanäkymä:** `innerWidth`/`innerHeight` vaihdetaan päittäin, `Touch`/`MouseEvent` `clientX`/`clientY` muunnetaan, `getBoundingClientRect` ja `elementFromPoint(s)` muunnetaan
  → pelin koodi (mobile.js, ui.js, renderer) näkee vaakanäkymän eikä tarvitse muutoksia. Muunnokset: rot90 näennäinen (x, y) = (cy, rW − cx), todellinen = (rW − y, x); rot −90 näennäinen = (rH − cy, cx), todellinen = (y, rH − x).
- **Suunta:** vaakanäkymässä muistetaan puoli `screen.orientation.angle` (90 → 90, 270 → −90), jolloin pystyyn käännettäessä sisältö pysyy laitteessa samassa asennossa. Pystylukituksella
  (iPhone) suunta vaihtuu liikeanturista: `deviceorientation` gamma |g| > 55° 350 ms → puoli; merkki kalibroidaan vaakanäkymässä (`hiidenmaa_rotgs`), puoli muistiin `hiidenmaa_rotpref`.
  iPhone: `DeviceOrientationEvent.requestPermission` kerran ensimmäisestä kosketuksesta kierrettynä. Android: manifestin `orientation: landscape` + koko näytön `screen.orientation.lock('landscape')` (ennallaan).
- **CSS (sääntö):** näkymäyksiköt aina muodossa `calc(var(--vw,1vw)*N)` / `calc(var(--vh,1vh)*N)` (114 kohtaa muunnettu + index.html:n 121 inline-tyyliä; `--vw`/`--vh` = näennäinen 1 %,
  mobiilissa myös ilman kiertoa = näkyvä korkeus, joten v3.59:n `svh`-kaksoismäärittelyt poistettu). Leveys/korkeus-mediakyselyt peilattu: alkuperäinen `:where(html:not(.rot))` ja kopio
  `:where(html.rot)` leveys ↔ korkeus vaihdettuna (21 lohkoa). Turva-alueet vain `var(--saX,env(…))`; kierrettynä `--sal`… vaihdetaan reunoittain (`html.mob.rot90`/`rotm`).
- Asetus Mobiiliversio pois → kierto loppuu heti (`mobApply` asettaa `__rot.on`). `#mobRot` "Käännä puhelin vaakaan" jää vain varalle (mobiiliversio pakotettu päälle tietokoneella).
- **Mykistysnappi** (käyttäjä: "sulkemisnapin yläpuolelle mute nappi … master volume 0 % toggle ja takaisin … kaikissa käyttöjärjestelmissä … toisto ei muutu"): `#bMute` valikossa `#bQuit`:n
  yläpuolella (bottom 62 px, mobiilissa turva-alueen mukaan), oma SVG-kaiutin (yliviivattu mykistettynä, ei emojia), `muteToggle`/`muteSync`/`muteOn` (main.js): `SET.volMaster` 0 ↔ edellinen
  (`SET.muteV`, 0 → 100 %), tallentuu asetuksiin (myös boot.js:n äänet lukevat sen), musiikki `__mus.apply()`. Liukuri Asetukset › Äänet näyttää saman arvon, `setMenuView('main')` päivittää napin.
- **Mobiilin yläreunan napit 2 px alas** (käyttäjä: "varmista … yläreunan napit pelissä ja niiden hitbox ja ota yläreunasta irti 2 pikseliä"): `#mobTop` top `calc(4px + 2px / var(--mbK,1))` = tarkalleen +2 px
  zoomista riippumatta (852×393: 4 → 6 px, 667×375: 3,1 → 5,1 px). Testattu kosketuksin: Reppu, Lisää, Valikko, Kartta, Taso keskeltä ja ruudun yläreunasta (y = 1 px), jokainen napin sisäpiste osuu omaan nappiinsa.
- Testit (emulaatio, iPhone-UA): kierretty pysty 393×852 = vaaka 852×393 pikselilleen (valikko, peli, aloitusjakso; erot vain animaatioissa), joystick/katse/napit samat tulokset, 180° kääntö anturilla,
  kierto pois/päälle asetuksesta, tietokoneen asettelu 1280×720 ja 1024×600 ennallaan. Oikealla puhelimella testaamatta.
- Tarkistus: rivit v3.60 (aina vaakaan, mykistys + yläreunan napit); v3.59- ja v3.23-rivien CSS-haut päivitetty uuteen yksikkömuotoon.

### v3.59 (käyttäjä 10.12.: väsytys selkeäksi – "kävele taaksepäin ja odota", peli vain haastavimmilla kaloilla; Safarin aloitusjakso)
- **Uusi väsytysmalli** (`fpFxStep` fishphys.js, korvaa v3.54:n): ainoa ohjaus on **kävely taaksepäin** (pelaajan nopeus poispäin kalasta `bv`, fpPull mittaa `P.pos`-muutoksesta).
  Poistettu: kalaa kohti kävely (löysäys), katseen puoli (`I.look`, `GOOD`/`SIDE_*`/`TURN_*`/`DRAIN_*`/`STRAIGHT_K`), löysän siiman irtoaminen (`SLACK_T`/`ESC_P`), raahauksen vastus `RES`/`TOW`.
- **Peli vain haastavalla kalalla** (`fpHard`, `FS.hard`/`F.hard`): paino + koko lajinsa parhaat 15 % = kalakirjan yhteispisteet `fishValue(sp,kg,cm).pct` ≥ `FPX.HARD_P` 0,85
  (sama laskenta kuin luokissa Harvinainen 75 % / Ennätysluokka 90 %). **Tavallinen kala** lepää ja ravistelee, kireys enintään 0,55, ei rasitusta → ei koskaan katkea; kävely tuo sen (2–3 s / 12 m).
- **Haastava kala:** alkaa varoituksella `pre` (`PRE_T0` 1 s, kääntyy poispäin) → syöksy `run` vie siimaa (onki enintään `GIVE` 5 m hookkauspituuden yli `FS.Lmax`, kela jarrun kautta) →
  lepo/ravistus (kävele) → uusi varoitus (`PRE_T` 0,55 s). Kireys: odotus syöksyssä (0,45 + 0,3k)(0,55 + 0,45 voimat) ≤ 0,75 = aina turvallinen; kävely syöksyssä lisää (0,55 + 0,3k) × kävely
  → yli 1 → rasitus → katkeaa (30 % koukku repeää). Levossa kävely (0,2 + 0,45k × voimat) × kävely → tuoreella isolla kalalla juoksu (×1,74) punaiselle (käyttäjä: "liian lujaa → poikki").
  k = (0,2 + kg)^0,65 / siiman kg, rajattu 0,3–1. Voimat kuluvat syöksyissä (`RUN_DR` 0,085) → väsynyt kala (roll) seuraa.
- **Merkki tähtäimen alla** (`#fightArc`): kaksi nuolta alas (vihreä, liikkuu) = kävele taaksepäin; tauko ‖ (oranssi, sykkii; punainen ylikuormassa) = kala vetää, odota (`fpFxWait`).
  Kaaret (kireys, voimat) vain haastavalla kalalla (`.easy` piilottaa), katseen nuolet ‹ › poistettu. Ei näy, kun kala on jo rannalla (`F.land`).
- Simulaatio (`docs/testit/vasytys_sim.mjs`, pelitavat hyvä / huono = kävelee koko ajan / juoksija): tavallinen kala 100 % kaikilla tavoilla (2,5 s);
  haastava onki + pellava: hyvä 100 % (7–10 s), huono 0–51 %, juoksija 80–100 %; virveli: hyvä 100 % (7–15 s), huono 9–100 % (jarru auttaa); hiidenvapa: hyvä 100 %, huono 0–55 %.
  Selaintesti: hauki 6 kg haastava – hyvä tapa käteen 13 s, jatkuva kävely katkaisi 1,6 s:ssa; tavalliset kalat käteen 6–7 s, nappi ei vaikuttanut.
- Tekstit: onki-kuvaus ja ensimmäisen vavan vinkki (taaksepäin, isolla kalalla odota vedon ajan).
- **Aloitusjakso iPhonen Safarissa** (käyttäjän kuvakaappaus: tekijänoikeusteksti KSPK-TECH-logon päällä): iOS Safarin `vh` = korkeus ilman palkkeja → mobiilin koot `svh`:lla
  (vh varalla; kotinäytöllä svh = vh, ei muutosta). `.spCopy` virtaukseen (`::before`-väli ja tekstilaatikko jakavat tilan tasan → nimet keskellä kuten ennen, tietokoneella sama paikka;
  ahtaassa tila otetaan ylävälistä). Hiidenmaa-logo mobiilissa `min(820px,76vw,196svh)` (kotinäytöllä 14 % pienempi, Safarissa mahtuu). Varoitusruudun otsikko "Mobiiliversio".
- Tarkistus: rivit v3.59 (väsytys, aloitusjakso), v3.54-rivi päivitetty uuteen malliin.

### v3.58 (käyttäjä 10.12.: vastaisku, "sitten nappi ei tee mitään enää, vain kävellen raahaaminen rantaan" + "selitä nykyinen taistelu")
- **Vastaisku:** kun koho on vedessä (`wait`/`bite`, ei viehe), puhelimen lyöntinapin teksti on **Vastaisku** (`mobTick`; tietokoneella vasen kuten ennen). Tärpin aikana = `fpStrike`
  (ajoitus ennallaan: liian aikaisin ei tartu, myöhässä koukku syvällä), muuten tyhjä nosto. Napin välimuisti avaimella kuvake+teksti (`MOB.vis.atkL`), muuten sama kuvake ei päivittänyt tekstiä.
- **Koukussa nappi ei tee mitään** (`FPX.BTN` 0; 1 palauttaa vanhan noston/kelauksen): `fpPull` `hold=!!FPX.BTN&&mouseL…`. Kala tuodaan **kävelemällä** (raahaus taaksepäin,
  löysäys kalaa kohti), vapa käännetään **katseella** syöksyn vastakkaiselle puolelle, kelallisella vavalla jarru luistaa itsestään. Virvelin kampi ei pyöri väsytyksessä (`virvReeling`).
- **Rannalla:** maalle vedetty kala (`!wet0`, `FS.pt` > 0,6) vedetään käsin luokse (`HAND_V` 2,4 m/s) myös kelalla, ja se nousee käteen itsestään (alle 2 m, `fishLift`); vasen ottaa (`hang` → `fishTake`).
- Tekstit: onki-esineen kuvaus ja ensimmäisen vavan vinkki (vastaisku, kala rantaan kävellen); `MOB_TXT` tuntee verbit "iskee"/"ottaa" (→ "lyöntinappi iskee").
- **Simulaatio** (`docs/testit/vasytys_sim.mjs`, uudet pelaajat: hyvä = katse syöksyä vastaan, kävely kalaa kohti kireällä, raahaus löysällä/väsyneellä; huono = katse suoraan, raahaa koko ajan):
  onki + pellava hyvä 100 % (ahven 7 s, hauki 8 kg 17 s, lohi 19 s), huono menettää isot (hauki 8 kg 3 %, lohi 0 %); virveli + kupari hyvä 100 %, huono lohi 32 %; hiidenvapa hyvä 100 % (7–8 s).
  Selaintesti: ahven, lahna 1,4 kg ja hauki 6 kg käteen 10–15 s, nappi ei vaikuttanut.
- **Aloitusnäytön ohje puhelimen mukaan** (käyttäjä 10.12.: "ohje taitaa koskea vain iphonea"): pitkän intron puhelinilmoitus (`.spWarn .spEsc`, boot.js `homeTip`/`homeStand`,
  testattava `window.__homeTip(ua, kotinäytöllä, kosketuspisteet, ios)`) – iPhone/iPad "Jaa › Lisää Koti-valikkoon"; Android Chrome "kolmen pisteen valikko › Asenna sovellus tai Lisää aloitusnäytölle";
  Samsung Internet "kolmen viivan valikko › Lisää sivu › Aloitusnäyttö"; Firefox "kolmen pisteen valikko › Lisää aloitusnäytölle"; muut Android-selaimet "selaimen valikko › …".
  Androidilla lisäksi "ja vaaka-asentoon". Ei näy, kun peli on jo avattu aloitusnäytöltä (standalone/fullscreen). Ennen Androidilla ei ollut ohjetta lainkaan.
- Tarkistus: rivit v3.58 (kalastus, aloitusnäytön ohje).

### v3.57 (käyttäjä 10.12., iPhone kotinäytöllä: kartta isommaksi, HUD +5 %, pikakalastus DEV-napista, "3 nappia ylhäällä vaikea painaa")
- **Iso kartta** puhelimella lähes koko ruudun korkuinen (`html.mob #bigmap` `--mapS`: näkymän korkeus − turva-alueet − 58 px, leveys − Sulje-sarake; paneelin zoom `--mobK` huomioitu),
  saa peittää HUDin. Kartan tekstit 15 % isompina (`MAPFK`/`mapFs` ui.js – drawBigMap asettaa, drawMinimap nollaa; vesien nimet fish.js), selite 13,8 px. Kartan ohje "Nipistys = zoom".
- **HUD +5 %** puhelimella (`MOB_HUD_UP` 1,05 `mobHudK`:ssa, yläraja 1,05). Päällekkäisyydet tarkistettu 667×375, 852×393 (lovi) ja 932×430 (lovi).
  Korjattu: piilotetun tavoitteen ohje (`#hudHint`) jäi painolaatikon alle → `mobHudPos` huomioi sen (KORJAUKSET 128).
- **Yläreunan napit** 36 → 42 px, väli 3 → 6 px, rivin enimmäisleveys `calc(56vw / --mbK)` (Lisää-rivi mahtuu iPhone SE:hen yhdelle riville).
  **Osuma sormen alueelta** (`mobBtnAt`): ehdokkaat = näkyvät napit, joiden reuna on enintään `MOB_HIT_RT` 14 px (yläreuna) / `MOB_HIT_R` 8 px (muut) päässä tai `touch.radiusX`;
  valitaan napin kokoon suhteutettuna lähin keskipiste → napautus nappien väliin tai reunan ohi osuu lähimpään.
- **DEV Pikaonki** -nappi (`dFish`, DEV-rivi Lisää-valikon alla; näkyy kun Ä › Kalastus › Pikakalastus käytössä, palaa kun päällä): `mobFishFast` = tietokoneen U. Opaste "U kytkee" → "Pikaonki-nappi".
- Tarkistus: rivi v3.57.

### v3.56 (käyttäjä 9.12.: "chat-ilmoitukset … lyhyemmäksi ja ytimekkäiksi")
- 22 yli 70 merkin ilmoitusta lyhennetty (actions, ai, dungeons, farm, input, mobile, player, pot, resin, save, ui), esim. soihtu "Sade sammutti soihdun – sytytä toisesta liekistä.",
  syvä vesi "Syvä vesi – pidä välilyönti pohjassa.", pihkakulho "Kulho sidottu – noin N pihkaa tunnissa.". Mobiilin näppäinmuunnokset (`MOB_TXT`) toimivat edelleen.
- Tarkistus v3.56 lukee pelin skriptit (`__GJS`) ja varmistaa, ettei mikään `msg`-teksti ylitä 90 merkkiä (kirje poikkeus).

### v3.55 (erä 3/3: sulavat väsytysanimaatiot)
- **Kala** (`fpFishUpd`): ui pää edellä liikesuuntaansa (`FS.fx.h`, pehmeä kääntyminen `FS.fyaw`), selkä ylöspäin; ravistuksessa kierähtelee, väsyneenä (roll) ja maalla kyljellään (`FS.froll`);
  pyrstö syöksyssä nopeasti, väsyneenä hitaasti; roiskeet lähinnä ravistuksessa. Ennen kala oli aina kyljellään pää pelaajaa kohti.
- **Vapa** (`rodBendTick`): ravistus nykäisee kärkeä, syöksy värisyttää kevyesti, ylikuormassa (kireys > 0,85) nopea värinä.
- **Kalastaja** (`fpBodyLean`, player.js kutsuu): nojaa taaksepäin kireyden mukaan (enintään ~11°), pää kompensoi, ravistus nykäisee; pehmeä paluu.
- **Siima:** löysyys muuttuu pehmeästi (`FS.slS`), kireä siima värisee ylikuorman lähellä.
- **Tasapaino:** rasituksen kasvu rajattu (`FPX.STRAIN_MAX` 2/s → punaista vähintään 0,5 s ennen katkeamista), ongen noston lisäkireys pienempi (kg × 0,18 + 0,06 × siima).
  Simulaatio: onki hauki 8 kg hyvä 100 % / huono 0 %, kuparivirveli lohi huono 22 %, hiidenvapa lohi huono 60 %.
- Ilmoitus "X irtosi siimasta." lyhennetty. Tarkistus: rivi v3.55.

### v3.54 (käyttäjä 9.12.: "kalan simpuileminen peli jossa kaksi viivaa liikkuu … tee parempi", erä 2/3: väsytys "vapa vastaan kala"; "selostustekstit pois", "ilmoitukset lyhyemmäksi ja ytimekkäiksi")
- **Vanha väsytyspeli (kaksi viivaa, `fishFight`, tila `fight`) poistettu.** Kaikki kalat tulevat isku → `pull`-tilaan, jossa kala ui siiman päässä omalla tekoälyllään (`FS.fx`, `fpFxNew`/`fpFxStep`):
  tilat run (syöksy, suunta arvotaan ulos/sivulle), shake (päänravistus pinnassa), rest, roll (väsynyt, kylki edellä, ei vastusta).
- **Siiman kireys** `FS.T` = kalan veto / siiman kesto (`fpLineKg` = `FPX.LINE_KG` 3 × siiman `ten`). Yli 1 → rasitus kasvaa (`STRAIN_K` 2,8) → siima katkeaa tai koukku repeää (ei väkäkoukulla, `HOOK_TEAR` 0,3).
  Ravistus löysällä siimalla (`SLACK_T` 1,2 s) → kala voi irrota (`ESC_P` 0,35, ei väkäkoukulla).
- **Vapa vastaan kala:** katse (vapa) kalan syöksyn vastakkaiselle puolelle (sivuvastus, `GOOD` 0,2–1,1 rad) → kala kääntyy kohti rantaa ja lopettaa syöksyn, väsyy 2,2× (`DRAIN_G`), kireys ×0,7.
  Väärä puoli → kireys ×1,2, kala kääntyy poispäin. Suoraan vetäminen ravistuksessa → nykäykset ×1,6 (`STRAIGHT_K`).
- **Kela** (virveli tai kela + koho – ennen vain virveli kelasi väsytyksessä): jarru luistaa (`DRAG_T` 0,8) → siimaa lähtee, ei katkea; kelaus vain kun jarru ei luista ja hidastuu tuoreella isolla kalalla
  (`1 − 0,7 × voimat × S`). **Onki:** vasen nostaa vavan (siima lyhenee), irrotus laskee (`LOWER_V` 0,7 = antaa siimaa); raahaus kävelemällä; liian painava (yli `fpLiftKg` = 1,6 kg × `ten`) ei nouse vedestä.
  Rantaan vedetty kala: vasen vetää siimaa käsin luokse (`HAND_V` 2,4 m/s), sitten nosto.
- **Kireyskaari** `#fightArc` tähtäimen ympärillä (ei tekstiä): ulkokaari = kireys (vihreä / keltainen 0,6 / punainen 0,85, sykkii yli 1), sisäkaari = kalan voimat, nuoli ‹ › = käännä vapaa tälle puolelle
  (vihreä, kun vapa on oikealla puolella). Vartalo kääntyy kameran suuntaan väsytyksen ajan.
- Tasapaino simuloitu (`docs/testit/vasytys_sim.mjs`, hyvä vs. huono pelaaja): onki pellava hyvä 100 % (ahven 7 s, hauki 8 kg 28 s), huono iso kala 0 %; kuparivirveli hyvä 100 % (hauki 8 kg 17 s), huono 79 % / lohi 23 %.
- **Selostustekstit pois** (käyttäjä): hotbarin yllä (`#fishHud`, `tkHud`) ei enää ohjeita – vain latauspalkki, "Täällä ei näytä olevan kaloja…" ja täyden repun varoitus; `fishHeldHint` pois; iskun "liian aikaisin" -viesti pois.
- **Kalastuksen chat-ilmoitukset lyhyiksi** (n. 35 kpl fish/fishphys/tackle/fishbook), esim. "Ei siimaa – E solmii uuden repusta." (mobiilissa "Käytä-nappi solmii").
- Äänet: jarru_luistaa, siima_kiristyy, kala_loiskii (paikkamerkit v3.53). Tarkistus: rivi v3.54; v3.06-onkirivi väsyttää kalan testissä; vanhat fight-ehdot poistettu.

### v3.53 (käyttäjä 9.12.: "parempaa onkimisfysiikkaa … realistisin versio … smoothia", erä 1/3: koho ja tärppi)
- **Koho asettuu** (`FP_SET_T` 0,9 s): loiskahduksesta kyljellään → pystyyn, painuu hetkeksi; syötti pohjassa → jää 65° vinoon (`FP_SET_BOT`, merkki väärästä syvyydestä).
- **Aallot:** koho seuraa `waveAt`-aaltoa ja kallistuu aallon rinteen mukaan; kaikki kohon liike jousella (`FBO`, `fpFloatPose`), ei hyppäyksiä.
- **Renkaat** (`RIP`/`ripple`/`ripTick`): 8 (Low–Medium 4) uudelleenkäytettävää rengasta – loiskahdus, näykkäys, tärppi, isku.
- **Lajikohtainen tärppi** (`BITE_PAT`/`BITE_DEF`, `fpBiteStart`/`fpBiteTick`): dive (ahven, kiiski, kuha, turska, siika), twitch (särki, muikku, silakka), lift (lahna, made, kampela, suutari:
  koho nousee ja kaatuu), run (hauki, lohi, meritaimen, toutain: koho lähtee sivulle ja alas), slow (ruutana, suonsilmä). Laji arvotaan tärpin alussa (`FS.bsp`, fishHook käyttää).
  Vaiheet `FS.bph`: nib (näykkäykset) → take (ikkuna 0,7–1,6 s + koho/vapa `win`) → late (0,8 s) → kala lähtee (50 % vie syötin).
- **Iskun ajoitus** (`fpStrike`): nib → 20 % (v3.54: ei viestiä; kala palaa 3–8 s:ssa, 30 % syötti lähtee); take → koukun `hk` + 0,15 (enintään 98 %);
  late → 90 %, mutta syvälle nielty koukku ×3 (`FS.deepK` → `fpHookP`, raja 60 %).
- Äänipaikkamerkit `sounds2/kalastus/raw/`: koho_nykii, siima_kiristyy, kala_loiskii, jarru_luistaa (AANILISTA.md).
- Tarkistus: rivi v3.53; v3.06-onkirivi iskee take-vaiheessa.

### v3.52 (käyttäjä 9.12.: "laajat tarkistukset ja testit mobiiliversion toiminnasta … kaikilla eri osa-alueilla ja aktiviteeteillä")
Testattu emuloidulla puhelimella kosketustapahtumin (CDP), turva-alueet 59/59/21 px. Korjaukset (kaikki `MOB.on`/`html.mob` takana):
- **Napautuksen ajoitus** tapahtuman aikaleimasta `mobEvT(e)` (`e.timeStamp`), ei käsittelyhetkestä → hitaalla ruudunpäivityksellä napautus ei muutu "pitkäksi painallukseksi" (ei poimintaa).
- **Rakennustila:** napautus rakentaa, vaikka lähellä olisi poimittava (ennen poimi pensaan); **jousi:** napautus ei vedä jousta (veto = Lyö-nappi pohjassa).
- **Pomopalkki** yläreunan nappien (Reppu/Lisää/Valikko) alle, viestit pomopalkin alle (`mobMsgPos`, `#bossbar.style.top`).
- **Seikkailijan nimi -ikkuna** puhelimella: oikea tekstikenttä (avaa näppäimistön) + Hyväksy/Peruuta (fish.js `angMob`/`angOk`/`angNo`). Tietokoneella ennallaan (näppäimistö, Enter/Esc).
- **Paneelit** (arkku, uuni, pata, kalastajan pöytä, kirja, edistyminen, loki, kartta) siirtyvät/skaalautuvat Sulje-sarakkeen oikealle puolelle (`mobPanelFit`, 250 ms välein, min. 60 %).
- **Opastekstit:** "paina E", "vasen nostaa/heittää…", "oikea syö", "välilyönti", "Tab-näppäimellä", "(Q / Shift+Q)", yksittäinen näppäinkirjain ("E laittaa") → nappien nimet (`MOB_TXT`).
- **Alivalikot** (Maailmat, Asetukset …) turva-alueen sisään (`html.mob #menu .mView`), "Opastus uuden maailman alkuun" -valinta piilossa (opastus ohitetaan mobiilissa).
- Tarkistus: rivi "v3.52 mobiili …".

### v3.51 (käyttäjä 9.12. puhelintestin jälkeen: "tärinä ei toimi mutta en tarvi", "map zoom ei saa muuttua jos painaa karttaa, vaan aukeaa", "kiven suuntaan … smooth kääntyminen")
- **Pehmeä kääntyminen:** `mobTapAct` kääntää kameran kohteeseen 0,14–0,36 s:ssa (`MOB_TURN_T` = [perus, + kulman mukaan], easeOutCubic, lisäykset ruuduittain → samanaikainen veto toimii),
  vasta sitten käyttö/lyönti. Uusi napautus perii edellisen (`MOB.turnTk`).
- **Minikartta:** puhelimella ui.js:n click (minikartan zoomin vaihto) pysäytetään sieppausvaiheessa → napautus vain avaa ison kartan. Tietokoneella klikkaus vaihtaa zoomin kuten ennen.
- **Tärinä:** iPhonen kytkinhaptiikka (`mobTick1`) poistettu; tärinäasetukset näkyvät vain, jos laitteella on `navigator.vibrate` (Android).
- Tarkistus: rivi "v3.51 mobiili …".

### v3.50 (käyttäjä 9.12.: puolitus pitämällä pohjassa, joystick 30 %, kotinäyttötila, iPhone-tunnistus + asetus, aloitusnappi äänille, tärinä osumista; "älä muuta tietokoneella mitään")
- **Repun puolitus:** napauta pinoa (valinta) → pidä pohjassa kohderuutua (`MOB_LONG_T`) = puolet sinne (`mobSlotLong` → `moveHalf`); valitun ruudun oma pito = puolikas ensimmäiseen tyhjään (`splitIn`).
  Pito näkyy ruudussa (`.slot.mbHold`), kertavinkki `hiidenmaa_mobinvtip`, Tiedot-ruudun kosketusohje.
- **Joystick:** tarttumisalue vasen 30 % leveydestä ja alin 75 % (`MOB_JOY_ZONE` .30, `MOB_JOY_TOP` .25), pohja seuraa sormea vähemmän (`MOB_JOY_FOLLOW` .1),
  palaa kotipaikalle 2 s irrotuksen jälkeen (`MOB_JOY_HOME_T`, luokka `.home`), levossa läpinäkyvämpi (opacity .22).
- **Turva-alueet ja koko:** CSS-muuttujat `--sal/--sar/--sat/--sab` (env(safe-area-inset-*), `html.mob,html.mobB`), JS `mobSafe()`/`mobArea()` ({W,H,Hr,s}); zoomatun elementin
  siirrot jaetaan zoomilla (KORJAUKSET 116). Skaalat korkeudesta `Hr`: iPhone-tilassa, kotinäytöltä tai koko näytöllä `Hr = min(H, W·0,47)` → sama koko kuin Safarissa (ei ylisuuria nappeja).
  Reppu sovitetaan turva-alueen sisään ja siirretään Sulje/Pudota-nappien oikealle puolelle (`fitInv` → `--invK`/`--invX`).
- **iPhone:** tunnistus `MOB.iosDet` (iPhone/iPod), asetus Ohjaus › **iPhone-sovitus** (`SET.mobIos` auto/on/off, `mobIosWant`) → `MOB.ios`, luokka `mobIos`. Koko näyttö -nappi ja -asetus piiloon
  (iPhone ei tue), tilalle kertaohje "Lisää Koti-valikkoon" (`hiidenmaa_iostip`).
- **Kotinäyttö (PWA):** `manifest.webmanifest` (fullscreen, vaaka), kuvakkeet `icons/` (180/192/512, ᚺ-riimu), iOS-metat `index.html`:ssä; manifesti liitetään vain puhelimella (`boot.js`).
  Tunnistus `MOB.pwa` (luokka `mobPwa`), koko näyttö `mobFull()` (luokka `mobFull`, `fullscreenchange` → `mobApply`). Intro ja aloitusjakso skaalattu vaakanäytölle (`html.mob #introT`, `html.mobB #splash`).
- **Aloitusnappi:** `boot.js` lisää puhelimelle varhaisen luokan `mobB` (+ `iosB`) ja, jos äänet ovat lukossa, mustan näytön keskelle yksinkertaisen ääriviivanapin **"Napauta pelataksesi"** (käyttäjä: "yksinkertainen outline-nappi"; `#mobGate`, `gateShow`/`gateHide`).
  Napautus (touchend – iPhone avaa äänet vasta sormen nostosta) avaa AudioContextin, soittaa hiljaisen pätkän ja valmistelee musiikin soittimen (`mobPrime`, `MU.prime`, `MU_SIL` 0,1 s),
  asettaa `navigator.audioSession.type='playback'` (`mobSess`: äänet kuuluvat myös äänettömällä kytkimellä, iOS 17–) ja käynnistää aloitusjakson (`BS.onGate`; napautus ei ohita jaksoa).
  Puhelimella jokainen sormen nosto avaa äänet uudelleen, jos iPhone lukitsi ne (puhelu, sovelluksen vaihto). Aloitusjakson varoitusruutu on puhelimella "Puhelinversio"-ohje.
- **Tärinä:** `mobVibe(ms,n)` – Android `navigator.vibrate`, iPhone kytkinhaptiikka (piilotettu `<input type=checkbox switch>`, `mobTick1`; iOS 18–, Apple voi rajoittaa uusissa versioissa).
  Osumatärinä `mobHitTick` (mobTick): terveyden pudotus kerätään 0,7 s, ≥ 4 → tärähdys (35 + 4·vahinko ms, enintään 140), ≥ 15 → kaksi, väli vähintään 0,38 s. Asetus **Tärinä osumista**
  (`SET.mobHitVib`), Tärinä napeista näkyy nyt myös iPhonella. Pelkkä palaute: lukee `P.hp`:tä, ei muuta pelilogiikkaa.
- Tarkistus: rivi "v3.50 mobiili …" (tietokoneella ei luokkia/nappia/manifestia/tärinää; iPhone-korkeus; osumatärinä). v1.71-rivi hyväksyy `skip`:n lisäehdon `BS.gate`.

### v3.49 (käyttäjä 9.12.: "tunnistaa kun pelaa puhelimella … toimii kokonaan puhelimella", tarkennukset: Minecraft-mobiilin tapaan, ei emojeja, siisti HUD)
- **Uusi tiedosto `js/mobile.js`** (ennen main.js:ää, `window.__GJS`). Tila `MOB` (`on`, `jx`/`jy` joystick, `run`/`crouch`/`jump`, `T` kosketukset, `more` ⋯-rivi).
  Tunnistus `mobDetect`, päätös `mobWant` (`SET.mobile` 'auto'|'on'|'off'), käyttöönotto `mobApply` (html.mob, `--mobK` valikot, `--mbK` napit, HUD `mobHudK` → `hudK`).
- **Ohjaus:** vasen puoli = joystick kosketuskohtaan (`MOB_JOY_R` 54 px, reunaan asti `MOB_RUN_K` .92 = juoksu; analoginen player.js:ssä), oikea puoli veto = kamera (`MOB_LOOK_K` .0052),
  kaksi sormea = zoom (`MOB_PINCH_K`), napautus (< `MOB_TAP_T` .35 s, < `MOB_TAP_PX` 12 px) = käänny kohteeseen ja käytä / lyö (`mobTapAct`, asetus `mobTap`).
  Pidettävät toiminnot `kd()`:n kautta (`mobKd`), napit lähettävät oikeat näppäintapahtumat (`mobKey`) → logiikka yhdessä paikassa, fysiikka ennallaan.
- **Napit** `MOB_BTNS` (ryhmät a = päätoiminnot oikealla alhaalla, m = yläpalkki, x = Lisää-rivi, b = rakentaminen, d = DEV). Rakenna-nappi vain vasaralla, rakennusrivi vain rakentaessa,
  lyöntinapin symboli ja teksti aseen mukaan (Kaada/Hakkaa/Jousi/Onki/Kala/Kaiva/Rakenna), Toinen-nappi (Torju/Valitse/Syö/Polku). DEV-napit Lisää-valikossa, piiloon sen mukana.
- **Symbolit:** itse piirretyt yksiväriset SVG-viivakuvat `MOB_ICO` + `mobSvg(k)` (väri `currentColor`, käyttäjä: "saman tyyliset, värittömät, yksinkertaiset, ei emojeja").
  Yläreunan napit 36 px pyöristettyjä neliöitä tiiviisti (järjestys Reppu · Rakenna · Lisää · Valikko). Painallus = vaalea täyttö, päällä oleva (juoksu, kyykky, Lisää) = valkoinen hehku.
- **HUD puhelimella:** palkit pikapalkin yläpuolelle, viestit ylös keskelle aina yläreunan nappien alle (`mobMsgPos`, enintään 4), paino + taso yhtenä ruutuna vasemmassa reunassa tavoitteen alla
  ja tilavaikutukset niiden alla (`mobHudPos`, 4×/s), tavoite ja tehtävä vain otsikkoina (napautus näyttää kuvauksen 6 s, `mobOpen`), minikartta 118 px, aika 11 px. Minikartan napautus = kartta.
- **Pikapalkki:** napautus valitsee (nostossa), pitkä painallus (`MOB_LONG_T` 520 ms) pudottaa yhden. Repussa pitkä painallus = puolikas pino. Paneeleissa Sulje/Pudota-napit vasemmalla (`#mobClose`).
- **Iso kartta:** veto siirtää, nipistys zoomaa, kaksoisnapautus keskittää.
- **Tekstit:** näppäinopasteet → napin symboli (`<kbd>`) tai napin nimi tekstissä ("Lue se (Käytä)"), hiiri-sanat → lyöntinappi / Toinen-nappi / nipistys (`MOB_TXT`, `mobFix`, MutationObserver).
  Vinkit, opastus, DEV-banneri, Näppäimet-sivu ja hiiriasetukset pois mobiilissa.
- **Selain:** ei tekstin valintaa, ei sivun zoomia (viewport `user-scalable=no`, `touch-action`, iOS `gesturestart`-esto, kenttien fontti 16 px), ei ylivieritystä; koko näyttö + vaakalukitus ensimmäisestä kosketuksesta (`mobFs`, asetus `mobFs`);
  pystyasennossa peli pysähtyy ja näkyy "Käännä puhelin vaakaan" (`#mobRot`). Hakukentät avaavat puhelimen näppäimistön (koko ei hypi: `mobVH`).
- Asetukset (`SET_DEF`): `mobile:'auto'`, `mobVib:true` (tärinä), `mobTap:true`, `mobFs:true`. Tallennusmuoto ei muuttunut.
- Testattu Playwrightilla CDP-kosketuksilla (iPhone SE, iPhone 14 Pro Max, iPad Mini, Pixel 7): joystick, juoksu, katse, zoom, lyönti, hyppy, reppu, pikapalkki, kartta, rakentaminen,
  pystyasento, asetus päälle/pois, tallennus + lataus. Tietokoneella `tarkistus.mjs` KAIKKI OK ja `full157` (kartat 0 ja 3) ilman virheitä.

### v3.48 (käyttäjä 9.12.: pomomusiikin vaihto)
- Käyttäjän uusi kappale (legendaarinen bossfight, 3:17) → `music/raw/pomot/vartijan_legenda` = Kalmanvartija (otsikko "Kalmanvartijan legenda").
- Entinen `vartijan_taistelu` → `pomot/syvyyksien_valtiaat` (otsikko "Syvyyksien valtiaat") = ulottuvuuspomot Jäätär, Kalmaherra, Aarnihirviö. Vanha `syvyyden_pomo` poistettu.
- `__musPool('boss')`: vain yksi kappale per pomotyyppi (ennen 0,01 painolla ristiin). Varalista boot.js `muPool`, otsikot `MU_TITLE`, työkalun `MUSIC_EV`/pomot-ryhmä, tarkistus.mjs päivitetty.

### v3.47 (käyttäjä 9.12.: kuva Hautakummun suulta + musiikki, kalastus, valikon tausta)
- **Hautakumpu (KORJAUKSET 110):** ylimmän portaan (y + 0,95) ja luolan suun väliin jäi 0,7 m kuoppa maan tasolle. Lisätty tasanne `stoneCol(.8, y+.95, 5.2, ex+.12, …)` (landmarks.js).
- **Musiikin jatko:** boot.js `muSave`/`muResume`. Taukovalikko (`tauko`) tallentaa minkä tahansa kontekstin (`MU.svP`: kappale + kohta tai hiljaisuuden jäljellä oleva aika) → peliin palatessa sama
  jatkuu kohdastaan (häivytys, `MU.forceT` → `currentTime` loadedmetadata-tapahtumassa). Tapahtumat (pomo, voitto, ennätys) tallentavat maailman/ulottuvuuden (`MU.svE`) → pomon jälkeen
  `WIN_SIL` 20 s hiljaista ja sitten jatko; ennätyksen jälkeen 3 s. Tapahtuma menee aina edelle: vanha häivytys `EV_OUT` 1,0 s, uusi alkaa 0,5 s:n kohdalla.
  Pomomusiikki alkaa vasta herätyksen jälkeen (`musicCtx`: `BB.m.state!=='rise'`).
  Voiton jälkeen ilman tallennettua kappaletta: 20 s + normaali hiljaisuus (`muSil`), ei uutta kappaletta heti; hiljainen kammo estetty 3 min voitosta (`MU.winAt`, käyttäjä: ei kammoa aina voiton jälkeen).
  Taistelumusiikki looppaa: SAMA kappale (ennen arvonta vaihtoi toiseen pomokappaleeseen). v4.08: saumaton silmukka mitatuilla kohdilla `MU_LOOP` (ristihäivytys 2,2 s, `muLoopTick`); varatapa heti kohdasta s (`BOSS_GAP`/`VB_GAP` .02). Uusi pomokappale → mittaa e/s (KORJAUKSET 160) ja lisää `MU_LOOP`:iin hashin kanssa.
- **Hiljainen kammo** (`kammo_rauha`) vain Routaluolassa painolla 0,5 (harvinainen); poistettu Hautakummusta, muista ulottuvuuksista, Aarnimetsästä, Kalmanummelta ja Upposuolta.
- **Ei AFK-animaatioita** kalastaessa (`FS.st!=='idle'`) eikä vapa kädessä (player.js afk-tunnistus; estää myös AFK-lähitarkastelun).
- **Onki ei palaa kaukaa:** `fpRetrStart` – nosto kaarena vain `FP_ARC_R` 4,5 m sisältä vavan kärjestä; kauempaa heilautus `FP_SWING` 1,5 m lähemmäs pintaa pitkin (`FS.swing`, 0,45 s),
  siima lyhenee (`FS.Lf`), ohje kerran ("Koho on kaukana – kävele taaksepäin …"). Testi: 12,0 → 9,3 m (heilautus), 3 m → kaari.
- **Valikon tausta pitkän intron jälkeen:** menubg.js `mbgFirstPick` – ensikäynnillä (`__boot.needSplash`) Myrskytuuli, Ahjo yöllä tai Öinen leiri; muuten arvonta.

### v3.46 (käyttäjä 9.12.: biomikappaleet nopeammin, ei maailman musiikkia taukovalikossa)
- `musBiomeEnter` (main.js, kun `MUSB.cur` vaihtuu 4 s hystereesin jälkeen) → boot.js `muSoon(15–35 s, 45)`: hiljaisuuden jäljellä oleva odotus lyhenee, ellei edellinen kappale loppunut alle 45 s sitten (`MU.endAt`, `MU.tmAt`).
  Lisäksi biomin tyypillisin kappale (suurin paino) ×`MUS_SIG_K` 2 `MUS_SIG_T` 180 s saapumisesta. Testi: Kalmanummelle → odotus 321 → 19 s, kalmanummi 4 → 8.
- Taukovalikko: `__mus.gate` (main.js: `state==='paused'` ja konteksti ei tauko/valikko) → `muStart` odottaa sekunnin kerrallaan; jo soiva maailman kappale saa jatkua (15 s jälkeen tauko-kappaleet).
  Testi: ajastin laukesi taukovalikossa → ei alkanut, alkoi vasta peliin palattua.

### v3.45 (käyttäjä 9.12.: biomin tyypillinen kappale, lopetuskohdat, tauko, DEV-nappi, soittopalkki, EA 1.3)
- **Lopetuskohdat:** process_sounds.py `music_cuts` (ffmpeg → 4 kHz mono, 0,1 s RMS, 0,3 s pehmennys; paikallinen minimi ±1,5 s, vähintään 4 dB alle ±6 s mediaanin, väli ≥ 4 s, ei 5 s alusta/lopusta) →
  manifestin `cut` [[s, dB], …] (`cutv` 1). Esim. toivo 21 kohtaa, vuoristo 9, teema 3.
- **Hallittu lopetus** boot.js `muEndSoon` (`__mus.endSoon`): seuraava lopetuskohta enintään `CUT_W` 10 s päässä → häivytys `CUT_FO` 1 s alkaen 0,5 s ennen kohtaa; ei kohtaa → 3 s häivytys heti;
  sen jälkeen minitauko `MINI_MIN`–`MAX` 3–6 s ja uusi kappale sen hetken soittolistasta.
- **Biomiin sopimaton kappale** main.js `musFitTick`: soivan kappaleen paino nykyisessä soittolistassa < 1/4 tyypillisimmästä (esim. vuoristo korpimetsässä, toivo yöllä) `MUS_MISFIT_T` 30 s → `endSoon`.
  Testattu: vuoristo korpimetsässä → loppui lopetuskohdassa 7,2 s, minitauon jälkeen herkkä.
- Taukovalikosta peliin: häivytys `PAUSE_OUT` 1,2 s (ennen 2,5). DEV Ä › Yleiset › Musiikki: **Soita sopiva musiikki nyt** (`__mus.now`, ohittaa hiljaisuuden ja saapumisviiveen).
- **Soittopalkki:** `navigator.mediaSession.metadata` (`muMeta`, nimet `MU_TITLE`, tuntematon → muotoiltu tiedostonimi + versionumero), albumi "Hiidenmaa – ääniraita".
- Valikon merkintä **Early Access 1.3** (käyttäjä).

### v3.44 (käyttäjä 9.12.: "ei kuulu mitään musiikkeja" tarkan version linkistä)
- Syy: `<audio>` + `MediaElementSource` ilman `crossOrigin`ia → raw.githackin ohjaus toiseen osoitteeseen mykisti musiikin (soi, mutta nollia). Korjaus `el.crossOrigin='anonymous'` +
  varatapa `MU.plain` (tavallinen elementti, `el.volume`-häivytys, sama kappale `MU.force`). Testattu: suora, ohjaus CORS-luvalla ja ilman (varatapa) – kaikissa ääni kuuluu.
- **Yksi kappale kerrallaan** (käyttäjä): ristihäivytys pois; `muSwap` häivyttää vanhan (`out`) ja uusi alkaa `out − MUC.OVL` (0,5 s) jälkeen → päällekkäin enintään 0,5 s häivytyksen hiljaisessa
  lopussa (mitattu 50 ms, latausviive). Turva `MU.live`: uuden alkaessa muut elävät kappaleet pysäytetään (vain häipyvä saa soida loppuun).
- Tarkistusrivi v3.43 + cors. Käyttäjän pyynnöstä haara yhdistetty mainiin (Pages).

### v3.43 (käyttäjä 9.12.: musiikit zip-paketissa, "2/3 hiljaisuutta", "hienot fadet", intro)
- **Kappaleet** (raaka → uusi nimi, `music/raw/<ryhmä>/`): Epic Orchestral Intro → `valikko/teema`; pausemenu1 → `valikko/lepohetki`; pausemenu2 → `valikko/tauko`;
  hopeful → `maailma/toivo`; aurinkoinen niitty → `maailma/aurinko`; herkkä → `maailma/herkka`; rauhallinen yö → `maailma/yon_rauha`; darkscry → `maailma/yon_uhka`;
  vuoristo → `maailma/vuoristo`; kalmanummi → `maailma/kalmanummi`; vesistöllä → `maailma/kalavesi`; deepstone → `ulottuvuudet/syvyys`; pelottava → `ulottuvuudet/kammo`;
  pelottava ja rauhallinen → `ulottuvuudet/kammo_rauha`; Deep Stone boss → `pomot/syvyyden_pomo`; hiid-bossfight → `pomot/vartijan_taistelu`; voittotunnus 14 s → `pomot/vartijan_voitto`;
  uusi ennätyskala → `tapahtumat/ennatyskala`. Paikkamerkki `pomot/vartija_puolivali` (puuttuessa vartijan taistelu jatkuu). Vanhat biomi-/ulottuvuuspaikkamerkit poistettu.
- **Soittolistat:** boot.js `muPool`/`muPick` (painotettu, 2 viimeksi soitettua vältetään, versiot `_1` … jakavat painon); valikko `MU_MENU` (teema ensin, sitten lepohetki 3 / tauko 2 / teema 1;
  tauko: tauko 3 / lepohetki 2 / toivo 0,6); maailma ja ulottuvuudet main.js `window.__musPool` (`MUS_BIO`, `MUS_DUN`): yöllä toivo ja aurinko pois, lämmin/suoja (`fireCache`/`shelterCache`/koti) → yon_rauha +6,
  yöllä vihollinen jahdissa 35 m sisällä (`musThreat`) → yon_uhka 12, kalastus (`FS.st`, 60 s jälkeenkin) → kalavesi +6. Pomot: Kalmanvartija → vartijan_taistelu, ulottuvuuspomot → syvyyden_pomo.
- **Hiljaisuus:** kappaleen jälkeen `muSil` = 2 × kappaleen pituus ±25 % (30 s – 12 min) → ~1/3 musiikkia; ensimmäinen kappale `JOIN` 20–75 s maailmaan tultaessa.
- **Vaihdot:** biomin vaihto ei katkaise (kappale soi loppuun, seuraava valitaan sen hetken paikan mukaan). Kesken vaihtuessa häivytys (v3.44: ei ristihäivytystä, ks. v3.44): portaali/luolan suu `PORT` 0,9 s ulos + 2,5 s sisään,
  pomo 1,5 + 1,5 s, voitto/ennätys 1,5–2 s ulos. Hiljaisuuden aikana `musKickTick`: yön uhka 6 s → yon_uhka heti (enintään 10 min välein), kalastus 40 s → 35 % kalavesi heti (kerran / kalastuskerta).
- **Intro:** teema alkaa HIIDENMAA-tekstistä sekä pitkässä (ensikäynti: studio → otsikko → varoitus → testi → siirtymä, ~40 s) että lyhyessä introssa (palaava: otsikko 4 s, ohitettava) ja soi katkeamatta päävalikkoon (testattu).
- Työkalu: `X_PARTS` musiikki uusiksi (ryhmät valikko/maailma/ulottuvuudet/pomot/tapahtumat), `MUSIC_EV`. Tarkistusrivi v2.66/v3.43 uusittu.

### v3.42 (käyttäjä 27.11.: "ukkoni katosi kun yritin syödä ruutanan", syväkerroin, nykäisyliike)
- **Korjattu (KORJAUKSET 108):** vasen klikkaus kala kädessä meni `startAttack`iin. Kalalla ei ole `spd`/`st` → `P.atk.dur` = NaN, asento NaN → pelaajan malli (119 osaa) katosi pysyvästi, myös kestävyys NaN.
  `curWeapon` täydentää puuttuvat lyöntiarvot nyrkeistä (`FIST_W`), `onPrimary` syö kalan (`w.cat==='fish'`, kuten oikea), player.js poistaa rikkinäisen lyönnin ja palauttaa NaN-kestävyyden/-terveyden.
- **Syväkerroin `deep`:** `TK_HOOK` (pieni 1,2, iso 0,7, väkä 1,6) ja `TK_LURE_DEEP` (kuparilusikka 0,85, rautapilkki 1,4, puuvaappu 1,3, hohto 1, pohjola 0,7, valkelippa 0,9, verilusikka 0,9).
  `fpDeepK()` kertoo irrotusminipelin todennäköisyyden (`fpHookP`, enintään 30 %). Pöydän tietoihin rivi "Jää pahasti kalaan" (`tkDeepTxt`). Mitattu: pieni 11,2 %, iso 6,6 %, väkä 15,0 %.
- **Nykäisyliike (onki):** `rodCastPose` – isku 0,1 s:ssa ylös (+0,55) ja takaisin 0,6 s:ssa, vedossa vapa korkealla (`.95+lift*.3`) ja heiluu kalan voiman `FS.S` mukaan; `rodBendTick` taipuu vedossa
  painon mukaan (0,22 + kg × 0,5, värinä). Testi: kärki 3,34 → 3,86 m 0,1 s:ssa, taipuma ≤ 0,48.
- Tarkistusrivi v3.42; v3.06-onkirivi pitää vasenta vedossa (v3.41 jälkeen vapa ei nouse itsestään).

### v3.41 (käyttäjä 27.11.: "nykäisy tuo heti sen luokse")
- `fpPull`: `FS.lift` kasvoi itsestään (1,2/s, pitäen 2,2/s) → siima lyheni 2,2 m alle sekunnissa ja lähellä oleva kala nostettiin heti kärkeen. Nyt vapa nousee **vain vasen pohjassa**
  (0,9/s, vasta iskun jälkeen), ja isku lyhentää siimaa vain `FP_STRIKE_J` 0,55 m pehmeästi (myös kala, ei vain koho). Testi: koho 17,3 m → 2 s ilman pitoa 16,5 m; 1,5 s pitoa → 12,8 m.
- Ohje: "pidä vasenta nostaaksesi vapaa · kävele taaksepäin raahataksesi".
- Tarkistusrivi v3.41.

### v3.40 (käyttäjä 27.11.: isku pehmeäksi)
- **Isku** (`FP_STRIKE_T` 0,45 s, `FP_STRIKE_J` 0,55 m): tärpin klikkauksesta koho nykäisee 0,1 s:ssa kohti vapaa ja painuu pinnan alle (−0,33 m), siiman taipuma kiristyy pehmeästi
  (`sstep`, fishMeshUpd), kala alkaa häivyttyä näkyviin 0,16 s jälkeen (0,7 s:ssa näkyvissä) kohon kohdalle ja rimpuilee sivuttain (`fpFishUpd`). Ennen koho katosi heti ja siima kiristyi hetkessä.
- **Varmistettu:** vapa nousee (`FS.lift`, siima lyhenee 2,2 m), koukku pysyy kalassa, kaukaa (testissä 13,8 m) kala raahataan kävelemällä taaksepäin.
- Tarkistusrivi v3.40; testi `scratchpad/t328/strike.mjs`.

### v3.39 (käyttäjä 27.11.)
- **Kaikki tämän tyyppiset tekstit kertaalleen:** myös "Täällä ei näytä olevan kaloja…" (`nofish`), odotusrivi (vesistö/syötti/ohje), "X siimassa", "X koukussa", kala kädessä -rivi (`heldFish`).
  Toiminnalliset jäävät: heiton voima + palkki, väsytyspalkit + "Kala vetää – päästä irti!", vieheen etäisyys/syvyys, täyden repun ajastin, siiman kenttävaihdon edistyminen.
- **Paikka:** `#fishHud` ruudun keskeltä alas `bottom: 108px` (pikapaikkojen päälle, `#hotName` 80 px yläpuolelle – ei päällekkäin; mitattu 597–612 px vs 625–644 px).
- **Ongen vasen = nosto:** ongella ei ole kelaa → `fpRetrStart` tekee kaaren (`FS.arc`, `FP_LIFT_T` 0,55 s): koho/syötti lennähtää ilman kautta käteen (ei liu'u pintaa pitkin, ei tartu maahan).
  Ohjetekstit "vasen nostaa vavan" / "vasen nostaa sen takaisin". Virveli kelaa kuten ennen.
- Tarkistusrivi v3.39; testi `scratchpad/t328/lift.mjs`, `hudpos.mjs`.

### v3.38 (käyttäjä 27.11.: ohjetekstit pois, usva vain tietyissä paikoissa)
- **Kalastuksen ohjeet kertaalleen:** `tkHintOnce(k)` (tackle.js, localStorage `hiidenmaa_tkHint`, `TK_HINT_T` 8 s) + `fhint(k,t)`/`fjoin` (fish.js). Ohjeet: mato koukkuun / solmi siima / ei siimaa
  (idle), heiton lataus, kelaus (viehe/koho maassa), vedossa raahaus, odotus "vasen kelaa sisään", väsytys "Kelaa: pidä vasenta", koukussa "vasen: ota kala", kala kädessä "oikea: syö" / "E: ripusta" / "E: vapauta",
  virvelin "pidä vasenta kelataksesi". **Tiedot pysyvät:** heiton voima + palkki, vesistö, syötti, kalan nimi/paino, etäisyys/syvyys, väsytyspalkit, "Kala vetää – päästä irti!", täyden repun ajastin, "ei kaloja täällä".
- **Usva** (`updateMist`): vain portit (`kind 'portal'`) ja Hautakumpu – ei enää tavallisilla raunioilla (talonpohjat, sortunut talo, linnake) eikä arkkukivillä.
- Tarkistusrivi v3.38.

### v3.37 (siimojen näkyvyys – käyttäjä 26.11.)
- `tkLineLook`: läpinäkyvyys `TK_LINE_OP` 0,28 (yöllä ×0,8; ennen 0,42–0,52), pellavasiima harmaa `0x8e8e8a`, muut siimat oma väri 40 % harmaaseen; hiidensiima hohtaa yöllä edelleen hieman.
  Vavan siima (mesh) 30 % (ennen 55 %), pellava harmaa. Tarkistusrivi v3.34: läpinäkyvyys < 0,3.

### v3.36 (käyttäjä 26.11.: "onki taas kelaa", "ukko katoaa jos syön kalan")
- **Räikkä pois:** v3.33:n vapaa siima mitattiin vavan kärjestä; kärki liikkuu joka kääntymisellä ja heilahduksella → koho vedettiin hiukan lähemmäs eikä se palannut,
  joten se "kelautui" vähitellen sisään. Nyt `FS.Lf` = vaakaetäisyys pelaajasta + `FP_SLACK` 0,6 m (`fpLineNow`/`fpFreeTether`). Testi: 10 s kääntyilyä → koho liikkui 0,2 m (tuuli), kävely raahaa.
- **Kalan syönti** (`eat`): syödyn kalan yksilö pois `fl`-pinosta (`flTake`), viimeinen käteen varattu kala vapautetaan (`s.eq=false`, `updateGear`).
- **Hahmon katoaminen kalaa syödessä:** ei toistunut testeissä (kala kädestä/pikapaikasta, raaka/kypsä, koko saalisketju, syönti kesken tarkasteluanimaation – hahmo näkyvissä, paikallaan, mittakaava 1).
  Ideajonoon: pyydä käyttäjältä tarkempi tilanne (kuva, raaka vai kypsä, kädestä vai pikapaikasta).
- Tarkistusrivi v3.36.

### v3.35 (koukun irrotus ja vesi – käyttäjä 26.11.)
- **Koukun irrotus (minipeli `HG`):** alue nopeutui joka yrityksellä (+0,07) ja kapeni → nyt nopeus `hgSpeed` = `HG_SP0` 0,16 × (1 ± 16 %) kahdella hitaalla siniaallolla,
  suunta kääntyy pehmeästi (`kExp`), leveys pysyy `HG_ZW` 0,2. Otsikko ja ilmoitus: "Koukku/Uistin jäi pahasti kiinni – kiduksiin!".
  **Hiiriohje** `.hgMouse` (SVG-hiiri, CSS-silmukka sivuttain), häipyy kun hiirtä liikutetaan; näytetään 10 ensimmäisellä kerralla (`localStorage.hiidenmaa_hgHint`, `HG_HINT_N`).
- **Vesi:** sameus `1−e^(−polku·0,85)` (ennen 0,5) ja syvän veden väri/peitto 1,5–12 m (ennen 2–22 m) → syvä pohja ja sen varjot eivät näy; ei lisälaskentaa.
  **Merenpohja** tummenee syvyyden mukaan maaston värikartassa (`terrCol`, h < 0 → 0–7 m, 70 %) – ilmainen ajon aikana.
- Tarkistusrivi v3.35; testi `scratchpad/t328/water.mjs` (kuvat).

### v3.34 (siimakerä – käyttäjä 26.11.)
- **1 siimakerä = 10 uutta siimaa.** Jokainen kiinnitys (E repusta, pöytä, pakin kenttävaihto) kuluttaa 1/10 (`tkLineTake`, slotin `lu`); kulumismittari repussa kuten kilvellä (`slotBar`),
  tietoikkunassa "Kerässä x / 10 siimaa". Osittain käytetty kerä kulutetaan ensin. Siimat eivät enää pinoudu (`s:1`, kuten kilvet) → kulumistieto ei katoa yhdistäessä.
- Pöydällä irrotettu siima ei palaa keräksi ("Vanha siima leikattiin pois") – muuten kerästä saisi loputtomasti siimaa.
- **Siimojen ulkonäkö** (`tkLineLook`, käyttäjä): heitetty ja roikkuvan kalan siima ei enää kirkas (ennen #e8e8e0 75 % aina) → siiman väri × valo (`lightK`), 42–52 % läpinäkyvä, yöllä tumma;
  hiidensiima hohtaa yöllä hieman vaaleansinisenä. Vavan siima (mesh) läpikuultava 55 %, hiidensiimalla heikko hehku.
- **Maalta veteen raahattu koho/viehe kalastaa taas** (`fpReenter`, käyttäjä): uusi tärppiaikataulu, vesistö ja syvyys kuten laskeutuessa.
- **Vavan kärjen välimuisti** (`fpTip`/`_fpTC`) avaimena myös pelaajan paikka – siirron jälkeen vanha kärki (satoja metrejä pois) veti kohoa väärään suuntaan (KORJAUKSET 106).
- Tarkistus: onkitesti varmistaa siiman (aiempi testi voi katkaista sen v3.33:n jälkeen). Rinnakkaisajoissa (3 selainta) tarkistus voi kaataa ketjun (pelaaja kuolee testien välissä) – aja tarkistus yksin.
- Tarkistusrivi v3.34; testit `scratchpad/t328/spool.mjs`, `line.mjs`, `reenter.mjs`.

### v3.33 (ongen siima – käyttäjä 26.11.)
- **Kiinteä siima ennen tärppiä** (`fpFreeTether`, `FS.Lf` laskeutuessa, `fpLineNow`): liikkuminen ei kelaa siimaa eikä anna ilmoitusta ("Siima kelautui sisään" poistettu, `FISH_KEEP_R` ei käytössä);
  koho/viehe raahautuu perässä, maalle raahattu → `land`; maata pitkin katkeaminen `FP_LAND_SNAP` / m. Uinti ei enää kelaa siimaa.
- **Katkennut siima pois** (`tkLineBreak`, `fpLandSnap`, `fpOnkiSnag`): `r.line=null` (ennen lyheni 30 %). **E** solmii uuden repusta (`tkLineInPack`, paras), pakista ei (`tkFieldLine` estää).
- **Koho saaliin jälkeen:** `fishMeshUpd` hang/unhook → koho kalan siimassa kärjen alla, piiloon kun kala otetaan (ennen jäi maahan ja hyppäsi seuraavassa heitossa).
- **M-kartta ulos zoomattuna** (`drawBigMap`): reunus tyhjennetään joka ruutu (ennen tuuliviirut ja pilvet jäivät jälkinä), pilvet/viirut rajataan kartan alueelle (`mapClip`), kartalle kehys.
- Korjattu myös oma lipsahdus: `tkFieldLine`-rivin `//`-kommentti olisi poistanut "Kelaa ensin siima sisään" -tarkistuksen (tarkistus v2.23 huomasi).
- Testi `scratchpad/t328/teth2.mjs`, `map.mjs`; tarkistusrivi v3.33; KORJAUKSET 104–105.

### v3.32 (grafiikka ei saa muuttaa pelattavuutta – käyttäjä 26.11.)
- **Auditointi** (testit `scratchpad/t328/det.mjs`, `spawn.mjs`, `fps.mjs`): samoilla syötteillä pelaajan reitti on identtinen Low/Medium/Ultra; olentojen määrä yöllä sama (20–23 elossa,
  vaihtelu yhtä suurta saman asetuksen sisällä); spawnaus (`spawnTick`/`spawnSpot`), tekoäly, törmäykset ja näköyhteys (`pointBlocked`) eivät lue grafiikka-asetuksia.
  Sumun takana olevia olentoja ei piirretä/animoida, mutta niiden tekoäly päivittyy normaalisti.
- **Löytyi ja korjattiin: hyppy riippui FPS:stä** (20 FPS 1,00 m, 30 FPS 1,06 m, 60 FPS 1,12 m, 144 FPS 1,15 m) → tarkka parabeli (`gH=½·22·dt²`), `JUMP_V` 7,02 → **1,12 m kaikilla**.
- **Nuolet** (`updateProjs`) ja **tähtäysviiva** (`bowTraj`, laski aina 60 FPS:llä): painovoima puoliksi ennen ja jälkeen siirron → sama rata kaikilla FPS:illä, viiva vastaa oikeaa nuolta.
- **Ongen heitto** (`fpFly`, ilmanvastus): välivaiheet ≤ 1/240 s → heiton pituus ei riipu FPS:stä.
- **Jäljelle jäävät (vain näkymää, raportoitu käyttäjälle):** näkyvyysmatka (Low sumu ~30 m yöllä, Ultra ~250 m), ruoho/usva pois Low-asetuksilla → hieman parempi näkyvyys;
  visuaaliset efektit kuluttavat samaa `Math.random`-jonoa kuin pelilogiikka (ei suosi ketään, mutta estää täsmälleen toistettavan simuloinnin – moninpelissä palvelin päättäisi).

### v3.31 (nimen asetus löytyy – käyttäjä 26.11. "missä nimen päättäminen")
- Seikkailija-osio oli vain pelin aikana Ohjaus-sivun pohjalla palautusnapin alla → ei löytynyt. Nyt se on **Ohjaus-sivun ylimpänä ja aina näkyvissä**, myös päävalikossa.
- **Oletusnimi** `pNameDef` (localStorage `hiidenmaa_pname`): päävalikossa asetettu nimi koskee kaikkia maailmoja; pelissä asetettu nimi tallentuu maailmaan (`flags.pname`, menee edelle) ja oletukseksi.
  `pName()` = maailman nimi → oletusnimi. Pyyhi poistaa molemmat (valikossa vain oletuksen). `anglerAsk(cb,cur,defOnly)`.
- **Epävakaat testit (ideajono):** satunnaiseen paikkaan perustuvat tarkistusrivit (v2.08 piiritys, v3.06 onki, rakennusosien putoaminen) kaatuvat välillä myös ilman muutoksia → tee niistä deterministisiä (kiinteä paikka / useampi yritys), KORJAUKSET 102.
- Tarkistettu: v3.30 ei poistanut vanhoja ominaisuuksia (poistetut rivit olivat korvattuja versioita samoista riveistä); tarkistus KAIKKI OK, full157 kartat 0 ja 3 ilman virheitä.

### v3.30 (koko näytön valikkohiukkaset, nimen pyyhintä – käyttäjä 26.11.)
- **Valikon taustat:** myrskyn/myrskytuulen sade (`mbgRain` + Myrsky), Routaluolan suun lumi ja Kalmankammion pöly laskettiin hilasta (`(i*97+t*v) % W`). Isolla ruudulla
  hila jää näkyviin vinoina, peräkkäin kulkevina jonoina. Nyt jokaisella on oma satunnainen alkupaikka ja nopeus 0,75–1,25× (`mbgH(i,k)` tiiviste, `mbgDrift`), eikä kuvio riipu ruudun koosta.
- **Hiukkaskerros (MFX):** täyttö 6/ruutu teki ryppäitä, jotka syntyivät yläreunaan ja kuolivat yhtä aikaa (aallot). Nyt uusia syntyy tasaisella tahdilla
  `määrä / arvioitu elinikä` (`mfxLife`, `MFX.sb`), alkujoukko on eri-ikäinen (`p.l0`, häivytys siitä), määrä skaalautuu pinta-alaan 0,75–1,6× (`mfxWant`, 1280×720 = 1),
  lumi ja sade elävät ruudun läpi (elinikä korkeuden mukaan), ja leijuvat hiukkaset (kuura, pöly, valopöly) syntyvät koko ruudulle eivätkä vain yläreunaan.
- **Seikkailijan nimi:** Asetukset › Seikkailija › 🗑 Pyyhi (`pNameClear`). Jo kaiverretut laatat ja kirjan palkintolaatat säilyvät ennätyksinä; seuraava ripustus kysyy nimen uudelleen.
- Tarkistusrivi v3.30; v1.51-rivi päivitetty uuteen sateen piirtoon.

### v3.29 (kiinteä siima, täysi reppu, zoom, koko näyttö, optimointi – käyttäjä 25.–26.11., suunnitelma `docs/KALASTUS_SUUNNITELMA.md` › v3.29 + vastaukset)
- **Kiinteä siima** (`fpPull`): kala on siiman päässä `FS.L` (pituus koukkuun tarttuessa). Onki ei kelaa: vapa nousee (`FS.lift`, siima lyhenee `FP_LIFT_GAIN` 2,2 m) ja kalan voi
  **raahata kävelemällä taaksepäin** – se seuraa maata pitkin, siima ei katkea eikä etäisyysrajaa ole. Virveli kelaa (siima lyhenee) ja raahaus toimii myös. Kala nousee kärkeen,
  kun se on kärjen alla (alle 1,4 m) tai siima ei enää yllä maahan/veteen; ongella vasen nostaa maalla olevan kalan (alle 4 m). Iso kala: väsytyksen jälkeen siiman päähän.
  Kala irtoaa vain, jos **käsiesine vaihtuu** (tai kuolema/uinti; `fpLoseOnLine`): maalla jää sätkimään, vedessä ui pois. Roikkuva kala ei putoa kävellessä.
- **Täysi reppu:** kalaa ei koskaan pudoteta esineenä (`fishGive` ei pudota, `fishCanFit`). Otto täydellä repulla → "Reppu on täynnä", kala jää koukkuun ja **karkaa 10–30 s**
  kuluttua (`FS.fullT`, `FP_FULL_T`) pomppaamalla maalle. Maassa sätkivää kalaa ei voi poimia täyteen reppuun; katiskaan jäävät kalat, naulakon vaihto/alas otto estetään.
- **Rimpuilu:** maalla 1,5× (`FP_FLOP_K`), koukussa 2× (`FP_HANG_K`). **Koho** piilossa aina, kun kala on siimassa tai kärjessä.
- **Vavat:** onki 2,6 m, kuparivapa ja hiidenvapa 2,35 m (`ROD_LENS`/`rodLen`). Ongen vapa nousee vedossa 0,6 → 1,2 rad.
- **Lappu** 41 % → 33 %. **Ensimmäisen ongen ilmoitus** ("Kireitä siimoja!") tulee lappuna, ei enää ruudun keskelle.
- **Seikkailijan nimi** (`pName()`, `flags.pname`; vanha `flags.angler` siirretään) – Asetukset › Ohjaus › Seikkailija; laatat ja kirja käyttävät sitä.
- **Selaimen zoom:** Ctrl/Cmd + rulla (myös nipistys) ja Ctrl + / − / 0 estetään (input.js). Jäljelle jäävä zoom kompensoidaan: `browserZoom()` (outerWidth / innerWidth
  pyöristettynä zoomitasoon) → piirtoresoluutio (applyGfx, sama pikselimäärä kuin 100 %:ssa), HUD (`hudK`) ja reppu (`fitInv`). Valikot ja asetussivut eivät kompensoidu.
- **Koko näyttö, valikon tausta:** koon vaihto käsitellään 150 ms viiveellä, kun koko on asettunut (`mbgResize`, myös `fullscreenchange`); hiukkaset skaalataan uuteen kokoon
  ja kohtauksen tila nollataan (ennen useat resize-tapahtumat kesken vaihdon piirsivät taustan väärän kokoisena).
- **Optimointi:** kaikilla esiasetuksilla näkymättömät – kalastus-HUD 10 Hz (ennen DOM joka ruutu), vavan kärki kerran ruudussa (`_fpTC`), kalan häivytys vain kunnes valmis.
  Low–Medium+ (`FISH_LQ`, `fishLQSet` applyGfx): kalamalli 12×8 (ennen 20×14), ei kalojen varjoja, siima 10 pistettä (16), puolet roiskeista. Ultra/High ennallaan, fysiikka sama.
- Tarkistus: uusi v3.29-rivi; v3.06-rivin onki kävelee nyt kalan luo (kiinteä siima).

### v3.28 (tasonimike repun kulmaan – käyttäjä 25.11.)
- Tasonimike (esim. "Haaksirikkoutunut") näkyi vain repun ollessa auki HUD:n tasomittarin yläpuolella, ja koko näytöllä isompi reppu peitti sen. Nyt nimike ja taso ovat
  **repun oikeassa alakulmassa** (`#invLvl`, reunasisennyksessä 7 px alareunasta, ei peitä mitään). HUD:n tasomittari (`#lvlbox`) pysyy paikallaan ilman nimikettä. Tarkistusrivi v3.16 › nimike päivitetty.

### v3.27 (KALASTUKSEN UUSI FYSIIKKA + korjaukset – käyttäjä 25.11., suunnitelma `docs/KALASTUS_SUUNNITELMA.md`, 23 vastausta + lisäykset; uusi tiedosto `js/fishphys.js`)
- **Korjaukset:** (1) Virtuaalinen osoitin (v3.25) lähetti `click`-tapahtuman myös estettyyn (`disabled`) nappiin → **valmistus ilman aineita ilman DEV-tilaa**.
  `vcFire` ohittaa estetyt ohjaimet (`vcDis`), `craft` tarkistaa aineet ja aseman itse (KORJAUKSET 97). DEV-tarkistus: kaikki DEV-toiminnot vaativat `DEV`:n (ok).
  (2) Eläimet nykivät vesirajassa: kävelyvaiheessa suunta käännettiin 90° joka ruudulla → nyt liu'utaan rantaa pitkin, ja suunta kuivalle maalle valitaan kerran
  (`shoreDir`, 0,8 s väli; KORJAUKSET 98). (3) Kalastuksen kirjoitusvirheet: viehteet → **vieheet**, ongen ohjeet, kuparivavan kuvaus.
- **Heitto (fishphys.js):** ballistinen lento kärjestä katseen suuntaan, ilmanvastus `FP_DRAG` 0,38 → pisin heitto ~35° (+-1°). `fpV0(D)` laskee lähtönopeuden niin,
  että 35° täydellä voimalla = vavan matka: onki 16, kuparivapa 20, hiidenvapa 24, virveli kelan mukaan 22 / 30 m (`FP_ROD_D`, `rigStats.dmax`). Onki: ei latausta, heitto heti
  (nopea kiskaisu `rodCastPose`). Kela: lataus vasen pohjassa 0,2–1,2 s (voima 25–100 %, HUD-palkki). Tuuli siirtää lentoa ja kohoa (`FP_WIND_K` 0,25). Heiton voi tehdä aina.
- **Maalle:** koho/viehe kelataan takaisin (onki: klikkaus vetää 6 m/s; kela: pidä vasenta). Maata pitkin siima katkeaa 5 % / 10 m (`FP_LAND_SNAP`), viehe jää maahan poimittavaksi.
- **Virveli:** viehe vajoaa `TK_SINK` 0,286 m/s (v3.81, ennen 0,22; jigi 2×), nousee kelatessa `TK_RISE` 0,3 m/s (v3.81, ennen 0,5); pohjassa 0,5 s armonaika, sitten 20 % / s kiinni (`FP_BOT_*`); tärppi pinnalla ×0,95, pohjassa ×0,7.
  Kelataan kärkeen asti (rannalta ilman kautta). **Vasemmassa kädessä** (`virvHeld`, toinen käsi vapautetaan), oikea käsi IK:lla kammen nupissa, kampi pyörii kelatessa
  (`virvPose`, `tkDressRod` crank). Lataus nostaa kädet ja vavan taakse, heitto heilauttaa eteen.
- **Onki:** kohon syvyys 0–2 m Kalastajan pöydällä (`rig.fd`, oletus 0,8; `TK_FD`) – myös matala vesi käy (nimetyssä vedessä). Syötti pohjassa → nostossa 6 % koukku tarttuu
  (`TK_ONKI_SNAG`: koukku + mato menetetään, siima lyhenee). Kalastusasento: käsi edessä, vapa 23–26° ylös (`rodCastPose`, `P.rodHoldK`).
- **Syvyys ja lajit:** `FISH_Z` (pohjakala 'b' ×1,8 pohjassa / ×0,35 irti; muut [a,b] m: ×1,4 sisällä, −1,2/m), vaikuttaa lajiin (`fishPick`) ja tärppiväliin (`fishDepthFit`).
  Ruutana välivedessä 0,2–1,2 m (realistisuus). Tarkistettu jakauma: järvi/meri/suo monipuolinen kaikilla syvyyksillä.
- **Kala siimassa:** näkyy jo vedossa (`fpPullStart`, häivytys 0,6 s), kyljellään pää pelaajaan, sivuttaisheilunta painon ja koon mukaan (`fpStr`). Onki vetää itse;
  virvelillä pidä vasenta (4 s löysänä → irtoaa). Iso kala: vanha väsytys, kalan paikka edistyksen mukaan. Kärjessä roikkuu kunnes klikkaat.
- **Pudotus:** pois käveleminen (3 m), esineen vaihto, kuolema tai uinti → kala putoaa, pomppii, vierii rinteessä (`fpFlop`); vedessä 0,5 s → kääntyy ja ui pois, "Kala pääsi karkuun".
  Maassa E poimii; 20 s jälkeen rauhoittunut kala muuttuu tavalliseksi pudonneeksi esineeksi.
- **Syvä koukku:** 3–10 % kalan arvon mukaan → minipeli (`HG`: punainen alue liikkuu, viiva hiirellä, mittari täyttyy alueella; tyhjä = uusi yritys nopeammalla alueella).
- **Saalislappu:** ilmoitus vasta irrotuksessa: vasemmalta liukuva lappu (`lappu`, 6 s, enintään 3, piirroskuva + värilliset tekstit). Myös "Kireitä siimoja!" siiman vaihdossa.
  Ennätyskalasta musiikki `music/raw/tapahtumat/ennatyskala` (paikkamerkki, `MUS_FB.rec`, boot.js 'rec' = kerran).
- **Kalat repussa:** yksilöt `fl:[{kg,cm,t}]` (n = fl.length). 70 % "tavallisia" (0,1 kg / 2 cm), 30 % tarkkoja (`fishRoll`; kirjan arvojakauma samasta). Sama paino + pituus pinoutuu
  itsestään (20), käsin raahaamalla eriarvoiset saman lajin kalat pinoon (järjestys säilyy, päällimmäinen käytetään). Siirto/jako/pudotus siirtää yksilöt (`flTake`) → ei monistusta.
  Tooltip: paino, pituus, luokka, tuoreus, kevyin/raskain/keskiarvo + 5 päällimmäistä. **Pilaantuu 4 päivässä** → Pilaantunut kala (sairastuttaa aina).
- **Vapautus:** vaihteleva repliikki koon mukaan, +1 XP, seuraava tärppi samassa vedessä 10 % nopeammin.
- **Naulakot:** Kalanaulakko 1 + uusi **Palkintotaulu** 3 kalaa (taso 6). E kala kädessä ripustaa (vaihto palauttaa vanhan reppuun, purku/rikkoutuminen pudottaa kalat),
  oikean muotoinen malli, kultainen laatta; katsottaessa tiedot (kalastaja, päivä, kello, laji, paino, pituus, luokka). Nimi kysytään ensimmäisellä ripustuksella (näppäimistö,
  toimii lukituksessa), vaihto Asetukset › Ohjaus › Kalastus. Tallennus `d.fs` (vanha `f/kg` muunnetaan).
- **Kalakirja:** lajin syvyys, palkintolaatta parhaasta kalasta, sivu "Mikä vaikuttaa saaliiseen" (kaikki tekijät), huhut: vedelle tullessa 20 % (enintään 0,5 päivän välein)
  "Kuulin huhun…" → laji näkyy kirjassa ilman kuvaa (`fbHint`).
- **Kalastuspakki:** vieheet ja koukut roikkuvat kyljissä (enintään 8; maassa, pöydällä ja kädessä, `pakkiSig` päivittää).
- **Äänet:** 11 uutta paikkamerkkiä `sounds2/kalastus/raw/` (AANILISTA.md) + musiikki `ennatyskala` (process_sounds.py X_PARTS › tapahtumat).
- Tarkistus: uusi v3.27-rivi (heitto, maa, viehe, syvyys, kala, minipeli, lappu, pinot ilman monistusta, pilaantuminen, naulakot, kirja, pakki, virveli, korjaukset);
  v3.06/v3.14/v3.16-rivit päivitetty uuteen fysiikkaan.

### v3.26 (lammet, DEV-paljastus, DEV-haku – käyttäjä 19.11., PR #50 yhdistetty → uusi PR)
- **Kaikki lammet nimetään** (fish.js, vesivaiheen loppuun): ennen alle 5 ruudun (80 m²) ja matalat (pohja yli −0,45 m) lammet jäivät ilman nimeä ja kalastusvettä → DEV:n
  kartan paljastus ei näyttänyt niitä. Uusi vaihe vanhojen jälkeen omalla satunnaisjonolla (`seedMix(77125+…)`) ja tunnuksilla `p0, p1 …` → vanhojen vesien nimet ja tunnukset
  (`w*`, `s*`) eivät muutu (CLAUDE.md-sääntö). Raja `WB_POND_D` −0,04 m ruudun keskellä, `WB_POND_MIN` 1 ruutu; matala ranta nimetyn veden vieressä liitetään siihen.
  Kartat: 0 → +2 lampea, 1–3 → 0, 4 → 5, 5 → 6. DEV-paljastus (`devRevealMap`) merkitsee kaikki vedet (myös uudet lammet) löydetyiksi → nimet kartalla.
- **DEV-esinehaku** (Å) käyttää samaa parannettua hakua kuin reppu ja rakennus (nimi, `SRCH_RULES`-yleissanat, kategoria; nimiosumat ensin) ja kategoriapainikkeet
  (`DEV_ICATS`, `itemCat`: myös reseptittömät – raa'at kalat Kalastus, juomat, ainesosat Materiaalit). Hakusanoihin kategoria myös reseptittömille esineille ja kalastusvarusteille.

### v3.25 (syötevirhe, intron usva, optimointi, käsi, äänet – käyttäjä 19.11., PR #49 yhdistetty → uusi PR)
- **Virhe "openPanel is not defined" (KORJAUKSET 96):** näppäily (välilyönti, WASD …) skriptien latautuessa – input.js:n ja fishbook.js:n kuuntelijat viittasivat myöhemmin
  ladattaviin muuttujiin. `inReady()` (input.js): mitään syötettä ei käsitellä ennen kuin main.js + ui.js ovat ladattu; myöhemmissä latausruuduissa `ldBusy` kuten ennen.
- **Intron usva:** pallot eivät enää pysähdy keskelle – nopeus `MIST_VD` 1,1–2 m/s + vaimeneva lisä (τ `MIST_TAU` 1,7 s, saapuminen `MIST_APP` 32–55 m, ennen 70–140 m 4,4 s:ssa),
  kohdallaan juuri kun kamera ohittaa kerroksen (`tc`) → ohituksessakin lähellä ruudun keskiosaa; 20 % pidempi liikkeen suunnassa (`MIST_LONG`).
- **Optimointi (ei näkyvää muutosta):**
  - Ruoho, korkea ruoho ja rikkaruohot jaetaan 8 suuntasektoriin + lähialue 12 m (`grassSplit`, `GRASS_SECT`, jaettu geometria `GPOOL` omalla rajauspallolla) → kameran takana
    olevia ei piirretä (ennen `frustumCulled=false`, kaikki joka suuntaan).
  - **Ultra:** kaukaiset (yli puolet säteestä, `GRASS_LOD_K`) kevyemmällä samannäköisellä mallilla (`GRASS_GEO_LOW` 2 leveämpää kortta, `TALL_GEO_LOW` 5, `WEED_GEOS_LOW`
    puolet lehdistä/terälehdistä); määrä −30 % (`GRASS_ULTRA_C` 1,195 väli, `GRASS_ULTRA_D` 0,7). Mitattu: ruoho 4 117 → 2 885, korkea 1 296 → 603, rikat 1 512 → 751.
  - **Ruohon uudelleenrakennus ruuduille** (`grassGen`-generaattori, `GRASS_BUDGET` 3 ms/ruutu, `GB.gen`): ennen 13–24 ms nykäys 6 m välein Ultralla, nyt suurin askel ~6 ms;
    vanha ruoho näkyy kunnes uusi on valmis. Reunahäivytys siirretty 8 m sisään (`uGF` = R − 16 … R − 8).
  - **Esilataus** `ldWarmSprites`: intron usvan ja sammuneen tulen savun sprite-varjostimet ja tekstuurit käännetään latausruudussa (ennen kesken intron/pelin → nykäys).
  - **Virtuaaliosoitin:** paneelin takana 3D enintään 30 kuvaa/s ja osoitinta liikutettaessa 15 kuvaa/s (`UI3D_GAP`, `UI3D_GAP_MOVE`; ennen joka toinen ruutu) → osoitin sulava raskaillakin asetuksilla.
- **Käsi ei nyi esinettä vasten** (`AWC`, `armWCRestore`): irrotus erillisenä kerroksena (nousee 24/s, laskee 3,5/s), poistetaan ennen pehmennystä → ei jää käden tilaan.
- **Äänet:** pelaajan ihmismäiset äänet −20 % (`PL_HUMAN_K`: keho = hengästys, sydän, hytinä, haukkoo henkeä, vatsa, pahoinvointi …; F-ihmettely); kipu ennallaan.
  Hengästys loppuu 0,35 s:ssa (`HENG_QUICK`) veden alla ja kuollessa eikä ala niiden aikana; kuollessa myös sydän.
- **Vesistön nimi ja pikapaikan nimi eivät toistu** valikosta palatessa (CSS-animaatio käynnistyi uudelleen, kun HUD tuli näkyviin – `onanimationend` poistaa luokan, KORJAUKSET 96).

### v3.24 (leiri, savupatsas, vasara, vesistöt, vinkit – käyttäjä 19.11.)
- **Hylätty leiri (KORJAUKSET 95):** istuin oli rakennusosa *palkki* 0,2 m maan yllä → leijuva tukki. Nyt staattinen **penkki jaloilla** (A-jalat maahan asti), vanhojen tallennusten
  palkki poistetaan (`campSync`, tarkka paikka + suunta + korkeus). Uusi asettelu `campDress` leirin omassa suunnassa (`campFrame`): **halkopino aina teltan kylkeä vasten** (tukit teltan
  suuntaisesti, puoli arvotaan), penkki nuotion kehälle, säkki, kuivausteline, ämpäri ja oksat/luut **satunnaisiin paikkoihin ja suuntiin**. `campFree` estää päällekkäisyydet
  (teltta kiiloineen, oviaukko, nuotio, toiset esineet, kasvillisuus/kivet `nodesNear`), `campGround` = alin maastokohta jalanjäljen alla → mikään ei leiju rinteessä.
- **Savupatsas sammuessa** (`fireOutSmoke`/`smokeColTick` effects.js, `SMOKE_COL`): nuotio, grilli ja patanuotio – kun liekit sammuvat (polttoaine, sade, tallaus; `p._lit`-siirtymä
  ai.js), savua 10–20 s alussa voimakkaimmin, hiukkaset elävät 24–34 s ja nousevat ~25 m (aarnipuiden latvat, käyttäjä), laajenevat ja haalistuvat; tuuli vie sivulle (enemmän
  ylempänä), sivulle ajautunut häipyy nopeammin (`side` 0,07 / m). Määrä `PF`:n mukaan, sumu (fog) → näkyy yhtä kauas kuin muut kohteet.
- **Vasara vyöllä** (`HAM_BELT`): 20 % pienempi, selän pinnassa ilman rakoa (pinta mitattu säteellä: x 0,17 → z −0,086), kääntynyt selän kaarevuuden mukaan (ry −0,35).
- **Repun kangas** pehmeämpi/epätarkempi kudos; **vetoketju** kokonaan 18 px reunuksen sisällä (ei Tilat-ruutujen päällä), värit taustan sävyissä.
- **Opastusvinkki** `jahti`: kun eläin (hostile, makeAnimal) jahtaa 25 m sisällä → "Kyykyssä (C) olet huomaamattomampi".
- **Vesistöjen nimet** (`wbArrive`, fish.js): ensimmäinen kerta isolla "Vesistö löydetty" + nimi alla, myöhemmin rannalle tultaessa vain nimi pienemmällä; sama nimi ei koskaan
  kahdesti peräkkäin (`F.wbLast`) ja aikaisintaan 5 vuorokauden päästä (`WB_AGAIN_D`, `F.wbSeen`). **Aluebannerit ja vesistöt samassa jonossa** (`zoneQ`, `showWbBanner`) → eivät tule
  päällekkäin; sama vesistö ei jonoon kahdesti.
- **AFK-tarkastelu** (F-animaatio, joka alkaa itsestään AFK:na tai uudella esineellä) loppuu pehmeästi, kun pelaaja liikkuu (`inspMoving`), eikä ala liikkeessä; F:llä itse aloitettu jatkuu.
- **Tähtäyspiste** häipyy kuolinkameran alkaessa (0,9 s) ja palaa heti herätessä (`crossDeathSync`).
- **Ruohon reuna häipyy sisään** (käyttäjä): ruoho rakennetaan uudelleen 6 m välein, jolloin uloin rengas ilmestyi kerralla. Nyt varjostin (`grassCompile`,
  `GRASS_U.uGF` = R − 14,5 … R − 6,5 m pelaajasta, `GRASS_FADE_W` 8) haalistaa ja madaltaa ruohon/korkean ruohon/rikkaruohot reunalla → kasvavat näkyviin pehmeästi lähestyessä.

### v3.23 (kalakirjan sivut, rakennuksen tietoikkuna – käyttäjä 19.11.)
- **Kalakirjan sivun käännössä** soi kirjan avausääni (valikot/kartta) −30 % (`FB_TURN_V` 0,7; oma `sivun_kaanto`-ääni ohittaa sen, kun käyttäjä tuo sen).
- **Kirja ei enää veny eikä tärähdä käännössä (KORJAUKSET 94):** kääntyvä lehti oli leveämpi kuin puoli kirjaa (`width:50%` + täyte, content-box) → paneeliin tuli hetkeksi
  vierityspalkki; lisäksi kirjan korkeus vaihteli sivun sisällön mukaan. Nyt `.fbBook` kiinteä korkeus `min(70vh,640px)`, `.fbLeaf`/`.fbPg` border-box + overflow hidden,
  `#fishP.fbPanel` overflow hidden. Mitattu: paneeli pysyy 1140×714 koko käännön ajan.
- **Rakennusvalikon tietoikkuna** aukeaa 40 % nopeammin (`BINFO_DELAY` 1 → 0,6 s). Kun hiiri ei ole minkään kortin eikä ikkunan päällä, ikkuna pysyy 10 s (`BINFO_HIDE`, ennen 0,35 s)
  ja häipyy pehmeästi (`BINFO_FADE` 0,6 s, luokka `biFade`). Korttien välissä liikkuva hiiri ei enää nollaa ajastinta.
- **Rakennusikkuna 15 % pidempi** (käyttäjän valinta): `#build` min-height `min(560px, 100vh − 40px)` (tavallinen 487 px). Tietoikkuna on saman korkuinen → ei vierity yhdelläkään
  74 osasta (Miten toimii? kiinni); välilehden vaihto ei enää muuta ikkunan korkeutta (paitsi Seinät ja lattiat, Kivirakennus, joissa kortteja on paljon).

### v3.22 (kirveen paluu, ajoitus kaikilla esiasetuksilla, reppu kangasta – käyttäjä 19.11.)
- **Kirveen/hakun paluu sivulle (KORJAUKSET 93):** yksittäisen lyönnin jälkeen (ja kun hakkuu katkeaa kestävyyden loppuessa nappi pohjassa) IK-paino laski samaan aikaan
  kun käsivarren Euler-asento palasi lepoon omalla 0,6 s pehmennyksellään → kirves pyörähti ja liukui (pahin matalilla esiasetuksilla/FPS:llä). Nyt paluu kokonaan IK:lla:
  `chopRetOn` asettaa oikean käden Euler-asennon heti lepoon (IK peittää), `chopRestLive` laskee lepoasennon joka ruutu, käsi liukuu ja kirveen kierto (rigin koordinaateissa,
  slerp) kääntyy lepoon `CHOP_RET` 0,42 s smootherstepillä, perillä paino häivytetään `CHOP_FADE` 7/s. Mitattu kirveen kulmanopeus paluussa ≤ 3–4,6 rad/s (ennen 11–71)
  sekä 60 että 15 FPS:llä. Jatkuvassa hakkuussa sivun vaihto smootherstepillä pienessä kaaressa `CHOP_ARC` 0,07 m.
- **Esiasetus ei muuta ajoitusta:** `kExp(r,dt)` (core.js) = `1-(1-r/60)^(dt·60)` korvaa `Math.min(1,dt*r)`:n (sama 60 FPS:llä, oikea muilla) player.js:ssä ja
  ai/camera/dungeons/effects/environment/inspect/resin/state.js:ssä (62 kohtaa). Pääsilmukka: ruutu saa olla 0,1 s (`WSTEP_MAX`) ja ajetaan ≤ 0,05 s:n osa-askelina →
  alle 20 FPS:llä peliaika ei enää hidastu. Pohjassa pidetyn iskun ylijäämä siirtyy seuraavaan (`P._atkOv`) → iskutahti sama joka FPS:llä.
- **Reppu tavallisesti avattuna** (P/Tab, ei työpisteeltä): kangastausta (palttinakudos, tikkisauma `outline dashed`) ja vetoketju vasemmassa alanurkassa (`#inv[data-st=""]::after`, SVG).
  Työpenkiltä ja ahjolta avattuna omat taustat kuten ennen.
- **Hautakiven risti:** irrallinen vino alaviiva (tarkoitettu riimumaiseksi lisäviivaksi) pois; risti kiinni kiven pinnassa kiven kallistuksen mukana.
- **Tyhjän käden F-tarkastelu:** ääni (wow/mmm) 30 % (`INSP_SND_PH`, esineillä edelleen 10 %) ja takuu: viimeistään joka 4. tyhjän käden tarkastelu (`INSP_SND_PITY`).

### v3.21 (valikon nappien ohjerivit – käyttäjä 19.11.)
- Itsestäänselvät ohjerivit päävalikon napeissa (Uusi maailma "Aloita rannalta … pidä pohjassa = heti", Näppäimet, Asetukset, Tallenna nyt, Tila, Maailmat-napin
  "– pelaa, nimeä tai aloita uusi") näkyvät vain, kunnes nappia on käytetty kerran (`BH_KEY` localStorage, `bhMark`/`bhApply`, CSS `.bhUsed .bh`). Tietorivit (maailman nimi,
  päivä, taso, maailmojen määrä) näkyvät aina. Asetukset › Ohjaus › *Näytä valikon nappien ohjeet aina* (`SET.alwaysBtnHints`, oletus pois, body `showBH`).

### v3.20 (intro, ohitus, napit, vinkit – käyttäjä 19.11.)
- **Enter vahvistaa aina varmistusikkunan** (ensisijainen nappi, muuten ensimmäinen; ei näppäimen sidonnassa eikä 150 ms sisällä avautumisesta).
- **Aloita seikkailu korjattu (KORJAUKSET 92):** pito-napiksi muuttunut Uusi maailma ei käynnistynyt `.click()`:llä. Nyt napsautus aloittaa ensimmäisen maailman suoraan
  (`NEWW.go`); olemassa olevan maailman kanssa nappi on "Jatka seikkailua" ja avaa viimeisimmän.
- **Intron usva koko ajan:** usvapallot syntyvät heti intron alussa syöksyn reitille (yläkameran paikka t = 4 s ennustetaan), tulevat hiljaa sivulta 4,4 s:ssa hidastuen
  ja lipuvat sitten ohi; häivytys sisään 1,6 s; häipyvät vasta kun kamera on lähes alhaalla (k > 0,82). Pilvimatto (matalat esiasetukset) häipyy vasta 14–65 m korkeudella.
- **Intron ohitus:** näppäimet eivät ohita introa eivätkä liikuta hahmoa; ensimmäistä introa (ei `hiidenmaa_introSeen` eikä muita maailmoja) ei voi ohittaa ollenkaan,
  myöhemmin vain hiiren napsautuksella (0,6 s alusta). Ohjeteksti "Ohita: napsauta hiirellä" (ensimmäisessä piilossa).
- **Ei liikettä latausruudussa:** `ldBusy` (`window.__ldBusy`, asetetaan `__ldShow`:ssa, nollataan häivytyksessä, turvaraja 60 s) estää näppäimet ja napsautukset latausruudun ajan, `keysClear` nollaa painallukset intron alussa ja lopussa sekä tallennuksen latauksen jälkeen.
- **Äänet:** latausruudun ääni vielä −20 % (0,8 → 0,64), riimuvilinä (riimusiirtymä) −40 %.
- **Vinkit:** työkaluvinkit (vasara, jousi, lapio/kuokka, kirves) tulevat heti kun työkalu on repussa ja valikot suljetaan (ennen vasta käteen otettuna), lisäohje "Ota se käteen
  pikapaikan numerolla". Lyhyet vinkit lähtevät nopeammin (1,2 s + 0,27 s/sana, vähintään 2,6 s).
- **Tasonimike** näkyy vain kun reppu on auki, tasomittarin yläpuolella; muuten HUDin tasolaatikko kuten ennen.
- **Testi:** intro 6 kertaa (Low, Medium, High+ × 2): kameran kiihtyvyys, usvan peittävyyden muutosnopeus, pilvien poistuminen, ei virheitä (`t314/intro.mjs`).

### v3.19 (valikon kuvien äänet karsittu, napit ja ruskeat valikot – käyttäjä 19.11.)
- **Käyttäjä muutti linjaa: 2D-taustakuviin vain neljä ääntä, lyhyitä, hiljaisia ja harvoin.** Ukkosen salamat myrskykuviin (Myrsky: välähdyksen perään 0,3–1,6 s,
  Myrskytuuli: 9–18 s välein; 2,5–4,5 s pätkä, taso 0,2–0,26, häivytys sisään 0,3 / ulos 0,8 s), ahjon alasin, nuotion tuli ja heinäsirkat (Öinen leiri). v3.18:n muut kuvat
  (aallot, linnut, tuuli, sudet, luolat …) ja Myrskyn vanha myrskyääni poistettu (`MBG_AMB` vain Myrsky + Myrskytuuli, `MBG_SND` leiri + ahjo).
- **Pehmeät häivytykset:** äänet häipyvät jo 1,4 s ennen mustaa kuvan vaihtoa (`MBG_OUT_T`, `MBG.outF`), eikä mitään käynnistetä sen jälkeen; nuotio häivyttyy sisään 1,4 s
  (`MBG_FADE_IN`) ja ulos 1,2 s.
- **Valikon napit:** jokaisella napilla omat puunsyykohdat (`--gx`/`--gx2` nth-child), syyt himmeämmiksi (vaaleat 0,16 → 0,085, tummat 0,22 → 0,14).
- **Ruskeat valikot ja napit tummemmiksi:** kaikkiin puupaneeleihin (reppu, rakennus, arkku, edistyminen, loki, näppäimet, asetuskortit, varmistukset, pata) ja `.btn`-nappeihin
  sekä valikon nappeihin lähes huomaamaton pyöreä liukuväri oikeaan alanurkkaan (radial-gradient, 0,05–0,24 mustaa).

### v3.18 (pelattu aika, valikon taustakuvien äänet, napit – käyttäjä 19.11.)
- **Pelattu aika yhteensä** (main.js `PT`/`ptTick`/`ptHTML`, localStorage `hiidenmaa_playtotal`): Asetukset › Profiilit alimpana, tunnit yhdellä desimaalilla. Laskee oikeaa aikaa,
  kun peli on käynnissä (play, ui, intro, kuolin-/voittoruutu), ei tauolla (myöskään Käynnissä-tilassa), päävalikossa eikä piilotetulla välilehdellä. Alkaa ensimmäisestä pelistä;
  ensimmäisellä kerralla mukaan lasketaan tallennettujen maailmojen peliaika (`PT.seed`, kerrotaan sivulla). Tallennus 10 s välein (v3.80: 60 s `PT_SAVE_T` + tauko, poistu, automaattitallennus, `pagehide`) + sulkiessa / välilehden piiloutuessa.
- **Valikon 2D-taustakuvien äänet** (`MBG_AMB` menubg.js, audio.js `mbgLoopK`/`mbgVoiceK`/`mbgList`): 19 kuvaa saa silmukat ja satunnaiset äänet olemassa olevista äänistä
  (ei uusia ääniä). Myrsky ja Myrskytuuli: myrsky + ukkonen (+ tuuli), Myrsky-kuvan salaman välähdys (`MBG.flash`) → salaman isku 0,3–1,6 s myöhemmin, Myrskytuulessa iskut 10–22 s.
  Järvet ja rannat: rauhalliset aallot + linnut; tunturi: tuuli + kaukainen susi; aarnimetsä: puiden humina; kalmakuvat: tunnelma + kalmo kaikuen; luolat: ulottuvuuksien tunnelmat ja
  satunnaisäänet; susilauma: ulvonta; karhu: karjaisut; hirvi: hirvi + linnut; Lumisade: lumi + tuuli; Ahjo: + sirkat. Kaikki × Taustaäänet ja hiljaa, alkavat 0,3–1,5 s kuvan vaihdosta.
- **Valikon napit:** tasaiset vaaleat viivat → epätasaiset puunsyyt (SVG feTurbulence, vaaleat + tummat syyt, näkyvät katkonaisesti). Aloita seikkailu -napin animaatiot hitaammiksi:
  hengitys 3,2 → 5,5 s, kehän pyörintä 4 → 9 s, sinetti 2,4 → 4,2 s, katkoviivakehä 9 → 18 s, välke 0,7 → 1,4 s.
- **Kieli:** "takoa kuparista ase" → "tao kuparista ase" (käskymuoto; samoin tavoitteet "Sulata ja tao", "tao keittopata").
- **Vastaus käyttäjälle (3D-valikkotausta):** päävalikon 3D-tausta (asetus, oletus 2D-kuvat) kuvaa saman saaren maaston kuin valittu kartta + seed, mutta ei pelaajan rakennuksia,
  tavaroita eikä eläimiä; seurattava eläin on vain valikkoa varten luotu. Peli ei ole käynnissä (ei `update()`, ei aikaa, nälkää, vihollisia eikä tallennusta).

### v3.17 (valikon Öinen leiri – käyttäjä 19.11.)
- **Nuotio ei kuulunut:** 136 s nuotioääni soi, mutta tasolla 0,35 × taustaäänet (≈ 0,2) se jäi valikkomusiikin alle → `MBG_LEIRI_V` 0,8. Palatessa leiriin ääni alkoi vasta ~2 s viiveellä
  (`MBG.lrT` ei nollautunut) ja joka kerta luotiin uusi `<audio>` (lataus + MediaElementSource).
- **Nyt:** pysyvä suoratoisto `MBG_KEEP` (audio.js `mbgLongKeep`/`mbgLongPause`), joka ladataan valmiiksi hiljaisena heti valikossa (`mbgLongWarm`) → kuvan vaihtuessa nuotio alkaa
  välittömästi 0,8 s häivytyksellä (`MBG_FADE_IN`), poistuessa häivytys 0,8 s ja tauko. Sirkkojen pätkät ja valikon kertaäänet ladataan valmiiksi.
- **Sirkat useammin:** 1–3,5 s välein (ennen 2–7), 3–8 siritystä, taso 0,2 (ennen 0,1), 35 %:ssa toinen sirkka perään.
- **Äänet heti kuvan vaihduttua:** ensimmäinen siritys / myrskyn pätkä 0,3–1,5 s (`MBG_FIRST`; ennen 1–5 s). Jos ääni ei ollut vielä ladattu, uusi yritys 0,3 s päästä
  (`MBG_RETRY`; ennen ajastin nollautui ja hiljaisuutta tuli 5–14 s). Tarkistus: v3.17-rivi.

### v3.16 (TASOT 999, NIMIKKEET, DEV-VALIKOT, PIKAKALASTUS – käyttäjä 19.11.)
- **Tasot 999** (`LVL_MAX`): tasoon 30 asti XP-tarve ennallaan, sen jälkeen `needXp(n)` = 1 270 + 45·(n−29) + ½·(n−29)² (taso 31 vaatii 1 361, taso 100 ≈ 6 990,
  taso 500 ≈ 133 000). Palkinnot vain tasoon 30 (`LVL_REW_MAX`, `lvlRew` → {} sen jälkeen) → kantokyvyn 200-katto ja terveys/kestävyys ennallaan. `lvlInfo` välimuistissa (`LVL_M`).
- **20 nimikettä** (`LVL_TITLES`, `lvlTitle`): 1 Haaksirikkoutunut, 2 Rantaan ajautunut, 4 Tulentekijä, 6 Erämaan oppilas, 8 Metsänkävijä, 10 Eränkävijä, 12 Erämies,
  15 Seikkailija, 20 Saaren tuntija, 25 Kokenut seikkailija, 30 Kokeneempi seikkailija, 50 Hiidenmaan kulkija, 75 Vanha konkari, 100 Saaren vartija, 150 Tarujen etsijä,
  250 Kansantarujen sankari, 400 Hiiden kesyttäjä, 600 Muinainen mestari, 800 Elävä taru, 999 Hiidenmaan legenda. Näkyy HUDin tasolaatikossa ja edistymisessä (J, oma lista);
  uusi nimike ilmoitetaan tason noustessa. Edistymisen tasolista: tasot 2–30 palkintoineen + "Tasot 31–999: ei palkintoja".
- **DEV-valikko (Ä) sivuiksi** (`DEV_TABS`, `devTabsHTML`/`devTabsBind`): Yleiset, Aika ja sää, Pelaaja ja kartta, Kalastus, Animaatiot. Kalastus-sivu: Pikakalastus-täppä,
  Paljasta kalakirja, Uudet toivekalat, Anna kaikki kalastusvarusteet. **Å:n pikavalinnat ryhmiksi** (`DEV_PICK_CATS`: Taistelu, Avaimet ja harvinaiset, Juomat ja materiaalit, Kalastus).
- **Pikakalastus:** Ä › Kalastus › *Pikakalastus käytössä* (`DEVF.fishFastOK`) → näppäin **U** kytkee pikakalastuksen (`DEVF.fishFast`) päälle/pois. Ilman täppää U ei tee mitään
  (eikä toimi, jos U on sidottu johonkin toimintoon). Päällä: tärppi ~3 s, virvelin isku ×30, kenttävaihto ×10; fysiikka ja väsytys ennallaan.

### v3.15 (KALAKIRJA – käyttäjä 19.11., uusi tiedosto `js/fishbook.js`)
- **Kirjamainen ulkoasu** (#fishP `fbPanel`): nahkakansi, kaksi pergamenttisivua aukeamana, 1 kala / sivu, sivunumerot alakulmissa, kääntyvä lehti (CSS rotateY 0,38 s, `fbTurn`,
  paikkamerkki `kalastus/sivun_kaanto`), nuolinäppäimet / A–D kääntävät, sisällysluettelo hyppää sivulle (`fbGo`). 26 sivua: sisällys, arvoluokat, toivekalat, 18 lajia, vedet,
  tavoitteet, tietoa: vedet (lajien osuudet vesityypeittäin), ajat ja sää (●-taulukko), viehteet ja varusteet. Saamattomat lajit siluettina + vihje (vesi, iso kala).
- **Piirretty kuvitus** `fishArtDraw` (canvas): runkoprofiili lajin mittasuhteista, liukuväri selkä → vatsa, kuviot (raidat, täplät, pisteet, rastit, laikut, kylkiviiva), suomut,
  evät ruotoineen (piikkievä, rasvaevä lohikaloilla, haarukkapyrstö), kiduskansi, silmä heijastuksella, suu, viiksisäie; suonsilmä hohtaa. Samalla piirroksella **repun kuvakkeet** (fishIcon).
- **Arvo** (`fishValue`): lajikohtainen jakauma 3 000 näytettä (`fbDist`, sama painokaava kuin fishHook) → painopisteet + kokopisteet (pituus `fbLen` = maksimipituus × ∛(kg/max) × 0,93–1,07,
  `FISH_LEN`), yhteispisteet 0,6 × paino + 0,4 × koko → persentiili → **8 luokkaa** `FB_CLS`: Roskakala < 15 %, Tavallinen, Hyvä ≥ 50, Harvinainen ≥ 75, Ennätysluokka ≥ 90,
  Legendaarinen ≥ 97, Ikijärkäle ≥ 99,5, Maailmanennätysvonkale ≥ 99,9 % (värit, hover "parempi kuin X % lajinsa kaloista"). Lajin arvokkain yksilö `F.best`, luokkatilasto `F.cls`.
- **Saalisviesti** (`fbCatch`): "Sait: Hauki 6,1 kg, 99 cm (Harvinainen) – uusi ennätys! – katso kalakirjan sivu 5".
- **Toivekalat** (`fbWish`, `F.wish`): 3 toivetta (helppo: yleinen laji; keskivaikea: Hyvä+; vaikea: harvinaisempi laji, Harvinainen+), lukittu 7 päivää, vain maailmassa olevista
  vesityypeistä. XP = 12 + 30 × harvinaisuus (1 − b/6) + 0/10/25 → 12–67.
- **Saavutukset:** Toive täyttyi (1), Toiveiden kalastaja (5), Toiveiden täyttäjä (15), Vaikea toive, Kirja täynnä (18 lajia), Ennätyskala (Legendaarinen+). Ei kantokykybonusta
  (kantokyvyn 200-katto säilyy), saavutuksen 50 XP normaalisti; teksti "kunniamaininta".
- **Kirja kädessä:** `kalakirja` on vasemman käden esine (cat offhand, ei enää "Käytä"): vasen klikkaus avaa, kun oikea käsi on tyhjä (`fbPrimary`), pikanäppäin **K** (`book`) aina.
  Pelkkä kirja → oikeaan käteen (`bookR`, F-tarkastelu toimii). Lukiessa molemmat kädet pitelevät avointa kirjaa (`bookPose`). Malli `fbBookMesh`: tummanruskeat nahkakannet,
  kultainen kalakoriste ja reunanauhat. Avausääni = kartan ääni, sulkiessa sama 1,35× nopeampi ja hiljaisempi (0,55).
- **DEV:** Ä › Kalastus › Paljasta kalakirja (`DEVF.fishReveal`).
- Tarkistus: v3.15-rivi. Testi: 4 000 haukea → Roskakala 13 %, Tavallinen 35 %, Hyvä 25 %, Harvinainen 15 %, Ennätys 7 %, Legendaarinen 3 %, Ikijärkäle 0,9 %, vonkale 0,2 %.

### v3.14 (KALASTUSVARUSTEET – käyttäjä 19.11., uusi tiedosto `js/tackle.js`)
- **Vapa kootaan osista** Kalastajan pöydällä (`kalapoyta`, Viljely ja kalastus, taso 3, puu 6 + naru 2; perkuulauta, puukko, koukkuteline, siimakelat, pakkipaikka). Osat ovat
  esineitä (`ITEMS[id].tk`), vavan tila `s.rig` = {line, lw, hook, reel, float, lure, bait}; puuttuva = `TK_RIG0` (pellava + pieni koukku + puukoho) → vanhat vavat toimivat.
  Arvot `rigStats(s)` → `FS.rod` (fish.js `rodDef`). Runko: onki / kuparivapa / hiidenvapa = isot kalat +0/+10/+20 % keskipaino (kg × (1 + big), enintään lajin max),
  isot lajit ×1/1,1/1,2, tärppiväli ×1/0,95/0,9, siima ×1/1,1/1,2.
- **Siimat** (`TK_LINE`): pellava / jänne / punottu / hiidensiima = kestävyys ×1 / 1,25 / 1,55 / 1,9, kesto 12 / 25 / 45 / 80 kalaa, näkyvyys (tärppi harvemmin) ×1 / 1,06 / 1,12 / 1,18.
  Kuluminen (`tkWear`): heitto 0,25, kala 1 (iso 1,5), roska 0,5 yksikköä; loppuun kulunut siima katkeaa. Iskussa satunnainen katkeaminen 0,6 % × (1,6 − kunto) (`tkSnapCheck`).
  Väsytyksessä katkeava siima lyhenee 30 % ja vie vieheen (`tkLineBreak`).
- **Koukut** (`TK_HOOK`): pieni (isot ×0,85, pikkukalat ×1,2, isku 65 %), iso (isot ×1,3, pikkukalat ×0,7, 75 %), väkä (isot ×1,05, 88 %, syötti pysyy ×0,45, kala ei irtoa 120 s jälkeen).
- **Kelat** (`TK_REEL`): kupari (heitto 22 m, kelaus 1,4 m/s, väsytys +15 %), hiisi (30 m, 1,8 m/s, +30 %, jännitys −15 %). Kela tekee vavasta **virvelin** (nimi `rodName`).
  Virveli ilman viehettä = koho + mato, heitto 3–(0,8 × kelan matka) m.
- **Kohot** (`TK_FLOAT`): puu, korkki (ikkuna +0,15 s, syötti ×0,8), hehku (ikkuna +0,05 s, yöllä +0,35 s, hohtaa).
- **Viehteet** (`TK_LURE`, 9): kuparilusikka, rautapilkki, puuvaappu, hiidenhohtoviehe, Pohjolan lusikka (käyttäjän "kuusamolainen", yleisnimi), välkelippa, verilusikka, pintavaappu,
  nahkajigi. Kullakin vesi/aika/sää/valo-kertoimet (`lureCond`, valo `tkBright`), parhaat kalat ×2,2, pikkukalat ×0,3 (`tkSpK`). Eivät kulu.
- **Virvelin fysiikka** (`tkSpinTick`, FS.st `spin`): heitto 6–22/30 m, vasen pohjassa kelaa (viehe lähestyy), tärppi kelatessa: hazard = aktiivisuus × lajisopivuus × `lureCond`
  / (70 s × k), isku tarttuu koukun todennäköisyydellä, muuten "kävi vieheessä". Matalassa (< 0,9 m) viehe tarttuu pohjaan 0,05 %/s (jigi 2×, pintavaappu ei) → viehe + siima menetetään.
- **Yhdistelmät** (`TK_COMBOS`, 8): Perinneonki, Yön vartija, Suonkulkija, Haukimiehen virveli, Merikarhu, Kuparikuningas, Lohiretki, Hiiden valta (pieni etu, näkyy ominaisuuksissa).
- **Ominaisuudet listana** (repun tietopaneeli `tkProps`, pöydän keskiosa `tkPropsList`, viehteet: vahvuudet / heikkoudet / parhaat kalat `tkLureList`).
- **Mato:** vapa kädessä E (kun ei muuta E-kohdetta, `tkNoTarget`) laittaa madon koukkuun (`rig.bait`), ei enää automaattisesti repusta; mato näkyy koukussa. HUD-vihje "E: mato koukkuun".
- **Kalastuspakki** (`kalapakki`, vasen käsi, paino 20 + sisältö, `invWeight`): 12 paikkaa → 16/20/24 päivityksin pöydällä (`PAKKI_UP`), väri/helat/koko tason mukaan
  (`tkPakkiMesh`), vain kalastustarvikkeet (`tkPakkiOk`, `tkPakkiFilter`), vain yksi mukana. Vasen klikkaus laskee maahan (enintään 3,6 m, ei veteen, `flags.pakit`) tai
  pöydän pakkipaikalle (`p.data.pk`, sen osat käytössä pöydällä); maassa E avaa (arkkuikkuna, `curChest.pakki`), vasen nostaa käteen (`tkPrimary`). Pudotus (Q) laskee pakin maahan.
- **Siiman vaihto kentällä** pakin ikkunasta: 30 s (`TKA`, pysy paikallasi; "ilman pöytää tämä kestää ikuisuuden"). Pöydällä kaikki vaihdot heti.
- **Perkaus** pöydällä (`tkGut`): kala → fileet (pieni 1, keskikokoinen 2, iso 3) + perkeet 1. Filee paistetaan (`filepaisti` 22 ravintoa). Perkeet = katiskan syötti (2 matoa).
- **3D:** kala sätkii koukussa 3 s noston jälkeen (`tkDangle`, malli `tkFishMesh` FISH_SHAPE/FISH_DEF-väreistä), vavan kela/siiman väri/koho/viehe/mato näkyvät (`tkDressRod`,
  `heldKey` state.js), kaareva rengastettu mato (`tkWormMesh`) kädessä, koukussa ja viljelylaatikon mullassa (osin mullan sisällä). Kuvakkeet `tkIcon`.
- **Ensimmäinen onki:** wow-ilmoitus `#tkWow`, lopussa kultaisella "Kireitä siimoja!" (vain jos et ole vielä kalastanut).
- **Äänet:** ensimmäinen `sounds2/`-projekti `sounds2/kalastus/` (11 paikkamerkkiä + AANILISTA.md); `tkSnd` → `plSnd('kalastus', …)`, varaäänet vanhoista kunnes käsittely tehdään.
- **Muuta:** Grafiikka › Intro -asetukset harmaina kuten Ammattilaisille-osio (käyttäjä). Esineen lisätiedot säilyvät pudotettaessa (`d.ex`, `invAddEx`).
- **Testi:** virveli + kuparilusikka järvellä 1 h: 23 kalaa, 257 heittoa, 17 iskua ohi; tarttumiset pohjaan säädetty harvinaisiksi (0,25 → 0,05 %/s). Tarkistus: v3.14-rivi.

### v3.13 (maailmat, äänet, Käynnissä-tila, intro, kalastussimulaatio – EARLY ACCESS 1.2, käyttäjän pyyntö)
- **Maailmat:** 6 paikkaa (`SLOTS` 6, uusi avain `hiidenmaa_save_v1_5`), kiinteä 3 × 2 -asettelu ilman vieritystä (≥ 701 px leveä). **Uusi maailma:** napsautus = varmistus isolla
  Aloita-napilla, pohjassa 0,6 s (`NEW_HOLD`) = aloitus heti (palkki + vihje napissa). **Kortti:** tuplaklikkaus = Pelaa / jatka, pohjassa 1 s (`CODE_HOLD`) = maailman
  tallennuskoodi (HM2, sama kuin Asetukset › Tallennus) leikepöydälle (`worldCodeCopy`, ilmoitus kortissa). Yleinen pito-apuri `holdBtn`.
- **Äänet:** pelaajasta lähtevät äänet MONO (`plSnd` ilman `o.pos` → gain, ei panneria; voimakkuus = sama etäisyysvaimennus kuin ennen); paikalliset (`o.pos`) 3D.
- **Käynnissä-tila on aito:** valikon takana maailma vahingoittaa ja pelaaja voi kuolla (kuin AFK) – `hurtPlayer`/`playerDie` estävät vain Tauko-tilassa. Kuollessa valikko sulkeutuu (`closeAllForDeath`).
- **Intro:** syöksy 2,6 s (`INTRO_DIVE`), käyrä `introEase` = (1−u)u³ + u(1 − (1−u)⁵) → pehmeä alku, pitkä sulava hidastus; kamera laskeutuu 3 ohuen usvakerroksen läpi
  (`MIST_LAYERS` 78/46/24 m, 12 palloa/kerros, häipyy lähellä kameraa – ei valkoista huntua); sivuille vetäytyvät 3D-pilvet kaikilla esiasetuksilla; pilvimatto −10 % peittävyys,
  luonnolliset raot, alueittain enintään 10 % tummempi, pysyy paikallaan kun kamera menee läpi ja häipyy vasta 45 m pilvikerroksen alla. **Asetukset** (Grafiikka, alin osio,
  eivät kuulu esiasetuksiin, oletus pois): *Käytä 2D-pilviä intron alussa* (`SET.intro2d`), *Intron usva ja pilvikerrokset pois* (`SET.introPlain`).
- **Korjattu (KORJAUKSET 87):** suolampia ei syntynyt koskaan (biomeAt kutsuttiin korkeudella 1 → aina ranta) → ruutana/suonsilmä/suutari saavuttamattomia. Nyt `WB_BOG_H` 1,3:
  pienet soiset vedet (< 200 ruutua, `WB_BOG_MAX`) ovat suolampia; isot soiset järvet pysyvät järvinä (nimi ennallaan) ja niistä saa myös suokaloja (`bogg`, paino 0,6×).
- **Testit:** kalastussimulaatio 5/25/30/120 min (onki, madot, hiidenvapa; järvi, meri, soinen järvi, suolampi) → `docs/testit/KALASTUS_SIMULAATIO.md`; katiska, savustin,
  upponut arkku; poistettujen määrittelyjen tarkistus viimeisestä yhdistämisestä (6267d86) – ei yhtään kadonnutta funktiota/vakiota. Tarkistus: v3.13-rivi.
- **Early Access 1.2** (käyttäjä).

### v3.12 (intron pilvet – käyttäjä: "kauhea vaalea sumu")
- Litteä läpikuultava pilvimatto korvattu **oikeilla pilvillä**: `IE_N` 330 peittävää pilvipalloa (sprite, 4 satunnaista tekstuuria `introPuffTex`, varjostettu pohja), korkeudella
  `IC_H` 95 m pelaajan yllä. Aukko saaren kohdalla lasketaan kameran kautta (projektio pilvitasolle: keskus C + (P − C)·s, s = 1 − IC_H / kameran korkeus), joten aukko osuu
  piirtorajaan kameran kiertäessä. Pilvet kiertävät ja aaltoilevat hitaasti, hajaantuvat ulospäin ja häipyvät syöksyssä (piiloon, kun kamera on alle IC_H + 25 m).
  Maan tason usva vain kevyt (`IE_FOG` 0,4 × voimakkuus). Mittaus: Medium intro 7,8 ms keskim., pahin 19 ms; Low+ 7,3 / 18 ms. Tarkistus: v3.12-rivi.

### v3.11 (intron piirtorajan sumennus ja pilvimatto – käyttäjän pyyntö, ratkaisu päätetty itse)
- Matalilla esiasetuksilla yläkamerasta näkyi terävä raja, johon puut loppuvat. Voimakkuus `introEdgeK` = (230 − puiden piirtoetäisyys) / 120: Low–Medium- 1, Medium 0,83,
  Medium+ 0,54, High 0,21, High+/Ultra 0. Intron sumu alkaa ennen rajaa ja voimistuu kauemmas (`introEdge`); rajan takana pehmeä **pilvimatto** (`introCarpet`, taso 16 m
  pelaajan yllä, reikä = piirtoraja, vähintään 85 m), häipyy syöksyssä ja poistetaan `endIntro`:ssa. Intron ajan puut rajataan pelaajan ympäriltä (`introEdgeOn` →
  `updateChunkVis`), koska yläkamera on 80 m sivussa eikä pelkkä etäisyyssumu erota rajaa pelaajasta. Korkeat vuoret nousevat maton läpi (näyttää vuorilta pilvien yllä).
- Mittaus Low: intro keskim. 4,9 ms / ruutu, pahin 10 ms. Tarkistus: v3.11-rivi.

### v3.10 (maailma valmiiksi latausruudussa – käyttäjän pyyntö ja hyväksymä suunnitelma)
- **Esilataus** `ldPrewarm` (main.js) latausruudun lopussa (`worldLoad` + `saveLoad`): pelikamera ja intron puoliväli piirretään kerran latausruudun takana, kaikki varjostimet
  käännetään (`renderer.compile`), näkyvyys/yhdistäminen/maaston LOD/varjomallit ajetaan heti. Kesto testiselaimessa ~0,13–0,19 s (`LD_PREWARM.ms`).
- **Intron yläkamera kevyt** (`introLight`): puiden LOD lasketaan 3D-etäisyydestä (korkealta kaukomallit), ruohoa/tupsuja/rikkaruohoja ei piirretä yli 30 m (`INTRO_GRASS_H`,
  `introGrassVis`); laatu palaa asetusten mukaiseksi laskeutuessa ja `endIntro` palauttaa ruohon.
- **Mittaus** (swiftshader, kiinteä kulma, koko intro): yläkamera 693 000 vs 750 000 kolmiota, piirtokutsut 605 vs 795, intron keskimääräinen ruutu 7,3 vs 9,4 ms,
  pahin nykäisy laskeutuessa (t 5,27 s, 36 m) 31 vs 66 ms. Latausaika ennallaan (esilataus < 0,2 s).
- **Vanha tapa** asetuksena: Asetukset › Ohjaus › "Ammattilaisille ja vertailuun" (harmaa, läpikuultava `.proSec`) › **Vanha maailman lataus (v3.09)** (`SET.oldLoad`, oletus pois);
  vaihto kysyy varmistuksen, tallentaa ja lataa sivun uudelleen. Tarkistus: v3.10-rivi.

### v3.09 (maailmalista – käyttäjän pyyntö)
- Maailmat-näkymässä pelissä oleva maailma saa kirkkaan kultaisen ääriviivan ja merkin **"Pelaat nyt"**; kun peli ei ole käynnissä, viimeksi pelattu maailma (`lastWorld`,
  uusin `at`) saa vaalean ääriviivan ja merkin **"Viimeksi pelattu"** (`renderWorlds`, css `.world.cur/.last`, `.wTag`). Tarkistus: v3.09-rivi.
- Vastaus käyttäjälle (pihkan täyttyminen): arvonta tehdään yhtä aikaa koko maailmassa joka 5. uni, mutta jokainen tyhjä puu arpoo itse 10 % → harva puu täyttyy kerralla.

### v3.08 (käyttäjän 26 kohdan lista + 4 lisäystä – kysymykset alussa, sitten ilman keskeytyksiä)
- **Korjaukset:** lapion `setMatrixAt`-virhe kaadetun puun vieressä (tukeilla ei `n.im` – KORJAUKSET 82); sisävesi ei enää avaa/ilmoita Meri-biomia (`inlandWater`), järvet/lammet
  nimetty kalan mukaan, vesien nimet kartalla kaikilla zoomeilla veden päällä, DEV-paljastus näyttää kaikki vedet, kartta zoomaa ulos 0,8×; Windows-teksti + logo samalle keskilinjalle;
  vinkki katoaa, kun valikko avataan/suljetaan (`tipDismiss`); kirveen hakkuun nykäisy (`chopRestore`, KORJAUKSET 83); onkivapa: 3 sisäkkäistä taipuvaa osaa (`RODB` jousi,
  `userData.tip/bend`), koukku kärjessä, vavoissa korkkikahva, kela ja renkaat (onki yksinkertainen); metso −40 % (`CRE_TYPE_V`).
- **Äänet ja kuolema:** liemiruoat (`LIQUID_FOOD`: keitot, puurot, padat, risotto, hillo) juomisääni 2–4×; päävalikko Käynnissä-tilassa −70 % + alipäästö 1,4 kHz (`RUN_G`/`RUN_LP`, `sndLive`);
  kuolinkamerassa äänet häipyvät 2,2 s ja kuva tummuu 40 s → 60 % (`#deathDim`), palautuu herätessä; ruumis kaatuu panssari ja selkätavarat päällä, käsitavarat lentävät viereen
  (`deathThrowGear`/`thrownTick`, vain ulkoasu – hautakasaan); kaikki veri tummempaa eikä hohda (Lambert, `BLEED_C`), myös vihreä.
- **Sää:** sade vinommin tuulen mukaan (`RAIN_SIDE` 0,7), lumi ilmestyy pehmeästi korkeusrajalla (`sstep(8,13)`).
- **Viljely ja puut:** siemen putoaa vasta kun puu kaatuu tukeiksi (`n._seed` → `fallTree`); kaikki istutettavat + kastemato mallina vasemmassa kädessä (`seedModel`);
  **istutettujen puiden kasvuvaiheet** `TREE_STAGES` (5 lajikohtaista kokoa, lopullinen viimeinen/toiseksi viimeinen, ±6 % `n.gsk`), joka 5. uni (`flags.sleepC`) 60 % → seuraava
  vaihe, pihka kasvaa koon mukana, luonnon puut eivät muutu; tallennus `planted[5..7]` (gst, gmx, gsk); **kastelu ja madot** (`careMode`/`careApply`, farm.js): vesikulho E tai mato
  toisessa kädessä E (maassa kyykyssä) → +5 % kumpikin kerran kasvua kohti, 5 kastelua / 2 matoa → pysyvä +5 % (lohko/paikka, taimesta puulle `flags.care`), multatekstuurit
  `careDeco` (märkä, tumma, madot, ruohotupsut). Kastemato on nyt toisen käden esine.
- **Pihka:** aarnipuista 1 % pihkapuita (`RESIN_P_AARNI`, ei taattua), pihkaa 3× (`AARNI_CAP_K`), kertymä tunnissa 4× (`AARNI_FLOW_K`), kaadettaessa 3–5 pihkaa;
  **täyttyminen** (`resinRefillSleep`): joka 5. uni (yhteinen laskuri) jokainen tyhjä pihkapuu arpoo 10 % → 30 % täyteen, muuttuu pihkapuuksi ja kaiverretaan uudelleen;
  kiinni jäänyt kulho täyttyy vasta uuden kaiverruksen jälkeen (kulho näkyy, kaiverrus onnistuu kulho kiinni).
- **Valikot ja grafiikka:** Extra-grafiikan napit **Kevyin / Vaativin** (`XGFX_MAX`, varmistus 1. kerralla `hiidenmaa_xmaxok`); intron varjojen välkyntä korjattu (varjokamera
  texel-ruudukkoon `shadowSnap` aina, intron ajan auringon suunta lukittu `INTRO_SD` + varjokartta joka kuva – KORJAUKSET 84); uudet kategoriat: rakennus Säilytys, Ruoanlaitto,
  Viljely ja kalastus; valmistus Nuolet, Pataruoat, Kalastus, Viljely; **haku** löytää kategoriat ja yleissanat (`SRCH_RULES`: kilpi, kala, keitto, kirves, siemen, valo, ruoka, ase,
  työkalu, nuoli, haarniska, juoma, tuli, säilytys, lepo, ovi, ikkuna, katto, portaat, puolustus, metalli, vesi, viljely …; nimiosumat ensin); DEV › **Ilmaiset materiaalit**
  (`DEVF.free`, `hasReq`/`payReq`); **olkahihna** selkävarusteille (`backStrap`: puukilpi vaalea, muut tumma, rautakilpi + metallisolki).
- **Kalat:** 10 uutta lajia (kuha, made, muikku, särki, kiiski, toutain järvissä; siika, kampela, meritaimen meressä; suutari suolammissa) = 18 lajia, vesien nimet ennallaan;
  lajikohtaiset kuvakkeet (`FISH_SHAPE`/`fishIcon`, myös paistetut) näkyvät myös kalastajan kirjassa; tavoite "Ongi kaikki 18 lajia".
- **Lisäykset (käyttäjä kesken työn):** kartan "Sulje: P / M" oikeaan alanurkkaan (vastapäätä "Rulla = zoom"); **vihjeet 3 portaassa** (Asetukset › Ohjaus, oletus näkyvissä,
  ylempi piilottaa myös alemmat, piilotus kysyy varmistuksen): 1 ohjetekstit (`.note`, ei `.keep`) + kertavinkit, 2 näppäinvihjeet (Sulje/Päävalikko, rakentamisen näppäimet,
  "B tai hiiren oikea", jousi; punainen varmistus), 3 kaikki E-kehotteet (punaisin "Oletko IHAN varma?"); **Poistu-ruksi tallentaa aina** juuri ennen sulkemista (myös kuolleena),
  sulkuruutu kertoo "Peli tallennettiin ennen sulkemista ✓".
- Päätetty käyttäjän puolesta: pihkan arvonta yhteinen + uudelleenkaiverrus (A), hakusanat, sade 0,7, kastelu E:llä, siemenmallit, intron ratkaisu (lukitus kaikilla asetuksilla,
  ei sumennusta tarvittu), porras 1 piilottaa myös kertavinkit (käyttäjä vahvisti), B-vihje portaaseen 2 (käyttäjä vahvisti).
- Tarkistus: uusi v3.08-rivi (30 kohtaa); päivitetty v3.06 (siemen kaatuessa, taimi vaihe 0, 18 lajia) ja v3.07 (`sndLive`). full157 6/6.

### v3.07 (käyttäjän korjaukset ja ideat v3.06:een – 5 vastausta)
- **Rikkaruohot:** 3 lajia (heinäkorsi, lehtevä putkikasvi valkoisella sarjalla, ohdake violetilla mykerolla), korsien leveys/pituus vaihtelee, biomeittain korkeus (`WEED_H`
  niitty 1,85, koivikko 1,35, metsä 0,95) ja lajisuhteet (`WEED_MIX`), värit hillityt (ei keltaisia), hohto 0x0a0904.
- **Käsisoihtu** soi rakeisella tulen äänellä (`FIRE_V.kasi` 0,2 < soihtu 0,35; ei vie FIRE_MAX-paikkaa, seuraa pelaajaa).
- **Kaatuva puu** (`treeCrushK`): pelaajalle aarnipuu 90 %, koko ≥ 1,4 60 %, 0,6 → 40 % maksimiterveydestä; eläimille sama × `TREE_REF` 67 (±25 %) → karhu ≈ 50 % aarnipuusta.
- **Vinkit:** näyttöaika sanamäärän mukaan 4–9 s (`tipReadT`, ennen 10 s), katoaa 0,7 s:ssa kun vinkkiä käyttää (`TIPS[].u`). Vain uusille / opastuksella (ennallaan).
- **Tietoikkuna** vaihtuu heti kortilta toiselle, ei sivuttaisvieritystä; **kaikki vierityspalkit** pelin teemassa (`:where(:not(#devP…))::-webkit-scrollbar`, Firefox `scrollbar-color`), DEV-valikot oletus.
- **Hakut:** kaaren päihin kartiokärjet (ennen ontto putki näkyi läpi). **Onki:** kärjestä roikkuu koukku (pystyyn maailman suunnassa, piiloon heitossa).
- **F-tarkastelun wow/mmm** 10 % jokaisella toistolla (myös uusi esine; ennen 30 % / aina).
- **Viljely:** pelto → **Viljelylaatikko** (puu 4, 60 %/uni, 9 + siemen), uusi **Kohopenkki** (kivi 10 + puu 4, taso 6, 4 kylvöä × 9 + siemen, 70 %/uni), maahan istutettu
  varpu/rihmasto/kaura 2 + siemen (siemen vasta onnistuneen poiminnan jälkeen – ei tuplausta täydellä repulla). Kuokka + siemen ilman kyykkyä → muistutus (`plantHint`), ei maanmuokkausta.
- **Äänet paneeleissa:** häivytys vain päävalikossa/tauolla; repussa, työpenkillä, arkulla, padalla äänet jatkuvat −30 % (`UI_G`) + alipäästö 4,2 kHz (`UI_LP`); tulet, olennot ja askeleet eivät enää katkea.
- **Hehku:** sulatusuunin tulisuu tummasta punaiseen, oranssiin ja kirkkaan keltaiseen sulatuslämmössä (`heatGlow`, `GLOW_STOPS`); savustin lämpenee 30 s / jäähtyy 90 s ja hehkuu.
  **Hiili** lämmittää sulatusuunin 20 % nopeammin (`D.coal`, `SM_COAL_K`, tallentuu).
- **Korjaukset:** keitossa käytetty vesikulho → tyhjä kulho käteen (malli päivittyy); polttoainemittari "100/100" (prosentti viimeisestä täytöstä) → "jäljellä / enintään min" (`fuelCap`);
  veden nimi vain kerran löydettäessä (ennen joka pelin alussa, koska `FS.lastT` nollautui).
- Tarkistus: uusi v3.07-rivi; päivitetty v3.06 (kasvu, sato), v2.98 (F-ääni 10 %), äänet-rivi (SBUS.tg).

### v3.06 (iso päivitys: lista A 16 kohtaa + onkiminen – käyttäjän suunnitelma ja 20 vastausta)
- **Kantokyky** (A4, A9): alku 60 (`W_BASE`), reppu +15/taso (2 tasoa = 30), saavutukset yhteensä +50 (uusi Kalamies 25 kalaa +5), tasot +60 (`LVL_REW`: taso 2 +10, taso 3 +8,
  sen jälkeen `LVL_W` 3 joka tasolla ilman muuta palkintoa) = **tasan 200**.
- **Toimintojen ilmoitukset** (A16): asetus `SET.actMsg` (Äänet ja ilmoitukset -sivu); pois → keräys-, valmistus-, syönti-, polttoaine- ja XP-viestit piiloon (`ACT_MSG`, `msgAct`);
  varoitukset, löydöt, tavoitteet, riimukivet ja kyltit näkyvät aina.
- **Tietoikkuna** (A10): aukeaa 1 s:ssa (`BINFO_DELAY`), luotettava hover (delegoitu `#buildCards`), **I lukitsee** ikkunan auki (vain rakennusvalikossa).
- **Mokat ja pata** (A5, A15): kirous 2 s viiveellä (`BOWL_CURSE_D`), vihainen-äänet alkavat 6 s päästä (`ANGRY_FIRST`), Märät kengät −22 % (`WET_SHOE_K` 0,78);
  keittopatanuotio vaatii työpenkin; padan polttoaine enintään 10 min (`POT_FUEL_S`), lisäys tarkistaa rajan.
- **Tulen silmukka** (A5): rakeinen soitin (`fireGrainNew`/`fireGrainPump`): päällekkäiset 0,6–1,2 s jyvät satunnaisista kohdista, häivytys 0,16 s, sävel ±6 % → ei toistuvaa 2 s kiertoa.
- **Veden kerääjä** (A14): kupari 4 + rauta 2, taso 6; sateella taivasalla 10 %/min, täysi = 20 vesikulhollista (tyhjä kulho kädessä E), purkaessa vesi menetetään.
- **Uusiutuminen** (A8): puut vain nukkuessa koko kartalla 20 %/puu (±5 m, sama biomi); kivet 5 vrk jälkeen arvotaan nukkuessa 20 %; KAIKKI poimittavat (vain poimitut) ≥ 10 min
  + pelaaja yli 60 m + 20 % (1/min ja kerran nukkuessa). `nightRegrow`, `respawnNodes` ja `REGROW_R` poistettu (korvattu). Istutetut eivät uusiudu.
- **Viljely** (A8, `js/farm.js`): lajikohtaiset siemenet 5 % kaadosta (pihkapuu 70 % pihkasiemen → pihkapuu); siemen toisessa kädessä + kuokka + kyykky + lyönti = taimi
  (`flags.sap`, enintään 80); kasvaa nukkuessa 30 %, saa kasvaa myös tukikohtaan. Varpu/rihmasto/kauransiemen (työpenkki, taso 3) maahan tai **pelloille** (uusi osa, taso 3):
  E kylvää, kasvaa nukkuessa 30 %, sato 3–6 + siemen takaisin 40 %. Istutetun puun paikka (instanssi) käytetään uudelleen, id:t pysyvät (tallennus `planted` + `rz`).
- **Villikaura** (A7): uusi vaalea malli (oljenkeltaiset korret, riippuvat tähkylät), vain 3 seedin mukaan arvotulla alueella (niitty/koivikko/metsä, 1. alue 70–170 m aloituksesta),
  78 kpl (ennen 260). **Ruoho** vähemmän kasoissa (2–4 tupsua 1 m alueelle, enemmän ryhmiä).
- **Ultra-rikkaruohot** (A3): `SET.weeds` (vain Ultra-esiasetus, siirto `_v` 10): kellertävät korret 0,35–1,85 m, siemenröyhyt; ruoho ja rikkaruohot taipuvat pelaajan tieltä (`GRASS_U.uPl`).
- **E-toiminnon käsiliike** (A8): oikea käsi käy 0,42 s eteen ja takaisin (`P.eT`, `E_ANIM_T`, lisäys ilman ajautumista `P._eOff`).
- **Sulatusuunin valikko** (A12, `js/smelt.js`): jono 5 (järjestyksessä), polttoaine sekunteina (puu 20 s, hiili 200 s, max 10 min), lämpö 45 s / jäähtyy 2 min, aineet vasta kuumaan,
  mittarit (°C, polttoaine, sulatus), arvio + polttoaineen riittävyys, paikan napsautus palauttaa. Vanha tallennus muunnetaan (`smInit`). Hiekka ja lasi tallentuvat nyt (ennen hukkui).
- **Teemoitetut valikot** (A11): reppu työpenkiltä (puulankut) / ahjolta (hehkuva rauta), arkku, tynnyri, kivi, hautakasa ja löytöarkku omilla taustoillaan (`data-st`).
- **Pata ja vesi** (A13): uudet keitot kalakeitto ja lohikeitto vaativat vesikulhon (kalakukko ei).
- **Jäälätäköt** (A1): Routaluolan käytäviin 9 kaistaletta (3–7 ruutua), `ICE_GRIP` 0,55: pelaaja ja olennot liukuvat, seinä pysäyttää.
- **Onkiminen** (B, `js/fish.js`): vedet nimetään kalalajin mukaan (järvet/lammet, suolammet, meri 3 aluetta), nimi kartalla ja hillitysti rannalla; onki/kuparivapa/hiidenvapa,
  kastemato 2 % maanmuokkauksesta (syötti −25 %, voi kadota), tärppi 1–5 min (vapa −20/−35 %, min 30 s), 0,6 s ikkuna, iso kala väsytetään (jännitys/kelaus), 8 lajia aika- ja
  sääriippuvaisina, paino ja ennätykset, paisto, savustin, kalanaulakko, katiska, muut saaliit (saapas, pulloposti → upponut arkku, ruostunut avain, siru, harkot),
  Kalastajan kirja + 9 tavoitetta (XP), Kalamies-saavutus. Äänet paikkamerkkeinä `sounds/extra/raw/onkiminen/`.
- Tarkistus: uusi v3.06-rivi; päivitetty v2.70 (kantokyky), v2.84/v2.94/v2.07/v3.02 (sulatusuuni), v2.99 (uusiutuminen), v3.04 (−22 %), v2.18 (testin kantokyky).

### v3.05 (äänierä – käyttäjän äänet, "leikkaa huolella", uudet äänet tavallista hiljemmiksi)
- **Käsitellyt (24 raakaa):** f_ihmettely wow/mmm (+ _1), moka kirous (+ _1, raaka 13 s → paras 3 s) ja vihainen (+ _1, _2), pihka kaiverrus/kulho_kiinni/kulho_taytto/tippa,
  kaytto vesi_kaato, rakentaminen ahjo_valmis, kansi_auki, kansi_kiinni, pata_aloitus (21 s → 3 s), pata_kiehuu (41 s → 6 × 5 s pätkää `CHUNK_EV`), pata_valmis (16 s → 3,5 s),
  pata_valmis_kansi (29 s → 4 s), sulatin_valmis (+ _1).
- **Uusi ääni `pata_vesi`** (käyttäjän tiedosto `pata_aloitus(vesi_kaato_keittoon).mp3` → nimetty `pata_vesi.mp3`, P_PARTS): soi aloitusäänen sijaan, kun pataresepti vaatii
  vesikulhon (sienikeitto, puolukkapuuro, riistakeitto) – `potCraft`.
- **Tasot (käyttäjä: padan äänet hiljaisia, kaikki uudet hiljemmiksi):** `T_PROF` v3.05 – pata −25…−29 LUFS (kiehuminen −29), pihka −24…−29 (tippa −29), mokat −23/−25,
  F-ihmettely −24/−25, ahjo/sulatin −23/−24. Pelissä lisäksi `POT_SND_V` 0,75 (padan äänet), `POT_BUB_V` 0,5 (kiehuminen), kirous 0,9, vihainen 0,8, F-ihmettely 0,85.
- **Kaiverrus leikattu vedoiksi:** raaka 34 s = erillisiä 1–2 s vetoja hiljaisuuksien välissä. Tasavälein (`CHUNK_EV`) ja iskutunnistuksella (`step_segments`) pätkät osuivat
  hiljaisiin väleihin (+24 dB). Uusi `SEG_FIX` (työkalu: käsin mitatut alku/pituus, 0,05 s ikkunat > −45 dB): 10 vetoa 1,0–1,3 s (alle 0,6 s pois – LUFS-mittaus
  vaatii pidemmän). Pelissä kaiverrusääni nyt 1,0–1,4 s välein (ennen 0,55 s → vedot olisivat menneet päällekkäin).
- Tarkistus v3.05 (manifesti, pata_vesi, tasot, kaiverrus); v2.16-rivi hyväksyy `extra/valmiit/`.

### v3.04 (vesikulho kaatuu – käyttäjän idea)
- **Vesikulho kaatuu** (resin.js `bowlSpillTick`/`bowlSpill`, `BOWL_SPILL_Y` −0,15 ≈ 100°, `BOWL_SPILL_T` 0,12 s): kun F-tarkastelu (myös AFK-lähitarkastelu) kääntää
  kulhon suun alaspäin, vesi valuu pois: kulho tyhjenee, roiske, "Hups! Kaadoit vedet vahingossa…", vesi_kaato-ääni ja 0,45 s myöhemmin kirous (paikkamerkki
  `extra/raw/moka/kirous`). Pienen esineen F-animaatioista lähikatselu ja ojennus kaatavat, kääntely ei.
- **Kantaa varovasti** (`bowlLevel`): juoksun käsienheilunta kallistaisi kulhoa ~105° → liikkuessa vesikulho pidetään vaakasuorassa (kävely, juoksu, hyppy eivät kaada).
- **Tilat kaatumisesta** (`SPILL_FX`): **Märät kengät** 60 s (liike × `WET_SHOE_K` 0,89 = −11 %), **Kylmä** 30 s (`P.buffs.kylmavesi` → tavallinen Kylmä; tuli ja lämmin
  koti lämmittävät), **Vihainen** 20 s (kestävyyden kulutus × `ANGRY_STAM_K` 1,2 – survival vertaa edellisen ruudun arvoon `P._stP`; ääni `p/moka/vihainen`
  5–10 s välein `angryTick`).
- Vesikulhon kuvaus ja repun tiedot: "Ole varovainen veden kanssa – vesi ei ole kiinteästi kulhossa kiinni :)".
- Tarkistus v3.04 (kaatuminen, tilat, äänet); nimien yhteentörmäys `_bwQ` (oli jo käytössä) huomattiin latauksessa → `_spillQ` (CLAUDE.md-sääntö: sama ylimmän
  tason nimi vain kerran – tarkista `grep` ennen uutta nimeä).

### v3.03 (äänitasot ja koko pelin tarkistus – käyttäjän pyyntö)
- **Routaluola:** tunnelmasilmukka −15 % (audio.js `AMB_PLACE_V.routaluola` 0,85) ja satunnaisäänet `satunnainen_routaluola` (`_0`) ja `_1` −15 %
  (`SND_FILE_V`, mSnd kertoo tiedostokohtaisella kertoimella; `_2` ennallaan).
- **Korjaus (KORJAUKSET 77):** v3.02:n villikaura sai solmu-id:t ennen pelin aikana kasvaneita puita → vanhan tallennuksen kaadettu/siirretty kasvanut puu
  olisi osoittanut villikauraan. Uusien solmutyyppien id:t omalta alueeltaan (`NODE_ID_X` 1 000 000+, `NODE_ID_XT`), `nodeIdN` vain perussolmuista.
  (v3.02-testilinkillä tallennetuissa maailmoissa muutama villikaura/kasvanut puu voi vaihtaa tilaa kerran – ei haittaa.)
- **Korjaus:** vanhan tallennuksen nuotiolla paistumassa ollut sieni antoi otettaessa tyhjän esineen (sieni ei enää `COOKABLE`:ssa) → nyt paistettu sieni (`POT_COOK`).
- **Koko pelin tarkistus:** tarkistus KAIKKI OK, full157 6/6 karttaa 0 virhettä, äänellinen kestotesti (oikea AudioContext, talo, vuori, pata 4 min,
  tietoikkuna, padan ikkuna) 0 silmukkavirhettä, asetussiirto vanhasta High+-tallenteesta (`_v` 6 → 9: biomeBlend, flare, raysQ, tallGrass) oikein,
  tietoikkunan geometrioiden vapautus ei koske jaettuja geometrioita (kaikki rakennusosat luovat omansa).

### v3.02 (keittopata, hiilos, ruoat, tasot 30, tietoikkuna, poistu-ruksi, ruohotupsut, vinkit – käyttäjän suunnitelma, 4 + 4 vastausta)
- **Korjaus – pelisilmukan virhe ja kameran jumi (KORJAUKSET 75):** v2.99:n pelaajan äänten kaiku (`plRevAmt`, talossa/vuorella) kytki kaiun olentoäänten väylään
  `CRE.gain`, joka luodaan vasta ensimmäisen olentoäänen yhteydessä → `connect(undefined)` heitti joka askeleella, ruutu keskeytyi ennen kamerapäivitystä
  (kamera "jäi paikoilleen", virheruutu "Failed to execute 'connect' on 'AudioNode'"). Ei liittynyt tallennukseen. Korjaus: `creRevOn` luo väylän tarvittaessa.
  Vahvistettu oikealla äänikontekstilla: v3.01 kaatuu, v3.02 ei.
- **Poistu pelistä** (main.js `QUIT_HOLD`, index.html `#bQuit.quitX`, css): ei varmistusikkunaa – himmeä ✕ päävalikon oikeassa alakulmassa (näkyy myös pelin aikana
  valikossa; ennen nappi jäi pitkän valikon alle), hiiren päällä liukuu esiin "Poistu pelistä · pidä pohjassa 1 s". Pito 1 s → sulkee; pidon alussa peli tallentuu
  (jos käynnissä), napin taustalla etenee sivuttainen punainen palkki (`--qp`), irrotus peruu. Näkyy vain päänäkymässä (`#menu[data-view=main]`).
- **Hiilos** (pieces.js `EMBER_*`, `emberOn`, `coalBed`; pot.js `emberTick`): kun polttoaine loppuu, tuli hiipuu 10 min (`EMBER_T`) hiillokseksi: hehkuva hiilipeti,
  himmeä valo, kipinät ja savu. Paistaa −20 % (`EMBER_COOK_K`; nuotio, grilli, pata), ei avaa reseptejä (asemat vaativat polttoaineen), lämmittää puolella säteellä
  (`EMBER_WARM_R`), ei pelota olentoja eikä sytytä pelaajaa, sade sammuttaa 3× nopeammin (`EMBER_RAIN_K`), polttoaine sytyttää heti (`fireFuelAdd`), aseella
  tallaaminen sammuttaa hiilloksenkin. Tallentuu (`ember`).
- **Keittopata** (uusi `js/pot.js`; malli `potModel` pieces.js; ikkuna `#potP`): esine **Keittopata** (ahjo, rauta 4 + kupari 3, taso 10) asennetaan rakennusosaan
  **Keittopatanuotio** (Työpisteet, kivi 12 + puu 6 + rauta 2, taso 10 – uusi rakennusosan tasovaatimus `PIECES.lvl`). E avaa ikkunan: tila (tuli, sisältö, kansi,
  arvioitu aika, pilaantumisvaroitus), edistymispalkki, napit (kansi, ota ruoka, lisää sieni / kaikki sienet, polttoaine, irrota/asenna pata) ja pataruokien lista.
  - Kypsyminen grilliajasta: **kansi pois 10×, kansi päällä 8×** (käyttäjä: suunnitelman 5×/4× tuplana). Kansi päällä ilman tulta −30 %, ilman kantta pysähtyy;
    hiilloksella −20 %. Aloitus vaatii palavan tulen. Valmis ruoka ei pala koskaan. Ilman kantta valmis ruoka pilaantuu vuorokaudessa (`DAY_LEN`): ruoka katoaa,
    pohjalle jää hiiltä (irrotettaessa 1 hiili) ja pata on käyttökelvoton → **Pilaantunut pata** sulatetaan sulatusuunissa (2 rautaa + 1 kupari, 12 s, 2 puuta)
    ja uusi pata asennetaan. Purku palauttaa asennetun padan.
  - **Sienet kypsyvät vain padassa** (enintään 10 kerralla; nuotio/grilli kertovat sen). Padan lähellä valmistetut pataruoat (`st:'pata'`) menevät pataan
    kypsymään (repun valmistus → `potCraft`), vesikulho palauttaa kulhon heti.
  - Mallissa kolmijalka, ketju, rautapata, sisällön väri (raaka → valmis, pilaantunut musta), kansi päällä / nojaa kiveen, höyry (valmis runsas, kypsyy vähän;
    kansi päällä reunan raosta), kupliva kiehuminen. Äänet: pata_aloitus (alku), pata_kiehuu (7–12 s välein), pata_valmis / pata_valmis_kansi (valmistuminen
    ilman kantta / kansi päällä), kansi_kiinni / kansi_auki – paikkamerkit.
  - Pataruoat (taso, aineet, grilliaika `pt`): Puolukkahillo ×2 (10; 6 puolukkaa; 12 s), Sienikeitto ×2 (10; 4 sientä + vesikulho; 15), Puolukkapuuro ×2
    (10; 3 villikauraa + 3 puolukkaa + vesikulho; 14), Sienipata ×2 (11; 5 sientä + pienriista; 18), Sienirisotto ×2 (11; 3 sientä + 3 villikauraa; 18),
    Riistakeitto ×2 (12; 2 riistaa + 2 sientä + vesikulho; 20), Juhlapata ×3 (13; suurriista + riista + 3 sientä + 2 villikauraa + 2 puolukkaa; 30).
- **Villikaura** (resources.js, uusi poimittava): niityt ja koivulehdot, oma satunnaislähde viimeisenä (muut solmut eivät siirry), 3 taattua aloituksen lähelle.
- **Ruokanerffi + Kylläinen** (items.js, actions.js `KYL_K`/`KYL_FULL`, environment.js): kaikki ruoat antavat vähemmän kylläisyyttä (ks. Tasapainoarvot);
  pataruoat täyttävät eniten ja antavat **Kylläinen**-tilan (`P.buffs.ravittu`, `food.kyl` s): nälkä kasvaa puolet hitaammin ja täyteen syötynä vatsa pysyy
  täynnä 60 s + ¼ × kyl. Sisujuoman tila nimettiin "Täysi vatsa". Repun tiedoissa rivi Kylläinen.
- **Tasot 30** (progress.js): `LVL_MAX` 30, `needXp` 55 + 35n (+20 × (n − 19) tasosta 20) – hieman vaikeampi. Tasopalkinnot 22 kestävyys, 24 HP 10, 26 kestävyys,
  28 HP 10, 30 HP 20, muut kantokyky +5. **XP on maailmakohtainen**: vanha tallennus muunnetaan kerran (`xpMigrate`, `flags.xpv`) niin, että taso ja tason
  sisäinen osuus säilyvät. Pata-XP: ensimmäinen pataruoka 25, pataruoka 6, haudutus kansi päällä +4, täysi 10 sienen pata 8, sienet 1/kpl (enint. 6).
- **Uudet tavoitteet** (etenemisjärjestys, `gv` 4 – vanha indeksi muunnetaan id:n mukaan): Jäätären jälkeen Rakenna keittopata, Keitä ensimmäinen pataruoka;
  Kalmaherran jälkeen Hauduta kansi kiinni, Keitä 10 sientä kerralla, Syö maha täyteen pataruoalla; Aarnihirviön jälkeen Valmista juhlapata.
  Saavutukset: Padankaitsija (20 pataruokaa, +5 kantokyky), Hillomestari (10 hilloa, +5 kestävyys).
- **Rakennusvalikon tietoikkuna** (uusi `js/buildinfo.js`, `#binfo`): kun hiiri (myös virtuaalinen osoitin) on saman kortin päällä 2 s, valikon vasemmalle
  puolelle aukeaa kapea, valikon korkuinen, tummempi ikkuna: pyörivä 3D-kuva pienin animaatioin (kääntö, keinunta, liekit, hiilos), nimi, hinta, kestävyys,
  ominaisuudet (`PIECE_INFO`: nuotio, grilli, pata, sulatin, ahjo, työpenkki, sänky + yleiset) ja piilotettu "Miten toimii? ▸" -selostus. Pysyy auki, kun hiiri
  siirtyy ikkunaan. Kortissa näkyy myös tasovaatimus.
- **Korkeat ruohotupsut** (resources.js `TALL_GEO`/`TALL_K`/`tallIM`, asetus `SET.tallGrass` Grafiikka-sivulla): High+ ja Ultra -esiasetuksissa pitkää ruohoa
  kasoissa (2–4 tupsua) niityillä runsaasti, koivulehdoissa ja metsänreunoilla harvemmin; sama tuulivarjostin kuin ruoholla (huojuu kuten puut).
  Asetussiirto `_v` 9.
- **Vinkit pelaajakohtaisia** (tutorial.js `flags.tipsRe`, resin.js): nähty vinkki ei toistu missään maailmassa; uusi pelaaja saa kaikki vinkit ensimmäisessä
  maailmassaan (myös ilman opastusta); toisto vain erikseen päälle laitetussa opastuksessa, ohitus peruu. Puukkovinkki lyhyeksi: "Sait puukon – voit kerätä
  pihkaa! Lisätietoa löydät esineen tiedoista repusta."
- **Äänet:** pihkankeräyksen äänet `extra/raw/pihka/` (kaiverrus, kulho_kiinni, kulho_taytto siirretty; uusi **tippa**: hiljaa, alle 6 m, 4–8 s välein kun kulho
  kerää). Padan 6 paikkamerkkiä `p/rakentaminen/`.
- **Early Access 1.1** (käyttäjä). Asetussiirtojen järjestys korjattu (KORJAUKSET 76).
- Tarkistus: 3 uutta riviä + päivitetyt (tasoraja 7 ilman pataa, paisti 35, sytytys `fireFuelAdd`, vinkit, puukkovinkki, EA 1.1). Kuvat: pata (kansi pois/päällä,
  höyry, hiilos), padan ikkuna, tietoikkuna, poistu-ruksi, ruohotupsut.

### v3.01 (nuotiot, Poistu pelistä, olentojen uusiutuminen – käyttäjän pyyntö)
- **Nuotio vs. grillinuotio** (pieces.js `FIRE_SLOTS`, `GRILL_COOK_K`, `FIRE_BURN_K`): nuotiolla 2 paikkaa (ennen 3) – ruoka kypsyy näkyvästi lappeellaan kivien
  päällä (uusi malli, ennen nuotiolla ei näkynyt ruokaa); grillillä 6 paikkaa (ennen 4) kahdessa tangossa × 3, kypsyy 30 % nopeammin (aika × 0,7) ja palaa hiileksi
  vasta 3× kypsymisajasta (nuotio 2×). Ei ruokabonusta. Värit (raaka → kypsä → palanut) seuraavat palamisrajaa. Valmistus: hiili ja lihakeitto kummallakin,
  metsästäjän varras ja juhla-ateria vain grillillä (`st:'grilli'`, `nearStations` → `s.grilli`, grilli kelpaa myös nuotioksi, `STATION_NAME.grilli`).
  Grillin tavoiteteksti päivitetty. Vanhan tallennuksen nuotion 3. ruoka on yhä otettavissa (malli näyttää 2).
- **Poistu pelistä** (main.js `quitGame`, `QUIT`, index.html `#bQuit`, css `#quitScr`): päävalikon alin nappi. Jos peli on käynnissä eikä Tallenna nyt -nappia ole
  painettu tällä valikkokäynnillä → Tallenna ja poistu / Poistu tallentamatta / Peruuta; muuten varmistus. Selain sallii `window.close()`:n vain skriptin avaamille
  ikkunoille → muuten musiikki ja äänet pysähtyvät ja näytetään lopetusruutu "Peli on suljettu – voit sulkea välilehden" + Avaa peli uudelleen.
- **Olentojen uusiutuminen ulottuvuuksissa ja Hautakummussa** (dungeons.js `mobRespQueue`/`mobRespawnTick`, `flags.mq`): kuollut tavallinen olento jonoon
  alueittain; yksi kerrallaan, ensimmäinen palaa `MOB_RESP_T` 20 min kuoleman jälkeen, seuraava taas 20 min myöhemmin. Ei pomoja, ei Kalmon ylimystä
  (`MOB_RESP_NO`, sinetti/tarina), ei pesän murskaamisen tyhjentämiä paikkoja, ei pomon kutsumia tai pesän synnyttämiä. Alueella oltaessa olento syntyy paikalleen
  syntyanimaatiolla (ei alle 14 m pelaajasta – silloin 30 s myöhemmin).
- Tarkistusrivi v3.01 (toimintatestit: paikat, nopeus, palaminen, asemat, reseptit, poistu, jono). Kuvatarkistus: nuotion ja grillin ruoat, poistumisdialogi, lopetusruutu.

### v3.00 (korjaus – käyttäjän pyyntö)
- **Leirin halkopino:** rikottu pino jäi näkyviin haamuna ja sen läpi pystyi kävelemään (yhdistetty staattinen kopio, KORJAUKSET 74). Pino ja kuivausteline
  merkitty `noMerge`. Testattu kuvin: ennen, rikottaessa, yhdistämisen jälkeen ja tallennus + lataus. Tarkistusrivi v3.00.

### v2.99 (iso päivityslista 27 kohtaa + F-tarkastelun korjaukset – käyttäjän pyyntö)
Listan kohdat 4 (lämmin-ääni lämpimässä kodissa), 6–10 ja 13 (äänien käsittely, paikkamerkit ovi/ranta/viimeinen pomo, valikkotaustat) olivat jo
tehty (v2.67, v2.86) – ei tehty uudelleen. Tehty nyt:
- **Torjunta vain kilvellä:** `P.blocking` vaatii `equipped('shield')` (ennen naru/tyhjä käsi nosti käden ja torjui 30 %).
- **Halkopino irti palkista:** story.js `campPileSpot` valitsee paikan, joka ei osu istuinpalkkiin (jana, kääntyy leirin suunnan mukaan), telttaan,
  nuotioon, telineeseen, säkkiin eikä ämpäriin (ennen kiinteä siirtymä → osui palkkiin osalla kartoista).
- **Puukon ohje:** chattiin vain lyhyt muistutus (`KNIFE_INFO_MSG`), täysi ohje ylävinkissä numeroituina vaiheina (käyttäjä: pitkä rivi meni pelin yli).
- **1 Kuolema-arkku:** kivikehä, puuarkku rautavanteineen, riimukivi hehkuvin riimuin; Medium+ ja ylempänä (`SET.detail` high ja `mist` ≥ 1)
  majakka kuten pomon saaliissa (ydin, hehku, maarengas, kipinät; `graveFx`), muuten vanha pylväs.
- **2 Tulen vahinko 2×:** pelaaja `FIRE_DPS_P` 8 hp/s (ennen 4), olennot `FIRE_DPS_M` 10 (ennen 5); tulinuolen tieto päivittyy.
- **3/18 Uusiutuminen:** kivet ja malmisuonet samaan kohtaan `ORE_DAYS` 5 vuorokauden päästä (`n.respD`, päivälaskuri – nukkuminen kuluttaa
  vuorokauden; tallennus `[id,0,päiviä]`, vanha muoto muunnetaan), ei rakennusten (`nearBase`: kaikki osat, työpenkki 26 m, leirit) eikä
  löytöpaikkojen (`siteBlocked`) lähelle. Oksat ja marjat (`PICK_FAR`) uusiutuvat lähes samaan kohtaan vasta, kun pelaaja on ≥ ¼ kartan pituutta
  (`PICK_FAR_D` = HALF/2) poimintapaikasta; tarkistus kerran minuutissa pelatessa (`pickFarTick`), ei nukkuessa. Puiden säännöt tarkistettu
  (yöllä 100 m:n säteellä, ei rakennusten tai kohteiden päälle, `respawnNode`).
- **18 Arkkujen metallit:** maailman arkuissa kupari + kuparimalmi yhteensä ≤ `CHEST_CU` 2 ja rauta + rautamalmi ≤ `CHEST_FE` 3 (≈ 5 % resepteistä:
  kupariharkkoja tarvitaan ~48, rautaa ~71); ylijäämä vaihtuu tarvikkeisiin (`CHEST_FILL`). Vanhoissa tallennuksissa avaamattomat arkut rajataan
  latauksessa (`flags.wlCap`). Ulottuvuuksien arkut, tynnyrit ja pomojen saalis ennallaan.
- **11 Jahti:** loppuu 40 % nopeammin, kun pelaajaa ei näe (`CHASE_MEM` = 0,6 × `MOB_MEM` = 18 s).
- **12 Äänet:** `p/rakentaminen/ahjo_valmis` (ahjolla valmistus; puuttuessa tavallinen `valmistus`), `p/rakentaminen/sulatin_valmis` (3D uunilta,
  `smeltDone`). Paikkamerkit tehty.
- **14 Lokit:** tyynellä (tuuli < 4 m/s) päivällä rannalla välillä jaksoina `ranta/lokit` – lainaa uuden maailman intron lintuäänen
  (`AMB_ALIAS` 4. kenttä = etuliite `m`), `LOKKI_V` .35.
- **15:** kameran syöksyääni 1 s ennen paikalleen asettumista (intro t = 5 s, ennen 4 s).
- **16 Kaiku pelaajan äänissä** (`plRevAmt`, `PL_REV`): tunneleissa .55 (ennen .25), talossa .2 × sisätila, vuoristossa .08.
- **17 Pelottavat:** 10 % yössä; kahden valvotun yön jälkeen seuraavana yönä 90 % (`SCARY_MISS_CH`, ennen varmasti).
- **19 Hiidenkarhu:** kaataa myös aarnipuut, loikka 50 % pidemmälle samassa ajassa (`HK_LUNGE`: aloitusmatka ja nopeuskatto), lyö loikassa vain
  eteensä tai alleen.
- **20:** nilkkaääni yleisemmin (`FALL_ANKLE` .25 → .15 maksimiterveydestä). Puuttuvat äänet listattu vastauksessa.
- **21 Latausnäytön ääni:** oletus aina (`SET.ldSndM` 'all'); asetus: Aina / Ei pelin käynnistyksessä / Vain käynnistyksessä / Ei koskaan.
- **22 Kartan tuulinuoli:** terävä nuoli (kärki, kapea varsi, sulat, tumma ääriviiva, miter) pyöreän viivan tilalle.
- **23 Chatin ja ilmoitusten koko:** Asetukset › Ohjaus › HUD (`SET.chatScale` 60–160 %, `--chatK`, `#msgs zoom`), pitkät rivit rivittyvät.
- **24 Säteet ja linssiheijastus:** heijastus Medium+:sta ylöspäin (ennen vain Ultra); uusi `SET.raysQ` (1 Kevyt Medium–Medium+, 2 Tarkka High–High+,
  3 Paras Ultra = ennallaan): ¼/½ resoluutio, peittoluvun tiheys, peiton reagointinopeus (`RQ_K`, `RQ_SH`). Kertasiirto `SET._v` 8.
- **25 Vesiraja:** eläin pysähtyy ja rauhoittuu `SHORE_CALM` 3 s, kävelee sitten pois vedestä 3–5 s (ennen kääntyi 90° ja jäi juoksemaan rajaa).
- **26:** linnunlaulu −15 % (`BIRD_V`). **27:** kehittäjätyökalujen käyttöönotto vaatii salasanan `DEV_PW` 0606 (`devPwDialog`; `?dev=1` toimii yhä testeissä).
- **F-tarkastelun korjaukset** (käyttäjä: nykiminen, varsinkin paluu; KORJAUKSET 73): perusasennon palautus `inspectRestore`, aikapohjainen
  sekoitus (`INSP_IN` .55 s, `INSP_OUT` .8 s, smootherstep), F uudelleen ristiinhäivyttää (`INSP_XF` .7 s, myös pää), pään oma pehmennys.
  Animaatiot avainruuduin (`_ikf`). Uudet/villimmät: `pitka_huitoo` (pistot, viillot, takakäsi, ranteen pyöräytys), villit puukon pistot ja
  viillot, korkea heitto (puukko irti kädestä 1,1 s, 2¼ kierrosta, nappaus huitaisulla väärinpäin, `pose.fly`, ote `pose.g`), 10 % pyöräytysheittely
  (4 × 180°, käsi notkahtaa, `INSP_KNIFE_FLIP`). DEV-listassa vihje mille esineelle (`best`). Kesken heiton F ei keskeytä.
- **Puukkotemput lisää** (käyttäjä): 0,1 % pullonpyöritys (`puukko_pullo`, `INSP_KNIFE_BOTTLE`): puukko lappeellaan kämmenellä (`pose.spin`: kierto
  pystyakselin ympäri, keskikohta `INSP_KMID` kämmenen päällä, terä vaakaan `INSP_SFLAT`), vasen käsi antaa vauhtia (`pose.L`/`lw`, vasemman käden
  perusasento palautetaan kuten oikean), hidastuu pehmeästi (ω ∝ (1−u)²), pompautus ja kiinniotto oikein päin. Puolet 5 %:n heitoista on
  kolmen korkean heiton sarja (`puukko_heitto3`, korkeudet arvotaan `I.R`). Jokaisesta heitosta huitaisuääni `p/lyonnit/huitaisu` 70 %
  (`INSP_THROW_V`, myös pyöräytysheittelyn jokainen 180° ja pullonpyörityksen pompautus).
- **AFK ja esine kädessä** (käyttäjä, korjattu: rapsutus eikä venyttely; laajennettu kaikkiin esineisiin): AFK-eleiden pään/selän rapsutus (oikea käsi
  kurottaa taakse) jätetään pois, kun oikeassa kädessä on mikä tahansa esine (jousi on vasemmassa → ei koske); vain paljaalla kädellä koko AFK-animaatio. Venyttely säilyy. Tilalle arvotaan kerran jaksoa kohden `AFK_NOSTR_INSP` 30 % F-tarkastelu, muuten 70 %
  pelkkä hengitys ja pään pyörittely (player.js). Vasaralla tarkastelu sallitaan vain AFK:ssa (`inspectStart(null,{afk:1})`, F korjaa edelleen); vasara = raskas tyyppi.
- **Viimeiset säädöt** (käyttäjä): pullonpyörityksessä puukko 7 cm kämmenen yläpuolella (`INSP_SPIN_UP`, ennen 4,5 cm – näytti olevan käden sisässä);
  pienten heittojen (pyöräytysheittely, pullonpyörityksen pompautus) huitaisuääni 40 % (`INSP_THROW_VS`, −60 %), isot heitot 70 % (`INSP_THROW_V`).
- **F-vinkki** (käyttäjä): kun puukko otetaan käteen 10. kerran tutoriaalin ulkopuolella (`INSP_TIP_N`, `flags.knifeEqN`), kerran maailmaa kohti
  ylävinkki + lyhyt chat-muistutus F-tarkastelusta, myös että se toimii muillakin työkaluilla ja aseilla (`inspectTipTick`, `flags.fTip`).
- **Poistotarkastus ennen Mergeä:** main vs. haara – ylimmän tason nimet, ITEMS 72, PIECES 66, MOBDEF 26, RECIPES 37, ACH/GOALS 47, QUESTS 26, NODE 17,
  äänimanifesti ja tarkistusrivit (358 → 363) ennallaan; ainoa poisto `SET.ldSnd` (korvattu tarkoituksella `ldSndM`:llä). Jokainen poistettu koodirivi tarkistettu.
- **AFK-lähitarkastelu** (käyttäjä): kun AFK-animaatio alkaa (P.afkT > 3) ja oikeassa kädessä on esine, arvotaan kerran AFK-jaksoa kohden 10 %
  (`INSP_AFK_P`): puolet heti AFK:n alussa, puolet 5–10 s AFK-animaation jälkeen; animaatio = tyypin lähikatselu (`INSP_CLOSE`, `inspectAfkTick`).
- Tarkistusrivi v2.99 + päivitetyt (v2.40, v2.59, v2.67, v2.84, v2.85, v2.97).

### v2.98 (F-tarkastelu, hylätyn leirin korjaukset, puukon tiedot – käyttäjän pyyntö)
- **F-tarkastelu (uusi js/inspect.js, ladataan resin.js:n jälkeen):** F (korjaa-näppäin) tarkastelee oikean käden esinettä, kun vasara ei ole kädessä
  (vasara → korjaus kuten ennen; jousi on vasemmassa kädessä → ei tarkastelua). `INSP_ANIMS` 11 kpl: pitkät (`INSP_TYPE` long: miekat, keihäs, lapio,
  kuokka) terän katselu / pituuden katselu / pistokoe; raskaat (kirveet, hakut, nuija) terän tarkastus / painon punnitus / hidas heilautus; pienet
  (kulho, tyhjä käsi ym.) lähikatselu pään lähellä / käsi ojennettuna / lähelle ja kauas; puukko (knife) saa pienten lisäksi pistot ja 5 %:lla
  (`INSP_KNIFE_THROW`) heiton: puukko heitetään 1¼ kierrosta, otetaan kiinni väärinpäin (terä alas), sivu- ja yläpisto, käännetään takaisin.
  Tekniikka: `inspectPose` (player.js bow-rivin jälkeen, ennen `limbCapture`) vie käden IK:lla (`armIK`, `_poleR`) kehon koordinaatteihin annettuun
  pisteeseen (−x = oikea, +z = eteen) ja asettaa käden kvaternion suoraan esineen suunnasta (`d`) + kierto akselin ympäri (`s`, hidas ±) + kääntö (`f`);
  pää kääntyy esineen keskikohtaa kohti (yaw ±0,75, pitch −0,35…0,7). Sekoitus `INS.k` (sisään ~3,2/s, ulos ~2,6/s) → käsi palaa pehmeästi.
  Pisteet valittu niin, ettei esine mene vartalon tai pään sisään (kuvatarkistus kaikista 11:stä sivulta ja etuviistosta). Keskeytys `inspectTick`:
  lyönti, hiiren napit, jousi, torjunta, kaiverrus, E (`interact`), esineen vaihto (`heldId`), uinti, kuolema. F uudestaan = uusi satunnainen animaatio.
- **Ääni:** process_sounds.py `P_PARTS` osa 4 `extra` (Extra – F-tarkastelu): `sounds/extra/raw/f_ihmettely/wow.mp3`, `mmm.mp3` (paikkamerkit,
  avaimet `p/f_ihmettely/…`, lista `sounds/extra/AANILISTA_OSA4.csv`). Kun tarkastelu on kestänyt 2 s (`INSP_SND_T`), 30 % (`INSP_SND_P`) wow tai mmm kerran.
- **Uusi esine:** state.js `invAdd` merkitsee `P.newItem={id,t}` (kädessä pidettävät, ei haarniska/kilpi/jousi/toinen käsi, `playTime > 5`). Jos se on oikeassa
  kädessä alle 2 min (`INSP_NEW_T`) ja pelaaja on AFK yli 4 s (`INSP_AFK_T`, `P.afkT`), hahmo tarkastelee sitä kerran itsestään ja ääni soi varmasti.
- **DEV Ä:** alaosassa "Tarkasteluanimaatiot (F)" – napista valikko sulkeutuu ja animaatio alkaa 0,2 s kuluttua.
- **Hylätty leiri / teltta:** teltta isompi `TENT` 3,2 × 2,6 × 3,2 m (ennen 2,6 × 2,2 × 2,8). Törmäys: kangas portaittain sivuilla (|x| ≥ `TENT_IN` 0,72),
  takapääty, ja sisällä matala katto `crouch`-laatikkona (minY `TENT_CEIL` 1,55): seisova pelaaja ei mahdu sisään, kyykyssä mahtuu (pelaajan törmäyskorkeus
  kyykyssä 1,5 m, collision.js `COL_CROUCH` ohittaa crouch-laatikot). Teltassa (`tentCeil`, tarkka teltan koordinaateissa) `P.inTent` → pakotettu kyykky,
  ei hyppyä, olennot eivät näe kuin alle 2,5 m:stä (`TENT_SEE`, ai.js `m.los`). Sade: katto- ja suojakartta (`COVER`, `sheltered`) toimivat kankaan alla.
  Edessä A-tolpat (ennen tolppa keskellä oviaukkoa). Vinossa (45°) asennossa laatikot pilkotaan tarkemmin: `PIECES.teltta.fine` 0,12 m ja sängylle ruudukko
  `fine2` 0,28 m (pieces.js `worldBoxes`), muuten vino laatikko paisuu ja tukkii oviaukon. Leirin sänky siirretty teltan takaosaan (`CAMP_BED_Z` −0,55;
  vanhoissa tallennuksissa `campSync` siirtää), jotta oviaukon puolelle jää kyykkytilaa.
- **Leirin esineet:** halkopino kiinteä (laatikko) ja kirveellä rikottava: `CAMP_PILE_HP` 60 (osuma kuten tukkiin 5 + 4·chop), tukit katoavat vähitellen,
  lopuksi 20 puuta (`CAMP_PILE_WOOD`). Kuivausteline: tolpat kiinteitä, E "Ota taljat kuivaustelineestä" kerran → satunnaisesti 3 nahkaa / naru / nahkavaatteet
  (`CAMP_RACK_LOOT`). Ämpäri kiinteä. Tila `flags.campX` (`pile:<k>` = jäljellä oleva kestävyys, `rack:<k>`). Interaktiolle uusi `off()` (actions.js `findInteract`).
- **Leirin nuotio** on tavallinen tuli: `data.camp=1` → ei paistoa (`pieceLabel`, `fireInteract`); vanhoissa tallennuksissa merkitään latauksessa (`campSync`).
  (Tavallinen oma nuotio paistaa edelleen kuten ennen.)
- **Repun tiedot:** puukko (pihkan keräys, pihkapuut, 10–50 pihkaa/puu, laadun nopeus ★2 +10 % / ★3 +20 %), kulho, vesikulho, naru (ui.js `itemProps`).
- Tarkistusrivit v2.98 (F-tarkastelu, leiri). Testattu Playwrightilla: kyykyssä sisään (vinossakin teltassa), seisten ei; pakotettu kyykky; susi ei näe
  teltassa 4,6 m:stä mutta näkee ulkona; halkopino 7 iskua → 20 puuta; teline; nuotio ei paista; tallennus + lataus säilyttää tilat.

### v2.97 (pihkapuun tuntomerkki ja puukon ohje – käyttäjän pyyntö)
- Pihkapuun kellertävät pihkavalumat 10 % kirkkaammat: `RES_MAT.hint` 0x9a7a38 → 0xa9863e.
- Ensimmäisestä puukosta ohje 2 s viiveellä (`KNIFE_INFO_DELAY`): chattiin ja vinkkilaatikkoon (`tipEl`, 14 s) – pihkaiset puut ovat osa männyistä ja kuusista,
  tunnistus kellertävistä valumista, kaiverrus E:llä puukko kädessä, kulho narulla. Kerran maailmaa kohti (`flags.knifeInfo`); näkyy kaikille (ei vain
  opastusmaailmassa, toisin kuin `TIPS`). resin.js `knifeInfoTick`. Tarkistusrivi v2.97.

### v2.96 (pihkakuvio puun mukana, kulhon täyttö, DEV-valikon elävät arvot – käyttäjän pyyntö)
- **Huojunta:** resin.js `resinSwayTick` (joka ruutu) laskee saman siirtymän kuin puiden varjostin (resources.js `treeMat`, `SWAY`: vain paikallisen korkeuden
  1,5 yläpuolella) kuvion keskikorkeudella → kuvio, kulho ja naru pysyvät rungossa myrskyssäkin. Isoilla puilla kuvio on huojunnan alapuolella (siirtymä 0).
- **Kaatuminen:** `resinKilled` siirtää näkymän talteen (`RES.fallen`), state.js `fallTree` → `resinFallAttach` liittää sen kaatuvaan puuhun (`g.attach`) → kaatuu mukana;
  resources.js `spawnLogs` → `resinLogMark`: ensimmäiseen tukkiin tumma läiskä (`logPatch`, 0x3a2414) kaiverruksen kohdalle ja suuntaan. Talteen jääneet siivotaan 30 s:ssa.
- **Ulkoasu:** urat himmeämmät (`RES_MAT.groove` 0xbf9e72, pihkaiset 0xb8893c), kuorittu alue 0x8a5028. Kulhon täyttö = kulhossa oleva pihka / puun koko pihkamäärä
  (`eCap`): täysi puu → kulho täynnä keltaista (0xe8b23a) oransseine juovineen (`fillO` 0xd9802a); täyttö on nyt kiinteä kartio (ei pelkkä levy).
- **DEV-valikko (Ä):** ui.js `devLiveTick` (main.js `update`, 5×/s): kellon liukusäädin ja aika, terveys, kylläisyys, sää, nopeudet ja isot kytkimet seuraavat peliä;
  juuri vedettävää liukusäädintä (`sldDrag`) ei siirretä. Tarkistusrivi v2.96.

### v2.95 (pihka puun koon mukaan, kaadon pihka, välkkyvät pinnat – käyttäjän pyyntö)
- **Pihkapuun määrä koon mukaan:** resin.js `resinCap(n)` = 10 + 40 × (koko − 0,75) / (2,0 − 0,75), eli pienin pihkapuu 10, suurin 50; tallentuu kaiverrusta
  aloitettaessa `e.cap` (vanhat tallennukset `eCap` → 20). Kaikki valuvat edelleen tunnissa (`RESIN_T`), joten iso puu valuu nopeammin. Puukon ja kulhon tekstit päivitetty.
- **Pihka kaadosta:** resources.js `fellResin(n)`: vain lajin suurimmasta neljänneksestä (`fellBigS`, koko ≥ lajin 75 %:n kvantiili, `FELL_BIG_Q`), enintään 1,
  todennäköisyys `FELL_RESIN_P` .25 (ennen 0–2 × koko × 80 %). Koskee kuusta, mäntyä ja aarnipuuta.
- **Välkkyvät mallipinnat** (analyysi: samassa tasossa olevat eriväriset kolmiot, välillä alle 3 mm; v2.94:n jälkeinen tarkistus): korjattu
  kengänpohjat (säärilahje 8 mm saappaan sisään, models.js `mkLeg`), vasaran päätylevyt (4 mm ulommas), nuijan kahvan kääre (5 mm), soihdun liekkikartioiden pohjat,
  kuparipanssarin solki ja vyö (solki matalampi, vyö 4 mm korkeampi; myös rautapanssarin vyö), hiidenpanssarin hehkuvat saumat (4 mm eteen, 3 mm alemmas),
  nahka-/karhuasun säärikääre (ei enää turkisrenkaan kohdalla), vyön nahkapussin kansi (5,5 mm eteen). Jäljelle jäi vain 1–3 mm:n välejä, jotka ovat toisen osan
  sisällä piilossa (puukilven lautarajat, vöiden pussinhihnat). Samanväriset päällekkäisyydet (metallikilven ristitangot) jätettiin. Tarkistusrivi v2.95.

### v2.94 (polttoaineet ja sulatusuuni – käyttäjän pyyntö)
- Jokainen polttoaine lämmittää 1,5× kauemmin: pieces.js `FUEL_K` 1.5 → `TORCH_FUEL` pihka 270 s, puu 135 s, hiili 1350 s (enintään `TORCH_CAP` 60 min ennallaan);
  `FIRE_UNIT` 67,5 s (nuotio/grilli: puu 67,5 s, pihka 2 min 15 s, hiili 11 min 15 s; `FUEL_MAX` 40 yksikköä = 45 min); rakennettu seinäsoihtu 22,5 min, seisova 7,5 min;
  käsisoihtu `TORCH_T` 405 s (★3 810 s), pihka +4,5 min. Pihkapuun 20 pihkaa pitää nyt seinäsoihtua 90 min.
- Sulatusuuni: `SMELT_WOOD` 2 puuta per sulatus (kupari, rauta, lasi); hiili = 10 puuta = 5 sulatusta. Tarkistusrivi v2.94; vanhat rivit päivitetty.

### v2.93 (DEV: maailman ja pelin ajan nopeus – käyttäjän pyyntö)
- Ä-valikko › **Maailman nopeus** 0,5 / 1 / 2 / 4 / 16 / 30× (`WSPD`, `DEVF.spd`): koko peli nopeutuu – main.js `worldStep` jakaa päivityksen enintään
  `WSPD_STEP` 0,05 s askeliin, enintään `WSPD_MAX` 14 askelta/ruutu (heikolla koneella 30× voi jäädä vajaaksi). Myös tauon "Käynnissä"-tila.
- Ä-valikko › **Pelin ajan nopeus** (sama valinta, `DEVF.tspd`, `timeSpd`): vain kello ja siihen sidottu – `update`:n `td = dt × timeSpd()`: vuorokausi (`dayT`),
  sään vaihtuminen (`weather.until` lyhenee), `survival(td)` (nälkä, tehosteet, kodin lämmön ajastimet), `updateStations(td)` (tulet, soihdut, ruoka, sulatus),
  `resinTick(dt,td)` (pihkan kertymä ja hiipuminen; kaiverrus normaalisti), käsisoihdun polttoaine. Liike, olennot, animaatiot ja `playTime` normaalisti
  (siksi resurssien uusiutuminen `respawnAt`/`playTime` ei nopeudu). Molemmat alkavat aina 1× (ei tallennu). Tarkistusrivit v2.93.

### v2.92 (resurssien tasapaino – käyttäjän pyyntö)
- Puut antavat 10 % enemmän puuta: `WOOD_K` 1.1 (resources.js `dropScale`, satunnainen pyöristys), koskee kaatuneen pikkupuun pudotuksia (state.js) ja tukin pilkkomista
  (actions.js), myös tervaspuuta. Pihkaa puun kaatamisesta 20 % epätodennäköisemmin: jokainen pihka pudotetaan 80 %:n todennäköisyydellä (`RESIN_DROP_K`).
- Oksia ja irtokiviä maassa 20 % harvemmin: `THIN_K` .2 / `THIN_T` {oksa, kivikasa}. Päätös: solmuja EI jätetä luomatta (se siirtäisi solmujen tunnisteita →
  vanhat tallennukset ja pihkapuut menisivät sekaisin), vaan osa merkitään pysyvästi poissa oleviksi (`thinNode`: `n.thin`, ei näy, `respawnAt` ∞, ei tallennu,
  `restoreNode` pitää poissa). Valinta `thinHash(id)` seedin mukaan. Tarkistusrivi v2.92.

### v2.91 (puukko ja pihkankeräys – käyttäjän suunnitelma ja 5 vastausta)
- **Vastaukset:** (1) kaikki palavat samalla fysiikalla, soihdut 2× pidempään samalla polttoaineella; (2) palaessa vesikulho kaatuu päälle, muuten juodaan;
  kulho rakennetaan ja nimi vaihtuu Vesikulho ↔ Kulho; (3) irrotettaessa kulho ja naru palaavat; (4) pihkapuun löytää vain läheltä: ei ilmoituksia, E-ohje vasta
  aivan rungon vieressä, ainoa tuntomerkki hillitty kellertävä pinta; 3 % männyistä ja kuusista + ainakin yksi aloituksen lähellä; (5) puukkohiisi: kovempi isku,
  kantama hyvin pieni.
- **Uusi tiedosto `js/resin.js`** (latausjärjestys actions.js:n jälkeen). Arvot: `RESIN_P` .03, `RESIN_MIN_S` .75, `RESIN_MAX` 20, `RESIN_T` 3600 s, `RESIN_FADE` 120 s,
  `CARVE_T` 10 s, `RESIN_G_R` 80 m, nopeus `resinFlowK` (taso 2 ×1,1, taso 3 ×1,2), XP: kuvio 25, pihka 4 kpl:lta. Tila `flags.resin[n.id]` = {c kaiverrus 0–1, a pinnan kulma,
  q puukon taso, b kulho kiinni, acc kulhossa, tot valunut yhteensä, fade, done}; `flags.resinG` taattu puu (−1 = 3 % osui jo lähelle). Ei tallennusmuodon nostoa (flags tallentuu).
- **Kytkennät:** actions.js `onPrimary` (kulho → `bowlUse`), `findInteract` (`resinConsider`), `interact` (`resinInteract`, ilman kohdetta `resinNoTarget`);
  resources.js `killNode` → `resinKilled`; environment.js myrsky `n._storm`, vatsakipu `P.vatsaFast` (5×); main.js `resinTick`; player.js `carvePose`;
  state.js `equipGroup` + `bowl`; mobs.js `HIISI_KNIFE` .2 (def-kopio: dmg ×1,5, range .9, cd ×.85, `knife`).
- **Polttoaineet:** pieces.js `FIRE_UNIT` 45 (ennen 90), `FIRE_FUEL` {puu 1, pihka 2, hiili 10}, `TORCH_FUEL` {pihka 180, puu 90, hiili 900}, `TORCH_CAP` 3600;
  actions.js `torchFuelAdd` korvaa soihtujen vanhat säännöt; `TORCH_T` 120 → 270, käsisoihdun pihka +60 → +180 s. Sulatusuuni ennallaan (1 puu / sulatus, ei aikaan perustuva).
- **Äänet (paikkamerkit, pelaaja_2_toiminnot/kaytto):** `kaiverrus`, `kulho_taytto`, `vesi_kaato`, `kulho_kiinni`; juominen käyttää olemassa olevaa `juominen`.
- Testit: pihkapuita 3,24 % (2654 kelvollisesta 86), lähin 75 m aloituksesta; kaiverrus 4 s = 40 %, keskeytys ja jatko; 10 min = 3,33 pihkaa; myrsky pudottaa 3 esinettä;
  vatsakipu 5×; puukkohiisiä 21 %/200. Tarkistusrivi v2.91, vanhat rivit soihtu 270 s / ★3 540 s.
- **Ideajono:** puukolla voisi myöhemmin vuolla (esim. nuolten varret) – ei tehty.

### v2.90 (sade talon sisällä – käyttäjän palaute)
- Syy: pisaran pysähtymiskorkeus (`roofTopAt`) laskettiin vain syntykohdasta; tuuli kuljettaa pisaraa putoamisen aikana (myrskyssä metrejä) → seinän läpi sisälle;
  kattopalojen saumat; lumi pysähtyi vain maastoon (satoi kattojen läpi).
- Korjaus: suojakartta `COVER` (environment.js `coverBuild`/`coverTick`/`coverH`): 52 m alue kameran ympärillä, 0,4 m ruudut, rakennusosien laatikoiden korkein kohta
  laajennettuna `COVER_PAD` 0,2 m; päivitys 0,5 s välein tai kameran siirtyessä 6 m. Sadepisaran molemmat päät ja lumihiutale tarkistetaan joka ruudulla.
- Testi (2×2-talo, kamera sisällä, 4 tuulensuuntaa, 240 ruutua): sade sisällä ennen 32–83 → 0, lumi 238 → 0; ulkona sataa ennallaan. Tarkistusrivi v2.90.
- Sivuvaikutus: seinän ulkopuolella sade loppuu ~0,2–0,6 m ennen seinää (varmuusvara), ei näkyvä sateessa.

### v2.89 (latausnäytön ääni – käyttäjän pyyntö)
- Latausnäytön `lataus_valmis` −20 %: boot.js `BS_EVK` (tapahtumakohtainen kerroin `__bootSnd`:ssä, `lataus_valmis: .8`). Tarkistusrivi v2.89.

### v2.88 (ovet, kodin lämpö, maanmuokkauksen sauma, kamera, raajojen törmäys – käyttäjän palaute)
- **Ovet:** puuoven avausääni −30 %, muut oven äänet −10 % (`DOOR_V`, pieces.js `doorSnd`). Tulkinta: "muissa" = narina, kiinni ja rauta-/kivioven avaus.
  Kahvat olivat olemassa, mutta `DET` (piilossa ilman rakennusten yksityiskohtia) ja liian tummat (0x3a3a3a) → nyt aina näkyvissä, 0x6e6152, kilpi + varret + vetoripa molemmin puolin.
- **Kodin lämpö:** vika toistettiin: talo + seinärivi 5 m päässä, koko seinä pois → vanha `HOME.inside` true. Nyt säteen reitti katon alla seinään asti (`HOME_ROOF_STEP` 2 m).
- **Maanmuokkauksen pisteviiva:** rasterointiaukot karkean maaston ja tarkan laikun saumassa (KORJAUKSET 71); `FT_SEAM` 0,04 m. Kuvavertailu ennen/jälkeen: viiva poissa.
- **Kamera:** `CAM_GAP` 0,22, `CAM_R` 0,2 (sivut, ylös, alas), olkasiirtymä `camSO` lyhenee seinällä, `CAM_MIN` 0,1; korkeuden seuranta 14 → 12,6 (10 % pehmeämpi).
  Testi 40 kulmaa seinän vieressä: kamera seinän sisällä 6/40 → 0/40 (lähin 0,16 m).
- **Raajojen törmäys (käyttäjän lisäpyyntö):** `limbCapture`/`limbPush`/`limbPen`/`armWorldClear` (player.js). Testi seinää kohti: ennen kyykyssä polvi 10 cm ja kyynärpää 9 cm
  seinän sisällä, nyt kaikki raajat ≥ 6 cm ulkopuolella; ovesta pääsee läpi seisten ja kyykyssä. Kyykyssä pelaaja jää ~0,66 m seinästä (polvet).
- Tarkistusrivi v2.88. Huom.: uudessa pelissä (aloitusasento) kädet ovat jopa 0,9 m vartalosta – siksi `LIMB_ARM_R` 0,6 + kyynärpään koukistus eikä työntöä koko matkalta.

### v2.87 (äänierä – oven äänet, ranta, alastulo; käyttäjän ohjeet)
- **Uudet äänet:** `kaytto/ovi_avaus`, `ovi_kiinni`, `ovi_narina` + `ovi_narina_1`, `ranta/aallot_rauhallinen` (43 s), `ranta/aallot_kovat` (79 s); vaihdettu `askeleet/alastulo`.
- **Narina keskeltä (käyttäjä: "leikkaa narina audion keskeltä ilman alkuosaa"):** työkalu `MID_EV = {'ovi_narina': 0.85}` → pätkä raa'an keskeltä
  (narina 2,5 s → 0,82–1,67 s; narina_1 5 s → 2,06–2,91 s), profiili `T_PROF['ovi_narina']` (0,85 s, häivytys 0,25 s, −24 LUFS). Pelin kääntyminen 0,6 s.
- **Avaus ja kiinni alkavat iskusta:** `ATTACK_EV` + `attack_start` (5 ms RMS-ikkunat ylipäästön JÄLKEEN, ensimmäinen ikkuna 8 dB:n sisällä voimakkaimmasta, 4 ms ennen).
  Huomio: avauksen raa'an alun 0,2 s oli lähes pelkkää infrabassoa (alle 40 Hz) – tavallinen −48 dB:n leikkaus ei poistanut sitä, joten kuuluva salpa alkoi
  0,2 s myöhässä. Nyt avaus 1,25 → 1,01 s. Kiinni alkoi jo ensimmäisestä kosketuksesta (0,34 s, ei muutosta).
- **Ranta-aallot:** silmukan sauma 0,25 → 3 s (`LOOP_XF`), pituudet 40 s / 57 s (raja 60 s).
- Tarkistusrivi v2.87 (manifesti: narina alle 1 s keskeltä, iskuversiot, aaltojen sauma). Pelikoodi ei muuttunut (vain työkalu ja äänidata).
- Työkalun HUOM-rivit ennallaan (vanhat tuplatiedostot ja isot vahvistukset); uusissa äänissä ei huomautettavaa.

### Käyttäjänimen vaihto (vain dokumentit ja linkit, ei versionostoa – v2.86 jälkeen)
- GitHub-käyttäjä `erboiyprogamer-source` → `EricStudios`. README:n pelilinkki, CLAUDE.md:n Julkaisu-osio ja Pysyvät päätökset päivitetty uusiin osoitteisiin.
  Uusia ääniä ei ollut v2.86:n jälkeen (tarkistettu `origin/main` 52861ef). Pelikoodi ei muuttunut.

### Äänilistan merkinnät (vain työkalu ja dokumentit, ei versionostoa)
- `tools/process_sounds.py` tuottaa AANILISTA.md:hen roolit varaääniketjusta (`VARAANI`): 💎 = juuri (lainaajia, ei lainaa itse), ⭐ = väli
  (lainaa itse ja muut lainaavat siltä), ei merkkiä = vain lainaa. Luku merkin perässä = kaikki lainaajat ketju mukaan lukien; vasemman
  sarakkeen rivi `lainaavat: …` (suorat ensin, ketjun kautta tulevat "via X"). Selite taulukoiden alussa. Nykyiset (v1.95): 💎 susi (6), aarnihirviö (4),
  hirvi (3), karju (2), kalmo (1), karhu (1), sammalhiisi (1); ⭐ peura, kettu, ilves, kalmanvartija (1 kukin); kalmon ylimys ja hiidenhirvi vain lainaavat.
  Metsolla ei ole varaääntä (ei merkkiä, ei lainaa).

### v2.86 (äänierä – käyttäjän äänet + käsittelyohjeet)
- **Uudet äänet (25):** luonto (heinäsirkat, linnunlaulu 10 min + _1 22 s + _2 109 s, puiden humina 148 s), salama ×3 (11 / 16 / 62 s), valikko (taustat ahjo,
  leiri 2 min 16 s, myrsky = sama tiedosto kuin salama; uusi maailma: kamera laskeutuu, linnut, pilvet, tuuli; riimusiirtymä, lataus valmis), pelaaja
  (alastulo, putoamisen tömähdys, sukellus + _1, arkku kiinni, kuolema_2, nilkka), satunnainen_routaluola_2. HUOM: tausta_leiri +14,2 dB (hiljainen raaka).
- **Käsittelysäännöt** (tools/process_sounds.py):
  - Heinäsirkat `SPLIT_EV` (win 0,025, pre 3 = lyhyet tauot): 8 yksittäistä siritystä (~0,23 s); tasaus huipun mukaan `PEAK_EV` −9 dBFS (LUFS ei toimi
    alle 0,4 s:n pätkille, KORJAUKSET 70), ei alun leikkausta (pätkä alkaa jo nousukohdasta).
  - Puiden humina `CHUNK_EV`: 6 tasavälistä 22 s pätkää, 3 s loppuhäivytys.
  - Linnunlaulu `WHOLE_LOOP` (kokonaisena, ei leikkausta).
  - Salama ja valikon myrsky `NOCUT_EV`: koko kaiku säilyy (ei loppuleikkausta, ei pituusrajaa), alusta vain alle −60 dB:n osuus.
  - Valikon leiri kokonaisena (900 s raja).
- **Toisto** (audio.js):
  - Pitkät äänet (yli `SND_LONG` 60 s) suoratoistona (`sndStream`: <audio> → MediaElementSource; ei purkua muistiin, ei esilatausta `ambLoad`/`mLoad`).
  - Linnunlaulu: 10 min ääni soi koko päivän yhtenä jaksona satunnaisesta kohdasta (vähintään `BIRD_DAY` 420 s jäljellä), häivytys `BIRD_FADE` 10 s;
    muut versiot `luonto/linnunlaulu_lisa` hiljaisina satunnaisina jaksoina (`AMB_ALIAS`, `BIRD_EXTRA_V` .55).
  - Heinäsirkat omassa rytmissään (`cricketTick`): 2 sirkkaa eri suunnissa ja tahdissa (0,42–0,58 s), 5–18 siritystä + 1–5 s tauko, öisin natEp-jaksoina.
  - Puiden humina (`humTick`): satunnainen pätkä hiljaa (`HUM_V` .6) 5 s sisään- ja 6 s ulosliu'ulla, välissä 3–15 s.
- **Valikkotaustat** (menubg.js `mbgSndTick`, audio.js `mbgVoice`/`mbgLong`/`mbgChirps`):
  - Öinen leiri: nuotioääni koko kuvan ajan + satunnaisesti muutama hiljainen siritys.
  - Ahjo yöllä: alasimen isku kuvan iskun tahdissa (`MBG.ahjoHit`, 75 %), kaukainen alipäästö + kaiku.
  - Myrsky: satunnainen 2,5–6 s pätkä kaukaa.
  - Kaikki hyvin hiljaa; asetus Äänet › "Päävalikon taustakuvien äänet" (`SET.menuBgSnd`).
- **Paikkamerkit ja niiden toisto:**
  - Ovi `kaytto/ovi_avaus` (heti), `ovi_narina` (kääntymisen ajan, avatessa ja sulkiessa), `ovi_kiinni` (sulkemisanimaation lopussa) – `doorSnd` pieces.js, 3D.
  - Ranta `ranta/aallot_rauhallinen` ja `ranta/aallot_kovat` (silmukat): `shoreK` (rannan raja alle `SHORE_R` 28 m), tuulella/myrskyssä kovat,
    kamera veden alla 20 %.
  - Musiikki `ulottuvuudet/vartija_puolivali` (Kalmanvartija alle 50 % → konteksti 'vboss', toistuu 2 s tauolla `MUC.VB_GAP` kuolemaan asti tai kunnes
    taistelu keskeytyy) ja `vartija_kuolema` (pomo alkaa kuolla → 'vend', soi kerran loppuun). main.js `musicCtx`/`MUS_FB`, boot.js `muType` 'once', `__mus.has`.
- Tarkistusrivi v2.86; v2.53-rivi päivitetty (alasin iskun tahdissa).

### v2.85 (kilven pito – käyttäjän pyyntö)
- Torjunta (hiiren oikea, `P.blocking`) kuluttaa kestävyyttä `SHIELD_STAM` 1/s, eikä kestävyys palaudu pidon aikana (`stamDelay` ≥ 0,4 s).
  Kestävyys 0 → kilpi laskeutuu ja ilmoitus kerran "Olet uupunut – kilpi on liian raskas pidettäväksi." (`P.shTired`); kilpeä voi nostaa uudelleen,
  kun kestävyyttä on `SHIELD_REST` 20. DEV-kestävyys ja sisujuoma ohittavat. Tarkistusrivi v2.85.

### v2.84 (tulen äänet, sulatusuuni, pelottavat – käyttäjän pyyntö)
- **Tulen ääni valonlähteille** (audio.js `fireSndTick`, kutsu `tgTick`): lainattu olentojen palamisääni (`t/yhteiset/palaminen`, 3D-silmukka, satunnainen
  aloituskohta). Lähteet: nuotio, grillinuotio, käynnissä oleva sulatusuuni (`p.light.on()`), soihdut (`isTorch`: seisova, kivinen pylväs, seinäsoihtu)
  ja Hautakummun/ulottuvuuksien liekit (`FLAMES`, sama tila `curDim`). Enintään `FIRE_MAX` 2 yhtä aikaa: lähimmät painotettuna (etäisyys / √voimakkuus).
  Voimakkuus `FIRE_V`: nuotio .9 (kovin), grilli .8, sulatin .55, soihdut/liekit .35; kuuluvuus `FIRE_R` 24/22/16/12 m; sävel soihdut 1,12, sulatin .85.
  Silmukat merkitään `stat` → `tgTick` ei pysäytä niitä olentojen silmukoina. Valinta 0,5 s välein, poistuva häipyy.
- **Sulatusuuni:** sammuneena tulisuu on musta (`SMELT_DARK`), ennen se katosi kokonaan (umpinainen kivikasa).
- **Pelottavat eläinvariantit** (`nightRoll`, ai.js): `flags.missN` = peräkkäiset yöt ilman unta sängyssä (ennen 0/1). `SCARY_MISS` 2 → seuraavana yönä
  varmasti; muuten `SCARY_CH` 10 % yössä (vuorten 20 % ja "yksi valvottu yö = varmasti" poistettu). Laskuri nollautuu unesta tai kun pelottava tulee.
  Testi: nukkunut 10,5 %, 1 valvottu 7,5 %, 2 valvottua 100 %.
- Tarkistusrivi v2.84.

### v2.83 (kodin lämpö, valikon äänet, kiviversiot – käyttäjän palaute ja analyysi)
- **Analyysi (testattu oikealla talolla):** suljettu talo, lämmönlähteet (nuotio, seinäsoihtu, seisova soihtu), ovi auki 20 s, sammunut lähde 30 s,
  hiipuminen ulkona 20 s ja aukkoikkuna toimivat. Viat: (1) alle 1 m seinästä talo ei tunnistunut (katon tarkistus ±1 m meni seinän ulkopuolelle),
  1×1-mökki toimi vain keskellä; (2) säde eteni 0,15 m askelin ja hyppäsi vinossa ohuen ovilevyn (0,12 m) yli → "hiipuu" sisällä; (3) märkä pelaaja
  kylmettyi Lämpimässä kodissa (vain nuotio < 5,5 m lämmitti); (4) lyhyt katkos nollasi lämmönlähteen 5 s:n laskurin.
- **Korjaukset** (environment.js): katto tarkistetaan enintään 1 m mutta vain talon sisältä (`homeEdge` − 0,35 m); `HOME_PAD` 0,08 m laajentaa
  osien laatikoita säteelle; hystereesi `H.miss` (talo "avoin" vasta 2 peräkkäisellä tarkistuksella = 1 s); lämmönlähde kelpaa myös näköyhteydellä
  (`homeLos`: vain seinät/ovet/ikkunat estävät, huonekalut eivät); `warmHome` (Lämmin koti, ovi kiinni) estää kylmettymisen ja kuivattaa 5×;
  lämpölaskuri säilyy hiipumisen ajan. Testi: 2×2-talon lattia 0,25 m välein 289/289 sisällä, 6/6 ulkopistettä ulkona, 1×1-mökki kaikkialla.
- **Valikossa pelin äänet häipyvät** (audio.js `gameSndTick`, väylä `SBUS.m`): kaikki pelin äänet (olennot, pelaaja ja silmukat kuten syke, sää,
  ilmoitukset) häipyvät ~0,8 s:ssa valikossa/tauolla (state 'menu'/'paused') ja palaavat ~0,6 s:ssa; silmukat jatkuvat samasta kohdasta. Valikon
  taustakuvien ja alkulennon taustaäänet kulkevat valikon väylää (`mSnd` `o.menu`), joten ne eivät mykisty. Ennen sydämen syke kuului päävalikkoon.
- **Kiviversiot:** Kivimuuri (`kiviaita`, base aita, kivi 6, hp 600, mobProof) ja Kivinen soihtupylväs (`kivisoihtu`, base soihtuteline, kivi 3 + pihka 1,
  hp 200). Soihtujen tunnistus yhteiseksi `isTorch(t)` (valo, polttoaine, tallennus, kodin lämpö, eläinten pelko, uudelleensytytys).
  Kiviarkku ja kivitynnyri olivat jo (Kivi-välilehti); nyt niissä on 2 paikkaa enemmän kuin puuversiossa: kiviarkku 18 (arkku 16), kivitynnyri 14
  (tynnyri 12). Laajennuksia enintään 2 (`STORE_UP`, kumpikin +8): maksimi arkku 32 / kiviarkku 34, tynnyri 28 / kivitynnyri 30. Työpisteet ovat jo kiveä; sängylle, teltalle ja matolle ei kiviversiota.
- Tarkistusrivi v2.83.

### v2.82 (rakennusvinkki, vinkit kerran – käyttäjän pyyntö)
- Uusi kertavinkki `rakennusG` (tutorial.js `TIPS`): kun vasara on kädessä ja osia on rakennettu ≥ 3, vinkki kertoo G:n kohdistustilat
  (ruudukko → 1 m → puoli → 3D → vapaa → reuna → jatko) ja korostaa "G: vapaa" ja "jatko".
- **Vinkit kerran pelaajalle:** nähdyt vinkit muistetaan kaikkien maailmojen yli (`localStorage.hiidenmaa_tipseen`, `tipSeenG`/`tipSeenSet`), joten
  opastuksen jo käynyt ei näe samoja uudestaan. Asetus "Opastus seuraavassa uudessa maailmassa" (`SET.tutNext`) tyhjentää muistin.
- Ennallaan (tarkistettu): opastus on uuden maailman luonnissa oletuksena päällä vain ensimmäisessä maailmassa, jos opastusta ei ole käyty
  (`tutDefault`: `hiidenmaa_tutdone`), tai kun asetus pyytää; maailmassa ilman opastusta (tai ohitettu) ei kertavinkkejä (`flags.tut`).
- **Seinäsoihdun kohdistus G:n mukaan** (`wallMountSnap`, building.js): seinäpinnalla paikka liikkuu vain seinän suuntaan ja pystyyn.
  ruudukko/jatko = seinäosan keskelle soihtukorkeudelle (alareuna + 60 % korkeudesta, 0,8–1,9 m); puoli = neljännekset (G/4) + 0,5 m korkeus;
  1 m = maailman 1 m ruudukko + 0,5 m korkeus; 3D = 0,25 m; reuna = lähin reuna (0,15 m sisään), soihtukorkeus; vapaa = tähtäyspiste (ennen aina).
- Tarkistusrivi v2.82.

### v2.81 (sääänet hiljaisemmiksi – käyttäjän palaute)
- Käyttäjä: muut äänet eivät kuulu sään alta. Sääänet (sade, tihku, myrsky, tuuli, lumi, sumu, ukkonen, salama) × `WEATHER_K` .4 (−60 %) `AMB_V`:ssä;
  esim. sade .8 → .32, myrsky 1 → .4. Tunnelma, luonto ja vedenalainen ennallaan. Koko taustaäänitaso on lisäksi −20 % (v2.79). Tarkistusrivi v2.81.

### v2.80 (syke, ruoat, jousi, opastus – käyttäjän palaute)
- **Sydämen syke tasaiseksi** (audio.js `plBody`): sama silmukka jatkuu – ei alusta joka kerta, kun terveys < 30 % tai vaanija ylittää rajan.
  Voimakkuus ja tahti seuraavat pehmennettyä arvoa `PLV.st.sk` (nousu `SYD_UP` .8/s, lasku `SYD_DOWN` .2/s; tahti .92–1.18, ennen .9–1.25),
  pysähtyy vasta `SYD_KEEP` 3 s ilman syytä, häivytys `SYD_FADE` 2,5 s + 1 s tauko. Tiedosto kokonaisena (`WHOLE_LOOP`/`PL_WHOLE` + 'sydan'):
  valmis 8,49 s (ennen 8,17 s, työkalu oli leikannut ja ristihäivyttänyt sauman → lyönnit päällekkäin).
- **Kolme lihatyyppiä** (items.js; harvinaisuus `rar` → `itemRarity`): pienriistan liha (jänis, kettu, metso, porsas; yleinen) → Paistettu pienriista
  h 40 / hp 15; riistanliha (`liha`: peura, poro, karju, emakko; epätavallinen) → Paistettu riistanliha h 55 / hp 25 (ennen 30/22);
  suurriistan liha (hirvi, karhu, hiidenkarhu, hiidenhirvi; harvinainen) → h 80 / hp 40 / st 30. Kypsymisaika `COOK_T` (pieni 7–10 s, riista 9–14, suuri 14–19).
  Uudet nuotioruoat: Lihakeitto (2 pienpaistia + 2 sientä, taso 2: h 70/hp 35/st 20), Juhla-ateria (suurpaisti + paisti + 2 sientä + 3 marjaa, taso 4:
  h 100/hp 70/st 50 + voima). Varras h 45 → 65, paistettu sieni 18 → 24. Ahma haistaa kaikki raa'at lihat.
- **Jousi:** testeissä lataus ja ampuminen toimivat (Ultra, kyykky, juoksu, kuoleman jälkeen, uusi maailma + ohitettu opastus, varustus repusta ja
  numerolla; myös main v2.75). Löytyi yksi syy "ei lataudu": kun hiiren lukitus oli vapautunut (kuolema, valikko, opastus, Esc), ensimmäinen painallus
  vain pyysi lukitusta eikä aloittanut toimintoa. Nyt sama painallus aloittaa jousen/lyönnin (ei vasaralla eikä lapiolla/kuokalla).
- **Opastus:** liikkumisvaiheessa kyykky (C) on nyt pakollinen kuten muut (`TUT_MOVE_DONE`); varaehto 40 s + 3 näppäintä → 90 s + 5. Nopea napautus (hyppy, kyykky) kirjautuu nyt heti
  näppäimen painalluksesta (`tutKey`), ei vain ruudunpäivityksen tarkistuksesta (testissä hyppy jäi muuten huomaamatta).
- Tarkistusrivi v2.80.

### v2.79 (ulvonta, ensimmäinen uni, taustaäänet – käyttäjän pyyntö)
- **Susien ulvonta:** idle-ulvonnan (kutsuääni, far) kantama = muiden eläinten ääntely `CRE_IDLE_R` 36 m, päivällä ja yöllä (`wolfHowlRK` =
  `CRE_IDLE_R/CRE_FAR_R`; ennen yöllä ~0,6 × 150 m ja päivällä ~0,36 ×). Ilman sutta kuuluva kaukainen yöulvonta pois (`WOLF_FAR_AMB` false).
  Voimakkuus (`WOLF_HOWL_V` .7) ennallaan.
- **Ensimmäinen uni** (`dreamHint`, player.js): ensimmäisen sängyssä nukutun yön jälkeen (`bump('nights')`, saavutus Hyvät yöunet laskee nyt vain
  onnistuneet unet) näkyy lore-viesti "Outo uni": Kalmanummen suunta nukkumapaikasta (`MAP.moor` × `WS`), Hautakummun suunta (`dirIn('barrow',P.pos)`;
  "nummen laidalla", jos < 90 m nummen keskeltä), ylimyksen sinetti ja varoitus. Hautakumpu merkitään karttaan. Kerran per maailma (`flags.dream`).
- **Sää ja tunnelma −20 %:** `VOL_BASE.amb` .7 → .56.
- Tarkistusrivi v2.79; v2.57-rivi päivitetty (ulvonnan kantama).

### v2.78 (veren fysiikka, ruumiin hiipuminen, kuokka – käyttäjän palaute)
- **Verilammikko maaston mukaan** (`bloodPool`/`poolShape`, effects.js): ennen litteä kiekko (`splat`) kallistettiin keskikohdan rinteen mukaan → mäen
  harjalla lammikko leijui ilmassa (kuvakaappaus). Nyt säteittäinen verkko (`POOL_SEG` 36 × `POOL_RING` 7), jonka jokainen kärki istuu maahan (`groundY`).
  Joka suuntaan veri "valuu" 0,1 m askelin: alarinteeseen jopa 2,2× pidemmälle, ylärinteeseen lyhyemmin; pysähtyy jyrkkään nousuun (> 0,08 m / 0,1 m),
  jyrkänteelle (pudotus > 0,3 m), veteen ja seinään (`pointBlocked`). Reuna kohinalla epätasainen ja tasoitettu, uloin rengas läpinäkyvä (RGBA-kärkivärit,
  r128 `vertexAlphas`), keskusta tummempi, pinta kiiltävä (MeshStandard roughness .3). Kasvaa `POOL_GROW` 6 s hidastuen. Valuma-noro (`poolFlow`) ennallaan.
- **Ruumis hiipuu heti herätessä:** `CORPSE_HOLD` 60 → 0, `CORPSE_ROT` 30 → 12 s (vajoaa 0,4 m, pehmeä käyrä); lammikko hiipuu samassa tahdissa (`fk`).
- **Kuokan oikea palauttaa kasvillisuuden:** vinkki sanoi "palauttaa maaston", mutta kuokka palauttaa vain värin (ei korkeutta). Ruoho katsoi multaisuutta
  vain karkeasta 2 m kärjestä, joten polku ja palautus vaikuttivat ruohoon epätarkasti. Nyt `mudAt` (resources.js) lukee tarkan 1 m laikun → ruoho seuraa
  polkua täsmälleen ja palaa, kun kuokka poistaa mullan. Palautus kerralla lähes koko säteeltä (`2*sstep(R,R*.5,d)`). Tekstit: vinkki, esineen kuvaus, tiedot.
- Tarkistusrivi v2.78; v2.73-rivi päivitetty (ruumiin ajat).

### v2.77 (kuolinruudun vinkki vain tarvittaessa – käyttäjän pyyntö)
- Kuolinruudussa ei enää vinkkiä joka kerta. Vinkkilaatikko (`#deadTipBox`) näkyy vain, kun `deathTipPick` sen valitsee:
  1. **tilanne, josta ei voisi tietää, miten toimia:** ensimmäinen kuolema tuleen, tyhjyyteen tai hukkumalla (`DT_UNKNOWN`, muisti `flags.dTip`), sekä pomon armosääntö (`bTip`, aina – kertoo pomon tilan);
  2. **sama kohtalo `DT_STREAK` 3 kertaa putkeen** (sama syy ja sama olentolaji, `flags.dStreak` – tallentuu): otsikko "Vinkki – kaaduit samalla tavalla N kertaa putkeen".
- Tarkistusrivi v2.77.

### v2.76 (hengästys ei ala alusta – käyttäjän palaute)
- **Ongelma:** juoksu pohjassa kestävyys heilui 0 % ↔ yli 30 %, jolloin silmukka pysähtyi ja alkoi taas alusta joka kierroksella.
- **Nyt:** silmukka alkaa, kun kestävyys on 0 % (tai ylikuormassa liikkuessa), ja jatkuu samana. Voimakkuus seuraa kestävyyttä: 0 % = täysi (`HENG_V`),
  30 % (`HENG_END`) = hiljaa; nousee nopeasti (`HENG_UP` 1,5/s) ja laskee hitaasti (`HENG_DOWN` 0,35/s), arvo `PLV.st.hv`. Pysähtyy (häivytys `HENG_FADE`)
  vasta, kun kestävyys on ollut yli 30 % ja ilman ylikuormaa `HENG_KEEP` 4 s (`PLV.st.hOff`) – ääni on silloin jo hiljaa.
- **Häivytys ja tauko:** loppuhäivytys `HENG_FADE` 1,5 → 2,5 s; sen jälkeen vähintään `HENG_CD` 1 s tauko (`PLV.st.hCd`) ennen uutta alkua (alku häivyttyy sisään 0,4 s).
- **Tiedosto kokonaisena:** valmis silmukka oli 2,29 s (työkalu leikkasi hiljaisuuden ja ristihäivytti sauman). Nyt `WHOLE_LOOP` (process_sounds.py, pv `9w1`)
  ja `PL_WHOLE` (audio.js, ei `tgLoopPts`-rajausta): selain purkaa raa'an ja valmiin samanpituisiksi (2,680 s, 118 187/118 188 näytettä), päissä ei nollia.
  (ffprobe näyttää raa'alle 2,712 s, koska MP3:n kooderiviive 23 ms lasketaan mukaan – ääntä on 2,68 s.) KORJAUKSET 67.
- Tarkistusrivi v2.76 (yksi aloitus koko jaksossa, voimakkuus laskee ja nousee, pysähtyy 4 s jälkeen, 1 s tauko, tiedosto kokonaisena).

### v2.75 (liukusäätimen napsu – käyttäjän pyyntö)
- Napsu vielä −20 % (`MSND.tickV` .21 → .168) ja sävelvaihtelu pienemmäksi (±6 % → ±2 %, `MSND.tickPj`).
- **Portaittainen säädin** (`sldSnap`: enintään `SLD_SNAP_N` 12 askelta, käytännössä esiasetus 8 tasoa): napsu vain, kun pallo oikeasti siirtyy seuraavaan
  arvoon (`mSliderStep`), ei hiiren liikkeestä. Tiheät säätimet (äänenvoimakkuudet, herkkyydet, zoom, HUD) napsuvat liikkeestä kuten ennen (`mSliderMove`).
- Tarkistusrivi v2.75; v2.73-rivi päivitetty.

### v2.74 (opastuksen parannukset, kartan paljastus aloituspaikalla – käyttäjän palaute)
- **N ei toiminut opastuksessa:** minikarttavaihe ei sallinut yhtään näppäintä pysäytyksen aikana. Nyt vaihe on kokeiltava: "Paina N" → zoom vaihtuu → jatkuu (`miniZ`).
- **Pikapaikat kokeillaan itse:** vaihe etenee vasta, kun painat numeroa 1–8 (`keys:['digits']`, `TUT.dig`, tutKey); Enter ei ohita.
- **Aloitusteksti:** "Käydään yhdessä läpi ruudun osat ja tärkeimmät näppäimet – useimpia pääset kokeilemaan itse. Maailma odottaa pysähdyksissä,
  kunnes kaikki on opeteltu" (ennen "kunnes opettelet viimeisenä liikkumisen").
- **Kartta:** uuden maailman alussa aloituspaikalta paljastuu 30 % isompi ympyrä (`exploreTick(SPAWN_EXP)`, 4,4 ruutua: näkyvä säde ~19 → 25 m);
  muuten paljastus kuten ennen (`exploreTick()` säde 3).
- Kesken pelin ei tule pysäyttäviä opastuksia: opastuksen jälkeen vain kertavinkit (`TIPS`), jotka eivät pysäytä peliä (käyttäjän toive).
- Tarkistusrivi v2.74; opastustesti päivitetty (Enter ei ohita pikapaikkoja, numero ja N vievät eteenpäin).

### v2.73 (kuolema, tyhjyys, tuli ja sade, äänimerkki, extrojen pallot, äänitasot – käyttäjän pyyntö ja vastaukset)
- **Tyhjyys** (player.js `voidTick`, `VOID_T` 1 s): ulottuvuuden lattian alle (DUN.y − 4 m) tai maailman alle (maasto/merenpohja − 6 m) pudonnut kuolee
  1 s:n kuluttua (lyhyet bugit eivät tapa; DEV-kuolemattomuus ei suojaa). Hautakasa viimeiseen turvalliseen kohtaan `P.safe` (0,4 s välein: maassa/lattialla,
  ei laatikon tai muurin päällä, ei veden alla, 0,7 m ympäriltä vapaata = ei seinän sisässä); muuten ulottuvuuden sisäänkäynti tai aloituspaikka.
  Kuolinkamera jää paikalleen ja ruutu pimenee. Realmin lattia on äärellinen laatikko → sen ulkopuolella pudotaan (tarkistettu: ei lattioita alle DUN.y).
- **Tuli ja sade** (effects.js `RAIN_WET` .12, `RAIN_MEM` 2 s, `FIRE_CD` 6 s): kevyessäkin sateessa kasteltava pelaaja ei syty; märkyys muistetaan 2 s
  (katon reunalla suoja vaihtelee → ei syttyy/sammuu-kierrettä); sammumisen jälkeen 6 s jäähy (ennen 1 s); "Sade/Vesi sammutti liekit" enintään 12 s välein.
- **Kuolema** (effects.js `startPlayerDeath`/`updatePlayerDeath`/`corpses`, camera.js `deathCam`, player.js `deathCauseOf`/`DEATH_INFO`/`deathScreen`):
  - Kaatuminen painovoimalla (`DEATH_G`/`DEATH_L`, kulmakiihtyvyys g/L·sin θ, pieni pomppu) viimeisimmän osuman tönäisyn suuntaan (`P.push`, hurtPlayer),
    muuten satunnaisesti eteen/taakse; ilmasta kuollessa putoaa; asettuu maan tasalle (rinteessä pää lepää maassa). Ennen keho jäi kuolinkorkeudelle (ilmaan).
  - Kuolinkamera: 0,9 s paikallaan kehoa kohti, sitten nousu yläviistoon (3,2 m / 3,6 m, luolastossa 2,2 m) ja hidas kierto; reunat tummuvat (`#deathVig`).
    Kuolinruudun aikana (state 'dead') animaatio, lammikko ja kamera jatkuvat (`deathTick`, main.js frame). Kuolinruutu 3,2 s (vesi 3,8, tyhjyys 1,7).
  - Verilammikko leviää kehon alta 4,5 s (myös ilman Veren fysiikka -asetusta) ja haalistuu ruumiin mukana.
  - Hautakasa ei näy kuolinkamerassa (`g.hid`, ai.js updateStations), näkyviin herätessä.
  - Ruumis (kopio hahmosta) jää 60 s herätyksen jälkeen, sitten vajoaa 0,6 m ja haalistuu 30 s (`CORPSE_HOLD`/`CORPSE_ROT`, enintään 3); tuhkakasa samoin. **v2.78:** alkaa hiipua heti herätessä (`CORPSE_HOLD` 0, `CORPSE_ROT` 12 s, vajoaa 0,4 m).
  - Kuolinruutu: pääkallo, syyn mukainen otsikko (Kaaduit taistelussa, Hukuit, Paloit, Putosit, Puu kaatui päällesi, Nälkä vei voimasi, Katosit
    tyhjyyteen, Kaaduit), lyhyt selostus, hautakasan sijainti, vinkkilaatikko (olennolle heikkoudet `mobTip`, pomolle armosääntö), tilastot (elossa, päivä,
    kuolemat, kaadot). Syy: tyhjyys > tuli > puu > putoaminen (`P.fallT`) > viimeksi osunut olento ≤ 4 s (`P.lastMob`, mobHurtP) > hukkuminen > lähin
    vihamielinen ≤ 12 m (pomojen iskut, ammukset) > nälkä > muu.
- **Äänimerkki** (boot.js): "Napauta näyttöä" häipyy 2 s:n jälkeen, jos ei napautettu; napautus → "Äänet päällä" 0,6 s ja aloitusjakso/HIIDENMAA-otsikko alkaa
  heti (`BS.onUnlock`); avaava napautus ei ohita otsikkoa, vasta seuraava. Toimii myös lyhyessä introssa. Testattu oikealla äänilukolla.
- **Extra-asetusten pallot** (settings.js `pfLvlRel`, `PF_FPS`): päällä oleva extra on Low/Low+-esiasetuksella pykälän raskaampi, High+/Ultralla pykälän kevyempi
  (vähintään kohtalainen); vihje: "Erittäin suuri vaikutus suorituskykyyn (Low-tasolla) – laskee kuvataajuutta paljon". Erittäin tarkat varjot aina erittäin suuri.
- **Äänitasot:** liukusäätimen napsu −40 % (`MSND.tickV` .21), kävelyn askeleet −30 % (pelaaja `PL_STEP_V` .56, olennot ja askelkerrokset `TG_STEP_K` .7),
  hengästys −20 % (`HENG_V` .64).
- Kehityksessä KORJAUKSET 49 toistui (`//` rivin keskelle makeGrave-riville) – `node --check` huomasi heti.
- Tarkistusrivit: v2.73 tuli ja sade, kuolema, äänet ja merkit; v1.97- ja v1.70-rivit päivitetty. Testit: tarkistus KAIKKI OK, full157 6/6, kuolematesti (5 syytä,
  maahan putoaminen, maatuminen, tyhjyys ulottuvuudessa), äänimerkkitesti (lyhyt intro, äänilukko).

### v2.72 (nopeat äänet ilman tyhjää alkua, uusi hengästysääni – käyttäjän pyyntö)
- **Uusi hengästys** (käyttäjän vaihtama `pelaaja_3_aanet/raw/keho/hengastys.mp3`, 2,7 s): käsitelty saumattomaksi silmukaksi (loppu ristihäivytetään
  alkuun 0,25 s, molemmat päät −18…−20 dB, ei hiljaisuutta), 2,29 s. Soi kuten ennen (`plLoop('heng',…)`), yksi versio.
- **Nopeiden äänten alku:** työkalun hiljaisuuden poisto jätti jokaisen äänen eteen 20 ms (`start_silence=0.02`) → ääni alkoi pelissä 20 ms myöhässä
  (mitattu selaimen decodeAudioDatalla). Nyt kertaäänille 3 ms (`quick`, silmukat ja musiikki ennallaan) ja alun pehmennys 3 ms (ennen 6 ms, joka
  vaimensi ensimmäistä iskua). Koskee toimintoäänikansioita (pelaaja 1–3, olentojen toiminnot, valikot, ilmoitukset, sää- ja tunnelman kertaäänet):
  218 ääntä käsiteltiin uudelleen (`pv_of` … `q5`). Selaimessa esim. isku 4 ms, kiviaskel 5 ms, klikkaus 5 ms, ilmoitus 7 ms (ennen ~20–22 ms).
  Pilkotuista pätkistä (`SPLIT_EV`: hytinä, kipu_tuli) hiljainen hengitys alusta tiukemmin (−38 dB).
- **Olentojen ääntelyt (olennot_aanet) jätettiin ennalleen** (`PV` 4): uusi huippunormalisointi olisi jättänyt hiljaisten raakojen kohinan alkuun
  (hiisi_hurt_2 alkoi 0,5 s myöhässä). Kokeiltu askelille −38 dB:n rajaa: siirsi pitkän suonauhoituksen pätkiä → hylätty.
- **Työkalun korjaus (KORJAUKSET 66):** `duration()` mittaa WAV-välitiedoston tarkasti (ennen ffmpeg:n `time=` antoi hyvin lyhyelle 0 tai pyöristi
  → hover hylättiin hiljaisena ja ilmoitus/puolitus katkesivat). UI-naksahdus saa olla 4 ms.
- Tarkistus: vanha vs. uusi kaikille 218 äänelle – äänekkyys sama (±1,5 LU), sisältö ei lyhentynyt, iskut keskimäärin 14 ms aiemmin.
- Huom: `tunnelma_hautakumpu` ja `tunnelma_kalmankammio` ovat edelleen sama tiedosto.

### v2.71 (interaktiivinen opastus ja kertavinkit – käyttäjän pyyntö ja vastaukset)
- **Uusi tiedosto `js/tutorial.js`** (ladataan progress.js:n jälkeen). Opastus uuden maailman alkuun: valinta uuden maailman luonnissa (`#newTut`,
  oletuksena päällä vain ensimmäisessä maailmassa koskaan: ei tallennuksia eikä `hiidenmaa_tutdone`) tai kun Asetukset › Ohjaus › "Opastus seuraavassa
  uudessa maailmassa" (`SET.tutNext`) on päällä. Valinta kulkee uudelleenlatauksen yli `sessionStorage.hiidenmaa_tutgo` → `tutOnNewWorld()` (molemmat newGame-polut).
- **Pysäytys omalla tilalla** (käyttäjä: ei saa riippua DEV-pysäytyksestä): `update()` alussa `TUT.hold` → `tutHoldUpdate` (vain kamera ja HUD). Aika, olennot,
  nälkä ja sää seis. Hiiri vapaana (kortin napit; `requestLock` ei lukitse pysäytyksessä, `#lockhint` piilossa).
- **17 vaihetta** (`TUT_STEPS`): tervetuloa → palkit → pikapaikat ja kantokyky → minikartta ja kello → tehtävä/tavoite (T piilottaa ja palauttaa) → reppu (Tab auki,
  selitys, kiinni) → kartta (M) → taso ja saavutukset (J) → ilmoitukset (L) → toiminnot (E, hiiri, B) → päävalikko (P, älä Esc) → **liikkuminen viimeisenä**:
  peli käynnistyy, tarkistuslista W A S D, juoksu, hyppy (kyykky vapaaehtoinen) → valmis (tai 40 s ja 3 liikettä). Korostusrengas ruudun osan ympärillä,
  kortti viereen nuolella; paneelivaiheissa kortti alhaalla keskellä. Näppäimet nykyisistä sidonnoista. Pysäytyksessä vain vaiheen näppäimet toimivat
  (`tutKey`, input.js), Enter = jatka. **Ohita opastus** kysyy varmistuksen (`tutSkipAsk`); ohitus = ei kertavinkkejä. Opastus alkaa vasta latausnäytön ja
  alkulennon jälkeen (`tutMaybeStart` endIntrossa).
- **Kertavinkit** (`TIPS`, opastuksen maailmassa `flags.tut`, näytetyt `flags.tips`): vasara (rakennusnäppäimet), jousi, lapio/kuokka, kirves, uinti,
  ensimmäinen yö, ylikuorma, terveys vähissä, Hautakumpu, ulottuvuus, ensimmäinen taso. 10 s ruudun yläosassa, väli ≥ 6 s.
- Kaikki toiminnot -sivu: Enter = opastus: jatka.
- Testattu headless: kaikki vaiheet näppäimillä (peliaika pysyi samana koko pysäytyksen), liikkuminen päättää, vasaravinkki näkyy; kuvat. Korjattu kehityksessä:
  luokka `panel` törmäsi pelin `.panel`-tyyliin (KORJAUKSET 65) ja vaiheen 0,25 s viive jumitti nopean T-painalluksen.
- Tarkistusrivi v2.71.

### v2.70 (tasopalkinnot, reseptien tasot, tavoitetekstit, kaikki toiminnot -sivu – käyttäjän pyyntö ja vastaukset)
- **Tasopalkinnot** (progress.js `LVL_REW`/`lvlRew`/`lvlBon`, käyttäjä: "Tasainen", ei liian vahva, HP harvoin): HP +10 (taso 3, 5), +15 (10, 15), +20 (20)
  = +70 → 130 (ennen +40 jo tasolla 5 → 100); kestävyys +5 (4, 8, 12, 16) = +20; muilla tasoilla kantokyky +5 (`LVL_W`, 10 tasoa = +50 → max 335
  repun ja saavutusten kanssa). `maxHp` (`lvlHp`), `maxStam`, `recalcMaxW` käyttävät `lvlBon`:ia; tason noustessa ilmoitus kertoo palkinnon.
  Vanhoissa tallennuksissa tasojen 2–5 HP pienenee (40 → 20 tasolla 5) – tasapainomuutos.
- **Reseptien tasot** (käyttäjä: perusasiat nopeasti, vahvat loppupäässä): 2 jousi + puunuolet (ent. 3); 3 nuolet, tulinuolet, sulkanuolet (ent. 4),
  kuparimiekka, -kirves, -hakku (ent. 4); 4 kuparipanssari (ent. 5), kuparikilpi, karhuhaarniska; 5 rautakirves ja -hakku (ent. 6); 6 rautamiekka (ent. 7);
  7 rautakilpi, rautapanssari (ent. 8); 10/12/14 hiidenjousi/-miekka/-panssari ennallaan. Kaikki tavalliset auki tasolla 7 (930 XP).
- **XP-käyrä ennallaan** (`needXp` 50 + 30n, taso 20 = 6 650 XP): arvio koko pelistä ≈ 6 700 XP (tavoitteet ~770, tehtävät 16 × 60, saavutukset ~500,
  pomot 171/259/377/1 128, muut kaadot ~900, arkut ja ensimmäiset rakennukset/valmistukset ~600) → taso 20 lopussa, taso 7 alkupelin jälkeen.
- **J-paneeli › Taso avaa:** jokainen taso 2–20 palkintoineen ja resepteineen (`lvlUnlockRows`).
- **Tavoitetekstit ajan tasalle:** Routaportti (kaksi lukkoa: Kalmon sinetti Hautakummun ylimykseltä + Jääavain arkusta, Avaimen kätkijä neuvoo),
  kupari/varustus/rauta kertovat tarvittavan tason. Tehtävät (QUESTS), riimukivet, kyltit ja esineiden kuvaukset tarkistettu: ajan tasalla v2.62:sta.
- **Kaikki toiminnot -sivu:** tikkailla alas/ylös, uintiveto, juoksun kestävyys/ylikuorma, siirtosliderin nuolet ja Enter.
- Tarkistusrivit: v2.70 tasopalkinnot ja reseptit; v1.20-rivi päivitetty (taso 5 = +20).

### v2.69 (maailman seed, poiminnat ilman ilmoitusääntä – käyttäjän pyyntö ja vastaukset)
- **Seed** (world.js `SEED`/`seedMix`/`newSeed`, `SEED_MAX` 999 999): löytöpaikat ja kasvillisuus seedin mukaan, saaren muoto, aloituspaikka, rannan
  riimukivi (rune1), Hautakumpu ja Kalmankehä kartan mukaan (käyttäjä). Seedin mukaan: portit, rauniot (myös kartan 3 nimettyä omissa teemoissaan
  `SITE_MOVE`/`sitePrefOk`: Metsäraunio metsässä, Vuoriraunio vuorella, Rantaraunio rannalla, Nummen laita nummen reunalla, Tunturin juuri vuoren
  juurella; varalla kartan oma paikka), arkkukivet, riimukivet A–F, Avaimen kätkijä (yksi korkeimmista paikoista), leirit, kiviröykkiöt, kyltit, puut/kivet/
  malmit (`rng` + metsiköt/aukeat `vegDens`). Ulottuvuudet olivat jo maailmakohtaisia (`fo('rs')`).
- **SEED 0 = vanhat kiinteät paikat** → vanhat tallennukset ennallaan; vanha pelaaja (tallennuksia) aloittaa seedillä 0 ilman turhaa latausta.
- **Lataus** (main.js): seed valitaan ennen skriptejä (`localStorage.hiidenmaa_seed`), uusi maailma = uusi seed + satunnainen kartta → `switchMap(id,'new',null,seed)`;
  jatkaminen vaihtaa seedin (`playSave`). Ensikäynnillä ladattu maailma on tuore (`hiidenmaa_fresh`, `worldFresh`) → ensimmäinen maailma ilman latausta.
- **Tallennus v12:** `seed`; maailmalistassa "seed 12345". DEV päällä: uuden maailman seed-kenttä (`#newSeed`).
- **Riimukivien suunnat:** tekstit laskevat suunnan kiven omasta paikasta (`dirText`), joten ne pitävät paikkansa siirtyneinäkin; testattu.
- **Testit:** `tools/seedtest.mjs` (uusi): 6 karttaa × 6 seediä – paikat maalla, erillään (≥ 20 m), teemapaikoilla, eri seed = eri paikat, tekstit ehjät;
  ulottuvuudet 3 × 60 satunnaista: reitti sisäänkäynniltä pomohuoneeseen aina; ketju ensikäynti → uusi maailma (lataus) → jatko (lataus takaisin, samat paikat).
  `tarkistus.mjs` ajaa nyt seedillä 0 (toistettava; satunnainen kasvillisuus kaatoi jousitestin). Kalmansaarilla tunturin juuren kivi voi jäädä kartan paikalleen (ahdas saari).
- **Poiminnat ja XP ilman ilmoitusääntä** (ui.js `MSG_GAIN`: "+"-alkuiset viestit).
- Tarkistusrivi v2.69.

### v2.68 (grafiikka: biomien sekoitus esiasetuksiin, 8× väritys säilyy, suorituskykymerkit – käyttäjän pyyntö ja vastaukset)
- **Biomien sekoitus Grafiikka-sivulle** (Luonto, Tiheämpi maaston väritys -rivin alle; pois Extra-grafiikasta) ja **esiasetuksiin**:
  Low 0, Low+ 0, Medium- 1, Medium 1, Medium+ 1, High 2, High+ 2, Ultra 3. Päätös (käyttäjä: "päätä itse"): sekoitus lasketaan kerran (~2 M
  laskutoimitusta), ei maksa ruutua kohden → ei syytä pudottaa suorituskyvyn takia; matalimmat pitävät terävän low poly -ilmeen, ylemmät pehmeämmän.
  Käsin muutos tekee esiasetuksesta Customin (kuten muutkin). Kertasiirto `SET._v` 7: tallenne, joka vastaa esiasetusta sekoitusta lukuun ottamatta, saa sen arvon.
- **8× väritys säilyy** sekoitusta vaihdettaessa (KORJAUKSET 64): `terrFineBuild` kaksoispuskuroi (`TFINE.re`), vanha tekstuuri näkyy kunnes uusi valmis.
- **Suorituskykymerkit** (settings.js `PFK`/`pfLvl`/`pfDot`, css `.pf`): jokaisen Grafiikka- ja Extra-grafiikka-asetuksen nimen perässä väripallo
  nykyisen valinnan vaikutuksesta: vihreä = pieni, keltainen = kohtalainen, oranssi = suuri, punainen = erittäin suuri; hiiren alla vihje
  "Suuri vaikutus suorituskykyyn" (+ lisätieto `PF_X`, esim. automaattisäädöt "keventää peliä tarvittaessa"). Vihje näkyy myös virtuaalisella
  osoittimella (`.vh`). Tasot: 3D-resoluutio Terävä 3 / Normaali 2 / 70–85 % 1 / ≤55 % 0; piirtoetäisyys 120 m 1, 210 m 2, 400 m 3; ruoho = taso;
  varjot Hyvät 2 / Kevyet 1; tulien varjot 2; Mega-aallot 3; erittäin tarkat varjot terävä 2, muut 3; keventävät asetukset päällä 0, pois 1.
- Uusi asetus grafiikkasivuille → lisää taso `PFK`:hon (tarkistusrivi v2.68 huomaa puuttuvan).
- Tarkistusrivit: v2.68 sekoitus esiasetuksissa, suorituskykymerkit, 8× säilyy; v2.65-rivi päivitetty (Grafiikka-sivu).

### v2.67 (äänierä: kohina, pätkät, silmukat, luonto, vesi, ilmoitusääni, nappien säädin – käyttäjän pyynnöt ja vastaukset)
- **Kiviaskelten kohina:** pahin `askel_kivi_2`, sitten `askel_kivi_1` – oma `NOISE_FIX` (afftdn + agate; kivi_2 kynnys 0,1). Molemmat ~−72 dB iskun ympärillä.
- **Pätkiksi** (`SPLIT_EV`, `step_segments` → versiot `_99xx`): hytinä 21 s → 5 versiota, kipu_tuli 10 s → 3. `satunnainen_aarnihauta` ei pilkota.
- **Uudet silmukat:** hengästys (`keho`), ukkonen = myrskyn taustasilmukka (myrsky + ukkonen yhdessä), `tunnelma_vedenalla` (häivytys 0,5 s).
  Uusi kertaääni `salama` 0–3 s salaman jälkeen (lähellä 0,05–0,3 s, täysi taso; kaukana hiljempi `clamp(1.1−d·0.2, .45, 1)`).
- **Silmukoiden säännöt (audio.js `AMB`):** silmukan alkaessa arvotaan yksi versio, joka pysyy; sään vaihtuessa ristihäivytys 2,5 s; paikan vaihtuessa
  (maailma ↔ ulottuvuus/Hautakumpu) vanhat loppuvat 0,3 s (`AMB_CUT`) ja uudet alkavat 1 s kuluttua (`AMB_HOLD`); tauolla kaikki hiljenevät 1 s
  (`AMB.duck`) ja palaavat jatkettaessa; valikossa pois.
- **Hengästys:** silmukka alkaa, kun kestävyys on 0, ja loppuu yli 30 %:ssa (`HENG_END`); ylikuormassa liikkuessa soi myös (häivytys 1,5 s pysähtyessä).
  **Ylikuorma kuluttaa kestävyyttä 5/s** (`OVER_STAM`, player.js) ja pitää sen 0:ssa, kunnes kuorma alittaa rajan.
- **Ulottuvuuksien idle:** tavallisten olentojen idle vain alle 15 m päästä ja yksi koko ulottuvuudessa 40 s välein (`realmIdleOk`); pomoja ei rajoiteta.
- **Puun kaatuminen:** narina ja tömähdys −50 % kuuluvuus (`TREE_RK`, plSnd `rk`) kaikille kaatuville puille.
- **Uudet paikkamerkit:** `putoaminen_tomahdys` (jokainen vahingoittava putoaminen), `nilkka` (putoamisvahinko yli 25 % HP:sta, `FALL_ANKLE`),
  `sukellus` (pää veden alle), `pinnalle` (pää pintaan; yli 2 s veden alla myös haukkoo henkeä); luonto `linnunlaulu`, `heinasirkat`, `puiden_humina`;
  biomien sivuäänet `korpimetsa`, `koivulehto`, `aarnimetsa`, `upposuo`, `kalmanummi`, `rantaniitty` × `_paiva`/`_yo` (`NAT_BIO`).
- **Luonto ja biomit:** satunnaisina jaksoina 30 s – 2 min (`NAT_LEN`), tauko 60–240 s, ensimmäinen 15–90 s; häivytys 6–10 s; hiljaa taustalla (35 %).
  Linnut päivällä ilman sadetta, heinäsirkat yöllä lämpimässä, humina tuulella; biomin ääni oman biomin mukaan päivä/yö.
- **Veden alla vaimeat (`sndBus`, lowpass 650 Hz, ×0,7):** olennot, pelaaja, sää, tunnelma ja ilmoitukset; musiikki ja valikot eivät.
- **Ilmoitusääni (ui.js `msgSnd`):** soi pitkissä (≥ 40 merkkiä) ja erityisissä (löytö, pomo, tehtävä) viesteissä tai kun on ollut hiljaista
  (pelaajan toimintaäänestä yli 1,5 s); ei koskaan päällekkäin toimintoäänen kanssa (alle 0,8 s → odottaa enint. 1,6 s). `plActT` = viimeisin toimintoääni.
- **Nappien säädin:** Äänet ja musiikki › Napit (hover ja klikkaus) `SET.btnVol` 0–150 %; perustaso −20 % (`BTN_BASE` .8).
- HUOM: `tunnelma_hautakumpu` ja `tunnelma_kalmankammio` ovat sama tiedosto (käyttäjälle tiedoksi).
- Tarkistusrivit: v2.67 äänet, silmukat, luonto, hengästys/ylikuorma, idle/puu/vedenalainen, ilmoitusääni, napit; v2.61-rivi: valikossa tyhjä.

### v2.66 (käyttäjän äänet: valikkoefektit tarkasti, musiikki omaan pääkansioon ja uusi soitin – käyttäjän pyyntö ja vastaukset)
- **Uudet äänet (8):** valikko hover, klikkaus, naputus, Ultra, Extra päälle/pois; ilmoitus; Aarnihaudan saapumisääni.
  **Tarkka trimmaus** (process_sounds.py `TIGHT_EV`, `pv_of` = kertauudelleenkäsittely): valikko-/UI-efekteiltä loppu leikataan −42 dB:ssä (huippu
  ensin −1 dBFS:ään) ja viimeiset 15 ms pudotetaan (extra_pois.mp3:n lopussa koodausnapsahdus); hyvin lyhyiden äänten −66 dB -uusinta ei enää palauta
  häntää. Tulokset: ultra 0,81 s, extra_paalle 0,07, extra_pois 0,02, naputus 0,10 (vain ensimmäinen kahdesta napsauksesta), hover 0,02,
  klikkaus 0,07 (+24 dB, raaka hiljainen), ilmoitus 0,07. Saapumisäänet (ulottuvuus_*) raja 4 → 15 s, häivytys 3 s (ääni hiipuu luonnollisesti ~15 s).
- **Musiikki pääkansiossa `music/`** (`sounds/musiikki` poistettu; X_PARTS proj `'../music'` → manifestin polku `../music/valmiit/…`, peli hakee
  `sounds/ + f`): `raw/valikko/` menu1 (aloitusjakson logosta kerran), menu2 (+ versiot menu2_1 …: päävalikossa menu1:n jälkeen ja tauolla satunnaisesti);
  `raw/biomit/` 13 biomia; `raw/ulottuvuudet/` routaluola, kalmankammio, aarnihauta, hautakumpu, pomotaistelu. Lista `music/MUSIIKKILISTA.csv`.
- **Uusi soitin** (boot.js `__mus.set(c)`, ajat `__mus.C`): suoratoisto `<audio>` → MediaElementSource → GainNode (ei purkua muistiin: 20 kappaletta
  purettuna > 1 Gt). Konteksti main.js `musicTick`/`musicCtx` joka ruutu: 'boss' (pomopalkki `BB.m`), 'd:<paikka>' (P.inDun), 'w:<biomi>' (biomin vaihto
  vasta `MUS_BIO_T` 4 s uudessa biomissa); tauko 15 s → 'tauko'. **Säännöt (käyttäjä):** liittyessä ensimmäinen kappale 10–40 s; kappaleen jälkeen
  hiljaisuus 50 s – 2 min; biomin vaihtuessa kappaleen aikana 80 % vaihtuu biomin kappaleeseen, 20 % loppuu ja alkaa hiljaisuus; hiljaisuuden aikana
  vaihto ei tee mitään; ulottuvuus/Hautakumpu/pomo alkaa heti (1 s viive, saapumisääni viivästää `__mus.hold`, enint. 12 s); pomokappale toistuu
  taistelun ajan; poistuessa maailman säännöt (10–40 s). **Häivytys:** vanha hiljenee 2,5 s, sitten uusi tulee sisään 2,5 s (valikossa uusi ilman fade iniä).
  Valikko: menu1 → 20–40 s → menu2 … Puuttuva kappale = hiljaisuus.
- Testattu (testikappaleena käsitelty ääni): menu1 → peliin (hiljaisuus) → biomin kappale viiveellä → vaihto 80 % uusi / 20 % hiljaisuus →
  ulottuvuus → pomo → tauko → pysäytys; tarkistusrivi v2.66, vanhat rivit v2.16 ja v2.53 päivitetty.

### v2.65 (tarkka maanmuokkaus, biomien sekoitus, läpinäkyvä valikko vain ääriviivoin, 8× varmistus – käyttäjän pyynnöt)
- **Tarkka maanmuokkaus** (world.js `FT_*`/`ftH`, resources.js `ftEnsure`/`ftTool`/`ftAt`/`ftList`/`ftApply`/`ftReset`/`ftRecolor`, render.js `FTM`/`terrHook`):
  lapio ja kuokka muokkaavat 1 m verkkoa (`FT_S` 2 → 4× kärkiä ruutua kohden). Työkalun alueen (+1 m) koskemat 16 × 16 m lohkot (`FT_CS` 8 ruutua)
  saavat oman laikun (17 × 17 kärkeä, oma verkko `FT_MAT` samalla varjostimella, myös tiheämpi väritys toimii); alkuarvot = karkea interpolointi.
  `terrainH` lukee laikun (sama kolmiojako) → törmäys, puut, rakentaminen, pudotukset toimivat. Karkeaa maastoa ei piirretä laikun kohdalla
  (maskitekstuuri `FTM` → `discard`). Jaetut reunakärjet päivitetään kaikkiin laikkuihin (`ftAt`) → ei saumoja; karkeat kärjet samoissa kohdissa
  päivitetään (vesi, ruoho, kartta). Kartan reunalohkossa ei voi muokata (ilmoitus). Muta laikun kärjissä (`p.mud`), väri `p.c0` + muta.
  **Tallennus v11:** `ft` = [[cx, cz, [[kärki, h, muta]…]]…] (vain muuttuneet); vanha tallennus (ei `ft`) toimii. Vanha karkea silmukka poistettu.
- **Biomien sekoitus** (render.js `TSOFT`/`terrSoft`/`TBLEND_HARD`/`TCOL_RAW`/`blendApply`, `SET.biomeBlend` 0–3, **oletus 1 Normaali**, Extra-grafiikka):
  pehmeät pinnat (maa, hiekka, niitty, metsä, suo, nummi, tunturi) sekoittuvat peitetyllä sumennuksella (säde `BLEND_R` 0/1/2/4 kärkeä = 0/2/4/8 m);
  kivikot (mountain, rakka, peak), lumi yli 33 m, jyrkät rinteet (> 0,75) ja meri eivät → vuoren juuri pysyy terävänä. Muta säilyy (TCOL0 + mudSet),
  tiheämmän värityksen ero heikennetään pehmeillä pinnoilla (`BLEND_FK`) ja tekstuuri rakennetaan uudelleen; laikut `ftRecolor`.
- **Extra: Sammuta kaikki automaattiset grafiikkasäädöt** (`SET.noAuto`, Extra-grafiikan ylin rivi, oletus pois): `autoOn()` aina false (resoluutio,
  piirtoetäisyys, hiukkaset/usva/ruoho, varjojen taso `QUAL`), `autoQuality` ei aja, `applyGfx` nollaa `AUTO`:n, käynnistyksen suorituskykytestin
  esiasetusta ei oteta käyttöön (`perfApply`). Grafiikka-sivun automaattirivit kertovat "POIS: Extra-grafiikka › …". Tarkistusrivi v2.65.
- **Maaston väritys:** 16× poistettu (vanha arvo → 8×). 8× kysyy varmistuksen: "ei ole pelin low poly -teeman mukainen ulkonäkö – oletko varma?" (`keyDialog`).
- **Silmäpainike:** läpinäkyvässä tilassa vain ääriviivat, symbolit ja tekstit – välilehtien, valintojen, kytkimien, nappien, esiasetuslaatikon,
  merkintöjen ja liukusäätimen radan pinnat pois (`#menu.seeThru .mView :is(…)`), reunat ohuina vaaleina viivoina, "OLETUS"-merkit vaaleiksi.
- Testattu: kuoppa 2 × 0,3 m (keskellä −0,6 m, 0,5 m sivussa −0,56 m), saumat < 0,01 m, tallennus/lataus täsmälleen, uusi peli tyhjentää; silmä-tila kuvana.
  Tarkistusrivit v2.65 (3 kpl); vanha kuokka/lapio-rivi päivitetty (`ftTool`).

### v2.64 (silmäpainike: läpinäkyvä valikko grafiikkasivuilla – käyttäjän pyyntö)
- **Silmäpainike** (`#bSeeThru` index.html `.mView`:ssä, oma SVG-silmä, pyöreä painike paneelin oikeassa reunassa; kapealla näytöllä sisäpuolella):
  näkyy vain sivuilla Grafiikka ja Extra-grafiikka (`SEE_TABS`). Painaminen → `#menu.seeThru`: valikon ruskea tausta, paneelin tausta, rivien taustat,
  sumennus ja partikkelit pois, tekstiin vahva varjo → peli näkyy läpi ja asetusmuutokset nähdään suoraan. Uusi painallus palauttaa taustan.
- **Vain pelin ollessa taustalla** (`seeThruOk`: `started` ja `state==='paused'`); päävalikossa (ei peliä) painike on harmaa (`.dis`, `disabled`,
  vihje "Vain pelin aikana"). Tila poistuu, kun vaihdetaan muulle sivulle tai valikko suljetaan (`seeThruSync` joka ruutu main.js `frame`).
- Napsautusääni tulee valikon yhteisestä kuuntelijasta. Testattu: päävalikossa harmaa ja ei reagoi, pelissä päälle/pois, Ääni-sivulla piilossa. Rivi v2.64.

### v2.63 (nummen usva, tiheämpi maaston väritys, kivet ja arkut kiinteiksi, törmäysääni, linnakkeen muuri, HUD-skaala – käyttäjän pyynnöt ja vastaukset)
- **Tarkistus: ominaisuuksia ei poistettu** (v2.49 → v2.62): yhtään ylimmän tason funktiota/vakiota ei puutu (85 uutta), `SET_DEF`-avaimet tallessa,
  tarkistusrivejä 240 → 258. Nummen usva toimi, mutta puolet päivistä oli tarkoituksella heikkoja (v2.49) → vahvistettu (ks. Tasapainoarvot › Kalmanummen usva).
- **Nummi Aarnimetsän tapaan** (environment.js): `MOOR_FAR` 52, `MOOR_GREY` 0,7, `MOOR_SAT` 0,42, `MOOR_IN` 0,2, valot ja hehku moorK:n mukaan; sisään ja ulos pehmeästi.
- **Tiheämpi maaston väritys** (render.js): `terrCol(x,z,h,slope,b)` (sama kaava kärjille), `TFINE` + `terrFineRows`/`terrFineBuild`/`terrFineSet`:
  eroteksturi (tarkka väri − kolmion interpolointi, tavu = ero × 2 + 0,5) lisätään kärkiväriin varjostimessa (`onBeforeCompile`, `#include <color_fragment>`),
  lineaarinen suodatus. Laskenta taustalla ~12 ms paloissa. `SET.terrFine` (esiasetukset High+ ja Ultra, kertasiirto `_v` 6), Extra `SET.terrFineX`
  4 / 8 / 16 (8× ja 16× = 4×-tekstuuri + varjostimen kohina `uDet` 4 / 8; koko saaren 16×-tekstuuri olisi ~500 Mt). Muta/kaivu toimivat (ero päälle).
- **Extra: pehmeä rantaveden väri** (`SET.waterSmooth`, `WATER_U.uSmooth`): low poly -veden 5-portainen väri (`dk=floor`) pois → liukuu.
- **Kivet** (resources.js `rockTop`, collision.js `groundAt`): kiven törmäysympyrä on lattia (`ground`), kantava osuus `gr` 0,5 säteestä, pinta laskee
  reunaa kohti `dr` 0,45 × koko (käyttäjä: "noin puolet"). Ennen ympyrä ei kantanut lainkaan → pelaaja liukui pois, ellei ollut aivan keskellä.
- **Säiliöt kiinteiksi** (käyttäjä: kaikki säiliöt): arkkukivilinnakkeen laatta + arkku, kiviröykkiön laatta + arkku, leirin säkki (`addBox`),
  ulottuvuuksien tynnyrit `ground` (päällä voi seistä). Raunioiden, ulottuvuuksien ja Hautakummun arkut/kirstut ja omat arkut olivat jo kiinteitä.
- **Törmäysääni** (ai.js `moveMob`): vaatii todellisen vauhdin edellisessä ruudussa (`m._spd`, ei aiottua nopeutta) ja jyrkän pysähdyksen,
  tauko `TM_CD` 3 s (ennen 1,2 s ja aiottu nopeus → seinää vasten työntävä olento soitti jatkuvasti).
- **Linnakkeen muuri** (story.js `lw`, collision.js `pointBlocked`, ai.js `fortIn`/`fortLost`): muuri estää näköyhteyden; kun pelaaja ja olento
  ovat muurin eri puolilla, olento luopuu `FORT_MEM` 3 s jälkeen (käyttäjä: 3 s).
- **HUD-skaala** (settings.js `hudScale`/`hudK`/`hudScaleApply`, css `--hudK`): Asetukset › Ohjaus › HUD, 60–150 %, oletus 100 %. `#hud` zoom →
  jokainen osa kasvaa omasta reunastaan; `#floaters` kumoaa zoomin ja `.floater`/`.mobbar` skaalautuvat itse (paikka tarkka). Yli 100 % rajoitetaan
  näytön mukaan (`HUD_MIN_W` 1000 × `HUD_MIN_H` 620 → ei päällekkäisyyksiä, säätimessä "näytöllä X %"). Pikapaikan nimi `showHotName` jaetaan `hudK()`:lla.
- **Virheet kehityksessä:** KORJAUKSET 62 (`//`-kommentti nielaisi koodia) ja 63 (ylimmän tason vakio ennen määrittelyä) – molemmat korjattu ennen committia.
- Testattu: tarkistus KAIKKI OK (rivit v2.63 × 6), HUD 1100 × 680 ja 1920 × 1080 (60/100/150 %), maailmaan sidottu teksti täsmälleen projektiopisteessä,
  kivi: keskeltä 0,52 m asti pysyy, 0,7 × säde putoaa; muuri estää näön; väritys rakentuu ja varjostin kääntyy ilman virheitä.

### v2.62 (Routaportin kaksi lukkoa, Kalmon sinetti, Avaimen kätkijä, arvoesineiden siirto lähteeseen, 9 hiidenkiveä – lista 8, kohdat 1–3)
- **Kalmon sinetti** (`ITEMS.sinetti`, kuvake, 3D `sinettiMesh` state.js, arvoesine): Hautakummun ylimys (`dunSpawns` B) kantaa sitä vyöllä
  (`sinettiCarry`, actions.js) ja pudottaa kerran (`killMob`, `flags.sinetti`).
- **Lukot** (dungeons.js): `REALMS[id].locks` [{it, alt, hint}], Routaportilla jaaavain + sinetti, muilla yksi (johdettu `lock`/`alt`/`hint`:stä).
  `lockOpen`/`lockSet` (`fo('lk')`), `portalNeed`, `portalLabel` (✓/✗), riippulukot `pads` (värimerkki, avattu katoaa). `portalLocked` ennallaan (`rl`/`rs`).
- **Jääavain** vain tavallisiin maailman arkkuihin (`planLoot` `KW`); vanhoissa tallennuksissa jo arvottu paikka säilyy.
- **Avaimen kätkijä** (story.js loppu): paikka kasvillisuuden jälkeen (korkein tasainen kohta ≥ 12 m, ei puita/kiviä, 40 m muista), malli 4,2 m
  paasi + 5 kiveä + leijuva kristalli + violetti valo. `keeperHint()` vaiheet A–I (sig), taso 2 kun `playTime−flags.kpT ≥ KEEPER_T` (900 s),
  `keeperTick()` (1 s välein) → ilmoitus kerran vaihetta kohden (`flags.kpN`), löytö 25 m. Runeb → "Vuoren kuiskaus".
- **Arvoesineet:** `VAL_LOST` 120 → 60 s. `VAL_HOME`, `relocateRealm` (vain käydyt ulottuvuudet `fo('rs')`; arkkujen määrä `fo('rnc')`/`R.nChest`),
  avaamattomaan `flags.xadd` (openFound lisää, `countAll` laskee), avattuun `chestPut`. Uusi ilmoitus "… on hukattu – sen voi löytää jostain … arkusta".
- **Hiidenkivet 9:** SARC_LOOT 3 → 2, ulottuvuusarkut `flags.hkC` (portal1/2), poistettu CHEST_LOOT/RARE_LOOT/Kalmanpesä/PEACE_LOOT-hiidenkivet.
- **Tehtävät:** uusi tehtävä 4 "Kaada Hautakummun ylimys"; vanha tallennus `flags.qv` < 2 ja `qi` ≥ 3 → `qi+1` (save.js). "Avaa Routaportti" -teksti.
- **Tekstikorjaukset:** hiidenkiven kuvaus (ei alttaria), Jääavaimen kuvaus, vartijan vajoamisviesti "Kruununsirpaleet jäävät alttarille", muistion pysyvät päätökset.
- Testattu: kaikki 6 karttaa (kätkijä 21–64 m korkeudella, maailmassa 4 hiidenkiveä, avain ei kirstussa); ylimys → sinetti → lukko ✓ → Jääavain →
  portti auki; hukattu Luuavain → Routaluolan arkku (xadd) → avattaessa repussa. Tarkistusrivit v2.62 (5 kpl).

### v2.61 (sää- ja tunnelmaäänet: kansiot, paikkamerkit ja soitin – käyttäjän pyyntö)
- **Uusi ääniprojekti** `sounds/saa_ja_tunnelma/` (process_sounds.py X_PARTS, avaimet `a/<ryhmä>/<ääni>_<n>`, lista `AANILISTA_SAA_TUNNELMA.csv`
  + välilehti `AANILISTA_MENU.xlsx`:ssä): `saa/` silmukat sade, tihku, myrsky, tuuli, lumi, sumu + kertaääni ukkonen; `tunnelma/` silmukka per paikka
  (tunnelma_routaluola, _kalmankammio, _aarnihauta, _hautakumpu); `satunnaiset/` kertaäänet (satunnainen_yhteinen + paikkakohtaiset).
  Silmukat käsitellään saumattomiksi (`X_ACT`, enintään 60 s `LONG_LOOP`), kertaäänet T_PROF (ukkonen 8 s, satunnaiset 6 s).
- **Soitin** (audio.js `ambTick` main.js `frame`:ssa, myös tauolla → häivytys pois): `ambTargets()` = tavoitetasot (sade `wRain`, tihku `wRain/.35`,
  myrsky `wRain/1.4`, tuuli `(WIND.spd−6)/8` paitsi myrskyssä, lumi `wSnow` yli 10 m, sumu `(1−wFog)/.85`; sisällä ×(1−0,55·indoorK), veden alla ×0,25;
  luolastossa vain tunnelma). Ristihäivytys `AMB_FADE` 2,5 s, oma GainNode (`setTargetAtTime`), silmukka alkaa satunnaisesta kohdasta.
  Satunnaiset `AMB_RND_MIN`–`AMB_RND_MAX` 10–40 s (`mSnd` pre 'a', varaääni yhteinen). Ukkonen `ambThunder(d)` environment.js salamasta
  (lähi-isku 0,1 s, muuten 0,4–2,6 s, kauempana hiljaisempi). Taso Taustaäänet (`volK('amb')`, AMB_V per ääni). Hautakumpu lisätty paikaksi.
- Testattu testipuskureilla (ei peliin): sade 0,8 → myrsky 1, ukkonen soi, Routaluolassa vain tunnelma 0,75, satunnainen → yhteinen-varaääni,
  tauolla kaikki pois. Tarkistusrivi v2.61.

### v2.60 (oven animaatio, olentoäänten päällekkäisyysraja – lista 8, kohdat 4–5)
- **Ovi** (pieces.js): `setDoor(p,open,dir,inst)` käynnistää `DOOR_T` 0,6 s käännön (`doorEase` = ease-out kuutio), `doorTick(dt)` main.js `update`:ssa
  (`DOOR_ANIM`-joukko). Avatessa `c.off` heti, sulkiessa vasta lopussa; `doorInWay(p)` → sulkeminen palauttaa false ja interact ilmoittaa.
  `addPiece` (lataus, rakentaminen) käyttää `inst`-tilaa. Liikkeen aikana `shDirty`/`bldDirty` joka ruutu (ei `bmDirty`: oven lehti ei yhdisty).
- **Olentoäänet** (audio.js `creSnd`): `CRE_OVL` {kinds idle/chase/aggro/echo, max 3, cd2 1 s, win 3 s, n3 3 → cd3 8 s, gap 0,15 s, perKind 3},
  `creFileOk`/`creFileUse`/`creFileN` (tiedoston nimi `v.name`), `CRE.fcd` (tauot), `CRE.fh` (alkuhetket), `CRE.skip` (DEV-mittari). Ajat
  `performance.now()`:lla, koska suodatus tehdään ennen AudioContextin tarkistusta. Ennen raja 3 per olento+laji koski vain idle/chasea.
- Testattu: ovi 0,6 s (kulma 1,49 rad), este oikein, oviaukossa ei sulkeudu; 6 kalmoa hyökkää yhtä aikaa → 2 ääntä (eri versiot), loput pois.
  Tarkistusrivit v2.60 (2 kpl).

### v2.59 (tallennuksen jatkaminen latausnäytöllä, latausnäytön ääni – käyttäjän pyyntö)
- **Jatka tallennusta** (Jatka-nappi ja maailmalista, sama kartta): `playSave` → `saveLoad(s, tervehdys)` (main.js): `__ldShow('Maailma herää…')` →
  90 ms → `loadData` + `startPlay` + `P.spawnProt` ≥ 4 s → `SAVE_LD_FRAMES` 20 ruutua (varjostimet) → `__ldDone` (leimahdus + häivytys
  peliin, tervehdys `__ldAfter`). Ennen `loadData` jäädytti valikon näytön. Eri kartta = sivun lataus kuten ennen (pend 'load').
- **Latausnäytön ääni** (`lataus_valmis`, index.html `__ldDone`): soi vain myöhemmissä latausnäytöissä (`__ldShow` merkitsee
  `dataset.later`: tallennuksen jatko, uusi maailma) ja karttavaihdon sivulatauksen jälkeen (`window.__ldSndOnce`, main.js pend);
  pelin käynnistyksen latausnäytössä vain, jos uusi asetus **Latausnäytön ääni aina** (`SET.ldSnd`, oletus pois, Äänet ja musiikki,
  alimpana).
- Testattu: oletus → käynnistyksessä ei ääntä, asetus päällä → ääni; jatko: loading → done → out → poistettu, ääni leimahduksessa,
  reppu palautuu, suoja päällä. Tarkistusrivi v2.59.

### v2.58 (äänet vain samassa tilassa, kuuluvuus −20 % – käyttäjän pyyntö)
- **Tila** `creSpaceOk(m)` (audio.js): olennon ääni vain, jos pelaaja on samassa tilassa (maailma; Hautakumpu = `dun` ilman realmia;
  ulottuvuus = sama `realm`). Kaikki ulottuvuudet ovat samalla alueella (`DUN` x/z 900), joten ilman tätä toisen ulottuvuuden olento olisi
  voinut kuulua. Suodatin olentoäänten (creTick) ja toimintoäänten (tgTick) silmukoissa; soivat äänet (myös pomojen kaiut ja Kalmanvartijan
  maanalainen kaiku) katkeavat 0,15 s:ssa, kun tila vaihtuu. Pomojen kaiku oli jo rajattu samaan ulottuvuuteen (`P.realm===m.realm`).
- **Kuuluvuus −20 %** `SND_DIST_K` 0,8: olentojen laukaisusäteet `CRE_FAR_R` 120, `CRE_NEAR_R` 51,2, `CRE_IDLE_R` 28,8 m ja paneri; toiminnot
  `TG_RK` 0,64; pelaajan `plSnd`-paneri 3,2 / 48 m; kaukainen yöulvonta 48–69 m; Kalmanvartijan kaiku alle 64 m alttarista. Säätimet ennallaan.
- Tarkistusrivi v2.58 (+ v2.14, v2.16, v2.24, v2.25, v2.57 päivitetty uusiin etäisyyksiin).

### v2.57 (siirtoäänet, ikkunat eivät veny, ulvonta, puun narina ja tömähdys – käyttäjän pyynnöt)
- **Siirtoääni** vain valmiissa tavallisessa siirrossa (ei valinnassa, raahauksen alussa tai sliderin avauksessa); puolituksessa vain
  puolitusääni (KORJAUKSET 60).
- **Ikkunat eivät veny** (KORJAUKSET 61): `selPulse` ilman transformia, `#chestHint` kiinteä 2 riviä.
- **Susieläinten ulvonta** (susi, routasusi, kalmasusi; idle-kutsuääni `far`): kuuluvuus × `WOLF_HOWL_R` 0,7 ja voimakkuus ×
  `WOLF_HOWL_V` 0,7 aina; päivällä kuuluvuus lisäksi × `WOLF_HOWL_DAY_R` 0,6 (`wolfHowlRK`: yö 0,595, päivä 0,357 alkuperäisestä);
  kaukainen yöulvonta 60–86 m (ennen 85–123). Säätimet ennallaan.
- **Puun kaatumisnarina** `creakP(n)` (actions.js): sävel 1,25 − 0,025 × korkeus, rajat 0,85–1,2 (pieni puu korkeampi).
- **Puun tömähdys** pidemmällä ja pehmeämmällä häivytyksellä: `F_PROF` 5. kenttä = häivytyskäyrä (`esin`), `_0` 1,1 s, `_1` 0,22 s,
  `_2` 3,4 s (ennen 0,35 / 0,12 / 2,6 lineaarisesti). Työkalu: profiilin valinnainen käyrä (`fcurve`, oletus `tri`).
- Tarkistusrivi v2.57 (+ v2.29 ja v2.25-rivit päivitetty).

### v2.56 (puolitus klikkaamalla korjattu, repun/arkun äänet – käyttäjän pyyntö, KORJAUKSET 60)
- **Puolitus:** valittu pino + oikea kohteeseen = puolet; valinta poistuu siirron jälkeen (reppu, arkku); kohderuutu ei aloita raahausta,
  kun toinen ruutu on valittuna; raahausraja `DRAG_PX` 6 → 10 px. Testattu oikealla hiirellä tavallisessa ja lukitussa (VC) tilassa.
- **Äänet:** `invSnd(ääni)` = repun/arkun siirtoäänet `INV_SND_V` 0,7 (−30 %, säätimet ennallaan) ja sävelvaihtelu ±`INV_SND_PJ` 12 %
  (`plSnd` uusi `o.pj`, oletus ±5 %); valinta (vasen tai oikea) = siirto; puolitus vain kun puolet siirtyy (myös sliderin Siirrä);
  sliderin avaus = siirto.
- **Sulkemisäänet:** reppu `REPPU_CLOSE_P` 1,08 → 1,3; kaikki arkut (omat ja maailman, myös hautakasa) = `arkku_auki` hiljempaa
  `ARKKU_CLOSE_V` 0,8 ja korkeammalta `ARKKU_CLOSE_P` 1,15 (ennen oma arkku `arkku_kiinni`, muut `sulje`).
- Tarkistusrivi v2.56 (+ v2.26, v2.28, v2.50 päivitetty uusiin arvoihin).

### v2.55 (Kalmanvartija: täysi HP noustessa, paraneminen 30 s, vaikeus 10 – käyttäjän pyyntö)
- **Käyttäjän vastaukset:** iskut +30 % (HP ennallaan 2 250); uudet hyökkäykset vasta raivossa (alle 50 % HP): silmät ja mittari punaisiksi,
  kivisade, maapiikit, kolmen kiven heitto; armo vasta 5. kuolemasta ja siitä ilmoitus.
- **Nousu:** `useAltar` antaa täyden HP:n (ennen `flags.bossHp` säilyi); uupuneena (armo) HP säilyy. Vajoamisviesti kertoo kumman.
- **Paraneminen:** `VARTIJA_REGEN_T` 30 s ilman osumaa → 10 %/s (muut pomot 60 s, Aarnihirviö 102 s).
- **Vahinko** `VT` (ai.js): huitaisu 22 → 29, maaisku 28 → 36, ryntäys 26 → 34, kivi 20 → 26 (+ HURT_K 1,2).
- **Raivo** (`m.phase2` → `vartijaRage`): silmien perusväri 0xff2a14 + jatkuva hehku `bossEyes(m,.5)`, pomomittari ja reunahehku `.rage`
  (css: punaiset `--bc/--bd/--bl`). Hyökkäykset: lähellä (< 5 m) 25 % maapiikit; 5–30 m: ryntäys 20 % (> 9 m, väli 10 s), kivisade 30 %,
  maapiikit 25 %, kolmen kiven viuhka (±0,24 rad) loput; väli 2,1 s.
  - `rockRain`: 6–8 kiveä (2 ennakoiden pelaajan liikkeen, muut 2–7,5 m säteellä), punainen sykkivä varoitusrengas `warnRing` 1,57 s
    (= kiven lentoaika `throwRock`, 19 m korkeudelta), 22 / kivi.
  - `spikeLine`: 14 kivipiikkiä 1,4 m välein pelaajan suuntaan, 0,07 s porrastus, osuma kerran (1,15 m), 30 + heitto ylös.
- **Armo:** `BOSS_MERCY` {vartija: 5}, `bossMercyN`; kuolemaruudun teksti käyttää rajaa (x/5), 5. kuolemasta ilmoitus heräämisen jälkeen.
- Testattu: raivo (silmät #7ffff0 → punainen, mittarin luokka rage), 60 s raivotaistelussa kaikki hyökkäykset (kivisade 14×, piikit 7×,
  3 kiveä 4×), enint. 8 kiveä ja 14 piikkiä, paraneminen 29 s ei / 31 s kyllä, nousu 2250/2250, armo 5 → 200/2250.
- KORJAUKSET 59: ylimmän tason nimi `_spGeo` oli jo effects.js:ssä → ai.js ei latautunut (`updateMobs is not defined`).
- Tarkistusrivi v2.55 (+ v1.81 käyttää nyt ulottuvuuspomoa).

### v2.54 (sarvi-osumien varaääni, muistion tarkistus, pomotaulukko)
- **Sarvi-osumat** (karju, hirvi, hiidenhirvi): `TG_HIT_ALT` = {sarvet: 'isku'}, `tgHitCat(kat)` (audio.js) – kategoria, jolla ei ole yhtään
  ääntä manifestissa, soittaa varakategorian. Kun `osuma_sarvet`-äänet lisätään, ne soivat automaattisesti. Testattu oikeassa taistelussa.
- Käyttäjän päätös: pomojen alueiskut (slam, nova) ja Kalmaherran tulilinja ilman osumaääntä.
- Muistio tarkistettu: koodausmuistiinpanot v2.50–v2.53 lisätty, äänierän rutiini kattaa uudet kansiot, pomotaulukko (Tasapainoarvot).
- Tarkistusrivi v2.54.

### v2.53 (valikkomusiikki, Äänet ja musiikki -sivu, ilmoitus-/löytöäänet, taustakuvien äänet – lista 7, kohta 5)
- **Käyttäjän vastaukset:** kaksi kappaletta (valikko + tauko), paikkamerkit ilman numeroa (`valikkomusiikki.mp3`, lisää `_1`, `_2` …);
  kappaleen loputtua hiljainen tauko ja uudelleen; uusi sivu **Äänet ja musiikki**: master ylimpänä, mykistykset (kaikki, musiikki,
  ääniefektit), 6 säädintä 0–150 % (oletus 100 % = entinen taso), ilmoitus-, alue- ja ulottuvuusäänten valinnat; vanhat äänisäätimet
  siirretty pois Ohjaus-sivulta (ent. "Ohjaus ja ääni"). Ilmoitusäänet omaan kansioon: yhteinen ääni + biomeille ja ulottuvuuksille omat
  (puuttuva → yhteinen). Taustakuvat: Öinen leiri, Myrsky, Ahjo yöllä.
- **Kansiot:** `sounds/musiikki/` (valikko/`valikkomusiikki`, tauko/`taukomusiikki`; avaimet `mu/…`, lista `AANILISTA_MUSIIKKI.csv`;
  käsittely STEREO 160 kbps `MUSIC_EV`, enintään 900 s, loppuhäivytys 1,5 s, −20/−21 LUFS) ja `sounds/ilmoitukset/` (ilmoitukset/`ilmoitus`;
  biomit/`biomi_yhteinen` + 13 `biomi_<alue>` (`BIO_FI`); ulottuvuudet/`ulottuvuus_yhteinen` + 3 (`REALM_FI`); avaimet `i/…`, lista
  `AANILISTA_ILMOITUKSET.csv`). `menu_2_efektit/taustat`: `tausta_leiri`, `tausta_myrsky`, `tausta_ahjo`. Työkalu `X_PARTS`; kaikki
  välilehtinä `AANILISTA_MENU.xlsx`:ssä. Yhteensä 26 uutta paikkamerkkiä.
- **Musiikki (boot.js `__mus`)**: `want('valikko'|'tauko')`, `stop(f)`, `apply()`, `state`. Ei fade in (0,05 s naksahduksen esto);
  ulos `MU_FADE` 2 s; kappaleen loputtua `MU_GAP_MIN–MAX` 20–40 s ja uusi versio (eri kuin edellinen, jos on). Valikkomusiikki alkaa
  aloitusjakson spTitle-vaiheesta (ensi- ja palaava käynti); lukossa odottaa avausta (`muTry` avauksessa ja puskurin valmistuessa).
  main.js: `startPlay` → `stop()`; `musicTick` (frame): taukovalikko auki `PAUSE_MUSIC_T` 15 s → `want('tauko')`, pois tauolta → stop.
  Karttavaihdon sivulataus odottaa 0,55 s, jos musiikki soi (häivytys 0,5 s).
- **Voimakkuus** `volK(kategoria)` (audio.js) = master × säädin × `VOL_BASE` (cre .8, pl .8, ui .7, amb .7, notif .7, music 1) –
  100 % = entinen oletus. Mykistys: `sound` (kaikki), `musicOn`, `sfxOn` (kaikki muu). boot.js `bsVolK` sama kaava (pelin SET tai
  tallenne). Kertasiirto `_sv`: vanhat creVol/plVol (/0,8) ja uiVol (/0,7) uudelle asteikolle. `mSnd` uusi `o.cat` (ui/amb/notif) ja
  `o.pre` (m/i); intron tuuli ja linnut = amb.
- **Ilmoitukset (ui.js):** `msg` → `msgSnd` (enintään `MSG_SND_GAP` 0,35 s välein, ei 0,4 s löytöäänen jälkeen); `nextZoneBanner` →
  `biomeSnd(z)`; `realmIntro` (dungeons.js) → `realmSnd(id)`; `iSnd` kokeilee omaa ja sitten yhteistä ääntä. Valinnat `notifSnd`,
  `biomeSnd`, `realmSnd`.
- **Taustakuvat (menubg.js):** `mbgSndTick` (mbgFrame): `MBG_SND` kolmelle kuvalle, ensimmäinen 2–6 s kuvan vaihdosta, sitten
  5–14 s välein, `mSnd('taustat',…,{cat:'amb',v:.7})`.
- Testattu: muunto (.8/.4/.7 → 1/.5/1), kaava (150 % × 150 %), sivu ja veto (150 % tallentuu), kytkimet, musiikki (soitto, tauko
  kappaleiden välissä, stop, taukomusiikki 14 s ei / 15 s kyllä, jatko pysäyttää), aloitusjakso lukossa → napautus → soi → päävalikko
  → peliin = stop; ilmoitusten raja, yhteinen ääni, valinnat; taustat vain kolmessa kuvassa. Tarkistusrivi v2.53 (+ v2.24/v2.51 päivitetty).

### v2.52 (ääniprojekti MENU 2: äänten avaus, aloitusjakso, lataus, maailman intro, varmistus – lista 7, kohta 4)
- **Käyttäjän vastaukset:** selain estää äänen ennen ensimmäistä elettä → alareunaan yliviivattu kaiutin + "Napauta näyttöä kuullaksesi
  äänet"; napautus → kaiutin äänet päällä + "Äänet päällä", sitten häivytys (aikaisintaan 2 s näyttämisestä); koko jakso alkaa 2 s myöhemmin.
  Ensikäynti: studiologo, HIIDENMAA-otsikko ja riimusiirtymä soivat. Palaava kävijä: (musiikki alkaa logosta – kohta 5) + latauksen loppuääni.
  Latausnäytön ääni vain lopussa. Intron tuuli ja linnut hiipuvat pois lopussa (ohitus = nopea hiipuminen).
- **Kansio `sounds/menu_2_efektit/`** (lista `AANILISTA_MENU2.csv`, sama `AANILISTA_MENU.xlsx` toisena välilehtenä): aloitus/`studio`,
  `otsikko`, `riimusiirtyma`; lataus/`lataus_valmis`; uusi_maailma/`tuuli`, `linnut` (silmukat, työkalun act-tila ≤ 20 s + saumaton
  ristihäivytys), `pilvet_wuush`, `kamera_laskeutuu`; varmistus/`varmistus` (9 paikkamerkkiä). `M_PARTS` osa 2, profiilit `T_PROF`.
- **boot.js:** yksi AudioContext koko sivulle `window.__AC` (audio.js `audio()` käyttää samaa). `__bootSnd(ryhmä, ääni)` soittaa ennen
  pelin skriptejä (lataa manifestista vain `m/aloitus` ja `m/lataus`; taso `hiidenmaa_set.uiVol`, `sound:false` mykistää).
  Lukossa (`sndLocked`, ei automaatiossa) → `#sndHint` (css) ja kuuntelijat mousedown/keydown/touchstart (window capture, rekisteröity
  ennen ohitusta): avaava painallus EI ohita aloitusjaksoa eikä maailman introa (`stopImmediatePropagation`, kun `__splashOn` tai
  `state==='intro'`). Jakso alkaa `700 + SND_DELAY` (2 000) ms. Toimii myös maailman käynnistyksen sivulatauksen jälkeen (pend), koska
  uusi sivu on taas lukossa – merkki näkyy silloinkin.
- **Aloitusjakso:** `next()` → spStudio = studio, spTitle (vain ensikäynti) = otsikko, spTrans = riimusiirtyma. Latausnäyttö
  (`__ldDone`, index.html) → `lataus_valmis` leimahduksen hetkellä (kaikki latausnäytöt).
- **Maailman intro (main.js):** `introSndStart` (introRelease tai startIntro ilman pitoa) → tuuli + linnut `mSnd(…,{loop:true})`
  (0,15 s naksahduksen esto, ei fade in) + `pilvet_wuush`; t = 4 s `kamera_laskeutuu`. `endIntro(true)` (luonnollinen, t = 6 s) →
  silmukat hiipuvat `INTRO_FADE` 2,5 s; ohitus `endIntro()` → kaikki hiipuu `INTRO_SKIP_FADE` 0,3 s (kertaäänet 0,15 s). Huom:
  `update()` ei aja introa – `introCam(dt)` kutsutaan piirtosilmukassa (testeissä kutsu suoraan).
- **audio.js:** `mSnd` palauttaa kahvan `{src,g,done}` (ennen true), `o.loop`; `mStop(kahva, s)` häivyttää ja pysäyttää. Manifesti
  ladataan heti (`creInit()` tiedoston lopussa, `mLoad` manifestin tultua) → intron äänet valmiina sivulatauksen jälkeen.
- **Varmistus:** `keyDialog` soittaa `varmistus`, kun nappeja ≥ 2 (kysymys + peruutus); näppäimen odotus (1 nappi) ei soita.
- Tarkistusrivi v2.52. Rivi v2.11 korjattu: manifesti ladataan nyt heti, joten rivi tarkistaa vain olentojen avaimet (ei `t/ p/ m/`).
- Testattu: lukittu autoplay (`--autoplay-policy=document-user-activation-required`, `navigator.webdriver` false): merkki, 2 s viive,
  napautus → running, otsikko ei ohitu, merkki häipyy; ensikäynnin studio 2,8 s ja otsikko 6,3 s; intro luonnollinen/ohitus 1 s/4,5 s.

### v2.51 (ääniprojekti MENU 1: valikkojen napit ja säätimet – lista 7, kohta 3)
- **Käyttäjän vastaukset:** äänet kaikissa pelin ulkopuolisissa valikoissa; kaikki liukusäätimet napsuvat (yksi naputusääni, jota peli
  toistaa tiheästi ja hiljaa vain säädintä liikutettaessa, ei paikallaan pidettäessä); Ultra-ääni kun Ultra asetetaan (säädin vapautetaan);
  Extra-grafiikassa sama ääni violetille ja punaiselle, oma ääni puiselle (Pois).
- **Kansio `sounds/menu_1_valikko/`** (raw/<ryhmä>/ → valmiit/<ryhmä>_valmis/, lista `AANILISTA_MENU1.csv` + `sounds/AANILISTA_MENU.xlsx`):
  napit/`hover`, napit/`klikkaus`, liukusaatimet/`naputus`, esiasetus/`ultra`, extra/`extra_paalle`, extra/`extra_pois` (6 paikkamerkkiä).
  Työkalu: `M_PARTS` (process_sounds.py) = sama käsittely kuin pelaajan osilla, avaimet `m/<ryhmä>/<ääni>_<n>` (numeroton = `_0`),
  profiilit `T_PROF` (hover 0,3 s −29 LUFS, klikkaus 0,4 s −24, naputus 0,12 s −27, ultra 3 s −20, extra_paalle 1,5 s −22, extra_pois 0,8 s −24).
- **Peli (audio.js):** `mSnd(ryhmä, ääni, {v,p,pj})` 2D-toisto, taso uusi asetus **Valikkoäänet** `SET.uiVol` (oletus 70 %, Ohjaus ja ääni);
  `mLoad` hakee kaikki `m/`-äänet heti. Delegoidut kuuntelijat (capture): `mouseover` → hover (uusi nappi, ei 350 ms klikkauksen jälkeen –
  sivu piirtyy uudelleen), `click` → klikkaus tai Extra (`.uo`: arvo = `SET_DEF` tai `shUltra` off → extra_pois, muuten extra_paalle),
  `mousedown`/`keydown` → `mWake` (AudioContext käyntiin). Rajaus `MENU_SEL` = #menu, #settings, #keyDlg, #deadS, #winS; napit `MENU_BTN`.
  Mouse-tapahtumat (ei pointer), koska virtuaalinen osoitin VC lähettää MouseEventejä.
- **Liukusäädin** (settings.js mousemove vedon aikana) → `mSliderMove` → `mSliderTick` (rAF): naputus `MSND.tickDt` 55 ms välein, voimakkuus
  `MSND.tickV` 0,35, loppuu 80 ms liikkeen pysähtymisestä. **Ultra:** `sPreset`-säätimen vapautus tasolle 7 → `mSnd('esiasetus','ultra')`.
- Huom: ennen ensimmäistä klikkausta/näppäintä selain ei salli ääntä (AudioContext odottaa käyttäjän elettä) → ensimmäiset hoverit hiljaa.
- Testattu oikealla hiirellä (Playwright): hover, klikkaus, Extra päälle/pois, säätimen veto (10 naputusta / 0,35 s), paikallaan 0 naputusta,
  Ultra vapautuksessa, pelin reppu-nappi hiljaa; oikea puskuri soi ja 0 % mykistää. Tarkistusrivi v2.51.

### v2.50 (äänierä: tömähdykset, rakentaminen, valikot – käyttäjän lista 7, kohdat 0–2)
- **Uudet äänet** (käyttäjän commit "ääniä lisää 1213"): puun tömähdys `_0` (2,35 s), `_1` (0,44 s), `_2` (4,62 s); rakentaminen: asetus,
  korjaus, purku, valmistus; valikot: kartta (+ `_1`), puolitus, rakennusvalikko, reppu, siirto, sulje.
- **process_sounds.py:** tiedostokohtainen profiili `F_PROF` (käsitellyn nimen mukaan, ohittaa `t_prof`:n): `puu_tomahdys_2` 5,2 s, häivytys
  2,6 s (selvä pitkä hiipuminen ~2,0 → 4,6 s); `_0` 2,4 s / 0,35 s; `_1` 0,8 s / 0,12 s. Hyvin lyhyt ääni: jos leikattu alle 0,12 s, uusi
  leikkaus −66 dB:llä (ei askel/silmukka), ja hylkäysraja 0,05 → 0,015 s – `sulje.mp3` (~0,04 s naksahdus + häntä) hylättiin ennen
  "käytännössä hiljaa" → nyt 0,15 s.
- **Tömähdys koon mukaan** `tomahdysIx(H)` (state.js, `fallTree`): H = `TREE_H` × koko; ≥ `TOM_BIG` 9,5 m → `_2` (aarnipuut 17–24 m ja
  suurimmat kuuset/koivut/männyt), < `TOM_SMALL` 4,5 m → `_1`, muut `_0`/`_1` satunnaisesti. `plSnd` uusi `o.v_ix` = sallitut versionumerot
  (jos yhtään ei ole, kaikki). Puiden H-jakauma (kartta 0): kuusi 3–11,6 (mediaani 5,7), koivu 2,1–12,4 (6,2), kelo 3–5,7, mänty 5,9–10,9
  (8,2), aarnipuu 16,8–24,1.
- **Repun sulkeminen** soittaa saman `reppu`-äänen 8 % korkeammalta (`REPPU_CLOSE_P` 1,08, ui.js `closePanels`; plSnd:n ±5 % vaihtelu päälle).
- Tarkistusrivi v2.50.

### v2.49 (Hautakummun suu, nummen usva, pehmeä pilvimatto – käyttäjän pyynnöt)
- **Hautakumpu maahan (KORJAUKSET 58):** `stoneCol`/`gmin` (landmarks.js) – portin pylväät, sivukivet, portaat, tulimaljat, riimulaatat ja
  kummun pystykivet ulottuvat matalimman nurkan alle. Kumpuun lovi portin taakse (`barrowMound`: × (1 − sstep(6,4, 8, bdx)·sstep(4,6, 3,2, |bdz|))),
  lovessa kivimassa 3,4 × 6,6 × 7,4 m + 6 kiveä päällä → aukosta ei näe läpi eikä takaa näy mustaa.
- **Luolakäytävä `barrowCave`:** aukko = näkymätön ikkunataso (colorWrite pois, stencil 1, syvyystesti päällä → pelaaja/maasto edessä peittää).
  Sen läpi piirretään (stencil = 1, ei syvyystestiä) 9 m käytävä, joka kapenee 3,2 → 2,1 m ja laskee 1,3 m (kivitekstuuri, lämmin hehku
  suulla verteksiväreinä), ja `CAVE.N` = 7 mustaa levyä peitolla 0,3 poikkileikkauksen kokoisina → pimeys syvenee. Kupera käytävä → levyt
  ovat oikein ilman syvyyttä. Valoisuus `barrowCaveTick(light)` (environment). Ryhmä `noMerge`, läpinäkyvät eivät yhdisty.
- **Kalmanummen usva:** `moorK` → `moorDay()` (päivän numerosta: `MOOR_P` = 60 % täysi 1, muuten `MOOR_LO` 0,55–0,8; v2.49: 50 % / 0,3–0,55), sisään ja ulos pehmeästi
  (dt × `MOOR_IN` 0,2 ≈ 5 s; ennen 0,13). v2.63 Aarnimetsän tapaan miedommin: kaukoraja `MOOR_FAR` 52 m (ennen 80), lähiraja 3 m, harmaa `MOOR_GREY` 0,7 (ennen 0,55),
  kylläisyys −`MOOR_SAT` 42 % (ennen 32 %), aurinko −25 %, taivasvalo −20 %, auringon hehku −50 %, säteet −60–80 %.
  Sumu: near → 4 m ja far → `MOOR_FAR` 80 m (lerp moorK:lla, vain lyhentää; Ultran pitkällä piirtoetäisyydellä prosenttikerroin ei näkynyt); taivas/sumun väri kohti `cMoor` 0x8b9094 (× 0,55); värikylläisyys kankaalle
  `saturate(1 − 0,32·moorK)` (`moorSatSet`, vain muuttuessa; luolastossa nollataan).
- **Pehmeä pilvimatto Ultralla:** `deckSoftSet` (render.js, kutsu `applyGfx`): saumaton kohinatekstuuri (kokonaislukutaajuudet, toisto 1,7)
  ja reunan häivytys varjostimessa paikallisista koordinaateista: smoothstep(940 → 200 m)², taso 1 880 m. Muilla tasoilla vanha matto.
  Huom. vanhassa matossa tekstuurin siirtymä (RepeatWrapping) siirtää myös reunan häivytystä → raja liikkuu taivaalla; Ultrassa korjattu.
- Tarkistusrivi v2.49 (+ v2.43-rivi: lovi).

### v2.48 (sakeampi sumu ja aamumatto – käyttäjän pyyntö)
- **Sumu** (`WEATHERS.sumu.fog`) 0,3 → **0,15**: sumun alku noin 16 → 11 m ja loppu 81 → 63 m (päivällä, noin 22 % lyhyempi näkyvyys).
- **Pilvimatto** `DECK_P` 0,5 → **0,6**.
- **Aamumatto:** päivinä, joille mattoa ei ole arvottu, `DECK_MORN_P` = 70 %:lla matto on taivaalla yöstä aamuun (`m:1`, ikkuna dayT 0,03 → 0,27–0,36,
  peitto 0,35–0,65) ja väistyy aamupäivällä (häivytys 0,05 ≈ 1,2 h). Sama `deckTick`-ikkuna, joten säteet/aurinko himmenevät samoin.
- Tarkistusrivi v2.48 (+ v2.44/v2.47-rivit päivitetty).

### v2.47 (taivaan päiväkohtaisuus – käyttäjän pyynnöt)
- **Pilvimatto** `DECK_P` 0,28 → **0,5** (noin joka toinen päivä).
- **Linssiheijastus** oma päiväkerroin `flareDay()` 0,9–1,1 (±10 %); ennen heijastus seurasi säteiden päivävahvuutta 0,3–1. `RAYS.kf` (environment.js),
  `drawRays`: säteet `K` ja heijastus `KF` erikseen; `raysPeek`/piirto käynnissä, jos jompikumpi on päällä.
- **3D-pilvipäivät** `CLOUD_P` = 70 % päivistä (`cloudDay`, päivän numerosta). Muina päivinä selkeällä/sumuisella säällä pilvet häipyvät (~20 s), ellei
  kova tuuli (7 → 11 m/s), myrsky (wDark) tai sade tuo niitä; pilvisellä ja sateisella säällä kuten ennen (`cloudDayTick` × peitto).
- **Pilvet ylemmäs:** jokainen pilvi nousee `CLOUD_LIFT` = 3 × oma korkeutensa (geometrian korkeus × koko) → 171–334 m (ennen 96–156 m).
  Pilvikansi pysyy 128 m:ssä (piirtyy pilvien alle → myrskyllä pilvet näyttävät roikkuvan kannen alla; nostettuna 1 000 m piirtoraja leikkaisi reunat).
- **Selkeällä 3D-pilvet 10 % läpinäkyvämmät** (`CLOUD_CLR_T`, pehmeä siirtymä `cloudClrK`); muilla säillä ennallaan.
- Huom. tässä erässä toistui KORJAUKSET 49 (`//` rivin keskellä kommentoi `deckRnd`:n pois) – huomattiin testissä ennen committia.
- Tarkistusrivi v2.47 (+ v2.37/v2.44-rivit päivitetty).

### v2.46 (repun vilkkuminen ja puolitus, pehmeämmät pilvet, hukkumisen tarkistus – käyttäjän palaute)
- **Repun sininen ruutu vilkkui sekunnin välein ja puolitus epäonnistui välillä:** soihtu kädessä `player.js` merkitsi repun likaiseksi joka sekunti
  (polttoainepalkki) → koko reppu/arkku piirrettiin uudelleen → hiiren alla oleva korostus katosi ja kesken osunut piirto saattoi hukata valintaklikkauksen
  (painallus ja vapautus eri elementeissä). Korjaus (ui.js): palkit päivitetään paikallaan (`slotBar`, `invBarsTick`, lippu `invBarDirty`; myös kilven
  korjautumispalkki), ja painalluksen aikana (enintään 1,5 s, `uiBtnHeld`) taustalta tuleva täysi piirto odottaa vapautukseen. Testi: 20/20 puolitusta
  satunnaisilla painalluksen kestoilla, ruutuelementti pysyy samana 3,5 s (KORJAUKSET 57).
- **Pilvet** (render.js): 1,25× leveämmät/pidemmät; noin 30 % isoja (× 1,4–1,75 lisää, + 8 palloa), noin 25 % kohoaa (pystykasvu × 1,5–2,1, korkeus + 10–30 m).
  Pohjakerros pehmeä (0,42 × säde, ennen 0,22; pallojen alla 1,2 × säde) → ei terävää reunaa pohjan ja kyljen välissä. Edelleen 26 pilveä, kukin yksi mesh.
- **Hukkumisen tarkistus (v2.18 suunnitelma):** kaikki arvot ennallaan ja testattu (kellunta −1,31…−1,24 m, kestävyys 100 → 84 / 3 s, vahinko alkaa 1,00 s
  pään jäätyä pinnan alle, ~9,7 HP/s ≈ 10, veltto vajoaminen `pDeath.water`). **Vika korjattu:** hukkumiskuoleman ääni ei soinut, koska kuolinsyy ja
  vesilippu nollautuvat ennen äänen tarkistusta → audio.js lukee myös `pDeath.water`. Tarkistusrivi lukitsee suunnitellut arvot.
- Tarkistusrivit v2.46 (3 kpl).

### v2.45 (terävät soihtuvarjot – käyttäjän pyyntö)
- **Extra-grafiikka › Varjot › Terävät soihtuvarjot** (`SET.torchSharp`, oletus pois, ei esiasetuksissa; render.js `TORCH_SH`/`torchSharpOn`/`torchShadowApply`):
  käsisoihdun varjokartta 1024 px (oletus 40 px), päivitys joka ruutu (ai.js; myös hitaalla päivitystiheydellä), kantama 7 m (oletus 2,4 m, player.js),
  bias −0,0035, täytevalo 25 % (oletus 45 %) → selvärajaiset varjot. Laatu heikkenee matkan kasvaessa luonnostaan (kuutiokartan pikseli levenee).
  Päällä myös, vaikka tulien varjot olisivat pois (ei, jos varjot kokonaan pois). Tulinuolet eivät heitä varjoa (ennallaan).
- Extra-grafiikan otsikot: Varjot (+ terävät soihtuvarjot), Vesi, **Efektit** (Ultra-savut siirretty tänne).
- Tarkistusrivi v2.45.

### v2.44 (satunnainen pilvimatto – käyttäjän pyyntö)
- Myrskyn pilvikansi (`cloudDeck`) myös satunnaisina päivinä millä säällä tahansa (environment.js `deckDay`/`deckTick`/`deckRnd`): päivän numerosta
  arvottu, `DECK_P`=28 % päivistä (testi 31 % / 200), peitto 0,30–0,65 (myrsky 0,92), keskikohta aamusta iltaan (0,3–0,75), kesto 25–60 % vuorokaudesta,
  pehmeä tulo/meno (0,05). Pilvikannen peitto = max(myrsky, matto).
- Matto himmentää: auringonsäteet × (1 − 0,9·matto), auringon hehku × (1 − 0,8·matto), auringon valo × (1 − 0,35·matto).
- Tarkistusrivi v2.44.

### v2.43 (hautakumpu, savut, liekit – käyttäjän pyynnöt)
- **Hautakummun ja portin väli umpeen** (world.js `barrowMound`, `BARROW_EXT`=5,2): kumpu (r 10, h 6,5) jatkuu portin taakse kielekkeenä, joka laskee
  nollaan juuri ennen porttia (8,5 → 10,2 m keskeltä), leveys ±4,2 m → ±6,5 m. Portin kohta ja portaat ennallaan (kieleke 0 portilla ja edessä).
  Maaston väri nurmi myös kielekkeellä (render.js: `barrowMound > 0,2`).
- **Savujen optimointi** (dungeons.js `SMK`, `smkDraw`): usva (72) ja höyry (48) piirretään yhdellä instanssimeshillä (kamerapäin kääntyvät tasot,
  sama väri/tekstuuri/alfa kuin SpriteMaterial; instanssit lajitellaan kaukaa lähelle) → ennen jopa 120 piirtokutsua, nyt 1. Normaalissa maailmassa
  (portit, arkkukivet, rauniot, kumpu) savut ilmestyvät vasta `SMK_R0`=28 m:ssä ja ovat täydet `SMK_R1`=18 m:ssä (ennen 60 m), määrä `SMK_K`=80 %.
  Höyrypuhurit 24 m:stä (ennen 30 m). Luolastoissa määrä ennallaan (vain yksi piirtokutsu). Samassa ruudussa piirto vs. spritet: 0,012 % pikseleitä
  (max 12/255). **Extra-grafiikka › Ultra-savut** (`smokeUltra`, ei esiasetuksissa) = v2.42:n savut (60 m, täysi määrä, spritet).
- **Liekit aina ylöspäin** (models.js `FLAME_UP`/`flameUp`/`flameUpTick`, main.js ennen piirtoa): käsisoihdun (myös selässä/maassa) ja tulinuolen liekit pysyvät
  kärjessään, asento maailman pystyyn (ankkuri `f.userData.fa`). Kiinteät liekit (nuotiot, telineet, seinäsoihdut) olivat jo pystyssä.
- Tarkistusrivit v2.43 (3 kpl).

### v2.42 (low poly -kolmioiden sävytys takaisin – käyttäjän palaute)
- **Ongelma:** v2.33–2.41 vaalensi varjoja siirtämällä osan auringosta tasaiseksi valoksi (`shAmb`) → kolmioiden kirkkauserot (NdotL) latistuivat,
  esim. illalla vuorten muodot eivät erottuneet kuten ennen.
- **Nyt:** vaalennus k = 1 − `shDepth` jaetaan: `SH_FILL`=30 % tasaisena valona (vastavalon pinnat eivät mustu) ja loput suoraan varjoon varjostimessa:
  varjo `mix(s, 1, L)`, L = k(1−f)/(1−kf) → valaistu tasainen maa ja varjot yhtä kirkkaat kuin v2.41, mutta kolmioiden sävyerot ~70 % vahvemmat.
- **Tekniikka** (render.js): ShaderChunk-paikkaus (`lights_fragment_begin`, `shadowmask_pars_fragment`, apufunktiot `hmRad`/`hmLift` `shadowmap_pars_fragment`:iin).
  three r128:ssa ei ole varjon voimakkuutta → L koodataan auringon varjon säteeseen: `radius = SUN_SH_BASE + 1000·round(L·100)`; perussäde (1 / pehmeä 3,5)
  puretaan ennen PCF:ää. Koskee vain suuntavaloa. `HM_OK` = paikkaus onnistui (tarkistus).
- Tarkistusrivi v2.42; v2.33-rivi päivitetty.

### v2.41 (suorituskykyoptimoinnit – käyttäjän pyyntö: FPS paremmaksi ilman näkyviä muutoksia, Ultra lähes ennallaan)
- **Mittaus ennen** (headless, Medium): pelilogiikka ~0,5 ms/ruutu → FPS:n ratkaisee piirto. Pääpiirto ~790k kolmiota / ~390 kutsua; varjopassi piirsi
  kokonaiset 70 m puuruudut, jotka leikkasivat varjokameran: 150–350k kolmiota, joista vain 43–95k varjoalueella; tulen varjokuutio (6 sivua) jopa ~6 M.
- **1. Kaukaiset puut kevyemmin** (`SET.treeLod`, resources.js `NGEO_LOW`, `updateChunkVis`): koivu/mänty/aarnipuu-ruuduille kaukomalli (oma
  InstancedMesh, joka **jakaa saman instanceMatrix-puskurin** → kaadot, kasvu ja siirrot näkyvät molemmissa). Koko ruutu vaihtuu, kun sen lähin reuna on
  yli `treeLod` m kamerasta. Kaukomallista pois vain rungon huojuntajaot ja ohuet oksalaatikot (koivu 388 → 216, mänty 224 → 128), aarnipuun
  kärkikartiot 5 → 3 sivua. Täydet mallit ennallaan (`koivuBase(seg,spots)`, `brParts(type,mode)`, `mantyGeo(seg,oct)`, `aarniGeo(tipSeg)`).
- **2. Varjojen optimointi** (`SET.shOpt`, `SHP`, `shpTick`/`shpFire`): varjomallityyppien ruudut (puut, kivet) eivät heitä varjoa (`userData.cs0` =
  alkuperäinen, palautuu pois kytkettäessä). Varjon heittävät erilliset InstancedMeshit, joihin kopioidaan vain ne instanssit, joiden pallo leikkaa auringon
  varjokameran frustumin (+10 m) ja joiden ruutu on näkyvissä (sama joukko kuin ennen, mutta puu kerrallaan). Haku: ruudukko (`nodesNear`), laajalla
  alueella (yli 160 m, Ultra 220 m varjot) kaikki solmut. Uudelleen, kun varjon keskus tai kamera liikkuu 5 m, puiden matriisit muuttuvat (`shpVer` =
  ruutujen instanceMatrix-versioiden summa), `shLod` vaihtuu tai 1,5 s kuluu (aurinko liikkuu); vähintään 0,12 s välein.
  - **Yksinkertaiset varjot** (`SET.shLod`, `NGEO_SHF`): yli `shLod` m päässä varjon keskuksesta (koivu 108, mänty 80, kuusi 42 kolmiota; 5-sivuiset kartiot, oktaedrit).
  - **Maaston taakse jäävät pois**: yli 30 m (`SH_OCC`) päässä olevat, joiden latva (tai 60 % korkeus) ei näy silmästä 4 m (`SH_EYE`) kameran yläpuolelta
    (`shpSeen`, 10 maastonäytettä) → varjo latautuu ennen kuin harjanteen yli näkee.
  - **Tulien ja soihdun varjot** (`SHP.fire`): täydet mallit valojen varjokameran kantamalta (päivitys valon liikkuessa 1 m).
  - **Tekniikka:** three r128 testaa varjopassissa kerrokset **pääkameraa** vasten (KORJAUKSET 55), joten varjomallit ovat aina `visible=false` ja
    `renderer.shadowMap.render`-kääre näyttää auringon mallit auringon varjon ajan ja tulien mallit pistevalojen ajan (kaksi kutsua, `needsUpdate` palautetaan).
- **3. Säteiden pikseliluku taustalla** (render.js `raysPeek`/`raysEval`/`RPK`): WebGL2: yksi suorakulmio PIXEL_PACK_BUFFERiin + `fenceSync`, tulos
  haetaan valmistuttua (`getSyncParameter`) → ei näytönohjaimen odotusta. WebGL1: yksi suorakulmioluku joka 4. ruutu (ennen 9 erillistä lukua).
- **4. Kaukaisten rakennusten yhdistäminen** (pieces.js `bmTick`/`bmMerge`/`BMC`, asetus `mergeSt`): 24 m solut yli 70 m päässä yhdistetään materiaaleittain
  (sama geometria/materiaali/varjot), alle 60 m puretaan. Alkuperäiset meshit vain piilotetaan (säteen osumat toimivat). Ei: tulet, säiliöt, ovet, lasit,
  hehkuvat, renkaat (`bmOk`). Vaurio/lisäys/poisto solussa → purku (`bmDirty` markShadowDirty:stä). Yksi uusi solu per tarkistus (ei nykäisyä).
  `applyGfx` purkaa kaikki ennen yksityiskohtien vaihtoa.
- **5. Muistivaraukset**: kamera (`_camDir`), hakkuuasento (copy eikä clone joka ruutu), `indoorScore` (`_inO`), tähtäysviiva (`_prV`).
- **DEV-mittari** (Ä › Suorituskykymittari, `perfTick` main.js): ruutuaika, FPS, piirtokutsut ja kolmiot (pääpiirto), varjomallit (+ tuli, piilossa), yhdistetyt solut.
- **Asetukset ja esiasetukset** (Grafiikka › Suorituskyky): `treeLod` Low 60 / Low+ 60 / Medium- 70 / Medium 80 (oletus) / Medium+ 100 / High 100 / High+ 120 / Ultra 140 m
  (0 = pois); `shLod` 25/25/30/40/45/55/70/90 m (0 = kaikki tarkat); `shOpt` päällä (ei esiasetuksissa). Vanhoille tallenteille `treeLod`/`shLod` esiasetuksen mukaan (`nk`).
- **Tulokset** (sama ruutu ilman/kanssa, olennot piilossa, 800×500):
  - Varjomallit yksinään: **0 eroavaa pikseliä** 6 paikassa (Ultra ja Medium). Nuotio yöllä: 0,000 %.
  - Kaikki päällä: Ultra ≤ 0,017 % pikseleistä (alipikselin oksat horisontissa), Medium ≤ 0,07 %, Low+ ≤ 0,05 %.
  - Varjopassin puu/kivikolmiot: alku 6,1 M → 31k, koivulehto 338k → 67k, korpi 296k → 67k, aarni 1,75 M → 97k; kutsut alku 1131 → 10.
  - Pääpiirron puuruudut −11…16 % kolmioita. Rakennusten yhdistäminen: sama kuva (0 eroa), testitukikohdassa −65 kutsua.
- Tarkistusrivit v2.41 (3 kpl), v2.37-rivi päivitetty (`raysEval`). Huom. tarkistuksen rivit v1.90 ja v2.08 epäonnistuvat satunnaisesti (arvottu paikka) – uusinta OK.

### v2.40 (säteet elävämmiksi, peitto suunnittain – käyttäjän pyyntö)
- **15 % läpinäkyvämmät:** säteen voimakkuus `RAYS_A`=0,136 (ennen 0,16).
- **Epäsäännölliset ja elävät:** 18 sädettä (ennen 14), jokaisella omat rytmit: paksuus (`ws`, kaksi siniaaltoa), suunnan huojunta (`as`/`aa`),
  pituus (`ls`), kirkkaus (`fs`), epäsymmetrinen kiila (`w1`/`w2`). **Harvemmin:** näkymiskynnys `sstep(,5; ,9)` (ennen ,42–,85).
- **Peitto korjattu – kaikki säteet katoavat:** v2.38:n "pehmeät säteet jäävät 45 %:iin" oli väärä tulkinta (`RAYS_SOFT` poistettu).
  Nyt `raysPeek` lukee 9 pistettä (keskus + 8 suuntaa 0,65 × kiekon säde) → `RAYS.dir[8]`; säde katoaa, kun sen oman suunnan puoli kiekosta
  peittyy (`rayOcc`: alas 22/s ≈ lähes heti, ylös 6/s). Osittain peitettynä vain peitetyn puolen säteet, kokonaan peitettynä kaikki.
  Heijastus × `RAYS.occP` (koko kiekon näkyvyys). Testattu laatikolla: puolikas → `00111100`, koko → `00000000`.
- Tarkistusrivi v2.40 (+ v2.35/2.37/2.38-rivit päivitetty).

### v2.39 (auringon hehku pienemmäksi – käyttäjän pyyntö)
- Hehkusprite `sunGlow` 150 → `SUN_GLOW_S`=90, voimakkuus × `SUN_GLOW_K`=0,45 (environment.js updateSky).
- Taivaskupolin hehku kapeampi ja himmeämpi: `pow(s,160)*.3+pow(s,24)*.07+pow(s,4)*.03` (ennen `pow(s,90)*.55+pow(s,10)*.16+pow(s,3)*.05`).
- Auringon kiekko ennallaan (pikselipeitto `raysPeek` lukee sen väriä). Tarkistusrivi v2.39.

### v2.38 (auringon suorakulmio, pilvien syvyys, säteiden peitto – käyttäjän pyyntö)
- **Suorakulmio auringon ympärillä (todellinen syy):** taivaskupolin varjostin käytti interpoloitua suuntaa `vD` normalisoimatta → kolmion sisällä
  lyhyempi vektori, jolloin jyrkkä hehku `pow(s,90)` seurasi kupolin (24×14) nelikulmioita. Korjaus: `vec3 d=normalize(vD)` pikselissä (KORJAUKSET 54).
  (v2.35 poisti 3D-säteet, mutta neliö tuli myös tästä.)
- **Pilvet:** ei puhtaan valkoiset (`cCloudDay` 0xe4e9ef, pallot 0xeef1f5 × 0,93–1, pohjakerros 0xb6bcc6), itsevalaisu `.26*light+.1` (ennen `.55*light+.12`)
  → auringon puoli kirkas, varjopuoli harmaampi. `cloudShade()` (render.js): kärkivärit tummuvat alaspäin (pohja ×0,72) ja alaspäin osoittavat pinnat hieman.
- **Säteiden peitto:** `RAYS.occ` = maasto (3/s, kaikki), `RAYS.occP` = este kiekon edessä (alas 22/s ≈ lähes heti, ylös 6/s). Kovat säteet (`q.h`, 60 %)
  ja linssiheijastus × `occP`; pehmeät jäävät `RAYS_SOFT`=45 %:iin. Pikseliluku joka 2. ruutu.
- Tarkistusrivi v2.38.

### v2.37 (säteet takaisin – käyttäjän palaute "minne säteet katosivat")
- **Väärä tulkinta v2.36:ssa:** pyyntö "aamu–ilta välillä vahvana ja sitten alkaa mennä pois" = vahvat koko päivän (aamusta iltaan) ja hiipuvat
  vasta illan jälkeen. v2.36 teki päinvastoin (keskipäivä 6 %), lisäksi 35 % päivistä ilman säteitä ja tiukka sädekynnys → käytännössä ei mitään.
- **Nyt:** `RAYS.k` = sää × `sstep(-0,04; 0,35; el)` (hiipuu auringon laskiessa, yöllä pois) × päivävahvuus; keskipäivän hiipuminen poistettu.
  `raysDay()` 0,3–1 (`RAYS_MIN`), ei tyhjiä päiviä. Sädekynnys `sstep(,42; ,85)` (v2.35 ,25–,75; v2.36 ,55–,92).
- **Peitto varmemmaksi:** tyhjä pikseliluku (kaikki 0) = ei tietoa → ei piiloteta; `RAYS.pix` tasoitetaan (puolet uutta lukua kerrallaan).
- Huom. tarkistuksen rivi v1.90 (pomon osat putoavat) epäonnistuu satunnaisesti (arvonta) – uusinta-ajo OK; ei liity tähän.
- Tarkistusrivi v2.37 (korvaa v2.36-rivin).

### v2.36 (säteiden ja linssiheijastuksen ajoitus, peitto – käyttäjän pyyntö)
- **Vuorokausi:** vahvimmat aamulla ja illalla (matala aurinko); keskipäivää kohti hiipuvat jäännökseen `RAYS_NOON`=0,06
  (`lerp(RAYS_NOON,1,sstep(1,05; 0,4; el))`). Koskee säteitä ja linssiheijastusta.
- **Päiväkohtainen vahvuus** `raysDay()` (render.js): päivän numerosta `dayN` arvottu, sama koko päivän: `RAYS_NONE`=35 % päivistä ei säteitä,
  muuten 0,3–1 × aiempi vahvuus (aiempaa kevyemmäksi, ei vahvemmaksi).
- **Peitto:** `raysPeek()` lukee piirron jälkeen (main.js) auringon kiekon kohdalta 5 pikseliä (`readPixels`, joka 3. ruutu, vain kun säteitä on).
  Kiekon väri (lämmin, sininen < 0,95 × punainen) = näkyy; puu, rakennus, hahmo tai valkoinen pilvi edessä → `RAYS.pix` laskee → säteet ja
  heijastus häipyvät nopeasti (×9/s), palaavat rauhallisemmin (×3/s). Maaston marssi säilyy (myös ruudun ulkopuolinen aurinko).
- **Harvemmin näkyvät säteet:** yksittäisen säteen näkymiskynnys `sstep(,55; ,92)` (ennen ,25–,75) → kerralla vähemmän säteitä.
- Tarkistusrivi v2.36.

### v2.35 (auringonsäteet uusiksi, linssiheijastus – käyttäjän pyyntö)
- **Vika:** auringon ympärillä näkyi vaalea neliö: vanhat 3D-säteet (`sunShafts`, pitkät additiiviset tasot) näkyivät päistään, kun katsoi aurinkoa kohti.
  Poistettu kokonaan (render.js, environment.js, camera.js).
- **Uudet säteet näytöllä** (render.js `RAYS`, `drawRays`; piirto main.js ennen 3D-piirtoa): puolikkaan resoluution 2D-kangas `#raysC`
  (`mix-blend-mode: screen`). 14 pehmeää kiilaa (3 kerrosta, säteittäinen liukuväri) auringon näyttöpisteestä; jokaisella oma kääntymisnopeus
  kameran käännöksestä `k` ja kallistuksesta `j`, joten säteet liikkuvat toisiinsa nähden; näkyvyys `sin(camYaw·f + camPitch·fp + …)` → osa piiloutuu ja
  ilmestyy kääntyessä (pehmeä siirtymä). Voimakkuus `RAYS.k` (environment.js updateSky): selkeä sää, aurinko taivaalla, ei sisällä, Aarnimetsässä −70 %,
  matalalla auringolla vahvemmat. Maaston peitto `RAYS.occ`: marssi kameralta kohti aurinkoa (6–300 m). Häipyvät, kun aurinko on ruudun ulkopuolella.
- **Linssiheijastus** (`SET.flare`, asetus "Linssiheijastus", oletus pois, vain Ultra-esiasetuksessa): 6 haaleaa värirengasta (`RAYS_FL`) linjalla
  auringosta ruudun keskipisteen kautta; voimakkain, kun aurinko on keskellä, ja liikkuu/häviää katseen kääntyessä pois.
- Asetus "Auringon valonsäteet" (`shafts`) ennallaan: pois Low/Low+/Medium-. Vanhoille tallennuksille `flare` esiasetuksen mukaan (`nk`).
- Tarkistusrivi v2.35.

### v2.34 (varjot kaikkialla vaaleammat + vuorokausivaihtelu – käyttäjän pyyntö)
- **Metsissä** (koivulehto, korpi, jäkäläkangas, aarnimetsä) varjot 20 % vaaleammat (`FOREST_SH`=0,2); avoimilla 40 % ennallaan.
- **Vuorokausi (`SH_TOD`=0,15):** varjon syvyys × 1,15…0,85 auringon korkeuden mukaan (`sstep(-0,12; 1,3; el)`): keskipäivällä 15 % vaaleampi,
  hämärässä ja yöllä (kuun varjot) 15 % tummempi kuin perustaso. Syvyys `shDepth` = (1 − biomin vaalennus) × vuorokausikerroin, rajattu 0…1.
  Esim. avoin keskipäivä 0,6 × 0,85 = 0,51; metsä yöllä 0,8 × 1,15 = 0,92 (1 = alkuperäinen v2.32:n varjo).
- Tarkistusrivi v2.34.

### v2.33 (valinnan säilyminen, avointen biomien varjot – käyttäjän palaute ja pyyntö)
- **Vika:** valinta (vasen) + oikea klikkaus kohteeseen ei puolittanut, vaikka Shift-slider toimi. Syy: jos osoitin liikkui napsautuksen aikana
  yli 6 px, alkoi raahaus, joka pudotti omaan ruutuun ja tyhjensi valinnan (Shift + vasen ei aloita raahausta, siksi Shift-tapa toimi).
  Korjaus (ui.js mouseup): raahaus omaan ruutuun = valinta (`selectFor`, oikealla puolikas). KORJAUKSET 53.
- **Varjot avoimissa biomeissa 40 % vaaleammat** (environment.js `OPEN_BIOMES`, `OPEN_SH`=0,4, `OPEN_RATE`=0,35/s → n. 5–8 s häivytys, `openK`):
  40 % auringosta siirtyy aurinkoväriseksi tasaiseksi valoksi `shAmb` (render.js; voimakkuus × auringon korkeus, väh. 0,15) → valaistu maa
  pysyy yhtä kirkkaana, varjot ja varjopuolet vaalenevat. Avoimet: niitty, ranta, meri, nummi, tunturi, rakka, vuori, huiput, suo.
  Metsät ennallaan: koivulehto, korpi, jäkäläkangas, aarnimetsä. Veden varjostin saa saman valon (`uAmbC`).
- Tarkistusrivit v2.33 (2 kpl).

### v2.32 (valitse–klikkaa-puolitus pelin osoittimella – käyttäjän palaute)
- **Vika:** repussa/arkussa valinta (vasen klikkaus) + oikea klikkaus kohderuutuun ei puolittanut eikä Shift avannut slideria, vaikka oikea raahaus toimi.
  Syy: hiiren lukituksen aikana Chrome ei lähetä `contextmenu`-tapahtumaa lainkaan, ja tämä tapa nojasi siihen (raahaus käyttää `mouseup`:ia).
  Headless-testissä lukitus on korvattu, joten `contextmenu` tuli ja testi meni läpi (KORJAUKSET 53).
- **Korjaus (input.js):** VC:n `mouseup`-polku lähettää oikean napin vapautuksesta itse `contextmenu`-tapahtuman osoittimen kohtaan
  (Shift vapautushetkeltä); selaimen oma `contextmenu` ohitetaan VC:n ollessa päällä, joten mitään ei tapahdu kahdesti.
  Oikean raahauksen jälkeinen `contextmenu` syödään entiseen tapaan (`dragEat`).
- Tarkistusrivi v2.32 (lähde + toiminto pelin osoittimella).

### v2.31 (poimintaäänen sävy – käyttäjän pyyntö)
- **Poiminta (`PL_PICK`):** hieman kimeämpi (sävel ×1,1), enemmän vaihtelua (±20 %, ennen ±12 %; + yleinen ±5 %) ja tumma alipäästö 2,4 kHz
  (pehmentää kirkkaimman kärjen, vaikka sävel nousee). Voimakkuus 0,55 ennallaan.
- **Uusi `plSnd`-valinta `o.lp`** (alipäästö, Hz) – käytettävissä muillekin pelaajan äänille.
- Tarkistusrivi v2.31.

### v2.30 (siirtosliderin korjaukset, poimintaääni – käyttäjän palaute)
- **Siirrä-nappi sulki repun:** napin painallus valui ikkunan "napsautus paneelin ohi → sulje" -käsittelijään (`#splitDlg` ei ole `.panel`).
  Korjattu: käsittelijä ohittaa `#splitDlg`:n ja ruutu pysäyttää omat painalluksensa. (v2.29:n testi lähetti vain click-tapahtuman → ei huomattu.)
- **Shift ratkaistaan vapautus- tai klikkaushetkellä (käyttäjä):** oikea raahaus alkaa myös Shift pohjassa (ennen Shift esti raahauksen), ja slider-päätös
  käyttää vain itse tapahtuman `shiftKey`:tä (ei näppäintaulukkoa `keys`). Pelin osoitin (`vcInit`) välittää oikean tapahtuman Shift/Ctrl-tilan
  (näppäintaulukko vain liikkeelle). Ikkunan kohdistuksen menetys (`blur`, piilotus) nollaa `keys`:n – ennen Alt+Tab saattoi jättää Shiftin pohjaan,
  jolloin tavallinen oikean napin puolitus avasi sliderin (todennäköinen syy "puolitus ei toimi" -havaintoon; testissä puolitus toimii nyt jumissakin).
- **Poimintaääni:** lyhyemmäksi 0,57 → 0,28 s (`T_PROF['poiminta']` 0,3 s, −24 LUFS, `PV_T` 9 – vain poiminta muuttui) ja pelissä hiljempaa 0,55 ja sävel
  ±12 % (`PL_PICK`, + yleinen ±5 %).
- Tarkistusrivi v2.30. Testattu oikeilla hiiritapahtumilla pelin osoittimella (Siirrä, +, puolitus jumissa olevalla Shiftillä, Shift ennen raahausta).

### v2.29 (puun narina loppuu maahan osuessa, siirto- ja puolitusäänet, Shift-siirtoslider – käyttäjän pyyntö ja vastaukset)
- **Narina (`puu_kaatuu`, 8,1 s raaka):** työkalu oli katkaissut sen 3,0 s:iin → oma profiili `T_PROF['puu_kaatuu']` (8,5 s) → 7,86 s, `PV_T` 8 (vain tämä
  tiedosto muuttui). Pelissä `plSnd(..., {until: fallDur(n), fit: 1})`: soi alusta ja häivytetään 0,1 s maahan osuessa (`fallDur` = kaatumisen kesto,
  sama kuin `fallTree`: 1 + 0,3 × koko, Aarnipuu ×2); harvoin (25 %) aloitus keskeltä 0–4 s, jos ääntä riittää koko kaatumiseen + 0,3 s (käyttäjän toive).
  Tömähdys (`puu_tomahdys`, v2.28) alkaa samalla hetkellä.
- **Siirto- ja puolitusäänet (`valikot/siirto`, `valikot/puolitus`, paikkamerkit):** siirto soi noston (valinta, raahauksen alku, arkun valinta,
  Shift-pikasiirto) ja laskun (`moveSlot`, `moveCount`) hetkellä – käyttäjän valinta "nosto ja lasku sama ääni"; puolitus, kun oikea nappi ottaa puolet,
  oikealla raahaus alkaa tai slider aukeaa.
- **Siirtoslider (`splitOpen`/`splitSet`/`splitDo`/`splitCancel`, ui.js, `#splitDlg`):** oikealla raahatun pinon vapautus Shift pohjassa kohderuudussa (myös
  pikapalkki) tai valitun pinon Shift + oikea klikkaus kohderuutuun → oma ruutu: rata 0 … pinon koko (alku puolet), −/+, rulla, ←/→, Siirrä-nappi / Enter
  siirtää valitun määrän (`moveCount`), **numerot 1–9 siirtävät heti** (enintään koko pino). Hiiren paikka ei haittaa; **napsautus ruudun ohi (tai Esc) peruu
  → pino puolittuu kohteeseen** kuten ilman Shiftiä (käyttäjän päätös); painalluksen loput (click/contextmenu 0,6 s) niellään. Kohteessa toinen esine → ei
  slideria. Paneelin sulkeminen sulkee sliderin. **Pelin oma osoitin (VC) lähettää keinotekoisia tapahtumia, joihin `<input type=range>` ei reagoi → oma
  rata, joka laskee arvon hiiren x:stä.** Shift = `e.shiftKey` tai Shift-näppäin (ei juoksun sidontaa). Numeronäppäimet kaapataan ennen pikapaikan vaihtoa.
  Ruutu kohteen yläpuolelle, ellei tilaa → alle. Ohjeet: repun Tiedot-teksti, arkun vihje, Kaikki toiminnot -ikkuna.
- Tarkistusrivit v2.29 (2 kpl). Testissä latausnäyttö ja valikkotausta piilotetaan (testiympäristön peitot, pelissä piilossa).

### v2.28 (pelaajan äänierä osa 2, puun tömähdys, reppu kiinni, oman arkun sulkemisääni – käyttäjän pyyntö)
- **Äänierä (`pelaaja_2_toiminnot/`, 22 raakaa):** jousi (veto, laukaus), käyttö (arkku auki ×3, juominen, poiminta ×2, syöminen ×2), lyönnit
  (huitaisu ×3, lataus, torjunta ×2), osumat (ei tehoa, kivi hajoaa, osuma kiveen, osuma puuhun, puu kaatuu, tukki hajoaa). Numerottomat raa'at
  → manifestiin `_0`. Ei samoja tiedostoja kahdessa paikassa, vahvistukset alle ±10 dB. **Huom:** `huitaisu.mp3` on vain 0,07 s ja `juominen.mp3`
  0,15 s (raaka on noin lyhyt) – voi kuulostaa naksahdukselta; pitkä `syominen_1` (5,2 s) leikattiin 2,5 s:iin, `puu_kaatuu` 3,3 → 3,0 s.
- **Korjaus ennen käsittelyä:** pelaajan `juominen` olisi käsitelty eläinten juomisen tapaan 20 s:n silmukaksi (sama nimi `ACT_EV`:ssä) → projektikohtainen
  silmukkalista `C['act']` (pelaajalla vain `sydan`). `t_prof` käyttää koko äänen nimeä, jos se on `T_PROF`:ssa (`puu_tomahdys`).
- **Uudet äänipaikat:** `osumat/puu_tomahdys` (puu iskeytyy maahan: `fallTree`, myös karhun kaatama; ääni puun keskikohdasta, sävel matalampi isolla
  puulla `1,12 − 0,15 × koko`, voimakkuus 1,5 – 3D-etäisyys hiljentää) ja `kaytto/arkku_kiinni` (oma arkku tai tynnyri suljetaan; löydetyt arkut ja
  hautakasat → `sulje`). **Reppu kiinni** soittaa saman `reppu`-äänen kuin auki. Puuttuva ääni → `sulje` (`closePanels`).
- **Tarkistuksessa löytyi ja korjattiin (KORJAUKSET 49):** tömähdyksen koukun `//`-kommentti rivin keskellä mitätöi puun kaatumisen maan tärähdyksen;
  korjattu ennen julkaisua `/* */`:ksi ja kommenttiskanneri tunnistaa nyt myös `)if(`-muodon.
- Tarkistusrivi v2.28. full157-skripti kirjoitettiin uudelleen (väliaikaiskansio tyhjeni): 6 karttaa, päivä/yö, 26 olentotyyppiä, 3 ulottuvuutta, Hautakumpu, tallennus.

### v2.27 (Aarnimetsän askel vähemmän toistuvaksi, oksat – käyttäjän pyyntö)
- **Pusikkoaskel käsitelty uudelleen:** raaka on yksi kahina (~0,2 s) + 0,3 s hiljainen häntä, joka kuulosti venyvältä → oma profiili
  `T_PROF['pusikko']` (enintään 0,3 s, iso 0,42, häivytys 0,07, −27 LUFS): 0,49 → 0,28 s. `PV_T` 7 (vain pusikkoaskeleet muuttuivat).
  Raa'asta ei saa erillisiä pätkiä (yksi tapahtuma) – lisäversiot käyttäjältä vähentäisivät toistoa eniten (`askel_pusikko_2` …).
- **Vaihtelu pelissä:** Aarnimetsän askel voimakkuus ±10 % (`o.vj`, pelaaja; olennot perusvoimakkuus × 0,91 ± 10 %) ja sävel ±9 %.
- **Oksat:** astuminen maassa olevan oksan (`oksa`-keräyskohde, ei kerätty) päälle → oksa normaalilla äänellä (pelaaja 0,9, olennot 0,7);
  Aarnimetsässä satunnaisesti (12 % askelista) tosi hiljaa (pelaaja 0,2 ±15 %, olennot 0,18; ennen 0,45). Molemmissa 2 s tauko (`PLV.oksaT`, `m.okT`).
  Satunnainen puska Aarnimetsässä 7 % askelista (oma 2 s tauko). Apufunktio `plNodeAt(tyyppi, x, z, r)`.
- Tarkistusrivi v2.27 + päivitetyt v2.21/v2.26.

### v2.26 (pensasäänet, pelaajan askeleet −20 % ja ±5 %, terveyspalkkien uudet näkyvyyssäännöt – käyttäjän pyynnöt)
- **Pensaat (`plBush`, audio.js):** pelaaja pensaan sisällä (etäisyys < 0,9 × koko + 0,3 m) liikkeessä → heti `puska` + `askel_pusikko`, enintään 2 s välein
  (`PLV.bushT`); Aarnimetsän pusikkoaskeleella 14 %:n todennäköisyydellä `oksa` tai `puska` (sama 2 s tauko). Puska soi täydellä voimakkuudella.
  Uudet äänet osaan 1 (`askeleet/puska`, `askeleet/oksa`); aloitusäänet kopioitu olentojen kansiosta (`yhteiset/kahina_1`, `kaksijalkaiset/oksa_1/2`).
  Olennot: tgStep soittaa `kahina`-äänen pensaan läpi kulkiessa (`m.puT`, 2 s).
- **Pelaajan askeleet:** voimakkuus ×0,8 (`PL_STEP_V`); kaikkien pelaajan kertaäänten voimakkuus vaihtelee ±5 % (ennen −15…0 %).
- **Työkalu:** käsittelyprofiilit kaikille pelaajan osien äänille (`T_PROF.update`) + varaprofiili `T_DEF` (ennen uusi ääni kaatoi työkalun);
  sydämen syke käsitellään saumattomaksi silmukaksi (`ACT_EV`).
- **Terveyspalkit (`updateMobBars`, ui.js):** suora katse = tähtäin olennon päällä (kulma `atan((max(r×1,2, korkeus×0,45)+0,15)/etäisyys)`, vähintään 2°;
  ennen kiinteä ~11°); täysissä voimissa oleva olento näkyy vain suoraan katsottaessa. Vahingoittunut myös 10 % ruudun leveydestä tähtäimen
  ympärillä (`BAR_AIM_K`, ~13°, alle 20 m). Vahingon jälkeen 5 s (`BAR_HURT_T`, ennen 10 s), mutta yli 40 m (`BAR_FAR`) päässä vain jos näkyvissä
  (`barSeen`: maasto 10 pisteestä + `losClear`, 0,3 s muisti).
- Tarkistusrivit v2.26 (2 kpl) + päivitetty katserivi.

### v2.25 (sudet hiljemmaksi, Aarnipuun törmäys, karhu ei tömähdä kaatamiinsa puihin, karhun syöksyisku, pelaajan äänet osat 1–3 – käyttäjän pyynnöt)
- **Sudet (`CRE_WOLF`):** suuttumis- ja jahtiäänet 30 % hiljempaa (`CRE_WOLF_V`) ja kantama −20 % (`creRK`: laukaisusäde, etäisyysefekti `creDistK(d,far,rk)`,
  3D-viite ja maxDistance); ulvonnan (kutsuääni, far) kantama −15 % (150 → 127,5 m), kaukainen yöulvonta 85–123 m (ennen 100–145).
- **Aarnipuu (KORJAUKSET 50):** törmäysympyrä oli 0,66 × koko, mutta runko on 1,3 m:n laatikko (kulmat 0,92) ja juuret 1,1 → pelaaja meni osin
  rungon sisään. Uusi `NODE.cr` (törmäyssäde, Aarnipuu 1,0 × koko), `def.r` ennallaan (lyöntietäisyys, peitto).
- **Karhu ja puut:** puita kaatava olento (`def.fells`) ei soita törmäysääntä, kun kaikki törmätyt esteet ovat kaadettavia puita (ei Aarnipuu) tai tukkeja.
- **Karhun syöksyisku (`bearLunge`/`bearLungePose`, ai.js):** karhu ja hiidenkarhu (`def.mobile`) syöksyvät jahdissa, kun pelaaja on 0,85 × ulottuma …
  ulottuma + 3,2 m päässä (enintään 4 s välein, lyöntiviive valmis): kyyristys 0,3 s (takajalat koukussa, peräpää alas, kääntyy kohti), ponnistus
  takajaloilla ja loikka 0,36 s (kaari ~0,6 m × koko, nopeus 2–15 m/s lyöntietäisyydelle), toinen etukäpälä nousee ja lyö loikan lopussa (×1,15
  vahinko, tönäisy ×1,1, huitaisuääni), palautuminen 0,3 s; sen jälkeen lyöntiviive ×1,4. Malli kallistuu (`YXZ`), lähellä tavallinen käpälänisku.
- **Pelaajan äänet osissa 1–3 (uusi rakenne):** `pelaaja_toiminnot/` jaettiin: osa 1 `pelaaja_1_liike/` (askeleet + uusi `alastulo`, vesi),
  osa 2 `pelaaja_2_toiminnot/` (lyönnit: lataus, huitaisu, torjunta; osumat: isku, murskaus, nuoli (kopiot säilyivät), puu, kivi, ei tehoa, puu
  kaatuu, tukki hajoaa, kivi hajoaa; jousi: veto, laukaus; rakentaminen: asetus, purku, korjaus, valmistus; käyttö: poiminta, arkku auki, syöminen,
  juominen; valikot: reppu, rakennusvalikko, kartta, sulje) ja osa 3 `pelaaja_3_aanet/` (kipu: kipu, kova, tuli, hukkuminen, nälkä, putoaminen,
  kuolema, kuolema hukkuessa; keho: sydämen syke, hengästys, haukkoo henkeä, hytinä, vatsan kurina, mahakipu, pahoinvointi, kylläinen, lämmin,
  levännyt). Pelaajan käyttämättömät osumakopiot (raapaisu, purema, sarvet) poistettiin pelaajan kansiosta.
- **Nimeäminen (käyttäjä):** pelaajan osissa yksi numeroton paikkamerkki per ääni; numeroidut paikkamerkit (esim. `askel_jaa_2`) poistettiin.
  Työkalu: `P_PARTS`/`P_CFGS` (`single`), numeroton raaka → `<ääni>_0`, sen pätkät `_9901…`; listat `write_list_p` (CSV) + `write_xlsx`.
- **Peliin (audio.js `plBody`, `plLoop`; koukut actions/building/ui/state/player/environment):** kipu terveyden laskusta syyn mukaan (tuli 1,6 s,
  hukkuminen 1,5 s, nälkä 7 s, putoaminen, iso osuma > 20 % → kova, muuten kipu; puuttuva erikoisääni → tavallinen kipu), kuolema; sydämen
  syke silmukkana (terveys < 30 % tai vaaniva iso olento `stalk` alle 35 m, ei pomot; voimakkuus ja tahti kasvavat), hengästys (kestävyys loppuu,
  6 s), haukkoo henkeä (pinnalle yli 2 s sukelluksen jälkeen), hytinä (palelee yli 4 s, 20–35 s välein), vatsan kurina (nälkä < 20, 40–70 s),
  mahakipu (ähkyn kouristus), pahoinvointi (alussa ja 15 s välein), kylläinen / levännyt (vaikutuksen alkaessa), lämmin (palelun jälkeen
  nuotiolle tai lämpimään kotiin, 60 s). Lyönti: lataus iskun alussa, huitaisu iskun hetkellä; muut tapahtumien kohdalla.
- Tarkistusrivit v2.25 (4 kpl) + päivitetyt polut. Testattu: karhun syöksy (kuvat kyyristys/loikka/lyönti), Aarnipuun ohi kävely, full157.

### v2.24 (äänitasot ja kantama, harvemmat askeleet, eläimet juovat, pää alas, pelaajan toimintoäänet – käyttäjän pyynnöt)
- **Olentojen äänet −20 %:** `CRE_VK` 0,8 kertoo jokaisen olentoäänen (`creSnd`); asetus "Olentojen äänet" ennallaan.
- **Toimintoäänten kuuluvuus −20 % ja jyrkempi vaimeneminen:** `TG_RK` 0,8 kertoo säteet (`tgR2`: askeleet 16 m, isot 32 m, palaminen 36 m,
  toimintosilmukat 24 m, loiskahdus 32 m), 3D-viitteen ja maxDistancen (96 m); rolloff askel 1,4 → 1,8, muut 1,1 → 1,45; oma etäisyysefekti
  `tgDistK` (reuna 51 m, suora ääni −50 % reunalla, ennen −30 % / 64 m; `v.tg` erottaa `creDistFx`:ssä).
- **Askeltahti:** kävellessä `TG_STRIDE` ×1,2 (`TG_WALK_K`, 20 % harvemmin), juostessa ×1,375 (`TG_RUN_K` = ennen ×1,25 · 1,1 → 10 % harvemmin).
- **Pää alas (käyttäjä: "pää menee tarpeeksi alas"):** ennen pää kallistui vain 0,65 rad oman tyvensä ympäri eikä kuono ylettynyt maahan
  (peura 1,6 m ilmassa). `makeAnimal` siirtää kaulan ja pään kaulan niveleen `nk` (rinnan kohdalla); laskeutuessa kaula kääntyy eteen-alas
  (enintään 2,45 rad, koska kaula osoittaa levossa lähes ylös) ja pää vastakkaiseen suuntaan niin, että sen asento maailmassa on `NK_HP` 1,2 rad.
  Pitkäjalkaisilla kaula venyy (`nkRig.E`, peura 0,42 m, poro 0,36, hirvi 0,62; pienin venymä jolla kärki ylettyy). `nkTab` = kuonon kärjen
  korkeus kulmittain, `headDown(m, vesi)` (ai.js) valitsee kulman maan / veden pinnan korkeuden mukaan joka ruutu; `animMob` laskee ja nostaa
  pehmeästi (`m.hdK`, 0,25 s ilman kutsua → nousee). Käytössä syömisessä, emakon ja porsaiden tonkimisessa ja juomisessa. Lepoasento ennallaan.
- **Juominen (`drinkOk`/`drinkSpot`/`drinkPlan`/`drinkStep`, ai.js):** makeAnimal-eläimet (ei vaanivat hirviöt, ei emoa seuraavat porsaat)
  70–160 s välein 50 %:n todennäköisyydellä, jos vettä on alle 28 m päässä: 16 suunnasta lähin ranta, seisomapaikka kaulan ulottuman päähän
  (kuiva, ei liian korkea törmä, ei esteen sisällä), kävely sinne (jumissa 2 s → luovutus, enintään 30 s), kääntyminen veteen, kuono pintaan,
  juo 4–8 s latkien. Uusi ääni `juominen` nelijalkaisille (paikkamerkit; `ACT_EV` silmukka). Pelaaja alle 10 m (ei kyykyssä), osuma, pelko keskeyttää.
- **Pelaajan toimintoäänet (uusi projekti `sounds/pelaaja_toiminnot/`):** ryhmät `askeleet/` (8 alustaa), `vesi/` (kahlaus, uinti, loiskahdus),
  `osumat/` (6 kategoriaa); manifestin avaimet `p/<ryhmä>/<ääni>_<n>`, lista `AANILISTA_PELAAJA.md`. Raa'at kopioitiin olentojen kansiosta
  (kaksijalkaisten askeleet, kahlaus, uinti, yhteinen loiskahdus, osumat; tyhjä `osuma_sarvet_1` ja puuttuvat → paikkamerkit) – git tallentaa samat
  tiedostot kerran. Työkalu: `process_toiminnot(ff, init, old, C)` yleistettiin projektiasetuksilla (`T_CFG`, `P_CFG`), `write_list_p`.
  Peli (audio.js): `plSnd`/`plTick`/`plSurface`, askel kävelyvaiheesta (`P.walkPh` kerran π:ssä), hypyn alastulo, uintiveto joka toisella
  vaiheella, loiskahdus veteen mennessä, iskun osuma `doMeleeHit` (nuija = murskaus, muut = isku, kerran per isku), pelaajan nuoli `osuma_nuoli`
  (ennen olentojen osumakansiosta). Soi pelaajan kohdalta (viite 4 m, ei kaukoefektiä), luolastossa pieni kaiku, budjetti 6. Uusi asetus
  **Pelaajan äänet** (`SET.plVol`, 80 %). Olennon isku pelaajaan käyttää edelleen olentojen osumakansiota.
- Tarkistusrivit v2.24 (4 kpl). Testattu: kuvat 13 eläimestä (pää lepo/alas), juominen rannalla, full157 6 karttaa.

### v2.23 (toimintoäänierä 2, kivivartijan omat äänet, pitkät äänet toiminnon ajan, luonnolliset askeleet, tarkistustyökalun korjaus)
- **Äänierä:** 82 tiedostoa – kaksi- ja nelijalkaisten askeleet kaikille alustoille (hiekka, jää, kahlaus, kivi, lumi, puu, suo, uinti), oksa,
  kaatuminen, nuuhkiminen, ravistus, syöminen (laidun, rouskutus, tonkiminen, nakerrus), metson lentoonlähtö, pomojen tömistys, kaatuminen,
  huitaisu (Jäätär, Kalmaherra), ryntäys ja lataus, osumat (5/6 – `osuma_sarvet_1` oli tyhjä tiedosto, 0 t → paikkamerkki), törmäykset ja
  **kivivartijan omat äänet** (idle/aggro/chase sama tiedosto, hurt/death sama – käyttäjän valinta). Kaksijalkaisille sallittiin `askel_uinti`.
  Käyttäjä käytti samoja tiedostoja useassa paikassa (HUOM-rivit, toimii).
- **Kivivartija:** `CRE_SILENT` tyhjä – omat äänet soivat (v2.16:n "hiljainen kunnes omat" täyttyi).
- **Käsittely (`process_sounds.py`, `PV_T` 6):** tilat äänen mukaan – **askel** (`step_like`: askeleet, tömistys, kalina, oksa): FFT-kohinanpoisto
  (`afftdn`, taustasuhina/-kahina pois) ja vain ensimmäinen tapahtuma (`event_end`, yksi askel); **pitkä askelnauhoitus** (yli 3 s): `step_segments`
  poimii 5 voimakkainta erillistä askelta → `_1` + `_101…_104` (peli arpoo kaikista; kahlaus 239 s ja suo 42 s); **paras kohta** (kertaäänet:
  huitaisu, lentoonlähtö, ryntäys …): jos raaka > 2,5 × yläraja, `best_start` valitsee voimakkaimman kohdan alun sijaan; **toimintosilmukka**
  (`ACT_EV`: syöminen ×4, nuuhkiminen): saumaton silmukka enintään 20 s.
- **Toimintosilmukat pelissä (käyttäjän pyyntö):** syöminen, emakon tonkiminen ja nuuhkiminen soivat koko toiminnon ajan silmukkana (satunnaisesta
  kohdasta, 0,25 s sisään) ja pysähtyvät pehmeästi 0,3 s:ssa, kun eläin lopettaa (`m.actSnd`/`m.actT` AI:ssa, `tgTick`). Vanhat 2,5 s välein
  toistuvat syömisäänet ja 4–7 s nuuhkimiset poistettu. Kerrostuvilla ryhmillä silmukka palauttaa kaikki kerrokset (`tgStop` pysäyttää kaikki).
- **Luonnolliset askeleet:** voimakkuus vaihtelee 82–100 % askeleittain (sävel ±6 % ja eri versiot kuten ennen).
- **Tarkistustyökalun vakava korjaus (KORJAUKSET 48):** virhetekstin palauttava rivi laskettiin onnistuneeksi (`!!'virhe…'` = tosi) → 17 riviä
  oli epäonnistunut huomaamatta. Korjattu: teksti = virhe. Läpikäynti: 3 oikeaa vikaa (alla), loput vanhentuneita odotuksia (myöhemmät päätökset:
  v1.53 keinunta pois, v1.39 pomon paraneminen, v1.4x 21 taustakuvaa, v1.60 lsFlare pois, v2.03 kyykkytähtäin, v2.04 tuulimittari aina, v1.95
  vartijan kaiku, v2.18 merenpohja siirsi testipaikan veteen) tai testien keskinäisiä riippuvuuksia (ensimmäinen kohde nuolen tiellä) – päivitetty.
- **Koodia `//`-kommentin perässä (KORJAUKSET 49):** löytyi 4 kohtaa, joissa koodi ei suorittunut: tämän erän askelääni (korjattu ennen julkaisua),
  DEV "ei nälkää" (v2.09), jousen ammunnan jälkeinen kääntyminen kameran suuntaan (v2.06) ja Kalmanpesän murskauksen tärähdys, paineaalto ja
  kivisirut (v0.93). Korjattu `/* */`-kommenteiksi; uusi tarkistusrivi skannaa kaikki pelin JS-tiedostot. `bornTick` ei enää tuota NaN:ää, jos sitä
  kutsutaan nousun jälkeen.
- Tarkistusrivit v2.23 (kommentit) + päivitetyt. Testattu: syöminen soi silmukkana 3 s ja pysähtyy, kivivartijan äänet löytyvät; full157 0 virhettä.

### v2.22 (toimintoäänierä 1, osumat ja törmäykset omiin kansioihin, saumaton palaminen, generoidut äänet pois – käyttäjän pyynnöt)
- **Äänierä (toiminnot 1):** 16 ääntä: kaksi- ja nelijalkaisten `askel_ruoho` 1–3 ja `askel_pusikko_1` (sama tiedosto molemmissa – käyttäjän
  valinta, HUOM-rivi), kivivartijan `tomistys_1`, luurankojen `kalina_1–2`, yhteiset `kahina_1`, `loiskahdus_1–2`, `palaminen_1–2`.
- **Käsittely (`process_sounds.py`, toiminnoilla oma versio `PV_T` 5):** raa'an huippu nostetaan ensin −1 dBFS:ään (`peak_db`), sitten
  hiljaisuus leikataan – askelraa'at olivat hyvin hiljaisia (huippu −27…−33 dB) ja katosivat −48 dB:n leikkauksessa (`askel_ruoho_1`
  "käytännössä hiljaa", muut 0,07 s +24 dB). **Silmukat (`LOOP_EV` = palaminen):** ei hiljaisuuden leikkausta eikä häivytyksiä, vaan loppu
  ristihäivytetään alkuun (enintään 6 s, sauma ≤ 0,25 s, kaksi ffmpeg-syötettä – `asplit`+`atrim` tuotti tyhjän tiedoston). Peli: `tgLoopPts`
  ohittaa mp3:n mahdollisen täytehiljaisuuden silmukassa (Chromessa 0 – pakkaus ei lisää rakoa). Palaminen 1,72 s.
- **Osumat (`osumat/`, käyttäjän päätös):** osuma pois ryhmiltä; 6 kategoriaa × 2 paikkaa: raapaisu, purema, murskaus, sarvet, isku, nuoli.
  `TG_HIT` (audio.js) olento → kategoria (sudet/ahma/emakko/porsas/kettu/jänis purema, ilves/karhut/Suonäkki raapaisu, peura/poro/hirvet/karju
  sarvet, hiisi/kalmot/ylimys/Kalmaherra/metso isku, kivivartija/Kalmanvartija/Jäätär/Aarnihirviö murskaus). Soi kun olento osuu pelaajaan
  (`mobHurtP`, sävel koon mukaan), jousikalmon nuoli tai Jäätären kivi osuu pelaajaan (nuoli/murskaus) ja pelaajan nuoli osuu olentoon (nuoli).
- **Törmäykset (`tormaykset/`):** törmäys pois ryhmiltä; `tormays_kevyt` (tavalliset) ja `tormays_raskas` (raskaat, kivivartija, pomot,
  `tgHeavy`) – kaikki lainaavat näistä. Soi kun olento osuu juoksuvauhdissa (yli 1,3 × kävely ja yli 2,5 m/s) esteeseen (puu, kivi, seinä),
  enintään 1,2 s välein / olento; voimakkuus vauhdin mukaan. Testi: karhu → raskas, jänis → kevyt, kävely → ei ääntä.
- **Generoidut äänet pois** (ks. "Ei generoituja ääniä" yllä): `sfx` hiljainen koukku; mm. huitaisun viuh, kuolinäännähdys, karjaisut,
  ulvonta, siipien räpytys, rakentaminen, poiminta ja pelaajan kipu ovat hiljaisia, kunnes niille tehdään ääniprojekti.
- Tarkistusrivit v2.22 (2 kpl; vanha "puun äänet" -rivi → koukut tallessa, ei synteesiä).

### v2.21 (toimintoäänten kerrostus: pohjaryhmän ääni + oma päälle, tömistys ja kalina askeleisiin, oksa hiljempaa – käyttäjän pyyntö)
- **Päätös (käyttäjä):** raskaat ja kevyet eläimet, luurangot, kivivartija ja pomot eivät käytä omia ääniä jokaiselle tapahtumalle, vaan
  **pohjaryhmän** ääntä: 🐻 raskaat ja 🐇 kevyet nelijalkaiset → 🐾 nelijalkaiset; 🐦 kevyet kaksijalkaiset, 💀 luurangot, 🪨 kivivartija ja
  👑 pomot → 🦶 kaksijalkaiset. Jos ryhmän omassa kansiossa on samanniminen ääni, se soi **päällekkäin** pohjaäänen kanssa (pomoilla oma >
  pomot-kansio). Sävel ja voimakkuus pohjaäänelle `TG_BASEP` (raskaat ×0,8, kevyet nelijalkaiset ×1,3 / 55 %, metso ×1,5 / 45 %,
  luurangot ×1,05 / 80 %, kivivartija ×0,8, Kalmanvartija ×0,62, Jäätär ×0,75, Kalmaherra ×0,72, Aarnihirviö ×0,68). Korvaa v2.16:n
  päätöksen "kivivartija hiljainen kunnes omat" ja "ryhmät eivät lainaa".
- **Kerros joka askeleella** (`TG_STEP_LAYER`): **tömistys** (pieni matala tömähdys; raskaat, kivivartija, pomot) ja **kalina** (luurangot –
  luut kalisevat askeleen päällä; vanha 1–1,6 s ajastin poistettu). Ei uidessa, tömistys ei kahlatessa. Kerrosäänet eivät kuluta askel-
  budjettia (enintään 24 ääntä yhteensä). Peli: `tgSnd` → `tgPlay` (audio.js); työkalu: `TG_BASE`, `TG_BASEP`, `TG_STEP_LAYER`, `t_allowed`.
- **Paikkamerkit karsittu:** kerrostuvissa kansioissa vain kerrokset ja ainutlaatuiset äänet: raskaat `tomistys`, kivivartija `tomistys`,
  luurangot `kalina`, kevyet nelijalkaiset `syominen_nakerrus`, metso `lentoonlahto`, pomot + pomojen omat `tomistys`, `kaatuminen`,
  `huitaisu`, `osuma`, `ryntays_lataus`, `ryntays` (askelpaikat pois). `--init` poisti 200 vanhentunutta paikkamerkkiä (vain ≤ paikkamerkin
  kokoiset – oikeat äänet jäävät) ja loi 14 uutta. Pohjaryhmän ääniä saa silti lisätä kerrostuvaan kansioon samalla nimellä (soivat päällä).
- **Oksa** (Aarnimetsän pusikko): voimakkuus 0,8 → 0,45 ja enintään 2 s välein / olento (`m.okT`).
- Tarkistusrivi v2.21. Testattu testiäänillä: karhu = nelijalkaisten askel ×0,8 + tömistys, kalmo = kaksijalkaisten askel + kalina, jänis =
  askel ×1,3 hiljaa, Jäätär = askel ×0,75 + tömistys (lainattu pomot-kansiosta), isku kahdella kerroksella, oksa 4 s:ssa 2 kertaa.

### v2.20 (Extra-grafiikka-välilehti, low poly -vesi, rantaroiskeet, ylämäki hidastaa, kohteet mukailevat rinnettä – käyttäjän pyynnöt)
- **Extra-grafiikka** (asetuksissa oma välilehti `xgfx`): asetukset, jotka ovat oletuksena pois kaikissa esiasetuksissa ja laitetaan käsin
  (eivät vaikuta esiasetuksen nimeen). Napit kuten erittäin tarkoissa varjoissa (`xRow`): violetti = vaativa, punainen = raskain.
  Sisältö: Erittäin tarkat varjot (`shUltra`, siirretty Grafiikka-sivulta), **Realistinen vesi** (`waterHQ`), **Mega-aallot** (`waterMega`,
  punainen), **Aallot iskevät rantaan** (`shoreSpray`). Päätös: uudet "vain käsin" -asetukset lisätään tänne (`SET_PAGES.xgfx`).
- **Low poly -vesi oletuksena** (`waterApply`, render.js): `LOWPOLY`-define – tasaiset tahkot (dFdx/dFdy-normaali), väri portaittain,
  ei väreilyä, heikompi heijastus; verkko 64×64 (solu 2,8 m, ~4 200 kärkeä), lyhyin aalto pois (`WV.W` [0,62, 0,38, 0]). Realistinen vesi =
  v2.18:n varjostin (96×96), Mega 160×160. Syvyysväri, läpinäkyvyys ja rantahäivytys toimivat molemmissa (ei välkkyvää rantaa).
- **Aallot iskevät rantaan** (`shoreSpray`, `updateWaterFx`): kun aallot ovat isoja (`WV.a` > 0,28), matalikossa (0,05–1,4 m) aallonharjan
  kohdalla 5–15 pisaraa lentää ylös 3–11 m/s ja putoaa painovoimalla 9,8 m/s² (testi: enintään 45 pisaraa, korkein 4,2 m).
- **Ylämäki hidastaa** (`uphillK`, world.js): pelaaja ja kaikki olennot (`moveMob`), kävely ja juoksu × (1 − 0,5 · kulma/90°) liikkeen suuntaan
  (45° = 75 %, 90° = 50 %); alamäki ei hidasta. Pelaajalla vain maastolla (ei rakennuksen lattialla, ei uidessa). Testi: 55° rinne → 3,19 m/s (4,6 × 0,69).
- **Kohteet mukailevat rinnettä** (`setNodeMatrix`, `NTILT`, `groundSlope`): kivet, malmit, poimittavat 100 % ja pensaat 80 % kallistuvat maan
  normaalin mukaan; puut pysyvät pystyssä, mutta tyvi upotetaan rinteeseen (≤ 0,6 m), kivet ≤ 0,4 m. `NTILT` määritellään resources.js:n
  alussa, koska kohteet luodaan ylimmällä tasolla (muuten latausvirhe "Cannot access … before initialization", ks. Herkät kohdat).
- Tarkistusrivi v2.20. Testattu: asetussivu (kuva), Mega-valinta 9 409 → 25 921 kärkeä (esiasetus pysyy Medium), low poly -kuvat tyyni/myrsky.

### v2.19 (korjaus: valikko piirsi 3D-maailman)
- Käyttäjä: valikossa ei näkynyt taustakuvaa, vaan harmaa 3D-näkymä, ja valikko oli raskas (pilvet ja maailma latautuivat jo valikossa).
  Syy v2.18:n `frame()`-muutoksessa (if-rivi else-if-ketjun keskellä) → valikon kuvataustan haara ei suoritunut. Korjattu, KORJAUKSET 47,
  tarkistusrivi v2.19. Testattu: valikossa 0 renderöintiä 1,5 s:ssa (ennen korjausta renderöi).

### v2.18 (vesiuudistus: uinti ja hukkuminen, vesivarjostin, aallot, vedenalaiset efektit, maailman raja, K pois – käyttäjän suunnitelma)
- **Käyttäjän suunnitelma (tallennettu):** uinnista luonnollinen ja ilman pinnassa nykimistä; välilyönti pohjassa = kellut pinnassa (heti −1
  kestävyys, jäähy 1 s, sitten −5/s), muuten vajoat hitaasti; veden alla 1 s → hukkuminen 10 HP/s, reunat tummuvat, suusta kuplia; vedessä
  kuollessa ohjaus pois, veltto keho vajoaa 50 % nopeammin pohjaa kohti ja ruutu tummuu ennen kuolinruutua; hautakasa rantaan (maan puolelle);
  maailman raja vedessä 3× kauempana; pohja syvenee jyrkästi ja on kiinteä; vesi läpinäkyvä ja sinertävä, tummuu yli 2 m syvyydessä ja
  kameran mennessä syvemmälle; ranta ei välky; elävät aallot, rantamaininki tasaisilla rannoilla, myrskyssä isot aallot; sää/aaltoefektit vain
  Medium+, optimointi (kaukana tai metsän takana ei roiskeita) pois High+:sta; vedenalaiset partikkelit High+ (kuplat pohjasta, tummat
  ajelehtivat hiukkaset väistävät pelaajaa); kamera menee pinnan läpi (efektit kameran mukaan); kokonaan veden alla kamera zoomaa lähimpään
  eikä zoomia voi muuttaa; K-näppäimen koko näyttö pois kokonaan; vähemmän vesiverkon kärkiä + Mega-asetus vain käsin.
- **Uinti (player.js, KORJAUKSET 46):** syvä vesi = pohja (`groundAt`) yli 1,5 m pinnan alla (hystereesi 1,35 m) ja vartalo pinnan alla →
  `P.swim`. Välilyönti (`P.swUp`): painallus −1 (jäähy `P.swCd` 1 s), pohjassa −5/s, kellunta pinnassa `waveAt` − 1,3 m ± 6 cm keinunta.
  Ilman: vajoaa 0,42 m/s. Kestävyys palautuu syvässä vedessä 25 % nopeudella, kun välilyönti ei ole pohjassa (päätös: muuten järven yli ei pääse).
  Uinti 2,6 m/s (veden alla 2,1). Vanha −6/−2 kestävyyttä/s ja −4 HP/s tyhjällä poistettu. Ensimmäisellä kerralla ohje (`flags.first.swim`).
- **Hukkuminen:** pää (y + 1,62) pinnan alla → `P.underT`; yli 1 s → −10 HP/s (`P.drownT`, kuolinsyy `drown` + vihje kuolinruudussa),
  `#drownV` reunat tummuvat, suusta kuplia ~5/s (`uwMouthBubble`). Kuolema vedessä (`P.waterDeath`): `updatePlayerDeath` tila `D.water`
  – veltto asento, vajoaa 0,63 m/s pohjaan, kuplia 2,5 s, ruutu tummuu 0,3–3,6 s; kuolinruutu 3,8 s (muuten 1,4 s). Hautakasa
  `shorePoint`: lähin maa ≥ 0,5 m vedenpinnan yläpuolella (renkaat 1,5 m välein, rajan sisällä).
- **Merenpohja ja raja (world.js):** `heightFn`: alle −0,6 m syvyys × (1 + 1,6 · sstep(−0,6, −6, h)) → −9 → −23 m, −14 → −36 m (maa ja ranta
  ennallaan). Maaston ulkopuolella `SEA_FLOOR` −40 (+ `seaFloor`-taso render.js). Raja `SEA_B`/`seaBorder(x,z)`: 360 suuntaa, uloin maa,
  raja = ranta + 3 × (365 − ranta), 365…640 m, pehmennetty (kartta 0: 435–540 m). Rajalla ilmoitus 12 s välein.
- **Vesivarjostin (render.js):** syvyyskartta `WATER_DEP` (HN×HN, R = √((syvyys+1)/64), lapio päivittää `waterDepSet`), `ShaderMaterial`:
  läpinäkyvyys katselukulman mukaan (polku = syvyys / V.y), väri matala turkoosi → syvä `smoothstep(2, 22, d)`, rantahäivytys 0…0,35 m (ei
  leikkausviivaa), taivaan heijastus (Fresnel) + aurinko, väreily lähellä. Aallot `WV` (3 siniaaltoa λ 22/13/7 m, syvän veden nopeudet),
  korkeus `0,05 + 0,0025 · tuuli²` (≤ 1,35), vaimenevat matalassa (0,2–7 m) ja kaukana; `waveAt` JS:ssä samat. Verkko seuraa kameraa
  (`waterGeo`: 96×96, keskisolu 1,25 m; **Mega-aallot** `SET.waterMega` 160×160, ei esiasetuksissa). Alapuoli (veden alta) läpinäkymätön.
- **Efektit:** `SET.waterFx` (Medium+): rantamaininki (viivat kulkevat rantaan välillä), myrskyn vaahtopäät, roiskeet myrskyssä
  (`updateWaterFx`); `SET.waterOpt` (pois High+:sta): roiskeet vain < 60 m ja ei, jos ≥ 3 puuta näkölinjalla (muuten 110 m). Veden alla
  (`CAM_UW`, camera.js): sumu 30 → 9 m ja tummuu syvyyden ja yön mukaan, taivas/pilvet/sade piiloon, `#uwTint`. `SET.uwFx` (High+): kuplat
  pohjasta vähän pinnan alle (`UWF.bub`), tummat hiukkaset virran mukana ja väistävät pelaajaa (`UWF.mote`). Kokonaan veden alla
  (`P.subm`) kamera liukuu 2,2 m:iin (`P.uwZoomK`), rulla ei zoomaa.
- **K pois:** koko näyttö -toiminto (`full`, `toggleFullscreen`) poistettu; K ei tee mitään (selaimen F11 toimii).
- Asetukset: `SET._v` 5 (kertasiirto waterFx/waterOpt/uwFx esiasetuksesta). Tarkistusrivit v2.18 (2 kpl). Testattu: kellunta −1,30 m ±0,03,
  kestävyys 100 → 84 / 3 s, pää veden alle 1,7 s, vahinko 1 s myöhemmin, kuolema 8,9 s, hautakasa rannalla (0,7 m, 25 m päässä),
  vajoaminen 0,63 m/s, kuolinruutu ja vihje, Mega 9 409 → 25 921 kärkeä, K ei tee mitään, tallennus/lataus; full157 6 karttaa 0 virhettä.

### v2.17 (pomojen yhteinen toimintokansio, ryntäysäänet, vesi sammuttaa, palavan olennon äänet, sade sammuttaa nuotion, tulen spämmisuoja)
- **👑 `pomot/`** (sounds/olennot_toiminnot/raw/pomot/): kaikkien pomojen yhteinen pääkansio (💎). Pomojen omissa kansioissa (kalmanvartija,
  jaatar, kalmaherra, aarnihirvio) on samat paikat; **oma ääni voittaa**, muuten lainataan pomot-kansiosta sävelellä `TG_BP` (vartija ×0,85,
  Jäätär ×1,12, Kalmaherra ×0,95, Aarnihirviö ×0,9). Ainoa lainaus toimintoäänissä (`TG_BORROW`, audio.js ja työkalu); listassa 🔁.
- Pomojen äänet (`BOSS_EV`): askel ruoho, kivi, suo, puu, jää · kaatuminen · huitaisu · osuma · **ryntays_lataus** (ryntäyksen alussa,
  0,6 s kumarrus) · **ryntays** (syöksy alkaa 0,6 s kohdalla). Kytketty `bossAI`:n ja `realmBossAI`:n ryntäykseen. Profiili 2 s (iso 2,5 s), −18 LUFS +2.
- **Valmiit-kansiot:** käsitellyt toimintoäänet menevät `valmiit/<ryhmä>_valmis/` (pääte erottaa raa'oista `raw/<ryhmä>/`); työkalu luo kaikki
  ryhmäkansiot valmiiksi (tyhjiin `.gitkeep`) ja siirtää vanhat päätteettömät automaattisesti (`VALMIS`, `out_dir_t`).
- Kansio `raskaat` → **`raskaat_nelijalkaiset`** (karhu, hiidenkarhu, hiidenhirvi); ei liity pomoihin eikä lainaa.
- **Vesi sammuttaa kaiken tulen:** palava olento tai pelaaja sammuu heti ja on syttymätön, kun vettä on yli 0,3 m (`mobWet`: `m.pos.y <
  water.y − 0,3`; `playerWet` samoin; ennen vasta 0,9 m). Soihtu kädessä sammuu vedessä (`P.inWater`, ennallaan) ja tulinuoli heti veteen osuessaan
  (`arrowContact` = 2 → `arrowOut`, ennallaan). Testattu: susi sammuu vedessä, ei syty uudelleen; pelaaja sammuu; nuoli vedessä = 2.
- **Palavan olennon äänet** (`mobBurning`, creTick): liekeissä ääntely (idle, suuttuminen, jahti) on tauolla ja kesken soiva katkaistaan;
  kipuääni (`hurt`) soi 1,7–2,1 s välein kunnes palo sammuu tai olento kuolee (iskut eivät lisää kipuääniä palaessa, `damageMob`). Kuolinhuuto soi normaalisti.
- **Kova sade sammuttaa nuotion taivasalla** (ai.js `fireRainOut`/`fireRainTick`, kutsu `updateStations`): kun `wRain > 0,9` (sade/myrsky) eikä nuotion
  yllä ole kattoa (`sheltered` 0,5 m tulen yläpuolelta, välimuisti 1 s, `d.shU`/`d.shd`), nuotio savuaa ja sammuu 4 s:ssa (`d.out = 1`, polttoaine
  säilyy). Ilmoitus enintään 20 s välein (vain lähellä), ääni + savupöllähdys vain alle 25 m. Uusi apu `fireLit(p)` (pieces.js) = polttoainetta
  JA ei sammunut; käytössä valossa, lämmössä, kodin lämmössä, ruoanlaitossa, soihdun sytytyksessä, pelaajan/olennon syttymisessä ja tavoitteessa.
  Sammunut nuotio: E = "Sytytä nuotio uudelleen" (estetty ilmoituksella, jos sade sammuttaisi heti); puun lisäys sytyttää myös.
- **Tulen spämmisuoja** (sytytys vs. sammutus): sama tuli sytyttää pelaajan enintään 1 s välein (`p.igP`, `P.igniteCd = +1 s` syttyessä ja
  sammuessa); syttymisääni 2,5 s välein (`P.igSnd`), ilmoitus 12 s (ennallaan); sammutuksen höyrypöllähdys 2,5 s välein (pelaaja `P.exFx`,
  olento `m.exFx`). Palavan pomon ähkiminen siirtyi `updateBurn`:sta `creTick`:iin (sama ×0,78/×0,55), ettei kahta kipuäänijonoa soi. KORJAUKSET 45.
- 58 uutta paikkamerkkiä. Tarkistusrivit v2.17 (3 kpl; v1.87-rivi tarkistaa nyt creTickin). Testattu: avonuotio sammui myrskyssä, katon alla palaa,
  uudelleensytytys sateessa estetty / poutana onnistuu, pelaaja nuotiolla syttyi 1,03 s välein, ilmoitus 1 kerran. Testattu testikopiolla: Jäätär lainaa pomot-äänen (×1,11), Kalmaherra käyttää omaa, karhu ei lainaa,
  ryntäyksen lataus ja syöksy soivat.

### v2.16 (kivivartija omiin ääniin, ääniprojektien kansiot, äänierä B1: olentojen toiminnot – käyttäjän vastaukset)
- **Kivivartija** ei lainaa enää kalmolta (VARAANI pois) ja on **täysin hiljainen** kunnes omat äänet lisätään (`CRE_SILENT`: ei myöskään pelin
  tekemää kuolinääntä). Äänilistassa 🌱.
- **Kansiot:** `sounds/raw` → `sounds/olennot_aanet/raw`, käsitellyt `sounds/*.mp3` → `sounds/olennot_aanet/valmiit/`, lista
  `sounds/olennot_aanet/AANILISTA.md`; uusi projekti `sounds/olennot_toiminnot/` (raw/<ryhmä>/, valmiit/<ryhmä>_valmis/ (v2.17), AANILISTA_TOIMINNOT.md).
  Manifest v 3, jokaisella äänellä `f`-polku (`creBuf` hakee `sounds/`+`f`).
- **Toimintoäänet (B1)** – työkalu `TG_GROUPS` (tools/process_sounds.py) ja peli `TG` (audio.js), 12 ryhmää: 🦶 kaksijalkaiset (hiisi, Suonäkki),
  💀 luurangot (kalmo, ylimys), 🐾 nelijalkaiset (peura, poro, hirvi, karju, emakko, sudet, ilves, ahma), 🐻 raskaat (karhu, hiidenkarhu,
  hiidenhirvi), 🐇 kevyet nelijalkaiset (jänis, kettu, porsas), 🐦 kevyet kaksijalkaiset (metso), 🪨 kivivartija, 🗿 Kalmanvartija (kovat kiviset),
  ❄️ Jäätär, 🔥 Kalmaherra, 🌳 Aarnihirviö, 🌐 yhteiset (palaminen, kahina, loiskahdus; sävel koon mukaan). **Puuttuva ääni = hiljaisuus** (ei lainauksia).
  276 paikkamerkkiä (2 / ääni, lisäversiot _3 … vapaasti). Profiilit `T_PROF` (askel ≤ 0,5 s −27 LUFS … isot +2 dB).
- **Askeleet** (`tgTick`/`tgStep`/`tgSurface`): kuljetun matkan mukaan (`TG_STRIDE`, juoksu ×1,25), lähimmät 6 alle 20 m (isot 40 m), oma
  äänibudjetti `TGV` (askeleet 6, muut 8). 10 alustaa: ruoho, kivi (vuoret, rakka, luolat, kivirakennukset), hiekka, lumi (huiput), suo, puu
  (puurakennukset), jää (Routaluola), pusikko (Aarnimetsä; 15 %:lla lisäksi `oksa`), kahlaus, uinti. Pomon askel alle 15 m tärisyttää kameraa.
- **Muut:** kaatuminen kuollessa (0,3 s; pomoilla putoavat palat, 4 ensimmäistä), törmäys kovassa vauhdissa (> 4,5 m/s, 1,2 s tauko), huitaisu
  iskun hetkellä (pomoilla korvaa `sfx('swing')`), osuma kun isku menee läpi (`mobHurtP`), palaminen silmukkana (vain rätinä), lentoonlähtö
  (metso; korvaa `sfx('flap')`), nousu (syntyanimaatio), kalina (luurangot liikkuessa 1–1,6 s), nuuhkiminen (utelias kettu katsoessa),
  loiskahdus veteen mennessä ja **ravistus + ravistusanimaatio** vedestä noustessa (nelijalkaiset), kahina juostessa metsissä ja suolla (35 %).
- **Syöminen** (`eatPlan`/`eatStep`, `TG_EAT`): karju, emakko, porsas (tonkiminen), sudet, karhu, ahma (rouskutus), peura, poro, hirvi
  (laidun), jänis (nakerrus) pysähtyvät 20–50 s välein (55 %) syömään 3–6 s pää alhaalla; ääni ~2,5 s välein; pelaaja alle 10–12 m keskeyttää.
  Emakon perhehetken tonkiminen soittaa tonkimisäänen.
- **Syntyanimaatio:** DEV Näkymätön-tilassa pelaajan läheisyys ei keskeytä nousua (osuma keskeyttää edelleen).
- Tarkistusrivit v2.16 (2 kpl). Testattu testikopiolla 21 tilapäisellä äänellä: askeleet (22 / 3 s), alustat, isku ja osuma, palaminen alkaa
  ja loppuu, kaatuminen, syöminen, nousu, lentoonlähtö, kalina, loiskahdus ja ravistus.

### v2.15 (DEV Näkymätön, tikkaat eivät ylety seinän läpi)
- **DEV Ä › Näkymätön** (`DEVF.unseen`, iso painike): olennot eivät näe eivätkä kuule pelaajaa – näköyhteys `m.los` aina false, eläinten säikähdys
  (`hid`), luonteet (`temperAI`), jousikalmot (`archerAI`), vartijoiden paluun keskeytys ja ulottuvuuspomon herätys ohitetaan. Kytkettäessä päälle
  käynnissä oleva jahti ja suuttumus loppuvat. Pelaajan osuma (`m.pHit`, damageMob) suututtaa olennon 10 s:ksi normaalisti.
- **Tikkaat:** `ladderReach` estää kiipeämisen, jos pelaajan ja tikkaiden välissä on seinä tai ovi (KORJAUKSET 44).
- Tarkistusrivit v2.15 (2 kpl).

### v2.14 (päivitysideat 1–7, käyttäjän vastaukset kysymyksiin)
- **1. Syntyanimaatio** (`bornStart`/`bornTick`/`bornPose`/`bornEnd`, effects.js; kutsu `spawnMob`:ssa, tikki `updateMobs`): kaikki olennot, joilla ei
  ole omaa nousua (ei pomot, ei `def.rise`/väijyjät), häivytetään näkyviin makuulla 0,8 s (`BORN_FADE`) ja nousevat, yhteensä 2,5 s (`BORN_T`).
  Nelijalkaiset (`BORN_Q`): jalat taitettuina rungon alla → etujalat suoristuvat (etupää nousee, istuva asento) → takajalat → pään ravistus.
  Kaksijalkaiset (`BORN_B`, makeHumanoid): vatsallaan → punnerrus → polvilleen → seisomaan (kierto lonkan ympäri). Lintu: kyyristynyt → suora.
  Osuma tai säikähdys (`bornScared`) → loppu 10× nopeammin (~0,2 s) ja tekoäly jatkaa. Ei-standardimateriaalit (silmät) piilossa kunnes näkyvyys > 0,6.
  `opts.noBorn`: luolien ja ulottuvuuksien valmiit asukkaat, vartijat, valikon taustaeläin, uuden pelin peurat ja maasta nousevat väijyjät.
- **2. Kalmanummi:** kalmo ja ylimys (`MOOR_UNDEAD`) eivät pala auringossa nummella (`biomeHere==='moor'`); muualla palavat. Kalmanvartijan
  taistelun ajan (`vartijaFight`) ei synny luonnollisia kalmoja/ylimyksiä 75 m säteelle Kalmankehän keskeltä (`moorFightBlock`, kehä 15 + 60 m).
- **3–5. Äänet** (audio.js): kutsuäänet (ulvonta ym.) `CRE_FAR_R` 220 → **150 m**, muut `CRE_NEAR_R` 80 → **64 m**, rauhallinen ääntely `CRE_IDLE_R`
  45 → **36 m** (−20 %), panner ref ×0,8 (3 → 2,4, pomo 8 → 6,4; kutsu 14 → 10, max 220). Kaukaisuusefekti vahvempi: suora ääni 1 → 0,7
  (`dg`), alipäästö `creLpf` 15 kHz·(1−k)^4 + 500 Hz (puolimatkassa ~1,4 kHz), ulkokaiku 0,08 → 1,88, sävelhuojunta LFO 0,35–0,65 Hz ≤ 30 senttiä
  (`lg` → `src.detune`). Sudet (`CRE_WOLF`: susi, routasusi, kalmasusi) ulvovat päivällä 3× harvemmin ja yöllä 1,25× (20 %) harvemmin kuin ennen;
  kaukainen yöulvonta 100–145 m (ennen 150–230 m), väli ×1,25.
- **6. Emakko:** oma porsas säikähtää pelaajaa (`startFlee` → `mom.pigScare`) → emo suuttuu missä tahansa (myös kyykyssä tehdystä osumasta) ja
  tietää pelaajan sijainnin (KORJAUKSET 43: ennen kaukaa suuttunut rauhoittui heti). Emon kuollessa sen alle 30 m päässä olevat porsaat →
  orpolauma (`orphanPiglets`, `m.orphan`): seuraavat ensimmäistä, pakenevat yhdessä, säikähdys- ja turvaetäisyys ×2 pysyvästi. **Perhehetket**
  (`famPlan`/`famStep`, 12–24 s välein, pelaaja yli 14 m): nuuhkaisu, leikki (porsaat kiertävät emoa hyppien), tonkiminen; keskeytyy pelaajaan alle 12 m.
- **7. DEV Å:** pikavalinnoissa 100 puuta.
- Tarkistusrivit v2.14 (5 kpl). Testattu kuvasarjoin (syntyminen 9 olennolla, perhehetket) ja selaimessa (äänet, emakko, orvot).

### v2.13 (tikkaiden kulmat, JATKO-kohdistus tikkaille ja portaille, saumaton jatko – käyttäjän 5 vastausta)
- **Tikkaiden kulmat** (`LADDER_RUN`/`ladRun`, pieces.js): asento 1 = pysty (suoraan 1 kerros ylös), 2 = **1:3** (sivulle G/3 per WH), 3 = **1:2**
  (G/2 per WH) → 3 tai 2 tikasta jatkona = tasan 1 ruutu (2,5 m) sivulle ja 3 tai 2 kerrosta ylös. Ennen 0°/15°/30° (ei osunut ruudukkoon);
  vanhat tallennukset: 15° → 1:3, 30° → 1:2. Kiipeäminen (`ladderAt`) seuraa uutta kaltevuutta; ketjua pitkin pääsee ylös asti.
- **JATKO** (building.js: `JFAM`, `jTop`, `jPlace`, `jFree`, `jatkoFind`, tila `JK`): tikkaat (tikkaat, kivitikkaat) ja portaat (raput, portaikko,
  kiviversiot keskenään) napsahtavat alemman yläpään jatkoksi **automaattisesti kaikissa G-tiloissa** (tähtäys alle 1,3 m yläpäästä) ja uudessa
  G-tilassa **jatko** (haku 3 m; muut osat kuten ruudukko). Kohteen vaihtuessa kopioidaan alemman suunta ja kulma (Shift+R vaihtaa kulmaa, R
  portailla 90° kerrallaan): suoraan / käännös 90° (tasanne yläpään taakse, seuraava sivulle) / U-käännös (paluuportaat viereiseen ruutuun,
  puoli tähtäyksen mukaan). Tasanteeksi lisätään lattia itse (vihje rakennusrivillä). Varattu yläpää ohitetaan (`jFree`). Pystykohdistus (Q/Z) ei
  vaikuta jatkoon.
- **Tikkaat seinään** (`ladderWall`): seinän pintaa tähdätessä (seinä, ovi, ikkuna; ei palkki) tikkaat asettuvat seinän eteen sen alareunaan,
  yläpää 6 cm seinästä kulman mukaan, keskelle seinää (vapaa-tilassa tähtäyskohtaan). Ennen tikkaat menivät seinän sisään.
- **Saumaton ulkonäkö:** tikkaiden puolat tasavälein (`round(L/0,36)`), sivupuiden ja portaikon sivupalkkien puusyy venytetään kokonaiseen
  toistomäärään (`seamLen`) → jatko alkaa samasta kuviosta. Muiden osien kohdistusta ei muutettu.
- Tarkistusrivi "v2.13 tikkaat …"; G-tilarivi 7 tilaa. Testattu: ketjut 1:2 ja 1:3 kiivetty ylös, portaat kävelty kahden kappaleen yli.

### v2.12 (pitkät äänet, kuuluvuus kauas, etäisyysefekti, emakko ja säikähtäneet porsaat)
- **Emakko:** suuttuu myös kun sen porsas säikähtää pelaajaa ja pakenee (`startFlee` → `mom.pigScare`, emo alle 30 m, 3 s ikkuna). Ennen porsaat
  pakenivat jo 6–14 m:stä, joten 7 m:n sääntö ei juuri koskaan lauennut.
- **Pitkät äänet:** analyysi (raaka vs. yläraja) näytti, että 22 ääntä leikattiin kesken (suden ulvonnat 4,7–23 s → 3 s, metson soidin, hirven
  mylvintä, aarnihirviön ääntely). Työkalu päättää ne nyt luonnolliseen taukoon (ks. Äänisuunnitelma › Trimmaus). Esim. susi_idle 4,7–7,4 s, metso_idle_1 5,6 s.
- **Kuuluvuus (audio.js):** `CRE_FAR_R` 220 m kutsuäänille (`far`), `CRE_NEAR_R` 80 m muille; rauhallinen ääntely alle 45 m (ennen 25), kutsuääni alle
  220 m. Panner: far ref 14 / rolloff 0,8 / max 320 m, muut ref 3 (pomo 8) / 1,1 / 150 m. **Etäisyysefekti** `creDistK`/`creDistFx`: alipäästö
  15 kHz → 650 Hz ja ulkokaiku (sama ConvolverNode) 0,06 → 0,76 etäisyyden mukaan, päivittyy joka ruutu. Pitkän äänen jälkeen tauko ≥ kesto + 2 s,
  kutsuäänen jälkeen 12–30 s lisää; jahtiääni ≥ kesto + 1,5 s.
- **Kaukainen ulvonta** `farHowl`: yöllä ulkona 45–110 s välein (60 %) suden kutsuääni 150–230 m päästä satunnaisesta suunnasta (olennot poistuvat
  yli 120 m, joten tämä tuo ulvonnan todella kaukaa). `creSnd`-valinta `farOnly`.
- Tarkistusrivi "v2.12 emakko … kutsuäänet …"; full157 6 karttaa 0 virhettä.

### v2.11 (äänierä A2: 80 omaa ääntä, rajattomat versiot, kattavuusmerkit)
- Käyttäjä lisäsi/muokkasi 77 raakaääntä (aarnihirviö, hiisi, hirvi, ilves, kalmo, karhu, karju, metso, susi; susi_idle_4–6 uusina) ja poisti vanhat
  käsitellyt aarnihirviön äänet → kaikki ajettiin `process_sounds.py`:llä: **80 omaa ääntä** (37/116 äänilajia), 0 virhettä. Muokatut raa'at
  tunnistetaan `src`-tiivisteestä ja käsitellään uudelleen (vanha käsitelty korvautuu samalla nimellä).
- **Rajattomat versiot:** peli (`creIndex`/`CRE.idx`, audio.js) kokoaa manifestista jokaiselle `<id>_<laji>` kaikki numerot järjestyksessä →
  `_4`, `_5`, `_10` … toimivat ilman koodimuutosta. Työkalu hyväksyy `_\d+` (lisäversiot ilmoitetaan, ei varoitus), `resolve` käyttää kaikkia.
- **Äänilista:** 🌱 = ei lainaa keneltäkään eikä lainata (metso); 🎯 = lisää tämä: ketjun alku (kukaan ylempänä ei voi antaa lajia, esim. jahtiääni
  neutraalilta), jonka puuttuessa olento(t) ovat lajissa ilman ääntä; osio "Kattavuus" listaa ne. Kaikki 26 MOBDEF-olentoa ovat listassa.
- Tarkistusrivi "v2.11 äänten lisäversiot".

### v2.10 (emakon suuttumisäänet eivät kerrostu)
- Porsaita jahdatessa emakon suuttuminen soitti useita ääniä päällekkäin: `temperAI`:n `anger()` karjaisi (`sfx('roar')`) ja `creTick` soitti
  lisäksi tiedostoäänen (emakko lainaa karjun `aggro`-äänen), ja lauma/useampi emakko lisäsi omansa. Nyt **yksi suuttumisääni / suuttuminen**:
  karjaisu vain jos olennolla ei ole tiedostoääntä; lupa `creAngerOk(m)` (audio.js): sama olento enintään 15 s välein, sama laji 6 s välein
  (`CRE_AGT`); neutraalin uusi suuttumisääni vasta kun se on rauhoittunut (`!m.angry`) ja ollut 5 s ilman jahtia. KORJAUKSET 42.

### v2.09 (kodin lämpö – käyttäjän prompti osa 3/3)
- **Tunnistus** (`homeScan`, environment.js, 0,5 s välein, vain jos rakennusosia 15 m sisällä): 16 vaakasädettä (kulmasiirto 0,031 rad, ettei säde kulje
  seinäsaumaa pitkin) kolmella korkeudella 0,6 / 1,5 / 2,2 m enintään 15 m; jokaisen on osuttava **rakennusosaan** (ovet lasketaan kiinni, lasi kelpaa) tai
  maastoon alle 6 m:ssä (rinnetalo). Puut/kivet/rauniot eivät kelpaa (aukon läpi mennyt säde osui ennen kaukaiseen puuhun). Katto: `sheltered` pelaajan
  kohdalla ja 1 m joka suuntaan. **Aukkoikkuna** tai **avoin ovi** talon reunalla (`homeOnEdge`, keskipiste ±1,6 m reunasta) tarkistetaan erikseen, koska
  16 sädettä voi ohittaa kapean aukon: aukkoikkuna → ei tehostetta; avoin ovi → "ovi auki".
- **Tasot** (`HOME.lvl`): 1 = **Mukava lämpötila** (+0,5 hp/s, nälkä × 0,7), 2 = **Lämmin koti** (sisällä palanut lämmönlähde ≥ 5 s: nuotio/grilli `fuel>0`,
  seisova soihtu/seinäsoihtu `burn>0`; +1,0 hp/s, nälkä × 0,5). Lähde sisällä = etäisyys < reunan etäisyys siihen suuntaan (viereisten säteiden suurin, koska
  esine voi katkaista säteen). Lähde sammuu → 30 s → takaisin tasolle 1. Ovi auki: 20 s armo, sitten harmaa tehoste "… – ovesi on auki" (`.chip.off`) +
  ilmoitus, sulkiessa palaa heti. Ulkona taso säilyy 20 s ja hiipuu (`HOME.k`). Parannus ei toimi nälkäisenä 0 tai pahoinvoinnissa.
- **Nukkuminen** (`sleepAt`): ei enää palauta terveyttä täyteen; Mukava +10 %, Lämmin koti +20 % enimmäisterveydestä (muualla 0), ilmoitus herätessä.
- Testattu (kuva-/simulaatiotesti): kaikki yllä olevat siirtymät. Tarkistukseen 1 rivi.

### v2.08 (viholliset: ovet, muisti ja piiritys – käyttäjän prompti osa 2/3)
- **Näköyhteys:** vihollisten `m.los` laskee nyt `losClear(...,true)` → suljettu ovi estää näkemisen (avoin ovi `off` ei); lasi ei estä (v2.07).
- **Muisti** `MOB_MEM` 30 s (`mobKnows`): `m.seenT` päivittyy, kun jahtaava vihollinen näkee pelaajan tai osuu/saa osuman (`damageMob`); myös viimeinen
  sijainti `lastPX/lastPZ`. Jahti päättyy, kun muisti loppuu (ennen: 3 s ilman näköyhteyttä) tai pelaaja näkyy yli 1,6 × huomausetäisyyden päässä.
- **Piiritys** (`siegeTarget`): kun vihollinen ei näe (≥ 1 s) mutta muistaa pelaajan (alle 30 m), tai jää jumiin, se valitsee pelaajan lähellä (14 m) olevista
  osista: suljettu ovi, jos sen kestävyys < lähimmän seinän (`SIEGE_WALLS`: seinä, tervas-, kiviseinä, aukko-/lasi-ikkunat), muuten lähin seinä. Lasi ei ole
  erikoisasemassa. Hajottaa 2 × vahingolla. Murron jälkeen (`m.breach`, `m.thru` 1→3): 1,8 m aukon ulkopuolelle (kiertää kulman) → aukkoon → 1,5 m sisään,
  kunnes näkee pelaajan. Muistin loputtua talossa → tila `exit`: 4 m murtokohdasta ulos, sitten normaalisti. `nearestOpening` ei ole enää käytössä.
- **Lauma** (`packAlert`): kun vihollinen aloittaa jahdin tai piirityksen, saman lajin viholliset 20 m säteellä liittyvät (neutraalit suuttuvat). Muut lajit eivät.
- Testattu: puuovi (130) < seinä (150) → vain ovi rikki ja susi aukkoon; rautaovi (900) → lähin seinä; lauma; muisti 30 s; ulos murtokohdasta.
- Tarkistukseen 1 rivi.

### v2.07 (hiekka, lasi, lasi-ikkunat, rautaovi – käyttäjän prompti osa 1/3)
- **Hiekkakasat** (`NODE.hiekkakasa`, pick, 2–3 hiekkaa, uusiutuu 1200 s = 20 min): 5–10 per kartta rannalla (`beach`, korkeus 0,15–1,05, väli ≥ 60 m),
  oma satunnaislähde `mulberry32(4242+MAP_ID*97)` ja lisätään viimeisinä → muiden solmujen id:t eivät muutu (tallennukset ehjät). Malli: hiekkakasa + simpukka.
- **Sulatusuuni:** hiekka (enint. `SAND_MAX` 20) → 2 hiekkaa + 1 puu = 1 lasi, `GLASS_T` 15 s. Malmit ja hiekka vuorotellen (`D.job`). Uudet kentät `sand`, `glass`.
- **Esineet** `hiekka` (paino 0,5, pino 50), `lasi` (0,4, pino 20): kuvakkeet ja 3D-mallit maassa (`matDropMesh`).
- **Rakennusosat:** Aukkoikkuna (ent. Ikkunaseinä) ja Kivinen aukkoikkuna (ent. Kiviikkuna) säilyvät. Uudet **Puinen lasi-ikkuna** (`lasiikkuna`, 2 puuta + 1 lasi,
  100) ja **Kivinen lasi-ikkuna** (`kivilasiikkuna`, 5 kiveä + 1 lasi, 250): base `ikkunaseina`, lasiruutu = törmäyslaatikko `glass` (estää kulun, nuolet ja sateen),
  `losClear` ohittaa lasin (`pointBlocked(...,seeThru)`) → olennot näkevät läpi. Malli `GLASS_MAT` (läpikuultava sinertävä) + ristipuitteet. Rikkoutuessa
  `shatterGlass` (building.js): helinä, sirpaleet, osa vaihtuu aukkoikkunaksi (`def.glass` = kohdetyyppi) täydellä kestävyydellä.
- **Rautaovi** (`rautaovi`, 4 rautaharkkoa + 2 puuta, 900): base `ovi`, ovilehti `IRON_MAT` + vanteet ja niitit.
- Tarkistukseen 1 rivi.

### v2.06 (puunuolet, tuuli +10 %, tähtäimen ohjeet)
- **Puunuolet** (`puunuolet`, työpenkki, 2 puuta → 15, taso 3): `AMMO_STATS.puunuolet` = putoaa 30 % enemmän (grav 1,3), tuuli 20 % enemmän (wind 1,2),
  vahinko −40 % (dmg 0,6). Heikoin ammus (`AMMO` alkaa siitä → automaattinen valinta käyttää ensin). Kuvake ja lentävä nuoli: teroitettu puukärki
  (`shootArrow(...,wood)`). Tuulikerroin on nyt nuolikohtainen `p.windK` = `AMMO_STATS[am].wind` (sulitettu .5, puu 1.2; ennen `steady`), sama `bowTraj`issa.
- **Tuuli +10 %:** `ARROW_WIND` .13 → .143 (13 m/s ≈ 0,9 m sivuun 30 m:ssä).
- **Ohjeet** (`#aimHint`) oikeammalle (+74 px) ja pienemmät (10,5 px); piilossa, kun Näppäinopasteet (`SET.keyHints`) on pois. Maahan osuman ▼ 11 → 8,8 px (−20 %).
- Tarkistukseen 1 rivi (arvot, lento sivutuulessa: kaarto ×1,2 ja pudotus ×1,3, ohjeiden piilotus).

### v2.05 (apuviivaston vilkkuminen, Z: apuviivasto pois)
- **Vika (KORJAUKSET 41):** apuviivasto ei vilkkunut, vaikka piste vilkkui: `#dropRet`:n sisääntuloanimaatio `drIn` oli täyttötilalla `both`, ja CSS-animaation
  täyttötila ohittaa elementin `style.opacity`n → laskettu läpinäkyvyys jäi 1:ksi. Nyt `backwards` → viivat ja piste samaan tahtiin (mitattu: samat arvot).
- **Z-tyylit:** Viivasto / Pisteet / Kevyt / **Pois** (viimeinen piilottaa apuviivaston, ohjeessa "Tähtäin: Pois (4/4)").
- Tarkistukseen 1 rivi.

### v2.04 (linnakkeen muurin harja, tähtäin suoraan alas, tuulimittari)
- **Arkkukivilinnakkeen muuri (KORJAUKSET 40):** harjan törmäys on ympyröitä (v1.39), mutta `groundAt` huomioi vain laatikot → harjalla ei ollut lattiaa,
  pelaaja vajosi ja putosi (testissä heti 3,57 m alas). Nyt ympyrä, jolla `ground=1`, toimii lattiana (keskipiste alle `c.r + 0,35·r` päässä), harjan
  pinta sammaleen tasolla (+7 cm). Testattu: koko kierros harjalla kolmessa linnakkeessa, jalat tasan pinnalla.
- **Kyykkytähtäin:** merkit ja viiva nyt suoraan tähtäyspisteen alla (x = ruudun keskikohta), symmetrisesti; korkeus tulee yhä todellisesta lentoradasta
  (katsekulma, painovoima, tuuli). Maahan osuma ▼ samalla viivalla. Punainen täyden vedon piste 4 → 2,8 px (−30 %); Pisteet-tyylin pisteet −20 % (r 1,6).
- **Vilkkuminen** oletuksena POIS; **X** (`BIND.remove`, jousta jännittäessä) kytkee (`aimBlink`, localStorage `hiidenmaa_aimblink`). Piste ja viivat
  vilkkuvat samaan aikaan yhdellä ajastimella (`aimBlinkOp`): 3 s näkyvä, 3 s himmeä (0,55), pehmeä 0,4 s siirtymä. Ohjeissa X-rivi (seisten ja kyykyssä).
- **Tuulimittari** (`#windWarn`) näkyy aina jousta jännittäessä ulkona ristikon yläpuolella: "Tuuli 3,3 m/s" + suuntanuoli reaaliajassa (hillitty);
  ≥ 8 m/s varoitus ⚠ kuten ennen. Tuuli vaikuttaa nuoleen (`ARROW_WIND` .13, sulitetut puolet) ja tähtäimen laskettuun rataan.
- Tarkistukseen 1 rivi.

### v2.03 (valojen etäisyydet, tulinuolen hehku kaukaa, uusi kyykkytähtäin, minimiveto 0,4 s)
- **Minimiveto** `BOW_MIN_T` 0,7 → 0,4 s.
- **Uudet asetukset (Grafiikka › Valo):** `lightDist` "Valojen näkyvyysetäisyys" (40/60/90/150/300/800 = koko kartta; ennen kiinteä 60 m, `updateLights`)
  ja `lightRange` "Valon kantama" (PointLight.distance 17/20/24/28/32 m; tulien varjokameran far = kantama − 2, enint. 30). Esiasetukset Low…Ultra:
  lightDist 40,40,60,60,90,150,300,800; lightRange 17,17,17,17,20,24,28,32. **Auringon varjoetäisyys** suurempi: High 80→110, High+ 110→160, Ultra 140→220
  (uudet valinnat 160/220; varjokameran far kasvaa mukana). Vanhat tallennetut esiasetukset päivittyvät (`SET._v` 3), eivät muutu Customiksi.
- **Tulinuolen hehku** (`arrowGlowTick`, state.js): additiivinen sprite liekissä, ei sumua, koko kasvaa etäisyyden mukaan (näkyy valopisteenä), näkyy
  `lightDist`:n sisällä → Ultralla kartan päästä päähän. Himmenee valon/liekin mukana (`p.glowK`), myös ilman "tulinuolten valo" -asetusta.
- **Kyykkytähtäin** (`bowTraj` actions.js + `updDropRet` ui.js): lentorata lasketaan samalla fysiikalla kuin oikea nuoli (lähtöpiste, `bowAimPoint`, nopeus,
  painovoima, tuuli; kärki 0,45 m) ja projisoidaan ruudulle → katsekulma ylös/alas venyttää ja kaartaa viivastoa; testattu: ennustettu osuma = oikea
  nuoli < 1 cm. Merkit 10…150 m (vaakamatka), ohut viiva tähtäyspisteestä merkkien kautta, merkkien leveys kapenee, pienet metrit sivussa ("m" vain
  viimeisessä), maahan/esteeseen osuma ▼ + metrit. **Z** vaihtaa tyyliä Viivasto / Pisteet / Kevyt (`AIM_ST`, localStorage `hiidenmaa_aimst`).
- **Täysi veto:** piste pienempi (kyykyssä 2 px, seisten 3 px) ja piste + viivat himmenevät 2 s välein läpinäkyviksi ja palaavat (CSS `aimBlink`).
  Ohjeet `#aimHint`: seisten "C Kyykkyyn: tarkka laukaus ja lentorata", kyykyssä "C Nouse ylös" + "Z Tähtäin: X (n/3)". Tuulivaroitus siirtyi ristikon yläpuolelle.
- Tarkistukseen 1 rivi.

### v2.02 (tärkeimmät esineet maassa 3D-malleina)
- `dropModel(id)` (state.js, `dropMesh` käyttää ensin sitä): aseet, työkalut, vasara ja jouset = sama malli kuin kädessä (`makeHeld`), kilvet `makeShield`,
  haarniskat `armorDropMesh` (sorvattu rintapanssari LatheGeometry, olkasuojat, kaula, vyö + solki; metallisissa vanteet, karhuntaljassa turkiskaulus,
  Hiidenpanssarissa hehkuvat riimuviivat ja kivi), avaimet `keyMesh` (rengas, varsi, lovet, hehku), arvoesineet `treasureMesh` (hiidenkivi kristallirypäs,
  kruunusirpale kultareunus + piikit, vartijan sydän). Juomat `potionMesh` (v2.00). Keskitys + skaalaus pisin sivu ≤ 0,8 m; pystyyn osoittava pitkä esine
  käännetään makaamaan (ei jouset), lyömäaseet pieneen kallistukseen; `userData.lift` = lepokorkeus (ei uppoa maahan). Raaka-aineet, ruoka, nuolet ja soihtu
  pysyvät kuvakelaattoina (näyttävät niinkin hyviltä).
- Tarkistukseen 1 rivi.

### v2.01 (jousen tähtäys, minimiveto, tuuli, tulinuolen valo)
- **Tähtäysvika (KORJAUKSET 39):** nuolet osuivat vasemmalle. Kamera on tähdätessä 0,75 m pelaajan oikealla; nuoli lähtee pelaajasta kohti kameran säteen
  osumapistettä, mutta `camRayPoint` ei huomioinut olentoja → osuma maahan/70 m olennon taakse → nuoli kulki kohteen kohdalla 0,4–0,7 m vasemmalla (mitattu
  6–35 m, kaikki ohi). Nyt `bowAimPoint` (actions.js) testaa säteen myös olentojen pystylieriöihin (säde `def.r`+0,1, korkeus `barH`) → kaikki osuivat.
  Pystysuunnassa painovoima pudottaa nuolta edelleen (tarkoituksellinen; kyykyssä tiputusristikko).
- **Minimiveto 0,7 s** (`BOW_MIN_T`, `P.drawT`): lyhyempi veto peruuntuu (nuoli ei kulu, ei laukausta), ilmoitus enintään 4 s välein. Koskee myös kestävyyden loppumista.
- **Tuuli:** vaikutus nuoleen `ARROW_WIND` .08 → .13 (13 m/s ≈ 0,8 m sivuun 30 m:ssä; sulitetut puolet). **Tuulivaroitus** `#windWarn` jousta jännittäessä, kun tuuli
  ≥ 8 m/s (`WIND_WARN`): ⚠ "Kova tuuli N m/s – nuoli kaartuu" (≥ 15 m/s punainen "Myrskytuuli") ja nuoli, joka näyttää tuulen suunnan ruudulla.
- **Tulinuolen valo kohteessa:** voimakkuus 2,8 (lennossa 1,5), palaa täysillä 3,2 s ja hiipuu pehmeästi (smoothstep) 5 s:iin; liekki kutistuu samalla. **Sateessa**
  (ei katon alla) valo 2,2 ja hiipuu pehmeästi 1,6 s:ssa (ennen: sammui heti); mobiin osuessa sateessa 1,2 s. Veteen osuessa sammuu yhä heti.
- Tarkistukseen 1 rivi, v1.98-rivin sadetesti päivitetty.

### v2.00 (juomat, kylläisyys 100, DEV Å -esinevalikko)
- **Juomat** (items.js, `potion`): Parannusjuoma (punainen, terveys heti täyteen), Elpymisjuoma (vihreä, +1 terveys/s 60 s, tila `elpyminen`),
  Sisujuoma (sininen, kylläisyys täynnä 5 min `kylla` + kestävyys täynnä 30 s `sisu`). Juodaan pikapaikasta (`useSlot` → `drink`, actions.js), pino 5,
  paino 0,4, harvinaisuus "rare". Kuvake: lasipullo, neste, korkki. Maassa oikea 3D-pullo (`potionMesh`, state.js; nesteessä hehku, koko ×1,7).
  **Saatavuus:** vain arkuista – ensimmäisellä avauksella jokaisella juomalla 10 % mahdollisuus (`POTIONS`, `openFound`, ui.js); ei tynnyreissä eikä
  säkeissä (testattu 3000 arkkua: ~9,5 % / juoma, tynnyrit 0).
- **Kylläisyys 100:** aiemmin mittari kului heti syömisen jälkeen (99,97 → näytti 99). Nyt täyteen syöty = tasan 100 ja `P.buffs.taysi` 60 s: kylläisyys ei
  kulu minuuttiin, sitten normaalisti. Sisujuoman aikana sama.
- **DEV Å** (`renderDevI`, `#devIP`, näppäin `BracketLeft`/å): oma esinesivu. Pikavalinnat `DEV_PICKS` (Hiidenmiekka, Hiidenpanssari, Rautakilpi, Hiidenjousi,
  sulitetut ja tulinuolet 100, pihka 100, hiidenkivet 3, kaikki avaimet + kruunusirpaleet 3, juomat 5) "Anna"-napein + "Anna kaikki", alla esinehaku
  määrällä. Esinehaku poistettiin Ä-valikosta.
- Tarkistukseen 3 riviä.

### v1.99 (pomot murskaavat rakennelmat, ulottuvuuksissa vain työpenkki)
- **`bossTrample(m,dt)`** (ai.js, kaikille `boss`/`rboss`, 0,2 s välein; ei tiloissa sleep/rise/sink eikä vajotessa tai kuolleena): rakennusosa, jonka törmäyslaatikko
  osuu pomon ympärille (säde `def.r`+0,5 m – suurempi kuin pomon oma törmäyssäde, jotta seinä jota vasten se painaa murskautuu; korkeus jaloista −0,3 m
  mallin korkeuteen), poistetaan heti: seinät, aidat (myös `mobProof`), ovet, lattiat, katot, työpisteet, sängyt… **Ei** `store`-osia (arkut, tynnyrit – tavarat
  säilyvät) eikä ulottuvuuksien pintoja (eivät ole rakennusosia). Puut (ei aarnipuita) kaatuvat poispäin pomosta (`fallTree`). Ääni + tärähdys, ilmoitus
  "X murskaa kaiken tieltään!" enintään 4 s välein.
- **Rakentaminen ulottuvuuksissa** (`validPlace`, building.js): vain **työpenkki**, ja vain lattialle (`DUN.y`), vapaisiin ruutuihin (`rCell`/`rWall`: kulmat ja
  keskipiste), ei päällekkäin minkään törmäyksen kanssa (0,15 m marginaali), näköyhteys pelaajasta (ei seinän takaa). Muu osa → "Ulottuvuuksissa ei voi rakentaa
  – vain työpenkin voi asettaa." (`placeBuild` ilmoittaa myös, kun haamu ei näy). Hautakummussa ei rakenneta lainkaan. Haamu: `marchTerrain` osuu ulottuvuudessa
  lattiatasoon, sijoitus vapaa (0,25 m). Penkin rengas lattian korkeudelle (`makeBenchRing(x,z,fy)`).
- Tarkistukseen 2 riviä.

### v1.98 (nuolten tarkka osuma ja ajastimet)
- **Tarkka pysähtyminen (`arrowStep`/`arrowContact`, state.js; `arrowBlocked`, collision.js):** nuolen liike pilkotaan enintään 12 cm:n askeliin ja kärjen
  (0,45 m keskeltä) osuma tarkennetaan puolittamalla 6 kertaa → nuoli jää kiinni täsmälleen pintaan (virhe < 2 cm; testattu 75–90 m/s). Aiemmin tarkistus
  oli vain kerran kehyksessä (nopea nuoli saattoi mennä ohuen seinän läpi tai jäädä sen sisään) ja laatikoissa oli 15 cm:n marginaali. Pysäyttävät:
  rakennetut seinät/lattiat/katot/pylväät, **suljetut ovet** (avoin ovi `off` päästää läpi), luolaston ja rauniomuurit, puut/kivet/tukit (ympyrät), maa ja
  **vesi** (pinta y≈0 pysäyttää nuolen). Koskee myös vihollisten nuolia. Kivet (`rock`) käyttävät vanhaa tarkistusta.
- **Ajastimet alkavat osumahetkestä:** nuoli häviää 10 s (tulinuoli 8 s) osumasta (aiemmin 6 s); tulinuolen liekki ja valo sammuvat 5 s:ssa (valo
  himmenee tasaisesti, `arrowFade` dur 5; mobiin osunut tulinuoli 2 s). **Sade** (`wRain>.3`, ei katon alla: `sheltered`) tai **veteen osuminen** sammuttaa
  liekin ja valon heti osuessa (savupuuska); lennossa valo säilyy (sateessa himmenee nopeammin kuten ennenkin).
- Tarkistukseen 1 rivi (seinäosuma, ovi auki/kiinni, ajastimet, sade).

### v1.97 (sade ja tuli ilman spämmiä, Suonäkki syntyy, osuma-äänen häntä pois)
- **Sade + nuotio (korjaus, KORJAUKSET 38):** pelaaja syttyi nuotiossa, sade sammutti heti, uudestaan… joka ruudulla → ilmoitusspämmi ja tiheä ääni.
  Nyt `playerWet()` (effects.js) = vedessä TAI sataa (`wRain>.5`) eikä pelaaja ole katon alla (`shelterCache`). Märkä pelaaja **ei syty lainkaan**
  (`canIgnitePlayer`), sama sääntö palavan olennon sytytykselle; palava sammuu märäksi tullessa; katon alla sateessakin voi syttyä ja palaa. Jäähy
  `P.igniteCd` 3 s sammutuksen/syttymisen jälkeen; ilmoitus ("Syttyit tuleen!") enintään 12 s välein (`P.igMsgT`). Mobit: `mobWet(m)` (actions.js,
  suoja tarkistetaan enintään 1 s välein vain sateella, `m.shU`/`m.shd`), märkä mobi ei syty, `m.igniteCd` 3 s, "Syttyi!"-ääni/teksti 4 s välein (`m.igFx`).
  Aiemmin sateen tarkistus ei huomioinut kattoa (sade sammutti myös katon alla).
- **Suonäkki:** syntyi vain yön "pelottavana" (10 %/yö, vain jos pelaaja on suolla) → käytännössä ei koskaan. Nyt `SPAWN.suo.night` sisältää sen (22 %),
  spawner käsittelee väijyjän: enintään yksi, nousee 2 s maasta tai lätäköstä (lampare), jahdissa kuten ennen (katoaa aamulla). Testattu: 6 kartasta 5:llä
  syntyy suolla (kartta 1 pienin suo, ei satunnaisesti). `BIOMES.suo.foe` mainitsee sen.
- **Osuma-äänen häntä (`tools/process_sounds.py`, PV 3):** `event_end()` leikkaa osuma-äänen (hurt) ensimmäisen tapahtuman loppuun (taso pysyy 20 dB
  kulkevan huipun alla ≥ 100 ms) + 60 ms; häivytys 0,20 s. Raaka `aarnihirvio_hurt_1` oli 4 s: ääni 0–0,45 s, sitten veden kaltaista kohinaa ja uusi
  kova ääni 1,3 s:stä (leikkautui keskeltä) → nyt 0,47 s siisti. Muut lajit ennallaan. Käyttäjä aikoo vaihtaa jo lisättyjä ääniä → tarkista ne
  seuraavalla äänierällä (HUOM-rivit: `aarnihirvio_idle_1`/`chase_2` sama tiedosto, `chase_1` +12,5 dB).
- Tarkistukseen 2 riviä (sade/tuli-skenaariot, Suonäkki-spawn).

### v1.96 (kivivartijalta pois pomoäänet)
- Käyttäjän korjaus: boss-äänet kuuluvat vain Kalmanvartijalle. `VARAANI.kivivartija` oli `vartija` ×1,15 → kivivartija lainasi Aarnihirviön pomoääniä
  vartijan kautta. Nyt `kivivartija` → `kalmo` ×0,75 (tavallinen vihollinen; kalmolla ei vielä ole ääniä → kivivartija on hiljainen, kunnes se saa
  omat `kivivartija_*`-äänet tai kalmo omansa). Tarkistusrivi (v1.95-rivi) varmistaa, ettei kivivartijan varaketjussa ole pomoa.

### v1.95 (Kalmanvartijan äänet)
- **Ongelma:** Kalmanvartijalla oli kaikki äänipaikat (idle, hurt, death ×2, aggro, chase), mutta varaääni oli `kalmo`, jolla ei ole yhtään
  ääntä → vartija (ja kivivartija sen kautta) oli mykkä. **Korjaus:** `VARAANI.vartija` → `aarnihirvio` sävelellä ×0,70 (matala kivijättiläinen),
  Kun käyttäjä lisää `vartija_*`-äänet, ne korvaavat lainan automaattisesti. (v1.95:n kivivartija lainasi vartijan kautta pomoääniä – korjattu v1.96:ssa.)
- **Uusi kaikuääni Kalmanvartijalle** (`vartija_echo_1/2`, paikkamerkit luotu, `ECHO_AI`/`CRE_ECHO` = rboss + boss). Soi `vartijaEcho` (audio.js,
  `creTick`): maailmassa alle 80 m Kalmankehästä, kunnes vartija on kukistettu ensimmäisen kerran (`flags.boss`) ja vain kun vartija ei ole hereillä.
  24–48 s välein (ensimmäinen 4–10 s), maan alta (piilo-olento `VEC.m` 3 m maan alla kehän keskellä), tumma (alipäästö), kaiku 0,9, voimakkuus ×0,6.
  Ilman omaa ääntä lainaa Aarnihirviön kaikuäänen; jos sitäkään ei ole, hiljaa (tarkistus 10 s välein).
- Äänilista (AANILISTA.md) ja työkalun ohjeteksti päivitetty (`python3 tools/process_sounds.py --init`). Tarkistukseen 1 rivi.

### v1.94 (eeppinen pomopalkki, vaihe-efektit, rauha ja arkkujen täyttyminen)
- **Pomopalkki uusittu** (`bossBarTick`, ui.js; ainoa paikka joka ohjaa `#bossbar`:ia – muualta piilotus/näyttö poistettu). Ajetaan joka
  ruudunpäivitys `updateHUD`:n alussa (ennen 0,1 s:n rajoitinta). Näyttää lähimmän herännyn pomon samassa tilassa (< 70 m; ei `sleep`/`sink`).
  Teemat `BB_T`: vartija = kivi (turkoosi, ᛟ, kivisärö), Jäätär = jää (sininen, ᛁ, jääpuikot), Kalmaherra = kalma (veren punainen, ᛞ, valuvat
  veripisarat), Aarnihirviö = aarni (vihreä, ᛉ, köynnös ja lehdet). Värit CSS-muuttujina `--bc/--bd/--bl` (rgb-kolmikot) – teemaluokan
  valitsimen pitää olla `#bossbar.bbT-x` (id-valitsin voittaa pelkän luokan). Kehys, sykkivät riimut, välkkyvä nimi, alaotsikko,
  virtaava raitakuvio, kiiltojuova, vaihemerkit (vartija 50 %, muut 2/3 ja 1/3), viivepalkki (jää 0,45 s ja valuu 0,32/s).
- **Vaihe-efekti** (`bbPhaseOf`: vartija `phase2` → 2, rboss `phase`, Kalmaherran `fin` → 4): palkki tärähtää, välähtää, iso teksti
  "VAIHE II"/"VAIHE III"/"VIIMEINEN RAIVO" (2,8 s), halkeamat (ph2 0,5 / ph3+ 0,9), syke ph3+, viimeisessä raivossa koko palkki punaiseksi.
  Ruudun reunoille `#bbVig` teeman värissä (0,55), välähtää vaihtuessa ja sykkii sydämenlyöntinä alle 25 %:ssa. Kuollessa "KUKISTETTU",
  harmaa, häipyy 2,3–3,5 s.
- **Rauha** (ai.js): `bossVictory(kind)` kutsutaan vartijan (`bossDefeated`) ja ulottuvuuspomon (`onMobKilled`) kaatuessa. Kun kaikki neljä on
  kaatunut (`allBossesDown`), `flags.peace=1` ja voittoruutu "Hiidenmaa on rauhallinen" (otsikko `#winT`) 13 s kuoleman jälkeen (kuolema-animaatio
  ehtii; ennen 3,5 s). Vartijan oma voittoruutu vain ensimmäisellä kerralla (`flags.won`). `peaceTick` (updateHUD): kun `flags.peacePend` ja ruutu
  on suljettu (state play) → 2 s → `peaceRefill`: jokainen **tyhjennetty** maailman arkku (`worldChests`, sisältö olemassa mutta tyhjä; avaamattomat
  ennallaan) saa 8 eri satunnaista esinettä `PEACE_LOOT`-listasta (hiidenkivi 25 %, karhuntalja 30 %) + ilmoitukset. Kerran per tallennus.
- Tarkistus: 2 uutta riviä (palkki 4 teemaa + vaihe + KUKISTETTU; rauha + täyttö).

### v1.93 (pomojen uudet korkealaatuiset mallit, Ultra-efektit, saaliin majakkasäde)
- **Uusi tiedosto `js/bossmodels.js`** (ladataan `models.js`:n jälkeen, ennen `mobs.js`:ää): kaikkien pomojen mallit uusittu **ilman palikoita**,
  vanhoja malleja matkien. Apurit: `bqLump` (kohinalla muotoiltu pallo – kivi, kaarna, sammal), `bqTaper` (kapeneva kaareva putki – sarvet,
  piikit, jääpuikot, kylkiluut, juuret, hehkuvat halkeamat), `bqCapsule`, `bqCrystal` (kuusikulmainen jääkristalli), `bqCloth` (kaareva repaleinen
  kangas), `bqSkirt` (hammastettu helma), `bqChain` (rengasketju), `bqShroom` (sieni), `bqFlameGeo` (liekki); suurmiekka `ExtrudeGeometry`llä.
  - **Kalmanvartija** (`figVartija`, ennen `figGolem(3.1,true)`; kivivartija käyttää yhä figGolemia): pyöreät kivimöhkäleet, mutkittelevat
    hehkuvat riimuhalkeamat (ydin + hehku), sammalolkapäät, olkapiikit, rystyset, kivikruunu, kulmakaari, selässä riimumonoliitti.
  - **Jäätär**: 11 kaarevaa jääpuikkoa harjana, jääkruunu (rengas + kristallit), naamio ja torahampaat, huurrekaulus, repaleinen viitta
    (keinuu), kristalliviuhkat olkapäillä, rintakivi kehyksineen, kyynärvarsien jääpiikit, kaarevat jääkynnet, jääpuikkohelma.
  - **Kalmaherra**: kylkiluukaaret, rintalanka ja selkäranka, kallo (leuka, hampaat, hehkuvat silmäkuopat), pässinsarvet, kultakruunu kivineen,
    kalloolkapäät piikein, iso repaleinen viitta ja sivukaistaleet, rengasketjut, suurmiekka (uurre, sahalaita, kaareva väistin, ponsi), sieluorbi.
  - **Aarnihirviö**: haarautuvat sarvet (4 haaraa, luukärjet), kaarnakuono, kulmakaari, sammallakki, torahampaat, lisäsilmät, sammalolkapäät ja
    hohtavat sienet, kaarnalevyt, selkäkyttyrä luupiikein, köynnökset lehtineen (keinuvat), puukynnet.
  - Kolmiot: 12–20 tuhatta / pomo (ennen ~2 300). Rakenne sama (`makeHumanoid` + osat) → animaatiot, silmät (`f.eyes`), herätys, ryntäys toimivat.
- **Ultra-efektit** (`bossUltra()`: Ultra-esiasetus tai Ultra-ruoho; `f.fx(dt,m)` kutsutaan joka ruutu ai.js:ssä ennen pomon tekoälyä):
  silmissä isot värisevät liekit kaikilla; Kalmanvartijan ympärillä 6 leijuvaa riimukiveä hehkuvine renkaineen, Jäättären ympärillä 8 jääkristallia ja
  huurrehiukkasia, Kalmaherran ympärillä 3 kulkusuuntaan katsovaa aavekalloa ja orbista nouseva sieluliekki, Aarnihirviön ympärillä 12 lehteä ja
  6 tulikärpästä. Riimuhalkeamat, rintakivi ja sienet sykkivät kaikilla tasoilla. Leijuvat palat ovat `f.g`:n suoria lapsia → irtoavat kuollessa.
- **Kuolema uusilla malleilla:** näkymättömät lapset (Ultra-palat muulla tasolla) poistetaan ennen repeämistä, joten ne eivät ole osia eivätkä saa
  kumpua. Hehkuvat osat (MeshBasic: silmät, riimut, sienet, orbi) himmenevät valon kadotessa ja häipyvät maatuessa (`D.basic`). Testi: kaikki 4 –
  osia 12–25 (Ultra-palat mukana), saaliilla säde, loppu ~21,5 s.
- **Majakkasäde pomon saaliille** (`beaconAdd`/`beaconTick`, state.js): pystysuora hehkuva valopylväs (ydin + leveä hehku, häipyy ylöspäin,
  maailmassa 22 m, luolassa 6 m), sykkivä maarengas ja kipinät pomon värissä; näkyy vain samassa ulottuvuudessa, poistuu poimittaessa (`removeDrop`).
- `tarkistus.mjs` KAIKKI OK (2 uutta riviä: mallit + Ultra, majakkasäde + kuoleman osat).

### v1.92 (DEV: reittiviiva pomohuoneeseen, Ä-valikon isot napit, seinien läpi, aika/sää-lukko, maailman pysäytys, V lennossa)
- **Ö: reittiviiva** (täppä `route`, `devRouteLine`/`bossRoute`, dungeons.js): valkoinen nauha lattialla **lyhintä reittiä pomohuoneeseen**, näkyy
  seinien läpi. Leveyshaku ulottuvuuden ruudukossa (`R.grid`, tallennetaan `ensureRealm`issa) pelaajan ruudusta ensimmäiseen pomohuoneen ruutuun,
  sitten suoristus (hypätään niin pitkälle kuin suora mahtuu 0,6 m välillä seiniin, `rClear`). Lasketaan uudelleen kun pelaajan ruutu vaihtuu,
  ensimmäinen pätkä seuraa pelaajaa joka ruudussa; huoneessa viiva katoaa. Testi: Aarnihauta sisäänkäynniltä 5 pistettä / 135 m, kaikki pätkät
  seinättömiä, reittiä kävelemällä (ei noclipiä) päästiin huoneeseen ilman jumitusta ja pomo heräsi.
- **Ä-valikko käytännöllisemmäksi:** **isot napit alkuun** (vihreä = päällä): *Kuolemattomuus*, *Lento* (alkaa heti, ei tarvitse tuplahypätä),
  *Seinien läpi*, *Lukitse aika ja sää*, *Pysäytä maailma* ja punainen toimintonappi *Terveys täyteen* (terveys, kestävyys, kylläisyys, palaminen pois).
  Pienet täpät jäivät: ei nälkää, rajaton kestävyys, korkein taso, ei painorajaa (Kaikki päälle/pois koskee vain niitä).
- **Seinien läpi** (`noclip`, player.js): ei törmäyksiä eikä kattoa; maa = maasto tai luolan lattia (esineiden päälle ei nousta). Testi: seinä pysäytti
  1,22 m:ssä, noclipillä läpi 6,67 m.
- **Lukitse aika ja sää** (`lockTW`, main.js): kello ei etene eikä sää vaihdu. **Pysäytä maailma** (`freeze`): olennot, ammukset, pudotukset,
  hiukkaset, työpisteet, syntyminen, nälkä/kylmä, aika, sää ja Kalmanpesä seis – vain pelaaja, kamera ja käyttöliittymä päivittyvät.
- **V nopeuttaa lentoa:** lennossa V pohjassa vaaka- ja pystynopeus ×6 (Ctrl ×2 lisäksi). Testi: 8,8× matka sekunnissa (kiihtyminen mukana).
- `tarkistus.mjs` KAIKKI OK (2 uutta riviä).

### v1.91 (DEV Ö-valikko: olennot ja pomot; pomon herätys pomohuoneeseen astuessa)
- **DEV-valikko Ö** (`renderDevM`, ui.js; vain DEV-tilassa, näppäin `Semicolon` / `e.key` ö): **Luo olento 3 m eteen** – kaikki 26 lajia
  ryhmissä Eläimet / Viholliset / Pomot, kameran katsesuuntaan (`devSpawnMob`). Ulottuvuudessa olento saa ulottuvuusversion; vihamielinen aloittaa
  jahdin. **Pomot syntyvät herätysanimaatiolla** (nousevat 8 s maasta). DEV-luotu olento `m.devSpawn`: vartija ei vajoa pois kehästä kaukana eikä
  kirjaa voittoa, ulottuvuuspomo ilman `rmIdx`:ää ei merkitse ulottuvuutta kukistetuksi; terveyspalkki näkyy myös maailmassa.
- **Ulottuvuuksien pomot:** *Pomohuoneeseen* (`devTpBossRoom`: siirtyy heti ulottuvuuteen ilman häivytystä, pisimpään vapaaseen suuntaan 75 %
  seinään, katse pomoon → herätys alkaa heti), *Portin eteen* (`devTpPortal`: maailman puolen portin eteen, katse porttiin; poistuu luolasta
  `devLeaveDun`), *Elvytä pomo* kukistetulle (`devReviveBoss`: `fo('rb')`/`fo('rbHp')` pois, luodaan nukkumaan). Kalmanvartija: *Kalmankehään*.
- **Apuväline: pomohuoneen ääriviiva** (DEV-täppä `bossLine`, `devRoomOutline`): näkyy seinien läpi ulottuvuudessa – huoneen reuna lattialla ja 2,5 m
  korkeudella, pystytolpat, keltainen varaetäisyyden ympyrä ja punainen pylväs pomon paikalla; kirkastuu kun olet huoneessa. Viivoilla `fog:false`
  (muuten luolan tiheä sumu himmensi ne).
- **Herätys pomohuoneeseen astuessa:** `ensureRealm` laskee **pomohuoneen** (`R.room`): 48 sädettä pomon paikalta lähimpään seinään (enintään 5,5 ruutua
  = 17,6 m, ettei käytävä venytä huonetta) ja keskiarvon `avg` = keskimääräinen matka keskeltä seinään. `inBossRoom(R,x,z)`: pelaaja säteiden
  ääriviivan sisällä **tai** varaetäisyyden (`avg`) sisällä → herätys. Korvaa v1.90:n etäisyys + näköyhteys -ehdon. Mitattu: Routaluola avg 10,1 m
  (säteet 1,5–17,8 m, pomo reunan lähellä), Kalmankammiossa sisään kävellessä herätys juuri ääriviivan kohdalla.
- Testattu `?dev=1`: Ö avaa valikon (26 olentoa, 3 pomoriviä), susi täsmälleen 3,00 m eteen, pomohuoneeseen → herätys + ääriviiva, portin eteen
  0 m, elvytys luo pomon, DEV-Aarnihirviö maailmassa nousee ja jahtaa, DEV-vartija ei vajoa eikä kirjaa voittoa. `tarkistus.mjs` KAIKKI OK (2 uutta riviä).

### v1.90 (pomojen 8 s herätys ja 12 s kuolema + maatuminen, ryntäyksen etukeno, jousikalmon miekkaan vaihto)
- **Jousikalmo:** kun pelaaja tulee alle 3,2 m päähän kesken vedon, kalmo **keskeyttää vedon heti** (`aimT=0`) ja hakkaa miekalla; jousiasento
  rentoutuu. Uusi veto alkaa vasta yli 3,6 m päässä (ei edestakaista vaihtelua). Testi: veto alkoi, pelaaja tuli viereen → 0 nuolta, 3 miekaniskua.
- **Bugi korjattu – pomo vilahti näkyviin ennen herätystä:** nukkuva ulottuvuuspomo luodaan heti **näkymättömänä maan alle** (`bossHide`,
  syvyys `fh`+1,5 m, `m.riseY` = lattia, haavoittumaton). Herätys alkaa vasta kun **pelaaja astuu huoneeseen**: etäisyys < `aggro` **ja näköyhteys**
  pomon paikalta (`losClear`, seinät estävät) ja korkeusero < 4 m. Pelaajan kuollessa pomo vajoaa piiloon kotipaikalleen ja herää uudelleen.
- **Herätys 8 s (`BOSS_RISE`, `bossRisePose`):** 0–1,2 s lattia halkeaa (hehkuva rengas + 9 säröä pomon värissä, halkeamasta nousee oikeaa valoa,
  maa tärisee) · 1,2–5,6 s nousee maan alta pää alhaalla ja kädet sivuilla, multaa varisee maasta ja vartalosta · 5,6–6,6 s pää nousee ja
  **5,9 s pomo huomaa pelaajan** (`bossWakeRoar`: suuttumisääni, silmät leimahtavat, halkeama välähtää, "X herää!", alkaa kääntyä pelaajaan –
  ennen sitä se ei seuraa pelaajaa) · 6,6–7,6 s suoristuu ja levittää kätensä, 7,5 s paineaalto, pöly ja jysähdys · 8 s jahti. Sama Kalmanvartijalla.
- **Kuolema ~12 s + maatuminen ~10 s (`bossDeathAnim`):** kalpenee **heti** noustessaan · kolme **todellista pistevaloa pinoutuu** 0,4 / 1,6 / 2,8 s
  (kukin 0 → 9 pehmeästi, kiertävät pomon ympäri) ja `BOSS_GLOW` kirkastaa koko huoneen (hemi +1,2 ja amb +0,5 luolassa) · 2,6–5,2 s kädet
  levälleen, pää taakse · **5,6 s kuolinääni kaiulla** ja ruumis **repeää: vartalo jää keskelle**, muut osat liukuvat 1,8 s:ssa omiin suuntiinsa
  hieman irti (0,45–0,9 m + koon mukaan), valosäikeet vartalon ja osien välissä; jälkikaiku 0,45 s · saalis ilmestyy leijumaan vartalon korkeudelle ·
  8,4–9,1 s valo, hehku ja vaaleus katoavat · 8,9 s → **osat putoavat yksitellen** (enintään 0,22 s välein, vartalo viimeisenä), pieni pomppu,
  pöly · **saalis leijuu ja putoaa nätisti 12,6 s** (`d.hold`, ei poimittavissa leijuessa) · **maatuminen** (yllätys): osat tummuvat mullaksi,
  painuvat kokoon ja vajoavat; alle kasvaa multakumpu, jolle nousee pomon värissä **hehkuvia sieniä** ja itiöitä leijuu (tulikuolemassa tuhkakasa,
  hiillos ja savu); kaikki häipyy ~10 s laskeutumisesta. Pomo poistetaan ~21 s kohdalla. Jos pomo poistetaan ennen repeämistä, saalis tulee pelaajan luo.
- **Valot:** `updateLights` lajittelee nyt ensin etusijan (`pri`) mukaan → pomon valot saavat aina valopaikan, vaikka soihtuja olisi lähempänä
  (aiemmin kuolemavalo saattoi jäädä kokonaan pois). Herätyksen halkeamavalo `pri:2`, kuolemavalot `pri:4`.
- **Ryntäys (`bossChargePose`):** kierrosjärjestys **YXZ** → kallistus hahmon omaan eteen (XYZ:llä kallistus tapahtui maailman X-akselin ympäri, joten
  se näkyi sivukenona). 0–0,6 s kyyristyy, kädet taakse ja **silmät kirkastuvat**; ryntäyksessä etukeno 0,45 rad, polvet koukussa, jalat juoksevat.
  Asento nollataan myös keskeytyksessä (`bossChargeReset`). Testi: pää 1,1–2,1 m eteenpäin, 0,00 sivulle kaikilla pomoilla kaikissa suunnissa.
- **Silmät:** `makeHumanoid` palauttaa `f.eyes`; `bossEyes(m,k)` kirkastaa, suurentaa ja lisää hehkupallon (omat materiaalit, ei vaikuta muihin).
- Testattu pelissä (Kalmaherra, Aarnihirviö, Kalmanvartija ulkona): piilossa 5,9 m maan alla, palkki ei näy ennen huonetta; huomaaminen 5,93 s, aggro 1 kerta;
  kuoleman kuvasarja; saalis 3,7 m ilmassa leijumassa ja maassa lopuksi; ei jääneitä valoja. `tarkistus.mjs` KAIKKI OK (5 uutta/päivitettyä riviä).

### v1.89 (jousikalmon kädet ja miekka, pomojen herätys- ja kuolema-animaatiot)
- **Jousikalmo:** jousi on nyt **vasemmassa** kädessä ja **miekka oikeassa**, täsmälleen kuten pelaajalla (`state.js`: `cat==='bow'` → `fig.handL`).
  Alle 2,4 m päässä kalmo lyö miekalla (tavallinen lähihyökkäys), kauempana ampuu. Vetoon lisätty sekunti: `ARCH_DRAW` 0,9 → **1,9 s**
  (mitattu testissä: ensimmäisestä tähtäyksestä laukaukseen 1,9 s).
- **Pomon herätys (`bossRisePose`, effects.js; `BOSS_RISE`=5 s):** pomo nousee maasta **5 sekunnissa** pää alhaalla ja kädet sivuilla (nukkuu yhä);
  viimeisen viidenneksen aikana pää nousee ja hahmo suoristuu. **Haavoittumaton** koko nousun ajan (`m.sinking=1` → `damageMob` ei tee vahinkoa).
  **Terveyspalkki tulee heti** animaation alkaessa (tila ei ole enää `sleep`; ulottuvuuksissa yhden ruudun viive, koska `updateDungeons` ajetaan ennen
  `updateMobs`-kutsua). **Suuttumisääni vasta kun pomo seisoo** ja on huomannut pelaajan (`bossWakeRoar`: oma aggro-ääni tai tehty karjaisu;
  asettaa `angerDone`, joten `creTick` ei soita sitä toiseen kertaan). Tilan nimi on nyt molemmilla **`rise`** (ennen ulottuvuuspomoilla `intro`,
  Kalmanvartijalla 2,5 s `rise` + 2,2 s `intro`). Nousun aikana ei soi rauhallista ääntelyä eikä kaikuääntä.
- **Pomon kuolema (`bossDeathAnim`, effects.js; muilla olennoilla ennallaan):** 0–3 s irtoaa maasta ja kohoaa hitaasti raajat veltoiksi · 3–4,9 s kalpenee
  valkoiseksi · 4,9–6,2 s sokaiseva valo valaisee huoneen (`lightSources`, kirkkaus 26, + additiivinen hehkupallo) · **5,3 s kuolinääni** `creSnd`illa
  (`rev:1.8`) ja **ruumis hajoaa osiin ilmassa** (hahmon ylimmän tason osat irrotetaan `scene.attach`illa, saavat sinkoamisnopeuden ja pyörimisen) ·
  jälkikaiku 0,45 s myöhemmin (`rev:2.4`, `v:.4`, `p:.92`, `add:1`) · 5,3–6,8 s osat putoavat painovoimalla (15 m/s²) ja jäävät maahan · **6,2–6,55 s valo
  ja vaaleus katoavat nopeasti**, ennen kuin osat osuvat maahan · 7,4–9,4 s osat maatuvat (läpinäkyvyys häivyttää, `DEATH_END` 9,4 s kuten muillakin).
  Tulikuolemassa osat tummuvat tuhkan värisiksi ja kipinöivät. Kuolinääni ei enää soi `killMob`issa pomoilla (vain tärähdys), vaan animaatiossa.
  Siivous `bossDeathEnd`: osat, valo ja hehku poistetaan myös jos pomo poistetaan kesken (esim. ulottuvuudesta poistuminen, `mobRemove`).
- **`creSnd(m, laji, o)` uudet valinnat:** `rev` = pakotettu kaiun määrä (myös maailmassa), `add` = lisä-ääni joka ei katkaise olennon muita ääniä eikä katkea niistä.
- Testattu: jousi vasemmassa / miekka oikeassa ja kuva vedosta; lähellä 6 miekaniskua eikä yhtään nuolta; herätys 5 s (0,7 s kohdalla 4,4 m maan alla, pää 0,85 rad),
  vahinko 0 nousun aikana, lopussa pystyssä ja `angerDone`; kuolema: 19 osaa irtosi, valo 26 → 0,05 ennen maahantuloa, molemmat äänet, poisto 9,4 s, ei jääneitä valoja.

### v1.88 (jousikalmo ampuu kuin pelaaja, ulottuvuuspomojen kaikuääni)
- **Jousikalmo (`archerAI`, ai.js):** veto 0,9 s (`ARCH_DRAW`). Tähtäyspiste seuraa pelaajaa **viiveellä** (aikavakio ~0,25 s) ja kalmo **kääntyy hitaasti**
  (`ARCH_TURN` 1,0 rad/s, ylös/alas `ARCH_PITCH` 0,9 rad/s; painovoimakorjaus lentoajalle). **Nuoli lähtee vapautushetkellä täsmälleen siihen suuntaan, johon
  jousi osoittaa** (+ 2° hajonta kuten pelaajan jousessa); ei ennakointia (vanha `P.vel`-ennakointi poistettu). Nuolen fysiikka sama kuin pelaajalla
  (`shootArrow`, nopeus 32 m/s, painovoima 7, tuuli). Testi (12 m, yö): paikallaan seisova osuu 14/14, sinimuotoisesti sivulle liikkuva 3/14,
  0,67 s välein puolta vaihtava 0/14 → väistäminen ja häilyminen toimii.
- **Jousen asento:** `bowAim` (player.js) yleistettiin `bowAimFig(F, jousi, k, yaw, sijainti)`; pelaaja käyttää sitä `bowAim`-kääreen kautta, jousikalmo `archerPose`:lla
  (ai.js, animMobin jälkeen): vasen käsi kahvaan edessä, jänne poskelle oikealle, nuoli jänteellä (`updateBowMesh`), sulava sisään 0,2 s / ulos 0,3 s.
  Kalmon keho ei käänny kylkeä kuten pelaajan `rig` (mobeilla ei rigiä) – vain kädet ja jousi.
- **Kaikuääni (`echo`, uusi äänilaji, vain `ai:'rboss'`: Jäätär, Kalmaherra, Aarnihirviö):** 1–2 versiota (`<pomo>_echo_1/2`). Kuuluu **vain kun pomo nukkuu
  (`state==='sleep'`) ja pelaaja on samassa ulottuvuudessa** (`m.realm===P.realm`), 24–48 s välein (ensimmäinen 5–14 s sisääntulosta); loppuu kun pomo herää
  (`intro`) tai pelaaja poistuu. Soi pomon suunnasta, mutta **enintään 38 m päästä** (`creEchoPos`) → kaukainen pomo kuuluu vaimeana kaikuna. Sointi:
  alipäästö 1,5 kHz, voimakkuus ×0,6, kaiun lähetys 1,3 (kuiva jää hiljaiseksi), tärkeys 1 (ei syrjäytä muita). **Aarnihirviön kaikuäänet ovat kaikkien
  pomojen varaääni 💎** (Jäätär ×1,2, Kalmaherra ×0,85 VARAANI-ketjun kautta). **v1.95: myös Kalmanvartijalla on kaikuääni** (`vartija_echo_1/2`, ks. v1.95). Työkalu: `ECHO_AI`, raja 5 s (pomo 6), tavoite −26 LUFS, pitkä häivytys 0,8 s; 6 uutta paikkamerkkiä (`aarnihirvio/jaajattari/kalmaherra_echo_1/2`).
- Testattu: keinoäänillä (voice `ec`, etäisyys 38 m, send 1,3, gain 0,6, sävel ×0,85), herääminen ja toinen ulottuvuus → ei kaikua.

### v1.87 (palavan pomon kipuääni)
- **Palava pomo (`ai` boss tai rboss) ähkii:** kun pomo on tulessa (`burnT>0`, `updateBurn` actions.js), se toistaa oman **hurt-äänensä silmukkana**
  1,4–2,2 s välein (alle 60 m päässä), **matalampana (sävel ×0,78) ja hiljaisempana (voimakkuus ×0,55)**. Ei omaa hurt-ääntä → varaääniketju (Aarnihirviön
  ääni) kuten normaalisti; ei ääntä lainkaan → hiljaa (ei tehtyä ääntä). Tavalliset osumat soivat edelleen normaalisti; muut olennot eivät ähki palaessaan.
- **`creSnd(m, laji, o)`:** uusi valinnainen `o` = `{p: sävelkerroin, v: voimakkuuskerroin, pri: tärkeys, key: oma laskuriavain}`. Palokipu käyttää
  `pri:1.5` (rauhallinen 1 < palokipu 1.5 < jahti 2): jahti- ja muut tärkeämmät äänet katkaisevat sen, eikä se tuki muita; dungeoneissa kaiku mukana.
- Testattu: aarnihirviö palaa 10 s → 6 kutsua (~1,6 s välein) sävel 0,78 ja voimakkuus 0,55, kaiku mukana (dun); palava susi ei ähki. `tarkistus.mjs` + `full157`.

### v1.86 (Aarnihirviön äänet pääääneksi, kuolemapaikat 1/2, trimmaus ja voimakkuus, kaiku, toistosäännöt)
- Käyttäjä lisäsi Aarnihirviön 7 ääntä (aggro 1–2, chase 1–2, death 1, hurt 1, idle 1). **Aarnihirviö on nyt 💎**: Jäätär ja Kalmaherra lainaavat
  siltä (ei enää Kalmon ylimykseltä). Havainto: `aarnihirvio_idle_1` ja `aarnihirvio_chase_2` ovat sama tiedosto (sama md5) – korvaa toinen eri äänellä.
- **Kuolemaäänet:** 1 paikka ulottuvuuksien hirviöille, 2 muille (aiemmin 3). 29 ylimääräistä paikkamerkkiä poistettu (`sounds/raw/*_death_3`,
  `_death_2` rboss). Työkalu, taulukko ja pelin haku mukautettu (creRes toimii mille tahansa versioille 1–3).
- **Trimmaus ja voimakkuus:** uusi työkalun käsittely (ks. Äänisuunnitelma). Aarnihirviön tulokset: kesto 1,6–6,0 s, äänekkyys −21…−15 LUFS,
  huiput −1,3…−7,7 dBFS (ei leikkaa), tiedostot 20–73 kt.
- **Kaiku:** yhteinen ConvolverNode vain `m.dun`-olennoille, kytkeytyy tarvittaessa (ei kuormaa ulkona). **Toistosäännöt:** tärkeys, yksi ääni per
  olento, 10 äänen raja, ei kuoroa, ei saman version toistoa (ks. Äänisuunnitelma).
- Työkalu varoittaa nyt erästä (HUOM-rivit: tuplatiedostot, iso vahvistus, lyhyt, ylimääräinen paikka). Koko pelin tarkistus (6 karttaa) 0 virhettä.
- Testattu selaimessa (oikea AudioContext, autoplay sallittu): ketju (jaajattari ×1,2, kalmaherra ×0,85), tärkeys (osuma katkaisee jahdin, jahti ei
  osumaa), 1 ääni/olento, kaiun lähetys vain dun-olennoilla, kaiku irtoaa 3 s jälkeen kun mikään kaiullinen ääni ei soi; `tarkistus.mjs` KAIKKI OK.

### v1.85 (äänet: 3 versiota, suuttumisääni kerran, jahtiääni)
- **Versiot:** jokaisella äänilajilla paikat `_1`, `_2`, `_3`; peli arpoo vain olemassa olevista (yksi riittää, tyhjät ohitetaan). Varaääniketju
  tuo myös toisen olennon kaikki versiot. Paikkamerkit kaikille paikoille (336 kpl, 288 t). `creRes(id, laji)` palauttaa `{names, p}`.
- **Suuttumisääni (`aggro`):** vihamieliset ja pomot **vain kerran koko elinaikanaan** (kun huomaavat sinut ensimmäistä kertaa); jos sitä ei
  ole (ei omaa eikä varaääntä), erillistä ääntä ei soiteta vaan jahtiääni alkaa heti. Neutraalit (karhu, hirvi, karju, ilves, ahma, emakko)
  pitävät vanhan käytöksen: suuttumisääni aina kun suuttuvat (uusi vasta 5 s jahdin päättymisen jälkeen), ei jahtiääntä.
- **Jahtiääni (`chase`, uusi, vihamieliset ja pomot):** toistuu 4–9 s välein kun olento jahtaa sinua (alle 55 m), ensimmäinen suuttumisäänen
  keston + 1–3 s jälkeen; kun jahti alkaa uudelleen ensimmäinen 1–3 s kuluttua. Jahdin aikana rauhallinen ääntely (idle) vaihtuu jahtiääneen,
  jos sellainen on. Pomon herääminen (`intro`) laukaisee suuttumisäänen.
- **Taulukko:** AANILISTA.md rivi per (olento, laji) ja 3 versiota samalla rivillä, tila `✅ oma: _1, _3 (2/3)`.
- Testattu keinoäänillä (kalmo/susi/karju/ylimys): suuttumisääni kerran, jahtiäänen ensimmäinen suuttumisäänen jälkeen, väli 4–9 s, paluu
  jahtiin ei uutta suuttumisääntä, susi (ei aggro) alkaa heti, ylimys käyttää kalmon ääniä. Testiäänet palautettu paikkamerkeiksi.

### v1.84 (äänierä A: olentojen äänijärjestelmä ja äänipohja)
- **Äänisuunnitelma** kirjattu pysyväksi päätökseksi (oma osio) ja äänierät A–E ideajonoon.
- **Paikkamerkit:** 124 hiljaista mp3:ta (288 t) `sounds/raw/`: jokaiselle 26 olennolle `<id>_idle_1/_idle_2/_hurt_1/_death_1`, hyökkääville
  (ai neutral/hostile/boss/rboss) lisäksi `_aggro_1`.
- **`tools/process_sounds.py`:** `--init` luo puuttuvat paikkamerkit (ei ylikirjoita). Käsittely: oikea ääni = yli 3 kt, muoto sisällöstä
  (RIFF/WAVE, ID3/kehystahdistus, OggS, fLaC, ftyp, FORM) → ffmpeg: hiljaisuus pois alusta ja lopusta (−50 dB), loudnorm I −16 /
  TP −1,5, mono 44,1 kHz 96 kbps → `sounds/<nimi>.mp3`. Ohittaa muuttumattomat (raakatiedoston tiiviste `src`), poistaa käsitellyn, jos
  raaka palautetaan paikkamerkiksi tai poistetaan. Jos samalla nimellä on useampi raakatiedosto (esim. .wav ja paikkamerkki .mp3), isompi
  voittaa. Kirjoittaa `sounds/manifest.json` {nimi: {h, src, dur}} ja `sounds/AANILISTA.md` (ohje + taulukko eläimet / viholliset /
  pomot: tila ✅/🔁 mistä ja sävelkerroin/⬜ + "varalla", kuvaus, hakusanat englanniksi, 💎/⭐ + lainaajat). Kuvaukset ja hakusanat
  ovat työkalun `CRE_INFO`:ssa, nimet ja ai luetaan mobs.js:stä, varaäänet audio.js:n VARAANI-lohkosta (tiukkaa JSONia merkkien välissä).
- **Peli (`audio.js`):** `VARAANI` (19 olentoa, ketju seurataan, kertoimet kertautuvat), `CRE`, `creInit` (manifest kerran, `?v=HV`),
  `creRes` (oma → idle_2→idle_1 → ketju), `creLoad` (laiska, spawnMob), `creBuf` (`?h=tiiviste`), `creSnd` (PannerNode equalpower/inverse,
  ref 3 m – pomot 8 m, max 90 m, sävel ×ketju ±6 %, enintään 14 ääntä), `creTick` (kuuntelija = kamera, äänet seuraavat olentoa, idle
  6–15 s välein alle 25 m, aggro kerran jahdin/pomon heräämisen alkaessa alle 70 m, uusi aggro vasta 5 s jahdin jälkeen). Osuma
  `damageMob` (tauko 0,4 s, ei jos kuolee), kuolema `killMob` (tehty 'die' jos ei tiedostoa). Asetus Ohjaus ja ääni › "Olentojen äänet"
  (`SET.creVol`, oletus 80 %).
- Testattu: testiäänet (wav .mp3-päätteellä + erillinen .wav) läpi putkesta, hiljaisuus leikattu 2,4 → 1,2 s, −16 dB; pelissä lataus,
  idle, aggro, osuma (1 / 2 iskua), kuolinääni, 3D-paikka seuraa olentoa, kalmasusi → susi ×0,88, voimakkuus 0 = hiljaa. Testiäänet
  poistettu (työkalu siivosi käsitellyt).
- Huom: ilman palvelinta (index.html tuplaklikkaamalla) tiedostoäänet eivät lataudu (selaimen rajoitus) → tehdyt äänet.

### v1.83 (veren fysiikka Mediumista ylöspäin)
- `bloodFx` (pisarat lentävät lyönnin suuntaan ja jäävät maahan, lammikko kasvaa) päällä esiasetuksissa Medium–Ultra (ennen vain High+/Ultra)
  ja oletuksena (`SET_DEF`, Medium). Kertasiirto `SET._v` 4: esiasetusta vastaava vanha tallenne saa uuden arvon (ei Customiksi).

### v1.82 (DEV-työkalut oletuksena pois)
- `DEV` (core.js) ei ole enää kiinteä `true`: luetaan `localStorage.hiidenmaa_devon` ('1' = päällä) sivun latauksessa; `?dev=1` kytkee
  päälle pysyvästi. Kytkin: Asetukset › Ohjaus ja ääni › alareunan "Kehittäjä" › Kehittäjätyökalut (DEV) → vahvistus, peli tallennetaan,
  sivu ladataan uudelleen. DEV pois → ei DEV-valikkoa (Ä), ei 10× nopeutta (V), ei DEV-merkkiä, ei DEV-etuja (kestävyys, korkein taso,
  painoraja) – normaali eteneminen. Tarkistus: DEV-paneelin tarkistus ehdolliseksi.
- Kun DEV pois, kaikki DEV-viitteet piilossa (merkki, paneeli, näppäinlistan ja Kaikki toiminnot -ikkunan DEV-rivit, kytkimen kuvaus
  lyhyenä); vain kytkin "Kehittäjätyökalut (DEV)" näkyy. Testattu tekstihaulla.
- **Päävalikko:** "Selviytymispeli · versio X" perään turkoosi tunnus "Early Access 1.1" (`.eaTag`; v3.02 käyttäjä vaihtoi 1.0 → 1.1). **Pysyvä sääntö:** numero muuttuu vain käyttäjän pyynnöstä.
  muuteta päivitysten mukana (käyttäjä); bump.sh muuttaa vain "versio X".

### v1.81 (pomo väsyy: 3 kuolemaa → ei enää parane)
- `playerDie`: tappaja = lähin elossa oleva pomo (`ai` boss/rboss) ≤ 45 m samassa tilassa (maailma/ulottuvuus) → `flags.bossDeaths[tyyppi]++`
  (tallentuu maailman mukana, maailmakohtainen). `bossTired(type)` (mobs.js) ≥ 3 → ai.js:n pomojen terveyden palautus ohitetaan pysyvästi.
  Kuolinruudun vihje: "X kaatoi sinut (1/3) … kolme kertaa → ei enää palauta terveyttään" ja 3. kerralla "X on voittanut sinut 3 kertaa.
  Se ei enää palauta terveyttään". Testattu: laskuri 1→3, palautus 50 % → 50 % (ilman 50 % → 55 %), tallennus/lataus säilyttää.

### v1.80 (erittäin tarkat varjot ohittavat varjoasetukset)
- Kun `shUltra` päällä (`SHU`, `shUltraOn`): varjot aina päällä (myös jos Varjot = Pois/Kevyet), kartta 8192 (tai suurin tuettu, ei
  puolitusta), päivitys joka ruutu (autoUpdate, shRate/shFar ohitetaan), automaattinen varjojen laatu pois, oma etäisyys: Terävä 90 m,
  pehmeät 110 m (PCF, säde 3,5), laaja 160 m näkymän suuntaan (siirto 72 m). Bias −0,00035, varjokameran far 420. Ohitetut rivit
  (`SHU_OVR`: Varjot, tarkkuus, etäisyys, päivitystiheys, automaattinen laatu, harvemmin paikallaan) harmaina ja lukittuina, huomautus
  "ohitettu"; ultrarivin huomautus näyttää tason arvot. Testattu: kartta 8192 kaikilla, alueet 90/110/160, joka ruutu, varjo selvästi terävämpi.

### v1.79 (esiasetukset kytkevät automaattisäädön alavalinnat)
- Käyttäjä huomasi: Ultralla "Automaattinen varjojen laatu" jäi Päällä-tilaan (esiasetus kytki vain `autoAll`:n). Nyt esiasetukset asettavat
  myös `autoRes`, `autoFx`, `autoDist`, `autoQ`: Low–Medium+ päällä, High–Ultra pois. Kertasiirto `SET._v` 3: vanha tallenne, joka vastaa
  esiasetusta näitä (ja arrowLight) lukuun ottamatta, saa ne esiasetuksesta (ei muutu Customiksi). Testattu: Ultra → kaikki pois, Medium →
  päällä, vanha Ultra-tallenne → edelleen Ultra.
- **Päätös:** v1.74:n hartia/kaulus/V-vartalomuutos jää pysyväksi (käyttäjä piti siitä); peruutuskoodi säilyy v1.74:n kohdassa.

### v1.78 (herätessä läheiset viholliset katoavat)
- `respawn()`: herätyspaikan ≤ 35 m säteellä olevat viholliset (hostile, myös suuttunut neutraali kuten karhu) poistetaan savupilvellä,
  jottei pelaaja kuole heti uudelleen. Jäävät: pomot, vartijat (`m.guard`), ulottuvuuksien viholliset, rauhalliset eläimet. Testi: 2 kalmoa
  lähellä poistuivat, 60 m päässä ja peura jäivät.

### v1.77 (jousen nuoliteksti, pääosumat, pikapaikan nimi)
- **Nuoliteksti** (`#ammoT`, `showAmmo`): jousi käteen → hotbarin yläpuolelle 2,5 s "Piikivinuolet ×12" (kuvake) tai punertava "Ei nuolia";
  latauksen alussa 2 s pienempänä; häivytys. z-index 6 (muuten HUD-elementti peitti).
- **Pääosuma** (`headShot`, state.js): nuolen kulkema jana (edellinen → nykyinen kohta) vs. pään rajauslaatikko (`f.head`, animaatio mukana)
  pallona (45 % suurimmasta sivusta + 3 cm), tarkistetaan ennen vartaloa. +10 % vahinko, punainen osumamerkki, "Pääosuma!". Testi: päähän
  13,2 vs. vartaloon 12.
- **Pikapaikan nimi** (`#hotName`, `showHotName`, `itemRarity`): valinnassa nimi valitun ruudun yläpuolelle ~1 s + häivytys, ohut fontti
  (300), väri: kulta = arvoesine/harvinainen (rare, VALUABLE), sininen = valmistustaso ≥ 6, vihreä = taso ≥ 3 tai laatu ≥ 2, muut vaalea.
  Yksi elementti → nopeassa vaihdossa vanha nimi korvautuu heti. Laatutähdet nimen perässä.

### v1.76 (grafiikkatasot, erittäin tarkat varjot, valikon kuorma, osoitin, Shift-tiedot)
- **Esiasetukset:** tulinuolten valo päällä High+ ja Ultra (muilla pois). Automaattisäädöt pois High-tasolta ylöspäin (autoAll false, kuten ennen).
- **Erittäin tarkat varjot** (`SET.shUltra`, ei esiasetuksissa, oletus Pois): Terävä 8192 / Terävä + pehmeät reunat (PCFShadowMap, säde 3,5) /
  Terävä + laaja alue (1,6× alue näkymän suuntaan, päivitys joka ruutu; punainen = raskain). 8192 tai suurin tuettu (maxTextureSize).
  Rivi violetilla katkoviivakehyksellä, valintanapit pyöreinä, päällä punainen kehys + "!" (`ultraShRow`). Aito kaskadivarjo vaatisi
  three.js-lisäosan (CSM), jota r128-buildissa ei ole – siksi "laaja alue" näkymään sovitettuna.
- **Valikko ei kuormita pelissä:** taustakuva piirretään vain päävalikossa, partikkelit (`mfxFrame`) vain kun valikko näkyy, esiasetus-
  säätimen efektit pysähtyvät itsestään, CSS-animaatiot eivät pyöri piilossa. Uutta: valikon avautuessa partikkelikerros häivyttyy esiin
  (`.mfFade`). Asetus Ohjaus ja ääni › "Älä pysäytä valikon animaatioita pelin aikana" (`menuAnimKeep`, oletus pois).
- **Osoitin:** Chromen `pointerrawupdate` liikuttaa osoitinta heti (mousemove varalla, jos raw ei tule 150 ms:iin); paneelin ollessa auki
  3D piirretään joka toinen ruutu (`uiAlt`) → osoittimen päivitys tihenee.
- **Shift-tiedot:** VC:n keinotekoiset hiiritapahtumat saavat Shift/Ctrl-tilan näppäimistä (`vcInit`) → Shift pohjassa esinetiedot näkyvät
  heti, kun osoitin siirtyy esineen päälle (kaikkialla, missä `[data-it]`). Ennen piti siirtyä ensin ja sitten painaa Shift.

### v1.75 (näppäintesti + Kaikki toiminnot -ikkuna)
- **Kaikki näppäimet testattu** (keytest: painallus + 8 ruutua, tilan ero): pelatessa W/A/S/D liike 4,6 m/s, Space hyppy, C kyykky (pohjassa),
  B ilman vasaraa → viesti, Q pudottaa pikapaikasta, P tauko, Tab/I reppu, M kartta, J edistyminen, L loki, T HUD-tila, N minikartta,
  2–8 pikapaikka, Ä DEV-valikko; E/X/F/K/Esc/Enter/V tarvitsevat kohteen/tilan (ei muutosta tyhjässä). Rakentaessa: R kierto, G
  kohdistus, H pystykohdistus, Q/Z haamu ylös/alas, B valikko, Shift+R asento. Repussa: E/Tab/P sulkee, M kartta, Q pudottaa 1, Shift+Q
  koko pinon. Kuolleena Enter herää. Ei virheitä; ei kuolleita näppäimiä (vapaat: O, U, Y, Ö, Backspace…).
- **"Näytä kaikki toiminnot"** (Asetukset › Näppäimet, alareuna) → ponnahdusikkuna `#allKeys` (`showAllKeys`, data `ALL_KEYS`): Pelatessa,
  Rakentaessa, Lapio ja kuokka, Valikot ja paneelit, Repussa ja arkussa, Päävalikossa, Erikoistilanteet (+ DEV-tila). Oletusnäppäimet;
  vaihdettu näppäin → perässä "nyt: X" (käyttäjän valinta). Kolme palstaa (CSS columns), sulku Sulje-napista tai taustasta.

### v1.74 (näppäinlista täydeksi, hartiat ja kaulus)
- **Näppäinlista (Asetukset › Näppäimet, Kiinteät):** lisätty I (reppu, Tab:n lisäksi), Q / Shift+Q repussa (hiiren alla tai valittu,
  koko pino), Enter (herää uudelleen / lopeta kirjoitus), Mikä tahansa (ohita maailman alkulento ja avausotsikko), DEV-tilassa V ja Ä,
  sekä tarkemmat hiiren vasen/oikea (jousi, lapio, kuokka). Vaihdettavat näppäimet tulevat ACTIONS-listasta kuten ennen.
- **Pelaajamalli (käyttäjä hyväksyi v1.79 – pysyvä):** kaulus (turkis) hieman leveämpi → olkapäät näyttävät kiinnittyvän;
  vartalo hieman V-muotoinen; kaulan alla välkkynyt tumma laikku korjattu (vartalon yläkansi oli samassa tasossa kuin kauluksen kansi):
  vartalon yläpinta kauluksen sisään ja tumma osa pyöreäreunaisena kumpuna 2,4 cm kauluksen yläpuolelle.
  **PERUUTUS – alkuperäinen koodi (`js/models.js` makePlayer):**
  `const torso=tube(rig,.2,.22,.76,cloth,0,hip+.38,0,1.18,.62,8);` (ilman `rnd(rig,0,hip+.758,…)`-kumpua) ja
  `tube(rig,.27,.23,.12,fur,0,hip+.7,0,1.2,.7,8);`. Uudet: `tube(rig,.218,.205,.74,cloth,0,hip+.37,…)` + `rnd(rig,0,hip+.758,0,.2,cloth,1.12,.13,.58,10)`
  ja `tube(rig,.285,.235,.12,fur,0,hip+.7,0,1.22,.7,8)`.

### v1.73 (yläilmoitus vain testin ajan, tiiviimpi)
- `.ppTop` näkyy vain testin aikana ja häipyy ylös tuloksen tullessa (`.spPerf.res`). Teksti tiivistetty: "Testi auttaa heikompia koneita
  – grafiikkaa kevennetään vain tarvittaessa. Jaksaako koneesi enemmän? Nosta laatua: Asetukset › Grafiikka."

### v1.72 (suorituskykytestin yläilmoitus)
- Testin ja tuloksen ajan yläreunassa (`.ppTop`): "Testi varmistaa sujuvan pelin myös heikommilla koneilla. Se säätää grafiikkaa
  kevyemmäksi vain, jos koneesi tehot jäävät tavallista pienemmiksi. Jos tiedät koneesi jaksavan enemmän, voit nostaa grafiikan laatua
  milloin tahansa: Asetukset › Grafiikka." Matalilla näytöillä (≤ 620 px) pienempi, tulospaneeli alareunaan.

### v1.71 (ensikäynnin jakso ei ohitettavissa)
- Ensikäynnillä (ei merkintää `hiidenmaa_intro`) koko jakso studio → HIIDENMAA → varoitus → suorituskykytesti → siirtymä ilman ohitusta
  (`skip` palaa heti, kun `needSplash`), jotta testi tehdään aina. Palaavan kävijän otsikon voi ohittaa edelleen.
- Merkintä tallennetaan vasta jakson lopussa (`end`), ei alussa: kesken suljettu ensikäynti näyttää jakson ja testin uudelleen.

### v1.70 (kaatuvan puun vihjeet + päivän tarkistus)
- Kaatuvan puun osuma, jos henkiin jää: lyhyt sivuilmoitus "Kaatuva puu osui! Väistä sivuun, kun puu kallistuu." Jos puu tappaa:
  `P.deathCause='tree'` → kuolinruudussa (#deadTip) vihje: astu sivuun kun puu narisee ja kallistuu, älä jää kaatumissuuntaan; myös
  myrskytuuli ja pedot kaatavat puita. Kuolinsyy nollataan jokaisen kuoleman jälkeen (muut kuolemat ilman vihjettä).
- **Päivän tarkistus (v1.59–v1.70):** kaikki käyttäjän pyynnöt käyty läpi. Poistetut koodit vs. v1.58 tarkistettu: vain tarkoitukselliset
  korvaukset (perfStart/Step/End/Needed → boot.js perfRun/perfApply; aloitusjakson skripti → boot.js; vanha latausleimahdus, pilviverho ja
  riimusiirtymä → uudet). Koko pelin tarkistus (full157: 6 karttaa, päivä/yö, 22 vihollistyyppiä, 3 ulottuvuutta + pomot, Hautakumpu,
  tallennus v10, 8 esiasetusta): 0 virhettä, 0 NaN.

### v1.69 (suorituskykytesti kaikille tasoille, riimusiirtymän loppu, AFK-eleet)
- **Suorituskykytesti:** selain tahdistaa piirron näytön virkistystaajuuteen (yleensä 60 Hz, ei muuta rajoitinta), joten pelkkä FPS ei
  erota tehokkaita koneita. Nyt kuormaportaat: 0–2,5 s 1×, 2,5–4,7 s 2× ja 4,7–7 s 4× (näkymä piirretään 2/4 kertaa ruudussa), jos edellinen
  porras ≥ 45 FPS. **Suorituskykyindeksi** = ylimmän portaan FPS × kerroin. Vähennykset: hidas tasaantuminen (> 1,5 s, 0,5 s:n liukuva FPS
  90 %:iin) enintään −20 %, nykivyys (> 5 % ruuduista > 1,6 × mediaani) enintään −25 %. Tasot: < 22 Low, 22 Low+, 30 Medium-, 40 Medium,
  55 Medium+, 75 High, 100 High+, **≥ 140 Ultra** (esim. 4× kuormalla ≥ 35 FPS). Tulos näyttää indeksin, tasaantumisajan ja tasaisuuden.
  `perfApply` hyväksyy nyt indeksit 0–7.
- **Riimusiirtymän loppu** (3,5 s): päällekkäinen sinetti poistettu. ᚺ syttyy sinisenä keskelle ja muut riimut (ᛁᛁᛞᛖᚾᛗᚨᚨ) liukuvat sen
  alta sivuille oransseina kaartuvaksi riviksi (ulommat alempana ja kallistettuina), sitten leimahdus 2,7 s.
- **AFK-kädet:** v1.68:ssa hengityksen/AFK:n z-merkit väärin → kädet painuivat vartaloon ja armClear tärisytti (vasen käsi 41 suunnanvaihtoa
  / 20 s → 1). Nyt kädet ulospäin ja irti reisistä. Eleet 5,5 s jaksoissa: heilunta → pään rapsutus (oikea käsi, kyynärpää rapsuttaa) →
  heilunta → kädet levälleen; pehmeät käyrät (sstep). Liikkeelle lähtiessä afkK laskee 2,6/s → kädet palaavat sulavasti (~0,5 s).

### v1.68 (elävä hahmo: hengitys, AFK, kävelykeinunta)
- **Kävely:** pieni sivukeinunta ±0,012 rad (~0,7°) kävelyssä, juoksussa ennallaan ±0,045 (v1.53 kävelyssä 0).
- **Hengitys** paikallaan (`P.idleK`, maassa, nopeus < 0,3, ei isku/veto/torjunta/kyykky): 4,2 s rytmi, rungon nousu ±6 mm, rinta ±0,012 rad,
  pää vastaliike, kädet avautuvat ±0,035 rad.
- **AFK** (`P.afkT` > 3 s ilman näppäintä, hiiren nappia tai kameran kääntöä; `P.afkK` nousee ~1 s): pää katselee ympärilleen (±0,6 rad +
  pieni nopeampi liike, nyökkäys ±0,09), kädet heiluvat hieman (±0,13), polvet joustavat ja paino siirtyy jalalta toiselle (polvet
  0–0,14, rungon kallistus ±0,03, lasku 2,2 cm). Mikä tahansa syöte palauttaa nopeasti (4/s).

### v1.67 (uusi riimusiirtymä latausnäyttöön)
- Vanha siirtymä (yksi ᚺ + rengas skaalattuna ×160 → suttuinen litteä kehä, ja edellisen ruudun teksti näkyi läpi) korvattu, 2,9 s:
  peittävä tausta; SVG-riimukehä piirtyy (stroke-dashoffset), 48 asteikkoviivaa ja pisteviivakehä, 24 vanhemman riimurivin riimua syttyy
  kierroksena; keskellä riimut tavaavat ᚺᛁᛁᛞᛖᚾᛗᚨᚨ (HIIDENMAA, 0,15 s välein), sitten 6 riimua sulautuu päällekkäin sinetiksi, joka
  leimahtaa: 22 kipinää, kaksi paineaaltoa, valkoinen välähdys → latausnäyttö. Kipinöissä/aalloissa `forwards` (ei `both`, muuten ne näkyvät
  keskellä ennen vuoroaan).

### v1.66 (jousi kaari alas, hakukentän valinta, HIIDENMAA mustasta pilvestä)
- **Jousen kanto:** kaari (etupuoli, josta nuoli lähtee) alas, kaari aukeaa ylöspäin, jänne suorana ylhäällä, raajat eteen/taakse.
  Käden mukainen kierto `BOW_CARRY`=1,71 (mitattu: levossa jänteen päiden korkeusero 0,001 m; kävellessä heiluu käsivarren mukana –
  käyttäjän toive). Vartaloon lukittu suunta (aina vaakatasossa) kokeiltiin ja hylättiin. Mittaus: jänteen kärkien maailmakorkeudet.
- **Ohitusteksti:** ensikäynnillä piilossa (`#splash.first`), palaavalle kävijälle pieni ja himmeä "Ohita: mikä tahansa näppäin".
- **Hakukentät:** virtuaalisen osoittimen napsautus tekstikenttään valitsee aina koko tekstin (ennen vain kun kenttä ei ollut jo valittuna),
  joten kirjoitus korvaa vanhan haun – kuten DEV-haussa. (`input.js` vcFire mousedown.)
- **HIIDENMAA-otsikko:** studio häivyttyy ensin (z-index päällä), ruutu mustana `--tw` (ensikäynti 1,5 s = 1 s häivytys + 0,5 s musta,
  palaava 0,5 s), sitten logo nousee mustasta: 8 mustaa savuläiskää (`.spSm i`) väistyvät ulospäin ja reunavarjo (`.spVig`) avautuu keskeltä.
  Lopussa reunavarjo tummenee ensin, savu valuu takaisin ja lopuksi täysi musta (`.spFull`). Vain opacity/transform. Kesto: ensikäynti
  6,2 s, palaava 4,1 s.

### v1.65 (jousen kantoasento, pidempi ja tarkempi testi, valmistushaku)
- **Jousen kanto** (ei vedossa): kuten ennen pystyssä jousikädessä (vasen), mutta kierretty `BOW_CARRY`=0,75 rad käden x-akselin ympäri →
  kaari (rungon etupuoli, joka vedossa osoittaa kohdetta) osoittaa alaviistoon maata kohti. Vaakasuora kanto vartalon edessä kokeiltiin ja
  hylättiin (käyttäjä). Vedossa ennallaan (-0,15 + bowAim).
- **Suorituskykytesti:** 5 → 7 s, lämmittely 0,8 → 1,2 s; puiden latvat heiluvat (matriisipäivitykset ≈ pelin CPU-kuorma); tulos =
  keskimääräinen ruutuaika ilman hitaimpia 3 % (nykäisyt kuten varjostinkäännös eivät vääristä). Headless edelleen 2 FPS (sama kuin peli).
- **Valmistushaku** kuten DEV-esinehaku: osuu nimeen tai tunnisteeseen, järjestys täsmälleen sama → alkaa → sisältää, Enter valmistaa
  ensimmäisen valmistettavan osuman. Hakupalkki max 300 px.
- Varoitusruudun Windows-ikoni suoraan Windows-sanan edessä tekstin sisällä.

### v1.64 (aloitusjakson ajat, Windows-rivi)
- Ajat: studio 6,5 → 3,5 s, HIIDENMAA 7,2 → 5,2 s, varoitus 11 → 9 s; palaavan kävijän otsikko 4,6 → 3,6 s.
- Varoitusruudun alaosaan "Paras yhteensopivuus Windows-käyttöjärjestelmällä" ja pieni valkoinen neliruutuikoni (`.spWin`).

### v1.63 (HIIDENMAA-otsikko: pelkkä häivytys; palaavalle kävijälle otsikko)
- Otsikko "paljastui monta kertaa": vaiheen oma opacity-siirtymä + logon opacity 2,6 s + skaalaus 1,06→1 + alhaalta nouseva pyyhkäisyvarjo
  (`spShade`). Nyt vain logon häivytys sisään 1,6 s ja ulos 1,3 s (animaatiot `spLogoIn`/`spLogoOut`, kesto `--td`), muut pois.
- **Palaava kävijä** (merkintä löytyy, ei maailman käynnistys): HIIDENMAA-otsikko 4,6 s → latausnäyttö → valikko (`needTitle`; ?title=1 pakottaa
  testissä). Ohitettavissa millä tahansa näppäimellä/napsautuksella. Maailman luonnin intro ennallaan (käyttäjä: täydellinen).

### v1.62 (intro vain kerran, uusi pilviverho)
- **Intro tuli maailman käynnistyksessä:** syy oli testilinkin `?splash=1`, joka säilyy karttavaihdon/uuden maailman sivun uudelleenlatauksessa.
  Nyt jaksoa ei koskaan näytetä, kun `sessionStorage.hiidenmaa_pending` on asetettu (maailman käynnistys), eikä silloin myöskään testiä.
- **Vain ensimmäinen käynti:** Shift+F5-tunnistus poistettu (käyttäjän toive). Merkintä `localStorage.hiidenmaa_intro='1'` tallennetaan heti
  jakson alkaessa; jos se löytyy → latausnäyttö → valikko. Uusi maailma: latausnäyttö → pilvet aukeavat → yläilman kamera.
- **Pilviverho (alle Medium, `introVeil`/`veilCloud`):** ennen kaksi litteää CSS-puoliskoa. Nyt 3 kerrosta × 2 puolta canvasilla maalattuja
  kumpupilviä (läpinäkymättömät kummut ylhäältä alas, valo ylhäältä, sinertävä varjo, rosoinen aaltoileva sisäreuna, utu, blur 3,5 px),
  sävy `lightK`:n mukaan. Aukeaminen: kerrokset liukuvat ulos eri nopeuksilla (1,9/2,3/2,7 s) ja kasvavat 1,08–1,4×, keskeltä valohehku,
  tausta häipyy; vain transform/opacity. Maalaus kerran latausnäytön aikana.

### v1.61 (intro vain ensikäynnillä, ohitus millä tahansa näppäimellä, valikon myrskysade)
- **(Korvattu v1.62:ssa: vain ensikäynti.)** Aloitusjakso + FPS-testi vain ensikäynnillä tai Shift+F5/Ctrl+F5:n jälkeen. Tunnistus: navigaatio `reload` ja `css/style.css` siirtyi
  kokonaan verkosta (`transferSize > encodedBodySize`); tavallisessa F5:ssä tyylitiedosto tulee välimuistista (0) tai 304:nä. Testattu:
  F5 → 0 tavua, välimuistin ohittava lataus → koko tiedosto. Palaava pelaaja → suoraan latausnäyttöön, ei testiä eikä grafiikan säätöä.
  (Huom: Playwrightin `page.route` poistaa välimuistin → mittaa ilman reitityksiä.)
- **Ohitus:** mikä tahansa näppäin tai napsautus → suoraan latausnäyttöön (ei pelkät Shift/Ctrl/Alt/Meta eikä F-näppäimet tai toistot,
  jottei Shift+F5 ohita heti).
- **Tulosteksti:** "Grafiikka-asetukset säädettiin automaattisesti suorituskyvyn mukaan." + "Grafiikkavalinnan suositus: X" + ohje
  Asetukset › Grafiikka.
- **Valikon myrskytaustat:** partikkelikerroksen (`MFX` storm) sadepisarat menivät vasemmalle (vx −220) vastoin taustan sadetta, puita ja
  lehtiä → nyt `vx = vy·0,45` oikealle (tuulen suuntaan), osa syntyy vasemmasta reunasta.

### v1.60 (käynnistys uusiksi: sulavat animaatiot, testi ennen latausta, ohitus)
- **Uusi järjestys (`js/boot.js`):** aloitusjakso (studio 6,5 s → HIIDENMAA 7,2 s → varoitus 11 s) → suorituskykytesti (0,8 s lämmittely + 5 s
  mittaus, tulos näkyy 9 s) → riimusiirtymä → latausnäyttö → valikko. Pelin skriptit ladataan vasta latausnäytössä (`window.__GJS`, järjestys
  säilyy; esiladataan taustalla jakson aikana). Ennen jakso pyöri latauksen päällä ja pätki (KORJAUKSET 32).
- **Suorituskykytesti omassa näkymässä:** pieni metsä (230 puuta, 60 kiveä, 24 000 ruohonkortta, 2048-varjot, 4 pistevaloa, sumu), kuorma
  pelin Medium-tason luokkaa (headless-vertailu: sama 2 FPS kuin vanha pelinäkymätesti). Paneeli: selitys, palkki, sekunnit ja eläva FPS;
  tulos "Tulos: N FPS (taso)", valittu esiasetus ja ohje Asetukset › Grafiikka. Tallennus `hiidenmaa_perf {fps,preset,idx,pend:1}`;
  main.js `perfApply()` ottaa esiasetuksen käyttöön ladattuaan ja nollaa `pend`. Vanhat `perfStart/perfStep/perfEnd` poistettu.
- **Ohitus:** välilyönti, Enter tai napsautus ohittaa KOKO jakson ja testin → suoraan latausnäyttöön. Kesken jäänyt testi: tulos tallentuu,
  jos mitattu ≥ 1,5 s; muuten testi tulee seuraavalla kerralla (ilman aloitusjaksoa). Muut näppäimet eivät ohita.
- **Latausnäyttö:** latauksen aikana vain riimujen oranssi täyttyminen + palkki (kipinät, sumu, sivupartikkelit ja kiven keinunta levossa).
  Valmis → vaalea leimahdus (`.lsGlow`, opacity/transform), riimut vaaleiksi, partikkelit esiin; 1,7 s myöhemmin häivytys valikkoon.
- Käynnistysvahti (20 s) alkaa vasta latauksen alkaessa (`__bootWatch`), versiotarkistus (`__verCheck`) myös boot.js:lle (`__BJV`).

### v1.59 (aloitusjakso ja näkyvä suorituskykytesti)
- **Studiotunnus:** "EricStudios & KSPK-tech" yhtä isoina allekkain (välissä pieni &). Tekijänoikeusrivin versio asetetaan vasta
  kun `window.HV` on määritelty (DOMContentLoaded), ennen rivillä luki pelkkä "Versio".
- **Varoitusruutu:** lisätty laatikko "Vältä turhaa Esc-näppäimen painamista – selaimessa Esc vapauttaa hiiren ja keskeyttää pelin…
  Valikko ja paneelien sulkeminen: P". Ruutu näkyy 6,5 s (ennen lyhyempi).
- **Suorituskykytesti näkyväksi:** kesto 3 s → 5 s (`PERF_T`). Latausnäytön alle paneeli `#lsPerf`: otsikko, selitys, edistymispalkki ja
  sekuntilaskuri. Lopuksi selvä tulos "Tulos: N FPS (Sujuva/Hyvä/Kohtalainen/Raskas)", valittu esiasetus ja ohje "Voit muuttaa
  grafiikkaa milloin tahansa itse: Asetukset › Grafiikka". Tulos näkyy 5 s ennen valikkoa. Testi alkaa vasta aloitusjakson jälkeen.

### v1.58 (korjaus: välimuistin vanhat tiedostot)
- Käyttäjän näkymä: valikko ilman tyylejä ja virhe main.js:39 Ctrl+Shift+R:n jälkeen haaralinkissä. Syy: raw.githack antoi vanhan
  main.js:n ja style.css:n uuden index.html:n kanssa (KORJAUKSET 31). Lisätty versiotarkistus (`__JSV`, `__JSV2`, `--css-v` vs. `HV`), joka
  kertoo selvästi, että tiedostot ovat vanhoja ja ohjaa commit-linkkiin. Pelikoodissa ei vikaa (commit-linkki toimii).

### v1.57 (lista 6, erä E: jousen naru, ote, osumamerkki, ristikko, Q-pudotus + koko pelin tarkistus)
- **Jousen naru (käyttäjä huomasi):** `updateBowMesh` pätkien kulma oli väärää etumerkkiä (`-atan2`) → kumpikin pätkä peilautui
  keskipisteensä ympäri: narun päät eivät olleet jousen kärjissä vaan ampujan takana ja kärki kahvalla, eli naru "veti eteenpäin".
  Nyt `rotation.x = atan2(dz,dy)`: päät kärjissä, kärki vedetään poskelle. (Aiemmat mittaukset katsoivat vain pätkien keskipisteitä.)
- **Ote:** kädessä jousi pidetään kaaren kahvasta (`position = (0,0,−.12)` kierrettynä), ennen käsi oli 12 cm rungon takana ilmassa.
- **Kyynärpää vedossa:** napavektori `_poleBow` (−1, −.95, .3) → (−1.85, −.95, .15): olkapäästä hieman enemmän sivulle (käyttäjän
  toive kahdessa vaiheessa; taaksevienti kokeiltu ja hylätty).
- **Kirveen/hakun isku:** kädet koko iskun ajan 5 cm ylempänä ja 6 cm edempänä. "Pyörähdys" poistettu: jatkuvassa hakkuussa paino ei
  enää putoa uuden iskun alussa (ennen 82–171° hyppy yhdessä ruudussa), nosto alkaa edellisen iskun loppuasennosta ja kirveen kierto
  siirtyy kiertona (slerp) nostovaiheen ajan (huippu 46°/ruutu); lopetuksessa asento häivytetään (−5/s) eikä hypätä. Läpäisytesti ok.
- **Osumamerkki (`hitMarker`, state.js):** pelaajan nuolen osuessa viholliseen valkoinen X osumakohdassa, näkyy kaikkien esineiden läpi
  (depthTest pois), 0,28 s, ei animaatiota, koko etäisyyden mukaan.
- **Tiputusristikko:** viivat 40, 80 ja 120 m, ohuemmat (1 px), teksti viivan vieressä keskitettynä.
- **Q pelissä:** pudottaa valitusta pikapaikasta 1, Shift+Q koko pinon (`dropHot`); rakennustilassa Q nostaa haamua kuten ennen.

**Koko pelin tarkistus (v1.57, `full157.mjs`):** kaikki 6 karttaa: päivä 20 s, yö 30 s, aamu 20 s, kaikki 22 vihollistyyppiä yhtä
aikaa, 3 ulottuvuutta + pomojen kaato (avain reppuun `giveOrDrop`), Hautakumpu sisään/ulos, tallennus/lataus (v 10), kaikki 8 esiasetusta
piirtäen, NaN-tarkistus joka kuvalla → 0 virhettä, 0 NaN. Huomiot: (1) yöllä aloituspaikalla paikallaan seisova pelaaja kuolee 30 s:ssa
(kartta 3) – vaikeus, ei bugi; (2) isojen taisteluiden jälkeen scene-lapsia +100 (kartat 0 ja 4: saalis, läikät, ruumiit) – poistuvat ajan
kanssa; (3) Ultra-asetuksella jopa ~830 piirtokutsua.

### v1.56 (lista 6, erä D: veri, jousi selässä, jousen kuvake)
- **Ultra-veri (`bloodUltra`):** veren fysiikalla ja Ultra-esiasetuksella (tai Custom + piirtoetäisyys ≥ 520) pisaroita ja
  hiukkasia 2×, lentonopeus ×1,45, sivuhajonta 2×, pystyvauhti ×1,3, pisararaja 240.
- **Läikät rinteen mukaan (`slopeN`):** maanpinnalla olevat läikät käännetään maastonormaalin suuntaisiksi (ei rakennuksilla/luolassa).
- **Valuminen (`poolFlow`/`updateFlow`, Medium+ `fxHiQ`):** kuoleman lammikko (mobit ja pelaaja), jos rinne > 45° (gradientti > 1):
  10 s ajan noro etenee alarinteeseen (0,35 → 0,06 m/s), 0,12 s välein pitkulainen pieni läikkä (elää 40 s). Läikkäraja 60 → 140.
- **Jousi selässä:** litteänä selkää vasten (kaari sivulle, `m.rotation.y = π/2`), ja jos repussa on nuolia (`hasArrows`), 3 nuolta
  jousen keskellä sen suuntaisesti, kärjet alaviistoon; päivittyy repun muuttuessa (`updateBack`-avaimessa nuolilippu).
- **Jousen jänne:** 3D-mallissa jänne ja kaari tarkistettu (veto posken kohdalle, kaari tähtäyssuuntaan) – oikein. Väärin päin oli
  **repun kuvake**: kaari pullistui taaksepäin ja jänne kulki kaaren sisällä. Korjattu: kaari tähtäyssuuntaan, jänne kärkien välissä,
  nuoli sulkineen jänteeltä kaaren läpi.

### v1.55 (lista 6, erä C: ensikäynnin aloitusjakso)
- `#splash` (index.html, oma skripti latausnäytön skriptin jälkeen), vain ensikäynnillä (`hiidenmaa_intro` puuttuu, ei karttavaihdon
  uudelleenlataus, ei automaatioselain; `?splash=1` pakottaa). Kesto ~18 s, napsautus/näppäin siirtää seuraavaan vaiheeseen:
  0,8 s musta → **EricStudios** (Cinzel, kirjainväli laajenee) + pieni **KSPK-tech** + alareunassa © 2026 EricStudios · KSPK-tech,
  oikeudet pidätetään, kuvitteellisuuslauseke ja versio (5,2 s) → **HIIDENMAA** halkeillut kivikaiverrus (SVG: kivi + rae, 16
  satunnaista halkeamaa, viistetty valo, rosoiset reunat) pitkä fade in 2,6 s + hidas zoom, 4,2 s kohdalla varjo nousee alhaalta ja
  nielaisee sen (6,4 s) → varoitus "Toimii parhaiten tietokoneella" + näppäimistö- ja hiirikuvake (4,2 s) → siirtymä (1,3 s):
  hehkuva riimu ᚺ kasvaa ja valorengas laajenee koko ruutuun → latausnäyttö tulee esiin zoomaten (`#loadScr.enter`).
- `__ldDone` kääritään: jakson aikana valmistuminen jää odottamaan (`__ldPend`) ja tehdään 1,4 s jakson jälkeen, jotta latausnäyttö
  ja sen leimahdus nähdään aina. `#pcHint` ("Toimii parhaiten…") ei enää näy valikossa. Testi: peli valmis 1,9 s, jakso ohitettuna
  6,8 s, latausnäyttö pois 10,6 s, valikko auki, ei virheitä.

### v1.54 (lista 6, erä B: herkkyydet ja osoittimen viive)
- Ohjaus: **Kääntymisen herkkyys** `SET.sens` (0,2–3×, oletus 1 = 0,0028 rad/px) ja **Osoittimen herkkyys** `SET.curSens` (0,3–3×)
  pelin paneelien virtuaaliosoittimelle. Päävalikko käyttää käyttöjärjestelmän osoitinta (selain ei salli nopeuden muuttamista) –
  tästä huomautus asetussivulla.
- Viive: `vcMove` siirtää osoitinta heti (`translate3d`, `will-change`), mutta `elementFromPoint` (pakottaa asettelun), hover-luokat ja
  keinotekoinen mousemove tehdään kerran ruudunpäivitystä kohti kertyneellä liikkeellä (`vcFlush`, rAF); painallus/vapautus purkaa
  jonon ensin. Testi: 8 liikettä → 1 välitetty mousemove.

### v1.53 (lista 6, erä A: liikkeen keinunta, jousen tarkistus, piikivikirves)
- Jousen veto kuvattu edestä, takaa, molemmilta sivuilta ja ylhäältä seisten ja kyykyssä: jousi ojennetussa kädessä, nuoli jänteellä,
  vetokäsi kasvojen vieressä – ei korjattavaa.
- Keinunta (player.js): kävelyssä ei sivukallistusta (ennen ±1°), juoksussa ±2,6° (ennen ±4,4°) ja askeltahtinen eteenpäin
  nyökkäys |sin|·2° (osa kallistuksesta eteenpäin).
- **Piikivikirves** `piikivikirves`: työpenkki, 3 puuta + 3 piikiveä + 1 nahka, taso 2. chop 1,5 (puuhun 11 / isku, kivikirves 9,
  kuparikirves 13; ei kovia puita), vahinko 10, nopeus .49. Malli: tumma lohkottu piikiviterä, nahkasidokset ristiin.

### v1.52 (lista 5, erä D: uuden maailman latausnäyttö ja aukeavat pilvet)
- `startNewGame` → `worldLoad(build)`: riimukivi-latausnäyttö uudelleen (`__ldShow`, index.html; latausnäytön funktiot hakevat elementit
  joka kutsulla ja pohja `__ldHTML` talteen), maailma rakennetaan, intro alkaa pidossa (`startIntro(true)`, `intro.hold`: korkea kamera
  piirtyy valmiiksi 24 kuvan ajan, otsikko piilossa, ohitus ei toimi). `__ldDone` → leimahdus → häivytyksen alkaessa `__ldAfter` =
  `introRelease`: pito pois, otsikko näkyviin ja pilvet aukeavat. Karttavaihdossa (sivu latautuu) sama pito ja `__ldAfter`.
- Pilvet: Medium ja yli (`introHiQ`: esiasetus ≥ Medium, Custom = varjot Hyvät + valot 6) → 22 sprite-pilveä kameran edessä
  (`introCloudsMake`/`introCloudsTick`), vasen puoli liukuu vasemmalle ja oikea oikealle 2,1 s ja häipyy, sitten poistetaan.
  Alle Medium: CSS-pilviverho `#cloudVeil` (kaksi puoliskoa liukuvat sivuille 2 s). Sitten tavallinen intro (4 s ylhäällä + 2 s syöksy).

### v1.51 (lista 5, erä C: kymmenen uutta valikkotaustaa, myrskyn sade, eeppinen portaali)
- **Uudet kuvat (`MBG_SCENES.push`, menubg.js):** Myrskytuuli (puut taipuvat puuskissa, yksi kaatuu 9 s välein pölypilveen, salamat,
  lentävät oksat), Karhun raivo (karhu nousee takajaloilleen karjuen, iskee koivuun → puu tärisee, linnut pakenevat, lehtiä putoaa),
  Routaluolan suu (jääpuikot, sininen huuru hengittää ulos, sisällä himmeä sykkivä valo), Kalmankammion käytävä (perspektiivikäytävä,
  kynttilät lepattavat, kaukana hahmo kulkee ohi hehkuvin silmin), Aarnihaudan juurakko (jättipuun juuret kaartuvat kuopan yli, vihreä
  hohde ja itiöt), Susilauma kuutamossa (kolme sutta kalliolla ulvoo vuorotellen, usva), Hirvi aamujärvellä (hirvi juo, väreet,
  heijastus, sumuvyöt), Kalmanvartijan varjo (jättisiluetti näkyy salamoiden välähdyksissä, hehkuvat silmät aina), Hautakummun usva
  (kalmot nousevat kummuista ja vajoavat), Ahjo yöllä (seppä takoo, kipinäryöppy ja välähdys iskussa, savu). Ulottuvuuksien kuvat
  eivät paljasta pomoja. Apurit: `mbgBear`, `mbgWolf`, `mbgElk`, `mbgFigure`, `mbgFlash`, `mbgBolt`, `mbgRain`.
- **Myrsky:** sade viistää nyt oikealle alas, samaan suuntaan kuin puut kallistuvat.
- **Portaali (`mbgPortalBg`/`mbgPortalFx`):** riimuin kaiverrettu kivikaari lohkoista (riimut syttyvät aaltona), lakikivi, raunioituneet
  pylväät, portaat, kerroksellinen pyörre aukossa (leikattu kaaren ja portaiden väliin), hehkuvat maan halkeamat, leijuvat kivet,
  energiakipinät. Kaksi versiota: "Portaalin hehku" ja "Portaalin vartija" (viittapäinen hahmo sauvoineen portaiden juurella).
- **Partikkelit:** `MFX_KIND` 21 kpl; uudet lajit `frost` (Routaluola) ja `spores` (Aarnihauta).

### v1.50 (lista 5, erä B: yöolennot palavat auringossa)
- `sunBurnAI` / `sunExposed` (ai.js), tarkistus 0,5 s välein: `SUN_BURN` = kalmo, ylimys, hiidenkarhu, hiidenhirvi, kalmasusi, suonakki
  (+ `stalk`-tyypit), ei pomoja eikä vartijoita (`m.guard`). Altistus: `lightK` ≥ .55, `wDark` ≤ .35, `wRain` ≤ .25, biomi ei
  korpi/koivikko/aarnimetsä (`SUN_SHADE`) eikä katosta yläpuolella (`roofTopAt`).
- Kulku: syttyy (`igniteMob`, `burnT` pidetään yllä, `updateBurn` ei vähennä hp:tä), 0–3 s paniikkiryntäily 1,3× juoksu satunnaisiin
  suuntiin, 3–5,2 s hidastuu ja horjuu, sitten `killMob` `sunKill`-lipulla → tuhkakuolema, ei saalista, XP:tä eikä tappotilastoa.
  1 m päässä ryntäilevä sytyttää pelaajan (`P.burnT` 4 s). Testattu: niityllä kuoli 5,5 s, metsässä ja yöllä ei, susi ei pala.

### v1.49 (lista 5, erä A: Tallennettu-teksti, jousen tähtäin ja kyykkyammunta)
- **Tallennettu (5):** syy: v1.46:ssa painikkeeseen lisätty riimulaatta on `firstChild`, joten "Tallennettu ✓" kirjoitettiin laatan sisään
  (piiloon). Nyt teksti on omassa `.bLbl`-elementissä ja painike välähtää vihreänä (`.saved`) 2,2 s; alle "Tallennettu selaimeen."
- **Jousi (3):** `bowSpread` + `BOW_STAND_MIN` 1,1°: seisten täysi veto = pieni ympyrä (~26 px) ja pientä hajontaa. Kyykyssä (`bowCrouch`)
  täysi veto paikallaan = hajonta 0, tähtäin 5 px; veto ja nuolen nopeus ×1,1 (`BOW_CROUCH_K`; 1,6 → 1,455 s, 50 → 55 m/s).
  `bowShot(k,am)` laskee nopeuden ja painovoiman (sama ammuttaessa ja ristikossa).
- **Tiputusristikko:** `#dropRet` (`updDropRet`, ui.js) vain kyykyssä täysin vedettynä: vaakaviivat 20–70 m etäisyyksille
  (pudotus ½·g·(d/v)² → kulma → pikselit näkökentän mukaan), numerot 20/40/60 m.

### v1.48 (logoteemat, käyttäjän tarkennus)
- **Käyttäjä tarkensi:** jokainen logotyyli on oma logonsa, ja valikkoon tultaessa arvotaan yksi (ei yhdistelmää aina).
- `LOGO_T` (menubg.js), 7 teemaa: `crack` halkeillut kivi (paljon haarautuvia halkeamia, lohkeamat), `hiisi` hehkuva hiidenkivi (vihreä
  läpikuultava kivi, hehkuvat suonet ja kristallit kaikissa kirjaimissa, vihreä aura), `moss` sammalkivi (tiheä sammal myös alas valuvana,
  jäkäläpisteet), `iron` taottu rauta (metalliliuku, vasaranjäljet, niitit, hehkuva ahjon kuumuus alareunassa), `ore` malmikallio
  (ruskea kallio, paljon kulta-, kupari-, hopea- ja vihermalmia, kultasuonet, kimallukset), `rune` riimukivi (punaiseksi maalatut
  kaiverretut riimut jotka hehkuvat, punainen riimurivi), `all` v1.47:n yhdistelmä.
- `logoRandom()` sivun latauksessa ja `pauseGame`:ssa; ei samaa kahdesti peräkkäin. Fontin latauduttua sama teema rakennetaan uudelleen.
- Korjattu samalla: lisäys meni ensin `menuBack`iin (sama merkkijono) ja rivikommentti nieli koodin – KORJAUKSET 29 pätee yhä.

### v1.47 (esiasetussäätimen teemat ja uusi logo, käyttäjän pyyntö)
- **Esiasetussäädin (`pvTheme`, `PV_FX`, `pvFxStart`):** `#presetBox` saa luokan pv0…pv7 (pvc = Custom). Low kivi (karhea harmaa täyttö,
  pyöreä kivinuppi, putoavaa pölyä), Low+ vaskipatina (turkoosi, nousevia itiöitä), Medium- metsä (vihreä, tulikärpäset), Medium
  ennallaan, Medium+ kulta (liukuva kimallus, kultapöly), High routa (jäänsininen, vinoneliönuppi, jääkiteitä), High+ punainen ja palava
  (liikkuva tuligradientti, lepattava nuppi ja nimi, nousevat kipinät), Ultra violetti taika (kimalteleva gradientti, sykkivä nuppi,
  nupin ympäri kiertävät ja nousevat violetit hiukkaset). Partikkelit omalla canvasilla täytön kohdalta, määrä × Hiukkaset-asetus.
  Vedettäessä teema, nimi ja asteikon korostus vaihtuvat heti.
- **Logo (`buildLogo`, menubg.js):** SVG, kirjaimet leikkausmaskina (Cinzel Decorative, `textLength` 968). Sisällä kivi (liukuväri +
  läikät + rae), malmisuonet ja -kokkareet (kulta, kupari, rauta), halkeamat haaroineen, sammal yläreunoilla (rosoistettu), kaiverretut
  riimut (syttyvät oransseiksi hiiren alla), kolmessa kirjaimessa hehkuvat hiidenkivikristallit (sykkivät). Ulkona taottu rautareunus
  vasarajäljin. Kivi viistetään valolla (feSpecularLighting) ja reunat rosoistetaan (feDisplacementMap). Valojuova 8 s välein.
  Kirjainten paikat `getExtentOfChar`; rakennetaan uudelleen fonttien latauduttua; kiinteä siemen. Vanha teksti jää varalle (`.hasLogo`).

### v1.46 (valikon uudistus, käyttäjän pyyntö)
- **Päätökset (käyttäjän vastaukset):** tyyli "yllätä, käytä kaikkia" → kivi + taottu metalli + riimut yhdessä; valikot eivät vieritä vaan
  korvaavat päänäkymän leveällä näkymällä tyhjään tilaan (Takaisin-painike ja P/Esc); partikkelit vaihtuvat taustakuvan mukaan;
  jatka/aloita-painike on erityinen, silmään pistävä.
- **Rakenne:** `#menu[data-view]` = `main` | `worlds` | `settings`. Päänäkymä `.mHome` (otsikko, tarina, painikkeet), leveä näkymä `#mView`
  (`.mvHead` Takaisin + otsikko, `.mvBody` jossa `#worlds` tai `#settings`). `setMenuView`, `menuBack` (P/Esc valikossa ja tauolla:
  ensin takaisin, päänäkymässä P jatkaa peliä). `#settings`-paneelin hidden-tila ohjaa settings-näkymää (MutationObserver), otsikko
  Näppäimet/Asetukset välilehden mukaan. Pelin aikana tarina piilossa (`#menu.inGame`), jotta kaikki mahtuu 768 px korkeuteen.
- **Otsikko:** Cinzel Decorative 900 (Google Fonts, varalla Uncial Antiqua), kivitekstuuri (SVG-kohina) + pronssi-luugradientti
  tekstin täyttönä, kaiverrusvarjo, sykkivä hiilloshehku, valojuova 7 s välein, alla riimurivi ᚺᛁᛁᛞᛖᚾᛗᚨᚨ (kirkastuu hiiren alla).
- **Painikkeet:** tumma puu + syykuvio, rautaniitit kulmissa, vasemmalla kivinen riimulaatta (`data-rune` → `.mIco`), Cinzel-teksti;
  hiiren alla siirtymä, hehkureuna, riimu syttyy ja kääntyy, valojuova (`.mSheen`); painettaessa painuma. Sisääntulo porrastettuna.
- **Sankaripainike `.mHero`:** `#bContinue` (ei pelissä: "Jatka seikkailua" viimeisimpään maailmaan tai "Aloita seikkailu" kun
  maailmoja ei ole → luo uuden) ja `#bResume` (pelissä): pyörivä kultainen conic-reunus (`@property --ha`), sykkivä hehku, pyöreä hehkuva
  riimusinetti katkoviivakehällä, kultainen gradienttiteksti, reunoilta jatkuvasti nousevia kipinöitä, painettaessa iso kipinäryöppy.
- **Maailmat-näkymä:** kortit ruudukkona (pelaa / nimeä / poista), uusi maailma katkoviivakortissa.
- **Partikkelit (`menubg.js`, `MFX`, `#menuFx`):** laji `MFX_KIND[MBG.i]`: hiillos, kultapöly, kevyt lumi, tulikärpäset, virvatulet+tuhka,
  valopöly+lehdet, nousevat riimut, vino sade+lehdet, lumisade, taikakipinät; 3D-taustalla/tauolla hiillos. Hiiri työntää hiukkasia,
  painikkeet kipinöivät. Määrä × Hiukkaset-asetus, enintään 45 kuvaa/s, enintään 420 hiukkasta.

### v1.45 (latausnäytön viimeistely, käyttäjän pyyntö)
- **Loppuleimahdus:** kun lataus (ja mahdollinen suorituskykytesti) valmistuu, `__ldDone` lisää `#loadScr.done`: 0,8 s kaikki riimut
  syttyvät lähes valkoisiksi (#fff → #fff4e0) voimakkaalla hehkulla (`lsFlare`, porrastettu 12 ms/riimu), kivi ja otsikko kirkastuvat,
  palkki valkoinen; sen jälkeen häivytys 1,3 s (ennen 0,4 s viive).
- **Sivupartikkelit:** vasemmalle ja oikealle reunalle (`.lsSide`, 24 % leveys, reunat häivytetty) 34 nousevaa hiilloshiukkasta ja
  leijuvaa tuhkaa kummallekin puolelle (satunnainen koko, ajo, sivuttaisajelehdinta); leimahduksessa hiukkaset vaalenevat.

### v1.44 (lista 4, erä F: optimoinnit asetuksiin)
- **Kaukainen maasto (terrLod):** sama kärkipuskuri, uusi indeksipuskuri: kameran 100 m säteellä täysi 2 m ruudukko, kauempana
  8 m lohkot viuhkana; tarkan naapurin puolelle kaikki reunakärjet → ei rakoja. Uudelleen kun kamera liikkuu 24 m (`terrLodTick`,
  `updateChunkVis`). Maaston kolmiot ~245 000 → ~35 000 (kokonaisuus 797k → 586k kolmiota). Lapion muokkaukset toimivat (kärjet samat).
- **Staattisten yhdistäminen (mergeSt):** `mergeStatics` 64 m ruuduittain + materiaali + varjoliput; alkuperäiset piiloon (`userData.mg`,
  `MG_HID`), ei luolastoa/instansseja/arkun kansia/liekkejä/läpinäkyviä; uudet kohteet → yhdistetään uudelleen (`mergeTick`).
  Alussa 553 meshiä → 112. Ulkoasu sama (sama materiaaliolio).
- **Auringon varjot harvemmin (shFar):** `sun.shadow.autoUpdate=false`; paikallaan joka 4. kuva, liikkeessä/hyökätessä/kameraa
  kääntäessä joka kuva; kaukaisen tulen varjokartta 2× harvemmin.
- **Esiasetukset:** Low, Low+, Medium-: kaikki päällä; Medium–Ultra: vain yhdistäminen. Vanhaan tallenteeseen puuttuvat avaimet otetaan
  sen esiasetuksesta (nimi ei muutu Customiksi). Asetussivulla uusi väliotsikko "Suorituskyky".

### v1.43 (lista 4, erä E: latausnäyttö, suorituskykytesti, maailman intro, tauko/käynnissä + aluebannerit)
- **Latausnäyttö (10):** `#loadScr` heti `<body>`:n alussa: riimukivi (SVG, 24 riimua kahdessa nauhassa) jonka riimut syttyvät sitä
  mukaa kuin 29 skriptiä latautuu (dokumentin `load`-tapahtuma kaapataan, `__ldSet`), sumukerrokset, nousevat kipinät (CSS, toimivat
  vaikka pääsäie on kiireinen), satunnainen säe (5 omaa säettä), edistymispalkki. `__ldDone()` häivyttää 1,3 s:ssa ja poistaa.
- **Suorituskykytesti (31):** ensimmäisellä käynnillä (ei `hiidenmaa_perf`- eikä `hiidenmaa_set`-tallennetta) latausnäytön aikana 3 s:
  3D-valikkokamera oletusasetuksilla, 0,6 s lämmittely, sitten FPS. ≥ 50 → Medium (oletus), 35–50 → Medium-, 22–35 → Low+, < 22 → Low.
  Tulos `hiidenmaa_perf` ja näkyy latausnäytöllä ("Grafiikka: X (N FPS)"). Automaatioselaimessa (`navigator.webdriver`) ohitetaan,
  `?perf=1` pakottaa. Testattu: swiftshader 2 FPS → Low.
- **Intro (11):** `startIntro()` uudessa maailmassa (myös karttavaihdon jälkeen): `state='intro'`, 4 s 175 m korkeudella 80 m säteellä
  hitaasti kiertäen, otsikko "Hiidenmaa" + "Kartta · nimi" (`#introT`), sumu kauas (260–700 m) ja ruudut näkyviin; 2 s syöksy
  easeInOut tavalliseen kameraan (sijainti lerp + kierto slerp). Mikä tahansa näppäin/napsautus/kosketus ohittaa (`endIntro`).
- **Tauko/Käynnissä (32):** taukovalikon painike `#bRun` "Tila: Tauko / Käynnissä" (muistetaan, `hiidenmaa_prun`). Käynnissä-tilassa
  `update(dt)` ajetaan valikon takana (syötteet eivät liikuta pelaajaa); pelaaja ei ota vahinkoa eikä kuole tauolla/introssa.
- **Aluebannerit (käyttäjän lisäpyyntö):** alue löytyy vasta, kun 5/6 pistettä 6 m säteellä on samaa aluetta (`zoneDeep`). Bannerit
  jonossa (`zoneQ`): häivytys sisään 2,2 s, näkyy 3 s, ulos 3 s, 1 s tauko → seuraava; ei koskaan päällekkäin.

### v1.42 (lista 4, erä D: ulottuvuuksien saalis, Kalmaherra, jousikalmot, ensikäynnin otsikko)
- **Saalis (12–13):** `realmLoot(id,base)`: Kalmankammion arkuissa ja kirstuissa määrät 2×; Kalmankammiossa ja Aarnihaudassa 30 %
  mahdollisuus harvinaiseen (`RARE_LOOT`): 3–5 metson sulkaa, karhuntalja, 1–2 hiidenkiveä tai ★2 rautamiekka/-kirves, kuparimiekka,
  keihäs, kupari-/rautakilpi tai jousi. Testattu 1000 avausta: 2× aina, harvinainen 28–31 %, Routaluolassa 0.
- **Kalmaherra (14):** ryntäys 5 s välein (ennen 10 s, `chargeGap`), ei huitaise ilmaa (`noAir`: lyönti vain alle ulottuman + 0,6 m).
  Kun hp ≤ 50 %: 20 s välein (ensimmäinen 4 s jälkeen) 1–3 latausiskua (0,7 s nosto, `act 'fireline'`), jokainen jättää 8 m tulilinjan
  pelaajaa kohti (`fireLine`, pysähtyy seinään, oma valo): 20 vahinkoa kerran + palaminen 4 s (uusiutuu linjassa seistessä), kestää 5 s.
- **Loppuvaihe (15):** alle 30 %: materiaalit kopioidaan ja hehkuvat sykkien punaisena (`bossFinalGlow`), vain ryntäyksiä (1,5 s tauko),
  20 s välein 5 kalmoa ympärille (`summonMinions(m,5,12)`). Ei tulilinjoja loppuvaiheessa.
- **Jousikalmot (16):** `makeArcher` (realmize, Kalmankammio, 10 %): kirves piiloon, jousi käteen. `archerAI` (ai.js): 0,6 s tähtäys
  (käsi ylhäällä), nuoli 3–20 m kaarella ja ennakolla, vahinko = lähi-isku, 1 nuoli / 2,5 s; pitää 6–14 m (peruuttaa kasvot pelaajaan),
  lähestyy jos ei näe; alle 2,4 m lyö. Kuollessa 50 %: 2–5 nuolta.
- **Ensikäynti (17):** `realmIntro(id)`: ensimmäisellä kerralla (`fo('ri')`) koko ruudun otsikko ulottuvuuden hehkuvärillä (`#realmBan`:
  riimurivit, "Astut ulottuvuuteen", nimi sumeasta väristen esiin + välke, tavoite "Kukista X ja ota Y.", karjaisu ja tärähdys, 6,5 s).
  Myöhemmin vain sivuviesti; voitetussa ulottuvuudessa "X on kukistettu. Tutki rauhassa."
  Huom. testaus: headless-selaimessa CSS-animaatiot eivät etene raskaan 3D:n aikana – ulkoasu tarkistettu animaatiot pois kytkettynä.

### v1.41 (lista 4, erä C: lumi ja sade, seinäsoihtu, soihdun sytytys, arkkujen ulkonäkö)
- **Lumi (2):** hiutaleet ovat maailmankoordinaateissa (`updateSnow`): 50 × 50 m alue kiertää pelaajan ympäri silmukkana (x/z ±25 m),
  tuuli kuljettaa, maahan pudonnut syntyy ylös. Ei enää "seuraa kameraa". Sade ja lumi saavat pistekohtaiset värit (`precipTint`):
  yöllä tummat (sade hyvin tumma, kerroin `max(.12, lightK·(1−.35·wDark))`), Medium+ (valot ≥ 4 ja hiukkaset ≥ 50 %) 8 m sisällä
  olevat valot (myös oma soihtu) värjäävät lämpimäksi.
- **Seinäsoihtu (20):** `seinasoihtu` (Valo): 2 puu, 1 pihka, 1 rauta; kiinnitetään vain rakennuksen pystypintaan (`wallMount`,
  kierto pinnan normaalista, haamu punainen muualla). Palaa 15 min, pihka +15 min (enint. 30 min). Sytyttää käsisoihdun, valaisee.
  Ulottuvuuksien seinäsoihtujen takana luolissa kivilohkare (Aarnihaudan soihdut kiveen).
- **Sytytys (21–22):** sammunut käsisoihtu syttyy 2,5 m sisällä palavasta nuotiosta, soihtutelineestä, seinäsoihdusta tai Hautakummun /
  ulottuvuuden soihdusta (`FLAMES`-rekisteri, landmarks.js). Heti viesti "Pysy paikallasi hetki – soihtu syttyy…", sitten 1–1,5 s
  paikallaan (liike kuluttaa aikaa takaisin). Testattu: syttyi 1,13 s:ssa, 8 m päässä ei.
- **Arkut (24):** `makeChest(kind,w,h,d)` / `openLid(g,k)`: puuarkku lankuista, rautavanteet ja niitit, lukkolevy + lukonreikä;
  linnakkeen kiviarkku kivinen riimuin. Avattu arkku on ontto (kansi aukeaa saranasta, tumma sisus). Käytössä raunioissa, löytöpaikoilla,
  linnakkeissa, kätköissä, ulottuvuuksissa (ei hautakirstuissa) ja rakennettavassa arkussa. Rauniot palauttavat avatun kannen latauksessa
  (`syncChests`). Korjattu samalla: lumen vanha silmukka jäi environment.js:ään (syntaksivirhe) ja `flags` luettiin ennen state.js:ää.

### v1.40 (lista 4, erä B: P-näppäin, Esc pois, opasteet, reppunapsautukset, omat säätimet, arkku katseella)
- **P (7):** uusi toiminto `menu` (KeyP, vaihdettavissa): avaa ja sulkee päävalikon, sulkee minkä tahansa paneelin. Esc ei tee pelissä
  mitään (selain vapauttaa silti hiiren → taukovalikko näkyy). Kiinteiden näppäinten listaan selitys.
- **Opasteet (28):** paneelin oikeaan yläkulmaan "Sulje: P / Tab" jne. (`refreshKeyHints`, `.pHint`), pelinäkymän vasempaan alakulmaan
  "Päävalikko: P" (`#gameHint`); asetus Ohjaus › Näppäinopasteet (`SET.keyHints`).
- **Reppu (26, 27, 29):** puolitus: oikea valitsee puolet ja vasen tai oikea toiseen ruutuun siirtää; vasen valinta + oikea toiseen = puolet
  (testattu). Napsautus paneelin reunojen ulkopuolelle: ilman valintaa sulkee paneelin, valittuna pudottaa esineen (puolikkaan jos valittu).
- **Omat säätimet (4):** liukusäätimet `sldHTML`/`bindSld` (esiasetus, zoom, DEV aika/terveys/kylläisyys) ja kytkimet `tglHTML`
  (asetukset, DEV-jumalvoimat) korvaavat selaimen omat; napit ja valikot eivät jää fokukseen; tekstikenttään palatessa vanha teksti
  valitaan (kirjoitus korvaa). Hakukentät tyhjenevät paneelia avattaessa, DEV-määrä tyhjä (= 1). Paneelissa kirjoittaminen menee suoraan
  hakuun (paitsi toimintonäppäimet E, Tab, I, P, B, M, J, L, K, T, Q, Ä); Enter lopettaa kirjoittamisen, Tab sulkee repun.
  Huom: kun hakukenttä on aktiivinen, P kirjoittaa tekstiä – Enter ensin, sitten P.
- **Arkku katseella (23):** arkut, tynnyrit, kirstut, säkit, rakennetut säiliöt ja hautakasa vain kun tähtäin on päällä tai 15° sisällä.

### v1.39 (lista 4, erä A: kyykky, ylämäki, selkäterät, esineet maassa, pomot/vartijat, kilpi, hp-vaihtelu, veren fysiikka, portaat)
- **Kyykky (1):** eläimet (pakenevat ja luonteelliset) eivät huomaa kyykyssä lainkaan; noustessa 0,1 s viive (`P.uncrouchT`).
- **Ylämäki (3):** juoksu ja hyppy ylämäkeen (rinne > 0,1) kestävyys ×1,3 (jyrkkä enint. ×1,6), `P.upK`.
- **Selkäterät (5):** miekka, lapio ja kuokka lappeellaan selkää vasten (`backPose` y = selän normaali).
- **Esineet maassa (6):** `dropGround` = korkein maakohta viidestä pisteestä, leijuu 0,25 m (kuvake 0,38 m) ylempänä.
- **Pomot ja vartijat (8–9):** `HURT_K` (actions.js) asetetaan mob-silmukassa: pomot ×1,2, vartijat (portit ja kohteet, `m.guard`) ×1,8;
  koskee myös heitettyjä kiviä ja nuolia. Vartijat eivät pelkää tulta (pomot eivät ole koskaan pelänneet).
- **Kilpi rikki (18):** ei torjuntaa, viesti "Kilpi on rikki (m:ss)", kilpi näkyy selässä kunnes ehjä.
- **Aarnihirviö (19):** paranee 1,7 min jälkeen 1 %/s (muut pomot 1 min, 10 %/s).
- **Hp-vaihtelu (25):** viholliset ja eläimet 100–160 % (`m.hpK`), koko +0–10 %. Pomot ennallaan.
- **Veren fysiikka (extra 1):** asetus `bloodFx` (High+ ja Ultra): pisarat lentävät iskun suuntaan 1–5 m tönäisyn mukaan, jäävät läikiksi maahan,
  lattioille ja seinien/kivien kylkiin (`drips`); viiltävä isku → punainen viilto ja mobista tippuu verta 5 s; kuoleman lammikko kasvaa
  4 s (+25 %). `pointBlocked(...,circ)`: nuolet ja pisarat osuvat nyt myös puihin, kiviin, tukkeihin ja linnakkeen muuriin.
- **Linnakkeen portaat (extra 2):** muurin osuma ympyröinä kaaren mukaan (ennen kierretyn lohkon AABB ulottui portaille), askelmat 0,82 → 1,05 m.

### v1.38 (korjaus: "Script error." vuorilla porttien lähellä)
- Syy: ruohoton alue → ruohon InstancedMesh ilman instanssivärejä, jaettu materiaali käännetty värien kanssa → three.js kaatui piirrossa.
  Korjattu (`rebuildGrass` ei lisää tyhjää, `instM` aina värit), `renderer.render` try-lohkoon, three.js `crossorigin="anonymous"`,
  laajennusten "Script error." ei näy. KORJAUKSET 28. Toistettu ja varmistettu testillä, joka kävelee kaikkien karttojen portille.

### v1.37 (lista 3: veri ja kuolema-animaatiot, palokuolema, savu, DEV-lento, portit, kirves/hakku IK, jousen veto, selkäesineet)
- **Uusi tiedosto `js/effects.js`** (ladataan state.js:n jälkeen).
- **Veri (kohta 24):** jokainen osuma: pisaroita (määrä vahingon ja koon mukaan, isoilla enemmän) ja läntti maahan, joka häipyy 10 s:ssa
  (`bleed`, `splat`, enint. 60). Haavat: tummanpunaiset läikät mobin pintaan (`addWound`, enint. 6). Kivihahmot: kivisiruja, kalmot: luupölyä,
  Jäätär: jääsiruja, Suonäkki: usvaa, hiidet ja Aarnihirviö: vihreää mahlaa. Asetus `SET.blood` 1 / .5 / 0. Myös pelaaja vuotaa.
- **Kuolema (kohta 23b):** `mobDeathAnim`: kaatuu kyljelleen 0,6 s, raajat valahtavat, veriläntti alle, makaa → 7,4 s alkaen häipyy ja vajoaa,
  poistuu 9,4 s (`DEATH_END`). Palokuolema (palaa kuollessa, soihtu-isku `m.fireHit`, tulinuoli, nuotioon astunut): mustuu liekeissä 1,5 s
  → tuhkakasa (hehkuvat hiillokset), joka vajoaa ~8 s, savua. Pelaaja: kaatuu selälleen, raajat veltoiksi, läntti 60 s; palokuolemassa
  hahmo mustuu → tuhkakasa (`startPlayerDeath`, `endPlayerDeath` herätessä). Pelaaja syttyy nuotion päällä (4 s, 4 hp/s, sade/vesi sammuttaa).
- **Tuli ja savu (kohta 36):** palavalla mobilla korkeampi liekkikruunu + hehkupallo, kipinöitä 24/s, isot pehmeät savupilvet (`smokePuff`).
- **DEV-lento (kohta 33):** DEV-valikko › Jumalvoimat › Lento: tuplahyppy (0,35 s) aloittaa/lopettaa, välilyönti ylös, Shift alas, Ctrl 2×.
- **Portit (kohta 41):** hehkuvat riimut pylväissä, lakikivi ja sarvet, kivikulhot liekkeineen, 4 riimupaatta, portaat; teema: Routa
  jääpuikot, Kalma kallot, Aarni sammal ja köynnökset.
- **Kirves ja hakku (kohdat 23, 31):** `chopIK` – käsi ja varren suunta avainasennoista (`CHOP_K`), nosto rinnan edestä olan yli viistoon
  taakse vuorotellen oikea/vasen olka, isku eteen-alas, terä johtaa. Mitattu varsi ≥ 0,22 m pään keskeltä (ennen 0,04), ei vartalon läpäisyä,
  vasen käsi varressa ≥ 0,17 m oikeasta. Hakku käyttää samaa kahden käden iskua. KORJAUKSET 26.
- **Jousi (kohta 15):** jänne vedetään oikealle (−0,2 m), kyynärpää oikealla hieman edessä olan korkeudella (`_poleBow`).
- **Selkäesineet (kohta 37):** `backPose`: kirves/nuija/hakku vasemmalta lantiolta oikean olan taakse, pää ylhäällä, terä/piikit sivulle;
  miekka ja lapio/kuokka kahva oikean olan takana, terä alas; jousi vasemmalta olalta oikealle lantiolle (näkyy nyt työkalun lisäksi);
  keihäs ristiin. Vasara vyöllä kuten ennen. Vyön takana karvapallon tilalla nahkapussi kiinni vyössä.

### v1.36 (lista 3: maailmalista ja 5 tallennuspaikkaa, virtuaalinen osoitin – ei välinapsautusta)
- **Maailmat (kohta 20):** päävalikossa lista (enint. 5): nimi, viimeksi pelattu (pvm + klo), päivä, taso, kartta, minuutit. Pelaa, Nimeä
  (rivin sisällä, Enter/Esc), Poista (vahvistus). Uusi maailma omalla nimellä (oletus "Maailma N"). Pelin aikana toiseen maailmaan siirtyminen
  ja uusi maailma tallentavat nykyisen ensin (vahvistus). Paikka 0 = vanha `hiidenmaa_save_v1` ("Maailma 1"), paikat 1–4 = `…_1`–`…_4`,
  tiedot `hiidenmaa_slots`. Nykyinen paikka `curSlot` säilyy kartanvaihdon uudelleenlatauksen yli (`sessionStorage hiidenmaa_cur`).
  "Jatka matkaa" ja "Uusi peli" -napit korvattu listalla; "Palaa peliin" näyttää maailman nimen.
- **Tallennus (kohta 21):** "Tallenna nyt" tallentaa nykyiseen paikkaan, automaattisesti 2 min välein (v1.35).
- **Hiiren lukitus (kohta 22):** paneelit (reppu, arkku, rakennus, kartta, edistyminen, loki, DEV) eivät enää vapauta lukitusta. Oma osoitin
  `#vcur` liikkuu lukitun hiiren liikkeellä; oikeat hiiritapahtumat pysäytetään ikkunan kaappausvaiheessa ja lähetetään osoittimen alla olevalle
  elementille (mousedown/up/click/dblclick/contextmenu/mousemove/wheel, hover = luokka `.vh`, tekstikentät saavat fokuksen, rulla vierittää
  lähintä vieritettävää). Paneelin sulkeminen näppäimellä → kamera kääntyy heti. Esc vapauttaa lukituksen aina (selain); suljettaessa
  yritetään heti lukita uudelleen, mutta selain voi vaatia napsautuksen. Testattu: valinta + siirto osoittimella, Tab sulkee → kamera kääntyy.

### v1.35 (lista 3: esiasetukset, varjot Grafiikka-sivulle, profiilit, heti voimaan, usvatasot, lumi tuulessa, autotallennus)
- **Esiasetukset (kohta 17):** liukusäädin Grafiikka-sivun ylälaidassa, `PRESETS`/`PRESET_N` (Low, Low+, Medium-, Medium, Medium+, High, High+,
  Ultra), oletus Medium (= SET_DEF:n grafiikka). Esiasetus asettaa 18 avainta (res, piirtoetäisyys, yksityiskohdat, ruoho, heilunta, pilvet,
  valot, säteet, hiukkaset, usva, rakennusdetaljit, 3D-esineet, varjot ×6, autosäätö). Low–Medium autosäätö päällä, High–Ultra pois.
  Käsin säädettynä nimi "Custom" (`presetIdx` = −1). Ultra-tasot: piirtoetäisyys 520 m (uudet myös 120 ja 210), ruoho 3 (54 m, väli 1,45),
  varjoalue 140 m, tulien varjot 1024.
- **Varjot (kohta 16):** Varjot-välilehti poistettu, asetukset Grafiikka-sivun väliotsikon "Varjot" alla (`SET_PAGES.gfx`).
- **Heti voimaan (kohta 18):** tauolla (asetukset avoinna) ruoho, valot ja usva päivittyvät joka kehys (main.js `paused`).
- **Profiilit (kohta 19):** uusi välilehti Profiilit: nimi + "Tallenna nykyiset asetukset" tallentaa KAIKKI asetukset ja näppäimet
  (`hiidenmaa_profiles`), "Ota käyttöön" ja "Poista" (vahvistus), korvaus kysyy vahvistuksen.
- **Usva (kohta 35):** tasot Ultra 2 / Korkea 1 / Normaali .6 (uusi oletus) / Matala .3 / Pois; vanhat asetukset siirretään (`SET._v`=2).
- **Uudet asetukset:** `drop3d` (maassa olevat esineet 3D-kuvakkeina, kohta 25), `blood` (Normaali/Vähän/Pois, erä 6).
- **Lumi (kohta 27):** hiutaleet kulkevat tuulen suuntaan, vaakanopeus `WIND.spd*.32` (13 m/s → ~62° kulma).
- **Automaattitallennus (kohta 21):** 90 s → 120 s.

### v1.34 (lista 3: Kalmankruunun sirpaleet, uusi etenemisjärjestys, arvottu saalis, arvoesineet eivät katoa, hehku, kyltit, 3D-kuvakkeet)
- **Kalmankruunun sirpale (kohta 8):** `kruunusirpale`. Aarnihirviö antaa 1 (`REALMS.portal3.key`), 2 on Aarnihaudan satunnaisissa arkuissa
  (`flags.sirpC`, arvotaan kun ulottuvuus rakennetaan; lisätään `openFound`issa). Kalmankehän alttari vaatii 3 sirpaletta (ei hiidenkiviä).
  Tallennuksen `bossPending` palauttaa sirpaleet (v ≥ 10).
- **Tavoitteet (gv 3):** `kivet` korvattu: routa → jaatar → kalmaherra → aarnihirvio → sirpaleet → vartija → vapaa. Siirto gv 2 → 3
  (`GOALS_V2`, kivet → routa). Tehtäviin lisätty "Kerää kolme Kalmankruunun sirpaletta"; Jääavaimen tehtävä käyttää epämääräistä vihjettä.
- **Maailman saalis (kohta 38):** `planLoot` (uusi peli; vanhaan tallennukseen latauksessa avaamattomille arkuille) sekoittaa raunioiden,
  rauniotalojen, linnakkeiden, kiviröykkiöiden ja Hautakummun kirstujen tavarat keskenään ja arpoo Jääavaimen yhteen niistä (`flags.wl`,
  paikka `flags.wl._key`). Portti antaa vain suunnan (`keyHint`). Portin varmistus: avaimen arkku avattu.
- **Arvoesineet (kohta 9):** `VALUABLE` (avaimet, sydän, sirpale, hiidenkivi) + kaikki `rare`. Maassa eivät katoa; jos pelaaja on yli 10 m
  päässä tai toisessa tilassa 2 min, tai esine putoaa kartalta, se siirtyy satunnaiseen pääsaaren arkkuun (`relocateValuable`, avattuun vapaaseen
  paikkaan tai avaamattoman suunnitelmaan, `flags.vloc`). Tallennettaessa maassa olevat arvoesineet (`vdrops`) siirtyvät latauksessa arkkuun.
  `valuableCensus` 15 s välein: avaimet, sirpaleet ja sydän lasketaan kaikkialta (`countAll`) ja puuttuvat palautetaan (`expectedUnique`).
- **Hehku (kohta 39):** maassa oleva arvoesine: esineen värinen sykkivä halo, pistevalo (`lightSources`) ja kipinät.
- **Kyltit ja riimut (kohta 40):** 2 puukylttiä (`SIGNS`, 50–260 m aloituspaikasta) kryptisillä vihjeillä (Jääavaimen arkun suunta, kiviröykkiö).
  Riimukivet päivitetty: kolme porttia, sirpaleet alttarille, Jääavain vanhassa arkussa (suunta).
- **3D-kuvakkeet (kohta 25, osa):** maassa oleva esine = kuvake 7 kerroksena (paksuus), `dropMesh`, asetus `SET.drop3d` (erä 4).
- Tallennusmuoto v 10 (`vdrops`).

### v1.33 (lista 3: kilpien kuluminen, vaikeampi taistelu, pomojen paraneminen, lyönti liikkeestä, yöhirviö, hautamajakka, tulinuoli)
- **Kilvet (kohta 4):** `SHIELD_HITS` puu 20, kupari 15, rauta 15 torjuttua osumaa; torjunta 60/80/90 % ennallaan. Rikki (`s.shBrk`) → ei
  torju 60 s (`SHIELD_FIX`), sitten ehjä (`shieldOk`, tarkistus HUD:ssa 1 s välein). Kunto näkyy tiedoissa ja palkkina ruudussa.
- **Vaikeus (kohdat 5, 6, 11):** `MOB_HARD` 1,25 kaikkien terveyteen ja vahinkoon. Pomot `BOSS_HP_K`: Jäätär ×1,5 = 840, Kalmaherra ×2 = 1280,
  Aarnihirviö ×2,6 = 1872, Kalmanvartija ×2,5 = 2250 (pomojen vahinko ×1,15). Esim. susi 44 → 55 hp, kivivartija 220 → 275, karhu 120 → 150.
- **Pomojen paraneminen (kohta 7):** ilman osumaa 60 s → +10 %/s (täyteen ~10 s). Ulottuvuudesta poistuminen nollaa tallennetun hp:n (täysi).
- **Lyönti liikkeestä (kohta 14):** `MOB_WIND` 0,1 s (ennen 0,4–0,8 s paikallaan), mob jatkaa liikettä lyödessä, jäähy `d.cd` ennallaan.
  Tavallisten ulottuma enint. 1,9 m (`MOB_RANGE_MAX`); karhu, kivivartija ja pelottavat pitävät omansa.
- **Pelaaja −10 % (kohta 28):** `PCOMBAT` 0,9: vahinko (myös jousi), tönäisy, lyönnin kesto /0,9.
- **Yöhirviö (kohta 12):** `nightRoll` kerran yössä satunnaisella hetkellä: vuorilla (mountain/tunturi/rakka) 20 %, muualla 10 %, ja jos
  edellinen yö jäi nukkumatta (`flags.missN`), varmasti. Syntyy 20–30 m päähän ja jahtaa heti, nopeus `SCARY_SPD` 6,6 m/s. Vanha satunnainen
  0,8 %:n pelottava poistettu. Yöllä tavallisia enemmän: tahti 2,5 → 1,9 s, raja 14 → 18 (aarnimetsä 18 → 22).
- **Hautamajakka (kohta 13):** hauta tallentaa tilansa (`g.dim`), näkyy ja loistaa vain omassa tilassaan, myös ulottuvuuksissa ja Hautakummussa.
- **Tulinuoli (kohta 34):** valo hiipuu lennossa (sateessa 2×), osumasta (maa/kohde) sammuu 2 s:ssa (sateessa 1 s), `arrowFade`.

### v1.32 (lista 3: reppu kiinteäksi, käyttöönotto napsautuksella, syönti vain numerolla, pudotus eteen, keinunta)
- **Reppu (kohdat 1–2):** kolme kiinteää saraketta (ruudukko 451 px | tiedot 300 px | valmistus 320 px), koko 1089×690, pienellä näytöllä
  skaalataan (`fitInv`, `--invK`). Ruudukon korkeus varattu 6 riville, joten mikään ei liiku valittaessa tai päivittäessä. Tiedot, päivitys
  ja repun kehityksen esikatselu näkyvät keskisarakkeessa (`upBtn(...,prevEl)`), ei vieritystä. Haamukuva vain raahatessa (`updGhost`).
- **Syöminen (kohta 3):** vain pikapaikan numerolla (`useSlot`). Syö-nappi ja kaksoisnapsautussyönti poistettu.
- **Käyttöönotto (kohdat 29–30):** napsautus valitsee siirtoon ja ottaa haarniskan/vaatteen, kilven, soihdun tai nuolet käyttöön
  (`clickEquips`, `clickEquip`). Jos seuraava napsautus osuu toiseen ruutuun, esine siirtyy ja käyttöönotto perutaan (`selEq.undo`).
  Käytössä olevat nuolet näkyvät keltaisella reunuksella. Nuolet otetaan käyttöön myös pikapaikan numerolla (pysyvät valittuina).
- **Pudotus (kohta 26):** `playerDrop` heittää aina kameran suuntaan eteenpäin, ~3 m (ennen ~1,2 m satunnaiseen suuntaan).
- **Keinunta (kohta 32):** käsien heilunta −10 % (.7 → .63, juoksulisä .35 → .315), sivukeinunta kävely puolet (.035 → .0175), juoksu −10 % (.085 → .0765).

### v1.31 (Q hiiren alla, tönäisyarvot ja kyvyttömyys, kivivartija, valikon kuva arvottu)
- **Q / Shift+Q** pudottaa hiiren alla olevan esineen repussa ja arkussa ilman valintaa (`hoverSlot`, `dropAt`). Itse pudotettu esine
  ei imeydy heti takaisin (`drop.noPick`, poimitaan vasta kun pelaaja on käynyt yli 2,5 m päässä) – ennen se palasi reppuun 0,5 s:ssa.
- **Tönäisy** näytetään arvona ilman yksikköä: arvo N = N/2 m tavalliseen viholliseen (10 = 5 m), isot olennot vähemmän (r > .6 70 %,
  r > .8 40 %). Fysiikka: nopeus N·3,75 m/s (`KB_V`), vaimennus 6/s. Mitattu susi: 10 → 5,0 m, nuija 6 → 2,9 m, kivikirves 2 → 1,0 m;
  karhu nuijalla 1,0 m. Uudet arvot: kivikirves 2, kuparikirves 2,5, rautakirves 3, nuija 6, hakut 1,5/1,5/2, keihäs 3, miekat 2/2,5,
  hiidenmiekka 3,5, nyrkki 1,5. **Kyvytön lennon ajan** (ai.js: nopeus > 0,5 m/s → ei kävele, ei lyö, isku keskeytyy; mitattu 0,4–0,7 s).
- **Kivivartija:** terveys 110 → 220, ulottuma 2 → 2,55 (× harppova 1,1 = 2,8 m).
- **Valikon kuva** aina arvottu, myös sivun avauksessa (ennen avauksessa Öinen leiri).

### v1.30 (oikea napsautus ottaa puolet, vihje 3 s)
- **Oikea napsautus** pinoon (ilman valintaa): ottaa puolet valituksi samalla sykkivällä korostuksella ja haamukuvakkeella (haamussa
  siirrettävä määrä + katkoviivareunus); seuraava vasen napsautus laskee puolikkaan ruutuun (`moveHalf`). Vihjeet "Siirrä ½" /
  "Pinoa ½" / "Ei käy". Oikea uudestaan samaan ruutuun poistaa valinnan. **Oikealla raahaus** siirtää puolet (paneelin ulos = puolet
  maahan). Sama arkuissa (`chestSel.half`). Ennen oikea napsautus jakoi pinon automaattisesti ensimmäiseen tyhjään ruutuun.
  `selHalf`, `pickHalf`, `slotHint(...,half)`; raahauksen jälkeinen contextmenu syödään.
- "Toimii parhaiten…" -vihje näkyy 3 s (ennen 6 s).

### v1.29 (v1.25:n valikko palautettu)
- Käyttäjän WebGL toimii taas (selaimen uudelleenkäynnistys). `MENU_V2_OFF=false` → valikossa taas animoidut kuvat (oletus) ja
  asetus "Valikon tausta" (kuvat / 3D-kamera). Testattu: vanhan version tallennus → kuvat näkyvät (Öinen leiri), "Jatka matkaa" ja
  "Uusi peli" käynnistävät pelin; 3D-kamera-tila toimii; karttavaihdon uudelleenlataus toimii (tarkistusrivi).
- Huom: peli on aina käyttänyt WebGL:ää (three.js); valikon kuvat ovat 2D-canvasta (eivät tarvitse näytönohjainta) → keventävät valikkoa.

### v1.28 (WebGL-varmistus – käyttäjän ongelman todellinen syy)
- Käyttäjän virhelaatikko paljasti syyn: selain ei antanut WebGL:ää (KORJAUKSET 24). `render.js`: piirturi 3 yrityksellä + `webglFail()`-ohje
  (myös `webglcontextlost`). Käyttäjälle: sulje koko selain ja avaa uudelleen, grafiikkakiihdytys päälle, chrome://gpu.

### v1.27 (valikkokameran muutokset väliaikaisesti pois – käyttäjän pyyntö)
- `main.js`: `MENU_V2_OFF=true` → valikossa alkuperäinen kamera (`menuCamOld`, kiertää kartan keskikohtaa 60 m säteellä, 22 m korkeudella),
  ei v1.15:n 3D-kierrosta eikä v1.25:n animoituja kuvia; "Valikon tausta" -asetus piilotettu. Koodi säilyy (`menuCam`, `js/menubg.js`):
  palautus = `MENU_V2_OFF=false`. Testattu: vanhan version tallennus → "Jatka matkaa" ja "Uusi peli" käynnistävät pelin.

### v1.26 (käynnistysvahti ja virheet näkyviin)
- Käyttäjä: "painan pelaa, mitään ei tapahdu, uudet kuvat eivät näy" – ruudulla versio 1.23 (vanha, rikkinäinen). Paikallisesti
  toistettuna (vanhan version tallennus + asetukset) kaikki toimii → todennäköisesti välimuistissa vanha versio (KORJAUKSET 23).
- `index.html`: `window.HV` (versio), `#bootErr`-laatikko näyttää virheet + version, 20 s vahti "Peli ei käynnistynyt…".
  `main.js` näyttää myös pelisilmukan ensimmäisen virheen. **Päivitä `window.HV` aina version mukana.**

### v1.25 (valikon tausta animoiduiksi kuviksi)
- Uusi tiedosto `js/menubg.js` (ennen main.js): 10 proseduraalista animoitua 2D-kuvaa (`MBG_SCENES`): Öinen leiri (nuotio + valon
  lepatus + kipinät + vilkkuvat silmät puskassa), Iltarusko järvellä, Revontulet tunturilla, Sumuinen aarnimetsä (sumu + tulikärpäset),
  Kalmankehä kuutamossa (sykkivät riimut), Kivilinnake aamulla (valonsäteet), Riimukivi rannalla (aallot), Myrsky (sade, salama,
  taipuvat kuuset), Lumisade (lumihiutaleet, ikkunan valo), Portaalin hehku. Tyyli: low poly -muodot + maalaukselliset taivaat/sumut.
- Kevyt: kiinteä osa piirretään kerran välikankaalle, animaatio 30 kuvaa/s 60 % tarkkuudella; mitattu 0,1–2,4 ms/kehys (ohjelmistorenderöinti).
  Valikossa **ei piirretä 3D-maailmaa** (`skip3d`), mitattu 0 3D-kuvaa valikossa.
- Sivun avauksessa aina Öinen leiri, sen jälkeen arvottu (ei sama peräkkäin) 20 s välein mustan kautta. Vasen reuna tummennettu (tekstit).
- Asetus Grafiikka → Yleiset → **Valikon tausta**: Animoidut kuvat (oletus) / 3D-kamera. 3D-kamera käyttää nyt oikeaa aikaa (ei hidastu
  alle 20 FPS:llä).

### v1.24 (KORJAUS: peli ei käynnistynyt karttavaihdon jälkeen)
- "Uusi peli" → toinen kartta → uudelleenlataus → `startPlay` → `menuClear` käytti alustamatonta `let menuDeco` → musta ruutu.
  Valikkokameran tila esitelty `main.js`:n alussa. KORJAUKSET 22, tarkistusrivi avaa sivun automaattisen aloituksen tilassa.

### v1.23 (lista 2, kohdat 15–17: nuolet, paremmat jouset/aseet, tähtäysympyrä)
- **Nuolet** (`AMMO_STATS`): sulitettu nopeus ×1,25 (ennen 1,12), pudotus ×0,6, vahinko ×1,15, tuuli puolet; tulinuoli = piikivinuoli +
  sytyttää. Nuolten tiedot tietolaatikossa (lentonopeus, kaaren pudotus, vahinko, tuuli, sytyttää).
- **Tulinuolen valo**: uusi grafiikka-asetus `SET.arrowLight` (Valo-osio, oletus pois) → lentävä tulinuoli kantaa valoa (valolähde
  `move:true`, sijainti päivitetään joka kehys `ai.js`:n valosilmukassa; `updateLights` tallettaa `l.userData.src`).
- **Palava mob:** 4 lisäliekkiä vartalolla, kipinöitä ×2,3 ja savua, oranssi valo mobin alla (`m.fireLight`, poistuu `stopBurn`).
- **Jouset** (`BOW_STATS`): hiidenjousi veto 1,15 s (ennen 1,6), nuolen nopeus ×1,25, hajonta ×0,7. ★-laatu nopeuttaa vetoa (ennallaan)
  ja pienentää hajontaa (÷ 1 + 0,3·(★−1)).
- **Aseiden kestävyys / isku** `matStamK`: kivi/puu ×1, kupari ×0,9, rauta ×0,8, hiiden ×0,7. **Kilvet** torjunnan kestävyyskulutus
  (`SHIELD_COST`): puu 90 %, kupari 75 %, rauta 60 % iskusta (ennen kaikilla 90 %). Näkyy tiedoissa.
- **Tähtäys** (`bowSpread`): hajonta 10° × (1 − veto) + liike (juoksu 2°, ilmassa 3°), × jousi/★. Laukaistessa nuolen suunta arvotaan
  ympyrän sisältä. `#cross.aim` koko = hajonta ruudulla (FOV:n mukaan), väri keltainen → punainen, täysi veto = pieni ympyrä + piste.
  Mitattu 100 laukausta: veto 20 % → enint. 7,9°, täysi veto → 0°.

### v1.22 (lista 2, kohta 14: jousen veto oikein)
- **Vika:** täydessä vedossa jänne ja oikea käsi menivät hahmon vasemmalle puolelle (~35 cm), jousi ei ollut edessä keskellä
  (jousen asento seurasi vasemman käden kiertoa). Mitattu pisteinä (eteen, sivu, korkeus).
- **Korjaus** (`bowAim`, player.js): ampuja-asento – vartalo kiertyy −0,55 rad (vasen olka eteen), pää kääntyy takaisin eteen;
  kahva keskellä edessä (eteen 0,7 m, sivu −0,04), jänne posken oikealla puolella (eteen 0,01, sivu −0,12, posken korkeus);
  vasen käsi IK:lla kahvaan, jousen paikallinen +z = tähtäys (jänteeltä kahvaan), oikea käsi IK:lla jänteelle. Kaikki pehmeästi `drawK`:lla.
- Vedon pituus `.42 → .32` (käsi ylettyy). **Levossa** jousi heiluu käden mukana (ennen käden kierto kumottiin).

### v1.21 (lista 2, kohta 13: terveyspalkit riveinä)
- Mobin pään päällä: yksi rivi = 100 hp (`HP_ROW`), rivit päällekkäin enint. 5 (`HP_ROWS`), ylin tyhjenee ensin; yli 500 hp:n mobilla
  toinen värikerros (oranssi) rivien päällä. Pino kasvaa ylöspäin (`translate(-50%,-100%)`), nimi ja kallot rivien yläpuolella → eivät
  peitä mobia. Korvaa v0.7x:n värikerrospalkin (`HP_LAYER` 60 poistettu). Pomot, joilla on ruudun yläreunan palkki, eivät saa pääpalkkia.

### v1.20 (lista 2, kohdat 10–12: kartan pilvet, tekstien varjot, terveys tasoilla)
- **Iso kartta:** avatun alueen päällä liikkuu ohut pilvikerros (alfa 0,2, `CLOUDC`-kuvio, sama tuulisiirtymä `mapCO`).
- **Karttatekstit:** löytöpaikkojen nimille ja alareunan tekstille pehmeä varjo (shadowBlur 3, siirto 1 px) → näkyvät lumisilla vuorilla.
  Nimetöntä paikkaa ei piirretä.
- **Enimmäisterveys tasoilla:** `lvlHp()` = 10 × (taso − 1), enint. 40 → taso 1: 60, 2: 70, 3: 80, 4: 90, 5+: 100 (+ saavutukset, voima).
  Tason noustessa nykyinen terveys kasvaa saman verran (`addXp`). Uusi peli alkaa täydellä terveydellä (`maxHp()`).

### v1.19 (lista 2, kohta 9: puut taipuvat tuulessa, myrskyn kaatosuunta, kaatuvan puun osuma)
- **Taipuminen:** `SWAY.uLean = 3,4 · min(1,1, v/22)^1,6` (ennen min(1,2, v/22)): myrskyssä latva n. 12–17° puuskien mukaan,
  10 m/s n. 3°, 3 m/s lähes suora. Ruoho käyttää edelleen enintään 1,2 (`min(uLean,1.2)`), ettei kaadu lattiaan.
- **Myrsky** (`stormFellTree`): voi kaataa myös pelaajan vieressä olevan puun (ennen vain > 9 m); 70 % tuulen suuntaan ±25°,
  30 % satunnaisesti (mitattu 200 kaatoa: 74–78 % myötätuuleen).
- **Osuma** (`treeHit`/`crushPlayer`): kaikki kaatuvat puut (myrsky, pelaajan ja karhun kaatamat) osuvat rungon alle jääviin:
  pelaaja ja mobit menettävät 80 % suurimmasta terveydestä, haarniska ei suojaa (yli 20 % menettänyt → kuolee). Puun kaatanut karhu ei
  vahingoitu. DEV "Ei voi kuolla" suojaa. Korkeusehto: kohde alle 3 m maanpinnasta (ennen verrattiin puun y:hyn, joka ei toiminut).

### v1.18 (lista 2, kohta 8: tehtävä ja tavoite piiloon)
- Uusi toiminto `hud` (oletus **T**, vaihdettavissa): kierto molemmat → vain tehtävä → vain tavoite → ei kumpaakaan (`SET.hudMode` 0–3,
  muistetaan). Piilotettuna tavoitteen paikalla (tai tavoitteen alla, jos vain tehtävä piilossa) pieni `#hudHint`:
  "Tavoite / Tehtävä / Tehtävä ja tavoite piilotettu – Näytä painamalla (T)". `applyHudMode` (ui.js).
- **Ilmoitusloki siirtyi T → L** (käyttäjän valinta). Vanha tallennettu sidonta: jos log = hud ja hud ei tallennettu → log = L.

### v1.17 (välilisäykset 4–7: täysi reppu, katoamisajastin, pomojen ryntäys ja maahanisku)
- **Täysi reppu:** solmun (kivi, oksa, marjat…) poiminta ei onnistu, jos kaikki ei mahdu; osittain lisätty perutaan ja solmu jää
  (ennen loput hävisivät). Maassa oleva esine: jos mitään ei mahdu, viesti "Reppu on täynnä – et voi poimia" enint. 4 s välein.
- **Katoamisajastin** (`DROP_LIFE` 300 s): jokaisella pudotuksella `dim` (`curDim()`: 'world' / 'barrow' / ulottuvuuden id); ajastin ja
  fysiikka käyvät vain, kun pelaaja on samassa ulottuvuudessa.
- **Pomojen ryntäys** enintään kerran 10 s:ssa (`BOSS_CHARGE_GAP`): Kalmanvartija (ennen 8 s) ja ulottuvuuspomot (ennen ei rajaa,
  `m.chargeT`). Mitattu Kalmanvartijalla 600 päätöstä: lyhin väli 11 s.
- **Maahanisku** (`slamArms`): kädet nousevat, pysyvät ylhäällä latautumassa 0,8 s (värisevät), sitten isku. Osuma-ajat ennallaan
  (Kalmanvartija 1,54 → todellinen 1,69 s, ulottuvuuspomot 1,1).

### v1.16 (lista 2, kohta 7: valmistusehdotukset uudelleen)
- `suggestCrafts` palauttaa `{now, next}`: **Voit valmistaa nyt** (aineet repussa, enint. 6) ja **Hyödyllistä seuraavaksi** (enint. 4).
  Työpiste ei lähellä → merkintä "Tarvitset: X"; jos työpistettä ei ole rakennettu lainkaan → "(rakenna ensin)" ja esine myös next-osioon.
- Järjestys molemmissa (käyttäjän määrittely): 1) ei koskaan valmistettu (`flags.first['c_'+id]`), 2) usein tarvittavat (`SUG_REPEAT`:
  nuolet, soihtu, hiili, varras + ruoka), 3) valmistettu ennen mutta ei mukana, 4) välituotteet uuteen esineeseen. Tasapelissä
  keräystyökalut → aseet/jousi → suojat → lapio/kuokka, sitten aineiden osuus. Tarpeettomat (huonompi tai jo omistettu varuste) pois.
- Pelin vaihe: next-osiossa vain ohjeet, joiden taso ≤ korkein omistetun varusteen ohjetaso + 2 (ei hiidenvarusteita alussa, vaikka
  DEV-tilassa taso olisi korkea). Väliotsikot `.sugH`.

### v1.15 (lista 2, kohta 6: valikon taustakamera kiertää kohteita)
- `main.js` `menuCam`: kohdelista `buildMenuSpots` (luonto: 10 biomia, järvi kaukaa rannalta, hylätyt leirit päivällä ja yöllä,
  eläimet: peura, poro, karhu, kettu, hirvi, jänis). 20 s / kohde (`MENU_SHOT_T`), hidas 30° kierto ja hieman laskeutuen, lähikuva
  (luonto 8–12 m, eläin 5–6,5 m, kamera seuraa eläintä joka vaeltaa `moveMob`/`animMob`). Kohde kuvan oikealle puolelle (valikon tekstit
  vasemmalla). Vaihto mustan kautta (`#menuFade` 0,8 s). Vuorokaudenaika arvotaan (aamu/päivä/iltapäivä/ilta), leirin yökuvassa nuotio
  palaa (valo `menuLight` lepattaa). Leirin teltta + nuotio tehdään valikkoa varten erillisinä malleina (`menuDeco`), eivät ole rakennuksia.
  Ensimmäinen kohde arvotaan joka latauksella. `startPlay` siivoaa (`menuClear`). Pelaajahahmo piilossa valikossa.
- Esc pelistä: tausta on edelleen pelaajan oma paikka (ennallaan).

### v1.14 (lista 2, kohta 5: "Toimii parhaiten…" kerran; rautakypärä palautettu)
- Valikon alaosan teksti poistettu; tilalle `#pcHint` ruudun yläkeskellä (hiirikuvake + teksti), näkyy kerran per käynnistys 6 s ja
  häipyy 1,5 s:ssa (`.fade`). Ajastin alkaa toisesta kehyksestä (latausaika ei syö näkymisaikaa); pelin aloitus häivyttää heti.
- **Rautakypärä:** käyttäjä piti alkuperäisestä mallista enemmän → v1.12:n kapeneva verho + nauha poistettu, alkuperäinen palautettu,
  mutta rengasverho nostettu 4 cm (y .2 → .24) ja nenäpalkki 3 cm (y .26 → .29).

### v1.13 (välilisäys 3: sivukeinunta ja pehmeä juoksu → kävely)
- `player.js`: `P.runKs` = pehmennetty juoksukerroin (nousu 6/s, lasku 2,2/s); käytetään askeleen, käsien ja etukenon laskennassa.
  Mitattu juoksusta kävelyyn: etukeno .13 → .01 rad n. 1,2 s:ssa tasaisesti (ennen hyppäsi heti).
- Sivukeinunta `fig.rig.rotation.z = sin(walkPh) · min(1, v/4) · (.035 + .05·runK)` (ei kyykyssä, ilmassa tai uidessa): runko kallistuu
  edessä olevan jalan puolelle (oikea jalka edessä → oikealle). Mitattu: juoksu ±4,9°, kävely ±2,1°, suunta oikein 100 %.

### v1.12 (välilisäykset 1–2: grafiikka-asetusten väliotsikot, automaattisäätö, FPS; rautakypärä, huppu)
- **Asetukset:** Grafiikka-sivulla väliotsikot Yleiset / Luonto / Valo / Partikkelit / Rakennukset (`.setSub`), Varjot-sivulla
  Auringon varjot / Tulien ja soihtujen varjot. "Automaattinen laatu" (varjot, `autoQ`) siirretty Varjot-sivulle.
- **Yleinen automaattinen säätö** `SET.autoAll` + osa-alueet `autoRes` (3D-resoluutio ×1/.85/.7/.55), `autoFx` (hiukkaset + usva ×1/.5/.25,
  ruoho Täysi→Normaali→pois), `autoDist` (piirtoetäisyys ×1/.8/.6) ja `autoQ` (varjot, `QUAL.lvl`). `AUTO`/`AUTO_K`/`autoOn` (settings.js),
  `autoQuality` (main.js): nykiessä (>36 ms 3 s) lasketaan yksi askel järjestyksessä varjot → fx → resoluutio → etäisyys, sujuessa
  (<18 ms 12 s) palautetaan käänteisesti, 6 s välein. Usva ei enää riipu varjojen tasosta vaan `AUTO.fx`:stä.
- **FPS-näyttö** `SET.fps` (Pois / oikea ylä / vasen ylä / oikea ala / vasen ala), `#fps` HUD:ssa, päivitys 0,5 s, väri ≥50 vihreä, ≥30 keltainen.
- **Rautakypärä (peruttu v1.14, alkuperäinen palautettu ja nostettu):** rengasverho kiinni kypärän reunassa (yläsäde = reunan säde, z-skaala 1,08, y .37 → .2, kapenee kaulaan, edestä avoin
  .5π) + alareunan nauha takana. Ennen verho oli leveämpi ja matalampi → näytti irrallisilta laatoilta poskissa.
- **Nahka- ja karhuhuppu:** hiukset jäävät näkyviin hupun alta (`hoodHair`: piiloon vain hupun läpi puhkaisevat tupsut), huppu r .255.

### v1.11 (lista 2, kohta 4: ei muiden pelien mainintoja)
- Asetus "Hiiren rulla vaihtaa pikapaikkaa": selite "kuten Minecraftissa; …" → "rulla vaihtaa pikapaikkaa zoomin sijaan; zoom säädetään alta".
  Koko koodi tarkistettu (js, index.html, css): ei muita mainintoja. Tarkistusrivi estää paluun.

### v1.10 (lista 2, kohta 3: höyryn ja usvakiehkuroiden optimointi)
- `SET.mist`: 2 = Korkea (entinen ulkonäkö), 1 = Normaali (oletus), .5 = Matala, 0 = Pois (vanha tallennettu 1 = Normaali, .5 = Matala).
- `updateMist`: `fxN` (höyryn syntytahti ja WISP-määrä) Normaali .5, Matala .25; haituvan koko `szK` 1,2 ja peitto `opK` 1,39
  (määrä × koko² × peitto ≈ vakio). Maanpinnan usva (`MIST`) ennallaan. Mitattu portaalilla höyryä 8 → 4, Hautakummussa kiehkuroita 48 → 24.

### v1.09 (lista 2, kohta 2: vartijoiden paluu ajan kanssa)
- `ai.js` vartijat (`m.guard`): paluu `d.walk`-nopeudella (ennen `d.run`), parantuminen paluun aikana 1 %/s (ennen 5 %/s).
  Keskeytys: pelaaja alle 8 m TAI näkyvissä alueen sisällä. `m.intr` = keskeytetty alueen ulkopuolella → ei rajarajoitusta niin kauan
  kuin pelaaja < 8 m; kun pelaaja kauempana, uusi 1–10 s ajastin ja paluu. Mitattu: kalmo 30 m rajalta kotiin 20,8 s.

### v1.08 (lista 2, kohta 1: esineiden siirron selkeys ja raahaus)
- Käyttäjä hylkäsi "esine tarttuu hiireen" -mallin: nykyinen napsautus–napsautus säilyy, mutta valinta viestitään selvemmin.
- `ui.js`: `slotUX` (data-g/i, hover-vihje, raahauksen aloitus), `updGhost`/`#ghostIt` (haamukuvake hiiren vieressä; raahatessa isompi),
  `slotHint` (Siirrä / Pinoa / Vaihda), `moveHalf` (oikea napsautus valittuna), `splitIn` (puolitus myös arkussa), `curSel`, `uxArr`.
  Raahaus alkaa 6 px liikkeestä; pudotus ruutuun = `moveSlot`, pikapalkkiin = repun ruutu 0–7, paneelin ulkopuolelle = maahan
  (`spawnDrop`, varuste riisutaan). Raahauksen jälkeinen click syödään (`dragEat`). CSS: `selPulse`-animaatio, `.tgt` + `::after`-vihje.
- Arkun ohjeteksti `#chestHint` vaihtuu valinnan mukaan.

### v1.07 (tuulikompassi takaisin kartan päälle – ei peitä mitään)
- Käyttäjän toive: kompassi pysyy kartan päällä oikeassa yläkulmassa kuten ennen v1.06:ta, mutta se ei saa peittää karttaa eikä muuta.
  Ratkaisu (`drawBigMap`, ui.js): (1) taustat läpikuultavat (ympyrä 0,42, laatikko 0,5), (2) kompassi häipyy alfaan ~0,12, kun hiiri on
  sen kohdalla (`mapMouse`, `mapWindA`, pehmeä siirtymä), (3) kartan merkit (työpisteet, löydetyt paikat, hauta) ja pelaajan nuoli
  piirretään kompassin päälle. Erillinen `#mapWind`-kangas ja `.mapRow` poistettu; kartan leveys taas `min(78vh, 100vw − 60px)`.

### v1.06 (nuija, takaraivon hiukset, tuulikompassi kartan viereen)
- **Nuija toisin päin:** varren kartio oli väärin päin (paksu pää kädessä, ohut kärjessä). Nyt `CylinderGeometry(.095,.034)`: paksu pää
  kärjessä vanteineen, ohut kahva nupin kanssa kädessä (myös selässä, sama malli).
- **Pelaajan takaraivo:** 11 hiustupsua (r 0,075) takaraivoon ja niskaan (y 0,13–0,38, z −0,12…−0,2); kuuluvat `hairTop`-listaan, joten kypärä piilottaa ne.
- **Tuulikompassi isolla kartalla** (v1.07: palautettu kartan päälle, ks. v1.07) siirretty kartan päältä oikeasta yläkulmasta kartan vasemmalle puolelle omaan kankaaseen `#mapWind`
  (170×172, `.mapRow` flex). Kartan leveys `min(78vh, 100vw − 250px)`. Tuuliviirut jäävät kartan päälle.

### v1.05 (DEV-esinehaku + jousen laukaisun korjaus)
- **DEV-esinehaku** (DEV-valikko Ä, `renderDev`/`devGive`, ui.js): hakukenttä (nimi tai id, ääkköset ohitetaan kuten reseptihaussa),
  määräkenttä 1–999 hakunapin vieressä ja tulosten lista kuvakkeineen ("Anna N"). Täsmäosuma ja alkuosuma ensin, Enter antaa ensimmäisen.
  Jos reppu täyttyy, loput putoavat maahan pelaajan jalkoihin. Haku ja määrä muistetaan valikon sulkemisen yli. Poistuu `DEV=false`:lla.
- **Korjaus:** `onPrimaryUp` (actions.js) oli hävinnyt v0.96:n muutoksessa → hiiren vapautus heitti virheen eikä jousi laukaissut
  (laukesi vain, kun kestävyys loppui). Palautettu (KORJAUKSET 20).

### v1.04 (käyttäjän palaute: ruoho, kasvillisuuden esto, tuulinäyttö, leirit)
- **Ruoho kasoina** (`rebuildGrass`): harvaan sirottuneita pieniä kasoja (solu 2,6 m / täysi 1,8 m, todennäköisyys tiheys × laikku × 0,6),
  kasassa 3–6 tupsua 0,5 m säteellä; 4 ohutta kortta (0,012–0,022 m), opacity 0,5, vaaleampi. Normaalilla ~500 tupsua. Ei kohteiden päälle
  (`siteBlockedG` = 60 % suoja-alueesta).
- **Kasvillisuus ei uusiudu kohteiden päälle** (`SITE_CLEAR`/`siteBlocked`, resources.js; `respawnNode` sekä ehdokas- että lopputarkistus):
  leiri 8, kiviröykkiö 6,5, linnake (arkkukivi) 12, rauniot 10, portaali 9, riimukivi 3,5, Hautakumpu 13, Kalmankehä 15 m. Testattu 51 000
  uudelleenkasvatuksella: 0 kohteen päällä. **Leirin rakennelmat** suojaavat vain 7 m (`nearBase`; pelaajan rakennukset 15 m), joten metsä on lähempänä.
- **Tuulinäyttö isolla kartalla:** kompassi r 46 + asteikko, paksu nuoli, laatikko "Tuuli idästä / 18,7 m/s" ja voimakkuuspalkki (0–22 m/s,
  väri vihreä → oranssi → punainen), kartan yli liukuvat tuuliviirut (`drawWindStreaks`, nopeus ja pituus tuulen mukaan). Minikartassa "m/s".
- **Leirit:** puupino (sahatut päät), nahankuivausteline taljoineen, kaatunut ämpäri ja luita/oksia maassa.

### v1.03 (linnake vaikeammaksi + kierreportaat, kiviröykkiöt)
- **Arkkukivilinnake:** hyppypilarit kapeammat (0,75–0,85 m) ja siksakissa (säde vuorotellen 8,2 / 10,2 m), nousu 0,8 m (huippu 4,0 m),
  välit reunasta reunaan 2,0–2,4 m → vaatii juoksuhypyn; viimeiseltä pudotaan 0,5 m muurin harjalle. Sisäpuolella **kierreportaat** muurin
  sisäpintaa pitkin 0,3 m askelin (~11 askelmaa, ~300°) pilarireitin kohdalta alas. Testattu: juoksuhypyt kaikille pilareille ja muurille,
  portaat kävellen arkulle.
- **Kiviröykkiöt** (`STASHES`, story.js, käyttäjän pyyntö "perinteiset kivipaikat joissa arkku näkyvillä"): 2 per kartta, v0.98-tyylinen
  avoin kivirengas kahdella kulkuaukolla, matala laatta ja arkku keskellä; sijoitus kasvillisuuden jälkeen (ei muuta maisemaa/tallennuksia).
  Saalis: kupari 2, nuolet 10, liha 2 / pihka 3, kivi 8, luu 3; +20 XP. `LOC.kiviN` "Kiviröykkiö", löytyy 30 m:stä.

### v1.02 (ruoho kevyemmäksi, käyttäjän palaute)
- Ruoho oli "kauhea" (liian tiheä, tumma, paksu). Nyt: läpikuultava (opacity 0,62, depthWrite pois), 5 ohutta kortta (leveys 0,018–0,032,
  pituus 0,22–0,58), vaaleampi (tyvi 0,7 × väri, kärki 1,15 ×), **laikuittain**: kasvaa vain kohinan muodostamissa ryhmissä
  (`vnoise(0,09)·0,7 + vnoise(0,31)·0,3`, sstep 0,52–0,68 → ~30 % maasta, reunat harvenevat). Säde 30 m / 40 m (täysi), väli 0,85 / 0,6 m.
  Normaalilla ~1 000 tupsua.

### v1.01 (arkkukivi = suljettu kivilinnake, käyttäjän pyyntö)
- `buildPoiRock` (story.js) korvaa v0.98:n avoimen kivikasan: **umpinainen 3,5 m kivimuuri** (18 lohkoa, säde 5,5 m, paksuus 0,8 m, sammal
  harjalla), ulkopuolella **5 hyppypilaria** (nousu 0,7 m > askelnousu → hypättävä, välit reunasta reunaan 1,6–1,9 m = "vaikea"),
  viimeiseltä hypätään muurin harjalle; sisällä **kiviportaat** 0,5 m askelin alas arkulle ja takaisin ylös. Hehkuva riimu muurin sisäpinnalla.
- Testattu pelin fysiikalla (hyppy 7,2 m/s, painovoima 22 → huippu ~1,18 m): laskeutuu kaikille pilareille ja muurille, portaat arkulle asti,
  muurista ei pääse läpi. Reittitiedot `FORT[k]` (tarkistus: pilarien nousut ≤ 0,75 m, portaat ≤ 0,55 m).

### v1.00 (ruoho – kohta 15, päivityslistan kohdat 1–15 valmiit)
- Pystyheinätupsut (`GRASS_GEO` 7 korren tupsu, `rebuildGrass`/`updateGrass`, resources.js) instansseina pelaajan ympärillä: biomi tallennetaan
  maaston rakennuksessa (`TBIOME`, render.js), tiheys/pituus/väri `GRASS_DEF` (niitty tihein, koivikko, metsä, suo pitkä, kangas harva,
  tunturi lyhyt, nummi kuiva, ranta dyyniheinä…). Ei poluilla (multa > 0,22), vedessä, jyrkänteillä eikä rakennusten alla; paikat hajautettu
  ruudukkoon (sama kohta → sama tupsu), lista rakennetaan uudelleen 6 m:n liikkeen, polun tai rakennuksen jälkeen (`grassDirty`).
- Tuuli: sama `SWAY`-tuuli kuin puilla – kallistus tuulen suuntaan (korkeus²) + edestakainen heilunta + pieni värinä; "Puiden heiluminen"
  pois → kallistus pois. Normaalit ylös (ei mustaa kääntöpuolta).
- **Asetus Grafiikka → Ruoho:** Pois / Normaali (oletus: 32 m, väli 1,15 m, ~2 400 tupsua) / Täysi (44 m, 0,72 m, ~11 700).
- Korjattu latausvirhe: `_gp` oli jo määritelty → apumuuttujat `_grM…` (CLAUDE.md: sama ylimmän tason nimi vain kerran); `grassDirty` määritelty
  ennen `mudFlush`ia (TDZ, KORJAUKSET 1).

### v0.99 (hylätyt leirit – kohta 14)
- `CAMPS` + `ensureCamps` (story.js): 1–2 leiriä per kartta (siemen `MAP_ID`), paikka valitaan kasvillisuuden sijoittelun jälkeen tasaiselta
  maalta ilman puita/kiviä 7 m:n säteellä, ≥ 60 m muista paikoista (väljempi toinen haku vuorisille kartoille: 35 m, myös tunturi/suo/aarni/vuori)
  → maiseman numerointi ja vanhat tallennukset ennallaan. `LOC.campN` = "Hylätty leiri" (löytyy 30 m:stä, merkki kartalle).
- Rakennelmat tavallisina rakennusosina (tallentuvat; `flags.camps`, vanhaan tallennukseen luodaan latauksessa): **sammunut nuotio**
  (fuel 0 → sytytetään puulla kuten oma nuotio), uusi rakennusosa **Teltta** (Kalusto, nahka 6 + puu 4; A-runko, kangaslappeet, umpinainen
  takapääty, edestä avoin, salot ja kiilat; suojaa → nukkuminen onnistuu), **sänky** teltan sisällä, istuintukki (palkki) ja **hylätty säkki**
  (löydetty säiliö: liha 2, nahka 2, soihtu, puu 6, nuolet 8; +15 XP).
- Leirin rakennusosat tekevät siitä "tukikohdan" (`nearBase`): 15 m:n säteelle ei synny vihollisia.

### v0.98 (arkkukivien kivikasat – kohta 13)
- `buildPoiRock` (story.js): kivet kauempana (sisäreuna ≥ 2,4 m keskeltä, leveys 1,6–2,8 m, tangentiaalisesti), kaksi vastakkaista ~90°
  kulkuaukkoa (arvottu suunta), keskilaatta matala (yläpinta 0,25 m < askelnousu, ei törmäystä), arkku laatan päällä. Ennen kivet olivat
  1,9–3,1 m päässä ja jopa 3,6 m leveitä, ja laatta 0,8 m korkea → arkulle ei päässyt. Tarkistus: vähintään yksi esteetön suunta.

### v0.97 (aluevartijat – kohta 12)
- Löytöpaikkojen vartijoiden alue ×2 (portaalit 32 m, muut 30 m; `story.js` m.guard.r). Rajan ylittyessä vartija ei palaa heti: se jää
  rajalle (ei liiku ulospäin, kääntyy pelaajaan ja lyö, jos ulottuu) ja arpoo 1–10 s, jonka jälkeen palaa alueelleen paranen 5 %/s kuten
  ennen. Paluu keskeytyy, jos pelaaja on taas alueen sisällä näköyhteydessä aggro × 1,35 -etäisyydellä (jahti jatkuu).

### v0.96 (kuokka ja lapio – kohta 11)
- `terraTool(mode)` + `useTool(alt)` (actions.js; korvaa `useShovel`/`useHoe`). Vasen = ensisijainen, oikea = toissijainen; pohjassa pitäen
  toistuu 0,45 s välein, kestävyys −6, ei rakennusten lähellä. Lapion/kuokan kanssa oikea ei torju.
  - **Kuokka vasen** `raise`: +0,3 m (keskellä, reunoilla vähemmän), enint. +3 m alkuperäisestä, maa saa biomin perusvärin (multa pois).
  - **Kuokka oikea** `restore`: palauttaa vain alkuperäisen värin (ei korkeutta).
  - **Lapio vasen** `dig`: kuoppa −0,3 m, enint. −3 m, väri biomin perusväri. **Lapio oikea** `path`: entinen polku (tasoitus jalkojen
    korkeudelle ±0,4 m + ruskea multa). (Ennen v0.96 lapion vasen teki polun ja hiiren pito käytti aina lapion toimintoa myös kuokalla.)

### v0.95 (vartija vajoaa ja nousee – kohta 10)
- Yli 90 m:n päässä (tai luolastossa) Kalmanvartija ei katoa heti: tila `sink` – pysähtyy, nostaa kädet ja vajoaa 3 s:ssa 7,5 m maan alle
  (kiihtyvä k²), multa- ja kivihiukkasia, jyrinä (`slam` + matala `roar`), tärinä lähellä; ilmoitus heti alussa. Vasta lopuksi poisto,
  `flags.altarSt`/`bossHp` kuten ennen. Herätettäessä tila `rise`: nousee 2,5 s:ssa maasta multaa pöllyten, sitten nykyinen karjaisu (intro).
  Vajoamisen/nousun ajan `m.sinking` → `damageMob` ei tee vahinkoa eikä vartija hyökkää.

### v0.94 (Shift-tietoikkuna)
- Kun **Shift** on pohjassa, hiiren alla olevan esineen tiedot (nimi, kuvaus, `itemProps`-taulukko) näkyvät kursorin vieressä (`#itemTip`,
  `updateItemTip`, ui.js): repun ja pikapalkin paikat, arkut/hautakasa (`slotHTML` data-it/q/n) ja valmistuslistan rivit. Päivittyy hiirtä
  liikutettaessa ja Shiftin painalluksella, katoaa Shiftin noustessa. Ei vaikuta Shift+napsautussiirtoon.

### v0.93 (käyttäjän välilisäys)
- **Hautakasa** ei katoa koskaan itsestään (kuten ennenkin); pääkallo kartalla kunnes kasa on tyhjä. Jos kaikki mahtuu reppuun, tavarat
  otetaan kerralla; muuten kasa avautuu arkkuikkunaan (`curChest.grave`, ota mitä mahtuu, loput jäävät ja tallentuvat). Tyhjä kasa vajoaa
  1,6 s:ssa maahan multaa pöllyten (`graveVanish`).
- **Kalmanpesä** murskautuu millä tahansa (myös nyrkillä): muulla kuin hakulla 6 vahinkoa/isku = puolet kivihakun 12:sta (2× aika).
  Murskattaessa pesän 12 m:n sisällä olevat huoneen mobit merkitään kaatuneiksi (`fo('rm')`), joten pesän ympärille ei enää synny mobeja.
- **DEV-täpät** (`DEVF` core.js, `devOn(k)`, muistetaan `localStorage['hiidenmaa_dev']`): Ei voi kuolla (ei vahinkoa, `playerDie` estetty),
  Ei nälkää, Rajaton kestävyys, Korkein taso, Ei painorajaa + Kaikki päälle / pois. Oletus: aiemmat DEV-edut päällä, uudet pois.
- **Pelaajan juoksu** (player.js `runK` 0 → 1 välillä 4,8–7,6 m/s): perinteinen harppova juoksu – takajalka ojentuu taakse kantapää ylhäällä,
  etureisi nousee korkealle (−1,14 rad), polvi koukistuu heilahduksessa, vartalo kallistuu eteen (+0,13), pomppu, kädet koukussa
  (kyynärpää −1,15) ja heiluvat laajemmin. Tahti 1,8 (ennen 1,9) × (1 − 0,28·runK); kävelyn heilahdus 0,82 (ennen 0,75). Nopeudet ennallaan.
- **Nuija** tarkistettu kuvilla: kahva kädessä, paksu pää eteen (sama suunta kuin kirveellä).

### v0.92 (harppovat hirviöt ja aseiden tönäisy – kohta 9)
- Kaksijalkaiset hirviöt (sammalhiisi, kalmo, kalmon ylimys, kivivartija, Suonäkki; myös ulottuvuusversiot, `MOBDEF.stride`): liike +10 %
  (`moveMob`), lyöntiulottuma +10 % (`range × 1,1`), askel ~40 % pidempi ja tahti hitaampi (`walkPh × 1,55` vs 2,2, heilahdus 0,98 vs 0,7,
  polvi 1,3 vs 0,9), vartalo keinuu sivuttain (±0,07 rad), pomppaa ja kumartuu eteen (jahdatessa 0,12 rad; `f.g.rotation.order='YXZ'`).
- **Aseiden tönäisy** `ITEMS.kb` (m/s; mobin vaimennus 6/s → matka ≈ kb/7,5 m mitattuna): nuija 14 (≈1,9 m, vahvin), rautakirves 6,5,
  hiidenmiekka 7, keihäs 6, muut 4–5,5. `damageMob(...,kb)`; isot olennot vastustavat (säde > 0,8 × 0,4, > 0,6 × 0,7), pomot eivät liiku.
  Tavaran tiedoissa rivi "Tönäisy X m" (≥ 10: "vahva").
- **Nuija** uudelleen mallinnettu mailamaiseksi: nuppi, käämitty kahva, tasaisesti paksuneva varsi, pyöreä pää, kaksi rautavannetta. (Varren kartio oli väärin päin – korjattu v1.06.)

### v0.91 (ulottuvuuksien mobien yksityiskohdat – kohta 8)
- `realmize(m,id)` (dungeons.js) kaikkiin ulottuvuuksissa syntyviin tavallisiin mobeihin (huoneet, pomon kutsumat, Kalmanpesä); ulkomaailman
  saman lajin mobit ennallaan, pomot ennallaan. **+10 % terveys** ja **lisäsaalis** `REALM_LOOT` (Routaluola luu 1–2 + rauta 0–1,
  Kalmankammio kupari 1–2 + luu 1–2, Aarnihauta pihka 1–2 + kupari 0–1).
- Koristeet: **Routaluola** huurrekuori, jääpuikot, jääpiikit päässä; **Kalmankammio** hautakaapu, pronssinen kaulakoru ja käsirenkaat,
  heiluva selkäriepu, ylimyksellä pronssikruunu ja viitta; **Aarnihauta** sammaltyynyt, hohtavat sienet, heiluvat köynnökset.
- **Silmät** (`animEyes`, ai.js animMob): pään kirkkaiden MeshBasic-silmien päälle additiivinen halo + ylöspäin lepattava liekinkieli
  ulottuvuuden värillä (sininen / oranssi / vihreä); epäsäännöllinen sykintä, jahdatessa 35 % kirkkaampi ja liekki korkeampi;
  räpäytys 3–8 s välein (0,13 s).

### v0.90 (painavat haarniskamallit – kohta 7)
- `buildArmor(f,id)` (models.js): haarniskan osat kiinnitetään hahmon nivelryhmiin (rig, olkavarret, kyynärvarret, reidet, sääret, pää), joten
  ne liikkuvat animaation mukana; vanhat osat poistetaan aina ensin (`f.armorParts`). Kypärä piilottaa hiukset (`f.hairTop`), parta jää.
  Kypärät ja huput ovat edestä avoimia (`cap` kupoli otsaan, `openShell`/`openRing` aukko eteen: huom. sylinterin kulma 0 = +z, pallon π/2 = +z).
  - **Nahkavaatteet:** nahkatakki nyöreineen, turkiskaulus, vyö, rannesuojat, säärisuojat, helmalevyt, edestä avoin huppu.
  - **Karhuntaljahaarniska** (uusi, työpenkki: 2 karhuntaljaa + 4 nahkaa, taso 4; arm 10, lämmin, ei hidasta): nahkasuojat + taljaviitta
    selässä, turkis olkapäillä ja karhun pää huppuna (kuono, korvat, hampaat).
  - **Kuparipanssari:** 6 suomuriviä, vyö + kultasolki, kerroksiset olkasuojat, helmalevyt, säärisuojat polvisuojineen, kartiokypärä,
    nenäsuoja ja poskisuojat.
  - **Rautapanssari:** rengaspaita, rintalevy, kaulasuoja, isot olkalevyt, helmalevyt, sääri-/polvisuojat, rannesuojat ja rautahanskat,
    kupolikypärä silmäsuojarenkain ja edestä avoin rengasverho.
  - **Hiidenpanssari:** tummat kivilevyt, turkoosina hehkuvat riimusaumat, piikkiolkasuojat, suljettu kivikypärä hehkuvalla visiirillä ja kruunupiikeillä.
- Alusvaatteen väri haarniskan mukaan (tumma alusasu).
- **Selkätavarat haarniskan päällä** (käyttäjän välikommentti): `ARMOR_BACK` (state.js) = mitattu selän ulkonema + 2 cm; kilpi, jousi ja
  työkalut siirtyvät `ch` ja vyön vasara `bt` verran taaksepäin (karhuntalja 15/10 cm, metallit 5–6,5/2,5 cm), ilman haarniskaa ennallaan.

### v0.89 (pomojen nerffaus – kohta 6)
- **Kalmanvartija** (`bossAI`): ryntäys 9–30 m:ssä 25 % (ennen 50 %) ja vähintään 8 s välein (`m.chargeT`), muuten kiven heitto
  (mitattu osuus ~13 %). Huitaisun ennakko 0,8 → 1,12 s, maahaniskun 1,1 → 1,54 s (+40 %), iskujen väli × 1,2.
- **Kiviä heittävät pomot** (Kalmanvartija + `kit` sisältää 'throw' eli Jäätär): kaikki hyökkäykset +10 % hitaammin (`BOSS_SLOW` 1,1:
  `a.t += dt/1,1`, `atkCd × 1,1`). Kivi (`throwRock`) lentää 30 % hitaammin: lentoaika 1,1 → 1,57 s (kohdetta kohti).
  Kokonaisuus: vartijan huitaisu osuu ~1,23 s:n kohdalla.
- **Alttari:** kun vartija vajoaa maahan, käytetyt hiidenkivet eivät palaa reppuun; alttari pysyy aktiivisena (`flags.altarSt`), siinä näkyy
  kolme hehkuvaa kiveä (`altarGems`, `syncAltar`) ja teksti "Hiidenkivet valmiina (3/3) – herätä vartija". Herätys ei vaadi uusia kiviä.

### v0.88 (harvinaiset pelottavat – kohta 5d, kohta 5 valmis)
- `def.stalk` + `stalkAI` (ai.js): huomatessaan pelaajan (aggro × 1,35 yöllä) jahtaa 30–60 s **eikä luovu** etäisyyden tai näköyhteyden
  katketessa; sitten poistuu 5 s poispäin (80 % juoksusta) ja unohtaa (2 s `forgetT`, jona ei huomaa). Uusi huomaaminen vaatii näköyhteyden
  ja aggro-etäisyyden. Lyönti poistumisen aikana suututtaa heti uudelleen. Ensimmäisellä huomaamisella viesti (`hello`), murina ja tärähdys.
  Aamulla katoaa, jos ei jahtaa ja on yli 45 m päässä.
- `spawnScary`: vain yöllä, 0,8 % per spawn-yritys (≈ kerran 5 min), 40–60 m päähän, enintään yksi kerrallaan, biomin mukaan `SCARY`:
  aarni → Hiidenkarhu/Hiidenhirvi, metsä → Hiidenkarhu/Kalmasusi, nummi → Hiidenhirvi/Kalmasusi, tunturi/rakka → Kalmasusi, suo → Suonäkki.
  - **Hiidenkarhu** 260 hp, isku 26, kb 18, lyö liikkeestä ja kaataa puita (kuten karhu), musta, hehkuvat punaiset silmät, luupiikit + sammal.
  - **Hiidenhirvi** 220 hp, juoksu 9, isku 22, kb 14, musta jättihirvi, vihreänhehkuiset silmät, sarvista nousee usvaa (`mist`). Saalis voi sisältää hiidenkiven.
  - **Kalmasusi** 140 hp, juoksu 9,5, isku 18, kalpea jättisusi kylkiluineen, siniset silmät; ilmestyessä ulvonta `howl` + viesti.
  - **Suonäkki** 160 hp, isku 20, tuli ×1,5, sammaloitunut pitkäkätinen olento (`figSuonakki`), nousee lätäköstä 2 s:ssa (`rise`, multaa).

### v0.87 (karhu – kohta 5c)
- **Karhu** (`MOBDEF.karhu`, temper `bear`): 120 hp (= 2 × pelaajan 60), juoksu 7,2 (× MOB_SPD ≈ 6,1 < pelaajan juoksu 8), isku 18, ulottuma 2,6,
  cd 0,65, wind 0,18, tönäisy kb 16 (≈ 3,5 m). Neutraali: murisee varoittavasti 14 m:ssä (12 s välein), hyökkää alle 8 m:ssä tai lyötynä.
  **Lyö liikkeestä** (`mobile`: iskun aikana nopeus 75 % juoksusta, ei pysähdystä, käpälänisku-animaatio). **Kaataa puita** (`fells`,
  `fellAhead`): jahdatessa 0,9 ja 1,8 m edessä olevat puut (ei aarnipuita) kaatuvat sivulle ja jäävät tukeiksi. **Palautuu** 5 %/s, jos ei lyöty
  60 s (`def.regen`; ohittaa yleisen 30 s säännön). Enintään yksi kerrallaan, ei aloitusalueelle päivällä. Korpimetsä, aarnimetsä, tunturi.
  Malli `bear` (makeAnimal): iso pää, pyöreät korvat, paksut jalat ja käpälät, lapojen kyttyrä.
- Saalis **Karhuntalja** + liha 4–6. Uusi rakennusosa **Karhuntaljamatto** (Kalusto, 1 talja). Haarniska taljasta → kohta 7.

### v0.86 (joskus vihaiset eläimet – kohta 5b)
- `temperAI` (ai.js, `MOBDEF.temper`), ai `neutral`. Vihaisena tavallinen jahti; rauhoittuu, kun pelaaja > aggro × 1,3 eikä lyöty 12 s:iin.
  Suuttuessa murina (`roar`, sävel lajin mukaan) + viesti (enint. 20 s välein).
  - **Hirvi** (70 hp, juoksu 7, isku 14, tönäisy `kb` 9): alle 6 m:ssä kerran per lähestyminen 35 % suuttuu ja ryntää, muuten pakenee
    (nollautuu yli 15 m:ssä). Metsä, suo, koivulehto. Saalis nahka 2–3, liha 3–4. Malli `elk`: lapiosarvet, roikkuva kuono, kaulaparta, kyttyrä.
  - **Ilves** (30 hp, 8,5, isku 10, cd 0,9): yöllä hyökkää, jos pelaajalla < 50 % terveyttä; muuten väistää alle 10 m:ssä. Metsä, kangas, rakka.
    Malli `lynx`: korvatupsut, poskiparta, täplät, töpöhäntä.
  - **Ahma** (28 hp, 6, isku 9): suuttuu nähdessään pelaajan, jolla on raakaa lihaa (`liha`). Tunturi, rakka. Malli `ahma`: matala, vaalea kylkijuova.
  - **Villikarjuemakko** (45 hp, isku 10, kb 5) + 2–4 **porsasta** (8 hp, pakenevat, seuraavat emoa yli 4 m:n päästä): emakko suuttuu, jos
    pelaaja on alle 7 m porsaasta. Niitty, metsä. Malli boar `sow` (ei torahampaita), porsaalla vaaleat raidat.
- **Tönäisy** `P.kbx/kbz` (player.js): erillinen impulssi, vaimenee e^(−4,5 t), matka ≈ kb / 4,5 m (hirvi 2 m). Tavallinen liikefysiikka ennallaan.

### v0.85 (uudet eläimet ja luonteet – päivityslista kohta 5a)
- Kohta 5 jaettu eriin: **5a** jänis, kettu, metso, poro + luonteet (TEHTY), **5b** hirvi, ilves, ahma, emakko porsaineen (joskus vihaiset),
  **5c** karhu, **5d** harvinaiset pelottavat: Hiidenkarhu, Hiidenhirvi, Kalmasusi, Suonäkki (käyttäjä valitsi kaikki).
- **Luonteet** `MOBDEF[x].per` (ai.js flee-haara): `scare` säikähdysetäisyyden kerroin, `freeze` jähmettyy ensin (s), `zig` siksak-pako
  (suunta 0,35–0,7 s välein ±1,1 rad), `fly` lehahtaa 14–24 m (kaari 2,5–4 m, `startFlee`/`flyMob`, ääni `flap`), `herd` lauma (25 m)
  pakenee samaan suuntaan, `curious` jää katsomaan (tila `watch`, alle 26 m näköyhteydellä), `safe` rauhoittumisetäisyys.
- **Metsäjänis** (8 hp, juoksu 9,5, scare 1,3, freeze 0,6 s, siksak, loikka-animaatio `hop`): niitty, koivulehto, tunturi, rakka.
  **Kettu** (16 hp, 8, scare 1,4, utelias): öisin niityllä/koivikossa/metsässä/kankaalla. **Metso** (10 hp, scare 0,55 → antaa tulla lähelle,
  lehahtaa; `makeBird`): metsä, koivulehto, kangas; saalis liha + **Metson sulka** 1–3. **Poro** (35 hp, 7,5, scare 0,75, lauma 3–5):
  tunturi, rakka, kivivuori, kangas.
- Mallit: `makeAnimal` kind `hare` (litteät pitkät mustakärkiset korvat, pitkät takakäpälät, valkoinen häntätupsu), `fox` (wolf + tuuhea
  valkokärkinen häntä, mustat sukat, vaalea rinta), `rein` (deer + taakse-eteen kaartuvat sarvet piikkeineen, vaalea kaulaharja).
- **Sulitetut nuolet** (puu 2, piikivi 2, sulka 1 → 15, taso 4): lento +12 %, vahinko +15 %, tuulen vaikutus puolet. `AMMO` =
  nuolet → sulkanuolet → tulinuolet.

### v0.84 (tuuli – päivityslista kohta 4)
- `WIND` + `updateWind` (environment.js), tila `flags.wind` (tallentuu). Suunta pysyy 2–6 min, kääntyy 40–90 s:ssa (smoothstep) uuteen
  arvottuun suuntaan enintään ±120°, lisäksi hidas ±8° huojunta. Nopeus säätyypin mukaan `WIND_RANGE` (selkeä 1–4, sumu 1–3, pilvi/tihku/
  lumi 3–7, sade 4–8, tuulinen 8–13, myrsky 15–22 m/s), tavoite vaihtuu 20–45 s välein, hidas siirtymä + puuskat (enint. +25 %).
- **Vaikutukset:** pilvet (maailma: `u.ox/u.oz` tuulen suuntaan, nopeus 1,2 + 0,55·m/s; kartan pilvikerrokset kertyvällä siirtymällä `mapCO`),
  puut (`treeMat`: vanha edestakainen heilunta säilyy + kallistus tuulen suuntaan `uWDir`/`uLean` = m/s / 22, instanssin kierto huomioitu,
  sykkivä puuska; pois kun "Puiden heilunta" pois), sade viistää ja ajautuu, savu ja kipinät ajautuvat (savu 0,32, kipinä 0,18 × m/s),
  nuolet (kiihtyvyys 0,08 × m/s → 13 m/s ≈ 0,5 m sivuttain 30 m:llä; ei luolastossa).
- **Näyttö:** isolla kartalla kompassi (P/I/E/L, nuoli = puhallussuunta) ja "Tuuli: lounaasta 6 m/s"; minikartan reunalla tuulinuoli sillä
  puolella, josta tuuli tulee, + m/s. Kohdan 15 ruoho käyttää samaa `SWAY.uWDir/uLean`-tuulta.

### v0.83 (vihollisten spawnaus – päivityslista kohta 2)
- `spawner`/`spawnSpot` (ai.js). **Yö:** 90 % syntyy 55–85 m päähän (ennen 38–68) ja vaeltaa omia reittejään; 10 % 20–30 m päähän,
  mieluiten puun tai kiven taakse pelaajasta katsottuna (`nodesNear`, 8 yritystä), muuten avoimelle. Lähelle syntyvä susi tulee yksin.
  **Aarnimetsä** vetää: yöllä muiden biomien ehdokas hyväksytään 55 %:lla, aarnimetsän aina; pelaajan ollessa aarnimetsässä tahti 1,5 s
  (muuten 2,5 s) ja raja 18 (muuten 14).
- **Päivä:** eläimet kuten ennen. Vihollisia enintään 2 (aarnimetsässä 3) ja vain `DAY_FOE_BIOMES`: korpimetsä, suo, kangas, nummi, aarni
  (metsä/suo/aarni: vihollisten osuus ×1,4). Muualla päivällä vain eläimiä.
- **Aarnimetsässä** viholliset (ja vihaiset neutraalit) liikkuvat 20 % nopeammin (`moveMob`, biomi tarkistetaan 1 s välein `m.aarni`).
  Aarnimetsään astuessa ilmoitus "Hirviöt ovat vihaisia Aarnimetsässä – ne liikkuvat täällä nopeammin." (enintään kerran minuutissa).
- Testattu 400 spawnauskierroksella: yö med. 68–71 m, lähelle 8–10 % (min 19 m); päivä max 2 vihollista (aarnin lähellä 3).
- Raunioiden/portaalien/arkkukivien 50 m suoja ja aloitusalueen päiväsuoja ennallaan.

### v0.82 (uudet biomit ja alueet – päivityslista kohta 3)
- **Uudet biomit** vievät tilaa metsältä ja niityltä (`biomeAt`, world.js); vuori, nummi, aarnimetsä ja ranta ennallaan, aloitusniitty pysyy:
  - `suo` **Upposuo**: matalat alueet (h < 4,2) kosteuskohinalla `fbm(.025)` > 0,6, järvien ympärillä kosteus +0,18. Tumma maa ja märät
    painanteet, lätäköt (`lampare`, deco), kelot, pienet koivut, puolukat. **Liike 15 % hitaampaa** (`P.zone==='suo'`, player.js).
  - `kangas` **Jäkäläkangas**: kuivat harjut h > 6 ja `fbm(.022)` > 0,58. Vaalea jäkälä, uusi puu **mänty** (`manty`: puu 4–6, pihka 0–2,
    korkeus 8,4 m), kivet, piikivi, vähän kuparia.
  - `koivu` **Koivulehto**: rengas aloitusniityn ympärillä (40–52 m) ja niityn/metsän raja (`meadowT`…+0,07). Koivuja, marjoja, sieniä.
  - `tunturi` **Tunturikangas**: rinne `mtnH−6`…`mtnH` (puurajan yläpuoli): kääpiökoivut, varvikko, marjat, kivet.
  - `rakka` **Rakka**: louhikko samassa vyöhykkeessä (`ridge(.035)` > 0,62): paljon lohkareita ja kuparisuonia.
- **Nimet** (`BIOMES`, world.js): Rantaniitty, Koivulehto, Korpimetsä, Upposuo, Jäkäläkangas, Aarnimetsä, Kalmanummi, Tunturikangas, Rakka,
  Kivivuori, Routahuiput (`zoneAt`: vuori yli 33 m), Hietaranta, Meri. Jokaisella: lämpö, vaarallisuus, eläimet, viholliset, resurssit, huomio.
- **Näkyvyys:** biomin nimi minikartan alla kellorivillä; repussa laatikko "Alue: …" (`renderBiome`) + löydetyt alueet x / 13.
- **Uusi alue löydetty** (`updateZone` 0,4 s välein, `flags.bio`): iso keskiteksti (häivytys sisään 1 s, näkyy 3 s, ulos 1,5 s), hiljainen
  kolmisointu `sfx('discover')` ja lokiviesti. Vain ensimmäisellä kerralla. Uusi peli: `bio={meadow:1}`; latauksessa nykyinen alue merkitään
  hiljaa (`zoneQuiet`).
- `SPAWN`-taulut uusille biomeille (kohta 2 säätää päivä/yö-jakauman).
- **Tallennus v9:** solmujen numerointi muuttui → v < 9 kaadettujen/siirrettyjen puiden lista ohitetaan (puut ovat taas pystyssä).
- Jakauma kartalla 0 (maa-alasta): korpimetsä 28 %, aarni 11 %, huiput 11 %, nummi 10 %, kivivuori 8 %, niitty 7 %, koivulehto 6 %,
  kangas 6 %, ranta 5 %, suo 5 %, tunturi 2 %, rakka 1,5 %.

### v0.81 (eläinmallien liitokset – päivityslista kohta 1)
- `makeAnimal`: jalan nivel on rungon sisällä (`by − 0,1·s`, ennen `lh` eli rungon alapuolella → peuralla näkyvä rako). Jokaisen jalan
  yläpäässä lihaksikas lapa (edessä) / reisi (takana, `rump`-väri), joka sulautuu kylkeen. Polven korkeus maasta ennallaan (`lh/2`).
- Kaula lasketaan rinnasta pään tyveen (pituus ja kulma `atan2`), ennen kiinteä 0,42 m putki → peuran pää leijui 0,2 m irti.
- Tarkastettu kuvin: peura, villikarju, harmaasusi, routasusi (edestä, sivulta, takaa, kävelyasento).

### v0.80 (kuoleman ruutu)
- Kuollessa kaikki valikot sulkeutuvat heti ja uudelleen ruudun ilmestyessä (`closeAllForDeath`, player.js): reppu, rakennus, kartta,
  arkku, edistyminen, loki, DEV, päävalikko, asetukset ja näppäinikkuna. Vain "Kaaduit"-ruutu jää. Kuolinanimaation aikana (1,4 s)
  näppäimet eivät avaa valikoita eikä Esc avaa päävalikkoa (`P.dead`-ehto `togglePanel`/`pauseGame`/keydown).
- Kuoleman ruudulla **Enter** (tai Numpad Enter) herättää hiiren lisäksi; hiiren kursori näkyy ruudulla (`#deadS{cursor:default}`).
  `respawn()` toimii vain tilassa `dead` (ei tuplaherätystä).

### v0.79 (rakennusnäppäimet vain rakennettaessa)
- R, Shift+R, G, H, Q ja Z toimivat ja antavat ilmoituksen vain rakennustilassa (`isBuilding()`, building.js: vasara kädessä **ja**
  rakennusosa valittuna). Ennen Shift+R ilmoitti "Asento vaihtuu…" ilman vasaraakin, ja G/H ilmoittivat pelkällä vasaralla.

### v0.78 (DEV: kartan paljastus)
- DEV-valikkoon (Ä) rivi **Kartta → Paljasta kartta ja kohteet** (`devRevealMap`, ui.js): `explored` täyteen (pilviverho pois koko kartalta,
  tallentuu) ja kaikki nimetyt `LOC`-paikat `flags.disc`:iin (rauniot, portaalit, kummut, riimukivet, arvotut paikat). `resetFog` tyhjentää
  sumukankaan suoraan, kun kaikki on paljastettu (ei 90 000 gradienttia latauksessa).

### v0.77 (DEV: V-nopeus ja Ä-valikko)
- DEV-tilan 10× nopeus näppäimeen **V** (ennen vasen Alt). **Ä** (`Quote`) avaa DEV-valikon (`#devP`, `renderDev`): sää (kaikki `WEATHERS`,
  pysyy 10 min), kellonaika (liukusäädin + aamu/päivä/ilta/yö), terveys ja kylläisyys liukusäätimillä; E/Ä/✕ sulkee. DEV-merkki ruudun yläreunaan.

### v0.76 (ammusten järjestys)
- Ammukset listassa `AMMO` heikoimmasta parhaaseen (piikivinuolet → tulinuolet → tulevat). Ilman valintaa jousi käyttää heikointa jota on;
  valittu ammus ensin ja sen loputtua taas heikoimmasta. Valitun napin uusi painallus palauttaa automaattiseen. Ominaisuuslistassa "Ammus".

### v0.75 (pomot, alttari, reppu ja arkut, tuli, tulinuolet)
- **Isot pomot eivät parane:** Kalmanvartija (ennen +30 hp/s pelaajan kuoltua) ja ulottuvuuksien pomot (+40 hp/s) eivät enää palauta
  terveyttä. Ulottuvuuspomon terveys säilyy poistuttaessa (`flags.rbHp[ulottuvuus]`), Kalmanvartijan maahan vajotessa (`flags.bossHp`).
- **Alttarin hiidenkivet eivät katoa:** kun vartija vajoaa takaisin (pelaaja > 90 m tai luolastossa), kivet jäävät alttarille pysyvästi
  (`flags.altarSt`) eikä niitä pudoteta maahan katoaviksi esineiksi; uusi herätys alttarilta ilman uusia kiviä, terveys säilyy.
- **Valikot:** E sulkee avoimen valikon. Repussa: napsautus valitsee, toinen napsautus toiseen paikkaan siirtää/vaihtaa paikat (sama esine
  pinoutuu), saman paikan napsautus poistaa valinnan; hiiren oikea puolittaa pinon tyhjään paikkaan; kaksoisnapsautus käyttää;
  **Q** pudottaa valitusta yhden, **Shift+Q** koko pinon. Arkut ja löydetyt säiliöt: napsautus valitsee esineen (arkusta tai repusta) ja
  seuraava napsautus siirtää/vaihtaa sen valittuun paikkaan; **Shift+napsautus** siirtää heti toiselle puolelle; oikea puolittaa repussa.
- **Tuli (uusi fysiikka):** kädessä palava soihtu sytyttää lyödyn mobin/eläimen; palaa satunnaisesti 5–10 s, 5 hp/s (palkki näkyy,
  liekit ja kipinät mobissa). Sade (> 0,5) tai vesi (mobi y < −0,9) sammuttaa heti. Palava eläin pakenee (lyöty-tila).
- **Tulinuolet** (uusi esine, `tulinuolet`): puu 2 + piikivi 2 + pihka 1 → 15 (työpenkki, taso 3, kuten piikivinuolet + pihka).
  Liekki kärjessä, osuma sytyttää kohteen samoin kuin soihtu. Ammuksen valinta repusta: "Käytä ammuksena" (`flags.ammo`);
  jos valittua ei ole, käytetään toista.
- **DEV-nopeus** vasempaan Altiin (ennen Ö); Alt ei avaa selaimen valikkoa.

### v0.74 (⚠ väliaikainen kehitystila)
- `const DEV=true` (core.js) – käyttäjän pyynnöstä testailua varten: kestävyys ei kulu, korkein taso (kaikki ohjeet auki), ei painorajaa
  (ei ylikuormitusta), **Ö pohjassa (näppäinkoodi `Semicolon`) liike 10× nopeampi**, vasemmassa alakulmassa merkki "DEV-tila".
  Kytkennät: player.js (`over`, kestävyys, nopeus), environment.js (ylikuormitusmerkki), progress.js (`lvlInfo`), ui.js (merkki).
  **Poista ennen julkaisua: `DEV=false`** (muu peli ennallaan, tallennusmuoto ei muutu).

### v0.73 (mobien terveyspalkit)
- **Palkki ja pääkallot korkeammalle:** palkin korkeus lasketaan mallin todellisesta korkeudesta (`m.barH`, rajauslaatikko kerran mobia kohden)
  + 0,45 m – ennen `r × 2,8 + 0,8`, joka osui uusien mallien päähän/sarviin. Pääkallot nimen yläpuolelle (ennen palkin alla).
- **Näkyy vasta tarkasti katsottaessa:** katseen ja mobin keskikohdan välinen kulma ≤ ~11° (vahvat ☠≥3: ~9°), ennen 22° / 18°.
  Etäisyysrajat ennallaan (12 m, vahvat 70 m); lyöty mobi näkyy 10 s katseesta riippumatta.

### v0.72 (vasara vyölle, luonnolliset lyönnit ilman läpimenoa, napavektori-IK, erä 45: eläimet)
- **Vasara vyöllä takana:** kun vasara ei ole kädessä, se roikkuu vyön yläreunasta selän puolella (ripustus y 0,94, z −0,24): pää vyön päällä
  selän suuntaisesti (90° pystyakselin ympäri aiemmasta, jolloin pää sojotti taaksepäin), varsi alas. Heiluu askelten tahdissa ja kallistuu
  juostessa taaksepäin (`backHang`, aina ≥ 0 eli ei vartalon sisään). Muu työkalu/ase näkyy selässä kuten ennen.
- **Lyöntianimaatio uusittu:** avainasennot [olka rx, rz, kyynärpää] nosto W → osuma H → loppuliike E → lepo (`swingPose`). Vuorotellen
  pään yli → alas oikealle eteen ja oikean olan yli → alas vartalon eteen; kahden käden nosto pään yläpuolella edessä (ei pään takana).
  Loppuliike nopeutui (palautus 6 → 13 /s) ja laskeutuu vartalon eteen.
- **Kädet eivät mene vartalon läpi:** `armClear` tarkistaa kämmenen ja kyynärpään vartaloellipsiä vasten (x 0,27, z 0,16, korkeus 0,78–1,55 m)
  ja nostaa olkaa eteen (vaakatasossa ulospäin) kunnes ulkona. Mittaus: kirves ja nuija molempiin suuntiin, 0 läpimenoa (ennen kirveen
  loppuliikkeessä molemmat kädet vatsan sisällä).
- **IK napavektorilla (`armIK(arm,elbow,T,w,pole)`):** kyynärpää osoittaa luonnolliseen suuntaan (oletus alas-ulos), olan asento kantavektoreista
  (kvaternio). Vanha rx/rz-IK jätti vasemman kyynärpään rinnan sisään kirveen nostossa. Vedossa oikea kyynärpää taakse-ulos.
- **Eläimet (erä 45, `makeAnimal`):** peura, villikarju, harmaasusi ja routasusi pelaajahahmon tyyliin – rinta/keskivartalo/lantio, vaaleampi
  vatsa, kaula, kallo ja kuono, silmät, korvat, nivelletyt jalat (reisi, polvi, sääri, kavio/tassu), häntä. Peura: haarautuvat sarvet, valkoinen
  peili ja häntä, täplät. Karju: harjas, kärsälevy ja torahampaat. Susi: turkkikaulus, tuuhea häntä tummalla kärjellä. Routasusi: jääpiikit
  selässä. Animaatio: polvet koukistuvat askeleissa, häntä heiluu (jahdissa nopeammin).

### v0.71 (erä 44: pomot ja humanoidit yksityiskohtaisiksi; äänet ja koivu)
- **Uusi `makeHumanoid` (models.js):** kaksijalkainen pelaajahahmon tyyliin – pyöristetyt raajat, nivelpallot, kyynärpää- ja polvinivel,
  kämmenet peukaloineen, jalkaterät, kaula ja pallopää; luurankotila (`skel`: selkäranka, kaarevat kylkiluut, lantio) ja kivitila (`flat`).
  Rajapinta kuten `makeBiped`, joten tekoälyn animaatiot toimivat; `torso`/`head` ovat skaalaamattomia ryhmiä. Animaatio (`animMob`):
  polvi koukistuu taakse jäävässä jalassa, kyynärpäät koukussa, viitat ja rievut heiluvat (`f.sway`).
- **Kalmanvartija** (`figGolem(3.1,true)`): lohkareista koottu kivijätti – rinta- ja selkälohkareet, hehkuvat riimuhalkeamat rinnassa ja
  käsivarsissa, sammaloituneet olkalohkareet piikkeineen, kivinyrkit, polvilohkareet, kivilaattalannevaate, kulmakaari ja hehkuva suu,
  7-piikkinen kivikruunu, selässä riimumonoliitti. **Kivivartija** samalla rungolla (s 1,3, ilman monoliittia).
- **Kalmon ylimys** (`figYlimys`): luurankoaatelinen – kallo silmäkuopissa liekkisilmät, nenäaukko, leuka ja hampaat, pronssikruunu
  punaisin kivin, ruostunut olkapanssari, tabardi, vyö kallosoljella, heiluva repaleinen viitta, pitkä ruostunut miekka.
- **Kalmo** (`figKalmo`): luurankosoturi, syaanit silmät, riepulannevaate (heiluu), olkalevy, ruostunut kirves.
- **Sammalhiisi** (`figHiisi`): iso pää, suippokorvat, kyömynenä, suu kulmahampain, oksasarvet, sammaltupsut, lehtihame, piikkinuija.
- **Ulottuvuuksien pomot** (Jäätär, Kalmaherra, Aarnihirviö): runko vaihdettu `makeHumanoid`:iin (nivelet, pyöreät raajat); omat
  yksityiskohdat ennallaan. Täysi uudelleensuunnittelu ideajonossa (erä 44b).
- Mobin materiaalikloonit jaetaan saman mobin sisällä (yksityiskohtaisissa malleissa 8–13 materiaalia 50–96 osalle).
- **Äänet uudelleen (käyttäjän toive):** puun ja tukin jokainen isku on sama kirveenisku (sävel vaihtelee ±3,5 %). Pystypuun viimeinen isku
  lähes sama, vain hiljainen ritinä; kaatunut puu tömähtää tummasti (`thud`). Tukin viimeinen isku = sama isku + pehmeä tumma tömähdys.
  Kiven viimeinen isku = sama hakkuääni + pehmeä tumma murtuminen.
- **Koivun mustat täplät heiluvat rungon mukana:** runko jaettu 12 korkeussegmenttiin (huojunta ei ole lineaarinen korkeuden suhteen).

### v0.70 (korjauksia: varjojen jähmettyminen, hiipiminen, korjausmuistio, ominaisuustarkistus)
- **Varjot jähmettyivät:** automaattisen laadun tasolla 3 (tai tulien varjot pois) pistevalojen varjokarttoja ei enää päivitetty, mutta
  valot heittivät varjoa vanhasta kartasta. Nyt `setQuality` kytkee `castShadow`:n samalla pois/päälle. Kaukana tulesta varjojen
  päivitysväli 60/120 → 12/30 kehystä (pimeä/päivä).
- **Eläimet säikähtivät kyykyssä:** kyykyssä paikallaan ei huomata; hiipiessä 1,5 m (eläin katsoo kohti) tai 0,9 m (selin). Ennen 3,5 m ja
  alle 4 m aina, jolloin hiiviskelyisku ei koskaan ylettynyt. Kävely 7 m / juoksu 16 m ennallaan.
- **Uusi `docs/KORJAUKSET.md`:** toistuvat viat, syyt ja korjaukset koodinpätkineen + pakolliset tarkistukset.
- **Uusi `tools/tarkistus.mjs`:** 39 ominaisuuden regressiotesti (G-tilat, 3D-hila, H, reunakohdistus, kartat, ulottuvuudet, tehtävät,
  asetukset, puut, myrsky, soihtu, kartta, päivitykset, ehdotukset, haku, IK, jousi, Kalmanpesä, löydetyt arkut, varjot, hiipiminen…).

### v0.69 (korjauksia: 3D-hila, löydetyt arkut, haku, tukin ääni, ominaisuustarkistus)
- **3D-ruudukko näkyväksi:** 3D-tila oli koodissa, mutta pystyruudukko oli niin haalea (opasiteetti 0,28, yksi kameraa kohti käännetty
  taso), ettei sitä erottanut. Nyt `gridV` on oikea 3D-hila: pystytolpat jokaisessa ruudukon kulmassa (7 × 7, kaksi kerrosta korkeita) ja
  vaakaruudukot puolen kerroksen välein (WH/2) kahteen kerrokseen, opasiteetti 0,5. Seuraavan kerroksen ruudukko 0,3 → 0,45.
- **Löydetyt arkut, kirstut ja tynnyrit avautuvat arkkuikkunaan** kuten omat arkut (ulottuvuuksien arkut, hautakirstut ja tynnyrit,
  Hautakummun kirstut ja tynnyrit, raunioiden aarrearkut, löytöpaikkojen arkut). Sisältö luodaan ensimmäisellä avauksella saalistaulukosta
  ja tallentuu `flags.fc[avain]`; esineitä voi ottaa ja jättää. Vanhassa tallennuksessa jo avattu paikka on tyhjä (saalis annettiin jo).
  Ensimmäisen avauksen vaikutukset (XP, vartijaviesti, kannen avaus, tehtäväliput) säilyvät. Ei laajennusnappia löydetyissä.
- **Haku:** `body{user-select:none}` periytyi hakukenttään, mikä estää kirjoittamisen esim. Safarissa → hakukentille `user-select:text`.
- **Tukin viimeinen isku** tummemmaksi: matala halkeava rusahdus, puun repeämisen jyrinä ja raskas tömähdys (ei kirkasta napsahdusta).
  Pystypuun viimeiseen iskuun lisätty selkeämpi ritinä.
- **Korjaus:** tynnyrin kannen tila luettiin latauksessa ennen kuin `flags` oli olemassa (kaatoi skriptin) → luetaan laiskasti.
- **Ominaisuustarkistus:** kaikki muistioissa mainitut tunnisteet tarkistettu koodia vasten (puuttuvat olivat vain vanhoja nimiä:
  `palkki_iso` → `palkki2`, `gripWithLeft` → `armIK`, `KEYLIST` → `ACTIONS`/`BIND`, ukkosen ääni poistettu tarkoituksella v0.36) ja
  34 keskeistä ominaisuutta testattu pelissä (G-tilat, H-tila, reunakohdistus, kartat, ulottuvuudet, tehtävät, asetukset, puut, myrskyt,
  soihtu, kartta, päivitykset, ehdotukset, haku, IK, Kalmanpesä, arkut ym.): kaikki toiminnassa.

### v0.68 (erä 43: kirveen ote, jousi, Kalmanpesän murskaus, äänet)
- **Kahden nivelen IK (`armIK`, player.js):** käsivarsi (olka rx/rz) ja kyynärpää lasketaan niin, että kämmen osuu annettuun pisteeseen
  (olkavarsi 0,35 m, kyynärvarsi 0,33 m; ratkaisu ja kaavat funktion kommentissa). Korvaa vanhan `gripAngles`-suuntauksen, joka ei
  huomioinut kyynärpään taivutusta.
- **Kirveen ote:** kahden käden iskussa vasen käsi tarttuu varteen kohtaan, joka on lähimpänä vasenta olkaa (0,11–0,42 m oikeasta kädestä,
  kädet eivät mene päällekkäin). Jos oikea käsi on yli 0,58 m vasemmasta olasta, se tuodaan keskilinjaa kohti (IK), jotta ote ylettyy.
  Kahden käden nosto matalampi ja kapeampi (−2,25 / sivukulma × 0,55). Testi: käsi on 0,01–0,02 m varresta koko iskun ajan.
  Ote pehmenee sisään/ulos (`P.gripK`).
- **Jousi oikein päin:** jousen malli oli käännetty 180°, joten kaari osoitti ampujaan ja jänne venyi eteenpäin. Kääntö poistettu: selkä
  eteenpäin, jänne ja nuoli vedetään ampujaa kohti. Jousi pysyy pystyssä myös kyynärpään taivutuksella. Vedossa jousikäsi suoraan eteen
  hieman sisäänpäin (rz −0,3) ja **vetokäsi IK:lla jänteelle** nuolen kannan kohdalle (leuan korkeus) (`P.drawK`).
- **Kalmanpesä tuhottavissa hakulla:** kestävyys 240 (`SPW_HP`), vahinko = louhintateho (9 + 3 × hakun taso, laatu +25 %/★);
  kivihakulla 20 iskua. Muut aseet: "Kalmanpesän voi murskata vain hakulla." Isku näyttää jäljellä olevan prosentin. Tuhottuna pesä,
  törmäys ja hehku poistuvat, tilalle rauniot (kivet ja luut), saalis 4 luunsirua + 4 kiveä (+ Kalmankammiossa 3 kuparia, Aarnihaudassa
  1 hiidenkivi), 40 XP. Tila tallentuu `flags.sd[ulottuvuus]` (ei tallennusversion muutosta: vanhoissa ei ole kenttää).
- **Äänet:** `sfx(nimi, sävel, voimakkuus)`; jokainen soitto vaihtelee sävelkorkeutta satunnaisesti ±3,5 %. Uudet äänet: `chopFinal`
  (viimeinen isku ennen rungon katkeamista, hieman kimeämpi + ritinä), `chopLog` (tukin hakkuu, ontompi), `logBreak` (tukki katkeaa),
  `thud` (kaatunut puu osuu maahan: matala jytinä, sävel puun koon mukaan, voimakkuus etäisyyden mukaan), `rockBreak` (kivi hajoaa),
  `crumble` (kivirakenne tai Kalmanpesä murtuu), `woodBreak` (puurakenne hajoaa tai puretaan).

### v0.67 (erä 42: ehdotukset ja haku)
- **Ehdotukset-välilehti** on oletuksena ensimmäinen sekä rakennusvalikossa (B) että valmistuksessa (reppu), Alkupeli toisena.
  - Valmistus (`suggestCrafts`, enintään 8): avoimet ja tunnetut ohjeet pisteytetään. Aineet valmiina +4 (työpiste puuttuu +2,5,
    muuten osuus aineista ×2); varuste jota ei vielä ole +3 tai parempi kuin paras omistettu samaa ryhmää +3, huonompi/sama −8
    (ryhmät `gearKey`: kirveet hakkuun, hakut louhinnan, aseet vahingon, haarniskat suojan, kilvet torjunnan mukaan);
    nuolet jos jousi ja alle 20 nuolta; soihtu jos ei ole; ruoka nälkäisenä. Pelin vaihe: + 0,5 × min(ohjeen taso, pelaajan taso).
    Kynnys 2,5. Jokaisessa rivissä syy keltaisella (esim. "Parempi kuin nykyinen · Aineet valmiina").
  - Rakennus (`suggestBuilds`, enintään 10): työpenkki ensin (+10), nuotio (+6), sänky (+5), perussuoja lattia/seinä/ovi/katto
    kun seiniä ja lattioita alle 12 (+4), arkku kun reppu yli 60 % täynnä (+4), sulatin kun repussa malmia (+7), ahjo kun kuparia (+6),
    kiviseinä/-lattia kun kiveä ≥ 30 ja talo pystyssä (+3); varaa rakentaa +2, puuttuvat aineet −1; muuten uusi osa jota on varaa
    rakentaa (talon jälkeen). Syy näkyy kortissa.
- **Haku:** hakukenttä kummassakin valikossa (`#buildSearch`, `#craftSearch`). Hakee kaikista välilehdistä nimen osalla, kirjainkoko
  ja tarkkeet ohitetaan (`fold`). Esc tyhjentää / poistuu kentästä. Pelin näppäimet eivät toimi kenttään kirjoitettaessa.

### v0.66 (erä 39: tavarat ja päivitykset)
- **Päivityksen esikatselu:** kaikki päivitykset (tavaran ★, reppu, arkut ja tynnyrit) avaavat ensin alle laatikon "Päivitys ★1 → ★2",
  jossa muuttuvat ominaisuudet (nyt → uusi, vihreällä) ja hinta (punainen = puuttuu). Vasta laatikon **Päivitä nyt** tekee päivityksen.
  Uusi painallus (Piilota), toisen tavaran valinta tai paneelin sulkeminen sulkee esikatselun (`upPrev`, `upPreviewHTML`, `upBtn`).
- **Ominaisuudet repussa:** tietopaneelissa tavaran nimi isolla (Uncial Antiqua 26 px) ja kaikki ominaisuudet taulukkona (`itemProps(s,q)`):
  taso, vahinko, tyyppi, kestävyys/isku, hakkuu- ja louhintateho, ulottuvuus, jousen jännitysaika ja nuolen nopeus, torjunta,
  suoja ja vahingon vähennys, soihdun palamisaika max / jäljellä / tila, ruoan arvot, polttoarvo, paino ja määrä. Sama funktio laskee
  päivityksen vertailun.
- **Käsisoihtu ★:** täysi palamisaika `torchMax(s)` = 120 s × (1 + 0,5 × (★ − 1)) → 120 / 180 / 240 s. Päivitys lisää myös jäljellä olevaa
  aikaa erotuksen verran. Seisova soihtu ennallaan.
- **Korjaus:** soihdun polttoaine ja sytytystila säilyvät arkun kautta siirrettäessä (ennen soihtu täyttyi arkussa käyttämällä).

### v0.65 (yleinen reunakohdistus kaikille osille)
- **`smartSnap` korvaa vanhan `edgeSnap`:in.** Toimii kaikille osien muodoille (seinät, palkit, pylväät, lattiat, katot, kalusteet,
  työpisteet) ja kaikissa G-tiloissa paitsi *vapaa*. Kohteen muoto = sen törmäyslaatikoiden yhteinen rajaus (`unionBox(worldBoxes)`).
- **Alueet osumakohdan mukaan:**
  - **Yläosa** (yläpinta tai sivun ylin kaista: 30 % korkeudesta, 0,12–0,5 m) → uusi osa kohteen **päälle**. Suunta keskelle, reunalle
    tai kulmaan: yläpinnalla osumakohdasta (keskialue 35 %), sivulta katsottuna katsottu sivu + vasen/oikea yläkulma (sivun uloimmat 30 %).
    Näin jokaisessa osassa on 4 sivua ja ylhäältä katsottuna 8 suuntaa (sivut + kulmat) + keskikohta.
  - **Pääty** (pitkän ohuen osan, kuten seinän tai palkin, päätypinta tai sivun uloin 15 %) → seinä/palkki jatkuu samaan linjaan.
  - **Sivun keski** (vain reuna-tilassa) → viereen ulospäin; ohut osa (seinä, pylväs) asettuu ison kohteen reunalinjalle.
- **Sijoitus akseleittain kokoeron mukaan** (ohut = alle 0,4 m, `THIN`): molemmat ohuita → keskitetty (pylväs pylvään päälle);
  ohut kohde isomman osan alla → kohteen keskilinja osan reunalle (lattia seinän/pylvään päälle katsotulle puolelle); ohut osa
  isomman päällä → kohteen reunalle/kulmaan (pylväs palkin päähän, seinä lattian reunalle); samankokoiset → reunat tasan
  (puoliseinä seinän päällä katsottuun yläkulmaan).
- **Ruudukkoviivasääntö:** lattia/katto ohuen kohteen päällä seuraa lähimmän lattian ruudukkoa (`gridOrigin`). Ruudukon kulmassa
  oleva pylväs → lattia katsottuun kulmaruutuun; ruudukkoviivalla (kahden ruudun välissä) oleva pylväs → katsottu ruutu.
- **Kierto:** seinä/palkki seinän päälle tai jatkoksi samaan suuntaan; muuten katsotun reunan suuntaisesti (pylvään +x-sivun yläreuna →
  palkki z-suuntaan, kulmasta katsottuna palkin pää pylvään kohdalle). Seinä lattian keskelle → lähimmälle reunalle.
- **Korkeus:** päälle = kohteen yläpinta (lattia: yläpinta tasan tuen yläpinnan kanssa); viereen = sama pohjataso (lattian kohdalla
  sen yläpinta). 3D-/pystytilassa reunakohdistuksen korkeutta ei pyöristetä, Q/Z-nosto toimii yhä.
- **Ruudukkotiloissa:** lattioiden yläpinta ja sivujen keskiosat jätetään tavalliselle ruudukolle; ei-ohuilla kohteilla (työpenkki)
  lattia pysyy ruudussa. Ohitetaan: vinossa (45°) olevat kohteet, katot, portaat ja tikkaat.

### Dokumentaatio (v0.64 jälkeen)
- Uusi `docs/OMINAISUUDET.md`: kaikki pelin järjestelmät, säännöt ja fysiikan arvot yhdessä viiteoppaassa (maailma, liikkuminen,
  selviytyminen, keräily ja puut, valmistus, rakentaminen ja kohdistus, tuli ja valo, taistelu, viholliset, pomot, luolastot,
  tarina, sää, kartta, asetukset, tallennus). "Peli lyhyesti" ja tasapainoarvot päivitetty.

### v0.64 (rakennuskohdistus, ähky, auringon hehku, koivun oksat näkyvämmiksi)
- **G-kohdistustilat:** ruudukko (G = 2,5 m), **1 m** (kaikki osat 1 m välein, 1 m ruudukko näkyy), puoli, **3D** (vaakaruudukko +
  pystyruudukko: pystyviivat G välein, vaakaviivat WH/2 välein kameraa kohti käännettynä, korkeus kohdistuu WH/4 portain, Q/Z
  nostaa/laskee, seuraava kerros näkyy), vapaa, reuna. **Korjaus:** ruudukkotiloissa myös "vapaat" osat (pylväät, huonekalut,
  soihdut, työpisteet) kohdistuvat: pylväät ruudun kulmiin, muut ruudun keskelle (ennen ne ohittivat ruudukon 0,25 m tarkkuudella).
- **Reunajatko seinän yläkulmasta:** kun katse osuu seinän ylimpään 0,5 m:iin (ei yläpintaan), haamu ehdottaa uutta seinää
  päälle jatkoksi (korkeus = seinän korkeus, myös puoli- ja neljäsosaseinät `dim`); muualta sivulle jatkoksi kuten ennen.
- **Ähky (vatsakipu) vasta kun palkki on jo täynnä:** syöminen ei enää estynyt 96 %:ssa eikä palkin täyttyminen aiheuta ähkyä;
  ähky tulee vain jos kylläisyys on jo ≥ 99 ja syö silti (ei raakaa eikä tehoruokaa). Kesto 75 → 52 s (−30 %).
- **Auringon hehku pyöreäksi:** neliö auringon ympärillä johtui auringonsäteiden pitkistä tasoista, joiden päät näkyivät neliönä
  aurinkoon katsottaessa. Säteet häivytetään nyt kun katse osoittaa aurinkoa kohti, ja auringon ympärillä on pehmeä pyöreä
  hehku (`sunGlow`, additiivinen säteittäinen sprite; himmenee pilvissä ja synkässä säässä, voimistuu matalalla auringolla).
- **Koivun oksat** pidemmiksi, paksummiksi ja matalammalle (7 oksaa), jotta ne erottuvat latvuksen alta.

### v0.63 (erä 35: myrskyn puut, koivun oksat, nopeudet, soihtu, salama, leijuvat luut)
- **Myrsky kaataa puita noin 5 s välein** (4–6 s, `stormT`) satunnaisesta puusta 9–100 m päässä pelaajasta (ei aarnipuita eikä
  rakennusalueelta, `nearBase`). Kaatuminen on normaali `fallTree` (murskaa alle jäävän, oksat, tukit/tavarat, tärähdys lähellä).
  Viesti "Myrsky kaataa puita!" enintään 30 s välein ja vain jos puu kaatui alle 40 m päässä. Aiemmin vain 12 % salamoista kaatoi
  puun alle 40 m säteellä.
- **Koivun oksat näkyvät pystypuussa:** `TREE_BR.koivu` (6 oksaa: korkeus, kulma, pituus, kallistus) + `brParts()` rakentaa ne koivun
  geometriaan (resources.js). Kaatuva koivu käyttää runkoa ilman oksia (`NGEO_FALL.koivu`) ja samat oksat erillisinä, jotka irtoavat
  kaatuessa (sama asettelu, koko ja puun kierto `n.rot`). Kaatuva puu kääntyy nyt samaan asentoon kuin pystypuu (`m.rotation.y=n.rot`).
- **Vihollisten ja eläinten nopeus −15 %** (`MOB_SPD=.85` `moveMob`issa, koskee kaikkea liikettä myös pomojen rynnäkköä).
- **Käsisoihtu palaa 2× kauemmin:** `TORCH_T` 60 → 120 s, pihka lisää 60 s (ennen 30 s).
- **Salaman välähdys kevyemmäksi:** `flash` 1 → 0,45 ja häipyy nopeammin; taivaan, auringon, hemi- ja ympäristövalon lisäys pienempi.
- **Leijuvat kallot korjattu:** Hautakummun portin kalloja pinottiin korkeutta kasvattaen (k·0,13 m), vaikka paikat arvottiin eri
  kohtiin → leijuivat. Nyt jokainen kallo on maassa omassa kohdassaan (`terrainH`).

### v0.62 (korjaus: haamupuut latauksen jälkeen)
- **Uudelleen kasvaneen puun läpi pystyi kävelemään eikä sitä voinut hakata.** Syy: uusiutuva puu siirtyy enintään 5 m alkuperäisestä
  paikastaan; tallennus muistaa siirron (`moved`), mutta latauksessa `moveNode` siirsi vain törmäyksen, hakkuukohteen ja korkeuden,
  ei puun kuvaa (InstancedMesh-matriisi jäi alkuperäiseen paikkaan). Näkyvä puu oli siis haamu ja oikea puu näkymätön 2–5 m päässä.
  Nyt `moveNode` päivittää myös kuvan (`setNodeMatrix`), kun puu on elossa. Testattu: kuva = puun paikka latauksen jälkeen.

### v0.61 (kartan merkit vain paljastetulla alueella)
- Löydetyn paikan merkki (◆ + nimi) näkyy kartalla ja minikartalla vain, jos sen kohta on paljastettu (pelaaja on käynyt ~12 m
  säteellä, `isExplored`, ui.js). Riimukivi tai tavoite voi edelleen kertoa paikan (`flags.disc`), jolloin suunta ja etäisyys näkyvät
  tehtävässä, mutta merkki pysyy pilviverhon takana, kunnes alue on tutkittu.

### v0.60 (puun kaatuminen ja minikartan zoom)
- **Oksat irtoavat jo kaatumisen aikana:** jokaisella oksalla oma irtoamishetki 30–90 % kaatumisesta (`b.userData.det`), loput maahan
  osuessa. Irronnut oksa saa alkunopeuden kaatumissuuntaan, pyörähtää ilmassa, jää maahan ja vajoaa (`dropBranch(b,ivx,ivz)`).
  Kuusessa 5 neulasoksaa (kartiot), **koivussa 6 tummaa oksaa lehvästöineen** (`BRANCH_C.koivu`, aiemmin valkoiset ohuet oksat
  eivät erottuneet), aarnipuussa 7 isoa.
- **Pieni puu (koko < `SMALL_TREE` 0,8) muuttuu suoraan tavaroiksi** maahan osuessaan: puu (`drops`, vähintään 1) + pihka ym.
  kaatumislinjalle, ei tukkeja; puusäleitä pöllähtää. Isommat puut jättävät tukit kuten ennen.
- **Minikartan zoom:** koodissa ei löytynyt vikaa (N vaihtaa 60 → 35 → 110 m testissä). Varmuudeksi: zoomitaso ja näppäin näkyvät
  aina minikartan alareunassa, minikarttaa voi napsauttaa (kun hiiri on vapaana) ja näppäin toimii myös paneelien ollessa auki.

### v0.59 (puiden uusiutuminen yöllä)
- **Kaadetut puut kasvavat takaisin vain kerran yössä ja vain pelaajan 100 m säteellä** (`nightRegrow`, `REGROW_R`, resources.js).
  Yritys tehdään yön alkaessa (`isNight`, tarkistus 1 s välein, ei luolastossa) tai nukkuessa (`regrowForest`); jos jo tehty samana
  yönä, ei uutta yritystä. Yön tunnus `nightId()` (ilta = kuluva päivä, aamuyö = edellinen), viimeisin yritys `flags.rgN` (tallentuu).
  Rakennusalue (`nearBase`) ja löytöpaikat torjuvat edelleen. Päivällä `respawnNodes` ei enää uusi puita (kivet ym. ennallaan),
  marjat ja kasvit uusiutuvat nukkuessa kuten ennen.

### v0.58 (erä 34: grafiikka- ja varjoasetukset, soihdun varjokorjaus, rakennusalueet, karsinta, kartan pilvet)
- **Oletustaso = nykyinen grafiikka** (`SET_DEF`). Kaikki valinnat merkitään: oletusarvo näkyy vaaleana (`select.isdef`, `option.def`
  "· oletus") ja rivin otsikossa on merkki "OLETUS" (`.defTag`). Jokaisella asetussivulla on "Palauta sivun oletusasetukset"
  (`SET_PAGES`, `resetPage`, vahvistus).
- **Grafiikka-sivu:** alussa **3D-resoluutio** (`res`: Terävä = näytön tarkkuus ≤2, Normaali = oletus min(dpr,1,5), 85/70/55/40 %;
  `renderer.setPixelRatio`, käyttöliittymä pysyy terävänä), automaattinen laatu, piirtoetäisyys (uusi 60 m), yksityiskohdat,
  rakennusten yksityiskohdat, hiukkaset, **valonlähteitä yhtä aikaa** (`lights` 6/4/2), **usva ja höyry** (`mist`), **pilvet**
  (`clouds` kaikki/vähemmän/vähän/pois), **auringon valonsäteet** (`shafts`), puiden heiluminen.
- **Uusi Varjot-sivu:** varjot (hyvät/kevyet/pois), auringon varjojen tarkkuus (`sunRes` 1024/2048/4096), auringon varjojen
  etäisyys (`shDist` 35/55/80/110 m, varjokameran laatikko), päivitystiheys (`shRate` nopea/normaali/hidas: hidas = aurinko joka 3.
  kuva ja tulet ×2,5 harvemmin, nopea = tulet ×0,5), tulien ja soihtujen varjot päälle/pois (`ptShadow`), tulien varjojen
  tarkkuus (`ptRes` 256/384/768). `setQuality` käyttää näitä (automaattinen laatu puolittaa edelleen tarvittaessa).
- **Korjaus: pelaajan varjo jäi maahan seisovan soihdun luota poistuttaessa.** Syy: lähimmän tulen varjokartta päivitettiin
  tiheästi vain alle 9 m:n päässä (varjokameran kantama on 15 m), sen jälkeen vain 2–4 s välein. Nyt tiheä päivitys 17 m asti ja
  kun pelaaja poistuu alueelta, kartta päivitetään heti kerran (`shNearPrev`).
- **Puut eivät kasva rakennusalueelle:** `nearBase` = 15 m jokaisesta pelaajan rakennusosasta + työpenkin alue × 1,3 (26 m).
  Korjattu virhe: jos uusiutuvalle puulle ei löytynyt kelvollista paikkaa, se palasi alkuperäiseen paikkaansa, vaikka se oli
  rakennusalueella. Nyt `respawnNode` palauttaa false ja yrittää minuutin päästä uudelleen. Löytöpaikat: metsä väistää kaikkia
  `LOC`-paikkoja 20 m (riimukivet 4 m) ja uusiutuva puu ei siirry niitä lähemmäs (`locMin`).
- **Piirtoetäisyys oikeasti karsii:** `cullStatics` (0,5 s välein) piilottaa riimukivet, rauniot, portaalit, kummun ja löytöpaikat
  sumun takana (keskipiste + säde lasketaan kerran; InstancedMesh instanssien mukaan) ja Hautakummun sisätilan, kun pelaaja ei
  ole siellä. Puut/kivet (ruuduittain), rakennukset ja viholliset karsittiin jo; ulottuvuudet ovat omia ryhmiään.
- **Kartan pilvet pilvimäisemmiksi:** `mkMapClouds` = saumaton jaksollinen arvokohina (5 oktaavia) → pyöreät kumpupilvet pehmeillä
  reunoilla, valaistu luoteesta (vaalea yläreuna, harmaampi pohja); kaksi kerrosta eri nopeuksilla/suunnilla/mittakaavoilla ja
  pilvien varjot (`CLOUDSH`) alla. Edelleen vain kun kartta on auki.

### v0.57 (päävalikon vieritys)
- Päävalikko (`.screen`) vierii pystysuunnassa hiiren rullalla ja kosketuksella, vierityspalkki piilotettu (`scrollbar-width:none`,
  `::-webkit-scrollbar`). Asetus- ja näppäinkortit eivät enää vieri erikseen (max-height pois), vaan koko valikko vierii; sisältö
  keskitetään pystysuunnassa, kun se mahtuu (`margin-block:auto`).
- Vierityksen vihjeet (`scrollHints`, main.js): ohuet, raaputetun näköiset SVG-tikkunuolet sarakkeen vasemmassa reunuksessa;
  ylänuoli näkyy kun yläpuolella on piilossa sisältöä, alanuoli kun alapuolella on lisää. Sykkivät rauhallisesti (2,6 s,
  läpinäkyvyys 0,3–0,85, 2 px liike). Päivittyy vierityksessä, ikkunan koon muuttuessa ja kun kortteja avataan/suljetaan.

### v0.56 (erä 33: kolme uutta karttaa)
- **Uudet kartat** (`MAPS` 3 → 6, uusi peli arpoo kartan kuten ennenkin):
  - **Routasaari** (id 3): vuoristo idässä (`mtn` dx 1), matala vuoriraja `mtnH` 18 → laajat tunturirinteet, nummi ja Hautakumpu
    pohjois-luoteessa, vähän niittyjä (`meadowT` 0,24), meri lännessä ja etelässä.
  - **Aarnikorpi** (id 4): neljä isoa aarnimetsää, yksinäinen tunturi (`peak`) pohjoisessa, nummi ja kumpu koillisessa, niittyjä
    hyvin vähän (`meadowT` 0,14), aloitus etelärannalla.
  - **Nummiluodot** (id 5): iso keskijärvi, laaja nummi (`moorR` 88) pohjoisessa, tunturi kaakossa, paljon niittyjä (`meadowT` 0,46).
- **Biomiparametrit kartoittain** (`biomeAt`, valinnaiset): `moorR` (68), `mtnH` (23), `meadowT` (0,33). Vanhat kartat ennallaan.
- **Suunnat lasketaan:** `dirIn(k,from)` (world.js, esim. "lounaassa") ja `dirText` (story.js). Rannan riimukivi 2 ja 3, tavoitteet
  "Hae kolme hiidenkiveä" / "Herätä Kalmanvartija" ja tehtävä "Löydä Hautakumpu" kertovat suunnan oikein jokaisella kartalla
  (GOALS/QUESTS `get d()`). Riimukivi A puhuu tuntureista eikä pohjoisesta. Sääntö "Hautakumpu aina lounaassa" poistettu.
- Routaportin (pref mountain) sijoittelu: tunturissa sallitaan jyrkempi rinne (≤10 m / 16 m, tasoitetaan) ja etäisyys kiinteisiin raunioihin/riimukiviin 30 m → portti on tunturissa kaikilla kuudella kartalla. Paikat siirtyivät myös vanhoilla kartoilla (ei vaikuta tallennuksiin, koska paikat lasketaan aina uudelleen).
- Tarkistettu jokaiselle uudelle kartalle: kaikki paikat maalla, 25 rautasuonta, kuparia, Hautakumpu toimii, ei konsolivirheitä.

### v0.55 (erä 32: ulottuvuuksien koristelu, spawneri, luolan muodot ja avainketju)
- **Avainketju korjattu** (ks. Pysyvät päätökset): Routaportti lukittu Jääavaimella (maailmasta), uusi esine **Luuavain** (Jäätär → Kalmankammio),
  Aarniavain Kalmaherralta (ei enää `drops`-listassa, vaan `REALMS.portal2.key`). Lukitun portin viesti kertoo, mistä avain löytyy, ja merkitsee
  lähteen karttaan (`hint`, `reveal`). `portalLocked` huomioi myös `flags.rs` (jo käyty). Tehtävät: 13 kpl (lisätty "Avaa Routaportti"),
  riimukivet runeA/B/D kertovat uuden järjestyksen.
- **Koristeet (`dressFloor`, InstancedMesh-rivit `instM`):** luut, kallot ja leuat lattialla (ei törmäystä), tippukivet kattoon (luola 38 %
  ruuduista, muut 14 %, Hautakumpu 12 %), luolassa tippukivet myös lattialla seinien vieressä, kiiltävät lätäköt (märkä pinta). Seinät ja
  lattiat kiiltävämpiä (roughness 0,5–0,72).
- **Seinäsoihdut telineissä:** `wallTorch()` (landmarks.js: rautalevy, varsi, rengas, vino soihtu, liekin ydin) Hautakummussa ja ulottuvuuksissa;
  avoimilla paikoilla (pomoareenan kulmat) `brazier()`-tulimalja.
- **Tynnyrit:** `buildBarrel` (puulieriö + 2 rautavannetta, kansi irtoaa), 1–2 vierekkäin seinän vieressä, 0–8 ryhmää/ulottuvuus ja 3 Hautakummussa;
  sisältö `BARREL_LOOT`, avaus `flags.rc['id:bI:K']`. Törmäys ympyränä (r 0,44), käytävään jää ≥2,2 m.
- **Spawnerihuone (Kalmanpesä):** `finishRealm` avaa 5×5 huoneen 35–72 % matkan päähän sisäänkäynnistä (≥8 ruutua pomosta). Jalusta + leijuva
  hehkuva kide; kun pelaaja on < 26 m ja kaikki sen viholliset ovat kuolleet, se nostattaa 20 s (`SPW_T`) välein 3 vihollista (`REALMS.spw`).
  Kutsutut eivät tallennu (eivät kuulu `flags.rm`:ään).
- **Luola (Aarnihauta) kivisemmäksi:** seinät epäsäännöllisinä kivimöhkäleinä (3 päällekkäin / seinäruutu, IcosahedronGeometry, sävyvaihtelu),
  katossa roikkuvia möhkäleitä, lattialla kivimurskaa; lattia epätasainen: korkeus 0 / 0,15 / 0,3 / 0,45 m (kvantisoitu `fbm`, törmäyslaatikot
  riveittäin, kaikki erot < `STEPUP`), tasainen sisäänkäynnillä, areenalla, spawnerilla ja esineiden kohdalla. Sisäänkäynnin seinä on tasainen
  laatikko, jotta paluuportti näkyy.
- **Pisarat:** `DRIPS` (tippukivien kärjet), `DROPS` (28) putoavat painovoimalla, `SPLASH` (18) roiskerenkaat; 20 m säteellä, enintään 9/s.
- **Lisää usvaa:** `MIST` 44 → 72 (nopeampi ajelehtiminen + kiemurtelu), uusi `WISP` (48 pientä kiertelevää usvahattaraa sisätiloissa),
  `STEAM` 48. Laatutaso ≥2 vähentää 60 %.
- **Suorituskyky:** jokainen ulottuvuus on oma `THREE.Group` (`R.g`), joka näkyy vain kun pelaaja on siellä.
- Huom: v0.54:n pohjat arpoutuvat nyt eri tavalla samasta siemenestä (v0.54 ei ehtinyt julkaisuun).

### v0.54 (erä 31: ulottuvuudet, löytöpaikat ja tarina)
- **Uudet tiedostot:** `js/dungeons.js` (ulottuvuudet, portaalit, generaattorit, vaiheittainen pomo, portaalisuoja) ja `js/story.js` (löytöpaikat, vartijat, lisäriimukivet, tehtävät). Molemmat latautuvat `mobs.js`:n jälkeen.
- **Löytöpaikat (`world.js` `SITE_DEFS`):** 3 portaalia (Routaportti vuorilla, Kalmankammion portti nummella, Aarnihaudan portti aarnimetsässä), 4 rauniotaloa, 3 arkkukiveä ja 6 lisäriimukiveä. Sijainnit arvotaan kartan mukaan (siemen `9001+MAP_ID*77`, sama joka kerta), maasto tasoitetaan (`flatten`, portaali/rauniot r 8–9 m) ja paikat lisätään `LOC`:iin (`kind`, `name`, portaaleilla `ax` = aukon suunta). Metsä/kivet väistävät niitä 20 m (resources `clear`), spawneri 50 m (`nearSite`).
- **Ulottuvuudet (`REALMS`):** Routaluola (sokkelo 31×31, jäävartija **Jäätär**), Kalmankammio (huoneet 43×35, **Kalmaherra**), Aarnihauta (luola 47×47, **Aarnihirviö**). Sisätila rakennetaan laiskasti vasta ensimmäisellä käynnillä (`ensureRealm`), pohja arvotaan siemenestä `flags.rs[id]` (tallennetaan → sama pohja aina; vanhoissa tallennuksissa arvonta tapahtuu ensimmäisellä portaalikäynnillä). Sijainti `DUN.x+(k+1)*230`. `resetRealms()` purkaa rakenteet (`resetWorld`). Vain näkyvät seinät piirretään/törmäytetään (vierekkäiset yhdistetty laatikoiksi). Generaattorit: `genMaze` (rekursiivinen peruutus + silmukat + huoneet), `genRooms` (11 huonetta + käytävät), `genCave` (soluautomaatti, suurin yhtenäinen alue). `finishRealm`: sisäänkäynti vasempaan reunaan, pomoareena (7×7 avarrettu) kauimmaiseen kohtaan, mobit ≥10 ruudun päähän sisäänkäynnistä, soihtuja, 2–4 arkkua (`flags.rc`). Pelaaja palaa ulos portaalin eteen (`portalFront`); tallennus ulottuvuudessa lataa pelaajan portaalin eteen (`P.realm` tallennetaan).
- **Lukot:** Kalmankammion portti vaatii **Jääavaimen** (rauniotalon `poiR1` arkussa, kivivartijan vahtimana), Aarnihaudan portti **Aarniavaimen** (Kalmaherran pudotus). Avain kuluu lukkoon (`flags.rl`). Lukittu portti hehkuu punaisena ja siinä on ketju+lukko.
- **Vaiheittainen pomo (`ai:'rboss'`, `realmBossAI`):** nukkuu kunnes pelaaja <17 m; vaiheet 100–66 / 66–33 / 33–0 % (nopeampi, lyhyempi tauko). Kierto `kit`: swipe, slam, charge, throw (kivi), nova (vaihe 3, 11 m, väistä hyppäämällä), summon (kutsuu 2–3 apulaista, max 4; myös vaiheenvaihdossa `sum`). Pomopalkki näyttää nimen + vaiheen. Pudotukset: rauta, kupari, **1 hiidenkivi**, Kalmaherralla aarniavain. Kaatuminen tallentuu (`flags.rb`), ei uusiudu.
- **Portaalisuoja:** `P.spawnProt` 3,2 s kaikissa portaali-/kumpusiirtymissä: `hurtPlayer` ei tee vahinkoa, viholliset eivät aloita jahtia. Sisätilan viholliset ≥10 ruudun päässä sisäänkäynnistä, maailman spawneri ei toimi portaalien lähellä.
- **Vartijat:** `GUARDS`-taulukko (kivivartija, kalmo, hiisi) kohteille; syntyvät kun pelaaja <75 m, pysyvät kohteen lähellä (`m.guard.r` 15–16 m, palaavat ja paranevat), kaatuminen tallentuu (`flags.gk`). Eivät kuluta spawnerin kattoa. Uudet mobit: `kivivartija` (110 hp, tylppä heikkous), `routasusi`, kolme pomoa.
- **Rauniot ja arkkukivet:** `buildPoiRuin` (suorakaiteen muotoinen talonpohja rikkinäisine seinineen, nurkkapylväät, arkku), `buildPoiRock` (lohkarekehä, hohtava riimu, arkku keskellä + valo). Arkusta XP:tä; löytö merkitään karttaan 30 m päästä.
- **Hautakummun portti:** `landmarks.js` – kaarimainen kivinen sisäänkäynti, rosoiset sammaloituneet lohkareet kummun kyljessä, portaat, soihtuvarret, riimulaatat, kallot, kivikehä kummun päällä ja hehkuva kiviröykkiö huipulla. `rockC()` sävyttää kivet (kanavat kerrotaan, ei lisätä).
- **Tarina:** `XRUNES` runeA–F (neljä eri kivimuotoa) kertovat vihjeitä ja suuntia (`dirText`: ilmansuunta + etäisyys, lasketaan lukuhetkellä → toimii kaikilla kartoilla) ja merkitsevät kohteet karttaan. `QUESTS` (12 tehtävää ketjuna: rannan riimukivi → Hautakumpu → kirstut → Routaportti → Jäätär → Jääavain → Kalmankammio → Kalmaherra → Aarnihauta → Aarnihirviö → Kalmanvartija x2) näkyy oikeassa yläkulmassa (`#quest`) suunnan ja etäisyyden kanssa; suoritus +60 XP; `flags.qi` tallennetaan, vanhassa tallennuksessa jo tehdyt ohitetaan hiljaa.
- **Viimeistely (v0.54):** ulottuvuuksien katto nostettu 4,2 → 7,6 m (`RCH`), pomot lyhennetty (s 2,5 → 1,75–1,85; korkeimmat ≈5,5 m sarvineen) ja mallit tehty yksityiskohtaisiksi (`figJaatar`, `figKalmaherra`, `figAarni` mobs.js: hiukset/sarvet/kruunut/viitat/ketjut/miekka/sienet; heiluvat osat `swayAdd` → `f.sway`, animoi `realmBossAI`). Usva (`MIST`, 44 spriteä pelaajan ympärillä ulottuvuuksissa, Hautakummussa ja löytöpaikoilla) ja höyrypuhurit (`VENTS`, `STEAM`; ulottuvuuksissa 0–8 kpl/pohja, kummun portilla, arkkukivillä ja portaaleilla) `updateMist` dungeons.js; laatutaso ≥2 vähentää 60 %.
- **Muut:** uudet esineet `jaaavain`, `aarniavain` (+kuvakkeet); ulottuvuuden sumun väri (`REALMS[id].fog`); kello näyttää ulottuvuuden nimen; versio 0.54.

### v0.53 (erä 30: kartta ja piirtoetäisyys)
- **Sileämpi ja pienempi tutkittu alue:** `FOGC` 2 m / px, paljastus pehmeillä säteittäisillä gradienteilla (`fogReveal`), tutkimussäde 24 → 12 m (`exploreTick`, 4 m ruudut, säde 3); `resetFog` piirtää tallennetun alueen samoin.
- **Löytämättömät paikat piilossa:** merkit vain `flags.disc`-paikoista, ja sumu peittää alueen kunnes se on tutkittu.
- **Liikkuvat pilvet kartalla** (vain kun kartta on auki): `CLOUDC` (saumaton kohina) liukuu sumun päällä (`source-atop`), `mapLoop` pyörii vain `openPanel==='map'` aikana.
- **Kartan zoom ja siirto:** rulla zoomaa kohdistimeen (×1–6), vedä siirtää, kaksoisnapsautus keskittää (`mapZ`, `mapCX/CZ`, `mapView`).
- **Rakennukset kartalle ja minikartalle** ylhäältä päin pikseleinä (`BLDC`, 1 px / m, `drawBld`): lattiat 3×3 px, seinät 3×1, katot päällimmäisinä; värit materiaalin mukaan (puu, kivi, terva, olki). Päivittyy `bldDirty`-lipulla (`markShadowDirty`).
- **Minikartan 3 zoomitasoa** (N): 60 (oletus) / 35 / 110 m.
- **Piirtoetäisyys (Minecraft-tyyliin):** `SET.renderDist` 90/165/260/400 m → sumun near/far ja kasvillisuuden näkyvyys (`RDK`); sumun takana olevia mobeja ja rakennuksia ei piirretä eikä mobeja animoida.

### v0.52 (erä 29: valikko, asetukset ja tallennus)
- **Uusi `js/settings.js`** (latautuu state.js:n jälkeen): `ACTIONS`/`BIND` (22 vaihdettavaa näppäintoimintoa, tallennus `hiidenmaa_keys`), `kd(action)` korvaa kovakoodatut `keys.KeyX`, `validateKey` (varatut: Esc, 1–8, F-näppäimet, erikoisnäppäimet; Shift vain juoksulle; ei jo käytössä olevia), vaihto kahdessa vaiheessa (paina näppäintä → vahvista pienessä ikkunassa `#keyDlg`), oletusten palautus; `SET` (grafiikka/ohjaus, tallennus `hiidenmaa_set`) ja `applyGfx()`.
- **Pelivalikko uusiksi:** puuteemaiset painikkeet + otsikon korostusviiva; **Asetukset**-kortti välilehdin (Näppäimet, Grafiikka, Ohjaus ja ääni, Tallennus). **Tallenna nyt -bugi korjattu** (ei enää avaa asetuksia; tila näkyy painikkeessa ja rivillä).
- **Tallennuskoodi pakattu:** `HM2:` + base64(deflate-raw JSON) (`packSave`/`unpackSave`, CompressionStream); testissä 5797 → 488 merkkiä. Vanha base64-koodi latautuu edelleen. **.txt-tiedosto:** "Tallenna .txt-tiedostoon" ja "Lataa .txt-tiedostosta".
- **Hiiren rulla pikapaikkoihin** (asetus, `SET.wheelHotbar`): vaihtaa valittua pikapaikkaa (`hotSel`, korostus `.hsel`) ja varustaa varustettavan esineen; zoom säädetään liukusäätimellä (`SET.zoom`). Numeronäppäimet 1–8 asettavat myös valinnan.
- **Grafiikka-asetukset:** varjot (hyvät/kevyet/pois), automaattinen laatu, puiden heiluminen (`SWAY.uWind`), hiukkaset (`PF` kerroin: `burst`, kipinät, sade/lumi `drawRange`), yksityiskohdat (`DETK`), rakennusten yksityiskohdat (`DET()`-merkityt meshit: ovenkahvat, tikkaiden puolat, ikkunalauta, tynnyrin vanteet, työpenkin työkalut), piirtoetäisyys (`RDK` = metrit/165: sumun `near/far` ja puiden/kivien näkyvyys).
- **Minikartan zoom** (näppäin N, `MINI_R` 60/35/110 m).
- **Kilpi torjunnassa:** vasen käsi koukussa oikealle ruumiin eteen (olka −.65, sisäänpäin −.8, kyynärpää −1.2) ja kilpi käännetään pehmeästi (`P.blockK`) osoittamaan eteenpäin (käden kierto kumotaan kvaternionilla).

### v0.51 (näppäinlista päävalikossa)
- Päävalikkoon **Näppäimet**-painike (`#bKeys`): avaa/sulkee puuteemaisen listan jossa kaikki näppäimet isojen kategorioiden alla (Liikkuminen, Toiminnot, Rakentaminen, Valikot ja paneelit, Näkymä). Lista on taulukkona `KEYLIST` (main.js) – päivitä se kun näppäimiä lisätään (pohja myöhemmälle näppäinten vaihtovalikolle, erä 29).

### v0.50 (ilmoitukset piiloon valikoiden ajaksi)
- Ruudun ilmoitukset (`#msgs`) piilotetaan (`visibility:hidden`) kun mikä tahansa paneeli (reppu, rakennus, kartta, arkku, J, T) on auki tai peli ei ole `play`-tilassa; ne palaavat valikon sulkeuduttua (ajastimet jatkuvat) ja säilyvät T-lokissa.

### v0.49 (kiinteiden valojen varjot harvoin, muutoksessa heti)
- Paikalle sijoitettujen valojen (`LIGHTS[0]`) varjokartta kauempana (> 9 m) vain joka 60. (pimeällä) / 120. (päivällä) kehys. **Ympäristön muuttuessa päivitys heti** (`markShadowDirty()` → `shDirty`): rakennuksen lisäys/purku/rikkoutuminen (`addPiece`, `removePiece`), oven liike (`setDoor`), puun/solmun kaato ja uusiutuminen (`killNode`, `reviveNode`). Lähellä (< 9 m) pelaajan varjon takia ennallaan (2./4. kehys). Lippu pysyy päällä kunnes valo palaa.

### v0.48 (ilmoitusten näkyvyysaika)
- Ilmoituksen näkyvyysaika pituuden mukaan: 3 s + 70 ms / merkki, rajattuna 4–13 s (aiemmin aina 4,5 s). Pitkät ohjeviestit (esim. soihdun loppuminen) ehtii lukea; kaikki pysyy myös T-lokissa.

### v0.47 (pelaajan varjo tulen vieressä)
- Pelaajan varjo seisovan soihdun/nuotion vieressä päivittyy tiheään: kun pelaaja on < 9 m päässä `LIGHTS[0]`:sta, varjokarttaa päivitetään pimeällä joka 2. (päivällä joka 4.) kehys; kauempana 8./16. (kantama pysyy 15 m). Rajoitus: three.js r128:ssa päivitystiheys on valokohtainen eikä sitä voi säätää heittäjäkohtaisesti (pelaaja vs. kiinteät esineet), joten ratkaisu perustuu etäisyyteen.

### v0.46 (varjojen laatu liikkuvuuden mukaan)
- **Liikkuvat varjot (käsisoihto, pelaaja) himeämmiksi ja sumeammiksi:** varjokartta 64 → 40 px (blobimaisempi), päivitys joka kehys. Uusi **täytevalo** `torchFill` (sama paikka, ei varjoa): soihdun intensiteetti jaetaan 55 % varjoa heittävälle ja 45 % täytevalolle, joten soihdun varjot jäävät himeiksi (varjoalue saa täytevalon). Laatutasolla 3 (pistevalovarjot pois) koko teho varjottomalle.
- **Paikallaan olevat valot (seisova soihtu, nuotio = `LIGHTS[0]`) terävämmiksi, harvemmin:** varjokartta 192 → 384 px, päivitys pimeällä joka 8. (aiemmin 2.) ja päivällä joka 16. kehys (×2 laatutasolla ≥1); lähimmän valon vaihtuessa heti.

### v0.45 (ilmoituslokki)
- **T avaa viimeiset 10 ilmoitusta** (`msgLog`, `renderLog`, paneeli `#logP`): uusin ylimpänä, pelin kellonaika, varoitukset punaisella ja löydöt vihreällä reunalla. Suljetaan T:llä/Esc:llä/✕:llä. Mainittu valikon ohjelistassa.

### v0.44 (korjaus: soihdun sytytys, ilmoitukset ja varjot)
- **Uudelleensytytys:** sammunut soihtu (fuel > 0) syttyy kun pelaaja on toisen palavan liekin (nuotio, grilli, seisova soihtu) vieressä < 1.15 m ja odottaa **2.5 s** (`torchIgn`); poistuminen nollaa ajastimen; ei sateessa/vedessä.
- **Ilmoitukset** (viestilokiin): loppuun palaessa "Soihtusi paloi loppuun! Avaa reppu (Tab) ja napsauta soihtua – sieltä voit lisätä siihen pihkaa…", sateen/veden sammuttaessa "…Sytytä se uudelleen viemällä se kiinni toiseen liekkiin ja odota hetki." ja "Soihtu syttyy… pysy liekin vieressä."
- **Käsisoihdun varjo vain pimeässä:** `shDark` (yö, sisällä, luolasto, Aarnimetsä, synkkä sää) → varjokameran kantama .3 m (ei varjoa) … 2.4 m; päivänvalossa kutistuu sulavasti nollaan.
- **Tulien (LIGHTS[0]) varjot:** kartta 512 → 192 px, kantama 18 → 15 m, bias suurempi (huonolaatuisempi ja sumeampi, ei seuraa reunoja tarkasti), päivitys pimeällä joka 2. kehys (aiemmin 3.), päivällä 6.

### v0.43 (korjaus: käsisoihdun varjo)
- Käsisoihdun varjo pieneksi, huonolaatuiseksi läntiksi: varjokameran kantama 18 → 3.2 m, varjokartta 512 → 64 px, `radius` 3 (pehmeä), päivittyy **joka kehys** (`fT=1`) eli piirtyy koko ajan sulavasti; halpa koska kamera näkee vain lähimmät esineet. Tulien (LIGHTS[0]) varjot ennallaan (512 px, harvemmin).

### v0.42 (korjauserä: varjot, hakkuu, soihtu, kyykky, kädet)
- **Varjobugi korjattu:** v0.40:ssä pistevalon varjokartta (`shadow.autoUpdate=false`) päivittyi vain pimeällä → päivällä jäi vanha kartta (varjot "jäätyivät", sitten puuttuivat). Nyt `needsUpdate` nostetaan itse säännöllisesti kun valo palaa: pimeällä soihtu joka 2., tuli joka 3. kehys, päivällä 6./8.; lähimmän tulen vaihtuessa heti (`updateLights`). Kevyempi kuin autoUpdate (aiemmin 2×6 kuutiopassia joka kehys).
- **Mukautuva laatu** (`QUAL`, `setQuality`, `autoQuality` main.js): kehysajan liukuva keskiarvo > 36 ms 3 s → laatu −1 taso (1: varjopäivitykset harvemmin, 2: aurinkovarjokartta 1024 px, 3: pistevalovarjot pois); < 18 ms 12 s → takaisin ylöspäin. Varjot säilyvät mahdollisimman pitkään.
- **Tukkien lohkeamat pienemmiksi ja pinnassa kiinni:** litteät laastarit rungon pinnalla (`logPatch`, kulma θ poikkileikkauksessa) + tumma reunus; halkeamia kuoreen (`logCrack`, 3 tukin syntyessä + lisää iskuista). Puiden kestävyys +20 % (pystypuu ×1.2, tukki 24·s²).
- **Käsisoihtu ei katoa:** palaessa loppuun vain pää sammuu (`fuel`=0, `lit`=false, mittari harmaa); pihkaa voi lisätä repun yksityiskohdista (+30 s / pihka). **Sammuu myös vedessä** (`P.inWater`), ei syty vedessä.
- **Kyykky luonnollisemmaksi:** vartalon etukallistus .38 → .1, vasen käsi koukussa (kyynärpää −.95) sivulla ja alhaalla, oikea sivulla; kyykkykävely: iso hidas askel (reiden heilahdus ±.6, polvi nostaa jalan kun se tulee eteen, vartalo keinuu ±.035). **Selkätavarat** kuuluvat nyt `fig.rig`-ryhmään (seuraavat kyykkyä) ja ovat aivan selän pinnassa (kilpi z −.1, jousi −.19, työkalu −.17/−.29).
- **Kädet palaavat pehmeästi:** isku ajastetusti: nopea vain osumaikkunassa (30), sen jälkeen 6, iskun jälkeen .55 s hidas palautus (5); kyynärpäät 20 → 8. **Hakkuussa olkapäät pysyvät kiinni paikoillaan** (`tSh` .14 → .31), kädet eivät enää katoa vartalon eteen.
- Pieniä optimointeja: kipinöiden materiaalit poolissa (`emPool`), valolista ei luoda uudelleen joka kehys (`ALL_LIGHTS`).

### v0.41 (erä 28: maasto ja työkalut)
- **Multaisuus** (`MUD`, resources.js): jokaisella maaston kärjellä arvo 0–1; väri sekoittuu alkuperäisestä (`TCOL0`) kohti tummaa multaa (`MUDC`). Tallentuu harvana listana (`mud:[[i,v]]`, `mudList`/`applyMud`), nollautuu uudessa pelissä (`resetMud` resetTerran yhteydessä).
- **Lapio:** tasoittaa kuten ennen ja lisäksi tekee maasta multaisen ja tummemman (+.4 / käyttö keskellä) → polut.
- **Uusi Kuokka** (`kuokka`, cat shovel, puu 4 + kivi 3, Alkupeli): nostaa maata (+.15 m / käyttö, max +3 m alkuperäisestä, ei aivan jalkojen alla) ja vähentää multaisuutta (−.45) eli palauttaa maan alkuperäiseksi. Oma malli ja kuvake.
- Huom: maaston kärkiväli rajoittaa polkujen tarkkuutta (polku on muutaman metrin levyinen).

### v0.40 (erä 27: valo ja soihtu)
- **Tulien varjot pimeällä:** lähin pistevalo (`LIGHTS[0]`) ja käsisoihtu (`torchLight`) heittävät varjoja (cube-varjokartta 512 px, far 18 m). Varjokartta päivittyy vain pimeällä (yö, sisällä, luolasto, synkkä sää; `shadow.autoUpdate`), päivällä ei kuormita. Tulipaikan omat osat ja soihdun liekit eivät varjosta omaa valoaan.
- **Käsisoihtu kuluu:** `TORCH_T` = 60 s palamista yhteensä, juostessa 20 % nopeammin; tila esineessä (`s.fuel`, `s.lit`, tallentuu). Hotbarin/repun paikassa oranssi mittari (harmaa kun sammunut). Palaessa loppuun esine poistuu.
- **Sade sammuttaa** soihdun ulkona (`wRain` > .5, ei suojassa). **Sytytys:** vie sammunut soihtu kädessä toisen liekin viereen (palava nuotio/grilli < 2.5 m tai seisova soihtu < 2.2 m). Sammunut soihtu ei valaise eikä pelota vihollisia (`torchLit()`).

### v0.39 (erä 26: taivas ja pilvet)
- **Taivaskupoli** (`skyDome`, ShaderMaterial, `SKY_U`): liukuväri horisontista (= sumun väri) tummempaan zeniittiin + auringon hehku (heikkenee pilvisellä). `updateSky()` environment.js.
- **Pilvet uusiksi:** 26 isoa, leveää ja litteäpohjaista pilvilauttaa (70–170 m, 26–40 palloa, korkeus 96–126 m eli aiempaa matalammalla, `CLOUD_R` 420). Peitto säästä (kynnys `th`), koko kasvaa peiton mukana (×.75–1.3). Kaukana pilvet häipyvät horisontin väriin (opasiteetti + väri, `far`) eivätkä piirry `CLOUD_R`:n takana.
- **Pilvikansi** (`cloudDeck`): rankassa sateessa ja myrskyssä koko taivaan peittävä harmaa kerros (128 m), salama valaisee sen.
- **Auringonsäteet** (`sunShafts`, korvattu v2.35 näytön säteillä `RAYS`): selkeällä/puolipilvisellä säällä matalalla paistavasta auringosta läpikuultavia valokeiloja (additiivinen, opasiteetti ≤ .07), ei sisällä eikä Aarnimetsässä.

### v0.38 (erä 25: eläimet, viholliset ja terveyspalkit)
- **Eläinten säikähdys:** kävellessä 7 m, juostessa 16 m, vahinkoa tekevä ase/jousi kädessä ×1.4, kyykyssä 3.5 m (näköyhteys tai < 4 m). Vahingoitettu eläin pelkää 10 s; pakosuunta pois pelaajasta satunnaisella poikkeamalla (±.4….8 rad), vaihtuu 1.2–3 s välein; rauhoittuu > 28 m päässä.
- **Viholliset huomaavat iskun:** 10 s iskusta (myös nuoli) vihollinen jahtaa ilman näköyhteyttäkin eikä luovuta jahtia; sen jälkeen taas läheisyys + näköyhteys.
- **Terveyspalkit** (`updateMobBars`): näkyvät 10 s iskusta tai kun katsoo mobia < 12 m päästä; vaikeat (`MOB_SKULL` ≥ 3) jo < 70 m. Nimi + `hp/max` (+ kerros ×N), alla pääkallot (`MOB_SKULL`: peura 0, karju 1, hiisi 1, susi 2, kalmo 2, ylimys 3, vartija 5). Yksi kerros = 60 hp; useampikerroksinen palkki pidempi (max 3×), kerrokset eri värisiä (`LAYER_C`).
- **Vaikeat parantuvat:** ≥ 3 pääkalloa, 30 s ilman iskuja → +1 % maksimiterveydestä / s.

### v0.37 (erä 24: puut ja hakkuu)
- **Tukit alkuperäisen puun värisiä:** `TRUNK_C` (kuusi, koivu + mustat raidat, kelo, aarnipuu), `logMatOf(type)`; `LEAF_C` oksien lehville.
- **Oksat:** kaatuvan puun rungon sivuilla 4 oksaa (aarnipuulla 7, lehvät lehtipuilla/havuilla); maahan osuessa ne irtoavat (`dropBranch`), putoavat ja vajoavat ~6 s maan alle (poistetaan 9 s).
- **Lohkeamat ja kolot:** tukkia lyödessä (`chopLog`) osumakohtaan kuoren sisävärinen (`WOOD_IN` 0xc08a52) lohkeama sille puolelle josta lyödään; samaan kohtaan lyötäessä kolo kasvaa (4 tasoa). Joka iskulla puupartikkeleja (sisä- ja kuoriväri).
- **Iso puu kestää kauemmin:** tukin kesto 20·s → 20·s² (pystypuu jo hp·s²). Kaatumisaika (1+.3·s) s (aarnipuu ×2), alku hidas (k^2.6).
- **Ruutu tärähtää** kun puu kaatuu lähelle (etäisyys < pituus + 8 m, voimakkuus koon ja etäisyyden mukaan).

### v0.36 (erä 23: hahmo ja animaatiot)
- **Hahmo laihemmaksi ja litteäpintaiseksi:** `makePlayer` uusiksi (kapeampi vartalo, ohuemmat raajat, 8-sivuiset sylinterit + `flatShading`; pää/kiharat pehmeämmät). Nivelet: `elbowL/R` (olka–kyynärpää) ja `kneeL/R` (lonkka–polvi); koko keho `fig.rig`-ryhmässä (voi laskea ja kallistaa).
- **Jalat joustavat:** kävelyssä polvet taipuvat, hypyssä polvet koukussa, laskeutumisessa joustaminen (`P.landT`, .25 s), iskussa askel ja pieni etukenoon (`lunge`). Kyykky (C): polvet syvälle (reisi −1.0, polvi 1.8), vartalo etukenoon, runko laskee .3 m, toinen käsi pitkällä eteen ja toinen sivulle.
- **Kyynärpäät** taipuvat käsivarren noston mukaan (.14 + .28·kulma); jousella jousikäsi suorana, vetokäsi taipuu vedon mukaan.
- **Käännösviive:** isku/toiminta alkaa vasta kun hahmo on kääntynyt kursorin suuntaan: `P.turnWait` (.08+ero·.1 s, max .28 s), iskun ajastin odottaa, kääntyminen hitaammin.
- **Viistoiskut vuorotellen:** `P.swingSide` vaihtuu joka iskulla (vasen-ylhäältä → oikea-alas ja päinvastoin) kirveellä ja muilla aseilla (`swingPose` hz/lz).
- **Keihäs:** kärki kohdistetaan kohteeseen (`P.atk.aimP`, lähin mobi edessä tai kameran osoittama piste); vedä taakse (kyynärpää taipuu) → työntö kohti kohdetta.
- Olkapäiden etäisyys `armSh` .44 → .35 (grip .14).

### v0.35 (korjausversio)
- **Käsisoihdun valo palautettu:** v0.34:n riville jäänyt `//`-kommentti kommentoi pois valon asettamisen (`torchLight.intensity=…`). Kommentti poistettu. Muista: älä kirjoita rivinloppukommenttia riville, jolla on lisää koodia.
- **`LIGHT_CAP` 2.2 → 3.0**, koska 2.2 litisti yksittäisen käsisoihdun (max ~2.7) vakioksi eikä välkettä näkynyt. Yksittäinen valo ei enää kattoon osu; päällekkäiset valot rajataan edelleen.

### v0.34 (korjauserä)
- **Käsisoihdun elävyys säädetty ~30 % seisovaa soihtua elävämmäksi:** välkekerroin .52 (seisova .4) + hengitys ±4 %.

### v0.33 (korjauserä)
- **Käsisoihtu hengittää hieman enemmän ja satunnaisemmin:** satunnaisvälke ×.55 + hidas, satunnaisvaiheinen "hengitys" (kaksi siniä, ±5 %).

### v0.32 (korjauserä)
- **Käsisoihdun elävyys vielä hillitympi:** valon ja liekin vaihtelu ~40 % aiemmasta (`1+(flick−1)·.4`), liekin ja hehkun koonvaihtelu pieni.

### v0.31 (korjauserä)
- **Polttoaineen näyttö:** nuotion, grillin ja seisovan soihdun kehote näyttää "Polttoainetta 62/100 · 3,4 min". 100 = palamisaika heti viimeisen lisäyksen jälkeen (`p.data.full`, `markFull()`),
  joten prosentti kertoo kuinka suuri osa kyseisen polttoaineen ajasta on jäljellä; minuutit ovat arvio jäljellä olevasta ajasta. Yli 50:n ei voi lisätä. `full` tallentuu.

### v0.30 (korjauserä)
- **Iso vilkahtava objekti korjattu:** uusi kipinä/savuhiukkanen luotiin mittakaavassa 1 (1 m pallo) ja pieneni vasta seuraavassa päivityksessä → yhden kehyksen välähdys. Nyt mittakaava asetetaan heti (.001).
- **Välke hillitympi:** `flick()` palauttaa kertoimen ~.82–1.04 (aiemmin ~.55–1.1), liekkien koon vaihtelu pienenee samalla.

### v0.29 (korjauserä)
- **Käsisoihtu näyttävämmäksi:** kolmikerroksinen liekki (oranssi, keltainen, valkoinen) + himmeä hehku, liekit osoittavat aina ylös; liekki ja valo elävät satunnaisesti, kipinöitä ja savua lähtee kärjestä.
- **Satunnaistettu välke kaikkiin valoihin:** `flick(u,dt)` (state.js) – arvo hakeutuu satunnaisesti vaihtuvaan tavoitteeseen (.82–1.1), harvoin pieni vajaus; käytössä pistevaloissa (`LIGHTS`), käsisoihdussa ja nuotioiden/grillien/seisovien soihtujen liekeissä.
- **Hiukkaset:** `emitEmber(x,y,z,'spark'|'smoke')` + `updateEmbers` – kevyet nousevat kipinät ja savu nuotioille, grilleille, seisoville soihduille (alle 30–35 m) ja käsisoihdulle; enintään 70 kerrallaan.

### v0.28 (korjauserä)
- **Välkkymisbugi korjattu:** `updateLights()` (0,4 s välein) asetti valojen intensiteetin kattoa edeltävään arvoon, joten kahden valon huoneessa kirkkaus hyppäsi 0,4 s välein.
  Nyt se asettaa vain `userData.base`n; intensiteetti lasketaan joka kehys `updateStations`issa (välke + `LIGHT_CAP`). Testi: kahden soihdun huoneessa suurin kehysten välinen hyppy 0,055.
- **Tulen sammutus iskemällä:** lähitaisteluisku sammuttaa edessä olevan nuotion, grillinuotion tai seisovan soihdun (`doMeleeHit`, polttoaine/palamisaika nollataan; syttyy uudelleen lisäämällä polttoainetta).

### v0.27 (korjauserä)
- **Selkä:** vain kilpi + yksi työkalu/ase (tai jousi). Työkalu käännetty `rotation.z=π/2`, jolloin hakun siivet ja miekan terä ovat selän suuntaisesti (ei piikkejä selkää vasten).
- **Valot:** pistevalojen voimakkuus ×1.7 → ×1.15, kantama 22 → 17 m (käsisoihtu 2.6, 18 m). **Valokatto** `LIGHT_CAP`=2.2 (ai.js `updateStations`): pelaajan kohdan yhteisvalo
  (intensiteetti × (1−d/etäisyys)^1.5 summattuna) ei ylitä rajaa, vaan kaikki valot skaalataan alas – päällekkäiset tulet eivät kirkastu loputtomiin.

### v0.26 (korjauserä)
- **Hautakasa:** pieni valomajakka (läpikuultava valopylväs `g.beam` + himmeä pistevalo `g.light`), pylväs näkyy alle 50 m päästä. Kartalle (iso kartta ja minikartta) **pääkallo** kunnes tavarat kerätty.
  Keräys vaatii, että kaikki mahtuu reppuun (`fitsAll()`); muuten ei voi poimia ja kehote kertoo sen. `removeGrave()` siivoaa mallin, valon ja listan.

### v0.25 (korjauserä)
- **Tulen palamisaika prosentteina** (`firePct`, `torchPct`) kehotteessa; kun yli 50 % jäljellä, polttoainetta ei voi lisätä (nuotio, grilli, seisova soihtu). Puu antaa +1 yksikköä, hiili +10.

### v0.24 (korjauserä)
- **Ovi tummemmaksi:** `MAT.doorwood` (plank-tekstuuri, väri 0xa58468) oven lehdelle ja karmille (kiviovi säilyttää kiven).
- **Vasara:** pää poikittain varteen nähden (aiemmin pystyssä), reunarenkaat.
- **Kilpi eeppisemmäksi:** `makeShield` uusiksi: pyöreä levy, metallireunus, pultit, keskinasta + piikki, puukilvessä laudat ja vanteet, kupari/rauta ristivahvikkeet ja kultarengas.
- **Selkäkantaminen:** repussa olevat käyttämättömät kilpi, jousi ja aseet/työkalut näkyvät selässä (`updateBack()` state.js; kilpi keskellä, jousi vinossa, enintään 3 työkalua varret ylöspäin).
- **Esinekuvakkeet** (64 px, `icon()`): kaikki työkalut piirretään omalla muodollaan ja materiaalitason värillä (kivi/kupari/rauta/hiiden): kirves, hakku (kaareva, kärjet), lapio (T-kahva), keihäs (lehtiterä + tupsu), nuija (nastat), vasara, miekat, soihtu, jouset, kilvet.

### v0.23 (korjauserä)
- **Jousi:** malli käännetty 180° pystyakselin ympäri (`makeHeld` jousi: sisäryhmä `rotation.y=π`), jänne ja nuoli venyvät oikeaan suuntaan.
- **Tikkaat:** Shift+R vaihtaa kaltevuutta (`poses:3`: pysty, nojaa 15°, nojaa 30°); yläpää pysyy WH:n korkeudella, törmäys ja kiipeäminen (`ladderAt`) seuraavat kallistusta.
- **Kiviversiot kaikista järkevistä osista:** kivinen portaikko (ontto), kivitikkaat, kivi-puoli- ja neljännesseinät (pysty/vaaka), iso kivipalkki, kivipylväät (ohut/lyhyt/pitkä),
  kivivinoseinä, kivipäätykolmio, kiviarkku, kivitynnyri (säilytys ja päivitykset toimivat; `PIECES[t].store` yleistetty `interact`issa). Mallit käyttävät `W`-materiaalia.

### v0.22 (erä 22)
- **Uudet esineet:** Puuhiili (`hiili`, polttoaine 10 yksikköä), Paistettu sieni, Rautakilpi, harvinaiset Hiidenjousi / Hiidenmiekka / Hiidenpanssari (tasot 10/12/14).
  Hiilen saa nuotiolla puusta (5 puuta → 2 hiiltä) tai ylipaistetusta ruoasta.
- **Grillinuotio** (`grilli`, kivi 6 + puu 4 + kupari 2): teline neljälle ruoalle, jokaisella oma aika (`{id,t,need}`, need 9–14 s). Kypsä ruoka pysyy telineessä
  (näkyy värinä raaka → ruskea → musta); `t ≥ need` kypsä (liha → paisti, sieni → paistettu sieni), `t ≥ 2·need` ylipaistunut → **hiili**. E ottaa kaikki
  valmiit. Sama logiikka nuotiolla (3 paikkaa). Tulen polttoaine: puu +1, hiili +10 (`FUEL_MAX` 40; `fireInteract()` actions.js).
- **Hiili polttoaineena:** nuotio/grilli (+10), sulatusuuni (1 hiili = 10 puun verran, max 20), **seisova soihtu** palaa nyt `p.data.burn` s (5 min aluksi,
  puu → 10 min, hiili → 30 min; sammuu nollaan, uudelleensytytys E:llä).
- **Viholliset pelkäävät tulta:** palava nuotio/grilli (7 m), seisova soihtu (5 m) ja pelaajan soihtu (6 m, ei luolastossa) → mobi kävelee pois päin (`fearT`, `fireSrc`);
  Kalmanvartija ja ylimys eivät pelkää.
- **Piiritys:** ovet (myös suljetut) eivät estä näköyhteyttä (`pointBlocked`, `losClear(...,doors)`), mutta iskut eivät mene suljetun oven läpi. Jos tie on tukossa,
  vihainen mobi valitsee lähimmän ovi/ikkunaseinän (`nearestOpening`, `m.siege`) ja hajottaa sen 2× vahingolla.
- **Jousi:** täysi veto 1,6 s (laatu 2: 1,3 s, laatu 3: 1,07 s); `bowDrawTime()`. Vajaa veto: vahinko .2+.8k, nopeus (14+36k)·(1+.1(q−1)), laatu pienentää nuolen painovoimaa
  (7/(1+.3(q−1))) → suorempi ja kauemmas. Uusi jousimalli (kaari vatsa eteenpäin, jänne + nuoli vedossa, `updateBowMesh`), pysyy pystyssä (`rotation.x = −armL.rotation.x`).
- **Taso ja XP** (progress.js): `flags.xp`, `needXp(n)=50+30n`, taso 1–20. XP: tavoitteet, saavutukset (+50), tapot (hp/5+3), ensimmäinen valmistus (+6) ja rakennus (+4).
  Valmistusohjeilla `lvl` (lukittu = "Taso N"), valmistusvalikossa välilehdet (Alkupeli/Työkalut/Aseet/Varusteet/Ruoka/Muut).
- **Saavutukset** (15 kpl, `ACH`): pysyvät pienet bonukset (`BON`: enimmäisterveys, kestävyys, kantokyky, nopeus %). Laskurit `flags.cnt` (`bump()`).
- **Tavoitteet:** 28 yksinkertaista järjestettyä tavoitetta (`GOALS`, siirretty ui.js:stä progress.js:ään, id:t). Vanhat tallennukset muunnetaan (`migrateProgress`, `flags.gv`).
  Panelissa **J**: taso, saavutukset, tavoitelista, tason avaamat ohjeet. HUD:ssa tason palkki (`#lvlbox`).
- Uusi tiedosto `js/progress.js` (latautuu ui.js:n jälkeen, ennen save.js:ää).

### v0.21 (erä 21)
- **Pelaajahahmo uusiksi** (`makePlayer()`, models.js): pehmeä low-poly – pyöreät raajat (sylinterit/pallot, `smat()` ilman flatShadingia), kiharat hiukset
  ja parta, ei hattua; alkukantaiset vaatteet: nahkatunika, turkisharteet, vyö ja pussi, turkisreunaiset saappaat. Panssari värjää tunikan ja hihat
  (`fig.cloth`). Aseet (`makeHeld`): pyöreät varret (`shaft`), muotoillut terät (`poly()` = ExtrudeGeometry sivuprofiilista): kirves, miekka, lapio, keihäs,
  kaareva hakku, piikkinuija, soihtu. Jousi ennallaan (erä 22).
- **Varjot ja valot:** aurinko .85 → 1.4, taivasvalo .12+.4·valo → .07+.2·valo, ambient pienemmäksi; pistevalot ×1.7 ja pidemmälle (22 m), käsisoihtu 3.4.
- **Tilat** (`effects()`, `calcFx()` environment.js): jokaisella kuvaus ja ajastin, `P.fx` = {speed, dmg, stamRegen, hpRegen} kertoimet vaikuttavat
  kävelyyn, iskuun ja palautumiseen. Näkyvät HUD-chipeinä (tooltip) ja repun vieressä "Tilat"-laatikossa. Uusia: Nälkäinen (<25), Vatsakipu (syöminen
  kun kylläisyys ≥ 85: 75 s, kramppi vie kestävyyttä), Märkä näyttää ajastimen. Kylmä −7 % kävely, −10 % isku, −40 % kestävyyden palautus.
- **Taivas:** 46 liikkuvaa pehmeää pilveä (`CLOUDS`, `updateClouds()`), peitto säästä (`WEATHERS.*.cloud`), tuuli kuljettaa niitä; aurinko ja kuu jäävät pilvien taakse;
  pilvet tummuvat ennen sadetta (`wDark` k=.12; sade alkaa vasta kun `wDark/W.dark` > ~.6–.9), välkkyvät salamasta; harvinainen näkyvä salama (`strikeBolt()`,
  35 % myrskyn iskuista).

### v0.20 (erä 20)
- **Puutekstuurit:** `bxw()` (render.js) skaalaa laatikon UV:t mittoihin (u = pituus/G, v = korkeus/WH); kaikki puuosat (aita, portaat,
  palkit, pylväät, ovi, työpenkki, arkku, sänky) käyttävät `MAT.wood`ia. Seinän tumma pylväs poistettu.
- **Ovi kaksipuoleinen:** ripa kummallakin puolella, aukeaa pelaajasta poispäin (`p.data.dir` ±1, sarana samassa kohdassa;
  tallentuu `d:{open,dir}`).
- **Pystykohdistus:** H vaihtaa auto / pysty (askel `VSTEP`=WH/4=0,65 m) / 3D (näkyy myös seuraavan kerroksen ruudukko);
  Q nostaa ja Z laskee haamua (`buildLift`).
- **Hiiri:** `contextmenu` estetty koko sivulla; oikealla avattu valikko ei valitse korttia 400 ms:iin (`panelOpenedAt`).
- **Rakennusvalikko:** puuteemainen, läpinäkymätön, välilehdet (`BUILD_CATS`; Alkupeli oletuksena = osat joilla `alku:1`),
  aineet punaisella puuttuessa ("Puu 0/12", `costChips`).
- **Säilytys:** Tynnyri (12 paikkaa). Säiliön laajennus (`STORE_UP`: taso 2 tervaspuu 6, taso 3 kupari 6 + nahka 4; +8 paikkaa/taso).
  Reppu: `P.packLv` 0–2, `PACK_UP` (nahka 6 + puu 4; nahka 12 + kupari 4), +8 paikkaa ja +40 painoa/taso (`setPack`, `invN()`).
- **Uudet osat:** ikkunaseinä, puoli- ja neljännesseinät (pysty/vaaka, `dim`), pylväät (ohut/lyhyt/pitkä, `col`), palkki ja iso palkki
  kallistuvat Shift+R:llä 5 asentoa (0, 22,5, 45, 67,5, 90°), tikkaat (`ladderAt()` player.js: W/Välilyönti ylös, S alas),
  ontot **Portaat** (`portaat_ontelo`, Shift+R: tavallinen/jyrkkä/loiva, `stairGeom`); vanhat portaat nimeltä **Raput**.
- **Kiviversiot** (`base`+`stone:1`): kivilattia, kiviikkuna, kiviovi, kivipylväs, kivipalkki, kiviraput; **Kivikatot**-kategoria
  (kivikatto, loiva kivikatto, kiviharjakatto). `bt(t)` palauttaa muodon antavan perustyypin.
- **Tallennus v8:** `P.packLv`, säiliöiden `lv`, ovien `dir`.
- Siirretty erään 22: valmistusvalikon kategoriat/Alkupeli (liittyy tavoitteisiin ja avautuviin reseptteihin).

### v0.19 (erä 19)
- **Päätykolmio tasakylkiseksi:** `kolmio` = pohja G, kärki keskellä korkeudella G/2, sopii yhden ruudun harjakaton päähän
  ja katon kääntökohtaan. **Vinoseinä pysyy** suorakulmaisena kolmiona (G × WH). Vanhat `kolmio`-tallennukset saavat uuden
  muodon automaattisesti (sama tyyppi, törmäys lasketaan uudelleen).
- **Kolmioiden tekstuuri:** `triMesh()` normalisoi UV:t (u = x/G, v = y/WH), joten lankkukuvio on yhtä harva kuin seinässä
  (aiemmin ExtrudeGeometryn metriset UV:t tiheyttivät kuvion).
- **Neljä asentoa:** `PIECES.kolmio/vinoseina` `flip:1`; **Shift+R** vaihtaa asentoa (normaali, peilattu, ylösalaisin,
  ylösalaisin peilattu; `buildPose`, `cyclePose()`), R kääntää 45° ja G kohdistustilaa. Pose tallentuu (`p.f`, tallennuksessa `f`).
  Haamu rakennetaan uudelleen asennon vaihtuessa; törmäysviipaleet lasketaan asennon mukaan (`pieceBoxes(t,f)`).
- **Uudet katot:** `katto_loiva` (loivempi: nousu G/2 / G, ~27°) ja `harjakatto` (yksi ruutu, kaksi lappeita, harja G/2 korkeudessa
  keskellä). Kaikki katot (`roof:1`) ovat kävelykelpoisia (portaat), vain yksi katto ruutua kohden. Testi: nousu 2,5 / 1,25 / 1,25 m.
  Olkireunus matalissa päissä (`roofSlope()`).
- Testi: kolmion/vinoseinän laatikot ja asennot, UV-alueet (vino u 0–1, v 0–1, kolmio v 0–.48), tallennus/lataus `f`,
  Shift+R / R, katot, roof-duplikaatti estetty, vanha kolmio uuteen muotoon, ei konsolivirheitä.


### v0.18 (erä 18)
- **Kohdistustilat (G, vasara kädessä):** `snapMode` (building.js) = ruudukko (oletus), puoli (G/2-askeleet), vapaa
  (.25 m), reuna (reunajatko). Tila näkyy rakennusvihjeessä. Ruudukko/puoli: läpinäkyvä `THREE.GridHelper`
  (10×G, puolitilassa 20 jakoa) haamun ympärillä. Myös kalusteet (vapaat osat) kohdistuvat ruudukkoon.
- **Kohdistus suosii rakennettua osaa:** `buildRaycast` valitsee osan, jos se on enintään 1 m maata kauempana.
  Maahan tähdätessä viereinen lattia (≤1,6·G) määrää ruudukon paikan (`ox,oz`) ja korkeuden, eli uusi osa jatkaa
  lattian ruudukkoa vaikka lattia olisi rakennettu vapaasti.
- **Reunajatko** (`edgeSnap`, v0.65 alkaen `smartSnap`, ks. versioloki): seinän sivusta → jatke samaan suuntaan; seinän päältä → pinoaminen; lattian päältä:
  lattia → viereinen lattia, seinä → lattian lähin reuna (suunta automaattisesti); seinän sivusta lattia → viereen.
- **R kääntää 45°:** `buildRot` 0–7, `p.rot` on nyt kahdeksasosakierroksia (`rotation.y=rot·π/4`). Parittomat kierrot:
  `worldBoxes` jakaa laatikot ~.4 m paloihin ja kiertää ne (AABB-palat). **Tallennusversio 7:** v<7 → `r*2`.
- **Palkit:** `palkki` (G pitkä, .22 m, puu 1) ja `palkki2` (2·G, .3 m, puu 2, päät ruudukon reunoihin `span2`),
  snap 'wall': asettuvat maahan, seinän päälle tai lattian reunalle.
- **Välkkymisen esto (z-fighting):** jokaiselle osalle hieman erilainen mittakaava (`hash(x,y,z)`, ≤.4 % / 8 askelta),
  joten päällekkäiset, samassa tasossa olevat pinnat eivät enää taistele. Testi: 8 vierekkäistä seinää → 5 eri mittakaavaa.
- Testit: ruudukko/puoli/vapaa-sijainnit, 45° seinä (7 laatikkoa, pelaaja ei kävele läpi), reunajatkot, ruudukon linjaus
  viereiseen lattiaan, raycast suosii osaa, palkit, tallennus v7 ja v6→v7.


### v0.17 (erä 17)
- **Puu uusiutuu lähelle:** `respawnNode(n)` (resources.js): puu uusiutuu enintään 5 m, kasvi 3 m alkuperäisestä paikasta
  (`n.ox,n.oz`), 10 yritystä, ehdot: sama biomi, maa (h>1), ei `nearBase`, ei toista solmua 2,5 m:ssä, ei lähempänä
  `LOC`-paikkaa kuin alkuperäinen. Muuten alkuperäiseen paikkaan. Uusi satunnainen koko (`treeS()`), törmäys ja
  ruudukko siirretään (`moveNode`), sama puu on täysin normaali (hakkuu, kaato, tukit, myrsky). Testi: 40 puusta 36
  siirtyi, suurin siirto 4,93 m. Tallennus v6: `moved` (siirtyneet solmut), `terra`. Uusi peli palauttaa alkupaikat.
- **Sade ei tule katon läpi:** sadepisarat ovat maailmakoordinaateissa ja pysähtyvät `roofTopAt(x,z)`:aan (maa tai
  rakennuslaatikon yläpinta, lasketaan kun pisara syntyy); ei raycastia joka kehys.
- **Sisävalo:** `indoorScore()` (8 sädettä 6 m, ≥5 osumaa = sisällä) 0,5 s välein; `indoorK` himmentää `hemi` (−60 %), `amb`
  (−50 %), aurinko/kuu (−70 %) ja poistaa hemisfäärin sinisen sävyn. Testi: sisällä hemi 0,41×, aurinko 0,32×. Seinämeshit G+.02.
- **Lapio:** `lapio` (`cat:'shovel'`, ryhmä 'weapon'), resepti puu 4 + kivi 2. Hiiren vasen (pohjassa toistuu .45 s välein)
  tasoittaa maata katsottavassa kohdassa (≤6 m) kohti jalkojen korkeutta, säde 3,2 m, ±.4 m / käyttö, pehmeä reuna (`sstep`),
  kestävyys −6. Päivittää `HGT`-ruudukon, maastoverkon ja solmujen korkeudet; ei rakennusten lähellä ("Rakennus on tiellä.").
  Muokatut kärjet tallentuvat (`TERRA`, `HGT0`). Testi: 3,3 m kumpu tasoittui 14 käytöllä (≤.4 m/käyttö).


### v0.16 (erä 16)
- **Putoamisvahinko ×2:** `(-vy-15)*6` (ennen ×3). 14 m pudotus ≈ 59 vahinkoa. Korjattu samalla
  vahinkonumeron puuttuva z-koordinaatti (`floatText`).
- **Esineet katoavat maasta 5 min jälkeen** (`DROP_LIFE=300`), vilkkuvat viimeiset 15 s. Hautakasat eivät katoa.
- **Näköyhteys kaikille:** myös pakenevat eläimet (peura) huomaavat pelaajan vain näköyhteydellä
  (`m.los` lasketaan kaikille <45 m). Vihollisilla näköyhteys oli jo (erä 9).
- **Vasaralla korjaus (F):** katsottava rakennus korjataan täyteen; hinta = vaurion osuus rakennuksen
  aineista (vähintään 1 kutakin). Ehjästä tulee viesti, puuttuvista aineista lista. Vihje rakennuspalkissa.
- **Ei päällekkäisiä rakennuksia:** sama osa samaan paikkaan (myös käännettynä) kielletty, ja pystysuuntainen
  päällekkäisyysmarginaali mitoitetaan ohuiden osien mukaan (lattiat .2 m eivät enää mene päällekkäin).
- Regressiotestit (erät 7–15) ajettu uudelleen.


### v0.15 (erä 15)
- **Ukkosen ääni pois** (toistaiseksi): salama välähtää edelleen, `sfx('thunder')` poistettu.
- **Myrsky kaataa puita:** jokaisella salamalla 12 %:n todennäköisyys, että puu 3–40 m päässä kaatuu
  satunnaiseen suuntaan (`stormFellTree`). Kaatuvan puun alle jäävä (puun pituus, sivulla ±1,4·s m)
  menettää 80 % maksimiterveydestä (`crushPlayer`). Testissä ~9 kaatoa / 100 salamaa.
- **Mobin ulottuvuus 3D:ssä:** `mobReach(m,dist)` = vaakaetäisyys + pystyväli mobin iskukohdasta
  (biped 1 m·s, nelijalkainen .6 m·s) pelaajan vartaloon (0–1,8 m). Seinän päällä seisovaa ei
  enää lyödä juurelta (testi: ulottuvuus 2,25 > 1,95).
- **Kamera pehmeämmäksi:** esteen etäisyys 30 näytteellä (ennen 12), kamera tulee lähemmäs nopeasti
  ja palaa hitaasti (`camD`), kohteen korkeus pehmennetty (`camTY`, portaat/askelmat). Seinän vieressä
  kävellessä suurin nykäys 0,008 m/kehys.
- **Uusiutuminen:** nukkuessa vain kaadetut puut ja poimitut kasvit uusiutuvat (ei enää uusia
  puita). Rakennusten (myös arkku, sänky, työpenkki) `BENCH_R`×1,5 = 30 m:n säteelle ei uusiudu
  mitään (myös ajastettu `respawnNodes`) eikä synny eläimiä/vihollisia (`nearBase`).


### v0.14 (erä 14, käyttäjän toive)
- **Aarnipuu uudelleen:** paksu runko ja 7 kerrosta leveitä, alaspäin roikkuvia havuoksia (`aarniGeo()`),
  alimmat kärjet ~1,5–3 m korkeudessa; ~1270 kolmiota/puu. Tiheys .13→.085 (latvukset ovat leveitä).
- **Aarnimetsä isommaksi** kaikilla kartoilla (säteet ~1,5×) ja täyteen pensaita: uusi koriste-solmu
  `pensas` (kind 'deco', ei törmäystä eikä toimintoa, ei varjoa), aarnissa ~55 % ruuduista, metsässä 4 %.
- **Sumuisempi ja pimeämpi:** sumu near 6–40 / far 45–165 (ennen 8–60 / 55–230), Aarnimetsässä near 3 /
  far 38. Taivas harmaampi, yö tummempi, aurinko ×.85, kuunvalo .2, hemi .12+.40·valo, amb .06+.05·valo,
  Aarnimetsän valo ×.55.
- **Kartta:** tuntematon alue on läpinäkymätöntä pilviverhoa (`FOGIMG`, fbm-kohina), maastoa ei erota.
  Paljastussäde 40 m → 24 m (6 ruutua).
- **Näkyvyysetäisyydet** sumuun sopiviksi: `VIS_R` puut 130, kivet 110, poimittavat 60, pensaat 55.
  Mittaus (swiftshader): ~610 k kolmiota (ennen erää 515 k), päivitys ~0,3 ms.
- **Tallennusversio 5:** pensaat muuttivat solmujen numeroinnin, joten v<5 tallennuksen kaadettujen
  solmujen lista ohitetaan (kaikki kasvaa takaisin); muu tila säilyy.


### v0.13 (erä 13)
- **Kolme karttaa** (`MAPS` world.js): Hiidenmaa (alkuperäinen, maasto ennallaan), Kalmansaaret
  (saaristo, saaret yhdistetty matalilla hiekkasärkillä, vuori pohjoissaarella) ja Tunturinniemi
  (iso vuoristo pohjoispuoliskolla). Esiasetus: kohinan siirtymä, vuoret (`mtn` tai `peak`), nummi,
  järvet, Aarnimetsät, saaret/särkät ja `LOC`-paikat. Hautakumpu on aina lounaassa ja vuoret
  pohjoisessa, jotta riimukivien tekstit pitävät.
- **Valinta:** maailma rakennetaan skriptien latautuessa, joten `MAP_ID` luetaan
  `localStorage['hiidenmaa_map']`ista. Uusi peli arpoo kartan; jos se on eri kuin nykyinen →
  `switchMap()` tallentaa valinnan, asettaa `sessionStorage['hiidenmaa_pending']` ('new'/'load',
  ladattava peli `hiidenmaa_data`) ja lataa sivun; `main.js` jatkaa automaattisesti.
  `beforeunload`-varmistus ohitetaan kartanvaihdossa (`reloading`).
- **Tallennusversio 4:** `mapId`. Jatka/tuo koodista vaihtaa tarvittaessa kartan ennen latausta.
  Valikko näyttää kartan nimen (`#mapName`) ja tallennuksen kartan.
- Testit (jokainen kartta): kaikki paikat maalla (h>1,1), kaikki saavutettavissa kävellen
  aloituspaikasta (3 m ruudukko, ei uintia), luolastoon meno ja paluu, alttarin teksti, tallennus
  sisältää `mapId`:n, kartanvaihto latauksen kautta käynnistää pelin oikealla kartalla. Ei virheitä.


### v0.12 (erä 12)
- **Työkalutasot:** `pick`/`chop`-arvo on taso. Hakut: piikivi 1, kupari 2 (uusi, ahjo: kupari 6, puu 3),
  rauta 3. Kirveet: kivi 1, kupari 2, rauta 3. `NODE.tier`: lohkare 1, kuparisuoni 1, rautasuoni 2,
  puut 1, aarnipuu 3. Liian heikko → "Tarvitset paremman hakun." / "Tarvitset vahvemman kirveen."
- **Rautasuoni:** 25 kpl vuorilla (h>22), hp 120, tier 2, antaa rautamalmia 2–4 + kiveä.
- **Sulatusuuni** sulattaa myös rautamalmin (oma jono `iore`/`idone`, 10 s/harkko, kupari ensin, 7 s).
  Uunin teksti näyttää molemmat; tallennus ja purku käsittelevät uudet kentät.
- **Rautavarusteet ahjoon:** rautakirves (chop 3, dmg 18; rauta 4, puu 3), rautahakku (pick 3, dmg 12;
  rauta 5, puu 3), rautamiekka (dmg 34; rauta 6, puu 2, nahka 2), rautapanssari (arm 22, slow .08;
  rauta 12, nahka 6). Kuvakkeet ja kädessä pidettävät mallit.
- **Aarnipuu** (hp 220·s²) vaatii rautakirveen; tukit antavat **tervaspuuta**. Uudet osat
  **tervaslattia** (hp 240) ja **tervasseinä** (hp 300), kumpikin tervaspuu 2, tumma `MAT.tarwood`,
  vauriotekstuurit toimivat (vauriomateriaali säilyttää sävyn).
- Testi: piikivihakku ei pure rautaan, kuparihakku louhii (8 iskua), uuni tuottaa 2 harkkoa,
  rautakirves kaataa aarnipuun → 2 tukkia → tervaspuuta, tervasseinä hp 300, tallennus/lataus ok.


### v0.11 (erä 11)
- **Kartta 3×:** `WS=1.75`, `HALF` 200→350, `GN` 350 (`GS`=2). Isot muodot lasketaan yksikkökoordinaateissa
  (x/WS), pienet yksityiskohdat metreinä; `LOC` kerrotaan WS:llä, reunan meri alkaa ~297 m. Luolasto
  `DUN` siirretty (900, 60, 900). Kartta `MAPC` 700 px, tutkimusruudukko `EXN`=175 (4 m ruudut),
  maailman raja `HALF+15`.
- **Tiheämpi metsä:** metsän puutiheys .42→.6, niityt pienemmiksi (spawnin niitty r 46→40, niittykohina
  <.4 → <.33). Biomit näytteistettynä: metsä 1626, vuori 579, nummi 293, niitty 245, aarni 155 (/4900).
- **Puiden koko:** `s` .6–2.0 (pienet yleisimpiä), hp ∝ s², törmäyssäde ∝ s, saaliit ∝ s.
- **Aarnimetsä** (`AARNI`, 2 aluetta, `biomeAt`→'aarni'): `aarnipuu` runko 1–1,5 m, korkeus 17–23 m, havusto
  ~10 m:stä ylöspäin, tumma sammalmaa. Biomissa sumu near 6 / far 60, valo ×.6 (`aarniK`). Aarnipuu
  vaatii kirveen tason 3 (`NODE.tier`) → "Tarvitset vahvemman kirveen." Spawnitaulukko `SPAWN.aarni`.
- **Tukit:** kaatunut puu jättää 1–2 tukkia (`spawnLogs`, iso puu s>1.3 tai aarnipuu = 2). Tukki on
  hakattava (hp 20·s), antaa puuta (aarnipuu: tervaspuuta) ∝ s. Puu itse antaa vain sivusaaliit
  (pihka). Tukit eivät tallennu (katoavat latauksessa).
- **Metsä kasvaa öisin:** nukkuessa `regrowForest()` herättää kaadetut puut, joiden 25 m:n säteellä ei
  ole rakennusta, ja istuttaa ≤40 uutta (instanssipooli `POOL`). Istutetut tallentuvat (`planted`).
- **Suorituskyky:** maisemainstanssit jaettu 10×10 ruutuun (`CHN`), joilla oma rajauspallo, ja
  lajikohtainen näkyvyys (`VIS_R` puut 150 m, kivet 120, poimittavat 60). Aiemmin instanssit piirrettiin
  karsimatta. Mittaus (headless swiftshader, ei vastaa oikeaa GPU:ta): ennen 236 k kolmiota, 63 kutsua,
  2566 solmua; jälkeen 515 k kolmiota, 157–168 kutsua, 10 945 solmua; päivitys 0,2–0,5 ms/kehys.
- **Tallennusversio 3.** Versio <3 (vanha pieni maailma): tavarat, tila ja eteneminen säilyvät, rakennukset
  ja hautakasat palautetaan tarvikkeina reppuun, pelaaja aloituspaikkaan.


### v0.10 (erä 10)
- **Pehmeä valon vaihto:** taivaan valo `light=sstep(-.4,.45,el)` (hämärä/aamunkoitto ~1,5 min),
  aurinko `sunK=sstep(-.12,.08,el)`, kuu `moonK=sstep(-.12,-.32,el)`. Valon suunta vaihtuu kuuhun
  vasta kun voimakkuus on 0 (testi: vaihto dayT .819, intensiteetti 0; suurin hyppy .043/askel).
- **Kuu:** `moon` (render.js) auringon vastapuolella, läikkäinen canvas-tekstuuri, `fog:false`.
  Kirkkaus ja kuunvalo `moonPhase()` = 8 päivän kierto (.2 uusikuu … 1 täysikuu).
- **Uudet säät** (`WEATHERS`): tuulinen (`tuuli`), tihku, myrsky (rankkasade, salama = taivas ja valot
  välähtävät, jyrinä `sfx('thunder')` .5–2 s viiveellä), lumisade (`lumi`, valitaan sateen sijaan kun
  pelaaja on vuorella tai y>20; hiutaleet näkyvät y>10, lumisade kylmettää ilman suojaa).
  Todennäköisyydet: selkeä 34 %, pilvi 20, tuuli 10, tihku 10, sade 12, myrsky 6, sumu 8. Tihku ei kastele.
- **Puut huojuvat:** puiden instanssimateriaali `treeMat` (vertex-shader, `SWAY.uWind`): kevyt huojunta
  aina, voimakas tuulella ja myrskyssä. Varjot eivät huoju.


### v0.9 (erä 8)
- **Kiinteä olkikatto:** `pieceBoxes('katto')` = 8 porrasviipaletta (viipaleen yläpinta G/8·(i+1), pohja
  max(0, yläpinta−.3), askel .31 m < `STEPUP`). Katolla voi kävellä (testi: nousu 2,5 m = G), katto
  ei läpäistä eikä estä liikettä talon sisällä (viipaleet ovat seinän yläreunan yläpuolella).
  `validPlace`: katto tarkistaa vain päällekkäisen katon ja ettei pelaaja ole viipaleen sisällä.
- **Olkikaton karhea reuna:** `TEX.thatchFringe` / `MAT.thatchFringe` (läpinäkyvä tausta, `alphaTest`),
  kaistale katon matalaan ja korkeaan päähän (poikittaiset päät) osittain katon päällä.
- **Paaluaita kestää mobit:** `PIECES.aita.mobProof=1`; `damagePiece(p,d,src)` ohittaa vahingon kun
  `src==='mob'` (ai.js jumittumiskohta antaa 'mob'). Piikkien vahinko mobille (6) säilyy, pelaajan
  tuhoamat/purku toimivat kuten ennen.
- **Vauriotekstuurit:** 3 kuntotasoa (hp > 66 %, 33–66 %, < 33 %). `damageMat(base,lv)` piirtää
  halkeamia (taso 2 myös reikiä, `alphaTest`) puu/kivi/olki-tekstuurin päälle ja välimuistittaa
  materiaalit; `setPieceDamage(p)` kutsutaan `damagePiece`ssa ja `addPiece`ssä (ladattu hp → oikea
  taso). Vain tekstuurilliset materiaalit (`MAT.wood/stone/thatch`) vaurioituvat; yksivärisissä
  osissa (aidan paalut, pylväs) ei näy vauriota.
- **Uudet osat:** `vinoseina` (G×WH) ja `kolmio` (G×G), snap 'wall', R peilaa (rot 2), malli
  `triMesh(h)` = Shape + ExtrudeGeometry (paksuus .2), törmäys 6 pystyviipaletta. Kolmio asettuu
  seinän päälle kun tähtää seinän yläpintaa.
- **Työpenkin alue:** `BENCH_R=20` (pieces.js). `makeBenchRing` luo maastoa seuraavan oranssin
  nauhan (128 segm.), `updateBenchRings()` näyttää sen vain vasara kädessä. Virheviesti
  "Rakenna työpenkin alueelle (oranssi raja)." (jos penkkiä ei ole: "Rakenna ensin työpenkki.").
- Testit (Playwright): katto 8 laatikkoa ja nousu 2,5 m, kolmiot 6 laatikkoa, aita ei vaurioidu
  mobilta mutta pelaajalta kyllä, seinä mobilta vaurioituu, tasot 0/1/2 ja materiaalin vaihto,
  ladattu hp=20 → taso 2, rengas piilossa/näkyvissä, alueen sisä/ulkopuoli, ei konsolivirheitä.


### v0.8 (erä 9)
- **Näköyhteys:** `losClear(ax,ay,az,bx,by,bz)` (collision.js): askel .3 m, `pointBlocked`, päiden .4 m
  ohitetaan. Silmäkorkeudet: mob `mobEyeY(m)` = y+1.2 (pomo +4), pelaaja y+1.3.
- **Jahti vaatii näköyhteyden:** `updateMobs` laskee `m.los` ~5 kertaa sekunnissa (välimuisti, ei
  joka kehyksellä). Jahti alkaa vain näköyhteydellä; ilman sitä jahti päättyy 3 s kuluttua (`m.noLos`)
  ja viha nollataan (`angry=false`, `lastHit=-99`) vaikka mobia olisi lyöty. Seurauksena mobit
  eivät enää jää hakkaamaan seinää loputtomiin. Pomo (`bossAI`) ennallaan.
- **Mobin isku:** osuu vain jos `losClear` JA keskipisteiden etäisyys < `range+.25` (ennen
  `range+r+.4`) JA katse f > .5 (ennen .3). Ei koskaan seinän läpi.
- **Pelaajan isku** (`doMeleeHit`): mobit sekä puut/kivet ohitetaan ilman näköyhteyttä.
- **Eläimet:** kyykyssä (`P.crouch`) peura ei säiky lainkaan (säikkyy vain lyönnistä, pystyssä < 9 m).
- **Hiiviskelyisku:** kyykyssä lähitaistelu mobiin, joka ei ole chase/flee-tilassa (ei pomo) = vahinko
  ×2 ja keltainen "Hiiviskelyisku!". Koskee vain lähitaistelua, ei jousta.
- Testi (Playwright): seinä katkaisee näköyhteyden, mob seinän takana ei jahtaa, isku seinän läpi
  ei osu (kumpaankaan suuntaan), jahti katkeaa 3 s jälkeen ja viha nollautuu, sneak 16 vs 8
  vahinkoa, peura ei säiky kyykyssä, ei konsolivirheitä.


### v0.7 (erä 7)
- **Kyykky (C, pidä pohjassa):** nopeus max 2,3 m/s, ei juoksua, hahmo madaltuu (`fig.g.scale.y`) ja
  kamera laskee (`P.crouchK`), HUDissa "Hiipii". Törmäyskorkeus pysyy ennallaan. Hiipiessä
  vihollisten huomaamisetäisyys (`aggroR`) puolittuu ja peura/eläimet säikkyvät vain alle 3 m:n
  päästä (muuten 9 m). TULKINTA: käyttäjän viesti sanoi "kasvaa tuplasti", mutta tarkoitus oli
  selvästi hiipimisen hyöty, joten huomaamisalue PIENENEE puoleen.
- **Huomaamisalueet pienemmiksi** (viholliset juoksivat liian kaukaa): `aggro` hiisi 17→12,
  susi 28→18, kalmo 20→14, ylimys 16→12; peuran pakenemisraja 11→9 m. Pomo ennallaan (60).
- **`beforeunload`:** selain kysyy vahvistuksen ennen sivun sulkemista/päivitystä (Ctrl+W jne.),
  kun peli on aloitettu (ei voiton jälkeen).
- **Koko näyttö: F → K.**
- **Kädet eivät enää teleporttaa:** käsien tavoitekulmat lasketaan joka kierroksella ja `armR`/`armL`
  seuraavat niitä pehmeästi (`lerpAngle`, nopeus 14, iskun aikana 32). Harteiden siirtymä (`armSh`)
  on myös pehmeä. Jos lyöntinappi on pohjassa, palautus menee suoraan seuraavan iskun
  nostoasentoon (`swingPose(...,hold)`) eikä lepoon, ja vasen käsi pysyy kirveen varressa.
  Selaintesti: suurin kulmamuutos 0,37 rad/kehys (60 fps), lepoasennossa vain 1 kehys / 240.


### v0.6 (erä 6, korjauserä)
- **Välimuisti:** `index.html`:n kaikki `<script src>`- ja `css`-linkit saavat `?v=0.6`. Nosta
  numero joka erässä (sääntö CLAUDE.md:ssä), muuten raw.githack/selain näyttää vanhat JS-tiedostot.
- **Kädet peilikuvana korjattu:** hahmo katsoo +z:aan, joten +x on vasen. `makeBiped`: `armL` on nyt
  +x, `armR` -x. Ase on oikeassa kädessä, kilpi/soihtu vasemmassa. Kilpimalli peilattu (ulkopinta
  +x), torjunta-asennon `rotation.z` -.5 → -.3. Koskee myös vihollisia.
- **Iskukaari:** `swingPose()` (player.js): nosto ylävasemmalle (0–55 % `hitAt`:sta), isku alaoikealle
  niin että osuma (`doMeleeHit`) tulee iskun LOPUSSA, palautus lepoon. Aiemmin osuma tuli käden
  ollessa ylhäällä.
- **Kirves kahdella kädellä:** `gripWithLeft()` osoittaa vasemman käsivarren varren kohtaan
  (`heldMesh` z=.35), harteet vedetään iskun ajaksi lähemmäs (±.2), sivukaari ±.35. Testattu
  selaimessa: kädet pysyvät .33–.39 m päässä toisistaan koko iskun. Jos vasemmassa kädessä on
  kilpi/soihtu, isku on yhden käden isku (`offBusy`).
- **ESC:** paneelin sulku Escillä ei enää pyydä hiiren lukitusta (`closePanels(keep,skipLock)`),
  `pauseGame` ohitetaan 600 ms paneelin sulkemisen jälkeen (`panelClosedAt`). Taukovalikossa Esc
  sulkee `#opts`-paneelin tai palaa peliin (400 ms viive `pausedAt`). Uusi **F**: koko näyttö +
  `navigator.keyboard.lock(['Escape'])`, jolloin Esc ei poistu koko näytöstä; lukitun hiiren
  aikana Esc pausettaa pelin itse.
- Testaus: three.js r128 haetaan npm:stä (`npm install three@0.128.0`) ja Playwright ohjaa
  cdnjs-pyynnön siihen (`page.route`), koska cdnjs on pilviympäristössä estetty.


### v0.5 (erä 5)
- Toisen käden varustepaikka: kilpi ja soihtu ovat nyt omaa `offhand`-ryhmäänsä (ei enää
  `weapon`-ryhmässä). Oikea käsi pitää yhden aseen/työkalun (`weapon`/`bow`/`hammer`-ryhmä,
  ennallaan), vasen käsi voi samaan aikaan pitää kilpeä TAI soihtua (`equipGroup()`,
  `equipped('offhand')` state.js:ssä). Jousi vaatii edelleen molemmat kädet, syrjäyttää
  automaattisesti kilven/soihdun ja päinvastoin.
- Soihtu ei enää ole käytettävä lähiaseena (menetti `dmg`/`dt`/`range`-kentät) – se on puhtaasti
  valoa antava toisen käden tarvike, jota voi pitää yhdessä oikean käden aseen kanssa.
- Kirveen kaksin käsin -hakkausanimaatio käytössä vain kun vasen käsi on vapaa. Jos vasemmassa
  kädessä on kilpi tai soihtu, kirves iskee yksin käsin (`P.atk.offBusy`).
- Yleistä lyöntianimaatiota parannettu: myös muut kuin kirves-iskut (miekka, nuija, keihäs,
  nyrkit) tekevät nyt pienen viistoliikkeen suoran pystyiskun sijaan.
- Puolustusanimaatio pehmeämmäksi: käsi liukuu torjunta-asentoon (`lerpAngle`) eikä hypähdä
  suoraan paikalleen, ja asennossa on pieni jatkuva huojunta.
- ESC ei enää voi vahingossa avata tauko/alkuvalikkoa kun jokin paneeli (reppu, rakennus,
  kartta, arkku) on auki – Escape-näppäimen käsittelijä asettaa `suppressPause`-lipun ja
  `pauseGame()` tarkistaa myös `openPanel`-tilan.
- Päävalikko: "Palaa peliin" / "Jatka matkaa" on nyt ylimpänä, "Uusi peli" sen alla.
- "Tallenna nyt" -painike näyttää nyt hetkeksi "Tallennettu ✓" -tekstin itsessään, ei vain
  piilotetussa asetuspaneelissa.

### v0.4 (erä 3)
- Kirveen puunhakkausanimaatio muutettu viistoksi iskuksi (ylävasen → alaoikea) suoran
  pystyiskun sijaan. Molemmat kädet liikkuvat yhdessä (kaksin käsin kiinni kirveessä).
  Koskee vain kirvestä/kuparikirvestä (`w.chop`), muut aseet iskevät kuten ennen.
- "Liian uupunut" -viesti tulvi näytölle 30 kertaa sekunnissa, kun hyökkäysnappia pidettiin
  pohjassa kestävyyden ollessa lopussa. Viestille 1,2 s cooldown (`lastStamMsgT`), ei enää
  tulvi.
- Kirveen terä osoitti kädessä ylöspäin; mallin pään tarjoaminen käännetty (`makeHeld()`:n
  kirveen pään y-siirtymä .1 → -.1), terä roikkuu nyt alaspäin kuten oikealla kirveellä.

### v0.3 (erä 2)
- Yläkulman/isoman kartan pelaajanuoli osoitti 180 astetta väärään suuntaan (suunta oli käännetty
  ylimääräisellä puolikierroksella). `drawPlayerArrow()`:n kierto korjattu `-camYaw+Math.PI` →
  `-camYaw`, nuoli osoittaa nyt oikeasti sinne minne katsoo.
- Jokaisella lyöntiyrityksellä kuului terävä "swing"-ääni riippumatta siitä osuiko mihinkään.
  Poistettu `startAttack()`:sta – ääni kuuluu edelleen kun oikeasti osuu puuhun, kiveen tai
  olentoon (`chop`/`pick`/`hit`-äänet pysyvät).
- Harmaasuden juoksunopeus 5,4 → 4,6 m/s, sama kuin pelaajan kävelynopeus.

### v0.2 (erä 1)
- Peli jaettu tiedostoihin `css/` ja `js/`, lisätty `CLAUDE.md` ja tämä muistio.
- Ovesta ei päässyt läpi: yläpalkki alkoi 1,7 m:ssä ja pelaaja on 1,8 m. Oviaukko nyt 1,7 × 2,3 m.
- Rakennusosat isommiksi: ruudukko 2 → 2,5 m, seinät 2 → 2,6 m.
- Seinä ja ovi asettuvat viereisen lattian pintaan.
- Portaat 4 → 6 askelmaa, nousevat täyden kerroksen.
- Harmaasuden juoksu 8 → 5,4 m/s (vähän kävelyä nopeampi, juosten pääsee karkuun).
- Tallennusversio 2. Version 1 rakennukset latautuvat vanhoille paikoilleen, eivät osu uuteen ruudukkoon.

### v0.1
- Ensimmäinen pelattava versio yhtenä HTML-tiedostona.

## Ideajono

### 📦 Pudotetut esineet kevyemmiksi – ✅ TEHTY v3.87 (`icoExtrude`)
- Jatkoidea: sama pursotus käsissä pidettäviin litteisiin esineisiin (jos niitä tulee).

### 🎵 Musiikki (v3.61)
- **Käyttäjä tuo lisää maailman kappaleita** (metsät, niityt: liikaa toistoa). Kun tulevat: `music/raw/maailma/<nimi>.mp3` → `MUSIC_EV` + ryhmäkuvaus (`process_sounds.py`) →
  `MUS_BIO`-soittolistaan (main.js) painoineen. Jäähdytys `muRecentK` on jo käytössä.
- **Uusi kappale näytöntallenteena (Game DVR)?** Aja ensin `python3 tools/korjaa_katkot.py music/raw/<…>.mp3` (raportti); jos katkoja, alkuperäinen `music/odottaa/<nimi>_alkuperainen.mp3`
  ja korjaus samalla nimellä raw-kansioon (KORJAUKSET 138). Sunon omat lataukset ovat ehjiä.
- `pomot/vartija_puolivali.mp3` on yhä 288 tavun paikkamerkki (puolivälin kappaletta ei ole annettu) – `vartijan_legenda` jatkuu sen tilalla.
- Lopputekstien ideat: oma "kiitos pelaajille" -lista (pelaajan nimi muiden joukossa), lopputekstit uudelleen katsottavissa Edistyminen-paneelista voiton jälkeen.

### 📱 Mobiili v3.49 jälkeen (ehdotuksia, kysy käyttäjältä)
- ~~PWA~~ manifesti + kuvakkeet tehty v3.50; puuttuu vielä service worker (pelaaminen ilman verkkoa).
- Tärinän voimakkuuden säätö; haptiikka myös omasta lyönnin osumasta (nyt vain saadusta vahingosta).
- **Google Play:** PWA → TWA (Bubblewrap); kehittäjätili 25 $ kertamaksu → vain käyttäjän luvalla. **App Store:** Applen kehittäjätili 99 $/v + Mac/Xcode (Capacitor-kääre) → vain luvalla.
- Siirtoliukusäädin (`#splitDlg`) ja raahaus kosketuksella tarkemmin; napin paikkojen ja koon säätö (kuten mobiilipeleissä); ohjainten läpinäkyvyys-asetus.
- Suorituskyky puhelimella: automaattinen esiasetus Low/Medium ensikäynnillä, jos `MOB.det`.

### 💡 Ideat kalastuspäivityksen (v3.14–v3.16) jälkeen (ei tehty – ehdotuksia)
- `sounds2/`-käsittely `process_sounds.py`:hin, kun ensimmäiset kalastusäänet tulevat (avaimet `kalastus/…`, `tkSnd`).
- Kalakilpailu / päivän saalis: NPC-kalastaja tai ilmoitustaulu, joka ostaa harvinaisia luokkia; kalojen arvo kauppatavarana uuden saaren kanssa.
- Vene ja laituri (jo jonossa), pilkkiminen jäältä talvella (rautapilkki valmiina), uistelu veneestä virvelillä.
- Viehekotelo pakin sisään (omat lokerot), viehteiden maalaus pöydällä (väri vaikuttaa jo `lureCond`-kertoimiin).
- Nimikkeen valinta itse saavutetuista (näkyy HUDissa), tasoille 31+ kosmeettisia palkintoja (värit, kehykset), ei tehoja.
- Kalakirjaan muistiinpanot / tarrat (pelaajan oma teksti) ja kuva ennätyskalasta naulakkoon.

### 💡 Ideat v3.08:n jälkeen (ei tehty – ehdotuksia, kysy käyttäjältä)
- Istutetun puun kasvuvaihe ja kastelun/madon tila näkyviin (esim. katsoessa tai F-tarkastelussa) myös ilman vesikulhoa/matoa kädessä.
- Kastelukannu (useampi kastelu yhdellä täytöllä), sadevesi kastelee ulkona olevat taimet ja lohkot automaattisesti.
- Uudet kalat pataruokiin (kuhakeitto, muikkupaistos, savusiika) ja vesien nimet uusien lajien mukaan uusissa maailmoissa (vanhat nimet pidettävä ennallaan).
- Vihjeportaille pikanäppäin tai valinta uuden maailman luonnissa ("kokenut pelaaja").

### ⏭️ SEURAAVAT ISOT TYÖT (käyttäjä 18.11.) – A ja B TOTEUTETTU v3.06; C (uusi saari) odottaa
**Työjärjestys (käyttäjä):** 1) lista A (16 kohtaa nykyiseen peliin) + onkimispäivitys (B) → 2) uusi saari (C) myöhemmin. **Early Access 2.0** isoon päivitykseen.
**Työtapa (käyttäjä, kohta A6):** kysy KAIKKI tarvittavat kysymykset alussa, keskeytä työ enintään 2 kertaa. **Jatkossa uudet äänet kansioon `sounds2/`** (käyttäjä).
Lue tämä osio ja vastaukset ennen jatkamista; kysymättä on vielä uusiutumiskysymykset 5–12 ja listan A/B tarkennukset (ks. "Avoimet kysymykset").

#### A. Lista nykyiseen peliin (16 kohtaa)
1. **Jäätären ulottuvuus (Routaluola):** jäälätäköitä – niissä kitka lähes nolla, pelaaja liukuu; pitkillä käytävillä pitkiäkin lätäköitä.
2. **Onkiminen** (ks. B): vaikeaa, kala 1–5 min välein; 1 raaka kala ruokkii kuten puolukat (h 5), paistettuna kuin paistettu pienriista (h 25). Äänet extra-kansioon omaan kansioonsa
   (huom. jatkossa uudet äänet `sounds2/`:een – tarkista käyttäjältä, kumpi koskee onkimisen ääniä).
3. **Ultra:** kellertäviä rikkakasveja/heiniä, pituus nykyisestä ruohosta pelaajan pituuteen asti; heilahtavat, kun pelaaja kävelee läpi.
4. **Kantokyky:** alussa 60; kaksi ensimmäistä tasonnousua antavat hieman enemmän, sitten tasaisesti.
5. **Mokat ja pata:** kaatuneen veden kirous omana paikkamerkkinään 2 s viiveellä; vihainen-tilan äänet alkavat 6 s päästä; Märät kengät **−22 %** (nyt −11 %);
   keittopatanuotio vaatii työpenkin lähelle (nyt noBench); **tulen silmukkaääni** sulavammaksi ja pätkät eri kohdista (ettei toistu samanlaisena).
6. Kysy alussa kaikki, keskeytä enintään 2 kertaa (työtapa yllä).
7. **Ruoho** harvemmin kasoina. **Villikaura:** malli kevyemmäksi ja tunnistettavammaksi, harvinaisempi ja vain tietyllä alueella biomissa; uusiutuu.
8. **Uusiutuminen** – tarkistus ja uusi logiikka (vastaukset alla, kysymykset 5–12 kysymättä).
9. **Kantokyky enintään 200** (taso 30 + reppu täysin päivitetty) – tasojen, repun ja muiden lisien jako uusiksi.
10. **Rakennusvalikon tietoikkuna:** aukeaa puolet nopeammin (1 s), luotettavasti aina kun hiiri on kortin päällä; ikkunassa "Paina [vapaa näppäin]" → ikkuna jää auki luettavaksi.
11. **Työpisteiden valikot teemoitettuina:** eri taustat (tummempi puu, tumma kivinen – luettavuus säilyy). Sama valikko (esim. reppu) saa taustan sen mukaan, minkä työpisteen kautta se avattiin (ahjo, työpenkki…).
12. **Sulatusuunin oma valikko** (tuttu "uuni"-käyttöliittymä): jono 5 sulatettavaa järjestyksessä, polttoainepaikka, **lämpömittari** (sulatus alkaa vasta tietyssä lämmössä,
    ennen sitä sulatettavia ei voi laittaa), mittarit polttoaineelle ja valmistumiselle, arvioitu aika.
13. **Pata ja vesi:** moni keittoresepti vaatii ensin veden vesikulhosta (vesi kuluu). Nyt vesikulho vaaditaan sienikeitossa, puolukkapuurossa ja riistakeitossa – laajennetaan.
14. **Veden kerääjä** (kupari + rauta, iso saavi ulkona): sateella täyttyy 10 %/min, täynnä täyttää vesikulhon 20 kertaa, purettaessa vesi menetetään.
15. **Keittopatanuotion polttoaine** enintään 10 min paloaika; varmista, että polttoaineen lisäys toimii.
16. **Asetus: toimintojen ilmoitukset pois** (keräys, asettaminen, toiminnot); tärkeät ennalta-arvaamattomat ilmoitukset sekä riimukivien ja kylttien tekstit näkyvät aina.

#### A8. Uusiutuminen – nykyinen toiminta (selitetty käyttäjälle) ja vastaukset
- Nyt: puut kerran yössä 100 m säteellä ±5 m samaan biomiin; kivet/malmit 5 vrk samaan kohtaan; oksat ja puolukat kun pelaaja ~175 m päässä (tarkistus 1/min); muut poimittavat
  5–20 min ajastin, ±3 m, pelaaja yli 40 m päässä, nukkuessa kaikki kerralla; ei rakennusten lähelle (15 m, työpenkki 26 m); ulottuvuuksien olennot 20 min jono; arkut eivät täyty.
- **Vastaus 1 (puut):** vain kaadetut puut, melkein samaan kohtaan, **vain nukkuessa** (nukkumisen aikana generoituu), **koko kartalla** (ei 100 m rajaa), arvonta: **20 %/yö** per puu.
  **Uusi: viljely** – 5 % puista pudottaa siemenen; siemen toisessa kädessä + kuokka, kyykyssä, katso kohtaan ja lyö → istuttaa (ei kuokan normaalia toimintoa); taimi kasvaa
  puuksi nukkuessa **30 %** todennäköisyydellä joka nukkumiskerralla. **Uusi: E-toimintojen animaatio** – kaikissa E-toiminnoissa (avaus, otto, aktivointi) käsi liikahtaa pikkuisen eteen ja takaisin.
- **Vastaus 2:** ±5 m samaan biomiin (ennallaan).
- **Vastaus 3 (kivet):** 5 vrk jälkeen, arvotaan seuraavan nukkumisen yhteydessä (kuten puut, todennäköisyys – tarkenna).
- **Vastaus 4 (oksat, puolukat):** ajastin + kaukana (suositus: vähintään 10 min ja yli 60 m), mutta arvonta samoilla todennäköisyyksillä kuin puilla.
- **Kysymättä (5–12):** muut poimittavat (sienet, kivikasat, piikivi, hiekka, villikaura), rakennusten suojasäde, nukkumisen kerta-uusiutuminen, villikauran alue/harvinaisuus,
  ulottuvuuksien olennot (20 min), maailman eläinten syntymistahti, arkkujen täyttyminen, tukkien katoaminen.

#### A/B. Vastaukset 20 kysymykseen (18.11., toteutus v3.06–)
1. Muut poimittavat: kuten oksat – vain KERÄTYT uusiutuvat: ≥ 10 min + pelaaja yli 60 m + arvonta 20 % (tarkistus 1/min). 2. Suojasäde pidetään (15 m / työpenkki 26 m), mutta
siemenellä istutettu kasvaa minne vain. 3. Maailman olennot ennallaan. 4. Arkut eivät täyty. 5. Siemenet lajikohtaiset (kuusen/männyn käpy, koivun siemen, aarnipuun siemen);
pihkapuusta kaadettaessa 70 % siemen, jossa pihkaominaisuus; istutetut puut eivät kaadettaessa uusiudu. 6. Istuttaa voi puut, marjat, sienet, villikauran ja pellot.
7. Villikaura: seed valitsee metsä- ja niittybiomista alueen, kasvaa vain siellä. 8. Vene ja laituri uudelle saarelle. 9. Kalan ravinto painon mukaan (pieni = perus, iso jopa 2×).
10. Pilkkiminen saarelle. 11. Onkimisen äänet `sounds/extra/onkiminen`. 12. Kantokyky tasan 200 kun kaikki (taso 30, reppu, saavutukset) – jako itse. 13. Tietoikkuna lukitaan I-näppäimellä.
14. Vettä vaativat keitot ja puuro. 15. Sulatusuuni lämpenee 45 s. 16. Veden kerääjä kupari 4 + rauta 2, taso 6. 17. Ilmoitusten piilotus oletus: ilmoitukset näkyvät. 18. Myös olennot
liukuvat jäällä. 19. Istutukset ja pellot kasvavat nukkuessa arvonnalla (30 %). 20. Vavat ja syötti nopeuttavat tärppiä hieman (kupari −20 %, hiiden −35 %, syötti −25 %, min 30 s).

#### B. Onkimispäivitys (nykyiseen peliin; vastaukset 1–10)
- **Välineet:** Onki (työpenkki: puu + naru) → Kuparivapa (ahjo) → **Hiidenvapa** (3 hiidenkiven sirua + rauta; harvinaisimmat kalat).
- **Syötti vapaaehtoinen:** ilman syöttiä tärppi hitaammin. **Mato:** jokainen maan muokkaus antaa 2 % todennäköisyydellä madon; mato koukkuun, sen voi menettää ilman kalaa. Myös marja ja pienriistan liha (isot kalat).
- **Mekaniikka:** heitto (pito = pidempi), koho, tärppi → vasen hiiri ~0,6 s ikkunassa; iso kala: väsytys (kireyspalkki, kestävyys, siima voi katketa).
- **Vesistöt nimetään kalalajin mukaan** (esim. Haukilampi, Lohiluoto, Silakkasalmi, Ruutanasuo) – kartalla tyylikkäästi kuten muut nimet, ja vesistön äärellä nimi näkyy hillitysti.
  Kalat vesistön mukaan: järvi ahven/hauki/lahna, meri silakka/turska/lohi harvoin, suolampi ruutana/suonsilmä, tunturijärvi nieriä/harjus, Routaluolan railo jääkala.
- **Aika ja sää – iso vaikutus:** osa kaloista vain tiettyyn aikaan tai säällä (kuutamohauki yöllä, lohi aamuhämärässä, turska myrskyssä).
- **Ruoka:** paisto nuotiolla/grillillä, keittopadassa kalakeitto/lohikeitto/kalakukko, **savustin** (savukala ei pilaannu, kevyt). Ravintoarvot A2:n mukaan (1 kala = puolukat, paistettu = pienpaisti; isommat kalat enemmän – tarkenna).
- **Muu saalis:** vanha saapas (kirous), pulloposti (vihje hukkuneeseen arkkuun), **ruostunut avain** (avaa hukkuneen arkun rannalla/luodolla), harvoin **hiidenkiven siru**
  (ei muutu hiidenkiveksi – 9 kiven määrä säilyy; siruista Hiidenvapa).
- **Eteneminen:** tavoitteet (ensimmäinen kala, hauki, täytä kirja), **Kalastajan kirja** (lajit + suurimmat painot), saavutus Kalamies (25 kalaa, +kantokyky), XP.
- **Koko:** jokaisella kalalla paino (esim. hauki 0,8–9 kg), "Uusi ennätys!", **kalanaulakko** (rakennusosa).
- **Lisät:** laituri, katiska (kerää hiljalleen kuten pihkakulho), pilkkiminen (avanto kirveellä jäähän), **vene 3 kokoa** (ruuhi 1 hlö, soutuvene 2 + arkku, haapio 3 + purje):
  rakennetaan työpenkin alueella rannalle, pysähtyy rantaan, rannalla voi työntää hitaasti, keinuu aaltojen mukaan (`waveAt`), vesi ei tule sisään, ulapalla omat kalat ja yllätys (luoto, sumu).
  Käyttäjä (viimeisin): "onkimisupdate veneen ja laiturin kanssa" nykyiseen peliin – aiemmin vene/laituri saarelle; **tarkista**. Pilkkimistä varten nykyistä karttaa EI muuteta isosti (tarkenna paikat).

#### B:n jäljelle jääneet (v3.06 jälkeen)
- Vene (3 kokoa), laituri ja pilkkiminen → uudelle saarelle (vastaukset 8 ja 10). Tunturijärvien nieriä/harjus ja Routaluolan jääkala sekä marja/pienriista syöttinä (isot kalat)
  – ideoita, ei vielä tehty. Heiton pituus pidosta – nyt katseen suunta 3–16 m.

#### C. Uusi saari (myöhemmin – älä tee vielä)
- **Koko suunnitelma: `docs/UUSI_SAARI.md`** (25.12., käyttäjän pyynnöstä, vain suunnitelma): kulku, tekniikka, tallennus, moninpeli, vaiheet, riskit ja 10 kysymystä. Uudet saari-ideat sinne.
- Nykyiseen karttaan ei isoja muutoksia. **Kalmanvartijan kukistamisen jälkeen alttarille portaali uudelle saarelle**, joka on **3× nykyistä isompi** ja vaihtelee seedin ja
  karttavalinnan mukaan. Uusia biomeita, puita, metsiä, kasvillisuutta, luolia (myös jääluolasto ja tunturijärvet), työpistevariaatioita ja tekemistä; vene ja laituri voivat tulla sinne.
- **DEV:** portaali auki suoraan / teleporttaus saarelle.
- Nimiehdotukset (ei vielä valittu): Kaukomaa, Pohjola, Ukonsaari, Utuluoto. Kysymättä 10 kysymystä (nimi, teema, biomit, työpisteet, tekeminen, materiaalit, uhat/pomo,
  kulku ja paluu, seed-vaihtelu, julkaisu/EA 2.0).

### Ruokapäivitys (suunniteltu 18.11.) – ruoanlaitto TEHTY v3.01, keittopata (idea 3) + hiilos + ruokanerffi + Kylläinen (≈ idea 12) TEHTY v3.02; muut lisäideat odottavat valintaa
- Nuotio 2 paikkaa (ruoka kypsyy näkyvästi kivien päällä), grillinuotio 6 paikkaa (2 × 3 ritilällä), grillillä kypsyy 30 % nopeammin ja palaa hiileksi vasta
  3× kypsymisajasta (nuotio 2×), ei ruokabonusta. Valmistus tulen lähellä: hiili ja lihakeitto kummallakin, metsästäjän varras ja juhla-ateria vain grillillä
  (`st:'grilli'`, grilli kelpaa myös nuotioksi). Vanhojen tallennusten ylimääräiset ruoat otettavissa.
- Ehdotetut lisäideat (käyttäjä valitsee): 1 ruoan pilaantuminen + savustus/kuivausteline, 2 kalastus, 3 keittopata, 4 puukolla vuolu, 5 tervaus, 6 jano
  (asetus, oletus pois), 7 syömis-/juomisanimaatio, 8 kilven F-tarkastelu, 9 grillin savu maamerkkinä + tuoksu houkuttelee susia, 10 eläinten jäljet,
  11 kannettava teltta, 12 lämmin ateria -tehoste. Ehdotettu samaan PR:ään: ruoanlaitto + 1 + 7 + 12.

### Lista 9 (v2.99, käyttäjän iso päivityslista 27 kohtaa) – tehty v2.99 (ks. versioloki); jo aiemmin tehdyt: 4, 6–10, 13
- Avoimena: käyttäjä vaihtaa kameran laskeutumisäänen (`m/uusi_maailma/kamera_laskeutuu`) ja kertoo, mitä puuttuvia ääniä ei halua.

### Lista 7 (v2.50–, käyttäjän päivitysideat 13.11.) – yksi kohta kerrallaan, 1–5 tarkentavaa kysymystä per kohta
0. Äsken lisätyt äänet peliin → **tehty v2.50**.
1. Puun tömähdykset: `_2` pitkä selvä fade out, muihin pieni fade; `_2` isoille puille, `_1` pienille, perus/`_1` normaaleille → **tehty v2.50**.
2. Repun sulkeminen = sama `reppu`-ääni hieman korkeammalta → **tehty v2.50**.
3. → **tehty v2.51** (paikkamerkit; käyttäjä tuo äänet). Ääniprojekti "MENU" (kansiot, paikkamerkit, lista): napin/toiminnon päälle vienti (hover), klikkaus, esiasetusliukusäätimen
   napsutus, Ultra-esiasetuksen merkkiääni, Extra-grafiikan violetti/puinen valinta.
4. → **tehty v2.52** (paikkamerkit). Ääniprojekti "menun ääniefektit": alkuintron äänet kohdittain, latausnäytön ääni (kirjaimet valaistuvat ennen sulkeutumista), uuden
   maailman intro (tuuli, linnut, wuush pilvien siirtyessä, eri ääni kameran laskeutuessa; katkeaa, jos intro ohitetaan),
   varmistusikkunoiden oma ääni (oletko varma, maailman poisto, DEV:n avaus …).
5. → **tehty v2.53** (paikkamerkit; käyttäjä tuo musiikin ja äänet). Musiikkikansio (ensin valikkomusiikit): soi intron "Hiidenmaa"-tekstistä päävalikkoon, häivytys ulos peliin liittyessä; taukovalikossa
   alkaa 15 s jälkeen; aina pieni fade out, fade in vain pyydettäessä. Extra: 3 animoitua taustakuvaa, joihin satunnaisia hiljaisia ääniä.

### Lista 8 (15.11.) – **kaikki tehty v2.60–v2.62** (kohdat 4–5 v2.60, 1–3 v2.62; lisäksi sää- ja tunnelmaäänet v2.61)
- Käyttäjän vastaukset: nimi Kalmon sinetti; ylimyksen vyöllä hehkuva sinetti; kartalle EI merkitä mitään; äänisääntö 2 päällekkäin → 1 s, 3 kertaa 3 s sisällä → 8 s;
  Avaimen kätkijä vuorelle, piilossa kartalta, vihje päivittyy, 15 min → uusi vihje; hiidenkiven kuvaus ja vartijan viesti korjataan.
1. **Hiidenkivet tasan 9 kätkettynä** (jousi 2 + miekka 3 + panssari 4). Ehdotettu jako: Hautakummun kirstut 2, maailman raunio/linnake 1,
   hyvin piilotettu maailman paikka 1, ulottuvuuspomot 3, Routaluolan arkku 1, Kalmankammion arkku 1 (maailma 4, ulottuvuudet 5).
   Avoinna: satunnaiset kivet (RARE_LOOT, CHEST_LOOT, Aarnihaudan lattia, PEACE_LOOT) kokonaan pois vai lisäksi; kelpaako jako.
   Samalla vanhentuneet tekstit: hiidenkiven kuvaus (items.js) ja vartijan vajoamisviesti "Hiidenkivet jäävät alttarille" (ai.js) → sirpaleet.
2. **Routaportti kahdella lukolla** (käyttäjä hyväksyi nimen **Kalmon sinetti**):
   - Kalmon ylimys (Hautakumpu, solu `B`) pudottaa **Kalmon sinetin** kerran (lippu).
   - **Jääavain** arvotaan tavallisiin maailman arkkuihin (rauniot, linnakkeet, kiviröykkiöt) – EI Hautakummun kirstuihin.
   - Portissa 2 riippulukkoa, kumman tahansa voi laittaa ensin, lukko katoaa; teksti "vaatii: Jääavain ✓, Kalmon sinetti ✗"; vajaa tila tallentuu.
   - Varmistukset: ylimys kaadettu → sinetin lukko auki; arvottu arkku avattu → avaimen lukko auki.
   - Vanhat tallennukset: portti auki → ei muutosta; arkkuun arvottu Jääavain säilyy; ylimys kantaa sinetin.
   - Uudet riimukivi-, tehtävä- ja vihjetekstit (`keyHint`, `runeB`, `QUESTS`, kyltit). Kuvakkeet selvästi erilaiset (luinen sinetti, kristallinen avain).
   - Avoinna: riittääkö riimukiven suuntavihje vai epätarkka alue kartalle; saako ylimys erityispiirteen (hehkuva sinetti vyöllä, nimi, HP).
3. **Arvoesineiden katoaminen 1 min säännöllä** (käyttäjä): jos avain/arvoesine ei ole 1 min ajan pelin arkuissa, pelaajan rakentamissa arkuissa
   eikä repussa → ilmoitus "… on hukattu, sen voi löytää jostain arkusta" ja esine siirtyy arkkuun, josta sen **normaalistikin löytää**:
   - maailman arkusta saatava (Jääavain) → johonkin maailman arkkuun;
   - maailman olennolta saatava (Kalmon sinetti) → maailman arkkuun (ehdotus: Hautakummun kirstu tai maailman arkku);
   - ulottuvuuspomolta saatava → saman pomon ulottuvuuden arkkuun (Luuavain → Routaluola, Aarniavain → Kalmankammio,
     kruunusirpale → Aarnihauta), ei koskaan ulottuvuuteen, johon ei vielä pääse.
   - Nykyinen (v2.59): maassa oleva katoaa 120 s jälkeen (`VAL_LOST`, kun pelaaja > 10 m tai muussa tilassa), laskenta `valuableCensus` 15 s välein
     ja siirto aina maailman arkkuun (`relocateValuable`). Avoinna: lasketaanko hautakasa (kuolema) ja maassa pelaajan vieressä oleva turvalliseksi.
   - `keyHint`/riimukivi osoittavat uuteen paikkaan (`flags.vloc`).
4. **Olentojen äänten päällekkäisyysraja** (ei pelaajan ääniä): lajit idle, chase, aggro (hyökkäys), echo.
   - Sama äänitiedosto enintään 3 päällekkäin, ylimääräiset hiljaisia; kun toinen päällekkäinen kopio alkaa → 1 s jäähdytys sille tiedostolle.
   - Ehdotus: estetyn tilalle valitaan toinen versio (`_0`/`_1`/…); hiljaisuus vasta kun kaikki estetty; sama tiedosto ei uudelleen alle 0,15 s
     (kampasuodinilmiö); estettyä ei siirretä myöhemmäksi. hurt ja death eivät kuulu sääntöön.
   - Esimerkki: Hautakummussa ei 5 kalmon hyökkäysääntä päällekkäin. Nykyinen: idle/chase 3 per olento+laji ja 0,3 s väli (`creSnd`), aggro rajaton.
   - Avoinna: myös raja olentolajia kohden (esim. kalmojen aggro yhteensä 3); kuuluvatko toimintoäänet (huitaisu, ryntäys); tiukemmat luvut idlelle;
     DEV-mittariin rivi pois jääneistä äänistä.
5. **Oven aukeamisanimaatio** (käyttäjä): ovi aukeaa ja sulkeutuu noin 0,6 s pehmeästi, liike hidastuu loppua kohti (ease-out).
   - Nykyinen: `setDoor` (pieces.js) kääntää lehden heti. Ehdotus: avatessa törmäys pois heti, sulkiessa vasta lopussa (ja jos pelaaja on
     oviaukossa, ovi ei sulkeudu päälle); varjot päivitetään liikkeen aikana; latauksessa asento suoraan ilman animaatiota; ääni liikkeen alkuun.

### Avoimet havainnot (v2.49-tarkistus)
- ~~Sarvi-osumien ääni puuttuu~~ → v2.54 varakategoria isku; omat `osuma_sarvet`-äänet käyttäjältä.
- ~~Pomojen alueiskuista puuttuu osumaääni~~ → käyttäjän päätös v2.54: ei ääntä.
- Pehmeä pilvimatto myös muille tasoille kuin Ultralle (vanhan maton raja liikkuu taivaalla).

Lisää käyttäjän ehdotukset tähän ja merkitse tehdyt versiolokiin.

### GUI-äänet ja ilmoitusten lukuaika (idea, v2.33 – tulevaisuuteen, EI vielä tehty)
- [ ] **Idea (käyttäjä):** kun käyttäjä tekee GUI- ja valikkoäänet, kylttien ja riimukivien tekstit sekä pitkät ohjeet saavat oman äänen
  (esim. "chat-ilmoitus"-tyylinen). Ei generoida itse – käyttäjä tuo äänen (paikkamerkki esim. `valikot/ilmoitus`).
- [ ] **Lukuaika tekstin pituuden mukaan:** varmista, että ilmoitukset (kyltti, riimukivi, ohje, `msg`) näkyvät tarpeeksi kauan luettaviksi:
  mitä pidempi teksti, sitä kauemmin. Käyttäjän esimerkki: kahden sanan ilmoitus ~2,5 s, siitä lasketaan pidemmille (aika on vain ehdotus).
  Nykytila: `msg()` (ui.js) = clamp(3 + merkit × 0,07, 4, 13) s; riimukivi-/kylttiruudun kesto tarkistetaan samalla (pitkä riimukiviteksti ~50 sanaa).

### Vesi (v2.18)
- [x] Low poly -vesi oletukseksi, realistinen vesi + Mega + rantaroiskeet Extra-grafiikkaan (v2.20).
- [ ] **Idea (käyttäjä):** vedelle kevyempi oletusverkko tehty; seuraavaksi voisi tehdä kuun heijastuksen, sateen renkaat pinnalle (Medium+),
  vedenalaiset kasvit/kivet ja pelaajan uintiäänet (äänierä B2). Mega-aallot pysyy käsin päälle laitettavana.

### Äänierät (äänisuunnitelma, ks. "Äänisuunnitelma")
- [x] **A olennot** (v1.84): paikkamerkit kaikille 26 olennolle, varaääniketju, 3D-ääni, idle/aggro/hurt/death, voimakkuusasetus.
- [x] **B1 olentojen toiminnot** (v2.16: järjestelmä ja paikkamerkit valmiina, äänet käyttäjältä – `sounds/olennot_toiminnot/`).
- [ ] **B2 pelaajan ja toimintojen äänet** (v2.22: generoidut äänet poistettu – koukut `SFX_HOOKS` odottavat tätä projektia): askeleet pinnan mukaan, hyppy, uinti, taistelu, keräily, työkalut, rakentaminen, työpisteet,
  käyttöliittymä. **v2.24–v2.25 tehty:** pelaajan osat 1–3 (liike, toiminnot, pelaajan äänet) kytketty peliin paikkamerkein; äänet käyttäjältä.
  Jäljellä esim. ovi, nukkuminen, nuotion sytytys, tason nousu ja saavutus (koukut `SFX_HOOKS`) – lisää ryhmiksi `P_PARTS`:iin.
- [ ] **C taustaäänet ja sää:** metsä päivä/yö, Aarnimetsä, luolasto, sade, tuuli, myrsky, tuli.
- [ ] **D musiikki:** päivä, yö, Aarnimetsä, luolasto, taistelu, pomo, voitto; pehmeä ristiinhäivytys.
- [ ] **E äänifysiikka:** vaimennus seinän takana (lowpass + losClear), luolan kaiku (olennoille tehty v1.86; jäljellä pelaajan askeleet ym.), veden alla vaimea, askeleet
  hiljaisempia kyykyssä.
- Jokainen erä samalla paikkamerkkitavalla ja oma osio AANILISTA.md:hen.

### Päivityslista 6 (v1.53–) – julkaisupäivitys
**JATKA TÄSTÄ (lista 6):** KAIKKI tehty v1.53–v1.83 + koko pelin tarkistus (6 karttaa, 0 virhettä); PR #25 odottaa yhdistämistä.
- A: jousen veto kuvattu 5 kulmasta seisten ja kyykyssä (asento kunnossa), kävelyn sivukeinunta pois, juoksussa vähemmän + osin
  eteenpäin, piikivikirves.
- B: Ohjaus: kääntymisen herkkyys ja valikko-osoittimen herkkyys; virtuaaliosoittimen viive pois.
- C: ensikäynnin aloitusjakso: musta → "EricStudios" + "KSPK-tech" + tekijänoikeusrivi → HIIDENMAA (kivi, halkeamat) pitkä fade in,
  katoaa varjoon → varoitus "toimii parhaiten tietokoneella, hiirellä ja näppäimistöllä" (ei enää valikossa) → siirtymäanimaatio
  latausnäyttöön.

### Päivityslista 5 (v1.49–) – vastaukset ja erät
**JATKA TÄSTÄ (lista 5):** KAIKKI erät A–D tehty (v1.49–v1.52); PR #25 auki odottaa yhdistämistä.
**Erät:**
- A (v1.49): 5 Tallennettu-teksti piilossa (bugi: `#bSave.firstChild` on nyt riimulaatta), 3 jousen tähtäin ja kyykkyammunta.
- B (v1.50): 2 yöolennot palavat auringossa.
- C (v1.51): 1 kymmenen uutta valikkotaustaa, myrskyn sade puiden suuntaan, eeppisempi portaali (2 versiota: hahmolla ja ilman).
- D (v1.52): 4 uuden maailman latausnäyttö + pilvet aukeavat.
**Vastaukset:**
- 1: kaikki neljä ryhmää: ulottuvuuksien vihjeet (Routaluola, Kalmankammio, Aarnihauta, eivät paljasta pomoja), eläimet/luonto,
  vaara/jännitys, selviytyjän elämä; lisäksi myrsky jossa puita kaatuu ja metsä jossa karhu riehuu. Myrskyn sade puiden taipumisen
  suuntaan. Portaali: riimukaari ja kivipylväät, leijuvat kivet ja partikkelit; hahmo portin edessä vain joskus (kaksi versiota).
- 2: palavat vain niityllä (avoimella alueella) olevat kalmot ja pelottavat yöolennot (SCARY-tyypit). Katos, sää (pilvi/sade) ja tiheä
  metsä suojaavat. Noin 6 s: ~3 s ryntäilee paniikissa, ~2 s hidastuu, kaatuu ja muuttuu tuhkaksi. Sytyttää pelaajan läheltä (1 m).
  Ei saalista, ei rakennusten sytytystä.
- 3: seisten täysin vedettynä tähtäimen pienin ympyrä pieni (ei mini) ja pientä hajontaa; kyykyssä täysin vedettynä tähtäin hyvin pieni,
  ei hajontaa, veto ja nuolen nopeus +10 %; tiputusristikko (viivat eri etäisyyksille) vain kyykyssä täysin vedettynä.
- 4: uutta maailmaa luotaessa riimukivi-latausnäyttö; sen jälkeen pilvet aukeavat sivuille: Medium ja yli 3D-lisäpilvet kameran edessä
  (poistuvat animaation jälkeen), alle Medium CSS-pilviverho. Ei nykimistä eikä teleporttia näkyviin.
- 5: Tallennettu-teksti näkyy samassa paikassa kuin ennen (painikkeessa), mutta ei saa jäädä piiloon.

### Päivityslista 4: 32 kohtaa (v1.39–) – tarkentavat kysymykset kysytään ensin, vastaukset kirjataan tähän
**JATKA TÄSTÄ (lista 4):** PR #25 auki. KAIKKI erät A–F tehty (v1.39–v1.44) + aluebannerien jono/syvyys. PR #25 odottaa yhdistämistä.
**Erät (lista 4):**
- A (v1.39): 1 kyykky, 3 ylämäki, 5 selkäterät, 6 esineet maassa, 8–9 pomot/vartijat, 18 rikki kilpi, 19 Aarnihirviö, 25 hp-vaihtelu,
  extra 1 veren fysiikka, extra 2 linnakkeen portaat.
- B (v1.40): 7 P-näppäin ja Esc pois, 28 opasteet, 26/27/29 reppunapsautukset, 4 omat kentät, 23 arkun katse.
- C (v1.41): 2 lumi/sade, 20 seinäsoihtu, 21–22 soihtujen sytytys, 24 arkkujen ulkonäkö.
- D (v1.42): 12–13 saalis, 14–15 Kalmaherra, 16 jousikalmot, 17 ulottuvuuden intro.
- E (v1.43): 10 latausnäyttö, 11 maailman intro, 31 suorituskykytesti, 32 tauko/käynnissä.
- F (v1.44): 30 optimoinnit asetuksiin.
- Lisäpyyntö (tehty v1.43): aluebannerit pitkä häivytys sisään/ulos, jonossa ei päällekkäin, alue löytyy vasta ~6 m syvemmällä.
**Vastaukset (lista 4):**
- 1: kyykyssä täysin huomaamaton (myös liikkuessa, ellei lyö); nousu kyykystä → 0,1 s → säikähtää.
- 3: vain juoksu ja hyppy ylämäkeen +30 %.
- 7: Esc ei tee pelissä mitään. P = yleinen sulkunäppäin (sulkee minkä tahansa paneelin) ja avaa/sulkee päävalikon (tauon).
  Valikon oma näppäin sulkee myös sen (Tab, M…). Pienet näppäinopasteet nurkkaan (esim. "Päävalikko: P"), asetuksista pois päältä.
- 2: pelaajan ympärille alue, jossa lumihiutaleet kiertävät silmukkana ylhäältä alas, suunta tuulen mukaan (ei näkyvää kameran seurantaa).
  Pimetessä sade ja lumi tummuvat (sade yöllä hyvin tumma). Medium ja ylöspäin: lähellä olevat valot (myös pelaajan soihtu) värjäävät
  pisarat ja hiutaleet kellertäviksi/vaaleammiksi (heijastus).
- 4: omat valintaruudut ja liukusäätimet (selaimen omat eivät toimi kunnolla); fokus ei jää päälle; tekstikentät: kursori tekstin
  loppuun, kun palaa kirjoittamaan vanha teksti valittuna (kirjoitus korvaa); DEV-määrä: kursori oikealla, ei muista määrää (tyhjä);
  hakukenttä aina tyhjä avattaessa; valikoissa kirjoittaminen menee suoraan hakuun ilman napsautusta.

- 5: miekka, lapio ja kuokka selässä lappeellaan selkää vasten (kierto 90° pituusakselin ympäri), terä alas vinosti.
- 6: molemmat: esine lepää korkeimman maakohdan päällä alueen alla, leijuu 0,25 m ylempänä, pysähtyy rinteessä oikein.
- 8: pomojen iskut +20 %. 9: porttien JA kohteiden (rauniotalot, linnakkeet) vartijat: +80 % vahinko, eivät pelkää tulta; pomot eivät pelkää.
- 10: latausnäyttö – yllätä (esim. riimukivi, jonka riimut syttyvät latauksen edetessä, usva, kipinät, runosäe).
- 11: uuden maailman intro ~6 s: 4 s korkealla pilvien yllä hidas kierto + "Hiidenmaa" ja kartan nimi animoituna, 2 s nopea syöksy
  pelaajaan; ohitettavissa.
- 12–13: Kalmankammio 2× saalis; Kalmankammio ja Aarnihauta: 30 % mahdollisuus harvinaiseen (metson sulat, karhuntalja, hiidenkivi, ★2-ase/kilpi).
- 14: Kalmaherra: ryntää 2× useammin, ei lyö ilmaa; kun hp ≤ 50 %, 20 s välein 1–3 ladattua iskua (0,7 s), jokainen 8 m tulijana
  pelaajaa kohti, 20 vahinkoa + palaminen 4 s, jana palaa maassa 5 s.
- 15: loppuvaihe hp < 30 %: hehkuu punaisena, vain ryntäyksiä (~1,5 s välein), 5 kalmoa ympärille 20 s välein.
- 16: jousikalmot 10 %: ampuu 3–20 m, 1 nuoli / 2,5 s, vahinko kuin lyönti, pitää etäisyyttä, pudottaa joskus nuolia.
- 17: ensimmäisellä kerralla iso pelottava animoitu teksti (alueen löytymisbannerin tyyliin + ulottuvuuden koristeet): pomo ja esine;
  myöhemmin vain viesti sivuun.
- 18: rikkinäinen kilpi: oikea hiiri → viesti "Kilpi on rikki (0:42)", ei torjuntaa; kilpi selässä kunnes ehjä.
- 19: Aarnihirviö: 1,7 min ilman osumaa → paranee hitaasti (1 %/s).
- 20: seinäsoihtu: 2 puuta, 1 pihka, 1 rauta, palaa 15 min, pihkaa lisäämällä lisää; Aarnihaudan seinäsoihdut kiinni kivissä.
- 21–22: sytytys alle 2,5 m nuotiosta/soihdusta/seinäsoihdusta/ulottuvuuden soihdusta; heti viesti "Pysy paikallasi hetki…", 1–1,5 s
  paikallaan → syttyy. Nuotio sytyttää pelaajan ja mobit alle 0,8 m.
- 23: arkku/tynnyri: tähtäin päällä tai 15° sisällä.
- 24: puuarkut lankkutekstuuri + rautavanteet + niitit, kansi saranoista; kiviarkku kivitekstuuri + riimut, avattuna ontto, lukonreikä.
- 25: viholliset + eläimet (ei pomot) hp 100–160 %, vahvemmat +0–10 % kokoa.
- 26: oikea valitsee puolet, seuraava vasen TAI oikea toiseen ruutuun siirtää puolet; vasen valitsee kaiken, sitten oikea toiseen = puolet.
- 27/29: napsautus paneelin reunojen ulkopuolelle: ilman valintaa sulkee, valittuna pudottaa.
- 28: paneelin oikeaan yläkulmaan "Sulje: P / Tab"; pelinäkymän vasempaan alakulmaan "P päävalikko"; asetus Näppäinopasteet.
- 30: LOD kaukomaastolle, staattisten yhdistäminen, varjot harvemmin kaukana – kaikki grafiikka-asetuksiin, esiasetukset päättävät.
- 31: suorituskykytesti 3 s latausnäytön aikana ensimmäisellä käynnillä → esiasetus (läppärit pääsevät valikkoon).
- 32: päävalikossa (tauko) vaihdettava nappi "Tila: Tauko / Käynnissä" – käynnissä maailma päivittyy taustalla ja muutokset näkyvät heti.

Extra 1. (lisä) High+ ja Ultra: veri lentää lyönnin suuntaan pisaroina, jotka jäävät maahan pieniksi läikiksi; kuoleman lammikko kasvaa
   hitaasti. Oma asetus (Veren fysiikka), esiasetukset High+ ja Ultra päällä.
Extra 2. (lisä) Arkkukivilinnakkeen kierreportaat leveämmiksi: muurin osumalaatikko (kierretyn lohkon AABB) on iso ja vie askelmista
   tilaa, joten portaita on vaikea kävellä.
- Extra 1 tarkennus: pisarat 1–5 m tönäisyn mukaan, lammikko +25 %; viiltävä ase → punaiset viillot mobiin ja mobista tippuu pisaroita
  5 s; pisarat jäävät kaikkiin pintoihin (maa, lattiat, kivet, seinät); myös pelaajasta; tarkista että nuolet jäävät kaikkiin objekteihin.
- Extra 2 tarkennus: muurin osuma tarkaksi (kaaren mukaan) + hieman leveämmät portaat, askel 0,3 m ennallaan.
1. Kyykyssä eläin ei huomaa; kun nousee kyykystä, 0,1 s viive ja eläin säikähtää.
2. Lumisade ei saa näkyvästi seurata pelaajaa/kameraa (kevyt korjaus).
3. Ylämäkeen kävely/juoksu kuluttaa kestävyyttä 30 % enemmän.
4. Liukusäätimet (myös DEV), hakukentät (ei muista hakua – aina tyhjä), valintaruudut: ei jää fokukseen/siniseksi; omat valintaruudut.
5. Miekka selässä: kierto 90° oman pituusakselinsa ympäri (lappeen tasainen puoli selkää vasten).
6. Maassa olevat esineet ylemmäs (eivät uppoa maahan) tai parempi maaston osuma.
7. Esc pois käytöstä (näyttää oikean kursorin); valikko toisella näppäimellä (H?), valikoista poistutaan samalla näppäimellä.
8. Pomojen iskut +20 % vahinkoa.
9. Porttien vartijat eivät pelkää valoa, +80 % vahinkoa; pomot ja vartijat eivät pelkää valoa.
10. Latausnäyttö sivua avattaessa (teeman mukainen, yllätä).
11. Uusi maailma: korkea kamera-ajo pilvien yläpuolella, hidas kierto, "Hiidenmaa" + kartan nimi hienoin animaatioin, sitten nopeasti pelaajaan.
12. Kalmankammion arkkuihin enemmän saalista.
13. Kahden viimeisen ulottuvuuden arkkuihin harvinaisia esineitä (kuten metson saalis).
14. Kalmaherra: ei lyö ilmaa jatkuvasti, ryntää useammin, ladattu isku 3 putkeen → tulijanat maassa ~5 s, sytyttää pelaajan.
15. Kalmaherran loppuvaihe: hehkuu punaisena, pelkkää ryntäystä, 5 kalmoa ympärille 20 s välein.
16. Kalmankammiossa ~10 % kalmoista ampuu jousella.
17. Ulottuvuuteen astuessa viiveellä teksti: kukista (pomo) ja ota siltä (esine).
18. Rikki oleva kilpi: ei voi torjua, menee selkään vaikka valittu; ehjänä takaisin käteen.
19. Aarnihirviö: hp palautuu, jos siihen ei ole osuttu 1,7 min.
20. Aarnihaudan seinäsoihdut kiinni kivissä; vasaralla rakennettava seinäsoihtu.
21. Ulottuvuuksien soihdut ja nuotiot sytyttävät pelaajan soihdun (ei tarvitse olla kiinni); nuotiot sytyttävät pelaajan ja mobit tuleen.
22. Uudelleensytytys 1–1,5 s, viesti "pysy paikallasi hetki" heti tulen vieressä.
23. Tynnyri/arkku avautuu vain suoraan katsottaessa.
24. Kiviarkku ja luonnon arkut paremmalla tekstuurilla; avattuna ontto, lukonreikä.
25. Vihollisten hp vaihtelee 100–160 %.
26. Puolitus: oikea → vasen tai vasen → oikea napsautus siirtää puolet haluttuun paikkaan.
27. Valikossa ilman valintaa napsautus valikon ulkopuolelle sulkee sen.
28. Pieniä näppäinvihjeitä (esim. "Poistu: H").
29. Valittu esine pudotetaan, kun napsautetaan repun/ruutujen ulkopuolelle.
30. Kysymys: optimointi – rasittavatko ulottuvuudet maailmassa ollessa, toimiiko piirtoetäisyys kuten oikeissa peleissä. Suunnitellaan yhdessä.
31. Ensimmäisellä käynnillä 3 s suorituskykytesti → esiasetus; resurssien kevyt lataus valikossa.
32. Pelissä grafiikka-asetusten muutokset näkyvät heti (esim. varjot).

### Päivityslista 3: 33 kohtaa + lisät (v1.32–) – kaikki kysymykset kysytty etukäteen, vastaukset alla
**JATKA TÄSTÄ (lista 3, nykytila v1.38 – korjaus KORJAUKSET 28):** KAIKKI kohdat 1–41 TEHTY v1.32–v1.37. Haara `claude/hiidenmaa-survival-game-fmxt0m`, PR #24 auki
(main = v1.07). Seuraavaksi: odotetaan käyttäjän testiä ja Mergeä. Testaa aina commit-linkillä (välimuisti).
1. TEHTY v1.32. Haamukuva pois kursorilta (näkyy vain raahatessa).
2. TEHTY v1.32. Reppu ei liiku eikä veny: kiinteä koko. Tietoalue (tiedot, päivitys, ota käyttöön) kiinteässä paikassa, ei vieritystä tietoalueessa.
3. TEHTY v1.32. Syöminen VAIN pikapaikan numerolla (ruoka käteen = syö kerran). Syö-nappi ja tuplaklikkaussyönti pois.
4. TEHTY v1.33. Kilpi kuluu: Puukilpi 20 osumaa (torjuu vähiten), Kuparikilpi 15, Rautakilpi 15 (torjuu eniten). Rikki → ~60 s jäähy → ehjä. Ei uutta kilpeä.
5/6/11. TEHTY v1.33. Kaikki eläimet ja hirviöt: terveys ja vahinko +25 %. Ulottuvuuksien pomot: Jäätär ×1,5, Kalmaherra ×2, Aarnihirviö ×2,6;
   Kalmanvartija ×2,5 (2250 hp).
7. TEHTY v1.33. Pomot paranevat täyteen ~10 s:ssa, jos niihin ei osuta 1 min, tai pelaaja poistuu ulottuvuudesta.
8. TEHTY v1.34. Uusi esine **Kalmankruunun sirpale** (vain Aarnihaudasta: Aarnihirviö 1 + 2 satunnaisessa Aarnihaudan arkussa). Kalmankehän alttari vaatii
   3 sirpaletta (ei enää hiidenkiviä). Kalmanvartija = viimeinen pomo Aarnihirviön jälkeen. Tavoitteet ja tehtävät järjestetään uudelleen
   (ulottuvuudet ennen vartijaa). Hiidenkivet jäävät valmistusaineiksi.
9. TEHTY v1.34. Arvoesineet (avaimet, Vartijan sydän, sirpaleet, hiidenkivet, harvinaiset ★-varusteet) eivät koskaan katoa. Jos esine ei ole ollut
   pelaajan repussa tai missään arkussa/säilytyksessä 2 min ja pelaaja on yli 10 m päässä, se siirtyy satunnaiseen maailman kohdearkkuun.
   Kartalta pudonnut sama. Myös bugin takia kadonneet uniikit (avaimet, sirpaleet, sydän) palautetaan.
10. Vastattu: Vartijan sydän = Kalmanvartijan pudotus, tarvitaan Hiidenmiekkaan.
12. TEHTY v1.33. Pelottava yömob kerran yössä: vuorella 20 %, muualla 10 %, syntyy lähelle ja hyökkää. Nukkuessa ei synny. Jos pelaaja ei nuku yöllä,
   seuraavana yönä 100 % varmasti yksi. Nopeus (4,6+8)/2 × 1,05 ≈ 6,6 m/s. Tavallisia yömobeja enemmän.
13. TEHTY v1.33. Hautakiven majakka toimii myös ulottuvuuksissa/luolissa.
14. TEHTY v1.33. Mobit lyövät kävellessä (ei pysähdystä, ei latausviivettä; 0,1 s viive), lyöntien välillä jäähy. Tavallisten mobien ulottuma ~20 %
   pelaajaa lyhyempi (~1,9 m). Karhu, kivivartija, pelottavat ja pomot pitävät oman ulottumansa.
15. TEHTY v1.37. Jousen veto: oikea käsi vetää enemmän oikealle, kyynärpää taittuu, olkavarsi pysyy oikealla hieman edessä samalla korkeudella.
16. TEHTY v1.35. Varjot = Grafiikka-sivun väliotsikko (ei erillistä sivua).
17. TEHTY v1.35. Esiasetukset liukusäätimellä: Low, Low+, Medium-, Medium, Medium+, High, High+, Ultra (oletus Medium). Säätö käsin → "Custom".
   Ultra ylittää nykyiset maksimit (varjot 4096, piirtoetäisyys +30 %, tiheämpi ruoho). Low–Medium: autosäätö päälle, High–Ultra: pois.
18. TEHTY v1.35. Asetukset tulevat voimaan heti valittaessa.
19. TEHTY v1.35. Asetusprofiilit omalla nimellä – tallentaa KAIKKI asetukset (myös ohjaus, äänet, näppäimet).
20. TEHTY v1.36. Päävalikko: tallennuslista, enintään 5 paikkaa. Uusi maailma (nimi + kartta) tai jatka valittua. Näkyy viimeksi pelattu, päivät, taso,
   nimi. Uudelleennimeä, poista vahvistuksella. Vanha tallennus → "Maailma 1".
21. TEHTY v1.35–v1.36. Automaattitallennus 2 min välein, valikosta voi tallentaa itse.
22. TEHTY v1.36. Hiiren lukitus pysyy päällä paneelien ajan, peli piirtää oman osoittimen (ei välikliksua). Esc-taukovalikko vaatii yhä klikkauksen (selain).
23/31. TEHTY v1.37. Kirves- ja hakkuanimaatio uusiksi: kädet koukistuvat noustessa, kirves olkapäiden yli, vuorotellen kumpaankin viistoon, kädet kiinni
   varressa ja olkapäissä, ei mene pään tai kehon läpi, kädet eivät mene päällekkäin.
23b. TEHTY v1.37. Kuolema: ruumis kaatuu, raajat valahtavat, makaa ~7 s, vajoaa ja häipyy (alle 10 s); veriläntti. Pelaajan läntti jää 1 min.
   Palokuolema (palaa, soihtu-isku, nuotion päällä, tulinuoli) mobille, pelaajalle ja pomoille: mustuu → tuhkakasa vajoaa maahan.
24. TEHTY v1.37. Osuma: veripisaroita (tummanpunainen, maltillinen; isoilla eläimillä enemmän) ja läntti maahan, häipyy 10 s. Haavoittuneen mobin
   pintaan punaisia läikkiä. Kivihahmot: kivisiruja/pölyä, kalmot: luupölyä, usvaolennot: usvaa. Asetus Veri: Normaali / Vähän / Pois.
25. TEHTY v1.34–v1.35. Maassa olevat esineet näyttävät ikonilta, jolla on syvyyttä (3D). Medium ja ylöspäin + oma asetus.
26. TEHTY v1.32. Pelaajan pudotus heittää 2× kauemmas ja aina eteenpäin.
27. TEHTY v1.35. Lumisade kulkee tuulen suuntaan, kulma tuulen nopeuden mukaan.
28. TEHTY v1.33. Pelaajan taistelu −10 % kaikessa (vahinko, ampumanopeus/lyöntinopeus, tönäisy).
29. TEHTY v1.32. Nuolet otetaan käyttöön painamalla niiden pikapaikan numeroa; käytössä pysyy (kuten kilpi).
30. TEHTY v1.32. Haarniska, vaate, nuolet (ja kilpi): yksi klikkaus repussa ottaa käyttöön (keltainen). Jos seuraava klikkaus on toiseen ruutuun,
   esine siirtyy ja käyttöönotto perutaan.
32. TEHTY v1.32. Käsien heilunta kävellessä/juostessa −10 %. Sivuttaiskeinunta: kävely puolet, juoksu −10 %.
33. TEHTY v1.37. DEV-valikko: lento. Tuplahyppy aloittaa/lopettaa lennon, välilyönti ylös, Shift alas.
34. TEHTY v1.33. Sateessa tulinuolen valo hiipuu 2× nopeammin. Osuessa kohteeseen tai maahan nuolen valo sammuu 2 s:ssa (palavan mobin valo ei).
35. TEHTY v1.35. Usva/sumu: oletus kevyemmäksi. Tasot: Ultra (= vanha Korkea), Korkea (= vanha Normaali), Normaali (uusi, kevyempi, oletus),
   Matala, Pois.

36. TEHTY v1.37. Palavan mobin tuli näyttävämmäksi, savua paljon enemmän (isoja partikkeleita, kohtuudella).
37. TEHTY v1.37. Selässä olevat esineet asettuvat hyvin: pitkä osa sivuille (hakun piikit sivuille). Kirves/nuija viistossa, terä/pää ylös olan
   taakse. Jousi ja keihäs ristiin viistoon. Miekka ja lapio viistossa terä alaspäin. Vasara vyötärötasolla kuten ennen.
   Vyötärön takana oleva pallomainen osa kiinni vyötäröön ja paremman näköiseksi (pussi/laukku).
   Ei enää kysymyksiä – tehdään loppuun.

38. TEHTY v1.34. Jääavain arvotaan maailman luonnissa satunnaiseen pääsaaren arkkuun (rauniot, linnakkeet, kiviröykkiöt) tai Hautakummun
   hautakirstuun. Myös muiden kohdearkkujen tavalliset tavarat arvotaan maailmakohtaisesti. Portti antaa epämääräisen vihjeen (suunta).
39. TEHTY v1.34. Arvoesineet hehkuvat maassa (esineen värinen sykkivä valo + kipinät, näkyy yöllä kauas).

40. TEHTY v1.34. Riimukivien vihjeet päivitetään nykyiseen etenemiseen (ulottuvuudet → sirpaleet → vartija). Kartalle 2 kylttiä, joiden
   teksti (luetaan läheltä) antaa hyvin kryptisen vihjeen jonkin asian sijainnista (esim. jääavain, kiviröykkiö).

41. TEHTY v1.37. Ulottuvuusportteja koristellaan enemmän (riimut, soihtukulhot, kivipaasit, hehku).

### Päivityslista 2: 17 kohtaa (v1.08–) – yksi kohta kerrallaan, 1–5 tarkentavaa kysymystä per kohta
**JATKA TÄSTÄ (nykytila v1.31):** Haara `claude/hiidenmaa-survival-game-fmxt0m`, PR #24 auki (ei vielä yhdistetty; main = v1.07).
Lista 2 (17 kohtaa) + välilisäykset TEHTY v1.08–v1.23. Sen jälkeen: v1.24 korjaus (karttavaihdon käynnistys, KORJAUKSET 22),
v1.25 valikon animoidut kuvat, v1.26 käynnistysvahti (virheet ruudulle), v1.27 valikko väliaikaisesti vanhaksi, v1.28 WebGL-varmistus
(käyttäjän ongelma oli selaimen estämä WebGL → ratkesi selaimen uudelleenkäynnistyksellä, KORJAUKSET 24), v1.29 valikko palautettu,
v1.30 oikea napsautus ottaa puolet + vihje 3 s, v1.31 Q hiiren alla pudottaa, tönäisyarvot (10 = 5 m) + kyvyttömyys lennon ajan,
kivivartija 220 hp / 2,8 m, valikon kuva aina arvottu, itse pudotettu ei imeydy heti takaisin.
Ei avoimia ongelmia. Seuraavaksi: odotetaan käyttäjän testiä ja Mergeä, sitten uusi lista. Testaa aina commit-linkillä (välimuisti).
1. TEHTY v1.08 (muutettu: ei hiireen tarttumista) – valinta selkeämmäksi (sykkivä reunus, haamukuvake, kohdevihje, ohje), oikea = puolet, raahaus, myös arkut.
2. TEHTY v1.09. Vartijat palaavat alueelleen kävellen (1 %/s parannus); pelaaja alle 8 m keskeyttää; uusi ajastin kun pelaaja kauempana.
3. TEHTY v1.10. Höyrypuhurit + sisäkiehkurat: Normaali = puolet haituvista isompina/tiheämpinä; Korkea = entinen; Matala; Pois.
4. TEHTY v1.11 (tarkennettu): asetuksissa luki "kuten Minecraftissa" → poistettu. Pelin teksteissä ei mainita muita pelejä.
5. TEHTY v1.14. "Toimii parhaiten…" ruudun yläkeskelle, kerran per käynnistys 6 s, häipyy.
6. TEHTY v1.15. Valikon tausta: luonto, järvi, leiri päivällä/yöllä, eläimet lähikuvina; 20 s, vaihto mustan kautta.
7. TEHTY v1.16. Ehdotukset: "Voit valmistaa nyt" + "Hyödyllistä seuraavaksi", järjestys uudet → toistuvat → ei mukana → välituotteet.
8. TEHTY v1.18. T kiertää tehtävän/tavoitteen näkyvyyttä (4 tilaa), piilotettuna pieni vihje; loki T → L.
9. TEHTY v1.19. Taipuminen (myrsky ~15°), myrskyn kaato 70 % myötätuuleen, kaikki kaatuvat puut osuvat (80 %, ei suojaa), karhu ei itseensä.
10. TEHTY v1.20. Ohuet liikkuvat pilvet avatulla alueella (20 %).
11. TEHTY v1.20. Pehmeä varjo karttateksteille.
12. TEHTY v1.20. Terveys 60 → 100 portaittain tasoilla 2–5, lisäys heti.
13. TEHTY v1.21. 100 hp / rivi, enint. 5 riviä, > 500 hp toinen värikerros; nimi + kallot rivien yllä.
14. TEHTY v1.22. Ampuja-asento: jousi keskellä edessä, jänne posken oikealle puolelle, levossa heiluu käden mukana.
15. TEHTY v1.23. Nuolten tiedot, sulitettu +25 %/−40 % pudotus, tulinuoli = tavallinen + sytyttää (+ valoasetus), palava mob tulisempi + valo.
16. TEHTY v1.23. Hiidenjousi nopeampi veto/lento/tarkkuus, ★ tarkkuus, aseiden kestävyyskulutus materiaalin mukaan, kilpien torjuntakulutus.
17. TEHTY v1.23. Tähtäysympyrä = hajonta (enint. ~10°), keltainen → punainen, täysi veto pieni + piste ja suora nuoli.

### Päivityslista 15 kohtaa (v0.81–) – yksi kohta kerrallaan, 1–5 tarkentavaa kysymystä per kohta
**JATKA TÄSTÄ (päivitetty v1.06):** v1.06 nuija oikein päin (paksu pää kärkeen), takaraivon hiukset, tuulikompassi kartan vasemmalle puolelle – v1.07 palautettu kartan päälle läpikuultavana, häipyy hiiren alla, merkit sen päällä. v1.05 lisäsi DEV-esinehaun (Ä-valikko, määrä hakunapin vieressä) ja korjasi jousen laukaisun. Aiempi tila: päivityslistan KAIKKI kohdat 1–15 tehty (v0.81–v1.00) + välilisäykset:
v0.93 (hautakasa arkkuna, Kalmanpesä millä vain, DEV-jumalvoimatäpät, harppova juoksu), v0.94 (Shift-tietoikkuna), v1.01–v1.03 (arkkukivi
suljetuksi linnakkeeksi: korkea muuri, vaikeat siksak-hyppypilarit, kierreportaat; ruoho kevyemmäksi ja laikuittaiseksi; kiviröykkiöt 2/kartta).
Haara `claude/hiidenmaa-survival-game-fmxt0m`, PR #23 auki (tarkista ennen jatkoa onko yhdistetty; jos on, aloita origin/mainista
tarkistettuasi ettei commiteja katoa). Linnake hyväksytty. v1.04: ruoho kasoina, kasvillisuuden esto kohteissa, tuulinäyttö, leirien yksityiskohdat. Avoin: käyttäjä testaa ruohon (v1.04). Mahdolliset jatkot: realm-pomojen laatikkomaiset lisäosat (Erä 44b), pelaajan soihdun varjoasetus ja kartan piirto
vain tapahtumista (Erä 40), DEV=false kun käyttäjä pyytää. Linkit: haaralinkki = aina uusin (välimuistiviive), commit-linkki = tarkka versio heti (selitetty käyttäjälle, kirjattu CLAUDE.md:hen).
Työtapa: välikommentit heti, sitten jatketaan; 1–5 tarkentavaa kysymystä per kohta;
kun käyttäjä ei voi vastata, tee kohdat joihin vastauksia ei tarvita ja kirjaa oletukset.
1. Eläinmallit kuntoon (peuran jalat irti rungosta) – TEHTY v0.81.
2. TEHTY v0.83. Mobien spawnaus: yöllä suurin osa, vähän kauempana (jahtaavat); osa lähelle mieluiten esteen taakse. Päivällä max 2, vain tiheä metsä /
   suo / kuiva biomi; tumma aarnimetsä hyvin todennäköinen, hirviöt siellä 20 % nopeampia + ilmoitus biomille astuessa.
3. TEHTY v0.82. Uusia biomeja + nimet; nykyinen biomi näkyy, repussa biomin ominaisuudet; "Uusi alue löydetty: …" fade in/out vain ensimmäisellä kerralla
   (aloitusbiomi merkitty löydetyksi ilman ilmoitusta).
4. TEHTY v0.84. Tuulensuunta: vaihtuu hitaasti satunnaisesti (minuutteja, kääntyy hitaasti); kartalla suunta ja nopeus; pilvet liikkuvat tuulen suuntaan.
5. TEHTY v0.85–v0.88. 4 uutta eläintä (samaa tyyliä) + 2 joskus vihamielistä + harvinaisia pelottavia (seuraa 30–60 s, poistuu 5 s ja unohtaa); luonteen mukaiset
   säikähdys/reaktiot. Karhu: iso, lyö kauas ja nopeasti, kaataa eteen jäävät puut tukeiksi, HP 200 % pelaajasta, palautuu jos ei lyöty 1 min.
6. TEHTY v0.89. Kalmanvartija: harvemmin liuku/ryntäys, iskulla pidempi viive. Kaikki kiviä heittävät pomot: kivi 30 % hitaampi, hyökkäysviive +10 %.
7. TEHTY v0.90. Haarniskoille kunnon painavat erottuvat mallit.
8. TEHTY v0.91. Ulottuvuuksien mobeille enemmän yksityiskohtia (vaatetus, koristeet, silmäanimaatiot, liekit silmissä).
9. TEHTY v0.92. Hirviöille (sammalhiisi, kalmo) harppaavammat askeleet, lyöntiulottuma +10 %.
10. TEHTY v0.95. Kalmanvartija vajoaa maahan (ei katoa) ilmoituksen aikana, maapartikkeleita.
11. TEHTY v0.96. Kuokka nostaa maata enemmän, oikea klikkaus palauttaa alkuperäisen värin; lapio syvempi kuoppa, oikea klikkaus = ruskea polku.
12. TEHTY v0.97. Aluevartijat: alue ×2, jäävät rajalle taistelemaan, 1–10 s päästä palaavat, kunnes huomaavat pelaajan taas.
13. TEHTY v0.98. Kivikasat arkun ympärillä liian tiiviit – arkulle pääsy.
14. TEHTY v0.99. Hylätyt leiripaikat (1–2 / kartta): sammunut nuotio (sytytys puulla), teltta jossa sänky.
15. TEHTY v1.00. Ruoho: pystyheinää laajalti, eri pituuksia, heiluu tuulessa (kallistuu tuulen suuntaan); grafiikka-asetus pois/oletus/täysi.

### Käyttäjän ideat 0–11 (erät 23–31) – ryhmittely teemoittain
Kirjattu v0.35:n jälkeen. Jokainen erä: testaa, päivitä muistio, versio+`?v=`, commit, push, PR. Järjestys on ehdotus; ensimmäinen on 23.

**Erä 23 – Hahmo ja animaatiot (0.1, 0.2, 0.4, 0.8)** – TEHTY (v0.36)
1. Hahmo laihemmaksi, vähemmän palloinen, litteämmät pinnat; kädet taittuvat kyynärpäästä (olkavarsi + kyynärvarsi), jalat polvesta (reisi + sääri); jalat joustavat hypyssä ja iskussa, käsi taittuu iskussa.
2. Kääntyminen kursoria kohti ei ole hetkellinen: pieni viive (~.18 s) iskun alussa jonka aikana hahmo kääntyy. Kyykky (C) kunnolla: polvet koukussa, kädet levällään, toinen käsi pitkällä eteen (vaanimisasento, melkein polvistuminen).
3. Kirveen isku viistoon, vuorotellen vasen-ylhäältä ja oikea-ylhäältä viistosti alas.
4. Keihäs: isku kääntää kärjen kohti kohdetta (työntö kohti kohdetta, ei suoraan eteen).

**Erä 24 – Puut ja hakkuu (0.3, 0.7)** – TEHTY (v0.37)
1. Kaadettu runko saa alkuperäisen puun värin (kuori), oksat jäävät rungon sivuille ja irtoavat kaatuessa; oksat uppoavat hitaasti maahan ja katoavat.
2. Kaadettua runkoa lyödessä sen pinnalle ilmestyy ruskeita (kuoren sisäväri) lohkeamia; joka iskulla puupartikkeleja ja isompi kolo.
3. Mitä isompi puu, sitä kauemmin hakkuu; kaatuminen alkaa hitaana, kaatuessa lähellä pelaajaa ruutu tärähtää.

**Erä 25 – Eläimet, viholliset ja terveyspalkit (0.5, 0.6, 4)** – TEHTY (v0.38)
1. Eläimet säikähtävät jo kaukaa kun pelaaja juoksee kohti, vielä kauempaa jos kädessä vahinkoa tekevä ase/työkalu; kävellessä vasta lähempää. Vahingoitettu eläin pelkää 10 s ja juoksee satunnaisiin suuntiin kauemmas.
2. Vahingoitetun eläimen/mobin terveyspalkki + numero (10 s iskusta; lähellä ja kun katsoo sitä; bossit ja vaikeat jo kaukaa katsottaessa), palkin alla pääkalloja vaikeustasosta, palkki pitenee/monikerroksinen (1 kerros ≈ pelaajan terveys), pahimmat bossit parantuvat 30 s iskuttomuuden jälkeen.
3. Vihollinen huomaa pelaajan aina 10 s sen jälkeen kun pelaaja vahingoitti sitä (myös jousella), muuten tarvitaan läheisyys.

**Erä 26 – Taivas ja pilvet (0)** – TEHTY (v0.39; grafiikka-asetukset erässä 29)
1. Pilvet suuremmiksi, leveämmiksi ja realistisemmiksi (taivaalle levittäytyviä), koko säästä riippuen; kaukana sumeat/häipyvät (optimointi); pilviä hieman matalammalle; selkeällä säällä aurinko paistaa sumun/pilvien välistä; realistisempi taivas (asetuksiin myöhemmin yksinkertaistus).

**Erä 27 – Valo ja soihtu (0.9, 0.99)** – TEHTY (v0.40)
1. Tulet/valot heittävät varjoja ympäröivien esineiden taakse pimeällä (ei päivänvalossa ulkona).
2. Käsisoihtu sammuu sateessa (sateen alla), syttyy kun vie toisen liekin viereen; soihtu kuluu käytettäessä (mittari, 1 min yhteensä, sateessa 20 % nopeammin), sammuessa liekki ja valo katoavat.

**Erä 28 – Maasto ja työkalut (1)** – TEHTY (v0.41)
1. Lapio: vasen klikkaus tekee maasta multaisemman ja tummemman (polut). Uusi kuokka: nostaa maanmuotoja ja vähentää multaisuutta (palauttaa alkuperäiseksi).

**Erä 29 – Valikko, asetukset ja tallennus (1.1, 1.2, 1.3, 9)** – TEHTY (v0.52)
1. Asetuksiin lista kaikista näppäimistä; keybind-vaihtovalikko (oma pieni, varmistus, ei päällekkäisiä/kiellettyjä näppäimiä).
2. Pelivalikko hienommaksi teemaan sopivaksi; BUG: Tallenna-nappi avaa asetusvalikon – korjaa; tallennuskoodi tiivistetympi (lyhyempi muoto) + lataus/tallennus .txt-tiedostona.
3. Hiiren rulla hotbarin selaukseen (kuten Minecraft), zoom manuaalisesti jos toggle päällä.
4. Grafiikka-asetusvalikko joka muistaa valinnat (localStorage): varjot (siirretään), puiden heiluminen, partikkelien määrä, detaljien määrä, piirtoetäisyys, rakennusten detaljit.

**Erä 30 – Kartta ja piirtoetäisyys (2, 8, 10)** – TEHTY (v0.53)
1. Kartan löydetty alue sileämmäksi ja hienojakoisemmaksi; löytämättömät paikat piiloon (pilvisumu); karttanäkymässä pilvet liikkuvat (vain kun auki), kartan zoom, rakennukset ylhäältä pikseleinä.
2. Minimapin 3 zoomitasoa näppäimellä (oletus nykyinen).
3. Piirtoetäisyys (render distance) Minecraft-tyyliin: sumu piirtoalueen reunalla; etäisyyden päässä partikkelit/animaatiot/visuaalit pois.

**Erä 31 – Maailma, ulottuvuudet ja tarina (3, 5, 6, 7)** – TEHTY (v0.54)
1. Hautakumpu ja löydöt näyttävämmiksi; portti luolamaisesti kumpuun; uusia löytöpaikkoja (rakennuksen jäänteet, kivet+arkku) karttaan; kohteita suojelevia mobeja.
2. Lisää labyrintti-ulottuvuuksia portteineen ja bosseineen; isoja, vaihtelevia pohjia (arvonta uuden pelin alussa, vanhoissa portaaliin mentäessä); portin spawn-suoja 3 s (ei iskuja), mobit eivät spawnaa portin lähelle.
3. Tarina: riimukivien tekstit vaihtelevat ja antavat vihjeitä/tehtäviä (yläkulman tehtävä); osa portaaleista lukittu (avain/esine kartalta).

**Raportti (11):** pelin ongelmat/rasitteet raportoidaan käyttäjälle erillisenä (tehty erän 23 yhteydessä).

### Käyttäjän 19 ideaa ryhmiteltynä kolmeen erään (tulkinnat sovittu käyttäjän kanssa)
Tulkinnat: hahmo = pehmeä low-poly (sylinterit/pallot, ei ulkoisia malleja); taso kasvaa kokemuspisteistä (tavoitteet,
saavutukset ja teot), saavutukset antavat pysyviä pieniä bonuksia; "palkki" = rakennusosa.

### Erä 20 – rakennus ja valikot (ideat 1,2,3,6,7,9,10,11) – TEHTY (ks. versioloki v0.20)
1. Puutekstuurit yhtenäisiksi: seinän tumma pylväs pois; kaikki puuosat `MAT.wood` ja UV:t metrisiksi (`bxw()`), aidat ja portaat
   eivät enää tiheitä. Ovi kaksipuoleinen: ripa molemmilla puolilla, aukeaa pelaajasta poispäin, sarana pysyy samassa kohdassa.
2. Pystykohdistus: H vaihtaa pysty-snappia (pois / pysty G/2-askelin / 3D-ruudukko = pystyviivat + kerrostasot).
3. Hiiren oikean napin selainvalikko pois (`contextmenu` estetty kaikkialla) ja oikealla avattu B-valikko ei klikkaa korttia.
4. Valikot puuteemaisiksi ja läpinäkymättömiksi; puuttuva aines punaisella "0/12"; kategoriat: valmistusvalikko (Alkupeli oletus,
   Työkalut, Aseet, Varusteet, Ruoka, Muut) ja rakennusvalikko (Alkupeli oletus = vain puuosat, Puu, Kivi, Terva, Katot, Kivikatot,
   Kalusto ja työpisteet, Valo ja puolustus).
5. Tynnyri (säilytys 10 paikkaa) ja kehitysnappi: arkku 16→24→32, tynnyri 10→16→22, reppu 32→40→48→56 (aineet maksavat).
6. Pylväät: ohut, lyhyt ja pitkä; ikkunaseinä (neliöreikä); puoli- ja neljännesseinät (matala G×WH/2, kapea G/2×WH, neljännes).
7. Palkin Shift+R: 5 asentoa 0–90° (22,5° välein) kaiteita varten.
8. Tikkaat (kiivettävät, 3 kaltevuutta Shift+R) ja uudet ontot portaat (vain askelmat ja sivupalkit, 3 jyrkkyyttä Shift+R);
   nykyiset portaat nimeltään Raput. Kiviversiot järkevistä osista (`kivi_*`) ja kivikatot omaan kategoriaan.

### Erä 21 – hahmo, taivas, valo ja tilat (ideat 4,5,8,12) – TEHTY (ks. versioloki v0.21)
1. Pelihahmo uusiksi pehmeällä low-polylla: pyöreät raajat, kiharat hiukset ja parta (ei hattua), alkuasukasvaatteet (nahka/turkki);
   uudet työkalumallit (kirves, hakku, miekka, lapio, vasara, keihäs, nuija, soihtu, jousi, kilpi).
2. Kontrastimpi valaistus: syvemmät varjot (matalampi hemi/amb, vahvempi aurinko), voimakkaammat valonlähteet.
3. Tilaefektit (nälkä, kylmä, märkä, pahoinvointi, ylikuormitus, levännyt, voimistunut) vaikuttavat kykyihin (nopeus, kestävyyden ja
   terveyden palautuminen, vahinko); lista repun Tilat-osiossa, hiirellä kohteen päällä lisätiedot ja jäljellä oleva aika.
4. Taivas: liikkuvia, tuuheita pilviä sään mukaan, aurinko ja kuu pilvien takana, pilvet tummuvat ennen myrskyä (pilvi → sade →
   myrsky), pilvet välkkyvät, harvinaiset näkyvät salamat.

### Erä 22 – ruoka, tuli, viholliset, jousi, saavutukset ja taso (ideat 12b,13–19) – TEHTY (ks. versioloki v0.22)
1. Uudet esineet ja monipuolisemmat reseptit (köysi, hiili, paistettu sieni, jne.).
2. Grillinuotio: teline 4 ruoalle, jokaisella oma vaihteleva ajastin; kypsyy (liha → paisti), 2× ajalla ylipaistuu → hiili.
3. Hiili polttoaineena (10× puu): nuotio, sulatin, pystysoihtu (aika 5 min, puu nollaa 10 min, hiili 30 min).
4. Viholliset pelkäävät tulta (soihtu kädessä, palava nuotio/pystysoihtu) ja kävelevät pois päin.
5. Viholliset murtavat ovia ja ikkunoita: ikkunat ja avoimet ovet eivät estä näköyhteyttä; vihainen mobi menee lähimmälle ovelle/ikkunalle
   ja hajottaa sen (2× vahinko).
6. Jousi: pidempi lataus, vajaalla latauksella vähemmän vahinkoa ja voimakkaampi kaari, laatu/kehitys nopeuttaa ja suoristaa;
   jousimalli oikein päin (jänne pelaajaan päin, nuoli ja jänne näkyvät vedossa).
7. Saavutukset (pysyvät bonukset: kantokyky, max terveys, kestävyys, pieni nopeus), pelaajan taso ja XP, paljon uusia yksinkertaisia
   tavoitteita, reseptit ja harvinaiset esineet aukeavat tasoilla.

### Erä 16 – korjaukset ja ylläpito – TEHTY (ks. versioloki v0.16)
- Putoamisvahinko ×2, maassa olevat esineet katoavat 5 min jälkeen, kaikki eläimet tarvitsevat
  näköyhteyden huomatakseen pelaajan, vasaralla korjaus (F), ei päällekkäisiä samoja rakennuksia.

### Erä 15 – pelattavuuskorjaukset – TEHTY (ks. versioloki v0.15)
- Ukkosen ääni pois, myrsky kaataa harvoin puita (alle jäävä −80 % HP), mobien ulottuvuus kaikkiin
  suuntiin, pehmeämpi kamera, kasvit/puut vain uusiutuvat eivätkä tukikohdan lähelle.

### Erä 17 – maailma: puiden uusiutuminen paikalleen, sade, valo, lapio – TEHTY (ks. versioloki v0.17)
Versio 0.17, `?v=0.17`, tallennusversio 6.
1. **Kaadettu puu uusiutuu vain lähelle (≤5 m) kaatopaikkaa** ja on täysin normaali puu (törmäys, hakkuu,
   kaatuminen, tukit, myrsky). Tee `respawnTree(n)` (resources.js), jota sekä `respawnNodes()` (ai.js) että
   `regrowForest()` kutsuvat `reviveNode`n sijaan puille: arvo enintään 10 kertaa uusi piste ≤5 m
   alkuperäisestä (`n.ox,n.oz` = alkuperäinen paikka, tallenna `initNode`ssa), hyväksy jos `terrainH>1`,
   `biomeAt` on sama kuin ennen, `!nearBase`, `nodesNear(x,z,2.5)` tyhjä (ei muita solmuja) eikä 20 m
   sisällä `LOC`-paikoista; muuten jää alkuperäiseen paikkaan. Siirto: `gridRemove(n.col)` + uusi
   `addCircle`, `ngridRemove/ngridAdd`, `n.y=terrainH`, uusi koko `treeS()` (aarnipuu .8–1.15), `maxHp=hp·s²`,
   `setNodeMatrix`. Ruudun instanssi saa jäädä vanhaan ruutuun (rajauspallossa +30 m varaa).
   Tallennus: `moved:[[id,x,z,s]]` siirtyneille → `loadData` palauttaa paikat ennen `nodes`-listaa (v6).
   Kasvit (marjat, sienet) samoin ≤3 m.
2. **Sade ei tule katon/rakennusten läpi:** sadepisaroille oma pysähtymiskorkeus. Kun pisara syntyy
   (render/environment `rain`-silmukka), laske maailmakoordinaateissa `stopY = max(terrainH, korkein
   rakennuslaatikon yläpinta kohdassa x,z)` (`gridQuery` + `c.t==='b'&&c.owner&&c.owner.t`), tallenna
   `Float32Array`iin. Pisara uudelleensyntyy kun `y < stopY`. Älä tee raycastia joka kehys.
3. **Valo ei tule seinien/katon läpi (yksinkertainen):** `indoorK` (environment.js): suojassa (`shelterCache`)
   ja seiniä ≥5/8 suunnassa 6 m säteellä (8 vaakasädettä `pieceRoots`-raycastilla, päivitys 0,5 s välein) →
   lerp kohti 1. Kerro `hemi`, `amb` ja `sun` (1−.65·indoorK); tulet ja soihdut (`LIGHTS`, `torchLight`)
   ennallaan. Varmista että kaikki rakennusmeshit `castShadow` (paitsi olkireunus) ja seinäsaumat eivät vuoda
   (seinän pituus G+.02).
4. **Lapio (maanmuokkaus):** esine `lapio` (`cat:'shovel'`, `equipGroup` → 'weapon'), resepti työpenkki:
   puu 4, kivi 2, kuvake ja malli (`makeHeld`). Hiiren vasen: tasoittaa maata katsottavassa kohdassa
   (`camRayPoint`, ≤6 m) säteellä 2,5 m kohti pelaajan jalkojen korkeutta, enintään ±.4 m/painallus,
   pehmeä reuna (`sstep`), kestävyys −6. Muokkaa `HGT`-ruudukkoa (GS=2 → ~3×3 kärkeä), päivitä
   maastoverkon `position` + normaalit (tallenna verkko globaaliin `terrainGeo` render.js:ssä; laske
   normaalit vain muokatulle alueelle tai koko verkolle kerran per painallus), siirrä alueen solmut
   (`n.y`, `setNodeMatrix`, törmäysympyrä). Ei rakennusten päälle (`nearBase` ei estä, mutta
   `pointBlocked`/rakennuslaatikot alueella → "Rakennus on tiellä."). Tallennus: `terra:[[i,h]]` muutetut
   kärjet (v6). Kartta-kuvaa ei tarvitse päivittää.

### Erä 18 – rakentamisen kohdistus – TEHTY (ks. versioloki v0.18)
Versio 0.18. Kohdistustila `snapMode` (building.js), vaihto **G**, tila näkyy `#buildhint`issä.
1. **Kohdistus suosii rakennettua osaa:** `buildRaycast` – jos osa osuu ≤1 m kauempana kuin maa, valitse
   osa. Lattia/seinä maahan, kun vieressä (≤1,6·G, |Δy|<1,5) on lattia: käytä sen korkeutta ja kohdista
   x,z sen ruudukkoon (`floor.x+k·G`), ei maailman ruudukkoon.
2. **Tilat:** `ruudukko` (oletus; läpinäkyvä `THREE.GridHelper` 10×G haamun ympärillä haamun korkeudella,
   näkyy vain vasara kädessä), `puoli` (G/2-askeleet), `vapaa` (ei kohdistusta, 0,25 m askel), `reuna`
   (katsottavan osan lähimpään reunaan jatkoksi osuman pinnan normaalin suuntaan: seinän päälle, viereen,
   lattian jatkoksi).
3. **Ei välkkymistä (z-fighting):** `addPiece`ssa pieni mittakaava-ero `1+((x·7+z·13)&3)·.0015`, lisäksi
   `polygonOffset` lattioille. (Päällekkäisten samojen osien esto tehtiin jo erässä 16.)
4. **Palkki** kahdessa koossa: `palkki` (pituus G, .22×.22) ja `palkki_iso` (2·G, .3×.3), puu 1 / 2,
   snap 'wall', asettuu seinän yläreunaan tai lattian reunaan, R kääntää.
5. **R kääntää 45°:** `buildRot` 0–7, `rotation.y=rot·π/4`. 45°-kierrolla törmäys: jaa laatikko pitkän
   akselin suuntaan ~0,4 m paloihin ja kierrä keskipisteet (AABB-palat). Tallennus v7: `r` kahdeksasosina,
   v<7 → `r*2`.

### Erä 19 – katot ja kolmiot – TEHTY (ks. versioloki v0.19)
Versio 0.19. (Käyttäjän ideat 15–16 tehty tässä: kolmioiden tekstuuri samaan mittakaavaan kuin seinät, vinoseinä pysyy
suorakulmaisena ja päätykolmio on tasakylkinen kattoon sopiva kolmio.)
1. **Päätykolmio tasakylkiseksi:** `kolmio` = pohja G, kärki keskellä korkeudella G/2 (sopii yhden ruudun
   harjakaton päätyyn ja parittoman talon katon kärkeen). Vanhat `kolmio`-tallennukset muuttuvat
   automaattisesti uuteen muotoon (sama tyyppi).
2. **Tylpempi olkikatto** `katto_loiva` (nousu G/2 / G, 8 viipaletta yläpinta G/16·(i+1)) ja **harjakatto**
   `harjakatto` yhden ruudun kokoisena: kaksi lapetta, harja ruudun keskellä korkeudella G/2,
   viipaleet symmetrisesti, olkireunus molempiin päihin.
3. **Neljä asentoa:** päätykolmio ja vinoseinä: R vaihtaa asennon (normaali, peilattu, ylösalaisin,
   ylösalaisin peilattu), Shift+R kääntää suuntaa. Kenttä `p.f` (0–3, tallennukseen `f`).
   Peilaus `scale.x=-1`, ylösalaisin kierto keskikohdan ympäri; törmäysviipaleet lasketaan asennon mukaan.

### Erä 14 – Aarnimetsä, sumu ja kartan pilviverho – TEHTY (ks. versioloki v0.14)
- Roikkuvat havuoksat, iso alue ja pensaat, sumuisempi ja pimeämpi peli, pimeä kartta.

### Erä 13 – kolme karttaa – TEHTY (ks. versioloki v0.13)
1. world.js: MAPS = 3 esiasetusta (nimi, siemen, kohinan siirtymät, vuorten suunta, järvet,
   LOC-paikat). Esim. Hiidenmaa (nykyinen), Kalmansaaret (saaristo), Tunturinniemi (iso vuoristo).
2. Maailma rakennetaan skriptien latautuessa, joten Uusi peli arpoo kartan → localStorage
   'hiidenmaa_map' → location.reload(). world.js lukee sen latautuessaan. Tallennukseen mapId;
   jos ladattavan pelin mapId on eri → aseta ja lataa sivu uudelleen. Nosta tallennusversio.
3. Valikko näyttää kartan nimen. Testaa jokainen kartta: aloitus maalla, kaikki paikat
   saavutettavissa (ei vedessä), luolasto ja kehä toimivat.

### Erä 5 – tehty osittain (ks. versioloki v0.5 ja erä 6)
- Toisen käden varustepaikka (kilpi/soihtu) oikean käden aseen/työkalun rinnalle.
- Kirves vaatii oikeasti kaksi kättä (yksin käsin jos toinen käsi on varattu).
- Oikea käsi on päätyökäsi, vasen käsi on toisen käden varustepaikka.
- Parempi lyönti- ja puolustusanimaatio.
- ESC ei enää hypi vahingossa valikkoon paneelin ollessa auki.
- Päävalikon järjestys ja "Tallenna nyt" -ilmoitus.

### Erä 3 – tehty (ks. versioloki v0.4)
- Kirveen hakkausanimaatio viistoksi, kaksin käsin.
- "Liian uupunut" -viestitulva korjattu cooldownilla.
- Kirveen terän suunta kädessä käännetty.

### Erä 2 – tehty (ks. versioloki v0.3)
- Kartan pelaajanuolen suuntavirhe (180°) korjattu.
- Jatkuva lyönnin "swing"-ääni poistettu, osumaäänet jäljellä.
- Harmaasuden juoksunopeus 4,6 m/s.

- (ideajono muuten tyhjä – odottaa käyttäjän listaa)

### Käyttäjän 11 ideaa (v0.62 jälkeen) – erät 35–38
**Erä 35 – Pelattavuus ja korjaukset (2, 3, 4, 5, 8, 10)** – TEHTY (v0.63)
1. Myrsky kaataa puita ~1 / 5 s 100 m säteellä (oikea kaatumisfysiikka). 2. Koivun oksat näkyvät jo pystypuussa ja ovat samat, jotka irtoavat.
3. Mobien nopeus −15 %. 4. Käsisoihtu palaa 100 % kauemmin. 5. Salaman välähdys kevyemmäksi. 6. Leijuvat luut/koristeet maahan.

**Lisäpyynnöt v0.63:n jälkeen (12, 13 + korjaukset)** – TEHTY (v0.64)
12. G-valintaan 3D-ruudukko (vaaka + pysty); normaali ruudukko kohdistaa oikeasti; seinän yläkulmasta ehdotus rakentaa päälle.
13. Ähky vain kun palkki on jo täynnä ja syö uudelleen, kesto 30 % lyhyempi. + Koivun oksat näkyviksi, auringon neliö → pyöreä hehku.

**Erä 36 – Pomot ja saalis (6, 7)**
1. Pomon terveyspalkki kerroksina: 1 palkki = pelaajan maksimiterveys (esim. 340 hp / 100 → 3,4 palkkia päällekkäin), luku palkin alla.
2. Maailman arkut: parempaa ja monipuolisempaa saalista. Ulottuvuuksien arkut ja tynnyrit: tosi hyvää saalista, ~40 % todennäköisyydellä
   valmis hyvä työkalu/ase.

**Erä 37 – Piirtoetäisyys ja optimointi (1, 9)**
1. Piirtoetäisyys vapauttaa muistia: maasto ruutuihin, rajalla vahva sumu/blur, rajan takana maastoa, puita, kiviä ja objekteja ei piirretä.
2. Yleinen optimointi ilman suuria visuaalisia haittoja.

**Erä 38 – Mobien mallit (11)** – yhdistetty eriin 44–45
1. Kaikki eläimet ja hirviöt pelaajahahmon tyyliin (ei palikkamaisia): pehmeät low-poly-muodot, nivelet, yksityiskohdat.

#### Käyttäjän päivityslista (v0.65 jälkeen, 8 kohtaa) – vastaukset tarkentaviin kysymyksiin kirjattu

**Erä 39 – Tavarat ja päivitykset (3, 4, 5)** – ✅ tehty v0.66
1. Päivityksen esikatselu: päivitysnappi avaa ensin alle listan "mitä muuttuu" (nykyinen → uusi arvo) ja vasta sen alla oleva
   **Päivitä nyt** tekee päivityksen. Koskee kaikkia päivityksiä: tavarat ★, reppu, arkut ja tynnyrit.
2. Ominaisuudet repussa: tavaraa napsauttamalla nykyinen tietopaneeli näyttää nimen isolla ja kaikki ominaisuudet listana
   (esim. soihtu: palamisaika jäljellä / max).
3. Käsisoihtu ★-päivitettäväksi: palamisaika +50 % per taso (★1 120 s, ★2 180 s, ★3 240 s). Seisova soihtu ennallaan.

**Erä 40 – Varjot, kartta ja oksat (2, 6, 7)**
1. Pelaajan varjo seisovasta soihdusta: uusi korkein päivitysnopeus **Joka ruutu** (vain pelaajan soihtuvarjo). Automaattinen
   varjolaatu siirretään Varjot-sivulle.
2. Kartta ja minikartta: maaston pikselikuva piirretään uudelleen vain tapahtumasta (rakennus/purku, puun kaatuminen, uusi alue
   paljastuu), ei jatkuvasti silmukassa. Mobien punaiset pisteet ja pelaaja päivittyvät normaalisti.
3. Grafiikka-asetus "Puiden oksat": pois päältä → ei oksia pystypuissa eikä kaatuessa, ei maahan jääviä paloja. Lastut ja pöly lyödessä jäävät.

**Erä 41 – Haarniskat ja äänet (1, 8)**
1. Nahkavaatteet: uusi tekstuuri ja paksumpi malli, vaaleat reunat, siteet, selässä repeävä roikkuva nahkaliuska joka heiluu kävellessä.
   Muille haarniskoille (kupari, rauta, hiidenpanssari) omaan tyyliinsä sopivat yksityiskohdat.
2. Äänet: puun kaatuminen ja tömähdys matalammaksi, viimeinen isku ennen rungon katkeamista hieman kimeämpi, kaikkiin toistuviin
   ääniin pieni satunnainen sävelkorkeuden vaihtelu (jokainen lyönti hieman eri). – ✅ tehty v0.68 (erä 43)

**Erä 42 – Ehdotukset ja haku** – ✅ tehty v0.67
1. Rakennusvalikon ja valmistuksen ensimmäinen (oletus)välilehti "Ehdotukset": todennäköisesti seuraavaksi tarvittavat ja ne,
   joihin aineet ovat jo valmiina. Alkupeli toisena.
2. Haku kummassakin valikossa (rakennusosat / tavarat).

#### Käyttäjän päivityslista (v0.67 jälkeen, 5 kohtaa)

**Erä 43 – Ote, jousi, Kalmanpesä ja äänet (1, 3, 4, 5)** – ✅ tehty v0.68
1. Vasen käsi paremmin kiinni kirveen varteen.
2. Mob-spawnerit (Kalmanpesät) tuhottaviksi hakulla.
3. Jousi oikein päin pelaajan kädessä, myös vedossa.
4. Äänien sävelvaihtelu hakatessa; puun tömähdys maahan matala; tukin lyönti ja viimeinen isku omat äänensä; sama kaikkeen tuhoamiseen.

**Erä 44 – Pomot ja humanoidit yksityiskohtaisiksi (2)** – ✅ tehty v0.71 (ulottuvuuksien pomoista vain runko, ks. 44b)
1. Pomot ensin (käyttäjän kuvissa Kalmanvartija ja Kalmon ylimys): pelaajahahmon tyyli (pyöristetyt low-poly-muodot, nivelet kyynärpäissä
   ja polvissa, kasvot, vaatteet/haarniska, yksityiskohdat), sitten ulottuvuuksien pomot (Jäätär, Kalmaherra, Aarnihirviö).
2. Humanoidit: kalmo, hiisi, kivivartija, routa- ja muut ulottuvuuksien viholliset.

**Erä 44b – Ulottuvuuksien pomot kokonaan uusiksi**
1. Jäätär, Kalmaherra ja Aarnihirviö: laatikkomaiset lisäosat (kylkiluut, olkapäät, sarvet, viitat) pyöristetyiksi ja nivelellisiksi
   samaan tyyliin kuin Kalmanvartija ja ylimys v0.71.

**Erä 45 – Eläimet yksityiskohtaisiksi (2)** – ✅ tehty v0.72
1. Peura, karju, susi, routasusi ja muut nelijalkaiset: pehmeämmät muodot, nivelletyt jalat, pää ja häntä, turkki- ja sarviyksityiskohdat.

### Avoimet: käyttäjän ehdotuksista toteuttamatta tai osittain (tarkistettu v0.62, koko keskusteluhistoria käyty läpi)
1. **Portaalisuoja ei estä pelaajan omia iskuja** (kohta 5: "silloin pelaajakaan ei voi lyödä ketään"). Nyt suoja estää vain vihollisten
   iskut ja jahdin.
2. **Tehtävät eivät ohjaa yksittäisille riimukiville** (kohta 6, esim. "löydä riimukivi vuoristosta"). Riimukivet A–F antavat vihjeitä,
   mutta tehtäväketjussa on vain rannan riimukivi.
3. **Taivaan yksinkertaistus asetuksista** (kohta 0): pilvien määrä ja valonsäteet säädettävissä, mutta yksinkertaista taivasta
   (ilman taivaskupolin varjostinta, tähtiä tai kuuta) ei ole.
4. **Piirtoetäisyys ja muisti** (kohta 10): kaukana olevaa ei piirretä eikä animoida, mutta tiedot (puut, kivet, maasto) pysyvät muistissa,
   ja maasto on yksi kokonainen verkko (sumu peittää kaukaisen osan). Maaston paloittelu ruutuihin olisi seuraava askel.
5. **Ctrl kyykyksi / Ctrl+W:n esto** (kysymys): selain ei anna estää Ctrl+W:tä, joten Ctrl ei sovi kyykylle; kyykky on C (vaihdettavissa).
- Omia jatkoideoita (ei käyttäjän pyyntöjä): pata ja keitot (grillaus tukee vain lihaa ja sientä); ~~huonekalujen kohdistus ruudukkoon~~ (v3.85).

## Tunnetut puutteet

- (v3.85 korjattu: kattojen reunat liittyvät, kulmakatot; huonekalut kohdistuvat ruudukkoon ja seinää vasten.)
- Hiiren lukitus voi olla estetty joissain upotetuissa näkymissä. Silloin kamera käännetään vetämällä.
