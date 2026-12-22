'use strict';
/* Hiidenmaa Online – netmenu.js (v4.44): päävalikon Moninpeli-näkymä (#netView, #menu[data-view="net"]).
   PÄÄTÖS (käyttäjä 15.12., yleinen käytäntö): päävalikossa erikseen Yksinpeli ja Moninpeli. Moninpelimaailmoilla oma lista (save.js 'mp', 6 paikkaa),
   jota hallitaan täällä: Isännöi (pelaa + avaa huone), Nimeä, Yksinpeliin (siirto), Poista, Uusi moninpelimaailma. Yksinpelin maailman voi milloin tahansa
   siirtää tai kopioida moninpeliin (Tuo yksinpelistä; pelissä "Avaa tämä maailma moninpeliin") ja takaisin. Liity koodilla: isännän maailmaan vieraana
   (vieraan omat maailmat eivät muutu). Nimi = seikkailijan oletusnimi (fish.js pNameDef). Yhteyspalvelin Lisäasetuksissa (hmo_nethost, tyhjä = PeerJS-pilvi). */
const NETM={moveBusy:false,tcOpen:false};
function nmStop(e){e.stopPropagation();}
function nmInp(el,enter){if(!el)return;el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&enter)enter();});el.addEventListener('keyup',nmStop);}
/* v4.65 tilateksti otsikkorivillä (ei sisällön yläpuolella) – sen tulo ei siirrä syöteruutuja eikä kortteja */
function netMenuStatus(){let e=$('#netSt');if(!e){const h=$('#mvTitle');if(!h)return;e=document.createElement('span');e.id='netSt';e.setAttribute('role','status');h.after(e);}e.textContent=NET.st||'';e.title=NET.st||'';}
function nmPlayers(){const l=[...NET.names.entries()].map(([id,n])=>esc(n)+(NET.mode==='host'&&id===NET.id?' (sinä, isäntä)':id===NET.id?' (sinä)':NET.mode==='guest'&&id===NET.hostId?' (isäntä)':'')
    +(id!==NET.id&&typeof ncoMuted==='function'?` <button class="lnk netMute" data-mute="${esc(id)}" title="${ncoMuted(id)?'Näytä taas tämän pelaajan chat-viestit':'Piilota tämän pelaajan chat-viestit sinulta (vain tämän istunnon ajan)'}">${ncoMuted(id)?'Poista mykistys':'Mykistä'}</button>`:'')
    +(NET.mode==='host'&&id!==NET.id&&NET.conns.has(id)?` <button class="lnk netKick" data-kick="${esc(id)}" title="Poista pelaaja pelistä (ei pääse takaisin ennen kuin suljet moninpelin)">Poista</button>`:''));   /* v4.54 vaihe 7 (netcoop.js netKick) */
  const pv=typeof flags!=='undefined'&&flags&&flags.pvpOff;
  return `<div class="netPl"><span class="note">Pelaajat ${l.length} / ${NET_MAX}:</span> ${l.join(' · ')}</div>`
    +(NET.mode==='host'?`<div class="netPl"><button class="btn${pv?'':' pri'}" id="bNetPvp" title="Voivatko pelaajat satuttaa toisiaan lyönneillä ja nuolilla">PvP: ${pv?'pois':'päällä'}</button></div>`
      :NET.mode==='guest'?`<div class="netPl"><span class="note">PvP ${pv?'pois päältä – pelaajat eivät voi satuttaa toisiaan':'päällä – lyönnit ja nuolet osuvat myös pelaajiin'} (isäntä päättää).</span></div>`:'');}
function nmWorldInfo(w){return `${fmtAt(w.at)} · päivä ${w.day||1} · taso ${w.lvl||1}${w.min?` · ${w.min} min`:''}`;}
/* v4.49 käyttäjä: Moninpeli-näkymä samaan teemaan kuin Yksinpeli (maailmakortit, merkit, tuplaklikkaus, Uusi-laatikko); yläosa kahtena lohkona
   (Nimesi | Liity kaverin peliin / oma huone); maailman pysyvä koodi kortissa (Uusi koodi vaihtaa sen pysyvästi). */
function nmTags(w,cur,last){const t=[];if(cur)t.push(`<span class="wTag cur">${NET.mode==='host'?(NET.locked?'Lukittu':'Auki'):'Pelaat nyt'}</span>`);else if(last)t.push('<span class="wTag last">Viimeksi pelattu</span>');
  if(w.dev)t.push('<span class="wTag dev" title="Maailmassa on käytetty DEV-tilaa">DEV käytetty</span>');return t.length?`<div class="wTags">${t.join('')}</div>`:'';}
