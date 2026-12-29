/* Hiidenmaa – cycle.js
   v3.89 PAHUUDEN HERÄTYS eli uusi kierros (käyttäjä 11.12.) */
'use strict';
/* Kun Kalmanvartija on voitettu ja pelaaja on tasolla CYC_LVL[kierros] (40, 80, 150, 250, 400, 600, 800, 999), Kalmankehän alttarille voi
   uhrata Kalmanuhreja (resepti tasolla 40, työpenkki; tarvitaan kierroksen numero kappaletta). Silloin (cycStart):
   - kaikki pomot heräävät: Jäätär, Kalmaherra, Aarnihirviö, Hautakummun ylimys (sinetti) ja Kalmanvartija (vaatii taas 3 sirpaletta)
   - portit lukkoon, Jääavain uuteen arkkuun, ulottuvuudet luodaan uudelleen (uusi siemen), niiden arkut ja tynnyrit täynnä
   - tyhjät maailman arkut täyttyvät, hautakirstut ja kohteiden vartijat palaavat, tarinan tehtävälista alkaa alusta
   - harmaus leviää näkyvästi alttarilta 22 s:ssa (CYC_W, varjostin uGreyR) ja koko saari himmenee (curseK environment.js), kunnes vartija kaatuu
   Pomojen terveys ja isku × cycK: 1. kierros ×1,5, 2. ×1,7, 3. ×1,8, sitten +0,1 per kierros (käyttäjä: +50 % +20 % +10 % …).
   Isku: hurtPlayer kertoo lähimmän herätetyn pomon kertoimella (cycDmgK, 50 m), joten myös iskuaallot ja tulilinjat vaikeutuvat.
   Herätetyn pomon kaato antaa CYC_BOSS-XP × cycK (noin 2–4 tasoa). Lopputekstit tulevat joka kierroksella, mutta ne voi ohittaa (END.skip). */
const CYC_LVL=[40,80,150,250,400,600,800,999],CYC_KS=[1,1.5,1.7,1.8],CYC_STEP=.1,CYC_DMG_R=50;
const CYC_BOSS={vartija:8000,aarnihirvio:5000,kalmaherra:4000,jaajattari:3000,ylimys:2000};
const cycN=()=>flags&&flags.cyc|0;
const cycKOf=n=>n<CYC_KS.length?CYC_KS[n]:CYC_KS[CYC_KS.length-1]+CYC_STEP*(n-CYC_KS.length+1);
const cycK=()=>cycKOf(cycN());
const cycNextLvl=()=>CYC_LVL[cycN()];
const cycOffer=()=>cycN()+1;
const cycPct=k=>Math.round((k-1)*100);
// herätetty pomo vahvemmaksi (spawnMob ja Hautakummun ylimys enterDungeonissa)
function cycScale(m){if(!m||m.cycK||cycN()<1||!CYC_BOSS[m.type])return m;if(m.type==='ylimys'&&!m.sinetti)return m;const k=cycK();m.hp=m.maxHp=Math.round(m.maxHp*k);m.cycK=k;return m;}
function cycDmgK(){if(cycN()<1)return 1;let k=1;for(const m of mobs)if(m.cycK&&!m.dead&&m.cycK>k&&!!m.dun===!!P.inDun&&dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)<CYC_DMG_R*CYC_DMG_R)k=m.cycK;return k;}
function cycKillXp(m){if(m.cycK&&CYC_BOSS[m.type]&&!m.devSpawn){const n=Math.round(CYC_BOSS[m.type]*m.cycK);addXp(n,`Herätetty ${m.def.n}`);}}
/* ---------------- alttari ---------------- */
function cycAltarLabel(){const L=cycNextLvl();if(L==null)return 'Kehä on hiljainen – pahuus on kukistettu lopullisesti';
  if(playerLevel()<L)return `Kehä on hiljainen (pahuuden voi herättää tasolla ${L})`;
  return `Uhraa Kalmanuhrit (${invCount('kalmanuhri')}/${cycOffer()}) – herätä pahuus (${cycN()+1}. kierros)`;}
function cycAltarUse(){const L=cycNextLvl();if(boss||(typeof END!=='undefined'&&END.ph))return;
  if(L==null){msg('Pahuus on kukistettu lopullisesti. Kehä lepää.');return;}
  if(playerLevel()<L){msg(`Kehä on hiljainen. Pahuuden voi herättää tasolla ${L}.`,'warn');return;}
  const need={kalmanuhri:cycOffer()};if(!hasReq(need)){msg(`Tarvitset ${cycOffer()} Kalmanuhria (työpenkki, taso 40).`,'warn');return;}
  if(typeof netCycBlock==='function'&&netCycBlock())return;   /* v4.53 moninpeli: kaikki ulkona */
  payReq(need);invDirty=true;cycStart();}
