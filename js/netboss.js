'use strict';
/* Hiidenmaa Online – netboss.js (v4.50 = m0.07, käyttäjä 17.12.): pomot moninpelissä. Isäntä laskee pomon; yksinpelissä kaikki palaa heti (ai.js bossTgts = [P]).
   KOHDE netBossTgt: lähin elossa oleva pelaaja (vaihto NM_SWITCH_T s viiveellä kuten olennoilla). Jos kaksi pelaajaa on taisteluetäisyydellä (NB_R) ja kauempi on
     enintään NB_RATIO × lähemmän matka (10 m ja alle 15 m), pomo voi satunnaisesti (v4.54: kenet tahansa näistä, myös 3–4 pelaajaa) (NB_SW_P NB_SW_DT s välein, ei jatkuvasti) vaihtaa äkkiä kauempaan NB_SW_T s ajaksi.
   HYÖKKÄYKSET (ai.js bossAI): heitto molempiin yhtä aikaa / vuorotellen / satunnaisesti (NB_THROW), ryntäys kauempaan (myös kun lähin on lähitaistelussa ja toinen
     on ryntäysmatkalla – jousella ampumista turvasta ei voi, NB_CH_P), maapiikit kahtena rivinä (lähin juuri silloin, sitten seuraava lähin erikseen tarkistettuna),
     kivisade 50 % jaettuna pelaajien kesken, 50 % jokainen kivi arvotaan. Maahanisku, piikit, kivet ja ryntäys osuvat kaikkiin alueella oleviin.
   VIERAILLE: pomo nukkena (netmobs.js nmRec: liike, isku ak/at, raivo p2, herätyksen aika t) → nbDoll toistaa asennot ja herätyksen; tehosteet tapahtumina
     {t:'bfx'} (piikkirivi, kivet, kivisade, maahanisku, karjaisu, viestit) vain NB_FX_R säteellä. Vahinko tulee isännältä hurt-viestinä (netmobs.js). */
const NB_THR_ALL=.05,NB_THR_FAR=1.1,NB_FIN_LEAD=.4,NB_LINE_GAP=1,NB_CH_FAR=.5,NB_RAIN_FOCUS=.5,NB_RAIN_LEAD=1.3,NB_RAIN_R=11,NB_SW_MIN=1,NB_R=30,NB_RATIO=1.5,NB_SW_DT=2,NB_SW_P=.22,NB_SW_T=5,NB_SW_CD=6,NB_CH_P=.2,NB_FAR=[9,30],NB_FX_R=150;
const NB={q:[],dolls:0,hpT:0,zig:new Map(),zt:0};
/* v4.55 käyttäjä 16.12.: pomon terveys pelaajamäärän mukaan – 2 pelaajaa 1,5×, 3 pelaajaa 2,3× (4+: +0,8 / pelaaja). Pelaajat = isäntä + liittyneet vieraat.
   Isäntä skaalaa luonnissa (mobs.js spawnMob → nbHpScale, herätetyn kierroksen kertoimen jälkeen) ja NB_HP_DT s välein (liittyminen/lähtö): osuus säilyy.
   Perusarvo m.hpB; vieraan nukelle maxHp lisätiedossa mh (nbRec → nbDollEx). Yksinpelissä ei mitään. */
const NB_HP_K=[1,1,1.5,2.3],NB_HP_ADD=.8,NB_HP_DT=1;
function nbHpK(n){return n<NB_HP_K.length?NB_HP_K[Math.max(0,n)]:NB_HP_K[NB_HP_K.length-1]+NB_HP_ADD*(n-NB_HP_K.length+1);}
/* v4.63 käyttäjä 17.12.: moninpelimaailmassa pomon terveys aina vähintään kahden pelaajan mukaan (NB_HP_MIN_N), myös kun isäntä pelaa yksin;
   lisäksi pomot liikkuvat NB_SPD_K × nopeammin (m.nbSpd → ai.js moveMob: kävely ja ryntäys). Isäntä laskee, vieraalla nukke. */
const NB_HP_MIN_N=2,NB_SPD_K=1.15;
function nbMpWorld(){return typeof NET!=='undefined'&&(NET.mode==='host'||(NET.mode==='off'&&typeof curList!=='undefined'&&curList==='mp'));}
function nbRealN(){let n=1;if(typeof NET!=='undefined'&&NET.mode==='host')for(const g of NET.conns.values())if(g.joined)n++;return n;}   /* todellinen pelaajamäärä (saaliit) */
function nbHpN(){return nbMpWorld()?Math.max(NB_HP_MIN_N,nbRealN()):1;}
function nbHpScale(m){if(!nbMpWorld()||!m||m.doll||m.dead)return;const a=m.def.ai;if(a!=='boss'&&a!=='rboss')return;
  const n=nbHpN();if(m.hpB==null||m.nbHpM!==m.maxHp)m.hpB=m.maxHp/nbHpK(m.nbHpN||1);   /* v4.57 joku muu (herätetyn kierroksen cycScale) muutti terveyttä → uusi pohja, kerroin säilyy */
  if((m.nbHpN||1)===n&&m.nbHpM===m.maxHp)return;const f=m.maxHp>0?clamp(m.hp/m.maxHp,0,1):1;
  m.maxHp=Math.max(1,Math.round(m.hpB*nbHpK(n)));m.hp=Math.max(m.hp>0?1:0,Math.round(m.maxHp*f));m.nbHpN=n;m.nbHpM=m.maxHp;}
