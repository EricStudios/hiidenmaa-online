'use strict';
/* v3.61 LOPPUJAKSO JA LOPPUTEKSTIT (käyttäjä 10.12.). Kalmanvartijan ENSIMMÄINEN kaatuminen (actions.js killMob → endBegin):
   vaihe 1 (peli jatkuu): heti kuolemattomuus (ENDG.god), valikot/paneelit/tauko estetty (ENDG.lock), ei tallennusta (ENDG.noSave → poistuminen =
     pomo palaa maahan, save.js bossPending) eikä ilmoituksia (ENDG.mute, jono endMsgQ). Voittokappale (vartijan_voitto) soi; kun se ALKAA, Kalmanummi
     paranee (END_T.heal; v3.70 valkoisesta välähdyksestä alkaen 40 s, END_WH): usva ja harmaus pois (MOOR_HEAL), maa vaalenee tummanvihreäksi (HEAL_U render.js),
     ruoho vihertyy ja alttarin ympärille kasvaa kukkia 30 s:ssa (flags.moorHeal pysyvä). Kun kappale PÄÄTTYY → vaihe 2.
   vaihe 2: hallinta pois (state 'end'), maailma pysähtyy ja häipyy mustaan (END_T.fade).
   vaihe 3: mustavalkoiset lopputekstit (ei ohitusta; v3.70 käyttäjä: lista karsittu ~30 %, rullaus 3 × hitaampi, END_T.roll 256 s; musiikkiketju END_MU:
     lopputekstit + kokonaan ehtivät jatkokappaleet, kesto vähintään roll + 11 s tai musiikki + 15 s hiljainen loppukortti – endCredMu): valoanimaatio (kanvaasi), taustalla valuvat kuvat
     (img/credits/ + 3 pelaajan omaa kuvakaappausta shot*), automaattitallennus ennen loppua (flags.endPend).
   vaihe 4: tekstit häipyvät mustaan; vaihe 5: HIIDENMAA-logo kuten pitkässä introssa (hitaasti esiin, vielä hitaammin pois); vaihe 6: häivytys peliin.
   Lopuksi kuolemattomuus pois ja voittoruutu (ai.js winShow); sen sulkemisen jälkeen jonon ilmoitukset ja 10 s kohdalla muistutus keräämättömistä saaliista. */
const END_T={fade:3,dark:2.5,logoIn:4.5,logoHold:3,logoOut:6.5,back:3.5,heal:40,extra:15,save:4,remind:10,roll:258,mu0:.3,introK:3,accel:6,introY:.25,finLeft:9,midPad:.4};   // v3.73 midPad: välisoitolle vähintään tämä tauko ennen   // v3.72 finLeft: loppukappaletta jäljellä (s), kun teksti pysähtyy   // v3.70 roll = rullauksen vähimmäiskesto s (karsittu lista 1/3 v3.69:n nopeudesta: 25 980 px / 101 px/s 720p:llä), mu0 = musiikin alkuviive
/* v3.70 käyttäjä: lopputekstit 3 × hitaammin → yksi 104 s:n kappale ei riitä. Ketju: lopputekstit, sitten ehdokkaista järjestyksessä ne, jotka ehtivät soida
   KOKONAAN ennen tekstien loppua (ei katkaisua), välissä 1,5 s tauko (boot.js MUC.SEQ_GAP). Nykyisillä kappaleilla: lopputekstit 104 s → The Turning Wheel
   (vuoristo, 118 s) → Enkel Melodi (herkka, 40 s) = noin 265 s, sitten 15 s hiljainen loppukortti (kiitokset ja tekijänoikeudet). Lepohetki (216 s) on
   ensimmäinen ehdokas, jos tekstit pitenevät. Pidempi oma lopputekstikappale (music/raw/tapahtumat/lopputekstit.mp3) korvaa ketjun itsestään. */
const END_MID='mu/tapahtumat/valisoitto_0';   // v3.73 käyttäjän välisoitto (music/raw/tapahtumat/valisoitto.mp3, hyräily 6,6 s): päättyy juuri, kun Enkel Melodi alkaa
const END_MU=['mu/tapahtumat/lopputekstit_0','mu/valikko/lepohetki_0','mu/maailma/vuoristo_0','mu/maailma/herkka_0'];
function endCredMu(){const M=window.__mus,gap=M&&M.C&&M.C.SEQ_GAP||1.5,D0=END_T.roll+11,q=[];let t=END_T.mu0+endManDur(END_MU[0],104.1);
  for(let i=1;i<END_MU.length;i++){const d=endManDur(END_MU[i],0);if(!(d>0)||t+gap+d>D0)continue;t+=gap+d;q.push(END_MU[i]);}
  END.D=Math.max(D0,t+END_T.extra);END.muEnd=t;END.fin=null;
  /* v3.72 käyttäjä: viimeinen kappale (Enkel Melodi) ajoitetaan lopputekstien kellon mukaan niin, että siitä on finLeft = 9 s jäljellä, kun kiitokset pysähtyvät (T1 = D − 9) */
  {const fk=END_MU[END_MU.length-1];if(q.length&&q[q.length-1]===fk){q.pop();const d=endManDur(fk,0);END.fin={k:fk,at:END.D-9+END_T.finLeft-d,done:false};END.muEnd=END.fin.at+d;}}
  END.mid=null;{const d=endManDur(END_MID,0),F=END.fin,g0=t-(F?endManDur(F.k,0)+gap:0),g1=F?F.at:END.D-END_T.extra;   /* v3.73 välisoitto tauon keskelle, jos mahtuu */
    if(d>0&&F&&g1-g0>=d+END_T.midPad)END.mid={k:END_MID,at:g1-d,done:false,pad:g1-d-g0};}   // v3.73 käyttäjä: kiinni Enkel Melodiin (ei taukoa väliin), tauko ennen
  if(M){M.set('cred');if(M.queue)M.queue(q);}return q;}
const END={ph:0,t:0,peace:false,seen:false,tv:0,healT:-1,healK:0,prev:false,D:119,el:null,op:0,saved:false,post:null,imgs:[],ph3:null};
/* v3.70 käyttäjä: Kalmanvartijan kuolemassa (effects.js bossDeathAnim) valo kasvaa ensin pomosta (g0 s alkaen, säteittäinen hehku pomon kohdalla ruudulla,
   ensin hitaasti, sitten kiihtyen) ja kun ruumis ilmassa repeää osiin (flash = BD.brk 5,6 s), KOKO maailma on hetkessä valkoinen (#endWhite 97 %), joka häipyy
   30 s:ssa (out). Valkoisesta alkaen nummi paranee 40 s:n häivytyksellä (END_T.heal: usva puolittuu, harmaus pois, maa vihreäksi) ja kukat nousevat 30 s:ssa
   (flower). Sää selkenee heti kuollessa (selkea) ja kellonaika kelautuu keskipäivään (tl0 s alkaen, endTl: enintään 10 s, nopeus pehmeästi ylös ja alas –
   vain kellonaika, muu peli normaalisti). Pomon viimeinen vaihe (ai.js bossAI phase2) nostaa myrskyn. */
const END_WH={g0:1.6,flash:5.6,out:30,max:.97,r0:.03,r1:1.15,gPow:2.6,heal0:5.6,flower:30,tl0:6,tlMin:3.5,tlMax:10,noon:.5,skip:.08};
const END_FL_SPAN=17.6;   // kukkien oma kasvuaika (viive enintään 16,5 s + 1,1 s), skaalataan END_WH.flower-sekuntiin
const _ebV=new THREE.Vector3();
function endWhiteEl(){let e=document.getElementById('endWhite');if(!e){e=document.createElement('div');e.id='endWhite';document.body.appendChild(e);}return e;}
function endWhite(k){const e=k>0||document.getElementById('endWhite')?endWhiteEl():null;if(!e)return;const v=Math.max(0,Math.min(1,k));e.style.background='';e.style.opacity=v.toFixed(4);e.hidden=v<=0;}
function endBossScr(){const m=END.bm,W=innerWidth,H=innerHeight;if(!m||!m.f||!m.f.g)return {x:W/2,y:H*.4,a:.5};const r=Math.max(.9,(m.def&&m.def.r)||1);
  _ebV.copy(m.f.g.position);_ebV.y+=r*1.6;_ebV.project(camera);if(_ebV.z>1)return {x:W/2,y:H*.4,a:.5};return {x:(_ebV.x*.5+.5)*W,y:(-_ebV.y*.5+.5)*H,a:1};}
