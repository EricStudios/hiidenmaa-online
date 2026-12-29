'use strict';
/* Hiidenmaa Online – worldmenu.js (v4.91): MAAILMAVALIKKO yksin- ja moninpelille samalla tavalla (käyttäjä 29.12.: "yksinkertaisia ja helppoja, ei sekavia").
   PÄÄTÖS: kortissa on kuva maailmasta, nimi, yksi tietorivi ja YKSI päänappi (Pelaa / Isännöi). Kaikki muu (nimi, varmuuskopio, siirto, pelaajat, koodi,
   poisto) on ⋯-napin takana samassa ikkunassa (wmMore). Uusi maailma on listan viimeinen kortti: napautus avaa pienen ikkunan (wmNew), pito 0,6 s aloittaa heti.
   Uusi toiminto maailmalle → rivi wmActs-listaan, ei uutta nappia korttiin. Maailman luonti aina wmCreate → alkuvideo (introvid.js ivWorld). */
const WM={pic:new Map(),open:'',t0:0};
const WM_MORE='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></svg>';
/* "tänään klo 19.53" on helpompi lukea kuin päivämäärä; vanhemmat päivämääränä */
function wmAgo(t){if(!t)return '';const n=Date.now(),d=new Date(t),k=x=>{x=new Date(x);return new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime();},D=Math.round((k(n)-k(t))/864e5),h='klo '+d.getHours()+'.'+String(d.getMinutes()).padStart(2,'0');
  if(n-t<12e4&&n>=t)return 'juuri äsken';return D<=0?'tänään '+h:D===1?'eilen '+h:D<7?D+' päivää sitten':d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear();}
function wmMin(m){m=Math.max(0,m|0);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');}
function worldMapLine(w){return `<span class="wMap">Kartta: <i>${esc((MAPS[w&&w.mapId||0]||MAPS[0]).name)}</i></span>`;}   // v4.51 käyttäjä: kartta omalla rivillä selkeästi
function wmTags(k,w,cur,last){const t=[];if(cur)t.push(`<span class="wTag cur">${k==='mp'&&NET.mode==='host'?(NET.locked?'Lukittu':'Auki'):'Pelaat nyt'}</span>`);else if(last)t.push('<span class="wTag last">Viimeksi pelattu</span>');
  if(w.dev)t.push('<span class="wTag dev" title="Maailmassa on käytetty DEV-tilaa">DEV käytetty</span>');return t.length?`<div class="wTags">${t.join('')}</div>`:'';}
/* yksi kortti: k = 'sp' | 'mp' */
function wmCard(k,w,i,last){const mp=k==='mp',cur=isCurWorld(k,i),host=mp&&cur&&NET.mode==='host',code=!mp?'':host?NET.code:netCleanCode(w.code);
  return `<div class="world wCard${mp?' mpw':''}${cur?' cur':last?' last':''}" ${mp?'data-mi':'data-i'}="${i}" title="Tuplaklikkaus: ${cur?'palaa peliin':mp?'isännöi':'pelaa'}"><div class="wPic" data-pic="${k}:${i}" aria-hidden="true"><i>${mp?'ᛞ':'ᛗ'}</i></div>
    ${wmTags(k,w,cur,last)}<button class="wMore" data-more="${i}" type="button" aria-label="Lisää: ${esc(w.name)}" title="Nimi, varmuuskopio, poisto…">${WM_MORE}</button>
    <div class="wInfo"><b class="wName">${esc(w.name)}</b><span>Päivä ${w.day||1} · taso ${w.lvl||1} · ${wmAgo(w.at)}</span>${worldMapLine(w)}</div>
    ${mp?`<div class="wCode"><span>Koodi</span>${code?`<b>${code}</b>`:'<i>tulee, kun isännöit</i>'}</div>`:''}
    <div class="wBtns"><button class="btn pri" ${mp?'data-mhost':'data-play'}="${i}">${cur?(mp&&!host?'Avaa peli':'Palaa peliin'):mp?'Isännöi':'Pelaa'}</button></div></div>`;}
function wmNewCard(k,free){const mp=k==='mp';return free>=0?`<button class="world wAdd holdBtn" id="${mp?'bNetNew':'bNewWorld'}" type="button"><i class="wPlus" aria-hidden="true"></i><b>${mp?'Uusi moninpelimaailma':'Uusi maailma'}</b><small class="bh">${mp?'Uusi saari sinulle ja kavereille':'Uusi saari ja uusi alku'}</small></button>`
  :`<div class="note wFull">Kaikki ${SLOTS} paikkaa ovat käytössä. Poista${mp?' tai siirrä':''} maailma (⋯), niin voit tehdä uuden.</div>`;}
/* YKSINPELI-näkymä */
function renderWorlds(){const el=$('#worlds');if(!el)return;const m=slotMeta(),used=m.filter(Boolean).length,free=m.findIndex(x=>!x),lw=started?-1:lastWorld(m);   /* v3.08 käyttäjä: pelissä oleva maailma kirkas ääriviiva + "Pelaat nyt", muuten "Viimeksi pelattu" */
  NEWW.go=free>=0?()=>wmCreate('sp'):null;
  el.innerHTML=(used?`<h3>Maailmat <span class="note">${used} / ${SLOTS}</span></h3>`:'')+m.map((w,i)=>w?wmCard('sp',w,i,i===lw):'').join('')+wmNewCard('sp',free)+spImpHtml(free);   /* worldMapLine kortissa */
  el.classList.toggle('wEmpty',!used);wmBind(el,'sp');
  el.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{const i=+b.dataset.play;if(isCurWorld('sp',i)){$('#bResume').click();return;}
    const go=()=>{const d=slotData(i);if(!d){wmSay('Tallennus puuttuu tai on rikki.');return;}setCurList('sp');setCurSlot(i);playSave(d,`Tervetuloa takaisin: ${m[i].name}.`);};
    const ask=()=>{if(started)keyDialog(`Siirrytäänkö maailmaan «${m[i].name}»? Nykyinen maailma tallennetaan ensin.`,[['Vahvista',()=>{saveGame(true);go();}],['Peruuta',null]]);else go();};fairGate('sp',i,ask);});   /* v4.49 reilu peli */
  {const ib=$('#bSpImport');if(ib)ib.onclick=()=>{if(started)saveGame(true);ib.disabled=true;spImport((n,full)=>{refreshMenu();renderWorlds();
    wmSay((n?`Tuotu ${n} yksinpelin maailmaa. Alkuperäiset säilyivät.`:'Ei uusia tuotavia maailmoja.')+(full?` ${full} jäi tuomatta: paikat loppuivat.`:''));});};}
  bhApply();}
