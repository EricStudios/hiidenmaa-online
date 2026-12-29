/* Hiidenmaa – pieces.js
   Rakennusosat (PIECES): mitat, törmäyslaatikot, mallit, lisäys ja poisto */
'use strict';

/* ---------------- BUILD PIECES ---------------- */
// Rakennusmitat. Pelaaja on 1,8 m pitkä, joten oviaukon on oltava selvästi korkeampi.
const G=2.5;      // rakennusruudukon koko (m): lattia G×G, seinän leveys G
const WH=2.6;     // seinän ja pylvään korkeus (m)
const DOOR_W=1.7, DOOR_H=2.3; // oviaukon leveys ja korkeus (m)
const TENT={W:3.2,H:2.6,L:3.2},TENT_IN=.72,TENT_CEIL=1.55,TENT_SEE=2.5;   // v2.98 teltta: leveys, korkeus, pituus; sisätila |x| < TENT_IN, matala katto (kyykyssä mahtuu, seisten ei)
const BENCH_R=20; // työpenkin rakennusalueen säde (m)
const STEP_N=6;   // portaiden askelmat: WH/STEP_N pitää olla selvästi alle STEPUP (0,55 m)
// cat = valikkovälilehti, alku:1 = näkyy myös Alkupeli-välilehdellä. base = muoto otetaan toisesta osasta, stone:1 = kivimateriaali.
const PIECES={
  lattia:{n:'Puulattia',req:{puu:2},hp:120,snap:'floor',cat:'seinat',alku:1},
  seina:{n:'Puuseinä',req:{puu:2},hp:150,snap:'wall',cat:'seinat',alku:1},
  ikkunaseina:{n:'Aukkoikkuna',req:{puu:2},hp:130,snap:'wall',cat:'seinat'},
  lasiikkuna:{n:'Puinen lasi-ikkuna',req:{puu:2,lasi:1},hp:100,snap:'wall',cat:'seinat',base:'ikkunaseina',glass:'ikkunaseina'},   // v2.07: lasi estää kulun, nuolet ja sateen, näkee läpi; rikkoutuessa → aukkoikkuna
  rautaovi:{n:'Rautaovi',req:{rauta:4,puu:2},hp:900,snap:'wall',cat:'seinat',base:'ovi',iron:1},   // v2.07
  seina_k2:{n:'Puoliseinä pysty',req:{puu:1},hp:80,snap:'wall',cat:'seinat',dim:[G/2,WH]},
  seina_k4:{n:'Neljäsosaseinä pysty',req:{puu:1},hp:50,snap:'wall',cat:'seinat',dim:[G/4,WH]},
  seina_m2:{n:'Puoliseinä vaaka',req:{puu:1},hp:80,snap:'wall',cat:'seinat',dim:[G,WH/2]},
  seina_m4:{n:'Neljäsosaseinä vaaka',req:{puu:1},hp:50,snap:'wall',cat:'seinat',dim:[G,WH/4]},
  tervaslattia:{n:'Tervaslattia',req:{tervaspuu:2},hp:240,snap:'floor',cat:'seinat'},
  tervasseina:{n:'Tervasseinä',req:{tervaspuu:2},hp:300,snap:'wall',cat:'seinat'},
  ovi:{n:'Puuovi',req:{puu:4},hp:130,snap:'wall',cat:'seinat',alku:1},
  vinoseina:{n:'Vinoseinä',req:{puu:1},hp:90,snap:'wall',cat:'seinat',flip:1},
  kolmio:{n:'Päätykolmio',req:{puu:1},hp:90,snap:'wall',cat:'seinat',flip:1},
  katto:{n:'Olkikatto',req:{puu:2},hp:100,snap:'cell',cat:'katot',alku:1,roof:1},
  katto_loiva:{n:'Loiva olkikatto',req:{puu:2},hp:100,snap:'cell',cat:'katot',roof:1},
  harjakatto:{n:'Harjakatto',req:{puu:3},hp:130,snap:'cell',cat:'katot',roof:1},
  kattokulma:{n:'Olkikaton ulkokulma',req:{puu:3},hp:100,snap:'cell',cat:'katot',roof:1},   // v3.85 kattokulmat (roofCorner): räystäät kahdella sivulla
  kattosisakulma:{n:'Olkikaton sisäkulma',req:{puu:3},hp:100,snap:'cell',cat:'katot',roof:1},
  kattokulma_loiva:{n:'Loivan olkikaton ulkokulma',req:{puu:3},hp:100,snap:'cell',cat:'katot',roof:1},
  kattosisakulma_loiva:{n:'Loivan olkikaton sisäkulma',req:{puu:3},hp:100,snap:'cell',cat:'katot',roof:1},
  palkki:{n:'Palkki',req:{puu:1},hp:70,snap:'wall',cat:'palkit',poses:5},
  palkki2:{n:'Iso palkki',req:{puu:2},hp:130,snap:'wall',cat:'palkit',span2:1,poses:5},
  pylvas:{n:'Pylväs',req:{puu:1},hp:120,snap:'free',cat:'palkit',col:[.3,WH]},
  pylvas_ohut:{n:'Ohut pylväs',req:{puu:1},hp:70,snap:'free',cat:'palkit',col:[.16,WH]},
  pylvas_lyhyt:{n:'Lyhyt pylväs',req:{puu:1},hp:80,snap:'free',cat:'palkit',col:[.3,WH/2]},
  pylvas_pitka:{n:'Pitkä pylväs',req:{puu:2},hp:160,snap:'free',cat:'palkit',col:[.3,2*WH]},
  portaat:{n:'Raput',req:{puu:3},hp:120,snap:'cell',cat:'portaat'},
  portaat_ontelo:{n:'Portaat',req:{puu:4},hp:110,snap:'cell',cat:'portaat',poses:3},
  tikkaat:{n:'Tikkaat',req:{puu:2},hp:60,snap:'wall',cat:'portaat',poses:3},
  aita:{n:'Paaluaita',req:{puu:4},hp:260,snap:'wall',cat:'puolustus',mobProof:1},
  soihtuteline:{n:'Seisova soihtu',req:{puu:1,pihka:1},hp:50,snap:'free',cat:'valo',alku:1},
  // v1.41 (lista 4, kohta 20): seinäsoihtu – kiinnitetään seinän tai muun rakennuksen pystypintaan (wallMount), palaa 15 min, pihka lisää
  seinasoihtu:{n:'Seinäsoihtu',req:{puu:2,pihka:1,rauta:1},hp:50,snap:'free',cat:'valo',wallMount:1},
  tyopenkki:{n:'Työpenkki',req:{puu:10},hp:200,snap:'free',noBench:1,cat:'tyopisteet',alku:1},
  nuotio:{n:'Nuotio',req:{kivi:5,puu:2},hp:80,snap:'free',noBench:1,cat:'ruoka',alku:1},
  grilli:{n:'Grillinuotio',req:{kivi:6,puu:4,kupari:2},hp:100,snap:'free',noBench:1,cat:'ruoka'},
  patanuotio:{n:'Keittopatanuotio',req:{kivi:12,puu:6,rauta:2},hp:140,snap:'free',cat:'ruoka',lvl:10},   // v3.06 vaatii työpenkin lähelle   // v3.02 pata asennetaan erikseen (keittopata, ahjo)
  katiska:{n:'Katiska',req:{puu:4,naru:1},hp:60,snap:'free',cat:'viljely',lvl:4,noBench:1,water:1},   // v3.06 onkiminen (fish.js): pyydys veteen
  savustin:{n:'Savustin',req:{kivi:8,puu:6},hp:140,snap:'free',cat:'ruoka',lvl:5},   // v3.06 savukala
  kalapoyta:{n:'Kalastajan pöytä',req:{puu:6,naru:2},hp:120,snap:'free',cat:'viljely',lvl:3},   // v3.14 vavan kokoaminen, perkaus, pakkipaikka (tackle.js)
  kalanaulakko:{n:'Kalanaulakko',req:{puu:3,rauta:1},hp:40,snap:'free',cat:'viljely',lvl:3,wallMount:1},   // v3.06 ennätyskala seinälle
  palkintotaulu:{n:'Palkintotaulu',req:{puu:6,rauta:2,pihka:2},hp:60,snap:'free',cat:'viljely',lvl:6,wallMount:1},   // v3.27 kolme kalaa + kultaiset laatat
  pelto:{n:'Viljelylaatikko',req:{puu:4},hp:80,snap:'free',cat:'viljely',lvl:3,noBench:1},   // v3.06 viljely (farm.js); v3.07 nimi: 1 kylvö, 60 %/uni, 9 + siemen
  kohopenkki:{n:'Kohopenkki',req:{kivi:10,puu:4},hp:160,snap:'free',cat:'viljely',lvl:6,noBench:1},   // v3.07 kivireunainen, 4 kylvöä, 70 %/uni
  vedenkeraaja:{n:'Veden kerääjä',req:{kupari:4,rauta:2},hp:160,snap:'free',cat:'viljely',lvl:6},   // v3.06 sadevesi (pot.js waterTick)
  sulatin:{n:'Sulatusuuni',req:{kivi:20,puu:4},hp:300,snap:'free',cat:'tyopisteet'},
  ahjo:{n:'Ahjo',req:{kivi:10,kupari:6,puu:4},hp:300,snap:'free',cat:'tyopisteet'},
  roskakori:{n:'Roskakori',req:{puu:6},hp:120,snap:'free',cat:'tyopisteet',lvl:15,store:8,trash:1},   // v4.59 Tyhjennä → sisältö pois minuutissa (trash.js)
  sanky:{n:'Sänky',req:{puu:8,nahka:4},hp:100,snap:'free',cat:'kalusto',alku:1,fine2:.28},
  arkku:{n:'Arkku',req:{puu:10},hp:120,snap:'free',cat:'sailytys',alku:1,store:16},
  teltta:{n:'Teltta',req:{nahka:6,puu:4},hp:90,snap:'free',cat:'kalusto',fine:.12},
  karhumatto:{n:'Karhuntaljamatto',req:{karhuntalja:1},hp:60,snap:'free',cat:'kalusto'},
  // v3.86 käyttäjä: viisi koristekalustetta monipuolisin reseptein (puu/pihka, puu/naru, puu/rauta/nahka, kivi/hiekka/varpu, nahka/naru/sulka)
  ruokapoyta:{n:'Ruokapöytä',req:{puu:8,pihka:1},hp:110,snap:'free',cat:'kalusto',lvl:2},
  puupenkki:{n:'Puupenkki',req:{puu:5,naru:1},hp:80,snap:'free',cat:'kalusto',lvl:2},
  tuoli:{n:'Tuoli',req:{puu:4,naru:1},hp:60,snap:'free',cat:'kalusto',lvl:2},   // v3.89 istuttava (E)
  varpuruukku:{n:'Varpuruukku',req:{kivi:4,hiekka:2,puolukanvarpu:1},hp:50,snap:'free',cat:'kalusto',lvl:3},
  seinakilpi:{n:'Koristekilpi',req:{puu:4,rauta:1,nahka:1},hp:60,snap:'free',cat:'kalusto',lvl:4,wallMount:1},
  seinaryijy:{n:'Seinäryijy',req:{nahka:3,naru:2,sulka:2},hp:40,snap:'free',cat:'kalusto',lvl:5,wallMount:1},
  // v3.87 käyttäjä: viisi sisustusesinettä lisää (pelin teemaan: astiat, kangaspuut, kantele, hirvensarvet, Tapion veistos)
  astiahylly:{n:'Astiahylly',req:{puu:5,kivi:2,kulho:1},hp:50,snap:'free',cat:'kalusto',lvl:2,wallMount:1},
  kangaspuut:{n:'Kangaspuut',req:{puu:10,naru:4,nahka:1},hp:90,snap:'free',cat:'kalusto',lvl:3},
  kantele:{n:'Kantele',req:{puu:4,kupari:1,pihka:1},hp:30,snap:'free',cat:'kalusto',lvl:3,wallMount:1},
  hirvensarvet:{n:'Hirvensarvet',req:{luu:6,puu:3,naru:1},hp:50,snap:'free',cat:'kalusto',lvl:4,wallMount:1},
  tapionveistos:{n:'Tapion veistos',req:{puu:8,tervaspuu:2,sulka:1},hp:120,snap:'free',cat:'kalusto',lvl:5},
  /* v3.88 käyttäjä: 10 hienompaa muunnelmaa tason 30 (LVL_REW_MAX) jälkeen – yksi resepti 5 tason välein (35…80); sankarin laatta tasolla 85.
     Muunnelma rakentaa pohjamallin (buildPieceMesh) ja lisää koristeet (fineBase/fineSwap). */
  juhlapoyta:{n:'Juhlapöytä',req:{puu:12,pihka:2,kupari:2,nahka:2},hp:130,snap:'free',cat:'kalusto',lvl:35,fine:'ruokapoyta'},
  selkapenkki:{n:'Selkänojapenkki',req:{puu:8,naru:2,nahka:2,karhuntalja:1},hp:90,snap:'free',cat:'kalusto',lvl:40,fine:'puupenkki'},
  kanervaruukku:{n:'Kanervaruukku',req:{kivi:6,hiekka:4,puolukanvarpu:2,kupari:1},hp:60,snap:'free',cat:'kalusto',lvl:45,fine:'varpuruukku'},
  juhlakilpi:{n:'Juhlakilpi',req:{puu:6,rauta:3,kupari:3,nahka:2},hp:80,snap:'free',cat:'kalusto',lvl:50,wallMount:1,fine:'seinakilpi'},
  juhlaryijy:{n:'Juhlaryijy',req:{nahka:6,naru:4,sulka:4,pihka:1},hp:50,snap:'free',cat:'kalusto',lvl:55,wallMount:1,fine:'seinaryijy'},
  astiakaappi:{n:'Astiakaappi',req:{puu:12,kivi:3,kulho:2,rauta:1},hp:110,snap:'free',cat:'kalusto',lvl:60,fine:'astiahylly'},
  kanteleteline:{n:'Kantele telineessä',req:{puu:6,kupari:2,pihka:1,nahka:1},hp:50,snap:'free',cat:'kalusto',lvl:65,fine:'kantele'},
  hiidensarvet:{n:'Hiidenhirven sarvet',req:{luu:10,tervaspuu:2,naru:2,kupari:2},hp:60,snap:'free',cat:'kalusto',lvl:70,wallMount:1,fine:'hirvensarvet'},
  ukonveistos:{n:'Ukon kivipatsas',req:{kivi:20,rauta:2,tervaspuu:2},hp:200,snap:'free',cat:'kalusto',lvl:75,fine:'tapionveistos'},
  hiidentalja:{n:'Hiidenkarhun talja',req:{karhuntalja:2,nahka:4,sulka:2},hp:70,snap:'free',cat:'kalusto',lvl:80,fine:'karhumatto'},
  sankarinlaatta:{n:'Sankarin laatta',req:{puu:4,kupari:2,rauta:1},hp:60,snap:'free',cat:'kalusto',lvl:85,wallMount:1},
  tynnyri:{n:'Tynnyri',req:{puu:6},hp:90,snap:'free',cat:'sailytys',store:12},
  kiviseina:{n:'Kiviseinä',req:{kivi:5},hp:500,snap:'wall',cat:'kivi',alku:1},
  kivilattia:{n:'Kivilattia',req:{kivi:3},hp:400,snap:'floor',cat:'kivi',base:'lattia',stone:1},
  kiviikkuna:{n:'Kivinen aukkoikkuna',req:{kivi:5},hp:420,snap:'wall',cat:'kivi',base:'ikkunaseina',stone:1},
  kivilasiikkuna:{n:'Kivinen lasi-ikkuna',req:{kivi:5,lasi:1},hp:250,snap:'wall',cat:'kivi',base:'ikkunaseina',stone:1,glass:'kiviikkuna'},   // v2.07
  kiviovi:{n:'Kiviovi',req:{kivi:6,puu:2},hp:350,snap:'wall',cat:'kivi',base:'ovi',stone:1},
  kivipylvas:{n:'Kivipylväs',req:{kivi:2},hp:300,snap:'free',cat:'kivi',base:'pylvas',stone:1},
  kivipalkki:{n:'Kivipalkki',req:{kivi:2},hp:250,snap:'wall',cat:'kivi',base:'palkki',stone:1},
  kiviraput:{n:'Kiviraput',req:{kivi:6},hp:350,snap:'cell',cat:'kivi',base:'portaat',stone:1},
  kiviportaat_ontelo:{n:'Kivinen portaikko',req:{kivi:5},hp:300,snap:'cell',cat:'kivi',base:'portaat_ontelo',stone:1},
  kivitikkaat:{n:'Kivitikkaat',req:{kivi:3},hp:200,snap:'wall',cat:'kivi',base:'tikkaat',stone:1},
  kivi_k2:{n:'Kivipuoliseinä pysty',req:{kivi:3},hp:250,snap:'wall',cat:'kivi',base:'seina_k2',stone:1},
  kivi_k4:{n:'Kivineljäsosaseinä pysty',req:{kivi:2},hp:150,snap:'wall',cat:'kivi',base:'seina_k4',stone:1},
  kivi_m2:{n:'Kivipuoliseinä vaaka',req:{kivi:3},hp:250,snap:'wall',cat:'kivi',base:'seina_m2',stone:1},
  kivi_m4:{n:'Kivineljäsosaseinä vaaka',req:{kivi:2},hp:150,snap:'wall',cat:'kivi',base:'seina_m4',stone:1},
  kivipalkki2:{n:'Iso kivipalkki',req:{kivi:4},hp:400,snap:'wall',cat:'kivi',base:'palkki2',stone:1},
  kivipylvas_ohut:{n:'Ohut kivipylväs',req:{kivi:1},hp:150,snap:'free',cat:'kivi',base:'pylvas_ohut',stone:1},
  kivipylvas_lyhyt:{n:'Lyhyt kivipylväs',req:{kivi:1},hp:200,snap:'free',cat:'kivi',base:'pylvas_lyhyt',stone:1},
  kivipylvas_pitka:{n:'Pitkä kivipylväs',req:{kivi:4},hp:400,snap:'free',cat:'kivi',base:'pylvas_pitka',stone:1},
  kivivinoseina:{n:'Kivivinoseinä',req:{kivi:2},hp:250,snap:'wall',cat:'kivi',base:'vinoseina',stone:1,flip:1},
  kivikolmio:{n:'Kivinen päätykolmio',req:{kivi:2},hp:250,snap:'wall',cat:'kivi',base:'kolmio',stone:1,flip:1},
  kiviarkku:{n:'Kiviarkku',req:{kivi:8},hp:300,snap:'free',cat:'sailytys',base:'arkku',stone:1,store:18},   // v2.83 kiviversio +2 paikkaa (arkku 16)
  kivitynnyri:{n:'Kivitynnyri',req:{kivi:5},hp:250,snap:'free',cat:'sailytys',base:'tynnyri',stone:1,store:14},   // v2.83 +2 (tynnyri 12)
  // v2.83 (käyttäjä): kiviversiot myös aidasta ja seisovasta soihdusta (kalusteiden kiviarkku ja kivitynnyri olivat jo)
  kiviaita:{n:'Kivimuuri',req:{kivi:6},hp:600,snap:'wall',cat:'kivi',base:'aita',stone:1,mobProof:1},
  kivisoihtu:{n:'Kivinen soihtupylväs',req:{kivi:3,pihka:1},hp:200,snap:'free',cat:'kivi',base:'soihtuteline',stone:1},
  kivikatto:{n:'Kivikatto',req:{kivi:4},hp:300,snap:'cell',cat:'kivikatot',roof:1,base:'katto',stone:1},
  kivikatto_loiva:{n:'Loiva kivikatto',req:{kivi:4},hp:300,snap:'cell',cat:'kivikatot',roof:1,base:'katto_loiva',stone:1},
  kiviharjakatto:{n:'Kiviharjakatto',req:{kivi:5},hp:340,snap:'cell',cat:'kivikatot',roof:1,base:'harjakatto',stone:1},
  kivikattokulma:{n:'Kivikaton ulkokulma',req:{kivi:5},hp:300,snap:'cell',cat:'kivikatot',roof:1,base:'kattokulma',stone:1},   // v3.85
  kivikattosisakulma:{n:'Kivikaton sisäkulma',req:{kivi:5},hp:300,snap:'cell',cat:'kivikatot',roof:1,base:'kattosisakulma',stone:1},
  kivikattokulma_loiva:{n:'Loivan kivikaton ulkokulma',req:{kivi:5},hp:300,snap:'cell',cat:'kivikatot',roof:1,base:'kattokulma_loiva',stone:1},
  kivikattosisakulma_loiva:{n:'Loivan kivikaton sisäkulma',req:{kivi:5},hp:300,snap:'cell',cat:'kivikatot',roof:1,base:'kattosisakulma_loiva',stone:1},
};
const bt=t=>PIECES[t]&&PIECES[t].base||t;
const SMELT_DARK=new THREE.MeshStandardMaterial({color:0x0c0908,roughness:1});   // v2.84 sammuneen sulatusuunin tulisuu
const isTorch=t=>bt(t)==='soihtuteline'||t==='seinasoihtu';   // v2.83 seisova soihtu, kivinen soihtupylväs ja seinäsoihtu
const DET=m=>{m.userData.detail=true;return m;}; // yksityiskohtameshit (asetus: rakennusten yksityiskohdat)
const isFirePiece=t=>t==='nuotio'||t==='grilli'||t==='patanuotio';   // v3.02 keittopatanuotio
const fireLit=p=>p.data.fuel>0&&!p.data.out;   // v2.17: nuotio palaa (polttoainetta ja ei sateen sammuttama)
// Tulen jäljellä oleva palamisaika prosentteina täydestä (FUEL_MAX yksikköä × FIRE_UNIT s); yli 50 % ei voi lisätä.
// 100 % = palamisaika heti viimeisen polttoaineen lisäyksen jälkeen (p.data.full, s). fireRem/torchRem = jäljellä olevat sekunnit.
/* v2.91 POLTTOAINEET (käyttäjä): kaikki palavat samalla fysiikalla, soihdut pysyvät 2× pidempään samalla polttoaineella. Pihka 2× puuta parempi,
   hiili 10× puu. Soihdut: pihka 3 min (seinäsoihtu tunnin = 20 pihkaa), puu 1,5 min, hiili 15 min, enintään TORCH_CAP. Nuotio/grilli: yksikkö
   FIRE_UNIT 45 s (ennen 90 s): puu 1, pihka 2, hiili 10 yksikköä. */
