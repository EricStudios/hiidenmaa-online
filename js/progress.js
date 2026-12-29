/* Hiidenmaa – progress.js
   Kokemuspisteet ja taso, laskurit, saavutukset (pysyvät bonukset), tavoitteet ja edistymispaneeli (J) */
'use strict';

/* ---------------- LASKURIT, XP JA TASO ---------------- */
// flags.cnt = laskurit (trees, rocks, kills, k_<laji>, built, crafted, cooked, picked, slept, shots), flags.xp = kokemuspisteet,
// flags.ach = avatut saavutukset, flags.first = ensimmäiset kerrat (XP vain kerran).
/* v3.02 käyttäjä: huipputaso 30 (ennen 20) ja tasot hieman vaikeampia: 55 + 35n (ennen 50 + 30n), tasosta 20 alkaen lisäksi +20 × (n − 19).
   XP on maailmakohtainen (flags.xp). Vanha tallennus muunnetaan kerran (flags.xpv): taso ja tason sisäinen osuus säilyvät (xpMigrate). */
/* v3.16 käyttäjä: tasot 999 asti. Tasoon 30 asti ennallaan (needXp sama), sen jälkeen XP-tarve kasvaa tasaisesti (1 270 + 45·(n−29) + ½·(n−29)²).
   Palkinnot (terveys, kestävyys, kantokyky) vain tasoon 30 (LVL_REW_MAX) – kantokyvyn 200-katto säilyy. Tasoilla on 20 nimikettä (LVL_TITLES). */
const LVL_MAX=999,LVL_REW_MAX=30,needXp=n=>n<30?55+35*n+(n>=20?20*(n-19):0):1270+45*(n-29)+Math.round(.5*(n-29)**2),NEED_XP_OLD=n=>50+30*n,LVL_MAX_OLD=20; // XP tasolta n tasolle n+1
function xpMigrate(){fixFlags();if(flags.xpv)return;let xp=flags.xp||0,L=1;while(L<LVL_MAX_OLD&&xp>=NEED_XP_OLD(L)){xp-=NEED_XP_OLD(L);L++;}
  let nx=0;for(let i=1;i<L;i++)nx+=needXp(i);nx+=L<LVL_MAX_OLD?Math.floor(xp/NEED_XP_OLD(L)*needXp(L)):xp;flags.xp=nx;flags.xpv=1;}
function fixFlags(){flags.xp=flags.xp||0;flags.cnt=flags.cnt||{};flags.ach=flags.ach||{};flags.first=flags.first||{};}
const cnt=k=>(flags.cnt&&flags.cnt[k])||0;
function bump(k,n=1){fixFlags();flags.cnt[k]=(flags.cnt[k]||0)+n;}
const LVL_M={xp:-1,r:null};   // v3.16 välimuisti (999 tasoa)
function lvlInfo(){if(devOn('lvl'))return{L:LVL_MAX,xp:0,need:0};// DEV: korkein taso
  const x0=flags.xp||0;if(LVL_M.xp===x0&&LVL_M.r)return LVL_M.r;let xp=x0,L=1;while(L<LVL_MAX&&xp>=needXp(L)){xp-=needXp(L);L++;}LVL_M.xp=x0;return LVL_M.r={L,xp,need:L>=LVL_MAX?0:needXp(L)};}
const LVL_TITLES=[[1,'Haaksirikkoutunut'],[2,'Rantaan ajautunut'],[4,'Tulentekijä'],[6,'Erämaan oppilas'],[8,'Metsänkävijä'],[10,'Eränkävijä'],[12,'Erämies'],[15,'Seikkailija'],
  [20,'Saaren tuntija'],[25,'Kokenut seikkailija'],[30,'Kokeneempi seikkailija'],[50,'Hiidenmaan kulkija'],[75,'Vanha konkari'],[100,'Saaren vartija'],[150,'Tarujen etsijä'],
  [250,'Kansantarujen sankari'],[400,'Hiiden kesyttäjä'],[600,'Muinainen mestari'],[800,'Elävä taru'],[999,'Hiidenmaan legenda']];
function lvlTitle(L){let t=LVL_TITLES[0][1];for(const [l,n] of LVL_TITLES)if((L||playerLevel())>=l)t=n;return t;}
const playerLevel=()=>lvlInfo().L;
/* v2.70 TASOPALKINNOT (käyttäjä: "Tasainen"): joka tasolla jotain, HP harvoin. HP +10 (3, 5), +15 (10, 15), +20 (20) = +70 → 130;
   kestävyys +5 (4, 8, 12, 16) = +20; muilla tasoilla kantokyky +5 (10 tasoa = +50). Lisäksi reseptit (RECIPES lvl). */
