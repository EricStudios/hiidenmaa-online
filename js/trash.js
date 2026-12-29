'use strict';
/* v4.59 käyttäjä: ROSKAKORI (työpiste, taso 15, puusta, vasara + työpenkki lähellä). Aukeaa kuin arkku (store-osa, sama ikkuna, sama moninpelin
   varaus ja tila). Tyhjennä-nappi → sisältö häviää TRASH_T s:n kuluttua (maailman kello: p.data.tz = päivä + vuorokauden osa, sama kaikilla).
   Pelin läpäisyyn tarvittavat arvoesineet (isValuable: avaimet, sinetti, kruunusirpaleet, sydän, hiidenkivet) eivät tuhoudu: ne merkitään
   kadonneiksi ja arvotaan saaren arkkuihin kuten muutkin hukatut (story.js relocateValuable). Moninpelissä tyhjennyksen tekee isäntä
   (ei, kun vieras pitää koria auki – tyhjennys odottaa sulkemista, ettei vieraan vanha tila palauta tavaroita). */
const TRASH_T=60;
const isTrash=p=>!!(p&&PIECES[p.t]&&PIECES[p.t].trash);
function trashNow(){return dayN+dayT;}
function trashLeft(p){const z=+p.data.tz||0;return z>0?Math.max(0,Math.ceil((z-trashNow())*DAY_LEN/Math.max(.05,typeof timeSpd==='function'?timeSpd():1))):0;}
function trashFmt(s){return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
function trashLabel(p){const s=trashLeft(p);return s>0?`Avaa roskakori (tyhjenee ${trashFmt(s)})`:'Avaa roskakori';}
/* Tyhjennä / Peru (ikkunan nappi). Vieraalla muutos lähtee isännälle varauksen kautta (networld.js touch → pcd). */
function trashToggle(p){if(!isTrash(p))return;const d=p.data;
  if(d.tz>0){d.tz=0;msg('Tyhjennys peruttu.','loot');}
  else{if(!d.items.some(Boolean)){msg('Roskakori on jo tyhjä.','warn');return;}d.tz=trashNow()+TRASH_T/DAY_LEN;msg(`Roskakori tyhjenee ${TRASH_T} sekunnissa.`,'loot');}
  if(typeof netGuest==='function'&&netGuest())NETW.touch.set(p,performance.now()+2500);   /* vieras: muutos isännälle heti (networld.js) */
  trashPanel();}
/* ikkunan yläosa (#chestUp): nappi, laskuri ja ohje arvoesineistä */
function trashPanel(){const el=$('#chestUp');if(!el||!curChest||!isTrash(curChest))return;const p=curChest,s=trashLeft(p),val=p.data.items.some(x=>x&&isValuable(x.id));
  const k=s>0?'on':'',h=`<div class="trashBox ${k}"><button class="btn ${s>0?'':'pri'} trashBtn" id="bTrash">${s>0?'Peru tyhjennys':'Tyhjennä'}</button>`+
    `<div class="trashTxt"><b id="trashCd">${s>0?'Tyhjenee '+trashFmt(s):'Tyhjennä: sisältö häviää minuutissa.'}</b>`+
    `<span>${val?'Arvoesineet eivät häviä – ne katoavat ja löytyvät myöhemmin saaren arkuista.':'Avaimet ja muut arvoesineet eivät koskaan tuhoudu.'}</span></div></div>`;
  if(el.dataset.th!==h){el.dataset.th=h;el.innerHTML=h;const b=$('#bTrash');if(b)b.onclick=()=>trashToggle(p);}}
/* tyhjennys: arvoesineet saarelle, muut pois */
function trashEmpty(p){const it=p.data.items;let lost=0,val=0;
  for(let i=0;i<it.length;i++){const s=it[i];if(!s)continue;if(isValuable(s.id)){relocateValuable(s.id,s.n,s.q||1);val+=s.n;}else lost+=s.n;it[i]=null;}
  p.data.tz=0;if(dist2(p.x,p.z,P.pos.x,P.pos.z)<20*20||openPanel==='chest'&&curChest===p){burst(p.x,p.y+.7,p.z,0x8a6a44,10,2.5);
    msgA(val?'Roskakori tyhjeni. Arvoesine katosi – se löytyy myöhemmin muualta.':'Roskakori tyhjeni.',val?'warn':'loot',val?null:{bg:1});}
  if(openPanel==='chest'&&curChest===p)renderChest();return lost;}
let trashT=0;
function trashTick(dt){if(openPanel==='chest'&&curChest&&isTrash(curChest)){const e=$('#trashCd'),s=trashLeft(curChest);if(e&&s>0)e.textContent='Tyhjenee '+trashFmt(s);else if(e&&!s&&curChest.data.tz>0)trashPanel();}
  trashT-=dt;if(trashT>0)return;trashT=.5;if(typeof netGuest==='function'&&netGuest())return;   /* moninpeli: vain isäntä tyhjentää (tila muille osan tietona) */
  const T=trashNow();for(const p of pieces){if(!isTrash(p)||!(p.data.tz>0)||T<p.data.tz)continue;
    if(typeof netPieceBusy==='function'&&netPieceBusy(p))continue;   /* vieras pitää koria auki → odota */
    trashEmpty(p);}}