function nbSpdSet(m){if(!m||m.doll)return;const a=m.def.ai;m.nbSpd=(a==='boss'||a==='rboss')&&nbMpWorld()?NB_SPD_K:0;}
/* v4.63 käyttäjä 17.12.: ryntäyksen jälkeen kohde = lähin pelaaja (ei viivettä, ei satunnaista vaihtoa eikä aiempaa jaksoa) */
function nbAfterCharge(m){if(typeof NET==='undefined'||NET.mode!=='host'||!NMOB.tg.size)return;const all=[P,...NMOB.tg.values()].filter(T=>nbSame(m,T)&&!T.dead&&!(T===P?devOn('unseen'):T.unseen));
  if(!all.length)return;all.sort((a,b)=>nbD(m,a)-nbD(m,b));const T=all[0];m.nbF=null;m.tgId=nbId(T);m.tgC=null;m.nbSwN=playTime+NB_SW_DT;if(typeof TP!=='undefined')TP=T;}
/* v4.63 käyttäjä 17.12.: moninpelissä ryntäys ulottuu NB_CH_FULL_P (80 %) kerroista kohteeseen asti (+ NB_CH_OVER m ohi); muuten ennallaan (minimi sama).
   Juoksuvaihetta jatketaan pitämällä a.t kohdassa NB_CH_HOLD (asento juoksee, jalat a.ex:n mukaan), enintään NB_CH_EX_MAX s, jumissa loppuu. Nukelle lippu ax. */
const NB_CH_FULL_P=.8,NB_CH_OVER=2,NB_CH_HOLD=1.4,NB_CH_EX_MAX=2.5;
function nbChargeStep(m,a,CT,dt){if(!nbMpWorld())return;const x=m.pos.x,z=m.pos.z;
  if(!a.nb){a.nb=1;a.full=Math.random()<NB_CH_FULL_P;const T=CT||TP;a.need=T?Math.hypot(T.pos.x-x,T.pos.z-z)+NB_CH_OVER:0;a.run=0;a.ex=0;a.px=x;a.pz=z;a.ax=0;return;}
  const d=Math.hypot(x-a.px,z-a.pz);a.px=x;a.pz=z;a.run+=d;
  if(a.full&&a.t>NB_CH_HOLD&&a.run<a.need&&a.ex<NB_CH_EX_MAX&&d>dt*3){a.ex+=a.t-NB_CH_HOLD;a.t=NB_CH_HOLD;a.ax=1;}else a.ax=0;}
function nbChargeHold(a,dt){if(a&&a.k==='charge'&&a.ax&&a.t>NB_CH_HOLD){a.ex=(a.ex||0)+(a.t-NB_CH_HOLD);a.t=NB_CH_HOLD;}}   /* vieraan nukke */
function nbHpNow(){if(typeof NB!=='undefined')NB.hpT=0;}   /* v4.57 liittyminen/lähtö: terveys heti oikeaan (net.js) */
function nbHpTick(){const t=performance.now();if(t<NB.hpT)return;NB.hpT=t+NB_HP_DT*1000;for(const m of mobs)if(m.def.ai==='boss'||m.def.ai==='rboss'){nbHpScale(m);nbSpdSet(m);}
  if(typeof netMercyCheck==='function')netMercyCheck();}

/* ---------------- ISÄNTÄ: kohteet ---------------- */
function nbSame(m,T){if(T===P)return m.dun?P.inDun&&String(P.realm||'dun')===String(m.realm||'dun'):!P.inDun;return m.dun?!!T.inDun&&T.dim===String(m.realm||'dun'):!T.inDun;}
/* elossa olevat pelaajat pomon tilassa R säteellä; null = ei moninpeliä (ai.js käyttää P:tä) */
function nbPlayers(m,R){if(typeof NET==='undefined'||NET.mode!=='host'||!NMOB.tg.size)return null;const L=[];
  for(const T of [P,...NMOB.tg.values()]){if(T.dead||!nbSame(m,T))continue;if(T===P?devOn('unseen'):T.unseen)continue;if(dist2(T.pos.x,T.pos.z,m.pos.x,m.pos.z)>R*R)continue;L.push(T);}
  return L;}
