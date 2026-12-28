'use strict';
/* Hiidenmaa Online – netend.js (v4.53 = m0.10, vaihe 6: nukkuminen, loppujakso, kierrokset, pomomusiikki). Suunnitelma: docs/MONINPELI.md › Vaihe 6.
   Kaikki tämän tiedoston toiminnot palaavat heti, kun NET.mode==='off' (yksinpeli ennallaan). Isäntä päättää, vieras pyytää; viestit vain tapahtumista.
   - NUKKUMINEN (PÄÄTÖS): sänkyyn mennään kuten yksinpelissä (yö, katto, ei vihollisia lähellä – player.js sleepAt), mutta yö kuluu vasta, kun KAIKKI
     unen piiriin kuuluvat pelaajat ovat sängyssä. Unen piirissä = elossa ja ulkona; kuollut tai Hautakummussa/ulottuvuudessa oleva ei estä unta
     (hänen kellonsa hyppää muiden mukana, ei lepoa). Sängyssä odottava makaa (lippu NS_FLAG muille), nousee liikkumalla, E:llä, aamulla tai osumasta.
     Vieras {t:'slp',on} → isäntä laskee (NEND.beds) → kaikille {t:'sln'} "Nimi meni nukkumaan (n/m)". Kun n = m: isäntä {t:'slg',dn} → kaikki sängyssä
     olevat saman häivytyksen ja oman levon (yksinpelin säännöt); isäntä yksin: kello, vihollisten poisto, regrowForest/farmGrow/resinRefillSleep,
     tallennus → {t:'sld'} (metsä kasvoi, istutettujen puiden koot). Kello vieraille env-tasauksena (networld.js hyppy).
   - LOPPUJAKSO: Kalmanvartijan kaatuminen isännällä (endBegin) → {t:'end'} → jokainen ajaa ending.js:n omalla kellollaan samasta hetkestä (ENDG-lukot
     kaikilla). PÄÄTÖS: moninpelissä jokainen voi ohittaa omat lopputekstinsä (END.skip); maailma jatkuu isännällä lopputekstien ja voittoruudun aikana
     (netEndStep → netmobs.js netDeadStep). Voittoruutu ja kuvakaappaukset ovat kunkin omia (vieraan kuvat avaimella 'g:<wid>').
   - KIERROKSET: Kalmanuhri isännän kautta (vieras {t:'cyq'} → isäntä tarkistaa tason NCH.pi:stä ja paikan → {t:'cyr'}), uusi kierros vain kun kaikki
     ovat ulkona (netCycBlock). cycStart isännällä → {t:'cyc',n} → vieras ajaa saman cycStartin (nollaukset, harmaa aalto, oma tehtävälista).
   - POMOMUSIIKKI: alttarin herätys {t:'alw'} → lähellä olevat vieraat altarShow (musiikki alkaa sirpaleista kuten yksinpelissä). Muu pomomusiikki
     toimii nukeilla (main.js musicCtx: BB.m, boss, MUS_FB). */
const NS_REST_T=30,NS_FLAG=131072,NS_TICK=.5,NS_BED_Y=.5,NS_LIFT=.14,NS_FEET=.9,NS_WAKE_T=.6,NS_REQ_TO=6000,NS_ALT_R=80,NE_BUF=64;
const NEND={mode:'off',bed:null,in:false,t0:0,hp0:0,t:0,beds:new Set(),bt:new Map(),go:false,req:0,buf:[],ann:'',slept:new Set(),bsec:new Map()};
function nsOn(){return typeof NET!=='undefined'&&NET.mode!=='off'&&started;}
function nsFlags(){return NEND.in?NS_FLAG:0;}   /* net.js netMyState */
/* sängyn makuupaikka: jalat sängyn jalkopäässä, pää tyynyllä (sängyn paikallinen −z) */
function nsBedPos(p){const a=p.rot*Math.PI/4;return {x:p.x+Math.sin(a)*NS_FEET,z:p.z+Math.cos(a)*NS_FEET,y:(p.y||0)+NS_BED_Y+NS_LIFT,yaw:a};}

