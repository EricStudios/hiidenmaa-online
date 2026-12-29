'use strict';
/* Hiidenmaa Online – notices.js (v4.92): ITSESTÄÄN TULEVAT ILMOITUKSET ODOTTAVAT VUOROAAN (käyttäjä 29.12.).
   SÄÄNTÖ: pelaajan omaan tekoon tai vaaraan liittyvä ilmoitus näkyy heti (msg). Kaikki, mitä pelaaja ei itse juuri tehnyt, kulkee msgA:n kautta.
   ntEvent() = iso hetki (pomo kaatui, ulottuvuuteen tai Hautakumpuun ja takaisin, uudelleen syntyminen, maailman alku, pahuuden herätys):
   itsestään tulevat ilmoitukset odottavat NT_QUIET s ja tulevat sitten yksi kerrallaan NT_STEP s välein. Pomotaistelun ajan ne odottavat aina.
   Kaksi lajia: palkinto (taso, saavutus, tavoite, tehtävä, löytö, XP) odottaa vain isoja hetkiä eikä koskaan katoa (paitsi oma ok-ehto, esim. ohje kukistaa jo kaatunut pomo);
   tausta {bg:1} (sää, päivä, vuodenaika, koti, uuni, liittymiset …) odottaa myös taistelun, kalan väsytyksen, aluenimen, vinkin ja avoimen valikon yli
   ja jää pois, jos se ehtii vanhentua (ttl s) tai ei enää pidä paikkaansa (ok). Kun mitään ei ole meneillään, ilmoitus tulee heti kuten ennen.
   Vain oma näkymä: ei muuta pelin sääntöjä eikä lähetä mitään moninpelissä. Uusi itsestään tuleva ilmoitus → msgA, ei msg. */
const NT_QUIET=8,NT_STEP=1.8,NT_MAX=12,NT_TTL=60,NT_FOE=16,NTQ={q:[],quiet:0,next:0,foe:false,foeT:-9};
function ntEvent(s=NT_QUIET){NTQ.quiet=Math.max(NTQ.quiet,s);}
function ntClear(){NTQ.q.length=0;NTQ.quiet=NTQ.next=0;NTQ.foeT=-9;}
const ntBoss=()=>!!(BB.m&&!BB.m.dead);
/* iso hetki meneillään: mikään itsestään tuleva ei näy */
function ntHold(){return NTQ.quiet>0||ntBoss()||P.dead||WK.on||/^(dead|end|win|intro)$/.test(state);}
/* vihollinen jahtaa lähellä (tarkistus 0,4 s välein) */
function ntFoe(){if(Math.abs(playTime-NTQ.foeT)>.4){NTQ.foeT=playTime;NTQ.foe=mobs.some(m=>!m.dead&&m.state==='chase'&&!!m.dun===!!P.inDun&&dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)<NT_FOE*NT_FOE);}return NTQ.foe;}
function ntBusy(){return ntHold()||zoneBusy||!!openPanel||state==='ui'||TUT.on||TUT.tipT>0||FS.st==='pull'||ntFoe();}
/* o: {bg:1 = tausta, ok:()=>… yhä totta?, ttl: s, xp: määrä (odottavat XP-rivit yhdeksi)} */
function msgA(t,cls='',o){if(ENDG.mute){endMsgQ(t,cls);return;}if(msgAct(t,cls))return;const e=Object.assign({t,cls,at:playTime},o),Q=NTQ.q;
  if(e.bg?!Q.length&&NTQ.next<=0&&!ntBusy():!Q.some(x=>!x.bg)&&!ntHold()){msg(t,cls);if(e.bg)NTQ.next=NT_STEP;return;}
  if(e.xp){const x=Q.find(x=>x.xp);if(x){x.xp+=e.xp;x.t=`+${x.xp} XP yhteensä`;return;}}else if(Q.some(x=>x.t===t))return;
  Q.push(e);if(Q.length>NT_MAX){const i=Q.findIndex(x=>x.bg);Q.splice(i<0?0:i,1);}}
function ntTick(dt){const Q=NTQ.q;if(ENDG.mute){ntToEnd();return;}
  if(ntBoss())ntEvent();else if(NTQ.quiet>0)NTQ.quiet-=dt;   /* taistelun päättyessä (voitto, pako) alkaa aina täysi NT_QUIET */
  if(NTQ.next>0)NTQ.next-=dt;if(!Q.length)return;
  for(let i=Q.length-1;i>=0;i--){const e=Q[i];let ok=!e.bg||playTime-e.at<(e.ttl||NT_TTL);if(ok&&e.ok)try{ok=!!e.ok();}catch(x){ok=false;}if(!ok)Q.splice(i,1);}
  if(!Q.length||NTQ.next>0||ntHold())return;let i=Q.findIndex(e=>!e.bg);if(i<0){if(ntBusy())return;i=0;}
  const e=Q.splice(i,1)[0];NTQ.next=NT_STEP;msg(e.t,e.cls);}
/* loppujakso alkaa: odottavat siirtyvät sen omaan jonoon (ending.js endPostTick näyttää ne voittoruudun jälkeen) */
function ntToEnd(){for(const e of NTQ.q.splice(0))if(!e.bg)endMsgQ(e.t,e.cls);}
