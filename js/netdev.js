'use strict';
/* Hiidenmaa Online – netdev.js (v4.49 = m0.06): DEV-tila moninpelissä (käyttäjä 16.12.).
   PÄÄTÖS: vieraan oma DEV-tila ei ole käytössä toisen pelaajan pelissä – DEV vieraalla vain isännän luvalla. Isäntä, jolla on DEV, voi DEV-valikosta
   (Ä › Yleiset) antaa DEV-tilan kaikille ja ottaa sen pois. Vieras latautuu silloin uudelleen samaan peliin (reppu, sijainti, terveys ja kamera säilyvät;
   arvoesineet palaavat maailmaan, jottei synny kopioita) – core.js DEV lukee vieraana sessionStoragen hmo_devg:n (ei omaa hmo_devon-asetusta).
   Lupa on voimassa vain siinä pelissä: poistuessa hmo_devg pyyhitään ja oma asetus palaa seuraavassa latauksessa (NET.dirty).
   Vieraan DEV moninpelissä: olentojen luonti isännän kautta ({t:'dsp'}), Näkymätön kulkee sijaintiviestin lipussa (2048 → proksin unseen),
   kello, sää ja nopeudet tulevat isännältä (DEV-valikossa piilossa), pomot ja ulottuvuudet vain isännällä (vaihe 5). */
const NDEV={all:false};
const NDEV_WAIT=3,NDEV_CARRY_T=120000,NDEV_SPAWN_R=14;
try{const h=JSON.parse(sessionStorage.getItem('hmo_nethost')||'null');if(h&&h.dev)NDEV.all=true;}catch(e){}   /* isännän uudelleenlatauksen yli (net.js netSess) */
/* isäntä: DEV kaikille päälle/pois. Jokainen vieras saa lipun (lukittukin peli päästää takaisin) ja latautuu. */
function netDevAll(on){if(NET.mode!=='host'||!DEV)return false;on=!!on;if(NDEV.all===on)return false;NDEV.all=on;netSess();
  const now=performance.now();let n=0;for(const g of NET.conns.values()){if(!g.joined)continue;const tk=netCode()+netCode();NET.tickets.set(tk,now+NET_TICKET_T*1000);netSend(g.r,{t:'dev',on:on?1:0,tk});n++;}
  const t=on?'DEV-tila annettu kaikille pelaajille.':'DEV-tila otettu pois muilta pelaajilta.';msg(t+(n?' Vieraat latautuvat.':''),'loot');if(typeof chatAdd==='function')chatAdd('',t,true);
  if(typeof worldMarkDev==='function')worldMarkDev();return true;}
/* vieras: isännän päätös (dev-viesti tai tervetuloviesti). Sama tila → ei mitään; muuten lataus uudelleen samaan peliin. */
function netDevApply(on,tk){if(NET.mode!=='guest'||NDEV.reloading)return false;on=!!on;if(on===!!DEV)return false;NDEV.reloading=true;
  try{sessionStorage.setItem('hmo_devg',on?'1':'');}catch(e){}
  msg(on?'Isäntä antoi DEV-tilan – peli latautuu uudelleen…':'Isäntä otti DEV-tilan pois – peli latautuu uudelleen…','loot');
  let w=0;const go=()=>{if(typeof netSaveOk==='function'&&!netSaveOk()&&(w+=.25)<NDEV_WAIT){setTimeout(go,250);return;}   /* kesken oleva siirto valmiiksi ensin */
    try{if(NET.name)pNameDef(NET.name);const j=netJoinInfo();if(NET.code)j.code=NET.code;if(tk)j.tk=String(tk);   /* sama nimi takaisin */sessionStorage.setItem('hmo_netjoin',JSON.stringify(j));sessionStorage.setItem('hmo_pending','net');
      if(started)sessionStorage.setItem('hmo_netcarry',JSON.stringify({P:serialize().P,inv:inv.map(s=>s&&!isValuable(s.id)?s:null),cam:[camYaw,camPitch],t:Date.now()}));}catch(e){}
    NET.ending=true;   /* yhteyden sulkeutuminen ei saa kutsua netGuestEndiä (se pyyhkisi liittymistiedot, KORJAUKSET 207) */
    netSend(NET.r,{t:'bye'});if(typeof reloading!=='undefined')reloading=true;setTimeout(()=>{try{if(NET.peer)NET.peer.destroy();}catch(e){}location.reload();},250);};
  setTimeout(go,700);return true;}
/* vieras: DEV-latauksen yli siirretty oma tila (net.js netGuestResume) */
function netCarryTake(){let c=null;try{c=JSON.parse(sessionStorage.getItem('hmo_netcarry')||'null');sessionStorage.removeItem('hmo_netcarry');}catch(e){}
  return c&&c.P&&Date.now()-(c.t||0)<NDEV_CARRY_T?c:null;}
/* vieras: DEV › Ö olento eteen → isäntä luo (vieras ei luo olentoja itse, KORJAUKSET 204) */
function netDevSpawnG(type){if(NET.mode!=='guest')return false;const d=MOBDEF[type];if(!d)return true;if(d.ai==='rboss'){msg('Ulottuvuuksien pomot: vain isäntä.','warn');return true;}
  const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);netSend(NET.r,{t:'dsp',ty:type,x:nwR(P.pos.x+fx*3),z:nwR(P.pos.z+fz*3),yw:nwR(Math.atan2(-fx,-fz))});msg(`DEV: ${d.n} 3 m eteen.`,'loot');return true;}
/* isäntä: vieraan DEV-pyynnöt (vain, kun DEV on annettu kaikille) */
function netDevData(pid,d){if(d.t!=='dsp')return false;const T=NMOB.tg.get(pid),D=MOBDEF[d.ty];
  if(!NDEV.all||!DEV||!T||!D||D.ai==='rboss'||T.inDun||!nwFin(+d.x,0,+d.z)||dist2(+d.x,+d.z,T.pos.x,T.pos.z)>NDEV_SPAWN_R*NDEV_SPAWN_R)return true;
  const x=+d.x,z=+d.z,m=spawnMob(d.ty,x,z);m.devSpawn=1;m.yaw=+d.yw||0;m.home={x,z};
  if(D.ai==='boss'){m.riseY=m.pos.y;bossHide(m,7.5);m.state='rise';m.t=0;m.woke=0;if(!boss||boss.dead)boss=m;}else if(D.ai==='hostile'){m.state='chase';m.tgId=pid;}
  return true;}
/* DEV-valikko (ui.js renderDev): isännän kytkin; vieraan huomautus */
function netDevRowHTML(){if(typeof NET==='undefined')return '';
  if(NET.mode==='host')return `<button class="btn devBigB${NDEV.all?' on':''}" data-ndev="1"><b>DEV-tila kaikille</b><span>${NDEV.all?'PÄÄLLÄ':'pois'} · Moninpeli: muiden pelaajien DEV-tila (he latautuvat samaan peliin)</span></button>`;
  if(NET.mode==='guest')return `<div class="devRow"><small class="devNote">DEV-tila isännän luvalla. Kello, sää ja nopeudet tulevat isännältä; pomot ja ulottuvuudet ovat vain isännällä.</small></div>`;return '';}
