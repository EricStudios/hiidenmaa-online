/* Hiidenmaa – settings.js
   Näppäinsidonnat (BIND, vaihto vahvistuksella), grafiikka- ja ohjausasetukset (SET, applyGfx) ja asetusvalikon käyttöliittymä */
'use strict';

/* ---------------- NÄPPÄINSIDONNAT ---------------- */
// [id, nimi, kategoria, oletusnäppäin (KeyboardEvent.code)]
const ACTIONS=[
  ['fwd','Liiku eteen','Liikkuminen','KeyW'],['back','Liiku taakse','Liikkuminen','KeyS'],['left','Liiku vasemmalle','Liikkuminen','KeyA'],['right','Liiku oikealle','Liikkuminen','KeyD'],
  ['run','Juokse','Liikkuminen','ShiftLeft'],['jump','Hyppää / kiipeä ylös','Liikkuminen','Space'],['crouch','Kyykky / hiipiminen','Liikkuminen','KeyC'],
  ['interact','Poimi, avaa, käytä','Toiminnot','KeyE'],
  ['build','Rakennusvalikko (vasara)','Rakentaminen','KeyB'],['rot','Käännä rakennetta (Shift = asento)','Rakentaminen','KeyR'],['snap','Sivuttaiskohdistus','Rakentaminen','KeyG'],['vsnap','Pystykohdistus','Rakentaminen','KeyH'],
  ['up','Nosta haamua (rakentaessa) / pudota pikapaikasta (Shift = koko pino)','Rakentaminen','KeyQ'],['down','Laske haamua','Rakentaminen','KeyZ'],['remove','Pura','Rakentaminen','KeyX'],['repair','Korjaa (vasara) / tarkastele esinettä','Rakentaminen','KeyF'],
  ['menu','Päävalikko / sulje valikot','Valikot ja paneelit','KeyP'],['inv','Reppu ja valmistus','Valikot ja paneelit','Tab'],['map','Kartta','Valikot ja paneelit','KeyM'],['prog','Taso, saavutukset, tavoitteet','Valikot ja paneelit','KeyJ'],['book','Kalastajan kirja','Valikot ja paneelit','KeyK'],['log','Viimeiset ilmoitukset','Valikot ja paneelit','KeyL'],['hud','Tehtävä ja tavoite näkyviin / piiloon','Valikot ja paneelit','KeyT'],['chat','Chat (moninpelissä)','Valikot ja paneelit','Enter'],['plist','Pelaajalista (moninpelissä, pidä pohjassa)','Valikot ja paneelit','KeyO'],
  ['minizoom','Minikartan zoom','Näkymä','KeyN'],   // v2.18: K (koko näyttö) poistettu kokonaan
];
const BIND_DEF={};for(const a of ACTIONS)BIND_DEF[a[0]]=a[3];
const BIND=Object.assign({},BIND_DEF);
try{const k=JSON.parse(localStorage.getItem('hmo_keys')||'{}');for(const a in k)if(a in BIND_DEF&&typeof k[a]==='string')BIND[a]=k[a];
  if(BIND.log===BIND.hud&&!k.hud)BIND.log='KeyL';   /* v1.18: loki siirtyi T → L, T = tehtävä/tavoite (vanha tallennettu T ei törmää) */}catch(e){}
function saveBinds(){try{localStorage.setItem('hmo_keys',JSON.stringify(BIND));}catch(e){}}
// Onko toiminnon näppäin pohjassa (juoksu toimii kummallakin Shiftillä kun oletus)
const kd=a=>!!keys[BIND[a]]||(a==='run'&&BIND.run==='ShiftLeft'&&!!keys.ShiftRight)||(typeof MOB!=='undefined'&&MOB.on&&mobKd(a));   // v3.49 mobiili (mobile.js)
function keyLabel(c){if(!c)return '–';if(/^Key/.test(c))return c.slice(3);if(/^Digit/.test(c))return c.slice(5);
  const m={Space:'Välilyönti',ShiftLeft:'Vasen Shift',ShiftRight:'Oikea Shift',Tab:'Tab',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'§',Minus:'+',Equal:'´',Comma:',',Period:'.',Slash:'-',Semicolon:'Ö',Quote:'Ä',BracketLeft:'Å',IntlBackslash:'<'};
  return m[c]||(/^Numpad/.test(c)?'Num '+c.slice(6):c);}
// Varatut: Esc, pikapaikat 1–8, F-näppäimet ja muut erikoisnäppäimet
const RESERVED=/^(Escape|F\d+|Digit[1-8]|Meta.*|Control.*|Alt.*|CapsLock|ContextMenu|NumLock|ScrollLock|Pause|PrintScreen|Insert|Delete|Home|End|PageUp|PageDown|Enter|Backspace|NumpadEnter)$/;
function validateKey(action,code){
  if(RESERVED.test(code))return{ok:false,msg:`Näppäin ${keyLabel(code)} on varattu (Esc, 1–8, F-näppäimet ja muut erikoisnäppäimet).`};
  if(/^Shift/.test(code)&&action!=='run')return{ok:false,msg:'Shift on varattu juoksulle ja Shift+R:lle.'};
  for(const a of ACTIONS)if(a[0]!==action&&BIND[a[0]]===code)return{ok:false,msg:`Näppäin ${keyLabel(code)} on jo käytössä: ${a[1]}.`};
  if(code==='KeyI'&&BIND.inv==='Tab'&&action!=='inv')return{ok:false,msg:'I on varattu repun toiseksi näppäimeksi.'};
  if(code==='ShiftRight'&&action==='run'&&false)return{ok:false,msg:''};
  return{ok:true};}

/* ---------------- ASETUKSET ---------------- */
// Oletukset = taso, jolla suurin osa pelaa. Varjot: sunRes = auringon varjokartta (px), shDist = auringon varjoalueen säde (m),
// shRate = varjojen päivitystiheys, ptRes = tulien/soihtujen varjokartta (px). res = 3D-resoluution kerroin ('native' = näytön tarkkuus).
const SET_DEF={season:true,anim:'auto',mdl:1,noOpt:false,mgOpt:0,mgoRes:-1,mgoDist:-1,mgoVeg:-1,mgoPart:-1,mgoLight:-1,texLod:2,surfTex:true,mega:false,megaTex:false,giga:false,gigaRefl:false,gigaMobs:true,gigaObj:true,gigaWater:true,gigaWx:true,gigaRealm:true,gigaFx:true,megaWhere:127,fx:false,fxDof:1,fxEdge:1,fxEye:1,fxMb:0,fxBloom:1,fxLens:1,fxTone:0,fxStyle:0,fxSharp:0,fxGrain:0,actMsg:true,res:1,shadow:'high',sunRes:2048,shDist:55,shRate:'normal',ptShadow:true,ptRes:384,autoQ:true,sway:true,grass:1,tallGrass:false,weeds:false,particles:1,detail:'high',terrFine:false,biomeBlend:1,bldDetail:true,
  renderDist:165,lights:6,lightDist:60,lightRange:17,mist:.6,clouds:1,drop3d:true,blood:1,bloodFx:true,keyHints:true,helpTxt:true,actHints:true,alwaysBtnHints:false,oldLoad:false,intro2d:false,introPlain:false,shafts:true,flare:false,forestRays:true,wheelHotbar:false,mobile:'auto',mobIos:'auto',vibGame:true,mobMotion:true,mobHitVib:true,mobTap:true,mobFs:true,zoom:5.5,sound:true,invY:false,
  autoAll:true,autoRes:true,autoFx:true,autoDist:true,fps:'off',terrLod:false,mergeSt:true,shFar:false,treeLod:80,shOpt:true,shLod:40,sens:1,curSens:1,hudMode:0,hudScale:1,chatScale:1,raysQ:1,creVol:1,plVol:1,voiceVol:1,uiVol:1,volMaster:1,musicVol:1,ambVol:1,notifVol:1,btnVol:1,tutNext:false,musicOn:true,sfxOn:true,notifSnd:true,menuBgSnd:true,biomeSnd:true,realmSnd:true,ldSndM:'all',_sv:1,arrowLight:false,menuBg:'img',shUltra:'off',menuAnimKeep:false,waterFx:false,waterOpt:true,uwFx:false,waterMega:false,smokeUltra:false,noAuto:false,terrFineX:0,waterSmooth:false,torchSharp:false,waterHQ:false,shoreSpray:false,npAnim:true,bldLod:45,bossHQ:false,cloudSoft:false,fishHQ:false,noOpt:false};   // hudMode v1.18: 0 molemmat, 1 vain tehtävä, 2 vain tavoite, 3 piilossa   // v1.12 yleinen automaattisäätö (+ osa-alueet) ja FPS-näyttö
// Asetussivujen avaimet (sivun "Palauta oletukset" palauttaa vain nämä)
// v1.35 (lista 3, kohta 16): varjot ovat Grafiikka-sivun väliotsikko (ei omaa sivua).
const SET_PAGES={gfx:['mdl','anim','noOpt','menuBg','res','autoAll','autoRes','renderDist','autoDist','fps','detail','terrFine','biomeBlend','grass','tallGrass','weeds','sway','clouds','lights','lightDist','lightRange','shafts','flare','forestRays','raysQ','arrowLight','particles','mist','autoFx','bldDetail','bldLod','texLod','surfTex','npAnim','bossHQ','cloudSoft','fishHQ','drop3d','blood','bloodFx','waterFx','uwFx','waterOpt','shadow','sunRes','shDist','shRate','autoQ','ptShadow','ptRes','terrLod','mergeSt','shFar','treeLod','shOpt','shLod','intro2d','introPlain'],xgfx:['noAuto','shUltra','waterHQ','waterMega','shoreSpray','waterSmooth','smokeUltra','torchSharp','terrFineX'],ctl:['mobile','mobIos','mobMotion','mobTap','mobFs','wheelHotbar','zoom','sens','curSens','invY','alwaysBtnHints','helpTxt','keyHints','actHints','tutNext','menuAnimKeep','hudScale','chatScale'],snd:['sound','musicOn','sfxOn','volMaster','musicVol','creVol','plVol','voiceVol','uiVol','ambVol','notifVol','btnVol','notifSnd','actMsg','biomeSnd','realmSnd','vibGame','mobHitVib','ldSndM','menuBgSnd']};
/* v1.35 (lista 3, kohta 17): esiasetukset Low … Ultra (8 tasoa, oletus Medium = SET_DEF:n grafiikka). Esiasetus muuttaa kaikki alla
   luetellut asetukset; Low–Medium kytkee automaattisäädön päälle, High–Ultra pois. Ultra ylittää aiemmat maksimit (piirtoetäisyys 520 m,
   ruoho Ultra, varjoalue 140 m, tulien varjot 1024). Jos jotain säädetään käsin, nimi on "Custom".
   v1.76: tulinuolten valo päällä High+ ja Ultra; automaattisäädöt pois High-tasosta ylöspäin. Erittäin tarkat varjot (shUltra) eivät kuulu esiasetuksiin. */
const PRESET_N=['Low','Low+','Medium-','Medium','Medium+','High','High+','Ultra'];
const PRESETS=[
  {texLod:0,surfTex:false,bldLod:30,bossHQ:false,cloudSoft:false,fishHQ:false,npAnim:false,weeds:false,tallGrass:false,raysQ:1,biomeBlend:0,terrFine:false,res:.55,renderDist:60,detail:'low',grass:0,sway:false,clouds:.3,lightDist:40,lightRange:17,lights:2,shafts:false,flare:false,forestRays:false,particles:.25,mist:0,bldDetail:false,drop3d:false,shadow:'off',sunRes:1024,shDist:35,shRate:'slow',ptShadow:false,ptRes:256,bloodFx:false,terrLod:true,mergeSt:true,treeLod:60,shLod:25,shFar:true,autoAll:true,autoRes:true,autoFx:true,autoDist:true,autoQ:true,arrowLight:false,waterFx:false,waterOpt:true,uwFx:false},
  {texLod:0,surfTex:false,bldLod:30,bossHQ:false,cloudSoft:false,fishHQ:false,npAnim:false,weeds:false,tallGrass:false,raysQ:1,biomeBlend:0,terrFine:false,res:.7,renderDist:90,detail:'low',grass:0,sway:true,clouds:.3,lightDist:40,lightRange:17,lights:2,shafts:false,flare:false,forestRays:false,particles:.5,mist:.3,bldDetail:false,drop3d:false,shadow:'low',sunRes:1024,shDist:35,shRate:'slow',ptShadow:false,ptRes:256,bloodFx:false,terrLod:true,mergeSt:true,treeLod:60,shLod:25,shFar:true,autoAll:true,autoRes:true,autoFx:true,autoDist:true,autoQ:true,arrowLight:false,waterFx:false,waterOpt:true,uwFx:false},
  {texLod:1,surfTex:false,bldLod:30,bossHQ:false,cloudSoft:false,fishHQ:false,npAnim:true,weeds:false,tallGrass:false,raysQ:1,biomeBlend:1,terrFine:false,res:.85,renderDist:120,detail:'high',grass:1,sway:true,clouds:.6,lightDist:60,lightRange:17,lights:4,shafts:false,flare:false,forestRays:false,particles:.5,mist:.3,bldDetail:true,drop3d:false,shadow:'low',sunRes:1024,shDist:55,shRate:'normal',ptShadow:false,ptRes:256,bloodFx:false,terrLod:true,mergeSt:true,treeLod:70,shLod:30,shFar:true,autoAll:true,autoRes:true,autoFx:true,autoDist:true,autoQ:true,arrowLight:false,waterFx:false,waterOpt:true,uwFx:false},
  {texLod:2,surfTex:true,bldLod:45,bossHQ:false,cloudSoft:false,fishHQ:false,npAnim:true,weeds:false,tallGrass:false,raysQ:1,biomeBlend:1,terrFine:false,res:1,renderDist:165,detail:'high',grass:1,sway:true,clouds:1,lightDist:60,lightRange:17,lights:6,shafts:true,flare:false,forestRays:true,particles:1,mist:.6,bldDetail:true,drop3d:true,shadow:'high',sunRes:2048,shDist:55,shRate:'normal',ptShadow:true,ptRes:384,bloodFx:true,terrLod:false,mergeSt:true,treeLod:80,shLod:40,shFar:false,autoAll:true,autoRes:true,autoFx:true,autoDist:true,autoQ:true,arrowLight:false,waterFx:false,waterOpt:true,uwFx:false},
  {texLod:2,surfTex:true,bldLod:45,bossHQ:false,cloudSoft:false,fishHQ:false,npAnim:true,weeds:false,tallGrass:false,raysQ:1,biomeBlend:1,terrFine:false,res:1,renderDist:210,detail:'high',grass:1,sway:true,clouds:1,lightDist:90,lightRange:20,lights:6,shafts:true,flare:true,forestRays:true,particles:1,mist:1,bldDetail:true,drop3d:true,shadow:'high',sunRes:2048,shDist:80,shRate:'normal',ptShadow:true,ptRes:384,bloodFx:true,terrLod:false,mergeSt:true,treeLod:100,shLod:45,shFar:false,autoAll:true,autoRes:true,autoFx:true,autoDist:true,autoQ:true,arrowLight:false,waterFx:true,waterOpt:true,uwFx:false},
  {texLod:3,surfTex:true,bldLod:70,bossHQ:false,cloudSoft:false,fishHQ:true,npAnim:true,weeds:false,tallGrass:false,raysQ:2,biomeBlend:2,terrFine:false,res:'native',renderDist:260,detail:'high',grass:2,sway:true,clouds:1,lightDist:150,lightRange:24,lights:6,shafts:true,flare:true,forestRays:true,particles:1,mist:1,bldDetail:true,drop3d:true,shadow:'high',sunRes:4096,shDist:110,shRate:'normal',ptShadow:true,ptRes:768,bloodFx:true,terrLod:false,mergeSt:true,treeLod:100,shLod:55,shFar:false,autoAll:false,autoRes:false,autoFx:false,autoDist:false,autoQ:false,arrowLight:false,waterFx:true,waterOpt:true,uwFx:false},
  {texLod:3,surfTex:true,bldLod:70,bossHQ:false,cloudSoft:false,fishHQ:true,npAnim:true,weeds:false,tallGrass:true,raysQ:2,biomeBlend:2,terrFine:true,res:'native',renderDist:400,detail:'high',grass:2,sway:true,clouds:1,lightDist:300,lightRange:28,lights:6,shafts:true,flare:true,forestRays:true,particles:1,mist:2,bldDetail:true,drop3d:true,shadow:'high',sunRes:4096,shDist:160,shRate:'fast',ptShadow:true,ptRes:768,bloodFx:true,terrLod:false,mergeSt:true,treeLod:120,shLod:70,shFar:false,autoAll:false,autoRes:false,autoFx:false,autoDist:false,autoQ:false,arrowLight:true,waterFx:true,waterOpt:false,uwFx:true},
  {texLod:4,surfTex:true,bldLod:70,bossHQ:true,cloudSoft:true,fishHQ:true,npAnim:true,weeds:true,tallGrass:true,raysQ:3,biomeBlend:3,terrFine:true,res:'native',renderDist:520,detail:'high',grass:3,sway:true,clouds:1,lightDist:800,lightRange:32,lights:6,shafts:true,flare:true,forestRays:true,particles:1,mist:2,bldDetail:true,drop3d:true,shadow:'high',sunRes:4096,shDist:220,shRate:'fast',ptShadow:true,ptRes:1024,bloodFx:true,terrLod:false,mergeSt:true,treeLod:140,shLod:90,shFar:false,autoAll:false,autoRes:false,autoFx:false,autoDist:false,autoQ:false,arrowLight:true,waterFx:true,waterOpt:false,uwFx:true}];
/* v4.71 käyttäjä: DEV-asetus "Kaikki optimointi pois" (SET.noOpt, Extra-grafiikan alin rivi, näkyy vain DEV-tilassa, toimii vain yksinpelissä). Päällä SET:n grafiikka-arvot ovat
   Ultra + NOPT_OV; omat arvot ovat tallessa NOPT.base:ssa ja vain ne tallennetaan (saveSet, profiilit). Kiinteät rajat lukevat NOPT.on: ruudut ja rakenteet joka etäisyydeltä
   (farVis), täysi ruoho NOPT_GRASS_R m, pienet kohteet NOPT_SMALL_R m. Vain ulkonäkö: pelilogiikka ei lue näitä. Uusi ulkonäön kevennys → lisää arvo NOPT_OV:hen tai NOPT.on-ehto. */
const NOPT={on:false,base:null},NOPT_GRASS_R=120,NOPT_SMALL_R=160,NOPT_OV=Object.assign({},PRESETS[7],{renderDist:990,treeLod:0,shLod:0,shOpt:false,shFar:false,mergeSt:false,terrLod:false,waterOpt:false,lightDist:2000,texLod:4,noAuto:true,smokeUltra:true,torchSharp:true,shUltra:'max'});
function noptWant(){return SET.noOpt===true||SET.noOpt==='true';}   /* v4.81 käyttäjä: kaikille, ei vain DEV. Vain kuva, joten toimii myös moninpelissä */
function noptBase(){return NOPT.on?Object.assign({},SET,NOPT.base):Object.assign({},SET);}
function noptRestore(){if(NOPT.on){Object.assign(SET,NOPT.base);NOPT.on=false;NOPT.base=null;}}
function noptSync(){const w=noptWant();if(w===NOPT.on)return;if(!w){noptRestore();return;}NOPT.base={};for(const k in NOPT_OV)NOPT.base[k]=SET[k];NOPT.on=true;Object.assign(SET,NOPT_OV);}
function farVis(){return NOPT.on&&!P.inDun?1e9:scene.fog.far;}
/* v4.83 lähin esiasetus ja siitä poikkeavat avaimet ("Medium + 2 omaa muutosta", ennen pelkkä "Custom"). Automaattisen säädön kytkimet kuuluvat Sujuvuus-valintaan, ei muutoksiin. */
const PRE_AUTO=['autoAll','autoRes','autoDist','autoFx','autoQ'];
function presetNear(){const S=NOPT.on?noptBase():SET;let r=null;PRESETS.forEach((p,i)=>{const ch=Object.keys(p).filter(k=>!PRE_AUTO.includes(k)&&String(S[k])!==String(p[k]));if(!r||ch.length<r.ch.length)r={i,ch};});return r;}
function presetIdx(){const S=NOPT.on?noptBase():SET;return PRESETS.findIndex(p=>Object.keys(p).every(k=>String(S[k])===String(p[k])));}
function applyPreset(i){noptRestore();const go=()=>Object.assign(SET,PRESETS[i]);if(typeof megaKeep==='function')megaKeep(go);else go();saveSet();applyGfx();}   /* v4.69 esiasetus ei koskaan koske Mega-grafiikkaan (BETA): se menee päälle ja pois vain omista kytkimistään */
const SET=Object.assign({},SET_DEF);
try{const sv=JSON.parse(localStorage.getItem('hmo_set')||'{}');Object.assign(SET,sv);
  /* v2.53 äänenvoimakkuudet uudelle asteikolle: 100 % = entinen oletus (olennot ja pelaaja 0,8, valikot 0,7), maksimi 150 % */
  if(!(sv._sv>=1)){for(const [k,b] of [['creVol',.8],['plVol',.8],['uiVol',.7]])if(k in sv)SET[k]=Math.min(1.5,Math.round(sv[k]/b*20)/20);SET._sv=1;}
  // v1.44: uudet esiasetusavaimet (terrLod, mergeSt, shFar) vanhaan tallenteeseen sen esiasetuksen mukaan, jottei nimi muutu Customiksi
  const nk=['terrLod','mergeSt','shFar','flare','treeLod','shLod'].filter(k=>!(k in sv));if(nk.length&&Object.keys(sv).length){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>nk.includes(k)||String(SET[k])===String(p[k])));if(i>=0)for(const k of nk)SET[k]=PRESETS[i][k];}}catch(e){}