/* yhteiset kuuntelijat: ⋯, uusi maailma (napautus = ikkuna, pito = heti), tuplaklikkaus = päänappi, kortin pito 1 s = varmuuskopio leikepöydälle (v3.13) */
function wmBind(el,k){el.querySelectorAll('[data-more]').forEach(b=>b.onclick=e=>{e.stopPropagation();wmMore(k,+b.dataset.more);});
  const nb=el.querySelector('.wAdd');if(nb){nb.onclick=e=>{e.preventDefault();if(!e.detail)wmNew(k);};   /* detail 0 = Enter / väli näppäimistöltä */holdBtn(nb,NEW_HOLD,()=>wmCreate(k),()=>wmNew(k));}
  el.querySelectorAll('.wCard').forEach(c=>{const i=+(k==='mp'?c.dataset.mi:c.dataset.i);c.ondblclick=e=>{if(e.target.closest('button,input'))return;const b=c.querySelector('.wBtns .btn');if(b)b.click();};
    holdBtn(c,CODE_HOLD,()=>worldCodeCopy(i,c,k),null,e=>!e.target.closest('button,input'));});wmPics(el);}
/* kortin kuva = pelaajan oma viimeisin kuva maailmasta (ending.js SHOT, sama kuin lopputeksteissä); ei kuvaa vielä → riimu */
function wmPicSet(e,d){if(!d||!e.isConnected)return;e.style.backgroundImage=`url("${d}")`;e.classList.add('has');}
function wmPics(el){for(const e of el.querySelectorAll('.wPic[data-pic]')){const [k,i]=e.dataset.pic.split(':'),w=listMeta(k)[+i];if(!w)continue;const key=shotKeyOf(k,+i,w.mapId||0,w.seed|0),c=WM.pic.get(key);if(c)wmPicSet(e,c);
    if(typeof shotDb==='function')shotDb(db=>{if(!db)return;try{const q=db.transaction('shots').objectStore('shots').get(key);q.onsuccess=()=>{const a=Array.isArray(q.result)?q.result.filter(s=>s&&typeof s.d==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s.d)):[];if(!a.length)return;
      const d=a.reduce((x,y)=>y.t>x.t?y:x).d;WM.pic.set(key,d);wmPicSet(e,d);};}catch(err){}});}}
