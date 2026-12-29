/* Hiidenmaa – ai.js
   Vihollisten tekoäly, pomon hyökkäykset, spawneri, asemien päivitys */
'use strict';

/* ---------------- MOB UPDATE ---------------- */
// v1.33 (lista 3, kohta 14): lyönti lähtee 0,1 s viiveellä (ennen d.wind 0,4–0,8 s paikallaan seisten); lyöntien välissä jäähy d.cd.
const MOB_WIND=.1;
const _hitl=[];
// Tulenarat viholliset: palava nuotio/grilli (7 m), seisova soihtu (5 m) ja pelaajan kädessä oleva soihtu (6 m; ei luolastossa). Lista päivittyy 0,4 s välein.
let fireSrc=[],fireT=0;
function refreshFire(dt){fireT-=dt;if(fireT>0)return;fireT=.4;fireSrc.length=0;
  for(const p of pieces){if(isFirePiece(p.t)&&fireLit(p))fireSrc.push({x:p.x,z:p.z,r:7});else if(isTorch(p.t)&&p.data.burn>0)fireSrc.push({x:p.x,z:p.z,r:5});}
  if(torchLit()&&!P.inDun)fireSrc.push({x:P.pos.x,z:P.pos.z,r:6,torch:1});
  if(typeof netTorches==='function')netTorches(fireSrc);}   /* v4.48 vieraiden soihdut pelottavat olentoja (isäntä) */
// Lähin avaus (ovi tai ikkuna), jonka mobi voi hajottaa päästäkseen pelaajan luo.
function nearestOpening(m){let best=null,bd=1e9;for(const p of pieces){const b=bt(p.t);if((b!=='ovi'&&b!=='ikkunaseina')||PIECES[p.t].mobProof||(b==='ovi'&&p.data.open))continue;
  const d=dist2(p.x,p.z,m.pos.x,m.pos.z);if(d<bd&&d<35*35&&dist2(p.x,p.z,TP.pos.x,TP.pos.z)<28*28){bd=d;best=p;}}return best;}
/* v2.08 PIIRITYS: MOB_MEM = muistiaika (s) viimeisestä kerrasta kun vihollinen näki pelaajan tai osui/sai osuman. siegeTarget: pelaajan lähellä
   (14 m) olevista osista – suljettu ovi, jos sen kestävyys on pienempi kuin lähimmän seinän (seinä, aukko-/lasi-ikkuna, terva-/kiviseinä), muuten lähin
   seinä (lasi ei ole erikoisasemassa). packAlert: saman lajin viholliset 20 m säteellä liittyvät jahtiin/piiritykseen. */
const MOB_MEM=30,SIEGE_WALLS=new Set(['seina','tervasseina','kiviseina','ikkunaseina']);
function mobKnows(m){return playTime-(m.seenT??-99)<MOB_MEM;}
// v2.99 käyttäjä: jahti loppuu 40 % nopeammin, kun pelaajaa ei enää näe (seinien takana, talossa): CHASE_MEM = 0,6 × MOB_MEM
const CHASE_MEM=MOB_MEM*.6;function chaseKnows(m){return playTime-(m.seenT??-99)<CHASE_MEM;}
// v2.63 arkkukivilinnake: kun muuri on pelaajan ja olennon välissä (toinen sisällä, toinen ulkona) eikä näköyhteyttä ole, olento muistaa
// pelaajan vain FORT_MEM s (sitten luopuu). Muuri estää näkemisen (collision.js lw).
const FORT_MEM=3,FORT_IN=5.1;
function fortIn(x,z){for(const k in FORT){const L=LOC[k];if(L&&dist2(x,z,L.x,L.z)<FORT_IN*FORT_IN)return k;}return null;}
function fortLost(m){if(m.los||m.dun||TP.inDun)return false;const a=fortIn(m.pos.x,m.pos.z),b=fortIn(TP.pos.x,TP.pos.z);return a!==b&&playTime-(m.seenT??-99)>FORT_MEM;}
function siegeTarget(m){let door=null,dd=1e9,wall=null,wd=1e9;
  for(const p of pieces){const def=PIECES[p.t],b=bt(p.t);if(def.mobProof||def.snap!=='wall')continue;if(dist2(p.x,p.z,TP.pos.x,TP.pos.z)>14*14)continue;const d=dist2(p.x,p.z,m.pos.x,m.pos.z);if(d>40*40||Math.abs(p.y-m.pos.y)>1.6)continue;
    if(b==='ovi'){if(p.data.open)continue;if(d<dd){dd=d;door=p;}}else if(SIEGE_WALLS.has(b)&&d<wd){wd=d;wall=p;}}
  if(door&&(!wall||door.hp<wall.hp))return door;return wall||door;}
function packAlert(m){if(m.def.stalk)return;for(const o of mobs){if(o===m||o.dead||o.type!==m.type||!!o.dun!==!!m.dun||o.def.stalk)continue;if(dist2(o.pos.x,o.pos.z,m.pos.x,m.pos.z)>20*20)continue;
    o.seenT=Math.max(o.seenT??-99,m.seenT??playTime);o.alertT=playTime;o.lastPX=TP.pos.x;o.lastPZ=TP.pos.z;   /* v4.65 lauma saa hälyttäjän havainnon, ei uutta (muuten piiritys ei loppuisi) */if(o.def.ai==='neutral')o.angry=true;else if(o.def.ai!=='hostile')continue;if(o.state!=='chase'){o.state='chase';o.forgetT=0;}}}
/* v4.48 Online vaihe 3: TP = kohdepelaaja, jota juuri päivittyvä olento seuraa. Yksinpelissä aina P (sama olio → täsmälleen ennallaan).
   Moninpelin isännällä netMobTgt valitsee lähimmän pelaajan samasta tilasta (netmobs.js; vieraan kohde = sijaintiproksi, jolla samat kentät kuin P:llä:
   pos, vel, crouch, running, dead, spawnProt, inTent, inDun, uncrouchT, zone, hp). Mob-tekoäly lukee pelaajan tiedot aina TP:stä, ei P:stä.
   Näkyvyys (sumu) ja äänet ovat oman näkymän asioita → niissä P. Vieraalla olennot ovat isännän nukkeja (netMobDolls). */