function nbId(T){return T===P?'':T.id;}
function nbD(m,T){return Math.hypot(T.pos.x-m.pos.x,T.pos.z-m.pos.z);}
function netBossTgt(m){const all=[P,...NMOB.tg.values()].filter(T=>nbSame(m,T));if(!all.length)return P;
  const live=all.filter(T=>!T.dead&&!(T===P?devOn('unseen'):T.unseen));const pool=live.length?live:all;
  const F=m.nbF;if(F){const T=playTime<F.u?nmTgtGet(F.id):null;if(T&&!T.dead&&nbSame(m,T))return T;m.nbF=null;m.tgId=undefined;m.tgC=null;}   /* jakson jälkeen heti takaisin lähimpään */
  pool.sort((a,b)=>nbD(m,a)-nbD(m,b));let best=pool[0];const bid=nbId(best),cur=m.tgId===undefined?null:nmTgtGet(m.tgId);
  let T=best;if(cur&&!cur.dead&&nbSame(m,cur)&&bid!==m.tgId){if(m.tgC!==bid){m.tgC=bid;m.tgCT=playTime;T=cur;}else if(playTime-m.tgCT<NM_SWITCH_T)T=cur;}   /* 1 s viive kuten olennoilla */
  if(T===best){m.tgId=bid;m.tgC=null;}
  /* satunnainen äkillinen vaihto kauempaan, kun molemmat ovat taistelussa ja matkat lähes samat */
  if(live.length>1&&playTime>(m.nbSwN||0)&&m.state==='chase'){m.nbSwN=playTime+NB_SW_DT;const da=nbD(m,live[0]);
    /* v4.54 kolme tai useampi pelaaja: kaikki taisteluetäisyydellä olevat ovat ehdokkaita (ennen vain kaksi lähintä) */
    const C=live.filter(o=>nbId(o)!==nbId(T)&&nbD(m,o)<=NB_R&&nbD(m,o)<=Math.max(NB_SW_MIN,da)*NB_RATIO);   /* käyttäjä 16.12.: 1 m ja 1,5 m → voi vaihtaa */
    if(C.length&&playTime>(m.nbSwCd||0)&&Math.random()<NB_SW_P){const o=C[(Math.random()*C.length)|0];m.nbF={id:nbId(o),u:playTime+NB_SW_T};m.nbSwCd=playTime+NB_SW_T+NB_SW_CD;m.tgId=nbId(o);m.tgC=null;return o;}}
  return T;}
/* ryntäyksen kohde: kauimmainen pelaaja ryntäysmatkalla (yksinpelissä null) */
function nbFar(m){const L=nbPlayers(m,NB_FAR[1]);if(!L||L.length<2)return null;let best=null,bd=NB_FAR[0];for(const T of L){const d=nbD(m,T);if(d>bd){bd=d;best=T;}}return best;}
/* v4.54 käyttäjä 16.12.: ryntäyksen kohde moninpelissä – NB_CH_FAR (50 %) kauimmainen pelaaja, muuten arvottu kaikkien taistelussa olevien kesken (myös lähin: ryntäys hänen läpi) */
function nbChargeTgt(m,far){const L=nbPlayers(m,NB_FAR[1]);if(!L||L.length<2)return far;
  if(Math.random()<NB_CH_FAR){let b=null,bd=-1;for(const T of L){const d=nbD(m,T);if(d>bd){bd=d;b=T;}}return b;}return L[(Math.random()*L.length)|0];}
/* heiton kohteet (v4.55 käyttäjä 16.12.): NB_THR_ALL (5 %) heitoista kaikkiin pelaajiin yhtä aikaa, muuten yksi arvottu pelaaja – kauempi hieman
   todennäköisemmin (paino NB_THR_FAR ^ sija etäisyysjärjestyksessä: 2 pelaajaa 1 : 1,1, 3 pelaajaa 1 : 1,1 : 1,21). Yksinpelissä [T0]. */
function nbThrowTgts(m,a,T0){const L=nbPlayers(m,NB_R);if(!L||L.length<2)return [T0];
  if(!a.mode)a.mode=Math.random()<NB_THR_ALL?'all':'one';
  if(a.mode==='all')return L;
  L.sort((x,y)=>nbD(m,x)-nbD(m,y));let tot=0;const w=L.map((T,i)=>tot+=Math.pow(NB_THR_FAR,i));let r=Math.random()*tot;
  for(let i=0;i<L.length;i++)if(r<w[i])return [L[i]];return [L[L.length-1]];}
/* v4.55 käyttäjä: pomon terveyspalkin viimeisessä vaiheessa (Kalmanvartijan raivo, ulottuvuuspomon loppuraivo) heitot ja kivisateen alueet ennakoivat
   kävelysuuntaa NB_FIN_LEAD s lisää. Vain moninpelissä (yksinpelissä 0 → ennallaan). */
