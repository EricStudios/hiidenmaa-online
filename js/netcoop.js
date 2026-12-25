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
const NCO_MAP_K=.7;
const NCO_COL=['#6fc3e8','#f0c35a','#b994ee','#86dc9a','#ef8f7a','#e8e2d0'];
const NCO={mode:'off',lat:new Map(),pend:new Map(),k:0,pT:0,sent:'',ban:new Set(),tired:new Set(),open:false,mob:false,el:null,lT:0,html:''};
function ncoOn(){return typeof NET!=='undefined'&&NET.mode!=='off';}
function ncoPvpOff(){return ncoOn()&&!!(typeof flags!=='undefined'&&flags&&flags.pvpOff);}
function ncoName(id){return id===NET.id?NET.name:NET.names.get(id)||(id===NET.hostId?NET.hostName:'')||'Pelaaja';}
function ncoIds(){const l=[...NET.names.keys()];if(!l.includes(NET.id))l.unshift(NET.id);return l;}
function ncoCol(id){return typeof lkCol==='function'?lkCol(id):NCO_COL[Math.max(0,ncoIds().indexOf(id))%NCO_COL.length];}   /* v4.65 pelaajan oma väri (look.js) */
const ncoNameCol=id=>typeof lkAuto==='function'&&lkAuto(id)?PCOL_GREY:ncoCol(id);

/* ---------------- kartta (ui.js mapMarkers) ---------------- */
function ncoLast(o){const B=o&&o.buf;return B&&B.length?B[B.length-1]:null;}
function netMapPlayers(g,pt,sx){if(!ncoOn()||P.inDun||typeof NP==='undefined')return;ncoPinDraw(g,pt,sx);   /* v4.57 karttamerkit */
  for(const o of NP.values()){const s=ncoLast(o);if(!s||s.d)continue;const [x,y]=pt(s.x,s.z),S=(sx>1?9:7)*NCO_MAP_K,r=S*.7,dead=s.f&16;   /* v4.62 käyttäjä: sama nuoli kuin oma (ui.js drawPlayerArrow), 70 % koosta */
    g.save();g.translate(x,y);g.lineWidth=1.6;g.strokeStyle='rgba(12,9,6,.9)';g.fillStyle=ncoCol(o.id);
    if(dead){g.strokeStyle=ncoCol(o.id);g.lineWidth=2.4;g.beginPath();g.moveTo(-r,-r);g.lineTo(r,r);g.moveTo(r,-r);g.lineTo(-r,r);g.stroke();}
    else{g.rotate(-(s.r||0));   /* v4.58 kärki (+y) = katsesuunta (sin r, cos r); ennen +π → nuoli kulki takaperin (KORJAUKSET 228) */g.lineWidth=1.3;g.beginPath();g.moveTo(0,S);g.lineTo(S*.7,-S*.8);g.lineTo(0,-S*.4);g.lineTo(-S*.7,-S*.8);g.closePath();g.fill();g.stroke();}
    g.restore();
    if(sx>1){const nm=ncoName(o.id);g.save();g.font=`700 ${typeof mapFs==='function'?mapFs(12):12}px Alegreya Sans, sans-serif`;g.textAlign='center';g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=3;
      g.fillStyle=ncoNameCol(o.id);g.fillText(nm,x,y-S-4);g.restore();}}}

/* ---------------- pelaajalista ---------------- */
function ncoWhere(d,fl,me){if(fl&16)return ['Kaatunut','dead'];if(fl&(typeof NS_FLAG!=='undefined'?NS_FLAG:131072))return ['Sängyssä','bed'];
  if(!d)return ['Saarella',''];if(d==='dun')return ['Hautakummussa','dun'];const R=typeof REALMS!=='undefined'&&REALMS[d];return [R?R.n:'Syvyyksissä','dun'];}