function endLight(t){const W=END_WH;if(t<W.g0){endWhite(0);return;}
  if(t<W.flash){const k=Math.pow((t-W.g0)/(W.flash-W.g0),W.gPow),p=endBossScr(),R=Math.max(8,lerp(W.r0,W.r1,k)*Math.hypot(innerWidth,innerHeight)),a=(.18+.79*k)*p.a,e=endWhiteEl(),c='rgba(255,253,246,';
    e.hidden=false;e.style.opacity=1;e.style.background='radial-gradient(circle at '+p.x.toFixed(0)+'px '+p.y.toFixed(0)+'px,'+c+a.toFixed(3)+') 0px,'+c+(a*.55).toFixed(3)+') '+(R*.35).toFixed(0)+'px,'+c+'0) '+R.toFixed(0)+'px)';return;}
  endWhite(W.max*(1-sstep(W.flash,W.flash+W.out,t)));}
function endS5(x){x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);}   // nopeus 0 → huippu → 0 (iso häivytys molempiin päihin)
function endTlStart(){const d0=dayT,dd=(END_WH.noon-d0+1)%1;END.tl=(dd>.004&&dd<1-END_WH.skip)?{t:0,T:clamp(END_WH.tlMin+dd*7,END_WH.tlMin,END_WH.tlMax),dd}:null;}
/* v3.76 käyttäjä: sää selkenee näkyvästi samaan tahtiin kuin kello kelautuu keskipäivään (pilvet, sade, tummuus, pilvipäivä ja pilvimatto pois) */
const END_WX_T=4;   // jos kelausta ei tarvita (jo keskipäivä), selkeneminen kestää näin kauan
function endWxStart(){END.wx={d:wDark,c:wCloud,r:wRain,s:wSnow,f:wFog,w:wWind,cd:cloudDayK,t:0,tl:!!END.tl};}
function endWxTick(dt){const X=END.wx;if(!X)return;X.t+=dt;const L=END.tl,p=X.tl?(L?endS5(L.t/L.T):1):endS5(X.t/END_WX_T),W=WEATHERS.selkea;
  wDark=lerp(X.d,W.dark,p);wCloud=lerp(X.c,W.cloud||0,p);wRain=lerp(X.r,0,p);wSnow=lerp(X.s,0,p);wFog=lerp(X.f,W.fog,p);wWind=lerp(X.w,W.wind||0,p);
  cloudDay();cloudDayOn=false;cloudDayK=lerp(X.cd,0,p);deckDay();deckDayP=null;cloudClrK=lerp(cloudClrK,1,p);
  if(weather.cur!=='selkea'){weather.cur='selkea';weather.until=playTime+240+Math.random()*120;}if(p>=1)END.wx=null;}
function endTlTick(dt){const L=END.tl;if(!L)return;const k0=endS5(L.t/L.T);L.t=Math.min(L.T,L.t+dt);dayT+=L.dd*(endS5(L.t/L.T)-k0);
  if(dayT>=1){dayT-=1;dayN++;msg(`Päivä ${dayN}`);}if(L.t>=L.T)END.tl=null;}
function endManDur(k,d){try{const m=window.__mus&&window.__mus._bs&&window.__mus._bs.man;return m&&m[k]&&m[k].dur||d;}catch(e){return d;}}

/* ---------------- käynnistys ---------------- */
function endFonts(){try{if(document.fonts&&document.fonts.load){document.fonts.load('500 14px "EB Garamond"');document.fonts.load('800 16px "Cinzel"');document.fonts.load('600 10px "Cinzel"');}}catch(e){}}   // v3.61 fontit ladataan ennen tekstejä (ei vaihtoa kesken rullauksen)
function endBegin(m){if(END.ph)return;endFonts();END.skip=!!flags.won;if(typeof cycFlowerReset==='function')cycFlowerReset();END.ph=1;   /* v3.89 uudet kierrokset: lopputekstit ohitettavissa */END.t=0;END.healT=-1;END.seen=false;END.tv=0;END.peace=false;END.prev=false;END.saved=false;END.post=null;
  ENDG.god=1;ENDG.lock=1;ENDG.noSave=1;ENDG.mute=1;ENDG.q=[];ntToEnd();END.tl=null;END.wx=null;END.tlOn=false;END.bm=m||null;
  if(typeof weather!=='undefined'){weather.cur='selkea';weather.until=playTime+240+Math.random()*120;}   // v3.70 käyttäjä: kuolema → selkeä sää heti
  if(openPanel)closePanels(true);if(typeof tipDismiss==='function')tipDismiss();P.hp=Math.max(P.hp,1);
  // v3.64 voittokappale käynnistyy aina (ennen vain jos pomopalkki oli ehtinyt rekisteröidä pomon – nopea kaato jätti kappaleen soimatta, KORJAUKSET 132)
  const M=window.__mus;if(typeof MUS_FB!=='undefined'&&!MUS_FB.vd&&M&&M.has&&M.has('mu/pomot/vartijan_voitto_')){MUS_FB.m=null;MUS_FB.vd={t:playTime,seen:false};}
  if(typeof netEndEv==='function')netEndEv(m);}   /* v4.53 moninpeli: loppujakso kaikilla, jokainen voi ohittaa omansa (netend.js) */
// DEV: lopputekstien esikatselu (ei tallennusta, ei voittoruutua)
function endPreview(){if(END.ph)return;endFonts();END.prev=true;END.peace=false;END.post=null;ENDG.god=1;ENDG.lock=1;ENDG.noSave=1;ENDG.mute=1;ENDG.q=[];if(openPanel)closePanels(true);endPh(2);}
/* v3.89 käyttäjä: lopputekstit voi ohittaa toisesta kerrasta alkaen (nappi tai Esc) → tallennus, musiikki pois, suoraan häivytykseen peliin */
/* v4.34 käyttäjä: ohjeteksti alustan mukaan (puhelin: napauta näyttöä, tietokone: [Esc]) ja läpinäkyvämpi merkki (css #endSkip) */
function endSkipTxt(){return typeof MOB!=='undefined'&&MOB.on?'Ohita lopputekstit napauttamalla näyttöä':'Ohita lopputekstit painamalla [Esc]';}
function endSkipBtn(on){let b=document.getElementById('endSkip');if(on&&!b){b=document.createElement('button');b.id='endSkip';b.onclick=e=>{e.stopPropagation();endSkipNow();};document.body.appendChild(b);}if(b){if(on)b.textContent=endSkipTxt();b.hidden=!on;}}
function endSkipTap(e){if(!(typeof MOB!=='undefined'&&MOB.on)||!END.skip||END.prev||END.ph<2||END.ph>=6)return;const b=document.getElementById('endSkip');if(!b||b.hidden)return;e.preventDefault();endSkipNow();}   /* puhelimella napautus mihin tahansa ohittaa */
addEventListener('pointerdown',endSkipTap,{capture:true,passive:false});addEventListener('touchstart',endSkipTap,{capture:true,passive:false});
function endSkipNow(){if(!END.skip||END.ph<2||END.ph>=6)return;if(!END.saved&&!END.prev){END.saved=true;endAutoSave();}const M=window.__mus;if(M){if(M.queue)M.queue(null);M.stop(1.5);}
  endImgsClear();endSkipBtn(false);if(END.ct)END.ct.style.opacity=0;if(END.logo)END.logo.style.opacity=0;END.el.style.opacity=1;endPh(6);}
addEventListener('keydown',e=>{if(e.code==='Escape'&&END.skip&&END.ph>=2&&END.ph<6){e.preventDefault();endSkipNow();}},true);
function endSkip3d(){return END.ph>=2&&END.op>=.999;}

function endPh(n){END.ph=n;END.t=0;
  if(n===2){state='end';releaseLock();for(const k in keys)keys[k]=false;mouseL=mouseR=false;P.drawing=false;$('#hud').hidden=true;
    if(typeof MUS_FB!=='undefined')MUS_FB.vd=null;if(window.__mus)window.__mus.stop(2.5);endBuild();END.el.hidden=false;END.ct.style.opacity=0;END.logo.style.opacity=0;endSkipBtn(!!END.skip&&!END.prev);}
  if(n===3){endCredMu();endRollStart();}
  if(n===4){const M=window.__mus;if(M){if(M.queue)M.queue(null);const st=M.state,rem=st?endManDur(st.track||'',0)-st.t:0;if(st&&st.ctx==='cred'&&st.playing&&rem>3&&M.endSoon)M.endSoon(4);}}   // v3.70 varmistus: myöhässä alkanut musiikki häipyy tekstien mukana (v3.72 ei loppuaan soivaa)
  if(n===5){if(window.__bootSnd)try{window.__bootSnd('aloitus','otsikko');}catch(e){}}
  if(n===7)endFinish();}