let TP=P;
function tpMaxHp(){return TP===P?maxHp():TP.mhp||100;}
function tpMeat(){return TP===P?(invCount('liha')+invCount('pienliha')+invCount('suurliha'))>0:!!TP.meat;}
function tpArmedW(){return TP===P?curWeapon():{cat:TP.wcat||''};}
function tpUnseen(){return TP===P?devOn('unseen'):!!TP.unseen;}   /* v4.49 DEV Näkymätön kohdepelaajalle */
function tpMsg(t,c){if(TP===P)msg(t,c);else if(typeof netMsgG==='function')netMsgG(TP,t,c);}
function updateMobs(dt){
  if(typeof netMobDolls==='function'&&netMobDolls(dt))return;   /* v4.48 vieras: isännän olennot nukkeina (netmobs.js) */
  refreshFire(dt);mobDespawnTick(dt);   /* v4.65 poistuminen (mobrules.js) */
  const mpT=typeof netMobTgt==='function';
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];HURT_K=m.def.ai==='boss'||m.def.ai==='rboss'?1.2:m.guard?1.8:1;
    if(m.dead){if(m.dunFogHid){m.dunFogHid=0;m.f.g.visible=true;}   /* v4.18 sumurajaus pois kuolinanimaatiolta */if(m.born!==undefined)bornEnd(m);if(m.fireFx||m.fireLight)stopBurn(m);m.deadT+=dt;if(mobDeathAnim(m,dt))mobRemove(m);continue;}   // v1.37 (kohta 23b): lössähtäminen / tuhka, < 10 s
    TP=mpT?netMobTgt(m):P;
    const d=m.def,dx=TP.pos.x-m.pos.x,dz=TP.pos.z-m.pos.z,dist=Math.hypot(dx,dz),dl=TP===P?dist:Math.hypot(P.pos.x-m.pos.x,P.pos.z-m.pos.z);   /* dl = etäisyys omaan näkymään */
    // Piirtoetäisyyden ulkopuolella (sumun takana) mobia ei piirretä eikä animoida
    if(m!==boss&&!m.dun){const far=dl>farVis()+8;if(far!==!m.f.g.visible){m.f.g.visible=!far;}if(far){m.f.g.position.copy(m.pos);}}
    /* v4.18 SUORITUSKYKY: ulottuvuuden olennot (64–160 osaa kukin) piirrettiin 100+ m päästä, vaikka sumu peittää kaiken fog.far-rajalla (28–40 m) –
       yli puolet ulottuvuuden piirtokutsuista. Sama raja kuin maailmassa (+DUN_FOG_PAD). Pomot (rboss) pois: niiden näkyvyys on herätyksen hallinnassa. */
    else if(m.dun&&P.inDun&&d.ai!=='rboss'&&m.born===undefined){const far=dl>scene.fog.far+DUN_FOG_PAD;if(far===m.f.g.visible){m.f.g.visible=!far;if(far)m.dunFogHid=1;else m.dunFogHid=0;}}
    else if(m.dun&&d.ai!=='rboss'&&m.born===undefined&&(m.realm||null)!==(P.realm||null)){if(m.f.g.visible){m.f.g.visible=false;m.dunFogHid=1;}}   /* v4.52 moninpelin isäntä: toisen ulottuvuuden olennot eivät piirry (yksinpelissä ei koskaan) */
    if(m.dun!==TP.inDun){continue;}
    m.flash=Math.max(0,m.flash-dt);for(const mt of m.mats)mt.emissive.setHex(m.flash>0?0x661111:0x000000);
    if(m.born!==undefined&&bornTick(m,dt,dist))continue;   // v2.14 syntyanimaatio (nousee makuulta)
    if(m.type==='emakko'&&!m.dun)famPlan(m,dt,dist);if(m.fam&&famStep(m,dt,dist))continue;   // v2.14 emakon ja porsaiden perhehetket
    if(TG_EAT[m.type]&&!m.dun){if(m.eatT>0){if(eatStep(m,dt,dist))continue;}else eatPlan(m,dt,dist);}   // v2.16 syöminen
    if(drinkOk(m)){if(m.drink){if(drinkStep(m,dt,dist))continue;}else drinkPlan(m,dt,dist);}   // v2.24 juominen
    if(m.burnT>0&&updateBurn(m,dt))continue;
    if(!m.dun&&!m.dead&&sunBurnAI(m,dt))continue;   // v1.50 yöolennot palavat auringossa
    if(!(m.burnT>0)&&!m.dun)for(const s of fireSrc)if(!s.torch&&s.r===7&&dist2(s.x,s.z,m.pos.x,m.pos.z)<.8*.8){igniteMob(m);break;}   // v1.37: nuotioon astuva syttyy
    m.atkCd-=dt;
    // v1.31: tönäisty vihollinen on kyvytön lennon ajan (ei kävele eikä lyö; isku keskeytyy)
    if(d.ai!=='boss'&&d.ai!=='rboss'&&Math.hypot(m.vel.x,m.vel.z)>.5){m.wind=0;moveMob(m,0,0,0,dt);animMob(m,dt);continue;}
    let tx=0,tz=0,spd=0;
    // v1.33 (lista 3, kohta 7): pomo, johon ei ole osuttu minuuttiin, paranee täyteen noin 10 sekunnissa.
    // v1.39 (lista 4, kohta 19): Aarnihirviö 1,7 min jälkeen hitaasti (1 %/s)
    if((d.ai==='boss'||d.ai==='rboss')&&m.hp<m.maxHp&&!bossTired(m.type)){   // v1.81: 3 kuolemaa samalle pomolle → ei enää parane
     const ar=m.type==='aarnihirvio';if(playTime-m.lastHit>(ar?102:m.type==='vartija'?VARTIJA_REGEN_T:60))m.hp=Math.min(m.maxHp,m.hp+m.maxHp*(ar?.01:.1)*dt);}   // v2.55 Kalmanvartija 30 s
    if(m.f.fx)m.f.fx(dt,m);   // v1.93: pomomallin elävät osat (Ultralla silmäliekit ja leijuvat palat, bossmodels.js)
    if(d.ai==='boss'||d.ai==='rboss')bossTrample(m,dt);   // v1.99: pomo murskaa alleen jäävät rakennelmat ja puut
    if(d.ai==='boss'){bossAI(m,dt,dx,dz,dist);continue;}
    if(d.ai==='rboss'){realmBossAI(m,dt,dx,dz,dist);continue;}
    const night=isNight()&&!TP.inDun;
    const calm=dayCalm(m);if(!TP.dead)dayCalmTick(m);   /* v4.65 sudet rauhallisia päivällä (mobrules.js) */
    const hostile=d.ai==='hostile'&&!calm||(d.ai==='neutral'&&m.angry);
    const aggroR=(d.aggro||12)*(night?1.35:1)*(TP.crouch?.5:1);
    // Näköyhteys (välimuistissa, tarkistus ~5 kertaa sekunnissa): ilman sitä ei aloiteta eikä jatketa jahtia.
    // v2.98 teltassa (TP.inTent) olennot eivät näe pelaajaa kuin aivan vierestä (TENT_SEE), kuten seinien takaa
    m.losT=(m.losT||0)-dt;if(m.losT<=0){m.losT=.2+Math.random()*.1;m.los=dist<45&&!tpUnseen()&&!(TP.inTent&&dist>TENT_SEE)&&mobSees(m);   /* v4.65 ikkunat ja raot umpinaisia */if(m.los&&m.state==='chase'){m.seenT=playTime;m.lastPX=TP.pos.x;m.lastPZ=TP.pos.z;}}   // v2.08: suljettu ovi estää näkemisen (lasi ei)
    // v2.15 DEV Näkymätön: olennot eivät näe eivätkä kuule pelaajaa; jahti ja suuttumus loppuvat, ellei pelaaja ole lyönyt alle 10 s sitten
    if(tpUnseen()&&playTime-(m.pHit??-99)>10){m.los=false;if(m.state==='chase'){m.state='idle';m.siege=null;m.thru=0;m.seenT=-99;m.wind=0;}m.angry=false;if(playTime-m.lastHit<10)m.lastHit=-99;}
    m.noLos=m.state==='chase'&&!m.los?(m.noLos||0)+dt:0;
    // Pelko: tuli ja soihtu ajavat kaikki viholliset ja eläimet pois päin (myös vihaiset). Vartija ja ylimys eivät pelkää.
    if(m.type!=='ylimys'&&!m.guard){let fs=null,fd=1e9;   // v1.39: vartijat eivät pelkää tulta (pomot käsitellään ennen tätä)
     for(const s of fireSrc){if(s.torch&&m.dun)continue;const dd=dist2(s.x,s.z,m.pos.x,m.pos.z);if(dd<s.r*s.r&&dd<fd){fd=dd;fs=s;}}
      if(fs){m.fearT=1;m.siege=null;}}
    if(m.fearT>0){m.fearT-=dt;m.wind=0;m.state='flee';let fx=m.pos.x,fz=m.pos.z,fd=1e9;for(const s of fireSrc){const dd=dist2(s.x,s.z,m.pos.x,m.pos.z);if(dd<fd){fd=dd;fx=s.x;fz=s.z;}}
      moveMob(m,m.pos.x-fx,m.pos.z-fz,d.run,dt);animMob(m,dt);if(m.fearT<=0)m.state='idle';continue;}
    // Vartijat pysyvät paikallaan: jos ne ajautuvat liian kauas (säde guard.r), ne palaavat takaisin ja paranevat.
    // v0.97 (kohta 12): alue ×2. Alueen rajalla vartija ei seuraa pidemmälle vaan jää rajalle seisomaan ja taistelemaan; 1–10 s (arvottu)
    // kuluttua se alkaa palata alueelleen (ja paranee kuten ennen), kunnes huomaa pelaajan taas alueen sisällä.
    let atBorder=false;
    if(m.guard){const gx=m.guard.x-m.pos.x,gz=m.guard.z-m.pos.z,gd=Math.hypot(gx,gz),pIn=dist2(TP.pos.x,TP.pos.z,m.guard.x,m.guard.z)<m.guard.r*m.guard.r;
      // v1.09 (lista 2, kohta 2): paluu kävellen (d.walk, esim. 20 m ≈ 10 s), paranee vain 1 %/s. Paluu keskeytyy, jos pelaaja tulee
      // alle 8 m päähän (myös alueen ulkopuolella) tai näkyy alueen sisällä. Keskeytyksen jälkeen (m.intr) vartija taistelee alueen
      // ulkopuolellakin niin kauan kuin pelaaja on alle 8 m päässä; kun pelaaja on kauempana, arvotaan uusi 1–10 s paluuajastin.
      if(m.ret&&!TP.dead&&!tpUnseen()&&(dist<8||pIn&&m.los&&dist<(d.aggro||12)*1.35)){m.ret=false;m.retT=0;m.intr=gd>m.guard.r;m.state='chase';}
      const engaged=m.intr&&dist<8&&!TP.dead;
      if(!m.ret&&gd>m.guard.r&&!engaged){atBorder=true;if(!(m.retT>0))m.retT=1+Math.random()*9;m.retT-=dt;if(m.retT<=0||TP.dead){m.ret=true;m.retT=0;m.intr=false;}}
      else if(engaged)m.retT=0;
      else if(!m.ret&&gd<m.guard.r*.9){m.retT=0;m.intr=false;}
      if(m.ret){m.state='idle';m.wind=0;if(gd<3)m.ret=false;else{moveMob(m,gx,gz,d.walk||d.run*.5,dt);animMob(m,dt);m.hp=Math.min(m.maxHp,m.hp+m.maxHp*.01*dt);continue;}}}
    const hurt=playTime-m.lastHit<10;
    /* v2.99 käyttäjä: eläin ei jää juoksemaan vesirajaa vasten – rajalla se pysähtyy ja rauhoittuu SHORE_CALM s, sitten kävelee vastakkaiseen
       suuntaan (pois vedestä) 3–5 s. Jahti tai uusi osuma keskeyttää. */
    if((m.shoreT>0||m.shoreW>0)&&m.state!=='chase'&&playTime-m.lastHit>.5){if(m.shoreT>0){m.shoreT-=dt;m.vel.x*=.8;m.vel.z*=.8;if(m.shoreT<=0)m.shoreW=3+Math.random()*2;animMob(m,dt);continue;}
      m.shoreW-=dt;moveMob(m,Math.sin(m.shoreYaw),Math.cos(m.shoreYaw),d.walk||1.5,dt);animMob(m,dt);continue;}
    // Paikallaan oleville vaikeille vihollisille: iskuttomana 30 s → parantuvat hitaasti (1 %/s).
    if(d.regen){if(playTime-m.lastHit>d.regen.after&&m.hp<m.maxHp)m.hp=Math.min(m.maxHp,m.hp+m.maxHp*d.regen.rate*dt);}
    else if((MOB_SKULL[m.type]||0)>=3&&playTime-m.lastHit>30&&m.hp<m.maxHp)m.hp=Math.min(m.maxHp,m.hp+m.maxHp*.01*dt);
    if(d.stalk){if(stalkAI(m,dt,dx,dz,dist,hurt))continue;}
    if(wolfCircle(m,dt,dx,dz,dist))continue;   /* v4.86 sudet kiertävät kiveä (mobrules.js) */
    if(d.temper){if(temperAI(m,dt,dx,dz,dist,hurt,night))continue;}
    else if(m.mom&&!m.mom.dead&&m.state!=='flee'&&dist2(m.pos.x,m.pos.z,m.mom.pos.x,m.mom.pos.z)>16){m.wander={x:m.mom.pos.x+(Math.random()-.5)*3,z:m.mom.pos.z+(Math.random()-.5)*3};m.t=1.5;}  // porsas seuraa emoa
    else if(m.orphan&&m.state!=='flee'){const L=mobs.find(o=>o.orphan===m.orphan&&!o.dead);if(L&&L!==m&&dist2(m.pos.x,m.pos.z,L.pos.x,L.pos.z)>9){m.wander={x:L.pos.x+(Math.random()-.5)*2.5,z:L.pos.z+(Math.random()-.5)*2.5};m.t=1.5;}}   // v2.14: orvot pysyvät laumana (seuraavat ensimmäistä)
    if(calm&&dayWolfLook(m,dt,dx,dz,dist))continue;
    if(d.ai==='flee'){// säikähdysetäisyys: kävely 7 m, juoksu 16 m, ase kädessä ×1.4. Vahingoitettu pelkää 10 s.
      // Kyykyssä (v0.70): paikallaan ei huomata lainkaan; hiipiessä vain 1,5 m (eläin katsoo pelaajaa kohti) tai 0,9 m (selin), jotta
      // hiiviskelyisku ylettyy (aseen ulottuma ~2,3 m). Ennen kyykky = 3,5 m ja alle 4 m aina → eläin pakeni ennen kuin ylettyi lyömään.
      const w=tpArmedW(),armed=(w.cat==='weapon'||w.cat==='bow')&&!TP.crouch,mv=Math.hypot(TP.vel.x,TP.vel.z)>.3,face=(Math.sin(m.yaw)*dx+Math.cos(m.yaw)*dz)/(dist||1)>0;
      const pr=d.per||{};const hid=TP.crouch||playTime-(TP.uncrouchT||-9)<.1||tpUnseen();let sr=hid?0:TP.running?16:7;   /* v1.39 (lista 4, kohta 1): kyykyssä ei huomata lainkaan; noustessa 0,1 s viive */if(armed)sr*=1.4;sr*=pr.scare||1;if(m.orphan)sr*=2;   /* v2.14: emonsa menettäneet porsaat pelkäävät 2× kauempaa */
      // v0.85 luonteet: jänis jähmettyy ensin (ellei pelaaja ole aivan vieressä), kettu jää katsomaan matkan päästä, poro-lauma pakenee yhdessä
      const scared=hurt||(!TP.dead&&dist<sr&&(m.los||TP.crouch||dist<4));
      if(scared){if(m.state!=='flee'&&m.state!=='freeze'){if(pr.freeze&&!hurt&&dist>sr*.45){m.state='freeze';m.frzT=pr.freeze*(.7+Math.random()*.6);}else startFlee(m,dx,dz);}
        else if(m.state==='freeze'&&(hurt||dist<sr*.45))startFlee(m,dx,dz);}
      else if(m.state==='flee'&&dist>(pr.safe||28)*(m.orphan?2:1)&&!m.fly)m.state='idle';
      else if(pr.curious&&m.state!=='flee'&&!TP.dead&&!hid&&dist<26&&m.los)m.state='watch';
      else if(m.state==='watch')m.state='idle';
      if(m.state==='freeze'){m.frzT-=dt;m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(3,dt));if(m.frzT<=0)startFlee(m,dx,dz);moveMob(m,0,0,0,dt);animMob(m,dt);continue;}
      if(m.state==='watch'){m.actSnd='nuuhkiminen';m.actT=playTime;   /* v2.23: nuuhkiminen soi silmukkana niin kauan kuin eläin katsoo sinua (tgTick) */m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(2.5,dt));moveMob(m,0,0,0,dt);animMob(m,dt);continue;}
      if(m.fly){flyMob(m,dt);animMob(m,dt);continue;}}
    else if(hostile&&!TP.dead&&!(TP.spawnProt>0)&&!(m.forgetT>0)&&((m.los&&dist<aggroR)||hurt)&&Math.abs(TP.pos.y-m.pos.y)<6){if(m.state!=='chase'){m.seenT=playTime;m.lastPX=TP.pos.x;m.lastPZ=TP.pos.z;packAlert(m);}m.state='chase';}
    /* v2.08: jahti jatkuu niin kauan kuin vihollinen muistaa pelaajan (MOB_MEM 30 s viimeisestä näkemisestä/osumasta), vaikka näköyhteys katkeaisi
       (esim. pelaaja pakenee taloon) → piiritys. Muistin loputtua rauhoittuu; talon sisällä ollessaan poistuu murtokohdasta ulos (tila 'exit'). */
    else if(m.state==='chase'&&!hurt&&(TP.dead||(!d.stalk&&((dist>aggroR*1.6&&m.los)||!chaseKnows(m)||fortLost(m))))){m.state='idle';m.siege=null;if(fortLost(m))m.seenT=-99;if(!chaseKnows(m)){m.angry=false;m.lastHit=-99;}m.noLos=0;
      if(m.breach&&dist2(m.pos.x,m.pos.z,m.breach.x,m.breach.z)<10*10){const ux=m.breach.x-(m.lastPX??TP.pos.x),uz=m.breach.z-(m.lastPZ??TP.pos.z),ul=Math.hypot(ux,uz)||1;m.exitP={x:m.breach.x+ux/ul*4,z:m.breach.z+uz/ul*4};m.exitT=10;m.state='exit';}m.breach=null;}
    if(m.state==='flee'){// pakosuunta pois pelaajasta satunnaisella poikkeamalla, vaihtuu 1.2–3 s välein
      const zig=d.per&&d.per.zig;m.fleeT=(m.fleeT||0)-dt;if(m.fleeT<=0){m.fleeT=zig?.35+Math.random()*.35:1.2+Math.random()*1.8;m.fleeA=(m.herdA??Math.atan2(-dx,-dz))+(Math.random()-.5)*(zig?2.2:hurt?1.6:.8);m.herdA=null;}
      tx=Math.sin(m.fleeA);tz=Math.cos(m.fleeA);spd=d.run;}
    else if(m.state==='chase'&&m.siege&&!siegeSees(m)){siegeGiveUp(m);}   /* v4.65 ei näköhavaintoa 2 s:iin → seinän hakkaus loppuu */
    else if(m.state==='chase'){
      // v1.90: pelaaja tulee ihan lähelle (alle 3,2 m) → jousikalmo keskeyttää vedon heti ja hakkaa miekalla (tavallinen lähihyökkäys)
      if(m.archer&&dist<=3.2&&m.aimT>0){m.aimT=0;m.atkCd=Math.min(m.atkCd,.25);}
      const ar=m.archer&&dist>3.2&&dist<22&&m.wind<=0?archerAI(m,dt,dx,dz,dist):null;   // v1.42 jousikalmo
      if(ar){if(ar.aim){tx=0;tz=0;}else{tx=dx;tz=dz;}spd=ar.spd;}else{
      if(!m.siege&&!m.thru&&!m.los&&m.noLos>1&&dist<30&&m.wind<=0&&siegeSees(m)&&(m.sgT=(m.sgT||0)-dt)<=0){m.sgT=.5;m.siege=siegeTarget(m);if(m.siege)packAlert(m);}   // v2.08: ei näe (talossa) → piiritys (haku 0,5 s välein)
      if(m.lunge){}   // v2.25 karhun syöksy (bearLunge alla)
      else if(m.wind>0){m.wind-=dt;if(m.wind<=0){tgSnd(m,'huitaisu');if(mobReach(m,dist)<d.range+.25&&!TP.dead&&losClear(m.pos.x,mobEyeY(m),m.pos.z,TP.pos.x,TP.pos.y+1.3,TP.pos.z,true)){const f=(Math.sin(m.yaw)*dx+Math.cos(m.yaw)*dz)/(dist||1);if(f>.5){mobHurtP(m,d.dmg,m.pos.x,m.pos.z);if(d.kb&&!TP.dead){TP.kbx=dx/(dist||1)*d.kb;TP.kbz=dz/(dist||1)*d.kb;TP.vy=Math.max(TP.vy,d.kb*.25);}}}m.atkCd=d.cd;}}
      else if(d.mobile&&m.f.animal&&m.atkCd<=0&&dist>d.range*.85&&dist<d.range+3.2*lungeK(m)&&playTime-(m.lgT??-9)>4&&!m.siege&&losClear(m.pos.x,mobEyeY(m),m.pos.z,TP.pos.x,TP.pos.y+1.3,TP.pos.z,true)){m.lunge={t:0};m.lgT=playTime;}
      else if(mobReach(m,dist)<d.range+.2&&m.atkCd<=0&&losClear(m.pos.x,mobEyeY(m),m.pos.z,TP.pos.x,TP.pos.y+1.3,TP.pos.z,true)){m.wind=MOB_WIND;m.nAk=(m.nAk|0)+1;}   /* v4.48 iskulaskuri (vieraan nukke näyttää iskun) */
      else if(!m.siege&&m.atkCd<=0&&mobReach(m,dist)<d.range+1&&!losClear(m.pos.x,mobEyeY(m),m.pos.z,TP.pos.x,TP.pos.y+1.3,TP.pos.z,true)&&siegeSees(m))m.siege=siegeTarget(m);
      else if(dist>d.range*.8){tx=dx;tz=dz;spd=d.run;}
      // Piiritys: jos seinät estävät tien, mobi menee lähimmälle ovelle tai ikkunalle ja hajottaa sen (2× vahinko).
      if(m.siege&&!pieces.includes(m.siege)){m.breach={x:m.siege.x,z:m.siege.z};m.siege=null;m.thru=1;}   // v2.08: murtokohta muistiin (sisään ja ulos sitä kautta)
      // v2.08: murron jälkeen kulkee aukosta sisään (aukon kohta → 1,5 m sisäpuolelle), kunnes näkee pelaajan
      // vaiheet: 1 = 1,8 m aukon ulkopuolelle (kiertää kulman), 2 = aukkoon, 3 = 1,5 m sisäpuolelle
      if(m.thru&&!m.siege&&m.breach){if(m.los&&m.thru>=2)m.thru=0;else{const lx=(m.lastPX??TP.pos.x)-m.breach.x,lz=(m.lastPZ??TP.pos.z)-m.breach.z,ll=Math.hypot(lx,lz)||1,o=m.thru===1?-1.8:m.thru===2?0:1.5,gx=m.breach.x+lx/ll*o,gz=m.breach.z+lz/ll*o;
        if(Math.hypot(gx-m.pos.x,gz-m.pos.z)<.8)m.thru=m.thru>=3?0:m.thru+1;else if(m.wind<=0){tx=gx-m.pos.x;tz=gz-m.pos.z;spd=d.run;}}}
      if(!m.siege&&m.stuck>(m.thru?1.5:.5)&&m.wind<=0&&siegeSees(m)){m.siege=siegeTarget(m);if(m.siege)m.thru=0;}
      if(m.siege&&m.wind<=0){const sx=m.siege.x-m.pos.x,sz=m.siege.z-m.pos.z,sd=Math.hypot(sx,sz);
        if(sd<1.9){tx=sx;tz=sz;spd=0;if(m.atkCd<=0){damagePiece(m.siege,d.dmg*2,'mob');m.atkCd=d.cd;m.anim=.4;m.wind=0;}}else{tx=sx;tz=sz;spd=d.run;}}
      if(m.wind>0){spd=dist>d.range*.8?d.run:0;tx=dx;tz=dz;}   // v1.33 (kohta 14): kaikki lyövät liikkeestä, ei pysähtymistä
      if(m.lunge){const L=bearLunge(m,dt,dx,dz,dist);tx=L[0];tz=L[1];spd=L[2];}
      if(d.fells&&spd>0)fellAhead(m,dt);}
    }else if(m.state==='exit'){   // v2.08: talosta ulos murtokohdan kautta, sitten normaalisti
      m.siege=null;m.exitT-=dt;const ex=m.exitP.x-m.pos.x,ez=m.exitP.z-m.pos.z;if(Math.hypot(ex,ez)<1||m.exitT<=0){m.state='idle';m.exitP=null;}else{tx=ex;tz=ez;spd=d.walk||d.run*.5;}
    }else{
      m.siege=null;m.t-=dt;if(m.t<=0||!m.wander){m.t=3+Math.random()*5;if(Math.random()<.45){const a=Math.random()*TAU;m.wander={x:m.pos.x+Math.cos(a)*10,z:m.pos.z+Math.sin(a)*10};}else m.wander=null;}
      if(m.wander){tx=m.wander.x-m.pos.x;tz=m.wander.z-m.pos.z;if(Math.hypot(tx,tz)<1)m.wander=null;spd=d.walk;}
    }
    if(atBorder&&spd>0){const ox=m.pos.x-m.guard.x,oz=m.pos.z-m.guard.z;if(tx*ox+tz*oz>0){spd=0;m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(6,dt));}}   // rajalla: ei ulospäin
    moveMob(m,tx,tz,spd,dt);
    animMob(m,dt);
    if(m.archer)archerPose(m,dt);   // v1.88: jousen asento kuten pelaajalla
  }
  HURT_K=1;TP=P;if(mpT&&typeof nmAfterMobs==='function')nmAfterMobs();   /* v4.48 vieraiden osumat viesteinä */
  // separation
  for(let i=0;i<mobs.length;i++)for(let j=i+1;j<mobs.length;j++){const a=mobs[i],b=mobs[j];if(a.dead||b.dead)continue;const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz),r=a.def.r+b.def.r;if(d<r&&d>.001){const k=(r-d)/2/d;a.pos.x-=dx*k;a.pos.z-=dz*k;b.pos.x+=dx*k;b.pos.z+=dz*k;}}
}
// v0.86 joskus vihaiset eläimet. Palauttaa true, jos tämä kehys on käsitelty (esim. pako). Rauhoittuu, kun pelaaja on kaukana
// eikä ole lyönyt 12 s:iin (m.angry=false). Vihaisena tavallinen hostile-jahti (aggro, isku, tönäisy kb).
function temperAI(m,dt,dx,dz,dist,hurt,night){const d=m.def,t=d.temper;
  if(m.angry&&!hurt&&playTime-m.lastHit>12&&dist>(d.aggro||12)*1.3){m.angry=false;m.rolled=0;if(m.state==='chase')m.state='idle';}
  if(m.state==='flee'){if(dist>(d.per&&d.per.safe||28)&&!hurt)m.state='idle';else if(!m.angry)return false;}
  if(m.angry||TP.dead||TP.inDun!==!!m.dun)return false;
  const anger=(txt,lh=6)=>{m.angry=true;m.lastHit=playTime-lh;m.state='chase';m.seenT=playTime;m.lastPX=TP.pos.x;m.lastPZ=TP.pos.z;   /* v2.14: suuttunut tietää pelaajan sijainnin (muuten jahti loppui heti, KORJAUKSET 43) *//* v2.10: tiedostoääni (creTick) korvaa karjaisun → ei kahta päällekkäin */if(TP===P&&!creRes(m.type,'aggro')&&creAngerOk(m))sfx('roar',t==='elk'?.7:t==='sow'?1.1:1.6,.5);if(txt&&playTime-(m.growlT||-99)>20){m.growlT=playTime;tpMsg(txt,'warn');}};   /* v4.48 viesti kohdepelaajalle */
  if(t==='sow'&&playTime-(m.pigScare??-99)<3){anger('Emakko puolustaa porsaitaan!',1);return false;}   // v2.14: oma porsas säikähti pelaajaa → suuttuu missä tahansa porsas onkin
  if(TP.crouch||playTime-(TP.uncrouchT||-9)<.1||tpUnseen())return false;   // v1.39: kyykyssä eläin ei huomaa (v2.15: DEV Näkymätön)
  const see=m.los&&dist<(d.aggro||12);
  if(t==='elk'){if(dist>15)m.rolled=0;if(dist<6&&!m.rolled&&m.los){m.rolled=1;if(Math.random()<.35)anger('Hirvi suuttuu ja ryntää päin!');else startFlee(m,dx,dz);}}
  else if(t==='lynx'){if(night&&TP.hp<tpMaxHp()*.5&&see)anger('Ilves vaanii heikentynyttä saalista!');else if(dist<10&&m.los&&m.state!=='flee')startFlee(m,dx,dz);}
  else if(t==='ahma'){if(see&&tpMeat())anger('Ahma haistaa lihan ja hyökkää!');}
  else if(t==='bear'){if(see&&dist<8)anger('Karhu hyökkää!');else if(m.los&&dist<14&&playTime-(m.growlT||-99)>12){m.growlT=playTime;if(TP===P)sfx('roar',.55,.7);tpMsg('Karhu murisee varoittavasti – pysy kaukana!','warn');m.state='idle';m.wander=null;m.yaw=Math.atan2(dx,dz);}}
  else if(t==='sow'){if(mobs.some(k=>k.mom===m&&!k.dead&&dist2(k.pos.x,k.pos.z,TP.pos.x,TP.pos.z)<49))anger('Emakko puolustaa porsaitaan!');}
  return false;}
