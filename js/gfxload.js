'use strict';
/* v4.79 GRAFIIKAN VAIHTO KESKEN PELIN (käyttäjä: "lataa oikeasti kunnolla uudelleen … pyörivä latausanimaatio kunnes ei ole enää pysähtynyt").
   Kun näkyvä grafiikka on vaihtunut valikossa ja pelaaja palaa peliin, yksinpeli odottaa hetken: vanha kuva jää näkyviin, latausrengas pyörii ja kaikki uusi ladataan täydellä teholla
   (GLD_MS ms ruudussa pelin tavallisen 3–14 ms sijasta), varjostimet mukaan lukien. Uusi kuva häivytetään esiin. Moninpelissä maailma ei voi pysähtyä: vain pieni rengas
   ja nopeampi lataus. 
   v4.81 (käyttäjä: "mustassa näytössä lataa valmiiksi kaikki ennen kuin astuu", "portaittain, ei jäätymisiä"): kolme käyttöä samalla koneella.
   1. ASETUS (ph 1): jo valikossa mallit, pinnat ja varjostimet valmistuvat pala kerrallaan koneen nopeuden mukaan (gldMs). 3D-kuvaa ei piirretä, ennen kuin varjostimet ovat valmiit → valikko ei jäädy.
   2. PELIIN PALUU (ph 2–4) kuten ennen: jos jotain on kesken, vanha kuva + rengas.
   3. SIIRTYMÄ (gldBlack, actions.js fadeTo): luolasto, ulottuvuus ja paluu ladataan mustan ruudun takana, neljä katselusuuntaa piirretään valmiiksi ja odotetaan, että ruudun aika tasaantuu.
   Yksinpelissä maailma seisoo, moninpelissä jatkuu: pelaaja on paikallaan ja suojassa, ja muille ilmoitetaan sekunnin välein (netBusy). Vain kuva: maailma on odotuksen ajan täsmälleen paikallaan (main.js frame: gldHold), eikä mitään tallenneta tai lähetetä. */
const GLD={ph:0,t:0,n:0,cp:0,net:false,sig:'',snap:null,el:null,rt:0,bk:null,ms:14,m:0,tok:0,fr:[]},GLD_MS=70,GLD_MS_NET=22,GLD_MAX=60,GLD_FADE=.3;
/* vain asetukset, jotka vaihtavat malleja, pintoja tai varjostimia – pieni säätö (esim. lisäoptimointi) ei pysäytä peliä */
const GLD_KEYS=['surfTex','texLod','detail','grass','tallGrass','weeds','renderDist','shadow','shUltra','waterHQ','waterMega','fx','megaWhere','treeLod','terrFineX','mdl','noOpt'];
const gldSig=()=>megaLvl()+'|'+GLD_KEYS.map(k=>SET[k]).join()+(megaLvl()>2?'|'+GIGA_SUB.map(r=>SET[r[0]]!==false).join():'');
const gldHold=()=>!GLD.net&&(GLD.ph===2||GLD.ph===3);
/* applyGfx kutsuu ENNEN kuin mikään muuttuu: ensimmäisestä muutoksesta talteen vanha kuva */
function gldMark(){const s=gldSig(),o=GLD.sig;GLD.sig=s;if(s===o||!o||typeof started==='undefined'||!started||state!=='paused')return;GLD.m=0;GLD.tok++;if(!GLD.ph){GLD.ph=1;if(typeof netBusy==='function')netBusy(30);gldSnap();}}
function gldSnap(){if(typeof NET!=='undefined'&&NET.mode!=='off'||typeof mbgVisible==='boolean'&&mbgVisible)return;try{if(!(MEGA.lvl>=3&&gigaRender()))renderer.render(scene,camera);const s=renderer.domElement,k=Math.min(1,1280/Math.max(1,s.width)),c=document.createElement('canvas');c.width=Math.max(1,s.width*k|0);c.height=Math.max(1,s.height*k|0);c.getContext('2d').drawImage(s,0,0,c.width,c.height);c.id='gldPic';GLD.snap=c;}catch(e){GLD.snap=null;}}
/* perinteinen latausrengas (käyttäjä: "hyvin yksinkertainen ja vain tarvittavissa kohdissa"): css näyttää sen vasta, kun lataus on kestänyt hetken. Pelkkä transform-animaatio → pyörii, vaikka peli jumittaisi */
function spinOn(net){let e=GLD.el;if(!e){e=GLD.el=document.createElement('div');e.id='spin';e.setAttribute('role','status');e.setAttribute('aria-label','Ladataan');e.innerHTML='<i></i>';document.body.appendChild(e);}e.className=net?'net':'';e.hidden=false;}
function spinOff(){if(GLD.el)GLD.el.hidden=true;}
function gldShow(){spinOn(GLD.net);if(GLD.snap)$('#game').appendChild(GLD.snap);}
/* v4.81 käyttäjä: "sumut, efektit ja shaderit eivät häivy tai tule, jos vaihtaa asetuksen kesken pelin". SYY (KORJAUKSET 330): taivas, usva, valotus ja hiukkaset liukuvat uuteen arvoon pelin ajan mukaan – tauolla
   aika seisoo. Asetuksen vaihdon jälkeen kuvan liu'ut hypätään perille kerran (GFXN.snap: core.js kExp palauttaa 1, aika ei kulu, dt 0). Vain kuvan omat funktiot; sää ja pelilogiikka eivät ole mukana. */
