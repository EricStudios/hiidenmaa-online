'use strict';
/* v3.02 käyttäjä: RAKENNUSVALIKON TIETOIKKUNA. Kun hiiri (myös virtuaalinen osoitin VC) on saman kortin päällä BINFO_DELAY (2 s), rakennusvalikon
   vasemmalle puolelle aukeaa kapea, valikon korkuinen ja hieman tummempi ikkuna (#binfo): pyörivä 3D-kuva osasta pienin animaatioin (kääntyy,
   keinuu, liekit lepattavat, hiilos hehkuu), nimi, hinta ja ominaisuudet lyhyesti. Toiminnan selostus on piilossa avattavassa kohdassa
   (Miten toimii? ▸), jotta se ei vie tilaa. Ikkuna pysyy auki, kun hiiri siirtyy siihen; sulkeutuu BINFO_HIDE s poistumisen jälkeen.
   3D-kuva: oma pieni WebGLRenderer (luodaan ensimmäisellä avauksella), piirretään vain ikkunan ollessa auki. */
/* v3.06 käyttäjä: aukeaa 1 s:ssa (BINFO_DELAY), luotettavasti: korttien hover delegoidaan #buildCards-säiliölle (mouseover kuplii, myös VC) → ajastin
   käynnistyy, vaikka kortit piirrettäisiin uudelleen hiiren alla. "Paina I" lukitsee ikkunan auki (BI.pin; I = repun varanäppäin vain muualla). */
