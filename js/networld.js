'use strict';
/* Hiidenmaa Online – networld.js (v4.46 = m0.03, vaihe 2: yhteinen maailma). Suunnitelma: docs/MONINPELI.md › Vaihe 2.
   Isäntä on maailman totuus. Kaikki tämän tiedoston toiminnot palaavat heti, kun NET.mode==='off' (yksinpeli ennallaan).
   - Kellonaika, päivä, sää ja tuuli: isäntä lähettää NW_ENV s välein ({t:'env'}); vieraan oma säänvaihto on pois (weather.until kaukana).
   - Pysyvät tunnisteet: rakennusosat p.nid, maassa olevat esineet d.nid (isäntä numeroi), solmut n.id (sama seed → sama numerointi),
     tukit lg.key = puun id·4 + osa (resources.js spawnLogs).
   - Isäntä huomaa omat muutoksensa itse (nwHostScan NW_SCAN s välein: uudet/poistuneet osat ja esineet, kunto, määrä, lepoasento;
     rakennusosien tila NW_PSCAN s välein JSON-vertailuna pieceSaveData-muodossa) ja kertoo ne vieraille. Solmujen kaato ja
     uusiutuminen koukuista killNode/reviveNode (netNodeEv), tukin hajoaminen removeLog (netLogEv). Ei koukkuja addPiece/spawnDrop-funktioihin.
   - Vieras pyytää: osuma solmuun tai tukkiin ({t:'hit'}), poiminta ('pick'), rakentaminen ('bld'), purku ('rm' → palautukset vasta
     vahvistuksen 'rmOk' jälkeen), korjaus ('fix'), esineen pudotus ('drq', paikallinen esine odottaa tunnistetta c), poiminta maasta
     ('take' → 'took'), rakennusosan tilan muutos ('pcd', esim. ovi, nuotio, soihtu, katiska) ja varaus ('lk' / 'lkEnd').
     Isäntä tarkistaa etäisyyden (vieraan viimeisin sijainti), työkalun tason ja tilan; vahinko lasketaan samoilla funktioilla kuin
     yksinpelissä (actions.js chopDmg/pickDmg/treeFell/logBreak/rockBreak).
   - Varaus (lukko): arkku/tynnyri/säiliöt, keittopata, sulatusuuni, kalastajan pöytä ja löydetyt arkut (flags.fc) – yksi pelaaja kerrallaan
     ('Toinen pelaaja käyttää tätä'), ettei sama tavara monistu. Varaus vapautuu, kun ikkuna sulkeutuu tai pelaaja poistuu.
   - Vieraan maailma latautuu tilannekuvasta (net.js netHostJoin: s.netw = netWorldSnap), sen jälkeen tulevat viestit odottavat
     puskurissa (NETW.buf), kunnes maailma on ladattu (netWorldLoad).
   Vielä ei yhteisiä (estetty vieraalta netGuestBlock): maanmuokkaus ja istutus, pihka, kastelu, leirien halkopino/teline,
   luolastot ja ulottuvuudet, alttari, uponnut arkku, maahan laskettu kalastuspakki, nukkuminen. Olennot ovat vielä kummallakin omat (vaihe 3). */
const NW_SCAN=.1,NW_PSCAN=.5,NW_ENV=2,NW_TOUCH=2.5,NW_LOCK_TO=5,NW_REACH=4.5,NW_HIT_GAP=.18,NW_BUF=5000,NW_BUILD_R=16,NW_DROP_R=8,NW_TAKE_R=3.6,NW_USE_R=10;
const NETW={pn:0,pm:new Map(),dn:0,dm:new Map(),dAdd:[],cid:0,nq:new Map(),lq:[],scanT:0,pscanT:0,envT:0,touchT:0,ready:true,buf:[],snap:null,
  touch:new Map(),locks:new Map(),mine:null,want:null,by:null,nodeMap:null,hitT:new Map(),pickT:0};