function endFinish(){const prev=END.prev;END.ph=0;endSkipBtn(false);END.op=0;endWhite(0);if(END.el){END.el.hidden=true;END.el.style.opacity=0;}endImgsClear();
  ENDG.god=ENDG.lock=ENDG.noSave=ENDG.mute=0;state='play';
  if(prev){$('#hud').hidden=false;requestLock();return;}
  END.post={t:0,q:false};winShow(END.peace);}

/* ---------------- tila joka ruudussa (main.js frame) ---------------- */
function endTick(raw){const dt=Math.min(.1,raw||0);healTick(dt);shotTick(dt);
  if(!END.ph){endPostTick(dt);if(flags.endPend&&started&&state==='play'&&!P.dead&&$('#winS').hidden){flags.endPend=0;winShow(!!flags.peacePend);}return;}   // tallennettu kesken lopputekstien
  END.t+=dt;const T=END_T;
  if(END.ph===1){const M=window.__mus,st=M&&M.state,tr=st&&st.track||'',dV=endManDur('mu/pomot/vartijan_voitto_0',53.6);
    if(tr.indexOf('vartijan_voitto')>=0&&!END.seen){END.seen=true;END.tv=END.t;}
    {const W=END_WH;endLight(END.t);   // v3.70 valo pomosta → valkoinen repeämässä → 30 s paluu
     if(END.healT<0&&END.t>=W.heal0)END.healT=0;   // v3.70 parantuminen valkoisen alla (ennen: voittokappaleen alkaessa, 20 s)
     if(!END.tlOn&&END.t>=W.tl0){END.tlOn=true;endTlStart();endWxStart();}endWxTick(dt);endTlTick(dt);}
    const done=END.seen?END.t-END.tv>3&&(!st.playing||tr.indexOf('vartijan_voitto')<0):END.t>12+dV;
    if(done||END.t>dV+45)endPh(2);return;}
  if(END.ph===2){endWxTick(dt);if(END.tl)endTlTick(dt);endWhite(0);END.op=sstep(0,1,END.t/T.fade);END.el.style.opacity=END.op;if(END.t>=T.fade+.6)endPh(3);return;}
  if(END.ph===3){END.ct.style.opacity=sstep(0,2.5,END.t);endRollTick(dt);
    for(const F of [END.mid,END.fin])if(F&&!F.done&&END.t>=F.at){F.done=true;const M=window.__mus;if(M&&M.play)M.play(F.k,.05);}   // v3.73 ajoitettu välisoitto ja loppukappale
    if(!END.saved&&!END.prev&&END.t>=END.D-T.save){END.saved=true;endAutoSave();}
    if(END.t>=END.D)endPh(4);return;}
  if(END.ph===4){END.ct.style.opacity=1-sstep(0,T.dark,END.t);endRollTick(dt);if(END.t>=T.dark+.8){END.ct.style.opacity=0;endImgsClear();endPh(5);}return;}
  if(END.ph===5){const a=T.logoIn,b=a+T.logoHold,c=b+T.logoOut;const k=END.t<a?sstep(0,a,END.t):END.t<b?1:1-sstep(b,c,END.t);
    END.logo.style.opacity=k.toFixed(4);END.logo.style.transform='translate(-50%,-50%) scale('+(1.035-.035*sstep(0,c,END.t)).toFixed(4)+')';if(END.t>=c+1.2)endPh(6);return;}
  if(END.ph===6){END.op=1-sstep(0,T.back,END.t);END.el.style.opacity=END.op;if(END.t>=T.back)endPh(7);}}

// voittoruudun jälkeen: jonon ilmoitukset ja muistutus keräämättömistä saaliista (10 s pelin jatkuttua)
function endPostTick(dt){const Q=END.post;if(!Q||state!=='play'||!$('#winS').hidden)return;Q.t+=dt;
  if(!Q.q&&Q.t>=1.5){Q.q=true;for(const [t,c] of ENDG.q.splice(0))msgA(t,c);}   /* v4.92 vuorotellen ja vasta hetken kuluttua (notices.js) */
  if(Q.t>=END_T.remind){END.post=null;if(drops.some(d=>d.endL))msgA('Kalmanvartijan saaliit ovat yhä keräämättä Kalmankehällä.','loot');}}

function endAutoSave(){flags.won=1;if(typeof jbWon==='function')jbWon();   /* v4.00 musiikkilista avautuu kaikille maailmoille */flags.endPend=1;if(END.healT>=0)flags.moorHeal=1;ENDG.noSave=0;try{saveGame(true);}catch(e){console.error(e);}ENDG.noSave=1;}

/* ---------------- KALMANUMMEN PARANTUMINEN ---------------- */
const FLOWER={im:null,st:null,n:0,d:null,k:-1,cols:[0xffffff,0xfff07a,0xc58bff,0x6fa8ff,0xff8fb8,0xff6a55,0xffb347,0xf4f4c8]};
const GRASS_MOOR0=GRASS_DEF[GRASS_BIOMES.indexOf('moor')],GRASS_MOOR1=[.5,.85,0x2c5424,0x78a646];
function healTick(dt){let k;
  if(END.healT>=0&&END.ph){END.healT+=dt;k=sstep(0,END_T.heal,END.healT);if(END.healT>=END_T.heal)flags.moorHeal=1;}
  else k=flags&&flags.moorHeal||CYC_W.on?1:0;   // v3.89 harmaa aalto (cycle.js) pitää parantuneen tilan, kunnes aalto on mennyt
  if(k!==END.healK){END.healK=k;HEAL_U.uHeal.value=k;MOOR_HEAL=k;const gm=GRASS_BIOMES.indexOf('moor'),gw=k>=.5?GRASS_MOOR1:GRASS_MOOR0;if(GRASS_DEF[gm]!==gw){GRASS_DEF[gm]=gw;grassDirty=true;}}
  flowerTick(END.healT>=0&&END.ph?END.healT*END_FL_SPAN/END_WH.flower:k>0?1e3:-1);cycGreyTick(dt);if(typeof circTick==='function')circTick(dt);}   // v3.70 kukat 30 s:ssa
// alttarin ympärille kukkia (vartta + 5-terälehtinen kukinto, instanssit), kasvavat alttarilta ulospäin parantumisen aikana
function flowerGeo(){const g=new THREE.BufferGeometry(),p=[],c=[],N=10;const cx=[1,.93,.6];
  for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU,r0=i%2?.034:.1,r1=(i+1)%2?.034:.1,y0=i%2?0:.03,y1=(i+1)%2?0:.03;
    p.push(0,0,0,Math.cos(a0)*r0,y0,Math.sin(a0)*r0,Math.cos(a1)*r1,y1,Math.sin(a1)*r1);c.push(...cx,1,1,1,1,1,1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;}
function flowerBuild(){const L=LOC.circle,R=mulberry32(seedMix(0x6b0a11)),D=[];
  for(let i=0;i<2400&&D.length<950;i++){const a=R()*TAU,r=2.3+Math.sqrt(R())*19,x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r,y=terrainH(x,z);
    if(y<.35||pointBlocked(x,y+.25,z,false,true))continue;D.push({x,y,z,r,del:(r-2.3)/19*13+R()*3.5,s:.75+R()*.6,h:.12+R()*.13,ry:R()*TAU,tl:(R()-.5)*.35,c:FLOWER.cols[R()*FLOWER.cols.length|0]});}
  const n=D.length,hm=new THREE.InstancedMesh(flowerGeo(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),n),
    sm=new THREE.InstancedMesh(new THREE.BoxGeometry(.01,1,.01).translate(0,.5,0),new THREE.MeshLambertMaterial({color:0x6a9a44}),n);
  const col=new THREE.Color();for(let i=0;i<n;i++){hm.setColorAt(i,col.setHex(D[i].c));}
  for(const m of [hm,sm]){m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);}
  FLOWER.im=hm;FLOWER.st=sm;FLOWER.n=n;FLOWER.d=D;}