function netMenuRender(){const el=$('#netView');if(!el)return;
  {const b=$('#bNetS');if(b){const n=listMeta('mp').filter(Boolean).length;b.textContent=NET.mode==='host'?(NET.locked?`Peli lukittu · koodi ${NET.code}`:`Peli auki · koodi ${NET.code}`):NET.mode==='guest'?`Vieraana: ${NET.hostName}`:NET.reCode?`Yhteys katkesi · Yhdistä uudelleen (${NET.reCode})`:n?`${n} moninpelimaailma${n>1?'a':''} · isännöi tai liity koodilla`:'Pelaa kavereiden kanssa: isännöi tai liity koodilla';}}
  if($('#menu').dataset.view!=='net'&&el.childElementCount)return;   /* piirretään, kun näkymä avataan */
  const guest=NET.mode==='guest',host=NET.mode==='host',mm=listMeta('mp'),used=mm.filter(Boolean).length,free=mm.findIndex(x=>!x),sp=slotMeta(),lw=started?-1:lastWorld(mm);let h='';
  netMenuStatus();
  h+=`<div class="netBox netTop${host&&typeof NETQ!=='undefined'&&NETQ.bw?' qrBig':''}"><div class="netSec netMe"><span class="netLbl">Nimesi</span><input id="netName" class="search" maxlength="${NET_NAME_MAX}" placeholder="Kirjoita nimesi" value="${esc(netCleanName(pNameDef()))}">${typeof lookCardHtml==='function'?lookCardHtml('bNetLook'):''}<span class="note">Nimi, hahmo ja väri näkyvät muille heti.</span></div>`;
  if(host)h+=`<div class="netSec netRoom${NET.locked?' locked':''}${typeof netQrHtml==='function'?' hasQr'+(NETQ.bw?' qrBig':''):''}">${typeof netQrHtml==='function'?netQrHtml():''}<span class="netLbl">${NET.locked?'Pelisi on lukittu':'Pelisi on auki'} · ${esc((mm[curSlot]||{}).name||'')}</span>`
    +`<div class="netCodeRow"><b class="netCode" id="netCode" title="Maailman liittymiskoodi">${NET.code}</b><button class="btn" id="bNetCopy">Kopioi koodi</button>${typeof netQrHtml==='function'?'<button class="btn" id="bNetLink" title="Linkki avaa pelin ja liittää kaverisi suoraan">Kopioi liittymislinkki</button>':''}`
    +`<button class="btn" id="bNetNewCode"${NET.busy?' disabled':''} title="Vanha koodi lakkaa toimimasta. Pelissä olevat jatkavat.">Uusi koodi</button><button class="btn${NET.locked?' pri':''}" id="bNetLock">${NET.locked?'Avaa lukko':'Lukitse'}</button><button class="btn" id="bNetStop">Sulje moninpeli</button></div>${nmPlayers()}<div class="netCodeRow"><button class="btn" id="bNetReg" title="Hahmot, siirtokoodit ja varmuuskopio-oikeudet">Pelaajat ja oikeudet</button></div>`
    +`<span class="note">${NET.locked?'Lukittu: uudet pelaajat eivät pääse liittymään. Pelissä olevat jatkavat.':NET.tmpCode?'Tilapäinen koodi: maailman oma koodi oli varattu. Seuraavalla kerralla käytetään taas maailman koodia.':'Koodi pysyy tällä maailmalla samana – kaverisi voi liittyä sillä aina uudelleen.'}</span></div>`;
  else if(guest)h+=`<div class="netSec netRoom"><span class="netLbl">Olet vieraana</span><div class="netCodeRow"><b class="netHostN">${esc(NET.hostName)}</b><button class="btn" id="bNetLeave">Poistu pelistä</button></div>${nmPlayers()}<span class="note">Mitään ei tallennu omiin maailmoihisi. Vain isäntä voi pysäyttää pelin.</span>${nmTcMineHtml()}</div>`;
  else h+=`<div class="netSec netJoin"><span class="netLbl">Liity kaverin peliin</span><div class="netCodeRow"><input id="netJoinC" class="search netCodeIn" maxlength="${NET_CODE_N}" placeholder="KOODI" autocomplete="off" spellcheck="false" value="${esc(nmLastCode())}"><button class="btn pri" id="bNetJoin"${NET.busy?' disabled':''}>Liity peliin</button></div><span class="note">Kaverisi maailman koodi (${NET_CODE_N} merkkiä). Viimeisin koodi muistetaan.</span><details class="netTcIn"${NETM.tcOpen?' open':''}><summary>Jatkatko hahmoasi toiselta laitteelta?</summary><div class="netCodeRow netPop"><input id="netTcC" class="search netCodeIn" maxlength="7" placeholder="SIIRTOKOODI" autocomplete="off" spellcheck="false"><span class="note">Kirjoita siirtokoodi ja paina Liity peliin. Koodin saat isännältä tai vanhalta laitteeltasi (pelin aikana Moninpeli › Jatka toisella laitteella).</span></div></details>${NET.reCode?`<div class="netCodeRow netRe"><button class="btn pri" id="bNetRe"${NET.busy?' disabled':''}>Yhdistä uudelleen (${NET.reCode})</button><span class="note">Yhteys katkesi – palaat samaan hahmoon.</span></div>`:''}</div>`;
  h+='</div>';
  if(!guest){
    if(started&&curList==='sp'&&curSlot>=0&&sp[curSlot]&&!host)h+=`<div class="netBox netOpen"><span><b>${esc(sp[curSlot].name)}</b> on yksinpelimaailma.</span><button class="btn pri" id="bNetOpenCur">Avaa tämä maailma moninpeliin</button></div>`;
    h+=`<h3>Moninpelimaailmat <span class="note">${used} / ${SLOTS}</span></h3>`;
    h+=mm.map((w,i)=>{if(!w)return '';const cur=isCurWorld('mp',i),code=cur&&host?NET.code:netCleanCode(w.code);
      return `<div class="world mpw${cur?' cur':i===lw?' last':''}" data-mi="${i}" title="Tuplaklikkaus: ${cur?'palaa peliin':'isännöi'} · pidä pohjassa 1 s: kopioi varmuuskopio">${nmTags(w,cur,i===lw)}<div class="wInfo"><b class="wName">${esc(w.name)}</b><span>${nmWorldInfo(w)}</span>${worldMapLine(w)}</div>
      <div class="wCode"><span>Koodi</span>${code?`<b>${code}</b>`:'<i>arvotaan, kun isännöit ensimmäisen kerran</i>'}${cur&&host||!code?'':`<button class="lnk" data-mcode="${i}" title="Arvo maailmalle uusi pysyvä koodi – vanha lakkaa toimimasta">Uusi koodi</button>`}</div>
      <div class="wBtns"><button class="btn pri" data-mhost="${i}">${cur?(host?'Pelissä':'Avaa peli'):'Isännöi'}</button><button class="btn" data-mreg="${i}" title="Hahmot, siirtokoodit ja varmuuskopio-oikeudet">Pelaajat</button><button class="btn" data-mren="${i}">Nimeä</button><button class="btn" data-mmove="${i}" title="Siirrä yksinpelin maailmoihin">Yksinpeliin</button><button class="btn" data-mdel="${i}"${cur?' title="Et voi poistaa maailmaa, jossa pelaat nyt."':''}>Poista</button></div></div>`;}).join('');
    h+=free>=0?`<div class="wNew"><input id="netNewName" class="search" maxlength="28" placeholder="Moninpeli ${free+1}"><label class="wTut"><input type="checkbox" id="netNewTut"${tutDefault()?' checked':''}> Opastus uuden maailman alkuun</label><button class="mbtn holdBtn" id="bNetNew"><i class="mIco">ᛞ</i>Uusi moninpelimaailma<small class="bh">Uusi saari, joka aukeaa heti kavereille · pidä pohjassa = heti</small><b class="mSheen"></b></button></div>`
      :`<div class="note">Kaikki ${SLOTS} moninpelipaikkaa ovat käytössä. Siirrä tai poista maailma tehdäksesi uuden.</div>`;
    const spl=sp.map((w,i)=>!w?'':`<div class="world spw" data-si="${i}">${w.dev?'<div class="wTags"><span class="wTag dev">DEV käytetty</span></div>':''}<div class="wInfo"><b class="wName">${esc(w.name)}</b><span>${nmWorldInfo(w)}</span>${worldMapLine(w)}</div><div class="wBtns"><button class="btn" data-smove="${i}" title="Maailma siirtyy Moninpeli-listalle">Siirrä</button><button class="btn" data-scopy="${i}" title="Yksinpelin maailma jää ennalleen, moninpeliin tulee kopio">Kopioi</button></div></div>`).join('');
    if(spl)h+=`<h3>Tuo yksinpelistä <span class="note">siirrä tai kopioi maailma moninpeliin</span></h3>`+spl;}
  h+=`<details class="netAdv"${MADV.mp?' open':''} data-adv="mp"><summary>Lisäasetukset</summary>${!guest&&free>=0&&DEV?madvSeed('netNewSeed'):''}<label>Yhteyspalvelin <input id="netHostIn" class="search" placeholder="tyhjä = PeerJS-pilvi (oletus)" value="${esc((()=>{try{return localStorage.getItem('hmo_nethost')||'';}catch(e){return '';}})())}"></label>
    <span class="note">Selaimet yhdistetään suoraan toisiinsa. Palvelin vain auttaa niitä löytämään toisensa. Muuta vain, jos oletus lakkaa toimimasta.</span></details>`;
  const sc=nmScroller(el),st=sc?sc.scrollTop:0;el.innerHTML=h;if(sc&&sc.scrollTop!==st)sc.scrollTop=st;   /* v4.58 vieritys pysyy uudelleenpiirrossa (kortit eivät hyppää) */
  nmBind(el);madvBind(el);if(typeof catHeads==='function')catHeads(el);if(typeof netQrBind==='function')netQrBind(el);}   /* v4.57 QR ja liittymislinkki */
