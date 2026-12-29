/* Hiidenmaa – mobile.js
   v3.49 MOBIILIVERSIO (käyttäjä 9.12.): puhelimella (tunnistus tai Asetukset › Ohjaus › Mobiiliversio) kosketusohjaus kuten
   mobiilipeleissä. Tietokoneella mikään ei muutu: kaikki tyylit ovat html.mob-luokan alla ja kaikki koukut tarkistavat MOB.on.
   - Vasen puoli: liikejoystick (ilmestyy kosketuskohtaan, reunaan asti = juoksu). Oikea puoli: veto kääntää kameraa mistä kohtaa tahansa,
     kaksi sormea = kameran zoom, lyhyt napautus = käänny kohteeseen ja käytä sitä (arkku, ovi, poiminta) tai lyö / rakenna (kuten hiiren vasen).
   - Napit lähettävät samat näppäintapahtumat kuin näppäimistö (mobKey → input.js:n keydown) → toiminnot pysyvät yhdessä paikassa.
     Pidettävät (liike, juoksu, hyppy, kyykky) kulkevat kd():n kautta (settings.js → mobKd), joystick analogisena player.js:ssä (MOB.jx/jy).
   - Näkyvillä vain tärkeimmät napit; loput ⋯-valikossa. Rakennusnapit vain vasaran kanssa, rakennusrivi vain rakentaessa.
   - Pikapalkki: napautus valitsee, pitkä painallus pudottaa yhden. Minikartan napautus avaa kartan (kartassa veto ja nipistys).
   - Hiiren lukitusta ei ole: MOB.on pitää locked = true pelissä (ehdot "mouseL && locked" toimivat), VC (virtuaalinen osoitin) pois.
   - Näppäinopasteet muuttuvat nappien kuvakkeiksi (mobFix: <kbd>E</kbd> → käden symboli, tekstissä (E) → (Käytä), "hiiren vasen" → "lyöntinappi"), näppäinvinkit ja opastus pois.
   - v3.60: pystyasennossa koko sivu kierretään vaakaan (boot.js window.__rot), joten #mobRot ("Käännä puhelin vaakaan") jää vain varalle (mobiiliversio pakotettu päälle
     tietokoneella). Koko näyttö + vaakalukitus (Android) ensimmäisestä kosketuksesta.
   v3.50: turva-alueet (mobSafe/mobArea, css --sal…), iPhone-sovitus (MOB.ios, asetus mobIos; mitoituskorkeus Hr), kotinäytön tila (MOB.pwa),
   joystickin alue ja palautus (MOB_JOY_*), repun puolitus pitämällä kohderuutua pohjassa (mobSlotLong). Aloitusnappi ja äänten avaus: boot.js (#mobGate). */
'use strict';
const MOB={on:false,det:false,ui:null,rot:null,close:null,joy:null,knob:null,jx:0,jy:0,run:false,crouch:false,jump:false,
  T:{},more:false,vis:{},fsT:0,pinch:null,hbT:null,obs:null};
/* v3.50 joystick: tarttumisalue vasen 30 % leveydestä (ylin neljännes jää kameralle), pohja seuraa sormea vain vähän, palaa lepopaikkaan 2 s jälkeen */
const MOB_TURN_T=[.14,.22];   // v3.51 napautuskääntymisen kesto s: perus + kulman mukaan (täysi = 0,36 s)
const MOB_JOY_ZONE=.30,MOB_JOY_TOP=.25,MOB_JOY_FOLLOW=.1,MOB_JOY_HOME_T=2000;
/* v4.07 käyttäjä: "auto juokseminen kävelyjoystickillä on huono … joystick päähän venytys ei aloita juoksemista vaan jos joystickiä liikuttaa niin paljon että se lähtee
   näytöllä liikkumaan hieman, sitten juoksu". Juoksu alkaa vasta, kun pohja on siirtynyt MOB_RUN_EX × halkaisija (v4.09 1/6, ennen 12 px sormen ylitys; pohja seuraa
   sormea renkaan ulkopuolella); pelkkä nuppi reunassa = kävely. Loppuu, kun nuppi palaa alle MOB_RUN_OFF × säde tai sormi nostetaan (MOB.jrun). Ei kertymää: reunalla heiluttelu ei käynnistä juoksua. */
const MOB_RUN_EX=1/6,MOB_RUN_OFF=.7;   /* v4.09 käyttäjä: juoksu vasta, kun joystickin POHJA on siirtynyt 1/6 joystickin halkaisijasta (2 × MOB_JOY_R) – ennen 12 px sormen ylitys */
const MOB_JOY_R=54,MOB_LOOK_K=.0052,MOB_TAP_T=.35,MOB_TAP_PX=12,MOB_PINCH_K=.022,MOB_LONG_T=520;
function mobDetect(){try{const ua=navigator.userAgent||'',touch=(navigator.maxTouchPoints||0)>0||'ontouchstart' in window,coarse=matchMedia('(pointer:coarse)').matches,
  phoneUA=/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(ua),ipad=/Macintosh/.test(ua)&&(navigator.maxTouchPoints||0)>1,
  small=Math.min(screen.width||9999,screen.height||9999)<=820;
  return touch&&coarse&&(phoneUA||ipad||small);}catch(e){return false;}}
MOB.det=mobDetect();
function mobWant(){const s=(typeof SET!=='undefined'&&SET.mobile)||'auto';return s==='on'||(s==='auto'&&MOB.det);}
/* v3.50 iPhone ja kotinäyttö: iPhone tunnistetaan erikseen (asetus Ohjaus › iPhone-sovitus), kotinäytöltä avattu peli (ei selainpalkkeja) = MOB.pwa */
MOB.iosDet=/iPhone|iPod/.test(navigator.userAgent||'');
MOB.pwa=(()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;}catch(e){return false;}})();
function mobIosWant(on){const s=(typeof SET!=='undefined'&&SET.mobIos)||'auto';return !!on&&(s==='on'||(s==='auto'&&MOB.iosDet));}
/* turva-alueet (lovi, Dynamic Island, pyöristetyt kulmat, kotipalkki): css --sal/--sar/--sat/--sab (html.mob, env()), pikseleinä koetinelementistä */
function mobSafe(){let e=MOB.sp;if(!e||!e.isConnected){e=MOB.sp=document.createElement('div');e.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--sat,0px) var(--sar,0px) var(--sab,0px) var(--sal,0px)';(document.body||document.documentElement).appendChild(e);}
  const c=getComputedStyle(e);return {l:parseFloat(c.paddingLeft)||0,r:parseFloat(c.paddingRight)||0,t:parseFloat(c.paddingTop)||0,b:parseFloat(c.paddingBottom)||0};}
/* käytettävä alue: näkymä miinus turva-alueet. Hr = mitoituskorkeus: iPhonella enintään 0,47 × leveys, jolloin kotinäytön tila (korkeampi, ei palkkeja)
   näyttää samalta kuin Safarissa – ennen kaikki kasvoi kotinäytöllä ja reunat menivät yli. */
function mobFull(){return MOB.pwa||!!(document.fullscreenElement||document.webkitFullscreenElement);}   // kotinäyttö tai koko näytön tila: ei selainpalkkeja
function mobArea(){const s=MOB.on?mobSafe():{l:0,r:0,t:0,b:0},W=Math.max(200,innerWidth-s.l-s.r),H=Math.max(200,mobVH()-s.t-s.b);return {W,H,Hr:(MOB.ios||mobFull())?Math.min(H,W*.47):H,s};}
/* valikoiden ja paneelien koko (css --mobK; isot valikot vieritetään) ja HUD-kerroin (hudK, settings.js) */
/* vakaa näkymän korkeus: puhelimen näppäimistö pienentää ikkunaa tekstikenttään kirjoittaessa → koot eivät saa hyppiä */
function mobTyping(){const a=document.activeElement;return !!a&&/^(INPUT|TEXTAREA)$/.test(a.tagName);}
function mobVH(){if(!MOB.vh||!mobTyping())MOB.vh=innerHeight;return MOB.vh;}
const MOB_HUD_UP=1.05;
function mobMenuK(){const A=mobArea();return clamp(Math.min(A.Hr/540,A.W/980),.56,1);}
function mobHudK(){if(!MOB.on)return 1;const A=mobArea();return clamp(Math.min(A.Hr/560,A.W/1000)*MOB_HUD_UP,.55,1.05);}   // v3.57 käyttäjä: pelin HUD puhelimella +5 %
function mobLockOff(){try{if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();}catch(e){}}   // v4.36 hiiren lukitus pois puhelimessa (input.js requestLock)
function mobApply(){const on=mobWant(),R=document.documentElement;
  if(!on)R.classList.remove('mobB','iosB');   // käynnistyksen (boot.js) mobiilimerkintä pois, jos mobiiliversio on asetuksista pois
  {const Q=window.__rot;if(Q&&Q.apply&&Q.on!==on){Q.on=on;if(Q.apply())setTimeout(()=>dispatchEvent(new Event('resize')),0);}}   // v3.60 aina vaakaan vain mobiiliversiossa (asetus pois → ei kiertoa)
  {const io=mobIosWant(on);MOB.ios=io;R.classList.toggle('mobIos',io);R.classList.toggle('mobPwa',on&&MOB.pwa);R.classList.toggle('mobFull',on&&mobFull());}
  if(on!==MOB.on){MOB.on=on;R.classList.toggle('mob',on);
    if(on){mobLockOff();mobObserve();mobFix(document.body);}else{mobReleaseAll();if(typeof canvas!=='undefined')locked=document.pointerLockElement===canvas;   /* v4.36 tietokonetilaan: todellinen lukitus */
      {for(const id of ['#msgs','#weight','#lvlbox','#status','#bossbar']){const m=$(id);if(m){m.style.top='';m._mobTop=null;}}for(const el of document.querySelectorAll('.panel')){el.style.translate='';el.style.scale='';el.style.transformOrigin='';el._mobDx=0;el._mobS=0;}}MOB.msgT=null;MOB.hudP=null;if(MOB.obs){MOB.obs.disconnect();MOB.obs=null;}if(typeof locked!=='undefined'&&!document.pointerLockElement)locked=false;}
    if(typeof hudScaleApply==='function')hudScaleApply();if(typeof fitInv==='function')try{fitInv();}catch(e){}}
  R.style.setProperty('--mobK',String(+mobMenuK().toFixed(3)));
  {const A=mobArea();R.style.setProperty('--mbK',String(+clamp(Math.min(A.Hr/380,A.W/860),.72,1.15).toFixed(3)));}   // kosketusnappien koko käytettävän alueen mukaan
  if(MOB.on&&typeof hudScaleApply==='function')hudScaleApply();}