function netGuest(){return typeof NET!=='undefined'&&NET.mode==='guest';}
function netHost(){return typeof NET!=='undefined'&&NET.mode==='host';}
const nwR=v=>Math.round(v*1000)/1000;
function nwAll(o,skip){for(const g of NET.conns.values())if(g.joined&&g.id!==skip)netSend(g.r,o);}
function nwTo(pid,o){const g=NET.conns.get(pid);if(g)netSend(g.r,o);}
function nwUp(o){if(NET.mode==='guest'&&NETW.ready)netSend(NET.r,o);}
function nwNode(id){let m=NETW.nodeMap;if(!m||m.size!==nodes.length||!m.has(id)){m=NETW.nodeMap=new Map();for(const n of nodes)m.set(n.id,n);}return m.get(id)||null;}
function nwLog(k){for(const lg of logs)if(lg.key===k)return lg;return null;}
function nwGuestPos(pid){const g=NET.conns.get(pid);return g&&Array.isArray(g.s)&&isFinite(g.s[0])?{x:+g.s[0],y:+g.s[1],z:+g.s[2]}:null;}
function nwName(id){return (id===NET.id?NET.name:NET.names.get(id))||'Toinen pelaaja';}
/* esineet verkosta: vain tunnetut, järkevä määrä (vieraan reppu on vielä paikallinen – täysi tarkistus vaiheessa 4) */
function nwItem(s){return s&&typeof s==='object'&&ITEMS[s.id]&&s.n>0?Object.assign({},s,{n:Math.min(s.n|0||1,9999),q:clamp(+s.q||1,1,5)}):null;}
function nwItems(a){return Array.isArray(a)?a.slice(0,96).map(nwItem):[];}
/* lukittavat rakennusosat (ikkuna, jossa tavaroita siirretään) */
function nwLockT(p){return !!PIECES[p.t].store||p.t==='patanuotio'||p.t==='sulatin'||p.t==='kalapoyta';}
function nwPieceRec(p){return [p.nid,p.t,p.x,p.y,p.z,p.rot,p.f||0,Math.round(p.hp*10)/10,pieceSaveData(p)];}
function nwDropRec(d,o,c){const m=d.mesh.position;return [d.nid,d.id,d.n,d.q||1,nwR(m.x),nwR(m.y),nwR(m.z),nwR(d.vx||0),nwR(d.vy||0),nwR(d.vz||0),d.dim||'world',d.ex||0,
  d.rest?nwR(d.baseY):null,d.hold>0?[nwR(d.hold),nwR(d.hy??m.y),nwR(d.ph||0)]:0,o||0,c||0,d.beacon?1:0];}

/* ---------- rakennusosan tila (sama kummallakin) ---------- */
/* d = pieceSaveData-muoto; vain sen avaimet hyväksytään. force = isännän tieto vieraalle (ovi sulkeutuu myös pelaajan kohdalla). */
function netPieceApply(p,d,force){if(!d||typeof d!=='object'||!p||!p.data)return;const o=p.data,allow=Object.keys(pieceSaveData(p));
  if(bt(p.t)==='ovi'){const op=!!d.open,dir=d.dir===-1||d.dir===1?d.dir:(o.dir||1);if(op!==!!o.open){const far=dist2(p.x,p.z,P.pos.x,P.pos.z)>60*60;if(!setDoor(p,op,dir,far)&&force)setDoor(p,op,dir,true);}else o.dir=dir;return;}
  if(PIECES[p.t].store){o.items=nwItems(d.items);o.lv=clamp(d.lv|0,0,STORE_UP.length-1);while(o.items.length<storeSlots(p))o.items.push(null);if(openPanel==='chest'&&curChest===p)renderChest();return;}
  for(const k of allow)if(k in d)o[k]=d[k];
  if((p.t==='pelto'||p.t==='kohopenkki')&&typeof fieldVis==='function')fieldVis(p);
  if((p.t==='kalanaulakko'||p.t==='palkintotaulu')&&typeof nauVis==='function')nauVis(p);
  if(p.t==='kalapoyta'&&typeof tkTableVis==='function')tkTableVis(p);}
function nwSig(p){return JSON.stringify(pieceSaveData(p));}

/* ---------- ISÄNTÄ: omien muutosten havaitseminen ja lähetys ---------- */
function netNodeEv(n){if(!netHost())return;NETW.nq.set(n.id,{n,by:NETW.by||NET.id});}
function netLogEv(lg){if(netHost()&&lg.key!=null)NETW.lq.push(lg.key);}
function nwFlushNodes(){if(NETW.nq.size){const k=[],r=[];
    for(const [id,e] of NETW.nq){const n=e.n;if(n.alive)r.push([id,nwR(n.x),nwR(n.z),nwR(n.s)]);else{const a=n.def.kind==='tree'&&n._fa!=null?nwR(n._fa):null;n._fa=null;k.push([id,a,e.by]);}}
    NETW.nq.clear();if(k.length)nwAll({t:'nk',l:k});if(r.length)nwAll({t:'nr',l:r});}
  if(NETW.lq.length){nwAll({t:'lg-',l:NETW.lq});NETW.lq=[];}}