// v0.88 harvinaiset pelottavat (def.stalk): huomatessaan pelaajan seuraavat 30–60 s (eivät luovu jahdista näköyhteyden katketessa),
// sitten poistuvat 5 s poispäin ja unohtavat (2 s jonka aikana eivät huomaa). Lyönti poistumisen aikana suututtaa uudelleen.
// Suonäkki nousee maasta 2 s:ssa (rise), Hiidenhirven sarvista nousee usvaa (mist). Palauttaa true, jos kehys käsiteltiin.
function stalkAI(m,dt,dx,dz,dist,hurt){const d=m.def;
  if(m.riseT!==undefined&&m.riseT<2){m.riseT+=dt;const g=terrainH(m.pos.x,m.pos.z);m.pos.y=g-2.4*(1-Math.min(1,m.riseT/2));if(Math.random()<dt*12)burst(m.pos.x,g+.2,m.pos.z,0x3a3020,3,2);m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),dt*2);m.f.g.position.copy(m.pos);m.f.g.rotation.y=m.yaw;return true;}
  if(d.mist&&m.f.g.visible&&Math.random()<dt*8){const h=m.f.head;h.getWorldPosition(_tmpV);emitEmber(_tmpV.x+(Math.random()-.5)*1.4,_tmpV.y+.8+Math.random()*.6,_tmpV.z+(Math.random()-.5)*1.4,'smoke');}
  if(m.forgetT>0)m.forgetT-=dt;
  if(!isNight()&&m.state!=='chase'&&dist>45&&!m.dun&&!m.stoneB){mobRemove(m);return true;}   // aamun tullen katoaa (kun ei jahtaa ja on kaukana)
  if(m.leaveT>0){if(hurt&&playTime-m.lastHit<.2){m.leaveT=0;m.stalkT=30+Math.random()*30;m.state='chase';return false;}
    m.leaveT-=dt;m.state='flee';moveMob(m,-dx,-dz,d.run*.8,dt);animMob(m,dt);if(m.leaveT<=0){m.state='idle';m.forgetT=2;m.wander=null;}return true;}
  if(m.state==='chase'){if(!(m.stalkT>0)){m.stalkT=30+Math.random()*30;if(!m.helloed&&d.hello){m.helloed=1;tpMsg(d.hello,'warn');if(TP===P){sfx('roar',.5,.8);shake(.2);}}}
    m.stalkT-=dt;if(m.stalkT<=0){m.leaveT=5;m.stalkT=0;m.state='flee';}}
  return false;}
const SCARY={aarni:['hiidenkarhu','hiidenhirvi'],forest:['hiidenkarhu','kalmasusi'],moor:['hiidenhirvi','kalmasusi'],tunturi:['kalmasusi'],rakka:['kalmasusi'],suo:['suonakki']};
// Yöllä pieni todennäköisyys (0,8 % / 2,5 s yritys ≈ kerran 5 minuutissa) spawnata pelottava 40–60 m päähän, enintään yksi kerrallaan.
// v1.33 (lista 3, kohta 12): yön pelottava. Kerran yössä (satunnaisena hetkenä) arvotaan – v2.84: 10 %; jos 2 yötä nukkumatta, tulee varmasti. Syntyy 20–30 m päähän ja hyökkää heti, nopeus (4,6 + 8) / 2 × 1,05 ≈ 6,6 m/s.
// Nukkuessa yö ohitetaan, joten silloin ei synny. Yön tunniste nightId(): ilta kuuluu päivään dayN, aamuyö edelliseen.
const SCARY_SPD=6.6,MOUNT_ZONES={mountain:1,tunturi:1,rakka:1};
function nightId(){return dayT>.5?dayN:dayN-1;}
/* v2.84 (käyttäjä) PELOTTAVAT ELÄINVARIANTIT: flags.missN = peräkkäiset yöt ilman unta sängyssä. Jos pelaaja ei ole nukkunut SCARY_MISS 2 yöhön,
   pelottava tulee varmasti seuraavana yönä (laskuri nollautuu, kun se tulee); muuten öisin SCARY_CH 10 % (ennen vuorilla 20 %, valvottu yö 100 %). */
const SCARY_MISS=2,SCARY_CH=.05,SCARY_MISS_CH=.45;   // v4.65 käyttäjä: tuplasti harvemmin (ennen 10 % / 90 %)
function nightRoll(){if(typeof netNightRoll==='function'&&netNightRoll())return;   /* v4.54 moninpeli: uni ja mörkö pelaajittain (netend.js) */
  if(!isNight()){if(flags.nCur!=null){tiredAdd('h',flags.sleptN===flags.nCur);flags.missN=flags.sleptN===flags.nCur?0:Math.min(9,(flags.missN|0)+1);flags.nCur=null;}return;}
  const n=nightId();if(flags.nCur!==n){flags.nCur=n;flags.nRollAt=.15+Math.random()*.6;flags.nRolled=0;tiredNote(P);}
  if(flags.nRolled||P.dead||P.inDun)return;const into=dayT>.5?(dayT-.79)/.42:(dayT+.21)/.42;if(into<flags.nRollAt)return;
  flags.nRolled=1;const ch=(flags.missN|0)>=SCARY_MISS?SCARY_MISS_CH:SCARY_CH;if(Math.random()>=ch)return;
  if(spawnScary(true))flags.missN=0;}
function spawnScary(hunt){if(mobs.some(o=>o.def.stalk&&!o.dead))return false;
  for(let t=0;t<8;t++){const a=Math.random()*TAU,dd=hunt?20+Math.random()*10:40+Math.random()*20;let x=TP.pos.x+Math.sin(a)*dd,z=TP.pos.z+Math.cos(a)*dd;   /* v4.54 TP: moninpelissä nukkumaton pelaaja */const h=terrainH(x,z);if(h<.5)continue;
    const L=SCARY[biomeAt(x,z,h)]||(hunt?['kalmasusi','hiidenhirvi']:null);if(!L||(!hunt||t<4)&&(nearBase(x,z)||nearSite(x,z,40)))continue;const type=L[Math.random()*L.length|0];
    if(type==='suonakki'){nodesNear(x,z,12,_fellN);const pd=_fellN.find(n=>n.type==='lampare');if(pd){x=pd.x;z=pd.z;}}
    const m=spawnMob(type,x,z);if(MOBDEF[type].rise)m.riseT=0;if(MOBDEF[type].howl){if(TP===P)sfx('howl',1,.9);tpMsg('Kaukaa kuuluu kalmea ulvonta…','warn');}
    if(hunt){m.def=Object.assign({},m.def,{run:SCARY_SPD});m.state='chase';m.angry=true;m.lastHit=playTime-5;tpMsg('Jokin lähestyy pimeässä…','warn');}return m;}
  return false;}
/* v1.99: POMO MURSKAA KULKIESSAAN (boss + rboss, 0,2 s välein, ei nukkuessa/herätessä/vajotessa/kuolleena). Kaikki pelaajan rakennusosat, joiden törmäyslaatikko
   osuu pomon ympärille (säde def.r + 0,5 m, korkeus jaloista 0,3 m alta mallin korkeuteen) tuhoutuvat: seinät, aidat (myös mobProof), ovet, lattiat, katot,
   työpisteet, sängyt jne. EI arkkuja eikä tynnyreitä (store – tavarat säilyvät) eikä ulottuvuuksien omia pintoja (ne eivät ole rakennusosia).
   Puut kaatuvat pois päin pomosta (ei aarnipuita). Ilmoitus enintään 4 s välein, ääni ja tärähdys. */
function bossTrample(m,dt){if(m.dead||m.state==='sleep'||m.state==='rise'||m.state==='sink'||m.sinking)return;m.trT=(m.trT||0)-dt;if(m.trT>0)return;m.trT=.2;
  const R=(m.def.r||1)+.5,y0=m.pos.y-.3,y1=m.pos.y+Math.max(2.5,m.barH||(m.def.fh||3)+1);let n=0,stone=false;
  for(const p of pieces.slice()){const def=PIECES[p.t];if(!def||def.store)continue;if(dist2(p.x,p.z,m.pos.x,m.pos.z)>(R+6)*(R+6))continue;
    let hit=false;if(!p.cols||!p.cols.length)hit=dist2(p.x,p.z,m.pos.x,m.pos.z)<R*R&&Math.abs(p.y-m.pos.y)<2;
    else for(const c of p.cols){if(c.minY>y1||c.maxY<y0)continue;const cx=clamp(m.pos.x,c.minX,c.maxX),cz=clamp(m.pos.z,c.minZ,c.maxZ);if(dist2(cx,cz,m.pos.x,m.pos.z)<R*R){hit=true;break;}}
    if(!hit)continue;if(/^kivi/.test(p.t)||def.stone)stone=true;burst(p.x,p.y+1,p.z,stone?0x8f8d86:0x8a5a32,10,4);removePiece(p);n++;}
  if(!m.dun){nodesNear(m.pos.x,m.pos.z,R+3,_fellN);for(const t of _fellN){if(!t.alive||t.def.kind!=='tree'||t.type==='aarnipuu')continue;
    if(dist2(t.x,t.z,m.pos.x,m.pos.z)>(R+t.def.r*t.s)**2)continue;killNode(t);fallTree(t,Math.atan2(t.x-m.pos.x,t.z-m.pos.z),true,m);n++;}}
  if(!n)return;const vol=clamp(1.1-Math.hypot(P.pos.x-m.pos.x,P.pos.z-m.pos.z)/60,.15,1);sfx(stone?'crumble':'woodBreak',.8,vol);if(vol>.3)shake(.25);
  if(playTime-(m.trMsg||-99)>4){m.trMsg=playTime;msg(`${m.def.n} murskaa kaiken tieltään!`,'warn');}}
// v0.87 karhu kaataa jahdatessaan edessään (1,6 m) olevat puut (ei aarnipuita) sivulle tukeiksi, 0,25 s välein.
const _fellN=[];
function fellAhead(m,dt){m.fellT=(m.fellT||0)-dt;if(m.fellT>0)return;m.fellT=.25;for(const dd of [.9,1.8]){const ax=m.pos.x+Math.sin(m.yaw)*dd,az=m.pos.z+Math.cos(m.yaw)*dd;
  nodesNear(ax,az,1.3,_fellN);for(const n of _fellN){if(!n.alive||n.def.kind!=='tree'||n.type==='aarnipuu'&&m.type!=='hiidenkarhu')continue;killNode(n);const side=Math.random()<.5?1:-1;
    fallTree(n,m.yaw+side*(Math.PI/2)*(.6+Math.random()*.4),true,m);sfx('woodBreak',.8,clamp(1.1-Math.hypot(n.x-P.pos.x,n.z-P.pos.z)/50,.15,1));shake(.15);}}}
// v0.85: pakoon lähtö luonteen mukaan. Metso lehahtaa 14–24 m päähän (kaari 2,5–4 m korkealla), lauma (poro) pakenee yhdessä samaan suuntaan.
/* v2.14 EMAKON PERHE. orphanPiglets: emakon kuollessa sen porsaat, jotka seurasivat sitä (alle 30 m), muodostavat orpolauman (m.orphan = lauman
   tunnus): pysyvät yhdessä, pakenevat yhdessä ja pelkäävät pelaajaa 2× kauempaa. Kauas eksyneet porsaat eivät kuulu laumaan.
   Perhehetket (famPlan/famStep): rauhallinen emakko (ei vihainen, pelaaja yli 14 m) aloittaa 12–24 s välein yhteisen hetken porsaiden kanssa:
   nuuhkaisu (porsas tulee emon kylkeen ja nyökyttää, emo laskee kärsänsä sen luo), leikki (kaksi porsasta kiertää emoa hyppien) tai tonkiminen
   (emo tonkii maata, porsaat kerääntyvät viereen tonkimaan). Pelaaja alle 12 m, osuma, pelko tai suuttuminen keskeyttää. */
let ORPH_N=0;
function orphanPiglets(sow){const id=++ORPH_N;for(const k of mobs)if(k.mom===sow&&!k.dead&&dist2(k.pos.x,k.pos.z,sow.pos.x,sow.pos.z)<30*30){k.mom=null;k.orphan=id;if(k.fam)famEnd(k.fam);}}
function famPlan(sow,dt,dist){if(sow.fam||sow.angry||sow.state!=='idle'||dist<14||sow.born!==undefined)return;sow.famT=(sow.famT??(5+Math.random()*7))-dt;if(sow.famT>0)return;sow.famT=12+Math.random()*12;
  const kids=mobs.filter(k=>k.mom===sow&&!k.dead&&k.state==='idle'&&!k.fam&&k.born===undefined&&dist2(k.pos.x,k.pos.z,sow.pos.x,sow.pos.z)<10*10);if(!kids.length)return;
  const r=Math.random(),k=r<.4?'nuzzle':r<.7&&kids.length>1?'play':'root';
  const F={k,t:0,dur:k==='play'?4.5:k==='root'?5:4,sow,kids:k==='nuzzle'?[kids[Math.random()*kids.length|0]]:k==='play'?kids.slice(0,2):kids};sow.fam=F;sow.wander=null;for(const c of F.kids){c.fam=F;c.wander=null;}}
function famEnd(F){F.sow.fam=null;for(const c of F.kids)c.fam=null;}
function famStep(m,dt,dist){const F=m.fam,sow=F.sow;
  if(sow.dead||F.kids.some(c=>c.dead||c.state==='flee'||c.orphan)||sow.angry||sow.state!=='idle'||(dist<12&&!TP.crouch)||playTime-m.lastHit<10||F.t>F.dur){famEnd(F);return false;}
  if(m===sow)F.t+=dt;const t=F.t,i=F.kids.indexOf(m),sp=m.def.walk||1.4;let tx=null,tz=null,spd=sp,face=null,hd=0,hop=0;
  if(m===sow){if(F.k==='nuzzle'){face=F.kids[0];hd=.45*sstep(.8,1.4,t)*(1-sstep(F.dur-.6,F.dur,t));}else if(F.k==='root')hd=(m.f.nk?0:.6)+Math.sin(t*6)*.12;else face=F.kids[0];}
  else if(F.k==='nuzzle'){const a=sow.yaw+Math.PI/2,s=Math.cos(sow.yaw)*(m.pos.x-sow.pos.x)-Math.sin(sow.yaw)*(m.pos.z-sow.pos.z)>0?1:-1;tx=sow.pos.x+Math.sin(sow.yaw)*.45+Math.sin(a)*.8*s;tz=sow.pos.z+Math.cos(sow.yaw)*.45+Math.cos(a)*.8*s;face=sow;hd=.25+Math.sin(t*9)*.22;}
  else if(F.k==='play'){const an=t*2.1+(i?Math.PI*.8:0);tx=sow.pos.x+Math.cos(an)*2.3;tz=sow.pos.z+Math.sin(an)*2.3;spd=(m.def.run||5)*.55;hop=Math.abs(Math.sin(t*11+i))*.12;}
  else{const an=sow.yaw+(i-(F.kids.length-1)/2)*.9;tx=sow.pos.x+Math.sin(an)*1.2;tz=sow.pos.z+Math.cos(an)*1.2;face={pos:{x:sow.pos.x+Math.sin(sow.yaw)*.8,z:sow.pos.z+Math.cos(sow.yaw)*.8}};hd=(m.f.nk?0:.55)+Math.sin(t*7+i)*.15;}
  const fx=v=>v.pos?v.pos:v;let moving=false;
  if(tx!==null){const ex=tx-m.pos.x,ez=tz-m.pos.z;if(ex*ex+ez*ez>.12){moveMob(m,ex,ez,spd,dt);moving=true;}}
  if(!moving){moveMob(m,0,0,0,dt);if(face){const q=fx(face);m.yaw=lerpAngle(m.yaw,Math.atan2(q.x-m.pos.x,q.z-m.pos.z),kExp(4,dt));}}
  if(m===sow&&F.k==='root'){m.actSnd='syominen_tonkiminen';m.actT=playTime;}   // v2.23: tonkiminen silmukkana tonkimisen ajan (tgTick)
  if(F.k==='root'&&!moving)headDown(m);   // v2.24: tonkiessa kärsä maahan asti
  animMob(m,dt);if(!moving||F.k==='nuzzle'&&m===sow)m.f.head.rotation.x+=hd;if(hop)m.f.g.position.y+=hop;return true;}
// v2.16: olennon isku osuu pelaajaan → osumaääni (purema/kynsi/isku), vain jos vahinko meni läpi (ei torjuttu)
function mobHurtP(m,dmg,x,z){dmg*=easyK(m)*tiredK(TP);   /* v4.65 kolme ensimmäistä yötä ja valvominen (mobrules.js) */if(TP!==P&&typeof netHurtG==='function'){netHurtG(TP,m,dmg*HURT_K,x,z);return;}   /* v4.48 kohde on vieras → hurt-viesti (netmobs.js) */const h=P.hp;P.lastMob={n:m.def.n,type:m.type,boss:m.def.ai==='boss'||m.def.ai==='rboss',t:playTime};hurtPlayer(dmg,x,z);   /* v2.73 kuolinsyy */if(P.hp<h||P.dead)tgHit(TG_HIT[m.type]||'isku',P.pos.x,P.pos.y+1.1,P.pos.z,clamp(tgSize(m),.85,1.15));}   // v2.22: osumat/-kansion kategoria
/* v2.16 SYÖMINEN (TG_EAT, audio.js): rauhallinen eläin (ei vihainen, pelaaja yli 12 m, ei osumaa 10 s:iin) pysähtyy 20–50 s välein (55 %) syömään 3–6 s:
   pää alhaalla nyökkien, syömisääni lajin tavan mukaan (laidun, tonkiminen, rouskutus, nakerrus) – v2.23 silmukkana syömisen ajan. Pelaaja lähelle tai osuma keskeyttää. */