/* liikkeet ja pidettävät toiminnot (settings.js kd) */
function mobKd(a){if(!MOB.on)return false;const j=Math.hypot(MOB.jx,MOB.jy);
  switch(a){case 'fwd':return MOB.jy<-.38;case 'back':return MOB.jy>.38;case 'left':return MOB.jx<-.38;case 'right':return MOB.jx>.38;
    case 'run':return (MOB.run||MOB.jrun)&&j>.2;case 'jump':return MOB.jump;case 'crouch':return MOB.crouch;}return false;}
/* yksittäinen näppäin: sama käsittely kuin näppäimistöllä (input.js) */
/* v3.57 pikakalastus (DEV) puhelimella: sama kuin tietokoneella U (input.js), toimii vain kun Ä › Kalastus › Pikakalastus käytössä */
function mobFishFast(){if(!DEV||!DEVF.fishFastOK||openPanel)return;DEVF.fishFast=DEVF.fishFast?0:1;saveDevF();msg(`DEV: pikakalastus ${DEVF.fishFast?'PÄÄLLÄ (tärppi ~3 s)':'pois'}.`,'loot');}
function mobKey(code,shift){const o={code,key:'',bubbles:true,cancelable:true,shiftKey:!!shift};dispatchEvent(new KeyboardEvent('keydown',o));dispatchEvent(new KeyboardEvent('keyup',o));}
function mobAudio(){try{if(typeof audio==='function')audio();if(typeof actx!=='undefined'&&actx&&actx.state!=='running')actx.resume();}catch(e){}}
/* v3.50 tärinä: vain navigator.vibrate (Android). v3.51: iPhonen kytkinhaptiikka poistettu (ei toiminut käyttäjän iPhonessa, käyttäjä: "en tarvi") → iPhonella ei tärinää eikä tärinäasetuksia. */
function mobVibe(ms,n){try{if(navigator.vibrate)navigator.vibrate(n>1?[ms,60,ms]:ms);}catch(e){}}
function mobBuzz(){}   // v4.05 (käyttäjä 12.12.): napit eivät enää tärise – tärinä vain pelin tapahtumista (rumble)
/* v4.05 pelin tapahtumien tärinä (asetus vibGame, sivu Äänet ja musiikki): vain puhelimella pelin aikana. Kevyet = lyönnin/nuolen osuma, hakkuu, louhinta, purku;
   isommat (silti lyhyet) = kaatuva puu, salama, pomon maahanisku. k = voimakkuus 0…1 (etäisyys), alle RUMBLE_MIN ei tärise. */
const RUMBLE={hit:[16],head:[20,45,26],work:[11],tree:[30,40,18],thunder:[38,50,22],slam:[44,40,26]};   /* v4.12 käyttäjä: nuolen pääosuma = oma terävä kaksoisnykäys */   // v4.08 käyttäjä "lisää tärinää kun pomot lyö maahan": maahanisku hieman vahvempi
const RUMBLE_LIGHT=new Set(['hit','work']),RUMBLE_GAP=80,RUMBLE_BIG_GAP=260,RUMBLE_MIN=.15;
function rumbleOk(){return typeof MOB!=='undefined'&&MOB.on&&!!navigator.vibrate&&SET.vibGame!==false&&state==='play'&&!P.dead;}
function rumble(kind,k){try{if(!rumbleOk())return false;const pat=RUMBLE[kind];if(!pat)return false;k=k==null?1:clamp(k,0,1);if(k<RUMBLE_MIN)return false;
  const n=performance.now(),lt=RUMBLE_LIGHT.has(kind);if(n-(MOB.rbT||0)<(lt?RUMBLE_GAP:0)||(!lt&&n-(MOB.rbBigT||0)<RUMBLE_BIG_GAP))return false;
  if(lt&&n<(MOB.rbBusy||0))return false;   // kevyt ei katkaise käynnissä olevaa isompaa kuviota
  const kk=.55+.45*k,out=pat.map((v,i)=>i%2?v:Math.max(8,Math.round(v*kk)));
  if(!lt&&k<.45){out.length=1;}   // kaukainen = yksi lyhyt tömähdys
  MOB.rbT=n;if(!lt){MOB.rbBigT=n;MOB.rbBusy=n+out.reduce((a,b)=>a+b,0);}MOB.rbLast=kind+':'+out.join(',');navigator.vibrate(out.length>1?out:out[0]);return true;}catch(e){return false;}}
/* etäisyydestä voimakkuus: 1 lähellä (≤ r0), 0 kauempana kuin r1 */
function rumbleK(x,z,r0,r1){const d=Math.hypot(x-P.pos.x,z-P.pos.z);return d<=r0?1:d>=r1?0:1-(d-r0)/(r1-r0);}
/* osumatärinä (asetus mobHitVib): terveyden pudotus kerätään lyhyeltä ajalta (myrkky, palaminen ym. eivät tärise jatkuvasti), iso osuma = kaksi tärähdystä */
function mobHitTick(){if(!MOB.on||SET.mobHitVib===false||state!=='play'||P.dead){MOB.hp0=P.hp;MOB.hAcc=0;return;}const n=performance.now();
  if(MOB.hp0!=null&&P.hp<MOB.hp0){if(n-(MOB.hAccT||0)>700)MOB.hAcc=0;MOB.hAcc=(MOB.hAcc||0)+(MOB.hp0-P.hp);MOB.hAccT=n;}
  MOB.hp0=P.hp;if((MOB.hAcc||0)>=4&&n-(MOB.hitT||0)>380){const d=MOB.hAcc;MOB.hAcc=0;MOB.hitT=n;mobVibe(Math.round(Math.min(140,35+d*4)),d>=15?2:1);}}