function nwHostScan(full){
  /* rakennusosat */
  const cur=new Set(),add=[],hp=[],dat=[];
  for(const p of pieces){cur.add(p);if(!p.nid){p.nid=++NETW.pn;NETW.pm.set(p.nid,p);p._nh=p.hp;p._nd=nwSig(p);add.push(nwPieceRec(p));continue;}
    if(!NETW.pm.has(p.nid))NETW.pm.set(p.nid,p);
    if(Math.abs(p.hp-(p._nh??p.hp))>.05){p._nh=p.hp;hp.push([p.nid,Math.round(p.hp*10)/10]);}
    if(full){const s=nwSig(p);if(s!==p._nd){p._nd=s;dat.push([p.nid,JSON.parse(s)]);}}}
  const del=[];for(const [k,p] of NETW.pm)if(!cur.has(p)){NETW.pm.delete(k);del.push(k);NETW.locks.delete('p'+k);}
  if(add.length)nwAll({t:'pc+',l:add});if(del.length)nwAll({t:'pc-',l:del});if(hp.length)nwAll({t:'ph',l:hp});if(dat.length)nwAll({t:'pd',l:dat});
  /* maassa olevat esineet */
  const dc=new Set(drops),dadd=NETW.dAdd,chg=[],pos=[];NETW.dAdd=[];
  for(const d of drops){if(!d.nid){nwDropNew(d,dadd);continue;}
    if(d.n!==d._nn){d._nn=d.n;chg.push([d.nid,d.n]);}
    if(d.rest&&!d._nr){d._nr=1;pos.push([d.nid,nwR(d.mesh.position.x),nwR(d.baseY),nwR(d.mesh.position.z)]);}}
  const ddel=[];for(const [k,d] of NETW.dm)if(!dc.has(d)){NETW.dm.delete(k);ddel.push(k);}
  if(dadd.length)nwAll({t:'dr+',l:dadd});if(ddel.length)nwAll({t:'dr-',l:ddel});if(chg.length)nwAll({t:'drn',l:chg});if(pos.length)nwAll({t:'drp',l:pos});
  nwFlushNodes();}
function nwDropNew(d,list,o,c){d.nid=++NETW.dn;NETW.dm.set(d.nid,d);d._nn=d.n;d._nr=d.rest?1:0;list.push(nwDropRec(d,o,c));}
function nwEnv(){return {t:'env',dt:nwR(dayT),dn:dayN,w:weather.cur,wd:typeof windState==='function'?windState():null};}
/* uusi vieras: ensin muutokset muille, sitten tilannekuvan lisätiedot (osien ja esineiden tunnisteet, tukit, sää) */
function netWorldSnap(){nwHostScan(true);
  return {pid:pieces.map(p=>[p.nid,p.t]),dr:drops.filter(d=>d.nid).map(d=>nwDropRec(d)),lg:logs.filter(l=>l.key!=null).map(l=>[l.key,l.key>>2,nwR(l.a)]),env:nwEnv()};}
/* vieras lähti: varaukset vapaiksi */
function nwPlayerGone(pid){for(const [k,L] of [...NETW.locks])if(L.o===pid)NETW.locks.delete(k);NETW.hitT.delete(pid);}