function nmScroller(el){for(let e=el;e&&e!==document.body;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight)return e;}return null;}
function nmBind(el){const q=s=>el.querySelector(s);{const b=q('#bNetLook');if(b)b.onclick=lookOpen;}   /* v4.65 hahmon muokkaus */
  {const n=q('#netName');nmInp(n,()=>n.blur());if(n)n.onchange=()=>{const v=netCleanName(n.value);if(!v)return;pNameDef(v);if(typeof lookFace==='function')lookFace();if(netOn()){netRename(v);netStatus(`Nimesi on nyt ${v}.`);}};}   /* v4.46 nimen vaihto myös kesken pelin */
  {const c=q('#netJoinC'),b=q('#bNetJoin');if(c){nmInp(c,()=>b.click());c.oninput=()=>{const v=netCleanCode(c.value);if(v!==c.value)c.value=v;};}
    const tci=q('#netTcC');if(tci){nmInp(tci,()=>b.click());tci.oninput=()=>{const v=netCleanCode(tci.value),f=v.length>3?v.slice(0,3)+'-'+v.slice(3):v;if(f!==tci.value)tci.value=f;};}
    {const dt=q('details.netTcIn');if(dt)dt.ontoggle=()=>{NETM.tcOpen=dt.open;};}
    if(b)b.onclick=()=>{if(!nmNeedName())return;const code=netCleanCode(c.value);if(code.length!==NET_CODE_N){netStatus(`Koodissa on ${NET_CODE_N} merkkiä.`);return;}
      const tc=tci?netCleanCode(tci.value):'';if(tc&&tc.length!==NET_CODE_N){netStatus(`Siirtokoodissa on ${NET_CODE_N} merkkiä (esim. ABC-DEF).`);return;}   /* v4.61 hahmo toiselta laitteelta */
      const go=()=>{if(started&&curSlot>=0)saveGame(true);netJoin(code,(ok,err)=>{if(!ok)netStatus(err);netMenuRender();},tc);netMenuRender();};
      if(started)keyDialog('Liitytäänkö kaverin peliin?',[['Liity',go],['Peruuta',null]],'Nykyinen maailmasi tallennetaan ja suljetaan.');else go();};}
  {const b=q('#bNetRe');if(b)b.onclick=()=>nmRejoin();}
  {const b=q('#bNetReg');if(b)b.onclick=()=>nmRegDlg(curSlot);}el.querySelectorAll('[data-mreg]').forEach(b=>b.onclick=()=>nmRegDlg(+b.dataset.mreg));   /* v4.61 Pelaajat-valikko */
  {const b=q('#bNetTc');if(b)b.onclick=()=>{if(typeof netTcAsk==='function'&&netTcAsk())netStatus('Pyydetään siirtokoodia isännältä…');};}
  {const b=q('#bNetTcCp');if(b)b.onclick=()=>nmCopy(nchrFmt(NET.tcMine.c));}
  {const b=q('#bNetPvp');if(b)b.onclick=()=>{if(typeof netPvpSet==='function')netPvpSet(!flags.pvpOff);netMenuRender();};}   /* v4.54 PvP-asetus */
  for(const b of el.querySelectorAll('[data-mute]'))b.onclick=()=>{if(typeof ncoMuteToggle==='function')ncoMuteToggle(b.dataset.mute);netMenuRender();};   /* v4.57 chat-mykistys */
  for(const b of el.querySelectorAll('[data-kick]'))b.onclick=()=>{const id=b.dataset.kick,nm=NET.names.get(id)||'pelaaja';
    keyDialog(`Poistetaanko ${nm} pelistä?`,[['Poista',()=>{if(typeof netKick==='function')netKick(id);setTimeout(netMenuRender,600);}],['Peruuta',null]],'Hahmo tallentuu hänelle. Hän ei pääse takaisin ennen kuin suljet moninpelin.',1);};   /* v4.54 potkaisu */   /* v4.53 yhteyden palautus */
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
  el.querySelectorAll('[data-mcode]').forEach(b=>b.onclick=()=>{const i=+b.dataset.mcode,m=listMeta('mp');if(!m[i])return;
    keyDialog(`Arvotaanko maailmalle «${m[i].name}» uusi koodi?`,[['Uusi koodi',()=>{const m2=listMeta('mp');if(!m2[i])return;m2[i].code=netCode();setListMeta('mp',m2);netStatus(`Uusi koodi: ${m2[i].code}. Vanha ei enää toimi.`);netMenuRender();}],['Peruuta',null]],'Vanha koodi lakkaa toimimasta. Kerro uusi koodi kavereillesi.');});
  el.querySelectorAll('.world[data-mi]').forEach(c=>{c.ondblclick=e=>{if(e.target.closest('button,input'))return;const b=c.querySelector('[data-mhost]');if(b)b.click();};
    holdBtn(c,CODE_HOLD,()=>worldCodeCopy(+c.dataset.mi,c,'mp'),null,e=>!e.target.closest('button,input'));});   /* v4.61 pito 1 s = varmuuskopio leikepöydälle (vain isännän omat maailmat) */
  const imp=copy=>b=>b.onclick=()=>{const i=+(copy?b.dataset.scopy:b.dataset.smove),m=slotMeta();if(!m[i])return;const j=worldMove('sp',i,copy);
    netStatus(j<0?'Moninpelin paikat ovat täynnä – siirrä tai poista ensin maailma.':`«${m[i].name}» ${copy?'kopioitu':'siirretty'} moninpeliin.`);netMenuRender();refreshMenu();};
  el.querySelectorAll('[data-smove]').forEach(imp(false));el.querySelectorAll('[data-scopy]').forEach(imp(true));
  /* v4.50 käyttäjä 17.12.: kuten yksinpelin Uusi maailma – napsautus = varmistus isolla Aloita-napilla, pohjassa NEW_HOLD s = heti; opastus ja DEV-seed samoin */
  {const nb=q('#bNetNew'),ni=q('#netNewName'),si=q('#netNewSeed');if(nb){const slot=()=>listMeta('mp').findIndex(x=>!x),nm=j=>(ni.value.trim()||`Moninpeli ${j+1}`).slice(0,28);
    const go=()=>{if(!nmNeedName())return;const j=slot();if(j<0)return;const name=nm(j),sv=si?clamp(Math.floor(+si.value)||0,0,SEED_MAX):0;if(started)saveGame(true);if(NET.mode==='host')netStop('','world');
      const m2=listMeta('mp');m2[j]={name,at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};if(DEV)m2[j].dev=1;setListMeta('mp',m2);setCurList('mp');setCurSlot(j);{const tc=q('#netNewTut');tutChoose(!!(tc&&tc.checked));}netHostWhenReady();startNewGame(sv?{seed:sv}:null);};
    const ask=()=>{if(!nmNeedName())return;const j=slot();if(j<0)return;keyDialog(`Aloitetaanko uusi moninpelimaailma «${nm(j)}»?`,[['Aloita',go],['Peruuta',null]],(started?'Nykyinen maailma tallennetaan ensin. ':'')+'Peli aukeaa kavereille heti, kun maailma on valmis. Vinkki: pidä nappia pohjassa, niin maailma alkaa heti.');const y=document.querySelector('#keyDlgB .btn');if(y)y.classList.add('pri','big');};
    nb.onclick=e=>e.preventDefault();nmInp(ni,ask);if(si)nmInp(si,ask);holdBtn(nb,NEW_HOLD,go,ask);}}
  {const hi=q('#netHostIn');if(hi){nmInp(hi,()=>hi.blur());hi.onchange=()=>{try{const v=hi.value.trim();if(v)localStorage.setItem('hmo_nethost',v);else localStorage.removeItem('hmo_nethost');}catch(e){}netStatus('Yhteyspalvelin tallennettu.');};}}}
