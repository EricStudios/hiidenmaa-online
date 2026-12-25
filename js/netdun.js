'use strict';
/* Hiidenmaa Online – netdun.js (v4.52 = m0.09, vaihe 5: Hautakumpu ja ulottuvuudet moninpelissä). Suunnitelma: docs/MONINPELI.md › Vaihe 5.
   Kaikki tämän tiedoston toiminnot palaavat heti, kun NET.mode==='off' (yksinpeli ennallaan).
   - TILAT: '' = ulkona, 'dun' = Hautakumpu, 'portal1'…'portal3' = ulottuvuudet (netmobs.js nmMDim/nmTDim). Tilat ovat kartalla eri paikoissa (DUN + 230 m välein),
     joten isäntä voi pitää useita auki yhtä aikaa. Pelaajat näkevät toisensa vain samassa tilassa (netplayers.js).
   - ISÄNTÄ LATAA TILAN, kun joku on siellä (ndSync): Hautakummun olennot (dunSpawnAll) tai ulottuvuus (ensureRealm + spawnRealmMobs). Kun viimeinenkin
     lähtee, tilan olennot poistuvat ja ulottuvuuspomo paranee (kuten yksinpelissä poistuessa). Isännän oma sisään/ulos menee samaa reittiä (netDunMobs).
     Isäntä laskee olennot ja pomot kaikissa ladatuissa tiloissa; vieraat näkevät oman tilansa olennot nukkeina (netmobs.js), tehosteet bfx-tapahtumina (netboss.js).
   - VIERAS PYYTÄÄ: portti {t:'pu'} (isäntä ajaa portalCore:n vieraan avaimilla – avaimet tarkistetaan isännän tiedosta g.val; vastaus 'pur' → vieras poistaa
     käytetyt avaimet ja näyttää tuloksen portalShow), alttari {t:'alt'} (3 sirpaletta g.val:sta → 'alr'), Kalmanpesän isku {t:'spw'} (isäntä spwDamage, XP 'ndx').
   - YHTEISET LIPUT (siemenet rs, lukot lk/rl, kaatuneet pomot rb, murskatut pesät sd, arkkujen määrä rnc, sirpale- ja hiidenkiviarkut, alttari): isäntä vertaa
     ND_SYNC_T s välein ja lähettää vain muuttuessa ({t:'ndf'}). Ulottuvuus rakennetaan vieraalla samasta siemenestä → sama pohja, samat arkut.
   - ARKUT JA TYNNYRIT: varaus kuten maailman löytöarkuilla (networld.js netFoundOpen); kansi aukeaa muillekin sisällön tullessa (foundVis + landmarks.js lidStage).
   - POMON KAATO: avain putoaa maahan pomon kohdalle (kirjanpito: maailman esine, kuka tahansa poimii), voitto kaikille ({t:'bv'}), XP osallistujille (netchar.js). */
const ND_SYNC_T=.5,ND_USE_R=9,ND_SPW_R=6,ND_SPW_NEAR=26,ND_REQ_TO=6000,ND_HIT_GAP=.22,ND_SPW_DMG=60;
const ND={live:new Set(),t:0,fs:'',req:null,buf:[]};

/* ---------------- YHTEISET ---------------- */
/* luolaston/ulottuvuuden olennot: true = verkko hoitaa (isäntä lataa tilat, vieraalla nuket), false = yksinpeli */
function netDunMobs(){if(typeof NET==='undefined'||NET.mode==='off')return false;if(NET.mode==='host')ndSync();return true;}
/* Kalmanpesän herätys: vieras ei koskaan, isäntä vieraiden kanssa kaikissa tiloissa (ndTick → ndSpwAll); yksin isännöidessä kuten yksinpelissä */
function netDunSpw(){if(typeof NET==='undefined'||NET.mode==='off')return false;return NET.mode==='guest'||!!NMOB.tg.size;}
/* arkun/tynnyrin/hautakirstun kansi auki, kun toisen pelaajan avaama sisältö tulee (fc) */
function foundVis(k){k=String(k||'');const s=/^sarc:(\d)$/.exec(k);
  if(s){const i=+s[1];if(sarcs[i]&&flags.sarc)flags.sarc[i]=1;return;}
  if(!/^(portal\d|barrow):/.test(k))return;fo('rc')[k]=1;}   /* kannen asento tulee sisällöstä (landmarks.js lidStage) */
