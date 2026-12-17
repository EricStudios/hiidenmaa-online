'use strict';
/* Hiidenmaa Online – netcoop.js (v4.54 = m0.11, vaihe 7: yhteispelin työkalut). Suunnitelma: docs/MONINPELI.md › Vaihe 7.
   Kaikki palaa heti, kun NET.mode==='off' (yksinpeli ennallaan). Isäntä päättää, vieras pyytää; viestit vain muuttuessa.
   - PELAAJAT KARTALLA: muut saman tilan pelaajat isolla kartalla (nimi) ja minikartalla (ui.js mapMarkers → netMapPlayers). Väri pelaajan mukaan, kuollut = risti.
   - PELAAJALISTA: pito-näppäin BIND.plist (O) / mobiilissa Lisää › Pelaajat: nimi, taso, terveys, missä (saarella, Hautakumpu, ulottuvuus, sängyssä, kuollut), viive.
   - YHTEYDEN VIIVE: isäntä mittaa vieraat {t:'png'} → {t:'pog'} (NCO_PING_T), lista kaikille {t:'lat'} vain muuttuessa (pyöristys NCO_LAT_Q). Huono yhteys keltainen/punainen.
   - POTKAISU (PÄÄTÖS): isäntä voi poistaa pelaajan (Moninpeli-valikon pelaajalista). Hahmo tallentuu pelaajalle kuten poistuessa; paluu estetty saman istunnon
     ajan (tunniste ja nimi, NCO.ban) – uusi koodi tai moninpelin sulkeminen nollaa. Ei "Yhdistä uudelleen" -nappia.
   - PVP-ASETUS (PÄÄTÖS): maailmakohtainen flags.pvpOff (oletus PvP päällä kuten v4.50). Isäntä vaihtaa valikosta → kaikille {t:'pvp'}; pois päältä
     lyönnit ja nuolet eivät osu pelaajiin (netpvp.js pvTargets + isännän tarkistus netPvpData). */
const NCO_PING_T=2,NCO_LAT_Q=10,NCO_LIST_T=.25,NCO_LAT_BAD=250,NCO_LAT_AWFUL=600,NCO_KICK_T=400;
const NCO_COL=['#6fc3e8','#f0c35a','#b994ee','#86dc9a','#ef8f7a','#e8e2d0'];
const NCO={mode:'off',lat:new Map(),pend:new Map(),k:0,pT:0,sent:'',ban:new Set(),tired:new Set(),open:false,mob:false,el:null,lT:0,html:''};
function ncoOn(){return typeof NET!=='undefined'&&NET.mode!=='off';}
function ncoPvpOff(){return ncoOn()&&!!(typeof flags!=='undefined'&&flags&&flags.pvpOff);}
function ncoName(id){return id===NET.id?NET.name:NET.names.get(id)||(id===NET.hostId?NET.hostName:'')||'Pelaaja';}
function ncoIds(){const l=[...NET.names.keys()];if(!l.includes(NET.id))l.unshift(NET.id);return l;}
function ncoCol(id){const i=Math.max(0,ncoIds().indexOf(id));return NCO_COL[i%NCO_COL.length];}

/* ---------------- kartta (ui.js mapMarkers) ---------------- */
function ncoLast(o){const B=o&&o.buf;return B&&B.length?B[B.length-1]:null;}
function netMapPlayers(g,pt,sx){if(!ncoOn()||P.inDun||typeof NP==='undefined')return;ncoPinDraw(g,pt,sx);   /* v4.57 karttamerkit */
  for(const o of NP.values()){const s=ncoLast(o);if(!s||s.d)continue;const [x,y]=pt(s.x,s.z),r=sx>1?6:4,dead=s.f&16;
    g.save();g.translate(x,y);g.lineWidth=1.6;g.strokeStyle='rgba(12,9,6,.9)';g.fillStyle=ncoCol(o.id);
    if(dead){g.strokeStyle=ncoCol(o.id);g.lineWidth=2.4;g.beginPath();g.moveTo(-r,-r);g.lineTo(r,r);g.moveTo(r,-r);g.lineTo(-r,r);g.stroke();}
    else{g.rotate(-(s.r||0));   /* v4.58 kärki (+y) = katsesuunta (sin r, cos r); ennen +π → nuoli kulki takaperin (KORJAUKSET 228) */g.beginPath();g.moveTo(0,r*1.5);g.lineTo(r,-r*.8);g.lineTo(0,-r*.3);g.lineTo(-r,-r*.8);g.closePath();g.fill();g.stroke();}
    g.restore();
    if(sx>1){const nm=ncoName(o.id);g.save();g.font=`700 ${typeof mapFs==='function'?mapFs(12):12}px Alegreya Sans, sans-serif`;g.textAlign='center';g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=3;
      g.fillStyle=ncoCol(o.id);g.fillText(nm,x,y-r*1.6-3);g.restore();}}}