/* lyhyt ilmoitus valikon alareunassa (moninpelinäkymässä otsikkorivin tilateksti) */
function wmSay(t){if($('#menu').dataset.view==='net'&&typeof netStatus==='function'){netStatus(t);return;}let e=$('#wmSay');if(!e){e=document.createElement('div');e.id='wmSay';e.setAttribute('role','status');$('#menu').appendChild(e);}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),4200);}
function wmRe(){refreshMenu();if(typeof netMenuRender==='function')netMenuRender();}
/* ---------------- ikkuna (⋯ ja uusi maailma) ---------------- */
const WM_GUARD=350;   /* ms */
function wmDlg(html,kind){let d=$('#wmDlg');if(!d){d=document.createElement('div');d.id='wmDlg';d.className='dlg';d.hidden=true;document.body.appendChild(d);
    /* puhelin: napautus avaa ikkunan jo sormen noustessa (holdBtn), ja selain lähettää perään hiiritapahtumat samaan kohtaan – ne eivät saa sulkea ikkunaa eivätkä painaa sen nappia */
    for(const t of ['mousedown','mouseup','click'])d.addEventListener(t,e=>{if(performance.now()-WM.t0<WM_GUARD){e.preventDefault();e.stopImmediatePropagation();}},true);
    d.addEventListener('mousedown',e=>{if(e.target===d)wmClose();});}
  d.innerHTML=`<div class="dlgBox wmBox" role="dialog" aria-modal="true">${html}</div>`;d.hidden=false;WM.open=kind;WM.t0=performance.now();d.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>wmClose());return d;}
