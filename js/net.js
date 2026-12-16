'use strict';
/* Hiidenmaa Online – net.js (v4.44, vaihe 1: pelaajat näkevät toisensa). Suunnitelma: docs/MONINPELI.md.
   Isäntämalli: isännän selain pyörittää maailmaa. Yhteys selainten välillä suoraan (WebRTC, PeerJS-kirjasto js/lib/peerjs.min.js, ladataan vasta
   tarvittaessa netLib). Huoneen tunnus PeerJS:ssä NET_PFX + 6-merkkinen koodi. Kaksi yhteyttä vierasta kohden: 'r' luotettava (liittyminen,
   tilannekuva, nimet) ja 'u' epäluotettava (sijainnit NET_HZ/s). Tähti: isäntä välittää kaikkien sijainnit kaikille.
   Kun NET.mode==='off', mikään tässä tiedostossa ei tee mitään (netTick palaa heti) – peli toimii täsmälleen kuin yksinpeli.
   Vieraan liittyminen: 1) yhteys + {t:'hello',resume:0} → isäntä vastaa kartan ja seedin, 2) vieras tallentaa ne sessionStorageen (hmo_netjoin,
   EI omiin asetuksiinsa) ja lataa sivun uudelleen (world.js NET_JOIN0), 3) uusi yhteys {resume:1} → isäntä lähettää tilannekuvan (serialize,
   paloina NET_SNAP_CH merkkiä) → loadData vierastilassa (ei tallennusta: save.js saveGame). Viestit JSON, kenttä t = tyyppi.
   v4.46 vaihe 2: yhteinen maailma omassa tiedostossaan networld.js (pyynnöt netWorldData/netWorldDataG, tilannekuvan lisäosa s.netw).
   Vielä yhteisiksi tekemättömät toiminnot estetään vieraalta netGuestBlock-kutsulla. */
const NET_PFX='hiidenmaa-online-',NET_CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',NET_CODE_N=6,NET_MAX=4,NET_HZ=20,NET_JOIN_TO=15000,NET_SNAP_CH=16000,NET_DROP_T=10,NET_NAME_MAX=20,NET_KEEP=1,NET_LOAD_GRACE=50,NET_IDLE_T=.2;   /* v4.46 liikkeessä NET_HZ/s, paikallaan tai tauolla 5/s (NET_IDLE_T) */
const NET={mode:'off',peer:null,code:'',name:'',id:'',hostId:'',hostName:'',conns:new Map(),uc:new Map(),r:null,u:null,list:'',slot:-1,sendT:0,lastIn:0,snap:null,
  names:new Map(),st:'',busy:false,blkT:-1e9,joinTm:0,lastOut:0,tickAt:0,watchN:0};
