/* Hiidenmaa – actions.js
   Pelaajan toiminnot: hyökkäys, vahinko, syöminen, vuorovaikutus (E), alttari, luolastoon siirtyminen */
'use strict';

/* ---------------- PLAYER ACTIONS ---------------- */
const FIST_W={n:'Nyrkit',dmg:3,dt:'blunt',range:1.8,st:4,spd:.45};
/* v3.42 ei-ase kädessä (kala, ruoka…): puuttuvat lyöntiarvot nyrkeistä, muuten lyönnin kesto NaN ja hahmo katoaa (KORJAUKSET 108) */
function curWeapon(){const w=equipped('weapon');if(!w)return{...FIST_W,id:null,q:1};const d=ITEMS[w.id]||{};const o={...d,id:w.id,q:w.q||1};for(const k of['dmg','range','st','spd'])if(!(typeof o[k]==='number'&&isFinite(o[k])))o[k]=FIST_W[k];if(!o.dt)o.dt='blunt';return o;}
let lastStamMsgT=-99;
function onPrimary(){
  if(P.dead||P.stagger>0||wakeOn())return;
  const w=curWeapon();
  if(w.cat==='bowl'){bowlUse();return;}   // v2.91 kulho / vesikulho
  if(w.cat==='fish'){const s=equipped('weapon');if(s){eat(s);updateGear();}return;}   // v3.42 kala kädessä: myös vasen syö (ei lyöntiä)
  if(typeof tkPrimary==='function'&&tkPrimary(w))return;
  if(typeof fbPrimary==='function'&&fbPrimary(w))return;   // v3.15 kalakirja kädessä → avaa   // v3.14 kalastuspakki: lasku maahan/pöydälle ja nosto (tackle.js)
  if(w.cat==='rod'){fishClick();return;}   // v3.06 onki (fish.js)
  if(w.cat==='hammer'){placeBuild();return;}
  if(w.cat==='shovel'){useTool(false);return;}
  if(w.cat==='bow'){if(!ammoId()){msg('Ei nuolia.','warn');showAmmo(2,true);return;}P.drawing=true;P.bowDraw=0;P.drawT=0;showAmmo(2,true);plSnd('jousi','veto');return;}
  startAttack();
}
// v0.96 (kohta 11) maanmuokkaustyökalut, vasen = ensisijainen, oikea = toissijainen (pohjassa pitäen toistuu 0,45 s välein, kestävyys −6):
//  kuokka vasen: nostaa maata 0,3 m (keskellä eniten, enint. +3 m alkuperäisestä) ja palauttaa maan biomin perusvärin (multa pois)
//  kuokka oikea: palauttaa maan alkuperäisen värin ja kasvillisuuden (ruoho, mudAt), ei korkeutta (v2.78)
//  lapio vasen: kaivaa kuoppaa 0,3 m (enint. −3 m), väri biomin perusväri; lapio oikea: ruskea polku (tasoittaa jalkojen korkeudelle + multa)
const TERRA_R=m=>m==='path'?3.2:2.6,TERRA_SND={dig:'lapio_kaivaa',path:'lapio_polku',raise:'kuokka_nostaa',restore:'kuokka_tasoittaa'};
/* v4.65 käyttäjä: maanmuokkaus oikein eri tilanteissa. Palauttaa syyn ('' = käy): rakennus katseen alla, syvä vesi, kallio, pohja tai katto vastassa. */
function terraCheck(mode,c){if(c.p||terraBoxD(terraBoxes(c.x,c.z,1),c.x,c.z)<=0)return 'rakennus';const h=terrainH(c.x,c.z),w=typeof water!=='undefined'?water.position.y:0;const k=soilAt(c.x,c.z),b=groundH0(c.x,c.z);if(b<w-1.2)return 'vesi';
  if(mode==='dig'&&h<=b-SOIL_D[k]+.03)return k==='kallio'?'kallio':'pohja';if(mode==='raise'&&h>=b+2.97)return 'katto';return '';}
const TERRA_NO={rakennus:'Rakennus on tiellä.',vesi:'Vesi on liian syvää maanmuokkaukseen.',kallio:'Kallioon lapio ei uppoa. Maata voi kyllä nostaa sen päälle.',pohja:'Syvemmälle ei pääse, vastassa on kova pohja.',katto:'Korkeammaksi maata ei voi kasata.'};
let terraMsgT=-9;
function terraNo(mode,c,why){const rock=why==='kallio'||why==='pohja';shovelCd=playTime+.6;if(rock){P.stam-=3;P.stamDelay=1;P.atk={t:0,dur:.45,hitAt:.2,done:true,w:{},offBusy:true};P.yaw=camYaw+Math.PI;workStart(mode);const y=terrainH(c.x,c.z);plSnd('maa','lapio_kallio',{pos:{x:c.x,y:y+.1,z:c.z}});burst(c.x,y+.12,c.z,SOIL_C.kallio,5,2.5);if(typeof rumble==='function')rumble('work');}
  if(playTime-terraMsgT>2.5){terraMsgT=playTime;msg(TERRA_NO[why],'warn');}}
/* onnistuneen käytön ääni ja irtoava maa maalajin värisenä */
function terraFx(mode,c){const k=soilAt(c.x,c.z),y=terrainH(c.x,c.z);sfx('build');plSnd('maa',TERRA_SND[mode],{pos:{x:c.x,y:y+.1,z:c.z}});burst(c.x,y+.2,c.z,SOIL_C[k==='kallio'?'sora':k],mode==='restore'?5:9,mode==='dig'?3.4:2.6);}
/* maassa olevat esineet seuraavat kaivettua tai nostettua maata (ennen jäivät ilmaan) */
function terraDrops(x,z,R){for(const d of drops){const q=d.mesh&&d.mesh.position;if(!q||(d.dim||'world')!=='world'||dist2(q.x,q.z,x,z)>(R+.5)**2)continue;d.rest=false;d.vy=0;const y=terrainH(q.x,q.z)+.25;if(q.y<y)q.y=y;}}
let shovelCd=0;const _sh=[];const WORM_P=.02;   // v3.06 maanmuokkaus: kastemato 2 %
function terraTool(mode){
  if(P.dead||P.inDun||state!=='play'||playTime<shovelCd)return;
  if(P.stam<6){if(playTime-lastStamMsgT>1.2){msg('Liian uupunut.','warn');lastStamMsgT=playTime;}return;}
  if(typeof FARM!=='undefined'&&playTime<FARM.lock)return;   /* v4.65 istutuksen jälkeen 1 s ei maanmuokkausta (farm.js) */
  const c=aimGround();if(!c)return;
  const R=TERRA_R(mode),no=terraCheck(mode,c);if(no){terraNo(mode,c,no);return;}
  P.stam-=6;P.stamDelay=1;shovelCd=playTime+.45;P.atk={t:0,dur:.45,hitAt:.2,done:true,w:{},offBusy:true};P.yaw=camYaw+Math.PI;workStart(mode);
  const h0=P.pos.y;
  if(typeof netTerraG==='function'&&netTerraG(mode,c.x,c.z,R,h0)){terraFx(mode,c);return;}   /* v4.47 vieras: isäntä muokkaa, kaikki toistavat saman */
  if(!ftTool(mode,c.x,c.z,R,h0)){msg('Maailman reunalla maata ei voi muokata.','warn');return;}   // v2.65 tarkka 1 m verkko (4× kärkiä)
  terraFlush();mudFlush();for(const n of nodesNear(c.x,c.z,R+3,_sh))syncNodeY(n);terraDrops(c.x,c.z,R);if(typeof netTerraEv==='function')netTerraEv(mode,c.x,c.z,R,h0);
  if(Math.random()<WORM_P){spawnDrop('mato',1,c.x,terrainH(c.x,c.z)+.3,c.z);msg('Maasta kiemurteli kastemato – hyvää syöttiä!','loot');}   // v3.06 syötti 2 %
  terraFx(mode,c);}
