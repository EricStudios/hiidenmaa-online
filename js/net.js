'use strict';
/* Hiidenmaa Online – net.js (v4.44, vaihe 1: pelaajat näkevät toisensa). Suunnitelma: docs/MONINPELI.md.
   Isäntämalli: isännän selain pyörittää maailmaa. Yhteys selainten välillä suoraan (WebRTC, PeerJS-kirjasto js/lib/peerjs.min.js, ladataan vasta
   tarvittaessa netLib). Huoneen tunnus PeerJS:ssä NET_PFX + 6-merkkinen koodi. Kaksi yhteyttä vierasta kohden: 'r' luotettava (liittyminen,
   tilannekuva, nimet) ja 'u' epäluotettava (sijainnit NET_HZ/s). Tähti: isäntä välittää kaikkien sijainnit kaikille.
   Kun NET.mode==='off', mikään tässä tiedostossa ei tee mitään (netTick palaa heti) – peli toimii täsmälleen kuin yksinpeli.
   Vieraan liittyminen: 1) yhteys + {t:'hello',resume:0} → isäntä vastaa kartan ja seedin, 2) vieras tallentaa ne sessionStorageen (hmo_netjoin,
   EI omiin asetuksiinsa) ja lataa sivun uudelleen (world.js NET_JOIN0), 3) uusi yhteys {resume:1} → isäntä lähettää tilannekuvan (serialize,
   paloina NET_SNAP_CH merkkiä) → loadData vierastilassa (ei tallennusta: save.js saveGame). Viestit JSON, kenttä t = tyyppi.
   v4.47 vaihe 2: yhteinen maailma omassa tiedostossaan networld.js (pyynnöt netWorldData/netWorldDataG, tilannekuvan lisäosa s.netw).
   v4.52 vaihe 5: Hautakumpu, ulottuvuudet ja alttari toimivat vieraalla (netdun.js). v4.53 vaihe 6: uni, loppujakso, kierrokset (netend.js), yhteyden palautus (netchar.js). */
const NET_PFX='hiidenmaa-online-',NET_CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',NET_CODE_N=6,NET_MAX=4,NET_HZ=20,NET_JOIN_TO=15000,NET_SNAP_CH=16000,NET_DROP_T=20/* v4.79 10 → 20 (KORJAUKSET 323) */,NET_BUSY_MAX=60,NET_NAME_MAX=20,NET_KEEP=1,NET_LOAD_GRACE=150,NET_TICKET_T=120,NET_IDLE_T=.2;   /* v4.47 liikkeessä NET_HZ/s, paikallaan tai tauolla 5/s (NET_IDLE_T) */
/* v4.46 isännän lopetuksen syy vieraalle ({t:'bye',why}) */
const NET_BYE={away:'Yhteys katkaistiin: olit poissa yli 20 s. Yhdistä uudelleen.',stop:'Isäntä sulki moninpelin.',world:'Isäntä vaihtoi maailmaa.',quit:'Isäntä sulki pelin.'};
const NET={mode:'off',peer:null,code:'',name:'',id:'',hostId:'',hostName:'',conns:new Map(),uc:new Map(),r:null,u:null,list:'',slot:-1,sendT:0,lastIn:0,snap:null,
  names:new Map(),st:'',busy:false,blkT:-1e9,joinTm:0,lastOut:0,tickAt:0,watchN:0,locked:false,old:[],tickets:new Map(),ending:false,dirty:false,pz:false,hostPause:false,prOld:null,rdy:false};
