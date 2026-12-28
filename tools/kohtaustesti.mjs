// v4.90 VIDEOSTA TUODUT KOHTAUKSET MONINPELISSÄ: oikea isäntä ja vieras, sama tapahtuma molemmilla koneilla.
// Käyttö: palvelin portissa 8977 ja PeerServer 9000 kuten netfps.mjs:
//   THREE=<three.min.js> OSA=1 node tools/kohtaustesti.mjs   (kolme osaa, noin minuutti kukin; voi ajaa kaksi rinnakkain)
//   OSA=1 Kalmankehä: valopatsas, purkaus ja pölyaalto, kalmo nousee maasta, poron silmät; OSA=2 sudet kiertävät kiveä, kivikarhu herää ja kaatuu;
//   OSA=3 toinen pelaaja: herääminen, riimukiven kosketus, soihtu sateessa, elokuvamainen isku, askeleet
//   → pitää tulostaa KAIKKI OK. KUVA=<kansio> tallentaa kuvat molemmilta koneilta. TASO=3 = isäntä Giga, vieras Mega-tekstuurit (hitaampi).
'use strict';
const osa=+process.env.OSA||1,TASO=+process.env.TASO||1,kuva=async(p,n)=>{if(process.env.KUVA){await p.evaluate(()=>{if(document.getElementById('_kt'))return;const s=document.createElement('style');s.id='_kt';s.textContent='#hud,#loadScr,#tips,#tipBox,.tipCard,#msgs,#floaters,#lockHint,#zoneB{display:none!important}';document.head.appendChild(s);for(const e of document.body.children)if(!e.querySelector('canvas')&&e.tagName!=='CANVAS'&&e.tagName!=='SCRIPT')e.style.visibility='hidden';});await sleepK(120);await p.screenshot({path:`${process.env.KUVA}/kohtaus_${osa}_${n}.png`}).catch(()=>{});}},sleepK=ms=>new Promise(r=>setTimeout(r,ms));
const taso=(p,l)=>p.evaluate(l=>{applyPreset(l>1?3:1);Object.assign(SET,{noAuto:true,renderDist:90,grass:0,shadow:'off',anim:'film',mega:l>0,megaTex:l>1,giga:l>2});applyGfx();P.hp=maxHp();P.invul=1e9;DEVF.god=true;for(const m of [...mobs])mobRemove(m);spawnFor=()=>{};spawnScary=()=>{};DAY_LEN&&0;},l);
const body=async ({h,g,gid,hid,W,ok,sleep,MC})=>{const B=[h,g],L=TASO>2?[3,2]:[1,1];await Promise.all(B.map((p,i)=>taso(p,L[i])));for(let i=0;i<2;i++)ok(`${i?'vieras':'isäntä'} grafiikkataso ${L[i]}`,await W(B[i],l=>MEGA.lvl===l&&(l<2||!MEGA.q.length),L[i],90000)||'taso');
  const J=v=>JSON.stringify(v),kum=f=>Promise.all(B.map(p=>p.evaluate(f))),at=(p,x,z,yaw=0)=>p.evaluate(([x,z,y])=>{P.pos.set(x,terrainH(x,z)+.05,z);P.vel.set(0,0,0);camYaw=y+Math.PI;P.yaw=y;camPitch=.12;},[x,z,yaw]);
  const aika=async(n,t)=>{await h.evaluate(([n,t])=>{dayN=n;dayT=t;NETW.envT=0;},[n,t]);return W(g,([n,t])=>Math.abs(dayN+dayT-n-t)<.03,[n,t],12000);},saa=w=>h.evaluate(w=>{weather.cur=w;weather.until=1e9;NETW.envT=0;},w);
  await saa('selkea');
  if(osa===1){const C=await h.evaluate(()=>[LOC.circle.x,LOC.circle.z]);await aika(4,.93);await at(h,C[0]+14,C[1]+3,-Math.PI/2);await at(g,C[0]-3,C[1]+15,Math.PI);
    ok('valopatsas palaa molemmilla',(await Promise.all(B.map(p=>W(p,()=>PIL.on&&PIL.g&&PIL.g.visible&&PIL.k>.8,null,20000)))).every(Boolean)||J(await kum(()=>[PIL.on,PIL.k,PIL.d])));await kuva(h,'patsas_h');await kuva(g,'patsas_v');
    /* kalmo kaivautuu maasta: sama olento, sama vaihe, seisoo lopuksi maan päällä */
    await g.evaluate(()=>{window.__kw=setInterval(()=>{const m=mobs.find(m=>m.type==='kalmo');if(m&&m.born!==undefined&&m.grave){window.__k=m;clearInterval(window.__kw);}},30);});
    await h.evaluate(([x,z])=>{let q=null;for(let i=0;i<60&&!q;i++){const a=i*.7,r=9+i*.12,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(biomeHere(X,Z)==='moor'&&!nodesNear(X,Z,2,[]).length)q=[X,Z];}const m=spawnMob('kalmo',q[0],q[1],{});window.__k=m;m.state='idle';},C);
    ok('kalmo nousee maasta myös vieraalla',await W(g,()=>!!window.__k,null,8000)||J(await kum(()=>mobs.map(m=>[m.type,m.born,m.grave]))));await sleep(500);await kuva(h,'kalmo_h');await kuva(g,'kalmo_v');
    ok('kalmo nousee loppuun molemmilla',(await Promise.all(B.map(p=>W(p,()=>__k.born===undefined&&Math.abs(__k.f.g.position.y-__k.pos.y)<.12&&Math.abs(__k.f.g.rotation.x)<.1,null,15000)))).every(Boolean)||J(await kum(()=>[__k.born,__k.f.g.position.y-__k.pos.y])));await h.evaluate(()=>mobRemove(__k));
    await h.evaluate(([x,z])=>{for(let i=0;i<2;i++){const m=spawnMob('poro',x+6+i*3,z+9,{noBorn:1});m.state='idle';}},C);
    ok('poron silmät hehkuvat nummella yöllä molemmilla',(await Promise.all(B.map(p=>W(p,()=>mobs.some(m=>m.type==='poro'&&m.dey&&m.dey.mt.opacity>.3),null,20000)))).every(Boolean)||J(await kum(()=>mobs.map(m=>[m.type,m.deyW,m.dey&&m.dey.k]))));await kuva(g,'poro_v');for(const p of [h])await p.evaluate(()=>{for(const m of [...mobs])mobRemove(m);});
    await h.evaluate(()=>{flags.boss=1;NETW.fl&&0;if(typeof netFlagTouch==='function')netFlagTouch('boss');});ok('valopatsas sammuu molemmilla, kun vartija on kaatunut',(await Promise.all(B.map(p=>W(p,()=>PIL.on===false&&PIL.dn>.9,null,25000)))).every(Boolean)||J(await kum(()=>[flags.boss,PIL.on,PIL.dn])));
    await h.evaluate(()=>cycStart());ok('pahuuden purkaus ja harmaa aalto samaan aikaan',(await Promise.all(B.map(p=>W(p,()=>CYC_W.on&&BLA.on&&CYC_W.t>1.5,null,12000)))).every(Boolean)||J(await kum(()=>[CYC_W.on,BLA.on,CYC_W.t])));{const a=await kum(()=>CYC_W.t);ok('aalto samassa kohdassa (alle 1,5 s)',Math.abs(a[0]-a[1])<1.5||J(a));}
    await kuva(h,'purkaus_h');await kuva(g,'purkaus_v');ok('patsas syttyy uudelleen',(await Promise.all(B.map(p=>W(p,()=>PIL.on&&PIL.up>.9,null,15000)))).every(Boolean)||'pimeä');
    ok('aalto ja pöly loppuvat',(await Promise.all(B.map(p=>W(p,()=>!CYC_W.on&&!BLA.on,null,60000)))).every(Boolean)||J(await kum(()=>[CYC_W.on,CYC_W.t,BLA.on])));}
  if(osa===2){await aika(4,.95);
    const R=await h.evaluate(()=>{let b=null;for(const n of nodes){if(n.def.kind!=='rock'||n.dead)continue;const y=terrainH(n.x,n.z);if(y<2||siteBlocked(n.x,n.z))continue;const t=groundAt(n.x,n.z,y+4)-y;if(t<1.35||t>3.2)continue;let f=0;for(let a=0;a<8;a++)f=Math.max(f,Math.abs(terrainH(n.x+Math.sin(a*.785)*6,n.z+Math.cos(a*.785)*6)-y));const k=nodesNear(n.x,n.z,6,[]).filter(o=>o!==n&&o.def.kind!=='pick').length;const q=f+k*.8;if(!b||q<b[0])b=[q,n.x,n.z,y+t];}return b;});
    await at(h,R[1]+16,R[2]+4,-Math.PI/2);await g.evaluate(r=>{P.pos.set(r[1],r[3]+.05,r[2]);P.vel.set(0,0,0);},R);await sleep(1200);
    await h.evaluate(r=>{P.invul=1e9;for(let i=0;i<3;i++){const a=i*2.1,m=spawnMob('susi',r[1]+Math.sin(a)*6.5,r[2]+Math.cos(a)*6.5,{noBorn:1});m.state='chase';m.seenT=playTime;}},R);
    ok('sudet kiertävät vieraan kiveä (isäntä laskee)',await W(h,()=>mobs.filter(m=>m.type==='susi'&&m.wc).length>=2,null,20000)||J(await h.evaluate(()=>mobs.map(m=>[m.type,m.state,!!m.wc,+m.wcH]))));
    const kulma=()=>g.evaluate(r=>new Promise(res=>{const S=new Map(),t0=performance.now();let lk=0,mx=0,tp=t0;const f=()=>{const tn=performance.now(),va=9*(tn-tp)/1000;tp=tn;for(const m of mobs)if(m.type==='susi'){const a=Math.atan2(m.pos.z-r[2],m.pos.x-r[1]),q=S.get(m)||{a,s:0,x:m.f.g.position.clone()};let d=a-q.a;d-=Math.round(d/TAU)*TAU;q.s+=d;q.a=a;const j=q.x.distanceTo(m.f.g.position);mx=Math.max(mx,j-va);q.x.copy(m.f.g.position);S.set(m,q);if(Math.abs(m.f.head.rotation.y)>.15)lk++;}if(performance.now()-t0<5000)requestAnimationFrame(f);else res({k:[...S.values()].map(q=>+q.s.toFixed(2)),lk,mx:+mx.toFixed(2)});};f();}),R);
    const K=await kulma();ok('vieras näkee kiertämisen: vähintään kaksi sutta liikkuu kiven ympäri, katse pelaajassa, ei hyppyjä',K.k.filter(a=>Math.abs(a)>.7).length>=2&&K.lk>5&&K.mx<.9||J(K));await kuva(h,'sudet_h');await kuva(g,'sudet_v');
    await h.evaluate(()=>{for(const m of [...mobs])mobRemove(m);});
    /* kivikarhu */
    const S=await h.evaluate(()=>[STB.x,STB.z,STB.ok]),sG=await g.evaluate(()=>[STB.x,STB.z,STB.ok]);ok('sama kivikarhu molemmilla',J(S)===J(sG)&&S[2]===1||J([S,sG]));await at(h,S[0]+13,S[1]+2,-Math.PI/2);await at(g,S[0]-11,S[1]+3,Math.PI/2);await sleep(1500);await g.evaluate(([x,z])=>{const a=Math.atan2(P.pos.x-x,P.pos.z-z);P.pos.set(x+Math.sin(a)*3.4,0,z+Math.cos(a)*3.4);P.pos.y=terrainH(P.pos.x,P.pos.z)+.05;},S);
    ok('vieras herättää karhun: isäntä päättää, kivi tärisee ja hajoaa molemmilla',(await Promise.all(B.map(p=>W(p,()=>stbF().s===1&&STB.vs===2&&mobs.some(m=>m.type==='hiidenkarhu'&&m.stoneB&&m._stb),null,20000)))).every(Boolean)||J(await kum(()=>[flags.sb,STB.vs,mobs.map(m=>[m.type,m.stoneB,m._stb])])));await sleep(700);await kuva(h,'karhu_h');await kuva(g,'karhu_v');
    ok('kolmen metrin varoitus näkyi herättäjälle',await g.evaluate(()=>__mc.some(t=>/Kivi liikkuu/.test(t)))||J(await g.evaluate(()=>__mc.slice(-5))));
    await h.evaluate(()=>{const m=mobs.find(m=>m.type==='hiidenkarhu');for(const T of [P])T.invul=1e9;damageMob(m,1e6,0,1,{});});ok('kaadettu karhu paljastaa kätkön molemmilla',(await Promise.all(B.map(p=>W(p,()=>stbF().s===2&&STB.den.visible&&!STB.g.visible,null,20000)))).every(Boolean)||J(await kum(()=>[flags.sb,STB.den.visible,STB.g.visible])));await kuva(g,'katko_v');}
  if(osa===3){await aika(4,.4);const S=await h.evaluate(()=>{const r=mulberry32(5);for(let i=0;i<60000;i++){const x=(r()-.5)*500,z=(r()-.5)*500,y=terrainH(x,z);if(y<2||y>14||siteBlocked(x,z)||nodesNear(x,z,7,[]).some(n=>n.def.kind!=='pick'))continue;let ok=1;for(let a=0;a<8;a++)if(Math.abs(terrainH(x+Math.sin(a*.785)*9,z+Math.cos(a*.785)*9)-y)>1.1)ok=0;if(ok)return [x,z];}return [0,0];});
    await at(h,S[0]+4,S[1],-Math.PI/2);await at(g,S[0],S[1],Math.PI/2);await sleep(1500);
    /* isännän näkemä vieraan hahmo ruutu ruudulta */
    const seuraa=(ms,f)=>h.evaluate(([ms,src])=>new Promise(res=>{const o=[...NP.values()][0],F=new Function('o','return ('+src+')(o)'),L=[],t0=performance.now();const s=()=>{L.push(F(o));if(performance.now()-t0<ms)requestAnimationFrame(s);else res(L);};s();}),[ms,f.toString()]);
    {const p=seuraa(6500,o=>{const v=new V3();o.f.g.updateMatrixWorld(true);v.setFromMatrixPosition(o.f.head.matrixWorld);return [+(v.y-terrainH(o.f.g.position.x,o.f.g.position.z)).toFixed(3),performance.now()];});await sleep(500);await g.evaluate(()=>wakeStart(null));await sleep(1700);await kuva(h,'heraa1_h');await sleep(1200);await kuva(h,'heraa2_h');const L=await p,y=L.map(q=>q[0]),mn=Math.min(...y);let j=0;const i0=y.indexOf(mn);for(let i=i0+1;i<y.length;i++){const dt=(L[i][1]-L[i-1][1])/1000;j=Math.max(j,Math.abs(y[i]-y[i-1])/Math.max(.05,dt));}
      ok('toisen pelaajan herääminen: makaa ja nousee pehmeästi',mn<.75&&y[y.length-1]>1.35&&j<4.5||J([mn,y[y.length-1],+j.toFixed(2),L.length]));ok('herääminen päättyy molemmilla',await g.evaluate(()=>!WK.on&&!P.dead)&&await h.evaluate(()=>{const o=[...NP.values()][0];return !o.wkH;})||'jäi');}
    /* vedenalainen näkymä ei jää: vieras herää kuoltuaan */
    ok('vieraan näkymä ilman veden efektejä',await g.evaluate(()=>CAM_UW===0&&!(+$('#uwTint').style.opacity>0))||'sininen');
    /* riimukivi */
    const r=await g.evaluate(()=>{const q=RST.find(q=>Math.abs(terrainH(q.x,q.z)-terrainH(q.x+2,q.z+2))<1.5)||RST[0];return [q.x,q.z,q.key];});await g.evaluate(([x,z])=>{let b=null;for(let a=0;a<16;a++){const X=x+Math.sin(a*.393)*1.35,Z=z+Math.cos(a*.393)*1.35,q=runeNear(X,Z);if(q&&!pointBlocked(X,terrainH(X,Z)+.8,Z)&&(!b||Math.abs(terrainH(X,Z)-terrainH(x,z))<b[2]))b=[X,Z,Math.abs(terrainH(X,Z)-terrainH(x,z))];}b=b||[x+1.35,z];P.pos.set(b[0],terrainH(b[0],b[1])+.05,b[1]);P.vel.set(0,0,0);P.yaw=Math.atan2(x-b[0],z-b[1]);camYaw=P.yaw+Math.PI;inv.fill(null);updateGear();},r);await at(h,r[0]+3.5,r[1]+2.5,Math.atan2(-3.5,-2.5));await sleep(1500);
    {const p=seuraa(2600,o=>o.gT?1:0);await g.evaluate(k=>runeUse(k,()=>{window.__ru=1;}),r[2]);await sleep(900);await kuva(h,'riimu_h');await kuva(g,'riimu_v');const L=await p;ok('riimukiven kosketus näkyy isännälle ja kivi syttyy',L.some(Boolean)&&await g.evaluate(()=>window.__ru===1)||J([L.filter(Boolean).length,L.length]));}
    /* soihtu sateessa: sammuu kerran, isäntä näkee saman, ei vilku */
    await at(h,S[0]+4,S[1],-Math.PI/2);await at(g,S[0],S[1],Math.PI/2);await aika(4,.95);await g.evaluate(()=>{P.rainHitT=-99;inv.fill(null);inv[0]={id:'soihtu',n:1,q:1,lit:true,fuel:4000,eq:true};updateGear();});ok('isäntä näkee palavan soihdun',await W(h,()=>{const o=[...NP.values()][0];return o.offId==='soihtu'&&o.tfl===true;},null,10000)||'ei liekkiä');await kuva(h,'soihtu1_h');
    {const p=seuraa(9000,o=>o.tfl?1:0),q=g.evaluate(()=>new Promise(res=>{const L=[],t0=performance.now();const s=()=>{L.push(+(torchLight.intensity+torchFill.intensity).toFixed(2));if(performance.now()-t0<9000)requestAnimationFrame(s);else res(L);};s();}));await saa('sade');for(const p of [g,h])await p.evaluate(()=>{wRain=.35;});   /* sade alkaa heti (muuten pilvet kertyvät minuutin) */const [a,c]=[await p,await q],vai=L=>L.filter((v,i)=>i&&!!v!==!!L[i-1]).length;ok('sade sammuttaa soihdun kerran molemmilla, valo ei vilku',vai(a)===1&&!a[a.length-1]&&vai(c.map(v=>v>.02))===1&&c[c.length-1]===0||J([vai(a),a.slice(-3),vai(c.map(v=>v>.02)),c.slice(-3)]));await kuva(h,'soihtu2_h');}
    await saa('selkea');await aika(4,.4);
    /* elokuvamainen isku: isäntä näkee vieraan miekkailun ja osuman, vahinko isännän laskema */
    await g.evaluate(()=>{inv.fill(null);inv[0]={id:'rautamiekka',n:1,q:3,eq:1};inv[1]={id:'kilpi',n:1,q:1,eq:1};updateGear();P.atk=null;});await h.evaluate(([x,z])=>{const m=spawnMob('kalmo',x+1.9,z,{noBorn:1});m.hp=m.maxHp=900;m.state='idle';window.__m=m;const u=updateMobs;},S);await sleep(1200);await at(h,S[0]+1,S[1]+4.2,Math.PI);
    {const p=seuraa(5200,o=>{const s=DU.st.get(o.f);return s&&s.c&&s.r<1?1:0;}),q=g.evaluate(()=>new Promise(res=>{const t0=performance.now();let n=0,h=0;const s=()=>{const m=mobs.find(m=>m.type==='kalmo');if(m){P.yaw=Math.atan2(m.pos.x-P.pos.x,m.pos.z-P.pos.z);camYaw=P.yaw+Math.PI;}P.stam=100;if(!P.atk){startAttack();n++;}if(DU.hitT!=null&&DU.hitT!==window.__ht){window.__ht=DU.hitT;h++;}if(performance.now()-t0<5000)requestAnimationFrame(s);else res([n,h]);};s();}));await sleep(1500);await kuva(h,'isku1_h');await kuva(g,'isku1_v');await sleep(900);await kuva(h,'isku2_h');const [a,c]=[await p,await q];const hp=await h.evaluate(()=>__m.hp);
      ok('vieraan iskut näkyvät isännälle elokuvamaisina',a.filter(Boolean).length>a.length*.3||J([a.filter(Boolean).length,a.length]));ok('osuma pysäyttää terän lyöjällä ja vahinko tulee isännältä',c[1]>=1&&hp<900||J([c,hp]));}
    ok('asennot palautuvat (ei NaN)',(await kum(()=>{for(const o of [...NP.values()].map(o=>o.f).concat(fig))for(const k of [o.armR,o.armL,o.legL,o.legR,o.head])if(!isFinite(k.rotation.x+k.position.x))return 'NaN';return AN.S.length===0||'jäi '+AN.S.length;})).every(v=>v===true)||'NaN');}
  ok('yhteys pysyi',await h.evaluate(k=>NET.conns.has(k)&&NET.conns.get(k).joined,gid)&&await g.evaluate(()=>NET.mode==='guest')||'katkesi');};

const { chromium } = await import(process.env.PW||'playwright');
const THREE_JS=process.env.THREE,BASE=`http://localhost:${process.env.PORT||8977}/index.html`,Q=`?peerHost=127.0.0.1&peerPort=9000`;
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
  await body({h,g,gid,hid,W,ok,sleep,mk,page,code,MC});
}catch(e){console.log('POIKKEUS',e.message);errs.push('POIKKEUS '+e.message);}
console.log('errors',errs);const bad=Object.values(R).filter(v=>v!==true).length+errs.length;console.log(bad?'VIRHEITÄ: '+bad:'KAIKKI OK');await b.close();process.exit(bad?1:0);
