/* Hiidenmaa – input.js
   Näppäimistö, hiiri ja hiiren lukitus */
'use strict';

/* ---------------- INPUT ---------------- */
const keys={};let mouseL=false,mouseR=false,locked=false,lockFailed=false,invertY=false;
const canvas=renderer.domElement;
/* v3.29 käyttäjä: selaimen zoom pois pelistä – Ctrl/Cmd + rulla (myös kosketuslevyn nipistys) ja Ctrl + / − / 0 estetään; jäljelle jäävä zoom kompensoidaan (settings.js browserZoom) */
addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)e.preventDefault();},{passive:false,capture:true});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&/^(Equal|Minus|NumpadAdd|NumpadSubtract|Digit0|Numpad0|BracketRight|Slash)$/.test(e.code))e.preventDefault();},true);
/* v3.20 käyttäjä: latausruudun aikana (riimukivi näkyvissä) näppäimet ja napsautukset eivät liikuta hahmoa eivätkä tee mitään; jäljelle jääneet painallukset nollataan. */
function ldBusy(){const b=window.__ldBusy;return !!b&&Date.now()-b<60000;}   // vain myöhemmät latausruudut (uusi maailma, tallennus), turvaraja 60 s
/* v3.25 käyttäjä: näppäily (välilyönti, WASD …) skriptien latautuessa antoi virheen "openPanel is not defined" – käsittelijät viittasivat myöhemmin ladattaviin
   muuttujiin. inReady: syötettä ei käsitellä ennen kuin peli on ladattu (main.js ja ui.js). */
