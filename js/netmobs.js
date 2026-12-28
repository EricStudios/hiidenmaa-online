'use strict';
/* Hiidenmaa Online – netmobs.js (v4.48 = m0.05, vaihe 3: olennot ja taistelu). Suunnitelma: docs/MONINPELI.md › Vaihe 3.
   Isäntä laskee olennot. Kaikki tämän tiedoston toiminnot palaavat heti, kun NET.mode==='off' (yksinpeli ennallaan: ai.js TP === P).
   - KOHDE: isännän olento seuraa lähintä elossa olevaa pelaajaa samassa tilassa (netMobTgt). Vieras on isännällä sijaintiproksi (nmProxy), jolla on
     samat kentät kuin P:llä (pos, vel, crouch, running, dead, spawnProt, inTent, inDun, uncrouchT, zone, hp) → ai.js:n tekoäly lukee TP:tä sellaisenaan.
     Uusi lähin vasta NM_SWITCH_T s jälkeen (v4.50), ja lyöjä on etusijalla NM_AGGRO_T s (m.hitBy).
   - OSUMAT VIERAASEEN: mobHurtP / olennon nuoli → jono proksiin (netHurtG, netProjHitG) → {t:'hurt'} → vieraan oma hurtPlayer (torjunta, panssari, kuolema
     vieraan koneella). Tönäisy kulkee samassa viestissä.
   - VIERAAN LYÖNNIT: damageMob nukkeen → {t:'mh'} (vain palaute paikallisesti, netMobPred) → isäntä tarkistaa (etäisyys, nuolen lähtö, tahti NM_HIT_RATE,
     enimmäisvahinko) ja lyö samalla damageMob-funktiolla. Sytytys {t:'mi'}. Nuolet näkyvät kaikille {t:'arw'} (owner 'vis' = vain kuva).
   - TILA VIERAILLE: kunkin vieraan ympäriltä (ei isännän piirtoetäisyyden mukaan): luonti {t:'mc'} (luotettava), tila {t:'ms'} epäluotettavalla kanavalla
     vain muuttuessa – lähellä (NM_NEAR) NM_HZ/s, kaukana (NM_FAR) NM_FAR_T s välein; pysähtyneen viimeinen tila kerran luotettavasti (ei jatkuvaa
     kyselyä). Kuolema {t:'mk'} (tappaja → XP ja tilastot hänelle, netKillCredit), poisto {t:'mr'}. Pomot ja ulottuvuudet: vaihe 5.
   - VIERAAN NUKET: netMobDolls korvaa vieraan updateMobs:n – interpolointi (lähellä NM_DL_NEAR, kaukana NM_DL_FAR s jäljessä), animMob, isku-, loikka-,
     syönti-, palamis- ja syntymäanimaatio, kuolema-animaatio. Vieras ei synnytä olentoja (spawner, vartijat).
   - KUOLEMA JA HERÄÄMINEN pelaajakohtaisia: kuollut pelaaja ei ole kohde; maailma jatkuu muille (netDeadStep); vieraan herätessä isäntä siivoaa
     heräämispaikan kuten yksinpelissä (respawnClear, {t:'rsp'}). Saalis syntyy isännän maailmaan (spawnDrop → networld.js), ei kopioita. */
const NM_NEAR=50,NM_FAR=130,NM_HZ=10,NM_FAR_T=.5,NM_CAP_R=120,NM_DMG_MAX=250,NM_MELEE_R=9,NM_ARROW_R=160,NM_SHOT_T=8,NM_HIT_RATE=14,NM_AGGRO_T=10,
  NM_DL_NEAR=.15,NM_DL_FAR=.75,NM_ARW_R=150,NM_BUF=12,NM_IG_T=3,NM_RSP_R=25,NM_INBUF=3000;
const NMOB={tg:new Map(),nid:0,ids:new Map(),sendT:0,q:0,by:null,dolls:new Map(),vis:0,buf:[],sTick:0};
const nwR2=v=>Math.round(v*100)/100;

