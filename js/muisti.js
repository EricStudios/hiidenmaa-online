'use strict';
/* v4.93 MUISTI JA TURVALLINEN PALUU (käyttäjä: "korkeilla grafiikoilla puhelimella peli kaatui tai käynnistyi uudelleen", "käynnistää sivun oikeasti uudelleen, kun menee peliin",
   "jos pelaa gigaa ja vaihtaa lowiin, kaikki kuvan efektit jää"). Neljä asiaa, kaikki vain kuvasta ja muistista – pelin säännöt eivät lue näitä:
   1. memFree: kun Giga tai Mega laitetaan pois, sen mallit ja kuviot poistuvat oikeasti muistista (ennen noin 140 Mt jäi, KORJAUKSET 388).
   2. Puhelimen katot: varjokartat enintään PH_SUN / PH_PT, sään äänet puretaan vasta tarvittaessa (audio.js ambLite). KORJAUKSET 389.
   3. Kaatumisen jälkeen sama maailma aukeaa itse, grafiikka kevyempänä (merkki RUN_K, paluu boot.js crashBack). KORJAUKSET 390.
   4. pageStale: maailmaan mennään sivun oikealla uudelleenlatauksella, jos muistissa on edellinen maailma tai vaihdettu grafiikka. KORJAUKSET 391. */

/* ---------------- 1. LOW ON LOW: yksinkertainen valikko ---------------- */
/* Asetukset, jotka eivät kuulu esiasetuksiin ja jäivät siksi päälle Low'ssa. noAuto (automaattinen säätö pois) on pelaajan oma valinta, ei raskas asetus. */
const LOOK_X=['fx','noOpt'].concat(Object.keys(XGFX_MAX).filter(k=>k!=='noAuto')),LWM={mem:null,why:''},LOOK_LOW=1;
function lookClean(all){const m={},put=(k,v)=>{if(String(SET[k])!==String(v)){m[k]=SET[k];SET[k]=v;}};noptRestore();if(all){for(const k of MEGA_KEYS)put(k,false);for(const k of LOOK_X)put(k,SET_DEF[k]);if(+SET.mdl>1)put('mdl',1);}else put('fx',false);
  if(m.fx!==undefined&&typeof fxFree==='function')fxFree();return Object.keys(m).length?m:null;}
/* Laatu-säädin (settings.js). Low ja Low+ vievät myös Mega-/Giga-grafiikan, kuvan efektit ja raskaat lisät. Muut portaat eivät koske niihin: Giga ja Medium saa yhä pitää yhdessä.
   Tallennetut profiilit ja testit käyttävät yhä applyPresetiä, joka ei koske Mega-kytkimiin. */
function presetPick(i){LWM.mem=+i<=LOOK_LOW?lookClean(true)||LWM.mem:null;LWM.why=PRESET_N[i];if(LWM.mem)megaTryMark(false);applyPreset(i);}
/* Tavallinen-kortti: pelin oma ulkoasu ilman kuvan efektejä */
function lookPlain(){const m={fx:SET.fx};for(const k of MEGA_KEYS)m[k]=SET[k];const f=lookClean(false);megaLevel(0);LWM.mem=f?m:null;LWM.why='Tavallinen';}
function lookBack(){const m=LWM.mem;if(!m)return;LWM.mem=null;Object.assign(SET,m);saveSet();applyGfx();gfxChanged();}
function lookHTML(){const m=LWM.mem;if(!m)return '';const L=[];if(m.giga)L.push('Giga-grafiikka');else if(m.megaTex||m.mega)L.push('Mega-grafiikka');if(m.fx)L.push('kuvan efektit');if(m.noOpt)L.push('Ei optimointia');if(LOOK_X.slice(2).some(k=>k in m))L.push('raskaat lisät');if(m.mdl)L.push('tarkemmat mallit');if(!L.length)return '';
  const t=L.length>1?L.slice(0,-1).join(', ')+' ja '+L[L.length-1]:L[0];return `<div class="preChg lookChg"><span>${LWM.why}: pois myös ${t}.</span><button type="button" class="btn sm" id="bLookBack">Ota takaisin</button></div>`;}

