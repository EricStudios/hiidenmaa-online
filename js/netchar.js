'use strict';
/* Hiidenmaa Online – netchar.js (v4.51 = m0.08, vaihe 4: pelaajakohtainen tila). Suunnitelma: docs/MONINPELI.md › Vaihe 4.
   Kaikki tämän tiedoston toiminnot palaavat heti, kun NET.mode==='off' (yksinpeli ennallaan).
   - Jokaisella pelaajalla oma hahmo: reppu, varusteet, taso ja XP, terveys, nälkä, saavutukset, tavoitteet, tehtävät, kalakirja, kartan
     löydöt (NCH_PF = pelaajakohtaiset flags-avaimet + P:n tiedot + kartan sumu). Isännän hahmo on maailman P (tallentuu maailman mukana kuten ennen).
   - Vieraan hahmo tallentuu vieraan omaan selaimeen maailmakohtaisesti: localStorage 'hmo_char_<wid>' (wid = flags.wid, maailman pysyvä tunniste,
     isäntä luo sen ensimmäisellä isännöinnillä; kopioitu maailma saa uuden, save.js worldMove). Ensikertalainen aloittaa tyhjästä aloituspisteestä.
   - KIRJANPITO (KORJAUKSET 201): tallennus aina, kun netSaveOk() (ei siirtoa kesken) → täysi tila. Siirron ollessa kesken tallennetaan
     "pienempi" reppu: jokaista esinettä enintään yhtä monta kuin viimeisessä varmassa tallennuksessa (NCH.base) → matkalla oleva tavara ei
     koskaan ole sekä maailmassa että hahmossa. Pahin tapaus katkoksessa = tavara jää maailmaan (tai katoaa juuri matkalla), ei koskaan kahdeksi.
     Ainutlaatuiset arvoesineet (NW_VAL: avaimet, sinetti, sirpaleet, sydän) eivät tallennu hahmoon – ne palaavat maailmaan vieraan lähtiessä.
   - Taso ja varusteet muille tapahtumina ({t:'pi'}: taso, toisen käden esine, selkäesineet) vain muuttuessa; isäntä välittää ja kertoo liittyjälle ('pis').
   - Hautakasa on yhteinen maailmassa (isännän tallennuksessa, omistaja g.own: 'h' = maailman pelaaja, muuten pelaajan tunniste hmo_uid).
     PÄÄTÖS: vain omistaja voi kerätä (yksinpelin tunnun mukaan: kukaan ei vie kuolleen tavaroita). Vieraan kasa isännälle 'gvq', keräys 'gvt'→'gvk'.
   - Yhteinen tappo: XP ja tilastot jokaiselle osallistujalle (osuma NCH_SHARE_T s sisällä; pomossa myös NCH_BOSS_R m säteellä olevat) kuten yksinpelissä.
   - v4.53 YHTEYDEN PALAUTUS: vieras lähettää tallennetun hahmonsa myös isännälle ({t:'chs'}, enintään NCH_BK_T s välein muuttuessa, aina lähtiessä). Isäntä pitää
     katkenneen vieraan hahmon ja arvoesineet (g.val) NCH_KEEP_T s (NCH.keep, uid → tiedot). Palaava pelaaja (sama hmo_uid tai sama nimi toiselta laitteelta) saa
     tilannekuvassa s.nch: oma selain voittaa, jos se on uudempi; toiselta laitteelta isännän kopio ja hahmo siirtyy (flags.nchm vanha uid → uusi, hautakasat mukana,
     vanha laite ei saa enää vanhaa hahmoaan – ei kopioita). Arvoesineet palaavat pelaajalle (NCH.kv), pidon aikana ne lasketaan pidetyiksi (netValHeld). */
const NCH_KEEP_T=600,NCH_BK_T=5;   /* v4.53 katkenneen vieraan pito 10 min, varmuuskopio isännälle */
const NCH_V=1,NCH_TICK=.5,NCH_FULL=15,NCH_SHARE_T=30,NCH_BOSS_R=60,NCH_GRAVE_R=6,NCH_GSCAN=.5,NCH_BUF=200;
const NCH_PF=['xp','cnt','ach','first','goal','gv','xpv','qi','qv','odq','odd','tips','tipsRe','tut','fish','seen','ammo','knifeEqN','knifeInfo','dTip','fTip','dStreak','dream','rested','ate','hilloN','potN','disc','runes','bio','pname','angler','kpRead','bdMine','sbS','sbK'];   /* v4.55 bdMine = omat pomokuolemat (armosääntö moninpelissä, netcoop.js) */
const ncPf0=()=>({xp:0,cnt:{},ach:{},first:{},goal:0,gv:4,xpv:1,qv:2,tut:1,disc:{},runes:{},bio:{meadow:1},seen:{}});   /* uusi hahmo (tut 1: ei opastusta, joka pysäyttäisi) */
const NCH={uid:'',wid:'',base:null,sig:'',t:0,full:NCH_FULL,fresh:false,dead:false,gv:null,gq:new Map(),gc:0,gm:new Map(),gn:0,gsT:0,gt:null,pi:new Map(),my:'',buf:[],keep:new Map(),bkT:0,bkS:'',kv:null};
const ncOn=()=>typeof NET!=='undefined'&&NET.mode!=='off';
/* pelaajan pysyvä tunniste (tässä selaimessa) */
function ncUidClean(u){u=String(u||'');return /^[a-z0-9]{6,24}$/.test(u)?u:'';}
function ncUid(){if(NCH.uid)return NCH.uid;let u='';try{u=ncUidClean(localStorage.getItem('hmo_uid'));}catch(e){}
  if(!u){u=(Math.random().toString(36).slice(2,10)+Date.now().toString(36)).slice(0,16);try{localStorage.setItem('hmo_uid',u);}catch(e){}}return NCH.uid=u;}