const netVer=()=>String(window.HV||'');
function netCode(){let s='';for(let i=0;i<NET_CODE_N;i++)s+=NET_CODE_CH[Math.floor(Math.random()*NET_CODE_CH.length)];return s;}
function netCleanCode(c){return String(c||'').toUpperCase().split('').filter(ch=>NET_CODE_CH.includes(ch)).join('').slice(0,NET_CODE_N);}
function netCleanName(n){return String(n||'').replace(/[<>&"\u0000-\u001f]/g,'').trim().slice(0,NET_NAME_MAX);}
function netMyName(){const n=netCleanName(typeof pNameDef==='function'?pNameDef():'');return n||(typeof lkAutoName==='function'?lkAutoName():'Seikkailija');}   /* v4.65 nimetön → arvottu nimi harmaana (look.js) */
function netOn(){return NET.mode!=='off';}
/* kirjasto vasta tarvittaessa (yksinpelissä sitä ei ladata lainkaan) */
function netLib(cb){if(window.Peer)return cb(true);const s=document.createElement('script');s.src='js/lib/peerjs.min.js?v='+netVer();s.onload=()=>cb(!!window.Peer);s.onerror=()=>cb(false);document.head.appendChild(s);}
/* Yhteydenavauspalvelin: oletus = PeerJS:n ilmainen pilvi. Testi/oma: ?peerHost=localhost&peerPort=9000 tai Moninpeli › Lisäasetukset (hmo_nethost, muoto host[:portti][/polku]). */
function netOpts(){const q=new URLSearchParams(location.search);let h=q.get('peerHost')||'',port=+q.get('peerPort')||0,path=q.get('peerPath')||'';
  if(!h){let v='';try{v=(localStorage.getItem('hmo_nethost')||'').trim();}catch(e){}const m=v.match(/^(?:(?:https?|wss?):\/\/)?([^:/\s]+)(?::(\d+))?(\/\S*)?$/);if(m){h=m[1];port=+m[2]||0;path=m[3]||'';}}
  if(!h)return {debug:0};
  const local=/^(localhost|127\.|\[::1\])/.test(h),o={host:h,port:port||(local?9000:443),path:path||'/',secure:q.has('peerSecure')?q.get('peerSecure')==='1':!local,debug:0};
  if(local)o.config={iceServers:[]};   /* sama kone: ei ulkoisia STUN/TURN-palvelimia */
  return o;}
function netErrTxt(e,code){const t=e&&e.type;if(t==='peer-unavailable')return `Peliä ei löytynyt koodilla ${code||''}. Tarkista koodi ja että isäntä on pelissä.`;
  if(t==='browser-incompatible')return 'Tämä selain ei tue moninpeliä (WebRTC).';
  if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')return 'Yhteyspalvelimeen ei saatu yhteyttä. Tarkista internet-yhteys.';
  return 'Yhteys ei auennut – kokeilkaa samaa wifiä tai toista verkkoa.';}
/* v4.58 PeerJS (JSON) hylkää yli 16 300 tavun viestin ja katkaisee yhteyden (isossa maailmassa tilannekuvan pala + lainausmerkkien escapet + ääkköset
   ylittivät → "Isäntä sulki yhteyden", KORJAUKSET 233). Iso viesti lähtee paloina {t:'bg'} (pala NET_BG_CH merkkiä: pahinkin escape/UTF-8 alle rajan), kootaan netBig:llä. */
const NET_BG_LIM=4000,NET_BG_CH=4000,NET_BG_MAX=4000;let netBgK=0;
function netSend(c,o){try{if(!c||!c.open)return;const s=JSON.stringify(o);if(s.length<NET_BG_LIM){c.send(o);return;}
  const n=Math.ceil(s.length/NET_BG_CH),k=++netBgK;for(let i=0;i<n;i++)c.send({t:'bg',k,i,n,s:s.slice(i*NET_BG_CH,(i+1)*NET_BG_CH)});}catch(e){}}
function netBig(c,d){if(!d||typeof d!=='object'||d.t!=='bg')return d;   /* palat → alkuperäinen viesti (null kunnes valmis) */
  if(!Number.isInteger(d.n)||d.n<1||d.n>NET_BG_MAX||!Number.isInteger(d.i)||d.i<0||d.i>=d.n||typeof d.s!=='string'||d.s.length>NET_BG_CH)return null;
  let b=c._bg;if(!b||b.k!==d.k||b.n!==d.n)b=c._bg={k:d.k,n:d.n,p:new Array(d.n),got:0};
  if(b.p[d.i]==null){b.p[d.i]=d.s;b.got++;}if(b.got<b.n)return null;c._bg=null;try{return JSON.parse(b.p.join(''));}catch(e){return null;}}
function netStatus(t){NET.st=t||'';if(typeof netMenuStatus==='function')netMenuStatus();}
/* oma tila sijaintiviestiin: [x,y,z,suunta,liput,käsiesine,panssari,ulottuvuus,terveys 0–1]. Liput: 1 juoksu, 2 kyykky, 4 uinti, 8 ilmassa, 16 kuollut,
   v4.48 (vaihe 3, isännän olennot lukevat nämä vieraan proksista): 32 soihtu palaa, 64 teltassa, 128 raakaa lihaa repussa, 256 syntymäsuoja, 512 lyö, 1024 torjuu */
let netMeatT=0,netMeat=false;
function netMyState(){const n=performance.now();if(n-netMeatT>500){netMeatT=n;netMeat=(invCount('liha')+invCount('pienliha')+invCount('suurliha'))>0;}
  const fl=(P.running?1:0)|(P.crouch?2:0)|(P.swim?4:0)|(!P.onGround&&!P.swim?8:0)|(P.dead?16:0)|(torchLit()&&!P.inDun?32:0)|(P.inTent?64:0)|(netMeat?128:0)|(P.spawnProt>0?256:0)|(P.atk?512:0)|(P.blocking?1024:0)|(devOn('unseen')?2048:0)|(typeof pvFlags==='function'?pvFlags():0)|(typeof nsFlags==='function'?nsFlags():0)|((P.afkK||0)>.5&&!P.dead?262144:0)|(typeof workFlags==='function'?workFlags():0)|(typeof gesFlags==='function'?gesFlags():0);   /* v4.85 bitit 27–30 eleet (gestures.js) */   /* online 2.0 bitit 19–21 työliike, 22 lyönnin puoli, 23 vuorobitti, 24–26 keihään korkeus (workpose.js) */   /* v4.63 AFK (netplayers.js NP_AFK_F) */   /* v4.53 131072 sängyssä (netend.js) */   /* v4.50 netpvp.js: 4096 palaa, 8192 PvP-suoja, 16384 jousi, 32768 istuu, 65536 kaivertaa */   /* v4.49 DEV Näkymätön isännän olennoille */
  return [+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2),+P.yaw.toFixed(3),fl,heldId||'',armorId||'',netDim(),P.dead?0:Math.round(clamp(P.hp/maxHp(),0,1)*20)/20,typeof pvFishEnd==='function'?pvFishEnd():0,netDeathSpec(),Math.round(clamp(P.hunger/100,0,1)*20)/20,typeof netHeldX==='function'?netHeldX():'',typeof netDangle==='function'?netDangle():0,P.sit&&P.sitK>.05?+(+P.sit.h||.45).toFixed(2):0,typeof netInspX==='function'?netInspX():0];}   /* v4.63 15 = F-tarkastelu [animaatio, suunta, kertoimet] */   /* v4.58 14 = istuimen korkeus (muille sama istuma-asento, netpvp.js npFx) */   /* v4.56 12 = käsiesineen lisätieto (vavan osat / kalan paino), 13 = koukussa roikkuva kala [laji, kg] */   /* 9 = kohon paikka (v4.50), 10 = kaatuminen (v4.52), 11 = kylläisyys 0–1 (v4.55, nimikyltin palkki) */
/* v4.52 käyttäjä: muut näkevät saman pehmeän kaatumisen kuin kuollut itse – suunta, sivukallistus, alkuvauhti ja laji (0 maa, 1 vesi, 2 tuhka, 3 tyhjyys) */
function netDeathSpec(){const D=typeof pDeath!=='undefined'&&P.dead?pDeath:null;return D?[D.s,+(D.side||0).toFixed(2),+(D.w0||.45).toFixed(2),D.water?1:D.ash?2:D.void?3:0]:0;}
function netDim(){return P.inDun?String(P.realm||'dun'):'';}

/* ---------------- ISÄNTÄ ---------------- */
/* v4.49 käyttäjä 16.12.: jokaisella moninpelimaailmalla oma pysyvä koodi (moninpelilistan meta .code) → kaveri liittyy aina samalla koodilla
   (viimeisin koodi säilyy hänen kentässään). Uusi koodi vaihtaa sen pysyvästi; Lukitse estää uudet liittyjät. Varattu koodi (esim. kaatumisen jälkeen
   yhteyspalvelin pitää vanhaa hetken) → sama koodi uudelleen NET_ID_TRIES kertaa NET_ID_WAIT välein, vasta sitten tilapäinen koodi (ei tallenneta). */
const NET_ID_TRIES=8,NET_ID_WAIT=2500;
function netWorldCode(make){if(typeof curList==='undefined'||curList!=='mp'||curSlot<0)return '';const m=listMeta('mp'),w=m[curSlot];if(!w)return '';
  let c=netCleanCode(w.code);if(c.length!==NET_CODE_N){if(!make)return '';c=netCode();w.code=c;setListMeta('mp',m);}return c;}
function netWorldCodeSet(c){if(typeof curList==='undefined'||curList!=='mp'||curSlot<0)return;const m=listMeta('mp');if(m[curSlot]&&m[curSlot].code!==c){m[curSlot].code=c;setListMeta('mp',m);}}
function netHostStart(cb,code0){if(NET.mode!=='off'||NET.busy)return cb&&cb(false,'Moninpeli on jo käynnissä.');NET.busy=true;netStatus('Avataan peliä…');
  const wc=netWorldCode(true);code0=netCleanCode(code0);if(code0.length!==NET_CODE_N)code0=wc;
  netLib(ok=>{if(!ok){NET.busy=false;netStatus('');return cb&&cb(false,'Moninpelin kirjasto ei latautunut.');}
    netHostPeer(code0,(pr,code,id)=>{NET.tmpCode=!!wc&&code!==wc;NET.busy=false;NET.reCode='';Object.assign(NET,{peer:pr,mode:'host',code,id,name:netMyName(),list:curList,slot:curSlot,sendT:0,locked:!!(netWantLock&&netWantLock.locked),old:[]});netWantLock=null;
      NET.names.clear();NET.names.set(id,NET.name);NET.tickets.clear();
      netSess();netStatus(NET.tmpCode?`Maailman koodi ${wc} oli vielä varattu – tilapäinen koodi ${code}.`:'');msg(`Moninpeli auki – koodi ${code}`,'loot');if(typeof chatTipLater==='function')chatTipLater();if(typeof netMenuRender==='function')netMenuRender();if(cb)cb(true);},
      err=>{NET.busy=false;netStatus('');if(cb)cb(false,err);},!!wc);});}
/* huoneen PeerJS-yhteys koodilla. keep = maailman pysyvä koodi: varattuna yritetään samaa uudelleen, sitten tilapäinen; muuten uusi arvonta (enintään 6) */
function netHostPeer(code0,onOpen,onFail,keep){let tries=0,kt=0;const go=code=>{let pr;try{pr=new window.Peer(NET_PFX+code,netOpts());}catch(e){return onFail(netErrTxt(e));}let done=false;
    pr.on('open',id=>{done=true;onOpen(pr,code,id);});
    pr.on('error',e=>{if(!done){try{pr.destroy();}catch(x){}
      if(e&&e.type==='unavailable-id'&&keep&&code===code0&&++kt<NET_ID_TRIES){netStatus(`Koodi ${code} on vielä varattu – yritetään uudelleen (${kt}/${NET_ID_TRIES-1})…`);setTimeout(()=>go(code),NET_ID_WAIT);return;}
      if(e&&e.type==='unavailable-id'&&++tries<6)return go(netCode());return onFail(netErrTxt(e));}
      if(e&&e.type==='peer-unavailable')return;});
    pr.on('connection',c=>netHostConn(c));
    pr.on('disconnected',()=>{if(NET.mode==='host'&&NET.peer===pr&&!pr.destroyed)setTimeout(()=>{try{if(!pr.destroyed&&NET.peer===pr)pr.reconnect();}catch(x){}},1500);});   /* vain uusien liittyjien kanava katkesi */
  };go(netCleanCode(code0).length===NET_CODE_N?netCleanCode(code0):netCode());}
/* v4.46 käyttäjä: isäntä arpoo uuden koodin. Vanha huone irrotetaan yhteyspalvelimesta (peer.disconnect: vanhalla koodilla ei enää löydy),
   mutta sen yhteydet pelaajiin jäävät auki – kukaan ei putoa pelistä. Vanhat suljetaan netStopissa. */
function netNewCode(cb){if(NET.mode!=='host'||NET.busy)return cb&&cb(false,'');NET.busy=true;netStatus('Vaihdetaan koodia…');
  netHostPeer('',(pr,code)=>{NET.busy=false;if(NET.mode!=='host'){try{pr.destroy();}catch(e){}return cb&&cb(false,'');}
    const o=NET.peer;if(o){NET.old.push(o);try{o.disconnect();}catch(e){}}NET.peer=pr;NET.code=code;NET.tmpCode=false;netWorldCodeSet(code);netSess();   /* v4.49 pysyvästi maailmalle */for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'code',c:code});   /* pelissä olevat palaavat uudella koodilla (DEV-lataus, KORJAUKSET 209) */netStatus('');msg(`Uusi koodi: ${code}`,'loot');
    if(typeof netMenuRender==='function')netMenuRender();if(cb)cb(true);},err=>{NET.busy=false;netStatus(err);if(cb)cb(false,err);});}