/* ---------------- oma sänky ---------------- */
/* player.js sleepAt (tarkistukset tehty): true = moninpeli hoitaa (sänkyyn odottamaan muita) */
function netSleepTry(p){if(!nsOn())return false;if(NEND.in){nsWake('');return true;}nsBedEnter(p);return true;}
function nsBedEnter(p){if(!nsOn()||!p||P.dead||P.inDun)return false;if(P.sit&&typeof sitStand==='function')sitStand();
  NEND.bed=p;NEND.in=true;NEND.t0=playTime;NEND.hp0=P.hp;nsBedHold(0);
  if(NET.mode==='guest')nwUp({t:'slp',on:1});else nsHostSet(NET.id,true);return true;}
function nsPoseOff(){if(typeof fig!=='undefined'&&fig&&fig.g){fig.g.rotation.order='XYZ';fig.g.rotation.x=0;}}
/* nousu sängyn viereen vapaalle paikalle (quiet = unen päätteeksi, isäntä tyhjentää listan itse) */
function nsWake(why,quiet){if(!NEND.in)return;const p=NEND.bed;NEND.in=false;NEND.bed=null;nsPoseOff();
  if(p&&!P.dead&&!P.inDun){const a=p.rot*Math.PI/4,y0=p.y||0;let ok=null;
    for(const [lx,lz] of [[1.15,0],[-1.15,0],[0,1.7],[0,-1.7]]){const x=p.x+lx*Math.cos(a)+lz*Math.sin(a),z=p.z-lx*Math.sin(a)+lz*Math.cos(a);if(typeof sitFree!=='function'||sitFree(x,z,y0)){ok=[x,z];break;}}
    if(!ok)ok=[p.x+Math.cos(a)*1.15,p.z-Math.sin(a)*1.15];P.pos.set(ok[0],groundAt(ok[0],ok[1],.38,y0+.6),ok[1]);P.vel.set(0,0,0);P.vy=0;P.onGround=true;}
  if(!quiet&&typeof NET!=='undefined'){if(NET.mode==='guest')nwUp({t:'slp',on:0});else if(NET.mode==='host')nsHostSet(NET.id,false);}
  if(why)msg(why,'warn');}
/* player.js updatePlayer: liike tai hyppy nostaa sängystä */
function nsBedMove(mv){if(NEND.in&&mv&&state==='play'&&playTime-NEND.t0>NS_WAKE_T&&!NEND.go)nsWake('');}
/* player.js updatePlayer (istumisen jälkeen): paikka lukittu sänkyyn, hahmo makaa */
function nsBedHold(dt){if(!NEND.in)return;const p=NEND.bed;
  if(!nsOn()||P.dead||P.inDun||!p||!pieces.includes(p)){nsWake('',!nsOn());NEND.beds.clear();return;}
  if(!NEND.go){if(P.hp<NEND.hp0-.5){nsWake('Heräsit – jokin hyökkäsi kimppuusi!');return;}if(!isNight()){nsWake('Aamu koitti.');return;}}
  NEND.hp0=P.hp;const b=nsBedPos(p);P.pos.set(b.x,b.y,b.z);P.vel.set(0,0,0);P.vy=0;P.onGround=true;P.kbx=P.kbz=0;P.yaw=b.yaw;P.crouch=false;
  if(typeof fig!=='undefined'&&fig&&fig.g){fig.g.rotation.order='YXZ';fig.g.rotation.x=-Math.PI/2;}}
/* muiden hahmot (netplayers.js npTick): makaa sängyssä */
function nsNpPose(o,fl){const g=o.f.g;if((fl&NS_FLAG)&&!(fl&16)){g.rotation.order='YXZ';g.rotation.x=-Math.PI/2;g.rotation.z=0;o.nsB=1;}
  else if(o.nsB){o.nsB=0;if(!o.dD){g.rotation.order='XYZ';g.rotation.x=0;}}}

/* ---------------- isäntä: kuka nukkuu ---------------- */
/* unen piirissä: elossa ja ulkona (sijaintiviesti: 4 = liput, 7 = tila) */
function nsElig(s){return Array.isArray(s)&&!((s[4]|0)&16)&&!s[7];}
function nsCount(){let n=0,m=0;if(!P.dead&&!P.inDun){m++;if(NEND.beds.has(NET.id))n++;}
  for(const g of NET.conns.values()){if(!g.joined||!nsElig(g.s))continue;m++;if(NEND.beds.has(g.id))n++;}return {n,m};}