/* isäntä: vieraan pyynnöt. Palauttaa true, jos viesti oli maailman viesti. */
function netWorldData(pid,d){const T=d.t;if(typeof T!=='string')return false;
  const g=NET.conns.get(pid),gp=nwGuestPos(pid),fin=(...a)=>a.every(v=>typeof v==='number'&&isFinite(v));
  const near=(x,z,r)=>!!gp&&dist2(gp.x,gp.z,x,z)<=r*r;
  switch(T){
  case 'hit':{const now=performance.now()/1000;if(now-(NETW.hitT.get(pid)||-9)<NW_HIT_GAP)return true;NETW.hitT.set(pid,now);
    const n=d.lg?nwLog(d.k):nwNode(d.k);if(!n||!n.alive||!gp)return true;const kind=n.isLog?'log':n.def.kind;
    if(nodeDist(n,gp.x,gp.z)-(n.isLog?n.rad:n.def.r*n.s)>NW_REACH)return true;
    const w={chop:clamp(d.c|0,0,9),pick:clamp(d.p|0,0,9),q:clamp(+d.q||1,1,5)};NETW.by=pid;
    try{if(kind==='tree'||kind==='log'){const tier=n.isLog?n.tier:(n.def.tier||1);if(w.chop<tier)return true;n.hp-=chopDmg(w);const q={x:n.isLog?gp.x:n.x,y:n.y+1,z:n.isLog?gp.z:n.z};
        plSnd('osumat','osuma_puu',{pos:q});
        if(n.hp<=0){if(n.isLog){plSnd('osumat','tukki_hajoaa',{pos:q});logBreak(n);}else{plSnd('osumat','puu_kaatuu',{pos:q,until:fallDur(n),fit:1,p:creakP(n),rk:TREE_RK});treeFell(n,Math.atan2(n.x-gp.x,n.z-gp.z),false);}}}
      else if(kind==='rock'){if(w.pick<(n.def.tier||1))return true;n.hp-=pickDmg(w);const q={x:n.x,y:n.y+.8,z:n.z};plSnd('osumat','osuma_kivi',{pos:q});
        if(n.hp<=0){plSnd('osumat','kivi_hajoaa',{pos:q});rockBreak(n,false);}}}
    finally{NETW.by=null;}return true;}
  case 'pick':{const n=nwNode(d.k);if(n&&n.alive&&n.def.kind==='pick'&&near(n.x,n.z,NW_REACH)){NETW.by=pid;killNode(n);NETW.by=null;nwTo(pid,{t:'pickOk',k:d.k});}else nwTo(pid,{t:'pickNo',k:d.k});return true;}
  case 'bld':{const t=d.p,def=PIECES[t];let why='';
    if(!def||!fin(d.x,d.y,d.z,d.r))why='Tuntematon rakennusosa.';else if(!near(d.x,d.z,NW_BUILD_R))why='Liian kaukana.';
    else if(pieces.some(p=>p.t===t&&Math.abs(p.x-d.x)<.3&&Math.abs(p.z-d.z)<.3&&Math.abs(p.y-d.y)<.3&&(def.snap==='floor'||def.snap==='cell'||(p.rot-d.r)%4===0)))why='Paikalla on jo sama rakennus.';
    if(why){nwTo(pid,{t:'bldNo',p:t,why});return true;}
    NETW.by=pid;addPiece(t,d.x,d.y,d.z,d.r|0,undefined,undefined,d.f|0);NETW.by=null;plSnd('rakentaminen','asetus',{pos:{x:d.x,y:d.y,z:d.z}});burst(d.x,d.y+.5,d.z,0x8a5a32,6,2);return true;}
  case 'rm':{const p=NETW.pm.get(d.k);let why='';const L=NETW.locks.get('p'+d.k);
    if(!p||!pieces.includes(p))why='Rakennusta ei enää ole.';else if(!near(p.x,p.z,NW_BUILD_R))why='Liian kaukana.';else if(L&&L.o!==pid)why=`${nwName(L.o)} käyttää tätä.`;
    else if(PIECES[p.t].store&&p.data.items.some(Boolean))why='Tyhjennä säiliö ensin.';else if(p.t==='patanuotio'&&!p.data.spo&&potBusy(p))why='Ota ruoka padasta ensin.';
    if(why){nwTo(pid,{t:'rmNo',k:d.k,why});return true;}
    nwTo(pid,{t:'rmOk',k:d.k,pc:[p.t,p.x,p.y,p.z,p.rot],d:pieceSaveData(p)});removePiece(p);plSnd('rakentaminen','purku',{pos:{x:p.x,y:p.y,z:p.z}});burst(p.x,p.y+.5,p.z,0x8a5a32,8,3);return true;}
  case 'fix':{const p=NETW.pm.get(d.k);if(p&&pieces.includes(p)&&near(p.x,p.z,NW_BUILD_R)){p.hp=PIECES[p.t].hp;setPieceDamage(p);plSnd('rakentaminen','korjaus',{pos:{x:p.x,y:p.y+1,z:p.z}});}return true;}
  case 'pcd':{const p=NETW.pm.get(d.k);if(!p||!pieces.includes(p))return true;const L=NETW.locks.get('p'+d.k);
    if(nwLockT(p)){if(!L||L.o!==pid)return true;}else if(!near(p.x,p.z,NW_USE_R))return true;netPieceApply(p,d.d,false);return true;}
  case 'drq':{const it=ITEMS[d.i],n=Math.min(d.n|0,9999);
    if(!it||n<1||!fin(d.x,d.y,d.z)||!near(d.x,d.z,NW_DROP_R)){nwTo(pid,{t:'drNo',c:d.c,i:d.i,n:d.n,q:d.q,ex:d.ex});return true;}
    const dr=spawnDrop(d.i,n,d.x,d.y,d.z,clamp(+d.q||1,1,5),true);if(fin(d.vx,d.vy,d.vz)){dr.vx=d.vx;dr.vy=d.vy;dr.vz=d.vz;}if(typeof d.dm==='string')dr.dim=d.dm;
    if(d.ex&&typeof d.ex==='object')dr.ex=d.ex;if(Array.isArray(d.h)&&fin(...d.h)){dr.hold=d.h[0];dr.hy=d.h[1];dr.ph=d.h[2];}
    nwDropNew(dr,NETW.dAdd,pid,d.c);return true;}
  case 'take':{const dr=NETW.dm.get(d.k);const m=dr&&dr.mesh.position;
    if(!dr||!drops.includes(dr)||dr.hold>0||!gp||dist2(gp.x,gp.z,m.x,m.z)>NW_TAKE_R*NW_TAKE_R||Math.abs(gp.y+.6-m.y)>3){nwTo(pid,{t:'tkNo',k:d.k});return true;}
    const n=clamp(d.n|0,1,dr.n);dr.n-=n;nwTo(pid,{t:'took',k:d.k,i:dr.id,n,q:dr.q||1,ex:dr.ex||0});if(dr.n<=0)removeDrop(dr);return true;}
  case 'lk':{const k=String(d.k||''),L=NETW.locks.get(k);if(L&&L.o!==pid){nwTo(pid,{t:'lkNo',k,by:nwName(L.o)});return true;}
    if(k[0]==='p'){const p=NETW.pm.get(+k.slice(1));if(!p||!pieces.includes(p)||!near(p.x,p.z,NW_USE_R)){nwTo(pid,{t:'lkNo',k});return true;}NETW.locks.set(k,{o:pid});nwTo(pid,{t:'lkOk',k,d:pieceSaveData(p)});return true;}
    if(k[0]==='f'){NETW.locks.set(k,{o:pid});nwTo(pid,{t:'lkOk',k,fc:fo('fc')[k.slice(1)]||null});return true;}
    nwTo(pid,{t:'lkNo',k});return true;}
  case 'lkEnd':{const k=String(d.k||''),L=NETW.locks.get(k);if(!L||L.o!==pid)return true;NETW.locks.delete(k);
    if(k[0]==='p'){const p=NETW.pm.get(+k.slice(1));if(p&&pieces.includes(p)&&d.d)netPieceApply(p,d.d,false);}
    else if(k[0]==='f'&&Array.isArray(d.fc)){const key=k.slice(1),it=nwItems(d.fc);fo('fc')[key]=it;nwAll({t:'fc',k:key,i:it},pid);}
    return true;}
  }
  return false;}