/* v3.22 käyttäjä: aukeaa 40 % nopeammin (0,6 s); kun hiiri ei ole minkään kortin eikä ikkunan päällä, ikkuna pysyy BINFO_HIDE 10 s ja häipyy pehmeästi (BINFO_FADE). */
const BINFO_DELAY=.6,BINFO_HIDE=10,BINFO_FADE=.6,BI={pin:false,hovT:null,cur:null,show:0,hide:0,r:null,sc:null,cam:null,obj:null,raf:0,t0:0,last:0};
const fireRows=t=>[['Ruokapaikat',t==='grilli'?`${FIRE_SLOTS.grilli} (2 tankoa)`:`${FIRE_SLOTS.nuotio} (kivien päällä)`],['Kypsyminen',t==='grilli'?'30 % nopeampi':'normaali'],['Palaa hiileksi',`${FIRE_BURN_K[t]}× kypsymisaika`],['Hiillos',`${EMBER_T/60} min, paistaa −20 %`]];
const pInfoKey=t=>{const b=bt(t);return /^kattosisakulma/.test(b)?'kattosisakulma':/^kattokulma/.test(b)?'kattokulma':'';};   // v3.85 kulmakattojen muunnelmat jakavat tiedot
const PIECE_INFO={
  kattokulma:{p:()=>[['Käyttö','katon ulkokulma']],d:'Aumakaton kulma: räystäät kahdella sivulla. Käännä R:llä niin, että lappeet laskevat ulospäin. Tähtää viereiseen kattoon – kulma liittyy sen reunaan.'},   // v3.85
  kattosisakulma:{p:()=>[['Käyttö','katon sisäkulma']],d:'L-talon katon taitekohta: kaksi lapetta kohtaavat jiirillä. Tähtää viereiseen kattoon – kulma liittyy sen reunaan.'},
  nuotio:{p:()=>[...fireRows('nuotio'),['Reseptit','lihakeitto, puuhiili']],d:'Lisää puuta, pihkaa tai hiiltä (E). Raaka liha paistuu kivien päällä – ota se ajoissa, muuten se palaa hiileksi. Kun polttoaine loppuu, tuli hiipuu 10 minuutiksi hiillokseksi: sillä voi vielä paistaa (−20 %), mutta reseptit eivät aukea. Sade sammuttaa katottoman tulen ja hiilloksen kolme kertaa nopeammin. Lähellä on lämmin ja olennot pelkäävät tulta.'},
  grilli:{p:()=>[...fireRows('grilli'),['Vain grillillä','metsästäjän varras, juhla-ateria']],d:'Kuin nuotio, mutta kuusi paikkaa kahdessa tangossa: ruoka kypsyy noin 30 % nopeammin ja palaa hiileksi vasta kolminkertaisessa ajassa. Grillin lähellä aukeavat metsästäjän varras ja juhla-ateria.'},
  patanuotio:{p:()=>[['Pata','asennetaan erikseen (keittopata, ahjo)'],['Sienet',`enintään ${POT_MAX} kerralla`],['Kansi pois',`${POT_K_OPEN}× grilliaika`],['Kansi päällä',`${POT_K_LID}× grilliaika, jatkuu ilman tulta −30 %`],['Pataruoat',RECIPES.filter(r=>r.st==='pata').length+' reseptiä']],d:'E avaa padan ikkunan: tila ja arvioitu aika, kansi, sienet, polttoaine ja reseptit. Padan lähellä valmistetut pataruoat menevät pataan kypsymään. Valmis ruoka ei pala koskaan, mutta ilman kantta se pilaantuu vuorokaudessa: ruoka hiiltyy ja pata on irrotettava ja sulatettava sulatusuunissa. Kun ruoka on valmis, padasta nousee höyryä. Pataruoat täyttävät eniten ja antavat Kylläinen-tilan.'},
  sulatin:{p:()=>[['Jono','5 paikkaa, sulatetaan järjestyksessä'],['Sulattaa','kupari 7 s, rauta 10 s, 2 hiekkaa → lasi 15 s, pilaantunut pata → 2 rautaa + 1 kupari'],['Polttoaine',`puu ${SM_PUU_S} s, hiili ${SM_HIILI_S} s (enintään ${SM_FUEL_MAX/60} min)`],['Lämpö',`kuuma ${SM_HEAT_T} s, jäähtyy ${SM_COOL_T/60} min`]],d:'E avaa uunin valikon: lisää polttoainetta, odota sulatuslämpöä ja laita malmit jonoon. Mittarit näyttävät lämpötilan, polttoaineen, edistymisen ja arvion. Aineita voi lisätä vasta kuumaan uuniin.'},
  ahjo:{p:()=>[['Valmistaa','aseet, haarniskat, kilvet, keittopata']],d:'Ahjon lähellä repun valmistusvalikkoon aukeavat kupari- ja rautavarusteet.'},
  kalanaulakko:{p:()=>[['Paikkoja','1 kala'],['Ripustus','E kala kädessä (vaihto palauttaa vanhan reppuun)'],['Laatta','katso lähellä: kalastaja, päivä, laji, paino, pituus, arvoluokka']],d:'Seinälle ripustettava naulakko ennätyskalalle kultaisella laatalla.'},   // v3.27
  palkintotaulu:{p:()=>[['Paikkoja','3 kalaa'],['Ripustus','E kala kädessä – tähtää paikkaan'],['Laatat','kultainen laatta jokaisen kalan alla']],d:'Iso palkintotaulu kolmelle kalalle. Purku tai rikkoutuminen pudottaa kalat maahan.'},
  kalapoyta:{p:()=>[['Vavan osat','siima, koukku, kela, koho ja viehe (heti)'],['Perkaus','raa\'at kalat → fileet + perkeet'],['Pakkipaikka','pakin päivitys 12 → 24 paikkaa'],['Valmistaa','siimat, koukut, kelat, kohot, vieheet, pakin']],d:'Kalastajan oma työpiste: kokoa onki tai virveli osista, perkaa saalis ja päivitä kalastuspakki. Lähellä aukeavat kalastusvarusteiden reseptit.'},   // v3.14
  roskakori:{p:()=>[['Paikkoja','8'],['Tyhjennys','1 min napista']],d:'Laita turhat tavarat koriin ja paina Tyhjennä: minuutin kuluttua ne häviävät. Avaimet ja muut arvoesineet eivät tuhoudu – ne katoavat ja löytyvät myöhemmin saaren arkuista.'},   // v4.59
  tyopenkki:{p:()=>[['Rakennusalue','20 m säde'],['Valmistaa','työkalut, jousi, nuolet, kulho']],d:'Työpenkin 20 metrin säteellä voi rakentaa. Lähellä aukeavat työpenkin reseptit.'},
  vedenkeraaja:{p:()=>[['Täyttyy','sateella 10 %/min (taivasalla)'],['Täynnä','20 vesikulhollista']],d:'Iso kuparisaavi ulos taivasalle. Sateella se täyttyy hiljalleen; tyhjä kulho kädessä E täyttää kulhon. Purettaessa vesi menetetään.'},
  sanky:{p:()=>[['Toiminto','nukkuminen, herätyspaikka']],d:'Yöllä E nukkuu aamuun (katon alla). Sänky asettaa herätyspaikan.'},
  ruokapoyta:{p:()=>[['Käyttö','koriste']],d:'Pitkä ruokapöytä liinoineen ja puolukkakulhoineen. Asettuu ruudukkoon ja seinää vasten.'},
  puupenkki:{p:()=>[['Käyttö','istuin (E), kaksi paikkaa']],d:'Naruin sidottu puupenkki pöydän viereen tai seinän vierustalle.'},
  tuoli:{p:()=>[['Käyttö','istuin (E)']],d:'Selkänojallinen puutuoli. E istuu, E tai liike nostaa.'},
  varpuruukku:{p:()=>[['Käyttö','koriste']],d:'Kiviruukussa kasvaa puolukanvarpu marjoineen – vihreää tupaan.'},
  juhlapoyta:{p:()=>[['Käyttö','koriste'],['Avautuu','taso 35']],d:'Ruokapöydän juhlaversio: pellavaliina, kynttilät ja juomasarvi.'},
  selkapenkki:{p:()=>[['Käyttö','istuin (E), kaksi paikkaa'],['Avautuu','taso 40']],d:'Penkki veistetyllä selkänojalla ja taljalla.'},
  kanervaruukku:{p:()=>[['Käyttö','koriste'],['Avautuu','taso 45']],d:'Maalattu saviruukku täynnä kukkivaa kanervaa.'},
  juhlakilpi:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen'],['Avautuu','taso 50']],d:'Kullattu kilpi ja sotakirves seinälle.'},
  juhlaryijy:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen'],['Avautuu','taso 55']],d:'Suuri ruutukuvioinen ryijy kahdessa tangossa.'},
  astiakaappi:{p:()=>[['Käyttö','koriste'],['Avautuu','taso 60']],d:'Kaksiovinen kaappi, päällä astiahylly.'},
  kanteleteline:{p:()=>[['Käyttö','koriste'],['Avautuu','taso 65']],d:'Kantele jalallisella telineellä soittovalmiina.'},
  hiidensarvet:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen'],['Avautuu','taso 70']],d:'Hiidenhirven sarvet hehkuvat kylmää valoa.'},
  ukonveistos:{p:()=>[['Käyttö','koriste'],['Avautuu','taso 75']],d:'Ukon kivipatsas kirves kädessä. Kestää lähes kaiken.'},
  hiidentalja:{p:()=>[['Käyttö','koriste'],['Avautuu','taso 80']],d:'Hiidenkarhun talja hehkuvin silmin ja kynsin.'},
  sankarinlaatta:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen'],['Avautuu','taso 85']],d:'Laatta kertoo nimesi, tasosi ja nimikkeesi. Päivittyy itse.'},
  astiahylly:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen']],d:'Kaksi hyllylautaa kulhoineen ja savikannuineen. Kodin tunnelmaa.'},
  kangaspuut:{p:()=>[['Käyttö','koriste'],['Koko','1,6 × 1,7 m']],d:'Kivipainoin kiristetyt pystykangaspuut, kangas puolivalmiina.'},
  kantele:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen']],d:'Viisikielinen kantele narussa seinällä. Kupariset kielet.'},
  hirvensarvet:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen']],d:'Hirven lapiosarvet kilpilaudalla – metsästäjän ylpeys.'},
  tapionveistos:{p:()=>[['Käyttö','koriste'],['Korkeus','2,2 m']],d:'Metsän valtiaan Tapion puuveistos sammalviittoineen. Pihan vartija.'},
  seinakilpi:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen']],d:'Maalattu kilpi ja ristikkäiset keihäät seinälle. Ei käy taisteluun.'},
  seinaryijy:{p:()=>[['Käyttö','koriste'],['Ripustus','seinään tai pylvääseen']],d:'Kuvioitu nahkaryijy tangossa, hapsut ja metson sulat reunoilla.'},
};
const CAT_DESC={seinat:'Seinät ja lattiat kohdistuvat ruudukkoon (G vaihtaa kohdistusta, R kääntää). Olentojen iskut kuluttavat kestävyyttä – korjaa vasaralla.',katot:'Katto pitää sateen ja lumen pois: katon alla voi levätä ja tuli palaa sateessakin. Kattoon tähdätessä uusi katto jatkuu sen reunasta (ylös, harjaksi, alas tai sivulle).',palkit:'Palkit ja pylväät kantavat ja yhdistävät rakenteita.',portaat:'Portaat ja tikkaat nostavat ylempiin kerroksiin. Tikkaat: pidä W.',kalusto:'Kalusteet tekevät kodista kodin.',tyopisteet:'Työpiste avaa uusia reseptejä lähellään.',sailytys:'Säilytysastioihin mahtuu tavaraa – E avaa.',ruoka:'Ruoanlaittopaikoilla paistetaan, keitetään ja savustetaan – kypsä ruoka ravitsee paremmin.',viljely:'Viljely ja kalastus: kylvä, kastele ja korjaa satoa, kerää vettä ja pyydä kaloja.',valo:'Valot palavat polttoaineella (E lisää) ja valaisevat ympäristön.',puolustus:'Puolustusrakenteet pitävät olennot loitolla.',kivi:'Kivirakenteet kestävät paljon enemmän kuin puiset.',kivikatot:'Kivikatot kestävät tulta ja iskuja.'};
function binfoRows(t){const d=PIECES[t],X=PIECE_INFO[t]||PIECE_INFO[pInfoKey(t)],o=[['Kestävyys',`${d.hp} HP`]];if(d.lvl)o.push(['Taso',String(d.lvl)]);
  o.push(['Työpenkki',d.noBench?'ei tarvita':'20 m säteellä']);if(X)o.push(...X.p());
  if(d.store&&!d.trash)o.push(['Paikkoja',`${d.store} (+8 / laajennus)`]);if(d.roof)o.push(['Suoja','sade ja lumi']);if(d.mobProof)o.push(['Olennot','eivät pääse läpi']);
  if(bt(t)==='ovi')o.push(['Ovi','E avaa ja sulkee']);if(d.glass)o.push(['Lasi','rikkoutuu iskusta']);if(isTorch(t))o.push(['Valo','palaa polttoaineella (E)']);if(d.poses)o.push(['Asennot',`${d.poses} (Shift+R)`]);return o;}