function wmClose(){const d=$('#wmDlg');if(!d||d.hidden)return false;const n=d.querySelector('#wmName');if(n)n.blur();d.hidden=true;WM.open='';return true;}
addEventListener('keydown',e=>{if(!WM.open||(e.code!=='Escape'&&!(e.code===BIND.menu&&!/^(INPUT|TEXTAREA)$/.test(e.target&&e.target.tagName||''))))return;if(!$('#keyDlg').hidden)return;e.preventDefault();e.stopImmediatePropagation();wmClose();},true);
const wmHead=t=>`<div class="wmHead"><b>${t}</b><button class="wmX" data-x type="button" aria-label="Sulje"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
/* toiminnot: [tunnus, otsikko, selitys, vaarallinen] */
function wmActs(k,i,cur){const mp=k==='mp',L=[];
  if(mp){L.push(['reg','Pelaajat ja oikeudet','Hahmot, siirtokoodit ja varmuuskopion oikeudet']);if(!(cur&&NET.mode==='host')&&netCleanCode((listMeta('mp')[i]||{}).code))L.push(['code','Vaihda koodi','Vanha koodi lakkaa toimimasta']);}
  L.push(['copy','Kopioi varmuuskopio','Koko maailma tekstinä leikepöydälle']);
  if(mp)L.push(['move','Siirrä yksinpeliin','Maailma vaihtaa listaa']);else L.push(['move','Siirrä moninpeliin','Maailma vaihtaa listaa'],['dup','Kopioi moninpeliin','Tämä maailma jää ennalleen']);
  L.push(['del','Poista maailma',cur?'Et voi poistaa maailmaa, jossa pelaat nyt':'Poistoa ei voi perua',1]);return L;}
function wmMore(k,i){const w=listMeta(k)[i];if(!w)return;const cur=isCurWorld(k,i),A=wmActs(k,i,cur),f=[['Kartta',(MAPS[w.mapId||0]||MAPS[0]).name],['Päivä',w.day||1],['Taso',w.lvl||1],['Pelattu',wmMin(w.min)]];if(w.seed)f.push(['Seed',w.seed]);
  const d=wmDlg(`${wmHead('Maailman asetukset')}<label class="wmField"><span>Nimi</span><input id="wmName" class="search" maxlength="28" autocomplete="off" value="${esc(w.name)}"></label>
    <div class="wmFacts">${f.map(x=>`<span><small>${x[0]}</small>${esc(x[1])}</span>`).join('')}</div>
    <div class="wmActs">${A.map(a=>`<button type="button" class="wmAct${a[3]?' danger':''}" data-act="${a[0]}"${a[0]==='del'&&cur?' disabled':''}><b>${a[1]}</b><small>${a[2]}</small></button>`).join('')}</div>`,'more');
  const n=d.querySelector('#wmName'),save=()=>{const v=n.value.trim();const m=listMeta(k);if(!v||!m[i]||m[i].name===v){if(!v)n.value=w.name;return;}m[i].name=v;setListMeta(k,m);wmRe();};
  n.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){save();wmClose();}else if(e.key==='Escape'){n.value=w.name;wmClose();}};n.onkeyup=e=>e.stopPropagation();n.onblur=save;
  d.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>wmAct(k,i,b.dataset.act,b));}
async function wmAct(k,i,a,b){const m=listMeta(k),w=m[i];if(!w)return;
  if(a==='copy'){const s=b.querySelector('small'),t0=s.textContent;s.textContent='Kopioidaan…';const r=await worldCode(i,k);s.textContent=r==='ok'?'Kopioitu leikepöydälle ✓':r==='esto'?'Kopiointi estetty – käytä Asetukset › Tallennus':'Varmuuskopiota ei voitu tehdä';setTimeout(()=>{if(s.isConnected)s.textContent=t0;},3200);return;}
  wmClose();
  if(a==='reg'){nmRegDlg(i);return;}
  if(a==='code'){keyDialog(`Arvotaanko maailmalle «${w.name}» uusi koodi?`,[['Uusi koodi',()=>{const m2=listMeta('mp');if(!m2[i])return;m2[i].code=netCode();setListMeta('mp',m2);wmSay(`Uusi koodi: ${m2[i].code}. Vanha ei enää toimi.`);wmRe();}],['Peruuta',null]],'Vanha koodi lakkaa toimimasta. Kerro uusi koodi kavereillesi.');return;}
  if(a==='move'||a==='dup'){const copy=a==='dup',to=k==='mp'?'yksinpeliin':'moninpeliin',go=()=>{const j=worldMove(k,i,copy);wmSay(j<0?`${k==='mp'?'Yksinpelin':'Moninpelin'} paikat ovat täynnä – poista ensin maailma.`:`«${w.name}» ${copy?'kopioitu':'siirretty'} ${to}.`);wmRe();};
    if(copy){go();return;}keyDialog(`Siirretäänkö «${w.name}» ${to}?`,[['Siirrä',go],['Peruuta',null]],k==='mp'&&isCurWorld('mp',i)&&NET.mode==='host'?'Moninpeli suljetaan, mutta voit jatkaa maailmaa yksin.':'Voit siirtää sen takaisin milloin tahansa.');return;}
  if(a==='del'){if(isCurWorld(k,i)){wmSay('Et voi poistaa maailmaa, jossa pelaat nyt.');return;}keyDialog(`Poistetaanko ${k==='mp'?'moninpelimaailma':'maailma'} «${w.name}» pysyvästi?`,[['Poista',()=>{listDelete(k,i);wmRe();}],['Peruuta',null]],'Poistoa ei voi perua.',1);}}
/* ---------------- uusi maailma ---------------- */
function wmFree(k){return listMeta(k).findIndex(x=>!x);}
function wmNew(k){const mp=k==='mp',j=wmFree(k);if(j<0||(mp&&!nmNeedName()))return;ivWarm();   /* alkuvideo latautuu valmiiksi */
  const d=wmDlg(`${wmHead(mp?'Uusi moninpelimaailma':'Uusi maailma')}<label class="wmField"><span>Nimi</span><input id="${mp?'netNewName':'newName'}" class="search" maxlength="28" autocomplete="off" placeholder="${mp?'Moninpeli':'Maailma'} ${j+1}"></label>
    <label class="wTut wmTut"><input type="checkbox" id="${mp?'netNewTut':'newTut'}"${tutDefault()?' checked':''}><span><b>Opastus</b><small>Näytä alussa, miten pelataan</small></span></label>
    ${DEV?madvHtml(k,madvSeed(mp?'netNewSeed':'newSeed')):''}
    <button class="btn pri wmGo" type="button" id="${mp?'bNetNewGo':'bNewGo'}">Aloita</button>${started?`<p class="note">${NET.mode==='guest'?'Poistut kaverisi pelistä.':'Nykyinen maailma tallennetaan ensin.'}${mp?' Peli aukeaa kavereille, kun maailma on valmis.':''}</p>`:mp?'<p class="note">Peli aukeaa kavereille, kun maailma on valmis.</p>':''}`,'new');
  const q=s=>d.querySelector(s),n=q('#newName,#netNewName'),si=q('#newSeed,#netNewSeed'),go=()=>{const o={name:n.value.trim(),tut:!!q('.wTut input').checked,seed:si?+si.value:0};wmClose();wmCreate(k,o);};
  for(const e of [n,si])if(e){e.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter')go();else if(ev.key==='Escape')wmClose();};e.onkeyup=ev=>ev.stopPropagation();}
  madvBind(d);q('.wmGo').onclick=go;if(!MOB.on)n.focus();}   /* puhelimessa näppäimistö ei aukea itsestään */
/* luonti: ensin alkuvideo (introvid.js), sitten maailma listalle ja latausruutu (main.js startNewGame) */
function wmCreate(k,o){o=o||{};const mp=k==='mp';if(wmFree(k)<0||IV.on||(mp&&!nmNeedName()))return false;
  return ivWorld(()=>{const j=wmFree(k);if(j<0){refreshMenu();return;}const name=(o.name||`${mp?'Moninpeli':'Maailma'} ${j+1}`).slice(0,28),sv=o.seed?clamp(Math.floor(+o.seed)||0,0,SEED_MAX):0,m=listMeta(k);m[j]={name,at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};if(DEV)m[j].dev=1;
    setListMeta(k,m);setCurList(k);setCurSlot(j);tutChoose(o.tut===undefined?tutDefault():o.tut);if(mp)netHostWhenReady();startNewGame(sv?{seed:sv}:null);});}