/* v3.49 napien symbolit: itse piirretyt yksiväriset viivakuvat (24×24, väri = currentColor). Emojit puhelin piirtää aina omilla väreillään, siksi ei emojeja. */
const MOB_ICO={
  sword:'<path d="M4 4h4l7.5 7.5-4 4L4 8z"/><path d="M9.5 17.5l8-8"/><path d="M15.5 15.5l3.5 3.5"/><circle cx="20" cy="20" r="1.3"/>',
  axe:'<path d="M4 21L19 6"/><path d="M14.5 10.5L8.5 7.5Q10 3 14.5 1.8L17.5 7.5z"/>',
  pick:'<path d="M4 20L14.5 9.5"/><path d="M8 5Q17 7 19 16"/>',
  bow:'<path d="M7 3C1.5 8 1.5 16 7 21"/><path d="M7 3v18"/><path d="M3 12h17"/><path d="M17 9l3 3-3 3"/>',
  rod:'<path d="M4 20L18 4"/><path d="M18 4v11"/><path d="M18 15a2.2 2.2 0 1 1-2.6 2.2"/>',
  fish:'<path d="M3 12c3.5-4.5 9-5 13 0-4 5-9.5 4.5-13 0z"/><path d="M16 12l5-4v8z"/><circle cx="7" cy="11.2" r=".6"/>',
  hammer:'<g transform="rotate(-30 12 12)"><rect x="5" y="3.5" width="14" height="5.5" rx="1.2"/><path d="M12 9v12"/></g>',
  hand:'<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 11V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M17 12V9a1.5 1.5 0 0 1 3 0v5c0 4-3 7-7 7h-1c-3 0-4.5-1.5-6-4l-2.4-4c-.6-1 .3-2.2 1.4-1.9.5.1.9.5 1.3 1L8 13"/>',
  jump:'<path d="M12 18V5"/><path d="M6.5 10.5L12 5l5.5 5.5"/><path d="M5 21h14"/>',
  crouch:'<path d="M12 3v12"/><path d="M6.5 9.5L12 15l5.5-5.5"/><path d="M5 20h14"/>',
  run:'<path d="M5 6l6 6-6 6"/><path d="M12 6l6 6-6 6"/>',
  half:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 3v18"/>',
  list:'<path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><circle cx="4.5" cy="6" r=".9"/><circle cx="4.5" cy="12" r=".9"/><circle cx="4.5" cy="18" r=".9"/>',
  eat:'<path d="M3 11h18c0 5-4 8.5-9 8.5S3 16 3 11z"/><path d="M9 3.5c-1 1.2 1 2.3 0 3.5"/><path d="M15 3.5c-1 1.2 1 2.3 0 3.5"/>',
  path:'<path d="M3 9c3-3 6 3 9 0s6-3 9 0"/><path d="M3 15c3-3 6 3 9 0s6-3 9 0"/>',
  pack:'<path d="M6 10a6 6 0 0 1 12 0v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9.5 4.6V4a2.5 2.5 0 0 1 5 0v.6"/><path d="M9 21v-5h6v5"/><path d="M6 13h12"/>',
  menu:'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  dots:'<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14"/><path d="M15 6v14"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  book:'<path d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v14"/>',
  users:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M15.5 14.2c2.6-.3 4.6 1.3 5.2 4.3"/>',
  chat:'<path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5V16.5H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M7.5 10h9"/><path d="M7.5 13h6"/>',
  scroll:'<path d="M7 4h11a2 2 0 0 1 2 2v1.5h-4"/><path d="M16 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.5h10"/><path d="M7 4a2 2 0 0 0-2 2v10.5"/><path d="M8.5 9h4.5"/><path d="M8.5 13h4.5"/>',
  flag:'<path d="M5 21V4"/><path d="M5 4.5h12l-2.5 4 2.5 4H5"/>',
  lens:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  aim:'<circle cx="12" cy="5.5" r="3"/><path d="M12 8.5v13"/><path d="M7.5 12.5h9"/><path d="M9 16.5h6"/><path d="M10.3 20h3.4"/>',   /* v3.92 kyykkytähtäimen tyyli (lentorata) */
  blink:'<circle cx="12" cy="12" r="3.4"/><path d="M12 2.5v3"/><path d="M12 18.5v3"/><path d="M2.5 12h3"/><path d="M18.5 12h3"/><path d="M5.3 5.3l2.1 2.1"/><path d="M16.6 16.6l2.1 2.1"/><path d="M5.3 18.7l2.1-2.1"/><path d="M16.6 7.4l2.1-2.1"/>',   /* v3.92 tähtäimen vilkkuminen */
  drop:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  ring:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.8"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/>',
  rot:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
  grid:'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 12h16"/><path d="M12 4v16"/>',
  vert:'<path d="M12 3v18"/><path d="M8 7l4-4 4 4"/><path d="M8 17l4 4 4-4"/>',
  up:'<path d="M6 15l6-6 6 6"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  x:'<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  wrench:'<path d="M14.7 3.5a5 5 0 0 0-4.4 7L3.8 17a2.1 2.1 0 0 0 3 3l6.5-6.5a5 5 0 0 0 7-4.4l-3 1.6-2.6-.9-.9-2.6z"/>',
  bolt:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  fly:'<path d="M12 4v14"/><path d="M6 12l6 6 6-6"/><path d="M6 6l6 6 6-6"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  camera:'<path d="M3.5 8.5h3.7l1.8-2.6h6l1.8 2.6h3.7v10.6h-17z"/><circle cx="12" cy="13.6" r="3.6"/>',   /* v4.01 kuvaustila */
};
function mobSvg(k){const d=MOB_ICO[k];return d?'<svg class="mbS" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>':String(k||'');}
/* napit: [id, kuvake (MOB_ICO-avain tai kirjain), teksti, ryhmä, toiminto]. Ryhmät: a = päätoiminnot (oikea alakulma), m = yläpalkki (aina), x = ⋯-valikko, b = rakentaminen, d = DEV (⋯-valikossa) */
const MOB_BTNS=[
  ['atk','sword','Lyö','a',{down:()=>{if(state!=='play')return;mouseL=true;onPrimary();},up:()=>{if(!mouseL)return;mouseL=false;onPrimaryUp();}}],
  ['sec','half','Toinen','a',{down:()=>{if(state!=='play')return;mouseR=true;onSecondary();},up:()=>{mouseR=false;}}],
  ['jump','jump','Hyppy','a',{down:()=>{MOB.jump=true;},up:()=>{MOB.jump=false;}}],
  ['use','hand','Käytä','a',{tap:()=>mobKey(BIND.interact)}],
  ['crouch','crouch','Kyykky','a',{tap:()=>{MOB.crouch=!MOB.crouch;}}],
  ['run','run','Juoksu','a',{tap:()=>{MOB.run=!MOB.run;}}],
  ['inv','pack','Reppu','m',{tap:()=>mobKey(BIND.inv)}],
  ['build','hammer','Rakenna','m',{tap:()=>mobKey(BIND.build)}],
  ['more','dots','Lisää','m',{tap:()=>{MOB.more=!MOB.more;}}],
  ['pause','menu','Valikko','m',{tap:()=>{if(state==='play'&&!openPanel){mobReleaseAll();pauseGame();}}}],
  ['map','map','Kartta','x',{tap:()=>mobKey(BIND.map)}],
  ['prog','star','Taso','x',{tap:()=>mobKey(BIND.prog)}],
  ['book','book','Kirja','x',{tap:()=>mobKey(BIND.book)}],
  ['log','scroll','Viestit','x',{tap:()=>mobKey(BIND.log)}],
  ['chat','chat','Chat','x',{tap:()=>{if(typeof chatOpen==='function')chatOpen();}}],
  ['plist','users','Pelaajat','x',{tap:()=>{if(typeof ncoMobToggle==='function')ncoMobToggle();}}],   // v4.54 moninpelin pelaajalista (päälle/pois)   // v4.45 moninpelin chat (näkyy vain moninpelissä)
  ['hudt','flag','Tehtävä','x',{tap:()=>mobKey(BIND.hud)}],
  ['insp','lens','Tutki','x',{tap:()=>mobKey(BIND.repair)}],
  ['drop','drop','Pudota','x',{tap:()=>mobKey(BIND.up),long:()=>mobKey(BIND.up,true)}],
  ['mini','ring','Minikartta','x',{tap:()=>mobKey(BIND.minizoom)}],
  ['photo','camera','Kuvaustila','x',{tap:()=>mobPhotoSet(true)}],   // v4.01 käyttäjä: piilottaa napit ja HUDin; yläpalkin kohdan kosketus palauttaa (mobPhotoZone)
  ['brot','rot','Käännä','b',{tap:()=>mobKey(BIND.rot),long:()=>mobKey(BIND.rot,true)}],
  ['bsnap','grid','Kohdistus','b',{tap:()=>mobKey(BIND.snap)}],
  ['bvs','vert','Pysty','b',{tap:()=>mobKey(BIND.vsnap)}],
  ['bup','up','Nosta','b',{tap:()=>mobKey(BIND.up)}],
  ['bdn','down','Laske','b',{tap:()=>mobKey(BIND.down)}],
  ['brem','x','Pura','b',{tap:()=>mobKey(BIND.remove)}],
  ['brep','wrench','Korjaa','b',{tap:()=>mobKey(BIND.repair)}],
  ['aimS','aim','Tähtäin','w',{tap:()=>{aimStyleNext();}}],   // v3.92 käyttäjä: kyykkytähtäimen tyyli (tietokoneella Z jousta jännittäessä)
  ['aimB','blink','Vilkku','w',{tap:()=>{aimBlinkToggle();}}],   // v3.92 tähtäimen vilkkuminen (tietokoneella X jousta jännittäessä)
  ['dA','Ä','DEV','d',{tap:()=>mobKey('Quote')}],
  ['dO','Ö','Olennot','d',{tap:()=>mobKey('Semicolon')}],
  ['dAa','Å','Esineet','d',{tap:()=>mobKey('BracketLeft')}],
  ['dV','bolt','10× nopeus','d',{down:()=>{keys.KeyV=true;},up:()=>{keys.KeyV=false;}}],
  ['dDn','fly','Lennä alas','d',{down:()=>{keys.ShiftLeft=true;},up:()=>{keys.ShiftLeft=false;}}],
  ['dFish','rod','Pikaonki','d',{tap:()=>mobFishFast()}],   // v3.57 käyttäjä: U-näppäimen vastine (näkyy, kun Ä › Kalastus › Pikakalastus käytössä)
];
const MOB_BY={};for(const b of MOB_BTNS)MOB_BY[b[0]]=b;
/* näppäinopasteet → nappien kuvakkeet (toiminnon mukaan, sidonnat huomioiden) */
const MOB_ACT={interact:['hand','Käytä'],inv:['pack','Reppu'],build:['hammer','Rakenna'],map:['map','Kartta'],prog:['star','Taso'],book:['book','Kirja'],log:['scroll','Viestit'],chat:['chat','Chat'],plist:['users','Pelaajat'],hud:['flag','Tehtävä'],
  up:['drop','Pudota'],down:['down','Laske'],rot:['rot','Käännä'],snap:['grid','Kohdistus'],vsnap:['vert','Pysty'],remove:['x','Pura'],repair:['lens','Tutki'],crouch:['crouch','Kyykky'],jump:['jump','Hyppy'],run:['run','Juoksu'],minizoom:['ring','Minikartta']};