function eatPlan(m,dt,dist){if(m.state!=='idle'||m.angry||m.fam||m.drink||m.born!==undefined||(dist<12&&!tpUnseen())||playTime-m.lastHit<10)return;
  m.eatCd=(m.eatCd??(8+Math.random()*20))-dt;if(m.eatCd>0)return;m.eatCd=20+Math.random()*30;if(Math.random()<.55){m.eatT=3+Math.random()*3;m.eatS=.3;m.wander=null;}}
function eatStep(m,dt,dist){if((dist<10&&!TP.crouch&&!tpUnseen())||m.state!=='idle'||m.angry||m.fam||playTime-m.lastHit<1){m.eatT=0;return false;}
  m.eatT-=dt;moveMob(m,0,0,0,dt);headDown(m);animMob(m,dt);m.f.head.rotation.x+=(m.f.nk?0:.65)+Math.sin(playTime*7)*.09;   // v2.24: kaula laskee kuonon maahan
  if(TG_EAT[m.type]){m.actSnd='syominen_'+TG_EAT[m.type];m.actT=playTime;}return true;}   // v2.23: syömisääni silmukkana syömisen ajan (tgTick)
/* v2.24 PÄÄ ALAS (käyttäjä: "pää menee tarpeeksi alas"): headDown(m, vesi) valitsee kaulan kulman mallin taulukosta nkTab (models.js) niin, että kuonon
   kärki ylettyy maahan kuonon kohdalla (tai veden pintaan juodessa). Kutsutaan joka ruutu syödessä, tonkiessa ja juodessa; animMob laskee kaulan
   pehmeästi (m.hdK) ja nostaa sen takaisin 0,25 s:n kuluttua viimeisestä kutsusta. */
function nkPick(T,yl){for(const r of T)if(r[1]<=yl)return r;return null;}
function headDown(m,wat){const f=m.f;if(!f||!f.nkTab)return;const sc=f.g.scale.y||1,T=f.nkTab,end=T[T.length-1];
  let r=nkPick(T,(terrainH(m.pos.x,m.pos.z)-m.pos.y)/sc+.03)||end;
  for(let i=0;i<2;i++){const d=r[2]*sc,x=m.pos.x+Math.sin(m.yaw)*d,z=m.pos.z+Math.cos(m.yaw)*d;let gy=terrainH(x,z);if(wat)gy=Math.max(gy,water.position.y);r=nkPick(T,(gy-m.pos.y)/sc+(wat?.01:.03))||end;}
  m.hdA=r[0];m.hdT=playTime;}
/* v2.24 JUOMINEN (käyttäjä): rauhallinen eläin (makeAnimal-malli, ei pomo eikä vaaniva hirviö, ei emoa seuraava porsas) lähtee harvoin juomaan, jos
   lähellä (alle 28 m) on vettä: 70–160 s välein 50 %:n todennäköisyydellä. drinkSpot etsii 16 suunnasta lähimmän rannan ja seisomapaikan kaulan
   ulottuman päähän (kuivalle, ei liian korkealle törmälle). Eläin kävelee sinne, kääntyy veteen päin, laskee kuonon veden pintaan ja juo 4–8 s
   (kielen latkinta = pieni nyökytys; ääni `juominen` silmukkana, jos käyttäjä tuo sen). Pelaaja lähelle (alle 10 m, ellei kyykyssä), osuma,
   pelko tai jumiin jääminen keskeyttää. */
function drinkOk(m){const a=m.def.ai;return !m.dun&&m.f&&!!m.f.nkTab&&!m.def.stalk&&(a==='flee'||a==='neutral'||a==='hostile')&&!(m.mom&&!m.mom.dead);}
function drinkSpot(m){const f=m.f,sc=f.g.scale.y||1,wy=water.position.y,a0=Math.random()*TAU;let best=null;
  for(let i=0;i<16;i++){const a=a0+i*TAU/16,sx=Math.sin(a),sz=Math.cos(a);
    for(let r=.5;r<=28;r+=.5){const x=m.pos.x+sx*r,z=m.pos.z+sz*r,h=terrainH(x,z);if(wy-h<=.03)continue;
      if(best&&r>=best.r)break;
      const lo=nkPick(f.nkTab,0)||f.nkTab[f.nkTab.length-1],reach=lo[2]*sc*.85,rs=Math.max(0,r-reach),stx=m.pos.x+sx*rs,stz=m.pos.z+sz*rs,sh=terrainH(stx,stz);
      if(wy-sh>.1||!nkPick(f.nkTab,(wy-sh)/sc+.01)||pointBlocked(stx,sh+.6,stz,false,true))break;
      best={r,x:stx,z:stz,fx:x,fz:z};break;}}
  return best;}
function drinkPlan(m,dt,dist){if(m.state!=='idle'||m.angry||m.fam||m.eatT>0||m.born!==undefined||(dist<14&&!tpUnseen())||playTime-m.lastHit<15)return;
  m.drCd=(m.drCd??(20+Math.random()*60))-dt;if(m.drCd>0)return;m.drCd=70+Math.random()*90;if(Math.random()>.5)return;
  const S=drinkSpot(m);if(S){m.drink={x:S.x,z:S.z,fx:S.fx,fz:S.fz,k:'go',t:0,dur:4+Math.random()*4,ck:0,lx:m.pos.x,lz:m.pos.z};m.wander=null;}}
function drinkStep(m,dt,dist){const D=m.drink;
  if((dist<10&&!TP.crouch&&!tpUnseen())||m.state!=='idle'||m.angry||m.fam||playTime-m.lastHit<1||(D.t+=dt)>(D.k==='go'?30:D.dur)){m.drink=null;return false;}
  if(D.k==='go'){const ex=D.x-m.pos.x,ez=D.z-m.pos.z;
    if(ex*ex+ez*ez>.3*.3){moveMob(m,ex,ez,m.def.walk||1.4,dt);animMob(m,dt);
      if((D.ck+=dt)>2){if(Math.hypot(m.pos.x-D.lx,m.pos.z-D.lz)<.4){m.drink=null;return false;}D.ck=0;D.lx=m.pos.x;D.lz=m.pos.z;}   // jumissa → luovuta
      return true;}
    D.k='drink';D.t=0;}
  moveMob(m,0,0,0,dt);const ty=Math.atan2(D.fx-m.pos.x,D.fz-m.pos.z);m.yaw=lerpAngle(m.yaw,ty,kExp(3,dt));
  if(Math.abs(lerpAngle(0,ty-m.yaw,1))<.35)headDown(m,1);
  animMob(m,dt);const k=m.hdK||0;m.f.head.rotation.x+=Math.sin(playTime*9)*.05*k;
  if(k>.7){m.actSnd='juominen';m.actT=playTime;}
  return true;}
/* v2.25 KARHUN SYÖKSYISKU (käyttäjä): karhu ja hiidenkarhu (def.mobile) syöksyvät jahdissa, kun pelaaja on 0,85 × ulottuma … ulottuma + 3,2 m
   päässä (enintään 4 s välein): kyyristyy 0,3 s takajalat koukussa ja kääntyy kohti, ponnistaa kahdella takatassulla ja loikkaa 0,36 s
   (kaari 0,6 m, nopeus niin, että päätyy lyöntietäisyydelle, 2–15 m/s), lyö loikan lopussa toisella etukäpälällä (vahinko ×1,15,
   tönäisy, huitaisuääni) ja palautuu 0,3 s. Asento: bearLungePose (animMob). Lähietäisyydellä tavallinen käpälänisku kuten ennen. */
const LUNGE={c:.3,l:.36,r:.3},SHORE_CALM=3;
/* v2.99 käyttäjä: hiidenkarhun loikka 50 % pidemmälle samassa ajassa (HK_LUNGE: aloitusmatka ja nopeuskatto × 1,5) ja se lyö loikassa vain eteensä
   ja alleen (pelaaja edessä f > .4 tai rungon alla). Hiidenkarhu kaataa myös aarnipuut (fellAhead). */
const HK_LUNGE=1.5,lungeK=m=>m.type==='hiidenkarhu'?HK_LUNGE:1;
function bearLunge(m,dt,dx,dz,dist){const L=m.lunge,d=m.def;L.t+=dt;L.at=playTime;/* v3.84 tuoreusleima: asento vain kun loikka päivittyy (lungeLive) */const t=L.t,c=LUNGE.c,lp=c+LUNGE.l;
  if(t<c){m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(10,dt));return[0,0,0];}
  if(t<lp){if(!L.v)L.v=clamp((dist-d.range*.55)/LUNGE.l,2,15*lungeK(m));
    if(!L.hit&&t>=c+LUNGE.l*.72){L.hit=1;tgSnd(m,'huitaisu');
      if(mobReach(m,dist)<d.range+.6&&!TP.dead&&losClear(m.pos.x,mobEyeY(m),m.pos.z,TP.pos.x,TP.pos.y+1.3,TP.pos.z,true)){const f=(Math.sin(m.yaw)*dx+Math.cos(m.yaw)*dz)/(dist||1);
        if(f>.4||dist<(d.r||1)+.5){mobHurtP(m,d.dmg*1.15,m.pos.x,m.pos.z);if(d.kb&&!TP.dead){TP.kbx=dx/(dist||1)*d.kb*1.1;TP.kbz=dz/(dist||1)*d.kb*1.1;TP.vy=Math.max(TP.vy,d.kb*.28);}}}}
    return[dx,dz,dist>d.range*.5?L.v:0];}
  if(t<lp+LUNGE.r)return[0,0,0];
  m.lunge=null;m.atkCd=d.cd*1.4;return[0,0,0];}
/* v3.84 käyttäjä: hiidenkarhu jäi loikka-asentoon ilmaan. Asento piirrettiin aina kun m.lunge oli olemassa, vaikka jokin muu haara
   (tönäisy, auringossa syttyminen, kuolema) ohitti bearLungen → aika jäätyi kaaren keskelle. Nyt asento vain, jos loikka päivittyi
   juuri (LUNGE_LIVE s), muuten loikka päättyy ja asento nollautuu. KORJAUKSET 143. */
const LUNGE_LIVE=.15,lungeLive=m=>!!(m.lunge&&playTime-(m.lunge.at??-9)<LUNGE_LIVE);
// asento: kyyristys (takajalat koukkuun, peräpää alas) → loikka (takajalat ojentuvat taakse, kaari, toinen etukäpälä nousee ja lyö) → palautuminen
function bearLungePose(m,f){const L=m.lunge,t=L.t,c=LUNGE.c,lp=c+LUNGE.l,s=f.s||1,lg=f.legs;let w,y,px,h,hk,f0,f1,k1;
  if(t<c){w=sstep(0,c,t);y=-.14*s;px=-.14;h=-.5;hk=-1.05;f0=-.25;f1=-.25;k1=.3;}
  else if(t<lp){const v=(t-c)/LUNGE.l;w=1;y=-.14*s*(1-sstep(0,.25,v))+Math.sin(Math.PI*v)*.6*s;px=lerp(-.32,.18,v);h=lerp(-.5,1,sstep(0,.3,v));hk=-1.05*(1-sstep(0,.3,v));
    f0=-1.1;f1=v<.72?lerp(-.6,-2.3,sstep(0,.5,v)):lerp(-2.3,.35,sstep(.72,.9,v));k1=v<.72?.2:lerp(.2,.9,sstep(.72,.9,v));}
  else{w=1-sstep(lp,lp+LUNGE.r,t);y=0;px=.18;h=1;hk=0;f0=-1.1;f1=.35;k1=.9;}
  if(f.g.rotation.order!=='YXZ')f.g.rotation.order='YXZ';f.lgPose=1;f.g.position.y+=y*w;f.g.rotation.x=px*w;
  lg[2].rotation.x=lerp(lg[2].rotation.x,h,w);lg[3].rotation.x=lerp(lg[3].rotation.x,h,w);lg[2].userData.knee.rotation.x=lerp(lg[2].userData.knee.rotation.x,hk,w);lg[3].userData.knee.rotation.x=lerp(lg[3].userData.knee.rotation.x,hk,w);
  lg[0].rotation.x=lerp(lg[0].rotation.x,f0,w);lg[1].rotation.x=lerp(lg[1].rotation.x,f1,w);lg[1].userData.knee.rotation.x=lerp(lg[1].userData.knee.rotation.x,k1,w);}
function startFlee(m,dx,dz){m.state='flee';m.fleeT=0;const pr=m.def.per||{};if(m.mom&&!m.mom.dead)m.mom.pigScare=playTime;   /* v2.12: säikähtänyt porsas → emo suuttuu (temperAI) */
  if(pr.fly&&!m.dun&&!m.fly){const a=Math.atan2(-dx,-dz)+(Math.random()-.5)*1.2,d=14+Math.random()*10,x1=m.pos.x+Math.sin(a)*d,z1=m.pos.z+Math.cos(a)*d;
    if(terrainH(x1,z1)>0){m.fly={t:0,dur:d/9,x0:m.pos.x,z0:m.pos.z,y0:m.pos.y,x1,z1,h:2.5+Math.random()*1.5};m.yaw=a;if(!tgSnd(m,'lentoonlahto'))sfx('flap',1,clamp(1.2-Math.hypot(dx,dz)/40,.15,1));   /* v2.16: oma lentoonlähtöääni */}}
  if(m.orphan){const a=Math.atan2(-dx,-dz);for(const o of mobs)if(o!==m&&o.orphan===m.orphan&&!o.dead&&o.state!=='flee'){o.state='flee';o.fleeT=0;o.herdA=a;}}   // v2.14: orpolauma pakenee yhdessä
  if(pr.herd){const a=Math.atan2(-dx,-dz);for(const o of mobs)if(o!==m&&o.type===m.type&&!o.dead&&o.state!=='flee'&&dist2(o.pos.x,o.pos.z,m.pos.x,m.pos.z)<25*25){o.state='flee';o.fleeT=0;o.herdA=a;}}}
function flyMob(m,dt){const F=m.fly;F.t+=dt;const k=Math.min(1,F.t/F.dur);m.pos.x=lerp(F.x0,F.x1,k);m.pos.z=lerp(F.z0,F.z1,k);
  m.pos.y=lerp(F.y0,terrainH(F.x1,F.z1),k)+Math.sin(k*Math.PI)*F.h;m.speedNow=0;if(k>=1){m.fly=null;m.state='idle';m.t=2+Math.random()*3;}}
// Iskun ulottuvuus 3D:ssä: vaakaetäisyys + pystyväli mobin iskukohdasta pelaajan vartaloon (0–1,8 m).
function mobReach(m,dist){const sy=m.pos.y+(m.f.biped?1:.6)*(m.f.s||1),gap=Math.max(0,sy-(TP.pos.y+1.8),TP.pos.y-sy);return Math.hypot(dist,gap);}
// Kaikkien vihollisten ja eläinten liikenopeus × MOB_SPD (−15 %, v0.63)
const MOB_SPD=.85;
// v1.42 (lista 4, kohta 16): jousikalmo ampuu 3–20 m päästä 1 nuolen / 2,5 s (0,6 s tähtäys), vahinko kuin lähi-iskussa; pitää 6–14 m
// etäisyyden (peruuttaa kasvot pelaajaan päin), lähestyy jos ei näe. Alle 2,4 m lyö tavalliseen tapaan.
/* v1.88: jousikalmo ampuu kuten pelaaja. Veto kestää ARCH_DRAW s; sen aikana tähtäys seuraa pelaajan paikkaa VIIVEELLÄ (aikavakio ~0,25 s) ja
   kalmo kääntyy hitaasti (ARCH_TURN rad/s, ylös/alas ARCH_PITCH rad/s). Nuoli lähtee täsmälleen siihen suuntaan, johon jousi osoittaa vapautushetkellä
   (+ pieni hajonta), ei ennakoi liikettä → sivulle väistävä/häilyvä pelaaja jää nuolen ohi. Nuolen fysiikka sama kuin pelaajalla (shootArrow, painovoima
   ARCH_G, tuuli). v1.89: veto 1,9 s (sekunti lisää) ja jousi vasemmassa kädessä, miekka oikeassa – alle 2,4 m kalmo lyö miekalla. Jousen asento (kahva edessä, jänne poskella, nuoli) tulee pelaajan bowAimFig-funktiosta (player.js), ks. archerPose. */