function ncoRow(id){const me=id===NET.id;let hp=1,d='',fl=0;
  if(me){hp=P.dead?0:clamp(P.hp/maxHp(),0,1);d=P.inDun?String(P.realm||'dun'):'';fl=(P.dead?16:0)|(typeof nsFlags==='function'?nsFlags():0);}
  else{const s=ncoLast(typeof NP!=='undefined'&&NP.get(id));if(s){hp=s.f&16?0:(s.hp==null?1:+s.hp);d=s.d;fl=s.f;}}
  const aw=!me&&!(fl&16)&&typeof NP!=='undefined'&&NP.get(id)&&NP.get(id).aw,w=aw?['Poissa','bed']:ncoWhere(d,fl,me),host=NET.mode==='host'?me:id===NET.hostId,L=host?null:NCO.lat.get(id);
  const lt=L==null?(host?'isäntä':'–'):L+' ms',lc=L==null?'':L>=NCO_LAT_AWFUL?' bad':L>=NCO_LAT_BAD?' warn':'';
  return `<div class="nclR${me?' me':''}"><i style="background:${ncoCol(id)}"></i><b style="color:${ncoNameCol(id)}"${typeof lkAuto==='function'&&lkAuto(id)?' class="anon"':''}>${esc(ncoName(id))}</b>`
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
  case 'aw':{const g=NET.conns.get(pid);if(!g||!g.joined)return true;if(nwFin(+d.mh)&&+d.mh>0)g.mh=clamp(+d.mh,1,9999);if(d.on)nawOn(g,+d.hp,0);else nawOff(g);return true;}   /* v4.62 poissa */
  case 'awi':{const g=NET.conns.get(pid);if(g&&nwFin(+d.mh)&&+d.mh>0)g.mh=clamp(+d.mh,1,9999);return true;}
  }return false;}
function netCoopDataG(d){switch(d.t){
  case 'btr':{if(typeof d.ty==='string'&&MOBDEF[d.ty]){NCO.tired.add(d.ty);if(typeof d.m==='string')msg(d.m.slice(0,90),'warn');}return true;}
  case 'png':nwUp({t:'pog',k:d.k|0});return true;
  case 'pin':if(typeof d.id==='string'&&nwFin(+d.x,+d.z))ncoPinSet(d.id,+d.x,+d.z);return true;
  case 'lat':{NCO.lat.clear();if(d.l&&typeof d.l==='object')for(const k of Object.keys(d.l).slice(0,16)){const v=+d.l[k];if(isFinite(v)&&v>=0)NCO.lat.set(k,Math.min(99990,Math.round(v)));}return true;}
  case 'pvp':{const off=!!d.off;if(!!flags.pvpOff===off)return true;if(off)flags.pvpOff=1;else delete flags.pvpOff;if(started)ncoPvpMsg(off);return true;}
  case 'kick':if(typeof netGuestEnd==='function'){NET.kicked=true;netGuestEnd('Isäntä poisti sinut pelistä. Hahmosi on tallessa.',false);NET.reCode='';}return true;   /* ei Yhdistä uudelleen -nappia */
  case 'awr':nawResult(d);return true;   /* v4.62 poissaolon tulos */
  case 'awn':nawNp(String(d.id||''),!!d.on);return true;
  case 'bmu':nbMuIn(d.l);return true;
  case 'flp':nwFlop(d,false);return true;   /* v4.63 kala putoaa */
  case 'flx':if(typeof FLOPS!=='undefined')for(const F of [...FLOPS])if(F.nw===d.id&&!F.nwHost&&!F.swim)fpFlopKill(F);return true;   /* v4.63 pomomusiikki */
  }return false;}

/* ---------------- tick (net.js netTick) ---------------- */
function netCoopTick(dt){if(NCO.mode!==NET.mode){NCO.mode=NET.mode;{const e=document.getElementById('mapPinHint');if(e){e.hidden=NET.mode==='off';e.textContent=(typeof MOB!=='undefined'&&MOB.on?'Pitkä painallus':'Oikea klikkaus')+': merkitse paikka muille';}}   /* v4.57 karttamerkki */if(NET.mode==='off'&&NCO.pins)NCO.pins.clear();NCO.lat.clear();NCO.pend.clear();NCO.sent='';NCO.mob=false;NCO.html='';NCO.tired.clear();if(NET.mode==='off')NCO.ban.clear();}
  if(NET.mode==='off'){if(NCO.el&&!NCO.el.hidden)NCO.el.hidden=true;return;}
  nawTick(dt);nbMuTick(dt);nwFlopTick();if(NET.mode==='host'){ncoPingTick(dt);netPlaqTick(dt);NCO.gfT=(NCO.gfT||0)-dt;if(NCO.gfT<=0){NCO.gfT=5;if(typeof ncGraveFreeTick==='function')ncGraveFreeTick();}}   /* v4.57 hylätyt hautakasat */ncoListTick(dt);}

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