/* v4.46 käyttäjä: lukko – uudet pelaajat eivät pääse liittymään (jo pelissä olevat jatkavat; kesken liittymisen olevat pääsevät lipulla NET.tickets) */
function netLock(on){if(NET.mode!=='host')return;NET.locked=!!on;netSess();msg(on?'Peli lukittu – uudet pelaajat eivät pääse mukaan.':'Lukko avattu – kaverit voivat liittyä koodilla.','loot');
  if(typeof netMenuRender==='function')netMenuRender();}
function netHostConn(c){
  if(c.label==='u'){c.on('open',()=>NET.uc.set(c.peer,c));c.on('data',d=>{d=netBig(c,d);if(d)netHostData(c.peer,d,c);});c.on('close',()=>{if(NET.uc.get(c.peer)===c)NET.uc.delete(c.peer);});return;}
  c.on('data',d=>{d=netBig(c,d);if(d)netHostData(c.peer,d,c);});c.on('close',()=>netHostDrop(c.peer,'left'));c.on('error',()=>netHostDrop(c.peer,'lost'));}
/* v4.80 paikan on oltava kolme lukua maailman sisällä (ulottuvuudet x ≤ 1 700): NaN läpäisisi etäisyysrajat, valtava luku jumittaisi olentojen laskennan */
const NET_POS_MAX=3000,netPosOk=s=>nwFin(s[0],s[1],s[2])&&Math.abs(s[0])<NET_POS_MAX&&Math.abs(s[1])<NET_POS_MAX&&Math.abs(s[2])<NET_POS_MAX;
/* v4.80 viestin kenttä voi olla mikä tahansa teksti: ITEMS['constructor'] palauttaisi JavaScriptin oman funktion ja läpäisisi tarkistuksen `if(!ITEMS[id])`.
   Ilman prototyyppiä tuntematon nimi on aina undefined (KORJAUKSET 326, testi tools/kriittinen.mjs verkko/vieras). */
function netDictSafe(){for(const o of [ITEMS,PIECES,MOBDEF,REALMS,NODE,WEATHERS,LOC,NW_FLM,NW_CL])Object.setPrototypeOf(o,null);}
function netHostData(pid,d,c){if(!d||typeof d!=='object'||NET.mode!=='host')return;const g=NET.conns.get(pid);if(g){g.last=Math.max(g.last,performance.now());if(g.aw&&g.aw.sil&&d.t!=='aw'&&typeof nawOff==='function')nawOff(g);}   /* v4.62 hiljaisuuden jälkeen viesti = palasi (netcoop.js) */   /* v4.50 ei lyhennä latauksen armonaikaa (KORJAUKSET 210) */
  if(d.t==='bz'){if(g&&g.joined){netBusyIn(g,d);const T=typeof NMOB!=='undefined'&&NMOB.tg.get(pid);if(T&&d.p)T.spawnProt=1;}return;}   /* v4.79 vieras lataa */
  if(d.t==='p'){if(g&&g.joined&&Array.isArray(d.s)&&netPosOk(d.s)){   /* v4.80 vajaa paikka ohitetaan: NaN-etäisyys läpäisisi kaikki isännän etäisyysrajat (KORJAUKSET 326) */
    netBusyState(g);if(typeof nawStateIn==='function'&&!nawStateIn(g,d.s))return;   /* v4.62 poissa: hahmo paikallaan */g.s=d.s;if(typeof npState==='function')npState(pid,d.s,g.name);if(typeof nmProxy==='function')nmProxy(pid,d.s);   /* v4.48 olentojen kohde */if(performance.now()-NET.lastOut>NET_KEEP*1000)netHostSend();}return;}   /* v4.45 isännän välilehti taustalla: vastataan saapuviin */
  if(d.t==='hello'){
    if(String(d.ver)!==netVer()){netSend(c,{t:'deny',why:'ver',hv:netVer()});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}
    const n=[...NET.conns.values()].filter(x=>x.joined||x.id!==pid).length;if(!g&&n>=NET_MAX-1){netSend(c,{t:'deny',why:'full',max:NET_MAX});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}
    const now=performance.now();for(const [k,t] of NET.tickets)if(t<now)NET.tickets.delete(k);
    const tk=d.resume&&typeof d.tk==='string'&&NET.tickets.has(d.tk);if(tk)NET.tickets.delete(d.tk);
    const uid0=typeof ncUidClean==='function'?ncUidClean(d.uid):'';if(typeof lkHello==='function')lkHello(d,pid,uid0);   /* v4.65 nimetön liittyjä: vapaa arvottu nimi tai isännän muistama oma */const nm0=netCleanName(d.name)||'Vieras';
    if(typeof ncDupUid==='function'&&ncDupUid(uid0)){netSend(c,{t:'deny',why:'dup'});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}   /* v4.53 hahmo siirtyi toiselle laitteelle, joka on pelissä */
    if(typeof ncoBanned==='function'&&ncoBanned(uid0,nm0)){netSend(c,{t:'deny',why:'kick'});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}   /* v4.54 isäntä poisti pelaajan (netcoop.js) */
    const tcu=d.tc&&typeof nchrTcFind==='function'?nchrTcFind(d.tc):'',den=w=>{netSend(c,{t:'deny',why:w});setTimeout(()=>{try{c.close();}catch(e){}},400);};   /* v4.61 siirtokoodi toiselta laitteelta (netchar.js) */
    if(d.tc&&!tcu){den('tc');return;}if(tcu&&tcu!==uid0&&ncConnUid(tcu)){den('tcon');return;}
    if(uid0)for(const o of [...NET.conns.values()])if(o.uid===uid0&&o.id!==pid&&o.joined)netHostDrop(o.id,'lost');   /* v4.53 sama pelaaja palaa ennen kuin katkos huomattiin */
    {const nn=nm0.toLowerCase();if(nn===String(NET.name||'').toLowerCase()||[...NET.conns.values()].some(o=>o.joined&&o.id!==pid&&o.uid!==uid0&&String(o.name).toLowerCase()===nn)){den('name');return;}}   /* v4.61 sama nimi ei kahdella pelaajalla yhtä aikaa */
    if(NET.locked&&!tk&&!tcu&&!(typeof ncKeepHas==='function'&&ncKeepHas(uid0))){netSend(c,{t:'deny',why:'lock'});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}   /* v4.46 lukko: vain lipulla (liittyminen alkoi ennen lukitusta) */
    const name=netCleanName(d.name)||'Vieras';NET.conns.set(pid,{id:pid,r:c,name,uid:typeof ncUidClean==='function'?ncUidClean(d.uid):'',last:now,joined:false,s:null,lk:typeof lkClean==='function'?lkClean(d.lk):null});
    if(d.resume&&tcu&&uid0&&typeof nchrMove==='function'&&nchrMove(tcu,uid0)){NET.conns.get(pid).tcMv=1;chatAdd('',`${name} jatkaa hahmoaan toisella laitteella.`,true);}   /* v4.61 hahmo siirtyy uudelle laitteelle */   /* v4.51 uid = pelaajan pysyvä tunniste (hautakasan omistaja, netchar.js) */
    const nt=netCode()+netCode();NET.tickets.set(nt,now+NET_TICKET_T*1000);   /* v4.49 lippu myös palaavalle (DEV-lataus lukitussa pelissä) */
    netSend(c,{t:'welcome',id:pid,host:NET.name,hostId:NET.id,mapId:MAP_ID,seed:SEED,ver:netVer(),tk:nt,nm:name,dev:typeof NDEV!=='undefined'&&NDEV.all?1:0});
    if(d.resume)netHostJoin(pid);return;}
  if(d.t==='pq'&&g&&g.joined){netPauseAskShow(g);return;}   /* v4.58 taukopyyntö */
  if(d.t==='chat'&&g&&g.joined){const m=chatClean(d.m),t=performance.now()/1000;if(!m||t-(g.chatT||-9)<CHAT_GAP)return;g.chatT=t;if(!(typeof ncoMuted==='function'&&ncoMuted(pid)))chatAdd(g.name,m);   /* v4.45 chat isännän kautta */
    for(const o of NET.conns.values())if(o.joined&&o.id!==pid)netSend(o.r,{t:'chat',id:pid,n:g.name,m});return;}
  if(d.t==='name'&&g&&g.joined){const n=netCleanName(d.n),t=performance.now()/1000;if(!n||n===g.name||t-(g.nameT||-9)<2)return;
    {const nn=n.toLowerCase();if(nn===String(NET.name||'').toLowerCase()||[...NET.conns.values()].some(o=>o.joined&&o.id!==pid&&String(o.name).toLowerCase()===nn)){netSend(g.r,{t:'name',id:pid,n:g.name,x:1});return;}}   /* v4.61 nimi varattu → takaisin */g.nameT=t;netNameSet(pid,g.name,n);g.name=n;return;}   /* v4.46 nimen vaihto kesken pelin */
  if(d.t==='bye'){netHostDrop(pid,'left');return;}
  if(d.t==='rdy'){if(g&&g.joined)g.last=performance.now();return;}   /* v4.72 vieraan maailma latautunut → tavallinen katkosvahti (KORJAUKSET 282) */
  if(d.t==='look'){if(g&&g.joined&&typeof lkData==='function')lkData(g,d);return;}   /* v4.65 pelaaja vaihtoi ulkonäköä */
  if(g&&g.joined&&typeof netPvpData==='function'&&netPvpData(pid,d))return;   /* v4.50 PvP ja tehosteet (netpvp.js) */
  if(g&&g.joined&&typeof netDevData==='function'&&netDevData(pid,d))return;   /* v4.49 vieraan DEV-pyynnöt (netdev.js) */
  if(g&&g.joined&&typeof netCharData==='function'&&netCharData(pid,d))return;
  if(g&&g.joined&&typeof netDunData==='function'&&netDunData(pid,d))return;
  if(g&&g.joined&&typeof netCoopData==='function'&&netCoopData(pid,d))return;   /* v4.54 vaihe 7: viive (netcoop.js) */
  if(g&&g.joined&&typeof netEndData==='function'&&netEndData(pid,d))return;   /* v4.53 vaihe 6: uni, kierros (netend.js) */   /* v4.52 portti, alttari, Kalmanpesä (netdun.js) */   /* v4.51 taso, varusteet, hautakasat (netchar.js) */
  if(g&&g.joined){if(typeof netMobData==='function'&&netMobData(pid,d))return;if(typeof netWorldData==='function'){NET.rx=(NET.rx|0)+1;try{netWorldData(pid,d);}finally{NET.rx--;}}}}   /* v4.48 olennot ja taistelu (netmobs.js) */   /* v4.47 vaihe 2: maailman pyynnöt (networld.js) */