function inReady(){return typeof state!=='undefined'&&typeof openPanel!=='undefined'&&typeof update==='function';}
function keysClear(){for(const k in keys)keys[k]=false;mouseL=false;mouseR=false;}
addEventListener('keydown',e=>{if(!inReady()){e.preventDefault();return;}if(ldBusy()&&!(typeof state!=='undefined'&&state==='menu')){e.preventDefault();return;}
  // v1.40 (kohta 4): tekstikentässä Enter lopettaa kirjoittamisen, Tab sulkee repun kuten ennen; muut näppäimet menevät tekstiin
  if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'||e.target.tagName==='SELECT'){if(e.code==='Enter'&&e.target.classList.contains('search')){e.target.blur();return;}if(e.code!=='Tab'||e.target.tagName==='TEXTAREA')return;e.target.blur();}
  // Paneelissa kirjoittaminen menee suoraan hakukenttään (ei tarvitse napsauttaa sitä ensin); toimintonäppäimet toimivat kuten ennen.
  if(state==='ui'&&openPanel&&e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){const sf={inv:'#craftSearch',build:'#buildSearch',devi:'#devQ'}[openPanel],el=sf&&$(sf);
    const skip=[BIND.interact,BIND.inv,'KeyI',BIND.menu,BIND.build,BIND.map,BIND.prog,BIND.log,BIND.hud,'KeyQ','Quote','Semicolon','BracketLeft'];
    if(el&&(!skip.includes(e.code)||(e.code==='KeyI'&&openPanel==='build'&&!binfoPinOk()))){   /* v3.75 I kirjoittaa hakuun, jos lukitusta ei tehdä */
    /* v4.38 käyttäjä: kaikissa hakukentissä kuten Å-valikossa – kun kentästä on napsautettu pois ja aletaan kirjoittaa, vanha teksti korvautuu (uusi haku alkaa tyhjästä).
       Kentässä jo oleva kirjoitus (kenttä aktiivinen) jatkuu kuten ennen. KORJAUKSET 192. */
    const fresh=document.activeElement!==el;e.preventDefault();el.focus();el.value=(fresh?'':el.value)+e.key;el.dispatchEvent(new Event('input'));setTimeout(()=>{const n=el.value.length;try{el.setSelectionRange(n,n);}catch(err){}},5);return;}}
  keys[e.code]=true;
  if(e.code==='Tab'){e.preventDefault();}
  // v1.40 (lista 4, kohta 7): Esc ei tee pelissä mitään (selain vapauttaa silti hiiren lukituksen). P = päävalikko ja yleinen sulkunäppäin.
  if(state==='paused'&&e.code===BIND.menu&&!e.repeat&&performance.now()-pausedAt>250){e.preventDefault();if(!$('#keyDlg').hidden)return;if(!menuBack())$('#bResume').click();return;}
  if(state==='menu'&&(e.code===BIND.menu||e.code==='Escape')&&!e.repeat){if($('#keyDlg').hidden&&menuBack())e.preventDefault();return;}   // v1.46: P/Esc palaa päänäkymään
  // v0.80: kuoleman ruudulla Enter herättää (hiiren lisäksi); kuollessa muut näppäimet eivät avaa valikoita
  if(state==='dead'){if((e.code==='Enter'||e.code==='NumpadEnter')&&!e.repeat){e.preventDefault();respawn();}return;}
  if(P.dead)return;
  if(state!=='play'&&state!=='ui')return;
  if(e.repeat)return;
  const c=e.code;
  if((c===BIND.menu||c===BIND.chat)&&typeof netPauseAskKey==='function'&&netPauseAskKey(c)){e.preventDefault();return;}   // v4.59 taukopyyntö näkyvissä: P = pidä tauko, Enter = ei nyt (net.js)
  if(c===BIND.chat&&typeof netOn==='function'&&netOn()&&!openPanel){e.preventDefault();chatOpen();return;}   // v4.45 moninpelin chat (netchat.js); yksinpelissä näppäin ei tee mitään
  if(typeof tutKey==='function'&&tutKey(e))return;   // v2.71 opastus: Enter = jatka, pysäytyksessä vain vaiheen näppäimet
  if(DEV&&c==='Quote'){togglePanel('dev');return;}// DEV: Ä avaa/sulkee kehitysvalikon
  if(DEV&&(c==='Semicolon'||e.key==='ö'||e.key==='Ö')){togglePanel('devm');return;}
  if(DEV&&c==='KeyU'&&DEVF.fishFastOK&&!Object.values(BIND).includes('KeyU')&&!openPanel){DEVF.fishFast=DEVF.fishFast?0:1;saveDevF();msg(`DEV: pikakalastus ${DEVF.fishFast?'PÄÄLLÄ (tärppi ~3 s)':'pois'}.`,'loot');return;}   // v3.16 vain kun Ä › Kalastus › Pikakalastus käytössä
  if(DEV&&(c==='BracketLeft'||e.key==='å'||e.key==='Å')){togglePanel('devi');return;}   // v2.00 DEV: Å avaa esinevalikon (pikavalinnat + haku)   // v1.91 DEV: Ö avaa olento- ja pomovalikon
  // v0.75: E sulkee avoimen valikon; repussa Q pudottaa valitusta yhden, Shift+Q kaikki
  if(openPanel&&c===BIND.interact){e.preventDefault();closePanels(false,true);return;}
  if((openPanel==='inv'||openPanel==='chest')&&c==='KeyQ'&&hoverSlot&&dropAt(hoverSlot.g,hoverSlot.i,e.shiftKey))return;   // v1.31 hiiren alla
  if(openPanel==='inv'&&c==='KeyQ'&&selSlot>=0&&inv[selSlot]){dropSel(e.shiftKey);return;}
  if(c===BIND.inv||(c==='KeyI'&&BIND.inv==='Tab'))togglePanel('inv');
  else if(c===BIND.map)togglePanel('map');
  else if(c===BIND.minizoom)cycleMiniZoom();
  else if(c===BIND.prog)togglePanel('prog');
  else if(c===BIND.book){if(invCount('kalakirja')||openPanel==='fish')fishBookOpen();else msg('Ei kalastajan kirjaa – saat sen ensimmäisestä kalasta.','warn');}   // v3.15
  else if(c===BIND.log)togglePanel('log');
  else if(c===BIND.hud){SET.hudMode=((SET.hudMode|0)+1)%4;saveSet();applyHudMode();}   // v1.18 (lista 2, kohta 8)
  else if(c===BIND.build){const w=equipped('weapon');if(w&&w.id==='vasara')togglePanel('build');else msg('Ota vasara käteen rakentaaksesi.','warn');}
  else if(c===BIND.menu){e.preventDefault();if(openPanel)closePanels(false);else if(state==='play'&&!ENDG.lock){pauseGame();releaseLock();}}   // v3.61 loppujaksossa Esc ei avaa taukoa
  else if(state==='play'){
    if(c===BIND.interact)interact();
    else if(c===BIND.rot){if(isBuilding()){if(e.shiftKey)cyclePose();else buildRot=(buildRot+(JK.tgt&&JFAM(buildSel)==='stair'?2:1))%8;   /* v2.13: portaiden jatkossa 90° */}}
    else if(c===BIND.snap){if(isBuilding())cycleSnap();}
    else if(c===BIND.vsnap){if(isBuilding())cycleVMode();}
    else if(c===BIND.up){if(isBuilding())liftBuild(1);else dropHot(e.shiftKey);}   // v1.57: pelissä Q pudottaa valitusta pikapaikasta 1, Shift+Q koko pinon
    else if(c===BIND.down){if(isBuilding())liftBuild(-1);else if(P.drawing&&bowCrouch())aimStyleNext();}   // v2.03: Z vaihtaa kyykkytähtäimen tyylin
    else if(c===BIND.remove){if(P.drawing&&!isBuilding())aimBlinkToggle();else removeLooked();}   // v2.04: jousta jännittäessä X = tähtäimen vilkkuminen
    else if(c===BIND.repair){if(curWeapon().cat==='hammer')repairLooked();else inspectStart();}   /* v3.97 ennen equipped().cat (aina tyhjä) → F tarkasteli vasaraa eikä korjannut (KORJAUKSET 153) */   // v2.98 vasara kädessä = korjaus, muuten F-tarkastelu (inspect.js)
    else if(/^Digit[1-8]$/.test(c)){hotSel=+c.slice(5)-1;invDirty=true;useSlot(hotSel);}
  }
});
addEventListener('keyup',e=>{keys[e.code]=false;});
// v2.30: ikkuna menettää kohdistuksen (Alt+Tab ym.) → nostotapahtuma jää tulematta; nollataan, ettei esim. Shift jää pohjaan (juoksu, siirtoslider)
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const k in keys)keys[k]=false;});
let dragLook=null;
// v4.22 rullavalinta (SET.wheelHotbar): käsiesine (ase, työkalu, kilpi, soihtu, kala) = rullalla käteen; muu esine käytetään vasemmalla:
// ruoka syödään, juoma juodaan, ammus valitaan, käytettävä esine käytetään, panssari puetaan / riisutaan. Muuten klikkaus = tavallinen lyönti.
function wheelHand(s){const c=ITEMS[s.id].cat;if(!c)return false;const g=equipGroup(c);return g==='weapon'||g==='offhand';}
function wheelClick(){if(!SET.wheelHotbar||P.dead||P.stagger>0||buildSel||openPanel)return false;const s=inv[hotSel];if(!s)return false;const d=ITEMS[s.id];
  if(wheelHand(s))return false;if(d.cat==='armor'){toggleEquip(s);msg(s.eq?`Puettu: ${d.n}`:`Riisuttu: ${d.n}`);return true;}
  if(d.food||d.potion||d.use||AMMO.includes(s.id)){useSlot(hotSel);return true;}return false;}
