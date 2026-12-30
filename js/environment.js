/* Hiidenmaa – environment.js
   Päivä/yö, sää, valot, selviytymismekaniikat (nälkä, kylmä, lepo) */
'use strict';

/* ---------------- SURVIVAL / ENV ---------------- */
const DAY_LEN=720;
function isNight(){return dayT<.21||dayT>.79;}
function sheltered(x,y,z){if(P.inDun)return true;raycaster.set(_tmpV.set(x,y+1.7,z),_tmpV2.set(0,1,0));raycaster.far=14;return raycaster.intersectObjects(pieceRoots,true).length>0;}
function nearFire(x,z,r=5.5){for(const p of pieces)if(isFirePiece(p.t)&&(fireLit(p)?dist2(p.x,p.z,x,z)<r*r:emberOn(p)&&dist2(p.x,p.z,x,z)<(r*EMBER_WARM_R)**2))return true;return false;}   // v3.02 hiilos lämmittää puolella säteellä
let shelterCache=false,fireCache=false,envTick=0,indoorT=0,indoorK=0;
const cIndoor=new THREE.Color(0x6a5a48);
/* v4.28 KORJAUKSET 174: taivaan valon sävy vaihtui ennen hyppäyksenä (light > .3 → päivä) ja koko maisema tummui illalla yhdellä kertaa.
   Nyt yöstä päivään liukuen valon välillä HEMI_X. */
const HEMI_DAY=0xcfe4ff,HEMI_NIGHT=0x6a7fa8,HEMI_X=[.1,.6],_cHemiDay=new THREE.Color();
// Yksinkertainen valofysiikka: suojassa ja seinien ympäröimänä taivaanvalo himmenee ja sininen sävy poistuu.
const _dirs=[];for(let i=0;i<8;i++){const a=i/8*TAU;_dirs.push(new THREE.Vector3(Math.cos(a),0,Math.sin(a)));}
const _inO=new THREE.Vector3();   // v2.41
function indoorScore(){if(P.inDun||!shelterCache)return 0;let h=0;const o=_inO.set(P.pos.x,P.pos.y+1.1,P.pos.z);for(const d of _dirs){raycaster.set(o,d);raycaster.far=6;if(raycaster.intersectObjects(pieceRoots,true).length)h++;}return h>=5?1:h>=3?.5:0;}
const WEATHERS={
  selkea:{n:'Selkeää',fog:1,dark:0,rain:0,cloud:.2},
  pilvi:{n:'Pilvistä',fog:.85,dark:.25,rain:0,cloud:.8},
  tuuli:{n:'Tuulista',fog:.9,dark:.12,rain:0,wind:1,cloud:.5},
  tihku:{n:'Tihkusadetta',fog:.72,dark:.3,rain:.35,cloud:.92},
  sade:{n:'Sadetta',fog:.6,dark:.45,rain:1,cloud:1},
  myrsky:{n:'Myrsky',fog:.45,dark:.65,rain:1.4,wind:1.6,storm:1,cloud:1},
  lumi:{n:'Lumisadetta',fog:.5,dark:.35,rain:0,snow:1,cloud:.92},
  sumu:{n:'Sumua',fog:.15,dark:.2,rain:0,cloud:.55},
};
const WMSG={sade:'Alkaa sataa.',tihku:'Alkaa tihuttaa.',myrsky:'Myrsky nousee!',lumi:'Alkaa sataa lunta.',sumu:'Sumu nousee.',tuuli:'Tuuli yltyy.'};
let snowK=0;
function highGround(){return !P.inDun&&(P.pos.y>20||biomeHere(P.pos.x,P.pos.z)==='mountain');}
function wxMsg(w){msgA(WMSG[w],'',{bg:1,ttl:45,ok:()=>weather.cur===w&&!P.inDun});}   /* v4.92 sää vaihtui: ilmoitus vain, jos sää on yhä sama (notices.js) */
function updateWeather(){if(playTime<weather.until)return;const r=Math.random(),prev=weather.cur;
  let w=r<.34?'selkea':r<.54?'pilvi':r<.64?'tuuli':r<.74?'tihku':r<.86?'sade':r<.92?'myrsky':'sumu';
  if(highGround()&&(w==='sade'||w==='tihku'||w==='myrsky'))w='lumi';
  weather.cur=w;weather.until=playTime+(w==='myrsky'?90+Math.random()*90:150+Math.random()*180);
  if(w!==prev&&!P.inDun&&WMSG[w])wxMsg(w);}
const cSkyDay=new THREE.Color(0x87a9c2),cSkyDusk=new THREE.Color(0xc98a64),cSkyNight=new THREE.Color(0x070b14),cGrey=new THREE.Color(0x7d858c),cFlash=new THREE.Color(0xe8f0ff),cTmp=new THREE.Color(),cSun=new THREE.Color(),cSunLow=new THREE.Color(0xffa060);
/* v2.42: toteutus vaihtui – ks. hmLift (render.js); alla alkuperäinen kuvaus. v2.33: avoimet biomit (niitty, ranta, nummi, tunturi, rakka, vuori, huiput, suo, meri): varjot 40 % vaaleammat. Osa auringosta siirtyy
   aurinkoväriseksi tasaiseksi valoksi (shAmb), joten valaistu maa pysyy yhtä kirkkaana. Metsissä (koivu, korpi, kangas, aarni) ennallaan. Häivytys hidas. */
const OPEN_BIOMES=new Set(['meadow','beach','sea','moor','tunturi','rakka','mountain','peak','suo']),OPEN_SH=.46,OPEN_RATE=.35;let openK=0;
/* v2.34: muualla (metsät) varjot 20 % vaaleammat. Vuorokausi: kirkkaimpaan aikaan varjot vielä 15 % vaaleammat, pimeimpään 15 % tummemmat
   (varjon syvyys × 0,85…1,15 auringon korkeuden mukaan). Syvyys 1 = alkuperäinen varjo; k = 1 − syvyys siirtyy auringosta tasaiseksi valoksi. */
/* v4.33 käyttäjä ("pelin kokonaiskontrasteja, esim. varjo ja valo, hieman pienemmälle; ulottuvuuksissa valojen tehoa pienemmälle ja ulottuvuudet
   paljon pimeämmiksi"): aurinko × SUN_LUX ja varjot vaaleampia (FOREST_SH .2 → .26, OPEN_SH .4 → .46). Ulottuvuuksissa (P.realm) pistevalot
   × REALM_LK ja kantama × REALM_LD (realmLightTick + ai.js updateStations), taustavalo × REALM_AMB. Hautakumpu ja maailma ennallaan.
   v4.33 käyttäjä 2. pyyntö ("ulottuvuuksia vieläkin pimeämmiksi"): valot .55 → .36, kantama .72 → .6, taustavalo .45 → .22, usva .5 → .32. */
const SUN_LUX=.93,REALM_LK=.36,REALM_LD=.6,REALM_AMB=.22,REALM_MIST=.32;   /* REALM_MIST: usvan ja höyryn sävy × (dungeons.js smkDraw) */
function realmLightTick(){const R=(+SET.lightRange||17)*(P.inDun&&P.realm?REALM_LD:1);if(LIGHTS[0].distance!==R){for(const l of LIGHTS)l.distance=R;torchFill.distance=R+1;}}
function realmLK(){return P.inDun&&P.realm?REALM_LK:1;}
const FOREST_SH=.26,SH_TOD=.15,SH_FILL=.3;let shDepth=1;const cShA=new THREE.Color();
let lightK=1,wCloud=.2,wDark=0,wFog=1,wRain=0,wSnow=0,wWind=0,flash=0,nextBolt=0,aarniK=0,stormT=5,stormMsgT=0;
const cAarni=new THREE.Color(0x26302a);
/* v2.49 KALMANUMMEN USVA: nummelle astuessa usva sakenee ja maailma harmaantuu hitaasti (~8 s). Voimakkuus päivän numerosta: MOOR_P = 50 %
   päivistä täysi (1), muina 0,3–0,55. Harmaus = sumun/taivaan väri kohti cMoor + kankaan värikylläisyys (CSS saturate, vain muuttuessa). */
/* v4.17 käyttäjä: pomotaistelun alueella usvaa vähemmän – kaikilla esiasetuksilla BOSS_FOG_CUT (20 %), muilla kuin Ultralla lisäksi BOSS_FOG_XCUT (10 %).
   Usvan määrä ~ 1/etäisyys → sumun etäisyydet × 1/(1−osuus). Alue: ulottuvuuden pomohuone (inBossRoom) tai Kalmankehä BFOG_R m / hereillä oleva vartija.
   Myös ulottuvuuksien usvapilvet (dungeons.js smkDraw) ohenevat samalla osuudella. BFOG.ultra lasketaan applyGfx:ssa (settings.js). Vain näkymä. */
const BOSS_FOG_CUT=.2,BOSS_FOG_XCUT=.1,BFOG_R=40,BFOG_IN=1.2,BFOG={k:0,ultra:false};
function bossFogArea(){if(P.dead)return false;if(P.inDun)return !!P.realm&&typeof inBossRoom==='function'&&typeof BUILT!=='undefined'&&inBossRoom(BUILT[P.realm],P.pos.x,P.pos.z);
  const L=LOC.circle;if(L&&dist2(L.x,L.z,P.pos.x,P.pos.z)<BFOG_R*BFOG_R)return true;return typeof boss!=='undefined'&&!!boss&&!boss.dead&&boss.state!=='sleep'&&dist2(boss.pos.x,boss.pos.z,P.pos.x,P.pos.z)<60*60;}