function useTool(alt){const w=curWeapon();if(w.cat!=='shovel')return;if(!alt&&plantMode()){plantTry();return;}if(!alt&&w.id==='kuokka'&&!P.crouch&&seedHeld()){plantHint();return;}   /* v3.07 käyttäjä: muistutus kyykystä, ei maanmuokkausta siemen kädessä */   /* v3.06 kuokka + kyykky + siemen toisessa kädessä = istutus (farm.js) */terraTool(w.id==='kuokka'?(alt?'restore':'raise'):(alt?'path':'dig'));}
/* v2.01: jousi laukeaa vasta, kun vetoa on kestänyt vähintään BOW_MIN_T (v2.03: 0,4 s); lyhyempi veto peruuntuu (nuoli ei kulu), ilmoitus enintään 4 s välein. */
const BOW_MIN_T=.4;   // v2.03: 0,7 → 0,4 s
function bowCancel(){if(playTime-(P.bowCancelMsg||-99)>4){P.bowCancelMsg=playTime;msg('Ampuminen peruuntui – jännitä jousta vähintään 0,4 s.','warn');}}
function onPrimaryUp(){if(P.drawing){P.drawing=false;if((P.drawT||0)<BOW_MIN_T)bowCancel();else if(P.bowDraw>.15&&ammoId())fireBow();P.bowDraw=0;P.drawT=0;}}
function onSecondary(){const w=curWeapon();if(w.cat==='fish'){const s=equipped('weapon');if(s){eat(s);updateGear();}return;}   /* v3.27 kala kädessä: oikea syö */if(w.cat==='hammer'){togglePanel('build');}else if(w.cat==='shovel')useTool(true);}
function startAttack(){
  if(P.atk||wakeOn()||P.inWater&&P.swim)return;
  const w=curWeapon();
  const stc=w.st*matStamK(w.id);if(P.stam<stc){if(playTime-lastStamMsgT>1.2){msg('Liian uupunut.','warn');lastStamMsgT=playTime;}return;}
  P.stam-=stc;P.stamDelay=1;P.atk={t:0,dur:(w.spd+.2)/PCOMBAT,hitAt:w.spd*.55/PCOMBAT,done:false,w,offBusy:!!equipped('offhand')};plSnd('lyonnit','lataus',{v:.8});   /* v2.25 iskun alku */
  // Vuorotellen vasen-ylhäältä / oikea-ylhäältä viistoiskut
  P.swingSide=-(P.swingSide||1);P.atk.side=P.swingSide;
  // Kääntyminen kursorin suuntaan ei ole hetkellinen: pieni viive (iskun ajastin odottaa)
  const diff=Math.abs(((camYaw+Math.PI-P.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI);P.turnWait=diff>.4?Math.min(.28,.08+diff*.1):0;
  // Keihäs: kärki kohdistetaan kohteeseen (nousukulma p vaakatasosta)
  if(w.id==='keihas'){let ty=P.pos.y+1.3,th=3,best=1e9;const fx=Math.sin(camYaw+Math.PI),fz=Math.cos(camYaw+Math.PI);
    for(const m of mobs){if(m.dead||m.dun!==P.inDun)continue;const dx=m.pos.x-P.pos.x,dz=m.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d>w.range+m.def.r+1||(d>.5&&(dx*fx+dz*fz)/d<.6))continue;if(d<best){best=d;ty=mobEyeY(m)-.2;th=Math.max(.5,d);}}
    if(best>=1e9){const c=camRayPoint(w.range+1);ty=c.y;th=Math.max(.5,Math.hypot(c.x-P.pos.x,c.z-P.pos.z));}
    P.atk.aimP=clamp(Math.atan2(ty-(P.pos.y+1.2),th),-.8,.8);}
}
// v1.33 (lista 3, kohta 28): pelaajan taistelu −10 % kaikessa: vahinko, tönäisy, lyöntinopeus (kesto ×1,1), jousen vahinko.
const PCOMBAT=.9;
function weaponDmg(w){return PCOMBAT*w.dmg*(1+.25*((w.q||1)-1))*(P.buffs.voima?1.15:1)*P.fx.dmg;}
const _nl=[];
/* v2.57 puun kaatumisnarinan sävel puun korkeuden mukaan: pieni puu korkeampi (3 m ≈ 1,17×), iso matalampi (10 m 1,0×, aarnipuu 20 m ≈ 0,85×) */
function creakP(n){const H=(TREE_H[n.type]||5)*(n.s||1);return clamp(1.25-H*.025,.85,1.2);}
function doMeleeHit(w){
  const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);let hitMob=false;const dmg=weaponDmg(w);
  for(const m of mobs){if(m.dead)continue;const dx=m.pos.x-P.pos.x,dz=m.pos.z-P.pos.z,d=Math.hypot(dx,dz);
    if(d>w.range+m.def.r)continue;if(Math.abs(m.pos.y-P.pos.y)>3+(m.type==='vartija'?3:0))continue;
    if(d>m.def.r+.4&&(dx*fx+dz*fz)/d<.45)continue;
    if(!losClear(P.pos.x,P.pos.y+1.3,P.pos.z,m.pos.x,mobEyeY(m),m.pos.z))continue;
    const sneak=P.crouch&&m.def.ai!=='boss'&&m.state!=='chase'&&m.state!=='flee';
    if(sneak)floatText('Hiiviskelyisku!',m.pos.x,m.pos.y+2.6,m.pos.z,'#ffd36a');
    m.fireHit=torchLit();damageMob(m,sneak?dmg*2:dmg,w.dt,dx,dz,(w.kb||1.5)*KB_V*PCOMBAT);m.fireHit=false;if(!hitMob)plSnd('osumat',w.dt==='blunt'?'osuma_murskaus':'osuma_isku',{pos:{x:m.pos.x,y:m.pos.y+Math.min(1.6,m.def.r*1.6),z:m.pos.z},p:sneak?.9:1});hitMob=true;if(torchLit())igniteMob(m);}   // v2.24 pelaajan osumaääni (kerran per isku)
  if(typeof netPvpMelee==='function'&&netPvpMelee(w,dmg,fx,fz))hitMob=true;   /* v4.50 moninpeli: toiseen pelaajaan kuten olentoon (netpvp.js) */
  // Tulta ja seisovaa soihtua lyömällä ne sammuvat.
  if(!hitMob)for(const p of pieces){const lit=isFirePiece(p.t)?fireLit(p):isTorch(p.t)&&p.data.burn>0;if(!lit)continue;const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);
    if(d>w.range+.5||(d>.6&&(dx*fx+dz*fz)/d<.5))continue;if(isFirePiece(p.t)){p.data.fuel=0;p.data.burn=0;p.data.ember=0;}else p.data.burn=0;   // v3.02 tallattu tuli: ei hiillosta
    if(typeof netTouch==='function')netTouch(p);   /* v4.47 moninpeli: muutos isännälle */burst(p.x,p.y+1,p.z,0x555555,10,3);sfx('hit');msg('Sammutit tulen.');return;}
  if(hitMob&&typeof rumble==='function')rumble('hit');   // v4.05 kevyt tärähdys osumasta (puhelin)
  {const hs=hitSpawner(w);if(hs&&!hitMob&&typeof rumble==='function')rumble('work');if(hs&&w.pick)return;}
  if(w.chop&&!hitMob&&campPileHit(w,fx,fz)){if(typeof rumble==='function')rumble('work');return;}   // v2.98 hylätyn leirin halkopino (story.js)
  if(hitMob&&!w.chop&&!w.pick)return;
  const list=nodesNear(P.pos.x+fx*1.2,P.pos.z+fz*1.2,w.range+1.4,_nl);let best=null,bd=1e9;
  for(const n of list){if(n.def.kind==='pick'||n.def.kind==='deco')continue;
    // tukki: lähin kohta janalla; muut: keskipiste
    let tx=n.x,tz=n.z;if(n.isLog){const ddx=n.bx-n.ax,ddz=n.bz-n.az,t=clamp(((P.pos.x-n.ax)*ddx+(P.pos.z-n.az)*ddz)/(ddx*ddx+ddz*ddz),0,1);tx=n.ax+ddx*t;tz=n.az+ddz*t;}
    const dx=tx-P.pos.x,dz=tz-P.pos.z,d=Math.hypot(dx,dz)-(n.isLog?n.rad:n.def.r*n.s);if(d>w.range+.2)continue;if(Math.hypot(dx,dz)>.5&&(dx*fx+dz*fz)/Math.max(.01,Math.hypot(dx,dz))<.3)continue;
    if(d<bd&&losClear(P.pos.x,P.pos.y+1.3,P.pos.z,tx,n.y+(n.isLog?.3:1),tz)){bd=d;best=n;}}
  if(!best)return;
  const n=best;
  if(n.def.kind==='tree'||n.def.kind==='log'){if(!w.chop){if(!hitMob){msg('Tarvitset kirveen kaataaksesi puun.','warn');sfx('hit');plSnd('osumat','ei_tehoa');}return;}
    const tier=n.isLog?n.tier:(n.def.tier||1);if(w.chop<tier){if(!hitMob){msg('Tarvitset vahvemman kirveen.','warn');sfx('hit');plSnd('osumat','ei_tehoa');}return;}
    if(typeof netNodeHitG==='function'&&netNodeHitG(n,w,hitMob,fx,fz))return;   /* v4.47 vieras: osuma isännälle (networld.js) */
    n.hp-=chopDmg(w);sfx(n.hp<=0?(n.isLog?'logBreak':'chopFinal'):n.isLog?'chopLog':'chop');shake(.08);if(!hitMob&&typeof rumble==='function')rumble('work');{const q={x:n.isLog?P.pos.x+fx:n.x,y:n.y+1,z:n.isLog?P.pos.z+fz:n.z};plSnd('osumat','osuma_puu',{pos:q});if(n.hp<=0)plSnd('osumat',n.isLog?'tukki_hajoaa':'puu_kaatuu',n.isLog?{pos:q,loc:1}:{pos:q,until:fallDur(n),fit:1,p:creakP(n),rk:TREE_RK,loc:1});   /* v2.67 narina −50 % kuuluvuus */}   /* v2.25 */
    if(n.isLog)chopLog(n);else burst(n.x,n.y+1.2,n.z,0x8a5a32,5,3);
    if(n.hp<=0){if(n.isLog)logBreak(n);else treeFell(n,Math.atan2(n.x-P.pos.x,n.z-P.pos.z),true);}}
  else if(n.def.kind==='rock'){if(!w.pick){if(!hitMob){msg('Tarvitset hakun louhiaksesi kiveä.','warn');sfx('hit');plSnd('osumat','ei_tehoa');}return;}
    if(w.pick<(n.def.tier||1)){if(!hitMob){msg('Tarvitset paremman hakun.','warn');sfx('hit');plSnd('osumat','ei_tehoa');}return;}
    if(typeof netNodeHitG==='function'&&netNodeHitG(n,w,hitMob,fx,fz))return;   /* v4.47 vieras: osuma isännälle */
    n.hp-=pickDmg(w);sfx(n.hp<=0?'rockBreak':'pick');if(!hitMob&&typeof rumble==='function')rumble('work');{const q={x:n.x,y:n.y+.8,z:n.z};plSnd('osumat','osuma_kivi',{pos:q});if(n.hp<=0)plSnd('osumat','kivi_hajoaa',{pos:q,loc:1});}   /* v2.25 */burst(n.x,n.y+.8,n.z,n.type==='kuparisuoni'?0xd9874a:n.type==='rautasuoni'?0x8a4f3c:0x8f8d86,6,4);shake(.08);
    if(n.hp<=0)rockBreak(n,true);}
}
/* v4.47 vahinko ja kaatuminen omina funktioinaan: sama sääntö omalle lyönnille ja moninpelissä vieraan lyönnille (isäntä, networld.js). own = oma lyönti (laskurit). */
const CHOP_HIT=1.29;   /* v4.65 hitaampi isku, vastaavasti enemmän puuta kerralla: kaato kestää saman ajan */
function chopDmg(w){return CHOP_HIT*(5+w.chop*4)*(1+.25*((w.q||1)-1));}
function pickDmg(w){return (9+w.pick*3)*(1+.25*((w.q||1)-1));}
const LOG_DROP_MAX=3;
function logBreak(n){removeLog(n);const c=Math.max(1,dropScale(n.dropId,Math.round(rint(rng,3,4)*n.s))),k=Math.min(c,LOG_DROP_MAX);for(let j=0;j<k;j++){const t=(j+.5)/k;spawnDrop(n.dropId,Math.floor(c/k)+(j<c%k?1:0),n.ax+(n.bx-n.ax)*t,n.y+.8,n.az+(n.bz-n.az)*t);}   /* v4.58 käyttäjä: sama määrä puuta enintään LOG_DROP_MAX pinona (vähemmän kappaleita = ei piikkiä, vähemmän verkkoviestejä) */burst(n.x,n.y+.4,n.z,0x6b4527,12,4);}
function treeFell(n,a,own){const rz=isResinTree(n);killNode(n);fallTree(n,a,true);if(own){bump('trees');oddEv('tree');}n._seed={rz};}   // v3.06 siemen 5 % / pihkapuu 70 %
function rockBreak(n,own){killNode(n);if(own)bump('rocks');burst(n.x,n.y+.6,n.z,0x8f8d86,16,6);for(const [id,lo,hi] of n.def.drops){const c=rint(rng,lo,hi);for(let j=0;j<c;j++)spawnDrop(id,1,n.x,n.y+.8,n.z);}}
// v0.92: kb = tönäisyn alkunopeus (m/s, oletus 4); vaimenee 6/s → matka ≈ kb/7,5 m (mitattu). Isot olennot vastustavat (säde > 0,6 / 0,8).
/* v1.31: tönäisyarvo N (ITEMS.kb, näytetään ilman yksikköä) = N/2 m tavalliseen viholliseen (10 → 5 m). Nopeus N·3,75 m/s, vaimennus 6/s. Isot olennot (r > .6 / .8) lentävät 70 % / 40 %. Lennon ajan vihollinen on kyvytön (ai.js). */
const KB_V=3.75;   // mitattu: arvo 10 → 5 m (harmaasusi)
function damageMob(m,dmg,dt,kx,kz,kb=4){
  if(m.dead||m.sinking)return;   // v0.95: vajoava/nouseva vartija on haavoittumaton
  /* v4.48 moninpeli: vieraalla vahinko lasketaan isännällä (pyyntö netMobHitG), tässä vain paikallinen palaute; isännällä lyöjä S = vieraan proksi */
  const G=typeof netMobHitG==='function'&&netMobHitG(m,dmg,dt,kx,kz,kb),S=typeof nmHitSrc==='function'?nmHitSrc():P;m.hitBy=S===P?'':S.id;if(typeof ncHitMark==='function')ncHitMark(m);   /* v4.51 osallistujat (yhteinen XP, netchar.js) */
  m.pHit=playTime;   // v2.15: pelaajan osuma (DEV Näkymätön: lyöty olento huomaa sinut 10 s)
  const mult=(m.def.weak&&m.def.weak[dt])||1;dmg*=mult;
  m.hp-=dmg;m.flash=.15;m.lastHit=playTime;m.angry=true;m.hurtT=playTime;m.seenT=playTime;m.lastPX=S.pos.x;m.lastPZ=S.pos.z;   // v2.08: osuma = muisti
  if(G){m.hp=Math.max(.5,m.hp);if(typeof netMobPred==='function')netMobPred(m,dmg);}
  if(m.def.ai!=='boss'&&m.def.ai!=='rboss'){const l=Math.hypot(kx,kz)||1,k=kb*(m.def.r>.8?.4:m.def.r>.6?.7:1);m.vel.x+=kx/l*k;m.vel.z+=kz/l*k;m.wind=0;}
  floatText(Math.round(dmg)+'',m.pos.x,m.pos.y+(m.type==='vartija'?6:(m.def.fh||1.8)),mult>1.2?'#ffd36a':mult<.9?'#a99d89':'#eee5d3');
  sfx('hit');bleed(m.pos.x,m.pos.y+Math.min(3,(m.barH||m.def.r*2.4)*.55),m.pos.z,bleedKind(m.type),m.def.r,dmg,m.dun,kx,kz,kb);if(dt==='slash'&&SET.bloodFx)addSlash(m);else if(Math.random()<.6)addWound(m);   // v1.37 (kohta 24): veri ja haavat
  if(m.hp<=0&&!G)killMob(m);else if(playTime-(m.sndHurt??-9)>.4&&!mobBurning(m)){m.sndHurt=playTime;creSnd(m,'hurt');}   /* v2.17: palaessa kipuääni tulee creTick:stä 1,7–2,1 s välein */   // v1.84 osumaääni, tauko 0,4 s
}
// Tuli (v0.75): soihdulla lyöty tai tulinuolella osuttu mobi/eläin palaa 5–10 s, 5 hp/s. Sade tai vesi sammuttaa heti.
/* v1.97: mobi on märkä, kun sataa eikä se ole katon alla (suoja tarkistetaan korkeintaan 1 s välein, vain kun sataa) tai se on vedessä.
   Märkä mobi ei syty; sateen sammuttama mobi ei syty uudelleen 3 s:iin; "Syttyi!"-ääni ja -teksti enintään 4 s välein per mobi. */