const ncKey=w=>'hmo_char_'+w;
function ncLoad(w){if(!w)return null;try{const c=JSON.parse(localStorage.getItem(ncKey(w))||'null');return c&&typeof c==='object'&&c.v===NCH_V?c:null;}catch(e){return null;}}
function ncCount(I){const m=new Map();for(const s of I)if(s)m.set(s.id,(m.get(s.id)||0)+(s.n|0));return m;}
/* poistaa k kappaletta lopusta (kopio repusta, ei pelin reppu) */
function ncTrim(I,id,k){for(let i=I.length-1;i>=0&&k>0;i--){const s=I[i];if(!s||s.id!==id)continue;const t=Math.min(k,s.n|0);k-=t;if(t>=(s.n|0)){I[i]=null;continue;}s.n-=t;if(Array.isArray(s.fl)&&s.fl.length>s.n)s.fl=s.fl.slice(0,s.n);}}

/* ---------------- VIERAS: liittyminen ---------------- */
/* tilannekuva s (isännän maailma) → oma hahmo tilalle. Palauttaa hahmon tiedot ({} = uusi). net.js netGuestResume */
function ncJoinApply(s){const F=s.flags||(s.flags={}),w=String(F.wid||'');NCH.wid=w;NCH.base=null;NCH.sig='';NCH.gq.clear();NCH.gm.clear();NCH.gt=null;NCH.buf=[];NCH.my='';
  let c=ncLoad(w);const K=s.nch&&typeof s.nch==='object'?s.nch:null;delete s.nch;NCH.kv=K&&K.val&&typeof K.val==='object'?K.val:null;   /* v4.53 isännän pito */
  if(K&&K.gone){c=null;try{localStorage.removeItem(ncKey(w));}catch(e){}}   /* hahmo siirtyi toiselle laitteelle */
  else if(K&&K.d&&typeof K.d==='object'&&K.d.v===NCH_V&&(!c||K.mv||K.auth||(+K.at||0)>(+c.at||0))){const ex=c&&c.ex;c=K.d;if(!c.ex&&ex&&!K.mv)c.ex=ex;}   /* v4.61 isännän rekisteri ratkaisee (auth): selaimen kopion muokkaus ei auta */
  NCH.fresh=!c;NCH.dead=!!(c&&c.dead);NCH.gv=Array.isArray(s.gv)?s.gv:null;
  for(const k of NCH_PF)delete F[k];const pf=c&&c.pf&&typeof c.pf==='object'?c.pf:ncPf0();for(const k of NCH_PF)if(pf[k]!==undefined)F[k]=pf[k];
  const P0=s.P||{},q=c&&c.P||{},ok=c&&[q.x,q.y,q.z].every(v=>typeof v==='number'&&isFinite(v));
  let x,z,y;if(ok&&!NCH.dead){x=q.x;y=q.y;z=q.z;}else{const a=Math.random()*TAU;x=LOC.spawn.x+Math.cos(a)*1.4;z=LOC.spawn.z+Math.sin(a)*1.4;y=terrainH(x,z);}   /* isännän maailman aloituspiste */
  s.P=Object.assign({},P0,{x,y,z,hp:c&&isFinite(q.hp)&&q.hp>0?q.hp:100,stam:c&&isFinite(q.stam)?q.stam:100,hunger:c&&isFinite(q.hunger)?q.hunger:80,buffs:c&&q.buffs&&typeof q.buffs==='object'?q.buffs:{},
    spawn:c&&q.spawn&&isFinite(q.spawn.x)?q.spawn:null,deaths:c?q.deaths|0:0,kills:c?q.kills|0:0,packLv:c?q.packLv|0:0,inDun:false,realm:null});
  s.inv=c&&Array.isArray(c.inv)?c.inv.map(o=>o&&typeof o==='object'&&ITEMS[o.id]&&o.n>0?o:null):[];
  if(c&&Array.isArray(c.cam)&&c.cam.every(v=>typeof v==='number'&&isFinite(v)))s.cam=c.cam;
  NCH.st=c&&Array.isArray(c.st)&&c.st.length<=8&&c.st.every(v=>isFinite(v))?c.st:null;   /* v4.63 tilat (ncStApply) */
  s.explored=c&&typeof c.ex==='string'?c.ex:null;   /* kartan sumu omasta (uudella tyhjä) */
  return c||{};}
/* maailma ladattu ja peli käynnissä (networld.js netWorldLoad) */
let ncDeadNote=0;
function ncAfterLoad(){if(NET.mode!=='guest')return;
  if(NCH.fresh){P.hp=maxHp();P.stam=maxStam();}
  else if(NCH.dead){const bed=pieces.find(p=>p.t==='sanky'&&P.spawn&&p.x===P.spawn.x&&p.z===P.spawn.z);   /* kuoli edellisellä kerralla: herää kuten respawn */
    if(bed)P.pos.set(bed.x+1.3,groundAt(bed.x+1.3,bed.z,.3,bed.y+2),bed.z);P.hp=maxHp()*.6;P.stam=maxStam();P.hunger=Math.max(P.hunger,40);ncDeadNote=1;}
  if(!NCH.fresh&&!NCH.dead&&NCH.st)ncStApply(NCH.st);NCH.st=null;
  P.hp=Math.min(P.hp,maxHp());NCH.dead=false;if(ncDeadNote){ncDeadNote=0;setTimeout(()=>msg('Olit kaatunut. Hautakasasi odottaa kaatumispaikalla.','warn'),1500);}else if(!NCH.fresh)setTimeout(()=>msg('Jatkat siitä, mihin jäit.'),1500);
  if(NCH.gv)for(let i=0;i<graves.length&&i<NCH.gv.length;i++){const g=graves[i],k=NCH.gv[i];if(k){g.gid=k;NCH.gm.set(k,g);}}NCH.gv=null;
  if(NCH.kv){let n=0;for(const id of NW_VAL){const k=clamp(NCH.kv[id]|0,0,9);if(k){invAdd(id,k);n+=k;}}NCH.kv=null;if(n){msg('Sait arvoesineesi takaisin.','loot');if(typeof nwValSend==='function')nwValSend(true);}}   /* v4.53 */
  NCH.base=ncCount(inv);NCH.t=0;const B=NCH.buf;NCH.buf=[];for(const d of B)try{netCharDataG(d);}catch(e){console.error(e);}
  ncSave();}