/* ---------------- ISÄNTÄ: proksit ja kohde ---------------- */
/* vieraan sijaintiviesti (net.js netMyState): [x,y,z,suunta,liput,käsiesine,panssari,ulottuvuus,terveys 0–1] */
function nmProxy(pid,s){if(!netHost()||!Array.isArray(s))return;const x=+s[0],y=+s[1],z=+s[2];if(!nwFin(x,y,z))return;let T=NMOB.tg.get(pid);const now=performance.now();
  if(!T){T={id:pid,pos:new V3(x,y,z),vel:new V3(),yaw:0,crouch:false,running:false,dead:false,spawnProt:0,inTent:false,inDun:false,uncrouchT:-9,onGround:true,hp:100,mhp:100,
    kbx:0,kbz:0,vy:0,hq:[],zone:zoneAt(x,z),zT:playTime,spT:0,t:now,torch:false,meat:false,wcat:'',igT:-99,tok:NM_HIT_RATE,tokT:0,shotT:-99};NMOB.tg.set(pid,T);}
  const dt=(now-T.t)/1000;T.t=now;
  if(dt>0&&dt<1){T.vel.x+=((x-T.pos.x)/dt-T.vel.x)*.5;T.vel.z+=((z-T.pos.z)/dt-T.vel.z)*.5;}else T.vel.set(0,0,0);
  T.pos.set(x,y,z);T.yaw=+s[3]||0;const f=s[4]|0,cr=!!(f&2);if(T.crouch&&!cr)T.uncrouchT=playTime;
  T.crouch=cr;T.running=!!(f&1);T.dead=!!(f&16);T.torch=!!(f&32);T.inTent=!!(f&64);T.meat=!!(f&128);T.spawnProt=f&256||netBusyProt(NET.conns.get(pid))?1:0;T.onGround=!(f&8);T.unseen=!!(f&2048);   /* v4.49 DEV Näkymätön (netdev.js) */
  T.inDun=!!s[7];T.dim=String(s[7]||'');const it=ITEMS[s[5]];T.wcat=it&&it.cat||'';T.hp=s[8]!=null&&isFinite(+s[8])?clamp(+s[8],0,1)*100:100;
  if(playTime-T.zT>1){T.zT=playTime;T.zone=zoneAt(x,z);}}
function nmPlayerGone(pid){NMOB.tg.delete(pid);}
/* KOHDE (v4.50 käyttäjä 17.12.): lähin elossa oleva pelaaja samassa tilassa. Jos lähin vaihtuu, uuden on pysyttävä lähimpänä NM_SWITCH_T s ennen kuin
   olento vaihtaa (ei poukkoilua kahden välillä); eri olennot voivat jahdata eri pelaajia yhtä aikaa. Lyöjä on etusijalla NM_AGGRO_T s (heti).
   Tarkistus vain NM_TGT_DT s välein porrastettuna (ei joka ruudussa), muuten edellinen kohde suoraan. Pomot: netBossTgt (netboss.js). */
const NM_SWITCH_T=1,NM_TGT_DT=.2;
function nmTgtGet(id){return id===''||id==null?P:NMOB.tg.get(id)||null;}
/* v4.52 tila: '' = ulkona, 'dun' = Hautakumpu, 'portal1'… = ulottuvuus. Olento seuraa vain samassa tilassa olevaa pelaajaa. */
function nmMDim(m){return m.dun?String(m.realm||'dun'):'';}
function nmTDim(T){return T===P?(P.inDun?String(P.realm||'dun'):''):String(T.dim||'');}
/* ei ketään olennon tilassa (luolaston olento, jonka ulottuvuudessa ei ole ketään): ai.js ohittaa sen (m.dun!==TP.inDun) */
const NM_VOID={pos:new V3(1e7,-1e4,1e7),vel:new V3(),inDun:null,dim:'-',dead:true,crouch:false,running:false,spawnProt:0,inTent:false,onGround:true,hp:0,mhp:100,uncrouchT:-9,zone:'',kbx:0,kbz:0,vy:0,hq:[]};
function nmTgtOk(T,md){return !!T&&!T.dead&&nmTDim(T)===md;}
function netMobTgt(m){if(NET.mode!=='host')return P;const md=nmMDim(m);
  if(!NMOB.tg.size)return md&&nmTDim(P)!==md?NM_VOID:P;   /* v4.52 isäntä yksin: luolaston olento odottaa, kun isäntä on muualla */
  const a=m.def.ai;if(a==='boss'||a==='rboss'){const T=typeof netBossTgt==='function'?netBossTgt(m):P;return md&&nmTDim(T)!==md?NM_VOID:T;}
  const cur=m.tgId===undefined?null:nmTgtGet(m.tgId),hit=playTime-m.lastHit<NM_AGGRO_T?m.hitBy:null;
  if(cur&&nmTgtOk(cur,md)&&playTime<(m.tgN||0)&&!(hit!=null&&hit!==m.tgId&&m.hitT0!==m.lastHit))return cur;
  m.tgN=playTime+NM_TGT_DT*(.75+Math.random()*.5);m.hitT0=m.lastHit;
  let best=null,bd=1e30;
  const c=T=>{if(nmTDim(T)!==md)return;const id=T===P?'':T.id;let d=dist2(T.pos.x,T.pos.z,m.pos.x,m.pos.z);if(T.dead)d+=1e12;else if(T===P?devOn('unseen'):T.unseen)d+=1e11;   /* näkymätön vasta viimeisenä */
    if(hit===id)d*=.25;if(d<bd){bd=d;best=T;}};
  c(P);for(const T of NMOB.tg.values())c(T);
  if(!best)return md?NM_VOID:P;const bid=best===P?'':best.id;
  if(!cur||!nmTgtOk(cur,md)||bid===m.tgId||hit===bid){m.tgId=bid;m.tgC=null;return best;}   /* ei kohdetta / sama / lyöjä → heti */
  if(m.tgC!==bid){m.tgC=bid;m.tgCT=playTime;return cur;}   /* uusi lähin: odotetaan NM_SWITCH_T */
  if(playTime-m.tgCT<NM_SWITCH_T)return cur;
  m.tgId=bid;m.tgC=null;return best;}
