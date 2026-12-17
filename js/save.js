/* Hiidenmaa – save.js
   Tallennus ja lataus (localStorage + tallennuskoodi) */
'use strict';

/* ---------------- SAVE / LOAD ---------------- */
const SKEY='hmo_save_v1';
/* v1.36 (lista 3, kohdat 20–21): 5 tallennuspaikkaa. Paikka 0 = SKEY (vanha tallennus jatkuu siinä nimellä "Maailma 1"), paikat 1–4 =
   SKEY+'_1'…'_4'. Tiedot listaa varten avaimessa hmo_slots = [{name, at, day, lvl, mapId, min} | null] ×5. Nykyinen paikka curSlot
   säilyy kartanvaihdon uudelleenlatauksen yli (sessionStorage hmo_cur). */
const SLOTS=6,   /* v3.13 käyttäjä: 6 maailmaa (3 × 2 korttia) */slotKey=i=>i?SKEY+'_'+i:SKEY;
let curSlot=-1;try{const c=sessionStorage.getItem('hmo_cur');if(c!==null)curSlot=+c;}catch(e){}
function slotMeta(){let m=null;try{m=JSON.parse(localStorage.getItem('hmo_slots')||'null');}catch(e){}if(!Array.isArray(m))m=[];while(m.length<SLOTS)m.push(null);
  for(let i=0;i<SLOTS;i++)if(!m[i]){let d=null;try{d=JSON.parse(localStorage.getItem(slotKey(i))||'null');}catch(e){}if(d)m[i]={name:'Maailma '+(i+1),at:Date.now(),day:d.dayN||1,lvl:0,mapId:d.mapId||0,min:Math.round((d.playTime||0)/60)};}
  return m;}
function setSlotMeta(m){try{localStorage.setItem('hmo_slots',JSON.stringify(m));}catch(e){}}
function setCurSlot(i){curSlot=i;try{sessionStorage.setItem('hmo_cur',String(i));}catch(e){}}
/* v4.44 ONLINE: kaksi maailmalistaa (docs/MONINPELI.md › Maailmalistat). 'sp' = Yksinpeli (slotKey/slotMeta, ennallaan), 'mp' = Moninpeli (omat avaimet
   hmo_mp_save_<i>, lista hmo_mp_slots). Pelissä oleva maailma = curList + curSlot (curList säilyy uudelleenlatauksen yli: sessionStorage hmo_list).
   Maailman voi siirtää tai kopioida listalta toiselle (worldMove) – myös pelissä olevan. */
const MP_SKEY='hmo_mp_save',MP_META='hmo_mp_slots',mpKey=i=>MP_SKEY+'_'+i;
let curList='sp';try{if(sessionStorage.getItem('hmo_list')==='mp')curList='mp';}catch(e){}
function setCurList(L){curList=L==='mp'?'mp':'sp';try{sessionStorage.setItem('hmo_list',curList);}catch(e){}}
function listKey(L,i){return L==='mp'?mpKey(i):slotKey(i);}
function listMeta(L){if(L!=='mp')return slotMeta();let m=null;try{m=JSON.parse(localStorage.getItem(MP_META)||'null');}catch(e){}if(!Array.isArray(m))m=[];while(m.length<SLOTS)m.push(null);return m.slice(0,SLOTS);}
function setListMeta(L,m){if(L!=='mp'){setSlotMeta(m);return;}try{localStorage.setItem(MP_META,JSON.stringify(m));}catch(e){}}
function listData(L,i){try{return JSON.parse(localStorage.getItem(listKey(L,i))||'null');}catch(e){return null;}}
function listDelete(L,i){if(L!=='mp'){deleteSlot(i);return;}try{localStorage.removeItem(mpKey(i));}catch(e){}const m=listMeta('mp');m[i]=null;setListMeta('mp',m);if(curList==='mp'&&curSlot===i&&!started)setCurSlot(-1);}
const isCurWorld=(L,i)=>typeof started!=='undefined'&&started&&curList===L&&curSlot===i;
const shotKeyOf=(L,i,mid,sd)=>(L==='mp'?'mp':'slot')+i+':'+mid+':'+sd;
/* siirto/kopio listalta toiselle: palauttaa uuden paikan (tai -1, jos kohdelista on täynnä). Pelissä oleva maailma tallennetaan ensin ja seuraa mukana. */
function worldMove(L,i,copy){const T=L==='mp'?'sp':'mp',cur=isCurWorld(L,i);if(cur&&!saveGame(true))return -1;
  const raw=(()=>{try{return localStorage.getItem(listKey(L,i));}catch(e){return null;}})(),mm=listMeta(L),tm=listMeta(T),j=tm.findIndex(x=>!x);if(!raw||!mm[i]||j<0)return -1;
  let out=raw;if(copy)try{const d0=JSON.parse(raw);if(d0&&d0.flags&&d0.flags.wid){delete d0.flags.wid;out=JSON.stringify(d0);}}catch(e){}   /* v4.51 kopio = eri maailma: vieraiden hahmot (hmo_char_<wid>) eivät jaa sitä */
  try{localStorage.setItem(listKey(T,j),out);}catch(e){return -1;}
  const o=Object.assign({},mm[i]);if(copy){o.name=o.name+' (kopio)';delete o.code;}   /* v4.49 kopio saa oman koodin */tm[j]=o;setListMeta(T,tm);
  let d=null;try{d=JSON.parse(raw);}catch(e){}if(d&&typeof shotCopy==='function')shotCopy(shotKeyOf(L,i,d.mapId||0,d.seed|0),shotKeyOf(T,j,d.mapId||0,d.seed|0),!copy);
  if(!copy){if(cur){setCurList(T);setCurSlot(j);}try{localStorage.removeItem(listKey(L,i));}catch(e){}const m2=listMeta(L);m2[i]=null;setListMeta(L,m2);}
  return j;}