const LVL_REW={2:{w:10},3:{hp:10,w:8},4:{stam:5},5:{hp:10},8:{stam:5},10:{hp:15},12:{stam:5},15:{hp:15},16:{stam:5},20:{hp:20},22:{stam:5},24:{hp:10},26:{stam:5},28:{hp:10},30:{hp:20}},LVL_W=3;   // v3.06 kantokyky: taso 2 +10, 3 +8, muut +3   // v3.02 tasot 21–30
const lvlRew=L=>L<2||L>LVL_REW_MAX?{}:LVL_REW[L]||{w:LVL_W};   // v3.16 tason 30 jälkeen ei palkintoja
function lvlBon(L){const o={hp:0,stam:0,w:0};for(let i=2;i<=Math.min(LVL_REW_MAX,L||playerLevel());i++){const r=lvlRew(i);for(const k in r)o[k]+=r[k];}return o;}
function addXp(n,why){if(!n||P.dead)return;fixFlags();const b=playerLevel(),h0=maxHp();flags.xp+=n;const a=playerLevel();if(maxHp()>h0)P.hp+=maxHp()-h0;   /* v1.20: terveyslisä heti */
  if(n>=10&&why)msgA(`+${n} XP · ${why}`,'xp',{xp:n});   /* v4.92 ison hetken jälkeen vasta viiveellä (notices.js) */
  if(a>b){if(typeof gfiLevel==='function')gfiLevel();sfx('craft');recalcMaxW();const rw=[];for(let i=b+1;i<=a;i++){const r=lvlRew(i);for(const k in r)rw.push(bonText({[k]:r[k]}));}msgA(`Taso ${a}!${rw.length?' '+rw.join(', '):''}`,'loot');if(lvlTitle(a)!==lvlTitle(b))msgA(`Uusi nimike: ${lvlTitle(a)}`,'quest');const un=RECIPES.filter(r=>r.lvl>b&&r.lvl<=a).map(r=>ITEMS[r.id].n);if(un.length)msgA(`Uusia ohjeita: ${un.join(', ')}`,'loot');
    for(const [t,d] of Object.entries(PIECES))if(d.lvl>LVL_REW_MAX&&d.lvl>b&&d.lvl<=a)msgA(`Uusi rakennusohje: ${d.n}`,'loot');   /* v3.88 hienot kalusteet 35…85 */
    for(const o of ARMOR_ORN)if(o.lvl>b&&o.lvl<=a)msgA(`Panssarin koristelu auki: ${o.n} (reppu › panssari)`,'loot');
    if(typeof heroPlaqueRefresh==='function')heroPlaqueRefresh();}}
function xpFirst(key,n,why){fixFlags();if(flags.first[key])return;flags.first[key]=1;addXp(n,why);}
const recipeOpen=r=>!r.lvl||playerLevel()>=r.lvl;
/* v3.90 myöhäiset esineohjeet (taso ≥ RCP_HIDE_LVL) pysyvät tuntemattomina tasoon 35 asti: ei haussa, välilehdillä, ehdotuksissa eikä J-listassa (ui.js recipeKnown) */
const RCP_HIDE_LVL=35,recipeHidden=r=>(r.lvl||0)>=RCP_HIDE_LVL&&playerLevel()<RCP_HIDE_LVL;

/* ---------------- SAAVUTUKSET ---------------- */
// b = pysyvä bonus: hp (enimmäisterveys), stam (enimmäiskestävyys), w (kantokyky), spd (nopeus, %-yksikköä)
const ACH=[
  {id:'puuk',n:'Puunkaataja',d:'Kaada 25 puuta.',pr:()=>[cnt('trees'),25],b:{w:10}},
  {id:'louhija',n:'Kivenlouhija',d:'Louhi 20 lohkaretta.',pr:()=>[cnt('rocks'),20],b:{w:10}},
  {id:'metsastaja',n:'Metsästäjä',d:'Kaada 20 vihollista tai eläintä.',pr:()=>[cnt('kills'),20],b:{hp:3}},
  {id:'susi',n:'Susienkaataja',d:'Kaada 5 susta.',pr:()=>[cnt('k_susi'),5],b:{stam:5}},
  {id:'kalmo',n:'Kalmojen kauhu',d:'Kaada 10 kalmoa.',pr:()=>[cnt('k_kalmo'),10],b:{hp:3}},
  {id:'rakentaja',n:'Rakentaja',d:'Rakenna 50 osaa.',pr:()=>[cnt('built'),50],b:{spd:1}},
  {id:'kokki',n:'Kokki',d:'Kypsennä 10 ruokaa tulella.',pr:()=>[cnt('cooked'),10],b:{hp:3}},
  {id:'keraaja',n:'Marjastaja',d:'Poimi 15 kasvia.',pr:()=>[cnt('picked'),15],b:{stam:5}},
  {id:'kivikarhu',n:'Kivi joka hengittää',get d(){return flags.sbS||flags.sbK?'Kaada saaren kivikarhu ja katso, mitä se vartioi.':'Yksi saaren kivistä ei ole kivi.';},pr:()=>[flags.sbK?1:0,1],b:{hp:5}},   /* v4.86 lisätehtävä (stonebear.js) */
  {id:'kuparikausi',n:'Kuparikausi',d:'Omista kupariharkko.',pr:()=>[flags.seen&&flags.seen.kupari?1:0,1],b:{w:5}},
  {id:'rautamies',n:'Rautamies',d:'Omista rautaharkko.',pr:()=>[flags.seen&&flags.seen.rauta?1:0,1],b:{w:10}},
  {id:'selviytyja',n:'Selviytyjä',d:'Selviä 5 päivää.',pr:()=>[Math.min(5,dayN-1),5],b:{hp:3}},
  {id:'tutkija',n:'Tutkimusmatkailija',d:'Löydä 6 paikkaa.',pr:()=>[Object.keys(flags.disc||{}).length,6],b:{spd:1}},
  {id:'nuolimestari',n:'Nuolimestari',d:'Ammu 30 nuolta.',pr:()=>[cnt('shots'),30],b:{stam:5}},
  {id:'unet',n:'Hyvät yöunet',d:'Nuku yö sängyssä (katon alla). Ensimmäinen uni kertoo jotain tärkeää.',pr:()=>[Math.max(cnt('nights'),flags.dream?1:0),1],b:{stam:5}},   // v2.79 vain onnistunut uni (ennen jo yritys)
  {id:'pihka',n:'Pihkankerääjä',d:'Kerää 20 pihkaa pihkapuista kulholla (puukko, kulho ja naru).',pr:()=>[cnt('resin'),20],b:{w:5}},   // v2.91
  {id:'padankaitsija',n:'Padankaitsija',d:'Ota keittopadasta 20 valmista pataruokaa.',pr:()=>[cnt('potDish'),20],b:{w:5}},   // v3.02
  {id:'hillo',n:'Hillomestari',d:'Keitä 10 puolukkahilloa.',pr:()=>[flags.hilloN||0,10],b:{stam:5}},   // v3.02
  {id:'kalamies',n:'Kalamies',d:'Ongi 25 kalaa.',pr:()=>[cnt('fish'),25],b:{w:5}},   // v3.06
  {id:'toive1',n:'Toive täyttyi',d:'Täytä kalakirjan toive.',pr:()=>[fishF().wishN||0,1],b:{}},   // v3.15 kalakirjan toivekalat (XP tulee toiveista)
  {id:'toive5',n:'Toiveiden kalastaja',d:'Täytä 5 kalakirjan toivetta.',pr:()=>[fishF().wishN||0,5],b:{}},
  {id:'toive15',n:'Toiveiden täyttäjä',d:'Täytä 15 kalakirjan toivetta.',pr:()=>[fishF().wishN||0,15],b:{}},
  {id:'toiveH',n:'Vaikea toive',d:'Täytä toive, joka vaatii vähintään Harvinainen-luokan kalan.',pr:()=>[fishF().wishH||0,1],b:{}},
  {id:'kirjataysi',n:'Kirja täynnä',d:'Saa kalakirjaan kaikki lajit.',pr:()=>[FB_SP.filter(sp=>fishF().n[sp]).length,FB_SP.length],b:{}},
  {id:'ennatyskala',n:'Ennätyskala',d:'Saa Legendaarinen tai parempi kala.',pr:()=>[fishF().legend||0,1],b:{}},
  {id:'vartija',n:'Kalmanvartijan voittaja',d:'Voita Kalmanvartija.',pr:()=>[flags.boss?1:0,1],b:{hp:5,stam:5}},
];
const BON={hp:0,stam:0,w:0,spd:0};
/* v3.06 käyttäjä: kantokyky alussa 60, enintään TASAN 200 kun kaikki tehty: alku W_BASE 60 + reppu 2 × W_PACK 15 + saavutukset 50 + tasot 60
   (taso 2 +10, taso 3 +8, muut kantokykytasot +3). */