/* tehoste tilaan, jossa ei ole olentoa (Kalmanpesä): sama jono kuin pomoilla (netboss.js nbTick) */
function ndFx(dim,e){if(!netHost()||!nwAny()||!nwFin(+e.x,+e.z))return;e.dm=dim;e.x0=nwR(e.x);e.z0=nwR(e.z);NB.q.push(e);}

/* ---------------- ISÄNTÄ ---------------- */
function ndOcc(){const o=new Set();if(P.inDun)o.add(String(P.realm||'dun'));for(const T of NMOB.tg.values())if(T.dim==='dun'||REALMS[T.dim])o.add(T.dim);return o;}
/* v4.57 uusiutumisjono (dungeons.js mobRespawnTick): alue 'barrow' = tila 'dun'; ladattu = isäntä tai vieras siellä; lähellä = kuka tahansa tilan pelaaja */
function ndAreaDim(a){return a==='barrow'?'dun':a;}
function ndAreaLive(a){return netHost()&&ND.live.has(ndAreaDim(a));}
function ndAreaNear(a,x,z,R){const d=ndAreaDim(a),r2=R*R;if(P.inDun&&String(P.realm||'dun')===d&&dist2(x,z,P.pos.x,P.pos.z)<r2)return true;
  if(!netHost())return false;for(const T of NMOB.tg.values())if(T.dim===d&&!T.dead&&dist2(x,z,T.pos.x,T.pos.z)<r2)return true;return false;}
function ndHas(d){return mobs.some(m=>m.dun&&!m.dead&&nmMDim(m)===d);}
function ndLoad(d){if(d==='dun'){dunSpawnAll();return;}if(!REALMS[d])return;if(!BUILT[d])netBusy(45);/* v4.79 isännän koneella voi kestää: vieraat odottavat */const R=ensureRealm(d);if(ndHas(d))return;   /* jo auki (esim. moninpeli avattiin ulottuvuudessa) */
  if(R.spw){R.spw.t=SPW_T-2;R.spw.list=[];}spawnRealmMobs(d);}
function ndUnload(d){for(const m of [...mobs]){if(!m.dun||nmMDim(m)!==d)continue;if(m.def.ai==='rboss'&&!m.dead)delete fo('rbHp')[m.realm];mobRemove(m);}   /* poistuminen parantaa pomon (v1.33) */
  if(d!=='dun')for(const f of FIRELINES)if(f.R===BUILT[d])f.t=0;}
function ndSync(){if(!netHost())return;const o=ndOcc();
  for(const d of [...ND.live])if(!o.has(d)){ND.live.delete(d);ndUnload(d);}
  for(const d of o)if(!ND.live.has(d)){ND.live.add(d);ndLoad(d);}}
/* yhteiset liput: vain muuttuessa */
function ndFlags(){return {rs:fo('rs'),rl:fo('rl'),lk:fo('lk'),rb:fo('rb'),sd:fo('sd'),rnc:fo('rnc'),sirpC:flags.sirpC||null,hkC:flags.hkC||null,altarSt:flags.altarSt?1:0,sinetti:flags.sinetti?1:0,boss:flags.boss?1:0};}
function ndFlagScan(){if(!nwAny())return;const s=JSON.stringify(ndFlags());if(s===ND.fs)return;ND.fs=s;nwAll({t:'ndf',f:JSON.parse(s)});}
function ndSpwAll(dt){if(!NMOB.tg.size)return;
  for(const id of ND.live){const R=BUILT[id],S=R&&R.spw;if(!S)continue;let near=false;
    for(const T of [P,...NMOB.tg.values()]){if(nmTDim(T)!==id||T.dead||(T===P?P.spawnProt>0:T.spawnProt))continue;if(dist2(S.x,S.z,T.pos.x,T.pos.z)<ND_SPW_NEAR*ND_SPW_NEAR){near=true;break;}}
    spwStep(id,S,dt,near);}}
function ndTick(dt){if(netGuest()){if(ND.buf.length&&started&&NETW.ready){const B=ND.buf;ND.buf=[];for(const d of B)try{netDunDataG(d);}catch(e){console.error(e);}}return;}if(!netHost())return;const run=state==='play'||state==='dead';if(run&&!netHostPaused())ndSpwAll(dt);
  ND.t-=dt;if(ND.t>0)return;ND.t=ND_SYNC_T;ndSync();ndFlagScan();}