/* v2.94 käyttäjä: jokainen polttoaine lämmittää 1,5× kauemmin (FUEL_K): soihdut pihka 4,5 min, puu 2¼ min, hiili 22,5 min; nuotio yksikkö 67,5 s.
   Sulatusuuni kuluttaa 2 puuta (tai 1/5 hiiltä) per sulatus (SMELT_WOOD). */
const FUEL_K=1.5,FIRE_UNIT=45*FUEL_K,FIRE_FUEL={puu:1,pihka:2,hiili:10},TORCH_FUEL={pihka:180*FUEL_K,puu:90*FUEL_K,hiili:900*FUEL_K},TORCH_CAP=3600,SMELT_WOOD=2;
const fireRem=p=>Math.max(0,p.data.fuel*FIRE_UNIT-p.data.burn),torchRem=p=>Math.max(0,p.data.burn);
const pctOf=(rem,p)=>Math.max(0,Math.min(100,Math.round(rem/Math.max(1,p.data.full||rem||1)*100)));
const firePct=p=>pctOf(fireRem(p),p),torchPct=p=>pctOf(torchRem(p),p);
/* v3.07 käyttäjä: "100/100" oli prosentti VIIMEISIMMÄSTÄ täytöstä (aina 100 heti lisäyksen jälkeen) – nyt näytetään jäljellä oleva aika / suurin mahdollinen (fuelCap). */
const fuelCap=p=>p.t==='patanuotio'?POT_FUEL_S:isTorch(p.t)?TORCH_CAP:FUEL_MAX*FIRE_UNIT,_fm=s=>(s/60).toFixed(1).replace('.',','),fuelText=(rem,p)=>`${_fm(rem)} / ${_fm(fuelCap(p))} min`;
function markFull(p){p.data.full=isTorch(p.t)?torchRem(p):fireRem(p);}
/* v3.00 käyttäjä: nuotio vs. grillinuotio – nuotiolla FIRE_SLOTS 2 paikkaa (ruoka kypsyy kivien päällä), grillillä 6 (2 tankoa × 3); grilli kypsentää
   GRILL_COOK_K nopeammin (30 % lyhyempi aika) ja ruoka palaa hiileksi vasta FIRE_BURN_K 3× kypsymisajasta (nuotio 2×). */
const FIRE_SLOTS={nuotio:2,grilli:6},GRILL_COOK_K=1/.7,FIRE_BURN_K={nuotio:2,grilli:3};
/* v3.02 käyttäjä: HIILOS – kun polttoaine loppuu, tuli hiipuu EMBER_T (10 min) hiillokseksi: paistaa EMBER_COOK_K (−20 %), ei avaa reseptejä,
   lämmittää puolella säteellä (EMBER_WARM_R), ei pelota olentoja, sade sammuttaa EMBER_RAIN_K (3×) nopeammin, polttoaine sytyttää heti uudelleen.
   Logiikka: emberTick (pot.js), malli coalBed (hehkuva hiilipeti kaikissa tulipaikoissa). */
const EMBER_T=600,EMBER_COOK_K=.8,EMBER_RAIN_K=3,EMBER_WARM_R=.5;
const emberOn=p=>!fireLit(p)&&(p.data.ember||0)>0;
function coalBed(g){const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.36,.07,9),new THREE.MeshStandardMaterial({color:0x2a1a12,emissive:0xff4a14,emissiveIntensity:.8,roughness:1}));m.position.y=.06;m.visible=false;g.add(m);
  for(let i=0;i<5;i++){const a=i*1.3,c=bx(.09,.06,.09,m.material,Math.cos(a)*.17,.1,Math.sin(a)*.17,false);c.rotation.y=a;c.visible=true;m.add(c);c.position.y=.04;}g.userData.coal=m;}
/* v3.02 KEITTOPATA – malli: kolmijalka + ketju, rautapata (pot), sisältö (soup), kansi (lid: päällä / nojaa kiveen). Tila: potInit/potVis (pot.js). */
const POT_MAT=new THREE.MeshStandardMaterial({color:0x2e2f33,metalness:.6,roughness:.55}),POT_SPO_MAT=new THREE.MeshStandardMaterial({color:0x1a1512,metalness:.3,roughness:.9});
function potModel(g){const W=MAT.wood,top=1.75;
  for(let i=0;i<3;i++){const a=i/3*TAU+.5,bx0=Math.cos(a)*.72,bz0=Math.sin(a)*.72,L=Math.hypot(.72,top);const leg=bxw(.08,L,.08,W,0,0,0);leg.position.set(bx0/2,top/2,bz0/2);leg.lookAt(0,top,0);leg.rotateX(Math.PI/2);g.add(leg);}
  g.add(bx(.04,.62,.04,mat(0x4a4a4e,{metalness:.6}),0,top-.31,0,false));
  const pot=new THREE.Group();pot.position.y=.5;
  const pts=[];for(const [r,y] of [[0,0],[.2,0],[.29,.06],[.33,.18],[.33,.32],[.31,.4],[.34,.43],[.34,.45],[.3,.45],[.28,.41],[.3,.32],[.3,.18],[.26,.07],[0,.05]])pts.push(new THREE.Vector2(r,y));
  const body=goTag(new THREE.Mesh(new THREE.LatheGeometry(pts,14),POT_MAT),'pata');pot.add(body);pot.userData.body=body;
  const hm=mat(0x55565a,{metalness:.7,roughness:.4});const hd=new THREE.Mesh(new THREE.TorusGeometry(.36,.012,4,16,Math.PI),hm);hd.position.y=.46;pot.add(hd);
  const soup=new THREE.Mesh(new THREE.CircleGeometry(.29,14),new THREE.MeshStandardMaterial({color:0x8a5a32,roughness:.35}));soup.rotation.x=-Math.PI/2;soup.position.y=.36;soup.visible=false;pot.add(soup);
  g.add(pot);
  const lid=new THREE.Group();const ld=goTag(new THREE.Mesh(new THREE.CylinderGeometry(.35,.36,.035,14),POT_MAT),'patakansi');lid.add(ld);const kn=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),hm);kn.position.y=.04;lid.add(kn);g.add(lid);
  g.userData.pot=pot;g.userData.lid=lid;g.userData.soup=soup;potLidPose(g,false);}
function potLidPose(g,on){const l=g.userData.lid;if(!l)return;if(on){l.position.set(0,.97,0);l.rotation.set(0,0,0);}else{l.position.set(.7,.42,.12);l.rotation.set(0,.3,1.25);}}
function potInit(p){const d=p.data;d.pot=d.pot?1:0;d.spo=d.spo?1:0;d.lid=d.lid?1:0;d.job=d.job||null;d.doneT=d.doneT||0;d.cook=d.cook||[];potLidPose(p.mesh,!!d.lid);}
const FUEL_MAX=40,COOKABLE={liha:'paisti',pienliha:'pienpaisti',suurliha:'suurpaisti'},COOK_T={pienliha:[7,3],liha:[9,5],suurliha:[14,5],sieni:[8,4]};   /* v3.02 sieni kypsyy vain keittopadassa (POT_COOK, pot.js) */   // v2.80 kypsymisaika [min, +satunnainen] s
for(const d of Object.values(PIECES))if(d.base){const b=PIECES[d.base];for(const k of ['poses','flip','span2','noBench','store','col','dim'])if(d[k]===undefined&&b[k]!==undefined)d[k]=b[k];}
const FIELD_W=2.4,BED_W=2.6;   // v3.06 viljelylaatikon sivu (m), v3.07 kohopenkin sivu; farm.js
/* v3.08 käyttäjä: uudet kategoriat Säilytys, Ruoanlaitto, Viljely ja kalastus (ennen Kalusto/Työpisteet/Kivirakennus) */
const BUILD_CATS=[['alku','Alkupeli'],['seinat','Seinät ja lattiat'],['katot','Katot'],['palkit','Palkit ja pylväät'],['portaat','Portaat ja tikkaat'],['kalusto','Kalusto'],['sailytys','Säilytys'],['tyopisteet','Työpisteet'],['ruoka','Ruoanlaitto'],['viljely','Viljely ja kalastus'],['valo','Valo'],['puolustus','Puolustus'],['kivi','Kivirakennus'],['kivikatot','Kivikatot']];
// Portaiden geometria asennon mukaan: 0 tavallinen, 1 jyrkkä (puolet syvyydestä), 2 loiva (puolet korkeudesta).
// v2.13 tikkaiden kulmat: asento f 0–2 = pysty, 1:3, 1:2. Jokainen tikas nousee WH:n ja siirtyy sivulle (yläpää taaksepäin, -z) G/3 tai G/2 →
// 3 tai 2 tikasta jatkona = tasan yksi ruutu sivulle (3 tai 2 kerrosta ylös). Vanhat tallennukset: 15° → 1:3, 30° → 1:2 (lähimmät).
const LADDER_RUN=[0,G/3,G/2],ladRun=f=>LADDER_RUN[((f%3)+3)%3];
// v2.13 saumaton puusyy jatkokappaleissa: pitkän akselin tekstuuri venytetään kokonaiseen toistomäärään, jotta seuraava kappale jatkaa samasta kohdasta
function seamLen(me,axis){const g=me.geometry,P=g.parameters,uv=g.attributes.uv;if(axis==='h'){const n=Math.max(1,Math.round(P.height/WH)),k=n*WH/P.height;for(const f of[0,1,4,5])for(let i=0;i<4;i++){const j=f*4+i;uv.setY(j,uv.getY(j)*k);}}
  else{const n=Math.max(1,Math.round(P.depth/G)),k=n*G/P.depth;for(const f of[0,1])for(let i=0;i<4;i++){const j=f*4+i;uv.setX(j,uv.getX(j)*k);}for(const f of[2,3])for(let i=0;i<4;i++){const j=f*4+i;uv.setY(j,uv.getY(j)*k);}}
  uv.needsUpdate=true;return me;}