const W_BASE=60,W_PACK=15;
function recalcMaxW(){MAXW=W_BASE+W_PACK*P.packLv+BON.w+lvlBon().w;}   // v2.70 + tasojen kantokyky
function recalcBon(){fixFlags();BON.hp=BON.stam=BON.w=BON.spd=0;for(const a of ACH)if(flags.ach[a.id])for(const k in a.b)BON[k]+=a.b[k];recalcMaxW();}
const bonText=b=>Object.entries(b).map(([k,v])=>({hp:`+${v} enimmäisterveys`,stam:`+${v} enimmäiskestävyys`,w:`+${v} kantokyky`,spd:`+${v} % nopeus`}[k])).join(', ')||'kunniamaininta';   // v3.15 kalakirjan saavutukset ilman bonusta
function checkAch(){fixFlags();let any=false;
  for(const a of ACH){if(flags.ach[a.id])continue;const [c,m]=a.pr();if(c>=m){flags.ach[a.id]=1;any=true;msgA(`Saavutus: ${a.n} (${bonText(a.b)})`,'loot');addXp(50,'saavutus');sfx('craft');}}
  if(any)recalcBon();}

/* ---------------- TAVOITTEET ---------------- */
const anyP=f=>pieces.some(f),isStone=p=>PIECES[p.t].stone||p.t==='kiviseina';
const GOALS=[
  {id:'poimi',t:'Poimi oksia ja kiviä',d:'Kävele niiden luo ja paina E. Tarvitset 3 puuta ja 2 kiveä.',xp:10,ok:()=>invCount('puu')>=3&&invCount('kivi')>=2||invCount('kirves')||cnt('crafted')>0},
  {id:'kirves',t:'Valmista kivikirves',d:'Avaa reppu Tab-näppäimellä ja valmista kirves.',xp:10,ok:()=>invCount('kirves')||invCount('piikivikirves')||invCount('kuparikirves')},
  {id:'puu1',t:'Kaada ensimmäinen puu',d:'Lyö puuta kirveellä (hiiren vasen) kunnes se kaatuu.',xp:10,ok:()=>cnt('trees')>=1},
  {id:'puu10',t:'Kaada kymmenen puuta',d:'Puuta tarvitaan kaikkeen. Tukit voi poimia maasta.',xp:15,ok:()=>cnt('trees')>=10},
  {id:'vasara',t:'Valmista vasara',d:'Vasara on rakennustyökalu. Valmista se repun valmistusvalikosta.',xp:10,ok:()=>invCount('vasara')||anyP(p=>p.t==='tyopenkki')||cnt('built')>0},
  {id:'penkki',t:'Rakenna työpenkki',d:'Ota vasara käteen, avaa rakennusvalikko (B tai hiiren oikea) ja rakenna työpenkki (10 puuta).',xp:15,ok:()=>anyP(p=>p.t==='tyopenkki')},
  {id:'lattia',t:'Rakenna lattia',d:'Rakenna työpenkin alueella puulattia.',xp:10,ok:()=>anyP(p=>bt(p.t)==='lattia')},
  {id:'seinat',t:'Pystytä neljä seinää',d:'Seinät, ikkunaseinät ja ovet lasketaan. R kääntää, G vaihtaa kohdistusta.',xp:10,ok:()=>pieces.filter(p=>PIECES[p.t].snap==='wall').length>=4},
  {id:'ovi',t:'Lisää ovi',d:'Ovi aukeaa sinusta poispäin. E avaa ja sulkee.',xp:10,ok:()=>anyP(p=>bt(p.t)==='ovi')},
  {id:'katto',t:'Laita katto',d:'Olkikatto pitää sateen ja lumen pois. Katon alla voit levätä.',xp:10,ok:()=>anyP(p=>PIECES[p.t].roof)},
  {id:'nuotio',t:'Sytytä nuotio',d:'Rakenna nuotio (kiveä ja puuta) ja lisää siihen puuta E:llä.',xp:10,ok:()=>anyP(p=>isFirePiece(p.t)&&fireLit(p))},
  {id:'lepo',t:'Lepää tulen ääressä',d:'Seiso nuotion ja katon alla noin 12 sekuntia, niin saat Levännyt-tilan.',xp:15,ok:()=>flags.rested||P.buffs.levannyt},
  {id:'marjat',t:'Poimi kolme kasvia',d:'Marjat ja sienet kasvavat metsissä. Paina E niiden luona.',xp:10,ok:()=>cnt('picked')>=3},
  {id:'paista',t:'Metsästä ja paista lihaa',d:'Peurat pakenevat – hiivi lähelle tai käytä keihästä tai jousta. Paista liha nuotiolla (E) ja ota se ajoissa. Pienriista kypsyy nopeimmin, suurriista (hirvi, karhu) täyttää parhaiten.',xp:20,ok:()=>invCount('paisti')||invCount('pienpaisti')||invCount('suurpaisti')||invCount('varras')||flags.ate||cnt('cooked')>0},
  {id:'sanky',t:'Rakenna sänky',d:'Sänky (puuta ja nahkaa) asettaa herätyspaikan ja antaa nukkua yöllä.',xp:15,ok:()=>anyP(p=>p.t==='sanky')},
  {id:'arkku',t:'Rakenna arkku',d:'Arkku säilyttää tavaroita. Sitä voi laajentaa kehitysnapista.',xp:10,ok:()=>anyP(p=>PIECES[p.t].store&&!PIECES[p.t].trash)},
  {id:'kupari',t:'Etsi kuparia',d:'Valmista piikivihakku työpenkillä (taso 2; piikiveä löytyy rannoilta) ja louhi oransseja kupariesiintymiä metsissä ja vuorten juurella.',xp:20,ok:()=>invCount('malmi')||invCount('kupari')||anyP(p=>p.t==='ahjo')},
  {id:'sulata',t:'Sulata ja tao',d:'Rakenna sulatusuuni, sulata malmi kupariksi ja rakenna ahjo.',xp:30,ok:()=>anyP(p=>p.t==='ahjo')},
  {id:'varusta',t:'Varustaudu',d:'Takoa kuparimiekka (taso 3) tai kuparipanssari (taso 4) ahjolla. Nuija on hyvä kalmoja vastaan.',xp:30,ok:()=>invCount('miekka')||invCount('kuparipanssari')||invCount('kuparikilpi')},
  {id:'vihut',t:'Kaada kymmenen vihollista',d:'Kaikki kaadetut eläimet ja viholliset lasketaan.',xp:20,ok:()=>cnt('kills')>=10},
  {id:'jousi',t:'Ammu jousella',d:'Valmista jousi ja nuolia. Pidä hiiren vasenta pohjassa ja päästä irti.',xp:15,ok:()=>cnt('shots')>=5},
  {id:'laajenna',t:'Laajenna reppua',d:'Repun vieressä on päivityspainike (nahkaa ja puuta).',xp:20,ok:()=>P.packLv>=1},
  {id:'kivirak',t:'Rakenna kivestä',d:'Kiviseinät, kivilattiat ja kivikatot kestävät paljon. Kivikatot ovat omassa välilehdessään.',xp:15,ok:()=>anyP(isStone)},
  {id:'grilli',t:'Rakenna grillinuotio',d:'Grillissä on kuusi paikkaa ruoalle, ruoka kypsyy nopeammin eikä pala yhtä herkästi. Vain grillillä: metsästäjän varras ja juhla-ateria.',xp:20,ok:()=>anyP(p=>p.t==='grilli')},
  {id:'rauta',t:'Löydä rautaa',d:'Rautasuonet ovat korkealla vuoristossa. Tarvitset kuparihakun (taso 3). Rautatyökalut aukeavat tasolla 5.',xp:30,ok:()=>flags.seen&&(flags.seen.rautamalmi||flags.seen.rauta)},
  // v1.34 (lista 3, kohta 8): ulottuvuudet ennen Kalmanvartijaa; alttari vaatii kolme Kalmankruunun sirpaletta (ei enää hiidenkiviä).
  {id:'routa',t:'Avaa Routaportti',get d(){return `Routaportti on ${dirIn('portal1')} tuntureilla. Siinä on kaksi lukkoa: Kalmon sinetti (Hautakummun ylimys, ${dirIn('barrow')}) ja Jääavain (jostain saaren vanhasta arkusta). Avaimen kätkijä vuorella neuvoo.`;},xp:40,ok:()=>!portalLocked('portal1')||!!fo('rb').portal1},
  {id:'jaatar',t:'Kukista Jäätär',d:'Routaluolan perimmäisessä kammiossa. Hän kantaa luuavainta.',xp:50,ok:()=>!!fo('rb').portal1},
  // v3.02 keittopata (taso 10) etenemisjärjestyksessä ulottuvuuksien väliin
  {id:'pata',t:'Rakenna keittopata',d:'Tasolla 10: tao keittopata ahjolla (rautaa ja kuparia), rakenna keittopatanuotio (Työpisteet) ja asenna pata siihen (E).',xp:30,ok:()=>!!flags.potBuilt||anyP(p=>p.t==='patanuotio'&&p.data.pot)},
  {id:'keitto',t:'Keitä ensimmäinen pataruoka',d:'Sytytä tuli padan alle ja valitse resepti padan ikkunasta (E) tai repusta padan lähellä. Ota ruoka, kun höyryä nousee.',xp:25,ok:()=>(flags.potN||0)>=1},
  {id:'kalmaherra',t:'Kukista Kalmaherra',get d(){return `Kalmankammion portti on ${dirIn('portal2')}. Luuavain avaa sen.`;},xp:60,ok:()=>!!fo('rb').portal2},
  {id:'haudu',t:'Hauduta kansi kiinni',d:'Laita kansi padan päälle: ruoka kypsyy nopeammin (8× grilliaika, ilman kantta 10×), jatkaa ilman tultakin ja ei pilaannu.',xp:20,ok:()=>!!flags.potLid},
  {id:'sienet10',t:'Keitä kymmenen sientä kerralla',d:'Sienet kypsyvät vain keittopadassa – laita kerralla kymmenen.',xp:20,ok:()=>!!flags.pot10},
  {id:'kyllainen',t:'Syö maha täyteen pataruoalla',d:'Pataruoat täyttävät eniten ja antavat Kylläinen-tilan: nälkä kasvaa puolet hitaammin.',xp:20,ok:()=>!!flags.potFull},
  {id:'aarnihirvio',t:'Kukista Aarnihirviö',get d(){return `Aarnihaudan portti on ${dirIn('portal3')}. Aarniavain avaa sen.`;},xp:70,ok:()=>!!fo('rb').portal3},
  {id:'juhlapata',t:'Valmista juhlapata',d:'Taso 13: suurriistaa, riistaa, sieniä, villikauraa ja puolukoita padassa. Täyttää vatsan pitkäksi aikaa ja antaa voimaa.',xp:30,ok:()=>!!flags.juhlapata},
  {id:'sirpaleet',t:'Kerää kolme Kalmankruunun sirpaletta',d:'Aarnihirviö kantoi yhtä, kaksi muuta on kätketty Aarnihaudan arkkuihin.',xp:50,ok:()=>invCount('kruunusirpale')>=3||!!flags.altarSt||!!boss||!!flags.boss},
  {id:'vartija',t:'Herätä Kalmanvartija',get d(){return `Kalmankehä on ${dirIn('circle')} Hautakummun lähellä. Aseta sirpaleet alttarille ja voita vartija.`;},xp:100,ok:()=>flags.boss},
  {id:'vapaa',t:'Hiidenmaa on vapaa',d:'Jatka rakentamista ja tutkimista omaan tahtiisi.',xp:0,ok:()=>false},
];
// Vanhat tallennukset (flags.gv puuttuu) käyttivät 11 tavoitteen listaa: muunnetaan indeksi ja annetaan jo ansaittu XP.
const GOALS_V2=['poimi','kirves','puu1','puu10','vasara','penkki','lattia','seinat','ovi','katto','nuotio','lepo','marjat','paista','sanky','arkku','kupari','sulata','varusta','vihut','jousi','laajenna','kivirak','grilli','rauta','kivet','vartija','vapaa'];
/* v3.02: tavoitelista ennen pataa (gv 3) → indeksi muunnetaan id:n mukaan (gv 4); uudet patatavoitteet jo ohitetun kohdan takana jäävät väliin */
const GOALS_V3=['poimi','kirves','puu1','puu10','vasara','penkki','lattia','seinat','ovi','katto','nuotio','lepo','marjat','paista','sanky','arkku','kupari','sulata','varusta','vihut','jousi','laajenna','kivirak','grilli','rauta','routa','jaatar','kalmaherra','aarnihirvio','sirpaleet','vartija','vapaa'];
const OLD_GOALS=['poimi','kirves','vasara','lattia','paista','kupari','sulata','varusta','kivet','vartija','vapaa'];
function migrateProgress(){fixFlags();
  if(!flags.gv){const id=OLD_GOALS[Math.min(flags.goal||0,OLD_GOALS.length-1)],ni=Math.max(0,GOALS.findIndex(g=>g.id===id));
    if(!flags.xp)for(let i=0;i<ni;i++)flags.xp+=GOALS[i].xp;flags.goal=Math.max(0,GOALS_V3.indexOf(id));flags.gv=3;if(flags.boss)flags.xp+=60;}
  // v1.34: versio 2 → 3 (kivet-tavoite korvattu ulottuvuustavoitteilla); läpäistyt ohitetaan updateGoals-silmukassa.
  else if(flags.gv===2){const id=GOALS_V2[Math.min(flags.goal||0,GOALS_V2.length-1)],nid=id==='kivet'?'routa':id;flags.goal=Math.max(0,GOALS.findIndex(g=>g.id===nid));flags.gv=3;}
  if(flags.gv===3){const id=GOALS_V3[Math.min(flags.goal||0,GOALS_V3.length-1)];flags.goal=Math.max(0,GOALS.findIndex(g=>g.id===id));flags.gv=4;}   // v3.02
  xpMigrate();recalcBon();}