function nbLead(m,T){if(!nbPlayers(m,NB_R)||!(m.phase2||m.fin))return 0;if(T&&nbZig(T))return 0;return Math.random()<NB_NOLEAD_P?0:NB_FIN_LEAD;}   /* v4.56 väistelijä / välillä ei ennakkoa */
/* v4.56 käyttäjä 17.12.: VÄISTELY JA "VÄLILLÄ EI ENNAKKOA". Isäntä seuraa jokaisen pelaajan kulkusuuntaa NB_ZIG_DT s välein (vain liikkuessa ≥ NB_ZIG_V m/s):
   suunta vaihtuu, kun se poikkeaa viimeisestä pidetystä suunnasta yli NB_ZIG_A astetta (loiva kaarre < 45° päivittää suuntaa, ei laske). Kun vaihtoja on
   NB_ZIG_N (2) viimeisen NB_ZIG_T (5) s aikana, pelaaja väistelee → kaikki ennakointi pois, isku suoraan nykyiseen paikkaan. Lisäksi NB_NOLEAD_P (30 %) kerroista
   ennakkoa ei käytetä koskaan (arvaamattomuus). Viivahyökkäykset (maapiikit, tulilinjat) ennakoivat vasta, kun pomon terveys on alle NB_LINE_HP (10 %),
   NB_LINE_LEAD s kävelysuuntaan. Vain moninpelissä (nbPlayers null → yksinpeli ennallaan). */
const NB_ZIG_A=100,NB_ZIG_N=2,NB_ZIG_T=5,NB_ZIG_DT=.2,NB_ZIG_V=1.2,NB_NOLEAD_P=.3,NB_LINE_LEAD=.45,NB_LINE_HP=.1;
function nbAngD(a,b){return Math.abs(((a-b+Math.PI)%TAU+TAU)%TAU-Math.PI)*180/Math.PI;}
function nbDirStep(T){const k=nbId(T);let z=NB.zig.get(k);if(!z){z={a:null,c:[]};NB.zig.set(k,z);}while(z.c.length&&playTime-z.c[0]>NB_ZIG_T)z.c.shift();
  if(T.dead||Math.hypot(T.vel.x,T.vel.z)<NB_ZIG_V)return;const a=Math.atan2(T.vel.x,T.vel.z);if(z.a==null){z.a=a;return;}const d=nbAngD(a,z.a);
  if(d>NB_ZIG_A){z.c.push(playTime);z.a=a;}else if(d<45)z.a=a;}
function nbDirTick(){if(playTime<NB.zt&&playTime>NB.zt-1)return;NB.zt=playTime+NB_ZIG_DT;if(!NMOB.tg.size)return;nbDirStep(P);for(const T of NMOB.tg.values())nbDirStep(T);}
function nbZig(T){const z=NB.zig.get(nbId(T));if(!z)return false;while(z.c.length&&playTime-z.c[0]>NB_ZIG_T)z.c.shift();return z.c.length>=NB_ZIG_N;}
/* viivan tähtäyspiste: null = suoraan pelaajaan (yksinpeli, terveys ≥ 10 %, väistely tai arvonta) */
function nbLineAim(m,T){if(!T||!nbPlayers(m,60)||!(m.maxHp>0&&m.hp/m.maxHp<NB_LINE_HP))return null;if(nbZig(T)||Math.random()<NB_NOLEAD_P)return null;
  return {x:T.pos.x+T.vel.x*NB_LINE_LEAD,z:T.pos.z+T.vel.z*NB_LINE_LEAD};}
/* kivisade moninpelissä (v4.54 käyttäjä 16.12.): NB_RAIN_FOCUS (50 %) kerroista KAIKKI kivet yhden arvotun pelaajan ympärille – kiviä yksinpelin määrä × pelaajamäärä,
   laajempi alue (NB_RAIN_R) ja keskipiste ennakoiden kävelysuuntaa (NB_RAIN_LEAD s); muuten jokainen pelaaja saa yksinpelin kivimäärän omalle kohdalleen (tasan kaikille).
   null = yksinpeli (ai.js rockRain käyttää TP:tä). */
function nbRainPlan(m,n){const L=nbPlayers(m,45);if(!L||L.length<2)return null;
  if(Math.random()<NB_RAIN_FOCUS)return {focus:L[(Math.random()*L.length)|0],n:n*L.length};
  const o=[];for(const T of L)for(let i=0;i<n;i++)o.push(T);return {list:o,n:o.length};}
/* keskitetyn sateen kiven paikka: 2 ensimmäistä suoraan ennakoituun kohtaan, puolet kävelysuunnan linjalle, loput laajalle ympärille */
function nbRainSpot(T,i,N,lx){const ld=NB_RAIN_LEAD+(lx||0),cx=T.pos.x+T.vel.x*ld,cz=T.pos.z+T.vel.z*ld,sp=Math.hypot(T.vel.x,T.vel.z);
  if(i<2){const a=Math.random()*TAU,r=Math.random()*1.2;return [cx+Math.cos(a)*r,cz+Math.sin(a)*r];}
  if(sp>.5&&i<N/2){const ux=T.vel.x/sp,uz=T.vel.z/sp,s=(Math.random()*2-.6)*NB_RAIN_R*.8,w=(Math.random()-.5)*3;return [cx+ux*s-uz*w,cz+uz*s+ux*w];}
  const a=Math.random()*TAU,r=2+Math.sqrt(Math.random())*NB_RAIN_R;return [cx+Math.cos(a)*r,cz+Math.sin(a)*r];}