const _flM=new THREE.Matrix4(),_flQ=new THREE.Quaternion(),_flE=new THREE.Euler(),_flP=new THREE.Vector3(),_flS=new THREE.Vector3(),_flV=new THREE.Vector3();
function flowerTick(ht){if(ht<0){if(FLOWER.im&&FLOWER.im.visible){FLOWER.im.visible=FLOWER.st.visible=false;FLOWER.k=-1;}return;}
  if(!FLOWER.im)flowerBuild();FLOWER.im.visible=FLOWER.st.visible=true;if(FLOWER.k>=1e3&&ht>=1e3)return;FLOWER.k=ht;
  for(let i=0;i<FLOWER.n;i++){const f=FLOWER.d[i],u=clamp((ht-f.del)/1.1,0,1),g=u<=0?0:1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2),s=Math.max(1e-4,g*f.s),h=f.h*s;   // easeOutBack: pieni ylitys
    _flE.set(f.tl,f.ry,f.tl*.6);_flQ.setFromEuler(_flE);_flP.set(f.x,f.y-.02,f.z);_flS.set(s,h,s);_flM.compose(_flP,_flQ,_flS);FLOWER.st.setMatrixAt(i,_flM);
    _flP.set(0,h,0).applyQuaternion(_flQ).add(_flV.set(f.x,f.y-.02,f.z));_flS.set(s,s,s);_flM.compose(_flP,_flQ,_flS);FLOWER.im.setMatrixAt(i,_flM);}
  FLOWER.im.instanceMatrix.needsUpdate=FLOWER.st.instanceMatrix.needsUpdate=true;}

/* ---------------- LOPPUTEKSTIEN SISÄLTÖ (v3.61 käyttäjä: kokonaan suomeksi, kymmeniä rooleja, kansainväliset nimet;
   v3.63 käyttäjä: 1–4 nimeä / tehtävä, tarkat ammattitehtävät, samaan aiheeseen liittyvät tehtävät vierekkäin ryhmässä, iso väli ryhmien välissä,
   paljon nimiä eri maista – Aasiasta useita kirjoitusjärjestelmiä, suurin osa ruotsalaisia, suomalaisia ja amerikkalaisia) ----------------
   Nimet ovat keksittyjä (pelin sanoista kootut tai harvinaiset yhdistelmät), jotta ne eivät vahingossa ole oikeita henkilöitä.
   Kiinalaiset nimet: “kutsumanimi” merkit (pinyin) – käyttäjän malli “Elia” 艾力尔 (Àilì'ěr); v3.64 käyttäjä: kiinalainen nimi saa olla eri kuin kutsumanimi (ei äänteellistä vastinetta); muut kirjoitusjärjestelmät: alkuperäinen (latinointi).
   Rakenne: [osaston otsikko, [ryhmä, ryhmä, …], iso, huomautus]; ryhmä = [[tehtävä, [1–4 nimeä]], …]. */
const EL='“Elia” 艾力尔 (Àilì\'ěr)';
const CR_N={   // toistuvat kansainväliset nimet (kirjoitusasu yhdessä paikassa)
  mira:'“Mira” 韩霁岚 (Hán Jìlán)',kai:'“Kai” 宋砚秋 (Sòng Yànqiū)',ivy:'“Ivy” 程芷汀 (Chéng Zhǐtīng)',leo:'“Leo” 邵临川 (Shào Línchuān)',nora:'“Nora” 方晚汐 (Fāng Wǎnxī)',
  sam:'“Sam” 霍知远 (Huò Zhīyuǎn)',luna:'“Luna” 苏星芜 (Sū Xīngwú)',jade:'“Jade” 叶清漪 (Yè Qīngyī)',ann:'“Ann” 顾南汀 (Gù Nántīng)',zoe:'“Zoe” 柏苒 (Bǎi Rǎn)',
  ben:'“Ben” 祁峻屹 (Qí Jùnyì)',emily:'“Emily” 过艾米来 (Guò Àimǐlái)',ray:'“Ray” 卓怀瑾 (Zhuó Huáijǐn)',lily:'“Lily” 温霜序 (Wēn Shuāngxù)',tom:'“Tom” 邱野渡 (Qiū Yědù)',
  wei:'“Vivian” 鄭霧嵐 (Zhèng Wùlán)',ian:'“Ian” 彭澗舟 (Péng Jiànzhōu)',                                   // Taiwan (perinteiset merkit)
  sumi:'苔川 澄 (Kokegawa Sumi)',minato:'灯森 湊 (Hitomori Minato)',ruri:'雪見坂 瑠璃 (Yukimizaka Ruri)',sota:'篝野 颯太 (Kagarino Sōta)',haruka:'苔庭 遥 (Kokeniwa Haruka)',   // Japani
  yun:'윤바람결 (Yun Baramgyeol)',han:'한별솔 (Han Byeolsol)',seo:'서안개 (Seo An-gae)',do_:'도하늘빛 (Do Haneulbit)',                                        // Korea
  chon:'ชลธิชา หมอกวารี (Chonthicha Mokwari)',krit:'กฤติน ไฟป่าแสง (Krittin Faipasaeng)',                                                                   // Thaimaa
  ananya:'अनन्या दीपवन (Ananya Deepvan)',aarav:'आरव धुंधगिरि (Aarav Dhundhgiri)',                                                                             // Intia
  arun:'অরুণিমা নদীপাড় (Arunima Nodipar)',                                                                                                                 // Bangladesh
  sarnai:'Сарнай Мананцэцэг (Sarnai Manantsetseg)',temu:'Тэмүүлэн Мөсөнгол (Temuulen Mösöngol)',                                                              // Mongolia
  noa:'נועה ערפילי (Noa Arpili)',shirin:'شیرین مه‌کوهی (Shirin Mehkuhi)',nino:'ნინო ბურუსაშვილი (Nino Burusashvili)',vu:'Vũ Thảo Nguyên Sương',             // Israel, Iran, Georgia, Vietnam
  laila:'ليلى نجم الضباب (Laila Najm al-Dabab)',elpida:'Ελπίδα Ομιχλάκη (Elpida Omichlaki)',timo:'Тимофей Снегокрылов (Timofei Snegokrylov)',uljana:'Ульяна Мхова-Ветрова (Uljana Mhova-Vetrova)'};