function mobKeyAct(lbl){lbl=String(lbl||'').trim();if(!lbl)return null;   // näppäinopaste → [symboli, napin nimi] (sidonnat huomioiden)
  for(const a in MOB_ACT)if(BIND[a]&&keyLabel(BIND[a])===lbl)return MOB_ACT[a];
  return lbl==='I'?MOB_ACT.inv:lbl==='U'?['rod','Pikaonki']:null;}
const MOB_TXT=[[/hiiren vasemmalla/g,'lyöntinapilla'],[/hiiren oikealla/g,'Toinen-napilla'],[/hiiren vasenta/g,'lyöntinappia'],[/hiiren oikeaa/g,'Toinen-nappia'],
  [/[Hh]iiren vasen(?:\s+napsautus)?/g,'lyöntinappi'],[/[Hh]iiren oikea(?:\s+napsautus)?/g,'Toinen-nappi'],[/[Hh]iiren rulla/g,'nipistys kahdella sormella'],[/[Rr]ulla = zoom/g,'nipistys = zoom'],
  [/\s*[·,–-]?\s*tai paina (?:Enter|Esc|[A-ZÄÖÅ])\b/g,''],[/Enter = jatka/g,'napauta jatkaaksesi'],[/Napsauta/g,'Napauta'],[/napsauta/g,'napauta'],[/Napsautus/g,'Napautus'],[/napsautus/g,'napautus'],[/[Hh]iirellä/g,'sormella'],
  [/\s*\((?:[A-ZÄÖÅ]|Tab|Esc)\)/g,m=>{const a=mobKeyAct(m.trim().slice(1,-1));return a?' ('+a[1]+')':'';}],
  /* v3.52 lisää näppäinsanoja: "paina E" → "paina Käytä-nappia", välilyönti → Hyppy-nappi, Tab-näppäimellä → Reppu-napilla, (Q / Shift+Q) pois */
  [/\b([Pp])aina ([A-ZÄÖÅ])(?![\wäöåÄÖÅ-])/g,(m,a,k)=>{const x=mobKeyAct(k);return x?a+'aina '+x[1]+'-nappia':m;}],[/välilyöntiä/g,'Hyppy-nappia'],[/välilyönti/g,'Hyppy-nappi'],
  [/Tab-näppäimellä/g,'Reppu-napilla'],[/\s*\(Q \/ Shift\+Q\)/g,''],
  /* "vasen/oikea" hiiren nappina (ei käsi/olka/kulma): vasen nostaa → lyöntinappi nostaa; "E laittaa" → "Käytä-nappi laittaa" */
  [/\b([Vv])asen (?:hiiri|klikkaus|napsautus)/g,(m,v)=>v==='V'?'Lyöntinappi':'lyöntinappi'],[/\b([Oo])ikea (?:klikkaus|napsautus)/g,(m,v)=>v==='O'?'Toinen-nappi':'Toinen-nappi'],
  [/\b([Vv])asen (?=(?:nostaa|pohjassa|uudelleen|heittää|kelaa|syö|kaivaa|asettaa|lataa|ampuu|lyö|iskee|ottaa)(?=[\s,.·:;)!]|$))/g,(m,v)=>v==='V'?'Lyöntinappi ':'lyöntinappi '],
  [/\b([Oo])ikea (?=(?:syö|pohjassa|puolittaa)(?=[\s,.·:;)!]|$))/g,'Toinen-nappi '],
  [/(^|[\s(·,:])([A-ZÄÖÅ])(?= [a-zäöå]{3,})/g,(m,a,k)=>{const x=mobKeyAct(k);return x?a+x[1]+'-nappi':m;}]];
const MOB_TXT_RX=/[Pp]aina (?:Enter|Esc|[A-ZÄÖÅ])\b|Enter = |[Hh]iire|[Nn]apsaut|\((?:[A-ZÄÖÅ]|Tab|Esc)\)|[Rr]ulla|välilyön|Tab-näppäimellä|Shift\+Q|[Vv]asen [a-zäö]|[Oo]ikea [a-zäö]|(?:^|[\s(·,:])[A-ZÄÖÅ] [a-zäöå]{3}/;
function mobTxtNode(n){const v=n.nodeValue;if(!v||!MOB_TXT_RX.test(v))return;const pe=n.parentElement;if(pe&&pe.closest&&pe.closest('.keysGrid,#keysBox,#allKeys'))return;
  let s=v;for(const [r,t] of MOB_TXT)s=s.replace(r,t);if(s!==v)n.nodeValue=s;}
function mobFix(root){if(!MOB.on||!root)return;if(root.nodeType===3){mobTxtNode(root);return;}if(root.nodeType!==1)return;
  if(root.closest&&root.closest('.keysGrid,#keysBox,#allKeys,#mobUI'))return;
  const ks=root.matches&&root.matches('kbd,.kb')?[root]:[...root.querySelectorAll('kbd,.kb')];
  for(const k of ks){if(k.dataset.mk||k.closest('.keysGrid,#keysBox,#allKeys'))continue;const a=mobKeyAct(k.textContent);k.dataset.mk='1';if(a){k.innerHTML=mobSvg(a[0]);k.title=a[1];k.classList.add('mkI');}else k.classList.add('mkX');}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))mobTxtNode(n);}
function mobObserve(){if(MOB.obs||typeof MutationObserver==='undefined'||!document.body)return;
  MOB.obs=new MutationObserver(ms=>{if(!MOB.on)return;for(const m of ms){if(m.type==='characterData')mobTxtNode(m.target);else for(const n of m.addedNodes)mobFix(n);}});
  MOB.obs.observe(document.body,{subtree:true,childList:true,characterData:true});}
function mobBuild(){if(MOB.ui)return;
  const ui=document.createElement('div');ui.id='mobUI';ui.hidden=true;
  const grp={a:'mobA',m:'mobM',x:'mobX',b:'mobB',d:'mobD',w:'mobW'};
  const gh=g=>{let x=`<div id="${grp[g]}" class="mobG">`;for(const b of MOB_BTNS)if(b[3]===g)x+=`<div class="mb${MOB_ICO[b[1]]?'':' mbT'}" data-b="${b[0]}" id="mb_${b[0]}"><i>${mobSvg(b[1])}</i><s>${b[2]}</s></div>`;return x+'</div>';};
  ui.innerHTML='<div id="mobJoy"><div id="mobKnob"></div></div>'+gh('a')+'<div id="mobTop">'+gh('m')+gh('x')+gh('d')+gh('b')+gh('w')+'</div>';   /* yläreunan rivit: palkki, ⋯, DEV, rakentaminen */
  const gm=$('#game');if(gm&&gm.after)gm.after(ui);else document.body.appendChild(ui);   /* pelinäkymän päälle mutta HUD:n alle (pikapalkki napautettavissa) */
  MOB.ui=ui;MOB.joy=ui.querySelector('#mobJoy');MOB.knob=ui.querySelector('#mobKnob');
  const rot=document.createElement('div');rot.id='mobRot';rot.hidden=true;rot.innerHTML='<div class="mrIco">'+mobSvg('phone')+'</div><div class="mrT">Käännä puhelin vaakaan</div><div class="mrN">Hiidenmaata pelataan puhelimella vaaka-asennossa.</div>';
  document.body.appendChild(rot);MOB.rot=rot;
  const cl=document.createElement('div');cl.id='mobClose';cl.hidden=true;cl.innerHTML='<div class="mb" data-p="close"><i>'+mobSvg('x')+'</i><s>Sulje</s></div><div class="mb" data-p="drop" id="mbp_drop"><i>'+mobSvg('drop')+'</i><s>Pudota</s></div>';
  document.body.appendChild(cl);MOB.close=cl;
  cl.addEventListener('touchstart',e=>{const b=e.target.closest('[data-p]');if(!b||!MOB.on)return;e.preventDefault();e.stopPropagation();mobBuzz();b.classList.add('on');setTimeout(()=>b.classList.remove('on'),140);
    if(b.dataset.p==='close'){if(openPanel)closePanels(false);}else if(b.dataset.p==='drop')mobKey('KeyQ');},{passive:false});
  try{MOB.more=localStorage.getItem('hmo_mobmore')==='1';}catch(e){}
  ui.addEventListener('touchstart',mobTouchStart,{passive:false});
  /* pikapalkki: napautus valitsee ruudun (kuten numeronäppäin, nostettaessa), pitkä painallus valitsee ja pudottaa yhden. Valinta vasta nostossa:
     valinta piirtää pikapalkin uudelleen, ja kesken kosketuksen poistunut ruutu ei saisi enää nostotapahtumaa. Paneelin ollessa auki repun omat toiminnot. */
  const hb=$('#hotbar');if(hb){let H=null;
    const hbEnd=e=>{const h=H;H=null;if(!h)return;clearTimeout(h.t);h.el.classList.remove('mbTap');if(!h.lg&&e&&e.type==='touchend'&&state==='play'){mobAudio();mobKey('Digit'+(h.i+1));}};
    hb.addEventListener('touchstart',e=>{if(!MOB.on||state!=='play')return;const sl=e.target.closest('.slot');if(!sl)return;
      const i=[...hb.querySelectorAll('.slot')].indexOf(sl);if(i<0)return;e.preventDefault();mobBuzz();sl.classList.add('mbTap');if(H)clearTimeout(H.t);
      H={i,el:sl,lg:false,t:setTimeout(()=>{if(!H||H.i!==i||state!=='play'||!inv[i])return;H.lg=true;mobBuzz(25);if(hotSel!==i)mobKey('Digit'+(i+1));mobKey(BIND.up);},MOB_LONG_T)};
      mobTgt(e.target,null,hbEnd);},{passive:false});
    document.addEventListener('touchend',e=>{if(H&&!e.touches.length)hbEnd(e);},true);document.addEventListener('touchcancel',e=>{if(H&&!e.touches.length)hbEnd(e);},true);
    hb.addEventListener('touchmove',e=>{if(MOB.on&&state==='play')e.preventDefault();},{passive:false});}
  /* tavoite ja tehtävä: napautus näyttää kuvauksen 6 s */
  for(const id of ['#goal','#quest']){const el=$(id);if(el)el.addEventListener('touchstart',e=>{if(!MOB.on||state!=='play')return;e.preventDefault();e.stopPropagation();mobBuzz();
    const o=!el.classList.contains('mobOpen');el.classList.toggle('mobOpen',o);clearTimeout(el._mobT);if(o)el._mobT=setTimeout(()=>el.classList.remove('mobOpen'),6000);},{passive:false});}
  /* minikartta: napautus avaa kartan */
  addEventListener('click',e=>{if(MOB.on&&e.target&&e.target.id==='mini'){e.stopPropagation();e.preventDefault();}},true);   // v3.51 minikartan napautus ei vaihda sen zoomia, vain avaa kartan
  const mi=$('#mini');if(mi)mi.addEventListener('touchstart',e=>{if(!MOB.on||state!=='play')return;e.preventDefault();e.stopPropagation();mobBuzz();mobKey(BIND.map);},{passive:false});
  mobMapTouch();
}
/* iso kartta: yhden sormen veto siirtää, nipistys zoomaa, kaksoisnapautus keskittää pelaajaan */
function mobMapTouch(){const c=$('#bigmap');if(!c)return;let A=null,lastTap=0;
  const pts=e=>[...e.touches].map(t=>[t.clientX,t.clientY]),dd=p=>Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);
  c.addEventListener('touchstart',e=>{if(!MOB.on)return;e.preventDefault();const p=pts(e);A={p,d:p.length>1?dd(p):0};
    if(p.length===1){const now=performance.now();if(now-lastTap<320){mapCX=P.pos.x;mapCZ=P.pos.z;lastTap=0;}else lastTap=now;}},{passive:false});
  c.addEventListener('touchmove',e=>{if(!MOB.on||!A)return;e.preventDefault();const p=pts(e),r=c.getBoundingClientRect(),v=mapView(),k=v.sw/r.width;
    if(p.length===1&&A.p.length===1){mapCX-=(p[0][0]-A.p[0][0])*k;mapCZ-=(p[0][1]-A.p[0][1])*k;}
    else if(p.length>1){const d=dd(p);if(A.d>0&&d>0)mapZ=clamp(mapZ*d/A.d,MAP_ZMIN,6);A.d=d;}
    A.p=p;},{passive:false});
  c.addEventListener('touchend',e=>{if(!MOB.on)return;const p=pts(e);A=p.length?{p,d:p.length>1?dd(p):0}:null;},{passive:true});}