/* toinen maapiikkirivi: lähin juuri nyt, joka ei ollut ensimmäisen rivin kohde (tarkistetaan erikseen) */
function nbLineN(m,R){const L=nbPlayers(m,R);return L&&L.length>1?L.length:1;}   /* v4.54 käyttäjä 16.12.: viivahyökkäyksiä (maapiikit, tulilinja) yhtä monta kuin pelaajia */
function nbNearest(m,R){const L=nbPlayers(m,R);if(!L||!L.length)return null;let b=L[0],bd=nbD(m,b);for(const T of L){const d=nbD(m,T);if(d<bd){bd=d;b=T;}}return b;}
/* kiven roiske maahan (state.js) myös vieraille */
function netRockSplash(p,pos){if(NET.mode!=='host'||!NMOB.tg.size||p.owner==='vis')return;for(const T of NMOB.tg.values())if(!T.dead&&dist2(pos.x,pos.z,T.pos.x,T.pos.z)<9)T.hq.push({d:nwR(p.dmg),x:nwR(pos.x),z:nwR(pos.z),c:'murskaus',sz:1});}

/* ---------------- ISÄNTÄ: tehosteet vieraille ---------------- */
function nbFx(m,e){if(typeof NET==='undefined'||NET.mode!=='host'||!nwAny())return;e.x0=nwR(m.pos.x);e.z0=nwR(m.pos.z);if(m.nid)e.id=m.nid;e.dm=nmMDim(m);NB.q.push(e);}   /* v4.52 dm = tila (vain saman tilan vieraille) */
function nbTick(){nbHpTick();nbDirTick();if(!NB.q.length)return;const l=NB.q.splice(0);
  for(const g of NET.conns.values()){if(!g.joined)continue;const T=NMOB.tg.get(g.id);if(!T)continue;const td=T.dim||'',L=l.filter(e=>(e.dm||'')===td&&dist2(e.x0,e.z0,T.pos.x,T.pos.z)<NB_FX_R*NB_FX_R);if(L.length)netSend(g.r,{t:'bfx',l:L});}}
/* v4.52 HERÄTYS ulottuvuuspomolle: kuka tahansa elossa oleva pelaaja samassa ulottuvuudessa pomohuoneessa (yksinpelissä null → dungeons.js käyttää P:tä) */
function nbWakeBy(m,gy,dist){const L=nbPlayers(m,1e4);if(!L)return null;
  for(const T of L){if((T===P?P.spawnProt||0:T.spawnProt)>0||Math.abs(T.pos.y-gy)>=4)continue;if(m.devSpawn?Math.hypot(T.pos.x-m.pos.x,T.pos.z-m.pos.z)<10:inBossRoom(BUILT[m.realm],T.pos.x,T.pos.z))return true;}
  return false;}
/* v4.52 tulilinja polttaa myös vieraita (isäntä; dungeons.js updateFireLines) */
function nbFireHit(f){if(NET.mode!=='host'||!NMOB.tg.size||f.vis)return;f.hs=f.hs||new Set();
  for(const T of NMOB.tg.values()){if(T.dead||!T.dim||BUILT[T.dim]!==f.R||Math.abs(T.pos.y-f.y)>=1.5)continue;const vx=f.x1-f.x0,vz=f.z1-f.z0,l2=vx*vx+vz*vz||1,u=clamp(((T.pos.x-f.x0)*vx+(T.pos.z-f.z0)*vz)/l2,0,1);
    if(dist2(T.pos.x,T.pos.z,f.x0+vx*u,f.z0+vz*u)>=.75*.75)continue;
    if(!f.hs.has(T)){f.hs.add(T);T.hq.push({d:20,x:nwR(f.x0),z:nwR(f.z0),n:'Tulilinja',ty:'',b:1,c:'isku',sz:1});netMsgG(T,'Tulilinja polttaa!','warn');}
    if(playTime-T.igT>=NM_IG_T){T.igT=playTime;T.hq.push({ig:1});}}}
/* nmRec: pomon lisätiedot nukelle */
function nbRec(m,ex){const a=m.def.ai;if(a!=='boss'&&a!=='rboss')return;if((m.nbHpN||1)>1)ex.mh=Math.round(m.maxHp);   /* v4.55 skaalattu terveys */if(m.act){ex.ak=m.act.k;ex.at=nwR(m.act.t);if(m.act.ax)ex.ax=1;}if(m.phase2)ex.p2=1;if(m.state==='rise'||m.state==='intro'||m.state==='sink')ex.t=nwR(m.t||0);if(m.woke)ex.w=1;
  if(a==='rboss'){if((m.phase|0)>1)ex.ph=m.phase|0;if(m.fin)ex.fn=1;}}   /* v4.52 ulottuvuuspomo: vaihe ja loppuraivo */

