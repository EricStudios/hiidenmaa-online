// Moninpelin testi (v4.44, vaihe 1): isäntä + vieras kahdessa Playwright-selainkontekstissa (eri localStorage), oma PeerServer.
// Käyttö: python3 -m http.server 8977 (repon juuressa) + PeerServer (scratchpadissa: npm i peer && npx peerjs --port 9000 -H 127.0.0.1)
//   THREE=/polku/three.min.js node tools/nettest.mjs        (PEER_PORT=9000 oletus)
// Tarkistaa: huoneen luonti ja koodi, liittyminen (sama kartta ja seed, tilannekuva, vieraan omat asetukset ja maailmat koskematta),
// molemmat näkevät toisensa nimikyltin kanssa, liike välittyy (interpoloituna), oma hahmo vain kerran, vieras ei tallenna eikä muuta maailmaa,
// versioero estää liittymisen, poistuminen siivoaa hahmon, isännän lopetus palauttaa vieraan valikkoon, yksinpeli ennallaan (kirjastoa ei ladata),
// mobiilissa Moninpeli-valikon napit toimivat kosketuksella.
const { chromium } = await import(process.env.PW||'/opt/node22/lib/node_modules/playwright/index.mjs');
const THREE_JS=process.env.THREE,PP=process.env.PEER_PORT||'9000',BASE='http://localhost:8977/index.html',Q=`?peerHost=127.0.0.1&peerPort=${PP}`;
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const R={},ok=(k,v)=>{R[k]=v===true?true:(v||'VIRHE');},errs=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function page(name,opts,init){const ctx=await b.newContext(Object.assign({viewport:{width:900,height:560}},opts||{}));const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(name+': '+e.message+' @ '+(e.stack||'').split('\n')[1]));
  await p.addInitScript(init||(()=>{}));await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};});
  await p.route('**/three.min.js',r=>THREE_JS?r.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}):r.continue());
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());return p;}
const ready=p=>p.waitForFunction('window.__game&&typeof NET!=="undefined"',null,{timeout:120000});
try{
  // ---------- yksinpeli ennallaan ----------
  const s=await page('yksin');await s.goto(BASE);await ready(s);
  ok('yksinpeli: NET pois, kirjastoa ei ladattu, netTick ei tee mitään, chat ei aukea',await s.evaluate(()=>{const g=window.__game;g.newGame();g.setState('play');for(let i=0;i<5;i++)g.update(1/30);netTick(1/30);
    return NET.mode==='off'&&!chatOpen()&&!document.getElementById('netChat')&&typeof window.Peer==='undefined'&&NP.size===0&&!document.querySelector('script[src*="peerjs"]')||'tila '+NET.mode+' '+typeof window.Peer;}));
  await s.context().close();

  // ---------- isäntä ----------
  const h=await page('isäntä',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');localStorage.setItem('hmo_pname','Isäntä');}});
  await h.goto(BASE+Q);await ready(h);
  const code=await h.evaluate(()=>new Promise(res=>{setCurList('mp');setCurSlot(0);const m=listMeta('mp');m[0]={name:'Yhteinen',at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};setListMeta('mp',m);
    window.__game.newGame();startPlay();saveGame(true);netHostStart((o,e)=>res(o?NET.code:'ERR '+e));}));
  ok('isäntä: huone auki, 6-merkkinen koodi, moninpelilistan maailma',/^[A-HJ-NP-Z2-9]{6}$/.test(code)&&await h.evaluate(()=>NET.mode==='host'&&curList==='mp'&&!!localStorage.getItem(mpKey(0))&&!slotMeta().some(Boolean))||'koodi '+code);

  // ---------- versioero ----------
  const v=await page('vanha');await v.goto(BASE+Q);await ready(v);
  const vr=await v.evaluate(c=>new Promise(res=>{window.HV='0.01';netJoin(c,(o,e)=>res(o?'liittyi':e));}),code);
  ok('versioero estää liittymisen selkeällä ilmoituksella',/Eri versio: isännällä \d/.test(vr)&&!(await v.evaluate(()=>sessionStorage.getItem('hmo_netjoin')))||vr);
  const bad=await v.evaluate(()=>new Promise(res=>{window.HV=window.__JSV2||window.HV;netJoin('ZZZZZZ',(o,e)=>res(o?'liittyi':e));}));
  ok('väärä koodi: Peliä ei löytynyt',/Peliä ei löytynyt koodilla ZZZZZZ/.test(bad)||bad);await v.context().close();

  // ---------- vieras liittyy ----------
  const g=await page('vieras',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','3');localStorage.setItem('hmo_seed','777');localStorage.setItem('hmo_pname','Vieras');
    localStorage.setItem('hmo_slots',JSON.stringify([{name:'Oma',at:5,day:2,lvl:1,mapId:3,min:1}]));localStorage.setItem('hmo_save_v1','{"v":12,"mapId":3,"seed":777}');}});
  await g.goto(BASE+Q);await ready(g);
  const jr=await g.evaluate(c=>new Promise(res=>{netJoin(c,(o,e)=>res(o?'ok':e));}),code);ok('vieras: koodi hyväksytty',jr==='ok'||jr);
  await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);
  await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"',null,{timeout:90000});
  const hw=await h.evaluate(()=>({map:MAP_ID,seed:SEED,day:dayN}));const gw=await g.evaluate(()=>({map:MAP_ID,seed:SEED,day:dayN,lsMap:localStorage.getItem('hmo_map'),lsSeed:localStorage.getItem('hmo_seed'),slot:curSlot,oma:slotMeta()[0]&&slotMeta()[0].name,inv:inv.filter(Boolean).length}));
  ok('vieras: sama kartta ja seed (tilannekuva), omat asetukset ja maailmat koskematta, tyhjä reppu',gw.map===hw.map&&gw.seed===hw.seed&&gw.seed===4321&&gw.lsMap==='3'&&gw.lsSeed==='777'&&gw.slot===-1&&gw.oma==='Oma'&&gw.inv===0||JSON.stringify([hw,gw]));
  await sleep(1500);
  const gid=await g.evaluate(()=>NET.id),hid=await h.evaluate(()=>NET.id);
  ok('molemmat näkevät toisensa nimikyltin kanssa, oma hahmo vain kerran',await h.evaluate(([gid,hid])=>NP.has(gid)&&!NP.has(hid)&&NP.get(gid).tag.userData.name==='Vieras'&&NP.get(gid).f.g.visible&&NET.conns.size===1,[gid,hid])
    &&await g.evaluate(([gid,hid])=>NP.has(hid)&&!NP.has(gid)&&NP.size===1&&NP.get(hid).tag.userData.name==='Isäntä'&&NP.get(hid).f.g.visible&&scene.children.includes(NP.get(hid).f.g),[gid,hid])||'näkyvyys');
  ok('isännälle ilmoitus liittymisestä (enintään 90 merkkiä)',await h.evaluate(()=>msgLog.some(m=>/Vieras liittyi peliin\./.test(m.t)&&m.t.length<=90))||'ilmoitus');
  // liike: isäntä siirtyy 6 m, vieras näkee interpoloituna; vieras siirtyy, isäntä näkee
  const hp=await h.evaluate(()=>{P.pos.x+=6;P.yaw=1.2;return [P.pos.x,P.pos.z];});await sleep(900);
  const seen=await g.evaluate(hid=>{const o=NP.get(hid);return [o.f.g.position.x,o.f.g.position.z,o.f.g.rotation.y];},hid);
  ok('liike välittyy isännältä vieraalle (sijainti ja suunta)',Math.abs(seen[0]-hp[0])<.6&&Math.abs(seen[1]-hp[1])<.6&&Math.abs(seen[2]-1.2)<.05||JSON.stringify([hp,seen]));
  const gp=await g.evaluate(()=>{P.pos.z+=4;return [P.pos.x,P.pos.z];});await sleep(900);
  const seen2=await h.evaluate(gid=>{const o=NP.get(gid);return [o.f.g.position.x,o.f.g.position.z];},gid);
  ok('liike välittyy vieraalta isännälle',Math.abs(seen2[0]-gp[0])<.6&&Math.abs(seen2[1]-gp[1])<.6||JSON.stringify([gp,seen2]));
  // interpolointi: puskurissa näytteitä, piirto väliarvoilla (ei hyppyä suoraan uusimpaan)
  ok('interpolointi 100 ms puskurista',await g.evaluate(hid=>{const o=NP.get(hid);return o.buf.length>=5&&NP_DELAY===100;},hid)||'puskuri');
  // käsiesine näkyy toiselle
  await h.evaluate(()=>{window.__game.invAdd('kirves',1);const s=inv.find(x=>x&&x.id==='kirves');if(!s.eq)toggleEquip(s);updateGear();});await sleep(900);
  ok('käsiesine näkyy toiselle pelaajalle',await g.evaluate(hid=>NP.get(hid).heldId==='kirves'&&!!NP.get(hid).held,hid)||'käsiesine');
  // vieras: ei tallennusta, ei maailman muutoksia
  ok('vieras ei tallenna eikä muuta maailmaa (lyönti/E/rakentaminen/pudotus estetty)',await g.evaluate(()=>{const n=localStorage.length,a=saveGame(true)===false&&localStorage.length===n;
    const p0=pieces.length,d0=drops.length;onPrimary();interact();placeBuild();dropHot(true);const b=pieces.length===p0&&drops.length===d0&&msgLog.some(m=>/Vieraana et voi vielä muuttaa maailmaa/.test(m.t));
    return a&&b&&$('#bSave').hidden||`tallennus ${a} muutos ${b}`;})||'vieras');
  // chat (v4.45): avautuu näppäimellä, viesti kulkee molempiin suuntiin, ilmoitus 10 s liittymisen jälkeen
  ok('chat: ilmoitus 10 s liittymisen jälkeen (näppäin mainittu)',await g.evaluate(()=>new Promise(res=>{const t0=Date.now(),chk=()=>{const m=msgLog.find(x=>/^Chat auki: paina Enter/.test(x.t));if(m)return res(m.t.length<=90&&CHAT_TIP_T===10||m.t);if(Date.now()-t0>15000)return res('ei ilmoitusta');setTimeout(chk,250);};chk();})));
  await g.waitForFunction('!ldBusy()',null,{timeout:60000});   /* latausruudun aikana peli ohittaa näppäimet (tarkoituksella) */
  await g.evaluate(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur();});await g.keyboard.press('Enter');await sleep(200);
  const co=await g.evaluate(()=>NETC.open&&document.activeElement===NETC.inp);await g.keyboard.type('Hei <b>isanta</b>!');await g.evaluate(()=>{NETC.inp.value=NETC.inp.value.replace('isanta','isäntä');});   /* ä erikseen: Playwrightin insertText voi raskaassa kuormassa korvata kentän sisällön (testityökalun ilmiö) */await g.keyboard.press('Enter');await sleep(700);
  ok('chat: vieras avaa Enterillä, kirjoittaa, isäntä saa viestin (teksti, ei HTML:ää)',co&&await h.evaluate(()=>{const l=NETC.lines.find(x=>x.n==='Vieras');const d=[...document.querySelectorAll('#netChat .ncL')].find(e=>/isäntä/.test(e.textContent));return !!l&&l.m==='Hei <b>isäntä</b>!'&&!!d&&!d.querySelector('b b')&&d.textContent==='Vieras: Hei <b>isäntä</b>!';})&&await g.evaluate(()=>!NETC.open&&NETC.lines.some(x=>x.me))||'chat vieras→isäntä '+co+' H:'+await h.evaluate(()=>JSON.stringify(NETC.lines.map(x=>[x.n,x.m])))+' G:'+await g.evaluate(()=>JSON.stringify([NETC.open,NETC.lines.map(x=>[x.n,x.m])])));
  await h.evaluate(()=>{chatOpen();NETC.inp.value='Tervetuloa';chatSubmit();});await sleep(700);
  ok('chat: isännän viesti vieraalle, liittymisrivi chatissa, yksinpelissä Enter ei avaa',await g.evaluate(()=>NETC.lines.some(x=>x.n==='Isäntä'&&x.m==='Tervetuloa')&&!NETC.lines.some(x=>x.sys&&/Vieras liittyi/.test(x.m)))&&await h.evaluate(()=>NETC.lines.some(x=>x.sys&&/Vieras liittyi peliin/.test(x.m)))||'chat isäntä→vieras');
  // pelaajalista valikossa
  ok('Moninpeli-valikossa koodi ja pelaajat',await h.evaluate(()=>{pauseGame();setMenuView('net');const t=$('#netView').textContent;const r=t.includes(NET.code)&&/Pelaajat 2 \/ 4/.test(t)&&/Vieras/.test(t);$('#bResume').click();return r||t.slice(0,200);}));
  // vieras poistuu → isännältä hahmo pois + ilmoitus
  await g.evaluate(()=>netGuestEnd('Poistuit pelistä.'));await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);await sleep(800);
  ok('vieraan poistuminen siivoaa hahmon isännältä',await h.evaluate(gid=>!NP.has(gid)&&NET.conns.size===0&&!scene.children.some(c=>c.userData&&c.userData.np)&&msgLog.some(m=>/Vieras poistui pelistä\./.test(m.t)),gid)||'siivous');
  ok('vieras palasi omaan valikkoonsa (oma kartta, syy näkyy)',await g.evaluate(()=>NET.mode==='off'&&!started&&MAP_ID===3&&SEED===777&&!sessionStorage.getItem('hmo_netjoin')&&/Poistuit pelistä/.test(NET.st))||'paluu');
  // liittyy uudelleen, isäntä lopettaa → vieras valikkoon
  await g.evaluate(c=>netJoin(c,()=>{}),code);await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);
  await g.waitForFunction('NET.mode==="guest"&&started',null,{timeout:90000});await sleep(600);
  await h.evaluate(()=>netStop('Moninpeli suljettu.'));await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);await sleep(500);
  ok('isännän lopetus palauttaa vieraan valikkoon ilmoituksen kera',await g.evaluate(()=>NET.mode==='off'&&!started&&/Isäntä lopetti pelin/.test(NET.st))&&await h.evaluate(()=>NET.mode==='off'&&NP.size===0)||'lopetus');
  await g.context().close();await h.context().close();

  // ---------- maailmalistat: Isännöi-nappi (uudelleenlataus → huone aukeaa itsestään) ja pelissä oleva yksinpelimaailma moninpeliin ----------
  const w=await page('listat',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');
    localStorage.setItem('hmo_mp_slots',JSON.stringify([{name:'Kaverisaari',at:9,day:4,lvl:2,mapId:0,seed:999,min:3}]));}});
  await w.goto(BASE+Q);await ready(w);await sleep(800);
  await w.evaluate(()=>{window.__game.newGame();const d=serialize();d.seed=999;localStorage.setItem('hmo_mp_save_0',JSON.stringify(d));});   /* oikea tallennus, eri seed → uudelleenlataus */
  await w.evaluate(()=>{const s=document.getElementById('loadScr');if(s)s.remove();$('#bNet').click();});await sleep(500);
  await w.evaluate(()=>document.querySelector('#netView [data-mhost="0"]').click());
  await w.waitForNavigation({timeout:60000}).catch(()=>{});await ready(w);await w.waitForFunction('NET.mode==="host"',null,{timeout:60000}).catch(()=>{});
  ok('Isännöi: moninpelimaailma latautuu (eri seed → uudelleenlataus) ja peli aukeaa itsestään',await w.evaluate(()=>NET.mode==='host'&&curList==='mp'&&curSlot===0&&MAP_ID===0&&SEED===999&&/^[A-HJ-NP-Z2-9]{6}$/.test(NET.code))||await w.evaluate(()=>JSON.stringify({m:NET.mode,cl:curList,cs:curSlot,map:MAP_ID,seed:SEED,st:NET.st,started,state,wh:sessionStorage.getItem('hmo_nethost')})));
  ok('moninpelimaailma tallentuu omaan paikkaansa (ei yksinpelin listaan)',await w.evaluate(()=>{saveGame(true);const d=listData('mp',0);return !!d&&d.mapId===0&&d.seed===999&&!slotMeta().some(Boolean)&&listMeta('mp')[0].day>=1;})||'tallennus');
  ok('pelissä oleva maailma Yksinpeliin → moninpeli sulkeutuu, maailma jatkuu yksinpelin listalla',await w.evaluate(()=>{const j=worldMove('mp',0,false);netTick(1/30);return j===0&&curList==='sp'&&curSlot===0&&NET.mode==='off'&&!listMeta('mp')[0]&&slotMeta()[0].name==='Kaverisaari'&&!!localStorage.getItem(slotKey(0))||JSON.stringify({j,curList,curSlot,m:NET.mode,mp:listMeta('mp')[0],sp:slotMeta()[0]});})||'siirto');
  ok('Avaa tämä maailma moninpeliin (kopio): yksinpelin maailma jää, peli jatkuu kopiossa ja aukeaa',await w.evaluate(()=>new Promise(res=>{nmOpenCur(true);
    const t0=Date.now(),chk=()=>{if(NET.mode==='host')return res(curList==='mp'&&listMeta('mp')[curSlot].name==='Kaverisaari (kopio)'&&slotMeta()[0].name==='Kaverisaari'&&!!listData('sp',0));if(Date.now()-t0>20000)return res('ei auennut '+NET.st);setTimeout(chk,100);};chk();}))||'kopio');
  await w.evaluate(()=>netStop());await w.context().close();

  // ---------- mobiili: valikon napit kosketuksella ----------
  const m=await page('mobiili',{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'});
  await m.goto(BASE+Q);await ready(m);await sleep(1500);
  await m.evaluate(()=>{const s=document.getElementById('loadScr');if(s)s.remove();const gt=document.getElementById('mobGate');if(gt)gt.remove();});
  await m.tap('#bNet');await sleep(700);await m.tap('#netJoinC');await m.keyboard.type('ab1');await m.tap('#bNetJoin');await sleep(300);
  ok('mobiili: Moninpeli-näkymä ja napit toimivat kosketuksella',await m.evaluate(()=>MOB.on&&$('#menu').dataset.view==='net'&&$('#netJoinC').value==='AB'&&/Koodissa on 6 merkkiä/.test(NET.st))||'mobiili');
  await m.context().close();
}catch(e){errs.push('TESTI: '+e.message);}
for(const [k,v] of Object.entries(R))console.log(v===true?'OK ':'XX ',k,v===true?'':v);
console.log('errors',errs);const badN=Object.values(R).filter(v=>v!==true).length+errs.length;console.log(badN?`VIRHEITÄ: ${badN}`:'KAIKKI OK');await b.close();process.exit(badN?1:0);