/* kosketukset: napit, joystick (vasen osa), kameran veto / nipistys / napautus (muu alue) */
/* KORJAUS: kosketuksen liike- ja nostotapahtumat menevät aina kosketuksen alkukohteelle. Jos se poistuu sivulta (pikapalkki tai napin teksti
   piirretään uudelleen), tapahtumat eivät enää kulje ylemmäs → kuuntelijat kiinnitetään suoraan alkukohteeseen (muuten nappi jäisi pohjaan). */
function mobTgt(tg,mv,end){if(!tg||tg._mobL)return;tg._mobL=1;if(mv)tg.addEventListener('touchmove',mv,{passive:false});tg.addEventListener('touchend',end,{passive:false});tg.addEventListener('touchcancel',end,{passive:false});}
function mobTouchStart(e){if(!MOB.on)return;e.preventDefault();mobAudio();mobFs();mobTgt(e.target,mobTouchMove,mobTouchEnd);
  for(const t of e.changedTouches){
    if(MOB.photo&&mobPhotoZone(t.clientX,t.clientY)){mobPhotoSet(false);MOB.T[t.identifier]={k:'x'};continue;}   // v4.01 kuvaustilan poistuminen: kosketus vain palauttaa näkymän (ei nappia)
    const b=MOB.photo?null:mobBtnAt(t.clientX,t.clientY,t);
    if(b){const id=b.dataset.b,B=MOB_BY[id];if(!B)continue;const A=B[4];MOB.T[t.identifier]={k:'b',id,el:b,x:t.clientX,y:t.clientY,lg:false};b.classList.add('on');mobBuzz();
      if(A.down)A.down();if(A.long)MOB.T[t.identifier].lt=setTimeout(()=>{const T=MOB.T[t.identifier];if(T&&T.id===id){T.lg=true;mobBuzz(25);A.long();}},MOB_LONG_T);continue;}
    if(state!=='play')continue;
    const ur=MOB.ui.getBoundingClientRect(),lx=t.clientX-ur.left,ly=t.clientY-ur.top;   // #mobUI on turva-alueiden sisällä → paikat sen omissa koordinaateissa
    if(lx<ur.width*MOB_JOY_ZONE&&ly>ur.height*MOB_JOY_TOP&&MOB.T.joy==null){MOB.T[t.identifier]={k:'j',x0:t.clientX,y0:t.clientY,bx:t.clientX,by:t.clientY,rl:ur.left,rt:ur.top};MOB.T.joy=t.identifier;
      MOB.joy.classList.remove('home');MOB.joy.style.left=lx+'px';MOB.joy.style.top=ly+'px';MOB.joy.classList.add('on');mobJoySet(0,0);}
    else{MOB.T[t.identifier]={k:'l',x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY,t0:mobEvT(e),mv:0};mobPinchStart();}}}
/* v3.57 käyttäjä: "napit ylhäällä vaikea painaa". Sormen kosketus on alue, ei piste: ehdokkaiksi kaikki näkyvät napit, joiden reuna on sormen säteellä
   (MOB_HIT_R px, yläreunan napit MOB_HIT_RT), ja valitaan se, jonka keskipiste on lähimpänä (suhteessa napin kokoon) – välissä tai reunalla osuu silti lähimpään. */
const MOB_HIT_R=8,MOB_HIT_RT=14;
function mobBtnAt(x,y,t){let best=null,bd=1e9;const rr=Math.min(22,Math.max(0,(t&&t.radiusX)||0));
  for(const b of MOB.ui.querySelectorAll('.mb')){if(!b.offsetParent)continue;const r=b.getBoundingClientRect();if(r.width<2)continue;const R=Math.max(rr,b.closest('#mobTop')?MOB_HIT_RT:MOB_HIT_R);
    const dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom);if(dx>R||dy>R||Math.hypot(dx,dy)>R)continue;
    const d=Math.hypot((x-(r.left+r.right)/2)/r.width,(y-(r.top+r.bottom)/2)/r.height);if(d<bd){bd=d;best=b;}}
  return best;}
/* v3.52 kosketuksen aika tapahtuman omasta aikaleimasta (ei käsittelyhetkestä): hidas ruutu (nykäys, lataus) ei saa venyttää napautusta pitkäksi */
function mobEvT(e){const t=e&&e.timeStamp;return t>0&&t<performance.now()+1000?t:performance.now();}
function mobLookTouches(){const L=[];for(const id in MOB.T){const T=MOB.T[id];if(T&&T.k==='l')L.push(T);}return L;}
function mobPinchStart(){const L=mobLookTouches();MOB.pinch=L.length>=2?{d:Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y)}:null;if(MOB.pinch)for(const T of L)T.mv=99;}   // nipistys ei ole napautus
function mobTouchMove(e){if(!MOB.on||![...e.changedTouches].some(t=>MOB.T[t.identifier]))return;if(e.cancelable)e.preventDefault();
  for(const t of e.changedTouches){const T=MOB.T[t.identifier];if(!T)continue;
    if(T.k==='j'){let dx=t.clientX-T.x0,dy=t.clientY-T.y0;const d=Math.hypot(dx,dy),R=MOB_JOY_R;if(d>R){const fx=dx*(1-R/d)*MOB_JOY_FOLLOW,fy=dy*(1-R/d)*MOB_JOY_FOLLOW;T.x0+=fx;T.y0+=fy;if(Math.hypot(T.x0-T.bx,T.y0-T.by)>=MOB_RUN_EX*2*R)MOB.jrun=true;dx*=R/d;dy*=R/d;}   // pohja seuraa sormea vain vähän (v3.50); v4.07 pohjan siirtymä → juoksu
      else if(d<R*MOB_RUN_OFF){MOB.jrun=false;T.bx=T.x0;T.by=T.y0;}   // v4.09 uusi juoksu vaatii taas pohjan siirron tästä kohdasta
      MOB.joy.style.left=(T.x0-T.rl)+'px';MOB.joy.style.top=(T.y0-T.rt)+'px';mobJoySet(dx/R,dy/R);}
    else if(T.k==='l'){const dx=t.clientX-T.x,dy=t.clientY-T.y;T.x=t.clientX;T.y=t.clientY;T.mv=Math.max(T.mv,Math.hypot(t.clientX-T.x0,t.clientY-T.y0));
      if(!MOB.pinch&&T.mv>MOB_TAP_PX*.5)mobLook(dx,dy);}
    else if(T.k==='b'&&(T.id==='atk'||T.id==='sec')){const dx=t.clientX-T.x,dy=t.clientY-T.y;T.x=t.clientX;T.y=t.clientY;if(dx||dy)mobLook(dx,dy);}}   // hyökkäysnapista voi samalla kääntää kameraa (tähtäys)
  if(MOB.pinch){const L=mobLookTouches();if(L.length>=2){const d=Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y);if(state==='play'&&!P.subm)camDist=clamp(camDist-(d-MOB.pinch.d)*MOB_PINCH_K,2.2,10);MOB.pinch.d=d;}}}