function mobWet(m){if(m.dun)return false;if(m.pos.y<water.position.y-.3)return true;   /* v2.17: vedessä (yli 0,3 m) sammuu heti eikä syty */if(!(wRain>.5))return false;if(playTime>=(m.shU||0)){m.shU=playTime+1;m.shd=sheltered(m.pos.x,m.pos.y,m.pos.z);}return !m.shd;}
function igniteMob(m){if(m.dead)return;if(typeof netMobIgniteG==='function'&&netMobIgniteG(m))return;   /* v4.48 vieras: sytytys isännälle */if(mobWet(m)||playTime<(m.igniteCd||0))return;const fresh=!(m.burnT>0);m.burnT=5+Math.random()*5;
  if(!m.fireFx){const g=new THREE.Group(),h=(m.barH||m.def.r*2.8)*.55,r=Math.max(.25,m.def.r*.7);
    for(const [x,z,s] of [[0,0,1],[r*.6,.1,.7],[-r*.6,-.1,.75],[.05,r*.5,.6]]){const a=new THREE.Mesh(new THREE.ConeGeometry(.16*s*r*2,.6*s*r*2,6),MAT.flame),b=new THREE.Mesh(new THREE.ConeGeometry(.09*s*r*2,.4*s*r*2,6),MAT.flame2);a.position.set(x,h,z);b.position.set(x,h-.03,z);g.add(a,b);}
    for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.1*r*2,.45*r*2,5),MAT.flame);const a2=i/4*TAU;c.position.set(Math.cos(a2)*r*.8,h*.55,Math.sin(a2)*r*.8);g.add(c);}   // v1.23 tulisempi: lisää liekkejä vartalolla
    for(let i=0;i<6;i++){const a2=i/6*TAU+.5,c=new THREE.Mesh(new THREE.ConeGeometry(.12*r*2,(.7+Math.random()*.4)*r*2,6),i%2?MAT.flame2:MAT.flame);c.position.set(Math.cos(a2)*r*.5,h*(.9+Math.random()*.4),Math.sin(a2)*r*.5);g.add(c);}   // v1.37 (kohta 36): korkeampi liekkikruunu
    {const gl=new THREE.Mesh(new THREE.SphereGeometry(r*1.1,10,8),new THREE.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false}));gl.position.y=h*.8;gl.userData.glow=1;g.add(gl);}
    m.f.g.add(g);m.fireFx=g;}
  if(!m.fireLight){m.fireLight={x:m.pos.x,y:m.pos.y+.4,z:m.pos.z,c:0xff7a2a,i:2.2,on:()=>!m.dead&&mobs.includes(m),move:true};   /* v4.63 kuollut / poistettu olento ei valaise (KORJAUKSET 248) */lightSources.push(m.fireLight);updateLights();}   // v1.23 valo maahan mobin alle
  if(fresh&&playTime-(m.igFx||-99)>4){m.igFx=playTime;sfx('build',1.4,.6);floatText('Syttyi!',m.pos.x,m.pos.y+(m.barH||2)+.6,m.pos.z,'#ff9a3a');}m.hurtT=playTime;}
function stopBurn(m){m.burnT=0;if(m.fireFx){m.f.g.remove(m.fireFx);m.fireFx=null;}if(m.fireLight){const i=lightSources.indexOf(m.fireLight);if(i>=0)lightSources.splice(i,1);m.fireLight=null;updateLights();}}
/* v4.48 palamisen ulkoasu omana funktionaan (moninpelin vieraan nukke näyttää isännän palavan olennon) */
function burnVisTick(m,dt){
  if(m.fireFx){const t=playTime*9;m.fireFx.children.forEach((c,i)=>{if(c.userData.glow){c.material.opacity=.14+.08*Math.abs(Math.sin(t*.7+i));return;}c.scale.y=.8+.35*Math.abs(Math.sin(t+i*1.7));});if(Math.random()<dt*24)emitEmber(m.pos.x+(Math.random()-.5)*.7,m.pos.y+(m.barH||1.5)*(.3+Math.random()*.6),m.pos.z+(Math.random()-.5)*.7,'spark');if(Math.random()<dt*3)emitEmber(m.pos.x,m.pos.y+(m.barH||1.5),m.pos.z,'smoke');if(Math.random()<dt*5)smokePuff(m.pos.x+(Math.random()-.5)*m.def.r,m.pos.y+(m.barH||1.5)*.9,m.pos.z+(Math.random()-.5)*m.def.r,1.1+m.def.r,.2);}   // v1.37 (kohta 36): isoja savupilviä
  if(m.fireLight){m.fireLight.x=m.pos.x;m.fireLight.y=m.pos.y+.4;m.fireLight.z=m.pos.z;}}