function gfxChanged(){if(typeof started!=='undefined'&&started&&state!=='play'&&state!=='intro')GFXN.q=3;}
const _gfxW={};
function gfxNow(){const ms=SET.mist??1,pf=PF;try{GFXN.snap=true;
    if(_gfxW.m!==ms||_gfxW.p!==pf){if(typeof GP!=='undefined')for(const L of GP.L){for(let i=L.length-1;i>=0;i--)if(L[i].k===5&&_gfxW.m!==ms||pf<(_gfxW.p??pf)&&i/L.length>=pf/(_gfxW.p||1)&&!L[i].keep)L.splice(i,1);}
      if(typeof STEAM!=='undefined'&&_gfxW.m!==ms){if(!ms)for(const s of [...STEAM,...WISP])s.life=0;const N=[...MIST,...WISP].filter(s=>s.life<=0);updateMist(0);for(const s of N)if(s.life>0)s.life=s.max*(.15+.7*Math.random());updateMist(0);}_gfxW.m=ms;_gfxW.p=pf;}
    if(MEGA.lvl>=2){if(typeof GSK!=='undefined')GSK.on=false;gfTick(0);}if(typeof fraysTick==='function'&&SET.forestRays===false&&FR.k!==undefined)FR.k=0;
    if(!P.inDun)sun.shadow.needsUpdate=true;LIGHTS[0].shadow.needsUpdate=true;}finally{GFXN.snap=false;}}
function gfxNowTick(){if(!GFXN.q||MEGA.lvl!==megaLvl())return;GFXN.q--;try{gfxNow();}catch(e){console.warn('gfxNow',e);GFXN.q=0;}}
function gldOff(){GLD.ph=0;GLD.m=0;GLD.tok++;spinOff();const k=GLD.bk;GLD.bk=null;if(GLD.snap){GLD.snap.remove();GLD.snap.width=GLD.snap.height=0;GLD.snap=null;}if(k)k();}
const gldReady=()=>MEGA.lvl===megaLvl()&&megaDone()>=1&&!MEGA.q.length&&!grassDirty&&!GB.gen&&!(typeof GO!=='undefined'&&GO.gen)&&!(typeof MFO!=='undefined'&&MFO.on&&MFO.pre&&MFO.pre.length);
/* työtä ruudussa koneen nopeuden mukaan: nopea kone saa enemmän (valikko pysyy sulavana, noin 30 kuvaa sekunnissa), hidas vähemmän */
function gldMs(raw,lo,hi){GLD.ms=clamp(GLD.ms*(raw<.03?1.12:raw>.05?.8:1),lo,hi);return GLD.ms;}
/* vahti: jos kuvasilmukka ei pyöri (välilehti taustalla, testi), musta ruutu ei jää päälle */
const GLD_WATCH=65000;
/* v4.81 siirtymä mustan takana. done kutsutaan, kun kaikki on valmista */
function gldBlack(done){if(SET.oldLoad||typeof MEGA==='undefined'||!started||state!=='play'){done();return;}if(GLD.ph)gldOff();const net=typeof NET!=='undefined'&&NET.mode!=='off',tok=++GLD.tok;Object.assign(GLD,{ph:2,t:0,n:0,cp:0,net,bk:done,bt:0,fr:[],v:0});MEGA.scanT=0;
  try{update(1/120);}catch(e){console.error(e);}   /* kamera ja valot uuteen paikkaan */
  setTimeout(()=>{if(GLD.bk===done&&(document.hidden||performance.now()-GLD.seen>4000))gldOff();},1500);setTimeout(()=>{if(GLD.bk===done)gldOff();},GLD_WATCH);GLD.seen=performance.now();}
