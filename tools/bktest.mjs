// v4.61 varmuuskopiot ja hahmot: yksinpelin .txt-vienti ja -tuonti (toinen laite jatkaa täsmälleen), tuonnin kysymykset (jatka/kopio, tallennetaanko auki oleva,
// uudempi laitteella, täysi lista), vanha koodi; moninpelissä isännän hahmorekisteri NCHR, varmuuskopio-oikeus Pelaajat-valikosta, vieraan esto,
// isännän laitteenvaihto varmuuskopiolla, siirtokoodi (kertakäyttö, vanha laite estetty), nimen yksilöllisyys ja vaihto.
// Käyttö: python3 -m http.server 8977 (repon juuressa) + oma PeerServer (npx peerjs --port 9000 -H 127.0.0.1) ja:
//   PW=<playwright index.mjs> THREE=<three.min.js> node tools/bktest.mjs   → pitää tulostaa KAIKKI OK (kesto ~5 min).
'use strict';
import fs from 'fs';
const { chromium } = await import(process.env.PW||'playwright');
const THREE_JS=process.env.THREE,BASE='http://localhost:8977/index.html',Q='?peerHost=127.0.0.1&peerPort=9000';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const errs=[],R=[],ok=(k,v)=>{R.push(v===true);console.log((v===true?'OK  ':'XX  ')+k+(v===true?'':' '+v));},sleep=ms=>new Promise(r=>setTimeout(r,ms));
let LOWS='';   /* v4.76 kaikki sivut Low-esiasetuksella: kolme peliä ohjelmistopiirrolla täydellä grafiikalla = alle 1 FPS */
async function page(name,init){const ctx=await b.newContext({viewport:{width:900,height:560},acceptDownloads:true});const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(name+': '+e.message+' @ '+(e.stack||'').split('\n')[1]));
  if(LOWS)await p.addInitScript(v=>{if(!localStorage.getItem('hmo_set'))localStorage.setItem('hmo_set',v);},LOWS);
  if(init)await p.addInitScript(init);await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};});
  await p.route('**/three.min.js',r=>r.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());return p;}