// v1.35 (kohta 35): usvatasot siirtyivät (Ultra 2 = vanha Korkea, Korkea 1 = vanha Normaali, Normaali .6 = uusi oletus, Matala .3).
if(!(SET._v>=2)){if(+SET.mist===1)SET.mist=.6;else if(+SET.mist===.5)SET.mist=.3;SET._v=2;}
/* v2.03: uudet valoasetukset (lightDist, lightRange) ja suuremmat varjoetäisyydet High (80→110), High+ (110→160), Ultra (140→220). Vanha esiasetus
   tunnistetaan vanhoilla arvoilla ja päivitetään uusiin, jottei nimi muutu Customiksi. */
if(!(SET._v>=3)){const OLD_SH={5:80,6:110,7:140};const i=PRESETS.findIndex((p,j)=>Object.keys(p).every(k=>k==='lightDist'||k==='lightRange'||(k==='shDist'?+SET.shDist===(OLD_SH[j]??p.shDist):String(SET[k])===String(p[k]))));
  if(i>=0)Object.assign(SET,{shDist:PRESETS[i].shDist,lightDist:PRESETS[i].lightDist,lightRange:PRESETS[i].lightRange});SET._v=3;}
/* v1.79: esiasetukset asettavat myös automaattisäädön alavalinnat (High–Ultra pois, muut päällä) ja tulinuolten valon. Kertasiirto:
   jos tallenne vastaa jotain esiasetusta näitä avaimia lukuun ottamatta, ne asetetaan siitä (muuten nimi muuttuisi Customiksi). */
if(!(SET._v>=3)){const MK=['autoRes','autoFx','autoDist','autoQ','arrowLight'],i=PRESETS.findIndex(p=>Object.keys(p).every(k=>MK.includes(k)||String(SET[k])===String(p[k])));if(i>=0)for(const k of MK)SET[k]=PRESETS[i][k];SET._v=3;}
/* v1.83: veren fysiikka (bloodFx) päällä Mediumista ylöspäin; kertasiirto kuten v1.79 */
if(!(SET._v>=4)){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>k==='bloodFx'||String(SET[k])===String(p[k])));if(i>=0)SET.bloodFx=PRESETS[i].bloodFx;SET._v=4;}
/* v2.18: veden efektit (waterFx Medium+, vedenalaiset partikkelit uwFx High+, veden efektien optimointi waterOpt pois High+:sta); kertasiirto kuten v1.79 */
if(!(SET._v>=5)){const MK=['waterFx','waterOpt','uwFx'],i=PRESETS.findIndex(p=>Object.keys(p).every(k=>MK.includes(k)||String(SET[k])===String(p[k])));if(i>=0)for(const k of MK)SET[k]=PRESETS[i][k];SET._v=5;}
/* v2.63 tiheämpi maaston väritys (terrFine) High+ ja Ultra; kertasiirto kuten v1.79 */
if(!(SET._v>=6)){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>k==='terrFine'||String(SET[k])===String(p[k])));if(i>=0)SET.terrFine=PRESETS[i].terrFine;SET._v=6;}
/* v2.68 biomien sekoitus esiasetuksiin (Low/Low+ pois, Medium-…Medium+ normaali, High/High+ vahva, Ultra erittäin vahva); kertasiirto kuten v1.79 */
/* v2.99 linssiheijastus Medium+:sta ylöspäin + säteiden/heijastuksen tarkkuus raysQ (1 kevyt Medium–Medium+, 2 tarkka High–High+, 3 paras Ultra); kertasiirto kuten v1.79 */
if(!(SET._v>=7)){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>['biomeBlend','flare','raysQ','tallGrass','weeds'].includes(k)||String(SET[k])===String(p[k])));if(i>=0)SET.biomeBlend=PRESETS[i].biomeBlend;SET._v=7;}
if(!(SET._v>=8)){const MK=['flare','raysQ'],i=PRESETS.findIndex(p=>Object.keys(p).every(k=>MK.includes(k)||k==='tallGrass'||k==='weeds'||String(SET[k])===String(p[k])));if(i>=0)for(const k of MK)SET[k]=PRESETS[i][k];SET._v=8;}   // v3.02 KORJAUKSET 76: ennen v7:ää ajettuna v7-siirto jäi tekemättä
/* v3.02 korkeat ruohotupsut High+:lla ja Ultralla: kertasiirto kuten v2.99 */
if(!(SET._v>=9)){const MK=['tallGrass'],i=PRESETS.findIndex(p=>Object.keys(p).every(k=>MK.includes(k)||k==='weeds'||String(SET[k])===String(p[k])));if(i>=0)SET.tallGrass=PRESETS[i].tallGrass;SET._v=9;}
if(!(SET._v>=10)){const MK=['weeds'],i=PRESETS.findIndex(p=>Object.keys(p).every(k=>MK.includes(k)||String(SET[k])===String(p[k])));if(i>=0)SET.weeds=PRESETS[i].weeds;SET._v=10;}   // v3.06 Ultra-rikkaruohot
if(!(SET._v>=11)){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>k==='forestRays'||String(SET[k])===String(p[k])));if(i>=0)SET.forestRays=PRESETS[i].forestRays;SET._v=11;}   // v4.25 valopylväät myös Medium ja Medium+
/* v4.65 käyttäjä: esiasetuksen mukana salaa muuttuneille ulkoasuille omat kytkimet (muiden pelaajien animaatiot, rakennusten yhdistäminen, pomojen tehosteet, pehmeä
   pilvimatto, kalastuksen tarkkuus). Kertasiirto: vanha tallenne saa ne esiasetuksestaan; Custom-asetuksissa sama sääntö kuin ennen (Ultra-ruoho / piirtoetäisyys). */
if(!(SET._v>=12)){const MK=['surfTex','npAnim','bldLod','bossHQ','cloudSoft','fishHQ'],i=PRESETS.findIndex(p=>Object.keys(p).every(k=>MK.includes(k)||String(SET[k])===String(p[k])));if(i>=0)for(const k of MK)SET[k]=PRESETS[i][k];
  else{const rd=+SET.renderDist||0;Object.assign(SET,{npAnim:rd>90,bldLod:rd>=260?70:rd>=165?45:30,bossHQ:+SET.grass>=3||rd>=520,cloudSoft:rd>=520,fishHQ:true});}SET._v=12;}
if(!(SET._v>=13)){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>k==='surfTex'||String(SET[k])===String(p[k])));SET.surfTex=i>=0?PRESETS[i].surfTex:(+SET.renderDist||0)>=165;SET._v=13;}   // v4.65 pintojen tekstuurit
if(!(SET._v>=14)){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>k==='texLod'||String(SET[k])===String(p[k]))),rd=+SET.renderDist||0;SET.texLod=i>=0?PRESETS[i].texLod:rd>=520?4:rd>=260?3:rd>=165?2:rd>=120?1:0;SET._v=14;}   // v4.69 tekstuurien tarkkuus
function saveSet(){try{localStorage.setItem('hmo_set',JSON.stringify(noptBase()));}catch(e){}}
let RDK=1,DETK=1,PF=1,hotSel=0,lastShadowOn=null;
/* v1.12 automaattisäätö: tasot nousevat kun peli nykii (main.js autoQuality), kertoimet otetaan käyttöön applyGfx:ssä.
   res = 3D-resoluutio, fx = hiukkaset/usva/ruoho, dist = piirtoetäisyys. Varjojen taso on QUAL.lvl (render.js). */
const AUTO={res:0,fx:0,dist:0},AUTO_K={res:[1,.85,.7,.55],fx:[1,.5,.25],dist:[1,.8,.6]};
/* v1.80: erittäin tarkat varjot ohittavat tavalliset varjoasetukset: oma etäisyys, 8192 kartta, päivitys joka ruutu, varjot aina päällä */
const SHU={sharp:{d:90,n:'8192 px · 90 m · päivitys joka ruutu'},soft:{d:110,n:'8192 px · 110 m · pehmeät reunat · joka ruutu'},wide:{d:160,n:'8192 px · 160 m näkymän suuntaan · joka ruutu'},max:{d:350,n:'8192 px · 350 m · joka ruutu (DEV: kaikki optimointi pois)'}};
const SHU_OVR=['shadow','sunRes','shDist','shRate','autoQ','shFar'];
function shUltraOn(){return !!SHU[SET.shUltra];}
function autoOn(k){if(SET.noAuto)return false;if(k==='q'&&shUltraOn())return false;   /* v2.65 Extra: kaikki automaattiset säädöt pois */return !!SET.autoAll&&!!SET[{res:'autoRes',fx:'autoFx',dist:'autoDist',q:'autoQ'}[k]];}
// Ottaa asetukset käyttöön (kutsutaan käynnistyksessä ja kun asetusta muutetaan)
// v2.63 HUD-skaala: CSS-muuttuja --hudK (#hud zoom, maailmaan sidotut tekstit ja palkit kumoavat ja skaalaavat itse; css/style.css)
// Yli 100 %: rajoitetaan näytön koon mukaan (HUD tarvitsee noin HUD_MIN_W × HUD_MIN_H pikseliä ilman päällekkäisyyksiä), 100 % ja alle ennallaan.
const HUD_MIN_W=1000,HUD_MIN_H=620;
/* v3.29 käyttäjä: SELAIMEN ZOOM ei muuta peliä. Arvio browserZoom() = outerWidth / innerWidth pyöristettynä selaimen zoomitasoon (Chrome/Edge/Firefox; ikkunan
   kehys ±6 %). HUD (--hudK), reppu (--invK) ja piirtoresoluutio (applyGfx) kompensoidaan zoomilla → sama koko ja sama suorituskyky. Ctrl + rulla ja Ctrl + / − / 0
   estetään pelissä (input.js). */
const ZOOM_LV=[.25,.33,.5,.67,.75,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5,3,4,5];
function browserZoom(){if((window.__rot&&window.__rot.a)||(typeof MOB!=='undefined'&&MOB.on))return 1;   // v3.66 KORJAUKSET 137: puhelimessa ei selaimen zoomia; kierrossa outerWidth on kiertämätön → HUD tuplaantui
  const r=outerWidth&&innerWidth?outerWidth/innerWidth:1;if(!isFinite(r)||r<.2||r>5.5)return 1;let b=1,bd=9;for(const z of ZOOM_LV){const d=Math.abs(z-r)/z;if(d<bd){bd=d;b=z;}}return bd<.06?b:1;}
function hudK(){const z=browserZoom(),k0=clamp(+SET.hudScale||1,.6,1.5),k=k0>1?Math.max(1,Math.min(k0,innerWidth*z/HUD_MIN_W,innerHeight*z/HUD_MIN_H)):k0;return k/z*(typeof mobHudK==='function'?mobHudK():1);}   // v3.49 mobiilissa HUD pienemmäksi
function hudScaleApply(){const k=hudK();document.documentElement.style.setProperty('--hudK',String(+k.toFixed(3)));document.documentElement.style.setProperty('--chatK',String(clamp(+SET.chatScale||1,.6,1.6)));}   // v2.99 --chatK: viestit (chat) ja ilmoitukset
let zoomLast=1;addEventListener('resize',()=>{hudScaleApply();const z=browserZoom();if(z!==zoomLast){zoomLast=z;if(typeof renderer!=='undefined'&&started)applyGfx();}});   // v3.29 zoomin muutos → resoluutio
let SUN_SH_AUTO=true;   // v4.18 auringon varjon automaattipäivitys asetuksista (ai.js sunShadowGate)
function applyGfx(){if(typeof gldMark==='function')gldMark();/* v4.79 grafiikan vaihto kesken pelin (gfxload.js) */noptSync();if(typeof BIRCH!=='undefined')BIRCH.u.uBk.value=typeof megaLvl==='function'&&megaLvl()>=1?0:1;if(typeof pause3dDirty!=='undefined')pause3dDirty=true;   /* v4.49 pysäytetyn pelin valikko piirtää muutoksen heti */if(typeof hintApply==='function')hintApply();   /* v3.08 */if(typeof mobApply==='function')mobApply();   /* v3.49 */
  hudScaleApply();
  if(typeof blendApply==='function')blendApply(+SET.biomeBlend||0);   // v2.65 biomien sekoitus
  if(+SET.terrFineX>8)SET.terrFineX='8';   // v2.65 16× poistettu (vanha tallennettu arvo → 8×)
  if(typeof TFINE!=='undefined')terrFineSet(+SET.terrFineX||(SET.terrFine?2:0));   // v2.63 tiheämpi maaston väritys (Extra 4/8/16 ohittaa esiasetuksen 2×)
  deckSoftSet(!!SET.cloudSoft);if(typeof BFOG!=='undefined')BFOG.ultra=!!SET.bossHQ;   /* v4.17 pomoalueen usva; v4.65 omat kytkimet */if(typeof fishLQSet==='function')fishLQSet(!SET.fishHQ);   // v3.29 kalastuksen kevyt ulkoasu Low–Medium+   // v2.49 pehmeä pilvimatto Ultralla
  if(typeof grassDirty!=='undefined')grassDirty=true;   // v1.00 ruohon tiheys vaihtui
  if(typeof GO!=='undefined'&&(GO.g0!==SET.grass+'|'+SET.detail)){GO.g0=SET.grass+'|'+SET.detail;GO.dirty=true;}   // v4.77 Gigan kasvit seuraavat Ruohoa ja Yksityiskohtia
  for(const k of ['res','fx','dist'])if(!autoOn(k))AUTO[k]=0;if(!autoOn('q')&&typeof QUAL!=='undefined')QUAL.lvl=0;
  const zK=browserZoom(),dpr=(devicePixelRatio||1)/zK,pr=(SET.res==='native'?Math.min(dpr,2):Math.min(dpr,1.5)*(+SET.res||1))*AUTO_K.res[AUTO.res]*zK*(typeof mgOp==='function'&&megaLvl()<3?mgV('K'):1);   // v3.29 zoom ei muuta piirrettävien pikselien määrää
  if(Math.abs(renderer.getPixelRatio()-pr)>.001){renderer.setPixelRatio(pr);renderer.setSize(innerWidth,innerHeight);}
  {const ps=phPt(+SET.ptRes||384),l=LIGHTS[0];if(l.shadow.mapSize.x!==ps){l.shadow.mapSize.set(ps,ps);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null;}l.shadow.needsUpdate=true;}}
  SUN_SH_AUTO=(shUltraOn()||SET.shRate!=='slow'&&!SET.shFar)&&!(typeof mgOp==='function'&&mgV('N')>1);sun.shadow.autoUpdate=SUN_SH_AUTO&&!(typeof P!=='undefined'&&P.inDun);   // v4.18 ulottuvuudessa ei auringon varjoa (sunShadowGate)   // v1.44 shFar: ai.js päivittää itse; v1.80 shUltra: joka ruutu
  /* v1.76: erittäin tarkat varjot (shUltra, ei esiasetuksissa): sharp = 8192 kartta, soft = 8192 + pehmeät reunat (PCF, säde 3,5),
     wide = 8192 + 1,6× alue näkymän suuntaan sovitettuna + päivitys joka ruutu (raskain, punainen). Kartan koko render.js setQuality. */
  {const u=SET.shUltra||'off',want=u==='soft'?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;if(renderer.shadowMap.type!==want){renderer.shadowMap.type=want;lastShadowOn=null;}
   SUN_SH_BASE=u==='soft'?3.5:1;sun.shadow.radius=SUN_SH_BASE;   /* v2.42: environment.js lisää varjon vaalennuksen (×1000) */const d=SHU[u]?SHU[u].d:(+SET.shDist||55),sc=sun.shadow.camera;if(sc.right!==d){sc.left=-d;sc.right=d;sc.top=d;sc.bottom=-d;sc.updateProjectionMatrix();}
   sc.far=Math.max(SHU[u]?420:260,d*2+120);sc.updateProjectionMatrix();sunBiasApply();}   /* v4.35 bias render.js sunBiasApply (ei kiinteä) */
  {const R=+SET.lightRange||17;for(const l of LIGHTS)l.distance=R;torchFill.distance=R+1;const sc2=LIGHTS[0].shadow.camera,fr=Math.min(30,R-2);if(sc2.far!==fr){sc2.far=fr;sc2.updateProjectionMatrix();LIGHTS[0].shadow.needsUpdate=true;}if(typeof updateLights==='function'&&typeof lightSources!=='undefined')updateLights();}   // v2.03 valon kantama
  const on=SET.shadow!=='off'||shUltraOn();renderer.shadowMap.enabled=on;
  if(lastShadowOn!==on){lastShadowOn=on;scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});}
  if(typeof setQuality==='function')setQuality(QUAL.lvl);
  soundOn=!!SET.sound;invertY=!!SET.invY;if(window.__mus)window.__mus.apply();if(typeof plVolApply==='function')plVolApply();   // v2.53 musiikin taso/mykistys
  RDK=SET.renderDist/165*AUTO_K.dist[AUTO.dist]*(typeof mgOp==='function'?mgV('F'):1);DETK=SET.detail==='low'?.6:1;PF=SET.particles*AUTO_K.fx[AUTO.fx];
  {const f=$('#fps');if(f){f.hidden=SET.fps==='off';f.className='num fps_'+SET.fps;}}if(typeof refreshKeyHints==='function')refreshKeyHints();
  rain.geometry.setDrawRange(0,Math.floor(900*PF)*2);snow.geometry.setDrawRange(0,Math.floor(700*PF));
  if(typeof bmUnmergeAll==='function')bmUnmergeAll();   /* v2.41: yhdistetyt rakennukset puretaan ennen yksityiskohtien näkyvyyden vaihtoa */
  for(const p of pieces)applyPieceDetail(p.mesh);
  if(typeof water!=='undefined')waterApply();   // v2.18 Mega-aallot, v2.20 low poly / realistinen vesi (Extra-grafiikka)
  if(SET.wheelHotbar)camDist=clamp(SET.zoom,2.2,10);
  if(typeof surfApply==='function')surfApply();if(typeof megaApply==='function')megaApply();if(typeof gfxChanged==='function')gfxChanged();if(typeof PAGE!=='undefined'&&PAGE.l>=0)pageGfx();   // v4.65 pintojen tekstuurit (surftex.js) ja Mega-grafiikka (mega.js)
}
function applyPieceDetail(mesh){const v=!!SET.bldDetail;mesh.traverse(o=>{if(o.userData&&o.userData.detail)o.visible=v;});}