function bossFogCut(){return BFOG.k*(BOSS_FOG_CUT+(BFOG.ultra?0:BOSS_FOG_XCUT));}
function bossFogMul(){return 1/(1-bossFogCut());}
/* v4.18 käyttäjä: POMOTAISTELUN TUNNELMA – pimeneminen. Kun pomotaistelu alkaa (pomopalkin pomo hereillä ja musiikki päällä, bossMusOn),
   ympäristön valo (taivas-, ympäristö- ja auringonvalo, sumun ja taustan väri) hämärtyy hitaasti BATM_DARK[vaihe] verran; soihdut, tulet ja pomon
   omat valot jäävät → kontrasti ja uhka. Vaiheen vaihtuessa (ui.js bossBarTick → batmSurge) pimeysaalto: hetkellinen lisäpimeys BATM_SURGE, joka
   hellittää ~1,5 s:ssa. Reunoilta hengittävä tumma vinjetti #bossDark (opasiteetti vain arvon muuttuessa). Soihdut lepattavat levottomammin
   (ai.js batmFlick). Pomon kaaduttua tai pelaajan kuollessa valo palaa ~3 s:ssa. Vain näkymä – sama kaikilla alustoilla. */
const BATM_DARK=[0,.32,.4,.48,.56],BATM_SURGE=.28,BATM_IN=.45,BATM_OUT=.8,BATM_VIG=.85,BATM={k:0,s:0,dk:0,ph:1,op:-1};
function batmOn(){if(typeof BB==='undefined'||!BB.m||BB.m.dead||P.dead||state==='menu'||(typeof ENDG!=='undefined'&&ENDG.lock))return false;   // loppujaksolla oma valaistus
  const m=BB.m;if(!!m.dun!==!!P.inDun)return false;return typeof bossMusOn!=='function'||bossMusOn(m);}
function batmSurge(){BATM.s=1;}
function batmTick(dt){const on=batmOn();if(on)BATM.ph=Math.max(1,Math.min(4,typeof bbPhaseOf==='function'?bbPhaseOf(BB.m):1));
  BATM.k=lerp(BATM.k,on?1:0,kExp(on?BATM_IN:BATM_OUT,dt));if(BATM.k<.002&&!on)BATM.k=0;BATM.s=Math.max(0,BATM.s-dt/1.5);
  BATM.dk=Math.min(.75,BATM.k*BATM_DARK[BATM.ph]+BATM.s*BATM.s*BATM_SURGE*(on?1:0));
  const el=document.getElementById('bossDark');if(el){const br=.88+.12*Math.sin(playTime*1.6),op=Math.round(Math.min(1,(BATM.dk/.56)*BATM_VIG*br+BATM.s*.25)*100)/100;if(op!==BATM.op){BATM.op=op;el.style.opacity=op;}}}
function batmApply(){const dk=BATM.dk;if(dk<=0)return;const f=1-dk;hemi.intensity*=f;amb.intensity*=f;shAmb.intensity*=f;sun.intensity*=1-dk*.85;
  scene.fog.color.multiplyScalar(1-dk*.6);if(scene.background&&scene.background.isColor)scene.background.multiplyScalar(1-dk*.6);}
const MOOR_FAR=52,MOOR_SAT=.42,MOOR_GREY=.7,MOOR_IN=.2,cMoor=new THREE.Color(0x8b9094),_cMoor=new THREE.Color(),MOOR_P=.6,MOOR_LO=.55,MOOR_HEAL_FOG=.5;let moorFK=0,moorK=0,moorDayN=-1,moorDayV=1,moorSat=-1,MOOR_HEAL=0;
function moorDay(){const n=typeof dayN==='number'?dayN:0;if(n!==moorDayN){moorDayN=n;const r=mulberry32(Math.imul(n+577,2654435761)^0x5bd1e995);r();moorDayV=r()<MOOR_P?1:MOOR_LO+.25*r();}return moorDayV;}   // v2.63: täysi usva 60 % päivistä, muina 55–80 % (ennen 50 % / 30–55 % – käyttäjän palaute: liian vähän usvaa)
function moorSatSet(){const v=Math.round((1-MOOR_SAT*moorK)*(1-CURSE_SAT*(P.inDun?0:curseK))*50)/50;   /* v4.15 2 %:n portaat: kanvaasin suodin päivittyy puolet harvemmin (puhelimella raskas) */   /* v3.89 kirous himmentää koko saaren (cycle.js) */if(v!==moorSat){moorSat=v;renderer.domElement.style.filter=v<.995?`saturate(${v})`:'';}}
// Kuun kirkkaus vaihtelee 8 päivän kierrossa (uusikuu .2 … täysikuu 1).
function moonPhase(){return .2+.8*(.5-.5*Math.cos(((dayN+(typeof dayT==='number'?dayT:0))%8)/8*TAU));}   // v4.28 vaihe muuttuu tasaisesti (ennen hyppäsi keskiyöllä)
const cCloudDay=new THREE.Color(0xe4e9ef),cCloudNight=new THREE.Color(0x232a3a),cCloudGrey=new THREE.Color(0x4b5058),_cc=new THREE.Color();
/* v2.44 SATUNNAINEN PILVIMATTO (pilvikansi myös muulla säällä): päivän numerosta arvottu, sama koko päivän. DECK_P = 28 % päivistä;
   peitto 0,30–0,65 (myrskyllä 0,92), näkyy jonakin päivän aikana (keskikohta aamusta iltaan, kesto 25–60 % vuorokaudesta), tulee ja menee pehmeästi.
   Himmentää auringonsäteitä, -hehkua ja auringon valoa hieman (deckRnd). */
const DECK_P=.6,DECK_MORN_P=.7;   /* v2.48: 60 % päivistä; muina päivinä usein aamumatto (m:1), joka väistyy aamupäivällä */let deckDayN=-1,deckDayP=null,deckRnd=0;
function deckDay(){const n=typeof dayN==='number'?dayN:0;if(n!==deckDayN){deckDayN=n;const r=mulberry32(Math.imul(n+313,2246822519)^0x3c6ef372);r();
    deckDayP=r()<DECK_P?{op:.3+.35*r(),c:.3+.45*r(),w:.25+.35*r()}:null;
    if(!deckDayP&&r()<DECK_MORN_P){const e=.27+.09*r(),a=.03;deckDayP={op:.35+.3*r(),c:(a+e)/2,w:e-a,m:1};}}return deckDayP;}
/* v2.47 PILVIPÄIVÄT: 3D-pilviä noin CLOUD_P = 70 % päivistä (päivän numerosta). Muina päivinä selkeällä/sumuisella säällä pilvet häipyvät, ellei
   kova tuuli (7 → 11 m/s), myrsky (wDark) tai sade tuo niitä; pilvisellä ja sateisella säällä pilvet kuten ennen. Pehmeä siirtymä (cloudDayK, ~20 s). */
const CLOUD_P=.7,CLOUD_CLR_T=.1;let cloudDayN=-1,cloudDayOn=true,cloudDayK=1,cloudClrK=0;
function cloudDay(){const n=typeof dayN==='number'?dayN:0;if(n!==cloudDayN){cloudDayN=n;const r=mulberry32(Math.imul(n+7717,3266489917)^0x165667b1);r();cloudDayOn=r()<CLOUD_P;}return cloudDayOn;}
function cloudDayTick(dt){const clear=weather.cur==='selkea'||weather.cur==='sumu',tg=cloudDay()||!clear?1:Math.max(sstep(7,11,WIND.spd),Math.min(1,wDark/.35),wRain);
  cloudDayK=lerp(cloudDayK,tg,kExp(.05,dt));return cloudDayK;}
function deckTick(){const d=deckDay();if(!d){deckRnd=0;return;}const a=d.c-d.w/2,b=d.c+d.w/2,f=.05;deckRnd=d.op*sstep(a-f,a,dayT)*sstep(b+f,b,dayT);}
// Pilvien liike, peitto, väri (valo, sää, ilta) ja salamoiden välke. cover 0–1.
function updateClouds(dt,cover,light,el){deckTick();cover*=cloudDayTick(dt);   /* v2.47 pilvipäivät */
  cloudClrK=lerp(cloudClrK,weather.cur==='selkea'?1:0,kExp(.05,dt));const clrOp=1-CLOUD_CLR_T*cloudClrK;   /* v2.47: selkeällä 10 % läpinäkyvämmät */const vis=!P.inDun;let cx=camera.position.x,cz=camera.position.z;
  _cc.copy(cCloudNight).lerp(cCloudDay,light).lerp(cCloudGrey,Math.min(1,wDark/.6)*.85);
  const dusk=sstep(.5,.0,el)*sstep(-.3,0,el);_cc.lerp(cSunLow,dusk*.45);
  const drift=dt*(.3+WIND.spd*.13),R=CLOUD_R,grow=.75+.55*cover,hor=scene.background;
  const nC=CLOUDS.length*(SET.clouds??1);
  for(let ci=0;ci<CLOUDS.length;ci++){const c=CLOUDS[ci],u=c.userData;if(!vis||ci>=nC){c.visible=false;continue;}
    u.ox+=drift*u.sp*WIND.x;u.oz+=drift*u.sp*WIND.z;const mod=(v)=>((v%(2*R))+2*R)%(2*R);
    const dx=mod(u.ox-cx+R)-R,dz=mod(u.oz-cz+R)-R,d=Math.hypot(dx,dz);
    c.position.set(cx+dx,u.h,cz+dz);
    // ilmestyminen peiton mukaan; kaukana häipyy (opasiteetti + väri kohti horisonttia) eikä piirry R:n takana
    const k=sstep(u.th,u.th+.12,cover),far=sstep(R*.5,R*.97,d),op=.95*k*(1-far)*clrOp;c.visible=op>.03;if(!c.visible)continue;
    c.scale.set(u.sc*grow,u.sc*(.8+.4*cover),u.sc*grow);
    const m=c.material;m.opacity=op;m.color.copy(_cc).lerp(hor,far*.75);m.emissive.copy(m.color).multiplyScalar(.26*light+.1);   /* v2.38: pienempi itsevalaisu → auringon puoli kirkas, varjopuoli harmaampi (syvyys) */
    if(flash>0){const near=sstep(240,60,d);m.emissive.lerp(cFlash,Math.min(1,flash*(.5+.5*near)));}}
  // pilvikansi rankassa säässä
  const deck=sstep(.82,1,cover)*Math.min(1,wDark/.4),dop=Math.max(deck*.92,deckRnd);cloudDeck.visible=vis&&dop>.02;if(cloudDeck.visible){cloudDeck.position.set(cx,128,cz);cloudDeck.material.opacity=dop;   /* v2.44: myös satunnaisina päivinä (deckRnd) */cloudDeck.material.color.copy(_cc);if(flash>0)cloudDeck.material.color.lerp(cFlash,flash*.6);
    const o=cloudDeck.material.map.offset;o.x=(o.x-drift*WIND.x*.0015)%1;o.y=(o.y+drift*WIND.z*.0015)%1;}   /* v4.93 samaan suuntaan kuin tuuli */
  if(boltGrp){boltT-=dt;boltGrp.visible=boltT>0&&((boltT*40|0)%3!==0);if(boltT<=0){scene.remove(boltGrp);boltGrp=null;}}}