const CREDITS=[   // v3.70 käyttäjä: noin 30 % karsittu (toistuvat alatehtävät ja täytteet pois; 32 pyydettyä tehtävää, tekninen sanasto ja eri kirjoitusjärjestelmät jäivät)
  ['Pääosissa',[[['',['EricStudios']]]],1],
  ['Ohjaus',[
    [['Pelin ohjaaja',['EricStudios']],['1. apulaisohjaaja (AD)',['KSPK-Tech']],['2. apulaisohjaaja (AD)',['Kielo Vuorenlumme','Quinn Ashwhistle']]],
    [['Luova johtaja',['EricStudios']],['Tekninen johtaja',['KSPK-Tech']],['Luovan johtajan assistentti',[EL]]]]],
  ['Tuotanto',[
    [['Vastaava tuottaja (EP)',['KSPK-Tech']],['Tuottajat',['EricStudios-tiimi','KSPK-Tech -tiimi']],['Apulaistuottajat',[EL,'Madison Quarrystone']]],
    [['Tuotantopäällikkö (UPM)',['Leif Dimvägen']],['Tuotantoassistentti (PA)',['Brody Larkspurne']],['Projektipäällikkö (PM)',['Saaga Hiilosniemi']]],
    [['Tuotantokoordinaattorit',[CR_N.mira,'Ottavia Fiammaluce','Hugo Dimvass']],['Versionhallinta ja haarastrategia',['KSPK-Tech','Cody Ravenmarsh']]]]],
  ['Pelisuunnittelu',[
    [['Johtava pelisuunnittelija',['EricStudios']],['Pelisuunnittelijat',['KSPK-Tech -tiimi','Bartholomew Quillspark','Veera Kanervala']]],
    [['Ydinsilmukan suunnittelu',['EricStudios']],['Järjestelmäsuunnittelu',['Bartholomew Quillspark','Gustav Ljungtorpare']],['Pelaajan liikkeen tuntuma',['Urho Luotikallio','Jaxon Wildercombe']]],
    [['Taistelusuunnittelu',['Dmitri Frostkettle',CR_N.kai]],['Aseiden tuntuma ja iskun paino',['Tapani Kirvesmarja','Caleb Thistlewood']],['Jousen ballistiikka',['Avery Coldbrook',CR_N.sota]]],
    [['Selviytymismekaniikat',['Aino Pihkalampi','Yusuf Emberline']],['Kodin lämpö ja suoja',['Linnea Mosstjärn','Jalmari Uomakivi']]],
    [['Valmistus ja reseptit',['Orvo Kuokkaniitty',EL]],['Keittopata ja ruoanlaitto',['Pihla Mesimarja','Brooklyn Ashgrove']],['Viljely ja puiden kasvu',['Inkeri Pajukorpi',CR_N.chon]]],
    [['Rakentamisen suunnittelu',['Mateo Brasaleña','Sigrid Mosegrav']],['Rakenteiden kestävyys',['Holger Stenkummel','Dakota Fernhollow']]],
    [['Eteneminen ja tasot',['Kauko Tervapata']],['Saavutukset ja tavoitteet',['Helmi Usvakorpi','Freja Myrlykta']]],
    [['Kalastuksen suunnittelu',['Väinö Siimanpää','Vieno Viehekoski']],['Tärppikuviot ja koho',['Vieno Viehekoski','Saga Islyckan']],['Kalalajit ja esiintyvyys',['Oiva Karhunkämmen','Logan Pinehaven']]],
    [['Ulottuvuuksien suunnittelu',['Kerttu Routakivelä','Clementine Barrowby']],['Pomotaistelujen suunnittelu',['Lauri Kalmankivi',EL]],
      ['Ei-pelattavien hahmojen suunnittelija (NPC)',['Aatu Sammalvuori']]]]],
  ['Tarina ja käsikirjoitus',[
    [['Tarinan suunnittelu',['EricStudios']],['Käsikirjoitus',['Ilmari Riimuvaara','Leila Moonbarrow']],['Lisäkäsikirjoitus',['Agnes Nordskymning']]],
    [['Riimukivien ja kylttien tekstit',['Ilmari Riimuvaara','Hertta Kanervikko']],['Tarusto ja mytologia',['Helmi Usvakorpi','Saoirse Ní Cheothánach']],['Paikannimistö',['Raili Jäkälänummi','Veikko Louhenkorpi']]]]],
  ['Maailma ja tasosuunnittelu',[
    [['Maailman arkkitehti',['KSPK-Tech']],['Johtava tasosuunnittelija',['Oskar von Mossgard']]],
    [['Proseduraalinen maasto',['Oskar von Mossgard','Jiří Mlhovský']],['Korkeuskartat ja kohina',['Jiří Mlhovský','Wyatt Hollowbriar']]],
    [['Biomien suunnittelu',['Raili Jäkälänummi',CR_N.ivy]],['Metsät ja kasvillisuus',['Impi Koivunkerä','Wendelin Nebelhorn']],['Vesistöt ja rannat',['Martta Kuohulahti','Rhydian ap Niwlwyn']]],
    [['Löytöpaikat ja kohteiden sijoittelu',['Clementine Barrowby','Edvin Brasvik']],['Siemenet ja maailmojen satunnaisuus',['KSPK-Tech',EL]],
      ['Luolastot ja Hautakumpu',['Clementine Barrowby',CR_N.sumi]],['Ulottuvuuksien generaattorit',['Kerttu Routakivelä','Lempi Huurrekallio']]]]],
  ['Ohjelmointi',[
    [['Johtava ohjelmoija',['KSPK-Tech']],['Pääohjelmoijat',['KSPK-Tech -tiimi','Chen Lumenbrook',EL]]],
    [['Pelimoottori ja pääsilmukka',['KSPK-Tech -tiimi','Chen Lumenbrook']],['Muistinhallinta ja roskienkeruu',['Defne Sisdağı','Måns Ropvind']],['Ajoitus ja ruudunpäivitys',['Garrett Oakhurst-Vale']]],
    [['Grafiikkaohjelmointi',['Toivo Kelokanerva']],['Varjostimet',['Giulia Ventoluce',CR_N.leo]],['Varjokartat ja kaskadit',['Toivo Kelokanerva','Ivar Kolbrännare']],
      ['Yksityiskohtaisuustasot (LOD)',['Akseli Nuotiola','Chase Kindlewood']],['Instanssipiirto ja yhdistäminen',[CR_N.wei]]],
    [['Fysiikka',['Urho Luotikallio',CR_N.timo]],['Törmäystunnistus',['Urho Luotikallio']]],
    [['Tekoälyohjelmoijat (AI)',['Aiko Riverfern','Arvo Halkopinola']],['Reitinhaku',['Arvo Halkopinola',CR_N.aarav]],['Laumat ja perhekäyttäytyminen',['Wanjiru Embergale','Zawadi Mwezi-Moto']]],
    [['Animaatiojärjestelmä',[CR_N.nora]],['Käänteinen kinematiikka',['Henrik Bogwhistle','Valter Ekdungberg']]],
    [['Pelijärjestelmät',['KSPK-Tech','Bartholomew Quillspark']],['Rakennusjärjestelmä',['Orvo Kuokkaniitty','Axel Granhyddan']],['Kalastusfysiikka',['Väinö Siimanpää',CR_N.sam]],['Siiman simulaatio',[CR_N.zoe]]],
    [['Tallennus ja maailmat',['Lyydia Tuohikontti','Tomasz Ashkettle']],['Tallennusmuodon versiointi',['Tomasz Ashkettle']]],
    [['Ääniohjelmointi',['Sven Hjortlykta','Edvin Brasvik']],['Musiikkijärjestelmä',['KSPK-Tech',EL]],['Käyttöliittymäohjelmointi',['Priya Lanternwick','Alice Fjällgläntan']]],
    [['Mobiiliversio',['KSPK-Tech','Anouk van Nevelrand']],['Kosketusohjaus ja eleet',[CR_N.yun]]],
    [['Suorituskyky ja optimointi',['KSPK-Tech -tiimi','Defne Sisdağı']],['Automaattinen laadunsäätö',['Garrett Oakhurst-Vale']],['Kehitystyökalut',['Kaarel Udusoo','Ukko Salamaluoto']]]]],
  ['Grafiikka',[
    [['Taiteellinen johtaja',['EricStudios']],['Apulaistaiteellinen johtaja',['Elodie Brumeval']]],
    [['Konseptitaide',['Elodie Brumeval','Aurèle Brumecœur',CR_N.ruri]],['Värikäsikirjoitus',['Aurèle Brumecœur']]],
    [['Hahmomallit',['Lucía Pinecandle','Mckenzie Stormcrest']],['Olentomallit',['Amara Stonequill',CR_N.luna]],['Pomojen mallit',['Elodie Brumeval','Amara Stonequill']]],
    [['Esineet ja aseet',['Tapani Kirvesmarja']],['Rakennusosat',['Sigrid Mosegrav']],['Ympäristöartisti',['Þórdís Hrímnirsdóttir']],['Tekninen artisti',['Ivar Kolbrännare']]],
    [['Tekstuurit ja materiaalit',['Nelli Paasiranta']],['Proseduraaliset tekstuurit',['Nelli Paasiranta',CR_N.ben]]],
    [['Logo',['EricStudios']],['Typografia',['Siiri Hiidenhovi']],['Valikkotaustat',['Ximena Bruma del Lago']]]]],
  ['Kamera ja valaisu',[   // v3.69 käyttäjä: elokuvatuotannon kamerakunta
    [['Pääkuvaaja (DP)',['Joonatan Revontaival']],['1. kamera-assistentti / tarkentaja (AC)',['Elsa Vinterdröm']],['2. kamera-assistentti (AC)',['Reino Tuulenkaato']]],
    [['Digitaalisen kuvan teknikko (DIT)',['Maj-Britt Ljungfrost']],['Kakkoskameran operaattori (B-Cam)',['Rowan Mistbrook']]],
    [['Intron kameralento',['Elsa Vinterdröm']],['Valaistus',['Giulia Ventoluce']],['Auringonsäteet ja linssiheijastukset',['Joonatan Revontaival']]]]],
  ['Visuaaliset tehosteet',[
    [['Visuaalisten tehosteiden johtaja / artisti (VFX)',['Onni Kipinäsalo']],['Tehostetaiteilijat',['Olumide Starforge','Kalervo Myrskyluoto',EL]]],
    [['Fyysisten erikoistehosteiden tekijä (SPFX)',['Kalervo Myrskyluoto']],['Tietokonegrafiikka-artisti (CG)',['Nelli Paasiranta',CR_N.ben]],
      ['Liikkeenkaappausteknikko / -animaattori (Mocap)',['Henrik Bogwhistle',CR_N.elpida]],['Digitaalisen jälkikäsittelyn värimäärittelijä (DI)',['Aurèle Brumecœur']]],
    [['Partikkelijärjestelmät',['Onni Kipinäsalo','Olumide Starforge']],['Savu ja höyry',['Kalervo Myrskyluoto']],['Veri ja haavat',['Signe Dimmudde']]],
    [['Taivas, pilvet ja sää',['Joonatan Revontaival']],['Usva ja sumu',['Helmi Usvakorpi',CR_N.arun]],['Kalmanummen parantuminen',['Impi Koivunkerä',CR_N.ann]]]]],
  ['Animaatio',[
    [['Johtava animaattori',[CR_N.nora]],['Animaattorit',['Henrik Bogwhistle','Aiko Riverfern',CR_N.elpida]]],
    [['Pelaajan liikeanimaatiot',['Henrik Bogwhistle']],['Lyönnit ja iskut',['Caleb Thistlewood']]],
    [['Olentojen animaatiot',['Aiko Riverfern',CR_N.elpida]],['Pomojen herätys ja kuolema',['Lauri Kalmankivi',CR_N.noa]],['Kalastuksen animaatiot',['Vieno Viehekoski',CR_N.zoe]]]]],
  ['Ääni',[
    [['Äänisuunnittelun johtaja',['EricStudios']],['Äänisuunnittelijat',['EricStudios-tiimi','Sven Hjortlykta','Hilja Marjanvarpu']],['Ääniteknillinen johtaja',['KSPK-Tech']]],
    [['Foley-äänitys',['Hilja Marjanvarpu','Paavo Pajunpilli']],['Kenttä-äänitys',['Rhydian ap Niwlwyn','Måns Ropvind']]],
    [['Olentojen vokalisaatiot',['Ingrid Thornwhistle','Paavo Pajunpilli']],['Pomojen äänimaailma',['Lauri Kalmankivi',EL]]],
    [['Äänekkyyden normalisointi (LUFS)',['KSPK-Tech',EL]],['Iskuäänten kerrostus',['Sven Hjortlykta','Dakota Fernhollow']],['Silmukoiden saumaus ja ristihäivytys',['KSPK-Tech','Sven Hjortlykta']]],
    [['Äänitehosteiden leikkaaja / suunnittelija (SFX)',['Hilja Marjanvarpu','Dakota Fernhollow']],['Jälkiäänittäjä / -miksaaja (ADR)',['Paavo Pajunpilli']],
      ['Ääninäyttelijä / -ohjaaja (VO)',['Oiva Karhunkämmen',CR_N.sarnai]],['Dialogileikkaaja (DX)',['Lyydia Tuohikontti']]],
    [['Taustaäänien leikkaaja (BG)',['Rhydian ap Niwlwyn']],['Musiikki- ja tehostemiksaaja (M&E)',['KSPK-Tech','Paavo Pajunpilli']],['Ääniassistentti (PA)',['Nooa Kaikulampi']]],
    [['Sää- ja tunnelmakerrokset',['Ingrid Thornwhistle']],['Käyttöliittymän äänet (UI SFX)',[CR_N.jade,'Maja Rimfrostén']],
      ['Spatiaalinen ääni ja 3D-panorointi',['Sven Hjortlykta',CR_N.minato]],['Konvoluutiokaiku',['Edvin Brasvik']]],
    [['Äänimiksaus',['KSPK-Tech','Paavo Pajunpilli']],['Masterointi',['KSPK-Tech']],['Äänen integrointi',['Edvin Brasvik']]]]],
  ['Musiikki',[
    [['Säveltäjä',['EricStudios']],['Musiikkituotanto',['EricStudiosin Sinfoniaorkesteri']]],
    [['Musiikkileikkaaja / -koordinaattori (MX)',['KSPK-Tech',EL]],['Lopetuskohtien leikkaus',['KSPK-Tech']],['Adaptiivinen musiikki',['KSPK-Tech','Mikael Tiderunner']]]]],
  ['Käyttöliittymä ja käyttökokemus',[
    [['Käyttöliittymäsuunnittelu',['Priya Lanternwick']],['Käyttöliittymäartisti (UI)',['Siiri Hiidenhovi']],['Käyttäjäkokemussuunnittelija (UX)',['Harper Lanternhill']]],
    [['HUD ja kuvakkeet',['Siiri Hiidenhovi',CR_N.han]],['Kartta ja minikartta',['Veikko Louhenkorpi']],['Mobiilikäyttöliittymä',['Anouk van Nevelrand',CR_N.krit]]],
    [['Käytettävyystutkimus',[CR_N.ananya]],['Saavutettavuus',['Ottavia Fiammaluce']],['Opastus ja vihjeet',['Saaga Hiilosniemi',CR_N.ann]]]]],
  ['Tasapainotus ja pelitalous',[
    [['Tasapainotuksen johtaja',['KSPK-Tech -tiimi']],['Tasapainosuunnittelijat',['Kauko Tervapata','Nadia Fernsworth']]],
    [['Taistelu ja vahinko',['Kauko Tervapata','Gustav Ljungtorpare']],['Pomojen vaikeustaso',['Lauri Kalmankivi']],['Kokemuskäyrä',['Kauko Tervapata',CR_N.shirin]]],
    [['Talous ja resurssit',['Nadia Fernsworth']],['Pudotustodennäköisyydet',['Ödön Ködvári']]]]],
  ['Laadunvarmistus',[
    [['Laadunvarmistuksen johtaja',['EricStudios']],['Testauspäällikkö',[EL]],['Apulaistestauspäällikkö',['Madison Quarrystone']]],
    [['Automaattitestaus',['KSPK-Tech','Mikael Tiderunner']],['Regressiotestaus',['Mikael Tiderunner','Freja Myrlykta']],['Seed- ja karttatestaus',['Cody Ravenmarsh']]],
    [['Laitteistoyhteensopivuus',['Jordyn Smokebrook',CR_N.ian]],['Mobiilitestaus',[CR_N.yun,'Lalligaattori']],['Pelattavuustestaus',['Elli Kumpurinne','Eemil Padankansi']],
      ['Pomotaistelujen testaus',['Björn Isbrygga','Astrid Vargskugga']]],
    [['Pelitestaajat (QA)',['Martta Kuohulahti','Eemil Padankansi','Elli Kumpurinne','Tuulikki Varpusniitty']],['',['Björn Isbrygga','Astrid Vargskugga','Saga Islyckan','Fiona McTinderbox']],
      ['',[CR_N.emily,CR_N.ray,CR_N.lily,CR_N.tom]],['',[CR_N.seo,CR_N.do_,CR_N.haruka,CR_N.vu]],['',[CR_N.laila,CR_N.uljana,'Pedro Fogaréu',EL]]]]],
  ['Lokalisointi ja kieli',[
    [['Suomenkielinen teksti',['EricStudios-tiimi']],['Oikoluku',['Lyydia Tuohikontti','Kaarel Udusoo']],['Kansainväliset merkistöt',[CR_N.wei,CR_N.nino]],['Lokalisointitestaaja (Loc QA)',['Tuulikki Varpusniitty']]]]],
  ['Julkaisu, markkinointi ja yhteisö',[
    [['Julkaisupäällikkö',['KSPK-Tech']],['Julkaisuputki',['KSPK-Tech -tiimi']]],
    [['Yhteisöpäällikkö',['EricStudios']],['Videotuotanto',['EricStudios-tiimi']],['Palautteen käsittely',['Venla Kotkanpesä',CR_N.sarnai]]]]],
  ['Hallinto ja tuki',[
    [['Talous',['Ödön Ködvári']],['Lakiasiat',['Brooklyn Ashgrove']],['Toimiston kahvinkeitin',['Pannu II']]]]],
  ['Kalastuskonsultti',[[['',['Väinö Siimanpää']]]],0,'(väittää yhä, että se hauki oli kaksi metriä)'],
  ['Erityiskiitokset',[[['',['Saaren peurat ja villikarjut','Jokainen susi, joka hävisi']],['',['Metso, joka ei koskaan lentänyt kauas','Kalmanvartija – lepää rauhassa']]]]],
  ['Hiidenmaan tekivät',[[['',['EricStudios-tiimi','KSPK-Tech -tiimi']]]],1]];
function endEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);}
function endName(n){const m=/^(.*?)\s*(\([^()]*\))$/.exec(n);return m?'<bdi>'+endEsc(m[1])+'</bdi> <span class="enPy">'+endEsc(m[2])+'</span>':'<bdi>'+endEsc(n)+'</bdi>';}   // pinyin / latinointi pienemmällä
function endRole(r){const m=/^(.*?)\s*\(([^()]*)\)$/.exec(r);return m?endEsc(m[1])+' <span class="enAb">'+endEsc(m[2])+'</span>':endEsc(r);}   // v3.69 lyhenne (SFX, AD …) pienempänä
/* v3.69 käyttäjä: ennen tekijöitä kappale (kiitos pelaajalle + tarinan synty), lopussa tekijänoikeudet, vuosiluku ja oikeudet */
const END_INTRO='Kiitos, että lähdit kanssamme matkaan. Hiidenmaan tarina sai alkunsa yhdestä ajatuksesta – saaresta, jonka muinaiset kalmat eivät saaneet levätä – '+
  'ja kasvoi luonnos luonnokselta, riimu riimulta siksi maailmaksi, jonka juuri kuljit läpi.';
const END_YEAR=2026;
const END_COPY=['© '+END_YEAR+' EricStudios ja KSPK-Tech. Kaikki oikeudet pidätetään.',
  'Hiidenmaa, Hiidenmaa-logo, pelin tarina, hahmot, kuvat, musiikki ja äänet ovat tekijöidensä omaisuutta. Pelin tai sen osien luvaton kopiointi, levitys ja muokkaus on kielletty.',
  'Pelin tarina, hahmot ja tapahtumat ovat kuvitteellisia; yhtäläisyydet todellisiin henkilöihin tai tapahtumiin ovat sattumaa.',
  'three.js © three.js-tekijät (MIT-lisenssi) · Fontit Alegreya Sans, Cinzel, Cinzel Decorative, EB Garamond ja Uncial Antiqua (SIL Open Font License)'];