function netHostJoin(pid){const g=NET.conns.get(pid);if(!g)return;
  const nw=typeof netWorldSnap==='function'?netWorldSnap():null;   /* v4.47 ensin muutokset muille, sitten tunnisteet (networld.js) */
  const kp=typeof ncKeepTake==='function'?ncKeepTake(g):null;   /* v4.53 palaava pelaaja: hahmo ja arvoesineet isännän pidosta (netchar.js) */
  if(typeof ncHostPrep==='function')ncHostPrep();   /* v4.51 maailman pysyvä tunniste flags.wid ja hautakasojen tunnisteet ennen tilannekuvaa (netchar.js) */
  const s=serialize();delete s.nchr;   /* v4.61 muiden hahmot vain isännällä */s.inv=[];s.vdrops=[];s.netw=nw;if(typeof ncSnap==='function')ncSnap(s);if(kp)s.nch=kp;   /* vieraan oma reppu tulee vaiheessa 4: nyt tyhjä (ei kopioita isännän tavaroista); maassa olevat esineet tulevat netw:ssä */
  const str=JSON.stringify(s),n=Math.max(1,Math.ceil(str.length/NET_SNAP_CH));netSend(g.r,{t:'snap0',n,len:str.length});
  for(let i=0;i<n;i++)netSend(g.r,{t:'snapc',i,s:str.slice(i*NET_SNAP_CH,(i+1)*NET_SNAP_CH)});
  if(NET.pz)netSend(g.r,{t:'pause',on:1});
  g.joined=true;g.last=performance.now()+NET_LOAD_GRACE*1000;NET.names.set(pid,g.name);if(typeof lkJoin==='function')lkJoin(g);   /* v4.65 ulkonäkö ja vapaa väri */if(typeof nbHpNow==='function')nbHpNow();   /* vieraan maailman lataus voi kestää: ei katkosta latauksen aikana */
  netSend(g.r,{t:'list',l:[...NET.names.entries()]});if(typeof ncPis==='function')ncPis(g.r);if(typeof nchrBkSend==='function')nchrBkSend(pid);if(typeof nawJoin==='function')nawJoin(pid);   /* v4.62 poissaolon tulos odottanut paluuta */   /* v4.61 varmuuskopio-oikeus */   /* v4.51 tasot ja varusteet (netchar.js) */
  for(const o of NET.conns.values())if(o.id!==pid&&o.joined)netSend(o.r,{t:'join',id:pid,name:g.name});if(typeof lkSend==='function')lkSend();
  if(typeof worldGuestSeen==='function')worldGuestSeen(g.name);   /* v4.49 reilun pelin tupla-varmistus (save.js fairGate) */
  msgA(`${g.name} liittyi peliin.`,'loot',{bg:1,ttl:1e9});chatAdd('',`${g.name} liittyi peliin.`,true);if(typeof netMenuRender==='function')netMenuRender();}
function netHostDrop(pid,why){const g=NET.conns.get(pid);if(!g)return;if(g.awDrop)why='away';   /* v4.63 vieraan vastaus-bye ehtii ennen omaa katkaisua */NET.conns.delete(pid);const u=NET.uc.get(pid);NET.uc.delete(pid);
  try{g.r.close();}catch(e){}try{if(u)u.close();}catch(e){}
  if(g.joined&&typeof netFishFall==='function')netFishFall(g);   /* v4.63 koukun kala maahan */if(typeof npRemove==='function')npRemove(pid);NET.names.delete(pid);if(typeof lkGone==='function')lkGone(pid);if(typeof nawGone==='function')nawGone(g);if(typeof ncGone==='function')ncGone(pid,g);   /* v4.51 isäntä tallentaa maailman vieraan lähtiessä */if(typeof nwPlayerGone==='function')nwPlayerGone(pid);if(typeof nmPlayerGone==='function')nmPlayerGone(pid);   /* v4.47 varaukset vapaiksi */
  if(g.joined){for(const o of NET.conns.values())if(o.joined)netSend(o.r,{t:'leave',id:pid});const t=why==='lost'?`Yhteys pelaajaan ${g.name} katkesi.`:why==='away'?`${g.name} oli poissa yli 20 s – yhteys katkaistiin.`:`${g.name} poistui pelistä.`;msgA(t,'',{bg:1,ttl:1e9});chatAdd('',t,true);}
  if(typeof netMenuRender==='function')netMenuRender();}