/* Isännöi: oma maailma pelissä → avaa huone heti; muuten ladataan maailma ja huone aukeaa, kun se on käynnissä (net.js netTick) */
function nmHost(i){const m=listMeta('mp');if(!m[i]||!nmNeedName())return;
  if(isCurWorld('mp',i)){if(NET.mode==='host'){$('#bResume').click();return;}fairGate('mp',i,()=>netHostStart((ok,err)=>{netStatus(ok?'':err);netMenuRender();refreshMenu();}));return;}
  const d=listData('mp',i);if(!d){netStatus('Tallennus puuttuu tai on rikki.');return;}
  const go=()=>{if(started)saveGame(true);if(NET.mode==='host')netStop('','world');setCurList('mp');setCurSlot(i);netHostWhenReady();playSave(d,`Tervetuloa takaisin: ${m[i].name}.`);};
  fairGate('mp',i,()=>{if(started)keyDialog(`Isännöidäänkö maailmaa «${m[i].name}»?`,[['Isännöi',go],['Peruuta',null]],'Nykyinen maailma tallennetaan ensin.');else go();});}   /* v4.49 reilu peli */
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
  const kk=!!NET.kicked;f.querySelector('.nfT').textContent=own?'Poistuit pelistä':kk?'Sinut poistettiin pelistä':'Yhteys katkesi';f.querySelector('.nfS').textContent=own?'':(why||'');f.hidden=false;f.classList.remove('on');
  requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.add('on')));
  if(typeof releaseLock==='function')releaseLock();if(typeof chatClose==='function')chatClose();state='netend';mouseL=mouseR=false;if(typeof keysClear==='function')keysClear();
  try{if(window.__mus&&window.__mus.stop)window.__mus.stop(NM_FADE);}catch(e){}
  setTimeout(()=>{try{if(openPanel)closePanels(false,true);}catch(e){}
    started=false;state='menu';for(const id of ['#hud','#settings','#keyDlg','#deadS','#winS'])if($(id))$(id).hidden=true;{const d=$('#deathDim');if(d)d.style.opacity=0;}
    {const s=$('#loadScr');if(s){s.dataset.fin='1';s.remove();}window.__ldBusy=0;window.__ldAfter=null;}
    $('#menu').hidden=false;setMenuView('main');if(typeof logoRandom==='function')logoRandom();refreshMenu();netMenuRender();
    try{if(window.__mus&&window.__mus.menu)window.__mus.menu();}catch(e){}
    f.classList.remove('on');setTimeout(()=>{f.hidden=true;NET.ending=false;NET.kicked=false;if(!own)keyDialog(kk?'Poistettu pelistä.':'Yhteys katkesi.',NET.reCode?[['Yhdistä uudelleen',nmRejoin],['OK',null]]:[['OK',null]],'Syy: '+(why||'tuntematon.'));},NM_OUT*1000);},(NM_FADE+NM_HOLD)*1000);}
