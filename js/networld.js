'use strict';
/* Hiidenmaa Online – networld.js (v4.47 = m0.03, vaihe 2: yhteinen maailma). Suunnitelma: docs/MONINPELI.md › Vaihe 2.
   Isäntä on maailman totuus. Kaikki tämän tiedoston toiminnot palaavat heti, kun NET.mode==='off' (yksinpeli ennallaan).
   - Tapahtumat, ei jatkuvaa kyselyä: isäntä arpoo säätilan ja tuulen kohteet ja lähettää vain muutokset ({t:'env'}, nwEnvTick);
     salamat, ukkonen ja puuskat arpoo kunkin kone itse samoilla todennäköisyyksillä. Vieraan oma säänvaihto ja tuulen arvonta pois.
     Kello käy kummallakin; tasaus NW_ENV_SYNC s välein ja heti hypyssä (nukkuminen).
   - Pysyvät tunnisteet: rakennusosat p.nid, maassa olevat esineet d.nid (isäntä numeroi), solmut n.id (sama seed → sama numerointi),
     tukit lg.key = puun id·4 + osa (resources.js spawnLogs).
   - Isäntä huomaa omat muutoksensa itse (nwHostScan NW_SCAN s välein: uudet/poistuneet osat ja esineet, kunto, määrä, lepoasento;
     rakennusosien tila NW_PSCAN s välein pieceSaveData-muodossa: viesti vain tapahtumasta nwKey – palaminen, lämpö yms. lasketaan
     kummallakin itse, tasaus NW_SLOW s välein) ja kertoo ne vieraille. Solmujen kaato ja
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
   v4.52: luolastot, ulottuvuudet ja alttari netdun.js:ssä; nukkuminen vielä estetty (vaihe 6). Olennot ovat vielä kummallakin omat (vaihe 3). */
const NW_TSYNC=.0007,NW_SCAN=.1,NW_PSCAN=.5,NW_SLOW=10,NW_ENV_SYNC=30,NW_FWD_T=.5,NW_LOCK_FWD=1,NW_TOUCH=2.5,NW_LOCK_TO=5,NW_REACH=4.5,NW_HIT_GAP=.18,NW_BUF=5000,NW_BUILD_R=16,NW_DROP_R=8,NW_TAKE_R=3.6,NW_USE_R=10;
const NETW={tc:{T:null,r:0,at:0,T0:0,hs:null,off:null,last:0},terr:0,tkT:0,lp:[],lpS:new Set(),pn:0,pm:new Map(),dn:0,dm:new Map(),dAdd:[],cid:0,nq:new Map(),lq:[],ss:0,scanT:0,pscanT:0,slowT:NW_SLOW,envT:0,envK:'',envP:null,envJ:0,touchT:0,ready:true,buf:[],snap:null,
  touch:new Map(),cl:new Map(),cid2:0,rsF:new Set(),rsP:new Set(),sq:0,ack:0,fq:new Map(),fl:{},flP:0,ft:new Map(),ff:new Map(),bS:-1,bT:-1,bR:null,locks:new Map(),mine:null,want:null,by:null,nodeMap:null,hitT:new Map(),pickT:0};
function netGuest(){return typeof NET!=='undefined'&&NET.mode==='guest';}
function netHost(){return typeof NET!=='undefined'&&NET.mode==='host';}
const nwR=v=>Math.round(v*1000)/1000;
const nwFin=(...a)=>a.every(v=>typeof v==='number'&&isFinite(v));   /* viestin luvut kelvollisia */
function nwAny(){for(const g of NET.conns.values())if(g.joined)return true;return false;}   /* yksin isäntänä ei tarkistuskierroksia */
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
function netPieceBusy(p){if(!netHost()||!p||!p.nid)return false;const L=NETW.locks.get('p'+p.nid);return !!L&&L.o!==NET.id;}   /* v4.59 vieras pitää ikkunaa auki (trash.js) */
function nwLockT(p){return !!PIECES[p.t].store||p.t==='patanuotio'||p.t==='sulatin'||p.t==='kalapoyta';}
function nwPieceRec(p){return [p.nid,p.t,p.x,p.y,p.z,p.rot,p.f||0,Math.round(p.hp*10)/10,pieceSaveData(p)];}
function nwDropRec(d,o,c){const m=d.mesh.position;return [d.nid,d.id,d.n,d.q||1,nwR(m.x),nwR(m.y),nwR(m.z),nwR(d.vx||0),nwR(d.vy||0),nwR(d.vz||0),d.dim||'world',d.ex||0,
  d.rest?nwR(d.baseY):null,d.hold>0?[nwR(d.hold),nwR(d.hy??m.y),nwR(d.ph||0)]:0,o||0,c||0,d.beacon?1:0,typeof nbRsvRec==='function'?nbRsvRec(d):0];}   /* v4.57 kohta 17: pomosaaliin varaus */

/* ---------- rakennusosan tila (sama kummallakin) ---------- */
/* d = pieceSaveData-muoto; vain sen avaimet hyväksytään. force = isännän tieto vieraalle (ovi sulkeutuu myös pelaajan kohdalla). */
function netPieceApply(p,d,force){if(!d||typeof d!=='object'||!p||!p.data)return;const o=p.data,allow=Object.keys(pieceSaveData(p));
  if(bt(p.t)==='ovi'){const op=!!d.open,dir=d.dir===-1||d.dir===1?d.dir:(o.dir||1);if(op!==!!o.open){const far=dist2(p.x,p.z,P.pos.x,P.pos.z)>60*60;if(!setDoor(p,op,dir,far)&&force)setDoor(p,op,dir,true);}else o.dir=dir;return;}
  if(PIECES[p.t].store){const was=o.tz>0;o.items=nwItems(d.items);o.lv=PIECES[p.t].trash?0:clamp(d.lv|0,0,STORE_UP.length-1);
    if(PIECES[p.t].trash){o.tz=isFinite(+d.tz)&&+d.tz>0?+d.tz:0;if(was&&!o.tz&&netGuest()&&!o.items.some(Boolean)&&dist2(p.x,p.z,P.pos.x,P.pos.z)<400)msg('Roskakori tyhjeni.','loot');}   /* v4.59 roskakori (trash.js) */
   while(o.items.length<storeSlots(p))o.items.push(null);if(openPanel==='chest'&&curChest===p)renderChest();return;}
  for(const k of allow)if(k in d)o[k]=d[k];
  if((p.t==='pelto'||p.t==='kohopenkki')&&typeof fieldVis==='function')fieldVis(p);
  if((p.t==='kalanaulakko'||p.t==='palkintotaulu')&&typeof nauVis==='function')nauVis(p);
  if(p.t==='kalapoyta'&&typeof tkTableVis==='function')tkTableVis(p);
  if(p.t==='sankarinlaatta'&&typeof heroPlaqueRefresh==='function')heroPlaqueRefresh();}   /* v4.56 rakentajan nimi ja taso */
function nwMark(p){const o=pieceSaveData(p);p._nd=JSON.stringify(o);p._nk=nwKey(o);}
function nwSig(p){return JSON.stringify(pieceSaveData(p));}
/* isäntä: vieraan muutos muille vieraille heti (ei odota tasausta) */
function nwRelay(p,pid){const o=pieceSaveData(p),s=JSON.stringify(o);if(s===p._nd)return;p._nd=s;p._nk=nwKey(o);nwAll({t:'pd',l:[[p.nid,o]]},pid);}
/* v4.47 tapahtumat: jatkuvasti muuttuvat luvut (palaminen, lämpö, edistyminen) lasketaan kummallakin koneella samoilla säännöillä
   → viesti vain, kun "tapahtuma" muuttuu (syttyy/sammuu = luku 0 ↔ yli 0, tavarat, määrät, ovi …); luvut tasataan NW_SLOW s välein */
const NW_CONT=new Set(['fuel','burn','ember','doneT','char','heat','prog','coal','t','w','acc','fade']);
const nwRep=(k,v)=>typeof v!=='number'?v:NW_CONT.has(k)?(v>0?1:0):k==='c'?(v<=0?0:v<1?1:2):v;   /* c = pihkakuvion kaiverrus: aloitettu / valmis */
function nwKey(o){return JSON.stringify(o,nwRep);}

/* ---------- ISÄNTÄ: omien muutosten havaitseminen ja lähetys ---------- */
function netNodeEv(n){if(!netHost())return;NETW.nq.set(n.id,{n,by:NETW.by||NET.id});}
function netLogEv(lg){if(netHost()&&lg.key!=null)NETW.lq.push(lg.key);}
/* v4.58 TUKIT ISÄNNÄN TIEDOISTA (käyttäjä: "kaadettuja tukkeja ei pysty rikkomaan, hakkausjäljet näkyvät"). Vieras laski tukit itse puun koosta, ja koko
   oli pyöristetty eri tavalla (tallennus 0,01) → eri määrä tai pituus tukkeja → isäntä ei löytänyt vieraan lyömää tukkia (KORJAUKSET 230).
   Nyt isäntä lähettää tukkien päätepisteet ({t:'lg+'}, myös tilannekuvassa), ja vieras rakentaa juuri ne (logAdd). */