const _arF=new V3(),_arD=new V3(),_arX=new V3(),ARCH_DRAW=1.9,ARCH_SPD=32,ARCH_G=7,ARCH_TURN=1.0,ARCH_PITCH=.9;
function archerAI(m,dt,dx,dz,dist){const d=m.def,los=!tpUnseen()&&losClear(m.pos.x,mobEyeY(m),m.pos.z,TP.pos.x,TP.pos.y+1.3,TP.pos.z,true);
  if(m.aimT>0){
    const k=kExp(4,dt);m.aimX+=(TP.pos.x-m.aimX)*k;m.aimY+=(TP.pos.y+1.15-m.aimY)*k;m.aimZ+=(TP.pos.z-m.aimZ)*k;   // viive: tähtäyspiste seuraa pelaajaa hitaasti
    const ax=m.aimX-m.pos.x,az=m.aimZ-m.pos.z,hd=Math.hypot(ax,az)||1e-4,t=hd/ARCH_SPD,ty=m.aimY-(m.pos.y+1.35)+.5*ARCH_G*t*t;   // painovoimakorjaus nuolen lentoajalle
    const wy=Math.atan2(ax,az),wp=Math.atan2(ty,hd),dy=((wy-m.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;
    m.yaw+=clamp(dy,-ARCH_TURN*dt,ARCH_TURN*dt);m.aimPitch+=clamp(wp-m.aimPitch,-ARCH_PITCH*dt,ARCH_PITCH*dt);
    m.aimT-=dt;
    if(m.aimT<=0){m.atkCd=1.9;
      if(!TP.dead&&los){const cp=Math.cos(m.aimPitch),fx=Math.sin(m.yaw)*cp,fz=Math.cos(m.yaw)*cp;
        _arF.set(m.pos.x+Math.sin(m.yaw)*.55,m.pos.y+1.35,m.pos.z+Math.cos(m.yaw)*.55);_arD.set(fx,Math.sin(m.aimPitch),fz);
        {const sp=2*Math.PI/180,r=Math.sqrt(Math.random())*Math.tan(sp),ph=Math.random()*TAU,ux=_arX.set(-_arD.z,0,_arD.x).normalize(),vy=_tmpV2.crossVectors(_arD,ux);
          _arD.addScaledVector(ux,Math.cos(ph)*r).addScaledVector(vy,Math.sin(ph)*r).normalize();}   // pieni hajonta kuten pelaajan jousessa
        shootArrow(_arF,_arD,ARCH_SPD,d.dmg,'mob',ARCH_G);sfx('bow');}}
    return {spd:0,aim:1};}
  if(!TP.dead&&los&&dist>=3.6&&dist<=20&&m.atkCd<=0){m.aimT=ARCH_DRAW;m.aimX=TP.pos.x;m.aimY=TP.pos.y+1.15;m.aimZ=TP.pos.z;m.aimPitch=0;return {spd:0,aim:1};}
  if(!los||dist>14)return {spd:d.run};
  if(dist<6){m.vel.x-=dx/dist*10*dt;m.vel.z-=dz/dist*10*dt;}
  return {spd:0};}
// jousikalmon asento joka ruutu (animMobin jälkeen): sama kuin pelaajalla – kahva edessä, jänne posken luona, nuoli jänteellä; sulava sisään/ulos
function archerPose(m,dt){const f=m.f,b=m.bow;if(!b)return;if(m.aimT>0&&m.state!=='chase')m.aimT=0;
  const aiming=m.aimT>0;m.aimK=clamp((m.aimK||0)+(aiming?dt/.2:-dt/.3),0,1);
  if(m.aimK>.001){f.armL.rotation.set(0,0,0);f.armR.rotation.set(0,0,0);f.elbowL.rotation.x=0;f.elbowR.rotation.x=0;b.rotation.set(-.15,0,0);b.position.set(0,0,0);
    bowAimFig(f,b,m.aimK,m.yaw,f.g.position);updateBowMesh(b,aiming?1-Math.max(0,m.aimT)/ARCH_DRAW:0,aiming);m.bowPosed=1;}
  else if(m.bowPosed){f.armL.rotation.set(0,0,0);f.armR.rotation.set(0,0,0);f.elbowL.rotation.x=f.elbowR.rotation.x=0;b.rotation.set(-.15,0,0);b.position.set(0,0,0);updateBowMesh(b,0,false);m.bowPosed=0;}}
/* v1.50 (lista 5, kohta 2): kalmot ja pelottavat yöolennot (SCARY-tyypit, stalk) palavat auringossa avoimella alueella.
   Suojaa: katos (rakennus yläpuolella), sää (pilvisyys wDark > .35 tai sade), metsäbiomit (korpi, koivikko, aarnimetsä), yö (lightK < .55).
   Kulku ~6 s: 0–3 s paniikkiryntäily (suunta vaihtuu 0,35–0,6 s välein, 1,3× juoksu), 3–5,2 s hidastuu ja horjuu, sitten kaatuu tuhkaksi
   (killMob → tuhkakuolema, ei saalista). Ryntäilevä sytyttää pelaajan 1 m päästä (P.burnT 4 s). Tarkistus 0,5 s välein. */
const TM_CD=3;   // v2.63 olennon törmäysäänen tauko (s)
const SUN_BURN=new Set(['kalmo','ylimys','hiidenkarhu','hiidenhirvi','kalmasusi','suonakki']),SUN_SHADE={forest:1,koivu:1,aarni:1};
// v2.14: Kalmanummen omat epäkuolleet (kalmo, ylimys) eivät pala nummella; nummelta poistuessaan palavat normaalisti
const MOOR_UNDEAD=new Set(['kalmo','ylimys']);
// v2.14: Kalmanvartijan taistelun ajan Kalmankehän ympärille (60 m kehästä) ei synny kalmoja itsestään – vain vartijan kutsumat
function vartijaFight(){return !!(boss&&!boss.dead&&boss.type==='vartija');}
function moorFightBlock(type,x,z){const L=LOC.circle;return MOOR_UNDEAD.has(type)&&vartijaFight()&&dist2(x,z,L.x,L.z)<(15+60)**2;}
function sunExposed(m){if(lightK<.55||wDark>.35||wRain>.25)return false;const b=biomeHere(m.pos.x,m.pos.z);if(SUN_SHADE[b]||b==='sea')return false;
  return roofTopAt(m.pos.x,m.pos.z)<m.pos.y+1;}
const SUN_BURN_T=5.2;   // v4.22 auringossa palavan olennon kesto (s)
function sunBurnAI(m,dt){if(m.stoneB)return false;   /* v4.86 kivikarhu herää myös päivällä */const d=m.def;
  if(!m.sunBurn){if(m.boss||m.guard||d.ai==='boss'||d.ai==='rboss'||!(SUN_BURN.has(m.type)||d.stalk))return false;
    m.sunChk=(m.sunChk||Math.random()*.5)-dt;if(m.sunChk>0)return false;m.sunChk=.5;if(MOOR_UNDEAD.has(m.type)&&biomeHere(m.pos.x,m.pos.z)==='moor')return false;if(!sunExposed(m))return false;
    m.sunBurn=1;m.sunT=0;m.sunHp0=Math.max(1,m.hp);m.wind=0;m.act=null;igniteMob(m);m.burnT=99;sfx('roar',1.3,.6);burst(m.pos.x,m.pos.y+1,m.pos.z,0xff9a3a,14,4);}
  m.sunT+=dt;m.burnT=Math.max(m.burnT,1);const t=m.sunT;
  m.hp=Math.min(m.hp,m.sunHp0*Math.max(.001,1-t/SUN_BURN_T));m.hurtT=m.lastHit=playTime;   // v4.22 palaminen näkyy palkissa: terveys hupenee tasaisesti kuolemaan asti (ennen palkki pysyi täynnä)
  if(t<3){m.panT=(m.panT||0)-dt;if(m.panT<=0){m.panT=.35+Math.random()*.25;m.panA=Math.random()*TAU;}moveMob(m,Math.sin(m.panA),Math.cos(m.panA),(d.run||4)*1.3,dt);}
  else{const k=clamp(1-(t-3)/2.2,0,1);m.panT=(m.panT||0)-dt;if(m.panT<=0){m.panT=.6;m.panA+=(Math.random()-.5)*2;}moveMob(m,Math.sin(m.panA),Math.cos(m.panA),(d.run||4)*.6*k,dt);
    m.f.g.rotation.z=Math.sin(playTime*7)*.12*(1-k);}
  if(TP!==P&&!TP.dead&&dist2(m.pos.x,m.pos.z,TP.pos.x,TP.pos.z)<1&&Math.abs(TP.pos.y-m.pos.y)<1.5&&typeof netHurtG==='function')netHurtG(TP,m,0,m.pos.x,m.pos.z,1);   /* v4.48 vieras syttyy (oma koneensa päättää) */
  if(canIgnitePlayer()&&dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)<1&&Math.abs(P.pos.y-m.pos.y)<1.5){P.burnT=4;P.igniteCd=playTime+3;if(playTime-(P.igMsgT||-99)>12){P.igMsgT=playTime;msg('Palava olento sytytti sinut!','warn');}}
  animMob(m,dt);
  if(t>=SUN_BURN_T){m.f.g.rotation.z=0;m.sunKill=1;m.hp=0;stopBurn(m);m.burnT=1;killMob(m);m.burnT=0;}
  return true;}
// v3.27 suunta vesirajalta kuivalle maalle: 16 suuntaa, 3 m päässä maata (ja 1,5 m), lähinnä nykyisen vastasuuntaa
function shoreDir(m){const back=m.yaw+Math.PI;let best=back,bs=-1e9;for(let i=0;i<16;i++){const a=back+i/16*TAU,sx=Math.sin(a),sz=Math.cos(a);
    const h1=terrainH(m.pos.x+sx*1.5,m.pos.z+sz*1.5),h3=terrainH(m.pos.x+sx*3,m.pos.z+sz*3);if(h1<-.6)continue;const sc=Math.min(h1,h3)*.5-Math.abs(Math.atan2(Math.sin(a-back),Math.cos(a-back)));if(sc>bs){bs=sc;best=a;}}return best;}
const MOB_DOWN_K=25,MOB_LAG_MAX=.25,MOB_SINK_MAX=.12;   // v3.84 maaston seuraus (moveMob)
function moveMob(m,tx,tz,spd,dt){
  const cv=spd===m.def.run?chaseV(m):undefined;   /* v4.65 jahtinopeus = pelaajan kävely (mobrules.js), muut kuten ennen */
  spd*=MOB_SPD;if(m.nbSpd)spd*=m.nbSpd;   /* v4.63 moninpelin pomo +15 % (netboss.js nbSpdSet) */
  // v0.83: Aarnimetsässä hirviöt ovat vihaisia ja liikkuvat 20 % nopeammin (biomi tarkistetaan sekunnin välein)
  if(!m.dun&&(m.bioT=(m.bioT||0)-dt)<=0){m.bioT=1;m.aarni=biomeHere(m.pos.x,m.pos.z)==='aarni';}
  if(m.aarni&&(m.def.ai==='hostile'||m.angry))spd*=1.2;
  if(m.def.stride)spd*=1.1;   // v0.92 harppovat hirviöt 10 % nopeampia
  if(cv!==undefined)spd=cv;if(spd>0&&!m.lunge)spd*=easyK(m);/* loikan nopeus on mitoitettu matkan mukaan – ei hidasteta, muuten se jää aina vajaaksi */
  const l=Math.hypot(tx,tz);
  if(l>.01){const ty=Math.atan2(tx,tz);m.yaw=lerpAngle(m.yaw,ty,kExp(8,dt));}
  let vx=0,vz=0;if(l>.01&&spd>0){const sx=Math.sin(m.yaw),sz=Math.cos(m.yaw),uk=m.dun||m.fly?1:uphillK(m.pos.x,m.pos.z,sx,sz);vx=sx*spd*uk;vz=sz*spd*uk;}   // v2.20: ylämäki hidastaa (90° = puolet)
  if(m.dun&&!m.fly&&iceAt(m.pos.x,m.pos.z)){const k=kExp(ICE_GRIP,dt);m.ivx=lerp(m.ivx??vx,vx,k);m.ivz=lerp(m.ivz??vz,vz,k);vx=m.ivx;vz=m.ivz;}else{m.ivx=vx;m.ivz=vz;}   // v3.06 jäällä olennotkin liukuvat
  m.vel.x*=Math.max(0,1-dt*6);m.vel.z*=Math.max(0,1-dt*6);
  let nx=m.pos.x+(vx+m.vel.x)*dt,nz=m.pos.z+(vz+m.vel.z)*dt;
  /* v3.27 KORJAUS (käyttäjä): vesirajalla eläin nyki – kävelyvaiheessa uusi suunta käännettiin 90° joka ruudulla ja jahdissa liike pysähtyi
     joka ruudulla. Nyt ensin liu'utaan rantaa pitkin (x tai z erikseen); vasta kun kumpikaan ei käy, valitaan KERRAN suunta kuivalle maalle (shoreDir). */
  if(!m.dun&&terrainH(nx,nz)<-.7&&terrainH(m.pos.x,m.pos.z)>=-.7){
    if(terrainH(nx,m.pos.z)>=-.7)nz=m.pos.z;else if(terrainH(m.pos.x,nz)>=-.7)nx=m.pos.x;
    else{m.wander=null;if(m.state!=='chase'){if(!(m.shoreW>0)){m.shoreT=SHORE_CALM;m.state='idle';m.fearT=0;}if(!(m.shoreDT>playTime)){m.shoreYaw=shoreDir(m);m.shoreDT=playTime+.8;}}return;}}   // v2.99 vesiraja: pysähdys ja rauhoittuminen, sitten pois vedestä
  const ox=m.pos.x,oz=m.pos.z;m.pos.x=nx;m.pos.z=nz;
  _hitl.length=0;collideXZ(m.pos,m.def.r,m.type==='vartija'?6:1.6,m.pos.y,_hitl);
  const moved=Math.hypot(m.pos.x-ox,m.pos.z-oz);
  // v2.16: törmäys kovassa vauhdissa (juoksu tai tönäisy) esteeseen → törmäysääni (1,2 s tauko)
  // v2.22: juoksuvauhdissa (yli 1,3 × kävely ja yli 2,5 m/s, tai tönäisy) esteeseen (puu, kivi, seinä) → törmäys: kevyt tai raskas (tormaykset/)
  // v2.63 (käyttäjän palaute: seinää vasten kävelevä olento toisti ääntä jatkuvasti): vaaditaan TODELLINEN vauhti edellisessä ruudussa
  // (m._spd, ei aiottu nopeus) ja jyrkkä pysähdys; tauko TM_CD 3 s samalla olennolla
  const spd0=m._spd||0;m._spd=dt>0?moved/dt:0;
  {const want=Math.hypot(vx+m.vel.x,vz+m.vel.z);if(want>Math.max(2.5,(m.def.walk||1.5)*1.3)&&spd0>Math.max(2.5,(m.def.walk||1.5)*1.3)*.8&&_hitl.length&&moved<spd0*dt*.35&&playTime-(m.tmT??-9)>TM_CD&&!(m.def.fells&&_hitl.every(c=>c.owner&&(c.owner.isLog||c.owner.def&&c.owner.def.kind==='tree'&&c.owner.type!=='aarnipuu')))){m.tmT=playTime;const hv=tgHeavy(m);   /* v2.25: puita kaatava karhu ei tömähdä kaadettavaan puuhun tai tukkiin */
    tgSnd(m,hv?'tormays_raskas':'tormays_kevyt',{g:'tormaykset',p:hv?clamp(tgSize(m)*1.1,.75,1.05):clamp(tgSize(m),.85,1.3),v:clamp(spd0/6,.55,1)});}}
  // stuck at player's buildings -> attack them
  if(m.state==='chase'&&spd>0&&moved<spd*dt*.3){m.stuck+=dt;if(m.stuck>.8&&m.atkCd<=0){const c=_hitl.find(c=>c.owner&&c.owner.t&&PIECES[c.owner.t]);if(c){damagePiece(c.owner,m.def.dmg,'mob');m.atkCd=m.def.cd;m.anim=.4;if(c.owner.t==='aita'){damageMob(m,6,'pierce',-(c.owner.x-m.pos.x),-(c.owner.z-m.pos.z));}}}}else m.stuck=0;
  /* v3.84 käyttäjä (maasto vs. animaatio): alamäessä keho jäi jopa 0,76 m ilmaan (pehmennys kExp 10). Nyt alas MOB_DOWN_K ja enintään
     MOB_LAG_MAX m maan yläpuolelle; ylös pehmeästi kuten ennen (kivet ja askelmat), mutta ei maaston sisään yli MOB_SINK_MAX m. */
  const g=Math.max(groundAt(m.pos.x,m.pos.z,m.def.r,m.pos.y),m.dun?DUN.y:-1.4);
  if(m.pos.y>g){m.pos.y=Math.min(lerp(m.pos.y,g,kExp(MOB_DOWN_K,dt)),g+MOB_LAG_MAX);}else{m.pos.y=lerp(m.pos.y,g,kExp(10,dt));if(!m.dun)m.pos.y=Math.max(m.pos.y,Math.max(terrainH(m.pos.x,m.pos.z),-1.4)-MOB_SINK_MAX);}
  m.speedNow=moved/dt;
}
function animMob(m,dt){
  if(!m.f.g.visible)return;
  const f=m.f;f.g.position.copy(m.pos);f.g.rotation.y=m.yaw;
  const st=m.def.stride,spn=m.speedNow||0;m.walkPh+=spn*dt*(st?1.55:2.2);const sw=Math.sin(m.walkPh)*Math.min(1,spn/3)*(st?.98:.7);
  if(st&&f.biped&&m.def.ai!=='boss'){const k=Math.min(1,spn/3);if(f.g.rotation.order!=='YXZ')f.g.rotation.order='YXZ';   // paikallinen kallistus
    f.g.rotation.z=Math.sin(m.walkPh)*.07*k;f.g.rotation.x=(m.state==='chase'?.12:.04)*k;f.g.position.y+=Math.abs(Math.cos(m.walkPh))*.08*k*(f.s||1);}   // keinunta, kumarrus, pomppu
  if(f.biped){f.legL.rotation.x=sw;f.legR.rotation.x=-sw;f.armL.rotation.x=-sw*.6;f.armR.rotation.x=sw*.6;
    // yksityiskohtaiset mallit (makeHumanoid): polvi koukistuu taakse jäävässä jalassa, kyynärpäät hieman koukussa; viitat ja rievut heiluvat
    if(f.kneeL){const kb2=st?1.3:.9;f.kneeL.rotation.x=.08+Math.max(0,-sw)*kb2;f.kneeR.rotation.x=.08+Math.max(0,sw)*kb2;f.elbowL.rotation.x=f.elbowR.rotation.x=-.25-(m.wind>0?.5:0);}
    if(f.sway&&m.def.ai!=='rboss')for(const w of f.sway){w.m.rotation.z=w.bz+Math.sin(playTime*w.f+w.p)*w.a;w.m.rotation.x=w.bxr+Math.cos(playTime*w.f*.8+w.p)*w.a*.6+Math.min(.5,(m.speedNow||0)*.08);}
    if(m.wind>0){f.armR.rotation.x=-2.6;f.armL.rotation.x=-2.2;}else if(m.wind<=0&&m.atkCd>m.def.cd-.25){f.armR.rotation.x=-.3;}}
  else if(f.bird){// v0.85 metso: jalat vuorotellen, pää nyökkää kävellessä, siivet räpyttävät lennossa, pyrstö nousee säikähtäessä
    const fl=!!m.fly;f.legs[0].rotation.x=fl?-.9:sw*1.2;f.legs[1].rotation.x=fl?-.9:-sw*1.2;f.head.position.z=.3*f.s+(fl?0:Math.sin(m.walkPh*2)*.04*Math.min(1,(m.speedNow||0)/1.5));
    const fa=fl?Math.sin(playTime*28)*1.1:0;f.wings[0].rotation.z=-fa-(fl?.3:0);f.wings[1].rotation.z=fa+(fl?.3:0);f.tail.rotation.x=m.state==='flee'||m.state==='freeze'?-.2:.35;
    f.body.rotation.x=fl?-.25:0;}
  else{const gt=f.animal&&!f.hop&&gtBase(m,f,dt);   /* v4.90 käynti, ravi ja laukka (gaits.js) */if(!gt){f.legs[0].rotation.x=sw;f.legs[3].rotation.x=sw;f.legs[1].rotation.x=-sw;f.legs[2].rotation.x=-sw;}
    if(m.def.mobile&&m.wind>0){const k=1-m.wind/MOB_WIND;f.legs[1].rotation.x=-1.5*Math.sin(Math.min(1,k)*Math.PI);f.legs[1].userData.knee.rotation.x=.9;}   // karhun käpälänisku
    if(f.hop){// v0.85 jänis loikkii: etu- ja takajalat pareittain, runko pomppaa
      const hs=Math.sin(m.walkPh*.8),mvk=Math.min(1,(m.speedNow||0)/2.5);f.legs[0].rotation.x=f.legs[1].rotation.x=hs*.9*mvk;f.legs[2].rotation.x=f.legs[3].rotation.x=-hs*1.1*mvk;f.g.position.y+=Math.abs(Math.sin(m.walkPh*.8))*.22*mvk;}
    // nivelletyt jalat (makeAnimal): polvi koukistuu jalan noustessa (etujalat taaksepäin, takajalat eteenpäin), häntä heiluu
    if(f.animal){if(!gt)for(const l of f.legs){const a=l.rotation.x,kn=l.userData.knee;kn.rotation.x=l.userData.front?.05+Math.max(0,a)*1.1:-.05-Math.max(0,-a)*1.1;}if(f.tail)f.tail.rotation.y=Math.sin(playTime*(m.state==='chase'?9:3)+m.walkPh)*.25;}f.head.rotation.x=m.wind>0?-.5:(m.atkCd>m.def.cd-.2?.4:0);
    if(f.nk){const on=playTime-(m.hdT??-9)<.25;m.hdK=lerp(m.hdK||0,on?1:0,kExp((on?2.2:3.5),dt));const k=m.hdK>.002?sstep(0,1,m.hdK):0;f.nk.rotation.x=k*(m.hdA||0);f.head.rotation.x+=k*(NK_HP-(m.hdA||0));
      const R=f.nkRig,e=R.E*k;f.head.position.set(0,R.hy+R.uy*e,R.hz+R.uz*e);const nt=R.nt;if(nt){nt.scale.y=(R.len+e)/R.len;nt.position.set(0,R.ty0+R.uy*e/2,R.tz0+R.uz*e/2);}}   // kaula venyy
    if(m.lunge&&m.state==='chase'&&!m.dead&&f.animal&&lungeLive(m))bearLungePose(m,f);else{if(m.lunge&&(m.state!=='chase'||m.dead||!lungeLive(m)))m.lunge=null;if(f.lgPose){f.lgPose=0;f.g.rotation.x=0;}}}   // v2.25 karhun syöksy   // v2.24 kaula alas (headDown)
  if(m.eyeFx)animEyes(m,dt);
  if(m.anim>0)m.anim-=dt;
}
const BOSS_SLOW=1.1;
// v1.17 (välilisäys 7): maahanisku – kädet nousevat ylös, pysyvät ylhäällä latautumassa 0,8 s (tärisevät), sitten isku (osuma hitT:ssä).
function slamArms(f,t,hitT){const rise=Math.max(.15,hitT-.94),hold=hitT-.14;
  f.armR.rotation.x=f.armL.rotation.x=t<rise?-3*t/rise:t<hold?-3+Math.sin(t*38)*.06:t<hitT?lerp(-3,-3.3,(t-hold)/.14):lerp(-3.3,-.6,Math.min(1,(t-hitT)/.15));}
// v1.17 (välilisäys 6): pomojen ryntäys enintään kerran 10 s:ssa
const BOSS_CHARGE_GAP=10;   // v0.89: kiviä heittävien pomojen hyökkäysviive +10 % (Kalmanvartija, Jäätär)
/* v2.55 KALMANVARTIJA, VAIKEUS 10: iskut +30 % (VT), raivo alle 50 %: punaiset silmät ja pomomittari, kalmot ja uudet hyökkäykset
   kivisade (VT_RAIN kiveä punaisten varoitusrenkaiden kohdalle, lentoaika 1,57 s), maapiikit (rivi etenee pelaajaa kohti) ja kolmen kiven
   viuhka. Paranee 30 s ilman osumaa (VARTIJA_REGEN_T), uusi nousu = täysi terveys, armo vasta 5 kuolemasta (BOSS_MERCY). */
const VT={swipe:29,slam:36,charge:34,rock:26,rain:22,spike:30},VT_RAIN=[6,8],VT_SPIKE_N=14,VT_SPIKE_D=1.4,VARTIJA_REGEN_T=30;
function vartijaRage(m){if(m.rage)return;m.rage=1;bossEyes(m,0);if(m.eyeB)for(const b of m.eyeB)b.c.setHex(0xff2a14);if(m.eyeH)for(const h of m.eyeH)h.material.color.setHex(0xff5030);}
function warnRing(x,y,z,r,T){if(typeof gfiWarn==='function')gfiWarn(x,y,z,r,T);const g=new THREE.Mesh(new THREE.RingGeometry(r*.82,r,28),new THREE.MeshBasicMaterial({color:0xff2a14,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
  g.rotation.x=-Math.PI/2;g.position.set(x,y+.12,z);scene.add(g);fx.push({obj:g,t:0,update:f=>{const k=f.t/T;g.material.opacity=.25+.55*Math.abs(Math.sin(f.t*9))*Math.min(1,k*3);g.scale.setScalar(1.15-.15*k);return k>=1;}});}
/* v4.50 MONINPELI (netboss.js): pomon kohteet ja osumat kaikkiin pelaajiin. Yksinpelissä bossTgts = [P] ja kaikki kuten ennen. */
function bossTgts(m,R){const L=typeof nbPlayers==='function'?nbPlayers(m,R):null;return L||(P.dead?[]:[P]);}
function bossHurt(T,m,dmg,x,z){if(T===P){P.lastMob={n:m.def.n,type:m.type,boss:true,t:playTime};const h=P.hp;hurtPlayer(dmg,x,z);return P.hp<h||P.dead;}if(typeof netHurtG==='function')netHurtG(T,m,dmg*HURT_K,x,z);return false;}
function stompDmgT(T,d){return T===P?stompDmg(d):T.onGround?d:d*AIR_STOMP_K;}
function rockRain(m){const n0=VT_RAIN[0]+(Math.random()*(VT_RAIN[1]-VT_RAIN[0]+1)|0),PL=typeof nbRainPlan==='function'?nbRainPlan(m,n0):null,TL=PL&&PL.list,F=PL&&PL.focus,n=PL?PL.n:n0,seen=new Map(),fx=[];   /* v4.54 moninpeli: keskitetty sade tai jokaiselle oma sade (netboss.js); v4.55 viimeisessä vaiheessa ennakko lx (v4.56 pelaajittain: väistelijälle ei) */
  for(let i=0;i<n;i++){const T=F||(TL?TL[i]:TP),c=seen.get(T)|0,lead=TL?c<2:i<2;seen.set(T,c+1);const lx=PL?nbLead(m,T):0,a=Math.random()*TAU,r=lead?Math.random()*1.2:2+Math.random()*5.5,FS=F?nbRainSpot(F,i,n,lx):null,
    tx=FS?FS[0]:T.pos.x+(lead?T.vel.x*.9:0)+T.vel.x*lx+Math.cos(a)*r,tz=FS?FS[1]:T.pos.z+(lead?T.vel.z*.9:0)+T.vel.z*lx+Math.sin(a)*r,ty=terrainH(tx,tz),sx=tx+(Math.random()-.5)*3,sz=tz+(Math.random()-.5)*3;
    warnRing(tx,ty,tz,1.6,1.57);throwRock(new V3(sx,ty+19,sz),new V3(tx,ty,tz),VT.rain);fx.push([tx,ty,tz,sx,ty+19,sz].map(nwRf));}
  if(typeof nbFx==='function')nbFx(m,{k:'rain',l:fx});}
const nwRf=v=>Math.round(v*100)/100;
let VT_SPK_GEO=null,VT_SPK_MAT=null;   // (ei _spGeo: varattu effects.js:ssä)
/* v4.50: rivi kohti pelaajaa T (moninpelissä osuu kaikkiin rivillä oleviin; vieraalle sama rivi kuvana spikeLineAt(…, null)) */
function spikeLine(m,T){T=T||TP;const A=typeof nbLineAim==='function'?nbLineAim(m,T):null,a=Math.atan2((A?A.x:T.pos.x)-m.pos.x,(A?A.z:T.pos.z)-m.pos.z);   /* v4.56 alle 10 %: ennakko (netboss.js) */if(typeof nbFx==='function')nbFx(m,{k:'spk',x:nwRf(m.pos.x),z:nwRf(m.pos.z),a:nwRf(a)});spikeLineAt(m.pos.x,m.pos.z,a,m);}
function spikeLineAt(ox,oz,a,m){if(!VT_SPK_GEO){VT_SPK_GEO=new THREE.ConeGeometry(.5,2.1,6);VT_SPK_MAT=mat(0x5d5a54);}const sx=Math.sin(a),sz=Math.cos(a),hitS=new Set(),L=m?bossTgts(m,60):[];if(typeof gfiLine==='function')gfiLine(ox,oz,a);
  for(let i=0;i<VT_SPIKE_N;i++){const d=2.2+i*VT_SPIKE_D,x=ox+sx*d+(Math.random()-.5)*.5,z=oz+sz*d+(Math.random()-.5)*.5,y=terrainH(x,z),t0=i*.07;
    const s=new THREE.Mesh(VT_SPK_GEO,VT_SPK_MAT);s.position.set(x,y-2.2,z);s.rotation.set((Math.random()-.5)*.35,Math.random()*3,(Math.random()-.5)*.35);s.castShadow=true;s.visible=false;scene.add(s);
    fx.push({obj:s,t:0,update:f=>{const t=f.t-t0;if(t<0)return false;if(!s.visible){s.visible=true;if(typeof gfiSpike==='function')gfiSpike(s,x,y,z);burst(x,y+.2,z,0x5d5a54,4,4);
        if(m)for(const T of L){if(hitS.has(T)||T.dead||dist2(x,z,T.pos.x,T.pos.z)>=1.15*1.15||T.pos.y-y>=1.6)continue;hitS.add(T);const hk=HURT_K;HURT_K=1.2;
          try{if(bossHurt(T,m,VT.spike,x-sx,z-sz))tgHit('murskaus',P.pos.x,P.pos.y+1.1,P.pos.z);}finally{HURT_K=hk;}if(T===P)P.vy=Math.max(P.vy,6);else T.vy=Math.max(T.vy||0,6);}}
      const up=Math.min(1,t/.12),down=t>1.3?Math.min(1,(t-1.3)/.4):0;s.position.y=y-2.2+3.1*up*(1-down);return t>=1.75;}});}
  sfx('slam');const dd=Math.hypot(P.pos.x-ox,P.pos.z-oz);if(m||dd<40)shake(m?.4:.4*(1-dd/40));if(typeof rumble==='function')rumble('slam',rumbleK(ox,oz,6,30));}   // v4.05 pomon maahanisku tärähtää (puhelin)
function bossAI(m,dt,dx,dz,dist){
  const L=LOC.circle;if(m.chPose&&!(m.act&&m.act.k==='charge'))bossChargeReset(m);
  if(m.state==='intro'){m.t+=dt;m.yaw=Math.atan2(dx,dz);m.f.g.position.copy(m.pos);m.f.g.rotation.y=m.yaw;m.f.armL.rotation.x=m.f.armR.rotation.x=-2.8*Math.min(1,m.t);if(m.t>2.2){m.state='chase';sfx('roar');bossRoar(m);if(typeof nbFx==='function')nbFx(m,{k:'roar'});shake(.5);if(typeof rumble==='function')rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));}return;}
  if(m.phase2&&m.state==='chase'&&!(m.act&&m.act.k==='charge'))bossEyes(m,.5);   // v2.55 raivon hehkuvat silmät
  if(!m.phase2&&m.hp<m.maxHp*.5){m.phase2=true;vartijaRage(m);sfx('roar');bossRoar(m,{p:.92});msg('Kalmanvartija raivostuu ja kutsuu kalmoja!','warn');for(let i=0;i<3;i++){const a=i/3*TAU;spawnMob('kalmo',m.pos.x+Math.cos(a)*5,m.pos.z+Math.sin(a)*5);}shockwave(m.pos.x,m.pos.y,m.pos.z,8);
    if(typeof nbFx==='function'){nbFx(m,{k:'roar',p:.92});nbFx(m,{k:'msg',m:'Kalmanvartija raivostuu ja kutsuu kalmoja!'});nbFx(m,{k:'sw',x:nwRf(m.pos.x),y:nwRf(m.pos.y),z:nwRf(m.pos.z),r:8});}}
  if(m.phase2&&!m.dead&&!P.inDun&&typeof weather!=='undefined'){weather.cur='myrsky';weather.until=Math.max(weather.until,playTime+30);}   // v3.70 käyttäjä: viimeinen vaihe → myrsky (taistelun loputtua normaali sää 30 s:n päästä)
  const spd=(m.phase2?1.2:1);
  // v0.89 (kohta 6): kaikkien hyökkäysten ajoitus +10 % (kiviä heittävä pomo: a.t etenee dt/1,1), huitaisun ja maahaniskun ennakko +40 %
  // (0,8 → 1,12 s ja 1,1 → 1,54 s), iskujen väli +20 %, ryntäys puolet harvemmin (25 %, vähintään 8 s välein).
  if(m.act){m.act.t+=dt/BOSS_SLOW;const a=m.act;const f=m.f;
    if(a.k==='swipe'){f.armR.rotation.x=a.t<1.12?-2.6*a.t/1.12:lerp(-2.6,-.2,Math.min(1,(a.t-1.12)/.2));if(a.t>=1.12&&!a.hit){a.hit=1;if(!tgSnd(m,'huitaisu'))sfx('swing');if(dist<4.8+.4){const fc=(Math.sin(m.yaw)*dx+Math.cos(m.yaw)*dz)/(dist||1);if(fc>.1)mobHurtP(m,VT.swipe,m.pos.x,m.pos.z);}}if(a.t>1.75)m.act=null;}
    else if(a.k==='slam'){slamArms(f,a.t,1.54);if(a.t>=1.54&&!a.hit){a.hit=1;sfx('slam');shake(.6);if(typeof rumble==='function')rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));const fx=m.pos.x+Math.sin(m.yaw)*2.5,fz=m.pos.z+Math.cos(m.yaw)*2.5;const fy=terrainH(fx,fz);slamZone(fx,fy,fz,SLAM_R,0xc8c2b0);burst(fx,m.pos.y+.3,fz,0x5d5a54,16,7);if(typeof nbFx==='function')nbFx(m,{k:'slam',x:nwRf(fx),y:nwRf(fy),z:nwRf(fz)});
      for(const T of bossTgts(m,40))if(dist2(fx,fz,T.pos.x,T.pos.z)<SLAM_R*SLAM_R&&T.pos.y-m.pos.y<1.5)bossHurt(T,m,stompDmgT(T,VT.slam),fx,fz);}   /* v4.50 kaikki alueella */if(a.t>2.35)m.act=null;}
    else if(a.k==='spikes'){const G=(typeof NB_LINE_GAP!=='undefined'?NB_LINE_GAP:1)/BOSS_SLOW,sg=a.nl>1?clamp(Math.ceil((a.t-.9)/G),0,a.nl-1):0;slamArms(f,a.t-sg*G,.9);   /* v4.54 moninpelissä yhtä monta riviä kuin pelaajia, 1 s välein, kukin lähintä kohti juuri silloin (netboss.js) */
      if(a.t>=.9&&!a.hit){a.hit=1;a.nl=typeof nbLineN==='function'?nbLineN(m,30):1;a.dn=0;}
      if(a.hit&&a.dn<a.nl&&a.t>=.9+a.dn*G){const T=a.nl>1&&typeof nbNearest==='function'?nbNearest(m,30)||TP:TP;a.dn++;spikeLine(m,T);}
      if(a.t>1.6+((a.nl||1)-1)*G)m.act=null;}
    else if(a.k==='rain'){f.armL.rotation.x=f.armR.rotation.x=-3*Math.min(1,a.t/.9);if(a.t>=.9&&!a.hit){a.hit=1;sfx('roar',.8,.7);bossRoar(m,{p:.85,v:.8});if(typeof nbFx==='function')nbFx(m,{k:'roar',p:.85,v:.8});shake(.3);rockRain(m);}if(a.t>1.7)m.act=null;}
    else if(a.k==='charge'){bossChargePose(m,a);if(!a.s1){a.s1=1;tgSnd(m,'ryntays_lataus');}if(a.t>=.6&&!a.s2){a.s2=1;tgSnd(m,'ryntays');}   /* v2.17 ryntäyksen äänet */const CT=a.tg&&!a.tg.dead?a.tg:TP;   /* v4.50 ryntäys kauempaan pelaajaan (netboss.js nbFar) */
      if(a.t<.6){m.yaw=lerpAngle(m.yaw,Math.atan2(CT.pos.x-m.pos.x,CT.pos.z-m.pos.z),dt*6);}else{moveMob(m,Math.sin(m.yaw),Math.cos(m.yaw),15*spd,dt);if(typeof nbChargeStep==='function')nbChargeStep(m,a,CT,dt);a.hs=a.hs||new Set();
        for(const T of bossTgts(m,8)){if(a.hs.has(T)||Math.hypot(T.pos.x-m.pos.x,T.pos.z-m.pos.z)>=2.8)continue;a.hs.add(T);a.hit=1;
          if(T===P){const tp=TP;TP=P;mobHurtP(m,VT.charge,m.pos.x,m.pos.z);TP=tp;P.vel.x+=Math.sin(m.yaw)*10;P.vel.z+=Math.cos(m.yaw)*10;}else{netHurtG(T,m,VT.charge*HURT_K,m.pos.x,m.pos.z);T.kbx+=Math.sin(m.yaw)*10;T.kbz+=Math.cos(m.yaw)*10;}}}if(a.t>1.6){m.act=null;bossChargeReset(m);if(typeof nbAfterCharge==='function')nbAfterCharge(m);}}   // v1.90: etukeno + silmät
    else if(a.k==='throw'){f.armR.rotation.x=-2.8*Math.min(1,a.t/.8);if(a.t>=.8&&!a.hit){a.hit=1;const hp=new V3();f.hand.getWorldPosition(hp);
        const TL=typeof nbThrowTgts==='function'?nbThrowTgts(m,a,TP):[TP],thr=(from,to)=>{throwRock(from,to,VT.rock);if(typeof nbFx==='function')nbFx(m,{k:'rock',f:[from.x,from.y,from.z].map(nwRf),to:[to.x,to.y,to.z].map(nwRf)});};   /* v4.55 yksi arvottu (kauempi hieman todennäköisemmin) tai 5 % kaikkiin; viimeisessä vaiheessa lisäennakko nbLead */
        for(const T of TL){const lk=.6+(typeof nbLead==='function'?nbLead(m,T):0),tg=new V3(T.pos.x+T.vel.x*lk,T.pos.y,T.pos.z+T.vel.z*lk);if(a.three){const bx=tg.x-hp.x,bz=tg.z-hp.z;for(const da of [-.24,0,.24]){const c=Math.cos(da),sn=Math.sin(da);thr(hp,new V3(hp.x+bx*c-bz*sn,tg.y,hp.z+bx*sn+bz*c));}}else thr(hp,tg);}}if(a.t>1.3)m.act=null;}
    m.f.g.position.copy(m.pos);m.f.g.rotation.y=m.yaw;return;}
  // v0.95 (kohta 10): yli 90 m:n päässä vartija pysähtyy ja vajoaa 3 s:ssa maahan (multaa, jyrinä), vajoamisen ajan haavoittumaton.
  if(m.state!=='sink'&&!m.devSpawn&&[P,...(typeof NMOB!=='undefined'&&NET.mode==='host'?NMOB.tg.values():[])].every(T=>dist2(T.pos.x,T.pos.z,L.x,L.z)>90*90||T.inDun)){   /* v4.50 moninpeli: vasta kun kaikki ovat poissa */   /* v1.91: DEV-luotu vartija ei vajoa */m.state='sink';m.t=0;m.act=null;m.sinking=1;m.y0=m.pos.y;sfx('slam',.5,.6);sfx('roar',.6,.5);
    msg(bossTired('vartija')?'Vartija vajoaa takaisin maahan. Kruununsirpaleet jäävät alttarille – herätä se uudelleen alttarilta (uupuneena terveys säilyy).':'Vartija vajoaa takaisin maahan. Kruununsirpaleet jäävät alttarille – herätä se uudelleen alttarilta (se palaa täysin voimin).','warn');}
  if(m.state==='sink'){m.t+=dt;const k=Math.min(1,m.t/3);m.pos.y=m.y0-k*k*7.5;m.f.armL.rotation.x=m.f.armR.rotation.x=-2.6*Math.min(1,m.t*1.5);
    if(Math.random()<dt*30)burst(m.pos.x+(Math.random()-.5)*4,m.y0+.2,m.pos.z+(Math.random()-.5)*4,Math.random()<.5?0x5d5a54:0x6a5a44,4,5);
    if(dist2(P.pos.x,P.pos.z,m.pos.x,m.pos.z)<40*40&&Math.random()<dt*4)shake(.12);m.f.g.position.copy(m.pos);m.f.g.rotation.y=m.yaw;
    if(m.t>=3){mobRemove(m);flags.altarSt=1;flags.bossHp=m.hp;syncAltar();/* v0.75: kivet jäävät alttarille pysyvästi (ei maahan katoavina esineinä), hp säilyy */circleStones.forEach(r=>r.material=new THREE.MeshBasicMaterial({color:0x2a3a39}));$('#bossbar').hidden=true;}return;}
  // v0.95: herätettäessä vartija nousee maasta 2,5 s:ssa (haavoittumaton), sitten nykyinen karjaisu (intro)
  // v1.89: nousu kestää 5 s (ennen 2,5 s + karjaisu): pää alhaalla ja kädet sivuilla, haavoittumaton; karjaisu vasta pystyssä
  if(m.state==='rise'){m.t+=dt;const g=terrainH(m.pos.x,m.pos.z);if(m.t>5.9)m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(3,dt));   // v1.90: 8 s, kääntyy vasta huomatessaan
    if(bossRisePose(m,dt,g,7.5))return;
    m.pos.y=g;m.sinking=0;m.state='chase';m.t=0;bossWakeRoar(m);return;}
  if(TP.dead){moveMob(m,L.x-m.pos.x,L.z-m.pos.z,m.def.walk,dt);animMob(m,dt);return;}// v0.75: iso pomo ei parane   /* v4.50 TP: kaikki kuolleet */
  if(m.atkCd<=0){const far=typeof nbFar==='function'?nbFar(m):null;   /* v4.50 moninpeli: toinen pelaaja ryntäysmatkalla → ryntäys hänen luokseen (ei turvallista jousiammuntaa) */
    const chT=()=>typeof nbChargeTgt==='function'?nbChargeTgt(m,far):far;   /* v4.54 ryntäys: 50 % kauimmainen, 50 % arvottu (netboss.js) */
    if(far&&dist<5&&Math.random()<NB_CH_P&&playTime-(m.chargeT||-99)>BOSS_CHARGE_GAP){m.chargeT=playTime;m.act={k:'charge',t:0,tg:chT()};m.atkCd=(m.phase2?1.6:2.4)*1.2*BOSS_SLOW;}
    else if(dist<5){const r=Math.random();m.act={k:m.rage&&r<.25?'spikes':r<.6?'swipe':'slam',t:0};m.atkCd=(m.phase2?1.1:1.6)*1.2*BOSS_SLOW;}
    else if(m.rage&&dist<30){const r=Math.random(),ch=r<.2&&dist>9&&playTime-(m.chargeT||-99)>BOSS_CHARGE_GAP;if(ch)m.chargeT=playTime;   // v2.55 raivon hyökkäykset
      m.act=ch?{k:'charge',t:0,tg:chT()}:r<.5?{k:'rain',t:0}:r<.75?{k:'spikes',t:0}:{k:'throw',t:0,three:1};m.atkCd=1.6*1.2*BOSS_SLOW;}
    else if(dist>9&&dist<30){const ch=Math.random()<.25&&playTime-(m.chargeT||-99)>BOSS_CHARGE_GAP;if(ch)m.chargeT=playTime;m.act={k:ch?'charge':'throw',t:0,tg:ch?chT():null};m.atkCd=(m.phase2?1.6:2.4)*1.2*BOSS_SLOW;}
  }
  if(!m.act){moveMob(m,dx,dz,dist>4?m.def.run*spd:0,dt);if(dist<=4)m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),dt*4);animMob(m,dt);}
  else{m.f.g.position.copy(m.pos);m.f.g.rotation.y=m.yaw;}
}
function bossDefeated(){
  circleStones.forEach(r=>r.material=new THREE.MeshBasicMaterial({color:0x2a3a39}));
  msg('Kalmanvartija on kaatunut!','loot');sfx('roar');bossVictory('vartija');}
