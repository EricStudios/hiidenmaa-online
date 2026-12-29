'use strict';
/* Hiidenmaa Online – netchat.js (v4.45 = m0.02, käyttäjä 15.12.): pelaajien välinen tekstichat moninpelissä.
   Avaus omalla näppäimellä (BIND.chat, oletus Enter; mobiilissa Lisää › Chat), Enter lähettää, Esc sulkee. Rivit näkyvät vasemmalla (#netChat,
   #hudin sisällä): uusimmat CHAT_SHOW riviä, häipyvät CHAT_FADE s:n jälkeen; chat auki = koko historia (CHAT_KEEP) vieritettävänä.
   v4.63 käyttäjä 17.12.: historia enintään CHAT_KEEP 20 riviä (vanhin pois ensin), hiiren rulla vierittää historiaa chatin ollessa auki (chatWheel), ja
   chat ei jää jumiin: Esc/Tab sulkee kentässä, kentän ulkopuolella Esc, P, Tab ja valikkonäppäimet (CHAT_EXIT) sulkevat, samoin paneeli, valikko ja fokuksen katoaminen (chatTick).
   Viestit kulkevat isännän kautta (net.js: vieras {t:'chat',m} → isäntä tarkistaa ja välittää {t:'chat',id,n,m} muille). Teksti aina textContent:lla.
   Liittyessä (vieras) ja pelin avautuessa (isäntä) ilmoitus CHAT_TIP_T s:n viiveellä, millä chat aukeaa. Yksinpelissä (NET off) chat ei aukea. */
const CHAT_MAX=100,CHAT_KEEP=20,CHAT_SHOW=8,CHAT_FADE=10,CHAT_TIP_T=10,CHAT_GAP=.5,CHAT_SND_GAP=.3,CHAT_SHOW_MOB=5,CHAT_MOB_GAP=6;
const NETC={lines:[],open:false,inT:0,blurT:0,el:null,list:null,inp:null,tipTm:0,lastT:-1e9,sndT:-1e9};
function chatClean(t){return String(t||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,CHAT_MAX);}
function chatEl(){if(NETC.el)return NETC.el;const hud=$('#hud');if(!hud)return null;const e=document.createElement('div');e.id='netChat';
  e.innerHTML='<div class="ncList" aria-live="polite"></div><div class="ncRow"><input class="ncIn" maxlength="'+CHAT_MAX+'" placeholder="Kirjoita viesti…" autocomplete="off" spellcheck="false"><button class="btn ncSend" type="button">Lähetä</button></div>';
  hud.appendChild(e);NETC.el=e;NETC.list=e.querySelector('.ncList');NETC.inp=e.querySelector('.ncIn');
  NETC.inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();chatSubmit();}else if(ev.key==='Escape'||ev.key==='Tab'){ev.preventDefault();chatClose();}});
  NETC.inp.addEventListener('keyup',ev=>ev.stopPropagation());
  e.querySelector('.ncSend').addEventListener('click',ev=>{ev.stopPropagation();chatSubmit();});
  for(const k of ['pointerdown','mousedown','touchstart'])e.addEventListener(k,ev=>{if(NETC.open){ev.stopPropagation();NETC.inT=performance.now();}},{passive:true});
  return e;}
function chatOpen(){if(!netOn()||NETC.open||P.dead||(state!=='play'&&state!=='ui'))return false;const e=chatEl();if(!e)return false;
  if(typeof keysClear==='function')keysClear();NETC.open=true;e.classList.add('open');chatRender();setTimeout(()=>{try{NETC.inp.focus();}catch(x){}},0);return true;}
function chatClose(){if(!NETC.open)return;NETC.open=false;if(NETC.inp){NETC.inp.value='';NETC.inp.blur();}if(NETC.el)NETC.el.classList.remove('open');chatRender();}
function chatSubmit(){const m=chatClean(NETC.inp&&NETC.inp.value);if(!m){chatClose();return;}const t=performance.now()/1000;if(t-NETC.lastT<CHAT_GAP)return;NETC.lastT=t;
  if(typeof netChatSend==='function')netChatSend(m);chatClose();}
function chatAdd(name,m,sys){m=chatClean(m);if(!m)return;NETC.lines.push({n:netCleanName(name)||'?',m,t:performance.now()/1000,sys:!!sys,me:name===NET.name&&!sys});
  if(NETC.lines.length>CHAT_KEEP)NETC.lines.shift();chatRender();if(!sys)chatSnd();}
/* v4.46 käyttäjä: viesti tulee tai lähtee → sama ääni kuin ilmoituksissa (ui.js msgSnd: iSnd ilmoitukset/ilmoitus, asetus Ilmoitusäänet) */
function chatSnd(){const t=performance.now()/1000;if(t-NETC.sndT<CHAT_SND_GAP||(typeof SET!=='undefined'&&SET.notifSnd===false)||typeof iSnd!=='function')return;NETC.sndT=t;try{iSnd('ilmoitukset','ilmoitus');}catch(e){}}
function chatRender(){const e=chatEl();if(!e)return;const mob=typeof MOB!=='undefined'&&MOB.on,L=NETC.open?NETC.lines:NETC.lines.slice(-(mob?CHAT_SHOW_MOB:CHAT_SHOW)),now=performance.now()/1000,ls=NETC.list,bot=!NETC.open||ls.scrollHeight-ls.scrollTop-ls.clientHeight<8,st0=ls.scrollTop;ls.textContent='';
  for(const l of L){const d=document.createElement('div');d.className='ncL'+(l.sys?' sys':'')+(l.me?' me':'');d.dataset.t=l.t;if(!l.sys){const b=document.createElement('b');b.textContent=l.n+': ';if(typeof lkByName==='function'){const q=lkByName(l.n);if(q){b.style.color=q.g?PCOL_GREY:q.c;if(q.g)b.className='anon';}}d.appendChild(b);}d.appendChild(document.createTextNode(l.m));
    if(!NETC.open&&now-l.t>CHAT_FADE)d.classList.add('gone');NETC.list.appendChild(d);}
  ls.scrollTop=bot?ls.scrollHeight:st0;e.hidden=!netOn()&&!NETC.lines.length;if(mob)chatMobPos(e);}