/* v4.53 vaihe 6: yhteyden palautus – sama koodi uudelleen (netJoin lataa sivun ja liittyy; oma hahmo palaa netchar.js:n pidosta tai omasta selaimesta) */
function nmRejoin(){const c=NET.reCode;if(!c||NET.busy||NET.mode!=='off')return;setMenuView('net');
  netJoin(c,(ok,err)=>{if(!ok)netStatus(err);netMenuRender();});netMenuRender();}
/* v4.51 käyttäjä: Lisäasetukset-laatikko sekä yksin- että moninpelin maailmalistaan (DEV-seed ja tarvittaessa muut harvoin tarvittavat asetukset).
   Auki/kiinni-tila säilyy valikon uudelleenpiirrossa (MADV). Yksinpelissä laatikko näkyy vain, kun siinä on jotain. */
const MADV={sp:false,mp:false};
function madvSeed(id){return `<label>Seed (DEV) <input id="${id}" class="search" type="number" min="1" max="${SEED_MAX}" placeholder="tyhjä = satunnainen"></label><span class="note">Uuden maailman saari: sama seed = sama saari.</span>`;}
function madvHtml(k,inner){return inner?`<details class="netAdv wAdv"${MADV[k]?' open':''} data-adv="${k}"><summary>Lisäasetukset</summary>${inner}</details>`:'';}
function madvBind(el){el.querySelectorAll('details[data-adv]').forEach(d=>{d.ontoggle=()=>{MADV[d.dataset.adv]=d.open;};});}
/* v4.44 käyttäjä: päävalikon ONLINE eeppisenä animaationa – kirjaimet nousevat hehkuen yksitellen, kultainen kiilto kulkee aaltona, hehku sykkii,
   kipinät nousevat (css .olOn/.olL/.olSp). Kirjaimet jaetaan vasta tässä: index.html:n teksti ja textContent pysyvät "ONLINE". */