/* ---------------- v4.62 POISSA: välilehti taustalla / puhelin lukossa (käyttäjä 17.12.) ----------------
   Taustalla selain ajaa peliä harvoin (ajastin ~1/s) tai ei lainkaan (puhelin lukossa): osumat tulivat ryöppynä, suoja-aika P.invul söi suurimman osan,
   tönäisyt nykivät hahmoa ja kuolema näkyi muille vasta, kun pelaaja palasi. Nyt vieras ilmoittaa poissaolosta heti ({t:'aw',on:1,hp,mh}); hiljaisuus
   yli NAW_SIL s (lukittu puhelin ei ehdi ilmoittaa) = poissa. Isäntä laskee poissa olevan vahingon itse: olennot ja nuolet (nmAfterMobs), PvP (pvDeliver)
   ja kaatuva puu (state.js fallTree) – sama suoja-aika NAW_INV ja panssari tilan panssarista. Osumat ja kaatuminen näkyvät muille heti (hahmo kaatuu,
   chat-rivi). Poissa oleva ei liiku eikä häntä tönäistä; nimikyltissä "poissa". Palatessa {t:'aw',on:0} → {t:'awr',dm,dd,…} → vieras vähentää
   terveyden ja kaatuu tarvittaessa siihen, missä oli (hautakasa). Yhteys katkesi poissa ollessa → tulos odottaa paluuta tunnisteella (NAW.pend). */
const NAW_SIL=6,NAW_INV=.25,NAW_HOLD_T=6,NAW_DROP=20,NAW_KB0=.6,NAW_KB_MAX=4;   /* v4.63 poissa yli NAW_DROP s → yhteys katki; tönäisy NAW_KB0 m + iskun oma */
const NAW={me:false,meT:0,mh:0,pend:new Map()};
function nawArmK(g){const a=String(g.s&&g.s[6]||'').split('#'),it=ITEMS[a[0]];if(!it||!it.arm)return 1;return 20/(20+it.arm*armorK({id:a[0],q:1,orn:+a[1]||0}));}
function nawOn(g,hp,sil){if(NET.mode!=='host'||g.aw||!g.joined||!g.s)return;const mh=g.mh||100,f=g.s[4]|0;if(f&16)return;   /* kuollut ei ole "poissa" */
  if(!(hp>0))hp=clamp(+g.s[8]||0,0,1)*mh;g.aw={hp,st:hp,lt:0,dd:0,c:'',n:'',ty:'',by:'',sil:sil?1:0,t0:performance.now(),mv:0};
  const T=NMOB.tg.get(g.id);if(T){T.hq=[];T.kbx=T.kbz=T.vy=0;}nawNp(g.id,true);nwAll({t:'awn',id:g.id,on:1},g.id);}
function nawRes(g){const A=g.aw,T=NMOB.tg.get(g.id),r={t:'awr',dm:nwR(Math.max(0,A.st-A.hp)),dd:A.dd?1:0,c:A.c,n:A.n,ty:A.ty,by:A.by};if(A.mv&&T&&!T.inDun)r.p=[nwR(T.pos.x),nwR(T.pos.y),nwR(T.pos.z)];return r;}   /* v4.63 p = tönäisyn jälkeinen paikka */
function nawOff(g){if(NET.mode!=='host'||!g.aw)return;const r=nawRes(g);if(r.dd)g.awHold=performance.now();g.aw=null;netSend(g.r,r);nawNp(g.id,false);nwAll({t:'awn',id:g.id,on:0},g.id);}
function nawGone(g){if(g&&g.aw&&g.uid){const r=nawRes(g);if(r.dm>0||r.dd||r.p)NAW.pend.set(g.uid,r);if(r.p)nawCopyPos(g.uid,r.p);}}   /* net.js netHostDrop */
/* v4.63 isännän hahmokopioon tönäisyn jälkeinen paikka (paluu jatkuu siitä; ncKeepTake/NCHR ratkaisee liittyessä) */
function nawCopyPos(u,p){const set=d=>{if(d&&d.P){d.P.x=p[0];d.P.y=p[1];d.P.z=p[2];}};try{const r=NCH.keep.get(u);if(r)set(r.d);if(typeof NCHR!=='undefined'&&NCHR[u])set(NCHR[u].d);}catch(e){}}
function nawJoin(pid){const g=NET.conns.get(pid);if(!g||!g.uid)return;const r=NAW.pend.get(g.uid);if(!r)return;NAW.pend.delete(g.uid);netSend(g.r,r);}   /* net.js liittyminen */
/* isäntä: vieraan tila poissa ollessa – liikettä ei välitetä (hahmo seisoo paikallaan); oma kuolema (myöhässä tullut osuma) kelpaa */
function nawStateIn(g,s){if(g.aw&&g.aw.sil)nawOff(g);if(g.aw){if(!((s[4]|0)&16))return false;g.aw.dd=1;g.aw.c='';return true;}
  if(g.awHold){if((s[4]|0)&16||performance.now()-g.awHold>NAW_HOLD_T*1000)g.awHold=0;else return false;}return true;}