// Taivaskupoli ja auringonsäteet (vain selkeällä/puolipilvisellä säällä päivällä, ei sisällä).
const _sky=new THREE.Color(),_skyS=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0),_camD=new THREE.Vector3();
/* v3.08 käyttäjä (kohta 2): intron varjoreunojen välkyntä alemmilla asetuksilla. Syy: auringon varjokamera seurasi pelaajaa ja aurinkoa liukuvasti
   (osa texeliä per kuva) ja kartta päivittyi vain joka n:s kuva → reunat ja varjot hyppivät korkealta katsottaessa. Korjaus: varjokamera siirretään
   kokonaisiin texeleihin (shadowSnap, aina), intron ajan auringon suunta lukitaan (INTRO_SD) ja kartta päivitetään joka kuva. */
let INTRO_SD=null;const _ssR=new THREE.Vector3(),_ssU=new THREE.Vector3(),_ssF=new THREE.Vector3(),_ssD=new THREE.Vector3();
function shadowSnap(){const sc=sun.shadow.camera,tx=(sc.right-sc.left)/sun.shadow.mapSize.x;if(!(tx>0))return;sunBiasApply();   /* v4.35 siirtymä texelin mukaan */
  const t=sun.target.position;
  _ssF.subVectors(t,sun.position).normalize();_ssR.set(0,1,0).cross(_ssF);if(_ssR.lengthSq()<1e-6)_ssR.set(1,0,0);_ssR.normalize();_ssU.crossVectors(_ssF,_ssR);
  const a=t.dot(_ssR),b=t.dot(_ssU);_ssD.copy(_ssR).multiplyScalar(Math.round(a/tx)*tx-a).addScaledVector(_ssU,Math.round(b/tx)*tx-b);sun.position.add(_ssD);t.add(_ssD);}
function updateSky(light,sd0,el,sunK){const sd=_skyS.copy(sd0);skyDome.position.copy(camera.position);skyDome.visible=!P.inDun;horizonBand.position.copy(camera.position);horizonBand.visible=!P.inDun&&!NOPT.on&&   /* v4.71 rengas on mitoitettu tavalliselle piirtoetäisyydelle */!(typeof CAM_UW==="number"&&CAM_UW>0);horizonTick();
  SKY_U.uHor.value.copy(scene.background);_sky.copy(scene.background).multiplyScalar(.62);_sky.b=Math.min(1,_sky.b*1.25+.03*light);SKY_U.uTop.value.copy(_sky);
  SKY_U.uSun.value.set(sd.x,sd.y,sd.z);SKY_U.uSunC.value.copy(cSun);SKY_U.uGlow.value=sunK*(1-Math.min(1,wDark*1.4))*(1-aarniK*.7)*(1-moorK*.5);   /* v2.63 nummi kuten Aarnimetsä (miedommin) */
  const clear=(1-sstep(.35,.7,wCloud))*(1-Math.min(1,wDark*3))*sstep(.05,.25,el)*sstep(.85,.45,el)*sunK*(1-indoorK)*(1-aarniK)*(1-moorK*.8);
  /* v2.35 näytön säteet (render.js RAYS/drawRays): voimakkuus säästä ja auringosta, maaston peitto marssilla kohti aurinkoa */
  /* v2.37: vahvat koko päivän (aamusta iltaan), hiipuvat auringon laskiessa kohti horisonttia ja yöksi pois (v2.36 hiipui väärin keskipäivällä);
     päiväkohtainen vahvuus raysDay() */
  /* v2.44 pilvimatto himmentää; v2.47 linssiheijastus omalla päiväkertoimella flareDay (0,9–1,1) – ei säteiden 0,3–1 vaihtelua */
  {const kb=(1-sstep(.35,.75,wCloud))*(1-Math.min(1,wDark*3))*sstep(-.04,.35,el)*sunK*(1-indoorK)*(1-aarniK*.7)*(1-moorK*.6),dk=1-deckRnd*.9;RAYS.k=kb*raysDay()*dk;RAYS.kf=kb*flareDay()*dk;RAYS.kb=kb*dk;}   /* v4.32 RAYS.kb = selkeä päivä ilman päiväkerrointa (häikäisy glareTick) */
  {let o=1;if(RAYS.kb>.01){const s=_skyS.copy(sd0).normalize(),cp=camera.position,dm=Math.min(300,scene.fog?scene.fog.far:300);for(let d=6;d<=dm;d*=1.32){   /* v4.33 vain piirretty maasto peittää (KORJAUKSET 178) */const x=cp.x+s.x*d,z=cp.z+s.z*d;if(terrainH(x,z)>cp.y+s.y*d){o=0;break;}}}
   const rdt=RAYS.dt||.016;RAYS.occN=o;RAYS.occ=lerp(RAYS.occ,o,Math.min(1,rdt*3));RAYS.occP=Math.min(lerp(RAYS.occP,RAYS.pix,kExp(RAYS.pix<RAYS.occP?RAYS_SOFT_OUT:RAYS_IN,rdt)),RAYS.pixH);}   /* v4.33 kova este (pixH) heti, pilvi/usva pehmeästi */   /* v2.38: maasto rauhallisesti, este kiekon edessä lähes heti (22/s) */
  sunGlow.visible=!P.inDun&&el>-.08;if(sunGlow.visible){sunGlow.position.copy(sunDisc.position);sunGlow.material.opacity=(1-deckRnd*.8)*SUN_GLOW_K*(.55+.25*sstep(.3,0,el))*sunK*(1-Math.min(1,wDark*1.6))*(1-sstep(.4,.9,wCloud)*.6);}}
// v0.84 TUULI (päivityslista kohta 4). WIND.a = suunta johon tuuli puhaltaa (rad, atan2(x,z)), WIND.x/z = yksikkövektori, WIND.spd m/s.
// Suunta pysyy 2–6 min, sitten kääntyy 40–90 s:ssa uuteen arvottuun suuntaan (enintään ±120°), lisäksi ±8° hidas huojunta.
// Nopeus säätyypin mukaan (WIND_RANGE) hitaasti vaihtuvalla tavoitteella + puuskat. Tila tallentuu (flags.wind).
// Käyttäjät: pilvet (maailma + kartta), puiden kallistus (SWAY.uWDir/uLean), sade, savu ja kipinät, nuolet, kartta ja minikartta.
const WIND_RANGE={selkea:[1,4],pilvi:[3,7],tihku:[3,7],sade:[4,8],sumu:[1,3],lumi:[3,7],tuuli:[8,13],myrsky:[15,22]};
const WIND={a:0,x:0,z:1,spd:3,gust:0};
function windState(){let w=flags.wind;if(!w||typeof w.a!=='number'){const a=Math.random()*TAU;w=flags.wind={a,a0:a,ta:a,hold:120+Math.random()*240,turn:0,dur:1,spd:3,st:3,sT:0};}return w;}
function updateWind(dt){const w=windState(),nG=typeof netGuest==='function'&&netGuest();   /* v4.47 moninpelin vieras: tuulen kohteet arpoo isäntä (networld.js), siirtymä lasketaan täällä */
  if(w.turn>0){w.turn=Math.max(0,w.turn-dt);const k=sstep(0,1,1-w.turn/w.dur);w.a=w.a0+(w.ta-w.a0)*k;if(w.turn<=0){w.a=w.ta;w.hold=120+Math.random()*240;}}
  else if(!nG){w.hold-=dt;if(w.hold<=0){w.a0=w.a;w.ta=w.a+(Math.random()*2-1)*Math.PI*2/3;w.dur=w.turn=40+Math.random()*50;}}
  const R=WIND_RANGE[weather.cur]||[2,5];w.sT-=dt;if(!nG&&(w.sT<=0||w.st<R[0]||w.st>R[1])){w.sT=20+Math.random()*25;w.st=R[0]+Math.random()*(R[1]-R[0]);}
  w.spd=lerp(w.spd,w.st,kExp(.08,dt));
  const t=playTime;WIND.gust=Math.max(0,Math.sin(t*.37)*.5+Math.sin(t*1.13+1.7)*.35+Math.sin(t*2.9)*.15)*.25;
  WIND.spd=w.spd*(1+WIND.gust);WIND.a=w.a+Math.sin(t*.05)*.1+Math.sin(t*.13+2)*.04;WIND.x=Math.sin(WIND.a);WIND.z=Math.cos(WIND.a);
  // puiden (ja tulevan ruohon) kallistus tuulen suuntaan: voimakkuus 0–1 (22 m/s = 1)
  SWAY.uWDir.value.set(WIND.x,0,WIND.z);SWAY.uLean.value=SET.sway?3.4*Math.pow(Math.min(1.1,WIND.spd/22),1.6):0;airTick(dt);}   /* v1.19: myrskyssä latva n. 12–17° (puuskat), 8 m/s n. 2–3° */
/* ---------- v4.93 ILMAVIRTA (käyttäjä: "savut ja usvat liikkuvat realistisen hitaasti tai ei ollenkaan, ja eri säät vaikuttavat" – KORJAUKSET 387) ----------
   airV(h) = ilman nopeus m/s korkeudella h maasta: maan pinnassa tuuli on heikko (kitka, puut, maasto suojaa) ja voimistuu ylöspäin. Sisällä ja luolissa ilma seisoo.
     tyyni 1 m/s → maassa 0,14 m/s · tavallinen 3 m/s → 0,4 · tuulinen 10 m/s → 1,4 · myrsky 18 m/s → 2,4 (1 m korkeudella noin puolitoistakertainen, 10 m:ssä 2,7-kertainen)
   mistK() = usvan määrä: usva kuuluu tyyneen säähän – tuuli hajottaa sen ja sade pesee sen pois, sumusäässä sitä on eniten.
   AIR.x/z = usvan kertynyt siirtymä metreinä (varjostinusvat: Gigan maausva, merisumu). SÄÄNTÖ: uusi savu, höyry, usva tai pöly liikkuu airV:n mukaan, ei suoraan WIND.spd:llä. Vain näkymä – nuolet ja kalastus lukevat WINDiä kuten ennen. */