/* ---------------- 2. MUISTIN VAPAUTUS ---------------- */
const MEM={t:0,n:0},MEM_WAIT=1500;
/* megaApply kutsuu, kun taso laskee. Pieni odotus: pelaaja voi vielä vaihtaa takaisin, ja laskenta säikeissä ehtii loppua */
function memSoon(){clearTimeout(MEM.t);MEM.t=setTimeout(()=>{if(megaLvl()!==MEGA.lvl||MGT.busy){memSoon();return;}memFree(MEGA.lvl);},MEM_WAIT);}
const memDrop=g=>{if(g&&g.dispose)try{g.dispose();}catch(e){}};
/* l = käytössä oleva taso: vapautetaan kaikki sitä ylemmät. dispose ei riko mitään, vaikka jokin käyttäisi mallia vielä: three lataa sen tarvittaessa uudelleen */
function memFree(l){if(l>=3)return;MEM.n++;
  for(const t in SKM.T)for(const P of SKM.T[t].parts||[]){memDrop(P.geo);if(P.bk){for(const g of P.bk.values())memDrop(g);P.bk.clear();}}SKM.T={};if(!SKW.W)SKM.J={};
  for(const M of [SK_SW,GQ.C,GAR.C]){for(const g of M.values())memDrop(g);M.clear();}
  if(l<1||!mfUse()){for(const g of _mfLG.values())memDrop(g);_mfLG.clear();MFO.pre=null;}
  for(const [k,g] of [...MG_NG])if(l<1||/[vg]$/.test(k)){   /* v ja g = Gigan omat mallit */memDrop(g);MG_NG.delete(k);}
  if(GV.tex){memDrop(GV.tex);GV.tex=null;MGU.tGv.value=null;}
  if(l<2){if(MGT.tex){memDrop(MGT.tex);MGT.tex=null;MGT.done=0;MGU.tMg.value=null;}memDrop(MGT.lite);MGT.lite=null;if(MGU.tMgN.value){memDrop(MGU.tMgN.value);MGU.tMgN.value=null;}}
  if(l<1){for(const H of MG_KEY.values()){memDrop(H.lo);memDrop(H.hi);}MG_KEY.clear();mgFwdNew();_mgCh.clear();}}

/* ---------------- PUHELIMEN KATOT ---------------- */
/* 4096-kartta vie syvyyspuskureineen lähes 100 Mt ja tulen varjo 1024 lähes 50 Mt. Puhelimen näytöllä eroa ei näe, mutta selain sulkee sivun muistin loppuessa. */
const PH_SUN=3072,PH_PT=512,PH_ULTRA=4096,phMem=()=>typeof MOB!=='undefined'&&MOB.on;
function phSun(n,u){return !phMem()?n:Math.min(n,u?PH_ULTRA:SET.noOpt?PH_ULTRA:PH_SUN);}
function phPt(n){return phMem()?Math.min(n,PH_PT):n;}
/* Pintakuvioiden 22 Mt:n kopio pois puhelimen muistista, kun ne ovat näytönohjaimessa. Rakennusvalikon pieni 3D-kuva (oma piirturi) saa 64 × 64 -kopion. */
const MGL=64;
function mgSlim(X){if(!phMem())return;X.onUpdate=()=>{X.onUpdate=null;const D=X.image.data,S=X.image.width,n=X.image.depth,q=S/MGL|0;if(!D||S<=MGL)return;const O=new Uint8Array(MGL*MGL*4*n);
    for(let l=0,o=0;l<n;l++)for(let y=0;y<MGL;y++)for(let x=0;x<MGL;x++,o+=4)for(let c=0;c<4;c++){let s=0;for(let j=0;j<q;j+=2)for(let i=0;i<q;i+=2)s+=D[((l*S+y*q+j)*S+x*q+i)*4+c];O[o+c]=s/((q/2)**2);}
    const T=new THREE.DataTexture2DArray(O,MGL,MGL,n);T.format=THREE.RGBAFormat;T.type=THREE.UnsignedByteType;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.needsUpdate=true;MGT.lite=T;X.image.data=null;};}