/* osuma poissa olevaan (palauttaa true = käsitelty täällä). raw: ei panssaria eikä suoja-aikaa (kaatuva puu) */
function nawHit(id,d,src,raw){if(NET.mode!=='host')return false;const g=NET.conns.get(id);if(!g||!g.aw)return false;const A=g.aw,T=NMOB.tg.get(id);
  if(A.dd||!T||!(d>0))return true;const now=performance.now();if(T.spawnProt&&!raw)return true;
  if(!raw){if(now-A.lt<NAW_INV*1000)return true;A.lt=now;d*=nawArmK(g)*(src.pv?1:cycDmgK());}if(d<1&&!raw)return true;
  A.hp-=d;const s=g.s.slice();s[8]=Math.round(clamp(A.hp/(g.mh||100),0,1)*20)/20;
  const hx=nwFin(+src.x,+src.z)?T.pos.x-src.x:0,hz=nwFin(+src.x,+src.z)?T.pos.z-src.z:0,l=Math.hypot(hx,hz)||1;
  if(hx||hz){nawKb(T,hx/l,hz/l,NAW_KB0+clamp(+src.kb||0,0,40)/4.5,(s[4]|0)&4);A.mv=1;s[0]=nwR(T.pos.x);s[1]=nwR(T.pos.y);s[2]=nwR(T.pos.z);}   /* v4.63 tönäisy näkyy muille */
  pvRelay(id,T.pos,[{k:'h',d:Math.round(d),hx:nwR(hx/l),hz:nwR(hz/l),by:src.by||'',c:String(src.c||'isku').slice(0,16)}]);
  if(A.hp<=0){A.dd=1;A.hp=0;A.c=src.k||'mob';A.n=String(src.n||'').slice(0,40);A.ty=String(src.ty||'');A.by=String(src.by||'');
    s[4]=((s[4]|0)|16)&~(1|2|512|1024);s[8]=0;s[10]=[(hx||hz)&&(Math.sin(+s[3]||0)*hx+Math.cos(+s[3]||0)*hz)<0?-1:1,0,.45,0];   /* kaatuu muille heti (netplayers.js npDeathStep) */
    pvRelay(id,T.pos,[src.k==='pvp'?{k:'k',by:A.by}:{k:'kd',c:A.c,n:A.n}]);}
  g.s=s;npState(id,s,g.name);nmProxy(id,s);return true;}
/* v4.63 tönäisy poissa olevan paikkaan (isäntä): sama askellus kuin netpvp.js netBgStep, seinät ja maa huomioiden */
function nawKb(T,ux,uz,d,sw){d=Math.min(NAW_KB_MAX,d);if(!(d>0))return;const n=Math.max(1,Math.ceil(d/.25)),feet=T.pos.y;
  for(let i=0;i<n;i++){T.pos.x+=ux*d/n;T.pos.z+=uz*d/n;if(!T.inDun)collideXZ(T.pos,.38,1.8,feet);}if(!T.inDun&&!sw)T.pos.y=groundAt(T.pos.x,T.pos.z,.38,feet);}
function nawAway(id){const g=NET.mode==='host'&&NET.conns.get(id);return !!(g&&g.aw);}
/* kaatuva puu poissa olevien päälle (state.js fallTree; isäntä) */
function nawTree(n,a,ck){if(NET.mode!=='host')return;for(const g of NET.conns.values()){if(!g.aw||g.aw.dd)continue;const T=NMOB.tg.get(g.id);
  if(T&&!T.inDun&&treeHit(n,a,T.pos.x,T.pos.z,T.pos.y))nawHit(g.id,(g.mh||100)*ck,{k:'tree',c:'murskaus',x:n.x,z:n.z},true);}}