function mobTouchEnd(e){if(!MOB.on||![...e.changedTouches].some(t=>MOB.T[t.identifier]))return;if(e.cancelable)e.preventDefault();   /* v4.91 keskeytynyttä kosketusta (touchcancel) ei voi estää: ennen virhe konsoliin */
  for(const t of e.changedTouches){const T=MOB.T[t.identifier];if(!T)continue;delete MOB.T[t.identifier];
    if(T.k==='j'){MOB.T.joy=null;MOB.jrun=false;MOB.joyRel=performance.now();MOB.joy.classList.remove('on');mobJoySet(0,0);}
    else if(T.k==='l'){if(e.type==='touchend'&&!MOB.pinch&&T.mv<MOB_TAP_PX&&mobEvT(e)-T.t0<MOB_TAP_T*1000)mobTapAct(t.clientX,t.clientY);}
    else if(T.k==='b'){const A=MOB_BY[T.id][4];T.el.classList.remove('on');clearTimeout(T.lt);if(A.up)A.up();if(A.tap&&!T.lg&&e.type==='touchend')A.tap();}}
  if(mobLookTouches().length<2)MOB.pinch=null;}
/* v4.01 käyttäjä: KUVAUSTILA (Lisää › Kuvaustila) – kaikki napit ja HUD piiloon (css html.mob.mobPhoto), kamera, nipistys ja joystick toimivat yhä,
   napautus maailmaan ei lyö eikä käytä. Kosketus yläpalkin nappien kohdalla (MOB_PHOTO_R px:n varalla, vaikka mitään ei näy) palauttaa näkymän. */
const MOB_PHOTO_R=24,MOB_PHOTO_TIP_T=2600;
function mobPhotoZone(x,y){const t=$('#mobTop');if(!t)return false;const r=t.getBoundingClientRect();if(r.width<2)return false;
  return x>=r.left-MOB_PHOTO_R&&x<=r.right+MOB_PHOTO_R&&y<=r.bottom+MOB_PHOTO_R;}
function mobPhotoSet(on){on=!!on&&MOB.on&&state==='play'&&!P.dead;if(!!MOB.photo===on)return;MOB.photo=on;
  if(on){for(const id in MOB.T){const T=MOB.T[id];if(T&&T.k==='b'){const A=MOB_BY[T.id][4];T.el.classList.remove('on');clearTimeout(T.lt);if(A.up)A.up();MOB.T[id]={k:'x'};}}   // painettu nappi vapautetaan
    MOB.jump=false;}
  document.documentElement.classList.toggle('mobPhoto',on);
  let tip=$('#mobPhotoTip');if(!tip){tip=document.createElement('div');tip.id='mobPhotoTip';tip.textContent='Kuvaustila · napauta yläreunaa palataksesi';document.body.appendChild(tip);}
  clearTimeout(MOB.photoT);tip.classList.toggle('on',on);if(on)MOB.photoT=setTimeout(()=>tip.classList.remove('on'),MOB_PHOTO_TIP_T);
  mobBuzz();}
function mobJoySet(x,y){MOB.jx=x;MOB.jy=y;if(MOB.knob)MOB.knob.style.transform=`translate(${x*MOB_JOY_R}px,${y*MOB_JOY_R}px)`;}
function mobLook(dx,dy){if(state!=='play')return;if(Math.abs(dx)>160||Math.abs(dy)>160)return;
  if(typeof HG!=='undefined'&&HG.on){fpUnhookMove(dx*1.6);return;}   // koukun irrotuksen minipeli
  const k=MOB_LOOK_K*(+SET.sens||1);camYaw-=dx*k;camPitch=clamp(camPitch+dy*k*(invertY?-1:1),-.6,1.25);}
/* napautus maailmaan: käänny kohti kosketuskohtaa ja käytä edessä olevaa (kuten E) tai tee päätoiminto (kuten hiiren vasen: lyö, kaada, rakenna) */
function mobTapAct(x,y){if(state!=='play'||P.dead||openPanel||SET.mobTap===false||MOB.photo)return;
  const f=(innerHeight/2)/Math.tan(camera.fov*Math.PI/360),ay=Math.atan((x-innerWidth/2)/f),ap=Math.atan((y-innerHeight/2)/f);
  /* v3.51 pehmeä kääntyminen kohteeseen (ei hyppäystä): lisäykset ruutu ruudulta → sormen veto samaan aikaan toimii yhä. Kesto kulman mukaan MOB_TURN_T. */
  const dy=(Math.abs(ay)<.75&&Math.abs(ap)<.6)?-ay:0,dp=dy?ap*.8:0,T=MOB_TURN_T[0]+Math.min(1,Math.hypot(dy,dp))*MOB_TURN_T[1],t0=performance.now(),tk=MOB.turnTk=(MOB.turnTk||0)+1;let e0=0;
  const ease=u=>1-Math.pow(1-u,3);
  const turn=()=>{if(tk!==MOB.turnTk||state!=='play')return;const u=Math.min(1,(performance.now()-t0)/(T*1000)),e=ease(u);camYaw+=(e-e0)*dy;camPitch=clamp(camPitch+(e-e0)*dp,-.6,1.25);e0=e;
    if(u<1){requestAnimationFrame(turn);return;}requestAnimationFrame(go);};
  let n=0;const go=()=>{if(tk!==MOB.turnTk)return;if(++n<3){requestAnimationFrame(go);return;}if(state!=='play'||openPanel)return;   // kaksi ruutua: kohde ja rakennushaamu päivittyvät uuteen suuntaan
    /* v3.52 rakennustilassa napautus rakentaa (kuten hiiren vasen), ei poimi lähellä olevaa; jousella napautus ei vedä (veto = lyöntinappi pohjassa) */
    const bld=typeof isBuilding==='function'&&isBuilding(),bow=(curWeapon()||{}).cat==='bow';
    if((lookTarget||P.sit)&&!bld){mobBuzz();mobKey(BIND.interact);return;}   // v3.94 istuessa napautus nousee (ei kehotetta)
    if(bow)return;
    mouseL=true;onPrimary();setTimeout(()=>{if(mouseL){mouseL=false;onPrimaryUp();}},140);};
  requestAnimationFrame(dy?turn:go);}
function mobReleaseAll(){for(const id in MOB.T){const T=MOB.T[id];if(T&&T.k==='b'){const A=MOB_BY[T.id][4];T.el.classList.remove('on');clearTimeout(T.lt);if(A.up)A.up();}}
  MOB.T={};MOB.pinch=null;mobJoySet(0,0);MOB.joyRel=performance.now();if(MOB.joy)MOB.joy.classList.remove('on');MOB.jump=false;}
/* koko näyttö + vaaka-asennon lukitus (vain käyttäjän kosketuksesta; iPhone ei tue → ohitetaan hiljaa) */
function mobFs(){if(MOB.ios||document.fullscreenElement||document.webkitFullscreenElement||performance.now()-MOB.fsT<4000||SET.mobFs===false)return;MOB.fsT=performance.now();
  try{const d=document.documentElement,r=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen?d.webkitRequestFullscreen():null;
    const lock=()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{});}catch(e){}};if(r&&r.then)r.then(lock).catch(()=>{});else lock();}catch(e){}}