/* ---------------- pelaajalista ---------------- */
function ncoWhere(d,fl,me){if(fl&16)return ['Kaatunut','dead'];if(fl&(typeof NS_FLAG!=='undefined'?NS_FLAG:131072))return ['Sängyssä','bed'];
  if(!d)return ['Saarella',''];if(d==='dun')return ['Hautakummussa','dun'];const R=typeof REALMS!=='undefined'&&REALMS[d];return [R?R.n:'Syvyyksissä','dun'];}
function ncoRow(id){const me=id===NET.id;let hp=1,d='',fl=0;
  if(me){hp=P.dead?0:clamp(P.hp/maxHp(),0,1);d=P.inDun?String(P.realm||'dun'):'';fl=(P.dead?16:0)|(typeof nsFlags==='function'?nsFlags():0);}
  else{const s=ncoLast(typeof NP!=='undefined'&&NP.get(id));if(s){hp=s.f&16?0:(s.hp==null?1:+s.hp);d=s.d;fl=s.f;}}
  const w=ncoWhere(d,fl,me),host=NET.mode==='host'?me:id===NET.hostId,L=host?null:NCO.lat.get(id);
  const lt=L==null?(host?'isäntä':'–'):L+' ms',lc=L==null?'':L>=NCO_LAT_AWFUL?' bad':L>=NCO_LAT_BAD?' warn':'';
  return `<div class="nclR${me?' me':''}"><i style="background:${ncoCol(id)}"></i><b>${esc(ncoName(id))}</b>`
    +`<span class="nclHp"><u style="width:${Math.round(hp*100)}%"></u></span><span class="nclW ${w[1]}">${w[0]}</span><span class="nclLat${lc}">${lt}</span></div>`;}
function ncoListHtml(){const ids=ncoIds(),pv=flags&&flags.pvpOff?'PvP pois päältä':'PvP päällä';
  return `<div class="nclH">Pelaajat ${ids.length} / ${NET_MAX}<span>${pv}</span></div>`+ids.map(ncoRow).join('');}
function ncoListEl(){if(NCO.el)return NCO.el;const e=document.createElement('div');e.id='netList';e.hidden=true;const h=$('#hud')||document.body;h.appendChild(e);NCO.el=e;return e;}
function ncoListTick(dt){const want=ncoOn()&&started&&state==='play'&&!openPanel&&(NCO.mob||kd('plist'));
  const e=NCO.el||(want?ncoListEl():null);if(!e)return;if(!want){if(!e.hidden)e.hidden=true;return;}
  if(e.hidden){e.hidden=false;NCO.lT=0;}NCO.lT-=dt;if(NCO.lT>0)return;NCO.lT=NCO_LIST_T;const h=ncoListHtml();if(h!==NCO.html){NCO.html=h;e.innerHTML=h;}}
function ncoMobToggle(){if(!ncoOn())return;NCO.mob=!NCO.mob;}   /* mobile.js Lisää › Pelaajat */

/* ---------------- viive ---------------- */
function ncoPingTick(dt){NCO.pT-=dt;if(NCO.pT>0)return;NCO.pT=NCO_PING_T;const now=performance.now();
  for(const g of NET.conns.values()){if(!g.joined)continue;const p=NCO.pend.get(g.id);if(p&&now-p.t>NCO_PING_T*3000){NCO.lat.set(g.id,Math.round((now-p.t)/NCO_LAT_Q)*NCO_LAT_Q);}   /* vastaus myöhässä: näytetään odotettu aika */
    if(!p||now-p.t>NCO_PING_T*1000){const k=++NCO.k;NCO.pend.set(g.id,{k,t:now});nwTo(g.id,{t:'png',k});}}
  for(const id of [...NCO.lat.keys()])if(!NET.conns.has(id))NCO.lat.delete(id);
  const o={};for(const [id,v] of NCO.lat)o[id]=v;const s=JSON.stringify(o);if(s!==NCO.sent){NCO.sent=s;nwAll({t:'lat',l:o});}}