// Palavan mobin päivitys: palauttaa true, jos mobi kuoli tulessa.
function updateBurn(m,dt){if(mobWet(m)){stopBurn(m);m.igniteCd=playTime+3;if(playTime-(m.exFx||-99)>2.5){m.exFx=playTime;burst(m.pos.x,m.pos.y+1,m.pos.z,0x9a9a9a,6,2);}return false;}   /* v2.17: sammumisefekti enintään 2,5 s välein */
  m.burnT-=dt;if(!m.sunBurn)m.hp-=FIRE_DPS_M*dt;m.hurtT=playTime;m.lastHit=playTime;
  // v1.87: palava pomo (boss/rboss) ähkii silmukkana: oma kipuääni (hurt) matalampana (×0,78) ja hiljaisempana (×0,55), 1,4–2,2 s välein, alle 60 m päässä
  /* v2.17: palamisen kipuääni (myös pomot, matalampi ja hiljaisempi) soi creTick:ssä 1,7–2,1 s välein */
  burnVisTick(m,dt);
  if(m.hp<=0){stopBurn(m);killMob(m);return true;}
  if(m.burnT<=0)stopBurn(m);return false;}
// Ammukset heikoimmasta parhaaseen (v0.76). Jos ammusta ei ole valittu (flags.ammo), käytetään heikointa jota on; valittu ammus käytetään
// ensin ja sen loputtua taas heikoimmasta alkaen. Uusi ammus lisätään listaan oikeaan kohtaan (esim. tulevat rautanuolet).
const AMMO=['puunuolet','nuolet','sulkanuolet','tulinuolet'];   // heikoimmasta parhaaseen (v2.06: puunuolet)
function ammoId(){if(flags.ammo&&invCount(flags.ammo)>0)return flags.ammo;return AMMO.find(id=>invCount(id)>0)||null;}
function killMob(m){m.dead=true;m.deadT=0;m.ashDeath=m.burnT>0||!!m.fireHit;if(m.type==='emakko')orphanPiglets(m);if(m.fam)famEnd(m.fam);   /* v2.14 */
  if(m.def.ai==='boss'||m.def.ai==='rboss')sfx('slam',.6,.8);else if(!creSnd(m,'death')&&!CRE_SILENT.has(m.type))sfx('die');   /* v2.16: kivivartija hiljainen kunnes omat */   // v1.84 oma kuolinääni; v1.89 pomon kuolinääni soi vasta kuolema-animaatiossa
  if(m.sunKill){onMobKilled(m);return;}   // v1.50: auringossa tuhkaksi palanut – ei saalista, XP:tä eikä tappotilastoa
  if(!(m.hitBy&&typeof netKillCredit==='function'&&netKillCredit(m)))mobKillStats(m);   /* v4.48 moninpeli: vieraan tappo → tilastot ja XP vieraalle (netmobs.js) */
  {const B=m.def.ai==='boss'||m.def.ai==='rboss',OW=B&&typeof nbLootOwners==='function'?nbLootOwners(m):null;   /* v4.57 moninpeli: jokaiselle pelaajalle oma arvottu saalis (netboss.js) */
  for(const o of OW||[0])for(const [id,lo,hi] of [...m.def.drops,...(m.rv&&REALM_LOOT[m.realm]||[])]){const c=rint(rng,lo,hi);if(c>0){if(B)(m.bossLoot||(m.bossLoot=[])).push([id,c,o]);else spawnDrop(id,c,m.pos.x,m.pos.y+1,m.pos.z);}}}   // v0.91: ulottuvuusversioilla lisäsaalis; v1.90 pomon saalis ilmestyy kuolema-animaatiossa
  if(m.archer&&Math.random()<.5)spawnDrop('nuolet',2+(Math.random()*4|0),m.pos.x,m.pos.y+1,m.pos.z);   // v1.42 jousikalmo pudottaa joskus nuolia
  if(m.type==='vartija'&&!m.devSpawn){const fin=!flags.won;flags.boss=1;if((fin||cycN()>0)&&typeof endBegin==='function')endBegin(m);bossDefeated();}   /* v3.61 ensimmäinen voitto → loppujakso (ending.js) */   /* v1.94: palkin piilotus/KUKISTETTU hoitaa bossBarTick */   // v1.91: DEV-luotu vartija ei kirjaa voittoa
  if(m.dunIdx!==undefined){dunKilled[m.dunIdx]=1;mobRespQueue('barrow',m.dunIdx,m.type);}   // v3.00 uusiutuu 20 min jonossa
  if(m.sinetti&&!flags.sinetti){flags.sinetti=1;spawnDrop('sinetti',1,m.pos.x,m.pos.y+1,m.pos.z);msg('Ylimyksen vyöltä putoaa Kalmon sinetti!','loot');}   // v2.62
  onMobKilled(m);
}
/* v4.48 tapon tilastot ja XP omana funktionaan (moninpelin vieras saa omansa isännän kuolinviestistä 'mk') */
function mobKillStats(m){stbKilled(m);P.kills++;bump('kills');bump('k_'+m.type);oddEv('kill',m);cycKillXp(m);addXp(Math.round(m.def.hp/(m.type==='vartija'?2:5))+3,m.def.n);}
// Jousi: täysi vetoaika 1,6 s (laatu 2: 1,3 s, laatu 3: 1,07 s). Vajaa veto = vähemmän vahinkoa, hitaampi nuoli ja jyrkempi kaari; laatu suoristaa ja pidentää lentoa.
/* v1.23 (lista 2, kohdat 15–17) jouset ja nuolet:
   BOW_STATS: veto (s), nuolen nopeus- ja tarkkuuskerroin. Hiidenjousi vetää 1,15 s, nuoli +25 % nopeampi, hajonta ×0,7.
   AMMO_STATS: sulitettu +25 % nopeus, −40 % pudotus, +15 % vahinko, puolet tuulesta; tulinuoli = piikivinuoli + sytyttää.
   Hajonta (asteina): 10° × (1 − veto) + liike (juoksu 2°, ilmassa 3°), × jousen tarkkuus, ★-laatu pienentää. Täysi veto paikallaan = 0°. */
const SAND_MAX=20,GLASS_T=15;   // v2.07 sulatusuuni: enintään 20 hiekkaa, 2 hiekkaa → 1 lasi 15 s (1 puu)
const BOW_STATS={jousi:{draw:1.6,spd:1,acc:1},hiidenjousi:{draw:1.15,spd:1.25,acc:.7}};
const AMMO_STATS={puunuolet:{spd:1,grav:1.3,dmg:.6,wind:1.2,wood:1},nuolet:{spd:1,grav:1,dmg:1,wind:1},   /* v2.06 puunuoli: putoaa 30 % enemmän, tuuli 20 % enemmän, vahinko −40 % */sulkanuolet:{spd:1.25,grav:.6,dmg:1.15,wind:.5},tulinuolet:{spd:1,grav:1,dmg:1,wind:1,fire:1}};
function bowStats(w){return BOW_STATS[w.id]||BOW_STATS.jousi;}
// v1.49 (lista 5, kohta 3): kyykyssä veto ja nuolen nopeus +10 %, täysi veto paikallaan kyykyssä = ei hajontaa; seisten täydelläkin pieni hajonta.
const BOW_CROUCH_K=1.1,BOW_STAND_MIN=1.1;
function bowCrouch(){return !!P.crouch&&P.onGround;}
function bowDrawTime(){const w=curWeapon();return bowStats(w).draw/(1+.25*((w.q||1)-1))/(bowCrouch()?BOW_CROUCH_K:1);}
// nuolen lähtönopeus ja painovoima (sama kaava ammuttaessa ja tiputusristikossa)
function bowShot(k,am){am=am||ammoId();const w=curWeapon(),q=w.q||1,a=AMMO_STATS[am]||AMMO_STATS.nuolet,b=bowStats(w);
  return {v:(14+36*k)*(1+.1*(q-1))*b.spd*a.spd*(bowCrouch()?BOW_CROUCH_K:1),g:7/(1+.3*(q-1))*a.grav};}
function bowSpread(){const w=curWeapon(),q=w.q||1,k=Math.min(1,P.bowDraw||0),hv=Math.hypot(P.vel.x,P.vel.z),mv=!P.onGround?1.5:hv>.6?1:0;
  return (10*(1-k)+mv*2+(bowCrouch()?0:BOW_STAND_MIN))*bowStats(w).acc/(1+.3*(q-1));}
// v1.23 (kohta 16): paremmat materiaalit kuluttavat vähemmän kestävyyttä per isku (kivi/puu 1, kupari .9, rauta .8, hiiden .7)
function matStamK(id){return !id?1:id.startsWith('hiiden')?.7:id.startsWith('rauta')?.8:(id.startsWith('kupari')||id==='miekka')?.9:1;}
const SHIELD_COST={kilpi:.9,kuparikilpi:.75,rautakilpi:.6};
// v1.33 (lista 3, kohta 4): kilpi kuluu torjunnoista. Kestävyys (osumia): puu 20, kupari 15, rauta 15. Rikki (s.shBrk = playTime) → ei torju
// 60 s, sitten taas ehjä. s.shHit = käytetyt osumat. Torjunta: puu 60 %, kupari 80 %, rauta 90 % (★-taso +10 %/taso).
const SHIELD_HITS={kilpi:20,kuparikilpi:15,rautakilpi:15},SHIELD_FIX=60;
function shieldOk(s){if(s.shBrk!=null&&playTime-s.shBrk>=SHIELD_FIX){s.shBrk=null;s.shHit=0;msg(`${ITEMS[s.id].n} on taas ehjä.`,'loot');invDirty=true;updateGear();}return s.shBrk==null;}
function shieldWear(s){s.shHit=(s.shHit||0)+1;invDirty=true;if(s.shHit>=(SHIELD_HITS[s.id]||15)){s.shBrk=playTime;sfx('crumble',1.2,.7);burst(P.pos.x,P.pos.y+1.2,P.pos.z,0x8a5a32,14,4);msg(`${ITEMS[s.id].n} hajosi! Se korjautuu itsestään minuutissa.`,'warn');updateGear();}}
/* v2.01 TÄHTÄYS: kamera on tähdätessä 0,75 m pelaajan oikealla, nuoli lähtee pelaajasta. Nuoli suunnataan pisteeseen, johon tähtäyspiste osuu –
   aiemmin kameran säde ei huomioinut olentoja, vaan osui maahan/70 m olennon taakse, jolloin lähempi kohde jäi nuolen radan oikealle puolelle
   (nuoli meni ~0,6 m vasemmalle 15 m:ssä). Nyt säde testataan myös olentojen pystylieriöihin (säde def.r, korkeus barH) → nuoli osuu ristikon kohtaan
   (vain painovoima ja tuuli kaartavat). */