function netSpawnTargets(){if(NET.mode!=='host'||!NMOB.tg.size)return null;return [P,...NMOB.tg.values()];}
function netGuardNear(x,z,r,d2){if(netGuest())return false;if(d2<=r*r)return true;if(NET.mode!=='host')return false;
  for(const T of NMOB.tg.values())if(!T.inDun&&dist2(T.pos.x,T.pos.z,x,z)<=r*r)return true;return false;}
function netTorches(L){if(NET.mode!=='host')return;for(const T of NMOB.tg.values())if(T.torch&&!T.inDun&&!T.dead)L.push({x:T.pos.x,z:T.pos.z,r:6,torch:1});}
function nmHitSrc(){return NMOB.by&&NMOB.tg.get(NMOB.by)||P;}
/* osuma vieraaseen: jonoon, lähetys nmAfterMobs (ig = syttyminen, vieras päättää itse) */
function netHurtG(T,m,dmg,x,z,ig){if(!T||!T.hq)return;if(ig){if(playTime-T.igT<NM_IG_T)return;T.igT=playTime;T.hq.push({ig:1});return;}
  T.hq.push({d:nwR(dmg),x:nwR(x),z:nwR(z),n:m.def.n,ty:m.type,b:m.def.ai==='boss'||m.def.ai==='rboss'?1:0,c:TG_HIT[m.type]||'isku',sz:nwR(clamp(tgSize(m),.85,1.15))});}
function netProjHitG(p,pos){if(NET.mode!=='host'||!NMOB.tg.size||p.owner==='player')return false;const rk=p.kind==='rock';
  for(const T of NMOB.tg.values()){if(T.dead||T.spawnProt)continue;if(dist2(pos.x,pos.z,T.pos.x,T.pos.z)<(rk?2.2*2.2:.6)&&pos.y<T.pos.y+2.2&&pos.y>T.pos.y-.5){
    T.hq.push({d:nwR(p.dmg),x:nwR(pos.x-p.v.x),z:nwR(pos.z-p.v.z),c:rk?'murskaus':'nuoli',sz:1});return true;}}
  return false;}
function nmAfterMobs(){if(NET.mode!=='host')return;for(const T of NMOB.tg.values()){if(!T.hq.length&&!T.kbx&&!T.kbz&&!T.vy)continue;
  if(typeof nawAway==='function'&&nawAway(T.id)){let kb=Math.hypot(T.kbx||0,T.kbz||0);for(const h of T.hq)if(h&&!h.ig){nawHit(T.id,+h.d||0,{k:h.b?'boss':'mob',n:h.n,ty:h.ty,c:h.c,x:+h.x,z:+h.z,kb});kb=0;}T.hq=[];T.kbx=T.kbz=T.vy=0;continue;}   /* v4.62 poissa: isäntä laskee (netcoop.js) */
  const o={t:'hurt',l:T.hq};if(T.kbx||T.kbz||T.vy)o.kb=[nwR(T.kbx),nwR(T.kbz),nwR(T.vy)];T.hq=[];T.kbx=T.kbz=T.vy=0;nwTo(T.id,o);}}
function netMsgG(T,t,c){if(T&&T.id)nwTo(T.id,{t:'mmsg',m:String(t).slice(0,90),c:c||''});}
/* tappo: vieraan tappama → tilastot vieraalle 'mk'-viestissä (isäntä ei kirjaa niitä itselleen) */
function netKillCredit(m){return NET.mode==='host'&&!!m.hitBy&&m.hitBy!==NET.id&&NET.conns.has(m.hitBy)&&!(typeof ncShareHost==='function'&&ncShareHost(m));}   /* v4.51 yhteinen tappo: isäntä mukana → XP myös isännälle (netchar.js) */

/* ---------------- ISÄNTÄ: tila vieraille ---------------- */
function nmRec(m){if(m._nmT===NMOB.sTick)return m._nmR;const ex={};
  if(m.nAk)ex.k=m.nAk;if(m.lunge&&typeof lungeLive==='function'&&lungeLive(m))ex.l=nwR(m.lunge.t);if(playTime-(m.hdT??-9)<.25)ex.h=1;if(m.eatT>0)ex.e=1;if(m.fly)ex.f=1;if(m.wc||m.wcOut>WC_OUT-1.6)ex.w=1;
  if(typeof nbRec==='function')nbRec(m,ex);   /* v4.50 pomo (netboss.js) */if(m.born!==undefined)ex.b=nwR(m.born);if(m.burnT>0)ex.r=1;if(m.sunBurn)ex.s=1;if(m.actSnd&&playTime-(m.actT??-9)<.3)ex.a=m.actSnd;
  const r=[nwR2(m.pos.x),nwR2(m.pos.y),nwR2(m.pos.z),nwR2(m.yaw),Math.round(m.hp*10)/10,m.state||'idle',Object.keys(ex).length?ex:0];
  m._nmT=NMOB.sTick;m._nmR=r;m._nmS=JSON.stringify(r);return r;}