/* ---------------- VIERAS: pomon nukke ja tehosteet ---------------- */
function nbDollAdd(m,ex){const a=m.def.ai;if(a!=='boss'&&a!=='rboss')return;m.nBoss=1;if(ex&&ex.w)m.woke=1;NB.dolls++;
  if(a==='rboss'){m.riseY=DUN.y;m.home={x:m.pos.x,z:m.pos.z};m.phase=1;if(m.state==='sleep'){m.pos.y=DUN.y;bossHide(m,(m.def.fh||4)+1.5);m.nSl=1;}}   /* v4.52 ulottuvuuspomon nukke: nukkuu piilossa kuten isännällä */
  else{m.riseY=terrainH(m.pos.x,m.pos.z);boss=m;}nbDollEx(m,ex||{});}
function nbDollEx(m,ex){if(!m.nBoss)return;if(ex.mh>0&&isFinite(+ex.mh))m.maxHp=+ex.mh;
  if(ex.ak){const k=String(ex.ak).slice(0,10),t=+ex.at||0;if(!m.act||m.act.k!==k||t+.05<m.act.t-.3)m.act={k,t,hit:0};else if(Math.abs(m.act.t-t)>.25)m.act.t=t;m.act.ax=ex.ax?1:0;}else if(m.act){m.act=null;bossChargeReset(m);}
  if(ex.p2&&!m.phase2){m.phase2=true;if(m.type==='vartija'&&typeof vartijaRage==='function')vartijaRage(m);}
  if(ex.ph>(m.phase|0))m.phase=ex.ph|0;if(ex.fn&&!m.fin){m.fin=true;bossFinalGlow(m);}   /* v4.52 ulottuvuuspomo (ilmoitukset ja karjaisu tulevat bfx-tapahtumina) */
  if(ex.t!=null)m.nT=+ex.t||0;if(ex.w)m.woke=1;}
/* v4.92 herätyksen karjaisu ja ilmoitus vieraalla täsmälleen kerran: oma merkki nHow, ei isännän ex.w (ehtii joskus ennen omaa animaatiota, joskus sen jälkeen – KORJAUKSET 382) */
function nbHowl(m){if(m.nHow)return;m.nHow=1;m.woke=0;bossWakeRoar(m);}
/* netMobDolls: true = asento hoidettu (ei animMob) */
function nbDoll(m,dt){if(!m.nBoss)return false;const f=m.f;if(m.def.ai==='rboss')return nbDollR(m,dt);
  if(m.state==='rise'){m.nRose=1;m.t=Math.max(m.t||0,m.nT||0);m.t+=dt;const gy=terrainH(m.pos.x,m.pos.z);if(m.t>=5.9)nbHowl(m);if(m.t>5.9)m.yaw=lerpAngle(m.yaw,Math.atan2(P.pos.x-m.pos.x,P.pos.z-m.pos.z),kExp(3,dt));bossRisePose(m,dt,gy,7.5);return true;}
  if(m.nRose&&m.state==='chase')nbHowl(m);   /* nousun loppu jäi näkemättä (kuva pätki) */
  if(m.rz)bossRiseFxEnd(m);f.g.visible=true;
  if(m.phase2&&m.state==='chase'&&!(m.act&&m.act.k==='charge'))bossEyes(m,.5);
  const a=m.act;if(!a)return false;a.t+=dt/BOSS_SLOW;nbChargeHold(a);
  if(a.k==='swipe')f.armR.rotation.x=a.t<1.12?-2.6*a.t/1.12:lerp(-2.6,-.2,Math.min(1,(a.t-1.12)/.2));
  else if(a.k==='slam')slamArms(f,a.t,1.54);
  else if(a.k==='spikes')slamArms(f,a.t,.9);
  else if(a.k==='rain')f.armL.rotation.x=f.armR.rotation.x=-3*Math.min(1,a.t/.9);
  else if(a.k==='charge')bossChargePose(m,a);
  else if(a.k==='throw')f.armR.rotation.x=-2.8*Math.min(1,a.t/.8);
  else return false;
  f.g.position.copy(m.pos);f.g.rotation.y=m.yaw;return true;}