function nsHostSet(id,on){if(!!on===NEND.beds.has(id))return;if(on){NEND.beds.add(id);NEND.bt.set(id,performance.now());}else NEND.beds.delete(id);const c=nsCount();
  const e={t:'sln',id,on:on?1:0,n:c.n,m:c.m};nsAnnounce(e);nwAll(e);NEND.t=0;}
function nsAnnounce(e){const me=typeof NET!=='undefined'&&e.id===NET.id,nm=me?'':nwName(e.id),c=`(${e.n|0}/${e.m|0})`;
  const t=me?(e.on?`Menit nukkumaan ${c}. Yö kuluu, kun kaikki ovat sängyssä.`:`Nousit sängystä ${c}.`):(e.on?`${nm} meni nukkumaan ${c}`:`${nm} nousi sängystä ${c}`);
  msg(t.slice(0,90),e.on?'loot':undefined);}
function nsHostTick(){nsRestTick();for(const id of [...NEND.beds]){if(id===NET.id){if(!NEND.in||P.dead||P.inDun)NEND.beds.delete(id);continue;}const g=NET.conns.get(id);if(!g||!g.joined||!nsElig(g.s)||!((g.s[4]|0)&NS_FLAG)&&performance.now()-(NEND.bt.get(id)||0)>2000)NEND.beds.delete(id);}   /* sijaintiviesti voi tulla hetken jäljessä */
  if(NEND.go||!NEND.beds.size||!isNight()||(typeof END!=='undefined'&&END.ph))return;const c=nsCount();if(c.n>0&&c.n>=c.m)nsGo();}
function nsGo(){NEND.go=true;for(const id of NEND.beds)NEND.slept.add(nsUid(id));const dn=dayN+1;nwAll({t:'slg',dn});nsSleepRun(dn);}
/* unen suoritus kaikilla: sängyssä olleille häivytys ja oma lepo (sleepAt-säännöt), isännälle maailman yö */
function nsSleepRun(dn){const me=NEND.in,host=NET.mode==='host';
  const world=()=>{if(host){flags.sleptN=nightId();dayT=.23;dayN=dn;NEND.beds.clear();NEND.bt.clear();   /* v4.71 edellisen yön nukkujat pois heti (KORJAUKSET 277) */for(const m of [...mobs])if(m.def.ai==='hostile'&&!m.dun)mobRemove(m);
      const gr=regrowForest(),ts=nodes.filter(n=>n.planted&&n.alive&&n.gst!=null).map(n=>[n.id,nwR(n.s),n.gst|0]),gw=gr.planted+gr.revived?1:0;NEND.gw=gw;
      try{saveGame(true);}catch(e){console.error(e);}nwAll({t:'sld',dn,gw,ts});}
    else{flags.sleptN=nightId();dayT=.23;dayN=dn;}};
  if(!me){if(host)world();NEND.go=false;return;}
  const sh=HOME.inside&&!HOME.grey?(HOME.lvl===2?.2:HOME.lvl===1?.1:0):0;P.lockT=playTime+2.9;
  fadeTo(()=>{world();const wb=NEND.bed;nsWake('',true);NEND.go=false;wakeStart(wb||null,2);   /* v4.85 kaikki heräävät yhtä aikaa (gestures.js) */bump('nights');if(!flags.dream){flags.dream=1;setTimeout(dreamHint,3200);}P.buffs.levannyt=420;P.hunger=Math.max(20,P.hunger-15);
    const h0=P.hp;P.hp=Math.min(maxHp(),P.hp+maxHp()*sh);if(P.hp>h0+.5)setTimeout(()=>msg(`Nukuit ${sh>=.2?'lämpimässä kodissa':'mukavassa lämmössä'}: terveys +${Math.round(P.hp-h0)}.`,'loot'),900);
    msg(`Päivä ${dayN} alkaa.`+(host&&NEND.gw?' Metsä on kasvanut yön aikana.':''));},2000);}

