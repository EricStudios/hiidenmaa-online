// v3.61 lopputekstien taustakuvat (img/credits/cNN.jpg): python3 -m http.server 8977 + THREE=/polku/three.min.js node tools/lopputekstikuvat/render.mjs tools/lopputekstikuvat/kohtaukset.js
// → OUT-kansioon PNG:t; mustavalkoiseksi ja 960×540 JPEG:ksi (PIL: convert('L'), kontrasti 1.12, laatu 78). ONLY=c05,c09 = vain nämä.
import fs from 'fs';
const { chromium } = await import(process.env.PW||'playwright');
const THREE_JS=process.env.THREE||'node_modules/three/build/three.min.js';
const OUT=process.env.OUT||'/tmp/lopputekstikuvat/';fs.mkdirSync(OUT,{recursive:true});
const MAP=process.argv[3]||'0',PRE=process.argv[4]||'5';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.addInitScript(m=>{Element.prototype.requestPointerLock=function(){};localStorage.setItem('hmo_map',m);localStorage.setItem('hmo_seed','0');localStorage.setItem('hmo_intro','1');},MAP);
await p.route('**/three.min.js',r=>r.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://localhost:8977/index.html');await p.waitForFunction('window.__game',null,{timeout:180000});await p.waitForTimeout(2500);
await p.evaluate(`(()=>{const g=window.__game;applyPreset(${PRE});SET.pixelRatio=1;applyGfx();g.newGame();g.startPlay();g.setState('play');document.getElementById('menu').hidden=true;for(let i=0;i<10;i++)g.update(1/30);
 window.findB=(b,o={})=>{const R=mulberry32(o.seed||1);for(let i=0;i<80000;i++){const x=(R()-.5)*640,z=(R()-.5)*640,h=terrainH(x,z);if(h<(o.hmin??1)||h>(o.hmax??60))continue;if(b&&biomeAt(x,z,h)!==b)continue;if(o.test&&!o.test(x,z,h))continue;return {x,z,h};}return null;};
 window.settle=(n)=>{const g=window.__game;for(let i=0;i<(n||90);i++)g.update(1/30);};
 window.place=(x,z,dt,w)=>{dayT=dt;weather={cur:w||'selkea',until:playTime+1e6};P.pos.set(x,terrainH(x,z),z);P.vy=0;};
 window.cam=(c,l,fov)=>{camera.position.set(c[0],c[1],c[2]);camera.lookAt(l[0],l[1],l[2]);camera.fov=fov||50;camera.updateProjectionMatrix();renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');};
 return 1;})()`);
const scenes=fs.readFileSync(process.argv[2],'utf8').split(/^\/\/ ===== /m).filter(s=>s.trim());
for(const sc of scenes){const name=sc.split('\n')[0].trim(),body=sc.slice(sc.indexOf('\n')+1);if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue;
  const t0=Date.now();try{const d=await p.evaluate(`(async()=>{const g=window.__game;fig.g.visible=true;${body}})()`);
    if(typeof d==='string'&&d.startsWith('data:image')){fs.writeFileSync(OUT+name+'.png',Buffer.from(d.split(',')[1],'base64'));console.log(name,'ok',((Date.now()-t0)/1000).toFixed(1)+'s');}else console.log(name,'->',JSON.stringify(d));}
  catch(e){console.log(name,'VIRHE',e.message.slice(0,300));}}
console.log('errs',JSON.stringify(errs.slice(0,8)));await b.close();