function binfoEl(){let el=document.getElementById('binfo');if(el)return el;el=document.createElement('div');el.id='binfo';el.hidden=true;
  el.innerHTML='<div class="biPic"><canvas id="biCan" width="220" height="150"></canvas></div><h3 id="biName"></h3><div id="biCost" class="rq"></div><table class="props" id="biRows"></table><details id="biMore"><summary>Miten toimii?</summary><p id="biDesc"></p></details><div id="biPin" class="biPin">Paina I – pidä auki ja lue</div>';
  el.addEventListener('mouseenter',()=>{clearTimeout(BI.hide);binfoUnfade();});el.addEventListener('mouseleave',()=>binfoHideSoon());document.body.appendChild(el);return el;}
function binfoBind(card,t){}   // v3.06 delegoitu (binfoHover)
function binfoUnfade(){const el=document.getElementById('binfo');if(el)el.classList.remove('biFade');}
function binfoHover(t){if(t){clearTimeout(BI.hide);binfoUnfade();}   /* v3.22: hiiren liike korttien välissä ei nollaa häivytysajastinta */if(t===BI.hovT)return;BI.hovT=t;clearTimeout(BI.show);if(!t){if(!BI.pin)binfoHideSoon();return;}
  if(BI.cur===t&&!binfoEl().hidden)return;if(BI.pin&&BI.cur)return;if(BI.cur&&!binfoEl().hidden){binfoShow(t);return;}   /* v3.07 käyttäjä: ikkuna jo auki → vaihtuu heti toiseen korttiin */BI.show=setTimeout(()=>{if(openPanel==='build'&&BI.hovT===t)binfoShow(t);},BINFO_DELAY*1000);}
{const bc=document.getElementById('buildCards');if(bc){const cardOf=e=>{const c=e.target&&e.target.closest&&e.target.closest('.card[data-piece]');return c?c.dataset.piece:null;};
  bc.addEventListener('mouseover',e=>binfoHover(cardOf(e)));bc.addEventListener('mousemove',e=>binfoHover(cardOf(e)));bc.addEventListener('mouseleave',()=>binfoHover(null));}}
