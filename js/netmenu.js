'use strict';
/* Hiidenmaa Online – netmenu.js (v4.44): päävalikon Moninpeli-näkymä (#netView, #menu[data-view="net"]).
   PÄÄTÖS (käyttäjä 15.12., yleinen käytäntö): päävalikossa erikseen Yksinpeli ja Moninpeli. Moninpelimaailmoilla oma lista (save.js 'mp', 6 paikkaa),
   jota hallitaan täällä: Isännöi (pelaa + avaa huone), Nimeä, Yksinpeliin (siirto), Poista, Uusi moninpelimaailma. Yksinpelin maailman voi milloin tahansa
   siirtää tai kopioida moninpeliin (Tuo yksinpelistä; pelissä "Avaa tämä maailma moninpeliin") ja takaisin. Liity koodilla: isännän maailmaan vieraana
   (vieraan omat maailmat eivät muutu). Nimi = seikkailijan oletusnimi (fish.js pNameDef). Yhteyspalvelin Lisäasetuksissa (hmo_nethost, tyhjä = PeerJS-pilvi). */
const NETM={moveBusy:false};
function nmStop(e){e.stopPropagation();}
function nmInp(el,enter){if(!el)return;el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&enter)enter();});el.addEventListener('keyup',nmStop);}
function netMenuStatus(){const e=$('#netView .netSt');if(e){e.textContent=NET.st||'';e.hidden=!NET.st;}}
function nmPlayers(){const l=[...NET.names.entries()].map(([id,n])=>esc(n)+(id===NET.id?' (sinä)':'')+(NET.mode==='guest'&&id===NET.hostId?' (isäntä)':NET.mode==='host'&&id===NET.id?' (isäntä)':''));
  return `<div class="netPl"><span class="note">Pelaajat ${l.length} / ${NET_MAX}:</span> ${l.join(' · ')}</div>`;}
