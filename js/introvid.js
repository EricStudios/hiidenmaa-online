'use strict';
/* Hiidenmaa Online – introvid.js (v4.91): ALKUVIDEO ennen uuden maailman latausruutua (käyttäjä 29.12.).
   SÄÄNTÖ: koko pelin ensimmäinen maailma → video katsotaan loppuun (ei ohitusta); jokainen seuraava uusi maailma → sama video, jonka mikä tahansa
   näppäin, napsautus tai napautus ohittaa. Vasta videon jälkeen maailma luodaan (ivWorld(go): main.js renderWorlds, netmenu.js nmBind), joten kesken
   suljettu video ei jätä tyhjää maailmaa listalle. Vanhan maailman jatkaminen, tuonti ja liittyminen eivät näytä videota.
   Video ei saa koskaan estää pelaamista: tuntematon muoto, puuttuva tiedosto tai katkennut yhteys → seuraava lähde → peli jatkuu (ivGive).
   Tiedostot video/: avaus-1080.webm (VP9 + Opus, tietokone), avaus-720.mp4 (H.264 + AAC, puhelin ja Safari). Uusi versio → nosta IV_V. */
const IV_V=1,IV_SRC={hd:[`video/avaus-1080.webm?v=${IV_V}`,'video/webm; codecs="vp9, opus"'],sd:[`video/avaus-720.mp4?v=${IV_V}`,'video/mp4; codecs="avc1.640028, mp4a.40.2"']};
const IV_LS='hmo_alkuvideo',IV_ARM=.7,IV_SPIN=1.2,IV_LOWER=7,IV_GIVE=25,IV_OUT=.6,IV_VOL=.8;   /* s: painallus kelpaa ohitukseen / latausrengas / kevyempään versioon / luovutus / häivytys; perustaso */
const IV={on:false,el:null,box:null,src:[],i:0,first:false,done:null,t0:0,adv:0,last:0,tap:false,fin:false,tm:0,g:null,warm:null,n:0};
function ivSeen(){try{return localStorage.getItem(IV_LS)==='1';}catch(e){return false;}}
/* ensimmäinen maailma koko pelissä: videota ei ole nähty eikä kummallakaan listalla ole maailmoja */
function ivFirst(){return !ivSeen()&&!listMeta('sp').some(Boolean)&&!listMeta('mp').some(Boolean);}
function ivList(){const v=document.createElement('video'),ok=s=>{try{return !!v.canPlayType(s[1]);}catch(e){return false;}},ap=/iP(hone|ad|od)|Macintosh.*Version\/[\d.]+.*Safari/.test(navigator.userAgent),
    c=navigator.connection||{},light=(typeof MOB!=='undefined'&&MOB.on)||ap||!!c.saveData||/2g|3g/.test(c.effectiveType||''),L=light?[IV_SRC.sd,IV_SRC.hd]:[IV_SRC.hd,IV_SRC.sd],k=L.filter(ok);return k.length?k:L;}