/* ---------------- potkaisu ja PvP-asetus (isäntä) ---------------- */
function ncoBanKey(u,n){return [u?'u:'+u:'',n?'n:'+String(n).toLowerCase():''];}
function ncoBanned(u,n){const [a,b]=ncoBanKey(u,n);return (!!a&&NCO.ban.has(a))||(!!b&&NCO.ban.has(b));}   /* net.js hello */
function netKick(pid){if(NET.mode!=='host')return false;const g=NET.conns.get(pid);if(!g)return false;for(const k of ncoBanKey(g.uid,g.name))if(k)NCO.ban.add(k);
  netSend(g.r,{t:'kick'});setTimeout(()=>{try{g.r&&g.r.close();}catch(e){}},NCO_KICK_T);msg(`${g.name||'Pelaaja'} poistettiin pelistä.`.slice(0,90),'warn');return true;}
function netPvpSet(off){if(NET.mode!=='host')return false;flags.pvpOff=off?1:0;if(!off)delete flags.pvpOff;nwAll({t:'pvp',off:off?1:0});ncoPvpMsg(off);return true;}
function ncoPvpMsg(off){msg(off?'PvP pois päältä: pelaajat eivät voi satuttaa toisiaan.':'PvP päällä: pelaajat voivat satuttaa toisiaan.',off?'loot':'warn');}

/* ---------------- viestit ---------------- */
function netCoopData(pid,d){switch(d.t){
  case 'pog':{const p=NCO.pend.get(pid);if(p&&p.k===(d.k|0)){NCO.pend.delete(pid);const ms=performance.now()-p.t,o=NCO.lat.get(pid);
    NCO.lat.set(pid,Math.round((o==null?ms:o*.6+ms*.4)/NCO_LAT_Q)*NCO_LAT_Q);}return true;}
  case 'pin':ncoPinHost(pid,d);return true;   /* v4.57 karttamerkki */
  case 'bd':{const g=NET.conns.get(pid);if(g&&g.joined&&typeof d.ty==='string')netMercyAdd(ncoMercyKey(g),d.ty,d.c|0);return true;}   /* v4.55 armosääntö */
  }return false;}
function netCoopDataG(d){switch(d.t){
  case 'btr':{if(typeof d.ty==='string'&&MOBDEF[d.ty]){NCO.tired.add(d.ty);if(typeof d.m==='string')msg(d.m.slice(0,90),'warn');}return true;}
  case 'png':nwUp({t:'pog',k:d.k|0});return true;
  case 'pin':if(typeof d.id==='string'&&nwFin(+d.x,+d.z))ncoPinSet(d.id,+d.x,+d.z);return true;
  case 'lat':{NCO.lat.clear();if(d.l&&typeof d.l==='object')for(const k of Object.keys(d.l).slice(0,16)){const v=+d.l[k];if(isFinite(v)&&v>=0)NCO.lat.set(k,Math.min(99990,Math.round(v)));}return true;}
  case 'pvp':{const off=!!d.off;if(!!flags.pvpOff===off)return true;if(off)flags.pvpOff=1;else delete flags.pvpOff;if(started)ncoPvpMsg(off);return true;}
  case 'kick':if(typeof netGuestEnd==='function'){NET.kicked=true;netGuestEnd('Isäntä poisti sinut pelistä. Hahmosi on tallessa.',false);NET.reCode='';}return true;   /* ei Yhdistä uudelleen -nappia */
  }return false;}

/* ---------------- tick (net.js netTick) ---------------- */
function netCoopTick(dt){if(NCO.mode!==NET.mode){NCO.mode=NET.mode;{const e=document.getElementById('mapPinHint');if(e){e.hidden=NET.mode==='off';e.textContent=(typeof MOB!=='undefined'&&MOB.on?'Pitkä painallus':'Oikea klikkaus')+': merkitse paikka muille';}}   /* v4.57 karttamerkki */if(NET.mode==='off'&&NCO.pins)NCO.pins.clear();NCO.lat.clear();NCO.pend.clear();NCO.sent='';NCO.mob=false;NCO.html='';NCO.tired.clear();if(NET.mode==='off')NCO.ban.clear();}
  if(NET.mode==='off'){if(NCO.el&&!NCO.el.hidden)NCO.el.hidden=true;return;}
  if(NET.mode==='host'){ncoPingTick(dt);netPlaqTick(dt);NCO.gfT=(NCO.gfT||0)-dt;if(NCO.gfT<=0){NCO.gfT=5;if(typeof ncGraveFreeTick==='function')ncGraveFreeTick();}}   /* v4.57 hylätyt hautakasat */ncoListTick(dt);}