function nmWorldInfo(w){return `${fmtAt(w.at)} · päivä ${w.day||1} · taso ${w.lvl||1} · ${(MAPS[w.mapId||0]||MAPS[0]).name}${w.min?` · ${w.min} min`:''}`;}
function netMenuRender(){const el=$('#netView');if(!el)return;
  {const b=$('#bNetS');if(b){const n=listMeta('mp').filter(Boolean).length;b.textContent=NET.mode==='host'?(NET.locked?`Peli lukittu · koodi ${NET.code}`:`Peli auki · koodi ${NET.code}`):NET.mode==='guest'?`Vieraana: ${NET.hostName}`:n?`${n} moninpelimaailmaa · isännöi tai liity koodilla`:'Pelaa kavereiden kanssa: isännöi tai liity koodilla';}}
  if($('#menu').dataset.view!=='net'&&el.childElementCount)return;   /* piirretään, kun näkymä avataan */
  const guest=NET.mode==='guest',host=NET.mode==='host',mm=listMeta('mp'),used=mm.filter(Boolean).length,free=mm.findIndex(x=>!x),sp=slotMeta();let h='';
  h+=`<div class="note netSt"${NET.st?'':' hidden'}>${esc(NET.st)}</div>`;
  h+=`<div class="netBox netTop"><label class="netNameL">Nimesi <input id="netName" class="search" maxlength="${NET_NAME_MAX}" placeholder="Seikkailija" value="${esc(netCleanName(pNameDef()))}"></label>`;
  if(host)h+=`<div class="netRoom${NET.locked?' locked':''}"><span>${NET.locked?'Pelisi on lukittu. Koodi:':'Pelisi on auki. Koodi:'}</span><b class="netCode" id="netCode">${NET.code}</b><button class="btn" id="bNetCopy">Kopioi koodi</button>`
    +`<button class="btn" id="bNetNewCode"${NET.busy?' disabled':''} title="Vanha koodi lakkaa toimimasta. Pelissä olevat jatkavat.">Uusi koodi</button><button class="btn${NET.locked?' pri':''}" id="bNetLock">${NET.locked?'Avaa lukko':'Lukitse'}</button><button class="btn" id="bNetStop">Sulje moninpeli</button>${nmPlayers()}`
    +`<span class="note">${NET.locked?'Lukittu: uudet pelaajat eivät pääse liittymään. Pelissä olevat jatkavat.':'Kerro koodi kaverille: Moninpeli → Liity.'}</span></div>`;
  else if(guest)h+=`<div class="netRoom"><span>Olet vieraana pelissä:</span><b>${esc(NET.hostName)}</b><button class="btn" id="bNetLeave">Poistu pelistä</button>${nmPlayers()}<span class="note">Vieras ei vielä voi muuttaa maailmaa (tulossa). Mitään ei tallennu omiin maailmoihisi. Vain isäntä voi pysäyttää pelin.</span></div>`;
  else h+=`<div class="netJoin"><input id="netJoinC" class="search netCodeIn" maxlength="${NET_CODE_N}" placeholder="KOODI" autocomplete="off" spellcheck="false" value="${esc(nmLastCode())}"><button class="btn pri" id="bNetJoin"${NET.busy?' disabled':''}>Liity peliin</button><span class="note">Kirjoita kaverisi koodi (${NET_CODE_N} merkkiä).</span></div>`;
  h+='</div>';
  if(!guest){
    if(started&&curList==='sp'&&curSlot>=0&&sp[curSlot]&&!host)h+=`<div class="netBox netOpen"><span><b>${esc(sp[curSlot].name)}</b> on yksinpelimaailma.</span><button class="btn pri" id="bNetOpenCur">Avaa tämä maailma moninpeliin</button></div>`;
    h+=`<h3>Moninpelimaailmat <span class="note">${used} / ${SLOTS}</span></h3>`;
    h+=mm.map((w,i)=>!w?'':`<div class="world${isCurWorld('mp',i)?' cur':''}" data-mi="${i}">${isCurWorld('mp',i)?`<span class="wTag cur">${host?'Auki · '+NET.code:'Pelaat nyt'}</span>`:''}<div class="wInfo"><b class="wName">${esc(w.name)}</b><span>${nmWorldInfo(w)}</span></div>
      <div class="wBtns"><button class="btn pri" data-mhost="${i}">${isCurWorld('mp',i)?(host?'Pelissä':'Avaa peli'):'Isännöi'}</button><button class="btn" data-mren="${i}">Nimeä</button><button class="btn" data-mmove="${i}" title="Siirrä yksinpelin maailmoihin">Yksinpeliin</button><button class="btn" data-mdel="${i}">Poista</button></div></div>`).join('');
    h+=free>=0?`<div class="wNew"><input id="netNewName" class="search" maxlength="28" placeholder="Moninpeli ${free+1}"><button class="mbtn" id="bNetNew"><i class="mIco">ᛞ</i>Uusi moninpelimaailma<small class="bh">Uusi saari, joka aukeaa heti kavereille</small><b class="mSheen"></b></button></div>`
      :`<div class="note">Kaikki ${SLOTS} moninpelipaikkaa ovat käytössä. Siirrä tai poista maailma tehdäksesi uuden.</div>`;
    const spl=sp.map((w,i)=>!w?'':`<div class="netImp"><div class="wInfo"><b>${esc(w.name)}</b><span>${nmWorldInfo(w)}</span></div><div class="wBtns"><button class="btn" data-smove="${i}">Siirrä</button><button class="btn" data-scopy="${i}">Kopioi</button></div></div>`).join('');
    if(spl)h+=`<h3>Tuo yksinpelistä <span class="note">siirrä tai kopioi maailma moninpeliin</span></h3>`+spl;}
  h+=`<details class="netAdv"><summary>Lisäasetukset</summary><label>Yhteyspalvelin <input id="netHostIn" class="search" placeholder="tyhjä = PeerJS-pilvi (oletus)" value="${esc((()=>{try{return localStorage.getItem('hmo_nethost')||'';}catch(e){return '';}})())}"></label>
    <span class="note">Selaimet yhdistetään suoraan toisiinsa. Palvelin vain auttaa niitä löytämään toisensa. Muuta vain, jos oletus lakkaa toimimasta.</span></details>`;
  el.innerHTML=h;nmBind(el);}