/* ---------- VIERAS: pyynnöt (koukut pelin tiedostoissa) ---------- */
/* osuma: paikallinen palaute heti, vahinko isännällä */
function netNodeHitG(n,w,hitMob,fx,fz){if(!netGuest())return false;
  if(n.isLog){sfx('chopLog');chopLog(n);plSnd('osumat','osuma_puu',{pos:{x:P.pos.x+fx,y:n.y+1,z:P.pos.z+fz}});}
  else if(n.def.kind==='tree'){sfx('chop');burst(n.x,n.y+1.2,n.z,0x8a5a32,5,3);plSnd('osumat','osuma_puu',{pos:{x:n.x,y:n.y+1,z:n.z}});}
  else{sfx('pick');plSnd('osumat','osuma_kivi',{pos:{x:n.x,y:n.y+.8,z:n.z}});burst(n.x,n.y+.8,n.z,n.type==='kuparisuoni'?0xd9874a:n.type==='rautasuoni'?0x8a4f3c:0x8f8d86,6,4);}
  shake(.08);if(!hitMob&&typeof rumble==='function')rumble('work');
  nwUp({t:'hit',k:n.isLog?n.key:n.id,lg:n.isLog?1:0,c:w.chop||0,p:w.pick||0,q:w.q||1});return true;}
function netPickG(n){if(!netGuest())return false;const t=performance.now();if(t-NETW.pickT<300)return true;
  if(!fitsAll([{id:n.def.item,n:n.def.n?n.def.n[1]:1}])){msg('Reppu on täynnä – et voi poimia.','warn');return true;}
  NETW.pickT=t;nwUp({t:'pick',k:n.id});return true;}
function netBuildG(t,x,y,z,rot,f){if(!netGuest())return false;nwUp({t:'bld',p:t,x,y,z,r:rot,f:f||0});return true;}
function netRemoveG(p){if(!netGuest())return false;if(p.nid)nwUp({t:'rm',k:p.nid});return true;}
function netFixG(p){if(netGuest()&&p.nid)nwUp({t:'fix',k:p.nid});}
function netTouch(p){if(netGuest()&&p&&p.nid)NETW.touch.set(p,performance.now()+NW_TOUCH*1000);}
/* E rakennusosaan: lukittavat varataan (isännällä tarkistus, vieraalla pyyntö), muut merkitään muuttuneiksi */
function netPieceUse(p){if(typeof NET==='undefined'||NET.mode==='off'||!p.nid)return false;
  if(!nwLockT(p)){netTouch(p);return false;}
  const k='p'+p.nid;
  if(netHost()){const L=NETW.locks.get(k);if(L&&L.o!==NET.id){msg(`${nwName(L.o)} käyttää tätä.`,'warn');return true;}NETW.locks.set(k,{o:NET.id});NETW.mine={k,p};return false;}
  if(NETW.mine&&NETW.mine.k===k&&NETW.mine.go)return false;
  nwLockReq(k,{p});return true;}
function netFoundOpen(key,title,loot){if(typeof NET==='undefined'||NET.mode==='off')return false;const k='f'+key;
  if(netHost()){const L=NETW.locks.get(k);if(L&&L.o!==NET.id){msg(`${nwName(L.o)} käyttää tätä.`,'warn');return true;}NETW.locks.set(k,{o:NET.id});NETW.mine={k,fk:key};return false;}
  if(NETW.mine&&NETW.mine.k===k&&NETW.mine.go)return false;
  nwLockReq(k,{fk:key,title,loot});return true;}
function nwLockReq(k,o){if(NETW.want&&performance.now()-NETW.want.at<NW_LOCK_TO*1000)return;if(NETW.mine)nwRelease();NETW.want=Object.assign({k,at:performance.now()},o);nwUp({t:'lk',k});}
function nwOpenPiece(p){if(PIECES[p.t].store)openChest(p);else if(p.t==='patanuotio')potOpen(p);else if(p.t==='sulatin')smOpen(p);else if(p.t==='kalapoyta')tkTableOpen(p);}
function nwRelease(){const M=NETW.mine;if(!M)return;NETW.mine=null;
  if(netHost()){NETW.locks.delete(M.k);if(M.fk)nwAll({t:'fc',k:M.fk,i:fo('fc')[M.fk]||null});return;}
  if(netGuest()){const o={t:'lkEnd',k:M.k};if(M.p){o.d=pieceSaveData(M.p);M.p._nd=JSON.stringify(o.d);NETW.touch.set(M.p,performance.now()+NW_TOUCH*1000);}if(M.fk)o.fc=fo('fc')[M.fk]||null;netSend(NET.r,o);}}