canvas.addEventListener('mousedown',e=>{if(!inReady())return;if(ldBusy()&&state!=='menu')return;   // v3.20
  audio();if(actx&&actx.state!=='running')actx.resume();
  if(state!=='play')return;if(typeof MOB!=='undefined'&&MOB.on)return;   // v3.49 mobiilissa napit (mobile.js)
  /* v2.80: lukituksen pyyntö ei enää niele painallusta jousella ja lähiaseilla (ennen ensimmäinen painallus esim. kuoleman tai valikon jälkeen
     vain lukitsi hiiren, eikä jousi alkanut latautua). Vasara ja lapio/kuokka eivät toimi tällä painalluksella (ei vahinkorakentamista). */
  if(!locked&&!lockFailed){requestLock(true);const cw=curWeapon();if(e.button!==0||cw.cat==='hammer'||cw.cat==='shovel'||P.dead)return;}
  if(e.button===0&&wheelClick())return;   // v4.22 rullavalinta: klikkaus käyttää valitun pikapaikan esineen
  if(e.button===0){mouseL=true;dragLook={x:e.clientX,y:e.clientY,moved:false};onPrimary();}
  if(e.button===2){mouseR=true;onSecondary();}
});
addEventListener('mouseup',e=>{if(!inReady())return;if(e.button===0){mouseL=false;onPrimaryUp();}if(e.button===2)mouseR=false;dragLook=null;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('auxclick',e=>{if(e.button===2)e.preventDefault();});
addEventListener('mousemove',e=>{
  if(!inReady()||state!=='play')return;if(typeof MOB!=='undefined'&&MOB.on)return;   // v3.49 mobiilissa kamera kosketuksella
  let dx=0,dy=0;
  if(locked){dx=e.movementX;dy=e.movementY;}else if(lockFailed&&(e.buttons&1||e.buttons&2)){dx=e.movementX;dy=e.movementY;}
  if(Math.abs(dx)>200||Math.abs(dy)>200)return;
  if(typeof HG!=='undefined'&&HG.on&&locked){fpUnhookMove(dx);return;}   // v3.27 koukun irrotuksen minipeli: hiiri liikuttaa viivaa, kamera pysyy
  const k=.0028*(+SET.sens||1);camYaw-=dx*k;camPitch=clamp(camPitch+dy*k*(invertY?-1:1),-.6,1.25);   // v1.54 kääntymisen herkkyys
});
// Rulla: zoom tai (asetus) pikapaikan vaihto – valittu pikapaikka varustetaan heti jos esine on varustettava
canvas.addEventListener('wheel',e=>{if(!inReady()||state!=='play')return;
  if(SET.wheelHotbar){hotSel=((hotSel+Math.sign(e.deltaY))%8+8)%8;invDirty=true;const s=inv[hotSel];if(s&&wheelHand(s)&&!s.eq)toggleEquip(s);}   /* v4.22 rulla varustaa vain käsiesineet; panssari klikkauksella */
  else if(!P.subm)camDist=clamp(camDist+Math.sign(e.deltaY)*.6,2.2,10);},{passive:true});   // v2.18: veden alla zoomi lukittu lähimpään
let lockFails=0;
function lockFail(fromClick){if(!fromClick)return;lockFails++;if(lockFails>=2&&!lockFailed){lockFailed=true;msg('Hiiren lukitus ei ole käytössä: käännä kameraa vetämällä hiirellä.','warn');}}
/* v4.36 käyttäjä (kuva: selaimen "Saat kohdistimen näkyviin painamalla Esc" pysyi Samsungilla pitkään): puhelimen kosketusohjauksessa
   hiiren lukitus ei tee mitään (katse ja liike sormista, mobile.js pitää locked = true) – vain selaimen ilmoitus jäi näkyviin. Mobiilissa ei pyydetä
   lukitusta lainkaan; vanha lukitus vapautetaan mobApply:ssa (mobLockOff) eikä sen vapautuminen pysäytä peliä. Tietokone ennallaan. KORJAUKSET 190. */
function requestLock(fromClick){if(typeof MOB!=='undefined'&&MOB.on)return;if(typeof TUT!=='undefined'&&TUT.hold)return;   /* v2.71 opastuksen pysäytyksessä hiiri vapaana (kortin napit) */try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>lockFail(fromClick));}catch(e){lockFail(fromClick);}}
document.addEventListener('pointerlockchange',()=>{if(typeof MOB!=='undefined'&&MOB.on){if(document.pointerLockElement)mobLockOff();return;}   /* v4.36 mobiilissa ei lukitusta eikä taukoa sen vapautuessa */
  locked=document.pointerLockElement===canvas;if(!inReady())return;if(locked)lockFails=0;vcSync();if(!locked&&state==='play'&&!openPanel&&performance.now()-panelClosedAt<600)requestLock();   /* v1.36: yritetään heti takaisin */if(!locked&&state==='play'&&!openPanel&&!suppressPause&&performance.now()-panelClosedAt>600)pauseGame();suppressPause=false;});