function nmHostTick(dt){const now=performance.now();for(const T of NMOB.tg.values())if(now-T.t>250)T.vel.set(0,0,0);   /* paikallaan oleva vieras ei lähetä */
  if(!nwAny())return;NMOB.sendT-=dt;if(NMOB.sendT>0)return;NMOB.sendT=1/NM_HZ;NMOB.sTick++;
  const live=new Set();for(const m of mobs){if(m.menu)continue;if(!m.nid)m.nid=++NMOB.nid;NMOB.ids.set(m.nid,m);live.add(m.nid);}   /* v4.52 myös luolasto, ulottuvuudet ja niiden pomot */
  const died=[],gone=[];
  for(const [k,m] of NMOB.ids){if(m.dead&&!m._nmK){m._nmK=1;died.push([k,m.sunKill?'':(m.hitBy||NET.id),m.ashDeath?1:0,m.sunKill?1:0,typeof ncShareIds==='function'&&!m.sunKill?ncShareIds(m):0]);}
    if(!live.has(k)){NMOB.ids.delete(k);if(!m._nmK)gone.push(k);}}
  for(const g of NET.conns.values()){if(!g.joined)continue;const T=NMOB.tg.get(g.id),K=g.nm||(g.nm=new Map()),mc=[],ms=[],mf=[],st=[],mk=[],mr=[];
    for(const e of died)if(K.delete(e[0]))mk.push(e);for(const k of gone)if(K.delete(k))mr.push(k);
    if(T)for(const m of mobs){if(!m.nid||m.dead||!live.has(m.nid))continue;const e=K.get(m.nid);
      if(nmMDim(m)!==T.dim){if(e){K.delete(m.nid);mr.push(m.nid);}continue;}   /* v4.52 vain vieraan omasta tilasta */const d2=dist2(m.pos.x,m.pos.z,T.pos.x,T.pos.z);
      if(d2>NM_FAR*NM_FAR){if(e&&d2>(NM_FAR+10)**2){K.delete(m.nid);mr.push(m.nid);}if(!e||d2>(NM_FAR+10)**2)continue;}
      const r=nmRec(m),s=m._nmS;
      if(!e){K.set(m.nid,{s,t:now,r:1});mc.push([m.nid,m.type,nwR(m.f.g.scale.x),(m.def.knife?1:0)|(m.archer?2:0)|(m.sinetti?4:0)|(m.stoneB?8:0),Math.round(m.maxHp),...r,nmMDim(m)]);continue;}   /* v4.52 12 = tila; 4 = sinetti vyöllä */
      const near=d2<NM_NEAR*NM_NEAR;if(!near&&now-e.t<NM_FAR_T*1000)continue;
      if(s===e.s){if(!e.r){e.r=1;st.push([m.nid,...r]);}continue;}   /* pysähtyi: viimeinen tila kerran luotettavasti */
      e.s=s;e.t=now;e.r=0;(near?ms:mf).push([m.nid,...r]);}
    else if(K.size){for(const k of K.keys())mr.push(k);K.clear();}
    const q=++NMOB.q;
    if(mc.length)netSend(g.r,{t:'mc',l:mc,q});if(mk.length)netSend(g.r,{t:'mk',l:mk});if(mr.length)netSend(g.r,{t:'mr',l:mr});
    if(ms.length||mf.length)netSend(NET.uc.get(g.id)||g.r,{t:'ms',l:ms,f:mf,q});if(st.length)netSend(g.r,{t:'ms',l:st,f:[],q});}}