function ncReset(){NCH.keep.clear();NCH.kv=null;NCH.bkS='';NCH.wid='';NCH.base=null;NCH.sig='';NCH.gq.clear();NCH.gm.clear();NCH.gt=null;NCH.buf=[];NCH.pi.clear();NCH.my='';NCH.fresh=NCH.dead=false;}

/* ---------------- VIERAS: tallennus ---------------- */
/* v4.62 käyttäjä: palatessa jatketaan samasta paikasta. Hautakummussa tai ulottuvuudessa tallennetaan sisäänkäynnin eteen (tila ei ole auki palatessa). */
function ncOutPos(){let x=P.pos.x,y=P.pos.y,z=P.pos.z;if(P.inDun){try{let S;if(P.realm&&typeof portalFront==='function'){const F=portalFront(P.realm);S=safeSpot(F.x,F.z);}else{const L=LOC.barrow;S=safeSpot(L.x+BARROW_EXIT_DX,L.z);}x=S.x;y=S.y;z=S.z;}catch(e){}}
  return {x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2)};}
/* v4.63 käyttäjä: palatessa myös tilat ennallaan – puhelimen kyykky- ja juoksukytkin (pelaaja valmiiksi kyykyssä), valittu pikapaikka */
function ncStNow(){const M=typeof MOB!=='undefined'?MOB:null;const S=P.sit&&P.sitK>.5&&P.sit.p&&pieces.includes(P.sit.p)?P.sit:null;return [M&&M.crouch?1:0,M&&M.run?1:0,P.crouch?1:0,hotSel|0,S?S.p.x:0,S?S.p.z:0,S?+S.lx||0:0,S?(S.fwd<0?-1:1):0];}   /* 4–7 istuin: paikka, istuinkohta, suunta */
function ncStApply(st){if(!Array.isArray(st))return;const M=typeof MOB!=='undefined'?MOB:null;
  if(M){M.crouch=!!st[0];M.run=!!st[1];if(M.vis)M.vis.rc=-1;if(M.crouch&&M.on){P.crouch=true;P.crouchK=1;}}hotSel=clamp(st[3]|0,0,7);invDirty=true;
  if(st.length>=8&&st[7]&&typeof sitStart==='function'){const p=pieces.find(q=>SEATS[q.t]&&Math.abs(q.x-st[4])<.05&&Math.abs(q.z-st[5])<.05);   /* v4.63 istui lähtiessä → istuu taas samalla paikalla */
    if(p&&!P.sit&&sitStart(p,+st[6])){const S=P.sit,a=p.rot*Math.PI/4;S.fwd=st[7]<0?-1:1;S.yaw=a+(S.fwd>0?0:Math.PI);S.fy=S.yaw;S.t=SIT_T;P.sitK=1;P.yaw=S.yaw;S.fx=S.x+Math.sin(S.yaw)*.8;S.fz=S.z+Math.cos(S.yaw)*.8;P.pos.set(S.x,S.y,S.z);}}}
function ncData(){const safe=typeof netSaveOk!=='function'||netSaveOk();
  let I=inv.map(s=>s&&!NW_VAL.includes(s.id)?JSON.parse(JSON.stringify(s)):null);   /* arvoesineet palaavat maailmaan (ei kopiota) */
  const cnt=ncCount(I);if(!safe&&NCH.base)for(const [id,n] of cnt){const b=NCH.base.get(id)||0;if(n>b)ncTrim(I,id,n-b);}   /* siirto kesken: ei enempää kuin viimeksi varmasti */
  const pf={};for(const k of NCH_PF)if(flags[k]!==undefined)pf[k]=flags[k];
  return {safe,cnt,d:{v:NCH_V,wid:NCH.wid,at:Date.now(),name:NET.name,host:NET.hostName,dead:P.dead?1:0,
    P:Object.assign(ncOutPos(),{hp:P.hp,stam:P.stam,hunger:P.hunger,buffs:P.buffs,spawn:P.spawn,deaths:P.deaths,kills:P.kills,packLv:P.packLv}),
    cam:[camYaw,camPitch],st:ncStNow(),inv:I,pf,ex:btoa(String.fromCharCode.apply(null,packBits(explored)))}};}
function ncSave(force){if(typeof NET==='undefined'||NET.mode!=='guest'||!started||!NCH.wid||!NCH.base||(typeof NETW!=='undefined'&&!NETW.ready))return false;
  if(typeof ldTipNote==='function')ldTipNote(flags,playerLevel(),1,1);const o=ncData();try{localStorage.setItem(ncKey(NCH.wid),JSON.stringify(o.d));}catch(e){return false;}if(o.safe)NCH.base=o.cnt;NCH.full=NCH_FULL;ncBackup(o.d,force);return true;}
/* v4.53 varmuuskopio isännälle (ilman kartan sumua): yhteyden palautus myös toiselta laitteelta */
function ncBackup(d,force){if(!NET.r)return;const now=Date.now(),x=Object.assign({},d);delete x.ex;delete x.at;const s=JSON.stringify(x);
  if(!force&&(s===NCH.bkS||now-NCH.bkT<NCH_BK_T*1000))return;NCH.bkS=s;NCH.bkT=now;x.at=d.at;if(d.ex&&(force||now-(NCH.exT||0)>NCHR_EX_T*1000)){x.ex=d.ex;NCH.exT=now;}netSend(NET.r,{t:'chs',d:x});}   /* v4.61 sumu rekisteriin harvemmin */
