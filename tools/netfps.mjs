// v4.59 käyttäjä: moninpeli matalalla FPS:llä – isäntä 5 FPS vs vieras 5 FPS (toinen normaali). Kriittiset kohdat: maailman aika (reaaliajassa, vieras samassa ajassa),
// toisen pelaajan liike, puunkaato ja tukit, poiminta, taistelu (olento ↔ vieras), chat, tauko, uni, yhteyden pysyvyys. 5 FPS = rAF-jarru (200 ms ruutu).
// Käyttö: python3 -m http.server 8977 (repon juuressa) + oma PeerServer (npx peerjs --port 9000 -H 127.0.0.1) ja:
//   PW=<playwright index.mjs> THREE=<three.min.js> node tools/netfps.mjs   → pitää tulostaa KAIKKI OK (kesto ~3 min). Pieni ikkuna + esiasetus 0 (normaali ≈ 20 FPS).
'use strict';
/* v4.74 GIGA=1: Giga ja Low samassa pelissä (kumpikin vuorollaan): samat olennot, paikat, osumat, vahinko ja sää; Gigan osat vain omalla koneella */
const gigaBody=async ({h,g,gid,hid,W,ok,sleep})=>{const lv=(p,on)=>p.evaluate(on=>{applyPreset(0);Object.assign(SET,{noAuto:true,mega:on,megaTex:on,giga:on});applyGfx();if(P.dead)respawn();P.hp=maxHp();P.invul=1e9;},on);
  for(const who of ['h','g']){const G=who==='h'?h:g,L=who==='h'?g:h,tag=`[Giga: ${who==='h'?'isäntä':'vieras'}, Low: toinen]`;await lv(L,false);await lv(G,true);ok(tag+' tasot 3 ja 0',await W(G,()=>MEGA.lvl===3,null,60000)&&await W(L,()=>MEGA.lvl===0,null,20000)||'taso');
    /* olennot: samat lajit, paikat, terveys ja pääosuma-alueen koko molemmilla */
    await g.evaluate(()=>{const o=[...NP.values()][0].f.g.position;P.pos.set(o.x+4,terrainH(o.x+4,o.z),o.z);P.vel.set(0,0,0);});await sleep(700);
    const ids=await h.evaluate(()=>{for(const m of [...mobs])mobRemove(m);return ['peura','kivivartija','karhu'].map((t,i)=>{const m=spawnMob(t,P.pos.x+5+i*3,P.pos.z+9,{noBorn:1,noVar:1});m.devSpawn=1;if(!m.nid)m.nid=++NMOB.nid;return m.nid;});});
    ok(tag+' olennot näkyvät toisella',await W(g,q=>q.every(k=>NMOB.dolls.has(k)),ids,15000)||'nuket');
    const want=await W(G,()=>mobs.some(m=>m.sk),null,40000);ok(tag+' Gigan mallit vain omalla koneella',want&&await L.evaluate(()=>!mobs.some(m=>m.sk)&&!GO.on&&rain.material.visible)||'mallit '+want);
    /* v4.79 KORJAUKSET 318: syntyvä olento kokonaan uudella mallilla Gigan koneella (ei vanhaa kehoa ja uutta päätä), toisella kokonaan vanhalla */
    {await W(G,()=>SKM.T.karju&&SKM.T.karju.parts.length>0,null,40000);const k=await h.evaluate(()=>{const m=spawnMob('karju',P.pos.x+4,P.pos.z+5);m.devSpawn=1;if(!m.nid)m.nid=++NMOB.nid;return m.nid;}),eh=k=>{const m=mobs.find(m=>m.nid===k)||NMOB.dolls.get(k);if(!m)return 'ei olentoa';let u=0,v=0;m.f.g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){const s=o.geometry.userData.sk;s===1?u++:s?0:v++;}});return [u,v];};
      await W(g,k=>NMOB.dolls.has(k),k,10000);await sleep(400);const a=await G.evaluate(eh,k),b2=await L.evaluate(eh,k);ok(tag+' syntyvä karju on kokonaan uusi Gigassa ja kokonaan vanha toisella',a[0]>4&&a[1]===0&&b2[0]===0&&b2[1]>9||JSON.stringify([a,b2]));await h.evaluate(k=>{const m=mobs.find(m=>m.nid===k);if(m)mobRemove(m);},k);}
    const M=p=>p.evaluate(q=>q.map(k=>{const m=NMOB.dolls.get(k)||NMOB.ids.get(k);if(!m)return null;const b=headBox(m);return [m.type,+m.def.r.toFixed(3),m.maxHp,+(b.max.y-b.min.y).toFixed(3)];}),ids);/* pää liikkuu (hengitys, katse) ja koneet ovat eri kohdassa liikettä → vaihteluväli 12 näytteestä; tarkka vertailu samassa asennossa on megatestissä */const A=await M(h),B=await M(g),R=(L,q)=>L.forEach((a,i)=>{if(a&&q[i]){a[4]=Math.min(a[4]??a[3],q[i][3]);a[5]=Math.max(a[5]??a[3],q[i][3]);}});for(let i=0;i<12;i++){await sleep(180);const [x,y]=await Promise.all([M(h),M(g)]);R(A,x);R(B,y);}ok(tag+' olentojen koko, terveys ja pääosuma samat',JSON.stringify(A.map(a=>a&&a.slice(0,3)))===JSON.stringify(B.map(a=>a&&a.slice(0,3)))&&A.every((a,i)=>a&&B[i]&&a[4]<B[i][5]+.05&&B[i][4]<a[5]+.05)||JSON.stringify([A,B]));
    /* vieraan isku isännän olentoon: vahinko sama kuin Lowlla */
    await h.evaluate(k=>{const m=NMOB.ids.get(k);DEVF.freeze=true;m.hp=m.maxHp;},ids[1]);const hp0=await h.evaluate(k=>NMOB.ids.get(k).hp,ids[1]);let n=0,okh=false,hit=0,why='';for(;n<5&&!okh;n++){why=await g.evaluate(k=>{const m=NMOB.dolls.get(k);P.hp=maxHp();const a=Math.atan2(P.pos.x-m.pos.x,P.pos.z-m.pos.z),x=m.pos.x+Math.sin(a)*1.4,z=m.pos.z+Math.cos(a)*1.4;P.pos.set(x,terrainH(x,z),z);P.vel.set(0,0,0);P.crouch=false;return losClear(x,P.pos.y+1.3,z,m.pos.x,mobEyeY(m),m.pos.z);},ids[1]);await sleep(1200);   /* isäntä tarkistaa etäisyyden: sijainti ensin perille */
      hit=await g.evaluate(k=>{const m=NMOB.dolls.get(k);P.yaw=Math.atan2(m.pos.x-P.pos.x,m.pos.z-P.pos.z);window.__fd=P.fx.dmg;doMeleeHit(Object.assign({},ITEMS.rautakirves,{range:3}));return +Math.hypot(m.pos.x-P.pos.x,m.pos.z-P.pos.z).toFixed(2);},ids[1]);okh=await W(h,([k,h0])=>{const m=NMOB.ids.get(k);return !m||m.dead||m.hp<h0;},[ids[1],hp0],3000);}
    const d=hp0-await h.evaluate(k=>{const m=NMOB.ids.get(k);return m&&!m.dead?m.hp:0;},ids[1]);await h.evaluate(()=>{DEVF.freeze=false;});(gigaBody.d=gigaBody.d||[]).push(+(d/await g.evaluate(()=>__fd)).toFixed(2));   /* märkä pelaaja lyö heikommin (sama sääntö kaikilla) */console.log(tag,'iskuja',n,'etäisyys',hit,'näkö',why);ok(tag+' isku osuu',okh||'ei osunut '+d);
    /* sää ja vuorokausi yhteiset, omat asetukset eivät vaihdu */
    await h.evaluate(()=>{weather.cur='sade';weather.until=1e9;NETW.envT=0;});ok(tag+' sade molemmilla',await W(h,()=>wRain>.3,null,60000)&&await W(g,()=>wRain>.3,null,60000)||JSON.stringify([await h.evaluate(()=>[weather.cur,wRain]),await g.evaluate(()=>[weather.cur,wRain])]));await sleep(1500);
    ok(tag+' Gigan sade vain Gigalla, tavallinen Lowlla',await G.evaluate(()=>GX.wx&&GX.rainM.visible&&!rain.material.visible)&&await L.evaluate(()=>!GX.wx&&rain.material.visible&&!(GX.rainM&&GX.rainM.visible))||'sade');
    ok(tag+' yhteys pysyy, toinen pelaaja oikeassa paikassa',await h.evaluate(()=>NET.mode==='host'&&NP.size===1)&&await g.evaluate(()=>NET.mode==='guest'&&NP.size===1)||'yhteys');
    await h.evaluate(()=>{for(const m of [...mobs])mobRemove(m);weather.cur='selkea';wRain=0;});await lv(G,false);await sleep(800);ok(tag+' Giga pois: tavallinen sade ja mallit takaisin',await G.evaluate(()=>rain.material.visible&&!GX.wx&&!GO.on&&!mobs.some(m=>m.sk))||'jäi');}
  ok('Giga ja Low: iskun vahinko sama',gigaBody.d[0]===gigaBody.d[1]||JSON.stringify(gigaBody.d));};