let goalShown=-1;
function updateGoals(){fixFlags();
  while(flags.goal<GOALS.length-1&&GOALS[flags.goal].ok()){const g=GOALS[flags.goal];flags.goal++;msgA('Tavoite saavutettu!','loot');sfx('craft');addXp(g.xp,g.t);}
  checkAch();
  if(goalShown!==flags.goal){goalShown=flags.goal;const g=GOALS[flags.goal];$('#goalT').textContent=g.t;$('#goalD').textContent=g.d;if(g.id==='routa')flags.disc.portal1=1;if(g.id==='vartija')flags.disc.circle=1;}}

/* ---------------- v3.89 HIIDEN KOETUKSET (käyttäjä: oudot ja vaikeat tehtävät tason 35 jälkeen) ----------------
   20 koetusta paljastuu vasta tasolla ODD_LVL (ennen ne eivät näy missään). Laskenta alkaa paljastumisesta (flags.odq: on, c = edistyminen,
   d = suoritetut, s = sisäinen tila). best-koetuksissa c = paras putki (ei laske). Kun tarinatehtävät on tehty, tehtäväruutu näyttää lähimmän
   koetuksen (oddPick). Tapahtumat oddEv (syönti, tappo, hyppy, pihka, kylvö, läikytys, puu, kala, kuolema), jatkuvat oddTick (main.js). */