addEventListener('pagehide',()=>{try{ncSave();}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{ncSave();}catch(e){}});

/* ---------------- taso ja varusteet muille ---------------- */
function ncLv(id){if(typeof NET!=='undefined'&&id===NET.id)return typeof lvlInfo==='function'?lvlInfo().L:0;const i=NCH.pi.get(id);return i?i.l|0:0;}
function ncPiMine(){const pk=offId==='kalapakki'&&typeof offKey==='string'?(+offKey.split('#')[1]||0):0;return {l:lvlInfo().L,g:[offId||'',...backSpec],pk};}   /* v4.56 pk = kalapakin taso (ulkoasu) */   /* offId = näkyvä toisen käden esine (state.js updateGear) */
function ncPiClean(i){if(!i||typeof i!=='object')return null;const g=Array.isArray(i.g)?i.g.slice(0,8):[],it=v=>typeof v==='string'&&ITEMS[v]?v:'';
  return {l:clamp(i.l|0,0,LVL_MAX),g:[it(g[0]),it(g[1]),it(g[2]),it(g[3]),it(g[4]),it(g[5]),g[6]?1:0,g[7]===1||g[7]===2?g[7]:0],pk:clamp(i.pk|0,0,3)};}
function ncPiApply(id,i){i=ncPiClean(i);if(!i)return;NCH.pi.set(id,i);const o=typeof NP!=='undefined'&&NP.get(id);if(o)ncPiNew(o);if(typeof netMenuRender==='function'&&$('#menu')&&!$('#menu').hidden)netMenuRender();}
/* hahmo luotu tai tiedot muuttuivat (netplayers.js npGet) */
function ncPiNew(o){const i=NCH.pi.get(o.id);if(!i)return;const F=o.f;if(o.piL&&i.l>o.piL&&typeof gfiLevel==='function'&&F.g.visible)gfiLevel(F.g.position);o.piL=i.l;   /* v4.76 toisen tasonnousu näkyy Gigassa */
  const off=i.g[0],offK=off+'#'+(i.pk|0);if(offK!==(o.offK||'')){if(o.off&&o.off.parent)o.off.parent.remove(o.off);o.off=null;o.offId=off;o.offK=offK;if(off)try{o.off=ITEMS[off].cat==='shield'?makeShield(off):off==='kalapakki'&&typeof tkPakkiHeld==='function'?tkPakkiHeld({id:off,lv:i.pk|0,box:[]}):makeHeld(off);F.handL.add(o.off);}catch(e){o.off=null;}}   /* v4.56 kalapakki tasonsa näköisenä */
  const bk=i.g.slice(1).join('|');if(bk!==(o.bkK||'')){o.bkK=bk;if(!o.bk){o.bk=new THREE.Group();F.rig.add(o.bk);}try{o.bkH=backBuild(o.bk,i.g.slice(1));}catch(e){}}}
function ncPiTick(){if(!started||(NET.mode==='guest'&&!NETW.ready))return;const i=ncPiMine(),s=JSON.stringify(i);if(s===NCH.my)return;NCH.my=s;
  if(NET.mode==='guest')netSend(NET.r,{t:'pi',i});else for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'pi',id:NET.id,i});}
/* isäntä: liittyjälle kaikkien tiedot (net.js netHostJoin) */
function ncPis(c){if(NET.mode!=='host')return;const l=[[NET.id,ncPiMine()]];for(const [id,i] of NCH.pi)if(NET.conns.has(id))l.push([id,i]);netSend(c,{t:'pis',l});}

/* ---------------- yhteinen tappo (isäntä) ---------------- */
function ncHitMark(m){if(typeof NET==='undefined'||NET.mode!=='host')return;(m.hitL||(m.hitL={}))[m.hitBy||NET.id]=playTime;}
const ncBoss=m=>m.def&&(m.def.ai==='boss'||m.def.ai==='rboss');
function ncPart(m,id,T){const t=m.hitL&&m.hitL[id];if(t!=null&&playTime-t<=NCH_SHARE_T)return true;return ncBoss(m)&&!!T&&!T.dead&&dist2(T.pos.x,T.pos.z,m.pos.x,m.pos.z)<=NCH_BOSS_R*NCH_BOSS_R;}
function ncShareHost(m){return NET.mode==='host'&&!P.dead&&ncPart(m,NET.id,P);}
function ncShareIds(m){if(NET.mode!=='host')return 0;const by=m.hitBy||NET.id,l=[];for(const g of NET.conns.values()){if(!g.joined||g.id===by)continue;const T=typeof NMOB!=='undefined'&&NMOB.tg.get(g.id);if(ncPart(m,g.id,T))l.push(g.id);}return l.length?l:0;}

/* ---------------- hautakasat ---------------- */
const ncGrav=k=>NCH.gm.get(k)||null;
/* v4.62 käyttäjä: poissa olevan pelaajan hautakasa ei näy muille (ei kartalla, ei majakkaa, ei kerättävissä). Hylätty kasa (g.free) näkyy kaikille. */
function ncGraveShown(g){if(!ncOn()||!g.own||g.own==='h'||g.free||ncMine(g))return true;
  if(NET.mode==='host'){for(const c of NET.conns.values())if(c.joined&&(c.uid||'x'+c.id)===g.own)return true;return false;}return !!(NCH.onu&&NCH.onu.has(g.own));}