function nwLogRec(l){return [l.key,l.key>>2,nwR(l.a),nwR(l.ax),nwR(l.az),nwR(l.bx),nwR(l.bz),nwR(l.rad)];}
function netLogsNew(n){if(!netHost())return;NETW.lpS.add(n.id);}   /* lähetetään seuraavassa nwFlushNodesissa (kaikki saman puun tukit kerralla) */
function netLogsSkip(n){return netGuest()&&logs.some(l=>l.hs&&l.key>>2===n.id);}
function nwLogsOut(srcs){const S=new Set(srcs);return {t:'lg+',s:[...S],l:logs.filter(l=>l.key!=null&&S.has(l.key>>2)).map(nwLogRec)};}
function nwLogsApply(d){const src=new Set((Array.isArray(d.s)?d.s:[]).filter(x=>Number.isInteger(x))),by=new Map();
  for(const r of Array.isArray(d.l)?d.l:[]){if(!Array.isArray(r)||r.length<8||!nwFin(r[2],r[3],r[4],r[5],r[6],r[7])||!Number.isInteger(r[0]))continue;const sr=r[0]>>2;src.add(sr);if(!by.has(sr))by.set(sr,[]);by.get(sr).push(r);}
  for(const sr of src){const n=nwNode(sr),R=by.get(sr)||[],want=new Set(R.map(r=>r[0]));
    for(const l of [...logs]){if(l.key==null||l.key>>2!==sr)continue;const r=R.find(q=>q[0]===l.key);
      if(r&&Math.abs(l.ax-r[3])<.05&&Math.abs(l.az-r[4])<.05&&Math.abs(l.bx-r[5])<.05&&Math.abs(l.bz-r[6])<.05&&!l.hs0){l.hs=1;l.hs0=1;continue;}   /* sama tukki: pidetään (lovet säilyvät) */
      if(r&&l.hs0)continue;removeLog(l);}
    if(!n)continue;for(const r of R){if(logs.some(l=>l.key===r[0]&&l.hs0))continue;const lg=logAdd(n,r[0]&3,r[0],+r[3],+r[4],+r[5],+r[6],clamp(+r[7],.05,2),+r[2]);lg.hs=1;lg.hs0=1;}}}
function nwFlushNodes(){if(NETW.nq.size){const k=[],r=[];
    for(const [id,e] of NETW.nq){const n=e.n;if(n.alive)r.push(n.planted?[id,nwR(n.x),nwR(n.z),nwR(n.s),n.type,n.rz?1:0]:[id,nwR(n.x),nwR(n.z),nwR(n.s)]);else{const a=n.def.kind==='tree'&&n._fa!=null?nwR(n._fa):null;n._fa=null;k.push([id,a,e.by]);}}
    NETW.nq.clear();if(k.length)nwAll({t:'nk',l:k});if(r.length)nwAll({t:'nr',l:r});}
  if(NETW.lq.length){nwAll({t:'lg-',l:NETW.lq});NETW.lq=[];}
  if(NETW.lpS.size){nwAll(nwLogsOut(NETW.lpS));NETW.lpS.clear();}}   /* v4.58 uudet tukit tarkkoina */
const NW_NOST=new Set();   /* rakennustyypit, joilla ei ole tallennettavaa tilaa (seinät, lattiat …) → ei JSON-vertailua */
function nwHostScan(full){
  /* rakennusosat (leima ss = tällä kierroksella nähty, ei uutta Settiä joka kierros) */
  const ss=++NETW.ss,add=[],hp=[],dat=[];
  for(const p of pieces){p._ss=ss;if(!p.nid){p.nid=++NETW.pn;NETW.pm.set(p.nid,p);p._nh=p.hp;nwMark(p);add.push(nwPieceRec(p));continue;}
    if(!NETW.pm.has(p.nid))NETW.pm.set(p.nid,p);
    if(Math.abs(p.hp-(p._nh??p.hp))>.05){p._nh=p.hp;hp.push([p.nid,Math.round(p.hp*10)/10]);}
    if(full&&!NW_NOST.has(p.t)){const o=pieceSaveData(p),s=JSON.stringify(o);if(s==='{}'&&!PIECES[p.t].store)NW_NOST.add(p.t);if(s!==p._nd){const k=nwKey(o);if(k!==p._nk||full===2){p._nd=s;p._nk=k;dat.push([p.nid,o]);}}}}
  const del=[];for(const [k,p] of NETW.pm)if(p._ss!==ss){NETW.pm.delete(k);del.push(k);NETW.locks.delete('p'+k);}
  if(add.length)nwAll({t:'pc+',l:add});if(del.length)nwAll({t:'pc-',l:del});if(hp.length)nwAll({t:'ph',l:hp});if(dat.length)nwAll({t:'pd',l:dat});
  /* maassa olevat esineet */
  const dadd=NETW.dAdd,chg=[],pos=[];NETW.dAdd=[];
  for(const d of drops){d._ss=ss;if(!d.nid){nwDropNew(d,dadd);continue;}
    if(d.n!==d._nn){d._nn=d.n;chg.push([d.nid,d.n]);}
    if(d.rest&&!d._nr){d._nr=1;pos.push([d.nid,nwR(d.mesh.position.x),nwR(d.baseY),nwR(d.mesh.position.z)]);}}
  const ddel=[];for(const [k,d] of NETW.dm)if(d._ss!==ss){NETW.dm.delete(k);ddel.push(k);}
  if(dadd.length)nwAll({t:'dr+',l:dadd});if(ddel.length)nwAll({t:'dr-',l:ddel});if(chg.length)nwAll({t:'drn',l:chg});if(pos.length)nwAll({t:'drp',l:pos});
  /* yhteiset liput */
  if(full){if(!NETW.flP)nwFlPrime();else{const fl=[];for(const m in NW_FLM)nwFlDiff(m,full===2,fl);if(fl.length)nwAll({t:'fv',l:fl});}}
  nwFlushNodes();}
function nwDropNew(d,list,o,c){d.nid=++NETW.dn;NETW.dm.set(d.nid,d);d._nn=d.n;d._nr=d.rest?1:0;list.push(nwDropRec(d,o,c));}
function nwEnv(j){return {t:'env',dt:nwR(dayT),dn:dayN,T:+(dayN+dayT).toFixed(6),j:j?1:0,lk:nwTimeLk(),hs:nwHs(),w:weather.cur,wd:typeof windState==='function'?windState():null,ts:timeSpd(),sn:Array.isArray(flags.snw)?flags.snw.map(v=>+(+v).toFixed(4)):0};}   /* v4.49 ts = isännän DEV-ajan nopeus; v4.89 sn = lumipeite (giganight.js), sama kaikilla */
/* v4.47 sää tapahtumina: isäntä arpoo säätilan ja tuulen kohteet yksinpelin säännöillä ja lähettää vain muutokset; salamat, ukkonen,
   puuskat ja sateen määrä syntyvät kunkin koneella samoilla todennäköisyyksillä (environment.js). Kello käy kummallakin itse:
   tasaus NW_ENV_SYNC s välein ja heti, jos aika hyppää (nukkuminen). */
function nwEnvTick(dt){NETW.hsLag=Math.min(dt||0,typeof wstepMax==='function'?wstepMax():.1);const w=typeof windState==='function'?windState():null,k=weather.cur+'|'+(w?nwR(w.ta)+'|'+nwR(w.st):'')+'|'+timeSpd(),T=dayN+dayT,P0=NETW.envP;
  NETW.envP=T;NETW.envT-=dt;NETW.envJ-=dt;
  const jump=P0!=null&&Math.abs(T-P0)>Math.max(.004,dt*4*timeSpd()/DAY_LEN)&&NETW.envJ<=0;
  if(k!==NETW.envK||NETW.envT<=0||jump){NETW.envK=k;NETW.envT=NW_ENV_SYNC;NETW.tkT=NW_TK;if(jump)NETW.envJ=1;nwAll(nwEnv(jump));return;}
  NETW.tkT-=dt;if(NETW.tkT<=0){NETW.tkT=NW_TK;nwAll({t:'tk',T:+(dayN+dayT).toFixed(6),ts:timeSpd(),lk:nwTimeLk(),hs:nwHs()});}}   /* v4.59 pieni aikaleima 4 s välein */
/* v4.59 käyttäjä: AIKA SAMAAN TAHTIIN KAIKILLA, ilman hyppyjä. Ennen: isännän aika 30 s välein ja vieras hyppäsi siihen (> 0,5 s ero → valo nytkähti;
   selaimen jumi 5–10 s tai alle 10 FPS → vieras jäi jälkeen 30 s ajaksi). Nyt kello käy kaikilla itse; isäntä lähettää aikaleiman {t:'tk'} NW_TK s välein,
   vieras ennustaa isännän ajan (leima + mitattu tahti × kulunut aika + puolet viiveestä) ja kiriää eron pehmeästi (NW_T_TAU, ei alle NW_T_DEAD s:n eroja).
   Iso ero (> NW_T_BIG s, esim. jumi) kiritään nopeammin mutta liukuen; heti hypätään vain nukkuessa, keskiyön tienoilla (ei valon muutosta) tai unen jälkeen (j). */