/* v4.22 mobiili: kortin painallus pohjassa BI_TOUCH_T s → tietoikkuna (esikatselu); irrotus ei valitse osaa (click syödään), ikkuna häipyy
   tavalliseen tapaan. Lyhyt napautus valitsee kuten ennen. Sormen liike yli 10 px (vieritys) peruu. */
const BI_TOUCH_T=.35,BI_TOUCH_KEEP=3;   // painallus s, ikkuna näkyy irrotuksen jälkeen s (sitten häipyy); uusi kosketus sulkee heti
{const bc=document.getElementById('buildCards');if(bc){let T=null;
  bc.addEventListener('touchstart',e=>{if(typeof MOB==='undefined'||!MOB.on||e.touches.length>1)return;const c=e.target.closest&&e.target.closest('.card[data-piece]');if(!c)return;const p=e.touches[0];
    if(T)clearTimeout(T.tm);T={t:c.dataset.piece,c,x:p.clientX,y:p.clientY,h:0};T.tm=setTimeout(()=>{if(!T||openPanel!=='build')return;T.h=1;BI.hovT=T.t;BI.pin=false;binfoShow(T.t);binfoMobPlace(T.c);T.c.classList.add('biHold');},BI_TOUCH_T*1000);},{passive:true});
  bc.addEventListener('touchmove',e=>{if(!T||T.h||!e.touches.length)return;const p=e.touches[0];if(Math.hypot(p.clientX-T.x,p.clientY-T.y)>10){clearTimeout(T.tm);T=null;}},{passive:true});
  const end=e=>{if(!T)return;clearTimeout(T.tm);if(T.h){BI.eatClick=performance.now();T.c.classList.remove('biHold');if(e.cancelable)e.preventDefault();BI.hovT=null;clearTimeout(BI.hide);
    BI.hide=setTimeout(()=>{const el=document.getElementById('binfo');if(!el||el.hidden)return;el.classList.add('biFade');BI.hide=setTimeout(()=>binfoHide(),BINFO_FADE*1000);},BI_TOUCH_KEEP*1000);}T=null;};
  bc.addEventListener('touchend',end,{passive:false});bc.addEventListener('touchcancel',end,{passive:false});}}
