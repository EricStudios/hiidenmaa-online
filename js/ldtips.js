'use strict';
/* Hiidenmaa Online – ldtips.js (v4.79) LATAUSRUUDUN VINKIT (käyttäjä: vähintään 50, asioista joita ei välttämättä tiedä, ei spoilereita).
   Ladataan index.html:ssä ennen latausnäyttöä, joten täällä ei saa viitata pelin muihin tiedostoihin suoraan (typeof-ehto).
   Vinkki = [tunnus, teksti, ehto]. Ei ehtoa = näkyy kaikille: tekstissä ei saa mainita mitään myöhemmin löytyvää (LDT_SPOIL, tarkistusrivi v4.79).
   Ehto = merkki (LDT.has: pelaaja on jo itse kokenut asian) tai numero (saavutettu taso). Merkit kerätään pelin liputuksista tallennettaessa ja
   ladattaessa (ldTipNote) laitteen omaan muistiin hmo_ldt – moninpelin isännän edistyminen ei paljasta vieraalle mitään.
   Ei näppäimiä teksteissä: sama vinkki sopii tietokoneelle ja puhelimelle. Enintään LDT_MAX merkkiä. */
const LDT_MAX=120,LDT_T=7500,LDT_KEEP=45;
const LDT_SPOIL=/kalma|kalmo|ylimys|vartija|jäätär|\baarni|hiiden(?!maa)|hiisi|ulottuvuu|portti|portaal|pomo|\bsinet|avain|kruunu|hautakum|kierro|nummi|nummella|loppu(?:taistelu|teksti)/i;
const LDT_LIST=[
  /* luonto ja eläimet */
  ['hiljaa','Riista ei huomaa sinua, kun olet kyykyssä etkä liiku.'],
  ['ase','Ase kädessä säikyttää eläimet kauempaa. Lähesty tyhjin käsin.'],
  ['selin','Eläintä pääsee lähimmäksi hiipimällä sen selän takaa.'],
  ['janis','Jänis jähmettyy ennen kuin pinkaisee siksakkia. Se hetki on tilaisuutesi.'],
  ['metso','Metso antaa tulla lähelle, mutta lehahtaa sitten kauas.'],
  ['porot','Porolauma pakenee yhdessä: yhden säikäytys vie ne kaikki.'],
  ['karhu','Karhu murisee ennen kuin hyökkää. Peräänny silloin rauhassa.'],
  ['karhu2','Karhua pääsee karkuun juosten, mutta puiden taakse on turha piiloutua.'],
  ['sudet','Sudet ovat päivällä rauhallisia, kunhan et satuta niitä.'],
  ['tuli','Useimmat pedot väistävät tulta. Jo soihtu kädessä pitää ne loitolla.'],
  ['porsas','Emakko puolustaa porsaitaan. Katso ympärillesi, ennen kuin menet lähelle.'],
  /* puut ja sää */
  ['puualla','Kaatuva puu osuu keneen tahansa, eikä haarniska auta. Katso, minne se kallistuu.'],
  ['puupeto','Kaatuva puu osuu myös petoihin.'],
  ['myrsky','Myrsky kaataa puita. Odota se ohi aukealla tai katon alla.'],
  ['isopuu','Iso puu kestää enemmän iskuja, mutta antaa myös enemmän puuta.'],
  ['metsakasvaa','Osa kaadetuista puista kasvaa takaisin, kun nukut yön.'],
  ['kotipiha','Puut eivät kasva takaisin aivan rakennustesi viereen.'],
  ['siemen','Kaatuneesta puusta voi pudota siemen. Istutettu puu kasvaa öiden myötä.'],
  ['kastelu','Kastelu ja kastemato nopeuttavat istutuksen kasvua.'],
  ['mato','Kastematoja löytyy, kun muokkaat maata.'],
  ['tuulinuoli','Tuuli kaartaa nuolta. Minikartan reunassa näet, mistä tuulee.'],
  ['sadetuli','Sade sammuttaa soihdun. Katon alla se palaa sateellakin.'],
  ['marka','Märkänä palelee helposti. Tulen ääressä kuivut viisi kertaa nopeammin.'],
  ['kylma','Kylmässä nälkä kasvaa nopeammin ja voimat palautuvat hitaammin.'],
  ['ylamaki','Jyrkkä ylämäki hidastaa. Loivempi reitti voi olla nopeampi.'],
  /* ruoka ja lepo */
  ['raaka','Raaka liha voi tehdä pahoinvoivaksi. Paista se ensin.'],
  ['palaa','Liian pitkään tulella ollut ruoka palaa hiileksi.'],
  ['ahky','Täydellä vatsalla syöminen tuo vatsakivun. Säästä ruoka myöhemmäksi.'],
  ['kyllainen','Kun syöt itsesi täyteen, nälkä alkaa kasvaa vasta minuutin päästä.'],
  ['lepo','Lepää hetki katon alla tulen ääressä, niin jaksat pitkään tavallista paremmin.'],
  ['sanky','Sänky on myös herätyspaikka: kaaduttuasi heräät sen vierestä.'],
  ['valvo','Kolme valvottua yötä peräkkäin kostautuu. Nuku välillä.'],
  ['ekatyot','Kolme ensimmäistä yötä ovat helpompia. Käytä ne kodin rakentamiseen.'],
  /* koti ja rakentaminen */
  ['koti','Umpinainen talo ja palava tuli tekevät kodista lämpimän: nälkä hidastuu ja haavat paranevat.'],
  ['ovi','Auki unohtunut ovi viilentää kodin alle puolessa minuutissa.'],
  ['ikkuna','Aukkoikkuna päästää lämmön ulos. Lasi pitää sen sisällä.'],
  ['oviheikko','Takaa-ajaja murtautuu heikoimmasta kohdasta. Usein se on ovi.'],
  ['purku','Purkaminen palauttaa rakennusosan kaikki aineet. Kokeile rohkeasti.'],
  ['korjaus','Vaurioitunutta rakennusta ei tarvitse purkaa: vasara korjaa sen.'],
  ['jatko','Portaat, tikkaat ja katot jatkuvat siististi, kun tähtäät edellisen osan päähän.'],
  ['kaluste','Kaluste asettuu tasan seinää vasten, kun tähtäät ruudun reunaan.'],
  ['seiso','Arkun tai tynnyrin päällä voi seistä.'],
  ['kuokka','Kuokka palauttaa kaivetun maan nurmelle.'],
  ['hiili','Hiili palaa kymmenen kertaa puuta pidempään.'],
  ['pihka','Osa männyistä ja kuusista kellertää rungosta. Niistä saa pihkaa.'],
  /* varusteet ja taistelu */
  ['veto','Jousi osuu tarkimmin, kun vedät täyteen ja seisot paikallasi.'],
  ['kaari','Kyykyssä täyteen vedetty jousi näyttää nuolen lentoradan.'],
  ['paaosuma','Nuoli päähän satuttaa enemmän kuin vartaloon.'],
  ['sulka','Sulitettu nuoli lentää suoremmin ja välittää tuulesta vähemmän.'],
  ['markatuli','Märkä ei syty: sateella tulesta ei ole aseeksi.'],
  ['kilpi','Torjuminen kuluttaa kestävyyttä. Väsyneenä torjunta murtuu.'],
  ['nuija','Nuija tönäisee vihollista kauemmas kuin mikään terä.'],
  ['paino','Liian raskas reppu vie juoksun ja hypyn. Osta askeleita jättämällä tavaraa arkkuun.'],
  ['maassa','Maahan jätetyt tavarat katoavat viidessä minuutissa. Arkussa ne säilyvät.'],
  ['kasa','Kaatuessa tavarasi jäävät odottamaan. Paikka näkyy kartalla.'],
  ['tarkastele','Kädessä olevaa esinettä voi pysähtyä tarkastelemaan läheltä.'],
  /* kalastus ja kartta */
  ['vesinimi','Veden nimi kertoo, mitä siellä ui.'],
  ['kalasaa','Kalat syövät eri aikoihin. Kokeile samaa vettä aamulla, illalla ja sateella.'],
  ['kalaonki','Iso kala tulee perässä, kun kävelet taaksepäin. Pysähdy, kun se syöksyy.'],
  ['kartta','Kartta aukeaa sieltä, missä kuljet. Kierrä välillä eri reittiä kotiin.'],
  ['riimu','Vanhat riimukivet kertovat suunnista. Pysähdy lukemaan.'],
  ['tallennus','Peli tallentuu itsestään kahden minuutin välein.'],
  ['kuuntele','Kuulet pedon usein ennen kuin näet sen. Pysähdy ja kuuntele.'],
  /* moninpeli */
  ['mpuni','Moninpelissä yö kuluu, kun kaikki ulkona olevat ovat sängyssä.','mp'],
  ['mpmerkki','Voit jättää karttaan merkin, jonka kaverisi näkevät.','mp'],
  ['mpvari','Jokaisella pelaajalla on oma väri kartalla, nimikyltissä ja chatissa.','mp'],
  ['mppaluu','Jos yhteys katkeaa, hahmosi odottaa. Yhdistä uudelleen ja jatka siitä, mihin jäit.','mp'],
  ['mptauko','Vain isäntä voi pysäyttää pelin, mutta kuka tahansa voi pyytää taukoa.','mp'],
  ['mparvo','Yhdessä pärjää paremmin, mutta jokainen lisäpelaaja tuo saarelle myös lisää olentoja.','mp'],
  /* aukeavat pelaajan edetessä */
  ['kirja','Kalakirja muistaa jokaisen lajin ennätyksesi.','kala'],
  ['kela','Kelalla kalaa ei tarvitse vetää kävellen: kela tuo sen rantaan.','kela'],
  ['jarru','Kun kala syöksyy ja jarru luistaa, älä kävele taaksepäin. Siima voi katketa.','kela'],
  ['kohopenkki','Kohopenkki kasvattaa neljä kylvöä kerralla ja nopeammin kuin maa.',6],
  ['vesisailio','Veden kerääjä täyttyy sateella vain taivasalla.',6],
  ['pata','Padan kansi nopeuttaa kypsymistä, eikä ruoka pilaannu sen alla.','pata'],
  ['sienipata','Sienet kypsyvät vain keittopadassa.',10],
  ['roska','Roskakorin tyhjennyksen ehtii perua minuutin ajan.',15],
  ['jaa','Routaluolan jää liukastaa myös vihollisia.','routa'],
  ['pesa','Kalmanpesä murskautuu hakulla kaksi kertaa nopeammin kuin muilla aseilla.','routa'],
  ['pomotalo','Pomo murskaa tieltään seinät ja puut. Arkut ja tynnyrit säilyvät.','pomo'],
  ['maahanisku','Hyppää, kun pomo iskee maahan: ilmassa isku satuttaa vain puolet.','pomo'],
  ['kansi','Kerran avattu arkku jää raolleen, jos sinne jäi vielä jotain.','routa'],
  ['voitto','Kalmanvartijan kaatumisen jälkeen Kalmanummi alkaa hiljalleen vihertää.','voitto'],
  ['kierros','Joka kierroksella viholliset ovat vahvempia, mutta myös kokemusta saa enemmän.','kierros'],
];
const LDT={d:null,cur:'',tm:0};
function ldTipMem(){if(LDT.d)return LDT.d;let o=null;try{o=JSON.parse(localStorage.getItem('hmo_ldt')||'null');}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.r))o.r=[];if(!o.m||typeof o.m!=='object')o.m={};o.lv=o.lv|0;return LDT.d=o;}
function ldTipSave(){try{localStorage.setItem('hmo_ldt',JSON.stringify(LDT.d));}catch(e){}}
/* pelaajan kokemus pelin liputuksista: F = flags (tai tallennuksen flags), lv = taso, mp = moninpelissä. guest = isännän maailman pomot ja ulottuvuudet eivät merkitse */
function ldTipNote(F,lv,mp,guest){const o=ldTipMem(),m=o.m,had=JSON.stringify([m,o.lv]),c=(F&&F.cnt)||{},s=(F&&F.seen)||{};if(!F)return;o.lv=Math.max(o.lv,lv|0);const on=(k,v)=>{if(v)m[k]=1;};
  on('kala',c.fish>0);on('kela',s.kuparikela||s.hiisikela);on('pata',F.potN>0||c.potDish>0);on('mp',mp);
  if(!guest){const rb=F.rb||{};on('routa',(F.rs||{}).portal1!==undefined);on('pomo',rb.portal1||F.boss);on('voitto',F.won||F.boss);on('kierros',(F.cyc|0)>0);}
  if(JSON.stringify([m,o.lv])!==had)ldTipSave();}