/* v1.94 VOITTO JA RAUHA: Kalmanvartijan kaatuessa voittoruutu kuten ennen ("Hiidenmaa on vapaa"). Kun VIIMEINEN pomo kaatuu (Kalmanvartija ja kaikki
   kolme ulottuvuuspomoa, missä järjestyksessä tahansa) tulee rauharuutu "Hiidenmaa on rauhallinen". Ruutu näytetään vasta kun pomon kuolema-animaatio
   on edennyt (13 s) ja pelaaja on elossa. Kun rauharuutu suljetaan, 2 s myöhemmin ilmoitus ja maailman tyhjennetyt arkut täyttyvät (peaceRefill). */
function allBossesDown(){const rb=fo('rb');return !!flags.boss&&REALM_IDS.every(id=>rb[id]);}
function bossVictory(kind){const peace=allBossesDown()&&!flags.peace;if(peace){flags.peace=1;flags.peacePend=1;}
  if(!peace&&(kind!=='vartija'||flags.won))return;
  if(typeof END!=='undefined'&&END.ph){END.peace=peace;return;}   // v3.61 loppujakso: voittoruutu vasta lopputekstien ja logon jälkeen (winShow ending.js:stä)
  setTimeout(()=>winShow(peace),13000);}
function winShow(peace){const show=()=>{if(P.dead||state==='dead'||state==='menu'||state==='intro'||state==='end'){setTimeout(show,1000);return;}flags.won=1;if(typeof jbWon==='function')jbWon();flags.endPend=0;if(openPanel)closePanels(true);state='win';releaseLock();$('#hud').hidden=true;const mm=Math.round(playTime/60);
    $('#winT').innerHTML=peace?'<small>Viimeinen mahti on kukistettu</small>Hiidenmaa on rauhallinen':'<small>Kalmanvartija on kaatunut</small>Hiidenmaa on vapaa';
    $('#winStats').textContent=peace?`Kalmanvartija, Jäätär, Kalmaherra ja Aarnihirviö ovat kaatuneet. Selvisit ${dayN} päivää (${mm} min), kaadoit ${P.kills} vihollista ja kaaduit itse ${P.deaths} kertaa. Maa lepää nyt – mutta saaren vanhat arkut eivät pysy tyhjinä kauaa.`:
      `Selvisit ${dayN} päivää (${mm} min). Kaadoit ${P.kills} vihollista ja kaaduit itse ${P.deaths} kertaa. Saari on nyt sinun – jatka rakentamista ja tutkimista.`+(cycN()>0?` Kierros ${cycN()+1} läpäisty.`:'')+(cycNextLvl()!=null?` Pahuuden voi herättää uudelleen tasolla ${cycNextLvl()}.`:'');
    $('#winS').hidden=false;saveGame(true);};
  show();}
