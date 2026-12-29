/* Hiidenmaa – player.js
   Pelaajan liike, fysiikka, animaatio, kuolema, uudelleensyntyminen, nukkuminen */
'use strict';

/* ---------------- PLAYER UPDATE ---------------- */
// Tikkaat: pelaaja kiipeää, kun hän on tikkaiden edessä (±.6 m sivusuunnassa, .9 m syvyyssuunnassa).
function ladderAt(pos){for(const p of pieces){if(bt(p.t)!=='tikkaat')continue;const dx=pos.x-p.x,dz=pos.z-p.z;if(dx*dx+dz*dz>5)continue;const a=p.rot*Math.PI/4,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a),zc=-Math.max(0,pos.y-p.y)*ladRun(p.f||0)/WH;
  if(Math.abs(lx)<.65&&Math.abs(lz-zc)<.95&&pos.y>p.y-.3&&pos.y<p.y+WH-.05&&ladderReach(p,pos,zc))return p;}return null;}
/* v2.15: tikkaisiin ylettyy vain samalta puolelta: pelaajan rinnalta tikkaiden keskilinjalle (samalla korkeudella, 0,18 m ennen) ei saa olla
   seinää, ovea tai muuta korkeaa rakennetta (vähintään 0,5 m korkea laatikko; tikkaat itse, lattiat ja avoimet ovet eivät estä). Ennen tikkaita pystyi
   kiipeämään seinän toiselta puolelta (KORJAUKSET 44). */
function ladderReach(p,pos,zc){const a=p.rot*Math.PI/4,tx=p.x+zc*Math.sin(a),tz=p.z+zc*Math.cos(a),y=pos.y+1,dx=tx-pos.x,dz=tz-pos.z,L=Math.hypot(dx,dz);if(L<.2)return true;
  for(let t=.05;t<L-.18;t+=.06){const x=pos.x+dx*t/L,z=pos.z+dz*t/L;gridQuery(x,z,.05,_cl);
    for(const c of _cl){if(c.t!=='b'||c.off||c.maxY-c.minY<.5||(c.owner&&c.owner.t&&bt(c.owner.t)==='tikkaat'))continue;if(x>c.minX&&x<c.maxX&&z>c.minZ&&z<c.maxZ&&y>c.minY&&y<c.maxY)return false;}}
  return true;}
const _qh=new THREE.Quaternion(),_qf=new THREE.Quaternion(),_qd=new THREE.Quaternion(),_qt=new THREE.Quaternion(),_eb=new THREE.Euler();
let torchFl=null,torchBarT=0,torchIgn=0,shDark=0;const torchPh=[Math.random()*TAU,Math.random()*TAU];
/* v4.90 käyttäjä: "sateessa soihdun valo sammui ja syttyi monta kertaa sekunnissa … sateen alla siitä ei tule mitään valoa". SYYT (KORJAUKSET 362): soihtu paloi tihkussa ja sammui vasta kovassa sateessa,
   ja kylmän tärinä (gestures.js) heilutti valoa käden mukana kolme senttiä ruudussa. Nyt mikä tahansa sade sammuttaa sen (sama raja ja 2 s muisti kuin palavalla pelaajalla, effects.js rainOnPlayer),
   valo syttyy ja sammuu häivyttäen (TL_IN, TL_OUT) ja seuraa kättä pehmeästi (TL_FOLLOW), joten nopea tärinä ei liikuta varjoja. */
const TL_IN=6,TL_OUT=9,TL_FOLLOW=7,_tlO=new V3(),_tlT=new V3();let tlK=0,tlSet=false;
const torchWet=()=>!P.inDun&&(P.inWater||rainOnPlayer());
/* valon paikka: käden yläpuolella, tasoitettuna pelaajan suhteen (juostessa valo ei jää jälkeen) */
function torchFollow(dt){fig.handL.getWorldPosition(_tlT);_tlT.y+=.6;_tlT.sub(P.pos);if(!tlSet||_tlT.distanceToSquared(_tlO)>2.2){_tlO.copy(_tlT);tlSet=true;}else _tlO.lerp(_tlT,kExp(TL_FOLLOW,dt));torchLight.position.copy(P.pos).add(_tlO);torchFill.position.copy(torchLight.position);}
const OVER_STAM=5;   // v2.67 ylikuorman kestävyyskulutus (/s)
const SHIELD_STAM=1,SHIELD_REST=20;   // v2.85 kilven pito 1/s, uupuneena nosto vasta 20 kestävyydellä
const AFK_NOSTR_INSP=.3;   // v2.99 esine oikeassa kädessä: rapsutuksen tilalla 30 % F-tarkastelu, 70 % hengitys ja pään pyörittely
/* v3.32 käyttäjä: grafiikka/FPS ei saa muuttaa pelin fysiikkaa. Hyppy lasketaan tarkkana parabelina → huippu v²/2g = 1,12 m kaikilla
   ruudunpäivityksillä (ennen 20 FPS 1,00 m … 144 FPS 1,15 m). JUMP_V valittu niin, että korkeus = entinen 60 FPS:n hyppy. */