/* ---------------- OMAT SÄÄTIMET (v1.40, lista 4 kohta 4) ---------------- */
// Selaimen omat valintaruudut ja liukusäätimet korvattu omilla: eivät jää fokukseen (sininen kehys), toimivat myös pelin omalla
// osoittimella (keinotekoiset hiiritapahtumat). Liukusäädin: sldHTML + bindSld(id, syötteessä, muutoksen lopussa).
const sldHTML=(id,min,max,step,v)=>`<div class="sld" id="${id}" data-min="${min}" data-max="${max}" data-step="${step}" data-v="${v}"><i class="sldT"><b style="width:${(v-min)/(max-min)*100}%"></b></i><s style="left:${(v-min)/(max-min)*100}%"></s></div>`;
let sldDrag=null;
function sldSet(el,v){const mn=+el.dataset.min,mx=+el.dataset.max,st=+el.dataset.step||1;v=clamp(Math.round((v-mn)/st)*st+mn,mn,mx);el.dataset.v=v;const k=(v-mn)/(mx-mn)*100;el.querySelector('b').style.width=k+'%';el.querySelector('s').style.left=k+'%';return v;}
function sldFromX(el,x){const r=el.getBoundingClientRect(),mn=+el.dataset.min,mx=+el.dataset.max;return sldSet(el,mn+clamp((x-r.left)/r.width,0,1)*(mx-mn));}
/* v2.75 portaittainen säädin (≤ SLD_SNAP_N askelta, esim. esiasetus 8 tasoa): naputus vain arvon vaihtuessa; tiheät säätimet (äänenvoimakkuus ym.) naputtavat liikkeestä kuten ennen */
const SLD_SNAP_N=12,sldSnap=el=>(+el.dataset.max-+el.dataset.min)/(+el.dataset.step||1)<=SLD_SNAP_N;
function bindSld(id,onInput,onChange){const el=document.getElementById(id);if(!el)return;{const oi=onInput;onInput=v=>{if(oi)oi(v);defTagSync();};}   /* v4.62 oletus-merkki heti */el.onmousedown=e=>{e.preventDefault();e.stopPropagation();const v0=+el.dataset.v;sldDrag={el,onInput,onChange,lv:v0};const v=sldFromX(el,e.clientX);if(sldSnap(el)&&v!==v0){sldDrag.lv=v;mSliderStep();}onInput&&onInput(v);};
  /* v3.49 mobiili: kosketusveto (sama käsittely kuin hiirellä) */
  el.ontouchstart=e=>{if(!e.touches.length)return;e.preventDefault();e.stopPropagation();el.onmousedown({clientX:e.touches[0].clientX,preventDefault(){},stopPropagation(){}});
    const mv=ev=>{if(!sldDrag||!ev.touches.length)return;ev.preventDefault();const x=ev.touches[0].clientX,v=sldFromX(sldDrag.el,x);sldDrag.onInput&&sldDrag.onInput(v);if(sldSnap(sldDrag.el)&&v!==sldDrag.lv){sldDrag.lv=v;mSliderStep();}};
    const up=()=>{el.removeEventListener('touchmove',mv);el.removeEventListener('touchend',up);el.removeEventListener('touchcancel',up);if(sldDrag){const d=sldDrag;sldDrag=null;d.onChange&&d.onChange(+d.el.dataset.v);}};
    el.addEventListener('touchmove',mv,{passive:false});el.addEventListener('touchend',up);el.addEventListener('touchcancel',up);};}
addEventListener('mousemove',e=>{if(sldDrag){const v=sldFromX(sldDrag.el,e.clientX);sldDrag.onInput&&sldDrag.onInput(v);if(sldSnap(sldDrag.el)){if(v!==sldDrag.lv){sldDrag.lv=v;mSliderStep();}}else if(e.movementX||sldDrag.lx!==undefined&&e.clientX!==sldDrag.lx)mSliderMove();sldDrag.lx=e.clientX;}});   // v2.51 naputus vain liikkuessa
addEventListener('mouseup',()=>{if(sldDrag){const d=sldDrag;sldDrag=null;d.onChange&&d.onChange(+d.el.dataset.v);}});
const tglHTML=(id,on,extra='')=>`<button type="button" class="tgl${on?' on':''}" id="${id}" ${extra}><i></i><span>${on?'Päällä':'Pois'}</span></button>`;
// Napsautuksen jälkeen nappi tai valikko ei jää fokukseen (näppäimet menevät peliin); tekstikenttään palatessa vanha teksti valitaan.
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button,.tgl');if(b)setTimeout(()=>b.blur(),0);});
addEventListener('change',e=>{if(e.target&&e.target.tagName==='SELECT')setTimeout(()=>e.target.blur(),0);});
/* v4.80 valinta vain, jos kenttään ei ole ehditty kirjoittaa: hitaalla puhelimella myöhästynyt select() valitsi jo kirjoitetut merkit ja seuraava kirjain korvasi ne (KORJAUKSET 327) */
function selLater(t){const v=t.value;setTimeout(()=>{if(t.value===v&&document.activeElement===t)try{t.select();}catch(err){}},0);}
addEventListener('focusin',e=>{const t=e.target;if(t&&t.tagName==='INPUT'&&/^(text|search|number)$/.test(t.type))selLater(t);});

/* ---------------- ASETUSVALIKKO ---------------- */
let setTab='keys',capture=null;
const SET_TABS=[['keys','Näppäimet'],['gfx','Grafiikka'],['xgfx','Tarkat säädöt'],['ctl','Ohjaus'],['snd','Äänet ja musiikki'],['prof','Profiilit'],['save','Tallennus']];
const row=(l,c,n='')=>`<div class="setRow"><label>${l}</label>${c}<span class="note">${n}</span></div>`;
const optSel=(id,opts,cur,def,dn='oletus')=>`<select id="${id}"${String(cur)===String(def)?' class="isdef"':''}>${opts.map(([v,t])=>{const d=def!==undefined&&String(v)===String(def);return `<option value="${v}"${d?' class="def"':''}${String(v)===String(cur)?' selected':''}>${t}${d?' · '+dn:''}</option>`;}).join('')}</select>`;
// Asetusrivi asetusavaimelle: valikko (opts) tai valintaruutu. Oletusarvo näkyy vaaleana ja merkinnällä "oletus".
const isDef=k=>String(SET[k])===String(SET_DEF[k]);
/* v4.62 käyttäjä: "oletus"-merkki päivittyy heti, kun asetusta (myös liukuria) muuttaa – ennen se päivittyi vasta sivun uudelleenpiirrossa */
/* v4.90 käyttäjä ("vielä yksinkertaisemmat käyttää"): rivillä ei ole enää merkkiä, kun arvo on ennallaan. Muutetulla rivillä on "palauta", joka vie oletukseen tai
   esiasetuksen arvoon yhdellä painalluksella. span eikä button: label välittää napautuksensa ensimmäiselle napille (KORJAUKSET 366). */
const rowPre=k=>k in PRESETS[0]&&!PRE_AUTO.includes(k),rowBase=k=>rowPre(k)?PRESETS[spn().i][k]:SET_DEF[k];
const rstH=(k,h)=>` <span class="rst" role="button" tabindex="0" data-rst="${k}"${h?' hidden':''} title="Palauta ${rowPre(k)?'laadun '+PRESET_N[spn().i]+' arvo':'oletus'}">palauta</span>`;
const defTagH=k=>rstH(k,isDef(k));
function defTagSync(){const E=document.querySelectorAll('#settings .rst[data-rst]');if(!E.length)return;const o=SPN;try{SPN=presetNear();for(const e of E){const k=e.dataset.rst;e.hidden=rowPre(k)?!SPN.ch.includes(k):isDef(k);}}finally{SPN=o;}}
function rowReset(k){SET[k]=rowBase(k);if(k==='zoom')camDist=SET.zoom;saveSet();if(window.__mus)window.__mus.apply();if(typeof plVolApply==='function')plVolApply();applyGfx();renderSettings();}
for(const ev of ['click','keydown'])document.addEventListener(ev,e=>{const r=e.target&&e.target.closest&&e.target.closest('#settings [data-rst]');if(!r||ev==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();e.stopPropagation();rowReset(r.dataset.rst);},true);
/* v4.83 esiasetukseen kuuluva asetus: merkintä vain, kun arvo poikkeaa esiasetuksesta */
let SPN=null;const spn=()=>SPN||presetNear(),chgTagH=k=>rstH(k,!spn().ch.includes(k));
for(const ev of ['input','change'])document.addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest('#settings'))setTimeout(defTagSync,0);});
/* v2.68 SUORITUSKYKYMERKIT: jokaisen grafiikka-asetuksen perässä väripallo nykyisen valinnan vaikutuksesta suorituskykyyn
   (0 vihreä = pieni, 1 keltainen = kohtalainen, 2 oranssi = suuri, 3 punainen = erittäin suuri) ja vihje hiiren alla (myös virtuaalisella osoittimella: .vh). */
const PF_N=['Pieni','Kohtalainen','Suuri','Erittäin suuri'],PF_C=['g','y','o','r'];
const pfT=(v,a)=>{v=+v;let l=0;for(const x of a)if(v>=x)l++;return l;},pfB=v=>v===true||v==='true';
const PFK={menuBg:v=>v==='3d'?2:0,res:v=>v==='native'?3:pfT(v,[.7,1]),autoAll:()=>0,autoRes:()=>0,renderDist:v=>pfT(v,[120,210,400]),autoDist:()=>0,fps:()=>0,
  detail:v=>v==='high'?1:0,terrFine:v=>pfB(v)?1:0,biomeBlend:()=>0,grass:v=>clamp(+v|0,0,3),tallGrass:v=>pfB(v)?1:0,weeds:v=>pfB(v)?2:0,sway:v=>pfB(v)?1:0,clouds:v=>pfT(v,[.6]),
  lights:v=>pfT(v,[4,6]),lightDist:v=>pfT(v,[90,300]),lightRange:v=>pfT(v,[24]),shafts:v=>pfB(v)?1:0,flare:v=>pfB(v)?1:0,forestRays:v=>pfB(v)?1:0,raysQ:v=>+v>=3?2:+v>=2?1:0,arrowLight:v=>pfB(v)?1:0,
  particles:v=>pfT(v,[.5]),mist:v=>pfT(v,[.6,2]),blood:()=>0,waterFx:v=>pfB(v)?1:0,uwFx:v=>pfB(v)?1:0,waterOpt:v=>pfB(v)?0:1,bloodFx:v=>pfB(v)?1:0,autoFx:()=>0,
  drop3d:()=>0,npAnim:()=>0,texLod:v=>pfT(v,[2,4]),surfTex:()=>0,bldLod:v=>pfT(v,[45,70]),bossHQ:v=>pfB(v)?1:0,cloudSoft:v=>pfB(v)?1:0,fishHQ:()=>0,bldDetail:v=>pfB(v)?1:0,shadow:v=>v==='high'?2:v==='low'?1:0,sunRes:v=>pfT(v,[2048,4096]),shDist:v=>pfT(v,[80,140]),shRate:v=>v==='fast'?2:v==='normal'?1:0,
  autoQ:()=>0,ptShadow:v=>pfB(v)?2:0,ptRes:v=>pfT(v,[384,1024]),terrLod:v=>pfB(v)?0:1,mergeSt:v=>pfB(v)?0:1,shFar:v=>pfB(v)?0:1,treeLod:v=>+v===0?2:pfT(v,[80,140]),
  shOpt:v=>pfB(v)?0:1,shLod:v=>+v===0?2:pfT(v,[55]),
  noAuto:v=>pfB(v)?1:0,intro2d:v=>pfB(v)?0:1,introPlain:v=>pfB(v)?0:1,   /* v3.13 intron kevennykset */shUltra:v=>v==='off'||!v?0:3,torchSharp:v=>pfB(v)?2:0,waterHQ:v=>pfB(v)?2:0,waterMega:v=>pfB(v)?3:0,
  shoreSpray:v=>pfB(v)?1:0,waterSmooth:()=>0,smokeUltra:v=>pfB(v)?2:0,terrFineX:v=>pfT(v,[4,8]),mega:v=>pfB(v)?2:0,megaTex:v=>pfB(v)?3:0,giga:v=>pfB(v)?3:0,fx:v=>pfB(v)?2:0,noOpt:v=>pfB(v)?3:0,mdl:v=>pfT(v,[.9,1.4,2]),anim:()=>0};
const PF_X={autoAll:'keventää peliä tarvittaessa',autoRes:'keventää peliä tarvittaessa',autoDist:'keventää peliä tarvittaessa',autoFx:'keventää peliä tarvittaessa',autoQ:'keventää peliä tarvittaessa',
  biomeBlend:'lasketaan kerran, ei hidasta peliä',terrFine:'lasketaan taustalla kerran + yksi tekstuuri',terrFineX:'lasketaan taustalla kerran + iso tekstuuri',
  noAuto:'peli ei kevennä itseään nykiessä',res:'vaikuttaa eniten näytönohjaimen kuormaan'};
function pfLvl(k,v){const f=PFK[k];return f?clamp(f(v===undefined?SET[k]:v)|0,0,3):-1;}
/* v2.73 Extra-asetukset suhteessa esiasetukseen (käyttäjä): päällä oleva extra on Low/Low+-tasolla yhden pykälän raskaampi, High+/Ultralla yhden
   kevyempi (vähintään kohtalainen); vihje kertoo tason ja kuinka paljon kuvataajuus laskee. */
const PF_FPS=['ei juuri vaikutusta kuvataajuuteen','laskee kuvataajuutta hieman','laskee kuvataajuutta selvästi','laskee kuvataajuutta paljon'];
function pfLvlRel(k){let l=pfLvl(k);if(l<=0||!SET_PAGES.xgfx.includes(k))return l;const i=presetIdx();if(i>=0&&i<=1)l++;else if(i>=6)l--;return clamp(l,1,3);}
function pfDot(k){const x=SET_PAGES.xgfx.includes(k),l=x?pfLvlRel(k):pfLvl(k);if(l<0)return '';const pi=x?spn().i:-1;
  const t=PF_N[l]+' vaikutus suorituskykyyn'+(x&&l>0?` (${PRESET_N[Math.max(0,pi)]}-tasolla) – ${PF_FPS[l]}`:'')+(PF_X[k]?' – '+PF_X[k]:'');
  return ` <span class="pf ${PF_C[l]}" data-pf="${l}" aria-label="${t}"><i></i><b class="pfTip">${t}</b></span>`;}
/* v4.90 lyhyet valinnat (enintään 4, yhteensä enintään SEG_CH merkkiä) näkyvät nappeina rivissä: kaikki vaihtoehdot yhdellä silmäyksellä. Oletuksen alla pieni viiva. */
const SEG_CH=24,segH=(key,opts,d)=>`<div class="seg" id="s_${key}" role="radiogroup">${opts.map(([v,t])=>{const on=String(v)===String(SET[key]);return `<button type="button" role="radio" aria-checked="${on}" class="${on?'sel':''}${String(v)===String(d)?' dv':''}" data-v="${v}">${t}</button>`;}).join('')}</div>`;
const segFit=o=>o.length<=4&&o.reduce((a,x)=>a+String(x[1]).length,0)<=SEG_CH;
/* leveä valinta omalla rivillään (Animaatiot, FPS-näyttö) ja liukusäädinrivi: nimi ja selitys vasemmalla, säädin keskellä, arvo oikealla. u = oletuksen paikka radalla */
const segRow=(label,key,opts,note)=>`<div class="setRow segR"><label><b>${label}</b>${pfDot(key)}${defTagH(key)}<span class="note">${note}</span></label>${segH(key,opts,SET_DEF[key])}</div>`;
const sldRow=(label,id,key,mn,mx,st,val,note)=>`<div class="setRow stRow"><label><b>${label}</b>${defTagH(key)}${note?`<span class="note">${note}</span>`:''}</label><div class="stS"><u style="left:calc(10px + (100% - 20px)*${(SET_DEF[key]-mn)/(mx-mn)})"></u>${sldHTML(id,mn,mx,st,+SET[key])}</div><b class="stV" id="${id}V">${val}</b></div>`;
/* avattava osio millä tahansa sivulla: tila SETF.open[id], otsikossa muutettujen määrä. foldBind heti sivun rakentamisen jälkeen */
const foldHTML=(id,t,w,h,c='')=>{const o=!!SETF.open[id];return `<div class="mgSec${o?' open':''}${c}" data-fo="${id}"><div class="mgSecH"><button type="button" class="mgSecB" aria-expanded="${o}"><i class="mgArr"></i><b>${t}</b><span>${w}</span></button></div><div class="mgSecC setGrid"${o?'':' hidden'}>${h}</div></div>`;};
function foldBind(B){for(const d of B.querySelectorAll('[data-fo]')){const b=d.querySelector('.mgSecB,.gStepB'),c=d.querySelector('.mgSecC,.gStepC'),id=d.dataset.fo,n=c.querySelectorAll('.rst:not([hidden])').length;
  if(n)b.querySelector('span').insertAdjacentHTML('beforebegin',`<em class="chgTag">${n} muutettu</em>`);b.onclick=()=>{const o=SETF.open[id]=!SETF.open[id];d.classList.toggle('open',o);c.hidden=!o;b.setAttribute('aria-expanded',String(o));};}}
const setRow=(label,key,opts,note='')=>{const pr=rowPre(key),n=pr?spn():null;return row(label+pfDot(key)+(pr?chgTagH(key):defTagH(key)),opts?segFit(opts)?segH(key,opts,rowBase(key)):optSel('s_'+key,opts,SET[key],pr?PRESETS[n.i][key]:SET_DEF[key],pr?PRESET_N[n.i]:'oletus'):tglHTML('s_'+key,!!SET[key]),note);};
/* v4.83 PORRASTETTU SÄÄDIN: vaihtoehdot järjestyksessä kevyin → hienoin (vasen aina kevyt, oikea aina hieno), viiva radalla = esiasetuksen arvo */
const STEP={};
function stepRow(label,key,opts,note){STEP[key]=opts;const pr=key in PRESETS[0],d=pr?PRESETS[spn().i][key]:SET_DEF[key],ix=v=>opts.findIndex(o=>String(o[0])===String(v)),i=ix(SET[key]),j=ix(d);
  return `<div class="setRow stRow"><label><b>${label}</b>${pfDot(key)}${pr?chgTagH(key):defTagH(key)}<span class="note">${note}</span></label><div class="stS">${j<0?'':`<u style="left:calc(10px + (100% - 20px)*${j/(opts.length-1)})"></u>`}${sldHTML('s_'+key,0,opts.length-1,1,Math.max(0,i))}</div><b class="stV" id="stv_${key}">${i<0?esc(String(SET[key])):opts[i][1]}</b></div>`;}
function stepSet(key,i){SET[key]=STEP[key][i][0];saveSet();applyGfx();renderSettings();}
function stepBind(){for(const key in STEP)if($('#s_'+key))bindSld('s_'+key,i=>{$('#stv_'+key).textContent=STEP[key][i][1];const p=$('#s_'+key).closest('.setRow').querySelector('.pf'),l=pfLvl(key,STEP[key][i][0]);if(p)p.className='pf '+PF_C[l];loadPeek({[key]:STEP[key][i][0]});},i=>stepSet(key,i));}
function bindSet(keys){for(const k of keys){const el=$('#s_'+k);if(!el||el.type==='range'||el.classList.contains('sld'))continue;
  if(el.classList.contains('seg')){for(const b of el.querySelectorAll('[data-v]'))b.onclick=()=>{const v=b.dataset.v,d=SET_DEF[k];SET[k]=typeof d==='boolean'?v==='true':typeof d==='number'&&v!=='native'?+v:v;saveSet();applyGfx();renderSettings();};continue;}
  if(el.classList.contains('tgl')){el.onclick=()=>{SET[k]=!SET[k];saveSet();if(k==='mobMotion'&&SET[k]&&window.__rot&&__rot.motionAsk)__rot.motionAsk(true);applyGfx();renderSettings();};continue;}/* v4.06 liikeanturin lupa napautuksesta (ele) */el.onchange=()=>{const d=SET_DEF[k];SET[k]=el.type==='checkbox'?el.checked:typeof d==='boolean'?el.value==='true':(typeof d==='number'&&el.value!=='native'?+el.value:el.value);saveSet();applyGfx();renderSettings();};}}
/* v3.08 käyttäjä: Extra-grafiikan pikanapit – Kevyin = kaikki pois (oletukset), Vaativin = kaikki raskaimmilleen (XGFX_MAX). Vaativin kysyy varmistuksen
   ensimmäisellä kerralla (localStorage hmo_xmaxok). */
