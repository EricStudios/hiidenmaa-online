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
const NCO={mode:'off',lat:new Map(),pend:new Map(),k:0,pT:0,sent:'',ban:new Set(),open:false,mob:false,el:null,lT:0,html:''};
function ncoOn(){return typeof NET!=='undefined'&&NET.mode!=='off';}
function ncoPvpOff(){return ncoOn()&&!!(typeof flags!=='undefined'&&flags&&flags.pvpOff);}
function ncoName(id){return id===NET.id?NET.name:NET.names.get(id)||(id===NET.hostId?NET.hostName:'')||'Pelaaja';}
function ncoIds(){const l=[...NET.names.keys()];if(!l.includes(NET.id))l.unshift(NET.id);return l;}
function ncoCol(id){const i=Math.max(0,ncoIds().indexOf(id));return NCO_COL[i%NCO_COL.length];}

/* ---------------- kartta (ui.js mapMarkers) ---------------- */
function ncoLast(o){const B=o&&o.buf;return B&&B.length?B[B.length-1]:null;}
function netMapPlayers(g,pt,sx){if(!ncoOn()||P.inDun||typeof NP==='undefined')return;
  for(const o of NP.values()){const s=ncoLast(o);if(!s||s.d)continue;const [x,y]=pt(s.x,s.z),r=sx>1?6:4,dead=s.f&16;
    g.save();g.translate(x,y);g.lineWidth=1.6;g.strokeStyle='rgba(12,9,6,.9)';g.fillStyle=ncoCol(o.id);
    if(dead){g.strokeStyle=ncoCol(o.id);g.lineWidth=2.4;g.beginPath();g.moveTo(-r,-r);g.lineTo(r,r);g.moveTo(r,-r);g.lineTo(-r,r);g.stroke();}
    else{g.rotate(-(s.r||0)+Math.PI);g.beginPath();g.moveTo(0,r*1.5);g.lineTo(r,-r*.8);g.lineTo(0,-r*.3);g.lineTo(-r,-r*.8);g.closePath();g.fill();g.stroke();}
    g.restore();
    if(sx>1){const nm=ncoName(o.id);g.save();g.font=`700 ${typeof mapFs==='function'?mapFs(12):12}px Alegreya Sans, sans-serif`;g.textAlign='center';g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=3;
      g.fillStyle=ncoCol(o.id);g.fillText(nm,x,y-r*1.6-3);g.restore();}}}

/* ---------------- pelaajalista ---------------- */
function ncoWhere(d,fl,me){if(fl&16)return ['Kaatunut','dead'];if(fl&(typeof NS_FLAG!=='undefined'?NS_FLAG:131072))return ['Sängyssä','bed'];
  if(!d)return ['Saarella',''];if(d==='dun')return ['Hautakummussa','dun'];const R=typeof REALMS!=='undefined'&&REALMS[d];return [R?R.n:'Syvyyksissä','dun'];}
function ncoRow(id){const me=id===NET.id;let hp=1,d='',fl=0;
  if(me){hp=P.dead?0:clamp(P.hp/maxHp(),0,1);d=P.inDun?String(P.realm||'dun'):'';fl=(P.dead?16:0)|(typeof nsFlags==='function'?nsFlags():0);}
  else{const s=ncoLast(typeof NP!=='undefined'&&NP.get(id));if(s){hp=s.f&16?0:(s.hp==null?1:+s.hp);d=s.d;fl=s.f;}}
  const lv=typeof ncLv==='function'?ncLv(id)|0:0,w=ncoWhere(d,fl,me),host=NET.mode==='host'?me:id===NET.hostId,L=host?null:NCO.lat.get(id);
  const lt=L==null?(host?'isäntä':'–'):L+' ms',lc=L==null?'':L>=NCO_LAT_AWFUL?' bad':L>=NCO_LAT_BAD?' warn':'';
  return `<div class="nclR${me?' me':''}"><i style="background:${ncoCol(id)}"></i><b>${esc(ncoName(id))}</b><span class="nclLv">${lv?'taso '+lv:''}</span>`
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
  }return false;}
function netCoopDataG(d){switch(d.t){
  case 'png':nwUp({t:'pog',k:d.k|0});return true;
  case 'lat':{NCO.lat.clear();if(d.l&&typeof d.l==='object')for(const k of Object.keys(d.l).slice(0,16)){const v=+d.l[k];if(isFinite(v)&&v>=0)NCO.lat.set(k,Math.min(99990,Math.round(v)));}return true;}
  case 'pvp':{const off=!!d.off;if(!!flags.pvpOff===off)return true;if(off)flags.pvpOff=1;else delete flags.pvpOff;if(started)ncoPvpMsg(off);return true;}
  case 'kick':if(typeof netGuestEnd==='function'){NET.kicked=true;netGuestEnd('Isäntä poisti sinut pelistä. Hahmosi on tallessa.',false);NET.reCode='';}return true;   /* ei Yhdistä uudelleen -nappia */
  }return false;}

/* ---------------- tick (net.js netTick) ---------------- */
function netCoopTick(dt){if(NCO.mode!==NET.mode){NCO.mode=NET.mode;NCO.lat.clear();NCO.pend.clear();NCO.sent='';NCO.mob=false;NCO.html='';if(NET.mode==='off')NCO.ban.clear();}
  if(NET.mode==='off'){if(NCO.el&&!NCO.el.hidden)NCO.el.hidden=true;return;}
  if(NET.mode==='host')ncoPingTick(dt);ncoListTick(dt);}