const ODD_LVL=35;
const ODDQ=[
  {id:'kivi',n:'Kivettynyt',d:'Seiso täysin liikkumatta viisi minuuttia.',m:300,xp:2500,u:'s',best:1},
  {id:'pyorre',n:'Pyörremyrsky',d:'Pyöritä katsettasi 100 kierrosta seisten paikallasi.',m:100,xp:1500,u:'krs'},
  {id:'pihkametsa',n:'Pihkametsän kylväjä',d:'Istuta kymmenen pihkapuun siementä.',m:10,xp:5000},
  {id:'pihka',n:'Pihkakuningas',d:'Kerää 150 pihkaa pihkapuista.',m:150,xp:4000},
  {id:'paasto',n:'Paastoaja',d:'Ole syömättä kolme vuorokautta. Juomat ovat sallittuja.',m:3,xp:4000,u:'vrk',best:1},
  {id:'painija',n:'Karhunpainija',d:'Kaada karhu paljain nyrkein.',m:1,xp:6000},
  {id:'hylje',n:'Hylkeen keuhkot',d:'Pysy pää veden alla 10 sekuntia yhtäjaksoisesti ja nouse elossa pintaan.',m:10,xp:2000,u:'s',best:1},
  {id:'uimari',n:'Saaren kiertäjä',d:'Ui syvässä vedessä yhteensä kaksi kilometriä.',m:2000,xp:3500,u:'m'},
  {id:'huippu',n:'Pilvien yllä',d:'Seiso saaren korkeimmalla huipulla.',m:1,xp:2000},
  {id:'torni',n:'Taivastikkaat',d:'Seiso omalla rakennelmallasi 25 metriä maanpinnan yläpuolella.',m:25,xp:4000,u:'m',best:1},
  {id:'hiipija',n:'Hiiden hiipijä',d:'Hiivi kyykyssä yhteensä kilometri.',m:1000,xp:3000,u:'m'},
  {id:'sirkka',n:'Heinäsirkka',d:'Hyppää 1 000 kertaa.',m:1000,xp:2500},
  {id:'puolukka',n:'Puolukkasuu',d:'Syö 25 puolukkaa saman päivän aikana.',m:25,xp:2000,best:1},
  {id:'lauma',n:'Laumankaataja',d:'Kaada kolme sutta 30 sekunnin sisällä.',m:3,xp:5000,best:1},
  {id:'kuolematon',n:'Kuolematon',d:'Elä kymmenen vuorokautta kuolematta.',m:10,xp:6000,u:'vrk',best:1},
  {id:'kompelo',n:'Kömpelö kantaja',d:'Läikytä täysi vesikulho 15 kertaa.',m:15,xp:1500},
  {id:'metsuri',n:'Myrskyn metsuri',d:'Kaada 40 puuta saman päivän aikana.',m:40,xp:3500,best:1},
  {id:'myrsky',n:'Ukonilman onkija',d:'Ongi kolme kalaa myrskyn aikana.',m:3,xp:4000},
  {id:'kilpi',n:'Kilpimuuri',d:'Kulje 300 metriä kilpi ylhäällä.',m:300,xp:3000,u:'m'},
  {id:'yovartija',n:'Yön vartija',d:'Kaada 25 kalmoa ulkona yöllä.',m:25,xp:5000},
];
const ODD_BY=Object.fromEntries(ODDQ.map(q=>[q.id,q])),ODD_T={x:0,z:0,yaw:0,top:null,init:0};
const gameDay=()=>dayN+dayT,oddOn=()=>!!(flags.odq&&flags.odq.on),oddDoneN=()=>oddOn()?ODDQ.filter(q=>flags.odq.d[q.id]).length:0;
function oddUnlock(){flags.odq={on:1,c:{},d:{},s:{}};msgA('Hiiden koetukset paljastuivat: 20 outoa tehtävää (J).','quest');sfx('craft');}
function oddCheck(id){const Q=flags.odq,q=ODD_BY[id];if(Q.d[id]||(Q.c[id]||0)<q.m)return;Q.d[id]=1;Q.c[id]=q.m;
  msgA(`Hiiden koetus: ${q.n}! (+${q.xp} XP)`,'quest');sfx('craft');addXp(q.xp,'Hiiden koetus');if(oddDoneN()===ODDQ.length)msgA('Kaikki Hiiden koetukset suoritettu!','loot');}