function ncMine(g){if(!g.own)return NET.mode!=='guest';return NET.mode==='host'?g.own==='h':g.own===ncUid();}
function ncGraveLabel(g){if(!ncOn()||ncMine(g))return '';return g.free?`Hautakasa: ${g.on||'toinen pelaaja'} (hylätty – kuka tahansa voi kerätä)`:`Hautakasa: ${g.on||'toinen pelaaja'} (vain hän voi kerätä)`;}
/* v4.57 HYLÄTTY HAUTAKASA (ideajono, PÄÄTÖS): toisen pelaajan kasa vapautuu kaikille, kun omistaja ei ole pelissä ja kasa on ollut olemassa
   NCH_GRAVE_FREE s isännän peliaikaa (ennen tavarat jäivät jumiin, jos omistaja ei palannut). Omistajan palatessa kasa on taas vain hänen.
   Isäntä päättää (g.free → {t:'gvf'}); isännän oma kasa ('h') ei vapaudu, koska isäntä on aina pelissä. */
const NCH_GRAVE_FREE=3600;
function ncGraveFreeNow(g){if(typeof NET==='undefined'||NET.mode!=='host'||!g||!g.own||g.own==='h')return false;
  for(const c of NET.conns.values())if(c.joined&&(c.uid||'x'+c.id)===g.own)return false;if(g.gt==null)g.gt=playTime;return playTime-g.gt>=NCH_GRAVE_FREE;}
function ncGraveFreeTick(){let ch=false;for(const g of graves){const f=ncGraveFreeNow(g);if(!!g.free!==f){g.free=f;ch=true;if(f&&typeof chatAdd==='function')chatAdd('',`Hautakasa (${g.on||'pelaaja'}) on hylätty – kuka tahansa voi nyt kerätä sen.`,true);}}
  if(ch)nwAll({t:'gvf',l:graves.filter(g=>g.gid).map(g=>[g.gid,g.free?1:0])});}
/* oma kuolema (player.js playerDie): isäntä merkitsee omakseen, vieras lähettää isännälle */
function netGraveMine(g){if(!ncOn()||!g)return;g.on=NET.name;
  if(NET.mode==='host'){g.own='h';return;}
  g.own=ncUid();g.cid=++NCH.gc;NCH.gq.set(g.cid,g);ncSave();   /* reppu tyhjänä talteen ennen lähetystä */
  netSend(NET.r,{t:'gvq',c:g.cid,x:nwR(g.x),y:nwR(g.y),z:nwR(g.z),dim:g.dim||'world',items:g.items});}
/* E hautakasaan (actions.js interact): true = käsitelty täällä */
function netGraveUse(g){if(!ncOn())return false;
  if(!ncMine(g)&&!g.free){msg(`Vain ${g.on||'kasan omistaja'} voi kerätä tämän hautakasan.`,'warn');return true;}
  if(NET.mode==='host')return false;   /* oma (tai hylätty, v4.57) kasa: kuten yksinpelissä */
  if(!g.gid){msg('Hautakasa on vielä matkalla isännälle – odota hetki.','warn');return true;}
  if(!fitsAll(g.items.filter(Boolean))){msg('Reppuun ei mahdu kaikkea – tee tilaa.','warn');return true;}
  if(NCH.gt&&performance.now()-NCH.gt.at<4000)return true;NCH.gt={k:g.gid,at:performance.now()};netSend(NET.r,{t:'gvt',k:g.gid});return true;}
function ncGraveRec(g){return [g.gid,nwR(g.x),nwR(g.y),nwR(g.z),g.dim||'world',g.own||'',g.on||'',g.items,g.cp?g.c||0:0,g.cp||'',g.free?1:0];}
/* isäntä: tunnisteet ja muutokset (uusi, tyhjeni, poistui) tapahtumina */
function ncHostGraves(){const add=[],chg=[],seen=new Set();
  for(const g of graves){if(!g.own){g.own='h';g.on=g.on||NET.name;}   /* yksinpelissä syntynyt kasa = maailman pelaajan (isäntä) */
    if(!g.gid){g.gid=++NCH.gn;NCH.gm.set(g.gid,g);g._gs=JSON.stringify(g.items);add.push(ncGraveRec(g));g.cp=null;}
    else{const s=JSON.stringify(g.items);if(s!==g._gs){g._gs=s;chg.push([g.gid,g.items]);}}seen.add(g.gid);}
  const del=[];for(const [k] of NCH.gm)if(!seen.has(k)){NCH.gm.delete(k);del.push(k);}
  if(add.length)nwAll({t:'gv+',l:add});if(chg.length)nwAll({t:'gvi',l:chg});if(del.length)nwAll({t:'gv-',l:del});}
/* isäntä ennen tilannekuvaa (net.js netHostJoin) */
function ncHostPrep(){if(NET.mode!=='host')return;if(!flags.wid)flags.wid=netCode()+netCode();ncHostGraves();}
function ncSnap(s){s.gv=graves.map(g=>g.gid||0);}
/* vieras lähti: maailma talteen (sen tavarat ja kasat ovat nyt maailmassa) */
function ncGone(pid,g){NCH.pi.delete(pid);{const r=g&&g.uid&&NCH.keep.get(g.uid);if(r&&g.joined){r.gone=Date.now();r.name=g.name;r.val=g.val?Object.assign({},g.val):null;}}   /* v4.53 pito */if(NET.mode==='host'&&g&&g.joined&&started&&curList==='mp'&&curSlot>=0&&typeof saveGame==='function')saveGame(true);}