function stairGeom(f){return f===1?{run:G/2,rise:WH}:f===2?{run:G,rise:WH/2}:{run:G,rise:WH};}
const BEAM_TH=t=>t==='palkki'?.22:.3,BEAM_L=t=>t==='palkki'?G:2*G;
// local AABBs: [cx,cy,cz,w,h,d]
function pieceBoxes(t,f=0){const def=PIECES[t];t=bt(t);if(def.dim)return[[0,def.dim[1]/2,0,def.dim[0],def.dim[1],.2]];if(def.col)return[[0,def.col[1]/2,0,def.col[0],def.col[1],def.col[0]]];switch(t){
  case 'lattia':case 'tervaslattia':return[[0,-.1,0,G,.2,G]];
  case 'seina':case 'tervasseina':return[[0,WH/2,0,G,WH,.2]];
  case 'kiviseina':return[[0,WH/2,0,G,WH,.36]];
  case 'aita':return[[0,.8,0,G,1.6,.4]];
  case 'ovi':{const pw=(G-DOOR_W)/2,px=DOOR_W/2+pw/2;return[[-px,WH/2,0,pw,WH,.22],[px,WH/2,0,pw,WH,.22],[0,(DOOR_H+WH)/2,0,G,WH-DOOR_H,.22],[0,(DOOR_H-.05)/2,0,DOOR_W,DOOR_H-.05,.12,'door']];}
  case 'katto':case 'katto_loiva':{const n=8,d=G/n,rise=t==='katto'?G:G/2,out=[];for(let i=0;i<n;i++){const top=rise/n*(i+1),bot=Math.max(0,top-.3);out.push([0,(top+bot)/2,G/2-d*(i+.5),G,top-bot,d]);}return out;}
  case 'kattokulma':case 'kattokulma_loiva':case 'kattosisakulma':case 'kattosisakulma_loiva':{const rise=roofRise(t),inner=t.indexOf('sisa')>0,n=6,d=G/n,h=G/2,out=[];   // v3.85 kulmat: 6×6 askelmaa
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-h+d*(i+.5),z=-h+d*(j+.5),c=roofCornerH(x,z,rise,inner),top=Math.min(rise,c+rise/n/2),bot=Math.max(0,top-.3);out.push([x,(top+bot)/2,z,d,Math.max(.05,top-bot),d]);}return out;}
  case 'harjakatto':{const n=4,d=G/8,out=[];for(let i=0;i<n;i++){const top=d*(i+1),bot=Math.max(0,top-.3),zc=G/2-d*(i+.5);out.push([0,(top+bot)/2,zc,G,top-bot,d]);out.push([0,(top+bot)/2,-zc,G,top-bot,d]);}return out;}
  // Vinoseinä: suorakulmainen kolmio G × WH. Päätykolmio: tasakylkinen G × G/2. f: bitti0 = peilaus, bitti1 = ylösalaisin.
  case 'vinoseina':case 'kolmio':{const tri=t==='kolmio',h=tri?G/2:WH,n=6,w=G/n,out=[];for(let j=0;j<n;j++){const u=(j+.5)/n,jj=(f&1)?n-1-j:j,hj=tri?h*(1-Math.abs(2*u-1)):h*(1-(jj+.5)/n),cy=(f&2)?h-hj/2:hj/2;out.push([-G/2+w*(j+.5),cy,0,w,hj,.2]);}return out;}
  case 'ikkunaseina':{const ww=1.1,y0=.95,y1=2.05,pw=(G-ww)/2,px=ww/2+pw/2,o=[[-px,WH/2,0,pw,WH,.2],[px,WH/2,0,pw,WH,.2],[0,y0/2,0,ww,y0,.2],[0,(y1+WH)/2,0,ww,WH-y1,.2]];if(def.glass)o.push([0,(y0+y1)/2,0,ww,y1-y0,.08,'glass']);return o;}   // v2.07 lasiruutu (näkee läpi)
  // Palkki: asento f 0–4 = kallistus 0, 22,5, 45, 67,5, 90° (nousee +x-suuntaan). Kallistettu palkki jaetaan paloihin.
  case 'palkki':case 'palkki2':{const L=BEAM_L(t),th=BEAM_TH(t),a=(f%5)*Math.PI/8;if(!a)return[[0,th/2,0,L,th,th]];
    const n=Math.max(1,Math.ceil(L/.4)),l=L/n,c=Math.cos(a),sn=Math.sin(a),y0=L/2*sn+th/2*c,out=[];
    for(let k=0;k<n;k++){const sp=-L/2+l*(k+.5);out.push([sp*c,y0+sp*sn,0,l*c+th*sn,l*sn+th*c,th]);}return out;}
  // Tikkaat: asento f 0–2 = pysty, 1:3, 1:2 (v2.13, yläpää kallistuu taaksepäin -z ladRun(f) verran). Yläpää on aina WH:n korkeudella.
  case 'tikkaat':{const run=ladRun(f);if(!run)return[[0,WH/2,0,.8,WH,.1]];const L=Math.hypot(WH,run),n=Math.ceil(L/.4),l=L/n,c=WH/L,sn=run/L,out=[];
    for(let k=0;k<n;k++){const s=l*(k+.5);out.push([0,s*c,-s*sn,.8,l*c+.1*sn,l*sn+.1*c]);}return out;}
  case 'portaat_ontelo':{const gm=stairGeom(f%3),d=gm.run/STEP_N,h=gm.rise/STEP_N,out=[];for(let i=0;i<STEP_N;i++)out.push([0,h*(i+1)-.05,G/2-d/2-i*d,G,.1,d]);return out;}
  case 'tynnyri':return[[0,.5,0,.9,1,.9]];
  case 'karhumatto':return[[0,.02,0,1.6,.04,2.2]];
  case 'ruokapoyta':return[[0,.4,0,1.8,.8,.9]];case 'puupenkki':return[[0,.24,0,1.6,.48,.4]];case 'tuoli':return[[0,.235,0,.48,.47,.46],[0,.74,-.2,.48,.54,.07]];case 'varpuruukku':return[[0,.3,0,.5,.6,.5]];case 'seinakilpi':case 'seinaryijy':case 'astiahylly':case 'kantele':case 'hirvensarvet':return[];case 'kangaspuut':return[[0,.85,-.05,1.6,1.7,.45]];case 'tapionveistos':return[[0,.95,0,.6,1.9,.6]];case 'juhlapoyta':return[[0,.4,0,1.8,.8,.9]];case 'selkapenkki':return[[0,.24,0,1.6,.48,.4],[0,.7,-.17,1.6,.5,.08]];case 'kanervaruukku':return[[0,.3,0,.5,.6,.5]];case 'juhlakilpi':case 'juhlaryijy':case 'hiidensarvet':case 'sankarinlaatta':return[];case 'astiakaappi':return[[0,.9,0,1.05,1.8,.46]];case 'kanteleteline':return[[0,.4,0,.8,.8,.45]];case 'ukonveistos':return[[0,.95,0,.6,1.9,.6]];case 'hiidentalja':return[[0,.02,0,1.6,.04,2.2]];   // v3.88 hienot muunnelmat   // v3.86 koristekalusteet (seinälle ripustettavat ilman törmäystä kuten kalanaulakko)
  // v2.98 isompi teltta (TENT): kangas portaittain (sisään ei pääse sivuilta), takapääty, ja sisällä matala katto 'crouch' (minY TENT_CEIL):
  // seisova pelaaja ei mahdu, kyykyssä pääsee (collision.js COL_CROUCH ohittaa sen). Edestä avoin.
  case 'teltta':{const o=[[0,TENT.H/2,-TENT.L/2,TENT.W,TENT.H,.1],[0,(TENT_CEIL+TENT.H+.1)/2,0,TENT_IN*2,TENT.H+.1-TENT_CEIL,TENT.L,'crouch']];
    for(const [a,b] of [[TENT_IN,1],[1,1.3],[1.3,TENT.W/2+.02]]){const hh=TENT.H*(1-a/(TENT.W/2));for(const sd of [-1,1])o.push([sd*(a+b)/2,hh/2,0,b-a,hh,TENT.L]);}return o;}
  case 'portaat':{const d=G/STEP_N,h=WH/STEP_N,out=[];for(let i=0;i<STEP_N;i++)out.push([0,h*(i+1)/2,G/2-d/2-i*d,G,h*(i+1),d]);return out;}
  case 'tyopenkki':return[[0,.5,0,1.8,1,.9]];
  case 'nuotio':return[[0,.15,0,1.1,.3,1.1]];
  case 'grilli':return[[0,.15,0,1.1,.3,1.1],[-.6,.55,0,.12,1.1,.12],[.6,.55,0,.12,1.1,.12]];
  case 'patanuotio':return[[0,.15,0,1.3,.3,1.3],[0,.72,0,.62,.5,.62]];
  case 'sulatin':return[[0,1.3,0,1.4,2.6,1.4]];
  case 'pelto':return[[0,.06,0,FIELD_W,.12,FIELD_W]];
  case 'kohopenkki':return[[0,.22,0,BED_W,.44,BED_W]];   // v3.07 korotettu: päälle voi astua (alle STEPUP)
  case 'kalapoyta':return[[0,.45,0,1.8,.9,.8]];   // v3.14
  case 'katiska':return[];case 'kalanaulakko':case 'palkintotaulu':return[];case 'savustin':return[[0,.9,0,1.1,1.8,1.1]];   // v3.06   // v3.06 matala: päälle voi kävellä
  case 'vedenkeraaja':return[[0,.42,0,1.15,.84,1.15]];
  case 'ahjo':return[[0,.55,0,1.7,1.1,1]];
  case 'sanky':return[[0,.25,0,1.1,.5,2.1]];
  case 'arkku':return[[0,.35,0,1,.7,.65]];
  case 'roskakori':return[[0,.4,0,.66,.8,.66]];
  case 'soihtuteline':return[[0,.9,0,.2,1.8,.2]];
  case 'seinasoihtu':return[];
  default:return[];}}
// Suorakulmainen kolmio (leveys G, korkeus h), suora kulma vasemmassa alanurkassa. R-kierto peilaa.
// Vinoseinä (suorakulmio-kolmio) ja päätykolmio (tasakylkinen). Tekstuuri-UV normalisoidaan seinän mittakaavaan
// (u = x/G, v = y/WH), jotta lankkukuvio on yhtä harva kuin seinässä.
function triMesh(t,f=0,W=MAT.wood){const kolmio=t==='kolmio',h=kolmio?G/2:WH,s=new THREE.Shape();
  if(kolmio){s.moveTo(-G/2,0);s.lineTo(G/2,0);s.lineTo(0,h);}else{s.moveTo(-G/2,0);s.lineTo(G/2,0);s.lineTo(-G/2,h);}s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});geo.translate(0,0,-.1);
  const pa=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pa.count;i++)uv.setXY(i,(pa.getX(i)+G/2)/G,pa.getY(i)/WH);
  const m=new THREE.Mesh(geo,W);m.castShadow=true;m.receiveShadow=true;
  const grp=new THREE.Group();grp.add(m);grp.scale.set((f&1)?-1:1,(f&2)?-1:1,1);grp.position.y=(f&2)?h:0;return grp;}
// Kattolappeen mesh: kaltevuus run → rise, reunus matalassa päässä (ja halutessa korkeassa). Kivikatto ilman olkireunusta.
function roofSlope(run,rise,fringeHigh,stone){const L=Math.hypot(run,rise)+.15,rg=new THREE.Group();rg.position.y=rise/2;rg.rotation.x=Math.atan2(rise,run);const sl=bx(G+.1,.14,L,stone?MAT.stone:MAT.thatch);if(!stone)goTag(sl,'olki',L);rg.add(sl);rg.userData.slab=sl;rg.userData.fr={};
  if(!stone)for(const s of fringeHigh?[-1,1]:[1]){const gm=new THREE.PlaneGeometry(G+.1,.5);gm.rotateX(-Math.PI/2);if(s>0)gm.rotateY(Math.PI);const f=new THREE.Mesh(gm,MAT.thatchFringe);f.position.set(0,.08,s*L/2);rg.add(f);rg.userData.fr[s>0?'lo':'hi']=f;}
  return rg;}
/* v3.85 käyttäjä: kattojen liitokset. Harjapuu (roofCap) peittää lappeiden päät harjalla; roofJoin piilottaa hapsut lappeen keskeltä,
   näyttää harjapuun vastakkaisten lappeiden harjalla ja poistaa sivuylityksen vierekkäisten kattojen välistä (päällekkäinen reuna välkkyi). */
const ROOF_OV=.05;
function roofRise(t){const b=bt(t);return b==='katto'||b==='kattokulma'||b==='kattosisakulma'?G:G/2;}
function roofCap(y,z,stone){const c=bx(G,.2,.2,stone?MAT.stone:MAT.wood);c.rotation.x=Math.PI/4;c.position.set(0,y+.02,z);return c;}
// kulman pinta: A laskee +z:aan, B laskee +x:ään. Ulkokulma on min (räystäät +x ja +z), sisäkulma max
function roofCornerH(x,z,rise,inner){const a=rise*(G/2-z)/G,b=rise*(G/2-x)/G;return inner?Math.max(a,b):Math.min(a,b);}
function roofCorner(rise,inner,stone){const g=new THREE.Group(),h=G/2,cs=Math.hypot(G,rise)/G,SL=Math.hypot(G,rise)+.15,th=.07*cs,e=inner?0:.075/cs,E=h+e,P=[],U=[];
  const H=(x,z,w)=>w==='A'?rise*(h-z)/G:rise*(h-x)/G;
  const tri=(a,b,c,ua,ub,uc,dir)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    if(n[0]*dir[0]+n[1]*dir[1]+n[2]*dir[2]<0){[b,c]=[c,b];[ub,uc]=[uc,ub];}P.push(...a,...b,...c);U.push(...ua,...ub,...uc);};
  const T=inner?[[[-h,-h],[-h,E],[E,E],'B'],[[-h,-h],[E,-h],[E,E],'A']]:[[[-h,-h],[-h,E],[E,E],'A'],[[-h,-h],[E,-h],[E,E],'B']];
  for(const [p0,p1,p2,w] of T){const v=[p0,p1,p2].map(([x,z])=>({x,z,y:H(x,z,w)})),uv=q=>w==='A'?[(q.x+h)/(G+.1),(q.z+h)*cs/SL]:[(q.z+h)/(G+.1),(q.x+h)*cs/SL];   /* v3.85 sama mitoitus kuin roofSlope (leveys G+0,1, lappeen pituus SL) */
    tri([v[0].x,v[0].y+th,v[0].z],[v[1].x,v[1].y+th,v[1].z],[v[2].x,v[2].y+th,v[2].z],uv(v[0]),uv(v[1]),uv(v[2]),[0,1,0]);
    tri([v[0].x,v[0].y-th,v[0].z],[v[1].x,v[1].y-th,v[1].z],[v[2].x,v[2].y-th,v[2].z],uv(v[0]),uv(v[1]),uv(v[2]),[0,-1,0]);
    for(let k=0;k<3;k++){const q=v[k],r=v[(k+1)%3];if(Math.abs(q.x-q.z)<1e-6&&Math.abs(r.x-r.z)<1e-6)continue;   /* lävistäjä on sisäsauma */
      const mx=(q.x+r.x)/2,mz=(q.z+r.z)/2,cx=(v[0].x+v[1].x+v[2].x)/3,cz=(v[0].z+v[1].z+v[2].z)/3,L=Math.hypot(r.x-q.x,r.z-q.z)/G,
        a=[q.x,q.y+th,q.z],b=[r.x,r.y+th,r.z],c=[r.x,r.y-th,r.z],d=[q.x,q.y-th,q.z];let nx=r.z-q.z,nz=-(r.x-q.x);if(nx*(mx-cx)+nz*(mz-cz)<0){nx=-nx;nz=-nz;}
      tri(a,b,c,[0,1],[L,1],[L,0],[nx,0,nz]);tri(a,c,d,[0,1],[L,0],[0,0],[nx,0,nz]);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,stone?MAT.stone:MAT.thatch);m.castShadow=true;m.receiveShadow=true;g.add(m);
  if(!inner){const a=new THREE.Vector3(h+e,th,h+e),b=new THREE.Vector3(-h,rise+th,-h),d=b.clone().sub(a),hc=bx(.2,.2,d.length(),stone?MAT.stone:MAT.wood);   // v3.85 käyttäjä: harjapuu viisteelle (kuten harjalla)
    hc.position.copy(a).add(b).multiplyScalar(.5);hc.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI/4));g.add(hc);}
  if(!stone&&!inner){const fp=[],fu=[],W=.25,o=th+.01,fq=(pts,us)=>{fp.push(...pts[0],...pts[1],...pts[2],...pts[0],...pts[2],...pts[3]);fu.push(...us[0],...us[1],...us[2],...us[0],...us[2],...us[3]);};
    const A=z=>rise*(h-z)/G+o,B=x=>rise*(h-x)/G+o,uL=x=>(x+h)/(G+.1);   /* tekstuurin repeat (5) hoitaa toiston */   /* hapsut räystäille, kulmassa viisteinen sauma */
    fq([[-h,A(E-W),E-W],[E-W,A(E-W),E-W],[E+W,A(E+W),E+W],[-h,A(E+W),E+W]],[[uL(-h),0],[uL(E-W),0],[uL(E+W),1],[uL(-h),1]]);   /* v = 1 ulkoreunalla (hapsujen kärjet), kuten roofSlope */
    fq([[E-W,B(E-W),-h],[E+W,B(E+W),-h],[E+W,B(E+W),E+W],[E-W,B(E-W),E-W]],[[uL(-h),0],[uL(-h),1],[uL(E+W),1],[uL(E-W),0]]);
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.computeVertexNormals();
    const fm=new THREE.Mesh(fg,MAT.thatchFringe);fm.castShadow=true;g.add(fm);}
  return g;}