/* puhelimella ikkuna painetun kortin vastakkaiselle puolelle paneelin sisään (ei peitä korttia); mikä tahansa uusi kosketus sulkee sen */
/* v4.41 käyttäjä: puhelimella aluksi VAIN pyörivä 3D-kuva (biCompact, korkeus = kuva, kortin kohdalla). Ikkunan vieritys sormella ei sulje sitä:
   ensimmäinen vieritys avaa ikkunan paneelin korkuiseksi (biOpen) ja alempana näkyvät tiedot sekä "Lukitse auki" -nappi (BI.pin, ei häivy).
   Kosketus ikkunan ulkopuolelle sulkee kuten ennen (lukittuna ei; lukittu suljetaan napista). */
function binfoMobPlace(card){const el=document.getElementById('binfo'),b=$('#build');if(!el||!b)return;const r=b.getBoundingClientRect(),c=card.getBoundingClientRect(),w=el.offsetWidth||236;
  el.classList.add('over');el.style.left=((c.left+c.width/2<r.left+r.width/2)?Math.max(6,r.right-w-8):r.left+8)+'px';
  const pic=el.querySelector('.biPic'),cs=getComputedStyle(el),h=Math.min(r.height,Math.ceil((pic?pic.offsetHeight:150)+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth)));
  el.classList.add('biCompact');el.classList.remove('biOpen');el.scrollTop=0;el.style.height=h+'px';el.style.top=clamp(c.top+c.height/2-h/2,r.top,r.top+r.height-h)+'px';BI.mobR={top:r.top,h:r.height};}