/* joka ruutu (main.js frame): näkyvyys, pystyasento, lukitus */
function mobTick(){if(!MOB.on){if(MOB.photo)mobPhotoSet(false);if(MOB.ui&&!MOB.ui.hidden){MOB.ui.hidden=true;MOB.close.hidden=true;MOB.rot.hidden=true;}return;}
  if(!MOB.ui)mobBuild();
  const inGame=typeof started!=='undefined'&&started&&(state==='play'||state==='ui'||state==='paused'||state==='dead');
  const portrait=mobVH()>innerWidth*1.05;
  MOB.rot.hidden=!(inGame&&portrait);
  if(inGame&&portrait&&state==='play'&&!openPanel&&!P.dead){mobReleaseAll();pauseGame();}
  if(state==='play'||state==='ui')locked=true;
  const play=state==='play'&&!P.dead;
  if(MOB.photo&&(!play||openPanel))mobPhotoSet(false);   // v4.01 kuvaustila päättyy, kun peli ei ole käynnissä (tauko, paneeli, kuolema, pystyasento)
  if(MOB.ui.hidden===play)MOB.ui.hidden=!play;if(!play&&Object.keys(MOB.T).length)mobReleaseAll();
  MOB.close.hidden=!(state==='ui'&&openPanel);if(!MOB.close.hidden){const dr=$('#mbp_drop');if(dr)dr.hidden=!(openPanel==='inv'||openPanel==='chest');}
  if(state==='ui'){const n=performance.now();if(n-(MOB.panT||0)>250){MOB.panT=n;mobPanelFit();if(openPanel==='fish'&&MOB.fbK!==innerWidth+'|'+innerHeight&&typeof fbFit==='function')fbFit();}}
  if(!play)return;
  {const n=performance.now();if(n-(MOB.posT||0)>250){MOB.posT=n;mobMsgPos();mobHudPos();}}
  const w=equipped('weapon'),hammer=(curWeapon()||{}).cat==='hammer',bld=typeof isBuilding==='function'&&isBuilding();
  /* v3.97 käyttäjä: vasara kädessä Korjaa näkyy, kun tähtäin osoittaa vaurioitunutta osaa, ja Pura, kun se osoittaa rakennusosaa – myös ilman valittua
     rakennusta (kuten tietokoneen F/X). Muut rakennusnapit vain rakentaessa. */
  const rp=hammer&&typeof REP!=='undefined'&&!!REP.p,rl=hammer&&typeof REP!=='undefined'&&!!REP.look;
  const V={mobB:bld||rp||rl,mb_brot:bld,mb_bsnap:bld,mb_bvs:bld,mb_bup:bld,mb_bdn:bld,mb_brem:bld||rl,mb_brep:bld||rp,mobX:MOB.more,mobD:!!DEV&&MOB.more,mb_build:hammer,mb_book:invCount('kalakirja')>0,mb_chat:typeof NET!=='undefined'&&NET.mode!=='off',mb_plist:typeof NET!=='undefined'&&NET.mode!=='off',mb_dDn:!!P.flying,mb_dFish:!!DEV&&!!DEVF.fishFastOK,mb_drop:!bld,mb_insp:!hammer};
  for(const id in V)if(MOB.vis[id]!==V[id]){MOB.vis[id]=V[id];const el=document.getElementById(id);if(el)el.hidden=!V[id];
    if(id==='mobX'){$('#mb_more').classList.toggle('lit',MOB.more);try{localStorage.setItem('hmo_mobmore',MOB.more?'1':'0');}catch(e){}}}
  {const f=!!(DEV&&DEVF.fishFast);if(MOB.ffLit!==f){MOB.ffLit=f;const b=$('#mb_dFish');if(b)b.classList.toggle('lit',f);}}
  const cw=curWeapon()||{},sc=cw.cat,wid=String(w&&w.id||'');
  const lab=sc==='bow'?['bow','Jousi']:sc==='hammer'?['hammer','Rakenna']:sc==='rod'?(typeof FS!=='undefined'&&(FS.st==='wait'||FS.st==='bite')&&!FS.spin?['rod','Vastaisku']:typeof FS!=='undefined'&&FS.st==='pull'&&FS.rod&&FS.rod.reel?['rod','Kelaa']:['rod','Onki']):sc==='fish'?['fish','Kala']:sc==='shovel'?['pick','Kaiva']:
    /kirves/.test(wid)?['axe','Kaada']:/hakku/.test(wid)?['pick','Hakkaa']:['sword','Lyö'];
  {const lk=lab[0]+lab[1];if(MOB.vis.atkL!==lk){MOB.vis.atkL=lk;$('#mb_atk').innerHTML=`<i>${mobSvg(lab[0])}</i><s>${lab[1]}</s>`;}}
  const sh=!!equipped('shield'),sl=sc==='hammer'?['list','Valitse']:sc==='fish'?['eat','Syö']:sc==='shovel'?['path','Polku']:sh?['shield','Torju']:['half','Toinen'];
  if(MOB.vis.secL!==sl[0]){MOB.vis.secL=sl[0];$('#mb_sec').innerHTML=`<i>${mobSvg(sl[0])}</i><s>${sl[1]}</s>`;}
  /* v3.92 jousi kädessä ja kyykyssä: tähtäimen tyyli- ja vilkkumisnapit (nimi = nykyinen tyyli, vilkkuminen palaa) */
  {const bw=sc==='bow'&&!bld&&typeof bowCrouch==='function'&&bowCrouch(),k=bw?AIM_ST[aimSt]+(aimBlink?1:0):'';if(MOB.vis.aimW!==k){MOB.vis.aimW=k;const gw=$('#mobW');if(gw)gw.hidden=!bw;
    if(bw){$('#mb_aimS').innerHTML=`<i>${mobSvg('aim')}</i><s>${AIM_ST[aimSt]}</s>`;$('#mb_aimB').classList.toggle('lit',!!aimBlink);}}}
  const rc=(MOB.run?1:0)+(MOB.crouch?2:0);if(MOB.vis.rc!==rc){MOB.vis.rc=rc;$('#mb_run').classList.toggle('lit',MOB.run);$('#mb_crouch').classList.toggle('lit',MOB.crouch);}
  mobHitTick();

  /* iPhone Safarissa kerran vinkki kotinäytöstä (siellä ei ole koko näytön tilaa – kotinäytöltä avattuna peli on ilman selainpalkkeja) */
  if(MOB.ios&&!MOB.pwa&&!MOB.iosTip&&playTime>25&&!ntBusy()){MOB.iosTip=1;try{if(!localStorage.getItem('hmo_iostip')){localStorage.setItem('hmo_iostip','1');msg('Vinkki: Jaa › Lisää Koti-valikkoon = koko näyttö.');}}catch(e){}}
  /* joystick takaisin lepopaikkaan, kun siihen ei ole koskettu 2 s (pehmeä liuku, css .home) */
  if(MOB.T.joy==null&&MOB.joy.style.left&&performance.now()-(MOB.joyRel||0)>MOB_JOY_HOME_T){MOB.joy.classList.add('home');MOB.joy.style.left='';MOB.joy.style.top='';}   // asettelun luku 4×/s (ei joka ruudussa)
}
/* v3.52 avoin paneeli ei saa jäädä vasemman reunan Sulje/Pudota-nappien alle: siirretään oikealle (css translate), ja jos tila ei riitä, pienennetään (scale).
   Reppu siirtyy jo omalla tavallaan (fitInv --invX). Arvot lasketaan ilman aiempaa siirtoa (_mobDx/_mobS). */
function mobPanelFit(){const cl=MOB.close&&!MOB.close.hidden?MOB.close.getBoundingClientRect():null;
  for(const el of document.querySelectorAll('.panel')){if(el.id==='inv')continue;const vis=!el.hidden&&el.offsetWidth>0;
    if(!vis||!cl){if(el._mobDx||el._mobS){el.style.translate='';el.style.scale='';el.style.transformOrigin='';el._mobDx=0;el._mobS=0;}continue;}
    const r=el.getBoundingClientRect(),s0=el._mobS||1,w=r.width/s0,l=r.left-(el._mobDx||0),A=mobArea(),xr=innerWidth-A.s.r-6,xl=cl.right+8;
    let dx=Math.max(0,xl-l),s=1;if(l+dx+w>xr){s=Math.max(.6,(xr-xl)/w);dx=xl-l;}
    if(Math.abs(dx-(el._mobDx||0))<1&&Math.abs(s-(el._mobS||1))<.005)continue;el._mobDx=dx;el._mobS=s<1?s:0;
    el.style.translate=dx?dx.toFixed(0)+'px 0':'';el.style.scale=s<1?s.toFixed(3):'';el.style.transformOrigin=s<1?'left center':'';}}
/* vasen sarake: tavoite → paino + taso (yhtenä ruutuna) → tilavaikutukset; kaikki #hud:n sisällä, joten offset-arvot ovat samassa mittakaavassa */
function mobHudPos(){const g=$('#goal'),w=$('#weight'),l=$('#lvlbox'),st=$('#status'),hh=$('#hudHint');if(!g||!w||!l)return;
  const hb=hh&&hh.offsetHeight&&!hh.classList.contains('below')?hh.offsetTop+hh.offsetHeight:0;   // v3.57 piilotetun tavoitteen ohje ei saa jäädä painolaatikon alle
  const y0=Math.max(g.offsetHeight?g.offsetTop+g.offsetHeight:6,hb)+6,y1=y0+(w.offsetHeight||20),y2=y1+(l.offsetHeight||20)+6,k=y0+'|'+y1+'|'+y2;
  if(MOB.hudP===k)return;MOB.hudP=k;w.style.top=y0+'px';l.style.top=y1+'px';if(st)st.style.top=y2+'px';}
