'use strict';
/* Hiidenmaa Online – netchat.js (v4.45 = m0.02, käyttäjä 15.12.): pelaajien välinen tekstichat moninpelissä.
   Avaus omalla näppäimellä (BIND.chat, oletus Enter; mobiilissa Lisää › Chat), Enter lähettää, Esc sulkee. Rivit näkyvät vasemmalla (#netChat,
   #hudin sisällä): uusimmat CHAT_SHOW riviä, häipyvät CHAT_FADE s:n jälkeen; chat auki = koko historia (CHAT_KEEP) vieritettävänä.
   Viestit kulkevat isännän kautta (net.js: vieras {t:'chat',m} → isäntä tarkistaa ja välittää {t:'chat',id,n,m} muille). Teksti aina textContent:lla.
   Liittyessä (vieras) ja pelin avautuessa (isäntä) ilmoitus CHAT_TIP_T s:n viiveellä, millä chat aukeaa. Yksinpelissä (NET off) chat ei aukea. */
const CHAT_MAX=100,CHAT_KEEP=50,CHAT_SHOW=8,CHAT_FADE=10,CHAT_TIP_T=10,CHAT_GAP=.5;
const NETC={lines:[],open:false,el:null,list:null,inp:null,tipTm:0,lastT:-1e9};
function chatClean(t){return String(t||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,CHAT_MAX);}
function chatEl(){if(NETC.el)return NETC.el;const hud=$('#hud');if(!hud)return null;const e=document.createElement('div');e.id='netChat';
  e.innerHTML='<div class="ncList" aria-live="polite"></div><div class="ncRow"><input class="ncIn" maxlength="'+CHAT_MAX+'" placeholder="Kirjoita viesti…" autocomplete="off" spellcheck="false"><button class="btn ncSend" type="button">Lähetä</button></div>';
  hud.appendChild(e);NETC.el=e;NETC.list=e.querySelector('.ncList');NETC.inp=e.querySelector('.ncIn');
  NETC.inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();chatSubmit();}else if(ev.key==='Escape'){ev.preventDefault();chatClose();}});
  NETC.inp.addEventListener('keyup',ev=>ev.stopPropagation());
  e.querySelector('.ncSend').addEventListener('click',ev=>{ev.stopPropagation();chatSubmit();});
  for(const k of ['pointerdown','mousedown','touchstart'])e.addEventListener(k,ev=>{if(NETC.open)ev.stopPropagation();},{passive:true});
  return e;}
function chatOpen(){if(!netOn()||NETC.open||P.dead||(state!=='play'&&state!=='ui'))return false;const e=chatEl();if(!e)return false;
  if(typeof keysClear==='function')keysClear();NETC.open=true;e.classList.add('open');chatRender();setTimeout(()=>{try{NETC.inp.focus();}catch(x){}},0);return true;}
function chatClose(){if(!NETC.open)return;NETC.open=false;if(NETC.inp){NETC.inp.value='';NETC.inp.blur();}if(NETC.el)NETC.el.classList.remove('open');chatRender();}
function chatSubmit(){const m=chatClean(NETC.inp&&NETC.inp.value);if(!m){chatClose();return;}const t=performance.now()/1000;if(t-NETC.lastT<CHAT_GAP)return;NETC.lastT=t;
  if(typeof netChatSend==='function')netChatSend(m);chatClose();}
function chatAdd(name,m,sys){m=chatClean(m);if(!m)return;NETC.lines.push({n:netCleanName(name)||'?',m,t:performance.now()/1000,sys:!!sys,me:name===NET.name&&!sys});
  if(NETC.lines.length>CHAT_KEEP)NETC.lines.shift();chatRender();}
function chatRender(){const e=chatEl();if(!e)return;const L=NETC.open?NETC.lines:NETC.lines.slice(-CHAT_SHOW),now=performance.now()/1000;NETC.list.textContent='';
  for(const l of L){const d=document.createElement('div');d.className='ncL'+(l.sys?' sys':'')+(l.me?' me':'');d.dataset.t=l.t;if(!l.sys){const b=document.createElement('b');b.textContent=l.n+': ';d.appendChild(b);}d.appendChild(document.createTextNode(l.m));
    if(!NETC.open&&now-l.t>CHAT_FADE)d.classList.add('gone');NETC.list.appendChild(d);}
  NETC.list.scrollTop=NETC.list.scrollHeight;e.hidden=!netOn()&&!NETC.lines.length;}
/* häivytys (net.js netTick kutsuu): rivi piiloon CHAT_FADE s:n jälkeen, kun chat on kiinni */
function chatTick(){if(NETC.open&&(P.dead||(state!=='play'&&state!=='ui')))chatClose();if(!NETC.el||NETC.open)return;const now=performance.now()/1000;
  for(const d of NETC.list.children)if(!d.classList.contains('gone')&&now-(+d.dataset.t)>CHAT_FADE)d.classList.add('gone');}
function chatKeyName(){const k=typeof BIND!=='undefined'&&BIND.chat;return k?keyLabel(k):'Enter';}
/* ilmoitus CHAT_TIP_T s liittymisen / pelin avautumisen jälkeen */
function chatTipLater(){clearTimeout(NETC.tipTm);NETC.tipTm=setTimeout(()=>{if(!netOn())return;msg(typeof MOB!=='undefined'&&MOB.on?'Chat auki: napauta Lisää › Chat.':`Chat auki: paina ${chatKeyName()} ja kirjoita viesti.`,'loot');},CHAT_TIP_T*1000);}
function chatReset(){clearTimeout(NETC.tipTm);chatClose();NETC.lines=[];if(NETC.el){NETC.el.remove();NETC.el=null;}}