const AIR_SH=.45,AIR={x:0,z:0};
function airV(h){return P.inDun?0:WIND.spd*AIR_SH*Math.min(1,.3+.29*Math.log(1+Math.max(0,h||0)));}
function mistK(){return P.inDun?1:(1-.8*sstep(4,11,WIND.spd))*(1-.55*Math.min(1,wRain))*(wFog<.45?1.2:1);}
function airTick(dt){const v=P.inDun?0:airV(.3)*.7;AIR.x=(AIR.x+WIND.x*v*dt)%2e4;AIR.z=(AIR.z+WIND.z*v*dt)%2e4;}
const WIND_DIRS=['pohjoisesta','koillisesta','idästä','kaakosta','etelästä','lounaasta','lännestä','luoteesta'];
// Mistä tuuli tulee (vastakkainen puhallussuunnalle). Kartan pohjoinen = −z (kuten minikartta "P").
function windFromText(){const from=Math.atan2(-WIND.x,WIND.z);return WIND_DIRS[((Math.round(from/(Math.PI/4))%8)+8)%8];}
function updateEnvironment(dt){
  updateWind(dt);
  const W=WEATHERS[weather.cur]||WEATHERS.selkea,k=kExp(.3,dt);
  // Pilvet tummuvat ensin (hitaasti), sade alkaa vasta kun taivas on tarpeeksi tumma.
  wDark=lerp(wDark,W.dark,kExp(.12,dt));wFog=lerp(wFog,W.fog,k);wCloud=lerp(wCloud,W.cloud||0,kExp(.15,dt));
  wRain=lerp(wRain,W.rain*(W.dark>.4?sstep(.6,.92,wDark/W.dark):1),kExp(.4,dt));wSnow=lerp(wSnow,W.snow||0,kExp(.4,dt));wWind=lerp(wWind,W.wind||0,k);
  snowTick(dt);   /* v4.81 lumipeite (giganight.js) */
  if(typeof netBolt==='function'&&netBolt(W)){}   /* v4.47 moninpeli: salamat kaikilla samaan aikaan ilman viestejä (networld.js) */
  else if(W.storm&&!P.inDun&&playTime>nextBolt){nextBolt=playTime+4+Math.random()*10;flash=.45;const nb=Math.random()<.35;if(nb)strikeBolt();ambThunder(nb?.05+Math.random()*.25:.5+Math.random()*2.5);}   // v2.67 salaman isku 0–3 s (lähellä heti)
  // Myrskyssä tuuli kaataa puun noin 5 s välein jossain 100 m säteellä (ei pelaajan rakennusten lähellä)
  if(W.storm&&!P.inDun){stormT-=dt;if(stormT<=0){stormT=4+Math.random()*2;stormFellTree();}}
  flash=Math.max(0,flash-dt*5);
  SWAY.uTime.value=playTime;SWAY.uWind.value=SET.sway?.15+wWind*.85:0;
  const ang=(dayT-.5)*TAU,el=Math.cos(ang)+.3;
  // Taivaan valo vaihtuu pehmeästi (hämärä ~1,5 min). Aurinko sammuu horisontissa ennen kuun syttymistä,
  // joten valon suunta vaihtuu vasta kun voimakkuus on nolla.
  const light=sstep(-.4,.45,el);lightK=light;const sunK=sstep(-.12,.08,el),moonK=sstep(-.12,-.32,el);
  const sd=_tmpV.set(Math.sin(ang)*.9,el,.35).normalize();
  if(state==='intro'){if(!INTRO_SD)INTRO_SD=sd.clone();else sd.copy(INTRO_SD);}else INTRO_SD=null;   // v3.08 intro: auringon suunta lukittu (varjot eivät väreile)
  if(typeof juhlaTick==='function')juhlaTick(dt);   // v4.77 keskitalven juhla (juhla.js)
  if(typeof fraysTick==='function')fraysTick(dt,sd);   // v4.20 metsän valopylväät (forestrays.js)
  batmTick(dt);   // v4.18 pomotaistelun pimeneminen
  BFOG.k=lerp(BFOG.k,bossFogArea()?1:0,kExp(BFOG_IN,dt));const bfk=bossFogMul();   // v4.17 pomoalueen usva ohuempi
  if(P.inDun){moorK=moorFK=0;moorSatSet();const rf=P.realm?REALMS[P.realm].fog:0x050403;scene.background.setHex(rf);scene.fog.color.setHex(rf);scene.fog.near=3*bfk;scene.fog.far=28*bfk;const rk=P.realm?REALM_AMB:1;hemi.intensity=.06*rk+BOSS_GLOW*1.2;sun.intensity=0;shAmb.intensity=0;amb.intensity=.05*rk+BOSS_GLOW*.5;realmLightTick();batmApply();stars.visible=false;sunDisc.visible=false;moon.visible=false;rain.visible=false;snow.visible=false;water.visible=false;for(const c of CLOUDS)if(c.visible)c.visible=false;cloudDeck.visible=false;return;}   // v4.18 pilvet (~200 000 kolmiota, frustumCulled pois) eivät piirry ulottuvuudessa; updateClouds palauttaa maailmassa
  water.visible=true;stars.visible=true;realmLightTick();   // v4.33 kantama takaisin ulottuvuudesta palatessa
  // Aarnimetsässä tiheä sumu ja hämärä valo.
  {const bh=biomeHere(P.pos.x,P.pos.z);aarniK=lerp(aarniK,bh==='aarni'?1:0,kExp(.8,dt));moorK=lerp(moorK,bh==='moor'?moorDay()*(1-MOOR_HEAL):0,kExp(MOOR_IN,dt));if(MOOR_HEAL>0)moorK=Math.min(moorK,moorDay()*(1-MOOR_HEAL));moorSatSet();
   moorFK=lerp(moorFK,bh==='moor'?moorDay()*(1-MOOR_HEAL_FOG*MOOR_HEAL):0,kExp(MOOR_IN,dt));if(MOOR_HEAL>0)moorFK=Math.min(moorFK,moorDay()*(1-MOOR_HEAL_FOG*MOOR_HEAL));}   /* v3.70 käyttäjä: parantuneella nummella harmaus pois, usva puoleen (moorFK) */   /* v3.61 parantunut nummi: usva ja harmaus pois (MOOR_HEAL, ending.js) */   // v2.63 sisään ja ulos pehmeästi (~5 s)
  if(light>.5)cTmp.copy(cSkyDusk).lerp(cSkyDay,(light-.5)*2);else cTmp.copy(cSkyNight).lerp(cSkyDusk,light*2);
  cTmp.lerp(cGrey,wDark*light*.8);cTmp.multiplyScalar(1-wDark*.35);cTmp.lerp(cFlash,flash*.35);
  cTmp.lerp(_cMoor.copy(cMoor).multiplyScalar(Math.max(.12,light)),moorK*MOOR_GREY);   /* v2.49 nummen harmaa usva; v2.63 .55 → .7 */
  cTmp.lerp(cAarni,aarniK*.75*Math.max(.3,light));
  scene.background.copy(cTmp);scene.fog.color.copy(cTmp);barrowCaveTick(light);
  // Usvainen ja hämärä maailma; Aarnimetsässä sumu on sakeaa.
  {const nr=lerp(6,40,wFog)*lerp(.4,1,light)*RDK,fr=lerp(45,165,wFog)*lerp(.5,1,light)*RDK;   /* v2.49 nummen usva: kohti 4 / 80 m (moorK) */
   scene.fog.near=lerp(Math.min(nr,lerp(nr,3,moorFK)),3,aarniK)*bfk;scene.fog.far=lerp(Math.min(fr,lerp(fr,MOOR_FAR,moorFK)),38,aarniK)*bfk;}
  const ph=moonPhase();
  if(sunK>0){cSun.setHex(0xfff1d6).lerp(cSunLow,1-sstep(.1,.6,el));sun.color.copy(cSun);sun.intensity=1.4*SUN_LUX*sunK*sstep(-.12,.45,el)*(1-wDark*.7)*(1-deckRnd*.35);sun.position.set(P.pos.x+sd.x*120,P.pos.y+sd.y*120,P.pos.z+sd.z*120);}
  else{sun.color.setHex(0x8aa2d8);sun.intensity=.2*moonK*ph*(1-wDark*.6);sun.position.set(P.pos.x-sd.x*120,P.pos.y+Math.abs(sd.y)*120+40,P.pos.z-sd.z*120);}
  indoorK=lerp(indoorK,indoorT,kExp(2,dt));
  sun.intensity=sun.intensity*(1-.45*aarniK)*(1-.25*moorK)*(1-.7*indoorK)+flash*.45*(1-indoorK);
  openK=lerp(openK,OPEN_BIOMES.has(zoneAt(P.pos.x,P.pos.z))?1:0,kExp(OPEN_RATE,dt));
  /* v2.42: vaalennus k = 1 − shDepth jaetaan: SH_FILL (30 %) tasaisena aurinkovärisenä valona (vastavalon pinnat eivät mustu) ja loput suoraan
     varjoon varjostimessa (render.js hmLift, L = k(1−f)/(1−kf)) → valaistu maa ja varjot yhtä kirkkaat kuin ennen, mutta low poly -kolmioiden
     kirkkauserot säilyvät (ennen koko k tasaisena valona latisti ne). */
  {const base=1-lerp(FOREST_SH,OPEN_SH,openK),tod=lerp(1+SH_TOD,1-SH_TOD,sstep(-.12,1.3,el));shDepth=clamp(base*tod,0,1);const k=1-shDepth,f=SH_FILL,L=k*(1-f)/Math.max(.01,1-k*f);
   shAmb.color.copy(sun.color);shAmb.intensity=sun.intensity*k*f*Math.max(.15,sd.y);sun.intensity*=1-k*f;sun.shadow.radius=SUN_SH_BASE+1000*Math.round(L*100);}
  sun.target.position.copy(P.pos);
  if(SET.shUltra==='wide'){const o=160*.45,fx=-Math.sin(camYaw)*o,fz=-Math.cos(camYaw)*o;sun.target.position.x+=fx;sun.target.position.z+=fz;sun.position.x+=fx;sun.position.z+=fz;}   // v1.76: laaja alue sovitetaan näkymän suuntaan
  shadowSnap();if(state==='intro'&&!sun.shadow.autoUpdate)sun.shadow.needsUpdate=true;   // v3.08 KORJAUKSET 84: varjokamera texel-ruudukkoon; intro joka kuva
  hemi.intensity=((.07+.2*light*(1-wDark*.4))*(1-.45*aarniK)*(1-.2*moorK)+flash*.55)*(1-.6*indoorK)+BOSS_GLOW*.8;amb.intensity=(.03+.025*light+flash*.22)*(1-.5*indoorK)+BOSS_GLOW*.3;
  hemi.color.setHex(HEMI_NIGHT).lerp(_cHemiDay.setHex(HEMI_DAY),sstep(HEMI_X[0],HEMI_X[1],light));hemi.color.lerp(cIndoor,indoorK);batmApply();   // v4.18 pomotaistelun pimeneminen (ennen updateSky:tä)
  stars.material.opacity=(1-light)*(1-wDark);stars.position.copy(camera.position);
  sunDisc.position.set(camera.position.x+sd.x*380,camera.position.y+sd.y*380,camera.position.z+sd.z*380);sunDisc.visible=el>-.1&&wDark<.3;if(sunDisc.visible)sunSoftTick();   // v4.33 pehmeä reuna, kääntyy kameraan
  moon.position.set(camera.position.x-sd.x*370,camera.position.y-sd.y*370,camera.position.z-sd.z*370);moon.visible=-sd.y>-.08&&wDark<.5;if(moon.visible)moonTick(((dayN+(typeof dayT==='number'?dayT:0))%8)/8,-sd.y,sstep(.02,.4,light),clamp(clamp((1-wFog)/.6,0,1)*.8+.35*sstep(.3,.85,wCloud),0,1),1-sstep(.2,.5,wDark));   /* v4.34 uusi kuu (render.js) */
  updateClouds(dt,wCloud,light,el);updateSky(light,sd,el,sunK);
  rain.visible=seaR()>.15;if(rain.visible){rain.material.opacity=.45*Math.min(1,seaR());updateRain(dt);}
  snowK=lerp(snowK,seaS()>.1?(MEGA.lvl>=1?1:sstep(8,13,P.pos.y)):0,kExp(.8,dt));snow.visible=snowK>.01;if(snow.visible){snow.material.opacity=.9*Math.min(1,seaS())*snowK;updateSnow(dt);}   // v3.08 käyttäjä: lumi ilmestyy pehmeästi rajan ylittyessä (ennen heti)
  water.position.y=Math.sin(playTime*.6)*.04;updateWater(dt,sd);
}
/* v2.18: veden varjostimen päivitys. Aallon korkeus tuulen mukaan (WV.a: tyyni ~7 cm, 8 m/s ~21 cm, myrsky 15–22 m/s ~0,6–1,3 m), vaiheet
   kiertävät 0…2π (ei tarkkuusongelmaa pitkissä peleissä). Verkko seuraa kameraa keskisolun kokoisin askelin (1,25 m / Mega 1,125 m → aallot eivät "ui").
   Vaahto (rantamaininki, vaahtopäät) vain SET.waterFx. */