const JUMP_V=7.02;
function updatePlayer(dt){
  if(P.dead)return;updatePlayerBurn(dt);if(P.dead)return;
  P.invul=Math.max(0,P.invul-dt);P.stagger=Math.max(0,P.stagger-dt);P.hurtFlash=Math.max(0,P.hurtFlash-dt);
  const w=curWeapon();const wt=invWeight(),over=!devOn('weight')&&wt>MAXW;
  const fwd=_tmpV.set(-Math.sin(camYaw),0,-Math.cos(camYaw)),right=_tmpV2.set(Math.cos(camYaw),0,-Math.sin(camYaw));
  let mx=0,mz=0;if(state==='play'&&P.stagger<=0){if(kd('fwd'))mx+=1;if(kd('back'))mx-=1;if(kd('right'))mz+=1;if(kd('left'))mz-=1;
    if(typeof MOB!=='undefined'&&MOB.on&&Math.hypot(MOB.jx,MOB.jy)>.2){mx=-MOB.jy;mz=MOB.jx;}}
  if(playTime<(P.lockT||0)||wakeOn()){mx=mz=0;}
  if(P.sit&&state==='play'&&(mx||mz||kd('jump'))&&P.sit.t>SIT_T)sitStand();if(typeof nsBedMove==='function')nsBedMove(mx||mz||kd('jump'));   /* v4.53 moninpelin sängystä nousu */   // v3.89 istumasta nousu liikkeellä tai hypyllä   // v3.49 mobiilin joystick analogisena (suunta)
  let dx=fwd.x*mx+right.x*mz,dz=fwd.z*mx+right.z*mz;const dl=Math.hypot(dx,dz);if(dl>0){dx/=dl;dz/=dl;}
  P.blocking=state==='play'&&mouseR&&!wakeOn()&&!!equipped('shield')&&w.cat!=='hammer'&&w.cat!=='bow'&&w.cat!=='shovel'&&P.stam>0&&!P.atk;   // v2.99 torjunta vain kilpi kädessä (ennen myös naru/tyhjä käsi)
  if(P.shTired){if(P.stam>=SHIELD_REST)P.shTired=false;else P.blocking=false;}   // v2.85 uupunut: kilpeä ei voi nostaa ennen kuin kestävyyttä on SHIELD_REST
  // v1.39 (lista 4, kohta 18): rikkinäisellä kilvellä ei voi torjua (kilpi on selässä kunnes ehjä)
  {const sh0=equipped('shield');if(P.blocking&&sh0&&sh0.shBrk!=null&&!shieldOk(sh0)){P.blocking=false;if(playTime-(P.shMsgT||-9)>1.5){P.shMsgT=playTime;const r=Math.max(0,SHIELD_FIX-(playTime-sh0.shBrk));msg(`Kilpi on rikki (${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')})`,'warn');}}}
  const armor=equipped('armor');
  {const c0=P.crouch;P.inTent=!P.inDun&&!P.swim&&!devOn('noclip')&&!!tentCeil(P.pos.x,P.pos.z,P.pos.y);P.crouch=state==='play'&&kd('crouch')&&!wakeOn()&&P.onGround&&!P.swim||P.inTent;   /* v2.98 teltassa pakotettu kyykky */if(P.sit)P.crouch=false;if(c0&&!P.crouch)P.uncrouchT=playTime;}   // v1.39: kyykystä nousun hetki (eläimet säikähtävät 0,1 s viiveellä)
  let speed=4.6;const wantRun=kd('run')&&!P.crouch;
  P.running=false;
  // v1.39 (lista 4, kohta 3): ylämäkeen juoksu ja hyppy kuluttavat kestävyyttä +30 % (rinne > ~6°, jyrkemmässä enintään +60 %)
  let upK=1;if(dl>0&&!P.inDun){const sl=(terrainH(P.pos.x+dx*.6,P.pos.z+dz*.6)-terrainH(P.pos.x,P.pos.z))/.6;if(sl>.1)upK=1.3+clamp((sl-.35)*.6,0,.3);}P.upK=upK;
  if(wantRun&&dl>0&&!over&&P.stam>0&&!P.blocking&&!P.drawing){speed=8;P.running=true;P.stam-=13*dt*upK;P.stamDelay=.8;}
  if(P.blocking||P.drawing)speed=2.4;if(over)speed*=.55;if(armor&&ITEMS[armor.id].slow)speed*=1-ITEMS[armor.id].slow;if(P.atk)speed*=.45;if(P.crouch)speed=Math.min(speed,2.3);if(P.zone==='suo'&&!P.inDun&&!P.swim)speed*=.85;speed*=P.fx.speed;if(DEV&&keys.KeyV)speed*=10;// DEV: V pohjassa 10× nopeampi
  // v2.20: ylämäki hidastaa kävelyä ja juoksua jyrkkyyden mukaan (90° = puolet, uphillK); vain maastolla (ei rakennuksen lattialla, ei uidessa)
  if(dl>0&&!P.inDun&&!P.swim&&!P.flying&&P.pos.y<terrainH(P.pos.x,P.pos.z)+.35)speed*=uphillK(P.pos.x,P.pos.z,dx,dz);
  /* v2.18 UINTI (KORJAUKSET 46): syvä vesi = jalat eivät yllä pohjaan (pohja yli 1,5 m pinnan alla, hystereesi 1,35 m → tila ei vilku pinnassa).
     Välilyönti pohjassa: kellut pinnassa (aallon mukana, rauhallinen keinunta), 5 kestävyyttä/s + painallus heti 1 (jäähy 1 s). Ilman välilyöntiä
     tai kestävyyttä vajoat hitaasti. Pää veden alla yli 1 s → hukkuminen 10 HP/s (reunat tummuvat, kuplia suusta). Kestävyys palautuu syvässä
     vedessä 25 % nopeudella, kun välilyönti ei ole pohjassa. */
  const wy=water.position.y;
  if(P.inDun||P.flying||P.dead){P.swim=false;P.inWater=false;}
  else{const bot=groundAt(P.pos.x,P.pos.z,.38,P.pos.y),deep=bot<wy-(P.swim?1.35:1.5);P.inWater=P.pos.y<wy-.9;P.swim=deep&&P.pos.y<wy-(P.swim?.6:1);}
  P.swUp=false;
  if(P.swim){const jk=state==='play'&&kd('jump');if(jk&&!P.swJk&&playTime>=(P.swCd||0)&&P.stam>0){P.stam-=1;P.swCd=playTime+1;}P.swJk=jk;
    P.swUp=jk&&P.stam>0;speed=P.underT>0?2.1:2.6;if(P.swUp){P.stam-=5*dt;P.stamDelay=1;}
    if(!flags.first.swim){flags.first.swim=1;msg('Syvä vesi – pidä välilyönti pohjassa.','warn');}}
  else P.swJk=false;
  {const head=P.pos.y+1.62,surf=wy+(P.inDun?0:waveAt(P.pos.x,P.pos.z));const under=!P.inDun&&!P.dead&&head<surf-.05;P.subm=!P.inDun&&P.pos.y+1.82<surf;   /* v2.18: koko pelaaja pinnan alla → kameran zoomi */
   if(under){P.underT=(P.underT||0)+dt;if(P.underT>1){P.drownT=(P.drownT||0)+dt;if(!godOn()){P.hp-=10*dt;P.deathCause='drown';if(P.hp<=0){P.hp=0;playerDie();}}}}
   else{P.underT=0;P.drownT=Math.max(0,(P.drownT||0)-dt*2);}}
  // stamina regen
  if(over&&!P.dead){P.stam=Math.max(0,P.stam-OVER_STAM*dt);P.stamDelay=Math.max(P.stamDelay,.3);}   /* v2.67 ylikuorma: kestävyys laskee 5/s ja pysyy 0:ssa, ei palaudu ennen kuin kuorma on alle rajan */
  /* v2.85 (käyttäjä) KILVEN PITO kuluttaa kestävyyttä SHIELD_STAM 1/s eikä kestävyys palaudu pidon aikana. Kestävyys 0 → kilpi laskeutuu, ilmoitus
     kerran ("uupunut, kilpi on raskas"); uudelleen vasta, kun kestävyyttä on SHIELD_REST 20 (P.shTired). */
  if(P.blocking&&!devOn('stam')&&!P.buffs.sisu){P.stam-=SHIELD_STAM*dt;P.stamDelay=Math.max(P.stamDelay,.4);if(P.stam<=0){P.stam=0;P.blocking=false;P.shTired=true;msg('Olet uupunut – kilpi on liian raskas pidettäväksi.','warn');}}
  P.stamDelay-=dt;if(P.stamDelay<=0&&!P.swUp){let r=22*P.fx.stamRegen*(P.swim?.25:1);P.stam=Math.min(maxStam(),P.stam+r*dt);}
  if(P.blocking&&P.stam<=0)P.blocking=false;
  P.stam=Math.max(0,P.stam);if(!isFinite(P.stam))P.stam=maxStam();if(!isFinite(P.hp))P.hp=maxHp()*.5;   /* v3.42 NaN-suoja (KORJAUKSET 108) */if(devOn('stam')||P.buffs.sisu)P.stam=maxStam();// DEV: kestävyys ei kulu
  // velocity
  P.onIce=P.inDun&&P.onGround&&iceAt(P.pos.x,P.pos.z);   // v3.06 Routaluolan jäälätäkkö: lähes kitkaton (ICE_GRIP)
  {const gk=P.onIce?ICE_GRIP:P.onGround?12:3;P.vel.x=lerp(P.vel.x,dx*speed,kExp(gk,dt));P.vel.z=lerp(P.vel.z,dz*speed,kExp(gk,dt));}
  // v1.37 (lista 3, kohta 33): DEV-lento. Kun "Lento" on päällä, tuplahyppy (2 painallusta 0,35 s sisällä) aloittaa tai lopettaa lennon.
  // Lennossa välilyönti nousee, Shift laskee, Ctrl nopeampi; ei painovoimaa eikä putoamisvahinkoa.
  {const jd=state==='play'&&kd('jump');if(jd&&!P.jumpHeld){if(devOn('fly')&&playTime-(P.jumpTap||-9)<.35){P.flying=!P.flying;P.vy=0;msg(P.flying?'Lento päällä (välilyönti ylös, Shift alas).':'Lento pois.');P.jumpTap=-9;}else P.jumpTap=playTime;}P.jumpHeld=jd;if(!devOn('fly'))P.flying=false;}
  const vK=DEV&&keys.KeyV?6:1;   // v1.92: V pohjassa myös lento 6× nopeampi
  if(P.flying){const fs=(keys.ControlLeft||keys.ControlRight?32:16)*vK;P.vel.x=lerp(P.vel.x,dx*fs,kExp(6,dt));P.vel.z=lerp(P.vel.z,dz*fs,kExp(6,dt));}
  if(state==='play'&&kd('jump')&&!wakeOn()&&P.onGround&&!P.swim&&P.stam>=8&&!over&&!P.flying&&!P.inTent){P.vy=JUMP_V;P.onGround=false;oddEv('jump');P.stam-=8*(P.upK||1);P.stamDelay=.8;}
  const lad=!P.swim&&!P.dead&&ladderAt(P.pos);P.onLadder=!!lad;
  let gH=0;
  if(P.flying){P.vy=lerp(P.vy,((kd('jump')?9:0)-(keys.ShiftLeft||keys.ShiftRight?9:0))*vK,kExp(6,dt));P.onGround=false;}
  else if(P.swim){if(P.swUp){const top=wy+waveAt(P.pos.x,P.pos.z)-1.3+Math.sin(playTime*1.7)*.06;P.vy=lerp(P.vy,clamp((top-P.pos.y)*2.2,-1.5,2.6),kExp(3,dt));}
    else P.vy=lerp(P.vy,-.42,kExp(1.5,dt));}   // v2.18: hidas vajoaminen ilman välilyöntiä
  else if(lad&&(kd('fwd')||kd('jump')||kd('back'))){P.vy=kd('back')&&!kd('fwd')&&!kd('jump')?-2.6:2.6;P.onGround=false;}
  else if(lad&&!P.onGround){P.vy=Math.max(P.vy,-1);}
  else{P.vy-=22*dt;gH=11*dt*dt;}   // v3.32: tarkka parabeli (gH) – hypyn korkeus ei riipu ruudunpäivityksestä (KORJAUKSET 103)
  const feet=P.pos.y;
  const _mvx=P.pos.x,_mvz=P.pos.z;P.pos.x+=P.vel.x*dt;P.pos.z+=P.vel.z*dt;
  // v0.86 erillinen tönäisy (hirvi, karhu: def.kb): ei muuta tavallista liikefysiikkaa, vaimenee e^(−4,5 t) → matka ≈ kb / 4,5 m
  if(P.kbx||P.kbz){P.pos.x+=P.kbx*dt;P.pos.z+=P.kbz*dt;const kk=Math.exp(-dt*4.5);P.kbx*=kk;P.kbz*=kk;if(Math.abs(P.kbx)+Math.abs(P.kbz)<.05)P.kbx=P.kbz=0;}
  // v1.92 DEV seinien läpi (noclip): ei törmäyksiä eikä kattoa; maa = maasto tai luolan lattia (esineiden päälle ei nousta)
  const nc=devOn('noclip');
  const _ix=P.pos.x,_iz=P.pos.z;
  if(!nc){COL_CROUCH=!!P.crouch;collideXZ(P.pos,.38,P.crouch?1.5:1.8,feet);COL_CROUCH=false;limbPush(feet);}
  if(P.onIce&&dt>0){const cx=P.pos.x-_ix,cz=P.pos.z-_iz;if(Math.abs(cx)>1e-4)P.vel.x*=.35;if(Math.abs(cz)>1e-4)P.vel.z*=.35;}   // v3.06 jäällä seinään törmäys pysäyttää liu'un   // v2.88 raajat (pää, kädet, kyynärpäät, polvet) osana osumalaatikkoa
  /* v4.93 todellinen eteneminen (1 = vapaasti, 0 = kivi tai seinä edessä): vain animaatiolle, jotta jalat eivät kävele esteen sisään */
  {const w=Math.hypot(P.vel.x,P.vel.z)*dt;P.mvK=w>.004?lerp(P.mvK??1,clamp(Math.hypot(P.pos.x-_mvx,P.pos.z-_mvz)/w,0,1),kExp(14,dt)):1;}
  P.pos.y+=P.vy*dt+gH;
  const ceil=nc?1e9:ceilingAt(P.pos.x,P.pos.z,.38,feet+1.8);if(P.vy>0&&P.pos.y+1.8>ceil){P.pos.y=ceil-1.8;P.vy=0;}
  const g=nc?(P.inDun?DUN.y:terrainH(P.pos.x,P.pos.z)):groundAt(P.pos.x,P.pos.z,.38,feet);
  if(P.pos.y<=g+.02&&P.vy<=0){if(!P.onGround&&P.vy<-4)P.landT=.25;if(!P.onGround&&P.vy<-15&&!P.flying&&!ENDG.god){const fd=(-P.vy-15)*6;P.hp-=fd;P.fallT=playTime;floatText('-'+Math.round(fd),P.pos.x,P.pos.y+2,P.pos.z,'#e0614f');if(P.hp<=0)playerDie();}P.pos.y=g;P.vy=0;P.onGround=true;}
  else if(P.pos.y>g+.3)P.onGround=false;
  if(P.pos.y<g&&P.vy<=0)P.pos.y=g;
  voidTick(dt);if(P.dead)return;   // v2.73 tyhjyys
  // world bounds
  if(!P.inDun){const R=Math.hypot(P.pos.x,P.pos.z),RM=seaBorder(P.pos.x,P.pos.z);if(R>RM){P.pos.x*=RM/R;P.pos.z*=RM/R;if(playTime-(P.edgeMsg||-99)>12){P.edgeMsg=playTime;msg('Avomeri on liian vaarallinen – käänny takaisin.','warn');}}}   // v2.18: raja 3× kauempana rannasta
  // facing
  if(P.atk||P.blocking||P.drawing||(typeof FS!=='undefined'&&FS.st==='pull'&&FS.fx)){P.yaw=lerpAngle(P.yaw,camYaw+Math.PI,kExp(((P.turnWait||0)>0||(FS.st==='pull'&&!P.atk)?9:18),dt));}   // v3.54 väsytyksessä vapa (vartalo) katseen suuntaan – vapa vastaan kala
  else if(dl>0)P.yaw=lerpAngle(P.yaw,Math.atan2(P.vel.x,P.vel.z),kExp(10,dt));
  if(P.sit)sitHold(dt);   // v3.89 istuin lukitsee paikan ja suunnan
  wakeHold(dt);   /* v4.85 heräämisen ajan paikallaan (gestures.js) */
  if(typeof nsBedHold==='function')nsBedHold(dt);   /* v4.53 moninpeli: sängyssä odottava makaa (netend.js) */
  // attack
  if(P.atk&&(P.turnWait||0)>0){P.turnWait-=dt;if(P.turnWait<=0)P.yaw=camYaw+Math.PI;}
  else if(P.atk&&!(P.atk.dur>0&&isFinite(P.atk.hitAt)))P.atk=null;   // v3.42 rikkinäinen lyönti pois (hahmo ei katoa)
  else if(P.atk){P.atk.t+=dt;if(!P.atk.done&&P.atk.t>=P.atk.hitAt){P.atk.done=true;if(P.atk.w&&P.atk.w.range)plSnd('lyonnit','huitaisu');doMeleeHit(P.atk.w);}if(P.atk.t>=P.atk.dur){P._atkOv=P.atk.t-P.atk.dur;P.atk=null;}}
  if(!P.atk&&mouseL&&state==='play'&&w.cat==='weapon'&&locked)startAttack();
  if(P._atkOv!=null){if(P.atk&&P.atk.t===0)P.atk.t=Math.min(P._atkOv,.05);P._atkOv=null;}   // v3.22: pohjassa pidetyn iskun ylijäämä seuraavaan → sama tahti joka FPS:llä
  else if(mouseL&&state==='play'&&w.cat==='shovel'&&locked)useTool(false);
  else if(mouseR&&state==='play'&&w.cat==='shovel'&&locked)useTool(true);   // v0.96 oikea pohjassa: toissijainen (polku / värin palautus)
  if(P.drawing){P.drawT=(P.drawT||0)+dt;P.bowDraw=Math.min(1,P.bowDraw+dt/bowDrawTime());P.stam-=6*dt;P.stamDelay=.5;if(P.stam<=0){P.drawing=false;if(P.drawT>=BOW_MIN_T)fireBow();else bowCancel();P.drawT=0;}}
  // animate figure
  // v0.93 harppova juoksu: juoksukerroin runK 0 (kävely 4,6) → 1 (juoksu 8); askel pitenee ja tahti harvenee juostessa, kävelyssäkin hieman
  // v1.12 (välilisäys 3): runK pehmennetään (nousu 6/s, lasku 2,2/s), jotta juoksusta kävelyyn etukeno, askel ja kädet palautuvat rauhallisesti
  const hv=Math.hypot(P.vel.x,P.vel.z)*(P.mvK??1),runK0=clamp((hv-4.8)/2.8,0,1)*(P.crouch||P.swim?0:1);P.runKs=lerp(P.runKs||0,runK0,kExp((runK0>(P.runKs||0)?6:2.2),dt));
  const runK=P.runKs<.002?0:P.runKs;P.walkPh+=hv*dt*1.8*(1-.28*runK);
  const sw=Math.sin(P.walkPh)*Math.min(1,hv/4)*(.82+.2*runK);
  gesRestore(fig,GSM);   /* v4.85 edellisen ruudun eleet pois ennen jalkoja, runkoa ja käsiä (gestures.js) */
  fig.g.position.copy(P.pos);if(P.swim)fig.g.position.y=P.pos.y-.2;fig.g.rotation.y=P.yaw;
  P.crouchK=lerp(P.crouchK,P.crouch?1:0,kExp(9,dt));
  // Jalat: lonkka + polvi. Kävely, ilma (hyppy), laskeutumisen joustaminen, iskun askel ja kyykky (polvet syvälle koukkuun, vartalo etukenoon).
  /* v1.68: elävä seisonta. Hengitys (4,2 s rytmi) aina paikallaan; AFK (ei näppäintä, hiirtä eikä kameran kääntöä 3 s) → pää katselee
     ympärilleen, kädet liikkuvat hieman, polvet joustavat ja paino siirtyy jalalta toiselle. idleK/afkK pehmennetään (ei hyppyjä). */
  {const act=mouseL||mouseR||Object.keys(keys).some(k=>keys[k])||Math.abs(camYaw-(P._cy||0))>.002||Math.abs(camPitch-(P._cp||0))>.002||hv>.3||state!=='play'||(typeof FS!=='undefined'&&FS.st&&FS.st!=='idle')||!!(heldId&&ITEMS[heldId]&&ITEMS[heldId].cat==='rod');   /* v3.47 käyttäjä: kalastaessa ja vapa kädessä ei AFK-animaatioita */
   P._cy=camYaw;P._cp=camPitch;P.afkT=act?0:(P.afkT||0)+dt;
   const still=P.onGround&&!P.swim&&hv<.3&&!P.atk&&!P.drawing&&!P.blocking&&P.crouchK<.1&&!P.dead;
   P.idleK=lerp(P.idleK||0,still?1:0,kExp(3,dt));P.afkK=lerp(P.afkK||0,still&&P.afkT>3?1:0,kExp((P.afkT>3?.9:2.6),dt));
   P.brPh=(P.brPh||0)+dt*TAU/4.2;P.afkPh=P.afkK>.01?(P.afkPh||0)+dt:0;}
  const brth=Math.sin(P.brPh)*P.idleK,aK=P.afkK,aP=P.afkPh,sway2=Math.sin(aP*.45);
  /* v4.93 jalat: jalkapohjan paikka → nivelet (askel.js akStep), joten tukijalka on maassa kävellessä, juostessa ja kyykyssä; hyppy, alastulo ja tikkaat pehmeästi */
  {const K=P.crouchK,AS=P.akS||(P.akS={});P.landT=Math.max(0,(P.landT||0)-dt);const land=AS.ld||0,lunge=P.atk&&!(P.turnWait>0)?Math.sin(Math.PI*clamp(P.atk.t/P.atk.dur,0,1)):0,air=!P.onGround&&!P.swim&&!P.flying;
   fig.rig.rotation.x=.1*K+.07*lunge+.05*land+.13*runK+.06*(P.blockK||0)+brth*.012;
   akStep(fig,AS,{ph:P.walkPh,v:P.onGround||P.swim?hv:hv*.6,run:runK,K,air,vy:P.vy,land:P.landT>.1,lunge,aK,st:Math.max(P.blockK||0,(P.drawK||0)*.8),cl:P.onLadder&&!P.onGround?P.pos.y*7:null},dt);
   fig.rig.position.y+=brth*.006;fig.head.rotation.x=-.12*K-.04*lunge-brth*.015+aK*Math.sin(aP*.37)*.09;
   if(P.sitK>0){const k=P.sitK;fig.legL.rotation.x=lerp(fig.legL.rotation.x,-1.42,k);fig.legR.rotation.x=lerp(fig.legR.rotation.x,-1.42,k);fig.kneeL.rotation.x=lerp(fig.kneeL.rotation.x,1.42,k);fig.kneeR.rotation.x=lerp(fig.kneeR.rotation.x,1.42,k);}   // v3.89 istuen reidet vaakaan, sääret alas
   if(P.sitK>0&&P.sit){const k=P.sitK,S=P.sit,u=1-k;fig.rig.position.y=lerp(fig.rig.position.y,S.h+.05-.8,k);fig.rig.rotation.x=lerp(fig.rig.rotation.x,-.03,k);fig.legL.rotation.z=.08*k;fig.legR.rotation.z=-.08*k;
     fig.g.position.x+=(S.fx-S.x)*u;fig.g.position.z+=(S.fz-S.z)*u;}else{fig.legL.rotation.z=fig.legR.rotation.z=0;}
   // v1.12 (välilisäys 3): sivukeinunta – runko kallistuu sen jalan puolelle, joka on edessä (oikea edessä kun sin(walkPh) > 0, +z = oikealle);
   // kävely ±2°, juoksu ±5°; voimakkuus seuraa nopeutta ja pehmennettyä runK:ta, joten paluu suoraan on pehmeä
   // v1.53: kävelyssä ei sivukeinuntaa, juoksussa ±2,6° (ennen ±4,4°); osa juoksun kallistuksesta eteenpäin askeltahdissa (|sin| · 2°)
   {const on=P.onGround&&!P.swim?Math.min(1,hv/4)*(1-K):0,tz=Math.sin(P.walkPh)*on*(.012*(1-runK)+.045*runK)+aK*sway2*.03;fig.rig.rotation.z=tz;   /* v1.68: kävelyssä pieni ±0,7° keinunta, AFK painonsiirto */fig.rig.rotation.x+=Math.abs(Math.sin(P.walkPh))*on*.035*runK;}}
  // Kädet: lasketaan tavoitekulmat ja siirrytään niihin pehmeästi (ei äkillisiä hyppyjä).
  /* v4.70 käyttäjä: kävelyssä kädet heiluvat vähemmän ja suoraan eteen–taakse; juoksu ennallaan */
  const aAmp=ARM_WALK+(ARM_RUN-ARM_WALK)*runK;let tRx=sw*aAmp,tRz=0,tLx=-sw*aAmp,tLz=0,tSh=.35,rate=14,grip=false,eRo=null,eLo=null;
  if(runK>.3&&!P.atk&&!P.blocking&&!P.drawing){eRo=-1.15*runK;eLo=-1.15*runK;}   // juostessa kyynärpäät koukussa
  if(hv>.05&&!P.sit&&!(P.drawK>.01||P.blockK>.01)){const k=lerp(ARM_OUT_W,ARM_OUT_R,runK)*Math.min(1,hv/4)*(1-(SWS.k||0));tLz+=armOut(fig.armL.rotation.x,k);tRz-=armOut(fig.armR.rotation.x,k);}
  /* v1.69: hengitys avaa kädet ULOSPÄIN (vasen +z, oikea −z; v1.68:ssa merkit väärin → kädet painuivat vartaloon ja armClear tärisytti).
     AFK-eleet 5,5 s jaksoissa: heilunta → pään rapsutus (oikea käsi) → heilunta → kädet levälleen. Jokaisella eleellä pehmeä sisään/ulos-
     käyrä (sstep), ja kaikki kerrotaan afkK:lla, joten liikkeelle lähtiessä kädet palaavat sulavasti. */
  if(P.idleK>.01){tLz+=brth*.035;tRz-=brth*.035;
    if(aK>0){const sw2=Math.sin(aP*.7)*.1*aK;tLx+=sw2-.06*aK;tRx-=sw2+.06*aK;tLz+=.09*aK;tRz-=.09*aK;   // kädet hieman irti reisistä (ei armClear-värinää)
      const seg=Math.floor(aP/5.5),u=aP-seg*5.5-1.1,env=sstep(0,.8,u)*(1-sstep(2.6,3.4,u))*aK,g0=['sway','scratch','sway','stretch'][seg%4];let g=g0;
      /* v2.99 käyttäjä: millä tahansa esineellä oikeassa kädessä ei selän/pään rapsutusta – vain paljaalla kädellä koko AFK-animaatio (käsi kurottaa selän taakse, esine menisi vartalon läpi) –
         tilalle arvonta: AFK_NOSTR_INSP (30 %) F-tarkastelu, muuten (70 %) pelkkä hengitys ja pään pyörittely. Venyttely säilyy. Kerran jaksoa kohden (P.afkSeg). */
      if(g0==='scratch'&&heldId&&ITEMS[heldId].cat!=='bow'){   /* v2.99: mikä tahansa esine oikeassa kädessä (jousi on vasemmassa) */g='sway';if(P.afkSeg!==seg){P.afkSeg=seg;if(Math.random()<AFK_NOSTR_INSP&&typeof inspectStart==='function')inspectStart(null,{afk:1});}}
      if(env>0&&g==='scratch'){tRx=lerp(tRx,-2.75,env);tRz=lerp(tRz,-.55,env);eRo=lerp(-.2,-2.25+Math.sin(aP*11)*.12*sstep(.7,1,u)*(1-sstep(2.3,2.6,u)),env);}
      if(env>0&&g==='stretch'){const o=1.25*env;tLz+=o;tRz-=o;tLx=lerp(tLx,-.15,env);tRx=lerp(tRx,-.15,env);eLo=lerp(-.15,-.05,env);eRo=lerp(-.15,-.05,env);}}}
  const hold=mouseL&&state==='play';
  const cRet=chopRetOn(hold);   // v3.22 kirveen paluu lepoon: oikea käsi suoraan lepoasentoon (IK peittää, chopRetApply)
  if(P.atk&&!cRet&&!P.work){const k=P.atk.t/P.atk.dur,hk=P.atk.hitAt/P.atk.dur,two=(P.atk.w.chop||P.atk.w.pick)&&!P.atk.offBusy,sd=P.atk.side||1;
    if(P.atk.w.id==='keihas'){// työntö: nostokulma = kohteen suunta; käsi vedetään taakse ja ojennetaan
      [tRx,tRz,eRo]=spearPose(k,hk,P.atk.aimP||0);}
    else{// viistoisku (v0.72): avainasennot [olka rx, olka rz, kyynärpää] – nosto olan yli (kyynärpää koukussa, ase pään takana),
      // isku viistosti alas vartalon eteen, loppuliike vartalon edessä. Vuorotellen oikean olan yli (sd<0) ja vasemman olan yli (sd>0).
      // armR: rz > 0 = kohti keskilinjaa/vasenta, rz < 0 = ulospäin oikealle; rx < 0 = eteen/ylös.
      // v1.37 (lista 3, kohdat 23 ja 31): kahden käden kirves- ja hakkuisku (CHOP): nostossa kädet koukistuvat ja ase nousee olan yli
      // viistoon (vuorotellen vasen/oikea olka) eikä pään yli; käsi ja varsi ohjataan IK:lla (chopIK), vasen käsi pysyy varressa.
      const [W,H,E]=swingKeys(two,sd);// loppuliike laskeutuu vartalon eteen (ei käsivartta sivulle)
      let el;[tRx,tRz,el]=swingPose(k,hk,W,H,E,hold);eRo=el;}
    rate=k<hk+.12?30:13;if(two&&(k<hk+.3||hold)){grip=true;tSh=.31;}}
  if(P.sitK>.05&&!P.atk&&!P.blocking&&!P.drawing){const K=P.sitK;tLx=lerp(tLx,-.5,K);tRx=lerp(tRx,-.5,K);tLz=lerp(tLz,.1,K);tRz=lerp(tRz,-.1,K);eLo=lerp(eLo==null?-.1:eLo,-.55,K);eRo=lerp(eRo==null?-.1:eRo,-.55,K);}   // v3.89 istuen kädet reisillä
  if(P.crouchK>.4&&!P.atk&&!P.blocking&&!P.drawing){const K=P.crouchK;tLx=lerp(tLx,-.42,K);tLz=lerp(tLz,.5,K);tRx=lerp(tRx,-.25,K);tRz=lerp(tRz,-.45,K);eLo=-.8*K;}// kyykky: vasen käsi koukussa sivulla ja alhaalla, oikea sivulla

  if(P.akS&&P.akS.cl>.01&&!P.atk)akClimbArms(fig,P.akS,(aL,eL,aR,eR,w)=>{tLx=lerp(tLx,aL,w);tRx=lerp(tRx,aR,w);tLz=lerp(tLz,-.08,w);tRz=lerp(tRz,.08,w);eLo=lerp(eLo==null?-.2:eLo,eL,w);eRo=lerp(eRo==null?-.2:eRo,eR,w);});   // v4.93 kiipeäminen
  if(P.blocking){tLx=-.65+Math.sin(playTime*3)*.03;tLz=-.8;eLo=-1.2;}// torjunta: vasen käsi koukussa oikealle ruumiin eteen, kilpi eteenpäin
  // Jousen veto: jousikäsi suoraan eteen hieman sisäänpäin (jänne vedetään leuan kohdalle), vetokäsi IK:lla jänteelle
  if(P.drawing){tLx=-1.58;tRx=-1.5;tRz=.5;}
  if(heldMesh&&ITEMS[heldId].cat==='bow'){if(P.drawing)tLz=-.3;}
  if(P.atk)P.recT=.55;else P.recT=Math.max(0,(P.recT||0)-dt);if(!P.atk&&P.recT>0&&!P.drawing&&!P.blocking)rate=Math.min(rate,5);// iskun jälkeen kädet palaavat lepoon pehmeästi
  wpRestore(fig,WPS);   // online 2.0 työliikkeen IK pois ennen pehmennystä (workpose.js)
  if(P._eOff){fig.armR.rotation.x-=P._eOff[0];fig.elbowR.rotation.x-=P._eOff[1];P._eOff=null;}
  if(P._cOff){fig.armR.rotation.x-=P._cOff[0];fig.elbowR.rotation.x-=P._cOff[1];P._cOff=null;}   // v3.27 ongen heiton lisäkulma (rodCastPose) pois ennen pehmennystä   // v3.06 E-toiminnon käsiliike (lisäys poistetaan ennen pehmennystä)
  inspectRestore();   // v2.99 F-tarkastelun IK ei jää käsivarren perusasennoksi (nykiminen paluussa)
  chopRestore();   // v3.08 sama hakkuun IK:lle
  armWCRestore();   // v3.25 käden irrotus esineestä ei jää perusasentoon (värinä)
  const e=kExp(rate,dt),eR=cRet?1:e;
  armSh+=(tSh-armSh)*e;fig.armL.position.x=armSh;fig.armR.position.x=-armSh;
  fig.armR.rotation.y=lerpAngle(fig.armR.rotation.y,0,eR);fig.armL.rotation.y=lerpAngle(fig.armL.rotation.y,0,e);fig.armR.rotation.x=lerpAngle(fig.armR.rotation.x,tRx,eR);fig.armR.rotation.z=lerpAngle(fig.armR.rotation.z,tRz,eR);
  fig.armL.rotation.x=lerpAngle(fig.armL.rotation.x,tLx,e);fig.armL.rotation.z=lerpAngle(fig.armL.rotation.z,tLz,e);
  // Kyynärpäät taipuvat sitä enemmän mitä korkeammalle käsivarsi nousee (jousella vetokäsi taipuu, jousikäsi suorana)
  {const bendR=-(.14+clamp(-fig.armR.rotation.x,0,2.8)*.28),bendL=-(.14+clamp(-fig.armL.rotation.x,0,2.8)*.28);
   let tR=eRo!==null?eRo:bendR,tL=eLo!==null?eLo:bendL;if(P.drawing){tL=-.05;tR=-(.5+P.bowDraw*.9);}
   fig.elbowR.rotation.x=lerp(fig.elbowR.rotation.x,tR,cRet?1:kExp((P.atk?20:8),dt));fig.elbowL.rotation.x=lerp(fig.elbowL.rotation.x,tL,kExp((P.atk?20:8),dt));}
  // Jousi pysyy pystyssä (kämmenen kierto kumotaan käsivarren kulmalla); jänne ja nuoli seuraavat vetoa.
  // v1.22 (lista 2, kohta 14): levossa jousi heiluu käden mukana kuten muutkin esineet (ennen käden kierto kumottiin → jousi jäykkänä);
  // vedossa asento lasketaan alempana (bowAim).
  if(heldMesh&&ITEMS[heldId].cat==='bow'){heldMesh.rotation.set(P.drawing||P.drawK>.01?-.15:BOW_CARRY,0,0);heldMesh.position.set(0,0,-.12).applyQuaternion(heldMesh.quaternion);/* v1.57: ote rungon kahvasta (kaaren huippu z=.12 käteen; ennen käsi 12 cm rungon takana) */updateBowMesh(heldMesh,P.drawing?P.bowDraw:0);}
  // Kahden käden ote kirveestä: vasen käsi tarttuu varteen (IK, gripK pehmentää otteeseen menon ja irrotuksen).
  P.gripK=lerp(P.gripK||0,grip&&heldMesh?1:0,kExp((grip?22:10),dt));
  if(!(P.drawK>.5))armClear(fig.armR,fig.elbowR,fig.hand);
  chopIK(dt);   // v1.37: kirves/hakku IK:lla (armClearin jälkeen, jotta varren suunta pysyy)
  if(P.gripK>.01&&heldMesh&&(ITEMS[heldId].chop||ITEMS[heldId].pick)){fig.g.updateMatrixWorld(true);
    // Otekohta varrella: lähin piste vasempaan olkaan varren välillä 0,11–0,42 m oikeasta kädestä (kädet eivät mene päällekkäin)
    // Oikea käsi tuodaan tarvittaessa keskilinjaa kohti, jotta vasen ylettyy (kädet ≤ 0,58 m vasemmasta olasta)
    fig.armL.getWorldPosition(_ikS);fig.hand.getWorldPosition(_ikH);const ex=_ikH.distanceTo(_ikS)-.58;
    if(ex>0&&!(P.chopW>.3)){_ikH.addScaledVector(_ikT.copy(_ikS).sub(_ikH).normalize(),ex*P.gripK);armIK(fig.armR,fig.elbowR,_ikH,1,_poleR);if(armClear(fig.armR,fig.elbowR,fig.hand))fig.g.updateMatrixWorld(true);fig.armL.getWorldPosition(_ikS);}
    heldMesh.worldToLocal(_ikS);_gp.set(0,0,clamp(_ikS.z,.17,.42));heldMesh.localToWorld(_gp);armIK(fig.armL,fig.elbowL,_gp,P.gripK);}   // v1.37: kädet ≥ 0,17 m erillään

  armClear(fig.armL,fig.elbowL,fig.handL);
  carvePose();   // v2.91 pihkakuvion kaiverrus
  if(typeof bookPose==='function')bookPose();
  if(typeof virvPose==='function'){virvPose(dt);rodCastPose(dt);fpBodyLean(dt);}   // v3.27 virveli vasemmassa kädessä, oikea veivaa (fishphys.js)   // v3.15 kalakirja molemmissa käsissä lukiessa
  {const ea=playTime-(P.eT??-9);if(ea>=0&&ea<E_ANIM_T&&!P.atk&&!P.carve&&!P.insp&&!P.drawing&&!P.dead){const k=Math.sin(ea/E_ANIM_T*Math.PI);P._eOff=[-.62*k,-.38*k];fig.armR.rotation.x+=P._eOff[0];fig.elbowR.rotation.x+=P._eOff[1];}}   // v3.06 (käyttäjä): E-toiminnossa käsi käy hieman eteen ja takaisin
  if(!(P.atk||P.chopW>.05||P.drawK>.2||P.gripK>.3||P.onLadder)){fig.g.updateMatrixWorld(true);armWorldClear(fig.armR,fig.elbowR,fig.hand,dt);armWorldClear(fig.armL,fig.elbowL,fig.handL,dt);}else{AWC.R.e=AWC.R.a=AWC.L.e=AWC.L.a=0;}   // v2.88, v3.25 pehmeä kerros
  // Jousen veto: oikea käsi jänteellä nuolen kannan kohdalla.
  P.drawK=lerp(P.drawK||0,P.drawing&&heldMesh&&ITEMS[heldId].cat==='bow'?1:0,kExp(14,dt));
  {const bk=P.drawK>.01&&heldMesh&&heldMesh.userData.bow?P.drawK:0,tw=((P.akS||0).tw||0)*(1-bk)*(P.atk?.3:1);fig.rig.rotation.y=-.55*bk+tw;fig.head.rotation.y=.55*bk-tw*.8+aK*(Math.sin(aP*.55)*.6+Math.sin(aP*1.3)*.12);if(bk)bowAim(heldMesh,bk);}   // v1.22 ampuja-asento: vartalo sivuttain, pää eteen
  inspectPose(dt);wristMe(dt);   // v2.98 F-tarkastelu (inspect.js): käsi IK:lla eteen, esine kääntyy, pää seuraa
  // Kilpi torjunnassa: käännetään (pehmeästi, blockK) osoittamaan eteenpäin – kämmenen kierto kumotaan niin että kilven normaali (x) on hahmon +z
  if(offMesh&&offId&&ITEMS[offId].cat==='shield'){P.blockK=lerp(P.blockK||0,P.blocking?1:0,kExp(10,dt));
    if(P.blockK>.01){fig.g.updateMatrixWorld(true);fig.handL.getWorldQuaternion(_qh);fig.g.getWorldQuaternion(_qf);_qd.copy(_qf).multiply(_qt.setFromEuler(_eb.set(0,-Math.PI/2,0)));
      _qh.invert().multiply(_qd);offMesh.quaternion.identity().slerp(_qh,P.blockK);offMesh.position.set(0,0,P.blockK*.0);}
    else offMesh.quaternion.identity();}
  // vyöllä roikkuva vasara heiluu askelten tahdissa ja kallistuu hieman taakse juostessa
  workPoseMe(dt);   // online 2.0 maanmuokkaus, istutus ja kastelu (workpose.js)
  swimPoseMe(dt);   // v4.65 uinti (poses.js)
  backLive(fig,backG,backHang,P.sit?0:Math.hypot(P.vel.x,P.vel.z),P.walkPh,SWS.k||0,0);   // v4.67 (state.js), kädet armOut yllä
  limbCapture();   // v2.88 raajojen paikat (seuraavan ruudun törmäykseen)
  gesPoseMe(dt);   /* v4.85 kylmä, säikähdys, riimukivi, herääminen (gestures.js); törmäyksen jälkeen */
  fig.g.visible=camDist>1.8;
  // torch light
  const ts=torchSlot();let torch=false;
  if(ts){if(ts.fuel===undefined)ts.fuel=torchMax(ts);if(ts.lit===undefined)ts.lit=true;
    if(ts.lit&&ts.fuel>0){ts.fuel-=dt*timeSpd()*(P.running?1.2:1);
      if(torchWet()){const w=P.inWater;ts.lit=false;msg(w?'Vesi sammutti soihdun – sytytä toisesta liekistä.':'Sade sammutti soihdun – sytytä katon alla toisesta liekistä.','warn');sfx('hit');if(offMesh&&fig.g.visible){offMesh.localToWorld(_tmpV.set(0,.14,.6));smokePuff(_tmpV.x,_tmpV.y,_tmpV.z,2,.22);}}
      else if(ts.fuel<=0){ts.fuel=0;ts.lit=false;msg('Soihtu paloi loppuun – lisää pihkaa repussa (Tab).','warn');invDirty=true;}}
    else if(ts.fuel>0){// v1.41 (lista 4, kohdat 21–22): uudelleensytytys alle 2,5 m nuotiosta, soihtutelineestä, seinäsoihdusta tai
      // ulottuvuuden/Hautakummun soihdusta; heti viesti "Pysy paikallasi hetki…", 1–1,5 s paikallaan → syttyy (liike nollaa).
      let near=false;const R2=2.5*2.5;for(const p of pieces){if(isFirePiece(p.t)?fireLit(p):isTorch(p.t)&&p.data.burn>0){if(dist2(p.x,p.z,P.pos.x,P.pos.z)<R2&&Math.abs((p.y||0)-P.pos.y)<3){near=true;break;}}}
      if(!near&&P.inDun){const dim=curDim();for(const f of FLAMES)if(f.dim===dim&&dist2(f.x,f.z,P.pos.x,P.pos.z)<R2&&Math.abs(f.y-P.pos.y-1.5)<2.5){near=true;break;}}
      const still=Math.hypot(P.vel.x,P.vel.z)<.6;
      if(near&&!torchWet()){if(torchIgn<=0){msg('Pysy paikallasi hetki – soihtu syttyy…');P.ignNeed=1+Math.random()*.5;}if(still)torchIgn+=dt;else torchIgn=Math.max(.001,torchIgn-dt);if(torchIgn>=(P.ignNeed||1.2)){ts.lit=true;torchIgn=0;msg('Sytytit soihdun!','loot');sfx('pickup');}}else torchIgn=0;}
    // Käsisoihdun varjo vain pimeässä (yö, sisällä, luolasto, synkkä sää, Aarnimetsä); päivänvalossa varjokameran kantama kutistuu nollaan (liukuu pois), pimeässä 2.4 m
    {const dk=P.inDun?1:Math.max(1-lightK,indoorK,aarniK*.9,wDark>.55?.7:0);shDark+=(dk-shDark)*kExp(2.5,dt);const far=.3+Math.max(0,shDark-.25)/.75*(torchSharpOn()?6.7:2.1);   /* v2.45 terävät: kantama 7 m */if(Math.abs(torchLight.shadow.camera.far-far)>.02){torchLight.shadow.camera.far=far;torchLight.shadow.camera.updateProjectionMatrix();}}
    torch=!!torchSlot()&&ts.lit&&ts.fuel>0&&!wakeHid();torchBarT-=dt;if(torchBarT<=0){torchBarT=1;invBarDirty=true;}   /* v2.46: vain palkit paikallaan (ei koko repun uudelleenpiirtoa) */
    const fl0=offMesh&&offMesh.userData.flame;if(fl0)for(const f of fl0)f.visible=torch||tlK>.06;}
  else tlK=0;   /* soihtu pois kädestä: valo pois heti */
  tlK=lerp(tlK,torch?1:0,kExp(torch?TL_IN:TL_OUT,dt));if(!torch&&tlK<.02)tlK=0;
  if(torch||tlK>0){const u=torchFl||(torchFl={cur:1,target:1,t:0}),s=1+(flick(u,dt)-1)*.52+(Math.sin(playTime*1.7+torchPh[0])+Math.sin(playTime*3.1+torchPh[1]))*.02;{const kf=torchSharpOn()?.25:QUAL.pointShadow?.45:0;   /* v2.45: terävillä vähemmän täytevaloa */torchLight.intensity=2.6*s*(1-kf)*tlK;torchFill.intensity=2.6*s*kf*tlK;}torchFollow(dt);
    // Liekit elävät, kipinöitä ja savua lähtee satunnaisesti kärjestä
    const fl=offMesh&&offMesh.userData.flame;if(fl){const q=.25+.75*tlK;fl[0].scale.set((.95+s*.05)*q,(.9+s*.2)*q,(.95+s*.05)*q);fl[1].scale.set(q,(.9+s*.15)*q,q);fl[2].scale.set(q,(.85+s*.2)*q,q);fl[3].material.opacity=(.2+s*.06)*tlK;fl[3].scale.setScalar((.92+s*.12)*q);offMesh.rotation.z=Math.sin(playTime*3.1)*.04;}
    if(torch&&fig.g.visible){_tmpV.set(0,.4,.62);if(offMesh)offMesh.localToWorld(_tmpV);if(Math.random()<dt*7)emitEmber(_tmpV.x+(Math.random()-.5)*.08,_tmpV.y,_tmpV.z+(Math.random()-.5)*.08,'spark');if(Math.random()<dt*1.6)emitEmber(_tmpV.x,_tmpV.y+.1,_tmpV.z,'smoke');}}
  else{torchLight.intensity=0;torchFill.intensity=0;tlSet=false;}
}
// Isku: nosto ylävasemmalle, isku alaoikealle (osuma iskun lopussa). Palautus lepoon, tai jos
// lyöntinappi on pohjassa, suoraan seuraavan iskun nostoasentoon (käsi pysyy aseessa).
let armSh=.35;const ARM_WALK=.42,ARM_RUN=.936;   /* käsien heilahdus (rad × sw) kävellessä ja juostessa. v4.74 käyttäjä: juoksu kuin ennen hahmomalleja (.945), nykyisestä (.756) jää 5 % */
// Avainasennot W (nosto), H (osuma), E (loppuliike), lepo REST. Nosto 55 % osumaan asti, isku nopeasti, loppuliike ja palautus pehmeästi.
const CHOP={WL:[-1.0,.35,-.7],WR:[-1.0,-.3,-.7],HL:[-1.0,-.25,-.25],HR:[-.95,.25,-.25],EL:[-.78,-.15,-.4],ER:[-.75,.28,-.4]};
const REST=[-.2,0,-.3],L3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
/* iskun avainasennot ja keihään työntö omina funktioina: myös muiden pelaajien hahmot (workpose.js npSwing) */
const swingKeys=(two,sd)=>[two?(sd>0?CHOP.WL:CHOP.WR):(sd>0?[-2.3,.45,-1.35]:[-2.5,-.3,-1.2]),two?(sd>0?CHOP.HL:CHOP.HR):(sd>0?[-1.0,-.38,-.25]:[-.95,.42,-.25]),two?(sd>0?CHOP.EL:CHOP.ER):(sd>0?[-.72,-.22,-.35]:[-.7,.45,-.35])];
/* v4.93 keihäs: käsi vedetään vyötärön viereen ja ojennetaan kohti (ennen käsi vain heilahti sivulla ja kärki nousi). Ranne pitää varren suorassa (wristAt). */
const SPEAR_W=[.72,-.1,-1.4];
function spearPose(k,hk,p){const H=[-1.08-p*.7,.12,-.2],q=hk*.72;if(k<q)return L3(REST,SPEAR_W,sstep(0,1,k/q));if(k<hk)return L3(SPEAR_W,H,sstep(0,1,(k-q)/(hk-q)));return L3(H,REST,sstep(0,1,Math.max(0,k-hk-.08)/Math.max(.1,.92-hk)));}
/* v4.93 ranne: terä seuraa iskua (nostossa taakse, osumassa eteen, lopussa alas) eikä jää osoittamaan ylös. tot = olka + kyynärpää, p = tähtäyskulma. Vain näkymä. */
function wristAt(k,hk,sp,tot,p){if(sp)return clamp(-tot-p,-1.45,1.45)*Math.min(1,k/(hk*.3));const q=hk*.55;if(k<q)return -.3*sstep(0,1,k/q);if(k<hk)return lerp(-.3,1.05,sstep(0,1,(k-q)/(hk-q)));if(k<hk+.16)return lerp(1.05,1.4,(k-hk)/.16);return 1.4*(1-sstep(0,1,(k-hk-.16)/Math.max(.05,.84-hk)));}
function wristMe(dt){const A=P.atk,w=A&&A.w,sword=!!(heldMesh&&heldMesh.parent===fig.hand&&heldId&&ITEMS[heldId].cat==='weapon'),on=sword&&!!A&&!P.work&&w&&w.dmg&&!((w.chop||w.pick)&&!A.offBusy),tot=fig.armR.rotation.x+fig.elbowR.rotation.x;
  /* paluussa ranne seuraa käsivartta, joten terä ei nouse pystyyn */
  P.wr=lerp(P.wr||0,on?wristAt(A.t/A.dur,A.hitAt/A.dur,w.id==='keihas',tot,A.aimP||0):sword&&!A&&P.recT>0&&P.wr>.05?clamp(-tot-.2,0,1.3)*Math.min(1,P.recT/.4):0,kExp(on?32:9,dt));if(Math.abs(P.wr)<.004){P.wr=0;return;}if(!P.insp)fig.hand.rotation.set(P.wr,0,0);}