function netHostTick(dt,now){
  if(curList!==NET.list||curSlot!==NET.slot){netStop('Moninpeli suljettiin: isäntä vaihtoi maailmaa.','world');return;}
  const pz=netHostPaused();if(pz!==NET.pz){NET.pz=pz;for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'pause',on:pz?1:0});}
  NET.sendT-=dt;if(NET.sendT>0)return;NET.sendT=1/NET_HZ;netHostSend();}
/* v4.46 käyttäjä: TAUKO MONINPELISSÄ. Vain isäntä pysäyttää pelin, ja se pysähtyy kaikilla (Tauko-tila valikossa; Käynnissä-tila ei pysäytä).
   Vieraan valikko ei pysäytä mitään: vieraalla aina Käynnissä-tila (pauseRun, palautetaan poistuessa) – ilmaan hypätty ei jää leijumaan. */
function netHostPaused(){return state==='paused'&&!pauseRun;}
function netFrozen(){return NET.mode==='guest'&&NET.hostPause;}
function netPauseSet(on){on=!!on;if(on===NET.hostPause)return;NET.hostPause=on;let e=$('#netPause');
  if(!e&&on){e=document.createElement('div');e.id='netPause';e.textContent='Isäntä pitää taukoa – peli on pysähdyksissä';const h=$('#hud');(h||document.body).appendChild(e);}
  if(e)e.hidden=!on;if(on&&typeof keysClear==='function')keysClear();msg(on?'Isäntä pysäytti pelin.':'Peli jatkuu.',on?'warn':'loot');}
/* v4.58 käyttäjä: TAUKOPYYNTÖ. Vieraan "Pyydä taukoa" → {t:'pq'} → isännälle ilmoitus (#pqAsk: Pidä tauko / Ei nyt, chat-rivi, ääni);
   vieraan napissa tila (lähetetty / isäntä piti tauon), kieltäytyminen {t:'pqn'}. Uusi pyyntö aikaisintaan NET_PQ_GAP s:n päästä. */
const NET_PQ_GAP=15,NET_PQ_SHOW=15;
function netPauseAskState(){if(NET.mode!=='guest')return '';if(NET.hostPause)return 'held';return performance.now()/1000-(NET.pqT??-1e9)<NET_PQ_GAP?'sent':'';}
function netPauseAsk(){if(NET.mode!=='guest'||NET.hostPause||netPauseAskState())return;NET.pqT=performance.now()/1000;netSend(NET.r,{t:'pq'});
  if(typeof chatAdd==='function')chatAdd('','Pyysit isännältä taukoa.',true);refreshMenu();
  clearTimeout(NET.pqTm);NET.pqTm=setTimeout(()=>{if(typeof refreshMenu==='function')refreshMenu();},NET_PQ_GAP*1000+60);}
function netPauseAskShow(g){const t=performance.now()/1000;if(t-(g.pqT??-1e9)<NET_PQ_GAP-1)return;g.pqT=t;const e=$('#pqAsk');
  if(typeof chatAdd==='function')chatAdd('',`${g.name} pyytää taukoa.`,true);if(typeof chatSnd==='function')chatSnd();if(state==='play')msg(`${g.name} pyytää taukoa.`,'warn');
  if(!e)return;NET.pqWho=g.id;$('#pqAskN').textContent=g.name;if(typeof keyLabel==='function'){$('#pqKy').textContent=keyLabel(BIND.menu);$('#pqKn').textContent=keyLabel(BIND.chat);}e.hidden=false;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');   /* palkki alusta */
  clearTimeout(NET.pqHide);NET.pqHide=setTimeout(netPauseAskHide,NET_PQ_SHOW*1000);}
/* v4.59 käyttäjä: tietokoneella hiiri on lukittu → näppäimet: P (valikkonäppäin) = Pidä tauko, Enter (chat) = Ei nyt; ohje ilmoituksessa (.pqK) */
function netPauseAskKey(c){const e=$('#pqAsk');if(NET.mode!=='host'||!e||e.hidden)return false;netPauseAskAnswer(c===BIND.menu);return true;}
function netPauseAskHide(){const e=$('#pqAsk');if(e)e.hidden=true;clearTimeout(NET.pqHide);NET.pqWho='';}
function netPauseAskAnswer(yes){const id=NET.pqWho;netPauseAskHide();if(NET.mode!=='host')return;
  if(yes){if(state==='play'||state==='ui'){if(openPanel)closePanels(false);pauseGame();if(typeof releaseLock==='function')releaseLock();}pauseRun=false;refreshMenu();msg('Peli pysäytetty kaikilta.','loot');}
  else{const g=NET.conns.get(id);if(g&&g.joined)netSend(g.r,{t:'pqn'});}}
function netRunForce(on){if(on){if(NET.prOld===null){NET.prOld=pauseRun;pauseRun=true;}}else if(NET.prOld!==null){pauseRun=NET.prOld;NET.prOld=null;}if(typeof refreshMenu==='function')refreshMenu();}
function netHostSend(){const now=performance.now(),l=[[NET.id,...netMyState()]];for(const g of NET.conns.values())if(g.joined&&g.s)l.push([g.id,...g.s]);
  if(netSame(l,now))return;NET.lastOut=now;for(const g of NET.conns.values())if(g.joined)netSend(NET.uc.get(g.id)||g.r,{t:'ps',l});}
/* v4.47 ei turhia viestejä: sama tila kuin viimeksi → lähetetään vasta NET_IDLE_T s kuluttua */
function netSame(o,now){const s=JSON.stringify(o);if(s===NET.lastS&&now-NET.lastOut<NET_IDLE_T*1000)return true;NET.lastS=s;return false;}

/* ---------------- VIERAS ---------------- */
/* 1. vaihe: tarkistetaan koodi ja versio, sitten uudelleenlataus isännän kartalla ja seedillä */
/* v4.49 vieras: isännän uusi koodi talteen – uudelleenlataus (DEV-lupa) liittyy sillä (KORJAUKSET 209) */
function netGuestCode(c){c=String(c||'');if(c.length!==NET_CODE_N||[...c].some(ch=>!NET_CODE_CH.includes(ch)))return false;NET.code=c;
  try{const j=netJoinInfo();if(j.code){j.code=c;sessionStorage.setItem('hmo_netjoin',JSON.stringify(j));}}catch(e){}return true;}
function netJoinInfo(){try{return JSON.parse(sessionStorage.getItem('hmo_netjoin')||'null')||{};}catch(e){return {};}}
function netJoin(code,cb,tc){code=netCleanCode(code);NET.tcIn=netCleanCode(tc||'');   /* v4.61 siirtokoodi */if(code.length!==NET_CODE_N)return cb&&cb(false,`Koodissa on ${NET_CODE_N} merkkiä.`);if(NET.busy||NET.mode!=='off')return cb&&cb(false,'Moninpeli on jo käynnissä.');
  NET.busy=true;NET.ending=false;netStatus('Yhdistetään…');try{localStorage.setItem('hmo_netlast',code);}catch(e){}   /* v4.46 viimeksi syötetty koodi muistiin */
  netConnect(code,0,(ok,info)=>{NET.busy=false;if(!ok){netStatus('');return cb&&cb(false,info);}
    try{sessionStorage.setItem('hmo_netjoin',JSON.stringify({code,mapId:info.mapId|0,seed:info.seed|0,host:info.host||'',tk:String(info.tk||''),tc:NET.tcIn||''}));sessionStorage.setItem('hmo_pending','net');sessionStorage.setItem('hmo_devg',info.dev?'1':'');   /* v4.49 DEV isännän luvalla */}catch(e){return cb&&cb(false,'Selaimen tallennus ei ole käytössä.');}
    netStatus('Ladataan isännän maailma…');if(cb)cb(true);
    setTimeout(()=>{if(typeof reloading!=='undefined')reloading=true;try{if(NET.peer)NET.peer.destroy();}catch(e){}location.reload();},200);});}