/* v4.49 käyttäjä 16.12.: reilu peli. Maailma, jota ei ole pelattu DEV-tilassa (meta .dev puuttuu), avataan DEV-tila päällä vasta varmistuksen jälkeen;
   moninpelimaailmassa, jossa on käynyt muitakin pelaajia (meta .gn = nimet), kysytään kahdesti. Ensimmäisen kerran jälkeen merkintä "DEV käytetty" on pysyvä
   (kortissa), eikä kysytä enää. Uusi maailma DEV-tilassa saa merkinnän heti. */
function worldMarkDev(L,i){if(!DEV)return;if(L===undefined){L=curList;i=curSlot;}if(i<0)return;const m=listMeta(L);if(m[i]&&!m[i].dev){m[i].dev=1;setListMeta(L,m);}}
function worldGuestSeen(name){if(curList!=='mp'||curSlot<0||!name)return;const m=listMeta('mp'),w=m[curSlot];if(!w)return;const g=Array.isArray(w.gn)?w.gn:[];if(g.includes(name)||g.length>=12)return;g.push(name);w.gn=g;setListMeta('mp',m);}
function fairGate(L,i,go){const w=listMeta(L)[i];if(!DEV||!w||w.dev){go();return;}
  const ok=()=>{worldMarkDev(L,i);go();},g=L==='mp'&&Array.isArray(w.gn)?w.gn:[];
  const two=()=>{if(!g.length){ok();return;}keyDialog(`Tässä maailmassa on pelannut myös ${g.length===1?'toinen pelaaja':g.length+' muuta pelaajaa'}: ${g.slice(0,4).join(', ')}${g.length>4?' …':''}.`,[['Kyllä, DEV-tila päälle',ok],['Peruuta',null]],
    'Oletko aivan varma? Yhteisen maailman reilu tila menee pysyvästi. Merkintä "DEV käytetty" näkyy maailmassa, eikä sitä voi poistaa.');const y=document.querySelector('#keyDlgB .btn');if(y)y.classList.add('warnB');};
  keyDialog(`«${w.name}» on luotu reilussa tilassa.`,[['Pelaa DEV-tila päällä',()=>setTimeout(two,60)],['Peruuta',null]],'Haluatko varmasti mennä peliin DEV-tila päällä? Maailmaan jää pysyvä merkintä "DEV käytetty". Ilman DEV-tilaa: Asetukset › Ohjaus › Kehittäjätyökalut pois.');}