// rauhan ilmoitus: 2 s sen jälkeen, kun rauharuutu on suljettu (myös latauksen jälkeen, jos ruutu jäi sulkematta)
let peaceTimer=0;
function peaceTick(){if(ENDG.lock)return;if(flags.peacePend&&!peaceTimer&&state==='play'&&$('#winS').hidden)peaceTimer=setTimeout(peaceRefill,2000);}
// maailman tyhjennetyt arkut (avattu ja kaikki otettu) täyttyvät: 8 eri tavaraa satunnaisin määrin, harvinaisia pienellä todennäköisyydellä
const PEACE_LOOT=[['kupari',3,8],['rauta',2,5],['nuolet',10,25],['sulkanuolet',6,14],['tulinuolet',4,10],['liha',2,5],['nahka',2,5],['luu',3,8],['pihka',2,6],
  ['hiili',3,8],['rautamalmi',2,6],['kivi',5,12],['piikivi',2,6],['sulka',2,6],['karhuntalja',1,1,.3]];   // v2.62 hiidenkivi pois (tasan 9 kätkettyä)
function peaceRefill(){peaceTimer=0;if(!flags.peacePend)return;flags.peacePend=0;if(typeof netGuest==='function'&&netGuest()){sfx('pickup',.7,.9);msgA('Hiidenmaa on rauhoittunut. Tyhjennetyt arkut ovat täyttyneet uusilla tarvikkeilla.','loot');return;}   /* v4.53 vieras: isäntä täyttää arkut (KORJAUKSET 219) */const fc=fo('fc');let n=0;
  for(const c of worldChests()){const it=fc[c.key];if(!it||it.some(Boolean))continue;
    const pool=PEACE_LOOT.filter(e=>ITEMS[e[0]]&&(e[3]==null||Math.random()<e[3])).sort(()=>Math.random()-.5).slice(0,8);
    fc[c.key]=pool.map(([id,lo,hi])=>({id,n:lo+Math.floor(Math.random()*(hi-lo+1)),q:1}));while(fc[c.key].length<8)fc[c.key].push(null);n++;}
  sfx('pickup',.7,.9);
  msgA(n?`Hiidenmaa on rauhoittunut. ${n} tyhjennettyä arkkua on täyttynyt uusilla tarvikkeilla – tutki saaren vanhat arkut.`:'Hiidenmaa on rauhoittunut. Maa lepää.','loot');
  if(n)msgA('Vanhoissa arkuissa on nyt kahdeksan tavaraa kussakin.','loot');saveGame(true);}

/* ---------------- SPAWNER ---------------- */
let spawnT=0;
const SPAWN={
  meadow:{day:[['peura',.4],['karju',.25],['janis',.22],['emakko',.13]],night:[['susi',.4],['hiisi',.22],['peura',.2],['kettu',.18]]},
  forest:{day:[['hiisi',.34],['peura',.16],['karju',.14],['metso',.12],['hirvi',.08],['ilves',.06],['emakko',.08],['karhu',.04]],night:[['hiisi',.4],['susi',.34],['kettu',.1],['ilves',.08],['peura',.04],['karhu',.04]]},
  moor:{day:[['kalmo',.9],['karju',.1]],night:[['kalmo',.66],['susi',.28],['poro',.06]]},
  mountain:{day:[['susi',.12],['peura',.44],['poro',.44]],night:[['susi',1]]},
  beach:{day:[['karju',.5],['peura',.5]],night:[['susi',.6],['hiisi',.4]]},
  aarni:{day:[['hiisi',.46],['susi',.1],['peura',.4],['janis',.2],['karhu',.06]],night:[['susi',.5],['hiisi',.5]]},
  // v0.82 uudet biomit (kohta 2 säätää päivä/yö-jakauman)
  koivu:{day:[['peura',.38],['janis',.26],['karju',.12],['metso',.1],['hirvi',.14]],night:[['susi',.35],['hiisi',.2],['peura',.25],['kettu',.2]]},
  suo:{day:[['karju',.3],['hiisi',.4],['hirvi',.3]],night:[['hiisi',.4],['susi',.3],['hirvi',.08],['suonakki',.22]]},   /* v1.97: Suonäkki syntyy myös tavallisesti öisin suolla (aiemmin vain yön pelottavana, jolloin sitä ei käytännössä tavannut) */
  kangas:{day:[['metso',.32],['peura',.22],['poro',.18],['karju',.16],['ilves',.12]],night:[['susi',.55],['hiisi',.22],['kettu',.13],['ilves',.1]]},
  tunturi:{day:[['poro',.46],['janis',.2],['susi',.08],['ahma',.16],['karhu',.08]],night:[['susi',.75],['kettu',.1],['ahma',.15]]},
  rakka:{day:[['poro',.5],['susi',.1],['janis',.2],['ahma',.1],['ilves',.1]],night:[['susi',.8],['ilves',.2]]},
};
// v0.83 spawnaus (päivityslista kohta 2):
// - YÖ: suurin osa (90 %) syntyy 55–85 m päähän ja vaeltaa omia reittejään (huomaa pelaajan tavallisesti); 10 % syntyy 20–30 m päähän,
//   mieluiten puun tai kiven taakse (pelaajasta katsottuna), muuten avoimelle paikalle. Aarnimetsä vetää vihollisia: muualla ehdokas
//   hyväksytään 55 %:n todennäköisyydellä, aarnimetsässä aina; pelaajan ollessa aarnimetsässä tahti 1,5 s ja raja 18.
// - PÄIVÄ: eläimet kuten ennen; vihollisia enintään 2 (aarnimetsässä 3) ja vain tiheässä metsässä, suolla, kankaalla, nummella ja aarnimetsässä.
// v4.65: päivän viholliset vain Aarnimetsässä ja Kalmannummella, harvoin (DAY_FOE_* mobrules.js).
const _spN=[];
function spawnSpot(night){
  if(night&&Math.random()<.1){// lähelle: puun/kiven taakse
    for(let t=0;t<8;t++){const a=Math.random()*TAU,d=20+Math.random()*10,x=TP.pos.x+Math.cos(a)*d,z=TP.pos.z+Math.sin(a)*d;
      nodesNear(x,z,5,_spN);const cov=_spN.find(n=>n.alive&&(n.def.kind==='tree'||n.def.kind==='rock'));
      if(cov){const ux=cov.x-TP.pos.x,uz=cov.z-TP.pos.z,l=Math.hypot(ux,uz)||1,o=cov.def.r*cov.s+1.3,bx=cov.x+ux/l*o,bz=cov.z+uz/l*o;
        if(!pointBlocked(bx,terrainH(bx,bz)+.5,bz))return {x:bx,z:bz,near:1,cover:1};}}
    const a=Math.random()*TAU,d=20+Math.random()*10;return {x:TP.pos.x+Math.cos(a)*d,z:TP.pos.z+Math.sin(a)*d,near:1};}
  const a=Math.random()*TAU,d=night?55+Math.random()*30:38+Math.random()*30;return {x:TP.pos.x+Math.cos(a)*d,z:TP.pos.z+Math.sin(a)*d};}
/* v4.48 moninpeli: isäntä synnyttää olentoja jokaisen maailmassa olevan pelaajan ympärille omalla ajastimellaan (TP.spT) ja laskee rajan
   (cap) vain sen pelaajan lähellä olevista (NM_CAP_R) – sama tiheys kuin yksinpelissä. Vieras ei synnytä mitään (isännän olennot tulevat nukkeina). */