function swingPose(k,hk,W,H,E,hold){const wk=hk*.55;
  if(k<wk)return L3(REST,W,sstep(0,1,k/wk));
  if(k<hk)return L3(W,H,sstep(0,1,(k-wk)/(hk-wk)));
  const kf=Math.min(1,(k-hk)/.16);if(kf<1)return L3(H,E,sstep(0,1,kf));
  return L3(E,REST,sstep(0,1,Math.min(1,(k-hk-.16)/Math.max(.05,1-hk-.16))));}
// Kädet eivät mene vartalon läpi: vartalo = ellipsi rig-koordinaateissa (x 0,27, z 0,16, korkeus 0,78–1,55 m). Jos kämmen tai
// kyynärpää on sisällä, olkaa nostetaan ensin eteenpäin (rx, vartalon eteen) ja vasta vaakatasossa ulospäin (rz), kunnes ulkona. Palauttaa käytettyjen askelten määrän.
const _bp=new V3();
function bodyPen(o,r){o.getWorldPosition(_bp);fig.rig.worldToLocal(_bp);if(_bp.y<.78||_bp.y>1.55)return 0;const e=(_bp.x/(.27+r))**2+(_bp.z/(.16+r))**2;return e<1?1-e:0;}
/* v1.37 (lista 3, kohdat 23 ja 31): kirves- ja hakkuisku käänteisellä kinematiikalla. Avainasennot rig-koordinaateissa (oikea = −x, eteen +z):
   h = oikean käden paikka, d = varren suunta (kädestä terään). Nosto: kädet rinnan edessä, varsi nousee olan yli viistosti taakse
   (vuorotellen oikea/vasen olka) → terä kulkee pään sivulta ja takaa (≥ 0,4 m pään keskeltä). Isku: kädet alas eteen, varsi eteen-alas.
   Terän suunta (−y) johtaa liikettä (b = d kierrettynä +90° sivuakselin ympäri). Paino w nousee iskun alussa ja laskee lopussa
   (paluu tavalliseen asentoon). Vasen käsi tarttuu varteen kuten ennen (≥ 0,17 m oikeasta kädestä). */
