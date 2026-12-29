# Hiidenmaa – korjausmuistio

Tähän kirjataan **toistuvat ongelmat ja korjaukset**: mikä meni rikki, miksi, miten se korjattiin (koodinpätkä) ja miten
estetään toistuminen. Lue tämä ennen muutoksia herkkiin kohtiin. Lisää uusi kohta aina, kun jokin ominaisuus katoaa,
rikkoutuu tai käyttäjä huomaa virheen.

## Pakolliset tarkistukset jokaisen erän jälkeen

1. **Ominaisuustarkistus:** `tools/tarkistus.mjs` (ohje tiedoston alussa). Tulostaa `KAIKKI OK` tai virheiden määrän.
   Kun teet uuden ominaisuuden, lisää sille rivi `t('nimi',()=>ehto)` tähän skriptiin, jotta sen katoaminen huomataan.
2. **Konsolivirheet latauksessa:** tarkista aina sivun lataus ilman virheitä (`pageerror`). Ylimmän tason koodi ei saa käyttää
   myöhemmin ladattuja muuttujia (ks. kohta 1 alla).
3. **Haaran tila ennen työtä:** tarkista onko edellinen PR yhdistetty. Jos on, aloita haara `origin/main`:sta. Jos ei, jatka
   samassa haarassa – **älä koskaan** aja `git checkout -B … origin/main` tarkistamatta, ettei haarassa ole yhdistämättömiä committeja
   (näin v0.61:n muutokset melkein katosivat).
4. **Vertaa vanhaan:** kun käyttäjä sanoo, että jokin "katosi", etsi ensin historiasta: `git log -S"tunniste" -- js/` ja
   `git show <commit>:js/tiedosto.js`. Usein ominaisuus on olemassa mutta ei näy/toimi (esim. 3D-hila v0.69).

## Tunnetut ongelmat ja korjaukset

### 1. Latauksessa `X is not defined` (TDZ) – v0.55, v0.58, v0.69
**Oire:** peli ei käynnisty tai osa maailmasta puuttuu; konsolissa `flags is not defined`.
**Syy:** tiedoston ylimmän tason koodi (tai sen kutsuma funktio) käyttää `let`/`const`-muuttujaa tiedostosta, joka ladataan myöhemmin
(`flags` on `state.js`:ssä, `BENCH_R` `pieces.js`:ssä). Esim. Hautakummun tynnyrit rakennetaan `dungeons.js`:n latauksessa.
**Korjaus:** lue tila laiskasti (vasta kun pelaaja on paikalla):
```js
// dungeons.js buildBarrel – kansi avataan label-kutsussa, ei rakennettaessa
let lidOpen=false;const open=()=>{lidOpen=true;lid.position.set(.35,.6,0);lid.rotation.z=1.3;};
const it={…,label:()=>{if(!lidOpen&&fo('rc')[key])open();return …;}};
```

### 2. Varjot "jähmettyvät" välillä – v0.70
**Oire:** tulen/soihdun varjot jäävät paikoilleen hetkeksi tai kokonaan.
**Syy:** pistevalojen varjokartat päivitetään käsin (`shadow.autoUpdate=false`, `needsUpdate` ai.js:n `updateStations`).
Kun automaattinen laatu nousi tasolle 3 (`QUAL.pointShadow=false`), päivitys loppui mutta valo heitti yhä varjoa vanhasta kartasta.
Lisäksi kaukana tulesta päivitysväli oli 60–120 kehystä (× 2 laadulla ≥ 1).
**Korjaus:**
```js
// render.js setQuality: castShadow seuraa pointShadow-tilaa
if(ps!==QUAL.pointShadow||LIGHTS[0].castShadow!==ps){for(const L of [LIGHTS[0],torchLight]){L.castShadow=ps;if(ps)L.shadow.needsUpdate=true;}}
// ai.js: kaukana tulesta pimeällä 12, päivällä 30 kehyksen välein
const fF=Math.max(1,Math.round((nearL?(dark?2:4):(dark?12:30))*(q>=1?2:1)*rate));
```
**Muista:** jos lisäät valon, jonka `autoUpdate=false`, sen `castShadow` on kytkettävä pois aina kun päivitys lopetetaan.
Aiempi samankaltainen vika: soihdun varjo jäi maahan (v0.43, v0.58: `shNearPrev` päivittää kartan kerran poistuttaessa).

### 3. Eläimet säikähtävät kyykyssä – v0.70
**Syy:** kyykyssä säikähdysetäisyys oli 3,5 m ja alle 4 m eläin huomasi aina; aseen ulottuma ~2,3 m → hiipien ei ylettynyt.
**Korjaus (ai.js, `d.ai==='flee'`):** kyykyssä paikallaan 0 m, hiipiessä 1,5 m (eläin katsoo kohti) / 0,9 m (selin).
```js
let sr=P.crouch?(mv?(face?1.5:.9):0):P.running?16:7;if(armed)sr*=1.4;
```

### 4. 3D-ruudukko "puuttuu" – v0.69
**Syy:** 3D-tila (`SNAP_NAMES` ' 3D', `gridV`) oli koodissa, mutta pystyruudukko oli opasiteetilla 0,28 yksi kameraa kohti käännetty taso
→ käytännössä näkymätön. **Korjaus:** `gridV` on 3D-hila (pystytolpat kulmissa + vaakaruudukot WH/2 välein), opasiteetti 0,5.
Tarkistus: `tools/tarkistus.mjs` → "3D-hila näkyy 3D-tilassa".

### 5. Hakukenttään ei voi kirjoittaa – v0.69
**Syy:** `body{user-select:none}` periytyy myös `<input>`-kenttiin (esim. Safari estää kirjoittamisen).
**Korjaus (style.css):** `.search,input[type=search],input[type=text]{user-select:text;-webkit-user-select:text}`.
Pelin näppäinkäsittelijä (`input.js`) ohittaa näppäimet, kun kohde on INPUT/TEXTAREA/SELECT – älä poista tätä ehtoa.

### 6. Jousi väärin päin – v0.68
**Syy:** `makeHeld('jousi')` käänsi koko jousen 180° (kaari ampujaa kohti, jänne venyi eteen).
**Korjaus:** kääntö poistettu; malli: selkä +z (eteen), jänne ja nuoli vedetään −z:aan. Vetokäsi `armIK`:lla jänteelle.

### 7. Kirveen vasen käsi irti varresta – v0.68
**Syy:** vanha `gripAngles` suuntasi käsivarren varteen huomioimatta kyynärpään taivutusta, ja nostossa varsi oli > 0,68 m olasta.
**Korjaus:** `armIK(arm,elbow,T,w)` (player.js, kaava kommentissa). Otekohta = varren piste lähinnä vasenta olkaa; oikea käsi tuodaan
keskilinjaa kohti, jos se on yli 0,58 m vasemmasta olasta.

### 8. Haamupuut latauksen jälkeen – v0.62
**Syy:** `moveNode` ei päivittänyt instanssimatriisia. **Korjaus:** `if(n.alive)setNodeMatrix(n,true)` siirron jälkeen.

### 9. Löydetyt arkut antoivat tavarat suoraan – v0.69
**Muutos:** kaikki löydetyt arkut/kirstut/tynnyrit avautuvat arkkuikkunaan (`openFound(avain,otsikko,saalis)`, ui.js), sisältö
`flags.fc[avain]`. Uudessa löydettävässä säiliössä käytä aina `openFound` – älä `giveOrDrop`-silmukkaa.

### 10. Puun äänet: käyttäjän määrittelemä malli – v0.71
Älä keksi omia ääniä puulle: **sama kirveenisku joka lyönnillä** (`chop`, sävel vaihtelee), viimeinen isku vain hieman eri
(`chopFinal` = chop + hiljainen ritinä; `logBreak` = chop + pehmeä tumma tömähdys), kaatuneen puun maahan osuminen tumma `thud`.
v0.68:n "kimeämpi/läpsähtävä" viimeinen isku ja erillinen `chopLog` eivät käyttäjän mielestä toimineet.

### 11. Koivun täplät eivät heilu – v0.71
**Syy:** huojunta (`treeMat`, resources.js) siirtää kärkeä `max(0,y−1,5)`:n mukaan; yksiosainen runko taipuu lineaarisesti päätypisteidensä
välillä, mutta erilliset täplät käyrän mukaan → täplät "irtoavat" rungosta. **Korjaus:** runko `BoxGeometry(.32,4.6,.32,1,12,1)`.
Sama periaate kaikkiin huojuviin osiin: pitkät osat jaetaan korkeussegmentteihin.

### 12. Uudet mobimallit – v0.71
Käytä `makeHumanoid`:ia (ei `makeBiped`), jotta tyyli ja nivelet ovat samat. Lisäosat kiinnitetään `torso`/`head`/`hand`-ryhmiin
(ei skaalattuihin mesheihin). Heiluvat osat `swayAdd(f,mesh,amp,taajuus)` – `animMob` liikuttaa niitä. Tarkista kuvakaappauksella.

### 13. Käsi menee vartalon läpi lyönnissä – v0.72
**Syy:** iskun asennot (olkakulmat) toivat kämmenen vatsan kohdalle; kahden käden otteen IK (rx/rz) jätti kyynärpään rinnan sisään.
**Korjaus:** `armClear(arm,elbow,hand)` jokaisen kehyksen lopussa + IK napavektorilla. Tarkistus: `tools/tarkistus.mjs` → "lyönti ei mene
vartalon läpi". Jos muutat iskujen avainasentoja (`swingPose` W/H/E), aja tarkistus ja katso kuvat (ks. swing-testi: kämmenen polku edessä).
```js
function armClear(arm,elbow,hand){…if(arm.rotation.x>-1.45)arm.rotation.x-=.06;else arm.rotation.z+=sx*.06;…}
```
**Huom:** `armIK` asettaa olan kvaterniona (voi jättää y-kierron) → tavallisessa asennossa `rotation.y` palautetaan nollaan.

### 14. Vasaran paikka selässä – v0.72
Käyttäjän toive: vasara roikkuu **vyöllä takana**, pää selän suuntaisesti (ei sojota taakse). `updateBack` (state.js) + heilunta `backHang`
(player.js). Älä palauta vasaraa selän työkalupaikalle.

### 15. Väliaikainen kehitystila DEV – v0.74
`const DEV=true` (core.js) on käyttäjän pyytämä testitila (ääretön kestävyys, max taso, ei painorajaa, V = 10× nopeus (v0.77; ennen Alt/Ö), Ä = DEV-valikko: sää, aika, terveys, kylläisyys, kartan + kohteiden paljastus v0.78, jumalvoimatäpät `DEVF` v0.93, esinehaku + määrä `devGive` v1.05). Älä poista
koukkuja; kun käyttäjä pyytää pois, aseta `DEV=false`. Tarkistus- ja tasapainotestit kannattaa ajaa myös DEV=false-tilassa.

### 16. Rakennusnäppäimet ilmoittivat rakentamatta – v0.79
**Oire:** Shift+R (ja G/H) näytti ilmoituksen ("Asento vaihtuu…", "Kohdistus: …"), vaikka pelaaja ei rakentanut.
**Korjaus (input.js):** jokainen rakennusnäppäin tarkistaa `isBuilding()` (vasara + `buildSel`). Uudet rakennusnäppäimet samalla ehdolla.
```js
else if(c===BIND.rot){if(isBuilding()){if(e.shiftKey)cyclePose();else buildRot=(buildRot+1)%8;}}
```

### 17. Valikot jäivät auki kuollessa – v0.80
**Oire:** jos reppu, kartta, DEV tai päävalikko oli auki kuollessa, se jäi kuoleman ruudun päälle/alle.
**Korjaus:** `closeAllForDeath()` (player.js) kutsutaan `playerDie`:ssä heti ja kuoleman ruudun avautuessa. Uusi valikko/ikkuna → lisää se
tähän listaan. Kuollessa `togglePanel` ja `pauseGame` eivät toimi; Enter herättää (`input.js`, tila `dead`).
```js
function closeAllForDeath(){if(openPanel)closePanels(false,true);if(state==='paused'||state==='ui')state='play';for(const id of ['#menu','#settings','#keyDlg'])if($(id))$(id).hidden=true;…}
```

### 18. Lisätty `//`-kommentti nieli rivin loppuosan – v0.85, v0.92
**Oire:** `ReferenceError: l is not defined` (moveMob) / spawnerin silmukka puuttui: rivin perään lisätty `// kommentti` kommentoi pois
samalla rivillä jatkuneen koodin (minimoidussa tyylissä monta lausetta yhdellä rivillä).
**Korjaus:** lisää kommentti omalle rivilleen tai käytä `/* … */`, kun rivillä voi olla jatkoa. Tarkista muutoksen jälkeen syntaksi
(`node -e "new Function(fs.readFileSync(f,'utf8'))"`) JA aja testi, joka kutsuu muutettua funktiota.

### 19. Peli ei käynnisty: `Identifier '_gp' has already been declared` – v1.00
**Syy:** uusi ylimmän tason `const _gp` oli jo olemassa toisessa tiedostossa (kaikki skriptit jakavat saman globaalin näkyvyyden).
**Korjaus:** nimeä apumuuttujat yksilöllisesti (ruoho: `_grM, _grQ, _grS, _grP, _grC`). Tarkista ennen uutta nimeä:
`grep -n "const _xx\b\|,_xx=" js/*.js`. Pelkkä `new Function`-syntaksitarkistus ei huomaa tätä – aja aina latausesti (`window.__game`).

### 20. Jousi ei laukaissut: `onPrimaryUp is not defined` – v1.05
**Oire:** hiiren vasemman vapautus heitti virheen (input.js `mouseup`), joten jousi laukesi vain kestävyyden loputtua.
**Syy:** v0.96:ssa `onSecondary`-rivin korvaus vei mukanaan edellisen rivin `onPrimaryUp`-funktion.
**Korjaus:** palautettu actions.js:ään. Kun korvaat rivin, tarkista ettei vieressä oleva funktio katoa (`git diff` → poistetut `function`-rivit).
Tarkistuksessa rivi "Jousi laukeaa hiiren vapautuksesta".
```js
function onPrimaryUp(){if(P.drawing){P.drawing=false;if(P.bowDraw>.15&&ammoId())fireBow();P.bowDraw=0;}}
```

### 21. Nuija oli väärin päin kädessä – v1.06
**Oire:** paksu pää oli kädessä ja ohut pää kärjessä (vanteet törröttivät ohuen varren ympärillä).
**Syy:** `CylinderGeometry(radiusTop, radiusBottom)` + `rotation.x=+π/2` vie **yläsäteen +z:aan** (kärkeen). Säteet olivat väärässä järjestyksessä.
**Korjaus:** `CylinderGeometry(.095,.034,…)` (paksu = top = kärki). Kartioiville osille: top-säde menee +z:aan, kun rotation.x = +π/2.
Tarkistuksessa rivi "v1.06 nuija".

### 22. Peli ei käynnisty "Uusi peli" -napin jälkeen, ruutu musta – v1.24
**Oire:** "Uusi peli" arpoo toisen kartan → sivu latautuu uudelleen → musta ruutu, valikko ei toimi, peliin ei pääse.
**Syy:** karttavaihdon jälkeinen automaattinen aloitus (`sessionStorage 'hiidenmaa_pending'`) kutsuu `startPlay()`:tä jo `main.js`:n alussa.
v1.15:ssä `startPlay` alkoi kutsua `menuClear()`:ia, joka käyttää `let menuDeco` -muuttujaa – se esiteltiin vasta myöhemmin tiedostossa
(TDZ) → `ReferenceError: Cannot access 'menuDeco' before initialization` → koko `main.js` kaatui, pääsilmukka ei käynnistynyt.
Testit eivät kulkeneet uudelleenlatauspolun kautta (ne kutsuivat `newGame()` suoraan).
**Korjaus:** valikkokameran tila esitellään `main.js`:n alussa. Uusi tarkistusrivi avaa sivun `hiidenmaa_pending='new'` -tilassa ja varmistaa,
että peli käynnistyy. **Sääntö:** kaikki ylimmän tason `let/const`, joita `startPlay`/`newGame`/`loadData` käyttävät, ennen tiedoston
alun automaattista aloitusta. Ks. myös 19.

### 23. "Painan pelaa, mitään ei tapahdu, uudet kuvat eivät näy" – v1.26
**Tilanne:** käyttäjän ruudulla valikossa luki "versio 1.23" (rikkinäinen versio, ks. 22), vaikka haarassa oli jo 1.25.
**Syy (todennäköisin):** raw.githackin haaralinkki ja selaimen välimuisti voivat näyttää vanhaa `index.html`:ää minuutteja push-jälkeen.
Paikallinen toisto vanhan version tallennuksella ja asetuksilla (`real.mjs`-tyyppinen testi: v1.07 → pelaa, tallenna, muuta asetuksia →
avaa uusi versio samalla localStoragella): "Jatka matkaa" ja "Uusi peli" toimivat, kuvat näkyvät, ei virheitä. Pilvisessiosta ei pääse
raw.githackiin eikä GitHub Pagesiin, joten käyttäjän näkymää ei voi tarkistaa suoraan.
**Korjaus / suoja:** `index.html`:n käynnistysvahti (`window.HV`, `#bootErr`): kaikki käsittelemättömät virheet ja pelisilmukan virheet
näkyvät ruudulla versionumeron kanssa; jos `window.__game` ei synny 20 s:ssa → "Peli ei käynnistynyt. Päivitä sivu (Ctrl+F5)".
**Ohje käyttäjälle:** testaa commit-linkillä (ei välimuistiviivettä), tarkista valikon versionumero, Ctrl+F5. `window.HV` = versio, päivitä
samalla kuin `?v=`.

### 24. Selain ei anna WebGL:ää → kaikki kaatuu ("Script error", "Cannot access '_e' before initialization") – v1.28
**Oire (käyttäjän käynnistysvahdin laatikko, v1.27):** "Script error." + "Cannot access '_e' before initialization (render.js:74)" +
"scene is not defined (landmarks.js:8)" + "Peli ei käynnistynyt". Valikko musta, napit eivät tee mitään. Käyttäjä vahvisti: selain ei saa
WebGL:ää päälle.
**Syy:** `render.js`:n ensimmäinen rivi `new THREE.WebGLRenderer()` heittää virheen (three.js-tiedosto on toiselta palvelimelta → "Script error.").
render.js keskeytyy ennen `const _e/scene…` -rivejä, ja kaikki myöhemmät skriptit kaatuvat niihin (TDZ). Koodi oli sama kuin toimivassa
v1.07:ssä → syy selaimessa: Chrome estää WebGL:n sivulta näytönohjaimen kaatumisen/jumin jälkeen (esim. v1.23:n kaatumiset ja toistuvat
lataukset), laitteistokiihdytys pois tai liikaa 3D-välilehtiä. Esto poistuu, kun koko selain käynnistetään uudelleen.
**Korjaus:** piirturi luodaan kolmella yrityksellä (antialias + high-performance → ilman antialiasia → low-power/mediump); jos mikään ei onnistu,
`webglFail()` näyttää koko ruudun suomenkielisen ohjeen (sulje koko selain, grafiikkakiihdytys, chrome://gpu, "Yritä uudelleen"). Myös
`webglcontextlost` kesken pelin näyttää ohjeen. Testattu Chromiumilla `--disable-webgl`: ohje näkyy; normaali käynnistys ennallaan.

## 25. Vanhat tarkistusrivit rikkoutuivat, kun pomojen/mobien arvot ja asetussivut muuttuivat (v1.33, v1.35)
**Oire:** `tools/tarkistus.mjs` näytti XX rivillä "karhu" (hp 2×60), "v1.31 … kivivartija 220", "asetussivut" ja "v1.10 usva".
**Syy:** rivit vertasivat kiinteisiin lukuihin (hp, `SET_PAGES.shadow`, `SET_DEF.mist===1`), joita lista 3 muutti tarkoituksella.
**Korjaus:** rivit laskevat arvon kertoimesta (`Math.round(220*MOB_HARD)`) ja tarkistavat uuden rakenteen (`SET_PAGES.gfx.includes('shadow')`,
`SET_DEF.mist===.6`). Kun muutat tasapainoarvoa tarkoituksella, päivitä vanha rivi kertoimen kautta äläkä poista sitä.

## 26. Kirves meni pään läpi nostossa (vanha avainasento + vasemman käden ote, ennen v1.37)
**Oire:** kirves/hakku nousi pään yli ja varsi kulki pään läpi (mitattu: varren piste 3–4 cm pään keskeltä), kädet melkein päällekkäin.
**Syy:** nosto tehtiin olan kulmilla (rx −2,1, kyynärpää −1,45) → kyynärvarsi ja varsi osoittivat pään yli; lisäksi vasemman käden ote veti
oikean käden kohti vasenta olkaa (keskilinjaan). Pelkkä olan kääntäminen jälkikäteen (headClear) ei auttanut, koska ote veti takaisin.
**Korjaus:** `chopIK` (player.js): käsi ja varren suunta avainasennoista rig-koordinaateissa (`CHOP_K`), IK + varren kierto käteen; oikean
käden vetäminen otetta kohti ohitetaan kun `P.chopW > .3`; kädet ≥ 0,17 m. Mitattu: varsi ≥ 0,22 m pään keskeltä koko iskun ajan.
Tarkistus: `sw137.mjs` (scratchpad) mittaa minHead/pen/hands. **Älä palauta nostoa olan kulmilla.**

## 27. Virtuaalinen osoitin: paneelien hiiritapahtumat ovat keinotekoisia (v1.36)
Kun hiiri on lukittu ja paneeli auki, `input.js` pysäyttää oikeat hiiritapahtumat ikkunan kaappausvaiheessa ja lähettää osoittimen (#vcur)
kohtaan keinotekoiset (`isTrusted=false`). Uudet paneelien hiirikäsittelijät toimivat sellaisenaan (mousedown/up/click/dblclick/contextmenu/
mousemove/wheel), mutta **CSS :hover ei toimi** – lisää vastaava `.vh`-luokan tyyli. Natiivi vieritys ja `<select>`-avaus eivät toimi
keinotekoisilla tapahtumilla (rulla vierittää lähintä vieritettävää käsin); asetusvalikko on taukotilassa (lukitus vapaana), joten se toimii.

## 28. "Virhe: Script error." vuorilla porttien lähellä (v1.38)
**Oire:** kivisillä vuorilla (Kivivuori) ja porttien lähellä ruutuun tuli "Virhe: Script error." (toistui, kartat 0, 3, 4, 5).
**Syy:** ruoho rakennetaan uudelleen 6 m välein. Alueella, jossa ruohoa ei ole (kivinen vuori, kohteiden suoja-alue), `rebuildGrass` loi
InstancedMeshin ilman yhtään `setColorAt`-kutsua → `instanceColor = null`. Sama `GRASS_MAT` oli jo käännetty instanssiväreillä, ja three.js
r128 käyttää samaa ohjelmaa → `bindingStates.setup` → `attributes.get(null)` → `Cannot read properties of null (reading
'isInterleavedBufferAttribute')`. Virhe tuli `renderer.render`ista, joka oli pelisilmukan try-lohkon ulkopuolella, ja koska three.js ladataan
toiselta sivustolta (cdnjs), selain näytti vain "Script error.".
**Korjaus:** tyhjää ruohoa ei lisätä näkymään (`if(!n){im.dispose();return;}`); ulottuvuuksien `instM` asettaa instanssivärin aina (valkoinen
oletus); `renderer.render` on try/catchissa (virhe näkyy tarkkana); three.js-tagissa `crossorigin="anonymous"` (tarkat virheviestit);
"Script error." ilman tiedostoa (selainlaajennus) ei näy pelaajalle. **Sääntö: jos InstancedMesh käyttää instanssivärejä, KAIKKI saman
materiaalin InstancedMeshit tarvitsevat ne (tai oman materiaalin).** Testi: `gate.mjs` (scratchpad) kävelee kaikkien karttojen porteille.
Testeissä three.js-reitille tarvitaan nyt otsake `Access-Control-Allow-Origin: *` (crossorigin).

## 29. Ylimmän tason muuttujat käytössä ennen esittelyä (v1.41, v1.43)
- **Oire:** peli ei käynnisty (`flags is not defined`, `Cannot access 'intro' before initialization`), tai syntaksivirhe kesken tiedoston.
- **Syy:** v1.41 landmarks.js luki `flags`-olion ylimmällä tasolla (state.js latautuu myöhemmin); v1.43 main.js:n karttavaihdon jatko
  (IIFE) kutsui `startIntro()`a ennen `let intro` -riviä (TDZ). Lisäksi rivikommentti `// …` ennen samalla rivillä olevaa koodia nieli koodin.
- **Korjaus:** tila palautetaan latauksessa funktiolla (`syncChests()` loadData/newGame), `let`-muuttujat tiedoston alkuun ennen IIFE:itä,
  rivikommentin jälkeen aina rivinvaihto. Testaa aina myös karttavaihdon jatko (tarkistus: "Karttavaihto + automaattinen aloitus").

## 30. Jousen naru "väärin päin" (v1.57)
- **Oire:** vedossa naru näytti venyvän eteenpäin; narun päät eivät olleet jousen kärjissä.
- **Syy:** `updateBowMesh` asetti pätkän kulman `rotation.x = -atan2(dz,dy)`. Laatikko on pitkin +y:tä; kierto x:n ympäri vie (0,1,0) →
  (0,cos,sin), joten oikea kulma on `+atan2(dz,dy)`. Väärä etumerkki peilasi molemmat pätkät keskipisteensä ympäri. Mittaukset, jotka
  katsoivat vain pätkien keskipisteitä tai nuolen paikkaa, eivät paljastaneet vikaa → mittaa aina pätkän PÄÄTEPISTEET (tai katso kuva sivulta).
- **Myös:** repun kuvakkeessa kaari ja naru olivat väärin päin (v1.56).

## 31. "Cannot set properties of null (setting 'onclick') (main.js:39)", valikko ilman tyylejä (v1.58)
- **Oire:** Ctrl+Shift+R:n jälkeen haaralinkissä (raw.githack) uusi index.html (versio näkyy oikein), mutta logo, riimut ja Takaisin-nappi
  muotoilemattomina ja virhe main.js:39.
- **Syy:** välityspalvelimen välimuisti antoi vanhan main.js:n ja style.css:n (~v1.25, rivi 39 = `$('#bNew').onclick`, nappia ei enää ole)
  `?v=`-numerosta huolimatta. Toistettu testissä ohjaamalla vanhat tiedostot uuden index.html:n kanssa → täsmälleen sama virhe.
- **Korjaus:** versiotarkistus: `window.__JSV` (core.js), `window.__JSV2` (main.js) ja `--css-v` (style.css) verrataan `window.HV`:hen;
  ero → ilmoitus "Välimuisti antoi vanhentuneita tiedostoja … avaa commit-linkillä". `bump.sh` päivittää kaikki merkit.
  Suosittele käyttäjälle aina commit-SHA-linkkiä heti päivityksen jälkeen (kaikki tiedostot samasta versiosta).

## 32. Aloitusjakso ja latausnäytön animaatiot pätkivät (v1.60)
- **Oire:** studio-/logo-/varoitusruudun häivytykset ja latausnäytön leimahdus nykivät; suorituskykytesti tehtiin latauksen sekaan.
- **Syy:** aloitusjakso pyöri pelin skriptien latauksen ja maailman rakennuksen päällä (pääsäie varattu sekunteja). Lisäksi latausnäytön
  riimuissa oli ikuinen opacity-animaatio ja leimahdus animoi SVG-tekstien `filter: drop-shadow`-ketjua → koko SVG piirrettiin joka ruudussa.
- **Korjaus:** `js/boot.js`: jakso + testi (oma kevyt three.js-näkymä) ENSIN, pelin skriptit vasta niiden jälkeen (`window.__GJS`,
  yksi kerrallaan 16 ms tauoin, esiladattu `<link rel=preload>`). Latauksen aikana `#loadScr.loading` (koristeet levossa, vain riimujen
  täyttyminen), valmis → kaksi rAF:ia → `.done`: vaalea hehku `.lsGlow` pelkillä opacity/transform-animaatioilla. Älä animoi suotimia
  (filter) latausnäytössä äläkä aja raskasta työtä animaatioiden aikana. Käynnistysvahdin 20 s ajastin alkaa vasta latauksen alkaessa.

## 33. Kädet tärisevät (AFK/hengitys, v1.68)
- **Oire:** seistessä kädet nytkyvät edestakaisin.
- **Syy:** kohdekulma vei kättä vartaloon/reiteen päin (vasemman käsivarren z-kierto väärällä merkillä); `armClear` työntää käden ulos
  joka ruudussa ja lerp vetää takaisin → värinä. Mittaa: nivelkulmien suunnanvaihdot ruutujen välillä (> 0,003 rad).
- **Korjaus:** vasen käsi ulospäin = +z, oikea = −z; seisoessa kädet hieman irti reisistä. Älä aseta käsien lepokohdetta vartalon sisään.

## 34. ConvolverNode heittää virheen kaiun luonnissa (v1.86)
- **Oire:** `NotSupportedError: The buffer sample rate of 22050 does not match the context rate of 44100 Hz` ensimmäisellä ulottuvuuden äänellä.
- **Syy:** ConvolverNodeen asetettavan AudioBufferin näytetaajuuden pitää olla sama kuin AudioContextin.
- **Korjaus:** `a.createBuffer(2, len, a.sampleRate)`. Älä yritä "halpaa" matalaa näytetaajuutta; pidä vastaus lyhyt (1,2 s) ja irrota kaiku kun ei käytössä.
- Kaiku irrotetaan 3 s kuluttua – mutta EI niin kauan kuin jokin kaiullinen ääni (`v.sd`) vielä soi (muuten kuolema- ja jahtiäänet katkeavat kuivaksi).

## 35. Muuttuja käytössä ennen määrittelyä samassa funktiossa (v1.89)
- **Oire:** `ReferenceError: Cannot access 'addv' before initialization` heti kun uutta ääntä yritetään soittaa.
- **Syy:** `const` lisättiin funktion keskelle, mutta sitä käytettiin jo ylempänä (TDZ).
- **Korjaus:** uudet `const`-apumuuttujat funktion alkuun, ennen ensimmäistä käyttöä. Tarkista aina `node --check` JA kertaalleen ajamalla.
- **Muista myös (KORJAUKSET 18):** rivin keskelle lisätty `//`-kommentti syö loppurivin – käytä `/* */`, kun rivi jatkuu.

## 36. Pomo vilahti näkyviin ennen herätystä / kuolemavalo jäi näkymättä / ryntäys sivukenossa (v1.90)
- **Vilahdus:** nukkuva pomo seisoi lattialla näkyvänä ja vajosi vasta herätyksen alussa. **Korjaus:** `bossHide` heti luonnissa (näkymätön,
  maan alla, `m.sinking=1`, `m.riseY` = lattia); herätys alkaa vasta näköyhteydestä. Älä palauta `f.g.position.copy(m.pos)` nukkuvalle pomolle.
- **Valo:** `updateLights` antaa vain `SET.lights` lähintä valoa; luolassa soihdut veivät paikat. **Korjaus:** `pri`-kenttä lajitellaan ensin.
  Valon kirkkaus seuraa `s.i`:tä vain jos aloitusarvo > 0 (`userData.base`), siksi `i` alkaa 0,05:stä.
- **Sivukeno:** `f.g.rotation.x` oletusjärjestyksellä XYZ kallistaa maailman X-akselin ympäri (näkyy sivukenona suunnasta riippuen).
  **Korjaus:** `rotation.order='YXZ'` ennen kallistusta (kuten harppovilla hirviöillä animMobissa).
- **Testin sudenkuoppa:** `page.evaluate` ja `tools/tarkistus.mjs`: nuolifunktion runko ilman aaltosulkeita ei saa päättyä `;` ennen `)` (SyntaxError).

## 37. Pomomallit ja kuolema (v1.93)
- Pomon mallin osat irtoavat kuollessa **`f.g`:n suorina lapsina**. Ultra-palat lisätään siksi suoraan `f.g`:hen; näkymättömät lapset poistetaan
  ennen repeämistä (muuten niistä tulee näkymättömiä osia ja multakumpuja).
- Älä käytä pomomallissa jaettuja materiaaleja (`MAT.glow` tms.): kuolema muuttaa MeshBasic-materiaalien läpinäkyvyyttä (`D.basic`) ja
  MeshStandard-materiaalien väriä (`m.mats` kloonataan spawnMobissa). bossmodels.js luo materiaalit joka kutsulla (`bqMat`, `bqGlow`, `bqAdd`).
- Saman nimisiä ylimmän tason funktioita ei saa olla kahdessa tiedostossa: myöhemmin ladattu korvaa aiemman hiljaa. Vanhat pomomallit poistettiin
  mobs.js:stä, kun uudet tulivat bossmodels.js:ään.

## 38. Sade + nuotio: syttyminen/sammuminen joka ruudulla spämmäsi ilmoituksia ja ääniä (v1.97)
- Oire: sateessa nuotioon astuessa "Syttyit tuleen!" + ääni toistui jatkuvasti, koska nuotio sytytti ja sade sammutti heti uudestaan.
- Syy: sytytyksellä ei ollut sadeestoa eikä jäähyä; sammutus tarkisti vain `wRain>.5` (ei kattoa, joten myös katon alla sammui).
- Korjaus: `playerWet()` (sade eikä `shelterCache`, tai vesi) estää syttymisen kokonaan, jäähy `P.igniteCd` 3 s, ilmoitus 12 s välein. Mobeilla `mobWet(m)`
  + `m.igniteCd` + ääni 4 s välein. Älä lisää uusia sytytyslähteitä ilman `canIgnitePlayer()`/`mobWet`-tarkistusta.

## 39. Jousen nuolet osuivat aina vasemmalle tähtäyksestä (v2.01)
- Syy: kolmannen persoonan kamera on tähdätessä 0,75 m oikealla. Nuolen suunta = pelaaja → kameran säteen osumapiste, ja `camRayPoint` ei osu olentoihin,
  joten piste oli kohteen takana (maa tai 70 m) → lähellä oleva kohde jäi radan oikealle (0,4–0,7 m).
- Korjaus: `bowAimPoint` = `camRayPoint` + olentojen lieriöt. Jos lisäät uuden kohteen tyypin, johon pitää voida tähdätä (esim. liikkuvat maalitaulut), lisää se
  `bowAimPoint`iin. Älä vaihda nuolen lähtöpistettä kameraan (nuoli näyttäisi lähtevän pelaajan ohi).

## 40. Arkkukivilinnakkeen muurin harjalla jalat upposivat ja pelaaja putosi (v2.04)
- Syy: harjan törmäys on ympyröitä (`addCircle`), ja `groundAt` käyttää lattiana vain laatikoita → harjalla ei ollut maata.
- Korjaus: ympyrä, jolla `c.ground=1`, on myös lattia (`groundAt`). Jos teet ympyrätörmäyksistä kävelypinnan (muuri, pylväs, kivi), aseta `ground=1`;
  puita ja muita korkeita ympyröitä ei saa merkitä (latvasta tulisi lattia).

## 41. Apuviivasto ei vilkkunut pisteen kanssa (v2.05)
- Syy: CSS-animaatio, jonka `animation-fill-mode` on `both`/`forwards`, pitää viimeisen ruudun arvon (opacity 1) ja ohittaa JS:n `el.style.opacity`n.
- Korjaus: `#dropRet { animation: drIn .25s ease backwards }`. Älä käytä `both`/`forwards`-täyttötilaa elementeillä, joiden läpinäkyvyyttä tai muuta
  animoitua ominaisuutta ohjataan JS:stä.

## 42. Emakon suuttumisäänet kerrostuivat (v2.10)
- Syy: suuttuminen soitti kaksi lähdettä (`temperAI` `anger()` → `sfx('roar')` JA `creTick` → tiedostoääni `aggro`), ja saman lajin
  suuttuvat (lauma, useampi emakko) soittivat kukin omansa samaan aikaan.
- Korjaus: `creAngerOk(m)` (audio.js) – olento 15 s, laji 6 s; `anger()` karjaisee vain jos `!creRes(m.type,'aggro')`. Uutta suuttumisen ääntä
  ei lisätä kahdesta paikasta: käytä aina `creAngerOk`-lupaa. Tarkistus: rivi "v2.10 emakon suuttuminen".

## 43. Kaukaa suuttunut eläin rauhoittui heti (v2.14)
- Syy: `temperAI`:n `anger()` asetti `angry` ja `chase`, mutta ei v2.08:n muistia (`seenT`). Samassa ruudussa jahdin lopetus
  (`m.state==='chase'&&!hurt&&…!mobKnows(m)`) palautti tilan `idle` ja nollasi `angry`. Esim. emakko ei suuttunut porsaan säikähdyksestä yli ~10 m:n päästä.
- Korjaus: `anger()` asettaa `m.seenT=playTime` ja viimeisen sijainnin (`lastPX/lastPZ`). Porsaan säikähdyksestä `lastHit=playTime-1` → jahti ~9 s.
  Kun lisäät uuden tavan suututtaa olento, aseta aina myös `seenT` (tai käytä `anger()`/`packAlert`).

## 44. Tikkaita pystyi kiipeämään seinän toiselta puolelta (v2.15)
- Syy: `ladderAt` (player.js) tarkisti vain etäisyyden tikkaiden paikallisissa koordinaateissa (|lz − zc| < 0,95 m), ei esteitä välissä.
- Korjaus: `ladderReach(p,pos,zc)` – pelaajan rinnalta (y + 1) tikkaiden keskilinjalle samalla korkeudella näytteet 6 cm välein, 0,18 m ennen
  tikkaita; jos väliin osuu vähintään 0,5 m korkea laatikko (seinä, ovi), ei kiivetä. Tikkaat itse (myös jatkoketju), lattiat ja `off`-törmäimet ohitetaan.
  Seinän sisälle (vanha sijoitus) asetettuihin tikkaisiin ylettyy edelleen molemmilta puolilta.

## 45. Tuli sytytti ja sammutti vuorotellen (palaa–sammuu–palaa), äänet ja efektit spämmäsivät (v2.17)
- Syy: nuotiolla seisova pelaaja syttyi heti, kun jäähy loppui, ja vedessä/sateessa sammui heti → syttymisääni ja höyrypöllähdys toistuivat.
  Palavalla pomolla soi kaksi kipuäänijonoa (`updateBurn` + `creTick`). Sade ei koskaan sammuttanut nuotiota (vain pelaajan).
- Korjaus: sama tuli sytyttää enintään 1 s välein (`p.igP`), ääni 2,5 s (`P.igSnd`), sammutusefekti 2,5 s (`P.exFx`/`m.exFx`), pomon ähkintä vain
  `creTick`:issä; nuotion tila `fireLit(p)` ja sateen sammutus `fireRainTick` (4 s, ilmoitus 20 s välein). Uudelleensytytys sateessa taivasalla estetty.
  Uusissa tulen lähteissä käytä `fireLit(p)`:tä, älä pelkkää `p.data.fuel > 0`:aa.

## 46. Pelaaja nyki uidessa pinnassa (v2.18)
- Syy: uintitila oli `P.pos.y < −1,3`, mutta kellunta veti pelaajan −1,25 m:iin → tila vaihtui joka ruutu (uinti ↔ painovoima) ja pelaaja nyki.
- Korjaus: uintitila pohjan syvyydestä (`groundAt` yli 1,5 m pinnan alla) hystereesillä (1,35 m / vartalo 0,6 m pinnan alla, kun jo uidaan);
  kellunta vain välilyönnillä, muuten hidas vajoaminen. Älä palauta uintitilaa pelkästään pelaajan korkeudesta.

## 47. Valikossa näkyi 3D-maailma kuvataustan sijaan ja valikko oli raskas (v2.18 → korjattu v2.19)
- Syy: `frame()`-silmukan (main.js) `if / else if` -ketjun keskelle lisättiin oma rivi `if(state==='menu')uwOverlayOff();`. Seuraava
  `else if(state==='menu'){… mbgFrame … skip3d=true}` liittyi siihen, eikä koskaan suoritunut → kuvatausta ei piirretty ja koko maailma
  (pilvet, vesi, maasto) renderöitiin valikossa joka ruutu.
- Korjaus: kutsu valikon haaran sisään (`else if(state==='menu'){uwOverlayOff(); …}`). **Älä lisää omia `if`-rivejä `frame()`:n ketjun
  keskelle** – lisää kutsu oikean haaran sisään. Tarkistusrivi v2.19 valvoo.

## 48. Tarkistustyökalu hyväksyi epäonnistuneet rivit (v2.23)
- Syy: `tools/tarkistus.mjs`:n `t()` tallensi tuloksen `!!f()`. Rivit palauttavat epäonnistuessaan tekstin (`return ok||'virhe …'`), ja
  `!!'virhe'` on tosi → 17 riviä oli epäonnistunut huomaamatta (osa jo v1.x:stä), KAIKKI OK oli harhaanjohtava.
- Korjaus: merkkijono = virhe (`typeof v==='string'?'VIRHE '+v:!!v`). Uutta riviä kirjoittaessa: palauta `true` tai virheteksti, ja testaa
  rivi rikkomalla ominaisuus tahallaan (rivin pitää näyttää XX). Älä jätä testin luomia olentoja toisen testin tielle.

## 49. Koodi `//`-kommentin perässä samalla rivillä ei suoritu (v2.23)
- Syy: muokkauksissa lisättiin `// vX: selitys` rivin keskelle, ja saman rivin loppuosa (koodi) muuttui kommentiksi. Löytyi 4 kohtaa: toimintojen
  askelääni (v2.23, ennen julkaisua), DEV "ei nälkää" (v2.09), jousella ammunnan jälkeen kääntyminen (v2.06), Kalmanpesän murskausefektit (v0.93).
- Korjaus: `/* */`-kommentit. **Rivin keskellä vain `/* */`, `//` vain rivin loppuun.** Tarkistusrivi v2.23 skannaa kaikki `__GJS`-tiedostot.
- v2.24 huomio: skanneri pitää kommentin tekstiä `; nimi = …` koodina (väärä hälytys). Kirjoita kommentteihin "–" tai "on" puolipisteen ja `=`:n sijaan.
- **v2.28 uusiutui:** puun tömähdyksen koukku lisättiin `// v2.28 …`-kommentilla rivin keskelle → perässä ollut `if(!P.inDun…)shake(…)` (maan tärähdys puun kaatuessa)
  muuttui kommentiksi. Skanneri ei huomannut, koska kommentin ja koodin välissä oli `)` eikä `;`. Korjattu `/* */`:ksi; skanneri tunnistaa nyt myös `)if(`, `)for(`, `)while(`, `)return(`.
  **Kun lisäät koodia olemassa olevan rivin keskelle, kirjoita kommentti AINA `/* */`.**

## 50. Aarnipuun läpi pääsi osittain (v2.25)
- Syy: törmäysympyrä `NODE.r × koko` (0,66) oli pienempi kuin näkyvä runko (1,3 m laatikko → kulmat 0,92) ja juuret (1,1). Pelaaja (säde 0,38)
  pysähtyi 1,09 m:iin keskeltä, mutta näkyi rungon sisällä.
- Korjaus: oma törmäyssäde `NODE.cr` (Aarnipuu 1,0), `addCircle(...(n.def.cr||n.def.r)*n.s...)` molemmissa kohdissa (resources.js). `r` jäi lyöntietäisyydelle.
  Uutta isoa mallia tehdessä: tarkista, että törmäys kattaa laatikon kulmat (puolikas × √2).

## 51. Äänityökalu kaatui uuteen ääneen ilman käsittelyprofiilia (v2.26)
- Syy: `t_prof` haki `T_PROF[ev.split('_')[0]]` suoraan → uusi äänen nimi (esim. `puska`, `kipu`) antoi KeyError ja koko ajo keskeytyi.
- Korjaus: `T_PROF.get(k, T_DEF)` + profiilit kaikille pelaajan osien äänille. Uutta ääntä lisätessä lisää sille profiili `T_PROF`:iin (muuten käytetään `T_DEF`).

## 52. Selaimen omat säätimet eivät toimi pelin osoittimella (v2.29, ennaltaehkäisy)
- Syy: hiiren lukituksen aikana pelin oma osoitin (`VC`, input.js) lähettää keinotekoisia hiiritapahtumia (`dispatchEvent`). Selain ei liikuta niillä
  `<input type="range">`-säädintä eikä valitse tekstiä tms. – vain omat JS-kuuntelijat reagoivat.
- Ratkaisu: tee säädin itse (rata + kahva, arvo `clientX`:stä, kuten `#splitDlg`/`splitAt`). Testaa keinotekoisilla `MouseEvent`-tapahtumilla.
  Kaappausvaiheen kuuntelijassa ohita `VC.on && e.isTrusted` (oikea tapahtuma pysäytetään ja korvataan keinotekoisella).
- Testiympäristössä latausnäyttö `#loadScr` ja valikkotausta `#menuBg` voivat peittää paneelin (`elementFromPoint`) – piilota ne testin ajaksi.
- **v2.30:** uusi kelluva ruutu (kuten `#splitDlg`) on lisättävä ikkunan "napsautus paneelin ohi → sulje / pudota" -poikkeuksiin (ui.js `t.closest(...)`),
  muuten sen napit sulkevat repun. Testaa painalluksella (mousedown + mouseup + click), ei pelkällä click-tapahtumalla.
- **v2.30:** näppäintaulukko `keys` voi jäädä "pohjaan" (Alt+Tab) – `blur`/`visibilitychange` nollaa sen. Hiiritapahtumien muokkausnäppäimet luetaan tapahtumasta.

## 53. Oikea klikkaus ei toiminut pelin osoittimella (v2.32)
- Oire: valinta + oikea klikkaus kohderuutuun ei puolittanut (eikä Shift avannut slideria); oikea raahaus toimi.
- Syy: hiiren ollessa lukittuna Chrome ei lähetä `contextmenu`-tapahtumaa. Headless-testissä `requestPointerLock` on korvattu, joten tapahtuma tuli ja testi meni läpi.
- Ratkaisu (input.js): VC:n `mouseup`-käsittelijä lähettää oikeasta vapautuksesta itse `contextmenu`:n (`if(e.button===2)vcFire('contextmenu',…)`),
  ja oikea `contextmenu` ohitetaan VC:n ollessa päällä. Älä nojaa lukituksen aikana selaimen omiin oikean napin tapahtumiin.
- **v2.33 jatko:** sama oire jäi, kun osoitin liikkui napsautuksen aikana yli 6 px: raahaus alkoi, pudotti omaan ruutuunsa ja tyhjensi valinnan.
  Ratkaisu: ui.js:n mouseup – pudotus omaan ruutuun palauttaa valinnan (`selectFor`). Testaa todellisella hiirellä/VC:llä niin, että painalluksen aikana liikutaan.
- Testaa estämällä oikea `contextmenu` (`addInitScript`: kaappaava kuuntelija `e.isTrusted → stopImmediatePropagation`).

## 54. Suorakulmio auringon ympärillä (v2.38)
- Oire: auringon ympärillä vaalea suorakulmio/neliö (näkyi myös ilman 3D-säteitä).
- Syy: taivaskupolin (`skyDome`, render.js) varjostin käytti verteksistä interpoloitua suuntaa `vD` sellaisenaan. Interpoloitu vektori on kolmion
  sisällä lyhyempi kuin 1, ja jyrkkä hehku `pow(dot(vD,sun),90)` korostaa eron → hehku seuraa kupolin nelikulmioita.
- Ratkaisu: normalisoi suunta pikselivarjostimessa (`vec3 d=normalize(vD)`). Sama sääntö kaikkiin suuntaa käyttäviin varjostimiin (taivas, vesi).

## 55. Varjopassin kerrokset ja varjoasetusten palautus (v2.41, ennaltaehkäisy)
- three r128 `WebGLShadowMap.renderObject` testaa `object.layers.test(camera.layers)` **pääkameraa** vasten, ei varjokameraa → kerroksilla ei voi tehdä
  "vain varjossa näkyvää" meshiä. Ratkaisu: mesh `visible=false` ja `renderer.shadowMap.render`-kääre näyttää sen vain varjopassin ajan (resources.js `SHP`).
- Kun optimoinnin kytkee pois, palauta **alkuperäinen** `castShadow` (`userData.cs0`) – kaikille `true` antoi varjon marjamättäille ja kasveille.
- Instanssimeshin varjohaun säde ei saa olla kiinteä: Ultran varjoalue on 440 m leveä (220 m), 260 m raja jätti kaukaisia kuusia pois.
- Testaa optimoinnit vertaamalla **samaa ruutua** ilman ja kanssa (ei kahta eri ajoa: huojunta ja pilvet liikkuvat ajan mukana).

## 56. Varjojen vaalennus latisti low poly -sävytyksen (v2.42)
- Syy: auringon valon siirtäminen tasaiseksi yleisvaloksi vähentää kolmioiden NdotL-eroja (tyylin tärkein osa).
- Ratkaisu: vaalenna itse varjoa (render.js `hmLift`, säde-koodaus `SUN_SH_BASE`), tasaista valoa korkeintaan pieni osa (`SH_FILL`).
  Jos three.js päivitetään, tarkista että ShaderChunk-korvaukset osuvat (`HM_OK` true).

## 57. Reppu vilkkui ja klikkaukset katosivat jaksollisen uudelleenpiirron takia (v2.46)
- Oire: hiiren alla oleva ruutu vilkkui sekunnin välein (soihtu kädessä), puolitus/valinta epäonnistui satunnaisesti.
- Syy: `invDirty=true` joka sekunti (soihdun palkki) → `renderInv` korvaa ruutuelementit; painallus ja vapautus eri elementeissä → click katoaa.
- Ratkaisu: jaksolliset muutokset (palkit) päivitetään paikallaan (`invBarDirty`/`invBarsTick`); täysi piirto ei taustalta painalluksen aikana (`uiBtnHeld`).
  **Älä merkitse `invDirty`:ä ajastetusti** – vain kun repun sisältö oikeasti muuttuu.
- Samassa erässä: kuoleman jälkeinen tieto (`P.deathCause`, `P.waterDeath`) nollautuu `playerDie`/`startPlayerDeath`:ssa → myöhemmin lukevat käyttävät `pDeath`-tilaa.

## 58. Hautakummun portti leijui ja aukosta näkyi läpi (v2.49)
- Oire: portti, portaat ja tulimaljat ilmassa (kartat 2 ja 5); mustan levyn yläpuolelta näkyi taivas; takaa näkyi musta levy.
- Syy: koko portti sijoitettiin yhteen korkeuteen `terrainH(ex,ez)`. Korkeusruudukko on 2 m (`GS`), ja kummun kärki nostaa portin kohdan
  kolmiota → portin edessä maa oli jopa 1 m alempana. Musta levy oli ohut ja matalampi kuin aukko.
- Ratkaisu: jokainen maahan kuuluva osa `stoneCol(w,top,d,x,z,…)` = yläpää paikallaan, pohja `gmin` (5 pisteen minimi) − 0,3 m. Kumpuun lovi
  portin taakse (`barrowMound`, bdx 6,4–8) → maa aukon kohdalla tasainen, kivimassa täyttää loven. Aukko on stencil-ikkuna (`barrowCave`).
  **Uudet kiinteät rakenteet rinteessä: käytä `stoneCol`:ia tai mittaa maa nurkista, älä yhdestä pisteestä.** Tarkistusrivi v2.49 mittaa nurkat.

## 59. Uusi ylimmän tason nimi törmäsi toisen tiedoston nimeen → koko tiedosto ei latautunut (v2.55)
- Oire: peli ei käynnisty, konsolissa `Identifier '_spGeo' has already been declared` ja myöhemmin `updateMobs is not defined` (ai.js jäi lataamatta).
- Syy: tiedostot jakavat yhden globaalin näkyvyysalueen; `node --check` ei huomaa törmäystä, koska se tarkistaa vain yhden tiedoston.
- Ratkaisu: kuvaava, tiedostokohtainen nimi (`VT_SPK_GEO`). **Ennen uutta ylimmän tason nimeä: `grep -n "\bnimi\b" js/*.js`.** Testaa aina
  sivun lataus selaimessa (tarkistus.mjs tai Playwright `pageerror`), ei pelkkä `node --check`.

## 60. Puolitus klikkaamalla ei toiminut luotettavasti (v2.56; aiemmin v2.32, v2.33, v2.46)
- Käyttäjän malli: **pino valittuna (vasen tai oikea) → OIKEA napsautus kohderuutuun = puolet siirtyy** (Shift + oikea = määrä sliderilla);
  vasen kohteeseen = koko pino. Ratkaiseva on oikea napsautus kohdetta valittaessa.
- Oireet ja syyt:
  1. Oikealla siirron jälkeen **valinta jäi päälle** (`oncontextmenu`/arkku: ei `selSlot=-1`/`chestSel=null`) → seuraava napsautus siirsi
     taas alkuperäisestä pinosta → näytti rikkinäiseltä.
  2. **Hiiren pieni liikahdus (> 6 px) kohderuudussa, jossa on esine** (pinoaminen), aloitti raahauksen KOHTEESTA ja vei valinnan
     siihen → siirtoa ei tullut.
  3. Puolitusääni soi oikean napin valinnassa eikä vasta siirrossa (hämäsi: kuulosti onnistuneelta).
- Ratkaisu: valinta pois siirron jälkeen (reppu ja arkku); `slotUX.onmousedown` ei aloita raahausta, jos JOKIN MUU ruutu on valittuna
  (ruutu on kohde); raahausraja `DRAG_PX` 10 px; ääni `invSnd`: valinta = siirto, puolitus vasta `moveCount(…,'puolitus')` onnistuessa
  (myös sliderin Siirrä-nappi).
- **Testaus (tärkeä, muuten testi näyttää väärin):** oikea hiiri Playwrightilla (`page.mouse` down/up `button:'right'`), peli käyntiin
  `newGame(); startPlay()` (pelkkä setState jättää `#menuBg`-kanvaksen ruutujen päälle → mikään klikkaus ei osu). VC-tila: `locked=true;
  state='ui'; vcSync()`, ja **liikuta oikeaa hiirtä ensin, aseta sitten `VC.x/VC.y`** (hiiren liike siirtää virtuaaliosoitinta).
  Kokeile: oikea+vasen, vasen+oikea, oikea+oikea, liikahdus 8–9 px pinoon, nopea toisto, arkku. Tarkistusrivi v2.56.
- **Äänisääntö (v2.57, käyttäjä):** `siirto` soi VAIN valmiissa tavallisessa siirrossa (`moveSlot`, arkun Shift-siirron onnistuessa) – ei
  valinnassa (vasen/oikea), raahauksen alussa eikä sliderin avauksessa; puolituksessa VAIN `puolitus` (`moveCount(…,'puolitus')`).

## 61. Repun/arkun ikkuna "venyi" ja ruudut siirtyivät valittaessa (v2.57)
- Oire: esineen valinta (repussa tai arkussa) sai ikkunan näyttämään kasvavan ja ruudut siirtyvän.
- Syyt: (1) valitun ruudun sykintä `selPulse` käytti `transform: translateY + scale(1,04–1,08)` → ruutu kasvoi ja nousi, ja reunalla
  ylivuoto saattoi tuoda vierityspalkin (koko ruudukko siirtyi); (2) arkun ohjerivi `#chestHint` piteni valittaessa ja rivittyi kapealla
  näytöllä kahdelle riville → ikkuna kasvoi.
- Ratkaisu: sykintä pelkällä `box-shadow`-hehkulla (inset-reuna + hehku, ei transformia); `#chestHint` kiinteä 2 rivin korkeus
  (`height:2.7em; overflow:hidden`). **Paneelien ruutujen tiloihin ei transformia, marginaalia tai reunan paksuuden muutosta.**
  Testi: mittaa kaikkien ruutujen `getBoundingClientRect` ennen/jälkeen valinnan (1280 × 800 ja 1000 × 620) – ei muutosta. Rivi v2.57.

## 62. `//`-kommentti nielaisi rivin loppukoodin – peli ei käynnistynyt (v2.63, kehityksen aikana; toistuva, ks. 49)
- Oire: peli ei käynnistynyt ollenkaan (`window.__game` puuttui); konsolissa `Unexpected end of input` ja sen seurauksena `updateLights is not defined`.
- Syy: muokkauksessa lisättiin `// v2.63 …` -selitys rivin KESKELLE (`moorDay()`, environment.js): kommentin perään jäi `return moorDayV;}` →
  funktio ja koko tiedosto jäivät kesken. Sama virhe kuin KORJAUKSET 49 – syntyy helposti, kun kommentti lisätään korvattavan pätkän perään
  automaattisella korvauksella eikä tarkisteta, mitä rivillä on korvatun kohdan jälkeen.
- Ratkaisu: kommentti rivin loppuun. **Ehkäisy (pakollinen jokaisen koodimuutoksen jälkeen):** aja kaikille tiedostoille
  `for f in js/*.js tools/tarkistus.mjs; do node --check $f >/dev/null 2>&1 || echo VIRHE $f; done` ennen testejä. Lisäämässä `//`-kommenttia
  korvauksen sisään: varmista, ettei korvattavan tekstin perässä ole samalla rivillä koodia – muuten käytä `/* … */`.

## 63. Ylimmän tason vakio käytettiin ennen määrittelyä – peli ei käynnistynyt (v2.63, kehityksen aikana)
- Oire: `newGame` kaatui `Cannot access 'logs' before initialization` (resources.js jäi kesken).
- Syy: uusi `const ROCK_GR` lisättiin tiedoston loppupuolelle, mutta funktio `rockTop`, joka käytti sitä, kutsuttiin jo kasvillisuuden sijoittelussa
  (ylimmän tason koodi ylempänä) → temporaalinen kuollut alue (TDZ) → tiedoston loput (myös `logs`) jäivät määrittelemättä.
- Ratkaisu: arvo funktion sisään. **Sääntö:** funktio, jota kutsutaan ylimmän tason koodista, saa käyttää vain YLEMPÄNÄ määriteltyjä vakioita
  (funktiot nousevat, `const`/`let` eivät). Testaa aina `newGame()` selaimessa muutoksen jälkeen.

## 64. Tarkempi maaston väritys (4×/8×) katosi biomien sekoitusta vaihdettaessa (v2.68)
- Oire: Extra › maaston väritys 8× päällä; kun biomien sekoitusta muutti, tarkka väritys ja 8×:n hieno vaihtelu hävisivät (pitkäksi aikaa).
- Syy: `blendApply` laski tarkan värityksen tekstuurin uudelleen (`terrFineBuild`), joka nollasi heti `uFine`:n ja hävitti vanhan tekstuurin.
  4×-tekstuuri (1401 × 1401) lasketaan taustalla 12 ms paloissa → väritys oli poissa koko laskennan ajan (hitaalla koneella kymmeniä sekunteja).
- Ratkaisu (render.js): kaksoispuskuri – `TFINE.re` = saman tason uudelleenlaskenta; vanha tekstuuri ja `uFine`/`uDet` pysyvät, kunnes uusi on valmis,
  ja vanha vapautetaan vasta vaihdossa. Tarkistusrivi v2.68 (8× säilyy). **Sääntö:** taustalla uudelleen laskettava näkyvä resurssi vaihdetaan
  vasta valmiina, ei nollata alussa.

## 65. Uuden elementin CSS-luokka törmäsi pelin yleiseen luokkaan (v2.71, kehityksen aikana)
- Oire: opastuksen kortti oli repun vaiheessa puoliksi ruudun ulkopuolella.
- Syy: `#tut` sai luokan `panel`, ja pelin yleinen `.panel`-tyyli (paneelien sijainti ja transform) koski sitä → `position:fixed`-kortin
  sijoittelu laskettiin `#tut`:n suhteen.
- Ratkaisu: omat etuliitteelliset luokat (`tPanel`, `tMove`). **Sääntö:** uuden käyttöliittymäosan luokille oma etuliite; tarkista
  `grep -n "^\.<luokka>\|[ ,]\.<luokka>[{ ,:]" css/style.css` ennen yleisen nimen (panel, on, open, hidden, active…) käyttöä.

## 66. Äänityökalu: lyhyet äänet hylättiin tai katkesivat (kestomittaus), ja jokaisen äänen alussa oli 20 ms tyhjää (v2.72)
- Oire: nopeat äänet (isku, askel, klikkaus) alkoivat pelissä ~20 ms myöhässä; kun alku tiukennettiin, hover hylättiin ("käytännössä hiljaa") ja
  ilmoitus/puolitus lyhenivät puoleen.
- Syy: `silenceremove … start_silence=0.02` jätti 20 ms hiljaisuutta; `duration()` luki kestoa ffmpeg:n `time=`-rivistä, joka antaa hyvin lyhyelle
  WAV:lle 0 tai pyöristää (20 ms hiljaisuus oli peittänyt virheen).
- Ratkaisu (tools/process_sounds.py): kertaäänille `start_silence=0.003` ja alun pehmennys 3 ms; `duration()` lukee WAV:n `wave`-moduulilla.
  **Sääntö:** kun muutat trimmausta, vertaa vanha ja uusi tiedosto (alku, sisällön pituus, äänekkyys) kaikille muuttuneille – mittaa selaimella
  (decodeAudioData), ei pelkästään ffmpeg:llä. Ääntelyihin (PV) ei kosketa ilman kuuntelua.

## 67. Hengästyssilmukka alkoi alusta ja oli lyhennetty (v2.76)
- Oire: juoksu pohjassa hengästys alkoi koko ajan alusta; valmis silmukka oli 2,29 s, vaikka käyttäjän saumaton tiedosto on 2,68 s.
- Syy: (1) `plBody` pysäytti silmukan heti kestävyyden noustessa yli 30 % ja aloitti uuden 0 %:ssa; (2) `process_sounds.py` käsitteli silmukan
  'act'-tilassa: hiljaisuus leikattiin päistä (−48 dB) ja sauma ristihäivytettiin (0,25 s pois).
- Ratkaisu: yksi jatkuva silmukka, jonka voimakkuus seuraa kestävyyttä; pysähtyy vasta 4 s yli 30 % (+ häivytys 2,5 s ja 1 s tauko).
  Työkalussa `WHOLE_LOOP` (ei leikkausta eikä ristihäivytystä), pelissä `PL_WHOLE` (ei `tgLoopPts`-rajausta).
  **Sääntö:** käyttäjän valmiiksi saumattomaksi tekemä silmukka → lisää `WHOLE_LOOP`- ja `PL_WHOLE`-joukkoon; tarkista selaimella, että purettu pituus = raaka.

## 68. Kuoleman verilammikko leijui rinteessä ilmassa (v2.78)
- Oire: mäen harjalla tai rinteessä kuollessa iso litteä punainen kiekko törrötti ilmassa maan yläpuolella (käyttäjän kuvakaappaus).
- Syy: lammikko oli yksi tasainen `splat`-kiekko (säde ~1,5 m), joka kallistettiin keskipisteen rinteen mukaan; kaareva tai taittuva maasto jäi alle.
- Ratkaisu: `bloodPool`/`poolShape` (effects.js) – säteittäinen verkko, jonka jokainen kärki asetetaan maahan `groundY`:llä; valuminen suunnittain.
  **Sääntö:** yli ~0,5 m maahan tuleva kuvio tehdään maastoa seuraavana verkkona, ei yhtenä tasona. Tarkistus v2.78 mittaa kärkien etäisyyden maasta.

## 69. Kodin lämpö "hiipui" sisällä ja katosi seinän vieressä (v2.83)
- Oire: Mukava lämpötila / Lämmin koti vaihtui tilaan "hiipuu", vaikka pelaaja oli suljetussa talossa; seinän vieressä (< 1 m) ja 1×1-mökissä ei toiminut.
- Syy: (1) `homeScan` tarkisti katon ±1 m pelaajasta → seinän vieressä piste oli talon ulkopuolella; (2) säde eteni 0,15 m askelin ja hyppäsi vinossa
  ohuen osan yli (ovilevy 0,12 m) → talo näytti avoimelta; (3) yksi epäonnistunut tarkistus riitti.
- Ratkaisu (environment.js): katto tarkistetaan vain talon sisältä (`homeEdge` − 0,35 m), `HOME_PAD` 0,08 m laajentaa laatikoita säteelle,
  hystereesi `H.miss` (2 tarkistusta), lämmönlähteen näköyhteys `homeLos`. **Testaa** oikealla talolla: lattia 0,25 m välein + pisteet ulkopuolella.
  Uusia ohuita osia lisättäessä (< 0,15 m) tarkista, ettei säde hyppää niiden yli.

## 70. Hyvin lyhyiden pätkien äänekkyys heitteli (v2.86, kehityksen aikana)
- Oire: heinäsirkan siritykset (~0,23 s) saivat vahvistuksen −15…+19 dB → osa kuului kovaa, osa ei lainkaan; lisäksi pätkän alun hiljaisuuden
  leikkaus (−38 dB) söi osan sirityksestä.
- Syy: LUFS-mittaus (`loudness`) vaatii yli 0,4 s ääntä; alku oli jo kohdistettu nousuun (`step_segments`), joten trimmaus oli turha.
- Ratkaisu: `PEAK_EV` (tasaus huipun mukaan) ja ilman alun leikkausta. **Sääntö:** alle 0,5 s:n pätkille huipputasaus, ei LUFS.

## Herkät kohdat (lue ennen muokkausta)

- **Rakennuskohdistus** (`building.js`): `SNAP_NAMES` (6 tilaa), `VNAMES` (H), `smartSnap`, `updateGrid`. Testit: `tools/tarkistus.mjs`
  ja kohdistusskenaariot (kehitysmuistio v0.65).
- **Varjot** (`ai.js` updateStations, `render.js` setQuality, `settings.js` applyGfx): autoUpdate=false-valot.
- **Latausjärjestys** (CLAUDE.md): ylimmän tason koodi vain aiemmin ladattuihin muuttujiin.
- **Repun/arkun siirrot** (`ui.js` `slotUX`, `oncontextmenu`, `moveHalf`/`moveCount`, `chestClick`): lue KORJAUKSET 60 ja aja sen testit.
- **Uudet olento- ja toimintoäänet** (audio.js): kulje `creSpaceOk(m)`-suodattimen kautta ja käytä etäisyyksissä `SND_DIST_K`:ta (v2.58).
- **Osumaäänet** (`ai.js` `mobHurtP` → `tgHit(TG_HIT[tyyppi])`): uusi hyökkäys pelaajaan kulkekoon `mobHurtP`:n kautta, muuten osumaääntä
  ei tule (pomojen slam/nova kutsuvat `hurtPlayer`:ia suoraan). Uusi olento → lisää `TG_HIT`-kategoria ja tarkista, että kategorialla on ääni.
- **Maahan sijoittaminen** (`landmarks.js` `stoneCol`/`gmin`): mittaa maa nurkista, ei yhdestä pisteestä (KORJAUKSET 58).
- **Kommentit** (KORJAUKSET 49, 62): `//` vain rivin loppuun; jokaisen muutoksen jälkeen `node --check` kaikille js-tiedostoille.
- **Tallennus** (`save.js`): uudet liput `flags`-olioon (tallentuvat automaattisesti); muotomuutoksessa nosta `v`.

## 71. Muokatun maan ympärillä pisteviiva, kodin lämpö ei hiipunut seinän puuttuessa, kamera seinän sisällä (v2.88)
- **Pisteviiva:** maanmuokkauslaikkujen (`ftEnsure`) alueella karkea maasto `discard`ataan 8 m lohkoittain ja tarkka laikku piirretään tilalle. Kahden verkon yhteiseen
  reunaan jäi rasteroinnissa pikselin aukkoja → tausta näkyi pisteviivana (yöllä/hämärässä kellertävä). Korjaus: lohkon reunalla, jos naapurilohkossa EI ole laikkua,
  karkeaa maastoa ei poisteta `FT_SEAM` (0,04 m) kaistalta (päällekkäin samalla korkeudella) – `terrHook` render.js. Kahden laikun välissä poisto pysyy (muuten vanha pinta näkyisi kuopassa).
- **Kodin lämpö:** säteet hyväksyivät minkä tahansa rakennusosan 15 m:n sisällä (ja maaston 6 m) → puuttuvan seinän kohdalta säde osui naapurirakennukseen ja talo pysyi
  "suljettuna". Korjaus: säteen reitin on oltava katon alla seinään asti (`homeScan`, `HOME_ROOF_STEP`). Testi: talo + seinärivi 5 m päässä, poista yksi koko seinä → `HOME.inside` false.
- **Kamera seinässä:** olkasiirtymä (0,55 m sivulle) vei kohdepisteen seinän sisään, kun pelaaja seisoi kylki seinää vasten, ja vähimmäisetäisyys 0,6 m pakotti kameran seinään.
  Korjaus: siirtymä lyhenee (`camSO`), kameran ympäristö tarkistetaan (`CAM_R`) ja lähin etäisyys 0,1 m (`CAM_MIN`).
- **Tarkistusrivi, joka siirtää pelaajaa, palauttaa `P.pos`:n** – muuten seuraavat rivit (nuolet, jousen rata) ajetaan väärässä paikassa ja epäonnistuvat.

## 72. Sade tuli seinistä läpi, lumi satoi katon läpi (v2.90)
- Sadepisaran pysähtymiskorkeus laskettiin vain syntykohdasta, mutta tuuli siirtää pisaraa putoamisen aikana → pisara ajautui seinän läpi sisälle (pysähtyi vasta maahan).
  Lumi tarkisti vain maaston. Korjaus: suojakartta `COVER` (environment.js) ja tarkistus joka ruudulla pisaran nykyisestä paikasta (molemmat päät). Uusi sademainen
  efekti → käytä `coverH(x,z)`:ää, älä pelkkää syntykohdan korkeutta.


## 73. F-tarkastelu nyki varsinkin paluussa lepoon; settings.js tyhjeni skriptissä (v2.99)
- **Nykiminen:** `armIK` kirjoittaa käsivarren kvaternion, josta perusasennon `lerpAngle` (Euler-kulmat) jatkoi seuraavassa ruudussa → IK-tulos
  "jäi" perusasennoksi ja paluussa kulmat kiepahtivat. Korjaus: `inspectRestore()` (player.js, ennen käsivarren lerpiä) palauttaa ennen IK:ta
  tallennetun perusasennon (`INS.bq`, `INS.be`). Sekoitus aikapohjaiseksi (`INS.u` + smootherstep), F uudelleen = ristiinhäivytys (`INSP_XF`),
  pää omalla pehmennyksellä. Mittari: käden kiihtyvyys ruuduittain (paluu tasainen, F-uudelleen 0,171 → 0,04). **Sääntö:** kun IK ohittaa
  animoidun nivelen, tallenna ja palauta perusasento – älä anna IK:n tuloksen kulkeutua seuraavan ruudun lerpiin.
- **Tyhjä tiedosto:** Python-apuskriptissä `open(p,'w').write(open(p).read())` avaa tiedoston kirjoitettavaksi (tyhjentää) ennen lukemista → koko
  settings.js tyhjeni. Palautettiin gitistä ja muutokset tehtiin uudelleen. **Sääntö:** lue ensin muuttujaan, kirjoita sitten; tarkista `git diff --stat`.
- **Kommentti rivin keskellä (KORJAUKSET 49) toistui kahdesti:** `// …` lisättiin rivin keskelle (render.js peittoluku, inspect.js ote) → rivin loppu
  ei suorittunut. Tarkistus (`v2.23 ei koodia //-kommentin perässä`) huomasi ensimmäisen. Lisää välikommentit aina `/* */`-muodossa.

## 74. Leirin halkopino jäi rikottuna näkyviin haamuna (v3.00)
- Pino (ja kuivaustelineen taljat) oli `statics`-ryhmässä, jonka `mergeStatics` yhdistää yhdeksi malliksi. Rikottaessa törmäys poistui ja alkuperäiset tukit
  piilotettiin, mutta yhdistetty kopio jäi näkyviin → pinon läpi pystyi kävelemään. Korjaus: `userData.noMerge=1` (story.js, pino `wp` ja teline `rk`).
  **Sääntö:** jos staattista mallia piilotetaan tai muutetaan pelin aikana, merkitse se `noMerge` (tai lisää suoraan sceneen), muuten yhdistetty kopio jää.

## 75. Virhe "Failed to execute 'connect' on 'AudioNode'" ja kamera jäi paikoilleen (v3.02)
- v2.99 lisäsi pelaajan äänille kaiun paikan mukaan (`plRevAmt`: talossa, vuorella). Kaiku kytkeytyy jaettuun ConvolverNodeen, jonka ulostulo menee
  olentoäänten väylään `CRE.gain`. Väylä luotiin vasta ensimmäisessä olentoäänessä → jos pelaajan ääni kaikui ensin (askel kotona), `R.out.connect(undefined)`
  heitti, `frame()`-silmukan try/catch näytti virheruudun ja ruudun loppu (mm. kamera) jäi päivittämättä joka askeleella, kunnes jokin olento ääntelehti.
  Ei liittynyt vanhaan tallennukseen. Korjaus: `creRevOn` luo `CRE.gain`-väylän tarvittaessa. Vahvistus oikealla AudioContextilla (Playwright
  `--autoplay-policy=no-user-gesture-required`): v3.01 heittää, v3.02 ei.
- **Sääntö:** kun äänisolmu kytketään jaettuun väylään, varmista että väylä on olemassa (luo laiskasti samassa funktiossa) – älä oleta toisen järjestelmän luoneen sitä.

## 76. Asetussiirrot väärässä järjestyksessä (v2.99, korjattu v3.02)
- settings.js:n kertasiirrot (`SET._v`) ovat peräkkäisiä `if(!(SET._v>=N))`-lohkoja. v2.99 lisäsi v8-lohkon v7:n ELLEEN → vanhoilla asetuksilla v8 asetti
  `_v=8` ja v7-siirto (biomien sekoitus esiasetuksen mukaan) jäi tekemättä. Lisäksi esiasetuksen tunnistus vertasi myös myöhempien siirtojen avaimia
  (raysQ, flare, tallGrass), jolloin High+/Ultra ei tunnistunut. Korjaus: järjestys v7 → v8 → v9 ja jokainen siirto ohittaa myöhempien siirtojen avaimet.
- **Sääntö:** uusi siirtolohko aina viimeiseksi (suurin numero alimmaksi), ja lisää sen avain aiempien lohkojen ohituslistaan.

## 77. Uusi solmutyyppi siirsi vanhojen tallennusten solmu-id:t (v3.02, korjattu v3.03)
- Solmujen id on juokseva (`nodeIdN`, `initNode`) ja tallennus viittaa id:llä kaadettuihin, siirrettyihin ja (pelin aikana kasvaneiden) puiden tietoihin.
  Villikaura lisättiin `placeNodes`:n loppuun (perussolmujen id:t säilyivät), mutta pelin aikana kasvaneet puut (`plantTree`) saavat id:n perussolmujen
  JÄLKEEN → ne siirtyivät villikauran määrällä, ja vanhan tallennuksen viittaus osui villikauraan. Korjaus: uudet solmutyypit omalta id-alueeltaan
  (`NODE_ID_X` = 1 000 000 +, `NODE_ID_XT`), `unplantAll` laskee `nodeIdN`:n vain perussolmuista.
- **Sääntö:** uusi solmutyyppi → lisää se `NODE_ID_XT`:hen (ja oma satunnaislähde placeNodes:n loppuun), ettei mikään vanha id muutu.

## 78. Testirivi jätti paneelin auki ja kaatoi myöhempiä rivejä (v3.06)
- Sulatusuunin E avaa nyt valikon (`togglePanel` → `state='ui'`). Vanha v3.02-tarkistusrivi kutsui `interact()` sulatukselle eikä sulkenut paneelia → myöhemmät rivit
  (uinti, F-tarkastelun AFK, puukon vinkki) epäonnistuivat, koska ne vaativat `state==='play'`. Korjaus: rivi käyttää suoraan `smFuel`/`smAdd`.
- **Sääntö:** kun toiminto alkaa avata paneelin, tarkista tarkistusrivit, jotka kutsuvat sitä, ja palauta `state`/`closePanels()` finallyssa. Uusien rivien testikanta (reppu
  painaa) voi myös ylittää kantokyvyn (60) → aseta `MAXW` testin ajaksi.

## 79. Uusi esiasetusavain ja siirtojen ohituslistat (v3.06, KORJAUKSET 76:n jatko)
- `weeds` lisättiin kaikkiin `PRESETS`-riveihin ja siirtoon `_v` 10. Aiemmat siirrot (v7, v8, v9) vertaavat asetuksia esiasetuksiin – ilman ohitusta `weeds` olisi estänyt
  Ultra-käyttäjän tunnistuksen. Korjaus: `weeds` lisätty v7-, v8- ja v9-lohkojen ohitukseen.
- **Sääntö:** joka kerta kun esiasetuksiin tulee uusi avain, lisää se KAIKKIEN aiempien siirtojen ohituslistoihin.

## 80. Kommenttitarkistus: puolipiste + "v3.06 (" näyttää koodilta (v3.06)
- `// v3.02 villikaura; v3.06 (käyttäjä): …` laukaisi KORJAUKSET 49 -tarkistuksen (puolipiste + nimi + sulku). Korjaus: pilkku puolipisteen sijaan.
- **Sääntö:** `//`-kommentissa vältä `; sana (` -yhdistelmää.

## 81. //-kommentti lisättiin rivin keskelle korvauksessa (v3.07, KORJAUKSET 49 uudelleen)
- Python-korvauksessa lisätty `// selitys` päätyi rivin keskelle (savustimen malli: perässä `for`-silmukka ja `break;}` → syntaksivirhe; onkikoukku: fishTick:n loppurivi
  kommentoitui pois). `node --check` paljasti molemmat. **Sääntö:** kun lisäät koodia olemassa olevan rivin keskelle, käytä AINA `/* */`; `//` vain kun rivin loppu on varmasti tyhjä.

## 82. Lapio/kuokka kaadetun puun vieressä: "Cannot read properties of undefined (reading 'setMatrixAt')" (v3.07, korjattu v3.08)
- `terraTool` päivittää lähellä olevien solmujen korkeuden (`nodesNear` → `syncNodeY` → `setNodeMatrix`). `nodesNear` palauttaa myös kaadetun puun **tukit** (`isLog`, samassa
  NGRID-ruudukossa), joilla ei ole instanssimeshiä (`n.im`) → virhe joka ruutu pelisilmukassa. Korjaus: `syncNodeY` ohittaa tukit ja solmut ilman `im`:ää, `setNodeMatrix` vartioi `n.im`.
- **Sääntö:** `nodesNear`-tulos voi sisältää tukkeja – tarkista `n.isLog` ennen solmukohtaisia (instanssi-) operaatioita.

## 83. Kirveen hakkuuanimaatio nykii (v3.08, sama syy kuin F-tarkastelussa v2.99)
- `chopApply` kirjoitti oikean käden kvaternion ja kyynärpään suoraan asennon päälle, eikä seuraava kuva palauttanut perusasentoa ennen uutta laskua → käsi hyppäsi
  edellisen kuvan IK-asennosta. Korjaus: `chopApply` tallentaa `armR.quaternion`/`elbowR` (`CHR`) ja `chopRestore()` palauttaa ne joka kuvan alussa (`inspectRestore`:n jälkeen).
- **Sääntö:** jokainen asentoa suoraan kirjoittava IK/animaatio tallentaa ja palauttaa koskemansa luut (kuten `inspectRestore`, `chopRestore`).

## 84. Intron varjojen reunat välkkyvät alemmilla asetuksilla (v3.08)
- Auringon varjokamera seurasi pelaajaa liukuvasti (osa texeliä per kuva) ja aurinko liikkui hitaasti; varjokartta päivittyi vain joka n:s kuva (`shRate`/`shFar`). Korkealta
  katsottuna varjokartan reuna ja varjot hyppivät. Korjaus: `shadowSnap()` siirtää varjokameran (aurinko + kohde) kokonaisiin texeleihin aina, intron ajan auringon suunta
  lukitaan (`INTRO_SD`) ja kartta päivitetään joka kuva. **Sääntö:** varjokameran paikka pyöristetään aina texel-ruudukkoon (`sc.right-sc.left)/mapSize`).

## 85. Ylimmän tason nimi oli jo käytössä toisessa tiedostossa / ominaisuuden nimi oli jo varattu (v3.08)
- `const _shF` (environment.js, varjolukitus) oli jo resources.js:ssä → "Identifier '_shF' has already been declared", peli ei käynnistynyt (testissä `window.__game` ei
  koskaan valmistunut). Samoin kasvuvaiheen kerroin `n.gk` törmäsi NGRID-ruudukon avaimeen `n.gk` (taulukko) → `ngridRemove` kaatui ("is not iterable"). Korjaukset:
  `_ssR/_ssU/_ssF/_ssD`, `n.gsk`. **Sääntö:** ennen uutta ylimmän tason nimeä tai solmun kenttää aja `grep -n "\bnimi\b" js/*.js` – myös lyhyet `_xx`-apumuuttujat.

## 86. Testissä setTimeout-ruutu ilmestyy hitaasti (v3.08, ei pelivika)
- swiftshader-testissä pelisilmukka on hidas, joten `quitGame`:n 250 ms ajastin laukesi vasta usean sekunnin päästä → `#quitScr` puuttui 1,5 s odotuksen jälkeen.
  **Sääntö:** odota testissä `waitForFunction`-ehtoa (esim. elementin ilmestymistä), älä kiinteää aikaa.

## 87. Suolampia ei syntynyt koskaan – suokalat saavuttamattomia (v3.06–v3.12, korjattu v3.13)
- Vesien luokittelu (fish.js) kutsui `biomeAt(x,z,1)`. `biomeAt` palauttaa korkeudella < 1,1 aina `'beach'`, joten `'suo'`-ehto ei toteutunut koskaan → ei suolampia →
  ruutana, suonsilmä ja suutari eivät olleet saatavilla. Löytyi kalastussimulaatiosta (ei yhtään suolampea millään kartalla). Korjaus: `WB_BOG_H` 1,3 (rannan yläpuolella,
  aarnimetsän rajan alla); pienet soiset vedet (< `WB_BOG_MAX` 200 ruutua) suolammiksi, isot soiset järvet pysyvät järvinä (nimet ennallaan) mutta antavat myös suokaloja (`bogg`).
- **Sääntö:** kun funktio luokittelee korkeuden perusteella, testaa tulos koko kartalla (montako kutakin tyyppiä) – nolla tarkoittaa vikaa. Lisää simulaatio/tilasto uudelle järjestelmälle.

## 88. Toistuneet: //-kommentti keskellä riviä (KORJAUKSET 49/81) ja varattu nimi (KORJAUKSET 85) (v3.13)
- Korvauksessa `introCarpet(...);   // kommentti` päätyi rivin keskelle → rivin loppu (`return …;}`) kommentoitui pois → "Unexpected end of input". `node --check` paljasti.
- `const MIST` oli jo käytössä (luolaston usva) → peli ei käynnistynyt (testissä `window.__game` ei valmistunut). Nimetty `IMIST`.
- **Sääntö (kertaus):** korvaa aina vain kokonaisia rivejä tai käytä `/* */`; ennen uutta ylimmän tason nimeä `grep -n "\bNIMI\b" js/*.js`. Jos testi jää odottamaan `window.__game`:a, katso ensin pageerror.

## 89. Tarkistus: uusi malli tai resepti rikkoi vanhan tarkistusrivin (v3.14)
- `makeHeld('mato')` vaihtui yhteen putkimalliin → v3.08-rivi "siemenmallit" vaatii ≥ 3 meshiä → lisättiin toinen mato ja multamuruja (parempi ulkoasu).
- Harvinainen hiisikela (taso 9) rikkoi v2.70-säännön "tavalliset reseptit enintään taso 7": suodatin luki vain `rare`-kenttää, esineissä käytetään `rar:'rare'` → suodatin korjattu.
- Kommentti `(clitellum); burrow = …` tulkittiin koodiksi kommentin perässä (KORJAUKSET 49 -tarkistus) – kommentissa ei puolipistettä + sijoitusta.
- **Sääntö:** aja `tools/tarkistus.mjs` heti uuden mallin/reseptin jälkeen; vanhan rivin vaatimus on yleensä oikea – korjaa ensin oma muutos, vasta sitten testi.

## 90. Kaksi id-attribuuttia samassa elementissä → `$('#…')` palauttaa null (v3.16)
- `tglHTML('dv_x',on,'id="devFF"')` tuotti `<button id="dv_x" id="devFF">` – selain käyttää ensimmäistä id:tä, joten `$('#devFF').onclick` kaatoi koko DEV-valikon renderöinnin.
- **Sääntö:** `tglHTML`:n kolmas parametri on vain lisäattribuuteille (data-…); id annetaan aina ensimmäisenä parametrina. Testaa uusi paneeli avaamalla se testiskriptissä (virhe näkyy heti).

## 91. Valikon taustaääni ei kuulunut / alkoi myöhään (v3.17)
- Syyt: (1) taso 0,35 × taustaäänet jäi musiikin alle, (2) uudelleenyrityksen ajastin (`MBG.lrT` 2 s) ei nollautunut kuvan vaihtuessa, (3) kertaäänen ajastin nollattiin
  pitkäksi (5–14 s), vaikka ääntä ei vielä ollut ladattu → pitkä hiljaisuus, (4) uusi suoratoisto joka kerta.
- **Sääntö:** ajastettu ääni nollaa pitkän välin vain, jos ääni oikeasti soi (funktio palauttaa true), muuten lyhyt uusi yritys. Pitkät suoratoistot pidetään tallessa ja
  ladataan valmiiksi. Testaa toisto headless-selaimessa `--autoplay-policy=no-user-gesture-required` (gain-arvo, `el.paused`, `currentTime` etenee).

## 92. Aloita seikkailu ei tehnyt mitään + nimitörmäys tkTake (v3.20)
- Sankarinappi kutsui `$('#bNewWorld').click()`, mutta v3.13:sta Uusi maailma on pito-nappi (`holdBtn`, pointer-tapahtumat) – `.click()` ei käynnistä sitä. Korjaus:
  uuden maailman aloitus talletetaan `NEWW.go`:hon ja sankarinappi kutsuu sitä suoraan.
- Vinkkien apurille annettu nimi `tkTake` oli jo tackle.js:ssä (KORJAUKSET 85/88 toistui) → nimetty `tipTake`/`tipHas`/`tipEq`.
- **Sääntö:** kun nappi muutetaan pito-napiksi, etsi kaikki sen `.click()`-kutsut (`grep -n "IDNIMI').click\|IDNIMI\").click"`).

## 93. Animaatio riippui ruudunpäivityksestä – kirves pyörähti paluussa (v3.22)
- Pehmennys `lerp(a,b,Math.min(1,dt*k))` on eri nopeus eri FPS:llä (15 FPS:llä k·dt jopa 4× suurempi askel ja lattia 1 → hyppy). Lisäksi `frame()` rajasi dt:n 0,05 s:iin →
  alle 20 FPS:llä koko peliaika hidastui. Korjaus: `kExp(k,dt)` (core.js) ja osa-askeleet `worldStep`:ssa (`WSTEP_MAX` 0,1).
- Kirveen paluussa kaksi eri pehmennystä (IK-paino alas + Euler-asento lepoon 0,6 s) taistelivat → kierto hyppäsi. **Sääntö:** kun IK luovuttaa asennon takaisin, vie IK-kohde ja
  esineen kierto ensin perusasentoon (laske perusasento joka ruutu, aseta Euler suoraan tavoitteeseen IK:n alla) ja häivytä paino vasta, kun asennot ovat samat.
- **Sääntö:** uusi pehmennys aina `kExp(nopeus,dt)`, ei `Math.min(1,dt*nopeus)`. Testaa animaatio sekä `update(1/60)` että `update(1/15)` -silmukalla.

## 94. Kalakirja venähti sivua käännettäessä (v3.23)
- Kääntyvä lehti `.fbLeaf` oli `width:50%` + `padding` (content-box) → leveämpi kuin puoli kirjaa, ja 3D-kierto ulottui paneelin yli → `overflow:auto`-paneeliin ilmestyi
  hetkeksi vierityspalkki (ikkuna venyi ja tärähti). Lisäksi kirjan korkeus määräytyi sisällöstä (min-height) → eri sivuilla eri korkeus.
- Korjaus: kiinteä korkeus, `box-sizing:border-box` + `overflow:hidden` lehdelle ja sivuille, paneeli `overflow:hidden`.
- **Sääntö:** animoitu absoluuttinen elementti, jolla on `width:%` ja täyte → aina border-box; animoidun paneelin koko kiinteäksi. Testaa mittaamalla paneelin koko animaation aikana.

## 95. Leijuva tukki ja päällekkäiset esineet hylätyssä leirissä (v3.24)
- Leirin istuin oli rakennusosa `palkki` asetettuna `terrainH + .2` → tukki leijui. Säkki, ämpäri ja teline olivat kiinteissä maailman koordinaateissa (ei leirin suunnan mukaan)
  → osuivat teltan päälle joissain suunnissa.
- Korjaus: staattinen penkki jaloilla, kaikki paikat leirin omassa suunnassa ja vapaan paikan haku (`campFree`), korkeus = alin maastokohta jalanjäljen alla (`campGround`).
- **Sääntö:** koriste tai rakennelma maahan → korkeus jalanjäljen alimmasta kohdasta ja jalat/runko sinne asti; ei vakioita kuten `+.2`. Uusi esine leiriin → lisää `campFree`-tarkistus.

## 96. Syöte latauksen aikana kaatoi, ja ilmoitusanimaatiot toistuivat valikosta palatessa (v3.25)
- `ReferenceError: openPanel is not defined`: kuuntelija rekisteröidään tiedoston ladatessa (esim. fishbook.js, input.js), mutta se viittaa muuttujaan, joka määritellään vasta
  myöhemmin ladattavassa tiedostossa (ui.js, main.js). Näppäily skriptien latautuessa → virhe. Korjaus: `inReady()` / `typeof x==='undefined'`-vahti.
  **Sääntö:** ylimmän tason `addEventListener` saa viitata vain aiemmin ladattuihin muuttujiin tai sen on tarkistettava `inReady()`.
- CSS-animaatio (`forwards`) käynnistyy alusta, kun elementti tai sen vanhempi palaa `display:none`:sta näkyviin (HUD piilotetaan valikossa) → "Vesistö löydetty" ja pikapaikan nimi
  näkyivät uudelleen. Korjaus: `el.onanimationend=()=>el.classList.remove('on')`. **Sääntö:** kertaluonteinen animaatioluokka poistetaan animaation päätyttyä.

## 97. Valmistus ilman aineita – virtuaalinen osoitin klikkasi estettyä nappia (v3.27)
- v3.25:n virtuaalinen osoitin (`VC`, input.js) lähettää `MouseEvent('click')`-tapahtumat `dispatchEvent`:llä. **Selain ei suodata keinotekoisia tapahtumia estetyiltä
  (`disabled`) napeilta** → `onclick` laukesi ja "Valmista" toimi ilman aineita (ei DEV-tilassa). Korjaus: `vcFire` ohittaa click/dblclick/auxclick/mousedown, kun kohde tai sen
  vanhempi on estetty (`vcDis`), ja `craft` tarkistaa itse aineet (`hasReq`) ja aseman. **Sääntö:** toiminnon funktio tarkistaa aina ehtonsa itse – napin `disabled` on vain ulkoasu.
- Samassa erässä `//` rivin keskellä katkaisi taas koodin (fish.js, KORJAUKSET 49) – käytä `/* */`.

## 98. Eläimet nykivät vesirajassa (v3.27)
- `moveMob`: kun seuraava askel oli syvässä vedessä, kävelyvaiheessa (`shoreW`) suuntaa käännettiin 90° **joka ruudulla** → eläin pyöri paikallaan; jahdissa liike pysähtyi
  joka ruudulla. Korjaus: ensin liu'utaan rantaa pitkin (x tai z erikseen), vasta kun kumpikaan ei käy, valitaan suunta kuivalle maalle `shoreDir` (16 suuntaa) enintään 0,8 s välein.
  **Sääntö:** esteeseen törmäävä tekoäly ei saa vaihtaa suuntaa joka ruudulla – käytä liukumista ja aikaväliä.

## 99. Lisäkulma katosi animaatiossa ja testin vavan kärki oli väärässä paikassa (v3.27)
- Käsivarren lisäkulma (`fig.armR.rotation.x += a`) sekoittuu seuraavan ruudun pehmennykseen (`lerpAngle` nykyisestä kohti tavoitetta), jos sitä ei poisteta ensin → asento
  ei näy tai kertyy. Korjaus kuten E-käsiliikkeessä (`P._eOff`): tallenna lisäys (`P._cOff`) ja vähennä se ennen pehmennystä. Vavan suunta asetetaan maailmassa (kvaternio
  vanhemman käänteisellä), jolloin käden kierto ei käännä vapaa pystyyn.
- Testeissä pelaajan siirto `P.pos.set` ei siirrä mallia ennen `update()`-kutsua → `heldMesh`-kärki oli vanhassa paikassa (heitto 300 m). `fpTip` palauttaa varapaikan, jos kärki on
  yli 4 m pelaajasta. Yksilökalat (pinot) täyttävät repun testeissä nopeasti – tyhjennä reppu ennen testiä.


## 100. Selaimen zoom hidasti peliä, ja koko näytön vaihto sotki valikon taustan (v3.29)
- Piirtoresoluutio oli `min(devicePixelRatio, 1.5)`. Kun selaimen zoomia pienennetään, `devicePixelRatio` pienenee mutta `innerWidth` kasvaa. Rajauksen takia
  (esim. HiDPI-näyttö, dpr 2 → 1,5) piirrettävien pikselien määrä kasvoi → peli hidastui, ja HUD pieneni. Korjaus: zoomin pikanäppäimet estetään (input.js), ja jäljelle jäävä
  zoom kompensoidaan (`browserZoom()` = outerWidth / innerWidth pyöristettynä zoomitasoon): resoluutio lasketaan 100 %:n dpr:stä ja kerrotaan zoomilla, `--hudK` ja `--invK` jaetaan zoomilla.
- Koko näytön vaihto lähettää useita `resize`-tapahtumia kesken vaihdon → valikon tausta piirrettiin väärän kokoisena ja hiukkaset jäivät vanhoihin koordinaatteihin.
  Korjaus: `mbgResize` odottaa 150 ms, kunnes koko on asettunut (myös `fullscreenchange`), skaalaa hiukkaset ja nollaa kohtauksen tilan.
  **Sääntö:** koon muutokseen sidottu raskas uudelleenpiirto aina viiveellä (debounce), ja vanhat koordinaatit skaalataan.

## 101. Valikon sade ja lumi kulkivat koko näytössä säännöllisinä riveinä (v3.30)
- Taustakohtausten pisarat laskettiin hilasta `x=(i*97+t*v) % (W+100)`, `y=(i*61+t*v2) % (H+40)`. Pienellä ruudulla modulo pyörähtää usein ja kuvio näyttää satunnaiselta,
  mutta isolla ruudulla pisteet jäävät samoille vinoille suorille → peräkkäiset jonot. Lisäksi hiukkaskerros täytti puuttuvat 6/ruutu: ryppäät syntyivät yhtä aikaa ja kuolivat yhtä aikaa (aallot).
- Korjaus: oma satunnainen paikka ja nopeus per pisara (`mbgH(i,k)`, `mbgDrift`), tasainen syntytahti `want/mfxLife`, alkujoukko eri-ikäinen (`p.l0`), elinikä ruudun korkeuden mukaan.
  **Sääntö:** älä sijoita toistuvia hiukkasia `i*vakio % koko` -kaavalla – käytä tiivistettä (`mbgH`). Hiukkasten uusinta tasaisella tahdilla, ei täyttämällä vajetta kerralla.


## 102. Tarkistuksen kalastus- ja vesikulhotesti kaatuivat satunnaisesti (v3.31)
- v3.06-rivin onkitesti arpoo rantapaikan `Math.random`illa: osassa paikoista kala ei päädy maalle (syvä ranta, raahaus veteen) → satunnainen `onki … pull/retr`.
  Sama kaatui myös ilman muutoksia (1/5 ajoa). Seuraava v3.04-vesikulhotesti peri edellisen testin jättämän tilan (asento/kalastus) → kulho kaatui jo ennen tarkistusta.
- Korjaus: onkitesti yrittää enintään 3 eri paikassa (`fishReset` välissä); vesikulhotesti aloittaa puhtaasta tilasta (`fishReset`, `inspectStop`, ei uintia, 10 päivitystä).
  **Sääntö:** testi, joka arpoo paikan, yrittää useammin; testi ei saa nojata edellisen testin jättämään tilaan.

## 103. Hyppy ja lentoradat riippuivat ruudunpäivityksestä (v3.32)
- Puoli-implisiittinen Euler (`vy-=g·dt; y+=vy·dt`) jää jokaisella askeleella `½g·dt²` alle oikean paraabelin → isolla askeleella (matala FPS) hyppy jäi matalammaksi:
  20 FPS 1,00 m vs 144 FPS 1,15 m. Sama nuolissa, ja jousen tähtäysviiva laski aina 1/60 s askeleella → matalalla FPS:llä viiva ja oikea nuoli erosivat.
- Korjaus: pelaaja `P.pos.y+=P.vy*dt+gH` (`gH=½g·dt²`), nuolet ja tähtäysviiva: painovoima puoliksi ennen ja jälkeen siirron; ilmanvastuksellinen heitto pieninä välivaiheina.
  **Sääntö:** kaikki pelin kannalta merkitsevä liike tarkalla integroinnilla; testi `tarkistus.mjs` v3.32 (hypyn korkeus 20/30/60/144 FPS).

## 104. Koho jäi saaliin jälkeen maahan ja siima kelautui liikkuessa (v3.33)
- `fishMeshUpd` asetti joka ruutu `FS.bob.visible=!FS.fm`; nostossa (`fishLift`) kala siirtyy `FS.dg`:hen ja `FS.fm` nollataan → koho tuli näkyviin viimeiseen
  `FS.E`-paikkaan maahan ja "teleporttasi" vasta seuraavassa heitossa. Korjaus: hang/unhook-tiloissa koho sijoitetaan roikkuvan kalan siimaan (tai piiloon).
- Vapaa siima kelautui sisään etäisyydestä (`FISH_KEEP_R`) ja uidessa → nyt kiinteä siima `fpFreeTether`. **Sääntö:** näkyvyys, jonka useampi tila jakaa, asetetaan tilakohtaisesti.

## 105. M-kartan ulos zoomattu reunus keräsi tuuliviirujen jälkiä (v3.33)
- `drawBigMap` piirsi kartan pienempänä keskelle (`mapView`, `mapZ` < 1), mutta canvasia ei tyhjennetty → reunukseen jäivät edellisten ruutujen viirut ja pilvet.
  Korjaus: ulos zoomattuna koko canvas täytetään (`#12171c`), pilvet ja viirut rajataan kartan alueelle (`mapClip`), kehys. **Sääntö:** animoidun canvasin joka ruutu alkaa tyhjennyksellä,
  jos piirto ei peitä koko pintaa.

## 106. Vavan kärjen välimuisti antoi vanhan paikan siirron jälkeen (v3.34)
- `fpTip` välimuistitti kärjen `playTime`:n ja `heldMesh`:n perusteella. Jos pelaaja siirtyi samalla pelihetkellä (testi, teleportti), kärki oli satojen metrien päässä →
  kiinteän siiman kiinnitys (`fpFreeTether`) veti kohon maalle. Korjaus: avaimeen pelaajan x/z. **Sääntö:** välimuistin avaimeen kaikki, mistä tulos riippuu.

## 107. Kiinteä siima "kelautui" vähitellen sisään (v3.36)
- `fpFreeTether` rajoitti kohon etäisyyttä liikkuvasta pisteestä (vavan kärki). Aina kun kärki heilahti poispäin, koho vedettiin perään; kun kärki palasi, koho ei palannut → räikkä.
  Korjaus: mittaa vakaasta pisteestä (pelaajan vartalo) ja anna löysää (`FP_SLACK`). **Sääntö:** yksisuuntainen rajoite (vain vetää) liikkuvaan pisteeseen tarvitsee löysää tai vakaan ankkurin.

## 108. Hahmo katosi, kun kala kädessä painoi vasenta (v3.42)
- `onPrimary` → `startAttack()` kaikille esineille, joille ei ollut omaa haaraa. Kalalla (ja muilla ei-aseilla) ei ole `spd`/`st` → `dur=(undefined+.2)/PCOMBAT` = NaN,
  lyöntiasento NaN → koko pelaajan malli katosi (matriisit NaN) ja `P.stam-=NaN` rikkoi kestävyyden.
  Korjaus: `curWeapon` täydentää puuttuvat `dmg`/`range`/`st`/`spd` nyrkeistä (`FIST_W`); kala vasemmalla syödään; player.js pudottaa lyönnin, jonka `dur`/`hitAt` ei ole äärellinen, ja palauttaa NaN-kestävyyden.
  **Sääntö:** uusi esineluokka, jonka voi pitää kädessä → oma `onPrimary`-haara tai kelvolliset lyöntiarvot. Testi: `fig.g.traverse` → `matrixWorld` äärellinen.

## 109. Musiikki ei kuulunut testilinkissä, vaikka soi paikallisesti (v3.44)
- Musiikki soitetaan `<audio>` → `MediaElementSource` → `GainNode`. Ilman `crossOrigin`-attribuuttia selain mykistää elementin äänen (pelkkiä nollia, ei virhettä), jos
  palvelin ohjaa tiedoston toiseen osoitteeseen (raw.githack → GitHub/CDN). Muut äänet ladataan `fetch`illä (CORS sallittu), joten ne kuuluivat.
  Korjaus (boot.js `muStart`): `el.crossOrigin='anonymous'` aina; jos CORS-lataus epäonnistuu, sama kappale (`MU.force`) soitetaan tavallisena elementtinä (`MU.plain`, häivytys `el.volume`).
  **Sääntö:** Web Audioon kytketty media-elementti tarvitsee aina `crossOrigin`. Testaa ohjauksella toiseen porttiin (Playwright `route` → 302) ja mittaa taso AnalyserNodella;
  headless-testissä `navigator.webdriver` ohittaa äänilukon (boot.js `wd`), joten oikean selaimen testissä se piilotetaan.

## 110. Hautakummun suulla kuoppa, johon putosi (v3.47)
- Portaat nousevat luolan suuta kohti (ylin y + 0,95), mutta portaan ja suuaukon (stencil-luola, törmäysseinä `ex-.5…ex-.2`) väliin jäi 0,7 m maan tasolle.
  Korjaus: tasanne ylimmän portaan korkeudelle portaalta suulle asti. **Sääntö:** portaat, jotka nousevat aukolle, tarvitsevat tasanteen aukon reunaan asti;
  tarkista `groundAt`-ruudukolla (tarkistus v3.47).

## 111. Kosketus "jäi päälle", kun painettu elementti piirrettiin uudelleen (v3.49)
- Kosketuksen `touchmove`/`touchend` menevät aina elementille, josta kosketus alkoi. Jos se poistetaan DOMista kesken (pikapalkin uudelleenpiirto valinnan jälkeen), tapahtumat
  eivät enää kupli `document`iin → pitkän painalluksen ajastin laukesi (pudotus) tai napin tila jäi päälle.
  Korjaus (mobile.js): valinta vasta nostossa, kuuntelijat suoraan aloituselementtiin (`mobTgt`) + varakuuntelija `document`issa. **Sääntö:** kosketuksen aikana älä piirrä
  aloituselementtiä uudelleen, tai kuuntele aloituselementtiä suoraan.

## 112. CSS `zoom` siirsi absoluuttisesti sijoitetun elementin väärään paikkaan (v3.49)
- `zoom` skaalaa myös elementin omat `left`/`top`-arvot (joystick `#mobJoy` sijoitetaan sormen kohtaan pikseleinä) → nuppi ja ympyrä eri paikoissa kuin sormi.
  Korjaus: joystickiin ei zoomia; napit skaalataan säiliön (`#mobA`, `#mobTop`) zoomilla. **Sääntö:** pikseleinä sijoitettavaan elementtiin ei `zoom`ia; skaalaa säiliötä tai käytä `transform`ia.
  Samasta syystä zoomatun elementin (`#msgs`) paikka lasketaan sen omassa mittakaavassa (`mobMsgPos`: näytön px / (rect.width / offsetWidth)).

## 113. Rivin keskellä oleva `//`-kommentti söi koodin taas (v3.49)
- `mobBuild`: `… /* … */ MOB.ui=ui` kirjoitettiin ensin `// …`-kommentilla → `MOB.ui` jäi asettamatta ja koko mobiili-UI rakennettiin joka ruudussa uudelleen.
  Sama virhe kuin KORJAUKSET 49. **Sääntö pysyy:** rivin keskellä vain `/* */`.

## 114. Emojit näkyvät puhelimella värillisinä (v3.49)
- Napeissa oli emojeja (🎒, ✋, ⚔): puhelin piirtää ne aina omalla värifontillaan, CSS:n `color` ei vaikuta → napit eri tyylisiä ja värikkäitä.
  Korjaus: itse piirretyt SVG-viivasymbolit `MOB_ICO` (`stroke:currentColor`), näppäinopasteissa sama symboli tai napin nimi. **Sääntö:** käyttöliittymän symbolit SVG:nä, ei emojeina,
  kun värin pitää seurata teemaa.

## 115. iPhonella äänet eivät alkaneet ensimmäisestä napautuksesta (v3.50)
- AudioContext avattiin `touchstart`-tapahtumassa: iOS hyväksyy äänen avauksen vasta **sormen nostosta (`touchend`)**. Lisäksi äänettömällä kytkimellä WebAudio on mykkä.
  Korjaus (boot.js): puhelimella myös `touchend` avaa, saman eleen aikana hiljainen WebAudio-pätkä + `<audio>`-elementin soitto (0,1 s hiljaisuus – tyhjä tiedosto ei kelpaa), jota käytetään
  ensimmäiseen musiikkikappaleeseen (`MU.prime`); `navigator.audioSession.type='playback'`; puhelimelle aloitusnappi "Napauta pelataksesi" (`#mobGate`), joka antaa selvän eleen.
  **Sääntö:** iPhone-äänet avataan aina `touchend`/`click`-käsittelijässä, ja uusi `<audio>`-elementti soitetaan ensimmäisen kerran eleen sisällä.

## 116. Turva-alue (lovi) ja CSS `zoom` (v3.50)
- `env(safe-area-inset-*)` zoomatun elementin sisällä kerrottiin zoomilla → napit liian kauas tai loven alle. Korjaus: arvot muuttujiin `--sal`… ja zoomatussa elementissä `calc(var(--sal) / var(--hudK,1))`.
  Reppu meni loven ja Sulje/Pudota-nappien alle: `fitInv` mitoittaa puhelimella turva-alueen mukaan ja siirtää (`--invX`).

## 117. Rivin keskellä `//` jälleen (v3.50, ui.js `fitInv`)
- Mobiilihaara lisättiin rivin alkuun `//`-kommentilla → alkuperäinen jatko kommentoitui, SyntaxError. Korjaus `/* */` + rivinvaihto. Sama sääntö kuin 49 ja 113.

## 118. Minikartan napautus vaihtoi myös sen zoomin puhelimella (v3.51)
- `touchstart`-käsittelijän `preventDefault` ei estänyt iPhonella jälkikäteistä `click`-tapahtumaa → ui.js:n `#mini`-click (`cycleMiniZoom`) laukesi kartan avauksen lisäksi.
  Korjaus (mobile.js): `window`-sieppauskuuntelija pysäyttää `#mini`-clickin, kun `MOB.on`. **Sääntö:** kosketukselle oma toiminto → estä saman elementin hiiriklikkaus sieppausvaiheessa, älä luota pelkkään preventDefaultiin.

## 119. Napautus ei poiminut hitaalla puhelimella (v3.52)
- Napautuksen kesto laskettiin `performance.now()`-hetkistä käsittelyssä → hidas ruutu (0,5 s+) teki napautuksesta "pitkän" eikä mitään tapahtunut.
  Korjaus: `mobEvT(e)` = `e.timeStamp` (varmistettu järkeväksi), käytössä alussa ja lopussa. **Sääntö:** kosketuksen ajoitukset tapahtuman aikaleimasta.

## 120. Rakennustilan napautus poimi lähellä olevan esineen (v3.52)
- `mobTapAct` käytti `lookTarget`ia ennen rakentamista. Korjaus: `isBuilding()` → napautus = rakenna (onPrimary); jousella napautus ei tee mitään (veto = Lyö-nappi pohjassa).

## 121. Pomopalkki peitti yläreunan napit puhelimella (v3.52)
- `#bossbar` oli kiinteästi ylhäällä keskellä samassa kohdassa kuin `#mobTop`. Korjaus `mobMsgPos`: `top` = `#mobTop`in alareuna (jaettuna zoomilla), viestit palkin alle; `mobApply` nollaa pois kytkettäessä.

## 122. Nimi-ikkuna vaati fyysisen näppäimistön (v3.52)
- `anglerAsk` luki vain keydown-tapahtumia → puhelimella ei voinut kirjoittaa eikä hyväksyä. Korjaus fish.js `angMob`: `<input>` + Hyväksy/Peruuta; keydown ohittaa kentän merkit (`ANG.inp`).

## 123. Paneelit Sulje-sarakkeen alla (v3.52)
- Keskitetyt paneelit (arkku, uuni, pata, …) ulottuivat vasempaan reunaan, jossa `#mobClose`-napit ovat. Korjaus `mobPanelFit`: `translate` oikealle ja tarvittaessa `scale` (≥ 0,6, origo vasen);
  ei koske `#inv`iä (oma `fitInv`). Arvot nollataan, kun paneeli sulkeutuu tai mobiili sammuu.

## 124. Opasteisiin jäi näppäinnimiä puhelimella (v3.52)
- `MOB_TXT` ei tunnistanut muotoja "paina E", "vasen nostaa", "oikea syö", "välilyöntiä", "Tab-näppäimellä", "(Q / Shift+Q)", "E laittaa". Lisätty säännöt + `MOB_TXT_RX`.
  **Sääntö:** uusi ohjeteksti näppäimellä → tarkista mobiilimuunnos (tarkistusrivi v3.52); "vasen käsi" ei saa muuttua.

## 125. Alivalikot loven alla (v3.52)
- `#menu .mView` on `position:fixed` kiinteillä reunoilla, eikä `.screen`-padding vaikuta siihen. Korjaus: `html.mob #menu .mView` reunoihin `+ var(--sal) / var(--mobK,1)` jne. (kuten 116).

## 126. Kela + koho ei kelannut kalaa (v3.54)
- `fpPull` kelasi vain, kun `FS.spin` (viehe). Kelallinen vapa kohon ja madon kanssa jäi väsytyksessä ongen tapaan nostamaan – kela ei toiminut. Korjaus: väsytyksessä kelan tunnistus
  `RL = !!(FS.rod && FS.rod.reel)` (ei `FS.spin`). **Sääntö:** `FS.spin` = vieheen uitto, `FS.rod.reel` = kelan olemassaolo – älä sekoita.

## 127. Onkikala jäi rannalle siiman päähän (v3.54)
- Ongella (ei kelaa) rantaan raahattu kala nousi käteen vain alle 4 m päästä; pitkällä siimalla (15 m) kala jäi maahan kauas. Korjaus: maalla vasen vetää siimaa käsin (`FPX.HAND_V`).

## 128. Piilotetun tavoitteen ohje painolaatikon alla puhelimella (v3.57)
- Kun tavoite piilotetaan (Tehtävä-nappi), `#hudHint` näkyy tavoitteen paikalla, mutta `mobHudPos` siirsi painon ja tason ylös tavoitteen puuttuessa → päällekkäin.
  Korjaus: `mobHudPos` laskee alkukorkeuden myös `#hudHint`:n alareunasta (ei `.below`-tilassa).

## 129. Kierretty mobiilinäkymä 8 px sivussa (v3.60)
- Pystyasennon kierrossa (`html.rot body` kiinteä + `rotate`) kaikki oli (+8, −8) px väärässä paikassa: selaimen oletusmarginaali `body{margin:8px}` siirsi kierrettyä runkoa.
  Korjaus: `html.rot body{…margin:0…}`. **Sääntö:** kun elementti kierretään `transform`illa koko näytön kokoisena, nollaa marginaali ja aseta `transform-origin:0 0`.

## 130. Näkymäyksiköt ja kierto (v3.60)
- Kierretyssä tilassa selaimen `vw`/`vh` viittaavat todelliseen (pysty)näkymään, joten `50vw` olisi väärä. **Sääntö:** CSS:ssä ja inline-tyyleissä vain `calc(var(--vw,1vw)*N)` /
  `calc(var(--vh,1vh)*N)` (boot.js asettaa näennäiset arvot), mediakyselyt leveys/korkeus aina peilattuina (`:where(html:not(.rot))` + `:where(html.rot)` vaihdettuna), turva-alueet `var(--saX,env(…))`.
  Tarkistusrivi v3.60 huomaa raa'an yksikön. Tarkistuksen CSS-haut kirjoitetaan uudelle muodolle (computed `cssText` säilyttää var()-lausekkeen kirjoitusasun, välilyönnit voivat puuttua).

## 131. Funktio puuttui, kun aloitusjakso ohitettiin (v3.61)
- boot.js palaa varhain (`if(!needSplash&&!needPerf&&!needTitle){startGame();…return;}`), kun introa ei näytetä. Sen jälkeen määritelty `window.__logoSvg` olisi puuttunut
  lopputeksteistä juuri näillä pelaajilla. **Sääntö:** kaikkien käynnistyspolkujen tarvitsemat funktiot (`window.__*`) määritellään boot.js:ssä ENNEN varhaista paluuta;
  käyttäjä tarkistaa silti `typeof … === 'function'`. Tarkistusrivi v3.61 (lopputekstit) varmistaa järjestyksen.

## 132. Voittokappale ei soinut, kun Kalmanvartija kaatui nopeasti (v3.64)
- `musicCtx` (main.js) käynnistää voittokappaleen (`MUS_FB.vd`) vain, jos pomopalkki (`BB.m`) oli ehtinyt rekisteröidä Kalmanvartijan ennen kaatumista. Nopea kaato
  (esim. ennen palkin ilmestymistä) → kappale ei soinut, ja loppujakso odotti varakeston (12 s + kappaleen kesto) biomimusiikin soidessa. Havaittiin reaaliaikaisesta koko loppujakson testistä.
- **Korjaus:** `endBegin` (ending.js) asettaa `MUS_FB.vd`:n itse, jos se puuttuu. **Sääntö:** tapahtuman musiikki käynnistetään tapahtumasta itsestään, ei sivuvaikutuksena HUD-tilasta.
  Tarkistusrivi v3.64.

## 133. Vartijan sydän hukkui arkkuun loppujakson aikana (v3.64)
- Maassa oleva arvoesine siirtyy arkkuun, kun pelaaja on yli `VAL_FAR` (10 m) päässä `VAL_LOST` (60 s) ajan (`updateDrops`, state.js). Voittokappale kestää ~54 s ja pelaaja voi
  seistä kauempana → Vartijan sydän katosi satunnaiseen arkkuun juuri pelin lopussa, vaikka muistutus sanoo saaliiden olevan Kalmankehällä.
- **Korjaus:** pomon saaliin (`d.endL`) hukkalaskuri nollataan loppujakson (`END.ph`) ja muistutuksen (`END.post`) ajan; sen jälkeen tavallinen sääntö. Tarkistusrivi v3.64.
- Testivinkki: `spawnMob(tyyppi, x, z, asetukset)` – EI y-koordinaattia (väärä kutsu synnyttää olennon väärään paikkaan, ja se poistuu heti listalta).

## 134. iPhone: musiikki loppui pitkän intron latausnäytön jälkeen (v3.65)
- iPhone (WebKit) sallii `play()`:n vain soittimelle (HTMLAudioElement), joka on kerran käynnistetty kosketuksen aikana. Teema käytti ainoan kosketuksella avatun soittimen
  (`MU.prime`); latauksen lopussa päävalikon kappale yritti alkaa uudella `new Audio()`:lla → estetty → hiljaista (`MU.pend` odotti ikuisesti). Sama koski KAIKKIA myöhempiä
  kappaleenvaihtoja ilman kosketusta ja pitkiä suoratoistoääniä (`sndStream`, esim. valikon taustojen tunnelmaäänet).
- **Korjaus** (boot.js): avatut soittimet kierrätetään (`MU.pool`, `muRecycle` häivytyksen / lopun jälkeen), `MediaElementSource` luodaan kerran soitinta kohden (`el.__s`/`el.__g`),
  kosketuksessa avataan kaksi soitinta (`mobPrime`: prime + pool), estetty kappale alkaa seuraavasta kosketuksesta (`muRetry`); audio.js `sndStream` yrittää uudelleen seuraavasta
  eleestä (`SND_RT_EV`). Lisäksi pitkän intron teema jatkuu valikkoon (`muMenu`), päävalikon kappale sen jälkeen.
- **Testaus:** scratchpad `ios/ios.mjs` – iPhone 13 -emulaatio, `play()` estetty ilman kosketusta (myös `touchstart` kelpaa kuten WebKitissä), AudioContext lukossa kunnes napautus,
  `navigator.webdriver` piilotettu (muuten boot.js ohittaa äänten lukituksen: `wd`). Vanhalla koodilla paavalikko + maailman kappale estettiin, uudella soivat.

## 135. Riimusiirtymän ääni ei soinut (v3.61–v3.65)
- boot.js `next()`: v3.61:ssä spTitle-rivin perään lisätty `// …`-kommentti nieli samalla rivillä olleen `else if(n==='spTrans')window.__bootSnd('aloitus','riimusiirtyma')`.
  Ei virhettä konsolissa – ääni vain puuttui pitkän intron riimusiirtymästä.
- **Korjaus:** kommentti `/* */`-muotoon ja spTrans omalle rivilleen. Sääntö (49): rivin keskellä vain `/* */`; kun lisäät `//`-kommentin, tarkista ettei sen perässä ole koodia.
- Tarkistusrivi v3.66 lukee boot.js:n ja varmistaa, että `riimusiirtyma`-rivi ei ole kommentin sisällä.

## 136. Mykistys ei hiljentänyt jo soivia taustaääniä (v3.60–v3.65)
- Mykistysnappi asettaa `SET.volMaster` 0, mutta äänen taso (`volK`) laskettiin vain soiton alussa → jo soivat silmukat (2D-valikkotaustojen äänet `mbgLong`, suoratoistot)
  jäivät soimaan; vain musiikki (`__mus.apply`) ja uudet äänet hiljenivät.
- **Korjaus:** yksi pääsolmu kaikille Web Audio -äänille: boot.js `window.__acOut(ac)` (GainNode → `ac.destination`), `__acMaster()` asettaa sen 0/1 (`volMaster` 0 tai `SET.sound` pois → 0).
  **Uusi ääni liitetään aina `__acOut(a)`:han, ei `a.destination`:iin.** Tarkistusrivi v3.66 varmistaa, ettei `.destination`-liitoksia ole muualla (paitsi mobPrime-hiljaisuus).

## 137. Puhelin: HUD tuplaantui pystyssä, olentojen palkit loven verran sivussa (v3.66)
- **HUD:** `browserZoom()` (settings.js) arvioi selaimen zoomin `outerWidth / innerWidth`. Pystyasennossa peli kierretään vaakaan (`ROT`, innerWidth/innerHeight korvattu
  näennäisillä), mutta `outerWidth` jää kiertämättömäksi → esim. 393 / 760 = 0,517 ≈ zoom 50 % → `hudK` jaettiin 0,5:llä → HUD kaksinkertainen.
  **Korjaus:** `browserZoom` palauttaa 1, kun `MOB.on` tai `__rot.a` (puhelimessa ei Ctrl-zoomia). Muistisääntö: kun luet ikkunan mittoja kierrossa, käytä vain korvattuja
  (`innerWidth`/`innerHeight`) – `outerWidth`, `screen.*` ja `visualViewport` ovat kiertämättömiä.
- **Palkit:** `#floaters` (olentojen palkit, lentävät tekstit; koordinaatit koko näytön pikseleinä) on `#hud`in sisällä; mobiilissa `#hud` on turva-alueen verran sisennetty →
  kaikki maailmaan sidottu siirtyi loven leveyden (iPhone ~59 px) oikealle. **Korjaus:** `html.mob #floaters{left:calc(-1 * var(--sal));right:calc(-1 * var(--sar))}`.
- Tarkistusrivi v3.66 (puhelin) – testi scratchpad `rot/hk4.mjs` (iPhone-emulaatio, --sal 59 px, vaaka + pysty).

## 138. Näytöntallennuksella nauhoitetun kappaleen pätkiminen (paavalikko v3.67; vartijan_legenda, vartijan_voitto, lopputekstit v3.68)
- **Oire:** kappaleessa lyhyitä katkoja/naksahduksia ("pätkii, lagaa"). **Syy:** kappale nauhoitettu näytöntallennuksella (raw-metatiedot: "Create | Suno - Google Chrome",
  "Microsoft Game DVR") kuormittuneella koneella → selaimen äänipuskuri jäi välillä toimittamatta: tasan 10 ms (441 näytettä) tai 20 ms hiljaisuutta, reunoilla naksahdus.
  Ääni on kadonnut (vaihe jatkuu), ei viivästynyt.
- **Tunnistus ja korjaus:** `python3 tools/korjaa_katkot.py music/raw/<ryhmä>/<nimi>.mp3` (raportti) ja `… SYÖTE TULOS.mp3` (korjaus). Työkalu etsii puskuriruudukon vaiheen
  itse, löytää hiljaiset puskurit, jatkaa korjausalueen aukon jälkeisen vääristymän yli, yhdistää alle 40 ms:n välein olevat ja täyttää kunkin kappaleen omalla, ympäristöltään
  parhaiten sopivalla kohdalla (±6 s, 2 ms:n häivytys). **Älä leikkaa aukkoja pois** (ääni on kadonnut → rytmi nykäisisi) **äläkä käytä AR-interpolointia** (tylsentää).
- **Työnkulku:** alkuperäinen raw talteen `music/odottaa/<nimi>_alkuperainen.mp3` (ei raw-kansioon – työkalu ottaa kaikki raw-tiedostot), korjattu samalla nimellä raw-kansioon,
  `python3 tools/process_sounds.py`. Tulos on MP3 VBR ~245 kb/s, jottei jatkokäsittely heikennä laatua.
- **Mitkä kappaleet:** Game DVR -tallenteet tunnistaa metatiedosta: `ffprobe -show_entries format_tags=artist` → `Microsoft Game DVR`. v3.68: paavalikko, pomot/vartijan_legenda
  (48 kHz), pomot/vartijan_voitto, tapahtumat/lopputekstit – kaikissa katkoja, kaikki korjattu; alkuperäiset `music/odottaa/*_alkuperainen.mp3`. Sunon lataukset (`comment=made with suno`)
  ovat ehjiä – ei kosketa. Käyttäjä hyväksyi menetelmän paavalikon perusteella ("aika hyvä").
- **v3.68 työkalun opit:** a) näytetaajuus tiedostosta (48 kHz:n puskuri 480 näytettä) – älä pakota 44,1 kHz:iin; b) taso **energian** mukaan, ei pienimmän neliösumman
  kertoimella (se kertoo myös korrelaation → tiheässä/kohinamaisessa äänessä r 0,4–0,7 → korjaus 2–3 dB liian hiljainen, kerroin jäi alarajaan 0,70); c) aukon jälkeen
  MP3-pakkaus jättää 3–10 ms:n diskanttisärinän, jota toisen derivaatan raja ei huomaa → `burst_end` (≥ 4/8/12 kHz yli 4 × ympäristön). Tarkistus: korjausalueen reunojen
  kaistaenergia (2,5 ms:n ikkuna) ympäristöön verrattuna – ei piikkejä; jäljelle jäävät alle 3 ms:n kuopat ~60 dB pääsisällön alla eivät kuulu.
- Tarkistusrivi v3.67: manifestin neljä kappaletta eivät saa olla vanhoja viallisia raakoja (src paavalikko `d5941114d8d8`, vartijan_legenda `6270091037ab`,
  vartijan_voitto `82d5de81bfb2`, lopputekstit `780c4f6b331e`).

## 139. Hidas lataus näytti punaisen virheruudun, joka jäi peittämään peliä (v3.78)
- **Oire:** hitaalla yhteydellä/puhelimella latausruutu kesti pitkään ja tuli punainen ruutu "Peli ei käynnistynyt". Ruutu jäi näkyviin, vaikka peli lopulta käynnistyi, eikä sitä saanut pois.
- **Syy:** käynnistysvahti (index.html) näytti ilmoituksen kiinteästi 20 s:n kohdalla, vaikka lataus vielä eteni; `#bootErr`:llä ei ollut sulkutapaa.
- **Korjaus:** `__ldSet` kirjaa `window.__ldLast`; vahti ilmoittaa vasta, kun palkki ei ole edennyt 25 s:iin (tai 3 min kokonaan), kerran (`w.shown`), ja poistaa oman ilmoituksensa, kun `window.__game` ilmestyy. Ruutu piiloon 4 napautuksella/klikkauksella 2 s:n sisällä (`pointerdown`, toimii kosketuksella); uusi eri virhe tuo sen takaisin, sama virhe ei monistu.
```js
if(now-t0>=20000&&(now-window.__ldLast>=25000||now-t0>=180000)){if(!w.shown){w.shown=1;box(MSG);}}
```

## 140. ?dev=1 avasi kehittäjätilan julkaistussa pelissä ilman salasanaa (v3.79)
- **Oire:** kuka tahansa sai huijaukset (jumalvoimat, ilmaiset materiaalit, esinevalikko) lisäämällä osoitteeseen `?dev=1`; asetusten kytkimessä on salasana `DEV_PW`.
- **Korjaus:** core.js `DEV`: `?dev=1` toimii vain, kun `location.hostname` on localhost/127.0.0.1/::1 tai tiedosto (tyhjä). Testityökalut (localhost:8977) toimivat ennallaan.
- **Tarkistettu:** DEV pois → kaikki `devOn` epätosi, `godOn` epätosi, nopeudet 1, ei lentoa, ei banneria, Ä/Ö/Å/U eivät avaa mitään, kestävyys kuluu, vahinko tulee, ei ilmaisia materiaaleja – myös DEV-tilassa tallennetusta pelistä jatkettaessa.


## 141. Kalmansaarilla vain 6/18 kalalajia; uusiutuminen saattoi osua pelaajan jälkien päälle (v3.80)
- **Oire 1:** kartalla 1 (saaristo, `lakes:[]`) ei syntynyt yhtään sisävettä (kaikki vesi koskee kartan reunaa = meri) → järvi- ja suolajit, kalastustavoitteet ja "Kirja täynnä" mahdottomia.
- **Korjaus 1:** `MAPS[1].lakes` kolme painannetta saarten sisäosissa. Sääntöjä: järven pitää olla saaren `land=1`-alueella (keskipisteestä + kohina 14 < `ir−28`), yli 9 yksikköä särkkien (`bars`) janoista (särkkä nostaa pohjan 0,8:aan), kaukana kiinteistä paikoista; vuorilampi ei toimi (vesi on aina korkeudella 0). Suolampi vaatii `biomeAt(x,z,1.3)==='suo'` ≥ 40 % ruuduista: Kalmanummi (`moor`) ja aloitusniitty peittävät suon, aarnimetsä ei (vaatii h > 1,6). Alle ~25 ruudun lampeen heitto lentää helposti yli.
- **Oire 2:** puu/poimittava saattoi uusiutua maassa olevien esineiden, haudan, polun tai kaivetun maan päälle (vain rakennukset ja löytöpaikat estettiin).
- **Korjaus 2:** `traceNear` (resources.js) `respawnNode`:ssa. **Varo:** kivelle EI saa laskea luonnollisia naapureita (puut, poimittavat) – ensimmäinen versio jätti 16 % kivistä pysyvästi uusiutumatta; vain `planted`/`isLog`.
- **Testi:** tarkistusrivi v3.80; uusiutumistesti kaikilla kartoilla (kuolleena jäävät kivet ~0–1 %).

## 142. Kelallinen vapa vaati kävelyä taaksepäin; raskas kala jäi siiman päähän; vieheet jättimäisiä ja pystyssä (v3.81)
- **Oire 1:** v3.58–v3.59 "kävele taaksepäin ja odota" -väsytys koski myös kelallista vapaa (virveli) – kela ei tuonut kalaa (`FPX.BTN` 0 esti napin kaikilta vavoilta).
- **Korjaus 1:** `fpPull`: `hold=(RL||!!FPX.BTN)&&…`, `fpFxStep` saa `reel`/`reelV` vain kelalla (`I.virv&&I.reel`). Onki (`virv` false) kulkee täsmälleen vanhaa polkua: tarkista aina `docs/testit/vasytys_sim.mjs` ilman kelarivejä vanhaa vastaan (satunnaisjono!).
- **Oire 2:** kelalla painava kala (yli `fpLiftKg`) jäi ikuisesti koukkuun: se kelautui vavan kärjen alle, joka jyrkällä rannalla on veden yllä; raskasta kalaa ei nosteta vedestä, eikä kelalla kävellä rantaan.
- **Korjaus 2:** `beach` (`fpPull`): siima lyhimmillään (`FS.L ≤ max(FP_TETHER_MIN, dy0+0,45)+0,3`) eikä syöksy/varoitus → kalaa siirretään **pelaajaa kohti** (ei kärkeä!) `BEACH_K` × kelan nopeus, ja `fpFxStep`ille ei anneta kelausta sen ajan (muuten kelan veto kärkeä kohti kumoaa raahauksen). Maalla `!wet` → `fishLift`.
- **v3.82 lisäkorjaus:** harvoin (~1/60) väsynyt kala jäi veden rajaan, koska `fpFxStep`in oma liike kohti kärkeä kumosi raahauksen. Nyt raahauksen ajan kala pidetään paikallaan ennen siirtoa (`E.x=F.x=bx0`), ja varmistus `BEACH_MAX` 6 s → `fishLift` (ajastin `FS.bchT`, nollaus `fpPullStart`).
- **Oire 3:** roska (saapas tms.) maalle vedettynä ongella jäi siiman mitan päähän eikä tullut koskaan (vain kala vedettiin käsin).
- **Korjaus 3:** maalla käsinveto `!wet0&&FS.pt>.6` ilman `fish`-ehtoa.
- **Oire 4:** heitetty viehe oli `tkLureMesh(…,3.2)` (kädessä 0,7) ja aina pystyssä.
- **Korjaus 4:** skaala 0,7, `tkLureOrient` (nopeudesta kanta, rulla lajin mukaan, koukun heiluri `hp`), `tkTrebleMesh`.
- **Testi:** tarkistusrivi v3.81; selaintesti 16 varusteyhdistelmää × 5 kartta/ranta (heitto → tärppi → väsytys → saalis, ei jumeja). **Testivinkki:** testipaikan lähellä oleva vihollinen voi tappaa hahmon → `pDeath` jää ja kuolinkamera kääntää heiton maahan; käytä `DEVF.god`.

## 143. Hiidenkarhu jäi loikka-asentoon ilmaan; olennot leijuivat alamäessä (v3.84)
- **Oire 1:** karhun loikan asento (`bearLungePose`, animMob) piirrettiin aina, kun `m.lunge` oli olemassa ja tila `chase`. Jos jokin muu haara ohitti `bearLunge`n (tönäisy `m.vel` > 0,5, auringossa syttyminen `sunBurnAI`, kuolema), loikan aika jäätyi kaaren keskelle → olento leijui loikka-asennossa (kuollessa ruumis 7,6 s ilmassa, auringossa koko palamisen ajan).
- **Korjaus 1:** `bearLunge` leimaa `L.at=playTime`; asento vain `lungeLive(m)` (päivitetty alle `LUNGE_LIVE` 0,15 s sitten), muuten `m.lunge=null` ja `lgPose`/`rotation.x` nollaan. `mobDeathAnim` nollaa loikan ja laskee ruumiin maahan (`y0 = min(m.pos.y, groundAt)`).
- **Oire 2:** olennon korkeus seurasi maata pehmeästi `kExp(10)` → nopea olento (loikka 22 m/s, juoksu 7,5 m/s) jäi alamäessä jopa 0,76 m ilmaan ja ylämäessä painui maan sisään.
- **Korjaus 2:** `moveMob`: alas `MOB_DOWN_K` 25 ja enintään `MOB_LAG_MAX` 0,25 m maan yläpuolelle; ylös pehmeästi kuten ennen (kivet, askelmat), mutta ei maaston sisään yli `MOB_SINK_MAX` 0,12 m (ei luolastossa).
- **Huom:** rivin keskelle lisätty `//`-kommentti katkaisi `bearLunge`n (`t is not defined`) – KORJAUKSET 49, käytä `/* */`.
- **Testi:** tarkistusrivi v3.84; selaintesti 4 rinnettä (3,7–5,5 m / 8 m) + tönäisy, kuolema ja aurinko kesken loikan.

## 144. Kattoon tai seinään tähdätessä uusi osa väärään kohtaan; kattojen reunat eivät liittyneet (v3.85)
- **Oire 1:** kattoon tähdätessä uusi katto sai korkeudeksi osumakohdan (lappeen keskeltä) – katot eivät jatkuneet siististi. `smartSnap` ohittaa katot (`TD.roof` → null), ja varapolku käytti `baseY = hit.pt.y`, koska lappeen normaali `n.y` > 0,6.
- **Korjaus 1:** `roofJatko` (building.js) ennen `smartSnap`ia: viereinen ruutu katsotulta sivulta, korkeus ja kierto lasketaan niin, että yhteinen reuna on samalla korkeudella kolmessa pisteessä (`roofSurf`/`roofHW`). Uusi kattotyyppi → lisää sen pinnan korkeus `roofSurf`iin.
- **Oire 2:** seinään tai kalusteeseen tähdätessä ruudukon origo oli maailman (0,0), ei talon lattian → huonekalu ruutujen väliin, jos talo ei ole maailman ruudukossa.
- **Korjaus 2:** `else{[ox,oz]=gridOrigin(hx,hz);}` (lattiaa lähinnä), seinäpinnan osumapiste siirretään 0,3 m normaalin suuntaan, ettei ruutu vaihdu seinän taakse.
- **Oire 3:** jatkuvan lappeen keskellä räystäshapsut, harjalla rako ja räystäät, kulmissa ei sopivaa palaa.
- **Korjaus 3:** `roofJoin`/`roofJoinNear` (pieces.js; aina `addPiece`/`removePiece`ssa, myös latauksessa): hapsu vain todellisille reunoille, harjapuu toiselle parista (`r8<4`), sivuräystäs pois naapurin kohdalta; yhdistetty `BMC`-solu puretaan (`bmUnmerge`), jotta muutos näkyy. Kulmakatot `roofCorner` (oma BufferGeometry, kolmioiden kierto `tri()`-apurilla suunnan mukaan – käsin kirjoitettu kierto meni väärin päin).
- **Huom:** pelkkä kommenttirivi, jossa on `;` ja `=`, laukaisee KORJAUKSET 49 -tarkistuksen (`; ulkokulma = min (` → "koodia kommentin perässä"). Kirjoita kommentti ilman sijoitusmuotoa.
- **Testi:** tarkistusrivit v3.85 (kattokulmat ja liitokset, katon ja lattian jatko, kaluste seinää vasten); selaintesti 31 jatkotapausta.

## 145. Lattia ei jatkunut G-jatko-tilassa (v3.85)
- **Oire:** jatko-tila = ruudukko, ja `smartSnap` palauttaa lattian päälle tähdätessä null (`!strict&&tFloor`) → haamu samaan ruutuun: "Paikalla on jo sama rakennus".
- **Korjaus:** jatko-tilassa lattiaa lattiaan tähdätessä `strict` (kuten reuna-tila) → viereinen ruutu katsotulle puolelle.

## 146. Kalastusäänet (sounds2/kalastus) eivät olisi soineet (v3.85)
- **Oire:** `tools/process_sounds.py` ei käsitellyt `sounds2/`-kansiota lainkaan: oikea ääni `sounds2/kalastus/raw/`-kansiossa ei päätynyt `manifest.json`:iin, eikä `plSnd('kalastus', …)` löytänyt sitä.
- **Korjaus:** `KAL_EV` + `P_CFGS`-merkintä (`'flat': True` = tiedostot suoraan `raw/`-kansiossa ilman ryhmäkansiota, `proj` `'../sounds2/kalastus'` → manifestin polku `../sounds2/kalastus/valmiit/kalastus_valmis/…`). Uusi kalastusääni koodissa (`tkSnd`) → lisää se `KAL_EV`iin ja paikkamerkki `raw/`-kansioon (tarkistusrivi v3.85 vertaa listaa koodiin).
- **Testi:** repon kopiossa paikkamerkki korvattu oikealla äänellä → `p/kalastus/pakki_auki_0` manifestiin, peli lataa puskurin (`CRE.buf`).

## 147. Lyhyet äänipätkät saivat +24 dB vahvistuksen (v3.86)
- **Oire:** `kala_pomppii` pilkottiin 0,3 s tömähdyksiin → jokainen sai `+24.0 dB` (HUOM-rivi), vaikka raaka oli kova (−13 dB).
- **Syy:** äänekkyys mitataan LUFS:llä (`ebur128`), joka tarvitsee vähintään ~0,4 s ääntä; lyhyestä pätkästä mittaus palauttaa lähes hiljaisen → vahvistus katon mukaan.
- **Korjaus:** alle 0,4 s pätkät tasataan huipun mukaan: `PEAK_EV['kala_pomppii'] = -12.0` (kuten heinäsirkat). Hiljaiset kohinapätkät pois käsin valitulla `SEG_FIX`-listalla.
- **Muista:** jos HUOM-rivi näyttää +24 dB lyhyelle pätkälle, käytä `PEAK_EV`:tä.

## 148. Tarkistusrivit vanhenivat: valikon versio ja sounds2-polku (v3.86)
- **Oire:** tarkistus `v1.26 käynnistysvahti` ja `v2.16 ääniprojektit` epäonnistuivat, vaikka peli toimi.
- **Syy:** (1) versio siirtyi `.title small`ista logon alle `.mTitle .mVer`:iin (BETA 1.0, Early Access pois); (2) ensimmäiset oikeat kalastusäänet toivat manifestiin `p/kalastus/…`-avaimia polulla `../sounds2/kalastus/valmiit/…`, jota rivi ei sallinut.
- **Korjaus:** rivit lukevat `.mVer`:n ja sallivat polun `../sounds2/<projekti>/valmiit/`. Uusi `sounds2`-projekti → tarkista rivi v2.16.

## 149. Seinälle ripustettu esine meni osin seinän sisään (v3.88)
- **Oire:** hirvensarvien (v3.87) lavat upposivat 14 cm seinään; huomattiin rakennustestissä (`bb.min.z` < seinän pinta).
- **Syy:** sarviryhmän kallistus `rotation.x` −0,2 kallisti yläosan kohti seinää (+ skaalaus 1,35 kasvatti).
- **Korjaus:** kallistus ulospäin (+0,12) ja ryhmä kauemmas seinästä (z 0,16). Seinäesineen kaikkien osien z ≥ 0 (paikallisesti).
- **Muista:** uusi seinäesine → aja rakennustesti (todellinen säde seinään, `updateGhost` + `placeBuild`, tarkista `Box3.min.z` ≥ seinän pinta).

## 150. Vanha tarkistusrivi kaatui uuteen myöhäiseen reseptiin (v3.89)
- **Oire:** `tarkistus.mjs` v2.70 (tasopalkinnot) ilmoitti virheen, kun Kalmanuhri (resepti tasolla 40) lisättiin; samoin uusi rivi etsi koukkua väärästä funktiosta (`resinTick`, oikea `resinDetach`).
- **Syy:** v2.70-rivi olettaa, että tavallisten (ei harvinaisten) reseptien taso on ≤ 7.
- **Korjaus:** tarkoituksellinen myöhäinen resepti suljetaan riviltä nimeltä (`r.id!=='kalmanuhri'`). Uudet tasolla > 30 aukeavat reseptit → lisää sama poikkeus.
- **Muista:** ylimmän tason `const`, jota AIEMMIN ladattu tiedosto käyttää latausaikana (IIFE), on määriteltävä siinä tiedostossa (TDZ) – esim. `POI_LIDS` on story.js:ssä, ei cycle.js:ssä.

## 151. Kyykkytähtäimen viivasto väärässä kohdassa puhelimella (v3.91)
- **Oire:** Samsungilla (ja muilla puhelimilla) jousen kyykkytähtäimen lentorataviivasto näkyi pelaajan pään kohdalla, ei tähtäimen alla. Kameran reiän tai loven puolella myös keskitähtäin oli sivussa.
- **Syy:** `#dropRet` on `#hud`in sisällä. `#hud` on zoomattu (`zoom:var(--hudK)`, puhelimella noin 0,6–0,7), ja puhelimella sitä on siirretty turva-alueen verran (`left:--sal/--hudK`). SVG piirrettiin näytön pikseleinä (`innerWidth`/`innerHeight`), joten kaikki kutistui kohti vasenta yläkulmaa. Esimerkiksi Galaxy S24:llä keskikohta oli 263 px eikä 390 px, ja ensimmäinen merkki oli 60 px liian ylhäällä. `#cross` (left 50 %) oli keskellä HUD-laatikkoa, ei näyttöä.
- **Korjaus:** `updDropRet` piirtää `<svg width=W/k height=H/k viewBox="sal 0 W H">`, jossa `k = hudZoomK()` (sama `--hudK` kuin tyylissä) ja `sal = mobSafe().l`. Näin viewBox palauttaa näytön pikselit. `html.mob #cross{left:calc(50% + (--sar − --sal) / (2·--hudK))}`.
- **v3.93 jatko (iPhone):** viewBox-kompensointi toimi Chromiumissa, mutta iPhonella viivasto oli yhä väärässä kohdassa (Safarin CSS-zoom eri). Lopullinen korjaus: `#dropRet` siirrettiin #hudin ulkopuolelle (body-taso, `position:fixed`), jolloin SVG piirretään suoraan näytön pikseleinä (`viewBox 0 0 W H`) – ei riippuvuutta zoomin toteutuksesta. Näytön keskelle sidottu grafiikka kannattaa pitää #hudin ulkopuolella.
- **Muista:** maailmaan tai näytön keskelle sidottu HUD-grafiikka ei saa olettaa, että `#hud` = näyttö. Käytä `#floaters`ia (zoom 1/hudK, KORJAUKSET 137) tai muunna koordinaatit kuten yllä. Tietokoneella vika näkyy vain, jos HUD-koko ≠ 100 %.

## 152. Sormiraahaus katkeaa, jos paneeli piirtyy uudelleen kesken vedon (v3.92)
- **Riski (huomattu suunnitellessa):** kosketustapahtumat (`touchmove`/`touchend`) kohdistuvat elementtiin, jossa kosketus alkoi. Jos repun ruudut piirretään uudelleen (`renderInv`, innerHTML), alkuperäinen elementti irtoaa DOMista, eikä `document`-kuuntelija enää saa vetoa tai nostoa → haamu jää ruudulle.
- **Ratkaisu:** `mobile.js` lisää `touchmove`/`touchend`/`touchcancel`-kuuntelijat suoraan kosketuksen kohteeseen (`e.target`, passive:false) ja poistaa ne lopussa; `uiBtnHeld()` palauttaa tosi, kun `MOB.sd.on`, joten paneeli ei piirry uudelleen kesken vedon. Pudotus yhteisellä `slotDragDrop`illa (sama kuin hiiri).
- **Muista:** uusi puhelimen veto-ele paneelissa → kuuntelijat kohteeseen ja uudelleenpiirto tauolle vedon ajaksi.

## 153. Vasaran F-korjaus ei korjannut, vaan tarkasteli vasaraa (v2.98–v3.96)
- **Oire (käyttäjä 11.12.):** "rakennusten korjaus … ei varmaan mobiililla tiedä mitä haluaa korjata". Korjaus ei tehnyt mitään millään alustalla; puhelimella Korjaa-nappia ei edes näkynyt ilman valittua rakennusosaa.
- **Syy:** `input.js` ja `inspect.js` tarkistivat `equipped('weapon').cat==='hammer'` – `equipped()` palauttaa repun paikan (`{id,n,eq…}`), jossa ei ole `cat`-kenttää, joten ehto oli aina epätosi → F kutsui `inspectStart()` (vasaran tarkastelu) eikä `repairLooked()`ia. Lisäksi mobiilin `mobB`-nappiryhmä näkyi vain `isBuilding()` (valittu osa).
- **Ratkaisu (v3.97):** käsiesineen luokka aina `curWeapon().cat` (tai `ITEMS[s.id].cat`). Korjattava kohde näkyy: `REP`/`repairTick` (building.js) – tähtäimen kohdalla oleva vaurioitunut osa saa ääriviivan (kulta/punainen) ja #buildhint rivin `repairHintHtml`; mobiilissa Korjaa näkyy, kun kohde on, ja Pura, kun tähtäin osoittaa rakennusosaa.
- **Muista:** `equipped()` = repun paikka, ei esineen määrittely – luokka/ominaisuudet `ITEMS[s.id]`:stä. Tarkistusrivi 'v3.97 korjaus tähtäimen kohteeseen'.

## 154. Päällekkäiset pinnat välkkyvät (z-fighting) – juhlapöytä ym. (v3.98)
- **Oire (käyttäjä 11.12.):** "objektit jakaa saman pinnan eli lagivasti näyttäytyy kumpikin pinta pelaajalle. Ainakin juhlapöytä". Juhlapöydän pellavaliina ja pohjamallin (ruokapöytä) punainen kaitaliina olivat täsmälleen samalla korkeudella (0,96 m²) → kumpikin vilkkui vuorotellen.
- **Laajuus:** tools/zfight.mjs (RAW=1) löysi 33 rakennusosaa (mm. juhlapöytä, astiakaappi, ovet, ikkunat, kohopenkki, arkut, teltta, sänky, juhla- ja seinäkalusteet), 3 käsiesinettä, kaikki haarniskat koristeineen, metson pyrstön, ylimyksen viitan ja upponeen/maailman arkun.
- **Ratkaisu:** `js/zfight.js`: `zfightScan` (kolmiot tason mukaan ryhmiteltyinä, eri meshien samantasoiset ja päällekkäiset alle `ZF_EPS` 1,5 mm, yli `ZF_AREA`) ja `zfightFix` – parin pienempi osa nostetaan tasolle (1 + alla olevien taso, enintään `ZF_LV_MAX`) ja paisutetaan `ZF_GROW`·taso vain päällekkäisen pinnan akselilla (litteä siirretään normaalin suuntaan). Tulos välimuistiin (`ZF_CACHE`, avain tyyppi + osien määrä). Kutsut: `buildPieceMesh`, `makeHeld`, `spawnMob`, `makeChest`, `sunkBuild`, `buildArmor` (vain haarniskan osat, `opt.allow` – ei koskaan kehoa). Kohopenkin kulmakivet olivat kahdesti ja kaikki samankorkuisia → kulmat kerran, joka toinen 12 mm matalampi.
- **Muista:** uusi malli → aja `tools/zfight.mjs` (EXTRA=1 myös olennot ja paikat); älä tee koristetta täsmälleen toisen pinnan tasoon (vähintään 2 mm erotus tai jätä se zfightFixille). Tarkistusrivi 'v3.98 ei päällekkäisiä pintoja'.

## 155. Puhelimen ikkunat näyttöä korkeampia, kalakirjan sivut leikkautuvat (v3.99)
- **Oire (käyttäjä 11.12., iPhone vaaka):** kalakirjan "Paras saalis" -laatta ja toivelista leikkautuivat, ruksi sivun päällä. Mittaus: myös arkku, sulatusuuni ja Taso ja saavutukset 10–25 px näyttöä korkeampia (yläreuna −7 px).
- **Syy:** `html.mob .panel` max-height laskettiin näytön korkeudesta, mutta paneeli on content-box → täyte (18 px × 2) ja reuna tulivat lisäksi. Kalakirjan `.fbBook` kiinteä korkeus `min(70vh,640px)` zoomattiin `--mobK`:lla pieneksi, ja `.fbPg`/`.fbIn` ovat overflow:hidden.
- **Ratkaisu:** `html.mob .panel:not(#inv){box-sizing:border-box}`; fishbook.js `fbFit` asettaa kirjan korkeuden mitatusta vapaasta tilasta (näytön pikseleinä: koeasetus 100 px → kerroin, ei arvata zoomia) ja `fbFitIn` pienentää sivun sisältöä zoomilla (`FB_FIT_MIN`), loput vieritettävissä.
- **Muista:** mobiilissa CSS-pikselit kerrotaan zoomilla (`--mobK`) – mittaa näytön pikseleinä `getBoundingClientRect`. Uusi kiinteäkorkuinen ikkuna → testaa pienellä puhelimella (iPhone SE vaaka 568×320). Tarkistusrivi 'v3.99 mobiilin paneelit ja kalakirja mahtuvat'.

## 156. Musiikin kelaus palaa alkuun paikallisessa testissä (v4.00)
- **Oire:** testissä `el.currentTime=…` (musiikkilistan ±20 s, keskeytyneen kappaleen jatko kohdastaan) hyppää alkuun.
- **Syy:** Pythonin `http.server` ei tue HTTP Range -pyyntöjä → suoratoistettu `<audio>` ei ole kelattavissa. Pelissä (GitHub Pages, raw.githack) Range toimii.
- **Ratkaisu:** musiikin kelaustestit Range-tukea antavalla palvelimella (esim. pieni SimpleHTTPRequestHandler, joka vastaa 206 + Content-Range). Älä "korjaa" peliä tämän takia.
- **Muista:** musiikkilistan kuunneltu kappale (`h.jb`) ei ole pelin musiikkia: `muSave` palauttaa kuuntelua edeltäneen tilan (`MU.jbSv`), ja `muJbDrop` nollaa odottavan kuunneltavan (`MU.jbNext`/`MU.force`), ettei se ala tavallisena kappaleena.

## 157. iPhone vaakaan avattuna: harmaa palkki alhaalla, kunnes puhelinta kääntää (v4.03)
- **Oire (käyttäjä 12.12.):** iPhonella valmiiksi vaaka-asennossa avattu peli jättää välillä harmaan palkin alareunaan; pystyssä avattuna ja vaakaan käännettynä oikein.
- **Syy:** iOS antaa latauksessa vanhan näkymän koon (innerWidth/innerHeight) ja oikea koko asettuu myöhemmin ilman resize-tapahtumaa (WebKit-viat; iOS 26 myös kotinäytön safe-area-aukko). `renderer.setSize(innerWidth,innerHeight)` kirjoittaa kankaalle kiinteät px-mitat → kangas jää lyhyeksi ja alle näkyy sivun tausta. Kääntö = resize = korjaantuu.
- **Ratkaisu:** boot.js vahti `ROT.fit` (`fitCheck`/`fitBurst`, `FIT_BURST`, `FIT_POLL` 700 ms): koko (inner, visualViewport, clientWidth/Height) luetaan uudelleen latauksen, käännön, pageshow:n ja palaamisen jälkeen; muutos → `ROT.apply()` + resize. css `html.mobB #game canvas,#raysC` aina 100 %. iPhonen kotinäytöllä (ei palkkeja) näkymän pitää olla koko näyttö (`screen`): jos lyhyempi yli 1,5 s → `#fitHint` "Käännä puhelin hetkeksi pystyyn ja takaisin vaakaan" + Jatka silti.
- **Muista:** älä luota yhteen resize-tapahtumaan puhelimella. Testi: estä aidot resize-tapahtumat (capture + stopImmediatePropagation, `isTrusted`) ja muuta näkymää `setViewportSize`:llä; Playwright vaihtaa myös `screen`-koon → lukitse `screen.width/height` testissä.


## 158. iPhonen kotinäytöllä palkki alhaalla myös pystylukituksella + liikeanturin lupa joka kerta (v4.06)
- **Oire (käyttäjä 12.12., kuva):** kotinäytöltä avattuna sivu jää lyhyeksi (palkki alareunassa) pystylukituksella, ja ohje "käännä puhelin pystyyn ja takaisin" ei auta, koska lukitus estää käännön. Lisäksi iOS kysyy "Would Like to Access Motion and Orientation" ilman selitystä joka avauksella.
- **Syy:** iOS antaa kotinäyttötilassa (status-bar black-translucent, ei selainpalkkeja) liian pienen innerWidth/innerHeight, ja v4.03:n vahti luotti niihin. Liikeanturin lupa (`DeviceOrientationEvent.requestPermission`, 180° käännös pystylukituksella) kysyttiin jokaisen latauksen ensimmäisestä kosketuksesta.
- **Ratkaisu:** boot.js `fixDims`: iPhonen kotinäytöllä tehollinen koko = vähintään näytön koko (`screen` min/max, suunta näkymän mukaan); `ROT.rW/rH` palauttavat sen, raaka `ROT.rWraw/rHraw`; `html.fitFix` kiinnittää bodyn kokoon `--rW`/`--rH` (style.css, käännetyssä tilassa html.rot body jo käyttää niitä). Lupa: `MOTION_LS` 'ok'/'no' – peruttu → ei enää kysytä; asetus Ohjaus › Liikeanturi (`SET.mobMotion`, päälle = kysytään napautuksesta), pois = `onOri` ei tee mitään.
- **Muista:** kotinäyttötilassa näkymä on aina koko näyttö – älä luota iOS:n inner-kokoon siellä. Selaimessa (palkit näkyvät) ei korjausta. Testi: `navigator.standalone`=true, `screen` 390×844, viewport 390×780 → `fitFix`, `--rH` 844px.

## 159. Sääsilmukat tökkivät saumassa, suoaskeleet katkeavat kesken (v4.07)
- **Oire (käyttäjä 12.12.):** tuulisella ja myrskyisellä säällä jokin ääni "tökkää / päättyy sekunnissa / alkaa hullusti / looppaa mutta ei saumattomasti"; suolla kävelyn äänet katkeilevat.
- **Syy:** (1) työkalu teki silmukan sauman vain 0,25 s ristihäivytyksellä → puuska eri vaiheessa lopussa ja alussa = tason/sävyn hyppy; (2) MP3 koodaa tiedoston reunat erikseen → näytteiden hyppy saumassa (mitattu jopa 20× tavallinen näyte-ero: ukkonen_1, tunnelmat, vedenalla, intron tuuli, palaminen); (3) suoratoiston `el.loop` pitää saumassa tauon; (4) suoaskel leikattiin 0,5 s:iin 50 ms häivytyksellä (loppu −5 dB).
- **Ratkaisu:** audio.js `loopBake` (sauma ristihäivytetään puretusta PCM:stä tasateholla, silmukka = koko puskuri) kaikkiin silmukoihin `loopSrc`:n kautta; `sndStream` kaksi soitinta + 4 s ristihäivytys; sää 5 s häivytys; työkalu `T_PROF['askel_suo']` + `SOFT_EV`.
- **Muista:** uusi silmukka pelissä → `loopSrc(src,B,X,name)`, ei `src.loop=true` + `tgLoopPts`. Mittaa sauma: puretun äänen viimeinen vs. ensimmäinen näyte suhteessa keskimääräiseen näyte-eroon (alle ~3 hyvä). Testipalvelin (python http.server) ei tue Range-pyyntöjä → `<audio>`-haku ei toimi testissä, soita lyhyt tiedosto loppuun.

## 160. Pomomusiikin silmukassa katko ja hiljainen intro; pomojen karjunnat hiljaisia (v4.08)
- **Oire (käyttäjä 12.12.):** taistelukappaleen toisto ei ollut saumaton; osa pomojen karjunnoista ei kuulunut.
- **Syy:** (1) `muAfter` soitti kappaleen loppuun (3 s häivytys), odotti `BOSS_GAP` 0,6 s ja aloitti alusta hiljaisella introlla. (2) Pomojen herätys-, vaihe-, kutsu- ja raivokohdissa kutsuttiin vain `sfx('roar')`, joka on hiljainen koukku (v2.22).
- **Ratkaisu:** boot.js `MU_LOOP` + `muLoopTick`: toinen soitin alkaa mykkänä 7 s ennen silmukan loppua (e) kohdasta s − (e − t), tahdistus `playbackRate`-korjauksella, ristihäivytys 2,2 s. Kohdat mitattu: pythonilla puretusta äänestä 22 050 Hz, kroma (12 sävelluokkaa), iskujen verhokäyrä (spektrin positiivinen muutos) ja 24 kaistan äänenväri 6 s ikkunoissa; e outron alun (noin kesto − 4 s) edeltä, s intron jälkeen; valinta kroma + isku − ½ × äänenväriero, lisäksi 1 s tasot molemmin puolin (g = tasoero). Karjunnat audio.js `bossRoar(m,o)` → `creSnd(m,'aggro',{pri:3.5,key:'roar'})`.
- **Muista:** uusi pomokappale tai vaihtunut tiedosto (hash) → mittaa e/s uudelleen ja päivitä `MU_LOOP`. Kelaus vaatii Range-tuen: testaa Node-palvelimella, joka vastaa 206 + Content-Range (python http.server ei kelpaa, KORJAUKSET 156). `sfx()` ei soita mitään – kuuluva pomon ääni aina `creSnd`/`bossRoar`.

## 161. Ääniasetusten kuvaukset ja esimerkit eivät näkyneet; tarkistusrivit eivät kaatuneet (v4.08)
- **Oire:** v4.07:n esimerkit ("esim. …") ja äänisäätimien kuvaukset puuttuivat Ääni-sivulta, vaikka tarkistusrivi meni läpi.
- **Syy:** settings.js `vr(l,k,n,eg)` kutsui `row(l,c,n)` neljällä parametrilla (arvo 3., kuvaus 4.) → kuvaus hävisi jo ennen v4.07:ää. Tarkistusrivit v4.05–v4.08 käyttivät `ck(n,v)`-ryhmää, joka hylkää vain epätoden arvon: virheteksti (merkkijono) on tosi → ei virhettä.
- **Ratkaisu:** arvo + kuvaus + esimerkit samaan sarakkeeseen (`.volV`, `.volN`, `.eg`). Tarkistusrivit muotoon `ck('…',(()=>{…})()===true)`.
- **Muista:** tarkista `row`-tyyppisten apureiden parametrimäärä; tarkistusrivi, joka palauttaa virhetekstin, tarvitsee `===true` (KORJAUKSET 48).

## 162. Pikapaikan nimi väärässä kohdassa ja palkkien päällä puhelimella (v4.10)
- **Oire (käyttäjä 12.12., kuva iPhonelta):** pikapaikkaa valittaessa esineen nimi ("Hiidenvapa") näkyi valitun paikan oikealla puolella ja kylläisyyspalkin päällä.
- **Syy:** `showHotName` laski vasemman reunan näytön koordinaateista (`slot.left / hudK`), mutta nimi on `#hud`in sisällä, joka puhelimella alkaa turva-alueen kohdalta (`html.mob #hud{left:calc(var(--sal)/…)}`) → siirtymä `--sal` (iPhone vaakana 47–59 px). Lisäksi puhelimella palkit ovat pikapaikkojen yllä (`html.mob #bars` 76 px), ja nimen kiinteä 80 px osui niihin.
- **Ratkaisu:** vasen = (paikan keskikohta − `#hud`in vasen reuna) / `hudK`; puhelimella `bottom` palkkien yläpuolelle (`HN_GAP`). Nuoliteksti ja kalastuksen tila puhelimella ylemmäs (`html.mob #ammoT`/`#fishHud`).
- **Muista:** elementin sijainti `getBoundingClientRect`-arvoista → vähennä aina sen `offsetParent`in reuna (puhelimen turva-alue, kierto). Testaa puhelimen turva-alue Playwrightissa: `<style>html.mob{--sal:47px!important}</style>` (`MOB` on `const` → `typeof MOB`, ei `window.MOB`).

## 163. Punainen virheruutu iPhonella: "Failed to set the 'buffer' property on 'AudioBufferSourceNode'" (v4.13)
- **Oire (käyttäjä 12.12.):** puhelin oli sammunut, peliin palatessa punainen virheruutu, jossa luki jotain "Buffer".
- **Syy:** v4.07 `loopSrc(src,B,X)` asettaa `src.buffer` (saumaton silmukka `loopBake`), mutta `tgPlay` ja `mSnd` olivat jo asettaneet `src.buffer=B`. Web Audio sallii puskurin asettamisen vain kerran → InvalidStateError. Silmukkaäänet (sää, tuli, olentojen silmukat) käynnistyvät uudelleen, kun äänet palaavat heräämisen jälkeen.
- **Ratkaisu:** silmukassa puskuri vain `loopSrc`:ssa (`if(!o.loop)src.buffer=B`), ja `loopSrc` käyttää jo asetettua puskuria eikä aseta sitä uudelleen.
- **Muista:** `AudioBufferSourceNode.buffer` = yksi asetus per lähde. Uusi silmukka: luo lähde ja kutsu suoraan `loopSrc` (älä aseta `buffer`ia ensin). Tarkistusrivi v4.13 kokeilee molemmat järjestykset.

## 164. DEV › Ilmaiset materiaalit ei toiminut esineiden parannuksessa (v4.13)
- **Oire (käyttäjä 12.12.):** esineitä ei voinut parantaa työpöydällä DEV-tilassa, vaikka ilmaiset materiaalit olivat päällä.
- **Syy:** parannus (ui.js `renderInv`, Päivitä nyt) kulutti aineet suoraan `invRemove`-silmukalla (ei `payReq`), hinta (`costChips`) ja valmistuslistan aineet näyttivät punaista, ehdotukset laskivat aineet `invCount`illa, ja `upgradeInfo` vaati reseptin työpisteen (metalliesineillä ahjo) myös DEV:ssä. Lisäksi `recipeKnown` piilotti ohjeet, joiden aineita ei ollut vielä nähty.
- **Ratkaisu:** `payReq(up.req)`; DEV-ilmaisilla mikä tahansa työpiste parannukseen; `costChips`, reseptirivit, koristelu ja ehdotukset `hasReq`/`devFree`; `recipeKnown` = kaikki DEV-ilmaisilla.
- **Muista:** aineiden tarkistus aina `hasReq`, kulutus aina `payReq`, näyttö (punainen/vihreä) `invCount(id)>=n||devFree()`. Haku: `grep -n "invRemove\|invCount(id)" js/*.js`.

## 165. Esineet menivät seinien läpi (v4.14)
- **Oire (käyttäjä 12.12.):** pudotettu esine lensi seinän läpi; esineitä pystyi myös poimimaan ja arkkuja käyttämään seinän läpi.
- **Syy:** `updateDrops` liikutti esinettä vain painovoimalla ja maan korkeudella (`dropGround`) – törmäysruudukkoa ei katsottu. `playerDrop` aloitti 0,6 m pelaajan edestä (seinän vieressä seinän sisällä/takana). Poiminta ja `findInteract` mittasivat vain etäisyyden.
- **Ratkaisu:** collision.js `dropHit` (esineen säde) + state.js `dropMoveXZ` (osaaskeleet, kimpoaminen, `d.cw` = törmäys vasta kun alku on vapaa); `playerDrop` tarkistaa aloituspaikan; `reachClear` (rakennetut osat + linnakkeen muuri, ei kohteen omaa osaa) poimintaan ja E-käyttöön.
- **Muista:** uusi liikkuva esine/kappale → `dropHit`/`collideXZ` mukaan; uusi käyttökohde rakennusosassa saa `ex` = osa (oma laatikko ei estä). Tarkistusrivi v4.14 rakentaa seinän ja kokeilee pudotuksen, poiminnan ja arkun.

## 166. Pahuuden aalto: vihreä välähdys ja vihreä ruoho harmaalla maalla; Hautakummusta ulos kiven sisään (v4.15)
- **Oire (käyttäjä 12.12.):** Kalmanuhreilla pahuutta herättäessä maa näytti välillä "lagimaisesti" vihreää harmaan läpi. Hautakummusta poistuessa pelaaja syntyi kiven sisään.
- **Syy:** (1) `cycGreyTick` asetti aallon lopussa `uGreyR` = −1e4 samassa ruudussa, kun `healTick` piti vielä `uHeal` = 1 → koko nummi parantuneena yhden ruudun. (2) Ruohon värit ovat instanssiväreinä (`GRASS_DEF`), parantuneen nummen vihreä ruoho jäi harmaan maan päälle koko aallon ajaksi ja vaihtui kerralla lopussa. (3) `exitDungeon` asetti pelaajan `L.x+12,5` maan tasolle – kiviportaiden askelmat (`ex+1,2+i·1,1`, 1,4 m leveät) peittävät kohdan.
- **Ratkaisu:** aalto peittää (`uGreyR` 1e4), kunnes harmaa ruoho on rakennettu; ruohon varjostin harmaannuttaa nummen ruohon aaltorintaman mukana (`GRASS_CYC.uGW`, sama `tMoor`-maski); `safeSpot` (groundAt + collideXZ) uloskäynneille, Hautakumpu keskimmäiselle portaalle `BARROW_EXIT_DX`.
- **Muista:** kun kaksi tickiä säätää samaa varjostintilaa (`healTick` ja `cycGreyTick`), tarkista siirtymäruutu – välitila ei saa näkyä. Uusi teleportti/syntymispaikka → `safeSpot`. Tarkistusrivi v4.15.


## 167. Ulottuvuuksissa turhaa piirtoa (olennot sumun takana, pilvet, Hautakummun sisätilat, sammunut aurinko); lataus Hautakummusta kiven sisään (v4.18)
- **Oire (käyttäjä 12.12.):** ulottuvuudet ja varsinkin pomotaistelut raskaita. Mittaus: pomohuoneessa ~760–1120 piirtokutsua ja ~0,4–0,54 milj. kolmiota.
- **Syy:** (1) `updateMobs` piilotti sumun taakse jääneet olennot vain maailmassa (`!m.dun`) – ulottuvuuden 15–35 olentoa (64–160 osaa) piirrettiin 100+ m päästä. (2) Pilvet ovat `frustumCulled=false` ja niiden näkyvyyttä hoitava `updateClouds` ei aja ulottuvuudessa (paluu ennen) → ~200 000 kolmiota kuvan ulkopuolella. (3) `cullStatics`: luolaston rakenteet (`cs.dun`, Hautakummun sisätilat) näkyivät aina luolastossa, myös ulottuvuuksissa. (4) Auringon varjokartta päivittyi voimakkuudesta 0 huolimatta (three r128). (5) save.js latasi Hautakummusta vanhaan kohtaan 12,5 m (KORJAUKSET 166 korjasi vain `exitDungeon`in).
- **Ratkaisu:** sumurajaus myös `m.dun`-olennoille (`DUN_FOG_PAD`, ei pomoille), pilvet piiloon ulottuvuushaarassa, `DUN_ST_PAD`-etäisyysraja + `statDim` (heti tilan vaihtuessa), `sunShadowGate` (`shadow.autoUpdate`, ei `castShadow` – sen vaihto kääntäisi kaikki shaderit), save.js `safeSpot`.
- **Muista:** `frustumCulled=false` -kohteet piirretään aina, jos `visible` – piilota ne itse tiloissa, joissa niiden päivitys ei aja. Ennen karsintaa tarkista `fog:false`-materiaalit (näkyvät sumun läpi). Valon `castShadow`-vaihto = shaderien uudelleenkäännös; käytä `shadow.autoUpdate`/`needsUpdate`. Tarkistusrivi v4.18.

## 168. Valas ei laulanut ensimmäisellä sukelluksella; rivin keskelle lisätty `//` nieli äänitarkistuksen (v4.19)
- **Oire:** valaan ääni harvinainen – usein koko sukelluksen ajan hiljaista.
- **Syy:** `whaleTick` kutsui `mSnd`:tä heti ensimmäisellä kerralla, mutta `ambLoad()` vasta käynnisti latauksen → `mSnd` palautti `false` ja seuraava yritys oli vasta 40–110 s päästä (ja 40 % yrityksistä ohitettiin).
- **Ratkaisu:** jos `mSnd` palauttaa `false`, uusi yritys `WHALE_RETRY` (2 s) päästä; väli 18–45 s, `WHALE_P` .85.
- **Samassa erässä:** `muStart`-riville lisätty `// v4.19 …` -kommentti oli rivin keskellä ja kommentoi pois perässä olleen `if(!ac||ac.state!=='running'||!BS.man)return false;` (KORJAUKSET 49). Korjattu `/* */`-kommentiksi. Tarkista uuden kommentin jälkeen aina, ettei samalla rivillä ole koodia.
- **Muista:** `mSnd`/`creSnd` palauttaa `false`, jos ääni ei ole vielä ladattu – harvinaisen kertaäänen ajastin ei saa kulua tyhjään yritykseen.

## 169. Auringossa palava olento kuoli täydellä terveyspalkilla (v4.22)
- **Oire:** kalmo tai ylimys syttyi auringossa, palkki ei liikkunut, ja olento kuoli silti noin 5 s päästä.
- **Syy:** `sunBurnAI` (ai.js) ohittaa tavallisen palamisvahingon (`updateBurn`: `if(!m.sunBurn)m.hp-=…`) ja tappaa ajastimella (`m.hp=0` 5,2 s:ssa). Terveys ei vähentynyt välillä.
- **Ratkaisu:** `m.sunHp0` syttymishetkellä, joka ruutu `m.hp=min(m.hp, sunHp0 × (1 − t/SUN_BURN_T))` ja `hurtT`, jolloin palkki näkyy ja hupenee tasaisesti.
- **Muista:** jos olento kuolee ajastimella tai skriptillä, aja terveys samaan tahtiin alas. Palkki näyttää `m.hp`:n, ei kuolinajastinta.
- **Samassa erässä:** tarkistusrivi v1.38 etsii `frame`-funktiosta merkkijonoa `try{renderer.render` – mittauskoodi lisätään `try`n eteen, ei sen sisään ennen `renderer.render`ia.

## 170. Poistu-nappi ei sulkenut selainikkunaa / tallennus jäi ottamatta muuten suljettaessa (v4.23)
- **Oire:** Poistu pelistä sulki joskus selainikkunan, yleensä ei; selaimen ruksilla tai puhelimessa pyyhkäisemällä suljettaessa viimeisin tallennus saattoi olla 2 min vanha.
- **Syy:** `beforeunload` (main.js) peruu sulkemisen (`preventDefault`), myös `window.close()`-kutsussa → selain kysyy tai ei sulje. Lisäksi `window.close()` on sallittu vain välilehdelle, jolla ei ole aiempaa selaushistoriaa (tai skriptin avaamalle). Muuten suljettaessa tallennettiin vain pelattu aika (`ptSave`).
- **Ratkaisu:** `quitGame` tallentaa ensin (synkroninen) ja asettaa `QUIT.closing` → beforeunload ohittaa; jos sivu on auki 300 ms jälkeen, sulkuruutu + ohje. `unloadSave` pagehidessa ja piiloon mentäessä.
- **Muista:** `unloadSave` EI saa tallentaa uudelleenlatauksessa (`reloading` – esim. uusi maailma vaihtaa `curSlot`in ennen latausta → vanha maailma uuteen paikkaan) eikä poistettuun maailmaan. Poistettu tunnistetaan tallennusavaimesta, ei `slotMeta()`sta (se rakentaa rivin uudelleen olemassa olevasta tallennuksesta). Uusi `location.reload()`-polku pelin aikana → aseta `reloading=true`, jos tallennus ennen latausta olisi väärä.

## 171. Poistu ei sulje Chromen välilehteä (v4.24)
- **Oire:** Poistu pelistä → sulkuruutu, välilehti jää auki (käyttäjä odotti Ctrl+W-sulkemista).
- **Syy:** Chrome sallii `window.close()`n vain skriptin avaamalle tai yhden historiamerkinnän välilehdelle (konsolissa "Scripts may close only the windows that were opened by them"). Uusi välilehti -sivu, kirjanmerkki samassa välilehdessä tms. = historiaa. Ei kierrettävissä sivulta (`window.open('','_self')`-kikka ei toimi).
- **Ratkaisu:** asennettava sovellus (oma ikkuna, historia 1): tietokoneen `manifest-pc.webmanifest` + asennusnappi sulkuruudussa (`beforeinstallprompt`).
- **Muista:** `matchMedia('(display-mode: fullscreen)')` täsmää myös selaimen koko näyttöön (F11 / Fullscreen API) – ei todista asennettua sovellusta. Testaa asennettavuus CDP:llä `Page.getInstallabilityErrors` pysyvällä profiililla (`launchPersistentContext`; tavallinen konteksti antaa `in-incognito`).

## 172. Metsän valopylväitä ei näe koskaan (v4.25)
- **Oire:** käyttäjä ei ollut nähnyt yhtään valopylvästä (v4.20–v4.22).
- **Syy:** asetus pois oletuksena ja Medium/Medium+-esiasetuksissa; säteet vain yhdessä lehdossa jopa 100 m päässä (katseen suunnassa); vain puolet päivistä, kapea aurinkokulma, tuuli esti; himmeä (`FR_A` .28) ja hidas syttyminen (s).
- **Ratkaisu:** säteet pelaajan ympärillä 30 m (`FR_RANGE`, `frScan`), 40 puuta heti, voimakkaampi, laajempi aurinkoikkuna, 80 % päivistä, pimeässä kirkkaampi (`FR.dark`); esiasetukset Mediumista + kertasiirto `SET._v` 11.
- **Muista:** harvinainen tunnelmaefekti pitää silti näkyä pelaajalle – testaa oletusasetuksilla ja tavallisessa paikassa (ei vain DEV-siirrolla lehtoon). Uusi esiasetusavain → kertasiirto `SET._v`-ehdolla, muuten vanha esiasetus muuttuu Customiksi.

## 173. Valopylväiden varjostin ei käänny (v4.27, testissä)
- **Oire:** valopylväät eivät piirry; konsolissa `'smoothstep' : no matching overloaded function found`.
- **Syy:** JS-vakio upotettiin varjostimeen `${...}`:llä; arvo `7` tuli GLSL:ään kokonaislukuna (`smoothstep(1.2,7,dw)`), ja GLSL ES ei muunna int → float.
- **Ratkaisu:** kaikki upotetut vakiot `frF(x)` (forestrays.js) → aina desimaalimuoto (`7.0`). Tarkistusrivi v4.26–v4.27 kääntää varjostimen (`renderer.compile`) ja tarkistaa `renderer.properties.get(mat).currentProgram.diagnostics` (r128: `currentProgram`, ei `program`).
- **Muista:** uusi `${vakio}` varjostimessa → käytä liukulukumuunnosta; muuten vakion muuttaminen kokonaisluvuksi rikkoo varjostimen hiljaa.

## 174. Maisema tummuu illalla yhdellä kertaa (v4.28)
- **Oire:** illalla jossain kohtaa koko näkymä tummuu ja sinertyy hetkessä, ei liukuen.
- **Syy:** environment.js `hemi.color.setHex(light>.3?0xcfe4ff:0x6a7fa8)` – taivaan valon sävy vaihtui kynnyksellä (mittaus: kirkkaus 35,9 → 30,2 yhdessä 0,0025 päivän askeleessa, muuten ~2). Lisäksi `moonPhase` hyppäsi keskiyöllä (`dayN % 8`).
- **Ratkaisu:** `hemi.color.setHex(HEMI_NIGHT).lerp(_cHemiDay.setHex(HEMI_DAY),sstep(HEMI_X[0],HEMI_X[1],light))`, `HEMI_X` [.1, .6]; kuun vaihe `(dayN + dayT) % 8`. Tarkistusrivi v4.28 mittaa hemi-sävyn askeleet hämärässä ja kuun vaiheen päivän vaihtuessa.
- **Muista:** valaistuksen arvoja ei vaihdeta kynnyksellä (`ehto ? A : B`) – aina `sstep`/`lerp` valon (`light`, `el`) mukaan.

## 175. Puhelin jää "Napauta pelataksesi" -näkymään maailmaa aloitettaessa (v4.30)
- **Oire:** puhelimella uutta maailmaa tehdessä tai vanhaa jatkaessa näkyy joskus vain musta "Napauta pelataksesi" -nappi – näyttää jäätymiseltä.
- **Syy:** uusi maailma ja eri kartan/seedin maailma käynnistyvät sivun uudelleenlatauksella (main.js `switchMap` → sessionStorage `hiidenmaa_pending`). boot.js näytti puhelimella aloitusnapin aina, kun äänet olivat lukossa (`gate=MB.on&&(sndLocked||…)`), eli myös uudelleenlatauksen jälkeen; maailma latautui jo napin takana. "Joskus" = vain kun kartta/seed vaihtuu.
- **Ratkaisu:** `var gate=MB.on&&!pend&&(sndLocked||/[?&]mobgate=1/.test(Q));` – maailman käynnistyksessä ei aloitusnappia; äänet avautuvat ensimmäisestä kosketuksesta (`unlock`). Tarkistusrivi v4.30.
- **Muista:** uusi koko ruudun peittävä käynnistysnäkymä → ei sivun uudelleenlatauksessa (`pend`), muuten maailman vaihto näyttää jumiutuneelta.

## 176. Linssiheijastuksen sateenkaarikaaressa saumakohtia (v4.32)
- **Oire:** sateenkaarirenkaan kaaressa näkyy kirkkaampia kohtia tasaisin välein (päällekkäisyyksiä), kaari ei ole sileä; prismajuovissa erilliset raidat (puhelimella porrasmaisesti).
- **Syy:** render.js `flareHaloDraw` piirsi kaaren paloina (18 kaarenpätkää, kullakin oma läpinäkyvyys häivytystä varten) – pätkien päät menivät reunanpehmennyksessä päällekkäin. Prismajuovan sävysoikiot olivat kapeampia kuin niiden väli.
- **Ratkaisu:** kaari omalle kankaalle `HALO_C` yhtenäisinä ympyröinä (jokainen sävy pehmeänä kerroksina `FLARE_HALO_ARCS`, `haloArc`), häivytys kaarta pitkin yhdellä liukuvärimaskilla (`destination-in`), sitten kankaalle `drawImage`. Juovat: `FLARE_SP_SOFT` 1,75 (leveämmät sävyt), `FLARE_SP_SOFT_A`. Tarkistusrivi v4.32 mittaa kaaren kirkkauden: ei nousua reunaa kohti (ei saumaa).
- **Muista:** liukuvaa läpinäkyvyyttä ei tehdä paloina piirtämällä – maski (liukuväri + `destination-in`) tai yksi polku.

## 177. Musiikkilistan kappale ei ala, jos sen valitsee tilanteen vaihtuessa (v4.33)
- **Oire:** taukovalikossa valittu kappale ei käynnisty joskus lainkaan (erityisesti noin 15 s tauon alusta, kun taukomusiikki alkaa).
- **Syy:** boot.js `muSet` säilytti kuuntelun vain, jos kappale jo soi (`muJbOn`). Alkuaan odottava kappale (edellinen häipyy, ääni lukossa) pudotettiin (`muJbDrop`) ja ajastin nollattiin.
- **Ratkaisu:** `muJbLive()` = soi TAI odottaa (`!MU.cur`), ei pysäytetty (`MU.jb.stop`); `muSoon`/`muKick` eivät ohita odottavaa. Tarkistusrivi v4.33.
- **Muista:** tilakone, jossa on "odottaa alkuaan" -vaihe → kontekstin vaihto ei saa nollata sitä.

## 178. Linssiheijastus ja säteet katoavat äkkiä ilman estettä (v4.33)
- **Oire:** heijastus ja säteet katoavat välillä heti, vaikka auringon edessä ei ole mitään (pilven reuna, sumuinen kaukainen kumpu).
- **Syy:** render.js `raysEval` piti jokaista ei-lämmintä pikseliä esteenä (myös vaalea pilvi) ja `occP` putosi 22/s. Lisäksi environment.js:n maastotarkistus kulki 300 m, vaikka sumun takana olevaa maastoa ei näy (aurinko piirretään ilman sumua).
- **Ratkaisu:** näytteet kolmeen luokkaan (aurinko / vaalea = pehmeä / tumma = kova); kova peitto heti (`pixH`, `dirH`), pehmeä `RAYS_SOFT_OUT` 2,5/s kExp:llä; maastotarkistus `scene.fog.far`:iin asti. Tarkistusrivi v4.33.
- **Muista:** näkyvyystesti erottaa kiinteän esteen läpikuultavasta; aurinko piirtyy sumun läpi, joten sumun takana oleva ei peitä.

## 179. Tulien varjojen suunta hyppää lähimmän valon vaihtuessa (v4.33)
- **Oire:** yöllä tulien tai soihtujen lähellä kävellessä varjo kääntyy äkkiä toiseen suuntaan.
- **Syy:** vain `LIGHTS[0]` heittää varjon, ja `updateLights` (0,4 s välein) siirsi sen heti lähimpään lähteeseen.
- **Ratkaisu:** environment.js `SHX`: hystereesi (`SHX_HYS`), ja vaihdossa varjovalo himmenee `SHX_T` s ja samalle lähteelle annetaan varjoton kaksoisvalo (1 − k) → valo pysyy, vain varjo häipyy; sitten siirto ja nousu. ai.js kertoo voimakkuuden `shxK(i)`:llä. Ei toista varjokarttaa. Tarkistusrivi v4.33.
- **Muista:** varjon "lähteen vaihto" tehdään aina häivyttäen; valon määrä säilytetään kaksoisvalolla.

## 180. Olennon HP-palkki rinnan korkeudella eikä pään yläpuolella (v4.33)
- **Oire:** osalla olennoista (erityisesti kalmoilla) terveyspalkki näkyy rinnan kohdalla.
- **Syy:** ui.js `updateMobBars` laski palkin korkeuden `m.barH` mallin rajauslaatikosta vasta ensimmäisellä näytöllä ja tallensi sen. Jos olento oli silloin nousuanimaatiossa (`bornPose`: makuu → polvillaan), matala korkeus jäi pysyväksi.
- **Ratkaisu:** mobs.js `spawnMob` laskee `m.barH`:n lepoasennosta heti luonnissa (ennen `bornStart`ia); ui.js:n laiska laskenta jää vain varalle. Tarkistusrivi v4.33.
- **Muista:** mallista mitattu korkeus aina lepoasennossa – ei animaation keskeltä.

## 181. Linssiheijastus himmeämpi ilman estettä pehmeän auringon jälkeen (v4.34)
- **Oire:** heijastus näkyi noin 11 % himmeämpänä kuin v4.32:ssa, vaikka auringon edessä ei ollut mitään (`RAYS.pix` 0,89).
- **Syy:** v4.33:n pehmeä aurinkokiekko alkaa häipyä jo 0,7 × säteellä (`SUN_SOFT`), mutta peittonäytteet otettiin 0,65 × säteeltä (vanhan terävän pallon mukaan). Yksi näyte sekoittui taivaaseen eikä läpäissyt auringon sävytestiä.
- **Ratkaisu:** render.js `RAYS_PK_R` 0,5 (`raysPeek`). Tarkistusrivi v4.34.
- **Muista:** kun kiekon ulkoasua muutetaan, peittonäytteiden on osuttava täysin peittävään ytimeen.

## 182. Horisontissa terävä raja taivaan ja kaukaisen meren välillä (v4.34)
- **Oire:** korkealta auringonlaskua kohti katsoessa meren ja taivaan rajassa näkyy suora viiva.
- **Syy:** auringon hehku lisätään vain taivaskupoliin (`SKY_U`), mutta kaukainen meri ja maa sumuuntuvat pelkkään sumun väriin. Veden ja kupolin raja (veden reuna / kaukotaso) jää näkyviin.
- **Ratkaisu:** render.js `horizonBand`: kameraa seuraava sylinteri (`HZ_R` 450) piirtää kupolin oman värin (samat uniformit) läpinäkyvyydellä 1 horisontin alla veden reunan kulmaan asti (`uE0` = kameran korkeus / `HZ_EDGE`) → 0 (`HZ_DN`), yläpuolella 0. **Piirtojärjestys veden jälkeen** (`renderOrder` −0,5 > veden −1): ensimmäinen versio piirtyi ennen vettä, ja vesi peitti sen kokonaan. Veden alla pois. Kaikilla asetuksilla. Tarkistusrivi v4.34.
- **Muista:** kaukaisen geometrian ja taivaan väri on laskettava samalla kaavalla, tai rajaan tarvitaan liukuva peite.

## 183. Kirkas majakkasäde välähtää esiin (v4.34)
- **Oire:** hautakasan säde ilmestyy kerralla, kun pelaaja tulee 50 m:n päähän; pomosaaliin säde ilmestyy välähtäen.
- **Syy:** ai.js `updateStations` asetti `g.beam.visible` suoraan etäisyysehdolla, state.js `beaconAdd` loi säteen täydellä läpinäkyvyydellä.
- **Ratkaisu:** hautakasa `g.bk` (matkahäivytys `BEAM_FADE_D` m ennen `GRAVE_BEAM_R`:ää + `kExp(BEAM_FADE_IN)`), pomosaalis `B.k` 0 → 1 luonnissa ja ulottuvuudesta palatessa. Tarkistusrivi v4.34.
- **Muista:** kirkas additiivinen kohde, joka kytketään näkyviin etäisyyden tai tilan mukaan, häivytetään aina.

## 184. Häikäisy varjosta aurinkoon tuli myöhässä tai ei lainkaan (v4.34)
- **Oire:** puiden varjosta aurinkoon astuessa kirkastuminen tuli viiveellä (jopa ~0,8 s) tai jäi kokonaan tulematta.
- **Syy:** render.js `glareDark` mittasi vain puuston tiheyttä (ei varjoa), näyte otettiin 0,4 s välein, ja laukaisu odotti eron huippua.
- **Ratkaisu:** varjo auringon suunnassa `glareShade` (latvus `FR_CROWN` / este) × `GLARE_SH_W`, näyte `GLARE_DK_T` 0,1 s, ja varjo → aurinko -siirtymässä (`GLARE.shP` 1 → `sh` 0) välähdys heti. Tarkistusrivi v4.34.
- **Muista:** valon vaihdokseen reagoiva efekti mittaa itse valaistusta (varjo), ei sen välillistä merkkiä (tiheys).

## 185. Uusi kuu piirtyi mustana (v4.34)
- **Oire:** kuu näkyi tummana kiekkona tai sirppinä, yöllä lähes mustana.
- **Syy:** render.js `moonTick` laski sävyn `_mnC.lerp(_mnV,…)`, mutta `_mnV` oli `Vector3` eikä `Color` → `Color.lerp` luki `.r/.g/.b` = undefined → sävy NaN → varjostin antoi mustaa.
- **Ratkaisu:** `_mnV = new THREE.Color()` ja `setRGB`. Hämärässä meret vaalennetaan (`alb` → 0,9 × `uDay`), etteivät ne näytä rei'iltä taivaaseen. Tarkistusrivi v4.34 (sävy äärellinen).
- **Muista:** `Color.lerp`/`copy` vaatii `Color`-olion. Uuden varjostimen sävyuniformi tarkistetaan (`toArray().every(Number.isFinite)`).

## 186. Varjon suunnan vaihto nykäisee ja välähtää kirkkaana (v4.34)
- **Oire:** valonlähteen varjon vaihtuessa (v4.33 ristihäivytys) näkyi kirkas välähdys ja sen jälkeen varjojen äkillinen ilmestyminen.
- **Syy:** (1) varjovalon voimakkuus kävi tasan nollassa → resources.js `shpFire` poisti tulen puuvarjomallit ja rakensi ne vasta myöhemmin. (2) kaukana tulesta (yli 17 m) varjokartta päivittyi vain joka 12.–30. ruutu → uuden lähteen varjot puuttuivat hetken (välähdys) ja ilmestyivät kerralla (nykäisy).
- **Ratkaisu:** environment.js `shxK(0)` vähintään `SHX_MIN`, `shxTick` asettaa siirtymän ajan `shDirty` (varjokartta joka ruutu), `SHX_T` 0,6 s. Tarkistusrivi v4.33 varjo (laajennettu).
- **Muista:** kun varjoa heittävää valoa siirretään tai häivytetään, varjokartta ja varjomallit päivitetään koko siirtymän ajan.

## 187. iPhonen harmaasta palkista ei tullut ilmoitusta (v4.34)
- **Oire:** iPhonessa alas jää harmaa palkki (näkymä ei sovittunut), mutta ohjetta "Näyttö ei täyttynyt kokonaan" ei näy.
- **Syy:** boot.js `fitBad` vertasi v4.06:sta lähtien korjattua kokoa (`rW`/`rH`, joka on aina vähintään näytön kokoinen) ja toimi vain kotinäytöllä.
- **Ratkaisu:** `fitBad` mittaa pelin kankaan todellisen sijainnin (`gb` = alkuperäinen getBoundingClientRect) suhteessa näkyvään alueeseen `fitArea` (kotinäytöllä näytön koko, selaimessa `visualViewport`, ei zoomattuna). Vajaa yli `FIT_TOL` px yli `FIT_SETTLE` ms → `#fitHint`. Tarkistusrivi v4.03 (päivitetty).
- **Muista:** sovitustarkistus mittaa lopputulosta, ei samaa korjattua arvoa, jolla sovitus tehtiin.

## 188. Auringon varjo ei alkanut esineen juuresta – rako esineen ja varjon välissä (v4.35)
- **Oire:** matalalla auringolla pystysuorien esineiden (pelaaja, pöydät, tolpat) varjo alkoi pienen raon päästä esineestä.
- **Syy:** render.js/settings.js `sun.shadow.bias` −0,0006 (−0,00035) oli kiinteä, mutta ortografisen varjokameran bias on normalisoitua syvyyttä: siirtymä metreinä = bias × (far − near). Kun `sc.far` on 260–420 m, siirtymä oli ~15 cm valon suuntaan → varjo "irtosi" juuresta.
- **Ratkaisu:** render.js `sunBiasApply()`: siirtymä metreinä `SUN_B_M` 0,012 + `SUN_B_TX` 0,25 × texel, jaettuna syvyysalueella; näppylöiden esto normaalisiirtymällä `SUN_NB_TX` 1,5 × texel (enintään `SUN_NB_MAX` 0,16 m), joka ei jätä rakoa pystysuoran esineen juureen. Kutsutaan `applyGfx`:ssä ja joka ruutu `shadowSnap`:issa. Tarkistettu esiasetukset 1 (512 px) ja 6 (4096 px): ei näppylöitä. Tarkistusrivi v4.35.
- **Muista:** ortografisen varjon biasia ei kirjoiteta kiinteänä lukuna – se skaalautuu `far − near`:n mukaan. Säädä metreinä ja jaa syvyysalueella.

## 189. Kirjoitusvirheitä pelin teksteissä (v4.35)
- **Oire:** "Kaatoit", "Syttyit tuleen", "Kun syttyt", "E reppussa", "upponut arkku", "Ukonilman ongija", "Hiilos", "ulos päin", "väärinpäin".
- **Ratkaisu:** korjattu muotoon kaadoit, sytyit, sytyt, repussa, uponnut, onkija, hiillos, ulospäin, väärin päin (vain näkyvät tekstit – esine- ja osatunnukset ennallaan). ui.js:n viestisuodatin `^Hiillos leimahti` päivitettiin samalla. Haku tehtiin Voikko-oikoluvulla (`python3-libvoikko`, `voikko-fi`; sanasto + kielioppi kaikille JS-merkkijonoille ja index.html:lle). Tarkistusrivi v4.35.
- **Muista:** jos viestin tekstiä muutetaan, etsi sama teksti myös säännöllisistä lausekkeista (`grep -n "tekstin alku" js/*.js`).

## 190. Puhelimessa selaimen ilmoitus "Saat kohdistimen näkyviin painamalla Esc" jäi ruudulle (v4.36)
- **Oire:** Samsungilla (Chrome) ruudun yläosaan jäi pitkäksi aikaa selaimen hiiren lukituksen ilmoitus.
- **Syy:** input.js `requestLock` pyysi hiiren lukitusta myös mobiilitilassa (tauolta jatko, herääminen, voittoruutu, opastuksen loppu). Kosketusohjauksessa lukitus ei tee mitään (mobile.js pitää `locked` = true), mutta selain näyttää silti ilmoituksen.
- **Ratkaisu:** `requestLock` palaa heti, kun `MOB.on`; `pointerlockchange` ei mobiilissa muuta `locked`-tilaa eikä pysäytä peliä; mobiilitilaan vaihdettaessa vanha lukitus vapautetaan `mobLockOff` (mobile.js), tietokonetilaan palattaessa `locked` = todellinen lukitus. Zoomaus (viewport `user-scalable=no`, css `touch-action`) ja kosketusohjaus ennallaan. Tarkistusrivi v4.36.
- **Muista:** selaimen ominaisuuksia, joista on hyötyä vain hiirellä (lukitus, osoitin), ei pyydetä mobiilitilassa.

## 191. Hakukentän ruksi vain valitsi tekstin eikä tyhjentänyt hakua (v4.37)
- **Virhetunniste:** `igm:hakukenttä:ruksi:1.000` – virallisesti luokiteltu, arkistoitu ja haudattu kunnianosoituksin. Ruksi teki tuhat vuotta töitä pelkkänä koristeena, nyt se vihdoin poistaa jotain. 🫡
- **Oire:** rakennusvalikon (ja repun valmistuksen) hakukentän ruksin painallus maalasi tekstin siniseksi, mutta haku jäi voimaan.
- **Syy:** paneelien aikana hiiri on lukittu ja napsautukset lähetetään virtuaalisen osoittimen (`VC`) keinotekoisina tapahtumina. Selaimen oma hakukentän ruksi (`type=search`) ei reagoi niihin, ja input.js:n mousedown-käsittelijä valitsi kentän tekstin (v1.65).
- **Ratkaisu:** input.js `vcSearchClear(t)`: napsautus hakukentän oikeaan reunaan (`VC_CLR_W` 34 px × HUD-skaala; ruksi on 16–23 px reunasta) tekstin ollessa kentässä tyhjentää arvon ja lähettää `input`-tapahtuman → lista palautuu (rakennusvalikossa Ehdotukset). Muualle napsautus valitsee tekstin kuten ennen. Tarkistusrivi v4.37 (myös rivin perässä oleva `ae.blur`-haara tarkistetaan).
- **Muista:** selaimen omat ohjaimet (hakukentän ruksi, numerokentän nuolet, liukusäädin) eivät toimi VC:n keinotekoisilla tapahtumilla – toteuta toiminto itse (vrt. `SPL`-liukusäädin).

## 192. Hakukenttä jatkoi vanhaa hakua, vaikka kentästä oli napsautettu pois (v4.38)
- **Oire:** rakennusvalikossa ja repussa kentästä pois napsauttamisen jälkeen kirjoitus lisättiin vanhan hakutekstin perään (käyttäjä halusi Å-valikon tavan: uusi kirjoitus alkaa tyhjästä).
- **Syy:** input.js:n "kirjoitus menee suoraan hakukenttään" -ohjaus lisäsi merkin aina loppuun (`el.value+=e.key`).
- **Ratkaisu:** jos hakukenttä ei ole aktiivinen (siitä on napsautettu pois), ensimmäinen merkki korvaa vanhan tekstin (`fresh`); aktiivisessa kentässä kirjoitus jatkuu kuten ennen. Koskee kaikkia hakukenttiä (`#craftSearch`, `#buildSearch`, `#devQ`). Tarkistusrivi v4.38.
- **Muista:** uusi hakukenttä lisätään saman ohjauksen `sf`-taulukkoon, niin se toimii samoin.

## 193. Kiviarkku oli puinen ja ulottuvuuksien arkut avautuivat seinää päin (v4.39)
- **Oire:** rakennettu kiviarkku näytti puuarkulta; ulottuvuuksien umpikujissa osa arkuista oli etupuoli seinää vasten (kansi aukesi "väärään suuntaan"), Routaluolassa noin 60 %.
- **Syy:** pieces.js `case 'arkku'` kutsui aina `makeChest('wood',…)` (ei `def.stone`); dungeons.js loi arkut aina kiertämättä (etupuoli +z), vaikka arkkupaikka on umpikuja, jonka ainoa aukko voi olla mihin suuntaan tahansa. Kiviovien lehti oli `MAT.doorwood`.
- **Ratkaisu:** `makeChest(def.stone?'kivi':'wood',…)` – landmarks.js `st=kind!=='wood'`, riimut vain `'stone'`-arkuissa (kohteiden aarteet). dungeons.js `chestFace(g,ix,iz)` valitsee etupuolen avoimeen naapuriruutuun, seinä selän takana; tasapelissä vanha +z. Törmäyslaatikko vaihtaa x/z-mitat 90° käännössä. story.js kiviröykkiö `ry=π/2−gap`, laatikko käännetyn arkun mukaan. Kiviovien lehti `def.stone?W`.
- **Muista:** uusi arkku: etupuoli (lukko) = paikallinen +z, sarana −z; käännä `rotation.y`:llä kulkusuuntaan ja käännä myös `addBox`-mitat. Tarkistusrivi v4.39.

## 194. Ensimmäisen ongen ilmoitusääni jäi kesken (v4.40)
- **Oire:** "Ensimmäinen onkesi!" -lapun ääni (`eka_onki`) loppui äkisti eikä soinut loppuun.
- **Syy:** `tools/process_sounds.py`:n kalastusprojektin `'act': {'eka_onki', 'koukku_syvalla'}` – `act` tarkoittaa työkalussa **silmukkaa** (`mode == 'act'` → `loop = True`), joten jinglen loppu ristihäivytettiin takaisin alkuun (`acrossfade`) ja häntä katkesi (1,28 s, loppu nousi taas alun voimakkuuteen; raaka 1,6 s).
- **Ratkaisu:** kalastuksen `'act': set()` – molemmat ovat kertaääniä. eka_onki käsiteltiin uudelleen (manifestin merkintä poistettiin, jotta työkalu teki sen uudestaan): 1,49 s, häipyy luonnollisesti −58 dB:iin. koukku_syvalla on vielä paikkamerkki – tulee oikein, kun ääni lisätään. Tarkistusrivi v4.40.
- **Muista:** `act`-joukkoon vain silmukat (syöminen, sydän, hengästys). Kertaäänen (ilmoitus, isku) tiedostokohtainen suodin = `FILT_EV`, ei `act`.

## 195. Mobiilin rakennusosan tietoikkuna sulkeutui vierittäessä (v4.41)
- **Oire:** puhelimella kortin pitkällä painalluksella aukeava tietoikkuna oli valikon korkuinen ja pitkä; kun sitä yritti vierittää, se sulkeutui.
- **Syy:** buildinfo.js:n mobiilikuuntelija sulki ikkunan **mistä tahansa** kosketuksesta (myös ikkunan sisältä). Lisäksi ui.js:n "napsautus paneelin ulkopuolelle sulkee valikon" (`mousedown`) piti `#binfo`a ulkopuolena (se on bodyn lapsi, ei paneelin).
- **Ratkaisu:** puhelimella ikkuna aukeaa ensin vain 3D-kuvan kokoisena (`biCompact`, `binfoMobPlace`) kortin kohdalla. Kosketus ikkunan sisällä ei sulje (`binfoMobIn`), ensimmäinen vieritys avaa sen paneelin korkuiseksi (`binfoMobOpen`, `biOpen`), alhaalla "Lukitse auki" (`BI.pin`, ei häivy; uusi napautus sulkee). Irrotuksen jälkeinen näkyvyys 1,5 → 3 s, sisällä koskettamisen jälkeen 10 s. `#binfo` lisätty ui.js:n poikkeuksiin. Tietokone: `binfoPlace` poistaa mobiililuokat, tekstit ennallaan. Tarkistusrivi v4.41.

## 196. Vieraan liittyminen katkesi heti: "Isäntä sulki yhteyden" (v4.44, kehitysvaiheessa)
- **Oire:** nettest: vieras sai isännältä hyväksynnän (`welcome`), mutta liittyminen päättyi virheeseen "Isäntä sulki yhteyden.".
- **Syy:** PeerJS:n `DataConnection.close()` laukaisee `close`-tapahtuman **heti samassa kutsussa**. Vieras sulki ensimmäisen (tarkistus)yhteyden ennen kuin merkitsi
  vaiheen valmiiksi, joten `close`-käsittelijä luuli isännän katkaisseen yhteyden.
- **Ratkaisu (net.js netConnect):** `done(true,d)` ensin, vasta sitten `c.close()`:
```js
if(d.t==='welcome'){if(!resume){done(true,d);try{c.close();}catch(e){}return;}
```
- **Muista:** PeerJS-yhteyden sulkeminen omasta aloitteesta → merkitse tila (valmis/lopetus) ennen `close()`:a. Testi `tools/nettest.mjs`.
- **Huom. satunnaiset tarkistusrivit:** `tarkistus.mjs`:n "v1.90 pomon kuolema" ja "v4.14 esineet eivät mene seinän läpi" epäonnistuivat kerran kumpikin
  (satunnaisuus, ei muutosten syytä) – sama ajo uudelleen = KAIKKI OK. Aja uudelleen ennen kuin etsit vikaa. Samoin v4.46: "v2.98 F-tarkastelu" (uusi false = ajoitus).

## 197. Vieras putosi pelistä "Yhteys isäntään katkesi" (v4.45, kehitysvaiheessa)
- **Oire:** testissä vieras palasi valikkoon kesken pelin, vaikka yhteys oli kunnossa. Pahimmillaan heti liittymisen jälkeen.
- **Syy:** 1) katkosvahti oli pelin ruutupäivityksessä (`requestAnimationFrame`). Raskaalla koneella ruutu voi ehtiä ennen jonossa odottavia verkkoviestejä,
  ja maailman lataus jumittaa selaimen yli 10 s → viestejä "ei tullut". 2) Taustalla olevassa välilehdessä selain pysäyttää ruutupäivityksen → isäntä
  lakkasi lähettämästä ja vieras katkesi 10 s:ssa. 3) Isäntä pudotti vieraan, joka latasi vielä maailmaa (ei sijainteja).
- **Ratkaisu (net.js):** katkosvahti `netWatch` ajastimessa (1 s, kaksi peräkkäistä havaintoa); oma jumitus yli 2 s ei ole katkos (`gap>2000` → aikaleimat
  nollautuvat); taustalla `setInterval` ajaa `netTick`:iä, ja saapuvaan vastataan heti (`NET_KEEP`); vieraalla latauksen armonaika `NET_LOAD_GRACE` 50 s.
- **Testissä huomattavaa:** latausruudun aikana (`ldBusy()`) peli ohittaa näppäimet tarkoituksella – odota `!ldBusy()` ennen näppäilyä. Playwrightin
  `keyboard.type` syöttää ä/ö-merkit `insertText`:llä, joka raskaassa kuormassa voi korvata kentän sisällön (työkalun ilmiö, ei pelin vika).

## 198. Vieraan putoaminen pelistä latasi koko sivun – puhelimessa "napauta pelataksesi" (v4.45 → korjattu v4.46)
- **Oire:** kun isäntä lopetti tai yhteys katkesi, vieraan sivu latautui uudelleen; puhelimessa näkyi aloitusnappi kuin pelin avauksessa.
- **Syy:** `netGuestEnd` palasi omaan valikkoon `location.reload()`:lla (muistissa oli isännän kartta ja seed). Uudelleenlatauksessa ilman `hmo_pending`-merkkiä
  boot.js näyttää aloitusnapin `#mobGate`.
- **Ratkaisu:** ei uudelleenlatausta. net.js `netGuestEnd` sulkee yhteyden ja asettaa `NET.dirty`; netmenu.js `nmLeave` jäädyttää pelin (`state='netend'`),
  häivyttää mustaan ja avaa päävalikon (`started=false`) + ilmoituksen syystä. Isännän maailma jää muistiin, joten main.js `netDirty()` pakottaa seuraavan
  maailman avauksen uudelleenlatauksella (`switchMap` + `hmo_pending` → ei aloitusnappia).
- **Muista:** moninpelistä poistuminen ei saa koskaan ladata sivua ilman `hmo_pending`-merkkiä. Uusi tila (`netend`) → lisää se äänien hiljennysehtoihin (audio.js).

## 199. Moninpelin vieras: paikallinen järjestelmä pudotti saman tavaran kuin isäntä (v4.47, kehitysvaiheessa)
- **Oire (huomattu koodatessa):** kun isäntä kertoo vieraalle puun kaatuneen, vieraan oma `killNode` → `resinKilled` pudotti pihkapuun kulhon ja narun,
  ja ne lähtivät vieraan pudotuksina isännälle – isäntä oli jo pudottanut samat → tavarat kahteen kertaan. Sama vaara kaatuvan puun saaliissa (`fallTree`).
- **Ratkaisu:** vieraalla isännän tapahtuman toisto ei pudota mitään: `fallTree` (saalis), `resinKilled` (kulho), `damagePiece`, `katTick`, `pickFarTick`
  ohittavat työn ehdolla `typeof netGuest==='function'&&netGuest()`. **Uusi koodi, joka pudottaa tavaraa solmun/rakennuksen muuttuessa → sama ehto.**
- **Testissä huomattavaa:** `msgLog` pitää vain 10 viimeistä ilmoitusta (`msgLog.slice(n)` ei toimi pitkässä testissä) – nettest kerää ilmoitukset omaan
  listaansa (`window.__mc`). Kahden sivun testissä peliaika etenee hitaasti (~0,3 s/s): odota ehtoa (`waitForFunction`), ei kiinteää aikaa.

## 200. Moninpeli: vieraan paikallinen palaminen kumosi isännän muutoksen (v4.47, kehitysvaiheessa)
- **Oire (testi, satunnainen):** isäntä sammutti nuotion, mutta vieraalla se jäi palamaan. Vieraan kosketusikkunassa (`NW_TOUCH`) vieras lähetti
  koko osan tilan joka kerta, kun se muuttui – palava nuotio muuttuu joka ruutu → vieraan vanha polttoainearvo ehti isännälle isännän muutoksen jälkeen.
- **Ratkaisu:** tapahtumamalli. Jatkuvat luvut (`NW_CONT`: palaminen, lämpö, edistyminen, pihkan kertymä …) lasketaan kummallakin koneella itse; viesti
  vain tapahtumasta (`nwKey`: luku 0 ↔ yli 0, tavarat, määrät, ovi). Vieras lähettää koko tilan vain `NW_FWD_T` 0,5 s oman toimintonsa jälkeen; isäntä tasaa
  luvut `NW_SLOW` 10 s välein. **Uusi jatkuvasti muuttuva tallennusluku osaan tai yhteiseen lippuun → lisää sen nimi `NW_CONT`:iin**, muuten se lähettää
  viestin joka tarkistuskierroksella.
- **Toinen osa (testi: taimi ei kadonnut vieraalta):** vieras ohitti isännän päivitykset koko kosketusikkunan ajan (2,5 s), ja isännän uusi muutos tuona
  aikana katosi pysyvästi (isäntä ei lähetä samaa uudestaan). **Ratkaisu:** vieraan muutokset numeroidaan (`q`, `NETW.sq`), isäntä kuittaa heti (`ack`) ennen
  käsittelyä; vieras ohittaa isännän tiedon vain, kunnes kuittaus on tullut (`p._nq`/`NETW.fq` > `NETW.ack`) tai 0,5 s oman toiminnon jälkeen. Yhteys on
  järjestyksessä, joten kuittauksen jälkeen tuleva tieto sisältää vieraan muutoksen.
- **Testissä:** älä aja kahta nettest-ajoa yhtä aikaa (sama portti ja loki) – kaikki menevät sekaisin.

## 201. Moninpeli: kopioitumisen (dupe) mahdollisuudet suljettu (v4.47, kehitysvaiheessa)
- **Löydetty läpikäynnissä (käyttäjä: "ei vahingossakaan kopioita"):** vieras otti rakennuksesta (nuotion ruoka, sato, katiska, savustin, naulakko, pöydän
  pakki) ja kertasaaliista (kuivausteline, uponnut arkku, halkopinon puut, pihkakulho, maassa oleva pakki) omalla tiedollaan → jos isäntä tai toinen vieras
  teki saman samaan aikaan, molemmat saivat tavarat. Taimien ja pakkien koko lista kumosi isännän samanaikaisen muutoksen. Avaimista olisi syntynyt
  toinen kappale (isäntä ei nähnyt vieraan reppua). Vieraan ohittama isännän päivitys saattoi kadota (kosketusikkuna).
- **Ratkaisu:** kirjanpito (MONINPELI.md › Vaihe 2 › Kirjanpito): tapahtuma `netPieceTx`, lunastus `netClaim`/`NW_CL`, listat rivi kerrallaan (`kl`), arvoesineiden
  määrät isännälle (`val`/`netValHeld`), tasaus `rs`. **Uusi tavaraa antava toiminto moninpelissä → varaus, tapahtuma tai lunastus**, ei suoraa muutosta.
- **Huom. tarkistuksessa:** `oddEv('resin')` on nyt `resinGive`-funktiossa (tarkistusrivi v3.89 osoittaa sinne). Rivi v4.14 (esineet seinän läpi, satunnainen
  paikka +60 m) kaatuu joskus satunnaisesti – syy (meren pohja) ja korjaus: kohta 205.
- **nettest-huomiot:** löytöarkkuun `wlLoot` voi lisätä useita rivejä → tyhjennä kaikki paikat (`items.fill(null)`); hahmojen näkymistä odotetaan ehdolla
  (`NP.size`), ei kiinteällä ajalla; paikallaan-mittauksessa yksi `env` sallittu (tuulen voimakkuus vaihtuu 20–45 s välein, kello tasataan 30 s välein).

## 202. Moninpeli: uusi tiedosto ei latautunut – "Identifier 'NETM' has already been declared" (v4.48, kehitysvaiheessa)
- **Oire:** netmobs.js:n lisäämisen jälkeen peli ei käynnistynyt; konsolissa `Identifier 'NETM' has already been declared`.
- **Syy:** skriptit jakavat saman globaalin näkyvyysalueen, ja `const NETM` oli jo netmenu.js:ssä (Moninpeli-näkymä).
- **Ratkaisu:** olio nimettiin `NMOB`:ksi. **Ennen uutta ylimmän tason nimeä:** `grep -n "const NIMI\b\|let NIMI\b\|function NIMI\b" js/*.js`.

## 203. Moninpeli: isännän kuollessa olennot ja maailma pysähtyivät vierailta (v4.48, kehitysvaiheessa)
- **Oire (testi):** isäntä kuoli → vieraan näkemät olennot jäätyivät paikalleen ja kello pysähtyi, kunnes isäntä heräsi.
- **Syy:** `frame()` ajaa `worldStep`/`update`-silmukan vain tilassa `play`; kuolleena (`state==='dead'`) ajettiin pelkkä `deathTick`.
  Yksinpelissä oikein (maailma odottaa), mutta moninpelissä isäntä on koko maailman laskija.
- **Ratkaisu:** `netDeadStep` (netmobs.js) – moninpelissä (vieras, tai isäntä kun muita on mukana) kuollessa maailma jatkuu: olennot, kello, sää, ammukset,
  maassa olevat esineet, työpisteet ja ovet ilman pelaajan omaa liikettä (verkko `netTick` käy aina). Yksinpelissä funktio palaa heti. **Uusi koko maailmaa ajava päivitys `update`-silmukkaan → lisää se myös `netDeadStep`iin.**
- **Testissä:** `playerDie` asettaa tilan `dead` vasta kaatumisanimaation jälkeen → odota ehtoa `state==='dead'`.

## 204. Moninpeli: vieraan omat järjestelmät eivät saa luoda tai tappaa olentoja (v4.48, kehitysvaiheessa)
- **Periaate (vaihe 3):** vieraan olennot ovat isännän nukkeja. Jos vieraan oma koodi synnyttää (`spawner`, vartijat `updateSites`), lyö kuoliaaksi
  (`killMob`) tai sytyttää olennon, tulee kopio-olentoja tai olento kuolee vain toisella koneella.
- **Ratkaisu:** vieraalla `spawner` palaa heti, `updateSites` ei herätä vartijoita, `damageMob` antaa vain palautteen (`netMobPred`, HP ≥ 0,5) ja lähettää
  osuman isännälle (`mh`), `igniteMob` → `mi`, kuolema tulee isännältä (`mk`). Tappajan XP/tilastot omaksi funktioksi `mobKillStats` (killMob), heräämisen
  raivaus `respawnClear` (player.js) – isäntä ajaa sen vieraan puolesta (`rsp`). **Uusi olentoja luova tai poistava koodi → `netGuest()`-ehto tai isännän viesti.**
- **Tarkistusrivit lukevat lähdekoodia:** funktion siirto toiseen funktioon rikkoo rivin (v1.78, v1.97, v2.14, v3.89 päivitetty osoittamaan `respawnClear`,
  `spawnFor`, `mobKillStats`). Kun siirrät koodia, hae `tools/tarkistus.mjs`:stä vanhan funktion nimi.
- **nettest:** luonnollisesti syntynyt olento voi ilmestyä testin olennon viereen – seuraa testiolentoa tunnisteella (`nid`), älä tyypillä.
- **nettest (kerran, heti raskaan tarkistusajon perään):** vieras putosi valikkoon heti liittymisen jälkeen; kaksi uutta ajoa OK. Rivi "näkevät toisensa"
  tulostaa nyt putoamisen syyn (`#netFade .nfS`) – jos toistuu, katso syy ennen kuin epäilet olentoviestejä.

## 205. Tarkistus v4.14 (esineet seinän läpi) kaatui satunnaisesti (v4.48)
- **Oire:** rivi v4.14 antoi joskus "poimittiin seinän läpi" (KORJAUKSET 201: "kaatuu joskus").
- **Syy:** testipaikka oli kiinteästi +60 m pelaajasta; aiempien rivien siirrettyä pelaajaa paikka osui joskus meren pohjaan (y −21,7), jossa pelaaja ui
  ja esineet käyttäytyvät vedessä toisin. Pelin vika ei ollut (sama tulos ilman muutoksia).
- **Toinen syy:** rinteessä seinän takana oleva esine vieri arkun (rivin aiempi vaihe) taakse, ja arkku esti viimeisen poiminnan ("ilman seinää ei poimittu").
- **Ratkaisu:** rivi hakee kuivan paikan (`terrainH > water.position.y + 1`) ja poistaa arkun ennen viimeistä vaihetta; 30 paikkaa kartalla läpäisee. **Uusi tarkistusrivi, joka rakentaa maahan → valitse kuiva paikka.**

## 206. Moninpeli: isäntä ei isännöinyt uudelleen sivun latauksen jälkeen (v4.49, kehitysvaiheessa)
- **Oire (nettest):** "Isännöi" → maailman lataus → huone ei auennut automaattisesti; testi "isäntä isännöi ladatun maailman" kaatui.
- **Syy:** `netHostWhenReady` luki `hmo_nethost`-tiedosta `h&&h.code` – uudessa maailmassa koodi oli vielä tyhjä merkkijono (falsy), joten haara jäi ajamatta.
- **Ratkaisu:** koodi `code||netWorldCode(true)||netCode()` – maailman pysyvä koodi luodaan tarvittaessa. **Tyhjä merkkijono on falsy: tarkista olemassaolo erikseen.**

## 207. Moninpeli: DEV-tilan vaihto pudotti vieraan päävalikkoon (v4.49, kehitysvaiheessa)
- **Oire:** isäntä antoi DEV:n → vieraan sivu latautui, mutta vieras päätyi päävalikkoon eikä liittynyt takaisin.
- **Syy:** ennen uudelleenlatausta yhteys suljettiin → `close`-tapahtuma ajoi `netGuestEnd`:n, joka poisti `hmo_netjoin`-tiedon (liittymistieto latauksen yli).
- **Ratkaisu:** `netDevApply` asettaa `NET.ending=true` ennen `bye`-viestiä ja uudelleenlatausta, jolloin `netGuestEnd` ei siivoa. **Tarkoituksellinen
  uudelleenlataus moninpelissä → `NET.ending=true` ensin.**

## 208. Valikko: riimurivi lagasi hiiren lähellä, pelin aikana valikko raskas (v4.49)
- **Oire:** päävalikon riimurivin (logon alla) päälle vietäessä ruudunpäivitys nyki; pelin aikana avattu valikko söi yhtä paljon kuin peli.
- **Syy:** `:hover` muutti `letter-spacing`-arvoa siirtymällä → koko otsikon asettelu laskettiin joka ruudussa uudelleen. Taukovalikossa 3D-maailma
  piirrettiin joka ruudussa ja logon SVG-animaatiot pyörivät.
- **Ratkaisu:** riimurivi venytetään `text-align:justify` + `text-align-last:justify` (ei letter-spacingiä), ei `transition`/`animation`/hover-muutosta.
  Taukotilassa 3D vain `PAUSE3D_GAP` 200 ms välein (heti `pause3dDirty`: tauon alku, `applyGfx`, silmäpainike), `#menu.inGame:not(.animKeep)` pysäyttää
  logon animaatiot. **Ei koskaan asettelua muuttavia siirtymiä (letter-spacing, width, padding) valikon hover-tiloihin.**

## 209. Moninpeli: "Uusi koodi" jätti vieraalle vanhan koodin (v4.49, kehitysvaiheessa)
- **Oire (nettest):** isäntä vaihtoi koodin, sitten antoi DEV:n → vieras latautui, mutta jäi päävalikkoon (ei liittynyt takaisin).
- **Syy:** vieraan liittymistieto (`hmo_netjoin`) piti vanhaa koodia; vanha osoite suljettiin koodia vaihdettaessa. Uudelleenlataus etsi peliä vanhalla koodilla.
- **Ratkaisu:** `netNewCode` lähettää pelissä oleville `{t:'code'}` → vieras `netGuestCode` päivittää `NET.code`:n ja `hmo_netjoin`-tiedon; `netDevApply`
  käyttää aina `NET.code`:a. **Uusi tieto, jota vieras tarvitsee uudelleenlatauksen jälkeen → päivitä `hmo_netjoin` samalla.**

## 210. Moninpeli: hitaasti latautuva vieras pudotettiin pelistä heti liittymisen jälkeen (v4.50)
- **Oire (nettest, toistuva):** "molemmat näkevät toisensa" kaatui; vieras putosi päävalikkoon "Yhteys katkesi. Syy: Isäntä lopetti pelin." Sama `main`-versiossa
  (ei uusien muutosten vika); oikeallakin hitaalla laitteella mahdollinen. Aiemmat satunnaiset putoamiset (KORJAUKSET 204) olivat todennäköisesti samaa.
- **Syy:** isäntä antaa liittyvälle 50 s armonajan (`g.last = nyt + NET_LOAD_GRACE`), mutta vieraan **ensimmäinen viesti juuri ennen raskasta maailman latausta**
  asetti `g.last = nyt` → armonaika katosi. Lataus kesti ~13 s ilman viestejä → katkosvahti (`netWatch`, 10 s) pudotti vieraan.
- **Ratkaisu:** `netHostData`: `g.last = Math.max(g.last, nyt)`. **Aikaleimaa, jossa on armonaika tulevaisuudessa, ei saa nollata saapuvalla viestillä.**

## 211. Moninpeli: koristeltu panssari ei näkynyt muille (v4.50 → korjattu v4.51)
- **Oire (huomattu koodatessa):** pelaajalla, jonka panssari oli koristeltu (v3.88), muut näkivät hahmon ilman panssaria.
- **Syy:** sijaintiviestin panssari on `armorId` = `'id#koriste'` (state.js `updateGear`), mutta netplayers.js `npTick` haki `ITEMS[st.a]` koko merkkijonolla → ei löytynyt → `buildArmor(F,null)`.
  Lisäksi vaatteen väri ei vaihtunut muilla.
- **Ratkaisu:** `npTick` jakaa `'id#koriste'` → `buildArmor(F,id,koriste)` ja värjää `F.cloth` funktiolla `armorCloth(id)` (state.js, sama kuin omalla hahmolla).
  **Kun oma ulkoasun avain saa lisäosan (`#…`), pura se myös muiden hahmoissa.** Testi: nettest "kilpi, selkäesineet ja koristeltu panssari".

## 212. Moninpeli: vieras pystyi keräämään isännän hautakasan paikallisesti – kopio (v4.47 → korjattu v4.51)
- **Oire (huomattu läpikäynnissä):** tilannekuvassa vieras sai isännän hautakasat sisältöineen; E kasaan antoi tavarat vieraan reppuun, mutta isännän maailmassa
  kasa säilyi → tavarat kahdessa paikassa (KORJAUKSET 201:n kirjanpidon aukko).
- **Ratkaisu:** hautakasat ovat isännän (tunniste `gid`, omistaja `own`), keräys vain omistajalle ja vieraalla isännän kautta (`gvt` → isäntä poistaa → `gvk`).
  netchar.js `netGraveUse` ennen paikallista keräystä (actions.js `interact`). **Jokainen tavaraa sisältävä maailman kohde (arkku, kasa, pakki …) → varaus, tapahtuma,
  lunastus tai isännän anto – ei koskaan paikallista ottoa vieraalla.**

## 213. nettest: isännän kuoleman rivi kaatui ja veti mukanaan seuraavat (v4.51, testi)
- **Oire:** "isännän kuolema ei pysäytä maailmaa" epäonnistui, sen jälkeen "v4.50 aggro" ja pomorivi (TypeError `length` of null) – koko testi keskeytyi.
- **Syy:** rivi odotti kiinteät 1,5 s ja vaati peliajan edenneen 0,3 s; raskaassa testiselaimessa peliaika etenee ~0,3 s/s → raja ylittyi juuri ja juuri tai ei.
  Kun ehto petti, `&&` ohitti `respawn()`-kutsun → isäntä jäi kuolleeksi → seuraavat rivit (kohteena isäntä) kaatuivat. Pelin vika ei ollut.
- **Ratkaisu:** odotus ehtona (`W(h,t=>playTime>t+.3,…,20000)`). **Testissä ei kiinteitä odotuksia peliajan etenemiselle; tilaa palauttava kutsu
  (respawn ym.) ei saa jäädä `&&`-ketjun taakse, jos seuraavat rivit tarvitsevat sitä.**
- **Sama ajo:** "paikallaan"-rivi vaati 0 rakennusviestiä 4 s:ssa, mutta isännän suunniteltu tasaus (`NW_SLOW` 10 s, palava nuotio) osuu ikkunaan ~40 %:ssa → sallitaan 1.

## 214. Moninpeli: taustavälilehdellä (tai jumissa) oleva vieras oli kuolematon (v4.44 → korjattu v4.51)
- **Oire:** isäntä löi vierasta, jonka välilehti oli taustalla (testattu kahdella välilehdellä samassa selaimessa): ei vahinkoa toisesta osumasta alkaen, ei tönäisyä.
- **Syy:** taustalla `requestAnimationFrame` ei kutsu → `updatePlayer` ei aja. `hurtPlayer` asettaa `P.invul=.25`, joka vähenee vain player.js:ssä → jää päälle
  → kaikki seuraavat osumat ohitetaan. Tönäisy (`P.kbx/kbz`) lisätään vasta ruudussa. PvP-suoja `pvProt` vertasi `playTime`a, joka ei kulu taustalla.
- **Ratkaisu:** net.js:n ajastin (250 ms, kun ruutuja ei ole tullut 0,5 s) kutsuu `netBgStep(dt)` (netpvp.js): suoja-ajat kuluvat seinäkellon mukaan ja tönäisy siirtää
  heti koko matkan seinät huomioiden; PvP-suoja `pvNow()` = performance.now. **Uusi pelaajan aikalaskuri, jonka pitää kulua myös taustalla → `netBgStep`iin.**
  Testi: nettest "taustavälilehti" (rAF pysäytetty, kaksi osumaa).


## 215. Koodin jako funktioihin rikkoi tarkistusrivejä ja vanha nettest-rivi vei vieraan luolastoon (v4.52, testi)
- **Oire:** tarkistus.mjs: 5 riviä virheellisiä (alttari, Routaportti, Kalmanvartijan herätys, vaiheen 1 esto, alttarin musiikki) vaikka peli toimi.
  nettest: vaiheen 3 olentorivit epäonnistuivat ("nukke false").
- **Syy:** tarkistusrivit lukevat lähdekoodia `toString()`:llä – kun `useAltar`/`enterDungeon`/`portalUse` jaettiin (`altarWake`/`altarShow`, `dunSpawnAll`,
  `portalCore`), haettu teksti oli eri funktiossa. Vaiheen 2 nettest-rivi kutsui vieraalla `enterDungeon()` odottaen estoa → v4.52:ssa vieras meni oikeasti
  Hautakumpuun, ja ulos syntynyt testisusi oli eri tilassa (ei lähetetä vieraalle).
- **Ratkaisu:** rivit lukevat molemmat funktiot (`String(useAltar)+String(altarWake)`), esto-rivi vain jäljellä oleville estoille, nettest-rivistä `enterDungeon` pois.
  **Kun yksinpelin funktio jaetaan, hae tarkistus.mjs:stä sen nimi ja liitä uusi funktio riviin. Kun esto poistetaan, poista se myös nettestin esto-riveistä.**

## 216. Moninpeli: vieraan puskuroitu tapahtuma hävisi ja vieraan lopetus purki väärin (v4.52, kehityksessä)
- **Oire (löydetty ennen julkaisua):** liittymisen aikana tullut `ndf` (ulottuvuuksien liput) olisi kadonnut; `netStop`in jälkeen isännän ulottuvuudet jäivät ladatuiksi.
- **Syy:** `ndf` laitettiin `NETW.buf`iin, mutta `netWorldDataG` purkaa sen vain omille viesteilleen. `nmReset` ajetaan vasta, kun `NET.mode` on jo `'off'`, joten
  ehto "vain isännällä" ei koskaan täyttynyt.
- **Ratkaisu:** oma puskuri `ND.buf` (purku `ndTick`issä, kun `NETW.ready`); `ndReset` purkaa kaikki `ND.live`-tilat paitsi pelaajan omaa ehdotta.
  **Uusi verkkotiedosto: oma puskuri, ja nollauksessa ei saa luottaa `NET.mode`en.**

## 217. nettest: satunnaiset viat säästä ja pomon iskusta (v4.52, testi)
- **Oire:** välillä "v4.50 tehosteet muille: palaminen" (liekit puuttuivat) tai koko PvP-ketju (vieras kuollut, kuolinsyy Kalmanvartija) epäonnistui.
- **Syy:** maailman sää on satunnainen – sateessa `playerWet()` sammuttaa vieraan tulen heti. Kalmanvartijan maapiikit + maahanisku voivat kaataa vieraan (60 hp),
  eikä rivi herättänyt kuollutta vierasta ennen PvP:tä.
- **Ratkaisu:** palamisrivi korvaa `playerWet`in hetkeksi (palautus heti rivin jälkeen); vieras parannetaan pomon testi-iskujen välissä; ennen PvP-rivejä
  odotetaan kuolintila ja `respawn()` (toimii vain tilassa `'dead'` – kaatumisen aikana kutsu ei tee mitään) + suojan odotus; hautakasarivit hakevat kasan
  tunnisteella (`gid`), koska ylimääräinen kuolema tekee toisen kasan. Kuolema-animaatiorivi hyväksyy tuhkakuoleman (palava vieras → tuhkakasa, ei lammikkoa).
  **Testirivi, joka riippuu säästä tai satunnaisesta osumasta, pakottaa ehdon itse.**

## 218. ONLINE-kirjainten valo katosi hetkessä, eikä animaatio näkynyt käynnistyksessä (v4.52, käyttäjä 16.12.)
- **Oire:** päävalikon tavallisessa ONLINE-animaatiossa (ei `html.olHi`) kirjaimen tullessa syttyvä valo katosi järjestyksessä kerralla, ei häipyen. Pelin käynnistyksessä
  animaatiota ei näkynyt ollenkaan (pausevalikossa näkyi).
- **Syy:** `@keyframes olIn` -avainkohtien `filter`-listat olivat eri muotoa (55 % `blur drop-shadow drop-shadow`, 100 % `drop-shadow drop-shadow`) → selain ei
  liu'uta eri listoja vaan vaihtaa arvon puolivälissä. Käynnistyksessä animaatio pyöri latausruudun alla ja oli päättynyt, kun ruutu häipyi.
- **Ratkaisu:** jokaisessa avainkohdassa sama lista `blur(..) drop-shadow(..) drop-shadow(..)` (alussa läpinäkyvät varjot). Netmenu.js `olReplay`
  (`window.__olReplay`) aloittaa animaatiot alusta (`getAnimations({subtree:true})` → `cancel()` + `play()`), kun käynnistyksen latausruutu häipyy päävalikon päältä (index.html `__ldDone`).
  **CSS-animaation `filter`/`transform`-avainkohdissa aina samat funktiot samassa järjestyksessä.**

## 219. Moninpeli: vieraan rauharuutu täytti maailman arkut omassa kopiossaan (v4.50 → korjattu v4.53)
- **Oire (löytyi vaiheen 6 läpikäynnissä):** kun viimeinen pomo kaatui, vieraan rauharuudun sulkeminen ajoi `peaceRefill`in: tyhjennetyt arkut täyttyivät vieraan
  maailmankopiossa uusilla tavaroilla, joita isännällä ei ollut → arkun sisältö eri pelaajilla, otetut tavarat kopioita (KORJAUKSET 201 kirjanpito).
- **Syy:** `bossVictory`/`winShow`/`peaceRefill` ovat pelaajakohtaisia (ruutu), mutta arkkujen täyttö on maailman muutos.
- **Ratkaisu:** ai.js `peaceRefill`: vieraalla (`netGuest()`) vain ilmoitus ja ääni; täyttö tapahtuu isännällä ja leviää arkkujen tavallisella synkronoinnilla.
  **Kun pelaajan ruutu tai ilmoitus tekee samalla maailmaan muutoksen, erota muutos isännälle (`netGuest()`-ehto).**

## 220. Moninpeli: vieras ei voinut uhrata Kalmanuhreja heti voiton jälkeen (v4.53, kehityksessä)
- **Oire:** vaiheen 6 testissä vieraan Kalmanuhri alttarilla ei tehnyt mitään (ei viestiä, ei kierrosta) loppujakson jälkeen.
- **Syy:** kaatuneen Kalmanvartijan nukke on vieraalla `boss`-muuttujassa koko maatumisen ajan (`mobDeathAnim` → `mobRemove` vasta lopussa). `netCycG` ja isännän
  `cyq` tarkistivat `if(boss)` → pyyntö pysähtyi hiljaa.
- **Ratkaisu:** netend.js tarkistaa elävän pomon `boss&&!boss.dead`. **Moninpelin pomotarkistuksissa aina `!boss.dead`: nukke ja ruumis jäävät hetkeksi.**

## 221. Moninpeli: pomon armosääntö laski vain isännän kaatumiset (v4.50 → korjattu v4.55)
- **Oire:** moninpelissä pomo lakkasi parantumasta vasta, kun isäntä oli kaatunut sille 3 (vartija 5) kertaa; vieraan kaatumisilla ei ollut vaikutusta.
- **Syy:** player.js `playerDie` kasvatti `flags.bossDeaths`:ia omassa selaimessa. Pomoa laskee isäntä (`bossTired` isännän lipuista), joten vieraan laskuri jäi
  hänen omaan kopioonsa eikä vaikuttanut mihinkään.
- **Ratkaisu:** netcoop.js `netBossDeath`: moninpelissä omat kaatumiset `flags.bdMine` (NCH_PF), vieras ilmoittaa isännälle `{t:'bd'}`, isäntä kirjaa
  `flags.bossDP[tyyppi][uid]` ja nostaa `flags.bossDeaths`:n yksinpelin rajaan vasta, kun jokainen paikalla oleva on kaatunut 2 kertaa (käyttäjän sääntö 16.12.).
  **Pomon tai maailman sääntöön vaikuttava pelaajan tapahtuma moninpelissä → isännälle viestinä, ei omaan `flags`-kopioon.**

## 222. Testi: vanha pomorivi oletti kaksi pelaajaa (v4.54, kehityksessä)
- **Oire:** nettestin v4.50-pomorivin kivisadetarkistus epäonnistui (`n` 24, odotettiin 16).
- **Syy:** rivi lisää valepelaajan, mutta oikea vieras on samaan aikaan yhteydessä → pelaajia 3. Myös tarkistus.mjs:n v4.52-koukku `[fireLine,'TP.pos']`
  vanheni, kun `fireLine` sai kohteen parametrina.
- **Ratkaisu:** odotusarvo pelaajamäärästä (`nbPlayers(m,45).length`), koukku `'T=T||TP'`. **Testeissä pelaajamäärä luetaan, ei oleteta kahta.**

## 223. Moninpeli: sankarin laatassa jokainen näki oman nimensä ja tasonsa (v3.88 → korjattu v4.56)
- **Oire:** toisen pelaajan rakentamassa sankarin laatassa luki katsojan oma nimi ja taso.
- **Syy:** pieces.js `heroPlaqueDraw` luki aina paikallisen `pName()`/`playerLevel()`; tieto ei kuulunut rakennukseen.
- **Ratkaisu:** laatan omistaja rakennuksen tietona `p.data.hn/hu/hl` (pieceSaveData), isäntä merkitsee rakentajan ja päivittää tason (netcoop.js `netPlaqOwner`/`netPlaqTick`).
  **Rakennusosan ulkoasu ei saa riippua katsojan paikallisesta tilasta – tieto kuuluu `pieceSaveData`:aan.**

## 224. Moninpeli: toisen vapa näkyi ilman osia ja kala kädessä väärän kokoisena (v4.44 → korjattu v4.56)
- **Oire:** muille näkyi pelkkä vavan runko (ei kelaa, siimaa, kohoa tai viehettä), heitetty koho oli punainen pallo, kalan koko kädessä riippui katsojan omasta kalasta.
- **Syy:** sijaintiviestissä kulki vain käsiesineen tunniste; `makeHeld` luki kalan painon katsojan omasta varusteesta.
- **Ratkaisu:** käsiesineen lisätieto (heldKeyn osa) kohdassa 12, `npHeldMesh` + `tkDressRod`, `makeHeld(id,kgX)`, koho/viehe vavan osista, roikkuva kala kohdassa 13.
  **Kun oma ulkoasu riippuu esineen lisätiedosta (heldKey/offKey), sama tieto muille.**

## 225. Moninpeli: pomon kierroksen lisävoima katosi, kun pelaajamäärä muuttui (v4.55 → korjattu v4.57)
- **Oire:** herätetyn kierroksen pomo (cycScale) menetti lisäterveytensä, kun pelaaja liittyi tai lähti.
- **Syy:** `nbHpScale` tallensi pohjan `m.hpB` kerran; jos jokin muu (cycScale) muutti `maxHp`:tä myöhemmin, seuraava skaalaus laski vanhasta pohjasta.
- **Ratkaisu:** `m.nbHpM` = viimeksi itse asetettu maxHp; jos se ei täsmää, pohja lasketaan uudelleen (`maxHp / nbHpK(vanha n)`).
  **Kun kaksi järjestelmää skaalaa samaa arvoa, kumpikin tunnistaa toisen muutoksen – ei kiinteää pohjaa.**

## 226. Moninpeli: ulottuvuuden olennot eivät uusiutuneet, kun siellä oli vain vieras (v4.52 → korjattu v4.57)
- **Oire:** vieras ulottuvuudessa (isäntä ulkona): kuolleet olennot eivät palanneet jonosta ennen kuin tila ladattiin uudelleen; lähellä olon tarkistus ohitti vieraan.
- **Syy:** dungeons.js `mobRespawnTick` katsoi vain isännän `P.inDun`/`P.realm`/`P.pos`.
- **Ratkaisu:** netdun.js `ndAreaLive(alue)` (isännän lataama tila, `ND.live`) ja `ndAreaNear` (kuka tahansa tilan pelaaja). Yksinpeli ennallaan.
  **Yksinpelin "pelaaja on täällä" -ehdot (P.inDun, P.pos) moninpelissä aina kaikkien pelaajien kautta.**

## 227. Testi: vieraan rakennus yli rakennusetäisyyden ja virveli + kalapakki (v4.56-testit → korjattu v4.57)
- **Oire:** nettest "sankarin laatta" ja "vapa muille" epäonnistuivat, vaikka peli toimi oikein.
- **Syy:** testi rakensi vieraana 21 m päähän (isäntä hylkää yli `NW_BUILD_R` 16 m); virveli vie molemmat kädet, joten kalapakki toiseen käteen riisui vavan.
- **Ratkaisu:** etäisyydet rajan sisään, vapa ja pakki omina riveinään. **Ennen kuin epäilet peliä, tarkista testin oletukset pelin säännöistä (etäisyys, kädet).**

## 228. Muiden pelaajien nuoli kartalla kulki takaperin (v4.54 → korjattu v4.58)
- **Oire:** kartalla toisen pelaajan nuoli osoitti päinvastaiseen suuntaan kuin hän käveli.
- **Syy:** nuolen kärki piirrettiin +y-suuntaan ja kierrettiin lisäksi `+Math.PI`:llä. `P.yaw` = kulkusuunta (sin, cos), kartassa y = z, joten kärki +y ja `rotate(-r)` riittää.
- **Ratkaisu:** `netMapPlayers` `g.rotate(-(s.r||0))`. Oma nuoli `drawPlayerArrow` käyttää kameran kulmaa (kärki −y, `rotate(-camYaw)`) – älä kopioi sitä pelaajan yaw'lle.

## 229. QR-koodin napautus liikautti Moninpeli-näkymän kortteja (v4.57 → korjattu v4.58)
- **Oire:** QR:n vaihto mustavalkoiseksi hyppäytti maailmakortteja.
- **Syy:** napautus kutsui `netMenuRender`ia → koko näkymä `innerHTML`:llä uudelleen (vieritys ja asettelu nollautuivat hetkeksi).
- **Ratkaisu:** pelkkä luokan vaihto (`netQrToggle`) + CSS-siirtymät; `netMenuRender` säilyttää vierityksen (`nmScroller`). Pieni käyttöliittymän tilanvaihto → luokka, ei uudelleenpiirtoa.
  QR-paikannuskulmia ei saa pyöristää liikaa (säde 2,1/7 esti lukemisen, 1,6 toimii) – testaa QR-lukijalla aina ulkoasun muutoksen jälkeen.

## 230. Moninpeli: kaadettu tukki ei hajonnut, vaikka hakkausjäljet näkyivät (v4.47 → korjattu v4.58)
- **Oire:** vieras hakkasi tukkia, lovet näkyivät, mutta tukki ei koskaan hajonnut.
- **Syy:** vieras rakensi tukit itse puun koosta (`spawnLogs`), mutta sai koon tallennuksesta pyöristettynä (0,01); isännällä tarkka arvo. Raja `n.s>1.3`
  → isännällä 2 tukkia, vieraalla 1 (tai eri pituudet). Vieraan lyönti meni avaimella, jonka tukki oli isännällä muualla (yli `NW_REACH`) → ohitettiin.
- **Ratkaisu:** isäntä lähettää tukkien päätepisteet (`{t:'lg+'}`, myös tilannekuvassa); vieras rakentaa ne `logAdd`:lla. Varalla isäntä käyttää vieraan
  lähintä tukkia ja lähettää vieraalle oikeat tukit. **Älä anna vieraan laskea yhteisiä esineitä itse rajojen (>, <) kautta – lähetä tulos.**

## 231. Moninpeli: kaatuva puu vahingoitti olentoja kahdesti (v4.47 → korjattu v4.58)
- **Syy:** vieras toistaa puun kaatumisen (`fallTree(…,true)`) ja `crushPlayer` löi myös vieraan nukkeolentoja → vahinko isännälle `mh`-viestinä isännän oman vahingon päälle.
- **Ratkaisu:** olennot vain `!netGuest()`; oma hahmo lasketaan edelleen jokaisella koneella (puu osuu kaikkiin pelaajiin).

## 232. Ensimmäinen tukin/kiven hajoaminen nyki (varjostinten käännös) (→ korjattu v4.58)
- **Oire:** lagipiikki tukin hajotessa (ensimmäisellä kerralla), varsinkin kun esineitä tippui paljon.
- **Syy:** `logBreak` itse 0,3 ms; ensimmäinen pudotettu esine (kuvakkeen pursotus, MeshStandard + vertexColors + map) ja sirpaleet käänsivät ~10
  varjostinohjelmaa (myös varjopassi) kesken pelin.
- **Ratkaisu:** `ldWarmSprites` lisää latauksessa näkymättömän pienet pudotukset ja sirpaleen → `renderer.compile` + render. Tukki pudottaa enintään 3 pinoa.
  Mittaa: `renderer.info.programs.length` ennen/jälkeen (uusi ohjelma kesken pelin = piikki).

## 233. Moninpeli: isoon maailmaan ei päässyt liittymään – "Isäntä sulki yhteyden" (v4.44 → korjattu v4.58)
- **Oire:** vieras putoaa heti liittymisen (tai DEV-uudelleenlatauksen) jälkeen, isännällä "X liittyi peliin" ja heti pois.
- **Syy:** PeerJS:n JSON-sarjallistus hylkää viestin, jonka UTF-8-koko ≥ 16 300 tavua (`MessageToBig` → yhteyden `error` → `netHostDrop 'lost'`).
  Tilannekuvan pala oli 16 000 merkkiä, mutta uudelleen sarjallistettuna jokainen `"` → `\"` ja ääkköset 2 tavua → yli rajan, kun maailma kasvoi.
- **Ratkaisu:** `netSend` lähettää yli `NET_BG_LIM` (4000) merkin viestin paloina `{t:'bg',k,i,n,s}` (4000 merkkiä: pahin 3 t/merkki alle rajan);
  jokainen vastaanotto (`netHostConn` r/u, `netConnect` r/u) kulkee `netBig(c,d)`:n kautta. Älä lähetä `c.send`:llä suoraan.
  Testi: nettest DEV-rivi (`flags.__iso` iso ääkkösteksti), tarkistus v4.58 (kokoaminen).

## 234. Moninpeli: valo nytkähti ja vieras jäi ajassa jälkeen (v4.47 → korjattu v4.59)
- **Oire:** valoisuus hyppäsi vieraalla välillä; selaimen jumin (5–10 s) tai alle 10 FPS:n jälkeen vieraan päivä oli jäljessä jopa 30 s.
- **Syy:** isäntä lähetti ajan 30 s välein (3 desimaalia = 0,7 s) ja vieras hyppäsi siihen, kun ero > 0,5 s. Pelin kello kulkee `worldStep`:n rajatulla dt:llä
  (≤ 0,1 s/ruutu), joten jumi tai hidas kone jättää kellon jälkeen.
- **Ratkaisu:** `{t:'tk',T,ts,lk,hs}` 4 s välein; vieras: viive = pienin (vastaanotto − `hs`), tahti = kulmakerroin `NW_T_WIN` 24 s:n ikkunasta isännän kellolla
  (kahden leiman väli heilui hitaalla isännällä), ennuste `nwClockG` joka ruutu ja
  ero kiritään liukuen (`NW_T_TAU`); heti vain unessa/keskiyöllä/`j`. **Älä aseta `dayT`:tä vieraalla suoraan verkosta – käytä `nwTkApply`.**

## 235. Moninpeli: äänet kahdesti (v4.52 → korjattu v4.59)
- **Oire:** vieraan kirveenisku kuului isännällä kahdesti, puun kaatuminen kummallakin kahdesti, rakentaminen kahdesti.
- **Syy:** `plSnd` lähettää pelaajan äänen muille (`netSndOut`); lisäksi (a) isäntä soitti saman äänen käsitellessään vieraan pyynnön ja (b) maailman
  tapahtuma, jonka jokainen kone toistaa itse (puu kaatuu), lähetettiin vielä toisille.
- **Ratkaisu:** maailman tapahtuman ääni `{loc:1}` (ei lähetetä); isännän pyyntökäsittely ei soita pelaajan toimintaääntä; verkosta tulleen maailman toiston
  äänet eivät lähde (`NET.rx`), paitsi oma toiminto `{tx:1}`. Uusi maailman tapahtuman ääni → `loc:1`. Testi: nettest "v4.59 äänet".

## 236. Moninpeli: latausnäyttö ja "lataus valmis" kahdesti liittyessä (v4.44 → korjattu v4.59)
- **Syy:** sivun latauksen näyttö valmistui (ääni) ja `netGuestResume` + `saveLoad` avasivat uuden latausnäytön (toinen ääni).
- **Ratkaisu:** vierasliittymisessä (`hmo_pending` 'net') `__ldNet` jättää käynnistyksen näytön auki; `ldShowOnce` jatkaa avointa näyttöä, `__ldDone` kerran.
  Epäonnistuessa näyttö suljetaan (`nmLeave`, tai `__ldDone` jos yhteystietoa ei ole). Testi: nettest DEV-uudelleenlatausrivi (laskee näytöt ja äänet).

## 237. Moninpeli: hidas isäntä (alle 10 FPS) hidasti koko maailman kaikilta (v4.44 → korjattu v4.59)
- **Syy:** `frame` rajasi ruudun maailma-askeleen `WSTEP_MAX` 0,1 s:iin (yksinpelin jumisuoja). Isäntä laskee maailman, joten 5 FPS:llä (0,2 s/ruutu)
  kello, olennot ja uusiutuminen kulkivat puolinopeudella – myös vierailla, joiden aika seuraa isäntää. Lisäksi aikaleima otettiin ennen ruudun askelta → vieras ~2 s edellä.
- **Ratkaisu:** moninpelissä `wstepMax()` = `WSTEP_MAX_NET` 0,25 s (askel jaetaan osa-askeliin `WSPD_STEP`, fysiikka pysyy samana); yksinpeli ennallaan.
  Leiman kello `nwHs` vähentää edellisen ruudun askeleen (`NETW.hsLag`). Uusi `Math.min(…,raw)`-maailma-askel → käytä `wstepMax()`.
- **Testi:** `tools/netfps.mjs` (isäntä 5 FPS: maailman tahti 1,00, vieraan ero < 1 s) ja tarkistus.mjs v4.59-rivi.

## 238. Mobiili: kääntölukituksella näkymä kääntyi 180°, kun vaakapuhelimen yläreunaa kallisti itseä kohti (v3.60 → korjattu v4.60)
- **Syy:** pystylukituksella puoli (`ROT.pref`) luettiin `deviceorientation`-tapahtuman gammasta. Gamma on vain −90…90°: kun vaakaan pidetty puhelin
  ohittaa pystyn (yläreuna itseä kohti), gamma vaihtaa etumerkkiä ja beta hyppää 180° → 350 ms:n jälkeen näkymä kääntyi toisin päin.
- **Ratkaisu:** boot.js `rotSide(e)` = painovoiman sivukomponentti näytön tasossa `cos(beta)·sin(gamma)` (jatkuva), päätös vain kun |x| ≥ `ROT_GX_MIN`
  ja ≥ `ROT_GX_DOM` × pituussuunta `|sin(beta)|`; muuten puoli pysyy. **Älä lue suuntaa pelkästä gammasta tai betasta.**
- **Testi:** tarkistus.mjs v4.60-rivi (sama asento pystyn molemmin puolin → sama puoli).
## 239. Varmuuskopion lataus koodista korvasi viimeksi pelatun maailman kysymättä (vanha tallennuskoodi → korjattu v4.61)
- **Syy:** "Lataa koodista" kirjoitti koodin suoraan nykyiseen paikkaan; nimi, lista (yksin/moninpeli) ja tieto samasta maailmasta puuttuivat koodista, eikä auki olevaa peliä tallennettu.
- **Ratkaisu:** save.js `bkMake` = `{bk,m,s}` (meta mukana), `bkImport` kysyy aina: Jatka tätä maailmaa (sama `flags.wid` → sama paikka) / Tuo kopiona / Peruuta, uudempi
  laitteella → varmistus, täysi lista → korvattavan valinta, auki oleva peli → Tallenna ja avaa / Älä tallenna. Lataus `bkLoading` estää välitallennuksen.
  **Uusi tuontitapa → aina `bkImport`, ei suoraa `localStorage.setItem`ia.**
- **Testi:** `tools/bktest.mjs` (yksinpeli), tarkistus v4.61.
## 240. Vieras sai isännän maailman tallennuskoodin (moninpeli v4.44 → korjattu v4.61)
- **Syy:** Asetukset › Tallennus teki koodin pelissä olevasta tilasta myös vieraalla, joka näki koko isännän maailman.
- **Ratkaisu:** `bkMake` palauttaa vieraalla `null`, sivu näyttää selityksen; varmuuskopion saa vain isännän antamalla oikeudella (`NCHR[uid].bk`, `bkq` → isäntä tekee koodin).
- **Testi:** `tools/bktest.mjs` (moninpeli).
## 241. Toisen laitteen pelaaja sai toisen hahmon pelkällä nimellä (v4.53 → korjattu v4.61)
- **Syy:** `ncKeepTake` etsi pudonneen hahmon myös nimellä, joten kuka tahansa samalla nimellä liittyvä sai hahmon; vieraan hahmo oli vain hänen omassa selaimessaan.
- **Ratkaisu:** hahmo vain tunnisteella (`hmo_uid`) tai siirtokoodilla (`nchrTcNew`/`nchrTcFind`/`nchrMove`, kertakäyttöinen 24 h); isännän rekisteri `NCHR` tallentaa
  kaikkien hahmot maailmaan ja ratkaisee liittyessä. Nimi yksilöllinen samanaikaisesti (hello-kielto `name`, nimen vaihto `x:1`).
- **Testi:** nettest v4.53/v4.61-rivit, `tools/bktest.mjs`.
## 242. Moninpeli: toisen pelaajan ruumis siirtyi puoliväliin, kun hän heräsi (v4.52 → korjattu v4.62)
- **Syy:** netplayers.js `npTick` interpoloi paikan viimeisen kuolleen ja ensimmäisen elävän tilan välillä; elävään vaihdettaessa ruumis kloonattiin liukuman kohdalta.
- **Ratkaisu:** kun liput eroavat kuoleman osalta (`f&16`) tai siirto > `NP_SNAP_D`, ei interpolointia (k = 0/1). **Uusi teleporttityyppinen tila → sama sääntö.**
## 243. Moninpeli: taustalla (välilehti / lukittu puhelin) olevaan osumat menivät huonosti läpi ja kuolema näkyi vasta palatessa (v4.44 → korjattu v4.62)
- **Syy:** taustalla vieraan peli ajaa ajastinta ~1/s tai ei ollenkaan: viestin osumat käsiteltiin ryöppynä ja `P.invul` (0,25 s) söi ne, tönäisyt nykivät, kuolema vasta ruudun palatessa.
- **Ratkaisu:** poissa-tila (netcoop.js `NAW`): isäntä laskee poissa olevan vahingon ja kuoleman ja näyttää ne muille heti; vieras saa tuloksen palatessa (`awr`).
  **Uusi isännältä vieraaseen kohdistuva vahinko → tarkista `nawAway(id)` ja käytä `nawHit`.**
## 244. Asetusten "oletus"-merkki ei lähtenyt, kun liukuria liikutti (→ korjattu v4.62)
- **Syy:** merkki piirrettiin vain sivun piirrossa; pelin omat liukurit (`bindSld`) eivät piirrä sivua uudelleen.
- **Ratkaisu:** `defTagH(k)` (merkki `data-dk`) + `defTagSync()` liukurin `onInput`:ssa ja asetusten input/change-tapahtumissa.

## 245. Pystyssä pidetyllä puhelimella ei ilmoitusta vaaka-asennosta (→ lisätty v4.62)
- **Syy:** pystyssä peli vain kierrettiin vaakaan (ROT), joten pelaaja ei tiennyt, että puhelin kuuluu kääntää.
- **Ratkaisu:** boot.js `portCheck` (kutsutaan `fitCheck`:stä): `rHraw()>rWraw()` → `#portHint`. Anturi (`deviceorientation`, 2,5 s tuore) ohittaa kääntölukituksen tapauksessa.
  **Ilmoitus lisätään `documentElement`iin, ei bodyyn** – body on pystyssä kierretty 90°. `#fitHint` ei näy samaan aikaan (`!PORT.on`).

## 246. Puhelimen ONLINE-intro piirsi violetin viivan (→ korjattu v4.63)
- **Syy:** iOS WebKit ei leikkaa `background-clip:text`-kirjainta oikein 3D-käännön (rotateX + perspective) ja animoidun blur/drop-shadow-suotimen aikana.
- **Ratkaisu:** puhelimella (`html.mob`/`html.mobB`) sisääntulo `olInM` (vain 2D transform + opacity), ei suotimia eikä will-changea. **Älä lisää gradienttitekstille 3D-käännöstä tai animoitua suodinta puhelimella.**

## 247. Toisen pelaajan pää jäi kuoleman jälkeen yläviistoon (→ korjattu v4.63)
- **Syy:** `npDeathStep` kääntää pään −0,3 rad; `npAnim` ei aseta päätä, eikä `npDeathEnd` palauttanut sitä.
- **Ratkaisu:** `npLife` (netplayers.js) asettaa pään joka ruutu perusasentoon (kyykyssä −0,12) pehmeästi. **Uusi nuken asento → palauta se `npLife`ssa tai `npDeathEnd`issä.**

## 248. Palavan olennon valo jäi maahan (→ korjattu v4.63)
- **Syy:** `igniteMob` lisää valon `m.fireLight` (`on:()=>true`). Kuollessa se poistettiin vain, jos liekkimalli `m.fireFx` oli olemassa, eikä `mobRemove` poistanut sitä
  lainkaan → olento katosi (alueelta lähtiessä, moninpelin nukke kaukana) ja valo jäi paikalleen.
- **Ratkaisu:** `mobRemove` kutsuu `stopBurn`ia, kuollessa `fireFx||fireLight`, ja valon `on` = `!m.dead&&mobs.includes(m)`. **Uusi olentoon sidottu valo → `on`-ehto olennon elossaoloon ja poisto `mobRemove`ssa.**

## 249. Toisen pelaajan kuolinlammikko jäi maahan pysyvästi (→ korjattu v4.63)
- **Syy:** `bloodPool` tekee lammikon, jonka `life` on 1e9 – se häipyy vain ruumiin mukana (`corpses`, `fk`). `npDeathEnd(o,true)` (kuollut pelaaja lähti) ja herääminen
  hahmon ollessa piilossa eivät luoneet ruumista → lammikko jäi ikuisesti. Ruumiiden enimmäismäärän ylitys poisti lammikon 0,5 s:ssa (välähdys).
- **Ratkaisu:** `poolRelease(sp,T)` (effects.js) häivyttää tasaisesti (`foT`/`fo0`, `POOL_REL_T` 6 s); netplayers.js `npDeathEnd` ja oma `endPlayerDeath` kutsuvat sitä,
  kun lammikko ei siirry ruumiille, `corpseRemove` 2,5 s. **Uusi `life:1e9`-läikkä → aina omistaja (ruumis) tai `poolRelease`.**

## 250. Muokatun maan ympärillä sinertävä viiva (→ korjattu v4.65)
- **Syy:** laikun 1 m reunakärjet ja karkean maaston 2–8 m reunat eivät osu samaan korkeuteen → raosta näkyi taivaan väri.
- **Ratkaisu:** laikun ympärille kapea helma (`aSk`), joka varjostetaan reunakärjen normaalilla. **Uusi tarkempi laikku karkean maaston päälle → aina helma.**

## 251. Olennon loikka jäi vajaaksi (→ korjattu v4.65)
- **Syy:** helpon alun hidastus (`easyK`) kerrottiin myös loikan nopeuteen, jolloin karhu ei ylettynyt pelaajaan.
- **Ratkaisu:** `moveMob`: `if(spd>0&&!m.lunge)spd*=easyK(m)`. **Nopeuskerroin ei saa koskea ajoitettuun loikkaan.**

## 252. Uudet mallit liian raskaita (→ korjattu v4.65)
- **Syy:** arkut, saavi ja kirstu tehtiin satojen kolmioiden malleina (käyttäjä: "rasittaa liikaa").
- **Ratkaisu:** laatikoita ja kartioita, `packG` yhdistää saman materiaalin osat. tarkistus.mjs vertaa kolmiomääriä. **Tarkat mallit vain Mega-grafiikkaan (mega.js).**

## 253. Valikon rivit hyppivät avatessa (→ korjattu v4.65)
- **Syy:** tilateksti ja avautuva kohta työnsivät syöteruutuja; vierityspalkki kavensi sisältöä.
- **Ratkaisu:** tilateksti otsikkoriville (`#netSt`), lisäkohta kelluvana (`.netPop`), `scrollbar-gutter:stable`. Avautuva osio aina alaspäin.

## 254. Geometrian vaihto kaataa mallikoodin tai muuttaa pelattavuutta (huomio v4.65)
- **Syy:** models.js lukee `geometry.parameters` (hiukset, haarniska) ja rakentaminen käyttää säteitä rakennusten geometriaan.
- **Ratkaisu:** mega.js kopioi `parameters`-kentän ja `Mesh.raycast` käyttää alkuperäistä geometriaa (`MG_BACK`). **Näkyvän geometrian vaihto → säteet aina alkuperäisestä.**

## 255. Materiaalin varjostinmuutos katoaa (huomio v4.65)
- **Syy:** kaksi ominaisuutta asettaa saman materiaalin `onBeforeCompile`n; oletusavain on funktion teksti, joten kaksi eri käärettä samalla tekstillä saa saman ohjelman.
- **Ratkaisu:** aina `matHook(m,tunniste,lisäys)` (surftex.js): alkuperäinen ajetaan ensin ja tunniste menee `customProgramCacheKey`iin. Testeissä `matSrc(m)`.

## 256. Vieras ei saa arkkuja auki: "Isäntä ei vastannut" (→ korjattu v4.65)
- **Syy:** uusi ulkoasuviesti käytti nimeä `lk`, joka oli jo rakennusosien varausviesti (networld.js). net.js käsitteli sen ensin, joten varaus ei koskaan mennyt perille.
- **Ratkaisu:** ulkoasu on `{t:'look'}`. tarkistus.mjs v4.65 vertaa net.js:n käsittelemiä viestinimiä muiden tiedostojen nimiin. **Uusi viesti → tarkista ensin `grep "'nimi'" js/net*.js`.**

## 257. Mega-grafiikka muutti pääosuman aluetta (→ korjattu v4.67)
- **Syy:** `headShot` mittasi pään näkyvästä mallista (`Box3.setFromObject`), ja Mega-mallit ovat hieman eri kokoisia (enimmillään 14,5 mm). Yhdistetyt kivet (`mergeStatics`) ottivat tähtäyssäteen Mega-mallista.
- **Ratkaisu:** pään alue talteen olennon syntyessä `headParts`/`headBox` (state.js), `Box3.expandByObject` käyttää alkuperäistä geometriaa (mega.js `MG_BACK`), yhdistetyn meshin `raycast` pois. Tarkistus `tools/megatest.mjs`.
- **Mittausvinkki:** kahden ajon vertailu vaatii siemennetyn `Math.random`in, pysäytetyn pääsilmukan ja omat satunnaisluvut three.js:lle (UUID:t kuluttavat samoja lukuja, jolloin vain arpajärjestys vaihtuu).

## 258. Selkäesineet menivät toistensa läpi ja sojottivat taaksepäin (→ korjattu v4.67)
- **Syy:** jokaisella esineellä oli käsin annettu paikka; terän leveä puoli oli kohti selkää (kuokka, lapio), ja vasara oli samassa kohdassa kuin varret, kilpi ja vyöpussi.
- **Ratkaisu:** `backBuild` mittaa esineen (`put`) ja pinoaa ne järjestyksessä (v4.68: kilpi sisimpänä, KORJAUKSET 260); `backPose` antaa vain suunnan (y:n z-osa 0 = terä litteänä; miekalla lappeen suunta on toinen). Tarkistusrivi käy läpi kaikki yhdistelmät.
- Uusi ase, kilpi tai haarniska: ei omia lukuja, vain `ARMOR_BACK` (selän ulkonema) uudelle haarniskalle.

## 259. Yön arvonta kaatui isännällä, pelottava eläin jäi tulematta (→ korjattu v4.68)
- **Syy:** `nsMiss` = `M&&M[u]|0`. `|` sitoo tiukemmin kuin `&&`, joten ilman taulua `flags.nmiss` tulos on `undefined` → `Math.max` antaa `NaN` → ehdokaslista tyhjä → virhe. Silmukan kiinniotto piilotti sen, ja nettest laski vain käsittelemättömät virheet.
- **Ratkaisu:** `(M&&M[u])|0` (myös mobrules.js `tiredGet`). nettest.mjs hylkää nyt myös konsoliin tulostetut virheet. **Kirjoita aina sulut: `(a&&a[b])|0`.**

## 260. Rako kilven ja selän välissä (→ korjattu v4.68)
- **Syy:** pitkä esine oli kilven alla, hihna kulki kilven ja kehon välissä ja kilpi nojasi kiinteällä kallistuksella vyötaskuun: rako 4–8 cm (keihäällä enemmän).
- **Ratkaisu:** järjestys keho → kilpi → pitkä esine tai jousi kilven päällä kohoumapallon vieressä (`BACK_OFF`, `BACK_OFF_B`, `sy`). Kilven etäisyys ja kallistus mitattu jokaiselle haarniskalle (`ARMOR_BACK.sh`), kilven kohdalta hihna pois (`SH_BACK`).
- Uusi haarniska → mittaa selkä säteillä ja lisää `sh:[kallistus,etäisyys]`; tarkistusrivi v4.68 mittaa raon.

## 261. Toisella päällekytkennällä pinnat jäivät piirtymättä (→ korjattu v4.69)
- **Oire:** Mega-tekstuurit pois ja takaisin → maasto katosi tai kuviot puuttuivat; konsolissa `GL 1282`, "Two textures of different types use the same sampler location".
- **Syy:** three.js r128 muistaa materiaalin vanhat varjostimet, mutta ei kutsu `onBeforeCompile`a uudelleen → uudet uniformit (`tMg`) jäivät ilman arvoa ja kaksi eri tyyppistä tekstuuria osui samaan paikkaan.
- **Ratkaisu:** `matHook`in lisäys ja poisto kutsuvat `m.dispose()` (surftex.js). **Kun `onBeforeCompile` vaihtuu, `needsUpdate` ei riitä – vapauta materiaali.** Testi: `osatesti.mjs mega` (`gl.getError`).

## 262. Ruostunut avain kaatoi pelin pudotettaessa (→ korjattu v4.69)
- **Syy:** `keyMesh` tunsi vain kolme avainta; onkiminen lisäsi neljännen. **Ratkaisu:** oletusväri. Uusi avain → väri `keyMesh`iin. Testi: `osatesti.mjs esineet` käy läpi jokaisen esineen.

## 263. Kuvion reunassa näkyi sauma (→ korjattu v4.69)
- **Syy:** solukohinan satunnaissiirto otettiin eri ruudusta kuin jakso → reunat eivät jatkuneet. **Ratkaisu:** siirretty näyte saman jakson läpi `at(cx+31,cy+17,p,p)` (mega.js).

## 264. Hahmon rinta näytti selältä, sahalaitaa kainalossa (→ korjattu online 2.0)
- **Syy:** vartalon rivi oli sama edessä ja takana, ja syvyys pieneni jo rinnan alta ylöspäin. Kainalossa rivien leveys hyppäsi, jolloin kulmikas varjostus teki kolmioista tummia piikkejä.
- **Ratkaisu:** etu- ja takapuolelle omat syvyydet (`skRows`, `skFrontZ`/`skBackZ`), 8 riviä, samat pystylinjat joka rivillä ja lävistäjät peilikuvina. Pinta pysyy litteänä ja kulmikkaana (käyttäjä hylkäsi pehmeän varjostuksen).
- Uusi osa rinnan päälle: `skFollow` asettaa sen pinnalle. Uusi nauha tai hihna: `skBand`/`skB` (ei suoria laatikoita – ne jäivät kesken tai upposivat).

## 265. Kirves ja hakku kävivät kehon ja pään läpi ensimmäisessä iskussa (→ korjattu online 2.0)
- **Syy:** kun edellistä iskua ei ollut, nosto alkoi suoraan avainasennosta: käsi ja varsi hyppäsivät perille 0,05 sekunnissa kehon läpi. Jatkuvassa hakkuussa vikaa ei ollut.
- **Ratkaisu:** `P._chS` täytetään lepoasennosta (`chopRestLive`, `first`), ja varsi kiertää etukautta kaarena (player.js). Uusi kahden käden liike → aloita aina kädessä olevasta asennosta.

## 266. Muiden pelaajien pää kiertyi taakse, liike toistui kahdesti (→ korjattu online 2.0)
- **Syy 1:** `head.rotation.x -= …` pehmennetyn arvon päälle joka ruudulla → kallistus kertyi. **Ratkaisu:** `wpSave`/`wpRestore` tallentaa ja palauttaa myös pään; kaikki lisäasennot niiden väliin.
- **Syy 2:** tilan lippu on päällä vielä viiveen verran liikkeen loputtua → sama liike alkoi alusta. **Ratkaisu:** liike alkaa vain, kun vuorobitti (`TURN_BIT`) tai lyönnin puoli (`SIDE_BIT`) vaihtuu.
- **Syy 3:** alle 5 FPS:n laitteella lyhyt liike alkoi ja loppui kahden ruudun välissä eikä näkynyt. **Ratkaisu:** liikkeen alku poimitaan tilaviestistä sen saapuessa (`npWorkEv` npStatessa), ja lähettäjä pitää lipun ainakin yhdessä viestissä (`P.workS`).
- Testi: oma ja nukke rinnakkain samasta tilavirrasta (tarkistusrivi "online 2.0 työliikkeet") ja oikean yhteyden yli (nettest "online 2.0 animaatiot").

## 267. Giga-grafiikan vaakaraidat maassa ja efektien rae (→ korjattu online 2.0)
- **Syy:** varjostuksen näytepiste osui puolikkaan tarkkuuden pikselien väliin → raidat. Tarkennuksen sumennus kiersi näytteitä satunnaisesti → rae. **Ratkaisu:** näyte kohdistetaan pikselin keskelle (`pos()` mega.js); sumennuksessa kiinteä kierre + tasoituskierros `dof2` (shaderfx.js).

## 268. Nauhan pinta näkyi vain reunasta (→ korjattu online 2.0)
- **Syy:** `skBand`-kolmioiden kiertosuunta oli väärä, joten pinta oli sisäänpäin. **Ratkaisu:** järjestys vaihdettu. Uusi oma geometria → katso edestä ja takaa ennen jatkoa.

## 269. Äänipätkä alkoi väärästä kohdasta (hytinä 3/5 lyhyt, palaminen äänetön) (→ korjattu online 2.0)
- **Syy:** ffmpegin `-ss` tiedoston jälkeen leikkaa vasta suodinten jälkeen. `silenceremove` oli jo poistanut alun hiljaisuuden, joten kaikki kohdat siirtyivät sen verran (0,5–1 s).
- **Ratkaisu:** `-ss` ja `-t` ennen `-i`:tä (process_sounds.py). Merkki viasta: pätkän vahvistus yli +20 dB. Muut vanhat pätkät (askeleet, kaiverrus, kalan pomppu) ovat ennallaan, koska käyttäjä on hyväksynyt ne; uudelleen käsiteltäessä kohdat muuttuvat.

## 270. Kädet aukesivat kävellessä sivulle jopa 67° (→ korjattu v4.70)
- **Syy:** `backLive` lisäsi joka ruutu 0,3 rad käden sivukulmaan (selässä olevan kilven kierto), mutta oman hahmon kulma ei nollaudu ruutujen välillä vaan pehmenee → lisäys kertyi,
  ja määrä riippui ruutunopeudesta. **Ratkaisu:** lisäys tavoitekulmaan (`tLz`/`tRz`, `armOut`), ei valmiiseen kulmaan. Uusi asennon lisäys → aina tavoitteeseen tai palautus ennen pehmennystä.

## 271. Avattu arkku oli latauksen jälkeen kiinni (→ korjattu v4.70)
- **Syy:** kannen asento asetettiin vain avaushetkellä; `RUIN_CH` oli tyhjä eikä kohteiden arkkuja palautettu ollenkaan. **Ratkaisu:** asento lasketaan aina sisällöstä (`lidStage`), ei tapahtumasta.

## 272. Intron kamera kääntyi oudosti ennen hahmoa (→ korjattu v4.71)
- **Syy:** yläkameran suunta arvottiin, ja syöksy oli suora viiva + asentojen `slerp`. Slerp kahden alaspäin katsovan asennon välillä kallistaa horisonttia, ja käännös saattoi olla puoli kierrosta.
- **Ratkaisu:** reitti pallokoordinaateissa hahmon ympäri ja `lookAt` (`introPos`). Kameran siirtymä kahden katselukulman välillä → aina suunta ja korkeuskulma erikseen, ei `slerp`iä.

## 273. Pilvissä keltaisia pisteitä puhelimella (→ korjattu v4.71)
- **Syy (todennäköinen):** pilvien sävy oli `(t, t, t·1,02…1,03)` → sininen yli 1:n. Osa näytönohjaimista ei leikkaa ylitystä, vaan arvo pyörähtää nollan puolelle → kirkkain kohta keltainen. Tietokoneella ei näy.
- **Ratkaisu:** sävy jaetaan niin, ettei mikään kanava ylitä 1:tä (`t·.97, t·.97, t`), ja tekstuuri `cloudTexClean` (sininen ≥ punainen ja vihreä). **Sääntö:** materiaalin väri aina 0…1.

## 274. Koivun runko tunnistetaan sävyerosta, ei tarkasta väristä (v4.71)
- `mergeParts` arpoo osan kirkkautta (sama lisä joka kanavaan) → `distance(color, vakio)` ei osu. Vertaa kanavien eroja (r−g, r−b).

## 275. Giga-grafiikassa puut, kivet ja rakennukset katosivat (→ korjattu v4.71)
- **Syy:** varjostimen koodi kootaan palasista (`mgInj`), ja `#endif` jäi samalle riville seuraavan palan `}`-merkin kanssa → `#endif}` ei käänny → kaikki sen lajin kohteet jäävät piirtämättä. Maa, ruoho ja hahmo näkyivät, joten vika näytti hitaalta piirrolta.
- **Ratkaisu:** rivinvaihto `#endif`in jälkeen. **Sääntö:** esikääntäjän rivi (`#if`, `#else`, `#endif`) aina kokonaan omalle rivilleen, myös ehdollisen palan lopussa. Vahti: `tarkistus.mjs` lukee koodin, `megatest.mjs` kääntää jokaisen Giga-varjostimen.
- `renderer.info.programs[..].diagnostics` ei riitä vahdiksi, jos kohdetta ei ole vielä piirretty → tarkista `LINK_STATUS` piirron jälkeen.

## 276. Häikäisy tuli myöhässä tai väärään aikaan (→ korjattu v4.71)
- **Syy:** laukaisu luki näkyvyyden arvoista, jotka liukuvat pehmeästi piirtoa varten (`RAYS.occ`, `occP`), ja metsästä tultaessa odotettiin pimeyseron huippua. Ruudun ulkopuolella oleva aurinko tulkittiin näkyväksi → välähdys puun takana olevaan aurinkoon käännyttäessä.
- **Ratkaisu:** tapahtuman hetki kovista arvoista (`glareShade`, `RAYS.occN`, `RAYS.pixH`), pehmeys vain piirrossa (`glareEnv`). **Sääntö:** älä laukaise tapahtumaa pehmennetystä luvusta.

## 277. Edellisen yön nukkujat jäivät listalle 2 sekunniksi (→ korjattu v4.71)
- **Syy:** isäntä poisti vieraan `NEND.beds`-listalta vasta, kun sijaintiviestin lippu oli poissa ja sänkyyn menosta oli yli 2 s. Heti perään tuleva yö laski vanhan nukkujan mukaan ja kului, vaikka yksi oli hereillä. Pelissä öiden väli on minuutteja, joten vika näkyi vain testissä.
- **Ratkaisu:** `nsSleepRun` tyhjentää listan, kun maailman yö kuluu. Todennettu neljällä peräkkäisellä yöllä kolmella pelaajalla.

## 278. Liittyvän pelaajan yhteys katkesi latauksen lopussa hitaalla koneella (→ korjattu v4.71)
- **Oire:** kolmen pelaajan testissä kolmas jäi silloin tällöin sänkyyn eikä saanut uutta päivää: isäntä oli jo pudottanut hänet.
- **Syy:** `ldPrewarm` käänsi kaikki varjostimet yhdellä kutsulla. Hitaalla koneella peli jumittui 15 s, latauksen armonaika (`NET_LOAD_GRACE`) oli jo kulunut ja isäntä katkaisi 10 s hiljaisuuden jälkeen.
- **Ratkaisu:** `ldCompile` kääntää materiaali kerrallaan (`LD_CP_MS` 90 ms / pala, välissä viestit ja ruudut), pelaaja suojassa latauksen ajan. Pisin jumi testissä 17,9 → 5,2 s. **Sääntö:** ei yli sekunnin työtä yhdessä palassa, kun moninpeli on päällä.

## 279. Maan ja pintojen kuvio näkyi ruudukkona (→ korjattu v4.72)
- **Oire (käyttäjän kuva):** ylhäältä nurmessa ja hiekassa näkyi 2 m ruudukko; pinnat näyttivät toistolta ja heikkolaatuisilta.
- **Syy:** sama 2 m kuvio toistui maailman koordinaateissa, eikä mikään rikkonut saumattoman kuvion rytmiä.
- **Ratkaisu:** `TILE_GLSL` (surftex.js): kuvio luetaan kahdesta kohdasta eri koossa (maassa myös eri kulmassa, `tlR`), sekoitus epäsäännöllisellä kohinalla `tlK`, ja maassa kuvio laimenee kauempana `tlF`. Megassa sama kaikilla pinnoilla (`mgS`).
  Suunnallista kuviota (puu, karvat) ei kierretä, vain siirretään. **Sääntö:** uusi toistuva kuvio luetaan aina `mgS`:llä tai `tlK`-sekoituksella.

## 280. Epäonnistunut Mega-malli jäi huomaamatta ja jarrutti muita (→ korjattu v4.72)
- **Oire:** malmikivi ja sen vieressä olevat puolukkamättäät jäivät karkeiksi Mega-malleissa.
- **Syy:** r128:n `BufferGeometry`ssä ei ole `applyQuaternion`-funktiota → mallin rakentaja kaatui, `mgGeo` palautti `null` (vain konsolivirhe) ja `mgChunks` yritti samaa joka ruudussa käyttäen koko ruudun kiintiön.
- **Ratkaisu:** `applyMatrix4(makeRotationFromQuaternion)`, epäonnistunut ruutu merkitään tehdyksi, ja tarkistusrivi v4.72 vaatii mallin jokaiselle `NGEO`-lajille.

## 281. Uuden tiedoston nimi oli jo käytössä → koko tiedosto jäi pois (v4.72)
- **Syy:** `const _rp` oli jo toisessa tiedostossa; yhteisessä nimiavaruudessa toinen määrittely hylkää koko tiedoston, ja `typeof`-ehdot piilottivat puutteen.
- **Ratkaisu:** tiedoston omat apunimet omalla etuliitteellä (`_mr…`, `_mf…`). **Sääntö:** uuden tiedoston jälkeen katso konsolista "already been declared".

## 282. Hyvin hidas lataus: isäntä pudotti liittyvän pelaajan (→ korjattu v4.72)
- **Oire:** liittymislinkki palautti joskus valikkoon hitaalla koneella (nettest, kolme peliä samalla koneella: lataus 17–68 s).
- **Syy:** armonaika 50 s + katkosvahti 10 s oli lyhyempi kuin hitain lataus, vaikka yhteys oli kunnossa.
- **Ratkaisu:** `NET_LOAD_GRACE` 150 s, ja vieras kertoo latauksen päättyneen `{t:'rdy'}` (netGuestTick, latausruutu poissa) → tavallinen 10 s vahti alkaa heti. Oikea katkos latauksen aikana huomataan yhä yhteyden sulkeutumisesta.

## 283. Näkymä välähti, kun kamera meni veteen tai nousi vedestä (→ korjattu v4.74)
- **Syy:** kamera jäi useaksi ruuduksi aallon kohdalle, jolloin veden puoli vaihtui edestakaisin ja koko ruudun sävy mukana.
- **Ratkaisu:** `camWaterSide` (camera.js) pitää kameran selvästi jommallakummalla puolella (hystereesi aallon korkeuden mukaan), ja veden alla -sävy liukuu.

## 284. Suoraan Gigasta pois → sade näkymättömissä (→ korjattu ennen julkaisua, v4.74)
- **Syy:** `megaTick` palaa heti, kun taso on 0, joten `gfTick` ei ehtinyt palauttaa tavallisen sateen materiaalia. Tasojen läpi askeltava testi ei huomannut.
- **Ratkaisu:** `gfOff()` kutsutaan `megaApply`:stä heti. **Sääntö:** uusi Gigan osa, joka piilottaa tai koukuttaa jotain tavallisesta pelistä, palautetaan `gfOff`:ssa tai `goAllOff`:ssa, ja `tools/puhdastesti.mjs` ajetaan.

## 285. Instanssivärillinen kasvi musta tai varret väärän väriset (v4.74)
- **Syy 1:** r128: sama materiaali värillisessä ja värittömässä `InstancedMesh`issä (sama kuin KORJAUKSET 28). Väri pitää olla jo ennen ensimmäistä piirtoa (`setColorAt` heti luodessa).
- **Syy 2:** `instanceColor` kertoo koko mallin, myös varren.
- **Ratkaisu:** oma materiaali (`goMat(true)`), ja sävy vain vaaleisiin kärkiin varjostimessa (`color_vertex`).

## 286. Gigan ohennettu seinä: sauman läpi näkyi ulos (v4.74)
- **Syy:** kiven ja puun reunoja kavennettiin joka suuntaan, joten vierekkäisten osien väliin jäi rako.
- **Ratkaisu:** rakennusosa ohenee vain paksuussuunnassa (`goBox`, `S[a]>mn*1.6` → ei muutosta). Sama uniform-nimi kahdessa varjostinlisäyksessä kaataa materiaalin: Gigan omat nimet aina `uMg`-alkuisia.

## 287. Gigan veri, usva tai läiskä näkyi haaleana verhona koko kuvassa (v4.74)
- **Syy:** `new THREE.Vector4()` on oletuksena (0,0,0,**1**): usvan tiheys oli 1, kunnes ensimmäinen päivitys asetti sen.
- **Ratkaisu:** uniformin alkuarvo aina näkyviin: `new THREE.Vector4(0,0,0,0)`.

## 288. Uusi globaali nimi rikkoi rakentamisen (v4.74)
- **Syy:** taivaan tila nimettiin `GS`:ksi, joka on jo ruudukon askel. Kaikki tiedostot jakavat saman nimiavaruuden.
- **Ratkaisu:** tarkista uusi ylimmän tason nimi ennen käyttöä (`grep -nw NIMI js/*.js`); Gigan etuliitteet `gv`/`GV` puut, `gs`/`GSK` taivas, `ga`/`GA` toiminnot.

## 290. Uusi pinta teki ulottuvuudesta kirkkaamman kuin tavallisessa pelissä (v4.74)
- **Syy:** muurin väri laskettiin ilman vanhan kuvion tummuutta → Giga olisi antanut edun pimeässä.
- **Ratkaisu:** mittaa sama paikka ja kamera Gigalla ja ilman, ja tasaa `GK_ST`:n viimeisellä luvulla. Kamera ei saa olla vaalean sumupallon sisällä (mittaus vääristyy).

## 289. Esine putosi veteen ilman läiskähdystä (v4.74)
- **Syy:** raja oli pinnan alla (−0,06 m), mutta kelluva esine jää pintaan.
- **Ratkaisu:** esineelle (`o.mesh`) oma raja pinnan yläpuolella ja väljempi raja poistumiselle (`gaTrack`).

## 291. Moninpelitestin puolikas kaatui: vieras kuoli luonnon olentoon (v4.74, vain testi)
- **Syy:** testin vieras seisoi metsässä ilman suojaa, Sammalhiisi kaatoi sen, ja isäntä hylkää kuolleen pyynnöt → 28 virhettä yhdestä syystä.
- **Ratkaisu:** `nettest.mjs` ja `netfps.mjs` suojaavat pelaajat (`P.invul`) taisteluosaan asti, ja rivi "testin pelaajat elossa" kertoo syyn heti. Sama syy kaatoi ajoittain 9 riviä `tarkistus.mjs`:ssä (kalastuskohta arvotaan, joskus vartijan viereen) → suoja myös siinä. Kun monta riviä kaatuu, katso ensin `P.dead`.

## 292. Hiukkasryhmä väärää ainetta: torjunta multana, tuli lastuina, taika vetenä (Giga, v4.75)
- **Syy:** pelin `burst` kertoo aineen vain värillä, ja Giga päätteli aineen värisävystä.
- **Ratkaisu:** `gfiBurst` (gigafight.js) tunnistaa ensin tarkan värikoodin (`h`), vasta sitten sävyn. Uusi `burst`-väri → tarkista, mihin haaraan se osuu; vesivärit listassa `FT_WET`.

## 293. Kuva paloi valkoiseksi pomon kuollessa ulkona (Giga, v4.75)
- **Syy:** kolme voimakasta valoa, `BOSS_GLOW` ja valkoinen hehku päivänvalon päälle; tarkoitettu pimeisiin saleihin.
- **Ratkaisu:** `bossDeathAnim`: `ga` = Giga ulkona → valot ja hehku vaimennettu, hiukkaset hoitavat loiston. Uusi valoefekti → katso kuva myös keskipäivällä.

## 294. Moninpelitestin kolmen pelaajan osa kaatui 13 riviin (v4.75, vain testi)
- **Syy:** osa alkaa yöllä luonnossa ilman suojaa. Kuollut isäntä poistuu unen, pomon kohteiden ja synnytyksen laskuista → "(1/2)" eikä "(2/3)".
- **Ratkaisu:** kaikille kolmelle `P.invul` osan alussa ja rivi "testin kolme pelaajaa elossa". Vahinkoa tarvitsevat rivit nollaavat suojan itse. Osatestin taimille 40 yötä (14 jätti joskus taimen: 30 % yössä).

## 295. Kaukaiset vuoret jäivät vaaleiksi myrskyssä (Giga, v4.76)
- **Syy:** maisema sekoittui sumun väriin, joka oli vaaleampi kuin Gigan tumma myrskypilvi.
- **Ratkaisu:** kuvankäsittelyn `uDk` tummentaa etäisyyden mukaan myrskyssä. Testiskriptissä kutsu ensin `gigaMats()`, muuten arvo ei ole vielä olemassa ja kuva näyttää vanhalta.

## 296. Kuva kirkastui yhdellä hypyllä illalla (Giga, v4.76)
- **Syy:** kirkkauden nosto valittiin ehdolla (päivä / pimeä).
- **Ratkaisu:** `uPw` liukuu `lightK`:n mukaan. Uusi kuva-arvo → aina liukuva, ei ehtoa.

## 297. Osa Gigan malleista latautui hitaasti ja vanhat pallopuut näkyivät kaukana (Mega/Giga, v4.76)
- **Syy:** valmiiden mallien listasta (`MG_NG`) etsittiin väärällä avaimella (`…+'g'` puuttui) → valmiskin malli laskettiin uudeksi työksi, ja kaukomallin vaihto (`treeLod`) ohitti Gigan kaukopuun.
- **Ratkaisu:** avain mukaan tarkistukseen ja `im.userData.gF` = Gigan kaukomalli valmis → `updateChunkVis` ei vaihda sitä.

## 298. Asetusten pikanappi siirsi koko sivua (v4.76)
- **Syy:** `scrollIntoView` vierittää kaikki ylemmätkin elementit.
- **Ratkaisu:** muuta vain valikon oman säiliön (`.mvBody`) `scrollTop`-arvoa.

## 299. Toisen pelaajan hakkuu, kaivuu ja osumat näkyivät ilman siruja (moninpeli, v4.76)
- **Syy:** sirut tehtiin vain tekijän koneella; muille kulki pelkkä ääni.
- **Ratkaisu:** katsojan kone tekee efektin samasta äänitapahtumasta (`gaSee`, gigaact.js; vain Mega 2+). Uusi näkyvä toiminto → lisää haara sinne ja rivi `efektiBody`-testiin (netfps.mjs).

## 300. Liekki näytti kartiolta, jonka kärki oli leikattu suoraan (Mega/Giga, v4.76)
- **Syy:** liekki piirrettiin pelin viisikulmaiseen kartioon, ja yläosa hylättiin tasakorkeudelta.
- **Ratkaisu:** Gigassa oma instanssiverkko (gigaflame.js). Kartiot piilotetaan `layers.mask`-arvolla, ei `visible`-arvolla, koska peli ohjaa `visible`-arvoa itse (syttyminen, sammuminen). `gflOff` palauttaa maskin 1.

## 301. Gigan olentomallit ilmestyivät hitaalla koneella vasta minuutin päästä (v4.76)
- **Syy:** malli rakennetaan paloina, enintään 5 ms ruudussa. Kun kone piirtää 2–5 kuvaa sekunnissa, aikaa kertyi vain noin 20 ms sekunnissa.
- **Ratkaisu:** aika on 8 % ruudun kestosta (`SK_MS` 5 … `SK_MS_MAX` 40 ms, megamobs.js `skBuildStep`). Nopealla koneella mikään ei muutu.

## 302. Moninpelitesti: vieraan kello "väärässä" heti liittymisen jälkeen (v4.76)
- **Syy:** vieraan kello liukuu isännän aikaan noin 15 sekunnissa (`nwClockG`). Testi mittasi vain kerran heti alussa. Vanha versio antoi saman tuloksen.
- **Ratkaisu:** `tools/netfps.mjs` mittaa enintään neljä kertaa. Raja (0,6 s) on ennallaan, ja sen on täytyttävä.

## 303. Merkintä katoaa, kun osat yhdistetään (v4.76)
- **Oire:** Gigan tarkka käsi sormineen näkyi vain haarniskan kanssa, ei paljaalla hahmolla.
- **Syy:** `skinGeo` yhdistää saman nivelen osat yhdeksi geometriaksi (`bmBuild`), ja osan `userData.goA` jäi vanhaan geometriaan.
- **Ratkaisu:** yhdistetty geometria muistaa lähdeosansa (`userData.goM`), ja `gcJoin` tarkentaa ne yksitellen. Kerros −1 = materiaalin mukaan (`mgTag`).
- **Samalla löytyneet malliviat:** kilven saumat ylittivät vanteen (pituus nyt ympyrän jänteestä), kirjan sivut peittivät takakannen, kulho ja kirja menivät nyrkin läpi. Tarkistusrivi "v4.76 kädessä".

## 304. Moninpelitesti: chat ja tauko kaatuivat, koska vieras oli kuollut (v4.76)
- **Syy:** hitaalla koneella alttarin pomo tai susi ehti tappaa vieraan ennen chat-kohtaa. Kuollut ei voi avata chattia eikä valikkoa (tarkoituksella).
- **Ratkaisu:** testi herättää vieraan ja suojaa sen ennen näitä kohtia. Mobiilirivi ja miekan vana odottavat ehtoa kiinteän ajan sijaan.

## 305. Varmuuskopiotesti näytti jumittuvan (v4.76)
- **Oire:** `tools/bktest.mjs` seisoi yli 10 minuuttia kohdassa "vieras palaa uuteen isäntälaitteeseen".
- **Syy:** ei pelissä. Kolme peliä piirrettiin ohjelmistolla oletusgrafiikalla yhtä aikaa, alle 1 ruutu sekunnissa. Mitattu myös vanha versio: ruutuaika ja kolmiomäärä samat, eli peli ei hidastunut.
- **Ratkaisu:** testi käyttää Low-esiasetusta kaikilla sivuilla (noin 2 min) ja palauttaa virhekoodin 1, jos jokin kohta kaatuu (ennen aina 0).

## 306. Muunnettu ääni kuulosti robotilta ja filtteriltä (v4.77)
- **Oire:** naishahmon äänet olivat oikealla korkeudella, mutta metallisia ja tukkoisia.
- **Syy:** ääni purettiin ja koottiin uudelleen (vocoder), jolloin luonnollinen epätasaisuus puolittui. Päälle tulivat taajuuskorjaimet ja särö.
- **Ratkaisu:** osa korkeudesta nauhan nopeutuksella, loput Rubber Bandilla niin, että ääniväri säilyy, ja hengitys alkuperäisestä. Älä lisää korjaimia. Mittaa `python3 tools/naisaani.py --mittaa`: jitter, shimmer ja HNR lähelle alkuperäistä.
- **Huom:** hengitys vasta yli 2,4 kHz. Matalampi raja toi alkuperäisen miesäänen sävelen takaisin.

## 307. Perusgrafiikan asetus ei vaikuttanut Gigaan (v4.77)
- **Oire:** Hiukkaset, Usva, Pilvet, Valonsäteet, Ruoho ja Yksityiskohdat eivät muuttaneet mitään, kun Giga oli päällä.
- **Syy:** Gigan omat järjestelmät eivät lukeneet näitä `SET`-arvoja.
- **Ratkaisu:** uusi Giga-efekti kertoo määränsä perusasetuksella (`PF`, `gfMistK`, `gsCl`, `SET.grass`, `SET.detail`). Vakioarvolla kertoimen on oltava 1. Tarkistusrivi v4.77.

## 308. Puhelimen kytkimet liian pieniä sormelle (v4.77)
- **Syy:** `html.mob`-valikot skaalataan (`zoom:var(--mobK)`), joten 26 pikselin nappi oli näytöllä 14–19 pikseliä.
- **Ratkaisu:** korkeus muodossa `calc(34px / var(--mobK,1))`, repussa `--invK`. Uusi painike valikkoon → sama kaava, ei pelkkiä pikseleitä.

## 309. Moninpelitesti ei ehtinyt valmiiksi 25 minuutissa (v4.77)
- **Syy:** ei pelissä. Vanha ja uusi versio mitattiin peräkkäin: ruudun aika ja kolmiomäärä samat. Ohjelmistolla piirtävä testikone oli vain hitaampi.
- **Ratkaisu:** `tools/nettest.mjs` piirtää pienemmän kuvan ilman varjoja (`res` 0,55, `shadow` off). Pelin säännöt eivät riipu grafiikasta. `RASKAS=1` = oletusgrafiikka, `LIVE=1` = eteneminen näkyviin. Epäile peliä vasta, kun ruutuaika on mitattu.

## 310. Filmirae näytti toistuvalta kuviolta (v4.77)
- **Syy:** sama kohinakenttä vain siirtyi joka ruudussa muutamaan vakiokohtaan, ja sini-hajautus teki raitoja.
- **Ratkaisu:** aika on kohinan kolmas ulottuvuus (`h3(vec3(p,t))`), ja jokaisella filmiruudulla on oma suunta ja kohta. Rae on pehmeä (interpoloitu), koko näytön korkeuden mukaan. Ei `sin`-hajautusta.

## 311. Hahmon vaihdossa hahmo venyi jättimäiseksi tai kutistui (v4.77)
- **Syy:** `requestAnimationFrame`-aika voi olla vanhempi kuin `performance.now()`, joten ensimmäinen `dt` oli negatiivinen ja kasvun animaatio sai väärän arvon.
- **Ratkaisu:** `clamp(…,0,.05)`. Uusi oma animaatiosilmukka → aina alaraja 0.

## 312. Moninpelitesti: "osuma olentoon: veri" hylättiin välillä (v4.77)
- **Syy:** testin karhu ei pysynyt paikallaan (`DEVF.freeze` vaatii DEV-tilan), joten lyönti tehtiin joskus 4–6 m päästä. Peli toimi oikein.
- **Ratkaisu:** lyöjä siirtyy olennon viereen juuri ennen iskua (tools/netfps.mjs). `GIGA=2`-suunnat ajetaan yksitellen: rinnakkain kone on niin hidas, että 0,3 s kestävä vana jää näkemättä.

## 313. Metsä raskas Mega- ja Giga-grafiikassa (v4.78)
- **Syy:** puumallin tarkkuus valittiin 70 × 70 m ruudulle. Yksi lähellä oleva puu vaihtoi satoja puita tarkimpaan malliin, ja 78 % kaikista kolmioista oli puissa.
- **Ratkaisu:** tarkkuus, rajaus ja peittyminen puu kerrallaan (`js/megaforest.js`). Uusi puu tai kasvi: malli `gvNature`-tauluun tasoineen (q 1 / .4 / .1 / .05) ja latvuksen koko `MFO_CR`:ään.
- **Huom:** kaukaisin malli pelkistä lehtikorteista näytti risuiselta. Latvukseen tarvitaan tiivis ydin (`gvCore`, kuusella kartiot).

## 314. Suljetun osion kuvat latautuivat silti (v4.78)
- **Syy:** `<img src>` ladataan, vaikka vanhempi on `hidden`.
- **Ratkaisu:** isot kuvat lisätään sivulle vasta, kun osio avataan (`mgmSecHTML`), ja poistetaan sulkiessa (`setFree`).

## 315. Uuden puumallin teko nykäisi peliä liikkeessä (v4.78)
- **Syy:** yksi malli vei 10–40 ms ja syntyi vasta, kun puu tuli näkyviin.
- **Ratkaisu:** mallit valmiiksi yksi kuvassa heti tason vaihduttua (`mfPre`, noin 0,3 s yhteensä).

## 316. Moninpelitesti: pomon ryntäys kauimmaiseen hylättiin välillä (v4.78)
- **Syy:** testi oletti kauimmaisen pelaajan, vaikka kaksi pelaajaa oli lähes yhtä kaukana (4,5 ja 4,7 m) ja sijainti tulee viiveellä. Pelin arvonta toimi oikein.
- **Ratkaisu:** testi mittaa kauimmaisen itse (`nbD`) samasta hetkestä.

## 317. Matalan FPS:n testi: "olento vahingoittaa vierasta" hylättiin välillä (v4.78)
- **Syy:** isäntä seisoi sattumalta lähempänä kuin vieras, joten olento löi isäntää (kohde on lähin pelaaja). Sama vanhassa versiossa.
- **Ratkaisu:** testi siirtää isännän 30 metrin päähän ennen taistelua (tools/netfps.mjs).

## 318. Vanhan karjun päällä uuden mallin pää, irrallaan ja alaspäin (v4.79)
- **Oire:** Giga päällä osalla olennoista oli vanha keho ja uusi pää, joka osoitti koko ajan alas.
- **Syy:** syntyvä olento häivytetään näkyviin läpikuultavana, ja `m.born` on ensimmäisessä ruudussa 0. Vaihtokoodi tarkisti `if(m.born)`, joten se vaihtoi mallin kesken häivytyksen. Läpikuultavat osat eivät kelvanneet
  vaihdettaviksi, joten uusi pää tarttui ainoaan kelpaavaan osaan eli kärsän sieraimeen (kierretty 90°). Näin kävi aina, kun lajin malli oli jo valmis.
- **Ratkaisu:** `skCan` vertaa `m.born===undefined`. `skPlan` suunnittelee kaikki osat ennen kuin mitään muutetaan: kaikki tai ei mitään. `skHost` hyväksyy vain tavallisen osan. `skSpawn` antaa uuden mallin jo syntyessä.
- **Muista:** 0 on epätosi. Ajastinta, joka alkaa nollasta, verrataan aina `undefined`iin.

## 319. Uudet mallit valmistuivat vasta pelissä ja hitaasti (v4.79)
- **Syy:** `megaTick` ajettiin vain, kun 3D piirrettiin, ja hitaalla puhelimella se sai muutaman millisekunnin ruudussa.
- **Ratkaisu:** olentojen mallit lasketaan taustasäikeissä (`SKW`, `skStep`), ja `megaBg` tekee työtä myös valikossa, tauolla ja asetuksissa. `ldMega` odottaa latausruudussa, että kaikki on valmista (enintään 20 s).
  Säikeen koodi kootaan funktioiden `toString`illä: uusi apufunktio lisätään `skWorkers`in listaan `F`.

## 320. Mega-tarkennus näkyi olennossa osa kerrallaan (v4.79)
- **Syy:** `mgStep` tarkensi kohteita yksitellen, joten hitaalla laitteella olennosta oli hetken osa vanhaa ja osa uutta pintaa.
- **Ratkaisu:** `mgUnit`/`mgUnitOne`: olento tai hahmo valmistellaan välimuistiin ja vaihdetaan yhdessä ruudussa. Testi `tools/mallitesti.mjs`.

## 321. Puhelimen napit: symboli vinossa ja napit paksuja palkkeja (v4.79)
- **Oire:** päävalikon mykistys ja ruksi eivät olleet keskellä, ja Asetusten mustat napit olivat turhan korkeita.
- **Syy:** v4.77 kasvatti kosketusalueen (`min-height` 34 px) näkyvää nappia suurentamalla. Symbolin paikka pysyi 36 px leveänä vasemmassa reunassa. iPhonen oma valintalistan nuoli peitti tekstin lopun.
- **Ratkaisu:** näkyvä korkeus 27 px, ja kosketusalue jatkuu näkymättömällä `::before`-elementillä 4 px ylös ja alas. Mykistys ja ruksi `justify-content:center`. Sulkuruksit piirretään css:llä, koska kirjaimen ✕ paikka riippuu fontista.
- **Muista:** kosketusalue kasvatetaan näkymättömästi, ei nappia paksuntamalla.

## 322. Grafiikan vaihto kesken pelin jätti osan malleista ja pinnoista väärälle tasolle (v4.79)
- **Oire:** kun Low vaihdettiin pelin aikana Ultraan tai Gigaan, osa kohteista jäi vanhan ja uuden välimuotoon, vaikka sama asetus suoraan ladattuna oli kunnossa.
- **Syy:** Gigan pinnat valmistuvat vasta hetken päästä, ja odottaessa `MEGA.lvl` on 1. `mgScan` tarkensi kohteet jo sillä tasolla ja merkitsi ne valmiiksi, joten oikea taso ei enää koskenut niihin. Lisäksi olennoille jäi `receiveShadow` päälle Gigasta poistuttaessa.
- **Ratkaisu:** `mgWait()` (`MEGA.lvl<megaLvl()`) estää tarkennuksen, kunnes tavoitetaso on valmis (`megaTick`, `megaBg`). `skOn` tallettaa ja `skOff` palauttaa varjoasetukset.
- **Testi:** `tools/vaihtotesti.mjs` vertaa näkymän jokaista muotoa, pintaa ja varjostinta suoraan ladattuun. Ennen korjausta 424, 85 ja 52 eroa.
- **Muista:** kun jokin valmistuu vaiheittain, älä merkitse kohdetta valmiiksi välitasolla.

## 323. Pitkä lataus olisi katkaissut moninpelin (v4.79)
- **Riski:** ulottuvuuteen astuminen tai grafiikan vaihto voi jumittaa pelin yli 10 sekuntia. Jumissa oleva peli ei lähetä mitään. Muut pitivät yhteyttä katkenneena 10 sekunnin hiljaisuudesta, ja isäntä merkitsi vieraan poissa olevaksi jo 6 sekunnista, jolloin tämä otti osumia.
- **Ratkaisu:** `netBusy(s,dim)` (net.js) lähettää ennen latausta `{t:'bz'}`, ja muut odottavat ilmoitetun ajan (katkosvahti `netWatch`, poissa-tila `nawTick`). `dim`: ulottuvuuteen siirtyvä vieras on suojassa, kunnes hänen pelinsä taas vastaa. Tavallinen raja on nyt 20 s.
- **Testi:** `tools/nettauko.mjs` jumittaa kummankin koneen 15 s ilman ilmoitusta ja 24 s ilmoituksen jälkeen ja siirtää vieraan ulottuvuuteen.
- **Muista:** uusi pitkä lataus pelin aikana → `netBusy` juuri ennen sitä.

## 324. Tarkistus näytti silmäpainikkeen rikkinäiseksi, vaikka peli toimi (25.12., Chromium 159)
- **Oire:** `tarkistus.mjs` antoi yhden virheen riviltä "v2.65 silmäpainike". Pelin koodi ei ollut muuttunut.
- **Syy:** rivi vertaa selaimen palauttamaa css-tekstiä. Uusi Chromium kirjoittaa säännön `background:transparent` muodossa `background: none`. Merkitys on sama.
- **Ratkaisu:** rivi hyväksyy molemmat muodot ja tarkistaa nyt juuri painikkeiden säännön, ei mitä tahansa css:n kohtaa.
- **Muista:** `cssText` riippuu selaimen versiosta. Käytä uusissa riveissä `getComputedStyle`a tai lue tiedoston teksti suoraan.

## 325. Yksi viallinen kenttä tallennuksessa kaatoi latauksen (v4.80)
- **Löytyi:** uusi testi `tools/kriittinen.mjs rikki` teki 803 vioittunutta tallennusta. 191 niistä kaatoi latauksen tai jätti NaN-arvoja peliin. Kaatuessa latausruutu olisi jäänyt päälle.
- **Ratkaisu:** `svClean` (save.js) tarkistaa kentät ennen latausta. Viallinen kohta jää pois tai palautuu oletukseen, muu maailma säilyy. Ehjä tallennus pysyy merkilleen samana (testataan).
- **Muista:** uusi tallennettava lista tai olio → rivi `svClean`iin.

## 326. Rikkinäinen verkkoviesti ohitti isännän tarkistukset (v4.80)
- **Löytyi:** `kriittinen.mjs verkko` ja `vieras` lähettävät satunnaisia viestejä kummallekin puolelle.
- **Syyt:** 1) Vieraan paikasta tarkistettiin vain x. Jos y tai z puuttui, etäisyys oli NaN, ja `NaN > raja` on epätosi: kaikki etäisyysrajat menivät läpi. 2) Valtava paikka tai nopeus jumitti isännän.
  3) `ITEMS['constructor']` palauttaa JavaScriptin oman funktion, joten `if(!ITEMS[id])` ei hylännyt sitä. 4) Vieraan koneella rivin oletettiin aina olevan taulukko.
- **Ratkaisu:** `netPosOk` (net.js), nopeuden raja (`drq`), `netDictSafe` poistaa nimitaulukoilta perityt nimet, `NW_ROWS` suodattaa rivit.
- **Muista:** kirjoita etäisyysraja verkosta tulevalle luvulle vasta `nwFin`in jälkeen. `isFinite([1])` ja `isFinite(null)` ovat tosia, `nwFin` ei hyväksy niitä.

## 327. Tekstikentän ensimmäiset kirjaimet katosivat hitaalla puhelimella (v4.80)
- **Oire:** liittymiskoodista jäi "AB":n sijaan "B" tai ei mitään. Näkyi `nettest`in mobiilirivillä satunnaisesti.
- **Syy:** `focusin` valitsi kentän tekstin `setTimeout`illa. Hitaalla laitteella ehti jo kirjoittaa, valinta osui juuri kirjoitettuun, ja seuraava kirjain korvasi sen.
- **Ratkaisu:** `selLater` (settings.js, myös input.js): valinta vain, jos arvo ei ole muuttunut ja kenttä on yhä aktiivinen.
- **Muista:** satunnainen punainen rivi ei ole aina testikoneen hitautta. Toista se silmukassa ennen kuin ohitat sen.

## 328. Maassa olevat vaaleat koristeet katosivat (v4.81)
- **Oire (käyttäjä):** metsässä, ennen kalliolle noustessa, maassa oli vaaleita koristeita, jotka ilmestyivät ja katosivat.
- **Syy:** Gigan maakasvien (jäkälä, kivikon kasvit) yhteinen yläraja täyttyi tiheässä paikassa. Raja täyttyi ruutujen järjestyksessä, joten uudet kasvit syrjäyttivät vanhoja, kun pelaaja liikkui.
- **Ratkaisu:** joukko kasvaa tarpeen mukaan (`goGrow`, megaobj.js). `GO_CAP` on vain alkukoko, eikä yhtään kasvia jätetä pois.
- **Muista:** kiinteä kappaleraja näkyy ilmestymisenä ja katoamisena. Kasvata joukkoa tai karsi kohteen omalla pysyvällä luvulla.

## 329. Lisäoptimointi ei vaikuttanut ulottuvuudessa eikä kesken pelin (v4.81)
- **Oire (käyttäjä):** aste vaihtui, mutta nopeus ja kuva eivät muuttuneet.
- **Syy:** säätimet vähensivät pikseleitä ja metsää. Ulottuvuudessa jarru on prosessori: olentojen sadat pienet osat ja niiden varjot (344 piirtokutsua jokaisella asteella).
- **Ratkaisu:** `gigaperf.js` (`gpfTick`) joka ruutu kaikissa tiloissa: osat, joista näkyisi vain murto-osa kuvapisteestä tai muutama kuvapiste, jäävät pois, pienimmät osat eivät heitä varjoa, ja tulien varjot päivittyvät harvemmin.
- **Muista:** uusi optimointi → kokeile se ulkona, ulottuvuudessa ja pomotaistelussa, ja vaihda aste kesken pelin.

## 330. Asetuksen vaihto näkyi vasta, kun peli jatkui (v4.81)
- **Syy:** osa kuvan arvoista liukuu ajan mukana, ja tauolla aika seisoo.
- **Ratkaisu:** `gfxNow` (gfxload.js) vie liu'ut kerralla loppuun, kun asetus vaihtuu. `gfxNowTick` tekee sen seuraavassa piirrossa.
- **Muista:** uusi liukuva kuva-arvo, jonka asetus määrää → lisää `gfxNow`iin.

## 331. Yhdistetyt rauniot näkyivät laatikoina (v4.81)
- **Syy:** `mergeTick` yhdisti kaukaiset rauniot peruslaatikoista, vaikka Giga oli vaihtanut osien mallit.
- **Ratkaisu:** `mergeSig` (resources.js): yhdistelmä tehdään uudelleen, kun mallien taso vaihtuu.

## 332. Uusi tiedosto jäi kokonaan lataamatta (v4.81)
- **Oire:** `snowTick is not defined`, vaikka tiedosto oli listassa.
- **Syy:** `const GN` oli jo world.js:ssä. Kaksi samannimistä ylätason nimeä estää koko jälkimmäisen tiedoston.
- **Muista:** tarkista uusi nimi ensin: `grep -n "\bNIMI\b" js/*.js`.

## 333. Ulottuvuuden valot ilmestyivät tyhjästä kävellessä (v4.81)
- **Syy:** oikeita valoja on vain kahdeksan lähintä, ja muut soihdut eivät valaisseet mitään.
- **Ratkaisu:** `gigalight.js`: kauempana olevat soihdut valaisevat seinät kevyesti samassa varjostimessa (`FL_N` 24, ei varjoja). Lähellä oikea valo varjoineen ottaa vuoron, ja kevyt valo himmenee samaa tahtia.
- **Mittaus:** piirtoaika sama kaukavaloilla ja ilman (65–66 ms ja 320–325 ms ohjelmallisella piirrolla).

## 334. Vasara meni päällekkäin selkätavaroiden kanssa (v4.81)
- **Löytyi:** tarkistusrivi "v4.67 selkäesineet" (402 päällekkäisyyttä), kun vasara siirrettiin vyölenkkiin.
- **Syy:** työkalujen varret ja miekan kärki päättyvät samalle lantiolle, jolle vasara siirtyi.
- **Ratkaisu:** vasara on vapaalla puolella: tavallisesti toisella kyljellä (`HAM_BELT`), jousen ja keihään kanssa ilman kilpeä vastakkaisella (`HAM_BELT_B`).
- **Muista:** selkään tai vyölle lisätty esine → aja tarkistusrivi, älä luota yhteen kuvaan.

## 335. Pistevalot laskettiin myös pikseleille, joihin ne eivät osu (v4.81)
- **Syy:** three.js laskee jokaisen valon ja sen varjon jokaiselle pikselille, vaikka valo olisi sammunut.
- **Ratkaisu:** ehto `directLight.visible && dot(…) > 0` (render.js, `PL_SKIP`). Kuva on sama (ero enintään 1/255 kolmessa väriarvossa 921 600:sta).
- **Mittaus:** säästö noin 2 % ohjelmallisella piirrolla. Oikealla näytönohjaimella mittaamatta.

## 336. Moninpelitesti luki selaimen jumin kellon hypyksi (v4.81)
- **Oire:** `nettest.mjs`:n rivi "v4.59 aika: vieraan selain jumissa 5 s" oli punainen (−3,6 s), vaikka kellojen ero oli lopussa 0.
- **Syy:** rivi vertasi kellon liikettä kuluneeseen aikaan. Jos koko jumi osui yhteen ruutuun, itse jumi näkyi erona. Versio 4.80 antoi saman luvun (4 toistoa kummallakin).
- **Ratkaisu:** mitataan kellon liike yhdessä ruudussa: aina eteenpäin ja alle 3 s. Oikea 5 s hyppy jää yhä kiinni.

## 337. Portin pienet osat vaihtuivat toisen osan malliin, kun Giga laitettiin pois (v4.81)
- **Löytyi:** `puhdastesti.mjs OSA=1` ennen julkaisua. Pelaajille ei ehtinyt.
- **Syy:** sama tarkka malli jaettiin usealle osalle, mutta `MG_BACK` muisti alkuperäisen vain ensimmäiselle. Myös tähtäyksen säteet olisivat osuneet väärään muotoon.
- **Ratkaisu:** `goOwn` (megaobj.js): jokaisella osalla oma kuori, joka käyttää samoja puskureita mutta muistaa oman alkuperäisensä.
- **Muista:** jaettu malli → alkuperäinen aina osan mukaan.

## 338. Esiasetusliukurin hiukkaset lentivät väärässä kohdassa (v4.82)
- **Oire:** puhelimella Ultran ja High+:n hiukkaset loppuivat kauas ennen nuppia (Ultra: noin 180 px) ja leijuivat radan yläpuolella. Tason nimi ei osunut nupin kohdalle (enintään 16 px), ja nuppi oli kaikissa liukureissa 2 px sivussa.
- **Syy:** `getBoundingClientRect` antaa skaalatut pikselit (`zoom:var(--mobK)`), mutta kangas piirretään laatikon omissa pikseleissä. Nimet jaettiin tasavälein tekstien leveyden mukaan, ei tason paikan. Nupin reunus (2 px) puuttui marginaalista.
- **Ratkaisu:** `pvPos(box)` (settings.js) jakaa mitat skaalauksella, ja nimet ovat kohdissa i/7. Kangas on yhtä tarkka kuin näyttö. Tason vaihtuessa vanhat hiukkaset poistetaan.
- **Muista:** zoomatun valikon sisällä piirtävä kangas → jaa mitat luvulla `rect.width/offsetWidth`.

## 339. "Automaattinen säätö" ei tehnyt mitään High-tasosta ylöspäin (v4.83)
- **Oire:** kytkin näytti Päällä, mutta peli ei keventänyt mitään, kun se nyki.
- **Syy:** High, High+ ja Ultra pitävät säädön osat (`autoRes`, `autoDist`, `autoFx`, `autoQ`) pois. Pelkkä `autoAll` ei riittänyt, ja `noAuto` saattoi lisäksi estää kaiken.
- **Ratkaisu:** Sujuvuus-valinta `smoSet` (settings.js) asettaa kaikki kerralla: Automaattinen, Tasainen tai Paras kuva.
- **Muista:** useasta kytkimestä riippuva asia → yksi valinta, joka asettaa ne kaikki.

## 340. Gigan tarkat esineet ja haarniskat puuttuivat puhelimesta (v4.83)
- **Oire:** leirit, työpisteet, riimukivet, kyltit, portit, arkut, tynnyrit, haarniskat, vaatteet ja jouset olivat puhelimen Gigassa tavallisia malleja. Asiaa ei kerrottu 4.81:n julkaisussa.
- **Syy:** `goProp` ja `garRefine` palasivat heti, jos `mgPh()`. v4.81:n uudet mallit lisättiin samaan taulukkoon, joten nekin jäivät pois.
- **Ratkaisu:** samat mallit kevennettynä `mgLite` (megaobj.js): lähekkäiset kärjet yhdistetään, 350 mallin kärjet 1 110 000 → 195 000. Sama näkymä 618 000 → 712 000 kolmiota ja 280 → 288 piirtokutsua.
- **Muista:** uusi Giga-asia → katso se myös puhelintilassa ennen kuin se merkitään valmiiksi.

## 341. Gigassa karvat nousivat pystyyn ja selkään tuli piikki, kun olento kääntyi (v4.84)
- **Oire:** kun eläin laski päänsä maahan, selästä nousi kyttyrä tai piikki. Pitkät karvat, sammal ja riekaleet osoittivat ylös, kun raaja nousi.
- **Syy:** Gigan malli on jaettu osiin, ja jokainen osa kääntyy jäykkänä. Kaulan tyvi on leveä, joten se kääntyi ulos rungosta. Karvat olivat osa samaa jäykkää palaa.
- **Ratkaisu:** `skNeck` (megamobs.js) taivuttaa kaulan kärjet vähitellen tyvestä päähän, laskenta vain kulman muuttuessa. Jokaisella karvalla on tieto juuresta (`mgS`: suunta ja pehmeys), ja varjostin `SK_HANG` (mega.js) kääntää sen alaspäin.
- **Muista:** uusi pitkä säie → `K.tb(…,{so:0–1})`; kangas → `K.hr` negatiivisella pehmeydellä. Osaa käännettäessä myös `mgS` käännetään (`skBake`), muuten karvat venyvät. Kaulan kopio vapautetaan (`skNeckOff`, myös `mobRemove`).

## 342. Pomon uusi osa ilman pohjamallia putosi ikuisesti (v4.84)
- **Oire:** kuollut Kalmanvartija ja Aarnihirviö eivät maatuneet ennen 40 sekunnin varmistusta.
- **Syy:** kuoleman putoavat osat mitataan alkuperäisestä mallista (`MG_BACK`). Uudella lantio-osalla pohja oli tyhjä, joten sillä ei ollut alareunaa, joka osuu maahan.
- **Ratkaisu:** lisäosalla on laatikkopohja `sbHip`, osumat pois (`raycast`), poisto `skOff`:ssa.
- **Muista:** `skBossPlan` piilottaa kaikki vanhat osat paitsi `sbKeep`. Uusi osa tarvitsee isännän samasta nivelestä. `skSm(a,b,x)` ei toimi laskevana (a > b) → `sbSm`. Kahden kuviokerroksen raja samassa pinnassa näkyy viivoina, jos kerrosnumerot ovat kaukana toisistaan (17 ↔ 3).

## 343. Haava meni NaN-paikkaan Gigassa (v4.84)
- **Oire:** noin joka kolmas pomon kuolema jäi kesken varmistukseen asti, yksi osa katosi. Koski kaikkia Gigan olentoja jo ennen.
- **Syy:** `addWound` arpoi olennon osan, ja Gigassa piilotettu vanha osa on tyhjä. Tyhjän mallin rajat ovat äärettömät → paikka NaN → koko nivelen mitat NaN.
- **Ratkaisu:** tyhjä osa (`userData.sk===2`) ohitetaan, ja muotoillussa mallissa haava asetetaan oikeaan pinnan kohtaan `woundSpot`.
- **Muista:** olennon osia läpi käyvä koodi ohittaa `geometry.userData.sk===2` -osat.

## 344. Hahmon ele jäi päälle, kun se purettiin väärässä kohdassa (v4.85)
- **Oire:** kylmissään kävelevän hahmon jalat eivät liikkuneet ja pää jäi kääntyneeksi.
- **Syy:** ele palautettiin (`gesRestore`) vasta jalkojen ja rungon laskennan jälkeen, joten palautus kirjoitti edellisen ruudun jalat uusien päälle.
- **Ratkaisu:** `gesRestore(fig,GSM)` heti, kun `updatePlayer` alkaa asettaa mallia, ja `gesPoseMe` aivan lopuksi `limbCapture`n jälkeen (törmäys ei näe elettä).
- **Muista:** uusi päälle lisättävä asento → pura ensin, laske tavallinen asento, lisää lopuksi. Sama järjestys muille pelaajille (`npGesture`).

## 345. Staattisen kohteen yhdistäminen piilottaa muuttuvan osan (v4.85)
- **Oire:** riimukiven oma hehku olisi kadonnut kaukaa, koska `mergeStatics` piilottaa yhdistetyn kiven ja kaikki sen lapset.
- **Ratkaisu:** `userData.noMerge=true` koko kivelle.
- **Muista:** staattinen malli, jonka materiaali tai osa muuttuu pelin aikana → `noMerge`.

## 346. PvP-suoja kesti tunnin eikä sekunteja (v4.86)
- **Oire:** heränneeseen pelaajaan ei voinut enää osua (nettest: "PvP vieraalta toiselle vieraalle", kilpi ja lyöntietäisyys). Yksinpelissä ei näkynyt mitään.
- **Syy:** `NETPV.protU` ja `pvNow()` ovat **sekunteja**, mutta `wakeStart` lisäsi millisekunteja (`*1000`).
- **Korjaus:** `NETPV.protU=Math.max(NETPV.protU||0,pvNow()+wait+WK_T)`. Tarkistusrivi "v4.85 herääminen" mittaa suojan keston.
- **Sääntö:** ajat pelissä sekunteina. Uusi suoja tai lukko → tarkista myös sen **yläraja**, ei vain että se on päällä.

## 347. Uuden saavutuksen palkinto rikkoo kantokyvyn katon (v4.86)
- **Oire:** tarkistusrivi "v3.06 iso päivitys": kantokyky. Reppu, tasot ja saavutukset yhteensä = tasan 200.
- **Korjaus:** uudelle saavutukselle ei `b:{w:…}`-palkintoa. Käytä terveyttä (`hp`) tai esineitä.

## 348. Muuttuvan mallin näkyvyys vaihtuu itsestään (v4.86)
- **Oire:** kivikarhun pesä näkyi kiven alta, vaikka `visible=false`.
- **Syy:** `statics`-ryhmän lapsille näkyvyyden laskee ruudukon rajaus.
- **Korjaus:** oma muuttuva malli `scene.add(g)` ja `userData.noMerge=true`, ei `statics`iin.

## 349. Kulmasta laskettu kuvio repeää keskeltä (v4.87)
- **Oire:** valopatsaan keskellä pystysauma: vasen ja oikea puoli eri kuviota.
- **Syy:** `atan`-kulma hyppää puoli kierrosta, kun katse ylittää akselin.
- **Korjaus:** kohina tason koordinaateista `q` (jatkuva akselin yli). Kulmaa saa käyttää vain parillisella kertoimella (`sin(an*2.)`).

## 350. `window.HV` ja muut lyhyet nimet testeissä (v4.87)
- **Oire:** oma testiskripti antoi mustan kuvan: `dayT` muuttui tekstiksi.
- **Syy:** `VT`, `HV` ym. ovat jo pelin muuttujia.
- **Korjaus:** testien muuttujat pitkillä nimillä (`window.DT_`), ja tarkista `typeof` ennen käyttöä.

## 351. Sama apufunktio kahdesti varjostimessa (v4.88)
- **Oire:** maa ja ruoho mustana Megassa, konsolissa "function already has a body".
- **Syy:** maan perusvarjostin (render.js `terrHook`) ja Megan lisäys (mega.js `mgInj`) liittivät molemmat saman GLSL-pätkän.
- **Korjaus:** yhteiset pätkät (`SEA_GLSL`, `SNW_GLSL`) ja `uniform vec4 uSea` vahdin sisään: `#ifndef SEA_DEF` … `#endif`, jokainen omalla rivillään.

## 352. Uuden lehden väri aluskasveissa vääristyy (v4.88)
- **Oire:** heinätupsut hehkuivat oransseina syksyllä.
- **Syy:** värisuhteesta tunnistava koodi luuli keltavihreää heinää koivuksi.
- **Korjaus:** aluskasveilla oma pätkä (`SEA_GO`, megaobj.js `goMat`), värisuhdetta käytetään vain puiden materiaalissa (`kind==='vc'`).

## 353. `new THREE.Vector4()` ei ole nolla (v4.88)
- **Oire:** tavalliseen grafiikkaan olisi tullut lunta heti käynnistyksessä (huomattiin tarkistusrivillä ennen julkaisua).
- **Syy:** three.js:n Vector4:n neljäs arvo on oletuksena 1.
- **Korjaus:** anna kaikki neljä arvoa: `new THREE.Vector4(0,0,0,0)`. Testaa uusi varjostinarvo aina myös ilman, että Mega on ollut päällä.

## 354. Oma varjostin mustana Megassa (v4.89)
- **Oire:** uusi lumipinta oli täysin musta Mega-tekstuureilla ja Gigassa.
- **Syy:** `mgMat` lisäsi Megan kuviot myös materiaaliin, jolla on jo oma varjostin.
- **Korjaus:** oman varjostimen materiaalille `userData.mgNo=1`. `mgKind` ohittaa sen.

## 355. Uusi pintaefekti näkyy ennen kuin muut pinnat on ladattu (v4.89)
- **Oire:** valkoinen hanki vihreiden puiden ja kesäisen ruohon keskellä, kun Giga oli vielä latautumassa (löytyi moninpelitestin kuvasta).
- **Syy:** Megan pinnat vaihtuvat vasta, kun kuviot on laskettu. `MEGA.lvl` nousee jo ennen sitä.
- **Korjaus:** pelkkä `MEGA.lvl` ei riitä. Tarkista myös, että maan pinta on ladattu (`snwRdy`).

## 356. Vieraan lumi eri tahdissa kuin isännän (v4.89)
- **Oire:** vieraalla oli eri määrä lunta kuin isännällä.
- **Syy:** `flags.snw` tuli vain liittyessä, ja sen jälkeen jokainen kone laski omaansa.
- **Korjaus:** määrä säätietojen mukana (`nwEnv` `sn`, tarkistus `nwFin`). `snwLevel` sietää kellon pienen korjauksen taaksepäin.

## 357. Kertailmoitus katoaa tai toistuu (v4.89)
- **Oire:** vuodenajan ilmoitus jäi tulematta, jos vaihtuminen osui uneen tai valikkoon. Moninpelissä kellon korjaus vaihtumisen kohdalla olisi voinut toistaa sen.
- **Korjaus:** avain on kasvava järjestysnumero. Se merkitään nähdyksi vasta, kun ilmoitus on näytetty, eikä pieni askel taaksepäin muuta sitä.

## 358. Verkkotestissä suljettu selain jää "lataamaan" (v4.89)
- **Oire:** uni ei käynnistynyt testissä: isäntä laski mukaan pelaajan, jonka selain oli jo suljettu.
- **Syy:** testi sulki selaimen heti grafiikan vaihdon jälkeen. Latausluvan (`netBusy`) aikana isäntä odottaa pelaajaa tarkoituksella.
- **Korjaus:** testissä pelaaja lähtee pelistä oikein (`netStop()`) ennen selaimen sulkemista. Hitaalla testikoneella odota ehtoa, älä kiinteää aikaa.

## 359. Pieni ero pinnassa teki uuden varjostimen (v4.89)
- **Oire:** (huomattiin ennen julkaisua) eläinten ohuempi lumi `#define`illa olisi kaksinkertaistanut olentojen varjostimet, ja olennon ilmestyminen olisi voinut nykäistä.
- **Korjaus:** ero arvona: sama koodi ja sama `matHook`-tunniste, `sh.uniforms.uLv` materiaalin mukaan (three.js kutsuu `onBeforeCompile`n jokaiselle materiaalille, vaikka varjostin on yhteinen). Anna arvo aina molemmille, muuten edellisen materiaalin arvo jää voimaan.

## 360. `netfps` GIGA=2: vedenläiskytys jää joskus näkymättä (v4.89)
- **Oire:** rivi "veteen hyppy: läiskytys ja kuplat" kaatui noin kerran neljästä ajosta.
- **Syy:** testi, ei peli. Hyppääjä pantiin veden ylle ennen laskurien nollausta, joten hän ehti joskus pudota veteen ennen mittausta.
- **Korjaus:** mitattava tapahtuma käynnistetään vasta nollauksen jälkeen (`N`:n oma funktio), ei valmistelussa.

## 361. Herätessä ruudulle jäi vedenalainen sinisyys ja kuplat (v4.90)
- **Oire:** hahmo hukkui tai kuoli veden lähellä, ja heräämisen jälkeen ruutu oli yhä sinertävä ja kuplia näkyi.
- **Syy:** kuolinkamera ja heräämiskamera palasivat `updateCamera`sta ennen riviä, joka laskee `CAM_UW`:n. Arvo jäi siihen, mitä se oli kuollessa.
- **Korjaus:** oma funktio `camUwTick`, jota jokainen kamera kutsuu (kuolema, herääminen, istuminen, tavallinen). Kun kamera siirtyy kerralla yli `CAM_JUMP`, `uwReset` tyhjentää kuplat ja sävyn heti. Uusi kamera → kutsu `camUwTick`iä.

## 362. Soihdun valo vilkkui sateessa (v4.90)
- **Oire:** valo sammui ja syttyi monta kertaa sekunnissa sateessa.
- **Syyt:** (1) soihtu paloi tihkussa ja sammui vasta kovassa sateessa, ja sateen määrä heilui rajan molemmin puolin. (2) Kylmän tärinä liikutti valoa käden mukana kolme senttiä ruudussa, jolloin varjot välkkyivät.
- **Korjaus:** `torchWet()`: mikä tahansa sade taivasalla sammuttaa soihdun, sama raja ja 2 s muisti kuin palavalla pelaajalla (`rainOnPlayer`). Sateessa se ei syty uudelleen edes tulen vieressä, katon alla syttyy. Valo häivytetään (`TL_IN`, `TL_OUT`) ja se seuraa kättä pehmeästi (`torchFollow`).
- **Sääntö:** valon tai tehosteen kytkin ei saa riippua suoraan heiluvasta arvosta. Tarvitaan muisti tai kaksi eri rajaa.

## 363. Heräämisen loppu nytkähti (v4.90)
- **Oire:** noustessa hahmo hypähti juuri ennen kuin sai ohjauksen. Miekka tai soihtu sojotti makaavan hahmon vatsasta.
- **Korjaus:** lopussa asento liukuu siihen seisontaan, jonka peli piirtää seuraavaksi (`WK_MIX`), ja käsiesineet otetaan käteen vasta noustessa (`wakeHands`, `WK_HAND`).
- **Muut pelaajat:** hitaalla koneella toisen pelaajan nousu jäi kesken, kun hän itse oli jo ylhäällä, ja hahmo hyppäsi seisomaan (löytyi `kohtaustesti` OSA=3:lla). Nyt nousu viedään loppuun alle sekunnissa hänen kohdallaan (`o.wkE`). Sama koskee kaikkia lippubitillä ohjattuja asentoja: bitin sammuminen ei saa katkaista asentoa kesken.

## 364. Kolmiulotteisen hangen reuna näkyi ympyränä (v4.90)
- **Oire:** hanki loppui jyrkkään reunaan pelaajan ympärillä, ja sen jälkeen lumi oli litteää ja eri sävyistä.
- **Syy:** paksuus päättyi lyhyellä matkalla, ja maan lumi peitti vain 94 % eri värillä kuin hanki.
- **Korjaus:** hanki ohenee pitkällä matkalla epäsäännöllisesti (`hkE`, kohina) ja painuu maan sisään. Kun hanki on paksu, maan lumi saa saman värin ja täyden peiton (`SNW.K`). Verkko on tiheä vain lähellä (`hkGeo`, `HK_F`), kauempana joka toinen kärki, ja rajalla kolmio puolitetaan, joten rakoja ei jää. Kolmioita kolmasosa entisestä (50 562 → 16 016).
- **Testissä:** jäljet viedään näytönohjaimelle enintään 15 kertaa sekunnissa (`HK.up`, oikea kello). Nopeasti ajetussa testissä pitää asettaa `HK.up=-1e9;HK.db=true;hkTick(0,1)` ennen kuvaa, muuten jäljet näyttävät puuttuvan.

## 365. Vihreät tupsut hangessa ja kaksi eri lumen väriä (v4.90)
- **Oire:** pienet heinätupsut jäivät vihreiksi keskellä hankea, ja lumen sävy vaihteli pinnasta toiseen.
- **Syy:** pienten kasvien materiaali (`goMat`) ei lukenut lumen määrää. Lumen väri oli kirjoitettu jokaiseen varjostimeen erikseen.
- **Korjaus:** `GO_SNW` kasveille ja yhteinen väri `SNW_C`. Uusi luminen pinta → käytä niitä.

## 366. Nappi `<label>`in sisällä painuu itsestään (v4.90)
- **Oire:** asetuksen nimeä napauttaessa asetus palautui oletukseen.
- **Syy:** `label` välittää napautuksensa ensimmäiselle sisällään olevalle napille.
- **Korjaus:** palauta-merkki on `<span class="rst" data-rst>`, ja sen painallus kuunnellaan yhdestä paikasta (`rowReset`).

## 367. Jalat liukuivat maassa (v4.90)
- **Oire:** eläinten tassut ja hahmon jalat liukuivat kävellessä ja juostessa.
- **Syy:** jalka heilui kiinteässä tahdissa eikä vauhti vaikuttanut askeleen pituuteen.
- **Korjaus:** askeleen pituus lasketaan vauhdista (`js/gaits.js`). Tassu pysyy paikallaan niin kauan kuin se kantaa painoa, ja askellaji (käynti, ravi, laukka) valitaan vauhdin ja koon mukaan. Liuku on testissä 1–2 % vauhdista.
- **Testissä:** jokaisen jalan maakosketus mitataan sen omasta alimmasta kohdasta, ei kaikkien jalkojen alimmasta (muuten pienen suden laukasta jäi välillä liian vähän mitattavaa).

## 368. Taisteluanimaatio ei saa muuttaa osumia (v4.90)
- **Vaarat, jotka löytyivät tehdessä:** (1) käden asento jäi piirron jälkeen voimaan → seuraava isku lähti väärästä paikasta, (2) nolla etäisyys antoi `NaN`-kulman ja hahmo katosi, (3) keihään kärki osoitti sivulle, koska sen ote on eri kuin miekan.
- **Korjaus:** asento lasketaan vain piirron ajaksi (`anPose` → `anRest`), `duLimbs` tarkistaa luvut, ja keihäällä on oma ranteen kierto. Terä on suoraan edessä täsmälleen pelin osumahetkellä.
- **Tarkistus:** sama taistelu ajetaan neljällä animaatiolla: vahingon hetki ja määrä, paikka ja kestävyys ovat täsmälleen samat.

## 369. Pöly jäi tummaksi kirkkaan valon vieressä (v4.90)
- **Oire:** pahuuden purkauksessa pölypatsas oli yöllä likaisen ruskea, vaikka sen keskellä loistaa vihreä valo.
- **Syy:** hiukkasten varjostin luki vain auringon ja taivaan valon.
- **Korjaus:** valopatsas ja leimahdus annetaan varjostimelle (`uG`: paikka ja kaksi voimakkuutta). Pöly kirkastuu patsaan puolelta. Maassa etenee valorintama (`gloW` render.js, `uGlo`), joka on 0 aina, kun purkausta ei ole.

## 370. Moninpelitestin mittaus kaatuu ilman pelin vikaa (v4.90)
- **Lyönnin vana puuttuu (`netfps` GIGA=2):** `js/duel.js` piirtää vanan itse (`duTrail`), eikä `ftSwing`iä enää kutsuta Realistisessa ja Elokuvamaisessa. Testi laskee nyt kummankin. Kun korvaat funktion toisella, etsi vanha nimi myös `tools/`-kansiosta.
- **Peuran jälkiä ei löydy (`lumitesti` OSA=4):** peura juoksi hangen alueen ulkopuolelle ennen mittausta. Liikkuva kohde mitataan liikkeen aikana.
- **Susi "hyppää" (`kohtaustesti` OSA=2):** isännän kone jumittui kuormassa puoli sekuntia. Sallittu matka lasketaan ruudun kestosta ja viestien välistä, ei kiinteänä.
- **Aikaraja täynnä (`mallitesti`, `vaihtotesti`):** kolme raskasta testiä yhtä aikaa neljällä ytimellä on liikaa. Aja Gigaa lataavat testit yksin tai enintään kaksi rinnakkain.

## 371. Kuoleman tärähdys purkautui vasta herätessä (v4.90)
- **Oire:** ruutu heilahti jopa 1,2 m heti heräämisen jälkeen, kun hahmo oli kuollut pomon tömistykseen. Löytyi, kun heräämisen tarkistusrivi kaatui yhden kerran kolmesta ajosta.
- **Syy:** `shakeAmt` pienenee vain tavallisessa kamerassa. Kuolin- ja heräämiskamera palaavat ennen sitä, joten tärähdys jäi odottamaan.
- **Korjaus:** jokainen kamera kuluttaa tärähdystä, ja `wakeStart` nollaa sen.
- **Sääntö:** satunnaisesti kaatuva rivi selvitetään aina. Se oli tässäkin oikea vika.

## 372. Kamera hyppäsi herätessä seinän tai puun vieressä (v4.91)
- **Oire:** heräämisen aikana kuva hypähti jopa metrin, jos vieressä oli puu tai seinä.
- **Syy:** kamera kiertää hahmon ympäri. Kun este tuli väliin, kamera siirtyi eteen yhdessä ruudussa.
- **Korjaus:** `camFree(tgt,yaw,dist)` katsoo kierron 0,1–0,7 s eteenpäin (`wakeOrbit(ahead)`), ja kamera lähestyy hahmoa jo ennen estettä. Hyppy on nyt enintään 0,26 m.
- **Näin se löytyi:** tarkistusrivi kaatui kerran satunnaisesti. Uusi rivi pystyttää seinän viereen joka kerta.

## 373. Puhelimen napautus avasi ikkunan ja sulki sen saman tien (v4.91)
- **Oire:** *Uusi maailma* -ikkuna välähti ja katosi, tai napautus painoi ikkunan nappia sen alta.
- **Syy:** ikkuna aukeaa sormen noustessa (`pointerup`), mutta selain lähettää vielä perään hiiritapahtumat (`mousedown`, `mouseup`, `click`) samaan kohtaan. Ne osuivat jo uuteen ikkunaan.
- **Korjaus:** `wmDlg` nielee hiiritapahtumat 350 ms avaamisen jälkeen (`WM_GUARD`).
- **Sääntö:** ikkuna, joka aukeaa `pointerup`-tapahtumasta, tarvitsee saman suojan. Testaa aina oikealla `tap`-painalluksella, ei `click()`-kutsulla.

## 374. Pienen puhelimen reppu näytti kuusi ruutua rivillä (v4.91)
- **Oire:** alle 700 pikselin levyisellä puhelimella pikapaikat 1–8 jakautuivat kahdelle riville.
- **Syy:** ruudukon leveys laski sarakkeet itse (`auto-fill`), vaikka repussa on aina kahdeksan saraketta.
- **Korjaus:** `#inv .grid` on aina 8 × 52 px, ja koko reppu pienennetään ruudulle (`fitInv`).

## 375. Paneeli muutaman pikselin ruutua leveämpi (v4.91)
- **Oire:** 1024 pikselin näytöllä kalastajan pöydän ja kalakirjan reunat jäivät ruudun ulkopuolelle.
- **Syy:** `max-width` ei laske mukaan täytettä ja reunusta.
- **Korjaus:** vara 64 px (täyte, reunus ja marginaali). `valikkotesti.mjs` mittaa jokaisen näkymän seitsemällä näytöllä.

## 376. Saaliin lappu ehti kadota paneelin takana (v4.91)
- **Oire:** kalastuksen saalislappu oli poissa, kun sulki repun tai kartan.
- **Syy:** lapun aika kului, vaikka paneeli peitti sen.
- **Korjaus:** aika pysähtyy, kun paneeli on auki (`lappu`, fishphys.js).

## 377. Videon testaus paikallisella palvelimella (v4.91)
- **Oire:** testi kelasi videon loppuun, mutta se hyppäsi takaisin alkuun.
- **Syy:** `python3 -m http.server` ei tue osittaisia latauksia (Range). GitHub Pages tukee.
- **Ohje:** `introtesti.mjs` ajetaan lyhyellä pätkällä (`KLIPPI=`), tai oikealla videolla palvelimesta, joka tukee Range-pyyntöjä. Testiselain ei osaa H.264:ää, joten se toistaa webm-version.

## 378. Vinkki peitti löydetyn alueen nimen (v4.91)
- **Oire:** illalla uudelle alueelle tullessa *Vinkki*-kortti oli alueen nimen päällä.
- **Syy:** alueiden nimet kulkevat omassa jonossaan (`zoneQ`), eivätkä vinkit tienneet siitä.
- **Korjaus:** nimi odottaa, kunnes vinkki on luettu (enintään 12 s), ja vinkki odottaa nimeä. Kiireellinen vinkki (`TIP_NOW`: jahti, terveys, uinti) näkyy heti nimen alapuolella (`#tutTip.lo`).

## 379. Puhelimen kosketusohjauksen pienet viat (v4.91)
- **Virheilmoitus keskeytyneestä kosketuksesta:** kun puhelu tai ilmoitus katkaisi kosketuksen, peli yritti estää tapahtuman, jota ei voi estää (`touchcancel`). Korjaus: `if(e.cancelable)e.preventDefault()`.
- **Kartan sulkuruksi kompassin päällä:** puhelimella kompassi piirretään nyt ruksin vasemmalle puolelle (`drawWindCompass`, `MAPFK>1`).
- **Testi:** `puhelintesti.mjs` painaa jokaista nappia oikeilla kosketuksilla neljällä ruutukoolla, myös kolmella sormella yhtä aikaa.

## 380. Kartta näytti löytämättömien leirien sängyt (v4.91)
- **Oire:** uuden maailman kartalla oli heti oransseja merkkejä pilvien päällä.
- **Syy:** leirien sängyt ovat tavallisia rakennusosia, ja kartta merkitsi kaikki sängyt ja työpenkit tutkimisesta välittämättä.
- **Korjaus:** `mapMarkers` (ui.js) piirtää sängyn ja työpenkin vain tutkitulla alueella (`isExplored`). Oma sänky näkyy aina, koska pelaaja on käynyt sen luona.

## 381. Moninpelissä herääminen katkesi, kun kuva pätkähti (v4.91)
- **Oire:** hahmo hyppäsi kesken heräämisen seisomaan, eivätkä muut välttämättä nähneet nousua lainkaan. Näkyi hitaalla koneella ja puhelimella juuri uudelleen syntyessä.
- **Syy:** kun ruutua ei piirretä puoleen sekuntiin, moninpelin ajastin (`netBgStep`) olettaa pelin olevan taustalla ja lopetti heräämisen heti. Sama ajastin käy myös näkyvissä olevassa pelissä, joka vain pätkii.
- **Korjaus:** `wakeBg` (gestures.js): heti loppu vain, kun sivu on oikeasti piilossa (`document.hidden`). Muuten nousun kello etenee pätkän verran ja animaatio jatkuu.
- **Opetus:** `netBgStep` ei tarkoita, että peli on taustalla. Tarkista `document.hidden`, jos jokin pitää keskeyttää.
- **Testi:** `kohtaustesti.mjs` osa 3 mittaa vieraan oman nousun keston ja sen, milloin nousu loppuu isännän näkymässä.

## 382. Moninpelissä pomon heräämiskarjaisu tuli vieraalle kahdesti tai ei lainkaan (v4.92)
- **Oire:** vieras sai ilmoituksen "Jäätär herää!" ja karjaisun kahdesti noin kahden sekunnin välein. Kalmanvartijan karjaisu ja ilmoitus saattoivat puuttua kokonaan.
- **Syy:** nukella oli sama merkki `m.woke` sekä isännän tiedolle (`ex.w`) että omalle animaatiolle. Jos isännän tieto ehti ensin, oma karjaisu jäi pois. Ulottuvuuspomolla karjaisu lisäksi pakotettiin uudelleen nousun lopussa.
- **Korjaus:** nukella oma merkki `m.nHow` ja yksi funktio `nbHowl` (netboss.js): karjaisu täsmälleen kerran nousua kohti, nollaus vasta kun pomo nukkuu. Jos vieraan kuva pätkii ja nousun loppu jää väliin, karjaisu tulee heti taistelun alkaessa, kunhan vieras näki pomon nukkuvan tai nousevan.
- **Opetus:** verkosta tuleva tila ja oma "jo näytetty" -merkki pidetään erillään.
- **Testi:** tarkistusrivi v4.92 (tieto ennen ja jälkeen animaation, molemmat pomolajit) ja `ilmoitustesti.mjs` osa 3.

## 383. Tarkistuksen satunnaiset kaatumiset: kalaton rantaruutu ja päälle jäänyt kuolemattomuus (v4.92)
- **Oire:** `tarkistus.mjs` kaatui harvoin riveillä "v3.06 iso päivitys" (`null … 'type'`) ja "v2.25 karhu" (osuma 0). Uusi ajo meni läpi.
- **Syy:** testin arpoma heitto osui matalaan ruutuun, jossa ei ole kalavettä (`wbAt` = null), ja testi pakotti silti tärpin. `fishActivity(null)` kaatui, ja testin asettama `P.invul` jäi päälle, joten karhun isku ei vahingoittanut.
- **Korjaus:** `fishWaitPlan` kestää kalattoman veden (ei tärppiä, kuten heitossa jo ennestään). Testi arpoo uuden paikan ja nollaa `P.invul`in aina `finally`-lohkossa.
- **Sääntö:** satunnainen kaatuminen on aina selvitettävä. Ajo tulostaa nyt siemenen: `SIEMEN=<luku>` toistaa saman arvonnan.

## 384. Jalat menivät kiven läpi, ja kiven osuma riippui katsojan grafiikasta (v4.93)
- **Oire:** hahmo upposi viistoon kiveen polvia myöten tai seisoi ilmassa kiven vieressä. Megalla ja Gigalla kivi näytti eri kokoiselta kuin se, johon törmättiin.
- **Syy:** kiven osuma oli pystysuora putki (yksi säde), ja päällä seisottiin puolen säteen tasaisella kiekolla. Megan varjostin muutti lisäksi kiven muotoa vain kuvassa.
- **Korjaus:** `nodeShape` (resources.js) laskee kiven todellisen muodon kerran perusmallista: säde 48 suuntaan ja 24 korkeudella. `colR` kertoo säteen, `colTop` pinnan korkeuden suoraan kolmioista. Koon vaihtelu `rockVar` on nyt kiven omassa matriisissa, joten se on sama kaikille.
- **Kuopat:** säde-taulukko täyttää kuopat, joten jalat leijuivat paikoin 0,3–0,7 m. `colTop` lukee pinnan kolmioista, kuitenkin enintään `COL_DIP` 0,45 m taulukkoa alempaa, ettei kuopan reuna työnnä seisojaa ulos.
- **Sääntö:** osumakoodi ei lue `SET`- eikä Mega-arvoja. Uusi osumatarkistus ympyrälle `colR` (ei `c.r`), laatikolle `boxNear` (ei `clamp`).
- **Testi:** `lapitesti.mjs` osa 1 vertaa törmäyksiä Low'sta Gigaan ja puhelimeen: täsmälleen samat.

## 385. Hienoilla rakennusosilla ei ollut osumaa 45 asteen kulmassa (v4.93)
- **Oire:** vinoon rakennetun hienon seinän tai pöydän läpi käveltiin.
- **Syy:** `worldBoxes` luki pilkonnan tarkkuuden kentästä `fine`. Hienoilla muunnelmilla sama kenttä on teksti (perusosan nimi), joten laskusta tuli NaN ja laatikot jäivät pois.
- **Korjaus:** `+PIECES[t].fine||.4`.
- **Testi:** tarkistusrivi v4.93 käy läpi kaikki hienot osat vinossa, `lapitesti.mjs` osa 3 vertaa näkyvää mallia ja osumaa.

## 386. Peruspelin askeleet leijuivat ja raajat menivät esteiden läpi (v4.93)
- **Oire:** pelin omissa animaatioissa juoksevan jalat olivat 5–21 cm ilmassa, kyykyssä jalka meni maan sisään ja hyppyyn siirryttiin yhdessä ruudussa. Keihäs taittui kädessä, tikkailla kädet eivät liikkuneet.
- **Syy:** jalkojen kulmat olivat pelkkiä siniaaltoja, joita ei verrattu maahan.
- **Korjaus:** `js/askel.js`: `akStep` ja `akMobStep` laskevat ensin jalkapohjan paikan ja sitten nivelet. `akFreeAll` nostaa tai siirtää jalan esteestä juuri ennen piirtoa ja palauttaa asennon heti sen jälkeen.
- **Sääntö:** uusi kaksijalkainen asento kulkee samaa reittiä (`anSave`/`anRest`), jotta osumat, tallennus ja verkko eivät näe sitä.
- **Testi:** `lapitesti.mjs` osa 2 kävelee esteitä päin joka suunnasta kaikissa animaatioasetuksissa.

## 387. Usva ja savu liikkuivat liian nopeasti eivätkä välittäneet säästä (v4.93)
- **Oire:** maausva kiisi, savu kallistui eri suuntaan kuin puut ja sade putosi 26–35 m/s.
- **Syy:** jokaisella efektillä oli oma nopeuskertoimensa suoraan tuulen huippunopeudesta.
- **Korjaus:** yksi ilmavirta `airV(korkeus)` ja usvan määrä `mistK()` (environment.js). Sade `rainV()` 5–11 m/s, lumi noin 1 m/s.
- **Testi:** `saatesti.mjs` mittaa nopeudet m/s eri säillä ja kahdella FPS:llä.

## 388. Giga → Low jätti kuvan efektit ja Gigan muistin (v4.93)
- **Oire:** yksinkertaisessa valikossa Low ei poistanut kuvan efektejä eikä Gigaa, ja peli pysyi raskaana.
- **Syy:** esiasetukset eivät tarkoituksella koske Mega-kytkimiin eivätkä BETA-efekteihin. Lisäksi `megaApply` vain piilotti mallit: noin 140 Mt jäi muistiin.
- **Korjaus:** `presetPick` (settings.js:n säädin) siivoaa Low'ssa ja Low+:ssa kaiken, `lookBack` palauttaa. `memFree` vapauttaa ylemmän tason mallit ja kuviot 1,5 s kuluttua vaihdosta.
- **Sääntö:** uusi Mega- tai Giga-välimuisti (Map, tekstuuri, geometria) → rivi `memFree`en. Uusi raskas lisä → `XGFX_MAX`, jolloin Low poistaa sen itse.
- **Testi:** `muistitesti.mjs` osa 1: kuva ja muisti Gigan jälkeen vastaavat tuoretta Low'ta.

## 389. Puhelimella peli kaatui korkeilla grafiikoilla (v4.93)
- **Todennäköisin syy (mitattu puhelimen näkymällä, ei oikealla laitteella):** selain sulkee sivun, kun muisti loppuu. Eniten veivät 4096-varjokartta (lähes 100 Mt), tulen varjot 1024 (lähes 50 Mt), kaikki sään äänet purettuina (113 Mt) ja pintakuvioiden toinen kopio (22 Mt).
- **Korjaus:** `phSun` 3072, `phPt` 512, äänet vasta tarvittaessa ja pois, kun niitä ei ole käytetty (`ambLiteTick`), kuvioiden kopio pois lähetyksen jälkeen (`mgSlim`). Tietokoneella kaikki ennallaan.
- **Sääntö:** uusi iso tekstuuri tai varjokartta → raja puhelimelle `phMem()`-ehdolla.
- **Testi:** `muistitesti.mjs` osa 4.

## 390. Kaatunut peli palasi alkuun eikä samaan maailmaan (v4.93)
- **Oire:** puhelin latasi sivun itse uudelleen, ja pelaaja löysi itsensä päävalikosta.
- **Korjaus:** pelin aikana merkki `hmo_run`, jonka tavallinen sulkeminen pyyhkii. Jos merkki on jäljellä sivun auetessa, boot.js `crashBack` avaa saman maailman tai huoneen, ja `crashLight` keventää grafiikkaa. Kolmas kaatuminen 10 minuutissa jää valikkoon, ettei synny silmukkaa.
- **Näytönohjaimen katkos** (`webglcontextlost`): peli tallentaa ja lataa sivun itse (`ctxLost`). Vieras varmistaa hahmonsa isännälle ennen latausta.
- **Sääntö:** tarkoituksellinen uudelleenlataus kesken pelin ei saa näyttää kaatumiselta: `pagehide` pyyhkii merkin.
- **Testi:** `muistitesti.mjs` osat 2, 3 ja 5.

## 391. Latausruutu loppui ennen kuin Giga oli valmis (v4.93)
- **Oire:** sivun uudelleenlatauksen jälkeen peli alkoi tavallisilla malleilla ja nyki, kun Giga laskettiin vasta pelin aikana.
- **Syy:** uudelleenlatauksen kautta maailmaan mentäessä latausruutu suljettiin suoraan `__ldDone`-kutsulla, eikä `ldMega` ehtinyt odottaa.
- **Korjaus:** `window.__ldGo` → `ldMega` → `ldPrewarm` → `__ldDone`. Lisäksi `pageStale` päättää, tarvitaanko uudelleenlataus: edellinen maailma muistissa, Mega-taso vaihtunut tai mallien asetukset muuttuneet.
- **Testi:** `muistitesti.mjs` osa 3 ja tarkistusrivi v4.93.

## 392. Paksua kaadettua tukkia ei voinut hakata (v4.93, löytyi ennen julkaisua)
- **Oire:** kirveen isku yli 1,3-kertaisen puun tukkiin ei tehnyt mitään. Ohuet tukit toimivat.
- **Syy:** tukin osuma vaihtui ympyröistä vinoiksi laatikoiksi (KORJAUKSET 384). Laatikko esti näköyhteyden, joten tukki peitti itsensä. Myös kamera ja olentojen katse olisivat pysähtyneet siihen.
- **Korjaus:** `c.thru` = kiinteä este, jonka läpi näkee kuten ennen (tukit, leirin taljateline). `pointBlocked` ja `sightBlocked` ohittavat sen, nuolet ja veripisarat eivät. Tukin päällä kuuluu puun ääni.
- **Jumiin tukin sisään:** paloista koottu tukki työnsi hahmon palasta toiseen. `c.thru===2` työntää aina vain sivulle.
- **Rakentaminen:** vinon esteen vieressä verrataan sen omaa alaa (`boxOver`), ei koko kierrettyä suorakaidetta.
- **Opetus:** kun törmäyksen muoto vaihtuu ympyrästä laatikoksi, tarkista myös näköyhteys, kamera, lyönti, äänen pinta ja rakentaminen.
- **Testi:** `nettest.mjs` rivi v4.58 (löysi vian) ja tarkistusrivi v4.93.