function freeSlot(){const m=slotMeta();return m.findIndex(x=>!x);}
function slotData(i){try{return JSON.parse(localStorage.getItem(slotKey(i))||'null');}catch(e){return null;}}
function deleteSlot(i){try{localStorage.removeItem(slotKey(i));}catch(e){}const m=slotMeta();m[i]=null;setSlotMeta(m);if(curSlot===i&&!started)setCurSlot(-1);}
/* v4.43 ONLINE vaihe 0 (docs/MONINPELI.md): online-versio käyttää omia avaimia hmo_* (yksinpelin avaimet samassa osoitteessa ericstudios.github.io).
   Kertatoiminto "Tuo yksinpelin maailmat" (Maailmat-näkymä, main.js renderWorlds) KOPIOI yksinpelin maailmat vapaisiin paikkoihin – alkuperäisiä ei muuteta.
   SP_PFX on ainoa paikka, jossa yksinpelin etuliite saa esiintyä (tarkistusrivi v4.43). Kuvakaappaukset kopioidaan IndexedDB:stä uudella paikkanumerolla. */
const SP_PFX='hiidenmaa_',SP_DONE='hmo_spDone',SP_COPY=['keys','profiles','pname','won','tutdone','tipseen','hgHint','tkHint','aimst','aimblink','intro','introSeen'];
function spGet(k){try{return localStorage.getItem(SP_PFX+k);}catch(e){return null;}}
function spWorlds(){let m=null;try{m=JSON.parse(spGet('slots')||'null');}catch(e){}if(!Array.isArray(m))m=[];const out=[];
  for(let i=0;i<SLOTS;i++){const raw=spGet('save_v1'+(i?'_'+i:''));if(!raw)continue;let d=null;try{d=JSON.parse(raw);}catch(e){}if(!d||typeof d!=='object')continue;
    const w=Object.assign({},m[i]||{name:'Maailma '+(i+1),at:Date.now(),day:d.dayN||1,lvl:0,mapId:d.mapId||0,min:Math.round((d.playTime||0)/60)});out.push({i,meta:w,raw,mid:d.mapId||0,sd:d.seed|0});}
  return out;}
const spSame=(a,b)=>!!a&&!!b&&a.name===b.name&&a.at===b.at;
function spPending(){let done=false;try{done=!!localStorage.getItem(SP_DONE);}catch(e){}if(done)return [];const mm=slotMeta();return spWorlds().filter(w=>!mm.some(x=>spSame(x,w.meta)));}
function spImport(cb){const W=spPending(),mm=slotMeta(),map=[];let n=0,full=0;
  for(const w of W){const j=mm.findIndex(x=>!x);if(j<0){full++;continue;}
    try{localStorage.setItem(slotKey(j),w.raw);}catch(e){full++;continue;}   /* tila loppui: jää tuomatta */
    mm[j]=Object.assign({},w.meta);map.push([w.i,j,w.mid,w.sd]);n++;}
  setSlotMeta(mm);
  for(const k of SP_COPY){const v=spGet(k);try{if(v!=null&&localStorage.getItem('hmo_'+k)==null)localStorage.setItem('hmo_'+k,v);}catch(e){}}
  if(!full)try{localStorage.setItem(SP_DONE,String(Date.now()));}catch(e){}
  spShots(map,()=>{if(cb)cb(n,full);});}
/* kuvakaappaukset: avain 'slot<i>:<kartta>:<seed>' → uusi paikka. Jos yksinpelin kantaa ei ole, se luodaan täsmälleen kuten ending.js shotDb (tyhjä 'shots'). */
function spShots(map,cb){let fin=false;const end=()=>{if(!fin){fin=true;cb();}};setTimeout(end,3000);if(!map.length||typeof indexedDB==='undefined')return end();
  try{const r=indexedDB.open(SP_PFX+'kuvat',1);r.onupgradeneeded=()=>r.result.createObjectStore('shots');r.onerror=end;
    r.onsuccess=()=>{const src=r.result;const got=[];let left=map.length;
      const put=()=>{src.close();if(!got.length)return end();shotDb(db=>{if(!db)return end();try{const tx=db.transaction('shots','readwrite');for(const g of got)tx.objectStore('shots').put(g[1],g[0]);tx.oncomplete=end;tx.onerror=end;}catch(e){end();}});};
      try{const st=src.transaction('shots').objectStore('shots');for(const [i,j,mid,sd] of map){const q=st.get('slot'+i+':'+mid+':'+sd);
        q.onsuccess=()=>{if(Array.isArray(q.result)&&q.result.length)got.push(['slot'+j+':'+mid+':'+sd,q.result]);if(--left===0)put();};q.onerror=()=>{if(--left===0)put();};}}
      catch(e){src.close();end();}};}
  catch(e){end();}}