const CHOP_K={WR:{h:[-.32,1.26,.34],d:[-.52,.72,-.46]},WL:{h:[.13,1.22,.38],d:[.6,.7,-.38]},HR:{h:[.0,1.05,.5],d:[.3,-.3,1]},HL:{h:[-.08,1.05,.5],d:[-.3,-.3,1]},
  ER:{h:[.08,.95,.46],d:[.55,-.4,.72]},EL:{h:[-.16,.95,.46],d:[-.55,-.4,.72]}};
const _chH=new V3(),_chD=new V3(),_chB=new V3(),_chX=new V3(),_chY=new V3(),_chM=new THREE.Matrix4(),_chQ=new THREE.Quaternion(),_chQh=new THREE.Quaternion(),_chA=new V3(),_chC=new V3(),_poleChop=new V3(-.8,-1,.15),_poleChopX=new V3(-.4,-1,.5);
function chopLerp(A,B,t){_chA.fromArray(A.h).lerp(_chC.fromArray(B.h),t);_chH.copy(_chA);_chA.fromArray(A.d).normalize();_chC.fromArray(B.d).normalize();_chD.copy(_chA).lerp(_chC,t).normalize();}
/* v3.22 käyttäjä: YKSITTÄISEN LYÖNNIN PALUU SIVULLE. Ennen IK-paino laski seurantaliikkeessä samaan aikaan kun käsivarren Euler-asento palasi lepoon
   (oma 0,6 s pehmennys) → kirves "pyörähti" ja liukui vielä perille (pahin matalalla FPS:llä). Nyt paluu tehdään kokonaan IK:lla: käsivarren lepoasento lasketaan
   joka ruutu (chopRestLive; player.js asettaa sen alla heti tavoitteeseen, chopRetOn), käden kohde liukuu loppuasennosta lepoon ja kirveen kierto rigin
   koordinaateissa kääntyy loppukierrosta lepokiertoon (slerp) CHOP_RET s:ssa (smootherstep). Perillä IK- ja lepoasento ovat samat, joten painon häivytys
   (CHOP_FADE/s) ei näy. Sama paluu, kun hakkuu katkeaa (kestävyys loppu, nappi pohjassa). Jatkuvassa hakkuussa sivun vaihto kulkee pienessä kaaressa (CHOP_ARC). */