const XGFX_MAX={noAuto:true,shUltra:'wide',waterHQ:true,waterMega:true,shoreSpray:true,waterSmooth:true,smokeUltra:true,torchSharp:true,terrFineX:'8'};
function xgfxAll(max){const go=()=>{noptRestore();for(const k of SET_PAGES.xgfx)SET[k]=max&&k in XGFX_MAX?XGFX_MAX[k]:SET_DEF[k];saveSet();applyGfx();renderSettings();if(max)mSnd('esiasetus','ultra');};
  let ok=false;try{ok=localStorage.getItem('hmo_xmaxok')==='1';}catch(e){}
  if(!max||ok){go();return;}
  keyDialog('Kaikki raskaat lisät päälle?',[['Vahvista',()=>{try{localStorage.setItem('hmo_xmaxok','1');}catch(e){}go();}],['Peruuta',null]],'Tämä kytkee päälle kaikki raskaat lisät (erittäin tarkat varjot, mega-aallot, 8× maaston väritys ym.) ja sammuttaa automaattisäädön. Tämä on tarkoitettu vain hyvin tehokkaille koneille – peli voi hidastua selvästi. Kysymme tätä vain kerran.');}
/* v3.08 käyttäjä: OHJEET JA VIHJEET kolmessa portaassa (Asetukset › Ohjaus, oletus kaikki näkyvissä). Ylempi porras piilottaa myös alemmat.
   1 helpTxt: valikkojen .note-ohjetekstit (paitsi .keep) + kertavinkit (tipsTick). 2 keyHints: Sulje/Päävalikko-opasteet, #buildhint-näppäimet, jousen ohje.
   3 actHints: E-kehote (#prompt). Piilotus kysyy varmistuksen (2: punainen, 3: punaisin). Body-luokat noHelp/noKeyH/noActH (hintApply). */
function hintL1(){return SET.helpTxt!==false&&hintL2();}
function hintL2(){return SET.keyHints!==false&&hintL3();}
function hintL3(){return SET.actHints!==false;}
function hintApply(){const b=document.body;if(!b)return;b.classList.toggle('noHelp',!hintL1());b.classList.toggle('noKeyH',!hintL2());b.classList.toggle('noActH',!hintL3());b.classList.toggle('showBH',!!SET.alwaysBtnHints);   /* v3.21 nappien ohjeet aina */if(typeof refreshKeyHints==='function')refreshKeyHints();}
const HINT_CONF={helpTxt:['Piilotetaanko ohjetekstit?','Valikkojen selitysrivit ja ruudun yläreunan kertavinkit piilotetaan. Saat ne takaisin täältä (Asetukset › Ohjaus).',0],
  keyHints:['Piilotetaanko näppäinvihjeet?','Myös näppäinvihjeet katoavat: Sulje: P / M, Päävalikko: P, B tai hiiren oikea: valitse rakennus ja rakentamisen näppäinohjeet. Myös ohjetekstit piilotetaan. Sinun pitää muistaa näppäimet itse.',1],
  actHints:['Oletko IHAN varma? Kaikki vihjeet pois?','VAROITUS: tämä poistaa KAIKKI vihjeet – myös E-kehotteet kuten Avaa ovi, Istuta ja Avaa arkku. Peli ei enää kerro, mitä voit tehdä: sinun pitää muistaa kaikki itse. Suositellaan vain hyvin kokeneille pelaajille.',2]};
function hintRowsBind(){for(const k in HINT_CONF){const el=$('#s_'+k);if(!el)continue;const r=el.closest('.setRow');if(r){const n=r.querySelector('.note');if(n)n.classList.add('keep');}
    const go=v=>{SET[k]=v;saveSet();applyGfx();renderSettings();};
    if(el.classList.contains('tgl'))el.onclick=()=>{if(!SET[k]){go(true);return;}const [t,n,w]=HINT_CONF[k];keyDialog(t,[['Piilota',()=>go(false)],['Peruuta',null]],n,w?String(w):'');};
    else el.onchange=()=>{const v=el.type==='checkbox'?el.checked:el.value==='true';if(v){go(true);return;}renderSettings();const [t,n,w]=HINT_CONF[k];keyDialog(t,[['Piilota',()=>go(false)],['Peruuta',null]],n,w?String(w):'');};}}
/* v4.00 MUSIIKKILISTA (käyttäjä 11.12.): Äänet ja musiikki -sivun alaosassa kaikki pelin kappaleet, kun peli on läpäisty (tai DEV). Toisto boot.js
   __mus.jb (yksi kappale kerrallaan, samat häivytykset ja taso; loppuessa normaali toisto jatkuu). Läpäisy muistetaan kaikille maailmoille: JB_LS
   (ending.js endAutoSave, ladattu voitettu maailma flags.won, tai vanhat tallennukset käydään kerran läpi). */
const JB_LS='hmo_won',JB_CAT=[['valikko','Valikko'],['maailma','Maailma'],['ulottuvuudet','Ulottuvuudet'],['pomot','Pomot'],['tapahtumat','Tapahtumat']],JB_UI_DT=250;
let jbScan=false,jbTm=0;
function jbWon(){try{localStorage.setItem(JB_LS,'1');}catch(e){}}
function jbIsWon(){let w=false;try{w=localStorage.getItem(JB_LS)==='1';}catch(e){}
  if(!w&&typeof flags!=='undefined'&&flags&&flags.won&&typeof started!=='undefined'&&started){jbWon();w=true;}
  if(!w&&!jbScan){jbScan=true;try{for(let i=0;i<SLOTS;i++){const r=localStorage.getItem(slotKey(i));if(r&&/"won":(1|true)[,}]/.test(r)){jbWon();w=true;break;}}}catch(e){}}
  return w;}