function binfoMobOpen(){const el=document.getElementById('binfo');if(!el||el.hidden||!el.classList.contains('biCompact')||el.classList.contains('biOpen')||!BI.mobR)return;
  el.classList.add('biOpen');el.style.top=BI.mobR.top+'px';el.style.height=BI.mobR.h+'px';}
function binfoMobIn(e){const el=document.getElementById('binfo');return !!(el&&e.target&&el.contains(e.target));}
addEventListener('touchstart',e=>{if(typeof MOB==='undefined'||!MOB.on)return;const el=document.getElementById('binfo');if(!el||el.hidden)return;
  if(binfoMobIn(e)){clearTimeout(BI.hide);binfoUnfade();return;}if(!BI.pin)binfoHide();},{capture:true,passive:true});
addEventListener('touchend',e=>{if(typeof MOB==='undefined'||!MOB.on||!binfoMobIn(e)||BI.pin)return;binfoHideSoon();},{capture:true,passive:true});
{const el=binfoEl();el.addEventListener('scroll',()=>{if(typeof MOB!=='undefined'&&MOB.on&&el.scrollTop>2)binfoMobOpen();},{passive:true});
  el.querySelector('#biPin').addEventListener('click',()=>{if(typeof MOB==='undefined'||!MOB.on)return;if(BI.pin){binfoHide();return;}BI.pin=true;clearTimeout(BI.hide);binfoUnfade();binfoPinUi();});}
function binfoEatClick(){return performance.now()-(BI.eatClick||-1e9)<700;}
/* v3.75 käyttäjä: I lukitsee vain, kun hakukenttä on tyhjä eikä aktiivinen ja lukittavaa on – muuten I kirjoittaa hakuun */
function binfoPinOk(){if(openPanel!=='build'||!(BI.cur||BI.hovT))return false;const bs=document.getElementById('buildSearch');return !(bs&&(bs.value||document.activeElement===bs));}
addEventListener('keydown',e=>{if(e.code!=='KeyI'||openPanel!=='build'||e.repeat||!binfoPinOk())return;const t=BI.cur||BI.hovT;e.preventDefault();e.stopImmediatePropagation();
  if(BI.pin&&BI.cur===t){BI.pin=false;binfoPinUi();if(BI.hovT!==t)binfoHideSoon();return;}if(BI.cur!==t||binfoEl().hidden)binfoShow(t);BI.pin=true;binfoPinUi();$('#biMore').open=true;},true);
function binfoPinUi(){const h=$('#biPin');if(h){h.textContent=typeof MOB!=='undefined'&&MOB.on?(BI.pin?'Lukittu – napauta: sulje':'Lukitse auki'):BI.pin?'Lukittu – I vapauttaa':'Paina I – pidä auki ja lue';h.classList.toggle('on',BI.pin);}}
function binfoHideSoon(){if(BI.pin)return;clearTimeout(BI.hide);BI.hide=setTimeout(()=>{const el=document.getElementById('binfo');if(!el||el.hidden)return;el.classList.add('biFade');BI.hide=setTimeout(()=>binfoHide(),BINFO_FADE*1000);},BINFO_HIDE*1000);}
function binfoHide(){clearTimeout(BI.show);clearTimeout(BI.hide);const el=document.getElementById('binfo');if(el){el.hidden=true;el.classList.remove('biFade');}BI.cur=null;BI.hovT=null;BI.pin=false;cancelAnimationFrame(BI.raf);BI.raf=0;}
function binfoPlace(el){const b=$('#build');if(!b||b.hidden)return;const r=b.getBoundingClientRect(),w=236,left=r.left-w-10;
  el.classList.remove('biCompact','biOpen');el.style.top=r.top+'px';el.style.height=r.height+'px';el.style.width=w+'px';el.style.left=(left>=6?left:Math.max(6,r.left+8))+'px';el.classList.toggle('over',left<6);}
