/* Hiidenmaa – core.js
   Apuvälineet: matematiikka, kohina, satunnaisluvut */
'use strict';
window.__JSV='4.83';   // v1.58: versiotarkistus (index.html vertaa window.HV:hen; eroaa → välimuisti antoi vanhoja tiedostoja)
// KEHITYSTILA (v0.74; v1.82: oletus POIS, päälle Asetukset › Ohjaus ja ääni › alin rivi, localStorage hmo_devon, ?dev=1 vain omalla koneella: localhost/file – v3.79, julkaistussa pelissä vain salasanalla): DEV → kestävyys ei kulu, korkein taso (kaikki ohjeet auki), ei painorajaa,
// V pohjassa liikkuu 10× nopeammin (v0.77; ennen Alt/Ö), Ä avaa DEV-valikon (sää, aika, terveys, kylläisyys), vasemmassa alakulmassa merkki "DEV-tila". Poista käytöstä: DEV=false.
const DEV=(()=>{try{if(/[?&]dev=1/.test(location.search)&&/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname))localStorage.setItem('hmo_devon','1');
  if(sessionStorage.getItem('hmo_netjoin'))return sessionStorage.getItem('hmo_devg')==='1';   /* v4.49 vieraana DEV vain isännän luvalla (netdev.js) */
  return localStorage.getItem('hmo_devon')==='1';}catch(e){return false;}})();
// v0.93 DEV-täpät (DEV-valikko Ä, muistetaan selaimessa): god = ei voi kuolla eikä ota vahinkoa, food = ei nälkää, stam = rajaton kestävyys,
// lvl = korkein taso, weight = ei painorajaa. Oletus: aiemmat DEV-edut päällä, uudet pois.
// v1.91: bossLine = pomohuoneen ääriviiva ulottuvuudessa (Ö-valikko). v1.92: route = reittiviiva pomohuoneeseen (Ö), noclip = seinien ja
// esineiden läpi, lockTW = aika ja sää lukittu, freeze = maailma pysähtyy (vain pelaaja liikkuu) – Ä-valikon isot napit.
const DEVF=(()=>{const d={spd:1,tspd:1,free:0,god:0,food:0,stam:1,lvl:1,weight:1,fly:0,bossLine:0,route:0,noclip:0,lockTW:0,freeze:0,unseen:0,perf:0};if(!DEV)return d;try{Object.assign(d,JSON.parse(localStorage.getItem('hmo_dev')||'{}'));}catch(e){}d.spd=1;d.tspd=1;return d;})();   // v2.93 maailman ja pelin ajan nopeus alkavat aina 1×
/* v3.08 käyttäjä: DEV › Ilmaiset materiaalit (DEVF.free) – rakentaminen, valmistus, korjaus ja päivitys eivät vaadi eivätkä kuluta aineita */
function devFree(){return DEV&&!!DEVF.free;}
function hasReq(req){return devFree()||Object.entries(req).every(([id,n])=>invCount(id)>=n);}
function payReq(req){if(devFree())return;for(const [id,n] of Object.entries(req))invRemove(id,n);}
function devOn(k){return DEV&&!!DEVF[k];}
/* v3.61 LOPPUJAKSO (ending.js): ENDG.god = kuolemattomuus Kalmanvartijan kuolemasta peliin paluuseen, lock = valikot/paneelit/tauko estetty,
   noSave = ei tallennusta (poistuminen → pomo palaa maahan), mute = ei ilmoituksia. godOn() korvaa devOn('god'):n kaikissa vahinkopoluissa. */
const ENDG={god:0,lock:0,noSave:0,mute:0,q:[]};
// v3.61 loppujakson ilmoitusjono: keräysviestit (+) ja Kalmanvartijan kaatuminen pois, muut (taso, nimike …) näytetään voittoruudun jälkeen
function endMsgQ(t,cls){if(!/^\s*\+/.test(t)&&!/Kalmanvartija/.test(t)&&ENDG.q.length<8&&!ENDG.q.some(e=>e[0]===t))ENDG.q.push([t,cls]);}
function godOn(){return devOn('god')||!!ENDG.god;}
function saveDevF(){try{localStorage.setItem('hmo_dev',JSON.stringify(DEVF));}catch(e){}}

/* =========================================================
   HIIDENMAA – pieni viikinkihenkinen selviytymispeli
   ========================================================= */
const $=s=>document.querySelector(s);
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
/* v3.22 käyttäjä: animaatioiden pehmennys ruudunpäivitysnopeudesta riippumaton (esiasetus ei saa muuttaa ajoitusta). Vastaa 60 FPS:n kerrointa r/60 per ruutu,
   mutta toimii samoin millä tahansa FPS:llä (ennen Math.min(1, dt·r) → matalalla FPS:llä pehmennys hyppäsi suoraan perille = nykäys). */
/* v4.81 GFXN.snap: asetuksen vaihdon jälkeen kuvan liu'ut suoraan perille (gfxload.js gfxNow, vain kuvan funktiot) */
const GFXN={snap:false,q:0};
function kExp(r,dt){return GFXN.snap?1:1-Math.pow(Math.max(0,1-r/60),Math.max(0,dt)*60);}
function sstep(e0,e1,x){const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,z){let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)+9371;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);const a=hash2(xi,zi),b=hash2(xi+1,zi),c=hash2(xi,zi+1),d=hash2(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,z,o=4){let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=vnoise(x*f+i*17.3,z*f-i*9.1)*a;n+=a;a*=.5;f*=2.03;}return s/n;}
function ridge(x,z){let s=0,a=.5,f=1,n=0;for(let i=0;i<4;i++){s+=(1-Math.abs(vnoise(x*f+i*5.7,z*f+i*3.1)*2-1))*a;n+=a;a*=.5;f*=2.1;}return s/n;}
const rint=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const dist2=(ax,az,bx,bz)=>{const dx=ax-bx,dz=az-bz;return dx*dx+dz*dz;};
const V3=THREE.Vector3;