(function(){for(const e of document.querySelectorAll('.mTitle .mBetaT')){if(e.classList.contains('olOn')||e.textContent.trim()!=='ONLINE')continue;
  e.textContent='';e.setAttribute('aria-label','ONLINE');[...'ONLINE'].forEach((ch,i)=>{const s=document.createElement('span');s.className='olL';s.style.setProperty('--i',i);s.textContent=ch;s.setAttribute('aria-hidden','true');e.appendChild(s);});
  for(let i=0;i<9;i++){const k=document.createElement('i');k.className='olSp';k.style.cssText=`--x:${(6+Math.random()*88).toFixed(1)}%;--d:${(-Math.random()*4).toFixed(2)}s;--t:${(2.6+Math.random()*2.2).toFixed(2)}s;--dx:${((Math.random()-.5)*26).toFixed(0)}px`;e.appendChild(k);}
  e.classList.add('olOn');}})();
/* 16.12. käyttäjä: ONLINE-animaatio myös pelin käynnistyessä – latausruudun alla se ehti jo päättyä, joten aloitetaan alusta, kun ruutu häipyy
   (index.html __ldDone, vain käynnistyksen lataus päävalikkoon). Pausevalikossa animaatio alkaa itsestään (#menu tulee näkyviin). */
function olReplay(){for(const e of document.querySelectorAll('.mTitle .mBetaT.olOn')){
  if(e.getAnimations){for(const a of e.getAnimations({subtree:true})){try{a.cancel();a.play();}catch(x){}}}
  else{e.classList.remove('olOn');void e.offsetWidth;e.classList.add('olOn');}}}