function updateWater(dt,sd){const U=WATER_U,ta=.05+.0025*WIND.spd*WIND.spd;WV.a=lerp(WV.a,Math.min(1.35,ta),kExp(.25,dt));
  for(let i=0;i<3;i++)WV.ph[i]=(WV.ph[i]+dt*WV.S[i])%TAU;U.uPh.value.set(WV.ph[0],WV.ph[1],WV.ph[2]);U.uAmp.value=WV.a;U.uT.value=playTime%600;
  const st=water.geometry.userData.st||1.25;water.position.x=Math.round(camera.position.x/st)*st;water.position.z=Math.round(camera.position.z/st)*st;
  U.uFar.value=clamp(scene.fog.far*1.1,60,200);U.uSun.value.copy(sd);U.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity);
  U.uAmbC.value.copy(hemi.color).multiplyScalar(hemi.intensity*1.1).addScalar(amb.intensity).add(cShA.copy(shAmb.color).multiplyScalar(shAmb.intensity));U.uSkyTop.value.copy(SKY_U.uTop.value);U.uSkyHor.value.copy(SKY_U.uHor.value);
  const fx=!!SET.waterFx;U.uFoam.value=fx?1:0;U.uCap.value=fx?sstep(10,18,WIND.spd):0;}
// Myrsky kaataa harvoin puun pelaajan lähellä (3–40 m). Puun alle jäävä menettää 80 % terveydestä.
const _sl=[];
// v1.19: myrsky voi kaataa myös pelaajan vieressä olevan puun (ennen > 9 m); 70 % kaatuu tuulen suuntaan (±25°), 30 % satunnaisesti.
function stormFellTree(){const list=nodesNear(P.pos.x,P.pos.z,100,_sl).filter(n=>n.def.kind==='tree'&&n.type!=='aarnipuu'&&dist2(n.x,n.z,P.pos.x,P.pos.z)>2*2&&!nearBase(n.x,n.z));
  if(!list.length)return null;const n=list[Math.random()*list.length|0];n._storm=1;killNode(n);n._storm=0;const wa=Math.atan2(WIND.x,WIND.z);fallTree(n,Math.random()<.7?wa+(Math.random()-.5)*.87:Math.random()*TAU,true);
  if(dist2(n.x,n.z,P.pos.x,P.pos.z)<40*40&&playTime>stormMsgT){stormMsgT=playTime+30;msg('Myrsky kaataa puita!','warn');}return n;}
// Sadepisarat elävät maailmakoordinaateissa ja pysähtyvät maahan tai rakennuksen katon yläpintaan (ei sadetta katon läpi).
const RAIN_STOP=new Float32Array(900);let rainInit=false;
/* v1.41 (lista 4, kohta 2): lumi maailman koordinaateissa. Hiutaleet kiertävät silmukkana pelaajan ympärillä (50 m alue, kääre reunoilla →
   alue ei näkyvästi seuraa kameraa), putoavat ja liikkuvat tuulen mukana; maahan osuttuaan palaavat ylös. Väri: pimeässä tummempi,
   Medium+ -tasolla lähellä olevat valot (myös pelaajan soihtu) värjäävät hiutaleet ja pisarat lämpimiksi (precipTint). */
let snowInit=false;
function updateSnow(dt){coverTick(dt);const g=snow.geometry,a=g.attributes.position.array,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,wv=airV(6),wx=WIND.x*wv,wz=WIND.z*wv;
  if(snow.position.lengthSq()>0)snow.position.set(0,0,0);
  for(let i=0;i<a.length;i+=3){if(!snowInit){a[i]=cx+(Math.random()-.5)*50;a[i+1]=cy-6+Math.random()*26;a[i+2]=cz+(Math.random()-.5)*50;const ch=coverH(a[i],a[i+2]);if(a[i+1]<ch)a[i+1]=ch+1+Math.random()*6;continue;}
    a[i+1]-=(.95+(i%7)*.07)*dt;if(a[i+1]>cy+24)a[i+1]-=24;a[i]+=(wx+Math.sin(playTime*.8+i)*.4)*dt;a[i+2]+=(wz+Math.cos(playTime*.7+i)*.25)*dt;
    // kääre: x/z pysyvät 50 m ruudussa pelaajan ympärillä (silmukka), y: maahan tai alueen alle → takaisin ylös
    let dx=a[i]-cx;if(dx>25)a[i]-=50;else if(dx<-25)a[i]+=50;let dz=a[i+2]-cz;if(dz>25)a[i+2]-=50;else if(dz<-25)a[i+2]+=50;
    if(a[i+1]<cy-8||(a[i+1]<cy+2&&a[i+1]<terrainH(a[i],a[i+2]))||a[i+1]<coverH(a[i],a[i+2])){a[i+1]=Math.max(cy+14+Math.random()*6,coverH(a[i],a[i+2])+1);}}   // v2.90 ei katon läpi
  snowInit=true;g.attributes.position.needsUpdate=true;precipTint(g,a,3,.95,.97,1);}
function precipTint(g,a,stride,r0,g0,b0){const c=g.attributes.color.array,day=P.inDun?.15:Math.max(.12,lightK*(1-.35*wDark)),hi=(+SET.lights||6)>=4&&(+SET.particles)>=.5;   // Medium ja ylöspäin
  const L=hi?LIGHTS.filter(l=>l.intensity>.05):[];const lp=L.map(l=>[l.position.x,l.position.y,l.position.z,l.color.r,l.color.g,l.color.b,l.intensity]);
  const per=stride===6?2:1;
  for(let i=0,v=0;i<a.length;i+=stride,v++){let r=r0*day,gg=g0*day,b=b0*day;
    for(const q of lp){const d2=(a[i]-q[0])**2+(a[i+1]-q[1])**2+(a[i+2]-q[2])**2;if(d2<64){const k=(1-d2/64)*.7*Math.min(1.5,q[6]);r+=q[3]*k;gg+=q[4]*k*.85;b+=q[5]*k*.55;}}
    for(let j=0;j<per;j++){const o=(v*per+j)*3;c[o]=Math.min(1,r);c[o+1]=Math.min(1,gg);c[o+2]=Math.min(1,b);}}
  g.attributes.color.needsUpdate=true;}