/* yhteys isäntään; resume=1 → isäntä lähettää tilannekuvan ja jatkaa yhteyttä */
function netConnect(code,resume,cb){let fin=false;const done=(ok,info)=>{if(fin)return;fin=true;clearTimeout(NET.joinTm);if(!ok){try{if(NET.peer)NET.peer.destroy();}catch(e){}NET.peer=null;NET.mode='off';}cb(ok,info);};
  netLib(ok=>{if(!ok)return done(false,'Moninpelin kirjasto ei latautunut.');
    let pr;try{pr=new window.Peer(netOpts());}catch(e){return done(false,netErrTxt(e));}NET.peer=pr;NET.joinTm=setTimeout(()=>done(false,'Yhteys ei auennut – kokeilkaa samaa wifiä tai toista verkkoa.'),NET_JOIN_TO);
    pr.on('error',e=>{if(!fin)done(false,netErrTxt(e,code));else if(NET.mode==='guest'&&e&&(e.type==='peer-unavailable'))netGuestEnd('Isännän peli sulkeutui.');});
    pr.on('open',id=>{NET.id=id;const c=pr.connect(NET_PFX+code,{label:'r',serialization:'json',reliable:true});NET.r=c;
      c.on('open',()=>netSend(c,{t:'hello',ver:netVer(),name:netMyName(),lk:typeof lkMine==='function'?lkMine():0,resume,tk:resume?netJoinInfo().tk||'':'',uid:typeof ncUid==='function'?ncUid():'',tc:resume?netJoinInfo().tc||'':NET.tcIn||''}));
      c.on('data',d=>{if(!d||typeof d!=='object')return;NET.lastIn=performance.now();d=netBig(c,d);if(!d)return;
        if(d.t==='deny'){if(d.why==='ver')return done(false,`Eri versio: isännällä ${d.hv}, sinulla ${netVer()}. Päivittäkää sivu molemmat.`);if(d.why==='full')return done(false,`Peli on täynnä (enintään ${d.max} pelaajaa).`);if(d.why==='kick')return done(false,'Isäntä on poistanut sinut tästä pelistä.');if(d.why==='lock')return done(false,'Peli on lukittu – isäntä ei ota nyt uusia pelaajia.');if(d.why==='dup')return done(false,'Hahmosi on jo pelissä toisella laitteella.');if(d.why==='tc')return done(false,'Siirtokoodi ei kelpaa tai on vanhentunut – pyydä uusi isännältä.');if(d.why==='tcon')return done(false,'Hahmo on vielä pelissä toisella laitteella – poistu siellä ensin.');if(d.why==='name')return done(false,'Samanniminen pelaaja on jo pelissä – vaihda nimeäsi.');return done(false,'Isäntä ei hyväksynyt liittymistä.');}
        if(d.t==='welcome'){if(!resume){done(true,d);try{c.close();}catch(e){}return;}Object.assign(NET,{mode:'guest',rdy:false,code,hostId:d.hostId,hostName:netCleanName(d.host)||'Isäntä',name:netCleanName(d.nm)||netMyName()});NET.devTk=String(d.tk||'');if(typeof netDevApply==='function'&&!!d.dev!==!!DEV)setTimeout(()=>netDevApply(d.dev,NET.devTk),0);   /* isäntä vaihtoi DEV-tilaa latauksen aikana */
          NET.names.set(d.hostId,NET.hostName);NET.names.set(NET.id,NET.name);netRunForce(true);const u=pr.connect(NET_PFX+code,{label:'u',serialization:'json',reliable:false});u.on('open',()=>{NET.u=u;});u.on('data',x=>{x=netBig(u,x);if(x)netGuestData(x);});return;}
        if(resume&&!fin&&d.t==='snapc'&&NET.snap){NET.snap.p[d.i]=d.s;if(++NET.snap.got>=NET.snap.n){let s=null;try{s=JSON.parse(NET.snap.p.join(''));}catch(e){}NET.snap=null;if(!s)return done(false,'Maailman lataus epäonnistui.');done(true,s);}return;}
        netGuestData(d);});
      c.on('close',()=>{if(!fin)done(false,'Isäntä sulki yhteyden.');else if(NET.mode==='guest')netGuestEnd('Isäntä lopetti pelin.');});});});}
function netGuestData(d){if(!d||typeof d!=='object')return;NET.lastIn=performance.now();
  if(NET.mode==='guest'&&typeof netWorldDataG==='function'){NET.rx=(NET.rx|0)+1;let r;try{r=netWorldDataG(d);}finally{NET.rx--;}if(r)return;}   /* v4.59 NET.rx: maailman toiston äänet eivät kaiu takaisin (netpvp.js netSndOut) */   /* v4.47 vaihe 2: yhteinen maailma */
  if(NET.mode==='guest'&&typeof netMobDataG==='function'&&netMobDataG(d))return;   /* v4.48 vaihe 3: olennot */
  if(NET.mode==='guest'&&typeof netPvpDataG==='function'&&netPvpDataG(d))return;   /* v4.50 PvP ja tehosteet */
  if(NET.mode==='guest'&&typeof netCharDataG==='function'&&netCharDataG(d))return;
  if(NET.mode==='guest'&&typeof netDunDataG==='function'&&netDunDataG(d))return;
  if(NET.mode==='guest'&&typeof netCoopDataG==='function'&&netCoopDataG(d))return;   /* v4.54 vaihe 7: viive, PvP-asetus, potkaisu (netcoop.js) */
  if(NET.mode==='guest'&&typeof netEndDataG==='function'&&netEndDataG(d))return;   /* v4.53 vaihe 6: uni, loppujakso, kierros (netend.js) */   /* v4.52 luolasto ja ulottuvuudet (netdun.js) */   /* v4.51 pelaajakohtainen tila: tasot, varusteet, hautakasat (netchar.js) */
  if(d.t==='bz'){netBusyIn(NET,d);return;}   /* v4.79 isäntä lataa */
  if(d.t==='look'){if(typeof lkDataG==='function')lkDataG(d);return;}   /* v4.65 kaikkien ulkonäkö */
  if(d.t==='snap0'){NET.snap={n:d.n,got:0,p:new Array(d.n)};return;}
  if(d.t==='ps'&&Array.isArray(d.l)){if(NET.mode!=='guest')return;if(started&&performance.now()-NET.lastOut>NET_KEEP*1000)netGuestSend();   /* v4.45 vieraan välilehti taustalla */for(const e of d.l)if(Array.isArray(e)&&e[0]!==NET.id&&typeof npState==='function')npState(e[0],e.slice(1),NET.names.get(e[0])||'');return;}
  if(d.t==='list'&&Array.isArray(d.l)){for(const [id,n] of d.l.filter(Array.isArray))if(typeof id==='string'&&id!==NET.id)NET.names.set(id,netCleanName(n));return;}
  if(d.t==='join'){NET.names.set(d.id,netCleanName(d.name));if(NET.mode==='guest'){msgA(`${netCleanName(d.name)} liittyi peliin.`,'loot',{bg:1,ttl:1e9});chatAdd('',`${netCleanName(d.name)} liittyi peliin.`,true);}return;}
  if(d.t==='chat'){if(NET.mode==='guest'&&!(typeof ncoMuted==='function'&&ncoMuted(d.id)))chatAdd(NET.names.get(d.id)||d.n,d.m);return;}   /* v4.57 mykistys */
  if(d.t==='leave'){const n=NET.names.get(d.id);NET.names.delete(d.id);if(typeof lkGone==='function')lkGone(d.id);if(typeof npRemove==='function')npRemove(d.id);if(n&&NET.mode==='guest'){msgA(`${n} poistui pelistä.`,'',{bg:1,ttl:1e9});chatAdd('',`${n} poistui pelistä.`,true);}return;}
  if(d.t==='name'){const n=netCleanName(d.n);if(!n)return;if(d.x&&d.id===NET.id)msg('Samanniminen pelaaja on jo pelissä – nimeäsi ei vaihdettu.','warn');const me=d.id===NET.id,o=me?NET.name:NET.names.get(d.id)||'';if(d.id===NET.hostId)NET.hostName=n;if(me)NET.name=n;NET.names.set(d.id,n);
    if(NET.mode==='guest'&&o&&o!==n)chatAdd('',`${o} on nyt ${n}.`,true);if(typeof netMenuRender==='function')netMenuRender();return;}
  if(d.t==='pause'){if(NET.mode==='guest'){netPauseSet(d.on);if(d.on)NET.pqT=-1e9;if(typeof refreshMenu==='function')refreshMenu();}return;}
  if(d.t==='pqn'){if(NET.mode==='guest'){NET.pqT=-1e9;msg('Isäntä ei voi pitää taukoa juuri nyt.','warn');if(typeof chatAdd==='function')chatAdd('','Isäntä ei voi pitää taukoa juuri nyt.',true);if(typeof refreshMenu==='function')refreshMenu();}return;}   /* v4.58 */
  if(d.t==='code'){if(NET.mode==='guest')netGuestCode(d.c);return;}   /* v4.49 isäntä vaihtoi koodin */
  if(d.t==='dev'){if(typeof netDevApply==='function')netDevApply(d.on,d.tk);return;}   /* v4.49 isäntä antoi/otti DEV-tilan (netdev.js) */
  if(d.t==='bye'&&NET.mode==='guest')netGuestEnd(NET_BYE[d.why]||'Isäntä lopetti pelin.');}