document.addEventListener('pointerlockerror',()=>{});
let suppressPause=false,panelClosedAt=-9999,pausedAt=-9999;
function releaseLock(){if(document.pointerLockElement){suppressPause=true;document.exitPointerLock();}}

/* ---------------- VIRTUAALINEN OSOITIN (v1.36, lista 3 kohta 22) ---------------- */
// Hiiren lukitus pysyy päällä myös repussa, arkussa, rakennusvalikossa, kartassa jne. Peli piirtää oman osoittimen (#vcur), jota liikutetaan
// lukitun hiiren liikkeellä (movementX/Y), ja välittää napsautukset, raahauksen ja rullan osoittimen alla olevalle elementille
// keinotekoisina tapahtumina. Kun paneeli suljetaan näppäimellä, lukitus on yhä päällä → kamera kääntyy heti ilman välinapsautusta.
// Esc vapauttaa lukituksen aina (selaimen sääntö), joten Esc-taukovalikon jälkeen tarvitaan yhä yksi napsautus.
const VC={x:innerWidth/2,y:innerHeight/2,on:false,el:null,hov:null,down:null};
(function(){const el=document.createElement('div');el.id='vcur';el.hidden=true;document.body.appendChild(el);VC.el=el;})();
function vcSync(){if(!inReady())return;const on=locked&&!!openPanel&&state==='ui'&&!(typeof MOB!=='undefined'&&MOB.on);   /* v3.49 mobiilissa ei virtuaalista osoitinta */if(on!==VC.on){VC.on=on;VC.el.hidden=!on;if(!on)vcHover(null);else{VC.x=clamp(VC.x,0,innerWidth-1);VC.y=clamp(VC.y,0,innerHeight-1);vcMove(0,0,true);}}}
const vcAt=()=>{const t=document.elementFromPoint(VC.x,VC.y);return t||document.body;};
const vcInit=(e,extra)=>Object.assign({bubbles:true,cancelable:true,composed:true,view:window,clientX:VC.x,clientY:VC.y,screenX:VC.x,screenY:VC.y,button:e?e.button:0,buttons:e?e.buttons:0,shiftKey:e&&e.isTrusted?!!e.shiftKey:!!(e&&e.shiftKey)||!!(keys.ShiftLeft||keys.ShiftRight),ctrlKey:e&&e.isTrusted?!!e.ctrlKey:!!(e&&e.ctrlKey)||!!(keys.ControlLeft||keys.ControlRight),altKey:!!(e&&e.altKey),metaKey:!!(e&&e.metaKey)},extra||{});
/* v3.27 KORJAUS (käyttäjä): keinotekoinen klikkaus laukaisi myös estetyn (disabled) napin onclickin → valmistus ilman aineita. Selain ei
   suodata dispatchEventiä, joten estetyt ohjaimet ohitetaan itse (KORJAUKSET 97). */