const netVer=()=>String(window.HV||'');
function netCode(){let s='';for(let i=0;i<NET_CODE_N;i++)s+=NET_CODE_CH[Math.floor(Math.random()*NET_CODE_CH.length)];return s;}
function netCleanCode(c){return String(c||'').toUpperCase().split('').filter(ch=>NET_CODE_CH.includes(ch)).join('').slice(0,NET_CODE_N);}
function netCleanName(n){return String(n||'').replace(/[<>&"\u0000-\u001f]/g,'').trim().slice(0,NET_NAME_MAX);}
function netMyName(){const n=netCleanName(typeof pNameDef==='function'?pNameDef():'');return n||'Seikkailija';}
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
function netSend(c,o){try{if(c&&c.open)c.send(o);}catch(e){}}
function netStatus(t){NET.st=t||'';if(typeof netMenuStatus==='function')netMenuStatus();}
/* oma tila sijaintiviestiin: [x,y,z,suunta,liput,käsiesine,panssari,ulottuvuus]. Liput: 1 juoksu, 2 kyykky, 4 uinti, 8 ilmassa, 16 kuollut */
function netMyState(){const fl=(P.running?1:0)|(P.crouch?2:0)|(P.swim?4:0)|(!P.onGround&&!P.swim?8:0)|(P.dead?16:0);
  return [+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2),+P.yaw.toFixed(3),fl,heldId||'',armorId||'',netDim()];}
function netDim(){return P.inDun?String(P.realm||'dun'):'';}

/* ---------------- ISÄNTÄ ---------------- */
function netHostStart(cb,code0){if(NET.mode!=='off'||NET.busy)return cb&&cb(false,'Moninpeli on jo käynnissä.');NET.busy=true;netStatus('Avataan peliä…');
  netLib(ok=>{if(!ok){NET.busy=false;netStatus('');return cb&&cb(false,'Moninpelin kirjasto ei latautunut.');}
    let tries=0;const go=code=>{let pr;try{pr=new window.Peer(NET_PFX+code,netOpts());}catch(e){NET.busy=false;netStatus('');return cb&&cb(false,netErrTxt(e));}let done=false;
      pr.on('open',id=>{done=true;NET.busy=false;Object.assign(NET,{peer:pr,mode:'host',code,id,name:netMyName(),list:curList,slot:curSlot,sendT:0});NET.names.clear();NET.names.set(id,NET.name);
        netSess();netStatus('');msg(`Moninpeli auki – koodi ${code}`,'loot');if(typeof chatTipLater==='function')chatTipLater();if(typeof netMenuRender==='function')netMenuRender();if(cb)cb(true);});
      pr.on('error',e=>{if(!done){try{pr.destroy();}catch(x){}if(e&&e.type==='unavailable-id'&&++tries<6)return go(netCode());NET.busy=false;netStatus('');return cb&&cb(false,netErrTxt(e));}
        if(e&&e.type==='peer-unavailable')return;});
      pr.on('connection',c=>netHostConn(c));
      pr.on('disconnected',()=>{if(NET.mode==='host'&&NET.peer===pr&&!pr.destroyed)setTimeout(()=>{try{if(!pr.destroyed)pr.reconnect();}catch(x){}},1500);});   /* vain uusien liittyjien kanava katkesi */
    };go(netCleanCode(code0).length===NET_CODE_N?netCleanCode(code0):netCode());});}
function netHostConn(c){
  if(c.label==='u'){c.on('open',()=>NET.uc.set(c.peer,c));c.on('data',d=>netHostData(c.peer,d,c));c.on('close',()=>{if(NET.uc.get(c.peer)===c)NET.uc.delete(c.peer);});return;}
  c.on('data',d=>netHostData(c.peer,d,c));c.on('close',()=>netHostDrop(c.peer,'left'));c.on('error',()=>netHostDrop(c.peer,'lost'));}
function netHostData(pid,d,c){if(!d||typeof d!=='object'||NET.mode!=='host')return;const g=NET.conns.get(pid);if(g)g.last=performance.now();
  if(d.t==='p'){if(g&&g.joined&&Array.isArray(d.s)){g.s=d.s;if(typeof npState==='function')npState(pid,d.s,g.name);if(performance.now()-NET.lastOut>NET_KEEP*1000)netHostSend();}return;}   /* v4.45 isännän välilehti taustalla: vastataan saapuviin */
  if(d.t==='hello'){
    if(String(d.ver)!==netVer()){netSend(c,{t:'deny',why:'ver',hv:netVer()});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}
    const n=[...NET.conns.values()].filter(x=>x.joined||x.id!==pid).length;if(!g&&n>=NET_MAX-1){netSend(c,{t:'deny',why:'full',max:NET_MAX});setTimeout(()=>{try{c.close();}catch(e){}},400);return;}
    const name=netCleanName(d.name)||'Vieras';NET.conns.set(pid,{id:pid,r:c,name,last:performance.now(),joined:false,s:null});
    netSend(c,{t:'welcome',id:pid,host:NET.name,hostId:NET.id,mapId:MAP_ID,seed:SEED,ver:netVer()});
    if(d.resume)netHostJoin(pid);return;}
  if(d.t==='chat'&&g&&g.joined){const m=chatClean(d.m),t=performance.now()/1000;if(!m||t-(g.chatT||-9)<CHAT_GAP)return;g.chatT=t;chatAdd(g.name,m);   /* v4.45 chat isännän kautta */
    for(const o of NET.conns.values())if(o.joined&&o.id!==pid)netSend(o.r,{t:'chat',id:pid,n:g.name,m});return;}
  if(d.t==='bye'){netHostDrop(pid,'left');return;}
  if(g&&g.joined&&typeof netWorldData==='function')netWorldData(pid,d);}   /* v4.46 vaihe 2: maailman pyynnöt (networld.js) */
function netHostJoin(pid){const g=NET.conns.get(pid);if(!g)return;
  const nw=typeof netWorldSnap==='function'?netWorldSnap():null;   /* v4.46 ensin muutokset muille, sitten tunnisteet (networld.js) */
  const s=serialize();s.inv=[];s.vdrops=[];s.netw=nw;   /* vieraan oma reppu tulee vaiheessa 4: nyt tyhjä (ei kopioita isännän tavaroista); maassa olevat esineet tulevat netw:ssä */
  const str=JSON.stringify(s),n=Math.max(1,Math.ceil(str.length/NET_SNAP_CH));netSend(g.r,{t:'snap0',n,len:str.length});
  for(let i=0;i<n;i++)netSend(g.r,{t:'snapc',i,s:str.slice(i*NET_SNAP_CH,(i+1)*NET_SNAP_CH)});
  g.joined=true;g.last=performance.now()+NET_LOAD_GRACE*1000;NET.names.set(pid,g.name);   /* vieraan maailman lataus voi kestää: ei katkosta latauksen aikana */
  netSend(g.r,{t:'list',l:[...NET.names.entries()]});
  for(const o of NET.conns.values())if(o.id!==pid&&o.joined)netSend(o.r,{t:'join',id:pid,name:g.name});
  msg(`${g.name} liittyi peliin.`,'loot');chatAdd('',`${g.name} liittyi peliin.`,true);if(typeof netMenuRender==='function')netMenuRender();}
function netHostDrop(pid,why){const g=NET.conns.get(pid);if(!g)return;NET.conns.delete(pid);const u=NET.uc.get(pid);NET.uc.delete(pid);
  try{g.r.close();}catch(e){}try{if(u)u.close();}catch(e){}
  if(typeof npRemove==='function')npRemove(pid);NET.names.delete(pid);if(typeof nwPlayerGone==='function')nwPlayerGone(pid);   /* v4.46 varaukset vapaiksi */
  if(g.joined){for(const o of NET.conns.values())if(o.joined)netSend(o.r,{t:'leave',id:pid});const t=why==='lost'?`Yhteys pelaajaan ${g.name} katkesi.`:`${g.name} poistui pelistä.`;msg(t);chatAdd('',t,true);}
  if(typeof netMenuRender==='function')netMenuRender();}
function netHostTick(dt,now){
  if(curList!==NET.list||curSlot!==NET.slot){netStop('Moninpeli suljettiin: isäntä vaihtoi maailmaa.');return;}
  NET.sendT-=dt;if(NET.sendT>0)return;NET.sendT=1/NET_HZ;netHostSend();}
function netHostSend(){const now=performance.now(),l=[[NET.id,...netMyState()]];for(const g of NET.conns.values())if(g.joined&&g.s)l.push([g.id,...g.s]);
  if(netSame(l,now))return;NET.lastOut=now;for(const g of NET.conns.values())if(g.joined)netSend(NET.uc.get(g.id)||g.r,{t:'ps',l});}
/* v4.46 ei turhia viestejä: sama tila kuin viimeksi → lähetetään vasta NET_IDLE_T s kuluttua */
function netSame(o,now){const s=JSON.stringify(o);if(s===NET.lastS&&now-NET.lastOut<NET_IDLE_T*1000)return true;NET.lastS=s;return false;}

/* ---------------- VIERAS ---------------- */
/* 1. vaihe: tarkistetaan koodi ja versio, sitten uudelleenlataus isännän kartalla ja seedillä */
function netJoin(code,cb){code=netCleanCode(code);if(code.length!==NET_CODE_N)return cb&&cb(false,`Koodissa on ${NET_CODE_N} merkkiä.`);if(NET.busy||NET.mode!=='off')return cb&&cb(false,'Moninpeli on jo käynnissä.');
  NET.busy=true;netStatus('Yhdistetään…');
  netConnect(code,0,(ok,info)=>{NET.busy=false;if(!ok){netStatus('');return cb&&cb(false,info);}
    try{sessionStorage.setItem('hmo_netjoin',JSON.stringify({code,mapId:info.mapId|0,seed:info.seed|0,host:info.host||''}));sessionStorage.setItem('hmo_pending','net');}catch(e){return cb&&cb(false,'Selaimen tallennus ei ole käytössä.');}
    netStatus('Ladataan isännän maailma…');if(cb)cb(true);
    setTimeout(()=>{if(typeof reloading!=='undefined')reloading=true;try{if(NET.peer)NET.peer.destroy();}catch(e){}location.reload();},200);});}
/* yhteys isäntään; resume=1 → isäntä lähettää tilannekuvan ja jatkaa yhteyttä */
function netConnect(code,resume,cb){let fin=false;const done=(ok,info)=>{if(fin)return;fin=true;clearTimeout(NET.joinTm);if(!ok){try{if(NET.peer)NET.peer.destroy();}catch(e){}NET.peer=null;NET.mode='off';}cb(ok,info);};
  netLib(ok=>{if(!ok)return done(false,'Moninpelin kirjasto ei latautunut.');
    let pr;try{pr=new window.Peer(netOpts());}catch(e){return done(false,netErrTxt(e));}NET.peer=pr;NET.joinTm=setTimeout(()=>done(false,'Yhteys ei auennut – kokeilkaa samaa wifiä tai toista verkkoa.'),NET_JOIN_TO);
    pr.on('error',e=>{if(!fin)done(false,netErrTxt(e,code));else if(NET.mode==='guest'&&e&&(e.type==='peer-unavailable'))netGuestEnd('Isännän peli sulkeutui.');});
    pr.on('open',id=>{NET.id=id;const c=pr.connect(NET_PFX+code,{label:'r',serialization:'json',reliable:true});NET.r=c;
      c.on('open',()=>netSend(c,{t:'hello',ver:netVer(),name:netMyName(),resume}));
      c.on('data',d=>{if(!d||typeof d!=='object')return;NET.lastIn=performance.now();
        if(d.t==='deny'){if(d.why==='ver')return done(false,`Eri versio: isännällä ${d.hv}, sinulla ${netVer()}. Päivittäkää sivu molemmat.`);if(d.why==='full')return done(false,`Peli on täynnä (enintään ${d.max} pelaajaa).`);return done(false,'Isäntä ei hyväksynyt liittymistä.');}
        if(d.t==='welcome'){if(!resume){done(true,d);try{c.close();}catch(e){}return;}Object.assign(NET,{mode:'guest',code,hostId:d.hostId,hostName:netCleanName(d.host)||'Isäntä',name:netMyName()});
          NET.names.set(d.hostId,NET.hostName);const u=pr.connect(NET_PFX+code,{label:'u',serialization:'json',reliable:false});u.on('open',()=>{NET.u=u;});u.on('data',x=>netGuestData(x));return;}
        if(resume&&!fin&&d.t==='snapc'&&NET.snap){NET.snap.p[d.i]=d.s;if(++NET.snap.got>=NET.snap.n){let s=null;try{s=JSON.parse(NET.snap.p.join(''));}catch(e){}NET.snap=null;if(!s)return done(false,'Maailman lataus epäonnistui.');done(true,s);}return;}
        netGuestData(d);});
      c.on('close',()=>{if(!fin)done(false,'Isäntä sulki yhteyden.');else if(NET.mode==='guest')netGuestEnd('Isäntä lopetti pelin.');});});});}
function netGuestData(d){if(!d||typeof d!=='object')return;NET.lastIn=performance.now();
  if(NET.mode==='guest'&&typeof netWorldDataG==='function'&&netWorldDataG(d))return;   /* v4.46 vaihe 2: yhteinen maailma */
  if(d.t==='snap0'){NET.snap={n:d.n,got:0,p:new Array(d.n)};return;}
  if(d.t==='ps'&&Array.isArray(d.l)){if(NET.mode!=='guest')return;if(started&&performance.now()-NET.lastOut>NET_KEEP*1000)netGuestSend();   /* v4.45 vieraan välilehti taustalla */for(const e of d.l)if(Array.isArray(e)&&e[0]!==NET.id&&typeof npState==='function')npState(e[0],e.slice(1),NET.names.get(e[0])||'');return;}
  if(d.t==='list'&&Array.isArray(d.l)){for(const [id,n] of d.l)if(id!==NET.id)NET.names.set(id,netCleanName(n));return;}
  if(d.t==='join'){NET.names.set(d.id,netCleanName(d.name));if(NET.mode==='guest'){msg(`${netCleanName(d.name)} liittyi peliin.`,'loot');chatAdd('',`${netCleanName(d.name)} liittyi peliin.`,true);}return;}
  if(d.t==='chat'){if(NET.mode==='guest')chatAdd(NET.names.get(d.id)||d.n,d.m);return;}
  if(d.t==='leave'){const n=NET.names.get(d.id);NET.names.delete(d.id);if(typeof npRemove==='function')npRemove(d.id);if(n&&NET.mode==='guest'){msg(`${n} poistui pelistä.`);chatAdd('',`${n} poistui pelistä.`,true);}return;}
  if(d.t==='bye'&&NET.mode==='guest')netGuestEnd('Isäntä lopetti pelin.');}
/* 2. vaihe (uudelleenlatauksen jälkeen, main.js hmo_pending 'net'): yhteys, tilannekuva ja peliin */
function netGuestResume(){let j=null;try{j=JSON.parse(sessionStorage.getItem('hmo_netjoin')||'null');}catch(e){}if(!j||!j.code)return false;
  if(window.__ldShow)window.__ldShow('Yhdistetään isäntään…');if(window.__ldSet)window.__ldSet(.1);
  netConnect(j.code,1,(ok,s)=>{if(!ok){netGuestEnd(s);return;}
    setCurSlot(-1);s.inv=[];if(typeof NETW!=='undefined'){netWorldReset();NETW.snap=s.netw||{};NETW.ready=false;}   /* v4.46 maailman tunnisteet ladataan, kun peli on käynnissä (networld.js) */
    if(s.P&&isFinite(s.P.x)){const a=Math.random()*TAU;s.P.x+=Math.cos(a)*1.4;s.P.z+=Math.sin(a)*1.4;if(!s.P.inDun)s.P.y=Math.max(s.P.y,terrainH(s.P.x,s.P.z));}   /* ei isännän sisään */
    saveLoad(s,`Liityit peliin: ${NET.hostName}`);NET.lastIn=performance.now();netStatus('');chatTipLater();});
  return true;}
/* vieras palaa omaan päävalikkoonsa: uudelleenlataus ilman isännän karttaa (ilmoitus näytetään latauksen jälkeen, main.js) */
function netGuestEnd(why){if(NET.ending)return;NET.ending=true;try{sessionStorage.removeItem('hmo_netjoin');sessionStorage.removeItem('hmo_pending');if(why)sessionStorage.setItem('hmo_netmsg',why);}catch(e){}
  try{netSend(NET.r,{t:'bye'});}catch(e){}if(typeof reloading!=='undefined')reloading=true;setTimeout(()=>{try{if(NET.peer)NET.peer.destroy();}catch(e){}location.reload();},250);}
function netGuestTick(dt,now){
  NET.sendT-=dt;if(NET.sendT>0||!started)return;NET.sendT=1/NET_HZ;netGuestSend();}
function netGuestSend(){const now=performance.now(),st=netMyState();if(netSame(st,now))return;NET.lastOut=now;netSend(NET.u&&NET.u.open?NET.u:NET.r,{t:'p',s:st});}
/* v4.45 chat: oma viesti näkyy heti, isäntä välittää muille (netchat.js) */
function netChatSend(m){m=chatClean(m);if(!m)return;if(NET.mode==='host'){chatAdd(NET.name,m);for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'chat',id:NET.id,n:NET.name,m});}
  else if(NET.mode==='guest'){chatAdd(NET.name,m);netSend(NET.r,{t:'chat',m});}}