const NW_TK=4,NW_T_WIN=24,NW_T_DEAD=.12,NW_T_TAU=1.6,NW_T_TAU_BIG=2.6,NW_T_BIG=20;
function nwTimeLk(){return typeof devOn==='function'&&(devOn('lockTW')||devOn('freeze'))?1:0;}
function nwHs(){return +(performance.now()/1000-(NETW.hsLag||0)).toFixed(3);}   /* isännän oma kello leimaan; hsLag: netTick ajetaan ennen ruudun maailma-askelta → kello vastaa edellisen ruudun loppua */
function nwTkApply(d,snap){const T=+d.T;if(!isFinite(T)||T<0)return;const tc=NETW.tc,now=performance.now()/1000,base=(d.ts>0&&d.ts<=100?+d.ts:1)/DAY_LEN,hs=+d.hs;
  if(!isFinite(hs)){tc.T=T;tc.at=now*1000;tc.r=d.lk?0:base;if(snap)nwTimeSet(T);return;}
  if(snap||d.lk){tc.hs=null;tc.hist=[];}   /* hyppy (uni, DEV) tai lukittu kello: tahdin mittaus alkaa alusta */
  const o=now-hs;tc.off=tc.off==null||o<tc.off?o:tc.off+(o-tc.off)*.02;   /* pienin viive = tuorein leima (jonossa viipyneet eivät siirrä kelloa) */
  /* isännän todellinen tahti (alle 10 FPS:llä isännän maailma hidastuu): kulmakerroin NW_T_WIN s:n ikkunasta (kahden leiman väli heiluu hitaalla koneella) */
  const H=tc.hist||(tc.hist=[]);if(H.length&&(hs-H[H.length-1][0]<0||T<H[H.length-1][1]))H.length=0;H.push([hs,T]);while(H.length>2&&hs-H[0][0]>NW_T_WIN)H.shift();
  let r=d.lk?0:tc.r>0?tc.r:base;if(!d.lk&&H.length>1&&hs-H[0][0]>1.5){const m=(T-H[0][1])/(hs-H[0][0]);if(m>base*.02&&m<base*1.2)r=m;}
  if(d.lk||!(r>0))r=d.lk?0:base;
  const L=typeof NCO!=='undefined'&&NCO.lat&&NCO.lat.get(NET.id),q=L>0?Math.min(.2,L/2000):.02;
  tc.T=T;tc.T0=T;tc.hs=hs;tc.at=(hs+tc.off-q)*1000;tc.r=r;if(snap)nwTimeSet(T+r*(now*1000-tc.at)/1000);}
function nwTimeSet(T){const n0=dayN;dayN=Math.floor(T);dayT=T-dayN;if(dayN>n0&&started)msg(`Päivä ${dayN}`);}
function nwClockG(now){const tc=NETW.tc;if(tc.T==null||!started)return;const fr=Math.min(.5,Math.max(0,(now-(tc.last||now))/1000));tc.last=now;
  if(netFrozen()){tc.at=now;tc.hs=null;tc.hist=[];return;}   /* isännän tauko: ennuste ei kulje */
  const tgt=tc.T+tc.r*((now-tc.at)/1000),cur=dayN+dayT,e=tgt-cur,es=Math.abs(e)*DAY_LEN;NETW.terr=e*DAY_LEN;if(es<NW_T_DEAD)return;
  if(es>NW_T_BIG*3&&(nwAsleep()||dayT>.94||dayT<.06)){nwTimeSet(tgt);return;}   /* iso korjaus pimeässä / unessa */
  nwTimeSet(cur+e*(1-Math.exp(-fr/(es>NW_T_BIG?NW_T_TAU_BIG:NW_T_TAU))));}
function nwAsleep(){return typeof NEND!=='undefined'&&!!NEND.in||playTime<(P.lockT||0);}
/* uusi vieras: ensin muutokset muille, sitten tilannekuvan lisätiedot (osien ja esineiden tunnisteet, tukit, sää) */
function netWorldSnap(){nwHostScan(true);
  return {pid:pieces.map(p=>[p.nid,p.t]),dr:drops.filter(d=>d.nid).map(d=>nwDropRec(d)),lg:logs.filter(l=>l.key!=null).map(nwLogRec),env:nwEnv()};}
/* vieras lähti: varaukset vapaiksi */
function nwPlayerGone(pid){for(const [k,L] of [...NETW.locks])if(L.o===pid)NETW.locks.delete(k);NETW.hitT.delete(pid);}

/* isäntä: vieraan pyynnöt. Palauttaa true, jos viesti oli maailman viesti. */
/* v4.57 isäntä tallentaa pian vieraan isojen siirtojen jälkeen (arkut, löytöarkut, poiminta, purku): isännän selaimen kaatuminen ei palauta
   maailmaa tilaan, jossa vieraan jo ottama tavara olisi vielä arkussa (vieraan hahmo on jo tallentanut sen). Enintään kerran NW_SAVE_GAP s:ssa. */