function spawner(dt){if(typeof netGuest==='function'&&netGuest())return;
  nightRoll();const L=typeof netSpawnTargets==='function'?netSpawnTargets():null;if(!L){spawnFor(dt,null);return;}
  for(const T of L){TP=T;try{spawnFor(dt,L);}finally{TP=P;}}}
function spawnFor(dt,L){const own=TP===P;let st=(own?spawnT:TP.spT||0)-dt;if(own)spawnT=st;else TP.spT=st;if(st>0||TP.inDun||TP.dead)return;
  const night=isNight(),inA=TP.zone==='aarni';st=night?(inA?1.2:1.9):2.5;if(own)spawnT=st;else TP.spT=st;   // v1.33: yöllä enemmän (tahti 2,5 → 1,9 s, raja 14 → 18)
  const G=L&&typeof netSpawnGroup==='function'?netSpawnGroup(L,st):null;if(G){if(own)spawnT=G.st;else TP.spT=G.st;}   /* v4.55 moninpeli: ryhmän rajat ja satunnainen tahti (netmobs.js) */
  const alive=mobs.filter(m=>!m.dun&&!m.dead&&m!==boss&&!m.guard&&(!L||dist2(m.pos.x,m.pos.z,TP.pos.x,TP.pos.z)<NM_CAP_R*NM_CAP_R));const cap=night?(inA?22:18):10;
  if(alive.length>=mobCapFor(cap,G,L)||L&&mobTotal()>=MOB_MAX_ALL)return;
  const dayFoes=alive.filter(m=>foeType(m.type,night)).length,dayTry=!night&&Math.random()<DAY_FOE_P,foeFull=G&&G.n>1&&dayFoes>=cap*G.kH;
  for(let tries=0;tries<6;tries++){const sp=spawnSpot(night);if(G&&!netSpawnSafe(sp,L))continue;const x=sp.x,z=sp.z;const h=terrainH(x,z);if(h<.5)continue;
    const b=biomeAt(x,z,h);const tbl=SPAWN[b];if(!tbl)continue;
    if(night&&b!=='aarni'&&!sp.near&&Math.random()>.55)continue;
    let list=night?tbl.night:tbl.day;if(foeFull)list=list.filter(([t])=>MOBDEF[t].ai!=='hostile');
    if(!night){const foeOk=dayTry&&DAY_FOE_BIOMES[b]&&dayFoes<Math.round(DAY_FOE_CAP[b]*(G?G.kH:1));list=list.filter(([t])=>foeType(t,false)===!!foeOk);}   /* v4.65 */
    if(!list.length)continue;const tot=list.reduce((a,[,p])=>a+p,0);
    let r=Math.random()*tot,type=list[0][0];for(const [t,p] of list){if(r<p){type=t;break;}r-=p;}
    if(nearBase(x,z)||nearSite(x,z,50)||moorFightBlock(type,x,z))continue;
    if(type==='karhu'&&mobs.some(o=>o.type==='karhu'&&!o.dead))continue;   // enintään yksi karhu
    if(MOBDEF[type].stalk){if(mobs.some(o=>o.def.stalk&&!o.dead))continue;   /* v1.97: väijyjä (Suonäkki) enintään yksi; nousee lätäköstä (lampare) tai maasta 2 s:ssa */
      let sx=x,sz=z;if(type==='suonakki'){nodesNear(x,z,12,_fellN);const pd=_fellN.find(n=>n.type==='lampare');if(pd){sx=pd.x;sz=pd.z;}}
      const m=spawnMob(type,sx,sz,{noBorn:1});if(m){m.riseT=0;if(sp.near)m.state='idle';}return;}
    if(dist2(x,z,LOC.spawn.x,LOC.spawn.z)<30*30&&(MOBDEF[type].ai==='hostile'||type==='karhu')&&!night)continue;
    const pack=type==='susi'&&night&&!sp.near?2:type==='poro'?3+(Math.random()*3|0):1;/* porot laumoina 3–5 */for(let k=0;k<pack;k++){const m=spawnMob(type,x+(k%3)*1.8,z+(k/3|0)*1.8+k*.3);if(m&&sp.near)m.state='idle';
      if(type==='emakko')for(let j=0,n=2+(Math.random()*3|0);j<n;j++){const pg=spawnMob('porsas',x+1.2+j*.8,z-1+j*.6);pg.mom=m;}}return;}  // emakko + 2–4 porsasta
}
// v3.06: respawnNodes poistettu – kivet arvotaan nukkuessa (regrowForest), poimittavat pickFarTick (resources.js)
/* v4.18 SUORITUSKYKY: ulottuvuudessa aurinko on sammuksissa (environment.js sun.intensity 0), mutta varjokartta piirrettiin silti joka ruutu
   (three r128 ei katso voimakkuutta) – Routaluolan pomotaistelussa ~8900 piirtokutsua → ~60. sunShadowGate: auringon varjo ei päivity
   ulottuvuudessa (shadow.autoUpdate pois, ei shaderien uudelleenkääntöä kuten castShadow-vaihdossa), palatessa päivitys heti. SUN_SH_AUTO = asetusten arvo (applyGfx). */
let sunShWas=true;const DUN_FOG_PAD=8;
/* v4.18 pomotaistelussa soihdut ja tulet lepattavat levottomammin (BATM.k, environment.js) – kahden aallon summa, keskiarvo ennallaan ±BATM_FLK. */
const BATM_FLK=.16;function batmFlick(i){const k=typeof BATM==='undefined'?0:BATM.k;if(k<=0)return 1;return 1+k*BATM_FLK*(Math.sin(playTime*(9.3+i*1.3)+i*2.1)*.6+Math.sin(playTime*(23.7+i*2.9)+i)*.4);}   // SUN_SH_AUTO: settings.js
function sunShadowGate(){const on=!P.inDun;if(on!==sunShWas){sunShWas=on;if(on)sun.shadow.needsUpdate=true;}const au=SUN_SH_AUTO&&on;if(sun.shadow.autoUpdate!==au)sun.shadow.autoUpdate=au;if(!on)sun.shadow.needsUpdate=false;return on;}
const LIGHT_CAP=3.0;let shFrame=0,shNearPrev=false;const ALL_LIGHTS=[...LIGHTS,torchLight,torchFill];
let shYaw0=null;
/* v2.17 KOVA SADE SAMMUTTAA NUOTION: sateessa (wRain > 0,9, sade tai myrsky) taivasalla oleva nuotio/grilli sihisee ja sammuu 4 s:ssa
   (d.out = 1, polttoaine säilyy). Katon alla (sheltered, tarkistus 1 s välein) ei sammu. Uudelleen: E (fireInteract) tai puun lisääminen, kun sade ei osu.
   Ilmoitus enintään 20 s välein ja vain alle 25 m päässä; sihinä ja höyry. */
function fireRainOut(p){if(P.inDun||!(wRain>.9))return false;const d=p.data;if(playTime>=(d.shU||0)){d.shU=playTime+1;d.shd=sheltered(p.x,p.y-.5,p.z);   /* säde lähtee 1,2 m korkeudelta, liekkien yläpuolelta */}return !d.shd;}
let fireRainMsgT=-99;
function fireRainTick(p,dt){const d=p.data;if(!fireLit(p)){d.wetT=0;return;}if(!fireRainOut(p)){d.wetT=0;return;}d.wetT=(d.wetT||0)+dt;
  if(dist2(p.x,p.z,P.pos.x,P.pos.z)<35*35&&Math.random()<dt*4)emitEmber(p.x+(Math.random()-.5)*.5,p.y+.5,p.z+(Math.random()-.5)*.5,'smoke');
  if(d.wetT>=4){d.out=1;d.wetT=0;const near=dist2(p.x,p.z,P.pos.x,P.pos.z)<25*25;if(near){burst(p.x,p.y+.5,p.z,0x9a9a9a,10,2);sfx('hit',.6,.5);}
    if(near&&playTime-fireRainMsgT>20){fireRainMsgT=playTime;msgA('Sade sammutti nuotion (E sytyttää).','warn',{bg:1,ttl:30,ok:()=>!!d.out});}}}
// v2.99 käyttäjä: äänimerkki, kun sulatusuunista tulee valmis harkko tai lasi (paikkamerkki p/rakentaminen/sulatin_valmis)
function smeltDone(p){plSnd('rakentaminen','sulatin_valmis',{pos:{x:p.x,y:p.y+1,z:p.z}});}
function updateStations(dt){if(typeof trashTick==='function')trashTick(dt);   // v4.59 roskakorin tyhjennys (trash.js)
  for(const p of pieces){
    // piirtoetäisyys: kaukana (sumun takana) olevia rakennuksia ei piirretä
    {const far=dist2(p.x,p.z,P.pos.x,P.pos.z)>(farVis()+25)**2;if(far===p.mesh.visible)p.mesh.visible=!far;}
    if(isFirePiece(p.t)){const f=p.mesh.userData.flame,d=p.data;fireRainTick(p,dt);const lit=fireLit(p);f[0].visible=f[1].visible=lit;
      if(p._lit===true&&!lit&&typeof fireOutSmoke==='function')fireOutSmoke(p.x,p.y,p.z);p._lit=lit;   // v3.24 käyttäjä: liekit sammuivat → savupatsas 10–20 s
      if(lit){const u=p.fl||(p.fl={cur:1,target:1,t:Math.random()*.2}),s=flick(u,dt);f[0].scale.set(.9+s*.12,.7+s*.45,.9+s*.12);f[1].scale.set(1,.8+s*.35,1);d.burn+=dt;
        if(dist2(p.x,p.z,P.pos.x,P.pos.z)<35*35){if(Math.random()<dt*3.2)emitEmber(p.x+(Math.random()-.5)*.4,p.y+.7,p.z+(Math.random()-.5)*.4,'spark');if(Math.random()<dt*.9)emitEmber(p.x+(Math.random()-.5)*.2,p.y+1.1,p.z+(Math.random()-.5)*.2,'smoke');}if(d.burn>=FIRE_UNIT){d.burn=0;d.fuel--;if(d.fuel<=0){d.fuel=0;d.ember=EMBER_T;}}   /* v3.02 polttoaine loppui → hiilos */if(p.t!=='patanuotio'){const ck=p.t==='grilli'?GRILL_COOK_K:1;for(const c of d.cook)c.t+=dt*ck;}}   // v3.00 grilli 30 % nopeampi
      emberTick(p,dt);if(p.t==='patanuotio')potTick(p,dt);   // v3.02 hiilos ja keittopata (pot.js)
      const fm=p.mesh.userData.food;if(fm){const bk=FIRE_BURN_K[p.t]||2;for(let i=0;i<fm.length;i++){const c=d.cook[i],m=fm[i];m.visible=!!c;if(c){const r=c.t/c.need;m.material.color.setHex(r<1?(r<.6?0xc9554e:0xb06a42):r<bk?0x7a4524:0x15110f);}}}}
    if(isTorch(p.t)){const f=p.mesh.userData.flame,on=p.data.burn>0;f[0].visible=f[1].visible=on;if(on){p.data.burn=Math.max(0,p.data.burn-dt);const u=p.fl||(p.fl={cur:1,target:1,t:Math.random()*.2}),s=flick(u,dt);f[0].scale.set(.9+s*.15,.7+s*.5,.9+s*.15);f[1].scale.set(1,.8+s*.4,1);
        if(dist2(p.x,p.z,P.pos.x,P.pos.z)<30*30){if(Math.random()<dt*1.8)emitEmber(p.x+(Math.random()-.5)*.15,p.y+1.9,p.z+(Math.random()-.5)*.15,'spark');if(Math.random()<dt*.4)emitEmber(p.x,p.y+2,p.z,'smoke');}}}
    if(p.t==='vedenkeraaja')waterTick(p,dt);   // v3.06
    if(p.t==='katiska'){if(!(typeof netGuest==='function'&&netGuest()))katTick(p,dt);}else   /* v4.47 vieras: saalis isännältä */ if(p.t==='savustin')savTick(p,dt);   // v3.06 fish.js
    if(p.t==='sulatin')smTick(p,dt);   // v3.06 sulatusuunin jono, polttoaine ja lämpötila (smelt.js)
  }
  for(const g of graves){const same=(g.dim||'world')===curDim()&&!g.hid&&(typeof ncGraveShown!=='function'||ncGraveShown(g)),dd=same?Math.sqrt(dist2(g.x,g.z,P.pos.x,P.pos.z)):1e9;g.mesh.visible=same;   /* v2.73 hid: piilossa kuolinkamerassa */   // v1.33 (kohta 13): majakka myös ulottuvuuksissa, hauta näkyy vain omassa tilassaan
    /* v4.34 käyttäjä: majakka ei välähdä esiin 50 m:n rajalla – häivytys BEAM_FADE_D m matkalla + ajallinen fade (BEAM_FADE_IN) */
    const tg=same?1-sstep(GRAVE_BEAM_R-BEAM_FADE_D,GRAVE_BEAM_R,dd):0;g.bk=lerp(g.bk||0,tg,kExp(BEAM_FADE_IN,dt));if(tg===0&&g.bk<.004)g.bk=0;g.beam.visible=g.bk>0;
    if(g.bk>0)graveFx(g,dt,g.bk);}
  if(typeof shxTick==='function')shxTick(dt);   // v4.33 varjovalon ristihäivytys (environment.js)
  for(let i=0;i<LIGHTS.length;i++){const l=LIGHTS[i];{const s=l.userData.src;if(s&&s.move)l.position.set(s.x,s.y,s.z);}   /* v1.23 liikkuvat valot (tulinuoli, palava mob) */
    const u=l.userData.fl||(l.userData.fl={cur:1,target:1,t:Math.random()*.2});{const s=l.userData.src;if(s&&s.fade!==false&&l.userData.base)l.userData.base=s.i*1.15;}l.intensity=!l.userData.base?0:l.userData.base*flick(u,dt)*(.95+Math.sin(playTime*(7+i*1.7)+i*3)*.05)*batmFlick(i)*(typeof shxK==='function'?shxK(i)*realmLK():1)*(typeof gflDay==='function'?gflDay():1);}
  // Pistevalojen varjokartat päivitetään harvemmin (autoUpdate pois, needsUpdate nostetaan itse): pimeällä joka 2. (soihtu) / 3. (tuli) kehys,
  // päivällä harvemmin; vain jos valo palaa. Kun lähin tuli vaihtuu (updateLights), kartta päivitetään heti. Laatutaso (`QUAL`) voi harventaa lisää.
  {shFrame++;const dark=P.inDun||isNight()||indoorK>.5||wDark>.55,q=QUAL.lvl,rate=SET.shRate==='fast'?.5:SET.shRate==='slow'?2.5:1,fT=SET.shRate==='slow'?2:1;
   // Pelaaja (ja hänen varjonsa) on lähimmän tulen varjokameran kantamalla (15 m + marginaali) → tiheä päivitys. Kun pelaaja poistuu kantamalta,
   // kartta päivitetään vielä kerran, jottei pelaajan vanha varjo jää maahan (aiemmin säde oli 9 m ja varjo jäi näkyviin harvan päivityksen ajaksi).
   const nearL=dist2(LIGHTS[0].position.x,LIGHTS[0].position.z,P.pos.x,P.pos.z)<17*17,left=shNearPrev&&!nearL;shNearPrev=nearL;
   // kaukana tulesta: pimeällä 12, päivällä 30 kehyksen välein (ennen 60/120 → tulen lähellä liikkuvien varjot näyttivät jähmettyvän)
   const oN=typeof mgOp==='function'?mgV('N'):1,oT=Math.min(4,Math.ceil(oN*.75)),fF=Math.max(1,Math.round((nearL?(dark?2:4):(dark?12:30)*(SET.shFar?2:1))*(q>=1?2:1)*rate*Math.max(1,oN*.8)));   /* v4.81 lisäoptimointi harventaa myös tulien ja soihdun varjoja (ulottuvuudet) */
   const sunSh=sunShadowGate();
   if(!sunSh){}else if(oN>1){if(shFrame%(SET.shRate==='slow'?Math.max(3,oN):oN)===0)sun.shadow.needsUpdate=true;}   /* v4.77 lisäoptimointi harventaa myös erittäin tarkkoja varjoja */
   else if(SET.shRate==='slow'&&!shUltraOn()&&shFrame%3===0)sun.shadow.needsUpdate=true;
   // v1.44 (lista 4, kohta 30) shFar: paikallaan (ei liikettä, hyökkäystä eikä kameran kääntöä) auringon varjot joka 4. kuva, muuten joka kuva
   else if(SET.shFar&&SET.shRate!=='slow'){const mv=Math.hypot(P.vel.x,P.vel.z)>.2||P.atk||Math.abs(camYaw-(shYaw0??camYaw))>.002;shYaw0=camYaw;if(mv||shFrame%4===0)sun.shadow.needsUpdate=true;}
   if((QUAL.pointShadow||torchSharpOn())&&torchLight.castShadow&&torchLight.intensity>0&&(torchSharpOn()&&oT<2||shFrame%Math.max(fT,oT)===0))torchLight.shadow.needsUpdate=true;   /* v2.45 terävät: joka ruutu */
   if(QUAL.pointShadow){if(LIGHTS[0].intensity>0){if(shFrame%fF===0||shDirty||left)LIGHTS[0].shadow.needsUpdate=true;shDirty=false;}}}
  // Valokatto: pelaajan kohdalle osuva yhteisvalo (summa etäisyyden mukaan vaimennettuna) ei ylitä LIGHT_CAP:ia – päällekkäiset valot eivät kirkastu loputtomiin.
  {let W=0;const ls=ALL_LIGHTS;for(const l of ls)if(l.intensity>0){const d=Math.hypot(l.position.x-P.pos.x,l.position.y-(P.pos.y+1),l.position.z-P.pos.z);W+=l.intensity*Math.pow(Math.max(0,1-d/l.distance),1.5);}
   const k=W>LIGHT_CAP?LIGHT_CAP/W:1;if(k<1)for(const l of ls)l.intensity*=k;if(typeof FLT!=='undefined')FLT.cap=k;}
}