/* v4.76 GIGA=2 (SUUNTA=1|2 = vain toinen suunta; aja yksitellen, rinnakkain lyönnin vana voi jäädä näkemättä): toisen pelaajan toimintojen efektit näkyvät Gigassa molempiin suuntiin (oikeat toiminnot, laskuri katsojan koneella) */
const efektiBody=async ({h,g,W,ok,sleep})=>{for(const p of [h,g])await p.evaluate(()=>{applyPreset(0);Object.assign(SET,{noAuto:true,renderDist:60,grass:0,shadow:'off',blood:'normal',mega:true,megaTex:true,giga:true});applyGfx();P.hp=maxHp();P.invul=1e9;for(const m of [...mobs])mobRemove(m);spawnFor=()=>{};
    window.__n={};const cnt=(n,f)=>{const o=window[n];window[n]=function(...a){try{const k=f?f(...a):n;if(k)__n[k]=(__n[k]||0)+1;}catch(e){}return o.apply(this,a);};};cnt('burst',(x,y,z,c)=>'burst:'+c);cnt('bleed');cnt('gaSplash');cnt('gaTreeFall');cnt('ftSwing',k=>typeof k==='object'?'ftSwing:muu':'');cnt('duTrail',f=>[...NP.values()].some(o=>o.f===f)?'ftSwing:muu':'');   /* v4.90 taisteluanimaatio piirtää vanan itse (duel.js) */cnt('gbBody',(dt,o)=>o&&o.id?'kuplat:muu':'');cnt('gaRing');cnt('gfiLevel',p=>p?'taso:muu':'');cnt('gfiSlam');cnt('shootArrow',(a,b,c,d,o)=>o==='vis'?'nuoli:muu':'');cnt('killNode');});
  for(const p of [h,g])ok('Giga päällä',await W(p,()=>MEGA.lvl===3,null,90000)||'taso');
  for(const [A,O,tag] of [[g,h,'[vieras tekee, isäntä näkee]'],[h,g,'[isäntä tekee, vieras näkee]']].filter((_,i)=>!process.env.SUUNTA||+process.env.SUUNTA===i+1)){const N=async(nimi,f,arg,want,wait=2500,kerrat=1)=>{await O.evaluate(()=>{for(const k in __n)delete __n[k];});let r=false;for(let y=0;y<kerrat&&!r;y++){await A.evaluate(f,arg);for(let i=0;i<wait/250&&!r;i++){await sleep(250);r=await O.evaluate(w=>w.some(k=>__n[k]>0),want);}}ok(tag+' '+nimi,r||JSON.stringify(await O.evaluate(()=>__n)));};
    /* katsoja viereen */const c=await A.evaluate(()=>{const n=nodes.filter(n=>n.alive&&n.type==='lohkare'&&terrainH(n.x+4,n.z)>water.position.y+1).sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];const x=n.x+(n.def.cr||n.def.r||1)*n.s+1.1;P.pos.set(x,terrainH(x,n.z),n.z);P.vel.set(0,0,0);P.yaw=Math.atan2(n.x-x,0);window.__k=n.id;return [x,n.z];});
    await O.evaluate(([x,z])=>{P.pos.set(x+3,terrainH(x+3,z+3),z+3);P.vel.set(0,0,0);},c);await A.evaluate(()=>{for(const s of inv)if(s)s.eq=false;invAdd('rautamiekka',1);const s=inv.find(s=>s&&s.id==='rautamiekka');s.eq=true;updateGear();});await sleep(1800);
    await N('kiven hakkaus: sirut',()=>{const n=nodes.find(n=>n.id===__k);P.yaw=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);camYaw=P.yaw+Math.PI;doMeleeHit(ITEMS.rautahakku);},0,['burst:'+0x8f8d86]);
    await N('kaivaminen: maa lentää',()=>{terraFx('dig',{x:P.pos.x+1,z:P.pos.z+1});},0,[0x6b4e30,0xc9b683,0x3a2c1e,0xe4eaee,0x7d776c].map(v=>'burst:'+v));
    await N('torjunta: kipinät',()=>{plSnd('lyonnit','torjunta');},0,['burst:'+0xffe08a]);
    await N('juominen',()=>{plSnd('kaytto','juominen');},0,['burst:'+0x7fc4e8]);
    await N('lyönti: vana',()=>{P.atk={t:0,dur:.6,hitAt:.3,done:true,w:ITEMS.rautamiekka};},0,['ftSwing:muu'],2500,4);   /* vana kestää 0,3 s: testikoneen 2–3 FPS voi ohittaa yhden lyönnin */
    await A.evaluate(()=>{const n=nodes.filter(n=>n.alive&&n.def.kind==='tree').sort((a,b)=>dist2(a.x,a.z,P.pos.x,P.pos.z)-dist2(b.x,b.z,P.pos.x,P.pos.z))[0];const x=n.x+1.2;P.pos.set(x,terrainH(x,n.z),n.z);P.yaw=Math.atan2(n.x-x,0);window.__p=n.id;});await sleep(1500);await O.evaluate(id=>{const n=nodes.find(q=>q.id===id);P.pos.set(n.x+5,terrainH(n.x+5,n.z+4),n.z+4);},await A.evaluate(()=>__p));await sleep(1200);
    await N('puun hakkaus: lastut',()=>{const n=nodes.find(q=>q.id===__p);P.yaw=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);camYaw=P.yaw+Math.PI;doMeleeHit(ITEMS.rautakirves);},0,['burst:'+0x8a5a32]);
    let kaatui=false;for(let i=0;i<14&&!kaatui;i++){await A.evaluate(()=>{const n=nodes.find(q=>q.id===__p);if(n&&n.alive){P.stam=100;P.yaw=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);doMeleeHit(ITEMS.rautakirves);}});await sleep(500);kaatui=await O.evaluate(()=>__n.gaTreeFall>0);}ok(tag+' puun kaato: lehdet ja lastut',kaatui||JSON.stringify(await O.evaluate(()=>__n)));
    await N('tasonnousu',()=>{const s=lvlInfo().L;lvlInfo=(f=>(...a)=>{const r=f(...a);r.L=Math.max(r.L,s+1);return r;})(lvlInfo);},0,['taso:muu'],6000);
    await N('nuoli',()=>{shootArrow(new V3(P.pos.x,P.pos.y+1.5,P.pos.z),new V3(1,.2,0).normalize(),30,5,'player',7,true);},0,['nuoli:muu'],4000);
    /* osuma olentoon */const id=await h.evaluate(()=>{const m=spawnMob('karhu',P.pos.x+2.4,P.pos.z,{noBorn:1,noVar:1});m.devSpawn=1;if(!m.nid)m.nid=++NMOB.nid;DEVF.freeze=true;return m.nid;});await W(g,k=>NMOB.dolls.has(k),id,8000);const mp=await h.evaluate(k=>{const m=NMOB.ids.get(k);return [m.pos.x,m.pos.z];},id);await A.evaluate(([x,z])=>{P.pos.set(x-1.4,terrainH(x-1.4,z),z);},mp);await O.evaluate(([x,z])=>{P.pos.set(x+3,terrainH(x+3,z+4),z+4);},mp);await sleep(1500);
    await N('osuma olentoon: veri',k=>{const m=NMOB.dolls.get(k)||NMOB.ids.get(k);P.pos.set(m.pos.x-1.4,terrainH(m.pos.x-1.4,m.pos.z),m.pos.z);P.yaw=Math.atan2(m.pos.x-P.pos.x,m.pos.z-P.pos.z);camYaw=P.yaw+Math.PI;doMeleeHit(ITEMS.rautamiekka);},id,['bleed'],4000,3);   /* karhu kävelee (ei DEV-pysäytystä): lyöjä astuu viereen juuri ennen iskua */
    await h.evaluate(()=>{DEVF.freeze=false;for(const m of [...mobs])mobRemove(m);});
    /* vesi */const w=await A.evaluate(()=>{for(let i=0;i<6000;i++){const a=i*2.4,q=Math.sqrt(i/6000)*230,x=Math.cos(a)*q,z=Math.sin(a)*q;if(terrainH(x,z)<water.position.y-4&&terrainH(x+7,z)<water.position.y-2)return [x,z];}});await O.evaluate(([x,z])=>{P.pos.set(x+7,water.position.y-.6,z);},w);await A.evaluate(([x,z])=>{P.pos.set(x,water.position.y+3,z);P.vy=0;},w);await sleep(700);
    /* v4.89 hyppy vasta laskurin nollauksen jälkeen (ennen pudotus alkoi 0,7 s aiemmin ja läiskytys jäi välillä mittauksen ulkopuolelle) */
    await N('veteen hyppy: läiskytys ja kuplat',([x,z])=>{P.pos.set(x,water.position.y+4.5,z);P.vel.set(0,0,0);},w,['gaSplash'],4000,3);ok(tag+' kuplat toisen ympärillä',await W(O,()=>__n['kuplat:muu']>0,null,8000)||JSON.stringify(await O.evaluate(()=>__n)));for(const p of [h,g])await p.evaluate(()=>{P.drownT=0;P.hp=maxHp();P.pos.set(0,terrainH(0,0),0);});await sleep(800);}
  /* pomon isku vieraalle */await g.evaluate(()=>{for(const k in __n)delete __n[k];});await h.evaluate(()=>{const m=spawnMob('vartija',P.pos.x+5,P.pos.z,{noBorn:1});if(!m.nid)m.nid=++NMOB.nid;window.__b=m;nbFx(m,{k:'slam',x:P.pos.x+3,y:P.pos.y,z:P.pos.z,r:5,c:0xc8c2b0,w:0x5d5a54});});ok('pomon alueisku näkyy vieraalle Gigan efekteinä',await W(g,()=>__n.gfiSlam>0,null,6000)||JSON.stringify(await g.evaluate(()=>__n)));
  for(const p of [h,g])ok('piirto ehjä',await p.evaluate(()=>GIGA.err===0&&MEGA.lvl===3)||'virhe');};