function bowAimPoint(max){const p=camRayPoint(max),{o,d}=camRay();let best=o.distanceTo(p);
  for(const m of mobs){if(m.dead||!!m.dun!==P.inDun)continue;const r=(m.def.r||.5)+.1,h=m.barH||(m.def.r||.5)*2.6,dx=m.pos.x-o.x,dz=m.pos.z-o.z;
    const a=d.x*d.x+d.z*d.z;if(a<1e-6)continue;const t0=(dx*d.x+dz*d.z)/a;if(t0<1||t0>best)continue;const cx=o.x+d.x*t0-m.pos.x,cz=o.z+d.z*t0-m.pos.z,c2=cx*cx+cz*cz;if(c2>r*r)continue;
    const t=t0-Math.sqrt((r*r-c2)/a),y=o.y+d.y*t;if(t>1&&t<best&&y>m.pos.y-.2&&y<m.pos.y+h)best=t;}
  return o.addScaledVector(d,best);}
/* v2.03 LENTORATA tähtäimeen: sama lähtö (pelaaja + 1,5 m, 0,6 m eteen), suunta (bowAimPoint), nopeus ja painovoima (bowShot) sekä tuuli kuin
   oikealla nuolella (updateProjs). Palauttaa merkkietäisyyksien (vaakamatka m) 3D-pisteet ja maahan osuman. Katsekulma (ylös/alas) vaikuttaa suoraan. */
const AIM_MARKS=[10,20,30,40,50,60,70,80,100,120,150];
function bowTraj(){const am=ammoId()||'nuolet',a=AMMO_STATS[am]||AMMO_STATS.nuolet,bs=bowShot(Math.min(1,P.bowDraw||0),am),from=new V3(P.pos.x,P.pos.y+1.5,P.pos.z);
  const dir=bowAimPoint(70).sub(from).normalize();from.addScaledVector(dir,.6);const p=from.clone(),v=dir.multiplyScalar(bs.v),x0=p.x,z0=p.z,dt=1/60,marks=[];let mi=0,land=null;
  for(let i=0;i<60*5;i++){v.y-=bs.g*dt*.5;if(!P.inDun){const wa=WIND.spd*ARROW_WIND*dt*a.wind;v.x+=WIND.x*wa;v.z+=WIND.z*wa;}
    const ox=p.x,oy=p.y,oz=p.z;p.addScaledVector(v,dt);v.y-=bs.g*dt*.5;   /* v3.32 sama tarkka rata kuin nuolella */const hd=Math.hypot(p.x-x0,p.z-z0);
    while(mi<AIM_MARKS.length&&hd>=AIM_MARKS[mi]){const pd=Math.hypot(ox-x0,oz-z0),k=hd>pd?(AIM_MARKS[mi]-pd)/(hd-pd):1;marks.push({d:AIM_MARKS[mi],p:new V3(ox+(p.x-ox)*k,oy+(p.y-oy)*k,oz+(p.z-oz)*k)});mi++;}
    {const vl=v.length()||1,tx=p.x+v.x/vl*.45,ty=p.y+v.y/vl*.45,tz=p.z+v.z/vl*.45,g=P.inDun?DUN.y:terrainH(tx,tz);   // kärki osuu (kuten arrowContact)
      let hitB=null;if(ty>=g){const n=Math.max(1,Math.ceil(vl*dt/.25));for(let j=1;j<=n&&!hitB;j++){const k=j/n,bx=ox+(p.x-ox)*k+v.x/vl*.45,by=oy+(p.y-oy)*k+v.y/vl*.45,bz=oz+(p.z-oz)*k+v.z/vl*.45;if(arrowBlocked(bx,by,bz))hitB=new V3(bx,by,bz);}}
      if(ty<g||hitB){let q=hitB||new V3(tx,ty,tz);if(ty<g){const px=ox+v.x/vl*.45,py=oy+v.y/vl*.45,pz=oz+v.z/vl*.45,og=P.inDun?DUN.y:terrainH(px,pz),k=clamp((py-og)/((py-og)-(ty-g)||1),0,1);q.set(px+(tx-px)*k,py+(ty-py)*k,pz+(tz-pz)*k);}
        land={d:Math.round(Math.hypot(q.x-x0,q.z-z0)),p:q};break;}}if(mi>=AIM_MARKS.length)break;}
  return {marks,land};}
function fireBow(){
  const w=curWeapon();const k=Math.min(1,P.bowDraw),am=ammoId();if(!am)return;invRemove(am,1);bump('shots');
  const from=new V3(P.pos.x,P.pos.y+1.5,P.pos.z);
  const tgt=bowAimPoint(70);const dir=tgt.sub(from).normalize();   // v2.01: tähtäyspiste huomioi olennot (ei ohi vasemmalle)
  from.addScaledVector(dir,.6);
  {const sp=bowSpread()*Math.PI/180;if(sp>1e-4){const r=Math.sqrt(Math.random())*Math.tan(sp),ph=Math.random()*TAU,ux=_tmpV2.set(-dir.z,0,dir.x).normalize(),vy=new V3().crossVectors(dir,ux);
    dir.addScaledVector(ux,Math.cos(ph)*r).addScaledVector(vy,Math.sin(ph)*r).normalize();}}   // vajaa veto: nuoli lähtee tähtäysympyrän alueelle
  const a=AMMO_STATS[am]||AMMO_STATS.nuolet,bs=bowShot(k,am);shootArrow(from,dir,bs.v,weaponDmg(w)*(.2+.8*k)*a.dmg,'player',bs.g,!!a.fire,!!a.wood);
  projs[projs.length-1].windK=a.wind;   /* v2.06: nuolikohtainen tuulikerroin (sulitettu .5, puu 1.2) */sfx('bow');plSnd('jousi','laukaus');P.yaw=camYaw+Math.PI;
}
// v1.39 (lista 4, kohdat 8–9): vahinkokerroin sille, joka parhaillaan päivittyy (ai.js asettaa): pomot ×1,2, vartijat ×1,8.
let HURT_K=1;
function hurtPlayer(dmg,fx,fz){if((state==='paused'&&!pauseRun)||state==='intro')return;   /* v3.13 käyttäjä: Käynnissä-tilassa valikon takana maailma on aito (kuin AFK) – vahinko ja kuolema */   // v1.43: valikon takana käynnissä oleva maailma ei vahingoita
  dmg*=HURT_K*cycDmgK();   // v3.89 herätetyt pomot iskevät kovempaa (cycle.js)
  if(P.dead||P.invul>0||P.spawnProt>0||godOn())return;
  let d=dmg;const dx=fx-P.pos.x,dz=fz-P.pos.z,l=Math.hypot(dx,dz)||1;
  if(typeof oddNote==='function'&&!P.blocking)oddNote('hit');
  if(P.blocking){const facing=(Math.sin(P.yaw)*dx+Math.cos(P.yaw)*dz)/l;let sh=equipped('shield');if(sh&&!shieldOk(sh))sh=null;const blk=sh?ITEMS[sh.id].block*(1+.1*((sh.q||1)-1)):.3;
    if(facing>.2){const cost=d*(sh?SHIELD_COST[sh.id]||.9:.9);if(P.stam>=cost){P.stam-=cost;P.stamDelay=1;d*=1-Math.min(.95,blk);sfx('block');plSnd('lyonnit','torjunta');if(sh)shieldWear(sh);burst(P.pos.x+dx/l*.7,P.pos.y+1.2,P.pos.z+dz/l*.7,0xffe08a,6,3);}else{P.stam=0;P.stagger=1.2;msg('Torjunta murtui!','warn');}}}
  const a=equipped('armor');if(a)d*=20/(20+ITEMS[a.id].arm*armorK(a));   // v3.88 armorK: laatu + koristelu
  if(d>=1){bleed(P.pos.x,P.pos.y+1.2,P.pos.z,'blood',.45,d,P.inDun,-dx,-dz,8);P.hp-=d;P.hurtFlash=.6;sfx('hurt');shake(.25);floatText('-'+Math.round(d),P.pos.x,P.pos.y+2.2,'#e0614f');P.vel.x-=dx/l*5;P.vel.z-=dz/l*5;P.push={x:-dx/l,z:-dz/l,t:playTime,s:Math.min(1,d/25)};if(typeof netFxHurt==='function')netFxHurt(d,-dx/l,-dz/l);}   /* v4.50 veri ja numero muille */   // v2.73 kaatumissuunta
  P.invul=.25;
  if(P.hp<=0)playerDie();
}
P.vel=new V3();
/* v3.02 käyttäjä: ruoat nerffattu (vähemmän kylläisyyttä), pataruoat täyttävät eniten: Kylläinen (ravittu, f.kyl s) → nälkä KYL_K (puolet hitaammin),
   täyteen syötynä täysi vatsa pysyy 60 s + KYL_FULL × kyl. */