/* viestit yläreunan nappien alle (Lisää-rivi, DEV ja rakentaminen vaihtavat korkeutta); #msgs on skaalattu (zoom), joten px muunnetaan sen omaan mittakaavaan */
const MOB_BB_GAP=1;   // v3.96 pomopalkin rako yläreunan nappeihin (px)
function mobMsgPos(){const m=$('#msgs'),t=$('#mobTop');if(!m||!t)return;let b=t.getBoundingClientRect().bottom;
  /* v3.52 pomopalkki yläreunan nappien alle (muuten Reppu/Lisää/Valikko jäävät sen alle), viestit sen alle */
  const bb=$('#bossbar');if(bb&&bb.offsetWidth>0){const q=bb.getBoundingClientRect(),zb=q.width/bb.offsetWidth||1,v=Math.round((b+MOB_BB_GAP)/zb);if(bb._mobTop!==v){bb._mobTop=v;bb.style.top=v+'px';}if(!bb.hidden&&getComputedStyle(bb).display!=='none')b=Math.max(b,bb.getBoundingClientRect().bottom);}
  const r=m.getBoundingClientRect(),z=m.offsetWidth>0?r.width/m.offsetWidth:(MOB.msgZ||1);MOB.msgZ=z;
  const v=Math.round((b+6)/z);if(v!==MOB.msgT){MOB.msgT=v;m.style.top=v+'px';}}
/* repussa ja arkussa (v3.50 käyttäjä): napauta pinoa (valinta) ja PIDÄ POHJASSA KOHDERUUTUA → puolet pinosta siirtyy sinne. Pidä pohjassa valittua
   ruutua itseään → puolet ensimmäiseen tyhjään ruutuun. Ilman valintaa pitkä painallus valitsee puolikkaan (kuten hiiren oikea). Pidon aikana ruutu täyttyy (mbHold). */
let mobSlotH=null;
function mobSlotDone(){selSlot=-1;selHalf=false;chestSel=null;invDirty=true;updateGear();}
function mobSlotLong(g,i){const a=uxArr(g)[i],cs=curSel();
  if(cs&&!(cs.g===g&&cs.i===i)){const sa=uxArr(cs.g),s0=sa[cs.i];if(!s0)return false;const n0=s0.n;
    moveHalf(sa,cs.i,uxArr(g),i);if(sa[cs.i]!==s0||s0.n!==n0)mobSlotDone();uxRerender();if(typeof updGhost==='function')updGhost();return true;}   // eri esine kohteessa → ilmoitus, valinta säilyy
  if(cs){if(!a||a.n<2)return false;if(splitIn(uxArr(g),i))mobSlotDone();uxRerender();return true;}
  if(!a||a.n<2)return false;selectFor(g,i,true);uxRerender();if(typeof updGhost==='function')updGhost();return true;}
document.addEventListener('touchstart',e=>{if(!MOB.on||state!=='ui'||e.touches.length>1)return;const sl=e.target.closest&&e.target.closest('.panel .slot[data-g]');if(!sl)return;
  const g=sl.dataset.g,i=+sl.dataset.i,t=e.touches[0];if(mobSlotH){clearTimeout(mobSlotH.t);mobSlotH.el.classList.remove('mbHold');}
  const cs=curSel(),can=cs?(cs.g!==g||cs.i!==i||(uxArr(g)[i]||{}).n>1):(uxArr(g)[i]||{}).n>1;if(can)sl.classList.add('mbHold');
  const H=mobSlotH={x:t.clientX,y:t.clientY,lg:false,el:sl,t:setTimeout(()=>{if(mobSlotH!==H)return;sl.classList.remove('mbHold');if(mobSlotLong(g,i)){H.lg=true;mobBuzz(25);}},MOB_LONG_T)};
  const end=ev=>{sl.classList.remove('mbHold');if(mobSlotH!==H)return;clearTimeout(H.t);mobSlotH=null;if(H.lg&&ev.cancelable)ev.preventDefault();};   // pitkän painalluksen jälkeen ei napsautusta
  e.target.addEventListener('touchend',end,{passive:false,once:true});e.target.addEventListener('touchcancel',end,{once:true});
  if(!MOB.invTip&&openPanel==='inv'){MOB.invTip=1;try{if(!localStorage.getItem('hmo_mobinvtip')){localStorage.setItem('hmo_mobinvtip','1');msg('Vinkki: pidä kohderuutua pohjassa = puolet pinosta.');}}catch(_){}}},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(mobSlotH&&e.touches.length&&Math.hypot(e.touches[0].clientX-mobSlotH.x,e.touches[0].clientY-mobSlotH.y)>10){clearTimeout(mobSlotH.t);mobSlotH.el.classList.remove('mbHold');mobSlotH=null;}},{capture:true,passive:true});
/* v3.92 käyttäjä: RAAHAUS SORMELLA repussa ja arkussa – pino seuraa sormea (#ghostIt) ja siirtyy ruutuun, jonka päällä sormi nostetaan
   (sama sääntö kuin hiirellä, ui.js slotDragDrop: pino/vaihto, pikapalkki, paneelin ulkopuolelle = pudotus). Raahaus siirtää AINA koko pinon:
   liike yli MOB_DRAG_PX peruu puolituksen ajastimen, ja jos pito ehti jo valita puolikkaan, raahaus palauttaa koko pinon. Kun toinen pino on
   valittuna, ruutu on kohde (napautus/pito kuten ennen), ei raahausta. */
const MOB_DRAG_PX=10;
function mobDragHover(x,y){const t=x==null?null:document.elementFromPoint(x,y),sl=t&&t.closest&&t.closest('.slot[data-g]');if(MOB.dragTgt&&MOB.dragTgt!==sl)MOB.dragTgt.classList.remove('tgt');MOB.dragTgt=null;
  const D=MOB.sd;if(!sl||!D)return;const h=slotHint(D.g,D.i,sl.dataset.g,+sl.dataset.i,false);if(!h)return;sl.dataset.hint=h;sl.classList.add('tgt');MOB.dragTgt=sl;}
document.addEventListener('touchstart',e=>{if(MOB.sd&&MOB.sd.on)return;MOB.sd=null;if(!MOB.on||state!=='ui'||e.touches.length>1)return;const sl=e.target.closest&&e.target.closest('.panel .slot[data-g]');if(!sl)return;
  const g=sl.dataset.g,i=+sl.dataset.i,cs=curSel();if(!uxArr(g)[i]||(cs&&!(cs.g===g&&cs.i===i)))return;const t=e.touches[0];MOB.sd={g,i,x:t.clientX,y:t.clientY,on:false,id:t.identifier,el:sl};
  /* kuuntelijat kosketettuun elementtiin: jos reppu piirretään uudelleen kesken vedon, irrotettu elementti saa yhä tapahtumat (dokumentti ei) */
  const tg=e.target;tg.addEventListener('touchmove',mobDragMove,{passive:false});const fin=ev=>{tg.removeEventListener('touchmove',mobDragMove);tg.removeEventListener('touchend',fin);tg.removeEventListener('touchcancel',fin);mobDragEnd(ev);};
  tg.addEventListener('touchend',fin,{passive:false});tg.addEventListener('touchcancel',fin,{passive:false});},{capture:true,passive:true});
function mobDragMove(e){const D=MOB.sd;if(!D||!MOB.on)return;const t=[...e.touches].find(q=>q.identifier===D.id);if(!t)return;
  if(!D.on){if(Math.hypot(t.clientX-D.x,t.clientY-D.y)<=MOB_DRAG_PX)return;if(state!=='ui'||!uxArr(D.g)[D.i]){MOB.sd=null;return;}
    D.on=true;if(mobSlotH){clearTimeout(mobSlotH.t);mobSlotH.el.classList.remove('mbHold');mobSlotH=null;}   /* ei puolitusta raahatessa */
    slotDrag={g:D.g,i:D.i,x:D.x,y:D.y,on:true,half:false};selectFor(D.g,D.i,false);D.el.classList.add('mbDrag');mobBuzz();}   /* ei uudelleenpiirtoa vedon aikana */
  if(e.cancelable)e.preventDefault();mouseXY=[t.clientX,t.clientY];updGhost();mobDragHover(t.clientX,t.clientY);}
function mobDragEnd(e){const D=MOB.sd;MOB.sd=null;if(!D||!D.on)return;D.el.classList.remove('mbDrag');const t=[...e.changedTouches].find(q=>q.identifier===D.id)||e.changedTouches[0];
  if(e.cancelable)e.preventDefault();slotDrag=null;dragEat=true;setTimeout(()=>{dragEat=false;},300);mobDragHover(null);
  if(e.type==='touchcancel'||!t||state!=='ui'){uxRerender();updGhost();return;}slotDragDrop({g:D.g,i:D.i,half:false},t.clientX,t.clientY,false);}
/* selaimen omat eleet pois mobiilissa: sivun zoomaus (nipistys, iOS gesture), useamman sormen veto valikoissa */
addEventListener('gesturestart',e=>{if(MOB.on)e.preventDefault();},{passive:false});
addEventListener('gesturechange',e=>{if(MOB.on)e.preventDefault();},{passive:false});
document.addEventListener('touchmove',e=>{if(MOB.on&&e.touches.length>1&&!(e.target.closest&&e.target.closest('#mobUI,#bigmap')))e.preventDefault();},{passive:false});
addEventListener('resize',()=>{if(typeof SET!=='undefined')mobApply();});
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{if(typeof SET!=='undefined')setTimeout(mobApply,120);});   // v3.50 koko näytön tila → sovitus uudelleen
addEventListener('orientationchange',()=>setTimeout(()=>{mobApply();if(typeof hudScaleApply==='function')hudScaleApply();},250));
mobApply();