/* v2.90 SUOJAKARTTA (käyttäjä: sadetta ei saa näkyä talon sisällä). Kameran ympärille 52 m alue 0,4 m ruuduin: jokaisen rakennusosan laatikon
   korkein kohta (katto, seinän harja, ovenpäällys) laajennettuna COVER_PAD m (kattopalojen saumat). Sade- ja lumipisaran MOLEMMAT päät tarkistetaan
   joka ruudulla: alle suojan korkeuden → pisara pysähtyy. Ennen pysähtymiskorkeus laskettiin vain syntykohdasta, ja tuuli kuljetti pisaraa putoamisen
   aikana metrejä → seinän läpi sisälle; lumi pysähtyi vain maastoon. Kartta lasketaan uudelleen 0,5 s välein tai kun kamera siirtyy yli 6 m. */
const COVER={cs:.4,n:130,x0:0,z0:0,h:new Float32Array(130*130),t:0,cx:1e9,cz:1e9,any:false},COVER_PAD=.2;
function coverBuild(cx,cz){const C=COVER,n=C.n,cs=C.cs,h=C.h;C.x0=cx-n*cs/2;C.z0=cz-n*cs/2;C.cx=cx;C.cz=cz;h.fill(-1e9);C.any=false;const R=n*cs/2+2;
  for(const p of pieces){if(Math.abs(p.x-cx)>R||Math.abs(p.z-cz)>R||!p.cols)continue;
    for(const c of p.cols){if(c.off&&!c.door)continue;const i0=Math.max(0,Math.floor((c.minX-COVER_PAD-C.x0)/cs)),i1=Math.min(n-1,Math.floor((c.maxX+COVER_PAD-C.x0)/cs)),
      j0=Math.max(0,Math.floor((c.minZ-COVER_PAD-C.z0)/cs)),j1=Math.min(n-1,Math.floor((c.maxZ+COVER_PAD-C.z0)/cs));if(i0>i1||j0>j1)continue;C.any=true;
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*n+i;if(c.maxY>h[k])h[k]=c.maxY;}}}}
function coverTick(dt){const C=COVER;C.t-=dt;const cx=camera.position.x,cz=camera.position.z;if(C.t<=0||Math.abs(cx-C.cx)>6||Math.abs(cz-C.cz)>6){C.t=.5;coverBuild(cx,cz);}}
function coverH(x,z){const C=COVER;if(!C.any)return -1e9;const i=Math.floor((x-C.x0)/C.cs),j=Math.floor((z-C.z0)/C.cs);if(i<0||j<0||i>=C.n||j>=C.n)return -1e9;return C.h[j*C.n+i];}
function roofTopAt(x,z){let h=terrainH(x,z);gridQuery(x,z,.15,_cl);for(const c of _cl)if(c.t==='b'&&c.owner&&c.owner.t&&c.maxY>h&&x>=c.minX&&x<=c.maxX&&z>=c.minZ&&z<=c.maxZ)h=c.maxY;return h;}
/* v4.93 pisaran putoamisnopeus m/s: tihku 5, sade 9, myrsky 11 (oikea sade 4–9; ennen 26–35). Viirun pituus = matka 0,055 s:ssa, joten kova sade näyttää yhä viiruilta. */
const rainV=()=>5+4*sstep(.35,1,wRain)+2*sstep(1,1.2,wRain),RAIN_STREAK=.055;
const RAIN_SIDE=.42;   // v4.93 osuus tuulesta (ennen .7, kun pisara putosi 26 m/s: nyt sade on silti vinompi, 6 m/s tuulessa 16° ja myrskyssä 37°); v3.08 käyttäjä: sade tuulessa enemmän sivuttain (ennen 0,45); vino viiru samassa suhteessa
function updateRain(dt){coverTick(dt);const a=rain.geometry.attributes.position.array,sp=rainV(),ln=sp*RAIN_STREAK,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  if(rain.position.lengthSq()>0)rain.position.set(0,0,0);
  for(let i=0,k=0;i<a.length;i+=6,k++){
    if(rainInit){const dx=WIND.x*WIND.spd*RAIN_SIDE*dt,dz=WIND.z*WIND.spd*RAIN_SIDE*dt;a[i+1]-=sp*dt;a[i+4]-=sp*dt;a[i]+=dx;a[i+2]+=dz;a[i+3]+=dx;a[i+5]+=dz;}
    const out=Math.abs(a[i]-cx)>26||Math.abs(a[i+2]-cz)>26;
    if(!rainInit||out||a[i+1]<RAIN_STOP[k]||a[i+1]<coverH(a[i],a[i+2])||a[i+4]<coverH(a[i+3],a[i+5])){const x=cx+(Math.random()-.5)*50,z=cz+(Math.random()-.5)*50,stop=Math.max(roofTopAt(x,z),coverH(x,z)),y=Math.max(cy+(rainInit&&!out?14+Math.random()*8:Math.random()*22-2),stop+.5+Math.random()*3);
      const sl=WIND.spd*RAIN_SIDE*RAIN_STREAK;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=x-WIND.x*sl;a[i+4]=y+ln;a[i+5]=z-WIND.z*sl;RAIN_STOP[k]=stop;}}
  precipTint(rain.geometry,a,6,.67,.77,.85);   // v1.41: sade yöllä hyvin tumma, valot värjäävät
  rainInit=true;rain.geometry.attributes.position.needsUpdate=true;}
/* v4.33 käyttäjä ("varjojen suunta muuttuu ilkeästi heti sen mukaan, minkä valonlähteen vieressä olen"): vain LIGHTS[0] heittää varjon, ja se
   hyppäsi heti lähimpään lähteeseen. Nyt VARJON RISTIHÄIVYTYS ilman toista varjokarttaa (ei lisäkuormaa): varjovalo vaihtaa lähdettä vain, kun
   uusi on selvästi lähempänä (SHX_HYS etäisyyden neliöstä) tai tärkeämpi (pri). Vaihto: vanhan lähteen varjovalo himmenee SHX_T s (k → 0) ja
   samalle lähteelle annetaan varjoton kaksoisvalo voimakkuudella 1 − k → valon määrä ei muutu, vain varjo häipyy; sitten varjovalo siirtyy uuteen
   lähteeseen ja varjo nousee samoin SHX_T s:ssa. Per ruutu shxTick (ai.js updateStations: intensiteetti × shxK(i)). KORJAUKSET 179. */
/* v4.34 käyttäjä ("vielä nykäisee oudosti ja räpsähtää kirkkaasti vaihtuessa"): (1) varjovalo kävi tasan nollassa → tulen puuvarjomallit
   (shpFire) poistuivat ja palasivat vasta myöhemmin; nyt vähintään SHX_MIN. (2) kaukana tulesta varjokartta päivittyi vain joka 12.–30. ruutu →
   varjot puuttuivat hetken (välähdys) ja ilmestyivät kerralla (nykäisy); nyt siirtymän aikana joka ruutu (shDirty). (3) pehmeämpi SHX_T. KORJAUKSET 186. */
const SHX_T=.6,SHX_HYS=.55,SHX_MIN=.002,SHX={src:null,want:null,k:1};
function shxK(i){const l=LIGHTS[i];return i===0?(SHX.src?Math.max(SHX_MIN,SHX.k):SHX.k):l.userData.dup?1-SHX.k:1;}
function shxTick(dt){if(!SHX.src)return;const tr=SHX.want!==SHX.src||SHX.k<1;if(SHX.want!==SHX.src){SHX.k-=dt/SHX_T;if(SHX.k<=0){SHX.k=0;SHX.src=SHX.want;updateLights();}}else if(SHX.k<1)SHX.k=Math.min(1,SHX.k+dt/SHX_T);
  if(tr&&typeof shDirty!=='undefined')shDirty=true;}   /* siirtymän aikana varjokartta joka ruutu */