const KYL_K=.5,KYL_FULL=.25;
// Ähky tulee vain, jos kylläisyys on jo täynnä (≥99) ja syö silti; palkin täyttyminen syödessä ei aiheuta sitä. Kesto 52 s (−30 %).
const LIQUID_FOOD=/keitto|puuro|pata$|risotto|hillo/;   // v3.08 ruoat, joita ei tarvitse purra (keitot, puurot, padat, risotto, hillo)
/* v3.27 käyttäjä: raaka kala sairastuttaa todennäköisemmin (RAW_FISH_SICK) ja voi tuoda loisen (RAW_FISH_LOINEN): LOINEN_T s, nälkä kuluu LOINEN_K× nopeammin. */
const RAW_FISH_SICK=.75,RAW_FISH_LOINEN=.5,LOINEN_T=[60,600],LOINEN_K=1.2;
function eat(s){const f=ITEMS[s.id].food;oddEv('eat',s.id);   /* v3.89 Hiiden koetukset */
  if(P.hunger>=99&&!f.raw&&!f.buff){P.buffs.vatsakipu=52;msg('Söit vaikka olit jo täynnä – vatsaa kivistää.','warn');}
  P.hunger=Math.min(100,P.hunger+f.h);if(P.hunger>=99.5){P.hunger=100;P.buffs.taysi=Math.max(P.buffs.taysi||0,60+(f.kyl?f.kyl*KYL_FULL:0));if(f.kyl)flags.potFull=1;}   /* v3.02 pataruoka pitää täyden vatsan pidempään */
  if(f.kyl)P.buffs.ravittu=Math.max(P.buffs.ravittu||0,f.kyl);   /* v2.00: täyteen syöty = 100, ja ensimmäinen pudotus vasta 60 s:n kuluttua */
  if(f.hp)P.heal+=f.hp;if(f.st)P.stam=Math.min(maxStam(),P.stam+f.st);
  if(f.raw&&(f.spoiled||Math.random()<(f.fish?RAW_FISH_SICK:.45))){P.buffs.pahoinvointi=f.spoiled?70:40;msg(f.spoiled?'Pilaantunut kala – vatsa menee sekaisin.':f.fish?'Raaka kala kääntää vatsaa.':'Raaka liha kääntää vatsaa.','warn');}   // kaikki raa'at lihat (v2.80)
  if(f.fish&&f.raw&&Math.random()<RAW_FISH_LOINEN){const t=LOINEN_T[0]+Math.random()*(LOINEN_T[1]-LOINEN_T[0]);P.buffs.loinen=Math.max(P.buffs.loinen||0,t);msg(`Raa'assa kalassa oli loinen – ruoka kuluu nopeammin (${Math.round(t/60)} min).`,'warn');}   // v3.27
  if(f.buff)P.buffs[f.buff]=300;if(!f.raw)flags.ate=1;
  const liq=LIQUID_FOOD.test(s.id);if(Array.isArray(s.fl)&&typeof flTake==='function')flTake(s,1);s.n--;if(s.n<=0){if(s.eq)s.eq=false;inv[inv.indexOf(s)]=null;if(typeof updateGear==='function')updateGear();}invDirty=true;   /* v3.36: syödyn kalan yksilötieto pois pinosta, käteen varattu vapautetaan */sfx('eat');if(liq){const k=2+Math.floor(Math.random()*3);for(let i=0;i<k;i++)setTimeout(()=>plSnd('kaytto','juominen',{p:1+(Math.random()-.5)*.08}),i*520);}else plSnd('kaytto','syominen');msg(`${liq?'Söit lusikalla':'Söit'}: ${ITEMS[s.id].n}`);if(typeof netFxEv==='function')netFxEv({k:'e',l:liq?1:0});   /* v4.50 muut näkevät syömisen */   /* v3.08 käyttäjä: nestemäinen ruoka → juomisääni 2–4 kertaa */
}
// v2.00 juomat: parannus = terveys heti täyteen; elpyminen = +1 terveys/s 60 s; sisu = kylläisyys täynnä 5 min (+ 60 s ennen pudotusta) ja kestävyys täynnä 30 s.
function drink(s){const d=ITEMS[s.id],p=d.potion;if(typeof netFxEv==='function')netFxEv({k:'e',l:1});   /* v4.50 */
  if(p.full){P.hp=maxHp();floatText('Terveys täynnä!',P.pos.x,P.pos.y+2.2,P.pos.z,'#ff6a6a');}
  if(p.regen)P.buffs.elpyminen=p.regen;
  if(p.sisu){P.buffs.kylla=300;P.buffs.sisu=30;P.hunger=100;P.stam=maxStam();}
  burst(P.pos.x,P.pos.y+1.2,P.pos.z,new THREE.Color(d.c).getHex(),10,2);
  s.n--;if(s.n<=0)inv[inv.indexOf(s)]=null;invDirty=true;sfx('eat',1.5,.8);plSnd('kaytto','juominen');msg(`Joit: ${d.n}`,'loot');}
// v1.20 (lista 2, kohta 12): perusterveys kasvaa tasoilla 2–5: 60 / 70 / 80 / 90 / 100 (+ saavutukset ja voima päälle)
function lvlHp(){return lvlBon().hp;}   // v2.70 tasopalkinnot (progress.js LVL_REW)
function maxHp(){return 60+lvlHp()+(P.buffs.voima?15:0)+BON.hp;}
function maxStam(){return 100+(P.buffs.voima?25:0)+BON.stam+lvlBon().stam;}

/* ---------------- INTERACTION ---------------- */
let lookTarget=null;
const SEAT_LOOK=[.05,.14];   // v3.94 istuinpaikan katsetoleranssi: säde m = t·0,05 + 0,14 (t = etäisyys kamerasta; muut kohteet t·0,27 + 0,35)
function findInteract(){
  if(P.sit)return null;   // v3.94 käyttäjä: istuessa ei kehotetta (E/Käytä, liike tai hyppy nousee silti – interact)
  const ray=camRay();let best=null,bs=1e9;
  // v1.40 (lista 4, kohta 23): arkut, tynnyrit, kirstut ja säkit vain kun tähtäin osuu tai on 15° sisällä (look)
  const consider=(x,y,z,obj,maxD=3.2,look)=>{const pd=dist2(x,z,P.pos.x,P.pos.z);if(pd>maxD*maxD)return;if(Math.abs(y-P.pos.y)>3)return;if(!reachClear(P.pos.x,P.pos.y+(P.crouch?.9:1.4),P.pos.z,x,y,z,obj.p))return;   /* v4.14 ei käyttöä seinän läpi (KORJAUKSET 165) */
    _tmpV.set(x-ray.o.x,y-ray.o.y,z-ray.o.z);const t=_tmpV.dot(ray.d);if(t<0)return;const perp=_tmpV.lengthSq()-t*t;if(look&&Math.sqrt(Math.max(0,perp))>(look===2?t*SEAT_LOOK[0]+SEAT_LOOK[1]:t*.27+.35))return;const sc=perp+pd*.08;if(sc<bs&&perp<2.2){bs=sc;best=obj;}};
  for(const n of nodesNear(P.pos.x,P.pos.z,3.4,_nl))if(n.def.kind==='pick')consider(n.x,n.y+.3,n.z,{kind:'node',n,label:'Poimi '+n.def.label});
  for(const it of interactables)if(dist2(it.x,it.z,P.pos.x,P.pos.z)<it.r*it.r*1.6&&!(it.off&&it.off())){if(it.look===undefined){const l=String(typeof it.label==='function'?it.label():it.label||'');it.look=/arkku|tynnyri|kirstu|säkki/i.test(l);}consider(it.x,it.y,it.z,{kind:'it',it},it.r,it.look);}
  /* v3.94 käyttäjä: Istu vain kun katse osuu istuinpaikkaan (look 2 = tarkka, SEAT_LOOK), jokainen paikka erikseen; myös hylätyn leirin hirsi */
  const seat=p=>{const S=SEATS[p.t];if(dist2(p.x,p.z,P.pos.x,P.pos.z)>12)return;for(const o of S.sp){const w=sitW(p,o,0);consider(w.x,p.y+(p.sh||S.h),w.z,{kind:'seat',p,sp:o,label:'Istu'},2.4,2);}};
  if(!P.inDun)for(const c of CAMPS)if(c.bench&&c.bench.seat)seat(c.bench.seat);
  for(const p of pieces){if(SEATS[p.t]){seat(p);continue;}const l=pieceLabel(p);if(l&&dist2(p.x,p.z,P.pos.x,P.pos.z)<12)consider(p.x,p.y+.7,p.z,{kind:'piece',p,label:l},3,!!PIECES[p.t].store);}
  resinConsider(consider);   // v2.91 pihkapuut (vain aivan rungon vieressä)
  careConsider(consider);   // v3.08 kastelu ja madot (farm.js)
  for(const g of graves)if((g.dim||'world')===curDim()&&(typeof ncGraveShown!=='function'||ncGraveShown(g)))consider(g.x,g.y+.5,g.z,{kind:'grave',g,label:(typeof ncGraveLabel==='function'&&ncGraveLabel(g))||(fitsAll(g.items)?'Kerää tavarasi hautakasasta':'Reppuun ei mahdu kaikkea – tee tilaa')},3.2,true);   /* v4.51 toisen pelaajan kasa */
  return best;
}
function pieceLabel(p){if(SEATS[p.t])return P.sit?null:'Istu';   /* v3.89 */if(PIECES[p.t].trash)return trashLabel(p);if(PIECES[p.t].store)return 'Avaa '+PIECES[p.t].n.toLowerCase();if(bt(p.t)==='ovi')return p.data.open?'Sulje ovi':'Avaa ovi';switch(p.t){
  case 'tikkaat':case 'kivitikkaat':return 'Kiipeä: pidä W (alas S)';
  case 'ovi':return p.data.open?'Sulje ovi':'Avaa ovi';
  case 'nuotio':case 'grilli':{if(p.data.cook.some(c=>c.t>=c.need))return 'Ota ruoka tulelta';const raw=!p.data.camp&&Object.keys(COOKABLE).some(id=>invCount(id)>0),em=emberOn(p);   /* v2.98 leirin nuotio: ei paistoa */return p.data.out&&p.data.fuel>0?'Sytytä nuotio uudelleen':raw&&(fireLit(p)||em)&&p.data.cook.length<(FIRE_SLOTS[p.t]||2)?(em?'Paista hiilloksella (−20 %)':'Paista ruokaa'):em?`Hiillos ${fmtMin(p.data.ember)} – lisää polttoainetta`:`Polttoainetta ${fuelText(fireRem(p),p)} – lisää`;}   // v3.02 hiilos
  case 'patanuotio':return potLabel(p);   // v3.02
  case 'vedenkeraaja':return waterLabel(p);   // v3.06
  case 'pelto':case 'kohopenkki':return fieldLabel(p);   // v3.06 farm.js, v3.07 kohopenkki
  case 'kalapoyta':return tkTableLabel(p);case 'katiska':return katLabel(p);case 'savustin':return savLabel(p);case 'kalanaulakko':case 'palkintotaulu':return nauLabel(p);   // v3.06 fish.js
  case 'soihtuteline':case 'kivisoihtu':case 'seinasoihtu':return `Polttoainetta ${fuelText(torchRem(p),p)} – lisää`;
  case 'sanky':return isNight()?'Nuku':'Aseta herätyspaikka';
  case 'arkku':return 'Avaa arkku';
  case 'tynnyri':return 'Avaa tynnyri';
  case 'sulatin':return smLabel(p);   // v3.06 smelt.js
  case 'tyopenkki':return 'Käytä työpenkkiä';
  case 'ahjo':return 'Käytä ahjoa';
  default:return null;}}