/* ---------------- v4.55 ARMOSÄÄNTÖ MONINPELISSÄ (käyttäjä 16.12.) ----------------
   Yksinpelissä pomo lakkaa palauttamasta terveyttään, kun pelaaja on kaatunut sille BOSS_MERCY kertaa (vartija 5, muut 3). Moninpelissä jokaisen
   paikalla olevan pelaajan pitää kaatua samalle pomolle NB_MERCY_N (2) kertaa. Omat kaatumiset flags.bdMine[tyyppi] (pelaajan oma, NCH_PF);
   vieras ilmoittaa isännälle {t:'bd'}; isäntä kirjaa flags.bossDP[tyyppi][uid] ja tarkistaa (netMercyCheck: kuolema, liittyminen/lähtö 1 s välein).
   Kun ehto täyttyy, flags.bossDeaths[tyyppi] nostetaan yksinpelin rajaan → bossTired (mobs.js) pysyy totena kuten yksinpelissä, ja kaikille ilmoitus {t:'btr'}.
   Moninpelissä pelaajan omat kaatumiset eivät kasvata flags.bossDeaths:ia (muuten isäntä yksin täyttäisi yksinpelin säännön). */
const NB_MERCY_N=2;
function ncoMercyKey(g){return g.uid||g.id;}
function netBossDeath(kb){if(typeof NET==='undefined'||NET.mode==='off'||!kb)return null;
  const B=flags.bdMine||(flags.bdMine={}),c=B[kb.type]=(B[kb.type]|0)+1,tired=bossTired(kb.type)||NCO.tired.has(kb.type);
  if(NET.mode==='host'){netMercyAdd(typeof ncUid==='function'?ncUid():'host',kb.type,c);}else if(NET.r)netSend(NET.r,{t:'bd',ty:kb.type,c});
  return {n:kb.def.n,c,t:kb.type,mn:NB_MERCY_N,mp:1,tired:tired||bossTired(kb.type)};}
function netMercyAdd(uid,type,c){if(!MOBDEF[type]||!(MOBDEF[type].ai==='boss'||MOBDEF[type].ai==='rboss'))return;const D=flags.bossDP||(flags.bossDP={}),T=D[type]||(D[type]={});
  T[uid]=Math.max(T[uid]|0,clamp(c|0,0,99));netMercyCheck(type);}
function netMercyCheck(only){if(NET.mode!=='host'||!flags.bossDP)return;const ids=[typeof ncUid==='function'?ncUid():'host'];for(const g of NET.conns.values())if(g.joined)ids.push(ncoMercyKey(g));
  if(ids.length<2)return;   /* yksin isännöidessä yksinpelin sääntö (pelaajan omat kaatumiset eivät kuitenkaan kerry flags.bossDeaths:iin) */
  for(const type of only?[only]:Object.keys(flags.bossDP)){const T=flags.bossDP[type];if(!T||bossTired(type))continue;if(!ids.every(u=>(T[u]|0)>=NB_MERCY_N))continue;
    const B=flags.bossDeaths||(flags.bossDeaths={});B[type]=Math.max(B[type]|0,bossMercyN(type));const n=MOBDEF[type].n,m=`${n} on uupunut – se ei enää palauta terveyttään.`;
    msg(m,'warn');nwAll({t:'btr',ty:type,m});}}
function ncoMercyTxt(bk){if(bk.tired)return `<b>${bk.n} on uupunut.</b> Se ei enää palauta terveyttään – jatkakaa siitä, mihin jäitte!`;
  return bk.c>=bk.mn?`<b>${bk.n} on kaatanut sinut ${bk.c} kertaa.</b> Kun jokainen pelaaja on kaatunut sille ${bk.mn} kertaa, se ei enää palauta terveyttään.`
    :`<b>${bk.n} kaatoi sinut (${bk.c}/${bk.mn}).</b> Kun jokainen pelaaja on kaatunut sille ${bk.mn} kertaa, se ei enää palauta terveyttään.`;}

/* ---------------- v4.56 SANKARIN LAATTA MONINPELISSÄ ----------------
   Ennen jokainen näki laatassa oman nimensä ja tasonsa (pieces.js heroPlaqueDraw luki paikallisen pName/playerLevel). Nyt isäntä merkitsee rakentajan
   (p.data.hn nimi, hu tunniste, hl taso; vieraan rakentama: NETW.by), päivittää tason ja nimen NCO_PLAQ_T s välein ja tieto kulkee rakennuksen tietona (pieceSaveData).
   Yksinpelissä rakennetut (ei hn) merkitään isännän omiksi, kun maailma avataan moninpeliin. */