const body=async ({h,g,gid,hid,W,ok,sleep})=>{
  const fps=p=>p.evaluate(()=>new Promise(r=>{let n=0;const t=performance.now();const f=()=>{n++;if(performance.now()-t<2500)requestAnimationFrame(f);else r(+(n/2.5).toFixed(1));};requestAnimationFrame(f);}));
  for(const p of [h,g])await p.evaluate(()=>{applyPreset(0);SET.noAuto=true;applyGfx();for(const m of [...mobs])if(m.def.ai==='hostile'||m.def.stalk)mobRemove(m);P.hp=maxHp();});
  const slow=(p,on)=>p.evaluate(on=>{window.__slowOn=on;if(on&&!window.__slowF){window.__slowF=1;let last=performance.now();const f=()=>{if(window.__slowOn){while(performance.now()-last<200){}}last=performance.now();requestAnimationFrame(f);};requestAnimationFrame(f);}},on);
  const name={h:'isäntä',g:'vieras'};
  for(const who of ['h','g']){const S=who==='h'?h:g,F=who==='h'?g:h,tag=`[${name[who]} 5 FPS]`;
    await slow(S,true);await sleep(2500);const f1=[await fps(h),await fps(g)];console.log(tag,'fps isäntä/vieras',f1);
    const t0=Date.now();
    // 1. maailman aika: isännän tahti oikeaan aikaan nähden ja vieraan ero isäntään
    /* v4.76 vieraan kello tasoittuu liukuen (nwClockG) → enintään neljä 5 s mittausta, joista viimeisen on osuttava rajoihin */
    let akOk='';for(let kk=0;kk<4&&akOk!==true;kk++){const a=await h.evaluate(()=>[dayN+dayT,performance.now()]);await sleep(5000);const b=await h.evaluate(()=>[dayN+dayT,performance.now()]);const DL=await h.evaluate(()=>DAY_LEN);const HR=(b[0]-a[0])*DL/((b[1]-a[1])/1000);
      const d=[];for(let i=0;i<4;i++){const [x,y]=await Promise.all([h.evaluate(()=>[dayN+dayT,Date.now()]),g.evaluate(()=>[dayN+dayT,Date.now()])]);d.push(+((y[0]-x[0])*DL-HR*(y[1]-x[1])/1000).toFixed(2));await sleep(700);}
      d.sort((p,q)=>Math.abs(p)-Math.abs(q));console.log(tag,'isännän maailman tahti',HR.toFixed(2),'vieraan ero s',d);
      akOk=HR>.9&&Math.abs(d[1])<.6||JSON.stringify([HR,d]);}
    ok(tag+' aika: isännän maailma reaaliajassa (≥ 0,9) ja vieras samassa ajassa',akOk);
    // 2. toisen pelaajan liike: kumpikin siirtää hahmoaan, toinen näkee 2 s:ssa
    for(const [P1,P2,id] of [[h,g,hid],[g,h,gid]]){const tgt=await P1.evaluate(()=>{const x=P.pos.x+6,z=P.pos.z+3;P.pos.set(x,terrainH(x,z),z);P.vel.set(0,0,0);return [x,z];});
      const t=Date.now();const seen=await W(P2,([id,x,z])=>{const o=NP.get(id);return !!o&&Math.hypot(o.f.g.position.x-x,o.f.g.position.z-z)<.6;},[id,tgt[0],tgt[1]],8000);
      ok(tag+' liike: '+(P1===h?'isäntä':'vieras')+' näkyy toisella oikeassa paikassa',seen&&Date.now()-t<3000||'viive '+(Date.now()-t)+' ms '+seen);}
    // 3. vieras kaataa puun ja hajottaa tukin isännän kautta
    {const W3=await g.evaluate(()=>Object.assign({},ITEMS.rautakirves,{range:2.2}));
      const tr=await h.evaluate(()=>{let b=null,bd=1e9;for(const n of nodes)if(n.alive&&n.def.kind==='tree'&&n.type!=='aarnipuu'&&n.s>1&&n.s<1.25){const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<bd){bd=d;b=n;}}return {id:b.id,x:b.x,z:b.z};});
      await g.evaluate(t=>{P.pos.set(t.x-1.2,terrainH(t.x-1.2,t.z),t.z);P.vel.set(0,0,0);},tr);await h.evaluate(t=>{P.pos.set(t.x+5,terrainH(t.x+5,t.z+4),t.z+4);},tr);await sleep(800);
      for(const p of [h,g])await p.evaluate(()=>{P.hp=maxHp();P.invul=1e5;});   /* v4.74 luonnon olento ei saa kaataa pelaajaa ennen taistelukohtaa (kohta 5 poistaa suojan vieraalta) */
      let hits=0;for(let i=0;i<50;i++){const a=await g.evaluate(([id,w])=>{const n=nwNode(id);if(!n.alive)return 0;P.yaw=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);doMeleeHit(w);return 1;},[tr.id,W3]);if(!a)break;hits++;await sleep(300);}
      const fell=await W(h,id=>logs.some(l=>l.key>>2===id),tr.id,15000)&&await W(g,id=>logs.some(l=>l.key>>2===id),tr.id,15000);
      const L=await h.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>l.key),tr.id),LG=await g.evaluate(id=>logs.filter(l=>l.key>>2===id).map(l=>l.key),tr.id);
      ok(tag+' puu kaatuu vieraan iskuista, samat tukit molemmilla',fell&&L.length>0&&JSON.stringify(L)===JSON.stringify(LG)||JSON.stringify([hits,L,LG]));
      const k=L[0];if(k!=null){await g.evaluate(k=>{const l=nwLog(k);const dx=l.bx-l.ax,dz=l.bz-l.az,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,x=l.x+nx*1.1,z=l.z+nz*1.1;P.pos.set(x,terrainH(x,z),z);P.yaw=Math.atan2(-nx,-nz);},k);await sleep(500);
        for(let i=0;i<40;i++){const r=await g.evaluate(([k,w])=>{if(!nwLog(k))return 0;doMeleeHit(w);return 1;},[k,W3]);if(!r)break;await sleep(300);}
        ok(tag+' tukki hajoaa vieraan iskuista molemmilla',await W(h,k=>!nwLog(k),k,10000)&&await W(g,k=>!nwLog(k),k,10000)||'tukki jäi');}
      // 4. poiminta: vieras kävelee pudonneen puun luo
      const got=await W(g,()=>[...NETW.dm.values()].some(d=>d.id==='puu'&&d.rest),null,20000);
      if(got){const pk=await g.evaluate(()=>{const e=[...NETW.dm].find(([k,d])=>d.id==='puu'&&d.rest);const m=e[1].mesh.position;P.pos.set(m.x,terrainH(m.x,m.z),m.z);P.vel.set(0,0,0);return [e[0],invCount('puu')];});
        ok(tag+' poiminta isännän kautta: reppuun ja pois molemmilta',await W(g,pk=>invCount('puu')>pk[1]&&!NETW.dm.has(pk[0]),pk,10000)&&await W(h,k=>!NETW.dm.has(k),pk[0],10000)||'poiminta '+JSON.stringify(await g.evaluate(k=>[P.dead,P.hp,state,P.pos.toArray().map(v=>+v.toFixed(1)),NETW.dm.has(k)&&NETW.dm.get(k).mesh.position.toArray().map(v=>+v.toFixed(1))],pk[0])));}
      else ok(tag+' poiminta (pudotus ei asettunut)','pudotus ei asettunut 20 s:ssa');}
    // 5. taistelu: isännän olento, vieras lyö ja olento lyö vierasta
    {const mk=await h.evaluate(gid=>{const g=NP.get(gid);const x=g.f.g.position.x+4,z=g.f.g.position.z;/* v4.78 isäntä kauas: olento valitsee lähimmän pelaajan, joten vieressä seissyt isäntä sai välillä iskut */{const X=x-30;P.pos.set(X,terrainH(X,z),z);P.vel.set(0,0,0);}const m=spawnMob('hiisi',x,z);m.devSpawn=1;if(!m.nid)m.nid=++NMOB.nid;return m.nid;},gid);   /* v4.65 hiisi: sudet ovat päivällä rauhallisia */
      await g.evaluate(()=>{P.hp=maxHp();P.invul=0;P.spawnProt=0;window.__hp0=P.hp;});
      const hurt=await W(g,()=>P.hp<__hp0||P.dead,null,20000);
      await g.evaluate(()=>{if(!P.dead)P.hp=maxHp();});
      const r=await g.evaluate(k=>{const m=NMOB.dolls.get(k);if(!m||m.dead)return null;P.yaw=Math.atan2(m.pos.x-P.pos.x,m.pos.z-P.pos.z);const x=m.pos.x-Math.sin(P.yaw)*1.2,z=m.pos.z-Math.cos(P.yaw)*1.2;P.pos.set(x,terrainH(x,z),z);for(let i=0;i<2;i++)doMeleeHit(Object.assign({},ITEMS.rautakirves,{range:3}));return 1;},mk);
      const hit=r!=null&&await W(h,k=>{const m=NMOB.ids.get(k);return !m||m.dead||m.hp<m.maxHp;},mk,8000);
      ok(tag+' taistelu: olento vahingoittaa vierasta, vieraan isku osuu isännän olentoon',hit&&hurt||JSON.stringify([r,hit,hurt,await g.evaluate(k=>{const m=NMOB.dolls.get(k);return [P.dead,P.hp,state,m&&+m.pos.distanceTo(P.pos).toFixed(1)];},mk)]));
      await h.evaluate(()=>{for(const m of [...mobs])if(m.type==='susi'||m.type==='hiisi')mobRemove(m);});await g.evaluate(()=>{if(P.dead&&state==='dead')respawn();});await W(g,()=>!P.dead,null,10000);await g.evaluate(()=>{if(P.dead)respawn();P.hp=maxHp();});await sleep(500);}
    // 6. chat edestakaisin
    {const t=Date.now();await g.evaluate(()=>chatSubmit?0:0);await g.evaluate(()=>{NETC.inp&&0;netSend(NET.r,{t:'chat',m:'hei 5fps'});});
      const c=await W(h,()=>NETC.lines.some(x=>x.m==='hei 5fps'),null,8000);ok(tag+' chat vieraalta isännälle < 3 s',c&&Date.now()-t<3000||'chat '+(Date.now()-t));
      await h.evaluate(()=>{NETC.lines=NETC.lines.filter(x=>x.m!=='hei 5fps');});}
    // 7. tauko: isäntä pysäyttää, vieras jäätyy, jatko
    {await h.evaluate(()=>{if(P.dead&&state==='dead')respawn();});await W(h,()=>!P.dead&&state==='play',null,10000);const hs0=await h.evaluate(()=>[state,P.dead,openPanel]);await h.evaluate(()=>{pauseGame();pauseRun=false;refreshMenu();});const hs1=await h.evaluate(()=>[state,pauseRun,NET.pz]);const fz=await W(g,()=>netFrozen(),null,8000);await h.evaluate(()=>$('#bResume').click());const un=await W(g,()=>!netFrozen(),null,8000);
      ok(tag+' tauko ja jatko välittyvät',fz&&un||JSON.stringify([fz,un,hs0,hs1]));}
    // 9. uni: molemmat sänkyyn → aamu kaikilla, ajat samat
    {const d0=await h.evaluate(()=>{for(const p of [...pieces])if(p.t==='sanky')removePiece(p);for(const dx of [5,8]){const x=P.pos.x+dx,z=P.pos.z+4;addPiece('sanky',x,terrainH(x,z),z,0);}for(const m of [...mobs])if(m.def.ai==='hostile')mobRemove(m);dayT=.9;NETW.envT=0;return dayN;});
      await W(g,()=>pieces.filter(p=>p.t==='sanky').length>=2&&isNight(),null,15000);
      await g.evaluate(()=>{for(const m of [...mobs])if(m.def.ai==='hostile')mobRemove(m);const b=pieces.filter(p=>p.t==='sanky').sort((a,b)=>a.x-b.x)[1];P.pos.set(b.x+1.3,b.y+.1,b.z);nsBedEnter(b);});await sleep(1200);
      await h.evaluate(()=>{const b=pieces.filter(p=>p.t==='sanky').sort((a,b)=>a.x-b.x)[0];P.pos.set(b.x+1.3,b.y+.1,b.z);nsBedEnter(b);});
      const mo=await W(h,d=>dayN===d+1&&!isNight()&&!NEND.in,d0,30000)&&await W(g,d=>dayN===d+1&&!isNight()&&!NEND.in,d0,30000);await sleep(5000);
      const [x,y]=await Promise.all([h.evaluate(()=>dayN+dayT),g.evaluate(()=>dayN+dayT)]);
      ok(tag+' uni: kaikki sängyssä → aamu molemmilla, sama aika',mo&&Math.abs(x-y)*720<1.2||JSON.stringify([mo,x,y]));}
    // 8. yhteys pysyi koko ajan
    ok(tag+' yhteys pysyi ('+Math.round((Date.now()-t0)/1000)+' s)',await h.evaluate(gid=>NET.conns.has(gid)&&NET.conns.get(gid).joined,gid)&&await g.evaluate(()=>NET.mode==='guest')||'yhteys katkesi');
    await slow(S,false);await sleep(1500);}
};

