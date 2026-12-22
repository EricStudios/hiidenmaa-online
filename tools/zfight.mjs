// v3.98 Päällekkäisten pintojen (z-fighting) tarkistus: kaikki rakennusosat (kuten peli ne rakentaa, korjauksineen), käsiesineet ja haarniskat koristeineen.
// Käyttö: python3 -m http.server 8977 (repon juuressa) ja: PW=<playwright index.mjs> THREE=<three.min.js> node tools/zfight.mjs
// EXTRA=1 = myös olennot ja maailman paikat (vain raportti). RAW=1 = ilman pelin korjausta (zfightFix pois) – näyttää mallien alkuperäiset viat. ONLY=juhlapoyta,tuoli rajaa.
// Tulostaa löydökset ja lopuksi "ZFIGHT OK" tai "ZFIGHT: N". Rajat js/zfight.js (ZF_EPS, ZF_AREA, ZF_GROW).
const pw=await import(process.env.PW||'playwright');
const b=await pw.chromium.launch();const p=await (await b.newContext({viewport:{width:800,height:600}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};localStorage.setItem('hmo_intro','1');});
if(process.env.THREE)await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE,contentType:'application/javascript'}));
await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://localhost:8977/index.html');await p.waitForFunction('window.__game',null,{timeout:180000});
const R=await p.evaluate(([only,raw,extra])=>{if(raw)window.zfightFix=()=>0;const out=[],tm={};const d=o=>{const g=o.geometry,q=g.parameters||{},m=Array.isArray(o.material)?o.material[0]:o.material;
    return `${g.type.replace('Geometry','')}${q.width!=null?`(${+q.width.toFixed(3)},${+q.height.toFixed(3)},${+q.depth.toFixed(3)})`:''} ${m&&m.color?'#'+m.color.getHexString():''} @${o.position.toArray().map(x=>+x.toFixed(3)).join(',')}`;};
  const sc=(kind,id,o)=>{for(const x of zfightScan(o))out.push({kind,id,area:+x.area.toFixed(5),dd:+x.dd.toFixed(4),a:d(x.a),b:d(x.b)});};
  for(const t of Object.keys(PIECES)){if(only&&!only.includes(t))continue;const t0=performance.now();buildPieceMesh(t,0);tm[t]=performance.now()-t0;sc('osa',t,buildPieceMesh(t,0));}
  if(!only){for(const id of Object.keys(ITEMS)){let m=null;try{m=makeHeld(id);}catch(e){}if(m&&m.isObject3D)sc('käsi',id,m);}
    /* haarniskat koristeineen: pelaajahahmo + varuste, vain parit joissa haarniskan osa */
    if(typeof buildArmor==='function'&&typeof makePlayer==='function'){const ids=Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='armor'||ITEMS[k].slot);for(const id of ids)for(const orn of [0,1,2,3]){let f=null;try{f=makePlayer();const before=new Set();f.g.traverse(o=>before.add(o));buildArmor(f,id,orn);
      for(const x of zfightScan(f.g))if(!before.has(x.a)||!before.has(x.b))out.push({kind:'haarniska',id:id+' koriste '+orn,area:+x.area.toFixed(5),dd:+x.dd.toFixed(4),a:d(x.a),b:d(x.b)});}catch(e){out.push({kind:'haarniska',id,err:String(e).slice(0,120)});break;}}}}
  if(!only&&typeof SKINS!=='undefined')for(let k=0;k<SKINS.length;k++){sc('hahmo',SKINS[k].n,makePlayer(k).g);   /* v4.65 pelaajan ulkonäöt ja haarniskat niiden päällä */
    if(k)for(const id of Object.keys(ITEMS).filter(q=>ITEMS[q].cat==='armor'))for(const orn of [0,3]){const f=makePlayer(k);buildArmor(f,id,orn);sc('hahmo+haarniska',SKINS[k].n+' '+id+' '+orn,f.g);}}
  if(!only&&extra){for(const t of Object.keys(MOBDEF)){let f=null;try{f=MOBDEF[t].fig();zfightFix(f.g,'m|'+t);}catch(e){}if(f&&f.g)sc('olento',t,f.g);}
    /* maailman paikat: scenen ryhmät (ei rakennuksia, maastoa eikä instansseja) */
    let n=0;for(const o of scene.children){if(!o.isGroup||pieceRoots.includes(o))continue;let tri=0,inst=false;o.traverse(m=>{if(m.isInstancedMesh)inst=true;if(m.isMesh&&m.geometry.attributes.position)tri+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3;});
      if(inst||tri>20000||tri<4)continue;sc('paikka',(o.name||o.userData.kind||'ryhmä')+'#'+(n++)+' @'+o.position.toArray().map(v=>Math.round(v)).join(','),o);}}
  const slow=Object.entries(tm).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+v.toFixed(0)+' ms');return {out,slow};},[process.env.ONLY?process.env.ONLY.split(','):null,!!process.env.RAW,!!process.env.EXTRA]);
const by={};for(const r of R.out){(by[r.kind+' '+r.id]=by[r.kind+' '+r.id]||[]).push(r);}
for(const k of Object.keys(by)){console.log('\n'+k);for(const r of by[k])console.log(r.err?'  VIRHE '+r.err:`  ${r.area} m² rako ${r.dd} m  |  ${r.a}  <>  ${r.b}`);}
console.log('\nhitaimmat ensimmäiset rakennukset (sis. haun): '+R.slow.join(', '));if(errs.length)console.log('konsolivirheet: '+errs.slice(0,5).join(' | '));
console.log(Object.keys(by).length?`ZFIGHT: ${Object.keys(by).length} kohdetta, ${R.out.length} paria`:'ZFIGHT OK');await b.close();
