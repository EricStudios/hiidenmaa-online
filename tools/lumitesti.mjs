// v4.89 LUMI JA VUODENAJAT MONINPELISSÄ: oikea isäntä ja vieras. Käyttö: palvelin portissa 8977 ja PeerServer 9000 kuten netfps.mjs:
//   THREE=<three.min.js> OSA=1 node tools/lumitesti.mjs   (neljä osaa, noin minuutti kukin; voi ajaa kaksi rinnakkain)
//   OSA=1 vuodenaika vaihtuu, samat arvot, sade on talvella lunta; OSA=2 liittyminen kesken talven ja uni vaihtumisen yli (1–2: isäntä Giga, vieras Mega-mallit);
//   OSA=3 lumisade hitaasti ja tasaisesti, sulaminen, tavallinen grafiikka; OSA=4 kolmiulotteinen hanki, jäljet, katto (3–4: isäntä Mega-mallit, vieras Giga)
//   → pitää tulostaa KAIKKI OK. KUVA=<kansio> tallentaa kuvat molemmilta koneilta.
'use strict';
const osa=+process.env.OSA||1,kuva=async(p,n)=>{if(process.env.KUVA)await p.screenshot({path:`${process.env.KUVA}/lumi_${osa}_${n}.png`}).catch(()=>{});};
const taso=(p,l)=>p.evaluate(l=>{applyPreset(0);Object.assign(SET,{noAuto:true,renderDist:70,grass:0,shadow:'off',season:true,mega:l>0,megaTex:l>1,giga:l>2});applyGfx();if(!window.__rr){window.__rr=1;const o=renderer.render;renderer.render=function(...a){if(!window.__eip)return o.apply(this,a);};}window.__eip=l>1;P.hp=maxHp();P.invul=1e9;DEVF.god=true;for(const m of [...mobs])mobRemove(m);spawnFor=()=>{};spawnScary=()=>{};},l);
/* taso käytössä vasta kun maan ja puiden pinnat on ladattu; piirto pois latauksen ajaksi, jotta testikone ehtii */
const valmis=async(W,p,l)=>{const v=await W(p,l=>MEGA.lvl===l&&(!l||snwRdy())&&!MEGA.q.length,l,90000);await p.evaluate(()=>{window.__eip=0;});return v;};
const body=async ({h,g,gid,W:W0,ok,sleep,mk,MC})=>{const W=async(p,...a)=>{await p.evaluate(()=>{window.__eip=1;}).catch(()=>{});const v=await W0(p,...a);await p.evaluate(()=>{window.__eip=0;}).catch(()=>{});return v;};const B=[h,g],L=osa<3?[3,1]:[1,3];await Promise.all(B.map((p,i)=>taso(p,L[i])));for(let i=0;i<2;i++)ok(`${i?'vieras':'isäntä'} grafiikkataso ${L[i]}`,await valmis(W,B[i],L[i])||'taso');
  const aika=async(n,t,snap=true)=>   /* snap = testin oma hyppy ajassa: värit heti perille */
    {await h.evaluate(([n,t])=>{dayN=n;dayT=t;NETW.envT=0;},[n,t]);const v=await W(g,([n,t])=>Math.abs(dayN+dayT-n-t)<.03,[n,t],12000);if(snap){for(const p of B)await p.evaluate(()=>{SEA.snap=true;});await sleep(1200);}return v;},
    luku=()=>Promise.all(B.map(p=>p.evaluate(()=>[SEA.x,SEA.y,SEA.z,SEA.w,SNW.k,HK.k].map(v=>+v.toFixed(3))))),sama=(a,b,t=.03)=>a.every((v,i)=>Math.abs(v-b[i])<t),viestit=re=>Promise.all(B.map(p=>p.evaluate(r=>__mc.filter(t=>new RegExp(r).test(t)).length,re)));
  /* kumpikin samalle tasaiselle niitylle */
  const S=await h.evaluate(()=>{const r=mulberry32(5);for(let i=0;i<60000;i++){const x=(r()-.5)*500,z=(r()-.5)*500,y=terrainH(x,z);if(y<2||y>14||biomeAt(x,z,y)!=='meadow'||siteBlocked(x,z)||nodesNear(x,z,7,[]).some(n=>n.def.kind!=='pick'))continue;let ok=1;for(let a=0;a<8;a++)if(Math.abs(terrainH(x+Math.sin(a*.785)*9,z+Math.cos(a*.785)*9)-y)>1.1)ok=0;if(ok)return [x,z];}return [0,0];});
  for(let i=0;i<2;i++)await B[i].evaluate(([x,z])=>{P.pos.set(x,terrainH(x,z)+.05,z);P.vel.set(0,0,0);camYaw=0;camPitch=.4;},[S[0]+i*3,S[1]]);await h.evaluate(()=>{weather.cur='selkea';weather.until=1e9;NETW.envT=0;});
  if(osa===1){
    ok('kello samaan aikaan ennen syksyä',await aika(10,.985,false));await sleep(2500);ok('ei vielä ilmoitusta',(await viestit('Syksy saapuu')).join()==='0,0'||'tuli jo');
    await aika(10,.9985,false);ok('syksy alkaa molemmilla samalla hetkellä',(await Promise.all(B.map(p=>W(p,()=>__mc.some(t=>/Syksy saapuu/.test(t))&&SEA.u>0,null,20000)))).every(Boolean)||'ei ilmoitusta');await sleep(6000);
    ok('ilmoitus täsmälleen kerran kummallakin',(await viestit('Syksy saapuu')).join()==='1,1'||JSON.stringify(await viestit('Syksy saapuu')));
    for(const [n,t,nimi] of [[17,.45,'syksy'],[24,.1,'ensilumi'],[24,.6,'lunta puolet'],[30,.45,'talvi']]){await aika(n,t);const [a,b]=await luku();ok(`${nimi}: samat arvot kummallakin ${JSON.stringify(a.slice(0,5))}`,sama(a.slice(0,5),b)||   /* hanki (kuudes) tulee Gigassa puiden lumen perässä → odotetaan erikseen */JSON.stringify([a,b]));if(nimi==='syksy')ok('ruska näkyy',a[0]>.6||a[0]);if(nimi==='talvi'){for(const p of B)await W(p,()=>HK.k>.9,null,15000);const [a,b]=await luku();ok('täysi hanki kummallakin',a[5]>.9&&b[5]>.9||JSON.stringify([a[5],b[5]]));for(let i=0;i<2;i++)await kuva(B[i],(i?'vieras':'isanta')+'_talvi');}if(nimi==='syksy')await kuva(h,'isanta_syksy');}
    /* sade on talvella lunta molemmilla, säännöt lukevat yhä sadetta */
    await h.evaluate(()=>{weather.cur='sade';NETW.envT=0;});ok('talvella sade näyttää lumelta molemmilla, pelin sääntö on yhä sade',(await Promise.all(B.map(p=>W(p,()=>wRain>.5&&wSnow<.05&&seaS()>.5&&seaR()<.1&&snow.visible,null,60000)))).every(Boolean)||JSON.stringify(await Promise.all(B.map(p=>p.evaluate(()=>[weather.cur,wRain,wSnow,seaS(),seaR(),snow.visible])))));
  }else if(osa===2){await aika(30,.45);
    /* kesken talven liittyvä näkee heti saman talven, ei ilmoitusryöppyä */
    {const u=await mk('Kaisa');await taso(u,1);await valmis(W,u,1);ok('kesken talven liittyvällä heti sama talvi',await W(u,()=>MEGA.lvl===1&&SEA.w>.97&&SEA.i===2,null,60000)&&!await u.evaluate(()=>(window.__mc||[]).some(t=>/saapuu|Ensilumi/.test(t)))||JSON.stringify(await u.evaluate(()=>[MEGA.lvl,SEA.w,dayN,window.__mc])));await u.evaluate(()=>netStop());ok('kolmas lähtee, muut jatkavat',await W(h,()=>NP.size===1&&nsCount().m===2,null,20000)||'jäi');await u.context().close();}
    /* uni vaihtumisen yli: kevät alkaa yöllä → ilmoitus kerran herätessä */
    await h.evaluate(()=>{weather.cur='selkea';for(const dx of [5,8]){const x=P.pos.x+dx,z=P.pos.z+4;addPiece('sanky',x,terrainH(x,z),z,0);}});await aika(34,.9);await W(g,()=>pieces.filter(p=>p.t==='sanky').length>=2&&isNight(),null,15000);
    for(let i=0;i<2;i++){await B[i].evaluate(i=>{const b=pieces.filter(p=>p.t==='sanky').sort((a,b)=>a.x-b.x)[i];P.pos.set(b.x+1.3,b.y+.1,b.z);nsBedEnter(b);},1-i);await sleep(900);}
    ok('uni vie kevääseen molemmilla',(await Promise.all(B.map(p=>W(p,()=>dayN===35&&!isNight()&&!NEND.in&&SEA.i===2&&SEA.u>0,null,40000)))).every(Boolean)||JSON.stringify(await Promise.all(B.map(p=>p.evaluate(()=>[dayN,dayT,SEA.i,SEA.u,NEND.in,NEND.go,[...NEND.beds],nsCount(),__mc.slice(-6)])))));await sleep(5000);
    /* v4.92 ilmoitus voi odottaa vuoroaan heräämisen ja muiden yli (notices.js), mutta tulee aina ja vain kerran */await Promise.all(B.map(p=>W(p,()=>__mc.some(t=>/Kevät saapuu/.test(t)),null,40000)));await sleep(2500);
    ok('kevään ilmoitus kerran kummallakin unen jälkeen',(await viestit('Kevät saapuu')).join()==='1,1'||JSON.stringify([await viestit('Kevät saapuu'),await Promise.all(B.map(p=>p.evaluate(()=>({jono:NTQ.q.map(e=>e.t),hold:ntHold(),rauha:NTQ.quiet,alue:zoneBusy,paneeli:openPanel,tila:state,opas:[TUT.on,TUT.tipT],vih:ntFoe(),kuka:mobs.filter(m=>m.state==='chase').map(m=>m.type),heraa:WK.on,pomo:ntBoss(),avain:SEA.key,viim:__mc.slice(-6)}))))]));{const [a,b]=await luku();ok('keväällä samat arvot',sama(a,b)||JSON.stringify([a,b]));}
  }else if(osa===3){
    await aika(3,.45);await h.evaluate(()=>{flags.snw=0;weather.cur='lumi';weather.until=1e9;NETW.envT=0;});await g.evaluate(()=>{flags.snw=[dayN+dayT,.4,2];});
    ok('lumisade alkaa molemmilla',(await Promise.all(B.map(p=>W(p,()=>wSnow>.9,null,30000)))).every(Boolean)||'ei sada');await h.evaluate(()=>{NETW.envT=0;});await sleep(900);
    /* kasvu pelin omassa ajassa (hidas testikone ei vaikuta tulokseen) */
    await h.evaluate(()=>{window.__dt=0;const o=snowTick;snowTick=d=>{__dt+=d;o(d);};});const T=[];for(let i=0;i<5;i++){T.push([await h.evaluate(()=>__dt),...(await luku()).map(v=>v[4])]);await sleep(3500);}
    const v=(T[4][1]-T[0][1])/(T[4][0]-T[0][0]),dv=T.slice(1).map((q,i)=>(q[1]-T[i][1])/(q[0]-T[i][0]));ok(`lumi kertyy hitaasti ja tasaisesti (${(1/v).toFixed(0)} s täyteen, ${T.map(q=>q[1].toFixed(2)).join(' ')})`,1/v>150&&1/v<220&&dv.every(q=>Math.abs(q-v)<v*.2)||JSON.stringify(dv));
    ok('lunta on yhtä paljon molemmilla koko ajan',T.every(q=>Math.abs(q[1]-q[2])<.03)||JSON.stringify(T.map(q=>q.slice(1))));
    ok('ohut lumi: ei vielä paksua hankea',(await luku()).every(a=>a[5]===0)||'hanki');
    await h.evaluate(()=>{flags.snw=[dayN+dayT,.97,2.4];weather.cur='selkea';NETW.envT=0;});for(const p of B)await W(p,()=>wSnow<.05&&HK.k>.8,null,30000);
    /* tavallinen grafiikka: ei lunta, toinen ennallaan */
    await taso(g,0);await sleep(2500);ok('vieras vaihtaa tavalliseen: ei lunta eikä hankea, isännällä yhä',await g.evaluate(()=>MEGA.lvl===0&&!HK.m.visible&&GRASS_CYC.uSnw.value===0&&SEA_B1.value.w===0&&MGU.uMgDt.value.x===0)&&await h.evaluate(()=>HK.m.visible)||JSON.stringify(await g.evaluate(()=>[MEGA.lvl,HK.m.visible,GRASS_CYC.uSnw.value,SEA_B1.value.w,MGU.uMgDt.value.x])));await taso(g,1);await valmis(W,g,1);
    /* sulaminen */
    await aika(4,.65);await sleep(2500);{const [a,b]=await luku();ok(`päivän päästä sulaa samaan tahtiin (${a[4]} ja ${b[4]})`,Math.abs(a[4]-b[4])<.03&&a[4]>.2&&a[4]<.75||'eri');}
    await aika(6,.4);await sleep(3000);ok('lopulta kaikki sulanut molemmilla',(await Promise.all(B.map(p=>p.evaluate(()=>SNW.k===0&&!HK.m.visible&&GRASS_CYC.uSnw.value===0)))).every(Boolean)||JSON.stringify(await luku()));
  }else{await aika(3,.45);
    await h.evaluate(()=>{flags.snw=[dayN+dayT,.97,2.4];NETW.envT=0;});ok('paksu hanki molemmilla',(await Promise.all(B.map(p=>W(p,()=>HK.k>.85&&HK.m.visible,null,15000)))).every(Boolean)||JSON.stringify(await luku()));
    await h.evaluate(()=>{weather.cur='selkea';NETW.envT=0;});for(const p of B)await W(p,()=>wSnow<.05,null,30000);await sleep(1500);
    /* vieras kävelee → jäljet kummankin hangessa samassa paikassa */
    const jalki=(p,q)=>p.evaluate(([x,z,r])=>{let n=0;const s=HK_CS/2;for(let a=-r;a<=r;a+=s)for(let b=-r;b<=r;b+=s){const i=hkM(Math.floor((x+a+HALF)/s),HK.M),j=hkM(Math.floor((z+b+HALF)/s),HK.M);if(HK.B[(j*HK.M+i)*2+1]>120)n++;}return n;},q),
      kavele=async(p,ms)=>{const a=await p.evaluate(()=>{camYaw=Math.PI;keys[BIND.fwd]=true;return [P.pos.x,P.pos.z];});await sleep(ms);const b=await p.evaluate(()=>{keys[BIND.fwd]=false;return [P.pos.x,P.pos.z];});await sleep(900);return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])];};
    for(const [p,n] of [[g,'vieras'],[h,'isäntä']]){const q=await kavele(p,1700),a=await jalki(h,[q[0],q[1],q[2]/2]),b=await jalki(g,[q[0],q[1],q[2]/2]);ok(`${n} kävelee ${q[2].toFixed(1)} m: jäljet näkyvät molemmilla (${a} ja ${b})`,q[2]>2&&a>8&&b>8||'puuttuu');}
    /* olennon jäljet: isäntä laskee olennon, vieraalla nukke */
    {const k=await h.evaluate(()=>{const m=spawnMob('peura',P.pos.x+4,P.pos.z+4,{noBorn:1});m.devSpawn=1;if(!m.nid)m.nid=++NMOB.nid;window.__pe=m;return m.nid;});await W(g,k=>NMOB.dolls.has(k),k,12000);await sleep(500);await h.evaluate(()=>{const m=__pe;m.fleeT=6;m.state='flee';});let a=0,b=0;for(let i=0;i<16&&!(a>3&&b>3);i++){await sleep(300);a=Math.max(a,await jalki(h,await h.evaluate(()=>[__pe.pos.x,__pe.pos.z,5])));b=Math.max(b,await jalki(g,await g.evaluate(k=>{const m=NMOB.dolls.get(k);return m?[m.pos.x,m.pos.z,5]:[0,0,1];},k)));}   /* mitataan juoksun aikana: peura ehtii muuten hangen alueen ulkopuolelle */ok(`peuran jäljet molemmilla (${a} ja ${b})`,a>3&&b>3||'puuttuu');await h.evaluate(()=>mobRemove(__pe));}
    /* isännän rakentama lattia ja katto: ei hankea sisällä kummallakaan; pelin maa ja liike ennallaan */
    const c=await h.evaluate(()=>{const x=Math.round(P.pos.x)-4,z=Math.round(P.pos.z)-2,y=terrainH(x,z)+.15;addPiece('lattia',x,y,z,0);addPiece('lattia',x,y+WH,z,0);return [x,z];});ok('rakennus molemmilla',await W(g,()=>pieces.filter(p=>p.t==='lattia').length>=2,null,10000)||'ei tullut');
    const katto=(p,[x,z])=>{const s=HK_CS/2,at=(x,z)=>HK.B[(hkM(Math.floor((z+HALF)/s),HK.M)*HK.M+hkM(Math.floor((x+HALF)/s),HK.M))*2];return [at(x,z),Math.max(at(x+2.6,z),at(x,z-2.6),at(x,z+2.6),at(x-2.2,z-2.2))];},Kf='('+katto.toString().replace('(p,[x,z])','([x,z])')+')';
    for(let i=0;i<2;i++)ok(`${i?'vieras':'isäntä'}: katon alla ei hankea, vieressä on`,await W(B[i],([f,c])=>{const q=(0,eval)(f)(c);return q[0]<20&&q[1]>150;},[Kf,c],30000)||JSON.stringify(await B[i].evaluate(([f,c])=>(0,eval)(f)(c),[Kf,c])));
    for(let i=0;i<2;i++)await kuva(B[i],(i?'vieras':'isanta')+'_hanki');
    {const q=await Promise.all(B.map(p=>p.evaluate(()=>[+(P.pos.y-terrainH(P.pos.x,P.pos.z)).toFixed(2),/hkH|HK\.|hanki/.test(''+terrainH+groundAt+updatePlayer+collideXZ)])));ok('hanki ei muuta pelin maata eikä törmäyksiä: jalat pelin maassa',q.every(v=>Math.abs(v[0])<.12&&!v[1])||JSON.stringify(q));}
  }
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
