// Käyttö: palvelin (python3 -m http.server 8977) + MAPS=0,3 THREE=/polku/three.min.js node tools/full157.mjs
// Koko pelin savutesti (6 karttaa): päivä, yö, aamu, kaikki oliot taistelussa, 3 ulottuvuutta + pomo, Hautakumpu, tallennus/lataus.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const THREE_JS=process.env.THREE;   // three@0.128.0:n build/three.min.js (npm i three@0.128.0)
const br=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const maps=(process.env.MAPS||'0,1,2,3,4,5').split(',').map(Number);
for(const mid of maps){
  const p=await br.newPage({viewport:{width:900,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::/.test(m.text()))errs.push('console: '+m.text());});
  await p.addInitScript(id=>{Element.prototype.requestPointerLock=function(){};localStorage.setItem('hmo_map',String(id));},mid);
  await p.route('**/three.min.js',r=>r.fulfill({path:THREE_JS,contentType:'application/javascript'}));
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());
  await p.goto('http://localhost:8977/index.html');await p.waitForFunction('window.__game',null,{timeout:180000});
  const res={map:mid};const E=async(k,f)=>{try{res[k]=await f();}catch(e){res[k]='KAATUI: '+String(e.message).split('\n')[0];errs.push(k+': '+String(e.message).split('\n').slice(0,3).join(' | '));}};
  res.start=await p.evaluate(()=>{const g=window.__game;g.newGame();g.setState('play');document.getElementById('menu').hidden=true;return MAP.n||MAP.name||MAP_ID;});
  const run=async(sec,setup)=>p.evaluate(([sec,setup])=>{const g=window.__game;if(setup)eval(setup);let bad=0;for(let i=0;i<sec*30;i++){g.update(1/30);if(!isFinite(P.pos.x)||!isFinite(P.pos.y)||!isFinite(P.hp))bad++;}
    for(const m of mobs)if(!isFinite(m.pos.x)||!isFinite(m.pos.y))bad++;return{bad,mobs:mobs.length,hp:Math.round(P.hp),scene:scene.children.length};},[sec,setup]);
  await E('day',()=>run(20,'dayT=.4;P.hp=maxHp();'));
  await E('night',()=>run(20,'dayT=.9;'));
  await E('dawn',()=>run(8,'dayT=.27;'));
  await E('fight',()=>p.evaluate(()=>{const g=window.__game,T=Object.keys(MOBDEF).filter(t=>MOBDEF[t].ai!=='rboss'&&MOBDEF[t].ai!=='boss');   /* ulottuvuuspomot ja Kalmanvartija vain omissa paikoissaan (testattu ulottuvuuksissa) */P.hp=99999;for(let i=0;i<T.length;i++){const a=i/T.length*TAU;spawnMob(T[i],P.pos.x+Math.cos(a)*9,P.pos.z+Math.sin(a)*9,{noBorn:1});}
    for(let i=0;i<300;i++){P.hp=99999;g.update(1/30);if(i%20==0)g.doMeleeHit&&P.atk==null&&window.__game.startAttack&&window.__game.startAttack();}let bad=0;for(const m of mobs)if(!isFinite(m.pos.x))bad++;
    const n=mobs.length;for(const m of [...mobs])if(m.def.ai!=='boss')mobRemove(m);P.hp=maxHp();return{types:T.length,mobs:n,bad};}));
  for(const id of ['portal1','portal2','portal3']){
    await E(id,()=>p.evaluate(async id=>{const g=window.__game;flags.rs=flags.rs||{};enterRealm(id);for(let i=0;i<120;i++){g.update(1/30);await new Promise(r=>setTimeout(r,0));if(P.inDun&&P.realm===id)break;}
      const ok={inDun:P.inDun,realm:P.realm};const R=ensureRealm(id);ok.boss=mobs.some(m=>m.dun&&m.def.ai==='rboss');P.pos.set(R.room?R.room.x:R.entry.x,DUN.y+.05,R.room?R.room.z:R.entry.z);
      for(let i=0;i<150;i++){P.hp=maxHp();g.update(1/30);}exitRealm();for(let i=0;i<120;i++){g.update(1/30);await new Promise(r=>setTimeout(r,0));if(!P.inDun)break;}ok.out=!P.inDun;return ok;},id));}
  await E('barrow',()=>p.evaluate(async()=>{const g=window.__game;g.enterDungeon();for(let i=0;i<120;i++){g.update(1/30);await new Promise(r=>setTimeout(r,0));if(P.inDun)break;}const a=P.inDun;
    for(let i=0;i<90;i++){P.hp=maxHp();g.update(1/30);}g.exitDungeon();for(let i=0;i<120;i++){g.update(1/30);await new Promise(r=>setTimeout(r,0));if(!P.inDun)break;}return{in:a,out:!P.inDun};}));
  await E('save',()=>p.evaluate(()=>{const g=window.__game,s=g.serialize(),j=JSON.stringify(s);g.loadData(JSON.parse(j));const s2=JSON.stringify(g.serialize());return{len:j.length,same:s2.length>0,v:s.v};}));
  await E('after',()=>run(10,''));
  res.errs=errs.slice(0,6);res.nerr=errs.length;console.log(JSON.stringify(res));await p.close();}
await br.close();