/* v4.47 rakennusosan tallennettava tila (sama muoto tallennuksessa ja moninpelin päivityksissä, networld.js) */
function pieceSaveData(p){return PIECES[p.t].store?(PIECES[p.t].trash?{items:p.data.items,lv:0,tz:+p.data.tz||0}:{items:p.data.items,lv:p.data.lv}):isFirePiece(p.t)?Object.assign({fuel:p.data.fuel,burn:p.data.burn,cook:p.data.cook,full:p.data.full,ember:p.data.ember||0},p.t==='patanuotio'?{pot:p.data.pot,spo:p.data.spo,lid:p.data.lid,job:p.data.job,doneT:p.data.doneT,char:p.data.char}:{}):isTorch(p.t)?{burn:p.data.burn,full:p.data.full}:p.t==='sulatin'?{q:p.data.q,fuel:+(p.data.fuel||0).toFixed(1),lit:p.data.lit?1:0,coal:Math.round(p.data.coal||0),heat:+(p.data.heat||0).toFixed(3),prog:+(p.data.prog||0).toFixed(2),done:p.data.done,idone:p.data.idone,glass:p.data.glass||0,rh:p.data.rh||0}:p.t==='vedenkeraaja'?{w:p.data.w||0}:p.t==='pelto'?{c:p.data.c||null,g:p.data.g?1:0}:p.t==='kohopenkki'?{s:(p.data.s||[]).map(q=>({c:q.c||null,g:q.g?1:0}))}:p.t==='katiska'?{f:p.data.f||[],t:Math.round(p.data.t||0),b:p.data.b||0}:p.t==='savustin'?{q:p.data.q||[],t:Math.round(p.data.t||0),out:p.data.out||0}:p.t==='kalanaulakko'||p.t==='palkintotaulu'?{fs:nauNorm(p).fs}:p.t==='kalapoyta'?{pk:p.data.pk||null}:p.t==='sankarinlaatta'?{hn:p.data.hn||'',hu:p.data.hu||'',hl:p.data.hl|0}:bt(p.t)==='ovi'?{open:p.data.open,dir:p.data.dir}:{};}
function serialize(){return{v:12,seed:SEED,vdrops:drops.filter(d=>isValuable(d.id)).map(d=>({id:d.id,n:d.n,q:d.q})),mapId:MAP_ID,bossPending:!!(boss&&!boss.dead&&!flags.boss),playTime,dayT,dayN,weather,flags,P:{x:P.pos.x,y:P.pos.y,z:P.pos.z,hp:P.hp,stam:P.stam,hunger:P.hunger,buffs:P.buffs,spawn:P.spawn,deaths:P.deaths,kills:P.kills,inDun:P.inDun,realm:P.realm||null,packLv:P.packLv},cam:[camYaw,camPitch],inv,
  pieces:pieces.map(p=>({t:p.t,x:p.x,y:p.y,z:p.z,r:p.rot,f:p.f||0,hp:p.hp,d:pieceSaveData(p)})),
  moved:nodes.filter(n=>n.x!==n.ox||n.z!==n.oz||n.s!==n.s0).map(n=>[n.id,+n.x.toFixed(2),+n.z.toFixed(2),+n.s.toFixed(2)]),
  terra:terraList(),mud:mudList(),ft:ftList(),   /* v2.65 (v11) tarkat laikut */
  planted:nodes.filter(n=>n.planted).map(n=>n.gmx!=null?[n.type,+n.x.toFixed(2),+n.z.toFixed(2),+n.s.toFixed(2),n.rz?1:0,n.gst|0,n.gmx,+(n.gsk||1).toFixed(3)]:[n.type,+n.x.toFixed(2),+n.z.toFixed(2),+n.s.toFixed(2),n.rz?1:0]),   /* v3.08 kasvuvaihe gst/gmx/gsk (ei n.gk = NGRID-avain) */   /* v3.06 rz pihkapuu; kuolleetkin (id:t pysyvät, paikka käytetään uudelleen) */
  nodes:nodes.filter(n=>!n.alive&&!n.thin).map(n=>n.respD!=null?[n.id,0,+(n.respD-dayN-dayT).toFixed(3)]:[n.id,isFinite(n.respawnAt)?Math.round(n.respawnAt-playTime):-1]),   /* v2.99 kivet: jäljellä olevat päivät; -1 = kaukouusiutuva poiminta */graves:graves.map(g=>({x:g.x,y:g.y,z:g.z,items:g.items,dim:g.dim,own:g.own,on:g.on}))   /* v4.51 own/on = omistaja (moninpeli: 'h' = maailman pelaaja, muuten pelaajan tunniste) */,dk:dunKilled,
  explored:btoa(String.fromCharCode.apply(null,packBits(explored)))};}