/* suotimen vaihto ilman uudelleenlähetystä (kuva-aineisto ei ole enää muistissa) */
function mgAniso(v){const X=MGT.tex;X.anisotropy=v;if(X.image.data){X.needsUpdate=true;return;}const gl=renderer.getContext(),t=renderer.properties.get(X).__webglTexture,E=renderer.extensions.get('EXT_texture_filter_anisotropic');if(!t||!E)return;renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texParameterf(gl.TEXTURE_2D_ARRAY,E.TEXTURE_MAX_ANISOTROPY_EXT,v);}
function mgOther(fn){const u=MGU.tMg,o=u.value;if(MGT.lite&&o===MGT.tex)u.value=MGT.lite;try{fn();}finally{u.value=o;}}

/* ---------------- 3. KAATUMINEN JA PALUU ---------------- */
/* Pelin aikana selaimen muistissa on merkki. Tavallinen sulkeminen, uudelleenlataus ja Poistu pyyhkivät sen (pagehide). Jos merkki on yhä jäljellä, kun sivu aukeaa, peli kaatui:
   boot.js crashBack avaa saman maailman, ja tässä grafiikka kevenee portaan. v: 1 = näkyvissä (kaatui), 0 = taustalla (puhelin sulki sivun säästääkseen muistia → sama maailma, grafiikka ennallaan). */
const RUN_K='hmo_run',RUN_T=4,RUN={t:0,on:false,keep:false,off:false};   /* off = sivu latautuu, ei enää ruutuja */
function runMark(v){if(RUN.keep)return;const g=typeof NET!=='undefined'&&NET.mode==='guest';if(!g&&(curSlot<0||NET.dirty))return;try{localStorage.setItem(RUN_K,JSON.stringify({k:g?'':listKey(curList,curSlot),l:curList,s:curSlot,m:g?'guest':NET.mode==='host'?'host':'sp',t:Date.now(),v:v?1:0}));sessionStorage.setItem('hmo_play','1');RUN.on=true;}catch(e){}}
function runClear(){if(RUN.keep||!RUN.on)return;RUN.on=false;try{localStorage.removeItem(RUN_K);sessionStorage.removeItem('hmo_play');}catch(e){}}
function runTick(dt){if(!started||state==='menu'||state==='netend'){runClear();return;}RUN.t-=dt;if(RUN.t>0)return;RUN.t=RUN_T;runMark(!document.hidden);}
document.addEventListener('visibilitychange',()=>{if(RUN.on)runMark(!document.hidden);});addEventListener('pagehide',runClear);
/* grafiikka portaan kevyemmäksi. n = monesko kaatuminen 10 minuutin sisällä. Palauttaa, muuttuiko mikään */
function crashLight(n){const o=JSON.stringify(SET);noptRestore();SET.noOpt=false;for(const k of LOOK_X)if(k!=='fx')SET[k]=SET_DEF[k];const l=megaLvl();
  if(n<2&&l>0){SET.giga=false;if(l<3)SET.megaTex=false;if(l<2)SET.mega=false;SET.fx=false;const i=presetNear().i;if(i>4)Object.assign(SET,PRESETS[4]);if(+SET.mdl>1)SET.mdl=1;}
  else{for(const k of MEGA_KEYS)SET[k]=false;SET.fx=false;if(+SET.mdl>1)SET.mdl=1;const i=presetNear().i,j=n>2?0:Math.max(0,Math.min(i-1,n>1?1:3));if(j<i)Object.assign(SET,PRESETS[j]);}
  const c=JSON.stringify(SET)!==o;if(c)saveSet();return c;}