function jbUnlocked(){return jbIsWon()||!!DEV;}
function jbTime(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
const JB_ICO={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/></svg>'};
function jbHTML(){const M=window.__mus;if(!M||!M.jb||!jbUnlocked())return '';const L=M.jb.list();
  const rows=JB_CAT.map(([c,n])=>{const R=L.filter(x=>x.cat===c).sort((a,b)=>a.title.localeCompare(b.title,'fi'));if(!R.length)return '';
    return `<div class="jbCat">${n}</div>`+R.map(x=>`<div class="jbRow" data-k="${esc(x.key)}"><button class="btn sm jbP" title="Toista">${JB_ICO.play}</button><b class="jbN">${esc(x.title)}</b><span class="jbT">${jbTime(x.dur)}</span><button class="btn sm jbB" disabled>−20 s</button><button class="btn sm jbF" disabled>+20 s</button></div>`).join('');}).join('');
  return `<h4 class="setSub">Musiikit</h4><p class="jbOff">Hiidenmaan viralliset musiikit<small>Säveltänyt ja tuottanut EricStudios · esittää EricStudiosin Sinfoniaorkesteri</small></p><p class="note">Kuuntele mitä tahansa pelin kappaletta (yksi kerrallaan). Muut pelin äänet hiljenevät kuuntelun ajaksi. Kun kappale loppuu tai pysäytät sen, musiikki ja äänet jatkuvat tavalliseen tapaan.${DEV&&!jbIsWon()?' <i>DEV: lista näkyy aina.</i>':''}${!SET.sound||!SET.musicOn||!(SET.musicVol>0)||!(SET.volMaster>0)?' <b>Musiikki on nyt mykistetty – laita se päälle yltä.</b>':''}</p><div id="jbList">${rows||'<div class="note">Musiikkia ei ole vielä ladattu.</div>'}</div>`;}
function jbSync(){const el=$('#jbList'),M=window.__mus;if(!el||!M||!M.jb){clearInterval(jbTm);jbTm=0;return;}const st=M.jb.state;
  for(const r of el.querySelectorAll('.jbRow')){const me=st.key===r.dataset.k,on=me&&st.on,dur=on&&st.dur?st.dur:(+r.dataset.d||0);r.classList.toggle('on',me);
    const P=r.querySelector('.jbP'),ic=me?'stop':'play';if(P.dataset.i!==ic){P.dataset.i=ic;P.innerHTML=JB_ICO[ic];P.title=me?'Pysäytä':'Toista';}
    r.querySelector('.jbB').disabled=r.querySelector('.jbF').disabled=!on;const tx=on?jbTime(st.t)+' / '+jbTime(dur):jbTime(dur);const T=r.querySelector('.jbT');if(T.textContent!==tx)T.textContent=tx;}
  if(!st.key&&!st.wait&&jbTm&&!el.querySelector('.jbRow.on')){clearInterval(jbTm);jbTm=0;}}
function jbRun(){if(!jbTm)jbTm=setInterval(jbSync,JB_UI_DT);jbSync();}
function jbBind(){const el=$('#jbList');if(!el)return;const M=window.__mus;
  for(const r of el.querySelectorAll('.jbRow')){const x=M.jb.list().find(y=>y.key===r.dataset.k);r.dataset.d=x?x.dur:0;
    r.querySelector('.jbP').onclick=()=>{const st=M.jb.state;if(st.key===r.dataset.k)M.jb.stop();else M.jb.play(r.dataset.k);jbRun();};
    r.querySelector('.jbB').onclick=()=>{M.jb.seek(-M.jb.C.SEEK);jbSync();};r.querySelector('.jbF').onclick=()=>{M.jb.seek(M.jb.C.SEEK);jbSync();};}
  jbRun();}
function resetPage(page){keyDialog(page==='gfx'?'Palautetaanko kaikki grafiikka-asetukset oletuksiin?':'Palautetaanko tämän sivun asetukset oletuksiin?',[['Palauta',()=>{noptRestore();for(const k of SET_PAGES[page]||[])SET[k]=SET_DEF[k];if(page==='gfx'){for(const k of SET_PAGES.xgfx)SET[k]=SET_DEF[k];for(const k of MEGA_KEYS)SET[k]=false;for(const k of MEGA_X)SET[k]=SET_DEF[k];if(typeof fxFree==='function')fxFree();}saveSet();applyGfx();renderSettings();}],['Peruuta',null]]);}
const resetBtn=`<div class="row" style="margin-top:10px"><button class="btn" id="bPageReset">Palauta sivun oletusasetukset</button></div>`;
// v1.35 (kohta 19): asetusprofiilit localStorage-avaimessa hmo_profiles = {nimi: {set, bind, at}}.
function loadProfiles(){try{return JSON.parse(localStorage.getItem('hmo_profiles')||'{}')||{};}catch(e){return {};}}
function saveProfiles(p){try{localStorage.setItem('hmo_profiles',JSON.stringify(p));}catch(e){}}
function presetOf(set){const i=PRESETS.findIndex(p=>Object.keys(p).every(k=>String(set[k])===String(p[k])));return i<0?'':PRESET_N[i];}
/* v4.81 KAKSI SIVUA (käyttäjä: "tosi selkeää ja mukavaa vaihtaa, ja erikseen lisävalinnat tosi tarkkoihin säätöihin"):
   GRAFIIKKA = 1 Laatu (esiasetus + rasitusmittari), 2 Ulkoasu (kortit), 3 Sujuvuus (SMO, avaimet SET_SMO), 4 Säädä itse (SET_MAIN). TARKAT SÄÄDÖT = kaikki muut rivit osioissa + haku, raskaat lisät ja Gigan osat.
   Sama asetus on vain yhdessä paikassa. Uusi asetus: rivi gfxRows():iin oman väliotsikkonsa alle (tai SET_TO) → osio syntyy itsestään. Avatut osiot muistetaan istunnon ajan (SETF.open). */
const SET_MAIN=['res','renderDist','mdl','texLod','shadow','grass'],SET_TOP=['anim','fps'],SET_SMO=['autoAll','noOpt'],SETF={open:{},q:''};
/* saman asian rivit samaan osioon; osioiden järjestys SET_ORD */
const SET_TO={surfTex:'Maasto ja pinnat',terrFine:'Maasto ja pinnat',biomeBlend:'Maasto ja pinnat',terrLod:'Maasto ja pinnat',waterFx:'Vesi',uwFx:'Vesi',waterOpt:'Vesi',fishHQ:'Vesi',autoRes:'Automaattinen säätö',autoDist:'Automaattinen säätö',autoFx:'Automaattinen säätö',autoQ:'Automaattinen säätö',shOpt:'Varjot',shLod:'Varjot',shFar:'Varjot'};
const SET_ORD=['Luonto','Maasto ja pinnat','Vesi','Valo','Varjot','Hiukkaset ja usva','Esineet ja rakennukset','Hahmot ja olennot','Kevennykset','Automaattinen säätö','Alkukuva ja valikko'];
/* v4.83 osiot aiheittain: otsikko ja sen osiot (SET_ORD:n nimet tai megamenu.js mgmSecs -tunnukset) */
const SET_GRP=[['Maailma',['Luonto','Maasto ja pinnat','Vesi']],['Valo ja ilma',['Valo','Varjot','Hiukkaset ja usva']],['Hahmot ja esineet',['Esineet ja rakennukset','Hahmot ja olennot']],['Mega, Giga ja kuvaefektit',['tex','giga','fx']],['Sujuvuus',['Kevennykset','Automaattinen säätö','opt']],['Muut',['Alkukuva ja valikko']]];
function setGroups(H){const g=k=>H.querySelector(`[data-sf="${k}"],[data-ms="${k}"]`);for(const [t,L] of SET_GRP){const E=L.map(g).filter(Boolean);if(!E.length)continue;const d=document.createElement('div');d.className='sGrp';d.innerHTML=`<h5>${t}</h5>`;for(const e of E)d.appendChild(e);H.appendChild(d);}}
/* montako rivin asetusta poikkeaa esiasetuksesta (tai oletuksesta) */
const secChg=c=>new Set([...c.querySelectorAll('[id^=s_]')].map(e=>e.id.slice(2)).filter(k=>k in PRESETS[0]?spn().ch.includes(k):k in SET_DEF&&!isDef(k)).concat([...c.querySelectorAll('[data-xk]')].map(e=>e.dataset.xk).filter(k=>!isDef(k)))).size;
const SET_WHAT={'Luonto':'ruohotupsut, pilvet, tuuli','Maasto ja pinnat':'maan värit ja kuviot','Vesi':'aallot, heijastukset, kalastus','Valo':'tulet, valonsäteet, aurinko','Varjot':'tarkkuus, etäisyys, soihdut','Hiukkaset ja usva':'savu, sade, veri','Esineet ja rakennukset':'yksityiskohdat','Hahmot ja olennot':'eleet, pomojen tehosteet','Kevennykset':'kaukana olevat asiat kevyemmin','Automaattinen säätö':'mitä peli saa itse keventää','Alkukuva ja valikko':'intro ja valikon tausta'};
/* rivit väliotsikoineen → avattavat osiot */
function setFold(host,html){const T=document.createElement('div');T.innerHTML=html;const secs=[],get=t=>secs.find(x=>x.t===t)||(secs.push({t,r:[]}),secs[secs.length-1]);let cur=null;
  for(const e of [...T.children]){if(e.classList.contains('setSub'))cur=get(e.textContent);else if(cur){const m=e.querySelector('[id^=s_]'),k=m&&m.id.slice(2);(k&&SET_TO[k]?get(SET_TO[k]):cur).r.push(e);}}
  const ix=x=>{const i=SET_ORD.indexOf(x.t);return i<0?99:i;};secs.sort((a,b)=>ix(a)-ix(b));
  for(const s of secs){if(!s.r.length)continue;const o=!!SETF.open[s.t],d=document.createElement('div');d.className='mgSec'+(o?' open':'');d.dataset.sf=s.t;d.innerHTML=`<div class="mgSecH"><button type="button" class="mgSecB" aria-expanded="${o}"><i class="mgArr"></i><b>${s.t}</b><span>${SET_WHAT[s.t]||s.r.length+' asetusta'}</span></button></div><div class="mgSecC setGrid xGrid"${o?'':' hidden'}></div>`;
    const c=d.querySelector('.mgSecC');for(const r of s.r)c.appendChild(r);{const n=secChg(c);if(n)d.querySelector('.mgSecB span').insertAdjacentHTML('beforebegin',`<em class="chgTag">${n} muutettu</em>`);}d.querySelector('.mgSecB').onclick=e=>{const n=SETF.open[s.t]=!SETF.open[s.t];d.classList.toggle('open',n);c.hidden=!n;e.currentTarget.setAttribute('aria-expanded',String(n));};host.appendChild(d);}}
/* haku: vain osuvat rivit näkyvissä, osiot auki haun ajan */
function setFind(b){const q=SETF.q.trim().toLowerCase();let n=0;for(const d of b.querySelectorAll('.setFolds .mgSec')){const c=d.querySelector('.mgSecC'),k=d.dataset.sf||d.dataset.ms,own=d.dataset.sf?!!SETF.open[k]:!!MGM.open[k];if(!q){d.hidden=false;c.hidden=!own;d.classList.toggle('open',own);for(const r of c.querySelectorAll('.setRow,.fxRow'))r.hidden=false;continue;}
    let m=0;const t=d.querySelector('.mgSecB b').textContent.toLowerCase().includes(q);for(const r of c.querySelectorAll('.setRow,.fxRow')){const h=t||r.textContent.toLowerCase().includes(q);r.hidden=!h;if(h)m++;}d.hidden=!m;c.hidden=!m;d.classList.toggle('open',!!m);n+=m;}
  for(const g of b.querySelectorAll('.sGrp'))g.hidden=!!q&&![...g.querySelectorAll('.mgSec')].some(x=>!x.hidden);const e=b.querySelector('#setNone');if(e)e.hidden=!q||n>0;}
/* v4.79 RASITUSMITTARI (käyttäjä: "pienimmät grafiikat ihan vasemmalla, raskaimmat ihan oikeassa päässä, kohtia tosi monta, ottaa kaiken huomioon").
   gfxCost(S,L) = arvioitu aika kuvaa kohti kaikista grafiikka-asetuksista S Mega-tasolla L: jokainen piirtovaihe erikseen (pikselit, maisema, varjot, valot, vesi, hiukkaset, Mega/Giga, koko kuvan efektit), näytön koko mukana.
   Osien suhteet mitattu testiselaimessa ja piirtomääristä (muistio v4.79). Mittari = paikka kevyimmän (LOAD_LO) ja raskaimman (LOAD_HI) mahdollisen yhdistelmän välissä, logaritminen: sama matka = yhtä monta kertaa raskaampi.
   Vain tieto, ei muuta mitään. Uusi raskas asetus → rivi gfxCost:iin + ääriarvo LOAD_LO/LOAD_HI:hin. */
const LOAD_N=['Hyvin kevyt','Kevyt','Kohtalainen','Raskas','Hyvin raskas','Äärimmäinen'],LOAD_ST=[17,34,51,68,85];
const MGO_FREE={mgOpt:0,mgoRes:-1,mgoDist:-1,mgoVeg:-1,mgoPart:-1,mgoLight:-1};
let LOAD_HI=null,LOAD_LO=null;
function loadEnds(){if(LOAD_HI)return;LOAD_LO=Object.assign({},SET_DEF,PRESETS[0],MGO_FREE,{res:.4,mdl:.5,clouds:0,particles:0,blood:0,raysQ:1,waterOpt:true,shOpt:true});for(const k of SET_PAGES.xgfx)LOAD_LO[k]=SET_DEF[k];
  LOAD_HI=Object.assign({},SET_DEF,PRESETS[7],XGFX_MAX,MGO_FREE,{mdl:3.2,terrFineX:8,treeLod:0,shLod:0,shOpt:false,mergeSt:false,waterOpt:false,mega:true,megaTex:true,giga:true,megaWhere:127,fx:true});for(const r of GIGA_SUB)LOAD_HI[r[0]]=true;for(const [k,,o] of FX_ROWS)LOAD_HI[k]=o[o.length-1][0];}
/* koko kuvan efektien paino asteittain (sama järjestys kuin FX_ROWS:n vaihtoehdot) */
const LOAD_FX={fxDof:[0,1.5,1.6,1.7,1.8],fxEdge:[0,.35,.4],fxEye:[0,.08],fxMb:[0,.5,.55],fxBloom:[0,.5,.55],fxLens:[0,.15],fxTone:[0,.04,.04,.04,.04,.04],fxStyle:[0,.35,1.3,.2],fxSharp:[0,.15,.16],fxGrain:[0,.1]};
function gfxCost(S,L){const n=(k,d)=>S[k]===undefined||S[k]===null||isNaN(+S[k])?d:+S[k],on=k=>S[k]===true||S[k]==='true',V=k=>L?mgV(k,S,L):1,ph=typeof MOB!=='undefined'&&MOB.on===true,dpr=devicePixelRatio||1;
  /* pikselit: näytön koko (1 = 1920 × 1080), tarkkuus ja Megan kuvakoko */
  const pr=S.res==='native'?Math.min(dpr,2):Math.min(dpr,1.5)*n('res',1),scr=clamp(innerWidth*innerHeight/2073600,.05,4),px=scr*Math.pow(pr*V('K'),2)*(S.res==='native'?1.0001:1);
  const rd=n('renderDist',165)*V('F'),far=Math.pow(rd/165,1.15),nr=Math.min(1,rd/165),low=S.detail==='low',MD=n('mdl',1),tl=(n('treeLod',0)||400)*MD,gr=n('grass',0),pt=n('particles',0)*V('P'),mist=n('mist',0),veg=on('tallGrass')*.5+on('weeds')*.6;
  let c=.55;const A=v=>{c+=v;};
  /* maisema: määrä kasvaa etäisyyden mukaan, kaukomallit ja yhdistäminen keventävät */
  const tree=(.55+.45*Math.min(1,Math.min(tl,rd)/Math.max(rd,1)*1.4)),scene=far*(.62*tree+(on('terrLod')?.14:.2)+(on('mergeSt')?.1:.2)+(low?.04:.12))+(on('bldDetail')?.12:.04)+n('bldLod',45)*Math.min(MD,2.5)/70*.12+.035*MD+(on('sway')?.05:0)+(on('drop3d')?.03:0)+(on('npAnim')?.03:0);A(scene);
  A(gr*(.12+.05*gr)*nr+veg*.3*nr);
  /* pikselien väritys: perusväritys, kuviot, valot, maaston väri */
  const lights=n('lights',2)*(.05+.03*n('lightRange',17)/32+.02*Math.min(1,n('lightDist',40)/300));A(px*(1+lights+n('texLod',0)*.04+(on('surfTex')&&L<2?.07:0)+(n('terrFineX',0)?.02+n('terrFineX',0)*.004:on('terrFine')?.01:0)+n('biomeBlend',0)*.002+gr*.08+n('clouds',0)*.1+(on('cloudSoft')?.12:0)));
  /* varjot */
  const u=SHU[S.shUltra],sh=u?1.5+u.d/110:S.shadow==='off'?0:(S.shadow==='low'?.55:.8)*(.35+n('shDist',55)/170)*(.55+Math.pow(n('sunRes',2048)/4096,1.3)*.6)*(S.shRate==='fast'?1.25:S.shRate==='slow'?.6:1)*(on('shFar')?.85:1);
  A(sh*2.3*(on('shOpt')?.85:1.1)*(.8+.35*Math.min(1,(n('shLod',0)||120)/120))/Math.pow(V('N'),.7)*(.6+.4*Math.min(1,V('S')/4096)));A(sh?px*(S.shadow==='low'&&!u?.08:u&&S.shUltra!=='sharp'?.34:.2):0);
  A((on('ptShadow')?.25+.3*n('ptRes',256)/1024:0)+(on('torchSharp')?.6:0));
  /* valonsäteet, sumu, hiukkaset, veri */
  A((on('shafts')?.12:0)*(.7+.3*n('raysQ',1))+(on('flare')?.06:0)*(.7+.3*n('raysQ',1))+(on('forestRays')?.05+px*.05:0)+(on('arrowLight')?.03:0));
  A(pt*.3+pt*px*.1+mist*(.05+px*.09)+(on('smokeUltra')?.2+px*.3:0)+n('blood',0)*.03+(on('bloodFx')?.05:0)+(on('bossHQ')?.1:0)+(on('fishHQ')?.02:0));
  /* vesi */
  A((on('waterFx')?.1:0)*(on('waterOpt')?.6:1)+(on('waterOpt')?0:.04)+(on('uwFx')?.03:0)+(on('waterHQ')?.12+px*.32:0)+(on('waterMega')?.5:0)+(on('shoreSpray')?.12:0)+(on('waterSmooth')?.01:0));
  /* Mega: tarkat mallit, kuviot; Giga: puskurit, nurkkavarjot, säteet, vesi, kasvit, muurit */
  if(L){const wh=n('megaWhere',127);let w=0;for(let i=0;i<7;i++)if(wh&1<<i)w+=[.3,.25,.12,.08,.08,.05,.12][i];const obj=(.5*V('L')+.35*V('H')/(ph?14:26))*(.8+.2*MD);A(far*obj*(.4+.6*w)*.45);
    if(L>1)A(px*w*(2+2*V('T'))*(.8+n('texLod',0)*.05)+.25*far*w);
    if(L>2){const g=k=>S[k]!==false&&S[k]!=='false',r=V('R')/(ph?18:30);A(px*(1.5+3/V('D')+.35)+.3);if(g('gigaObj'))A((.9*r*r/Math.max(.6,V('C')/(ph?1.1:.72))+.35*far)*(low?.7:1)*(.35+.65*Math.min(1,.3+gr*.3))+px*.25);if(g('gigaMobs'))A(.3+px*.05);
      if(g('gigaWater'))A(px*.35+.1);if(g('gigaWx'))A(px*(.45+.3*n('clouds',0))+.25*pt+.1);if(g('gigaRealm'))A(px*.15*V('B')/(ph?9:18)+.05);if(g('gigaFx'))A(.25*pt+px*.08);
      if(S.gigaRefl===true)A((scene*.8+px*.9*4/(V('V')*V('V')))/Math.sqrt(V('N'))+.2);}}
  if(S.fx===true){let f=L>2?.15:.8;for(const k in LOAD_FX)f+=LOAD_FX[k][n(k,0)]||0;A(px*f*2.2+.12);}
  /* automaattinen säätö keventää itse, kun peli nykii */
  if(!on('noAuto')&&on('autoAll'))for(const k of ['autoRes','autoFx','autoDist','autoQ'])if(on(k))c*=.985;return c;}
/* 0–100 yhden desimaalin tarkkuudella; o = kokeiltavat arvot nykyisten päälle (liukusäädintä vedettäessä) */
function gfxLoad(o){loadEnds();const S=o?Object.assign({},SET,o):SET,L=typeof megaLvl==='function'?megaLvl():0,a=Math.log(gfxCost(LOAD_LO,0)),b=Math.log(gfxCost(LOAD_HI,MG2?3:1));return clamp(Math.round((Math.log(gfxCost(S,L))-a)/(b-a)*1000)/10,0,100);}
const loadLv=v=>LOAD_ST.filter(x=>v>=x).length,loadTxt=v=>LOAD_N[loadLv(v)]+' '+Math.round(v)+' %';
function loadHTML(){const v=gfxLoad();return `<div class="gLoad l${loadLv(v)}" id="gLoad" title="Arvio kaikista grafiikka-asetuksista yhteensä: vasen reuna = kevyimmät, oikea reuna = raskaimmat mahdolliset"><span>Rasitus yhteensä</span><i style="--v:${v/100}"><b></b></i><strong>${loadTxt(v)}</strong></div>`;}
/* säädintä vedettäessä mittari näyttää heti, mihin rasitus asettuisi */
function loadPeek(o){const e=$('#gLoad');if(!e)return;const v=gfxLoad(o);e.className='gLoad l'+loadLv(v);e.querySelector('i').style.setProperty('--v',v/100);e.querySelector('strong').textContent=loadTxt(v);}
/* v4.78 suljetut asetukset eivät jää muistiin pelin ajaksi: kevyillä esiasetuksilla (alle High) ja puhelimessa koko sivu kuvineen puretaan, muilla vain isot vertailukuvat (openSettings rakentaa sivun uudelleen) */
function setFree(){if(!$('#settings').hidden)return;const b=$('#setBody');if(!b)return;const low=(+SET.renderDist||165)<260||typeof MOB!=='undefined'&&MOB.on;if(low)b.innerHTML='';else for(const e of b.querySelectorAll('.mgCmp img'))e.remove();if(typeof MGM!=='undefined')MGM.open.cmp=false;}
new MutationObserver(()=>{if($('#settings').hidden)setTimeout(setFree,400);}).observe($('#settings'),{attributes:true,attributeFilter:['hidden']});
/* v4.83 GRAFIIKKA-SIVU NELJÄNÄ KOHTANA (käyttäjä: "vieläkin hyvin epäselvät"): 1 Laatu, 2 Ulkoasu, 3 Sujuvuus, 4 Säädä itse. Yksi asia yhdessä kohdassa, vasen = kevyt, oikea = hieno. */
const gStep=(n,t,d)=>`<h4 class="gStep"><i>${n}</i>${t}<span>${d}</span></h4>`;
/* v4.90 neljäs kohta avataan otsikosta: suljettuna koko sivu mahtuu lähes yhdelle näytölle */
const gStepFold=(n,t,d,id,h)=>{const o=!!SETF.open[id];return `<div class="gStepF${o?' open':''}" data-fo="${id}"><h4 class="gStep"><button type="button" class="gStepB" aria-expanded="${o}"><i>${n}</i><b>${t}</b><span>${d}</span><u class="mgArr"></u></button></h4><div class="gStepC"${o?'':' hidden'}>${h}</div></div>`;};
const PRESET_D=['hyvin vanhalle koneelle','vanhalle koneelle tai puhelimelle','heikommalle koneelle, kevyet varjot','sopii useimmille','hyvälle koneelle, näkyy pidemmälle','hyvälle näytönohjaimelle, terävä kuva','tehokkaalle koneelle, kaukainen maisema','kaikkein tehokkaimmalle koneelle'];
const presetTxt=i=>`${PRESET_N[i]}: ${PRESET_D[i]}. Näkyvyys ${PRESETS[i].renderDist} m.`;
/* omien muutosten nimet selkokielellä */
function setName(k){const o=SPN;try{SPN=SPN||presetNear();const d=document.createElement('div');d.innerHTML=gfxMainRows()+gfxRows();setName.m={};for(const e of d.querySelectorAll('[id^=s_]')){const l=e.closest('.setRow').querySelector('label');setName.m[e.id.slice(2)]=(l.querySelector('b:not(.pfTip)')||l.firstChild).textContent.replace(/^[– ]+/,'').trim();}}finally{SPN=o;}return setName.m[k]||k;}
function presetChgHTML(n){if(!n.ch.length)return '';const L=n.ch.slice(0,4).map((k,i)=>i?setName.m[k]||k:setName(k));return `<div class="preChg"><span>Omat muutokset: ${L.join(', ')}${n.ch.length>4?` ja ${n.ch.length-4} muuta`:''}</span><button type="button" class="btn sm" id="bPreBack">Palauta ${PRESET_N[n.i]}</button></div>`;}
function gfxMainRows(){return stepRow('Kuvan tarkkuus','res',[[.4,'40 %'],[.55,'55 %'],[.7,'70 %'],[.85,'85 %'],[1,'Normaali'],['native','Terävin']],'pikselien määrä, vaikuttaa nopeuteen eniten')+
  stepRow('Näkyvyys','renderDist',[60,90,120,165,210,260,400,520].map(v=>[v,v+' m']),'kuinka kauas maailma piirretään')+
  stepRow('Mallien tarkkuus','mdl',MDL_O.map(([v,t])=>[v,t]),'puut, kivet, rakennukset ja olennot tarkkoina kauempaa')+
  stepRow('Pintojen tarkkuus','texLod',[[0,'Pehmeä'],[1,'28 m'],[2,'60 m'],[3,'120 m'],[4,'Kaikkialla']],'kuinka kauas pintojen kuviot näkyvät')+
  stepRow('Varjot','shadow',[['off','Pois'],['low','Kevyet'],['high','Hyvät']],shUltraOn()?'erittäin tarkat varjot ovat päällä':'auringon ja kuun varjot')+
  stepRow('Ruoho','grass',[[0,'Pois'],[1,'Normaali'],[2,'Tiheä'],[3,'Hyvin tiheä']],'ruohon määrä');}
/* v4.90 Ulkoasun ja Sujuvuuden omat rivit: kaikki vaihtoehdot näkyvissä */
const animRow=()=>segRow('Animaatiot','anim',AN_N.map(x=>[x[0],x[1]]),(AN_N.find(x=>x[0]===(SET.anim||'auto'))||[])[2]||'');
const fpsRow=()=>segRow('FPS-näyttö','fps',[['off','Pois'],['tl','Vasen ylä'],['tr','Oikea ylä'],['bl','Vasen ala'],['br','Oikea ala']],'kuvia sekunnissa, näkyy pelissä');
/* SUJUVUUS: yksi valinta kolmen päällekkäisen kytkimen tilalla (autoAll + osat, noAuto, noOpt). Automaattinen kytkee myös osat päälle – High ja ylemmät esiasetukset pitävät ne pois, joten pelkkä autoAll ei tehnyt mitään (KORJAUKSET 339). */
const SMO=[['auto','Automaattinen','peli keventää kuvaa itse, kun se nykii, ja palauttaa, kun sujuu'],['norm','Tasainen','kuva pysyy aina samana, vaikka peli nykisi'],['max','Paras kuva','mitään ei kevennetä edes kaukana. Erittäin raskas']];
const smoNow=()=>noptWant()?'max':SET.autoAll&&!SET.noAuto&&PRE_AUTO.slice(1).some(k=>SET[k])?'auto':'norm';
function smoSet(v){if(v==='max'){SET.noOpt=true;saveSet();applyGfx();return;}if(noptWant()||NOPT.on){SET.noOpt=false;saveSet();applyGfx();}SET.autoAll=v==='auto';if(v==='auto'){SET.noAuto=false;if(!PRE_AUTO.slice(1).some(k=>SET[k]))for(const k of PRE_AUTO)SET[k]=true;}saveSet();applyGfx();}
function smoHTML(){const n=smoNow();return `<div class="smo" role="radiogroup">${SMO.map(([k,t,d])=>`<button type="button" role="radio" aria-checked="${k===n}" class="smoB${k===n?' sel':''}" data-smo="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;}
function smoBind(b){b.querySelectorAll('[data-smo]').forEach(x=>x.onclick=()=>{const v=x.dataset.smo,go=()=>{smoSet(v);renderSettings();};if(v===smoNow())return;if(v!=='max'){go();return;}
  keyDialog('Paras kuva – oletko varma?',[['Vahvista',go],['Peruuta',null]],'Puut, kivet, rakennukset, ruoho ja varjot piirretään tarkkoina koko näkyvyyden matkalta. Vain hyvin tehokkaalle koneelle. Muut asetuksesi säilyvät, ja saat tämän pois samasta kohdasta.',2);});}
/* väripallojen selitys */
const pfLegend=()=>`<p class="pfLeg keep">Vaikutus nopeuteen: ${PF_N.map((t,i)=>`<span class="pf ${PF_C[i]}"><i></i></span>${t.toLowerCase()}`).join(' ')}</p>`;
/* ohitetut rivit harmaaksi: Paras kuva (noOpt) tai erittäin tarkat varjot päättävät arvon */
function gfxOver(){const no=NOPT.on;for(const k of no?SET_PAGES.gfx.concat(SET_PAGES.xgfx):shUltraOn()?SHU_OVR:[]){const el=$('#s_'+k),r=el&&(!no||k in NOPT_OV)&&el.closest('.setRow');if(!r)continue;r.classList.add('ovr');if(no||el.classList.contains('sld'))r.style.pointerEvents='none';else if(el.tagName==='SELECT')el.disabled=true;const n=r.querySelector('.note');if(n)n.textContent=no?'ohitettu: Sujuvuus on Paras kuva':'ohitettu: erittäin tarkat varjot päällä';}}   // v1.80
/* muut rivit: väliotsikko = osio (SET_ORD) */
function gfxRows(){const sub=t=>`<h4 class="setSub">${t}</h4>`,sec=(t,h)=>sub(t)+h,autoN=k=>SET.noAuto?' (pois: kaikki automaattiset sammutettu)':SET.autoAll?'':' (vaatii: Grafiikka › Sujuvuus › Automaattinen)',mdN=()=>+SET.mdl!==1?' (nyt × '+String(+SET.mdl).replace('.',',')+': Mallien tarkkuus)':'';
  return sub('Alkukuva ja valikko')+
      (typeof MENU_V2_OFF!=='undefined'&&MENU_V2_OFF?'':setRow('Valikon tausta','menuBg',[['img','Animoidut kuvat (kevyt)'],['3d','3D-kamera (raskas)']],'kuvat eivät kuormita konetta valikossa'))+
      setRow('– Resoluutio automaattisesti','autoRes',null,'enintään 55 %'+autoN())+
      setRow('– Piirtoetäisyys automaattisesti','autoDist',null,'enintään −40 %'+autoN())+
      sub('Maasto ja pinnat')+   /* v4.69 käyttäjä: huomattava asetus tekstuurien piirrolle, muuttuu esiasetuksen mukana */
      setRow('Pintojen tekstuurit','surfTex',null,'kevyt kuvio kiviin, runkoihin, lehtiin ja maahan (Medium ja ylempänä)')+
      sub('Luonto')+
      setRow('Yksityiskohdat (kasvit, pienet esineet)','detail',[['high','Paljon'],['low','Vähän']])+
      setRow('Tiheämpi maaston väritys','terrFine',[['true','2× tiheämpi (värit eivät erotu ruutuina)'],['false','Tavallinen']],'High+ ja Ultra')+
      setRow('Biomien sekoitus','biomeBlend',[[3,'Erittäin vahva'],[2,'Vahva'],[1,'Normaali'],[0,'Pois (terävät rajat)']],'maa-, hiekka- ja metsäalueiden värit liukuvat toisiinsa; kivikot ja vuoren juuri pysyvät terävinä (Medium = Normaali, High = Vahva, Ultra = Erittäin vahva)')+
      setRow('Korkeat ruohotupsut','tallGrass',null,'pitkää ruohoa kasoissa niityillä, koivulehdoissa ja metsänreunoilla – huojuu tuulessa (High+ ja Ultra)')+
      setRow('Kellertävät rikkaruohot','weeds',null,'korsia ruohon korkeudesta pelaajan korkeuteen niityillä, koivikoissa ja metsänreunoilla – taipuvat, kun kuljet läpi (Ultra)')+
      setRow('Puiden heiluminen','sway')+
      setRow('Pilvet','clouds',[[1,'Kaikki'],[.6,'Vähemmän'],[.3,'Vähän'],[0,'Pois']])+
      setRow('Pehmeä pilvimatto','cloudSoft',null,'pilvipäivinä matalat pilvet pehmeinä kerroksina (Ultra)')+
      setRow('Kalastuksen tarkkuus','fishHQ',[['true','Tarkka'],['false','Kevyt']],'siiman kaari, renkaat vedessä ja kala siimassa (High ja ylempänä)')+
      sub('Valo')+
      setRow('Valonlähteitä yhtä aikaa','lights',[[6,'Paljon (6)'],[4,'Normaali (4)'],[2,'Vähän (2)']],'tulet, soihdut, portaalit')+
      setRow('Valojen näkyvyysetäisyys','lightDist',[[40,'Lähellä (40 m)'],[60,'Normaali (60 m)'],[90,'Kaukana (90 m)'],[150,'Hyvin kaukana (150 m)'],[300,'Erittäin kaukana (300 m)'],[800,'Koko kartta (Ultra)']],'kuinka kaukaa tulet, soihdut ja tulinuolet valaisevat ja tulinuolen liekki hehkuu')+
      setRow('Valon kantama','lightRange',[[17,'Normaali (17 m)'],[20,'Pidempi (20 m)'],[24,'Pitkä (24 m)'],[28,'Hyvin pitkä (28 m)'],[32,'Ultra (32 m)']],'kuinka laajalle yksi valo valaisee; tulien varjot ulottuvat yhtä kauas')+
      setRow('Auringon valonsäteet','shafts',null,'pehmeät säteet auringosta (Medium ja ylempänä); kääntyvät ja piiloutuvat katsesuunnan mukaan, este edessä piilottaa heti; häikäisy, kun aurinko tulee näkyviin tai tulet pimeästä valoon')+
      setRow('Metsän valopylväät','forestRays',null,'kirkkaana aamuna ja iltapäivänä valoa puiden latvoista ympärilläsi (30 m), myös vinosti matalalla auringolla; voimakkuus vaihtelee päivittäin (Medium ja ylempänä)')+
      setRow('Linssiheijastus','flare',null,'renkaat, värihajonnan säteet ja joinain päivinä sateenkaarikaari, kun katsot aurinkoa kohti; ulkonäkö vaihtelee päivittäin, häikäisy myös ilman säteitä (Medium+ ja ylempänä)')+
      setRow('Säteiden ja heijastuksen tarkkuus','raysQ',[[1,'Kevyt'],[2,'Tarkka'],[3,'Paras']],'auringonsäteet ja linssiheijastus: tarkkuus, pehmeys ja reagointinopeus peittoon (Kevyt Medium–Medium+, Tarkka High–High+, Paras Ultra)')+
      setRow('Tulinuolten valo','arrowLight',null,'tulinuoli valaisee ympäristöä lentäessään (käyttää valonlähteen)')+
      sub('Hiukkaset ja usva')+
      setRow('Hiukkaset (kipinät, sade, lumi)','particles',[[1,'Kaikki'],[.5,'Puolet'],[.25,'Vähän'],[0,'Pois']])+
      setRow('Usva ja höyry','mist',[[2,'Ultra'],[1,'Korkea'],[.6,'Normaali'],[.3,'Matala'],[0,'Pois']])+
      setRow('Veri','blood',[[1,'Normaali'],[.5,'Vähän'],[0,'Pois']],'veripisarat, läntit ja haavat')+
      setRow('Veden efektit','waterFx',[['true','Rantamaininki, vaahtopäät, roiskeet'],['false','Kevyt']],'aallot ja sää vedessä (Medium+ ja ylemmät)')+
      setRow('Vedenalaiset partikkelit','uwFx',[['true','Kuplat ja leijuvat hiukkaset'],['false','Pois']],'kun kamera on veden alla (High+ ja Ultra)')+
      setRow('Veden efektien optimointi','waterOpt',[['true','Vain lähellä ja näkyvissä'],['false','Aina']],'roiskeet piiloon kaukana tai metsän takana (pois High+:sta)')+
      setRow('Veren fysiikka','bloodFx',[['true','Pisarat lentävät ja jäävät maahan'],['false','Kevyt']],'lyönnin suuntaan, lammikko kasvaa (Medium ja ylemmät)')+
      setRow('– Hiukkaset, usva ja ruoho automaattisesti','autoFx',null,'puolittaa / neljännes, ruoho pois raskaimmillaan'+autoN())+
      sub('Esineet ja rakennukset')+
      setRow('Maassa olevat esineet','drop3d',[['true','3D-kuvake (syvyys)'],['false','Kevyt (kuutio)']],'koskee uusia pudotuksia')+
      setRow('Rakennusten yksityiskohdat','bldDetail')+
      setRow('Rakennukset kevyemmin alkaen','bldLod',[[70,'Kaukana (70 m)'],[45,'Normaali (45 m)'],[30,'Lähellä (30 m)']],'kauempana rakennukset piirretään yhtenä kappaleena; kevyimmillä myös pienimmät tapit ja naulat jäävät pois'+mdN())+
      sub('Hahmot ja olennot')+
      setRow('Muiden pelaajien animaatiot','npAnim',null,'moninpeli: hengitys, eleet ja esineiden tarkastelu (F). Pois = vain liikkuminen, uinti, kalastus ja taistelu')+
      setRow('Pomojen tehosteet','bossHQ',[['true','Kaikki (liekit, kivet, usva)'],['false','Kevyt']],'kiertävät kivet, liekit ja sankka usva pomoalueilla (Ultra)')+
      sub('Varjot')+
      setRow('Auringon varjojen tarkkuus','sunRes',[[1024,'Matala (1024)'],[2048,'Normaali (2048)'],[4096,phMem()?'Korkea (3072)':'Korkea (4096)']]/* v4.93 puhelimen muistiraja phSun */)+
      setRow('Auringon varjojen etäisyys','shDist',[[35,'Lähellä (35 m)'],[55,'Normaali (55 m)'],[80,'Kaukana (80 m)'],[110,'Hyvin kaukana (110 m)'],[140,'Erittäin kaukana (140 m)'],[160,'Laaja (160 m)'],[220,'Ultra (220 m)']],'kauempana varjot ovat epätarkempia')+
      setRow('Varjojen päivitystiheys','shRate',[['fast','Nopea'],['normal','Normaali'],['slow','Hidas']],'hidas = kevyempi, varjot liikkuvat nykien')+
      setRow('Automaattinen varjojen laatu','autoQ',null,'laskee varjojen laatua jos peli nykii'+autoN())+
      setRow('Tulien ja soihtujen varjot','ptShadow',null,'pimeällä')+
      setRow('Tulien varjojen tarkkuus','ptRes',[[256,'Matala (256)'],[384,'Normaali (384)'],...(phMem()?[[+SET.ptRes===1024?1024:768,'Korkea (512)']]:[[768,'Korkea (768)'],[1024,'Ultra (1024)']])])+
      sub('Kevennykset')+
      setRow('Kaukainen maasto kevennetty','terrLod',null,'yli 100 m päässä maasto piirretään 8 m lohkoina (sumu peittää eron)')+
      setRow('Staattisten kohteiden yhdistäminen','mergeSt',null,'kivet, rauniot ja linnakkeet yhdistetään – vähemmän piirtokutsuja, ulkoasu sama')+
      setRow('Auringon varjot harvemmin paikallaan','shFar',null,'kun et liiku, auringon varjot päivittyvät joka 4. kuva (liikkeessä joka kuva)')+
      setRow('Kaukaiset puut kevyemmin','treeLod',[[0,'Pois'],[140,'Vain hyvin kaukana (140 m)'],[120,'Kaukana (120 m)'],[100,'Normaali kaukana (100 m)'],[80,'Normaali (80 m)'],[70,'Lähempänä (70 m)'],[60,'Lähellä (60 m)']],'koivut, männyt ja aarnipuut ilman ohuita oksia ja rungon taivutusjakoja – muoto ja värit samat'+mdN())+
      setRow('Varjojen optimointi','shOpt',null,'varjoon piirretään vain varjoalueen puut ja kivet (ei koko ruutuja); maaston taakse jäävien varjot pois – ulkoasu sama')+
      setRow('Yksinkertaiset varjot alkaen','shLod',[[0,'Pois (kaikki tarkat)'],[90,'Kaukana (90 m)'],[70,'70 m'],[55,'55 m'],[45,'45 m'],[40,'Normaali (40 m)'],[30,'30 m'],[25,'Lähellä (25 m)']],'kauempana puiden varjot yksinkertaisemmista malleista')+
      sub('Alkukuva ja valikko')+
      setRow('Käytä 2D-pilviä intron alussa','intro2d',null,'uuden maailman alussa kevyt 2D-pilviverho 3D-pilvien sijaan')+
      setRow('Intron usva ja pilvikerrokset pois','introPlain',null,'ei pilvimattoa piirtorajan päällä, ei usvakerroksia syöksyssä eikä rajan sumua – yksinkertaisin ja kevein intro')+
      sec('Vesi',xRow('Realistinen vesi','waterHQ',null,'heijastukset, väreily, läpinäkyvyys ja vaahto')+
      xRow('Mega-aallot','waterMega',null,'tiheä vesiverkko, tarkimmat aallot lähellä','red')+
      xRow('Aallot iskevät rantaan','shoreSpray',null,'isot aallot heittävät vesipisaroita rannalla')+
      xRow('Pehmeä rantaveden väri','waterSmooth',null,'väri vaihtuu rannasta syvään liukuen eikä portaittain'))+
      sec('Varjot',ultraShRow()+
      xRow('Terävät soihtuvarjot','torchSharp',null,'soihdun varjot tarkat ja päivittyvät joka kuva, kantama 7 m','red'))+
      sec('Maasto ja pinnat',xRow('Maaston väritys tarkemmaksi','terrFineX',[['0','Esiasetuksen mukaan'],['4','4×',''],['8','8×','red']],'8× poikkeaa pelin tyylistä ja kysyy varmistuksen; lasketaan taustalla'))+
      sec('Hiukkaset ja usva',xRow('Ultra-savut','smokeUltra',null,'porttien, raunioiden ja kummun usva täytenä määränä jo 60 m päästä','red'))+
      sec('Automaattinen säätö',xRow('Sammuta kaikki automaattiset grafiikkasäädöt','noAuto',null,'peli ei muuta grafiikkaa koskaan itse, ei edes nykiessä – vain sinun valintasi'));}
const gfxReset='<div class="row" style="margin-top:10px"><button class="btn" id="bPageReset">Palauta kaikki grafiikka-asetukset</button></div>';
function openSettings(tab){if(tab==='shadow'||tab==='mgfx')tab='gfx';sfClear();if(tab)setTab=tab;$('#settings').hidden=false;renderSettings();if(tab)setTop();}
/* v4.90 HAKU KAIKISTA ASETUKSISTA (kenttä valikon yläreunassa, #setFind): luettelo kootaan sivuilta itseltään, joten uusi rivi löytyy ilman lisäyksiä. Osuma vie suoraan
   riville: oikea sivu, osio auki, rivi keskelle ja hetkeksi korostettuna. SET_KW = asiat, jotka eivät ole rivejä, ja arkisanat. */
const SET_KW=[['gfx','Laatu','#presetBox','esiasetus nopeus lagi nykii hidas sujuva low medium high ultra grafiikka'],['gfx','Ulkoasu: Mega ja Giga','.mgLv','grafiikka tarkat mallit kaunis hieno'],['gfx','Sujuvuus','.smo','lagi nykii fps hidas automaattinen kevennys'],
  ['prof','Asetusprofiilit','#profName','tallenna asetukset profiili'],['save','Varmuuskopio ja siirto','#setBody','tallennus koodi tiedosto kopio maailma']];
const SFI={L:null,t:'',r:[]},SF_MAX=14;
const sfTitle=r=>{const l=(r.querySelector('label,.kn')||r.querySelector('b')||r).cloneNode(true);for(const x of l.querySelectorAll('.pf,.rst,.note,.chgTag,.ultraBang,.cIco'))x.remove();return l.textContent.replace(/^[– ]+/,'').trim();};
const sfVal=r=>{const e=r.querySelector('.seg .sel,.uo.sel,.stV,.tgl span,.kbtn');if(e)return e.textContent.trim();const q=r.querySelector('select');return q&&q.selectedOptions[0]?q.selectedOptions[0].textContent.split(' · ')[0]:'';};
function sfIndex(){const B=$('#setBody'),t0=setTab,q0=SETF.q,L=[];SETF.q='';
  try{for(const [id,nm] of SET_TABS){if(id==='keys'&&typeof MOB!=='undefined'&&MOB.on||id==='save')continue;setTab=id;renderSettings0();
    for(const r of B.querySelectorAll('.setRow:not(.tg3),.tgC,.fxRow,.keyRow')){const t=sfTitle(r);if(!t||r.querySelector('.fixed'))continue;const d=r.closest('[data-fo],[data-sf],[data-ms]'),n=r.querySelector('.note'),h=d&&d.querySelector('.mgSecB b,.gStepB b');
      L.push({p:id,t,n:n?n.textContent:'',s:h?h.textContent:'',v:sfVal(r),f:d?[d.dataset.fo||d.dataset.sf,d.dataset.ms]:null});}}
    for(const [p,t,q,n] of SET_KW)L.push({p,t,n,s:'',v:'',q});}finally{setTab=t0;SETF.q=q0;}
  return SFI.L=L;}
function sfClear(){const e=$('#setFind');if(e)e.value='';SFI.t='';SFI.L=null;}
/* nimen alku > nimi > osio > selitys */
function sfFind(q){const W=q.toLowerCase().split(/\s+/).filter(Boolean),out=[];for(const x of SFI.L||sfIndex()){const t=x.t.toLowerCase(),a=(x.s+' '+(SET_TABS.find(y=>y[0]===x.p)||[])[1]).toLowerCase(),n=x.n.toLowerCase();let k=0;for(const w of W){const p=t.startsWith(w)?4:t.includes(w)?3:a.includes(w)?2:n.includes(w)?1:0;if(!p){k=0;break;}k+=p;}if(k)out.push([k+(x.q?.5:0),x]);}
  return out.sort((a,b)=>b[0]-a[0]).slice(0,SF_MAX).map(x=>x[1]);}
function sfGo(x){sfClear();const e=$('#setFind');if(e)e.blur();if(x.f){if(x.f[0])SETF.open[x.f[0]]=true;if(x.f[1]&&typeof MGM!=='undefined')MGM.open[x.f[1]]=true;}SETF.q='';openSettings(x.p);const B=$('#setBody');
  const r=x.q?B.querySelector(x.q)||B:[...B.querySelectorAll('.setRow:not(.tg3),.tgC,.fxRow,.keyRow')].find(r=>sfTitle(r)===x.t);if(!r||r===B||r===$('#setBody'))return;r.scrollIntoView({block:'center'});r.classList.add('sfHit');setTimeout(()=>r.classList.remove('sfHit'),1800);}
function sfRender(){const e=$('#setFind'),q=e.value.trim();if(!q){if(SFI.t){SFI.t='';SFI.L=null;renderSettings();}return;}const f=!SFI.t;SFI.t=q;if(f)SFI.L=null;const R=SFI.r=sfFind(q),B=$('#setBody');for(const x of $('#setTabs').children)x.classList.remove('on');
  B.innerHTML=`<div class="sfR">${R.map((x,i)=>`<button type="button" class="sfB" data-i="${i}"><b>${esc(x.t)}</b><em>${esc(x.v)}</em><span>${esc((SET_TABS.find(y=>y[0]===x.p)||[])[1]||'')}${x.s?' › '+esc(x.s):''}</span></button>`).join('')||'<p class="note keep">Haulla ei löytynyt mitään. Kokeile lyhyempää sanaa, esim. varjo, ääni tai hiiri.</p>'}</div>`;
  for(const b of B.querySelectorAll('.sfB'))b.onclick=()=>sfGo(R[+b.dataset.i]);if(f)setTop();}
{const e=$('#setFind');if(e){e.oninput=sfRender;e.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter'&&SFI.r.length&&e.value.trim())sfGo(SFI.r[0]);else if(ev.key==='Escape'&&e.value){ev.preventDefault();e.value='';sfRender();}};}}
/* sivun vaihto alkaa aina ylhäältä */
function setTop(){for(let e=$('#setBody');e&&e!==document.body;e=e.parentElement)if(e.scrollTop)e.scrollTop=0;}
/* v2.63 silmäpainike: vain grafiikkasivuilla (SEE_TABS); päällä #menu.seeThru = ei taustaa (peli tai päävalikossa 3D-maailma näkyy läpi).
   Poistuu, kun vaihdetaan muulle sivulle tai suljetaan asetukset. */
const SEE_TABS=['gfx','xgfx'];let seeThru=false;
function seeThruSet(on){seeThru=!!on;const M=$('#menu'),b=$('#bSeeThru');if(M)M.classList.toggle('seeThru',seeThru);if(b){b.classList.toggle('on',seeThru);b.setAttribute('aria-pressed',String(seeThru));
  b.title=seeThru?'Näytä valikon tausta':'Läpinäkyvä valikko: katso grafiikkamuutokset valikon läpi';const tp=b.querySelector('.seTip');if(tp)tp.textContent=seeThru?'Tausta takaisin':'Läpinäkyvä';}}
// Käytettävissä vain, kun peli on käynnissä valikon takana (tauko); muuten painike näkyy harmaana (ei käytettävissä).
const seeThruOk=()=>typeof started!=='undefined'&&!!started&&typeof state!=='undefined'&&state==='paused';
function seeThruSync(){const M=$('#menu'),b=$('#bSeeThru');const vis=!!(M&&!M.hidden&&M.dataset.view==='settings'&&SEE_TABS.includes(setTab)),ok=vis&&seeThruOk();
  if(b){b.hidden=!vis;if(b.disabled===ok){b.disabled=!ok;b.classList.toggle('dis',!ok);const tp=b.querySelector('.seTip');if(!ok){b.title='Läpinäkyvä valikko – käytettävissä vain pelin aikana (peli taustalla)';if(tp)tp.textContent='Vain pelin aikana';}else seeThruSet(seeThru);}}
  if(!ok&&seeThru)seeThruSet(false);}
function renderSettings(){renderSettings0();{const e=$('#setFind');if(e){e.hidden=setTab==='xgfx';if(e.value&&!SFI.t)e.value='';}}catHeads($('#setBody'));{const e=$('#setVer');if(e)e.textContent=`Hiidenmaa Online ${window.HVB} · versio ${window.HV} · moninpeli ${window.HVM}`;}}   /* v4.65 otsikoiden symbolit (caticons.js) */
function renderSettings0(){const t=$('#setTabs');t.innerHTML='';
  if(setTab==='keys'&&typeof MOB!=='undefined'&&MOB.on)setTab='ctl';   // v3.49 puhelimessa ei näppäimistöä
  for(const [id,nm] of SET_TABS){if(id==='xgfx'||id==='keys'&&typeof MOB!=='undefined'&&MOB.on)continue;const b=document.createElement('button');b.className='tab'+(id===(setTab==='xgfx'?'gfx':setTab)?' on':'');b.innerHTML=catLbl(nm,id);b.onclick=()=>{sfClear();setTab=id;renderSettings();setTop();};t.appendChild(b);}   /* v4.90 Tarkat säädöt = Grafiikan alasivu, ei omaa välilehteä */
  const body=$('#setBody');
  if(setTab==='keys'){
    const cats=[...new Set(ACTIONS.map(a=>a[2]))];
    body.innerHTML='<p class="note">Napsauta näppäintä vaihtaaksesi sen. Vaihto kysyy vahvistuksen, eikä varattua tai jo käytössä olevaa näppäintä voi valita.</p><div class="keysGrid">'+
      cats.map(c=>`<div class="keyCat"><h3>${c}</h3>${ACTIONS.filter(a=>a[2]===c).map(a=>`<div class="keyRow"><span class="kn">${a[1]}</span><button class="kb kbtn${BIND[a[0]]!==BIND_DEF[a[0]]?' chg':''}" data-a="${a[0]}">${keyLabel(BIND[a[0]])}</button></div>`).join('')}</div>`).join('')+
      `<div class="keyCat"><h3>Kiinteät</h3>${[['Hiiren vasen','isku / jännitä ja ammu jousella / rakenna / lapio: kaiva, kuokka: nosta maata'],['Hiiren oikea','torju kilvellä / rakennusvalikko (vasara) / lapio: polku, kuokka: palauta maasto'],['1–8','valitse pikapaikka (ruoka syödään)'],['Hiiren rulla','zoom tai pikapaikat (Ohjaus)'],
        ['Shift + R','rakennuksen asento / kaltevuus'],['Q / Shift + Q (repussa)','pudota hiiren alla oleva tai valittu esine / koko pino'],['I','reppu (myös '+keyLabel(BIND.inv)+')'],
        ['Enter','herää uudelleen kaaduttua / lopeta kirjoitus hakukentässä'],['Mikä tahansa','ohita maailman alkulento ja avausotsikko'],['Esc','vapauttaa hiiren (selain); valikko: P'],...(DEV?[['V (DEV)','10× nopeus pohjassa'],['Ä (DEV)','DEV-valikko']]:[])].map(([k,d])=>`<div class="keyRow"><span class="kb fixed">${k}</span><span>${d}</span></div>`).join('')}</div></div>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="bAllKeys">Näytä kaikki toiminnot</button><button class="btn" id="bKeysReset">Palauta oletusnäppäimet</button></div>`;
    body.querySelectorAll('.kbtn').forEach(b=>b.onclick=()=>startCapture(b.dataset.a));
    $('#bAllKeys').onclick=showAllKeys;
    $('#bKeysReset').onclick=()=>keyDialog('Palautetaanko kaikki näppäimet oletuksiin?',[['Palauta',()=>{Object.assign(BIND,BIND_DEF);saveBinds();renderSettings();}],['Peruuta',null]]);
  }else if(setTab==='gfx'){   /* v4.83 neljä kohtaa: Laatu, Ulkoasu, Sujuvuus, Säädä itse. Loput Tarkat säädöt -sivulla */
    const N=SPN=presetNear(),pi=N.i,ch=N.ch.length;
    try{body.innerHTML=`${gStep(1,'Laatu','yksi säädin säätää lähes kaiken')}<div class="presetBox pv${pi}" id="presetBox"><canvas class="pvFx"></canvas><div class="presetHead"><b id="presetD">${presetTxt(pi)}</b><span id="presetName" class="${ch?'custom':''}">${PRESET_N[pi]}${ch?` + ${ch} omaa`:''}</span></div>
      ${sldHTML('sPreset',0,7,1,pi)}<div class="presetTicks">${PRESET_N.map((n,i)=>`<span class="${i===pi?'on':''}${i===3?' def':''}" style="left:${i/7*100}%">${n}</span>`).join('')}</div>${presetChgHTML(N)}${lookHTML()}${loadHTML()}</div>
    ${gStep(2,'Ulkoasu','miltä maailma näyttää')}${megaHTML()}${mgmSecHTML(mgmSecs()[0])}<div class="setGrid setTop">${animRow()}</div>
    ${gStep(3,'Sujuvuus','mitä peli tekee, jos se nykii')}${smoHTML()}${mgmLvl()?mgOptHTML():''}<div class="setGrid setTop">${fpsRow()}</div>
    ${gStepFold(4,'Säädä itse','tarkkuus, näkyvyys, varjot ja ruoho','main',`<p class="note">Vasen on aina kevyin, oikea hienoin. Viiva radalla on laadun ${PRESET_N[pi]} arvo.</p><div class="setGrid setMain">${gfxMainRows()}</div>${pfLegend()}
    <button type="button" class="mgLink" id="bFine"><b>Tarkat säädöt</b><span>vesi, valo, varjot, hiukkaset, Gigan osat ja muut yksityiskohdat</span><i class="mgArr"></i></button>`+gfxReset)}
    <p class="note setAuto">Muutokset tulevat voimaan heti ja tallentuvat itsestään.</p>`;}finally{SPN=null;}
    bindSet(SET_TOP);foldBind(body);stepBind();smoBind(body);megaBind(body);gfxOver();$('#bPageReset').onclick=()=>resetPage('gfx');$('#bFine').onclick=()=>openSettings('xgfx');if($('#bPreBack'))$('#bPreBack').onclick=()=>{presetPick(pi);renderSettings();};if($('#bLookBack'))$('#bLookBack').onclick=()=>{lookBack();renderSettings();};
    bindSld('sPreset',i=>{loadPeek(PRESETS[i]);$('#presetName').textContent=PRESET_N[i];$('#presetName').className='';$('#presetD').textContent=presetTxt(i);pvTheme(i);},i=>{presetPick(i);renderSettings();if(+i===7)mSnd('esiasetus','ultra');});pvFxStart();
  }else if(setTab==='xgfx'){
    /* v4.81 TARKAT SÄÄDÖT: kaikki muut grafiikan rivit osioissa. v2.20: SET_PAGES.xgfx = raskaat lisät, jotka ovat pois kaikissa esiasetuksissa. Violetti = vaativa, punainen = raskain. */
    SPN=presetNear();try{body.innerHTML=`<div class="subH"><button type="button" class="btn" id="bFineBack">‹ Grafiikka</button><b>Tarkat säädöt</b><span class="note">Näitä ei tarvitse säätää: Laatu valitsee ne puolestasi.</span></div>
      <input id="setQ" class="search" type="text" maxlength="30" placeholder="Etsi täältä, esim. varjo tai vesi" autocomplete="off">${loadHTML()}<div class="setFolds" id="setFolds"></div><p class="note" id="setNone" hidden>Haulla ei löytynyt asetuksia.</p>
      ${pfLegend()}<div class="xAll"><b>Kaikki kerralla</b><div><span>Raskaat lisät (vesi, varjot, savut)</span><button class="btn" id="bXMin">Pois</button><button class="btn red" id="bXMax">Raskaimmilleen</button></div><div><span>Giga ja kuvaefektit</span><button class="btn" data-ba="0">Pois</button><button class="btn red" data-ba="1"${MG2?'':' disabled'}>Kaikki päälle</button></div></div>`+gfxReset;$('#bFineBack').onclick=()=>openSettings('gfx');
    setFold($('#setFolds'),gfxRows());$('#setFolds').insertAdjacentHTML('beforeend',mgmSecs().slice(1).filter(x=>mgmLvl()>=x[2]).map(mgmSecHTML).join(''));setGroups($('#setFolds'));}finally{SPN=null;}
    bindSet(SET_PAGES.gfx);megaBind(body);gfxOver();$('#bPageReset').onclick=()=>resetPage('gfx');{const e=$('#setQ');e.value=SETF.q;e.oninput=()=>{SETF.q=e.value;setFind(body);};if(SETF.q)setFind(body);}
    if(NOPT.on)body.querySelectorAll('[data-xk],[data-ush]').forEach(b=>{const k=b.dataset.ush?'shUltra':b.dataset.xk;if(k in NOPT_OV){b.disabled=true;b.closest('.setRow').classList.add('ovr');}});
    $('#bXMin').onclick=()=>xgfxAll(false);$('#bXMax').onclick=()=>xgfxAll(true);   // v3.08
    body.querySelectorAll('[data-ush]').forEach(b=>b.onclick=()=>{SET.shUltra=b.dataset.ush;saveSet();applyGfx();renderSettings();});
    body.querySelectorAll('[data-xk]').forEach(b=>b.onclick=()=>{const k=b.dataset.xk,v=b.dataset.xv,go=()=>{SET[k]=v==='true'?true:v==='false'?false:v;saveSet();applyGfx();renderSettings();};
      if(k==='terrFineX'&&v==='8'&&String(SET.terrFineX)!=='8')keyDialog('Maaston väritys 8× – oletko varma?',[['Vahvista',go],['Peruuta',null]],'Näin tarkka värivaihtelu ei ole pelin low poly -teeman mukainen ulkonäkö. Voit palauttaa asetuksen milloin tahansa.');
      else go();});   // v2.65 8× kysyy varmistuksen
  }else if(setTab==='prof'){
    const P0=loadProfiles(),names=Object.keys(P0);
    body.innerHTML=`<p class="note">Profiili tallentaa kaikki asetukset: grafiikan, ohjauksen, äänet ja näppäimet. Valitse nimi ja tallenna – profiiliin voi palata myöhemmin. Ulkoasun taso (Mega ja Giga) vaihtuu vain Grafiikka-sivun korteista.</p>
      <div class="row"><input id="profName" class="search" style="max-width:260px" maxlength="32" placeholder="Profiilin nimi (esim. Kannettava)"><button class="btn pri" id="bProfSave">Tallenna nykyiset asetukset</button></div>
      <div id="profList">${names.length?names.map(n=>`<div class="profRow"><b>${esc(n)}</b><span class="note">${esc(P0[n].at||'')}${P0[n].set&&presetOf(P0[n].set)?' · '+presetOf(P0[n].set):''}</span><button class="btn pri" data-use="${esc(n)}">Ota käyttöön</button><button class="btn" data-del="${esc(n)}">Poista</button></div>`).join(''):'<div class="note" style="margin-top:10px">Ei tallennettuja profiileja.</div>'}</div>`;
    if(typeof ptHTML==='function')body.insertAdjacentHTML('beforeend',ptHTML());   // v3.18 pelattu aika yhteensä (main.js)
    $('#bProfSave').onclick=()=>{const n=$('#profName').value.trim();if(!n){$('#profName').focus();return;}const doIt=()=>{const pr=loadProfiles();pr[n]={set:noptBase(),bind:Object.assign({},BIND),at:new Date().toLocaleString('fi-FI',{dateStyle:'short',timeStyle:'short'})};saveProfiles(pr);renderSettings();};
      if(P0[n])keyDialog(`Korvataanko profiili «${n}»?`,[['Vahvista',doIt],['Peruuta',null]]);else doIt();};
    body.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{const pr=loadProfiles()[b.dataset.use];if(!pr)return;noptRestore();megaKeep(()=>Object.assign(SET,pr.set));if(pr.bind)Object.assign(BIND,pr.bind);saveSet();saveBinds();applyGfx();renderSettings();});
    body.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>keyDialog(`Poistetaanko profiili «${b.dataset.del}»?`,[['Vahvista',()=>{const pr=loadProfiles();delete pr[b.dataset.del];saveProfiles(pr);renderSettings();}],['Peruuta',null]]));
  }else if(setTab==='snd'){   /* v2.53 ÄÄNET JA MUSIIKKI: säätimet 0–150 % (100 % = entinen oletus). v4.90 ylimpänä kytkimet ja viisi tavallisinta säädintä, muut avattavissa osioissa. Esimerkkiäänet säätimen alla (v4.07 käyttäjä, KORJAUKSET 161) */
    const vr=(l,k,n,eg)=>sldRow(l,'sv_'+k,k,0,1.5,.05,Math.round(SET[k]*100)+' %',`<span class="volN">${n}</span><span class="eg">esim. ${eg}</span>`);
    const tg=(l,k)=>`<div class="tgC"><label>${l}</label>${tglHTML('s_'+k,!!SET[k])}</div>`;
    body.innerHTML=`<div class="setRow tg3">${tg('Kaikki äänet','sound')+tg('Musiikki','musicOn')+tg('Ääniefektit','sfxOn')}</div><div class="setGrid">${vr('Kaikki yhteensä','volMaster','koko pelin äänet','musiikki, olennot, sade')+
        vr('Musiikki','musicVol','kaikki pelin musiikki','valikon kappale, metsä, pomotaistelu')+vr('Taustaäänet','ambVol','sää ja tunnelma','sade, tuuli, linnut, aallot')+
        vr('Eläimet ja olennot','creVol','myös pomot','suden ulvonta, karhu, kalmo')+vr('Pelaaja','plVol','liike ja työkalut','askeleet, kirves, uinti, kela')}</div>
      ${foldHTML('snd2','Lisää säätimiä','suun äänet, valikot, ilmoitukset, napit',vr('Pelaajan suun äänet','voiceVol','oman hahmon ääni','kipuhuuto, hengästys, huokaus')+vr('Valikot ja intro','uiVol','valikot ja lataus','säätimen naputus, riimut')+
        vr('Ilmoitukset','notifVol','viestit ja löydöt','uusi alue, ulottuvuus')+vr('Napit','btnVol','nappien napsahdukset','kohdistus, klikkaus'))}
      ${foldHTML('snd3','Ilmoitukset ja löydöt','mistä kuuluu tai näkyy viesti',setRow('Ilmoitusäänet','notifSnd',null,'ääni, kun ruudulle tulee viesti')+setRow('Toimintojen ilmoitukset','actMsg',null,'keräykset, valmistukset, syömiset ja XP; varoitukset, löydöt ja tavoitteet näkyvät aina')+
        setRow('Alueiden löytöäänet','biomeSnd',null,'kun uusi alue löytyy')+setRow('Ulottuvuuksien löytöäänet','realmSnd',null,'kun saavut ulottuvuuteen ensimmäistä kertaa'))}
      ${typeof MOB!=='undefined'&&MOB.on&&navigator.vibrate?foldHTML('snd4','Tärinä','lyönnit ja osumat',setRow('Tärinä pelissä','vibGame',null,'osuma, hakkuu, louhinta ja purku; isompi kaatuvasta puusta, salamasta ja pomon iskusta')+setRow('Tärinä osumista','mobHitVib',null,'kun sinuun osuu tai otat vahinkoa')):''}
      ${foldHTML('snd5','Latausnäyttö ja valikko','riimujen ääni, taustakuvien äänet',setRow('Latausnäytön ääni','ldSndM',[['all','Aina'],['later','Ei pelin käynnistyksessä'],['start','Vain pelin käynnistyksessä'],['off','Ei koskaan']],'riimujen leimahdus latausnäytön lopussa')+setRow('Päävalikon taustakuvien äänet','menuBgSnd',null,'nuotio ja sirkat, ahjon alasin, myrsky'))}`+jbHTML()+resetBtn;   // v2.59
    foldBind(body);    bindSet(SET_PAGES.snd);$('#bPageReset').onclick=()=>resetPage('snd');
    jbBind();   // v4.00 musiikkilista
    for(const k of ['volMaster','musicVol','creVol','plVol','voiceVol','uiVol','ambVol','notifVol','btnVol'])bindSld('sv_'+k,v=>{SET[k]=+v;$('#sv_'+k+'V').textContent=Math.round(SET[k]*100)+' %';if(window.__mus)window.__mus.apply();if(typeof plVolApply==='function')plVolApply();},()=>saveSet());
  }else if(setTab==='ctl'){
    /* v3.30 käyttäjä ("missä nimen päättäminen"): Seikkailija-osio sivun ylimpänä ja aina näkyvissä – myös päävalikossa (oletusnimi uusille maailmoille, pNameDef) */
    /* v4.90 näkyvissä vain tavalliset: nimi ja hahmo, kääntyminen ja kamera, tekstien koko. Harvoin tarvittavat kolmessa avattavassa osiossa. */
    const mb=typeof MOB!=='undefined'&&MOB.on,nm0=started?pName():pNameDef();
    body.innerHTML=`<h4 class="setSub">Seikkailija</h4><div class="setGrid">${row('Seikkailijan nimi',`<span class="ctl2"><button class="btn sm" id="s_angler">${nm0?esc(nm0)+' – vaihda':'Aseta nimi'}</button> <button class="btn sm" id="s_anglerDel"${nm0?'':' hidden'}>Pyyhi</button></span>`,started?'nimesi tässä maailmassa, myös palkintolaatoissa':'oletusnimi kaikille maailmoille, myös palkintolaatoissa')}${typeof lookOpen==='function'?row('Hahmo ja väri','<button class="btn sm" id="s_look">Muokkaa hahmoa</button>','väri näkyy moninpelissä kartalla, nimikyltissä ja chatissa'):''}</div>
      <h4 class="setSub">Ohjaus</h4><div class="setGrid">${sldRow('Kääntymisen herkkyys','sSens','sens',.2,3,.05,(+SET.sens).toFixed(2)+'×',mb?'kuinka nopeasti sormi kääntää katsetta':'kuinka nopeasti hiiri kääntää katsetta')+
      sldRow('Kameran etäisyys','sZoom','zoom',2.2,10,.1,(+SET.zoom).toFixed(1)+' m','kuinka kaukaa hahmoa katsotaan')+
      setRow('Käännä pystysuunta','invY',null,mb?'sormi ylös katsoo alas':'hiiri ylös katsoo alas')+
      (mb?setRow('Napautus kohteeseen','mobTap',null,'lyhyt napautus kääntää kohteeseen ja käyttää sitä tai lyö'):setRow('Hiiren rulla vaihtaa pikapaikkaa','wheelHotbar',null,'zoomin sijaan; vasen klikkaus syö, juo tai pukee valitun'))}</div>
      <h4 class="setSub">Tekstien koko</h4><div class="setGrid">${sldRow('Pelinäkymän koko','sHud','hudScale',.6,1.5,.05,Math.round(SET.hudScale*100)+' %','palkit, pikapaikat, kartta, tehtävä ja tähtäin')+   /* v2.99 */
      sldRow('Chatin ja ilmoitusten koko','sChat','chatScale',.6,1.6,.05,Math.round(SET.chatScale*100)+' %','')}</div>
      ${foldHTML('ctl1','Ohjeet ja vihjeet','opastus, näppäinvihjeet, E-kehotteet',setRow('Opastus seuraavassa uudessa maailmassa','tutNext',null,'näppäinopastus ja kertavinkit seuraavan uuden maailman alkuun')+
        setRow('1. Ohjetekstit','helpTxt',null,'valikkojen selitysrivit ja ruudun yläreunan kertavinkit')+
        setRow('2. Näppäinvihjeet','keyHints',null,'rakentamisen, jousen ja paneelien näppäinohjeet (piilottaa myös 1.)')+
        setRow('3. Kaikki toimintovihjeet','actHints',null,'E-kehotteet: Avaa ovi, Istuta … Kaikki pitää muistaa itse (piilottaa myös 1. ja 2.)')+
        setRow('Näytä valikon nappien ohjeet aina','alwaysBtnHints',null,'muuten selitys näkyy, kunnes olet käyttänyt nappia kerran'))}
      ${foldHTML('ctl2','Laite ja valikko',mb?'kosketusohjaus, koko näyttö, kääntö':'kosketusohjaus, osoitin, valikon animaatiot',setRow('Mobiiliversio (kosketusohjaus)','mobile',[['auto','Automaattinen'],['on','Päällä'],['off','Pois']],'joystick ja napit näytölle; automaattinen tunnistaa puhelimen itse')+
        (mb?setRow('iPhone-sovitus','mobIos',[['auto','Automaattinen'],['on','Päällä'],['off','Pois']],'lovi, Dynamic Island ja kotipalkki huomioidaan'):'')+
        (mb&&window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'?setRow('Liikeanturi (180° kääntö)','mobMotion',null,'näkymä kääntyy, kun käännät puhelimen ympäri. Pois = lupaa ei kysytä'):'')+
        (mb&&!MOB.ios?setRow('Koko näyttö pelissä','mobFs',null,'koko näyttö ja vaaka-asento ensimmäisestä kosketuksesta'):'')+
        (mb?'':sldRow('Osoittimen herkkyys pelin paneeleissa','sCur','curSens',.3,3,.05,(+SET.curSens).toFixed(2)+'×','reppu, rakentaminen ja kartta; päävalikossa toimii tietokoneen oma osoitin'))+   /* v3.49 hiiren rivit pois mobiilista */
        setRow('Valikon animaatiot myös pelin aikana','menuAnimKeep',null,'muuten ne pysähtyvät pelissä (kevyempi)'))}
      ${foldHTML('ctl3','Kehittäjille','testityökalut, vanha lataustapa',row('Kehittäjätyökalut (DEV)',tglHTML('s_devOn',DEV),DEV?'DEV-valikko (Ä), 10× nopeus (V), kaikki ohjeet auki. Vaihto lataa sivun uudelleen, peli tallennetaan':'testityökalut. Vaihto lataa sivun uudelleen, peli tallennetaan')+
        row('Vanha maailman lataus (v3.09)',tglHTML('s_oldLoad',!!SET.oldLoad),'intro lataa maailman näkyvästi. Vain vertailuun; vaihto lataa pelin uudelleen, peli tallennetaan'),' proSec')}`+resetBtn;   /* v1.82; v3.10 vanha lataus */
    foldBind(body);    bindSet(SET_PAGES.ctl);$('#bPageReset').onclick=()=>resetPage('ctl');hintRowsBind();
    {const b=$('#s_look');if(b)b.onclick=lookOpen;}{const an=$('#s_angler'),ad=$('#s_anglerDel'),nm=()=>started?pName():pNameDef();if(an)an.onclick=()=>anglerAsk(()=>{an.textContent=nm()+' – vaihda';if(ad)ad.hidden=false;},nm(),!started);   // v3.29 seikkailijan nimi
      if(ad)ad.onclick=()=>{if(started)pNameClear();else pNameDef('');if(an)an.textContent='Aseta nimi';ad.hidden=true;};}   // v3.30 käyttäjä: nimen voi pyyhkiä pois
    $('#s_oldLoad').onclick=()=>{const go=()=>{try{if(started&&!P.dead)saveGame(true);}catch(e){}SET.oldLoad=!SET.oldLoad;saveSet();location.reload();};   // v3.10
      keyDialog(SET.oldLoad?'Palataanko uuteen maailman lataukseen?':'Otetaanko vanha maailman lataus (v3.09) käyttöön?',[['Vahvista',go],['Peruuta',null]],'Peli tallennetaan ja ladataan uudelleen.');};
    $('#s_devOn').onclick=()=>{if(typeof NET!=='undefined'&&NET.mode==='guest'){keyDialog('DEV-tilan antaa isäntä.',[['OK',null]],'Vieraana DEV-tila on käytössä vain, kun isäntä antaa sen kaikille (isännän DEV-valikko). Oma asetuksesi palaa, kun poistut pelistä.');return;}   /* v4.49 */
      const go=()=>{try{if(started&&!P.dead)saveGame(true);localStorage.setItem('hmo_devon',DEV?'0':'1');}catch(e){}location.reload();};
      if(DEV){keyDialog('Poistetaanko kehittäjätyökalut käytöstä?',[['Poista käytöstä',go],['Peruuta',null]],'Sivu ladataan uudelleen.');return;}
      devPwDialog(go);};
    bindSld('sChat',v=>{SET.chatScale=+v;$('#sChatV').textContent=Math.round(SET.chatScale*100)+' %';hudScaleApply();},()=>saveSet());   // v2.99
    bindSld('sHud',v=>{SET.hudScale=+v;$('#sHudV').textContent=Math.round(SET.hudScale*100)+' %'+(hudK()<SET.hudScale-.001?` (näytöllä ${Math.round(hudK()*100)} %)`:'');hudScaleApply();},()=>saveSet());   // v2.63
    bindSld('sZoom',v=>{SET.zoom=+v;$('#sZoomV').textContent=SET.zoom.toFixed(1)+' m';camDist=SET.zoom;},()=>saveSet());
    bindSld('sSens',v=>{SET.sens=+v;$('#sSensV').textContent=SET.sens.toFixed(2)+'×';},()=>saveSet());bindSld('sCur',v=>{SET.curSens=+v;$('#sCurV').textContent=SET.curSens.toFixed(2)+'×';},()=>saveSet());
  }else{
    body.innerHTML=saveIOHtml();   /* v4.61 varmuuskopio (save.js) */
    wireSaveIO();
  }
}
// Näppäimen vaihto: 1) paina uusi näppäin, 2) vahvista pienessä ikkunassa
/* v1.75: "Näytä kaikki toiminnot" – ponnahdusikkuna, jossa kaikki näppäimiin ja hiireen liitetyt toiminnot tilanteittain. Näytetään
   oletusnäppäimet; jos pelaaja on vaihtanut näppäimen, perässä "nyt: X". Rivi: [toiminnon id tai null, oletusnäppäin, kuvaus]. */
const ALL_KEYS=[
  ['Pelatessa',[['fwd',0,'liiku eteen'],['back',0,'liiku taakse (tikkailla alas)'],['left',0,'liiku vasemmalle'],['right',0,'liiku oikealle'],['run',0,'juokse (pohjassa, kuluttaa kestävyyttä; ylikuormassa ei voi juosta)'],['jump',0,'hyppää · tikkailla ylös · uidessa vedolla pintaan (kuluttaa kestävyyttä)'],
    ['crouch',0,'kyykky / hiipiminen (jousella kyykyssä tarkka tähtäin)'],['interact',0,'poimi, avaa, puhu, nuku, istu, käytä'],[null,'Hiiren vasen','isku; jousella pidä pohjassa = jännitä, päästä = ammu'],
    [null,'Hiiren oikea','torju kilvellä (pohjassa) · lapio ja kuokka: ks. alla'],[null,'1–8','valitse pikapaikka; ruoka syödään, varuste otetaan käteen'],[null,'Hiiren rulla','kameran zoom (tai pikapaikat, Asetukset › Ohjaus – silloin hiiren vasen syö, juo tai pukee valitun)'],
    ['up',0,'pudota valitusta pikapaikasta 1 (Shift = koko pino)'],['remove',0,'pura katsottu rakennusosa (jousta jännittäessä: tähtäimen vilkkuminen päälle/pois)'],['repair',0,'vasara kädessä: korjaa katsottu rakennusosa; muuten tarkastele oikean käden esinettä (pyörittely)'],
    ['hud',0,'tehtävä ja tavoite näkyviin / piiloon'],['minizoom',0,'minikartan zoom'],[null,'Esc','vapauttaa hiiren (selain) – käytä mieluummin P:tä']]],
  ['Rakentaessa (vasara kädessä)',[['build',0,'rakennusvalikko'],[null,'Hiiren vasen','aseta rakennusosa'],[null,'Hiiren oikea','rakennusvalikko'],['rot',0,'käännä osaa'],[null,'Shift + R','osan asento / kaltevuus'],
    ['snap',0,'kohdistus: reuna → jatko → ruudukko → puoli → 1 m → 3D → vapaa'],['vsnap',0,'pystykohdistus'],['up',0,'nosta haamua'],['down',0,'laske haamua'],['remove',0,'pura'],['repair',0,'korjaa'],[null,'I','rakennusvalikossa: lukitse osan tietoikkuna (hiiri osan päällä)']]],
  ['Kalastaessa (vapa kädessä)',[[null,'Hiiren vasen','heitä (kelavavalla pidä pohjassa = voima, päästä = heitä) · tärpissä = vastaisku · ilman tärppiä = nosta siima · rannalla kala käteen'],
    [null,'Hiiren vasen (pohjassa)','kela: kelaa viehe tai koukussa oleva kala rantaan (kalan syöksyessä älä kävele)'],['back',0,'onki: kala koukussa – kävele taaksepäin; oranssi ‖ = pysähdy ja odota'],['interact',0,'kiinnitä mato koukkuun · solmi uusi siima repusta']]],
  ['Lapio ja kuokka',[[null,'Hiiren vasen','lapio: kaiva · kuokka: nosta maata'],[null,'Hiiren oikea','lapio: tee polku · kuokka: palauta maasto']]],
  ['Valikot ja paneelit',[['menu',0,'päävalikko / sulje avoin paneeli'],['inv',0,'reppu ja valmistus'],[null,'I','reppu (vaihtoehto)'],['map',0,'kartta'],['book',0,'kalastajan kirja (jos sinulla on kirja)'],[null,'← → / A D','kalastajan kirjassa: käännä sivua'],['prog',0,'taso, saavutukset, tavoitteet'],['log',0,'viimeiset ilmoitukset'],['chat',0,'chat moninpelissä (Enter lähettää, Esc sulkee)'],['plist',0,'pelaajalista moninpelissä (pidä pohjassa): taso, terveys, missä, yhteyden viive'],
    ['interact',0,'sulje avoin paneeli']]],
  ['Repussa ja arkussa',[[null,'Hiiren vasen','valitse / siirrä esine toiseen ruutuun, raahaa'],[null,'Hiiren oikea','ota puolet pinosta'],[null,'Shift + hiiren oikea','kohderuudussa: slider – valitse siirrettävä määrä (1–9 siirtää heti, napsautus ohi puolittaa)'],[null,'Q / Shift + Q','pudota hiiren alla oleva tai valittu esine (Shift = koko pino)'],[null,'Nuolet / Enter','siirtoslider: säädä määrää / vahvista'],
    [null,'Kirjoita','haku (valmistus- ja rakennusvalikko)'],[null,'Enter (haussa)','valmista ensimmäinen osuma / lopeta kirjoitus'],[null,'Nuolinäppäimet','sliderissa: muuta siirrettävää määrää'],[null,'Esc (haussa)','tyhjennä haku'],[null,'Shift (pohjassa)','esineen lisätiedot vihjeessä']]],
  ['Päävalikossa',[[null,'P / Esc','takaisin päänäkymään'],[null,'Enter','vahvista maailman nimi']]],
  ['Erikoistilanteet',[[null,'Enter','herää uudelleen kaaduttua'],[null,'Mikä tahansa','ohita uuden maailman alkulento / avausotsikko (ei ensikäynnin esittelyä)'],[null,'Enter','opastus: jatka seuraavaan korttiin']]],
];
function showAllKeys(){let d=$('#allKeys');if(!d){d=document.createElement('div');d.id='allKeys';d.className='dlg';document.body.appendChild(d);d.onclick=e=>{if(e.target===d)d.hidden=true;};}
  const row=([a,k,t])=>{const def=a?keyLabel(BIND_DEF[a]):k,now=a&&BIND[a]!==BIND_DEF[a]?`<small class="now">nyt: ${keyLabel(BIND[a])}</small>`:'';return `<div class="akRow"><span class="kb fixed">${def}</span><span>${t}${now}</span></div>`;};
  d.innerHTML=`<div class="dlgBox akBox"><div class="akHead"><b>Kaikki toiminnot</b><button class="btn" id="akClose">Sulje</button></div><p class="note">Oletusnäppäimet. Jos olet vaihtanut näppäimen, nykyinen näkyy perässä.</p>
    <div class="akGrid">${ALL_KEYS.map(([h,R])=>`<div class="akCat"><h3>${h}</h3>${R.map(row).join('')}</div>`).join('')}${DEV?`<div class="akCat"><h3>DEV-tila</h3>${[[null,'V (pohjassa)','10× nopeus'],[null,'Ä','DEV-valikko'],[null,'Ö','olennot (luo 3 m eteen) ja pomot (pomohuone, portin eteen, ääriviiva)'],[null,'Å','esineet: pikavalinnat (varusteet, nuolet, pihka, avaimet, juomat) ja esinehaku'],[null,'Välilyönti ×2','lento (jos päällä DEV-valikossa): välilyönti ylös, Shift alas, Ctrl nopeammin']].map(row).join('')}</div>`:''}</div></div>`;
  catHeads(d);d.hidden=false;$('#akClose').onclick=()=>{d.hidden=true;};}
/* v2.20: Extra-grafiikan valintarivi (napit kuten erittäin tarkoissa varjoissa). opts: [arvo, teksti, luokka]; luokka '' = violetti (vaativa), 'red' = raskain. */
/* v4.77 opts puuttuu = päälle/pois-kytkin (red = raskain), muuten valintanapit */
function xRow(label,key,opts,note,red){const v=String(SET[key]),on=v!==String(SET_DEF[key]);
  return `<div class="setRow ultraRow${on?' on':''}"><label>${label}${pfDot(key)}${on?' <span class="ultraBang" title="Vaativa asetus päällä">!</span>':''}${defTagH(key)}</label><div class="ultraOpts">${!opts?`<button type="button" class="tgl${on?' on':''}${red?' red':''}" data-xk="${key}" data-xv="${SET[key]!==true}"><i></i><span>${on?'Päällä':'Pois'}</span></button>`:opts.map(([k,t,c])=>`<button class="uo${String(k)===v?' sel':''}${c?' '+c:''}" data-xk="${key}" data-xv="${k}">${t}</button>`).join('')}</div><span class="note">${note}</span></div>`;}
function ultraShRow(){const v=SET.shUltra||'off',on=v!=='off',O=[['off','Pois'],['sharp','Terävä 8192'],['soft','Terävä + pehmeät reunat'],['wide','Terävä + laaja alue']];
  return `<div class="setRow ultraRow${on?' on':''}"><label>Erittäin tarkat varjot${pfDot('shUltra')}${on?' <span class="ultraBang" title="Erittäin raskas asetus päällä">!</span>':''}${defTagH('shUltra')}</label><div class="ultraOpts">${O.map(([k,t])=>`<button class="uo${k===v?' sel':''}${k==='wide'?' red':''}" data-ush="${k}">${t}</button>`).join('')}</div><span class="note">${on?SHU[v].n+' – ohittaa alla harmaana näkyvät varjoasetukset':'ei kuulu esiasetuksiin – vain hyvin tehokkaille koneille; punainen on raskain'}</span></div>`;}
/* v2.99 käyttäjä: kehittäjätyökalujen käyttöönotto vaatii salasanan DEV_PW (ei salainen – vain vahinkokäytön esto) */
const DEV_PW='060648';   /* v4.49 käyttäjä 16.12.: 060648 (ennen 0606) */
function devPwDialog(ok){const chk=()=>{const v=($('#devPw')||{}).value||'';if(v===DEV_PW){ok();return true;}const n=$('#devPwN');if(n)n.textContent='Väärä salasana.';return false;};
  keyDialog('Otetaanko kehittäjätyökalut käyttöön?',[['Ota käyttöön',null],['Peruuta',null]],'');
  const N=$('#keyDlgN');N.innerHTML='Anna salasana (sivu ladataan uudelleen):<br><input id="devPw" type="password" inputmode="numeric" maxlength="12" autocomplete="off" style="margin-top:6px;width:9em;font:inherit;padding:4px 8px"> <span id="devPwN" class="warnTxt"></span>';
  const I=$('#devPw'),B=$('#keyDlgB').firstChild;B.onclick=()=>{if(chk())$('#keyDlg').hidden=true;};I.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){if(chk())$('#keyDlg').hidden=true;}else if(e.key==='Escape')$('#keyDlg').hidden=true;};setTimeout(()=>I.focus(),30);}
function keyDialog(text,btns,note,warn){const d=$('#keyDlg');d.hidden=false;d._at=performance.now();d.dataset.warn=warn||'';   /* v3.08 warn 1–2: punainen varoitus */if(btns.length>=2)mSnd('varmistus','varmistus');   /* v2.52 varmistuskysymys (ei näppäimen odotus) */$('#keyDlgT').textContent=text;$('#keyDlgN').textContent=note||'';
  const b=$('#keyDlgB');b.innerHTML='';for(const [t,fn] of btns){const x=document.createElement('button');x.className='btn'+(t==='Vahvista'||t==='Palauta'?' pri':'');x.textContent=t;x.onclick=()=>{d.hidden=true;capture=null;if(fn)fn();};b.appendChild(x);}}
/* v3.20 käyttäjä: Enter vahvistaa aina varmistusikkunan (ensisijainen nappi, muuten ensimmäinen); ei näppäimen sidonnassa eikä heti avautumisen jälkeen (sama painallus) */
addEventListener('keydown',e=>{const d=$('#keyDlg');if(!d||d.hidden||capture||(e.key!=='Enter'&&e.code!=='NumpadEnter')||e.repeat)return;if(performance.now()-(d._at||0)<150)return;
  const b=d.querySelector('#keyDlgB .btn.pri')||d.querySelector('#keyDlgB .btn');if(b){e.preventDefault();e.stopImmediatePropagation();b.click();}},true);
function startCapture(a){const nm=ACTIONS.find(x=>x[0]===a)[1];capture={a,code:null};keyDialog(`Paina uutta näppäintä: ${nm}`,[['Peruuta',null]],'Esc peruu. Varatut ja jo käytössä olevat näppäimet hylätään.');}
addEventListener('keydown',e=>{if(!capture||capture.code)return;e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='Escape'){$('#keyDlg').hidden=true;capture=null;return;}
  const a=capture.a,v=validateKey(a,e.code),nm=ACTIONS.find(x=>x[0]===a)[1];
  if(!v.ok){$('#keyDlgN').textContent=v.msg;return;}
  capture.code=e.code;keyDialog(`Vaihdetaanko «${nm}»: ${keyLabel(BIND[a])} → ${keyLabel(e.code)}?`,[['Vahvista',()=>{BIND[a]=e.code;saveBinds();renderSettings();}],['Peruuta',null]]);},true);