const VC_BTN_EV=/^(click|dblclick|auxclick|mousedown)$/,vcDis=t=>!!(t&&t.closest&&t.closest('button:disabled,input:disabled,select:disabled,textarea:disabled,fieldset:disabled,[aria-disabled="true"]'));
function vcFire(type,e,extra,tgt){const t=tgt||vcAt();if(VC_BTN_EV.test(type)&&vcDis(t))return t;t.dispatchEvent(type==='wheel'?new WheelEvent(type,vcInit(e,extra)):new MouseEvent(type,vcInit(e,extra)));return t;}
// :hover ei toimi keinotekoisilla tapahtumilla → hiiren alla oleva elementti ja sen vanhemmat saavat luokan .vh (CSS:ssä samat tyylit kuin :hover)
function vcHover(t){if(t===VC.hov)return;const old=new Set();for(let a=VC.hov;a&&a!==document.body;a=a.parentElement)old.add(a);const nw=new Set();for(let a=t;a&&a!==document.body;a=a.parentElement)nw.add(a);
  for(const a of old)if(!nw.has(a))a.classList.remove('vh');for(const a of nw)a.classList.add('vh');
  if(VC.hov){VC.hov.dispatchEvent(new MouseEvent('mouseout',vcInit(null,{relatedTarget:t})));VC.hov.dispatchEvent(new MouseEvent('mouseleave',vcInit(null,{bubbles:false})));}
  if(t){t.dispatchEvent(new MouseEvent('mouseover',vcInit(null,{relatedTarget:VC.hov})));t.dispatchEvent(new MouseEvent('mouseenter',vcInit(null,{bubbles:false})));}VC.hov=t;}