/* v4.46 vaihe 2: vieras muuttaa maailmaa isännän kautta (networld.js); vielä yhteisiksi tekemättömät toiminnot estetään tällä */
function netGuestBlock(t){if(NET.mode!=='guest')return false;const n=performance.now();if(n-NET.blkT>2500){NET.blkT=n;msg(t||'Tämä ei vielä toimi vieraana moninpelissä.','warn');}return true;}

/* ---------------- YHTEISET ---------------- */
/* isännän huone säilyy sivun uudelleenlatauksen yli (maailman vaihto toiselle kartalle): sessionStorage hmo_nethost */
function netSess(){try{if(NET.mode==='host')sessionStorage.setItem('hmo_nethost',JSON.stringify({code:NET.code,list:NET.list,slot:NET.slot}));else sessionStorage.removeItem('hmo_nethost');}catch(e){}}
function netStop(why){if(NET.mode==='guest'){netGuestEnd(why||'');return;}if(NET.mode!=='host')return;
  for(const g of NET.conns.values())netSend(g.r,{t:'bye'});const pr=NET.peer;setTimeout(()=>{try{if(pr)pr.destroy();}catch(e){}},300);
  NET.conns.clear();NET.uc.clear();NET.names.clear();Object.assign(NET,{mode:'off',peer:null,code:'',id:''});if(typeof netWorldReset==='function')netWorldReset();netSess();if(typeof npClear==='function')npClear();if(typeof chatReset==='function')chatReset();
  if(why)msg(why);if(typeof netMenuRender==='function')netMenuRender();}