/* ---------------- uusi kierros ---------------- */
function cycStart(){const n=cycN()+1;flags.cyc=n;
  flags.boss=0;flags.altarSt=0;delete flags.bossHp;flags.peace=0;flags.peacePend=0;flags.sinetti=0;delete flags.bossDeaths;
  for(const k of ['rb','rbHp','rl','lk','rs','rm','sd','ri','rnc','gk','vloc'])delete flags[k];delete flags.sirpC;delete flags.hkC;
  if(flags.mq){for(const k of Object.keys(flags.mq))delete flags.mq[k];}
  const fc=fo('fc'),rc=fo('rc');for(const k of Object.keys(fc))if(/^portal\d:/.test(k))delete fc[k];for(const k of Object.keys(rc))if(/^portal/.test(k))delete rc[k];
  if(flags.xadd)for(const k of Object.keys(flags.xadd))if(/^portal/.test(k))delete flags.xadd[k];
  for(const m of [...mobs])if(m.dun&&!P.inDun)mobRemove(m);
  resetRealms();for(const id of REALM_IDS)setPortalLook(id);
  // tyhjät maailman arkut täyttyvät (pelaajan arkkuun jättämät tavarat säilyvät), hautakirstut ja kohteiden kannet kiinni
  for(const c of worldChests()){const it=fc[c.key];if(it&&it.some(Boolean))continue;delete fc[c.key];
    if(c.key.startsWith('ruin:'))flags.ruins[c.key.slice(5)]=0;
    else if(c.key.startsWith('poi:')){const k=c.key.slice(4);delete fo('poi')[k];}
    else if(c.key.startsWith('sarc:')){const i=+c.key.slice(5);flags.sarc[i]=0;}}
  syncChests();planLoot(false);
  for(const k in dunKilled)delete dunKilled[k];if(flags.sb&&flags.sb.s===2){delete flags.sb;delete fc[STB_KEY];}   /* v4.86 kivikarhu nukkuu taas */
  delete flags.qi;questKey='';goalShown=-1;
  {const sm=new THREE.MeshBasicMaterial({color:0x2a3a39});circleStones.forEach(r=>r.material=sm);}   /* v4.15 yksi materiaali kaikille */syncAltar();
  CYC_W.on=true;CYC_W.t=0;flags.moorHeal=0;
  if(typeof netCycEv==='function')netCycEv(n);   /* v4.53 moninpeli: sama kierros kaikille (netend.js) */
  msg(`Pahuus herää! ${n}. kierros – pomot ${cycPct(cycK())} % vahvempia.`,'warn');
  ntEvent();msgA('Portit sulkeutuivat ja Jääavain on taas kätketty.','warn');   /* v4.92 purkaus ensin rauhassa (notices.js) */
  sfx('roar');shake(.9);if(typeof rumble==='function')rumble('slam',rumbleK(LOC.circle.x,LOC.circle.z,10,60));   // v4.08 maa järisee
  if(typeof shockwave==='function')shockwave(LOC.circle.x,6,LOC.circle.z,14);
  try{saveGame(true);}catch(e){console.error(e);}}
/* ---------------- harmaa aalto ja saaren himmeneminen ---------------- */
const CYC_W={on:false,t:0,T:22,R:270};let curseK=0;
const CURSE_SAT=.3;   // koko saaren värikylläisyys −30 % kirouksen aikana (renderer-kanvaasin saturate, environment.js moorSatSet)
function cycGreyTick(dt){const W=CYC_W;
  if(W.on){W.t+=dt;const p=sstep(0,1,W.t/W.T),R=p*W.R;HEAL_U.uGreyR.value=R;MOOR_HEAL=1-p;cycFlowers(R);
    if(W.t>=W.T){W.on=false;HEAL_U.uGreyR.value=1e4;}}   /* v4.15: aalto peittää koko saaren, kunnes ruoho on vaihdettu – ennen −1e4 → koko nummi välähti vihreänä ruudun ajan (KORJAUKSET 166) */
  GRASS_CYC.uGW.value=W.on||(GRASS_CYC.uGW.value>0&&(grassDirty||GB.gen||END.healK>0))?1:0;   /* v4.15 ruoho harmaantuu aallon mukana (resources.js grassCompile), pois kun harmaa ruoho on rakennettu */
  if(!W.on&&!GRASS_CYC.uGW.value&&HEAL_U.uGreyR.value>0&&!(END.healK>0))HEAL_U.uGreyR.value=-1e4;
  const tg=cycN()>0&&!flags.boss?1:0;curseK=lerp(curseK,tg,kExp(W.on?.25:.12,dt));if(Math.abs(curseK-tg)<.002)curseK=tg;}
const _cycM=new THREE.Matrix4().makeScale(1e-4,1e-4,1e-4);
function cycFlowers(R){if(typeof FLOWER==='undefined'||!FLOWER.im)return;const M=_cycM;let ch=false;
  for(let i=0;i<FLOWER.n;i++){if(FLOWER.d[i].r>=R||FLOWER.d[i].cut)continue;FLOWER.d[i].cut=1;FLOWER.im.setMatrixAt(i,M);FLOWER.st.setMatrixAt(i,M);ch=true;}
  if(ch){FLOWER.im.instanceMatrix.needsUpdate=FLOWER.st.instanceMatrix.needsUpdate=true;}}
function cycFlowerReset(){if(typeof FLOWER!=='undefined'&&FLOWER.d){for(const f of FLOWER.d)delete f.cut;FLOWER.k=-1;}}