function updateLights(){
  const src=lightSources.filter(s=>s.on()&&(!!s.dun===P.inDun)).sort((a,b)=>((b.pri||0)-(a.pri||0))||dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z));   // v1.90: etusija (pri) ensin – pomon valot saavat aina valopaikan
  const nL=Math.min(LIGHTS.length,+SET.lights||6),D2=(+SET.lightDist||60)**2,d2=s=>dist2(s.x,s.z,P.pos.x,P.pos.z);
  const el=src.slice(0,nL).filter(s=>d2(s)<D2);   /* v2.03: näkyvyysetäisyys asetuksesta */
  /* varjolähde: nykyinen pysyy, ellei uusi ole selvästi lähempänä tai tärkeämpi */
  let w=el[0]||null;const cur=SHX.src&&el.includes(SHX.src)?SHX.src:null;
  if(cur&&w&&w!==cur&&(w.pri||0)<=(cur.pri||0)&&d2(w)>SHX_HYS*d2(cur))w=cur;
  if(!cur){const had=!!SHX.src;SHX.src=w;SHX.k=had&&w?0:1;}   /* vanha lähde poissa (sammui, kaukana): uusi varjo nousee häivyttäen; ensimmäinen heti */
  SHX.want=w;
  const s0=SHX.src,list=[s0];for(const s of el)if(s!==s0)list.push(s);
  const dup=s0&&(SHX.k<1||SHX.want!==s0);if(dup&&list.length<LIGHTS.length)list.splice(Math.min(list.length,nL),0,{dupOf:s0});else if(dup)list[LIGHTS.length-1]={dupOf:s0};
  for(let i=0;i<LIGHTS.length;i++){const l=LIGHTS[i],e=list[i],s=e&&e.dupOf?e.dupOf:e;l.userData.dup=!!(e&&e.dupOf);
    if(s){if(i===0&&(l.position.x!==s.x||l.position.z!==s.z))l.shadow.needsUpdate=true;l.position.set(s.x,s.y,s.z);l.color.setHex(s.c);l.userData.base=s.i*1.15;l.userData.src=s;}else{l.intensity=0;l.userData.base=0;l.userData.src=null;}}
}
// Tilat: jokaisella on vaikutus pelaajan kykyihin (P.fx), kuvaus ja halutessa ajastin (s). effects() kerää aktiiviset, calcFx() laskee kertoimet.
function effects(){const e=[],wt=invWeight(),b=P.buffs,add=(key,name,kind,desc,t)=>e.push({key,name,kind,desc,t});
  if(P.wetT>0)add('marka','Märkä','bad','Kylmettää: ilman tulta tai suojaa tulee kylmä. Kuivuu nuotion lähellä viisi kertaa nopeammin.',P.wetT);
  if(P.cold)add('kylma','Kylmä','bad','Nälkä kuluu 30 % nopeammin, kestävyys palautuu 40 % hitaammin, kävely −7 %, isku −10 %. Lämpene tulella tai suojassa.');
  if(P.hunger<=0)add('nalka','Nälkä','bad','Menetät terveyttä, kävely −15 %, isku −20 %, kestävyys palautuu puolet hitaammin. Syö!');
  else if(P.hunger<25)add('nalkainen','Nälkäinen','bad','Isku −10 %, kestävyys palautuu 15 % ja terveys 50 % hitaammin. Syö pian.');
  if(b.pahoinvointi)add('pahoinvointi','Pahoinvointi','bad','Raa\'asta lihasta: terveys ei palaudu itsestään, kestävyys palautuu puolet hitaammin.',b.pahoinvointi);
  if(b.loinen)add('loinen','Loinen','bad',`Raa'asta kalasta: nälkä kasvaa ${Math.round((LOINEN_K-1)*100)} % nopeammin.`,b.loinen);   // v3.27
  if(b.markakengat)add('markakengat','Märät kengät','bad','Kaadoit vesikulhon jaloillesi: liikkuminen −22 %.',b.markakengat);   // v3.04
  if(b.vihainen)add('vihainen','Vihainen','bad','Harmittaa! Kestävyys kuluu 20 % nopeammin.',b.vihainen);
  if(b.vatsakipu)add('vatsakipu','Vatsakipu','bad','Liiasta syömisestä: kävely −10 %, kestävyys palautuu 30 % hitaammin ja kramppi vie välillä kestävyyttä.',b.vatsakipu);
  if(!devOn('weight')&&wt>MAXW)add('kuorma','Ylikuormitus','bad','Kävely −45 %, et voi juosta etkä hypätä. Pudota tavaroita tai päivitä reppu.');
  if(b.levannyt)add('levannyt','Levännyt','good','Kestävyys palautuu 45 % nopeammin ja terveys palautuu nopeammin.',b.levannyt);
  if(b.elpyminen)add('elpyminen','Elpyminen','good','Elpymisjuoma: terveys palautuu 1 sekunnissa.',b.elpyminen);
  if(b.kylla)add('kylla','Täysi vatsa','good','Sisujuoma: kylläisyys pysyy täynnä.',b.kylla);   // v3.02 nimi (Kylläinen = pataruoka)
  if(b.ravittu)add('ravittu','Kylläinen','good','Pataruoka: kylläisyys laskee puolet hitaammin ja täyteen syötynä pysyy täynnä pidempään.',b.ravittu);
  if(b.sisu)add('sisu','Sisu','good','Sisujuoma: kestävyys pysyy täynnä.',b.sisu);
  if(b.voima)add('voima','Voimistunut','good','Isku +15 %, enimmäisterveys +15, enimmäiskestävyys +25.',b.voima);
  if(fireCache)add('lampo','Lämmin','good','Tulen lähellä et kylmety ja kuivut nopeasti.');
  if(shelterCache&&!P.inDun)add('suoja','Suojassa','neu','Katon alla sade ja lumi eivät kastele.');
  if(P.crouch)add('hiipii','Hiipii','neu','Hitaampi liike; viholliset huomaavat vasta lähempää, eläimet eivät säiky.');
  if(HOME.inside&&HOME.grey)add('koti_off',`${HOME.lastLvl===2?'Lämmin koti':'Mukava lämpötila'} – ovesi on auki`,'off','Ovi on ollut auki yli 20 s. Sulje ovi, niin kodin lämpö palaa heti.');
  else if(HOME.lvl===2)add('lammin_koti',HOME.inside?'Lämmin koti':'Lämmin koti (hiipuu)','good',`Suljettu talo ja lämmönlähde: terveys +1,0/s, nälkä kuluu 50 % hitaammin, nukkuessa +20 % terveyttä.${HOME.inside&&HOME.heatOff>0?' Lämmönlähde on sammunut – sytytä se!':''}`,!HOME.inside?HOME.linger:HOME.heatOff>0&&HOME.heatOff<30?30-HOME.heatOff:undefined);
  else if(HOME.lvl===1)add('mukava',HOME.inside?'Mukava lämpötila':'Mukava lämpötila (hiipuu)','good','Suljettu talo: terveys +0,5/s, nälkä kuluu 30 % hitaammin, nukkuessa +10 % terveyttä. Lämmönlähde (nuotio, soihtu) tekee siitä Lämpimän kodin.',!HOME.inside?HOME.linger:undefined);
  if(P.restT>0&&!b.levannyt)add('lepaa','Lepää…','neu','Pysy tulen ja katon alla, niin tunnet olosi levänneeksi.',12-P.restT);
  return e;}
function calcFx(){const f=P.fx,b=P.buffs;f.speed=1;f.dmg=1;f.stamRegen=1;f.hpRegen=1;
  if(P.cold){f.speed*=.93;f.dmg*=.9;f.stamRegen*=.6;}
  if(P.hunger<=0){f.speed*=.85;f.dmg*=.8;f.stamRegen*=.5;f.hpRegen=0;}else if(P.hunger<25){f.dmg*=.9;f.stamRegen*=.85;f.hpRegen*=.5;}
  if(b.pahoinvointi){f.stamRegen*=.5;f.hpRegen=0;}
  if(b.vatsakipu){f.speed*=.9;f.stamRegen*=.7;}
  if(b.markakengat)f.speed*=WET_SHOE_K;   // v3.04/v3.06 märät kengät −22 %
  if(b.levannyt)f.stamRegen*=1.45;f.speed*=1+BON.spd/100;}
/* v2.09 KODIN LÄMPÖ. homeScan (0,5 s välein): 16 vaakasädettä kolmella korkeudella (0,6 / 1,5 / 2,2 m) pelaajasta enintään 15 m – jokaisen on
   osuttava seinään, suljettuun oveen, lasiin tai maastoon; katto pelaajan kohdalla ja 1 m joka suuntaan (sheltered). Aukkoikkuna päästää säteen läpi
   (1,5 m) → ei tehostetta. Avoin ovi: tila on suljettu vain, jos ovet lasketaan kiinni → "ovi auki". Tasot: 1 = Mukava lämpötila (+0,5 hp/s, nälkä −30 %),
   2 = Lämmin koti (lämmönlähde sisällä palanut ≥ 5 s: nuotio, grillinuotio, seisova soihtu, seinäsoihtu; +1,0 hp/s, nälkä −50 %). Ovi saa olla auki 20 s,
   sitten tehoste harmaantuu ("Ovesi on auki"), sulkiessa palaa heti. Lähde sammuu → 30 s ajastin → takaisin Mukavaksi. Ulos lähtiessä taso säilyy 20 s ja hiipuu.
   Nukkuminen (sleepAt): +10 % / +20 % enimmäisterveydestä (muualla ei paranna). */
const HOME={lvl:0,k:1,inside:false,grey:false,doorT:0,heatT:0,heatOff:99,linger:0,lvlL:0,dist:null,chk:0},HOME_DIRS=16,HOME_R=15;
/* v2.83 HOME_PAD: laatikot laajennetaan 0,08 m vaakasuunnassa – säde etenee 0,15 m askelin ja hyppäsi vinossa ohuen osan yli (ovilevy 0,12 m, lasi)
   → talo näytti avoimelta ja vaikutus "hiipui" sisällä. wallOnly: vain seinät, ovet ja ikkunat (lämmönlähteen näköyhteys, huonekalut eivät estä). */
const HOME_PAD=.08;
function homeHit(x,y,z,closedDoors,wallOnly){if(!wallOnly&&y<terrainH(x,z))return 2;const a=CG.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));if(!a)return false;const e=HOME_PAD;
  for(const c of a){if(c.off&&!(closedDoors&&c.door))continue;if(!(c.owner&&c.owner.t&&PIECES[c.owner.t]))continue;   /* vain rakennusosat (ei puut, kivet, rauniot) */if(wallOnly&&PIECES[c.owner.t].snap!=='wall')continue;
    if(c.t==='b'){if(x>=c.minX-e&&x<=c.maxX+e&&z>=c.minZ-e&&z<=c.maxZ+e&&y>=c.minY&&y<=c.maxY)return true;}   /* sisältävä: seinäpalojen saumat */else if(y>c.minY&&y<c.maxY&&(x-c.x)**2+(z-c.z)**2<(c.r+e)**2)return true;}return false;}
