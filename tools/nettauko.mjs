// v4.79 PITKÄ LATAUS MONINPELISSÄ (KORJAUKSET 323, käyttäjä: "ulottuvuuteen astuminen voi kestää jopa 10 s … ei kai potki ulos"): toisen peli jumittuu oikeasti (pääsäie varattu),
// eikä kukaan saa pudota. OSA=1 isäntä jumissa, OSA=2 vieras jumissa (aja rinnakkain). Käyttö: palvelin portissa 8977 ja PeerServer 9000 kuten netfps.mjs:
//   THREE=<three.min.js> OSA=1 node tools/nettauko.mjs   → pitää tulostaa KAIKKI OK (noin 2 min)
'use strict';
const body=async ({h,g,gid,hid,W,ok,sleep})=>{const osa=+process.env.OSA||1,S=osa===1?h:g,F=osa===1?g:h,nimi=osa===1?'isäntä':'vieras';
  for(const p of [h,g])await p.evaluate(()=>{applyPreset(0);SET.noAuto=true;applyGfx();for(const m of [...mobs])mobRemove(m);spawnFor=()=>{};P.hp=maxHp();window.__jumi=ms=>{const t=performance.now();while(performance.now()-t<ms);};});
  const elossa=async()=>await h.evaluate(k=>NET.mode==='host'&&NET.conns.has(k)&&NET.conns.get(k).joined&&NP.size===1,gid)&&await g.evaluate(()=>NET.mode==='guest'&&NP.size===1),
    pois=()=>h.evaluate(k=>{const c=NET.conns.get(k);return !c||!!c.aw;},gid);
  const jumita=async(ms,il)=>{await S.evaluate(([ms,il])=>{setTimeout(()=>{if(il)netBusy(45,1);__jumi(ms);window.__ohi=1;},50);window.__ohi=0;},[ms,il]);};
  await jumita(15000,false);await sleep(13500);const viesti=await F.evaluate(()=>__mc.some(t=>/odotetaan/.test(t)));await W(S,()=>window.__ohi,null,30000);await sleep(3000);
  ok(`${nimi} jumissa 15 s ilman ilmoitusta: kukaan ei putoa`,await elossa()||'putosi');if(osa===1)ok('vieras näkee, että isäntää odotetaan',viesti||'ei viestiä');
  await jumita(24000,true);await sleep(21500);const p1=osa===2&&await pois(),suoja=osa===2?await h.evaluate(k=>!!NMOB.tg.get(k).spawnProt,gid):true;await W(S,()=>window.__ohi,null,40000);await sleep(3000);
  ok(`${nimi} jumissa 24 s ilmoitetussa latauksessa: kukaan ei putoa`,await elossa()||'putosi');if(osa===2){ok('lataava vieras ei ole "poissa" ja on suojassa',!p1&&suoja||`poissa ${p1} suoja ${suoja}`);ok('suoja loppuu latauksen jälkeen',await W(h,k=>!NMOB.tg.get(k).spawnProt&&!NET.conns.get(k).bz,gid,8000)||'jäi päälle');}
  /* oikea siirtymä ulottuvuuteen: rakentaminen kestää 22 s kummankin osan koneella */
  await S.evaluate(()=>{const o=ensureRealm;window.__rk=0;ensureRealm=id=>{if(!BUILT[id]&&!window.__rk){window.__rk=1;__jumi(22000);}return o(id);};});const hp=await g.evaluate(()=>P.hp);
  await g.evaluate(()=>enterRealm('portal1'));ok('vieras pääsee ulottuvuuteen',await W(g,()=>P.inDun&&P.realm==='portal1'&&!GLD.ph,null,60000)||'ei sisällä');
  ok(`${nimi}: ulottuvuuden lataus kestää 22 s: kukaan ei putoa, isäntä lataa tilan`,await W(h,()=>ND.live.has('portal1')&&!!BUILT.portal1,null,60000)&&(await sleep(3000),await elossa())&&await S.evaluate(()=>window.__rk===1)||'putosi');
  ok('ei vahinkoa latauksen aikana, rengas pois',await g.evaluate(h=>P.hp>=h-1&&(!GLD.el||GLD.el.hidden),hp)||await g.evaluate(()=>P.hp+' '+(GLD.el&&GLD.el.hidden)));
  await g.evaluate(()=>exitRealm());ok('ja takaisin ulos',await W(g,()=>!P.inDun,null,30000)&&(await sleep(1500),await elossa())||'ulos');
  /* todellinen katkos huomataan yhä */
  if(osa===2){ok('latausilmoitus umpeutuu ulos tultua',await W(h,k=>!NET.conns.get(k).bz,gid,12000)||'jäi päälle');   /* v4.88 muuten 45 s:n latauslupa on yhä voimassa ja katkos huomataan vasta sen jälkeen */await g.evaluate(()=>{netSend=()=>{};});ok('oikea katkos huomataan noin 20 s:ssa',!(await W(h,k=>!NET.conns.has(k),gid,15000))&&await W(h,k=>!NET.conns.has(k),gid,20000)||'ei huomattu / liian aikaisin');}
};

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