// v1.54: osoitin siirtyy heti (vain transform, GPU), mutta raskas osa – elementFromPoint (pakottaa asettelun), hover-luokat ja
// keinotekoinen mousemove – tehdään kerran ruudunpäivitystä kohti kertyneellä liikkeellä (ennen joka hiiritapahtumalla → viive).
let vcPend=null;
/* v4.22 osoittimen sijainti kirjoitetaan tyyliin kerran ruudunpäivityksessä (vcDraw; hiiri voi lähettää jopa 1000 tapahtumaa/s) */
function vcDraw(){VC.dq=0;const x=VC.x,y=VC.y;if(x===VC.dx&&y===VC.dy)return;VC.dx=x;VC.dy=y;VC.el.style.transform=`translate3d(${x}px,${y}px,0)`;}
function vcMove(dx,dy,quiet){if(dx||dy)VC.mvT=performance.now();VC.x=clamp(VC.x+dx,0,innerWidth-1);VC.y=clamp(VC.y+dy,0,innerHeight-1);if(quiet)vcDraw();else if(!VC.dq)VC.dq=requestAnimationFrame(vcDraw);
  if(quiet){vcHover(vcAt());return;}if(!vcPend){vcPend={dx:0,dy:0};requestAnimationFrame(vcFlush);}vcPend.dx+=dx;vcPend.dy+=dy;}
function vcFlush(){const p=vcPend;vcPend=null;if(!p||!VC.on)return;const t=vcAt();vcHover(t);vcFire('mousemove',VC.down,{movementX:p.dx,movementY:p.dy,buttons:VC.down?VC.down.buttons:0},t);}
// Oikeat tapahtumat pysäytetään ikkunan kaappausvaiheessa (ennen muita kuuntelijoita) ja korvataan osoittimen kohtaan lähetetyillä.
/* v1.76: Shift/Ctrl pohjassa välittyvät osoittimen tapahtumiin näppäintilasta (ennen VC:n mousemove ilman Shiftiä → esinetiedot katosivat
   liikkuessa). Nopeampi osoitin: Chromen pointerrawupdate (tulee heti, ei ruudun tahdissa) liikuttaa osoitinta; mousemove vain jos sitä ei ole. */
