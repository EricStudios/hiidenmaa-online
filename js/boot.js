'use strict';
/* v1.60: käynnistysjärjestys. Ensin aloitusjakso (studio → HIIDENMAA → varoitus) ja suorituskykytesti omassa kevyessä 3D-näkymässään,
   vasta sitten latausnäyttö ja pelin skriptit. Ennen jakso pyöri pelin latauksen päällä, jolloin häivytykset pätkivät. Pelin skriptit
   esiladataan taustalla (<link rel=preload>) ja ajetaan yksi kerrallaan pienellä tauolla, jotta riimut ehtivät syttyä näkyvästi.
   Välilyönti, Enter tai napsautus ohittaa koko jakson (ja testin) ja vie suoraan latausnäyttöön. */
window.__BJV='4.93';
(function(){
  var Q=location.search,wd=!!navigator.webdriver;
  function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  /* v4.93 PALUU KAATUMISEN JÄLKEEN (js/muisti.js, KORJAUKSET 390): peli kirjoittaa pelatessa merkin hmo_run, ja tavallinen sulkeminen pyyhkii sen. Jos merkki on jäljellä samassa välilehdessä,
     selain sulki sivun kesken pelin → sama maailma aukeaa heti (hmo_pending, sama polku kuin kartan vaihto). Kolmas kaatuminen 10 minuutissa → valikkoon, ettei synny silmukkaa. */
  window.__crash=null;window.__crashQ=0;
  (function(){var r=null,same=false,now=Date.now(),S=sessionStorage,L=localStorage;try{r=JSON.parse(L.getItem('hmo_run')||'null');same=S.getItem('hmo_play')==='1';L.removeItem('hmo_run');S.removeItem('hmo_play');
      if(!r||typeof r!=='object'||S.getItem('hmo_pending'))return;var age=now-(+r.t||0);if(!(age>=0&&age<(r.v?6e5:18e5)))return;if(!same){if(r.v)window.__crashQ=1;return;}
      var c=[];if(r.v){try{c=JSON.parse(L.getItem('hmo_crash')||'[]').filter(function(t){return now-t<6e5;});}catch(e){c=[];}c.push(now);L.setItem('hmo_crash',JSON.stringify(c));}
      var C=window.__crash={v:r.v?1:0,n:c.length,back:false,lite:false};if(c.length>2)return;
      if(r.m==='guest'){if(S.getItem('hmo_netjoin')){S.setItem('hmo_pending','net');C.back=true;}else window.__crash=r.v?C:null;return;}
      var d=/^hmo_/.test(r.k)?L.getItem(r.k):null,s=d?JSON.parse(d):null;if(!s||typeof s!=='object')return;
      L.setItem('hmo_map',String(s.mapId||0));L.setItem('hmo_seed',String(s.seed|0));S.setItem('hmo_cur',String(r.s));S.setItem('hmo_list',r.l==='mp'?'mp':'sp');S.setItem('hmo_data',d);S.setItem('hmo_pending','load');C.back=true;}catch(e){}})();
  var pend=false;try{pend=!!sessionStorage.getItem('hmo_pending');}catch(e){}
  /* v3.50 MOBIILI jo käynnistyksessä (sama tunnistus kuin mobile.js mobDetect + asetukset Mobiiliversio ja iPhone-sovitus): html.mobB = puhelimen
     aloitusjakso ja aloitusnappi, html.iosB = iPhone. Tietokoneella tämä ei tee mitään. */
  var MB=(function(){var st={},ua=navigator.userAgent||'',det=false;try{st=JSON.parse(localStorage.getItem('hmo_set')||'{}')||{};}catch(e){}
    try{var touch=(navigator.maxTouchPoints||0)>0||'ontouchstart' in window,coarse=matchMedia('(pointer:coarse)').matches,
      phoneUA=/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(ua),ipad=/Macintosh/.test(ua)&&(navigator.maxTouchPoints||0)>1,
      small=Math.min(screen.width||9999,screen.height||9999)<=820;det=touch&&coarse&&(phoneUA||ipad||small);}catch(e){}
    var m=st.mobile||'auto',on=m==='on'||(m==='auto'&&det),io=st.mobIos||'auto',ios=on&&(io==='on'||(io==='auto'&&/iPhone|iPod/.test(ua)));
    return {on:on,ios:ios};})();
  if(/^https?:/.test(location.protocol))try{var mf=document.createElement('link');mf.rel='manifest';mf.href=MB.on?'manifest.webmanifest':'manifest-pc.webmanifest';document.head.appendChild(mf);}catch(e){}   /* v3.50 kotinäyttö: koko näyttö + vaaka (Android); v4.24 tietokone: oma manifest (ikkuna, ei suunnan lukitusta) → asennettavissa sovellukseksi, jolloin Poistu sulkee ikkunan */    // v3.50 kotinäyttö: koko näyttö + vaaka (Android)
  /* v4.24 käyttäjä: sovellukseksi asennus (Chrome/Edge). Kehote talteen; tietokoneella oma nappi sulkuruudussa (main.js quitGame), puhelimessa selaimen oma ilmoitus ennallaan. */
  window.__inst=null;try{addEventListener('beforeinstallprompt',function(e){if(!MB.on)e.preventDefault();window.__inst=e;});addEventListener('appinstalled',function(){window.__inst=null;});}catch(e){}
  window.__mobB=MB;if(MB.on)document.documentElement.classList.add('mobB');if(MB.ios)document.documentElement.classList.add('iosB');
  /* v3.60 käyttäjä 10.12.: PAKOTETTU VAAKA mobiiliversiossa. Pystyssä (tai iPhonen pystylukituksella) koko sivu piirretään 90° käännettynä, joten peli on aina vaaka-asennossa;
     180° käännös vaihtaa puolta (vaaka-asennossa selain itse, pystylukituksella liikeanturi). Sivu näkee "virtuaalisen" vaakanäkymän: innerWidth/innerHeight vaihtavat paikkaa,
     kosketuksen ja hiiren clientX/Y, getBoundingClientRect ja elementFromPoint muunnetaan, CSS:n vw/vh = muuttujat --vw/--vh (style.css: calc(var(--vw,1vw)*N)),
     turva-alueet (--sal…) kierretään ja leveys/korkeus-mediakyselyt on peilattu (html.rot). Tietokoneella ei mitään (MB.on). ROT.a = 0 / 90 / -90 (CSS-kierto myötäpäivään). */
  var ROT=window.__rot={a:0,pref:90,gs:1,on:!!MB.on};
  (function(){var de=document.documentElement;if(!MB.on){return;}
    try{var gs=+localStorage.getItem('hmo_rotgs');if(gs===-1)ROT.gs=-1;var pf=+localStorage.getItem('hmo_rotpref');if(pf===-90)ROT.pref=-90;}catch(e){}
    function dsc(o,n){var d;while(o&&!(d=Object.getOwnPropertyDescriptor(o,n)))o=Object.getPrototypeOf(o);return d;}
    var dW=dsc(window,'innerWidth'),dH=dsc(window,'innerHeight');if(!dW||!dH||!dW.get||!dH.get){ROT.on=false;return;}
    /* v4.06 käyttäjä (kuva): iPhonen kotinäytöllä (ei selainpalkkeja, tilarivi läpinäkyvä) iOS voi antaa liian pienen innerWidth/innerHeight → sivu jää lyhyeksi ja
       alas jää palkki – myös pystylukituksella, jolloin kääntöohje ei auta. Siksi kotinäytöllä näkymä = vähintään näytön koko (screen, suunta näkymän mukaan),
       html.fitFix kiinnittää sivun tähän kokoon (style.css). Selaimessa (palkit näkyvät) ei muutosta. KORJAUKSET 158. */
    var PWA_C=null;function pwaNow(){if(PWA_C!==null)return PWA_C;try{return PWA_C=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;}catch(e){return PWA_C=false;}}   // kotinäyttötila ei muutu kesken istunnon
    var FIX={on:false};ROT.fix=FIX;
    function fixDims(w,h){FIX.on=false;if(!MB.ios||!pwaNow())return [w,h];var S=Math.min(screen.width||0,screen.height||0),L=Math.max(screen.width||0,screen.height||0);if(!S||!L)return [w,h];
      var W=w>h?Math.max(w,L):Math.max(w,S),H=w>h?Math.max(h,S):Math.max(h,L);FIX.on=W!==w||H!==h;return [W,H];}
    function rWraw(){return dW.get.call(window);}function rHraw(){return dH.get.call(window);}ROT.rWraw=rWraw;ROT.rHraw=rHraw;
    function rW(){return fixDims(rWraw(),rHraw())[0];}function rH(){return fixDims(rWraw(),rHraw())[1];}ROT.rW=rW;ROT.rH=rH;
    try{Object.defineProperty(window,'innerWidth',{configurable:true,get:function(){return ROT.a?rH():rW();}});Object.defineProperty(window,'innerHeight',{configurable:true,get:function(){return ROT.a?rW():rH();}});}catch(e){ROT.on=false;return;}
    // näkymän (virtuaali) ↔ todelliset koordinaatit
    ROT.v2r=function(x,y){return ROT.a===90?[rW()-y,x]:ROT.a===-90?[y,rH()-x]:[x,y];};
    function patchXY(P){if(!P)return;var dx=dsc(P,'clientX'),dy=dsc(P,'clientY');if(!dx||!dy||!dx.get||!dy.get)return;
      Object.defineProperty(P,'clientX',{configurable:true,enumerable:true,get:function(){var x=dx.get.call(this);if(!ROT.a)return x;var y=dy.get.call(this);return ROT.a===90?y:rH()-y;}});
      Object.defineProperty(P,'clientY',{configurable:true,enumerable:true,get:function(){var y=dy.get.call(this);if(!ROT.a)return y;var x=dx.get.call(this);return ROT.a===90?rW()-x:x;}});}
    try{if(window.Touch)patchXY(Touch.prototype);patchXY(MouseEvent.prototype);}catch(e){}
    var gb=Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect=function(){var r=gb.call(this);if(!ROT.a)return r;var L=r.left,T=r.top,R=r.right,B=r.bottom,W=rW(),H=rH(),x0,x1,y0,y1;
      if(ROT.a===90){x0=T;x1=B;y0=W-R;y1=W-L;}else{x0=H-B;x1=H-T;y0=L;y1=R;}return new DOMRect(x0,y0,x1-x0,y1-y0);};
    var efp=Document.prototype.elementFromPoint,esp=Document.prototype.elementsFromPoint;
    Document.prototype.elementFromPoint=function(x,y){var q=ROT.v2r(x,y);return efp.call(this,q[0],q[1]);};
    if(esp)Document.prototype.elementsFromPoint=function(x,y){var q=ROT.v2r(x,y);return esp.call(this,q[0],q[1]);};
    function oAng(){var a=null;try{if(screen.orientation&&typeof screen.orientation.angle==='number')a=screen.orientation.angle;else if(typeof window.orientation==='number')a=window.orientation;}catch(e){}return a;}
    function want(){var W=rW(),H=rH();return ROT.on&&H>W*1.05?ROT.pref:0;}   // pysty → käännetään
    function vars(){var fw=rW();de.classList.toggle('fitFix',FIX.on);de.style.setProperty('--rW',fw+'px');de.style.setProperty('--rH',rH()+'px');de.style.setProperty('--vw',(innerWidth/100)+'px');de.style.setProperty('--vh',(innerHeight/100)+'px');}
    ROT.apply=function(){var W=rW(),H=rH();if(W>H){var o=oAng();if(o===90)ROT.pref=90;else if(o===270||o===-90)ROT.pref=-90;}   // vaaka: muistetaan puoli
      var a=want(),ch=a!==ROT.a;ROT.a=a;de.classList.toggle('rot',!!a);de.classList.toggle('rot90',a===90);de.classList.toggle('rotm',a===-90);vars();return ch;};
    ROT.apply();
    addEventListener('resize',function(){ROT.apply();},true);
    addEventListener('orientationchange',function(){setTimeout(function(){if(ROT.apply())dispatchEvent(new Event('resize'));},120);});
    /* pystylukitus: 180° käännös liikeanturilla (gamma = kallistus sivulle; vasen reuna alas → näkymä myötäpäivään). Merkki kalibroidaan, kun selain itse on vaaka-asennossa. */
    /* v4.60 käyttäjä (iPhone, kääntölukitus): vaakaan pidetyn puhelimen yläreunan kallistus itseä kohti pystyn ohi käänsi näkymän 180°. Syy: gamma on vain
       −90…90° ja hyppää etumerkiltään pystyn kohdalla (beta hyppää samalla 180°). Nyt painovoiman sivukomponentti näytön tasossa rotGx = cos(beta)·sin(gamma)
       (jatkuva kaikissa asennoissa); päätös vain kun puhelin on selvästi sivuttain (ROT_GX_MIN ja ROT_GX_DOM × pituussuunta), muuten pidetään nykyinen puoli. */
    var ROT_GX_MIN=.6,ROT_GX_DOM=1.3;
    function rotGx(e){var g=e.gamma,b=e.beta;if(g==null)return null;g*=Math.PI/180;if(b==null)return Math.sin(g);b*=Math.PI/180;return Math.cos(b)*Math.sin(g);}
    function rotGy(e){var b=e.beta;return b==null?0:-Math.sin(b*Math.PI/180);}
    function rotSide(e){var x=rotGx(e);if(x==null)return null;var y=rotGy(e);return Math.abs(x)>=ROT_GX_MIN&&Math.abs(x)>=ROT_GX_DOM*Math.abs(y)?x:0;}
    ROT.gx=rotGx;ROT.side=rotSide;
    var gT=0,gW=0;function onOri(e){if(e.gamma==null||(typeof SET!=='undefined'&&SET.mobMotion===false))return;var g=rotSide(e);if(g==null)return;var W=rW(),H=rH(),now=performance.now();
      if(W>H){var o=oAng();if(g&&(o===90||o===270||o===-90)){var sg=((o===90)===(g<0))?1:-1;if(sg!==ROT.gs){ROT.gs=sg;try{localStorage.setItem('hmo_rotgs',String(sg));}catch(er){}}}return;}
      if(!g){gW=0;return;}var w=(g*ROT.gs<0)?90:-90;if(w===ROT.pref){gW=0;return;}if(gW!==w){gW=w;gT=now;return;}
      if(now-gT>350){gW=0;ROT.pref=w;try{localStorage.setItem('hmo_rotpref',String(w));}catch(er){}if(ROT.apply())dispatchEvent(new Event('resize'));}}
    addEventListener('deviceorientation',onOri);ROT.onOri=onOri;
    // iPhone: anturin lupa kysytään kerran, kun näkymä on käännetty ja käyttäjä koskettaa (vaatii eleen)
    /* v4.02 käyttäjä: iPhone vaaka-asennossa avattuna jättää välillä HARMAAN PALKIN ALAS, kunnes puhelinta kääntää. Syy: iOS antaa latauksessa vanhan
       näkymän koon (innerWidth/innerHeight) eikä aina lähetä resize-tapahtumaa, kun oikea koko asettuu (WebKit-viat) → 3D-kangas jää lyhyeksi.
       1) VAHTI: koko luetaan uudelleen latauksen jälkeen ja kääntäessä/palatessa (FIT_BURST) ja muuten FIT_POLL ms välein; muuttuessa ROT.apply + resize.
       2) css html.mobB #game canvas = aina 100 % (vanha koko ei jätä aukkoa). 3) iPhonen kotinäytöllä (ei selainpalkkeja) näkymän on oltava koko näyttö:
       jos se jää lyhyemmäksi (FIT_TOL px) yli FIT_SETTLE ms, ohje #fitHint "käännä puhelin pystyyn ja takaisin" (Jatka silti = ei enää tällä kerralla). */
    var FIT_BURST=[60,200,450,900,1600,2600,4000],FIT_POLL=700,FIT_TOL=8,FIT_SETTLE=1500,FIT={k:'',ch:0,t0:performance.now(),el:null,skip:false,on:false};ROT.fit=FIT;
    function fitKey(){var v=window.visualViewport;return rWraw()+'x'+rHraw()+'/'+rW()+'x'+rH()+'|'+(v?Math.round(v.width)+'x'+Math.round(v.height):'')+'|'+de.clientWidth+'x'+de.clientHeight;}
    function fitPwa(){try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;}catch(e){return false;}}
    /* v4.34 käyttäjä ("jos on se harmaa palkki alhaalla / ei ole sovittunut oikein, ilmoitus näytölle"): ennen verrattiin korjattuun kokoon (rW/rH)
       → ohje ei käytännössä koskaan tullut, eikä selaimessa lainkaan. Nyt MITATAAN: peittääkö pelin kangas (oikeat näytön koordinaatit, gb) koko
       näkyvän alueen – kotinäytöllä näytön koko, selaimessa visualViewport (ei zoomattuna). Vajaa yli FIT_TOL px → palkki → ohje. KORJAUKSET 187. */
    function fitArea(){if(fitPwa()){var S=Math.min(screen.width||0,screen.height||0),L=Math.max(screen.width||0,screen.height||0);if(!S||!L)return null;var land=rWraw()>rHraw();return [land?L:S,land?S:L];}
      var v=window.visualViewport;if(!v||(v.scale&&Math.abs(v.scale-1)>.02))return null;return [v.width+v.offsetLeft,v.height+v.offsetTop];}
    /* v4.52 käyttäjä: ohje kaikille puhelimille (ennen vain iPhone) – Androidin selain ja kotinäyttö voivat myös jättää harmaan palkin */
    function fitBad(){var c=document.querySelector('#game canvas');if(!c||c.style.display==='none')return false;var r=gb.call(c),A=fitArea();if(!A||r.width<50||r.height<50)return false;
      return r.right<A[0]-FIT_TOL||r.bottom<A[1]-FIT_TOL;}
    function fitHint(on){if(on===FIT.on)return;FIT.on=on;var el=FIT.el;
      if(!el&&on){el=FIT.el=document.createElement('div');el.id='fitHint';
        el.innerHTML='<div class="fhBox"><svg class="fhIco" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/><path d="M20.5 8.5a9 9 0 0 1 0 7"/><path d="M3.5 15.5a9 9 0 0 1 0-7"/></svg>'+
          '<b>Näyttö ei täyttynyt kokonaan</b><span>Käännä puhelin hetkeksi pystyyn ja takaisin vaakaan.</span><button type="button">Jatka silti</button></div>';
        var stop=function(e){e.stopPropagation();};['touchstart','touchend','mousedown','click','pointerdown'].forEach(function(t){el.addEventListener(t,stop);});
        el.querySelector('button').addEventListener('click',function(e){e.stopPropagation();FIT.skip=true;fitHint(false);});
        document.body.appendChild(el);}
      if(el)el.classList.toggle('on',on);
      if(on)try{if(typeof state!=='undefined'&&state==='play'&&typeof pauseGame==='function')pauseGame();}catch(e){}}
    function fitCheck(){var k=fitKey(),n=performance.now();if(k!==FIT.k){var first=!FIT.k;FIT.k=k;FIT.ch=n;if(ROT.apply()||!first)dispatchEvent(new Event('resize'));}
      if(window.scrollX||window.scrollY)try{scrollTo(0,0);}catch(e){}   // iOS voi vierittää sivua vaakaan käännettäessä
      fitHint(!FIT.skip&&!PORT.on&&fitBad()&&n-FIT.ch>FIT_SETTLE&&n-FIT.t0>FIT_SETTLE);portCheck();}
    /* v4.62 käyttäjä: PYSTYASENTO kaikilla puhelimilla – kun puhelin on pystyssä, ilmoitus "Peliä pelataan vaakatasossa" + kääntyvä puhelin.
       Pysty = selain pystyssä JA liikeanturi sanoo puhelimen olevan pystyssä (ei kääntölukitus + vaaka, ei pöydällä). Ilman anturitietoa selaimen asento ratkaisee
       (Jatka silti = ei tällä kertaa, kunnes puhelin on taas vaakana). Ilmoitus on html:n alla (ei bodyn kierrossa) → teksti oikein päin pystyssä. */
    var PORT={el:null,on:false,skip:false,g:null,t:-1e9,up:0};ROT.port=PORT;
    addEventListener('deviceorientation',function(e){if(e.beta==null||e.gamma==null)return;var x=rotGx(e),y=rotGy(e);PORT.g=[x,y];PORT.t=performance.now();});
    function portWant(){if(!ROT.on||rHraw()<=rWraw()*1.05){PORT.skip=false;return false;}if(PORT.skip)return false;
      if(performance.now()-PORT.t<2500&&PORT.g){var x=Math.abs(PORT.g[0]),y=Math.abs(PORT.g[1]);if(x>=.6&&x>=1.3*y)return false;if(y<.55)return PORT.on;}   /* sivuttain = kääntölukitus vaakana; lattea = ennallaan */
      return true;}
    function portHint(on){if(on===PORT.on)return;PORT.on=on;var el=PORT.el;
      if(!el&&on){el=PORT.el=document.createElement('div');el.id='portHint';
        el.innerHTML='<div class="fhBox"><svg class="fhIco phIco" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>'+
          '<b>Peliä pelataan vaakatasossa</b><span>Käännä puhelin vaakaan.</span><button type="button">Jatka silti</button></div>';
        var stop=function(e){e.stopPropagation();};['touchstart','touchend','mousedown','click','pointerdown'].forEach(function(t){el.addEventListener(t,stop);});
        el.querySelector('button').addEventListener('click',function(e){e.stopPropagation();PORT.skip=true;portHint(false);});
        de.appendChild(el);}
      if(el)el.classList.toggle('on',on);if(on&&FIT.on)fitHint(false);
      if(on)try{if(typeof state!=='undefined'&&state==='play'&&typeof pauseGame==='function')pauseGame();}catch(e){}}
    /* v4.64 käyttäjä 17.12.: ilmoitus vasta, kun pystyasento on jatkunut PORT_DELAY ms (ei välähdä käännettäessä); vaakaan → heti pois */
    var PORT_DELAY=3000;
    function portCheck(){var w=portWant(),n=performance.now();if(!w){PORT.since=0;portHint(false);return;}if(PORT.on)return;
      if(!PORT.since)PORT.since=n;var left=PORT_DELAY-(n-PORT.since);if(left>0){if(!PORT.tm)PORT.tm=setTimeout(function(){PORT.tm=0;portCheck();},left+30);return;}portHint(true);}ROT.portCheck=portCheck;
    function fitBurst(){FIT.t0=performance.now();FIT_BURST.forEach(function(ms){setTimeout(fitCheck,ms);});}
    ROT.fitCheck=fitCheck;fitCheck();fitBurst();setInterval(fitCheck,FIT_POLL);
    addEventListener('orientationchange',fitBurst);addEventListener('pageshow',fitBurst);addEventListener('load',fitBurst);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)fitBurst();});
    if(window.visualViewport)visualViewport.addEventListener('resize',function(){setTimeout(fitCheck,30);});
    /* v4.06 käyttäjä: "Would Like to Access Motion and Orientation – mikä tää on". Lupaa tarvitaan vain 180° käännökseen pystylukituksella. Kysytään KERRAN:
       peruttu → ei enää koskaan (MOTION_LS 'no'), sallittu → 'ok' (myöhemmillä kerroilla pyyntö hiljaa, iOS muistaa). Asetus Ohjaus › Liikeanturi (SET.mobMotion, settings.js). */
    var MOTION_LS='hmo_motion',asked=false;ROT.motionLS=MOTION_LS;
    function motionOff(){try{var s=JSON.parse(localStorage.getItem('hmo_set')||'{}');return s.mobMotion===false;}catch(e){return false;}}
    ROT.motionAsk=function(force){var D=window.DeviceOrientationEvent;if(!D||typeof D.requestPermission!=='function')return;var m=null;try{m=localStorage.getItem(MOTION_LS);}catch(e){}
      if(!force&&(m==='no'||motionOff()))return;asked=true;try{D.requestPermission().then(function(r){try{localStorage.setItem(MOTION_LS,r==='granted'?'ok':'no');}catch(e){}}).catch(function(){try{localStorage.setItem(MOTION_LS,'no');}catch(e){}});}catch(e){}};
    addEventListener('touchend',function(){if(asked||!ROT.a)return;var D=window.DeviceOrientationEvent;if(!D||typeof D.requestPermission!=='function'){asked=true;return;}ROT.motionAsk(false);asked=true;},{capture:true,passive:true});
  })();
  /* v1.62: aloitusjakso + testi VAIN ensimmäisellä käynnillä: merkintä localStorage 'hmo_intro' tallennetaan jakson lopussa (v1.71),
     ja jos se löytyy, mennään suoraan latausnäyttöön ja valikkoon (F5 ei tyhjennä sitä). Maailman käynnistys/karttavaihto (sivun
     uudelleenlataus, sessionStorage hmo_pending) ei koskaan näytä jaksoa – ei edes ?splash=1-testilinkillä. */
  var needSplash=!pend&&(/[?&]splash=1/.test(Q)||(!wd&&!ls('hmo_intro')));
  var needPerf=!pend&&(/[?&]perf=1/.test(Q)||needSplash);
  /* v1.71: merkintä tallennetaan vasta jakson lopussa (end), jotta kesken suljettu ensikäynti näyttää jakson ja testin uudelleen */
  /* v1.63: palaava kävijä näkee käynnistäessään HIIDENMAA-otsikon (pelkkä häivytys sisään/ulos, 4,6 s) ja sitten latausnäytön.
     Ei maailman käynnistyksessä (pend) eikä automaatiossa; ?title=1 pakottaa. */
  var needTitle=!pend&&!needSplash&&(/[?&]title=1/.test(Q)||!wd);
  var JS=window.__GJS||[],PERF_T=7,RES_T=9,LV=['Low','Low+','Medium-','Medium','Medium+','High','High+','Ultra'],PT=[22,30,40,55,75,100,140];
  window.__ldT=JS.length;

  /* ---------- pelin skriptit ---------- */
  var three=null;   // three.min.js ladataan heti (testi tarvitsee sen); muut vasta latausnäytössä
  function addScript(u,cb){var s=document.createElement('script');s.src=u;if(/^https?:/.test(u))s.crossOrigin='anonymous';
    s.onload=function(){cb(true);};s.onerror=function(){if(window.__bootBox)window.__bootBox('Tiedoston lataus epäonnistui: '+u.split('/').pop());cb(false);};document.body.appendChild(s);}
  function loadThree(cb){if(three==='ok'||three==='fail'){cb();return;}if(three){three.push(cb);return;}three=[cb];
    addScript(JS[0],function(){var l=three;three=window.THREE?'ok':'fail';l.forEach(function(f){f();});});}
  JS.forEach(function(u,i){if(!i)return;var l=document.createElement('link');l.rel='preload';l.as='script';l.href=u;document.head.appendChild(l);});
  var loading=false;
  function startGame(){if(loading)return;if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',startGame);return;}loading=true;if(window.__bootWatch)window.__bootWatch();
    var i=1;loadThree(function(){if(window.__ldSet)window.__ldSet(1/JS.length);nx();});
    function nx(){if(i>=JS.length){if(window.__verCheck)window.__verCheck();return;}addScript(JS[i++],function(){setTimeout(nx,16);});}}   // tauko = riimu ehtii piirtyä

  /* v2.52 ÄÄNET ENNEN PELIN SKRIPTEJÄ (projekti sounds/menu_2_efektit, avaimet m/<ryhmä>/<ääni>): yksi AudioContext koko sivulle
     (window.__AC, audio.js käyttää samaa). Selain sallii äänen vasta käyttäjän eleestä → jos konteksti on lukossa, alareunaan kaiutinmerkki
     (yliviivattu) ja "Napauta näyttöä kuullaksesi äänet"; painallus avaa äänet, merkki vaihtuu "äänet päällä" ja häipyy (aikaisintaan
     SND_HINT_MIN ms näyttämisestä). Avaava painallus ei ohita aloitusjaksoa eikä maailman introa. Jakso alkaa SND_DELAY ms myöhemmin. */
  var SND_DELAY=2000,SND_HINT_MIN=2000,BS={ac:null,man:null,buf:{},hint:null,shown:0,unlocked:false};
  try{BS.ac=window.__AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}
  var sndLocked=!wd&&!!BS.ac&&BS.ac.state!=='running';
  function bsSet(){try{return JSON.parse(localStorage.getItem('hmo_set')||'{}')||{};}catch(e){return {};}}
  /* v2.53 sama kaava kuin audio.js volK: master × kategoria × perustaso; vanha tallenne (ei _sv) = entinen asteikko */
  var VB={ui:.7,music:1},VK={ui:'uiVol',music:'musicVol'};
  function bsVolK(c){var st=(typeof SET!=='undefined'&&SET)||bsSet();   /* pelin SET (myös liukusäädintä vedettäessä), muuten tallenne */if(st.sound===false||(c==='music'?st.musicOn===false:st.sfxOn===false))return 0;
    var v=st[VK[c]];if(v==null)v=1;else if(!(st._sv>=1))v=v/VB[c];var m=st.volMaster;if(m==null)m=1;return +m*v*VB[c];}
  /* v3.66 käyttäjä ("mykistysnappi pitäisi ottaa kaikki äänet 0 %, mutta 2D-taustan meteli jää"): KAIKKI Web Audio -äänet kulkevat yhden pääsolmun kautta
     (window.__acOut(ac) → ac.destination). Kun master (SET.volMaster) on 0 %, pääsolmu on 0 → myös jo soivat silmukat (valikon taustat, tunnelma, suoratoistot) hiljenevät heti,
     vaikka niiden oma taso laskettiin soiton alussa. Uusi ääni: liitä aina __acOut(a):han, ei a.destination:iin. */
  function bsMasterOn(){var st=(typeof SET!=='undefined'&&SET)||bsSet();if(st.sound===false)return false;var m=st.volMaster;return !(m!=null&&!(+m>0));}   // myös Asetukset › Äänet pois
  window.__acOut=function(ac){ac=ac||BS.ac;if(!ac)return null;if(!ac.__mg){var g=ac.createGain();g.gain.value=bsMasterOn()?1:0;g.connect(ac.destination);ac.__mg=g;}return ac.__mg;};
  /* v4.08 käyttäjä: musiikkilistasta kuunneltaessa ei saa kuulua muita ääniä (peli, valikon taustakuvat) → kaikki muu kuin musiikki kulkee väylän __acSfx kautta
     (__acSfx → __acOut), jonka musiikkilista häivyttää pois (jbDuckTick alla). Uusi ei-musiikkiääni: liitä __acSfx(a):han. Musiikki (muStart) liitetään suoraan __acOut:iin. */
  window.__acSfx=function(ac){ac=ac||BS.ac;if(!ac)return null;if(!ac.__sg){var g=ac.createGain();g.gain.value=BS.duck?0:1;g.connect(window.__acOut(ac));ac.__sg=g;}return ac.__sg;};
  window.__acMaster=function(){var ac=BS.ac;if(!ac)return;var g=window.__acOut(ac),k=bsMasterOn()?1:0;try{var t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(k,t+.06);}catch(e){g.gain.value=k;}};
  try{fetch('sounds/manifest.json?v='+(window.HV||'')).then(function(r){return r.ok?r.json():null;}).then(function(j){BS.man=(j&&j.sounds)||{};
    for(var k in BS.man)if(/^m\/(aloitus|lataus)\//.test(k))(function(k){var e=BS.man[k];fetch('sounds/'+e.f+'?h='+e.h).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();})
      .then(function(b){return BS.ac.decodeAudioData(b);}).then(function(B){BS.buf[k]=B;}).catch(function(){});})(k);muTry();}).catch(function(){});}catch(e){}   // v2.66 musiikkia ei pureta muistiin (suoratoisto, ks. alla)
  var BS_EVK={lataus_valmis:.64,riimusiirtyma:.6};   // v2.89 käyttäjä: latausnäytön ääni −20 %; v3.20 vielä −20 % (0,64) ja riimuvilinä (riimusiirtymä) −40 %
  window.__bootSnd=function(g,ev){var ac=BS.ac;if(!ac||ac.state!=='running')return false;var v=bsVolK('ui')*(BS_EVK[ev]||1);if(!(v>0))return false;
    var L=[];for(var k in BS.buf)if(k.indexOf('m/'+g+'/'+ev+'_')===0)L.push(k);if(!L.length)return false;
    var src=ac.createBufferSource(),gn=ac.createGain();src.buffer=BS.buf[L[Math.random()*L.length|0]];gn.gain.value=v;src.connect(gn);gn.connect(window.__acSfx(ac));src.start();return true;};
  /* v3.43 MUSIIKKI (pääkansio music/, avaimet mu/<valikko|maailma|ulottuvuudet|pomot|tapahtumat>/<kappale>_<n>, manifestin polku sounds/ + f = ../music/valmiit/…).
     Suoratoisto (<audio> → MediaElementSource → GainNode). Konteksti __mus.set(c); kappale valitaan SOITTOLISTASTA painotetusti, kun se alkaa:
       valikko: aloitusjakson HIIDENMAA-tekstistä Hiidenmaan teema (pitkä ja lyhyt intro), sen jälkeen lepohetki/tauko/teema (MU_MENU), välissä GAP_MIN–MAX s;
       tauko:   taukovalikko 15 s jälkeen: tauko/lepohetki, harvoin toivo;
       w:<biomi> ja d:<paikka>: soittolista main.js window.__musPool(c) (biomi, vuorokausi, lämpö, viholliset, kalastus) – hetkellä, jolloin kappale alkaa;
       boss/vboss/vend/rec: pomon taistelu, Kalmanvartijan puoliväli, voittotunnus, ennätyskala.
       cred: lopputekstit; v3.70 kerran soitettavalle kontekstille voi antaa jonon (__mus.queue) – seuraava alkaa SEQ_GAP s:n tauon jälkeen (ending.js END_MU).
     Hiljaisuus (käyttäjä v3.43): satunnaisten kappaleiden välissä 2 × kappaleen pituus (± 25 %) → noin 1/3 musiikkia, 2/3 hiljaisuutta.
     Biomin vaihtuessa kappale soi loppuun (ei vaihda kesken). Kesken vaihtuessa aina häivytys molempiin päihin: tapahtuma (pomo, ennätys) OUT/IN,
     portaali (maailma ↔ ulottuvuus) nopea PORT. Puuttuva kappale = hiljaisuus. Taso bsVolK('music') (__mus.apply). */
  var MUC={UW_OUT:1.2,UW_IN:1.5,OVL:.5,OUT:2.5,PAUSE_OUT:1.2,WIN_SIL:20,CUT_W:10,CUT_FO:1,MINI_MIN:3,MINI_MAX:6,IN:2.5,PORT:.9,EV_OUT:1,GAP_MIN:20,GAP_MAX:40,JOIN_MIN:20,JOIN_MAX:75,SIL_K:2,SIL_J:.25,SIL_MIN:30,SIL_MAX:720,BOSS_GAP:.02,VB_GAP:.02,REC:2,SEQ_GAP:3,SEQ_IN:.8};   /* v3.73 käyttäjä: lopputekstien kappaleiden väli 1,5 → 3 s */   // ajat (s); testit voivat lyhentää
  var MU={ctx:null,cur:null,tm:0,tok:0,last:[],m1:false,hold:0,pend:null,plain:false,force:null,live:[],pool:[]};
  /* v3.65 KORJAUKSET 134: iPhone sallii soiton vain soittimelle, joka on avattu kosketuksella → avatut soittimet kierrätetään (MU.pool, enintään 3);
     MediaElementSource luodaan kerran soitinta kohden (el.__s/el.__g). Uusi soitin ilman kosketusta jäi iPhonella mykäksi (pitkän intron jälkeen hiljaista). */
  function muRecycle(h){var el=h&&h.el;if(!el||h.plain||!el.__ok||!el.__s||MU.pool.indexOf(el)>=0||MU.pool.length>=3)return;el.onended=el.onerror=el.onplaying=null;MU.pool.push(el);}
  var muRnd=function(a,b){return a+Math.random()*(b-a);};
  var MU_MENU={valikko:[['mu/valikko/paavalikko_',3],['mu/valikko/lepohetki_',3],['mu/valikko/tauko_',2],['mu/valikko/teema_',1]],tauko:[['mu/valikko/tauko_',3],['mu/valikko/lepohetki_',2],['mu/maailma/toivo_',.6]]};
  function muType(c){return !c?null:c==='valikko'||c==='tauko'?'menu':c==='boss'||c==='vboss'?'boss':c==='vend'||c==='rec'||c==='cred'?'once':c.charAt(0)==='w'?'bio':'dun';}
  function muPool(c){if(c==='valikko'){if(MU.menuF){MU.menuF=0;return [['mu/valikko/paavalikko_',1]];}return MU.m1?MU_MENU.valikko:[['mu/valikko/teema_',1]];}if(c==='tauko')return MU_MENU.tauko;
    if(c==='rec')return [['mu/tapahtumat/ennatyskala_',1]];if(c==='cred')return [['mu/tapahtumat/lopputekstit_',1]];if(c==='vend')return [['mu/pomot/vartijan_voitto_',1]];if(c==='vboss')return [['mu/pomot/vartija_puolivali_',1]];
    var P=null;try{P=window.__musPool&&window.__musPool(c);}catch(e){P=null;}
    return P&&P.length?P:c==='boss'?[['mu/pomot/vartijan_legenda_',1],['mu/pomot/syvyyksien_valtiaat_',1]]:muType(c)==='dun'?[['mu/ulottuvuudet/',1]]:[['mu/maailma/herkka_',1]];}
  // painotettu arvonta: paino jaetaan kappaleen versioille; kaksi viimeksi soitettua vältetään, jos muuta on
  /* v3.61 JÄÄHDYTYS: äskettäin soinut kappale arvotaan harvemmin (alle 10 min sitten ×0,12, alle 25 min ×0,45, alle 45 min ×0,8); lisäksi kaksi viimeisintä
     ohitetaan aina, jos muita on (MU.last). Ajat MU.hist (avain → Date.now()), tallessa istunnon ajan. */
  function muRecentK(k){var t=MU.hist&&MU.hist[k];if(!t)return 1;var m=(Date.now()-t)/60000;return m<10?.12:m<25?.45:m<45?.8:1;}
  function muPick(c){if(!BS.man)return null;var P=muPool(c),it=[],k,i;
    for(i=0;i<P.length;i++){var L=[];for(k in BS.man)if(k.indexOf(P[i][0])===0)L.push(k);for(var j=0;j<L.length;j++)it.push([L[j],P[i][1]/L.length]);}
    if(!it.length&&c==='valikko'&&!MU.m1){MU.m1=true;return muPick(c);}
    {var ty=muType(c);if(ty==='bio'||ty==='dun'||ty==='menu')it=it.map(function(x){return [x[0],x[1]*muRecentK(x[0])];});}   // v3.61 käyttäjä: vähemmän saman kappaleen toistoa
    var f=it.filter(function(x){return MU.last.indexOf(x[0])<0&&x[1]>0;});if(f.length)it=f;var W=0;for(i=0;i<it.length;i++)W+=Math.max(0,it[i][1]);if(!(W>0))return null;
    var r=Math.random()*W;for(i=0;i<it.length;i++){r-=Math.max(0,it[i][1]);if(r<=0)return it[i][0];}return it[it.length-1][0];}
  function muVol(){return bsVolK('music');}
  /* v3.45 selaimen soittopalkki (Media Session): kappaleen nimi näkyy erikseen; tuntematon nimi → muotoiltu tiedostonimi */
  var MU_TITLE={teema:'Hiidenmaan teema',lepohetki:'Lepohetki',tauko:'Tauko',toivo:'Toivo',aurinko:'Aurinkoinen päivä',herkka:'Herkkä hetki',yon_rauha:'Yön rauha',yon_uhka:'Yön uhka',
    vuoristo:'Vuoristo',kalmanummi:'Kalmanummi',kalavesi:'Kalavesi',syvyys:'Syvyys',kammo:'Kammo',kammo_rauha:'Hiljainen kammo',syvyyksien_valtiaat:'Syvyyksien valtiaat',
    vartijan_legenda:'Kalmanvartijan legenda',vartija_puolivali:'Vartijan viimeinen taistelu',vartijan_voitto:'Vartijan voitto',ennatyskala:'Ennätyskala',lopputekstit:'Lopputekstit',valisoitto:'Välisoitto',niittylehto:'Niityt ja lehdot',aarniyo:'Aarnimetsän yö',paavalikko:'Päävalikko'};   // v3.86
  function muTitle(key){var b=String(key||'').split('/').pop().replace(/_\d+$/,'');var n=MU_TITLE[b];if(!n){n=b.replace(/_/g,' ');n=n.charAt(0).toUpperCase()+n.slice(1);}var v=/_(\d+)$/.exec(key||'');return n+(v&&+v[1]>0?' '+(+v[1]+1):'');}
  /* 16.12. käyttäjä: mediasoittimen (iPhonen Dynamic Island, lukitusnäyttö) kuvaksi sovelluskuvake – ilman artworkia iOS otti välilehden pyöreän kuvakkeen,
     jonka läpinäkyvät kulmat näkyvät valkoisina */
  var MU_ART=[192,512].map(function(n){var u='icons/icon-'+n+'.png?v=1';try{u=new URL(u,location.href).href;}catch(e){}return {src:u,sizes:n+'x'+n,type:'image/png'};});
  function muMeta(h){try{if(!('mediaSession' in navigator)||typeof MediaMetadata==='undefined')return;navigator.mediaSession.metadata=h?new MediaMetadata({title:muTitle(h.key),artist:'Hiidenmaa',album:'Hiidenmaa – ääniraita',artwork:MU_ART}):null;}catch(e){}}
  /* v3.44 tavallinen elementti (h.plain, varatapa): häivytys el.volume-arvolla ajastimella */
  function muFade(h,to,sec){if(!h)return;if(h.plain){clearInterval(h.fi);var v0=h.el.volume,t0=Date.now(),D=Math.max(20,sec*1000),tv=Math.max(0,Math.min(1,to));
      h.fi=setInterval(function(){var k=Math.min(1,(Date.now()-t0)/D);try{h.el.volume=v0+(tv-v0)*k;}catch(e){}if(k>=1)clearInterval(h.fi);},40);return;}
    if(!BS.ac)return;var t=BS.ac.currentTime,g=h.g.gain;try{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(to,t+Math.max(.02,sec));}catch(e){}}
  function muKill(h,sec){if(!h||h.done)return;h.done=true;clearTimeout(h.et);if(h.nx)muLoopKill(h,sec);muFade(h,0,sec);setTimeout(function(){clearInterval(h.fi);try{h.el.pause();h.el.removeAttribute('src');h.el.load();}catch(e){}try{if(h.s){h.s.disconnect();h.g.disconnect();}}catch(e){}muRecycle(h);},sec*1000+60);}
  function muClear(){clearTimeout(MU.tm);MU.tm=0;MU.tok++;MU.pend=null;}
  function muLater(sec,fn){clearTimeout(MU.tm);var tk=++MU.tok;MU.tmAt=Date.now()+Math.max(0,sec)*1000;MU.tm=setTimeout(function(){MU.tm=0;if(tk===MU.tok)fn();},Math.max(0,sec)*1000);}
  function muSil(d){return Math.min(MUC.SIL_MAX,Math.max(MUC.SIL_MIN,(d||150)*MUC.SIL_K*muRnd(1-MUC.SIL_J,1+MUC.SIL_J)));}   // v3.43 2/3 hiljaisuutta
  // seuraava kappale nykyiselle kontekstille (fi = fade in s); lukossa / puuttuva → odottaa (MU.pend), muTry yrittää uudelleen
  function muStart(fi){var c=MU.ctx||(MU.jbNext?'jb':null),ac=BS.ac;   /* v4.00 musiikkilista soi myös ilman kontekstia (peli juuri alkanut, tauko) */if(!c||MU.cur)return false;if(MU.uw&&!MU.jbNext&&c!=='tauko'&&c!=='valikko')return false;   /* v4.19 veden alla ei ala kappaletta eikä jää odottamaan (muUw) */MU.pend={fi:fi};if(!ac||ac.state!=='running'||!BS.man)return false;
    if(!MU.jbNext&&MU.gate&&MU.gate(c)){muLater(1,function(){muStart(fi);});return false;}   // v3.46 taukovalikko auki: maailman/ulottuvuuden kappale ei ala (odottaa)
    if(!MU.jbNext&&muType(c)==='dun'&&Date.now()<MU.hold){muLater((MU.hold-Date.now())/1000,function(){muStart(fi);});return false;}
    var key=MU.force&&BS.man[MU.force]?MU.force:muPick(c),ft=MU.force===key?MU.forceT||0:0;MU.force=null;MU.forceT=0;if(!key){MU.pend=null;var t0=muType(c);if(t0==='bio'||t0==='dun')muLater(muSil(90),function(){muStart(MUC.IN);});return false;}
    var e=BS.man[key];MU.last.unshift(key);MU.last.length=Math.min(MU.last.length,2);(MU.hist||(MU.hist={}))[key]=Date.now();
    if(c==='valikko'&&!MU.m1&&key.indexOf('mu/valikko/teema_')===0)MU.m1=true;
    /* v3.44 KORJAUKSET 109: crossOrigin aina – jos palvelin (raw.githack) ohjaa mp3:n toiseen osoitteeseen, MediaElementSource ilman CORSia antaa pelkkää hiljaisuutta.
       Jos CORS-lataus epäonnistuu, sama kappale soitetaan tavallisena elementtinä (MU.plain, äänenvoimakkuus el.volume). */
    var url='sounds/'+e.f+'?h='+e.h,el=(MU.prime&&!MU.plain)?MU.prime:(!MU.plain&&MU.pool.length?MU.pool.shift():new Audio()),h={el:el,key:key,ctx:c,done:false,dur:e.dur||0,plain:!!MU.plain,jb:!!MU.jbNext};MU.jbNext=0;MU.prime=null;if(!h.plain)el.crossOrigin='anonymous';el.preload='auto';el.src=url;
    if(ft>1){el.addEventListener('loadedmetadata',function(){try{if(!el.duration||ft<el.duration-3)el.currentTime=ft;}catch(er){}},{once:true});h.from=ft;}   // v3.47 jatko tallennetusta kohdasta
    if(!h.plain){try{if(el.__s){h.s=el.__s;h.g=el.__g;try{h.s.disconnect();h.g.disconnect();h.g.gain.cancelScheduledValues(0);}catch(er){}}else{h.s=ac.createMediaElementSource(el);h.g=ac.createGain();el.__s=h.s;el.__g=h.g;}
      h.g.gain.value=0;h.s.connect(h.g);h.g.connect(window.__acOut(ac));}catch(er){h.plain=true;}}
    el.onplaying=function(){el.__ok=true;};   // v3.65 soitin soi → kelpaa kierrätykseen
    if(h.plain){h.s=h.g=null;el.volume=0;}
    for(var di=0;di<MU.live.length;di++){var o=MU.live[di];if(o!==h&&!o.done){o.done=true;clearInterval(o.fi);try{o.el.pause();}catch(er){}}}MU.live=MU.live.filter(function(o){return o.done&&!o.el.paused;});MU.live.push(h);   // turva: vain yksi elävä kappale (häipyvä saa soida loppuun, enintään OVL)
    MU.pend=null;MU.cur=h;muMeta(h);var v=muVol();muFade(h,h.plain?Math.min(1,v):v,fi||.05);
    el.onended=function(){if(MU.cur!==h)return;MU.cur=null;h.done=true;MU.endAt=Date.now();try{if(h.s){h.s.disconnect();h.g.disconnect();}}catch(er){}muRecycle(h);if(h.jb){muJbBack();return;}muAfter(c,h.dur||el.duration,h.key);};
    el.onerror=function(){if(MU.cur!==h)return;MU.cur=null;h.done=true;try{if(h.s){h.s.disconnect();h.g.disconnect();}}catch(er){}
      if(!h.plain&&!(el.currentTime>0)){MU.plain=true;MU.force=key;MU.forceT=ft;MU.jbNext=h.jb?1:0;muStart(fi);return;}if(h.jb){muJbBack();return;}muAfter(c,0);};   // CORS-lataus estetty → varatapa heti
    var pr=el.play();if(pr&&pr.catch)pr.catch(function(){if(MU.cur===h){MU.cur=null;h.done=true;if(h.jb){muJbDrop();MU.pend=null;return;}MU.pend={fi:fi};}});return true;}
  // kappale loppui luonnollisesti
  function muAfter(c,d,key){if(MU.ctx!==c)return;var t=muType(c);
    if(t==='menu')muLater(muRnd(MUC.GAP_MIN,MUC.GAP_MAX),function(){muStart(.05);});
    else if(t==='boss')muLater(c==='vboss'?MUC.VB_GAP:MUC.BOSS_GAP,function(){if(key){var L=MU_LOOP[key],m=BS.man&&BS.man[key];MU.force=key;MU.forceT=L&&m&&L.h===m.h?L.s:0;}muStart(MU.forceT>1?.6:.05);});   /* v4.08 varatapa ilman taukoa, kohdasta s (saumaton silmukka muLoopTick) */   // v3.47 käyttäjä: taistelumusiikki looppaa – SAMA kappale alusta (ei arvontaa)
    else if(t==='once'){if(MU.q&&MU.q.length)muLater(MUC.SEQ_GAP,function(){var nk=MU.q&&MU.q.shift();if(nk&&BS.man&&BS.man[nk]&&MU.ctx===c&&!MU.cur){MU.force=nk;MU.forceT=0;muStart(MUC.SEQ_IN);}});return;}   // voittotunnus / ennätyskala: kerran; v3.70 lopputekstit: jonon seuraava (MU.q)
    else muLater(muSil(d),function(){muStart(MUC.IN);});}
  /* v4.08 SAUMATON POMOSILMUKKA (käyttäjä: taistelukappaleen looppi saumattomaksi, KORJAUKSET 160). Ennen kappale soi loppuun (häivytys 3 s), 0,6 s tauko
     ja alusta hiljainen intro → selvä katko. Nyt: kappaleelle mitatut kohdat (tools: biitin/soinnun/äänenvärin vertailu) e = silmukan loppu ennen outroa,
     s = vastaava kohta intron jälkeen. LOOP.PREP s ennen e:tä toinen soitin alkaa mykkänä kohdasta s − (e − t), ajoitus tasataan playbackRate-korjauksella
     (LOOP.RK, enintään ±LOOP.RMAX) ja e:n kohdalla ristihäivytys LOOP.XF s; g = tasoero (uusi alkaa g × voimakkuus ja palaa 1:een LOOP.GT s:ssa).
     Tuntematon pomokappale: e = kesto − LOOP.TAIL, s = 0. Varatapa (tavallinen elementti / kelaus ei onnistu): heti uudelleen kohdasta s, ei taukoa.
     h tarkistetaan manifestin hashista (h) – vaihtunut tiedosto → oletuskohdat. */
  var LOOP={PREP:7,XF:2.2,RK:.6,RMAX:.06,SNAP:.3,OK:.012,GT:9,TAIL:4.2,MIN:30};
  var MU_LOOP={'mu/pomot/vartijan_legenda_0':{h:'2e73933a89',s:29.071,e:181.592,g:1.15},'mu/pomot/syvyyksien_valtiaat_0':{h:'a5e5158bf1',s:33.948,e:98.78,g:1.3}};
  function muLoopOf(h){var m=BS.man&&BS.man[h.key],L=MU_LOOP[h.key],D=h.el.duration||h.dur||(m&&m.dur)||0;
    if(L&&m&&L.h===m.h&&(!D||L.e<D))return L;if(!(D>LOOP.MIN))return null;return {s:0,e:D-LOOP.TAIL,g:1};}
  function muLoopKill(h,sec){var n=h&&h.nx;if(!n)return;h.nx=null;try{n.el.playbackRate=1;}catch(e){}muKill(n,sec==null?.2:sec);}
  function muLoopMk(h,L,at){var ac=BS.ac,e=BS.man&&BS.man[h.key];if(!ac||!e)return null;
    var el=MU.pool.length?MU.pool.shift():new Audio(),n={el:el,key:h.key,ctx:h.ctx,done:false,dur:h.dur,plain:false,jb:false,loop:1,ready:false};
    el.crossOrigin='anonymous';el.preload='auto';el.src='sounds/'+e.f+'?h='+e.h;
    try{if(el.__s){n.s=el.__s;n.g=el.__g;try{n.s.disconnect();n.g.disconnect();n.g.gain.cancelScheduledValues(0);}catch(er){}}else{n.s=ac.createMediaElementSource(el);n.g=ac.createGain();el.__s=n.s;el.__g=n.g;}
      n.g.gain.value=0;n.s.connect(n.g);n.g.connect(window.__acOut(ac));}catch(er){return null;}
    el.onplaying=function(){el.__ok=true;};
    var c=h.ctx;
    el.onended=function(){if(MU.cur!==n)return;MU.cur=null;n.done=true;MU.endAt=Date.now();try{n.s.disconnect();n.g.disconnect();}catch(er){}muRecycle(n);muAfter(c,n.dur||el.duration,n.key);};
    el.onerror=function(){if(MU.cur!==n){if(h.nx===n){h.nx=null;h.noLoop=true;muKill(n,.05);}return;}MU.cur=null;n.done=true;try{n.s.disconnect();n.g.disconnect();}catch(er){}muAfter(c,0);};
    el.addEventListener('loadedmetadata',function(){try{el.currentTime=Math.max(0,at);}catch(er){}},{once:true});
    el.addEventListener('seeked',function(){if(n.done)return;if(Math.abs((el.currentTime||0)-Math.max(0,at))>1.5){if(h.nx===n){h.nx=null;h.noLoop=true;muKill(n,.05);}return;}   // kelaus ei onnistu (palvelin ilman Range-tukea) → varatapa
      n.ready=true;var pr=el.play();if(pr&&pr.catch)pr.catch(function(){if(h.nx===n){h.nx=null;h.noLoop=true;muKill(n,.05);}});},{once:true});
    return n;}
  function muLoopTick(){var h=MU.cur;
    for(var i=0;i<MU.live.length;i++){var o=MU.live[i];if(o.nx&&(o.done||o!==MU.cur))muLoopKill(o,.2);}
    if(!h||h.done||h.jb||h.plain||h.ending||h.noLoop||MU.ctx!==h.ctx||muType(h.ctx)!=='boss'||!BS.ac||BS.ac.state!=='running'){if(h&&h.nx&&(h.done||MU.ctx!==h.ctx||h.ending))muLoopKill(h,.2);return;}
    var el=h.el;if(el.paused||!(el.duration>0))return;var L=h.lp||(h.lp=muLoopOf(h));if(!L)return;var t=el.currentTime||0,toE=L.e-t;
    if(toE>LOOP.PREP+.5||toE<-LOOP.XF){if(h.nx&&toE>LOOP.PREP+.5)muLoopKill(h,.05);return;}   // kelattu taaksepäin / ohi
    if(!h.nx){if(toE<LOOP.XF*.5+.4){h.noLoop=true;return;}h.nx=muLoopMk(h,L,L.s-toE);if(!h.nx){h.noLoop=true;return;}return;}
    var n=h.nx;if(!n.ready||n.el.paused)return;
    var d=((n.el.currentTime||0)-L.s)-(t-L.e);   // + = uusi edellä
    if(Math.abs(d)>LOOP.SNAP){try{n.el.currentTime=L.s+(t-L.e);}catch(er){}n.el.playbackRate=1;return;}
    try{n.el.playbackRate=Math.abs(d)<LOOP.OK?1:Math.max(1-LOOP.RMAX,Math.min(1+LOOP.RMAX,1-d*LOOP.RK*10));}catch(er){}
    if(toE<=LOOP.XF*.5&&!n.xf){n.xf=true;var v=muVol(),g=L.g||1;h.nx=null;MU.cur=n;n.lp=null;MU.live=MU.live.filter(function(o){return !o.done;});MU.live.push(n);muMeta(n);
      muKill(h,LOOP.XF);muFade(n,v*g,LOOP.XF);n.dur=h.dur;
      setTimeout(function(){try{n.el.playbackRate=1;}catch(er){}if(MU.cur===n&&!n.done&&g!==1)muFade(n,muVol(),LOOP.GT);},LOOP.XF*1000+80);}}
  setInterval(muLoopTick,100);
  // vanha ulos (out s), sitten uusi sisään (fi s)
  /* v3.44 käyttäjä: vain YKSI kappale kerrallaan – vanha häivytetään (out s) ja pysäytetään; uusi saa alkaa enintään MUC.OVL (0,5 s) ennen vanhan häivytyksen loppua. */
  function muSwap(fi,out){var h=MU.cur;MU.cur=null;muClear();if(h){muKill(h,out);muLater(Math.max(.1,out-MUC.OVL),function(){muStart(fi);});}else muLater(.25,function(){muStart(fi);});}   // v3.44 käyttäjä: päällekkäin enintään OVL 0,5 s häivytyksen lopussa
  /* v3.47 MUSIIKIN JATKO (käyttäjä): taukovalikko ja tapahtumat (pomo, voitto, ennätys) eivät vaihda pelin musiikkia – keskeytynyt kappale (kohta) tai
     hiljaisuuden jäljellä oleva aika tallennetaan: tauko → MU.svP (mikä tahansa konteksti), tapahtuma → MU.svE (maailma/ulottuvuus). Takaisin palatessa
     sama kappale jatkuu kohdastaan häivyttäen (tauko 1,4 s, ennätys 3 s, pomon voitto WIN_SIL 20 s hiljaisuuden jälkeen). */
  function muSave(){var h=MU.cur,c=MU.ctx;if(h&&h.jb&&!h.done){var r=MU.jbSv;MU.jbSv=null;return r||(c?{ctx:c,sil:null}:null);}   /* v4.00 kuunneltu kappale ei ole pelin musiikkia: tallenne = tilanne ennen kuuntelua */
    if(h&&!h.done&&!h.ending)return {ctx:h.ctx,key:h.key,t:h.el.currentTime||0};
    if(!h&&MU.tm&&MU.tmAt)return {ctx:c,sil:Math.max(1,(MU.tmAt-Date.now())/1000)};return c?{ctx:c,sil:null}:null;}
  /* v4.19 käyttäjä: KAMERA VEDEN ALLA → musiikki tauolle. Soiva kappale häipyy (MUC.UW_OUT) ja sen kohta tallentuu; veden alla ei ala uutta
     (muStart, paitsi tauko/valikko). Pinnalla sama kappale jatkuu kohdastaan (MUC.UW_IN) tai odottava hiljaisuus jatkuu – jos konteksti ei vaihtunut
     (kuolema, portti). Tunnelma- ja ääniefektit eivät kulje tätä kautta. main.js musicTick kutsuu. */
  function muUw(on){on=!!on;if(on===!!MU.uw)return;MU.uw=on;
    if(on){var h=MU.cur;MU.svU=muSave();muClear();if(h&&!h.done){if(h.jb)muJbDrop();muKill(h,MUC.UW_OUT);MU.cur=null;}return;}
    var sv=MU.svU;MU.svU=null;if(MU.cur||!MU.ctx)return;if(sv&&sv.ctx===MU.ctx)muResume(sv,.05,MUC.UW_IN);else{var ty=muType(MU.ctx);muLater(ty==='bio'||ty==='dun'?muRnd(MUC.JOIN_MIN,MUC.JOIN_MAX):1,function(){muStart(MUC.IN);});}}
  function muResume(sv,dl,fi){muLater(dl,function(){if(sv.key&&BS.man&&BS.man[sv.key]){MU.force=sv.key;MU.forceT=sv.t;muStart(fi==null?MUC.IN:fi);}
      else if(sv.sil!=null)muLater(sv.sil,function(){muStart(MUC.IN);});else muStart(MUC.IN);});}
  function muSet(c,f){var o=MU.ctx;if(c===o)return;var to=muType(c),fo=muType(o);
    if(MU.jb){if(c&&to!=='boss'&&to!=='once'&&muJbLive()){muJbCtx(c,o,to,fo);return;}MU.jbSv=MU.jb.sv||null;muJbDrop();}   // v4.00 musiikkilista: kuunneltava kappale soi loppuun, pomo/tapahtuma/pysäytys keskeyttää
    if(c==='tauko'&&o&&fo!=='menu')MU.svP=muSave();
    else if((to==='boss'||to==='once')&&(fo==='bio'||fo==='dun'))MU.svE=muSave();
    MU.ctx=c;MU.q=null;   // v3.70 jono kuuluu vain kontekstille, jolle se annettiin (__mus.queue)
    if(o==='tauko'&&c&&c!=='valikko'){var P=MU.svP;MU.svP=null;if(P&&(P.ctx===c||(muType(P.ctx)===to&&(to==='bio'||to==='dun')))){muClear();if(MU.cur){muKill(MU.cur,MUC.PAUSE_OUT);MU.cur=null;}muResume(P,MUC.PAUSE_OUT+.2);return;}}
    if((to==='bio'||to==='dun')&&(fo==='boss'||fo==='once')){var E=MU.svE,win=fo==='boss'||o==='vend'||o==='cred',dl=win?MUC.WIN_SIL:3;MU.svE=null;if(win)MU.winAt=Date.now();muClear();if(MU.cur){muKill(MU.cur,MUC.OUT);MU.cur=null;}
      if(E&&muType(E.ctx)===to)muResume(E,dl);else muLater(win?MUC.WIN_SIL+muSil(120):muRnd(MUC.JOIN_MIN,MUC.JOIN_MAX),function(){muStart(MUC.IN);});return;}   // v3.47 voiton jälkeen ei uutta kappaletta heti: normaali hiljaisuus
    if(o==='tauko'&&MU.cur&&c!=='valikko'){muClear();muKill(MU.cur,MUC.PAUSE_OUT);MU.cur=null;}   // v3.45 taukovalikosta peliin: nopeampi häivytys
    if(!c){MU.svP=MU.svE=null;muClear();if(MU.cur){muKill(MU.cur,f==null?MUC.OUT:f);MU.cur=null;}return;}
    if(to==='menu'){muClear();muSwap(.05,MUC.OUT);return;}
    var port=(to==='bio'&&fo==='dun')||(to==='dun'&&(fo==='bio'||fo==='dun'));   // portaali / luolan suu: nopea häivytys
    if(to==='bio'){
      if(fo==='bio')return;   // v3.43 biomin vaihto: kappale soi loppuun / hiljaisuus jatkuu (seuraava valitaan sen hetken biomin mukaan)
      muClear();if(MU.cur){muKill(MU.cur,port?MUC.PORT:MUC.OUT);MU.cur=null;}muLater(muRnd(MUC.JOIN_MIN,MUC.JOIN_MAX),function(){muStart(MUC.IN);});return;}
    if(to==='dun'){muSwap(MUC.IN,port?MUC.PORT:MUC.OUT);return;}   // ulottuvuus / Hautakumpu: heti (saapumisääni voi viivästyttää, __mus.hold)
    if(to==='boss'){muSwap(1.5,c==='vboss'?MUC.OUT:MUC.EV_OUT);return;}
    muSwap(.3,c==='vend'?MUC.EV_OUT:c==='cred'?MUC.OUT:MUC.REC);}   // voittotunnus, ennätyskala, v3.61 lopputekstit (edellinen häipyy 2,5 s)
  /* v3.45 hallittu lopetus: odotetaan enintään maxW s seuraavaan lopetuskohtaan (manifestin cut = työkalun löytämät notkot/fraasien rajat),
     häivytetään siinä CUT_FO s (alkaa 0,5 s ennen kohtaa); ei kohtaa → häivytys 3 s heti. Sen jälkeen minitauko MINI_MIN–MAX s ja uusi kappale (sen hetken soittolista). */
  function muEndSoon(maxW){var h=MU.cur;if(!h||h.done||h.ending||h.jb)return false;var t=h.el.currentTime||0,C=(BS.man&&BS.man[h.key]&&BS.man[h.key].cut)||[],tg=null;maxW=maxW==null?MUC.CUT_W:maxW;
    for(var i=0;i<C.length;i++)if(C[i][0]>t+.6&&C[i][0]<=t+maxW){tg=C[i][0];break;}
    h.ending=tg==null?'fade':tg;var wait=tg==null?0:Math.max(0,tg-t-.5),fo=tg==null?3:MUC.CUT_FO;
    h.et=setTimeout(function(){if(MU.cur!==h||h.done)return;MU.cur=null;muKill(h,fo);var c=MU.ctx;if(muType(c)==='bio'||muType(c)==='dun')muLater(fo+muRnd(MUC.MINI_MIN,MUC.MINI_MAX),function(){muStart(MUC.IN);});},wait*1000);return true;}
  /* v3.45 DEV: musiikin odotus ohi – nykyiseen tilanteeseen sopiva kappale heti (soiva vaihtuu häivyttäen toiseen) */
  function muNow(){if(!MU.ctx)return false;MU.hold=0;muJbDrop();var h=MU.cur;if(h){MU.cur=null;muClear();muKill(h,1);muLater(Math.max(.1,1-MUC.OVL),function(){muStart(.5);});return true;}muClear();return muStart(.5);}
  /* v3.46 biomin oma kappale nopeammin: hiljaisuuden aikana jäljellä oleva odotus lyhennetään sec sekuntiin (vain jos edellinen loppui yli minGap s sitten) */
  function muSoon(sec,minGap){if(muType(MU.ctx)!=='bio'||MU.cur||!MU.tm||MU.jb)return false;   /* v4.33 odottava kuunneltava pitää ajastimensa */if(MU.endAt&&Date.now()-MU.endAt<(minGap||45)*1000)return false;
    if((MU.tmAt||0)-Date.now()<=sec*1000)return false;muClear();muLater(sec,function(){muStart(MUC.IN);});return true;}
  function muTry(){if(MU.pend&&!MU.cur&&!MU.tm)muStart(MU.pend.fi);}
  /* v3.43 kick: maailmassa hiljaisuuden aikana tapahtumaan liittyvä kappale (yön uhka, kalastus) saa alkaa heti */
  function muKick(){if(muType(MU.ctx)!=='bio'||MU.cur||MU.jb)return false;muClear();return muStart(MUC.IN);}
  /* v3.61 käyttäjä: päävalikon oma kappale (paavalikko) alkaa, kun käynnistyksen latausnäyttö päättyy (index.html __ldDone); pitkän intron teema häivytetään pois */
  function muMenu(){if(MU.menuDone)return true;if(MU.ctx&&MU.ctx!=='valikko')return false;MU.menuDone=true;MU.m1=true;   /* v3.66 kerran: latauksen puolivälissä tai lopussa */MU.menuF=1;if(MU.ctx!=='valikko'){muSet('valikko');return true;}
    if(MU.cur&&!MU.cur.done&&MU.cur.key&&MU.cur.key.indexOf('mu/valikko/teema_')===0)return true;   // v3.65 käyttäjä: pitkän intron teema soi valikossa loppuun, sitten päävalikon kappale (menuF)
    muSwap(.8,MUC.OUT);return true;}
  /* v4.00 MUSIIKKILISTA (käyttäjä 11.12.: asetukset › Äänet ja musiikki › Musiikit, pelin läpäisyn jälkeen / DEV): kaikki kappaleet, yksi kerrallaan,
     samat häivytykset ja äänitaso. Kuuntelun alkaessa normaali toisto tallennetaan (MU.jb.sv = muSave) ja soiva kappale häivytetään (JB_OUT);
     kun kuunneltu kappale loppuu tai pysäytetään, normaali toisto jatkuu: keskeytynyt kappale kohdastaan (JB_BACK s:n päästä) tai kontekstin oma
     tavallinen hiljaisuus/arvonta (muAfter). Kontekstin vaihtuessa (tauko → peli) kappale soi loppuun; pomo, voittotunnus, ennätys tai pysäytys keskeyttää. */
  var MUJ={OUT:.7,IN:.4,BACK:2,SEEK:20,FAST:.4};   // v4.08 OUT 1 → .7 s ("fadeaa pois äkkiä")
  /* v4.08 kuuntelun hiljennys: kun musiikkilista on käytössä (MU.jb: kappale soi tai odottaa alkuaan), muut äänet (__acSfx) häipyvät JBD.OUT s:ssa;
     palaavat JBD.IN s:n häivytyksellä vasta, kun listalta ei ole soinut mitään JBD.BACK s. */
  var JBD={OUT:.5,IN:2,BACK:3,on:false,t:0};
  function jbDuckSet(k,d){var ac=BS.ac;BS.duck=!k;if(!ac||!window.__acSfx)return;var g=window.__acSfx(ac);try{var t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(k,t+d);}catch(e){g.gain.value=k;}}
  function jbDuckTick(){var now=Date.now();if(MU.jb){JBD.t=now;if(!JBD.on){JBD.on=true;jbDuckSet(0,JBD.OUT);}}else if(JBD.on&&now-JBD.t>=JBD.BACK*1000){JBD.on=false;jbDuckSet(1,JBD.IN);}}
  setInterval(jbDuckTick,150);
  function muJbDrop(){MU.jb=null;if(MU.jbNext){MU.jbNext=0;MU.force=null;MU.pend=null;}}   // kuuntelu päättyy ilman jatkoa (odottava kuunneltava ei saa alkaa tavallisena)
  function muJbOn(){var h=MU.cur;return !!(MU.jb&&h&&h.jb&&!h.done);}
  /* v4.33 KORJAUKSET 177: kuunneltava soi TAI odottaa alkuaan (edellinen häipyy / ääni lukossa) – tilanteen vaihto (esim. tauko 15 s → taukomusiikki) ei saa pudottaa sitä. Pysäytetty (jb.stop) ei ole elossa. */
  function muJbLive(){return !!(MU.jb&&!MU.jb.stop&&(muJbOn()||!MU.cur));}
  function muJbPlay(k){if(!BS.man||!BS.man[k])return false;if(!MU.jb)MU.jb={sv:muSave()};MU.jb.key=k;MU.jb.stop=0;
    muClear();var h=MU.cur,dl=.05;if(h){MU.cur=null;muKill(h,MUJ.OUT);dl=Math.max(.05,MUJ.OUT-MUC.OVL);}
    for(var i=0;i<MU.live.length;i++){var o=MU.live[i];if(o!==h&&o.done&&!o.el.paused){muFade(o,0,MUJ.FAST);dl=Math.max(dl,MUJ.FAST);}}   // yhä häipyvä kappale (esim. pysäytys 2,5 s) pois nopeasti: vain yksi kerrallaan
    muLater(dl,function(){if(!MU.jb||MU.cur)return;MU.force=k;MU.forceT=0;MU.jbNext=1;muStart(MUJ.IN);});return true;}   // ääni lukossa → odottaa (MU.pend), muTry jatkaa kuunneltavana
  function muJbStop(){if(!MU.jb)return false;MU.jb.stop=1;var h=MU.cur;if(h&&h.jb){MU.cur=null;muKill(h,MUJ.OUT);}muClear();muLater(MUJ.OUT,muJbBack);return true;}
  function muJbBack(){var J=MU.jb;muJbDrop();var c=MU.ctx;if(!c||MU.cur)return;var sv=J&&J.sv,t=muType(c);
    if(sv&&sv.key&&BS.man&&BS.man[sv.key]&&(sv.ctx===c||(muType(sv.ctx)===t&&(t==='bio'||t==='dun')))){muResume(sv,MUJ.BACK);return;}
    if(sv&&sv.ctx===c&&sv.sil!=null){muLater(sv.sil,function(){muStart(MUC.IN);});return;}
    if(t==='boss'||t==='once'){muLater(.3,function(){muStart(MUC.IN);});return;}
    muAfter(c,0);}
  // konteksti vaihtuu kuuntelun aikana: normaalin toiston tallenne päivitetään uuteen tilanteeseen
  function muJbCtx(c,o,to,fo){MU.ctx=c;MU.q=null;MU.svE=null;
    if(o==='tauko'&&c!=='valikko'){var P=MU.svP;MU.svP=null;MU.jb.sv=P||null;}
    else if(c==='tauko'){MU.svP=MU.jb.sv&&muType(MU.jb.sv.ctx)!=='menu'?MU.jb.sv:null;MU.jb.sv=null;}
    else if(fo==='menu'||to==='menu')MU.jb.sv=null;}
  function muJbSeek(d){var h=MU.cur;if(!muJbOn())return false;var el=h.el,D=el.duration||h.dur||0;try{el.currentTime=Math.max(0,Math.min(D>2?D-1:0,(el.currentTime||0)+d));}catch(e){return false;}return true;}
  function muJbState(){var h=MU.cur,on=muJbOn();return {on:on,key:on?h.key:(MU.jb&&MU.jb.key)||null,t:on?h.el.currentTime||0:0,dur:on?(h.el.duration||h.dur||0):0,wait:!!(MU.jb&&!on)};}
  function muJbList(){var L=[],k;if(!BS.man)return L;for(k in BS.man)if(k.indexOf('mu/')===0)L.push({key:k,cat:k.split('/')[1],title:muTitle(k),dur:BS.man[k].dur||0});return L;}
  window.__mus={uw:muUw,set:muSet,menu:muMenu,soon:muSoon,gate:function(f){MU.gate=f;},kick:muKick,endSoon:muEndSoon,now:muNow,title:muTitle,want:function(c){muSet(c);},stop:function(f){muSet(null,f);},hold:function(ms){MU.hold=Math.max(MU.hold,Date.now()+ms);},
    play:function(k,fi){if(!BS.man||!BS.man[k]||!MU.ctx)return false;muClear();if(MU.cur){muKill(MU.cur,1);MU.cur=null;}MU.force=k;MU.forceT=0;return muStart(fi==null?.05:fi);},   // v3.72 tietty kappale heti (lopputekstien ajoitettu loppukappale)
    queue:function(l){MU.q=l&&l.length?l.filter(function(k){return BS.man&&BS.man[k];}):null;},   // v3.70 kerran soitettavan kontekstin (lopputekstit) seuraavat kappaleet järjestyksessä
    apply:function(){try{window.__acMaster();}catch(e){}var h=MU.cur;if(h&&!h.done)muFade(h,h.plain?Math.min(1,muVol()):muVol(),.08);},
    has:function(p){if(!BS.man)return false;for(var k in BS.man)if(k.indexOf(p)===0)return true;return false;},   // v2.86
    get state(){return {ctx:MU.ctx,want:MU.ctx,playing:!!MU.cur,track:MU.cur&&MU.cur.key,ending:!!(MU.cur&&MU.cur.ending),t:MU.cur?MU.cur.el.currentTime:0,gap:!!MU.tm,pend:!!MU.pend,q:MU.q?MU.q.slice():[]};},pick:muPick,
    jb:{play:muJbPlay,stop:muJbStop,seek:muJbSeek,list:muJbList,get state(){return muJbState();},C:MUJ,D:JBD,duckTick:jbDuckTick},   // v4.00 musiikkilista
    C:MUC,_mu:MU,_bs:BS,LOOP:LOOP,LP:MU_LOOP,loopTick:muLoopTick};   // v4.08 saumaton pomosilmukka
  function hintIco(on){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>'+(on?'<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>')+'</svg>';}
  /* v2.73: merkki häipyy 2 s:n (SND_HINT_MIN) jälkeen, jos ei napautettu (äänet aukeavat silti myöhemmästä painalluksesta); napautus: "Äänet päällä"
     hetken ja häivytys heti, ja odottava aloitusjakso / HIIDENMAA-otsikko alkaa saman tien (BS.onUnlock). Avaava napautus ei ohita jaksoa – vasta seuraava. */
  function hintFade(h,ms){setTimeout(function(){h.classList.add('out');setTimeout(function(){if(h.parentNode)h.parentNode.removeChild(h);},900);},ms);}
  function hintShow(){var h=document.createElement('div');h.id='sndHint';h.innerHTML=hintIco(false)+'<span>Napauta näyttöä kuullaksesi äänet</span>';document.body.appendChild(h);BS.hint=h;BS.shown=performance.now();
    requestAnimationFrame(function(){h.classList.add('in');});BS.hintT=setTimeout(function(){if(!BS.unlocked&&BS.hint===h){BS.hint=null;hintFade(h,0);}},SND_HINT_MIN);}
  /* v3.50 MOBIILI: iPhone hyväksyy äänen avauksen vasta sormen nostosta (touchend), ei kosketuksen alusta → puhelimella myös touchend. Saman eleen aikana
     soitetaan tyhjä hetki (ei ääntä, vain WebAudion avaus) ja valmistellaan musiikin ensimmäinen soitin (MU.prime), jotta valikon musiikki saa soida ilman uutta napautusta. */
  var MU_SIL='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';   // 0,1 s hiljaisuutta (tyhjä tiedosto ei kelpaa iPhonelle soittimen avaukseen)
  /* iPhone: äänettömällä kytkimellä WebAudio on mykkä, ellei istunto ole 'playback' (iOS 17–) → äänet ja musiikki kuuluvat kuten videoissa */
  function mobSess(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}}if(MB.on)mobSess();
  function mobPrime(){if(!MB.on||!BS.ac)return;mobSess();try{var b=BS.ac.createBuffer(1,1,22050),sr=BS.ac.createBufferSource();sr.buffer=b;sr.connect(BS.ac.destination);sr.start(0);}catch(e){}
    function pe(){var el=new Audio();el.crossOrigin='anonymous';el.src=MU_SIL;el.setAttribute('playsinline','');var pr=el.play();if(pr&&pr.then)pr.then(function(){el.__ok=true;},function(){});return el;}
    try{if(!MU.prime&&!MU.cur)MU.prime=pe();if(MU.pool.length<1)MU.pool.push(pe());}catch(e){}}   // v3.65 toinen avattu soitin vaihtoja varten (vanha häipyy, uusi alkaa)
  /* v3.65 varmistus: jos selain esti kappaleen (MU.pend), seuraava kosketus / napsautus / näppäin käynnistää sen (soitto eleen sisällä on aina sallittu) */
  function muRetry(){if(BS.unlocked&&MU.pend&&!MU.cur&&!MU.tm)muTry();}addEventListener('touchend',muRetry,true);addEventListener('mousedown',muRetry,true);addEventListener('keydown',muRetry,true);
  function unlock(e){if(BS.gate)gateHide();if(BS.unlocked||!BS.ac)return;if(MB.on)mobPrime();BS.ac.resume().then(function(){if(BS.ac.state!=='running')return;BS.unlocked=true;muTry();
      removeEventListener('mousedown',unlock,true);removeEventListener('keydown',unlock,true);removeEventListener('touchstart',unlock,true);removeEventListener('touchend',unlock,true);if(BS.onUnlock)BS.onUnlock();clearTimeout(BS.hintT);var h=BS.hint;if(!h)return;BS.hint=null;
      h.innerHTML=hintIco(true)+'<span>Äänet päällä</span>';h.classList.add('onS');hintFade(h,600);}).catch(function(){});
    if(window.__splashOn||(typeof state!=='undefined'&&state==='intro')){e.stopImmediatePropagation();e.stopPropagation();}}   // avaava painallus ei ohita jaksoa/introa
  /* v3.50 MOBIILI: aloitusnappi mustan näytön keskellä ("Napauta pelataksesi"); sen napautus avaa äänet ja musiikin ja käynnistää aloitusjakson. Tietokoneella ennallaan (kaiutinmerkki). */
  /* v4.30 KORJAUKSET 175: maailman käynnistys sivun uudelleenlatauksella (uusi maailma / eri kartta tai seed, hmo_pending) ei näytä aloitusnappia –
     ennen puhelimella musta "Napauta pelataksesi" -näkymä ja maailman lataus odotti napautusta (näytti jäätymiseltä). Äänet avautuvat ensimmäisestä kosketuksesta (unlock). */
  var gate=MB.on&&!pend&&(sndLocked||/[?&]mobgate=1/.test(Q));
  function gateShow(){var g=document.createElement('div');g.id='mobGate';
    g.innerHTML='<div class="mgB" role="button">Napauta pelataksesi</div>';
    document.body.appendChild(g);BS.gate=g;requestAnimationFrame(function(){g.classList.add('in');});
    g.addEventListener('touchstart',function(){g.classList.add('press');},{passive:true});
    g.addEventListener('touchend',function(e){if(e.cancelable)e.preventDefault();mobPrime();try{if(BS.ac&&BS.ac.state!=='running')BS.ac.resume();}catch(er){}if(BS.gate)gateHide();},{passive:false});   // estää jälkikäteisen hiiritapahtuman (ei ohita jaksoa)
    g.addEventListener('click',function(){if(BS.gate)gateHide();});}
  function gateHide(){var g=BS.gate;if(!g)return;BS.gate=null;g.classList.add('out');setTimeout(function(){if(g.parentNode)g.parentNode.removeChild(g);},650);if(BS.onGate)BS.onGate();}
  if(sndLocked||gate){addEventListener('mousedown',unlock,true);addEventListener('keydown',unlock,true);addEventListener('touchstart',unlock,{capture:true,passive:true});
    if(MB.on)addEventListener('touchend',unlock,{capture:true,passive:true});
    /* v4.65 käyttäjä: latausnäytöissä (maailman käynnistys, liittyminen) ei enää äänimerkkiä – äänet avautuvat ensimmäisestä painalluksesta joka tapauksessa.
       Merkki näkyy vain sivun ensimmäisellä avauksella, koska selain estää äänen ennen ensimmäistä painallusta. */
    var hs=gate?gateShow:pend?function(){}:hintShow;if(document.body)hs();else document.addEventListener('DOMContentLoaded',hs);}
  /* puhelimella äänet voivat lukittua uudelleen (iPhone: puhelu, sovelluksen vaihto) → jokainen sormen nosto avaa ne ja yrittää odottavaa musiikkia */
  if(MB.on)addEventListener('touchend',function(){var ac=BS.ac;if(!ac||!BS.unlocked)return;if(ac.state!=='running')ac.resume().then(muTry).catch(function(){});else muTry();},{capture:true,passive:true});
  window.__boot0={sndLocked:sndLocked,BS:BS,SND_DELAY:SND_DELAY,SND_HINT_MIN:SND_HINT_MIN};
  var S=document.getElementById('splash');
  if(MB.on&&S){var spk=S.querySelector('.spSkip');if(spk)spk.textContent='Napauta ohittaaksesi';}   // v4.07 käyttäjä: puhelimella oikea ohje (ei näppäintä)
  /* v3.58 käyttäjä: aloitusnäytön ohje puhelimen ja selaimen mukaan (ennen vain iPhone). Ei näytetä, jos peli on jo avattu aloitusnäytöltä. */
  function homeStand(){try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;}catch(e){return false;}}
  function homeTip(ua,sa,tp,ios){if(sa)return '';var P='Paras kokemus: lisää Hiidenmaa aloitusnäytölle (',E='), niin peli aukeaa koko näytölle',H;
    if(ios||/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&tp>1))H='Jaa › Lisää Koti-valikkoon';
    else if(/Android/i.test(ua)){E+=' ja vaaka-asentoon';
      H=/SamsungBrowser/.test(ua)?'kolmen viivan valikko › Lisää sivu › Aloitusnäyttö':/Firefox/.test(ua)?'kolmen pisteen valikko › Lisää aloitusnäytölle':
        /EdgA|OPR|YaBrowser|UCBrowser|MiuiBrowser|HuaweiBrowser/.test(ua)?'selaimen valikko › Lisää aloitusnäytölle':'kolmen pisteen valikko › Asenna sovellus tai Lisää aloitusnäytölle';}
    else return '';return P+H+E+'.';}
  window.__homeTip=homeTip;
  /* v3.50 mobiili: varoitusvaiheessa puhelimen ohjeet tietokoneen "hiiri ja näppäimistö" -tekstin sijaan */
  if(MB.on&&S){var Wn=S.querySelector('.spWarn');if(Wn)Wn.innerHTML='<svg class="spDev spPh" viewBox="0 0 120 60" aria-hidden="true"><rect x="14" y="8" width="92" height="44" rx="9" fill="none" stroke="currentColor" stroke-width="3"/>'+
    '<circle cx="34" cy="38" r="8" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="34" cy="38" r="3" fill="currentColor"/><circle cx="88" cy="40" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="76" cy="30" r="4" fill="none" stroke="currentColor" stroke-width="2.5"/>'+
    '<path d="M98 22h0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'+
    '<b>Mobiiliversio</b><p>Pelaa <em>vaaka-asennossa</em>. Vasen peukalo liikuttaa,<br>oikealla vedolla käännät katsetta ja napautus käyttää kohdetta.</p>'+
    (function(t){return t?'<p class="spEsc">'+t+'</p>':'';})(homeTip(navigator.userAgent||'',homeStand(),navigator.maxTouchPoints|0,MB.ios));}
  /* v3.61 kivilogon SVG (aloitusjakso #spLogo ja lopputekstien logo, ending.js): sf = tunnusten pääte, jotta kaksi logoa eivät jaa suodattimia */
  window.__logoSvg=function(sf){sf=sf||'';var TX='<text x="500" y="176" text-anchor="middle" font-family="\'Cinzel Decorative\',\'Uncial Antiqua\',serif" font-weight="900" font-size="172" textLength="968" lengthAdjust="spacingAndGlyphs">HIIDENMAA</text>',ck='';
    for(var c=0;c<16;c++){var x=40+Math.random()*920,y=Math.random()<.5?30:200,d='M'+x.toFixed(0)+','+y;for(var k=0;k<8;k++){x+=(Math.random()-.5)*34;y+=(y<120?1:-1)*(10+Math.random()*14);d+=' L'+x.toFixed(0)+','+y.toFixed(0);}
      ck+='<path d="'+d+'" transform="translate(1.4,1.6)" stroke="rgba(255,235,200,.3)" stroke-width="1.5" fill="none"/><path d="'+d+'" stroke="#0e0804" stroke-width="'+(1.8+Math.random()*1.6).toFixed(1)+'" fill="none"/>';}
    return '<defs><linearGradient id="spSt'+sf+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8c2b6"/><stop offset=".5" stop-color="#8e887d"/><stop offset="1" stop-color="#4a463f"/></linearGradient><clipPath id="spClip'+sf+'">'+TX+'</clipPath>'+
      '<filter id="spGr'+sf+'" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .17  0 0 0 0 .14  0 0 0 -1.6 1.15"/></filter>'+
      '<filter id="spCv'+sf+'" x="-3%" y="-8%" width="106%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.8" result="b"/><feSpecularLighting in="b" surfaceScale="3.5" specularConstant=".9" specularExponent="20" lighting-color="#fff1d8" result="s"><feDistantLight azimuth="235" elevation="42"/></feSpecularLighting><feComposite in="s" in2="d" operator="in" result="s2"/><feComposite in="d" in2="s2" operator="arithmetic" k2="1" k3=".6"/></filter></defs>'+
      '<g filter="url(#spCv'+sf+')"><g clip-path="url(#spClip'+sf+')"><rect width="1000" height="230" fill="url(#spSt'+sf+')"/><rect width="1000" height="230" filter="url(#spGr'+sf+')"/>'+ck+'</g></g>';};
  if(!needSplash&&!needPerf&&!needTitle){startGame();window.__boot={needSplash:false,needPerf:false,needTitle:false,PERF_T:PERF_T,perfLevel:perfLevel};return;}
  loadThree(function(){});
  window.__splashOn=true;S.hidden=false;S.classList.toggle('noIntro',!needSplash);S.classList.toggle('first',needSplash);   // v1.66: ensikäynnillä ei ohitustekstiä (ohitus toimii silti)
  var spV=function(){var e=document.getElementById('spVer');if(e)e.textContent='Versio '+(window.HVB||'');};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',spV);else spV();

  /* ---------- HIIDENMAA-logo: kivi, satunnaiset halkeamat, viistovalo ---------- */
  if(needSplash||needTitle)document.getElementById('spLogo').innerHTML=window.__logoSvg('');

  /* ---------- suorituskykytesti: oma pieni metsänäkymä (puita, kiviä, ruohoa, varjot, sumu), kuormaltaan pelin Medium-tason luokkaa.
     0,8 s lämmittely (varjostimien käännös), sitten 5 s mittaus. ≥ 50 FPS → Medium, 35–50 → Medium-, 22–35 → Low+, < 22 → Low.
     Tulos: localStorage hmo_perf {fps, preset, idx, pend:1}; main.js ottaa esiasetuksen käyttöön ladattuaan (pend → 0). ---------- */
  var pf=null;
  /* v1.69: taso kapasiteetista (Medium-tason testinäkymän FPS × kuormakerroin): < 22 Low, 22 Low+, 30 Medium-, 40 Medium, 55 Medium+,
     75 High, 100 High+, ≥ 140 Ultra. Selain tahdistaa piirron näytön virkistystaajuuteen (yleensä 60 Hz), joten pelkkä FPS ei erota tehokkaita koneita. */
  function perfLevel(sc){var i=0;while(i<PT.length&&sc>=PT[i])i++;return i;}
  function perfStore(sc,fps){var i=perfLevel(sc);lsSet('hmo_perf',JSON.stringify({fps:Math.round(fps||sc),score:Math.round(sc),preset:LV[i],idx:i,pend:1,at:Date.now()}));return i;}
  function perfScene(cv){var T=window.THREE,W=innerWidth,H=innerHeight,r;
    try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){return null;}if(!r.getContext())return null;
    r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    var sc=new T.Scene(),fogC=new T.Color(0x2a2a30);sc.background=fogC;sc.fog=new T.Fog(fogC,30,150);
    var cam=new T.PerspectiveCamera(62,W/H,.1,400);
    sc.add(new T.HemisphereLight(0x8fa0b8,0x2a2418,.55));
    var sun=new T.DirectionalLight(0xffd6a0,1.1);sun.position.set(40,60,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
    var sh=sun.shadow.camera;sh.left=sh.bottom=-60;sh.right=sh.top=60;sh.far=200;sc.add(sun);
    for(var k=0;k<4;k++){var pl=new T.PointLight(0xff9a40,.7,22);pl.position.set(Math.cos(k*1.6)*30,3,Math.sin(k*1.6)*30);sc.add(pl);}
    function hgt(x,z){return Math.sin(x*.06)*2.2+Math.cos(z*.05)*2.6+Math.sin((x+z)*.13)*.8;}
    var g=new T.PlaneGeometry(240,240,200,200);g.rotateX(-Math.PI/2);var p=g.attributes.position;
    for(var i=0;i<p.count;i++)p.setY(i,hgt(p.getX(i),p.getZ(i)));g.computeVertexNormals();
    var gr=new T.Mesh(g,new T.MeshStandardMaterial({color:0x3d5228,roughness:.95}));gr.receiveShadow=true;sc.add(gr);
    var trunkM=new T.MeshStandardMaterial({color:0x4a3524,roughness:.9}),leafM=[0x2c4a24,0x35562a,0x284020].map(function(c){return new T.MeshStandardMaterial({color:c,roughness:.85});}),
      rockM=new T.MeshStandardMaterial({color:0x6a665e,roughness:.9}),tg=new T.CylinderGeometry(.25,.4,4,8),cg=new T.ConeGeometry(2,5.5,10),rg=new T.DodecahedronGeometry(1.2,1);
    var rnd=function(){return Math.random();},CR=[];
    for(i=0;i<230;i++){var a=rnd()*6.283,d=8+rnd()*100,x=Math.cos(a)*d,z=Math.sin(a)*d,y=hgt(x,z),s=.7+rnd()*.7;
      var t=new T.Mesh(tg,trunkM);t.position.set(x,y+2*s,z);t.scale.setScalar(s);t.castShadow=t.receiveShadow=true;sc.add(t);
      var cr=new T.Mesh(cg,leafM[i%3]);CR.push(cr);cr.position.set(x,y+(4+2.4)*s,z);cr.scale.setScalar(s);cr.castShadow=cr.receiveShadow=true;sc.add(cr);}
    for(i=0;i<60;i++){a=rnd()*6.283;d=6+rnd()*90;x=Math.cos(a)*d;z=Math.sin(a)*d;var rk=new T.Mesh(rg,rockM);rk.position.set(x,hgt(x,z)+.3,z);rk.scale.set(.6+rnd(),.4+rnd()*.6,.6+rnd());rk.rotation.y=rnd()*6;rk.castShadow=rk.receiveShadow=true;sc.add(rk);}
    var bl=new T.PlaneGeometry(.12,.7,1,2);bl.translate(0,.35,0);var gm=new T.InstancedMesh(bl,new T.MeshLambertMaterial({color:0x5f7a34,side:T.DoubleSide}),24000),o=new T.Object3D();
    for(i=0;i<24000;i++){a=rnd()*6.283;d=rnd()*70;x=Math.cos(a)*d;z=Math.sin(a)*d;o.position.set(x,hgt(x,z),z);o.rotation.set(0,rnd()*6.28,0);o.scale.setScalar(.6+rnd()*.8);o.updateMatrix();gm.setMatrixAt(i,o.matrix);}
    sc.add(gm);
    return {r:r,frame:function(t){for(var j=0;j<CR.length;j++){CR[j].rotation.z=Math.sin(t*1.3+j)*.05;CR[j].rotation.x=Math.cos(t*1.1+j*.7)*.04;}   /* v1.65: tuulen heilunta = matriisipäivityksiä kuten pelissä (CPU-kuorma) */
      var a=t*.09;cam.position.set(Math.cos(a)*34,hgt(Math.cos(a)*34,Math.sin(a)*34)+7,Math.sin(a)*34);cam.lookAt(Math.cos(a+1.1)*6,3,Math.sin(a+1.1)*6);for(var q=0;q<(this.mult||1);q++)r.render(sc,cam);},
      kill:function(){cv.style.display='none';sc.traverse(function(m){if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose();});r.dispose();try{r.forceContextLoss();}catch(e){}}};}
  function perfRun(done){var el=S.querySelector('.spPerf'),P=el.querySelector('.ppPanel'),cv=el.querySelector('canvas');
    P.innerHTML='<b>Suorituskykytesti</b><p>Mitataan, kuinka sujuvasti Hiidenmaa pyörii koneellasi, jotta grafiikka voidaan säätää sopivaksi. Testi kestää '+PERF_T+' sekuntia.</p>'+
      '<div class="pBar"><i id="ppB"></i></div><div class="pRow"><span id="ppT">Valmistellaan…</span><span id="ppF"></span></div>';
    loadThree(function(){if(over)return;var G=window.THREE?perfScene(cv):null;
      if(!G){P.innerHTML='<b>Suorituskykytesti ohitettiin</b><p>3D-grafiikkaa ei voitu käynnistää testiä varten. Peli käyttää oletusasetuksia.</p>';pf={end:true};done(null);return;}
      /* v1.69: kuormaportaat. 0–2,5 s normaali kuorma (1×), sitten 2× ja 4× (näkymä piirretään 2 tai 4 kertaa ruutua kohden), jos edellinen
         porras pysyi ≥ 45 FPS:ssä – näin nähdään koneen varaa näytön tahdistuksen (60 Hz) yli. Vakautumisaika: kuinka nopeasti 0,5 s:n
         liukuva FPS nousee 90 %:iin 1×-portaan tasosta; hidas nousu (> 1,5 s) pienentää tulosta enintään 20 %. */
      var t0=performance.now(),last=t0,warm=1.2,b=document.getElementById('ppB'),tt=document.getElementById('ppT'),ff=document.getElementById('ppF'),sh=0,
        PH=[{a:0,e:2.5,m:1,F:[]},{a:2.5,e:4.7,m:2,F:[]},{a:4.7,e:7,m:4,F:[]}],R=[],cur=0;
      pf={g:G,stop:function(){if(pf&&pf.raf)cancelAnimationFrame(pf.raf);}};
      function robust(F){var a=F.slice().sort(function(x,y){return x-y;}),k=a.length>20?Math.ceil(a.length*.03):0,s=0;a=a.slice(0,a.length-k);for(var j=0;j<a.length;j++)s+=a[j];return a.length?a.length/Math.max(.001,s):0;}
      function result(){var f1=robust(PH[0].F),top=PH[0];for(var j=1;j<3;j++)if(PH[j].F.length>8)top=PH[j];var sc=robust(top.F)*top.m;
        var ramp=0,acc=[];for(var j=0;j<R.length;j++){acc.push(R[j]);while(acc.length&&R[j][0]-acc[0][0]>.5)acc.shift();var s2=0;for(var q=0;q<acc.length;q++)s2+=acc[q][1];if(R[j][0]>.5&&acc.length/Math.max(.001,s2)>=f1*.9){ramp=Math.max(0,R[j][0]-.5);break;}}
        if(ramp>1.5)sc*=Math.max(.8,1-(ramp-1.5)*.1);
        /* tasaisuus 1×-portaalta: osuus ruuduista, jotka kestävät > 1,6 × mediaani (nykäisyt). Yli 5 % nykiviä → tulosta alas enintään 25 %,
           jotta heikko tai epätasainen kone saa varmasti kevyemmän asetuksen. */
        var A=PH[0].F.slice().sort(function(x,y){return x-y;}),med=A.length?A[A.length>>1]:0,st=0;for(var j=0;j<A.length;j++)if(A[j]>med*1.6)st++;st=A.length?st/A.length:0;
        if(st>.05)sc*=Math.max(.75,1-(st-.05)*2);
        return {f1:f1,sc:sc,m:top.m,fm:robust(top.F),ramp:ramp,st:st};}
      (function loop(){var now=performance.now(),dt=Math.min(.5,(now-last)/1000),t=(now-t0)/1000,m=t-warm;last=now;
        if(m>0){var ph=PH[cur];if(cur<2&&m>=PH[cur+1].a){var f=robust(ph.F);if(f>=45)cur++;else{PH[cur+1].a=PH[cur].a;PH[cur+1].F=PH[cur].F;PH[cur+1].m=PH[cur].m;cur++;}}
          ph=PH[cur];G.mult=ph.m;}
        try{G.frame(t);}catch(e){pf.err=1;}
        if(m>0){var P2=PH[cur];if(m-P2.a>.3||cur===0)P2.F.push(dt);if(cur===0)R.push([m,dt]);}
        var k=Math.max(0,Math.min(1,m/PERF_T));b.style.width=(k*100)+'%';
        if(m>0){tt.textContent='Mitataan… '+Math.max(0,Math.ceil(PERF_T-m))+' s';if(now-sh>250){sh=now;var F=PH[cur].F,fr=F.length?robust(F.slice(-20)):0;ff.textContent=Math.round(fr)+' FPS'+(PH[cur].m>1?' · kuorma '+PH[cur].m+'×':'');}}
        if(m>=PERF_T||pf.err){perfFinish();return;}pf.raf=requestAnimationFrame(loop);})();
      pf.partial=function(){return PH[0].F.length>30?result().sc:-1;};
      function perfFinish(){var r=pf.err?{f1:0,sc:0,m:1,fm:0,ramp:0,st:0}:result();pf.stop();pf.end=true;var i=perfStore(r.sc,r.f1),f=Math.round(r.f1),sc=Math.round(r.sc),
        lvl=sc>=140?'Erinomainen':sc>=75?'Sujuva':sc>=40?'Hyvä':sc>=22?'Kohtalainen':'Raskas';
        el.classList.add('res');
        P.innerHTML='<small class="pHead">Suorituskykytesti valmis</small><b>Tulos: '+f+' FPS <small>('+lvl+')</small></b>'+
          '<p class="pDet">Suorituskykyindeksi <em>'+sc+'</em>'+(r.m>1?' (kuormalla '+r.m+'×: '+Math.round(r.fm)+' FPS)':'')+' · tasaantui '+r.ramp.toFixed(1).replace('.',',')+' s:ssa · tasaisuus '+Math.round((1-(r.st||0))*100)+' %</p>'+
          '<p>Grafiikka-asetukset säädettiin automaattisesti suorituskyvyn mukaan.</p><p class="pRec">Grafiikkavalinnan suositus: <em>'+LV[i]+'</em></p>'+
          '<p class="pTip">Voit vaihtaa grafiikkaa milloin tahansa itse: <em>Asetukset › Grafiikka</em> (esiasetus-liukusäädin tai yksittäiset asetukset).</p><div class="pBar t"><i></i></div>';
        setTimeout(function(){G.kill();},400);pf.tm=setTimeout(function(){done(i);},RES_T*1000);}
      pf.finish=perfFinish;});}

  /* ---------- jakson ohjaus ---------- */
  var ST=[];if(needSplash)ST.push(['spStudio',3500],['spTitle',9400],['spWarn',9000]);if(needPerf)ST.push(['spPerf',0]);if(needSplash||needPerf)ST.push(['spTrans',3500]);else ST.push(['spTitle',7300]);
  var i=-1,tm=0,st=performance.now(),over=false;
  function show(n){var all=S.querySelectorAll('.spStage');for(var j=0;j<all.length;j++)all[j].classList.remove('on');var el=S.querySelector('.'+n);if(n==='spTitle'){el.style.setProperty('--td',ST[i][1]+'ms');el.style.setProperty('--tw',(needSplash?1500:500)+'ms');}void el.offsetWidth;el.classList.add('on');S.classList.toggle('trans',n==='spTrans');}
  function next(){clearTimeout(tm);if(over)return;i++;if(i>=ST.length){end();return;}var n=ST[i][0];show(n);
    if(n==='spStudio'){window.__bootSnd('aloitus','studio');setTimeout(function(){if(!over)window.__mus.want('valikko');},Math.max(0,ST[i][1]-1000));}   // v3.61 käyttäjä: teema 1 s ennen logoa, vain pitkässä introssa
    else if(n==='spTitle'){if(needSplash){window.__mus.want('valikko');window.__bootSnd('aloitus','otsikko');}else window.__mus.menu();}   /* v3.66 käyttäjä: lyhyessä introssa päävalikon kappale alkaa heti ennen logoa (logo 0,5 s:n päästä, --tw) */
    else if(n==='spTrans')window.__bootSnd('aloitus','riimusiirtyma');   // v2.52 (v3.66 KORJAUKSET 135: oli jäänyt //-kommentin sisään v3.61:ssä)
    if(n==='spPerf')setTimeout(function(){if(!over)perfRun(function(){next();});},700);else tm=setTimeout(next,ST[i][1]);}
  function end(){if(over)return;over=true;clearTimeout(tm);S.classList.add('out');if(needSplash)lsSet('hmo_intro','1');
    removeEventListener('keydown',skip,true);removeEventListener('mousedown',skip,true);removeEventListener('touchstart',skip,true);
    if(pf&&pf.tm)clearTimeout(pf.tm);
    var ld=document.getElementById('loadScr');if(ld)ld.classList.add('enter');
    setTimeout(function(){window.__splashOn=false;if(S.parentNode)S.parentNode.removeChild(S);},750);
    setTimeout(startGame,1250);}   // latausnäytön sisääntulo ehtii valmiiksi ennen raskasta latausta
  /* Ohitus (v1.61): mikä tahansa näppäin (ei pelkät Shift/Ctrl/Alt/Meta eikä F-näppäimet, jottei Shift+F5 ohita heti) tai napsautus → suoraan latausnäyttöön. Kesken jäänyt testi: tulos, jos mitattu ≥ 1,5 s, muuten testi tulee
     uudelleen seuraavalla kerralla (oletusasetukset). */
  function skip(e){if(needSplash||BS.gate)return;   // v3.50 aloitusnapin kosketus ei ohita jaksoa
   // v1.71: ensikäynnin jaksoa (ml. suorituskykytesti) ei voi ohittaa
    if(e.type==='keydown'&&(e.repeat||/^(Shift|Control|Alt|Meta|OS|F\d+)/.test(e.key||'')))return;e.stopPropagation();if(e.cancelable)e.preventDefault();
    if(performance.now()-st<500)return;
    if(pf&&!pf.end){pf.stop();var f=pf.partial?pf.partial():-1;if(f>=0)perfStore(f);if(pf.g)pf.g.kill();pf.end=true;}
    else if(pf&&pf.g&&pf.end){/* tulos jo tallennettu */}
    end();}
  addEventListener('keydown',skip,true);addEventListener('mousedown',skip,true);addEventListener('touchstart',skip,{capture:true,passive:false});
  var seqT=gate?0:setTimeout(next,700+(sndLocked?SND_DELAY:0));   // v2.52: 2 s aikaa avata äänet ennen jaksoa
  BS.onGate=function(){if(i<0&&!over){clearTimeout(seqT);seqT=setTimeout(next,350);}};   // v3.50 mobiili: jakso alkaa aloitusnapista
  BS.onUnlock=function(){if(i<0&&!over){clearTimeout(seqT);seqT=setTimeout(next,250);}};   // v2.73 napautus → jakso alkaa heti
  window.__boot={needSplash:needSplash,needPerf:needPerf,needTitle:needTitle,PERF_T:PERF_T,RES_T:RES_T,perfLevel:perfLevel,perfRun:perfRun,skip:function(){skip({type:'mousedown',stopPropagation:function(){}});}};
})();