const E_ANIM_T=.42;   // v3.06 E-toiminnon käsiliike (player.js)
function interact(){if(ENDG.lock||wakeOn())return;   /* v3.61 loppujakso */if(P.insp)inspectStop();
  if(P.dead)return;if(P.sit){sitStand();return;}   /* v3.89 E nousee */const t=lookTarget;if(t&&t.kind==='it'&&t.it.info)return;   /* v4.87 vain teksti (lautta, shore.js) */
  if(!t){if(typeof fishRelease==='function'&&fishRelease())return;   /* v3.27 kala kädessä veden äärellä → vapautus */if(typeof tkNoTarget==='function'&&tkNoTarget())return;resinNoTarget();return;}   /* v3.14 mato koukkuun vapa kädessä */P.eT=playTime;
  if(t.kind==='resin'){resinInteract(t.n);return;}   // v2.91
  if(t.kind==='care'){careInteract(t);return;}   // v3.08 farm.js
  if(t.kind==='node'&&typeof netPickG==='function'&&netPickG(t.n))return;   /* v4.47 vieras: poiminta isännän kautta (networld.js) */
  if(t.kind==='node'){const n=t.n,d=n.def,own=n.planted&&CROP_SEED[n.type];const c=own?GROUND_YIELD:rint(rng,d.n[0],d.n[1]);   /* v3.07 maahan istutettu: 2 + siemen (siemen vasta onnistuneen poiminnan jälkeen) */const left=invAdd(d.item,c);if(left>0){if(left<c)invRemove(d.item,c-left);msg('Reppu on täynnä – et voi poimia.','warn');return;}   /* v1.17: ei osittaista poimintaa (ennen loput hävisivät) */bump('picked');msg(`+${c-left} ${ITEMS[d.item].n}`,'loot');sfx('pickup');plSnd('kaytto','poiminta',PL_PICK());killNode(n);if(own)giveOrDrop(CROP_SEED[n.type],1,n.x,n.y+.5,n.z);return;}
  if(t.kind==='it'){t.it.use();return;}
  if(t.kind==='seat'){sitStart(t.p,t.sp);return;}   // v3.94 istuinpaikka (myös leirin hirsi)
  // v0.93: hautakasa ei katoa koskaan itsestään. Jos kaikki mahtuu reppuun, tavarat otetaan kerralla; muuten kasa avautuu arkkuikkunaan
  // (ota mitä mahtuu, loput jäävät). Kun kasa on tyhjä, se vajoaa maahan (graveVanish) ja pääkallo poistuu kartalta.
  if(t.kind==='grave'){const g=t.g;if(typeof netGraveUse==='function'&&netGraveUse(g))return;   /* v4.51 moninpeli: vain omistaja, vieraalla isännän kautta (netchar.js) */if(fitsAll(g.items.filter(Boolean))){for(const s of g.items)if(s)invAdd(s.id,s.n,s.q||1);g.items.length=0;graveVanish(g);msg('Sait tavarasi takaisin.','loot');sfx('pickup');return;}
    while(g.items.length<Math.max(16,g.items.length))g.items.push(null);if(openPanel)closePanels(true);togglePanel('chest');curChest={found:true,grave:g,title:'Hautakasa',data:{items:g.items}};sfx('pickup');plSnd('kaytto','arkku_auki');renderChest();
    msg('Kaikki ei mahdu reppuun – ota mitä tarvitset, loput jäävät kasaan.','warn');return;}
  if(t.kind==='piece'&&typeof netPieceUse==='function'&&netPieceUse(t.p))return;   /* v4.47 moninpeli: arkku/pata/uuni/pöytä varataan, muut muutokset isännälle */
  if(t.kind==='piece'){const p=t.p;if(bt(p.t)==='ovi'){const a=p.rot*Math.PI/4,lz=(P.pos.x-p.x)*Math.sin(a)+(P.pos.z-p.z)*Math.cos(a);if(!setDoor(p,!p.data.open,p.data.open?p.data.dir:(lz>0?1:-1))){msg('Seisot oviaukossa – siirry, niin ovi sulkeutuu.','warn');return;}sfx('build');return;}   /* v2.60 ovi kääntyy 0,6 s */if(PIECES[p.t].store){openChest(p);return;}switch(p.t){
    case 'tuoli':case 'puupenkki':case 'selkapenkki':sitStart(p);break;   // v3.89 istuminen (player.js)
    case 'nuotio':case 'grilli':fireInteract(p);break;
    case 'patanuotio':potOpen(p);break;   // v3.02 keittopadan ikkuna
    case 'vedenkeraaja':waterInteract(p);break;   // v3.06
    case 'pelto':case 'kohopenkki':fieldInteract(p);break;   // v3.06 farm.js, v3.07 kohopenkki
    case 'kalapoyta':tkTableOpen(p);break;case 'katiska':katInteract(p);break;case 'savustin':savInteract(p);break;case 'kalanaulakko':case 'palkintotaulu':nauInteract(p);break;   // v3.06 fish.js
    case 'seinasoihtu':case 'soihtuteline':case 'kivisoihtu':torchFuelAdd(p);break;   // v2.91
    case 'sanky':sleepAt(p);break;
    case 'arkku':case 'tynnyri':case 'roskakori':openChest(p);break;
    case 'sulatin':smOpen(p);break;   // v3.06 sulatusuunin valikko (smelt.js)
    case 'tyopenkki':case 'ahjo':invCtx=p.t;togglePanel('inv');break;   // v3.06 tausta työpisteen mukaan
  }}
}
// Nuotio ja grillinuotio: 1) kerää valmis ruoka, 2) ripusta raaka ruoka (jokaisella oma aika), 3) lisää polttoainetta (puu = 1 yksikkö, hiili = 10).
function fireInteract(p){const cap=FIRE_SLOTS[p.t]||2,d=p.data;   // v3.00 nuotio 2, grilli 6
  const done=d.cook.filter(c=>c.t>=c.need);
  if(done.length){for(const c of done){const burnt=c.t>=c.need*(FIRE_BURN_K[p.t]||2);giveOrDrop(burnt?'hiili':COOKABLE[c.id]||POT_COOK[c.id]||'paisti',1,p.x,p.y+.8,p.z);   /* v3.03 vanhan tallennuksen nuotiolla paistuva sieni → paistettu sieni */if(!burnt)bump('cooked');}d.cook=d.cook.filter(c=>c.t<c.need);sfx('pickup');return;}
  const raw=!d.camp&&Object.keys(COOKABLE).find(id=>invCount(id)>0);   // v2.98 hylätyn leirin nuotio on tavallinen tuli (ei paistoa)
  if(d.out&&d.fuel>0){fireFuelAdd(p);return;}   // v2.17
  if(raw&&(fireLit(p)||emberOn(p))&&d.cook.length<cap){invRemove(raw,1);const ct=COOK_T[raw]||[9,5];d.cook.push({id:raw,t:0,need:ct[0]+Math.random()*ct[1]});msg(`${ITEMS[raw].n} paistuu… (ota ajoissa, muuten palaa hiileksi)`);sfx('craft');return;}
  if(!raw&&!d.camp&&invCount('sieni')>0&&!d.cook.length&&!['puu','pihka','hiili'].some(id=>invCount(id)>0)){msg('Sienet kypsyvät vain keittopadassa (taso 10).','warn');return;}   // v3.02
  fireFuelAdd(p);}
// v3.02 polttoaine (nuotio, grilli, keittopatanuotio): sateen sammuttama sytytetään uudelleen, muuten lisätään puuta/pihkaa/hiiltä; hiilos syttyy heti.
function fireFuelAdd(p){const d=p.data;
  if(d.out&&d.fuel>0){if(fireRainOut(p)){msg('Kova sade sammuttaisi tulen heti – suojaa nuotio katolla.','warn');return;}d.out=0;d.wetT=0;msg('Sytytit nuotion uudelleen.');sfx('build');return;}
  const potCap=p.t==='patanuotio'?POT_FUEL_S:0;   // v3.06 keittopatanuotio: polttoainetta enintään POT_FUEL_S (10 min) paloajaksi, ei 50 %-rajaa
  if(!potCap&&firePct(p)>50){msg(`Tulessa on jo tarpeeksi polttoainetta (${firePct(p)} %).`);return;}
  if(potCap&&fireRem(p)+FIRE_UNIT>potCap){msg(`Padan alla on jo polttoainetta ${fmtMin(fireRem(p))} (enintään ${fmtMin(potCap)}).`);return;}
  for(const id of ['puu','pihka','hiili']){const v=FIRE_FUEL[id];if(invCount(id)>0&&d.fuel+v<=FUEL_MAX&&(!potCap||fireRem(p)+v*FIRE_UNIT<=potCap)){const em=emberOn(p);invRemove(id,1);d.fuel+=v;d.out=0;markFull(p);if(em)msg('Hiillos leimahti heti tuleen.');else if(id!=='puu')msg(`${ITEMS[id].n}: tuli palaa ${fmtMin(v*FIRE_UNIT)} lisää.`);sfx('build');return;}}   // v2.91 puu 45 s, pihka 90 s, hiili 7,5 min
  msg(['puu','pihka','hiili'].some(id=>invCount(id)>0)?'Tulessa on tarpeeksi polttoainetta.':'Tarvitset puuta, pihkaa tai hiiltä.','warn');}
const fmtMin=s=>s>=60?`${(s/60).toFixed(s%60?1:0).replace('.',',')} min`:`${Math.round(s)} s`;
// v2.91 soihdut (seinäsoihtu, seisova soihtu, kivinen soihtupylväs): pihka 3 min, puu 1,5 min, hiili 15 min; enintään TORCH_CAP (60 min)
function torchFuelAdd(p){for(const id of ['pihka','puu','hiili']){const v=TORCH_FUEL[id];if(invCount(id)>0&&p.data.burn+v<=TORCH_CAP){invRemove(id,1);p.data.burn+=v;markFull(p);msg(`${ITEMS[id].n}: soihtu palaa ${fmtMin(v)} lisää (yhteensä ${fmtMin(p.data.burn)}).`);sfx('build');return;}}
  msg(['pihka','puu','hiili'].some(id=>invCount(id)>0)?`Soihdussa on jo tarpeeksi polttoainetta (enintään ${TORCH_CAP/60} min).`:'Tarvitset pihkaa, puuta tai hiiltä.','warn');}