const CHOP_RET=.42,CHOP_FADE=7,CHOP_ARC=.07,_chR={h:new V3(),d:new V3(),q:new THREE.Quaternion()},_chRq=new THREE.Quaternion(),_chRq2=new THREE.Quaternion(),_chRq3=new THREE.Quaternion();
const sstep5=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
function isChopHeld(){return !!(heldMesh&&ITEMS[heldId]&&(ITEMS[heldId].chop||ITEMS[heldId].pick));}
// onko kirveen paluu lepoon käynnissä (käsivarren Euler-asento asetetaan silloin suoraan lepoon, IK peittää sen)
function chopRetOn(hold){if(!isChopHeld())return false;const a=P.atk;if(a){if(hold||a.offBusy||!(a.w&&(a.w.chop||a.w.pick)))return false;return a.t/a.dur>=a.hitAt/a.dur+.16;}return !!P._chRet&&P.chopW>.001;}
function axeRigQ(out){heldMesh.getWorldQuaternion(out);fig.rig.getWorldQuaternion(_chRq);return out.premultiply(_chRq.invert());}
function chopRestLive(){fig.g.updateMatrixWorld(true);fig.hand.getWorldPosition(_chR.h);fig.rig.worldToLocal(_chR.h);fig.hand.getWorldQuaternion(_chR.q);_chR.q.multiply(heldMesh.userData.q0);
  fig.rig.getWorldQuaternion(_chRq);_chR.q.premultiply(_chRq.invert());_chR.d.set(0,0,1).applyQuaternion(_chR.q);}
// paluu: rt 0–1 (alku P._chRet → lepo), w = IK-paino
function chopRetApply(rt,w){const R=P._chRet;chopRestLive();_chH.copy(R.h).lerp(_chR.h,rt);_chD.copy(R.d).lerp(_chR.d,rt).normalize();P._chH.copy(_chH);P._chD.copy(_chD);
  chopApply(w);_chRq3.copy(R.q).slerp(_chR.q,rt);fig.g.updateMatrixWorld(true);fig.rig.getWorldQuaternion(_chRq).multiply(_chRq3);fig.hand.getWorldQuaternion(_chRq2);heldMesh.quaternion.copy(_chRq2.invert().multiply(_chRq));}
function chopRetInit(){if(P._chRet)return;P._chRet={h:P._chH.clone(),d:P._chD.clone(),q:(P._chAq||axeRigQ(new THREE.Quaternion())).clone(),t:0};}
function chopIK(dt){chopIK0(dt);if(isChopHeld()&&P.chopW>.001){if(!P._chAq)P._chAq=new THREE.Quaternion();axeRigQ(P._chAq);}}
function chopIK0(dt){const w0=isChopHeld()&&!(P.atk&&P.atk.offBusy);
  if(heldMesh&&!heldMesh.userData.q0)heldMesh.userData.q0=heldMesh.quaternion.clone();
  if(!w0||!P.atk){if(!w0||!P._chH||!(P.chopW>.001)){P.chopW=0;P._chRet=null;if(heldMesh&&heldMesh.userData.q0)heldMesh.quaternion.copy(heldMesh.userData.q0);return;}
    chopRetInit();P._chRet.t+=dt;const rt=sstep5(P._chRet.t/CHOP_RET);
    if(rt>=1)P.chopW=Math.max(0,P.chopW-dt*CHOP_FADE);
    if(P.chopW<=.001){P.chopW=0;P._chRet=null;heldMesh.quaternion.copy(heldMesh.userData.q0);return;}
    chopRetApply(rt,P.chopW);return;}
  const k=P.atk.t/P.atk.dur,hk=P.atk.hitAt/P.atk.dur,sd=P.atk.side||1,wk=hk*.55,W=sd>0?CHOP_K.WL:CHOP_K.WR,H=sd>0?CHOP_K.HL:CHOP_K.HR,E=sd>0?CHOP_K.EL:CHOP_K.ER,hold=mouseL&&state==='play';
  // v1.57: jatkuvassa hakkuussa paino pysyy ja nosto alkaa edellisen iskun loppuasennosta (siirtymä koko nostovaiheen ajan, ennen 82–87° hyppy yhdessä ruudussa)
  if(P._chAtk!==P.atk){P._chAtk=P.atk;P._chS=(P.chopW||0)>.5&&P._chH?{h:P._chH.clone(),d:P._chD.clone(),q:heldMesh.quaternion.clone()}:null;P._chRet=null;
    /* online 2.0 ensimmäinen isku: nosto alkaa levossa olevasta kädestä samaa kaarta kuin jatkuvassa hakkuussa (ennen esine kääntyi 0,05 s:ssa kehon ja pään läpi, KORJAUKSET 265) */
    if(!P._chS){chopRestLive();P._chS={h:_chR.h.clone(),d:_chR.d.clone(),q:heldMesh.quaternion.clone(),first:1};if(!P._chH){P._chH=new V3();P._chD=new V3();}P._chH.copy(_chR.h);P._chD.copy(_chR.d);P.chopW=1;}}
  const kr=hk+.16;
  if(!hold&&k>=kr&&P._chH){chopRetInit();const ln=clamp((k-kr)/Math.max(.05,1-kr),0,1);P._chRet.t=ln*CHOP_RET;P.chopW=1;chopRetApply(sstep5(ln),1);return;}   // v3.22 yksittäinen lyönti: seurantaliikkeen jälkeen paluu lepoon
  let w;if(k<wk){chopLerp(W,W,0);if(P._chS){const t=sstep5(k/wk);_chH.lerpVectors(P._chS.h,_chH,t);_chH.y+=CHOP_ARC*Math.sin(t*Math.PI);if(P._chS.first){_chH.z+=.1*Math.sin(t*Math.PI);_chA.copy(P._chS.d).lerp(_chD,t);_chA.z+=.5*Math.sin(t*Math.PI);_chD.copy(_chA).normalize();}P._chBl=t;w=1;}else w=sstep(0,1,k/(wk*.45));}   // v3.22 sivun vaihto pienessä kaaressa
  else if(k<hk){chopLerp(W,H,sstep(0,1,(k-wk)/(hk-wk)));w=1;}
  else{const kf=Math.min(1,(k-hk)/.16);chopLerp(H,E,sstep(0,1,kf));w=1;}
  _chH.y+=.05;_chH.z+=.06;   // v1.57: kädet hieman ylempänä ja edempänä koko iskun ajan
  // v1.57: kohde ja paino pehmennetään (14/s, v3.22 FPS:stä riippumaton) → ei nykäisyä iskujen välissä eikä lopussa
  {const a=kExp(14,dt);if(!P._chH){P._chH=_chH.clone();P._chD=_chD.clone();}else if(!(P.chopW>.001)){P._chH.copy(_chH);P._chD.copy(_chD);}else{   /* v2.41: kopio, ei uutta oliota joka ruutu */P._chH.lerp(_chH,a);P._chD.lerp(_chD,a).normalize();}
   P.chopW=(P.chopW||0)+(w-(P.chopW||0))*a;w=P.chopW;_chH.copy(P._chH);_chD.copy(P._chD);}
  if(w<=.001){heldMesh.quaternion.copy(heldMesh.userData.q0);return;}chopApply(w);
  if(P._chS&&k<wk){_chQ.copy(heldMesh.quaternion);heldMesh.quaternion.copy(P._chS.q).slerp(_chQ,P._chBl);}}   // kirveen kierto kiertona (slerp), ei pyörähdystä
/* v3.08 käyttäjä: hakkuun nykiminen (sama syy kuin F-tarkastelussa v2.99, KORJAUKSET 83): IK:n tulos jäi käsivarren perusasennoksi, ja seuraavan ruudun
   Euler-pehmennys lähti siitä (eri Euler-esitys → nykäys). Perusasento talteen ennen IK:ta ja palautus seuraavan ruudun alussa (chopRestore). */
const CHR={saved:false,bq:new THREE.Quaternion(),be:0};
function chopRestore(){if(!CHR.saved)return;fig.armR.quaternion.copy(CHR.bq);fig.elbowR.rotation.x=CHR.be;CHR.saved=false;}
function chopApply(w){if(!CHR.saved){CHR.bq.copy(fig.armR.quaternion);CHR.be=fig.elbowR.rotation.x;CHR.saved=true;}
  fig.g.updateMatrixWorld(true);const T=fig.rig.localToWorld(_chA.copy(_chH));armIK(fig.armR,fig.elbowR,T,w,_chH.x>-.05?_poleChopX:_poleChop);
  // varren suunta maailmaan (rig → maailma kiertona) ja käden paikalliseksi kierroksi
  fig.g.updateMatrixWorld(true);fig.rig.getWorldQuaternion(_chQ);_chD.applyQuaternion(_chQ).normalize();
  {const dr=_chC.copy(_chD).applyQuaternion(_chQh.copy(_chQ).invert());_chB.set(0,-dr.z,dr.y).applyQuaternion(_chQ);}   // terä (−y) johtaa: d kierrettynä +90° rigin x-akselin ympäri
  _chB.addScaledVector(_chD,-_chB.dot(_chD));if(_chB.lengthSq()<1e-6)_chB.set(0,1,0);_chB.normalize();
  _chY.copy(_chB).negate();_chX.crossVectors(_chY,_chD).normalize();_chY.crossVectors(_chD,_chX).normalize();_chM.makeBasis(_chX,_chY,_chD);_chQ.setFromRotationMatrix(_chM);
  fig.hand.getWorldQuaternion(_chQh);_chQh.invert().multiply(_chQ);heldMesh.quaternion.copy(heldMesh.userData.q0).slerp(_chQh,w);}
/* v1.65/v1.66: jousen kantoasento (käyttäjä): kaari (rungon etupuoli, josta nuoli lähtee) alas, kaari aukeaa ylöspäin ja jänne on ylhäällä
   suorana. Kierto käden x-akselin ympäri, joten jousi seuraa käsivartta (heiluu sen mukana); kulma säädetty niin, että levossa jänne on
   vaakatasossa. (Vartaloon lukittu suunta kokeiltiin v1.66:ssa ja hylättiin: käyttäjä haluaa käsivarren mukaisen.) */
const BOW_CARRY=1.71;
/* v2.88 RAAJOJEN TÖRMÄYS (käyttäjä: kädet, pää ja polvet – esim. kyykyssä – eivät saa mennä helposti asioiden läpi).
   limbCapture tallentaa asennon jälkeen raajojen paikat suhteessa jalkoihin; limbPush (heti collideXZ:n jälkeen) tarkistaa ne pallona
   seiniä, ovia, rakennusosia, kiviä ja puita vasten ja työntää pelaajaa vaakasuunnassa ulos (enintään LIMB_MAX m/ruutu, ei nykimistä).
   Kädet ja kyynärpäät eivät työnnä lyönnin, hakkuun tai jousen vedon aikana (muuten pelaaja liukuisi puusta tai seinästä iskiessä). */
const LIMB_MAX=.12,LIMB_ARM_R=.6,LIMB=[];const _lb=new V3();
function limbParts(){return [[fig.head,.14,0],[fig.hand,.06,1],[fig.handL,.06,1],[fig.elbowR,.06,1],[fig.elbowL,.06,1],[fig.kneeL,.08,0],[fig.kneeR,.08,0]];}
function limbCapture(){if(!fig||!fig.head)return;fig.g.updateMatrixWorld(true);const L=limbParts();
  for(let i=0;i<L.length;i++){const [o,r,arm]=L[i];o.getWorldPosition(_lb);const e=LIMB[i]||(LIMB[i]={x:0,y:0,z:0,r,arm});e.x=_lb.x-P.pos.x;e.y=_lb.y-P.pos.y;e.z=_lb.z-P.pos.z;e.r=r;e.arm=arm;}}
/* pallon (x,y,z,r) tunkeutuma rakennusosiin, kiviin ja puihin: _lp = vaakasuora ulostyöntö (suurin akseleittain), palauttaa false jos ei osumaa */
const _lp={x:0,z:0};
function limbPen(x,y,z,r,feet){_lp.x=_lp.z=0;let hit=false;gridQuery(x,z,r+.5,_cl);
  for(const c of _cl){if(c.maxY<=feet+STEPUP||y<c.minY-r||y>c.maxY+r||c.crouchOk&&P.crouch)continue;
    if(c.t==='c'){const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);let m=r+c.r;if(d<m&&c.sh){m=colR(c,dx,dz,y-r,y+r);if(m)m+=r;}if(d<m&&d>1e-5){const k=(m-d)/d;hit=true;if(Math.abs(dx*k)>Math.abs(_lp.x))_lp.x=dx*k;if(Math.abs(dz*k)>Math.abs(_lp.z))_lp.z=dz*k;}}
    else{boxNear(c,x,z);const dx=x-_bn.x,dz=z-_bn.z,d2=dx*dx+dz*dz;if(d2>=r*r)continue;hit=true;
      let ux,uz,dd;if(d2>1e-8){const d=Math.sqrt(d2);ux=dx/d;uz=dz/d;dd=r-d;}else{dd=boxOut(c,x,z)+r;ux=_bn.x;uz=_bn.z;}
      if(Math.abs(ux*dd)>Math.abs(_lp.x))_lp.x=ux*dd;if(Math.abs(uz*dd)>Math.abs(_lp.z))_lp.z=uz*dd;}}return hit;}