function roofAt(x,y,z,f){for(const q of pieces)if(PIECES[q.t].roof&&Math.abs(q.x-x)<.3&&Math.abs(q.z-z)<.3&&Math.abs(q.y-y)<.12&&(!f||f(q)))return q;return null;}
const r8n=r=>((Math.round(r)%8)+8)%8;
function roofJoin(p){const u=p.mesh&&p.mesh.userData.rs;if(!u)return;const b=bt(p.t),slope=b==='katto'||b==='katto_loiva',r8=r8n(p.rot),a=r8*Math.PI/4,dx=Math.round(Math.sin(a)),dz=Math.round(Math.cos(a)),sx=dz,sz=-dx,rise=roofRise(p.t);
  let lo=true,hi=true,cap=false,ovL=ROOF_OV,ovR=ROOF_OV;
  if(r8%2===0){
    if(slope){const same=q=>bt(q.t)===b&&r8n(q.rot)===r8;
      if(roofAt(p.x+dx*G,p.y-rise,p.z+dz*G,same))lo=false;   // lape jatkuu alas
      if(roofAt(p.x-dx*G,p.y+rise,p.z-dz*G,same))hi=false;   // lape jatkuu ylös
      if(roofAt(p.x-dx*G,p.y,p.z-dz*G,q=>bt(q.t)===b&&r8n(q.rot)===(r8+4)%8)){hi=false;cap=r8<4;}}   // harja: harjapuu toiselle
    if(roofAt(p.x-sx*G,p.y,p.z-sz*G))ovL=0;if(roofAt(p.x+sx*G,p.y,p.z+sz*G))ovR=0;}
  {const k=Math.floor(p.x/BM_CELL)+','+Math.floor(p.z/BM_CELL);if(BMC.has(k))bmUnmerge(k);}
  for(const e of u){const L=e.fx>0?ovL:ovR,R=e.fx>0?ovR:ovL,sc=(G+L+R)/(G+.1),px=(R-L)/2,U=e.g.userData;
    for(const o of [U.slab,U.fr.lo,U.fr.hi])if(o){o.scale.x=sc;o.position.x=px;}
    if(U.fr.lo)U.fr.lo.visible=lo;if(U.fr.hi)U.fr.hi.visible=hi;}
  const c=p.mesh.userData.cap;if(c)c.visible=cap;p.rj={lo,hi,cap,ovL,ovR};markShadowDirty();}
function roofJoinNear(p){for(const q of pieces)if(PIECES[q.t].roof&&Math.abs(q.x-p.x)<G*1.6&&Math.abs(q.z-p.z)<G*1.6&&Math.abs(q.y-p.y)<G*1.2)roofJoin(q);}
const GLASS_MAT=new THREE.MeshStandardMaterial({color:0x9ccde6,transparent:true,opacity:.42,roughness:.05,metalness:.15,depthWrite:false,side:THREE.DoubleSide});   // v2.07
const IRON_MAT=new THREE.MeshStandardMaterial({color:0x7c838c,roughness:.5,metalness:.3});
/* v3.88 hienot muunnelmat: pohjamallin osat ryhmään (fineBase) ja materiaalien vaihto (fineSwap, välimuisti uuid:n mukaan) */
function fineBase(g,base){const b=buildPieceMesh(base,0);for(const c of [...b.children])g.add(c);return g;}
function fineSwap(g,fn){const C=new Map();g.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!C.has(m.uuid))C.set(m.uuid,fn(m)||m);o.material=C.get(m.uuid);});}
const fcyl=(rt,rb,h,m,x,y,z,n=12)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);c.position.set(x,y,z);c.castShadow=true;return c;};
/* v3.88 sankarin laatta: nimi, taso ja nimike; päivittyy tason noustessa (heroPlaqueRefresh, progress.js addXp) */
const HERO_PLAQ=[];
/* v4.56 moninpeli: laatta kuuluu rakentajalleen – p.data.hn (nimi), hu (tunniste), hl (taso; isäntä päivittää, netcoop.js netPlaqTick). Ilman hn (yksinpeli) oma nimi ja taso. */
function heroPlaqueDraw(cv,p){const D=p&&p.data&&p.data.hn?p.data:null,mine=!D||(typeof ncUid==='function'&&D.hu===ncUid());const g=cv.getContext('2d'),W=cv.width,H=cv.height;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5a3c22');gr.addColorStop(1,'#3a2614');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(217,183,90,.85)';g.lineWidth=6;g.strokeRect(14,14,W-28,H-28);g.lineWidth=2;g.strokeRect(26,26,W-52,H-52);g.textAlign='center';g.fillStyle='#e8cf8a';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=4;
  const nm=(D?D.hn:typeof pName==='function'&&pName())||'Seikkailija',L=mine&&typeof playerLevel==='function'?playerLevel():Math.max(1,D&&D.hl|0),ti=typeof lvlTitle==='function'?lvlTitle(L):'';
  g.font='600 26px serif';g.fillText('ᚺᛁᛁᛞᛖᚾᛗᚨᚨ',W/2,64);const nm2=String(nm).slice(0,18);g.font=`700 ${nm2.length>12?50:62}px "Uncial Antiqua",serif`;g.fillText(nm2,W/2,142);
  g.font='700 38px "Alegreya Sans",sans-serif';g.fillText(ti,W/2,200);g.font='800 66px "Alegreya Sans",sans-serif';g.fillStyle='#f3e3b0';g.fillText('Taso '+L,W/2,272);}
function heroPlaqueRefresh(pruneOnly){for(let i=HERO_PLAQ.length-1;i>=0;i--){const h=HERO_PLAQ[i];let o=h.m;while(o.parent)o=o.parent;if(o!==scene){HERO_PLAQ.splice(i,1);continue;}   /* poistetut ja esikatselut pois */
  if(!pruneOnly){heroPlaqueDraw(h.cv,h.m.userData.piece);h.tx.needsUpdate=true;}}}
