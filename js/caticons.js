'use strict';
/* Hiidenmaa Online – caticons.js (v4.65): yksinkertaiset symbolit kategorioiden tekstien perään (käyttäjä: "niin huomaa nopeasti kategoriat").
   catIco(id) = pieni viivasymboli (samat kuin mobile.js MOB_ICO tai oma CAT_ICO), catLbl(nimi, id) = teksti + symboli. Uusi kategoria → rivi CAT_OF:iin.
   Otsikot (asetusten h4.setSub, näppäinryhmät, valikkojen h3) saavat symbolin tekstin mukaan: catHeads(juuri). Ei emojeja, sama kaikilla alustoilla. */
const CAT_ICO={
  bulb:'<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  sprout:'<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7.5-6C4.5 10 7.5 12 12 12z"/><path d="M12 14c0-3 2.5-5 7-5 0 3.5-2.5 5.5-7 5z"/>',
  wall:'<rect x="3.5" y="5" width="17" height="14"/><path d="M3.5 9.700h17"/><path d="M3.5 14.300h17"/><path d="M9 5v4.7"/><path d="M15 5v4.7"/><path d="M12 9.700v4.6"/><path d="M9 14.300V19"/><path d="M15 14.300V19"/>',
  roof:'<path d="M2.5 13L12 4l9.5 9"/><path d="M6 10.500V20h12v-9.5"/>',
  beam:'<path d="M5 21V4"/><path d="M19 21V4"/><path d="M3 7h18"/><path d="M5 12l5-5"/><path d="M19 12l-5-5"/>',
  stairs:'<path d="M3 20h5v-5h5v-5h5V5h3"/>',
  chair:'<path d="M7 3v18"/><path d="M7 13h10v8"/><path d="M7 5h3v8"/>',
  chest:'<path d="M4 10c0-3 1.5-5 4-5h8c2.5 0 4 2 4 5v9H4z"/><path d="M4 11.500h16"/><path d="M12 10v4"/>',
  anvil:'<path d="M3 7h18c0 4-3 5-6 5v3h2.500v4h-11v-4H9v-3C6 12 3 11 3 7z"/>',
  pot:'<path d="M4 10h16c0 6-2.5 9-8 9s-8-3-8-9z"/><path d="M3 10h18"/><path d="M9 6.500c-1-1.2 1-2 0-3.5"/><path d="M14.5 6.500c-1-1.2 1-2 0-3.5"/>',
  torch:'<path d="M12 3c3 3 4 4.8 4 6.800a4 4 0 0 1-8 0C8 8.3 9.5 7 12 3z"/><path d="M10 14.500l1 6.500h2l1-6.5"/>',
  tower:'<path d="M5 21V8h14v13"/><path d="M4 8V4h3v2h3V4h4v2h3V4h3v4z"/><path d="M10 21v-5h4v5"/>',
  stone:'<path d="M4 17l2.5-7L11 6l6 1.5 3.5 6-1.5 5H6z"/><path d="M11 6l1.5 6.500L20 13.5"/><path d="M12.5 12.500L9 18.5"/>',
  stoneroof:'<path d="M2.5 13L12 4l9.5 9z"/><path d="M7 13l5-4.5 5 4.5"/><path d="M5 13v7h14v-7"/>',
  arrow:'<path d="M4 20L19 5"/><path d="M13 4.500l6.5 0 0 6.5"/><path d="M4 20l.5-4.5"/><path d="M4 20l4.5-.5"/>',
  helm:'<path d="M5 15a7 7 0 0 1 14 0v4h-4v-4h-6v4H5z"/><path d="M12 4v11"/>',
  potion:'<path d="M9.5 3h5"/><path d="M10.5 3v6L6 17a3 3 0 0 0 2.7 4h6.600A3 3 0 0 0 18 17l-4.5-8V3"/><path d="M7.7 14.500h8.6"/>',
  log:'<ellipse cx="6" cy="12" rx="2.5" ry="4.5"/><path d="M6 7.500h12c1.4 0 2.5 2 2.5 4.500s-1.1 4.5-2.5 4.500H6"/><path d="M11 11h5"/>',
  screen:'<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20.500h6"/><path d="M12 16.500v4"/>',
  spark:'<path d="M12 3l1.8 6.200L20 11l-6.2 1.800L12 19l-1.8-6.200L4 11l6.2-1.800z"/><path d="M19 16.500v4"/><path d="M17 18.500h4"/>',
  sound:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.500a8 8 0 0 1 0 11"/>',
  mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z"/><path d="M16 9.500l5 5"/><path d="M21 9.500l-5 5"/>',
  note:'<path d="M9 18V5.500l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  key:'<rect x="2.5" y="6.5" width="19" height="11" rx="1.5"/><path d="M6 10h.1"/><path d="M10 10h.1"/><path d="M14 10h.1"/><path d="M18 10h.1"/><path d="M8 14h8"/>',
  mouse:'<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v3.5"/>',
  disk:'<path d="M4 4h12.500L20 7.500V20H4z"/><path d="M8 4v5h7V4"/><rect x="7.5" y="13" width="9" height="7"/>',
  user:'<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.500c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>',
  leaf:'<path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15z"/><path d="M5 19c3-5 6-7.5 10-10"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v3"/><path d="M12 18.500v3"/><path d="M2.5 12h3"/><path d="M18.5 12h3"/><path d="M5.3 5.300l2 2"/><path d="M16.7 16.700l2 2"/><path d="M5.3 18.700l2-2"/><path d="M16.7 7.300l2-2"/>',
  shade:'<circle cx="12" cy="9" r="5"/><ellipse cx="12" cy="19" rx="8" ry="2.2" fill="currentColor"/>',
  gauge:'<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 16l4-6"/><circle cx="12" cy="16" r="1.2"/>',
  water:'<path d="M12 3.500c4 5 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2-6 6-11z"/>',
  hill:'<path d="M2.5 19L9 8l4 6 2.5-3.500L21.5 19z"/>',
  bell:'<path d="M6 17c1.2-1.5 1.5-3 1.5-6a4.5 4.5 0 0 1 9 0c0 3 .3 4.5 1.5 6z"/><path d="M10.5 20h3"/>',
  hour:'<path d="M6 3h12"/><path d="M6 21h12"/><path d="M7 3c0 5 5 6 5 9s-5 4-5 9"/><path d="M17 3c0 5-5 6-5 9s5 4 5 9"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="7"/><path d="M12 2.500V5"/><path d="M12 19v2.5"/><path d="M2.5 12H5"/><path d="M19 12h2.5"/><path d="M5.3 5.300L7 7"/><path d="M17 17l1.7 1.7"/><path d="M5.3 18.700L7 17"/><path d="M17 7l1.7-1.7"/>',
  world:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.500c3.5 3 3.5 14 0 17"/><path d="M12 3.500c-3.5 3-3.5 14 0 17"/>',
};
/* kategorian tunniste → symboli, sävy */
const CAT_OF={suos:['bulb','#f3d58a'],alku:['sprout','#9fd36a'],seinat:['wall','#d9a066'],katot:['roof','#d98a5a'],palkit:['beam','#c99a63'],portaat:['stairs','#d8b27a'],kalusto:['chair','#e0b070'],sailytys:['chest','#e2a94e'],
  tyopisteet:['anvil','#b9c3cc'],ruoka:['eat','#f0a860'],viljely:['sprout','#8fd07a'],valo:['torch','#ffb347'],puolustus:['tower','#c7ccd4'],kivi:['stone','#b7bcc4'],kivikatot:['stoneroof','#aeb6c2'],
  tyokalut:['pick','#d7c2a0'],aseet:['sword','#dfe6ee'],nuolet:['arrow','#e6c48a'],varusteet:['shield','#9fc0e6'],pata:['pot','#e89a6a'],kalastus:['fish','#7cc6e6'],muut:['dots','#c9bda6'],juomat:['potion','#d48ae0'],materiaalit:['log','#c9985e'],
  gfx:['screen','#8fd0ea'],mgfx:['star','#ffd27a'],xgfx:['spark','#c8a8ff'],snd:['note','#f0b86a'],keys:['key','#d9ccb0'],ctl:['mouse','#a8d890'],prof:['user','#f0c48a'],save:['disk','#8fc4f0']};