/* isäntä: vieraan pyynnöt (palauttaa true, jos viesti kuului tänne) */
const NM_ARW=a=>Array.isArray(a)&&a.length>=8&&nwFin(+a[0],+a[1],+a[2],+a[3],+a[4],+a[5],+a[6],+a[7]);
function netMobData(pid,d){const T=NMOB.tg.get(pid);
  switch(d.t){
  case 'mh':{const m=NMOB.ids.get(d.k);if(!m||m.dead||!mobs.includes(m)||!T||T.dead||!nwFin(+d.d,+d.kx,+d.kz,+d.kb))return true;
    const now=performance.now()/1000;T.tok=Math.min(NM_HIT_RATE,T.tok+(now-(T.tokT||now))*NM_HIT_RATE);T.tokT=now;if(T.tok<1)return true;T.tok-=1;
    const dd=Math.hypot(m.pos.x-T.pos.x,m.pos.z-T.pos.z)-m.def.r;if(dd>NM_MELEE_R&&!(now-T.shotT<NM_SHOT_T&&dd<NM_ARROW_R))return true;   /* kaukaa vain, jos vieras on juuri ampunut */
    const dt=typeof d.dt==='string'&&d.dt.length<12?d.dt:'blunt';NMOB.by=pid;m.fireHit=!!d.fr;
    try{damageMob(m,clamp(+d.d,0,NM_DMG_MAX),dt,+d.kx,+d.kz,clamp(+d.kb,0,80));}finally{m.fireHit=false;NMOB.by=null;}return true;}
  case 'mi':{const m=NMOB.ids.get(d.k);if(m&&!m.dead&&T&&dist2(m.pos.x,m.pos.z,T.pos.x,T.pos.z)<NM_ARROW_R*NM_ARROW_R)igniteMob(m);return true;}
  case 'arw':{if(!T||!NM_ARW(d.a))return true;const a=d.a;if(dist2(+a[0],+a[2],T.pos.x,T.pos.z)>8*8)return true;T.shotT=performance.now()/1000;nmArrowShow(a);
    for(const g of NET.conns.values())if(g.joined&&g.id!==pid){const U=NMOB.tg.get(g.id);if(U&&dist2(U.pos.x,U.pos.z,+a[0],+a[2])<NM_ARW_R*NM_ARW_R)netSend(g.r,{t:'arw',a});}return true;}
  case 'rsp':{if(T&&nwFin(+d.x,+d.z)&&dist2(+d.x,+d.z,T.pos.x,T.pos.z)<NM_RSP_R*NM_RSP_R){const n=P.respawnCleared;respawnClear(+d.x,+d.z);P.respawnCleared=n;}return true;}
  }
  return false;}
/* nuoli muille näkyviin (kuva, ei vahinkoa – osuman päättää isäntä) */
function netArrowEv(from,dir,speed,owner,grav,fire,wood){if(typeof NET==='undefined'||NET.mode==='off'||NMOB.vis)return;
  const a=[nwR(from.x),nwR(from.y),nwR(from.z),nwR(dir.x),nwR(dir.y),nwR(dir.z),nwR(speed),nwR(grav||7),fire?1:0,wood?1:0];
  if(netGuest()){if(owner==='player')nwUp({t:'arw',a});return;}
  if(!nwAny())return;for(const g of NET.conns.values()){if(!g.joined)continue;const U=NMOB.tg.get(g.id);if(U&&dist2(U.pos.x,U.pos.z,from.x,from.z)<NM_ARW_R*NM_ARW_R)netSend(g.r,{t:'arw',a});}}
function nmArrowShow(a){NMOB.vis=1;try{const d=new V3(+a[3],+a[4],+a[5]);if(d.lengthSq()<1e-6)return;d.normalize();shootArrow(new V3(+a[0],+a[1],+a[2]),d,clamp(+a[6],1,120),0,'vis',clamp(+a[7],0,30),!!a[8],!!a[9]);}finally{NMOB.vis=0;}}