/* ---------------- yön mörkö pelaajittain (v4.54, käyttäjä 16.12.) ----------------
   PÄÄTÖS: sängyssä yön aikana vähintään NS_REST_T s ollut (tai sängyssä yön kuluessa) lasketaan nukkuneeksi, vaikka yö ei kuluisi muiden takia.
   Mörkö arvotaan kerran yössä kuten yksinpelissä, mutta vain niiden kesken, jotka eivät nyt ole sängyssä eivätkä ole nukkuneet tänä yönä (elossa, ulkona).
   Kohteeksi pelaaja, jolla on eniten valvottuja öitä (SCARY_MISS → 90 %), tasatilanteessa arvonta; syntyy hänen lähelleen ja jahtaa häntä.
   Valvotut yöt pelaajittain: isäntä flags.missN, vieraat flags.nmiss[uid] (isännän maailmassa). Kasvu ja malmit vain, kun yö kuluu (kaikki sängyssä). */
function nsUid(id){return id===NET.id?'h':(NET.conns.get(id)||{}).uid||id;}
function nsInBed(id){return id===NET.id?NEND.in:NEND.beds.has(id);}
function nsRestTick(){if(!isNight())return;for(const id of NEND.beds){const u=nsUid(id),t=(NEND.bsec.get(u)||0)+NS_TICK;NEND.bsec.set(u,t);if(t>=NS_REST_T)NEND.slept.add(u);}}
function nsMiss(u){const M=flags.nmiss;return u==='h'?flags.missN|0:(M&&M[u])|0;}   /* sulut: M&&(M[u]|0) palauttaa undefined ilman taulua (KORJAUKSET 259) */
function nsMissSet(u,v){if(u==='h'){flags.missN=v;return;}const M=flags.nmiss||(flags.nmiss={});if(v)M[u]=v;else delete M[u];}
/* ai.js nightRoll: true = moninpeli hoitaa (isäntä ja vähintään yksi vieras) */
function netNightRoll(){if(typeof NET==='undefined'||NET.mode!=='host'||typeof NMOB==='undefined'||!NMOB.tg.size)return false;
  const ids=[NET.id,...[...NET.conns.values()].filter(g=>g.joined).map(g=>g.id)];
  if(!isNight()){if(flags.nCur!=null){for(const id of ids){const u=nsUid(id);tiredAdd(u,NEND.slept.has(u));nsMissSet(u,NEND.slept.has(u)?0:Math.min(9,nsMiss(u)+1));}flags.nCur=null;NEND.slept.clear();NEND.bsec.clear();}return true;}
  const n=nightId();if(flags.nCur!==n){flags.nCur=n;flags.nRollAt=.15+Math.random()*.6;flags.nRolled=0;NEND.slept.clear();NEND.bsec.clear();tiredNote(P);for(const id of ids){const T=id!==NET.id&&NMOB.tg.get(id);if(T)tiredNote(T);}}
  if(flags.nRolled)return true;const into=dayT>.5?(dayT-.79)/.42:(dayT+.21)/.42;if(into<flags.nRollAt)return true;flags.nRolled=1;
  const C=[];for(const id of ids){const T=id===NET.id?P:NMOB.tg.get(id);if(!T||T.dead||T.inDun||nsInBed(id)||NEND.slept.has(nsUid(id)))continue;C.push({id,T,u:nsUid(id)});}
  if(!C.length)return true;const mx=Math.max(...C.map(c=>nsMiss(c.u))),ch=mx>=SCARY_MISS?SCARY_MISS_CH:SCARY_CH;if(Math.random()>=ch)return true;
  const top=C.filter(c=>nsMiss(c.u)===mx),t=top[(Math.random()*top.length)|0];
  TP=t.T;let m=null;try{m=spawnScary(true);}finally{TP=P;}
  if(m){nsMissSet(t.u,0);m.tgId=t.id===NET.id?'':t.id;m.tgC=null;m.tgN=playTime+60;NEND.scary={id:t.id,m};}   /* jahtaa juuri häntä (netmobs.js netMobTgt) */
  return true;}