/* 2. vaihe (uudelleenlatauksen jälkeen, main.js hmo_pending 'net'): yhteys, tilannekuva ja peliin */
function netGuestResume(){let j=null;try{j=JSON.parse(sessionStorage.getItem('hmo_netjoin')||'null');}catch(e){}if(!j||!j.code)return false;
  if(typeof ldShowOnce==='function')ldShowOnce('Yhdistetään isäntään…');else if(window.__ldShow)window.__ldShow('Yhdistetään isäntään…');if(window.__ldSet)window.__ldSet(window.__ldNet?.35:.1);
  netConnect(j.code,1,(ok,s)=>{if(!ok){netGuestEnd(s);return;}
    if(j.tc){try{delete j.tc;sessionStorage.setItem('hmo_netjoin',JSON.stringify(j));}catch(e){}NET.tcIn='';}   /* v4.61 siirtokoodi käytetty: ei uudelleen (DEV-lataus) */
    setCurSlot(-1);s.inv=[];if(typeof NETW!=='undefined'){netWorldReset();NETW.snap=s.netw||{};NETW.ready=false;}   /* v4.47 maailman tunnisteet ladataan, kun peli on käynnissä (networld.js) */
    {const cr=typeof netCarryTake==='function'?netCarryTake():null,ch=typeof ncJoinApply==='function'?ncJoinApply(s):null;if(cr){   /* v4.51 oma tallennettu hahmo tai uusi aloituspisteessä (netchar.js) */s.P=Object.assign({},s.P,cr.P);if(Array.isArray(cr.inv))s.inv=cr.inv;if(Array.isArray(cr.cam))s.cam=cr.cam;}   /* v4.49 DEV-lataus: oma tila säilyy */
    else if(ch===null&&s.P&&isFinite(s.P.x)){const a=Math.random()*TAU;s.P.x+=Math.cos(a)*1.4;s.P.z+=Math.sin(a)*1.4;if(!s.P.inDun)s.P.y=Math.max(s.P.y,terrainH(s.P.x,s.P.z));}}   /* ei isännän sisään */
    saveLoad(s,`Liityit peliin: ${NET.hostName}`);chatAdd('',`Liityit pelaajan ${NET.hostName} peliin.`,true);NET.lastIn=performance.now();netStatus('');chatTipLater();});
  return true;}
/* v4.46 käyttäjä: vieras palaa päävalikkoon ILMAN sivun uudelleenlatausta (ennen latautui koko sivu → puhelimessa "napauta pelataksesi").
   Peli jäätyy ja häipyy mustaan, valikko ilman avointa maailmaa + ilmoitus syystä (netmenu.js nmLeave). Muistissa on yhä isännän maailma →
   NET.dirty: seuraava maailman avaus lataa sivun (main.js netDirty). own = pelaaja poistui itse (ei "Yhteys katkesi" -ilmoitusta). */
function netGuestEnd(why,own,quiet){if(NET.ending)return;if(typeof ncSave==='function')ncSave(true);   /* v4.53 true = varmuuskopio myös isännälle */
  NET.reCode=own?'':NET.code||netJoinInfo().code||'';   /* v4.53 Yhdistä uudelleen (netmenu.js) */if(typeof netEndAbort==='function')netEndAbort();   /* v4.51 hahmo talteen ennen lähtöä (kirjanpidon sääntö) */NET.ending=true;try{sessionStorage.removeItem('hmo_netjoin');sessionStorage.removeItem('hmo_pending');sessionStorage.removeItem('hmo_devg');sessionStorage.removeItem('hmo_netcarry');}catch(e){}
  netSend(NET.r,{t:'bye'});clearTimeout(NET.joinTm);const pr=NET.peer;setTimeout(()=>{try{if(pr)pr.destroy();}catch(e){}},300);
  Object.assign(NET,{mode:'off',peer:null,r:null,u:null,code:'',hostId:'',hostName:'',snap:null,busy:false,dirty:true});NET.names.clear();
  if(typeof npClear==='function')npClear();if(typeof chatReset==='function')chatReset();if(typeof netWorldReset==='function')netWorldReset();if(typeof ncReset==='function')ncReset();NET.hostPause=false;{const e=$('#netPause');if(e)e.hidden=true;}netRunForce(false);
  if(quiet){NET.ending=false;return;}   /* v4.91 uuden maailman alkuvideo (introvid.js ivWorld): ei paluuta päävalikkoon, seuraava maailma latautuu puhtaalta pöydältä (NET.dirty) */
  if(typeof nmLeave==='function')nmLeave(why,own);else NET.ending=false;}
function netGuestTick(dt,now){
  NET.sendT-=dt;if(NET.sendT>0||!started)return;NET.sendT=1/NET_HZ;if(!NET.rdy&&!(typeof ldActive==='function'&&ldActive())){NET.rdy=true;netSend(NET.r,{t:'rdy'});}netGuestSend();}
function netGuestSend(){const now=performance.now(),st=netMyState();if(netSame(st,now))return;NET.lastOut=now;netSend(NET.u&&NET.u.open?NET.u:NET.r,{t:'p',s:st});}
/* v4.45 chat: oma viesti näkyy heti, isäntä välittää muille (netchat.js) */
function netChatSend(m){m=chatClean(m);if(!m)return;if(NET.mode==='host'){chatAdd(NET.name,m);for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'chat',id:NET.id,n:NET.name,m});}
  else if(NET.mode==='guest'){chatAdd(NET.name,m);netSend(NET.r,{t:'chat',m});}}
/* v4.46 käyttäjä: nimen vaihto kesken pelin (Moninpeli-valikon Nimesi-kenttä). Isäntä hyväksyy ja kertoo kaikille {t:'name',id,n}; chatiin rivi. */
function netRename(n){n=netCleanName(n);if(!n||!netOn())return;if(typeof lkPush==='function')lkPush();if(n===NET.name)return;
  if(NET.mode==='host'){const o=NET.name;NET.name=n;netNameSet(NET.id,o,n);netSess();}else{netSend(NET.r,{t:'name',n});}}
function netNameSet(id,o,n){NET.names.set(id,n);for(const g of NET.conns.values())if(g.id===id&&g.uid&&typeof NCHR!=='undefined'&&NCHR[g.uid])NCHR[g.uid].n=n;   /* v4.65 rekisteri muistaa uuden nimen heti */if(id===NET.id)NET.name=n;for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'name',id,n});
  if(o&&o!==n)chatAdd('',`${o} on nyt ${n}.`,true);if(typeof netMenuRender==='function')netMenuRender();}
/* v4.47 vaihe 2: vieras muuttaa maailmaa isännän kautta (networld.js); vaiheen 5 toiminnot estetään tällä */
function netGuestBlock(t){if(NET.mode!=='guest')return false;const n=performance.now();if(n-NET.blkT>2500){NET.blkT=n;msg(t||'Tämä ei vielä toimi vieraana moninpelissä.','warn');}return true;}