/* v1.47: esiasetusliukusäätimen teema tason mukaan (pv0…pv7, pvc = Custom). Medium = alkuperäinen ulkoasu.
   Low kivi + pöly, Low+ vaskipatina + itiöt, Medium- metsä + tulikärpäset, Medium+ kulta + kimallus, High routa + jääkiteet,
   High+ palava punainen + liekit ja kipinät, Ultra violetti taika + kiertävät ja nousevat hiukkaset. Partikkelit omalla canvasilla. */
function pvTheme(i){const b=document.getElementById('presetBox');if(!b)return;b.className='presetBox pv'+i;b.querySelectorAll('.presetTicks span').forEach((e,j)=>e.classList.toggle('on',j===i));}
const PV_FX={0:{c:'rgba(170,165,155,1)',n:.25,up:-1},1:{c:'rgba(120,220,170,1)',n:.35,up:.35},2:{c:'rgba(200,255,120,1)',n:.45,ff:1},3:null,
  4:{c:'rgba(255,220,120,1)',n:.7,up:.5},5:{c:'rgba(190,240,255,1)',n:.8,up:-.4,ice:1},6:{c:'rgba(255,120,40,1)',n:1.6,up:1.6,fire:1},7:{c:'rgba(200,120,255,1)',n:1.8,up:1.1,arc:1}};