/* vieras: tulos palatessa */
function nawResult(d){NAW.me=false;if(!started||P.dead)return;const dm=clamp(+d.dm||0,0,1e5);
  if(Array.isArray(d.p)&&!P.inDun&&nwFin(+d.p[0],+d.p[1],+d.p[2])&&Math.hypot(+d.p[0]-P.pos.x,+d.p[2]-P.pos.z)<NAW_KB_MAX*6){P.pos.set(+d.p[0],+d.p[1],+d.p[2]);P.vel.set(0,0,0);P.kbx=P.kbz=0;}   /* v4.63 tönäisty paikka */
  if(dm>0||d.dd)NAW.qT=performance.now()+4000;
  if(dm>0){P.hp-=dm;P.hurtFlash=.6;floatText('-'+Math.round(dm),P.pos.x,P.pos.y+2.2,P.pos.z,'#e0614f');}
  if(d.dd||P.hp<=0){P.hp=0;const c=String(d.c||'');if(c==='tree')P.deathCause='tree';else if(c==='pvp'||c==='mob'||c==='boss')P.lastMob={n:String(d.n||'').slice(0,40)||'vihollinen',type:c==='pvp'?'pvp':String(d.ty||''),boss:c==='boss',t:playTime};
    NETPV.by='_aw';try{playerDie();}finally{NETPV.by='';}msg('Kaaduit ollessasi poissa.','warn');}   /* chat-rivi tuli jo isännältä */
  else if(dm>=1)msg(`Sait osumia ollessasi poissa (−${Math.round(dm)}).`,'warn');}
/* nimikyltti "poissa" (kaikilla) */
function nawNp(id,on){if(typeof NP==='undefined')return;const o=NP.get(id);if(!o||!!o.aw===on)return;o.aw=on;if(typeof npTagHp==='function')npTagHp(o,o.hpS==null?1:o.hpS);}
/* vieras: piilossa → poissa; näkyviin → takaisin. Isäntä: hiljaisuus → poissa */
document.addEventListener('visibilitychange',()=>{if(typeof NET==='undefined'||NET.mode!=='guest'||!started)return;
  if(document.hidden){NAW.me=true;NAW.meT=0;nwUp({t:'aw',on:1,hp:+P.hp.toFixed(1),mh:Math.round(maxHp())});}else{nwUp({t:'aw',on:0});NAW.meT=performance.now();}});
function nawTick(dt){if(NET.mode==='guest'){if(NAW.me&&NAW.meT&&performance.now()-NAW.meT>8000)NAW.me=false;   /* vastaus jäi tulematta */
    NAW.iT=(NAW.iT||0)-dt;if(NAW.iT<=0&&started){NAW.iT=2;const m=Math.round(maxHp());if(m!==NAW.mh){NAW.mh=m;nwUp({t:'awi',mh:m});}}return;}
  if(NET.mode!=='host'){NAW.pend.clear();return;}const now=performance.now();
  for(const g of NET.conns.values()){if(g.joined&&!g.aw&&g.s&&now-g.last>NAW_SIL*1000&&now>(g.bz||0))nawOn(g,0,1);   /* v4.79 lataava ei ole poissa (net.js netBusy) */
    if(g.aw&&!g.awDrop&&now-g.aw.t0>NAW_DROP*1000){g.awDrop=1;const id=g.id;try{netSend(g.r,{t:'bye',why:'away'});}catch(e){}setTimeout(()=>netHostDrop(id,'away'),400);}}}   /* v4.63 käyttäjä: poissa yli 20 s → yhteys katki (hahmo + paikka talteen nawGone/ncGone) */

/* ---------------- v4.63 POMOMUSIIKKI YHTÄ AIKAA (käyttäjä 17.12.) ----------------
   Ennen musiikki riippui omasta nukesta (pomo alle 70 m, nuken tila tulee vain lähellä olevista olennoista) → alkoi eri aikaan tai ei lainkaan.
   Nyt isäntä kertoo hereillä olevat pomot muuttuessa {t:'bmu',l:[[tila,tyyppi,x,z,herätyksen kulunut aika | 99]]}; jokainen kone soittaa pomomusiikin,
   kun on SAMASSA ULOTTUVUUDESSA (tai Hautakummussa) tai maailmassa NB_MU_R m säteellä pomosta – samalla herätyksen ajoituksella (main.js musicCtx). */
const NB_MU_R=120,NB_MU_SEND=2;
const NBMU={l:[],at:0,sig:'',t:0,ty:''};
function nbMuList(){const L=[];for(const m of mobs){const a=m.def&&m.def.ai;if((a!=='boss'&&a!=='rboss')||m.dead||m.state==='sleep'||m.state==='sink')continue;
  const rise=m.state==='rise'||m.state==='intro';L.push([nmMDim(m),String(m.type),Math.round(m.pos.x),Math.round(m.pos.z),rise?Math.round((m.t||0)*100)/100:99]);}return L;}