/* kuolleena maailma jatkuu (netmobs.js netDeadStep): tulilinjat */
function ndDeadStep(dt){if(typeof NET==='undefined'||NET.mode==='off')return;updateFireLines(dt);}
/* pomon avain: moninpelissä maahan pomon kohdalle (ei isännän reppuun, vaikka vieras kaatoi) */
function ndKeyDrop(k,m){if(!netHost()||!nwAny())return false;spawnDrop(k,1,m.pos.x,m.pos.y+1.2,m.pos.z);return true;}
/* ulottuvuuspomo kaatui: liput heti, voitto kaikille (bossVictory: rauha, kun kaikki pomot ovat kaatuneet) */
function ndBossDown(m){if(!netHost()||!nwAny())return;ndFlagScan();nbFx(m,{k:'msg',m:`${m.def.n} on kaatunut!`,c:'loot'});const k=REALMS[m.realm]&&REALMS[m.realm].key;
  if(k&&ITEMS[k])nbFx(m,{k:'msg',m:`${ITEMS[k].n} putosi – se avaa seuraavan portin.`,c:'loot'});nwAll({t:'bv',k:m.type});}
function ndXpTo(pid,n,w,m){nwTo(pid,{t:'ndx',n:n|0,w:String(w||'').slice(0,40),m:String(m||'').slice(0,90)});}
/* vieraan pyynnöt (palauttaa true, jos viesti kuului tänne) */
function netDunData(pid,d){const T=NMOB.tg.get(pid),g=NET.conns.get(pid);
  switch(d.t){
  case 'pu':{const id=String(d.id||''),D=REALMS[id],L=D&&LOC[id];if(!D||!T||!g||!L||T.dead||T.dim||dist2(T.pos.x,T.pos.z,L.x,L.z)>ND_USE_R*ND_USE_R){nwTo(pid,{t:'pur',id,no:1});return true;}
    const h=new Set(Array.isArray(d.h)?d.h.filter(it=>typeof it==='string'&&g.val&&(g.val[it]|0)>0):[]),put=[];   /* avaimet isännän tiedosta (g.val), ei vieraan sanasta */
    const o=portalCore(id,it=>h.has(it),it=>{h.delete(it);put.push(it);g.val[it]=Math.max(0,(g.val[it]|0)-1);});
    if(o.r==='enter')ensureRealm(id);   /* siemen, arkkujen määrä, sirpaleiden ja hiidenkiven paikat isännältä */
    ND.fs='';ndFlagScan();nwTo(pid,{t:'pur',id,o,f:ndFlags()});return true;}
  case 'alt':{const L=LOC.circle;if(!T||!g||T.dead||T.dim||dist2(T.pos.x,T.pos.z,L.x,L.z)>12*12){nwTo(pid,{t:'alr'});return true;}
    if(flags.boss){nwTo(pid,{t:'alr',r:'cyc'});return true;}if(boss){nwTo(pid,{t:'alr'});return true;}
    let take=0;if(!flags.altarSt){if(!g.val||(g.val.kruunusirpale|0)<3){nwTo(pid,{t:'alr',r:'need'});return true;}take=3;g.val.kruunusirpale-=3;}
    altarWake();if(dist2(P.pos.x,P.pos.z,L.x,L.z)<80*80&&!P.inDun)altarShow();else circleStones.forEach(r=>r.material=MAT.glow);
    ND.fs='';ndFlagScan();nwTo(pid,{t:'alr',r:'ok',take});return true;}
  case 'spw':{const id=String(d.id||''),R=BUILT[id],S=R&&R.spw;if(!S||!T||T.dead||T.dim!==id||!nwFin(+d.d)||dist2(T.pos.x,T.pos.z,S.x,S.z)>ND_SPW_R*ND_SPW_R)return true;
    const now=performance.now()/1000;if(now-(T.spwT||-9)<ND_HIT_GAP)return true;T.spwT=now;spwDamage(id,clamp(+d.d,0,ND_SPW_DMG),pid);ndFlagScan();return true;}
  }
  return false;}

/* ---------------- VIERAS ---------------- */
function ndBusy(){return !!ND.req&&performance.now()-ND.req.at<ND_REQ_TO;}
function netPortalG(id){if(!netGuest())return false;if(ndBusy())return true;nwValSend(true);ND.req={k:'pu',id,at:performance.now()};
  nwUp({t:'pu',id,h:REALMS[id].locks.map(L=>L.it).filter(it=>invCount(it)>0)});return true;}