/* säätimen paikka laatikon omissa pikseleissä: x0 = radan alku, fw = täytetty matka, ty = radan keskikohta, k = valikon skaalaus */
function pvPos(box){const sl=box.querySelector('#sPreset'),b=box.getBoundingClientRect(),r=(sl||box).getBoundingClientRect(),k=b.width/(box.offsetWidth||1)||1;return {k,x0:(r.left-b.left)/k-box.clientLeft,fw:sl?r.width/k*(+sl.dataset.v)/7:0,ty:(r.top-b.top)/k-box.clientTop+11.5};}
let pvRun=false;
function pvFxStart(){if(pvRun)return;pvRun=true;const P=[];let last=performance.now(),lv0;const spr={};
  const sp=c=>spr[c]||(spr[c]=(()=>{const v=document.createElement('canvas');v.width=v.height=24;const g=v.getContext('2d'),gr=g.createRadialGradient(12,12,0,12,12,12);gr.addColorStop(0,'#fff');gr.addColorStop(.25,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,24,24);return v;})());
  const loop=now=>{const box=document.getElementById('presetBox'),cv=box&&box.querySelector('.pvFx');if(!cv||!document.body.contains(cv)||box.offsetParent===null){pvRun=false;return;}
    requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
    /* v4.82: puhelimella valikko on skaalattu (css zoom --mobK) → mitat muunnetaan laatikon omiin pikseleihin (k), muuten hiukkaset jäävät nupista (KORJAUKSET 338) */
    const W=box.clientWidth,H=box.clientHeight,M=pvPos(box),R=Math.min(2,(window.devicePixelRatio||1)*M.k),cw=Math.round(W*R),ch=Math.round(H*R);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
    const lv=(box.className.match(/pv(\d)/)||[])[1],F=PV_FX[lv],sl=document.getElementById('sPreset');const g=cv.getContext('2d');g.setTransform(R,0,0,R,0,0);g.clearRect(0,0,W,H);if(lv!==lv0){lv0=lv;P.length=0;}   /* taso vaihtui: vanhan tason hiukkaset eivät jää väärään kohtaan */
    if(F&&sl&&(+SET.particles||0)>0){const {x0,fw,ty}=M;
      let n=F.n*dt*60;while(n>0){if(Math.random()<n){const x=x0+Math.random()*Math.max(8,fw);
        const p={x,y:ty+(Math.random()-.5)*4,vx:(Math.random()-.5)*18,vy:-(F.up||0)*(20+Math.random()*30),life:0,max:.8+Math.random()*1.2,s:2+Math.random()*2.5,ph:Math.random()*6};
        if(F.up<0){p.y=ty-14-Math.random()*16;p.vy=10+Math.random()*12;}if(F.ff){p.y=ty-6-Math.random()*22;p.vy=(Math.random()-.5)*8;p.max=1.5+Math.random();}
        if(F.arc&&Math.random()<.35){p.orb=1;p.a=Math.random()*6.28;p.R=10+Math.random()*10;p.max=1.2;}
        if(F.ice){p.s=1.5+Math.random()*2;}P.push(p);}n-=1;}
      for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt;if(p.life>p.max){P.splice(i,1);continue;}
        if(p.orb){p.a+=dt*5;const tx=x0+fw;p.x=tx+Math.cos(p.a)*p.R;p.y=ty+Math.sin(p.a)*p.R*.6;}else{p.x+=p.vx*dt;p.y+=p.vy*dt;if(F.fire)p.vx+=Math.sin(now/200+p.ph)*30*dt;}
        const a=Math.min(1,p.life/.15,(p.max-p.life)/.4)*(F.ff?.4+.6*Math.abs(Math.sin(now/180+p.ph)):1);g.globalCompositeOperation=F.up<0&&!F.ice?'source-over':'lighter';g.globalAlpha=Math.max(0,a);
        if(F.up<0&&!F.ice){g.fillStyle=F.c;g.fillRect(p.x,p.y,1.5,1.5);}else{const z=p.s*4;g.drawImage(sp(F.c),p.x-z/2,p.y-z/2,z,z);}}
      g.globalAlpha=1;g.globalCompositeOperation='source-over';}else P.length=0;};
  requestAnimationFrame(loop);}
{const b=document.getElementById('bSeeThru');if(b)b.onclick=e=>{e.stopPropagation();if(!seeThruOk())return;seeThruSet(!seeThru);};}   // v2.63 (napsautusääni tulee valikon yhteisestä kuuntelijasta)