/* käsi seinän tai esineen sisällä → kyynärpää koukistuu ja käsivarsi laskee (ojennettu käsi ei mene läpi; pelaajaa ei työnnetä) */
/* v3.25 käyttäjä: KÄSI EI NYI ESINETTÄ VASTEN. Ennen korjaus (kyynärpää/olka irti seinästä) jäi käden tilaan, ja seuraavan ruudun pehmennys vei käden takaisin
   seinään → värinä. Nyt korjaus on erillinen kerros AWC: tarve lasketaan puhtaasta asennosta, kerros nousee nopeasti (AWC_IN/s) ja laskee hitaasti (AWC_OUT/s),
   ja se poistetaan ennen pehmennystä (armWCRestore, kuten chopRestore) → käsi liukuu pinnan mukaan tasaisesti. */
const AWC_IN=24,AWC_OUT=3.5,AWC={R:{e:0,a:0,on:0},L:{e:0,a:0,on:0}};
function armWCRestore(){for(const [k,arm,el] of [['R',fig.armR,fig.elbowR],['L',fig.armL,fig.elbowL]]){const s=AWC[k];if(!s.on)continue;el.rotation.x+=s.e;arm.rotation.x-=s.a;s.on=0;}}
function armWorldNeed(arm,elbow,hand,feet){const e0=elbow.rotation.x,a0=arm.rotation.x;
  for(let i=0;i<14;i++){arm.updateMatrixWorld(true);hand.getWorldPosition(_lb);if(!limbPen(_lb.x,_lb.y,_lb.z,.06,feet)){elbow.getWorldPosition(_lb);if(!limbPen(_lb.x,_lb.y,_lb.z,.06,feet))break;}
    if(elbow.rotation.x>-2.1)elbow.rotation.x-=.16;else if(arm.rotation.x<.2)arm.rotation.x+=.12;else break;}
  const r=[e0-elbow.rotation.x,arm.rotation.x-a0];elbow.rotation.x=e0;arm.rotation.x=a0;return r;}
function armWorldClear(arm,elbow,hand,dt){const s=AWC[arm===fig.armL?'L':'R'];if(state!=='play'||P.swim){s.e=s.a=0;return;}const [ne,na]=armWorldNeed(arm,elbow,hand,P.pos.y),d=dt||1/60;
  s.e+=(ne-s.e)*kExp(ne>s.e?AWC_IN:AWC_OUT,d);s.a+=(na-s.a)*kExp(na>s.a?AWC_IN:AWC_OUT,d);if(s.e<1e-4)s.e=0;if(s.a<1e-4)s.a=0;
  if(s.e||s.a){elbow.rotation.x-=s.e;arm.rotation.x+=s.a;s.on=1;arm.updateMatrixWorld(true);}}
function limbPush(feet){if(!LIMB.length||P.swim||P.onLadder||state!=="play")return;const armsBusy=!!(P.atk||P.chopW>.05||P.drawK>.2||P.drawing);let px=0,pz=0;
  for(const e of LIMB){if(e.arm&&armsBusy)continue;if(Math.hypot(e.x,e.z)<.3)continue;   /* rungon sisällä olevat (collideXZ hoitaa) */
    let ex=e.x,ez=e.z;if(e.arm){const h=Math.hypot(ex,ez);if(h>LIMB_ARM_R){ex*=LIMB_ARM_R/h;ez*=LIMB_ARM_R/h;}}   /* ojennettu käsi työntää enintään LIMB_ARM_R:n päästä (ei metrin päähän seinästä) */
    const x=P.pos.x+ex,y=feet+e.y,z=P.pos.z+ez;if(limbPen(x,y,z,e.r,feet)){if(Math.abs(_lp.x)>Math.abs(px))px=_lp.x;if(Math.abs(_lp.z)>Math.abs(pz))pz=_lp.z;}}
  if(!px&&!pz)return;const L=Math.hypot(px,pz),k=L>LIMB_MAX?LIMB_MAX/L:1;P.pos.x+=px*k;P.pos.z+=pz*k;
  COL_CROUCH=!!P.crouch;collideXZ(P.pos,.38,P.crouch?1.5:1.8,feet);COL_CROUCH=false;}   // työntö ei saa viedä rungon toisen seinän sisään
function armClear(arm,elbow,hand){let i=0;const sx=Math.sign(arm.position.x)||1;for(;i<16;i++){fig.g.updateMatrixWorld(true);if(bodyPen(hand,.07)<=0&&bodyPen(elbow,.06)<=0)break;if(arm.rotation.x>-1.45)arm.rotation.x-=.06;else arm.rotation.z+=sx*.06;}return i;}
// Kahden nivelen IK napavektorilla (v0.72): kämmen osuu maailman pisteeseen T ja kyynärpää osoittaa luonnolliseen suuntaan (pole,
// vanhemman eli rigin koordinaateissa; oletus alas ja ulospäin). Olkavarsi a = 0,35 m, kyynärvarsi b = 0,33 m.
// Kyynärpää E = S + a·U, U = cosα·D + sinα·N (D = suunta kohteeseen, N = napavektorin D:tä vastaan kohtisuora osa, α kosinilauseesta).
// Olan asento kantavektoreista: paikallinen −y = U, +z = kyynärvarren taivutuspuoli (D:n U:ta vastaan kohtisuora osa), x = y × z.
// Kyynärpää taipuu paikallisen x:n ympäri: rotation.x = −f, f = π − kyynärpään sisäkulma. w = paino (slerp nykyisestä asennosta).
// Vanha versio (v0.68–0.71) käytti vain rx/rz-kulmia → taivutustaso kiinteä, kyynärpää saattoi jäädä rinnan sisään. Ks. KORJAUKSET.md.
const _gp=new V3(),IK_A=.35,IK_B=.33,_ikQ=new THREE.Quaternion(),_ikM=new THREE.Matrix4(),_ikX=new V3(),_ikY=new V3(),_ikZ=new V3(),_ikU=new V3(),_ikD=new V3(),_ikN=new V3();
function armIK(arm,elbow,T,w,pole){const V=arm.parent.worldToLocal(_ikV.copy(T)).sub(arm.position),L=V.length()||1e-4;
  const d=clamp(L,.12,IK_A+IK_B-.004);_ikD.copy(V).divideScalar(L);
  const sx=Math.sign(arm.position.x)||1,px=pole?pole.x:sx*.7,py=pole?pole.y:-1,pz=pole?pole.z:.3;
  _ikN.set(px,py,pz);_ikN.addScaledVector(_ikD,-_ikN.dot(_ikD));if(_ikN.lengthSq()<1e-6)_ikN.set(0,-1,0).addScaledVector(_ikD,_ikD.y);_ikN.normalize();
  const cA=clamp((IK_A*IK_A+d*d-IK_B*IK_B)/(2*IK_A*d),-1,1),sA=Math.sqrt(1-cA*cA);
  _ikU.copy(_ikD).multiplyScalar(cA).addScaledVector(_ikN,sA);
  const f=Math.PI-Math.acos(clamp((IK_A*IK_A+IK_B*IK_B-d*d)/(2*IK_A*IK_B),-1,1));
  _ikY.copy(_ikU).negate();_ikZ.copy(_ikD).addScaledVector(_ikU,-_ikD.dot(_ikU));if(_ikZ.lengthSq()<1e-6)_ikZ.copy(_ikN).negate();_ikZ.normalize();
  _ikX.crossVectors(_ikY,_ikZ).normalize();_ikM.makeBasis(_ikX,_ikY,_ikZ);_ikQ.setFromRotationMatrix(_ikM);
  arm.quaternion.slerp(_ikQ,w);elbow.rotation.x=lerp(elbow.rotation.x,-f,w);}
// v1.57: vetokäden kyynärpää kuten ennen, mutta olkapäästä hieman enemmän sivulle (napavektorin x −1 → −1,55)
const _ikV=new V3(),_ikS=new V3(),_ikH=new V3(),_ikT=new V3(),_poleR=new V3(-.7,-1,.3),_poleBow=new V3(-1.85,-.95,.15),_poleBowL=new V3(.9,-.6,0);
/* v1.22 (lista 2, kohta 14) jousen veto: jousi tuodaan keskelle eteen (vasen käsi IK:lla), jänne vedetään taakse pään oikealle puolelle
   (oikea käsi IK:lla). Ennen jänne ja oikea käsi menivät hahmon vasemmalle puolelle (jousen asento seurasi vasemman käden kiertoa).
   Pisteet hahmon suunnassa: F = eteen, Lv = vasemmalle (+x), y = posken korkeus. Jousen paikallinen +z = tähtäyssuunta (jänteeltä kahvaan). */
const _bwN=new V3(),_bwG=new V3(),_bwH=new V3(),_bwX=new V3(),_bwY=new V3(),_bwZ=new V3(),_bwM=new THREE.Matrix4(),_bwQ=new THREE.Quaternion(),_bwP=new THREE.Quaternion(),_bwO=new V3();
/* v1.88: yleistetty hahmolle F (pelaaja `fig` tai mobi `m.f`), katsesuunta yaw ja hahmon sijainti o – jousikalmo käyttää samaa asentoa kuin pelaaja. */
function bowAimFig(F,hm,k,yaw,o){const b=hm.userData.bow;F.g.updateMatrixWorld(true);F.head.getWorldPosition(_bwH);
  const fx=Math.sin(yaw),fz=Math.cos(yaw),lx=Math.cos(yaw),lz=-Math.sin(yaw),y=_bwH.y+.22,full=.12-(b.tipZ-(.1+.32));
  _bwN.set(o.x+fx*.04-lx*.2,y-.09,o.z+fz*.04-lz*.2);   // v1.37 (lista 3, kohta 15): jänne vedetään enemmän oikealle (posken oikealle puolelle, olan suuntaan)
  _bwG.set(_bwN.x+fx*full+lx*.08,y-.02,_bwN.z+fz*full+lz*.08);   // kahva keskellä edessä (n. 4 cm vasemmalla keskilinjasta)
  armIK(F.armL,F.elbowL,_bwG,k,_poleBowL);F.g.updateMatrixWorld(true);
  _bwZ.subVectors(_bwG,_bwN).normalize();_bwY.set(0,1,0).addScaledVector(_bwZ,-_bwZ.y).normalize();_bwX.crossVectors(_bwY,_bwZ);_bwM.makeBasis(_bwX,_bwY,_bwZ);
  _bwQ.setFromRotationMatrix(_bwM);hm.parent.getWorldQuaternion(_bwP);_bwQ.premultiply(_bwP.invert());hm.quaternion.slerp(_bwQ,k);
  _bwO.set(0,0,.12).applyQuaternion(hm.quaternion).negate();hm.position.lerp(_bwO,k);hm.updateMatrixWorld(true);
  _gp.set(0,0,b.ar.position.z+.02);hm.localToWorld(_gp);armIK(F.armR,F.elbowR,_gp,k,_poleBow);}
function bowAim(hm,k){bowAimFig(fig,hm,k,P.yaw,fig.g.position);}

/* v2.73 TYHJYYS: maailman alle (maasto/merenpohja − 6 m) tai ulottuvuuden lattian alle (DUN.y − 4 m) pudonnut kuolee, kun on ollut siellä 1 s
   (lyhyet bugit eivät tapa). Samalla muistetaan viimeinen turvallinen kohta (P.safe) hautakasalle: maassa tai lattialla (ei laatikon, katon tai muurin
   päällä), ei veden alla, ja 0,7 m ympäriltä vapaata (ei seinän sisässä). */
const VOID_T=1,VOID_DUN=4,VOID_WORLD=6,SAFE_DT=.4;
function voidTick(dt){if(P.flying||devOn('noclip')){P.voidT=0;return;}
  const lim=P.inDun?DUN.y-VOID_DUN:Math.min(terrainH(P.pos.x,P.pos.z),SEA_FLOOR)-VOID_WORLD;
  if(P.pos.y<lim){P.voidT=(P.voidT||0)+dt;if(P.voidT>=VOID_T&&!P.dead){P.voidDeath=true;P.hp=0;playerDie();}return;}
  P.voidT=0;P.safeT=(P.safeT||0)-dt;if(P.safeT>0||!P.onGround||P.swim)return;P.safeT=SAFE_DT;
  const base=P.inDun?DUN.y:terrainH(P.pos.x,P.pos.z);if(Math.abs(P.pos.y-base)>.35||(!P.inDun&&base<water.position.y+.2))return;
  for(let a=0;a<6;a++){const x=P.pos.x+Math.cos(a*1.047)*.7,z=P.pos.z+Math.sin(a*1.047)*.7;if(pointBlocked(x,P.pos.y+1,z))return;}
  P.safe={x:P.pos.x,y:P.pos.y,z:P.pos.z,dim:curDim()};}