function netAltarG(){if(!netGuest())return false;if(flags.boss&&typeof netCycG==='function')return netCycG();   /* v4.53 Kalmanuhri isännän kautta (netend.js) */if(ndBusy())return true;nwValSend(true);ND.req={k:'alt',at:performance.now()};nwUp({t:'alt'});return true;}
function netSpwHitG(id,dmg){if(!netGuest())return false;nwUp({t:'spw',id,d:nwR(dmg)});return true;}
const ND_OBJ=(v,f)=>{const o={};if(v&&typeof v==='object')for(const k in v)if(k==='dun'||REALMS[k]){const x=f(v[k]);if(x!==undefined)o[k]=x;}return o;};
const ND_NUM=x=>typeof x==='number'&&isFinite(x)?x:undefined;
/* isännän liput vieraalle (korvaa, ei yhdistä: myös poistuneet näkyvät) */
function ndApply(f){if(!f||typeof f!=='object')return;
  flags.rs=ND_OBJ(f.rs,ND_NUM);flags.rl=ND_OBJ(f.rl,ND_NUM);flags.rb=ND_OBJ(f.rb,ND_NUM);flags.sd=ND_OBJ(f.sd,ND_NUM);flags.rnc=ND_OBJ(f.rnc,ND_NUM);
  flags.lk=ND_OBJ(f.lk,v=>{if(!v||typeof v!=='object')return undefined;const o={};for(const it in v)if(ITEMS[it])o[it]=1;return o;});
  flags.sirpC=Array.isArray(f.sirpC)?f.sirpC.filter(n=>Number.isInteger(n)).slice(0,6):undefined;if(!flags.sirpC)delete flags.sirpC;
  if(f.hkC&&typeof f.hkC==='object')flags.hkC=ND_OBJ(f.hkC,ND_NUM);else delete flags.hkC;
  const al=f.altarSt?1:0;if(al!==(flags.altarSt?1:0)){flags.altarSt=al;if(typeof syncAltar==='function')syncAltar();}flags.sinetti=f.sinetti?1:0;if('boss' in f)flags.boss=f.boss?1:0;
  for(const id of REALM_IDS){setPortalLook(id);if(flags.sd[id]&&BUILT[id]&&BUILT[id].spw)spwBreak(id);}}
const ND_GT=new Set(['pur','alr','ndf','ndx','bv']);
function netDunDataG(d){if(!ND_GT.has(d.t))return false;
  if(!(started&&NETW.ready)){if(ND.buf.length<64)ND.buf.push(d);return true;}   /* maailma latautuu vielä */
  switch(d.t){
  case 'ndf':ndApply(d.f);break;
  case 'pur':{ND.req=null;if(d.no||!d.o||!REALMS[d.id]){msg('Et ylety porttiin nyt.','warn');break;}ndApply(d.f);const o=d.o;
    o.put=Array.isArray(o.put)?o.put.filter(it=>ITEMS[it]):[];for(const it of o.put)invRemove(it,1);if(o.put.length)nwValSend(true);   /* avain lukkoon vasta isännän vahvistettua */
    o.need=Array.isArray(o.need)?o.need.filter(it=>ITEMS[it]):[];o.hint=String(o.hint||'').slice(0,240);if(!['enter','open','part','locked'].includes(o.r))break;portalShow(d.id,o);break;}
  case 'alr':{ND.req=null;if(d.r==='need'){msg('Tarvitset kolme Kalmankruunun sirpaletta (Aarnihauta).','warn');break;}if(d.r==='cyc'){flags.boss=1;msg('Pahuuden voi herättää Kalmanuhreilla – yritä uudelleen.','warn');break;}
    if(d.r!=='ok')break;const n=clamp(d.take|0,0,3);if(n){invRemove('kruunusirpale',n);nwValSend(true);}altarShow();break;}
  case 'ndx':{const n=clamp(d.n|0,0,500);if(n)addXp(n,String(d.w||'').slice(0,40));if(d.m)msg(String(d.m).slice(0,90),'loot');break;}
  case 'bv':if(typeof d.k==='string'&&MOBDEF[d.k]&&MOBDEF[d.k].ai==='rboss')bossVictory(d.k);break;
  }
  return true;}
function ndReset(){const my=P.inDun?String(P.realm||'dun'):'';for(const d of ND.live)if(d!==my)ndUnload(d);   /* moninpeli loppui: muiden tilojen olennot pois (vain isännällä ladattuja) */
  ND.live.clear();ND.fs='';ND.req=null;ND.buf=[];}