function packBits(a){const o=new Uint8Array(Math.ceil(a.length/8));for(let i=0;i<a.length;i++)if(a[i])o[i>>3]|=1<<(i&7);return Array.from(o);}
function saveGame(silent){if(ENDG.noSave)return false;   /* v3.61 loppujakso: ei tallennusta (poistuminen → pomo palaa maahan) */if(typeof NET!=='undefined'&&NET.mode==='guest')return false;   /* v4.44 vieras ei tallenna (isännän maailma) */try{if(curSlot<0){const f=listMeta(curList).findIndex(x=>!x);setCurSlot(f<0?0:f);}localStorage.setItem(listKey(curList,curSlot),JSON.stringify(serialize()));{const m=listMeta(curList),o=m[curSlot]||{name:'Maailma '+(curSlot+1)};if(DEV)o.dev=1;   /* v4.49 DEV käytetty (worldMarkDev) */Object.assign(o,{at:Date.now(),day:dayN,lvl:typeof lvlInfo==='function'?lvlInfo().L:0,mapId:MAP_ID,seed:SEED,min:Math.round(playTime/60)});m[curSlot]=o;setListMeta(curList,m);}if(!silent)msg('Peli tallennettu.','loot');return true;}catch(e){if(!silent)msg('Tallennus selaimeen ei onnistunut. Käytä tallennuskoodia valikossa.','warn');return false;}}
function loadData(s){
  resetWorld();
  playTime=s.playTime||0;dayT=s.dayT??.3;dayN=s.dayN||1;weather=s.weather||weather;weather.until=Math.min(weather.until,playTime+300);
  flags=Object.assign({disc:{},runes:{},ruins:{},sarc:[0,0,0],boss:0,goal:0,won:0,seen:{},xp:0,cnt:{},ach:{},first:{}},s.flags||{});
  if(!flags.bio)flags.bio={meadow:1};zoneQuiet=true;
  if((flags.qv|0)<2){if(flags.qi!==undefined&&(flags.qi|0)>=3)flags.qi=(flags.qi|0)+1;flags.qv=2;}   // v2.62 uusi tehtävä 4 (ylimys): vanha tehtäväindeksi siirtyy yhden eteenpäin  // v0.82: vanha tallennus – nykyinen alue merkitään löydetyksi ilman ilmoitusta
  // Versio < 3 on vanhasta, pienemmästä maailmasta: tavarat ja eteneminen säilyvät, rakennukset ja sijainti eivät.
  const oldWorld=(s.v||1)<3;
  const q=s.P;P.pos.set(q.x,q.y,q.z);P.hp=q.hp;P.stam=q.stam;P.hunger=q.hunger;P.buffs=q.buffs||{};P.spawn=q.spawn;P.deaths=q.deaths||0;P.kills=q.kills||0;P.inDun=false;
  if(q.inDun&&q.realm&&REALMS[q.realm]){P.inDun=false;P.realm=null;const F=portalFront(q.realm),S=safeSpot(F.x,F.z);P.pos.set(S.x,S.y,S.z);}   // v4.18 ei kiven sisään (safeSpot)
  else if(q.inDun){P.inDun=false;const L=LOC.barrow,S=safeSpot(L.x+BARROW_EXIT_DX,L.z);P.pos.set(S.x,S.y,S.z);}   // v4.18 kuten exitDungeon (KORJAUKSET 166)
  if(oldWorld){P.pos.set(LOC.spawn.x,terrainH(LOC.spawn.x,LOC.spawn.z),LOC.spawn.z);P.spawn=null;}
  if(s.cam){camYaw=s.cam[0];camPitch=s.cam[1];}
  P.packLv=q.packLv||0;P.lifeStart=playTime;P.safe=null;migrateProgress();inv=(s.inv||[]).slice(0,invN());while(inv.length<invN())inv.push(null);
  if(!oldWorld){
    applyTerra(s.terra||[]);applyMud(s.mud||[]);ftApply(s.ft||[]);   // v2.65 tarkat laikut (vanhassa tallennuksessa ei ole)
    for(const p of s.pieces||[])addPiece(p.t,p.x,p.y,p.z,(s.v||1)<7?p.r*2:p.r,p.hp,p.d,p.f||0);
    for(const [t,x,z,sc,rz,gst,gmx,gk] of s.planted||[]){const n=plantTree(t,x,z,sc);if(n){n.rz=rz?1:0;if(gmx!=null){n.gst=gst|0;n.gmx=gmx;n.gsk=gk||1;}setNodeMatrix(n,true);}}
    // v<5: maiseman solmujen numerointi muuttui (pensaat), joten kaadettujen lista ohitetaan.
    // v<9: biomit (v0.82) muuttivat maiseman solmujen numeroinnin → kaadettujen/siirrettyjen lista ohitetaan (puut ovat taas pystyssä).
    const nodesOk=(s.v||1)>=9;const byId=new Map(nodes.map(n=>[n.id,n]));for(const [id,x,z,sc] of nodesOk?s.moved||[]:[]){const n=byId.get(id);if(n)moveNode(n,x,z,sc);}
    for(const [id,left,dl] of (nodesOk?s.nodes:null)||[]){const n=byId.get(id);if(n){killNode(n);if(n.def.kind==='rock')n.respD=dayN+dayT+(dl!=null?dl:Math.max(0,left)/DAY_LEN);else if(!PICK_FAR.has(n.type))n.respawnAt=playTime+left;}}   // v2.99
    for(const g of s.graves||[])makeGrave(g);}
  else{const all=[];for(const p of s.pieces||[])for(const [id,n] of Object.entries(PIECES[p.t]?PIECES[p.t].req:{}))all.push([id,n]);for(const g of s.graves||[])for(const it of g.items||[])if(it)all.push([it.id,it.n]);
    for(const [id,n] of all)invAdd(id,n);setTimeout(()=>msg('Maailma kasvoi – rakennukset palautettiin reppuun.','warn'),600);}
  Object.assign(dunKilled,s.dk||{});
  if(s.explored&&!oldWorld){const b=atob(s.explored);for(let i=0;i<explored.length;i++)explored[i]=(b.charCodeAt(i>>3)>>(i&7))&1;}
  for(let i=0;i<3;i++)if(flags.sarc[i]){sarcs[i].lid.position.x=.7;sarcs[i].lid.rotation.z=.3;}
  if(s.bossPending)invAdd(s.v>=10?'kruunusirpale':'hiidenkivi',3);
  if(!flags.wl)planLoot(true);else if(!flags.wlCap){capWlMetals(flags.wl);flags.wlCap=1;}   /* v2.99 arkkujen metallit */for(const d of s.vdrops||[])if(ITEMS[d.id])relocateValuable(d.id,d.n,d.q);   // v1.34: arvoesineiden suunnitelma ja maassa olleet arvoesineet arkkuun
  resetFog();invDirty=true;updateGear();goalShown=-1;syncAltar();ensureCamps();syncChests();
}
function resetWorld(){endPlayerDeath();if(P.gearLock&&typeof gearUnlock==='function')gearUnlock();   /* v3.08 kuoleman varustelukko pois (lataus/uusi peli kuolleena) */for(const s of [...splats]){scene.remove(s.m);}splats.length=0;
  for(const p of [...pieces])removePiece(p);for(const m of [...mobs])mobRemove(m);for(const d of [...drops])removeDrop(d);drops=[];for(const g of [...graves])removeGrave(g);graves=[];
  clearLogs();unplantAll();resetTerra();for(const n of nodes)restoreNode(n);for(const k in dunKilled)delete dunKilled[k];resetRealms();for(const m of [...mobs])mobRemove(m);explored.fill(0);
  for(const p of projs)scene.remove(p.m);projs.length=0;
  circleStones.forEach(r=>r.material=new THREE.MeshBasicMaterial({color:0x2a3a39}));sarcs.forEach(s=>{s.lid.position.x=0;s.lid.rotation.z=0;});
  $('#bossbar').hidden=true;$('#bbVig').hidden=true;BB.m=null;
}
function newGame(){
  resetWorld();playTime=0;dayT=.28;dayN=1;weather={cur:'selkea',until:240};flags={disc:{},runes:{},ruins:{},sarc:[0,0,0],boss:0,goal:0,won:0,seen:{},xp:0,cnt:{},ach:{},first:{},gv:4,xpv:1,qv:2,bio:{meadow:1}};zoneQuiet=true;
  P.packLv=0;P.lifeStart=0;P.safe=null;recalcBon();inv=new Array(32).fill(null);P.pos.set(LOC.spawn.x,terrainH(LOC.spawn.x,LOC.spawn.z),LOC.spawn.z);P.hp=maxHp();P.stam=100;P.hunger=80;P.underT=P.drownT=0;P.subm=false;P.buffs={};P.spawn=null;P.deaths=0;P.kills=0;P.inDun=false;P.realm=null;P.spawnProt=0;P.dead=false;P.heal=0;P.wetT=0;
  camYaw=Math.PI*1.1;camPitch=.3;P.yaw=camYaw+Math.PI;fig.g.rotation.x=0;resetFog();exploreTick(SPAWN_EXP);invDirty=true;updateGear();goalShown=-1;planLoot(false);
  // start with a few mobs around
  ensureCamps();syncChests();   // v0.99 hylätyt leirit
  for(let i=0;i<3;i++){const a=i*2.1,d=30+i*6;spawnMob('peura',LOC.spawn.x+Math.cos(a)*d,LOC.spawn.z+Math.sin(a)*d,{noBorn:1});}
  setTimeout(()=>{msg('Rannalla seisoo riimukivi. Lue se (E).');},800);
}