const NCO_PLAQ_T=2;
function ncoSelfOwner(){return {hn:String(NET.name||(typeof pName==='function'&&pName())||'Seikkailija').slice(0,20),hu:typeof ncUid==='function'?ncUid():'',hl:playerLevel()};}
function netPlaqOwner(p){if(typeof NET==='undefined'||NET.mode!=='host'||!p||p.data.hn)return;const g=NETW.by&&NET.conns.get(NETW.by);
  Object.assign(p.data,g?{hn:String(g.name||'Vieras').slice(0,20),hu:g.uid||g.id,hl:Math.max(1,typeof ncLv==='function'?ncLv(g.id):1)}:ncoSelfOwner());}
function netPlaqTick(dt){NCO.plT=(NCO.plT||0)-dt;if(NCO.plT>0)return;NCO.plT=NCO_PLAQ_T;let ch=false;const me=typeof ncUid==='function'?ncUid():'';
  for(const p of pieces){if(p.t!=='sankarinlaatta')continue;const D=p.data;if(!D.hn){Object.assign(D,ncoSelfOwner());ch=true;continue;}
    let L=0,n='';if(D.hu===me){L=playerLevel();n=ncoSelfOwner().hn;}else for(const g of NET.conns.values())if(g.joined&&(g.uid||g.id)===D.hu){L=typeof ncLv==='function'?ncLv(g.id):0;n=String(g.name||'').slice(0,20);}
    if(L>0&&L!==D.hl){D.hl=L;ch=true;}if(n&&n!==D.hn){D.hn=n;ch=true;}}
  if(ch&&typeof heroPlaqueRefresh==='function')heroPlaqueRefresh();}

/* ---------------- v4.56 KALASTAJAN KIRJA MONINPELISSÄ (käyttäjä 17.12.) ----------------
   PÄÄTÖS: kirja on tavallinen valmistettava esine (työpenkki: nahka + puu), ja sen sivut näyttävät aina LUKIJAN oman saaliin (flags.fish on pelaajan oma, NCH_PF).
   Siksi kirjaa ei sidota omistajaan eikä tehdä katoamattomaksi: kadonnut kirja ei vie tietoja, ja uuden voi tehdä milloin vain. Toisen kirjaa lukiessa näkyy oma
   saalis – kansilehdellä lukijan nimi ja selitys, jottei se hämmennä. Yksinpelissä ei muutosta. */
function ncoBookNote(){if(typeof NET==='undefined'||NET.mode==='off')return '';const nm=(typeof pName==='function'&&pName())||NET.name||'';
  return `<p class="fbS">${nm?'Lukija: <b>'+esc(nm)+'</b> · ':''}Kirja näyttää aina lukijan oman saaliin. Kadonneen kirjan voi tehdä uudelleen työpenkillä – tiedot eivät katoa.</p>`;}


/* ---------------- v4.57 CHAT-MYKISTYS (ideajono, PÄÄTÖS: toteutettu) ----------------
   Moninpeli-näkymän pelaajarivillä Mykistä / Poista mykistys: kyseisen pelaajan chat-viestit eivät näy sinulle. Vain omassa selaimessa ja istunnon ajan
   (pelaaja tunnistetaan yhteyden tunnisteella); muut näkevät viestit normaalisti. Järjestelmäviestit (liittyi, nukkumaan…) näkyvät aina. */
function ncoMuted(id){return !!id&&!!NCO.mute&&NCO.mute.has(String(id));}
function ncoMuteToggle(id){if(!id)return;NCO.mute=NCO.mute||new Set();id=String(id);const nm=NET.names.get(id)||'Pelaaja';
  if(NCO.mute.has(id)){NCO.mute.delete(id);netStatus(`${nm}: chat-viestit näkyvät taas.`);}else{NCO.mute.add(id);netStatus(`${nm} mykistetty – hänen viestinsä eivät näy sinulle.`);}}

/* ---------------- v4.57 YHTEINEN KARTTAMERKKI "tule tänne" (ideajono, PÄÄTÖS: toteutettu) ----------------
   Iso kartta (M): oikea klikkaus (puhelimella pitkä painallus) merkitsee paikan kaikkien kartalle ja minikartalle NCO_PIN_T s ajaksi,
   pelaajan värillä; chatissa kullekin oma suunta ja matka. Yksi merkki per pelaaja (uusi korvaa vanhan), tahti NCO_PIN_GAP s. Isäntä välittää. */
