// v4.91 ALKUVIDEO ja uuden maailman luonti (js/introvid.js, js/worldmenu.js). Käyttö: OSA=1|2|3 node tools/introtesti.mjs (portti 8977 tai PORT)
// Osat: 1 = koko pelin ensimmäinen maailma (ei ohitusta) ja seuraavat (mikä tahansa ohittaa), 2 = virheet: puuttuva tiedosto, katkos, välilehti piilossa, kesken suljettu,
//       3 = puhelin (napautus, pito) ja moninpelimaailma. KLIPPI=<tiedosto.webm> korvaa videon lyhyellä pätkällä (nopeampi). Pitää tulostaa INTROTESTI OK.
import {createRequire} from 'module';const rq=createRequire(import.meta.url);let pw;try{pw=await import(process.env.PW||'playwright');}catch(e){pw=rq('playwright');}const {chromium}=pw.default||pw;
const PORT=process.env.PORT||8977,OSA=process.env.OSA||'123',THREE=process.env.THREE,KL=process.env.KLIPPI,B=`http://127.0.0.1:${PORT}/index.html`;let bad=0;
const ok=(n,r)=>{const g=r===true;if(!g)bad++;console.log((g?'OK  ':'XX  ')+n+(g?'':' → '+(typeof r==='string'?r:JSON.stringify(r))));};
const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});
const er=[];
async function page(o={}){const c=await b.newContext(o.mob?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}:{viewport:{width:960,height:540}});
  const p=await c.newPage();p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|net::|ERR_/.test(m.text()))er.push(m.text());});
  if(THREE)await p.route('**/three.min.js',r=>r.fulfill({path:THREE,contentType:'application/javascript'}));await p.route('**/fonts.g*/**',r=>r.abort());
  if(o.novid)await p.route('**/video/*',r=>r.abort());else if(o.hang)await p.route('**/video/*',()=>{});else if(KL)await p.route('**/video/*',r=>r.fulfill({path:KL,contentType:'video/webm'}));
  await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};if(!localStorage.getItem('hmo_intro')){localStorage.setItem('hmo_intro','1');localStorage.setItem('hmo_introSeen','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');}});
  await p.goto(B);await ready(p);return p;}