/* isäntä: avataan huone, kun moninpelimaailma on käynnissä (myös uudelleenlatauksen jälkeen) */
let netWantHost=null;try{const h=JSON.parse(sessionStorage.getItem('hmo_nethost')||'null');if(h&&h.code)netWantHost=h;}catch(e){}
function netHostWhenReady(code){netWantHost={code:code||netCode(),list:'mp',slot:-2};try{sessionStorage.setItem('hmo_nethost',JSON.stringify(netWantHost));}catch(e){}}
function netTick(dt){if(NET.mode==='off'&&!netWantHost)return;const now=performance.now(),gap=now-(NET.tickAt||now);NET.tickAt=now;
  if(gap>2000){NET.lastIn=Math.max(NET.lastIn,now);for(const g of NET.conns.values())g.last=Math.max(g.last,now);}   /* v4.45 oma selain jumissa (lataus) tai taustalla: ei katkosta, viestit odottavat jonossa */if(netWantHost&&started&&curList!=='mp'){netWantHost=null;netSess();}
  if(netWantHost&&NET.mode==='off'&&!NET.busy&&started&&state!=='menu'&&curList==='mp'&&curSlot>=0){const w=netWantHost;netWantHost=null;if(w.slot===-2||(w.list===curList&&w.slot===curSlot))netHostStart(null,w.code);else netSess();}
  if(NET.mode==='host')netHostTick(dt,now);else if(NET.mode==='guest')netGuestTick(dt,now);
  if(NET.mode!=='off'&&typeof netWorldTick==='function')netWorldTick(Math.min(dt,1));   /* v4.46 yhteinen maailma */
  if(typeof npTick==='function')npTick(dt,now);if(typeof chatTick==='function')chatTick();}