/* otsikon alku → symboli */
const CAT_HEAD=[[/^yleiset/i,'gear'],[/^luonto|^maasto/i,'leaf'],[/^valo/i,'sun'],[/^partikkelit|^efektit/i,'spark'],[/^esineet ja rak/i,'hammer'],[/^hahmot/i,'users'],[/^varjot/i,'shade'],[/^suorituskyky|^automatiikka/i,'gauge'],[/^intro/i,'camera'],
  [/^vesi/i,'water'],[/^mykistys/i,'mute'],[/^äänenvoim/i,'sound'],[/^ilmoitukset/i,'bell'],[/^musiik/i,'note'],[/^tärinä/i,'phone'],[/^latausn/i,'hour'],[/seikkailija/i,'sword'],[/^ohjaus/i,'mouse'],[/^ohjeet/i,'bulb'],[/^hud/i,'screen'],[/^kehittäjä/i,'wrench'],[/^ammattilais/i,'gauge'],
  [/^liik/i,'run'],[/^toimin/i,'hand'],[/^rakent/i,'hammer'],[/^valikot|^paneel|^käyttöl/i,'menu'],[/^kiinteät/i,'key'],[/^saavutukset/i,'star'],[/^tavoitteet/i,'flag'],[/^hiiden koet/i,'sword'],[/^taso/i,'up'],[/^nimikkeet/i,'scroll'],[/^moninpelimaailmat/i,'world'],[/^tuo yksin/i,'down'],[/^perkaus/i,'fish'],[/^pakki/i,'chest'],
  [/^pelatessa/i,'run'],[/^kalastaessa/i,'rod'],[/^lapio/i,'hill'],[/^repussa/i,'pack'],[/^päävalikossa/i,'menu'],[/^erikoist/i,'star'],[/^dev/i,'wrench']];
function catSvg(k,col){const d=CAT_ICO[k]||(typeof MOB_ICO!=='undefined'?MOB_ICO[k]:'');return d?`<svg class="cIco" viewBox="0 0 24 24" aria-hidden="true"${col?` style="color:${col}"`:''}>${d}</svg>`:'';}
function catIco(id){const c=CAT_OF[id];return c?catSvg(c[0],c[1]):'';}
function catLbl(nm,id){return `<span>${nm}</span>${catIco(id)}`;}
function catHeads(root){if(!root)return;for(const h of root.querySelectorAll('h4.setSub,.keyCat h3,.akCat h3,.lvlTH,#progBody h3,#netView h3,#tkP h3')){if(h.querySelector('.cIco'))continue;const t=h.textContent.trim(),m=CAT_HEAD.find(c=>c[0].test(t));if(!m)continue;
    const s=document.createElement('span');s.innerHTML=catSvg(m[1]);const n=h.querySelector('.note'),v=s.firstChild;if(n)h.insertBefore(v,n);else h.appendChild(v);}}