/* ---------------- VIERAS ---------------- */
function netMobHitG(m,dmg,dt,kx,kz,kb){if(!netGuest())return false;if(m.nid)nwUp({t:'mh',k:m.nid,d:nwR(dmg),dt,kx:nwR(kx||0),kz:nwR(kz||0),kb:nwR(kb||0),fr:m.fireHit?1:0});return true;}
function netMobPred(m,dmg){m.nPd=(m.nPd||0)+dmg;m.nPdT=playTime;}
function netMobIgniteG(m){if(!netGuest()||NMOB.vis)return false;if(m.nid&&playTime-(m.nIgT??-9)>.5){m.nIgT=playTime;nwUp({t:'mi',k:m.nid});}return true;}
function netRespawnG(x,z){if(!netGuest())return false;nwUp({t:'rsp',x:nwR(x),z:nwR(z)});return true;}
const NM_GT=new Set(['mc','ms','mr','mk','hurt','mmsg','arw','bfx']);
function netMobDataG(d){if(!NM_GT.has(d.t))return false;
  if(!(started&&NETW.ready)){if(d.t!=='ms'&&d.t!=='arw'&&NMOB.buf.length<NM_INBUF)NMOB.buf.push(d);return true;}   /* maailma latautuu vielä (loadData tyhjentäisi olennot) */
  const now=performance.now(),L=Array.isArray(d.l)?d.l:[];
  switch(d.t){
  case 'mc':for(const r of L)if(Array.isArray(r))nmDollAdd(r,d.q|0,now);break;
  case 'ms':for(const [A,far] of [[L,0],[Array.isArray(d.f)?d.f:[],1]])for(const r of A){if(!Array.isArray(r))continue;const m=NMOB.dolls.get(r[0]);if(!m||m.dead||(d.q|0)<m.nq)continue;m.nq=d.q|0;nmDollSet(m,r.slice(1),now,far);}break;
  case 'mr':for(const k of L){const m=NMOB.dolls.get(k);NMOB.dolls.delete(k);if(m&&!m.dead&&mobs.includes(m)){if(dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)<45*45&&m.f.g.visible)for(let i=0;i<3;i++)smokePuff(m.pos.x,m.pos.y+.6+i*.4,m.pos.z,1.2,.35);mobRemove(m);}if(m&&m===boss)boss=null;}break;
  case 'mk':for(const r of L){if(!Array.isArray(r))continue;const [k,by,ash,sun]=r,m=NMOB.dolls.get(k);NMOB.dolls.delete(k);if(!m||m.dead)continue;
      m.dead=true;m.deadT=0;m.hp=0;m.ashDeath=!!ash;m.sunKill=!!sun;m.lunge=null;if(!creSnd(m,'death')&&!CRE_SILENT.has(m.type))sfx('die');
      if((by===NET.id||Array.isArray(r[4])&&r[4].includes(NET.id))&&!sun)mobKillStats(m);}break;   /* v4.51 osallistujat saavat saman XP:n kuin yksinpelissä */   /* oma tappo: XP ja tilastot */
  case 'hurt':{for(const h of L){if(!h||typeof h!=='object')continue;
      if(h.ig){if(canIgnitePlayer()){P.burnT=4;P.igniteCd=playTime+3;if(playTime-(P.igMsgT||-99)>12){P.igMsgT=playTime;msg('Palava olento sytytti sinut!','warn');}}continue;}
      const dmg=clamp(+h.d||0,0,500);if(!(dmg>0))continue;if(h.n)P.lastMob={n:String(h.n).slice(0,40),type:String(h.ty||''),boss:!!h.b,t:playTime};
      const hp=P.hp,hk=HURT_K,x=nwFin(+h.x)?+h.x:P.pos.x,z=nwFin(+h.z)?+h.z:P.pos.z;HURT_K=1;try{hurtPlayer(dmg,x,z);}finally{HURT_K=hk;}
      if(P.hp<hp||P.dead)tgHit(String(h.c||'isku'),P.pos.x,P.pos.y+1.1,P.pos.z,clamp(+h.sz||1,.85,1.15));}
    const kb=d.kb;if(Array.isArray(kb)&&!P.dead&&nwFin(+kb[0],+kb[1],+kb[2])){if(kb[0]||kb[1]){P.kbx=clamp(+kb[0],-40,40);P.kbz=clamp(+kb[1],-40,40);}if(+kb[2]>0)P.vy=Math.max(P.vy,Math.min(15,+kb[2]));}break;}
  case 'mmsg':if(typeof d.m==='string')msg(d.m.slice(0,90),d.c==='warn'?'warn':undefined);break;
  case 'arw':if(NM_ARW(d.a))nmArrowShow(d.a);break;
  case 'bfx':if(Array.isArray(d.l)&&typeof nbFxShow==='function')nbFxShow(d.l.slice(0,20));break;   /* v4.50 pomon tehosteet */
  }
  return true;}
function nmDollAdd(r,q,now){const [k,type,sc,fl,mhp,x,y,z,yaw,hp,st,ex,dm]=r;if(!MOBDEF[type]||NMOB.dolls.has(k)||!nwFin(x,y,z,+yaw||0,+hp))return;
  const dim=typeof dm==='string'&&(dm==='dun'||REALMS[dm])?dm:'';
  const m=spawnMob(type,x,z,{y,noBorn:1,noVar:1,knife:!!(fl&1),noKnife:!(fl&1),dun:!!dim});
  if(dim&&dim!=='dun')realmize(m,dim,1);   /* v4.52 ulottuvuuden ulkoasu (silmät, teema); jousi tulee isännältä */if((fl&4)&&typeof sinettiCarry==='function'){sinettiCarry(m);if(typeof cycScale==='function')cycScale(m);}   /* v4.53 herätetyn kierroksen ylimys: kerroin (XP) myös nukella */
  const s=clamp(+sc||1,.3,3);m.f.g.scale.setScalar(s);if(m.barH)m.barH*=s;
  Object.assign(m,{nid:k,doll:1,nq:q,yaw:+yaw||0,hp:+hp,nHp:+hp,maxHp:Math.max(1,+mhp||m.maxHp),state:String(st||'idle'),nb:[{t:now,x,y,z,r:+yaw||0}],ndl:NM_DL_NEAR,nFar:0});
  if((fl&2)&&typeof makeArcher==='function')makeArcher(m);if((fl&8)&&typeof stbTint==='function')stbTint(m);   /* v4.86 kivikarhu */
  if(ex&&ex.b!=null&&typeof bornStart==='function'){bornStart(m);m.born=+ex.b||0;}
  nmEx(m,ex,true);if(typeof nbDollAdd==='function')nbDollAdd(m,ex);NMOB.dolls.set(k,m);}