/* ---------------- v4.53 yhteyden palautus (isäntä) ---------------- */
const ncNm=n=>String(n||'').toLowerCase();
function ncKeptVal(id){let n=0;const now=Date.now();for(const r of NCH.keep.values())if(r.gone&&r.val&&now-r.gone<=NCH_KEEP_T*1000)n+=r.val[id]|0;return n;}
function ncConnUid(u){for(const g of NET.conns.values())if(g.joined&&g.uid===u)return true;return false;}
/* hahmo siirtyi toiselle laitteelle, joka on pelissä → sama hahmo ei kahdesti */
function ncDupUid(u){const M=flags.nchm;if(!u||!M||typeof M!=='object')return false;const t=M[u];return !!t&&ncConnUid(t);}
function ncKeepFind(u){return u&&NCH.keep.get(u)||null;}   /* v4.61: vain tunnisteella – pelkkä nimi ei enää siirrä hahmoa (toinen laite = siirtokoodi) */
function ncKeepHas(u){const r=ncKeepFind(u);return !!(r&&r.gone)||!!(u&&NCHR[u]);}   /* lukko: palaava pelaaja pääsee (pito tai rekisteri) */
/* net.js netHostJoin ennen tilannekuvaa: palaavan pelaajan hahmo (isännän pito tai rekisteri, uudempi) ja arvoesineet */
function ncKeepTake(g){if(NET.mode!=='host'||!g||!g.uid)return null;const M=flags.nchm&&typeof flags.nchm==='object'?flags.nchm:null;
  const r=ncKeepFind(g.uid),R=NCHR[g.uid];
  if(!r&&!R){if(M&&M[g.uid])return {gone:1};return null;}
  if(M&&M[g.uid])delete M[g.uid];
  let val=null;if(r){val=r.gone&&r.val?r.val:null;r.gone=0;r.val=null;if(val)g.val=Object.assign({},val);}
  let d=null,at=0;if(r&&r.d){d=r.d;at=+r.at||0;}if(R&&R.d&&(+R.at||0)>=at){d=R.d;at=+R.at||0;}
  if(!d)return val?{val}:null;const o=Object.assign({},d);if(R&&R.ex&&!o.ex)o.ex=R.ex;
  return {d:o,at,mv:g.tcMv?1:0,auth:1,val};}
function ncKeepTick(){const now=Date.now();for(const [u,r] of NCH.keep)if(r.gone&&now-r.gone>NCH_KEEP_T*1000)NCH.keep.delete(u);}

/* ---------------- viestit ---------------- */
function netCharData(pid,d){const g=NET.conns.get(pid);switch(d.t){
  case 'pi':{const i=ncPiClean(d.i);if(!i)return true;ncPiApply(pid,i);nwAll({t:'pi',id:pid,i},pid);return true;}
  case 'chs':{if(!g||!g.uid||!d.d||typeof d.d!=='object'||d.d.v!==NCH_V)return true;let s='';try{s=JSON.stringify(d.d);}catch(e){return true;}if(s.length>300000)return true;   /* v4.53 varmuuskopio */
    const o=JSON.parse(s);const ex=typeof o.ex==='string'?o.ex:'';delete o.ex;o.wid=flags.wid||'';const r=NCH.keep.get(g.uid)||{uid:g.uid};Object.assign(r,{name:g.name,d:o,at:+o.at||Date.now(),gone:0});NCH.keep.set(g.uid,r);nchrPut(g,o,ex);return true;}
  case 'tcq':{if(!g||!g.uid)return true;const t=NCHR[g.uid]?nchrTcNew(g.uid):null;nwTo(pid,t?{t:'tc',c:t.c,x:t.t}:{t:'tc',err:'Hahmoasi ei ole vielä tallennettu – yritä hetken päästä.'});return true;}   /* v4.61 siirtokoodi itselle */
  case 'bkq':{if(!g||!g.uid)return true;const R=NCHR[g.uid],now=performance.now();if(!R||!R.bk){nwTo(pid,{t:'bk',err:'Isäntä ei ole antanut sinulle varmuuskopio-oikeutta.'});return true;}if(now-(g.bkT||-1e9)<10000)return true;g.bkT=now;
    bkMake('mp',curSlot).then(c=>{if(!c||!NET.conns.has(pid))return;nwTo(pid,{t:'bk',c});chatAdd('',`${g.name} otti maailmasta varmuuskopion.`,true);});return true;}   /* v4.61 varmuuskopio isännän luvalla */
  case 'gvq':{if(!g||typeof d.c!=='number'||!nwFin(d.x,d.y,d.z))return true;const items=nwItems(d.items).filter(Boolean);if(!items.length)return true;
    makeGrave({x:d.x,y:d.y,z:d.z,items,dim:typeof d.dim==='string'?d.dim:'world',own:g.uid||'x'+pid,on:g.name});const gr=graves[graves.length-1];gr.c=d.c;gr.cp=pid;gr.gt=playTime;ncHostGraves();return true;}
  case 'gvt':{const gr=ncGrav(d.k),gp=typeof nwGuestPos==='function'?nwGuestPos(pid):null;let why='';
    if(!gr||!graves.includes(gr))why='Hautakasaa ei enää ole.';else if(!g||gr.own!==(g.uid||'x'+pid)&&!ncGraveFreeNow(gr))why=`Vain ${gr.on||'kasan omistaja'} voi kerätä tämän hautakasan.`;
    else if(!gp||dist2(gp.x,gp.z,gr.x,gr.z)>NCH_GRAVE_R*NCH_GRAVE_R)why='Liian kaukana.';
    if(why){nwTo(pid,{t:'gvn',k:d.k,why});return true;}
    const items=gr.items.filter(Boolean);gr.items.length=0;graveVanish(gr);ncHostGraves();nwTo(pid,{t:'gvk',k:d.k,items});return true;}
  }return false;}