const CRASH=window.__crash||null;
if(CRASH)(function(){const iv=setInterval(()=>{if(typeof started==='undefined'||typeof msgA!=='function')return;   /* skriptit vielä latautumassa */if(CRASH.back){if(!started||state!=='play'||typeof ldActive==='function'&&ldActive())return;msgA(crashText(),'loot');}else{const e=$('#saveMsg');if(!e)return;e.textContent='Peli katkesi monta kertaa. Grafiikka on nyt kevyin – voit nostaa sitä asetuksissa.';}clearInterval(iv);},700);})();
function crashText(){return CRASH.v?CRASH.lite?'Peli katkesi ja palasit samaan maailmaan. Grafiikkaa kevennettiin.':'Peli katkesi ja palasit samaan maailmaan.':'Puhelin sulki pelin taustalla. Palasit samaan maailmaan.';}
if(CRASH&&CRASH.v)try{CRASH.lite=crashLight(CRASH.n);}catch(e){console.warn('crashLight',e);}
/* sama merkki toisesta välilehdestä tai puhelimesta, joka unohti välilehden: varmistetaan hetki, pyörittääkö toinen välilehti peliä. Jos ei, kevennetään ja kerrotaan valikossa */
if(window.__crashQ)setTimeout(()=>{let r=null;try{r=localStorage.getItem(RUN_K);}catch(e){}if(r||typeof started==='undefined'||started)return;if(crashLight(1)){applyGfx();const e=$('#saveMsg');if(e)e.textContent='Peli katkesi viimeksi, joten grafiikkaa kevennettiin. Voit muuttaa sitä asetuksissa.';}},(RUN_T+2)*1000);
/* render.js: näytönohjain katkaisi yhteyden (muisti loppui tai puhelin vapautti sen taustalla). Tallennus ja sama maailma uudelleen, enintään kolme kertaa 10 minuutissa (boot.js laskee). Palauttaa, hoidettiinko asia */
function ctxLost(){if(typeof started==='undefined'||typeof reloading==='undefined')return false;if(reloading)return true;
  if(!started){/* valikossa: sivu kerran uudelleen (enintään kerran minuutissa, muuten ohje näytölle) */try{const n=Date.now();if(n-(+sessionStorage.getItem('hmo_ctx')||0)<6e4)return false;sessionStorage.setItem('hmo_ctx',String(n));}catch(e){return false;}reloading=true;RUN.off=true;setTimeout(()=>location.reload(),250);return true;}
  const g=NET.mode==='guest';
  try{if(g){if(typeof ncSave==='function')ncSave(true);}else if(!ENDG.noSave&&!saveGame(true))return false;}catch(e){return false;}
  runMark(!document.hidden&&performance.now()-RUN_VIS.t>3000);if(!RUN.on)return false;RUN.keep=true;reloading=true;RUN.off=true;setTimeout(()=>location.reload(),250);return true;}
const RUN_VIS={t:-1e9};document.addEventListener('visibilitychange',()=>{RUN_VIS.t=performance.now();});

/* ---------------- 4. OIKEA UUDELLEENLATAUS MAAILMAAN MENTÄESSÄ ---------------- */
/* n = montako maailmaa tällä sivulla on jo ladattu, l = Mega-taso sivun auetessa, hi = korkein taso sen jälkeen, s = mallien ja pintojen asetukset sivun auetessa */
const PAGE={n:0,l:-1,hi:0,s:''};
function pageGfx(){const l=megaLvl();if(PAGE.l<0){PAGE.l=l;PAGE.s=gldSig();}PAGE.hi=Math.max(PAGE.hi,l);}
/* aivan ensimmäinen käynti (worldFresh) menee suoraan peliin, ellei Mega-taso ole vaihtunut */
function pageStale(){if(SET.oldLoad)return false;pageGfx();return PAGE.n>0||PAGE.l!==megaLvl()||PAGE.hi>megaLvl()||!worldFresh()&&PAGE.s!==gldSig();}