function ivVideo(){const el=document.createElement('video');el.playsInline=true;el.setAttribute('playsinline','');el.setAttribute('webkit-playsinline','');el.preload='auto';el.controls=false;el.disablePictureInPicture=true;el.setAttribute('disableremoteplayback','');return el;}
/* uuden maailman ikkuna auki → video alkaa latautua valmiiksi (sama soitin käytetään) */
function ivWarm(){if(IV.on||IV.warm)return;const L=ivList();if(!L.length)return;const el=ivVideo();el.src=L[0][0];IV.warm={el,src:L};}
function ivCool(){const w=IV.warm;IV.warm=null;if(w)try{w.el.removeAttribute('src');w.el.load();}catch(e){}}
function ivTime(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function ivHint(t,ms){const h=IV.box&&IV.box.querySelector('.ivHint');if(!h)return;h.textContent=t;h.classList.add('on');clearTimeout(IV.ht);if(ms)IV.ht=setTimeout(()=>h.classList.remove('on'),ms);}
function ivSpin(on){const s=IV.box&&IV.box.querySelector('.ivSpin');if(s)s.classList.toggle('on',on);}
/* äänet: sama pääsolmu kuin musiikilla (mykistys toimii); muut äänet hiljenevät videon ajaksi. Ilman WebAudiota tavallinen äänenvoimakkuus. */
function ivVol(){if(SET.sound===false)return 0;const m=SET.musicOn===false?0:+(SET.musicVol??1),s=SET.sfxOn===false?0:+(SET.plVol??1);return clamp((+(SET.volMaster??1))*Math.max(m,s*.8)*IV_VOL,0,1);}
function ivAudio(el){const a=window.__AC;IV.g=null;el.muted=false;try{if(a&&a.state!=='running'&&a.resume)a.resume();}catch(e){}
  if(a&&a.state==='running'&&window.__acOut&&!el.__plain){try{const s=el.__s||(el.__s=a.createMediaElementSource(el)),g=a.createGain();try{s.disconnect();}catch(e){}g.gain.value=ivVol();s.connect(g);g.connect(window.__acOut(a));IV.g=g;el.volume=1;return;}catch(e){}}
  try{el.volume=ivVol();}catch(e){}if(!ivVol())el.muted=true;}
function ivDuck(k,d){const a=window.__AC;if(!a||!window.__acSfx)return;try{const g=window.__acSfx(a).gain,t=a.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(k,t+d);}catch(e){}}
/* v4.91 pystyasennon ilmoitus (boot.js PORT) on videon päällä: video odottaa, kunnes puhelin on vaakana tai pelaaja jatkaa silti */
function ivHeld(){const r=window.__rot;return !!(r&&r.port&&r.port.on);}
function ivPlayTry(){const el=IV.el;if(!el||IV.fin||ivHeld())return;let p;try{p=el.play();}catch(e){ivNext(false);return;}
  if(p&&p.then)p.then(()=>{IV.tap=false;},e=>{if(IV.el!==el||IV.fin)return;if(e&&e.name==='NotAllowedError'){IV.tap=true;ivSpin(false);ivHint(MOB.on?'Napauta ruutua':'Napsauta ruutua');}else if(e&&e.name!=='AbortError')ivNext(false);});}
function ivLoad(at){const s=IV.src[IV.i];if(!s){ivGive();return;}const old=IV.el;let el=IV.i===0&&IV.warm&&IV.warm.el||null;IV.warm=null;if(!el){el=ivVideo();el.src=s[0];}
  if(old){try{old.onerror=old.onended=null;old.pause();old.removeAttribute('src');old.load();old.remove();}catch(e){}}
  IV.el=el;IV.adv=performance.now();IV.last=at||0;IV.stall=0;el.onerror=()=>{if(IV.el===el)ivNext(false);};el.onended=()=>{if(IV.el===el)ivEnd('loppu');};
  if(at>1)el.addEventListener('loadedmetadata',()=>{try{el.currentTime=at;}catch(e){}},{once:true});
  IV.box.insertBefore(el,IV.box.firstChild);if(el.error){ivNext(false);return;}ivAudio(el);ivPlayTry();}
/* seuraava lähde (keep = jatka samasta kohdasta); jos vaihtoehtoja ei ole → peli jatkuu ilman videota */
function ivNext(keep){if(IV.fin)return;const at=keep&&IV.el?IV.el.currentTime||0:0;IV.i++;if(IV.i>=IV.src.length){ivGive();return;}ivLoad(at);}
function ivGive(){ivEnd('virhe');}
function ivTick(){if(!IV.on||IV.fin)return;const el=IV.el,n=performance.now();if(!el)return;if(document.hidden||IV.tap){IV.adv=n;return;}
  if(ivHeld()){if(!el.paused)el.pause();IV.held=true;IV.adv=n;return;}if(IV.held){IV.held=false;IV.adv=n;ivPlayTry();}
  const t=el.currentTime||0;if(Math.abs(t-IV.last)>.01){IV.adv=n;IV.last=t;ivSpin(false);if(!IV.shown){IV.shown=true;IV.box.classList.add('play');if(!IV.first)ivHint(MOB.on?'Ohita napauttamalla':'Ohita painamalla mitä tahansa',6000);}}
  const w=(n-IV.adv)/1000;if(w>IV_SPIN)ivSpin(true);
  if(el.duration>0&&t>=el.duration-.04){ivEnd('loppu');return;}
  if(el.paused&&w>1&&!el.ended)ivPlayTry();
  if(w>IV_LOWER&&IV.i<IV.src.length-1&&IV.src[IV.i]===IV_SRC.hd)ivNext(true);else if(w>IV_GIVE)ivGive();}
function ivVis(){if(!IV.on||IV.fin||!IV.el)return;if(document.hidden){try{IV.el.pause();}catch(e){}}else{IV.adv=performance.now();try{const a=window.__AC;if(a&&a.state!=='running'&&a.resume)a.resume();}catch(e){}ivPlayTry();}}
/* järjestelmänäppäimet (äänenvoimakkuus, F11, Alt+Tab …) toimivat normaalisti eivätkä ohita */
const IV_SYS=/^(F\d+|Audio|Media|Volume|Brightness|Launch|Browser|Meta|OS|Alt|Control|PrintScreen|Power|Sleep|Unidentified)/;
function ivInput(e){if(!IV.on)return;if(e.target&&e.target.closest&&e.target.closest('#portHint,#fitHint'))return;   /* niiden napit toimivat */
  const key=e.type==='keydown'||e.type==='keyup',sys=key&&(IV_SYS.test(e.key||'')||e.ctrlKey||e.metaKey||e.altKey);if(sys)return;
  e.stopImmediatePropagation();if(e.cancelable&&e.type!=='touchstart'&&e.type!=='touchend')e.preventDefault();if(IV.fin||(e.type==='keydown'&&e.repeat))return;
  if(IV.tap){if(e.type==='touchend'||e.type==='pointerup'||e.type==='mousedown'||e.type==='keydown'){IV.tap=false;IV.adv=performance.now();const h=IV.box.querySelector('.ivHint');if(h)h.classList.remove('on');ivAudio(IV.el);ivPlayTry();}return;}
  if(e.type!=='keydown'&&e.type!=='pointerdown')return;if(performance.now()-IV.t0<IV_ARM*1000)return;
  if(IV.first){const el=IV.el;if(el&&el.duration>0)ivHint('Alkutarina · '+ivTime(el.duration-el.currentTime)+' jäljellä',2200);return;}
  ivEnd('ohitus');}
const IV_EV=['keydown','keyup','pointerdown','pointerup','mousedown','mouseup','click','dblclick','touchstart','touchend','wheel','contextmenu'];
function ivStart(first,done){if(IV.on)return false;const L=IV.warm?IV.warm.src:ivList();Object.assign(IV,{on:true,first:!!first,done,src:L,i:0,t0:performance.now(),fin:false,tap:false,shown:false,el:null,why:'',n:IV.n+1});
  const b=document.createElement('div');b.id='introVid';b.setAttribute('role','dialog');b.setAttribute('aria-label','Alkutarina');b.innerHTML='<i class="ivSpin" aria-hidden="true"></i><div class="ivHint" role="status"></div>';document.body.appendChild(b);IV.box=b;
  for(const t of IV_EV)addEventListener(t,ivInput,{capture:true,passive:false});document.addEventListener('visibilitychange',ivVis);
  try{if(window.__mus)window.__mus.stop(.8);}catch(e){}ivDuck(0,.5);if(typeof releaseLock==='function')releaseLock();
  requestAnimationFrame(()=>b.classList.add('on'));IV.tm=setInterval(ivTick,200);ivLoad(0);return true;}
function ivEnd(why){if(!IV.on||IV.fin)return;IV.fin=true;IV.why=why;clearInterval(IV.tm);clearTimeout(IV.ht);if(why!=='virhe')try{localStorage.setItem(IV_LS,'1');}catch(e){}
  const el=IV.el,a=window.__AC,D=why==='ohitus'?IV_OUT:.15;if(IV.box)IV.box.classList.add('dark');if(IV.g&&a)try{const t=a.currentTime;IV.g.gain.setValueAtTime(IV.g.gain.value,t);IV.g.gain.linearRampToValueAtTime(0,t+D);}catch(e){}
  setTimeout(()=>{const b=IV.box,fn=IV.done;for(const t of IV_EV)removeEventListener(t,ivInput,true);document.removeEventListener('visibilitychange',ivVis);
    if(el){try{el.onerror=el.onended=null;el.pause();if(el.__s)el.__s.disconnect();el.removeAttribute('src');el.load();el.remove();}catch(e){}}
    IV.on=false;IV.el=IV.box=IV.done=IV.g=null;ivDuck(1,1);if(typeof keysClear==='function')keysClear();try{if(fn)fn();}finally{
      if(b){const off=()=>{b.classList.add('gone');setTimeout(()=>b.remove(),600);};if(typeof reloading!=='undefined'&&reloading)setTimeout(off,6000);else setTimeout(off,120);}}},D*1000+60);}
/* UUDEN MAAILMAN LUONTI kulkee aina tästä: video → go() (luo maailman ja avaa latausruudun). Isännän huone suljetaan ja vieras irrotetaan ennen videota. */
function ivWorld(go){if(IV.on)return false;const f=ivFirst();if(started&&typeof NET!=='undefined'){if(NET.mode==='guest'){netGuestEnd('',true,true);started=false;}else{if(!netDirty())saveGame(true);if(NET.mode==='host')netStop('','world');}}
  return ivStart(f,go);}