const NCH_GT=new Set(['pi','pis','gv+','gv-','gvi','gvk','gvn','gvf']);
function netCharDataG(d){if(d.t==='tc'||d.t==='bk'||d.t==='bkr'){nchrDataG(d);return true;}
  if(d.t==='onu'){NCH.onu=new Set(Array.isArray(d.l)?d.l.filter(x=>typeof x==='string').slice(0,16):[]);return true;}   /* v4.62 pelissä olevat (hautakasojen näkyvyys) */   /* v4.61 siirtokoodi ja varmuuskopio (ei odota maailmaa) */
  if(!NCH_GT.has(d.t))return false;
  if(d.t!=='pi'&&d.t!=='pis'&&!(started&&NETW.ready&&NCH.base)){if(NCH.buf.length<NCH_BUF)NCH.buf.push(d);return true;}   /* maailma latautuu vielä */
  const L=Array.isArray(d.l)?d.l:[];
  switch(d.t){
  case 'pi':if(typeof d.id==='string'&&d.id!==NET.id)ncPiApply(d.id,d.i);break;
  case 'pis':for(const e of L)if(Array.isArray(e)&&typeof e[0]==='string'&&e[0]!==NET.id)ncPiApply(e[0],e[1]);break;
  case 'gv+':for(const r of L){if(!Array.isArray(r))continue;const [k,x,y,z,dim,own,on,items,c,cp,fr]=r;if(!k||NCH.gm.has(k)||!nwFin(x,y,z))continue;
      let g=null;if(cp===NET.id&&c)g=NCH.gq.get(c)||null;
      if(g){NCH.gq.delete(c);if(!graves.includes(g))continue;}   /* oma kasa perillä */
      else{makeGrave({x,y,z,items:nwItems(items),dim:typeof dim==='string'?dim:'world',own:String(own||''),on:netCleanName(on)});g=graves[graves.length-1];}
      g.gid=k;g.own=String(own||'');g.on=netCleanName(on)||g.on;g.free=!!fr;NCH.gm.set(k,g);}break;
  case 'gvf':for(const e of L){if(!Array.isArray(e))continue;const g=ncGrav(e[0]);if(g)g.free=!!e[1];}break;   /* v4.57 hylätty kasa */
  case 'gvi':for(const [k,items] of L.filter(Array.isArray)){const g=ncGrav(k);if(g)g.items=nwItems(items);}break;
  case 'gv-':for(const k of L){const g=ncGrav(k);NCH.gm.delete(k);if(!g||!graves.includes(g))continue;
      if(g.mesh&&g.mesh.visible&&dist2(g.x,g.z,P.pos.x,P.pos.z)<60*60)graveVanish(g);else removeGrave(g);}break;
  case 'gvk':{NCH.gt=null;const items=nwItems(d.items).filter(Boolean);for(const s of items)nwGive(s.id,s.n,s.q||1);if(items.length){msg('Sait tavarasi takaisin.','loot');sfx('pickup');}ncSave();break;}
  case 'gvn':NCH.gt=null;if(d.why)msg(String(d.why).slice(0,90),'warn');break;
  }return true;}

/* ---------------- tick (net.js netTick) ---------------- */
function ncTick(dt){if(!ncOn())return;NCH.t-=dt;if(NCH.t>0)return;NCH.t=NCH_TICK;ncPiTick();
  if(NET.mode==='host'){ncKeepTick();{const l=[...NET.conns.values()].filter(c=>c.joined).map(c=>c.uid||'x'+c.id).sort().join(',');if(l!==NCH.onuS){NCH.onuS=l;nwAll({t:'onu',l:l?l.split(','):[]});}}NCH.gsT-=NCH_TICK;if(NCH.gsT<=0&&typeof nwAny==='function'&&nwAny()){NCH.gsT=NCH_GSCAN;ncHostGraves();}return;}
  if(!NCH.base)return;NCH.full-=NCH_TICK;
  const s=JSON.stringify(inv)+'|'+(flags.xp|0)+'|'+(P.dead?1:0)+'|'+(typeof netSaveOk==='function'&&netSaveOk()?1:0);
  if(s!==NCH.sig||NCH.full<=0){NCH.sig=s;ncSave();}}

/* ---------------- v4.61 HAHMOREKISTERI (docs/MONINPELI.md › Vaihe 9) ----------------
   Isäntä säilyttää jokaisen vieraan hahmon maailman tallennuksessa (NCHR → serialize nchr; ei tilannekuvassa vieraille). Päivittyy vieraan
   varmuuskopiosta 'chs'. Liittyessä isännän kopio ratkaisee (ncKeepTake auth). Toinen laite: siirtokoodi (24 h, kertakäyttöinen) isännältä
   (Pelaajat-valikko) tai itse pelin aikana ('tcq'); liittyessä hello.tc → nchrMove (hahmo, pito, hautakasat, vanhalle hautakivi flags.nchm).
   Varmuuskopio-oikeus (bk): vieras voi pyytää isännältä maailman varmuuskopion ('bkq' → 'bk'). */
const NCHR_MAX=40,NCHR_TC_T=24*3600*1000,NCHR_EX_T=60;
let NCHR={};
function nchrClean(r){if(!r||typeof r!=='object'||!r.d||typeof r.d!=='object')return null;
  return {n:netCleanName(r.n)||'Pelaaja',l:r.l|0,at:+r.at||0,d:r.d,ex:typeof r.ex==='string'?r.ex:'',tc:r.tc&&typeof r.tc.c==='string'?{c:netCleanCode(r.tc.c),t:+r.tc.t||0}:null,bk:r.bk?1:0,lk:r.lk&&typeof r.lk==='object'?{s:r.lk.s|0,c:+r.lk.c|0}:null,an:r.an===0?0:1};}