function binfoShow(t){const el=binfoEl(),d=PIECES[t];BI.cur=t;binfoPlace(el);el.hidden=false;el.classList.remove('biFade');clearTimeout(BI.hide);
  $('#biName').textContent=d.n;$('#biCost').innerHTML=costChips(d.req);$('#biRows').innerHTML=binfoRows(t).map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  const X=PIECE_INFO[t]||PIECE_INFO[pInfoKey(t)];$('#biDesc').textContent=X?X.d:CAT_DESC[d.cat]||'';$('#biMore').hidden=!$('#biDesc').textContent;$('#biMore').open=false;
  binfoPinUi();try{binfo3D(t);}catch(e){console.warn('binfo 3D',e);}}
function biRenderer(){const cv=(typeof binfoEl==='function'&&binfoEl(),$('#biCan'));if(!cv)return null;if(!BI.r){BI.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});BI.r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));BI.r.setSize(220,150,false);
    BI.sc=new THREE.Scene();BI.sc.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1a,.95));const dl=new THREE.DirectionalLight(0xffe0b0,.9);dl.position.set(3,5,4);BI.sc.add(dl);BI.cam=new THREE.PerspectiveCamera(32,220/150,.05,200);}return BI.r;}
function binfo3D(t){biRenderer();
  if(BI.obj){BI.sc.remove(BI.obj);BI.obj.traverse(m=>{if(m.isMesh&&m.geometry)m.geometry.dispose();});}
  const o=buildPieceMesh(t,0);o.traverse(m=>{if(m.isMesh)m.castShadow=false;});if(o.userData.coal)o.userData.coal.visible=isFirePiece(t);const fl=o.userData.flame;if(fl)for(const f of fl)f.visible=true;
  const pv=new THREE.Group();pv.add(o);const bb=new THREE.Box3().setFromObject(o),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());o.position.sub(c);BI.sc.add(pv);BI.obj=pv;
  const R=Math.max(sz.x,sz.y,sz.z,.4);BI.dist=R*2.3;BI.t0=performance.now();BI.last=BI.t0;cancelAnimationFrame(BI.raf);BI.raf=requestAnimationFrame(binfoAnim);}
function binfoAnim(now){if(!BI.cur||!BI.obj){BI.raf=0;return;}const dt=Math.min(.05,(now-BI.last)/1000),t=(now-BI.t0)/1000;BI.last=now;
  const o=BI.obj;o.rotation.y=.6+t*.55;o.position.y=Math.sin(t*1.3)*.012*BI.dist;   // hidas kääntö ja keinunta
  const g=o.children[0],fl=g&&g.userData.flame;if(fl){const s=.85+.2*Math.sin(t*13)+.1*Math.sin(t*23.7);fl[0].scale.set(1,s,1);if(fl[1])fl[1].scale.set(1,1.1-(s-.85),1);}
  const cb=g&&g.userData.coal;if(cb&&cb.visible)cb.material.emissiveIntensity=.7+.3*Math.sin(t*2.2);
  const a=.35;BI.cam.position.set(Math.sin(a)*BI.dist,BI.dist*.42,Math.cos(a)*BI.dist);BI.cam.lookAt(0,0,0);mgOther(()=>BI.r.render(BI.sc,BI.cam));BI.raf=requestAnimationFrame(binfoAnim);}
window.addEventListener('resize',()=>{const el=document.getElementById('binfo');if(el&&!el.hidden)binfoPlace(el);});