function endRollHtml(){let h='<svg class="enLogoS" viewBox="0 0 1000 230" aria-label="Hiidenmaa">'+(window.__logoSvg?window.__logoSvg('R'):'')+'</svg><div class="enPre">EricStudios ja KSPK-Tech esittävät</div>';
  h+='<div class="enIntro">'+endEsc(END_INTRO)+'</div>';
  for(const [hd,groups,big,note] of CREDITS){h+='<div class="enSec"><div class="enH">'+endEsc(hd)+'</div>';
    for(const rows of groups){h+='<div class="enG">';   // v3.63 ryhmä: samaan aiheeseen liittyvät tehtävät tiiviisti, iso väli ryhmien välissä
      for(const [role,ns] of rows)h+='<div class="enR">'+(role?'<div class="enRole">'+endRole(role)+'</div>':'')+ns.map(n=>'<div class="enN'+(big?' big':'')+'">'+endName(n)+'</div>').join('')+'</div>';
      h+='</div>';}
    if(note)h+='<div class="enSm">'+endEsc(note)+'</div>';h+='</div>';}
  /* v4.57 käyttäjä 17.12.: aina "Sinulle" – ei pelaajan nimeä, vaikka nimi olisi asetettu */
  h+='<div class="enSec enFin" id="enFin"><div class="enH">Suurimmat kiitokset:</div><div class="enN fin">Sinulle</div><div class="enSm">– joka kuljit Hiidenmaan loppuun asti. Kiitos, että pelasit.</div></div>';
  h+='<div class="enCopy" id="enCopy">'+END_COPY.map((t,i)=>'<div'+(i?' class="enCopyS"':'')+'>'+endEsc(t)+'</div>').join('')+'</div>';   // v3.69 viimeisenä (pysähtyy kiitosten kanssa ruutuun)
  return h;}

/* ---------------- RUUTU ---------------- */
const END_IMG_N=23;   // img/credits/c01.jpg … (pelistä renderöidyt kuvat, v3.61)
function endBuild(){if(END.el)return;const d=document.createElement('div');d.id='endS';d.hidden=true;
  d.innerHTML='<div class="enCt"><div class="enBack"></div><div class="enBack"></div><div class="enPhs"></div><canvas class="enFx"></canvas><div class="enVig"></div><div class="enRoll"></div></div>'+
    '<svg class="enLogo" viewBox="0 0 1000 230" aria-label="Hiidenmaa"></svg>';
  document.body.appendChild(d);END.el=d;END.ct=d.querySelector('.enCt');END.backs=[...d.querySelectorAll('.enBack')];END.phs=d.querySelector('.enPhs');
  END.fx=d.querySelector('.enFx');END.roll=d.querySelector('.enRoll');END.logo=d.querySelector('.enLogo');
  END.logo.innerHTML=window.__logoSvg?window.__logoSvg('E'):'<text x="500" y="160" text-anchor="middle" font-size="150" fill="#bbb" font-family="Uncial Antiqua,serif">HIIDENMAA</text>';
  for(const ev of ['mousedown','mouseup','click','touchstart','touchend','wheel','contextmenu'])d.addEventListener(ev,e=>{e.stopPropagation();if(e.cancelable)e.preventDefault();},{passive:false});}
function endRollStart(){const R=END.roll;R.innerHTML=endRollHtml();const H=innerHeight,fin=R.querySelector('#enFin'),cp=R.querySelector('#enCopy');
  const fc=fin?(fin.offsetTop+(cp?cp.offsetTop+cp.offsetHeight:fin.offsetTop+fin.offsetHeight))/2:R.offsetHeight;   /* v3.69 kiitokset + tekijänoikeudet keskelle */END.y0=H+20;END.y1=H/2-fc;END.ry=END.y0;
  {const it=R.querySelector('.enIntro'),ib=it?it.offsetTop+it.offsetHeight:0;END.sA=clamp(END.y0-H*END_T.introY+ib,0,(END.y0-END.y1)*.5);}   // v3.70 alkukappale ohi, kun sen alareuna on ruudun yläneljänneksessäR.style.transform='translate(-50%,'+END.y0+'px)';
  END.fxS=null;END.imgs=[];END.imgI=0;END.imgT=-1.5;END.backI=0;endImgList(l=>{END.list=l;});}
/* v3.70 käyttäjä: alkukappale rullaa 1/introK nopeudella, sen jälkeen nopeus kasvaa pehmeästi (accel s, smoothstep) tasaiseen nopeuteen vn;
   kokonaisaika ennallaan (T1), joten vn = (S + (K−1)·sA) / (T − accel·(1−1/K)/2). */
function endRollS(t,T0,T1){const S=END.y0-END.y1,T=T1-T0,K=END_T.introK,Tr=END_T.accel,sA=Math.min(END.sA||0,S*.5),den=T-Tr*(1-1/K)/2;
  if(!(den>1)||!(S>0))return S*clamp((t-T0)/Math.max(1,T),0,1);const vn=(S+(K-1)*sA)/den,vs=vn/K,tA=sA/vs,tau=Math.max(0,t-T0);
  if(tau<tA)return vs*tau;if(tau<tA+Tr){const u=(tau-tA)/Tr;return sA+Tr*(vs*u+(vn-vs)*(u*u*u-u*u*u*u/2));}
  return Math.min(S,sA+Tr*(vs+vn)/2+vn*(tau-tA-Tr));}
function endRollTick(dt){const t=END.t,D=END.D,T0=2,T1=Math.max(T0+10,D-9);const s=END.ph===3?endRollS(t,T0,T1):END.y0-END.y1;
  END.ry=END.y0-s;END.roll.style.transform='translate(-50%,'+END.ry.toFixed(1)+'px)';endFxTick(dt);endImgsTick(dt);}