/* oma pudotus ilman tunnistetta → isännälle (paikallinen esine odottaa vastausta, sitten saa tunnisteen) */
function nwForward(d){d.cid=++NETW.cid;const m=d.mesh.position;
  nwUp({t:'drq',c:d.cid,i:d.id,n:d.n,q:d.q||1,x:nwR(m.x),y:nwR(m.y),z:nwR(m.z),vx:nwR(d.vx||0),vy:nwR(d.vy||0),vz:nwR(d.vz||0),dm:d.dim||'world',ex:d.ex||0,h:d.hold>0?[nwR(d.hold),nwR(d.hy??m.y),nwR(d.ph||0)]:0});}
function nwFit(d){if(d.ex)return inv.indexOf(null)>=0?d.n:0;for(let k=d.n;k>0;k--)if(fitsAll([{id:d.id,n:k}]))return k;return 0;}
/* updateDrops: vieras ei poimi suoraan (palauttaa true = ohita) */
function netTakeG(d){if(!netGuest())return false;if(!d.nid)return true;const now=performance.now();if(d.tkT&&now-d.tkT<1500)return true;
  const want=nwFit(d);if(want<=0){if(dropFullT<=0){dropFullT=4;msg('Reppu on täynnä – et voi poimia.','warn');}return true;}
  d.tkT=now;nwUp({t:'take',k:d.nid,n:want});return true;}
function nwGive(id,n,q,ex){const left=ex?invAddEx({id,n,q,ex}):invAdd(id,n,q);if(left<n){msg(`+${n-left} ${ITEMS[id].n}`,'loot');sfx('pickup');plSnd('kaytto','poiminta',PL_PICK());}
  if(left>0){const d=spawnDrop(id,left,P.pos.x,P.pos.y+1,P.pos.z,q,false,true);if(ex)d.ex=ex;if(dropFullT<=0){dropFullT=4;msg('Reppu on täynnä.','warn');}}}
function nwDropAdd(r){const [k,id,n,q,x,y,z,vx,vy,vz,dim,ex,by,hold,o,c,bc]=r;if(!ITEMS[id]||NETW.dm.has(k))return;let d=null;
  if(o&&o===NET.id&&c)d=drops.find(e=>e.cid===c&&!e.nid);
  if(!d){d=spawnDrop(id,n,x,y,z,q,true);d.vx=vx;d.vy=vy;d.vz=vz;d.dim=dim||'world';if(ex)d.ex=ex;
    if(by!=null){d.rest=true;d.baseY=by;d.mesh.position.y=by;}if(Array.isArray(hold)){d.hold=hold[0];d.hy=hold[1];d.ph=hold[2];}if(bc&&typeof beaconAdd==='function')beaconAdd(d);}
  d.nid=k;NETW.dm.set(k,d);}
function nwPieceAdd(r){const [k,t,x,y,z,rot,f,hp,d]=r;if(NETW.pm.has(k)||!PIECES[t])return;const p=addPiece(t,x,y,z,rot,hp,d||{},f);p.nid=k;NETW.pm.set(k,p);p._nd=nwSig(p);}
function nwPieceDel(k){const p=NETW.pm.get(k);NETW.pm.delete(k);if(!p)return;if(NETW.mine&&NETW.mine.p===p){NETW.mine=null;if(openPanel)closePanels();}NETW.touch.delete(p);
  if(pieces.includes(p)){removePiece(p);burst(p.x,p.y+.5,p.z,0x8a5a32,8,3);}}
function nwEnvApply(e){if(!e)return;if(typeof e.dt==='number'&&(Math.abs(e.dt-dayT)>.002||e.dn!==dayN)){if(e.dn>dayN&&started)msg(`Päivä ${e.dn}`);dayT=e.dt;dayN=e.dn|0||dayN;}
  if(typeof e.w==='string'&&WEATHERS[e.w]&&weather.cur!==e.w){weather.cur=e.w;if(started&&!P.inDun&&WMSG[e.w])msg(WMSG[e.w]);}weather.until=playTime+1e6;   /* vieraan oma säänvaihto pois */
  if(e.wd&&typeof e.wd==='object'&&typeof windState==='function'){const w=windState();for(const k of ['a','a0','ta','hold','turn','dur','spd','st','sT'])if(typeof e.wd[k]==='number'&&isFinite(e.wd[k]))w[k]=e.wd[k];}}