function buildPieceMesh(t,f=0){
  const g=new THREE.Group(),def=PIECES[t],W=def.stone?MAT.stone:MAT.wood;t=bt(t);g.userData.mgC='rak';
  if(def.dim){g.add(bxw(def.dim[0]+.02,def.dim[1],.2,W,0,def.dim[1]/2,0));}
  else if(def.col){g.add(bxw(def.col[0],def.col[1],def.col[0],W,0,def.col[1]/2,0));}
  else switch(t){
    case 'lattia':g.add(bxw(G,.2,G,W,0,-.1,0));break;
    case 'tervaslattia':g.add(bxw(G,.2,G,MAT.tarwood,0,-.1,0));break;
    case 'tervasseina':g.add(bxw(G+.02,WH,.2,MAT.tarwood,0,WH/2,0));break;
    case 'seina':g.add(bxw(G+.02,WH,.2,W,0,WH/2,0));break;
    case 'ikkunaseina':{const ww=1.1,y0=.95,y1=2.05,pw=(G-ww)/2,px=ww/2+pw/2;
      g.add(bxw(pw+.01,WH,.2,W,-px,WH/2,0),bxw(pw+.01,WH,.2,W,px,WH/2,0),bxw(ww,y0,.2,W,0,y0/2,0),bxw(ww,WH-y1,.2,W,0,(y1+WH)/2,0));
      g.add(DET(bxw(ww+.12,.07,.3,W,0,y0+.035,0)));
      if(def.glass){const gp=new THREE.Mesh(new THREE.BoxGeometry(ww,y1-y0,.04),GLASS_MAT);gp.position.set(0,(y0+y1)/2,0);gp.renderOrder=2;g.add(gp);g.userData.glass=gp;   // v2.07 läpikuultava sinertävä lasi + puitteet
        const fm=def.stone?MAT.stone:MAT.wood;g.add(bxw(.05,y1-y0,.07,fm,0,(y0+y1)/2,0),bxw(ww,.05,.07,fm,0,(y0+y1)/2,0));}
      break;}
    case 'kiviseina':g.add(bxw(G+.02,WH,.36,MAT.stone,0,WH/2,0));break;
    case 'aita':{if(def.stone){g.add(bxw(G,1.45,.4,W,0,.725,0));for(let i=0;i<5;i++)g.add(bxw(.32,.14,.44,W,-G/2+.25+i*(G-.5)/4,1.52,0));break;}   /* v2.83 kivimuuri: muuri + harjakivet */const n=9;for(let i=0;i<n;i++){const x=-G/2+.12+i*(G-.24)/(n-1);g.add(bxw(.18,1.5,.18,MAT.wood,x,.75,0));const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.35,4),MAT.wood);tip.position.set(x,1.65,0);tip.castShadow=true;g.add(tip);}g.add(bxw(G,.14,.24,MAT.wood,0,.7,.08));break;}
    case 'ovi':{const pw=(G-DOOR_W)/2,px=DOOR_W/2+pw/2,DW=def.stone?W:MAT.doorwood;g.add(bxw(pw,WH,.22,DW,-px,WH/2,0),bxw(pw,WH,.22,DW,px,WH/2,0),bxw(G,WH-DOOR_H,.22,DW,0,(DOOR_H+WH)/2,0));
      const piv=new THREE.Group();piv.position.set(-DOOR_W/2,0,0);piv.add(bxw(DOOR_W,DOOR_H-.05,.1,def.iron?IRON_MAT:def.stone?W:MAT.doorwood,DOOR_W/2,(DOOR_H-.05)/2,0));
      if(def.iron){const rv=mat(0x2a2d31);for(const yy of [.3,1.05,1.8])piv.add(DET(bx(DOOR_W-.06,.07,.13,rv,DOOR_W/2,yy,0)));for(const xx of [.12,DOOR_W-.12])for(const yy of [.3,1.05,1.8])for(const sd of[-1,1])piv.add(DET(bx(.05,.05,.03,rv,xx,yy,sd*.075)));}   // v2.07 rautaovi: vanteet ja niitit
      /* v2.88 kahvat molemmin puolin AINA näkyviin (ennen DET = piilossa ilman rakennusten yksityiskohtia, ja tumma väri hukkui): kilpi, varret ja vetoripa */
      const hm=mat(0x6e6152);for(const sd of[-1,1]){piv.add(bx(.09,.26,.02,hm,DOOR_W-.2,1.05,sd*.06),bx(.04,.04,.07,hm,DOOR_W-.2,1.15,sd*.095),bx(.04,.04,.07,hm,DOOR_W-.2,.95,sd*.095),bx(.045,.24,.04,hm,DOOR_W-.2,1.05,sd*.135));}
      g.add(piv);g.userData.leaf=piv;break;}
    case 'katto':case 'katto_loiva':{const rise=t==='katto'?G:G/2,rg=roofSlope(G,rise,true,def.stone),cp=roofCap(rise,-G/2,def.stone);cp.visible=false;g.add(rg,cp);g.userData.rs=[{g:rg,fx:1}];g.userData.cap=cp;break;}   // v3.85 harjapuu näkyy vain harjalla (roofJoin)
    case 'harjakatto':{const a=roofSlope(G/2,G/2,false,def.stone),b2=new THREE.Group(),bs=roofSlope(G/2,G/2,false,def.stone);b2.add(bs);a.position.z=G/4;b2.position.z=-G/4;b2.rotation.y=Math.PI;g.add(a,b2,roofCap(G/2,0,def.stone));g.userData.rs=[{g:a,fx:1},{g:bs,fx:-1}];break;}   // v3.85 harjapuu peittää lappeiden päät
    case 'kattokulma':case 'kattokulma_loiva':case 'kattosisakulma':case 'kattosisakulma_loiva':g.add(roofCorner(roofRise(t),t.indexOf('sisa')>0,def.stone));break;   // v3.85
    case 'vinoseina':case 'kolmio':g.add(triMesh(t,f,W));break;
    case 'palkki':case 'palkki2':{const L=BEAM_L(t),th=BEAM_TH(t),a=(f%5)*Math.PI/8,b=bxw(L,th,th,W,0,0,0);const grp=new THREE.Group();grp.add(b);grp.rotation.z=a;grp.position.y=L/2*Math.sin(a)+th/2*Math.cos(a);g.add(grp);break;}
    case 'tikkaat':{const run=ladRun(f),a=Math.atan2(run,WH),L=Math.hypot(WH,run),lg=new THREE.Group();for(const x of[-.35,.35])lg.add(seamLen(bxw(.08,L,.08,W,x,L/2,0),'h'));
      const n=Math.max(1,Math.round(L/.36)),st=L/n;for(let k=0;k<n;k++)lg.add(DET(bxw(.7,.06,.06,W,0,st*(k+.5),.02)));lg.rotation.x=-a;g.add(lg);break;}   // v2.13: puolat tasavälein → jatkuvat saumassa
    case 'portaat':{const d=G/STEP_N,h=WH/STEP_N;for(let i=0;i<STEP_N;i++)g.add(bxw(G,h*(i+1),d,W,0,h*(i+1)/2,G/2-d/2-i*d));break;}
    case 'portaat_ontelo':{const gm=stairGeom(f%3),d=gm.run/STEP_N,h=gm.rise/STEP_N,L=Math.hypot(gm.run,gm.rise),al=Math.atan2(gm.rise,gm.run);
      for(let i=0;i<STEP_N;i++)g.add(bxw(G,.1,d+.02,W,0,h*(i+1)-.05,G/2-d/2-i*d));
      for(const x of[-(G/2-.07),G/2-.07]){const sb=seamLen(bxw(.12,.26,L,W,x,0,0),'d');const gr=new THREE.Group();gr.add(sb);gr.rotation.x=al;gr.position.set(0,gm.rise/2-.22,G/2-gm.run/2);g.add(gr);}break;}
    case 'tyopenkki':g.add(goTag(bxw(1.8,.14,.9,MAT.wood,0,.86,0),'tptaso'),goAdd(MAT.wood,'tptuet'),goAdd(mat(0x8a6238,{roughness:.8}),'tpkahvat'));for(const [x,z] of [[-.8,-.35],[.8,-.35],[-.8,.35],[.8,.35]])g.add(goTag(bxw(.14,.8,.14,MAT.wood,x,.4,z),'tpjalka'));g.add(DET(goTag(bx(.5,.08,.2,mat(0x8f8d86),.3,.98,0),'tphoyla')));g.add(DET(goTag(bxw(.08,.06,.6,MAT.wood,-.4,.96,.1),'tyhja')));break;
    case 'nuotio':for(let i=0;i<8;i++){const a=i/8*TAU;g.add(goTag(bx(.26,.2,.26,mat(0x6a6862),Math.cos(a)*.48,.1,Math.sin(a)*.48),'nkivi'+i%4));}{const l1=bxw(.14,.14,.8,MAT.wood,0,.12,0);l1.rotation.y=.6;const l2=bxw(.14,.14,.8,MAT.wood,0,.16,0);l2.rotation.y=-.6;goTag(l1,'halko0');goTag(l2,'halko1');g.add(l1,l2);const f=new THREE.Mesh(new THREE.ConeGeometry(.28,.7,5),MAT.flame);f.position.y=.5;g.add(f);const f2=new THREE.Mesh(new THREE.ConeGeometry(.15,.45,5),MAT.flame2);f2.position.y=.45;g.add(f2);g.userData.flame=[f,f2];}
      {const food=[];for(const a of [Math.PI*.25,Math.PI*1.25]){const m=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),new THREE.MeshStandardMaterial({color:0xc9554e,roughness:.8}));m.position.set(Math.cos(a)*.48,.24,Math.sin(a)*.48);m.scale.set(1.35,.5,1);m.rotation.y=-a;m.visible=false;m.castShadow=true;g.add(m);food.push(m);}g.userData.food=food;}   // v3.00 ruoka kypsyy kivien päällä
      break;
    case 'grilli':{for(let i=0;i<8;i++){const a=i/8*TAU;g.add(goTag(bx(.26,.2,.26,mat(0x6a6862),Math.cos(a)*.48,.1,Math.sin(a)*.48),'nkivi'+i%4));}
      const l1=bxw(.14,.14,.8,MAT.wood,0,.12,0);l1.rotation.y=.6;const l2=bxw(.14,.14,.8,MAT.wood,0,.16,0);l2.rotation.y=-.6;goTag(l1,'halko0');goTag(l2,'halko1');g.add(l1,l2);
      const f=new THREE.Mesh(new THREE.ConeGeometry(.28,.7,5),MAT.flame);f.position.y=.5;g.add(f);const f2=new THREE.Mesh(new THREE.ConeGeometry(.15,.45,5),MAT.flame2);f2.position.y=.45;g.add(f2);g.userData.flame=[f,f2];
      const im=mat(0x3a3a3a,{metalness:.5,roughness:.5});for(const sd of [-1,1])g.add(goTag(bx(.1,1.1,.1,im,sd*.6,.55,0),'grautaL'));
      for(const sd of [-1,1])g.add(goTag(bx(.07,.07,.42,im,sd*.6,1.08,0),'tyhja'));for(const z of [-.17,.17])g.add(goTag(bx(1.3,.06,.06,im,0,1.05,z),'gtanko'));   // v3.00 kaksi tankoa (6 paikkaa)
      const food=[];for(const z of [-.17,.17])for(let i=0;i<3;i++){const x=-.35+i*.35,m=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshStandardMaterial({color:0xc9554e,roughness:.8}));m.position.set(x,.88,z);m.scale.set(1,1.3,1);m.visible=false;m.castShadow=true;g.add(m);food.push(m);g.add(goTag(bx(.015,.1,.015,im,x,.98,z,false),'gkoukku'));}g.userData.food=food;break;}
    case 'katiska':{const wr=new THREE.MeshStandardMaterial({color:0x6a6a5a,wireframe:true,roughness:.8});const c=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,1,10,3,true),wr);c.rotation.z=Math.PI/2;c.position.y=.35;g.add(c);   // v3.06 verkkopyydys
      for(const x of [-.5,.5]){const f=new THREE.Mesh(new THREE.ConeGeometry(.32,.3,10,1,true),wr);f.rotation.z=x<0?-Math.PI/2:Math.PI/2;f.position.set(x*.86,.35,0);g.add(f);}for(const x of [-.5,0,.5]){const r=new THREE.Mesh(new THREE.TorusGeometry(.32,.015,4,12),MAT.wood);r.rotation.y=Math.PI/2;r.position.set(x,.35,0);g.add(r);}
      const fl=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),mat(0xd83a2a));fl.position.set(0,1.1,0);g.add(fl);g.add(bx(.02,.75,.02,mat(0xd8d0b8),0,.72,0));break;}
    case 'savustin':{g.add(goTag(bx(1.1,.5,1.1,MAT.stone,0,.25,0),'skivi'),goTag(bx(1,1.1,1,MAT.wood,0,1.05,0),'skaappi'),goTag(bx(1.15,.1,1.15,MAT.wood,0,1.65,0),'skatto'),bx(.25,.3,.25,MAT.stone,.3,1.85,.3),goAdd(mat(0x3a3a3a,{metalness:.5}),'sheloitus'));   // v3.06 savustin: kivijalka, puinen kaappi, piippu
      {const gl=bx(.4,.25,.04,SMELT_DARK,0,.22,.56,false);g.add(gl);g.userData.glow=gl;}   /* v3.07 tulisuu hehkuu savustaessa (heatGlow) */for(let i=0;i<3;i++)g.add(bx(.86,.03,.03,mat(0x3a3a3a,{metalness:.5}),0,.7+i*.3,0));break;}
    case 'kalapoyta':{if(typeof tkTableMesh==='function')tkTableMesh(g);break;}   // v3.14 tackle.js
    case 'kalanaulakko':{g.add(bx(.7,.42,.04,MAT.wood,0,0,.02));g.add(bx(.04,.04,.06,mat(0x3a3a3a,{metalness:.6}),0,.14,.06));const fm=new THREE.Group();fm.position.set(0,.02,.1);g.add(fm);g.userData.slots=[fm];g.userData.fishM=fm;nauPlaque(g,0,-.15);break;}   // v3.06 kalanaulakko (v3.27 laatta)
    case 'palkintotaulu':{g.add(bx(1.7,.5,.05,mat(0x5a3a22),0,0,.025));g.add(bx(1.78,.06,.07,MAT.wood,0,.27,.035),bx(1.78,.06,.07,MAT.wood,0,-.27,.035));const S=[];for(const x of [-.56,0,.56]){g.add(bx(.035,.035,.06,mat(0x3a3a3a,{metalness:.6}),x,.17,.06));const fm=new THREE.Group();fm.position.set(x,.04,.1);g.add(fm);S.push(fm);nauPlaque(g,x,-.18);}g.userData.slots=S;break;}   // v3.27 palkintotaulu
    case 'kohopenkki':{const st=MAT.stone,soil=mat(0x3a2a1a,{roughness:1}),ridge=mat(0x4a3622,{roughness:1});g.add(bx(BED_W-.3,.4,BED_W-.3,soil,0,.2,0));   // v3.07 kohopenkki: kivireunus, multakumpu, 4 lohkoa
      for(let i=0;i<10;i++){const t=(i+.5)/10*BED_W-BED_W/2;for(const [x,z,c] of [[t,BED_W/2-.12],[t,-BED_W/2+.12],[BED_W/2-.12,t,1],[-BED_W/2+.12,t,1]]){if(c&&(i===0||i===9))continue;const h=.44-(i%2)*.012;g.add(bx(.26,h,.26,st,x,h/2,z));}}   /* v3.98 kulmakivet kerran, joka toinen 12 mm matalampi (ei samoja pintoja, KORJAUKSET 154) */
      g.add(bx(.08,.06,BED_W-.4,MAT.wood,0,.43,0),bx(BED_W-.4,.06,.08,MAT.wood,0,.43,0));for(const [x,z] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])g.add(bx(.9,.06,.9,ridge,x,.42,z));
      const cg=new THREE.Group();cg.position.y=.45;g.add(cg);g.userData.crop=cg;break;}
    case 'pelto':{const soil=mat(0x3a2a1a,{roughness:1}),ridge=mat(0x4a3622,{roughness:1});g.add(bx(FIELD_W,.1,FIELD_W,soil,0,.05,0));   // v3.06 pelto: multa, vaot ja laudoitus
      for(let i=0;i<3;i++)g.add(bx(FIELD_W-.2,.08,.36,ridge,0,.13,(i-1)*.7));
      for(const [w,d,x,z] of [[FIELD_W+.1,.08,0,FIELD_W/2],[FIELD_W+.1,.08,0,-FIELD_W/2],[.08,FIELD_W,FIELD_W/2,0],[.08,FIELD_W,-FIELD_W/2,0]])g.add(bx(w,.16,d,MAT.wood,x,.08,z));
      const cg=new THREE.Group();cg.position.y=.17;g.add(cg);g.userData.crop=cg;break;}
    case 'vedenkeraaja':{const cu=mat(0xb8733e,{metalness:.6,roughness:.45}),fe=mat(0x55575c,{metalness:.6,roughness:.5});   // v3.06 iso kuparisaavi rautavanteilla
      const tub=new THREE.Mesh(new THREE.CylinderGeometry(.56,.48,.8,16,1,true),cu);tub.material.side=THREE.DoubleSide;tub.position.y=.42;g.add(tub);
      const bot=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.04,16),cu);bot.position.y=.04;g.add(bot);
      for(const y of [.18,.62]){const r=new THREE.Mesh(new THREE.TorusGeometry(y<.4?.5:.545,.022,5,20),fe);r.position.y=y;r.rotation.x=Math.PI/2;g.add(r);}
      const w=new THREE.Mesh(new THREE.CircleGeometry(.5,18),new THREE.MeshStandardMaterial({color:0x4f8fb8,transparent:true,opacity:.8,roughness:.08,metalness:.1}));w.rotation.x=-Math.PI/2;w.position.y=.08;w.visible=false;g.add(w);g.userData.water=w;
      for(let i=0;i<4;i++){const a=i/4*TAU+.4;g.add(bx(.08,.12,.08,fe,Math.cos(a)*.47,.06,Math.sin(a)*.47));}break;}
    case 'patanuotio':{for(let i=0;i<9;i++){const a=i/9*TAU;g.add(goTag(bx(.3,.22,.3,mat(0x6a6862),Math.cos(a)*.58,.11,Math.sin(a)*.58),'nkivi'+i%4));}
      const l1=bxw(.14,.14,.8,MAT.wood,0,.12,0);l1.rotation.y=.6;const l2=bxw(.14,.14,.8,MAT.wood,0,.16,0);l2.rotation.y=-.6;goTag(l1,'halko0');goTag(l2,'halko1');g.add(l1,l2);
      const f=new THREE.Mesh(new THREE.ConeGeometry(.28,.5,5),MAT.flame);f.position.y=.38;g.add(f);const f2=new THREE.Mesh(new THREE.ConeGeometry(.15,.32,5),MAT.flame2);f2.position.y=.34;g.add(f2);g.userData.flame=[f,f2];
      potModel(g);break;}
    case 'sulatin':g.add(goTag(bx(1.4,1.1,1.4,MAT.stone,0,.55,0),'suala'),goTag(bx(1.1,1,1.1,MAT.stone,0,1.6,0),'sukesk'),goTag(bx(.6,.6,.6,MAT.stone,0,2.4,0),'supiippu'),goAdd(mat(0x17130f,{roughness:1}),'sunoki'));{g.add(goTag(bx(.7,.1,.1,_chIron,0,.76,.72),'suhuuli'));const glow=goTag(bx(.5,.4,.05,MAT.flame,0,.5,.71,false),'suhehku');g.add(glow);g.userData.glow=glow;}break;
    case 'ahjo':g.add(packG('ahjo',()=>{const G=new THREE.Group(),ir=mat(0x3a3c40,{metalness:.6,roughness:.4});   /* v4.65 hiilipesä kivikehällä ja alasin pölkyllä, vain laatikoita */
        G.add(bx(1,.8,.7,MAT.stone,-.3,.4,0),bx(.72,.06,.44,mat(0x241a14),-.3,.81,0,false),bx(.5,.05,.26,MAT.flame,-.3,.84,0,false),bx(.34,.5,.34,_chW,.58,.25,0),bx(.2,.2,.18,ir,.58,.6,0),bx(.62,.2,.26,ir,.6,.79,0));return G;}));break;
    case 'teltta':{// v0.99 kangasteltta: A-runko, kaksi kaltevaa kangaslapetta, umpinainen takapääty, edestä avoin, harjasalko ja kiilat
      const cl=mat(0xb8a27a),cl2=mat(0x9a8462),pole=MAT.wood,H=TENT.H,Wd=TENT.W,L=TENT.L,sl=Math.hypot(Wd/2,H),ang=Math.atan2(H,Wd/2);
      for(const sd of [-1,1]){const f=bx(sl,.05,L,sd<0?cl:cl2,sd*Wd/4,H/2,0);f.rotation.z=sd*(Math.PI/2-ang)*-1+sd*0;f.rotation.z=-sd*ang;g.add(goTag(f,sd<0?'tkangas0':'tkangas1'));}
      const sh=new THREE.Shape();sh.moveTo(-Wd/2,0);sh.lineTo(Wd/2,0);sh.lineTo(0,H);sh.closePath();const back=new THREE.Mesh(new THREE.ShapeGeometry(sh),Object.assign(cl.clone(),{side:THREE.DoubleSide}));back.position.z=-L/2;back.castShadow=true;g.add(goTag(back,'tpaaty'));
      g.add(goTag(bx(.08,.08,L+.4,pole,0,H+.02,0),'tharja'),goTag(bx(.07,H,.07,pole,0,H/2,-L/2-.05),'ttolppa'),goAdd(mat(0xb39a6c),'tkoydet'));for(const sd of [-1,1]){const fp=bx(sl,.07,.07,pole,sd*Wd/4,H/2,L/2+.05);fp.rotation.z=-sd*ang;g.add(goTag(fp,sd<0?'tristi0':'tristi1'));}   // v2.98 edessä A-tolpat (oviaukko vapaa)
      for(const sd of [-1,1])for(const z of [-L/2,L/2])g.add(goTag(bx(.06,.25,.06,pole,sd*(Wd/2+.15),.1,z),'tkiila'));break;}
    case 'karhumatto':{const fur=mat(0x4e3828),dk=mat(0x34241a);const ty=m=>goTag(m,'tyhja');g.add(goTag(bx(1.2,.04,1.5,fur,0,.02,0),'matto'),ty(bx(.8,.045,.4,fur,0,.022,.85)),goTag(bx(.5,.06,.4,dk,0,.04,1.02),'mattopaa'),goAdd(mat(0xcdbf9e,{roughness:.6}),'mattokynnet'));   // talja: runko, kaula, pää
      for(const [x,z,r] of [[-.75,.55,.5],[.75,.55,-.5],[-.75,-.55,-.5],[.75,-.55,.5]])g.add(ty(bx(.5,.042,.3,fur,x,.021,z,true)));for(const sd of [-1,1])g.add(ty(bx(.14,.08,.12,dk,sd*.2,.06,1.15)));break;}
    case 'ruokapoyta':{const W=MAT.wood;g.add(bxw(1.8,.07,.9,W,0,.765,0));for(const sx of [-1,1])for(const sz of [-1,1])g.add(bxw(.09,.73,.09,W,sx*.8,.365,sz*.36));   // v3.86 kansi, jalat, välipuut, liina ja kulho
      for(const sz of [-1,1])g.add(bxw(1.52,.09,.04,W,0,.68,sz*.36));for(const sx of [-1,1])g.add(bxw(.04,.09,.64,W,sx*.8,.68,0));g.add(bx(1.5,.012,.32,mat(0x7a2e24,{roughness:1}),0,.806,0),bx(1.5,.013,.03,mat(0xd9b75a,{roughness:1}),0,.807,.12),bx(1.5,.013,.03,mat(0xd9b75a,{roughness:1}),0,.807,-.12));
      const bw=new THREE.Mesh(new THREE.CylinderGeometry(.16,.1,.1,14),mat(0x6a4a2e,{roughness:.8}));bw.position.set(.25,.85,0);bw.castShadow=true;g.add(bw);const fr=mat(0xb0182a,{roughness:.6});for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),fr);b.position.set(.25+Math.cos(i*1.3)*.06,.9,Math.sin(i*1.3)*.06);g.add(b);}break;}
    case 'tuoli':{const W=MAT.wood,rp=mat(0xb8a27a,{roughness:1});g.add(bxw(.48,.06,.46,W,0,.44,0));   // v3.89 tuoli: istuin, 4 jalkaa, selkänoja (−z) kahdella poikkipuulla
      for(const [x,z] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])g.add(bxw(.05,.42,.05,W,x,.21,z));for(const x of [-.19,.19])g.add(bxw(.05,.56,.05,W,x,.75,-.2));
      g.add(bxw(.44,.09,.04,W,0,.96,-.2),bxw(.44,.07,.035,W,0,.74,-.2),bxw(.4,.035,.035,W,0,.16,.18),bxw(.4,.035,.035,W,0,.16,-.18));g.add(goTag(bx(.06,.05,.06,rp,-.19,.47,-.2),'sidos'),goTag(bx(.06,.05,.06,rp,.19,.47,-.2),'sidos'));break;}
    case 'puupenkki':{const W=MAT.wood,rp=mat(0xb8a27a,{roughness:1});g.add(bxw(1.6,.07,.38,W,0,.445,0));for(const sx of [-1,1]){g.add(bxw(.08,.42,.34,W,sx*.62,.2,0),goTag(bx(.1,.06,.4,rp,sx*.62,.36,0),'sidosL'));}g.add(bxw(1.16,.06,.06,W,0,.16,0));break;}   // v3.86 istuin, jalkalaudat naruin sidottuina, välipuu
    case 'varpuruukku':{const pot=goTag(new THREE.Mesh(new THREE.CylinderGeometry(.24,.17,.4,12),MAT.stone),'vruukku');pot.position.y=.2;pot.castShadow=true;g.add(pot);const rim=goTag(new THREE.Mesh(new THREE.TorusGeometry(.235,.03,6,14),MAT.stone),'tyhja');rim.rotation.x=Math.PI/2;rim.position.y=.4;g.add(rim);   // v3.86 kiviruukku + puolukanvarpu
      const soil=new THREE.Mesh(new THREE.CylinderGeometry(.215,.215,.02,12),mat(0x3a2a1a,{roughness:1}));soil.position.y=.385;g.add(soil);const lf=mat(0x2f5a2a,{roughness:.8}),lf2=mat(0x3e6e32,{roughness:.8}),be=mat(0xb0182a,{roughness:.5});
      for(let i=0;i<7;i++){const a=i*2.4,r=i?.11:0,s=new THREE.Mesh(new THREE.IcosahedronGeometry(.1+(i%3)*.02,0),i%2?lf:lf2);s.position.set(Math.cos(a)*r,.48+(i?0:.07)+(i%3)*.025,Math.sin(a)*r);s.castShadow=true;g.add(goTag(s,'tyhja'));}g.add(goAdd(lf,'vlehdet0',0,.4),goAdd(lf2,'vlehdet1',0,.4));
      for(let i=0;i<11;i++){const a=i*1.9+.4,r=.15+(i%3)*.025,b=new THREE.Mesh(new THREE.SphereGeometry(.03,6,5),be);b.position.set(Math.cos(a)*r,.47+(i%4)*.045,Math.sin(a)*r);g.add(goTag(b,'marja'));}break;}
    case 'seinakilpi':{const pt=mat(0x7a2a22,{roughness:.8}),pt2=mat(0xd9c9a0,{roughness:.8}),ir=mat(0x4a4a4a,{metalness:.6,roughness:.45});   // v3.86 maalattu kilpi + ristikkäiset keihäät seinällä
      for(const sd of [-1,1]){const sp=bx(.035,1.3,.03,MAT.wood,0,0,.02);sp.rotation.z=sd*.72;g.add(sp);const tp=bx(.07,.16,.02,ir,-sd*Math.sin(.72)*.68,Math.cos(.72)*.68,.02);tp.rotation.z=sd*.72;g.add(tp);}
      const disc=new THREE.CylinderGeometry(.4,.4,.045,24,1,false,0,Math.PI);for(const [m,r] of [[pt,0],[pt2,Math.PI]]){const h=new THREE.Mesh(disc,m);h.rotation.set(Math.PI/2,r,0);h.position.z=.07;h.castShadow=true;g.add(h);}
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.4,.025,6,28),ir);rim.position.z=.09;g.add(rim);const boss=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8,0,Math.PI*2,0,Math.PI/2),ir);boss.rotation.x=Math.PI/2;boss.position.z=.09;g.add(boss);
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2,n=new THREE.Mesh(new THREE.SphereGeometry(.02,5,4),ir);n.position.set(Math.cos(a)*.33,Math.sin(a)*.33,.095);g.add(n);}break;}
    case 'seinaryijy':{const cl=mat(0x6a2e26,{roughness:1}),gd=mat(0xd9b75a,{roughness:1}),bl=mat(0x2c4a5a,{roughness:1}),fe=mat(0x8a7a6a,{roughness:.9}),fe2=mat(0x3a3430,{roughness:.9});   // v3.86 nahkaryijy tangossa, kuviot, hapsut ja metson sulat
      g.add(bxw(1.15,.05,.05,MAT.wood,0,.6,.05),bx(1,1.1,.02,cl,0,0,.03));for(const y of [-.32,.32])g.add(bx(1,.06,.006,gd,0,y,.042));for(const [x,y] of [[0,0],[-.3,0],[.3,0]]){const d=bx(x?.16:.26,x?.16:.26,.006,x?gd:bl,x,y,.044);d.rotation.z=Math.PI/4;g.add(d);}
      for(let i=0;i<11;i++)g.add(bx(.025,.1,.01,gd,-.45+i*.09,-.6,.03,false));for(const sd of [-1,1]){g.add(bx(.01,.18,.01,mat(0xb8a27a),sd*.54,.5,.06,false));const f=bx(.06,.26,.008,sd<0?fe:fe2,sd*.54,.3,.06);f.rotation.z=sd*.12;g.add(f);}break;}
    case 'astiahylly':{const W=MAT.wood,cl=mat(0x8a5a3a,{roughness:.85}),cl2=mat(0x5a3a2a,{roughness:.9}),st=MAT.stone;   // v3.87 kaksi hyllylautaa kannakkeineen, kulhot, savikannut, kivimalja ja nojaava lautanen
      for(const y of [-.26,.2]){g.add(bxw(.95,.04,.24,W,0,y,.12));for(const sx of [-1,1]){const k=bxw(.04,.16,.04,W,sx*.38,y-.09,.05);g.add(k);const t=bxw(.03,.2,.03,W,sx*.38,y-.08,.13);t.rotation.x=.7;g.add(t);}}
      const cyl=(rt,rb,h,m,x,y,z,n=12)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);c.position.set(x,y,z);c.castShadow=true;g.add(c);return c;};
      cyl(.09,.05,.06,cl,-.28,-.21,.13);cyl(.075,.045,.05,cl2,-.28,-.16,.13);cyl(.05,.07,.18,cl,.05,-.15,.12);const sp=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),cl);sp.position.set(.05,-.14,.12);g.add(sp);cyl(.03,.04,.05,cl,.05,-.04,.12);
      cyl(.06,.04,.08,st,.3,-.2,.12,9);const pl=cyl(.14,.14,.02,cl2,-.2,.31,.06,16);pl.rotation.x=1.35;cyl(.05,.07,.2,cl2,.12,.32,.12);cyl(.03,.045,.06,cl2,.12,.45,.12);
      const hd=new THREE.Mesh(new THREE.TorusGeometry(.04,.01,5,10,Math.PI),cl2);hd.position.set(.18,.34,.12);hd.rotation.z=-Math.PI/2;g.add(hd);cyl(.05,.035,.07,cl,.33,.255,.12);break;}
    case 'kangaspuut':{const W=MAT.wood,th=mat(0xd9cbb0,{roughness:1}),c1=mat(0x6a2e26,{roughness:1}),c2=mat(0xc8a24a,{roughness:1}),c3=mat(0x2c4a5a,{roughness:1}),stn=MAT.stone;   // v3.87 painoin kiristetyt pystykangaspuut: kehys nojaa taaksepäin, loimilangat, kudottu kangas yläosassa, kivipainot
      const L=new THREE.Group();L.rotation.x=-.16;L.position.z=.12;g.add(L);
      for(const sx of [-1,1])L.add(bxw(.1,1.8,.1,W,sx*.72,.9,0));L.add(bxw(1.62,.12,.12,W,0,1.72,0),bxw(1.5,.06,.06,W,0,.62,.04));
      const cw=new THREE.Group();L.add(cw);[[c1,.12],[c2,.04],[c3,.1],[c2,.03],[c1,.16]].reduce((y,[m,h])=>{cw.add(bx(1.3,h,.02,m,0,y-h/2,.03,false));return y-h;},1.64);
      for(let i=0;i<5;i++){const d=bx(.08,.08,.022,c2,-.45+i*.225,1.42,.035,false);d.rotation.z=Math.PI/4;cw.add(d);}
      for(let i=0;i<22;i++){const x=-.63+i*.06;L.add(bx(.006,.47,.006,th,x,1.0,.03+(i%2)*.025,false));const w=new THREE.Mesh(new THREE.SphereGeometry(.035+(i%3)*.006,6,5),stn);w.scale.y=.8;w.position.set(x,.32-(i%3)*.03,.03+(i%2)*.025);w.castShadow=true;L.add(w);L.add(bx(.004,.43,.004,th,x,.55,.03+(i%2)*.025,false));}break;}
    case 'kantele':{const W=mat(0xa8743e,{roughness:.6}),dk=mat(0x1a120a,{roughness:1}),cu=mat(0xc88a4a,{metalness:.7,roughness:.35});   // v3.87 viisikielinen kantele seinällä: siipimäinen kaikukoppa, kuparikielet ja virityspiikit, naru
      const sh=new THREE.Shape();sh.moveTo(-.06,-.38);sh.lineTo(.07,-.38);sh.lineTo(.13,.27);sh.quadraticCurveTo(.12,.4,.0,.4);sh.lineTo(-.1,.33);sh.lineTo(-.06,-.38);
      const K=new THREE.Group();K.rotation.z=.28;K.scale.setScalar(1.3);g.add(K);const body=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}),W);body.position.z=.012;body.castShadow=true;K.add(body);
      const hole=new THREE.Mesh(new THREE.CircleGeometry(.035,14),dk);hole.position.set(.02,-.05,.082);K.add(hole);K.add(bx(.15,.03,.02,dk,.005,-.32,.085));
      for(let i=0;i<5;i++){const x0=-.035+i*.017,x1=-.06+i*.04,y1=.25+i*.015,dx=x1-x0,dy=y1+.32,len=Math.hypot(dx,dy),sg=bx(.004,len,.004,cu,(x0+x1)/2,(y1-.32)/2,.092,false);sg.rotation.z=-Math.atan2(dx,dy);K.add(sg);
        const pg=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.04,6),cu);pg.rotation.x=Math.PI/2;pg.position.set(x1,y1,.095);K.add(pg);}
      g.add(bx(.008,.16,.008,mat(0xb8a27a),-.15,.55,.02,false),bx(.03,.03,.04,MAT.wood,-.17,.64,.02));break;}
    case 'hirvensarvet':{const W=MAT.wood,bn=mat(0xd4c29c,{roughness:.8}),bn2=mat(0xcbbd9e,{roughness:.85}),dk=mat(0x2a2018,{roughness:1});   // v3.87 hirven lapiosarvet kilpilaudalla: kallonpala, varret, lavat ja piikit luusta
      const sh=new THREE.Shape();sh.moveTo(-.22,.18);sh.lineTo(.22,.18);sh.lineTo(.2,-.12);sh.lineTo(0,-.3);sh.lineTo(-.2,-.12);sh.lineTo(-.22,.18);
      const pl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1}),W);pl.position.z=.01;pl.castShadow=true;g.add(pl);
      const sk=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),bn);sk.scale.set(1.15,.75,.7);sk.position.set(0,.02,.1);g.add(sk);const nz=new THREE.Mesh(new THREE.CylinderGeometry(.05,.075,.2,10),bn);nz.position.set(0,-.12,.12);nz.rotation.x=.35;g.add(nz);
      for(const sx of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.022,6,5),dk);e.position.set(sx*.055,-.01,.17);g.add(e);
        const A=new THREE.Group();A.position.set(sx*.08,.06,.16);A.rotation.set(.12,sx*.2,.15*sx);A.scale.set(sx*1.25,1.35,1.25);g.add(A);
        const bm=new THREE.Mesh(new THREE.CylinderGeometry(.03,.042,.2,8),bn2);bm.position.set(.08,.03,0);bm.rotation.z=-1.2;A.add(goTag(bm,'sarvivarsi'));
        const ps=new THREE.Shape();ps.moveTo(.12,-.01);ps.quadraticCurveTo(.36,.0,.55,.1);for(const [x,y] of [[.62,.24],[.53,.18],[.54,.33],[.47,.22],[.45,.36],[.39,.24],[.35,.37],[.31,.23],[.25,.33],[.22,.18],[.15,.22]])ps.lineTo(x,y);ps.quadraticCurveTo(.1,.1,.12,-.01);
        const pm=new THREE.Mesh(new THREE.ExtrudeGeometry(ps,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:1}),bn);pm.position.z=-.015;pm.castShadow=true;A.add(goTag(pm,'lapa'));
        const br=new THREE.Mesh(new THREE.ConeGeometry(.022,.17,6),bn2);br.position.set(.2,-.02,.05);br.rotation.set(.6,0,-1.9);A.add(goTag(br,'sarvipiikki'));}break;}
    case 'tapionveistos':{const W=mat(0x7a5a36,{roughness:.9}),W2=mat(0x5a4026,{roughness:.95}),dk=mat(0x1c140c,{roughness:1}),ms=mat(0x4a6a2e,{roughness:1}),ms2=mat(0x3a5a28,{roughness:1}),st=MAT.stone;   // v3.87 metsänjumala Tapion puuveistos: kivijalka, kaiverrettu hirsihahmo, parta, sammalviitta, havukruunu ja metson sulat
      const ring=new THREE.Mesh(new THREE.CylinderGeometry(.32,.36,.16,9),st);ring.position.y=.08;ring.castShadow=true;g.add(ring);
      const lg=new THREE.Mesh(new THREE.CylinderGeometry(.19,.23,1.5,12),W);lg.position.y=.9;lg.castShadow=true;g.add(lg);for(const y of [.45,.7,1.25])g.add(DET(new THREE.Mesh(new THREE.TorusGeometry(.215-(y-.45)*.03,.012,5,16),W2)).translateY(y).rotateX(Math.PI/2));
      const hd=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.4,12),W);hd.position.y=1.82;hd.castShadow=true;g.add(hd);
      for(const sx of [-1,1]){g.add(bx(.07,.03,.03,dk,sx*.07,1.88,.17),bx(.09,.025,.03,W2,sx*.07,1.93,.17));const ar=bxw(.07,.5,.07,W2,sx*.2,1.2,.08);ar.rotation.z=sx*.12;ar.rotation.x=-.5;g.add(ar);}
      const ns=bx(.05,.12,.06,W2,0,1.8,.19);ns.rotation.x=-.2;g.add(ns);g.add(bx(.12,.02,.03,dk,0,1.72,.175));
      for(let i=0;i<5;i++){const b=bx(.035,.3-Math.abs(i-2)*.05,.03,W2,-.08+i*.04,1.52,.18);b.rotation.z=(i-2)*.06;g.add(b);}
      for(let i=0;i<9;i++){const a=i/9*Math.PI*2,m=new THREE.Mesh(new THREE.IcosahedronGeometry(.09,0),i%2?ms:ms2);m.scale.set(1,.6,1);m.position.set(Math.cos(a)*.2,1.6-(i%3)*.04,Math.sin(a)*.2);g.add(m);}
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2,c=new THREE.Mesh(new THREE.ConeGeometry(.04,.22,5),ms2);c.position.set(Math.cos(a)*.13,2.08,Math.sin(a)*.13);c.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);g.add(c);}
      for(const sx of [-1,1]){const f=bx(.05,.28,.008,mat(sx<0?0x3a3430:0x8a7a6a,{roughness:.9}),sx*.17,2.06,.08);f.rotation.z=sx*.35;g.add(f);}break;}
    /* v3.88 hienot muunnelmat: pohjamalli + koristeet */
    case 'juhlapoyta':{fineBase(g,'ruokapoyta');const ln=mat(0xe8e0cc,{roughness:1}),gd=mat(0xd9b75a,{metalness:.6,roughness:.35}),cn=mat(0xf2ead2,{roughness:.8}),fl=new THREE.MeshBasicMaterial({color:0xffc860});
      g.add(bx(1.86,.012,.5,ln,0,.806,0),bx(.012,.22,.5,ln,-.93,.7,0),bx(.012,.22,.5,ln,.93,.7,0));for(const sz of [-1,1])for(let i=0;i<7;i++)g.add(bx(.1,.05,.012,gd,-.6+i*.2,.68,sz*.407,false));
      for(const x of [-.55,.55]){g.add(fcyl(.05,.06,.05,gd,x,.825,-.1),fcyl(.022,.022,.2,cn,x,.95,-.1));const f=new THREE.Mesh(new THREE.ConeGeometry(.018,.05,6),fl);f.position.set(x,1.075,-.1);g.add(f);}
      const hn=new THREE.Mesh(new THREE.ConeGeometry(.045,.32,8,1,true),mat(0xe2d6bc,{roughness:.6,side:THREE.DoubleSide}));hn.rotation.z=1.3;hn.position.set(-.2,.85,.18);g.add(hn);g.add(fcyl(.05,.05,.03,gd,-.05,.84,.18));break;}
    case 'selkapenkki':{fineBase(g,'puupenkki');const W=MAT.wood,fur=mat(0x5a4030,{roughness:1}),gd=mat(0xd9b75a,{metalness:.6,roughness:.35});
      for(const sx of [-1,1]){const pst=bxw(.08,.6,.08,W,sx*.66,.72,-.17);g.add(pst);const hd=new THREE.Mesh(new THREE.ConeGeometry(.06,.16,5),W);hd.position.set(sx*.66,1.08,-.15);hd.rotation.x=.5;g.add(hd);}
      g.add(bxw(1.24,.24,.04,W,0,.82,-.18),bxw(1.3,.05,.06,W,0,.97,-.18));for(let i=0;i<5;i++){const d=bx(.08,.08,.012,gd,-.4+i*.2,.82,-.155,false);d.rotation.z=Math.PI/4;g.add(d);}
      g.add(bx(.9,.03,.42,fur,.15,.495,.02));for(const sx of [-.27,.57])g.add(bx(.16,.025,.12,fur,sx,.49,.26));break;}
    case 'kanervaruukku':{const pot=new THREE.Mesh(new THREE.CylinderGeometry(.22,.16,.42,14),mat(0x9a5a3a,{roughness:.85}));pot.position.y=.21;g.add(pot);   /* poltettu saviruukku, maalatut vyöt, kanervat */
      const bl=mat(0x2c4a5a,{roughness:.9}),gd=mat(0xd9b75a,{roughness:.6});for(const [y,r,m] of [[.34,.205,bl],[.12,.18,gd]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.014,5,18),m);t.rotation.x=Math.PI/2;t.position.y=y;g.add(t);}
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.215,.025,6,16),mat(0x7a4a2e));rim.rotation.x=Math.PI/2;rim.position.y=.42;g.add(rim);g.add(fcyl(.2,.2,.02,mat(0x3a2a1a,{roughness:1}),0,.4,0));
      const st=mat(0x3e5a2e,{roughness:.9}),fl=[mat(0xa0508a,{roughness:.7}),mat(0xc070a8,{roughness:.7}),mat(0x8a3a78,{roughness:.7})];
      for(let i=0;i<13;i++){const a=i*2.4,r=i?.06+(i%3)*.04:0,h=.22+(i%4)*.05,x=Math.cos(a)*r,z=Math.sin(a)*r,sm=bx(.012,h,.012,st,x,.41+h/2,z,false);sm.rotation.set(z*1.2,0,-x*1.2);g.add(sm);
        const fb=new THREE.Mesh(new THREE.CylinderGeometry(.024,.016,.1,6),fl[i%3]);fb.position.set(x*1.5,.41+h,z*1.5);fb.rotation.set(z*1.2,0,-x*1.2);g.add(fb);}break;}
    case 'juhlakilpi':{fineBase(g,'seinakilpi');const gd=mat(0xd9b75a,{metalness:.75,roughness:.3});   /* kullattu reuna, nupi ja ristikkäiset kultaliuskat */
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.43,.03,6,30),gd);rim.position.z=.095;g.add(rim);const boss=new THREE.Mesh(new THREE.SphereGeometry(.1,14,8,0,Math.PI*2,0,Math.PI/2),gd);boss.rotation.x=Math.PI/2;boss.position.z=.1;g.add(boss);
      for(let i=0;i<4;i++){const a=i/4*Math.PI*2+Math.PI/4,l=bx(.3,.025,.008,gd,Math.cos(a)*.24,Math.sin(a)*.24,.098,false);l.rotation.z=a;g.add(l);}break;}
    case 'juhlaryijy':{const cl=mat(0x5a1e22,{roughness:1}),gd=mat(0xd9b75a,{roughness:1}),bl=mat(0x2c4a5a,{roughness:1}),gr=mat(0x3e5a2e,{roughness:1}),wh=mat(0xe8e0cc,{roughness:1});   /* iso ryijy kahdessa tangossa, ruutukuvio, hapsut */
      g.add(bxw(1.75,.06,.06,MAT.wood,0,.85,.05),bxw(1.6,.05,.05,MAT.wood,0,-.78,.05),bx(1.55,1.6,.02,cl,0,.03,.03));for(const sx of [-1,1])g.add(new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),gd).translateX(sx*.9).translateY(.85).translateZ(.05));
      for(const y of [-.55,.6])g.add(bx(1.5,.07,.006,gd,0,y,.042));for(const y of [-.45,.5])g.add(bx(1.5,.03,.006,wh,0,y,.042));
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const d=bx(i%2?.14:.2,i%2?.14:.2,.006,(i+j)%2?bl:gr,i*.28,j*.3+.03,.044);d.rotation.z=Math.PI/4;g.add(d);const e=bx(.06,.06,.007,gd,i*.28,j*.3+.03,.046);e.rotation.z=Math.PI/4;g.add(e);}
      for(let i=0;i<17;i++)g.add(bx(.03,.14,.01,i%2?gd:wh,-.72+i*.09,-.88,.04,false));for(const sd of [-1,1])for(let k=0;k<2;k++){const f=bx(.06,.28,.008,mat(k?0x3a3430:0x8a7a6a,{roughness:.9}),sd*(.82+k*.06),.62,.07);f.rotation.z=sd*(.12+k*.15);g.add(f);}break;}
    case 'astiakaappi':{const W=MAT.wood,ir=mat(0x3a3a3a,{metalness:.6,roughness:.5});   /* kaappi kahdella ovella + astiahylly päällä */
      g.add(bxw(1.05,.9,.45,W,0,.45,0),bxw(1.1,.05,.48,W,0,.925,0),bxw(1.05,.85,.03,W,0,1.4,-.21));for(const sx of [-1,1]){g.add(bxw(.48,.74,.02,W,sx*.25,.47,.235),bx(.05,.05,.03,ir,sx*.05,.5,.25));for(const y of [.2,.74])g.add(bx(.12,.03,.01,ir,sx*.43,y,.247));}
      g.add(bx(1.05,.06,.46,mat(0x5a3e26),0,.03,0));const sh=new THREE.Group();fineBase(sh,'astiahylly');sh.position.set(0,1.42,-.195);g.add(sh);
      for(const sx of [-1,1])g.add(bxw(.05,.9,.28,W,sx*.5,1.4,-.08));break;}
    case 'kanteleteline':{const W=MAT.wood;g.add(bxw(.8,.05,.42,W,0,.76,0));for(const sx of [-1,1])for(const sz of [-1,1]){const l=bxw(.05,.76,.05,W,sx*.34,.38,sz*.17);l.rotation.z=-sx*.06;g.add(l);}   /* jalallinen teline, kantele vinossa + nahkapussi */
      g.add(bxw(.66,.04,.04,W,0,.2,.17),bxw(.66,.04,.04,W,0,.2,-.17));const k=new THREE.Group();fineBase(k,'kantele');k.rotation.set(-.95,0,Math.PI/2-.28);k.position.set(.02,.86,-.02);k.scale.setScalar(.95);g.add(k);
      const bag=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),mat(0x7a5232,{roughness:1}));bag.scale.set(1,.6,.8);bag.position.set(-.3,.81,-.1);g.add(bag);break;}
    case 'hiidensarvet':{fineBase(g,'hirvensarvet');const glow=new THREE.MeshStandardMaterial({color:0x9ad8d0,emissive:0x2fbfb0,emissiveIntensity:.55,roughness:.35});   /* luu muuttuu hehkuvaksi + riimut laudassa */
      fineSwap(g,m=>!m.map&&m.color&&m.color.r>.7&&m.color.g>.65?glow:m);const gl=new THREE.MeshBasicMaterial({color:0x5fe6d9});for(let i=0;i<3;i++)g.add(bx(.025,.07,.006,gl,-.08+i*.08,-.16,.065,false));break;}
    case 'ukonveistos':{fineBase(g,'tapionveistos');const sc=[0x8a8a84,0x6e6e68,0x5a5a55];fineSwap(g,m=>{if(!m.color)return m;const c=m.color;return c.g>c.r?mat(c.g>.35?0x4a6a2e:0x3a5a28,{roughness:1}):mat(sc[(c.r*10|0)%3],{roughness:.95,flatShading:true});});   /* kiveksi, kirves kädessä */
      const ax=bx(.05,.8,.05,MAT.wood,.3,1.05,.22);ax.rotation.z=-.15;g.add(ax);const hd=bx(.24,.2,.04,mat(0x8a96a3,{metalness:.6,roughness:.4}),.38,1.42,.22);hd.rotation.z=-.15;g.add(hd);break;}
    case 'hiidentalja':{fineBase(g,'karhumatto');fineSwap(g,m=>m.color&&m.color.r<.25?mat(0x1e2a2c,{roughness:1}):mat(0x2e3a3c,{roughness:1}));const gl=new THREE.MeshBasicMaterial({color:0x5fe6d9});   /* tumma hiidenkarhu: hehkuvat silmät ja kynnet */
      for(const sd of [-1,1])g.add(bx(.04,.02,.03,gl,sd*.11,.08,1.12,false));for(const [x,z] of [[-.98,.55],[.98,.55],[-.98,-.55],[.98,-.55]])for(let i=0;i<3;i++)g.add(bx(.08,.02,.025,gl,x+Math.sign(x)*.02,.05,z+(i-1)*.07,false));
      for(let i=0;i<4;i++)g.add(bx(.5-i*.06,.008,.025,gl,0,.045,-.4+i*.25,false));break;}
    case 'sankarinlaatta':{const W=MAT.wood,gd=mat(0xd9b75a,{metalness:.7,roughness:.3});g.add(bxw(.9,.62,.05,W,0,0,.025));   /* v3.88 pelaajan nimi, taso ja nimike piirretään canvasille (heroPlaqueDraw) */
      for(const [x,y,w,h] of [[0,.3,.92,.04],[0,-.3,.92,.04],[-.44,0,.04,.62],[.44,0,.04,.62]])g.add(bx(w,h,.03,gd,x,y,.055));const cv=document.createElement('canvas');cv.width=512;cv.height=320;heroPlaqueDraw(cv);
      const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;const pl=new THREE.Mesh(new THREE.PlaneGeometry(.82,.52),new THREE.MeshStandardMaterial({map:tx,roughness:.6,metalness:.2}));pl.position.z=.052;g.add(pl);HERO_PLAQ.push({cv,tx,m:pl});if(HERO_PLAQ.length>60)heroPlaqueRefresh(true);
      for(const sd of [-1,1]){const s=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),gd);s.position.set(sd*.44,.3,.06);g.add(s);}break;}
    case 'sanky':{const pe=bx(1,.12,1.6,mat(0x8a6a4a),0,.36,.2),ty=bx(.8,.14,.35,mat(0xd9cbb0),0,.38,-.8);pe.geometry.userData.goB='peite';ty.geometry.userData.goB='tyyny';g.add(bxw(1.1,.3,2.1,MAT.wood,0,.15,0),pe,ty,bxw(1.1,.6,.12,MAT.wood,0,.3,-1.05));break;}
    case 'arkku':g.add(makeChest(def.stone?'kivi':'wood',1,.7,.65));break;
    case 'roskakori':g.add(packG('roskakori',()=>{const G=new THREE.Group(),N=9;   /* v4.65 lautasaavi puunsyillä, kaksi vannetta, sisällä vähän roskaa – yksinkertainen malli */
        for(let i=0;i<N;i++){const a=i/N*TAU,b=bx(.226,.78,.045,_chW,0,.39,.285),u=b.geometry.attributes.uv,o=(i%4)*.25;for(let k=0;k<u.count;k++){const x=u.getX(k),y=u.getY(k);u.setXY(k,y+i*.37,o+.02+x*.21);}
          const q=new THREE.Group();q.add(b);q.rotation.y=a;G.add(q);}
        for(const y of [.14,.62]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.338,.338,.055,N,1,true),_chIron);c.rotation.y=Math.PI/N;c.position.y=y;G.add(c);}
        G.add(bx(.46,.05,.46,mat(0x2a2018),0,.55,0,false));const s=bx(.2,.14,.18,mat(0x8d7a58),-.08,.62,.05,false);s.rotation.y=.5;const l=bx(.035,.34,.035,_chW,.12,.7,-.04);l.rotation.set(.25,.4,-.4);G.add(s,l);
        return G;}));break;   // v1.41 lankut, rautavanteet, niitit, lukonreikä; v4.39 kiviarkku kivinen
    case 'tynnyri':{const b=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1,12),W);b.position.y=.5;b.geometry.userData.goB='tyhja';g.add(b);const mid=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.9,12),W);mid.position.y=.5;mid.geometry.userData.goB='pBody';g.add(mid);
      for(const y of[.18,.82]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.47,.47,.07,12),mat(0x3a3a3a));r.position.y=y;r.geometry.userData.goB=y<.5?'pH0':'pH1';g.add(DET(r));}break;}
    case 'soihtuteline':{if(def.stone)g.add(bxw(.34,.3,.34,W,0,.15,0),bxw(.22,1.25,.22,W,0,.9,0),bxw(.3,.1,.3,W,0,1.55,0));else g.add(bxw(.12,1.6,.12,MAT.wood,0,.8,0));   /* v2.83 kivinen soihtupylväs */g.add(bx(def.stone?.24:.17,.1,def.stone?.24:.17,mat(0x2a1a10),0,1.6,0));const fa=flameM(.21,.3,MAT.flame,0,1.76,0),fb=flameM(.12,.19,MAT.flame2,0,1.75,.03);g.add(fa,fb);g.userData.flame=[fa,fb];break;}
    case 'seinasoihtu':{const ir=mat(0x3a3a3a,{metalness:.6,roughness:.5});g.add(bx(.22,.34,.04,ir,0,0,.02),bx(.06,.06,.3,ir,0,-.05,.17),bx(.16,.05,.16,ir,0,.02,.3));
      const st=bx(.08,.55,.08,MAT.wood,0,.22,.32);st.rotation.x=.22;g.add(st);const fa=flameM(.2,.28,MAT.flame,0,.61,.4),fb=flameM(.11,.17,MAT.flame2,0,.6,.44);g.add(fa,fb);g.userData.flame=[fa,fb];break;}
  }
  if(isFirePiece(t))coalBed(g);   // v3.02 hiilos
  g.traverse(m=>{if(m.isMesh){m.castShadow=m.castShadow!==false;m.receiveShadow=true;}});
  // Tulipaikan omat osat eivät varjosta omaa valoaan
  if(isFirePiece(t)||isTorch(t))g.traverse(m=>{if(m.isMesh)m.castShadow=false;});
  if(typeof zfightFix==='function')zfightFix(g,'p|'+def.n+'|'+f);   // v3.98 päällekkäiset pinnat erilleen (zfight.js)
  return g;
}
let pieces=[]; const pieceRoots=[];
// Vauriotekstuurit: 3 kuntotasoa (hp > 66 %, 33–66 %, < 33 %), materiaalit välimuistissa tasoittain.
const DMGMAT=new Map();
function damageMat(base,lv){const k=base.uuid+lv;let m=DMGMAT.get(k);if(m)return m;
  const src=base.map.image,s=src.width,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.drawImage(src,0,0);
  const r=mulberry32(base.id*7+lv);g.fillStyle=`rgba(0,0,0,${lv===1?.12:.25})`;g.fillRect(0,0,s,s);
  g.strokeStyle='rgba(18,10,4,.85)';g.lineWidth=1.5;
  for(let i=0;i<(lv===1?3:7);i++){let x=r()*s,y=r()*s;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=(r()-.5)*14;y+=(r()-.3)*12;g.lineTo(x,y);}g.stroke();}
  if(lv===2){g.globalCompositeOperation='destination-out';for(let i=0;i<4;i++)g.fillRect(r()*(s-8)|0,r()*(s-8)|0,4+r()*4|0,4+r()*4|0);}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  m=new THREE.MeshStandardMaterial({map:t,color:base.color,roughness:base.roughness,alphaTest:lv===2?.5:0});DMGMAT.set(k,m);return m;}