/* valoanimaatio: hitaasti huojuvat valokiilat ylhäältä ja leijuva pöly (mustavalkoinen, kevyt 2D-kanvaasi puolikkaalla tarkkuudella) */
function endFxTick(dt){const c=END.fx,W=Math.max(2,innerWidth>>1),H=Math.max(2,innerHeight>>1);if(c.width!==W||c.height!==H){c.width=W;c.height=H;}const g=c.getContext('2d'),t=performance.now()/1000;
  if(!END.fxS){const R=mulberry32(77);END.fxS={b:[0,1,2,3].map(i=>({x:.18+i*.22+R()*.08,w:.05+R()*.06,s:.05+R()*.05,p:R()*TAU,a:.05+R()*.05})),m:Array.from({length:110},()=>({x:R(),y:R(),z:.3+R()*.7,p:R()*TAU,v:.006+R()*.012}))};}
  const S=END.fxS;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  for(const b of S.b){const sw=Math.sin(t*b.s+b.p),x0=(b.x+sw*.05)*W,x1=(b.x+sw*.05+.18*Math.sin(t*b.s*.7+b.p))*W,w0=b.w*W*.4,w1=b.w*W*2.2,al=b.a*(.65+.35*Math.sin(t*.31+b.p*2));
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,255,255,'+al.toFixed(3)+')');gr.addColorStop(.7,'rgba(255,255,255,'+(al*.25).toFixed(3)+')');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(x0-w0,0);g.lineTo(x0+w0,0);g.lineTo(x1+w1,H);g.lineTo(x1-w1,H);g.closePath();g.fill();}
  {const gr=g.createRadialGradient(W*.5,-H*.1,0,W*.5,-H*.1,H*.9);gr.addColorStop(0,'rgba(255,255,255,'+(.07+.03*Math.sin(t*.4)).toFixed(3)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}
  for(const m of S.m){m.y-=m.v*m.z*dt;m.x+=Math.sin(t*.3+m.p)*.004*dt;if(m.y<-.02){m.y=1.02;m.x=Math.random();}const a=(.25+.5*Math.abs(Math.sin(t*.8+m.p)))*m.z,s=(.6+m.z*1.6);
    g.fillStyle='rgba(255,255,255,'+(a*.55).toFixed(3)+')';g.fillRect(m.x*W,m.y*H,s,s);}
  g.globalCompositeOperation='source-over';}

/* taustakuvat: pelistä renderöidyt kuvat + pelaajan omat kuvakaappaukset (kohdissa 2, 9 ja 16; puuttuvat korvataan muilla) */
function endImgList(cb){const base=[];for(let i=1;i<=END_IMG_N;i++)base.push('img/credits/c'+String(i).padStart(2,'0')+'.jpg');
  shotLoad(sh=>{const l=base.slice();[2,9,16].forEach((p,i)=>{if(sh[i])l.splice(p,0,sh[i]);});cb(l);});}
/* v3.61 käyttäjä: kuvat sivuilla (vuorotellen vasen/oikea) nousevat alhaalta ylös HITAAMMIN kuin teksti (jäävät jälkeen, parallaksi) ja katoavat yläreunaan */
function endImgsTick(dt){const L=END.list;if(!L||!L.length)return;END.imgT-=dt;const W=innerWidth,H=innerHeight,w=Math.min(W*.23,440),h=w*9/16;
  const vT=Math.max(1,(END.y0-END.y1)/Math.max(10,END.D-11)),v=Math.max((H+h)/26,vT*.42);   // kuvat ~42 % tekstin nopeudesta
  if(END.imgT<=0&&END.ph===3&&END.t<END.D-(H+h)/v*.6){END.imgT=Math.max(3.2,(END.D-16)/L.length);const src=L[END.imgI%L.length],side=END.imgI%2?1:-1;END.imgI++;
    const e=document.createElement('div');e.className='enPh';const im=new Image();im.decoding='async';im.src=src;e.appendChild(im);END.phs.appendChild(e);const R=Math.random;
    END.imgs.push({e,im,y:H+12,x:W/2+side*W*(.33+(R()-.5)*.03)-w/2,w,h,rot:(R()-.5)*2.4,z0:1.03+R()*.04,dx:(R()-.5)*W*.015});
    const B=END.backs[END.backI++%2],O=END.backs[END.backI%2];B.style.backgroundImage='url("'+src+'")';B.style.opacity=.2;O.style.opacity=0;}
  for(let i=END.imgs.length-1;i>=0;i--){const q=END.imgs[i];q.y-=v*dt;const u=clamp(1-(q.y+q.h)/(H+q.h),0,1),a=sstep(0,.14,u)*(1-sstep(.86,1,u));
    q.e.style.width=q.w+'px';q.e.style.height=q.h+'px';q.e.style.opacity=(a*.85).toFixed(3);
    q.e.style.transform='translate('+(q.x+q.dx*u).toFixed(1)+'px,'+q.y.toFixed(1)+'px) rotate('+q.rot.toFixed(2)+'deg)';q.im.style.transform='scale('+(q.z0+.08*u).toFixed(4)+')';
    if(q.y<-q.h-20){q.e.remove();END.imgs.splice(i,1);}}}
function endImgsClear(){for(const q of END.imgs)q.e.remove();END.imgs=[];if(END.backs)for(const b of END.backs){b.style.opacity=0;}}

/* ---------------- PELAAJAN KUVAKAAPPAUKSET (3 / maailma, IndexedDB 'hmo_kuvat') ----------------
   Otetaan automaattisesti hyvällä hetkellä (päivä, ulkona, ei paneelia, ei veden alla): ensimmäinen 4 min pelin jälkeen, sitten 9 min välein kunnes 3,
   sen jälkeen vanhin vaihdetaan 30 min välein. Kuva 640 × 360 JPEG piirron jälkeen (main.js frame → shotGrab). */
const SHOT={acc:0,want:false,db:null,busy:false,gap:[240,540,540],re:1800,n:-1,slot:-2};
function shotDb(cb){if(SHOT.db)return cb(SHOT.db);try{const r=indexedDB.open('hmo_kuvat',1);r.onupgradeneeded=()=>r.result.createObjectStore('shots');r.onsuccess=()=>{SHOT.db=r.result;cb(SHOT.db);};r.onerror=()=>cb(null);}catch(e){cb(null);}}
function shotKey(){const g=typeof netShotKey==='function'?netShotKey():'';if(g)return g;   /* v4.53 vieraan omat kuvat */return shotKeyOf(curList,typeof curSlot==='number'?curSlot:0,MAP_ID,SEED);}   /* v4.44 moninpelilistalla 'mp<i>:…' */
/* v4.44 maailman siirto/kopio listalta toiselle (save.js worldMove): kuvat uudelle avaimelle (del = vanha pois) */
function shotCopy(a,b,del){shotDb(db=>{if(!db)return;try{const tx=db.transaction('shots','readwrite'),st=tx.objectStore('shots'),q=st.get(a);q.onsuccess=()=>{if(Array.isArray(q.result)&&q.result.length){st.put(q.result,b);if(del)st.delete(a);}};}catch(e){}});}
function shotGet(cb){shotDb(db=>{if(!db)return cb([]);try{const q=db.transaction('shots').objectStore('shots').get(shotKey());q.onsuccess=()=>cb(Array.isArray(q.result)?q.result:[]);q.onerror=()=>cb([]);}catch(e){cb([]);}});}
function shotPut(a){shotDb(db=>{if(!db)return;try{db.transaction('shots','readwrite').objectStore('shots').put(a,shotKey());}catch(e){}});}
function shotLoad(cb){let done=false;const fin=v=>{if(!done){done=true;cb(v);}};setTimeout(()=>fin([]),1500);shotGet(a=>fin(a.map(s=>s.d).filter(Boolean)));}
function shotTick(dt){if(state!=='play'||!started||END.ph||openPanel||P.dead||P.inDun||(typeof curSlot!=='number'||curSlot<0)&&!(typeof netShotKey==='function'&&netShotKey()))return;
  if(SHOT.slot!==shotKey()){SHOT.slot=shotKey();SHOT.n=-1;SHOT.acc=0;shotGet(a=>{SHOT.n=a.length;});return;}if(SHOT.n<0)return;
  SHOT.acc+=dt;const need=SHOT.n<3?SHOT.gap[SHOT.n]:SHOT.re;if(SHOT.acc<need||SHOT.busy)return;
  if(lightK<.7||P.swim||(typeof CAM_UW!=='undefined'&&CAM_UW>0)||P.subm||mobs.some(m=>!m.dead&&m.def.ai!=='flee'&&m.def.ai!=='neutral'&&dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)<400))return;
  SHOT.want=true;}
function shotGrab(){SHOT.want=false;SHOT.acc=0;try{const src=renderer.domElement,W=640,H=360,c=document.createElement('canvas');c.width=W;c.height=H;const sw=src.width,sh=src.height,k=Math.max(W/sw,H/sh),w=sw*k,h=sh*k;
    c.getContext('2d').drawImage(src,(W-w)/2,(H-h)/2,w,h);const d=c.toDataURL('image/jpeg',.74);if(d.length<8000)return;SHOT.busy=true;
    shotGet(a=>{a=a.slice();if(a.length>=3){a.sort((x,y)=>x.t-y.t);a.shift();}a.push({t:Date.now(),d});shotPut(a);SHOT.n=a.length;SHOT.busy=false;});}catch(e){SHOT.busy=false;}}