// v2.83 lämmönlähteen näköyhteys: pelaajasta lähteeseen 1 m korkeudella ei seinää, ovea tai ikkunaseinää välissä (suljetut ovet estävät)
function homeLos(px,pz,py,qx,qz){const dx=qx-px,dz=qz-pz,L=Math.hypot(dx,dz);for(let t=.3;t<L-.35;t+=.1){if(homeHit(px+dx/L*t,py+1,pz+dz/L*t,true,true))return false;}return true;}
function homeScan(closedDoors){const x0=P.pos.x,z0=P.pos.z,y0=P.pos.y,dist=[];
  for(let i=0;i<HOME_DIRS;i++){const a=i/HOME_DIRS*TAU+.031,dx=Math.cos(a),dz=Math.sin(a);let dmin=HOME_R;   // pieni kulmasiirto: säde ei kulje saumaa pitkin
    for(const h of [.6,1.5,2.2]){let hit=null,ter=false;for(let t=.3;t<HOME_R;t+=.15){const r=homeHit(x0+dx*t,y0+h,z0+dz*t,closedDoors);if(r){hit=t;ter=r===2;break;}}if(hit===null)return null;if(ter&&hit>6)return null;if(h===1.5)dmin=hit;}dist.push(dmin);}   // maasto kelpaa seinäksi vain lähellä (rinteeseen rakennettu talo)
  /* v2.83 katto tarkistetaan enintään 1 m joka suuntaan, mutta vain talon sisältä (seinään matka − 0,35 m): ennen seinän vieressä (< 1 m)
     piste oli seinän ulkopuolella → talo ei tunnistunut, ja 1×1-mökki toimi vain aivan keskellä. */
  if(!sheltered(x0,y0,z0))return null;for(const [ox,oz] of [[1,0],[-1,0],[0,1],[0,-1]]){const o=Math.min(1,homeEdge(dist,ox,oz)-.35);if(o>.1&&!sheltered(x0+ox*o,y0,z0+oz*o))return null;}
  /* v2.88 säteen reitti katon alla seinään asti: puuttuvan seinän kohdalta säde karkasi taivasalle ja osui kauempana toiseen rakennukseen,
     aitaan tai rinteeseen → talo näytti suljetulta eikä lämpö hiipunut. Pisteet ~2 m välein, viimeinen 0,4 m ennen osumaa. */
  for(let i=0;i<HOME_DIRS;i++){const a=i/HOME_DIRS*TAU+.031,dx=Math.cos(a),dz=Math.sin(a),L=dist[i]-.4,n=Math.max(1,Math.ceil(L/HOME_ROOF_STEP));
    for(let k=1;k<=n;k++){const t=L*k/n;if(t>.5&&!sheltered(x0+dx*t,y0,z0+dz*t))return null;}}return dist;}
const HOME_ROOF_STEP=2;
function homeHeat(dist){for(const p of pieces){const fire=isFirePiece(p.t)&&fireLit(p),torch=isTorch(p.t)&&p.data.burn>0;if(!fire&&!torch)continue;
    const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);if(d>HOME_R||Math.abs((p.y||0)-P.pos.y)>3)continue;if(d<homeEdge(dist,dx,dz)-.05||(d<homeEdge(dist,dx,dz)+.6&&homeLos(P.pos.x,P.pos.z,P.pos.y,p.x,p.z)))return true;}return false;}   // v2.83 + näköyhteys (huonekalu ei peitä lähdettä)
// talon reunan etäisyys suunnassa (viereisten säteiden suurin – esine itse voi katkaista yhden säteen)
function homeEdge(dist,dx,dz){const i=Math.round(((Math.atan2(dz,dx)-.031+TAU)%TAU)/TAU*HOME_DIRS)%HOME_DIRS,n=HOME_DIRS;return Math.max(dist[(i+n-1)%n],dist[i],dist[(i+1)%n]);}
// osa talon reunalla (aukkoikkuna tai ovi): keskipiste lähellä reunan etäisyyttä
function homeOnEdge(p,dist){const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);if(d>HOME_R||Math.abs((p.y||0)-P.pos.y)>2.5)return false;return Math.abs(d-homeEdge(dist,dx,dz))<1.6;}
function homeTick(dt){const H=HOME;H.chk-=dt;
  if(H.chk<=0){H.chk=.5;let closed=null;if(!P.inDun&&pieces.some(p=>dist2(p.x,p.z,P.pos.x,P.pos.z)<HOME_R*HOME_R))closed=homeScan(true);
    // aukkoikkuna reunalla → ei suljettu; avoin ovi reunalla → "ovi auki" (säteet voivat ohittaa kapean aukon, siksi erillinen tarkistus)
    let hole=false,door=false;if(closed)for(const p of pieces){const b=bt(p.t);if(b==='ikkunaseina'&&!PIECES[p.t].glass&&homeOnEdge(p,closed))hole=true;else if(b==='ovi'&&p.data.open&&homeOnEdge(p,closed))door=true;}
    const ok=!!closed&&!hole;H.miss=ok?0:(H.miss||0)+1;   // v2.83 hystereesi: talo "avoin" vasta 2 peräkkäisellä tarkistuksella (1 s) – yksittäinen huti ei hiivuta
    if(ok||H.miss>=2||!H.inside){H.inside=ok;H.doorOpen=ok&&door;H.dist=closed;H.heatNow=ok&&homeHeat(closed);}}
  if(H.inside){H.doorT=H.doorOpen?H.doorT+dt:0;const active=!H.doorOpen||H.doorT<20;H.grey=!active;
    if(H.heatNow&&active){H.heatT+=dt;H.heatOff=0;}else{H.heatOff+=dt;if(H.heatOff>=30)H.heatT=0;}
    const lvl=active?(H.heatT>=5&&H.heatOff<30?2:1):0;if(lvl&&H.lvl!==lvl)msgA(lvl===2?'Lämmin koti: talo on suljettu ja lämmönlähde palaa.':'Mukava lämpötila: talo on suljettu.','loot',{bg:1,ok:()=>H.inside&&H.lvl===lvl});
    if(!active&&H.lvl&&!H.greyMsg){H.greyMsg=1;msgA('Ovesi on auki – kodin lämpö karkaa. Sulje ovi.','warn',{bg:1,ok:()=>!!H.greyMsg});}if(active)H.greyMsg=0;
    H.lvl=lvl;H.k=1;if(lvl){H.linger=20;H.lvlL=lvl;}H.lastLvl=lvl||H.lastLvl;}
  else{H.grey=false;H.doorT=0;H.heatOff+=dt;if(H.linger>0){H.linger=Math.max(0,H.linger-dt);H.lvl=H.lvlL;H.k=H.linger/20;if(H.linger<=0)H.lvl=0;}else{H.lvl=0;H.k=1;}if(H.linger<=0){H.heatOff=99;H.heatT=0;}}}   // v2.83: lämpölaskuri säilyy hiipumisen ajan (lyhyt katkos ei nollaa 5 s:n odotusta)
function homeHealRate(){return HOME.lvl===2?1*HOME.k:HOME.lvl===1?.5*HOME.k:0;}
function homeHungerK(){const m=HOME.lvl===2?.5:HOME.lvl===1?.7:1;return 1-(1-m)*HOME.k;}
function fmtT(t){return t>=60?`${Math.ceil(t/60)} min`:`${Math.ceil(t)} s`;}
function survival(dt){if(P.buffs.vihainen&&P._stP!=null&&P.stam<P._stP)P.stam=Math.max(0,P.stam-(P._stP-P.stam)*(ANGRY_STAM_K-1));   /* v3.04 vihainen: kulutus +20 % */
  // statuses
  envTick-=dt;if(envTick<=0){envTick=.5;shelterCache=sheltered(P.pos.x,P.pos.y,P.pos.z);fireCache=nearFire(P.pos.x,P.pos.z);indoorT=indoorScore();}
  homeTick(dt);   // v2.09 kodin lämpö
  const raining=wRain>.5&&!P.inDun;
  if(raining&&!shelterCache)P.wetT=60;if(P.inWater)P.wetT=60;
  const warmHome=HOME.lvl===2&&HOME.inside&&!HOME.grey;   // v2.83 Lämmin koti lämmittää ja kuivattaa kuten nuotio
  if(P.wetT>0)P.wetT-=dt*(fireCache||warmHome?5:1);
  const armor=equipped('armor');
  const snowing=wSnow>.5&&P.pos.y>10&&!P.inDun&&!shelterCache;
  const cold=!fireCache&&!warmHome&&((P.wetT>0)||!!P.buffs.kylmavesi||snowing||(isNight()&&!P.inDun&&!(armor&&ITEMS[armor.id].warm)&&!shelterCache));
  P.cold=cold;
  if(fireCache&&shelterCache){P.restT+=dt;if(P.restT>12&&!P.buffs.levannyt){P.buffs.levannyt=360;flags.rested=1;msgA('Olet levännyt. Kestävyys palautuu nopeammin.','loot',{bg:1,ok:()=>P.buffs.levannyt>0});}}else P.restT=0;
  for(const k in P.buffs){P.buffs[k]-=dt*(k==='vatsakipu'&&P.vatsaFast?5:1);if(P.buffs[k]<=0){delete P.buffs[k];if(k==='vatsakipu')P.vatsaFast=false;}}   // v2.91 vesikulho: vatsakipu 5× nopeammin
  calcFx();
  P.crampT-=dt;if(P.buffs.vatsakipu&&P.crampT<=0){P.crampT=8+Math.random()*6;plSnd('keho','mahakipu');P.stam=Math.max(0,P.stam-12);P.stamDelay=Math.max(P.stamDelay,1);floatText('Auts!',P.pos.x,P.pos.y+2,P.pos.z,'#c9a66b');}
  if(P.buffs.kylla){P.hunger=100;P.buffs.taysi=60;}   // v2.00 sisujuoma: kylläisyys täynnä 5 min
  if(!P.buffs.taysi)P.hunger=Math.max(0,P.hunger-dt*(100/1000)*(cold?1.3:1)*(P.atk||kd('run')?1.15:1)*homeHungerK()*(P.buffs.ravittu?KYL_K:1)*(P.buffs.loinen?LOINEN_K:1));   /* v3.27 loinen */   /* v3.02 Kylläinen (pataruoka) */   /* v2.09: kodin lämpö hidastaa nälkää */if(devOn('food'))P.hunger=100;   // DEV: ei nälkää; v2.00: täyteen syötyä 60 s ei kulu
  if(P.buffs.elpyminen)P.hp=Math.min(maxHp(),P.hp+dt);   // v2.00 elpymisjuoma: +1 terveys / s
  // regen
  let reg=P.hunger>35?.35:P.hunger>0?.15:0;if(P.buffs.levannyt)reg+=.6;reg*=P.fx.hpRegen;if(P.hunger>0&&!P.buffs.pahoinvointi)reg+=homeHealRate();   // v2.09 kodin lämpö +0,5 / +1,0 hp/s
  if(P.heal>0){const h=Math.min(P.heal,3*dt);P.heal-=h;P.hp+=h;}
  P.hp=Math.min(maxHp(),P.hp+reg*dt);
  if(P.hunger<=0&&!ENDG.god){P.hp-=.5*dt;if(P.hp<=0)playerDie();}   // v3.61 loppujaksossa ei nälkävahinkoa
  P._stP=P.stam;   // v3.04 vihaisen kulutuksen vertailu
}