/* ---------------- loppujakso ---------------- */
/* ending.js endBegin: isäntä kertoo kaikille; moninpelissä jokainen voi ohittaa omat lopputekstinsä */
function netEndEv(m){if(typeof NET==='undefined'||NET.mode==='off')return;END.skip=true;if(NET.mode==='host'&&nwAny())nwAll({t:'end',k:m&&m.nid||0});}
/* main.js frame: lopputekstien ja voittoruudun aikana maailma jatkuu muille (true = hoidettu) */
function netEndStep(dt){if(typeof NET==='undefined'||!(netGuest()||NET.mode==='host'&&nwAny())||typeof netDeadStep!=='function')return false;
  if(!(typeof netFrozenM==='function'&&netFrozenM()))netDeadStep(dt);return true;}
/* vieras poistuu kesken loppujakson: peittävät ruudut ja lukot pois (ei voittoruutua) */
function netEndAbort(){if(typeof END==='undefined'||!END.ph)return;END.ph=0;END.post=null;END.op=0;endSkipBtn(false);endWhite(0);if(END.el){END.el.hidden=true;END.el.style.opacity=0;}endImgsClear();
  ENDG.god=ENDG.lock=ENDG.noSave=ENDG.mute=0;ENDG.q=[];if(typeof MUS_FB!=='undefined')MUS_FB.vd=null;}
/* ending.js shotKey: vieraan kuvakaappaukset omaan avaimeen (ei isännän maailman paikkaa) */
function netShotKey(){return typeof NET!=='undefined'&&NET.mode==='guest'&&typeof NCH!=='undefined'&&NCH.wid?'g:'+NCH.wid:'';}

/* ---------------- kierrokset ---------------- */
function nsWhoInside(skip){if(P.inDun&&skip!==NET.id)return NET.name;for(const g of NET.conns.values())if(g.joined&&g.id!==skip&&Array.isArray(g.s)&&g.s[7])return g.name;return '';}
/* cycle.js cycAltarUse (isäntä): uusi kierros vain, kun kaikki ovat ulkona (ulottuvuudet luodaan uudelleen) */
function netCycBlock(){if(typeof NET==='undefined'||NET.mode!=='host')return false;const w=nsWhoInside('');if(!w)return false;msg(`Kaikkien on oltava ulkona – ${w} on vielä syvyyksissä.`.slice(0,90),'warn');return true;}
/* cycle.js cycStart (isäntä): kaikille sama nollaus ja harmaa aalto */
function netCycEv(n){if(typeof NET!=='undefined'&&NET.mode==='host'&&nwAny())nwAll({t:'cyc',n});}
/* netdun.js netAltarG (vieras, pahuus voitettu): Kalmanuhrit isännän kautta – uhrit lähtevät vasta vahvistuksesta */
function netCycG(){if(!netGuest())return false;if(performance.now()-NEND.req<NS_REQ_TO)return true;const L=cycNextLvl();if((boss&&!boss.dead)||(typeof END!=='undefined'&&END.ph))return true;   /* kaatuneen pomon nukke maatuu vielä (KORJAUKSET 220) */
  if(L==null){msg('Pahuus on kukistettu lopullisesti. Kehä lepää.');return true;}if(playerLevel()<L){msg(`Kehä on hiljainen. Pahuuden voi herättää tasolla ${L}.`,'warn');return true;}
  const need=cycOffer();if(!hasReq({kalmanuhri:need})){msg(`Tarvitset ${need} Kalmanuhria (työpenkki, taso 40).`,'warn');return true;}
  NEND.req=performance.now();nwUp({t:'cyq',n:need});return true;}
/* actions.js altarWake (isäntä): sirpaleet asetettu → lähellä olevien vieraiden pomomusiikki ja ilmoitus */
function netAltarEv(){if(typeof NET!=='undefined'&&NET.mode==='host'&&nwAny())nwAll({t:'alw'});}