function lerpAngle(a,b,t){let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t;}
const BOSS_TIP_MIN=2;   // v3.77 käyttäjä: pomon armosääntö (n/3) paljastetaan vasta 2. kaatumisesta samalle pomolle
function playerDie(){if((state==='paused'&&!pauseRun)||state==='intro'){P.hp=Math.max(P.hp,1);return;}
  if(godOn()&&!P.voidDeath){P.hp=Math.max(1,P.hp);return;}   // DEV: kuolemattomuus (tyhjyys tappaa silti)
  if(P.dead)return;P.dead=true;P.deaths++;oddEv('die');P.hp=0;sfx('die');
  /* v1.81: pomokuolemat. Tappaja = lähin elossa oleva pomo ≤ 45 m (sama tila: maailma/ulottuvuus). flags.bossDeaths[tyyppi] tallentuu pelin
     mukana; 3. kuolemasta alkaen se pomo ei enää palauta terveyttään (bossTired, ai.js). */
  {let kb=null,bd=45*45;for(const m of mobs){if(m.dead||!(m.def.ai==='boss'||m.def.ai==='rboss')||!!m.dun!==!!P.inDun)continue;const d=dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z);if(d<bd){bd=d;kb=m;}}
   const nb=kb&&typeof netBossDeath==='function'?netBossDeath(kb):null;   /* v4.55 moninpeli: jokainen pelaaja 2 kertaa (netcoop.js) */
   if(nb)P.bossKill=nb;else if(kb){const B=flags.bossDeaths||(flags.bossDeaths={});B[kb.type]=(B[kb.type]||0)+1;P.bossKill={n:kb.def.n,c:B[kb.type],t:kb.type,mn:bossMercyN(kb.type)};}else P.bossKill=null;}
  const items=inv.filter(Boolean).map(s=>({id:s.id,n:s.n,q:s.q}));deathThrowGear();inv=new Array(invN()).fill(null);invDirty=true;updateGear();setBuildSel(null);   /* v3.08 varusteet jäävät kaatuvaan hahmoon, käsitavarat lentävät */
  const wd=!P.inDun&&(P.swim||P.pos.y+1.62<water.position.y);P.waterDeath=wd;   // v2.18: hukkuminen / kuolema vedessä
  const cause=deathCauseOf(wd);
  /* v2.73 hautakasa ei näy kuolinkamerassa (g.hid, näkyviin herätessä). Tyhjyydessä kasa viimeiseen turvalliseen kohtaan (P.safe: lattialla/maassa, ei seinän
     sisällä eikä laatikon päällä); jos sellaista ei ole tässä tilassa, ulottuvuuden sisäänkäynnille tai aloituspaikalle. */
  if(items.length){let gx=P.pos.x,gz=P.pos.z,y=P.inDun?DUN.y:terrainH(gx,gz),dim=curDim();
    if(cause.k==='void'){const S=P.safe&&P.safe.dim===dim?P.safe:null;if(S){gx=S.x;gz=S.z;y=S.y;}else if(P.inDun&&P.realm&&typeof ensureRealm==='function'){const R=ensureRealm(P.realm);gx=R.entry.x+.6;gz=R.entry.z;y=DUN.y;}else{gx=LOC.spawn.x;gz=LOC.spawn.z;y=terrainH(gx,gz);dim='world';}}
    else if(!P.inDun&&y<.2){const sp=shorePoint(gx,gz);if(sp){gx=sp.x;gz=sp.z;y=sp.y;}}
    makeGrave({x:gx,y,z:gz,items,dim,hid:true});P.graveAt={x:gx,z:gz,dim};if(typeof netGraveMine==='function')netGraveMine(graves[graves.length-1]);}else P.graveAt=null;   /* v4.51 moninpeli: kasa yhteiseen maailmaan (netchar.js) */
  startPlayerDeath(cause.k);   // v1.37 / v2.73: kaatuminen (effects.js)
  if(typeof netDeathNote==='function')netDeathNote(cause);   /* v4.58 moninpeli: kaatuminen ja syy muiden chattiin (netpvp.js) */
  const bk=P.bossKill,bTip=bk&&bk.mp&&typeof ncoMercyTxt==='function'?ncoMercyTxt(bk):bk&&bk.c>=BOSS_TIP_MIN?(bk.c>=bk.mn?`<b>${bk.n} on voittanut sinut ${bk.c} kertaa.</b> Se ei enää palauta terveyttään – jatka siitä, mihin jäit!`:`<b>${bk.n} kaatoi sinut (${bk.c}/${bk.mn}).</b> Jos kaadut sille ${bk.mn} kertaa, se ei enää palauta terveyttään.`):'';
  P.bossKill=null;P.deathCause=null;P.voidDeath=false;
  closeAllForDeath();setTimeout(()=>{closeAllForDeath();if(!P.dead)return;state='dead';releaseLock();try{if(typeof NET!=='undefined'&&NET.mode==='guest'){if(typeof ncSave==='function')ncSave(true);}else saveGame(true);}catch(e){}   /* v4.64 heti kuollessa tallennus herätyspaikkaan */deathScreen(cause,bTip,items.length>0);$('#deadS').hidden=false;$('#hud').hidden=true;},wd?3800:cause.k==='void'?1700:3200);   // v2.18 vedessä vajoaminen; v2.73 kaatuminen ja kamera ehtivät näkyä
}
/* v2.73 KUOLINSYY: tyhjyys, tuli, kaatuva puu, putoaminen, viimeksi osunut olento (≤ 4 s, mobHurtP) tai lähin vihamielinen ≤ 12 m (pomojen iskut,
   ammukset), hukkuminen, nälkä, muu. */
function deathCauseOf(wd){
  if(P.voidDeath)return {k:'void'};
  if(P.ashDeath||playTime-(P.lastFire||-99)<1.2)return {k:'fire'};
  if(P.deathCause==='tree')return {k:'tree'};
  if(playTime-(P.fallT??-99)<.3)return {k:'fall'};
  const lm=P.lastMob&&playTime-P.lastMob.t<4?P.lastMob:null;if(lm)return {k:lm.type==='pvp'?'pvp':lm.boss?'boss':'mob',n:lm.n,type:lm.type};   /* v4.50 toinen pelaaja */
  if(wd)return {k:'drown'};
  {let best=null,bd=12*12;for(const m of mobs){if(m.dead||!!m.dun!==!!P.inDun||!(m.def.ai==='hostile'||m.def.ai==='boss'||m.def.ai==='rboss'||m.angry))continue;const d=dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z);if(d<bd){bd=d;best=m;}}
   if(best)return {k:best.def.ai==='boss'||best.def.ai==='rboss'?'boss':'mob',n:best.def.n,type:best.type};}
  if(P.hunger<=0)return {k:'hunger'};
  return {k:'hit'};}
const WEAK_N={blunt:'murskaavat aseet (nuija)',pierce:'pistävät aseet (keihäs, nuolet)',slash:'viiltävät aseet (miekka, kirves)',fire:'tuli (tulinuolet)'};
function mobTip(type){const d=MOBDEF[type];if(!d)return '';const w=d.weak||{},hi=Object.keys(w).filter(k=>w[k]>1&&WEAK_N[k]),lo=Object.keys(w).filter(k=>w[k]<1&&WEAK_N[k]);
  return (hi.length?`${d.n} on heikko: ${hi.map(k=>WEAK_N[k]).join(', ')}. `:'')+(lo.length?`Se kestää hyvin: ${lo.map(k=>WEAK_N[k]).join(', ')}. `:'');}
const DEATH_INFO={
  mob:{t:'Kaaduit taistelussa',c:o=>`${o.n} kaatoi sinut.`,tip:o=>`${mobTip(o.type)}Torju iskut kilvellä (hiiren oikea), peräänny ajoissa, kun terveys vähenee, ja syö ennen taistelua – parempi panssari vähentää vahinkoa paljon.`},
  boss:{t:'Kaaduit taistelussa',c:o=>`${o.n} oli tällä kertaa vahvempi.`,tip:o=>`${mobTip(o.type)}Opettele iskujen ajoitus: väistä isoja lyöntejä sivuun ja torju pienet. Ota mukaan ruokaa ja parannusjuomia, ja käytä parasta varustusta.`},
  pvp:{t:'Kaaduit kaksintaistelussa',c:o=>`${o.n} kaatoi sinut.`,tip:()=>'Torju kilvellä (hiiren oikea) ja peräänny ajoissa. Peliin tullessa ja herätessä olet 2 s suojassa muilta pelaajilta.'},
  drown:{t:'Hukuit',c:'Happi loppui veden alla.',tip:()=>'Syvässä vedessä paina välilyöntiä – jokainen veto nostaa pintaan, mutta kuluttaa kestävyyttä. Veden alla terveys alkaa laskea sekunnin kuluttua. Ui rantaan ennen kuin kestävyys loppuu.'},
  fire:{t:'Paloit',c:'Liekit nielaisivat sinut.',tip:()=>'Kun sytyt, juokse veteen tai sateeseen – ne sammuttavat liekit heti. Älä seiso nuotion päällä, ja pidä etäisyyttä palaviin olentoihin.'},
  fall:{t:'Putosit',c:'Putosit liian korkealta.',tip:()=>'Yli noin 11 metrin pudotus satuttaa, ja mitä korkeammalta putoat, sitä enemmän. Laskeudu rinteitä tai tikkaita pitkin – veteen putoaminen ei satuta.'},
  tree:{t:'Puu kaatui päällesi',c:'Kaatuva runko osui suoraan sinuun.',tip:()=>'Kun puu alkaa narista ja kallistua, astu nopeasti sivuun – älä jää sen kaatumissuuntaan. Myös myrskytuuli ja pedot voivat kaataa puita.'},
  hunger:{t:'Nälkä vei voimasi',c:'Kylläisyys loppui, ja terveys hupeni vähitellen.',tip:()=>'Syö ajoissa: marjat ja sienet auttavat hetken, kypsennetty liha ja varras pitkään. Kylläisyys näkyy terveyden alla – syö, ennen kuin se loppuu.'},
  void:{t:'Katosit tyhjyyteen',c:'Putosit maailman reunan yli pimeyteen.',tip:()=>'Tyhjyys nielee kaiken, mikä sinne putoaa – tavarasi kuitenkin jäivät hautakasaan kohtaan, jossa seisoit viimeksi tukevasti. Jos huomaat jääväsi seinän sisään, peräänny samaa reittiä takaisin.'},
  hit:{t:'Kaaduit',c:'Vammat kävivät liian raskaiksi.',tip:()=>'Torju kilvellä (hiiren oikea) ja pidä terveys yllä syömällä. Lepää tulen ääressä katon alla, niin saat Levännyt-tilan.'}};
/* v2.77 VINKKI VAIN TARVITTAESSA (käyttäjä): kuolinruudussa ei enää vinkkiä joka kerta. Yksi vinkkilaatikko näytetään vain, kun
   (1) tilanteesta ei voisi mitenkään tietää, miten toimia: ensimmäinen kuolema tuleen, tyhjyyteen tai hukkumalla (DT_UNKNOWN, flags.dTip),
   sekä pomon armosääntö (bTip); tai (2) pelaaja on kaatunut samalle asialle (sama syy ja sama olento) DT_STREAK kertaa putkeen (flags.dStreak). */
const DT_UNKNOWN={fire:1,void:1,drown:1},DT_STREAK=3;
function deathTipPick(cause,bTip){const I=DEATH_INFO[cause.k]||DEATH_INFO.hit,key=cause.k+':'+(cause.type||''),S=flags.dStreak&&flags.dStreak.k===key?flags.dStreak:{k:key,n:0};
  S.n++;flags.dStreak=S;flags.dTip=flags.dTip||{};
  if(S.n>=DT_STREAK)return {h:(bTip?bTip+'<br>':'')+I.tip(cause),st:S.n};
  if(DT_UNKNOWN[cause.k]&&!flags.dTip[cause.k]){flags.dTip[cause.k]=1;return {h:(bTip?bTip+'<br>':'')+I.tip(cause)};}
  return bTip?{h:bTip}:null;}