const VC_RAW='onpointerrawupdate' in window;let vcRawT=-1e9;   // varmistus: jos pointerrawupdate ei tule (esim. lukituksessa), mousemove liikuttaa
if(VC_RAW)addEventListener('pointerrawupdate',e=>{vcRawT=performance.now();vcSync();if(!VC.on)return;if(Math.abs(e.movementX)>300||Math.abs(e.movementY)>300)return;const k=+SET.curSens||1;vcMove(e.movementX*k,e.movementY*k);},true);
addEventListener('mousemove',e=>{if(!e.isTrusted)return;vcSync();if(!VC.on)return;e.stopImmediatePropagation();if(VC_RAW&&performance.now()-vcRawT<150)return;if(Math.abs(e.movementX)>300||Math.abs(e.movementY)>300)return;const k=+SET.curSens||1;vcMove(e.movementX*k,e.movementY*k);},true);   // v1.54 osoittimen herkkyys
/* v4.37 käyttäjä (kuva: rakennusvalikon haun ruksi vain valitsi tekstin): virtuaalisen osoittimen tapahtumat ovat keinotekoisia, joten selaimen oma
   hakukentän ruksi ei reagoi niihin. Napsautus kentän oikeaan reunaan (ruksin kohta, VC_CLR_W px) tekstin ollessa kentässä tyhjentää haun ja
   lähettää input-tapahtuman (haku palautuu kuin mitään ei olisi haettu). KORJAUKSET 191. */
const VC_CLR_W=34;
function vcSearchClear(t){if(!t||t.tagName!=='INPUT'||t.type!=='search'||!t.value)return false;const r=t.getBoundingClientRect(),k=r.width/(t.offsetWidth||r.width)||1;if(VC.x<r.right-VC_CLR_W*k||VC.x>r.right)return false;   // k = HUD-skaala
  t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));return true;}
addEventListener('mousedown',e=>{if(!e.isTrusted)return;vcSync();if(!VC.on)return;if(vcPend)vcFlush();e.stopImmediatePropagation();e.preventDefault();VC.down={button:e.button,buttons:e.buttons,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey};
  const t=vcFire('mousedown',e);const ae=document.activeElement;if(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)){t.focus();if(vcSearchClear(t));else if(t.tagName==='INPUT'&&/^(text|search)$/.test(t.type))setTimeout(()=>{try{t.select();}catch(err){}},0);}   /* v1.65: napsautus valitsee tekstin aina (kirjoita päälle); v4.37 hakukentän ruksi tyhjentää */
  else if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))ae.blur();},true);
addEventListener('mouseup',e=>{if(!e.isTrusted)return;if(!VC.on){VC.down=null;return;}if(vcPend)vcFlush();e.stopImmediatePropagation();VC.down=null;vcFire('mouseup',e);
  if(e.button===2)vcFire('contextmenu',e,null,vcAt());},true);   /* v2.32: lukituksessa Chrome ei lähetä contextmenua → oikea vapautus tekee sen itse (valitse + oikea klikkaus ruutuun = puolitus/slider) */
for(const ty of ['click','dblclick','contextmenu','auxclick'])addEventListener(ty,e=>{if(!e.isTrusted||!VC.on)return;e.stopImmediatePropagation();e.preventDefault();
  if(ty==='contextmenu')return;   // v2.32: oikea contextmenu tulee VC:n mouseupista (ei kahdesti)
  const t=vcAt();if(ty==='click'&&typeof t.click==='function'&&t.tagName==='LABEL'){t.click();return;}vcFire(ty,e,null,t);},true);
// Rulla: välitetään elementille ja vieritetään lähintä vieritettävää vanhempaa (keinotekoinen rulla ei vieritä itsestään).
addEventListener('wheel',e=>{if(!e.isTrusted||!VC.on)return;e.stopImmediatePropagation();const t=vcAt();const ev=new WheelEvent('wheel',vcInit(e,{deltaX:e.deltaX,deltaY:e.deltaY,deltaMode:e.deltaMode}));
  const ok=t.dispatchEvent(ev);if(!ok)return;for(let a=t;a&&a!==document.body;a=a.parentElement){const cs=getComputedStyle(a);if(/(auto|scroll)/.test(cs.overflowY)&&a.scrollHeight>a.clientHeight+1){a.scrollTop+=e.deltaMode===1?e.deltaY*18:e.deltaY;break;}}},{capture:true,passive:true});
addEventListener('resize',()=>{if(VC.on)vcMove(0,0,true);});