/* v4.52 ulottuvuuspomon nukke: nukkuu piilossa, herää (8 s nousu), hyökkäysten asennot isännän iskusta (sama hidastus kuin isännällä) */
function nbDollR(m,dt){const f=m.f,d=m.def;
  if(f.sway)for(const w of f.sway){w.m.rotation.z=w.bz+Math.sin(playTime*w.f+w.p)*w.a;w.m.rotation.x=w.bxr+Math.cos(playTime*w.f*.8+w.p)*w.a*.6;}
  if(m.fin&&m.finMats){const p=.6+.4*Math.sin(playTime*6);for(const mt of m.finMats)mt.emissive.setRGB(.9*p,.08*p,.03*p);}
  if(m.state==='sleep'){m.nRose=m.nHow=0;if(!m.nSl){m.nSl=1;m.act=null;bossChargeReset(m);m.woke=0;m.pos.y=DUN.y;bossHide(m,(d.fh||4)+1.5);}f.g.visible=false;return true;}
  if(m.nSl||m.state==='rise'||m.state==='intro')m.nRose=1;m.nSl=0;   /* nähtiin nukkuvana tai nousevana → karjaisu kuuluu tälle vieraalle, vaikka nousun loppu jäisi väliin */
  if(m.state==='rise'||m.state==='intro'){m.t=Math.max(m.t||0,m.nT||0);m.t+=dt;if(m.t>=5.9)nbHowl(m);if(m.t>5.9)m.yaw=lerpAngle(m.yaw,Math.atan2(P.pos.x-m.pos.x,P.pos.z-m.pos.z),kExp(3,dt));bossRisePose(m,dt,DUN.y,(d.fh||4)+1.5);return true;}
  if(m.rz)bossRiseFxEnd(m);f.g.visible=true;if(m.sinking){m.sinking=0;m.pos.y=DUN.y;}
  if(m.nRose)nbHowl(m);   /* jäi nousun aikana väliin (kuva pätki) */
  const a=m.act;if(!a){if(m.chPose)bossChargeReset(m);return false;}const slow=d.kit.includes('throw')?BOSS_SLOW:1;a.t+=dt/slow;nbChargeHold(a);
  if(a.k==='swipe')f.armR.rotation.x=a.t<.8?-2.6*a.t/.8:lerp(-2.6,-.2,Math.min(1,(a.t-.8)/.2));
  else if(a.k==='slam')slamArms(f,a.t,1.1);
  else if(a.k==='charge')bossChargePose(m,a);
  else if(a.k==='throw')f.armR.rotation.x=-2.8*Math.min(1,a.t/.8);
  else if(a.k==='nova')f.armR.rotation.x=f.armL.rotation.x=-2.9*Math.min(1,a.t/1.2);
  else if(a.k==='fireline'){const st=a.t%1.05;f.armR.rotation.x=f.armL.rotation.x=st<.7?-2.8*st/.7:lerp(-2.8,-.3,Math.min(1,(st-.7)/.15));}
  else if(a.k==='summon')f.armR.rotation.x=f.armL.rotation.x=-2.6*Math.min(1,a.t/1);
  else return false;
  f.g.position.copy(m.pos);f.g.rotation.y=m.yaw;return true;}
function nbV(a){return Array.isArray(a)&&a.length===3&&nwFin(+a[0],+a[1],+a[2])?new V3(+a[0],+a[1],+a[2]):null;}
function nbFxShow(l){for(const e of l){if(!e||typeof e!=='object')continue;const m=e.id?NMOB.dolls.get(e.id):null;
  switch(e.k){
  case 'spk':if(nwFin(+e.x,+e.z,+e.a))spikeLineAt(+e.x,+e.z,+e.a,null);break;
  case 'rock':{const f=nbV(e.f),t=nbV(e.to);if(f&&t)throwRock(f,t,0,'vis');break;}
  case 'rain':if(Array.isArray(e.l))for(const r of e.l.slice(0,24)){if(!Array.isArray(r)||r.length<6||!nwFin(...r.map(Number)))continue;warnRing(+r[0],+r[1],+r[2],1.6,1.57);throwRock(new V3(+r[3],+r[4],+r[5]),new V3(+r[0],+r[1],+r[2]),0,'vis');}break;
  case 'slam':if(nwFin(+e.x,+e.y,+e.z)){const R=clamp(+e.r||SLAM_R,1,20);sfx('slam');slamZone(+e.x,+e.y,+e.z,R,nbCol(e.c,0xc8c2b0));burst(+e.x,+e.y+.3,+e.z,nbCol(e.w,0x5d5a54),16,7);nbShake(+e.x,+e.z,.6);}break;
  case 'sw':if(nwFin(+e.x,+e.y,+e.z))shockwave(+e.x,+e.y,+e.z,clamp(+e.r||8,1,20),nbCol(e.c,0x8ffff0));break;
  case 'fl':if(nwFin(+e.x,+e.y,+e.z,+e.a,+e.l)&&P.inDun&&P.realm&&BUILT[P.realm]){nbShake(+e.x,+e.z,.35);fireLineAdd(BUILT[P.realm],+e.x,+e.y,+e.z,+e.a,clamp(+e.l,0,8),true);}break;   /* v4.52 tulilinja (vahinko isännältä) */
  case 'spw':if(nwFin(+e.x,+e.y,+e.z)){shockwave(+e.x,DUN.y+.2,+e.z,5,nbCol(e.c,0xffffff));burst(+e.x,+e.y,+e.z,nbCol(e.c,0xffffff),16,5);sfx('roar');if(e.m)msg(String(e.m).slice(0,90),'warn');}break;   /* v4.52 Kalmanpesä herää */
  case 'sph':{const S=P.inDun&&P.realm&&BUILT[P.realm]&&BUILT[P.realm].spw;if(S&&isFinite(+e.p))floatText(clamp(+e.p|0,0,100)+' %',S.x,S.y0+3.3,S.z,'#d9d2c3');break;}
  case 'roar':if(m){sfx('roar',+e.v||1,+e.p||1);bossRoar(m,{p:+e.p||1,v:+e.v||1});nbShake(m.pos.x,m.pos.z,.4);}break;
  case 'msg':if(typeof e.m==='string')msg(e.m.slice(0,90),e.c==='loot'?'loot':'warn');break;
  }}}