/* vieras: maailman lataus tilannekuvasta (kutsutaan netWorldTickistä heti, kun loadData + startPlay ovat valmiit) */
function netWorldLoad(w){NETW.pm.clear();NETW.dm.clear();NETW.touch.clear();NETW.mine=NETW.want=null;
  if(w){const pid=w.pid||[];for(let i=0;i<pid.length&&i<pieces.length;i++){const p=pieces[i],[k,t]=pid[i];if(p.t===t&&!NETW.pm.has(k)){p.nid=k;NETW.pm.set(k,p);p._nd=nwSig(p);}}
    for(const r of w.dr||[])nwDropAdd(r);
    const bySrc=new Map();for(const [k,src,a] of w.lg||[]){if(!bySrc.has(src))bySrc.set(src,{a,keys:new Set()});bySrc.get(src).keys.add(k);}
    for(const [src,o] of bySrc){const n=nwNode(src);if(!n)continue;const before=new Set(logs);spawnLogs(n,o.a);for(const lg of [...logs])if(!before.has(lg)&&!o.keys.has(lg.key))removeLog(lg);}
    nwEnvApply(w.env);}
  weather.until=playTime+1e6;NETW.ready=true;const B=NETW.buf;NETW.buf=[];for(const d of B)try{netWorldDataG(d);}catch(e){console.error(e);}}
/* vieras: isännän viestit. Palauttaa true, jos viesti oli maailman viesti. */
const NW_GT=new Set(['env','nk','nr','lg-','pc+','pc-','ph','pd','dr+','dr-','drn','drp','pickOk','pickNo','bldNo','rmOk','rmNo','drNo','took','tkNo','lkOk','lkNo','fc']);
function netWorldDataG(d){const T=d.t;if(!NW_GT.has(T))return false;if(!NETW.ready){if(NETW.buf.length<NW_BUF)NETW.buf.push(d);return true;}const L=Array.isArray(d.l)?d.l:[];
  switch(T){
  case 'env':nwEnvApply(d);break;
  case 'nk':for(const [id,a,by] of L){const n=nwNode(id);if(!n||!n.alive)continue;const k=n.def.kind;killNode(n);
      if(k==='tree'){if(a!=null){fallTree(n,a,true);plSnd('osumat','puu_kaatuu',{pos:{x:n.x,y:n.y+1,z:n.z},until:fallDur(n),fit:1,p:creakP(n),rk:TREE_RK});}if(by===NET.id){bump('trees');oddEv('tree');}}
      else if(k==='rock'){burst(n.x,n.y+.6,n.z,0x8f8d86,16,6);plSnd('osumat','kivi_hajoaa',{pos:{x:n.x,y:n.y+.8,z:n.z}});if(by===NET.id)bump('rocks');}}
    break;
  case 'nr':for(const [id,x,z,s] of L){const n=nwNode(id);if(!n)continue;if(Math.abs(n.x-x)>.01||Math.abs(n.z-z)>.01||Math.abs(n.s-s)>.001)moveNode(n,x,z,s);syncNodeY(n);if(!n.alive)reviveNode(n);}break;
  case 'lg-':for(const k of L){const lg=nwLog(k);if(!lg)continue;burst(lg.x,lg.y+.4,lg.z,0x6b4527,12,4);plSnd('osumat','tukki_hajoaa',{pos:{x:lg.x,y:lg.y+.4,z:lg.z}});removeLog(lg);}break;
  case 'pc+':for(const r of L)nwPieceAdd(r);break;
  case 'pc-':for(const k of L)nwPieceDel(k);break;
  case 'ph':for(const [k,hp] of L){const p=NETW.pm.get(k);if(p&&typeof hp==='number'){p.hp=hp;setPieceDamage(p);}}break;
  case 'pd':{const now=performance.now();for(const [k,dd] of L){const p=NETW.pm.get(k);if(!p||(NETW.mine&&NETW.mine.p===p))continue;const t=NETW.touch.get(p);if(t&&t>now)continue;
      netPieceApply(p,dd,true);p._nd=nwSig(p);}break;}
  case 'dr+':for(const r of L)nwDropAdd(r);break;
  case 'dr-':for(const k of L){const dr=NETW.dm.get(k);NETW.dm.delete(k);if(dr)removeDrop(dr);}break;
  case 'drn':for(const [k,n] of L){const dr=NETW.dm.get(k);if(dr)dr.n=n;}break;
  case 'drp':for(const [k,x,y,z] of L){const dr=NETW.dm.get(k);if(!dr)continue;dr.mesh.position.x=x;dr.mesh.position.z=z;dr.rest=true;dr.baseY=y;dr.vx=dr.vz=0;}break;
  case 'pickOk':{const n=nwNode(d.k);if(!n)break;const df=n.def,own=n.planted&&typeof CROP_SEED!=='undefined'&&CROP_SEED[n.type];const c=own?GROUND_YIELD:rint(rng,df.n[0],df.n[1]);
    nwGive(df.item,c,1);bump('picked');if(n.alive)killNode(n);if(own)giveOrDrop(CROP_SEED[n.type],1,n.x,n.y+.5,n.z);break;}
  case 'pickNo':break;
  case 'bldNo':{const def=PIECES[d.p];if(def)for(const [id,n] of Object.entries(def.req))giveOrDrop(id,n,P.pos.x,P.pos.y+1,P.pos.z);msg(`Ei voi rakentaa: ${String(d.why||'').slice(0,60)}`,'warn');break;}
  case 'rmOk':{let p=NETW.pm.get(d.k);const [t,x,y,z,rot]=Array.isArray(d.pc)?d.pc:[];if(!PIECES[t])break;
    if(p&&pieces.includes(p))netPieceApply(p,d.d,true);else p={t,x,y,z,rot,data:Object.assign({},d.d)};
    pieceRefund(p);if(pieces.includes(p)){removePiece(p);NETW.pm.delete(d.k);}pieceRemoveFx(p);break;}
  case 'rmNo':msg(String(d.why||'Purku ei onnistunut.').slice(0,80),'warn');break;
  case 'drNo':{const dr=drops.find(e=>e.cid===d.c&&!e.nid);if(dr){removeDrop(dr);if(ITEMS[dr.id])(dr.ex?invAddEx(dr):invAdd(dr.id,dr.n,dr.q));}break;}
  case 'took':{if(!ITEMS[d.i])break;const dr=NETW.dm.get(d.k);if(dr){if(dr.n<=d.n){NETW.dm.delete(d.k);removeDrop(dr);}else{dr.n-=d.n;dr.tkT=0;}}nwGive(d.i,d.n|0,d.q||1,d.ex||null);break;}
  case 'tkNo':{const dr=NETW.dm.get(d.k);if(dr)dr.tkT=performance.now()+1000;break;}
  case 'lkOk':{const W=NETW.want;NETW.want=null;if(!W||W.k!==d.k){netSend(NET.r,{t:'lkEnd',k:d.k});break;}
    if(W.p){if(!pieces.includes(W.p)){netSend(NET.r,{t:'lkEnd',k:d.k});break;}netPieceApply(W.p,d.d,true);NETW.mine={k:W.k,p:W.p,go:1};try{nwOpenPiece(W.p);}finally{if(NETW.mine)NETW.mine.go=0;}}
    else if(W.fk){const fc=fo('fc');if(Array.isArray(d.fc))fc[W.fk]=nwItems(d.fc);else delete fc[W.fk];NETW.mine={k:W.k,fk:W.fk,go:1};try{openFound(W.fk,W.title,W.loot);}finally{if(NETW.mine)NETW.mine.go=0;}}
    if(NETW.mine)NETW.mine.panel=openPanel;if(NETW.mine&&!openPanel)nwRelease();break;}
  case 'lkNo':{const W=NETW.want;NETW.want=null;if(W&&W.k===d.k)msg(d.by?`${netCleanName(d.by)} käyttää tätä.`:'Et ylety tähän nyt.','warn');break;}
  case 'fc':{if(NETW.mine&&NETW.mine.fk===d.k)break;const fc=fo('fc');if(Array.isArray(d.i))fc[d.k]=nwItems(d.i);break;}
  }
  return true;}

