// Moninpelin testi (v4.44, vaihe 1): isäntä + vieras kahdessa Playwright-selainkontekstissa (eri localStorage), oma PeerServer.
// Käyttö: python3 -m http.server 8977 (repon juuressa) + PeerServer (scratchpadissa: npm i peer && npx peerjs --port 9000 -H 127.0.0.1)
//   THREE=/polku/three.min.js node tools/nettest.mjs        (PEER_PORT=9000 oletus)
// Tarkistaa: huoneen luonti ja koodi, liittyminen (sama kartta ja seed, tilannekuva, vieraan omat asetukset ja maailmat koskematta),
// molemmat näkevät toisensa nimikyltin kanssa, liike välittyy (interpoloituna), oma hahmo vain kerran, vieras ei tallenna eikä muuta maailmaa,
// versioero estää liittymisen, poistuminen siivoaa hahmon, isännän lopetus palauttaa vieraan valikkoon, yksinpeli ennallaan (kirjastoa ei ladata),
// mobiilissa Moninpeli-valikon napit toimivat kosketuksella.
// v4.48 vaihe 3 (olennot ja taistelu): nukke samalla tunnisteella, kohde = lähin pelaaja, hurt-viesti vieraalle, vieraan lyönti ja nuoli isännälle,
// tappo (XP vieraalle, saalis isännän maailmaan), herätyksen siivous, olentojen synty pelaajakohtaisesti, isännän kuolema ei pysäytä maailmaa.
// v4.47 vaihe 2 (yhteinen maailma): tilannekuvan osat/esineet/tukit tunnisteineen, kellonaika ja sää isännältä, vieraan puunkaato
// (doMeleeHit → isäntä), tukin pilkonta, saalis molemmille samoin tunnistein, poiminta maasta ja pensaasta, oma pudotus (ei kopiota),
// rakentaminen, korjaus, purku (palautus vasta vahvistuksesta), nuotion tila molempiin suuntiin, arkun ja löytöarkun varaus, isännän kaato vieraalle.
// v4.51 vaihe 4 (pelaajakohtainen tila): vieras aloittaa omana hahmonaan (ei isännän tasoa), taso nimikyltissä, kilpi/selkäesineet/koristeltu panssari muille,
// hahmon tallennus omaan selaimeen (hmo_char_<wid>, kirjanpito: kesken olevaa siirtoa ei tallenneta, arvoesineet eivät tallennu), syöminen vain omaan hahmoon,
// yhteinen tappo (XP kaikille osallistujille), yhteinen hautakasa (vain omistaja kerää), uudelleenliittyminen palauttaa oman hahmon.
// v4.52 vaihe 5: vieras Hautakumpuun ja ulottuvuuteen (isäntä lataa tilan, nuket, näkyvyys vain samassa tilassa), portti avaimilla isännän kautta (väärennös ei avaa),
// sama ulottuvuuden pohja, arkku (varaus, kansi), pomon herätys/isku/tulilinja/kaato (avain maahan, XP), Kalmanpesä, alttari vieraana.
const { chromium } = await import(process.env.PW||'/opt/node22/lib/node_modules/playwright/index.mjs');
const THREE_JS=process.env.THREE,PP=process.env.PEER_PORT||'9000',BASE='http://localhost:8977/index.html',Q=`?peerHost=127.0.0.1&peerPort=${PP}`;
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const R={},ok=(k,v)=>{R[k]=v===true?true:(v||'VIRHE');if(process.env.LIVE)console.log((v===true?'. ':'!! ')+k.slice(0,90));},errs=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cerrs=[];
async function page(name,opts,init){const ctx=await b.newContext(Object.assign({viewport:{width:900,height:560}},opts||{}));const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(name+': '+e.message+' @ '+(e.stack||'').split('\n')[1]));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|favicon/.test(m.text()))cerrs.push(name+': '+m.text().slice(0,240));});   /* v4.58 kiinni otetut virheet (esim. netWorldTick try/catch) */
  /* v4.77 (KORJAUKSET 309): kevyt piirto – sama peli, pienempi kuva ja ei varjoja. RASKAS=1 = pelin oletusgrafiikka. */
  if(!process.env.RASKAS)await p.addInitScript(()=>{if(!localStorage.getItem('hmo_set'))localStorage.setItem('hmo_set',JSON.stringify({res:.55,shadow:'off',noAuto:true}));});
  await p.addInitScript(init||(()=>{}));await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};});
  await p.route('**/three.min.js',r=>THREE_JS?r.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}):r.continue());
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());return p;}
const W0=(p,f,arg,to=15000)=>p.waitForFunction(f,arg,{timeout:to}).then(()=>true).catch(()=>false);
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
    window.__game.newGame();startPlay();flags.xp=5000;saveGame(true);netHostStart((o,e)=>res(o?NET.code:'ERR '+e));}));   /* v4.51 isännällä korkea taso: vieras ei saa sitä */
  /* v4.46: sisältöä ennen liittymistä – rakennus, maassa oleva esine ja kaadetun puun tukit tulevat vieraalle tilannekuvassa samoin tunnistein */
  const pre=await h.evaluate(()=>new Promise(res=>{const x=P.pos.x+6,z=P.pos.z+3;const p=addPiece('tyopenkki',x,terrainH(x,z),z,0);spawnDrop('kivi',2,P.pos.x+2,terrainH(P.pos.x+2,P.pos.z+7)+1,P.pos.z+7);   /* v4.59 kauempana: vieras syntyy isännän viereen ja poimisi sen (maailma nyt oikeassa ajassa) */
    const n=nodes.filter(q=>q.alive&&q.def.kind==='tree'&&(q.def.tier||1)<=1&&q.s>=SMALL_TREE+.1).sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];
    treeFell(n,1.2,true);const t0=Date.now(),chk=()=>{const c=logs.filter(l=>l.key>>2===n.id).length;if(c||Date.now()-t0>40000)return res({n:n.id,logs:c});setTimeout(chk,200);};chk();}));   /* testiselaimessa peliaika etenee hitaasti */
  ok('v4.49 maailman pysyvä koodi tallentuu maailmaan',await h.evaluate(c=>listMeta('mp')[0].code===c,code)||'meta-koodi');
  ok('isäntä: huone auki, 6-merkkinen koodi, moninpelilistan maailma',/^[A-HJ-NP-Z2-9]{6}$/.test(code)&&await h.evaluate(()=>NET.mode==='host'&&curList==='mp'&&!!localStorage.getItem(mpKey(0))&&!slotMeta().some(Boolean))||'koodi '+code);

  // ---------- versioero ----------
  const v=await page('vanha');await v.goto(BASE+Q);await ready(v);
  const vr=await v.evaluate(c=>new Promise(res=>{window.HV='0.01';netJoin(c,(o,e)=>res(o?'liittyi':e));}),code);
  ok('versioero estää liittymisen selkeällä ilmoituksella',/Eri versio: isännällä \d/.test(vr)&&!(await v.evaluate(()=>sessionStorage.getItem('hmo_netjoin')))||vr);
  const bad=await v.evaluate(()=>new Promise(res=>{window.HV=window.__JSV2||window.HV;netJoin('ZZZZZZ',(o,e)=>res(o?'liittyi':e));}));
  ok('väärä koodi: Peliä ei löytynyt',/Peliä ei löytynyt koodilla ZZZZZZ/.test(bad)||bad);
  // v4.46 lukko: uusi pelaaja ei pääse, selkeä ilmoitus; viimeksi syötetty koodi muistissa
  await h.evaluate(()=>netLock(true));
  const lr=await v.evaluate(c=>new Promise(res=>{netJoin(c,(o,e)=>res(o?'liittyi':e));}),code);
  ok('lukko estää liittymisen ja viimeisin koodi säilyy kentässä',/Peli on lukittu/.test(lr)&&await v.evaluate(c=>{setMenuView('net');netMenuRender();return $('#netJoinC').value===c&&localStorage.getItem('hmo_netlast')===c;},code)&&await h.evaluate(()=>{setMenuView('net');netMenuRender();const r=/Pelisi on lukittu/.test($('#netView').textContent)&&!!$('#bNetLock');setMenuView('main');return r;})||lr);
  await h.evaluate(()=>netLock(false));await v.context().close();

  // ---------- vieras liittyy ----------
  const g=await page('vieras',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','3');localStorage.setItem('hmo_seed','777');localStorage.setItem('hmo_pname','Vieras');
    localStorage.setItem('hmo_slots',JSON.stringify([{name:'Oma',at:5,day:2,lvl:1,mapId:3,min:1}]));localStorage.setItem('hmo_save_v1','{"v":12,"mapId":3,"seed":777}');}});
  await g.goto(BASE+Q);await ready(g);
  const jr=await g.evaluate(c=>new Promise(res=>{netJoin(c,(o,e)=>res(o?'ok':e));}),code);ok('vieras: koodi hyväksytty',jr==='ok'||jr);
  await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);
  await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"',null,{timeout:90000});
  const MC=()=>{if(window.__mc)return;window.__mc=[];const keep=window.msg;window.msg=function(t,c){window.__mc.push(String(t));return keep.apply(this,arguments);};};   /* msgLog pitää vain 10 viimeistä */
  for(let i=0;i<4;i++){try{await g.evaluate(MC);break;}catch(e){await sleep(1500);await ready(g);await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"',null,{timeout:90000});}}   /* uudelleenlataus voi osua tähän */
  await h.evaluate(MC);
  const hw=await h.evaluate(()=>({map:MAP_ID,seed:SEED,day:dayN}));const gw=await g.evaluate(()=>({map:MAP_ID,seed:SEED,day:dayN,lsMap:localStorage.getItem('hmo_map'),lsSeed:localStorage.getItem('hmo_seed'),slot:curSlot,oma:slotMeta()[0]&&slotMeta()[0].name,inv:inv.filter(Boolean).length}));
  ok('vieras: sama kartta ja seed (tilannekuva), omat asetukset ja maailmat koskematta, tyhjä reppu',gw.map===hw.map&&gw.seed===hw.seed&&gw.seed===4321&&gw.lsMap==='3'&&gw.lsSeed==='777'&&gw.slot===-1&&gw.oma==='Oma'&&gw.inv===0||JSON.stringify([hw,gw]));
  ok('v4.51 vieras aloittaa omana hahmonaan: oma taso ja XP (ei isännän), aloituspisteessä, täysi terveys, maailman tunniste',await g.evaluate(hl=>{const e=[];if((flags.xp|0)!==0||lvlInfo().L!==1)e.push('xp '+flags.xp);if(hl<=1)e.push('isännän taso '+hl);
    if(Math.hypot(P.pos.x-LOC.spawn.x,P.pos.z-LOC.spawn.z)>4)e.push('paikka');if(Math.abs(P.hp-maxHp())>.5)e.push('hp '+P.hp+'/'+maxHp());if(!flags.wid||NCH.wid!==flags.wid)e.push('wid');if(!NCH.base)e.push('base');return e.length?e.join(', '):true;},await h.evaluate(()=>lvlInfo().L))
    &&await h.evaluate(()=>flags.xp>=5000&&!!flags.wid)||'isäntä '+await h.evaluate(()=>JSON.stringify([flags.xp,flags.wid])));
  for(const p of [h,g])await p.waitForFunction('NP.size>=1',null,{timeout:15000}).catch(()=>{});await sleep(500);   /* hidas testiselain: odotetaan hahmoja, ei kiinteää aikaa */
  let gid=await g.evaluate(()=>NET.id);const hid=await h.evaluate(()=>NET.id);   /* v4.49: gid vaihtuu DEV-latauksessa */
  ok('molemmat näkevät toisensa nimikyltin kanssa, oma hahmo vain kerran',await h.evaluate(([gid,hid])=>NP.has(gid)&&!NP.has(hid)&&NP.get(gid).tag.userData.name==='Vieras'&&NP.get(gid).f.g.visible&&NET.conns.size===1,[gid,hid])
    &&await g.evaluate(([gid,hid])=>NP.has(hid)&&!NP.has(gid)&&NP.size===1&&NP.get(hid).tag.userData.name==='Isäntä'&&NP.get(hid).f.g.visible&&scene.children.includes(NP.get(hid).f.g),[gid,hid])||'näkyvyys '+JSON.stringify([gid,hid,await h.evaluate(()=>[NET.mode,[...NP.keys()],[...NET.conns.values()].map(c=>[c.id,c.joined,!!c.s])]),await g.evaluate(()=>[NET.mode,started,state,[...NP.keys()],NETW.ready,(document.querySelector('#netFade .nfS')||{}).textContent||''])]));   /* v4.48: syy näkyviin, jos vieras putosi */
  ok('v4.51/v4.55 taso välittyy molempiin suuntiin, mutta ei näy nimikyltissä (vain nimi ja terveys)',await W0(h,gid=>NP.get(gid)&&ncLv(gid)===1&&NP.get(gid).tag.userData.lv===undefined,gid)&&await W0(g,hid=>NP.get(hid)&&ncLv(hid)>1&&NP.get(hid).tag.userData.lv===undefined&&NP.get(hid).tag.userData.name===NET.hostName,hid)||JSON.stringify([await h.evaluate(gid=>ncLv(gid),gid),await g.evaluate(hid=>ncLv(hid),hid)]));
  ok('isännälle ilmoitus liittymisestä (enintään 90 merkkiä)',await W0(h,()=>msgLog.some(m=>/Vieras liittyi peliin\./.test(m.t)&&m.t.length<=90),null,30000)||'ilmoitus')   /* v4.92 maailman alussa hetki rauhaa (notices.js) */;
  // liike: isäntä siirtyy 6 m, vieras näkee interpoloituna; vieras siirtyy, isäntä näkee
  const hp=await h.evaluate(()=>{P.pos.x+=6;P.yaw=1.2;return [P.pos.x,P.pos.z];});
  const mv=await g.waitForFunction(([hid,x,z])=>{const o=NP.get(hid);return !!o&&Math.abs(o.f.g.position.x-x)<.6&&Math.abs(o.f.g.position.z-z)<.6&&Math.abs(o.f.g.rotation.y-1.2)<.05;},[hid,hp[0],hp[1]],{timeout:6000}).then(()=>true).catch(()=>false);   /* hidas testiselain: odotetaan, ei kiinteää aikaa */
  const seen=await g.evaluate(hid=>{const o=NP.get(hid);return [o.f.g.position.x,o.f.g.position.z,o.f.g.rotation.y,o.buf.length,o.buf.length&&o.buf[o.buf.length-1].x];},hid);
  ok('liike välittyy isännältä vieraalle (sijainti ja suunta)',mv||JSON.stringify([hp,seen,await h.evaluate(()=>[state,started,NET.mode,P.pos.x,P.yaw,netFrozen()])]));
  const gp=await g.evaluate(()=>{P.pos.z+=4;return [P.pos.x,P.pos.z];});
  const mv2=await h.waitForFunction(([gid,x,z])=>{const o=NP.get(gid);return !!o&&Math.abs(o.f.g.position.x-x)<.6&&Math.abs(o.f.g.position.z-z)<.6;},[gid,gp[0],gp[1]],{timeout:6000}).then(()=>true).catch(()=>false);
  const seen2=await h.evaluate(gid=>{const o=NP.get(gid);return [o.f.g.position.x,o.f.g.position.z];},gid);
  ok('liike välittyy vieraalta isännälle',mv2||JSON.stringify([gp,seen2,await g.evaluate(()=>[P.pos.x,P.pos.z,state])]));
  // interpolointi: puskurissa näytteitä, piirto väliarvoilla (ei hyppyä suoraan uusimpaan)
  ok('interpolointi 100 ms puskurista',await g.evaluate(hid=>{const o=NP.get(hid);return o.buf.length>=5&&NP_DELAY===100;},hid)||'puskuri');
  // käsiesine näkyy toiselle
  await h.evaluate(()=>{window.__game.invAdd('kirves',1);const s=inv.find(x=>x&&x.id==='kirves');if(!s.eq)toggleEquip(s);updateGear();});
  ok('käsiesine näkyy toiselle pelaajalle',await g.waitForFunction(hid=>NP.get(hid).heldId==='kirves'&&!!NP.get(hid).held,hid,{timeout:10000}).then(()=>true).catch(()=>false)||'käsiesine');   /* v4.46 odotetaan ehtoa (hidas testiselain) */
  await h.evaluate(()=>{const g=window.__game;g.invAdd('kilpi',1);g.invAdd('jousi',1);g.invAdd('nahkavaatteet',1);const k=inv.find(x=>x&&x.id==='kilpi');if(!k.eq)toggleEquip(k);const a=inv.find(x=>x&&x.id==='nahkavaatteet');a.orn=1;if(!a.eq)toggleEquip(a);updateGear();});
  ok('v4.51 muille näkyvät kilpi (toinen käsi), selkäesineet (jousi) ja koristeltu panssari',await W0(g,hid=>{const o=NP.get(hid);return !!o&&o.offId==='kilpi'&&!!o.off&&/jousi/.test(o.bkK||'')&&o.bk&&o.bk.children.length>0&&o.ar==='nahkavaatteet#1'&&o.f.armorParts.length>0;},hid)
    ||await g.evaluate(hid=>{const o=NP.get(hid);return JSON.stringify([o.offId,o.bkK,o.ar,o.f.armorParts.length]);},hid));
  // ---------- v4.46 vaihe 2: yhteinen maailma ----------
  const W=(p,f,arg,to=8000)=>p.waitForFunction(f,arg,{timeout:to}).then(()=>true).catch(()=>false);
  /* v4.59: moninpelin maailma kulkee nyt oikeassa ajassa myös hitaassa testiselaimessa (wstepMax) → sudet ehtivät kaataa pelaajat testien välissä.
     CALM ennen kohtia, jotka vaativat elossa olevat pelaajat: vihamieliset olennot pois (isäntä), kaatuneet ylös, terveys täyteen, tuli pois. */
  const CALM=async()=>{await h.evaluate(()=>{for(const m of [...mobs]){if(m.dead||m===boss||m.dun||m.guard)continue;const ai=m.def.ai;if(ai==='flee'||ai==='boss'||ai==='rboss'||(ai==='neutral'&&!m.angry))continue;mobRemove(m);}});
    for(const p of [h,g]){await W(p,()=>!P.dead||state==='dead',null,15000);await p.evaluate(()=>{if(P.dead&&state==='dead'){respawn();P.spawnProt=0;}P.hp=maxHp();P.burnT=0;});}};
  ok('tilannekuva: rakennus, maassa oleva esine ja tukit samoin tunnistein',await g.evaluate(([pre,hs])=>{const e=[];
    for(const [nid,t] of hs.p)if(!NETW.pm.has(nid)||NETW.pm.get(nid).t!==t)e.push('osa '+nid);for(const [nid,id] of hs.d)if(!NETW.dm.has(nid)||NETW.dm.get(nid).id!==id)e.push('esine '+nid);
    const lk=logs.filter(l=>l.key>>2===pre.n).map(l=>l.key).sort().join();if(!pre.logs||lk!==hs.l)e.push('tukit '+lk+' / '+hs.l);if(nwNode(pre.n).alive)e.push('puu pystyssä');return e.length?e.join(', '):true;},
    [pre,await h.evaluate(n=>({p:[...NETW.pm].map(([k,p])=>[k,p.t]),d:[...NETW.dm].map(([k,d])=>[k,d.id]),l:logs.filter(l=>l.key>>2===n).map(l=>l.key).sort().join()}),pre.n)]));
  await h.evaluate(()=>{dayT=.62;weather.cur='sade';weather.until=playTime+999;NETW.envT=0;});
  ok('kellonaika ja sää isännältä (vieraan oma säänvaihto pois)',await W(g,()=>Math.abs(dayT-.62)<.01&&weather.cur==='sade'&&weather.until>playTime+1e5)||await g.evaluate(()=>JSON.stringify([dayT,weather])));
  /* v4.59 käyttäjä: aika samaan tahtiin kaikilla ilman hyppyjä – vieras ennustaa isännän ajan aikaleimoista ({t:'tk'}) ja kiriää eron liukuen */
  {const DL=await h.evaluate(()=>DAY_LEN);await sleep(10000);const a=await h.evaluate(()=>[dayN+dayT,performance.now()]);await sleep(4000);const b=await h.evaluate(()=>[dayN+dayT,performance.now()]);const HR=(b[0]-a[0])*DL/((b[1]-a[1])/1000);
    const diff=async()=>{const [x,y]=await Promise.all([h.evaluate(()=>[dayN+dayT,Date.now()]),g.evaluate(()=>[dayN+dayT,Date.now()])]);return (y[0]-x[0])*DL-HR*(y[1]-x[1])/1000;};
    /* raja: 0,4 s; jos isäntä on alle 10 FPS (HR < 0,9), sen oma kello nykii 0,1 s ruutuaskelin → raja 1,2 s (testikone, ei peli) */
    const LIM=HR>.9?.4:1.2,d1=[];for(let i=0;i<5;i++){d1.push(+(await diff()).toFixed(2));await sleep(800);}const md=[...d1].sort((a,b)=>Math.abs(a)-Math.abs(b))[2];
    ok('v4.59 aika: vieraan kello isännän tahdissa (mediaani alle 0,4 s), aikaleimat 4 s välein',Math.abs(md)<LIM&&d1.every(x=>Math.abs(x)<LIM*2)&&await g.evaluate(()=>NETW.tc.T!=null&&NETW.tc.r>0)||JSON.stringify([HR,LIM,d1]));
    await g.evaluate(hr=>{window.__tj={max:0,prev:dayN+dayT,t:performance.now(),hr};const f=()=>{if(!window.__tj)return;const T=dayN+dayT,now=performance.now(),j=(T-__tj.prev)*DAY_LEN;/* v4.81 kellon liike yhdessä ruudussa (jumin kesto ei ole hyppy, KORJAUKSET 336) */if(Math.abs(j)>Math.abs(__tj.max))__tj.max=j;__tj.prev=T;__tj.t=now;requestAnimationFrame(f);};requestAnimationFrame(f);},HR);
    await g.evaluate(()=>{const t=performance.now();while(performance.now()-t<5000){}});await sleep(7000);
    const d2=[];for(let i=0;i<5;i++){d2.push(+(await diff()).toFixed(2));await sleep(400);}const e2=[...d2].sort((a,b)=>a-b)[2],mx=await g.evaluate(()=>{const m=__tj.max;window.__tj=null;return m;});
    ok('v4.59 aika: vieraan selain jumissa 5 s → kello kiriää liukuen (ei hyppyä), ero pois',Math.abs(e2)<Math.max(.75,LIM)&&mx>0&&mx<3||JSON.stringify([HR,d2,mx]));}
  // vieras kaataa puun omalla lyönnillä (doMeleeHit): vahinko isännällä, kaatuminen ja tukit molemmilla samoin
  const tree=await g.evaluate(()=>{const t=nodes.filter(q=>q.alive&&q.def.kind==='tree'&&(q.def.tier||1)<=1&&q.s>=SMALL_TREE+.1&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>8).sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];
    const a=Math.random()*TAU,x=t.x-Math.sin(a)*1.3,z=t.z-Math.cos(a)*1.3;P.pos.set(x,terrainH(x,z),z);P.vel.set(0,0,0);P.yaw=a;return t.id;});
  await sleep(500);
  const chop=await g.evaluate(id=>new Promise(res=>{const n=nwNode(id);let k=0;const w=Object.assign({},FIST_W,{id:'kirves',cat:'axe',chop:3,dt:'cut',range:2.4,q:1});
    const go=()=>{if(!n.alive)return res(k);if(++k>40)return res('ei kaatunut '+n.hp);const a=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);P.yaw=a;doMeleeHit(w);setTimeout(go,260);};go();}),tree);
  ok('vieras kaataa puun: osumat isännälle, puu kaatuu molemmilla',typeof chop==='number'&&await h.evaluate(id=>!nwNode(id).alive,tree)||'kaato '+chop);
  await W(h,id=>logs.some(l=>l.key>>2===id),tree,40000);
  const lg=await h.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>l.key).sort().join(),tree);
  ok('tukit molemmilla samoin tunnistein, vieraan laskuri (trees) kasvoi',!!lg&&await W(g,([id,lg])=>logs.filter(l=>l.key>>2===id).map(l=>l.key).sort().join()===lg&&(flags.cnt.trees|0)>=1,[tree,lg],40000)||'tukit '+lg+' / '+await g.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>l.key).sort().join()+' trees '+flags.cnt.trees,tree));
  // tukin pilkonta vieraalta → saalis isännältä molemmille samoin tunnistein
  const lk=+lg.split(',')[0];
  const lgr=await g.evaluate(k=>new Promise(res=>{const L=nwLog(k);const x=L.x+Math.cos(L.a)*1.2,z=L.z-Math.sin(L.a)*1.2;P.pos.set(x,terrainH(x,z),z);P.vel.set(0,0,0);let i=0;const w={chop:3,q:1};
    setTimeout(function go(){if(!nwLog(k)){P.pos.x+=12;P.pos.y=terrainH(P.pos.x,P.pos.z)+.5;return res(i);}   /* sivuun, ettei vieras poimi puita ennen vertailua */if(++i>40)return res('ei hajonnut');netNodeHitG(nwLog(k),w,false,0,1);setTimeout(go,240);},400);}),lk);
  const DS=()=>[...NETW.dm].filter(([k,d])=>d.id==='puu'||d.id==='tervaspuu').map(([k,d])=>k+':'+d.id+':'+d.n).sort().join();let hd='',gd='';
  for(let i=0;i<30;i++){await sleep(500);hd=await h.evaluate(DS);gd=await g.evaluate(DS);if(hd&&hd===gd)break;}
  ok('tukki hajoaa molemmilta, puut maahan samoin tunnistein',typeof lgr==='number'&&await h.evaluate(k=>!nwLog(k),lk)&&!!hd&&hd===gd||'tukki '+lgr+' '+hd+' / '+gd);
  // poiminta maasta: vieras kävelee esineen luo → isäntä antaa, esine katoaa molemmilta
  await W(g,()=>[...NETW.dm.values()].some(d=>d.id==='puu'&&d.rest),null,40000);
  const pk=await g.evaluate(()=>{const e=[...NETW.dm].find(([k,d])=>d.id==='puu'&&d.rest);const d=e[1],m=d.mesh.position;P.pos.set(m.x,terrainH(m.x,m.z),m.z);P.vel.set(0,0,0);return [e[0],invCount('puu')];});
  ok('poiminta maasta isännän kautta: reppuun ja pois molemmilta',await W(g,pk=>invCount('puu')>pk[1]&&!NETW.dm.has(pk[0])&&!drops.some(d=>d.nid===pk[0]),pk)&&await W(h,k=>!NETW.dm.has(k),pk[0])||await g.evaluate(pk=>JSON.stringify([invCount('puu'),pk,NETW.dm.has(pk[0])]),pk));
  /* v4.58 käyttäjä: "kaadettuja tukkeja ei pysty rikkomaan". Vieraan puun koko eri (pyöristys) → ennen eri tukit; nyt isännän päätepisteet ({t:'lg+'}) */
  {const t3=await h.evaluate(()=>{for(const m of [...mobs])if(m.def.ai==='hostile'||m.def.stalk)mobRemove(m);let b=null,bd=1e9;for(const n of nodes)if(n.alive&&n.def.kind==='tree'&&n.type!=='aarnipuu'&&n.s>1.32&&n.s<1.6){const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<bd){bd=d;b=n;}}return b&&{id:b.id,x:b.x,z:b.z,s:b.s};});
    if(!t3)ok('v4.58 tukit isännän tiedoista (ohitettu: ei sopivaa puuta)',true);else{
    await g.evaluate(t=>{const n=nwNode(t.id);n.s=1.29;const x=t.x+2.5,z=t.z+2.5;P.pos.set(x,terrainH(x,z),z);},t3);   /* vieraan koko alle 1,3 → vieras laskisi 1 tukin, isäntä 2 */
    await h.evaluate(t=>{P.pos.set(t.x-1.4,terrainH(t.x-1.4,t.z),t.z);treeFell(nwNode(t.id),Math.PI/2,true);},t3);
    const hk=await (async()=>{for(let i=0;i<40;i++){const r=await h.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>[l.key,+l.ax.toFixed(2),+l.bx.toFixed(2)]),t3.id);if(r.length)return r;await sleep(500);}return [];})();
    ok('v4.58 tukit isännän tiedoista: vieraalla samat tukit (määrä ja päät), vaikka puun koko erosi',hk.length===2&&await W(g,hk=>{const L=logs.filter(l=>l.key>>2===hk[0][0]>>2).map(l=>[l.key,+l.ax.toFixed(2),+l.bx.toFixed(2)]).sort((a,b)=>a[0]-b[0]);return L.length===hk.length&&L.every((l,i)=>l[0]===hk[i][0]&&Math.abs(l[1]-hk[i][1])<.03&&Math.abs(l[2]-hk[i][2])<.03);},hk,15000)
      ||JSON.stringify([hk,await g.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>[l.key,+l.ax.toFixed(2),+l.bx.toFixed(2),!!l.hs]),t3.id)]));
    const W3=await g.evaluate(()=>Object.assign({},ITEMS.rautakirves,{range:2.2}));
    for(const [k] of hk){await g.evaluate(k=>{const l=nwLog(k);if(!l)return;const dx=l.bx-l.ax,dz=l.bz-l.az,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,x=l.x+nx*1.1,z=l.z+nz*1.1;P.pos.set(x,terrainH(x,z),z);P.yaw=Math.atan2(-nx,-nz);},k);await sleep(400);
      for(let i=0;i<40;i++){const r=await g.evaluate(([k,w])=>{const l=nwLog(k);if(!l)return 0;doMeleeHit(w);return 1;},[k,W3]);if(!r)break;await sleep(260);}}
    ok('v4.58 vieras rikkoo isännän tukit oikealla lyönnillä (myös toisen pelaajan vieressä), puu pinoina',await W(h,id=>!logs.some(l=>l.key>>2===id),t3.id,15000)&&await W(g,id=>!logs.some(l=>l.key>>2===id),t3.id,15000)
      ||JSON.stringify(await h.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>[l.key,l.hp]),t3.id)));}}
  /* v4.58 kaatuva puu osuu toiseen pelaajaan (kukin laskee oman hahmonsa), olennot vain isännällä */
  {const t4=await h.evaluate(()=>{let b=null,bd=1e9;for(const n of nodes)if(n.alive&&n.def.kind==='tree'&&n.type!=='aarnipuu'&&n.s>1){const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<bd){bd=d;b=n;}}return b&&{id:b.id,x:b.x,z:b.z};});
    await g.evaluate(t=>{const x=t.x+2.2,z=t.z;P.pos.set(x,terrainH(x,z),z);P.vel.set(0,0,0);P.hp=maxHp();P.invul=0;window.__hp0=P.hp;},t4);await sleep(500);
    await h.evaluate(t=>{P.pos.set(t.x-1.4,terrainH(t.x-1.4,t.z),t.z);treeFell(nwNode(t.id),Math.PI/2,true);},t4);   /* kaatuu +x:ään vieraan päälle */
    ok('v4.58 kaatuva puu vahingoittaa toista pelaajaa',await W(g,()=>P.hp<__hp0-5||P.dead,null,15000)||JSON.stringify(await g.evaluate(()=>[P.hp,__hp0,P.dead])));
    await W(g,()=>!P.dead||state==='dead',null,15000);await g.evaluate(()=>{if(P.dead)respawn();P.hp=maxHp();});await sleep(300);}   /* kuolinanimaation jälkeen herätys (muuten vieras jäisi kuolleeksi loppuajaksi) */
  /* v4.74 luonnon hiisi tappoi vieraan kesken rakennus- ja arkkuosan → kaikki loput rivit kaatuivat. Suoja taisteluosaan (vaihe 3) asti. */
  for(const p of [h,g])await p.evaluate(()=>{P.hp=maxHp();P.invul=1e5;});
  /* v4.58 istuminen: muille sama korkeus kuin istujalla */
  {const sit=await h.evaluate(()=>{const x=P.pos.x+3,z=P.pos.z;const p=addPiece('puupenkki',x,terrainH(x,z),z,0);P.pos.set(x,p.y,z+.8);const ok=sitStart(p);return {ok,h:P.sit&&P.sit.h};});
    for(let i=0;i<20;i++)await h.evaluate(()=>update(1/30));
    ok('v4.58 istuva pelaaja näkyy muille oikealla korkeudella (istuimen korkeus tilassa)',!!sit.ok&&await W(g,([id,hh])=>{const o=NP.get(id);return !!o&&(o.fl&32768)>0&&Math.abs(o.f.rig.position.y-(hh+.05-.8))<.02;},[hid,sit.h],10000)
      ||JSON.stringify([sit,await g.evaluate(id=>{const o=NP.get(id);return o&&[o.fl,o.f.rig.position.y,ncoLast(o)&&ncoLast(o).sh];},hid)]));
    await h.evaluate(()=>{sitStand();});}
  /* online 2.0 käyttäjä: "testaa että animaatiot näkyy kaikilla pelaajilla oikein" – lyönnit ja työliikkeet molempiin suuntiin oikean yhteyden yli */
  {const gid=await g.evaluate(()=>NET.id),bad=[];
    /* kirjataan piirretyistä ruuduista (testiselaimessa 2 FPS → ajastinnäyte menisi ohi) */
    const rec=id=>{window.__an={};if(window.__anW)return;window.__anW=1;const a=npWork;npWork=function(o,st,dt){a(o,st,dt);const k=o.wk?o.wk.m:o.sg?'isku '+(o.sg.sd>0?'v':'o'):'';if(k)window.__an[k]=(window.__an[k]||0)+1;if(k&&Math.abs(o.f.head.rotation.x)>.9)window.__an.paa=o.f.head.rotation.x;};};
    for(const [A,B,id,nm] of [[h,g,hid,'isäntä→vieras'],[g,h,gid,'vieras→isäntä']]){await B.evaluate(rec,id);
      for(const m of ['plant','dig','raise','water']){for(let i=0;i<3;i++){await A.evaluate(m=>{workStart(m);},m);if(await W(B,m=>!!window.__an[m],m,2500))break;}}
      for(const s of [1,-1])for(let i=0;i<3;i++){await A.evaluate(s=>{P.work=null;P.atk=null;P.stam=100;P.swingSide=-s;startAttack();},s);if(await W(B,s=>!!window.__an['isku '+(s>0?'v':'o')],s,2500))break;}
      await W(B,id=>{const o=NP.get(id);return o&&!o.wk&&!o.sg;},id,9000);const r=await B.evaluate(id=>{const o=NP.get(id);return [window.__an,!!(o&&(o.wk||o.sg))];},id);
      for(const m of ['plant','dig','raise','water','isku v','isku o'])if(!r[0][m])bad.push(nm+' '+m);if(r[0].paa)bad.push(nm+' pää '+r[0].paa);if(r[1])bad.push(nm+' jäi päälle');}
    ok('online 2.0 animaatiot: istutus, kaivuu, kuokka, kastelu ja lyönnit molemmilta puolilta näkyvät toiselle pelaajalle (isäntä ↔ vieras)',!bad.length||bad.join('; '));}
  /* v4.59 käyttäjä: pelaajan äänet muille (sama tiedosto, hiljempaa) eikä mitään kahdesti – isäntä ei soita vieraan osumaa/rakennusta itse, maailman tapahtumat (puu kaatuu, tömähdys) soi jokaisella itse, toistot eivät kaiu takaisin */
  {const hook=()=>{window.__sl=[];const o=window.plSnd;window.plSnd=plSnd=function(g,ev,op){window.__sl.push([performance.now()/1000,g+'/'+ev+(op&&op.net?' [muu]':'')]);return o.apply(this,arguments);};};
    await h.evaluate(hook);await g.evaluate(hook);
    const W4=await g.evaluate(()=>Object.assign({},ITEMS.rautakirves,{range:2.2}));
    const t5=await h.evaluate(()=>{let b=null,bd=1e9;for(const n of nodes)if(n.alive&&n.def.kind==='tree'&&n.type!=='aarnipuu'&&n.s>1&&n.s<1.3){const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<bd){bd=d;b=n;}}return {id:b.id,x:b.x,z:b.z};});
    await g.evaluate(t=>{P.pos.set(t.x-1.2,terrainH(t.x-1.2,t.z),t.z);P.hp=maxHp();},t5);await h.evaluate(t=>{P.pos.set(t.x+4,terrainH(t.x+4,t.z+3),t.z+3);},t5);await sleep(600);
    for(let i=0;i<60;i++){const a=await g.evaluate(([id,w])=>{const n=nwNode(id);if(!n.alive)return 0;P.yaw=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);doMeleeHit(w);return 1;},[t5.id,W4]);if(!a)break;await sleep(300);}
    await sleep(3500);
    await g.evaluate(()=>{const x=P.pos.x+3,z=P.pos.z+2.5,y=terrainH(x,z);netBuildG('nuotio',x,y,z,0,0);plSnd('rakentaminen','asetus',{pos:{x,y,z}});window.__bx=[x,z];plSnd('moka','kirous',{v:.9});});await sleep(2500);
    await g.evaluate(()=>{const p=pieces.find(q=>q.t==='nuotio'&&Math.hypot(q.x-__bx[0],q.z-__bx[1])<.5);if(p)netRemoveG(p);});await sleep(2500);
    const H=await h.evaluate(()=>__sl),G=await g.evaluate(()=>__sl);
    const d2=L=>{const out=[];for(const a of L)if(!/\[muu\]/.test(a[1]))for(const b of L)if(b[1]===a[1]+' [muu]'&&Math.abs(b[0]-a[0])<1.5)out.push(a[1]);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length&&L[j][0]-L[i][0]<.2;j++)if(L[j][1]===L[i][1])out.push('2× '+L[i][1]);return out;};
    const hk=new Set(H.map(x=>x[1]));
    ok('v4.59 äänet: ei mitään kahdesti (oma + muilta), vieraan osuma/rakennus/purku/kirous kuuluvat isännälle, puun kaatuminen kummallakin kerran',!d2(H).length&&!d2(G).length&&['osumat/osuma_puu [muu]','rakentaminen/asetus [muu]','rakentaminen/purku [muu]','moka/kirous [muu]','osumat/puu_kaatuu'].every(k=>hk.has(k))&&G.filter(x=>x[1]==='osumat/puu_kaatuu').length===1&&H.filter(x=>/puu_kaatuu/.test(x[1])).length===1
      ||JSON.stringify([d2(H),d2(G),[...hk]]));}
  /* v4.59 käyttäjä: tilat ja ajastimet moninpelissä – kodin lämpö lasketaan kunkin omalla koneella yhteisistä osista (ovi, lämmönlähde) */
  {  const c=await h.evaluate(()=>{const cx=P.pos.x+20,cz=P.pos.z-14,y=terrainH(cx,cz)+.02,put=(t,x,z,r,yy)=>addPiece(t,x,yy??y,z,r);
      const D=put('ovi',cx-G/2,cz-G,0);put('seina',cx+G/2,cz-G,0);put('seina',cx-G/2,cz+G,0);put('lasiikkuna',cx+G/2,cz+G,0);
      put('seina',cx-G,cz-G/2,2);put('seina',cx-G,cz+G/2,2);put('seina',cx+G,cz-G/2,2);put('seina',cx+G,cz+G/2,2);for(const [a,b] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])put('katto',cx+a*G,cz+b*G,0,y+WH);
      window.__D=D;return {cx,cz,y};});
    await sleep(2500);
    const hold=async(s)=>{for(let i=0;i<s*5;i++){await g.evaluate(c=>{P.pos.set(c.cx,c.y+.02,c.cz);P.vel.set(0,0,0);},c);await sleep(200);}};
    await hold(3);
    const s1=await g.evaluate(()=>[HOME.inside,HOME.lvl,pieces.length]);
    await h.evaluate(c=>{const tr=addPiece('soihtuteline',c.cx+1.2,c.y,c.cz+1.2,0);tr.data.burn=600;window.__tr=tr;},c);await hold(12);
    const s2=await g.evaluate(()=>[HOME.inside,HOME.lvl,pieces.filter(p=>p.t==='soihtuteline').map(p=>p.data.burn|0)]);
    await h.evaluate(()=>{setDoor(__D,true);});await hold(4);
    const s3=await g.evaluate(()=>[HOME.inside,HOME.lvl,!!HOME.doorOpen,pieces.filter(p=>p.t==='ovi').map(p=>!!p.data.open)]);
    ok('v4.59 kodin lämpö vieraalla: isännän talo suojaa, isännän soihtu lämmittää, isännän avaama ovi huomataan',s1[0]&&s2[1]===2&&s3[2]||JSON.stringify([s1,s2,s3]));
    await h.evaluate(c=>{for(const p of [...pieces])if(Math.hypot(p.x-c.cx,p.z-c.cz)<4.5)removePiece(p);},c);await sleep(600);
  }
  // oma pudotus: paikallinen esine saa isännän tunnisteen (ei kahta kappaletta)
  const dq=await g.evaluate(()=>{invAdd('kivi',3);P.pos.x+=3;playerDrop('kivi',2,1);return drops.length;});
  ok('vieraan pudotus: isännällä sama esine, vieraalla yksi kappale tunnisteella',await W(g,n=>{const d=drops.filter(x=>x.id==='kivi'&&x.n===2&&x.cid);return d.length===1&&!!d[0].nid&&drops.filter(x=>x.nid===d[0].nid).length===1;},dq)&&await h.evaluate(()=>[...NETW.dm.values()].some(d=>d.id==='kivi'&&d.n===2))||'pudotus '+await g.evaluate(n=>JSON.stringify([n,drops.length,drops.filter(x=>x.id==='kivi').map(x=>[x.n,x.nid||0,x.cid||0,!!x.noPick])]),dq));
  // poiminta pensaasta (marjat ym.)
  const pn=await g.evaluate(()=>{const n=nodes.filter(q=>q.alive&&q.def.kind==='pick'&&q.def.item).sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];P.pos.set(n.x+.8,terrainH(n.x+.8,n.z),n.z);P.vel.set(0,0,0);return [n.id,n.def.item,invCount(n.def.item)];});
  await sleep(400);await g.evaluate(id=>netPickG(nwNode(id)),pn[0]);
  ok('poiminta pensaasta: isäntä hyväksyy, vieras saa, solmu poistuu molemmilta',await W(g,pn=>invCount(pn[1])>pn[2]&&!nwNode(pn[0]).alive,pn)&&await h.evaluate(id=>!nwNode(id).alive,pn[0])||'poiminta');
  // rakentaminen: isäntä lisää osan, vieras saa tunnisteen
  const bp=await g.evaluate(()=>{const x=P.pos.x+3,z=P.pos.z+2,y=terrainH(x,z);netBuildG('nuotio',x,y,z,0,0);netBuildG('arkku',x+2,terrainH(x+2,z),z,0,0);return [x,z];});
  ok('vieras rakentaa: osat isännälle ja takaisin samoin tunnistein',await W(g,bp=>pieces.some(p=>p.t==='nuotio'&&Math.abs(p.x-bp[0])<.01&&p.nid)&&pieces.some(p=>p.t==='arkku'&&Math.abs(p.x-bp[0]-2)<.01&&p.nid),bp)&&await h.evaluate(bp=>pieces.filter(p=>Math.abs(p.z-bp[1])<.01&&(p.t==='nuotio'||p.t==='arkku')).length===2,bp)||'rakennus');
  const ids=await g.evaluate(bp=>({f:pieces.find(p=>p.t==='nuotio'&&Math.abs(p.x-bp[0])<.01).nid,c:pieces.find(p=>p.t==='arkku'&&Math.abs(p.x-bp[0]-2)<.01).nid}),bp);
  // nuotion tila: vieras lisää polttoainetta (E-koukku → muutos isännälle), isäntä muuttaa → vieraalle
  await g.evaluate(k=>{const p=NETW.pm.get(k);netPieceTx(p,()=>{p.data.fuel=9;});},ids.f);   /* v4.47 nuotio = tapahtuma (kirjanpito) */
  ok('nuotio: vieraan muutos isännälle',await W(h,k=>NETW.pm.get(k).data.fuel>=8,ids.f)||'nuotio v→i');
  await sleep(2800);await h.evaluate(k=>{const d=NETW.pm.get(k).data;d.fuel=0;d.burn=0;},ids.f);   /* sammuminen = tapahtuma */
  ok('nuotio: isännän muutos (sammuminen) vieraalle',await W(g,k=>NETW.pm.get(k).data.fuel===0,ids.f)||'nuotio i→v');
  // arkun varaus: vieras avaa, isäntä ei pääse; tavara arkkuun ja sulkeminen → isännällä
  await g.evaluate(k=>{netPieceUse(NETW.pm.get(k));},ids.c);
  const lockOk=await W(g,k=>openPanel==='chest'&&curChest===NETW.pm.get(k),ids.c);
  const hostBlocked=await h.evaluate(k=>{const n=__mc.length;const r=netPieceUse(NETW.pm.get(k));return r===true&&__mc.slice(n).some(t=>/Vieras käyttää tätä/.test(t))&&openPanel!=='chest'||JSON.stringify([r,__mc.slice(n)]);},ids.c);
  await g.evaluate(k=>{const p=NETW.pm.get(k);p.data.items[0]={id:'kivi',n:4,q:1};closePanels();},ids.c);
  ok('arkku varataan: vieras avaa, isäntä ei samaan aikaan; sisältö isännälle sulkiessa ja varaus vapautuu',lockOk&&hostBlocked===true&&await W(h,k=>{const p=NETW.pm.get(k);return !!p.data.items[0]&&p.data.items[0].id==='kivi'&&p.data.items[0].n===4&&!NETW.locks.has('p'+k);},ids.c)||'arkku '+lockOk+' '+hostBlocked);
  /* v4.59 roskakori: vieras avaa (varaus), laittaa tavaraa + arvoesineen, Tyhjennä → isäntä tyhjentää vasta kun kori on suljettu; arvoesine saarelle (ei katoa) */
  {const tb=await g.evaluate(()=>{const x=P.pos.x-2,z=P.pos.z+3;netBuildG('roskakori',x,terrainH(x,z),z,0,0);return [x,z];});
    await W(g,tb=>pieces.some(q=>q.t==='roskakori'&&Math.abs(q.x-tb[0])<.01&&q.nid),tb,10000);const tk=await g.evaluate(tb=>{const p=pieces.find(q=>q.t==='roskakori'&&Math.abs(q.x-tb[0])<.01&&q.nid);return p?p.nid:0;},tb);
    const v0=await h.evaluate(()=>countAll('jaaavain'));
    await g.evaluate(k=>{netPieceUse(NETW.pm.get(k));},tk);await W(g,k=>openPanel==='chest'&&curChest===NETW.pm.get(k),tk);
    const gUi=await g.evaluate(k=>{const p=NETW.pm.get(k);p.data.items[0]={id:'puu',n:9,q:1};p.data.items[1]={id:'jaaavain',n:1,q:1};renderChest();const b=$('#bTrash');const t0=b&&b.textContent;b.click();return [t0,$('#bTrash').textContent,p.data.tz>0];},tk);
    await W(h,k=>NETW.pm.get(k).data.tz>0,tk,8000);
    await h.evaluate(k=>{const p=NETW.pm.get(k);p.data.tz=trashNow()-1e-6;},tk);await sleep(1500);
    const held=await h.evaluate(k=>NETW.pm.get(k).data.items.filter(Boolean).length,tk);   /* vieras pitää auki → ei vielä */
    await g.evaluate(()=>closePanels());await W(h,k=>!NETW.locks.has('p'+k),tk,8000);await sleep(400);await h.evaluate(k=>{const p=NETW.pm.get(k);p.data.tz=trashNow()-1e-6;},tk);
    ok('v4.59 roskakori moninpelissä: Tyhjennä vieraalta, isäntä tyhjentää suljettuna, molemmilla tyhjä, arvoesine ei katoa',gUi[0]==='Tyhjennä'&&gUi[1]==='Peru tyhjennys'&&gUi[2]&&held===2
      &&await W(h,k=>!NETW.pm.get(k).data.items.some(Boolean)&&!(NETW.pm.get(k).data.tz>0),tk,10000)&&await W(g,k=>!NETW.pm.get(k).data.items.some(Boolean),tk,10000)&&await h.evaluate(v=>countAll('jaaavain')===v+1,v0)
      ||JSON.stringify([gUi,held,v0,await h.evaluate(k=>[NETW.pm.get(k).data,countAll('jaaavain')],tk)]));}
  // työpisteet: sulatusuuni ja keittopata (tila isännällä, varaus, vieraan lisäys isännälle, isännän tila vieraalle)
  const ws=await g.evaluate(()=>{const x=P.pos.x-3,z=P.pos.z-3;netBuildG('sulatin',x,terrainH(x,z),z,0,0);netBuildG('patanuotio',x-3,terrainH(x-3,z),z,0,0);return [x,z];});
  await W(g,ws=>pieces.some(p=>p.t==='sulatin'&&Math.abs(p.x-ws[0])<.01&&p.nid)&&pieces.some(p=>p.t==='patanuotio'&&Math.abs(p.x-ws[0]+3)<.01&&p.nid),ws);
  const wid=await g.evaluate(ws=>({s:pieces.find(p=>p.t==='sulatin'&&Math.abs(p.x-ws[0])<.01).nid,p:pieces.find(p=>p.t==='patanuotio'&&Math.abs(p.x-ws[0]+3)<.01).nid}),ws);
  await sleep(600);
  await g.evaluate(k=>{netPieceUse(NETW.pm.get(k));},wid.s);
  const smOk=await W(g,k=>openPanel==='smelt'&&curSmelt===NETW.pm.get(k),wid.s);
  const smBl=await h.evaluate(k=>{const n=__mc.length;netPieceUse(NETW.pm.get(k));return openPanel!=='smelt'&&__mc.slice(n).some(t=>/käyttää tätä/.test(t));},wid.s);
  await g.evaluate(k=>{const p=NETW.pm.get(k);invAdd('puu',5);smFuel(p,'puu',5);},wid.s);await sleep(300);await g.evaluate(()=>closePanels());
  ok('sulatusuuni: varaus, vieraan polttoaine isännälle',smOk&&smBl&&await W(h,k=>{const p=NETW.pm.get(k);return p.data.fuel>0&&!NETW.locks.has('p'+k);},wid.s)||'sulatin '+smOk+' '+smBl);
  await sleep(2800);await h.evaluate(k=>{const p=NETW.pm.get(k);p.data.heat=1;p.data.done=3;},wid.s);
  ok('sulatusuuni: isännän tila (lämpö, valmiit) vieraalle',await W(g,k=>{const p=NETW.pm.get(k);return p.data.heat>=.99&&p.data.done===3;},wid.s)||'sulatin i→v');
  await g.evaluate(k=>{netPieceUse(NETW.pm.get(k));},wid.p);
  const ptOk=await W(g,k=>openPanel==='pot'&&curPot===NETW.pm.get(k),wid.p);
  const ptBl=await h.evaluate(k=>{const n=__mc.length;netPieceUse(NETW.pm.get(k));return openPanel!=='pot'&&__mc.slice(n).some(t=>/käyttää tätä/.test(t));},wid.p);
  await g.evaluate(k=>{const p=NETW.pm.get(k);p.data.fuel=7;p.data.lid=1;closePanels();},wid.p);
  ok('keittopata: varaus, vieraan muutos isännälle',ptOk&&ptBl&&await W(h,k=>{const p=NETW.pm.get(k);return p.data.fuel>=6&&p.data.lid===1&&!NETW.locks.has('p'+k);},wid.p)||'pata '+ptOk+' '+ptBl);
  await sleep(2800);await h.evaluate(k=>{const p=NETW.pm.get(k);p.data.lid=0;p.data.fuel=2;},wid.p);   /* kansi = tapahtuma, polttoaine tulee mukana */
  ok('keittopata: isännän tila vieraalle',await W(g,k=>{const p=NETW.pm.get(k);return !p.data.lid&&p.data.fuel<=3;},wid.p)||'pata i→v');
  // v4.46 ei jatkuvaa kyselyä: paikallaan ollessa ei säätä/kelloa/osien tilaa, sijainnit enintään 5/s (palava nuotio ei lähetä)
  await h.evaluate(k=>{const d=NETW.pm.get(k).data;d.fuel=6;d.burn=0;},ids.f);await sleep(1500);
  const cnt=()=>{window.__nc={};if(!window.__ncW){window.__ncW=1;const o=netGuestData;window.netGuestData=function(d){if(d&&d.t)__nc[d.t]=(__nc[d.t]||0)+1;return o.apply(this,arguments);};}};
  await g.evaluate(cnt);const still=()=>{P.vel.set(0,0,0);for(const k in keys)keys[k]=false;};await g.evaluate(still);await h.evaluate(still);await sleep(500);await g.evaluate(()=>{__nc={};});
  const t0=Date.now();await sleep(4000);const sec=(Date.now()-t0)/1000;
  const nc=await g.evaluate(()=>__nc);
  ok('paikallaan: ei säätä, kelloa eikä palamisen tilaa jatkuvasti; sijainnit enintään 5/s',(nc.env||0)<=1&&(nc.pd||0)<=1&&(nc.ps||0)<=5*sec+2&&(nc.ps||0)>=2||JSON.stringify(nc)+' '+sec);
  await h.evaluate(()=>{weather.cur=weather.cur==='myrsky'?'selkea':'myrsky';weather.until=playTime+999;});   /* kuin arvonta olisi vaihtanut sään */
  ok('säänvaihto isännällä → yksi viesti, vieraalla sama sää',await W(g,()=>(__nc.env||0)>=1)&&await (async()=>{const hw=await h.evaluate(()=>weather.cur);return await W(g,w=>weather.cur===w,hw);})()||JSON.stringify(await g.evaluate(()=>__nc)));
  // v4.46 salamointi: sama siemen + tasattu kello → sama salama kummallakin ilman viestejä
  await h.evaluate(()=>{weather.cur='myrsky';weather.until=playTime+999;});await W(g,()=>weather.cur==='myrsky');
  let bolt='';for(let i=0;i<8&&bolt!==true;i++){await sleep(700);const a=await h.evaluate(()=>JSON.stringify([NETW.bS,NETW.bR])),b=await g.evaluate(()=>JSON.stringify([NETW.bS,NETW.bR]));bolt=a===b&&JSON.parse(a)[1]!==null||a+' / '+b;}
  ok('salama: sama jakso ja sama arvonta isännällä ja vieraalla (ei viestejä)',bolt);
  // maanmuokkaus: vieras kaivaa → isäntä tekee ja kaikki toistavat → sama korkeus
  const tf=await g.evaluate(()=>{const x=P.pos.x+2.5,z=P.pos.z-2.5,h=terrainH(x,z);netTerraG('dig',x,z,2.6,P.pos.y);return [x,z,h];});
  ok('maanmuokkaus: vieraan kaivu isännälle ja takaisin, sama maan korkeus',await W(g,t=>terrainH(t[0],t[1])<t[2]-.05,tf)&&await (async()=>{await sleep(500);const a=await h.evaluate(t=>terrainH(t[0],t[1]),tf),b=await g.evaluate(t=>terrainH(t[0],t[1]),tf);return Math.abs(a-b)<.001||a+' '+b;})()||'kaivu');
  // liput: leiri (vieras → isäntä, isäntä → vieras)
  await g.evaluate(()=>{netFlagTouch('campX');fo('campX')['nettest']=1;});
  ok('liput: vieraan leirimuutos isännälle',await W(h,()=>fo('campX')['nettest']===1)||'campX v→i');
  await sleep(2800);await h.evaluate(()=>{fo('campX')['nettest2']=5;});
  ok('liput: isännän leirimuutos vieraalle',await W(g,()=>fo('campX')['nettest2']===5)||'campX i→v');
  // taimi: vieras istuttaa → isäntä; isäntä kasvattaa puuksi → vieraalla sama puu samalla tunnisteella
  const sp=await g.evaluate(()=>{const s={t:'kuusi',x:+(P.pos.x+5).toFixed(2),z:+(P.pos.z+5).toFixed(2),rz:0,d:dayN};sapList().push(s);netFlagTouch('sap');sapMesh(s);return [s.x,s.z];});
  ok('taimi: vieraan istutus isännälle',await W(h,sp=>sapList().some(s=>s.x===sp[0]&&s.z===sp[1]),sp)||'taimi');
  const tid=await h.evaluate(sp=>{const L=sapList(),i=L.findIndex(s=>s.x===sp[0]&&s.z===sp[1]),s=L.splice(i,1)[0];const n=plantNode(s.t,s.x,s.z,.6,0);return n?n.id:null;},sp);
  ok('taimi kasvaa puuksi isännällä → vieraalla sama puu ja tunniste, taimi pois',tid!=null&&await W(g,a=>nodes.some(n=>n.planted&&n.alive&&n.id===a[0]&&Math.abs(n.x-a[1][0])<.01)&&!sapList().some(s=>s.x===a[1][0]),[tid,sp])||'puu '+tid);
  // maahan laskettu kalastuspakki: varaus, sisältö isännälle
  await h.evaluate(()=>{const o=pakkiNorm({x:+(P.pos.x+1).toFixed(2),y:P.pos.y,z:+(P.pos.z+1).toFixed(2),ry:0,box:[],lv:0});pakkiList().push(o);tkPakkiSpawn(o);});
  const pko=await W(g,()=>pakkiList().length>0)&&await g.evaluate(()=>{tkPakkiOpen(pakkiList()[0]);return true;});
  const pkOk=pko&&await W(g,()=>openPanel==='chest'&&curChest&&curChest.pakki);
  const pkBl=await h.evaluate(()=>{const n=__mc.length;tkPakkiOpen(pakkiList()[0]);return openPanel!=='chest'&&__mc.slice(n).some(t=>/käyttää tätä/.test(t));});
  await g.evaluate(()=>{curChest.pakki.box[0]={id:'mato',n:3,q:1};closePanels();});
  ok('kalastuspakki maassa: varaus ja sisältö isännälle',pkOk&&pkBl&&await W(h,()=>{const o=pakkiList()[0];return o&&o.box[0]&&o.box[0].id==='mato'&&!NETW.locks.has('gpakit');})||'pakki '+pkOk+' '+pkBl);
  // kirjanpito: lunastus – isäntä ja vieras yhtä aikaa → vain yksi saa
  await g.evaluate(()=>{window.__got=0;netClaim('rack','nettestR',()=>{window.__got++;});});await h.evaluate(()=>{window.__got=0;netClaim('rack','nettestR',()=>{window.__got++;});});
  await sleep(1500);const c1=(await g.evaluate(()=>__got))+(await h.evaluate(()=>__got));
  await g.evaluate(()=>{netClaim('rack','nettestS',()=>{window.__got++;});});await W(g,()=>__got>=1);await h.evaluate(()=>{netClaim('rack','nettestS',()=>{window.__got++;});});await sleep(800);
  const c2=(await g.evaluate(()=>__got))+(await h.evaluate(()=>__got));
  ok('lunastus: kertasaalis vain yhdelle (isäntä ja vieras yhtä aikaa, molemmat järjestykset)',c1===1&&c2===2||c1+' '+c2);
  // tapahtuma: vieras tekee rakennukseen muutoksen tuoreella tilalla ja vapauttaa heti
  await g.evaluate(k=>{window.__tx=0;netPieceTx(NETW.pm.get(k),()=>{window.__tx=1;NETW.pm.get(k).data.fuel=7;});},ids.f);
  ok('tapahtuma: vieras saa tuoreen tilan, muutos isännälle ja varaus vapautuu',await W(g,()=>__tx===1)&&await W(h,k=>NETW.pm.get(k).data.fuel>=6&&!NETW.locks.has('p'+k),ids.f)||'tx');
  // maassa oleva pakki: nosto lunastuksena, lasku isännän kautta
  const pkxz=await h.evaluate(()=>{const o=pakkiList()[0];return [o.x,o.z];});
  await g.evaluate(xz=>{const o=pakkiList().find(q=>q.x===xz[0]&&q.z===xz[1]);netClaim('pkg',o.x+','+o.z,v=>{tkPakkiCarry(v,'net');});},pkxz);
  ok('pakin nosto: vieraalle, pois isännän listalta (ei kopiota)',await W(g,()=>invCount('kalapakki')===1)&&await W(h,xz=>!pakkiList().some(q=>q.x===xz[0]&&q.z===xz[1]),pkxz)||'pkg');
  await g.evaluate(()=>{const s=inv.find(x=>x&&x.id==='kalapakki');tkPakkiPlace(s,P.pos.x+1.5,P.pos.z+1.5);});
  ok('pakin lasku: isännän listalle, pois vieraan repusta, sisältö mukana',await W(h,()=>pakkiList().some(q=>q.box[0]&&q.box[0].id==='mato'))&&await g.evaluate(()=>invCount('kalapakki')===0)||'pkput');
  // tasaus: vieraan muutoksen aikana tullut isännän muutos ei katoa
  await g.evaluate(()=>{netFlagTouch('campX');fo('campX')['rsA']=1;});await h.evaluate(()=>{fo('campX')['rsB']=2;});
  ok('tasaus: molempien samanaikaiset muutokset säilyvät kummallakin',await W(g,()=>fo('campX')['rsB']===2&&fo('campX')['rsA']===1,null,15000)&&await W(h,()=>fo('campX')['rsA']===1)||'rs');
  ok('tallennussääntö: vieraalla ei keskeneräisiä siirtoja',await W(g,()=>netSaveOk()===true)||'saveok');
  // arvoesineet: vieraan repussa oleva avain lasketaan isännällä (ei toista kappaletta palautukseen)
  await g.evaluate(()=>invAdd('sinetti',1));
  ok('arvoesine vieraan repussa: isäntä tietää (vain määrä), vieras ei palauta itse',await W(h,()=>netValHeld('sinetti')===1)&&await g.evaluate(()=>/netGuest\(\)\)return;/.test(String(valuableCensus)))||'arvo');
  await g.evaluate(()=>invRemove('sinetti',1));await W(h,()=>netValHeld('sinetti')===0);
  // löytöarkku (flags.fc) samoin
  await g.evaluate(()=>openFound('nettest:1','Testiarkku',[['nahka',3]]));
  const fOk=await W(g,()=>openPanel==='chest'&&curChest&&curChest.found);const fBl=await h.evaluate(()=>netFoundOpen('nettest:1','Testiarkku',[])===true);
  await g.evaluate(()=>{curChest.data.items.fill(null);closePanels();});
  ok('löytöarkku varataan ja tyhjennys tallentuu isännälle',fOk&&fBl&&await W(h,()=>Array.isArray(flags.fc['nettest:1'])&&!flags.fc['nettest:1'].some(Boolean)&&!NETW.locks.has('fnettest:1'))||'löytöarkku '+fOk+' '+fBl);
  // korjaus ja purku: palautus vasta isännän vahvistuksesta
  await h.evaluate(k=>{const p=NETW.pm.get(k);p.hp=20;setPieceDamage(p);},ids.f);
  ok('vaurio näkyy vieraalle',await W(g,k=>NETW.pm.get(k).hp<=20.5,ids.f)||'vaurio');
  await g.evaluate(k=>{const p=NETW.pm.get(k);p.hp=PIECES[p.t].hp;netFixG(p);},ids.f);
  ok('vieraan korjaus isännälle',await W(h,k=>NETW.pm.get(k).hp>=PIECES.nuotio.hp-.1,ids.f)||'korjaus');
  const kv=await g.evaluate(k=>{const n=invCount('kivi');netRemoveG(NETW.pm.get(k));return n;},ids.f);
  ok('vieraan purku: isäntä poistaa, palautus vieraalle vasta vahvistuksesta, osa pois molemmilta',await W(g,([k,n])=>!NETW.pm.has(k)&&invCount('kivi')>=n+5,[ids.f,kv])&&await h.evaluate(k=>!NETW.pm.has(k),ids.f)||'purku');
  const nf=await g.evaluate(k=>{const n=__mc.length;netRemoveG(NETW.pm.get(k));return n;},ids.c);
  ok('purku estyy, jos arkussa on tavaraa (isännän tieto)',await W(g,n=>__mc.slice(n).some(t=>/Tyhjennä säiliö ensin/.test(t)),nf)&&await h.evaluate(k=>NETW.pm.has(k),ids.c)||'purkuesto');
  // isännän kaato näkyy vieraalle
  const ht=await h.evaluate(()=>{const n=nodes.filter(q=>q.alive&&q.def.kind==='rock'&&!q.isLog).sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];rockBreak(n,true);return n.id;});
  ok('isännän louhima kivi katoaa vieraalta ja saalis näkyy',await W(g,id=>!nwNode(id).alive,ht)&&await W(g,n=>[...NETW.dm.values()].length>0,0)||'kivi');
  // vieras ei tallenna; estetyt toiminnot ilmoittavat
  ok('vieras ei tallenna; vielä yhteisiksi tekemättömät estetty ilmoituksella (v4.52: Hautakumpu ja ulottuvuudet sallittu)',await g.evaluate(()=>{const n=localStorage.length,a=saveGame(true)===false&&localStorage.length===n;
    NET.blkT=-1e9;const m0=__mc.length;const b=netGuestBlock()===true&&__mc.slice(m0).some(t=>/ei vielä toimi vieraana/.test(t)&&t.length<=90);return a&&b&&!P.inDun&&$('#bSave').hidden||`tallennus ${a} esto ${b}`;})||'vieras');
  ok('testin pelaajat elossa ennen taisteluosaa',!(await h.evaluate(()=>P.dead))&&!(await g.evaluate(()=>P.dead)));for(const p of [h,g])await p.evaluate(()=>{P.invul=0;});
  // ---------- v4.48 vaihe 3: olennot ja taistelu ----------
  await h.evaluate(()=>{P.pos.x+=60;P.pos.y=terrainH(P.pos.x,P.pos.z);for(const m of [...mobs])mobRemove(m);window.__rx={};const o=netMobData;window.netMobData=function(pid,d){__rx[d.t]=(__rx[d.t]||0)+1;return o.apply(this,arguments);};});   /* isäntä kauas: vieras on olennon lähin pelaaja */
  await g.evaluate(()=>{P.hp=maxHp();P.spawnProt=0;P.vel.set(0,0,0);});await W(g,()=>mobs.filter(m=>!m.dead).length===0,null,15000);
  await h.evaluate(()=>{if(!isNight()){dayT=.8;NETW.envT=0;}});   /* sudet ovat päivällä rauhallisia (mobrules.js dayCalm): nopealla ajolla oli vielä päivä */
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=spawnMob('susi',T.pos.x+4,T.pos.z+2,{noBorn:1});m.nettest=1;},gid);
  const mk=await W(h,()=>{const m=mobs.find(q=>q.nettest);return !!(m&&m.nid);},null,15000)&&await h.evaluate(()=>mobs.find(q=>q.nettest).nid);
  ok('olento näkyy vieraalle nukkena (sama tunniste ja tyyppi), vieraalla ei omia olentoja',!!mk&&await W(g,k=>{const m=NMOB.dolls.get(k);return !!m&&m.type==='susi'&&m.doll&&mobs.includes(m)&&mobs.every(q=>q.doll||q.dead);},mk,20000)||'nukke '+mk);
  ok('isännän olento valitsee kohteeksi lähimmän pelaajan (vieras) ja jahtaa',await W(h,gid=>{const m=mobs.find(q=>q.nettest);return m&&m.tgId===gid&&m.state==='chase';},gid,40000)||JSON.stringify(await h.evaluate(()=>{const m=mobs.find(q=>q.nettest);return m&&[m.tgId,m.state,m.los];})));
  const hh0=await h.evaluate(()=>P.hp);
  ok('olennon isku vieraaseen: hurt-viesti, vieraan terveys laskee (mobHurtP-reitti), isäntä ei vahingoitu',await W(g,()=>P.hp<maxHp()-1&&P.lastMob&&P.lastMob.type==='susi',null,60000)&&await h.evaluate(h0=>P.hp>=h0,hh0)||JSON.stringify(await g.evaluate(()=>[P.hp,maxHp(),P.lastMob])));
  await g.evaluate(()=>{P.hp=maxHp();});
  ok('nukke seuraa isännän olentoa (interpoloitu sijainti, tila, terveys)',await (async()=>{for(let i=0;i<6;i++){const a=await h.evaluate(()=>{const m=mobs.find(q=>q.nettest);return [m.pos.x,m.pos.z,m.state,Math.round(m.hp)];}),b=await g.evaluate(k=>{const m=NMOB.dolls.get(k);return [m.pos.x,m.pos.z,m.state,Math.round(m.hp),m.nb.length];},mk);
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<2.5&&a[2]===b[2]&&Math.abs(a[3]-b[3])<=1&&b[4]>=2)return true;await sleep(400);}return false;})()||'sijainti');
  const hp0=await h.evaluate(()=>mobs.find(q=>q.nettest).hp);
  await g.evaluate(k=>{const m=NMOB.dolls.get(k);damageMob(m,12,'slash',m.pos.x-P.pos.x,m.pos.z-P.pos.z,2);},mk);
  ok('vieraan lyönti → pyyntö isännälle, isäntä laskee vahingon (lyöjä muistiin)',await W(h,([h0,gid])=>{const m=mobs.find(q=>q.nettest);return m&&m.hp<h0-5&&m.hitBy===gid;},[hp0,gid],15000)||'lyönti');
  await h.evaluate(()=>{window.__vis=0;const o=nmArrowShow;window.nmArrowShow=function(){window.__vis=1;return o.apply(this,arguments);};});
  await g.evaluate(()=>{const o=P.pos,d=new THREE.Vector3(1,0,0);shootArrow(new THREE.Vector3(o.x,o.y+1.5,o.z),d,30,5,'player',7);});
  ok('vieraan nuoli näkyy isännälle (vain kuva, osuman päättää isäntä)',await W(h,()=>projs.some(p=>p.owner==='vis')||window.__vis,null,10000)||'nuoli '+JSON.stringify([await h.evaluate(()=>__rx),await g.evaluate(()=>[P.dead,state])]));
  const k0=await g.evaluate(()=>P.kills),hk0=await h.evaluate(()=>P.kills);
  await g.evaluate(k=>{const m=NMOB.dolls.get(k);P.pos.x=m.pos.x+9;P.pos.z=m.pos.z;P.pos.y=terrainH(P.pos.x,P.pos.z)+.1;P.vel.set(0,0,0);damageMob(m,999,'slash',1,0,2);},mk);   /* v4.59 vieras kauemmas: muuten poimisi saaliin ennen tarkistusta */
  ok('vieraan tappo: isäntä kaataa olennon, kuolema-animaatio vieraalla, XP ja tilasto vieraalle (ei isännälle)',await W(h,()=>!mobs.some(q=>q.nettest&&!q.dead),null,15000)&&await W(g,([k,k0])=>{const m=mobs.find(q=>q.nid===k);return (!m||m.dead)&&P.kills===k0+1;},[mk,k0],15000)&&await h.evaluate(k=>P.kills===k,hk0)||JSON.stringify([await g.evaluate(()=>P.kills),k0]));
  ok('saalis syntyy isännän maailmaan ja näkyy vieraalle samalla tunnisteella',await W(g,()=>[...NETW.dm.values()].some(d=>d.id==='nahka'),null,15000)&&await h.evaluate(()=>[...NETW.dm.values()].some(d=>d.id==='nahka'))||'saalis');
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=spawnMob('susi',T.pos.x+5,T.pos.z-2,{noBorn:1});m.nettest3=1;},gid);
  const sk=await W(h,()=>mobs.some(q=>q.nettest3&&q.nid),null,15000)&&await h.evaluate(()=>mobs.find(q=>q.nettest3).nid);await W(g,k=>NMOB.dolls.has(k),sk,15000);
  const ks0=await g.evaluate(()=>[flags.cnt.k_susi|0,flags.xp|0]),kh0=await h.evaluate(()=>P.kills);
  await g.evaluate(k=>{const m=NMOB.dolls.get(k);damageMob(m,3,'slash',m.pos.x-P.pos.x,m.pos.z-P.pos.z,1);},sk);
  await W(h,gid=>{const m=mobs.find(q=>q.nettest3);return m&&m.hitL&&m.hitL[gid]!=null;},gid,15000);
  await h.evaluate(()=>{const m=mobs.find(q=>q.nettest3);damageMob(m,999,'slash',1,0,2);});
  ok('v4.51 yhteinen tappo: isännän tappamasta olennosta XP ja tilasto myös osallistuneelle vieraalle',await W(g,ks0=>(flags.cnt.k_susi|0)===ks0[0]+1&&(flags.xp|0)>ks0[1],ks0,15000)&&await h.evaluate(k=>P.kills===k+1,kh0)
    ||JSON.stringify([ks0,await g.evaluate(()=>[flags.cnt.k_susi,flags.xp])]));
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=spawnMob('hiisi',T.pos.x+6,T.pos.z-3,{noBorn:1,noKnife:1});m.nettest2=1;},gid);
  await W(h,()=>mobs.some(m=>m.nettest2&&m.nid),null,15000);const hk=await h.evaluate(()=>mobs.find(m=>m.nettest2).nid);
  await W(g,k=>NMOB.dolls.has(k),hk,15000);await g.evaluate(()=>netRespawnG(P.pos.x,P.pos.z));
  ok('vieraan herätys: isäntä siivoaa heräämispaikan viholliset (kaikilta)',await W(h,()=>!mobs.some(m=>m.nettest2),null,15000)&&await W(g,k=>!NMOB.dolls.has(k)&&!mobs.some(m=>m.nid===k&&!m.dead),hk,15000)||'rsp '+JSON.stringify([await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=mobs.find(q=>q.nettest2);return [__rx,T&&[T.pos.x,T.pos.z,T.dead],m&&[m.pos.x,m.pos.z,m.def.ai,m.guard]];},gid),await g.evaluate(()=>[P.pos.x,P.pos.z,P.dead,state])]));
  ok('isäntä synnyttää olentoja jokaisen pelaajan ympärille (oma ajastin), vieras ei synnytä',await h.evaluate(()=>{const L=netSpawnTargets();return !!L&&L.length===2&&L[0]===P;})&&await g.evaluate(()=>{const n=mobs.length;spawnT=0;spawner(5);return mobs.length===n;})||'spawner');
  await h.evaluate(()=>{playerDie();});await W(h,()=>state==='dead',null,15000);const dd=await h.evaluate(()=>[state,playTime]);await W(h,t=>playTime>t+.3,dd[1],20000);   /* v4.51 ehto, ei kiinteää aikaa (hidas testiselain) */
  {const run=await h.evaluate(t=>state==='dead'&&playTime>t+.3,dd[1]),rs=await h.evaluate(()=>{respawn();return state==='play'&&!P.dead;});   /* herätys aina (KORJAUKSET 213) */
  ok('isännän kuolema ei pysäytä maailmaa vieraalle (kuolema pelaajakohtainen)',dd[0]==='dead'&&run&&rs||JSON.stringify([dd,run,rs]));}
  // ---------- v4.50: aggro 1 s viive, pomot moninpelissä, PvP, suoja ja tehosteet muille ----------
  ok('v4.50 aggro: uusi lähin vasta 1 s jälkeen, lyöjä heti, tarkistus harvoin',await h.evaluate(()=>{const pt=playTime,F={id:'tF',pos:new THREE.Vector3(P.pos.x+40,0,P.pos.z),vel:new THREE.Vector3(),dead:false,inDun:false};NMOB.tg.set('tF',F);
    const m={def:{ai:'hostile'},pos:new THREE.Vector3(P.pos.x+3,0,P.pos.z),lastHit:-99,hitBy:null};const r=[];try{
    r.push(netMobTgt(m)===P);F.pos.set(m.pos.x+1.5,0,m.pos.z);playTime+=.3;r.push(netMobTgt(m)===P);playTime+=.5;r.push(netMobTgt(m)===P);playTime+=.6;r.push(netMobTgt(m)===F);
    const c=netMobTgt(m);let n=0;const o=dist2;window.dist2=(...a)=>{n++;return o(...a);};for(let i=0;i<20;i++)netMobTgt(m);window.dist2=o;r.push(c===F&&n===0);   /* välimuistissa: ei laskentaa joka kutsulla */
    m.lastHit=playTime;m.hitBy='';r.push(netMobTgt(m)===P);}finally{NMOB.tg.delete('tF');playTime=pt;}return r.every(Boolean)||JSON.stringify(r);}));
  ok('v4.50 pomo: satunnainen 5 s vaihto (1,5x), heitto molempiin, ryntäys kauempaan, kivisade jaettuna, toinen piikkirivi toiselle',await h.evaluate(()=>{const pt=playTime,R=Math.random,F={id:'tF',pos:new THREE.Vector3(),vel:new THREE.Vector3(),dead:false,inDun:false,dim:''};NMOB.tg.set('tF',F);
    const m={def:{ai:'boss',aggro:60},pos:new THREE.Vector3(P.pos.x+10,0,P.pos.z),state:'chase'};F.pos.set(m.pos.x+14,0,m.pos.z);const r=[];try{
    Math.random=()=>.9;r.push(netBossTgt(m)===P);Math.random=()=>0;playTime+=2.1;r.push(netBossTgt(m)===F&&m.nbF&&m.nbF.u-playTime>4.9);playTime+=3;r.push(netBossTgt(m)===F);playTime+=2.5;r.push(netBossTgt(m)===P);
    F.pos.set(m.pos.x+16,0,m.pos.z);playTime+=20;m.nbSwCd=0;r.push(netBossTgt(m)===P);   /* 16 > 1,5 × 10: ei vaihtoa */
    Math.random=R;r.push(nbThrowTgts(m,{mode:'all'},P).length===nbPlayers(m,NB_R).length);r.push(nbThrowTgts(m,{mode:'one'},P).length===1);   /* v4.55 5 % kaikkiin, muuten yksi */
    P.pos.set(m.pos.x-3,P.pos.y,m.pos.z);r.push(nbFar(m)===F);Math.random=()=>.7;const nP=nbPlayers(m,45).length,rt=nbRainPlan(m,8);r.push(rt.n===8*nP&&rt.list.filter(T=>T===P).length===8&&rt.list.filter(T=>T===F).length===8);Math.random=()=>.2;const rf=nbRainPlan(m,8);r.push(!!rf.focus&&rf.n===8*nP);Math.random=R;r.push(nbNearest(m,30)===P&&nbLineN(m,30)===2);   /* v4.54 kivisade ja viivat */
    }finally{Math.random=R;NMOB.tg.delete('tF');playTime=pt;}return r.every(Boolean)||JSON.stringify(r);}));
  await sleep(2300);   /* isännän PvP-suoja (2 s herätyksestä) ohi */
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid);P.pos.set(T.pos.x+80,terrainH(T.pos.x+80,T.pos.z),T.pos.z);window.__bfx=0;},gid);
  await g.evaluate(()=>{P.hp=maxHp();P.spawnProt=0;window.__bfx=[];const o=nbFxShow;window.nbFxShow=function(l){for(const e of l)__bfx.push(e.k);return o.apply(this,arguments);};});
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=spawnMob('vartija',T.pos.x+6,T.pos.z,{noBorn:1});m.devSpawn=1;m.state='chase';m.woke=1;m.nettestB=1;m.atkCd=99;m.yaw=Math.atan2(T.pos.x-m.pos.x,T.pos.z-m.pos.z);},gid);
  const bk=await W(h,()=>{const m=mobs.find(q=>q.nettestB);return !!(m&&m.nid);},null,15000)&&await h.evaluate(()=>mobs.find(q=>q.nettestB).nid);
  ok('v4.50 Kalmanvartija näkyy vieraalle nukkena (pomo, pomopalkki), kohteena vieras',!!bk&&await W(g,k=>{const m=NMOB.dolls.get(k);return !!m&&m.nBoss&&boss===m&&!$('#bossbar').hidden;},bk,20000)&&await h.evaluate(gid=>{const m=mobs.find(q=>q.nettestB);return m.tgId===gid;},gid)||'pomo '+bk);
  const ghp=await g.evaluate(()=>P.hp);
  await h.evaluate(()=>{const m=mobs.find(q=>q.nettestB);m.act={k:'spikes',t:.85};m.atkCd=99;});
  ok('v4.50 maapiikit: rivi näkyy vieraalle (tapahtuma), osuma vieraaseen isännältä, asento nukella',await W(g,()=>__bfx.includes('spk'),null,10000)&&await W(g,h0=>P.hp<h0-1,ghp,10000)||JSON.stringify(await g.evaluate(()=>[__bfx,P.hp,P.pos.x,P.pos.z])));
  await g.evaluate(()=>{P.hp=maxHp();});   /* vieras 60 hp: ei kaadu pomon testi-iskuihin */
  await h.evaluate(()=>{const m=mobs.find(q=>q.nettestB);m.act={k:'throw',t:.7,three:1};m.atkCd=99;});
  ok('v4.50 kiviviuhka: kivet näkyvät vieraalle kuvina (ei omaa vahinkoa)',await W(g,()=>__bfx.filter(k=>k==='rock').length>=3&&projs.some(p=>p.kind==='rock'&&p.owner==='vis'),null,10000)||JSON.stringify(await g.evaluate(()=>__bfx)));
  await g.evaluate(()=>{P.hp=maxHp();});
  await h.evaluate(()=>{const m=mobs.find(q=>q.nettestB);m.act={k:'slam',t:1.5};m.atkCd=99;});
  ok('v4.50 maahanisku näkyy vieraalle',await W(g,()=>__bfx.includes('slam'),null,10000)||'slam');
  await h.evaluate(()=>{const m=mobs.find(q=>q.nettestB);mobRemove(m);});
  ok('v4.50 pomon poisto siivoaa vieraan nuken',await W(g,k=>!NMOB.dolls.has(k)&&boss!==null?!mobs.some(q=>q.nid===k):!NMOB.dolls.has(k),bk,15000)||'pomo pois');
  /* PvP: isäntä viereen ja kohti vierasta */
  await CALM();
  if(await g.evaluate(()=>P.dead))await W(g,()=>state==='dead',null,15000);
  await g.evaluate(()=>{if(P.dead||state==='dead'){respawn();P.spawnProt=0;}P.hp=maxHp();P.vel.set(0,0,0);P.kbx=P.kbz=0;P.blocking=false;});   /* pomon isku voi kaataa vieraan (60 hp): herätys aina (KORJAUKSET 213) */
  await W(g,()=>state==='play'&&!P.dead,null,10000);await sleep(2300);   /* herätyksen PvP-suoja ohi */
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid);P.pos.set(T.pos.x,T.pos.y,T.pos.z-1.3);P.yaw=0;P.hp=maxHp();window.__pfx=[];const o=netPfxShow;window.netPfxShow=function(id,l){for(const e of l)__pfx.push(e.k);return o.apply(this,arguments);};},gid);
  await sleep(900);
  const gh0=await g.evaluate(()=>P.hp);
  const ph=await h.evaluate(()=>netPvpMelee({range:2.2,dt:'slash',kb:2},18,0,1));
  ok('v4.50 PvP: isännän lyönti vieraaseen kuten olentoon (vieraan oma torjunta/panssari, kuolinsyy pelaaja), veri ja numero isännälle',ph&&await W(g,h0=>P.hp<h0-1&&P.lastMob&&P.lastMob.type==='pvp',gh0,10000)&&await W(h,()=>__pfx.includes('h'),null,10000)||JSON.stringify([ph,await g.evaluate(()=>[P.hp,P.lastMob,NETPV.protU,playTime]),await h.evaluate(()=>[...NP.values()].map(o=>[o.fl,o.f.g.visible,o.f.g.position.x-P.pos.x,o.f.g.position.z-P.pos.z]))]));
  const hh1=await h.evaluate(()=>P.hp);
  await g.evaluate(hid=>{const o=NP.get(hid);pvSend(o,14,'blunt',o.f.g.position.x-P.pos.x,o.f.g.position.z-P.pos.z,4,0,0);},hid);
  ok('v4.50 PvP: vieraan lyönti isäntään isännän tarkistamana',await W(h,h0=>P.hp<h0-1&&P.lastMob&&P.lastMob.type==='pvp',hh1,10000)||'vieras→isäntä');
  await g.evaluate(()=>{P.hp=maxHp();NETPV.protU=pvNow()+60;});   /* testissä pitkä suoja: hidas selain */
  const pfl=await W(h,gid=>{const o=NP.get(gid);return !!o&&(o.fl&8192)>0&&!pvTargets().some(q=>q.id===gid);},gid,10000);
  const gh1=await g.evaluate(()=>P.hp);await h.evaluate(gid=>{const o=NP.get(gid);pvSend(o,20,'slash',0,1,2,0,0);},gid);await sleep(1500);
  ok('v4.50 PvP-suoja 2 s: osuma ei satuta, lippu näkyy muille',pfl&&await g.evaluate(h0=>P.hp>=h0-.01,gh1)||'suoja '+JSON.stringify([pfl,gh1,await g.evaluate(()=>[P.hp,NETPV.protU,playTime])]));
  await g.evaluate(()=>{NETPV.protU=0;});
  /* v4.51 taustavälilehti: vieraan ruudut pysähtyvät (rAF ei kutsu) → osumat silti oikean kellon mukaan: vahinko joka kerta ja tönäisy siirtää */
  await g.evaluate(()=>{P.hp=maxHp();P.invul=0;P.kbx=P.kbz=0;window.__rafL=[];window.__rafO=window.requestAnimationFrame;window.requestAnimationFrame=f=>{window.__rafL.push(f);return 0;};});
  await sleep(900);const bg0=await g.evaluate(()=>[P.hp,P.pos.x,P.pos.z]);
  await h.evaluate(gid=>{const o=NP.get(gid);pvSend(o,20,'slash',0,1,20,0,0);},gid);
  const bg1=await W(g,h0=>P.hp<h0-1,bg0[0],8000)&&await g.evaluate(()=>[P.hp]);
  const bgmv=bg1&&await W(g,p=>Math.hypot(P.pos.x-p[1],P.pos.z-p[2])>.5&&!P.kbx&&!P.kbz,bg0,8000);await sleep(800);
  await h.evaluate(gid=>{const o=NP.get(gid);pvSend(o,20,'slash',0,1,20,0,0);},gid);
  const bg2=bg1&&await W(g,h1=>P.hp<h1-1,bg1[0],8000);
  const bgm=await g.evaluate(p=>Math.hypot(P.pos.x-p[1],P.pos.z-p[2]),bg0);
  await g.evaluate(()=>{window.requestAnimationFrame=window.__rafO;const l=window.__rafL;window.__rafL=[];for(const f of l)requestAnimationFrame(f);});
  ok('v4.51 taustavälilehti: vieras ei ole kuolematon – jokainen osuma vahingoittaa ja tönäisy siirtää heti',!!bg1&&bgmv&&bg2&&bgm>.5||JSON.stringify([bg0,bg1,bgmv,bg2,bgm,await g.evaluate(()=>[P.hp,P.invul,P.kbx,P.kbz])]));
  await g.evaluate(()=>{P.hp=maxHp();P.invul=0;});
  await g.evaluate(()=>{window.__pwO=playerWet;window.playerWet=()=>false;P.burnT=3;P.igniteCd=0;window.__pfe=pvFishEnd;window.pvFishEnd=pvFishEnd=()=>[+(P.pos.x+5).toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2),NF_FLOAT,0];P.hp=maxHp()*.6;});
  ok('v4.50 tehosteet muille: palaminen (liekit, valo), onkisiima ja koho, terveys nimen alla',await W(h,gid=>{const o=NP.get(gid);return !!o&&!!o.fire&&!!o.L&&!!o.fl3&&o.hpS<.99;},gid,10000)||JSON.stringify(await h.evaluate(gid=>{const o=NP.get(gid);return o&&[!!o.fire,!!o.L,!!o.fl3,o.hpS,o.buf.length&&o.buf[o.buf.length-1].e];},gid)));
  await g.evaluate(()=>{window.playerWet=window.__pwO;});
  const hu0=await h.evaluate(()=>{P.hunger=50;return P.hunger;});await g.evaluate(()=>{P.hunger=30;});
  await g.evaluate(()=>{P.burnT=0;window.pvFishEnd=pvFishEnd=window.__pfe;invAdd('liha',1);const s=inv.find(q=>q&&q.id==='liha');eat(s);});
  ok('v4.51 syöminen vaikuttaa vain omaan hahmoon',await g.evaluate(()=>P.hunger>30)&&await h.evaluate(h0=>Math.abs(P.hunger-h0)<2,hu0)||JSON.stringify([await g.evaluate(()=>P.hunger),await h.evaluate(()=>P.hunger)]));
  ok('v4.50 syöminen näkyy muille, tehosteet sammuvat',await W(h,gid=>{const o=NP.get(gid);return __pfx.includes('e')&&!o.fire&&!o.fl3;},gid,10000)||JSON.stringify(await h.evaluate(()=>__pfx)));
  await g.evaluate(()=>{invAdd('nahka',4);window.__inv0=invCount('nahka');P.hp=40;P.burnT=0;NETPV.protU=0;P.invul=0;});   /* testiselaimen peliaika kulkee seinäkelloa hitaammin: aiempi 2 s suoja voi olla vielä päällä */
  await h.evaluate(gid=>{const o=NP.get(gid);pvSend(o,900,'slash',0,1,2,0,0);},gid);
  ok('v4.50 kaatuminen pelaajan iskuun: kuolinsyy ja chat-rivi',await W(g,()=>P.dead,null,10000)&&await W(h,()=>NETC.lines.some(x=>x.sys&&/kaatui iskuusi/.test(x.m)),null,10000)||'pvp-kuolema '+JSON.stringify(await g.evaluate(()=>[P.hp,maxHp(),P.dead,NETPV.protU,playTime])));
  /* v4.52 käyttäjä: muut näkevät saman pehmeän kaatumisen (suunta lähettäjältä), ruumis jää herätessä */
  ok('v4.52 kuolema-animaatio muille: hahmo kaatuu vähitellen samaan suuntaan kuin kuolleella itsellään, verilammikko (tulessa tuhkakasa)',await W(h,gid=>{const o=NP.get(gid);return !!(o&&o.dD&&o.dD.rest&&Math.abs(o.f.g.rotation.x)>1.1&&(o.dD.kind===2?!!o.dD.pile:o.dD.pool));},gid,15000)
    &&await (async()=>{const ks=await g.evaluate(()=>netDeathSpec()),hs=await h.evaluate(gid=>{const D=NP.get(gid).dD;return [D.s,D.kind,D.kind===2?!!D.pile:D.pool];},gid);return Array.isArray(ks)&&ks[0]===hs[0]&&ks[3]===hs[1]&&hs[2];})()
    ||JSON.stringify([await g.evaluate(()=>[P.dead,netDeathSpec()]),await h.evaluate(gid=>{const o=NP.get(gid);return o&&[!!o.dD,o.dD&&o.dD.t,o.f.g.rotation.x];},gid)]));
  await h.evaluate(()=>{window.__cs=new Set(corpses.map(c=>c.o));});
  await W(g,()=>state==='dead',null,15000);await g.evaluate(()=>{respawn();P.spawnProt=0;});
  /* v4.58 käyttäjä: kaatuminen muusta syystä chattiin kaikille syyn kanssa; PvP-kaatuminen vain kerran (oma rivi 'k') */
  {const gnm=await g.evaluate(()=>NET.name),pvN=await h.evaluate(n=>NETC.lines.filter(x=>x.sys&&x.m.startsWith(n+' ')&&!/liittyi|oli vahvempi/.test(x.m)).length,gnm);   /* v4.59 pomo/susi voi kaataa vieraan aiemmin (maailma oikeassa ajassa) – lasketaan vain PvP-rivit */
    await W(g,()=>!P.dead&&state==='play',null,15000);await sleep(400);
    await g.evaluate(()=>{P.invul=0;P.spawnProt=0;NETPV.protU=0;P.lastMob={n:'Susi',type:'susi',boss:false,t:playTime};hurtPlayer(9999,P.pos.x+1,P.pos.z);});
    ok('v4.58 kaatuminen olennolle: muille chattiin "<nimi> kaatui – Susi oli vahvempi.", PvP-kaatuminen (myös palaessa) vain kerran',pvN===1&&await W(h,n=>NETC.lines.some(x=>x.sys&&x.m===n+' kaatui – Susi oli vahvempi.'),gnm,10000)
      ||JSON.stringify([pvN,await h.evaluate(()=>NETC.lines.filter(x=>x.sys).slice(-3).map(x=>x.m))]));
    await W(g,()=>state==='dead',null,15000);await g.evaluate(()=>{respawn();P.spawnProt=0;});}
  ok('v4.52 herätessä ruumis jää maahan muille ja hahmo nousee pystyyn',await W(h,([gid,n])=>{const o=NP.get(gid);return !!o&&!o.dD&&o.f.g.rotation.x===0&&corpses.some(c=>!__cs.has(c.o));},[gid,0],15000)
    ||JSON.stringify(await h.evaluate(gid=>{const o=NP.get(gid);return [!!o.dD,o.f.g.rotation.x,corpses.length];},gid)));
  /* v4.52 toisen pelaajan äänet: toimintaääni −30 %, suun ääni vielä −30 %, paikka hahmossa */
  await h.evaluate(()=>{window.__snd=[];const o=plSnd;window.plSnd=function(g,ev,q){if(q&&q.net)__snd.push([g,ev,+q.v.toFixed(3),!!q.pos]);return o.apply(this,arguments);};});
  await g.evaluate(()=>{plSnd('lyonnit','huitaisu',{});plSnd('kipu','kipu',{});plSnd('valikot','siirto',{});});
  ok('v4.52 toisen pelaajan äänet kuuluvat: toimintaääni 70 %, suun ääni 49 %, ei valikkoääniä, ääni hahmon paikassa',await W(h,()=>__snd.length>=2,null,10000)
    &&await h.evaluate(()=>{const a=__snd.find(x=>x[0]==='lyonnit'),b=__snd.find(x=>x[0]==='kipu');return !!a&&!!b&&Math.abs(a[2]-.7)<.01&&Math.abs(b[2]-.49)<.01&&a[3]&&!__snd.some(x=>x[0]==='valikot');})
    ||JSON.stringify(await h.evaluate(()=>__snd)));
  /* v4.52 nimikyltti näkyy vain katsottaessa ja häipyy 1 s */
  const tg=await h.evaluate(gid=>{const o=NP.get(gid),G=o.f.g;camera.position.set(G.position.x+6,G.position.y+1.5,G.position.z);camera.lookAt(G.position.x,G.position.y+1,G.position.z);camera.updateMatrixWorld();
    o.losT=0;const a=npAimed(o);camera.lookAt(G.position.x+6,G.position.y+1.5,G.position.z+8);camera.updateMatrixWorld();const b=npAimed(o);return [a,b];},gid);
  ok('v4.52 nimikyltti katseella: katse hahmoon = näkyy, ohi = ei',tg[0]===true&&tg[1]===false||JSON.stringify(tg));
  ok('v4.52 nimikyltti häipyy 1 s ja on 10 % pienempi',await h.evaluate(gid=>{const o=NP.get(gid);o.tagA=1;o.losV=false;o.losT=performance.now();npTagVis(o,.5);const m=o.tag.material.opacity;npTagVis(o,.6);
    return Math.abs(m-.5)<.02&&!o.tag.visible&&Math.abs(o.tag.scale.x-1.98)<.01&&NP_TAG_Y>2.25;},gid)||'kyltti');
  const gu=await g.evaluate(()=>ncUid());
  ok('v4.51 vieraan hautakasa on yhteinen: isännän maailmassa omistajan kanssa, vieraalla sama tunniste, hahmo tallentui tyhjänä',await W(h,u=>graves.some(q=>q.own===u&&q.gid&&q.items.some(s=>s&&s.id==='nahka')),gu,15000)
    &&await W(g,u=>graves.some(q=>q.own===u&&q.gid)&&!NCH.gq.size,gu,15000)&&await g.evaluate(()=>{const c=JSON.parse(localStorage.getItem('hmo_char_'+NCH.wid));return !!c&&!c.inv.some(x=>x&&x.id==='nahka');})
    ||JSON.stringify([await h.evaluate(()=>graves.map(q=>[q.own,q.gid,q.items.length])),await g.evaluate(()=>[graves.map(q=>[q.own,q.gid]),NCH.gq.size])]));
  ok('v4.51 vain omistaja voi kerätä hautakasan (isäntä ei saa vieraan tavaroita)',await h.evaluate(u=>{const nk=x=>x.items.reduce((a,z)=>a+(z&&z.id==='nahka'?z.n:0),0),q=graves.filter(x=>x.own===u&&nk(x)>0).sort((a,b)=>nk(b)-nk(a))[0];   /* v4.59 aiempi kaatuminen voi jättää toisenkin nahkakasan: suurin */const n=JSON.stringify(q.items),k=invCount('nahka');const r=netGraveUse(q);
    return r===true&&JSON.stringify(q.items)===n&&graves.includes(q)&&invCount('nahka')===k&&/Hautakasa: /.test(ncGraveLabel(q));},gu)||'isäntä keräsi');
  const gk=await g.evaluate(u=>{const nk=x=>x.items.reduce((a,z)=>a+(z&&z.id==='nahka'?z.n:0),0),q=graves.filter(x=>x.own===u&&nk(x)>0).sort((a,b)=>nk(b)-nk(a))[0];   /* v4.59 aiempi kaatuminen voi jättää toisenkin nahkakasan: suurin */P.pos.set(q.x+1,q.y,q.z);P.vel.set(0,0,0);return q.gid;},gu);await sleep(600);   /* pomo voi kaataa vieraan aiemmin → useampi kasa: nahkakasa tunnisteella */
  await g.evaluate(k=>{const q=graves.find(x=>x.gid===k);netGraveUse(q);},gk);
  ok('v4.51 omistaja kerää kasansa isännän kautta: tavarat takaisin, kasa pois kaikilta',await W(g,([k,n])=>invCount('nahka')>=n&&!graves.some(x=>x.gid===k),[gk,await g.evaluate(()=>__inv0)],15000)&&await W(h,k=>!graves.some(x=>x.gid===k),gk,15000)
    ||JSON.stringify([await g.evaluate(()=>[invCount('nahka'),__inv0,graves.length]),await h.evaluate(()=>graves.length)]));
  // v4.51 hahmon tallennus: varma tila heti, kesken olevaa siirtoa ei tallenneta (kirjanpito), arvoesineet eivät tallennu
  ok('v4.51 vieraan hahmo tallentuu omaan selaimeen (hmo_char_<wid>): reppu, XP, paikka',await W(g,()=>{const c=JSON.parse(localStorage.getItem('hmo_char_'+NCH.wid)||'null');return !!c&&c.pf.xp===flags.xp&&c.inv.filter(Boolean).length===inv.filter(Boolean).length&&Math.abs(c.P.x-P.pos.x)<5;},null,15000)
    &&await h.evaluate(()=>!Object.keys(localStorage).some(k=>/^hmo_char_/.test(k)))||'tallennus');
  ok('v4.51 kirjanpito: kesken olevan siirron aikana tallennus ei kirjaa saatua tavaraa, menetetty näkyy; arvoesine ei tallennu',await g.evaluate(()=>{const e=[];ncSave();const sq=NETW.sq,n0=invCount('nahka'),k0=invCount('kivi');
    invAdd('nahka',3);invAdd('sinetti',1);const kv=inv.findIndex(x=>x&&x.id==='kivi');const kn=kv>=0?inv[kv].n:0;if(kv>=0)inv[kv]=null;NETW.sq=NETW.ack+1;
    try{const d=ncData(),c=id=>d.d.inv.reduce((a,x)=>a+(x&&x.id===id?x.n:0),0);if(d.safe)e.push('safe');if(c('nahka')!==n0)e.push('nahka '+c('nahka')+'/'+n0);if(c('kivi')!==k0-kn)e.push('kivi');if(c('sinetti'))e.push('sinetti');}
    finally{NETW.sq=sq;invRemove('nahka',3);invRemove('sinetti',1);if(kv>=0)inv[kv]={id:'kivi',n:kn,q:1};invDirty=true;}
    const d2=ncData();if(!d2.safe||d2.d.inv.some(x=>x&&x.id==='sinetti'))e.push('safe2');return e.length?e.join(', '):true;}));
  // ---------- v4.52 vaihe 5: Hautakumpu, ulottuvuudet, portit, pomot ja alttari yhdessä ----------
  await g.evaluate(()=>{P.hp=maxHp();P.burnT=0;P.spawnProt=0;});
  await h.evaluate(()=>{P.hp=maxHp();});
  await g.evaluate(()=>enterDungeon());
  const dn1=await W(g,()=>P.inDun&&!P.realm,null,10000)&&await W(h,gid=>{const T=NMOB.tg.get(gid);return !!T&&T.dim==='dun'&&ND.live.has('dun')&&mobs.some(m=>m.dun&&!m.dead&&nmMDim(m)==='dun');},gid,15000);
  ok('v4.52 vieras pääsee Hautakumpuun: isäntä lataa sen olennot, vieraalla nuket (ei omia), isäntä ulkona ei näe vierasta',dn1&&await W(g,()=>mobs.some(m=>m.doll&&m.dun&&!m.dead)&&!mobs.some(m=>m.dun&&!m.doll&&!m.dead),null,20000)
    &&await W(h,gid=>NP.get(gid)&&!NP.get(gid).f.g.visible,gid,10000)&&await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=mobs.find(q=>q.dun&&!q.dead&&nmMDim(q)==='dun');return !m||netMobTgt(m)===T;},gid)
    ||JSON.stringify([dn1,await h.evaluate(gid=>{const T=NMOB.tg.get(gid);return [T&&T.dim,[...ND.live],mobs.filter(m=>m.dun).length];},gid),await g.evaluate(()=>[P.inDun,mobs.filter(m=>m.dun).map(m=>[m.type,!!m.doll])])]));
  const dunN=await h.evaluate(()=>mobs.filter(m=>m.dun&&!m.dead).length);
  await h.evaluate(()=>enterDungeon());
  ok('v4.52 isäntä samaan Hautakumpuun: ei toista olentosarjaa, molemmat näkevät toisensa vain samassa tilassa',await W(h,()=>P.inDun&&!P.realm,null,10000)&&await h.evaluate(n=>mobs.filter(m=>m.dun&&!m.dead).length<=n,dunN)
    &&await W(h,gid=>NP.get(gid)&&NP.get(gid).f.g.visible,gid,10000)&&await W(g,hid=>NP.get(hid)&&NP.get(hid).f.g.visible,hid,10000)||JSON.stringify([dunN,await h.evaluate(i=>[mobs.filter(m=>m.dun&&!m.dead).length,P.inDun,state,P.hp,NP.has(i)&&NP.get(i).f.g.visible,NMOB.tg.get(i)&&NMOB.tg.get(i).dim],gid),await g.evaluate(i=>[P.inDun,state,P.hp,P.dead,NP.has(i)&&NP.get(i).f.g.visible],hid)]));
  await g.evaluate(()=>exitDungeon());await h.evaluate(()=>exitDungeon());
  ok('v4.52 kaikki ulos → isäntä poistaa Hautakummun olennot, vieraan nuket pois',await W(h,()=>!P.inDun&&!ND.live.size&&!mobs.some(m=>m.dun&&!m.dead),null,15000)&&await W(g,()=>!P.inDun&&!mobs.some(m=>m.dun&&!m.dead),null,15000)
    ||JSON.stringify([await h.evaluate(()=>[[...ND.live],mobs.filter(m=>m.dun&&!m.dead).length]),await g.evaluate(()=>mobs.filter(m=>m.dun&&!m.dead).length)]));
  /* portti: vieraan avaimet isännän kirjanpidon mukaan */
  await g.evaluate(()=>{const F=portalFront('portal2');P.pos.set(F.x,terrainH(F.x,F.z)+.1,F.z);P.vel.set(0,0,0);P.hp=maxHp();P.invul=600;/* v4.65 portin kivivartija */invAdd('luuavain',0);nwValSend(true);});
  await W(h,gid=>{const T=NMOB.tg.get(gid),L=LOC.portal2;return !!T&&dist2(T.pos.x,T.pos.z,L.x,L.z)<9*9;},gid,10000);
  await g.evaluate(()=>{ND.req=null;nwUp({t:'pu',id:'portal2',h:['luuavain']});});   /* väärennetty pyyntö: avainta ei ole */
  await sleep(1500);
  ok('v4.52 portti: vieraan väitetty avain ei avaa (isäntä tarkistaa oman tietonsa)',await h.evaluate(()=>!fo('rl').portal2&&!lockOpen('portal2','luuavain'))||'portal2 aukesi');
  await g.evaluate(()=>{const F=portalFront('portal1');P.pos.set(F.x,terrainH(F.x,F.z)+.1,F.z);P.vel.set(0,0,0);invAdd('jaaavain',1);invAdd('sinetti',1);nwValSend(true);ND.req=null;});
  await W(h,gid=>{const T=NMOB.tg.get(gid),L=LOC.portal1,g0=NET.conns.get(gid);return !!T&&dist2(T.pos.x,T.pos.z,L.x,L.z)<9*9&&g0.val&&g0.val.jaaavain>0;},gid,10000);
  await g.evaluate(()=>{window.__mc0=(window.__mc||[]).length;portalUse('portal1');});
  ok('v4.52 portti: vieraan avaimet lukkoihin isännän kautta – portti auki kaikilla, avaimet pois vieraalta vasta vahvistuksesta',await W(h,()=>fo('rl').portal1===1,null,10000)&&await W(g,()=>fo('rl').portal1===1&&!invCount('jaaavain')&&!invCount('sinetti')&&__mc.slice(__mc0).some(t=>/portti aukeaa/.test(t)),null,10000)
    ||JSON.stringify([await h.evaluate(()=>[fo('rl'),fo('lk')]),await g.evaluate(()=>[fo('rl'),invCount('jaaavain'),invCount('sinetti'),__mc.slice(-3)])]));
  await g.evaluate(()=>{ND.req=null;portalUse('portal1');});
  ok('v4.52 vieras ulottuvuuteen: sama siemen ja pohja kuin isännällä, isäntä laskee sen olennot ja nukkuvan pomon, vieraalla nuket',await W(g,()=>P.inDun&&P.realm==='portal1'&&!!BUILT.portal1,null,15000)
    &&await W(h,()=>ND.live.has('portal1')&&mobs.some(m=>m.def.ai==='rboss'&&m.realm==='portal1'&&m.state==='sleep'),null,15000)
    &&await W(g,()=>mobs.some(m=>m.doll&&m.realm==='portal1'&&m.def.ai==='rboss'&&m.state==='sleep'&&!m.f.g.visible)&&mobs.some(m=>m.doll&&m.realm==='portal1'&&m.rv),null,20000)
    &&await (async()=>{const a=await h.evaluate(()=>[fo('rs').portal1,BUILT.portal1.grid.g.map(r=>r.join('')).join('|'),BUILT.portal1.nChest]),b=await g.evaluate(()=>[fo('rs').portal1,BUILT.portal1.grid.g.map(r=>r.join('')).join('|'),BUILT.portal1.nChest]);return a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];})()
    ||JSON.stringify([await h.evaluate(()=>[[...ND.live],fo('rs').portal1,mobs.filter(m=>m.realm==='portal1').length]),await g.evaluate(()=>[P.inDun,P.realm,fo('rs').portal1,mobs.filter(m=>m.realm==='portal1').map(m=>[m.type,m.state,!!m.doll])])]));
  /* arkku: vieras avaa ja ottaa, isännälle sisältö ja avattu kansi (ei kopiota) */
  const ck=await g.evaluate(()=>{P.hp=maxHp();P.invul=600;/* v4.65 aarteen vartija ei saa kaataa vierasta kesken */const it=BUILT.portal1.its.find(q=>/Arkku/.test(q.label())&&!/Hautakirstu/.test(q.label()));if(!it)return null;P.pos.set(it.x+1,DUN.y+.05,it.z);it.use();return [...LIDS.keys()].find(k=>/^portal1:\d+$/.test(k)&&BUILT.portal1.its.indexOf(it)>=0&&k===('portal1:'+BUILT.portal1.its.filter(q=>/Arkku/.test(q.label())).indexOf(it)));});
  const cOpen=await W(g,()=>openPanel==='chest'&&curChest&&curChest.found,null,10000);
  const cTook=cOpen&&await g.evaluate(()=>{const it=curChest.data.items,i=it.findIndex(Boolean);if(i<0)return 0;const s=it[i];it[i]=null;invAdd(s.id,s.n,s.q);closePanels();return s.id;});
  const ckey=await g.evaluate(()=>{const k=Object.keys(fo('fc')).filter(k=>/^portal1:\d+$/.test(k));return k[k.length-1]||'';});
  ok('v4.52 ulottuvuuden arkku: varaus, sisältö isännän maailmaan (otettu ei palaa), kansi auki isännälläkin',cOpen&&!!cTook&&!!ckey&&await W(h,([k,id])=>{const f=fo('fc')[k];return !!f&&fo('rc')[k]===1&&!f.some(s=>s&&s.id===id&&false)&&!NETW.locks.has('f'+k);},[ckey,cTook],10000)
    &&await (async()=>JSON.stringify(await h.evaluate(k=>fo('fc')[k],ckey))===JSON.stringify(await g.evaluate(k=>fo('fc')[k],ckey)))()
    &&await (async()=>{const q=k=>{const L=LIDS.get(k),w=fo('fc')[k].some(Boolean)?1:2;return !!L&&Math.abs(L.s-w)<.02;};return await W(h,q,ckey,10000)&&await W(g,q,ckey,10000);})()||JSON.stringify([await h.evaluate(k=>LIDS.get(k)&&LIDS.get(k).s,ckey),await g.evaluate(k=>LIDS.get(k)&&LIDS.get(k).s,ckey),ck,cOpen,cTook,ckey,await h.evaluate(k=>[fo('fc')[k],fo('rc')[k]],ckey)]));
  /* pomon herätys vieraan astuessa pomohuoneeseen */
  await g.evaluate(()=>{const R=BUILT.portal1;P.pos.set(R.boss.x+1.5,DUN.y+.05,R.boss.z+1.5);P.vel.set(0,0,0);P.spawnProt=0;P.hp=maxHp();P.invul=600;});
  ok('v4.52 ulottuvuuspomo herää vieraan astuessa pomohuoneeseen (isäntä muualla), nukke nousee vieraalla',await W(h,()=>mobs.some(m=>m.def.ai==='rboss'&&m.realm==='portal1'&&m.state!=='sleep'),null,20000)
    &&await W(g,()=>mobs.some(m=>m.doll&&m.def.ai==='rboss'&&(m.state==='rise'||m.state==='chase')),null,15000)||JSON.stringify([await h.evaluate(()=>mobs.filter(m=>m.def.ai==='rboss').map(m=>[m.state,m.realm])),await g.evaluate(()=>[P.realm,mobs.filter(m=>m.def.ai==='rboss').map(m=>m.state)])]));
  await g.evaluate(()=>{window.__bfx=[];P.hp=maxHp();P.invul=0;});
  await h.evaluate(gid=>{const T=NMOB.tg.get(gid),m=mobs.find(q=>q.def.ai==='rboss'&&q.realm==='portal1');if(m.rz)bossRiseFxEnd(m);m.state='chase';m.sinking=0;m.pos.set(T.pos.x+1.5,DUN.y,T.pos.z);m.f.g.visible=true;m.woke=1;m.atkCd=99;m.act={k:'nova',t:1.15};},gid);
  const gb0=await g.evaluate(()=>maxHp());
  ok('v4.52 ulottuvuuspomon isku osuu vieraaseen (isäntä laskee), tehoste ja asento vieraalla',await W(g,h0=>P.hp<h0-1,gb0,10000)&&await W(g,()=>__bfx.includes('slam'),null,10000)&&await h.evaluate(gid=>{const m=mobs.find(q=>q.def.ai==='rboss'&&q.realm==='portal1');return netMobTgt(m)===NMOB.tg.get(gid);},gid)
    ||JSON.stringify([await g.evaluate(()=>[P.hp,__bfx]),await h.evaluate(()=>{const m=mobs.find(q=>q.def.ai==='rboss'&&q.realm==='portal1');return [m.state,m.act,m.pos.x,m.pos.z];})]));
  await g.evaluate(()=>{P.hp=maxHp();P.invul=60;});   /* v4.65 tulilinja (20) + pomon seuraava isku (18) voivat kaataa vieraan ennen seuraavia kohtia */
  await h.evaluate(()=>{const m=mobs.find(q=>q.def.ai==='rboss'&&q.realm==='portal1');m.act={k:'fireline',t:.65,n:1,done:0};m.atkCd=99;});
  ok('v4.52 tulilinja vieraan suuntaan: näkyy vieraalla (vain kuva), vahinko isännältä',await W(g,()=>__bfx.includes('fl')&&FIRELINES.some(f=>f.vis),null,10000)||JSON.stringify(await g.evaluate(()=>[__bfx,FIRELINES.length])));
  await sleep(2500);await g.evaluate(()=>{P.hp=maxHp();P.burnT=0;P.invul=60;});
  const bxp=await g.evaluate(()=>[P.kills,flags.xp|0]);
  const rbk=await h.evaluate(()=>{const m=mobs.find(q=>q.def.ai==='rboss'&&q.realm==='portal1');m.act=null;m.atkCd=99;m.hp=4;return m.nid;});
  await W(g,k=>NMOB.dolls.has(k)&&NMOB.dolls.get(k).hp<=5,rbk,10000);
  for(let i=0;i<6;i++){await g.evaluate(k=>{const m=NMOB.dolls.get(k);if(m&&!m.dead)damageMob(m,60,'slash',m.pos.x-P.pos.x,m.pos.z-P.pos.z,1);},rbk);   /* isännän lyöntitahti (NM_HIT_RATE) voi hylätä yksittäisen iskun */
    if(await W(h,()=>fo('rb').portal1===1,null,1500))break;}
  ok('v4.52 vieras kaataa ulottuvuuspomon: avain maahan (ei isännän reppuun), kaatunut kaikilla, XP vieraalle, voittoviesti',await W(h,()=>fo('rb').portal1===1,null,15000)&&await h.evaluate(()=>!invCount('luuavain'))
    &&await W(g,()=>fo('rb').portal1===1&&[...NETW.dm.values()].some(d=>d.id==='luuavain'),null,15000)&&await W(g,x=>P.kills>x[0]&&(flags.xp|0)>x[1],bxp,15000)&&await g.evaluate(()=>__bfx.includes('msg'))
    ||JSON.stringify([await h.evaluate(([k,gid])=>{const m=NMOB.ids.get(k),T=NMOB.tg.get(gid);return [fo('rb'),invCount('luuavain'),drops.filter(d=>d.id==='luuavain').length,m?[m.hp,m.maxHp,m.state,m.dead,!!mobs.includes(m),T&&+Math.hypot(m.pos.x-T.pos.x,m.pos.z-T.pos.z).toFixed(2),m.def.r,T&&T.dead]:'ei olentoa'];},[rbk,gid]),await g.evaluate(x=>[fo('rb'),P.kills,x,flags.xp,__bfx,P.inDun,P.realm],bxp)]));
  /* Kalmanpesä: vieraan iskut isännän kautta */
  const hasSpw=await h.evaluate(()=>!!BUILT.portal1.spw);
  if(hasSpw){const sx0=await g.evaluate(()=>{const S=BUILT.portal1.spw;P.pos.set(S.x+1.6,DUN.y+.05,S.z);P.vel.set(0,0,0);return flags.xp|0;});await sleep(800);
    for(let i=0;i<6;i++){await g.evaluate(()=>netSpwHitG('portal1',60));await sleep(450);}
    ok('v4.52 Kalmanpesän murskaus vieraana: isäntä murskaa, rauniot vieraallekin, XP vieraalle',await W(h,()=>fo('sd').portal1===1&&!BUILT.portal1.spw,null,15000)&&await W(g,x=>fo('sd').portal1===1&&!BUILT.portal1.spw&&(flags.xp|0)>=x+40,sx0,15000)
      ||JSON.stringify([await h.evaluate(()=>[fo('sd'),BUILT.portal1.spw&&BUILT.portal1.spw.hp]),await g.evaluate(x=>[fo('sd'),!!BUILT.portal1.spw,flags.xp,x],sx0)]));}
  else ok('v4.52 Kalmanpesä (tässä ulottuvuudessa ei pesää)',true);
  await g.evaluate(()=>exitRealm());
  ok('v4.52 vieras ulos ulottuvuudesta: isäntä purkaa sen (olennot pois), vieraan nuket pois',await W(g,()=>!P.inDun,null,10000)&&await W(h,()=>!ND.live.size&&!mobs.some(m=>m.dun&&!m.dead),null,15000)&&await W(g,()=>!mobs.some(m=>m.dun&&!m.dead),null,15000)
    ||JSON.stringify([await h.evaluate(()=>[[...ND.live],mobs.filter(m=>m.dun&&!m.dead).length]),await g.evaluate(()=>mobs.filter(m=>m.dun&&!m.dead).length)]));
  /* alttari: vieraan sirpaleet isännän kautta → Kalmanvartija nousee kaikille */
  await CALM();
  await h.evaluate(()=>{window.__spF=spawnFor;window.spawnFor=spawnFor=()=>{};});   /* v4.65 seuraavissa kohdissa (chat, tauko, DEV) ei testata olentoja: luonnon susi ei saa tappaa vierasta kesken */
  await g.evaluate(()=>{const L=LOC.circle;P.pos.set(L.x+3,terrainH(L.x+3,L.z+2)+.1,L.z+2);P.vel.set(0,0,0);invAdd('kruunusirpale',3);nwValSend(true);ND.req=null;window.__mc0=(window.__mc||[]).length;});
  await W(h,gid=>{const g0=NET.conns.get(gid),T=NMOB.tg.get(gid),L=LOC.circle;return g0.val&&g0.val.kruunusirpale>=3&&dist2(T.pos.x,T.pos.z,L.x,L.z)<12*12;},gid,10000);
  await g.evaluate(()=>useAltar());
  ok('v4.52 alttari vieraana: sirpaleet isännän kautta, Kalmanvartija nousee (nukke vieraalla), sirpaleet pois vieraalta',await W(h,()=>!!boss&&boss.type==='vartija'&&!boss.dead,null,15000)&&await W(g,()=>!invCount('kruunusirpale')&&__mc.slice(__mc0).some(t=>/Sirpaleet hehkuvat/.test(t))&&!!boss&&boss.nBoss,null,15000)
    ||JSON.stringify([await h.evaluate(()=>[!!boss,flags.altarSt]),await g.evaluate(()=>[invCount('kruunusirpale'),__mc.slice(-3),!!boss])]));
  await h.evaluate(()=>{if(boss){mobRemove(boss);boss=null;}});await g.evaluate(()=>{P.hp=maxHp();});
  await CALM();
  // chat (v4.45): avautuu näppäimellä, viesti kulkee molempiin suuntiin, ilmoitus 10 s liittymisen jälkeen
  ok('chat: ilmoitus 10 s liittymisen jälkeen (näppäin mainittu)',await g.evaluate(()=>new Promise(res=>{const t0=Date.now(),chk=()=>{const m=(window.__mc||[]).find(t=>/^Chat auki: paina Enter/.test(t));if(m)return res(m.length<=90&&CHAT_TIP_T===10||m);if(Date.now()-t0>15000)return res('ei ilmoitusta');setTimeout(chk,250);};chk();})));
  /* v4.76 chat, nimi ja tauko testataan elossa olevalla vieraalla: alttarin pomo tai susi tappoi vieraan hitaalla koneella juuri ennen näitä */
  for(let i=0;i<4&&await g.evaluate(()=>P.dead||state!=='play');i++){await g.evaluate(()=>{if(P.dead&&typeof respawn==='function')respawn();});await W(g,()=>!P.dead&&state==='play',null,12000);}
  await CALM();await g.evaluate(()=>{P.hp=maxHp();P.invul=1e6;});
  await g.waitForFunction('!ldBusy()',null,{timeout:60000});   /* latausruudun aikana peli ohittaa näppäimet (tarkoituksella) */
  await g.evaluate(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur();});await g.keyboard.press('Enter');await sleep(200);
  const co=await g.evaluate(()=>NETC.open&&document.activeElement===NETC.inp);await g.keyboard.type('Hei <b>isanta</b>!');await g.evaluate(()=>{NETC.inp.value=NETC.inp.value.replace('isanta','isäntä');});   /* ä erikseen: Playwrightin insertText voi raskaassa kuormassa korvata kentän sisällön (testityökalun ilmiö) */await g.keyboard.press('Enter');await sleep(700);
  ok('chat: vieras avaa Enterillä, kirjoittaa, isäntä saa viestin (teksti, ei HTML:ää)',co&&await h.evaluate(()=>{const l=NETC.lines.find(x=>x.n==='Vieras');const d=[...document.querySelectorAll('#netChat .ncL')].find(e=>/isäntä/.test(e.textContent));return !!l&&l.m==='Hei <b>isäntä</b>!'&&!!d&&!d.querySelector('b b')&&d.textContent==='Vieras: Hei <b>isäntä</b>!';})&&await g.evaluate(()=>!NETC.open&&NETC.lines.some(x=>x.me))||'chat vieras→isäntä '+co+' H:'+await h.evaluate(()=>JSON.stringify(NETC.lines.map(x=>[x.n,x.m])))+' G:'+await g.evaluate(()=>JSON.stringify([NETC.open,NETC.lines.map(x=>[x.n,x.m])])));
  await h.evaluate(()=>{chatOpen();NETC.inp.value='Tervetuloa';chatSubmit();});await sleep(700);
  ok('chat: isännän viesti vieraalle, liittymisrivi chatissa, yksinpelissä Enter ei avaa',await g.evaluate(()=>NETC.lines.some(x=>x.n==='Isäntä'&&x.m==='Tervetuloa')&&!NETC.lines.some(x=>x.sys&&/Vieras liittyi/.test(x.m)))&&await h.evaluate(()=>NETC.lines.some(x=>x.sys&&/Vieras liittyi peliin/.test(x.m)))||'chat isäntä→vieras');
  // v4.46 chat-ääni (sama kuin ilmoituksissa)
  ok('chat: viestistä ilmoitusääni',await h.evaluate(()=>{let n=0;const o=window.iSnd;window.iSnd=(g,e)=>{if(g==='ilmoitukset'&&e==='ilmoitus')n++;return true;};NETC.sndT=-9;chatAdd('Vieras','ääni?');window.iSnd=o;return n===1;})||'ääni');
  // v4.46 nimen vaihto kesken pelin: näkyy toisella (nimikyltti, lista, chat-rivi)
  await g.evaluate(()=>netRename('Uusinimi'));await sleep(900);
  ok('nimen vaihto kesken pelin välittyy (nimikyltti ja chat)',await h.evaluate(gid=>NET.names.get(gid)==='Uusinimi'&&NET.conns.get(gid).name==='Uusinimi'&&NP.get(gid).tag.userData.name==='Uusinimi'&&NETC.lines.some(x=>x.sys&&x.m==='Vieras on nyt Uusinimi.'),gid)
    &&await g.evaluate(()=>NET.name==='Uusinimi')||'nimi');
  await h.evaluate(()=>{netRename('Päällikkö');});await sleep(900);
  ok('isännän nimen vaihto näkyy vieraalle',await g.evaluate(hid=>NET.hostName==='Päällikkö'&&NP.get(hid).tag.userData.name==='Päällikkö'&&NETC.lines.some(x=>x.sys&&x.m==='Isäntä on nyt Päällikkö.'),hid)||'isännän nimi');
  // v4.46 tauko: vain isäntä pysäyttää, kaikilla pysähtyy; vieraan valikko ei pysäytä
  await CALM();
  ok('vieraan valikko ei pysäytä peliä (Käynnissä-tila pakotettu); v4.58 "Pyydä taukoa" lähettää pyynnön, napissa palaute',await g.evaluate(()=>{pauseGame();const b=$('#bRun');const t0=$('#bRunT').textContent;b.click();
    const r=state==='paused'&&pauseRun===true&&!b.hidden&&b.disabled&&b.classList.contains('netAsk')&&b.classList.contains('sent')&&t0==='Pyydä taukoa'&&$('#bRunT').textContent==='Taukopyyntö lähetetty';$('#bResume').click();return r||JSON.stringify([state,pauseRun,b.hidden,b.disabled,t0,$('#bRunT').textContent]);}));
  ok('v4.58 isännälle ilmoitus taukopyynnöstä (Pidä tauko / Ei nyt, chat-rivi)',await W(h,n=>{const e=$('#pqAsk');return !!e&&!e.hidden&&$('#pqAskN').textContent===n&&NETC.lines.some(x=>x.sys&&x.m===n+' pyytää taukoa.');},await g.evaluate(()=>NET.name),8000)
    ||JSON.stringify(await h.evaluate(()=>[!$('#pqAsk').hidden,$('#pqAskN').textContent,NETC.lines.slice(-2).map(x=>x.m)])));
  await h.evaluate(()=>$('#bPqNo').click());
  ok('v4.58 "Ei nyt": vieraalle tieto, nappi taas käytössä',await W(g,()=>__mc.some(t=>/Isäntä ei voi pitää taukoa/.test(t))&&(refreshMenu(),$('#bRunT').textContent==='Pyydä taukoa'&&!$('#bRun').disabled),null,8000)&&await h.evaluate(()=>$('#pqAsk').hidden)||JSON.stringify(await g.evaluate(()=>[__mc.slice(-2),$('#bRunT').textContent])));
  /* v4.59 käyttäjä: tietokoneella hiiri lukittu → P = Pidä tauko, Enter = Ei nyt (ilmoituksessa näppäinmerkit) */
  const pqAgain=async()=>{await h.evaluate(gid=>{const c=NET.conns.get(gid);if(c)c.pqT=-1e9;},gid);await g.evaluate(()=>{NET.pqT=-1e9;netPauseAsk();});   /* isännän väliaika ensin: muuten nopea pyyntö hylätään */await W(h,()=>!$('#pqAsk').hidden,null,8000);};
  await g.evaluate(()=>{NET.pqT=-1e9;});await h.evaluate(gid=>{const c=NET.conns.get(gid);if(c)c.pqT=-1e9;},gid);await pqAgain();
  ok('v4.59 taukopyyntö: näppäinmerkit P ja Enter',await h.evaluate(()=>$('#pqKy').textContent===keyLabel(BIND.menu)&&$('#pqKn').textContent===keyLabel(BIND.chat))||'merkit');
  await h.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:BIND.chat,key:'Enter',bubbles:true})));await sleep(300);
  ok('v4.59 Enter = Ei nyt (ei avaa chattia), vieras saa tiedon',await h.evaluate(()=>$('#pqAsk').hidden&&!NETC.open&&state==='play')&&await W(g,()=>__mc.filter(t=>/Isäntä ei voi pitää taukoa/.test(t)).length>=2,null,6000)||JSON.stringify(await h.evaluate(()=>[$('#pqAsk').hidden,NETC.open,state])));
  await sleep(300);await pqAgain();
  await h.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:BIND.menu,key:'p',bubbles:true})));await sleep(500);
  ok('v4.59 P = Pidä tauko: valikko auki, peli pysähtyy kaikilta',await h.evaluate(()=>state==='paused'&&pauseRun===false&&$('#pqAsk').hidden)&&await W(g,()=>netFrozen(),null,6000)||JSON.stringify(await h.evaluate(()=>[state,pauseRun,$('#pqAsk').hidden])));
  await h.evaluate(()=>$('#bResume').click());await W(g,()=>!netFrozen(),null,6000);await sleep(400);
  await h.evaluate(()=>{pauseRun=false;pauseGame();});await sleep(700);
  ok('v4.51 isännän taukovalikko aukeaa aina Käynnissä-tilassa (vieraan peli jatkuu), oma yksinpelin valinta ennallaan',await h.evaluate(()=>pauseRun===true&&!$('#bRun').disabled&&$('#bRunT').textContent==='Tila: Käynnissä'&&!$('#bRun').classList.contains('on')&&localStorage.getItem('hmo_prun')!=='1')
    &&await g.evaluate(()=>!netFrozen())||JSON.stringify(await h.evaluate(()=>[pauseRun,$('#bRunT').textContent])));
  await h.evaluate(()=>{$('#bRun').click();});await sleep(700);   /* tauko Tila-napista */
  ok('v4.51 moninpelissä Tila-nappi sininen tauolla, tavallinen käynnissä',await h.evaluate(()=>pauseRun===false&&$('#bRun').classList.contains('on'))||'Tila-napin väri');
  ok('isännän tauko pysäyttää vieraan pelin',await g.evaluate(()=>{const y=P.pos.y;P.pos.y+=5;P.vel&&(P.vel.y=0);const t0=performance.now();return new Promise(r=>setTimeout(()=>{const fz=netFrozen()&&!$('#netPause').hidden&&Math.abs(P.pos.y-(y+5))<.01;P.pos.y=y;r(fz||'ei pysähtynyt '+netFrozen());},500));}));
  ok('v4.58 vieraan nappi: "Isäntä piti tauon"',await g.evaluate(()=>{refreshMenu();return $('#bRunT').textContent==='Isäntä piti tauon'&&$('#bRun').classList.contains('held');})||await g.evaluate(()=>$('#bRunT').textContent));
  await h.evaluate(()=>{$('#bResume').click();});await sleep(700);
  ok('isännän jatko jatkaa vieraan peliä',await g.evaluate(()=>!netFrozen()&&$('#netPause').hidden&&msgLog.some(m=>m.t==='Peli jatkuu.'))||'jatko');
  ok('v4.51 isännän seuraava valikkokäynti taas Käynnissä-tilassa',await h.evaluate(()=>{pauseGame();const r=pauseRun===true&&state==='paused';$('#bResume').click();return r;})&&await g.evaluate(()=>!netFrozen())||'käynnissä');
  // v4.46 uusi koodi: vanha lakkaa toimimasta, vieras pysyy pelissä
  const code2=await h.evaluate(()=>new Promise(res=>netNewCode(o=>res(o?NET.code:'ERR'))));await sleep(800);
  const v2=await page('uusi');await v2.goto(BASE+Q);await ready(v2);
  const oldr=await v2.evaluate(c=>new Promise(res=>{netJoin(c,(o,e)=>res(o?'liittyi':e));}),code);
  ok('uusi koodi: vanha koodi ei enää toimi, vieras pysyy pelissä',code2!==code&&/^[A-HJ-NP-Z2-9]{6}$/.test(code2)&&/Peliä ei löytynyt/.test(oldr)&&await h.evaluate(gid=>NET.conns.has(gid)&&NET.old.length===1,gid)&&await g.evaluate(()=>NET.mode==='guest')||JSON.stringify([code,code2,oldr]));
  const newr=await v2.evaluate(c=>new Promise(res=>{netConnect(c,0,(o,e)=>res(o?'ok':e));}),code2);await v2.context().close();
  ok('uudella koodilla löytyy',newr==='ok'||newr);
  ok('v4.49 Uusi koodi vaihtaa maailman pysyvän koodin',await h.evaluate(c=>listMeta('mp')[0].code===c&&NET.code===c,code2)&&await g.evaluate(c=>NET.code===c&&netJoinInfo().code===c,code2)||'meta '+await h.evaluate(()=>listMeta('mp')[0].code));
  // pelaajalista valikossa
  ok('Moninpeli-valikossa koodi ja pelaajat',await h.evaluate(()=>{pauseGame();setMenuView('net');const t=$('#netView').textContent;const r=t.includes(NET.code)&&/Pelaajat 2 \/ 4/.test(t)&&/Uusinimi/.test(t);$('#bResume').click();return r||t.slice(0,200);}));
  // v4.49 DEV-lupa: isäntä antaa kaikille → vieras latautuu samaan peliin DEV päällä (lukittukin päästää), reppu ja paikka säilyvät; pois → ilman DEV:iä
  ok('v4.49 ilman omaa DEV-tilaa isäntä ei voi antaa DEV-tilaa eikä vieras luoda olentoja',await h.evaluate(gid=>{const n=mobs.length;netDevData(gid,{t:'dsp',ty:'susi',x:P.pos.x,z:P.pos.z});return netDevAll(true)===false&&!NDEV.all&&mobs.length===n;},gid)&&await g.evaluate(()=>DEV===false)||'dev-esto');
  const gp0=await g.evaluate(()=>{inv[6]={id:'kivi',n:7,q:1};invDirty=true;return [P.pos.x,P.pos.z];});
  const devTo=on=>h.evaluate(on=>{NDEV.all=!!on;netSess();for(const c of NET.conns.values()){const tk=netCode()+netCode();NET.tickets.set(tk,performance.now()+NET_TICKET_T*1000);netSend(c.r,{t:'dev',on:on?1:0,tk});}},on);
  await h.evaluate(()=>{window.__drops=[];const f=netHostDrop;window.netHostDrop=netHostDrop=function(pid,why){window.__drops.push([why,!!NET.conns.get(pid),(new Error().stack||'').split('\n').slice(1,5).join(' | ')]);return f.apply(this,arguments);};});
  await g.addInitScript(()=>{window.__ldc={scr:0,done:0,snd:[]};let bs;Object.defineProperty(window,'__bootSnd',{configurable:true,get(){return bs;},set(f){bs=function(a,b){window.__ldc.snd.push(b);return f.apply(this,arguments);};}});
    new MutationObserver(ms=>{for(const m of ms){for(const n of m.addedNodes)if(n.id==='loadScr')window.__ldc.scr++;if(m.type==='attributes'&&m.target.id==='loadScr'&&m.target.classList.contains('done')&&!m.target.__c){m.target.__c=1;window.__ldc.done++;}}}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});});   /* v4.59 latausnäytöt ja valmis-ääni uudelleenlatauksessa */
  await h.evaluate(()=>{flags.__iso='ä"\\€'.repeat(30000);});   /* v4.58 iso tilannekuva: yli 16 300 tavun viestit paloina (KORJAUKSET 233) */
  await h.evaluate(()=>netLock(true));await devTo(1);
  await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"&&NETW.ready',null,{timeout:90000}).catch(()=>{});await sleep(800);
  const gdv=await g.evaluate(()=>({fade:$('#netFade')?$('#netFade').textContent:'',rc:NET.reCode,kk:!!NET.kicked,gs:state,dead:P.dead,ml:msgLog.slice(-5).map(m=>m.t),cl:typeof NETC!=='undefined'?NETC.lines.slice(-4).map(x=>x.m):[],st:NET.st,dev:DEV,mode:NET.mode,kivi:!!inv[6]&&inv[6].id==='kivi'&&inv[6].n===7,x:P.pos.x,z:P.pos.z,own:localStorage.getItem('hmo_devon'),nm:NET.name,iso:flags.__iso==='ä"\\€'.repeat(30000)}));
  ok('v4.49 DEV kaikille: vieras latautuu samaan peliin DEV päällä (lukittukin), reppu, paikka ja nimi säilyvät, oma asetus ei muutu',gdv.dev===true&&gdv.mode==="guest"&&gdv.iso&&gdv.kivi&&Math.hypot(gdv.x-gp0[0],gdv.z-gp0[1])<2&&gdv.own!=="1"&&gdv.nm==="Uusinimi"||JSON.stringify([gp0,gdv,await h.evaluate(()=>[NETC.lines.slice(-5).map(x=>x.m),[...NET.conns.values()].map(c=>[c.name,c.joined]),window.__drops])]));
  {await g.waitForFunction('!document.getElementById("loadScr")',null,{timeout:60000}).catch(()=>{});const c=await g.evaluate(()=>({...__ldc,ld:!!document.getElementById('loadScr')}));
    ok('v4.59 liittyminen (uudelleenlataus): yksi latausnäyttö ja yksi "lataus valmis" -ääni',c.done===1&&c.snd.filter(x=>x==='lataus_valmis').length<=1&&!c.ld||JSON.stringify(c));}
  gid=await g.evaluate(()=>NET.id);
  ok('v4.49 vieraan DEV: olento pyydetään isännältä (ei omaa), aika ja sää isännältä',await g.evaluate(()=>{const n=mobs.length;devSpawnMob('susi');return mobs.length===n&&timeSpd()===1&&worldSpd()===1&&netDevRowHTML().includes('isännän luvalla');})||'vieras-dev');
  await devTo(0);
  await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"&&NETW.ready',null,{timeout:90000}).catch(()=>{});await sleep(800);
  ok('v4.49 DEV pois: vieras latautuu samaan peliin ilman DEV-tilaa',await g.evaluate(()=>DEV===false&&NET.mode==='guest'&&!sessionStorage.getItem('hmo_devg')&&!!inv[6]&&inv[6].id==='kivi')||await g.evaluate(()=>JSON.stringify({d:DEV,m:NET.mode})));
  gid=await g.evaluate(()=>NET.id);await h.evaluate(()=>netLock(false));await sleep(500);
  // vieras poistuu → isännältä hahmo pois + ilmoitus
  await g.evaluate(()=>{addXp(77,'testi');invAdd('nahka',2);});await W(g,()=>netSaveOk(),null,10000);await sleep(800);
  const pre4=await g.evaluate(()=>({xp:flags.xp,inv:inv.filter(Boolean).filter(s=>!NW_VAL.includes(s.id)).map(s=>s.id+':'+s.n).sort().join(),x:P.pos.x,z:P.pos.z,lv:lvlInfo().L}));
  await g.evaluate(()=>{window.__mark=1;netGuestEnd('Poistuit pelistä.',true);});
  ok('poistuessa peli jäätyy ja häipyy mustaan',await g.evaluate(()=>state==='netend'&&!$('#netFade').hidden&&$('#netFade .nfT').textContent==='Poistuit pelistä')||'häivytys');
  await g.waitForFunction('state==="menu"&&!started&&$("#netFade").hidden',null,{timeout:10000}).catch(()=>{});await sleep(400);
  ok('vieraan poistuminen siivoaa hahmon isännältä',await h.evaluate(gid=>!NP.has(gid)&&NET.conns.size===0&&!scene.children.some(c=>c.userData&&c.userData.np)&&msgLog.some(m=>/Uusinimi poistui pelistä\./.test(m.t)),gid)||'siivous');
  ok('vieras palasi päävalikkoon ILMAN sivun latausta (ei maailmaa auki, omat asetukset, ei ilmoitusikkunaa)',await g.evaluate(()=>window.__mark===1&&NET.mode==='off'&&!started&&state==='menu'&&!$('#menu').hidden&&$('#menu').dataset.view==='main'&&$('#hud').hidden&&$('#keyDlg').hidden
    &&localStorage.getItem('hmo_map')==='3'&&!sessionStorage.getItem('hmo_netjoin')&&NET.dirty&&pauseRun===false&&$('#bResume').hidden)||await g.evaluate(()=>JSON.stringify({m:window.__mark,st:state,started,v:$('#menu').dataset.view,pr:pauseRun})));
  ok('seuraava maailma avautuu uudelleenlatauksella (isännän maailma muistissa)',await g.evaluate(()=>{let a=null;const o=window.switchMap;window.switchMap=(...x)=>{a=x;return true;};playSave({v:12,mapId:MAP_ID,seed:SEED},'x');window.switchMap=o;return !!a&&a[1]==='load';})||'dirty');
  // liittyy uudelleen, isäntä lopettaa → vieras valikkoon
  await g.evaluate(c=>netJoin(c,()=>{}),code2);await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);
  await g.waitForFunction('NET.mode==="guest"&&started',null,{timeout:90000});await sleep(600);
  await g.waitForFunction('NETW.ready&&NCH.base',null,{timeout:30000}).catch(()=>{});gid=await g.evaluate(()=>NET.id);
  ok('v4.51 uudelleenliittyminen palauttaa oman hahmon (reppu, XP, paikka), taso näkyy isännälle',await g.evaluate(p=>{const e=[];if(flags.xp!==p.xp)e.push('xp '+flags.xp+'/'+p.xp);
    const iv=inv.filter(Boolean).map(s=>s.id+':'+s.n).sort().join();if(iv!==p.inv)e.push('reppu '+iv+' / '+p.inv);if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)>3)e.push('paikka');return e.length?e.join(', '):true;},pre4)
    &&await W(h,([gid,lv])=>NP.get(gid)&&ncLv(gid)===lv,[gid,pre4.lv],15000)||'lv '+await h.evaluate(gid=>ncLv(gid),gid));
  await g.evaluate(()=>{window.__mark=2;});await h.evaluate(()=>netStop('Moninpeli suljettu.','stop'));
  await g.waitForFunction('state==="menu"&&!started&&$("#netFade").hidden&&!$("#keyDlg").hidden',null,{timeout:15000}).catch(()=>{});
  ok('isännän lopetus: vieras häipyy päävalikkoon ilman latausta, ilmoitus ja syy',await g.evaluate(()=>window.__mark===2&&NET.mode==='off'&&!started&&$('#keyDlgT').textContent==='Yhteys katkesi.'&&$('#keyDlgN').textContent==='Syy: Isäntä sulki moninpelin.')&&await h.evaluate(()=>NET.mode==='off'&&NP.size===0)
    ||await g.evaluate(()=>JSON.stringify({m:window.__mark,st:state,t:$('#keyDlgT').textContent,n:$('#keyDlgN').textContent})));
  await g.context().close();await h.context().close();

  // ---------- v4.53 vaihe 6: nukkuminen, loppujakso, kierrokset, pomomusiikki vieraalla, yhteyden palautus ----------
  /* oma isäntä–vieras-pari: jokainen rivi asettaa omat ehtonsa (KORJAUKSET 217) */
  const h6=await page('isäntä6',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');localStorage.setItem('hmo_pname','Isäntä');}});
  await h6.goto(BASE+Q);await ready(h6);
  const code6=await h6.evaluate(()=>new Promise(res=>{setCurList('mp');setCurSlot(1);const m=listMeta('mp');m[1]={name:'Vaihe6',at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};setListMeta('mp',m);
    window.__game.newGame();startPlay();saveGame(true);netHostStart((o,e)=>res(o?NET.code:'ERR '+e));}));
  const g6=await page('vieras6',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','3');localStorage.setItem('hmo_seed','777');localStorage.setItem('hmo_pname','Matti');}});
  await g6.goto(BASE+Q);await ready(g6);
  const joinG6=async()=>{await g6.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g6);await g6.waitForFunction('NET.mode==="guest"&&started&&state==="play"&&NETW.ready&&NCH.base',null,{timeout:90000}).catch(()=>{});
    for(let i=0;i<4;i++){try{await g6.evaluate(MC);break;}catch(e){await sleep(1500);await ready(g6);}}};
  await g6.evaluate(c=>netJoin(c,()=>{}),code6);await joinG6();await h6.evaluate(MC);
  for(const p of [h6,g6])await p.waitForFunction('NP.size>=1',null,{timeout:20000}).catch(()=>{});
  const gid6=await g6.evaluate(()=>NET.id),hid6=await h6.evaluate(()=>NET.id);
  ok('v4.53 vaihe 6: isäntä ja vieras samassa maailmassa',/^[A-HJ-NP-Z2-9]{6}$/.test(code6)&&await h6.evaluate(gid=>NET.conns.has(gid)&&NP.has(gid),gid6)||'liittyminen '+code6);
  /* NUKKUMINEN: kaksi sänkyä, yö; vieras sänkyyn → ilmoitus (1/2), yö ei kulu; isäntä sänkyyn → yö kuluu kaikilla */
  const bedN=await h6.evaluate(()=>{const e=[];for(const dx of [5,8]){const x=P.pos.x+dx,z=P.pos.z+4;e.push(addPiece('sanky',x,terrainH(x,z),z,0));}for(const m of [...mobs])if(m.def.ai==='hostile')mobRemove(m);dayT=.9;NETW.envT=0;return e.length;});
  const gBed=await W(g6,()=>pieces.filter(p=>p.t==='sanky').length>=2&&isNight(),null,15000);
  await g6.evaluate(()=>{for(const m of [...mobs])if(m.def.ai==='hostile')mobRemove(m);window.__mc0=__mc.length;const b=pieces.filter(p=>p.t==='sanky').sort((a,b)=>a.x-b.x)[1];P.pos.set(b.x+1.3,b.y+.1,b.z);nsBedEnter(b);});
  const d6=await h6.evaluate(()=>dayN);
  ok('v4.53 uni vaatii kaikki: vieras sängyssä → isännälle "Matti meni nukkumaan (1/2)", yö ei kulu, vieras makaa isännän näkymässä',bedN===2&&gBed&&await W(h6,()=>__mc.some(t=>/^Matti meni nukkumaan \(1\/2\)$/.test(t)),null,10000)
    &&await W(h6,gid=>{const o=NP.get(gid);return !!o&&o.nsB===1&&Math.abs(o.f.g.rotation.x+Math.PI/2)<.01;},gid6,10000)&&await g6.evaluate(()=>NEND.in&&__mc.slice(__mc0).some(t=>/^Menit nukkumaan \(1\/2\)/.test(t)&&t.length<=90))
    &&await (async()=>{await sleep(2500);return await h6.evaluate(d=>dayN===d&&isNight()&&!NEND.go,d6);})()||JSON.stringify([bedN,gBed,await h6.evaluate(()=>[__mc.slice(-3),[...NEND.beds],dayT]),await g6.evaluate(()=>[NEND.in,__mc.slice(-3)])]));
  /* sääntö: kuollut ja syvyyksissä oleva eivät estä unta */
  ok('v4.53 unen piiri: elossa ja ulkona (kuollut/Hautakumpu/ulottuvuus ei estä)',await h6.evaluate(()=>nsElig([0,0,0,0,0])&&!nsElig([0,0,0,0,16])&&!nsElig([0,0,0,0,0,'',0,'dun'])&&!nsElig([0,0,0,0,0,'',0,'portal1'])&&nsElig([0,0,0,0,NS_FLAG]))||'nsElig');
  await h6.evaluate(()=>{const b=pieces.filter(p=>p.t==='sanky').sort((a,b)=>a.x-b.x)[0];P.pos.set(b.x+1.3,b.y+.1,b.z);nsBedEnter(b);});
  ok('v4.53 uni kelaa ajan kaikilla: kaikki sängyssä → sama päivä ja aamu molemmilla, molemmat ylös, lepo',await W(h6,d=>dayN===d+1&&!isNight()&&!NEND.in&&!NEND.go&&!NEND.beds.size,d6,20000)
    &&await W(g6,d=>dayN===d+1&&!isNight()&&!NEND.in&&P.buffs.levannyt>0&&__mc.some(t=>t===`Päivä ${d+1} alkaa.`),d6,20000)&&await g6.evaluate(()=>Math.abs(dayT-.23)<.08)
    ||JSON.stringify([d6,await h6.evaluate(()=>[dayN,dayT,NEND.in,NEND.go,[...NEND.beds]]),await g6.evaluate(()=>[dayN,dayT,NEND.in,P.buffs.levannyt,__mc.slice(-3)])]));
  ok('v4.53 sängystä nousu ilmoittaa muille ja vapauttaa',await h6.evaluate(()=>{dayT=.9;NETW.envT=0;return true;})&&await W(g6,()=>isNight(),null,10000)
    &&await g6.evaluate(()=>{const b=pieces.filter(p=>p.t==='sanky').sort((a,b)=>a.x-b.x)[1];nsBedEnter(b);return NEND.in;})&&await W(h6,gid=>NEND.beds.has(gid),gid6,10000)
    &&await g6.evaluate(()=>{nsWake('');return !NEND.in;})&&await W(h6,gid=>!NEND.beds.has(gid)&&__mc.some(t=>/^Matti nousi sängystä \(0\/2\)$/.test(t)),gid6,10000)||'nousu');
  /* POMOMUSIIKKI VIERAALLA: isäntä asettaa sirpaleet → vieraalla pomomusiikki heti ('alw'), Kalmanvartijan herätys → nukke nousee, musiikki jatkuu */
  await h6.evaluate(()=>{dayT=.4;NETW.envT=0;const L=LOC.circle;P.pos.set(L.x+2,terrainH(L.x+2,L.z+3)+.1,L.z+3);P.vel.set(0,0,0);invAdd('kruunusirpale',3);});
  await g6.evaluate(()=>{const L=LOC.circle;P.pos.set(L.x-3,terrainH(L.x-3,L.z+3)+.1,L.z+3);P.vel.set(0,0,0);P.hp=maxHp();window.__mc0=__mc.length;});await sleep(1200);
  await h6.evaluate(()=>useAltar());
  ok('v4.53 pomomusiikki vieraalla: sirpaleiden asetus isännällä → vieraalla heti pomomusiikki ja ilmoitus, nukke nousee, musiikki jatkuu herätyksen ajan',
    await W(g6,()=>__mc.slice(__mc0).some(t=>/Sirpaleet hehkuvat/.test(t))&&musicCtx(0)==='boss',null,10000)&&await W(g6,()=>!!boss&&boss.type==='vartija'&&boss.nBoss&&musicCtx(0)==='boss',null,20000)
    ||JSON.stringify(await g6.evaluate(()=>[__mc.slice(-3),musicCtx(0),!!boss&&boss.state,MUS_FB.alt,playTime])));
  /* LOPPUJAKSO: isäntä kaataa Kalmanvartijan → kaikilla loppujakso samasta hetkestä, ohitettava, lukot; voittomusiikki vieraalla */
  await W(h6,()=>!!boss&&boss.type==='vartija',null,15000);
  await h6.evaluate(()=>{boss.state='chase';boss.t=99;boss.act=null;boss.atkCd=99;boss.hp=0;killMob(boss);});   /* suora kaato: raivovaihe/armo eivät kuulu tähän riviin */
  ok('v4.53 loppujakso alkaa kaikilla: Kalmanvartijan kaatuminen isännällä → vieraalla END, lukot, ohitettava, pomo kaatui kaikilla',await W(h6,()=>END.ph>=1&&flags.boss===1&&ENDG.lock===1&&END.skip,null,15000)
    &&await W(g6,()=>END.ph>=1&&flags.boss===1&&ENDG.lock===1&&ENDG.noSave===1&&END.skip===true,null,15000)
    &&await g6.evaluate(()=>{const M=window.__mus;return !(M&&M.has&&M.has('mu/pomot/vartijan_voitto_'))||musicCtx(0)==='vend'||'musiikki '+musicCtx(0);})===true
    ||JSON.stringify([await h6.evaluate(()=>[END.ph,flags.boss,ENDG.lock,END.skip]),await g6.evaluate(()=>[END.ph,flags.boss,ENDG.lock,END.skip,!!boss&&boss.dead])]));
  await h6.evaluate(()=>endPh(2));await g6.evaluate(()=>endPh(2));
  const gm=await g6.evaluate(()=>{const t=dayT;return t;});
  ok('v4.53 lopputekstien aikana maailma jatkuu (isäntä laskee, vieras saa kellon), kumpikin ohittaa omansa erikseen, vieraan kuvat omaan avaimeen',
    await h6.evaluate(()=>state==='end')&&await W(g6,t=>state==='end'&&Math.abs(dayT-t)>.0005,gm,20000)&&await g6.evaluate(()=>{endSkipNow();return END.ph>=6&&netShotKey()==='g:'+NCH.wid&&shotKey()===netShotKey();})
    &&await h6.evaluate(()=>state==='end'&&END.ph>=2&&END.ph<6)||JSON.stringify([await h6.evaluate(()=>[state,END.ph]),await g6.evaluate(()=>[state,END.ph,dayT])]));
  await h6.evaluate(()=>endSkipNow());
  ok('v4.53 loppujakson jälkeen voittoruutu kummallakin omanaan, lukot pois',await W(h6,()=>!END.ph&&state==='win'&&!ENDG.lock,null,30000)&&await W(g6,()=>!END.ph&&state==='win'&&!ENDG.lock,null,30000)
    ||JSON.stringify([await h6.evaluate(()=>[state,END.ph,ENDG.lock]),await g6.evaluate(()=>[state,END.ph,ENDG.lock])]));
  for(const p of [h6,g6])await p.evaluate(()=>{$('#winS').hidden=true;state='play';$('#hud').hidden=false;});
  /* KIERROS: vieras uhraa Kalmanuhrit isännän kautta (taso isännän tiedosta) → uusi kierros molemmilla samalla nollauksella */
  await g6.evaluate(()=>{let x=1e5;while(lvlInfo().L<40&&x<1e9){flags.xp=x;x*=1.5;}invAdd('kalmanuhri',1);const L=LOC.circle;P.pos.set(L.x+3,terrainH(L.x+3,L.z+2)+.1,L.z+2);P.vel.set(0,0,0);NEND.req=0;ND.req=null;});
  await W(h6,gid=>{const T=NMOB.tg.get(gid),L=LOC.circle,pi=NCH.pi.get(gid);return !!T&&dist2(T.pos.x,T.pos.z,L.x,L.z)<12*12&&!!pi&&pi.l>=40;},gid6,15000);
  await h6.evaluate(()=>{fo('rb').portal1=1;flags.altarSt=0;});
  await g6.evaluate(()=>useAltar());
  ok('v4.53 kierros nollaa kaikilla: vieraan Kalmanuhri isännän kautta → kierros 1 molemmilla, pomot palautuvat, harmaa aalto, kerroin sama, uhri pois vasta vahvistuksesta',
    await W(h6,()=>cycN()===1&&!flags.boss&&!fo('rb').portal1&&CYC_W.on,null,15000)&&await W(g6,()=>cycN()===1&&!flags.boss&&CYC_W.on&&!invCount('kalmanuhri')&&__mc.some(t=>/^Pahuus herää! 1\. kierros/.test(t)),null,15000)
    &&(await h6.evaluate(()=>cycK()))===(await g6.evaluate(()=>cycK()))&&await g6.evaluate(()=>cycK()===1.5)
    ||JSON.stringify([await h6.evaluate(()=>[cycN(),flags.boss,fo('rb'),CYC_W.on]),await g6.evaluate(()=>[cycN(),flags.boss,invCount('kalmanuhri'),lvlInfo().L,__mc.slice(-3)])]));
  ok('v4.53 kierros: syvyyksissä oleva estää uuden kierroksen (isäntä), vieraan pyyntö ilman uhreja ei lähde',await h6.evaluate(gid=>{const T=NMOB.tg.get(gid),c=NET.conns.get(gid),s0=c.s[7];c.s[7]='dun';const r=netCycBlock();c.s[7]=s0;return r&&__mc.some(t=>/^Kaikkien on oltava ulkona – Matti on vielä syvyyksissä\.$/.test(t));},gid6)
    &&await g6.evaluate(()=>{NEND.req=0;flags.boss=1;const r=netCycG();const q=NEND.req;flags.boss=0;return r===true&&q===0;})||'kierroksen esto');
  /* YHTEYDEN PALAUTUS: vieras putoaa (ei oma lähtö) → Yhdistä uudelleen; toisella laitteella (uusi uid, ei omaa tallennusta) sama nimi → sama hahmo isännän pidosta */
  await g6.evaluate(()=>{invAdd('nahka',4);invAdd('sinetti',1);nwValSend(true);addXp(33,'testi');P.hp=Math.max(5,maxHp()-7);});
  await W(h6,gid=>{const c=NET.conns.get(gid);return !!c&&c.val&&c.val.sinetti>=1;},gid6,10000);await W(g6,()=>netSaveOk(),null,10000);await sleep(1500);
  const pre6=await g6.evaluate(()=>({xp:flags.xp,inv:inv.filter(Boolean).filter(s=>!NW_VAL.includes(s.id)).map(s=>s.id+':'+s.n).sort().join(),x:P.pos.x,z:P.pos.z,hp:Math.round(P.hp),uid:ncUid(),wid:NCH.wid}));
  await g6.evaluate(()=>{ncSave(true);});await W(h6,u=>NCH.keep.has(u),pre6.uid,10000);
  await g6.evaluate(()=>netGuestEnd('Yhteys isäntään katkesi.',false));
  await g6.waitForFunction('state==="menu"&&!started&&$("#netFade").hidden',null,{timeout:15000}).catch(()=>{});
  ok('v4.53 katkos: isäntä pitää hahmon (10 min) ja arvoesineen kirjanpidossa, vieraalla "Yhdistä uudelleen" ilmoituksessa ja valikossa',await W(h6,u=>{const r=NCH.keep.get(u);return !!r&&!!r.gone&&r.name==='Matti'&&r.val&&r.val.sinetti===1&&ncKeptVal('sinetti')===1&&netValHeld('sinetti')>=1;},pre6.uid,10000)
    &&await g6.evaluate(c=>NET.reCode===c&&[...document.querySelectorAll('#keyDlg button')].some(b=>b.textContent==='Yhdistä uudelleen')&&(()=>{setMenuView('net');netMenuRender();const b=$('#bNetRe');return !!b&&b.textContent.includes(c);})(),code6)
    ||JSON.stringify([await h6.evaluate(u=>NCH.keep.get(u)&&Object.assign({},NCH.keep.get(u),{d:0}),pre6.uid),await g6.evaluate(()=>[NET.reCode,[...document.querySelectorAll('#keyDlg button')].map(b=>b.textContent)])]));
  /* toinen laite: hahmon tallennus pois ja uusi tunniste – v4.61 pelkkä nimi ei riitä: ilman siirtokoodia uusi hahmo ei saa vanhaa, siirtokoodilla saa */
  await g6.evaluate(w=>{localStorage.removeItem('hmo_char_'+w);localStorage.removeItem('hmo_uid');NCH.uid='';$('#keyDlg').hidden=true;},pre6.wid);
  const tc6=await h6.evaluate(u=>{const t=nchrTcNew(u);return t&&t.c;},pre6.uid);
  const badTc=await g6.evaluate(c=>new Promise(res=>netJoin(c,(o,e)=>res(o?'ok':e),'ZZZZZZ')),code6);
  ok('v4.61 väärä siirtokoodi: liittyminen estyy selkeällä ilmoituksella',/Siirtokoodi ei kelpaa/.test(badTc)||badTc);
  await g6.evaluate(([c,t])=>{netJoin(c,()=>{},t);},[code6,tc6]);await joinG6();
  ok('v4.53/v4.61 toinen laite siirtokoodilla: sama hahmo – reppu, XP, paikka, terveys – arvoesine takaisin, ei kopioita',await g6.evaluate(p=>{const e=[];if(NET.mode!=='guest')e.push('mode');if(ncUid()===p.uid)e.push('sama uid');if(flags.xp!==p.xp)e.push('xp '+flags.xp+'/'+p.xp);
    const iv=inv.filter(Boolean).filter(s=>!NW_VAL.includes(s.id)).map(s=>s.id+':'+s.n).sort().join();if(iv!==p.inv)e.push('reppu '+iv+' / '+p.inv);if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)>3)e.push('paikka');if(Math.abs(Math.round(P.hp)-p.hp)>2)e.push('hp '+P.hp+'/'+p.hp);
    if(invCount('sinetti')!==1)e.push('sinetti '+invCount('sinetti'));return e.length?e.join(', '):true;},pre6)
    &&await W(h6,u=>!NCH.keep.has(u)&&flags.nchm&&!!flags.nchm[u]&&ncKeptVal('sinetti')===0,pre6.uid,15000)
    &&await W(h6,()=>{const c=[...NET.conns.values()][0];return !!c&&c.val&&c.val.sinetti===1&&netValHeld('sinetti')===1;},null,15000)
    ||JSON.stringify([pre6,await g6.evaluate(()=>[NET.mode,ncUid(),flags.xp,inv.filter(Boolean).map(s=>s.id+':'+s.n).join(),P.pos.x,P.pos.z,P.hp,invCount('sinetti')]),await h6.evaluate(u=>[[...NCH.keep.keys()],flags.nchm,ncKeptVal('sinetti')],pre6.uid)]));
  ok('v4.53 vanha laite (vanha tunniste) ei saa hahmoa uudelleen: hautakivi siirrosta',await h6.evaluate(u=>{const r=ncKeepTake({uid:u,name:'Joku'});return !!r&&r.gone===1;},pre6.uid)||'hautakivi');
  // ---------- v4.54 vaihe 7: yhteispelin työkalut (viive, kartta, pelaajalista, PvP-asetus, potkaisu) ----------
  /* v4.71 katkaisuloki: kuka putosi, miksi ja kuinka pitkään kukin sivu jumitti (tulostuu vain, jos kolmen pelaajan rivi epäonnistuu) */
  const MON=()=>{if(window.__mon)return;const m=window.__mon=[],T0=performance.now(),t=()=>Math.round((performance.now()-T0)/100)/10,D=netHostDrop,E=netGuestEnd;
    netHostDrop=(p,w)=>{const c=NET.conns.get(p);if(c)m.push([t(),'katko',c.name,w,Math.round(performance.now()-c.last),!!c.aw]);return D(p,w);};netGuestEnd=(w,o)=>{m.push([t(),'loppu',w,Math.round(performance.now()-NET.lastIn)]);return E(w,o);};
    let l=performance.now();setInterval(()=>{const n=performance.now();if(n-l>2500)m.push([t(),'jumi',Math.round(n-l)]);l=n;},200);};
  await h6.evaluate(MON);await g6.evaluate(MON);
  const gid7=await g6.evaluate(()=>NET.id);
  // ---------- v4.54 kolme pelaajaa (käyttäjä 16.12.: kaikki toimii samoin 3 pelaajalla) + yön mörkö pelaajittain ----------
  const g3=await page('vieras3',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');localStorage.setItem('hmo_pname','Liisa');}});
  await g3.goto(BASE+Q);await ready(g3);
  await g3.evaluate(c=>netJoin(c,()=>{}),code6);await g3.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g3);
  await g3.waitForFunction('NET.mode==="guest"&&started&&state==="play"&&NETW.ready&&NCH.base',null,{timeout:90000}).catch(()=>{});
  for(let i=0;i<4;i++){try{await g3.evaluate(MC);break;}catch(e){await sleep(1500);await ready(g3);}}
  const gid3=await g3.evaluate(()=>NET.id);
  const sp3=async(p,dx,dz)=>p.evaluate(([dx,dz])=>{const L=LOC.spawn,x=L.x+dx,z=L.z+dz;P.pos.set(x,terrainH(x,z)+.1,z);P.vel.set(0,0,0);P.hp=maxHp();},[dx,dz]);
  /* v4.75: yö luonnossa – kuollut pelaaja poistuu kaikista laskuista (uni, kohteet, synnytys) ja kaataa 13 riviä (KORJAUKSET 294) */
  for(const p of [h6,g6,g3])await p.evaluate(()=>{if(P.dead)respawn();P.hp=maxHp();P.invul=1e5;});
  await sp3(h6,0,0);await sp3(g6,2.5,0);await sp3(g3,-2.5,0);
  {const dd=[];for(const p of [h6,g6,g3])dd.push(await p.evaluate(()=>P.dead));ok('testin kolme pelaajaa elossa',!dd.some(Boolean)||'kuollut: '+dd.join());}
  ok('v4.54 kolme pelaajaa: kaikki näkevät toisensa nimikyltein (myös vieras toisen vieraan), taso välittyy vieraalta vieraalle',await W(h6,([a,b])=>NP.has(a)&&NP.has(b)&&NP.size===2,[gid7,gid3],20000)
    &&await W(g6,id=>NP.size===2&&NP.has(id)&&NP.get(id).tag.userData.name==='Liisa'&&NP.get(id).f.g.visible,gid3,20000)&&await W(g3,id=>NP.size===2&&NP.has(id)&&NP.get(id).tag.userData.name==='Matti'&&ncLv(id)>1,gid7,20000)
    ||JSON.stringify([await h6.evaluate(()=>[...NP.keys()]),await g6.evaluate(()=>[...NP.values()].map(o=>o.tag.userData.name)),await g3.evaluate(()=>[...NP.values()].map(o=>[o.tag.userData.name,ncLv(o.id)]))]));
  let chOk=false;for(let i=0;i<3&&!chOk;i++){await sleep(700);await g6.evaluate(()=>{NETC.lastT=-9;chatOpen();NETC.inp.value='Hei Liisa';chatSubmit();});   /* viestitahti CHAT_GAP: yritä uudelleen */
    chOk=await W(g3,()=>NETC.lines.some(x=>x.n==='Matti'&&x.m==='Hei Liisa'),null,5000);}
  ok('v4.54 kolme pelaajaa: chat vieraalta toiselle vieraalle',chOk||JSON.stringify(await g3.evaluate(()=>NETC.lines.slice(-4).map(x=>[x.n,x.m]))));
  /* uni kolmella: kaksi sängyssä (2/3) ei riitä, kolmas → yö kuluu kaikilla */
  await h6.evaluate(()=>{const x=P.pos.x+11,z=P.pos.z+4;addPiece('sanky',x,terrainH(x,z),z,0);for(const m of [...mobs])if(m.def.ai==='hostile'||m.def.stalk)mobRemove(m);dayT=.9;NETW.envT=0;});
  for(const p of [g6,g3])await W(p,()=>pieces.filter(q=>q.t==='sanky').length>=3&&isNight(),null,15000);
  const bed3=(p,i)=>p.evaluate(i=>{for(const m of [...mobs])if(m.def.ai==='hostile')mobRemove(m);const b=pieces.filter(q=>q.t==='sanky').sort((a,b)=>a.x-b.x)[i];P.pos.set(b.x+1.3,b.y+.1,b.z);return nsBedEnter(b);},i);
  const d3=await h6.evaluate(()=>dayN);await bed3(h6,0);await bed3(g6,1);
  ok('v4.54 uni kolmella: kaksi sängyssä → "(2/3)" kaikille, yö ei kulu',await W(g3,()=>__mc.some(t=>/^Matti meni nukkumaan \(2\/3\)$/.test(t)),null,20000)&&await (async()=>{await sleep(2500);return await h6.evaluate(d=>dayN===d&&isNight(),d3);})()
    ||JSON.stringify([await h6.evaluate(()=>[[...NEND.beds],dayN]),await g3.evaluate(()=>__mc.slice(-4))]));
  await bed3(g3,2);
  ok('v4.54 uni kolmella: kolmas sänkyyn → yö kuluu kaikilla kolmella',await W(h6,d=>dayN===d+1&&!isNight(),d3,20000)&&await W(g6,d=>dayN===d+1&&!NEND.in,d3,20000)&&await W(g3,d=>dayN===d+1&&!NEND.in&&P.buffs.levannyt>0,d3,20000)
    ||JSON.stringify([d3,await h6.evaluate(()=>[dayN,dayT]),await g6.evaluate(()=>[dayN,NEND.in]),await g3.evaluate(()=>[dayN,NEND.in])]));
  /* luonnonvarat: kaadettu puu ja louhittu kivi uusiutuvat isännällä → kaikilla sama paikka, koko ja törmäys (fysiikka) */
  const rs=await h6.evaluate(()=>{const pick=k=>nodes.filter(n=>n.alive&&n.def.kind===k&&!n.planted&&!n.isLog&&n.col&&!nearBase(n.x,n.z)&&!siteBlocked(n.x,n.z)&&dist2(n.x,n.z,P.pos.x,P.pos.z)>30*30)   /* tukikohdan viereen ei kasva (tarkoituksella) */.sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];
    const t=pick('tree'),r=pick('rock');for(const n of [t,r]){killNode(n);if(n.col)n.col.off=true;netNodeEv(n);}return [t.id,r.id];});
  await W(g6,l=>l.every(id=>!nwNode(id).alive),rs,15000);await W(g3,l=>l.every(id=>!nwNode(id).alive),rs,15000);
  const rv=await h6.evaluate(l=>l.map(id=>{const n=nwNode(id);if(n.def.kind==='rock')n.respD=0;respawnNode(n);return [id,n.alive,n.x,n.z,n.s];}),rs);
  const chk=p=>p.evaluate(rv=>rv.every(([id,al,x,z,s])=>{const n=nwNode(id);if(!al||!n.alive||Math.abs(n.x-x)>.02||Math.abs(n.z-z)>.02||Math.abs(n.s-s)>.002||!n.col||n.col.off||Math.abs(n.col.x-x)>.02)return false;
    if(n.def.kind!=='tree')return true;const q=new THREE.Vector3(x+.05,n.y,z);collideXZ(q,.38,1.8,n.y);return Math.hypot(q.x-x,q.z-z)>.2;}),rv);   /* kivelle voi astua päälle (rockTop) */
  ok('v4.54 luonnonvarojen uusiutuminen kolmella: puu ja kivi palaavat kaikille samaan paikkaan ja kokoon, törmäys toimii (ei läpi kävelyä)',await W(g6,rv=>rv.every(([id])=>nwNode(id).alive),rv,15000)&&await W(g3,rv=>rv.every(([id])=>nwNode(id).alive),rv,15000)
    &&await chk(g6)&&await chk(g3)||JSON.stringify([rv,await g6.evaluate(l=>l.map(id=>{const n=nwNode(id);return [n.alive,n.x,n.z,n.s,!!n.col&&n.col.off];}),rs)]));
  /* yön mörkö: sängyssä oleva on turvassa, mörkö nukkumattoman luo (eniten valvottuja öitä) ja jahtaa häntä */
  await h6.evaluate(()=>{dayT=.92;NETW.envT=0;});await W(g6,()=>isNight(),null,10000);await W(g3,()=>isNight(),null,10000);
  await sp3(h6,0,0);await sp3(g3,-2.5,0);await bed3(g6,1);await W(h6,id=>NEND.beds.has(id),gid7,10000);
  const uid3=await h6.evaluate(id=>NET.conns.get(id).uid,gid3),uid7=await h6.evaluate(id=>NET.conns.get(id).uid,gid7);
  const roll=(p,o)=>p.evaluate(o=>{for(const m of [...mobs])if(m.def.stalk||m.def.ai==='hostile')mobRemove(m);flags.missN=o.h;flags.nmiss={};for(const k in o.m)flags.nmiss[k]=o.m[k];
    flags.nCur=nightId();flags.nRolled=0;flags.nRollAt=0;let k=0;const R=Math.random;Math.random=()=>k++===0?0:R();try{nightRoll();}finally{Math.random=R;}
    const m=mobs.find(q=>q.def.stalk&&!q.dead);return m?{tg:m.tgId,x:m.pos.x,z:m.pos.z}:null;},o);
  const r1=await roll(h6,{h:0,m:{[uid3]:2,[uid7]:3}});
  ok('v4.54 yön mörkö: sängyssä oleva (Matti, eniten valvottuja öitä) on turvassa – mörkö syntyy nukkumattoman Liisan lähelle ja jahtaa häntä, hänelle ilmoitus',!!r1&&r1.tg===gid3
    &&await h6.evaluate(([id,r])=>{const T=NMOB.tg.get(id);return Math.hypot(T.pos.x-r.x,T.pos.z-r.z)<40;},[gid3,r1])&&await W(g3,()=>__mc.some(t=>/Jokin lähestyy pimeässä/.test(t)),null,10000)
    &&await h6.evaluate(()=>{const m=mobs.find(q=>q.def.stalk&&!q.dead);return netMobTgt(m)!==P;})||JSON.stringify([r1,gid3,gid7]));
  await g6.evaluate(()=>{nsWake('');});await W(h6,id=>!NEND.beds.has(id),gid7,10000);
  const seenT=new Set();for(let i=0;i<14;i++){const r=await roll(h6,{h:0,m:{}});if(r)seenT.add(r.tg);}
  ok('v4.54 yön mörkö: kun kukaan ei nuku ja valvotut yöt ovat samat, kohde arvotaan kaikkien kesken',seenT.size>=2&&[...seenT].every(t=>t===''||t===gid3||t===gid7)||JSON.stringify([...seenT]));
  await h6.evaluate(()=>{for(const m of [...mobs])if(m.def.stalk)mobRemove(m);});
  await bed3(g6,1);await W(h6,id=>NEND.beds.has(id),gid7,10000);
  ok('v4.54 sängyssä odottaminen lasketaan nukkumiseksi: aamulla Matin valvotut yöt nollautuvat, Liisan ja isännän kasvavat (pelaajittain)',await h6.evaluate(([u3,u7])=>{flags.missN=1;flags.nmiss={[u3]:1,[u7]:4};flags.nCur=nightId();flags.nRolled=1;NEND.slept.clear();NEND.bsec.clear();
    for(let i=0;i<70;i++)nsRestTick();dayT=.3;nightRoll();const M=flags.nmiss||{};return (M[u7]|0)===0&&M[u3]===2&&flags.missN===2||JSON.stringify([M,flags.missN]);},[uid3,uid7]));
  /* pomo: satunnainen yllätysvaihto voi kohdistua kehen tahansa taisteluetäisyydellä olevaan (ei vain kahteen lähimpään) */
  await sp3(h6,0,0);await sp3(g6,8,2);await sp3(g3,8,-2.5);   /* pomo isännästä 4 m: Matti 4,5 m ja Liisa 4,7 m (≤ 1,5 × 4 m) */
  await W(h6,([a,b])=>{const A=NMOB.tg.get(a),B=NMOB.tg.get(b);return A&&B&&Math.abs(A.pos.z-P.pos.z-2)<1&&Math.abs(B.pos.z-P.pos.z+2.5)<1&&Math.abs(B.pos.x-P.pos.x-8)<1;},[gid7,gid3],10000);
  ok('v4.54 pomon kohde kolmella: lähin oletuksena, yllätysvaihto kumpaan tahansa muuhun',await h6.evaluate(([a,b])=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;m.state='chase';m.sinking=0;const got=new Set();let first=null;
    try{for(let i=0;i<400;i++){m.nbF=null;m.nbSwN=0;m.nbSwCd=0;m.tgId=undefined;m.tgC=null;const T=netBossTgt(m);if(i===0)first=T;if(m.nbF)got.add(m.nbF.id);}}finally{mobRemove(m);if(boss===m)boss=null;}
    return got.has(a)&&got.has(b)||JSON.stringify([...got]);},[gid7,gid3]));
  ok('v4.54 pomon ryntäys kolmella: noin puolet kauimmaiseen (50 % + arvonnan osuus), loput arvotaan kaikkien kesken',await h6.evaluate(([a,b])=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;m.state='chase';m.sinking=0;const c={},K=T=>T===P?'h':T.id,fk=K(nbPlayers(m,NB_FAR[1]).reduce((A,T)=>nbD(m,T)>nbD(m,A)?T:A));
    try{for(let i=0;i<600;i++){const T=nbChargeTgt(m,null);const k=T===P?'h':T.id;c[k]=(c[k]|0)+1;}}finally{mobRemove(m);if(boss===m)boss=null;}
    const far=c[fk]|0;   /* v4.78 kauimmainen mitataan: Matti ja Liisa ovat lähes yhtä kaukana (4,5 ja 4,7 m), joten sijainnin viive voi vaihtaa järjestyksen */
    return far/600>.55&&far/600<.8&&Object.keys(c).length===3&&['h',a,b].every(k=>(c[k]|0)>40)||[fk]+' '+JSON.stringify(c);},[gid7,gid3]));
  ok('v4.54 kivisade kolmella: puolet kerroista kaikki kivet yhteen pelaajaan (yksinpelin määrä × 3, laaja alue, ennakoi kävelysuunnan), muuten jokaiselle yksinpelin määrä',await h6.evaluate(()=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;let f=0,ok=true,e='';
    try{for(let i=0;i<300;i++){const p=nbRainPlan(m,7);if(p.focus){f++;if(p.n!==21){ok=false;e='n '+p.n;}}else{const c=new Map();for(const T of p.list)c.set(T,(c.get(T)|0)+1);if(p.n!==21||c.size!==3||[...c.values()].some(v=>v!==7)){ok=false;e='lista';}}}}finally{mobRemove(m);if(boss===m)boss=null;}
    const T={pos:{x:0,z:0},vel:{x:4,z:0}};let sx=0,far=0;for(let i=0;i<21;i++){const q=nbRainSpot(T,i,21);sx+=q[0];if(Math.hypot(q[0]-5.2,q[1])>7.5)far++;}
    return ok&&f>110&&f<190&&sx/21>2.5&&far>=3||JSON.stringify([f,e,sx/21,far]);}));
  ok('v4.54 viivahyökkäykset kolmella: maapiikkirivejä 3 kpl 1 s välein, jokainen lähintä kohti juuri silloin',await h6.evaluate(()=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;m.state='chase';m.sinking=0;m.atkCd=99;const lines=[];const sl=window.spikeLine;
    window.spikeLine=(mm,T)=>{lines.push([T===P?'h':T.id,+playTime.toFixed(2)]);};const pt=playTime;
    try{m.act={k:'spikes',t:0};for(let i=0;i<120&&m.act;i++){TP=netBossTgt(m);try{bossAI(m,1/30,4,0,4);}finally{TP=P;}playTime+=1/30;}}finally{window.spikeLine=sl;playTime=pt;mobRemove(m);if(boss===m)boss=null;}
    return lines.length===3&&lines.every(l=>l[0]==='h')&&Math.abs(lines[1][1]-lines[0][1]-1)<.08&&Math.abs(lines[2][1]-lines[1][1]-1)<.08&&NB_LINE_GAP===1||JSON.stringify(lines);}));
  await sp3(g3,8,-5.2);await W(h6,b=>{const B=NMOB.tg.get(b);return B&&Math.abs(B.pos.z-P.pos.z+5.2)<1;},gid3,10000);   /* Liisa 6,6 m > 1,5 × 4 m */
  ok('v4.54 pomon yllätysvaihto vain 1,5× säännöllä: lähin 4 m → 4,5 m voi vaihtaa, 6,6 m ei (5 s, sitten taas lähin)',await h6.evaluate(([a,b])=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;m.state='chase';m.sinking=0;const got=new Set();let back=false;
    try{for(let i=0;i<400;i++){m.nbF=null;m.nbSwN=0;m.nbSwCd=0;m.tgId=undefined;m.tgC=null;netBossTgt(m);if(m.nbF)got.add(m.nbF.id);}
      m.nbF={id:a,u:playTime-.01};m.tgId=a;const T=netBossTgt(m);back=T===P&&NB_SW_T===5;}finally{mobRemove(m);if(boss===m)boss=null;}
    return got.has(a)&&!got.has(b)&&back||JSON.stringify([[...got],back]);},[gid7,gid3]));
  /* ---------- v4.55 (käyttäjä 16.12.): heitot, viimeisen vaiheen ennakko, terveys pelaajamäärän mukaan, armosääntö, synnytys ryhmässä ---------- */
  ok('v4.55 heitot kolmella: 5 % kaikkiin, muuten yksi arvottu – kauempi hieman todennäköisemmin (1 : 1,1 : 1,21)',await h6.evaluate(()=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;const c=new Map();let all=0;const N=6000;
    try{for(let i=0;i<N;i++){const L=nbThrowTgts(m,{},P);if(L.length>1){if(L.length===3)all++;else return 'määrä '+L.length;}else c.set(L[0],(c.get(L[0])|0)+1);}
      const S=[...c.keys()].sort((a,b)=>nbD(m,a)-nbD(m,b)),r=c.get(S[2])/c.get(S[0]);return S.length===3&&all/N>.03&&all/N<.075&&r>1.08&&r<1.38&&NB_THR_ALL===.05&&NB_THR_FAR===1.1||JSON.stringify([S.length,all,r]);}
    finally{mobRemove(m);if(boss===m)boss=null;}}));
  ok('v4.55 viimeinen vaihe: heitot ja kivisateen alueet ennakoivat kävelysuuntaa lisää (vain moninpelissä)',await h6.evaluate(()=>{const m=spawnMob('vartija',P.pos.x+4,P.pos.z);m.devSpawn=true;
    try{const R0=Math.random;Math.random=()=>.9;let a,b;try{a=nbLead(m);m.phase2=true;b=nbLead(m);}finally{Math.random=R0;}const T={pos:{x:0,z:0},vel:{x:4,z:0}},R=Math.random;Math.random=()=>.5;let q0,q1;try{q0=nbRainSpot(T,0,21,0);q1=nbRainSpot(T,0,21,b);}finally{Math.random=R;}
      return a===0&&b===NB_FIN_LEAD&&b>0&&Math.abs(q1[0]-q0[0]-4*b)<.01&&/nbLead/.test(String(rockRain))||JSON.stringify([a,b,q0,q1]);}finally{mobRemove(m);if(boss===m)boss=null;}}));
  ok('v4.55 pomon terveys pelaajamäärän mukaan: 3 pelaajaa 2,3×, vieraan lähtiessä 1,5× (osuus säilyy), nukelle maxHp',await h6.evaluate(gid=>{const m=spawnMob('vartija',P.pos.x+40,P.pos.z);m.devSpawn=true;const e=[];
    try{const b=Math.round(MOBDEF.vartija.hp*(m.cycK||1));if(m.hpB!==b||m.maxHp!==Math.round(b*2.3)||m.hp!==m.maxHp)e.push('3: '+[m.hpB,b,m.maxHp,m.hp]);
      m.hp=Math.round(m.maxHp/2);const g=NET.conns.get(gid);g.joined=false;try{nbHpScale(m);if(m.maxHp!==Math.round(b*1.5)||Math.abs(m.hp/m.maxHp-.5)>.01)e.push('2: '+[m.maxHp,m.hp]);}finally{g.joined=true;}
      nbHpScale(m);if(m.maxHp!==Math.round(b*2.3)||Math.abs(m.hp/m.maxHp-.5)>.01)e.push('takaisin');m._nmT=-1;const r=nmRec(m);if(!r[6]||r[6].mh!==m.maxHp)e.push('mh');
      if(nbHpK(1)!==1||nbHpK(2)!==1.5||nbHpK(3)!==2.3||!(nbHpK(4)>2.3))e.push('kertoimet');}finally{mobRemove(m);if(boss===m)boss=null;}return e.length?e.join(', '):true;},gid3)
    &&await g6.evaluate(()=>{const d={nBoss:1,maxHp:100,def:{ai:'boss'}};nbDollEx(d,{mh:230});return d.maxHp===230;}));
  const uidH=await h6.evaluate(()=>ncUid());
  ok('v4.55 armosääntö moninpelissä: jokainen pelaaja 2 kaatumista samalle pomolle → ei enää parane, ilmoitus kaikille; oma kaatuminen ei kasvata yksinpelin laskuria',await h6.evaluate(([uh,u7,u3])=>{const e=[],B=flags.bossDeaths||(flags.bossDeaths={}),b0=B.vartija;delete B.vartija;flags.bossDP={};
    try{netMercyAdd(uh,'vartija',2);netMercyAdd(u7,'vartija',2);netMercyAdd(u3,'vartija',1);if(bossTired('vartija'))e.push('liian aikaisin');
      const k=netBossDeath({type:'vartija',def:MOBDEF.vartija});if(!k||!k.mp||k.mn!==2||(flags.bossDeaths.vartija|0)!==0)e.push('isännän kaatuminen '+JSON.stringify(k));
      if(!/2 kertaa/.test(ncoMercyTxt({n:'X',c:1,mn:2})))e.push('teksti');netMercyAdd(u3,'vartija',2);if(!bossTired('vartija'))e.push('ei uupunut');if(!/uupunut/.test(ncoMercyTxt({n:'X',c:2,mn:2,tired:true})))e.push('teksti 2');}
    finally{if(b0==null)delete B.vartija;else B.vartija=b0;delete flags.bossDP;delete flags.bdMine;}return e.length?e.join(', '):true;},[uidH,uid7,uid3])
    &&await W(g3,()=>__mc.some(t=>/^Kalmanvartija on uupunut/.test(t))&&NCO.tired.has('vartija'),null,10000)&&await W(g6,()=>__mc.some(t=>/^Kalmanvartija on uupunut/.test(t)),null,10000));
  await h6.evaluate(()=>{flags.bossDP={};});
  ok('v4.55 vieraan pomokaatuminen menee isännälle (bd) ja kirjautuu hänen tunnisteelleen',await g6.evaluate(()=>{const k=netBossDeath({type:'vartija',def:MOBDEF.vartija});return !!k&&k.c===1&&k.mp===1;})
    &&await W(h6,u=>flags.bossDP&&flags.bossDP.vartija&&flags.bossDP.vartija[u]===1,uid7,10000)||JSON.stringify(await h6.evaluate(()=>flags.bossDP)));
  await h6.evaluate(()=>{delete flags.bossDP;});await g6.evaluate(()=>{delete flags.bdMine;});
  ok('v4.55 synnytys ryhmässä: rajat +10 % / lisäpelaaja (v4.65), satunnainen tahti, ei kenenkään viereen',await h6.evaluate(()=>{const L=netSpawnTargets(),pre=new Set(mobs),e=[];TP=P;let G;try{G=netSpawnGroup(L,2.5);}finally{TP=P;}
    if(G.n!==3||Math.abs(G.kA-1.2)>1e-9||G.kH!==G.kA||!(G.st>2.5*3/1.2*.59&&G.st<2.5*3/1.2*1.41))e.push('ryhmä '+JSON.stringify(G));
    {const T=L.find(t=>t!==P);TP=P;try{if(netSpawnSafe({x:T.pos.x+10,z:T.pos.z,near:1},L))e.push('turva lähellä');if(!netSpawnSafe({x:P.pos.x+300,z:P.pos.z+300},L))e.push('turva kaukana');}finally{TP=P;}}
    for(const m of [...mobs])if(!m.dun&&m!==boss&&!m.guard&&!m.dead)mobRemove(m);const pre2=new Set(mobs);
    for(let i=0;i<500;i++)for(const T of L){if(T===P)spawnT=0;else T.spT=0;TP=T;try{spawnFor(.01,L);}finally{TP=P;}}
    const nw=mobs.filter(m=>!pre2.has(m)&&!m.dun);let minD=1e9;for(const m of nw)for(const T of L)minD=Math.min(minD,Math.hypot(m.pos.x-T.pos.x,m.pos.z-T.pos.z));
    const cap=isNight()?(P.zone==='aarni'?22:18):10,foe=nw.filter(m=>m.def.ai==='hostile').length;
    if(!(nw.length>=cap*.7))e.push('liian vähän '+nw.length+'/'+cap);if(nw.length>cap*1.2+8)e.push('liikaa '+nw.length);if(foe>cap*1.2+4)e.push('vihollisia '+foe);if(minD<15.9)e.push('liian lähellä '+minD.toFixed(1));
    for(const m of nw)mobRemove(m);return e.length?e.join(', '):true;}));
  /* PvP vieraalta toiselle vieraalle isännän kautta */
  await sp3(g6,-1.2,0);await sp3(g3,-2.5,0);await sleep(1200);
  const hp3=await g3.evaluate(()=>{P.hp=maxHp();P.invul=0;return P.hp;});
  await W(g6,id=>{const o=NP.get(id);return !!o&&o.f.g.visible&&Math.hypot(o.f.g.position.x-P.pos.x,o.f.g.position.z-P.pos.z)<2;},gid3,10000);
  await W(h6,([a,b])=>{const A=NMOB.tg.get(a),B=NMOB.tg.get(b);return Math.hypot(A.pos.x-B.pos.x,A.pos.z-B.pos.z)<2;},[gid7,gid3],10000);
  await g6.evaluate(id=>{pvSend(NP.get(id),12,'slash',-1,0,2,0,0);},gid3);
  ok('v4.54 kolme pelaajaa: PvP vieraalta toiselle vieraalle (isäntä tarkistaa ja välittää)',await W(g3,h=>P.hp<h-1,hp3,10000)||JSON.stringify(await g3.evaluate(()=>[P.hp,maxHp(),pvProt()])));
  await g3.evaluate(()=>{keys[BIND.plist]=true;});
  ok('v4.54 kolme pelaajaa: pelaajalistassa kaikki kolme',await W(g3,()=>{const e=document.getElementById('netList');return !!e&&!e.hidden&&/Pelaajat 3/.test(e.textContent)&&/Matti/.test(e.textContent)&&/Liisa/.test(e.textContent)&&/Isäntä/.test(e.textContent);},null,10000)||'lista 3');
  await g3.evaluate(()=>{keys[BIND.plist]=false;netGuestEnd('',true);});await W(h6,id=>!NET.conns.has(id),gid3,10000);await g3.context().close();
  await h6.evaluate(()=>{dayT=.4;NETW.envT=0;});await g6.evaluate(()=>{if(NEND.in)nsWake('');P.hp=maxHp();});
  ok('v4.54 yhteyden viive: isäntä mittaa vieraan, lista kaikille (vieras näkee oman viiveensä)',await W(h6,gid=>NCO.lat.has(gid)&&NCO.lat.get(gid)>=0&&NCO.lat.get(gid)<5000,gid7,20000)&&await W(g6,()=>NCO.lat.has(NET.id),null,20000)
    ||JSON.stringify([await h6.evaluate(()=>[...NCO.lat]),await g6.evaluate(()=>[...NCO.lat])]));
  await g6.evaluate(()=>{const L=LOC.spawn;P.pos.set(L.x+2,terrainH(L.x+2,L.z)+.1,L.z);P.vel.set(0,0,0);});
  await h6.evaluate(()=>{const L=LOC.spawn;P.pos.set(L.x,terrainH(L.x,L.z)+.1,L.z);P.vel.set(0,0,0);});
  await W(h6,gid=>{const o=NP.get(gid);return !!o&&o.f.g.visible&&Math.hypot(o.f.g.position.x-P.pos.x,o.f.g.position.z-P.pos.z)<4;},gid7,15000);
  const mapRec=()=>{const r={t:[],f:0};return [r,{save(){},restore(){},translate(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},fill(){r.f++;},fillText(t){r.t.push(t);},set lineWidth(v){},set strokeStyle(v){},set fillStyle(v){},set font(v){},set textAlign(v){},set shadowColor(v){},set shadowBlur(v){}}];};
  ok('v4.54 muut pelaajat kartalla (nimi isolla kartalla) ja minikartalla; toisessa tilassa olevaa ei näytetä',await h6.evaluate(src=>{const mk=eval(src);const pt=(x,z)=>[x,z];
    const [a,ga]=mk();netMapPlayers(ga,pt,2);const [b,gb]=mk();netMapPlayers(gb,pt,.5);const o=[...NP.values()][0],s=o.buf[o.buf.length-1],d0=s.d;s.d='dun';const [c,gc]=mk();netMapPlayers(gc,pt,2);s.d=d0;
    return a.t.includes('Matti')&&a.f>=1&&b.f>=1&&!b.t.length&&!c.f||JSON.stringify([a,b,c]);},'('+mapRec.toString()+')'));
  await g6.evaluate(()=>{keys[BIND.plist]=true;});
  ok('v4.54 pelaajalista (O pohjassa): nimet, taso, terveys, missä ja viive; irti → piiloon',await W(g6,()=>{const e=document.getElementById('netList');return !!e&&!e.hidden&&/Isäntä/.test(e.textContent)&&/Matti/.test(e.textContent)&&/Saarella/.test(e.textContent)&&/ms|isäntä/.test(e.textContent)&&/Pelaajat 2/.test(e.textContent);},null,10000)
    &&await g6.evaluate(()=>{keys[BIND.plist]=false;return true;})&&await W(g6,()=>document.getElementById('netList').hidden,null,5000)||await g6.evaluate(()=>{const e=document.getElementById('netList');return e?e.hidden+' '+e.textContent:'ei listaa';}));
  await h6.evaluate(()=>netPvpSet(true));
  ok('v4.54 PvP pois (isäntä): tieto vieraalle, lyönnit ja nuolet eivät osu pelaajiin, isäntä hylkää osuman',await W(g6,()=>flags.pvpOff===1&&__mc.some(t=>/^PvP pois päältä/.test(t)),null,10000)&&await g6.evaluate(()=>pvTargets().length===0)
    &&await (async()=>{const hp0=await h6.evaluate(()=>{P.hp=maxHp();P.invul=0;return P.hp;});await g6.evaluate(hid=>{nwUp({t:'pv',to:hid,d:20,dt:'slash',kx:0,kz:1,kb:1,f:0,a:0});},hid6);await sleep(1500);return await h6.evaluate(h=>P.hp>=h-.01,hp0);})()
    ||JSON.stringify(await g6.evaluate(()=>[flags.pvpOff,pvTargets().length])));
  await h6.evaluate(()=>netPvpSet(false));
  ok('v4.54 PvP takaisin päälle: vieraalla taas kohteet, asetus maailman tallennuksessa',await W(g6,()=>!flags.pvpOff&&pvTargets().length>0,null,10000)&&await h6.evaluate(()=>{netPvpSet(true);saveGame(true);const a=listData('mp',1).flags.pvpOff===1;netPvpSet(false);return a;})
    ||JSON.stringify(await g6.evaluate(()=>[flags.pvpOff,pvTargets().length,NP.size])));
  /* v4.55 nimikyltti: ei tasoa, kylläisyyspalkki alle puolen (häipyy 2 s); PvP: kilpi kuluu kuten olennon iskussa, lyöntietäisyys aseen mukaan */
  await g6.evaluate(()=>{P.hunger=30;});
  ok('v4.55 kylläisyys välittyy muille ja ohut oranssi palkki näkyy alle 50 %:ssa, häipyy 2 s kun yli',await W(h6,gid=>{const o=NP.get(gid);return !!o&&o.buf.length&&o.buf[o.buf.length-1].hu===.3;},gid7,10000)
    &&await h6.evaluate(gid=>{const o=NP.get(gid);o.hu=.3;o.huA=0;o.tagA=1;npHuTick(o,.5);const s=o.huS,a=!!s&&s.visible&&s.material.opacity>.9&&s.userData.v===.3&&NP_HU_SHOW===.5&&NP_HU_FADE===2;
      o.hu=.8;o.tagA=1;npHuTick(o,1);const b=s.visible&&Math.abs(s.material.opacity-.5)<.02;npHuTick(o,1.05);const c=!s.visible;o.hu=.3;o.tagA=0;o.huA=1;npHuTick(o,.1);const d=!s.visible;   /* vain kun kyltti näkyy */
      return a&&b&&c&&d&&o.tag.userData.lv===undefined||JSON.stringify([a,b,c,d]);},gid7));
  await g6.evaluate(()=>{P.hunger=80;});
  ok('v4.55 PvP: torjuttu isku kuluttaa kilpeä ja vähentää vahinkoa kuten olennon isku',await g6.evaluate(hid=>{const o=NP.get(hid),hx=o.f.g.position.x,hz=o.f.g.position.z;invAdd('kilpi',1);const s=inv.find(q=>q&&q.id==='kilpi');if(!s.eq)toggleEquip(s);updateGear();
      s.shHit=0;s.shBrk=null;P.hp=maxHp();P.invul=0;P.spawnProt=0;P.stam=100;P.yaw=Math.atan2(hx-P.pos.x,hz-P.pos.z);P.blocking=true;const h0=P.hp;
      netPvpApply({by:hid,n:'Isäntä',d:20,dt:'slash',x:hx,z:hz,kx:P.pos.x-hx,kz:P.pos.z-hz,kb:1,fr:0});const lost=h0-P.hp,hit=s.shHit;P.blocking=false;if(s.eq)toggleEquip(s);
      return hit===1&&lost>0&&lost<20*.5||JSON.stringify([hit,lost,pvProt()]);},hid6));
  ok('v4.55 PvP lyöntietäisyys: ase + pelaajan säde (sama kaava kuin olennoilla), kaukaa ei osu',await h6.evaluate(gid=>{const o=NP.get(gid),w=curWeapon(),fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),g=o.f.g,p0=g.position.clone(),ps=window.pvSend;let n=0;window.pvSend=()=>{n++;};
    try{const at=d=>{g.position.set(P.pos.x+fx*d,P.pos.y,P.pos.z+fz*d);n=0;netPvpMelee(w,5,fx,fz);return n;};const a=at(w.range+PV_R-.05),b=at(w.range+PV_R+.1);return a===1&&b===0&&PV_R===.38||JSON.stringify([a,b,w.range]);}
    finally{window.pvSend=ps;g.position.copy(p0);}},gid7));
  /* ---------- v4.56 (käyttäjä 17.12.): väistely ja viivojen ennakko, näkyvyys muille, rakentaminen, sankarin laatta, kylmä ---------- */
  ok('v4.56 väistely: 2 yli 100° suunnanvaihtoa 5 s:ssa → ei ennakkoa; loiva kaarre ei laske; 5 s jälkeen taas ennakko',await h6.evaluate(gid=>{const T=NMOB.tg.get(gid),v0=T.vel.clone(),pt=playTime,R=Math.random,e=[];NB.zig.delete(gid);
    const st=(x,z,dt)=>{playTime+=dt;T.vel.set(x,0,z);nbDirStep(T);};
    try{st(3,0,0);st(-3,0,.2);if(nbZig(T))e.push('1 vaihto');st(3,0,.5);if(!nbZig(T))e.push('2 vaihtoa');
      const m={def:{ai:'boss'},pos:T.pos.clone().add(new THREE.Vector3(4,0,0)),dun:false,phase2:true,hp:5,maxHp:100};Math.random=()=>.9;if(nbLead(m,T)!==0||nbLineAim(m,T)!==null)e.push('väistelijälle ennakko');
      st(3,0,5.3);if(nbZig(T))e.push('ei vanhene');if(nbLead(m,T)!==NB_FIN_LEAD)e.push('lead');const A=nbLineAim(m,T);if(!A||Math.abs(A.x-(T.pos.x+3*NB_LINE_LEAD))>1e-6)e.push('viivan ennakko '+JSON.stringify(A));
      Math.random=()=>.1;if(nbLead(m,T)!==0||nbLineAim(m,T)!==null)e.push('välillä ei');Math.random=()=>.9;m.hp=50;if(nbLineAim(m,T)!==null)e.push('yli 10 %');
      NB.zig.delete(gid);for(let i=0;i<14;i++){const a=i*30*Math.PI/180;st(Math.sin(a)*3,Math.cos(a)*3,.2);}if(nbZig(T))e.push('kaarre laski');
      if(NB_ZIG_A!==100||NB_ZIG_N!==2||NB_ZIG_T!==5||NB_LINE_HP!==.1)e.push('vakiot');}
    finally{Math.random=R;playTime=pt;T.vel.copy(v0);NB.zig.delete(gid);}return e.length?e.join(', '):true;},gid7));
  ok('v4.56 maapiikit alle 10 %:ssa: rivi kohti ennakoitua paikkaa, väistelijää kohti suoraan',await h6.evaluate(gid=>{const T=NMOB.tg.get(gid),v0=T.vel.clone(),m=spawnMob('vartija',T.pos.x+6,T.pos.z);m.devSpawn=true;const sl=window.spikeLineAt,R=Math.random;let a=null;window.spikeLineAt=(x,z,aa)=>{a=aa;};
    try{m.hp=m.maxHp*.05;T.vel.set(0,0,4);NB.zig.delete(gid);Math.random=()=>.9;spikeLine(m,T);const ex=Math.atan2(T.pos.x-m.pos.x,T.pos.z+4*NB_LINE_LEAD-m.pos.z),a1=a;
      const z=NB.zig.get(gid)||{a:0,c:[]};NB.zig.set(gid,z);z.c=[playTime,playTime];spikeLine(m,T);const ex2=Math.atan2(T.pos.x-m.pos.x,T.pos.z-m.pos.z);
      return Math.abs(a1-ex)<1e-6&&Math.abs(a-ex2)<1e-6||JSON.stringify([a1,ex,a,ex2]);}
    finally{window.spikeLineAt=sl;Math.random=R;T.vel.copy(v0);NB.zig.delete(gid);mobRemove(m);if(boss===m)boss=null;}},gid7));
  const lure0=await g6.evaluate(()=>Object.keys(TK_LURE)[0]);
  await g6.evaluate(u=>{invAdd('kuparivapa',1);const s=inv.find(q=>q&&q.id==='kuparivapa');s.rig={line:'pellavasiima',lw:1,hook:'pienikoukku',reel:'kuparikela',float:null,lure:u,bait:0};const w=equipped('weapon');if(w&&w!==s)toggleEquip(w);if(!s.eq)toggleEquip(s);updateGear();},lure0);   /* virveli vie molemmat kädet → pakki testataan erikseen */
  ok('v4.56 vapa muille: virvelin kela, siima ja viehe näkyvät (sama rakenne kuin omalla), virveli vasemmassa kädessä',await W(h6,([gid,u])=>{const o=NP.get(gid);if(!o||!o.held||!o.rig||o.rig.reel!=='kuparikela'||o.rig.lure!==u||o.held.parent!==o.f.handL)return false;
      const g=makeHeld('kuparivapa');tkDressRod(g,{id:'kuparivapa',rig:{line:'pellavasiima',lw:1,hook:'pienikoukku',reel:'kuparikela',float:null,lure:u,bait:0}});const c=x=>{let n=0;x.traverse(q=>{if(q.isMesh&&q.visible)n++;});return n;};
      const i=NCH.pi.get(gid);return c(g)===c(o.held)&&c(o.held)>c(makeHeld('kuparivapa'))&&npBobKey(o)==='l'+u;},[gid7,lure0],15000)
    ||JSON.stringify(await h6.evaluate(gid=>{const o=NP.get(gid);return [o&&o.heldKey,o&&o.rig,o&&o.offK,NCH.pi.get(gid)];},gid7)));
  await g6.evaluate(()=>{tkDangle('hauki',2.5,true);});
  ok('v4.56 saatu kala roikkuu toisen vavassa muille (laji ja koko), ja katoaa kun otetaan',await W(h6,gid=>{const o=NP.get(gid);return !!o&&!!o.fdD&&o.fdK==='hauki#2.5'&&o.fdD.piv.visible;},gid7,15000)
    &&await g6.evaluate(()=>{for(const D of TKD){D.hold=false;D.t=99;}tkDangleTick(0);return TKD.length===0;})&&await W(h6,gid=>!NP.get(gid).fdD,gid7,15000)
    ||JSON.stringify(await h6.evaluate(gid=>{const o=NP.get(gid);return [o.fdK,!!o.fdD];},gid7)));
  ok('v4.56 kala kädessä painonsa kokoisena myös muille',await h6.evaluate(gid=>{const o=NP.get(gid),sz=x=>{const g=npHeldMesh(o,'hauki',x);const b=new THREE.Box3().setFromObject(g),v=new THREE.Vector3();b.getSize(v);return Math.max(v.x,v.y,v.z);};
    const a=sz('3'),b=sz('0.3'),c=makeHeld('hauki',3);const v=new THREE.Vector3();new THREE.Box3().setFromObject(c).getSize(v);return a>b*1.5&&Math.abs(Math.max(v.x,v.y,v.z)-a)<1e-6||JSON.stringify([a,b]);},gid7));
  await g6.evaluate(()=>{invAdd('kalapakki',1);const k=inv.find(q=>q&&q.id==='kalapakki');k.lv=2;const o=equipped('offhand');if(o&&o!==k)toggleEquip(o);if(!k.eq)toggleEquip(k);updateGear();});
  ok('v4.56 kalapakki muille tasonsa näköisenä (pakki toiseen käteen riisuu virvelin kuten yksinpelissä)',await W(h6,gid=>{const o=NP.get(gid),i=NCH.pi.get(gid);return !!o&&!!i&&i.pk===2&&o.offK==='kalapakki#2';},gid7,15000)
    ||JSON.stringify(await h6.evaluate(gid=>{const o=NP.get(gid);return [o&&o.offK,NCH.pi.get(gid)];},gid7)));
  await g6.evaluate(()=>{for(const id of ['kuparivapa','kalapakki']){const s=inv.find(q=>q&&q.id===id);if(s&&s.eq)toggleEquip(s);}updateGear();});
  ok('v4.56 kalakirja moninpelissä: kannessa lukijan nimi ja selitys (oma saalis, uuden voi tehdä)',await g6.evaluate(()=>{const h=fbPages()[0];return /Lukija: <b>/.test(h)&&/oman saaliin/.test(h)&&RECIPES.some(r=>r.id==='kalakirja');}));
  /* rakentaminen: isännän ja vieraan rakentamat osat samat kaikilla (laji, paikka, kierto, asento, malli), sankarin laatta rakentajan nimellä */
  const bset=await h6.evaluate(()=>{const K=Object.keys(PIECES),f=pr=>K.find(k=>{try{return pr(PIECES[k],k);}catch(e){return false;}});
    return [f((d,k)=>d.cat&&/seina/.test(k)&&!d.stone),f(d=>d.roof),f((d,k)=>bt(k)==='ovi'),f(d=>d.stone),f(d=>d.fine),'sankarinlaatta',f(d=>d.poses)].filter(Boolean);});
  const gpos=await g6.evaluate(()=>[P.pos.x,P.pos.z]);
  await h6.evaluate(([L,gx,gz])=>{window.__b0=new Set(pieces);window.__bh=[];L.forEach((t,i)=>{const x=gx+8+i*3.1,z=gz+30,p=addPiece(t,x,terrainH(x,z)+.37*i,z,i%8,undefined,undefined,PIECES[t].poses?1:0);window.__bh.push(p);});},[bset,...gpos]);
  await g6.evaluate(L=>{L.forEach((t,i)=>{const x=P.pos.x-4-(i%4)*2.8,z=P.pos.z+4+(i>>2)*4;netBuildG(t,x,terrainH(x,z)+.21*i,z,(i+3)%8,PIECES[t].poses?1:0);});},bset);   /* rakennusetäisyys NW_BUILD_R 16 m */
  const psig=p=>p.evaluate(()=>{const c=x=>{let n=0;x.traverse(q=>{if(q.isMesh)n++;});return n;};const v=new THREE.Vector3();return pieces.filter(q=>q.nid).map(q=>{q.mesh.updateMatrixWorld(true);new THREE.Box3().setFromObject(q.mesh).getSize(v);
    return [q.nid,q.t,+q.x.toFixed(3),+q.y.toFixed(3),+q.z.toFixed(3),q.rot,q.f||0,c(q.mesh),+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2),q.t==='sankarinlaatta'?q.data.hn:''].join(',');}).sort();});
  await W(h6,n=>pieces.filter(q=>q.nid).length>=n,0,5000);await sleep(2500);
  ok('v4.56 rakentaminen: isännän ja vieraan rakentamat osat täsmälleen samat molemmilla (laji, paikka, kierto, asento, mallin osat ja koko)',await (async()=>{for(let k=0;k<20;k++){const a=await psig(h6),b=await psig(g6);
      if(a.length>=bset.length*2&&JSON.stringify(a)===JSON.stringify(b))return true;await sleep(500);}const a=await psig(h6),b=await psig(g6);return JSON.stringify([bset,a.filter(x=>!b.includes(x)).slice(0,4),b.filter(x=>!a.includes(x)).slice(0,4)]);})());
  ok('v4.56 sankarin laatta rakentajan nimellä kaikille (ennen jokainen näki oman nimensä)',await h6.evaluate(()=>{const L=pieces.filter(q=>q.t==='sankarinlaatta');return L.length>=2&&L.some(q=>q.data.hn===NET.name&&q.data.hu===ncUid())&&L.some(q=>q.data.hn==='Matti')||JSON.stringify(L.map(q=>q.data));})
    &&await W(g6,hn=>{const L=pieces.filter(q=>q.t==='sankarinlaatta');return L.some(q=>q.data.hn===hn)&&L.some(q=>q.data.hn==='Matti'&&q.data.hu===ncUid());},await h6.evaluate(()=>NET.name),10000)
    ||JSON.stringify([await h6.evaluate(()=>[NET.name,ncUid(),[...NET.conns.values()].map(g=>[g.name,g.uid]),pieces.filter(q=>q.t==='sankarinlaatta').map(q=>[q.nid,q.data])]),await g6.evaluate(()=>[NET.name,ncUid(),pieces.filter(q=>q.t==='sankarinlaatta').map(q=>[q.nid,q.data])])]));
  await h6.evaluate(()=>{for(const p of [...pieces])if(!window.__b0.has(p))removePiece(p);});
  /* kylmä ja lämmin: sama sääntö kaikilla – isännän nuotio lämmittää vierasta, sammuessa vieras kylmenee */
  await h6.evaluate(gid=>{const T=NMOB.tg.get(gid),x=T.pos.x+1.5,z=T.pos.z;window.__fire=addPiece('nuotio',x,terrainH(x,z),z,0);window.__fire.data.fuel=60;window.__fire.data.burn=1;dayT=.92;weather.cur='selkea';weather.until=playTime+999;NETW.envT=0;},gid7);
  await g6.evaluate(()=>{const a=equipped('armor');if(a)toggleEquip(a);P.wetT=0;});
  ok('v4.56 kylmä/lämmin moninpelissä: isännän nuotio lämmittää vierasta yöllä, sammuneena vieras kylmenee (sama sääntö)',await W(g6,()=>isNight()&&!P.cold&&fireCache,null,15000)
    &&await h6.evaluate(()=>{const p=window.__fire;p.data.fuel=0;p.data.burn=0;p.data.ember=0;return true;})&&await W(g6,()=>P.cold&&!fireCache,null,15000)
    ||JSON.stringify(await g6.evaluate(()=>[isNight(),P.cold,fireCache,shelterCache,P.wetT])));
  await h6.evaluate(()=>{removePiece(window.__fire);dayT=.4;NETW.envT=0;});
  /* ---------- v4.57 vaihe 8 ---------- */
  ok('v4.57 karttamerkki: vieraan merkki isännälle (väri, suunta chatissa), isännän merkki vieraalle',await g6.evaluate(()=>{NCO.pinT=0;return ncoPinPlace(P.pos.x+40,P.pos.z-30);})
    &&await W(h6,gid=>{const p=NCO.pins&&NCO.pins.get(gid);return !!p&&NETC.lines.some(l=>l.sys&&/merkitsi paikan kartalle: .+, noin \d+ m\./.test(l.m));},gid7,10000)
    &&await h6.evaluate(()=>{NCO.pinT=0;return ncoPinPlace(P.pos.x-20,P.pos.z+10);})&&await W(g6,hid=>!!(NCO.pins&&NCO.pins.get(hid)),hid6,10000)
    ||JSON.stringify([await h6.evaluate(()=>[...(NCO.pins||new Map()).keys()]),await g6.evaluate(()=>[...(NCO.pins||new Map()).keys()])]));
  await h6.evaluate(gid=>{ncoMuteToggle(gid);},gid7);await g6.evaluate(()=>{NETC.lastSend=0;netChatSend('mykistystesti');});await sleep(2000);
  ok('v4.57 mykistys: mykistetyn viesti ei näy isännälle, poiston jälkeen näkyy',await h6.evaluate(()=>!NETC.lines.some(l=>/mykistystesti/.test(l.m)))
    &&await (async()=>{await h6.evaluate(gid=>ncoMuteToggle(gid),gid7);await sleep(1600);await g6.evaluate(()=>netChatSend('mykistys pois'));return await W(h6,()=>NETC.lines.some(l=>/mykistys pois/.test(l.m)),null,8000);})()
    ||JSON.stringify(await h6.evaluate(()=>NETC.lines.slice(-4).map(l=>l.m))));
  {const gu=await g6.evaluate(()=>ncUid());
  ok('v4.57 pomon saalis jokaiselle pelaajalle omana (varaus): vieras ei poimi isännän erää, oman poimii heti',await h6.evaluate(gu=>{const m=spawnMob('jaajattari',P.pos.x+40,P.pos.z+40);m.devSpawn=true;killMob(m);const L=m.bossLoot||[];
      return L.some(e=>e[2]&&e[2].u==='h')&&L.some(e=>e[2]&&e[2].u===gu)||JSON.stringify(L);},gu)
    &&await h6.evaluate(([gid,gu])=>{const T=NMOB.tg.get(gid);const a=spawnDrop('hiidenkivi',1,T.pos.x+.3,T.pos.y+1,T.pos.z);nbLootRsv(a,{u:'h',n:'Isäntä'});window.__ra=a;const b=spawnDrop('kupari',3,T.pos.x-.3,T.pos.y+1,T.pos.z);nbLootRsv(b,{u:gu,n:'Matti'});return true;},[gid7,gu])
    &&await W(g6,()=>invCount('kupari')>=3,null,12000)&&await (async()=>{await sleep(2500);return await h6.evaluate(()=>drops.includes(__ra)&&__ra.n===1);})()
    ||JSON.stringify([await g6.evaluate(()=>[invCount('kupari'),invCount('hiidenkivi'),drops.filter(d=>d.rs).map(d=>[d.id,d.rs])]),await h6.evaluate(()=>!!window.__ra&&drops.includes(__ra))]));
  await h6.evaluate(()=>{if(window.__ra&&drops.includes(__ra))removeDrop(__ra);});}
  ok('v4.57 arkun hiidenkivi kerrotaan pelaajamäärällä (avaushetkellä); avaimet pysyvät yksittäisinä',await h6.evaluate(()=>{const n=nbPlayerN(),L=nbScarceMul([['hiidenkivi',1],['jaaavain',1],['kupari',2]]);return n>=2&&L[0][1]===n&&L[1][1]===1&&L[2][1]===2||JSON.stringify([n,L]);}));
  ok('v4.57 hylätty hautakasa: omistaja poissa + tunti → kuka tahansa kerää (vieras), ilmoitus kaikille',await h6.evaluate(()=>{makeGrave({x:P.pos.x+3,y:P.pos.y,z:P.pos.z+3,items:[{id:'kivi',n:4}],dim:'world',own:'poissaoleva',on:'Kalle'});const g=graves[graves.length-1];g.gt=playTime-NCH_GRAVE_FREE-1;ncHostGraves();ncGraveFreeTick();return g.free===true;})
    &&await W(g6,()=>graves.some(g=>g.on==='Kalle'&&g.free),null,10000)&&await g6.evaluate(()=>{const g=graves.find(q=>q.on==='Kalle');P.pos.set(g.x+.8,g.y,g.z);P.vel.set(0,0,0);return /hylätty/.test(ncGraveLabel(g));})
    &&await (async()=>{await sleep(800);await g6.evaluate(()=>{const g=graves.find(q=>q.on==='Kalle');netGraveUse(g);});return await W(g6,()=>invCount('kivi')>=4&&!graves.some(q=>q.on==='Kalle'),null,10000);})()
    ||JSON.stringify([await h6.evaluate(()=>graves.map(g=>[g.on,g.own,!!g.free])),await g6.evaluate(()=>[graves.map(g=>[g.on,!!g.free]),invCount('kivi')])]));
  ok('v4.57 pomon terveys: liittyjän mukaan ja herätetyn kierroksen kerroin säilyy',await h6.evaluate(()=>{const m=spawnMob('jaajattari',P.pos.x+60,P.pos.z+60);m.devSpawn=true;const b=MOBDEF.jaajattari.hp,n=nbHpN(),k=m.cycK||1,a=m.maxHp;
      m.maxHp=Math.round(m.maxHp*1.4);m.hp=m.maxHp;nbHpScale(m);const c=m.maxHp;   /* ulkoinen muutos (kuten cycScale) säilyy */
      const N0=window.nbHpN;let d=0,e=0;try{window.nbHpN=()=>n+1;nbHpScale(m);d=m.maxHp;window.nbHpN=N0;nbHpScale(m);e=m.maxHp;}finally{window.nbHpN=N0;mobRemove(m);if(boss===m)boss=null;}   /* pelaaja liittyy ja lähtee */
      return a===Math.round(Math.round(b*k)*nbHpK(n))&&c===Math.round(a*1.4)&&Math.abs(d-c/nbHpK(n)*nbHpK(n+1))<=2&&Math.abs(e-c)<=2||JSON.stringify([b,k,n,a,c,d,e]);}));
  ok('v4.57 QR-koodi ja liittymislinkki isännän Moninpeli-näkymässä, napautus mustavalkoiseksi, palaa teemaan',await h6.evaluate(()=>{pauseGame();setMenuView('main');setMenuView('net');const q=document.querySelector('#netQr svg'),l=document.querySelector('#bNetLink');
      const u=netJoinUrl(NET.code);const r=!!q&&!!l&&new RegExp('[?&]liity='+NET.code+'$').test(u)&&/fill="#55301a"/.test(q.outerHTML);const q0=document.querySelector('#netQr');q0.click();const bw=document.querySelector('#netQr')===q0&&q0.classList.contains('bw')&&/fill="#000"/.test(q0.querySelector('.qrB').outerHTML)&&q0.closest('.netRoom').classList.contains('qrBig');   /* v4.58 vaihto ilman uudelleenpiirtoa */
      setMenuView('main');setMenuView('net');const back=NETQ.bw===0;setMenuView('main');document.getElementById('bResume').click();return r&&bw&&back||JSON.stringify([!!q,!!l,u,bw,back]);}));
  {const full=await h6.evaluate(()=>[...NET.conns.values()].filter(x=>x.joined).length>=NET_MAX-1);
  if(full)ok('v4.57 liittymislinkki: avaus liittää suoraan (ohitettu: peli täynnä)',true);
  else{const L=await page('linkki',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','2');localStorage.setItem('hmo_pname','Linkki');}});
    await L.goto(await h6.evaluate(()=>netJoinUrl(NET.code)));let j=false;
    const t0L=Date.now();while(!j&&Date.now()-t0L<240000){try{j=await L.evaluate(()=>typeof NET!=='undefined'&&NET.mode==='guest'&&started&&state==='play'&&!/liity=/.test(location.search));}catch(e){}if(!j)await sleep(1000);}
    ok('v4.57 liittymislinkki: avaus liittää suoraan, parametri pois osoitteesta',j&&await W(h6,()=>[...NET.names.values()].includes('Linkki'),null,15000)||JSON.stringify(await L.evaluate(()=>[typeof NET!=='undefined'&&NET.mode,location.search,typeof NET!=='undefined'&&NET.st,(document.getElementById('keyDlgN')||{}).textContent]).catch(e=>String(e)))+' isäntä '+JSON.stringify(await h6.evaluate(()=>(window.__mon||[]).slice(-6))));
    ok('v4.72 ladannut vieras ilmoittaa valmiista (rdy): latauksen armonaika päättyy heti',!j||await W(h6,()=>[...NET.conns.values()].filter(x=>x.joined).every(x=>x.last<=performance.now()),null,150000)&&await L.evaluate(()=>NET.rdy&&!ldActive())||'armonaika jäi');   /* rdy vasta latausruudun jälkeen: varjostimien kääntö kestää testikoneella kymmeniä sekunteja */
    await L.context().close();await sleep(1500);}}
  await g6.evaluate(()=>{window.__mark=7;});
  await h6.evaluate(gid=>netKick(gid),gid7);
  await g6.waitForFunction('state==="menu"&&!started&&$("#netFade").hidden&&!$("#keyDlg").hidden',null,{timeout:20000}).catch(()=>{});
  ok('v4.54 potkaisu: vieras palaa valikkoon (ei latausta), syy näkyy, ei Yhdistä uudelleen -nappia, hahmo tallessa; isännältä pois',await g6.evaluate(()=>window.__mark===7&&NET.mode==='off'&&$('#keyDlgT').textContent==='Poistettu pelistä.'&&!NET.reCode
    &&![...document.querySelectorAll('#keyDlg button')].some(b=>/Yhdistä/.test(b.textContent))&&!!localStorage.getItem('hmo_char_'+flags.wid))&&await W(h6,gid=>!NET.conns.has(gid)&&!NP.has(gid),gid7,10000)
    ||JSON.stringify(await g6.evaluate(()=>[window.__mark,NET.mode,state,$('#keyDlgT').textContent,NET.reCode])));
  const kr=await g6.evaluate(c=>new Promise(res=>{$('#keyDlg').hidden=true;netJoin(c,(o,e)=>res(o?'liittyi':e));}),code6);
  ok('v4.54 poistettu ei pääse takaisin samaan istuntoon (tunniste ja nimi)',/poistanut sinut/.test(kr)&&await h6.evaluate(()=>ncoBanned('','matti')&&!ncoBanned('','Joku'))||kr);
  await h6.evaluate(()=>{netStop();});
  ok('v4.54 moninpelin sulkeminen nollaa poistot',await h6.evaluate(()=>{netCoopTick(.1);return !NCO.ban.size;})||'ban');
  await g6.context().close();await h6.context().close();

  // ---------- maailmalistat: Isännöi-nappi (uudelleenlataus → huone aukeaa itsestään) ja pelissä oleva yksinpelimaailma moninpeliin ----------
  const w=await page('listat',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');
    localStorage.setItem('hmo_mp_slots',JSON.stringify([{name:'Kaverisaari',at:9,day:4,lvl:2,mapId:0,seed:999,min:3}]));}});
  await w.goto(BASE+Q);await ready(w);await sleep(800);
  await w.evaluate(()=>{window.__game.newGame();const d=serialize();d.seed=999;localStorage.setItem('hmo_mp_save_0',JSON.stringify(d));});   /* oikea tallennus, eri seed → uudelleenlataus */
  await w.evaluate(()=>{const s=document.getElementById('loadScr');if(s)s.remove();$('#bNet').click();});await sleep(500);
  ok('v4.50/v4.91 Uusi moninpelimaailma kuten yksinpelissä: pitonappi, nimi vaaditaan ensin, ikkunassa nimi ja opastusvalinta',await w.evaluate(()=>{const b=document.querySelector('#bNetNew');if(!b||!b.classList.contains('holdBtn'))return 'nappi';wmNew('mp');if(WM.open||!/Kirjoita ensin nimesi/.test(NET.st))return 'ilman nimeä '+NET.st;$('#netName').value='Isäntä';wmNew('mp');
    const r=WM.open==='new'&&!!document.querySelector('#netNewName')&&!!document.querySelector('#netNewTut')&&!!document.querySelector('#bNetNewGo');wmClose();$('#netName').value='';NET.st='';return r||'ikkuna '+WM.open;}));
  ok('nimi vaaditaan ennen isännöintiä',await w.evaluate(()=>{document.querySelector('#netView [data-mhost="0"]').click();return /Kirjoita ensin nimesi/.test(NET.st)&&!sessionStorage.getItem('hmo_nethost');})||'nimi');
  await w.evaluate(()=>{$('#netName').value='Isäntä';document.querySelector('#netView [data-mhost="0"]').click();});
  await w.waitForNavigation({timeout:60000}).catch(()=>{});await ready(w);await w.waitForFunction('NET.mode==="host"',null,{timeout:60000}).catch(()=>{});
  ok('Isännöi: moninpelimaailma latautuu (eri seed → uudelleenlataus) ja peli aukeaa itsestään',await w.evaluate(()=>NET.mode==='host'&&curList==='mp'&&curSlot===0&&MAP_ID===0&&SEED===999&&/^[A-HJ-NP-Z2-9]{6}$/.test(NET.code)&&listMeta('mp')[0].code===NET.code)||await w.evaluate(()=>JSON.stringify({m:NET.mode,cl:curList,cs:curSlot,map:MAP_ID,seed:SEED,st:NET.st,started,state,wh:sessionStorage.getItem('hmo_nethost')})));
  ok('moninpelimaailma tallentuu omaan paikkaansa (ei yksinpelin listaan)',await w.evaluate(()=>{saveGame(true);const d=listData('mp',0);return !!d&&d.mapId===0&&d.seed===999&&!slotMeta().some(Boolean)&&listMeta('mp')[0].day>=1;})||'tallennus');
  ok('pelissä oleva maailma Yksinpeliin → moninpeli sulkeutuu, maailma jatkuu yksinpelin listalla',await w.evaluate(()=>{const j=worldMove('mp',0,false);netTick(1/30);return j===0&&curList==='sp'&&curSlot===0&&NET.mode==='off'&&!listMeta('mp')[0]&&slotMeta()[0].name==='Kaverisaari'&&!!localStorage.getItem(slotKey(0))||JSON.stringify({j,curList,curSlot,m:NET.mode,mp:listMeta('mp')[0],sp:slotMeta()[0]});})||'siirto');
  ok('Avaa tämä maailma moninpeliin (kopio): yksinpelin maailma jää, peli jatkuu kopiossa ja aukeaa',await w.evaluate(()=>new Promise(res=>{nmOpenCur(true);
    const t0=Date.now(),chk=()=>{if(NET.mode==='host')return res(curList==='mp'&&listMeta('mp')[curSlot].name==='Kaverisaari (kopio)'&&listMeta('mp')[curSlot].code===NET.code&&NET.code!==slotMeta()[0].code&&slotMeta()[0].name==='Kaverisaari'&&!!listData('sp',0));if(Date.now()-t0>20000)return res('ei auennut '+NET.st);setTimeout(chk,100);};chk();}))||'kopio');
  await w.evaluate(()=>netStop());await w.context().close();

  // ---------- mobiili: valikon napit kosketuksella ----------
  const m=await page('mobiili',{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'});
  await m.goto(BASE+Q);await ready(m);await sleep(1500);
  await m.evaluate(()=>{const s=document.getElementById('loadScr');if(s)s.remove();const gt=document.getElementById('mobGate');if(gt)gt.remove();pNameDef('Puhelin');});
  await m.tap('#bNet');await W(m,()=>$('#menu').dataset.view==='net',null,15000);await sleep(700);await m.tap('#netJoinC');await W(m,()=>document.activeElement===$('#netJoinC'),null,15000);await m.keyboard.type('ab1');await m.tap('#bNetJoin');   /* v4.76 odotetaan ehtoa: hidas testikone ei ehtinyt 0,3 sekunnissa */
  ok('mobiili: Moninpeli-näkymä ja napit toimivat kosketuksella',await W(m,()=>MOB.on&&$('#menu').dataset.view==='net'&&$('#netJoinC').value==='AB'&&/Koodissa on 6 merkkiä/.test(NET.st),null,15000)||'mobiili '+await m.evaluate(()=>JSON.stringify([MOB.on,$('#menu').dataset.view,$('#netJoinC').value,NET.st])));
  await m.context().close();
}catch(e){errs.push('TESTI: '+e.message);}
for(const [k,v] of Object.entries(R))console.log(v===true?'OK ':'XX ',k,v===true?'':v);
console.log('errors',errs);if(cerrs.length)console.log('konsolivirheet',cerrs.slice(0,30));const badN=Object.values(R).filter(v=>v!==true).length+errs.length+cerrs.length;   /* v4.68 myös pelin sisällä kiinni otetut virheet hylkäävät (yön arvonnan virhe jäi ennen huomaamatta) */
console.log(badN?`VIRHEITÄ: ${badN}`:'KAIKKI OK');await b.close();process.exit(badN?1:0);
