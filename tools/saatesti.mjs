/* v4.93 SÄÄTESTI: savun, höyryn, usvan, pilvien, sateen ja lumen nopeudet m/s eri säillä, sama tulos eri FPS:llä, ilmiöt näkyvät joka grafiikalla.
   Käyttö: node tools/saatesti.mjs   (palvelin portissa 8977, THREE=<three.min.js>). Tulostaa SÄÄ OK. */
const {chromium}=await import(process.env.PW||'/opt/node22/lib/node_modules/playwright/index.mjs');const BASE=process.env.BASE||'http://localhost:8977';let bad=0,n=0;
const ok=(t,v,x)=>{n++;if(!v)bad++;console.log((v?'ok   ':'VIRHE ')+t+(v?'':' → '+JSON.stringify(x)));};
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),errs=[];
const p=await(await b.newContext({viewport:{width:320,height:220}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};});
await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE,contentType:'application/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto(BASE+'/index.html');await p.waitForFunction('window.__game',null,{timeout:60000});
await p.evaluate(()=>{newGame();startPlay();mbgShow(false);state='play';TUT.hold=0;P.invul=1e9;Object.assign(SET,{noAuto:true,autoRes:false,shadow:'off',grass:0,particles:1,mega:false,megaTex:false,giga:false});applyGfx();renderer.render=()=>{};frame=()=>{};spawner=()=>{};for(const m of [...mobs])mobRemove(m);
 window.saa=(w,wd,s,dt=1/30)=>{weather.cur=w;weather.until=playTime+1e6;const W=windState();W.st=W.spd=wd;W.sT=1e6;W.hold=1e6;W.turn=0;W.a=.7;for(let i=0;i<s/dt;i++){P.hp=100;P.stam=100;update(dt);}};
 window.med=a=>{a=a.filter(isFinite).sort((x,y)=>x-y);return a.length?+a[a.length>>1].toFixed(3):null;};
 /* liikkuvien kohteiden nopeus: paikat ennen ja jälkeen T s */
 window.mit=(get,T=.5,dt=1/30)=>{const A=get(),m=Math.max(1,Math.round(T/dt));T=m*dt;for(let i=0;i<m;i++)update(dt);const B=get(),h=[],v=[];A.forEach((q,k)=>{const r=B[k];if(!q||!r||q[3]!==r[3])return;const d=Math.hypot(r[0]-q[0],r[2]-q[2])/T,y=(r[1]-q[1])/T;if(d<60&&Math.abs(y)<60){h.push(d);v.push(y);}});return [med(h),med(v),h.length];};
 window.koe=(w,wd,dt)=>{saa(w,wd,w==='myrsky'?45:12,dt);const o={};
  o.pilvi=mit(()=>CLOUDS.filter(c=>c.visible).map(c=>[c.position.x,c.position.y,c.position.z,c.id]),1,dt)[0];
  if(rain.visible)o.sade=mit(()=>{const a=rain.geometry.attributes.position.array,r=[];for(let i=0;i<a.length;i+=6)r.push([a[i],a[i+1],a[i+2],0]);return r;},.1,dt);
  if(snow.visible)o.lumi=mit(()=>{const a=snow.geometry.attributes.position.array,r=[];for(let i=0;i<a.length;i+=3)r.push([a[i],a[i+1],a[i+2],0]);return r;},.2,dt);
  smokeCols.length=0;for(const s of smokeParts)scene.remove(s.s);smokeParts.length=0;PF=1;fireOutSmoke(P.pos.x+3,P.pos.y,P.pos.z);for(let i=0;i<6/dt;i++)update(dt);
  o.savupatsas=mit(()=>smokeParts.map(q=>[q.s.position.x,q.s.position.y,q.s.position.z,q.s.id]),.5,dt);
  for(let i=0;i<10;i++)smokePuff(P.pos.x+2,P.pos.y+1,P.pos.z,1,.3);for(let i=0;i<1/dt;i++)update(dt);o.savupilvi=mit(()=>puffs.map(q=>[q.m.position.x,q.m.position.y,q.m.position.z,q.m.id]),.4,dt);
  for(let i=0;i<20;i++)emitEmber(P.pos.x+2,P.pos.y+1,P.pos.z,'smoke');for(let i=0;i<.6/dt;i++)update(dt);o.nuotio=mit(()=>embers.filter(e=>!e.sp).map(q=>[q.m.position.x,q.m.position.y,q.m.position.z,q.m.id]),.3,dt);
  return o;};
 /* portin usva ja höyry */
 window.portti=(w,wd,dt)=>{const k=Object.keys(LOC).find(k=>LOC[k].kind==='portal'),L=LOC[k],x=P.pos.x,z=P.pos.z,y=P.pos.y;P.pos.set(L.x+4,terrainH(L.x+4,L.z+7)+.1,L.z+7);saa(w,wd,16,dt);const g=S=>()=>S.filter(s=>s.life>0).map(s=>[s.x,s.y,s.z,s.max]),o={usva:mit(g(MIST),.5,dt),hoyry:mit(g(STEAM),.5,dt),peitto:med(MIST.filter(s=>s.life>0&&s.life<s.max*.7&&s.life>s.max*.3).map(s=>s.m.material.opacity))};P.pos.set(x,y,z);return o;};
 window.luola=(dt)=>{const p0=P.pos.clone();P.inDun=true;P.pos.set(dunEntry.x+.6,DUN.y+.05,dunEntry.z);for(let i=0;i<10/dt;i++){P.hp=100;update(dt);}const g=S=>()=>S.filter(s=>s.life>0).map(s=>[s.x,s.y,s.z,s.max]),o={usva:mit(g(MIST),.5,dt),hattara:mit(g(WISP),.5,dt),air:airV(5)};P.inDun=false;P.pos.copy(p0);for(let i=0;i<10;i++)update(dt);return o;};
});
await p.evaluate(()=>{SET.clouds=1;for(let i=0;i<20;i++){dayN=i;cloudDayN=-1;if(cloudDay())break;}dayT=.45;});
const S=[['selkea',2.5],['pilvi',5],['tihku',5],['sade',6],['sumu',1.5],['tuuli',11],['myrsky',18],['lumi',5]],R={};
for(const [w,v] of S){R[w]=await p.evaluate(([w,v])=>{if(w==='lumi'){MEGA.lvl=MEGA.lvl;}return koe(w,v,1/30);},[w,v]);console.log('     '+w.padEnd(7),JSON.stringify(R[w]));}
const bw=(v,a,c)=>v!=null&&v>=a&&v<=c;
ok('pilvet: selkeällä 0,2–1,3 m/s, myrskyssä nopeammin mutta alle 4 m/s',bw(R.selkea.pilvi,.2,1.3)&&R.myrsky.pilvi>R.selkea.pilvi*1.8&&R.myrsky.pilvi<4,[R.selkea.pilvi,R.myrsky.pilvi]);
ok('tihku putoaa 4–6 m/s, sade 8–10 m/s, myrsky 9–12 m/s',bw(-R.tihku.sade[1],4,6)&&bw(-R.sade.sade[1],8,10)&&bw(-R.myrsky.sade[1],9,12),[R.tihku.sade,R.sade.sade,R.myrsky.sade]);
ok('savupatsas nousee 0,4–1 m/s ja taipuu tuulen mukaan',S.every(([w])=>bw(R[w].savupatsas[1],.4,1))&&R.sumu.savupatsas[0]<R.selkea.savupatsas[0]&&R.selkea.savupatsas[0]<R.tuuli.savupatsas[0]&&R.tuuli.savupatsas[0]<R.myrsky.savupatsas[0],S.map(([w])=>R[w].savupatsas));
ok('tyynellä savu nousee melkein suoraan (sivulle alle nousun)',R.sumu.savupatsas[0]<R.sumu.savupatsas[1],R.sumu.savupatsas);
ok('savupilvi ja nuotion savu nousevat alle 1 m/s',S.every(([w])=>bw(R[w].savupilvi[1],.2,1)&&bw(R[w].nuotio[1],.2,.7)),S.map(([w])=>[R[w].savupilvi,R[w].nuotio]));
const L=await p.evaluate(()=>[portti('sumu',1.5,1/30),portti('selkea',3,1/30),portti('myrsky',18,1/30)]);
ok('usva portilla lähes paikallaan (sumulla alle 0,25 m/s, myrskyssä alle 2,6 m/s), höyry alle 0,8 m/s',L[0].usva[0]<.25&&L[1].usva[0]<.45&&L[2].usva[0]<2.6&&L.every(q=>q.hoyry[1]>.1&&q.hoyry[1]<.8),L);
ok('tuuli ja sade hajottavat usvan (myrskyssä alle 30 % sumusäästä)',L[2].peitto<L[0].peitto*.3,L.map(q=>q.peitto));
const D=await p.evaluate(()=>luola(1/30));ok('luolassa ilma seisoo: usva alle 0,1 m/s ja hattarat alle 0,2 m/s, ei tuulta',D.usva[0]<.1&&D.hattara[0]<.2&&D.air===0,D);
/* sama nopeus 15, 60 ja 120 kuvalla sekunnissa */
const F=await p.evaluate(()=>[1/15,1/60,1/120].map(dt=>{const o=koe('sade',6,dt);return [o.pilvi,o.sade[1],o.savupatsas[1],o.savupilvi[1]];}));
ok('sama vauhti 15, 60 ja 120 kuvalla sekunnissa (ero alle 15 %)',[0,1,2,3].every(i=>{const v=F.map(q=>Math.abs(q[i]));return Math.max(...v)<=Math.min(...v)*1.15+.02;}),F);
/* lumi vuorella */
const LU=await p.evaluate(()=>{let B=null;for(let i=0;i<20000&&!B;i++){const x=(Math.random()-.5)*600,z=(Math.random()-.5)*600,y=terrainH(x,z);if(y>18)B=[x,y,z];}const q=P.pos.clone();P.pos.set(B[0],B[1]+.1,B[2]);const o=koe('lumi',5,1/30);const s=snow.visible;P.pos.copy(q);return [s,o.lumi];});
ok('lumi leijuu 0,8–1,6 m/s alas tuulen mukana',LU[0]&&bw(-LU[1][1],.8,1.6)&&bw(LU[1][0],.4,3),LU);
/* ilmiöt syttyvät ja sammuvat, grafiikka ei muuta säätä eikä tuulta */
const T=await p.evaluate(()=>{const o={};for(const [w,f] of [['sade',()=>rain.visible&&wRain>.6],['myrsky',()=>wRain>1&&wDark>.4&&WIND.spd>12],['sumu',()=>wFog<.55&&!rain.visible],['selkea',()=>!rain.visible&&wDark<.1]]){saa(w,w==='myrsky'?18:3,40);o[w]=f();}return o;});ok('sade, myrsky, sumu ja selkeä vaihtuvat oikein',Object.values(T).every(v=>v===true),T);
const G=await p.evaluate(()=>{const o=[];for(const pr of ['Low','Ultra']){applyPreset(pr);applyGfx();saa('sade',6,3);o.push([+rainV().toFixed(3),+airV(2).toFixed(2),+mistK().toFixed(3)]);}return o;});ok('nopeudet samat Low ja Ultra',G[0][0]===G[1][0]&&Math.abs(G[0][1]-G[1][1])<.4&&G[0][2]===G[1][2],G);
ok('ei virheitä',!errs.length,errs.slice(0,4));console.log(bad?`${bad} VIRHETTÄ / ${n}`:`SÄÄ OK (${n})`);await b.close();process.exit(bad?1:0);