const { chromium } = await import(process.env.PW||'playwright');
const THREE_JS=process.env.THREE,BASE='http://localhost:8977/index.html',Q=`?peerHost=127.0.0.1&peerPort=9000`;
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const R={},ok=(k,v)=>{R[k]=v===true?true:(v||'VIRHE');console.log((v===true?'OK  ':'XX  ')+k+(v===true?'':' '+v));},errs=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function page(name,opts,init){const ctx=await b.newContext(Object.assign({viewport:{width:+(process.env.VW||480),height:+(process.env.VH||300)}},opts||{}));const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(name+': '+e.message+' @ '+(e.stack||'').split('\n')[1]));
  await p.addInitScript(init||(()=>{}));await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};});
  await p.route('**/three.min.js',r=>r.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  await p.route('**/fonts.googleapis.com/**',r=>r.abort());return p;}
const ready=p=>p.waitForFunction('window.__game&&typeof NET!=="undefined"',null,{timeout:120000});
const W=(p,f,arg,to=8000)=>p.waitForFunction(f,arg,{timeout:to}).then(()=>true).catch(()=>false);
const MC=()=>{if(window.__mc)return;window.__mc=[];const keep=window.msg;window.msg=function(t,c){window.__mc.push(String(t));return keep.apply(this,arguments);};};
try{
  const h=await page('isäntä',null,()=>{if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','4321');localStorage.setItem('hmo_pname','Isäntä');}});
  await h.goto(BASE+Q);await ready(h);
  const code=await h.evaluate(()=>new Promise(res=>{setCurList('mp');setCurSlot(1);const m=listMeta('mp');m[1]={name:'Mini',at:Date.now(),day:1,lvl:1,mapId:MAP_ID,min:0};setListMeta('mp',m);
    window.__game.newGame();startPlay();saveGame(true);netHostStart((o,e)=>res(o?NET.code:'ERR '+e));}));
  const mk=async nm=>{const g=await page(nm,null,new Function(`if(!sessionStorage.getItem('_i')){sessionStorage.setItem('_i','1');localStorage.setItem('hmo_map','3');localStorage.setItem('hmo_seed','777');localStorage.setItem('hmo_pname','${nm}');}`));
    await g.goto(BASE+Q);await ready(g);await g.evaluate(c=>netJoin(c,()=>{}),code);await g.waitForNavigation({timeout:60000}).catch(()=>{});await ready(g);
    await g.waitForFunction('NET.mode==="guest"&&started&&state==="play"&&NETW.ready&&NCH.base',null,{timeout:90000}).catch(()=>{});
    for(let i=0;i<4;i++){try{await g.evaluate(MC);break;}catch(e){await sleep(1500);await ready(g);}}return g;};
  const g=await mk('Matti');await h.evaluate(MC);
  for(const p of [h,g])await p.waitForFunction('NP.size>=1',null,{timeout:20000}).catch(()=>{});
  const gid=await g.evaluate(()=>NET.id),hid=await h.evaluate(()=>NET.id);
  console.log('liitytty',code,gid,hid);
  await (process.env.GIGA==='2'?efektiBody:process.env.GIGA?gigaBody:body)({h,g,gid,hid,W,ok,sleep,mk,page,code,MC});
}catch(e){console.log('POIKKEUS',e.message);errs.push('POIKKEUS '+e.message);}
console.log('errors',errs);const bad=Object.values(R).filter(v=>v!==true).length+errs.length;console.log(bad?'VIRHEITÄ: '+bad:'KAIKKI OK');await b.close();process.exit(bad?1:0);