function setPieceDamage(p){const r=p.hp/PIECES[p.t].hp,lv=r>.66?0:r>.33?1:2;if(p.dmgLv===lv)return;p.dmgLv=lv;
  p.mesh.traverse(o=>{if(!o.isMesh)return;const b=o.userData.baseMat||(o.userData.baseMat=o.material);if(b!==MAT.wood&&b!==MAT.doorwood&&b!==MAT.stone&&b!==MAT.thatch&&b!==MAT.tarwood)return;o.material=lv?damageMat(b,lv):b;});}
// Työpenkin alueen raja: maastoa seuraava oranssi nauha, näkyy vain kun vasara on kädessä.
const RING_MAT=new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
function makeBenchRing(x,z,fy){const n=128,pos=new Float32Array((n+1)*6),idx=[];   // fy: tasainen lattia (ulottuvuus), muuten maaston korkeus
  for(let i=0;i<=n;i++){const a=i/n*TAU,px=x+Math.cos(a)*BENCH_R,pz=z+Math.sin(a)*BENCH_R,h=fy!=null?fy:terrainH(px,pz);pos.set([px,h+.05,pz,px,h+.45,pz],i*6);if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setIndex(idx);
  const m=new THREE.Mesh(geo,RING_MAT);m.visible=false;m.frustumCulled=false;scene.add(m);return m;}
function updateBenchRings(){const on=state==='play'&&!P.inDun&&curWeapon().cat==='hammer';for(const p of pieces)if(p.ring)p.ring.visible=on;}
function rotLocal(b,rot){const r=((rot%4)+4)%4;let [x,y,z,w,h,d]=b;for(let i=0;i<r;i++){const nx=z,nz=-x;x=nx;z=nz;const t=w;w=d;d=t;}return[x,y,z,w,h,d];}
// rot = kahdeksasosakierroksia (45°). Parilliset kierrot ovat suoria AABB-kiertoja; parittomat jaetaan ~.4 m paloihin.
function worldBoxes(t,x,y,z,rot,f=0){const R8=((rot%8)+8)%8,boxes=pieceBoxes(t,f);
  if(R8%2===0)return boxes.map(b=>{const[cx,cy,cz,w,h,d]=rotLocal(b,R8/2);return{minX:x+cx-w/2,maxX:x+cx+w/2,minY:y+cy-h/2,maxY:y+cy+h/2,minZ:z+cz-d/2,maxZ:z+cz+d/2,door:b[6]==='door',glass:b[6]==='glass',crouch:b[6]==='crouch'};});
  const ang=R8*Math.PI/4,c=Math.cos(ang),s=Math.sin(ang),out=[];
  const SL=PIECES[t]&&+PIECES[t].fine||.4;   /* v4.93 fine on hienoilla muunnelmilla teksti (perusosan nimi) → ennen NaN: vinossa ei osumaa lainkaan (KORJAUKSET 385) */   // v2.98 tarkempi pilkonta vinossa (teltta: oviaukko ei tukkeudu)
  const G2=PIECES[t]&&PIECES[t].fine2;   // v2.98 leveä osa (sänky): vinossa ruudukoksi molempiin suuntiin, ettei laatikko paisu sivuille
  for(const b0 of boxes){const sub=[];if(G2&&Math.min(b0[3],b0[5])>G2){const nw=Math.ceil(b0[3]/G2),wl=b0[3]/nw;for(let i=0;i<nw;i++){const q=b0.slice();q[0]=b0[0]-b0[3]/2+wl*(i+.5);q[3]=wl;sub.push(q);}}else sub.push(b0);
   for(const b of sub){const[cx,cy,cz,w,h,d]=b,ax=w>=d,L=ax?w:d,n=Math.max(1,Math.ceil(L/(G2||SL))),l=L/n;
    for(let k=0;k<n;k++){const off=-L/2+l*(k+.5),lx=ax?cx+off:cx,lz=ax?cz:cz+off,sw=ax?l:w,sd=ax?d:l,wx=lx*c+lz*s,wz=-lx*s+lz*c,hw=sw*Math.abs(c)+sd*Math.abs(s),hd=sw*Math.abs(s)+sd*Math.abs(c);
      out.push({minX:x+wx-hw/2,maxX:x+wx+hw/2,minY:y+cy-h/2,maxY:y+cy+h/2,minZ:z+wz-hd/2,maxZ:z+wz+hd/2,door:b[6]==='door',glass:b[6]==='glass',crouch:b[6]==='crouch'});}}}
  return out;}
function addPiece(t,x,y,z,rot,hp,data,f=0){
  if(typeof grassDirty!=='undefined')grassDirty=true;   // v1.00 ruoho väistää rakennuksia
  const def=PIECES[t],mesh=buildPieceMesh(t,f);mesh.position.set(x,y,z);mesh.rotation.y=rot*Math.PI/4;
  // Päällekkäisten pintojen välkkyminen (z-fighting) estetään antamalla jokaiselle osalle hieman erilainen mittakaava.
  {let h=(Math.imul(Math.round(x*8),374761393)+Math.imul(Math.round(y*8),668265263)+Math.imul(Math.round(z*8),2147483629))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;const hs=h>>>0;mesh.scale.set(1+(hs%8)*.0006,1+((hs>>>3)%8)*.0006,1+((hs>>>6)%8)*.0006);}
  scene.add(mesh);
  const p={t,x,y,z,rot,f,hp:hp??def.hp,mesh,data:data||{},cols:[],dmgLv:0};
  mesh.userData.piece=p;mesh.traverse(m=>{m.userData.piece=p;});if(typeof applyPieceDetail==='function')applyPieceDetail(mesh);
  for(const b of worldBoxes(t,x,y,z,rot,f)){const c=addBox(b.minX,b.minY,b.minZ,b.maxX,b.maxY,b.maxZ,p);c.door=b.door;c.glass=b.glass;if(b.crouch)c.crouchOk=1;p.cols.push(c);}
  if(isFirePiece(t)){p.data.fuel=p.data.fuel??4;p.data.burn=p.data.burn??0;if(!p.data.full)p.data.full=Math.max(90,fireRem(p));p.data.cook=(p.data.cook||[]).map(c=>typeof c==='number'?{id:'liha',t:0,need:10}:c);lightSources.push(p.light={x,y:y+.8,z,c:0xff8c3a,i:2,on:()=>fireLit(p)||emberOn(p),piece:p});if(t==='patanuotio')potInit(p);}   // v3.02 hiilos hehkuu (emberOn, pot.js)
  // Seisova soihtu palaa p.data.burn sekuntia (5 min aluksi; puu nollaa 10 min, hiili 30 min).
  if(t==='seinasoihtu'){p.data.burn=p.data.burn??900*FUEL_K;if(!p.data.full)p.data.full=Math.max(60,p.data.burn);const a=(p.rot||0)*Math.PI/4;lightSources.push(p.light={x:x+Math.sin(a)*.45,y:y+.7,z:z+Math.cos(a)*.45,c:0xffa04a,i:1.5,on:()=>p.data.burn>0,piece:p});}
  if(bt(t)==='soihtuteline'){p.data.burn=p.data.burn??300*FUEL_K;if(!p.data.full)p.data.full=Math.max(60,p.data.burn);lightSources.push(p.light={x,y:y+1.8,z,c:0xffa04a,i:1.5,on:()=>p.data.burn>0,piece:p});}
  if(t==='sulatin'){smInit(p);lightSources.push(p.light={x,y:y+.6,z,c:0xff7a2a,i:1.2,on:()=>smBurning(p),piece:p});}   // v3.06 jono, polttoaine ja lämpötila (smelt.js)
  if(t==='tyopenkki')p.ring=makeBenchRing(x,z,y<DUN.y+5&&y>DUN.y-5&&Math.abs(y-terrainH(x,z))>3?y:null);
  if(def.store){p.data.lv=p.data.lv||0;p.data.items=p.data.items||[];while(p.data.items.length<storeSlots(p))p.data.items.push(null);}
  if(bt(t)==='ovi'){p.data.open=!!p.data.open;setDoor(p,p.data.open,p.data.dir||1,true);}
  pieces.push(p);pieceRoots.push(mesh);setPieceDamage(p);markShadowDirty();if(def.roof)roofJoinNear(p);   /* v3.85 kattojen liitokset */if((t==='kalanaulakko'||t==='palkintotaulu')&&typeof nauVis==='function')nauVis(p);if(t==='sankarinlaatta'){if(typeof netPlaqOwner==='function')netPlaqOwner(p);heroPlaqueRefresh();}   /* v4.56 rakentajan nimi */if(t==='kalapoyta'&&typeof tkTableVis==='function')tkTableVis(p);if((t==='pelto'||t==='kohopenkki')&&typeof fieldVis==='function')fieldVis(p);return p;
}
function removePiece(p){markShadowDirty();scene.remove(p.mesh);if(p.ring){scene.remove(p.ring);p.ring.geometry.dispose();}for(const c of p.cols)gridRemove(c);pieces.splice(pieces.indexOf(p),1);pieceRoots.splice(pieceRoots.indexOf(p.mesh),1);if(PIECES[p.t]&&PIECES[p.t].roof)roofJoinNear(p);if(p.light){const i=lightSources.indexOf(p.light);if(i>=0)lightSources.splice(i,1);}}
// Ovi aukeaa pelaajasta poispäin (dir ±1 = kummalle puolelle lehti kääntyy), sarana pysyy samassa kohdassa.
const STORE_UP=[null,{tervaspuu:6},{kupari:6,nahka:4}];
function storeSlots(p){return PIECES[p.t].store+8*(p.data.lv||0);}
// v2.60 ovi kääntyy DOOR_T s pehmeästi (liike hidastuu loppua kohti). inst = suoraan (lataus, rakentaminen). Avatessa oviaukko vapautuu heti,
// sulkiessa este palaa vasta lopussa. Palauttaa false, jos pelaaja seisoo oviaukossa (ovi ei sulkeudu päälle).
const DOOR_T=.6,DOOR_ANIM=new Set();
const doorEase=k=>1-Math.pow(1-k,3);
function doorInWay(p){const r=(P.r||.38)+.05,y0=P.pos.y,y1=P.pos.y+1.8;for(const c of p.cols)if(c.door&&P.pos.x>c.minX-r&&P.pos.x<c.maxX+r&&P.pos.z>c.minZ-r&&P.pos.z<c.maxZ+r&&y1>c.minY&&y0<c.maxY)return true;return false;}
function setDoor(p,open,dir,inst){const lf=p.mesh.userData.leaf;if(!open&&!inst&&p.data.open&&doorInWay(p))return false;
  if(dir)p.data.dir=dir;p.data.open=open;const a1=open?(p.data.dir||1)*Math.PI/2*.95:0;markShadowDirty();
  if(inst||!lf){if(lf)lf.rotation.y=a1;p._da=null;DOOR_ANIM.delete(p);for(const c of p.cols)if(c.door)c.off=open;return true;}
  p._da={a0:lf.rotation.y,a1,t:0,open};DOOR_ANIM.add(p);if(open)for(const c of p.cols)if(c.door)c.off=true;doorSnd(p,open?'ovi_avaus':null,true);return true;}
/* v2.86 OVEN ÄÄNET (pelaaja_2_toiminnot/kaytto): avatessa ovi_avaus heti, sarana narisee (ovi_narina) kääntymisen ajan avatessa ja sulkiessa,
   ovi_kiinni kun sulkemisanimaatio loppuu (doorTick). Ääni oven kohdalta (3D). */
/* v2.88 käyttäjä: puuoven avaus −30 %, muut oven äänet (narina, kiinni, rauta- ja kivioven avaus) −10 % */
const DOOR_V={puuAvaus:.7,muut:.9};
function doorSnd(p,ev,creak){if(typeof plSnd!=='function')return;const q={x:p.x,y:(p.y||0)+1.1,z:p.z};
  if(ev)plSnd('kaytto',ev,{pos:q,v:ev==='ovi_avaus'&&p.t==='ovi'?DOOR_V.puuAvaus:DOOR_V.muut});if(creak)plSnd('kaytto','ovi_narina',{pos:q,v:.8*DOOR_V.muut});}
function doorTick(dt){if(!DOOR_ANIM.size)return;for(const p of DOOR_ANIM){const d=p._da,lf=p.mesh&&p.mesh.userData.leaf;
    if(!d||!lf||!pieces.includes(p)){DOOR_ANIM.delete(p);continue;}d.t+=dt;const k=Math.min(1,d.t/DOOR_T);lf.rotation.y=d.a0+(d.a1-d.a0)*doorEase(k);shDirty=true;bldDirty=true;
    if(k>=1){DOOR_ANIM.delete(p);p._da=null;if(!d.open){for(const c of p.cols)if(c.door)c.off=false;doorSnd(p,'ovi_kiinni',false);}markShadowDirty();}}}
function nearPiece(t,x,z,r){for(const p of pieces)if(p.t===t&&dist2(p.x,p.z,x,z)<r*r)return p;return null;}

/* ---------------- v2.41 KAUKAISTEN RAKENNUSTEN YHDISTÄMINEN (SET.mergeSt) ----------------
   Rakennusosat ovat kukin monta meshiä (piirtokutsua). Kun 24 m solu on yli BM_FAR m päässä pelaajasta, sen tavalliset osat yhdistetään
   materiaaleittain muutamaksi meshiksi (sama geometria, materiaali ja varjot → ulkoasu sama). Alle BM_NEAR m päässä yhdistäminen puretaan,
   joten lähellä kaikki toimii kuten ennen (osumat, purku, korjaus, ovet). Alkuperäiset meshit vain piilotetaan (säteen osumat toimivat
   piilotettuihinkin). Ei yhdistetä: tulet, säiliöt, ovet, lasit, hehkuvat ja renkaalliset osat. Vaurio tai osien muutos solussa → purku. */
/* v4.65 käyttäjä ("optimoi rakennuksia … eri presettien mukaan"): yhdistämisetäisyys esiasetuksen mukaan (SET.bldLod 30 / 45 / 70 m, oma kytkin Grafiikka-sivulla).
   Kevyillä tasoilla kaukaa jäävät pois myös alle parin pikselin pikkuosat (naulat, tapit: bmTiny). Lähellä mikään ei muutu. */
const BM_CELL=24,BMC=new Map();
const bmFar=()=>clamp((+SET.bldLod||70)*mdlK(),20,160),bmNear=()=>bmFar()-10,bmTiny=()=>{const f=bmFar();return f<=30?.045:f<=45?.03:0;};
function bmOk(p){if(p._bmOk!==undefined)return p._bmOk;let ok=!isFirePiece(p.t)&&!PIECES[p.t].store&&!p.ring&&p.t!=='pelto'&&p.t!=='kohopenkki'&&p.t!=='kalanaulakko'&&p.t!=='palkintotaulu'&&p.t!=='savustin'&&p.t!=='kalapoyta';   /* v3.06 pellon kasvit vaihtuvat */
  if(ok)p.mesh.traverse(o=>{const u=o.userData;if(u.flame||u.food||u.leaf||u.glass||u.glow||u.lid)ok=false;if(o.isMesh&&(Array.isArray(o.material)||o.material.transparent))ok=false;});return p._bmOk=ok;}
const _bmN3=new THREE.Matrix3(),_bmV=new THREE.Vector3();
const bmGeo=o=>typeof mgBase==='function'?mgBase(o.geometry):o.geometry;   /* v4.65 kaukana aina kevyt alkuperäinen geometria (mega.js) */
function bmBuild(e){let n=0;const gs=e.list.map(o=>{const b=bmGeo(o),g=b.index?b.toNonIndexed():b;n+=g.attributes.position.count;return g;});
  const P3=new Float32Array(n*3),N3=new Float32Array(n*3),U2=e.uv?new Float32Array(n*2):null,C3=e.col?new Float32Array(n*3):null;let off=0;
  e.list.forEach((o,i)=>{const g=gs[i],pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,ca=g.attributes.color;_bmN3.getNormalMatrix(o.matrixWorld);
    for(let j=0;j<pa.count;j++){const k=(off+j)*3;_bmV.fromBufferAttribute(pa,j).applyMatrix4(o.matrixWorld);P3[k]=_bmV.x;P3[k+1]=_bmV.y;P3[k+2]=_bmV.z;
      if(na){_bmV.fromBufferAttribute(na,j).applyMatrix3(_bmN3).normalize();N3[k]=_bmV.x;N3[k+1]=_bmV.y;N3[k+2]=_bmV.z;}
      if(U2&&ua){U2[(off+j)*2]=ua.getX(j);U2[(off+j)*2+1]=ua.getY(j);}if(C3&&ca){C3[k]=ca.getX(j);C3[k+1]=ca.getY(j);C3[k+2]=ca.getZ(j);}}
    off+=pa.count;if(g!==bmGeo(e.list[i]))g.dispose();});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P3,3));bg.setAttribute('normal',new THREE.BufferAttribute(N3,3));
  if(U2)bg.setAttribute('uv',new THREE.BufferAttribute(U2,2));if(C3)bg.setAttribute('color',new THREE.BufferAttribute(C3,3));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,e.m);m.castShadow=e.cast;m.receiveShadow=e.recv;m.matrixAutoUpdate=false;m.userData.bmerged=1;return m;}