function nmDollSet(m,r,now,far){const [x,y,z,yaw,hp,st,ex]=r;if(!nwFin(x,y,z,+yaw||0,+hp))return;const B=m.nb,L=B[B.length-1],gap=far?1000*NM_FAR_T:1000/NM_HZ;
  if(L&&now-L.t>gap*2.5)B.push(Object.assign({},L,{t:now-gap}));   /* liikkeelle lähtiessä ei nykäystä */
  B.push({t:now,x,y,z,r:+yaw||0});if(B.length>NM_BUF)B.splice(0,B.length-NM_BUF);m.nFar=far;
  const pv=m.nHp??hp;if(hp<pv-.01){const dd=pv-hp;if(m.nPd>0)m.nPd=Math.max(0,m.nPd-dd);else if(!m.nBr&&!m.sunBurn){m.flash=.15;m.hurtT=playTime;if(playTime-(m.sndHurt??-9)>.4){m.sndHurt=playTime;creSnd(m,'hurt');}if(typeof gaSeeHit==='function')gaSeeHit(m,dd);}}
  m.nHp=hp;if(playTime-(m.nPdT??-9)>1)m.nPd=0;m.hp=hp>0?Math.max(.5,hp-(m.nPd||0)):0;m.state=String(st||'idle');nmEx(m,ex,false);}
function nmEx(m,ex,first){ex=ex&&typeof ex==='object'?ex:{};
  if(ex.k!=null){if(!first&&(ex.k|0)>(m.nAk|0))m.wind=MOB_WIND;m.nAk=ex.k|0;}   /* uusi isku → nostoanimaatio ja huitaisuääni (netMobDolls) */
  m.nLg=ex.l!=null;if(m.nLg){if(!m.lunge)m.lunge={t:+ex.l||0,at:playTime};else m.lunge.t=Math.max(m.lunge.t,+ex.l||0);}
  m.nHd=!!ex.h;m.nEat=!!ex.e;m.nWc=!!ex.w;m.fly=ex.f?(m.fly||{}):null;m.nBr=!!ex.r;m.sunBurn=ex.s?1:0;
  if(ex.a){m.actSnd=String(ex.a).slice(0,20);m.actT=playTime;}else if(m.actSnd)m.actT=-9;
  if(ex.b!=null&&m.born!==undefined)m.born=Math.max(m.born,+ex.b||0);if(typeof nbDollEx==='function')nbDollEx(m,ex);}
/* vieraan updateMobs: isännän olennot nukkeina */
function netMobDolls(dt){if(!netGuest())return false;const now=performance.now();
  if(NMOB.buf.length&&started&&NETW.ready){const B=NMOB.buf;NMOB.buf=[];for(const d of B)try{netMobDataG(d);}catch(e){console.error(e);}}
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];
    if(m.dead){if(m.born!==undefined)bornEnd(m);if(m.fireFx||m.fireLight)stopBurn(m);m.deadT+=dt;if(mobDeathAnim(m,dt))mobRemove(m);continue;}
    if(!m.doll||m.menu){if(!m.menu)mobRemove(m);continue;}   /* vieraalla ei omia olentoja */
    nmInterp(m,now,dt);const dl=Math.hypot(P.pos.x-m.pos.x,P.pos.z-m.pos.z),far=dl>scene.fog.far+8;if(far!==!m.f.g.visible)m.f.g.visible=!far;if(far){m.f.g.position.copy(m.pos);continue;}
    m.flash=Math.max(0,m.flash-dt);for(const mt of m.mats)mt.emissive.setHex(m.flash>0?0x661111:0x000000);
    if(m.nBr&&!m.fireFx){NMOB.vis=1;try{igniteMob(m);}finally{NMOB.vis=0;}}else if(!m.nBr&&!m.sunBurn&&m.fireFx)stopBurn(m);if(m.fireFx)burnVisTick(m,dt);
    if(m.born!==undefined&&bornTick(m,dt,dl))continue;
    if(typeof nbDoll==='function'&&nbDoll(m,dt))continue;   /* v4.50 pomon asennot ja herätys (netboss.js) */
    if(m.wind>0){m.wind-=dt;if(m.wind<=0){tgSnd(m,'huitaisu');m.atkCd=m.def.cd||1;}}else m.atkCd=(m.atkCd||0)-dt;
    if(m.lunge){if(m.nLg){m.lunge.t+=dt;m.lunge.at=playTime;}else m.lunge=null;}
    if(m.nHd&&typeof headDown==='function')headDown(m);
    animMob(m,dt);if(m.nEat&&m.f.head)m.f.head.rotation.x+=(m.f.nk?0:.65)+Math.sin(playTime*7)*.09;
    if(m.nWc||m.wcY)wolfLook(m,dt,!!m.nWc);if(m.archer)archerPose(m,dt);}
  return true;}