function nbMuTick(dt){if(NET.mode!=='host')return;const L=nbMuList();NBMU.l=L;NBMU.at=performance.now();
  const sig=L.map(e=>e[0]+'|'+e[1]+'|'+(e[4]<99?'r':'c')).join(',');NBMU.t-=dt;
  if(sig!==NBMU.sig||(L.length&&NBMU.t<=0)){NBMU.sig=sig;NBMU.t=NB_MU_SEND;if(nwAny())nwAll({t:'bmu',l:L});}}
function nbMuIn(l){if(!Array.isArray(l))return;NBMU.l=l.slice(0,8).filter(e=>Array.isArray(e)&&e.length===5&&typeof e[0]==='string'&&typeof e[1]==='string'&&nwFin(+e[2],+e[3],+e[4]));NBMU.at=performance.now();}
/* main.js musicCtx: 'boss' kun pomomusiikin pitää soida tällä koneella (tyyppi NBMU.ty kappaleen valintaan) */
function nbMusCtx(){NBMU.ty='';if(typeof NET==='undefined'||NET.mode==='off'||P.dead||!NBMU.l.length)return '';const me=netDim(),el=(performance.now()-NBMU.at)/1000;
  for(const e of NBMU.l){if(e[0]!==me)continue;if(me===''&&dist2(+e[2],+e[3],P.pos.x,P.pos.z)>NB_MU_R*NB_MU_R)continue;
    const t=+e[4]>=99?99:+e[4]+el;if(e[1]==='vartija'||t>=BOSS_RISE-BOSS_MU_EARLY){NBMU.ty=e[1];return 'boss';}}return '';}

/* ---------------- v4.63 KALA KOUKUSSA LÄHTIESSÄ (käyttäjä 17.12.) ----------------
   Vieras lähtee (tai katkaistaan poissa) kala vielä koukussa reppuun laittamatta → kala putoaa maahan sätkimään (fishphys.js fpFlop, kaikilla: {t:'flp'}).
   Sätkivää ei voi poimia moninpelissä; NWF_T s kuluttua isäntä tekee siitä tavallisen maassa olevan kalan (spawnDrop + fl, synkronoituu kaikille),
   vedessä se ui pois. Kirjanpito: koukussa oleva kala ei ole vieraan repussa eikä tallennu → ei kopiota. */
const NWF_T=3.5;let nwfN=0;
function netFishFall(g){if(NET.mode!=='host'||!g||!Array.isArray(g.s))return;const s=g.s,D=s[13];if(!Array.isArray(D)||!FISH_DEF[D[0]]||((s[4]|0)&16)||s[7])return;
  const sp=String(D[0]),kg=clamp(+D[1]||.2,.01,200),a=+s[3]||0,x=+s[0]+Math.sin(a)*.9,z=+s[2]+Math.cos(a)*.9,y=+s[1]+1.4,vx=Math.sin(a)*1.2,vz=Math.cos(a)*1.2,id=++nwfN;
  nwFlop({id,sp,kg,x,y,z,vx,vz},true);nwAll({t:'flp',id,sp,kg:nwR(kg),x:nwR(x),y:nwR(y),z:nwR(z),vx:nwR(vx),vz:nwR(vz)});}
function nwFlop(o,host){if(typeof fpFlop!=='function'||!FISH_DEF[o.sp]||!nwFin(+o.x,+o.y,+o.z,+o.vx,+o.vz,+o.kg))return null;
  const F=fpFlop(o.sp,+o.kg,fbLen(o.sp,+o.kg,.5),+o.x,+o.y,+o.z,+o.vx,1.5,+o.vz);F.nw=o.id;F.nwHost=!!host;F.it.off=()=>true;return F;}
function nwFlopTick(){if(typeof FLOPS==='undefined')return;for(const F of [...FLOPS]){if(!F.nw)continue;
  if(!F.nwHost){if(F.age>NWF_T+4&&!F.swim)fpFlopKill(F);continue;}
  if(F.swim>0&&!F.nwGone){F.nwGone=1;nwAll({t:'flx',id:F.nw});continue;}
  if(!F.swim&&F.age>=NWF_T){const d=spawnDrop(F.sp,1,F.x,F.y+.1,F.z,1,true);d.vx=d.vz=0;d.vy=1;d.ex={fl:[{kg:F.kg,cm:F.cm,t:fishNow()}]};fpFlopKill(F);nwAll({t:'flx',id:F.nw});}}}