const ready=p=>p.waitForFunction('window.__game&&typeof NET!=="undefined"&&typeof bkMake==="function"',null,{timeout:120000});
const W=(p,f,arg,to=8000)=>p.waitForFunction(f,arg,{timeout:to}).then(()=>true).catch(()=>false);
const playing=async p=>{for(let i=0;i<40;i++){try{await p.waitForFunction('typeof started!=="undefined"&&typeof ldBusy==="function"&&started&&state==="play"&&!ldBusy()',null,{timeout:120000});return;}catch(e){await sleep(1000);}}};
const dlgBtn=async(p,t)=>{await p.waitForFunction(t=>!$('#keyDlg').hidden&&[...document.querySelectorAll('#keyDlgB button')].some(b=>b.textContent===t),t,{timeout:15000});await p.evaluate(t=>[...document.querySelectorAll('#keyDlgB button')].find(b=>b.textContent===t).click(),t);await sleep(150);};
const dlgTxt=async p=>{await p.waitForFunction(()=>!$('#keyDlg').hidden,null,{timeout:5000}).catch(()=>{});return p.evaluate(()=>$('#keyDlg').hidden?'':$('#keyDlgT').textContent+' | '+$('#keyDlgN').textContent+' | '+[...document.querySelectorAll('#keyDlgB button')].map(b=>b.textContent).join('/'));};
const KEY=s=>({day:s.dayN,inv:JSON.stringify(s.inv),pos:[s.P.x,s.P.z].map(v=>Math.round(v)),xp:s.flags.xp,pc:(s.pieces||[]).length,wid:s.flags.wid,seed:s.seed,map:s.mapId});
const MC=()=>{if(window.__mc)return;window.__mc=[];const keep=window.msg;window.msg=function(t,c){window.__mc.push(String(t));return keep.apply(this,arguments);};};
// ---------- 1) yksinpeli ----------
console.log('--- yksinpeli ---');
try{
  const a=await page('A');await a.goto(BASE);await ready(a);LOWS=await a.evaluate(()=>{applyPreset(0);SET.noAuto=true;applyGfx();saveSet();return localStorage.getItem('hmo_set')||'';});
  await a.evaluate(()=>{setCurList('sp');setCurSlot(0);const m=slotMeta();m[0]={name:'Kotisaari',at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};setSlotMeta(m);window.__game.newGame();startPlay();
    invAdd('puu',17);invAdd('kivi',5);flags.xp=420;dayN=7;const x=P.pos.x+5,z=P.pos.z+2;addPiece('tyopenkki',x,terrainH(x,z),z,0);saveGame(true);});
  await playing(a);
  // vienti .txt UI:sta
  await a.evaluate(()=>{if(state==='play')pauseGame();openSettings('save');});await a.waitForSelector('#bDownload');
  const [dl]=await Promise.all([a.waitForEvent('download'),a.click('#bDownload')]);const fp=await dl.path();const txt=fs.readFileSync(fp,'utf8');
  const exp=await a.evaluate(()=>serialize());
  ok('vienti: .txt-tiedosto ladattiin koneelle, nimi maailman mukaan, HM2-koodi',/^hiidenmaa-online_kotisaari_paiva7_\d{4}-\d\d-\d\d\.txt$/.test(dl.suggestedFilename())&&txt.startsWith('HM2:')||dl.suggestedFilename()+' '+txt.slice(0,10));
  const rd=await a.evaluate(async t=>{const b=await bkRead(t);return {m:b.m,s:b.s};},txt);
  ok('varmuuskopiossa nimi, lista, päivä ja maailman tunniste',rd.m.name==='Kotisaari'&&rd.m.list==='sp'&&rd.m.day===7&&!!rd.s.flags.wid||JSON.stringify(rd.m));
  ok('varmuuskopio = sama tila kuin pelissä',JSON.stringify(KEY(rd.s))===JSON.stringify(KEY(exp))||JSON.stringify([KEY(rd.s),KEY(exp)]));
  // toinen laite: uusi selainprofiili, ei maailmoja → lataus tiedostosta
  const c=await page('B');await c.goto(BASE);await ready(c);
  await c.evaluate(()=>openSettings('save'));await c.waitForSelector('#fUpload',{state:'attached'});
  await c.setInputFiles('#fUpload',{name:'bk.txt',mimeType:'text/plain',buffer:Buffer.from(txt)});
  const t1=await (async()=>{await c.waitForFunction(()=>!$('#keyDlg').hidden,null,{timeout:10000});return dlgTxt(c);})();
  ok('lataus kysyy ensin miten (kortti: nimi, Yksinpeli, päivä; Jatka / Kopio / Peruuta)',/Kotisaari.*Yksinpeli.*päivä 7/.test(t1)&&/Jatka tätä maailmaa\/Tuo kopiona\/Peruuta/.test(t1)||t1);
  await dlgBtn(c,'Jatka tätä maailmaa');await playing(c);
  const got=await c.evaluate(()=>serialize());
  ok('toinen laite: maailma jatkuu täsmälleen (päivä, reppu, paikka, XP, rakennukset, tunniste, kartta)',JSON.stringify(KEY(got))===JSON.stringify(KEY(exp))||JSON.stringify([KEY(got),KEY(exp)]));
  ok('toinen laite: maailma listalla oikealla nimellä',await c.evaluate(()=>{const m=slotMeta();return m.filter(Boolean).length===1&&m[curSlot].name==='Kotisaari'&&curList==='sp';})||'meta');
  // sama laite uudelleen: tunnistaa saman maailman, kysyy kesken olevan tallennuksen, ei tuplaa
  await sleep(6000);await c.evaluate(()=>{invAdd('liha',3);saveGame(true);invAdd('liha',2);});
  await c.evaluate(()=>{if(state==='play')pauseGame();openSettings('save');});await c.waitForSelector('#saveCode');await c.evaluate(t=>{$('#saveCode').value=t;$('#bImport').click();},txt);
  await c.waitForFunction(()=>!$('#keyDlg').hidden,null,{timeout:10000});const t2=await dlgTxt(c);
  ok('sama maailma laitteella: tunnistetaan ja kerrotaan, laitteen tallennus uudempi → varoitus',/Laitteella on jo tämä maailma/.test(t2)&&/UUDEMPI/.test(t2)||t2);
  await dlgBtn(c,'Jatka tätä maailmaa');const t3=await dlgTxt(c);ok('uudemman korvaus vaatii vahvistuksen',/Laitteen tallennus on uudempi/.test(t3)||t3);
  await dlgBtn(c,'Korvaa silti');const t4=await dlgTxt(c);ok('kesken oleva peli: tallennetaanko ensin (Tallenna ja avaa / Älä tallenna / Peruuta)',/on auki/.test(t4)&&/Tallenna ja avaa\/Älä tallenna\/Peruuta/.test(t4)||t4);
  await dlgBtn(c,'Älä tallenna');await sleep(1500);await playing(c);
  ok('jatko samaan paikkaan, ei tuplaa, liha ei jäänyt (ei tallennettu)',await c.evaluate(()=>slotMeta().filter(Boolean).length===1&&invCount('liha')===0&&invCount('puu')===17)||await c.evaluate(()=>JSON.stringify([slotMeta().filter(Boolean).length,invCount('liha')])));
  // kopio
  await c.evaluate(t=>{if(state==='play')pauseGame();openSettings('save');setTimeout(()=>{$('#saveCode').value=t;$('#bImport').click();},50);},txt);await sleep(400);
  await dlgBtn(c,'Tuo kopiona');await dlgBtn(c,'Tallenna ja avaa');await sleep(1500);await playing(c);
  ok('kopio: uusi paikka nimellä (kopio), eri tunniste',await c.evaluate(w=>{const m=slotMeta();return m.filter(Boolean).length===2&&m[curSlot].name==='Kotisaari (kopio)'&&flags.wid!==w&&!!flags.wid;},rd.s.flags.wid)||await c.evaluate(()=>JSON.stringify([slotMeta().map(x=>x&&x.name),flags.wid])));
  // täysi lista → korvattava valitaan
  await c.evaluate(()=>{const m=slotMeta();for(let i=0;i<SLOTS;i++)if(!m[i]){m[i]={name:'Täyte '+i,at:1,day:1,lvl:1,mapId:0,min:0};localStorage.setItem(slotKey(i),JSON.stringify({v:12,P:{x:0,y:0,z:0},flags:{},dayN:1}));}setSlotMeta(m);});
  await c.evaluate(t=>{if(state==='play')pauseGame();openSettings('save');setTimeout(()=>{$('#saveCode').value=t;$('#bImport').click();},50);},txt);await sleep(400);
  await dlgBtn(c,'Tuo kopiona');const t5=await dlgTxt(c);ok('paikat täynnä: valitaan korvattava maailma',/paikat ovat täynnä/.test(t5)&&/Täyte/.test(t5)||t5);
  await c.evaluate(()=>{const b=[...document.querySelectorAll('#keyDlgB button')].find(b=>/Täyte 5/.test(b.textContent));b.click();});await sleep(200);
  const t6=await dlgTxt(c);ok('korvauksen punainen varmistus',/Korvataanko «Täyte 5»/.test(t6)&&await c.evaluate(()=>$('#keyDlg').dataset.warn==='1')||t6);
  await dlgBtn(c,'Peruuta');ok('peruutus ei muuta mitään',await c.evaluate(()=>slotMeta()[5].name==='Täyte 5'&&!bkLoading)||'muuttui');
  // vanha koodi (pelkkä tallennus) latautuu
  const oldc=await a.evaluate(async()=>packSave(serialize()));
  const ob=await c.evaluate(async t=>{const b=await bkRead(t);return [b.old,b.m.name];},oldc);ok('vanha tallennuskoodi kelpaa (Tuotu maailma)',ob[0]===1&&ob[1]==='Tuotu maailma'||JSON.stringify(ob));
  // kortin pito → sama muoto
  const hc=await a.evaluate(async()=>{const c=await bkMake('sp',0);return (await bkRead(c)).m.name;});ok('maailmakortin varmuuskopio samaa muotoa',hc==='Kotisaari'||hc);
  await a.context().close();await c.context().close();   /* vapautetaan kone moninpeliosalle */
}catch(e){console.log('POIKKEUS (yksinpeli)',e.message);errs.push(e.message);}
// ---------- 2) moninpeli ----------
console.log('--- moninpeli ---');
try{
  const h=await page('isäntä',()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');localStorage.setItem('hmo_pname','Isäntä');}});
  await h.goto(BASE+Q);await ready(h);
  const code=await h.evaluate(()=>new Promise(res=>{setCurList('mp');setCurSlot(1);const m=listMeta('mp');m[1]={name:'Mini',at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};setListMeta('mp',m);
    window.__game.newGame();startPlay();saveGame(true);netHostStart((o,e)=>res(o?NET.code:'ERR '+e));}));
  const g=await page('Matti',()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','3');localStorage.setItem('hmo_seed','777');localStorage.setItem('hmo_pname','Matti');}});
  await g.goto(BASE+Q);await ready(g);await g.evaluate(c=>netJoin(c,()=>{}),code);await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);
  await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"&&NETW.ready&&NCH.base',null,{timeout:90000}).catch(()=>{});
  for(const p of [h,g])await p.waitForFunction('NP.size>=1',null,{timeout:20000}).catch(()=>{});
  for(const p of [h,g])await p.evaluate(MC);
  ok('vieras liittyi',await g.evaluate(()=>NET.mode==='guest')||'ei liittynyt');
  const inG=async p=>{for(let i=0;i<40;i++){try{await p.waitForFunction('typeof NET!=="undefined"&&NET.mode==="guest"&&started&&state==="play"&&NETW.ready&&NCH.base',null,{timeout:90000});return true;}catch(e){await sleep(1000);}}return false;};
  const uid=await g.evaluate(()=>ncUid());
  await g.evaluate(()=>{invAdd('nahka',3);invAdd('kivi',7);addXp(55,'testi');});
  ok('isäntä saa vieraan hahmon rekisteriin (reppu)',await W(h,u=>{const R=NCHR[u];return !!R&&R.n==='Matti'&&JSON.stringify(R.d.inv).includes('nahka');},uid,20000)||await h.evaluate(()=>JSON.stringify(Object.keys(NCHR))));
  ok('vieras: ei varmuuskopiota ilman oikeutta (sivu ja funktio)',await g.evaluate(async()=>{pauseGame();openSettings('save');const r=!$('#bExport')&&!$('#bBkAsk')&&/Varmuuskopion voi ottaa vain isäntä/.test($('#settings').textContent)&&(await bkMake())===null;$('#settings').hidden=true;$('#bResume').click();return r;})||'vieras näki');
  ok('tilannekuva vieraalle ilman muiden hahmoja',await g.evaluate(()=>Object.keys(NCHR).length===0)||'vieraalla rekisteri');
  // Pelaajat-valikko: oikeus
  await h.evaluate(()=>{pauseGame();setMenuView('net');netMenuRender();$('#bNetReg').click();});
  const row=await h.evaluate(()=>$('#nchrDlg').textContent);ok('Pelaajat-valikko: Matti, taso, pelissä, napit',/Matti/.test(row)&&/pelissä/.test(row)&&/Siirtokoodi/.test(row)&&/Varmuuskopio-oikeus: ei/.test(row)||row.slice(0,200));
  await h.evaluate(u=>{$(`[data-nbk="${u}"]`).click();},uid);
  ok('oikeus välittyy vieraalle',await W(g,()=>NET.bkOk===true,null,10000)&&await h.evaluate(u=>NCHR[u].bk===1&&/Varmuuskopio-oikeus: kyllä/.test($('#nchrDlg').textContent),uid)||'bkOk');
  await g.evaluate(()=>{pauseGame();openSettings('save');});await sleep(300);
  await g.evaluate(()=>$('#bBkAsk').click());
  ok('vieras saa varmuuskopion isännältä (kaikkien hahmot mukana), isännälle chat-rivi',await W(g,()=>$('#saveCode').value.startsWith('HM2:'),null,30000)&&await g.evaluate(async u=>{const b=await bkRead($('#saveCode').value);return b.m.list==='mp'&&!!b.s.nchr&&!!b.s.nchr[u];},uid)
    &&await W(h,()=>NETC.lines.some(x=>/Matti otti maailmasta varmuuskopion/.test(x.m)),null,5000)||await g.evaluate(()=>$('#ioMsg').textContent));
  await g.evaluate(()=>{$('#settings').hidden=true;$('#bResume').click();});
  // siirtokoodi itselle
  await g.evaluate(()=>{if(state==='play')pauseGame();setMenuView('net');netMenuRender();});await g.waitForSelector('#bNetTc',{state:'attached',timeout:10000}).catch(()=>{});
  const tcv=await g.evaluate(()=>{const b=$('#bNetTc');if(b){b.click();return '';}return [state,$('#menu').dataset.view,($('#netView')||{}).textContent].join(' | ').slice(0,300);});if(tcv)console.log('  netView:',tcv);
  ok('vieras luo itselleen siirtokoodin (Moninpeli › Jatka toisella laitteella)',await W(g,()=>!!NET.tcMine&&/[A-Z0-9]{3}-[A-Z0-9]{3}/.test($('#netView').textContent),null,20000)&&await h.evaluate(([u])=>!!NCHR[u].tc,[uid])||'tc '+await g.evaluate(()=>JSON.stringify([NET.mode,NET.st,NET.tcT,!!NET.r&&NET.r.open,state,(window.__mc||[]).slice(-6)])));
  const tc=await g.evaluate(()=>NET.tcMine.c);
  // tuonti moninpelin aikana: vieras estetään, isäntä kysyy sulkemisesta
  const gImp=await g.evaluate(async t=>{let s='';const b=await bkRead(t);bkImport(b,x=>{s=x;});return s;},await h.evaluate(async()=>bkMake('mp',curSlot)));
  ok('vieras ei voi avata varmuuskopiota kesken kaverin pelin',/Olet vieraana/.test(gImp)||gImp);
  await h.evaluate(async()=>{const b=await bkRead(await bkMake('mp',curSlot));bkImport(b,()=>{});});const hImp=await dlgTxt(h);
  ok('isäntä: tuonti kysyy ensin moninpelin sulkemisesta',/Moninpeli on käynnissä/.test(hImp)&&/Sulje moninpeli ja jatka\/Peruuta/.test(hImp)||hImp);
  await dlgBtn(h,'Peruuta');ok('peruutus: moninpeli jatkuu',await h.evaluate(()=>NET.mode==='host'&&!bkLoading)||'suljettiin');
  // isännän varmuuskopio → toinen laite (uusi profiili), isäntä vaihtaa laitetta
  const bk=await h.evaluate(async()=>bkMake('mp',curSlot));
  const H2=await page('isäntä2',()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');localStorage.setItem('hmo_pname','Isäntä');}});
  await H2.goto(BASE+Q);await ready(H2);
  await h.evaluate(()=>netStop('Moninpeli suljettu.','stop'));await sleep(1500);
  await H2.evaluate(async t=>{const b=await bkRead(t);bkImport(b,()=>{});},bk);await sleep(300);
  await H2.evaluate(()=>[...document.querySelectorAll('#keyDlgB button')].find(b=>b.textContent==='Jatka tätä maailmaa').click());
  for(let i=0;i<60;i++){try{if(await H2.evaluate(()=>typeof NET!=='undefined'&&NET.mode==='host'&&started))break;}catch(e){}await sleep(1000);}
  const h2c=await H2.evaluate(()=>[NET.mode,NET.code,curList,listMeta('mp')[curSlot].name,Object.keys(NCHR).length]);
  ok('isännän toinen laite: varmuuskopio auki moninpelinä samalla koodilla ja hahmorekisterillä',h2c[0]==='host'&&h2c[1]===code&&h2c[2]==='mp'&&h2c[3]==='Mini'&&h2c[4]===1||JSON.stringify(h2c));
  // vieras palaa: oma selaimen kopio poistettu → isännän rekisteri antaa hahmon
  await g.evaluate(()=>{try{localStorage.removeItem('hmo_char_'+NCH.wid);}catch(e){}});
  for(let i=0;i<20;i++){if(await g.evaluate(()=>NET.mode==='off'&&!NET.busy).catch(()=>false))break;await sleep(500);}
  await g.evaluate(c=>{if(state!=='menu'){}netJoin(c,()=>{});},code);await sleep(1500);await ready(g);await inG(g);
  ok('vieras palaa uuteen isäntälaitteeseen: hahmo rekisteristä (reppu, XP)',await g.evaluate(()=>invCount('nahka')===3&&invCount('kivi')>=7&&(flags.xp|0)>=55)||await g.evaluate(()=>JSON.stringify([NET.mode,invCount('nahka'),invCount('kivi'),flags.xp])));
  // siirtokoodi uudelle laitteelle (uusi profiili G2), vanha laite G ei saa enää
  await g.evaluate(()=>netGuestEnd('Poistuit pelistä.',true));await sleep(2500);
  const G2=await page('Matti2',()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_pname','Matti');}});
  await G2.goto(BASE+Q);await ready(G2);
  const bad=await G2.evaluate(c=>new Promise(r=>netJoin(c,(o,e)=>r(o?'ok':e),'AAAAAA')),code);
  ok('väärä siirtokoodi estyy',/Siirtokoodi ei kelpaa/.test(bad)||bad);
  // UI-polku: kenttä + Liity
  await G2.evaluate(([c,t])=>{setMenuView('net');netMenuRender();$('#netJoinC').value=c;const d=$('details.netTcIn');d.open=true;$('#netTcC').value=t.slice(0,3)+'-'+t.slice(3);$('#bNetJoin').click();},[code,tc]);
  await sleep(2000);await ready(G2);await inG(G2);
  const u2=await G2.evaluate(()=>ncUid());
  ok('uusi laite siirtokoodilla: sama hahmo, uusi tunniste, isännällä siirretty',u2!==uid&&await G2.evaluate(()=>invCount('nahka')===3&&(flags.xp|0)>=55)&&await H2.evaluate(([a,b])=>!NCHR[a]&&!!NCHR[b]&&flags.nchm[a]===b&&!NCHR[b].tc,[uid,u2])
    ||JSON.stringify([u2,await G2.evaluate(()=>[invCount('nahka'),flags.xp]),await H2.evaluate(()=>[Object.keys(NCHR),flags.nchm])]));
  const again=await H2.evaluate(t=>nchrTcFind(t),tc);ok('siirtokoodi kertakäyttöinen',again===''||again);
  // vanha laite: hahmo on pelissä toisella → estetään
  const old=await g.evaluate(c=>new Promise(r=>netJoin(c,(o,e)=>r(o?'ok':e))),code);
  ok('vanha laite ei pääse samaan hahmoon, kun se on pelissä toisella',/toisella laitteella/.test(old)||old);
  // sama nimi eri pelaajalla
  const G3=await page('Matti3',()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_pname','matti');}});
  await G3.goto(BASE+Q);await ready(G3);
  const dn=await G3.evaluate(c=>new Promise(r=>netJoin(c,(o,e)=>r(o?'ok':e))),code);ok('samanniminen pelaaja ei pääse yhtä aikaa',/Samanniminen pelaaja/.test(dn)||dn);
  // nimen vaihto: rekisteri seuraa tunnistetta
  await G2.evaluate(()=>netRename('Matias'));await sleep(1500);await G2.evaluate(()=>ncSave(true));
  ok('nimen vaihto: sama hahmo, uusi nimi rekisterissä',await W(H2,u=>NCHR[u]&&NCHR[u].n==='Matias',u2,10000)||await H2.evaluate(u=>NCHR[u]&&NCHR[u].n,u2));
  // isännän Pelaajat-valikko tallennetulle maailmalle (ei auki): oikeus pois
  ok('Pelaajat-valikko toimii myös avaamattomalle maailmalle',await h.evaluate(()=>{const i=listMeta('mp').findIndex(Boolean);nmRegDlg(i);const t=$('#nchrDlg').textContent;$('#nchrDlg').hidden=true;return /Matti/.test(t)&&!/pelissä/.test(t);})||'avaamaton');
}catch(e){console.log('POIKKEUS (moninpeli)',e.message);errs.push(e.message);}
console.log('errors',errs);console.log(R.length&&R.every(x=>x)&&!errs.length?'KAIKKI OK':'VIRHEITÄ');await b.close();process.exit(R.length&&R.every(x=>x)&&!errs.length?0:1);