/* ---------------- TALLENNUSKOODI (pakattu) ---------------- */
// Muoto "HM2:" + base64(deflate-raw(JSON)) – tyypillisesti 5–10× lyhyempi kuin pelkkä base64. Vanha muoto (pelkkä base64-JSON) latautuu edelleen.
async function packSave(obj){const txt=JSON.stringify(obj);
  try{if(typeof CompressionStream==='function'){const cs=new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'));const buf=new Uint8Array(await new Response(cs).arrayBuffer());let s='';for(let i=0;i<buf.length;i+=0x8000)s+=String.fromCharCode.apply(null,buf.subarray(i,i+0x8000));return 'HM2:'+btoa(s);}}catch(e){}
  return btoa(unescape(encodeURIComponent(txt)));}
async function unpackSave(code){code=code.trim().replace(/\s+/g,'');
  if(code.startsWith('HM2:')){const bin=atob(code.slice(4)),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const ds=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return JSON.parse(await new Response(ds).text());}
  return JSON.parse(decodeURIComponent(escape(atob(code))));}
function wireSaveIO(){const msgEl=$('#ioMsg'),say=t=>{msgEl.textContent=t;};
  const make=async()=>{const c=await packSave(serialize());$('#saveCode').value=c;return c;};
  $('#bExport').onclick=async()=>{if(!started){say('Aloita tai jatka peliä ensin.');return;}const c=await make();say(`Koodi luotu (${c.length} merkkiä).`);};
  $('#bCopy').onclick=async()=>{if(!started&&!$('#saveCode').value){say('Aloita tai jatka peliä ensin.');return;}const t=$('#saveCode');const c=t.value||await make();navigator.clipboard.writeText(c).then(()=>say('Kopioitu leikepöydälle.')).catch(()=>{t.select();say('Valittu – kopioi Ctrl+C:llä.');});};
  $('#bImport').onclick=async()=>{try{const s=await unpackSave($('#saveCode').value);playSave(s,'Peli ladattu koodista.');}catch(e){say('Koodi ei kelpaa.');}};
  $('#bDownload').onclick=async()=>{if(!started){say('Aloita tai jatka peliä ensin.');return;}const c=await make();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/plain'}));
    a.download=`hiidenmaa-online_paiva${dayN}_${new Date().toISOString().slice(0,10)}.txt`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);say('Tiedosto ladattu (tallennus: päivä '+dayN+').');};
  $('#fUpload').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const s=await unpackSave(await f.text());playSave(s,'Peli ladattu tiedostosta.');}catch(err){say('Tiedosto ei kelpaa tallenteeksi.');}e.target.value='';};}