/* ---------------- viestit ---------------- */
function netEndData(pid,d){const g=NET.conns.get(pid);switch(d.t){
  case 'slp':{if(!g)return true;if(d.on&&(!isNight()||!nsElig(g.s)||NEND.go))return true;nsHostSet(pid,!!d.on);return true;}
  case 'cyq':{const T=typeof NMOB!=='undefined'&&NMOB.tg.get(pid),L=LOC.circle,need=cycOffer(),Lv=cycNextLvl(),pi=typeof NCH!=='undefined'&&NCH.pi.get(pid),lv=pi?pi.l|0:0;let why='';
    if(!flags.boss||(boss&&!boss.dead)||(typeof END!=='undefined'&&END.ph))why='Kehä on hiljainen nyt.';else if(Lv==null)why='Pahuus on kukistettu lopullisesti. Kehä lepää.';
    else if(!T||T.dead||T.dim||dist2(T.pos.x,T.pos.z,L.x,L.z)>12*12)why='Liian kaukana alttarista.';else if(lv<Lv)why=`Kehä on hiljainen. Pahuuden voi herättää tasolla ${Lv}.`;
    else if((d.n|0)!==need)why=`Tarvitset ${need} Kalmanuhria.`;else{const w=nsWhoInside(pid);if(w)why=`Kaikkien on oltava ulkona – ${w} on vielä syvyyksissä.`;}
    if(why){nwTo(pid,{t:'cyr',why:why.slice(0,90)});return true;}
    nwTo(pid,{t:'cyr',ok:1,n:need});cycStart();return true;}
  }return false;}
const NE_GT=new Set(['sln','slg','sld','end','cyc','cyr','alw']);
function netEndDataG(d){if(!NE_GT.has(d.t))return false;
  if(!(started&&NETW.ready)){if(NEND.buf.length<NE_BUF)NEND.buf.push(d);return true;}   /* maailma latautuu vielä */
  switch(d.t){
  case 'sln':if(typeof d.id==='string')nsAnnounce(d);break;
  case 'slg':{const dn=d.dn|0;if(dn>0&&dn<=dayN+2){NEND.go=true;nsSleepRun(dn);}break;}
  case 'sld':{if(d.gw)setTimeout(()=>msg('Metsä on kasvanut yön aikana.','loot'),1200);let ch=false;
    if(Array.isArray(d.ts))for(const r of d.ts.slice(0,500)){if(!Array.isArray(r))continue;const n=nwNode(r[0]),s=+r[1];if(!n||!n.alive||!(s>0&&s<5))continue;n.gst=r[2]|0;if(Math.abs(n.s-s)>.001){moveNode(n,n.x,n.z,s);syncNodeY(n);ch=true;}}
    if(ch&&typeof markShadowDirty==='function')markShadowDirty();break;}
  case 'end':{if(END.ph)break;if(NEND.in)nsWake('',true);const m=d.k?mobs.find(x=>x.nid===d.k)||null:null;flags.boss=1;endBegin(m);if(typeof bossDefeated==='function')bossDefeated();break;}
  case 'cyc':{const n=d.n|0;if(n<1||n<=cycN())break;flags.cyc=n-1;cycStart();break;}
  case 'cyr':{NEND.req=0;if(!d.ok){if(d.why)msg(String(d.why).slice(0,90),'warn');break;}const n=clamp(d.n|0,1,99);payReq({kalmanuhri:n});invDirty=true;break;}
  case 'alw':{const L=LOC.circle;if(typeof ND!=='undefined'&&ND.req&&ND.req.k==='alt')break;   /* itse asetetut sirpaleet: altarShow tulee vahvistuksesta */
    if(!P.inDun&&dist2(P.pos.x,P.pos.z,L.x,L.z)<NS_ALT_R*NS_ALT_R)altarShow();else circleStones.forEach(r=>r.material=MAT.glow);break;}
  }return true;}

/* ---------------- tick (net.js netTick) ---------------- */
function netEndTick(dt){if(NEND.mode!==NET.mode){NEND.mode=NET.mode;NEND.beds.clear();NEND.slept.clear();NEND.bsec.clear();NEND.go=false;NEND.buf=[];NEND.req=0;}if(NET.mode==='off')return;
  if(NET.mode==='guest'&&NEND.buf.length&&started&&NETW.ready){const B=NEND.buf;NEND.buf=[];for(const d of B)try{netEndDataG(d);}catch(e){console.error(e);}}
  if(typeof END!=='undefined'&&END.ph===1&&P.dead&&state==='dead'&&typeof respawn==='function')respawn();   /* loppujakso alkoi kuolleena: herätään ennen lopputekstejä */
  NEND.t-=dt;if(NEND.t>0)return;NEND.t=NS_TICK;if(NET.mode==='host')nsHostTick();}