addEventListener('pagehide',()=>{if(NET.mode==='guest')netSend(NET.r,{t:'bye'});else if(NET.mode==='host')for(const g of NET.conns.values())netSend(g.r,{t:'bye'});});
/* v4.45 KORJAUKSET 197: taustalla olevassa välilehdessä selain pysäyttää ruutupäivityksen (requestAnimationFrame) → ilman tätä viestit loppuivat ja toinen
   pelaaja katkesi 10 s:ssa. Ajastin pitää yhteyden yllä (selain ajaa sitä taustallakin vähintään kerran sekunnissa); saapuviin vastataan lisäksi heti (yllä). */
setInterval(()=>{if(NET.mode==='off')return;const now=performance.now();if(now-NET.tickAt<500)return;try{netTick(Math.min(1,(now-(NET.tickAt||now))/1000)||.25);}catch(e){}},250);
/* katkosvahti ajastimessa (ei ruutupäivityksessä): raskaalla koneella ruudut voivat ehtiä ennen jonossa odottavia viestejä → väärä katkos. Kaksi peräkkäistä havaintoa. */
setInterval(netWatch,1000);
function netWatch(){if(NET.mode==='off')return;const now=performance.now();
  if(NET.mode==='guest'){if(now-NET.lastIn>NET_DROP_T*1000){if(++NET.watchN>=2)netGuestEnd('Yhteys isäntään katkesi.');}else NET.watchN=0;return;}
  for(const g of [...NET.conns.values()]){if(now-g.last>(g.joined?NET_DROP_T:NET_JOIN_TO/1000+5)*1000){if(++g.watchN>=2)netHostDrop(g.id,'lost');}else g.watchN=0;}}