function nmBind(el){const q=s=>el.querySelector(s);
  {const n=q('#netName');nmInp(n,()=>n.blur());if(n)n.onchange=()=>{const v=netCleanName(n.value);if(!v)return;pNameDef(v);if(netOn()){netRename(v);netStatus(`Nimesi on nyt ${v}.`);}};}   /* v4.46 nimen vaihto myös kesken pelin */
  {const c=q('#netJoinC'),b=q('#bNetJoin');if(c){nmInp(c,()=>b.click());c.oninput=()=>{const v=netCleanCode(c.value);if(v!==c.value)c.value=v;};}
    if(b)b.onclick=()=>{if(!nmNeedName())return;const code=netCleanCode(c.value);if(code.length!==NET_CODE_N){netStatus(`Koodissa on ${NET_CODE_N} merkkiä.`);return;}
      const go=()=>{if(started&&curSlot>=0)saveGame(true);netJoin(code,(ok,err)=>{if(!ok)netStatus(err);netMenuRender();});netMenuRender();};
      if(started)keyDialog('Liitytäänkö kaverin peliin?',[['Liity',go],['Peruuta',null]],'Nykyinen maailmasi tallennetaan ja suljetaan.');else go();};}
  {const b=q('#bNetCopy');if(b)b.onclick=()=>{try{navigator.clipboard.writeText(NET.code).then(()=>netStatus('Koodi kopioitu.'),()=>netStatus('Koodi: '+NET.code));}catch(e){netStatus('Koodi: '+NET.code);}};}
  {const b=q('#bNetNewCode');if(b)b.onclick=()=>keyDialog('Arvotaanko uusi koodi?',[['Uusi koodi',()=>netNewCode(()=>netMenuRender())],['Peruuta',null]],'Vanha koodi lakkaa toimimasta. Pelissä olevat kaverit jatkavat normaalisti.');}
  {const b=q('#bNetLock');if(b)b.onclick=()=>netLock(!NET.locked);}
  {const b=q('#bNetStop');if(b)b.onclick=()=>keyDialog('Suljetaanko moninpeli?',[['Sulje',()=>{netStop('Moninpeli suljettu.','stop');netStatus('Moninpeli suljettu. Maailma jatkuu yksin.');}],['Peruuta',null]],'Vieraat palaavat omaan valikkoonsa. Maailmasi jatkuu ja tallentuu.');}
  {const b=q('#bNetLeave');if(b)b.onclick=()=>keyDialog('Poistutaanko pelistä?',[['Poistu',()=>netGuestEnd('Poistuit pelistä.',true)],['Peruuta',null]]);}
  {const b=q('#bNetOpenCur');if(b)b.onclick=()=>nmNeedName()&&keyDialog('Avataanko tämä maailma moninpeliin?',[['Siirrä',()=>nmOpenCur(false)],['Kopioi',()=>nmOpenCur(true)],['Peruuta',null]],
    'Siirrä = maailma siirtyy Moninpeli-listalle. Kopioi = yksinpelin maailma jää ennalleen, moninpeliin tulee kopio. Voit siirtää maailman myöhemmin takaisin.');}
  el.querySelectorAll('[data-mhost]').forEach(b=>b.onclick=()=>nmHost(+b.dataset.mhost));
  el.querySelectorAll('[data-mren]').forEach(b=>b.onclick=()=>{const i=+b.dataset.mren,row=el.querySelector(`.world[data-mi="${i}"] .wName`),m=listMeta('mp');if(!row||!m[i])return;
    const inp=document.createElement('input');inp.className='search';inp.maxLength=28;inp.value=m[i].name;row.replaceWith(inp);inp.focus();inp.select();
    const done=ok=>{if(inp.dataset.done)return;inp.dataset.done=1;if(ok&&inp.value.trim()){const mm=listMeta('mp');if(mm[i]){mm[i].name=inp.value.trim();setListMeta('mp',mm);}}netMenuRender();refreshMenu();};
    inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')done(true);else if(e.key==='Escape')done(false);};inp.onblur=()=>done(true);});
  el.querySelectorAll('[data-mmove]').forEach(b=>b.onclick=()=>{const i=+b.dataset.mmove,m=listMeta('mp');if(!m[i])return;
    keyDialog(`Siirretäänkö «${m[i].name}» yksinpeliin?`,[['Siirrä',()=>{const j=worldMove('mp',i,false);netStatus(j<0?'Yksinpelin paikat ovat täynnä – poista ensin maailma.':`«${m[i].name}» siirretty yksinpeliin.`);netMenuRender();refreshMenu();}],['Peruuta',null]],
      isCurWorld('mp',i)&&NET.mode==='host'?'Moninpeli suljetaan, mutta voit jatkaa maailmaa yksin.':'');});
  el.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=()=>{const i=+b.dataset.mdel,m=listMeta('mp');if(!m[i])return;if(isCurWorld('mp',i)){netStatus('Et voi poistaa maailmaa, jossa pelaat nyt.');return;}
    keyDialog(`Poistetaanko moninpelimaailma «${m[i].name}» pysyvästi?`,[['Vahvista',()=>{listDelete('mp',i);netMenuRender();refreshMenu();}],['Peruuta',null]],'Poistoa ei voi perua.');});
  const imp=copy=>b=>b.onclick=()=>{const i=+(copy?b.dataset.scopy:b.dataset.smove),m=slotMeta();if(!m[i])return;const j=worldMove('sp',i,copy);
    netStatus(j<0?'Moninpelin paikat ovat täynnä – siirrä tai poista ensin maailma.':`«${m[i].name}» ${copy?'kopioitu':'siirretty'} moninpeliin.`);netMenuRender();refreshMenu();};
  el.querySelectorAll('[data-smove]').forEach(imp(false));el.querySelectorAll('[data-scopy]').forEach(imp(true));
  {const nb=q('#bNetNew'),ni=q('#netNewName');if(nb){nmInp(ni,()=>nb.click());nb.onclick=()=>{if(!nmNeedName())return;const mm=listMeta('mp'),j=mm.findIndex(x=>!x);if(j<0)return;const name=(ni.value.trim()||`Moninpeli ${j+1}`).slice(0,28);
    keyDialog(`Aloitetaanko uusi moninpelimaailma «${name}»?`,[['Aloita',()=>{if(started)saveGame(true);if(NET.mode==='host')netStop('','world');const m2=listMeta('mp');m2[j]={name,at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};setListMeta('mp',m2);
      setCurList('mp');setCurSlot(j);tutChoose(false);netHostWhenReady();startNewGame();}],['Peruuta',null]],started?'Nykyinen maailma tallennetaan ensin. Peli aukeaa kavereille heti, kun maailma on valmis.':'Peli aukeaa kavereille heti, kun maailma on valmis.');};}}
  {const hi=q('#netHostIn');if(hi){nmInp(hi,()=>hi.blur());hi.onchange=()=>{try{const v=hi.value.trim();if(v)localStorage.setItem('hmo_nethost',v);else localStorage.removeItem('hmo_nethost');}catch(e){}netStatus('Yhteyspalvelin tallennettu.');};}}}
/* Isännöi: oma maailma pelissä → avaa huone heti; muuten ladataan maailma ja huone aukeaa, kun se on käynnissä (net.js netTick) */
function nmHost(i){const m=listMeta('mp');if(!m[i]||!nmNeedName())return;
  if(isCurWorld('mp',i)){if(NET.mode==='host'){$('#bResume').click();return;}netHostStart((ok,err)=>{netStatus(ok?'':err);netMenuRender();refreshMenu();});return;}
  const d=listData('mp',i);if(!d){netStatus('Tallennus puuttuu tai on rikki.');return;}
  const go=()=>{if(started)saveGame(true);if(NET.mode==='host')netStop('','world');setCurList('mp');setCurSlot(i);netHostWhenReady();playSave(d,`Tervetuloa takaisin: ${m[i].name}.`);};
  if(started)keyDialog(`Isännöidäänkö maailmaa «${m[i].name}»?`,[['Isännöi',go],['Peruuta',null]],'Nykyinen maailma tallennetaan ensin.');else go();}
/* pelissä oleva yksinpelimaailma moninpeliin: siirto (sama maailma vaihtaa listaa) tai kopio (jatketaan kopiossa, alkuperäinen jää yksinpeliin) */
function nmOpenCur(copy){const j=worldMove('sp',curSlot,copy);if(j<0){netStatus('Moninpelin paikat ovat täynnä – siirrä tai poista ensin maailma.');return;}
  if(copy){setCurList('mp');setCurSlot(j);}netHostStart((ok,err)=>{netStatus(ok?'':err);netMenuRender();refreshMenu();});netMenuRender();refreshMenu();}
{const b=$('#bNet');if(b)b.onclick=()=>setMenuView('net');}
/* v4.46 käyttäjä: viimeksi syötetty liittymiskoodi säilyy kentässä (hmo_netlast, tallennetaan net.js netJoin) */
function nmLastCode(){try{return netCleanCode(localStorage.getItem('hmo_netlast')||'');}catch(e){return '';}}
/* v4.46 käyttäjä: isäntä ja vieras valitsevat nimen ennen peliä (näkyy muille, nimikyltissä ja chatissa) */
function nmNeedName(){const n=$('#netName'),v=netCleanName(n?n.value:pNameDef());if(!v){netStatus('Kirjoita ensin nimesi – se näkyy muille pelaajille ja chatissa.');if(n){n.focus();n.classList.add('need');setTimeout(()=>n.classList.remove('need'),1600);}return false;}
  pNameDef(v);if(netOn())netRename(v);return true;}
/* v4.46 käyttäjä: vieras putoaa pelistä (isäntä lopetti, yhteys katkesi) → EI sivun uudelleenlatausta: peli jäätyy (state 'netend', kuten ennen
   lopputekstejä), häipyy mustaan NM_FADE s, päävalikko ilman avointa maailmaa (started=false), ilmoitus syystä. Itse poistuessa (own) ei ilmoitusta. */
const NM_FADE=1.4,NM_HOLD=.6,NM_OUT=.8;
function nmLeave(why,own){let f=$('#netFade');if(!f){f=document.createElement('div');f.id='netFade';f.innerHTML='<div class="nfT"></div><div class="nfS"></div>';document.body.appendChild(f);}
  f.querySelector('.nfT').textContent=own?'Poistuit pelistä':'Yhteys katkesi';f.querySelector('.nfS').textContent=own?'':(why||'');f.hidden=false;f.classList.remove('on');
  requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.add('on')));
  if(typeof releaseLock==='function')releaseLock();if(typeof chatClose==='function')chatClose();state='netend';mouseL=mouseR=false;if(typeof keysClear==='function')keysClear();
  try{if(window.__mus&&window.__mus.stop)window.__mus.stop(NM_FADE);}catch(e){}
  setTimeout(()=>{try{if(openPanel)closePanels(false,true);}catch(e){}
    started=false;state='menu';for(const id of ['#hud','#settings','#keyDlg','#deadS','#winS'])if($(id))$(id).hidden=true;{const d=$('#deathDim');if(d)d.style.opacity=0;}
    {const s=$('#loadScr');if(s){s.dataset.fin='1';s.remove();}window.__ldBusy=0;window.__ldAfter=null;}
    $('#menu').hidden=false;setMenuView('main');if(typeof logoRandom==='function')logoRandom();refreshMenu();netMenuRender();
    try{if(window.__mus&&window.__mus.menu)window.__mus.menu();}catch(e){}
    f.classList.remove('on');setTimeout(()=>{f.hidden=true;NET.ending=false;if(!own)keyDialog('Yhteys katkesi.',[['OK',null]],'Syy: '+(why||'tuntematon.'));},NM_OUT*1000);},(NM_FADE+NM_HOLD)*1000);}