function ldTipOk(t){const g=t[2],o=ldTipMem();return g===undefined||(typeof g==='number'?o.lv>=g:!!o.m[g]);}
/* arvonta: ei samaa uudelleen, ennen kuin LDT_KEEP viimeisintä on vaihtunut; juuri auenneet vinkit hieman todennäköisempiä */
function ldTipPick(){const o=ldTipMem(),ok=LDT_LIST.filter(ldTipOk),keep=Math.min(LDT_KEEP,ok.length-1);let L=ok.filter(t=>!o.r.slice(-keep).includes(t[0]));if(!L.length)L=ok;const N=L.filter(t=>t[2]!==undefined);if(N.length&&Math.random()<.4)L=N;
  const t=L[Math.random()*L.length|0];o.r=o.r.filter(k=>k!==t[0]);o.r.push(t[0]);if(o.r.length>LDT_KEEP)o.r.splice(0,o.r.length-LDT_KEEP);ldTipSave();LDT.cur=t[0];return t[1];}
/* näyttö: vinkki riimukiven alle; pitkässä latauksessa vaihtuu LDT_T välein, teksti häivyttyy, paikka ei liiku (css .lsTip min-height) */
function ldTipShow(){const el=document.getElementById('lsTip');clearInterval(LDT.tm);if(!el)return;const b=el.querySelector('span');b.textContent=ldTipPick();
  LDT.tm=setInterval(()=>{if(!el.isConnected||el.parentNode.classList.contains('done')){clearInterval(LDT.tm);return;}b.classList.add('vaihto');setTimeout(()=>{b.textContent=ldTipPick();b.classList.remove('vaihto');},350);},LDT_T);}