const NW_SAVE_EV=new Set(['pcd','fq','take','rm']),NW_SAVE_D=6,NW_SAVE_GAP=45;
function nwSaveSoon(){if(!netHost())return;const t=performance.now();if(!NETW.svT)NETW.svT=Math.max(t+NW_SAVE_D*1000,(NETW.svL||0)+NW_SAVE_GAP*1000);}
function nwSaveTick(now){if(!NETW.svT||now<NETW.svT)return;NETW.svT=0;if(!started||curSlot<0)return;NETW.svL=now;try{saveGame(true);}catch(e){}}
function netWorldData(pid,d){const T=d.t;if(typeof T!=='string')return false;if(NW_SAVE_EV.has(T))nwSaveSoon();
  const g=NET.conns.get(pid),gp=nwGuestPos(pid);
  const near=(x,z,r)=>!!gp&&dist2(gp.x,gp.z,x,z)<=r*r;
  if(typeof d.q==='number'&&(T==='pcd'||T==='fq'||T==='lkEnd'))nwTo(pid,{t:'ack',q:d.q});   /* kuittaus: kaikki tämän jälkeen vieraalle lähtevä sisältää sen muutoksen */
  switch(T){
  case 'hit':{const now=performance.now()/1000;if(now-(NETW.hitT.get(pid)||-9)<NW_HIT_GAP)return true;NETW.hitT.set(pid,now);
    let n=d.lg?nwLog(d.k):nwNode(d.k);if(!gp)return true;
    if(d.lg&&(!n||nodeDist(n,gp.x,gp.z)-n.rad>NW_REACH)){let b=null,bd=NW_REACH;for(const l of logs){const e=nodeDist(l,gp.x,gp.z)-l.rad;if(e<bd){bd=e;b=l;}}   /* v4.58 vieraan tukki eri kuin isännän: lähin isännän tukki ja vieraalle oikeat tukit */
      nwTo(pid,nwLogsOut(b?[d.k>>2,b.key>>2]:[d.k>>2]));n=b;}
    if(!n||!n.alive)return true;const kind=n.isLog?'log':n.def.kind;
    if(nodeDist(n,gp.x,gp.z)-(n.isLog?n.rad:n.def.r*n.s)>NW_REACH)return true;
    const w={chop:clamp(d.c|0,0,9),pick:clamp(d.p|0,0,9),q:clamp(+d.q||1,1,5)};NETW.by=pid;
    try{if(kind==='tree'||kind==='log'){const tier=n.isLog?n.tier:(n.def.tier||1);if(w.chop<tier)return true;n.hp-=chopDmg(w);const q={x:n.isLog?gp.x:n.x,y:n.y+1,z:n.isLog?gp.z:n.z};
        /* v4.59 osumaääni tulee vieraan omana äänenä (netSndOut) – isäntä ei soita toista */
        if(n.hp<=0){if(n.isLog){plSnd('osumat','tukki_hajoaa',{pos:q,loc:1});logBreak(n);}else{plSnd('osumat','puu_kaatuu',{pos:q,until:fallDur(n),fit:1,p:creakP(n),rk:TREE_RK,loc:1});treeFell(n,Math.atan2(n.x-gp.x,n.z-gp.z),false);}}}
      else if(kind==='rock'){if(w.pick<(n.def.tier||1))return true;n.hp-=pickDmg(w);const q={x:n.x,y:n.y+.8,z:n.z};
        if(n.hp<=0){plSnd('osumat','kivi_hajoaa',{pos:q,loc:1});rockBreak(n,false);}}}
    finally{NETW.by=null;}return true;}
  case 'pick':{const n=nwNode(d.k);if(n&&n.alive&&n.def.kind==='pick'&&near(n.x,n.z,NW_REACH)){NETW.by=pid;killNode(n);NETW.by=null;nwTo(pid,{t:'pickOk',k:d.k});}else nwTo(pid,{t:'pickNo',k:d.k});return true;}
  case 'bld':{const t=d.p,def=PIECES[t];let why='';
    if(!def||!nwFin(d.x,d.y,d.z,d.r))why='Tuntematon rakennusosa.';else if(!near(d.x,d.z,NW_BUILD_R))why='Liian kaukana.';
    else if(pieces.some(p=>p.t===t&&Math.abs(p.x-d.x)<.3&&Math.abs(p.z-d.z)<.3&&Math.abs(p.y-d.y)<.3&&(def.snap==='floor'||def.snap==='cell'||(p.rot-d.r)%4===0)))why='Paikalla on jo sama rakennus.';
    if(why){nwTo(pid,{t:'bldNo',p:t,why});return true;}
    NETW.by=pid;addPiece(t,d.x,d.y,d.z,d.r|0,undefined,undefined,d.f|0);NETW.by=null;burst(d.x,d.y+.5,d.z,0x8a5a32,6,2);return true;}
  case 'rm':{const p=NETW.pm.get(d.k);let why='';const L=NETW.locks.get('p'+d.k);
    if(!p||!pieces.includes(p))why='Rakennusta ei enää ole.';else if(!near(p.x,p.z,NW_BUILD_R))why='Liian kaukana.';else if(L&&L.o!==pid)why=`${nwName(L.o)} käyttää tätä.`;
    else if(PIECES[p.t].store&&p.data.items.some(Boolean))why='Tyhjennä säiliö ensin.';else if(p.t==='patanuotio'&&!p.data.spo&&potBusy(p))why='Ota ruoka padasta ensin.';
    if(why){nwTo(pid,{t:'rmNo',k:d.k,why});return true;}
    nwTo(pid,{t:'rmOk',k:d.k,pc:[p.t,p.x,p.y,p.z,p.rot],d:pieceSaveData(p)});removePiece(p);burst(p.x,p.y+.5,p.z,0x8a5a32,8,3);return true;}   /* v4.59 äänet: vieraan oma ääni kuuluu isännälle (ei toista) */
  case 'fix':{const p=NETW.pm.get(d.k);if(p&&pieces.includes(p)&&near(p.x,p.z,NW_BUILD_R)){p.hp=PIECES[p.t].hp;setPieceDamage(p);}return true;}
  case 'cl':{if(!NW_CL[d.m])return true;let v=null;try{v=NW_CL[d.m](String(d.k),pid,d.d);}catch(e){v=null;}nwTo(pid,v==null?{t:'clNo',c:d.c}:{t:'clOk',c:d.c,v});return true;}
  case 'rs':{if(NW_FLM[d.f])nwTo(pid,{t:'fvr',m:d.f,v:nwFlE(d.f)});if(d.p!=null){const p=NETW.pm.get(d.p);if(p&&pieces.includes(p))nwTo(pid,{t:'pd',l:[[d.p,pieceSaveData(p)]]});}return true;}
  case 'val':{if(!g)return true;const o={};for(const id of NW_VAL)o[id]=clamp((d.c&&d.c[id])|0,0,9);g.val=o;return true;}
  case 'tf':{const R=+d.R;if(!NW_TF.has(d.m)||!nwFin(d.x,d.z,d.h0)||!(R>=2&&R<=3.5)||!near(d.x,d.z,10))return true;
    if(terraCheck(d.m,{x:d.x,z:d.z}))return true;   /* v4.65 samat säännöt kuin isännällä (actions.js) */
    if(!nwTerraDo(d.m,d.x,d.z,R,d.h0))return true;nwAll({t:'tf',m:d.m,x:d.x,z:d.z,R,h0:d.h0});
    if(Math.random()<WORM_P)spawnDrop('mato',1,d.x,terrainH(d.x,d.z)+.3,d.z);return true;}
  case 'fq':{const L=Array.isArray(d.l)?d.l.slice(0,64):[],ok=[];for(const e of L){if(!Array.isArray(e)||!NW_FLM[e[0]]||typeof e[1]!=='string'||e[0]==='pakit'||e[0]==='sunk')continue;ok.push(e);}   /* tavaroita sisältävät vain varauksella tai lunastuksella */
    if(ok.length){nwFlApply(ok);nwAll({t:'fv',l:ok},pid);}return true;}
  case 'pcd':{const p=NETW.pm.get(d.k);if(!p||!pieces.includes(p))return true;const L=NETW.locks.get('p'+d.k);
    if(nwLockT(p)){if(!L||L.o!==pid)return true;}else if(!near(p.x,p.z,NW_USE_R))return true;netPieceApply(p,d.d,false);nwRelay(p,pid);return true;}
  case 'drq':{const it=ITEMS[d.i],n=Math.min(d.n|0,9999);
    if(!it||n<1||!nwFin(d.x,d.y,d.z)||!near(d.x,d.z,NW_DROP_R)){nwTo(pid,{t:'drNo',c:d.c,i:d.i,n:d.n,q:d.q,ex:d.ex});return true;}
    const dr=spawnDrop(d.i,n,d.x,d.y,d.z,clamp(+d.q||1,1,5),true);if(nwFin(d.vx,d.vy,d.vz)){dr.vx=clamp(d.vx,-20,20);dr.vy=clamp(d.vy,-20,20);dr.vz=clamp(d.vz,-20,20);}   /* v4.80 raja: valtava nopeus jumittaisi törmäyslaskennan */if(typeof d.dm==='string')dr.dim=d.dm;
    if(d.ex&&typeof d.ex==='object')dr.ex=d.ex;if(Array.isArray(d.h)&&nwFin(...d.h)){dr.hold=d.h[0];dr.hy=d.h[1];dr.ph=d.h[2];}
    nwDropNew(dr,NETW.dAdd,pid,d.c);return true;}
  case 'take':{const dr=NETW.dm.get(d.k);const m=dr&&dr.mesh.position;
    if(!dr||!drops.includes(dr)||dr.hold>0||!gp||dist2(gp.x,gp.z,m.x,m.z)>NW_TAKE_R*NW_TAKE_R||Math.abs(gp.y+.6-m.y)>3||dr.rs&&typeof nbRsvOther==='function'&&nbRsvOther(dr,g?g.uid||'x'+pid:'')){nwTo(pid,{t:'tkNo',k:d.k});return true;}   /* v4.57 varattu toiselle */
    const n=clamp(d.n|0,1,dr.n);dr.n-=n;nwTo(pid,{t:'took',k:d.k,i:dr.id,n,q:dr.q||1,ex:dr.ex||0});if(NW_VAL.includes(dr.id)&&g){g.val=g.val||{};g.val[dr.id]=(g.val[dr.id]|0)+n;}if(dr.n<=0)removeDrop(dr);return true;}
  case 'lk':{const k=String(d.k||''),L=NETW.locks.get(k);if(L&&L.o!==pid){nwTo(pid,{t:'lkNo',k,by:nwName(L.o)});return true;}
    if(k[0]==='p'){const p=NETW.pm.get(+k.slice(1));if(!p||!pieces.includes(p)||!near(p.x,p.z,NW_USE_R)){nwTo(pid,{t:'lkNo',k});return true;}NETW.locks.set(k,{o:pid});nwTo(pid,{t:'lkOk',k,d:pieceSaveData(p)});return true;}
    if(k[0]==='f'){NETW.locks.set(k,{o:pid});nwTo(pid,{t:'lkOk',k,fc:fo('fc')[k.slice(1)]||null});return true;}
    if(k==='gpakit'){NETW.locks.set(k,{o:pid});nwTo(pid,{t:'lkOk',k,v:pakkiList()});return true;}
    nwTo(pid,{t:'lkNo',k});return true;}
  case 'lkEnd':{const k=String(d.k||''),L=NETW.locks.get(k);if(!L||L.o!==pid)return true;NETW.locks.delete(k);
    if(k[0]==='p'){const p=NETW.pm.get(+k.slice(1));if(p&&pieces.includes(p)&&d.d){netPieceApply(p,d.d,false);nwRelay(p,pid);}}
    else if(k==='gpakit'&&d.v&&Array.isArray(d.v.box)){const o=pakkiList().find(q=>Math.abs(q.x-d.v.x)<.05&&Math.abs(q.z-d.v.z)<.05);if(o){o.box=nwItems(d.v.box);PKW.f=null;tkPakkiSync();}}   /* vain avatun pakin sisältö */
    else if(k[0]==='f'&&Array.isArray(d.fc)){const key=k.slice(1),it=nwItems(d.fc);fo('fc')[key]=it;nwAll({t:'fc',k:key,i:it},pid);if(typeof foundVis==='function')foundVis(key);}   /* v4.52 kansi auki isännälläkin */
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
function netTouch(p){if(netGuest()&&p&&p.nid){const n=performance.now();NETW.touch.set(p,n+NW_TOUCH*1000);p._nf=n+NW_FWD_T*1000;}}
/* E rakennusosaan: lukittavat varataan (isännällä tarkistus, vieraalla pyyntö), muut merkitään muuttuneiksi */
function netPieceUse(p){if(typeof NET==='undefined'||NET.mode==='off'||!p.nid)return false;
  if(!nwLockT(p)){if(nwTxT(p))return netPieceTx(p,()=>{const o=lookTarget;lookTarget={kind:'piece',p};try{interact();}finally{lookTarget=o;}});netTouch(p);return false;}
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
  if(netGuest()){nwValSend(true);const o={t:'lkEnd',k:M.k,q:++NETW.sq};if(M.gk)NETW.fq.set(M.gk,o.q);if(M.p){M.p._nq=o.q;o.d=pieceSaveData(M.p);M.p._nd=JSON.stringify(o.d);M.p._nk=nwKey(o.d);NETW.touch.set(M.p,performance.now()+NW_TOUCH*1000);}if(M.fk)o.fc=fo('fc')[M.fk]||null;if(M.gk==='pakit'&&M.po){o.v={x:M.po.x,z:M.po.z,box:M.po.box};nwFlDiff('pakit',true,[]);}netSend(NET.r,o);}}
/* oma pudotus ilman tunnistetta → isännälle (paikallinen esine odottaa vastausta, sitten saa tunnisteen) */
function nwForward(d){d.cid=++NETW.cid;const m=d.mesh.position;
  nwUp({t:'drq',c:d.cid,i:d.id,n:d.n,q:d.q||1,x:nwR(m.x),y:nwR(m.y),z:nwR(m.z),vx:nwR(d.vx||0),vy:nwR(d.vy||0),vz:nwR(d.vz||0),dm:d.dim||'world',ex:d.ex||0,h:d.hold>0?[nwR(d.hold),nwR(d.hy??m.y),nwR(d.ph||0)]:0});}
function nwFit(d){if(d.ex)return inv.indexOf(null)>=0?d.n:0;for(let k=d.n;k>0;k--)if(fitsAll([{id:d.id,n:k}]))return k;return 0;}
/* updateDrops: vieras ei poimi suoraan (palauttaa true = ohita) */
function netTakeG(d){if(!netGuest())return false;if(!d.nid)return true;const now=performance.now();if(d.tkT&&now-d.tkT<1500)return true;
  const want=nwFit(d);if(want<=0){if(dropFullT<=0){dropFullT=4;msg('Reppu on täynnä – et voi poimia.','warn');}return true;}
  d.tkT=now;nwUp({t:'take',k:d.nid,n:want});return true;}
function nwGive(id,n,q,ex){const left=ex?invAddEx({id,n,q,ex}):invAdd(id,n,q);if(left<n){msg(`+${n-left} ${ITEMS[id].n}`,'loot');sfx('pickup');plSnd('kaytto','poiminta',Object.assign(PL_PICK(),{tx:1}));}   /* v4.59 oma poiminta kuuluu muille (NET.rx-suoja ohi) */
  if(left>0){const d=spawnDrop(id,left,P.pos.x,P.pos.y+1,P.pos.z,q,false,true);if(ex)d.ex=ex;if(dropFullT<=0){dropFullT=4;msg('Reppu on täynnä.','warn');}}}
function nwDropAdd(r){const [k,id,n,q,x,y,z,vx,vy,vz,dim,ex,by,hold,o,c,bc,rv]=r;if(!ITEMS[id]||NETW.dm.has(k)||!nwFin(x,y,z)||!(n>0))return;let d=null;
  if(o&&o===NET.id&&c)d=drops.find(e=>e.cid===c&&!e.nid);
  if(!d){d=spawnDrop(id,n,x,y,z,q,true);d.vx=vx;d.vy=vy;d.vz=vz;d.dim=dim||'world';if(ex)d.ex=ex;
    if(by!=null){d.rest=true;d.baseY=by;d.mesh.position.y=by;}if(Array.isArray(hold)){d.hold=hold[0];d.hy=hold[1];d.ph=hold[2];}if(bc&&typeof beaconAdd==='function')beaconAdd(d);}
  d.nid=k;NETW.dm.set(k,d);if(rv&&typeof nbRsvSet==='function')nbRsvSet(d,rv);}
function nwPieceAdd(r){const [k,t,x,y,z,rot,f,hp,d]=r;if(NETW.pm.has(k)||!PIECES[t]||!nwFin(x,y,z,rot))return;const p=addPiece(t,x,y,z,rot,nwFin(hp)?hp:undefined,d&&typeof d==='object'?d:{},f);p.nid=k;NETW.pm.set(k,p);nwMark(p);}
function nwPieceDel(k){const p=NETW.pm.get(k);NETW.pm.delete(k);if(!p)return;if(NETW.mine&&NETW.mine.p===p){NETW.mine=null;if(openPanel)closePanels();}NETW.touch.delete(p);
  if(pieces.includes(p)){removePiece(p);burst(p.x,p.y+.5,p.z,0x8a5a32,8,3);}}
function nwEnvApply(e){if(!e)return;if(e.sn===0)flags.snw=0;else if(Array.isArray(e.sn)&&e.sn.length===3&&nwFin(...e.sn)&&e.sn[2]>0&&e.sn[2]<=9)flags.snw=[e.sn[0],clamp(e.sn[1],0,1),e.sn[2]];NETW.ts=e.ts>0&&e.ts<=100?+e.ts:1;if(typeof e.dt==='number'){const T=isFinite(e.T)?+e.T:(e.dn|0)+e.dt;nwTkApply({T,ts:e.ts,lk:e.lk,hs:e.hs},!!e.j||NETW.tc.T==null);}
  if(typeof e.w==='string'&&WEATHERS[e.w]&&weather.cur!==e.w){weather.cur=e.w;if(started&&!P.inDun&&WMSG[e.w])msg(WMSG[e.w]);}weather.until=playTime+1e6;   /* vieraan oma säänvaihto pois */
  if(e.wd&&typeof e.wd==='object'&&typeof windState==='function'){const w=windState();for(const k of ['a','a0','ta','hold','turn','dur','spd','st','sT'])if(typeof e.wd[k]==='number'&&isFinite(e.wd[k]))w[k]=e.wd[k];}}
/* vieras: maailman lataus tilannekuvasta (kutsutaan netWorldTickistä heti, kun loadData + startPlay ovat valmiit) */
function netWorldLoad(w){nwFlPrime();NETW.pm.clear();NETW.dm.clear();NETW.touch.clear();NETW.mine=NETW.want=null;
  if(w){const pid=w.pid||[];for(let i=0;i<pid.length&&i<pieces.length;i++){const p=pieces[i],[k,t]=pid[i];if(p.t===t&&!NETW.pm.has(k)){p.nid=k;NETW.pm.set(k,p);nwMark(p);}}
    for(const r of w.dr||[])nwDropAdd(r);
    nwLogsApply({l:w.lg||[],s:[]});   /* v4.58 tukit isännän päätepisteistä */
    nwEnvApply(w.env);}
  weather.until=playTime+1e6;NETW.ready=true;const B=NETW.buf;NETW.buf=[];for(const d of B)try{netWorldDataG(d);}catch(e){console.error(e);}
  if(typeof ncAfterLoad==='function')ncAfterLoad();}   /* v4.51 oma hahmo valmiiksi: terveys, hautakasojen tunnisteet, tallennuksen lähtötila (netchar.js) */
/* vieras: isännän viestit. Palauttaa true, jos viesti oli maailman viesti. */
const NW_GT=new Set(['clOk','clNo','fvr','ack','tf','fv','env','tk','nk','nr','lg-','lg+','pc+','pc-','ph','pd','dr+','dr-','drn','drp','pickOk','pickNo','bldNo','rmOk','rmNo','drNo','took','tkNo','lkOk','lkNo','fc']);
const NW_ROWS=new Set(['nk','nr','pc+','ph','pd','dr+','drn','drp']);   /* v4.80 nämä sisältävät rivejä: muut kuin taulukot ohitetaan (KORJAUKSET 326) */
function netWorldDataG(d){const T=d.t;if(!NW_GT.has(T))return false;if(!NETW.ready){if(NETW.buf.length<NW_BUF)NETW.buf.push(d);return true;}const L=Array.isArray(d.l)?(NW_ROWS.has(T)?d.l.filter(Array.isArray):d.l):[];
  switch(T){
  case 'clOk':{const r=NETW.cl.get(d.c);NETW.cl.delete(d.c);if(r)r(d.v);break;}
  case 'clNo':NETW.cl.delete(d.c);msg('Joku ehti ensin.','warn');break;
  case 'fvr':{const m=d.m,D=NW_FLM[m];if(!D||!d.v||typeof d.v!=='object')break;if(nwFlBusy(m)){NETW.rsF.add(m);break;}
    if(D.kl){const A=D.g();A.length=0;for(const k in d.v)A.push(d.v[k]);}else if(D.l)D.s(d.v['*']);else{const o=D.g();for(const k of Object.keys(o))if(!(k in d.v))delete o[k];Object.assign(o,d.v);}
    const C=nwFlC(m);C.clear();const E=nwFlE(m);for(const k in E)C.set(k,{s:JSON.stringify(E[k]),k:nwKey(E[k])});if(D.on)try{D.on();}catch(e){}break;}
  case 'ack':if(typeof d.q==='number'&&d.q>NETW.ack)NETW.ack=d.q;break;
  case 'env':nwEnvApply(d);break;
  case 'tk':nwTkApply(d,false);break;
  case 'tf':{const R=+d.R;if(NW_TF.has(d.m)&&nwFin(d.x,d.z,d.h0)&&R>=2&&R<=3.5)nwTerraDo(d.m,d.x,d.z,R,d.h0);break;}
  case 'fv':{const ok=[];for(const e of L){if(!Array.isArray(e))continue;if(nwFlBusy(e[0])){NETW.rsF.add(e[0]);continue;}ok.push(e);}if(ok.length)nwFlApply(ok);break;}   /* ohitettu → tasaus myöhemmin (rs) */
  case 'nk':for(const [id,a,by] of L){const n=nwNode(id);if(!n||!n.alive)continue;const k=n.def.kind;killNode(n);
      if(k==='tree'){if(a!=null){fallTree(n,a,true);plSnd('osumat','puu_kaatuu',{pos:{x:n.x,y:n.y+1,z:n.z},until:fallDur(n),fit:1,p:creakP(n),rk:TREE_RK,loc:1});}if(by===NET.id){bump('trees');oddEv('tree');}}
      else if(k==='rock'){burst(n.x,n.y+.6,n.z,0x8f8d86,16,6);plSnd('osumat','kivi_hajoaa',{pos:{x:n.x,y:n.y+.8,z:n.z},loc:1});if(by===NET.id)bump('rocks');}}
    break;
  case 'nr':for(const [id,x,z,s,ty,rz] of L){let n=nwNode(id);if(!n&&ty&&NODE[ty]&&nwFin(x,z,s)){n=plantNode(ty,x,z,s,rz);if(!n)continue;if(n.id!==id){n.id=id;NETW.nodeMap=null;}continue;}if(!n||!nwFin(x,z,s)||s<=0)continue;if(Math.abs(n.x-x)>.01||Math.abs(n.z-z)>.01||Math.abs(n.s-s)>.001)moveNode(n,x,z,s);syncNodeY(n);if(!n.alive)reviveNode(n);}break;
  case 'lg+':nwLogsApply(d);break;
  case 'lg-':for(const k of L){const lg=nwLog(k);if(!lg)continue;burst(lg.x,lg.y+.4,lg.z,0x6b4527,12,4);plSnd('osumat','tukki_hajoaa',{pos:{x:lg.x,y:lg.y+.4,z:lg.z},loc:1});removeLog(lg);}break;
  case 'pc+':for(const r of L)nwPieceAdd(r);break;
  case 'pc-':for(const k of L)nwPieceDel(k);break;
  case 'ph':for(const [k,hp] of L){const p=NETW.pm.get(k);if(p&&nwFin(hp)){p.hp=hp;setPieceDamage(p);}}break;
  case 'pd':{const now=performance.now();for(const [k,dd] of L){const p=NETW.pm.get(k);if(!p||(NETW.mine&&NETW.mine.p===p))continue;if((p._nf||0)>now||(p._nq||0)>NETW.ack){NETW.rsP.add(k);continue;}   /* oma muutos vielä matkalla → isännän vanha tieto ohitetaan, kunnes kuittaus tulee */
      netPieceApply(p,dd,true);nwMark(p);}break;}
  case 'dr+':for(const r of L)nwDropAdd(r);break;
  case 'dr-':for(const k of L){const dr=NETW.dm.get(k);NETW.dm.delete(k);if(dr)removeDrop(dr);}break;
  case 'drn':for(const [k,n] of L){const dr=NETW.dm.get(k);if(dr&&n>0&&nwFin(n))dr.n=n;}break;
  case 'drp':for(const [k,x,y,z] of L){const dr=NETW.dm.get(k);if(!dr||!nwFin(x,y,z))continue;dr.mesh.position.x=x;dr.mesh.position.z=z;dr.rest=true;dr.baseY=y;dr.vx=dr.vz=0;}break;
  case 'pickOk':{const n=nwNode(d.k);if(!n||n.def.kind!=='pick'||!n.def.n)break;const df=n.def,own=n.planted&&typeof CROP_SEED!=='undefined'&&CROP_SEED[n.type];const c=own?GROUND_YIELD:rint(rng,df.n[0],df.n[1]);
    nwGive(df.item,c,1);bump('picked');if(n.alive)killNode(n);if(own)giveOrDrop(CROP_SEED[n.type],1,n.x,n.y+.5,n.z);break;}
  case 'pickNo':break;
  case 'bldNo':{const def=PIECES[d.p];if(def)for(const [id,n] of Object.entries(def.req))giveOrDrop(id,n,P.pos.x,P.pos.y+1,P.pos.z);msg(`Ei voi rakentaa: ${String(d.why||'').slice(0,60)}`,'warn');break;}
  case 'rmOk':{let p=NETW.pm.get(d.k);const [t,x,y,z,rot]=Array.isArray(d.pc)?d.pc:[];if(!PIECES[t])break;
    if(p&&pieces.includes(p))netPieceApply(p,d.d,true);else p={t,x,y,z,rot,data:Object.assign({},d.d)};
    pieceRefund(p);if(pieces.includes(p)){removePiece(p);NETW.pm.delete(d.k);}{const r=NET.rx;NET.rx=0;pieceRemoveFx(p);NET.rx=r;}break;}   /* oma purku kuuluu muille */
  case 'rmNo':msg(String(d.why||'Purku ei onnistunut.').slice(0,80),'warn');break;
  case 'drNo':{const dr=drops.find(e=>e.cid===d.c&&!e.nid);if(dr){removeDrop(dr);if(ITEMS[dr.id])(dr.ex?invAddEx(dr):invAdd(dr.id,dr.n,dr.q));}break;}
  case 'took':{if(!ITEMS[d.i])break;const dr=NETW.dm.get(d.k);if(dr){if(dr.n<=d.n){NETW.dm.delete(d.k);removeDrop(dr);}else{dr.n-=d.n;dr.tkT=0;}}nwGive(d.i,d.n|0,d.q||1,d.ex||null);break;}
  case 'tkNo':{const dr=NETW.dm.get(d.k);if(dr)dr.tkT=performance.now()+1000;break;}
  case 'lkOk':{const W=NETW.want;NETW.want=null;if(!W||W.k!==d.k){netSend(NET.r,{t:'lkEnd',k:d.k});break;}
    if(W.p){if(!pieces.includes(W.p)){netSend(NET.r,{t:'lkEnd',k:d.k});break;}netPieceApply(W.p,d.d,true);NETW.mine={k:W.k,p:W.p,go:1};try{if(W.run)W.run();else nwOpenPiece(W.p);}finally{if(NETW.mine)NETW.mine.go=0;}}
    else if(W.fk){const fc=fo('fc');if(Array.isArray(d.fc))fc[W.fk]=nwItems(d.fc);else delete fc[W.fk];NETW.mine={k:W.k,fk:W.fk,go:1};try{openFound(W.fk,W.title,W.loot);}finally{if(NETW.mine)NETW.mine.go=0;}}
    else if(W.gk==='pakit'){if(Array.isArray(d.v)){const A=pakkiList();A.length=0;for(const q of d.v)A.push(q);PKW.f=null;tkPakkiSync();nwFlPrime();}const o=pakkiList().find(q=>Math.abs(q.x-W.x)<.05&&Math.abs(q.z-W.z)<.05);
      if(!o){netSend(NET.r,{t:'lkEnd',k:d.k});break;}NETW.mine={k:W.k,gk:'pakit',po:o,go:1};try{tkPakkiOpen(o);}finally{if(NETW.mine)NETW.mine.go=0;}}
    if(NETW.mine)NETW.mine.panel=openPanel;if(NETW.mine&&!openPanel)nwRelease();break;}
  case 'lkNo':{const W=NETW.want;NETW.want=null;if(W&&W.k===d.k)msg(d.by?`${netCleanName(d.by)} käyttää tätä.`:'Et ylety tähän nyt.','warn');break;}
  case 'fc':{if(NETW.mine&&NETW.mine.fk===d.k)break;const fc=fo('fc');if(Array.isArray(d.i))fc[d.k]=nwItems(d.i);if(typeof foundVis==='function')foundVis(d.k);break;}   /* v4.52 kansi auki (netdun.js) */
  }
  return true;}

/* ---------- v4.47 salamointi ilman viestejä: 6 s jaksot, jakson salama arvotaan maailman siemenestä ja jakson numerosta ----------
   Kello on tasattu isännän kanssa (NW_TSYNC), joten lähekkäiset pelaajat näkevät saman salaman ja kuulevat saman jyrähdyksen.
   Keskimäärin salama 9 s välein ja vähintään 4 s väli, kuten yksinpelissä (4 + 0…10 s). Yksinpeli käyttää omaa arvontaansa. */
const NW_BOLT_S=6,NW_BOLT_P=.667,NW_BOLT_W=2;
/* v4.63 salaman ankkuri: kaikilla sama pelaaja (ulkona olevat tunnisteen mukaan järjestettynä, yhteinen satunnaisluku valitsee) – paikat ovat jokaisella
   tiedossa (oma P, muiden nuket), joten salama osuu samaan maailman kohtaan ilman viestejä */
function nwBoltAnchor(u){const L=[];if(!P.inDun)L.push([String(NET.id||''),P.pos.x,P.pos.z]);
  if(typeof NP!=='undefined')for(const [id,o] of NP){const b=o.buf&&o.buf[o.buf.length-1];if(b&&!b.d)L.push([String(id),b.x,b.z]);}
  if(!L.length)return {x:P.pos.x,z:P.pos.z};L.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);const e=L[Math.min(L.length-1,Math.floor((u||0)*L.length))];return {x:e[1],z:e[2]};}
function netBolt(W){if(typeof NET==='undefined'||NET.mode==='off')return false;if(!W.storm||P.inDun)return true;
  const t=(dayN+dayT)*DAY_LEN,i=Math.floor(t/NW_BOLT_S);
  if(i>NETW.bS||i<NETW.bS-50){NETW.bS=i;const r=mulberry32((Math.imul(i,2654435761)^Math.imul(SEED|0,40503)^0x5bd1e995)>>>0);NETW.bT=r()<NW_BOLT_P?i*NW_BOLT_S+r()*NW_BOLT_W:-1;NETW.bR=[r(),r(),r(),r(),r()];NETW.bI=i;}
  if(NETW.bT>=0&&t>=NETW.bT){NETW.bT=-1;const R=NETW.bR,nb=R[0]<.35;flash=.45;
    if(nb){const A=nwBoltAnchor(R[4]),dd=110+R[3]*150,x=A.x+Math.sin(R[2]*TAU)*dd,z=A.z+Math.cos(R[2]*TAU)*dd,me=Math.hypot(x-P.pos.x,z-P.pos.z);   /* v4.63 käyttäjä: salama samassa paikassa kaikilla */
      strikeBolt(null,null,{x,z,r:mulberry32((Math.imul(NETW.bI|0,374761393)^Math.imul(SEED|0,668265263))>>>0)});ambThunder(clamp(me/340,.05,4));}
    else ambThunder(.5+R[1]*2.5);}
  return true;}

/* ---------- v4.47 maanmuokkaus tapahtumina: isäntä tekee ja kertoo kaikille saman työkalun käytön (sama tulos kaikilla, sama järjestys) ---------- */
const NW_TF=new Set(['dig','raise','path','restore']);
function nwTerraDo(m,x,z,R,h0){if(!ftTool(m,x,z,R,h0))return false;terraFlush();mudFlush();for(const n of nodesNear(x,z,R+3,_sh))syncNodeY(n);terraDrops(x,z,R);return true;}
function netTerraEv(m,x,z,R,h0){if(netHost())nwAll({t:'tf',m,x:nwR(x),z:nwR(z),R,h0:nwR(h0)});}
function netTerraG(m,x,z,R,h0){if(!netGuest())return false;nwUp({t:'tf',m,x:nwR(x),z:nwR(z),R,h0:nwR(h0)});return true;}

/* ---------- v4.47 yhteiset liput: pihka, hoito (kastelu, madot), leirit, taimet, maahan lasketut pakit, uponnut arkku ----------
   Isäntä vertaa tapahtuma-avainta (nwKey) täydellä kierroksella; vieras lähettää omat muutoksensa netFlagTouch-ikkunassa. */
const NW_FLM={
  resin:{g:()=>resinStore()},
  care:{g:()=>flags.care||(flags.care={})},
  campX:{g:()=>fo('campX'),on:()=>campSync()},
  sap:{kl:1,g:()=>sapList(),id:e=>e.x+','+e.z,on:()=>farmSync(true)},   /* listat rivi kerrallaan (tunniste = paikka) – ei koko listan ylikirjoitusta */
  pakit:{kl:1,g:()=>pakkiList(),id:e=>e.x+','+e.z,on:()=>{PKW.f=null;tkPakkiSync();}},
  sb:{l:1,g:()=>{const f=stbF();return {s:f.s|0,l:f.l|0};},s:v=>{if(v&&typeof v==='object')flags.sb={s:clamp(v.s|0,0,2),l:v.l?1:0};}},   /* v4.86 kivikarhu (stonebear.js) */
  sunk:{l:1,g:()=>({o:fishF().sunkO|0}),s:v=>{if(v&&v.o)fishF().sunkO=1;}}};
function nwFlE(m){const D=NW_FLM[m];if(D.kl){const o={};for(const e of D.g())if(e)o[D.id(e)]=e;return o;}return D.l?{'*':D.g()}:D.g();}
function nwFlSet(m,k,v){const D=NW_FLM[m];if(D.kl){const A=D.g(),i=A.findIndex(e=>e&&D.id(e)===k);if(v==null){if(i>=0)A.splice(i,1);}else if(i>=0)A[i]=v;else A.push(v);return;}if(D.l)D.s(v);else{const o=D.g();if(v==null)delete o[k];else o[k]=v;}}
function nwFlBusy(m){const now=performance.now();return (NETW.ff.get(m)||0)>now||(NETW.fq.get(m)||0)>NETW.ack||(m==='pakit'&&!!NETW.mine&&NETW.mine.gk==='pakit');}
function nwFlC(m){return NETW.fl[m]||(NETW.fl[m]=new Map());}
/* muutokset yhdestä kartasta: all = koko tila (tasaus / heti toiminnon jälkeen), muuten vain tapahtumat */
function nwFlDiff(m,all,out){const E=nwFlE(m),C=nwFlC(m);
  for(const k in E){const v=E[k],s=JSON.stringify(v),c=C.get(k);if(c&&c.s===s)continue;const kk=nwKey(v);if(!c||all||kk!==c.k){C.set(k,{s,k:kk});out.push([m,k,v]);}}
  for(const k of [...C.keys()])if(!(k in E)){C.delete(k);out.push([m,k,null]);}}
function nwFlPrime(){for(const m in NW_FLM){const C=nwFlC(m);C.clear();const E=nwFlE(m);for(const k in E){const s=JSON.stringify(E[k]);C.set(k,{s,k:nwKey(E[k])});}}NETW.flP=1;}
function nwFlApply(L){const on=new Set();for(const [m,k,v] of L){if(!NW_FLM[m]||typeof k!=='string')continue;nwFlSet(m,k,v);const C=nwFlC(m);if(v==null)C.delete(k);else C.set(k,{s:JSON.stringify(v),k:nwKey(v)});on.add(m);}
  for(const m of on)if(NW_FLM[m].on)try{NW_FLM[m].on();}catch(e){}}
function netFlagTouch(m){if(!netGuest()||!NW_FLM[m])return;const n=performance.now();NETW.ft.set(m,n+NW_TOUCH*1000);NETW.ff.set(m,n+NW_FWD_T*1000);}

/* ---------- v4.47 ainutlaatuiset arvoesineet (avaimet ym.): isäntä palauttaa kadonneet (story.js valuableCensus), joten sen pitää tietää
   vieraiden repuissa olevat. Vieras kertoo vain näiden määrät, vain muuttuessa; muu reppu on vieraan oma tieto. Vieras ei laske itse. ---------- */
const NW_VAL=['jaaavain','sinetti','luuavain','aarniavain','kruunusirpale','sydan'];
function nwValSend(force){if(!netGuest())return;const c={};for(const id of NW_VAL){const n=invCount(id);if(n)c[id]=n;}const s=JSON.stringify(c);if(!force&&s===NETW.valS)return;NETW.valS=s;nwUp({t:'val',c});}
function netValHeld(id){let n=0;if(netHost()){for(const g of NET.conns.values())if(g.joined&&g.val)n+=g.val[id]|0;if(typeof ncKeptVal==='function')n+=ncKeptVal(id);}return n;}   /* v4.53 katkenneen vieraan arvoesineet pidossa 10 min (netchar.js) */

/* ---------- v4.47 maahan laskettu kalastuspakki: varaus kuten arkulla (koko lista yhdellä avaimella) ---------- */
function netPakkiOpen(o){if(typeof NET==='undefined'||NET.mode==='off')return false;const k='gpakit';
  if(netHost()){const L=NETW.locks.get(k);if(L&&L.o!==NET.id){msg(`${nwName(L.o)} käyttää tätä.`,'warn');return true;}NETW.locks.set(k,{o:NET.id});NETW.mine={k,gk:'pakit'};return false;}
  if(NETW.mine&&NETW.mine.k===k&&NETW.mine.go)return false;
  nwLockReq(k,{gk:'pakit',x:o.x,z:o.z});return true;}

/* ---------- v4.47 KIRJANPITO – ei kopioita (dupe) eikä kadonneita päivityksiä ----------
   Sääntö: jokaisella tavaralla on aina yksi omistaja (maailma = isäntä, reppu = pelaaja), ja siirto maailman ja repun välillä on yksi isännän vahvistama tapahtuma.
   1) Varaus (arkut, pata, uuni, pöytä, pakit): ikkuna auki yhdellä kerrallaan (netPieceUse/netFoundOpen/netPakkiOpen).
   2) Tapahtuma (netPieceTx): muut tilalliset rakennukset (nuotio, soihtu, pelto, katiska, savustin, naulakko, vedenkerääjä …): vieras varaa,
      saa tuoreen tilan, tekee toiminnon ja vapauttaa heti tilan kanssa (lkEnd) – kaksi ei voi ottaa samaa ruokaa/satoa/kalaa.
   3) Lunastus (netClaim): kertasaalis (kuivausteline, uponnut arkku, halkopinon puut, pihkakulho, maassa oleva pakki) vain yhdelle: isäntä
      tarkistaa ja merkitsee ensin, ja vasta sitten voittaja saa tavarat (isäntä itse samalla funktiolla).
   4) Tasaus (rs): vieraan ohittama isännän tieto pyydetään uudelleen, kun vieraan oma muutos on kuitattu.
   5) Tallennus (vaihe 4): vieraan hahmo tallennetaan vain, kun netSaveOk() – yksikään siirto ei ole kesken. Pahin tapaus = tavara jää maailmaan. */
function nwTxT(p){return !nwLockT(p)&&bt(p.t)!=='ovi'&&nwSig(p)!=='{}';}
function netPieceTx(p,run){if(typeof NET==='undefined'||NET.mode==='off'||!p||!p.nid)return false;const k='p'+p.nid;
  if(netHost()){const L=NETW.locks.get(k);if(L&&L.o!==NET.id){msg(`${nwName(L.o)} käyttää tätä.`,'warn');return true;}return false;}
  if(NETW.mine&&NETW.mine.k===k&&NETW.mine.go)return false;
  nwLockReq(k,{p,run});return true;}
const NW_CL={
  rack:k=>{const F=fo('campX');if(F[k])return null;F[k]=1;campSync();return 1;},
  sbl:()=>stbTake(),   /* v4.86 seikkailijan säkki */
  sunk:()=>{const F=fishF();if(F.sunkO)return null;F.sunkO=1;return 1;},
  pdone:k=>{const F=fo('campX'),q='pdone:'+k;if(F[q])return null;F[q]=1;return 1;},
  rd:k=>{const e=resinStore()[k];if(!e||!e.b)return null;const n=Math.floor(e.acc||0);e.acc-=n;e.b=0;return {n};},
  pkg:(k,pid)=>{const L=NETW.locks.get('gpakit');if(L&&L.o!==pid)return null;const [x,z]=k.split(',').map(Number),A=pakkiList(),i=A.findIndex(o=>Math.abs(o.x-x)<.05&&Math.abs(o.z-z)<.05);if(i<0)return null;
    const o=A.splice(i,1)[0];PKW.f=null;tkPakkiSync();return o;},
  pkput:(k,pid,o)=>{if(!o||!nwFin(+o.x,+o.y,+o.z))return null;const q=pakkiNorm({x:+o.x,y:+o.y,z:+o.z,ry:+o.ry||0,box:nwItems(o.box),lv:clamp(o.lv|0,0,9)});pakkiList().push(q);PKW.f=null;tkPakkiSync();return 1;}};
/* palauttaa true, jos kutsujan EI pidä tehdä omaa (yksinpelin) toimintoaan: moninpelissä run(v) ajetaan vasta, kun lunastus onnistui */
function netClaim(m,k,run,data){if(typeof NET==='undefined'||NET.mode==='off'||!NW_CL[m])return false;k=String(k);
  if(netHost()){const v=NW_CL[m](k,NET.id,data);if(v==null)msg('Joku ehti ensin.','warn');else run(v);return true;}
  const c=++NETW.cid2;NETW.cl.set(c,run);nwUp({t:'cl',m,k,c,d:data});return true;}
/* vaihe 4: vieraan hahmon tallennus vain, kun mikään siirto ei ole kesken */
function netSaveOk(){if(typeof NET==='undefined'||NET.mode!=='guest')return true;return NETW.sq<=NETW.ack&&!NETW.mine&&!NETW.want&&!NETW.cl.size&&!drops.some(d=>d.cid&&!d.nid)&&!(typeof NCH!=='undefined'&&NCH.gq.size);}   /* v4.51 + oma hautakasa matkalla isännälle (netchar.js) */

/* ---------- joka ruutu (net.js netTick) ---------- */
function netWorldTick(dt){if(NET.mode==='off')return;const now=performance.now();if(NET.mode==='host')nwSaveTick(now);
  /* oma varaus: vapautuu, kun ikkuna sulkeutuu tai vaihtuu */
  const M=NETW.mine;if(M&&!M.go){if(M.panel===undefined)M.panel=openPanel;if(!openPanel||openPanel!==M.panel)nwRelease();else if(M.p&&netGuest())NETW.touch.set(M.p,now+NW_TOUCH*1000);}
  if(NETW.want&&now-NETW.want.at>NW_LOCK_TO*1000){NETW.want=null;msg('Isäntä ei vastannut – yritä uudelleen.','warn');}
  if(netHost()){nwFlushNodes();if(!nwAny())return;NETW.scanT-=dt;if(NETW.scanT<=0){NETW.scanT=NW_SCAN;NETW.pscanT-=NW_SCAN;let full=NETW.pscanT<=0;if(full){NETW.pscanT=NW_PSCAN;NETW.slowT-=NW_PSCAN;if(NETW.slowT<=0){NETW.slowT=NW_SLOW;full=2;}}nwHostScan(full);}
    nwEnvTick(dt);return;}
  if(!netGuest())return;
  if(NETW.snap&&started){const w=NETW.snap;NETW.snap=null;netWorldLoad(w);}
  if(!NETW.ready)return;
  nwClockG(now);   /* v4.59 kello isännän tahtiin (joka ruutu) */
  NETW.touchT-=dt;if(NETW.touchT>0)return;NETW.touchT=.2;
  for(const d of drops)if(!d.nid&&!d.cid)nwForward(d);
  /* vieraan muutos: koko tila heti toiminnon jälkeen (NW_FWD_T), sitten vain tapahtumat; varattu ikkuna NW_LOCK_FWD s välein */
  for(const [p,until] of NETW.touch){if(!pieces.includes(p)||!p.nid){NETW.touch.delete(p);continue;}const o=pieceSaveData(p),s=JSON.stringify(o);
    if(s!==p._nd){const k=nwKey(o),mine=NETW.mine&&NETW.mine.p===p;if((p._nf||0)>now||k!==p._nk||mine&&now-(p._nl||0)>NW_LOCK_FWD*1000){p._nd=s;p._nk=k;p._nl=now;p._nq=++NETW.sq;nwUp({t:'pcd',k:p.nid,d:o,q:p._nq});}}
    if(now>until)NETW.touch.delete(p);}
  if(P.carve)netFlagTouch('resin');
  nwValSend(false);
  for(const m of NETW.rsF)if(!nwFlBusy(m)){NETW.rsF.delete(m);nwUp({t:'rs',f:m});}
  for(const k of NETW.rsP){const p=NETW.pm.get(k);if(!p){NETW.rsP.delete(k);continue;}if((p._nf||0)<=now&&(p._nq||0)<=NETW.ack&&!(NETW.mine&&NETW.mine.p===p)){NETW.rsP.delete(k);nwUp({t:'rs',p:k});}}
  if(NETW.ft.size){const out=[];for(const [m,until] of NETW.ft){nwFlDiff(m,(NETW.ff.get(m)||0)>now,out);if(now>until){NETW.ft.delete(m);NETW.ff.delete(m);}}if(out.length){const q=++NETW.sq;for(const e of out)NETW.fq.set(e[0],q);nwUp({t:'fq',l:out,q});}}}
/* moninpeli loppui: tila tyhjäksi (tunnisteet jäävät osiin ja esineisiin, eivät haittaa) */
function netWorldReset(){Object.assign(NETW.tc,{T:null,r:0,at:0,T0:0,hs:null,off:null,last:0,hist:[]});NETW.terr=0;NETW.valS='';NETW.lpS.clear();NETW.cl.clear();NETW.rsF.clear();NETW.rsP.clear();NETW.sq=NETW.ack=0;NETW.fq.clear();NETW.fl={};NETW.flP=0;NETW.ft.clear();NETW.ff.clear();NETW.bS=-1;NETW.bT=-1;NETW.locks.clear();NETW.touch.clear();NETW.mine=NETW.want=null;NETW.nq.clear();NETW.lq=[];NETW.dAdd=[];NETW.buf=[];NETW.snap=null;NETW.ready=true;NETW.hitT.clear();if(typeof nmReset==='function')nmReset();}