function oddAdd(id,n=1){if(!oddOn()||flags.odq.d[id]||!(n>0))return;const c=flags.odq.c;c[id]=(c[id]||0)+n;oddCheck(id);}
function oddBest(id,v){if(!oddOn()||flags.odq.d[id])return;const c=flags.odq.c;if(v>(c[id]||0)){c[id]=v;oddCheck(id);}}
function oddEv(k,a){if(!oddOn())return;const S=flags.odq.s;
  if(k==='eat'){S.eatG=gameDay();if(a==='marjat'){if(S.berD!==dayN){S.berD=dayN;S.ber=0;}oddBest('puolukka',++S.ber);}}
  else if(k==='kill'){const t=a.type;
    if((t==='karhu'||t==='hiidenkarhu')&&P.atk&&!equipped('weapon')&&!(a.burnT>0))oddAdd('painija');
    if(/susi$/.test(t)){S.wolf=(S.wolf||[]).filter(x=>playTime-x<30);S.wolf.push(playTime);oddBest('lauma',S.wolf.length);}
    if(t==='kalmo'&&!a.dun&&!P.inDun&&isNight())oddAdd('yovartija');}
  else if(k==='jump')oddAdd('sirkka');
  else if(k==='resin')oddAdd('pihka',a);
  else if(k==='rzplant')oddAdd('pihkametsa');
  else if(k==='spill')oddAdd('kompelo');
  else if(k==='tree'){if(S.treeD!==dayN){S.treeD=dayN;S.tree=0;}oddBest('metsuri',++S.tree);}
  else if(k==='fish'){if(weather.cur==='myrsky')oddAdd('myrsky');}
  else if(k==='die'){S.lifeG=gameDay();S.uw=0;}}