/* ---------------- YHTEISET ---------------- */
/* isännän huone säilyy sivun uudelleenlatauksen yli (maailman vaihto toiselle kartalle): sessionStorage hmo_nethost */
function netSess(){try{if(NET.mode==='host')sessionStorage.setItem('hmo_nethost',JSON.stringify({code:NET.code,list:NET.list,slot:NET.slot,locked:NET.locked,dev:typeof NDEV!=='undefined'&&NDEV.all?1:0}));else sessionStorage.removeItem('hmo_nethost');}catch(e){}}
function netStop(why,code){if(NET.mode==='guest'){netGuestEnd(why||'',true);return;}if(NET.mode!=='host')return;netPauseAskHide();
  for(const g of NET.conns.values())netSend(g.r,{t:'bye',why:code||'stop'});const prs=[NET.peer,...NET.old];setTimeout(()=>{for(const pr of prs)try{if(pr)pr.destroy();}catch(e){}},300);
  NET.conns.clear();NET.uc.clear();NET.names.clear();NET.tickets.clear();Object.assign(NET,{mode:'off',peer:null,code:'',id:'',old:[],locked:false});if(typeof ncReset==='function')ncReset();   /* v4.53 katkenneiden pito pois */if(typeof NDEV!=='undefined')NDEV.all=false;if(typeof netWorldReset==='function')netWorldReset();netSess();if(typeof npClear==='function')npClear();if(typeof chatReset==='function')chatReset();
  try{pauseRun=localStorage.getItem('hmo_prun')==='1';}catch(e){}if(typeof refreshMenu==='function')refreshMenu();   /* v4.51 isännän pakotettu Käynnissä-tila pois: oma yksinpelin valinta takaisin */
  if(why)msg(why);if(typeof netMenuRender==='function')netMenuRender();}
/* isäntä: avataan huone, kun moninpelimaailma on käynnissä (myös uudelleenlatauksen jälkeen) */
let netWantHost=null,netWantLock=null;try{const h=JSON.parse(sessionStorage.getItem('hmo_nethost')||'null');if(h&&h.code){netWantHost=h;netWantLock=h;}}catch(e){}
function netHostWhenReady(code){netWantLock=null;netWantHost={code:code||netWorldCode(true)||netCode(),list:'mp',slot:-2};   /* v4.49 maailman pysyvä koodi (curSlot asetettu ennen kutsua); tyhjä koodi ei palautuisi latauksen jälkeen (KORJAUKSET 206) */try{sessionStorage.setItem('hmo_nethost',JSON.stringify(netWantHost));}catch(e){}}
/* v4.79 käyttäjä: ulottuvuuteen astuminen voi jumittaa pelin yli 10 s – ei saa potkia ketään ulos (KORJAUKSET 323). Pitkän latauksen alussa kutsu netBusy(s): muut odottavat sen ajan
   (ei katkosta eikä poissa-tilaa). dim = siirtymä toiseen tilaan: isännän olennot ja pelaajat eivät osu vieraaseen, joka ei vielä näe mitään. Viesti lähtee heti (json), vaikka peli jumittuisi seuraavalla rivillä. */
function netBusy(s,dim){if(NET.mode==='off'||!started)return;const d={t:'bz',s:Math.ceil(clamp(s,1,NET_BUSY_MAX)),p:dim?1:0};if(NET.mode==='guest')netSend(NET.r,d);else for(const g of NET.conns.values())if(g.joined)netSend(g.r,d);}
function netBusyIn(o,d){const n=performance.now();o.bz=n+clamp(+d.s||0,0,NET_BUSY_MAX)*1000;o.bzT=n;o.bzP=!!d.p;}
/* suoja päättyy, kun pelaajan tila taas liikkuu (viestejä ehtii tulla vielä hetki ilmoituksen jälkeen: mustaan häipyminen 0,4 s) */
function netBusyProt(g){return !!(g&&g.bzP&&performance.now()<g.bz);}
function netBusyState(g){if(g.bz&&performance.now()-g.bzT>1500)g.bz=0;}
function netTick(dt){if(NET.mode==='off'&&!netWantHost)return;const now=performance.now(),gap=now-(NET.tickAt||now);NET.tickAt=now;
  if(gap>2000){NET.lastIn=Math.max(NET.lastIn,now);for(const g of NET.conns.values())g.last=Math.max(g.last,now);}   /* v4.45 oma selain jumissa (lataus) tai taustalla: ei katkosta, viestit odottavat jonossa */if(netWantHost&&started&&curList!=='mp'){netWantHost=null;netSess();}
  if(netWantHost&&NET.mode==='off'&&!NET.busy&&started&&state!=='menu'&&curList==='mp'&&curSlot>=0){const w=netWantHost;netWantHost=null;if(w.slot===-2||(w.list===curList&&w.slot===curSlot))netHostStart(null,w.code);else netSess();}
  if(NET.mode==='host')netHostTick(dt,now);else if(NET.mode==='guest')netGuestTick(dt,now);
  if(NET.mode!=='off'&&typeof netWorldTick==='function')netWorldTick(Math.min(dt,1));   /* v4.47 yhteinen maailma */
  if(NET.mode!=='off'&&typeof netMobsTick==='function')netMobsTick(Math.min(dt,1));   /* v4.48 olennot (netmobs.js) */
  if(typeof netPvpTick==='function')netPvpTick();   /* v4.50 PvP-suoja ja tehostejono (netpvp.js) */
  if(NET.mode!=='off'&&typeof ncTick==='function')ncTick(Math.min(dt,1));
  if(typeof netCoopTick==='function')netCoopTick(Math.min(dt,1));   /* v4.54 vaihe 7 (netcoop.js) */
  if(typeof netEndTick==='function')netEndTick(Math.min(dt,1));   /* v4.53 vaihe 6 (netend.js) */   /* v4.51 hahmon tallennus, taso ja varusteet (netchar.js) */
  if(typeof npTick==='function')npTick(dt,now);if(typeof chatTick==='function')chatTick();}
addEventListener('pagehide',()=>{if(NET.mode==='guest')netSend(NET.r,{t:'bye'});else if(NET.mode==='host')for(const g of NET.conns.values())netSend(g.r,{t:'bye',why:'quit'});});
/* v4.45 KORJAUKSET 197: taustalla olevassa välilehdessä selain pysäyttää ruutupäivityksen (requestAnimationFrame) → ilman tätä viestit loppuivat ja toinen
   pelaaja katkesi 10 s:ssa. Ajastin pitää yhteyden yllä (selain ajaa sitä taustallakin vähintään kerran sekunnissa); saapuviin vastataan lisäksi heti (yllä). */
setInterval(()=>{if(NET.mode==='off')return;const now=performance.now();if(now-NET.tickAt<500)return;try{if(typeof netBgStep==='function')netBgStep(Math.min(1,(now-(NET.tickAt||now))/1000));}catch(e){}   /* v4.51 taustalla osumat oikean kellon mukaan (netpvp.js) */try{netTick(Math.min(1,(now-(NET.tickAt||now))/1000)||.25);}catch(e){}},250);
/* katkosvahti ajastimessa (ei ruutupäivityksessä): raskaalla koneella ruudut voivat ehtiä ennen jonossa odottavia viestejä → väärä katkos. Kaksi peräkkäistä havaintoa. */
setInterval(netWatch,1000);
function netWatch(){if(NET.mode==='off')return;const now=performance.now();
  if(NET.mode==='guest'){const q=now-NET.lastIn;if(q>4000&&started){if(!NET.slow){NET.slow=1;msg(now<(NET.bz||0)?'Isännän peli lataa – odotetaan hetki.':'Isännästä ei kuulu – odotetaan yhteyttä.','warn');}}else NET.slow=0;if(q>NET_DROP_T*1000&&now>(NET.bz||0)){if(++NET.watchN>=2)netGuestEnd(`Isännästä ei kuulunut mitään ${NET_DROP_T} sekuntiin (verkko katkesi tai isännän peli jumittui).`);}else NET.watchN=0;return;}
  for(const g of [...NET.conns.values()]){if(now>(g.bz||0)&&now-g.last>(g.joined?NET_DROP_T:NET_JOIN_TO/1000+5)*1000){if(++g.watchN>=2)netHostDrop(g.id,'lost');}else g.watchN=0;}}
{const y=$('#bPqYes'),n=$('#bPqNo');if(y)y.onclick=()=>netPauseAskAnswer(true);if(n)n.onclick=()=>netPauseAskAnswer(false);}   /* v4.58 taukopyynnön vastaus (index.html #pqAsk) */