async function ready(p){await p.waitForFunction('window.__game&&typeof IV!=="undefined"',null,{timeout:90000});await p.evaluate(()=>{const g=document.getElementById('mobGate');if(g)g.remove();SET.noAuto=true;SET.oldLoad=true;applyPreset(0);applyGfx();});await p.waitForFunction(()=>!document.getElementById('loadScr'),null,{timeout:60000});}
const W=(p,f,a,t=20000)=>p.waitForFunction(f,a,{timeout:t}).then(()=>true,()=>false),sl=ms=>new Promise(r=>setTimeout(r,ms));
const playing=p=>W(p,()=>IV.on&&IV.el&&IV.el.currentTime>.3&&!IV.el.paused);
/* maailman vaihto lataa sivun uudelleen: ehto ei saa lukea pelin muuttujia ennen kuin peli on ladattu */
const inGame=p=>W(p,()=>!!window.__game&&typeof IV!=='undefined'&&!IV.on&&started&&(state==='intro'||state==='play')&&!document.getElementById('introVid'),null,90000);
const world=(name,o)=>Object.assign({name,at:1.7e12,day:3,lvl:4,mapId:0,min:20,seed:4321},o||{});
if(OSA.includes('1')){
  const p=await page();
  ok('uusi pelaaja: seuraava maailma on koko pelin ensimmäinen',await p.evaluate(()=>ivFirst()===true||'ivFirst '+ivSeen()));
  await p.click('#bContinue');ok('Aloita seikkailu → alkuvideo soi heti (ennen latausruutua)',await playing(p)&&await p.evaluate(()=>!document.getElementById('loadScr')&&!started));
  ok('video on koko ruudun päällä, eikä maailmaa ole vielä luotu',await p.evaluate(()=>{const r=IV.box.getBoundingClientRect(),t=document.elementFromPoint(innerWidth/2,innerHeight/2);return r.width===innerWidth&&r.height===innerHeight&&IV.box.contains(t)&&!slotMeta().some(Boolean)||'peitto '+r.width+' '+(t&&t.id);}));
  await sl(700);for(const k of ['Space','Escape','Enter','KeyP'])await p.keyboard.press(k);await p.mouse.click(300,300);await p.mouse.click(20,500);await p.mouse.wheel(0,200);await sl(900);
  ok('ensimmäistä ei voi ohittaa: näppäimet, klikkaukset ja rulla eivät katkaise',await p.evaluate(()=>IV.on&&!IV.fin&&!IV.el.paused&&IV.el.currentTime>1||'katkesi '+IV.why));
  ok('painallus kertoo jäljellä olevan ajan',await p.evaluate(()=>{const h=document.querySelector('#introVid .ivHint');return h.classList.contains('on')&&/^Alkutarina · \d+:\d\d jäljellä$/.test(h.textContent)||h.textContent;}));
  const f0=await p.evaluate(()=>renderer.info.render.frame);await sl(500);ok('peli ei piirrä 3D:tä videon takana',await p.evaluate(f=>renderer.info.render.frame===f,f0));
  ok('ääni kulkee pelin pääsolmun kautta (mykistys toimii), muut äänet hiljenevät',await p.evaluate(()=>{const a=window.__AC;if(!a||a.state!=='running')return 'AC '+(a&&a.state);return !!IV.g&&IV.g.gain.value>0&&window.__acSfx(a).gain.value<.05||'taso '+(IV.g&&IV.g.gain.value)+' '+window.__acSfx(a).gain.value;}));
  await p.evaluate(()=>{IV.el.currentTime=IV.el.duration-.6;});ok('video loppuun → latausruutu',await W(p,()=>!!document.getElementById('loadScr')||typeof started!=='undefined'&&started,null,15000));
  ok('latausruudun jälkeen peli alkaa, maailma listalla ja tallessa',await inGame(p)&&await p.evaluate(()=>{const m=slotMeta();return !!m[0]&&m.filter(Boolean).length===1&&curSlot===0&&!!slotData(0)&&ivSeen()||'lista '+JSON.stringify(m);}));
  ok('videon jälkeen äänet palaavat eikä soitin jää muistiin',await W(p,()=>{const a=window.__AC;return !!window.__game&&!IV.el&&!document.querySelector('video')&&(!a||a.state!=='running'||window.__acSfx(a).gain.value>.9);},null,6000));
  /* toinen maailma pelin aikana: ikkuna, nimi, ohitus */
  const day=await p.evaluate(()=>{state='play';intro=null;P.xp=0;invAdd('puu',7);pauseGame();setMenuView('worlds');return curSlot;});await p.click('#bNewWorld');ok('+ Uusi maailma avaa ikkunan: nimi, opastus, Aloita',await p.evaluate(()=>WM.open==='new'&&!!$('#newName')&&!!$('#newTut')&&!!$('#bNewGo')));
  ok('video alkaa latautua jo ikkunassa',await p.evaluate(()=>!!IV.warm&&/video\//.test(IV.warm.el.src)));
  await p.fill('#newName','Toinen saari');await p.keyboard.press('Enter');ok('toinen uusi maailma → sama video',await playing(p)&&await p.evaluate(()=>IV.first===false));
  ok('ohitusvihje näkyy',await W(p,()=>{const h=document.querySelector('#introVid .ivHint');return h&&h.classList.contains('on')&&/Ohita/.test(h.textContent);},null,4000));
  await sl(600);for(const k of ['F9','AudioVolumeUp','Alt'])await p.evaluate(k=>dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k,bubbles:true,cancelable:true})),k);await sl(200);ok('järjestelmänäppäimet eivät ohita',await p.evaluate(()=>IV.on&&!IV.fin));
  ok('edellinen maailma tallentui ennen videota',await p.evaluate(()=>{const d=slotData(0);return JSON.stringify(d).includes('puu')&&slotMeta()[1]===null||'';}));
  await p.keyboard.press('KeyG');const t0=Date.now();ok('mikä tahansa näppäin ohittaa',await W(p,()=>!IV.on||IV.fin,null,1500));
  await p.waitForLoadState('load');await ready(p).catch(()=>{});ok('ohituksen jälkeen latausruutu ja uusi maailma omalla nimellään',await inGame(p)&&await p.evaluate(()=>{const m=slotMeta();return m[1]&&m[1].name==='Toinen saari'&&curSlot===1&&m[0]&&m[0].name==='Maailma 1'||JSON.stringify(m);}));
  await p.evaluate(()=>{state='play';intro=null;pauseGame();setMenuView('worlds');wmCreate('sp');});await playing(p);await sl(800);await p.mouse.click(400,300);ok('hiiren napsautus ohittaa',await W(p,()=>!IV.on||IV.fin,null,1500));
  await p.context().close();
}
if(OSA.includes('2')){
  {const p=await page({novid:true});await p.click('#bContinue');ok('video puuttuu → peli alkaa silti',await inGame(p)&&await p.evaluate(()=>slotMeta().filter(Boolean).length===1));ok('epäonnistunut video ei kuluta ensimmäistä katselua',await p.evaluate(()=>!ivSeen()));await p.context().close();}
  {const p=await page({hang:true});await p.evaluate(()=>{const o=performance.now.bind(performance);let add=0;window.__ff=s=>{add+=s*1000;};performance.now=()=>o()+add;});await p.click('#bContinue');await sl(1600);ok('verkko jumissa → latausrengas',await p.evaluate(()=>IV.on&&IV.box.querySelector('.ivSpin').classList.contains('on')));
   await p.evaluate(()=>__ff(8));await sl(500);ok('hidas verkko → kevyempi versio',await p.evaluate(()=>IV.i===1||'i '+IV.i));await p.evaluate(()=>__ff(30));ok('verkko ei palaa → peli alkaa silti',await inGame(p));await p.context().close();}
  {const p=await page();await p.click('#bContinue');await playing(p);await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await sl(300);ok('välilehti piiloon → video pysähtyy',await p.evaluate(()=>IV.el.paused));
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});ok('takaisin → jatkuu samasta kohdasta',await W(p,()=>!IV.el.paused,null,4000));
   await p.reload();await ready(p);ok('kesken suljettu ensimmäinen video: ei tyhjää maailmaa, yhä ensimmäinen kerta',await p.evaluate(()=>!slotMeta().some(Boolean)&&ivFirst()));
   /* vanha pelaaja: maailmoja on, videota ei ole nähty → ohitettava */
   await p.evaluate(w=>{const m=slotMeta();m[0]=w;setSlotMeta(m);refreshMenu();},world('Vanha'));ok('vanhalla pelaajalla on jo maailma → video on ohitettava',await p.evaluate(()=>ivFirst()===false));
   await p.evaluate(()=>{setMenuView('worlds');wmMore('sp',0);});await p.fill('#wmName','Uusi nimi');await p.keyboard.press('Enter');ok('⋯: nimen vaihto tallentuu',await p.evaluate(()=>slotMeta()[0].name==='Uusi nimi'&&!WM.open));
   await p.click('#worlds .wMore');await sl(420);await p.click('[data-act="del"]');ok('⋯: poisto kysyy aina varmistuksen',await p.evaluate(()=>!$('#keyDlg').hidden&&!!slotMeta()[0]&&/pysyvästi/.test($('#keyDlgT').textContent)));await p.evaluate(()=>[...document.querySelectorAll('#keyDlgB .btn')].find(b=>b.textContent==='Peruuta').click());
   await p.click('#worlds .wMore');await p.keyboard.press('Escape');ok('Esc sulkee vain ikkunan, näkymä pysyy',await p.evaluate(()=>!WM.open&&$('#menu').dataset.view==='worlds'));
   ok('täysi lista: ohje uuden kortin tilalla',await p.evaluate(w=>{setSlotMeta([0,1,2,3,4,5].map(i=>Object.assign({},w,{name:'M'+i})));renderWorlds();const r=!document.querySelector('#bNewWorld')&&!!document.querySelector('#worlds .wFull')&&wmCreate('sp')===false&&!IV.on;return r;},world('x')));await p.context().close();}
}
if(OSA.includes('3')){
  const p=await page({mob:true});await p.tap('#bWorlds');await sl(700);
  /* pito: sormi alas, .7 s → alkaa heti; selain voi vaatia sormen noston ennen ääntä → toisto alkaa viimeistään nostosta */
  await p.evaluate(()=>{const b=document.querySelector('#bNewWorld');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'touch'}));});await sl(900);ok('puhelin: pito aloittaa heti ilman ikkunaa',await p.evaluate(()=>IV.on&&!WM.open));
  await p.touchscreen.tap(400,200);ok('puhelin: video soi (tarvittaessa napautuksesta)',await playing(p));await sl(800);await p.touchscreen.tap(400,200);await sl(400);ok('puhelin: ensimmäistä ei voi ohittaa napauttamalla',await p.evaluate(()=>IV.on&&!IV.fin&&/jäljellä/.test(document.querySelector('.ivHint').textContent)));
  await p.evaluate(()=>{IV.el.currentTime=IV.el.duration-.5;});ok('puhelin: peli alkaa videon jälkeen',await inGame(p));
  await p.evaluate(()=>{state='play';intro=null;pauseGame();setMenuView('net');$('#netName').value='Testi';});await sl(300);await p.evaluate(()=>$('#bNetNew').scrollIntoView());await p.tap('#bNetNew');ok('puhelin: uusi moninpelimaailma avaa ikkunan (ei näppäimistöä itsestään)',await W(p,()=>WM.open==='new'&&document.activeElement!==$('#netNewName')));
  ok('puhelin: ikkuna mahtuu ruudulle',await p.evaluate(()=>{const r=document.querySelector('.wmBox').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth||JSON.stringify(r);}));
  await sl(420);/* ikkunan suoja WM_GUARD 350 ms: robotti ei saa napauttaa ihmistä nopeammin */await p.tap('#bNetNewGo');ok('puhelin: toinen maailma → video',await playing(p));await sl(800);await p.touchscreen.tap(300,150);ok('puhelin: napautus ohittaa',await W(p,()=>!IV.on||IV.fin,null,1500));await p.waitForLoadState('load');await ready(p).catch(()=>{});
  ok('moninpelimaailma syntyy omalle listalleen ja huone odottaa avautumista',await inGame(p)&&await p.evaluate(()=>{const m=listMeta('mp');return !!m[0]&&curList==='mp'&&curSlot===0&&slotMeta().filter(Boolean).length===1||JSON.stringify(m);}));await p.context().close();
}
ok('ei konsolivirheitä',!er.length||er.slice(0,4).join(' | '));console.log(bad?'VIRHEITÄ: '+bad:'INTROTESTI OK');await b.close();process.exit(bad?1:0);