function oddTop(){if(ODD_T.top)return ODD_T.top;const R=HALF;let b={x:0,z:0,h:-1e9};
  for(let x=-R;x<=R;x+=4)for(let z=-R;z<=R;z+=4){const h=terrainH(x,z);if(h>b.h)b={x,z,h};}
  for(let x=b.x-4;x<=b.x+4;x+=.5)for(let z=b.z-4;z<=b.z+4;z+=.5){const h=terrainH(x,z);if(h>b.h)b={x,z,h};}return ODD_T.top=b;}
function oddTick(dt){if(!oddOn()){if(playerLevel()>=ODD_LVL&&state==='play'&&!P.dead)oddUnlock();return;}
  const S=flags.odq.s,g=gameDay();if(S.eatG==null)S.eatG=g;if(S.lifeG==null)S.lifeG=g;
  const d=Math.hypot(P.pos.x-ODD_T.x,P.pos.z-ODD_T.z);ODD_T.x=P.pos.x;ODD_T.z=P.pos.z;
  let dy=camYaw-ODD_T.yaw;ODD_T.yaw=camYaw;dy=Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy)));
  if(!ODD_T.init||state!=='play'||P.dead||d>6||P.flying||devOn('noclip')){ODD_T.init=1;S.st=0;return;}
  if(dt<=0)return;
  oddBest('paasto',Math.floor((g-S.eatG)*100)/100);oddBest('kuolematon',Math.floor((g-S.lifeG)*100)/100);
  if(P.swim&&!P.inDun)oddAdd('uimari',d);
  if(P.crouch&&!P.inTent&&P.onGround)oddAdd('hiipija',d);
  if(P.blocking)oddAdd('kilpi',d);
  const still=P.onGround&&!P.swim&&!P.atk&&Math.hypot(P.vel.x,P.vel.z)<.05;
  if(still&&Math.hypot(P.pos.x-(S.sx||0),P.pos.z-(S.sz||0))<.1){S.st=(S.st||0)+dt;oddBest('kivi',Math.floor(S.st));}else{S.st=0;S.sx=P.pos.x;S.sz=P.pos.z;}
  if(still)oddAdd('pyorre',dy/(Math.PI*2));
  if((P.underT||0)>0)S.uw=P.underT;else if(S.uw){oddBest('hylje',Math.floor(S.uw*10)/10);S.uw=0;}
  if(!P.inDun&&P.onGround&&!P.swim){const T=oddTop();if(!flags.odq.d.huippu&&Math.hypot(P.pos.x-T.x,P.pos.z-T.z)<12&&P.pos.y>T.h-2.5)oddAdd('huippu');
    const h=P.pos.y-terrainH(P.pos.x,P.pos.z);if(h>=3&&anyP(p=>Math.abs(p.x-P.pos.x)<4&&Math.abs(p.z-P.pos.z)<4&&Math.abs(p.y-P.pos.y)<4))oddBest('torni',Math.floor(h));}}
const oddProg=q=>{const c=Math.min(q.m,(flags.odq.c[q.id]||0)),f=q.u==='vrk'||q.u==='krs'||q.u==='s'&&q.m<60?c.toFixed(1).replace('.',','):Math.floor(c);
  return q.m===1?(flags.odq.d[q.id]?'tehty':'ei vielä'):`${q.best&&!flags.odq.d[q.id]?'paras ':''}${f} / ${q.m.toLocaleString('fi')}${q.u?' '+q.u:''}`;};