const nbCol=(c,d)=>typeof c==='number'&&c>=0&&c<=0xffffff?c:d;
function nbShake(x,z,v){const d=Math.hypot(P.pos.x-x,P.pos.z-z);if(d<40)shake(v*(1-d/40));if(typeof rumble==='function')rumble('slam',rumbleK(x,z,6,30));}
function nbReset(){NB.q.length=0;NB.dolls=0;NB.zig.clear();}

/* ---------------- v4.57 POMON SAALIS JA NIUKAT ARVOESINEET PELAAJAMÄÄRÄN MUKAAN (käyttäjä 17.12.) ----------------
   PÄÄTÖS: yksinpelissä yhdelle pelaajalle mitoitetut saaliit kerrotaan moninpelissä pelaajamäärällä, jotta jokainen saa omansa:
   - Pomon saalis (actions.js killMob): jokaiselle pelissä olevalle pelaajalle oma arvottu erä (esim. vartijan sydän ja ulottuvuuspomon hiidenkivi
     kullekin). Erä on varattu omistajalleen NB_RSV_T s (muut eivät voi poimia; viesti kertoo kenen ja kauanko), sen jälkeen kenen tahansa.
   - Niukat arvoesineet arkuissa (ui.js openFound, NB_SCARCE: hiidenkivi) × pelaajamäärä avaushetkellä.
   - Avaimet ja sinetti (etenemisen lukot) pysyvät yksittäisinä: portti aukeaa kaikille yhteisesti, joten useampi avain ei auttaisi ketään.
   - Varaus kulkee pudonneen esineen tietueessa (networld.js nwDropRec kohta 17: [omistaja, nimi, jäljellä s]); isäntä tarkistaa vieraan poiminnan. */
const NB_RSV_T=120,NB_SCARCE=['hiidenkivi'];
function nbPlayerN(){if(typeof NET==='undefined'||NET.mode==='off')return 1;if(NET.mode==='host')return nbRealN();return Math.max(1,NET.names.size);}
function nbLootOwners(m){if(typeof NET==='undefined'||NET.mode!=='host')return null;const L=[{u:'h',n:String(NET.name||'Isäntä')}];
  for(const g of NET.conns.values())if(g.joined)L.push({u:g.uid||'x'+g.id,n:String(g.name||'Vieras')});if(L.length<2)return null;
  if(m&&m.type==='vartija'&&!m.devSpawn)flags.sydN=Math.max(flags.sydN|0,L.length);return L;}   /* story.js expectedUnique: sydän jokaiselle */
function nbLootRsv(d,o){if(!d||!o||!o.u)return;d.rs=String(o.u).slice(0,40);d.rsN=String(o.n||'').slice(0,20);d.rsT=performance.now()+NB_RSV_T*1000;}
function nbRsvLive(d){if(!d||!d.rs)return false;if(performance.now()>=d.rsT){d.rs=null;return false;}return true;}
function nbRsvRec(d){if(!nbRsvLive(d))return 0;return [d.rs,d.rsN||'',Math.max(1,Math.round((d.rsT-performance.now())/1000))];}
function nbRsvSet(d,r){if(!d||!Array.isArray(r)||typeof r[0]!=='string')return;const s=clamp(+r[2]||0,0,NB_RSV_T);if(!(s>0))return;
  d.rs=r[0].slice(0,40);d.rsN=String(r[1]||'').slice(0,20);d.rsT=performance.now()+s*1000;}
function nbRsvMe(){return NET.mode==='host'?'h':typeof ncUid==='function'?ncUid():'';}
function nbRsvOther(d,u){return nbRsvLive(d)&&d.rs!==u;}
/* oma poiminta (state.js): toisen varaama → ei poimita, viesti 4 s välein */
function nbRsvBlock(d){if(typeof NET==='undefined'||NET.mode==='off'){d.rs=null;return false;}if(!nbRsvOther(d,nbRsvMe()))return false;
  const t=performance.now();if(!(NB.rsMsg>t)){NB.rsMsg=t+4000;msg(`Varattu pelaajalle ${d.rsN||'toinen pelaaja'} – vapautuu ${Math.ceil((d.rsT-t)/1000)} s kuluttua`,'warn');}return true;}
function nbScarceMul(loot){const n=nbPlayerN();if(n<2||!Array.isArray(loot))return loot;return loot.map(e=>NB_SCARCE.includes(e[0])?[e[0],e[1]*n]:e);}