window.__olReplay=olReplay;
/* v4.51 käyttäjä: jos keskimääräinen FPS 10 s ajalta on yli 50 (millä tahansa esiasetuksella), ONLINE sujuvammaksi: kirjainten hehku
   ei animoi filteriä (piirretään joka ruudussa → nykii), vaan jokaisen kirjaimen takana on oma pehmeä valo (.olGl), joka häivyttää vain
   läpinäkyvyyttä ja kokoa (näytönohjain hoitaa → sulava). Oma laskuri (rAF), ei lue asetuksia. Pudotus alle OL_FPS_OFF → takaisin kevyeen. */
const OL_FPS_ON=50,OL_FPS_OFF=44,OL_WIN=10;
const OLF={b:[],t0:0,n:0,on:false,want:false,ro:null};
function olGlPlace(){for(const e of document.querySelectorAll('.mTitle .mBetaT.olOn')){const G=e.querySelectorAll('.olGl'),L=e.querySelectorAll('.olL');
  L.forEach((l,i)=>{if(G[i])G[i].style.left=(l.offsetLeft+l.offsetWidth/2).toFixed(1)+'px';});}}
function olVis(){const e=document.querySelector('.mTitle .mBetaT.olOn');return !!e&&e.getClientRects().length>0;}
/* Tila vaihtuu vain, kun ONLINE ei näy (valikko kiinni) – muuten animaatioiden vaihto aloittaisi sisääntulon alusta. force = heti. */
function olHiSet(on,force){OLF.want=!!on;if(!force&&olVis())return;on=OLF.want;if(OLF.on===on&&(!on||document.querySelector('.olGl')))return;OLF.on=on;document.documentElement.classList.toggle('olHi',on);
  if(on){for(const e of document.querySelectorAll('.mTitle .mBetaT.olOn')){if(e.querySelector('.olGl'))continue;const f=e.querySelector('.olL');
    for(let i=0;i<6;i++){const g=document.createElement('i');g.className='olGl';g.style.setProperty('--i',i);g.setAttribute('aria-hidden','true');e.insertBefore(g,f);}   /* ennen kirjaimia → piirtyy niiden taakse */
    if(!OLF.ro&&typeof ResizeObserver!=='undefined'){OLF.ro=new ResizeObserver(()=>{if(OLF.on)olGlPlace();});OLF.ro.observe(e);}}   /* näkyviin tullessa paikat ennen piirtoa */
    olGlPlace();}}
function olFpsAvg(){const b=OLF.b;if(b.length<OL_WIN)return 0;let n=0;for(const x of b)n+=x;return n/b.length;}
function olFpsFrame(now){requestAnimationFrame(olFpsFrame);if(document.hidden){OLF.t0=0;return;}
  if(!OLF.t0){OLF.t0=now;OLF.n=0;return;}OLF.n++;const el=now-OLF.t0;if(el<1000)return;
  if(el>1500){OLF.b.length=0;}else{OLF.b.push(OLF.n*1000/el);if(OLF.b.length>OL_WIN)OLF.b.shift();}   /* pitkä tauko (välilehti piilossa) → aloita alusta */
  OLF.t0=now;OLF.n=0;if(OLF.want!==OLF.on)olHiSet(OLF.want);const a=olFpsAvg();if(!a)return;
  if(!OLF.want&&a>OL_FPS_ON)olHiSet(true);else if(OLF.want&&a<OL_FPS_OFF)olHiSet(false);
  if(now-(OLF.sv||0)>OL_WIN*1000){OLF.sv=now;try{localStorage.setItem('hmo_olfps',String(Math.round(a)));}catch(e){}}}   /* muistiin: seuraavan käynnistyksen sisääntulo heti sujuvana */
try{if(+localStorage.getItem('hmo_olfps')>OL_FPS_ON)olHiSet(true,true);}catch(e){}
requestAnimationFrame(olFpsFrame);
addEventListener('resize',()=>{if(OLF.on)olGlPlace();});

/* ---------------- v4.61 PELAAJAT-VALIKKO, SIIRTOKOODI (docs/MONINPELI.md › Vaihe 9) ---------------- */
function nmCopy(t){try{navigator.clipboard.writeText(t).then(()=>netStatus('Kopioitu: '+t),()=>netStatus(t));}catch(e){netStatus(t);}}
function nmTcMineHtml(){const t=NET.tcMine&&NET.tcMine.t>Date.now()?NET.tcMine:null;
  return `<div class="netTcMine"><span class="netLbl">Jatka toisella laitteella</span>${t?`<div class="netCodeRow"><b class="netCode">${nchrFmt(t.c)}</b><button class="btn" id="bNetTcCp">Kopioi</button></div>
    <span class="note">Kirjoita koodi uudella laitteella: Moninpeli › Jatkatko hahmoasi toiselta laitteelta? Voimassa ${fmtAt(t.t)} asti, kerran. Hahmosi siirtyy, eikä tämä laite saa sitä enää.</span>`
    :`<div class="netCodeRow"><button class="btn" id="bNetTc">Luo siirtokoodi</button></div><span class="note">Pelaa samaa hahmoa esimerkiksi puhelimella ja tietokoneella: luo koodi täällä ja käytä sitä toisella laitteella liittyessä.</span>`}</div>`;}