// Tukin hakkuu: osumakohtaan kuoren pintaa pitkin litteä, kuoren sisävärinen lohkeama (kasvaa samaan kohtaan lyötäessä, 4 tasoa) + halkeamia kuoreen;
// puupartikkeleja joka iskulla. Lohkeamat ovat pieniä ja kiinni rungon pinnassa (litteät, kulma θ poikkileikkauksessa).
function logPatch(lg,theta,z,sx,sy,sz,color){const r=lg.rad,m=new THREE.Mesh(new THREE.SphereGeometry(1,7,5),mat(color));m.castShadow=false;m.position.set(Math.cos(theta)*r*.985,Math.sin(theta)*r*.985,z);m.rotation.z=theta;m.scale.set(sx,sy,sz);lg.mesh.add(m);return m;}
function logCrack(lg,theta,z,len){const r=lg.rad,m=new THREE.Mesh(new THREE.BoxGeometry(r*.05,r*(.04+Math.random()*.05),len),mat(0x241810));m.castShadow=false;
  m.position.set(Math.cos(theta)*r*.99,Math.sin(theta)*r*.99,z);m.rotation.z=theta;m.rotation.x=(Math.random()-.5)*.1;lg.mesh.add(m);}
function chopLog(lg){const dx=lg.bx-lg.ax,dz=lg.bz-lg.az,L2=dx*dx+dz*dz,t=clamp(((P.pos.x-lg.ax)*dx+(P.pos.z-lg.az)*dz)/L2,.06,.94),z=(t-.5)*lg.len;
  const side=Math.sign((P.pos.x-lg.ax)*dz-(P.pos.z-lg.az)*dx)||1; // kummalta puolelta lyödään (tukin paikallinen x)
  if(!lg.cracked){lg.cracked=1;for(let i=0;i<3;i++)logCrack(lg,Math.random()*TAU,(Math.random()-.5)*lg.len*.8,lg.len*(.15+Math.random()*.25));}
  const th0=side>0?0:Math.PI;let nt=lg.notches.find(o=>Math.abs(o.z-z)<.3&&o.side===side);
  if(!nt){const th=th0+side*Math.random()*.35,m=logPatch(lg,th,z,.1,.1,.1,WOOD_IN),rim=logPatch(lg,th,z,.07,.12,.12,0x6e4526);nt={z,side,m,rim,k:0,th};lg.notches.push(nt);logCrack(lg,th+(Math.random()-.5)*.6,z+(Math.random()-.5)*.2,lg.len*.12);}
  nt.k=Math.min(4,nt.k+1);const r=lg.rad,k=nt.k;
  nt.m.scale.set(r*(.07+.035*k),r*(.2+.07*k),r*(.3+.1*k));nt.rim.scale.set(r*(.05+.03*k),r*(.27+.08*k),r*(.38+.12*k));
  if(k>=3)logCrack(lg,nt.th+(Math.random()-.5)*.8,nt.z+(Math.random()-.5)*.3,lg.len*(.08+Math.random()*.1));
  const wx=lg.ax+dx*t,wz=lg.az+dz*t,wy=lg.y+lg.rad*1.2;burst(wx,wy,wz,WOOD_IN,6,4);burst(wx,wy,wz,TRUNK_C[lg.src]||0x6b4527,3,3);}
function useAltar(){if(typeof netAltarG==='function'&&netAltarG())return;   /* v4.52 vieras: isäntä herättää (netdun.js) */
  if(flags.boss){cycAltarUse();return;}   // v3.89 uusi kierros (cycle.js)
  if(boss)return;
  // v0.75: jos vartija on vajonnut takaisin maahan, kivet ovat yhä alttarilla (flags.altarSt) – herätys ei vaadi uusia kiviä
  if(!flags.altarSt){if(invCount('kruunusirpale')<3){msg('Tarvitset kolme Kalmankruunun sirpaletta (Aarnihauta).','warn');return;}invRemove('kruunusirpale',3);}   // v1.34 (kohta 8)
  altarWake();altarShow();}
/* v4.52 alttarin herätys kahdessa osassa: altarWake = maailma (isäntä), altarShow = pelaajan näkymä (moninpelissä myös vieras) */
function altarShow(){if(typeof MUS_FB!=='undefined')MUS_FB.alt=playTime;   /* v3.70 käyttäjä: pomomusiikki alkaa jo sirpaleiden asettamisesta */msg('Sirpaleet hehkuvat… maa vapisee!','warn');sfx('roar');shake(.6);
  circleStones.forEach(r=>r.material=MAT.glow);}
function altarWake(){flags.altarSt=0;syncAltar();if(typeof netAltarEv==='function')netAltarEv();   /* v4.53 moninpeli: lähellä olevien vieraiden pomomusiikki */
  const L=LOC.circle;setTimeout(()=>{boss=spawnMob('vartija',L.x,L.z-4);if(flags.bossHp){if(bossTired('vartija'))boss.hp=Math.min(boss.maxHp,flags.bossHp);delete flags.bossHp;}   /* v2.55: noustessaan täysi terveys (armon jälkeen säilyy) */boss.state='rise';boss.t=0;boss.sinking=1;boss.pos.y-=7.5;shockwave(L.x,6,L.z-4,10);},1600);
}
function openSarc(i){
  const first=!flags.sarc[i],s=sarcs[i];
  openFound('sarc:'+i,'Hautakirstu',first?SARC_LOOT[i]:null);
  if(first){flags.sarc[i]=1;burst(s.p.x,DUN.y+1,s.p.z,0x7fd6cc,14,3);}
}
function showLore(t,txt){const el=$('#msgs');const d=document.createElement('div');d.innerHTML=`<b style="color:var(--frost)">${t}</b><br><span style="font-weight:500">${txt}</span>`;d.style.maxWidth='440px';d.style.whiteSpace='normal';el.appendChild(d);d._life=14;msgEls.push(d);}

/* ---------------- DUNGEON TRAVEL ---------------- */
// v2.62 Hautakummun ylimys kantaa Kalmon sinettiä vyöllään (hehkuu himmeästi), kunnes se on pudonnut kerran (flags.sinetti).
const BARROW_HP_K=1.3;   /* v4.65 sinettiä kantava Hautakummun ylimys +30 % terveyttä */
function sinettiCarry(m,hp){m.sinetti=1;if(hp)m.hp=m.maxHp=Math.round(m.maxHp*BARROW_HP_K);const T=m.f&&m.f.torso;if(!T)return;const s=sinettiMesh(.9);s.position.set(.13,-.4,.21);s.rotation.y=.25;s.traverse(o=>{o.castShadow=false;});T.add(s);m.sinMesh=s;}
const dunKilled={};
function fadeTo(cb,hold){const f=$('#fade');f.style.transition='';f.style.opacity=1;/* v4.79 siirtymä tilasta toiseen: ilmoitus muille ennen jumia ja latausrengas mustan päällä, jos kestää */if(!hold){if(typeof netBusy==='function')netBusy(45,1);spinOn();}setTimeout(()=>{cb();if(!hold&&typeof gldBlack==='function'){spinOn();gldBlack(()=>{spinOff();f.style.opacity=0;});return;}   /* v4.81 kaikki valmiiksi mustan takana (gfxload.js) */
    setTimeout(()=>{if(hold)f.style.transition='opacity 1.1s';f.style.opacity=0;},hold||120);},380);}   /* v3.89 hold = musta ruutu pysyy (ms), sitten hidas häivytys (nukkuminen 2 s) */
function enterDungeon(){fadeTo(()=>{ntEvent();P.inDun=true;P.realm=null;P.spawnProt=3.2;P.pos.set(dunEntry.x+.6,DUN.y+.05,dunEntry.z);P.vy=0;camYaw=-Math.PI/2;P.yaw=Math.PI/2;
  if(!(typeof netDunMobs==='function'&&netDunMobs()))dunSpawnAll();   /* v4.52 moninpeli: isäntä lataa, kun joku on sisällä; vieraalla nuket (netdun.js) */
  msg('Hautakumpu. Ilma on kylmää ja seisovaa.');});}
function dunSpawnAll(){dunSpawns.forEach((s,i)=>{if(dunKilled[i])return;if(mobs.some(m=>m.dunIdx===i))return;const m=spawnMob(s.type,s.x,s.z,{y:DUN.y,dun:true,noBorn:1});m.dunIdx=i;if(s.type==='ylimys'&&!flags.sinetti){sinettiCarry(m,1);cycScale(m);}});}
/* v4.15 käyttäjä: ulos tullessa ei kiven sisään – Hautakummun keskimmäiselle kiviportaalle (landmarks.js portaat ex+1,2+i·1,1), maailmaan aina
   kantavan pinnan päälle ja kivistä irti (safeSpot, KORJAUKSET 166) */
const BARROW_EXIT_DX=12.8;
function safeSpot(x,z,up){let y=groundAt(x,z,.3,terrainH(x,z)+(up??1.2));const p={x,z};for(let i=0;i<4;i++){const ox=p.x,oz=p.z;collideXZ(p,.38,1.8,y);if(Math.abs(p.x-ox)+Math.abs(p.z-oz)<1e-4)break;y=Math.max(terrainH(p.x,p.z),groundAt(p.x,p.z,.3,y+.3));}return {x:p.x,y,z:p.z};}
function exitDungeon(){fadeTo(()=>{ntEvent();P.inDun=false;P.realm=null;P.spawnProt=3.2;const L=LOC.barrow,S=safeSpot(L.x+BARROW_EXIT_DX,L.z);P.pos.set(S.x,S.y,S.z);P.vy=0;camYaw=-Math.PI/2;if(!(typeof netDunMobs==='function'&&netDunMobs()))for(const m of [...mobs])if(m.dun)mobRemove(m);});}