const fmtLife=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} h ${m} min`:m?`${m} min ${s%60} s`:`${s} s`;};
function deathScreen(cause,bTip,hadItems){const I=DEATH_INFO[cause.k]||DEATH_INFO.hit;
  $('#deadT').textContent=I.t;$('#deadC').textContent=typeof I.c==='function'?I.c(cause):I.c;
  const g=P.graveAt;$('#deadG').textContent=!hadItems?'Sinulla ei ollut tavaroita mukana.':cause.k==='void'?'Tavarasi ovat hautakasassa kohdassa, jossa seisoit viimeksi tukevasti. Kasa näkyy kartalla.':cause.k==='drown'?'Tavarasi ovat hautakasassa lähimmällä rannalla. Kasa näkyy kartalla.':'Tavarasi jäivät hautakasaan kuolinpaikalle. Hae ne takaisin – kasa näkyy kartalla.';
  {const tp=deathTipPick(cause,bTip),dt=$('#deadTip'),bx=$('#deadTipBox');if(dt){dt.hidden=!tp;dt.innerHTML=tp?tp.h:'';}if(bx){bx.hidden=!tp;const hd=bx.querySelector('.dtHead');if(hd)hd.textContent=tp&&tp.st?`Vinkki – kaaduit samalla tavalla ${tp.st} kertaa putkeen`:'Vinkki';}}
  const life=playTime-(P.lifeStart??0);$('#deadStats').innerHTML=`<span><b>${fmtLife(life)}</b>elossa</span><span><b>${dayN}</b>päivä</span><span><b>${P.deaths}</b>${P.deaths===1?'kuolema':'kuolemaa'}</span><span><b>${P.kills||0}</b>kaatoa</span>`;}
/* v2.18: lähin rantapiste (maata vähintään 0,5 m vedenpinnan yläpuolella) hautakasalle, kun kuolee vedessä: renkaat 1,5 m välein ulospäin. */
function shorePoint(x,z){for(let r=1.5;r<700;r+=1.5){const n=Math.max(10,Math.round(r*1.2));let best=null,bh=1e9;
    for(let i=0;i<n;i++){const a=i/n*TAU,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,h=terrainH(px,pz);if(h>=.5&&h<bh&&Math.hypot(px,pz)<seaBorder(px,pz)){bh=h;best={x:px,y:h,z:pz};}}
    if(best)return best;}return null;}
// Hautakasa: kivet + pieni valomajakka (läpikuultava pylväs + himmeä pistevalo), joka näkyy lähellä (updateStations).
/* v2.99 käyttäjä: hienompi kuolema-arkku – kivikehä, puuarkku rautavanteineen, riimukivi hehkuvalla riimulla; keskitasosta ylöspäin (SET.detail high)
   majakka kuten pomon saaliissa: kirkas ydin, leveä hehku, maarengas ja nousevat kipinät (graveFx). Matalalla vanha yksinkertainen pylväs. */
const GRAVE_C=0x8fffee;let _graveRune=null;
function makeGrave(g){const m=new THREE.Group(),st=mat(0x6e6c66),st2=mat(0x8a8780);
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.2,r=.72+(i%2)*.08,s=.18+((i*37)%5)*.03,o=bx(s*1.4,s,s*1.2,i%3?st:st2,Math.sin(a)*r,s/2-.02,Math.cos(a)*r);o.rotation.y=a*1.7;m.add(o);}
  const ch=makeChest('wood',.82,.56,.56);ch.rotation.y=.12;ch.position.y=.02;m.add(ch);
  const ir=mat(0x3d3a36,{metalness:.5,roughness:.6});for(const x of [-.27,.27])m.add(bx(.05,.6,.6,ir,x,.3,0));
  const hs=bx(.52,1.15,.18,st2,0,.57,-.62);hs.rotation.x=-.06;m.add(hs);
  if(!_graveRune)_graveRune=new THREE.MeshBasicMaterial({color:GRAVE_C,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
  // v3.22 käyttäjä: ristin alla ollut irrallinen vino viiva pois – siisti risti, kiinni kiven pinnassa (kiven kallistuksen mukana)
  for(const [w,h,x,y] of [[.05,.56,0,.72],[.26,.045,0,.88]]){const r=new THREE.Mesh(new THREE.PlaneGeometry(w,h),_graveRune);r.position.set(x,y-.57,.092);hs.add(r);}
  const fancy=SET.detail==='high'&&+SET.mist>=1;g.fancy=fancy;   // Medium+ ja ylempänä
  if(fancy){const H=14,add=o=>new THREE.MeshBasicMaterial({color:GRAVE_C,map:beaconTex(),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
    const bg=new THREE.Group(),core=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,H,12,1,true),add(.9)),outer=new THREE.Mesh(new THREE.CylinderGeometry(.32,.2,H,20,1,true),add(.3));core.position.y=outer.position.y=H/2+.3;
    const ring=new THREE.Mesh(new THREE.RingGeometry(.5,.95,40),new THREE.MeshBasicMaterial({color:GRAVE_C,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;
    bg.add(core,outer,ring);bg.renderOrder=5;m.add(bg);g.beam=bg;g.bfx={core,outer,ring};}
  else{const bm=new THREE.MeshBasicMaterial({color:GRAVE_C,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.06,.3,8,8,1,true),bm);beam.position.y=4.4;m.add(beam);g.beam=beam;}
  g.beam.visible=false;g.bk=0;   /* v4.34 majakka häivyttää esiin (ai.js) */g.dim=g.dim||curDim();m.position.set(g.x,g.y,g.z);m.visible=!g.hid;scene.add(m);g.mesh=m;g.light={x:g.x,y:g.y+1.4,z:g.z,c:0x8fffee,i:1.1,dun:g.dim!=='world',on:()=>!g.hid&&(g.dim||'world')===curDim()};   /* v2.73 hid: ei näy kuolinkamerassa */lightSources.push(g.light);graves.push(g);}
// v2.99 majakan sykkivä hehku ja kipinät (ai.js updateStations)
const GRAVE_BEAM_R=50;   // v4.34 majakan näkyvyysmatka (ai.js updateStations, häivytys BEAM_FADE_D state.js)
function graveFx(g,dt,k){k=k??1;const B=g.bfx;if(!B){g.beam.material.opacity=(.28+Math.sin(playTime*3)*.1)*k;return;}const p=(.8+.2*Math.sin(playTime*3.2+g.x))*k;B.core.material.opacity=.9*p;B.outer.material.opacity=.3*p;B.ring.material.opacity=.42*p;B.ring.scale.setScalar(.92+.18*Math.sin(playTime*2));
  if(Math.random()<dt*5*k)burst(g.x+(Math.random()-.5)*.5,g.y+.4+Math.random()*1.4,g.z+(Math.random()-.5)*.5,GRAVE_C,1,.8);}
function graveVanish(g){const m=g.mesh;removeGrave(g,true);let t=0;burst(g.x,g.y+.4,g.z,0x6a5a44,18,4);sfx('crumble',.8,.6);
  fx.push({obj:m,t:0,update:(f,dt)=>{t+=dt;m.position.y=g.y-t*.9;m.rotation.z=Math.sin(t*9)*.05*(1-t/1.6);if(Math.random()<dt*14)burst(g.x+(Math.random()-.5),g.y+.1,g.z+(Math.random()-.5),0x5a4a36,2,2);return t>1.6;}});}
function removeGrave(g,keepMesh){if(!keepMesh)scene.remove(g.mesh);const i=graves.indexOf(g);if(i>=0)graves.splice(i,1);const j=lightSources.indexOf(g.light);if(j>=0)lightSources.splice(j,1);}
// v0.80: kuollessa kaikki valikot (reppu, kartta, arkku, DEV, päävalikko, asetukset, näppäinikkuna) suljetaan – vain kuoleman ruutu jää.
function closeAllForDeath(){if(openPanel)closePanels(false,true);if(state==='paused'||state==='ui')state='play';for(const id of ['#menu','#settings','#keyDlg'])if($(id))$(id).hidden=true;mouseL=mouseR=false;P.drawing=false;}
function respawn(){if(!P.dead||state!=='dead')return;if(typeof deathDimReset==='function')deathDimReset();endPlayerDeath();gearUnlock();   /* v3.08 ruumis kloonataan ensin varusteineen */for(const g of graves)if(g.hid){g.hid=false;if(g.mesh)g.mesh.visible=true;}P.lifeStart=playTime;P.voidT=0;P.lastMob=null;   /* v2.73 */
  $('#deadS').hidden=true;$('#hud').hidden=false;P.dead=false;P.kbx=P.kbz=0;P.underT=P.drownT=0;P.swim=P.subm=false;P.hp=maxHp()*.6;P.stam=maxStam();P.hunger=Math.max(P.hunger,40);P.buffs={};P.wetT=0;
  if(P.inDun){P.inDun=false;P.realm=null;for(const m of [...mobs])if(m.dun)mobRemove(m);}
  {const q=respawnPos();P.pos.set(q.x,q.y,q.z);}
  /* v1.78: herätessä läheiset viholliset (≤ 35 m) katoavat savuna, jottei pelaaja kuole heti uudelleen. Pomot, vartijat ja
     ulottuvuuksien viholliset jäävät; eläimet jäävät, paitsi suuttunut neutraali. v4.48 moninpelin vieras: isäntä siivoaa (netRespawnG → respawnClear). */
  if(!(typeof netRespawnG==='function'&&netRespawnG(P.pos.x,P.pos.z)))respawnClear(P.pos.x,P.pos.z);
  fig.g.rotation.x=0;P.vy=0;state='play';requestLock();wakeStart(wakeRespBed());   /* v4.85 silmät aukeavat ja hahmo nousee makuulta (gestures.js) */ntEvent();msg('Heräät uudelleen. Hae tavarasi hautakasasta.');{const bk=P.bossKill;if(bk&&!bk.mp&&bk.c===bk.mn)msgA(`${bk.n} on uupunut – ei enää parane (${bk.c} kaatumista).`,'warn');}   // v2.55 armon ilmoitus
}
/* v4.64 käyttäjä 17.12.: herätyspaikka (oma sänky tai aloituspiste) yhdestä paikasta. Sääntö voimaan heti kuollessa: kuolinruudun aikana tallennus
   kirjoittaa pelaajan tähän paikkaan herätyksen arvoin (save.js serialize, DEATH_SAVE), joten sivun sulkeminen kuolleena ei palauta kuolinpaikkaa eikä kuolemaa edeltävää tallennusta. */
function respawnPos(){const bed=pieces.find(p=>p.t==='sanky'&&P.spawn&&p.x===P.spawn.x&&p.z===P.spawn.z);
  return bed?{x:bed.x+1.3,y:groundAt(bed.x+1.3,bed.z,.3,bed.y+2),z:bed.z}:{x:LOC.spawn.x,y:terrainH(LOC.spawn.x,LOC.spawn.z),z:LOC.spawn.z};}
/* v4.48 herätyksen siivous omana funktionaan: moninpelissä isäntä siivoaa myös vieraan heräämispaikan (netmobs.js 'rsp') */
function respawnClear(x,z){let n=0;for(const m of [...mobs]){if(m.dead||m.dun||m.guard||m===boss)continue;const ai=m.def.ai;if(ai==='boss'||ai==='rboss'||ai==='flee'||(ai==='neutral'&&!m.angry))continue;   // suuttunut neutraali (esim. karhu) katoaa myös
    if(dist2(m.pos.x,m.pos.z,x,z)<35*35){if(typeof smokePuff==='function')for(let k=0;k<3;k++)smokePuff(m.pos.x,m.pos.y+.6+k*.4,m.pos.z,1.2,.35);mobRemove(m);n++;}}
  if(n)P.respawnCleared=n;return n;}
/* v2.79 ENSIMMÄINEN UNI (käyttäjä: pelaajalle vihje Kalmanummesta ja Hautakummusta jo alussa): ensimmäisen sängyssä nukutun yön jälkeen
   (bump('nights') → saavutus Hyvät yöunet) pelaaja näkee unen, joka kertoo nummen ja Hautakummun suunnan nukkumapaikasta (ei kiinteitä
   ilmansuuntia, dirIn) ja merkitsee Hautakummun karttaan. Kerran per maailma (flags.dream). */
function dreamHint(){if(P.dead)return;const mx=MAP.moor[0]*WS,mz=MAP.moor[1]*WS,a=Math.atan2(mx-P.pos.x,-(mz-P.pos.z)),md=DIRS_IN[((Math.round(a/(Math.PI/4))%8)+8)%8];
  const B=LOC.barrow,near=Math.hypot(B.x-mx,B.z-mz)<90,bd=dirIn('barrow',P.pos);
  showLore('Outo uni',`Näit unta harmaasta nummesta kaukana ${md}. Usva lepäsi kivien yllä, ja kalmot kulkivat siellä yön pimeydessä – Kalmanummi. `+
    (near?`Nummen laidalla kohosi vanha Hautakumpu, ${bd}. `:`Unessa näit myös vanhan Hautakummun, ${bd}. `)+
    `Sen syvyyksissä ylimys kantaa sinettiä, jota Routaportti odottaa. Herätessäsi tiedät: sinne ei mennä ilman kunnon asetta, soihtua ja ruokaa.`);
  if(!flags.disc.barrow){flags.disc.barrow=1;setTimeout(()=>msg(`${LOC.barrow.name} merkittiin karttaan.`,'loot'),900);}}
/* v3.89 ISTUMINEN (käyttäjä): tuoli ja penkit. E istuu: hahmo liukuu istuimelle 0,45 s (SIT_T), kääntyy istuimen suuntaan, polvet koukkuun ja
   kädet reisille. E, liike tai hyppy nostaa heti seisomaan istuimen viereen vapaalle paikalle: ensin sille puolelle, jolta istuttiin (P.sit.fx/fz),
   sitten eteen, taakse ja sivuille (sitFree: maa samalla tasolla ±0,6 m, ei törmäystä). Penkillä kaksi paikkaa (sp), lähin valitaan.
   back = selkänoja (istuin katsoo +z:aan); ilman selkänojaa istutaan sille puolelle, jolla pelaaja on. Fysiikka ennallaan: paikka lukitaan
   törmäysten jälkeen (sitHold). */
const SEATS={tuoli:{h:.47,sp:[0],back:1},puupenkki:{h:.48,sp:[-.4,.4]},selkapenkki:{h:.5,sp:[-.4,.4],back:1},leiripenkki:{h:.57,sp:[-.4,.4]}},SIT_T=.45;   // v3.94 leiripenkki = hylätyn leirin hirsi (story.js c.bench.seat, oma korkeus sh)
const sitW=(p,lx,lz)=>{const a=p.rot*Math.PI/4;return{x:p.x+lx*Math.cos(a)+lz*Math.sin(a),z:p.z-lx*Math.sin(a)+lz*Math.cos(a)};};
function sitStart(p,sp){const S=SEATS[p.t];if(!S||P.sit||P.dead||P.swim)return false;   /* v3.94 sp = katsottu istuinpaikka */
  const a=p.rot*Math.PI/4,dx=P.pos.x-p.x,dz=P.pos.z-p.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);
  let best=S.sp[0];if(sp!==undefined&&S.sp.includes(sp))best=sp;else for(const o of S.sp)if(Math.abs(o-lx)<Math.abs(best-lx))best=o;
  const w=sitW(p,best,0),fwd=S.back||lz>=0?1:-1,yaw=a+(fwd>0?0:Math.PI);
  P.sit={p,x:w.x,z:w.z,y:p.y,h:p.sh||S.h,yaw,fx:P.pos.x,fz:P.pos.z,fy:P.yaw,t:0,lx:best,fwd};P.vel.set(0,0,0);P.vy=0;P.crouch=false;
  plSnd('kaytto','poiminta',{v:.3});return true;}
function sitFree(x,z,y){const g=groundAt(x,z,.38,y);if(Math.abs(g-y)>.6)return false;const hl=[],q={x,z};collideXZ(q,.38,1.8,g,hl);return !hl.length&&Math.hypot(q.x-x,q.z-z)<.01;}
function sitStand(){const S=P.sit;if(!S)return;P.sit=null;P.sitK=0;const p=S.p,a=p.rot*Math.PI/4;
  const fa=Math.atan2(S.fx-S.x,S.fz-S.z),cands=[];
  for(const d of [.75,1,1.3]){cands.push([S.x+Math.sin(fa)*d,S.z+Math.cos(fa)*d]);}
  const loc=[[S.lx,.7*S.fwd],[S.lx,-.7*S.fwd],[S.lx,1.05*S.fwd],[S.lx,-1.05*S.fwd],[S.lx-(SEATS[p.t].sp.length>1?1.25:.75),0],[S.lx+(SEATS[p.t].sp.length>1?1.25:.75),0]];
  for(const [lx,lz] of loc){const w=sitW(p,lx,lz);cands.push([w.x,w.z]);}
  let ok=null;for(const [x,z] of cands)if(sitFree(x,z,S.y)){ok=[x,z];break;}
  if(!ok)ok=[S.fx,S.fz];const g=groundAt(ok[0],ok[1],.38,S.y);P.pos.set(ok[0],g,ok[1]);P.vel.set(0,0,0);P.vy=0;P.onGround=true;
  P.yaw=Math.atan2(ok[0]-S.x,ok[1]-S.z);}
function sitHold(dt){const S=P.sit;if(!S)return;if(!(S.p.camp||pieces.includes(S.p))||P.dead||P.swim){P.sit=null;P.sitK=0;return;}
  S.t+=dt;const k=sstep(0,SIT_T,S.t);P.sitK=k;P.pos.set(S.x,S.y,S.z);P.vel.set(0,0,0);P.vy=0;P.onGround=true;P.kbx=P.kbz=0;P.yaw=lerpAngle(S.fy,S.yaw,k);}
function sleepAt(p){
  P.spawn={x:p.x,z:p.z};msg('Herätyspaikka asetettu.','loot');
  if(!isNight())return;
  bump('slept');
  if(!sheltered(p.x,p.y,p.z)){msg('Sänky tarvitsee katon yläpuolelleen.','warn');return;}
  if(mobs.some(m=>!m.dead&&m.def.ai==='hostile'&&dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)<20*20)){msg('Et voi nukkua, vihollisia on lähellä.','warn');return;}
  if(typeof netSleepTry==='function'&&netSleepTry(p))return;   /* v4.53 moninpeli: sänkyyn odottamaan, yö kuluu kun kaikki nukkuvat (netend.js) */
  const sh=HOME.inside&&!HOME.grey?(HOME.lvl===2?.2:HOME.lvl===1?.1:0):0;   // v2.09: nukkuminen parantaa vain kodin lämmössä (+10 % / +20 %), ei enää täyteen
  fadeTo(()=>{flags.sleptN=nightId();bump('nights');if(!flags.dream){flags.dream=1;setTimeout(dreamHint,3200);}dayT=.23;dayN++;P.buffs.levannyt=420;P.hunger=Math.max(20,P.hunger-15);const h0=P.hp;P.hp=Math.min(maxHp(),P.hp+maxHp()*sh);if(P.hp>h0+.5)setTimeout(()=>msg(`Nukuit ${sh>=.2?'lämpimässä kodissa':'mukavassa lämmössä'}: terveys +${Math.round(P.hp-h0)}.`,'loot'),900);for(const m of [...mobs])if(m.def.ai==='hostile'&&!m.dun)mobRemove(m);const gr=regrowForest();saveGame(true);wakeInBed(p,2);msg(`Päivä ${dayN} alkaa.`+(gr.planted+gr.revived?' Metsä on kasvanut yön aikana.':''));},2000);P.lockT=playTime+2.9;   /* v3.89 käyttäjä: musta ruutu pysyy 2 s, liike lukossa */
}