/* katselusuunta k/4 kierrosta: kohteet, joita kamera ei vielä näe, näytönohjaimen muistiin ennen kuin pelaaja kääntyy */
const _gldQ=new THREE.Quaternion(),_gldA=new THREE.Quaternion();
function gldLook(k){_gldQ.copy(camera.quaternion);camera.quaternion.premultiply(_gldA.setFromAxisAngle(_up,k*Math.PI/2));camera.updateMatrixWorld();try{if(typeof mgChunksT==='function'&&MEGA.lvl){if(MFO.on)MFO.k='';mgChunksT();}renderer.render(scene,camera);}finally{camera.quaternion.copy(_gldQ);camera.updateMatrixWorld();if(typeof MFO!=='undefined')MFO.k='';}}
/* v4.81 mallit ja kuvat näytönohjaimen muistiin viipaleina: kohtauksen lapsista piirretään kerralla vain osa pieneen kuvaan (valot aina mukana, joten varjostimet ovat samat). Ilman tätä ensimmäinen kokonainen kuva
   siirsi kaiken yhdellä kertaa → jäätyminen. */
let _gwT=null;
/* jatka vasta, kun näytönohjain on tehnyt edellisen työn (WebGL2-aita): työt eivät kasaudu jonoon, joka jäädyttäisi koko selaimen */
function gpuIdle(cb,max=6000){const gl=renderer.getContext();if(!gl.fenceSync){setTimeout(cb,0);return;}const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),t0=performance.now();gl.flush();const p=()=>{if(ldActive())window.__ldBusy=Date.now();if(gl.getSyncParameter(s,gl.SYNC_STATUS)===gl.SIGNALED||performance.now()-t0>max){gl.deleteSync(s);cb();}else setTimeout(p,4);};setTimeout(p,0);}
function gldWarm(done,ms){const H=[],ch=scene.children.filter(o=>o.visible&&!o.isLight&&!ALL_LIGHTS.some(l=>{for(let p=l;p;p=p.parent)if(p===o)return true;return false;}));_gwT=_gwT||new THREE.WebGLRenderTarget(16,9);let i=0;const M=renderer.shadowMap;
  const step=()=>{if(ldActive())window.__ldBusy=Date.now();const t0=performance.now();do{const S=ch.slice(i,i+=6),au=M.autoUpdate,nu=M.needsUpdate,rt=renderer.getRenderTarget();for(const o of ch)if(o.visible&&!S.includes(o)){H.push(o);o.visible=false;}
      try{M.autoUpdate=false;M.needsUpdate=false;renderer.setRenderTarget(_gwT);renderer.render(scene,camera);}catch(e){console.warn('gldWarm',e);i=1e9;}finally{renderer.setRenderTarget(rt);M.autoUpdate=au;M.needsUpdate=nu;for(const o of H)o.visible=true;H.length=0;}}while(i<ch.length&&performance.now()-t0<ms);
    if(i<ch.length)gpuIdle(step);else gpuIdle(done);};step();}