function bmMerge(key,list,cx,cz){const G=new Map(),hid=[],tiny=bmTiny();
  for(const p of list){p.mesh.updateMatrixWorld(true);p.mesh.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;for(let q=o;q&&q!==p.mesh;q=q.parent)if(!q.visible)return;
    if(tiny){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<tiny){hid.push(o);return;}}
    const m=o.material,uv=!!(m.map&&o.geometry.attributes.uv),col=!!(m.vertexColors&&o.geometry.attributes.color),k=m.uuid+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+(uv?1:0)+(col?1:0);
    let e=G.get(k);if(!e){e={m,cast:o.castShadow,recv:o.receiveShadow,uv,col,list:[]};G.set(k,e);}e.list.push(o);});}
  const meshes=[];for(const o of hid)o.visible=false;for(const e of G.values()){if(e.list.length<2)continue;const m=bmBuild(e);scene.add(m);meshes.push(m);for(const o of e.list){o.visible=false;hid.push(o);}}
  BMC.set(key,{x:cx,z:cz,meshes,hid,pcs:list.slice(),dmg:list.map(p=>p.dmgLv)});}
function bmUnmerge(key){const c=BMC.get(key);if(!c)return;for(const m of c.meshes){scene.remove(m);m.geometry.dispose();}for(const o of c.hid)o.visible=true;BMC.delete(key);}
function bmUnmergeAll(){for(const k of [...BMC.keys()])bmUnmerge(k);}
const _bmCells=new Map();
function bmTick(){bmDirty=false;if(!SET.mergeSt||typeof pieces==='undefined'){if(BMC.size)bmUnmergeAll();return;}
  _bmCells.clear();for(const p of pieces){if(!p.mesh||!bmOk(p))continue;const k=Math.floor(p.x/BM_CELL)+','+Math.floor(p.z/BM_CELL);let a=_bmCells.get(k);if(!a)_bmCells.set(k,a=[]);a.push(p);}
  const px=P.pos.x,pz=P.pos.z,fv=scene.fog.far+25+BM_CELL;
  for(const [k,c] of [...BMC]){const cur=_bmCells.get(k)||[],same=cur.length===c.pcs.length&&cur.every((p,i)=>p===c.pcs[i]&&p.dmgLv===c.dmg[i]&&p.mesh.parent);
    if(!same||dist2(px,pz,c.x,c.z)<bmNear()**2){bmUnmerge(k);continue;}const v=!P.inDun&&dist2(px,pz,c.x,c.z)<fv*fv;for(const m of c.meshes)m.visible=v;}
  /* yksi uusi solu kerrallaan (ei nykäisyä isoista tukikohdista) */
  for(const [k,list] of _bmCells){if(BMC.has(k)||list.length<2)continue;const [ix,iz]=k.split(',').map(Number),cx=(ix+.5)*BM_CELL,cz=(iz+.5)*BM_CELL;
    if(dist2(px,pz,cx,cz)>bmFar()**2){bmMerge(k,list,cx,cz);const c=BMC.get(k),v=!P.inDun&&dist2(px,pz,cx,cz)<fv*fv;for(const m of c.meshes)m.visible=v;break;}}}