function nmInterp(m,now,dt){const B=m.nb;if(!B||!B.length)return;m.ndl+=((m.nFar?NM_DL_FAR:NM_DL_NEAR)-m.ndl)*kExp(2,dt);const T=now-m.ndl*1000;let a=B[0],b=B[0];
  for(let i=B.length-1;i>=0;i--)if(B[i].t<=T){a=B[i];b=B[Math.min(i+1,B.length-1)];break;}
  const k=b.t>a.t?clamp((T-a.t)/(b.t-a.t),0,1):1,ox=m.pos.x,oz=m.pos.z;m.pos.set(lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k));m.yaw=npAng(a.r,b.r,k);
  const v=dt>0?Math.hypot(m.pos.x-ox,m.pos.z-oz)/dt:0;m.speedNow=(m.speedNow||0)+(Math.min(v,14)-(m.speedNow||0))*kExp(12,dt);}

/* ---------------- YHTEISET ---------------- */
/* kuollut pelaaja: moninpelissä maailma jatkuu muille (yksinpelissä ja yksin isännöidessä kuolinruutu pysäyttää kuten ennen) */
function netDeadStep(dt){if(typeof NET==='undefined'||!(netGuest()||NET.mode==='host'&&nwAny()))return;const fz=devOn('freeze'),lk=fz||devOn('lockTW'),td=dt*timeSpd();
  playTime+=dt;if(!lk){dayT+=td/DAY_LEN;if(dayT>=1){dayT-=1;dayN++;}}if(fz)return;
  updateMobs(dt);creTick(dt);updateProjs(dt);updateDrops(dt);updateFx(dt);updateStations(td);doorTick(dt);spawner(dt);
  if(drips.length)updateDrips(dt);updateBleeders(dt);updatePuffs(dt);corpseTick(dt);updateWeather();updateEnvironment(dt);sagaTick(dt);if(typeof ndDeadStep==='function')ndDeadStep(dt);}
function netMobsTick(dt){if(typeof ndTick==='function')ndTick(dt);   /* v4.52 luolasto ja ulottuvuudet (netdun.js) */if(NET.mode==='host'){nmHostTick(dt);if(typeof nbTick==='function')nbTick();}}
function nmReset(){if(typeof nbReset==='function')nbReset();if(typeof ndReset==='function')ndReset();NMOB.tg.clear();NMOB.ids.clear();NMOB.dolls.clear();NMOB.buf=[];NMOB.by=null;NMOB.vis=0;}

/* ---------------- v4.55 SYNNYTYS MONINPELISSÄ (käyttäjä 16.12.) ----------------
   Jokaisella maailmassa olevalla pelaajalla on oma ajastin (ai.js spawnFor) kuten yksinpelissä. Ryhmä = elossa olevat ulkona olevat pelaajat NM_CAP_R
   säteellä (sama alue, josta raja lasketaan). Yksin (muut kaukana) kaikki kuten yksinpelissä. v4.65: ryhmässä yksinpelin raja +10 % jokaista
   lisäpelaajaa kohden (mobMpK, mobrules.js), koko maailmassa enintään MOB_MAX_ALL. Tahti: väli × n / kA (ryhmän yhteistahti = kA ×
   yksinpelin) × satunnainen NM_SP_JIT – ei kaikkia kerralla. Paikka: säteittäinen vaihtelu NM_SP_VAR (ei rengasta) ja turvaraja kaikkiin muihin
   pelaajiin (NM_SAFE_FAR / lähisynty NM_SAFE_NEAR). Lasketaan vain ajastimen lauetessa (ei joka ruutu, ei verkkoliikennettä). */
const NM_SP_JIT=[.6,1.4],NM_SP_VAR=[-6,16],NM_SAFE_FAR=34,NM_SAFE_NEAR=16;
function netSpawnGroup(L,st){let n=0;for(const T of L){if(T.dead||T.inDun)continue;if(T===TP||dist2(T.pos.x,T.pos.z,TP.pos.x,TP.pos.z)<NM_CAP_R*NM_CAP_R)n++;}n=Math.max(1,n);
  const kA=mobMpK(n),kH=kA,j=NM_SP_JIT[0]+Math.random()*(NM_SP_JIT[1]-NM_SP_JIT[0]);return {n,kA,kH,st:st*(n/kA)*j};}
function netSpawnSafe(sp,L){if(!sp.near){const dx=sp.x-TP.pos.x,dz=sp.z-TP.pos.z,d=Math.hypot(dx,dz)||1,v=NM_SP_VAR[0]+Math.random()*(NM_SP_VAR[1]-NM_SP_VAR[0]);sp.x+=dx/d*v;sp.z+=dz/d*v;}
  const r=sp.near?NM_SAFE_NEAR:NM_SAFE_FAR;for(const T of L){if(T===TP||T.dead||T.inDun)continue;if(dist2(sp.x,sp.z,T.pos.x,T.pos.z)<r*r)return false;}return true;}