/* v4.44 käyttäjä: päävalikon ONLINE eeppisenä animaationa – kirjaimet nousevat hehkuen yksitellen, kultainen kiilto kulkee aaltona, hehku sykkii,
   kipinät nousevat (css .olOn/.olL/.olSp). Kirjaimet jaetaan vasta tässä: index.html:n teksti ja textContent pysyvät "ONLINE". */
(function(){for(const e of document.querySelectorAll('.mTitle .mBetaT')){if(e.classList.contains('olOn')||e.textContent.trim()!=='ONLINE')continue;
  e.textContent='';e.setAttribute('aria-label','ONLINE');[...'ONLINE'].forEach((ch,i)=>{const s=document.createElement('span');s.className='olL';s.style.setProperty('--i',i);s.textContent=ch;s.setAttribute('aria-hidden','true');e.appendChild(s);});
  for(let i=0;i<9;i++){const k=document.createElement('i');k.className='olSp';k.style.cssText=`--x:${(6+Math.random()*88).toFixed(1)}%;--d:${(-Math.random()*4).toFixed(2)}s;--t:${(2.6+Math.random()*2.2).toFixed(2)}s;--dx:${((Math.random()-.5)*26).toFixed(0)}px`;e.appendChild(k);}
  e.classList.add('olOn');}})();