/* v4.46 käyttäjä: mobiilissa chat vasempaan reunaan vasemman yläkulman HUD-laatikoiden (tavoite, paino) alle – ei päällekkäin, joystickin yläpuolelle */
function chatMobPos(e){if(e.hidden)return;const hud=$('#hud'),W=innerWidth,H=innerHeight;let b=0;
  for(const c of hud.children){if(c===e||c.hidden)continue;const r=c.getBoundingClientRect();if(!r.height||!r.width||r.left>W*.3||r.top>H*.4||r.width>W*.5)continue;b=Math.max(b,r.bottom);}
  if(!b)return;const r0=e.getBoundingClientRect(),z=e.offsetHeight&&r0.height?r0.height/e.offsetHeight:1;if(!r0.height)return;
  const t=Math.round(e.offsetTop+(b+CHAT_MOB_GAP-r0.top)/z);if(Math.abs(t-e.offsetTop)>1)e.style.top=t+'px';}
/* häivytys (net.js netTick kutsuu): rivi piiloon CHAT_FADE s:n jälkeen, kun chat on kiinni */
function chatTick(){if(NETC.open&&(P.dead||(state!=='play'&&state!=='ui')||(typeof openPanel!=='undefined'&&openPanel)||chatLost()))chatClose();if(!NETC.el)return;const now=performance.now()/1000;
  if(typeof MOB!=='undefined'&&MOB.on&&now-(NETC.posT||0)>1){NETC.posT=now;chatMobPos(NETC.el);}if(NETC.open)return;
  for(const d of NETC.list.children)if(!d.classList.contains('gone')&&now-(+d.dataset.t)>CHAT_FADE)d.classList.add('gone');}
/* v4.63: kenttä menetti fokuksen (klikkaus pelin päälle tms.) yli CHAT_LOST_T s, eikä ikkuna ole taustalla → chat kiinni (ei jää auki näppäimiä syöden) */
const CHAT_LOST_T=1.5;
function chatLost(){if(!NETC.inp||document.activeElement===NETC.inp||!document.hasFocus()){NETC.blurT=0;return false;}const n=performance.now();
  if(n-NETC.inT<400){try{NETC.inp.focus();}catch(x){}NETC.blurT=0;return false;}if(!NETC.blurT)NETC.blurT=n;return n-NETC.blurT>CHAT_LOST_T*1000;}
/* v4.63: kentän ulkopuolella painettu poistumis-/valikkonäppäin sulkee chatin; Esc ja P (menu) vain sulkevat, muut avaavat lisäksi valikkonsa */
const CHAT_EXIT=['menu','inv','map','prog','book','log','build','chat'];
function chatExitKey(e){if(!NETC.open||e.target===NETC.inp)return;const B=typeof BIND!=='undefined'?BIND:{},c=e.code;
  if(c==='Escape'||c==='Tab'||c==='KeyP'||CHAT_EXIT.some(a=>B[a]===c)){chatClose();if(c==='Escape'||c==='KeyP'||c===B.menu||c===B.chat){e.preventDefault();e.stopImmediatePropagation();}}}
addEventListener('keydown',chatExitKey,true);
/* v4.63 käyttäjä: tietokoneella hiiren rulla vierittää chatin historiaa chatin ollessa auki (ei pikapaikan vaihtoa eikä zoomia) */
function chatWheel(e){if(!NETC.open||!NETC.list||e.ctrlKey||e.metaKey)return;const k=e.deltaMode===1?18:e.deltaMode===2?NETC.list.clientHeight:1;
  NETC.list.scrollTop+=e.deltaY*k;e.preventDefault();e.stopImmediatePropagation();}
addEventListener('wheel',chatWheel,{passive:false,capture:true});
function chatKeyName(){const k=typeof BIND!=='undefined'&&BIND.chat;return k?keyLabel(k):'Enter';}
/* ilmoitus CHAT_TIP_T s liittymisen / pelin avautumisen jälkeen */
function chatTipLater(){clearTimeout(NETC.tipTm);NETC.tipTm=setTimeout(()=>{if(!netOn())return;msgA(typeof MOB!=='undefined'&&MOB.on?'Chat auki: napauta Lisää › Chat.':`Chat auki: paina ${chatKeyName()} ja kirjoita viesti.`,'loot',{bg:1,ttl:1e9,ok:netOn});},CHAT_TIP_T*1000);}
function chatReset(){clearTimeout(NETC.tipTm);chatClose();NETC.lines=[];if(NETC.el){NETC.el.remove();NETC.el=null;}}