/* ---------- joka ruutu (net.js netTick) ---------- */
function netWorldTick(dt){if(NET.mode==='off')return;const now=performance.now();
  /* oma varaus: vapautuu, kun ikkuna sulkeutuu tai vaihtuu */
  const M=NETW.mine;if(M&&!M.go){if(M.panel===undefined)M.panel=openPanel;if(!openPanel||openPanel!==M.panel)nwRelease();else if(M.p&&netGuest())NETW.touch.set(M.p,now+NW_TOUCH*1000);}
  if(NETW.want&&now-NETW.want.at>NW_LOCK_TO*1000){NETW.want=null;msg('Isäntä ei vastannut – yritä uudelleen.','warn');}
  if(netHost()){nwFlushNodes();NETW.scanT-=dt;if(NETW.scanT<=0){NETW.scanT=NW_SCAN;NETW.pscanT-=NW_SCAN;const full=NETW.pscanT<=0;if(full)NETW.pscanT=NW_PSCAN;nwHostScan(full);}
    NETW.envT-=dt;if(NETW.envT<=0){NETW.envT=NW_ENV;nwAll(nwEnv());}return;}
  if(!netGuest())return;
  if(NETW.snap&&started){const w=NETW.snap;NETW.snap=null;netWorldLoad(w);}
  if(!NETW.ready)return;
  NETW.touchT-=dt;if(NETW.touchT>0)return;NETW.touchT=.2;
  for(const d of drops)if(!d.nid&&!d.cid)nwForward(d);
  for(const [p,until] of NETW.touch){if(!pieces.includes(p)||!p.nid){NETW.touch.delete(p);continue;}const s=nwSig(p);if(s!==p._nd){p._nd=s;nwUp({t:'pcd',k:p.nid,d:JSON.parse(s)});}if(now>until)NETW.touch.delete(p);}}
/* moninpeli loppui: tila tyhjäksi (tunnisteet jäävät osiin ja esineisiin, eivät haittaa) */
function netWorldReset(){NETW.locks.clear();NETW.touch.clear();NETW.mine=NETW.want=null;NETW.nq.clear();NETW.lq=[];NETW.dAdd=[];NETW.buf=[];NETW.snap=null;NETW.ready=true;NETW.hitT.clear();}