const NCO_PIN_T=120,NCO_PIN_GAP=2,NCO_PIN_HOLD=550;
function ncoPinXY(cx,cy){const c=$('#bigmap'),r=c.getBoundingClientRect(),v=mapView(),fx=(cx-r.left)/r.width,fy=(cy-r.top)/r.height;return [v.x0+fx*v.sw-HALF,v.y0+fy*v.sw-HALF];}
function ncoPinSet(id,x,z){if(!isFinite(x)||!isFinite(z))return;NCO.pins=NCO.pins||new Map();x=clamp(x,-HALF,HALF);z=clamp(z,-HALF,HALF);NCO.pins.set(String(id),{x,z,t:performance.now()+NCO_PIN_T*1000});
  const dx=x-P.pos.x,dz=z-P.pos.z,a=Math.atan2(dx,-dz),i=((Math.round(a/(Math.PI/4))%8)+8)%8,d=Math.round(Math.hypot(dx,dz)/10)*10,me=String(id)===String(NET.id);
  if(typeof chatAdd==='function')chatAdd('',me?'Merkitsit paikan kartalle (M).':`${ncoName(id)} merkitsi paikan kartalle: ${DIRS[i]}, noin ${d} m.`,true);}
function ncoPinPlace(x,z){if(!ncoOn()||P.inDun)return false;const t=performance.now();if(NCO.pinT>t)return false;NCO.pinT=t+NCO_PIN_GAP*1000;
  ncoPinSet(NET.id,x,z);x=nwR(x);z=nwR(z);if(NET.mode==='host'){for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'pin',id:NET.id,x,z});}else nwUp({t:'pin',x,z});return true;}
function ncoPinHost(pid,d){const g=NET.conns.get(pid);if(!g||!g.joined||!nwFin(+d.x,+d.z))return;const t=performance.now();if(g.pinT>t)return;g.pinT=t+NCO_PIN_GAP*1000;
  ncoPinSet(pid,+d.x,+d.z);for(const o of NET.conns.values())if(o.joined&&o.id!==pid)netSend(o.r,{t:'pin',id:pid,x:+d.x,z:+d.z});}
function ncoPinDraw(g,pt,sx){if(!NCO.pins||!NCO.pins.size)return;const t=performance.now();
  for(const [id,p] of NCO.pins){if(t>p.t||!NET.names.has(id)&&id!==String(NET.id)){NCO.pins.delete(id);continue;}const [x,y]=pt(p.x,p.z),r=sx>1?9:6,k=.75+.25*Math.sin(t/180);
    g.save();g.translate(x,y);g.strokeStyle=ncoCol(id);g.lineWidth=2;g.globalAlpha=k;g.beginPath();g.arc(0,0,r*1.6,0,TAU);g.stroke();g.globalAlpha=1;
    g.fillStyle=ncoCol(id);g.strokeStyle='rgba(12,9,6,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(-r*.6,-r*1.4);g.arc(0,-r*1.5,r*.6,Math.PI,0);g.closePath();g.fill();g.stroke();g.restore();}}
(function(){const c=document.getElementById('bigmap');if(!c)return;let H=null;
  c.addEventListener('contextmenu',e=>{if(!ncoOn())return;e.preventDefault();const [x,z]=ncoPinXY(e.clientX,e.clientY);ncoPinPlace(x,z);});
  c.addEventListener('touchstart',e=>{if(!ncoOn()||e.touches.length!==1)return;const T=e.touches[0],sx=T.clientX,sy=T.clientY;clearTimeout(H&&H.t);
    H={sx,sy,t:setTimeout(()=>{const [x,z]=ncoPinXY(sx,sy);if(ncoPinPlace(x,z)&&typeof rumble==='function')rumble('work',.4);H=null;},NCO_PIN_HOLD)};},{passive:true});
  const cancel=e=>{if(!H)return;const T=e.touches&&e.touches[0];if(T&&Math.hypot(T.clientX-H.sx,T.clientY-H.sy)<10)return;clearTimeout(H.t);H=null;};
  c.addEventListener('touchmove',cancel,{passive:true});c.addEventListener('touchend',()=>{if(H){clearTimeout(H.t);H=null;}},{passive:true});})();