function nchrIn(x){NCHR={};if(!x||typeof x!=='object')return;for(const u in x){const r=nchrClean(x[u]);if(ncUidClean(u)&&r)NCHR[u]=r;}}
function nchrOut(){return Object.keys(NCHR).length?NCHR:null;}
function nchrLvl(x){let L=1;while(L<LVL_MAX&&x>=needXp(L)){x-=needXp(L);L++;}return L;}
function nchrN(){return Object.keys(NCHR).length;}
function nchrTrim(){const k=Object.keys(NCHR);if(k.length<=NCHR_MAX)return;k.sort((a,b)=>(NCHR[a].at||0)-(NCHR[b].at||0));for(const u of k.slice(0,k.length-NCHR_MAX))if(!ncConnUid(u))delete NCHR[u];}
function nchrPut(g,o,ex){if(NET.mode!=='host'||!g||!g.uid)return;const R=NCHR[g.uid]||(NCHR[g.uid]={tc:null,bk:0,ex:''});
  R.n=g.name;if(g.lk){R.lk={s:g.lk.s,c:g.lk.c};R.an=g.lk.g?1:0;}   /* v4.65 isäntä muistaa ulkonäön; an = arvottu nimi */R.at=+o.at||Date.now();R.d=o;const pi=NCH.pi.get(g.id);if(pi)R.l=pi.l|0;else if(o.pf)R.l=nchrLvl(o.pf.xp|0);if(ex)R.ex=ex;nchrTrim();}
const nchrFmt=c=>{c=netCleanCode(c);return c.length===6?c.slice(0,3)+'-'+c.slice(3):c;};
function nchrTcFind(c){c=netCleanCode(c);if(c.length!==NET_CODE_N)return '';const now=Date.now();for(const u in NCHR){const t=NCHR[u].tc;if(t&&t.c===c&&t.t>now)return u;}return '';}
function nchrTcNew(u,R){R=R||NCHR[u];if(!R)return null;let c='';for(let i=0;i<20;i++){c=netCode();if(!nchrTcFind(c))break;}R.tc={c,t:Date.now()+NCHR_TC_T};if(R===NCHR[u]&&typeof nwSaveSoon==='function')nwSaveSoon();return R.tc;}
/* siirto uudelle laitteelle (isäntä, hello.tc): kaikki vanhan tunnisteen tiedot uudelle, vanha saa hautakiven */
function nchrMove(old,nu){if(!old||!nu||old===nu)return false;const R=NCHR[old];if(!R)return false;delete NCHR[old];R.tc=null;NCHR[nu]=R;
  const r=NCH.keep.get(old);if(r){NCH.keep.delete(old);r.uid=nu;NCH.keep.set(nu,r);}
  const F=flags.nchm&&typeof flags.nchm==='object'?flags.nchm:(flags.nchm={});F[old]=nu;for(const k in F)if(F[k]===old)F[k]=nu;delete F[nu];
  for(const q of graves)if(q.own===old)q.own=nu;if(typeof ncHostGraves==='function')ncHostGraves();if(typeof nwSaveSoon==='function')nwSaveSoon();return true;}
/* vieras: siirtokoodi itselle ja varmuuskopio-oikeus */
function netTcAsk(){if(typeof NET==='undefined'||NET.mode!=='guest'||!NET.r)return false;const n=performance.now();if(n-(NET.tcT||-1e9)<3000)return false;NET.tcT=n;netSend(NET.r,{t:'tcq'});return true;}
function netBkAsk(){if(typeof NET==='undefined'||NET.mode!=='guest'||!NET.r||!NET.bkOk)return false;const n=performance.now();if(n-(NET.bkT||-1e9)<10000)return false;NET.bkT=n;netSend(NET.r,{t:'bkq'});return true;}
function nchrDataG(d){if(NET.mode!=='guest')return;
  if(d.t==='tc'){if(d.err){NET.tcMine=null;netStatus(String(d.err).slice(0,120));}else{NET.tcMine={c:netCleanCode(d.c),t:+d.x||0};netStatus('');}if(typeof netMenuRender==='function')netMenuRender();return;}
  if(d.t==='bkr'){NET.bkOk=!!d.on;if(typeof renderSettings==='function'&&$('#settings')&&!$('#settings').hidden&&setTab==='save')renderSettings();return;}
  if(d.t==='bk'){const e=$('#ioMsg'),t=$('#saveCode');if(d.err){if(e)e.textContent=String(d.err).slice(0,120);return;}if(typeof d.c!=='string')return;NET.bkCode=d.c;if(t)t.value=d.c;if(e)e.textContent=`Varmuuskopio saatu (${d.c.length} merkkiä) – kopioi tai tallenna tiedostoon.`;}}
/* isäntä: oikeuden tieto vieraalle (liittyessä ja muuttuessa) */
function nchrBkSend(pid){const g=NET.conns.get(pid);if(NET.mode!=='host'||!g||!g.joined)return;const R=g.uid&&NCHR[g.uid];netSend(g.r,{t:'bkr',on:R&&R.bk?1:0});}
/* Pelaajat-valikko: maailman rekisteri luettavaksi / muokattavaksi (avattu maailma elävänä, muuten tallennuksesta) */
function nchrOf(i){if(isCurWorld('mp',i))return NCHR;const d=listData('mp',i);const o={};if(d&&d.nchr&&typeof d.nchr==='object')for(const u in d.nchr){const r=nchrClean(d.nchr[u]);if(r)o[u]=r;}return o;}
function nchrEdit(i,fn){if(isCurWorld('mp',i)){const r=fn(NCHR);if(NET.mode==='host'&&typeof saveGame==='function')saveGame(true);return r;}
  const d=listData('mp',i);if(!d)return null;const o=d.nchr&&typeof d.nchr==='object'?d.nchr:(d.nchr={});for(const u in o){const r=nchrClean(o[u]);if(r)o[u]=r;else delete o[u];}
  const r=fn(o);if(!Object.keys(o).length)delete d.nchr;try{localStorage.setItem(mpKey(i),JSON.stringify(d));}catch(e){}return r;}