/* ruudun aika tasaantunut: kolme viimeistä lähellä nopeinta (tai alle 22 ms) */
function gldCalm(raw){const L=GLD.fr;L.push(raw);if(L.length>8)L.shift();if(L.length<4)return false;const m=Math.min(...L);return L.slice(-3).every(v=>v<.022||v<m*1.45);}
/* main.js frame kutsuu joka ruudussa ennen maailman päivitystä. Palauttaa true, kun 3D-kuvaa ei kannata piirtää (vanha kuva peittää) */
function gldTick(raw){if(!GLD.ph)return false;const net=typeof NET!=='undefined'&&NET.mode!=='off',bk=!!GLD.bk;GLD.seen=performance.now();
  if(state==='menu'||typeof started!=='undefined'&&!started||bk&&state!=='play'&&state!=='ui'&&state!=='paused'){gldOff();return false;}
  if(bk){P.spawnProt=Math.max(P.spawnProt||0,3.2);P.lockT=Math.max(P.lockT||0,playTime+.25);if(net&&(GLD.bt-=raw)<=0){GLD.bt=1;netBusy(45,1);}if(state==='paused')return true;}
  if(GLD.ph===1){if(state==='paused'&&GLD.m<3&&!(typeof LKD!=='undefined'&&LKD.on))return gldMenu(raw);if(state!=='play')return false;if(GLD.m>=3&&gldReady()||!net&&gldReady()&&!GLD.snap){gldOff();return false;}Object.assign(GLD,{ph:2,t:0,n:0,cp:0,net,fr:[],v:0});if(typeof netBusy==='function')netBusy(30);gldShow();}
  if(GLD.ph<4&&state!=='play'&&!bk){if(GLD.net&&state!=='paused')return false;GLD.ph=1;GLD.m=0;GLD.el.hidden=true;if(GLD.snap)GLD.snap.remove();return false;}   /* tauko kesken latauksen: jatkuu, kun peliin palataan */
  GLD.t+=Math.min(raw,1);
  if(GLD.ph===2){try{if(!GLD.net||bk){updateChunkVis();updateGrass();}megaBg(GLD.net?GLD_MS_NET:GLD_MS,.6);}catch(e){console.warn('gfxload',e);GLD.n=9;}GLD.n=gldReady()?GLD.n+1:Math.min(GLD.n,0);
    if(GLD.n>=3||GLD.t>GLD_MAX){if(GLD.net&&!bk){gldOff();return false;}GLD.ph=3;GLD.n=0;GLD.cp=0;const k=GLD.tok;ldCompile(()=>{if(k===GLD.tok)gldWarm(()=>{if(k===GLD.tok)GLD.cp=1;},GLD.net?16:40);},GLD.net?24:40);}return bk||!GLD.net&&!!GLD.snap;}
  if(GLD.ph===3){if(!GLD.cp)return bk||!!GLD.snap;
    if(GLD.w)return true;if(GLD.v<4){try{gldLook(GLD.v);}catch(e){console.warn('gfxload',e);}GLD.v++;GLD.w=true;gpuIdle(()=>{GLD.w=false;});return true;}
    GLD.n++;if(!gldCalm(raw)&&GLD.n<40&&GLD.t<GLD_MAX+5)return false;/* oikeita piirtoja peitteen alla, kunnes tahti on tasainen */GLD.ph=4;GLD.rt=0;spinOff();if(!GLD.snap){gldOff();return false;}}
  if(GLD.ph===4){GLD.rt+=Math.min(raw,.12)/GLD_FADE;if(GLD.snap)GLD.snap.style.opacity=String(Math.max(0,1-GLD.rt).toFixed(3));if(GLD.rt>=1)gldOff();}
  return false;}
/* valikko auki: m 0 = mallit ja pinnat, 1 = varjostimet, 2 = valmis (kuva päivittyy valikon taakse). Uusi muutos aloittaa alusta (gldMark) */
function gldMenu(raw){const ms=gldMs(raw,5,40);
  if(GLD.m===0){try{updateChunkVis();updateGrass();megaBg(ms,.6);}catch(e){console.warn('gfxload',e);GLD.m=1;}if(gldReady())GLD.m=1;return true;}
  if(GLD.m===1){GLD.m=1.5;const k=GLD.tok;ldCompile(()=>{if(k===GLD.tok)gldWarm(()=>{if(k===GLD.tok){GLD.m=3;pause3dDirty=true;}},Math.min(ms,20));},Math.min(ms,20));return true;}
  return true;}