function nmRegDlg(i){const m=listMeta('mp')[i];if(!m||i<0)return;let d=$('#nchrDlg');if(!d){d=document.createElement('div');d.id='nchrDlg';d.className='dlg';document.body.appendChild(d);d.onclick=e=>{if(e.target===d)d.hidden=true;};}
  const R=nchrOf(i),live=isCurWorld('mp',i)&&NET.mode==='host',on=u=>live&&ncConnUid(u)?1:0,now=Date.now();
  const U=Object.keys(R).sort((a,b)=>(on(b)-on(a))||((R[b].at||0)-(R[a].at||0)));
  const row=u=>{const r=R[u],tc=r.tc&&r.tc.t>now?r.tc:null;return `<div class="ncrRow"><div class="ncrInfo"><b>${esc(r.n)}</b><span>taso ${r.l||1} · ${on(u)?'<i class="ncrOn">pelissä</i>':'viimeksi '+fmtAt(r.at)}</span></div>
    <div class="ncrBtns"><button class="btn" data-ntc="${u}">${tc?'Uusi siirtokoodi':'Siirtokoodi'}</button><button class="btn${r.bk?' pri':''}" data-nbk="${u}">Varmuuskopio-oikeus: ${r.bk?'kyllä':'ei'}</button><button class="btn" data-nrm="${u}">Poista hahmo</button></div>
    ${tc?`<div class="ncrTc"><span>Siirtokoodi</span><b class="netCode">${nchrFmt(tc.c)}</b><button class="btn" data-ncp="${tc.c}">Kopioi</button><span class="note">Voimassa ${fmtAt(tc.t)} asti, kerran. ${esc(r.n)} kirjoittaa sen uudella laitteella liittyessään.</span></div>`:''}</div>`;};
  d.innerHTML=`<div class="dlgBox ncrBox"><div class="akHead"><b>Pelaajat · ${esc(m.name)}</b><button class="btn" id="ncrClose">Sulje</button></div>
    <p class="note">Pelaajien hahmot tallentuvat tähän maailmaan ja sen varmuuskopioon. Sinun hahmosi (isäntä) kulkee maailman mukana.</p>
    <div class="ncrList">${U.length?U.map(row).join(''):'<p class="note">Kukaan muu ei ole vielä pelannut tässä maailmassa.</p>'}</div>
    <p class="note"><b>Siirtokoodi</b> = pelaaja jatkaa samaa hahmoa toisella laitteella. <b>Varmuuskopio-oikeus</b> = pelaaja saa ottaa maailmasta varmuuskopion (Asetukset › Tallennus).</p></div>`;
  d.hidden=false;const re=()=>nmRegDlg(i);
  d.querySelector('#ncrClose').onclick=()=>{d.hidden=true;};
  d.querySelectorAll('[data-ntc]').forEach(b=>b.onclick=()=>{const u=b.dataset.ntc;nchrEdit(i,o=>o[u]&&nchrTcNew(u,o[u]));re();});
  d.querySelectorAll('[data-ncp]').forEach(b=>b.onclick=()=>{const t=nchrFmt(b.dataset.ncp);try{navigator.clipboard.writeText(t).then(()=>{b.textContent='Kopioitu ✓';},()=>{b.textContent=t;});}catch(e){b.textContent=t;}});
  d.querySelectorAll('[data-nbk]').forEach(b=>b.onclick=()=>{const u=b.dataset.nbk;nchrEdit(i,o=>{if(o[u])o[u].bk=o[u].bk?0:1;});
    if(live)for(const g of NET.conns.values())if(g.joined&&g.uid===u)nchrBkSend(g.id);re();});
  d.querySelectorAll('[data-nrm]').forEach(b=>b.onclick=()=>{const u=b.dataset.nrm,r=R[u];if(!r)return;if(on(u)){netStatus(`${r.n} on pelissä – poista hänet ensin pelistä.`);d.hidden=true;netMenuRender();return;}
    d.hidden=true;keyDialog(`Poistetaanko hahmo ${r.n}?`,[['Poista',()=>{nchrEdit(i,o=>{delete o[u];});if(live)NCH.keep.delete(u);re();}],['Peruuta',re]],'Reppu, taso ja edistyminen katoavat. Pelaaja aloittaa alusta, jos hän liittyy uudelleen.',1);});}