function oddPick(){if(!oddOn())return null;let b=null,bf=-1;for(const q of ODDQ){if(flags.odq.d[q.id])continue;const f=(flags.odq.c[q.id]||0)/q.m;if(f>bf+.001){bf=f;b=q;}}return b;}
function oddRow(q){const ok=!!flags.odq.d[q.id];return `<div class="ach ${ok?'ok':''}"><b>${ok?'✔ ':''}${q.n}</b><span>${q.d} (${oddProg(q)})</span>${ok?'':achBar((flags.odq.c[q.id]||0)/q.m)}<em>+${q.xp.toLocaleString('fi')} XP</em></div>`;}
function oddRows(){if(!oddOn())return '';const D=flags.odq.d,near=ODDQ.filter(q=>!D[q.id]).map(q=>[q,(flags.odq.c[q.id]||0)/q.m]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  return `<h3>Hiiden koetukset ${oddDoneN()}/${ODDQ.length}</h3>`+near.map(oddRow).join('')+hlpFold('odd',ODDQ.map(oddRow).join(''),'Kaikki koetukset');}

/* ---------------- EDISTYMISPANEELI (J) ---------------- */
/* v4.91 (käyttäjä: valikot helpoiksi): näkyvissä vain se, mikä on nyt lähellä – tavoite, seuraavat tasot ja lähimmät saavutukset palkkeina. Täydet listat suljettuina kohtina (hlpFold, panels.js) */
const achBar=f=>`<i class="aBar"><i style="width:${Math.round(clamp(f,0,1)*100)}%"></i></i>`;
function achRow(a){const ok=!!flags.ach[a.id],[c,m]=a.pr();return `<div class="ach ${ok?'ok':''}"><b>${ok?'✔ ':''}${a.n}${ok?'':`<small>${Math.min(c,m)} / ${m}</small>`}</b><span>${a.d}</span>${ok?'':achBar(c/m)}<em>${bonText(a.b)}</em></div>`;}
function goalRow(g,i){const c=flags.goal;return `<div class="ach ${i<c?'ok':i===c?'cur':'fut'}"><b>${i<c?'✔ ':''}${g.t}</b>${i===c?`<span>${g.d}</span>`:''}</div>`;}
function renderProg(){const li=lvlInfo(),el=$('#progP'),c=flags.goal,L=playerLevel();
  const done=ACH.filter(a=>flags.ach[a.id]).length,near=ACH.filter(a=>!flags.ach[a.id]).map(a=>{const [x,m]=a.pr();return [a,m?x/m:0];}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
  el.querySelector('#progBody').innerHTML=`<div class="lv"><b>Taso ${li.L}</b> <i class="lvlT">${lvlTitle(li.L)}</i><div class="track"><i style="width:${li.need?li.xp/li.need*100:100}%"></i></div><span class="num note">${li.need?`${li.xp} / ${li.need} XP`:'huipputaso'}</span></div>
  <div class="cols"><div><h3>Tavoitteet ${Math.min(c,GOALS.length)}/${GOALS.length}</h3>${c<GOALS.length?GOALS.slice(c,c+4).map((g,i)=>goalRow(g,c+i)).join(''):'<div class="ach ok"><b>✔ Kaikki tavoitteet tehty</b></div>'}
  ${hlpFold('goals',GOALS.map(goalRow).join(''),'Kaikki tavoitteet')}
  <h3>Taso avaa</h3>${lvlUnlockList().filter(r=>r.l>L).slice(0,3).map(r=>{const x=r.t.split(' · ');return lvlRow(x.length>5?{l:r.l,t:x.slice(0,4).join(' · ')+` · ja ${x.length-4} muuta`}:r);}).join('')}${hlpFold('lvls',lvlUnlockRows(),'Kaikki tasot ja nimikkeet')}</div>
  <div>${oddRows()}<h3>Saavutukset ${done}/${ACH.length}</h3>${near.map(achRow).join('')}${hlpFold('ach',ACH.map(achRow).join(''),'Kaikki saavutukset')}</div></div>`;if(typeof catHeads==='function')catHeads(el.querySelector('#progBody'));}
// v2.70 tasoittain: palkinto + aukeavat reseptit
const lvlRow=r=>{const ok=playerLevel()>=r.l;return `<div class="ach ${ok?'ok':'fut'}"><b>${ok?'✔ ':''}Taso ${r.l}</b><span>${r.t}</span></div>`;};
function lvlUnlockList(){const L=playerLevel(),o=[];for(let i=2;i<=LVL_REW_MAX;i++){const rs=RECIPES.filter(r=>r.lvl===i).map(r=>ITEMS[r.id].n+(ITEMS[r.id].rare?' ★':'')),rw=bonText(lvlRew(i));
  o.push({l:i,t:[rw,...rs].filter(Boolean).join(' · ')});}
  /* v3.88 tason 30 jälkeen: hieno kaluste 5 tason välein (35…80), sankarin laatta 85, panssarin koristelu 90/100/110 */
  const late=[];for(const d of Object.values(PIECES))if(d.lvl>LVL_REW_MAX)late.push([d.lvl,`Rakennusohje: ${d.n}`]);for(const r of RECIPES)if(r.lvl>LVL_REW_MAX&&!recipeHidden(r))late.push([r.lvl,`Ohje: ${ITEMS[r.id].n}`]);
  late.push([ODD_LVL,L>=ODD_LVL?'Hiiden koetukset (20 outoa tehtävää)':'??? – jotain outoa paljastuu']);CYC_LVL.forEach((l,i)=>late.push([l,`Pahuuden herätys: ${i+2}. kierros (pomot +${cycPct(cycKOf(i+1))} %)`]));for(const o of ARMOR_ORN)late.push([o.lvl,`Panssarin koristelu: ${o.n}`]);
  late.sort((x,y)=>x[0]-y[0]);for(const [l,t] of late)o.push({l,t});return o;}
function lvlUnlockRows(){const L=playerLevel(),all=lvlUnlockList(),o=all.map(lvlRow),late=all.filter(r=>r.l>LVL_REW_MAX);
  const top=late.length?late[late.length-1].l:30;if(top<LVL_MAX)o.push(`<div class="ach ${L>top?'ok':'fut'}"><b>Tasot ${top+1}–${LVL_MAX}</b><span>vain kunnia ja nimikkeet</span></div>`);   // v3.16
  o.push(`<h4 class="lvlTH">Nimikkeet</h4>`+LVL_TITLES.map(([l,n])=>`<div class="ach ${L>=l?'ok':'fut'}"><b>${L>=l?'✔ ':''}${n}</b><span>taso ${l}</span></div>`).join(''));return o.join('');}
